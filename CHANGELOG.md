# Changelog

## 2027-01-02

- **Número que também atende outras coisas: só o formulário entra** (`docs/02-motor.md`): para a conta que divide o
  WhatsApp com disparo e atendimento humano, o agente e o follow-up só falam com o lead que veio do formulário, e o
  resto é pulado antes de gastar com mídia ou modelo. Quem já instalou e está nesse caso: grave a origem no lead e
  aplique o filtro na fila, no follow-up e no motor.

## 2027-01-01

- **A recusa que chega depois do aceite também conta** (`docs/02-motor.md`, `docs/05-erros-que-ja-cometemos.md`,
  `referencia/entrega.mjs`): quando o WhatsApp aceita o envio e o recibo volta com erro, o agente conta uma falha
  por resposta, espera 30 e 60 segundos e na terceira chama o humano, em vez de responder em laço. Quem já
  instalou: leve a trava para antes da chamada do modelo e confira que o webhook recebe o status das mensagens.
- **Quem preenche o formulário e o agente chama** (`docs/02-motor.md`, `prompt/ficha-da-empresa.md`): o lead
  nasce com a abertura enviada, e a ficha diz como seguir.

## 2026-12-31

- **Mês vigente sem editar a ficha, e chave crua não sai** (`docs/02-motor.md`, `docs/04-follow-up.md`,
  `docs/05-erros-que-ja-cometemos.md`, `prompt/`, `referencia/texto.mjs`, `referencia/conferencia.mjs`):
  `{mes_vigente}` vira o nome do mês no fuso da empresa, na resposta e no follow-up, e qualquer `{chave}` que
  sobrar na mensagem reprova na conferência. Quem já instalou: leve a trava para a sua conferência.

## 2026-12-30

- **A equipe pode assumir desde a primeira mensagem** (`docs/02-motor.md`, `docs/05-erros-que-ja-cometemos.md`,
  `prompt/ficha-da-empresa.md`): segunda chave por conta, só junto da política B. A fala humana para o agente e o
  follow-up em qualquer etapa, e reativação, campanha e novo cadastro não o religam até a devolução. Quem já
  instalou e não quer isso não precisa mudar nada.

## 2026-12-29

- **Eco da pergunta não é dado do projeto** (`docs/01-metodo-de-venda.md`, `docs/05-erros-que-ja-cometemos.md`,
  `referencia/projeto.mjs`): quem responde só a palavra da própria pergunta, ou algo que não informa nada, não passa
  mais ao vendedor. Quem já instalou: informe `palavrasDaPergunta` na configuração.

## 2026-12-25

- **As perguntas do projeto antes de encaminhar** (`docs/01-metodo-de-venda.md`, `referencia/projeto.mjs`): para
  que é, as perguntas da ficha, pagamento e prazo, uma por mensagem, mesmo em campanha de formulário; o código
  troca o fechamento pela pergunta que falta e só passa ao responsável quem disse um dado do projeto. A saída por
  silêncio passa a valer para qualquer dessas perguntas. O complemento final fica só com o que é opcional.
- **Duas trilhas anunciadas** (`docs/02-motor.md`): o clique sem identificação e sem frase vai para a trilha
  padrão declarada, nunca para a ficha principal.

## 2026-12-24

- **A última pergunta antes de encaminhar: pra quando** (`docs/01-metodo-de-venda.md`, `referencia/prazo.mjs`):
  uma vez só, travada por código; este mês ou o próximo conta como interesse real; quem fica em silêncio vai ao
  responsável depois de 2 h sem receber nova mensagem.
- **Anúncio sem identificação no número pessoal** (`docs/02-motor.md`): passa a abrir lead também para o contato
  que nunca conversou com o dono, comparando todos os endereços do mesmo contato; descarte deixa o motivo no log.
- **Saudação pela hora e nome no texto literal** (`docs/02-motor.md`, `referencia/texto.mjs`): `{saudacao}` só na
  parte variável do prompt; `{primeiro_nome}` trocado antes da conferência.

## 2026-12-23

- **O agente num número que também é pessoal** (`docs/02-motor.md`): para quem não pode conectar o mesmo número
  duas vezes. Só entra no CRM o lead de anúncio identificado ou de frase-gatilho; marca fraca de anúncio não abre
  lead sozinha; envio bloqueado por padrão, liberado só depois de ler o lead no banco; recibo de entrega assinado
  para o follow-up não se frear sozinho.

## 2026-12-18

