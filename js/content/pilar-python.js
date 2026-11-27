/* ═══════════════════════════════════════════════════════════
   PILAR 4 · PYTHON DE PRODUÇÃO
   Acrescenta à trilha `python` o módulo de engenharia:
   o que separa um script que rodou uma vez de um processo
   que roda todo dia sem ninguém olhando.
   ═══════════════════════════════════════════════════════════ */

MODULO.add('python', {
id:'py-1', num:1, mod:'auto', nome:'Python de produção',
resumo:'Idempotência, memória, erro, log, configuração e contrato de dados. O que precisa ser verdade para o seu script rodar sozinho às 3h da manhã e você confiar no resultado às 8h.',
min:60,
consolidado:[
 'Script de produção é idempotente: rodar duas vezes não duplica nada.',
 'Memória estoura por dtype errado antes de estourar por volume.',
 'except Exception: pass transforma falha em dado errado silencioso.',
 'Credencial em código é vazamento com data marcada.',
 'Processo sem validação de saída entrega número errado com pontualidade.'
]});

ESTUDO.add('py-1', {
id:'py-1-u1', ordem:1, titulo:'De script a processo: idempotência',
secoes:[
 {p:'Script você roda e olha o resultado. **Processo** roda sozinho, às vezes falha no meio, e alguém vai reexecutar. A pergunta que define se ele é de produção: *o que acontece se rodar duas vezes?*'},
 {t:'O padrão que duplica', codigo:
`# ❌ roda de novo = dados duplicados
def carregar(df, conn):
    df.to_sql('vendas', conn, if_exists='append', index=False)

# ✅ a janela é apagada antes de ser reescrita
def carregar(df, conn, data_ref):
    with conn.begin():                       # tudo ou nada
        conn.execute(
            text("DELETE FROM vendas WHERE data_ref = :d"),
            {"d": data_ref}
        )
        df.to_sql('vendas', conn, if_exists='append', index=False)`,
  nota:'Isso se chama delete-insert por janela. O resultado final é o mesmo para 1 ou 10 execuções — é isso que idempotência significa.'},
 {t:'As três formas de chegar lá', tabela:{cab:['Estratégia','Como','Quando usar'],linhas:[
   ['Delete-insert','Apaga a janela, reinsere','Carga por período — o caso mais comum'],
   ['Upsert / MERGE','Atualiza se existe, insere se não','Quando há chave natural confiável'],
   ['Marca de processado','Registra o que já foi feito e pula','Processamento item a item, fila']
 ]}},
 {t:'O que mais precisa ser verdade', passos:[
  '**Transação**: o delete e o insert acontecem juntos, ou nenhum dos dois.',
  '**Retomada**: falhou no item 4.000 de 10.000? Reexecutar não refaz os 4.000 nem pula os restantes.',
  '**Registro**: o processo grava em algum lugar que rodou, quando, e quantas linhas tocou.'
 ]},
 {erro:'Delete fora da transação. O processo apaga a janela, quebra no insert, e você fica sem o dado antigo e sem o novo — pior que não ter rodado.'}
],
caso:{t:'A reexecução que dobrou o faturamento',
 p:'Um script diário de carga falhou por timeout às 3h. O analista reexecutou às 8h e o processo terminou com sucesso. Ao meio-dia, o painel mostra o faturamento do dia anterior dobrado.'},
q:{
 pergunta:'Qual é a correção estrutural?',
 ops:[
  {t:'Tornar a carga idempotente: apagar a janela de data antes de inserir, dentro da mesma transação',
   ok:true,
   fb:'Exato, e note que o problema não foi o timeout nem a reexecução — foi o processo não ter sido escrito para suportá-la. Falha em processo automatizado é certeza, não exceção; quem escreve assumindo que vai rodar uma vez só está escrevendo o próximo incidente.'},
  {t:'Impedir reexecução manual do processo',
   fb:'Isso transforma qualquer falha em perda de um dia de dado, e alguém vai reexecutar de todo jeito. A resposta é tornar a reexecução segura, não proibida.'},
  {t:'Aumentar o timeout para que não falhe mais',
   fb:'Trata esta causa e deixa todas as outras — rede, deploy, indisponibilidade. O processo continua duplicando na próxima falha de qualquer natureza.'},
  {t:'Criar uma rotina que detecta e remove duplicidade depois',
   fb:'Limpeza posterior é remendo sobre remendo: ela mesma pode falhar, e no intervalo o número errado já circulou. Corrija na carga.'}
 ],
 reforco:'A primeira pergunta de todo código que vai rodar sozinho: *e se rodar duas vezes?* Se a resposta não for "o mesmo resultado", ainda não está pronto.'
}});

