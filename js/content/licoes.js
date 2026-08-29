/* ═══════════════════════════════════════════════════════════
   DataLab OS · AULAS
   Conteúdo didático passo a passo. Cada aula termina em prática
   com questões já existentes no banco daquele módulo.
   Formato documentado em js/content/index.js.
   ═══════════════════════════════════════════════════════════ */

/* ───────────────────────── SQL ───────────────────────── */
TRILHA.addLicao('sql', {
id:'sql-l1', mod:'window', nivel:2, min:7,
titulo:'Pegar o registro mais recente de cada cliente',
resumo:'O problema mais comum de SQL analítico — e por que GROUP BY não resolve.',
secoes:[
 {t:'O problema', p:'Você tem uma tabela de pedidos e precisa de **uma linha por cliente**: a do pedido mais recente, com valor, status e data. Parece trivial e é onde quase todo analista escorrega.'},
 {t:'Por que GROUP BY não serve', p:'A tentativa natural é agrupar e pegar o máximo da data:'},
 {codigo:
`-- ERRADO: as outras colunas vêm de linhas quaisquer do grupo
SELECT cliente_id,
       MAX(data_pedido) AS ultima_data,
       valor,              -- de qual linha veio esse valor?
       status
FROM pedidos
GROUP BY cliente_id;`,
  nota:'No SQL Server e no Postgres isso nem executa — as colunas fora do GROUP BY são rejeitadas. No MySQL antigo executa e devolve valores de linhas aleatórias, que é pior: o erro passa despercebido.'},
 {t:'A solução: numerar as linhas dentro de cada grupo', p:'`ROW_NUMBER()` percorre a tabela criando um contador que **reinicia a cada cliente**. Basta pedir o número 1.'},
 {t:'Passo a passo', passos:[
  '`PARTITION BY cliente_id` — define o grupo: o contador reinicia a cada cliente novo.',
  '`ORDER BY data_pedido DESC` — define quem é o número 1: o pedido mais recente primeiro.',
  'Envolva em uma CTE, porque não se pode filtrar uma window function direto no WHERE.',
  'Filtre `WHERE rn = 1` na consulta de fora.'
 ]},
 {codigo:
`WITH ranqueado AS (
    SELECT p.*,
           ROW_NUMBER() OVER (
               PARTITION BY p.cliente_id
               ORDER BY p.data_pedido DESC
           ) AS rn
    FROM pedidos p
    WHERE p.status <> 'cancelado'
)
SELECT cliente_id, data_pedido, valor, status
FROM ranqueado
WHERE rn = 1;`,
  nota:'A window function é calculada DEPOIS do WHERE interno. Então o filtro de status já exclui cancelados antes de numerar — que costuma ser o que o negócio quer.'},
 {atencao:'`WHERE rn = 1` **não** funciona na mesma consulta em que o ROW_NUMBER foi criado. A ordem de execução do SQL avalia o WHERE antes das window functions. Por isso a CTE (ou subquery) é obrigatória.'},
 {t:'Escolhendo a função certa', tabela:{
   cab:['Função','Empate','Quando usar'],
   linhas:[
    ['ROW_NUMBER()','Desempata arbitrariamente (1,2,3)','Quero exatamente uma linha por grupo'],
    ['RANK()','Repete e pula (1,1,3)','Colocação real, empate importa'],
    ['DENSE_RANK()','Repete sem pular (1,1,2)','Quantas posições distintas existem']
   ]}},
 {dica:'Se dois pedidos tiverem exatamente a mesma data, o ROW_NUMBER escolhe um deles ao acaso — e o resultado pode mudar entre execuções. Acrescente um critério de desempate estável: `ORDER BY data_pedido DESC, pedido_id DESC`.'},
 {t:'Variações que você vai usar muito', p:'Trocando só o miolo, o mesmo padrão resolve outras perguntas:'},
 {codigo:
`-- os 3 maiores pedidos de cada região
ROW_NUMBER() OVER (PARTITION BY regiao ORDER BY valor DESC)  -- filtre rn <= 3

-- o primeiro pedido (data de aquisição do cliente)
ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data_pedido ASC)

-- comparar com o pedido anterior do mesmo cliente
LAG(valor) OVER (PARTITION BY cliente_id ORDER BY data_pedido)`}
],
leve:[
 'GROUP BY agrega; window function **preserva as linhas** e acrescenta uma coluna.',
 'PARTITION BY define o grupo, ORDER BY define quem é o primeiro.',
 'Sempre CTE ou subquery para poder filtrar `rn = 1`.',
 'Inclua um desempate estável no ORDER BY para o resultado ser reproduzível.'
],
pratica:['sq-04','sq-05','sq-06','sq-07']
});

TRILHA.addLicao('sql', {
id:'sql-l2', mod:'trouble', nivel:2, min:6,
titulo:'Descobrir por que o número não bate',
resumo:'Um roteiro de investigação que resolve a maioria das divergências em 15 minutos.',
secoes:[
 {t:'A situação', p:'O relatório diz 48,2 milhões. O sistema de origem diz 47,6. Alguém vai te perguntar o porquê ainda hoje. O erro é começar comparando os totais.'},
 {t:'Regra de ouro', p:'**Conte antes de somar.** Se a quantidade de linhas já difere, comparar valores é perda de tempo — você ainda não sabe se é linha a mais, linha a menos ou valor diferente.'},
 {t:'Passo 1 — fixar o recorte', p:'Antes de qualquer query, iguale as três coisas que quase sempre estão diferentes:'},
 {passos:[
  'Período exato: data inicial e final, e **qual campo de data** (pedido? faturamento? competência?).',
  'Fuso horário: o sistema grava em UTC e exibe no fuso local? Isso move registros entre os dias 1 e 31.',
  'Filtros de status: cancelados, devoluções e testes entram ou não?'
 ]},
 {t:'Passo 2 — comparar contagens', codigo:
`SELECT COUNT(*)                AS linhas,
       COUNT(pedido_id)        AS com_id,      -- COUNT(coluna) ignora NULL
       COUNT(DISTINCT pedido_id) AS ids_unicos,
       SUM(valor)              AS total
FROM pedidos
WHERE data_pedido >= '2026-03-01'
  AND data_pedido <  '2026-04-01';`,
  nota:'Se linhas > ids_unicos, existe duplicidade. Se com_id < linhas, existe NULL na chave. Essas três contagens já explicam boa parte dos casos.'},
 {t:'Passo 3 — achar as duplicatas', codigo:
`SELECT pedido_id, COUNT(*) AS vezes
FROM pedidos
WHERE data_pedido >= '2026-03-01' AND data_pedido < '2026-04-01'
GROUP BY pedido_id
HAVING COUNT(*) > 1
ORDER BY vezes DESC;`},
 {t:'Passo 4 — achar o que existe de um lado só', codigo:
`-- no relatório mas não na origem
SELECT r.pedido_id
FROM relatorio r
WHERE NOT EXISTS (
    SELECT 1 FROM origem o WHERE o.pedido_id = r.pedido_id
);`,
  nota:'Use NOT EXISTS, nunca NOT IN. Se a subquery devolver um único NULL, o NOT IN retorna conjunto vazio e você conclui, erradamente, que está tudo certo.'},
 {erro:'`WHERE status <> "cancelado"` descarta silenciosamente as linhas com status NULL, porque comparação com NULL não é verdadeira nem falsa. Escreva `WHERE (status <> \'cancelado\' OR status IS NULL)`.'},
 {t:'Passo 5 — montar a ponte de reconciliação', p:'O entregável não é "achei o erro", é uma tabela que leva de um número ao outro com cada diferença nomeada:'},
 {tabela:{cab:['Componente','Valor'],linhas:[
   ['Total do relatório','48.200.000'],
   ['(−) Pedidos duplicados na carga','−380.000'],
   ['(−) Devoluções contadas como venda','−150.000'],
   ['(+) Pedidos do dia 31 fora do fuso','+70.000'],
   ['Total da contabilidade','47.740.000']
 ]}},
 {dica:'Nunca deixe uma linha chamada "diferenças diversas". Enquanto sobrar resíduo sem nome, a investigação não terminou.'},
 {t:'Passo 6 — impedir a recorrência', p:'Transforme a causa em teste automatizado que roda a cada carga: contagem de duplicados deve ser zero, chave nunca nula, total dentro de uma faixa esperada. Sem isso, você vai refazer essa mesma investigação daqui a três meses.'}
],
leve:[
 'Fixe período, fuso e filtros antes de comparar qualquer coisa.',
 'Conte linhas antes de somar valores.',
 '`COUNT(*)` vs `COUNT(coluna)` vs `COUNT(DISTINCT)` revelam nulos e duplicidade em uma query.',
 'NOT EXISTS no lugar de NOT IN, sempre que a coluna aceitar NULL.',
 'Entregue uma ponte de reconciliação, não uma explicação verbal.'
],
pratica:['sq-15','sq-16','sq-17','sq-02']
});

