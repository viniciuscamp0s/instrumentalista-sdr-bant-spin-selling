# 02 · O motor: o caminho de uma mensagem até a resposta

> Vale para qualquer estrutura: código próprio, N8N, Make, Typebot, outro CRM. Os números são os que rodam
> em produção. A implementação de referência das partes que são regra está em `referencia/`.

## O princípio: a IA propõe, o código decide

A IA faz uma coisa só: **escrever as mensagens e preencher um registro** (etapa, BANT, tags, chamar humano,
nome). Tudo que é regra de negócio é código, testável, e nunca depende do modelo "lembrar":

| Decisão | Quem decide | Onde |
|---|---|---|
| Se é hora de responder (rajada, humano assumiu, pergunta velha) | código | `referencia/ritmo.mjs` |
| Se o texto pode sair (forma, link, preço, eco da nossa pergunta) | código | `referencia/conferencia.mjs` |
| Etapa do funil (só para a frente) | código, a partir da proposta da IA | `referencia/regras.mjs` |
| MQL ou SQL | código, pelos 4 itens do BANT | `referencia/regras.mjs` |
| Recusa explícita vira PERDIDO | código, por palavras, sem IA | `referencia/recusa.mjs` |
| Follow-up (o que manda, quando, quando para) | código, mensagens prontas | `docs/04-follow-up.md` |

**Uma chamada de IA por resposta**, com saída estruturada (`prompt/saida.schema.json`), sem laço de
ferramentas e sem busca vetorial: a ficha da empresa inteira vai no prompt. É mais barato, mais rápido e
muito mais previsível que um "agente com ferramentas".

## O fluxo, passo a passo

1. **Chega a mensagem (webhook).** Grave antes de tudo, com a **hora em que chegou ao seu servidor** (a
   hora do aparelho atrasa quando o celular estava sem rede e bagunça a ordem). Reentrega do mesmo id não
   duplica: índice único por id da mensagem.
2. **Filtre o que não é lead:** grupo, status, canal, transmissão, reação, protocolo e mensagem
   **encaminhada** não abrem conversa. Resposta de botão vale pelo texto que a pessoa tocou, não pelo id.
3. **Se existe follow-up agendado, ele para na mesma gravação** (mesma transação). Nunca deixe uma janela
   em que o lead respondeu e o toque ainda sai.
4. **Recusa explícita?** (`classificarResposta`) Vai para PERDIDO agora, sem IA, e nunca mais gasta nada.
5. **É hora de responder?** (`horaDeResponder`)
   - primeira mensagem da conversa: **resposta imediata**;
   - depois da primeira resposta: **espera 8 s sem mensagem nova** para juntar a rajada. Quem manda
     "oi" / "tudo bem?" / "queria saber do produto" em três mensagens recebe **uma** resposta;
   - pergunta com mais de **6 h** não é respondida (ligar o agente não responde o histórico);
   - a última mensagem é do nosso lado (humano escreveu): não responde;
   - mensagem nossa que **falhou** ao enviar não conta como resposta: a pergunta segue esperando.
6. **Trave a conversa** (10 min, com carimbo próprio: só quem travou solta). Nunca dois processos, nem o
   agente e o follow-up, no mesmo lead.
7. **Prepare a mídia pendente:** transcreva áudios, leia imagens e PDFs (`docs/03-midia.md`).
8. **Monte o prompt em duas partes:**
   - **prefixo, idêntico byte a byte em toda chamada da mesma empresa:** regras do sistema + ficha. Nada
     variável aqui (data, nome, estado), senão o cache do provedor não vale e o custo sobe;
   - **saudação pela hora:** se a ficha usa `{saudacao}`, o estado leva Bom dia, Boa tarde ou Boa noite pela
     hora do fuso do lead (o servidor costuma rodar em UTC). Muda com a hora: só na parte variável;
   - **mês vigente:** se a ficha usa `{mes_vigente}` (uma condição que vale dentro do mês, por exemplo), o
     estado leva o nome do mês no fuso da empresa (`mesVigente` em `referencia/texto.mjs`). Ninguém edita a
     ficha na virada. Muda com o mês: só na parte variável, e só quando a ficha usa a chave;
   - **texto literal da ficha com `{primeiro_nome}`** (o que o código confere palavra por palavra): troque pelo
     nome **antes** da conferência; sem nome, sai junto com a vírgula que o precede (`referencia/texto.mjs`);
   - **parte variável:** estado atual (primeiro nome, etapa, BANT em sim/não/não se sabe, tags), a conversa
     (últimas **20 mensagens**, cada uma cortada em 1.000 caracteres; mídia lida em até 2.200) e a linha
     final "Responda à última mensagem do lead.".
   - Rótulos de autor na conversa: `Lead`, `Lead (áudio)`, `Lead (imagem)`, `Lead (documento)`, `Você`
     (o agente), `Você (retomada)` (follow-up), `Equipe (nome)` (humano do nosso lado).
