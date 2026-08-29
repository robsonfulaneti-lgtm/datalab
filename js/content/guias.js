/* ═══════════════════════════════════════════════════════════
   DataLab OS · GUIAS RÁPIDOS
   Referência de consulta por trilha — sintaxe, padrões prontos
   e o roteiro de decisão de cada área. Mesmo formato de seções
   das aulas.
   ═══════════════════════════════════════════════════════════ */

GUIA.add('sql', {
titulo:'SQL — referência de bolso',
resumo:'Sintaxe, padrões prontos e o roteiro de diagnóstico.',
secoes:[
 {t:'Escolha do JOIN', tabela:{cab:['Quero','Uso'],linhas:[
   ['Só o que existe nos dois lados','`INNER JOIN`'],
   ['Tudo da esquerda, com nulo onde faltar','`LEFT JOIN`'],
   ['O que existe na esquerda e NÃO na direita','`LEFT JOIN ... WHERE d.id IS NULL` ou `NOT EXISTS`'],
   ['Verificar existência sem trazer colunas','`WHERE EXISTS (SELECT 1 FROM ...)`']
 ]}},
 {atencao:'Filtro da tabela da direita dentro do `WHERE` transforma o LEFT JOIN em INNER. Se quer preservar os nulos, o filtro vai na cláusula `ON`.'},

 {t:'Window functions — os padrões que resolvem 90%', codigo:
`-- top 1 por grupo
ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY data DESC)

-- comparar com a linha anterior
LAG(valor)  OVER (PARTITION BY produto ORDER BY mes)
LEAD(valor) OVER (PARTITION BY produto ORDER BY mes)

-- acumulado
SUM(valor) OVER (PARTITION BY regiao ORDER BY mes
                 ROWS UNBOUNDED PRECEDING)

-- total do grupo na mesma linha (sem GROUP BY)
SUM(valor) OVER (PARTITION BY regiao)

-- média móvel de 3 períodos
AVG(valor) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)`},

 {t:'Ranking: qual usar', tabela:{cab:['Função','Empate','Resultado'],linhas:[
   ['`ROW_NUMBER()`','Desempata sozinho','1, 2, 3, 4'],
   ['`RANK()`','Repete e pula','1, 1, 3, 4'],
   ['`DENSE_RANK()`','Repete sem pular','1, 1, 2, 3']
 ]}},

 {t:'Diagnóstico rápido de qualidade', codigo:
`-- completude e duplicidade em uma consulta
SELECT COUNT(*)                    AS linhas,
       COUNT(chave)                AS chave_preenchida,   -- ignora NULL
       COUNT(DISTINCT chave)       AS chaves_unicas,
       MIN(data), MAX(data)
FROM tabela;

-- quais chaves estão duplicadas
SELECT chave, COUNT(*) FROM tabela
GROUP BY chave HAVING COUNT(*) > 1;

-- órfãos (fato sem dimensão)
SELECT f.* FROM fato f
WHERE NOT EXISTS (SELECT 1 FROM dim d WHERE d.id = f.dim_id);`},

 {t:'Armadilhas de NULL', tabela:{cab:['Escrito assim','Problema','Correção'],linhas:[
   ['`NOT IN (subquery)`','Um NULL zera o resultado','`NOT EXISTS`'],
   ['`campo <> \'x\'`','Descarta os NULL','`(campo <> \'x\' OR campo IS NULL)`'],
   ['`campo = NULL`','Nunca é verdadeiro','`campo IS NULL`'],
   ['`COUNT(campo)`','Ignora NULL','`COUNT(*)` se quer linhas']
 ]}},

 {t:'Performance — o que checar primeiro', passos:[
  'O filtro é SARGable? Nada de função sobre a coluna filtrada.',
  'O plano mostra Seek ou Scan na tabela grande?',
  'Estimado x real muito diferente? Estatísticas desatualizadas.',
  'Existe índice composto na ordem dos filtros mais seletivos?',
  'Está trazendo colunas que ninguém usa?'
 ]},
 {codigo:
`-- lento: função sobre a coluna invalida o índice
WHERE YEAR(data_venda) = 2026

-- rápido: intervalo, o índice é usado
WHERE data_venda >= '2026-01-01' AND data_venda < '2027-01-01'`}
]});

