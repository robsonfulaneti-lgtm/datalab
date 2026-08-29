/* ═══════════════════════════════════════════════════════════
   DataLab OS · LER CÓDIGO
   "O que este trecho retorna?" — treina execução mental.
   O retorno mostra a execução passo a passo, não só a resposta.
   ═══════════════════════════════════════════════════════════ */

/* ───────────────────────── SQL ───────────────────────── */
LEITURA.add({
id:'lc-sql-1', ling:'sql', nivel:1, titulo:'LEFT JOIN com filtro no WHERE',
contexto:
`clientes                  pedidos
id | nome                 id | cliente_id | status
1  | ACME                 10 | 1          | pago
2  | Beta                 11 | 1          | pendente
3  | Gama                 12 | 2          | pendente`,
codigo:
`SELECT c.nome, COUNT(p.id) AS qtd
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status = 'pago'
GROUP BY c.nome;`,
pergunta:'Quantas linhas essa query retorna?',
ops:[
 {t:'1 linha: ACME com 1', ok:true,
  fb:'Isso. O filtro `p.status = "pago"` está no WHERE, que roda **depois** do join. Todas as linhas com p.status NULL (Gama) ou diferente de "pago" (Beta) são descartadas. Sobra só ACME.'},
 {t:'3 linhas: ACME 1, Beta 0, Gama 0',
  fb:'Esse seria o resultado se o filtro estivesse na cláusula `ON`. No `WHERE`, ele elimina as linhas antes do GROUP BY — e Gama, que veio com NULL do LEFT JOIN, não sobrevive à comparação com "pago" (NULL não é igual a nada).'},
 {t:'2 linhas: ACME 1, Beta 1',
  fb:'Beta só tem pedido com status "pendente", então ela também é descartada pelo WHERE. Repare que o filtro é aplicado a cada linha resultante do join, não ao cliente.'},
 {t:'0 linhas — o LEFT JOIN com WHERE gera erro',
  fb:'Não há erro de sintaxe; a query roda normalmente. O problema é semântico: ela devolve menos do que o autor esperava, silenciosamente. É exatamente por isso que essa armadilha é perigosa.'}
],
execucao:[
 'O LEFT JOIN produz 4 linhas: ACME+10, ACME+11, Beta+12, Gama+NULL.',
 'O WHERE testa `p.status = "pago"` em cada uma delas.',
 'ACME+11 (pendente) sai. Beta+12 (pendente) sai. Gama+NULL sai, porque NULL não é igual a nada.',
 'Sobra ACME+10. O GROUP BY agrupa e conta: ACME com 1.'
],
licao:'Filtro da tabela da direita dentro do WHERE transforma o LEFT JOIN em INNER. Para preservar os clientes sem pedido pago, o filtro tem de ir na cláusula ON.'
});

LEITURA.add({
id:'lc-sql-2', ling:'sql', nivel:2, titulo:'COUNT com coluna vs asterisco',
contexto:
`vendas
id | vendedor | comissao
1  | Ana      | 100
2  | Ana      | NULL
3  | Bruno    | NULL
4  | Bruno    | 250`,
codigo:
`SELECT vendedor,
       COUNT(*)         AS a,
       COUNT(comissao)  AS b,
       AVG(comissao)    AS c
FROM vendas
GROUP BY vendedor;`,
pergunta:'Para a linha da Ana, quais são os valores de a, b e c?',
ops:[
 {t:'a=2, b=1, c=100', ok:true,
  fb:'Correto. `COUNT(*)` conta linhas (2). `COUNT(comissao)` ignora NULL (1). E `AVG` também ignora NULL: soma 100 e divide por 1, não por 2.'},
 {t:'a=2, b=2, c=50',
  fb:'Esse resultado assumiria que NULL conta como zero. Não conta: funções de agregação **ignoram** NULL em vez de tratá-lo como 0. Por isso a média é 100, e não 50.'},
 {t:'a=2, b=1, c=50',
  fb:'Você acertou o COUNT, mas escorregou na média. O `AVG` divide pela quantidade de valores **não nulos** — que é 1. Se quisesse dividir por 2, precisaria de `SUM(comissao)/COUNT(*)` ou de um `COALESCE(comissao, 0)`.'},
 {t:'a=2, b=2, c=100',
  fb:'`COUNT(comissao)` não conta a linha com NULL. Essa diferença entre `COUNT(*)` e `COUNT(coluna)` é o teste de completude mais rápido que existe: a diferença entre os dois é exatamente a quantidade de nulos.'}
],
execucao:[
 'Grupo da Ana: duas linhas (id 1 com 100, id 2 com NULL).',
 'COUNT(*) conta as linhas do grupo, independentemente de conteúdo: 2.',
 'COUNT(comissao) conta apenas valores não nulos: 1.',
 'AVG(comissao) = soma dos não nulos (100) dividida pela contagem de não nulos (1) = 100.'
],
licao:'Agregações ignoram NULL. Se o negócio espera que ausência valha zero, isso precisa ser explícito com COALESCE — nunca fica implícito.'
});

