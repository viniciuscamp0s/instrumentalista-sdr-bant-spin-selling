import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contarRecusaDeEntrega, podeZerarFalhas } from './entrega.mjs';

const lead = (em) => ({ autor: 'lead', em });
const recusada = (em) => ({ autor: 'agente', em, falhou: true, idNoProvedor: 'x' });

test('três recusas: espera 30 s e 60 s e na terceira chama o humano', () => {
  const mensagens = [lead(0)];
  let estado = { falhas: 0, esperarAte: null };
  let agora = 0;
  const esperas = [];
  for (let i = 0; i < 3; i++) {
    mensagens.push(recusada((agora += 1_000)));
    estado = contarRecusaDeEntrega({ mensagens, ...estado, agora });
    esperas.push(estado.esperarAte - agora);
    agora = estado.esperarAte;
  }
  assert.deepEqual(esperas.slice(0, 2), [30_000, 60_000]);
  assert.equal(estado.falhas, 3);
  assert.equal(estado.chamarHumano, true);
});

test('três bolhas da mesma resposta são uma falha, e não contam de novo na rodada seguinte', () => {
  const mensagens = [lead(0), recusada(1), recusada(2), recusada(3)];
  const estado = contarRecusaDeEntrega({ mensagens, falhas: 0, agora: 10 });
  assert.equal(estado.falhas, 1);
  assert.equal(contarRecusaDeEntrega({ mensagens, ...estado, agora: 40_000 }), null);
  assert.equal(podeZerarFalhas(mensagens), false);
});

test('fala nova do lead encerra a rodada; recusa sem id do provedor não é deste caso', () => {
  const nova = [lead(0), recusada(1), lead(2)];
  assert.equal(contarRecusaDeEntrega({ mensagens: nova, falhas: 1, agora: 3 }), null);
  assert.equal(podeZerarFalhas(nova), true);
  const semId = [lead(0), { autor: 'agente', em: 1, falhou: true }];
  assert.equal(contarRecusaDeEntrega({ mensagens: semId, falhas: 0, agora: 3 }), null);
});
