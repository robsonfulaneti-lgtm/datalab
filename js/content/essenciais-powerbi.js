/* ═══════════════════════════════════════════════════════════
   DataLab OS · ESSENCIAIS — POWER BI
   ═══════════════════════════════════════════════════════════ */

MODULO.add('essenciais', {
id:'ess-pbi', num:4, mod:'ess-pbi', nome:'Power BI essencial',
resumo:'Medidas, DAX, modelo estrela, contextos, RLS e o que realmente deixa um relatório rápido.',
min:35,
consolidado:[
 'Medida é calculada na consulta e reage ao filtro; coluna é materializada no refresh.',
 'Esquema estrela: fato longa e estreita, dimensões pequenas e largas.',
 'CALCULATE substitui filtros da mesma coluna — KEEPFILTERS intersecciona.',
 'Import é rápido e defasado; DirectQuery é atual e mais lento.',
 'Power Query transforma na carga; DAX calcula na consulta.'
]});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-1', ordem:1, titulo:'Medida ou coluna calculada',
secoes:[
 {p:'A pergunta que decide é uma só: **o valor precisa mudar conforme o filtro do usuário?** Se sim, medida. Se é um atributo fixo da linha, coluna calculada.'},
 {t:'A comparação', tabela:{cab:['','Coluna calculada','Medida'],linhas:[
   ['Quando calcula','No refresh','Na hora da consulta'],
   ['Onde fica','Materializada na tabela','Não ocupa espaço'],
   ['Contexto','De linha','De filtro'],
   ['Reage a slicer','Não','Sim'],
   ['Pode ir num slicer/eixo','Sim','Não'],
   ['Custo','RAM e tamanho do arquivo','CPU na consulta']
 ]}},
 {t:'Exemplos que deixam a regra clara', codigo:
`-- COLUNA: classificação fixa, serve de filtro e de eixo
Faixa de Valor =
SWITCH( TRUE(),
    Vendas[Valor] >= 10000, "Alto",
    Vendas[Valor] >= 1000,  "Médio",
    "Baixo" )

-- MEDIDA: agrega e responde ao contexto
Receita   = SUM( Vendas[Valor] )
Ticket    = DIVIDE( [Receita], [Qtd Pedidos] )
Margem %  = DIVIDE( [Receita] - [Custo], [Receita] )`},
 {erro:'Criar coluna calculada com `SUM()` da própria tabela. Sem contexto de filtro, ela repete o mesmo total em todas as linhas — e ainda consome memória.'},
 {dica:'Na dúvida, comece pela medida. Se descobrir que precisa arrastá-la para um slicer ou eixo, aí sim ela tinha de ser coluna.'}
],
caso:{t:'A classificação que não filtra',
 p:'Você criou `Faixa = SWITCH(TRUE(), [Receita] >= 10000, "Alto", ...)` como **medida** e tentou arrastá-la para um slicer, para o usuário filtrar por faixa. O Power BI não permite.'},
