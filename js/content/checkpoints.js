/* ═══════════════════════════════════════════════════════════
   DataLab OS · CHECKPOINTS
   Perguntas de compreensão que aparecem no meio da aula.
   'apos' = índice da seção depois da qual o checkpoint entra.
   ═══════════════════════════════════════════════════════════ */

/* ── SQL ── */
CHECK.add('sql-l1', [
 {apos:1, q:'Por que `MAX(data_pedido)` com `GROUP BY cliente_id` não resolve o problema?',
  ops:['Porque as demais colunas passam a vir de linhas indefinidas do grupo',
       'Porque MAX não funciona com datas',
       'Porque GROUP BY não aceita mais de uma coluna'],
  ok:0,
  exp:'A agregação devolve o maior valor da data, mas não garante que valor e status venham da **mesma linha**. Em Postgres e SQL Server isso nem compila; em MySQL antigo executa e traz lixo.'},
 {apos:4, q:'Por que o `WHERE rn = 1` precisa ficar em uma consulta de fora?',
  ops:['Porque o WHERE é avaliado antes das window functions, então `rn` ainda não existe',
       'Porque CTE é mais rápida que subquery',
       'Porque ROW_NUMBER só funciona dentro de CTE'],
  ok:0,
  exp:'Na ordem de execução do SQL, o WHERE roda antes da etapa das window functions. Por isso a coluna calculada ainda não está disponível e você precisa de CTE ou subquery.'},
 {apos:6, q:'Dois pedidos do mesmo cliente têm exatamente a mesma data. O que acontece?',
  ops:['O ROW_NUMBER escolhe um ao acaso e o resultado pode mudar entre execuções',
       'A query devolve as duas linhas',
       'O banco lança erro de ambiguidade'],
  ok:0,
  exp:'Sem desempate, o resultado é não determinístico. Acrescente um segundo critério estável: `ORDER BY data_pedido DESC, pedido_id DESC`.'}
]);

CHECK.add('sql-l2', [
 {apos:2, q:'Por que contar linhas antes de somar valores?',
  ops:['Se as contagens já diferem, você ainda não sabe se é linha a mais, a menos ou valor diferente',
       'Porque COUNT é mais rápido que SUM',
       'Porque SUM ignora valores nulos'],
  ok:0,
  exp:'A contagem separa três causas distintas de divergência. Comparar totais primeiro mistura tudo e não aponta direção nenhuma.'},
 {apos:5, q:'`COUNT(*)` devolve 1.000 e `COUNT(pedido_id)` devolve 940. O que isso significa?',
  ops:['Existem 60 registros com `pedido_id` nulo',
       'Existem 60 linhas duplicadas',
       'A coluna tem 940 valores distintos'],
  ok:0,
  exp:'`COUNT(coluna)` ignora NULL e `COUNT(*)` conta linhas. A diferença é exatamente a quantidade de nulos — o teste de completude mais rápido que existe.'},
 {apos:7, q:'O que ainda falta quando a reconciliação tem uma linha chamada "diferenças diversas"?',
  ops:['Falta identificar a causa: enquanto houver resíduo sem nome, a investigação não terminou',
       'Nada, é normal sobrar resíduo',
       'Falta arredondar os valores'],
  ok:0,
  exp:'Resíduo sem nome é investigação incompleta. É também a primeira coisa que um auditor ou um CFO vai perguntar.'}
]);

/* ── POWER BI ── */
CHECK.add('pbi-l1', [
 {apos:1, q:'Você precisa de um campo que classifique o cliente em A, B ou C e sirva de filtro no relatório. Medida ou coluna calculada?',
  ops:['Coluna calculada — é atributo fixo da linha, usado para agrupar e filtrar',
       'Medida — todo cálculo em DAX deve ser medida',
       'Tanto faz, o resultado é o mesmo'],
  ok:0,
  exp:'Para **filtrar ou agrupar**, o valor precisa existir fisicamente na tabela: coluna calculada. Medida é calculada na hora da consulta e não pode ser arrastada para um slicer.'},
 {apos:4, q:'Por que preferir `DIVIDE(a, b)` ao operador `/`?',
  ops:['Trata divisão por zero sem quebrar o visual e é otimizada na engine',
       'Aceita mais de dois argumentos',
       'É a única forma de dividir medidas em DAX'],
  ok:0,
  exp:'Um denominador zero com `/` derruba o visual inteiro, não só a célula. `DIVIDE` devolve vazio ou o valor alternativo do terceiro argumento.'},
 {apos:7, q:'A medida `AVERAGE(Vendas[Valor])` mostra um total que não é a média das linhas visíveis. Por quê?',
  ops:['A medida é recalculada na linha de total, sobre todas as linhas — não é a média das médias',
       'É um bug de arredondamento do visual',
       'Falta marcar a tabela como tabela de datas'],
  ok:0,
  exp:'Comportamento correto do contexto de filtro. Se o negócio quer receita dividida por pedidos, escreva isso explicitamente com `DIVIDE`.'}
]);