GUIA.add('powerbi', {
titulo:'Power BI — referência de bolso',
resumo:'DAX essencial, contexto de filtro e checklist de modelo.',
secoes:[
 {t:'Medida ou coluna calculada', tabela:{cab:['Preciso de','Uso'],linhas:[
   ['Valor que muda com o slicer','Medida'],
   ['Campo para arrastar num slicer/eixo','Coluna calculada'],
   ['Agregação (soma, média, contagem)','Medida'],
   ['Classificação fixa da linha (faixa, categoria)','Coluna calculada']
 ]}},

 {t:'DAX que você usa todo dia', codigo:
`Receita       = SUM( Vendas[Valor] )
Pedidos       = DISTINCTCOUNT( Vendas[PedidoID] )
Ticket        = DIVIDE( [Receita], [Pedidos] )
Margem %      = DIVIDE( [Receita] - [Custo], [Receita] )

-- filtrado
Receita Sul   = CALCULATE( [Receita], Regiao[Nome] = "Sul" )

-- percentual do total (respeitando a data)
% do Total    = DIVIDE( [Receita],
                CALCULATE( [Receita], REMOVEFILTERS( Produto ) ) )

-- tempo
Receita YTD   = CALCULATE( [Receita], DATESYTD( Calendario[Data] ) )
Receita AA    = CALCULATE( [Receita], SAMEPERIODLASTYEAR( Calendario[Data] ) )
Var % AA      = DIVIDE( [Receita] - [Receita AA], [Receita AA] )

-- condicional legível
Status = SWITCH( TRUE(),
    [Margem %] >= 0.3, "Alta",
    [Margem %] >= 0.1, "Média",
    "Baixa" )`},

 {t:'Manipulação de contexto', tabela:{cab:['Função','Efeito'],linhas:[
   ['`CALCULATE`','Avalia a expressão com filtros modificados'],
   ['`REMOVEFILTERS(T)`','Limpa os filtros daquela tabela'],
   ['`KEEPFILTERS(f)`','Intersecciona em vez de substituir'],
   ['`ALLSELECTED()`','Respeita a seleção do usuário, ignora o eixo'],
   ['`VALUES(col)`','Valores distintos no contexto atual'],
   ['`HASONEVALUE(col)`','Testa se há um único valor selecionado']
 ]}},

 {t:'Checklist do modelo', passos:[
  'Esquema estrela: fato longa e estreita, dimensões pequenas e largas.',
  'Tabela Calendário contínua e **marcada como tabela de datas**.',
  'Relacionamentos 1 para muitos, direção simples.',
  'Nenhuma coluna de alta cardinalidade que ninguém usa.',
  'Datetime separado em data e hora quando o horário não é analisado.',
  'Medidas escritas sobre medidas, com um único ponto de manutenção.'
 ]},

 {t:'Erros que dão número errado sem avisar', tabela:{cab:['Sintoma','Causa provável'],linhas:[
   ['Cartão ignora o slicer','`CALCULATE` sobrescrevendo o filtro'],
   ['Total não bate com as linhas','Medida de média reavaliada no total'],
   ['% compara com histórico todo','`ALL()` sem argumento no denominador'],
   ['Acumulado errado','Calendário sem marcação de tabela de datas'],
   ['Meses fora de ordem','Coluna de mês texto sem "classificar por coluna"']
 ]}}
]});