LEITURA.add({
id:'lc-sql-3', ling:'sql', nivel:2, titulo:'Window function com acumulado',
contexto:
`vendas_mes
mes | regiao | valor
1   | Sul    | 100
2   | Sul    | 150
1   | Norte  | 200
2   | Norte  | 50`,
codigo:
`SELECT mes, regiao, valor,
       SUM(valor) OVER (PARTITION BY regiao ORDER BY mes) AS acum
FROM vendas_mes
ORDER BY regiao, mes;`,
pergunta:'Qual é o valor de `acum` na linha de Sul, mês 2?',
ops:[
 {t:'250 — soma de 100 (mês 1) e 150 (mês 2), apenas dentro do Sul', ok:true,
  fb:'Exato. O PARTITION BY isola cada região e o ORDER BY define a progressão. O acumulado do mês 2 soma o mês 1 mais o próprio mês, sem misturar com o Norte.'},
 {t:'500 — soma de todas as vendas de todos os meses e regiões',
  fb:'Isso aconteceria sem o `PARTITION BY` e sem o `ORDER BY`. O PARTITION restringe o cálculo à região; o ORDER BY faz o acumulado crescer mês a mês em vez de somar tudo de uma vez.'},
 {t:'150 — só o valor do próprio mês',
  fb:'Esse é o valor da coluna `valor`, não do acumulado. Quando existe `ORDER BY` na janela, o comportamento padrão é acumular do início da partição até a linha atual.'},
 {t:'350 — soma do Sul mês 2 com o Norte mês 2',
  fb:'A soma nunca atravessa a partição. O `PARTITION BY regiao` cria compartimentos independentes: o cálculo do Sul nunca enxerga linhas do Norte.'}
],
execucao:[
 'PARTITION BY regiao separa duas janelas: uma do Sul, outra do Norte.',
 'Dentro do Sul, ORDER BY mes ordena: mês 1 (100), mês 2 (150).',
 'Com ORDER BY presente, o frame padrão acumula do início da partição até a linha atual.',
 'Linha do mês 2: 100 + 150 = 250.'
],
licao:'PARTITION BY define o grupo; ORDER BY dentro da janela liga o modo acumulado. Sem ORDER BY, a mesma função devolveria o total da partição em todas as linhas.'
});