ESTUDO.add('py-1', {
id:'py-1-u2', ordem:2, titulo:'Memória: por que estoura antes do volume',
secoes:[
 {p:'Um CSV de 500 MB pode consumir 4 GB de RAM em um DataFrame. O motivo quase nunca é o número de linhas — é o **tipo** que o pandas escolheu para cada coluna.'},
 {t:'O que o pandas faz por padrão', tabela:{cab:['Coluna','Padrão','Melhor','Economia'],linhas:[
   ['Status (5 valores)','object','category','Até 95%'],
   ['Quantidade (0-200)','int64','int16 / uint8','75% a 87%'],
   ['Valor decimal','float64','float32','50%'],
   ['Data como texto','object','datetime64','Muito, e permite filtro'],
   ['ID numérico','int64','int32','50%']
 ]}},
 {t:'Declarar o tipo na leitura', codigo:
`dtypes = {
    'status':     'category',
    'quantidade': 'int16',
    'valor':      'float32',
    'cliente_id': 'int32',
}

df = pd.read_csv(
    arquivo,
    dtype=dtypes,
    parse_dates=['data_venda'],
    usecols=list(dtypes) + ['data_venda'],   # só o que você usa
)

df.info(memory_usage='deep')     # o número real, não a estimativa`,
  nota:'usecols é o ganho mais barato de todos: coluna que você não lê não ocupa memória nenhuma.'},
 {t:'Quando nem isso resolve: processar em pedaços', codigo:
`total = 0
for pedaco in pd.read_csv(arquivo, chunksize=100_000, dtype=dtypes):
    total += pedaco.loc[pedaco['status'] == 'faturado', 'valor'].sum()

# a memória fica constante, independente do tamanho do arquivo`},
 {dica:'object é o tipo coringa e o mais caro: cada valor é um ponteiro para um objeto Python. Coluna de texto com poucos valores distintos vira category e a conta de memória cai de ordem.'}
],
caso:{t:'O script que morre na máquina e passa no notebook',
 p:'Um processo de consolidação funciona no notebook do analista (32 GB de RAM) e falha com erro de memória no servidor (8 GB). O arquivo de entrada tem 1,2 GB.'},
q:{
 pergunta:'Qual é a primeira ação?',
 ops:[
  {t:'Declarar dtypes e usecols na leitura, medir o consumo real, e se ainda não couber, processar em chunks',
   ok:true,
   fb:'Exato, e nessa ordem porque a primeira medida é barata e costuma resolver: um arquivo de 1,2 GB lido com tipos padrão pode ocupar 8 GB ou mais. Medir com memory_usage="deep" antes e depois transforma a conversa em número, em vez de impressão.'},
  {t:'Pedir aumento de memória do servidor',
   fb:'Pode acabar sendo necessário, mas pedir recurso antes de medir é o reflexo que fica caro na nuvem — e o problema volta quando o arquivo crescer.'},
  {t:'Dividir o arquivo de entrada em partes menores manualmente',
   fb:'Resolve de forma manual o que chunksize faz sozinho, e acrescenta um passo humano a um processo automático.'},
  {t:'Trocar pandas por Polars ou Spark',
   fb:'Ferramentas melhores para volume grande, mas trocar a stack por um problema de tipagem é desproporcional. Avalie depois de medir.'}
 ],
 reforco:'Antes de pedir mais máquina, meça. dtype e usecols costumam cortar a memória em mais de 80% sem mudar uma linha da lógica.'
}});