9. **Confira o teto de gasto ANTES de chamar** (estimativa do pior caso: caracteres ÷ 2,5 tokens de
   entrada + o máximo de saída). No teto: não chama e reagenda o lead em 10 min, para os leads de uma
   empresa no teto não travarem a fila das outras.
10. **Chame o modelo** (timeout 60 s, máximo de saída 2.000 tokens). **Conferência** do texto
    (`conferirResposta`; chave da ficha que sai crua na mensagem, como `{mes_vigente}`, também reprova). Reprovou: **segunda e última tentativa**, com os erros escritos no prompt
    (`instrucaoDeCorrecao`). Reprovou de novo: não envia nada e passa ao humano.
11. **Antes de enviar, confira se a resposta ficou velha** (`respostaFicouVelha`): o lead mandou outra
    mensagem, um humano assumiu ou escreveu, a etapa mudou na mão? Descarte. A próxima rodada responde tudo
    junto. O custo já está registrado; enviar resposta velha é o que mais denuncia o robô.
12. **Envie mensagem a mensagem:**
    - "digitando..." proporcional: **40 ms por caractere, entre 1,2 s e 6 s** (`digitandoMs`);
    - pausa de **1 s + até 2 s aleatórios** antes de cada mensagem depois da primeira;
    - a cada pausa, reconfira se o humano assumiu ou escreveu: se sim, **o que falta não sai**.
13. **Só depois do envio, aplique o registro** (etapa, BANT, tags, nome). Se o envio falhou, o lead não
    avança sem ter recebido a mensagem. A etapa só muda **se ninguém mexeu nela durante a geração**
    (atualização condicional): arrasto manual no funil sempre vence o agente.
14. **Passe ao humano quando pedido** (`chamar_humano`), com atualização condicional (duas rodadas juntas
    não avisam duas vezes). O aviso ao responsável leva nome, motivo e link, **nunca o texto da conversa**.
15. **Lead de alto valor avisa uma vez** (opcional). Se o registro do passo 13 fez o lead **passar** a ser de
    alto valor (antes não passava, agora passa), pela tag que o modelo gravou na conversa, saia um aviso de
    reclassificação. Regras e travas:
    - **A regra de "alto valor" tem uma casa só** (um arquivo com o piso em número), usada pelo aviso, pelo
      destaque no funil e pelo aviso de cadastro novo. Quem precisar de cópia gera a cópia, com teste que
      falha enquanto as duas divergirem.
    - **Vale o piso da faixa** ("de 800 a 1.000" é 800); "até", "menos de" e "abaixo de" não têm piso. A
      resposta do formulário e a tag da conversa são duas fontes: basta uma passar.
    - **Primeira linha com o selo e a faixa**, depois o nome e o link. Nunca o telefone nem o texto da conversa.
    - **Chave única por lead gravada antes do envio** (`alto-valor:<lead>`) e apagada se nenhum destino
      recebeu: não repete, e falha de envio não some calada. Sucesso e falha viram evento no lead.
    - **Tag posta à mão pela equipe não avisa** (quem pôs já sabe). O lead que já chega de alto valor pelo
      cadastro leva o selo no próprio aviso de cadastro, sem segundo aviso.
    - Em ensaio, vai só ao número de teste; conta de demonstração nunca recebe. Não muda o atendimento, o
      follow-up nem disparo.

## Eco do WhatsApp (essencial para o handoff funcionar)

A API devolve ao webhook o eco de tudo que o seu número manda. Se você não reconhecer o eco, ele parece
"um humano escreveu" e o agente para ou se confunde.