- **Anúncio sem identificação não abre lead sozinho** (`docs/02-motor.md`): a marca "veio de anúncio" fica grudada
  na conversa de quem um dia clicou. Sem identificador de clique nem de origem, só abre lead a mensagem de texto
  com a frase-gatilho da empresa ou uma mensagem pronta de anúncio; o resto é ignorado e a equipe atende. A lista
  das mensagens prontas sai dos dados, e a regra se mede no histórico antes de ligar.
- **Assumir / Devolver para IA, uma regra só** (`docs/02-motor.md`): devolver só quando uma pessoa está com a
  conversa, assumir nunca toma a conversa de outra pessoa, e em ganho e perda a devolução é recusada no servidor.
- **Duas fichas na mesma empresa** (`docs/02-motor.md`): a trilha do lead escolhe a ficha; trilha removida volta à
  principal.

## 2026-12-16

- **Valor exato antes do orçamento, por empresa** (`docs/01-metodo-de-venda.md`): chave opcional para quem não
  pode orçar só com a faixa do formulário. O agente pede o valor (no máximo duas vezes), o código reprova o
  fechamento sem valor dito pelo lead, lido no anexo ou posto pela equipe, e tag com faixa ou número inventado não
  é gravada. Corrige o repasse ao vendedor com faixa que não batia com o valor real.

## 2026-12-13

- **Aviso único de lead de alto valor** (`docs/02-motor.md`, passo 15): quando a tag gravada na conversa faz o
  lead passar do piso, o responsável recebe um aviso de reclassificação com a faixa na primeira linha. Piso numa
  casa só, chave gravada antes do envio e apagada se ninguém recebeu, tag manual não avisa, ensaio só no número
  de teste.

## 2026-12-03

- **Candidato de vaga no CRM externo** (`docs/02-motor.md`): com sincronia e gatilho de processo seletivo
  ligados, o card do candidato sai sozinho da etapa de entrada da venda para a etapa de recrutamento. Fila
  própria na mesma transação, busca por telefone com espera de até 30 min, movimento nunca para trás, escrita
  relida sem repetição do envio, ensaio antes do real, freio compartilhado com a sincronia e nenhum dado pessoal
  em log ou painel.

## 2026-12-02

- **Exceção por empresa: etapas próprias da ficha** (`docs/01-metodo-de-venda.md`): a empresa cuja ficha já traz
  uma estrutura de etapas completa pode trocar a regra da qualificação mínima por "seguir as etapas da ficha na
  ordem e só ir a proposta e chamar o responsável onde a ficha mandar". Chave em lista curta no código, decidida
  pelo dono do sistema, com a seção de regras fixas regravada nas fichas salvas por um comando. Aviso: chamar o
  responsável passa o lead ao humano, e o que a ficha mandar depois não sai pelo agente.

## 2026-12-01

- **Gatilho de processo seletivo** (`docs/02-motor.md`): quem escreve ao WhatsApp do comercial com a frase de
  uma vaga anunciada vira candidato em tabelas próprias, nunca lead, e recebe uma vez uma resposta pronta, sem
  IA. Frase configurável por empresa (até 10, tolerante a acento, caixa, pontuação e até 15% de erro de
  digitação), ordem da classificação, envio único com reivindicação atômica e sem nova tentativa, travas de
  canal, pausa e modo ensaio, caixa só leitura para quem administra e `/reset` do ensaio apagando o candidato
  de teste. Agente de vendas, follow-up, relatórios e custo por lead nunca o veem, por construção.

## 2026-11-30

- **Abertura leve e qualificação mínima** (`docs/01-metodo-de-venda.md`): a primeira mensagem nunca pede dado
  pesado ou técnico; a qualificação mínima é curta e fixa e, fechada, já passa o lead ao vendedor; todo o resto
  vai numa única mensagem final de complemento, opcional, que nunca trava o encaminhamento. Base: cerca de 750
  conversas reais, 28% sem resposta à primeira mensagem, 42 a 44% quando ela pedia três dados de uma vez.
- **Handoff com a política "humano escreveu, agente para"** (`docs/02-motor.md`): a fala da equipe só tira o lead
  do agente depois que a qualificação mínima fechou; antes, é contexto.
- Dois erros novos com a trava de cada um em `docs/05-erros-que-ja-cometemos.md`.

## 2026-11-25

- Nome novo do repositório e links atualizados.

## 2026-11-24

- 1.0.0: método de venda, prompt, travas em código, erros já corrigidos, ensaio pelo WhatsApp e os dois caminhos
  de lapidação.