LEITURA.add({
id:'lc-sql-4', ling:'sql', nivel:3, titulo:'NOT IN com valor nulo',
contexto:
`clientes            bloqueios
id                  cliente_id
1                   1
2                   NULL
3`,
codigo:
`SELECT id
FROM clientes
WHERE id NOT IN (SELECT cliente_id FROM bloqueios);`,
pergunta:'Quais clientes essa query retorna?',
ops:[
 {t:'Nenhum — o resultado vem vazio', ok:true,
  fb:'Isso, e é a armadilha mais silenciosa do SQL. A subquery devolve (1, NULL). Comparar `id NOT IN (1, NULL)` vira `id <> 1 AND id <> NULL`, e `id <> NULL` nunca é verdadeiro — é UNKNOWN. Com um AND, o resultado nunca é verdadeiro para ninguém.'},
 {t:'Clientes 2 e 3',
  fb:'Essa é a resposta que todo mundo espera — e é justamente por isso que o bug passa. O NULL na subquery contamina toda a comparação. Se a coluna `cliente_id` fosse NOT NULL, sua resposta estaria certa.'},
 {t:'Cliente 1',
  fb:'Esse seria o resultado de `IN` em vez de `NOT IN`. Mas repare que, mesmo invertendo o operador, o comportamento com NULL continua sendo a questão central.'},
 {t:'Erro de sintaxe',
  fb:'A query é válida e executa sem reclamar. É por isso que ela é perigosa: devolve conjunto vazio em silêncio, e alguém conclui que "não há clientes desbloqueados".'}
],
execucao:[
 'A subquery retorna dois valores: 1 e NULL.',
 'NOT IN expande para: id <> 1 AND id <> NULL.',
 'Qualquer comparação com NULL resulta em UNKNOWN, nunca em TRUE.',
 'TRUE AND UNKNOWN = UNKNOWN. Nenhuma linha satisfaz o WHERE.',
 'Resultado: conjunto vazio.'
],
licao:'Use `NOT EXISTS` no lugar de `NOT IN` sempre que a coluna da subquery aceitar NULL. É seguro e costuma gerar um plano melhor.'
});

/* ───────────────────────── DAX / POWER BI ───────────────────────── */
LEITURA.add({
id:'lc-dax-1', ling:'dax', nivel:2, titulo:'CALCULATE sobrescrevendo o filtro',
contexto:
`A página do relatório está com um slicer aplicado: Categoria = "Alimentos".
Receita total de Alimentos: R$ 100.000
Receita total de Bebidas:   R$ 40.000`,
codigo:
`Medida =
CALCULATE(
    SUM( Vendas[Valor] ),
    Produto[Categoria] = "Bebidas"
)`,
pergunta:'Com o slicer em "Alimentos", quanto esse cartão exibe?',
ops:[
 {t:'R$ 40.000 — a receita de Bebidas', ok:true,
  fb:'Isso. O CALCULATE **substitui** o filtro da mesma coluna. O slicer filtrava Categoria; o argumento do CALCULATE também filtra Categoria, então ele vence e devolve Bebidas.'},
 {t:'R$ 0 — os dois filtros se cancelam',
  fb:'Esse seria o resultado se o comportamento fosse de interseção — que é o que acontece se você envolver o filtro em `KEEPFILTERS`. Sem ele, o padrão é substituição, não interseção.'},
 {t:'R$ 100.000 — o slicer da página tem prioridade',
  fb:'É a intuição natural e está invertida. O filtro do CALCULATE é aplicado depois e sobrescreve o contexto externo para aquela coluna. É por isso que usuários reclamam que "o cartão ignora o slicer".'},
 {t:'R$ 140.000 — soma das duas categorias',
  fb:'Isso exigiria remover o filtro de categoria, algo como `REMOVEFILTERS(Produto[Categoria])`. O argumento do CALCULATE aqui restringe a Bebidas, não amplia.'}
],
execucao:[
 'O contexto externo chega com Categoria = "Alimentos".',
 'O CALCULATE avalia seus argumentos de filtro no contexto externo.',
 'O filtro novo (Bebidas) substitui o filtro existente na mesma coluna.',
 'A expressão SUM é avaliada no contexto já modificado: só Bebidas.'
],
licao:'CALCULATE sobrescreve filtros da mesma coluna. Para interseccionar com o que o usuário selecionou, use `KEEPFILTERS(...)`.'
});