- **Grave a linha da mensagem que vai sair ANTES de chamar o envio** (o eco pode chegar antes da resposta
  da API). O webhook casa o eco com essa linha pendente por id ou por corpo igual numa janela de 60 s.
- Todo tipo de mensagem enviada (texto, áudio, imagem, vídeo) grava a linha pendente com **o mesmo corpo
  que o webhook dá ao eco daquele tipo**. Um áudio enviado cujo eco chegou como `[áudio]` sem linha
  pendente igual virou "humano assumiu" na primeira resposta.
- Envio sem resposta da API: a mensagem pode ter saído. **Nunca reenvie** às cegas; o eco confirma.

## Handoff humano: escolha uma política e escreva

| Política | Quando o humano escreve no WhatsApp | Para usar quando |
|---|---|---|
| **A · fala do humano é contexto** (padrão recomendado) | o agente lê, usa, nunca contradiz nem repete, e segue atendendo. Só para pelo botão "Assumir" | o dono responde do celular de vez em quando e não quer o lead parado |
| **B · humano escreveu, agente para** | a conversa passa ao humano na hora | a equipe comercial assume a conversa e o agente atrapalharia |

O erro que gerou a escolha: com a política B implícita, qualquer "ok" do dono no celular parava o agente e
4 leads ficaram parados dias sem ninguém perceber. **A troca de dono da conversa só acontece por ação
explícita** (botão, ou o próprio agente chamando o humano), nunca por efeito colateral.

**Com a política B, a equipe que escreve antes da qualificação mínima não tira o lead do agente.** A fala do
humano só passa a conversa ao humano depois que a qualificação mínima fechou (o lead está em proposta ou
ganho, ou já passou por proposta no histórico de etapas). Antes disso ela é contexto, como na política A: o
agente não repete o que a equipe já respondeu e segue só o que falta da qualificação mínima
(`docs/01-metodo-de-venda.md`, "Abertura leve e qualificação mínima"). Sem essa regra, um "oi, já te
respondo" da equipe no começo deixa o lead sem nome, sem cidade e sem faixa, e o vendedor recebe uma conversa
vazia. Funil que já converte muito bem com a equipe assumindo cedo pode deixar a política B desligada: é uma
chave por conta, não regra global.

### A variante para a equipe que já atende: assumir desde a primeira mensagem

Há operação em que a equipe começa a conversar antes de qualquer qualificação e o agente escreve por cima de quem
já atende. Para ela, uma **segunda chave** por conta, que só vale junto da primeira (política B ligada):

1. **Em qualquer etapa**, a fala humana, pelo celular ou pela caixa de entrada, passa o lead ativo para o humano.
   Ligada sozinha, sem a política B, ela não faz nada.
2. **A resposta automática do WhatsApp Business** (saudação, ausência) não assume.
3. **O follow-up agendado é cancelado** e a mensagem seguinte do lead não entra na fila do agente.
4. **Nada religa o agente sozinho:** resposta a reativação, nutrição ou campanha e novo cadastro do mesmo lead
   continuam com o humano até alguém clicar em **Devolver para IA**. A trava se lê do histórico (existe evento de
   assumir, ou mensagem humana de saída não automática, sem devolução posterior), não só do estado atual do lead,
   que outro fluxo pode reescrever.
5. **Quem liga é só o responsável pelo agente.** A chave fica fora de qualquer integração pela qual o cliente
   muda a própria configuração, e o "desfazer" dessa integração preserva o valor atual dela.
6. **Antes de voltar uma versão do sistema, tire a chave da configuração.** Com validação estrita, a versão
   anterior não conhece o campo e lê a configuração inteira como inválida.

Sem a chave, nada muda nas outras contas. O custo é o mesmo do parágrafo acima: quem assume cedo fica
responsável por colher os dados que o agente colheria.

### O botão Assumir / Devolver para IA: uma regra só, em todo lugar

O botão que passa a conversa de quem atende (a IA ou uma pessoa) existe em vários pontos da tela (cartão do
funil, prévia, caixa de entrada, ficha do lead). **A regra mora numa função só**, e todos os pontos a leem, senão
cada tela decide de um jeito:

