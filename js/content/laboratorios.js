/* ═══════════════════════════════════════════════════════════
   DataLab OS · LABORATÓRIOS
   Prática de mão na massa: contexto real, dados, tarefa.
   Você tenta primeiro; dicas saem uma a uma; gabarito por último.
   ═══════════════════════════════════════════════════════════ */

/* ───────── SQL ───────── */
LAB.add('sql', {
id:'lab-sql-1', nivel:2, min:20,
titulo:'Ranking de produtos por região',
contexto:'A diretoria comercial quer saber, para cada região, quais são os 3 produtos que mais faturaram no último trimestre — e quanto cada um representa do total da própria região.',
dados:[
 {nome:'vendas', colunas:'venda_id, produto_id, regiao, valor, data_venda'},
 {nome:'produtos', colunas:'produto_id, nome, categoria'}
],
amostra:
`venda_id | produto_id | regiao | valor   | data_venda
1001     | P-10       | Sul    | 1200.00 | 2026-01-14
1002     | P-22       | Sul    |  830.00 | 2026-02-03
1003     | P-10       | Norte  | 2100.00 | 2026-03-21`,
tarefa:'Escreva uma query que devolva: regiao, nome do produto, faturamento e participação percentual dentro da região — apenas os 3 maiores de cada região, do maior para o menor.',
criterios:[
 'Filtrar o trimestre pela data, de forma que o índice possa ser usado',
 'Agregar antes de ranquear (um produto tem várias vendas)',
 'Ranking reiniciando a cada região',
 'Percentual calculado sobre o total da região, não sobre o total geral',
 'Sem divisão por zero'
],
dicas:[
 'Você vai precisar de duas etapas: primeiro somar o faturamento por região e produto, depois ranquear. Uma CTE para cada etapa deixa isso legível.',
 'Para o total da região sem uma segunda consulta, use `SUM(...) OVER (PARTITION BY regiao)` na mesma linha em que já tem o faturamento do produto.',
 'O ranking vem de `ROW_NUMBER() OVER (PARTITION BY regiao ORDER BY faturamento DESC)` — e o filtro `<= 3` precisa ficar em uma consulta de fora.'
],
gabarito:
`WITH por_produto AS (
    SELECT v.regiao,
           p.nome                AS produto,
           SUM(v.valor)          AS faturamento
    FROM vendas v
    JOIN produtos p ON p.produto_id = v.produto_id
    WHERE v.data_venda >= DATE '2026-01-01'
      AND v.data_venda <  DATE '2026-04-01'
    GROUP BY v.regiao, p.nome
),
ranqueado AS (
    SELECT regiao,
           produto,
           faturamento,
           SUM(faturamento) OVER (PARTITION BY regiao)              AS total_regiao,
           ROW_NUMBER() OVER (PARTITION BY regiao
                              ORDER BY faturamento DESC, produto)   AS posicao
    FROM por_produto
)
SELECT regiao,
       posicao,
       produto,
       faturamento,
       ROUND(100.0 * faturamento / NULLIF(total_regiao, 0), 1) AS participacao_pct
FROM ranqueado
WHERE posicao <= 3
ORDER BY regiao, posicao;`,
comentario:'A primeira CTE resolve o grão: uma linha por região e produto. A segunda acrescenta duas janelas sobre esse resultado — o total da região e a posição — sem precisar de nova varredura. O `NULLIF` protege a divisão, e o desempate por `produto` no ORDER BY torna o resultado reproduzível.',
armadilhas:[
 'Ranquear antes de agregar: sem o `GROUP BY`, cada venda vira uma linha e o ranking sai errado.',
 'Calcular o percentual sobre o total geral em vez do total da região — o número parece plausível e está errado.',
 'Filtrar o trimestre com `EXTRACT(QUARTER FROM data_venda)`: invalida o índice e força varredura completa.',
 'Usar `RANK()` sem perceber que empates fazem a query devolver mais de 3 linhas por região.'
]
});