q:{
 pergunta:'Por que não permite, e qual é a correção?',
 ops:[
  {t:'Medida só existe no momento da consulta e não tem valores materializados para listar; para virar filtro, precisa ser coluna calculada',
   ok:true,
   fb:'Exato. Um slicer precisa de uma lista de valores distintos existente no modelo — e a medida só produz valor depois que o contexto é aplicado, o que é circular. Como coluna, a faixa é calculada no refresh e passa a existir linha a linha.'},
  {t:'Falta marcar a medida como "categórica" nas propriedades',
   fb:'Essa propriedade não existe. A restrição é conceitual: não há valores a listar antes da consulta acontecer.'},
  {t:'É preciso usar CALCULATE dentro do SWITCH',
   fb:'CALCULATE muda o contexto de filtro do cálculo, mas não transforma a medida em algo listável em um slicer.'},
  {t:'O problema é a função SWITCH; use IF aninhado',
   fb:'SWITCH e IF produzem o mesmo tipo de resultado. A restrição é ser medida, não a função escolhida.'}
 ],
 reforco:'Regra prática: **para filtrar ou eixar, precisa ser coluna**. Para somar, contar e comparar respeitando o filtro, medida.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-2', ordem:2, titulo:'O que é DAX',
secoes:[
 {p:'DAX (Data Analysis Expressions) é a linguagem de fórmulas do Power BI, do Power Pivot e do Analysis Services. Ela se parece com fórmula de Excel na aparência, e é bem diferente no comportamento.'},
 {t:'A diferença que mais confunde quem vem do Excel', tabela:{cab:['Excel','DAX'],linhas:[
   ['Referencia célula (`A2`)','Referencia coluna inteira (`Vendas[Valor]`)'],
   ['Cada célula é independente','O resultado depende do contexto do visual'],
   ['A grade é o dado','O modelo (tabelas e relações) é o dado'],
   ['Ordem de cálculo por dependência','Contexto de filtro e de linha']
 ]}},
 {t:'A anatomia de uma fórmula', codigo:
`Receita Sul =
CALCULATE(              -- modifica o contexto
    SUM( Vendas[Valor] ),   -- a expressão a calcular
    Regiao[Nome] = "Sul"    -- o filtro aplicado
)

-- convenção que evita 90% dos erros de digitação:
[Medida]              -- medida: colchetes sozinhos
Tabela[Coluna]        -- coluna: tabela na frente`},
 {t:'As famílias de função que você usará', tabela:{cab:['Família','Exemplos'],linhas:[
   ['Agregação','SUM, AVERAGE, COUNTROWS, DISTINCTCOUNT'],
   ['Iteração (X)','SUMX, AVERAGEX — avaliam linha a linha'],
   ['Contexto','CALCULATE, REMOVEFILTERS, KEEPFILTERS, ALLSELECTED'],
   ['Tempo','DATESYTD, SAMEPERIODLASTYEAR, DATEADD'],
   ['Lógica','IF, SWITCH, DIVIDE'],
   ['Tabela','FILTER, VALUES, SUMMARIZE, RELATEDTABLE']
 ]}},
 {dica:'Use variáveis (`VAR`) assim que a fórmula passar de três linhas: além de deixar legível, o valor é calculado uma vez e reaproveitado, o que costuma acelerar.'}
],
caso:{t:'A fórmula que não encontra a coluna',
 p:'Um analista escreveu `Receita = SUM([Valor])` e o Power BI acusa erro. Ele argumenta que no Excel bastaria o nome do campo.'},
q:{
 pergunta:'Por que a fórmula falha?',
 ops:[
  {t:'Colchetes sozinhos referenciam uma **medida**; para coluna é preciso qualificar com a tabela: `SUM(Vendas[Valor])`',
   ok:true,
   fb:'Exato — e é justamente por isso que a convenção existe. Escrever `Tabela[Coluna]` para colunas e `[Medida]` para medidas torna a fórmula autoexplicativa e elimina esse erro de origem.'},
  {t:'`SUM` não existe em DAX; o correto é `SOMA`',
   fb:'DAX usa nomes em inglês independentemente do idioma da interface. `SUM` está correto.'},
  {t:'Falta envolver em CALCULATE',
   fb:'CALCULATE serve para modificar o contexto de filtro. Uma soma simples não precisa dele — e o erro aqui é de referência, não de contexto.'},
  {t:'A tabela precisa estar relacionada a uma dimensão primeiro',
   fb:'Relacionamento é necessário para filtrar entre tabelas, não para somar uma coluna da própria tabela.'}
 ],
 reforco:'`Tabela[Coluna]` sempre; `[Medida]` sozinho. Essa disciplina de escrita previne a maior parte dos erros bobos de DAX.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-3', ordem:3, titulo:'Modelo estrela (star schema)',
secoes:[
 {p:'É a organização que o motor do Power BI (VertiPaq) foi feito para processar: uma tabela **fato** no centro, cercada por tabelas **dimensão**.'},
 {t:'Fato e dimensão', tabela:{cab:['','Fato','Dimensão'],linhas:[
   ['Contém','Chaves e números','Atributos descritivos'],
   ['Formato','Longa e estreita','Curta e larga'],
   ['Volume','Milhões de linhas','Centenas ou milhares'],
   ['Exemplo','Vendas, Movimentações','Produto, Cliente, Calendário'],
   ['Usada para','Somar e contar','Filtrar e agrupar']
 ]}},
 {t:'Por que não uma tabela única e larga', p:'Parece cômodo trazer tudo numa view desnormalizada, e o VertiPaq pune isso. Ele comprime por coluna: repetir "Notebook Dell Inspiron 15" em 8 milhões de linhas destrói a compressão, enquanto na dimensão esse texto aparece uma vez e a fato guarda apenas uma chave.'},
 {t:'Regras práticas', passos:[
  'Uma fato por processo de negócio, com **grão declarado em uma frase**.',
  'Dimensões conformes: a mesma Calendário e o mesmo Produto servem a todas as fatos.',
  'Relacionamentos de um para muitos, com direção de filtro simples.',
  'Nada de ligar fato com fato — elas se conectam pelas dimensões.',
  'Dimensão desnormalizada de propósito: categoria e subcategoria ficam dentro de Produto, sem virar tabelas separadas.'
 ]},
 {atencao:'Floco de neve (dimensões normalizadas em sub-tabelas) funciona, mas acrescenta joins e complica a experiência de quem monta o relatório. No analítico, a desnormalização é virtude.'}
],
caso:{t:'Vendas e Metas no mesmo relatório',
 p:'Você precisa comparar realizado com meta. Vendas está no grão de transação; Metas está no grão mês × vendedor. Um colega sugere relacionar Metas diretamente com Vendas pelo vendedor.'},
q:{
 pergunta:'Por que isso é um problema, e qual é a modelagem correta?',
 ops:[
  {t:'Relacionar fato com fato cria muitos-para-muitos e infla os números; o correto é ligar as duas às mesmas dimensões (Vendedor e Calendário) — dimensões conformes',
   ok:true,
   fb:'Exato. Cada vendedor tem muitas vendas e muitas metas: ligar diretamente multiplica as combinações. Com dimensões compartilhadas, é a dimensão que sincroniza as duas fatos no visual, sem duplicar nada.'},
  {t:'Basta usar relacionamento bidirecional entre as duas',
   fb:'Bidirecional não resolve muitos-para-muitos: ele apenas propaga o filtro nos dois sentidos, e ainda cria ambiguidade de caminho no modelo. O problema de cardinalidade continua.'},
  {t:'Fazer merge das duas tabelas no Power Query',
   fb:'Isso obrigaria a igualar os grãos, e você perderia o detalhe da transação ou repetiria a meta em cada venda — inflando o total de metas.'},
  {t:'Criar uma coluna calculada em Vendas trazendo a meta com LOOKUPVALUE',
   fb:'Funciona em casos simples e não escala: você materializa a meta em milhões de linhas, e qualquer soma de meta passa a contar repetido.'}
 ],
 reforco:'Fatos nunca se ligam entre si. Elas conversam através das **dimensões conformes** — e é o relacionamento com a mesma dimensão que permite comparar realizado e meta no mesmo visual.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-4', ordem:4, titulo:'Import ou DirectQuery',
secoes:[
 {p:'É a decisão de onde o dado fica na hora da consulta. **Import** copia os dados para dentro do modelo; **DirectQuery** deixa na origem e consulta a cada interação.'},
 {t:'A comparação', tabela:{cab:['','Import','DirectQuery'],linhas:[
   ['Onde o dado fica','No modelo (comprimido)','Na origem'],
   ['Velocidade do visual','Muito rápida','Depende da origem'],
   ['Atualidade','Do último refresh','Praticamente em tempo real'],
   ['Limite de volume','Memória disponível','Sem limite prático'],
   ['DAX disponível','Tudo','Subconjunto'],
   ['Carga na origem','Só no refresh','A cada interação']
 ]}},
 {t:'Quando cada um', passos:[
  '**Import** — o caso padrão. Escolha ele salvo se houver um motivo concreto para não usar.',
  '**DirectQuery** — exigência real de tempo real, volume que não cabe em memória, ou segurança que precisa ficar na origem.',
  '**Composto** — mistura os dois: agregações em Import (rápidas) e o detalhe em DirectQuery (sob demanda).'
 ]},
 {atencao:'DirectQuery transfere a carga para o banco: cada visual é uma consulta. Com muitos usuários simultâneos, você pode degradar o banco de produção — que é o incidente clássico de fechamento de mês.'},
 {dica:'Import não é sinônimo de dado velho: ele é um cache com invalidação por agendamento. Se o negócio aceita defasagem de algumas horas, Import quase sempre ganha em experiência.'}
],
caso:{t:'"Precisa ser em tempo real"',
 p:'A diretoria pede o dashboard de vendas "em tempo real". Investigando, você descobre que eles olham o relatório uma vez pela manhã e uma no fim da tarde, e que a decisão tomada a partir dele é semanal.'},
q:{
 pergunta:'O que você recomenda?',
 ops:[
  {t:'Import com dois refreshes diários, mostrando o horário da última atualização — atende ao uso real sem impor o custo do DirectQuery',
   ok:true,
   fb:'Isso, e o mérito está em ter investigado o uso antes de atender ao pedido literal. "Tempo real" costuma significar "não quero dado velho". Dois refreshes atendem, com visual rápido e sem carga sobre o banco. O horário visível resolve a ansiedade que gerou o pedido.'},
  {t:'DirectQuery, porque foi o que a diretoria pediu',
   fb:'Atender ao pedido literal aqui entrega uma experiência pior — visuais mais lentos e carga no banco — para um ganho que ninguém vai usar. Questionar o pedido é parte do trabalho.'},
  {t:'Modelo composto com agregações',
   fb:'É uma solução legítima, mas com custo de complexidade que só se paga quando há requisito real de volume ou atualidade. Aqui não há.'},
  {t:'Import com refresh a cada 15 minutos',
   fb:'Multiplica execuções de refresh sem benefício, já que o relatório é consultado duas vezes ao dia. Também consome capacidade que outros conjuntos de dados precisam.'}
 ],
 reforco:'Antes de escolher o modo, descubra **com que frequência a informação é olhada e que decisão ela sustenta**. "Tempo real" quase nunca resiste a essa pergunta.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-5', ordem:5, titulo:'CALCULATE',
secoes:[
 {p:'É a função mais importante do DAX — e a que mais confunde. Ela avalia uma expressão **em um contexto de filtro modificado**.'},
 {t:'A sintaxe e o comportamento padrão', codigo:
`CALCULATE( <expressão>, <filtro1>, <filtro2>, ... )

Receita Bebidas = CALCULATE( [Receita], Produto[Categoria] = "Bebidas" )`,
  nota:'O filtro do CALCULATE **substitui** o filtro existente na mesma coluna. Se a página estiver filtrada em "Alimentos", o resultado ainda será Bebidas.'},
 {t:'Substituir, interseccionar ou remover', codigo:
`-- substitui (padrão)
CALCULATE( [Receita], Produto[Categoria] = "Bebidas" )

-- intersecciona com o que o usuário selecionou
CALCULATE( [Receita], KEEPFILTERS( Produto[Categoria] = "Bebidas" ) )

-- remove o filtro de uma tabela (denominador de percentual)
CALCULATE( [Receita], REMOVEFILTERS( Produto ) )

-- ERRADO: ALL() vazio limpa o modelo inteiro, inclusive a data
CALCULATE( [Receita], ALL() )`},
 {t:'A ordem de avaliação', passos:[
  'O contexto de filtro externo é capturado (slicers e eixo do visual).',
  'Os argumentos de filtro do CALCULATE são avaliados **nesse contexto externo**.',
  'Os filtros novos substituem os antigos nas mesmas colunas.',
  'Só então a expressão do primeiro argumento é calculada.'
 ]},
 {dica:'O passo 2 explica quase todo comportamento inesperado de DAX: os filtros são avaliados **antes** da expressão, não depois.'}
],
caso:{t:'O cartão que ignora o slicer',
 p:'Um cartão usa `CALCULATE([Receita], Produto[Categoria]="Bebidas")`. O usuário clica em "Alimentos" no slicer e o cartão continua mostrando o valor de Bebidas. Ele reporta como bug.'},
q:{
 pergunta:'É bug? E como fazer o cartão respeitar a seleção?',
 ops:[
  {t:'Não é bug: CALCULATE sobrescreve o filtro da mesma coluna. Para interseccionar com a seleção, envolva o filtro em KEEPFILTERS',
   ok:true,
   fb:'Exato. Com KEEPFILTERS, o resultado passa a ser a interseção — e ao selecionar "Alimentos" o cartão fica vazio, porque não existe interseção entre Alimentos e Bebidas. Que é justamente o comportamento correto para a intenção do usuário.'},
  {t:'É bug do Power BI; a solução é recriar o visual',
   fb:'O comportamento é definido e documentado. Recriar o visual reproduziria exatamente o mesmo resultado.'},
  {t:'Falta ativar a interação entre o slicer e o cartão',
   fb:'Vale conferir em Editar Interações, mas mesmo com a interação ativa o CALCULATE continuaria sobrescrevendo o filtro daquela coluna.'},
  {t:'O slicer precisa vir da tabela fato em vez da dimensão',
   fb:'Slicer deve vir da dimensão, e isso é boa prática de modelagem. Não altera a regra de substituição do CALCULATE.'}
 ],
 reforco:'CALCULATE **substitui**; KEEPFILTERS **intersecciona**; REMOVEFILTERS **limpa**. Escolher entre os três é escolher como o cálculo conversa com o que o usuário selecionou.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-6', ordem:6, titulo:'Contexto de filtro e contexto de linha',
secoes:[
 {p:'São os dois contextos em que o DAX avalia uma expressão. Entendê-los é o que separa quem copia fórmula da internet de quem escreve DAX com intenção.'},
 {t:'Contexto de filtro', p:'É o conjunto de filtros ativos no momento do cálculo: slicers, filtros de página, a linha e a coluna da matriz, e os filtros que o CALCULATE aplicar. É o que faz a **mesma medida** devolver valores diferentes em cada célula do visual.'},
 {t:'Contexto de linha', p:'É "estar posicionado em uma linha específica" da tabela. Existe naturalmente em coluna calculada, e dentro das funções iteradoras (as terminadas em X: SUMX, AVERAGEX, FILTER).'},
 {t:'A diferença na prática', codigo:
`-- contexto de LINHA: cada linha tem o seu próprio Valor e Custo
Coluna Margem = Vendas[Valor] - Vendas[Custo]

-- contexto de FILTRO: soma tudo que estiver visível
Medida Receita = SUM( Vendas[Valor] )

-- SUMX cria contexto de linha DENTRO do contexto de filtro
Medida Receita Líquida =
SUMX( Vendas, Vendas[Valor] * (1 - Vendas[Desconto]) )
-- percorre linha a linha (contexto de linha), somando o resultado`,
  nota:'Use SUMX quando o cálculo precisa acontecer **linha a linha antes de somar**. `SUM(Valor) * (1 - AVERAGE(Desconto))` daria outro número — e errado.'},
 {t:'Transição de contexto', p:'Quando você usa uma **medida** dentro de um contexto de linha, o DAX converte aquela linha em um filtro — é a *context transition*, feita pelo CALCULATE implícito dentro de toda medida. É por isso que `SUMX(Clientes, [Receita])` calcula a receita **de cada cliente** e depois soma.'},
 {atencao:'A linha de total de um visual não tem o filtro das linhas acima. Por isso `AVERAGE` no total calcula a média de tudo, e não a média das médias — comportamento correto que parece bug.'}
],
caso:{t:'A receita líquida que não bate',
 p:'Cada venda tem um desconto próprio. Um analista criou `Receita Líquida = SUM(Vendas[Valor]) * (1 - AVERAGE(Vendas[Desconto]))`. O total geral fica próximo do correto, mas quebrando por produto os valores divergem bastante.'},
q:{
 pergunta:'O que está errado conceitualmente?',
 ops:[
  {t:'O desconto é por linha e a fórmula usa a média dele; o correto é `SUMX(Vendas, Vendas[Valor] * (1 - Vendas[Desconto]))`, que calcula linha a linha antes de somar',
   ok:true,
   fb:'Exato. Aplicar o desconto médio ao total só coincide quando todas as vendas têm o mesmo valor — por isso o total geral "quase bate" e o detalhe por produto revela o erro. O SUMX cria o contexto de linha necessário.'},
  {t:'Falta envolver a medida em CALCULATE',
   fb:'CALCULATE modifica o contexto de filtro, e o problema aqui é ausência de contexto de **linha**. A fórmula continuaria usando a média do desconto.'},
  {t:'O desconto deveria ser coluna calculada em vez de coluna da tabela',
   fb:'Uma coluna calculada de valor líquido funcionaria, mas materializa o cálculo e ocupa memória. O SUMX resolve dinamicamente, sem custo de armazenamento.'},
  {t:'É problema de arredondamento em percentuais',
   fb:'Arredondamento produziria diferenças mínimas, não divergência relevante ao quebrar por produto. O padrão do erro aponta para cálculo no grão errado.'}
 ],
 reforco:'Quando o cálculo depende de valores **da mesma linha** e só depois deve ser somado, use a família X (SUMX, AVERAGEX). Agregar antes de multiplicar é o erro que produz números plausíveis e errados.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-7', ordem:7, titulo:'RLS — segurança em nível de linha',
secoes:[
 {p:'RLS (Row-Level Security) faz cada usuário ver apenas parte das linhas do mesmo relatório. O gerente do Sul abre o dashboard e enxerga só o Sul — sem você duplicar arquivos.'},
 {t:'Como se configura', passos:[
  'No Power BI Desktop: **Modelagem → Gerenciar funções**.',
  'Crie a função (ex.: "Gerente Regional") e escreva o filtro DAX na tabela desejada.',
  'Teste com **Exibir como** antes de publicar.',
  'No Serviço: **Segurança** no conjunto de dados, atribuindo pessoas ou grupos à função.'
 ]},
 {t:'Estático e dinâmico', codigo:
`-- ESTÁTICO: uma função por região (não escala)
[Regiao] = "Sul"

-- DINÂMICO: uma função só, para todo mundo
[Email] = USERPRINCIPALNAME()

-- padrão com tabela de permissões
-- (Usuarios: email, regiao — relacionada à dimensão Região)
[Email] = USERPRINCIPALNAME()`,
  nota:'O dinâmico é quase sempre o certo: uma função única, e a tabela de permissões controla quem vê o quê. Entra gente nova sem mexer no modelo.'},
 {atencao:'RLS **não** se aplica a quem tem permissão de edição no workspace nem ao dono do conjunto de dados. Se o teste "não filtrou nada", verifique com que papel a pessoa está acessando.'},
 {dica:'Sempre valide com "Exibir como" antes de publicar, e depois com um usuário real. RLS mal configurada é vazamento de dado dentro da própria empresa — e ninguém percebe, porque o relatório abre normalmente.'}
],
caso:{t:'A RLS que não filtra',
 p:'Você configurou RLS dinâmica com `USERPRINCIPALNAME()`, testou com "Exibir como" e funcionou. Publicou, e o gerente do Sul relata que continua vendo todas as regiões.'},
q:{
 pergunta:'Qual é a causa mais provável?',
 ops:[
  {t:'Ele tem permissão de edição (Membro/Administrador) no workspace — RLS não se aplica a quem pode editar o conjunto de dados',
   ok:true,
   fb:'Exato, e é a causa número 1 desse sintoma. RLS vale para quem consome com papel de Visualizador. Se o gerente é Membro do workspace, ele ignora a segurança. A correção é ajustar o papel dele e distribuir por app.'},
  {t:'O filtro DAX está errado e precisa de CALCULATE',
   fb:'O teste com "Exibir como" passou, o que indica que a expressão do filtro funciona. O problema apareceu só depois da publicação — o que aponta para permissão, não para DAX.'},
  {t:'Falta atualizar o conjunto de dados para a RLS valer',
   fb:'RLS é aplicada na consulta, não no refresh. Atualizar não muda esse comportamento.'},
  {t:'`USERPRINCIPALNAME()` não funciona no Serviço',
   fb:'É justamente no Serviço que ela funciona plenamente, devolvendo o e-mail do usuário autenticado. No Desktop, ela retorna o usuário local — por isso o teste usa "Exibir como".'}
 ],
 reforco:'RLS só atinge quem tem papel de **Visualizador**. Ao implantar, confira a lista de membros do workspace: quem edita, vê tudo.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-8', ordem:8, titulo:'Dashboard ou relatório',
secoes:[
 {p:'No Power BI os dois termos têm significado técnico específico — e a diferença aparece em prova, em entrevista e na hora de organizar a entrega.'},
 {t:'A diferença', tabela:{cab:['','Relatório','Dashboard'],linhas:[
   ['Páginas','Várias','Uma só'],
   ['Fonte','Um conjunto de dados','Vários conjuntos'],
   ['Onde se cria','Desktop ou Serviço','Só no Serviço'],
   ['Interação','Filtros, slicers, drill','Fixado; clicar leva ao relatório'],
   ['Alerta de dado','Não','Sim, em blocos'],
   ['Uso típico','Análise e exploração','Monitoramento consolidado']
 ]}},
 {t:'Como se relacionam', p:'O dashboard é montado **fixando** visuais de um ou mais relatórios. Clicar em um bloco leva ao relatório de origem — é o caminho do resumo para o detalhe. Por isso ele consegue reunir dados de áreas diferentes numa tela só, o que o relatório não faz.'},
 {t:'E o app?', p:'App é o pacote de distribuição: você agrupa relatórios e dashboards de um workspace e publica para um público. É a forma recomendada de entregar para muita gente, porque separa quem constrói de quem consome — e isso também é o que faz a RLS valer.'},
 {dica:'No dia a dia, quase todo mundo chama de "dashboard" qualquer relatório bem-feito. Em contexto técnico, vale usar os termos certos: mostra que você conhece a plataforma.'}
],
caso:{t:'A tela única com dados de três áreas',
 p:'A diretoria quer uma tela só com o indicador de vendas, o de logística e o de financeiro. Cada um vem de um conjunto de dados diferente, mantido por uma equipe diferente.'},
q:{
 pergunta:'Qual é a construção adequada?',
 ops:[
  {t:'Um dashboard no Serviço, fixando visuais dos três relatórios — é o único que combina vários conjuntos de dados em uma tela',
   ok:true,
   fb:'Exato, e essa é a diferença que importa na prática: relatório é preso a um conjunto de dados; dashboard não. Cada área continua dona do seu modelo, e a diretoria ganha a visão consolidada com clique para o detalhe.'},
  {t:'Um relatório novo importando as três fontes num modelo único',
   fb:'Funciona tecnicamente e cria um quarto modelo para manter, duplicando regras que já existem nos três. Você viraria responsável por dados de áreas que não são suas.'},
  {t:'Três relatórios publicados no mesmo workspace',
   fb:'Isso entrega três telas, não a visão consolidada em uma tela que foi pedida.'},
  {t:'Um app reunindo os três relatórios',
   fb:'O app é o pacote de **distribuição** e é ótimo para entregar o conjunto — mas ele não funde os indicadores em uma tela única. Vale usar junto com o dashboard.'}
 ],
 reforco:'Relatório = um conjunto de dados, várias páginas. Dashboard = uma página, vários conjuntos. App = embalagem para distribuir.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-9', ordem:9, titulo:'Otimizar a performance do relatório',
secoes:[
 {p:'Otimização começa por medir. Sem o **Analisador de Desempenho** (Exibição → Analisador de Desempenho), você reescreve a medida que já estava rápida.'},
 {t:'A ordem de ataque', passos:[
  '**Modelo primeiro.** Remova colunas não usadas, principalmente as de alta cardinalidade.',
  '**Datetime.** Separe data e hora quando o horário não é analisado — é frequentemente a coluna mais cara do modelo.',
  '**Histórico.** Traga só o período efetivamente analisado.',
  '**Esquema estrela.** Fato longa e estreita; dimensões pequenas.',
  '**Colunas calculadas → medidas** quando possível: medida não ocupa memória.',
  '**Visuais.** Cada visual é ao menos uma consulta; 20 visuais numa página custam caro.',
  '**DAX.** Só depois de tudo isso, e com base no que o Analisador apontar.'
 ]},
 {t:'Por que cardinalidade domina', p:'O VertiPaq comprime por coluna, e a compressão depende de quantos **valores distintos** existem. Uma coluna de ID único em 10 milhões de linhas quase não comprime; uma coluna de status com 5 valores comprime quase totalmente. Remover uma coluna de alta cardinalidade costuma reduzir mais o arquivo do que remover dez colunas pequenas.'},
 {t:'Erros de DAX que custam caro', codigo:
`-- caro: FILTER percorre a tabela inteira
CALCULATE( [Receita], FILTER( Vendas, Vendas[Valor] > 1000 ) )

-- melhor: filtro direto na coluna
CALCULATE( [Receita], Vendas[Valor] > 1000 )

-- caro: várias chamadas da mesma medida
IF( [Receita] > 0, [Receita] / [Meta], 0 )

-- melhor: variável, calculada uma vez
VAR r = [Receita]
RETURN IF( r > 0, DIVIDE( r, [Meta] ), 0 )`},
 {atencao:'Bidirecional em relacionamento e uso indiscriminado de `ALL()` também degradam. Ambos ampliam o trabalho da engine em cada consulta.'}
],
caso:{t:'O relatório de 900 MB',
 p:'Um arquivo tem 900 MB e o refresh leva 40 minutos. O modelo carrega uma view do ERP com 120 colunas, das quais o relatório usa 18. Existem quatro colunas datetime com precisão de segundo.'},
q:{
 pergunta:'Por onde você começa?',
 ops:[
  {t:'Remover as colunas não utilizadas e reduzir as datetime para data — cardinalidade é o que domina o tamanho e o tempo de refresh',
   ok:true,
   fb:'Exato, e nessa ordem. 102 colunas inúteis sendo carregadas e comprimidas a cada refresh; e datetime com segundos gera cardinalidade altíssima, quase impossível de comprimir. As duas ações costumam derrubar o arquivo para uma fração do tamanho, sem tocar em uma linha de DAX.'},
  {t:'Otimizar as medidas DAX mais complexas',
   fb:'DAX afeta o tempo de **consulta**, não o tamanho do arquivo nem o tempo de refresh. Aqui os sintomas descritos apontam para o modelo.'},
  {t:'Trocar para DirectQuery para não precisar de refresh',
   fb:'Elimina o refresh e traz visuais lentos e carga no banco. É trocar um problema conhecido por outro maior, sem tentar a correção simples primeiro.'},
  {t:'Dividir o relatório em três arquivos menores',
   fb:'Cada arquivo continuaria carregando a mesma view inchada. Você triplicaria a manutenção sem resolver a causa.'}
 ],
 reforco:'A ordem que funciona: **modelo → cardinalidade → visuais → DAX**. E sempre com o Analisador de Desempenho aberto, para otimizar o que de fato custa.'
}});

ESTUDO.add('ess-pbi', {
id:'ess-pbi-10', ordem:10, titulo:'Power Query ou DAX',
secoes:[
 {p:'Os dois transformam dados e atuam em momentos diferentes. A regra de ouro: **transforme o mais cedo possível** — de preferência antes mesmo do Power Query, na origem.'},
 {t:'Quem faz o quê', tabela:{cab:['','Power Query (M)','DAX'],linhas:[
   ['Quando roda','No refresh (carga)','Na consulta (interação)'],
   ['Resultado','Materializado no modelo','Calculado na hora'],
   ['Serve para','Limpar, tipar, combinar, moldar','Agregar, comparar, responder ao filtro'],
   ['Linguagem','M','DAX'],
   ['Custo','Tempo de refresh','Tempo de resposta do visual']
 ]}},
 {t:'A regra prática', passos:[
  'Dá para resolver **na origem** (view no banco)? Resolva lá — é o mais eficiente.',
  'Senão, dá para resolver no **Power Query**? Faça na carga.',
  'É um cálculo que precisa **reagir ao filtro do usuário**? Aí é DAX, obrigatoriamente.'
 ]},
 {t:'Exemplos que deixam claro', codigo:
`-- Power Query: limpar, padronizar, moldar
  remover colunas · corrigir tipo · unpivot · mesclar consultas
  extrair ano da data · aparar espaços · substituir valores

-- DAX: responder ao contexto
  Receita = SUM(...)               -- muda conforme o slicer
  YTD, variação vs ano anterior    -- depende do período selecionado
  % do total                       -- depende do que está visível`},
 {erro:'Criar coluna calculada em DAX para algo que o Power Query resolveria (extrair ano, concatenar, classificar por faixa). Funciona, mas ocupa memória, é recalculada no refresh e fica escondida do time.'}
],
caso:{t:'A coluna de faixa etária',
 p:'Você precisa classificar clientes em faixas etárias para usar como filtro no relatório. A idade já vem calculada na origem. Um colega sugere criar a faixa como coluna calculada em DAX.'},
q:{
 pergunta:'Onde essa transformação deveria acontecer?',
 ops:[
  {t:'No Power Query (ou na própria origem) — é uma classificação fixa que não depende do filtro do usuário, e ali ela fica visível como etapa e não consome cálculo no modelo',
   ok:true,
   fb:'Exato. O critério decisivo é que a faixa **não muda** conforme o que o usuário seleciona: é atributo da linha. Feita na carga, ela fica documentada como etapa e disponível também para outros consumidores do mesmo fluxo.'},
  {t:'Em DAX como coluna calculada, para ficar junto do modelo',
   fb:'Funciona, e é a opção que mais aparece na prática — mas coloca no modelo uma transformação que pertence à carga, ocupa memória e some da vista de quem revisa o Power Query.'},
  {t:'Em DAX como medida',
   fb:'Medida não pode ser usada em slicer, e o pedido é justamente filtrar por faixa. Isso elimina a opção.'},
  {t:'Tanto faz: o resultado é o mesmo',
   fb:'O resultado exibido é o mesmo; o custo e a manutenibilidade não. Transformação na carga é mais barata em memória e mais fácil de auditar.'}
 ],
 reforco:'Transforme o mais cedo possível: origem → Power Query → DAX. Deixe para o DAX apenas o que precisa **reagir ao contexto** do usuário.'
}});