1. **Devolver só aparece quando uma pessoa está com a conversa.** Com a IA parada e ninguém atendendo, o botão
   mostra Assumir; devolver direto é pela transferência, que escolhe o destino.
2. **Assumir para a IA e põe quem clicou como atendente**, mesmo no lugar de quem a distribuição pôs com a IA
   ainda ativa. **Nunca toma a conversa que outra pessoa já assumiu**, e quem não é administrador não toma a
   atribuída a outro.
3. **Em ganho e perda a devolução à IA é recusada no servidor**, por qualquer caminho (botão, API, automação),
   com o motivo na tela. Esconder o botão não basta: a trava vale onde o dado muda.

## Anúncio sem identificação não abre lead sozinho

O WhatsApp marca a conversa de quem clicou num anúncio ("veio de anúncio"), e essa marca **fica grudada na
conversa**: meses depois, a mesma pessoa escreve sobre outra coisa (um comprovante de pagamento de um parceiro,
uma dúvida de cliente antigo) e o sistema a trata como lead novo de campanha. O agente responde, o follow-up
persegue, e o relatório conta um lead que nunca veio da campanha.

1. **Marca forte** (o anúncio traz o identificador do clique ou da origem): lead, como sempre.
2. **Marca fraca** (só diz que "veio de anúncio", sem nenhum dos dois identificadores): só abre lead a
   **mensagem de texto** que carrega a **frase-gatilho da empresa** (a que o anúncio pré-preenche) ou uma das
   mensagens prontas de anúncio da lista da conta, inteira ou no começo, com a origem registrada como anúncio.
   Todo o resto é ignorado e anotado como "anúncio sem id": a equipe da empresa atende no WhatsApp dela.
3. **A lista das mensagens prontas sai dos dados, não de palpite**: as primeiras mensagens dos leads que vieram
   com identificador (o texto que se repete em duas ou mais empresas, mais a padrão do WhatsApp). Trocar a lista
   é refazer essa medida.
4. **Meça antes de ligar**: rode a regra sobre o histórico (por exemplo, 60 dias) e conte quantos leads
   de marca fraca ela manteria e quantos ignoraria. Se ignorar lead que a empresa queria, a lista de mensagens
   prontas está curta.

## O agente num número que também é pessoal

Às vezes o lead chega num número que alguém usa para a vida dele: o dono atende do próprio celular, ou o canal
comercial não pode ser conectado porque o mesmo número já está conectado como pessoal (**nunca conecte o mesmo
número duas vezes** na API de WhatsApp: use a conexão que existe). O agente pode atender ali, desde que o padrão
seja **não ver e não falar**:

1. **Só entra no CRM quem provou que é lead**: clique em anúncio com identificador, ou a frase-gatilho da empresa
   (de qualquer ficha). O lead nasce **já marcado com essa conexão, na mesma transação**; depois disso, só a
   conversa dele é lida. Conversa pessoal, grupo, histórico sincronizado e lead de outra conexão não gravam nada
   nem recebem resposta.
2. **Lead antigo, sem essa marca, fica de fora**, mesmo que clique no anúncio de novo.
3. **Aqui a marca fraca de anúncio é mais estrita** que no canal comercial (a lista de mensagens prontas não
   vale). Sem identificador de clique nem de origem, abre lead só a frase-gatilho **ou** o contato que **nunca
   conversou** com o dono do número. Em conversa antiga segue descartada: a marca fica grudada e um contato
   pessoal que clicou um dia receberia resposta do agente.
   - **"Nunca conversou" é decidido pelo que está guardado:** nenhuma mensagem do contato com mais de 10 minutos,
     nenhuma do dono antes dela e histórico que não esteja cheio (janela limitada pode ter apagado o passado).
     **Na dúvida, a conversa é antiga.** Quem só conversou antes do que o banco conhece vai parecer novo.
     Encaminhada e sem marca nenhuma continuam fora.
   - **O mesmo contato mora em mais de um endereço:** o identificador oculto do WhatsApp (`@lid`) e o telefone,
     e, em números brasileiros, com e sem o 9º dígito. A API pode trocar o `@lid` pelo telefone antes do
     webhook, e um conhecido antigo parece novo. Guarde o telefone junto de cada conversa e compare **todos**.
   - **Descarte de contato novo deixa uma linha de log** com o código do motivo e quais marcas vieram (sim ou
     não). Nunca nome, número, texto ou id. Sem isso, um lead perdido não se explica depois.
   - **Lead sem origem identificada e sem frase** vai para a ficha que tem anúncio, quando só uma das fichas da
     empresa tem; sem nenhuma, fica na principal.
   - **Duas trilhas anunciadas na mesma empresa:** cada uma recebe o lead pela frase-gatilho ou pelo identificador
     do anúncio dela. O clique sem identificador e sem frase vai para a **trilha declarada como padrão** (a que já
     rodava), nunca para a ficha principal. Assim, anunciar a segunda não muda o comportamento da primeira.