/* ───────────────────────── POWER BI ───────────────────────── */
TRILHA.addLicao('powerbi', {
id:'pbi-l1', mod:'dax', nivel:1, min:7,
titulo:'Escrever sua primeira medida DAX',
resumo:'Medida ou coluna calculada, como o total é recalculado e por que a média "não bate".',
secoes:[
 {t:'A decisão que vem antes do código', p:'Toda vez que você for criar um cálculo, responda: **o valor precisa mudar conforme o filtro do usuário?** Se sim, é medida. Se é um atributo fixo da linha, é coluna calculada.'},
 {tabela:{cab:['','Coluna calculada','Medida'],linhas:[
   ['Quando calcula','No refresh','Na hora da consulta'],
   ['Ocupa memória','Sim, é materializada','Não'],
   ['Reage a slicer','Não','Sim'],
   ['Contexto','De linha','De filtro'],
   ['Use para','Classificar, agrupar, relacionar','Somar, contar, comparar']
 ]}},
 {t:'Passo a passo: receita total', passos:[
  'Clique com o botão direito na tabela **fato** (não na dimensão) → Nova medida.',
  'Escreva o nome antes do sinal de igual — ele aparece assim nos visuais.',
  'Formate o resultado na aba Ferramentas de medida (moeda, casas decimais).'
 ]},
 {codigo:
`Receita = SUM( Vendas[Valor] )`,
  nota:'Sempre coloque a medida na tabela fato. Medida órfã em tabela solta funciona, mas ninguém acha depois.'},
 {t:'Nunca divida com a barra', p:'Percentuais e ticket médio envolvem divisão — e divisão por zero quebra o visual inteiro, não só a célula.'},
 {codigo:
`-- ERRADO: um denominador zero derruba o visual
Ticket Medio = [Receita] / [Qtd Pedidos]

-- CERTO: DIVIDE trata o zero e ainda é otimizada na engine
Ticket Medio = DIVIDE( [Receita], [Qtd Pedidos] )

-- com valor alternativo explícito
Ticket Medio = DIVIDE( [Receita], [Qtd Pedidos], 0 )`},
 {t:'Por que o total da coluna "não bate"', p:'Esse é o momento em que quase todo mundo acha que achou um bug. Você cria `Ticket = AVERAGE(Vendas[Valor])`, soma mentalmente a coluna e o total mostra outro número.'},
 {p:'Não é bug. A medida é **reavaliada em cada célula**, inclusive na linha de total. Na linha de total não existe filtro de produto, então ela calcula a média de todas as linhas da tabela — não a média das médias que você vê acima.'},
 {dica:'Se o negócio quer "receita dividida por pedidos", escreva isso explicitamente com `DIVIDE([Receita], [Qtd Pedidos])`. O total passa a fazer sentido porque a fórmula é a mesma em qualquer nível.'},
 {t:'Reaproveite medidas dentro de medidas', p:'Referencie medidas já criadas em vez de repetir `SUM()`. Quando a regra de receita mudar, você altera em um lugar só:'},
 {codigo:
`Receita        = SUM( Vendas[Valor] )
Custo          = SUM( Vendas[CustoProduto] )
Margem         = [Receita] - [Custo]
Margem %       = DIVIDE( [Margem], [Receita] )`,
  nota:'Medidas entre colchetes; colunas com tabela na frente: Vendas[Valor]. Essa convenção evita 90% dos erros de digitação em DAX.'},
 {atencao:'Não crie uma coluna calculada com `SUM()` da própria tabela. Sem contexto de filtro, ela devolve o mesmo total repetido em todas as linhas e ainda consome memória.'}
],
leve:[
 'Muda com o filtro do usuário → medida. Atributo fixo da linha → coluna calculada.',
 '`DIVIDE()` em toda divisão, sem exceção.',
 'A medida é recalculada em cada célula, inclusive no total — não é bug.',
 'Escreva medidas em cima de medidas para ter um único ponto de manutenção.'
],
pratica:['pbi-05','pbi-08','pbi-09']
});

TRILHA.addLicao('powerbi', {
id:'pbi-l2', mod:'dax', nivel:2, min:8,
titulo:'CALCULATE: o comando que mais confunde',
resumo:'Como o CALCULATE sobrescreve filtros, e o que fazer quando você queria o contrário.',
secoes:[
 {t:'O que o CALCULATE faz', p:'Ele avalia uma expressão **em um contexto de filtro modificado**. É o único jeito de dizer "calcule isso, mas fingindo que o filtro é outro".'},
 {codigo:
`CALCULATE( <expressão> , <filtro1> , <filtro2> , ... )

Receita Bebidas = CALCULATE( [Receita], Produto[Categoria] = "Bebidas" )`},
 {t:'A pegadinha: filtro novo SUBSTITUI, não soma', p:'Se a página já estiver filtrada em "Alimentos" e sua medida filtrar "Bebidas", o resultado **não** é vazio: o CALCULATE joga fora o filtro de Categoria que existia e devolve Bebidas. É por isso que aquele cartão parece ignorar o slicer.'},
 {codigo:
`-- substitui o filtro de Categoria (comportamento padrão)
CALCULATE( [Receita], Produto[Categoria] = "Bebidas" )

-- respeita o filtro externo: interseção dos dois
CALCULATE( [Receita], KEEPFILTERS( Produto[Categoria] = "Bebidas" ) )`,
  nota:'KEEPFILTERS é a resposta quando o usuário reclama que "o slicer não afeta esse número".'},
 {t:'Removendo filtros de propósito', p:'O caso clássico é o percentual sobre o total. Você quer o denominador ignorando o produto, mas **respeitando** o período selecionado.'},
 {codigo:
`-- ERRADO: ALL() sem argumento limpa o modelo inteiro,
-- inclusive a data — o % passa a comparar com o histórico todo
% do Total = DIVIDE( [Receita], CALCULATE([Receita], ALL()) )

-- CERTO: limpa só a tabela Produto
% do Total = DIVIDE(
    [Receita],
    CALCULATE( [Receita], REMOVEFILTERS( Produto ) )
)`},
 {tabela:{cab:['Função','O que faz'],linhas:[
  ['REMOVEFILTERS(Tabela)','Limpa os filtros daquela tabela (nome moderno de ALL)'],
  ['ALL(Tabela[Coluna])','Limpa o filtro de uma coluna específica'],
  ['ALLSELECTED()','Respeita o que o usuário selecionou, ignora o eixo do visual'],
  ['KEEPFILTERS(...)','Intersecciona em vez de substituir']
 ]}},
 {t:'A ordem de avaliação (o que explica tudo)', passos:[
  'O contexto de filtro externo é capturado — slicers e o eixo do visual.',
  'Os argumentos de filtro do CALCULATE são avaliados **nesse contexto externo**, antes de serem aplicados.',
  'Os filtros novos substituem os antigos nas mesmas colunas.',
  'Só então a expressão do primeiro argumento é calculada.'
 ]},
 {dica:'Guarde o passo 2: os filtros são avaliados **antes** da expressão, não depois. Quase todo comportamento "estranho" de DAX cabe nessa frase.'},
 {t:'Padrão pronto: variação contra o ano anterior', codigo:
`Receita AA =
VAR Anterior =
    CALCULATE( [Receita], SAMEPERIODLASTYEAR( Calendario[Data] ) )
RETURN
    IF( NOT ISBLANK( [Receita] ), Anterior )

Var % AA = DIVIDE( [Receita] - [Receita AA], [Receita AA] )`,
  nota:'O IF evita que meses futuros — que já têm dado no ano passado, mas não neste — apareçam no gráfico e sujem a leitura.'},
 {atencao:'Time intelligence exige uma tabela Calendário contínua e marcada como Tabela de Datas. Sem isso, `SAMEPERIODLASTYEAR` devolve números errados sem apresentar nenhum erro.'}
],
leve:[
 'CALCULATE substitui filtros da mesma coluna; use KEEPFILTERS para interseccionar.',
 'REMOVEFILTERS(Tabela) no denominador; nunca ALL() vazio.',
 'Os filtros do CALCULATE são avaliados antes da expressão.',
 'Comparação anual precisa de Calendário marcada como Tabela de Datas.'
],
pratica:['pbi-06','pbi-07','pbi-12','pbi-13']
});