ESTUDO.add('py-1', {
id:'py-1-u3', ordem:3, titulo:'Tratar erro sem esconder o problema',
secoes:[
 {p:'A linha mais perigosa do Python em produção é `except Exception: pass`. Ela não evita o erro — ela evita que você **saiba** do erro, e entrega dado incompleto como se estivesse completo.'},
 {t:'A diferença', codigo:
`# ❌ o processo "termina com sucesso" tendo perdido metade
for item in itens:
    try:
        processar(item)
    except Exception:
        pass

# ✅ falha prevista é tratada; o resto sobe
falhas = []
for item in itens:
    try:
        processar(item)
    except ValorInvalido as e:          # erro ESPERADO: registra e segue
        log.warning("item %s inválido: %s", item.id, e)
        falhas.append(item.id)
    except ConnectionError:             # transitório: tenta de novo
        raise                           # deixa o retry da camada acima agir

if falhas:
    log.error("%d itens falharam: %s", len(falhas), falhas[:20])
    if len(falhas) > len(itens) * 0.05:
        raise ProcessoIncompleto(f"{len(falhas)} de {len(itens)} falharam")`},
 {t:'As três regras', passos:[
  '**Capture o específico**, nunca Exception genérico — e nunca com pass.',
  '**Distinga** erro de dado (registra e segue) de erro de infraestrutura (sobe ou tenta de novo).',
  '**Defina o limite**: a partir de qual percentual de falha o resultado deixa de ser confiável e o processo deve falhar inteiro.'
 ]},
 {t:'Retry com espera crescente', codigo:
`for tentativa in range(5):
    try:
        return requisicao()
    except (ConnectionError, Timeout) as e:
        if tentativa == 4:
            raise
        espera = 2 ** tentativa + random.uniform(0, 1)   # 1s, 2s, 4s, 8s + jitter
        log.warning("tentativa %d falhou: %s | espera %.1fs", tentativa+1, e, espera)
        time.sleep(espera)`,
  nota:'O jitter aleatório evita que vários processos tentem de novo no mesmo instante e derrubem o serviço justo quando ele está voltando.'},
 {atencao:'Retry só é seguro em operação idempotente. Repetir um POST que cria registro cria registros duplicados — por isso idempotência vem antes de retry.'}
],
caso:{t:'O relatório que estava sempre certo e sempre incompleto',
 p:'Um processo de integração roda há meses "sem erro". Investigando outra coisa, você descobre que ele perde cerca de 8% dos registros por dia, em um try/except que engole qualquer exceção.'},
q:{
 pergunta:'O que você muda?',
 ops:[
  {t:'Capturar exceções específicas, registrar cada falha com identificador e motivo, e fazer o processo falhar quando a taxa de perda passar de um limite definido',
   ok:true,
   fb:'Exato, e o limite é a parte que as pessoas esquecem. Sem ele, você troca "perda silenciosa" por "perda registrada em um log que ninguém lê". O processo precisa recusar-se a terminar com sucesso quando o resultado não é confiável — é isso que faz o problema chegar a alguém.'},
  {t:'Remover o try/except para que qualquer erro interrompa o processo',
   fb:'Vai da perda silenciosa para a parada total por um registro ruim. O meio é tratar erro de dado como esperado e erro de infraestrutura como fatal.'},
  {t:'Registrar as falhas em log e manter o comportamento',
   fb:'Melhor que nada, e insuficiente: log sem alerta nem limite continua invisível. Foi exatamente assim que isso durou meses.'},
  {t:'Reprocessar os registros que falham em uma segunda passada',
   fb:'Útil como complemento, mas sem saber por que falharam você vai reprocessar e falhar de novo — e a causa continua desconhecida.'}
 ],
 reforco:'Erro engolido é dado errado com aparência de certo. Capture o específico, registre com identificador, e defina o limite a partir do qual o processo deve falhar.'
}});