LEITURA.add({
id:'lc-dax-2', ling:'dax', nivel:2, titulo:'O total que não bate',
contexto:
`Tabela exibida por Produto:
Produto A: 2 pedidos, receita 100
Produto B: 3 pedidos, receita 300
Total geral: 5 pedidos, receita 400`,
codigo:
`Ticket = AVERAGE( Vendas[Valor] )

-- Vendas[Valor] por linha:
-- A: 50, 50
-- B: 100, 100, 100`,
pergunta:'O que aparece na linha de TOTAL da coluna Ticket?',
ops:[
 {t:'80 — a média de todas as 5 linhas da fato', ok:true,
  fb:'Isso. Na linha de total não existe filtro de produto, então a medida é recalculada sobre todas as 5 linhas: (50+50+100+100+100)/5 = 80. Não é a média das médias (que daria 75).'},
 {t:'75 — a média entre 50 e 100',
  fb:'Essa é a "média das médias", que é o que o olho espera ver somando a coluna acima. A medida não funciona assim: ela é reavaliada do zero em cada célula, inclusive no total.'},
 {t:'400 — a soma da receita',
  fb:'Isso seria `SUM`. A função aqui é `AVERAGE`, que divide pela contagem de linhas do contexto atual.'},
 {t:'O total fica em branco porque a média não é agregável',
  fb:'O Power BI calcula normalmente — não há erro. O problema é justamente esse: ele devolve um número correto pela definição da medida, mas diferente do que o usuário interpreta ao olhar a coluna.'}
],
execucao:[
 'Na linha do Produto A, o contexto filtra A: média de (50, 50) = 50.',
 'Na linha do Produto B: média de (100, 100, 100) = 100.',
 'Na linha de total, o contexto de produto não existe.',
 'A medida recalcula sobre as 5 linhas: 400/5 = 80.'
],
licao:'Medida é reavaliada em cada célula, inclusive no total. Se o negócio quer receita ÷ pedidos, escreva `DIVIDE([Receita], [Pedidos])` — assim o total tem significado.'
});

LEITURA.add({
id:'lc-dax-3', ling:'dax', nivel:3, titulo:'ALL() no denominador',
contexto:
`Slicer aplicado: Ano = 2026
Receita de 2026: R$ 500.000
Receita histórica (todos os anos): R$ 3.000.000
Receita de 2026 do produto selecionado: R$ 50.000`,
codigo:
`% do Total =
DIVIDE(
    [Receita],
    CALCULATE( [Receita], ALL() )
)`,
pergunta:'Para o produto selecionado, qual percentual essa medida devolve?',
ops:[
 {t:'Cerca de 1,7% — 50.000 dividido por 3.000.000, porque ALL() limpou também o filtro de ano', ok:true,
  fb:'Exato. `ALL()` sem argumento remove **todos** os filtros do modelo, inclusive o de ano. O denominador vira o histórico inteiro, e o percentual fica minúsculo e sem sentido para a análise.'},
 {t:'10% — 50.000 dividido por 500.000',
  fb:'Esse é o resultado desejado, e ele exigiria `REMOVEFILTERS(Produto)` no denominador — limpando só a tabela de produto e preservando o ano. Com `ALL()` vazio, o ano também vai embora.'},
 {t:'100% — numerador e denominador são iguais',
  fb:'Só seriam iguais se o `ALL()` não removesse nada. Ele remove tudo, então o denominador cresce muito em relação ao numerador.'},
 {t:'Erro de divisão',
  fb:'`DIVIDE` não gera erro — foi para isso que ele existe. Se o denominador fosse zero, devolveria vazio. Aqui o denominador é grande, o problema é ele ser o **conjunto errado**.'}
],
execucao:[
 'O numerador [Receita] respeita o contexto: ano 2026 e produto selecionado = 50.000.',
 'CALCULATE([Receita], ALL()) descarta todos os filtros do modelo.',
 'O denominador vira a receita histórica completa: 3.000.000.',
 '50.000 / 3.000.000 = 1,67%.'
],
licao:'`ALL()` vazio limpa o modelo inteiro. Para percentual sobre o total de uma dimensão preservando o período, use `REMOVEFILTERS(Tabela)`.'
});