TRILHA.addLicao('powerbi', {
id:'pbi-l3', mod:'modelagem', nivel:1, min:6,
titulo:'Montar a tabela Calendário do zero',
resumo:'Sem ela, metade das funções de tempo do DAX devolve resultado silenciosamente errado.',
secoes:[
 {t:'Por que não usar a data da própria fato', p:'As funções de time intelligence precisam de uma sequência de datas **sem buracos**. Se o negócio não vendeu no dia 12, esse dia não existe na fato — e o acumulado passa a pular períodos sem avisar.'},
 {t:'Passo a passo (versão DAX, 1 minuto)', passos:[
  'Modelagem → Nova tabela.',
  'Cole o código abaixo, ajustando o intervalo ao seu negócio.',
  'Relacione `Calendario[Data]` com a data da fato (1 para muitos, filtro simples).',
  'Selecione a tabela → Ferramentas de tabela → **Marcar como tabela de data** → escolha a coluna Data.'
 ]},
 {codigo:
`Calendario =
VAR Inicio = DATE( 2023, 1, 1 )
VAR Fim    = DATE( 2027, 12, 31 )
RETURN
ADDCOLUMNS(
    CALENDAR( Inicio, Fim ),
    "Ano",        YEAR( [Date] ),
    "Mes Num",    MONTH( [Date] ),
    "Mes",        FORMAT( [Date], "mmm" ),
    "Ano-Mes",    FORMAT( [Date], "yyyy-mm" ),
    "Trimestre",  "T" & FORMAT( [Date], "q" ),
    "Dia Semana", FORMAT( [Date], "ddd" ),
    "E Fim Semana", WEEKDAY( [Date], 2 ) > 5
)`,
  nota:'Anos completos, de 1º de janeiro a 31 de dezembro. Um ano pela metade quebra o cálculo do acumulado anual.'},
 {atencao:'A coluna "Mes" em texto ordena alfabeticamente (abr, ago, dez...). Selecione a coluna Mes → **Classificar por coluna** → Mes Num. Esquecer isso é o motivo número 1 de gráfico com meses fora de ordem.'},
 {t:'O passo que ninguém pode pular', p:'**Marcar como tabela de data** não é decoração. Sem essa marcação, o Power BI não sabe que a tabela é um calendário e as funções de tempo passam a devolver resultados incorretos — sem erro, sem aviso.'},
 {t:'Agora o acumulado funciona', codigo:
`Receita YTD  = CALCULATE( [Receita], DATESYTD( Calendario[Data] ) )
Receita MTD  = CALCULATE( [Receita], DATESMTD( Calendario[Data] ) )
Media Movel 3M =
    AVERAGEX( DATESINPERIOD( Calendario[Data], MAX(Calendario[Data]), -3, MONTH ), [Receita] )`},
 {erro:'Escrever `YEAR(Calendario[Data]) = YEAR(TODAY())` dentro da medida. O acumulado passa a ignorar o período que o usuário selecionou e mostra sempre o ano corrente.'},
 {dica:'Se a empresa usa ano fiscal (começa em julho, por exemplo), acrescente colunas de ano e mês fiscal na Calendário. É muito mais simples do que ajustar cada medida depois.'}
],
leve:[
 'Datas contínuas, anos completos, uma linha por dia.',
 'Marcar como tabela de data é obrigatório, não opcional.',
 'Ordene o nome do mês pelo número do mês.',
 'Nunca use TODAY() dentro da medida de acumulado.'
],
pratica:['pbi-11','pbi-12','pbi-01','pbi-02']
});

/* ───────────────────────── SALESFORCE ───────────────────────── */
TRILHA.addLicao('salesforce', {
id:'sf-l1', mod:'regras', nivel:1, min:6,
titulo:'Escrever uma Validation Rule do zero',
resumo:'A lógica invertida que derruba metade das regras — e como testar antes de publicar.',
secoes:[
 {t:'A regra de ouro', p:'A Validation Rule **bloqueia o salvamento quando a fórmula retorna TRUE**. Ou seja: você escreve a condição do **erro**, não a condição do que é válido. Inverter isso é o engano mais comum da plataforma.'},
 {t:'O pedido do negócio', p:'"Oportunidade acima de R$ 100 mil não pode ser salva sem aprovador preenchido."'},
 {t:'Traduzindo para fórmula', passos:[
  'Identifique a condição de erro: valor alto **E** aprovador vazio.',
  'Escreva com AND, porque as duas coisas precisam ser verdadeiras ao mesmo tempo.',
  'Use `ISBLANK()` para testar vazio — nunca `ISNULL()`.'
 ]},
 {codigo:
`AND(
    Amount > 100000,
    ISBLANK( Aprovador__c )
)`,
  nota:'Leia em voz alta: "se o valor passa de 100 mil E o aprovador está em branco, então erro". Se a leitura fizer sentido, a fórmula está certa.'},
 {t:'ISBLANK ou ISNULL?', p:'No Salesforce, campo de texto vazio é **string vazia**, não nulo. O `ISNULL()` devolve FALSE nesses casos e a regra simplesmente não pega. Use `ISBLANK()` como padrão — funciona com qualquer tipo.'},
 {t:'Onde configurar', passos:[
  'Setup → Object Manager → o objeto → Validation Rules → New.',
  'Cole a fórmula e clique em **Check Syntax**.',
  'Escreva a mensagem de erro pensando em quem vai lê-la na tela.',
  'Escolha o campo onde a mensagem aparece (fica ao lado do campo, muito melhor que no topo).'
 ]},
 {dica:'Mensagem ruim: "Erro de validação". Mensagem boa: "Oportunidades acima de R$ 100 mil exigem um aprovador. Preencha o campo Aprovador antes de salvar." O usuário resolve sozinho e não abre chamado.'},
 {t:'Só validar quando o campo mudou', p:'Regra nova costuma travar registros antigos que já estavam fora do padrão. Para valer apenas daqui para frente:'},
 {codigo:
`AND(
    OR( ISNEW(), ISCHANGED( Amount ) ),
    Amount > 100000,
    ISBLANK( Aprovador__c )
)`},
 {t:'O bypass para cargas de dados', p:'Sua regra vai quebrar a próxima migração de 200 mil registros. A saída profissional não é desativar a regra durante a carga — é prever a exceção de forma auditável:'},
 {codigo:
`AND(
    NOT( $Permission.Bypass_Validacao ),
    Amount > 100000,
    ISBLANK( Aprovador__c )
)`,
  nota:'Crie uma Custom Permission e atribua apenas ao usuário de integração. A regra continua valendo para as pessoas e some para a carga — sem janela de desproteção.'},
 {atencao:'Desativar a regra durante a carga parece mais rápido, mas se alguém salvar um registro nesse intervalo, entra dado inválido sem nenhum rastro.'},
 {t:'Testar antes de liberar', passos:[
  'Um registro que **deve** passar (valor baixo, sem aprovador).',
  'Um registro que **deve** falhar (valor alto, sem aprovador).',
  'O caso de borda: exatamente 100.000 — a regra usa > ou >=? Confirme com o negócio.',
  'Um registro antigo já fora do padrão: ele ainda consegue ser editado?'
 ]}
],
leve:[
 'A fórmula descreve o ERRO; TRUE bloqueia o salvamento.',
 '`ISBLANK()` sempre; `ISNULL()` falha em campos de texto.',
 'ISCHANGED/ISNEW para não travar o histórico.',
 'Bypass por Custom Permission em vez de desativar a regra.',
 'Teste o caso de borda do limite antes de publicar.'
],
pratica:['sf-16','sf-17','sf-18']
});