LAB.add('sql', {
id:'lab-sql-2', nivel:3, min:25,
titulo:'Auditar uma carga que veio duplicada',
contexto:'A carga noturna rodou duas vezes por falha do agendador. O time precisa saber o tamanho do estrago antes de decidir entre reprocessar tudo ou remover as duplicatas.',
dados:[
 {nome:'pedidos_stg', colunas:'pedido_id, cliente_id, valor, status, carregado_em'}
],
amostra:
`pedido_id | cliente_id | valor  | status    | carregado_em
A-100     | C-1        | 500.00 | faturado  | 2026-03-10 03:02
A-100     | C-1        | 500.00 | faturado  | 2026-03-10 05:47
A-101     | C-2        | 300.00 | faturado  | 2026-03-10 03:02
A-102     | NULL       | 120.00 | cancelado | 2026-03-10 03:02`,
tarefa:'Produza três resultados: (1) o diagnóstico com total de linhas, pedidos únicos e quanto do faturamento está inflado; (2) a lista dos pedidos duplicados; (3) uma query que mantenha apenas a primeira ocorrência de cada pedido.',
criterios:[
 'O diagnóstico deve caber em uma única query',
 'Considerar que `cliente_id` pode ser nulo',
 'A deduplicação deve ser determinística — rodar duas vezes dá o mesmo resultado',
 'Não descartar pedidos legítimos que apenas tenham valores iguais'
],
dicas:[
 'Para o diagnóstico, compare `COUNT(*)` com `COUNT(DISTINCT pedido_id)` e `SUM(valor)` com a soma já deduplicada.',
 'Para listar duplicados, `GROUP BY pedido_id HAVING COUNT(*) > 1` responde direto.',
 'Para deduplicar de forma determinística, numere com `ROW_NUMBER() OVER (PARTITION BY pedido_id ORDER BY carregado_em, ctid)` e fique com a linha 1.'
],
gabarito:
`-- 1) diagnóstico em uma query
SELECT COUNT(*)                          AS linhas,
       COUNT(DISTINCT pedido_id)         AS pedidos_unicos,
       COUNT(*) - COUNT(DISTINCT pedido_id) AS linhas_excedentes,
       COUNT(cliente_id)                 AS com_cliente,
       SUM(valor)                        AS total_bruto,
       SUM(valor) - (
           SELECT SUM(valor)
           FROM (SELECT DISTINCT ON (pedido_id) valor
                 FROM pedidos_stg
                 ORDER BY pedido_id, carregado_em) x
       )                                 AS valor_inflado
FROM pedidos_stg;

-- 2) quais pedidos vieram repetidos
SELECT pedido_id,
       COUNT(*)          AS ocorrencias,
       MIN(carregado_em) AS primeira,
       MAX(carregado_em) AS ultima
FROM pedidos_stg
GROUP BY pedido_id
HAVING COUNT(*) > 1
ORDER BY ocorrencias DESC, pedido_id;

-- 3) versão deduplicada, mantendo a primeira carga
WITH numerado AS (
    SELECT p.*,
           ROW_NUMBER() OVER (PARTITION BY pedido_id
                              ORDER BY carregado_em ASC) AS rn
    FROM pedidos_stg p
)
SELECT pedido_id, cliente_id, valor, status, carregado_em
FROM numerado
WHERE rn = 1;`,
comentario:'O diagnóstico entrega os três números que a gestão vai perguntar: quantas linhas sobraram, quantos pedidos são reais e quanto de faturamento está inflado. `COUNT(cliente_id)` revela de quebra os nulos. Na deduplicação, ordenar por `carregado_em` mantém a primeira carga e torna o resultado estável entre execuções.',
armadilhas:[
 '`SELECT DISTINCT` na tabela inteira: se qualquer coluna diferir (o próprio `carregado_em` difere), a duplicata sobrevive.',
 'Deduplicar sem ORDER BY: cada execução pode manter uma linha diferente.',
 'Esquecer que `COUNT(cliente_id)` ignora nulos — e concluir que faltam registros.',
 'Apagar direto da staging antes de gerar a evidência do que foi removido.'
]
});

