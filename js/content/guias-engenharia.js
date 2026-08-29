/* ═══════════════════════════════════════════════════════════
   DataLab OS · GUIAS DE ENGENHARIA
   Checklists de consulta: o que cada tipo de sistema precisa
   ter de segurança, e a referência de rede/HTTP.
   ═══════════════════════════════════════════════════════════ */

GUIA.add('engenharia', {
id:'guia-seg', titulo:'Segurança por tipo de sistema',
resumo:'O que precisa existir em app, site, API, banco, BI e cloud — checklist de consulta.',
secoes:[
 {t:'A lógica que vale para tudo', p:'Antes dos checklists específicos, quatro princípios cobrem a maior parte dos casos: **menor privilégio** (só a permissão necessária), **defesa em profundidade** (mais de uma barreira, porque uma sempre falha), **falhar fechado** (na dúvida, negue o acesso) e **nada sensível em texto puro** — nem em código, nem em log, nem em URL.'},

 {t:'🌐 Site / aplicação web', passos:[
  '**HTTPS obrigatório** em tudo, com redirecionamento de HTTP para HTTPS.',
  '**Autenticação** com senha forte, hash adequado no armazenamento (nunca senha em texto) e segundo fator quando houver dado sensível.',
  '**Sessão** com expiração, cookie marcado como HttpOnly e Secure.',
  '**Validação no servidor**, sempre — validação no navegador é conveniência, não controle.',
  '**Headers de segurança**: CSP, HSTS, X-Content-Type-Options.',
  '**Nada de segredo no código do front** — tudo que vai para o navegador é público, inclusive chave de API.',
  '**Dependências atualizadas**: boa parte dos incidentes vem de biblioteca desatualizada.'
 ]},
 {atencao:'A regra que mais se viola em BI: colocar chave de API no JavaScript da página. Se está no navegador, qualquer usuário lê com F12.'},

 {t:'🔌 API', passos:[
  '**Autenticação em toda requisição** — HTTP não tem memória entre chamadas.',
  '**Autorização por recurso**: autenticado não significa autorizado a ver aquele registro.',
  '**Rate limiting** para proteger de abuso e de script mal escrito.',
  '**Validação de entrada** com tipo, tamanho e formato — nunca confie no que chega.',
  '**Consultas parametrizadas** para impedir injeção de SQL.',
  '**Mensagem de erro sem vazamento**: erro genérico para o cliente, detalhe no log interno.',
  '**Nada sensível na URL** — query string vai para log de servidor, proxy e histórico.',
  '**Versionamento** para mudar sem quebrar quem consome.',
  '**Token com expiração curta** e renovação, em vez de chave eterna.'
 ]},
 {codigo:
`# ERRADO: dado sensível na URL (vai parar em log e histórico)
GET /api/clientes?cpf=12345678900&token=abc123

# CERTO: identificador no caminho, credencial no cabeçalho
GET /api/clientes/8842
Authorization: Bearer <token>`},

 {t:'🗄️ Banco de dados', passos:[
  '**Sub-rede privada**: banco de produção não fica exposto à internet.',
  '**Security Group / firewall** liberando apenas as origens necessárias, na porta correta.',
  '**Usuário por aplicação**, com permissão mínima — BI lê, ETL escreve só onde precisa.',
  '**Nunca usar o usuário administrador** em aplicação ou integração.',
  '**Criptografia em repouso** (disco) e **em trânsito** (TLS na conexão).',
  '**Backup testado**: backup que nunca foi restaurado não é backup, é esperança.',
  '**Auditoria** de quem acessou o quê, principalmente em dado pessoal.',
  '**Mascaramento** em ambientes de desenvolvimento e homologação — dado real de cliente não sai de produção.'
 ]},
 {erro:'Copiar a base de produção para o ambiente de testes sem mascarar. É o vazamento mais comum em empresa de médio porte — e o mais fácil de evitar.'},

 {t:'📊 BI (Power BI / Tableau)', passos:[
  '**Usuário de serviço dedicado e somente leitura** para as conexões — nunca credencial pessoal.',
  '**Camada de consumo curada**: o BI lê views ou tabelas gold, nunca a origem bruta.',
  '**RLS (segurança em nível de linha)** quando cada usuário deve ver apenas parte dos dados.',
  '**Não trazer colunas sensíveis** ao modelo: se não vai ser usada, não importe. Ocultar não protege.',
  '**Controle de compartilhamento**: quem pode publicar, quem pode exportar, quem pode reutilizar o dataset.',
  '**Field-Level Security na origem** (Salesforce) — vale para API, não só para a tela.',
  '**Revisão periódica de acesso** aos workspaces: gente que saiu da área continua enxergando?'
 ]},
 {dica:'Teste que revela muita coisa: peça a alguém sem permissão para tentar exportar os dados do relatório para Excel. Se conseguir ver o que não deveria, o controle está só no visual.'},

 {t:'☁️ Cloud', passos:[
  '**Roles assumidas** em vez de chaves de acesso permanentes.',
  '**Bucket nunca público**, salvo necessidade explícita e revisada.',
  '**Criptografia habilitada** por padrão no armazenamento.',
  '**Secrets Manager / Key Vault** para credenciais — jamais variável em texto no código.',
  '**CloudTrail ou equivalente** ligado, para ter trilha de auditoria.',
  '**Alerta de orçamento**: custo anormal costuma ser o primeiro sinal de uso indevido.',
  '**Tags por projeto**: sem elas você não sabe de quem é o recurso nem quem responde por ele.'
 ]},

 {t:'🤖 Automação e agentes de IA', passos:[
  '**Credencial própria** para a automação, com escopo mínimo — não a sua.',
  '**Confirmação humana** antes de qualquer ação irreversível.',
  '**Limite de iterações e de custo** no laço de decisão.',
  '**Nada de dado pessoal** enviado à ferramenta de IA sem política aprovada.',
  '**Log de ações**: o que o agente fez, quando e com qual resultado.',
  '**Modo somente leitura** como padrão; escrita apenas onde for indispensável.'
 ]},

 {t:'Os cinco erros que mais aparecem em time de dados', tabela:{cab:['Erro','Correção'],linhas:[
   ['Credencial no código ou em planilha','Variável de ambiente ou cofre de segredos'],
   ['Base de produção copiada para teste','Mascaramento ou dados sintéticos'],
   ['Usuário admin em integração','Usuário dedicado com permissão mínima'],
   ['Campo sensível oculto só no visual','Não importar a coluna, ou aplicar FLS/OLS'],
   ['Acesso concedido "temporariamente"','Data de revisão definida no momento da concessão']
 ]}}
]});