TRILHA.addLicao('salesforce', {
id:'sf-l2', mod:'flows', nivel:2, min:8,
titulo:'Construir um Record-Triggered Flow sem quebrar a org',
resumo:'Before-save x after-save, critérios de entrada e a regra de ouro dos loops.',
secoes:[
 {t:'A primeira decisão: before ou after?', p:'É a escolha que mais impacta performance e a que mais gente erra.'},
 {tabela:{cab:['','Before-save (Fast Field Update)','After-save'],linhas:[
   ['Quando roda','Antes de gravar no banco','Depois de gravar'],
   ['Use para','Atualizar o **próprio** registro','Outros registros, e-mail, tarefas'],
   ['Custo','Baixíssimo, sem DML extra','Uma operação de gravação adicional'],
   ['Enxerga o Id do novo registro','Não, em criação','Sim']
 ]}},
 {dica:'Regra prática: se o que você vai mudar está no registro que disparou o flow, é **before-save**. É cerca de 10 vezes mais rápido.'},
 {t:'Passo a passo: marcar oportunidade grande como prioritária', passos:[
  'Setup → Flows → New Flow → **Record-Triggered Flow**.',
  'Objeto: Opportunity. Gatilho: *A record is created or updated*.',
  'Entry Conditions: `Amount` maior que 100000. Isso evita que o flow rode nos outros 99% dos salvamentos.',
  'Em *Optimize the Flow for*, escolha **Fast Field Updates** (before-save).',
  'Adicione um elemento **Update Triggering Record** e defina `Prioridade__c = Alta`.',
  'Ative e teste com Debug.'
 ]},
 {atencao:'Sem Entry Conditions o flow executa em **todo** salvamento do objeto. Numa org com integração, isso são milhares de execuções por hora consumindo limites à toa.'},
 {t:'Evitar a recursão', p:'Um flow after-save que atualiza o próprio registro dispara o gatilho de novo. A plataforma corta em 5 execuções e o usuário recebe um erro feio na tela.'},
 {codigo:
`Entry Condition recomendada:
    ISCHANGED( {!$Record.Amount} )  =  true

Ou uma condição que deixa de ser verdadeira após a primeira execução:
    {!$Record.Prioridade__c}  <>  "Alta"`},
 {t:'A regra que separa júnior de sênior: nada de DML dentro de loop', p:'Se você precisa atualizar vários registros relacionados, **não** coloque Update Records dentro do Loop.'},
 {codigo:
`ERRADO                          CERTO
------                          -----
Loop (cada item)                Loop (cada item)
  └ Update Records                └ Assignment: adiciona à coleção
                                Fim do loop
                                Update Records (uma vez, na coleção)`,
  nota:'Cada Update dentro do loop é uma operação separada. Com 200 registros são 200 operações — e o limite estoura em produção, nunca no seu teste com 3 registros.'},
 {t:'Quando há mais de um flow no mesmo objeto', p:'A ordem de execução não é garantida. Se um flow depende do resultado do outro, defina o **Trigger Order** (número de 1 a 2000) em cada um. Sem isso, você terá um bug que só aparece às vezes — o pior tipo.'},
 {t:'Testar de verdade', passos:[
  'Debug com um registro que atende ao critério e outro que não atende.',
  'Teste em massa: importe 200 registros na sandbox e confira se não estoura limite.',
  'Verifique o caso de borda do critério (exatamente 100.000).',
  'Confirme que salvar duas vezes seguidas não dispara recursão.'
 ]},
 {erro:'Flows **não** são cobertos pelos testes unitários de Apex. Se alguém disser que "a cobertura de teste garante", está enganado — a validação precisa ser manual ou por ferramenta específica.'}
],
leve:[
 'Mudar o próprio registro → before-save, sempre.',
 'Entry Conditions restritivas evitam execução inútil.',
 'ISCHANGED contra recursão em after-save.',
 'Zero DML dentro de loops: colete e grave uma vez.',
 'Trigger Order quando houver mais de um flow no objeto.'
],
pratica:['sf-01','sf-03','sf-06','sf-08']
});

/* ───────────────────────── TABLEAU ───────────────────────── */
TRILHA.addLicao('tableau', {
id:'tb-l1', mod:'lod', nivel:2, min:7,
titulo:'LOD expressions na prática (FIXED, INCLUDE, EXCLUDE)',
resumo:'Calcular em um nível de detalhe diferente do que está na tela.',
secoes:[
 {t:'O problema que as LODs resolvem', p:'Todo cálculo no Tableau acontece no nível de detalhe do visual. Se o gráfico mostra Categoria, tudo é calculado por categoria. As LODs permitem calcular em **outro nível** e trazer o resultado de volta.'},
 {t:'A sintaxe', codigo:
`{ FIXED [Dimensão] : AGREGAÇÃO([Medida]) }

{ FIXED [Cliente] : SUM([Vendas]) }        // total por cliente, sempre
{ INCLUDE [Pedido] : SUM([Vendas]) }       // desce até pedido e volta
{ EXCLUDE [Região] : SUM([Vendas]) }       // ignora região no cálculo`},
 {tabela:{cab:['Tipo','O que faz','Exemplo de uso'],linhas:[
   ['FIXED','Usa só as dimensões declaradas, ignora o visual','Total do cliente exibido em qualquer gráfico'],
   ['INCLUDE','Acrescenta detalhe ao que o visual já tem','Média por pedido mostrada por categoria'],
   ['EXCLUDE','Remove uma dimensão do cálculo','% da linha sobre o total da região']
 ]}},
 {t:'Caso real: ticket médio por pedido, exibido por categoria', p:'Um pedido tem vários itens. `AVG([Vendas])` devolve a média por **item**, não por pedido — números parecidos, significado completamente diferente.'},
 {codigo:
`// ERRADO: média por linha (item do pedido)
AVG( [Vendas] )

// CERTO: soma dentro de cada pedido, depois tira a média
AVG( { INCLUDE [ID Pedido] : SUM([Vendas]) } )`,
  nota:'O INCLUDE desce ao nível de pedido para somar; o AVG externo agrega de volta ao nível do visual.'},
 {t:'Caso real: classificar clientes pelo total gasto', codigo:
`// campo calculado: Total do Cliente
{ FIXED [Cliente] : SUM([Vendas]) }

// campo calculado: Faixa do Cliente
IF   [Total do Cliente] >= 100000 THEN "A - Chave"
ELSEIF [Total do Cliente] >= 20000 THEN "B - Médio"
ELSE "C - Cauda"
END`,
  nota:'Agora você tem uma dimensão de faixa que continua correta mesmo filtrando por mês, porque o FIXED ignora o nível do visual.'},
 {atencao:'FIXED **ignora filtros de dimensão**. Se o usuário filtrar a região Sul, o "Total do Cliente" continua somando o Brasil inteiro. Quase sempre não é o que se espera.'},
 {t:'A correção: filtro de contexto', passos:[
  'Clique com o botão direito no filtro que precisa afetar o FIXED.',
  'Escolha **Adicionar ao contexto** (o filtro fica cinza).',
  'Agora ele é aplicado antes do FIXED e o cálculo passa a respeitá-lo.'
 ]},
 {t:'A ordem de operações (decore esta parte)', passos:[
  'Filtros de extract',
  'Filtros de fonte de dados',
  '**Filtros de contexto**',
  '**LOD FIXED**',
  'Filtros de dimensão',
  '**LOD INCLUDE / EXCLUDE**',
  'Filtros de medida',
  'Table calculations'
 ]},
 {dica:'Essa lista explica toda a "estranheza" das LODs: FIXED vem antes dos filtros de dimensão (por isso os ignora), INCLUDE e EXCLUDE vêm depois (por isso os respeitam).'}
],
leve:[
 'FIXED ignora o visual e os filtros de dimensão; contexto é a saída.',
 'INCLUDE desce o detalhe e agrega de volta — média por pedido.',
 'EXCLUDE remove uma dimensão do cálculo, útil para percentuais.',
 'Média de item ≠ média de pedido: escolha o nível conscientemente.'
],
pratica:['tb-06','tb-07','tb-08','tb-04']
});