CHECK.add('pbi-l2', [
 {apos:2, q:'A página está filtrada em "Alimentos". Sua medida faz `CALCULATE([Receita], Produto[Categoria]="Bebidas")`. O que aparece?',
  ops:['A receita de Bebidas — o filtro do CALCULATE substitui o da página',
       'Vazio, porque os dois filtros se cancelam',
       'A receita de Alimentos, porque o filtro da página tem prioridade'],
  ok:0,
  exp:'CALCULATE **sobrescreve** filtros da mesma coluna. Para interseccionar, envolva em `KEEPFILTERS`.'},
 {apos:4, q:'Você quer o percentual sobre o total ignorando o produto, mas respeitando o mês selecionado. O que usar no denominador?',
  ops:['`CALCULATE([Receita], REMOVEFILTERS(Produto))`',
       '`CALCULATE([Receita], ALL())`',
       '`SUM(Vendas[Valor])` puro'],
  ok:0,
  exp:'`REMOVEFILTERS(Produto)` limpa só aquela tabela. `ALL()` sem argumento limparia o modelo inteiro, inclusive a data — e o percentual passaria a comparar com o histórico todo.'},
 {apos:6, q:'Na avaliação do CALCULATE, o que acontece primeiro?',
  ops:['Os argumentos de filtro são avaliados no contexto externo, antes da expressão',
       'A expressão é calculada e depois os filtros são aplicados ao resultado',
       'Tudo é avaliado simultaneamente'],
  ok:0,
  exp:'Essa é a frase que explica quase todo comportamento inesperado de DAX: **filtros antes, expressão depois**.'}
]);

CHECK.add('pbi-l3', [
 {apos:1, q:'Por que não usar a coluna de data da própria tabela fato nas funções de tempo?',
  ops:['Porque dias sem movimento não existem na fato, e a série fica com buracos',
       'Porque a fato é grande demais',
       'Porque o DAX não aceita datas em tabela fato'],
  ok:0,
  exp:'As funções de time intelligence assumem uma sequência contínua de datas. Com lacunas, o acumulado pula períodos silenciosamente.'},
 {apos:4, q:'Você criou a Calendário e relacionou com a fato, mas `DATESYTD` devolve valores estranhos. O que provavelmente faltou?',
  ops:['Marcar a tabela como Tabela de Datas',
       'Criar uma medida de contagem',
       'Ordenar a coluna de data'],
  ok:0,
  exp:'Sem a marcação, o Power BI não trata a tabela como calendário e as funções de tempo devolvem resultado incorreto — sem erro e sem aviso.'}
]);

/* ── SALESFORCE ── */
CHECK.add('sf-l1', [
 {apos:0, q:'A fórmula de uma Validation Rule deve descrever o quê?',
  ops:['A condição de ERRO — quando ela retorna TRUE, o salvamento é bloqueado',
       'A condição do registro válido',
       'O texto da mensagem mostrada ao usuário'],
  ok:0,
  exp:'Inverter isso é o engano mais comum da plataforma: a regra bloqueia quando a fórmula é verdadeira.'},
 {apos:4, q:'Um campo de texto está vazio e sua regra usa `ISNULL(Campo__c)`. O que acontece?',
  ops:['A regra não pega, porque texto vazio é string vazia e não nulo',
       'A regra funciona normalmente',
       'O Salesforce recusa a fórmula ao salvar'],
  ok:0,
  exp:'É o motivo clássico de "a regra não está funcionando". Use `ISBLANK()`, que trata qualquer tipo.'},
 {apos:7, q:'Uma carga de 200 mil registros vai violar a regra. Qual a saída correta?',
  ops:['Bypass por Custom Permission concedida ao usuário de integração',
       'Desativar a regra durante a carga',
       'Reduzir o lote para 1 registro por vez'],
  ok:0,
  exp:'O bypass mantém a regra ativa para as pessoas e some para a integração, de forma auditável. Desativar abre uma janela em que qualquer um pode gravar dado inválido sem rastro.'}
]);

