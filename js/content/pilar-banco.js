/* ═══════════════════════════════════════════════════════════
   PILAR 3 · BANCO DE DADOS
   Não é SQL de consulta — é como o banco funciona por dentro
   e como ele se comporta sob carga.
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'banco', nome:'Banco de Dados', icone:'🗄️', cor:'#00ffa3',
resumo:'Como o banco guarda, encontra e protege o dado — índices, plano de execução, transações, concorrência e replicação. O que está por baixo de toda query que você escreve.',
modulos:[
 {id:'motor', nome:'Como o banco funciona', desc:'Índices, plano de execução, estatísticas'},
 {id:'transacao', nome:'Transações e concorrência', desc:'ACID, lock, isolamento, deadlock'},
 {id:'escala-db', nome:'Escala e disponibilidade', desc:'Réplica, particionamento, backup'}
],
questoes:[], casos:[]
});

MODULO.add('banco', {
id:'db-1', num:1, mod:'motor', nome:'Banco de dados por dentro',
resumo:'Índice, plano de execução, transação, lock e réplica. O que acontece entre você apertar executar e o resultado aparecer — e por que às vezes demora.',
min:55,
consolidado:[
 'Índice é uma estrutura ordenada à parte: acelera leitura e encarece escrita.',
 'Função sobre a coluna filtrada invalida o índice e força varredura completa.',
 'Estimado muito diferente de real é o sinal mais confiável de plano ruim.',
 'Transação longa segura lock e trava quem vem depois.',
 'Réplica de leitura separa a carga analítica da operação — e tem atraso.'
]});

ESTUDO.add('db-1', {
id:'db-1-u1', ordem:1, titulo:'O que é um índice, de verdade',
secoes:[
 {p:'Índice é uma **estrutura de dados separada da tabela**, mantida em ordem, que aponta para as linhas. A analogia do índice remissivo de um livro é boa: em vez de ler o livro inteiro procurando "governança", você vai ao índice, acha a página e pula direto.'},
 {t:'O que isso significa na prática', passos:[
  'O índice **ocupa espaço em disco** — uma cópia ordenada das colunas indexadas.',
  'Ele **acelera leitura** quando o filtro usa as colunas dele.',
  'Ele **encarece toda escrita**: cada INSERT, UPDATE e DELETE precisa atualizar também o índice.',
  'Um índice que nenhuma query usa é custo puro.'
 ]},
 {t:'Índice composto: a ordem importa', codigo:
`CREATE INDEX ix_vendas ON vendas (cliente_id, data_venda);

-- USA o índice:
WHERE cliente_id = 10
WHERE cliente_id = 10 AND data_venda >= '2026-01-01'

-- NÃO usa (pulou a primeira coluna):
WHERE data_venda >= '2026-01-01'`,
  nota:'Pense em lista telefônica ordenada por sobrenome e depois nome: dá para achar "Silva", e "Silva, João" — mas não dá para achar todos os "João" sem varrer tudo.'},
 {t:'Os tipos que você vai encontrar', tabela:{cab:['Tipo','O que faz'],linhas:[
   ['Clustered','Define a ordem física das linhas. Só um por tabela'],
   ['Non-clustered','Estrutura à parte apontando para a linha'],
   ['Composto','Mais de uma coluna, em ordem definida'],
   ['Covering (INCLUDE)','Carrega as colunas do SELECT — evita voltar à tabela'],
   ['Único','Índice que também garante unicidade'],
   ['Filtrado / parcial','Indexa só parte das linhas (ex.: status ativo)']
 ]}},
 {atencao:'Criar um índice por coluna "para cobrir todos os casos" é o erro mais comum. Em tabela com escrita intensa, cada índice extra torna cada gravação mais lenta — e o otimizador raramente usa mais de um por consulta.'}
],
caso:{t:'Os seis índices propostos',
 p:'Uma tabela recebe 200 mil inserções por dia. O time propõe criar seis índices, um para cada coluna que aparece em algum WHERE de algum relatório.'},
q:{
 pergunta:'Qual é a sua resposta?',
 ops:[
  {t:'Medir quais filtros realmente são usados e criar poucos índices compostos na ordem dos mais seletivos — cada índice extra custa em toda inserção',
   ok:true,
   fb:'Exato. Com 200 mil inserções diárias, seis índices significam seis estruturas atualizadas a cada gravação. E um índice composto bem escolhido costuma atender várias consultas, enquanto seis índices de coluna única atendem mal a todas.'},
  {t:'Aceitar: índice só melhora desempenho de leitura',
   fb:'Melhora a leitura e piora a escrita — e aqui a escrita é intensa. Essa é exatamente a troca que precisa ser avaliada, não ignorada.'},
  {t:'Recusar todos: a tabela tem escrita demais para índices',
   fb:'O outro extremo. Sem índice nenhum, cada consulta vira varredura completa. O certo é poucos índices certos, não zero.'},
  {t:'Criar os seis e remover depois os que não forem usados',
   fb:'Razoável em teoria, e na prática ninguém volta para remover. Além disso, você paga o custo de escrita durante todo o período de observação.'}
 ],
 reforco:'Índice se cria a partir de **uso medido**, não de hipótese. E a pergunta que falta em toda discussão de índice: quanto esta tabela escreve?'
}});

ESTUDO.add('db-1', {
id:'db-1-u2', ordem:2, titulo:'Ler um plano de execução',
secoes:[
 {p:'O plano de execução é o passo a passo que o otimizador escolheu para buscar seus dados. Você não precisa entender tudo — três sinais resolvem a maioria dos casos.'},
 {t:'Sinal 1 — Scan onde deveria haver Seek', tabela:{cab:['Operador','Significa'],linhas:[
   ['Index Seek','Foi direto ao ponto pelo índice — ótimo'],
   ['Index Scan','Percorreu o índice inteiro'],
   ['Table Scan / Seq Scan','Leu a tabela inteira, linha por linha'],
   ['Key Lookup','Achou pelo índice e voltou à tabela buscar colunas — pode indicar índice incompleto']
 ]}},
 {t:'Sinal 2 — estimado versus real', p:'O otimizador decide o plano com base em **estimativas** tiradas das estatísticas. Se ele estimou 1.200 linhas e vieram 58 milhões, escolheu a estratégia errada. Essa discrepância é o sinal mais confiável de problema — mais do que o custo percentual dos operadores, que quase todo mundo olha primeiro.'},
 {t:'Sinal 3 — operações caras de ordenação e junção', p:'`Sort` que poderia ser evitado por um índice já na ordem certa. `Nested Loop` executado milhões de vezes sobre tabela grande. `Hash Match` com spill para disco por falta de memória.'},
 {t:'A causa mais comum de varredura', codigo:
`-- LENTO: função sobre a coluna filtrada invalida o índice
WHERE YEAR(data_venda) = 2026
WHERE CAST(cliente_id AS VARCHAR) = '123'
WHERE UPPER(nome) = 'ACME'

-- RÁPIDO: coluna limpa de um lado do operador (SARGable)
WHERE data_venda >= '2026-01-01' AND data_venda < '2027-01-01'
WHERE cliente_id = 123
WHERE nome = 'ACME'   -- com collation case-insensitive`,
  nota:'O termo é **SARGable** (Search ARGument able): o predicado permite que o banco use o índice para buscar.'},
 {dica:'Depois de carga em massa, atualize as estatísticas. O otimizador decide com base nelas, e estatística velha produz plano ruim mesmo com índice perfeito.'}
],
caso:{t:'De 2 segundos para 40',
 p:'Uma query que alimenta o dashboard sempre rodou em 2 segundos. Depois da carga de 4 anos de histórico, passou a levar 40. O plano mostra Table Scan, com 1.200 linhas estimadas e 58 milhões reais. Existe índice na coluna de data.'},
q:{
 pergunta:'O que essa diferença entre estimado e real indica?',
 ops:[
  {t:'Predicado não-SARGable (função sobre a coluna) impedindo o uso do índice, somado a estatísticas desatualizadas após a carga',
   ok:true,
   fb:'Exato, e são duas causas somadas. Função na coluna impede o seek; a carga em massa deixou as estatísticas velhas, e o otimizador passou a estimar errado. A correção começa reescrevendo o filtro como intervalo e atualizando estatísticas — antes de criar qualquer índice novo.'},
  {t:'Faltam índices; criar um para cada coluna do WHERE',
   fb:'Se o filtro tem função aplicada, o índice novo **também** será ignorado. Corrija o predicado antes de adicionar estrutura — e índice por coluna tem custo permanente de escrita.'},
  {t:'O servidor está sem memória',
   fb:'Pode haver pressão de memória, mas o plano já mostrou uma causa específica: ele está lendo 58 milhões de linhas onde esperava 1.200. Escalar hardware para compensar plano ruim é caro e temporário.'},
  {t:'É esperado: mais dados, mais lentidão',
   fb:'Com índice adequado o tempo cresce de forma logarítmica, não linear — dobrar o dado não dobra o tempo. Um salto de 2 para 40 segundos indica mudança de **estratégia** do otimizador.'}
 ],
 reforco:'Roteiro: veja o plano → compare estimado com real → procure função sobre coluna filtrada → atualize estatísticas → só então considere índice novo.'
}});

ESTUDO.add('db-1', {
id:'db-1-u3', ordem:3, titulo:'Transações e ACID',
secoes:[
 {p:'Uma **transação** é um conjunto de operações que acontece por inteiro ou não acontece. É o que garante que transferir dinheiro não debite de uma conta sem creditar na outra.'},
 {t:'ACID, sem decoreba', tabela:{cab:['Letra','Significa','Na prática'],linhas:[
   ['Atomicidade','Tudo ou nada','Falhou no meio? Desfaz tudo'],
   ['Consistência','Respeita as regras do banco','Constraints e FKs continuam válidas'],
   ['Isolamento','Transações não se atrapalham','Você não vê o meio da transação alheia'],
   ['Durabilidade','Depois do commit, persiste','Queda de energia não desfaz']
 ]}},
 {t:'O desenho de uma transação', codigo:
`BEGIN TRANSACTION;

    UPDATE contas SET saldo = saldo - 500 WHERE id = 1;
    UPDATE contas SET saldo = saldo + 500 WHERE id = 2;

COMMIT;        -- confirma as duas
-- ou
ROLLBACK;      -- desfaz as duas`,
  nota:'Entre o BEGIN e o COMMIT, as linhas alteradas ficam **travadas** para outras transações. É por isso que transação longa é problema.'},
 {t:'Os níveis de isolamento', tabela:{cab:['Nível','Evita','Custo'],linhas:[
   ['Read Uncommitted','Nada — lê dado não confirmado','Nenhum, mas lê sujeira'],
   ['Read Committed','Leitura suja','Padrão na maioria dos bancos'],
   ['Repeatable Read','Leitura não repetível','Mais locks'],
   ['Serializable','Tudo, inclusive phantom','Máximo — serializa de fato'],
   ['Snapshot','Leitura suja, sem bloquear','Versionamento, consome tempdb']
 ]}},
 {erro:'Usar `WITH (NOLOCK)` por reflexo para "não travar o relatório". Ele lê dado não confirmado — você pode somar uma transação que vai ser desfeita, ou ler a mesma linha duas vezes. Em relatório financeiro isso é inaceitável; o caminho certo é réplica de leitura ou snapshot.'}
],
caso:{t:'O relatório que lê número que não existe',
 p:'Um relatório financeiro usa `WITH (NOLOCK)` em todas as tabelas, "porque senão trava o sistema". Em dois fechamentos seguidos, o total apresentado não bateu com o apurado depois — e por uma diferença pequena, difícil de rastrear.'},
q:{
 pergunta:'Qual é a causa provável e a correção?',
 ops:[
  {t:'O NOLOCK está lendo transações ainda não confirmadas, inclusive algumas que foram desfeitas; a saída é ler de uma réplica ou usar isolamento snapshot',
   ok:true,
   fb:'Exato. NOLOCK não é "sem travar", é "leitura suja": ele enxerga alterações no meio do caminho, que podem ser revertidas. Diferenças pequenas e intermitentes em fechamento são a assinatura clássica. Réplica de leitura resolve o problema original — não competir com a operação — sem mentir sobre o dado.'},
  {t:'É erro de arredondamento nas somas',
   fb:'Arredondamento produz diferença constante e previsível, não intermitente entre fechamentos. O padrão aqui aponta para dado em movimento.'},
  {t:'Falta um índice, e a query está lendo linhas erradas',
   fb:'Índice afeta desempenho, não correção do resultado. Uma query sem índice é lenta, mas devolve o mesmo conjunto.'},
  {t:'Remover o NOLOCK resolve e não há efeito colateral',
   fb:'Remover é parte da solução, mas sozinho reintroduz o problema que motivou o NOLOCK: o relatório volta a competir com a operação. Precisa vir junto com réplica ou snapshot.'}
 ],
 reforco:'NOLOCK troca correção por desempenho, silenciosamente. Quando a pressão é "o relatório trava o sistema", a resposta de arquitetura é separar as cargas, não relaxar a garantia.'
}});

ESTUDO.add('db-1', {
id:'db-1-u4', ordem:4, titulo:'Lock, bloqueio e deadlock',
secoes:[
 {p:'**Lock** é o mecanismo que impede duas transações de bagunçarem o mesmo dado ao mesmo tempo. **Bloqueio** é quando alguém espera um lock. **Deadlock** é quando duas transações esperam uma pela outra — e o banco precisa matar uma delas.'},
 {t:'O deadlock em quatro linhas', codigo:
`Transação A                      Transação B
-----------                      -----------
UPDATE conta 1   ← trava 1
                                 UPDATE conta 2   ← trava 2
UPDATE conta 2   ← espera B
                                 UPDATE conta 1   ← espera A

        As duas esperam para sempre.
        O banco escolhe uma vítima e faz rollback.`},
 {t:'Como evitar', passos:[
  '**Mesma ordem de acesso** em todas as transações: se todo mundo trava a conta menor primeiro, o ciclo não se forma.',
  '**Transações curtas**: quanto menos tempo com lock, menor a chance de encontro.',
  '**Nada de interação humana dentro de transação** — nunca abra uma transação e espere alguém clicar.',
  '**Índice adequado**: sem índice, o banco trava mais linhas do que precisaria.',
  '**Retry na aplicação**: deadlock é esperado em sistema concorrido; a vítima deve tentar de novo.'
 ]},
 {t:'O que isso tem a ver com BI', p:'Muito. Uma consulta analítica pesada rodando no banco transacional segura locks de leitura por bastante tempo, bloqueando gravações. É assim que um relatório "inocente" trava o sistema de vendas na segunda-feira de manhã.'},
 {dica:'Se o sintoma é "o sistema fica lento quando fulano abre o relatório", você não tem problema de relatório: tem carga analítica no lugar errado.'}
],
caso:{t:'A carga que trava a operação',
 p:'Um processo noturno atualiza 2 milhões de linhas em uma única transação. Ele começa às 2h e termina às 4h. Durante esse tempo, usuários em outro fuso relatam lentidão e erros de timeout ao salvar registros.'},
q:{
 pergunta:'Qual é a correção?',
 ops:[
  {t:'Quebrar em lotes com commit a cada N linhas, reduzindo o tempo que cada lock é mantido',
   ok:true,
   fb:'Exato. Uma transação de duas horas mantém lock sobre tudo que tocou, durante duas horas. Processar em lotes de, digamos, 10 mil linhas com commit entre eles libera os locks continuamente. O preço é perder a atomicidade do conjunto — aceitável aqui, desde que o processo seja idempotente para permitir retomada.'},
  {t:'Mover o processo para rodar às 5h',
   fb:'Empurra o problema para outro fuso ou outro turno. E se o volume crescer, as duas horas viram três e o conflito volta.'},
  {t:'Usar NOLOCK nas consultas dos usuários',
   fb:'Isso faria os usuários lerem dado não confirmado — e não resolve a lentidão de **gravação**, que é o que eles relatam. Leitura suja não desbloqueia escrita.'},
  {t:'Aumentar o timeout da aplicação',
   fb:'Os usuários parariam de ver erro e passariam a ver lentidão por mais tempo. O lock continua lá; só a mensagem muda.'}
 ],
 reforco:'Transação longa é lock longo. Em carga em massa, processe em lotes com commit intermediário — e garanta que o processo possa ser retomado sem duplicar.'
}});

ESTUDO.add('db-1', {
id:'db-1-u5', ordem:5, titulo:'Normalização e quando quebrá-la',
secoes:[
 {p:'Normalizar é eliminar repetição: cada fato guardado em um lugar só. É o padrão do banco transacional — e é deliberadamente abandonado no analítico.'},
 {t:'As formas normais, em uma frase cada', tabela:{cab:['Forma','Regra'],linhas:[
   ['1NF','Valores atômicos — nada de lista dentro da célula'],
   ['2NF','Todo atributo depende da chave **inteira**'],
   ['3NF','Nenhum atributo depende de outro atributo não-chave']
 ]}},
 {t:'3NF na prática', codigo:
`-- VIOLA a 3NF: cidade depende do CEP, não do pedido
pedidos (pedido_id, cliente_id, cep, cidade, uf, valor)
         → se o CEP mudar de cidade, há N linhas para corrigir

-- 3NF: a dependência mora onde pertence
pedidos    (pedido_id, cliente_id, cep, valor)
enderecos  (cep, cidade, uf)`},
 {t:'Quando desnormalizar de propósito', p:'No **analítico**. O esquema estrela repete o nome da categoria em toda a dimensão de propósito, porque o custo de um join a mais em milhões de linhas é maior que o custo da repetição. Normalizar o data warehouse até 3NF (floco de neve) acrescenta joins e piora a experiência de quem monta relatório.'},
 {t:'A regra que vale', tabela:{cab:['Contexto','Objetivo','Estratégia'],linhas:[
   ['OLTP (aplicação)','Escrita consistente','Normalizar — 3NF'],
   ['OLAP (análise)','Leitura rápida e simples','Desnormalizar — estrela'],
   ['Camada curada','Servir vários consumos','Normalizado o bastante, legível o suficiente']
 ]}},
 {atencao:'Desnormalizar sem processo de atualização é como criar cache sem invalidação: a cópia envelhece e ninguém percebe. Se você repete o dado, precisa definir quem o mantém em dia.'}
],
caso:{t:'A view que o DBA quer normalizar',
 p:'Você criou uma view para o Power BI com nome do produto, categoria e subcategoria juntos na dimensão. O DBA aponta que isso viola a 3NF e pede para separar em três tabelas relacionadas.'},
q:{
 pergunta:'Qual é a resposta tecnicamente correta?',
 ops:[
  {t:'Explicar que a camada é analítica, onde a desnormalização é intencional: menos joins, melhor compressão no motor de BI e modelo mais simples para quem monta relatório',
   ok:true,
   fb:'Exato, e a conversa é legítima dos dois lados: ele está certo sobre 3NF, que é a regra do mundo transacional de onde ele vem. O ponto é que o objetivo da camada é outro. Esse é o tipo de divergência que se resolve nomeando o contexto, não disputando quem sabe mais.'},
  {t:'Aceitar e normalizar — 3NF é boa prática de banco',
   fb:'Boa prática depende do objetivo. Em modelo dimensional, normalizar a dimensão (floco de neve) acrescenta joins em toda consulta e complica o modelo para o usuário final, sem ganho relevante de espaço.'},
  {t:'Manter a view e não discutir, já que o Power BI é seu',
   fb:'Resolve hoje e cria atrito. O DBA é quem mantém o ambiente; alinhar o motivo técnico constrói a relação que você vai precisar na próxima discussão.'},
  {t:'Criar as duas versões, normalizada e desnormalizada',
   fb:'Duplica a manutenção e cria duas fontes para a mesma informação — o problema que a camada curada existe para evitar.'}
 ],
 reforco:'Normalização é objetivo de escrita; desnormalização é objetivo de leitura. Em discussão de modelagem, a primeira pergunta é "qual o propósito desta camada?".'
}});

ESTUDO.add('db-1', {
id:'db-1-u6', ordem:6, titulo:'Réplica, particionamento e sharding',
secoes:[
 {p:'Três formas de fazer um banco aguentar mais — e elas resolvem problemas diferentes.'},
 {t:'O que cada uma resolve', tabela:{cab:['Técnica','Resolve','Não resolve'],linhas:[
   ['Réplica de leitura','Muita consulta concorrendo com a escrita','Volume de escrita'],
   ['Particionamento','Tabela grande demais para varrer','Concorrência'],
   ['Sharding','Volume que não cabe em um servidor','Simplicidade — complica muito'],
   ['Arquivamento','Histórico frio ocupando o quente','Problema de consulta recente']
 ]}},
 {t:'Réplica de leitura — a mais útil para quem faz BI', p:'Uma cópia do banco que recebe as alterações do principal e aceita **apenas leitura**. Você aponta os relatórios para ela, e a operação deixa de competir com a análise. O preço é o **lag de replicação**: a réplica fica alguns segundos atrás. Para relatório, quase sempre irrelevante; para conferir se o pedido que acabou de ser salvo existe, importa.'},
 {t:'Particionamento', codigo:
`-- tabela dividida fisicamente por período
vendas_2024 | vendas_2025 | vendas_2026

WHERE data_venda >= '2026-01-01'
    → o banco elimina as partições antigas antes de ler
      (partition pruning)`,
  nota:'Particionar pela coluna que você mais filtra. Particionar por algo que ninguém filtra só acrescenta complexidade.'},
 {atencao:'Sharding — dividir os dados entre servidores diferentes por chave — é a opção de último recurso. Perde-se join entre shards, transação distribuída fica cara, e a operação multiplica. Só vale quando realmente não cabe em um servidor.'}
],
caso:{t:'A escolha para o relatório pesado',
 p:'Os relatórios do BI estão deixando o banco transacional lento. O volume de escrita está normal e dentro da capacidade. O histórico tem 5 anos, mas os relatórios olham quase sempre os últimos 12 meses.'},
q:{
 pergunta:'Qual combinação resolve melhor?',
 ops:[
  {t:'Réplica de leitura para separar as cargas, e particionamento por data para que as consultas recentes não varram os 5 anos',
   ok:true,
   fb:'Exato, e as duas atacam problemas diferentes: a réplica tira a concorrência entre análise e operação; o particionamento reduz o volume lido em cada consulta. Juntas resolvem o caso descrito sem tocar na aplicação.'},
  {t:'Sharding por cliente, distribuindo entre vários servidores',
   fb:'Sharding resolve volume que não cabe em um servidor — não é o problema aqui, que é concorrência. Você pagaria uma complexidade enorme pelo motivo errado.'},
  {t:'Aumentar a máquina do banco',
   fb:'Ajuda por um tempo e não separa as cargas: o relatório continua competindo com a operação, só que numa máquina maior e mais cara.'},
  {t:'Apagar o histórico acima de 12 meses',
   fb:'Destrói capacidade analítica para resolver um problema de consulta. Arquivar em camada mais barata seria aceitável; apagar, não.'}
 ],
 reforco:'Réplica resolve **concorrência**. Particionamento resolve **volume varrido**. Sharding resolve **volume que não cabe**. Diagnostique qual dos três é o seu antes de escolher.'
}});

ESTUDO.add('db-1', {
id:'db-1-u7', ordem:7, titulo:'Pool de conexões',
secoes:[
 {p:'Abrir conexão com banco é caro: handshake de rede, autenticação, alocação de recursos no servidor. Por isso aplicações mantêm um **pool** — um conjunto de conexões já abertas, emprestadas e devolvidas conforme a necessidade.'},
 {t:'Por que isso te afeta', p:'Todo banco tem **limite de conexões simultâneas**. Quando o pool esgota, novas requisições ficam na fila esperando uma conexão ser devolvida — e o sintoma é lentidão generalizada ou timeout, sem que nenhuma query individual esteja lenta.'},
 {t:'O cálculo que ninguém faz', codigo:
`10 instâncias da aplicação
×  20 conexões no pool de cada uma
=  200 conexões

+  gateway do BI          ~10
+  processos agendados    ~20
+  conexões de DBA         ~5
= 235 conexões

Limite do banco: 200  →  a aplicação começa a falhar`,
  nota:'Escalar horizontalmente multiplica o pool. É um dos efeitos colaterais mais esquecidos de adicionar instâncias.'},
 {t:'Os sintomas de pool esgotado', passos:[
  'Lentidão generalizada sem nenhuma query lenta no monitoramento.',
  'Erro de "timeout ao obter conexão" (diferente de timeout de query).',
  'Piora proporcional ao número de usuários, não ao volume de dados.',
  'Melhora ao reiniciar a aplicação — e volta depois.'
 ]},
 {dica:'Conexão vazada é causa comum: código que abre e não fecha em caminho de erro. O sintoma é o pool degradar ao longo do dia e normalizar com o restart.'}
],
caso:{t:'A lentidão que ninguém explica',
 p:'A aplicação fica lenta progressivamente ao longo do dia e normaliza depois do restart noturno. O monitoramento do banco não mostra nenhuma query lenta. O uso de CPU do servidor está baixo.'},
q:{
 pergunta:'Qual é a hipótese mais provável?',
 ops:[
  {t:'Vazamento de conexões: o pool vai esgotando ao longo do dia e as requisições esperam por conexão, não por processamento',
   ok:true,
   fb:'Exato, e os três sinais sustentam isso: degradação progressiva, normalização com restart e nenhuma query lenta. Se fosse problema de consulta, apareceria no monitoramento; se fosse recurso, a CPU subiria. O padrão é de recurso finito que não é devolvido.'},
  {t:'Falta de índice em alguma tabela muito usada',
   fb:'Índice ausente produz query lenta visível no monitoramento, e o comportamento seria constante — não progressivo ao longo do dia nem curado por restart.'},
  {t:'Crescimento do volume de dados durante o dia',
   fb:'O volume que entra em um dia raramente muda o desempenho de forma perceptível, e isso não explicaria a normalização com o restart da **aplicação**.'},
  {t:'Rede instável entre aplicação e banco',
   fb:'Instabilidade de rede seria intermitente e aleatória, não progressiva e previsível. E o restart da aplicação não conserta rede.'}
 ],
 reforco:'Degradação progressiva + cura com restart = recurso que vaza. Conexão é o suspeito número um; memória e handle de arquivo vêm em seguida.'
}});

ESTUDO.add('db-1', {
id:'db-1-u8', ordem:8, titulo:'Backup que ninguém testou não é backup',
secoes:[
 {p:'Todo mundo tem backup. Quase ninguém testou a restauração. A diferença entre os dois aparece exatamente no pior dia possível.'},
 {t:'Os dois números que definem a estratégia', tabela:{cab:['Sigla','Pergunta','Exemplo'],linhas:[
   ['RPO','Quanto dado posso perder?','1 hora → backup pelo menos de hora em hora'],
   ['RTO','Quanto tempo posso ficar parado?','4 horas → a restauração precisa caber nisso']
 ]}},
 {p:'Esses dois números vêm do **negócio**, não da TI. E eles determinam tudo: frequência, tipo e arquitetura do backup.'},
 {t:'Os tipos', tabela:{cab:['Tipo','O que guarda','Restauração'],linhas:[
   ['Full','Tudo','Simples, mas pesado'],
   ['Diferencial','Mudanças desde o último full','Full + último diferencial'],
   ['Incremental','Mudanças desde o último backup','Full + toda a cadeia'],
   ['Log de transação','Cada transação','Permite voltar a um instante exato']
 ]}},
 {t:'O que precisa ser verdade', passos:[
  'O backup é **testado** restaurando de verdade, com periodicidade definida.',
  'Existe cópia **fora do mesmo ambiente** — backup no mesmo servidor não protege de perda do servidor.',
  'A restauração está **documentada** a ponto de outra pessoa conseguir executar.',
  'O tempo real de restauração é **medido** e cabe no RTO.',
  'Backup de dado sensível é **criptografado**.'
 ]},
 {erro:'Descobrir no incidente que o backup rodava com erro há três meses — e o alerta ia para o e-mail de alguém que saiu da empresa.'}
],
caso:{t:'A pergunta do diretor',
 p:'Depois de um incidente em outra empresa do grupo, o diretor pergunta: "se a gente perder o banco hoje, em quanto tempo volta e quanto de dado se perde?". Ninguém sabe responder.'},
q:{
 pergunta:'Qual é o primeiro passo?',
 ops:[
  {t:'Definir RPO e RTO com o negócio e, em seguida, executar um teste real de restauração para medir se o backup atual atende',
   ok:true,
   fb:'Exato, e nessa ordem. Sem RPO e RTO definidos não há critério para avaliar o backup existente — qualquer resposta é opinião. E só o teste real mede o tempo; a estimativa de todo mundo é otimista.'},
  {t:'Aumentar a frequência dos backups por precaução',
   fb:'Mais backup sem saber a meta pode ser gasto sem necessidade — ou insuficiente mesmo assim. E não responde "em quanto tempo volta", que é metade da pergunta do diretor.'},
  {t:'Verificar se os backups estão sendo executados com sucesso',
   fb:'Necessário e insuficiente. Backup que executa com sucesso e não restaura é comum — arquivo corrompido, dependência faltando, procedimento desconhecido. Só a restauração prova.'},
  {t:'Contratar uma solução de backup em nuvem',
   fb:'Comprar ferramenta antes de definir o requisito é a ordem invertida. Sem RPO e RTO, você não sabe nem o que está comprando.'}
 ],
 reforco:'Backup sem teste de restauração é esperança. Defina RPO e RTO com o negócio, meça o tempo real de volta, e documente o procedimento para que não dependa de uma pessoa.'
}});