TRILHA.addLicao('tableau', {
id:'tb-l2', mod:'param', nivel:2, min:5,
titulo:'Medida dinâmica com parâmetro',
resumo:'Um gráfico só que alterna entre Receita, Lucro e Quantidade.',
secoes:[
 {t:'O pedido', p:'"Quero ver o mesmo gráfico por receita, por lucro ou por quantidade, sem ter três abas." Padrão clássico e uma das entregas que mais impressiona quem recebe o dashboard.'},
 {t:'Entenda o que é um parâmetro', p:'Parâmetro é apenas **um valor solto** escolhido pelo usuário. Ele não faz nada sozinho — só produz efeito quando algum campo calculado o consome. Criar o parâmetro e esperar que o gráfico mude é o erro de quem está começando.'},
 {t:'Passo 1 — criar o parâmetro', passos:[
  'Painel de Dados → seta ao lado da busca → Criar parâmetro.',
  'Nome: *Métrica*. Tipo de dados: **Cadeia de caracteres**.',
  'Valores permitidos: **Lista** → Receita, Lucro, Quantidade.',
  'OK, depois botão direito no parâmetro → **Mostrar parâmetro**.'
 ]},
 {t:'Passo 2 — criar o campo calculado que lê o parâmetro', codigo:
`// campo calculado: Métrica Selecionada
CASE [Métrica]
    WHEN "Receita"    THEN SUM([Vendas])
    WHEN "Lucro"      THEN SUM([Lucro])
    WHEN "Quantidade" THEN SUM([Quantidade])
END`,
  nota:'Todos os ramos precisam devolver o mesmo tipo — todos agregados, todos numéricos. Misturar SUM com um valor solto gera erro de agregação.'},
 {t:'Passo 3 — usar no gráfico', passos:[
  'Arraste *Métrica Selecionada* para Linhas (ou Colunas).',
  'Arraste a dimensão de análise para o outro eixo.',
  'Teste trocando o parâmetro: o gráfico inteiro muda.'
 ]},
 {t:'Passo 4 — o acabamento que separa o profissional', p:'O título e o formato precisam acompanhar. Um gráfico de quantidade com eixo em R$ destrói a credibilidade do dashboard inteiro.'},
 {codigo:
`// Título dinâmico da planilha:
Evolução de <Parâmetros.Métrica> por mês

// campo calculado para o rótulo já formatado:
CASE [Métrica]
    WHEN "Quantidade" THEN STR( ROUND([Métrica Selecionada]) ) + " un"
    ELSE "R$ " + STR( ROUND([Métrica Selecionada]) )
END`},
 {dica:'No Tableau moderno existem também os *parâmetros dinâmicos*, que atualizam a lista de valores a cada abertura da pasta de trabalho — ótimos para listas que mudam, como ano ou vendedor ativo.'},
 {atencao:'Parâmetro é um valor único e **global**: ele não é filtrado pela seleção do usuário e é o mesmo para todos que abrem o dashboard. Para escolher vários valores ao mesmo tempo, use filtro ou conjunto, não parâmetro.'}
],
leve:[
 'Parâmetro sozinho não faz nada: precisa ser consumido por um cálculo.',
 'CASE devolvendo agregações do mesmo tipo em todos os ramos.',
 'Ajuste título e formatação junto com a métrica.',
 'Parâmetro é valor único e global; filtro é seleção.'
],
pratica:['tb-09','tb-10','tb-11']
});

/* ───────────────────────── PYTHON ───────────────────────── */
TRILHA.addLicao('python', {
id:'py-l1', mod:'pandas', nivel:1, min:8,
titulo:'Limpar um CSV bagunçado com pandas',
resumo:'O roteiro que resolve 90% dos arquivos que chegam do sistema legado.',
secoes:[
 {t:'O arquivo típico', p:'CPF perdendo zero à esquerda, valor com vírgula decimal virando texto, datas em formato brasileiro, espaços sobrando e linhas duplicadas. Tudo ao mesmo tempo.'},
 {t:'Passo 1 — leia declarando os tipos', p:'Metade dos problemas nasce **na leitura**. Depois que o pandas inferiu o tipo errado, a informação já se perdeu.'},
 {codigo:
`import pandas as pd

df = pd.read_csv(
    "vendas.csv",
    sep=";",                       # exportações brasileiras costumam usar ;
    encoding="latin-1",            # se acentos vierem quebrados, tente utf-8
    dtype={"cpf": str, "cep": str, "codigo_produto": str},
    decimal=",",                   # vírgula decimal
    thousands=".",
    parse_dates=["data_venda"],
    dayfirst=True,                 # 03/04/2026 = 3 de abril
)`,
  nota:'Declarar `dtype=str` em CPF, CNPJ, CEP e códigos é obrigatório. Se o pandas ler como número, o zero à esquerda some e não volta com zfill sem risco de corromper.'},
 {t:'Passo 2 — inspecione antes de mexer', codigo:
`df.shape                    # (linhas, colunas)
df.dtypes                   # os tipos ficaram como você esperava?
df.head(10)
df.isna().sum()             # quantos nulos por coluna
df.describe(include="all")  # valores extremos e cardinalidade`,
  nota:'Nunca comece a transformar sem olhar. Dois minutos aqui evitam duas horas depois.'},
 {t:'Passo 3 — padronize texto', codigo:
`# nomes de coluna em minúsculo, sem espaço
df.columns = (df.columns.str.strip()
                        .str.lower()
                        .str.replace(" ", "_", regex=False))

# limpeza dos campos de texto
df["cliente"] = df["cliente"].str.strip().str.upper()
df["uf"]      = df["uf"].str.strip().str.upper()`},
 {t:'Passo 4 — converta números que vieram como texto', codigo:
`df["valor"] = (df["valor"].astype(str)
                          .str.replace("R$", "", regex=False)
                          .str.replace(".", "", regex=False)   # milhar
                          .str.replace(",", ".", regex=False)  # decimal
                          .str.strip())

df["valor"] = pd.to_numeric(df["valor"], errors="coerce")

# quem não converteu virou NaN: investigue antes de descartar
print(df[df["valor"].isna()].head())`,
  nota:'`errors="coerce"` transforma o que não converte em NaN em vez de quebrar. Mas olhe essas linhas — costuma haver ali um padrão que revela um problema na origem.'},
 {t:'Passo 5 — duplicatas', codigo:
`# existe duplicidade pela chave de negócio?
dup = df[df.duplicated(subset=["pedido_id"], keep=False)]
print(f"{len(dup)} linhas duplicadas")

# mantém a mais recente de cada pedido
df = (df.sort_values("data_venda")
        .drop_duplicates(subset=["pedido_id"], keep="last"))`},
 {atencao:'`drop_duplicates()` sem `subset` só remove linhas **totalmente** idênticas. Duplicata real quase sempre tem alguma coluna diferente — informe a chave de negócio.'},
 {t:'Passo 6 — valores ausentes com critério', codigo:
`# ERRADO: zero distorce somas e médias
df["valor"] = df["valor"].fillna(0)

# MELHOR: média da própria loja, preservando o contexto
df["valor"] = df.groupby("loja")["valor"].transform(
    lambda s: s.fillna(s.mean())
)

# ou marque explicitamente o que foi imputado
df["valor_imputado"] = df["valor"].isna()`},
 {dica:'Registre sempre quantas linhas foram alteradas em cada etapa. Quando alguém questionar o número, você tem a resposta pronta — e é isso que se espera de um sênior.'},
 {t:'Passo 7 — valide antes de entregar', codigo:
`assert df["pedido_id"].is_unique,        "pedido_id duplicado"
assert df["valor"].notna().all(),         "ainda há valor nulo"
assert (df["valor"] >= 0).all(),          "valor negativo inesperado"
assert df["data_venda"].between("2026-01-01", "2026-12-31").all()

print(f"OK: {len(df)} linhas, total R$ {df['valor'].sum():,.2f}")`}
],
leve:[
 'Declare `dtype` na leitura — o dano de tipo é irreversível depois.',
 'Inspecione (`dtypes`, `isna`, `describe`) antes de transformar.',
 '`errors="coerce"` e depois **olhe** o que virou NaN.',
 'Duplicata se identifica pela chave de negócio, não pela linha inteira.',
 'Termine com asserts: o script falha alto em vez de entregar dado errado.'
],
pratica:['py-02','py-03','py-04','py-06']
});

