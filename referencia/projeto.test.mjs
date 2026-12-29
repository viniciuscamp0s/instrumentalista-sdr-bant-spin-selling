import { test } from 'node:test';
import assert from 'node:assert/strict';
import { perguntaQueFalta, temDadoDoProjeto } from './projeto.mjs';

const config = {
  obrigatorias: [
    { grupo: 'uso', pergunta: 'É para casa ou empresa?', reconhece: (f) => f.includes('casa ou empresa') },
    { grupo: 'pagamento', pergunta: 'Como prefere pagar?', reconhece: (f) => f.includes('prefere pagar') },
  ],
  prazo: 'Quando você pretende começar?',
  gruposDoProjeto: ['uso', 'pagamento', 'prazo'],
  gruposDeCorte: ['cidade'],
  reserva: { pergunta: 'Qual o tamanho do espaço?', reconhece: (f) => f.includes('tamanho'), mensagem: 'Quando souber, me chama.' },
};
const fecha = { etapa: 'proposta', tags: [], chamar_humano: { motivo: 'qualificado' } };
const feitas = [...config.obrigatorias.map((o) => o.pergunta), config.prazo];
const ctx = { etapa: 'qualificacao', tagsGravadas: [], falasNossas: [] };

test('pergunta o que falta, na ordem, uma por vez', () => {
  assert.equal(perguntaQueFalta(fecha, ctx, config), 'É para casa ou empresa?');
  assert.equal(perguntaQueFalta(fecha, { ...ctx, falasNossas: feitas.slice(0, 1) }, config), 'Como prefere pagar?');
  assert.equal(perguntaQueFalta(fecha, { ...ctx, falasNossas: feitas.slice(0, 2) }, config), config.prazo);
});

test('sem nenhum dado dito: pergunta fácil e depois a mensagem de reserva', () => {
  const semDado = { ...ctx, falasNossas: feitas, tagsGravadas: [{ grupo: 'uso', valor: 'não sei' }] };
  assert.equal(perguntaQueFalta(fecha, semDado, config), config.reserva.pergunta);
  const depois = { ...semDado, falasNossas: [...feitas, config.reserva.pergunta] };
  assert.equal(perguntaQueFalta(fecha, depois, config), config.reserva.mensagem);
});

test('dado de corte só conta se saiu da conversa', () => {
  const base = { ...ctx, falasNossas: feitas, tagsGravadas: [{ grupo: 'cidade', valor: 'Centro' }] };
  assert.equal(perguntaQueFalta(fecha, base, config), config.reserva.pergunta);
  assert.equal(perguntaQueFalta(fecha, { ...base, corteDitoNaConversa: true }, config), null);
  assert.equal(temDadoDoProjeto(base.tagsGravadas, config.gruposDoProjeto), false);
});

test('outros motivos de chamar o responsável nunca são barrados', () => {
  assert.equal(perguntaQueFalta({ ...fecha, chamar_humano: { motivo: 'pediu_humano' } }, ctx, config), null);
});

test('valor que só repete a pergunta não é dado do projeto', () => {
  const palavras = ['espaço', 'pagamento'];
  const tem = (valor) => temDadoDoProjeto([{ grupo: 'uso', valor }], ['uso'], palavras);
  for (const eco of ['Espaço', 'o espaço', 'meu pagamento', 'sem ideia', 'outro', 'false']) assert.equal(tem(eco), false, eco);
  assert.equal(tem('espaço comercial'), true);
  const comEco = { ...ctx, falasNossas: feitas, tagsGravadas: [{ grupo: 'uso', valor: 'Espaço' }] };
  assert.equal(perguntaQueFalta(fecha, comEco, { ...config, palavrasDaPergunta: palavras }), config.reserva.pergunta);
});