GUIA.add('salesforce', {
titulo:'Salesforce — referência de bolso',
resumo:'Fórmulas, decisão de automação e modelo de permissões.',
secoes:[
 {t:'Qual automação usar', tabela:{cab:['Preciso','Uso'],linhas:[
   ['Alterar o próprio registro','Before-save Flow (Fast Field Update)'],
   ['Alterar outros registros, enviar e-mail, criar tarefa','After-save Flow'],
   ['Processar em lote por horário','Schedule-Triggered Flow'],
   ['Interagir com o usuário','Screen Flow'],
   ['Lógica complexa, integração externa','Apex']
 ]}},

 {t:'Funções de fórmula mais usadas', codigo:
`ISBLANK( campo )              -- vazio (use SEMPRE em vez de ISNULL)
ISCHANGED( campo )            -- mudou neste salvamento
ISNEW()                       -- registro sendo criado
PRIORVALUE( campo )           -- valor anterior
TEXT( picklist )              -- picklist vira texto comparável
CONTAINS( texto, "trecho" )
CASE( campo, "a", 1, "b", 2, 0 )
TODAY()  /  NOW()
$Permission.NomeDaPermissao   -- bypass auditável
$User.Id  /  $User.ProfileId`},

 {t:'Validation Rule — o padrão', codigo:
`-- a fórmula descreve o ERRO: TRUE bloqueia o salvamento
AND(
    NOT( $Permission.Bypass_Validacao ),   -- deixa a carga passar
    OR( ISNEW(), ISCHANGED( Amount ) ),    -- não trava o histórico
    Amount > 100000,
    ISBLANK( Aprovador__c )
)`},

 {t:'Relacionamentos', tabela:{cab:['','Lookup','Master-Detail'],linhas:[
   ['Pai obrigatório','Não','Sim'],
   ['Exclusão em cascata','Não','Sim'],
   ['Herda segurança do pai','Não','Sim'],
   ['Permite roll-up summary','Não','Sim'],
   ['Reparentável','Sim','Só se marcado'],
   ['Limite por objeto','25','2']
 ]}},

 {t:'Permissões — quem controla o quê', tabela:{cab:['Camada','Controla'],linhas:[
   ['Profile / Permission Set','O que pode fazer com objetos e campos'],
   ['Role','Visibilidade de registros na hierarquia'],
   ['OWD','Padrão de compartilhamento da organização'],
   ['Sharing Rules','Exceções de acesso a registros'],
   ['Field-Level Security','Campo visível — vale também para API'],
   ['Page Layout','Só apresentação. Não é segurança.']
 ]}},
 {dica:'Para o BI ler tudo sem poder editar: permission set com **View All** no objeto. `Modify All Data` dá escrita e abrange a org inteira.'}
]});

GUIA.add('python', {
titulo:'Python para dados — referência de bolso',
resumo:'Pandas essencial, leitura correta e estrutura de script.',
secoes:[
 {t:'Leitura sem perder dado', codigo:
`pd.read_csv("f.csv",
    sep=";", encoding="latin-1",
    dtype={"cpf": str, "cep": str, "codigo": str},   # zeros à esquerda
    decimal=",", thousands=".",
    parse_dates=["data"], dayfirst=True,
    usecols=["a","b","c"],       # só o necessário
    chunksize=100_000)           # arquivos grandes`},

 {t:'Inspeção antes de transformar', codigo:
`df.shape · df.dtypes · df.head(10)
df.isna().sum()                 # nulos por coluna
df.describe(include="all")      # extremos e cardinalidade
df["col"].value_counts(dropna=False)
df.duplicated(subset=["chave"]).sum()`},

 {t:'Operações do dia a dia', codigo:
`# seleção
df.loc[df["uf"] == "SP", ["cliente","valor"]]

# agregação com colunas nomeadas
df.groupby("uf").agg(
    total=("valor","sum"),
    ticket=("valor","mean"),
    pedidos=("pedido_id","nunique")
).reset_index()

# cálculo por grupo mantendo o índice
df["media_loja"] = df.groupby("loja")["valor"].transform("mean")

# cruzamento com validação de cardinalidade
df.merge(dim, on="id", how="left",
         validate="many_to_one", indicator=True)

# pivot
df.pivot_table(index="uf", columns="mes",
               values="valor", aggfunc="sum", fill_value=0)`},

 {t:'Performance', tabela:{cab:['Em vez de','Use'],linhas:[
   ['`for i, row in df.iterrows()`','Operação vetorizada ou `.apply` como último recurso'],
   ['Ler tudo e filtrar','`usecols` e filtro na origem'],
   ['Texto repetido em `object`','`astype("category")`'],
   ['Concatenar em laço','Lista de DataFrames + `pd.concat` no final']
 ]}},

 {t:'Esqueleto de script de produção', codigo:
`import os, sys, logging
from pathlib import Path

logging.basicConfig(level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    handlers=[logging.FileHandler("execucao.log"), logging.StreamHandler()])

CAMINHO = Path(os.environ["DIR_DADOS"])     # falha alto se faltar

def extrair() -> "pd.DataFrame": ...
def transformar(df): ...
def validar(df):
    assert len(df) > 0, "resultado vazio"
    assert df["chave"].is_unique, "chave duplicada"

def main() -> int:
    df = transformar(extrair())
    validar(df)
    logging.info("ok: %d linhas", len(df))
    return 0

if __name__ == "__main__":
    sys.exit(main())`}
]});

