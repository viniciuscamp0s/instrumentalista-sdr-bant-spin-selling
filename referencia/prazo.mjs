// A ÚLTIMA PERGUNTA ANTES DE ENCAMINHAR: "pra quando?". Uma vez só, travada por código, e quem fica
// em silêncio não se perde. Funções puras; docs/01-metodo-de-venda.md explica a regra.

import { semAcento } from './texto.mjs';

// "Quando pretende comprar / precisa resolver / quer começar". "Onde pretende instalar" não entra.
const QUANDO = /\bquando\b[^?.!\n]{0,40}\b(?:pretende|precisa|quer|pensa em)\b[^?.!\n]{0,20}\b(?:comprar|comecar|contratar|resolver|instalar|fazer|fechar)\b/u;

export function perguntaQuandoResolver(texto) {
  return QUANDO.test(semAcento(texto));
}

/** Já perguntamos? Vale o texto configurado ou uma pergunta equivalente já enviada. */
export function jaPerguntouOPrazo(falasNossas = [], pergunta = '') {
  return falasNossas.some((f) => (pergunta && f.includes(pergunta)) || (f.includes('?') && perguntaQuandoResolver(f)));
}

export function prazoConhecido(tagsGravadas = [], tagsDaResposta = []) {
  return [...tagsGravadas, ...tagsDaResposta].some((t) => t.grupo === 'prazo' && String(t.valor).trim() !== '');
}

/** A resposta leva à proposta um lead que ainda não foi? Os outros motivos de chamar o responsável não contam. */
export function fechaOLead(saida, etapa) {
  const fecha = saida.chamar_humano ? saida.chamar_humano.motivo === 'qualificado' : saida.etapa === 'proposta';
  return fecha && !['proposta', 'ganho', 'follow_up'].includes(etapa);
}

/**
 * A resposta fecha a qualificação sem o prazo ter sido dito nem perguntado?
 * Só o fechamento é barrado: quem pediu uma pessoa, suporte, desconto ou reclamou passa direto.
 */
export function faltaPerguntarOPrazo(saida, { etapa, tagsGravadas, falasNossas, pergunta }) {
  return (
    fechaOLead(saida, etapa) &&
    !prazoConhecido(tagsGravadas, saida.tags) &&
    !jaPerguntouOPrazo(falasNossas, pergunta)
  );
}

/** Troca o fechamento pela pergunta, sem segunda chamada ao modelo. */
export function comAPerguntaDoPrazo(saida, pergunta) {
  return { ...saida, mensagens: [pergunta], etapa: 'qualificacao', chamar_humano: null };
}

export const SILENCIO_MS = 2 * 60 * 60_000;
export const PERGUNTA_VELHA_MS = 48 * 60 * 60_000;

/**
 * Saída por silêncio: o lead não respondeu à pergunta e vai ao responsável assim mesmo, sem receber nada.
 * `diaDaSemana` (0 = domingo) e `hora` são os do fuso de quem recebe o aviso.
 */
export function encaminharPorSilencio({ perguntadoEm, agora, diaDaSemana, hora, alguemFalouDepois, alguemMexeuDepois }) {
  if (diaDaSemana === 0 || hora < 8 || hora >= 20) return false;
  if (alguemFalouDepois || alguemMexeuDepois) return false;
  const parado = agora - perguntadoEm;
  return parado >= SILENCIO_MS && parado <= PERGUNTA_VELHA_MS;
}