/* ───────────────────────── GIT ───────────────────────── */
LEITURA.add({
id:'lc-git-1', ling:'git', nivel:1, titulo:'reset --soft',
contexto:
`Você fez 1 commit local que ainda não foi enviado (sem push).
O commit contém dois arquivos: consulta.sql e config.env (este não deveria estar lá).`,
codigo:
`git reset --soft HEAD~1`,
pergunta:'O que acontece com os seus arquivos?',
ops:[
 {t:'O commit é desfeito, mas as alterações dos dois arquivos continuam preparadas (staged), prontas para um novo commit', ok:true,
  fb:'Isso. O `--soft` volta apenas o ponteiro do histórico: desfaz o commit e mantém tudo no stage. É exatamente o que você quer para remover o config.env e refazer o commit sem perder trabalho.'},
 {t:'O commit é desfeito e as alterações dos arquivos são apagadas',
  fb:'Isso é o `--hard`, que descarta as mudanças no diretório de trabalho — e não tem desfazer fácil. A diferença entre `--soft` e `--hard` é a mais importante do comando; trocar uma pela outra custa trabalho perdido.'},
 {t:'O commit continua no histórico e é criado um commit de reversão',
  fb:'Esse é o comportamento do `git revert`, que é o correto para branch **compartilhada**. O `reset` reescreve o histórico local, o que só é seguro antes do push.'},
 {t:'Os arquivos voltam ao estado do repositório remoto',
  fb:'`HEAD~1` refere-se ao commit anterior no seu histórico local, não ao remoto. O reset opera sobre o histórico local.'}
],
execucao:[
 '`HEAD~1` aponta para o commit anterior ao atual.',
 '`--soft` move o ponteiro do branch para lá, sem tocar no stage nem no diretório de trabalho.',
 'O commit deixa de existir, e as mudanças que estavam nele voltam a ficar preparadas.',
 'Agora dá para tirar o config.env do stage e commitar só o que interessa.'
],
licao:'`--soft` mantém no stage · `--mixed` (padrão) tira do stage mas mantém os arquivos · `--hard` descarta tudo. E antes de qualquer uma: se havia credencial no arquivo, troque a credencial.'
});

LEITURA.add({
id:'lc-git-2', ling:'git', nivel:2, titulo:'checkout de arquivo',
contexto:
`Você editou tres_arquivos.sql nas últimas duas horas e ainda não commitou nada.`,
codigo:
`git checkout -- tres_arquivos.sql`,
pergunta:'O que esse comando faz?',
ops:[
 {t:'Descarta todas as alterações não commitadas daquele arquivo, voltando-o ao último commit — sem possibilidade de desfazer', ok:true,
  fb:'Isso, e é o comando mais perigoso do uso diário justamente por ser silencioso: não pede confirmação e não há reflog para trabalho que nunca foi commitado. Duas horas de edição somem.'},
 {t:'Troca para uma branch chamada tres_arquivos.sql',
  fb:'O `--` é justamente o separador que diz ao Git: "o que vem depois é caminho de arquivo, não nome de branch". Sem ele, o Git tentaria interpretar como branch.'},
 {t:'Adiciona o arquivo ao stage',
  fb:'Isso é `git add`. O `checkout --` faz o contrário: joga fora as modificações locais.'},
 {t:'Mostra as diferenças do arquivo',
  fb:'Isso é `git diff`. E vale o hábito: rode `git diff` **antes** de descartar qualquer coisa, para ver o que você está prestes a perder.'}
],
execucao:[
 'O `--` separa opções de caminhos de arquivo.',
 'O Git busca a versão do arquivo no último commit (HEAD).',
 'Sobrescreve o arquivo no seu diretório de trabalho com essa versão.',
 'As alterações não commitadas são perdidas, sem backup.'
],
licao:'Em Git moderno o equivalente mais explícito é `git restore arquivo`. Se estiver na dúvida, prefira `git stash`: guarda o trabalho em vez de destruí-lo.'
});