TRILHA.addLicao('python', {
id:'py-l2', mod:'boas', nivel:2, min:7,
titulo:'Transformar seu script em algo reutilizável',
resumo:'Do notebook que só roda na sua máquina ao script que roda sozinho toda segunda.',
secoes:[
 {t:'Por que o notebook não serve para produção', p:'Notebook é excelente para explorar e péssimo para rodar sozinho: depende de execução manual na ordem certa, guarda estado invisível entre células e gera diffs ilegíveis no Git.'},
 {t:'A estrutura mínima', codigo:
`relatorio_semanal/
├── README.md              o que faz, como rodar, quais variáveis precisa
├── requirements.txt       dependências com versão fixada
├── .env.example           modelo de configuração, SEM segredos
├── .gitignore             ignora .env, dados e artefatos
└── src/
    ├── extrair.py         busca os dados nas origens
    ├── transformar.py     regras de negócio
    ├── publicar.py        gera o PDF e envia
    └── main.py            orquestra tudo`},
 {t:'Separe configuração do código', p:'Caminho de arquivo, data e credencial **nunca** ficam no meio do código. Se estão, o script funciona hoje, na sua máquina, e em nenhum outro lugar.'},
 {codigo:
`import os
from pathlib import Path

# ERRADO
CAMINHO = "C:/Users/robson/Desktop/dados/vendas.csv"
SENHA   = "minhaSenha123"

# CERTO
CAMINHO = Path(os.environ["DIR_DADOS"]) / "vendas.csv"
SENHA   = os.environ["DB_SENHA"]        # falha alto se não estiver definida`,
  nota:'`os.environ["X"]` lança erro se a variável não existir — melhor que `os.getenv("X")`, que devolve None e faz o script quebrar dez linhas depois, com uma mensagem confusa.'},
 {t:'Funções pequenas, com uma responsabilidade', codigo:
`def carregar_vendas(caminho: Path) -> pd.DataFrame:
    """Lê o CSV de vendas já com os tipos corretos."""
    return pd.read_csv(caminho, dtype={"cpf": str}, decimal=",")

def calcular_kpis(df: pd.DataFrame) -> dict:
    """Devolve os indicadores da semana."""
    return {
        "receita": float(df["valor"].sum()),
        "pedidos": int(df["pedido_id"].nunique()),
        "ticket":  float(df["valor"].sum() / df["pedido_id"].nunique()),
    }`,
  nota:'Função que recebe e devolve dado (sem ler arquivo nem imprimir nada por dentro) é testável e reaproveitável em qualquer outro relatório.'},
 {t:'O ponto de entrada', codigo:
`def main() -> int:
    logging.info("iniciando relatório semanal")
    df   = carregar_vendas(CAMINHO)
    kpis = calcular_kpis(df)
    validar(kpis)
    publicar(kpis)
    logging.info("concluído: %s pedidos", kpis["pedidos"])
    return 0

if __name__ == "__main__":
    sys.exit(main())`,
  nota:'O `if __name__` permite importar as funções deste arquivo em outro sem disparar a execução. Sem ele, importar o módulo roda o relatório inteiro.'},
 {t:'Log de verdade, não print', codigo:
`import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    handlers=[logging.FileHandler("execucao.log"), logging.StreamHandler()],
)

logging.info("carregadas %d linhas", len(df))
logging.warning("%d linhas sem valor", df["valor"].isna().sum())`,
  nota:'`print` some quando o script roda agendado. Log gravado em arquivo é o que permite descobrir, na segunda de manhã, o que aconteceu às 3h.'},
 {t:'Falhe alto, nunca em silêncio', codigo:
`# ERRADO: engole o erro e publica dado incompleto
try:
    df = carregar_vendas(CAMINHO)
except Exception:
    df = pd.DataFrame()

# CERTO: registra o contexto e interrompe
try:
    df = carregar_vendas(CAMINHO)
except FileNotFoundError:
    logging.error("arquivo não encontrado: %s", CAMINHO)
    raise`},
 {erro:'`except Exception: pass` é a linha mais perigosa de um pipeline. O processo "termina com sucesso" e distribui um relatório errado para a empresa inteira.'},
 {dica:'Antes de publicar qualquer coisa, valide o resultado: linhas maior que zero, variação contra a semana anterior dentro de uma faixa, todas as unidades presentes. O pior desfecho de uma automação não é falhar — é enviar com confiança um número errado.'}
],
leve:[
 'Configuração em variável de ambiente; segredo nunca no código.',
 'Funções pequenas que recebem e devolvem dados são testáveis.',
 '`if __name__ == "__main__"` para poder importar sem executar.',
 'logging com arquivo, não print.',
 'Valide o resultado antes de publicar.'
],
pratica:['py-07','py-10','py-11','py-12']
});

/* ───────────────────────── GIT ───────────────────────── */
TRILHA.addLicao('git', {
id:'git-l1', mod:'basico', nivel:1, min:7,
titulo:'Do zero ao Pull Request',
resumo:'O ciclo completo que você vai repetir todos os dias, com os comandos exatos.',
secoes:[
 {t:'O modelo mental', p:'Git tem três áreas. Entender isso resolve a maior parte da confusão inicial: o **diretório de trabalho** (seus arquivos), a **área de stage** (o que vai entrar no próximo commit) e o **repositório** (o histórico gravado).'},
 {codigo:
`arquivo editado  --git add-->  stage  --git commit-->  histórico local
                                                            |
                                                        git push
                                                            v
                                                    repositório remoto`},
 {t:'Passo 1 — trazer o projeto e criar sua branch', codigo:
`git clone https://github.com/empresa/analytics.git
cd analytics

git checkout main
git pull                                   # parta sempre do main atualizado
git checkout -b feature/consulta-churn     # cria e já entra na branch`,
  nota:'Criar a branch ANTES de editar é o hábito que evita o clássico "fiz tudo no main e agora não consigo subir".'},
 {t:'Passo 2 — trabalhar e conferir', codigo:
`git status                    # o que mudou (use o tempo todo)
git diff                      # o que exatamente mudou nas linhas
git diff --staged             # o que já está no stage`},
 {t:'Passo 3 — commitar em pedaços lógicos', codigo:
`git add sql/churn_mensal.sql
git commit -m "Adiciona consulta de churn mensal por coorte"

git add docs/metricas.md
git commit -m "Documenta a definição de churn acordada com o CS"`,
  nota:'Dois assuntos, dois commits. Um commit é a unidade de reversão: se a documentação estiver certa e a query errada, você quer poder desfazer só uma delas.'},
 {t:'Como escrever a mensagem', tabela:{cab:['Ruim','Boa'],linhas:[
   ['ajustes','Corrige duplicidade no join de assinaturas'],
   ['update final v2','Exclui contas em trial do cálculo de churn'],
   ['.','Adiciona índice composto em (cliente_id, data)']
 ]}},
 {dica:'Escreva no imperativo, como uma ordem: "Corrige", "Adiciona", "Remove". Complete mentalmente a frase "este commit vai...". É a convenção do próprio Git e mantém o log legível.'},
 {t:'Passo 4 — enviar e abrir o PR', codigo:
`git push -u origin feature/consulta-churn

# o -u só é necessário no primeiro push da branch;
# depois basta: git push`},
 {passos:[
  'Abra o repositório no navegador — vai aparecer o aviso da branch recém-enviada.',
  'Clique em *Compare & pull request*.',
  'No corpo do PR: qual o problema, qual a abordagem e **como validar** (a query de conferência, os números antes e depois).',
  'Marque um revisor e aguarde. Não faça merge do próprio PR sem revisão.'
 ]},
 {t:'Passo 5 — depois do merge', codigo:
`git checkout main
git pull
git branch -d feature/consulta-churn       # apaga a branch local já mesclada`},
 {atencao:'Se `git status` mostrar arquivos que não deveriam ir (dados, `.env`, saída de notebook), pare e configure o `.gitignore` **antes** do commit. Uma vez no histórico, o arquivo continua acessível mesmo que você o apague depois.'},
 {t:'Se você commitou uma senha sem querer', passos:[
  'Ainda sem push: `git reset --soft HEAD~1`, remova o arquivo, adicione ao `.gitignore` e refaça o commit.',
  'Já com push: reescrever o histórico é complicado e não basta.',
  '**Nos dois casos: troque a credencial.** Segredo exposto é segredo comprometido.'
 ]}
],
leve:[
 'Branch antes de editar; parta sempre do main atualizado.',
 '`git status` e `git diff` o tempo todo.',
 'Um assunto por commit, mensagem no imperativo.',
 'PR explica problema, abordagem e como validar.',
 'Credencial exposta se troca, não se apaga.'
],
pratica:['gt-01','gt-02','gt-03','gt-09']
});