CHECK.add('sf-l2', [
 {apos:1, q:'Você vai preencher um campo do próprio registro que disparou o flow. Qual configuração usar?',
  ops:['Before-save (Fast Field Updates)',
       'After-save com Update Records',
       'Scheduled Path com 0 hora'],
  ok:0,
  exp:'Before-save altera o registro antes da gravação, sem uma segunda operação de banco — cerca de 10x mais rápido.'},
 {apos:3, q:'Qual o efeito de deixar o flow sem Entry Conditions?',
  ops:['Ele roda em todo salvamento do objeto, consumindo limites à toa',
       'Nenhum, o flow só roda quando o critério interno bate',
       'O flow deixa de ser ativado'],
  ok:0,
  exp:'Sem critério de entrada, cada salvamento — inclusive os de integração — dispara o flow. Em org movimentada são milhares de execuções inúteis por hora.'},
 {apos:5, q:'Você precisa atualizar 200 registros relacionados. Onde fica o elemento Update Records?',
  ops:['Fora do loop, gravando uma coleção montada dentro dele',
       'Dentro do loop, um Update por registro',
       'Dentro do loop, mas com um Pause antes'],
  ok:0,
  exp:'DML dentro de loop é a causa número 1 de estouro de limites — e o erro só aparece em produção, nunca no teste com 3 registros.'}
]);

/* ── TABLEAU ── */
CHECK.add('tb-l1', [
 {apos:2, q:'Qual LOD usar para calcular a média por PEDIDO e exibir por categoria?',
  ops:['`AVG({INCLUDE [ID Pedido] : SUM([Vendas])})`',
       '`{FIXED [Categoria] : AVG([Vendas])}`',
       '`AVG([Vendas])`'],
  ok:0,
  exp:'INCLUDE desce ao nível de pedido para somar; o AVG externo agrega de volta ao nível do visual. `AVG([Vendas])` daria a média por item, não por pedido.'},
 {apos:5, q:'O usuário filtra a região Sul, mas seu `{FIXED [Cliente] : SUM([Vendas])}` não muda. Por quê?',
  ops:['FIXED é calculado antes dos filtros de dimensão',
       'O filtro está desconectado da fonte',
       'FIXED só funciona com extract'],
  ok:0,
  exp:'Na ordem de operações, FIXED vem antes dos filtros de dimensão. A correção é transformar o filtro em **filtro de contexto**.'}
]);

CHECK.add('tb-l2', [
 {apos:1, q:'Você criou um parâmetro e o gráfico não mudou. O que faltou?',
  ops:['Um campo calculado que consuma o parâmetro',
       'Publicar o dashboard no servidor',
       'Marcar o parâmetro como dinâmico'],
  ok:0,
  exp:'Parâmetro é só um valor solto. Ele só produz efeito quando referenciado em um cálculo, filtro ou eixo.'},
 {apos:4, q:'Ao alternar para "Quantidade", o eixo continua em R$. Qual o impacto?',
  ops:['Destrói a credibilidade do dashboard — formato precisa acompanhar a métrica',
       'Nenhum, o usuário entende pelo título',
       'O Tableau ajusta o formato sozinho'],
  ok:0,
  exp:'Formato e título dinâmicos são o acabamento que separa o dashboard profissional do improvisado.'}
]);