ESTUDO.add('py-1', {
id:'py-1-u4', ordem:4, titulo:'Log em vez de print',
secoes:[
 {p:'`print` serve para você olhando a tela. Quando o processo roda às 3h em um servidor, print não tem nível, não tem hora, não vai para arquivo e não diz de onde veio.'},
 {t:'O mínimo que resolve', codigo:
`import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s %(levelname)-8s %(name)s %(message)s',
    handlers=[
        logging.FileHandler('carga.log', encoding='utf-8'),
        logging.StreamHandler(),
    ],
)
log = logging.getLogger('carga.vendas')

log.info("início | data_ref=%s", data_ref)
log.info("extração | %d linhas em %.1fs", len(df), dur)
log.warning("5 linhas sem cliente_id — enviadas para quarentena")
log.error("falha ao gravar | %s", erro)`,
  nota:'Use %s em vez de f-string no log: a formatação só acontece se aquele nível estiver ativo, e a mensagem fica agrupável por padrão.'},
 {t:'Qual nível usar', tabela:{cab:['Nível','Significa','Exemplo'],linhas:[
   ['DEBUG','Detalhe para investigar','Valor de variável, query montada'],
   ['INFO','Marco normal do processo','Início, fim, contagem de linhas'],
   ['WARNING','Estranho, seguiu em frente','Linha descartada, retry'],
   ['ERROR','Falhou algo que importa','Gravação recusada, API fora'],
   ['CRITICAL','O processo não pode continuar','Credencial inválida']
 ]}},
 {t:'O que todo log de carga precisa dizer', passos:[
  'Quando começou e quando terminou, com duração.',
  'Quantas linhas entraram e quantas saíram — a diferença é a sua validação.',
  'Qual janela de dado foi processada (a data de referência).',
  'Quantas linhas foram descartadas e por quê.',
  'Em caso de falha: em que etapa, com qual identificador.'
 ]},
 {dica:'Nunca registre senha, token ou linha inteira com dado pessoal. Em log, registre o identificador e o motivo — não o conteúdo.'}
],
caso:{t:'A investigação sem rastro',
 p:'O painel está com número errado desde ontem. Você abre o processo de carga: ele usa print em cinco pontos, a saída não é guardada em nenhum lugar, e o agendador só mostra "concluído com código 0".'},
q:{
 pergunta:'O que torna isso investigável na próxima vez?',
 ops:[
  {t:'Logging em arquivo com nível, hora e contagem de linhas por etapa, mais a janela de dado processada e o motivo de cada descarte',
   ok:true,
   fb:'Exato. A contagem por etapa é o que permite achar onde o dado se perdeu: entraram 50.000, saíram 47.300 e o log diz quantas foram descartadas e por quê. Sem esses números, toda investigação de divergência começa do zero.'},
  {t:'Redirecionar a saída do print para um arquivo no agendador',
   fb:'Melhora um pouco e você fica sem nível, sem hora confiável e sem estrutura. É meio caminho para um custo quase igual ao de fazer certo.'},
  {t:'Acrescentar try/except com mensagem de erro mais clara',
   fb:'Ajuda quando falha, e aqui o processo **não** falhou: terminou com código 0 e dado errado. O rastro precisa existir no caminho de sucesso também.'},
  {t:'Instalar uma ferramenta de monitoramento no servidor',
   fb:'Monitoramento de infraestrutura mostra CPU e memória, não quantas linhas sua carga descartou. O log de aplicação é insubstituível.'}
 ],
 reforco:'Log de carga é instrumento de auditoria, não de depuração. Linhas de entrada, de saída e de descarte, com a janela processada — isso responde 80% das divergências.'
}});