TRILHA.addLicao('git', {
id:'git-l2', mod:'conflito', nivel:2, min:6,
titulo:'Resolver um conflito de merge sem pânico',
resumo:'O que os marcadores significam e o passo que quase todo mundo pula.',
secoes:[
 {t:'Por que acontece', p:'Duas pessoas alteraram **as mesmas linhas** do mesmo arquivo em branches diferentes. O Git resolve sozinho quando as mudanças estão em partes distintas; quando se sobrepõem, ele para e pede que você decida. Não é erro — é o Git se recusando a escolher por você.'},
 {t:'Passo 1 — ver o estado', codigo:
`git status

# Unmerged paths:
#   both modified:   sql/receita_mensal.sql`},
 {t:'Passo 2 — entender os marcadores', codigo:
`<<<<<<< HEAD
    WHERE status = 'faturado'
=======
    WHERE status IN ('faturado', 'parcial')
>>>>>>> main`,
  nota:'Entre <<<<<<< e ======= está a SUA versão (a branch em que você está). Entre ======= e >>>>>>> está a versão que está chegando. O nome depois de >>>>>>> indica de onde veio.'},
 {t:'Passo 3 — decidir o conteúdo final', p:'Você tem três caminhos: ficar com a sua, ficar com a outra, ou **combinar as duas** — que é o caso mais frequente e o que exige pensar.'},
 {codigo:
`-- resultado depois de resolver (marcadores removidos)
    WHERE status IN ('faturado', 'parcial')
      AND data_ref >= '2026-01-01'`},
 {atencao:'Remova **todos** os marcadores `<<<<<<<`, `=======` e `>>>>>>>`. Deixar um para trás faz o SQL ou o Python quebrar com um erro de sintaxe que parece não ter relação nenhuma com o merge.'},
 {t:'Passo 4 — o passo que quase todo mundo pula', p:'**Teste antes de commitar.** Um conflito pode ser resolvido de forma sintaticamente perfeita e semanticamente errada. Em SQL isso é especialmente perigoso: a query roda, devolve número, e o número está errado.'},
 {passos:[
  'Execute a query ou o script resolvido.',
  'Compare o resultado com o esperado — de preferência, com um número que você já conhece.',
  'Se houver teste automatizado, rode.'
 ]},
 {t:'Passo 5 — finalizar', codigo:
`git add sql/receita_mensal.sql
git commit                       # o Git já sugere a mensagem de merge
git push`},
 {t:'Se der errado no meio', codigo:
`git merge --abort      # cancela o merge e volta ao estado anterior
git rebase --abort     # equivalente durante um rebase`,
  nota:'Saber que dá para abortar tira metade do medo. Você nunca fica preso em um merge.'},
 {t:'Como ter menos conflitos', passos:[
  'Branches curtas: um trabalho, poucos dias, merge rápido.',
  'Sincronize com o main diariamente — o conflito diário é pequeno, o mensal é um monstro.',
  'Divida o escopo para que duas pessoas não editem o mesmo arquivo ao mesmo tempo.',
  'Nunca misture reformatação em massa com mudança de lógica no mesmo commit.'
 ]},
 {erro:'Escolher "aceitar tudo meu" em massa na interface para se livrar rápido do conflito. Isso descarta em silêncio o trabalho do colega, e ninguém percebe até o número mudar.'}
],
leve:[
 'Conflito é o Git se recusando a escolher por você.',
 'HEAD é a sua versão; depois do ======= vem a que está chegando.',
 'Remova todos os marcadores e **teste** antes de commitar.',
 '`git merge --abort` desfaz tudo se você se perder.',
 'Branch curta e sincronização diária previnem o problema.'
],
pratica:['gt-07','gt-08','gt-05','gt-15']
});

/* ───────────────────────── AWS ───────────────────────── */
TRILHA.addLicao('aws', {
id:'aws-l1', mod:'analitico', nivel:2, min:7,
titulo:'Consultar arquivos do S3 com SQL no Athena',
resumo:'Criar a tabela, particionar e não receber uma fatura desagradável.',
secoes:[
 {t:'O que o Athena é', p:'Um motor SQL que lê arquivos direto do S3. Não existe servidor para provisionar e você **paga por dados varridos** — o que torna a organização dos arquivos uma decisão financeira, não só técnica.'},
 {t:'Passo 1 — organizar o S3 por partição', p:'A pasta com nome no formato `chave=valor` vira automaticamente uma coluna consultável:'},
 {codigo:
`s3://empresa-lake/curated/vendas/
    ano=2026/mes=01/dia=15/vendas.parquet
    ano=2026/mes=01/dia=16/vendas.parquet
    ano=2026/mes=02/dia=01/vendas.parquet`,
  nota:'Filtrando por ano, mês e dia, o Athena lê apenas as pastas correspondentes. Sem partição, ele varre o bucket inteiro em toda consulta.'},
 {t:'Passo 2 — criar a tabela', codigo:
`CREATE EXTERNAL TABLE vendas (
    pedido_id    STRING,
    cliente_id   STRING,
    valor        DOUBLE,
    data_pedido  TIMESTAMP
)
PARTITIONED BY (ano INT, mes INT, dia INT)
STORED AS PARQUET
LOCATION 's3://empresa-lake/curated/vendas/';`,
  nota:'EXTERNAL significa que o Athena só lê — os dados continuam sendo seus, no S3. Apagar a tabela não apaga arquivo nenhum.'},
 {t:'Passo 3 — registrar as partições', codigo:
`-- descobre as partições existentes
MSCK REPAIR TABLE vendas;

-- ou, para cargas novas (mais rápido e barato)
ALTER TABLE vendas ADD PARTITION (ano=2026, mes=2, dia=1)
LOCATION 's3://empresa-lake/curated/vendas/ano=2026/mes=02/dia=01/';`,
  nota:'Este é o passo mais esquecido: o arquivo está lá, a tabela existe, e a consulta devolve zero linhas simplesmente porque a partição não foi registrada.'},
 {t:'Passo 4 — consultar filtrando pela partição', codigo:
`-- CARO: varre todo o histórico
SELECT SUM(valor) FROM vendas
WHERE date_trunc('month', data_pedido) = DATE '2026-02-01';

-- BARATO: o filtro elimina as pastas antes de ler qualquer arquivo
SELECT SUM(valor) FROM vendas
WHERE ano = 2026 AND mes = 2;`},
 {t:'As quatro alavancas de custo', tabela:{cab:['Ação','Efeito típico'],linhas:[
   ['Filtrar pela coluna de partição','Reduz drasticamente o volume lido'],
   ['Parquet no lugar de CSV','Menos dados varridos, formato colunar comprimido'],
   ['Selecionar colunas em vez de SELECT *','Lê só as colunas pedidas'],
   ['Compactar arquivos pequenos','Menos overhead por arquivo (problema dos small files)']
 ]}},
 {dica:'A própria interface mostra "Data scanned" ao fim de cada consulta. Olhe esse número: é literalmente a sua fatura. Uma query bem escrita costuma varrer megabytes onde a malfeita varre gigabytes.'},
 {t:'Permissão de quem só consulta', codigo:
`{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": "arn:aws:s3:::empresa-lake/curated/vendas/*"
}`,
  nota:'Repare no `/*` no final: sem ele a permissão não alcança os objetos. E `s3:ListBucket`, se necessário, é permissão de bucket — precisa de condição de prefixo para não expor o lake inteiro.'},
 {atencao:'Nunca dê acesso à camada **raw** para quem consome BI. Dado bruto sem tratamento em mãos de muita gente gera número divergente e consulta cara sobre o dataset inteiro.'}
],
leve:[
 'Athena cobra por dados varridos — partição e Parquet são economia direta.',
 'Pasta `chave=valor` vira coluna de partição.',
 'Partição nova precisa ser registrada, senão a consulta volta vazia.',
 'Filtre pelas colunas de partição, não por função sobre a data.',
 'BI consome a camada curada, nunca a raw.'
],
pratica:['aw-02','aw-03','aw-04','aw-10']
});

