// AS PERGUNTAS DO PROJETO ANTES DE ENCAMINHAR: cadastro preenchido não qualifica. Fechamento sem elas
// vira a pergunta que falta, e só passa quem disse pelo menos um dado do projeto. Funções puras;
// docs/01-metodo-de-venda.md explica a regra.

import { fechaOLead, prazoConhecido, jaPerguntouOPrazo } from './prazo.mjs';
import { semAcento } from './texto.mjs';

const NAO_DISSE = /^(?:(?:ainda )?nao (?:sabe|sei|soube|informad[oa]|informou|respondeu)\b.*|n\/?a)$/u;

/** `grupos` são os grupos de tag que contam como dado do projeto ("não sei" não conta). */
export function temDadoDoProjeto(tags, grupos) {
  return tags.some((t) => {
    const valor = semAcento(t.valor).trim();
    return grupos.includes(t.grupo) && valor !== '' && !NAO_DISSE.test(valor);
  });
}

/**
 * O que mandar no lugar do fechamento, ou null quando o lead já pode ir ao responsável.
 *
 * `config`:
 *   obrigatorias: [{ grupo, pergunta, reconhece(fala) }], na ordem, sem a do prazo
 *   prazo: texto da pergunta do prazo (sempre a última)
 *   gruposDoProjeto: grupos de tag que contam como dado dito (inclui `prazo`)
 *   gruposDeCorte: grupos que só contam quando `corteDitoNaConversa` (nunca vindos só do formulário)
 *   reserva: { pergunta, reconhece(fala), mensagem } para quem não disse nenhum dado
 */
export function perguntaQueFalta(saida, ctx, config) {
  const { etapa, tagsGravadas = [], falasNossas = [], corteDitoNaConversa = false } = ctx;
  if (!fechaOLead(saida, etapa)) return null;
  const tags = [...tagsGravadas, ...(saida.tags ?? [])];
  for (const { grupo, pergunta, reconhece } of config.obrigatorias) {
    const jaDisse = tags.some((t) => t.grupo === grupo && String(t.valor).trim() !== '');
    if (!jaDisse && !falasNossas.some(reconhece)) return pergunta;
  }
  if (!prazoConhecido(tagsGravadas, saida.tags ?? []) && !jaPerguntouOPrazo(falasNossas, config.prazo)) {
    return config.prazo;
  }
  const grupos = corteDitoNaConversa ? [...config.gruposDoProjeto, ...config.gruposDeCorte] : config.gruposDoProjeto;
  if (temDadoDoProjeto(tags, grupos)) return null;
  return falasNossas.some(config.reserva.reconhece) ? config.reserva.mensagem : config.reserva.pergunta;
}