/* ───────── POWER BI ───────── */
LAB.add('powerbi', {
id:'lab-pbi-1', nivel:2, min:20,
titulo:'Painel de metas: realizado, meta e atingimento',
contexto:'Sua empresa tem meta mensal por vendedor. O gerente quer um cartão com o percentual de atingimento do mês e um gráfico comparando realizado e meta, que respeite o filtro de região.',
dados:[
 {nome:'Vendas', colunas:'DataVenda, VendedorID, ProdutoID, Valor'},
 {nome:'Metas', colunas:'AnoMes, VendedorID, ValorMeta'},
 {nome:'DimVendedor', colunas:'VendedorID, Nome, Regiao'},
 {nome:'Calendario', colunas:'Data, Ano, MesNum, AnoMes (marcada como tabela de datas)'}
],
tarefa:'Crie as medidas Receita, Meta, Atingimento % e Gap, garantindo que todas respeitem os filtros de região e período. Explique com qual relacionamento a tabela Metas entra no modelo.',
criterios:[
 'Metas está no grão mês × vendedor; Vendas está no grão transação',
 'Nenhuma medida pode quebrar quando não houver meta cadastrada',
 'O atingimento precisa funcionar no total, não só linha a linha',
 'A região deve filtrar as duas tabelas'
],
dicas:[
 'Metas não se relaciona com Vendas. As duas se relacionam com as MESMAS dimensões — é o conceito de dimensões conformes.',
 'Como Metas está no grão mês, o relacionamento com a Calendário precisa ser feito por uma coluna de mesmo grão (AnoMes), não pela data cheia.',
 'Para o atingimento no total funcionar, escreva `DIVIDE([Receita], [Meta])` — nunca uma média dos percentuais das linhas.'
],
gabarito:
`-- Modelo:
-- DimVendedor  1 --> *  Vendas
-- DimVendedor  1 --> *  Metas
-- Calendario   1 --> *  Vendas          (por Data)
-- Calendario   1 --> *  Metas           (por AnoMes, coluna de mesmo grão)

Receita = SUM( Vendas[Valor] )

Meta = SUM( Metas[ValorMeta] )

Atingimento % =
    DIVIDE( [Receita], [Meta] )        -- razão de agregados, correta no total

Gap =
    [Receita] - [Meta]

Status Meta =
VAR At = [Atingimento %]
RETURN
    SWITCH( TRUE(),
        ISBLANK( [Meta] ), "Sem meta",
        At >= 1,           "Atingida",
        At >= 0.9,         "Perto",
        "Abaixo"
    )

Receita YTD = CALCULATE( [Receita], DATESYTD( Calendario[Data] ) )
Meta YTD    = CALCULATE( [Meta],    DATESYTD( Calendario[Data] ) )`,
comentario:'A chave do exercício é perceber que Metas e Vendas nunca se relacionam entre si: elas se conectam às mesmas dimensões, e é a dimensão que sincroniza as duas na hora do visual. O relacionamento de Metas com a Calendário precisa ser na coluna AnoMes porque esse é o grão da tabela — ligar pela data cheia não encontraria correspondência.',
armadilhas:[
 'Relacionar Metas diretamente com Vendas: cria muitos-para-muitos e infla os valores.',
 'Escrever `AVERAGE` do percentual de atingimento: o total fica errado (média de percentuais).',
 'Usar `[Receita] / [Meta]`: um vendedor sem meta derruba o visual inteiro.',
 'Duplicar a dimensão Vendedor para cada fato: o gerente passa a ter dois slicers que não conversam.'
]
});