LEITURA.add({
id:'lc-git-3', ling:'git', nivel:2, titulo:'fetch não é pull',
contexto:
`Você está na branch feature/churn com alterações não commitadas.
O colega enviou 3 commits novos para a main.`,
codigo:
`git fetch origin`,
pergunta:'O que muda nos seus arquivos depois desse comando?',
ops:[
 {t:'Nada — ele só baixa as referências do remoto; seus arquivos e sua branch continuam intactos', ok:true,
  fb:'Isso. O `fetch` é a operação segura: ele atualiza o que o Git sabe sobre o remoto (origin/main passa a apontar para os commits novos), mas não integra nada no seu trabalho. Você pode inspecionar antes de decidir.'},
 {t:'Os 3 commits são integrados na sua branch automaticamente',
  fb:'Isso é o `pull`, que é `fetch` + `merge` (ou rebase). É essa integração automática que pode surpreender no meio de um trabalho com arquivos modificados.'},
 {t:'Sua branch é substituída pela main',
  fb:'Nenhum comando do Git faz isso sozinho. O fetch nem toca na sua branch de trabalho.'},
 {t:'Suas alterações não commitadas são perdidas',
  fb:'O fetch não mexe no diretório de trabalho, então não há risco. Esse é justamente o motivo de ele ser recomendado quando você está no meio de algo.'}
],
execucao:[
 'O Git conecta no remoto e baixa commits e referências novas.',
 'Atualiza os ponteiros remotos locais (origin/main).',
 'Não altera sua branch atual, seu stage nem seus arquivos.',
 'Para ver o que chegou: `git log HEAD..origin/main`.'
],
licao:'`fetch` = olhar sem mexer. `pull` = olhar e já integrar. No meio de um trabalho, prefira fetch, inspecione e integre quando estiver pronto.'
});

/* ───────────────────────── PYTHON ───────────────────────── */
LEITURA.add({
id:'lc-py-1', ling:'python', nivel:2, titulo:'merge que multiplica linhas',
contexto:
`vendas (3 linhas)          vendedores (3 linhas)
pedido | vend_id            vend_id | nome
1      | 10                 10      | Ana
2      | 10                 10      | Ana Paula   <- duplicado!
3      | 20                 20      | Bruno`,
codigo:
`res = vendas.merge(vendedores, on="vend_id", how="left")
print(len(res), res["pedido"].nunique())`,
pergunta:'O que é impresso?',
ops:[
 {t:'5 3', ok:true,
  fb:'Isso. O vend_id 10 aparece duas vezes na tabela de vendedores, então cada uma das 2 vendas daquele vendedor vira 2 linhas: 2×2 + 1 = 5. Mas continuam sendo apenas 3 pedidos distintos.'},
 {t:'3 3',
  fb:'Seria o resultado se a tabela da direita tivesse chave única. Com duplicata do lado direito, o `left` merge não limita a uma linha por chave — ele produz o produto das combinações.'},
 {t:'6 3',
  fb:'6 sairia se todos os três pedidos batessem com duas linhas cada. O pedido 3 (vend_id 20) tem apenas uma correspondência, então são 2+2+1 = 5.'},
 {t:'Erro: chave duplicada no merge',
  fb:'O pandas não reclama por padrão — e é justamente aí que o número infla sem ninguém perceber. Para transformar isso em erro, use `validate="many_to_one"`.'}
],
execucao:[
 'O merge percorre cada linha de vendas e busca correspondências em vendedores.',
 'Pedido 1 (vend_id 10) encontra 2 linhas → gera 2 linhas.',
 'Pedido 2 (vend_id 10) encontra 2 linhas → gera 2 linhas.',
 'Pedido 3 (vend_id 20) encontra 1 linha → gera 1 linha.',
 'Total: 5 linhas, mas apenas 3 pedidos distintos.'
],
licao:'Sempre passe `validate="many_to_one"` quando esperar uma correspondência única. O pandas falha explicitamente em vez de inflar seus números em silêncio.'
});