ESTUDO.add('py-1', {
id:'py-1-u5', ordem:5, titulo:'Configuração e credencial fora do código',
secoes:[
 {p:'Senha no código vai para o Git, e o Git tem histórico. Trocar a senha depois não apaga a que ficou no commit — ela continua lá para quem tiver acesso ao repositório, hoje ou em três anos.'},
 {t:'O certo, do mais simples ao mais robusto', tabela:{cab:['Onde','Como','Quando'],linhas:[
   ['Variável de ambiente','os.environ','Sempre o mínimo'],
   ['Arquivo .env (fora do Git)','python-dotenv','Desenvolvimento local'],
   ['Cofre gerenciado','AWS Secrets Manager, Key Vault','Produção'],
   ['Role / identidade','A máquina tem a permissão','O melhor: não há credencial']
 ]}},
 {t:'O padrão', codigo:
`import os

def obrigatorio(nome: str) -> str:
    valor = os.environ.get(nome)
    if not valor:
        raise RuntimeError(f"variável de ambiente ausente: {nome}")
    return valor

DB_HOST  = obrigatorio('DB_HOST')
DB_SENHA = obrigatorio('DB_SENHA')
LOTE     = int(os.environ.get('LOTE', '10000'))     # com padrão

# .gitignore:
#   .env
#   *.pem
#   credentials.json`,
  nota:'Falhar na partida por falta de variável é melhor que falhar no meio da carga. Valide a configuração antes da primeira linha de trabalho.'},
 {t:'O que mais não deve ficar cravado no código', passos:[
  'Caminho de pasta da sua máquina (C:\\Users\\...).',
  'Nome de servidor e endpoint interno.',
  'Data fixa — hoje funciona, no mês que vem não.',
  'Limite e tamanho de lote que você vai querer ajustar sem alterar o código.',
  'E-mail de destinatário de notificação.'
 ]},
 {erro:'Se uma credencial já foi comitada, trocar o arquivo não basta: ela precisa ser **revogada e substituída** no serviço. Reescrever histórico ajuda, mas assuma que já foi lida.'}
],
caso:{t:'O script herdado',
 p:'Você recebe um script que funciona e precisa colocá-lo no agendador. Abrindo o arquivo, encontra a senha do banco em texto, o caminho C:\\Users\\antigo\\dados e a data de corte fixa em "2026-01-01". O repositório é compartilhado com o time.'},
q:{
 pergunta:'Em que ordem você resolve?',
 ops:[
  {t:'Revogar e trocar a credencial exposta primeiro, depois mover senha, caminho e data para variáveis de ambiente com validação na partida',
   ok:true,
   fb:'Exato, e a ordem importa: a credencial já está no histórico do Git e precisa ser considerada vazada agora, não depois do refactor. Trocar a senha é a ação urgente; externalizar a configuração é a que evita a repetição.'},
  {t:'Mover tudo para um arquivo .env e adicionar ao .gitignore',
   fb:'É o passo certo para o futuro e não trata o presente: a senha antiga continua no histórico e continua válida. Revogue antes.'},
  {t:'Colocar no agendador e tratar a configuração depois',
   fb:'Agendar com data de corte fixa significa que o processo vai produzir resultado errado silenciosamente a partir do próximo período.'},
  {t:'Reescrever o histórico do Git para apagar a senha',
   fb:'Pode ser parte da limpeza, mas é o passo mais caro e menos eficaz: quem clonou já tem. Revogar a credencial é o que de fato encerra o risco.'}
 ],
 reforco:'Credencial exposta se revoga primeiro e se externaliza depois. E configuração que muda — data, limite, caminho — nunca mora no código.'
}});