/* ───────────────────────── FUNDAMENTOS ───────────────────────── */
TRILHA.addLicao('fundamentos', {
id:'fd-l1', mod:'dimensional', nivel:2, min:7,
titulo:'Modelar um esquema estrela do zero',
resumo:'A sequência de decisões que impede o modelo de nascer com números que não fecham.',
secoes:[
 {t:'A ordem importa', p:'Modelagem dimensional tem uma sequência consagrada. Pular etapas é o que produz aquele modelo em que ninguém confia seis meses depois.'},
 {passos:[
  'Escolher o **processo de negócio** (vendas, atendimento, cobrança).',
  'Declarar o **grão** — o que uma linha da fato representa.',
  'Identificar as **dimensões** (quem, o quê, onde, quando).',
  'Identificar os **fatos** (as medidas numéricas).'
 ]},
 {t:'Passo 2 é o mais importante da sua carreira em dados', p:'Declare o grão em **uma frase**, em português, e valide com o negócio antes de escrever uma linha de código:'},
 {codigo:
`"Uma linha por item de pedido faturado."

Não é:
"Uma linha por pedido"        -> perde o detalhe de produto
"Uma linha por dia e loja"    -> não responde perguntas por SKU
"Uma linha por venda"         -> ambíguo: venda é o pedido ou o item?`,
  nota:'Todo problema de número que não bate nasce aqui. Se o grão está claro, o resto do modelo praticamente se escreve sozinho.'},
 {atencao:'Nunca misture grãos na mesma fato. Se o frete é do pedido inteiro e os itens são por produto, ou o frete vai para outra fato (no grão de pedido) ou é rateado por item com uma regra escrita e documentada.'},
 {t:'Passo 3 — as dimensões', p:'Dimensão é o contexto pelo qual se filtra e agrupa. Ela é pequena, larga (muitas colunas) e **desnormalizada de propósito**.'},
 {codigo:
`DimProduto
    sk_produto      (chave substituta, inteiro sequencial)
    codigo_produto  (chave natural, vinda da origem)
    nome
    categoria
    subcategoria
    marca
    fornecedor`,
  nota:'Categoria e subcategoria ficam aqui mesmo, sem virar tabelas separadas. Normalizar isso (floco de neve) só acrescenta joins e piora a experiência de quem monta o relatório.'},
 {t:'Por que chave substituta', tabela:{cab:['Problema com a chave natural','O que a surrogate resolve'],linhas:[
   ['O código muda na origem','O modelo não é afetado'],
   ['Dois sistemas usam códigos diferentes','Uma chave única integra os dois'],
   ['Precisa guardar histórico','Permite SCD Tipo 2 (duas versões, mesma chave natural)'],
   ['Chave de texto longa','Inteiro é mais rápido no join']
 ]}},
 {t:'Passo 4 — a tabela fato', codigo:
`FatoVendas   -- grão: um item de pedido faturado
    sk_data         (FK -> DimCalendario)
    sk_produto      (FK -> DimProduto)
    sk_cliente      (FK -> DimCliente)
    sk_loja         (FK -> DimLoja)
    pedido_id       (dimensão degenerada: identificador sem tabela própria)
    quantidade      (aditivo)
    valor_bruto     (aditivo)
    desconto        (aditivo)
    valor_liquido   (aditivo)`,
  nota:'Fato é longa e estreita: chaves e números. Nada de campos de texto descritivos — eles pertencem às dimensões.'},
 {t:'Tipos de medida (isto evita erro de análise)', tabela:{cab:['Tipo','Soma no tempo?','Exemplo'],linhas:[
   ['Aditiva','Sim, em todas as dimensões','Valor de venda, quantidade'],
   ['Semi-aditiva','Não no tempo','Saldo em estoque, saldo bancário'],
   ['Não aditiva','Nunca soma','Percentual, margem %, preço unitário']
 ]}},
 {erro:'Somar saldo de estoque ao longo dos meses. Saldo é semi-aditivo: soma entre lojas, mas no tempo o correto é o último valor do período, não a soma.'},
 {t:'Guardar histórico: SCD Tipo 2', p:'O cliente mudou de região e o negócio quer que o relatório do ano passado continue mostrando a região antiga. Isso exige uma **nova linha** na dimensão:'},
 {codigo:
`sk_cliente  cliente_id  nome    regiao  dt_inicio    dt_fim       corrente
   1001       C-88      ACME    Sul     2024-01-01   2026-03-14   N
   1042       C-88      ACME    Sudeste 2026-03-15   9999-12-31   S`,
  nota:'A fato antiga aponta para a sk 1001 e continua mostrando Sul. A nova aponta para 1042. Sem chave substituta, isso seria impossível.'},
 {dica:'Pergunte ao negócio, dimensão por dimensão: "quando esse atributo mudar, o relatório antigo deve mudar junto ou continuar como estava?" A resposta define Tipo 1 (sobrescreve) ou Tipo 2 (versiona).'}
],
leve:[
 'Processo → grão → dimensões → fatos, nessa ordem.',
 'Declare o grão em uma frase e valide com o negócio.',
 'Jamais misture grãos na mesma fato.',
 'Chave substituta em toda dimensão — é o que viabiliza histórico.',
 'Classifique cada medida: aditiva, semi-aditiva ou não aditiva.'
],
pratica:['fd-01','fd-02','fd-03','fd-06','fd-07']
});

/* ───────────────────────── IA ───────────────────────── */
TRILHA.addLicao('ia', {
id:'ia-l1', mod:'prompt', nivel:1, min:6,
titulo:'Escrever um prompt de análise que funciona',
resumo:'Um template de quatro blocos e o roteiro de validação do que voltar.',
secoes:[
 {t:'Por que o prompt genérico falha', p:'"Faz uma query de churn pra mim" devolve uma query plausível com nomes de coluna inventados. Não é falha do modelo: você não deu o esquema, então ele preencheu a lacuna com o mais provável.'},
 {t:'O template de quatro blocos', codigo:
`[CONTEXTO]
Banco: PostgreSQL 15.
Tabelas:
  contas(conta_id PK, nome, status, criada_em, cancelada_em NULL)
  assinaturas(assinatura_id PK, conta_id FK, plano, valor, inicio, fim NULL)
Uma conta pode ter várias assinaturas ao longo do tempo.

[OBJETIVO]
Calcular churn mensal de contas pagantes: cancelamentos no mês
dividido pela base ativa no primeiro dia do mês. Trials não entram
em nenhum dos dois lados.

[FORMATO]
Uma query com CTEs nomeadas por etapa, comentário no topo com a
definição da métrica. Compatível com Postgres.

[RESTRIÇÕES]
A tabela tem 40 milhões de linhas — evite varredura completa.
Não use NOT IN (há colunas anuláveis).
Convenção do time: snake_case, sem SELECT *.`},
 {t:'O que cada bloco evita', tabela:{cab:['Bloco','O que evita'],linhas:[
   ['Contexto','Colunas inventadas e joins impossíveis'],
   ['Objetivo','Resolver a pergunta errada com precisão'],
   ['Formato','Ter que reformatar tudo depois'],
   ['Restrições','Solução que funciona em teste e derruba a produção']
 ]}},
 {t:'O ingrediente mais subestimado: o exemplo numérico', p:'Nada elimina ambiguidade tão bem quanto um caso concreto — e ele ainda vira o seu teste imediato.'},
 {codigo:
`Exemplo para conferir:
Em março a base inicial era 8.100 contas pagantes e 190 cancelaram.
O resultado esperado para 2026-03 é 2,3%.`},
 {atencao:'Esquema e estrutura costumam ser aceitáveis; **conteúdo** sensível não. Nunca cole CPF, e-mail, dado financeiro não divulgado ou credencial. Se precisar mostrar o formato, invente três linhas fictícias — resolve igual.'},
 {t:'Iterar com diagnóstico, não com reclamação', tabela:{cab:['Ineficaz','Eficaz'],linhas:[
   ['"Está errado, corrige"','"O join com assinaturas duplica contas com mais de um plano — a contagem precisa ser por conta_id distinto"'],
   ['"Não funcionou"','"Erro: column c.plano does not exist. A coluna plano está em assinaturas, não em contas"'],
   ['"Faz melhor"','"Ficou lento: o filtro usa date_trunc sobre a coluna indexada. Reescreva como intervalo"']
 ]}},
 {t:'O roteiro de validação (não pule nenhum)', passos:[
  'Leia a query inteira e entenda a lógica **antes** de executar.',
  'Confira se todas as tabelas e colunas existem mesmo no seu esquema.',
  'Verifique o tipo de join e o risco de fan-out (linhas multiplicadas).',
  'Execute com LIMIT em ambiente de desenvolvimento.',
  'Compare com o número conhecido — o exemplo que você mesmo forneceu.',
  'Teste os casos de borda: NULL, mês sem dados, registro duplicado.',
  'Versione no Git com descrição e submeta a code review.'
 ]},
 {dica:'Sinais de alerta na resposta: coluna que não existe no seu esquema, número específico citado sem que você tenha fornecido a fonte, e certeza absoluta sobre limites de plataforma. Limite e comportamento de ferramenta se conferem na documentação oficial, sempre.'},
 {t:'Quem responde pelo número', p:'A IA é ferramenta, como o Excel ou o compilador. **Quem revisou, aprovou e publicou responde pelo resultado.** Dizer "a IA que gerou" quando o número sai errado destrói a confiança do gestor mais rápido que o próprio erro.'},
 {p:'Se perguntarem se você usou IA, a melhor resposta é a direta: sim, para estruturar hipóteses e acelerar as queries, com cada resultado validado — e então explicar **como** validou. Isso demonstra domínio do processo.'}
],
leve:[
 'Contexto + Objetivo + Formato + Restrições em todo prompt de análise.',
 'Inclua um exemplo numérico: elimina ambiguidade e vira o seu teste.',
 'Estrutura pode sair da empresa; conteúdo sensível não.',
 'Itere com diagnóstico específico, nunca com "está errado".',
 'Leia antes de executar; a responsabilidade é de quem publica.'
],
pratica:['ia-01','ia-02','ia-03','ia-09']
});