LEITURA.add({
id:'lc-py-2', ling:'python', nivel:1, titulo:'Leitura de CSV e tipo inferido',
contexto:
`clientes.csv
cpf,nome
00123456789,Ana
00987654321,Bruno`,
codigo:
`df = pd.read_csv("clientes.csv")
print(df["cpf"][0])`,
pergunta:'O que é impresso?',
ops:[
 {t:'123456789 — os zeros à esquerda desaparecem', ok:true,
  fb:'Isso. O pandas infere a coluna como número inteiro, e zero à esquerda não existe em número. A informação se perde na leitura, não depois.'},
 {t:'00123456789 — o valor original',
  fb:'Só sairia assim se o tipo fosse declarado como texto: `dtype={"cpf": str}`. Sem isso, a inferência transforma em int e os zeros somem.'},
 {t:'Erro: CPF não é um número válido',
  fb:'Do ponto de vista do pandas, é um número perfeitamente válido. Não há erro — e é essa ausência de erro que faz o problema passar para produção.'},
 {t:'NaN, porque o valor começa com zero',
  fb:'Zero à esquerda não impede a conversão; ele é apenas descartado. O valor vira 123456789.'}
],
execucao:[
 'O read_csv analisa uma amostra da coluna para inferir o tipo.',
 'Todos os valores parecem numéricos, então ele escolhe int64.',
 'Ao converter "00123456789" para inteiro, os zeros à esquerda são descartados.',
 'O valor armazenado passa a ser 123456789.'
],
licao:'Declare `dtype=str` para CPF, CNPJ, CEP e códigos de produto **na leitura**. Depois de inferido como número, a informação já se perdeu.'
});

/* ───────────────────────── SALESFORCE ───────────────────────── */
LEITURA.add({
id:'lc-sf-1', ling:'salesforce', nivel:2, titulo:'Fórmula de Validation Rule',
contexto:
`Registro sendo salvo:
Amount = 150000
Aprovador__c = ""   (campo de texto vazio)`,
codigo:
`AND(
    Amount > 100000,
    ISNULL( Aprovador__c )
)`,
pergunta:'O salvamento é bloqueado?',
ops:[
 {t:'Não — a regra não dispara, porque ISNULL não funciona com campo de texto vazio', ok:true,
  fb:'Isso. No Salesforce, campo de texto vazio é **string vazia**, não nulo. `ISNULL()` devolve FALSE, o AND vira FALSE e a regra não bloqueia nada. É o motivo clássico de "criei a regra e ela não pega".'},
 {t:'Sim — as duas condições são verdadeiras',
  fb:'A primeira é verdadeira (150000 > 100000), mas a segunda não. `ISNULL` em texto vazio devolve FALSE. Como é um AND, basta uma falsa para o resultado ser falso.'},
 {t:'Sim, mas só se o campo for obrigatório no layout',
  fb:'Obrigatoriedade de layout é comportamento de interface e não altera a avaliação da fórmula. A regra é avaliada no servidor, sobre os valores do registro.'},
 {t:'A fórmula gera erro de compilação',
  fb:'Ela compila normalmente — `ISNULL` aceita o campo. O problema é semântico, não sintático: ela simplesmente nunca é verdadeira para texto.'}
],
execucao:[
 'Amount > 100000 → 150000 > 100000 → TRUE.',
 'ISNULL(Aprovador__c) → o campo contém string vazia, não NULL → FALSE.',
 'AND(TRUE, FALSE) → FALSE.',
 'Validation Rule bloqueia quando a fórmula é TRUE. Como é FALSE, o registro salva.'
],
licao:'Use `ISBLANK()` em vez de `ISNULL()`. O ISBLANK trata qualquer tipo, inclusive texto vazio — e é a causa número 1 de regra que "não funciona".'
});