GUIA.add('tableau', {
titulo:'Tableau — referência de bolso',
resumo:'LOD, tipos de cálculo e ordem de operações.',
secoes:[
 {t:'Os três tipos de cálculo', tabela:{cab:['Tipo','Quando roda','Exemplo'],linhas:[
   ['De linha','Antes da agregação','`[Lucro] / [Vendas]` linha a linha'],
   ['Agregado','Na consulta','`SUM([Lucro]) / SUM([Vendas])`'],
   ['Table calculation','Depois, sobre o resultado','`RANK()`, `WINDOW_SUM()`, `INDEX()`']
 ]}},
 {atencao:'Margem correta é razão de agregados: `SUM([Lucro])/SUM([Vendas])`. Média de percentuais linha a linha dá outro número.'},

 {t:'LOD expressions', codigo:
`{ FIXED [Cliente] : SUM([Vendas]) }      -- ignora o visual e os filtros de dimensão
{ INCLUDE [Pedido] : SUM([Vendas]) }     -- desce o detalhe e agrega de volta
{ EXCLUDE [Regiao] : SUM([Vendas]) }     -- remove uma dimensão do cálculo

-- média por pedido, exibida por categoria
AVG( { INCLUDE [ID Pedido] : SUM([Vendas]) } )`},

 {t:'Ordem de operações', passos:[
  'Filtros de extract',
  'Filtros de fonte de dados',
  'Filtros de contexto',
  'LOD FIXED',
  'Filtros de dimensão',
  'LOD INCLUDE / EXCLUDE',
  'Filtros de medida',
  'Table calculations'
 ]},
 {dica:'FIXED não enxerga filtro de dimensão. Para que passe a enxergar, transforme o filtro em **filtro de contexto** (botão direito → Adicionar ao contexto).'},

 {t:'Live ou extract', tabela:{cab:['Situação','Escolha'],linhas:[
   ['Precisa de tempo real','Live'],
   ['Fonte lenta ou banco transacional','Extract'],
   ['Volume grande e análise agregada','Extract agregado no grão usado'],
   ['Segurança precisa ficar na origem','Live']
 ]}},

 {t:'Performance', passos:[
  'Menos planilhas por dashboard — cada uma é ao menos uma consulta.',
  'Evitar "apenas valores relevantes" em vários filtros ao mesmo tempo.',
  'Trocar blend por join/relationship quando a granularidade permitir.',
  'Extract agregado no nível realmente usado.',
  'Medir com o Performance Recorder antes de otimizar no escuro.'
 ]}
]});

GUIA.add('aws', {
titulo:'Cloud de dados — referência de bolso',
resumo:'Qual serviço usar, particionamento e permissões.',
secoes:[
 {t:'Qual serviço para quê', tabela:{cab:['Necessidade','Serviço'],linhas:[
   ['Guardar arquivos do data lake','S3'],
   ['Consultar arquivos com SQL, uso esporádico','Athena'],
   ['Catálogo de metadados (esquema)','Glue Data Catalog'],
   ['Consulta frequente, muitos usuários de BI','Redshift'],
   ['ETL gerenciado','Glue Jobs'],
   ['Orquestração','Step Functions / Airflow']
 ]}},

 {t:'Camadas do lake', codigo:
`s3://empresa-lake/
    raw/       arquivo como chegou, imutável — permite reprocessar
    curated/   limpo, padronizado, em Parquet
    gold/      agregado e pronto para consumo do BI`},

 {t:'Particionamento', codigo:
`s3://.../vendas/ano=2026/mes=03/dia=15/arquivo.parquet

-- registrar partições novas
MSCK REPAIR TABLE vendas;
ALTER TABLE vendas ADD PARTITION (ano=2026, mes=3, dia=15)
  LOCATION 's3://.../ano=2026/mes=03/dia=15/';

-- consulta barata: filtra pela partição
SELECT SUM(valor) FROM vendas WHERE ano=2026 AND mes=3;`},
 {dica:'O Athena cobra por **dados varridos**. Partição, Parquet e seleção de colunas são economia direta — a interface mostra o volume varrido a cada consulta.'},

 {t:'Redução de custo', tabela:{cab:['Ação','Efeito'],linhas:[
   ['Filtrar pela coluna de partição','Elimina pastas antes de ler'],
   ['Parquet em vez de CSV','Formato colunar comprimido'],
   ['Evitar `SELECT *`','Lê só as colunas pedidas'],
   ['Compactar arquivos pequenos','Menos overhead por arquivo'],
   ['Lifecycle no raw','Armazenamento mais barato para dado frio']
 ]}},

 {t:'IAM aplicado a dados', codigo:
`{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": "arn:aws:s3:::lake/gold/vendas/*"
}`,
  nota:'Repare no `/*`: sem ele a permissão não alcança os objetos. `s3:ListBucket` é permissão de bucket e precisa de condição de prefixo para não expor o lake inteiro.'},
 {atencao:'BI consome a camada **gold** ou views curadas — nunca o raw. E prefira roles assumidas a chaves de acesso permanentes.'}
]});