GUIA.add('engenharia', {
id:'guia-http', titulo:'Rede e HTTP — referência rápida',
resumo:'Status codes, o que cada um significa e de quem é a responsabilidade de corrigir.',
secoes:[
 {t:'As famílias de status code', tabela:{cab:['Família','Significado','De quem é o problema'],linhas:[
   ['2xx','Deu certo','—'],
   ['3xx','Redirecionamento','—'],
   ['4xx','O pedido está errado','Seu (cliente)'],
   ['5xx','O servidor falhou','Do servidor']
 ]}},

 {t:'Os que você mais vai encontrar', tabela:{cab:['Código','Nome','O que fazer'],linhas:[
   ['200','OK','Nada, deu certo'],
   ['201','Created','Recurso criado com sucesso'],
   ['400','Bad Request','Corrigir o formato do que você enviou'],
   ['401','Unauthorized','Renovar credencial — você não se identificou'],
   ['403','Forbidden','Ajustar permissão — você é conhecido e não pode'],
   ['404','Not Found','Conferir a URL ou o identificador'],
   ['409','Conflict','Estado conflitante (ex.: duplicidade)'],
   ['422','Unprocessable','Formato certo, conteúdo inválido pela regra de negócio'],
   ['429','Too Many Requests','Backoff exponencial; respeitar Retry-After'],
   ['500','Internal Error','Problema no servidor; reportar com o horário'],
   ['502','Bad Gateway','Intermediário não conseguiu falar com o servidor'],
   ['503','Unavailable','Fora do ar ou sobrecarregado; tentar depois'],
   ['504','Gateway Timeout','O servidor demorou demais para responder']
 ]}},
 {dica:'A dupla que mais confunde: **401 é quem você é** (credencial) e **403 é o que você pode** (permissão). Tratar um como o outro custa horas.'},

 {t:'Classificar o erro pela mensagem', tabela:{cab:['Sintoma','Camada','Primeira verificação'],linhas:[
   ['Timeout / conexão recusada','Rede','Firewall, Security Group, VPN, porta'],
   ['Nome não resolvido (DNS)','Rede','Nome correto? cache de DNS?'],
   ['401','Credencial','Token expirado? usuário certo?'],
   ['403','Permissão','Perfil, permission set, política IAM'],
   ['404','Endereço','URL, versão da API, identificador'],
   ['429','Limite','Volume de chamadas, backoff, lote'],
   ['5xx','Servidor','Página de status do fornecedor, horário do incidente']
 ]}},

 {t:'Anatomia de uma requisição', codigo:
`POST /services/data/v59.0/sobjects/Account   <- método + caminho
Host: empresa.my.salesforce.com               <- destino
Authorization: Bearer 00D5f...                <- credencial (cabeçalho!)
Content-Type: application/json                <- formato do corpo

{ "Name": "ACME", "Industry": "Retail" }      <- corpo

--- resposta ---
HTTP/1.1 201 Created                          <- status
{ "id": "0015f00000ABCDe", "success": true }`},

 {t:'Verbos e o que prometem', tabela:{cab:['Verbo','Faz','Idempotente?'],linhas:[
   ['GET','Lê, não altera','Sim'],
   ['POST','Cria','Não — repetir duplica'],
   ['PUT','Substitui o recurso inteiro','Sim'],
   ['PATCH','Altera alguns campos','Geralmente'],
   ['DELETE','Remove','Sim']
 ]}},
 {atencao:'Se a integração tem retry, a operação precisa ser idempotente — senão o timeout de rede vira registro duplicado. No Salesforce, use upsert por External Id.'}
]});
