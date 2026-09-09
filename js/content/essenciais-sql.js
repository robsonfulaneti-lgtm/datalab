/* ═══════════════════════════════════════════════════════════
   DataLab OS · ESSENCIAIS — SQL
   As 10 perguntas que sempre caem, com explicação de verdade
   e uma questão de raciocínio em cada uma.
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'essenciais', nome:'Essenciais', icone:'🎯', cor:'#ff5cf0',
resumo:'As 40 perguntas que mais aparecem em entrevista e no dia a dia — SQL, Python, Excel e Power BI. Cada tópico tem explicação completa, exemplo real e questões.',
modulos:[
 {id:'ess-sql', nome:'SQL', desc:'Ordem de execução, joins, window functions, duplicados'},
 {id:'ess-py', nome:'Python', desc:'Estruturas, lambda, cópias, geradores, pandas'},
 {id:'ess-xl', nome:'Excel', desc:'PROCX, tabela dinâmica, Power Query, fórmulas'},
 {id:'ess-pbi', nome:'Power BI', desc:'Medidas, DAX, modelo estrela, contextos, RLS'}
],
questoes:[], casos:[]
});

MODULO.add('essenciais', {
id:'ess-sql', num:1, mod:'ess-sql', nome:'SQL essencial',
resumo:'Os 10 pontos que separam quem escreve query de quem entende o que o banco faz com ela.',
min:35,
consolidado:[
 'A ordem de execução explica por que o alias do SELECT não funciona no WHERE.',
 'WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois.',
 'ROW_NUMBER sempre desempata; RANK pula; DENSE_RANK não pula.',
 'UNION deduplica e custa; UNION ALL só empilha.',
 'DELETE é DML com WHERE; TRUNCATE esvazia; DROP remove a estrutura.'
]});

ESTUDO.add('ess-sql', {
id:'ess-sql-1', ordem:1, titulo:'Ordem de execução de uma query',
secoes:[
 {p:'Você **escreve** a query em uma ordem e o banco a **executa** em outra. Entender isso resolve sozinho metade dos erros de SQL que parecem inexplicáveis.'},
 {t:'A ordem real', codigo:
`ESCRITA                    EXECUÇÃO
-------                    --------
SELECT      ...            1. FROM      -- de onde vêm as linhas
FROM        ...            2. JOIN      -- combina as tabelas
WHERE       ...            3. WHERE     -- filtra LINHAS
GROUP BY    ...            4. GROUP BY  -- agrupa
HAVING      ...            5. HAVING    -- filtra GRUPOS
ORDER BY    ...            6. SELECT    -- calcula as colunas e aliases
LIMIT       ...            7. DISTINCT
                           8. ORDER BY  -- ordena o resultado
                           9. LIMIT`,
  nota:'O SELECT é o sexto passo, não o primeiro. É por isso que ele enxerga tudo que veio antes — e o que veio antes não enxerga ele.'},
 {t:'A consequência prática mais comum', codigo:
`-- ERRO: "coluna faturamento não existe"
SELECT SUM(valor) AS faturamento
FROM vendas
WHERE faturamento > 1000;        -- WHERE roda ANTES do SELECT

-- ERRO: agregação no WHERE
WHERE SUM(valor) > 1000          -- WHERE roda antes do GROUP BY

-- CERTO
SELECT cliente, SUM(valor) AS faturamento
FROM vendas
GROUP BY cliente
HAVING SUM(valor) > 1000         -- HAVING roda depois de agrupar
ORDER BY faturamento DESC;       -- ORDER BY roda depois do SELECT`,
  nota:'Repare na assimetria: o alias `faturamento` falha no WHERE e funciona no ORDER BY. Não é inconsistência do banco — é a ordem de execução.'},
 {dica:'Quando o banco disser que uma coluna não existe e você está olhando para ela na tela, pergunte: "essa etapa roda antes ou depois do SELECT?"'}
],
caso:{t:'A query que não compila',
 p:'Um colega escreveu `SELECT loja, COUNT(*) AS pedidos FROM vendas WHERE pedidos > 50 GROUP BY loja` e recebeu erro dizendo que a coluna `pedidos` não existe. Ele jura que o alias está escrito corretamente.'},
q:{
 pergunta:'Por que o alias não é reconhecido, e qual é a correção?',
 ops:[
  {t:'O WHERE é executado antes do SELECT, então o alias ainda não existe; e como o filtro é sobre uma agregação, ele precisa ir para o HAVING',
   ok:true,
   fb:'Exato, e você identificou os dois problemas de uma vez. O alias só nasce no passo 6 (SELECT), e o WHERE roda no passo 3. Além disso, filtrar uma contagem exige que os grupos já existam — o que só acontece depois do GROUP BY, ou seja, no HAVING.'},
  {t:'Falta colocar o alias entre aspas para o banco reconhecê-lo',
   fb:'Aspas resolvem nome com espaço ou caractere especial, não ordem de execução. Mesmo com aspas perfeitas, o alias continuaria inexistente naquele momento da execução.'},
  {t:'O GROUP BY precisa vir antes do WHERE na escrita da query',
   fb:'A ordem de **escrita** do SQL é fixa e não pode ser alterada — trocar as cláusulas de lugar gera erro de sintaxe. O que muda o resultado é escolher a cláusula certa (HAVING), não reordenar o texto.'},
  {t:'COUNT(*) não pode receber alias',
   fb:'Pode, sim — o alias é válido e vai aparecer no resultado. O problema não é criar o alias, é tentar usá-lo em uma etapa que acontece antes de ele existir.'}
 ],
 reforco:'Guarde a regra: **WHERE filtra linhas (antes de agrupar), HAVING filtra grupos (depois de agrupar)**, e o alias do SELECT só está disponível de lá para frente — ORDER BY sim, WHERE não.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-2', ordem:2, titulo:'WHERE ou HAVING',
secoes:[
 {p:'A diferença é uma só e resolve tudo: **WHERE filtra linhas individuais, HAVING filtra grupos já formados**. Isso decorre direto da ordem de execução — o WHERE roda antes do GROUP BY, o HAVING depois.'},
 {t:'Na prática', codigo:
`-- Faturamento por loja, considerando só vendas de 2026,
-- e mostrando apenas lojas que passaram de 100 mil.

SELECT loja, SUM(valor) AS total
FROM vendas
WHERE data_venda >= '2026-01-01'     -- filtra LINHAS: descarta vendas antigas
GROUP BY loja
HAVING SUM(valor) > 100000;          -- filtra GRUPOS: descarta lojas pequenas`,
  nota:'As duas cláusulas convivem na mesma query e fazem coisas diferentes. Uma reduz o que entra no agrupamento; a outra reduz o que sai dele.'},
 {t:'Por que não usar HAVING para tudo', tabela:{cab:['','WHERE','HAVING'],linhas:[
   ['Quando roda','Antes do GROUP BY','Depois do GROUP BY'],
   ['Filtra','Linha a linha','Grupos agregados'],
   ['Aceita agregação','Não','Sim'],
   ['Usa índice','Sim','Não — o grupo já foi calculado'],
   ['Custo','Barato: reduz cedo','Caro: agrega tudo e descarta depois']
 ]}},
 {atencao:'Filtrar no HAVING o que caberia no WHERE funciona, mas obriga o banco a agregar linhas que vão ser descartadas. Em tabela grande, a diferença de tempo é enorme.'}
],
caso:{t:'A query lenta do relatório mensal',
 p:'Uma query agrupa 40 milhões de linhas por vendedor e depois filtra `HAVING regiao = "Sul"`. Existe índice em `regiao`. Ela demora 3 minutos.'},
q:{
 pergunta:'Por que essa query está lenta, e o que muda ao corrigir?',
 ops:[
  {t:'O filtro de região é sobre linhas, não sobre grupos — no HAVING ele agrega os 40 milhões primeiro; movido para o WHERE, reduz antes e ainda usa o índice',
   ok:true,
   fb:'Isso. `regiao` não é agregação, então não há motivo para estar no HAVING. No WHERE, o banco elimina as outras regiões logo no início — usando o índice — e agrupa uma fração do volume.'},
  {t:'O problema é o GROUP BY em tabela grande; a saída é criar uma tabela agregada',
   fb:'Tabela agregada é uma boa estratégia geral, mas aqui você estaria construindo estrutura nova para contornar um erro simples de cláusula. Corrija o que está errado antes de adicionar complexidade.'},
  {t:'HAVING e WHERE têm o mesmo desempenho; o otimizador reescreve automaticamente',
   fb:'Alguns bancos conseguem empurrar predicados simples para antes da agregação, mas não é garantido e não vale contar com isso. Escreva na cláusula semanticamente correta e o plano acompanha.'},
  {t:'Falta um índice composto em (vendedor, regiao)',
   fb:'Com o filtro no HAVING, nenhum índice ajuda: a agregação já aconteceu quando o filtro é aplicado. O índice só passa a ter serventia depois que o predicado for para o WHERE.'}
 ],
 reforco:'Pergunta que decide: **o filtro fala de uma linha ou de um grupo?** Linha → WHERE. Agregação (SUM, COUNT, AVG) → HAVING. Na dúvida, tente o WHERE primeiro: é mais barato.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-3', ordem:3, titulo:'ROW_NUMBER, RANK e DENSE_RANK',
secoes:[
 {p:'As três numeram linhas dentro de um grupo. A diferença aparece **só quando há empate** — e é exatamente aí que a escolha errada muda o resultado.'},
 {t:'O comportamento com empate', codigo:
`salario   ROW_NUMBER   RANK   DENSE_RANK
10000        1           1         1
 8000        2           2         2
 8000        3           2         2      <- empate
 7000        4           4         3      <- RANK pula o 3
 5000        5           5         4`,
  nota:'ROW_NUMBER nunca repete e nunca pula. RANK repete e pula. DENSE_RANK repete e não pula.'},
 {t:'Qual usar em cada pergunta', tabela:{cab:['A pergunta do negócio','A função'],linhas:[
   ['Quero exatamente uma linha por grupo','ROW_NUMBER()'],
   ['Qual a colocação real? (dois em 2º, ninguém em 3º)','RANK()'],
   ['Quantos níveis distintos existem?','DENSE_RANK()'],
   ['Top 3 salários distintos','DENSE_RANK() <= 3'],
   ['Top 3 funcionários','ROW_NUMBER() <= 3']
 ]}},
 {t:'A sintaxe é a mesma', codigo:
`SELECT nome, departamento, salario,
       ROW_NUMBER() OVER (PARTITION BY departamento ORDER BY salario DESC) AS rn,
       RANK()       OVER (PARTITION BY departamento ORDER BY salario DESC) AS rk,
       DENSE_RANK() OVER (PARTITION BY departamento ORDER BY salario DESC) AS dr
FROM funcionarios;`,
  nota:'PARTITION BY define o grupo (o contador reinicia a cada departamento). ORDER BY define quem é o primeiro.'},
 {atencao:'ROW_NUMBER com empate desempata **arbitrariamente** — o resultado pode mudar entre execuções. Acrescente um critério estável: `ORDER BY salario DESC, id`.'}
],
caso:{t:'Os três maiores salários do departamento',
 p:'O RH pede "os 3 maiores salários de cada departamento". No departamento de Vendas, dois funcionários ganham exatamente R$ 8.000, que é o segundo maior valor.'},
q:{
 pergunta:'Se o RH quer os três maiores **valores** de salário (não três pessoas), qual função usar?',
 ops:[
  {t:'DENSE_RANK() com filtro <= 3 — assim os dois empatados aparecem juntos e ainda sobra espaço para o terceiro valor distinto',
   ok:true,
   fb:'Exato. Com DENSE_RANK, os dois de R$ 8.000 ficam ambos na posição 2 e o próximo valor distinto é 3 — então você entrega quatro pessoas, mas três faixas salariais, que é o que foi pedido.'},
  {t:'ROW_NUMBER() com filtro <= 3',
   fb:'Isso devolve exatamente três pessoas e corta arbitrariamente um dos empatados — dois funcionários com o mesmo salário, um dentro e outro fora, sem critério defensável. Se o RH perguntar por que, não há resposta boa.'},
  {t:'RANK() com filtro <= 3',
   fb:'Chega perto, mas o RANK pula: os dois empatados ficam em 2 e o próximo valor vai para a posição 4 — que o filtro `<= 3` descarta. Você entregaria só duas faixas salariais em vez de três.'},
  {t:'Qualquer uma das três, já que o filtro é o mesmo',
   fb:'O filtro é idêntico, mas cada função produz uma numeração diferente diante do empate — e é justamente o empate que existe neste caso. A escolha muda quem aparece no resultado.'}
 ],
 reforco:'Antes de escolher, faça a pergunta do negócio em voz alta: **"três pessoas" ou "três valores"?** A primeira é ROW_NUMBER; a segunda é DENSE_RANK.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-4', ordem:4, titulo:'O segundo (ou N-ésimo) maior salário',
secoes:[
 {p:'Clássico de entrevista, e a resposta boa não é a mais curta — é a que continua correta com empates e quando o valor pedido não existe.'},
 {t:'Com window function (a forma que escala)', codigo:
`-- 2º maior salário DISTINTO da empresa
WITH ranqueado AS (
    SELECT salario,
           DENSE_RANK() OVER (ORDER BY salario DESC) AS posicao
    FROM funcionarios
)
SELECT DISTINCT salario
FROM ranqueado
WHERE posicao = 2;`,
  nota:'DENSE_RANK porque a pergunta é sobre o segundo **valor**. Se três pessoas empatam no topo, o segundo valor continua sendo o segundo — o que é o esperado.'},
 {t:'Por departamento, muda só a partição', codigo:
`WITH ranqueado AS (
    SELECT departamento, nome, salario,
           DENSE_RANK() OVER (PARTITION BY departamento
                              ORDER BY salario DESC) AS posicao
    FROM funcionarios
)
SELECT departamento, nome, salario
FROM ranqueado
WHERE posicao = 2;`},
 {t:'A versão sem window function', codigo:
`-- funciona, mas cuidado com o OFFSET
SELECT DISTINCT salario
FROM funcionarios
ORDER BY salario DESC
OFFSET 1 ROW FETCH NEXT 1 ROW ONLY;    -- pula 1, pega 1

-- versão com subquery correlacionada (lenta em tabela grande)
SELECT MAX(salario) FROM funcionarios
WHERE salario < (SELECT MAX(salario) FROM funcionarios);`,
  nota:'A subquery com MAX funciona para o segundo, mas não generaliza: para o quinto maior ela vira um encadeamento impraticável.'},
 {atencao:'O `DISTINCT` importa. Sem ele, se três pessoas ganham o maior salário, "pular a primeira linha" te devolve o mesmo valor de novo — e você responde errado achando que acertou.'}
],
caso:{t:'A pergunta na entrevista',
 p:'Pedem o segundo maior salário. Na tabela, dois funcionários ganham R$ 15.000 (o maior) e um ganha R$ 12.000. O candidato responde com `ORDER BY salario DESC LIMIT 1 OFFSET 1`.'},
q:{
 pergunta:'O que essa resposta devolve, e por quê?',
 ops:[
  {t:'R$ 15.000 — porque sem DISTINCT o OFFSET pula apenas uma das duas linhas empatadas',
   ok:true,
   fb:'Isso. O OFFSET opera sobre **linhas**, não sobre valores distintos. Ele pula a primeira linha de 15.000 e devolve a segunda linha, que também é 15.000. A resposta parece plausível e está errada.'},
  {t:'R$ 12.000 — o resultado correto',
   fb:'Só seria 12.000 se cada salário aparecesse uma única vez. O enunciado diz que dois funcionários ganham 15.000, e é justamente esse detalhe que a solução ignora.'},
  {t:'Erro, porque OFFSET exige ORDER BY explícito',
   fb:'O ORDER BY está presente na consulta, então não há erro de sintaxe. O problema é semântico: o resultado sai errado sem nenhum aviso.'},
  {t:'NULL, porque não existe segunda posição',
   fb:'Existem três linhas na tabela, então há segunda linha para retornar. A questão é qual — e ela carrega o mesmo valor da primeira.'}
 ],
 reforco:'Sempre pergunte se a busca é por **valor distinto** ou por **pessoa**. Para valor, `DENSE_RANK` ou `DISTINCT` antes do OFFSET. E prefira a window function: ela generaliza para o N-ésimo e para "por departamento" sem reescrever nada.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-5', ordem:5, titulo:'UNION e UNION ALL',
secoes:[
 {p:'Os dois empilham o resultado de duas consultas, uma embaixo da outra. A diferença é o que acontece com as linhas repetidas — e o preço disso.'},
 {t:'A diferença', codigo:
`SELECT cliente FROM vendas_2025      -- ACME, Beta
UNION
SELECT cliente FROM vendas_2026;     -- ACME, Gama
-- resultado: ACME, Beta, Gama       (3 linhas, sem repetição)

SELECT cliente FROM vendas_2025
UNION ALL
SELECT cliente FROM vendas_2026;
-- resultado: ACME, Beta, ACME, Gama (4 linhas, tudo)`,
  nota:'UNION remove duplicados; UNION ALL não remove nada.'},
 {t:'O custo escondido', p:'Para eliminar duplicados, o banco precisa **comparar todas as linhas entre si** — normalmente ordenando ou construindo uma tabela hash. Em milhões de linhas isso é caro em tempo e memória. O UNION ALL só concatena, sem trabalho extra.'},
 {t:'Regras que valem para os dois', passos:[
  'A quantidade de colunas precisa ser igual nas duas consultas.',
  'Os tipos precisam ser compatíveis, na mesma ordem.',
  'Os nomes das colunas vêm da primeira consulta.',
  'O `ORDER BY` vai no final, valendo para o resultado combinado.'
 ]},
 {dica:'Use `UNION ALL` por padrão. Só troque para `UNION` quando a duplicidade for realmente possível **e** indesejada — e, mesmo assim, avalie se não é melhor resolver a duplicidade na origem.'}
],
caso:{t:'Empilhando o histórico',
 p:'Você precisa juntar as vendas de três tabelas anuais (2024, 2025, 2026) para alimentar um dashboard. Cada tabela tem as mesmas colunas e cada pedido existe em apenas uma delas, porque são períodos distintos.'},
q:{
 pergunta:'Qual você usa, e por quê?',
 ops:[
  {t:'UNION ALL — não há possibilidade de duplicidade entre períodos distintos, então pagar pela deduplicação seria desperdício',
   ok:true,
   fb:'Exato, e o raciocínio é o que importa: você olhou para o **dado** antes de escolher o operador. Períodos mutuamente exclusivos não geram repetição, então a comparação linha a linha do UNION não encontraria nada e custaria caro à toa.'},
  {t:'UNION — é mais seguro, garante que nenhuma duplicata passe',
   fb:'É a escolha por precaução, e ela cobra caro: a deduplicação exige ordenação ou hash de todo o conjunto. Além disso, "mais seguro" é enganoso aqui — se aparecer duplicata entre anos, isso é um **defeito de dado** que você quer descobrir, não esconder.'},
  {t:'Tanto faz: o otimizador percebe que não há duplicatas e ignora a diferença',
   fb:'O otimizador não sabe de antemão que os períodos são exclusivos — essa é uma informação do negócio, não do esquema. Ele vai executar a deduplicação que você pediu.'},
  {t:'JOIN entre as três tabelas',
   fb:'JOIN combina colunas **lado a lado**, relacionando linhas por chave. Aqui você quer empilhar linhas, uma embaixo da outra, mantendo a mesma estrutura — que é o papel do UNION.'}
 ],
 reforco:'UNION ALL empilha e pronto. UNION empilha e deduplica, com custo de ordenação. Se você sabe que não há repetição, usar UNION é pagar por um trabalho que não produz efeito.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-6', ordem:6, titulo:'Os tipos de JOIN',
secoes:[
 {p:'JOIN combina tabelas **lado a lado**, relacionando linhas por uma condição. O tipo define o que acontece quando não existe correspondência.'},
 {t:'Os quatro principais', tabela:{cab:['Tipo','Retorna'],linhas:[
   ['INNER JOIN','Só o que existe nas duas tabelas'],
   ['LEFT JOIN','Tudo da esquerda; NULL onde não houver par à direita'],
   ['RIGHT JOIN','Tudo da direita; NULL à esquerda'],
   ['FULL OUTER JOIN','Tudo dos dois lados, com NULL onde faltar'],
   ['CROSS JOIN','Todas as combinações possíveis (produto cartesiano)']
 ]}},
 {t:'O padrão que mais se usa no dia a dia', codigo:
`-- clientes e seus pedidos, incluindo quem nunca comprou
SELECT c.nome, COUNT(p.id) AS pedidos
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.nome;

-- clientes que NUNCA compraram (anti-join)
SELECT c.nome
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.id IS NULL;`,
  nota:'O anti-join é o LEFT JOIN seguido de `IS NULL` na chave da direita: sobram exatamente as linhas que não encontraram par.'},
 {erro:'Filtro da tabela da direita dentro do `WHERE` transforma o LEFT JOIN em INNER, porque descarta as linhas com NULL. Se o filtro precisa preservar os sem-par, ele vai na cláusula `ON`.'},
 {t:'A armadilha do fan-out', p:'Se a tabela da direita tem **mais de uma linha por chave**, o join multiplica as linhas da esquerda — e qualquer soma depois disso vem inflada. Antes de confiar no número, compare `COUNT(*)` com `COUNT(DISTINCT chave)`.'}
],
caso:{t:'O relatório de clientes sem compra',
 p:'Você precisa listar clientes que não fizeram nenhum pedido em 2026. Um colega escreveu: `FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.data >= "2026-01-01" AND p.id IS NULL`.'},
q:{
 pergunta:'Quantas linhas essa query retorna, e por quê?',
 ops:[
  {t:'Zero — as duas condições do WHERE se contradizem: uma exige data preenchida, a outra exige a linha inexistente',
   ok:true,
   fb:'Exato. Se `p.id IS NULL`, então `p.data` também é NULL, e `NULL >= "2026-01-01"` nunca é verdadeiro. As duas condições jamais coexistem. A correção é mover o filtro de data para o `ON`, onde ele restringe o pareamento sem eliminar os sem-par.'},
  {t:'Os clientes sem pedido em 2026, como pretendido',
   fb:'A intenção estava certa, mas a execução não. Assim que `p.id IS NULL` é satisfeito, todas as outras colunas de `p` também são NULL — e o filtro de data as descarta.'},
  {t:'Todos os clientes, porque o LEFT JOIN preserva a esquerda',
   fb:'O LEFT JOIN preserva a esquerda no momento do join, mas o WHERE roda **depois** e pode descartar o que ele preservou. É essa sequência que causa o problema.'},
  {t:'Erro de sintaxe por misturar IS NULL com comparação de data',
   fb:'A sintaxe é válida e a query executa normalmente. Ela apenas devolve conjunto vazio — o pior tipo de defeito, porque não avisa.'}
 ],
 reforco:'Regra: filtro que **restringe o pareamento** vai no `ON`; filtro que **descarta o resultado** vai no `WHERE`. Em anti-join com condição de data, a data quase sempre pertence ao `ON`.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-7', ordem:7, titulo:'CTE ou subquery',
secoes:[
 {p:'As duas criam um resultado intermediário. A escolha é sobretudo de **legibilidade** — e legibilidade, em query que outra pessoa vai manter, é critério técnico.'},
 {t:'A mesma lógica, escrita das duas formas', codigo:
`-- subquery aninhada: lê-se de dentro para fora
SELECT loja, total
FROM (
    SELECT loja, SUM(valor) AS total
    FROM vendas
    WHERE data >= '2026-01-01'
    GROUP BY loja
) x
WHERE total > 100000;

-- CTE: lê-se de cima para baixo, em etapas nomeadas
WITH faturamento_2026 AS (
    SELECT loja, SUM(valor) AS total
    FROM vendas
    WHERE data >= '2026-01-01'
    GROUP BY loja
)
SELECT loja, total
FROM faturamento_2026
WHERE total > 100000;`,
  nota:'Com duas etapas a diferença é pequena. Com cinco, a subquery aninhada vira ilegível e a CTE continua linear.'},
 {t:'Quando cada uma é melhor', tabela:{cab:['Situação','Escolha'],linhas:[
   ['Lógica em várias etapas','CTE — cada etapa ganha um nome'],
   ['Reusar o mesmo resultado 2x na query','CTE — escreve uma vez'],
   ['Hierarquia (gestor do gestor)','CTE recursiva — só ela faz'],
   ['Filtro simples e curto','Subquery — não vale o cerimonial'],
   ['Teste de existência','`EXISTS` com subquery correlacionada']
 ]}},
 {atencao:'CTE **não** garante materialização nem melhora desempenho por si só. Em vários bancos ela é reescrita como subquery pelo otimizador. Use por clareza, não esperando ganho de performance.'},
 {dica:'Em revisão de código, CTE nomeada por etapa vale ouro: dá para conferir o resultado de cada bloco isoladamente, o que é impossível com subqueries aninhadas.'}
],
caso:{t:'A query de 80 linhas',
 p:'Você herdou uma query com quatro subqueries aninhadas, uma dentro da outra, sem nenhum comentário. O número que ela produz está divergindo e você precisa achar onde.'},
q:{
 pergunta:'Qual é a primeira coisa a fazer?',
 ops:[
  {t:'Reescrever em CTEs nomeadas por etapa, conferindo o resultado de cada bloco isoladamente até achar onde o número muda',
   ok:true,
   fb:'Isso. A reescrita não é cosmética: ela permite executar cada CTE separadamente e comparar contagens etapa por etapa. Você troca uma caixa-preta por quatro caixas inspecionáveis — e o defeito aparece.'},
  {t:'Executar a query inteira e comparar o total com a origem',
   fb:'Você já sabe que o total diverge — foi o que motivou a investigação. Comparar de novo confirma o sintoma sem localizar a causa.'},
  {t:'Reescrever a query do zero com a sua própria lógica',
   fb:'Você perderia as regras implícitas que estão embutidas ali, e algumas delas provavelmente estão certas. Além disso, se o número novo diferir, você não saberá se corrigiu um defeito ou introduziu outro.'},
  {t:'Adicionar índices para acelerar os testes',
   fb:'Isso ataca o tempo de execução, não a corretude. O problema declarado é número divergente, não lentidão.'}
 ],
 reforco:'CTE é ferramenta de diagnóstico, não só de estilo. Query que você não consegue conferir por partes é query em que você não consegue confiar.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-8', ordem:8, titulo:'Window functions',
secoes:[
 {p:'Window function calcula um valor **olhando para um conjunto de linhas relacionadas** — sem colapsar o resultado. É a diferença central para o GROUP BY: a agregação reduz 1.000 linhas a 10; a window function mantém as 1.000 e acrescenta uma coluna.'},
 {t:'A anatomia', codigo:
`SUM(valor) OVER (
    PARTITION BY regiao        -- o grupo (opcional)
    ORDER BY mes               -- a progressão (opcional)
    ROWS UNBOUNDED PRECEDING   -- o frame (opcional)
)`,
  nota:'O `OVER` é o que transforma uma função comum em window function. Sem PARTITION BY, a janela é a tabela inteira.'},
 {t:'As que resolvem quase tudo', tabela:{cab:['Função','Para quê'],linhas:[
   ['ROW_NUMBER()','Numerar; pegar o top 1 por grupo'],
   ['RANK() / DENSE_RANK()','Colocação com empate'],
   ['LAG() / LEAD()','Comparar com a linha anterior ou seguinte'],
   ['SUM() OVER','Acumulado ou total do grupo na mesma linha'],
   ['AVG() OVER','Média móvel'],
   ['FIRST_VALUE() / LAST_VALUE()','Primeiro ou último do grupo']
 ]}},
 {t:'Exemplo do dia a dia', codigo:
`SELECT mes, regiao, valor,
       LAG(valor) OVER (PARTITION BY regiao ORDER BY mes)        AS mes_anterior,
       valor - LAG(valor) OVER (PARTITION BY regiao ORDER BY mes) AS variacao,
       SUM(valor) OVER (PARTITION BY regiao)                      AS total_regiao,
       ROUND(100.0 * valor / SUM(valor) OVER (PARTITION BY regiao), 1) AS pct_regiao
FROM vendas_mes;`,
  nota:'Repare na última coluna: o percentual sobre o total da região, sem subquery e sem join. É o caso em que a window function economiza mais trabalho.'},
 {atencao:'Window function é calculada **depois** do WHERE e do GROUP BY, e por isso não pode ser usada no WHERE. Para filtrar por ela, envolva em CTE ou subquery.'}
],
caso:{t:'O percentual sobre o total',
 p:'Você precisa mostrar, na mesma linha de cada produto, o faturamento dele e quanto isso representa do total da categoria. A tabela tem 500 mil linhas.'},
q:{
 pergunta:'Qual abordagem é a mais direta?',
 ops:[
  {t:'`SUM(valor) OVER (PARTITION BY categoria)` na mesma consulta — a janela devolve o total da categoria em cada linha, sem join',
   ok:true,
   fb:'Exato. Esse é o caso de uso que mais economiza esforço: sem a window function você precisaria de uma subquery agregada e um join de volta. A janela resolve em uma passagem, na mesma linha.'},
  {t:'Um GROUP BY por categoria e depois um JOIN de volta com a tabela original',
   fb:'Funciona e é o que se fazia antes das window functions — mas exige uma varredura extra e um join, além de mais código para manter. É a solução correta pelo caminho mais longo.'},
  {t:'Uma subquery correlacionada calculando o total dentro do SELECT',
   fb:'Devolve o resultado certo, mas a subquery é reavaliada para cada linha. Com 500 mil linhas, isso costuma ser ordens de magnitude mais lento.'},
  {t:'Calcular o total no Power BI, depois da extração',
   fb:'Empurra para a camada de BI um cálculo que o banco faz melhor e mais perto do dado. Também aumenta o volume trafegado e espalha a regra em dois lugares.'}
 ],
 reforco:'A frase que resume: **GROUP BY colapsa linhas; window function acrescenta coluna.** Se a pergunta é "quanto isso representa do total", quase sempre é window function.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-9', ordem:9, titulo:'DELETE, TRUNCATE e DROP',
secoes:[
 {p:'Os três removem dados, em níveis muito diferentes de destruição. Confundir custa caro — e um deles não tem volta.'},
 {t:'A comparação', tabela:{cab:['','DELETE','TRUNCATE','DROP'],linhas:[
   ['O que remove','Linhas escolhidas','Todas as linhas','A tabela inteira'],
   ['Aceita WHERE','Sim','Não','Não'],
   ['A estrutura sobrevive','Sim','Sim','Não'],
   ['Tipo de comando','DML','DDL','DDL'],
   ['Rollback em transação','Sim','Depende do banco','Geralmente não'],
   ['Dispara trigger','Sim','Não','Não'],
   ['Velocidade','Lento (linha a linha)','Rápido','Rápido'],
   ['Reseta identity/sequence','Não','Geralmente sim','—']
 ]}},
 {t:'Na prática', codigo:
`DELETE FROM vendas WHERE data < '2020-01-01';  -- remove parte
TRUNCATE TABLE staging_vendas;                  -- esvazia tudo, rápido
DROP TABLE staging_vendas;                      -- a tabela deixa de existir`},
 {erro:'`DELETE` sem `WHERE` apaga a tabela inteira, linha por linha — devagar e gerando log gigante. Se a intenção era esvaziar, o comando é TRUNCATE.'},
 {dica:'Antes de qualquer DELETE em produção: rode a mesma condição como `SELECT COUNT(*)` primeiro. O número que voltar é exatamente quantas linhas você está prestes a remover.'}
],
caso:{t:'Limpando a staging antes da carga',
 p:'Seu pipeline diário precisa esvaziar completamente a tabela `staging_vendas` (12 milhões de linhas) antes de recarregar. Hoje ele usa `DELETE FROM staging_vendas`, e essa etapa leva 8 minutos.'},
q:{
 pergunta:'O que você muda, e o que precisa verificar antes?',
 ops:[
  {t:'Trocar por TRUNCATE, verificando antes se não há trigger necessária nem chave estrangeira apontando para a tabela',
   ok:true,
   fb:'Isso, e a verificação é o ponto que separa a resposta boa da apressada. TRUNCATE é muito mais rápido porque desaloca páginas em vez de registrar cada linha — mas ele não dispara trigger e é bloqueado por FK referenciando a tabela. Confirmado isso, a troca é segura e transforma 8 minutos em segundos.'},
  {t:'Trocar por DROP e recriar a tabela a cada carga',
   fb:'Funciona, mas você perde índices, permissões e constraints a cada execução — e precisa recriá-los. É mais frágil e mais lento no total do que simplesmente esvaziar.'},
  {t:'Manter o DELETE e adicionar índice para acelerar',
   fb:'Índice acelera a **busca** das linhas a remover, e aqui não há busca: são todas. O custo está no registro linha a linha em log de transação, que o índice não reduz — pelo contrário, cada índice torna o DELETE mais caro.'},
  {t:'Fazer DELETE em lotes de 100 mil linhas',
   fb:'É uma técnica válida quando você **precisa** de DELETE (com WHERE, em produção, para não travar a tabela). Para esvaziar tudo, é contornar a limitação em vez de usar o comando certo.'}
 ],
 reforco:'Esvaziar tudo → TRUNCATE. Remover parte → DELETE com WHERE (e confira com SELECT antes). Eliminar a tabela → DROP. E em staging, considere ainda a escrita por partição com sobrescrita, que torna o reprocessamento seguro.'
}});

ESTUDO.add('ess-sql', {
id:'ess-sql-10', ordem:10, titulo:'Encontrar e remover duplicados',
secoes:[
 {p:'Antes de remover, defina o que é duplicado. Linha **inteiramente** idêntica é raro; o comum é a mesma **chave de negócio** aparecendo mais de uma vez com alguma coluna diferente (data de carga, id técnico).'},
 {t:'Passo 1 — diagnosticar', codigo:
`-- existe duplicidade?
SELECT COUNT(*) AS linhas,
       COUNT(DISTINCT pedido_id) AS chaves_unicas
FROM pedidos;

-- quais chaves se repetem, e quantas vezes
SELECT pedido_id, COUNT(*) AS vezes
FROM pedidos
GROUP BY pedido_id
HAVING COUNT(*) > 1
ORDER BY vezes DESC;`,
  nota:'A diferença entre as duas contagens é exatamente o excedente. Esse número é o que você reporta antes de mexer em qualquer coisa.'},
 {t:'Passo 2 — decidir qual linha fica', p:'Essa é uma decisão de **negócio**, não técnica: a mais recente? a primeira carregada? a que tem mais campos preenchidos? Sem esse critério, qualquer remoção é arbitrária.'},
 {t:'Passo 3 — remover de forma determinística', codigo:
`-- mantém a linha mais recente de cada pedido
WITH numerado AS (
    SELECT ctid,                      -- Postgres; use rowid/ID no seu banco
           ROW_NUMBER() OVER (PARTITION BY pedido_id
                              ORDER BY carregado_em DESC) AS rn
    FROM pedidos
)
DELETE FROM pedidos
WHERE ctid IN (SELECT ctid FROM numerado WHERE rn > 1);`,
  nota:'O `ORDER BY` dentro da janela é o que torna a operação determinística: rodar duas vezes produz o mesmo resultado.'},
 {atencao:'`SELECT DISTINCT` só elimina linhas **totalmente** idênticas. Se houver um id técnico ou timestamp de carga diferente, a duplicata sobrevive ao DISTINCT — e você conclui, erradamente, que não havia problema.'},
 {dica:'Depois de limpar, crie a constraint que impede a volta: `UNIQUE (pedido_id)`. Limpeza sem prevenção é faxina que se repete todo mês.'}
],
caso:{t:'A carga que rodou duas vezes',
 p:'Uma falha no agendador fez a carga executar duas vezes. A tabela tem 800 mil linhas e 600 mil pedidos distintos. Cada linha tem um `carregado_em` diferente entre as duas execuções.'},
q:{
 pergunta:'Qual abordagem resolve corretamente?',
 ops:[
  {t:'Numerar por pedido_id ordenando por carregado_em e remover as linhas com rn > 1, depois criar constraint de unicidade',
   ok:true,
   fb:'Exato, e a constraint no final é o que fecha o ciclo. A numeração torna a escolha explícita e reproduzível — você sabe qual versão ficou e por quê. Sem a constraint, o próximo erro do agendador recria o problema.'},
  {t:'`SELECT DISTINCT *` para uma nova tabela e substituir a original',
   fb:'Não funcionaria neste caso: o `carregado_em` difere entre as duas execuções, então as linhas não são idênticas e o DISTINCT preserva as duas. É a armadilha exata deste cenário.'},
  {t:'Apagar tudo e recarregar do zero',
   fb:'É uma opção defensável se você tiver certeza de que a origem está íntegra e o tempo permitir. Mas é a solução mais cara, e não deixa evidência de quantas linhas eram duplicadas — informação que alguém vai pedir.'},
  {t:'`DELETE FROM pedidos WHERE carregado_em = (segunda execução)`',
   fb:'Parece direto e é arriscado: se a segunda execução também trouxe pedidos que a primeira não tinha (por chegada tardia), você apagaria dado legítimo. A remoção deve ser guiada pela **chave duplicada**, não pelo horário.'}
 ],
 reforco:'Roteiro: (1) meça a duplicidade e reporte o número; (2) defina com o negócio qual linha fica; (3) remova de forma determinística com ROW_NUMBER; (4) crie a constraint que impede a recorrência.'
}});