/* ── PYTHON ── */
CHECK.add('py-l1', [
 {apos:2, q:'Por que declarar `dtype={"cpf": str}` na leitura em vez de converter depois?',
  ops:['Porque o zero à esquerda se perde na inferência e não volta com segurança',
       'Porque str ocupa menos memória',
       'Porque o pandas não converte tipos depois da leitura'],
  ok:0,
  exp:'O dano acontece na leitura. Depois de virar número, `00123456789` já é `123456789` — e o `zfill` só funciona por acaso quando todos têm o mesmo tamanho.'},
 {apos:6, q:'Você usou `pd.to_numeric(..., errors="coerce")` e 40 linhas viraram NaN. Qual o próximo passo?',
  ops:['Olhar essas linhas: costuma haver um padrão que revela problema na origem',
       'Descartar as linhas e seguir',
       'Preencher com zero'],
  ok:0,
  exp:'O `coerce` evita que o script quebre, mas não é a solução. As linhas que falharam quase sempre contam algo sobre o sistema de origem.'},
 {apos:8, q:'`df.drop_duplicates()` sem `subset` removeu pouca coisa. Por quê?',
  ops:['Ele só remove linhas totalmente idênticas; duplicata real tem alguma coluna diferente',
       'Porque o índice não foi resetado',
       'Porque a coluna de data é datetime'],
  ok:0,
  exp:'Duplicidade se define pela **chave de negócio**. Informe `subset=["pedido_id"]` e decida qual linha manter com `keep`.'}
]);

CHECK.add('py-l2', [
 {apos:2, q:'Por que `os.environ["DB_SENHA"]` é melhor que `os.getenv("DB_SENHA")` em produção?',
  ops:['Falha imediatamente e com clareza se a variável não existir',
       'É mais rápido',
       'Aceita valor padrão'],
  ok:0,
  exp:'O `getenv` devolve None em silêncio e o script quebra dez linhas depois, com uma mensagem que não aponta a causa.'},
 {apos:5, q:'Qual o problema de `except Exception: pass` em um pipeline?',
  ops:['O processo termina "com sucesso" e publica dado incompleto',
       'Deixa o script mais lento',
       'Impede o uso de logging'],
  ok:0,
  exp:'É a linha mais perigosa de um pipeline: a falha vira invisível e o relatório errado é distribuído com aparência de normalidade.'}
]);

/* ── GIT ── */
CHECK.add('git-l1', [
 {apos:2, q:'Qual a ordem correta ao começar um trabalho novo?',
  ops:['Atualizar o main, criar a branch e só então editar',
       'Editar, e depois criar a branch',
       'Criar a branch a partir de qualquer lugar'],
  ok:0,
  exp:'Branch a partir do main atualizado, antes de editar. É o que evita o clássico "fiz tudo no main".'},
 {apos:5, q:'Você mudou a query e também a documentação. Quantos commits?',
  ops:['Dois — um assunto por commit, para poder reverter separadamente',
       'Um só, já que foi o mesmo trabalho',
       'Três, incluindo um de formatação'],
  ok:0,
  exp:'Commit é a unidade de reversão e de revisão. Se a documentação está certa e a query errada, você quer desfazer só uma delas.'},
 {apos:8, q:'Você commitou uma senha e ainda não deu push. Basta remover o arquivo no próximo commit?',
  ops:['Não — o segredo fica no histórico e, exposto, deve ser trocado',
       'Sim, o commit seguinte apaga o anterior',
       'Sim, desde que o repositório seja privado'],
  ok:0,
  exp:'Histórico do Git é permanente e recuperável. A regra é: credencial exposta é credencial comprometida — rotacione sempre.'}
]);

CHECK.add('git-l2', [
 {apos:1, q:'No conflito, o que fica entre `<<<<<<< HEAD` e `=======`?',
  ops:['A sua versão, da branch em que você está',
       'A versão que está chegando',
       'O conteúdo original antes das duas mudanças'],
  ok:0,
  exp:'HEAD é sempre a sua branch atual. Depois do `=======` vem a versão que está sendo integrada.'},
 {apos:4, q:'Qual passo quase todo mundo pula ao resolver um conflito?',
  ops:['Testar o resultado antes de commitar',
       'Rodar git status',
       'Fazer push imediatamente'],
  ok:0,
  exp:'Conflito pode ser resolvido de forma sintaticamente perfeita e semanticamente errada. Em SQL isso é grave: a query roda e o número sai errado.'}
]);