4. **A fala do dono pelo celular entra na conversa e não para o agente** (política A, acima).
5. **Envio bloqueado por padrão** na camada de envio, antes da chamada de rede. Cada exceção tem nome próprio e só
   é dada **depois de ler no banco** que o lead é daquela empresa e daquela conexão: texto e nota de voz, nunca
   grupo nem número avulso. Um teste falha se outro arquivo usar a autorização.
6. **O estado do número vem dessa conexão**, não da tabela de canais comerciais: agente, envio e follow-up leem o
   mesmo lugar, e o follow-up confere o número de cada lead antes de mandar.
7. **Assine o recibo de entrega** nessa conexão e grave só o de mensagem enviada a lead dela. Sem o recibo, todo
   toque do follow-up conta como não entregue e o freio de entrega dispara. Mude só o webhook, sem reconectar.
8. **O webhook do CRM continua descartando a conexão pessoal antes de tocar o banco**: o lead entra por uma porta
   só. Log sem conversa, nome ou telefone.

## Duas fichas na mesma empresa: a trilha do lead escolhe

Empresa que atende dois públicos com o mesmo número (clientes finais e parceiros, por exemplo) pode ter uma
segunda ficha, chamada de trilha. Enquanto o lead apontar para uma trilha que existe, **o prompt e a conferência
usam a ficha dela**, sem o áudio de abertura nem as ofertas extras da ficha principal. Trilha removida: o lead
volta à ficha principal sozinho, sem erro e sem ficar sem atendimento.

## Conversa que não é venda: o gatilho de processo seletivo

