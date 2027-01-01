// RECUSA DE ENTREGA: a API do WhatsApp aceita o envio, devolve o id e, segundos depois, o recibo volta com erro
// (quem bloqueou o número, por exemplo). Como mensagem que falhou não responde a pergunta, sem esta trava o
// agente lê "ainda não respondi" e gera a resposta de novo, sem parar.
// Rode ANTES de horaDeResponder() (ritmo.mjs), a cada rodada do lead.
import { esperaDaFalhaMs, FALHAS_ATE_O_HUMANO } from './ritmo.mjs';

/** Recusas do AGENTE depois da última fala do lead. Só conta o que a API aceitou (tem id dela). */
export function recusasDepoisDaUltimaFala(mensagens) {
  const ultimaDoLead = mensagens.findLastIndex((m) => m.autor === 'lead');
  return mensagens
    .slice(ultimaDoLead + 1)
    .filter((m) => m.autor === 'agente' && m.falhou && m.idNoProvedor);
}

/**
 * Há recusa ainda não contada? Então conta UMA falha (não uma por bolha), espera e não chama o modelo.
 * @param {object} c
 * @param {{autor:'lead'|'agente'|'humano', em:number, falhou?:boolean, idNoProvedor?:string|null}[]} c.mensagens
 *   da mais antiga para a mais nova; nas nossas, `em` = hora do envio
 * @param {number} c.falhas  falhas já contadas nesta conversa
 * @param {number|null} [c.esperarAte]  até quando vai a espera da última falha contada
 * @param {number} c.agora
 * @returns {null | {falhas:number, esperarAte:number, chamarHumano:boolean}}  null = nada novo, siga o fluxo
 */
export function contarRecusaDeEntrega({ mensagens, falhas, esperarAte = null, agora }) {
  // Bolhas da mesma resposta saíram antes do fim da espera: já estão contadas.
  const nova = recusasDepoisDaUltimaFala(mensagens).some((m) => esperarAte === null || m.em > esperarAte);
  if (!nova) return null;
  const total = falhas + 1;
  return { falhas: total, esperarAte: agora + esperaDaFalhaMs(total), chamarHumano: total >= FALHAS_ATE_O_HUMANO };
}

/** "Enviado" não é "entregue": o sucesso do envio só zera a contagem sem recusa desde a última fala do lead. */
export function podeZerarFalhas(mensagens) {
  return recusasDepoisDaUltimaFala(mensagens).length === 0;
}
