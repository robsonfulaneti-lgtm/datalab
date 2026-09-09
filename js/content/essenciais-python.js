/* ═══════════════════════════════════════════════════════════
   DataLab OS · ESSENCIAIS — PYTHON
   ═══════════════════════════════════════════════════════════ */

MODULO.add('essenciais', {
id:'ess-py', num:2, mod:'ess-py', nome:'Python essencial',
resumo:'Estruturas de dados, o que é mutável, cópias, geradores e o pandas do dia a dia.',
min:35,
consolidado:[
 'Lista muda, tupla não; set não tem ordem nem repetição; dicionário é chave→valor.',
 '`==` compara valor, `is` compara identidade — objetos diferentes com o mesmo conteúdo.',
 'Cópia rasa compartilha os objetos internos; profunda duplica tudo.',
 'Gerador produz sob demanda e não guarda a sequência inteira na memória.',
 '`loc` usa rótulo, `iloc` usa posição — e o corte com `loc` inclui o fim.'
]});

ESTUDO.add('ess-py', {
id:'ess-py-1', ordem:1, titulo:'Lista, tupla, set e dicionário',
secoes:[
 {p:'São as quatro estruturas que você usa o tempo todo. A escolha certa não é estilo: ela muda desempenho e evita bugs.'},
 {t:'A comparação', tabela:{cab:['','Lista','Tupla','Set','Dicionário'],linhas:[
   ['Sintaxe','`[1,2,3]`','`(1,2,3)`','`{1,2,3}`','`{"a":1}`'],
   ['Mutável','Sim','Não','Sim','Sim'],
   ['Ordenado','Sim','Sim','Não','Sim (3.7+)'],
   ['Aceita repetido','Sim','Sim','Não','Chave não'],
   ['Busca por valor','Lenta (O(n))','Lenta','**Rápida (O(1))**','**Rápida por chave**'],
   ['Serve de chave de dict','Não','Sim','Não','Não']
 ]}},
 {t:'A diferença que aparece em performance', codigo:
`# 100 mil clientes, verificando se cada pedido tem cliente válido
clientes_lista = [...]   # 100.000 itens
clientes_set   = set(clientes_lista)

if cliente_id in clientes_lista:   # percorre até achar — lento
if cliente_id in clientes_set:     # calcula o hash e vai direto — rápido`,
  nota:'Para 100 mil verificações, a versão com set costuma ser milhares de vezes mais rápida. É a otimização de uma linha que mais rende em script de dados.'},
 {t:'Quando usar cada uma', passos:[
  '**Lista** — sequência que vai mudar: acumular resultados, iterar em ordem.',
  '**Tupla** — dado que não deve mudar: coordenadas, registro fixo, chave composta de dicionário.',
  '**Set** — testar pertencimento, remover duplicados, operações de conjunto (diferença, interseção).',
  '**Dicionário** — mapear identificador para valor; é o "de-para" natural.'
 ]},
 {dica:'`set(lista_a) - set(lista_b)` devolve o que existe em A e não em B. É o anti-join do SQL, em uma linha.'}
],
caso:{t:'A conferência que demora 40 minutos',
 p:'Um script confere se cada um dos 200 mil pedidos tem cliente cadastrado. A lista de clientes tem 100 mil itens e a verificação é `if pedido.cliente_id in lista_clientes`. O script leva 40 minutos.'},
q:{
 pergunta:'Qual mudança de uma linha resolve, e por quê?',
 ops:[
  {t:'Converter a lista para set antes do laço — a busca deixa de percorrer item a item e passa a usar hash',
   ok:true,
   fb:'Isso. Em lista, o `in` percorre até encontrar: no pior caso, 100 mil comparações por pedido, vezes 200 mil pedidos. Em set, o custo é praticamente constante por consulta, porque o valor é localizado pelo hash.'},
  {t:'Ordenar a lista antes do laço',
   fb:'Ordenar ajudaria se você fizesse busca binária explicitamente — mas o operador `in` de lista não aproveita a ordenação: ele continua percorrendo linearmente.'},
  {t:'Trocar o laço por list comprehension',
   fb:'List comprehension muda a forma de escrever e o ganho é pequeno. O gargalo aqui é a **estrutura de busca**, não a sintaxe do laço.'},
  {t:'Usar multiprocessing para paralelizar',
   fb:'Você usaria vários núcleos para executar um algoritmo ineficiente mais rápido. Corrigir a estrutura de dados resolve melhor, com uma linha e sem complexidade nova.'}
 ],
 reforco:'Sempre que houver teste de pertencimento (`in`) dentro de um laço, a coleção testada deve ser **set** ou **dict** — nunca lista.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-2', ordem:2, titulo:'Funções lambda',
secoes:[
 {p:'`lambda` cria uma função anônima de **uma expressão só**. Ela existe para os casos em que escrever um `def` completo seria cerimônia demais — normalmente quando a função é passada como argumento para outra.'},
 {t:'A equivalência', codigo:
`# essas duas são a mesma coisa
def dobro(x):
    return x * 2

dobro = lambda x: x * 2

# onde lambda realmente brilha: como argumento
vendas.sort(key=lambda v: v["valor"], reverse=True)
df["faixa"] = df["valor"].apply(lambda x: "alto" if x > 1000 else "baixo")
list(filter(lambda x: x > 0, numeros))`,
  nota:'Repare que a lambda não tem `return`: o resultado da expressão já é o retorno.'},
 {t:'Os limites', passos:[
  'Só **uma expressão** — nada de `if/else` em bloco, laço ou múltiplas linhas.',
  'Não tem nome útil no rastreamento de erro, o que dificulta depuração.',
  'Atribuir lambda a uma variável (`f = lambda x: ...`) contraria a convenção: se vai ter nome, use `def`.'
 ]},
 {atencao:'Em pandas, `apply(lambda ...)` percorre linha a linha em Python puro. Quando existe operação vetorizada equivalente, ela é muito mais rápida: `df["v"] * 2` em vez de `df["v"].apply(lambda x: x*2)`.'},
 {dica:'Regra prática: lambda cabe quando você consegue lê-la inteira sem quebrar a linha. Passou disso, é `def`.'}
],
caso:{t:'A coluna que demora para calcular',
 p:'Em um DataFrame de 5 milhões de linhas, um colega criou a coluna de imposto assim: `df["imposto"] = df["valor"].apply(lambda x: x * 0.18)`. A célula demora quase um minuto.'},
q:{
 pergunta:'Qual é o problema e a correção?',
 ops:[
  {t:'O `apply` executa a lambda linha a linha em Python; `df["valor"] * 0.18` faz a mesma conta vetorizada, em C, muito mais rápido',
   ok:true,
   fb:'Exato. A lambda em si não é lenta — o que custa é sair do NumPy e voltar para o interpretador Python 5 milhões de vezes. A multiplicação direta opera sobre o array inteiro de uma vez.'},
  {t:'A lambda precisa virar um `def` nomeado para melhorar o desempenho',
   fb:'Trocar lambda por `def` não muda nada de velocidade: o custo está no `apply` percorrer linha a linha, não na forma como a função foi declarada.'},
  {t:'Falta converter a coluna para float antes',
   fb:'Se a coluna já é numérica, a conversão não altera o tempo. E se não fosse, o `apply` daria erro em vez de demorar.'},
  {t:'Cinco milhões de linhas é muito; é esperado demorar',
   fb:'Vetorizado, esse cálculo leva fração de segundo mesmo com 5 milhões de linhas. Aceitar a lentidão como inevitável é justamente o que impede a otimização.'}
 ],
 reforco:'Em pandas, procure a operação vetorizada antes de recorrer a `apply`. A ordem de preferência é: operação de coluna → método do pandas → `np.where`/`np.select` → `apply` como último recurso.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-3', ordem:3, titulo:'== ou is',
secoes:[
 {p:'`==` pergunta **"têm o mesmo conteúdo?"**. `is` pergunta **"são o mesmo objeto na memória?"**. Quase sempre você quer o primeiro.'},
 {t:'A demonstração', codigo:
`a = [1, 2, 3]
b = [1, 2, 3]
c = a

a == b   # True  — mesmo conteúdo
a is b   # False — objetos diferentes na memória
a is c   # True  — c aponta para o mesmo objeto que a

c.append(4)
print(a)  # [1, 2, 3, 4]  <- a mudou junto, porque é o mesmo objeto`,
  nota:'Esse último detalhe é a origem de muito bug: atribuir uma lista a outra variável **não copia** — cria outro nome para o mesmo objeto.'},
 {t:'Onde `is` é o correto', codigo:
`if valor is None:        # sempre assim, nunca == None
if flag is True:         # quando importa ser o objeto True
if df is None:           # em pandas, == com None dá resultado inesperado`,
  nota:'`None`, `True` e `False` são objetos únicos (singletons) em Python, então comparar identidade é o idiomático e o mais seguro.'},
 {atencao:'Números pequenos e strings curtas às vezes passam no `is` por causa de cache interno do Python (`a = 256; b = 256; a is b` → True, mas com 257 pode ser False). Nunca use `is` para comparar valores — o comportamento varia.'}
],
caso:{t:'O filtro que não pega nada',
 p:'Um script tenta descartar linhas sem data com `if linha["data"] == None: continue`. Em pandas, valores ausentes viram `NaN`, e o filtro não descarta nada.'},
q:{
 pergunta:'O que está errado e como corrigir?',
 ops:[
  {t:'`NaN` não é `None` — em pandas o teste correto é `pd.isna(valor)`, que cobre NaN, None e NaT',
   ok:true,
   fb:'Isso. São ausências de tipos diferentes: `None` é o nulo do Python, `NaN` é o nulo do NumPy para float, e `NaT` é o de datas. `pd.isna()` cobre os três — e é por isso que existe.'},
  {t:'Trocar `==` por `is`: `if linha["data"] is None`',
   fb:'Corrige a forma de comparar com None, mas não resolve o caso: o valor é `NaN`, não `None`. O `is None` continuaria devolvendo False.'},
  {t:'Converter a coluna para string antes de comparar',
   fb:'Aí o `NaN` viraria a string `"nan"`, e você passaria a comparar texto — funciona por acidente e quebra quando aparecer um valor legítimo escrito assim.'},
  {t:'Usar `if not linha["data"]`',
   fb:'Perigoso: além de NaN, isso também descarta zero, string vazia e `False`, que podem ser valores válidos. O teste de ausência precisa ser explícito.'}
 ],
 reforco:'`==` para valor, `is` para identidade (e para `None`/`True`/`False`). Em pandas, ausência se testa com `pd.isna()` / `.isna()`, nunca com `== None`.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-4', ordem:4, titulo:'*args e **kwargs',
secoes:[
 {p:'Servem para uma função aceitar uma quantidade **variável** de argumentos. `*args` recolhe os posicionais em uma tupla; `**kwargs` recolhe os nomeados em um dicionário.'},
 {t:'Como funciona', codigo:
`def relatorio(titulo, *args, **kwargs):
    print(titulo)     # obrigatório
    print(args)       # tupla com os posicionais extras
    print(kwargs)     # dict com os nomeados extras

relatorio("Vendas", "SP", "RJ", formato="pdf", enviar=True)
# Vendas
# ('SP', 'RJ')
# {'formato': 'pdf', 'enviar': True}`,
  nota:'Os nomes `args` e `kwargs` são só convenção — o que importa é o `*` e o `**`. Mas fuja de renomear: todo mundo lê esses dois na hora.'},
 {t:'O uso que você mais vai encontrar', codigo:
`# repassar argumentos adiante sem enumerá-los
def carregar(caminho, **kwargs):
    return pd.read_csv(caminho, **kwargs)

carregar("v.csv", sep=";", decimal=",", dtype={"cpf": str})

# desempacotar na chamada
config = {"sep": ";", "decimal": ","}
df = pd.read_csv("v.csv", **config)`,
  nota:'O `**` funciona nos dois sentidos: na definição ele **recolhe**; na chamada ele **desempacota**.'},
 {t:'A ordem obrigatória', codigo:
`def f(obrigatorio, opcional=10, *args, so_nomeado=None, **kwargs):
    ...
# posicionais -> com padrão -> *args -> só-nomeados -> **kwargs`},
 {atencao:'Nunca use valor mutável como padrão: `def f(itens=[])` cria a lista **uma vez** e ela persiste entre chamadas. O correto é `def f(itens=None)` e, dentro, `itens = itens or []`.'}
],
caso:{t:'A função de carga que precisa ser flexível',
 p:'Você tem uma função `carregar(caminho)` usada em cinco scripts. Agora um deles precisa de `sep=";"`, outro de `encoding="latin-1"` e um terceiro de `dtype`. Você não quer criar cinco funções nem uma lista enorme de parâmetros.'},
q:{
 pergunta:'Qual é a solução idiomática?',
 ops:[
  {t:'`def carregar(caminho, **kwargs)` e repassar com `pd.read_csv(caminho, **kwargs)` — cada chamada informa só o que precisa',
   ok:true,
   fb:'Exato. A função não precisa conhecer de antemão todas as opções do `read_csv`: ela recolhe o que vier e repassa. Você ganha flexibilidade sem inflar a assinatura nem duplicar código.'},
  {t:'Criar um parâmetro para cada opção possível, com valores padrão',
   fb:'Funciona por um tempo e cresce sem controle: cada nova necessidade vira mais um parâmetro, e a assinatura fica ilegível. Você também acaba replicando a documentação do pandas.'},
  {t:'Receber um dicionário de configuração como parâmetro normal',
   fb:'É bem próximo e aceitável — a diferença é que com `**kwargs` a chamada fica mais natural (`carregar("v.csv", sep=";")` em vez de `carregar("v.csv", {"sep": ";"})`) e o repasse é direto.'},
  {t:'Usar variáveis globais para as opções de cada script',
   fb:'Global torna a função dependente de estado externo invisível: o mesmo código passa a se comportar de formas diferentes conforme o que foi definido antes, e isso é muito difícil de depurar.'}
 ],
 reforco:'`*args` para posicionais variáveis, `**kwargs` para nomeados variáveis. O padrão de repassar `**kwargs` para a função interna é o que torna wrappers flexíveis sem duplicar assinatura.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-5', ordem:5, titulo:'Cópia rasa e cópia profunda',
secoes:[
 {p:'Atribuir não copia. `b = a` cria apenas outro nome para o **mesmo** objeto. Copiar de verdade tem dois níveis, e a diferença só aparece quando há estruturas aninhadas.'},
 {t:'Os três comportamentos', codigo:
`import copy
original = [[1, 2], [3, 4]]

referencia = original                    # mesmo objeto
rasa       = copy.copy(original)         # ou original.copy() / original[:]
profunda   = copy.deepcopy(original)

original[0][0] = 99

print(referencia)  # [[99, 2], [3, 4]]  <- mudou
print(rasa)        # [[99, 2], [3, 4]]  <- mudou também!
print(profunda)    # [[1, 2], [3, 4]]   <- preservada`,
  nota:'A cópia rasa cria uma lista externa nova, mas as listas internas continuam sendo as mesmas — compartilhadas com o original.'},
 {t:'O modelo mental', p:'Pense na cópia rasa como uma **pasta nova com atalhos para os mesmos arquivos**: a pasta é outra, os arquivos são os mesmos. A cópia profunda duplica também os arquivos.'},
 {t:'Quando importa no dia a dia', codigo:
`# pandas: o mesmo conceito
df2 = df              # referência — alterar df2 altera df
df2 = df.copy()       # cópia (profunda por padrão para os dados)
df2 = df.copy(deep=False)   # rasa

# configuração aninhada: caso clássico de deepcopy
config_teste = copy.deepcopy(config_producao)
config_teste["banco"]["host"] = "localhost"   # não afeta produção`},
 {atencao:'`deepcopy` percorre a estrutura inteira e é caro em objetos grandes. Use quando houver aninhamento **e** intenção de modificar; para dados planos, a cópia rasa basta.'}
],
caso:{t:'A configuração que vazou para produção',
 p:'Um script faz `cfg_teste = cfg_prod.copy()` e depois `cfg_teste["banco"]["host"] = "localhost"`. Ao rodar, ele se conecta ao banco local — mas o processo de produção, que roda em seguida no mesmo script, também passa a apontar para localhost.'},
q:{
 pergunta:'Por que isso aconteceu?',
 ops:[
  {t:'`.copy()` é cópia rasa: o dicionário externo é novo, mas o dicionário interno `banco` continua sendo o mesmo objeto nos dois',
   ok:true,
   fb:'Exato. A alteração foi feita **dentro** de um objeto aninhado, que a cópia rasa não duplicou. Para isolar de verdade, o caso pedia `copy.deepcopy(cfg_prod)`.'},
  {t:'`.copy()` não existe para dicionários; o comando não fez nada',
   fb:'Existe e funciona — `dict.copy()` é cópia rasa. Justamente por funcionar parcialmente é que o bug engana: o nível externo realmente fica independente.'},
  {t:'Faltou reatribuir `cfg_prod` depois da alteração',
   fb:'Não houve reatribuição nenhuma: a alteração foi feita direto no objeto interno compartilhado. É a mutação no lugar que propaga o efeito.'},
  {t:'É comportamento esperado de dicionário em Python',
   fb:'O comportamento é esperado da **cópia rasa**, não do dicionário. Com `deepcopy`, o mesmo código produziria o isolamento pretendido.'}
 ],
 reforco:'Estrutura aninhada + intenção de modificar = `copy.deepcopy()`. E lembre que `b = a` não copia nada: cria outro nome para o mesmo objeto.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-6', ordem:6, titulo:'Geradores',
secoes:[
 {p:'Um gerador produz valores **sob demanda**, um de cada vez, em vez de construir a sequência inteira na memória. É a diferença entre imprimir a lista telefônica e ditar um número quando alguém pede.'},
 {t:'Como se cria', codigo:
`# função geradora: usa yield em vez de return
def ler_linhas(caminho):
    with open(caminho) as f:
        for linha in f:
            yield linha.strip()      # entrega uma e pausa

# expressão geradora: parênteses em vez de colchetes
quadrados_lista  = [x**2 for x in range(10_000_000)]   # ~400 MB na memória
quadrados_gerador = (x**2 for x in range(10_000_000))  # alguns bytes`,
  nota:'O `yield` suspende a função e guarda o ponto onde parou. Na próxima solicitação, ela retoma dali.'},
 {t:'O que muda na prática', tabela:{cab:['','Lista','Gerador'],linhas:[
   ['Memória','Toda a sequência','Um item por vez'],
   ['Quando calcula','De uma vez','Sob demanda'],
   ['Percorrer mais de uma vez','Sim','Não — esgota'],
   ['Saber o tamanho (`len`)','Sim','Não'],
   ['Acessar por índice','Sim','Não']
 ]}},
 {t:'Onde isso salva o dia', codigo:
`# arquivo de 8 GB que não cabe na memória
def linhas_validas(caminho):
    for linha in ler_linhas(caminho):
        if linha and not linha.startswith("#"):
            yield linha

total = sum(1 for _ in linhas_validas("enorme.csv"))   # processa sem carregar

# pandas tem o equivalente
for bloco in pd.read_csv("enorme.csv", chunksize=100_000):
    processar(bloco)`},
 {atencao:'Gerador **esgota**: depois de percorrido, uma segunda iteração não devolve nada. Se precisar dos dados duas vezes, materialize com `list(...)` — assumindo que caibam na memória.'}
],
caso:{t:'O arquivo que não cabe na memória',
 p:'Você precisa contar quantas linhas de um CSV de 8 GB têm valor acima de mil. A máquina tem 16 GB de RAM e o `pd.read_csv` completo estoura a memória.'},
q:{
 pergunta:'Qual abordagem resolve?',
 ops:[
  {t:'Ler em blocos com `chunksize` (ou um gerador linha a linha) e acumular a contagem, sem manter tudo em memória',
   ok:true,
   fb:'Isso. O processamento em blocos é o gerador aplicado ao pandas: cada pedaço é carregado, contabilizado e descartado. A memória usada fica proporcional ao bloco, não ao arquivo.'},
  {t:'Aumentar a memória virtual do sistema operacional',
   fb:'Você faria o sistema paginar para disco — funciona no limite e fica lentíssimo. Além disso, não escala: o próximo arquivo será maior.'},
  {t:'Ler com `pd.read_csv` e depois filtrar com `df[df.valor > 1000]`',
   fb:'É exatamente o que já falhou: o `read_csv` completo precisa alocar o arquivo inteiro antes de qualquer filtro. O filtro chega tarde demais.'},
  {t:'Converter para Parquet primeiro e depois ler',
   fb:'Parquet realmente reduz o volume e permite ler só as colunas necessárias — é uma boa otimização. Mas a conversão em si exige ler o arquivo, então você ainda precisa do processamento em blocos para chegar lá.'}
 ],
 reforco:'Quando o dado não cabe na memória, a resposta é sempre processar em fluxo: gerador em Python puro, `chunksize` no pandas, ou empurrar o filtro para a origem.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-7', ordem:7, titulo:'loc e iloc',
secoes:[
 {p:'Os dois selecionam partes de um DataFrame. `loc` trabalha com **rótulo** (o nome do índice e da coluna); `iloc` trabalha com **posição** (0, 1, 2...).'},
 {t:'A diferença em código', codigo:
`df = pd.DataFrame({"valor": [10, 20, 30]}, index=["a", "b", "c"])

df.loc["a"]      # rótulo "a"        -> 10
df.iloc[0]       # posição 0          -> 10

df.loc["a":"c"]  # INCLUI o fim       -> a, b, c   (3 linhas)
df.iloc[0:2]     # EXCLUI o fim       -> a, b      (2 linhas)`,
  nota:'A assimetria do corte é a pegadinha: `loc` inclui o limite final porque trabalha com rótulos; `iloc` exclui, como todo fatiamento posicional do Python.'},
 {t:'O uso mais frequente: filtrar e escolher colunas', codigo:
`# máscara booleana + colunas nomeadas: sempre com loc
df.loc[df["uf"] == "SP", ["cliente", "valor"]]

# atribuição segura (evita SettingWithCopyWarning)
df.loc[df["valor"] < 0, "valor"] = 0

# ERRADO: encadear colchetes pode alterar uma cópia
df[df["valor"] < 0]["valor"] = 0    # não altera o df original`,
  nota:'O encadeamento é o erro mais comum do pandas: o pandas pode devolver uma cópia intermediária, e a atribuição se perde silenciosamente.'},
 {dica:'Regra: se você está nomeando colunas ou usando condição, é `loc`. `iloc` fica para os casos posicionais de verdade — pegar as 5 primeiras linhas, percorrer por índice numérico.'}
],
caso:{t:'A correção que não pega',
 p:'Um colega quer zerar valores negativos e escreveu `df[df["valor"] < 0]["valor"] = 0`. O pandas emite um aviso, o script termina sem erro, mas os valores negativos continuam lá.'},
q:{
 pergunta:'Por que a atribuição não teve efeito?',
 ops:[
  {t:'O encadeamento cria um objeto intermediário que pode ser uma cópia; a atribuição altera essa cópia e não o DataFrame — o correto é `df.loc[df["valor"] < 0, "valor"] = 0`',
   ok:true,
   fb:'Exato. É o famoso `SettingWithCopyWarning`. Com `loc`, a seleção de linha e coluna acontece em **uma única operação**, e o pandas sabe que precisa escrever no objeto original.'},
  {t:'A comparação `< 0` não funciona com float; precisa de `lt(0)`',
   fb:'A comparação funciona normalmente com float. E se o problema fosse esse, a máscara não selecionaria nada — mas o aviso do pandas indica que ele encontrou linhas e escreveu em outro lugar.'},
  {t:'Faltou `inplace=True`',
   fb:'`inplace` existe em métodos como `fillna` e `drop`, não em atribuição por indexação. Aqui a questão é onde a escrita foi parar.'},
  {t:'É preciso reatribuir: `df = df[df["valor"] < 0]["valor"] = 0`',
   fb:'Essa expressão não faria o pretendido — e ainda substituiria o DataFrame inteiro pelo resultado da atribuição. O caminho é a indexação única com `loc`.'}
 ],
 reforco:'Nunca encadeie colchetes para **atribuir**. Selecione linha e coluna de uma vez: `df.loc[condição, "coluna"] = valor`.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-8', ordem:8, titulo:'Valores nulos no pandas',
secoes:[
 {p:'Tratar nulo é decisão de **negócio** disfarçada de decisão técnica. Antes de escolher o método, responda: essa ausência significa zero, significa "não sei", ou significa que a linha não deveria existir?'},
 {t:'Diagnosticar primeiro', codigo:
`df.isna().sum()                    # nulos por coluna
df.isna().mean().round(3)          # proporção por coluna
df[df["valor"].isna()].head(20)    # olhe as linhas: há padrão?`,
  nota:'Olhar as linhas nulas quase sempre revela a causa — uma origem específica, um período, um tipo de registro.'},
 {t:'As opções', tabela:{cab:['Método','O que faz','Quando cabe'],linhas:[
   ['`dropna()`','Remove linhas ou colunas','Ausência inviabiliza a linha'],
   ['`fillna(0)`','Preenche com zero','Ausência realmente significa zero'],
   ['`fillna(média)`','Preenche com estatística','Imputação declarada; distorce a variância'],
   ['`ffill()` / `bfill()`','Propaga o vizinho','Série temporal com continuidade'],
   ['`fillna(por grupo)`','Estatística do próprio grupo','Preserva o contexto'],
   ['Manter NaN','Não faz nada','Agregações já ignoram nulo']
 ]}},
 {t:'Preenchimento por grupo — o mais usado em dados reais', codigo:
`# média da própria loja, em vez da média global
df["valor"] = df.groupby("loja")["valor"].transform(lambda s: s.fillna(s.mean()))

# e marque o que foi imputado, sempre
df["valor_imputado"] = df["valor"].isna()`},
 {erro:'`fillna(0)` como reflexo. Se a ausência não significa zero, você distorce soma, média e todos os indicadores derivados — e ninguém percebe, porque o número continua plausível.'}
],
caso:{t:'A média que caiu 30%',
 p:'Um relatório de ticket médio por loja despencou depois que alguém tratou os nulos da coluna de valor com `fillna(0)`. As lojas afetadas são justamente as que tinham mais registros sem valor preenchido.'},
q:{
 pergunta:'O que aconteceu, e qual seria o tratamento adequado?',
 ops:[
  {t:'Os nulos viraram vendas de R$ 0 e entraram na média, puxando-a para baixo; se a ausência significa "não informado", o correto é manter NaN (o `mean` já ignora) ou imputar por grupo, sempre marcando',
   ok:true,
   fb:'Exato. `mean()` ignora NaN, mas não ignora zero — zero é um valor legítimo que entra na conta. Ao preencher, você transformou "não sei" em "vendeu nada", que é uma afirmação bem diferente.'},
  {t:'O problema é que `fillna` alterou o tipo da coluna',
   fb:'O tipo continua numérico. A distorção não vem de tipo, vem do **significado**: zero é um valor, ausência não é.'},
  {t:'Era melhor usar `dropna()` para remover essas linhas',
   fb:'Pode ser adequado, dependendo do caso — mas também tem efeito colateral: você perde as outras colunas dessas linhas e reduz a base. A escolha depende do que a ausência significa no negócio.'},
  {t:'A média está correta agora; antes é que estava inflada',
   fb:'Isso só valeria se as vendas realmente tivessem sido zero. Como o enunciado descreve valor "não preenchido", tratá-lo como zero é uma suposição — e uma suposição não declarada.'}
 ],
 reforco:'Antes de preencher, pergunte o que a ausência significa. E sempre registre quantas linhas foram imputadas: número tratado sem rastro é número que ninguém consegue defender depois.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-9', ordem:9, titulo:'List comprehension',
secoes:[
 {p:'É a forma idiomática de construir uma lista a partir de outra sequência, em uma linha — substituindo o laço com `append`.'},
 {t:'A tradução', codigo:
`# laço tradicional
resultado = []
for v in valores:
    if v > 0:
        resultado.append(v * 2)

# list comprehension: mesma coisa
resultado = [v * 2 for v in valores if v > 0]
#            ^^^^^  ^^^^^^^^^^^^^^  ^^^^^^^^
#            saída     iteração       filtro`},
 {t:'As variações', codigo:
`[x**2 for x in range(10)]                    # lista
{x**2 for x in range(10)}                    # set
{k: v*2 for k, v in dic.items()}             # dicionário
(x**2 for x in range(10))                    # gerador (sob demanda)

# com if/else — repare que aqui o if vem ANTES do for
["alto" if v > 100 else "baixo" for v in valores]

# aninhada (use com moderação)
[item for sub in listas for item in sub]     # achatar`,
  nota:'A posição do `if` muda: como **filtro**, vai no fim; como **escolha de valor** (if/else), vai antes do `for`.'},
 {atencao:'Comprehension com mais de um nível de aninhamento ou com condição longa fica ilegível. Quando não couber confortavelmente em uma linha, o laço explícito é a escolha melhor — legibilidade vale mais que concisão.'},
 {dica:'Em pandas, comprehension não é o caminho: prefira operação vetorizada. `[x*2 for x in df["v"]]` percorre em Python; `df["v"] * 2` opera no array inteiro.'}
],
caso:{t:'Traduzindo o laço',
 p:'Você quer, a partir de uma lista de dicionários de pedidos, uma lista com os ids apenas dos pedidos pagos acima de mil reais.'},
q:{
 pergunta:'Qual expressão faz isso corretamente?',
 ops:[
  {t:'`[p["id"] for p in pedidos if p["status"] == "pago" and p["valor"] > 1000]`',
   ok:true,
   fb:'Isso. A saída é `p["id"]`, a iteração percorre os pedidos e o filtro ao final elimina o que não interessa. As duas condições combinadas com `and` no mesmo `if` são a forma direta.'},
  {t:'`[p["id"] if p["status"] == "pago" and p["valor"] > 1000 for p in pedidos]`',
   fb:'Isso é erro de sintaxe. O `if` sem `else` antes do `for` não é permitido — nessa posição, o `if` só existe na forma ternária `A if cond else B`, que sempre produz um valor.'},
  {t:'`[p for p in pedidos if p["status"] == "pago"]["id"]`',
   fb:'A comprehension devolve uma **lista** de dicionários, e listas não aceitam indexação por string. Além disso, faltaria o filtro de valor.'},
  {t:'`[p["id"] for p in pedidos].filter(lambda p: p["valor"] > 1000)`',
   fb:'Listas em Python não têm método `.filter` — `filter()` é função embutida e se usa como `filter(func, iterável)`. E, nesse ponto, você já teria perdido o valor, que só existe no dicionário original.'}
 ],
 reforco:'Estrutura: `[saída for item in sequência if filtro]`. Filtro sem else vai no fim; escolha com if/else vai antes do `for`.'
}});

ESTUDO.add('ess-py', {
id:'ess-py-10', ordem:10, titulo:'Iterável e iterador',
secoes:[
 {p:'**Iterável** é aquilo que pode ser percorrido — lista, tupla, dicionário, string, arquivo. **Iterador** é o objeto que faz o percurso, guardando onde parou e entregando o próximo item quando pedido.'},
 {t:'A relação entre os dois', codigo:
`lista = [1, 2, 3]        # iterável
it = iter(lista)         # iterador criado a partir dele

next(it)   # 1
next(it)   # 2
next(it)   # 3
next(it)   # StopIteration — acabou

# o for faz exatamente isso por baixo dos panos:
# chama iter(), depois next() repetidamente, e para no StopIteration`},
 {t:'A diferença que importa', tabela:{cab:['','Iterável','Iterador'],linhas:[
   ['Exemplo','lista, dict, string','gerador, `iter(lista)`, `enumerate(...)`'],
   ['Percorrer 2x','Sim','Não — esgota'],
   ['Guarda posição','Não','Sim'],
   ['Tem `len()`','Geralmente sim','Não'],
   ['Consome memória','Toda a coleção','Só o estado atual']
 ]}},
 {t:'O erro que isso explica', codigo:
`numeros = (x for x in range(5))    # gerador = iterador

print(sum(numeros))    # 10
print(sum(numeros))    # 0   <- esgotou na primeira passagem!

print(list(zip(a, b))) # zip também é iterador: só percorre uma vez`,
  nota:'Esse comportamento é a causa de "meu código funciona na primeira execução e devolve vazio na segunda".'},
 {dica:'Se precisar percorrer duas vezes, materialize: `dados = list(gerador)`. Só faça isso sabendo que o conteúdo cabe na memória — se não couber, reconstrua o gerador.'}
],
caso:{t:'A segunda contagem que dá zero',
 p:'Um script faz `linhas = (l for l in arquivo if l.strip())`, imprime `sum(1 for _ in linhas)` como total, e logo depois tenta `for l in linhas:` para processar. O laço não executa nenhuma vez.'},
q:{
 pergunta:'Por quê, e como corrigir mantendo a economia de memória?',
 ops:[
  {t:'O gerador foi esgotado na contagem; para manter a economia, refaça o gerador antes do laço (ou conte durante o processamento, em vez de antes)',
   ok:true,
   fb:'Exato, e a segunda alternativa é a melhor: contar **durante** o processamento evita percorrer o arquivo duas vezes. Se a contagem tiver mesmo que vir antes, recriar o gerador é o caminho — materializar em lista anularia o motivo de usar gerador.'},
  {t:'Materializar com `linhas = list(linhas)` antes de contar',
   fb:'Resolve o sintoma e devolve o problema original: se o arquivo é grande o bastante para justificar um gerador, carregá-lo inteiro na memória desfaz o propósito.'},
  {t:'O arquivo foi fechado depois da contagem',
   fb:'O enunciado não indica fechamento, e o sintoma seria outro — normalmente um erro de "I/O operation on closed file", não um laço que simplesmente não executa.'},
  {t:'Falta chamar `iter(linhas)` antes do `for`',
   fb:'O `for` já chama `iter()` internamente. E chamar `iter()` num iterador devolve ele mesmo, ainda esgotado — não reinicia nada.'}
 ],
 reforco:'Iterador só percorre uma vez. Se você precisa do dado duas vezes: recrie o gerador, materialize em lista (se couber), ou reorganize o código para fazer tudo em uma passagem.'
}});