ESTUDO.add('py-1', {
id:'py-1-u6', ordem:6, titulo:'As armadilhas do pandas que corrompem em silêncio',
secoes:[
 {p:'Pandas raramente dá erro quando você faz algo errado. Ele devolve um resultado — e é isso que torna essas armadilhas perigosas.'},
 {t:'1 · merge que multiplica linhas', codigo:
`# a dimensão tem o cliente 10 duplicado → cada venda vira duas
vendas = vendas.merge(clientes, on='cliente_id', how='left')

# ✅ declare o que você espera e deixe o pandas te avisar
vendas = vendas.merge(
    clientes, on='cliente_id', how='left',
    validate='many_to_one',       # levanta erro se a direita tiver duplicata
    indicator=True                # coluna _merge: left_only mostra o que não casou
)
print(len(vendas))                 # confira ANTES e DEPOIS`,
  nota:'validate="many_to_one" é a linha que transforma um bug silencioso de faturamento dobrado em uma exceção na hora do merge.'},
 {t:'2 · chained indexing', codigo:
`# ❌ pode alterar uma cópia: o original não muda, e nenhum erro aparece
df[df['uf'] == 'SP']['bonus'] = 100

# ✅ uma operação só, em .loc
df.loc[df['uf'] == 'SP', 'bonus'] = 100`},
 {t:'3 · agregação que descarta nulo sem avisar', codigo:
`df['valor'].sum()        # ignora NaN silenciosamente
df['valor'].mean()       # média sobre os não-nulos — denominador diferente!

# ✅ saiba o tamanho do buraco antes de agregar
print(df['valor'].isna().sum(), 'nulos de', len(df))`,
  nota:'Média sobre coluna com 30% de nulos não é a média do conjunto. É a média de 70% dele, apresentada como se fosse do todo.'},
 {t:'4 · tipo que destrói o dado na leitura', tabela:{cab:['Situação','O que acontece'],linhas:[
   ['CPF/CNPJ como número','Perde o zero à esquerda, vira float'],
   ['Data em formato brasileiro','05/03 lido como 3 de maio'],
   ['Decimal com vírgula','Coluna inteira vira texto, soma dá erro'],
   ['ID muito grande','float64 perde precisão acima de 2^53']
 ]}},
 {dica:'Depois de todo merge e todo filtro, imprima len(df). Mudança inesperada na contagem de linhas é o sinal mais rápido de que algo multiplicou ou sumiu.'}
],
caso:{t:'O faturamento que dobrou sem venda nova',
 p:'Após incluir a região do cliente no relatório, o faturamento total subiu 60%. A query de origem está certa; o número só muda depois do passo de enriquecimento em Python.'},
q:{
 pergunta:'Qual é a causa quase certa?',
 ops:[
  {t:'A tabela de clientes tem registros duplicados por cliente_id e o merge multiplicou as linhas de venda',
   ok:true,
   fb:'Exato, e esse é o bug de pandas mais comum em relatório. Um left join com a direita duplicada aumenta a contagem de linhas, e a soma cresce junto. validate="many_to_one" no merge e um len(df) antes e depois teriam parado isso na primeira execução.'},
  {t:'O join deveria ser inner em vez de left',
   fb:'O tipo de join muda quais linhas sobrevivem, não multiplica — e inner reduziria o total, não aumentaria em 60%.'},
  {t:'Há valores nulos na coluna de valor sendo tratados como zero',
   fb:'Nulo tratado como zero diminui o total ou o mantém. Não explica crescimento.'},
  {t:'A coluna de valor foi lida como texto e está concatenando',
   fb:'Concatenação de texto produziria erro na soma ou um resultado absurdo, não um aumento proporcional e plausível de 60%.'}
 ],
 reforco:'Total cresceu depois de um merge? Verifique duplicata na tabela da direita antes de qualquer outra hipótese. Declare validate e confira len(df) nos dois lados.'
}});

