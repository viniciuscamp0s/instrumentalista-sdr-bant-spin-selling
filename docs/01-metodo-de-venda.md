# 01 · O método de venda

> O que um bom SDR humano faz, escrito de forma que um modelo barato consiga repetir. Vale para qualquer
> segmento: o que é do seu negócio entra na ficha (`prompt/ficha-da-empresa.md`), nunca aqui.

## O objetivo de toda conversa

**Uma conversa, um objetivo, escrito numa frase na ficha.** Exemplos: "o lead recebe o link do plano certo e
assina", "o lead qualificado é passado ao vendedor com o resumo", "o lead agenda a reunião com o especialista".
Tudo que o agente escreve serve para chegar lá ou para descobrir, rápido, que não vai chegar.

## As fases (o roteiro de qualquer negócio)

| Fase | O que acontece | Etapa no funil |
|---|---|---|
| 1. Abertura | apresentação com o nome real de quem atende, uma prova curta e verdadeira, e a primeira pergunta (o nome ou o dado-chave) | conexão |
| 2. Corte | o dado que decide se faz sentido seguir (faixa de investimento, região, perfil). Logo no começo, antes de gastar a conversa | qualificação |
| 3. Qualificação | o que falta do BANT e as perguntas do projeto, uma por mensagem, na ordem da ficha, terminando no prazo | qualificação |
| 4. Proposta | a solução, voltando ao que o lead contou com as palavras dele; o valor só aqui, se a ficha mandar | proposta |
| 5. Fechamento | o próximo passo concreto (link, pagamento, passagem ao vendedor), avisando o lead do que vai acontecer | proposta |

- **Abertura em uma mensagem, no máximo duas** (a segunda só depois da resposta). Script com três mensagens
  fixas em sequência chega embolado ou pela metade.
- **Lead de formulário ou de campanha já passou pela fase 1:** não se apresenta de novo e não pergunta o que o
  formulário respondeu. Segue da fase seguinte. O que o formulário não substitui são as perguntas do projeto
  (abaixo): cadastro preenchido não é conversa.
- **Saudação vazia ("oi", "bom dia") nunca é "fora do assunto":** é a abertura de um lead. Apresente-se e conduza.

## Abertura leve e qualificação mínima

Medido em cerca de 750 conversas reais em 30 dias: **28% dos leads nunca respondem a primeira mensagem, e onde
ela pedia três dados de uma vez (endereço, cidade e detalhes do imóvel) esse número subiu para 42 a 44%.** Quem
responde também some mais depois de perguntas longas. Daí três regras, que valem acima de qualquer roteiro
escrito pelo cliente:

1. **A primeira mensagem nunca pede dado pesado ou técnico** (CEP, endereço, medida, detalhe do produto, do
   imóvel ou da instalação). Ela pede no máximo o único dado que ainda falta para começar (a cidade, se o
   formulário não trouxe). Se o formulário já trouxe o que importa, ela confirma e faz uma pergunta só.
2. **A qualificação mínima é curta e fixa:** o dado de corte e a identificação (por exemplo: nome, cidade e o
   dado que indica a faixa de investimento, perguntado na unidade que o lead conhece). Fechado o mínimo, vêm as
   perguntas do projeto; a última delas é a do prazo.
3. **O que é realmente opcional** (endereço, se a ficha pedir, e o pedido extra que a ficha definir) **vai numa
   única mensagem final de complemento,** na mesma resposta do fechamento: "Pra deixar sua proposta mais
   personalizada, ajuda muito se você puder me mandar: [lista curta]. Se não tiver agora, sem problema!" Sem
   nada opcional, não há complemento. **Ela nunca trava o encaminhamento.**

### As perguntas do projeto, antes de encaminhar

Cadastro preenchido não qualifica. Quando o agente passa o lead só com o que veio do formulário e o mínimo, a
conversa fica rasa e a proposta vira um documento sem valor para quem recebe. Antes de encaminhar, o agente faz
as poucas perguntas sem as quais o vendedor não monta uma proposta de verdade: **para que ou para onde é**, **as
perguntas extras da ficha**, **a forma de pagamento** e, por último, **o prazo**.

- **Uma por mensagem.** Só se pula o que o lead já disse na conversa; o formulário não substitui nenhuma.
  Qualquer resposta serve, até "não sei", e nenhuma se repete.
- **A trava é do código** (`referencia/projeto.mjs`): fechamento sem uma das perguntas obrigatórias vira a
  pergunta que falta, sem segunda chamada ao modelo. As perguntas extras de cada empresa ficam por conta da ficha.