/* ───────── SALESFORCE ───────── */
LAB.add('salesforce', {
id:'lab-sf-1', nivel:2, min:20,
titulo:'Automatizar a qualificação de leads',
contexto:'O time de pré-vendas perde tempo classificando leads manualmente. A regra combinada: lead com e-mail corporativo, empresa preenchida e origem "Site" deve nascer como Quente; sem e-mail corporativo, como Frio. Quente precisa ser distribuído para a fila do time sênior.',
dados:[
 {nome:'Lead (padrão)', colunas:'Email, Company, LeadSource, Status, OwnerId'},
 {nome:'Campos novos', colunas:'Temperatura__c (picklist: Quente, Morno, Frio), Data_Qualificacao__c'}
],
tarefa:'Descreva a automação completa: tipo de flow, momento de execução, critérios de entrada, elementos e como você testaria antes de ativar.',
criterios:[
 'A classificação altera o próprio registro do lead',
 'A distribuição para a fila envolve mudar o proprietário',
 'Não pode reclassificar leads já trabalhados manualmente',
 'A carga de 50 mil leads da feira do mês passado não pode quebrar'
],
dicas:[
 'São duas coisas diferentes: preencher campos do próprio registro e mudar o dono. Pense em qual delas cabe em before-save.',
 'E-mail corporativo se detecta pelo domínio: fórmula de texto verificando se NÃO termina em gmail.com, hotmail.com e afins.',
 'Para não reclassificar leads já tocados, o critério de entrada deve olhar `ISNEW()` ou o campo `Temperatura__c` ainda em branco.'
],
gabarito:
`FLOW 1 — Classificação (Record-Triggered, BEFORE-SAVE)
  Objeto: Lead
  Gatilho: A record is created or updated
  Entry Conditions (todas):
      ISBLANK( {!$Record.Temperatura__c} )        // não mexe em lead já classificado
  Otimizar para: Fast Field Updates

  Decision "Qualidade do lead":
    Quente  ->  NOT(ISBLANK(Email))
                AND NOT(ISBLANK(Company))
                AND TEXT({!$Record.LeadSource}) = "Site"
                AND NOT( CONTAINS(Email, "@gmail.")
                      || CONTAINS(Email, "@hotmail.")
                      || CONTAINS(Email, "@outlook.")
                      || CONTAINS(Email, "@yahoo.") )
    Frio    ->  demais casos

  Update Triggering Record:
      Temperatura__c        = Quente | Frio
      Data_Qualificacao__c  = {!$Flow.CurrentDate}

FLOW 2 — Distribuição (Record-Triggered, AFTER-SAVE)
  Entry Conditions:
      Temperatura__c = "Quente"
      AND ISCHANGED( {!$Record.Temperatura__c} )   // evita recursão
  Elemento: Update Records -> OwnerId = Id da fila "Leads Senior"
  Trigger Order: 20        (o flow 1 fica com 10)

TESTE ANTES DE ATIVAR
  1. Debug com lead de e-mail corporativo + origem Site  -> espera Quente
  2. Debug com gmail.com                                  -> espera Frio
  3. Lead já classificado como Morno manualmente          -> não deve mudar
  4. Importar 200 leads na sandbox                        -> conferir limites
  5. Salvar o mesmo lead duas vezes                       -> sem recursão`,
comentario:'A separação em dois flows não é preciosismo: preencher campo do próprio registro é before-save (barato), enquanto mudar o proprietário exige after-save. O Trigger Order garante que a classificação aconteça antes da distribuição — sem ele, a ordem não é garantida e o bug aparece de forma intermitente.',
armadilhas:[
 'Fazer tudo em um after-save: dobra o custo e abre espaço para recursão.',
 'Não filtrar por `ISBLANK(Temperatura__c)`: a automação sobrescreve a classificação manual do time.',
 'Esquecer o `ISCHANGED` no flow 2: cada salvamento redistribui o lead.',
 'Testar só o caminho feliz e descobrir o limite estourado na primeira importação real.'
]
});

