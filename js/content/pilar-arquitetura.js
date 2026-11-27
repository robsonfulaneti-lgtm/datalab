/* ═══════════════════════════════════════════════════════════
   PILAR 1 · ARQUITETURA
   "A única coisa capaz de te diferenciar dos vibe coders é
   conhecer de arquitetura e cloud."
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'arquitetura', nome:'Arquitetura', icone:'🏛️', cor:'#00e5ff',
resumo:'Como um sistema é montado por dentro e por que foi montado assim. É o que separa quem pede uma solução de quem avalia se a solução se sustenta.',
modulos:[
 {id:'camadas', nome:'Camadas e responsabilidades', desc:'Onde cada coisa vive e por quê'},
 {id:'comunicacao', nome:'Comunicação entre sistemas', desc:'API, fila, evento, webhook'},
 {id:'decisao', nome:'Decisões de arquitetura', desc:'Trade-offs, acoplamento, falha'}
],
questoes:[], casos:[]
});

MODULO.add('arquitetura', {
id:'arq-1', num:1, mod:'camadas', nome:'Arquitetura de sistemas',
resumo:'As decisões estruturais que determinam se um sistema aguenta crescer, falhar e ser mantido por outra pessoa. É a conversa que você precisa sustentar com engenharia.',
min:60,
consolidado:[
 'Toda arquitetura é uma troca: você escolhe qual problema aceita ter.',
 'Acoplamento é o custo de mudar: quanto mais acoplado, mais caro cada alteração.',
 'Síncrono espera resposta e propaga falha; assíncrono desacopla e aceita atraso.',
 'O que roda no cliente é conveniência; o que roda no servidor é regra.',
 'Sistema sem observabilidade não é sistema confiável — é sistema sem notícias.'
]});

ESTUDO.add('arq-1', {
id:'arq-1-u1', ordem:1, titulo:'Arquitetura é escolher qual problema ter',
secoes:[
 {p:'Existe uma frase que resume a disciplina inteira: **não existe arquitetura certa, existe a troca que você aceitou fazer.** Toda decisão estrutural resolve um problema e cria outro. O trabalho não é evitar problemas — é escolher conscientemente quais você prefere ter.'},
 {t:'As trocas que aparecem em toda decisão', tabela:{cab:['Você ganha','Você paga'],linhas:[
   ['Velocidade de resposta (cache)','Dado possivelmente desatualizado'],
   ['Dado sempre atual (consulta direta)','Latência e carga na origem'],
   ['Simplicidade (tudo em um sistema)','Difícil escalar uma parte só'],
   ['Escalabilidade (sistemas separados)','Complexidade de rede e operação'],
   ['Flexibilidade (configurável)','Mais caminhos para testar e quebrar'],
   ['Segurança (mais barreiras)','Fricção para quem usa']
 ]}},
 {t:'O que isso muda no seu trabalho', p:'Quando o time de engenharia diz "não dá para fazer em tempo real", a resposta de alguém que entende arquitetura não é "mas o diretor quer". É: *"o que a gente perde aceitando 15 minutos de defasagem, e o que a gente ganha?"* Essa pergunta transforma você de mensageiro em participante da decisão.'},
 {t:'As três perguntas que revelam a arquitetura de qualquer sistema', passos:[
  '**Onde o dado mora?** Um banco, vários, um arquivo, a memória de um processo.',
  '**Quem fala com quem, e como?** Chamada direta, fila, evento, arquivo depositado.',
  '**O que acontece quando uma parte cai?** O resto continua, degrada ou para junto.'
 ]},
 {dica:'Em qualquer reunião técnica, fazer essas três perguntas te coloca no nível da conversa. São as mesmas perguntas que um arquiteto faz.'}
],
caso:{t:'O pedido do diretor',
 p:'A diretoria quer que o dashboard de vendas mostre o pedido no mesmo segundo em que ele é fechado no Salesforce. Hoje a carga roda de hora em hora. O time de engenharia diz que "dá, mas vai ficar caro e instável".'},
q:{
 pergunta:'Qual é a postura de quem entende arquitetura nessa conversa?',
 ops:[
  {t:'Levantar o que muda na decisão de negócio com 1 segundo em vez de 1 hora, e trazer o custo e o risco como parte da escolha',
   ok:true,
   fb:'Isso. A pergunta de arquitetura não é "dá para fazer?" — quase tudo dá. É "o que a gente ganha, o que a gente paga, e a troca compensa?". Trazer isso para a mesa é o que diferencia você de quem só repassa pedidos.'},
  {t:'Defender o pedido do diretor: se ele quer tempo real, engenharia tem que entregar',
   fb:'Esse é o papel de mensageiro. Você transporta a exigência sem agregar julgamento — e quando o custo aparecer ou o sistema instabilizar, você não terá participado da decisão nem terá como defendê-la.'},
  {t:'Aceitar a resposta da engenharia e informar ao diretor que não é possível',
   fb:'Também é mensageiro, só que na direção oposta. "Caro e instável" não é "impossível" — é um custo que alguém precisa avaliar. Sem traduzir isso em termos de negócio, a decisão não acontece.'},
  {t:'Propor uma solução técnica alternativa imediatamente, como streaming de eventos',
   fb:'Pular para a solução antes de entender o requisito é o erro mais comum de quem está aprendendo arquitetura. Talvez 5 minutos resolvessem; talvez o diretor queira só saber se o número está atualizado. Entenda o problema antes de desenhar.'}
 ],
 reforco:'Arquitetura é a disciplina de tornar trocas explícitas. Quem explicita a troca participa da decisão; quem só transporta exigências fica fora dela.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u2', ordem:2, titulo:'Monolito, serviços e o meio do caminho',
secoes:[
 {p:'A escolha mais citada em arquitetura, e a mais mal compreendida. **Monolito** é uma aplicação única: todo o código roda junto, no mesmo processo. **Microsserviços** são vários sistemas pequenos e independentes, cada um com sua responsabilidade e, idealmente, seu banco.'},
 {t:'A comparação honesta', tabela:{cab:['','Monolito','Microsserviços'],linhas:[
   ['Começar','Rápido','Lento — infra antes do produto'],
   ['Entender o fluxo','Tudo em um lugar','Rastrear entre serviços'],
   ['Escalar uma parte só','Não — escala tudo junto','Sim'],
   ['Deploy','Tudo de uma vez','Independente por serviço'],
   ['Falha','Pode derrubar tudo','Isolada (se bem desenhada)'],
   ['Transação entre partes','Simples','Difícil — não há commit único'],
   ['Precisa de','Disciplina de código','Disciplina de código + operação']
 ]}},
 {t:'O que quase ninguém diz', p:'Microsserviços não são a evolução natural do monolito. Eles resolvem um problema específico — **times independentes precisando entregar sem esperar uns aos outros**, e partes do sistema com necessidades de escala muito diferentes. Se você não tem esses dois problemas, está importando a complexidade sem o benefício.'},
 {t:'O meio do caminho que costuma ser a resposta certa', p:'**Monolito modular**: uma aplicação só, mas organizada em módulos com fronteiras claras — cada um dono dos seus dados, conversando por interfaces definidas. Você ganha a clareza de limites sem pagar o preço de rede, deploy e observabilidade distribuída. E, se um dia um módulo precisar virar serviço, a fronteira já existe.'},
 {atencao:'O erro clássico: dividir em microsserviços e manter um banco compartilhado entre eles. Você fica com a complexidade de rede **e** o acoplamento do monolito — o pior dos dois mundos. Se compartilham banco, não são independentes.'}
],
caso:{t:'A proposta da consultoria',
 p:'Uma consultoria propõe quebrar o sistema interno da empresa — usado por 40 pessoas, mantido por 2 desenvolvedores — em oito microsserviços, "para ficar escalável e moderno".'},
q:{
 pergunta:'Qual é a pergunta que você faz antes de concordar?',
 ops:[
  {t:'Quais problemas concretos de hoje isso resolve — há times travando uns aos outros, ou alguma parte com necessidade de escala muito diferente?',
   ok:true,
   fb:'Exato. Com 2 desenvolvedores não existe o problema de times se bloqueando, e 40 usuários não pressionam escala. Sem esses dois problemas, oito serviços significam oito deploys, oito monitoramentos e rastreamento distribuído para uma equipe que mal dá conta de um.'},
  {t:'Quanto tempo leva e quanto custa a migração',
   fb:'Importante, mas é a segunda pergunta. Se a mudança não resolve um problema real, o preço é irrelevante — qualquer valor é caro demais por um benefício inexistente.'},
  {t:'Qual tecnologia eles pretendem usar em cada serviço',
   fb:'Isso é detalhe de implementação, e discutir ferramenta antes de justificar a arquitetura é o caminho mais rápido para aprovar algo pelo motivo errado.'},
  {t:'Nenhuma — microsserviços são o padrão moderno e trazem escalabilidade',
   fb:'"Moderno" não é critério de arquitetura. Microsserviços resolvem um problema organizacional específico; aplicados sem esse problema, entregam complexidade pura. Muita empresa grande voltou de microsserviços para monolito modular justamente por isso.'}
 ],
 reforco:'A pergunta que desarma qualquer proposta de arquitetura: **qual problema concreto de hoje isso resolve?** Se a resposta é um adjetivo ("moderno", "escalável", "robusto") em vez de um problema, a proposta ainda não está pronta.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u3', ordem:3, titulo:'Acoplamento: o custo real de mudar',
secoes:[
 {p:'**Acoplamento** é o quanto uma parte do sistema depende de outra. É o conceito mais útil de arquitetura, porque ele mede uma coisa que dói todo dia: **quanto custa mudar alguma coisa.**'},
 {t:'Os graus, do pior ao melhor', tabela:{cab:['Grau','Como é','Custo de mudar'],linhas:[
   ['Banco compartilhado','Dois sistemas leem e escrevem na mesma tabela','Altíssimo — mudar a coluna quebra o outro'],
   ['Chamada direta síncrona','A chama B e espera','Alto — B fora do ar derruba A'],
   ['Contrato de API versionado','A chama B por interface estável','Médio — dá para evoluir sem quebrar'],
   ['Evento assíncrono','A publica, B consome quando puder','Baixo — A nem sabe quem ouve']
 ]}},
 {t:'No seu mundo isso é concreto', codigo:
`-- ACOPLADO: o relatório lê a tabela interna do sistema
SELECT * FROM erp_producao.dbo.tb_pedido_item

   → o ERP renomeia uma coluna na atualização
   → seu dashboard quebra, e ninguém te avisou

-- DESACOPLADO: o relatório lê uma view de contrato
SELECT * FROM analytics.vw_pedidos

   → a view é um contrato: colunas e tipos combinados
   → o ERP muda por dentro, a view absorve, o BI não sente`},
 {t:'A pergunta que mede acoplamento', p:'*"Se o time que mantém o outro lado fizer uma mudança sem me avisar, eu quebro?"* Se a resposta é sim, vocês estão acoplados — e isso não é um defeito técnico, é um risco operacional que alguém precisa conhecer.'},
 {dica:'Desacoplar não é sempre certo. Cada camada de desacoplamento acrescenta uma peça para manter. A view de contrato acima é barata e vale quase sempre; uma fila de mensagens entre dois sistemas internos pode ser exagero.'}
],
caso:{t:'A migração do ERP',
 p:'A empresa vai trocar de ERP no ano que vem. Hoje existem 14 relatórios de Power BI lendo direto das tabelas do ERP atual, cada um com seus joins e suas regras.'},
q:{
 pergunta:'O que você faz agora, antes da migração começar?',
 ops:[
  {t:'Criar uma camada de views de contrato entre o ERP e o BI, e apontar os 14 relatórios para ela',
   ok:true,
   fb:'Exato. Com a camada no meio, a migração vira o trabalho de reapontar as views — um lugar — em vez de reescrever 14 relatórios com regras espalhadas. E o trabalho vale mesmo que a migração atrase: você já reduz o risco de qualquer mudança no ERP atual.'},
  {t:'Documentar os 14 relatórios para reescrevê-los depois',
   fb:'Documentar ajuda, mas não reduz o trabalho — na hora da migração você ainda reescreve 14 artefatos. A camada intermediária reduz o trabalho de 14 para 1.'},
  {t:'Esperar a migração e adaptar os relatórios conforme eles quebrarem',
   fb:'É a estratégia que transforma a virada em semanas de incêndio, com a diretoria sem relatório. E "conforme quebrarem" assume que você vai perceber — vários vão falhar em silêncio, devolvendo número errado.'},
  {t:'Pedir ao fornecedor do novo ERP que mantenha os mesmos nomes de tabela',
   fb:'Improvável de conseguir e frágil mesmo se conseguir: nomes iguais não garantem mesma semântica. Um `status` com os mesmos nomes de coluna pode ter valores completamente diferentes.'}
 ],
 reforco:'Camada de contrato entre o sistema de origem e o consumo analítico é a decisão de arquitetura mais barata e de maior retorno no mundo de BI. Uma view bem definida paga a migração inteira.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u4', ordem:4, titulo:'Síncrono, assíncrono e filas',
secoes:[
 {p:'**Síncrono** é pedir e esperar: você chama, fica parado, recebe a resposta. **Assíncrono** é pedir e seguir: você deixa o pedido em algum lugar e alguém processa depois. A escolha determina como o sistema se comporta quando algo falha ou fica lento.'},
 {t:'A diferença que importa', tabela:{cab:['','Síncrono','Assíncrono'],linhas:[
   ['Resposta','Imediata','Depois (ou nunca, para quem chamou)'],
   ['Se o destino cai','Sua chamada falha','A mensagem espera na fila'],
   ['Se o destino fica lento','Você fica lento junto','Você não sente'],
   ['Pico de carga','Derruba o destino','A fila absorve e libera no ritmo'],
   ['Complexidade','Baixa','Alta — ordem, duplicata, erro'],
   ['Quando usar','Preciso da resposta agora','Posso processar depois']
 ]}},
 {t:'O que uma fila realmente resolve', p:'Fila é um amortecedor. Se o sistema de destino processa 100 mensagens por segundo e chega um pico de 5.000, sem fila ele cai; com fila, as 5.000 esperam e são processadas no ritmo que ele aguenta. Você troca **latência** por **sobrevivência** — e quase sempre vale.'},
 {t:'O preço que ninguém conta', passos:[
  '**Ordem** não é garantida por padrão: a mensagem 2 pode ser processada antes da 1.',
  '**Duplicata** acontece: a mesma mensagem pode chegar duas vezes, então o consumidor precisa ser idempotente.',
  '**Falha fica invisível**: se o consumidor quebra, quem publicou não fica sabendo. Daí a necessidade de *dead letter queue* e alerta.',
  '**Depurar é mais difícil**: o erro aconteceu em outro processo, em outro momento.'
 ]},
 {atencao:'Assíncrono não é "mais moderno" — é uma troca. Se o usuário precisa ver o resultado na tela agora, assíncrono só transfere o problema para um mecanismo de espera que você vai ter que construir.'}
],
caso:{t:'A integração que derruba o parceiro',
 p:'Seu sistema envia cada pedido fechado para a API de um parceiro logístico, de forma síncrona, no momento do fechamento. Na Black Friday, o volume multiplica por 20, a API do parceiro começa a responder em 8 segundos e os pedidos param de ser salvos no seu sistema.'},
q:{
 pergunta:'Por que os pedidos pararam de ser salvos, e qual a correção estrutural?',
 ops:[
  {t:'A chamada síncrona faz o seu sistema esperar o parceiro; a correção é publicar o pedido numa fila e enviar ao parceiro de forma assíncrona',
   ok:true,
   fb:'Exato, e repare na gravidade: a lentidão de um sistema de terceiro passou a impedir o seu negócio de registrar venda. Com fila, o pedido é salvo e confirmado na hora, e o envio ao parceiro acontece no ritmo que ele aguenta — com retentativa automática.'},
  {t:'A API do parceiro está com bug; é preciso acionar o suporte deles',
   fb:'Acionar é razoável, mas não é correção estrutural. Mesmo que eles resolvam hoje, seu sistema continua refém da disponibilidade de um terceiro para registrar a própria venda. O problema é o desenho, não o parceiro.'},
  {t:'Aumentar o timeout da chamada para dar mais tempo ao parceiro',
   fb:'Isso piora: cada requisição segura recursos do seu sistema por mais tempo, e sob pico você esgota as conexões disponíveis mais rápido ainda.'},
  {t:'Escalar o seu servidor para aguentar o volume',
   fb:'Mais servidores fazem mais chamadas simultâneas a um parceiro já saturado. Você aumenta a pressão sobre o gargalo em vez de aliviá-la.'}
 ],
 reforco:'Regra prática: **nunca deixe uma operação crítica do seu negócio depender, de forma síncrona, de um sistema que você não controla.** Entre os dois, uma fila.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u5', ordem:5, titulo:'Projetar para a falha',
secoes:[
 {p:'Sistema em produção falha. Não é pessimismo: um processo com 99,9% de disponibilidade fica fora quase 9 horas por ano. A pergunta de arquitetura não é "como evito falhar?", é **"como falho bem?"**.'},
 {t:'Os padrões que todo mundo deveria conhecer', tabela:{cab:['Padrão','O que faz','Quando usar'],linhas:[
   ['Timeout','Desiste depois de X segundos','Sempre. Chamada sem timeout trava recursos'],
   ['Retry com backoff','Tenta de novo esperando cada vez mais','Falha transitória (rede, 5xx, 429)'],
   ['Circuit breaker','Para de chamar quem está caído','Destino instável — evita arrastar você junto'],
   ['Fallback','Resposta degradada em vez de erro','Dá para viver sem aquele dado'],
   ['Bulkhead','Isola recursos por tipo de chamada','Um destino lento não pode consumir tudo'],
   ['Dead letter queue','Guarda o que falhou para análise','Processamento assíncrono']
 ]}},
 {t:'O circuit breaker em uma frase', p:'Se as últimas N chamadas a um serviço falharam, pare de chamar por um tempo e devolva erro imediatamente. Parece contraintuitivo — você deixa de tentar — mas evita o pior cenário: centenas de requisições suas presas esperando um serviço morto, consumindo conexões e derrubando **você** junto com ele.'},
 {t:'Degradação em vez de queda', codigo:
`Dashboard carrega 4 blocos. O bloco de "previsão" vem de uma
API externa que caiu.

RUIM:  a página inteira dá erro
BOM:   3 blocos carregam; o quarto mostra
       "previsão indisponível — última atualização às 9h"`,
  nota:'Degradar é entregar o que dá para entregar e ser explícito sobre o que faltou. É quase sempre melhor que uma tela de erro.'},
 {erro:'Retry imediato e infinito. Diante de um serviço sobrecarregado, isso é um ataque de negação de serviço feito por você mesmo contra o seu fornecedor — e prolonga a queda.'}
],
caso:{t:'O pipeline que parou a madrugada inteira',
 p:'Um pipeline consome a API de câmbio para converter valores. A API ficou instável das 2h às 5h. O pipeline tentou de novo imediatamente, em laço, por três horas, até estourar o limite de requisições. Nenhum dado foi carregado e ninguém foi avisado.'},
q:{
 pergunta:'Quais mudanças você faz?',
 ops:[
  {t:'Timeout por chamada, retry com backoff exponencial e limite de tentativas, fallback para a última cotação conhecida, e alerta quando o fallback for usado',
   ok:true,
   fb:'Exato, e o alerta é a parte que quase sempre falta. Com fallback silencioso, o pipeline teria rodado com a cotação de ontem e ninguém saberia — falha silenciosa, que é pior que a queda. Degradar é aceitável; degradar sem avisar, não.'},
  {t:'Trocar o fornecedor da API de câmbio',
   fb:'Pode até valer, mas não resolve o desenho: o próximo fornecedor também vai ficar instável algum dia. Resiliência é propriedade do seu código, não do fornecedor.'},
  {t:'Mover o pipeline para rodar às 6h, quando a API costuma estar estável',
   fb:'Isso é torcer para que o problema não aconteça naquele horário. Reduz a chance, não trata a causa — e amanhã a instabilidade pode ser às 6h.'},
  {t:'Adicionar mais retentativas para aumentar a chance de sucesso',
   fb:'Foi exatamente isso que estourou o limite de requisições. Mais tentativas sem espaçamento agravam o problema em vez de contorná-lo.'}
 ],
 reforco:'Todo ponto de integração precisa de: timeout, retry com backoff, limite de tentativas, caminho de degradação e alerta. Cinco itens — e a maior parte dos incidentes de pipeline some.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u6', ordem:6, titulo:'Onde a regra de negócio deve morar',
secoes:[
 {p:'Essa é a decisão de arquitetura que mais afeta o dia a dia de quem trabalha com dados — e a que mais se erra. A mesma regra ("cliente ativo é quem comprou nos últimos 90 dias") pode morar em cinco lugares diferentes, e cada escolha tem consequência.'},
 {t:'Os cinco lugares possíveis', tabela:{cab:['Onde','Vantagem','Problema'],linhas:[
   ['No sistema de origem','Única fonte de verdade','Mudar exige o time do sistema'],
   ['Na view / camada curada','Um lugar, acessível a todos','Precisa de governança'],
   ['No pipeline (ETL)','Materializada e rápida','Reprocessar para mudar'],
   ['No modelo de BI (medida)','Flexível, muda rápido','Vive em um só relatório'],
   ['No visual / no filtro','Imediato','Invisível e irreproduzível']
 ]}},
 {t:'A regra prática', p:'**Quanto mais gente usa a regra, mais perto da origem ela deve morar.** Uma definição que só interessa a um relatório pode ser uma medida. Uma definição que a empresa inteira usa — receita, cliente ativo, churn — tem que estar em uma camada compartilhada, não replicada em cada dashboard.'},
 {t:'O sintoma de que a regra está no lugar errado', passos:[
  'Duas áreas apresentam números diferentes para a mesma métrica.',
  'Mudar a definição exige alterar vários relatórios.',
  'Ninguém sabe dizer onde o cálculo acontece.',
  'A regra existe só na cabeça de uma pessoa.'
 ]},
 {atencao:'Regra de negócio dentro de um filtro de visual é o pior caso: ela não aparece em nenhum lugar auditável, some quando alguém duplica a página e não existe para quem consulta os dados por outro caminho.'}
],
caso:{t:'As três definições de cliente ativo',
 p:'O comercial conta cliente ativo como quem comprou nos últimos 90 dias. O financeiro, como quem tem contrato vigente. O marketing, como quem abriu e-mail nos últimos 30 dias. Os três têm dashboard próprio e os três estão certos dentro da própria lógica.'},
q:{
 pergunta:'Qual é a atuação correta de quem entende arquitetura de dados?',
 ops:[
  {t:'Nomear as três como métricas distintas na camada compartilhada, cada uma com definição escrita e dono — em vez de eleger uma vencedora',
   ok:true,
   fb:'Exato, e é a resposta mais madura. Não há erro técnico aqui: há três perguntas de negócio diferentes usando o mesmo nome. A solução é de nomenclatura e governança — `clientes_ativos_comercial`, `clientes_com_contrato`, `clientes_engajados` — cada uma definida, versionada e com dono.'},
  {t:'Definir a regra do comercial como oficial, já que vendas é a área principal',
   fb:'Isso resolve o conflito de nome e quebra as outras duas análises, que são legítimas. O financeiro precisa mesmo de contrato vigente — essa é a realidade dele, não uma versão errada da do comercial.'},
  {t:'Criar uma quarta definição que combine as três',
   fb:'Uma métrica que mistura três critérios não responde a nenhuma das três perguntas, e ninguém vai conseguir explicá-la. Combinar definições conflitantes costuma produzir um número que não serve a ninguém.'},
  {t:'Deixar como está, já que cada área entende a sua',
   fb:'Funciona até a reunião em que as três aparecem juntas — e aí a área de dados perde credibilidade por não ter antecipado. O problema não é cada uma ter sua definição; é as três se chamarem igual.'}
 ],
 reforco:'Métrica com o mesmo nome e definições diferentes é problema de arquitetura de informação, não de cálculo. Resolve-se com nome, definição escrita e dono — na camada que todos consomem.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u7', ordem:7, titulo:'Idempotência e entrega de mensagens',
secoes:[
 {p:'Em sistemas distribuídos existe uma verdade incômoda: **você nunca sabe com certeza se a outra ponta recebeu.** Se a resposta não voltou, pode ser que ela não tenha processado — ou que tenha processado e a confirmação se perdeu. Toda integração séria é construída em cima dessa incerteza.'},
 {t:'As três garantias possíveis', tabela:{cab:['Garantia','Significa','Risco'],linhas:[
   ['No máximo uma vez','Envia e não insiste','Pode perder mensagem'],
   ['Pelo menos uma vez','Insiste até confirmar','Pode duplicar'],
   ['Exatamente uma vez','O ideal','Caríssimo e, na prática, aproximado']
 ]}},
 {t:'Como o mundo real resolve', p:'A maioria dos sistemas entrega **pelo menos uma vez** e empurra a responsabilidade para o consumidor ser **idempotente** — processar a mesma mensagem duas vezes tem o mesmo efeito de processar uma. É mais simples garantir isso no consumidor do que garantir entrega única na rede.'},
 {t:'Como tornar algo idempotente', codigo:
`-- NÃO idempotente: rodar duas vezes cria dois registros
INSERT INTO pedidos (pedido_id, valor) VALUES ('A-100', 500);

-- Idempotente: rodar duas vezes deixa o mesmo estado
MERGE INTO pedidos AS alvo
USING (SELECT 'A-100' AS pedido_id, 500 AS valor) AS origem
   ON alvo.pedido_id = origem.pedido_id
 WHEN MATCHED THEN UPDATE SET valor = origem.valor
 WHEN NOT MATCHED THEN INSERT (pedido_id, valor)
      VALUES (origem.pedido_id, origem.valor);

-- No Salesforce: upsert por External Id faz exatamente isso
-- No data lake: overwrite da partição, em vez de append`},
 {dica:'A pergunta de verificação: *"se eu rodar isso duas vezes seguidas, o resultado é o mesmo?"* Se não for, toda falha vira trabalho manual de limpeza — no meio de uma pressão de prazo.'}
],
caso:{t:'O timeout que virou cobrança dobrada',
 p:'Um serviço de cobrança recebeu a requisição, processou, e a resposta se perdeu na rede. O sistema chamador tratou como falha e repetiu. O cliente foi cobrado duas vezes.'},
q:{
 pergunta:'De quem é a responsabilidade estrutural, e qual é a correção?',
 ops:[
  {t:'Do desenho da integração: operação com efeito financeiro exige chave de idempotência enviada pelo chamador e reconhecida pelo serviço',
   ok:true,
   fb:'Exato. Com uma chave de idempotência (um identificador único da tentativa), o serviço reconhece a repetição e devolve o resultado da primeira execução em vez de cobrar de novo. É o padrão de todas as APIs de pagamento sérias — e existe justamente porque timeout é ambíguo por natureza.'},
  {t:'Do sistema chamador, que não deveria ter repetido',
   fb:'Não repetir também é errado: se a primeira tentativa realmente falhou, a cobrança nunca aconteceria e o problema seria perda de receita. O retry está certo; o que falta é torná-lo seguro.'},
  {t:'Da rede, que perdeu a resposta',
   fb:'A rede vai perder pacotes — isso é premissa, não anomalia. Arquitetura existe para funcionar apesar disso, não para supor que não aconteça.'},
  {t:'Do serviço de cobrança, que deveria detectar valores iguais em sequência',
   fb:'Detectar por valor e tempo é heurística frágil: dois pagamentos legítimos e idênticos existem (duas passagens iguais, por exemplo). A identificação precisa ser explícita, por chave, não inferida.'}
 ],
 reforco:'Toda operação com efeito colateral — cobrar, enviar, criar — precisa de chave de idempotência. É a diferença entre retry ser uma proteção e ser um risco.'
}});

ESTUDO.add('arq-1', {
id:'arq-1-u8', ordem:8, titulo:'Observabilidade: log, métrica e rastro',
secoes:[
 {p:'Observabilidade é a capacidade de responder *"o que está acontecendo lá dentro?"* sem precisar de um desenvolvedor abrindo o código. Ela se apoia em três sinais diferentes, e confundi-los é o motivo de muito monitoramento inútil.'},
 {t:'Os três pilares', tabela:{cab:['Sinal','Responde','Exemplo'],linhas:[
   ['Log','O que aconteceu, em detalhe','"Falha ao gravar pedido A-100: timeout"'],
   ['Métrica','Quanto, ao longo do tempo','"420 pedidos/min, p95 de 1,2 s"'],
   ['Rastro (trace)','Por onde passou e onde demorou','"A requisição levou 3 s, sendo 2,8 s no serviço de cálculo"']
 ]}},
 {t:'O que um log precisa ter', codigo:
`RUIM:   "Erro ao processar"

BOM:    2026-11-27T03:14:22Z | ERROR | pipeline=vendas
        etapa=carga_salesforce
        registro=A-100
        erro=HTTP 429 Too Many Requests
        tentativa=3/5
        proximo_retry_em=8s`,
  nota:'Quando, qual severidade, qual processo, qual etapa, qual registro, o que houve, e o que vem a seguir. Log sem contexto transforma cinco minutos de diagnóstico em uma tarde.'},
 {t:'As métricas que valem para dados', passos:[
  '**Frescor** — quando foi a última execução bem-sucedida.',
  '**Volume** — quantas linhas entraram, comparado ao padrão.',
  '**Duração** — quanto tempo levou, comparado ao histórico.',
  '**Taxa de erro** — quantas falhas sobre o total.',
  '**Custo** — quanto aquela execução consumiu.'
 ]},
 {atencao:'Alerta que dispara todo dia deixa de ser lido — e leva junto os alertas legítimos. Se uma regra falha cronicamente, ou a regra está errada ou o processo está. Conviver com o ruído não é opção.'},
 {dica:'O teste da observabilidade: *se o processo falhar às 3h da manhã, de madrugada, alguém fica sabendo antes do usuário?* Se a resposta é não, não há observabilidade — há esperança.'}
],
caso:{t:'O processo que "nunca deu problema"',
 p:'Um pipeline roda há oito meses sem nenhum incidente registrado. Ele lê três origens, junta tudo e grava a tabela que alimenta o dashboard da diretoria. Não tem log, não tem alerta, não tem teste de qualidade.'},
q:{
 pergunta:'Como você lê essa situação?',
 ops:[
  {t:'Com desconfiança: sem log nem alerta, não dá para afirmar que nunca falhou — só que ninguém percebeu',
   ok:true,
   fb:'Exato, e essa distinção é a essência de observabilidade. "Nenhum incidente registrado" e "nenhuma falha" são afirmações diferentes quando não existe registro. A primeira ação é instrumentar — log, contagem por origem, alerta de frescor — antes de qualquer refatoração.'},
  {t:'Como um bom sinal: oito meses estáveis indicam desenho sólido',
   fb:'Estabilidade aparente sem instrumentação não é evidência de qualidade, é ausência de informação. Falha silenciosa é definida justamente por não se manifestar.'},
  {t:'Como problema de documentação: basta documentar o pipeline',
   fb:'Documentação descreve o que **deveria** acontecer; observabilidade mostra o que **está** acontecendo. São necessidades diferentes, e só a segunda detecta falha.'},
  {t:'Como algo a reescrever com boas práticas',
   fb:'Reescrever antes de entender descarta regras implícitas que você não conhece. Instrumente primeiro, observe o comportamento real, depois refatore com base em evidência.'}
 ],
 reforco:'**Se não é observável, você não sabe se funciona.** Antes de melhorar qualquer sistema herdado, instrumente — é o passo que transforma opinião em dado.'
}});