Toda empresa que anuncia uma vaga recebe, no mesmo WhatsApp do comercial, mensagens de candidato ("vi a vaga
de vendedor", "quero me candidatar"). Se isso entra como lead, o agente gasta IA tentando vender a quem quer
emprego, o follow-up persegue o candidato, e relatório, funil e custo por lead ficam sujos. A regra: **quem
escreve com a frase da vaga vira candidato, nunca lead, e recebe uma resposta pronta, uma vez, sem IA.**

1. **A frase é configuração da empresa, não do código.** Até 10 frases por empresa, cada uma ligável e
   desligável. Sem configuração, nada muda. Frase com menos de 10 caracteres é ignorada (curta demais casa
   com conversa comum).
2. **A comparação perdoa o jeito de escrever:** em qualquer ponto do texto, sem acento, caixa e pontuação, e
   com até 15% de erro de digitação (distância de edição sobre o tamanho da frase).
3. **Tabelas próprias, nunca as do lead.** O candidato e as mensagens dele moram em tabelas separadas. Assim
   o agente de vendas, o follow-up, a nutrição, a reativação, os relatórios, o painel, o funil e o custo por
   lead **nunca o veem, por construção**, sem depender de cada módulo lembrar de um filtro.
4. **Ordem da classificação:** primeiro "já é lead?", depois "é candidato?", só depois disparo, anúncio e
   demais gatilhos. Quem já é lead segue lead mesmo citando a vaga; quem já é candidato segue candidato mesmo
   clicando num anúncio depois.
5. **Resposta pronta, sem IA, uma vez só, por uma saída só.** Uma única função envia ao candidato. Ela
   reivindica a resposta de forma atômica (atualiza de `pendente` para em envio e confere que uma linha mudou)
   e **nunca tenta de novo**. Antes de enviar, confere a configuração ligada, o canal conectado, a pausa da IA
   daquela conversa e o modo ensaio (em ensaio, só os números de teste recebem). O resultado fica gravado:
   `bloqueada` (uma trava segurou), `incerta` (o WhatsApp não respondeu: não reenvia, porque pode ter saído),
   `falhou` (recusado). O webhook chama a resposta depois de gravar a mensagem, e essa chamada nunca lança
   erro para cima: candidato nunca derruba o recebimento de lead.
6. **O resto da conversa fica com ele.** As mensagens seguintes do candidato, a resposta da equipe pelo
   celular e o eco da nossa própria resposta entram só nas tabelas do candidato. No log, só o nome do erro,
   nunca o conteúdo (candidato manda currículo e dado pessoal).
7. **A equipe vê numa caixa própria, só leitura**, visível a quem administra a conta, nunca a todo usuário; a
   conversa com o candidato segue pelo WhatsApp da empresa, com gente.
8. **O `/reset` do ensaio apaga também o candidato de teste**, senão o número de teste fica preso como
   candidato e nunca mais testa o funil de venda.

É a exceção nomeada à regra "conversa que não é lead não grava nada" (passo 2 do fluxo): o candidato é
gravado, mas num lugar onde a venda não alcança. O mesmo desenho serve a qualquer outro fluxo paralelo ao de
venda que chegue pelo mesmo número (fornecedor, imprensa, suporte de cliente antigo).

### Se a empresa usa um CRM externo: o card do candidato anda sozinho para o recrutamento

Quando há sincronia com um CRM de terceiro, o candidato costuma nascer lá como "nova oportunidade" de venda
(a integração do próprio WhatsApp cria o card). Sem tratar isso, o erro que o gatilho corrigiu aqui continua
vivo do lado de lá: o vendedor vê candidato no funil de venda. A regra: com a sincronia **e** o gatilho
ligados na empresa, o card sai da etapa de entrada da venda para a etapa de recrutamento.

1. **Fila própria, na mesma transação.** O candidato que nasce entra numa fila de movimentos só dele, na mesma
   transação que grava o candidato. Nada vai para as tabelas de lead nem para a fila de movimentos de venda.
2. **Achar o card pelo telefone** (e pela variante do nono dígito, ou a equivalente do país), exigindo
   exatamente um. Nenhum card: tenta a cada minuto até 30 min depois de o candidato nascer; só então registra
   "sem card", sem contar como falha nem pausar.
3. **Só anda o card que está apenas na etapa de entrada** do funil sincronizado, não excluído nem perdido. Já no
   recrutamento: "já está lá". Qualquer outra etapa ou funil: "fora da etapa". **Nunca para trás.**
4. **Escreve e relê.** Adiciona a etapa de recrutamento informando a etapa de origem e relê o card (3 vezes, com
   2 s). Está só no recrutamento: movido. Ficou nas duas: uma remoção da etapa de entrada e nova releitura.
   Qualquer outro resultado pausa a sincronia da empresa. Releitura (ou remoção) sem resposta fica "a conferir",
   e a rodada seguinte relê **sem repetir a escrita**.
5. **Mapa de etapas lido pelos nomes** (funil de origem, etapa de entrada, funil de destino, etapa de
   recrutamento) a cada vez que a configuração é aplicada; nome que falta ou se repete recusa a configuração.
6. **Nasce desligado e em ensaio**, e só o administrador muda. O modo real só depois de um ensaio ter mostrado ao
   menos um movimento que faria. Ligar ou trocar de modo põe na fila os candidatos das últimas 24 h e descarta a
   fila do outro modo.
7. **O freio é o mesmo da sincronia de venda:** acesso negado (inclui token vencido) pausa na hora, 5 falhas
   seguidas pausam e divergência na releitura pausa tudo daquela empresa; a retomada é uma ordem só, para os
   dois fluxos. Falha comum tenta de novo em 15 min, até 3 vezes.
8. **Sem dado pessoal para fora.** Painel e prévia mostram só nome da etapa, resultado e data; nome, telefone,
   card e token nunca entram em log, aviso, painel ou prévia. A integração nunca cria, apaga nem edita lead,
   card ou campo: só move a etapa.

## Freios de segurança e de custo

| Freio | Valor | Por quê |
|---|---|---|
| Chamadas por conversa por hora | 20, depois humano + aviso | um número sozinho (robô, brincadeira) esgotaria o teto do mês |
| Teto mensal por empresa | conferido antes de cada chamada; aviso a 80%, para a 100% | custo nunca é surpresa |
| Falha técnica | espera 30 s, 60 s, 120 s; na 3ª, humano | não martelar a API caída nem deixar o lead sem ninguém |
| Resposta torta que a API já cobrou | direto ao humano, sem nova tentativa paga | não pagar duas vezes pelo mesmo erro |
| Entrega recusada depois do aceite | conta como falha: 30 s, 60 s; na 3ª, humano + aviso | quem bloqueou o número não recebe nada, e o agente não pode insistir sozinho |
| Modo ensaio | o agente nasce desligado e só responde a números de teste, com `/reset` para recomeçar (`docs/08-ensaio-e-lapidacao.md`) | nada chega a lead real sem ser visto antes |

## A recusa que chega depois do aceite

A API do WhatsApp aceita o envio, devolve o id e, segundos depois, o recibo de entrega volta com erro (quem
bloqueou o número, por exemplo). Para o agente, mensagem que falhou não responde a pergunta: sem trava, ele lê
"ainda não respondi" e gera outra resposta paga, e outra. Aconteceu: 22 mensagens em 3 minutos para o mesmo
lead, 3 entregues e 19 recusadas.

1. **Conte a recusa antes de chamar o modelo.** Recusa nova é mensagem do agente, aceita pela API (tem id),
   com status de falha, depois da última fala do lead e enviada depois da espera da falha anterior.
2. **Uma resposta recusada é uma falha só**, com quantas bolhas for.
3. **Espera 30 s, 60 s e na terceira o humano**, com um aviso único que diz o motivo: as respostas não estão
   chegando e a pessoa pode ter bloqueado o número.
4. **O sucesso na hora do envio não zera a contagem** enquanto houver recusa depois da última fala do lead.
   Fala nova do lead encerra a rodada, e a próxima resposta sem recusa limpa a contagem.
5. **O seu webhook precisa receber a atualização de status** da mensagem enviada. Sem o recibo, a trava não existe.

Código de referência: `referencia/entrega.mjs`.

## Quem preenche um formulário e o agente chama

Quando o agente toma a iniciativa assim que o cadastro termina, o lead **nasce já na conexão e na trilha
certas, com a abertura enviada**, e a ficha daquela trilha traz a seção "Quem veio do formulário" dizendo como
seguir. Só dispara para formulários de uma lista declarada, a partir de uma data de início (o histórico não é
chamado), e nasce desligado: ensaio antes do real, e o real só com o sim do dono.

## Número que também atende outras coisas: só o formulário entra

Há número em que o agente só pode falar com quem preencheu o formulário: o mesmo WhatsApp faz disparo em massa,
atende clientes e recebe contato do dia a dia, e quem responde a um disparo continua com uma pessoa. Nesse caso a
conta entra numa lista declarada no código (**só do formulário**), e só o lead com origem `formulário` é atendido.

- **A origem vem gravada no lead** por quem o criou. Lead sem essa marca fica de fora, mesmo com o agente ativo
  nele: na dúvida, o silêncio.
- **A trava vale nos três caminhos**, senão vaza por um deles: a fila que escolhe quem responder, o follow-up e o
  motor, na hora de responder.
- **No motor ela é a primeira checagem**, antes de ler mídia (transcrição, leitura de imagem) ou chamar o modelo:
  quem fica de fora não gasta um centavo. Registre o motivo do pulo (`fora_do_cadastro`).
- **É por conta, não geral:** nas outras contas, anúncio e demais origens continuam entrando como antes.

## Teste com o serviço real, não só com o simulado

Os dois defeitos mais caros que tivemos passaram em todos os testes e quebraram em produção:
o download de mídia (o simulado aceitava o id da mensagem; o real não guardava a mensagem e respondia
"não encontrada", então **nenhum áudio foi transcrito** até alguém olhar) e o formato do pedido ao SDK
(o simulado não validava; o real recusou a primeira resposta). **Todo módulo que fala com modelo ou com a
API de WhatsApp tem pelo menos uma prova contra o serviço de verdade antes de dizer pronto.**