/* ───────── PYTHON ───────── */
LAB.add('python', {
id:'lab-py-1', nivel:2, min:25,
titulo:'Conciliar duas fontes que deveriam bater',
contexto:'Todo mês você recebe o extrato do sistema de pagamentos (CSV) e o relatório do ERP (Excel). Os totais nunca batem e a conciliação é feita à mão. Automatize.',
dados:[
 {nome:'pagamentos.csv', colunas:'transacao_id, pedido_id, valor, data_pagamento, status'},
 {nome:'erp.xlsx', colunas:'pedido, valor_liquido, data_emissao, situacao'}
],
amostra:
`pagamentos.csv        ->  T-9001; A-100; 1.250,00; 03/03/2026; aprovado
erp.xlsx (planilha)   ->  A-100 ; 1250.00 ; 2026-03-03 ; faturado`,
tarefa:'Escreva um script que carregue as duas fontes, normalize os campos, cruze pelo identificador do pedido e produza três saídas: só no pagamento, só no ERP, e presentes nos dois mas com valor divergente.',
criterios:[
 'Os identificadores podem vir com espaços e caixa diferente',
 'O CSV usa vírgula decimal e data no formato brasileiro',
 'Diferenças de até um centavo são arredondamento, não divergência',
 'O script precisa registrar quantas linhas entraram e quantas saíram em cada categoria'
],
dicas:[
 'Normalize as chaves antes de cruzar: `.str.strip().str.upper()` nas duas pontas. A maior parte das "divergências" some aí.',
 'Use `merge(..., how="outer", indicator=True)`: a coluna `_merge` já separa left_only, right_only e both.',
 'Para comparar valores, arredonde as duas pontas e compare a diferença absoluta contra uma tolerância — nunca use igualdade exata com float.'
],
gabarito:
`import pandas as pd
import logging
from pathlib import Path

TOLERANCIA = 0.01

def carregar_pagamentos(caminho: Path) -> pd.DataFrame:
    df = pd.read_csv(caminho, sep=";", decimal=",", thousands=".",
                     dtype={"pedido_id": str, "transacao_id": str},
                     parse_dates=["data_pagamento"], dayfirst=True)
    df["chave"] = df["pedido_id"].str.strip().str.upper()
    return df[df["status"].str.lower() == "aprovado"]

def carregar_erp(caminho: Path) -> pd.DataFrame:
    df = pd.read_excel(caminho, dtype={"pedido": str})
    df["chave"] = df["pedido"].str.strip().str.upper()
    return df[df["situacao"].str.lower() == "faturado"]

def conciliar(pag: pd.DataFrame, erp: pd.DataFrame):
    j = pag.merge(erp, on="chave", how="outer", indicator=True,
                  suffixes=("_pag", "_erp"))

    so_pagamento = j[j["_merge"] == "left_only"]
    so_erp       = j[j["_merge"] == "right_only"]

    ambos = j[j["_merge"] == "both"].copy()
    ambos["diferenca"] = (ambos["valor"] - ambos["valor_liquido"]).round(2)
    divergentes = ambos[ambos["diferenca"].abs() > TOLERANCIA]

    return so_pagamento, so_erp, divergentes, ambos

def main():
    pag = carregar_pagamentos(Path("pagamentos.csv"))
    erp = carregar_erp(Path("erp.xlsx"))
    logging.info("pagamentos: %d | erp: %d", len(pag), len(erp))

    so_pag, so_erp, div, ambos = conciliar(pag, erp)

    logging.info("só no pagamento: %d", len(so_pag))
    logging.info("só no ERP: %d", len(so_erp))
    logging.info("divergentes: %d (R$ %.2f)", len(div), div["diferenca"].abs().sum())
    logging.info("conciliados: %d", len(ambos) - len(div))

    with pd.ExcelWriter("conciliacao.xlsx") as w:
        so_pag.to_excel(w, sheet_name="so_pagamento", index=False)
        so_erp.to_excel(w, sheet_name="so_erp", index=False)
        div.to_excel(w, sheet_name="divergentes", index=False)

    # a soma das partes tem de reconstruir o todo
    assert len(so_pag) + len(so_erp) + len(ambos) == len(pag) + len(erp) - len(ambos)

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO,
                        format="%(asctime)s | %(levelname)s | %(message)s")
    main()`,
comentario:'O `indicator=True` transforma a conciliação em uma classificação simples: cada linha cai em uma das três categorias, sem laço nenhum. A normalização da chave antes do merge é o que faz a maior parte das divergências desaparecer — quase sempre são espaços e caixa. E a tolerância de um centavo evita reportar arredondamento como problema.',
armadilhas:[
 'Comparar float com `==`: `1250.00` lido de duas fontes pode diferir na última casa e gerar falsos positivos.',
 'Fazer merge sem normalizar a chave e reportar centenas de divergências inexistentes.',
 'Usar `how="inner"`, que esconde justamente o que interessa: o que existe em um lado só.',
 'Filtrar status depois do merge, contaminando a contagem das três categorias.'
]
});

