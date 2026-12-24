import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  comAPerguntaDoPrazo, encaminharPorSilencio, faltaPerguntarOPrazo, perguntaQuandoResolver,
} from './prazo.mjs';
import { comNome, saudacaoDaHora } from './texto.mjs';

const pergunta = 'Última pergunta: quando você pretende começar?';
const fecha = { mensagens: ['Fechado!'], etapa: 'proposta', tags: [], chamar_humano: { motivo: 'qualificado' } };
const ctx = { etapa: 'qualificacao', tagsGravadas: [], falasNossas: [], pergunta };

test('reconhece a pergunta de quando, não a de onde', () => {
  assert.equal(perguntaQuandoResolver(pergunta), true);
  assert.equal(perguntaQuandoResolver('Onde pretende instalar?'), false);
});

test('fechamento sem prazo vira a pergunta, uma vez só', () => {
  assert.equal(faltaPerguntarOPrazo(fecha, ctx), true);
  const trocada = comAPerguntaDoPrazo(fecha, pergunta);
  assert.deepEqual([trocada.mensagens, trocada.etapa, trocada.chamar_humano], [[pergunta], 'qualificacao', null]);
  assert.equal(faltaPerguntarOPrazo(fecha, { ...ctx, falasNossas: [pergunta] }), false);
});

test('prazo já dito e outros motivos passam direto', () => {
  assert.equal(faltaPerguntarOPrazo(fecha, { ...ctx, tagsGravadas: [{ grupo: 'prazo', valor: 'este mês' }] }), false);
  assert.equal(faltaPerguntarOPrazo({ ...fecha, chamar_humano: { motivo: 'pediu_humano' } }, ctx), false);
});

test('silêncio: 2 h a 48 h, nunca domingo, de noite ou depois de alguém agir', () => {
  const base = { perguntadoEm: 0, agora: 3 * 3600_000, diaDaSemana: 2, hora: 10 };
  assert.equal(encaminharPorSilencio(base), true);
  for (const mudanca of [{ agora: 3600_000 }, { agora: 49 * 3600_000 }, { diaDaSemana: 0 }, { hora: 21 }, { alguemFalouDepois: true }, { alguemMexeuDepois: true }]) {
    assert.equal(encaminharPorSilencio({ ...base, ...mudanca }), false);
  }
});

test('saudação pelo fuso e nome no texto literal', () => {
  assert.equal(saudacaoDaHora(new Date('2026-01-10T14:00:00Z'), 'America/Sao_Paulo'), 'Bom dia');
  assert.equal(comNome('Oi, {primeiro_nome}!', null), 'Oi!');
  assert.equal(comNome('Oi, {primeiro_nome}!', 'Ana'), 'Oi, Ana!');
});