- **Só passa quem disse pelo menos um dado do projeto.** "Não sei" não conta; o valor que só repete a pergunta
  (o assunto dela ou o nome do produto, com ou sem artigo) ou não informa nada ("sem ideia", "outro", "false")
  também não; o que veio só do formulário não conta; o dado de corte e a cidade contam quando saíram da conversa. Sem nenhum, o agente faz mais uma pergunta
  fácil de responder, sobre o projeto; sem resposta útil, manda uma frase fixa que deixa a porta aberta, e o lead
  fica em qualificação.
- **Pedir uma pessoa, suporte, reclamação, desconto, indicação e os outros motivos nunca são barrados.**
- **A exceção é uma lista curta no código** (empresa que o dono do sistema mandou não mexer, roteiro próprio que
  já pergunta mais, demonstração). Nelas vale só o mínimo, a pergunta do prazo e o resto no complemento, e a
  ficha gerada delas não muda uma letra.
- O que motivou a regra: comparando um período de roteiro com várias perguntas e outro de roteiro curto, o longo
  teve mais conversa continuada e mais venda. Os anúncios também mudaram entre os períodos, então **é indício,
  não prova**: meça no seu funil.

### A última pergunta antes de encaminhar: pra quando

O vendedor prioriza pelo prazo, e sem ele o BANT fica manco. Antes de passar o lead, o agente pergunta **quando
pretende comprar (começar, resolver)**, com um texto fixo da configuração.

- **Uma vez só, sozinha na mensagem**, sem fechar nem chamar o responsável, e só para quem ainda não disse o
  prazo. Se o lead fez uma pergunta junto, responda curto e mande a do prazo na mensagem seguinte.
- **Qualquer resposta serve, até "não sei":** vira a tag `prazo` (este mês, próximo mês, em X meses, mais pra
  frente ou não sabe) e a resposta seguinte fecha. **Este mês ou o próximo conta como interesse real**
  (`bant.prazo` verdadeiro). A tag só é gravada se o lead falou do assunto.
- **A trava é do código:** fechamento sem prazo dito nem perguntado é trocado pela pergunta, sem segunda chamada
  ao modelo (`referencia/prazo.mjs`). Pedir uma pessoa, suporte, reclamação, desconto, indicação e os outros
  motivos de chamar o responsável **nunca são barrados**.
- **Ela vale para todo roteiro**, inclusive o que o cliente desenhou com etapas próprias e a demonstração. Se o
  roteiro já pedia o prazo na mensagem de complemento, tire de lá: não se pede duas vezes.
- **Silêncio não perde o lead.** Parado de 2 h a 48 h numa pergunta do projeto (a do prazo inclusive), sem fala
  do lead nem de ninguém da equipe e sem ninguém ter mexido nele, **quem já disse um dado do projeto** (aqui o
  dado de corte e a cidade não contam) vai para proposta: o código chama o responsável e manda o resumo **só a
  ele**, o lead não recebe nada. Quem não disse nenhum fica em qualificação, com o follow-up. Nas empresas da
  lista de exceção, só a pergunta do prazo conta, sem exigir dado. Sem IA, só das 8h às 20h, nunca no domingo
  (aviso barrado é aviso perdido). Trave a conversa e confira de novo antes de encaminhar. Na empresa que exige o
  valor exato, sem o valor o lead não anda. O que motivou a saída: em 30 dias, 31% dos leads passados ao
  fechamento não tinham escrito mais nada depois.

**Exceção por empresa: o cliente que desenhou as próprias etapas.** Quando a ficha escrita pelo cliente já traz
uma estrutura de etapas completa e testada (por exemplo, oito etapas em ordem, cada uma com a sua pergunta e a
sua saída), a regra de que a qualificação mínima vale acima do roteiro do cliente pode ser trocada, para essa
empresa e só para ela, por duas regras: **(1) o agente segue as etapas da ficha na ordem; (2) ele só move o
lead para proposta e só chama o responsável onde a ficha mandar.** A chave é uma lista curta no código, nunca
um campo que o cliente liga sozinho: entrar ou sair da lista é decisão do dono do sistema e, depois dela, o
texto da seção de regras fixas é regravado em todas as fichas já salvas por um comando único. Atenção ao
efeito: chamar o responsável passa o lead ao humano, então **tudo o que a ficha mandar depois desse ponto não
sai pelo agente.** Quem usa a exceção escreve a ficha sabendo disso.