/* ───────── GIT ───────── */
LAB.add('git', {
id:'lab-git-1', nivel:1, min:15,
titulo:'Publicar sua primeira query no repositório do time',
contexto:'Você escreveu a query de churn e precisa colocá-la no repositório, seguindo o fluxo do time: branch, commit, PR e revisão. O repositório tem a branch main protegida.',
dados:[
 {nome:'repositório', colunas:'github.com/empresa/analytics — estrutura por domínio: comercial/, financeiro/, marketing/'},
 {nome:'seu arquivo', colunas:'churn_mensal.sql, ainda solto no Desktop'}
],
tarefa:'Escreva a sequência exata de comandos, do clone ao PR, incluindo o que fazer se a query contiver a string de conexão com senha.',
criterios:[
 'A branch precisa nascer do main atualizado',
 'A mensagem de commit deve seguir boa prática',
 'Nada de credencial no histórico',
 'O PR precisa dizer como validar a query'
],
dicas:[
 'Antes de qualquer `git add`, rode `git status` e olhe a lista. É o momento de perceber o que não deveria entrar.',
 'Se a query tem senha, ela sai do arquivo antes do primeiro commit — e vira variável de ambiente ou parâmetro de conexão.',
 'O `-u` no primeiro push cria o vínculo com a branch remota; nos próximos, `git push` basta.'
],
gabarito:
`# 1. clonar e partir do main atualizado
git clone https://github.com/empresa/analytics.git
cd analytics
git checkout main
git pull

# 2. criar a branch ANTES de mexer em qualquer arquivo
git checkout -b feature/churn-mensal

# 3. remover a credencial do arquivo e só então copiá-lo
#    (a string de conexão vira variável de ambiente)
cp ~/Desktop/churn_mensal.sql comercial/churn_mensal.sql

# 4. conferir o que vai entrar
git status
git diff

# 5. commitar
git add comercial/churn_mensal.sql
git commit -m "Adiciona consulta de churn mensal por coorte"

git add docs/metricas.md
git commit -m "Documenta definicao de churn acordada com o CS"

# 6. enviar e abrir o PR
git push -u origin feature/churn-mensal

# 7. depois do merge
git checkout main
git pull
git branch -d feature/churn-mensal


CORPO DO PULL REQUEST
---------------------
## Problema
O churn era calculado manualmente em planilha, com definicao divergente
entre CS e Financeiro.

## Abordagem
Query com CTEs por etapa. Definicao acordada: cancelamentos no mes
sobre base ativa no dia 1, excluindo trials.

## Como validar
    SELECT * FROM churn_mensal WHERE ano_mes = '2026-03';
Esperado: 2,3% (190 cancelamentos sobre base de 8.100).
Confere com o numero que o CS apresentou na reuniao de 05/04.

## Impacto
Nenhum dashboard existente consome esta query ainda.`,
comentario:'Repare na ordem: branch antes de copiar o arquivo, e limpeza da credencial antes do primeiro commit. Depois que o segredo entra no histórico, removê-lo em um commit posterior não resolve — ele continua recuperável. O PR separa problema, abordagem e validação, que é o que o revisor precisa para conferir o número, não só o código.',
armadilhas:[
 'Copiar o arquivo primeiro e criar a branch depois — funciona, mas normalmente vira commit no main.',
 'Um commit único com query e documentação: impossível reverter só uma parte.',
 'PR sem "como validar": o revisor aprova a sintaxe e ninguém confere o número.',
 'Achar que apagar a senha em um commit seguinte limpa o histórico.'
]
});