LEITURA.add({
id:'lc-sf-2', ling:'salesforce', nivel:2, titulo:'Ordem de execução no save',
contexto:
`Existe um Flow before-save que define Prioridade__c = "Alta"
e um Flow after-save que lê Prioridade__c para criar uma Task.`,
codigo:
`Ordem real do save no Salesforce:
1. Validation Rules do sistema
2. Flows before-save
3. Triggers before (Apex)
4. Validation Rules customizadas
5. Gravação no banco
6. Triggers after (Apex)
7. Flows after-save`,
pergunta:'O Flow after-save enxerga o valor "Alta" definido pelo before-save?',
ops:[
 {t:'Sim — o before-save roda antes da gravação, então o valor já está no registro quando o after-save executa', ok:true,
  fb:'Correto. É exatamente para isso que a ordem serve: o before-save altera o registro **antes** de ele ser gravado, então tudo que roda depois (inclusive o after-save) já vê o valor atualizado.'},
 {t:'Não — cada flow trabalha com uma cópia independente do registro',
  fb:'Eles trabalham sobre o mesmo save. O before-save modifica o registro em memória antes da gravação; não são cópias isoladas.'},
 {t:'Só se o after-save fizer um Get Records para recarregar o registro',
  fb:'O Get funcionaria, mas é desnecessário — e custa uma consulta a mais. O `$Record` do after-save já contém o valor definido pelo before-save.'},
 {t:'Depende do Trigger Order configurado',
  fb:'O Trigger Order desempata flows do **mesmo** tipo e gatilho. Ele não altera a ordem entre before-save e after-save, que é fixa na plataforma.'}
],
execucao:[
 'O before-save (passo 2) define Prioridade__c = "Alta" no registro em memória.',
 'A gravação (passo 5) persiste o registro já com esse valor.',
 'O after-save (passo 7) recebe o $Record com o valor persistido.',
 'A Task é criada com a prioridade correta.'
],
licao:'Saber a ordem de execução explica por que atualizar o próprio registro pertence ao before-save, e por que ações sobre outros registros pertencem ao after-save.'
});

/* ───────────────────────── TABLEAU ───────────────────────── */
LEITURA.add({
id:'lc-tb-1', ling:'tableau', nivel:2, titulo:'LOD FIXED e filtro de dimensão',
contexto:
`Filtro aplicado no dashboard: Região = "Sul"
Vendas do cliente ACME no Sul:    R$ 30.000
Vendas do cliente ACME no Brasil: R$ 100.000`,
codigo:
`{ FIXED [Cliente] : SUM([Vendas]) }`,
pergunta:'Que valor essa expressão devolve para o ACME com o filtro de região aplicado?',
ops:[
 {t:'R$ 100.000 — o FIXED ignora filtros de dimensão', ok:true,
  fb:'Isso. Na ordem de operações do Tableau, o FIXED é calculado **antes** dos filtros de dimensão. O filtro de região não afeta o resultado, o que quase sempre surpreende quem espera ver 30.000.'},
 {t:'R$ 30.000 — o filtro de região se aplica normalmente',
  fb:'Seria esse valor se o filtro fosse convertido em **filtro de contexto** (botão direito → Adicionar ao contexto), porque o contexto é aplicado antes do FIXED. Sem isso, o FIXED não o enxerga.'},
 {t:'R$ 0 — o filtro impede o cálculo',
  fb:'O FIXED sempre calcula; o que está em jogo é apenas qual conjunto de dados ele considera.'},
 {t:'Depende de o filtro estar em modo "apenas valores relevantes"',
  fb:'Essa opção afeta a lista exibida no filtro, não a ordem de operações do cálculo.'}
],
execucao:[
 'Filtros de extract e de fonte de dados são aplicados primeiro.',
 'Filtros de contexto viriam em seguida — não há nenhum aqui.',
 'O LOD FIXED é calculado neste ponto, sobre todos os dados: 100.000.',
 'Só depois o filtro de dimensão (Região = Sul) é aplicado — tarde demais para afetar o FIXED.'
],
licao:'FIXED ignora filtro de dimensão, mas respeita filtro de contexto. Se o cálculo precisa reagir à seleção do usuário, promova o filtro a contexto.'
});