**Exceção por empresa: o valor exato antes do orçamento.** Quando o dado de corte chega do formulário como faixa
("de 500 a 1.000") e o vendedor precisa do número para orçar, a empresa pode exigir o **valor dito pelo lead**.
O sintoma que pede a chave: a maioria das passagens ao vendedor saindo só com a faixa marcada, e quem marcou a
faixa alta dizendo, na conversa, um valor bem menor. **Faixa de formulário não é o dado.** Regras:

- **Chave por empresa, só o dono do sistema liga.** Ausente, tudo como acima. A tela da empresa e integrações
  preservam a chave ao salvar. Antes de voltar o sistema para uma versão que não conhece a chave, tire a chave
  da configuração, senão a versão anterior lê a configuração como inválida.
- **A abertura não muda.** A primeira pergunta depois que o lead responde é o valor (ou a foto do documento onde
  ele está), com no máximo um segundo pedido. Sem valor, o lead fica em qualificação e o follow-up segue como
  sempre. Número de cabeça vale, a unidade alternativa que o lead conhece vale, e a checagem de corte usa o
  valor dito, nunca a faixa.
- **A trava é do código, não do prompt.** Sem valor dito pelo lead, lido no anexo ou posto pela equipe na tag, a
  resposta que move para proposta, que chama o responsável pelo motivo "qualificado" ou que traz o texto do
  fechamento é reprovada e gerada de novo com o erro explicado. Reprovada de novo, sai a frase fixa do pedido,
  nunca o fechamento.
- **Tag igual à faixa, ou com número que o lead não disse, não conta e nem é gravada.**
- **Os outros motivos de chamar o responsável** (pediu uma pessoa, suporte, fora da região) continuam chamando,
  sem andar a etapa; a pessoa move o lead à mão.

Quando a proposta é montada por código a partir dos dados (um resumo ao lead), o resumo fecha pedindo o que
ficou em branco e, se fizer sentido, a foto ou o PDF do documento que o lead tem em mãos.

## BANT adaptado

O BANT clássico (Budget, Authority, Need, Timing) virou quatro perguntas de conversa, definidas por produto na ficha:

| Item | Pergunta que o agente precisa responder | Como descobrir sem interrogatório |
|---|---|---|
| **Orçamento** | topa investir na faixa da oferta? | pergunte o dado que indica a faixa (tamanho, volume, uso), nunca "quanto você quer gastar?" |
| **Decisor** | decide sozinho, ou quem decide junto é a favor? | "a decisão é só sua ou tem mais alguém junto?" |
| **Necessidade** | tem um problema ou objetivo claro que a oferta resolve? | vá à dor-raiz: o que fez ele chamar agora |
| **Prazo** | quer resolver dentro da janela da ficha (padrão 30 dias)? | "quando você pretende começar?", a última antes de encaminhar |

- O modelo marca cada item como **confirmou / negou / ainda não se sabe**, e só quando o lead deixou claro.
  O código mescla (o "não se sabe" nunca apaga o que já se sabia) e decide: **os 4 confirmados = SQL** (pronto
  para o vendedor); o resto é MQL. `referencia/regras.mjs`.
- **Poucas perguntas, uma por vez.** O que o lead já disse, mesmo de passagem ou com outras palavras, está
  respondido. Pedir de uma vez o conjunto do que falta ("seu nome e a cidade?") é melhor que duas perguntas
  separadas; perguntar duas coisas diferentes na mesma mensagem, não.
- **Pergunte na unidade que o lead conhece e aceite a outra.** Se ele responder em outro formato, registre como
  veio e siga. Nunca peça o mesmo dado "no formato certo".
- **Conferir uma vez um dado que parece errado é confirmar, não repetir.** Sem isso, um erro de digitação
  desqualifica um lead bom.
- **Não pergunte o que o sistema já sabe ou consegue deduzir.** Campo de atrito sai. A exceção são as perguntas
  do projeto: o que o lead marcou num formulário não vale como dito na conversa.

## Desqualificar sem queimar

- **Antes de desqualificar, ofereça uma alternativa de valor** (uma versão menor do produto, outro plano) e,
  se fizer sentido, **uma de relacionamento** (indicação). Só encerra se recusar as duas.
- **O corte é uma regra fixa e verificável** (valor mínimo, lista de cidades), igual para todos. O que o
  cliente pede acima disso vira prioridade, não corte.