ESTUDO.add('py-1', {
id:'py-1-u7', ordem:7, titulo:'Consumir API sem derrubar nada',
secoes:[
 {p:'Chamar uma API em um notebook é fácil. Chamar 40 mil vezes em um processo diário exige paginação, limite de taxa, timeout e retry — e nessa ordem de importância.'},
 {t:'Os quatro cuidados', tabela:{cab:['Cuidado','Sem ele'],linhas:[
   ['Paginação','Você pega 200 registros e acha que são todos'],
   ['Rate limit (429)','Seu IP é bloqueado no meio da carga'],
   ['Timeout','Uma requisição pendurada trava o processo por horas'],
   ['Retry com backoff','Falha transitória de rede derruba a carga inteira']
 ]}},
 {t:'O esqueleto', codigo:
`import requests, time

sessao = requests.Session()
sessao.headers['Authorization'] = f"Bearer {token}"

def paginar(url, params):
    pagina, registros = 1, []
    while True:
        r = sessao.get(url, params={**params, 'page': pagina}, timeout=30)

        if r.status_code == 429:                       # limite de taxa
            espera = int(r.headers.get('Retry-After', 60))
            log.warning("429 | aguardando %ds", espera)
            time.sleep(espera)
            continue                                    # repete a MESMA página

        r.raise_for_status()
        dados = r.json().get('records', [])
        if not dados:
            break

        registros.extend(dados)
        log.info("pág %d | +%d | total %d", pagina, len(dados), len(registros))
        pagina += 1

        if pagina > 10_000:                             # trava de segurança
            raise RuntimeError("paginação não terminou — possível laço infinito")

    return registros`,
  nota:'O "continue" depois do 429 é essencial: ele repete a página que falhou. Incrementar a página ali faria você perder um bloco inteiro de registros em silêncio.'},
 {t:'Dois detalhes que evitam incidente', passos:[
  '**Session reutilizada**: mantém a conexão aberta e reduz muito o custo de handshake em milhares de chamadas.',
  '**Trava de laço**: toda paginação precisa de um limite máximo. API que devolve sempre a mesma página existe, e sem trava o processo roda até acabar o disco de log.'
 ]},
 {atencao:'Honre o Retry-After quando o serviço o envia. Ignorar e tentar de novo imediatamente é o caminho mais rápido para ter a chave bloqueada — e para causar no fornecedor o efeito de um ataque.'}
],
caso:{t:'A integração que trouxe só parte',
 p:'Uma integração com a API do CRM traz 200 registros por execução, mas o sistema tem 15 mil. O código faz uma única chamada GET e processa a resposta. O log não mostra erro.'},
q:{
 pergunta:'O que está acontecendo?',
 ops:[
  {t:'A API pagina a resposta e o código lê só a primeira página — é preciso iterar até a última e registrar o total acumulado',
   ok:true,
   fb:'Exato, e o motivo de passar despercebido é que não há erro: a API respondeu 200 OK com o que foi pedido. Esse é o modo de falha típico de integração — dado incompleto que parece completo. Registrar o total acumulado no log é o que faria a diferença entre 200 e 15.000 saltar aos olhos.'},
  {t:'A chave de acesso tem permissão limitada a 200 registros',
   fb:'Permissão restringe por tipo de objeto ou campo, não por contagem arbitrária. 200 é tamanho de página padrão em muitas APIs.'},
  {t:'A API está com rate limit e cortando a resposta',
   fb:'Rate limit devolve 429 e recusa a chamada — não entrega uma resposta parcial com status de sucesso.'},
  {t:'Os outros registros não atendem ao filtro aplicado',
   fb:'Possível, e o número 200 exato é suspeito demais: contagem redonda igual ao page size padrão aponta para paginação, não para filtro.'}
 ],
 reforco:'Resultado exatamente redondo (100, 200, 1000) em integração é sinal de paginação, não de coincidência. Itere até o fim e registre o total acumulado.'
}});