GUIA.add('git', {
titulo:'Git — referência de bolso',
resumo:'Comandos do dia a dia e como sair das enrascadas.',
secoes:[
 {t:'Fluxo diário', codigo:
`git checkout main && git pull          # partir do main atualizado
git checkout -b feature/assunto        # branch antes de editar
git status                             # o tempo todo
git diff                               # o que mudou
git add caminho/arquivo
git commit -m "Adiciona consulta de churn mensal"
git push -u origin feature/assunto     # -u só no primeiro push
# abrir PR, revisar, merge
git checkout main && git pull
git branch -d feature/assunto`},

 {t:'Sair de enrascadas', tabela:{cab:['Situação','Comando'],linhas:[
   ['Desfazer commit local mantendo as alterações','`git reset --soft HEAD~1`'],
   ['Descartar alterações de um arquivo','`git checkout -- arquivo`'],
   ['Desfazer commit já publicado','`git revert <hash>`'],
   ['Guardar trabalho para depois','`git stash` / `git stash pop`'],
   ['Cancelar um merge no meio','`git merge --abort`'],
   ['Trazer um commit de outra branch','`git cherry-pick <hash>`'],
   ['Ver quem mudou cada linha','`git blame arquivo`']
 ]}},
 {atencao:'Em branch compartilhada, nunca reescreva o histórico. `revert` sim; `reset --hard` + `push --force` não.'},

 {t:'Resolver conflito', passos:[
  '`git status` para ver os arquivos em conflito.',
  'Abrir o arquivo: entre `<<<<<<< HEAD` e `=======` está a sua versão.',
  'Decidir o conteúdo final — combinando as duas quando fizer sentido.',
  'Remover **todos** os marcadores.',
  'Testar o resultado antes de commitar.',
  '`git add` e `git commit`.'
 ]},

 {t:'Mensagem de commit', tabela:{cab:['Ruim','Boa'],linhas:[
   ['ajustes','Corrige duplicidade no join de assinaturas'],
   ['update v2','Exclui contas em trial do cálculo de churn'],
   ['fix','Adiciona índice composto em (cliente_id, data)']
 ]}},

 {t:'O que nunca versionar', passos:[
  'Credenciais, tokens e arquivos `.env`.',
  'Dados de produção (CSV, extrações, dumps).',
  'Saída de notebook com dados reais — limpe antes do commit.',
  'Arquivos gerados (relatórios, artefatos de build).'
 ]}
]});