/* ── AWS ── */
CHECK.add('aws-l1', [
 {apos:1, q:'Uma pasta chamada `ano=2026/` no S3 vira o quê no Athena?',
  ops:['Uma coluna de partição consultável no WHERE',
       'Apenas organização visual, sem efeito',
       'Um índice do arquivo Parquet'],
  ok:0,
  exp:'O padrão `chave=valor` no caminho é reconhecido como partição — e filtrar por ela elimina pastas inteiras antes de ler qualquer byte.'},
 {apos:3, q:'O arquivo está no S3, a tabela existe, mas a consulta devolve zero linhas. O que provavelmente faltou?',
  ops:['Registrar a partição com MSCK REPAIR TABLE ou ALTER TABLE ADD PARTITION',
       'Recriar a tabela',
       'Converter o arquivo para CSV'],
  ok:0,
  exp:'É o passo mais esquecido do fluxo. Sem registrar, o Athena não sabe que aquela pasta existe.'},
 {apos:5, q:'Qual query custa menos?',
  ops:['A que filtra por `ano = 2026 AND mes = 2`, as colunas de partição',
       'A que aplica `date_trunc` sobre a coluna de data',
       'As duas custam igual'],
  ok:0,
  exp:'A primeira elimina pastas antes da leitura. A segunda aplica função sobre a coluna e força varredura completa — e o Athena cobra por dados varridos.'}
]);

/* ── FUNDAMENTOS ── */
CHECK.add('fd-l1', [
 {apos:2, q:'Qual é a etapa mais importante da modelagem dimensional?',
  ops:['Declarar o grão da fato em uma frase e validar com o negócio',
       'Escolher a ferramenta de ETL',
       'Definir os nomes das colunas'],
  ok:0,
  exp:'Todo problema de número que não bate nasce de grão mal definido. Com o grão claro, o resto do modelo praticamente se escreve sozinho.'},
 {apos:5, q:'Por que a dimensão precisa de chave substituta em vez da chave do sistema de origem?',
  ops:['Para isolar mudanças na origem, integrar sistemas e viabilizar histórico (SCD Tipo 2)',
       'Porque chaves naturais não podem ser indexadas',
       'Por exigência do padrão SQL'],
  ok:0,
  exp:'Sem surrogate key não existe SCD Tipo 2 — a mesma chave natural precisaria apontar para duas versões da mesma entidade.'},
 {apos:8, q:'Saldo de estoque por mês: pode somar ao longo do tempo?',
  ops:['Não — é semi-aditivo: soma entre lojas, mas no tempo usa-se o último valor',
       'Sim, como qualquer medida numérica',
       'Só se estiver em uma fato transacional'],
  ok:0,
  exp:'Classificar cada medida como aditiva, semi-aditiva ou não aditiva evita um dos erros de análise mais caros e mais frequentes.'}
]);

/* ── IA ── */
CHECK.add('ia-l1', [
 {apos:1, q:'Por que a IA "inventa" nomes de coluna que não existem?',
  ops:['Porque o prompt não trouxe o esquema, e ela preenche a lacuna com o mais provável',
       'Porque o modelo está desatualizado',
       'Porque SQL tem muitos dialetos'],
  ok:0,
  exp:'Não é falha do modelo: sem contexto, a lacuna é preenchida pelo que é estatisticamente plausível. Contexto concreto elimina o problema.'},
 {apos:4, q:'Qual desses NÃO deve ser colado em uma ferramenta de IA?',
  ops:['Uma amostra real com CPF e e-mail de clientes',
       'A estrutura das tabelas com nomes de coluna',
       'Três linhas fictícias que imitam o formato'],
  ok:0,
  exp:'Estrutura costuma ser aceitável; **conteúdo** sensível não. Se precisa mostrar o formato, invente as linhas — resolve igual e sem risco.'},
 {apos:7, q:'Quem responde por um número errado publicado, se a lógica foi gerada por IA?',
  ops:['Quem revisou, aprovou e publicou',
       'O fornecedor da ferramenta',
       'Quem escreveu o prompt'],
  ok:0,
  exp:'IA é ferramenta, como o Excel ou o compilador. Dizer "a IA que gerou" destrói a confiança do gestor mais rápido que o próprio erro.'}
]);