ESTUDO.add('py-1', {
id:'py-1-u8', ordem:8, titulo:'Contrato de dados: validar entrada e saída',
secoes:[
 {p:'Seu processo não controla a origem. O fornecedor renomeia uma coluna, muda o formato da data, começa a mandar nulo onde nunca havia — e o seu código roda, porque nada disso é erro de sintaxe.'},
 {t:'Validar a entrada antes de processar', codigo:
`ESPERADO = {'cliente_id', 'data_venda', 'valor', 'status'}

def validar_entrada(df):
    faltando = ESPERADO - set(df.columns)
    if faltando:
        raise ValueError(f"colunas ausentes na origem: {faltando}")

    if df.empty:
        raise ValueError("origem veio vazia — não processar")

    nulos = df['cliente_id'].isna().sum()
    if nulos:
        raise ValueError(f"{nulos} linhas sem cliente_id")

    if not pd.api.types.is_numeric_dtype(df['valor']):
        raise TypeError("coluna valor não é numérica — verifique separador decimal")

    fora = df.loc[(df['valor'] < 0) | (df['valor'] > 1_000_000)]
    if len(fora):
        log.warning("%d valores fora da faixa esperada", len(fora))`},
 {t:'Validar a saída antes de publicar', codigo:
`def validar_saida(entrada, saida, data_ref):
    perda = 1 - len(saida) / len(entrada)
    if perda > 0.05:
        raise ValueError(f"perda de {perda:.1%} entre entrada e saída")

    if saida['venda_id'].duplicated().any():
        raise ValueError("chave duplicada na saída")

    if saida['data_venda'].max() > pd.Timestamp(data_ref):
        raise ValueError("saída contém data futura em relação à referência")

    log.info("validação ok | %d → %d linhas", len(entrada), len(saida))`,
  nota:'Validação de saída é o que impede número errado de chegar ao painel. É a última porta antes de alguém decidir com base naquilo.'},
 {t:'O princípio', p:'**Falhe ruidosamente na origem, não silenciosamente no destino.** Um processo que para com mensagem clara às 3h custa uma reexecução. Um processo que entrega dado errado às 3h custa uma decisão errada às 10h — e a confiança de quem usa o painel.'},
 {dica:'Registre na própria base os metadados da carga: data de referência, horário de execução e contagem de linhas. Quando alguém questionar o número, a resposta está a uma query de distância.'}
],
caso:{t:'A coluna que o fornecedor renomeou',
 p:'O parceiro mudou "valor_total" para "valorTotal" na API. Seu processo usa .get() com padrão zero para ler o campo. Ele rodou normalmente, sem erro, e o painel mostrou faturamento zerado para todo o dia.'},
q:{
 pergunta:'Qual proteção teria evitado isso?',
 ops:[
  {t:'Validar o contrato na entrada — presença das colunas esperadas e tipo de cada uma — e falhar antes de processar',
   ok:true,
   fb:'Exato. O .get() com padrão zero transformou "campo ausente" em "valor zero", que é um dado válido e indistinguível de uma venda sem valor. Validar o contrato na entrada converte uma mudança do fornecedor em falha imediata e clara, em vez de um dia inteiro de faturamento zerado.'},
  {t:'Validar a saída comparando o total com o do dia anterior',
   fb:'Boa defesa adicional e detecta tarde: o processamento inteiro já rodou sobre dado quebrado. Valide na entrada primeiro; mantenha isso como segunda camada.'},
  {t:'Pedir ao parceiro que avise antes de mudar a API',
   fb:'Correto como processo e insuficiente como proteção — vai falhar justamente no dia em que não avisarem. Validação não depende de ninguém cumprir combinado.'},
  {t:'Usar nomes de coluna insensíveis a maiúsculas no código',
   fb:'Resolve este caso específico e não o próximo: campo removido, tipo trocado, nulo onde não havia. A proteção precisa ser o contrato, não a grafia.'}
 ],
 reforco:'Campo ausente lido com padrão zero vira dado plausível e errado. Valide colunas, tipos e faixas na entrada, e a relação entrada→saída antes de publicar.'
}});