GUIA.add('fundamentos', {
titulo:'Fundamentos de dados — referência de bolso',
resumo:'Modelagem dimensional, SCD e qualidade.',
secoes:[
 {t:'Os quatro passos da modelagem', passos:[
  'Escolher o processo de negócio.',
  'Declarar o grão em uma frase e validar com o negócio.',
  'Identificar as dimensões (quem, o quê, onde, quando).',
  'Identificar os fatos (as medidas numéricas).'
 ]},

 {t:'Tipos de tabela fato', tabela:{cab:['Tipo','Uma linha é','Exemplo'],linhas:[
   ['Transacional','Um evento','Item de pedido faturado'],
   ['Snapshot periódico','Um estado por período','Saldo diário, MRR mensal'],
   ['Snapshot acumulado','Um processo com marcos','Ciclo do pedido com datas de cada etapa'],
   ['Sem fatos','Uma ocorrência sem medida','Presença em aula, exposição a campanha']
 ]}},

 {t:'Tipos de medida', tabela:{cab:['Tipo','Soma no tempo?','Exemplo'],linhas:[
   ['Aditiva','Sim, em todas as dimensões','Valor de venda'],
   ['Semi-aditiva','Não no tempo','Saldo, estoque, MRR'],
   ['Não aditiva','Nunca','Percentual, margem %, preço unitário']
 ]}},
 {erro:'Somar medida semi-aditiva ao longo dos meses. Saldo soma entre lojas, mas no tempo o correto é o último valor do período.'},

 {t:'Dimensões de mudança lenta (SCD)', tabela:{cab:['Tipo','O que faz','Quando usar'],linhas:[
   ['Tipo 1','Sobrescreve','Correção de erro de digitação'],
   ['Tipo 2','Nova linha versionada','Histórico precisa ser preservado'],
   ['Tipo 3','Coluna com valor anterior','Só a mudança mais recente importa']
 ]}},
 {dica:'Pergunte ao negócio, atributo por atributo: "quando isso mudar, o relatório antigo deve mudar junto ou continuar como estava?" A resposta define o tipo.'},

 {t:'Bateria mínima de testes de qualidade', passos:[
  'Unicidade da chave primária.',
  'Not null nas colunas críticas.',
  'Valores dentro do conjunto permitido (status, tipo).',
  'Integridade referencial: fato sem dimensão correspondente.',
  'Frescor: a tabela foi atualizada dentro da janela esperada.',
  'Razoabilidade: total dentro de uma faixa, com alerta fora dela.'
 ]},

 {t:'O que a documentação de linhagem responde', passos:[
  'De onde vem o dado (sistema, tabela, campo).',
  'Que regras foram aplicadas no caminho.',
  'Quem é o dono da definição no negócio.',
  'Com que frequência atualiza.',
  'Quem consome a jusante — relatórios, dashboards, extrações.'
 ]}
]});

GUIA.add('ia', {
titulo:'IA aplicada a dados — referência de bolso',
resumo:'Template de prompt, validação e limites.',
secoes:[
 {t:'Template de prompt', codigo:
`[CONTEXTO]   banco, dialeto, tabelas com colunas, cardinalidades
[OBJETIVO]   pergunta de negócio, não só a instrução técnica
[FORMATO]    como quer a resposta (query comentada, passo a passo, tabela)
[RESTRIÇÕES] volume, convenções do time, o que não pode ser usado
[CONFERÊNCIA] um exemplo numérico com o resultado esperado`},
 {dica:'O exemplo numérico é o item mais subestimado: elimina ambiguidade e já serve como o seu teste de aceitação.'},

 {t:'Onde a IA ajuda e onde não', tabela:{cab:['Alto retorno','Não delegue'],linhas:[
   ['Primeiro rascunho de query ou medida','A definição de métrica com o negócio'],
   ['Traduzir flow/código em documentação','A decisão de desativar algo em produção'],
   ['Explicar plano de execução e sugerir hipóteses','A validação do número final'],
   ['Comparar itens de forma estruturada','A responsabilidade pelo que foi publicado']
 ]}},

 {t:'Roteiro de validação', passos:[
  'Ler e entender a lógica antes de executar.',
  'Conferir se tabelas e colunas existem mesmo no seu esquema.',
  'Verificar tipo de join e risco de duplicação de linhas.',
  'Executar com LIMIT em desenvolvimento.',
  'Comparar com um número conhecido.',
  'Testar casos de borda: NULL, período vazio, duplicidade.',
  'Versionar e submeter a code review.'
 ]},

 {t:'Sinais de alerta na resposta', passos:[
  'Coluna ou função que não existe no seu ambiente.',
  'Número específico citado sem que você tenha fornecido a fonte.',
  'Certeza sobre limites de plataforma — confira na documentação oficial.',
  'Explicação genérica que não menciona nada do seu contexto.'
 ]},

 {t:'O que não sai da empresa', tabela:{cab:['Pode (em geral)','Não pode'],linhas:[
   ['Estrutura de tabelas e nomes de coluna','Dados pessoais reais (CPF, e-mail, telefone)'],
   ['Linhas fictícias que imitam o formato','Credenciais, tokens, strings de conexão'],
   ['Mensagem de erro sem dado sensível','Números financeiros não divulgados'],
   ['Descrição do problema de negócio','Conteúdo sob acordo de confidencialidade']
 ]}},
 {atencao:'Iterar com diagnóstico específico converge rápido; "está errado, corrige" faz o modelo tentar às cegas e às vezes piorar.'}
]});