/* ───────── FUNDAMENTOS ───────── */
LAB.add('fundamentos', {
id:'lab-fd-1', nivel:3, min:25,
titulo:'Modelar do zero: assinaturas de um SaaS',
contexto:'Você vai desenhar o modelo analítico de um SaaS. O negócio quer responder: receita recorrente por mês, churn, upgrades e downgrades, e receita por plano e por segmento de cliente.',
dados:[
 {nome:'Sistema de origem', colunas:'contas (conta_id, nome, segmento, pais, criada_em) · assinaturas (assinatura_id, conta_id, plano, valor_mensal, inicio, fim) · faturas (fatura_id, assinatura_id, competencia, valor_cobrado, status)'}
],
tarefa:'Defina o grão da fato principal, liste as dimensões com seus atributos, escolha a estratégia de SCD para cada uma e explique como calcular churn e upgrade a partir do modelo.',
criterios:[
 'O modelo precisa responder receita recorrente por mês, mesmo sem fatura emitida',
 'Segmento do cliente muda ao longo do tempo e o histórico deve ser preservado',
 'Upgrade e downgrade precisam ser identificáveis',
 'Nada de misturar grão'
],
dicas:[
 'Receita recorrente é uma foto do estado em cada mês, não um evento. Isso aponta para um tipo específico de tabela fato.',
 'Segmento que muda e precisa preservar histórico é a definição de SCD Tipo 2.',
 'Upgrade e downgrade não estão na origem: eles se derivam comparando o valor do mês com o do mês anterior da mesma conta.'
],
gabarito:
`GRÃO DA FATO PRINCIPAL
  "Uma linha por assinatura ativa por mês."
  -> snapshot periódico mensal (não transacional)
  Isso permite MRR mesmo sem fatura emitida no mês.

FatoAssinaturaMensal
    sk_data_mes      FK -> DimCalendarioMes
    sk_conta         FK -> DimConta            (SCD Tipo 2)
    sk_plano         FK -> DimPlano            (SCD Tipo 2)
    assinatura_id    dimensão degenerada
    valor_mensal     semi-aditiva (NÃO soma no tempo)
    meses_ativa      semi-aditiva
    flag_nova        1 se iniciou neste mês
    flag_cancelada   1 se encerrou neste mês
    delta_valor      valor do mês - valor do mês anterior

DIMENSÕES
  DimConta      sk_conta, conta_id, nome, segmento, pais,
                dt_inicio, dt_fim, corrente        -> Tipo 2 (segmento muda)
  DimPlano      sk_plano, codigo, nome, faixa, preco_tabela,
                dt_inicio, dt_fim, corrente        -> Tipo 2 (preço muda)
  DimCalendarioMes  sk_data_mes, ano, mes, ano_mes, trimestre

FATO COMPLEMENTAR (grão diferente, tabela diferente)
  FatoFatura — uma linha por fatura emitida (transacional)

MÉTRICAS
  MRR            = SUM(valor_mensal) do mês        (nunca somar entre meses)
  Churn contas   = SUM(flag_cancelada) / contas ativas no início do mês
  Churn receita  = valor perdido / MRR do início do mês
  Upgrades       = COUNT onde delta_valor > 0
  Downgrades     = COUNT onde delta_valor < 0`,
comentario:'A decisão que organiza tudo é enxergar receita recorrente como **estado**, não como evento: é snapshot periódico. Daí decorre que `valor_mensal` é semi-aditiva — soma entre contas e planos, mas somar ao longo dos meses produziria um número sem significado. Upgrade e downgrade não existem na origem: são derivados no ETL comparando meses, e materializá-los como `delta_valor` evita que cada analista reinvente a regra.',
armadilhas:[
 'Usar a fatura como fato principal: quem não foi faturado no mês some do MRR.',
 'Somar MRR ao longo dos meses — erro clássico de medida semi-aditiva.',
 'SCD Tipo 1 no segmento: o relatório do ano passado muda retroativamente e ninguém entende por quê.',
 'Misturar assinatura e fatura na mesma fato: grãos diferentes, números que não fecham.'
]
});

