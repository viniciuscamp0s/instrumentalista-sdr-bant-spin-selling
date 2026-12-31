// Utilidades de texto usadas por todas as travas. Sem dependências.

/** Minúsculas e sem acento: "Não, OBRIGADO" -> "nao, obrigado". */
export function semAcento(texto) {
  return String(texto ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Só letras e números, separados por um espaço. Serve para comparar frases ignorando pontuação. */
export function paraComparar(texto) {
  return semAcento(texto).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** "R$ 1.500,00", "R$1500" e "R$ 1500,0" viram "1500.00". */
export function normalizarValor(valor) {
  const numero = String(valor).replace(/R\$\s?/u, '').replace(/\./gu, '').replace(',', '.');
  const n = Number.parseFloat(numero);
  return Number.isFinite(n) ? n.toFixed(2) : String(valor).trim();
}

/** Bom dia, Boa tarde ou Boa noite pela hora do fuso do lead (o servidor costuma rodar em UTC). */
export function saudacaoDaHora(agora, fuso) {
  const hora = Number(new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, hour: '2-digit', hourCycle: 'h23' }).format(agora));
  if (hora >= 5 && hora < 12) return 'Bom dia';
  return hora >= 12 && hora < 18 ? 'Boa tarde' : 'Boa noite';
}

/** Nome do mês no fuso da empresa, para {mes_vigente}: troca sozinho na virada, sem ninguém editar a ficha. */
export function mesVigente(agora, fuso) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, month: 'long' }).format(agora);
}

/** Troca todas as ocorrências de {mes_vigente} pelo mês do ENVIO. No toque de follow-up, rode antes de comNome. */
export function comMes(texto, agora, fuso) {
  return texto.replaceAll('{mes_vigente}', mesVigente(agora, fuso));
}

/** Texto literal da ficha com o nome do lead no lugar de {primeiro_nome}; sem nome, a vírgula sai junto. */
export function comNome(texto, primeiroNome) {
  // Substituição por função: um nome com "$&" não vira padrão.
  if (primeiroNome) return texto.replace(/\{primeiro_nome\}/gu, () => primeiroNome);
  return texto.replace(/, \{primeiro_nome\}/gu, '').replace(/\{primeiro_nome\}/gu, '');
}