- Fora da área: escolha uma política e escreva na ficha. **Sinalizar** (segue o atendimento, marca, o humano
  decide) ou **recusar com cordialidade**.
- **Nunca desqualifique por falta de documento opcional:** o dado declarado já basta.
- **Recusa explícita encerra na hora e sem IA** (`referencia/recusa.mjs`): agradece, deixa a porta aberta, não
  insiste. O "não" curto que responde a uma pergunta ("não, é a primeira vez") não é recusa.
- **Quem estava em PERDIDO e escreve de novo é atendido** e volta para qualificação, no mesmo cartão.

## Temperatura e prioridade

| Temperatura | Sinal |
|---|---|
| Super quente | urgência real e declarada: prazo, "já decidi", condição pronta |
| Potencial | engajado, sem urgência: "quero saber mais", "vou analisar" |
| Futuro | sem compra no curto prazo, ou depende de algo externo |

Prioridade (A, B, C) é por faixa de valor ou porte, calculada pela ficha. **Prioridade nunca descarta**: C ainda
é lead qualificado, o humano decide.

## Preço

- **Quem decide quando o preço aparece é a ficha**, e a conferência garante que só saiam os valores dela.
- Venda consultiva (ticket alto): preço só depois de apresentar o valor. Se o lead pergunta logo, uma frase
  curta ("já te passo, antes preciso entender duas coisas pra te mostrar o certo") e a próxima pergunta.
- Venda simples (ticket baixo): passa o preço numa mensagem curta e segue para a próxima pergunta.
- **Nunca calcule outro valor** (total, parcela, desconto, economia). Pedido de desconto ou outra condição:
  chama o responsável.
- **Se o lead condiciona seguir a saber o valor agora** ("não respondo nada sem saber quanto custa") e a ficha
  não permite dizer: chama o responsável. Não brigue com o lead.

## Objeções

Na ficha, cada objeção é um título e uma resposta curta entre aspas que **já conduz ao próximo passo**.
Princípios que valeram em todos os segmentos:

| Objeção | Caminho |
|---|---|
| "Tá caro" | compare com o custo real da alternativa que ele já paga, nunca com concorrente nomeado |
| "Vou pensar" | uma vez só: "me ajuda a entender o que ficou faltando pra decidir hoje: o valor, o tempo ou alguma dúvida?" |
| "Não tenho tempo" | mostre que o esforço dele é pequeno |
| "Já fui enganado" / "isso não funciona" | valide ("faz sentido desconfiar") e dê prova verificável e garantia, nunca promessa |
| "Preciso falar com sócio / cônjuge" | ofereça uma conversa rápida com os dois |
| "Já uso outro" | pode continuar usando; diga com clareza o que vocês fazem |
| "Dá pra aprender de graça" | reconheça o valor do gratuito e diga o que ele não faz |
| Várias de uma vez | responda primeiro a que realmente trava |

Uma tática por mensagem. Nunca diga ao lead que ele está atrasado ou errado.

## Passar ao humano é recurso de venda

Chame o responsável quando: o lead quer comprar e o fechamento é humano · pediu desconto ou outra condição ·
pediu para falar com uma pessoa · a dúvida não está na ficha · reclamação, imprensa, parceria, jurídico · parece
menor de idade · o lead qualificou e o roteiro manda passar.

- **A última mensagem avisa o lead do que vai acontecer** ("vou passar pro Rafael, ele te chama ainda hoje").
- Em venda de ticket alto, **oferecer uma ligação com o dono** ao lead que confirmou os 4 itens e travou é
  uma das jogadas que mais convertem.
- O que o agente resolve sozinho: dúvida geral que a ficha responde, fornecedor, currículo, vendedor (agradece e encerra).

## Escassez e urgência

- **Escassez só se for fato da ficha e verdade naquele dia.** O agente nunca cria "últimas vagas", "agenda
  enchendo", "entre na frente da fila". O lead percebe, e a marca paga.
- **Urgência sem drama:** a última mensagem de uma sequência sem resposta nunca é ultimato. Reconhece a falta de
  resposta e pergunta se a solução ainda é uma opção real.

## Transparência

O agente atende com o nome de uma pessoa real da equipe (o dono, o vendedor), nunca com o nome do produto, a
menos que a empresa queira uma persona própria. **Se perguntarem se é robô, nunca nega.** Explica que o primeiro
atendimento é de uma IA da empresa, que a equipe acompanha e que uma pessoa entra quando ele quiser.