/* ───────── IA ───────── */
LAB.add('ia', {
id:'lab-ia-1', nivel:2, min:15,
titulo:'Escrever o prompt e auditar o que voltou',
contexto:'Você precisa de uma query de coorte de retenção e vai usar IA para acelerar. O desafio tem duas partes: escrever o prompt e depois auditar criticamente uma resposta que parece boa.',
dados:[
 {nome:'contas', colunas:'conta_id, criada_em, plano, status'},
 {nome:'eventos_uso', colunas:'evento_id, conta_id, ocorrido_em, tipo'}
],
tarefa:'Parte 1: escreva o prompt completo. Parte 2: a IA devolveu a query abaixo — encontre os três problemas antes de rodar.',
amostra:
`-- resposta recebida da IA
SELECT DATE_TRUNC('month', c.criada_em) AS coorte,
       DATEDIFF('month', c.criada_em, e.ocorrido_em) AS mes_relativo,
       COUNT(e.conta_id) AS contas_ativas
FROM contas c
LEFT JOIN eventos_uso e ON e.conta_id = c.conta_id
WHERE c.status NOT IN ('cancelada', 'teste')
GROUP BY 1, 2
ORDER BY 1, 2;`,
criterios:[
 'O prompt deve ter contexto, objetivo, formato e restrições',
 'Incluir um exemplo numérico de conferência',
 'Não expor dado sensível',
 'Os três problemas da query são de lógica, não de sintaxe'
],
dicas:[
 'Sobre a query: pense no que `COUNT(coluna)` faz quando a mesma conta gera vários eventos no mesmo mês.',
 'Olhe o `NOT IN` e lembre do comportamento com valores nulos.',
 'Uma coorte de retenção precisa de um denominador. Ele está na query?'
],
gabarito:
`PARTE 1 — PROMPT

[CONTEXTO]
Banco: Snowflake.
  contas(conta_id PK, criada_em TIMESTAMP, plano, status)
    status pode ser: ativa, cancelada, teste, suspensa, NULL
  eventos_uso(evento_id PK, conta_id FK, ocorrido_em TIMESTAMP, tipo)
Uma conta gera vários eventos por dia.

[OBJETIVO]
Coorte de retenção mensal: para cada mês de criação da conta,
quantas contas daquele grupo tiveram ao menos um evento em cada
mês seguinte, e o percentual sobre o tamanho original da coorte.

[FORMATO]
Query com CTEs nomeadas por etapa, comentário no topo com a
definição da métrica. Colunas: coorte, mes_relativo,
contas_ativas, tamanho_coorte, retencao_pct.

[RESTRIÇÕES]
eventos_uso tem 200 milhões de linhas — filtre cedo.
Não usar NOT IN (status é anulável).
Contas de teste ficam fora da coorte e do numerador.

[CONFERÊNCIA]
A coorte de janeiro/2026 tem 340 contas; no mês 3 esperamos
198 ativas, ou seja 58,2%.


PARTE 2 — OS TRÊS PROBLEMAS

1. COUNT(e.conta_id) conta EVENTOS, não contas.
   Uma conta com 50 acessos no mês vira 50.
   Correto: COUNT(DISTINCT e.conta_id)

2. NOT IN com coluna anulável.
   Se algum status for NULL, o predicado vira UNKNOWN e a linha
   é descartada silenciosamente.
   Correto: WHERE (c.status IS NULL OR c.status NOT IN (...))

3. Não existe denominador.
   Sem o tamanho original da coorte, não há retenção — só uma
   contagem absoluta que ninguém consegue comparar entre coortes.

Bônus: o LEFT JOIN perde o sentido depois do GROUP BY sem
COALESCE — meses sem evento simplesmente não aparecem, em vez
de aparecerem como zero.`,
comentario:'A parte 2 é o ponto do laboratório: a query executa sem erro e devolve números plausíveis — e os três defeitos só aparecem para quem lê antes de rodar. É exatamente o cenário real de uso de IA em análise. O roteiro que pega os três: entender a lógica, conferir a semântica das agregações e comparar com um número conhecido.',
armadilhas:[
 'Aceitar a query porque "rodou sem erro" — em análise, o erro silencioso é o caro.',
 'Colar uma amostra real de contas no prompt para "dar contexto".',
 'Pedir "corrige" sem apontar o defeito: o modelo tenta às cegas e às vezes piora.',
 'Publicar o número sem comparar com o exemplo de conferência que você mesmo definiu.'
]
});
