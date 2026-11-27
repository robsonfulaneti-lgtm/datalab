/* ═══════════════════════════════════════════════════════════
   PILAR 2 · CLOUD E AWS
   Inclui load balancer, escala, rede, custo e os serviços
   que aparecem em qualquer conversa de infraestrutura.
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'cloud', nome:'Cloud e AWS', icone:'☁️', cor:'#ffc857',
resumo:'Como a infraestrutura funciona hoje: balanceamento, escala, rede, serviços gerenciados e custo. O vocabulário que falta para você discutir infraestrutura de igual para igual.',
modulos:[
 {id:'escala', nome:'Escala e balanceamento', desc:'Load balancer, horizontal x vertical, cache'},
 {id:'servicos', nome:'Serviços AWS', desc:'EC2, Lambda, S3, RDS, Redshift'},
 {id:'rede', nome:'Rede e segurança', desc:'VPC, Security Group, IAM'},
 {id:'custo', nome:'Custo e operação', desc:'O que faz a fatura crescer'}
],
questoes:[], casos:[]
});

MODULO.add('cloud', {
id:'cld-1', num:1, mod:'escala', nome:'Escala, balanceamento e rede',
resumo:'Load balancer, escala horizontal, cache e rede privada — os conceitos que aparecem toda vez que alguém diz "o sistema está lento" ou "o BI não conecta".',
min:55,
consolidado:[
 'Load balancer distribui carga e permite escalar horizontalmente sem downtime.',
 'Escalar horizontal exige aplicação stateless: sessão fora da memória do servidor.',
 'Antes de escalar, descubra onde está a fila — mais servidores não curam gargalo de banco.',
 'Timeout e conexão recusada são rede; usuário inválido é credencial.',
 'Em nuvem, custo é consequência de decisão técnica — e é métrica de engenharia.'
]});

ESTUDO.add('cld-1', {
id:'cld-1-u1', ordem:1, titulo:'Load balancer: o que é e por que existe',
secoes:[
 {p:'Quando uma aplicação recebe mais requisições do que um servidor aguenta, há duas saídas: colocar uma máquina maior (**escala vertical**) ou várias máquinas iguais dividindo o trabalho (**escala horizontal**). A segunda precisa de alguém organizando quem atende quem — esse alguém é o **load balancer**.'},
 {t:'O que ele faz, além de dividir', passos:[
  '**Distribui** as requisições entre os servidores disponíveis.',
  '**Health check**: testa cada servidor periodicamente e tira da rotação quem não responde — a aplicação continua no ar com uma máquina caída.',
  '**Deploy sem downtime**: tira um servidor da rotação, atualiza, devolve, repete.',
  '**Encerra o TLS**: o certificado HTTPS fica nele, e não em cada servidor.'
 ]},
 {t:'As estratégias de distribuição', tabela:{cab:['Estratégia','Como escolhe','Quando usar'],linhas:[
   ['Round robin','Reveza em ordem','Servidores iguais, requisições parecidas'],
   ['Least connections','Quem tem menos conexões abertas','Requisições de duração desigual'],
   ['IP hash','Sempre o mesmo servidor por origem','Quando precisa de afinidade de sessão'],
   ['Weighted','Proporcional à capacidade','Servidores de tamanhos diferentes']
 ]}},
 {t:'As camadas', p:'**Layer 4** distribui olhando só IP e porta — rápido e cego ao conteúdo. **Layer 7** entende HTTP e pode rotear por caminho (`/api` para um grupo, `/relatorios` para outro) ou por cabeçalho. Na AWS, o *Application Load Balancer* é camada 7; o *Network Load Balancer*, camada 4.'},
 {atencao:'A armadilha clássica: se cada servidor guardar a sessão na própria memória, o usuário que cair em outro servidor na requisição seguinte "perde o login". Por isso aplicações que escalam guardam sessão em lugar compartilhado (Redis, por exemplo) — isso se chama ser **stateless**.'}
],
caso:{t:'O dashboard que trava no fechamento',
 p:'Todo início de mês o dashboard executivo demora 30 segundos para carregar; nos outros dias abre em 3. A infraestrutura é a mesma o mês inteiro. A fonte é um banco analítico que o time de finanças também usa intensamente no fechamento.'},
q:{
 pergunta:'Colocar um load balancer resolve?',
 ops:[
  {t:'Não — o gargalo é a concorrência no banco, não a capacidade de distribuir requisições; a saída é camada agregada, cache ou separar as cargas',
   ok:true,
   fb:'Exato. Load balancer resolve excesso de requisições **na camada de aplicação**. Aqui há contenção no banco: várias consultas pesadas disputando o mesmo recurso num período específico. Distribuir entre mais servidores só faria chegar mais consultas ao mesmo banco saturado.'},
  {t:'Sim — mais servidores atendendo significa resposta mais rápida',
   fb:'Esse raciocínio trata "lento" como sinônimo de "falta servidor". Antes de adicionar capacidade é preciso descobrir **onde está a fila**. Se é no banco, multiplicar as máquinas na frente piora: mais conexões concorrendo pelo mesmo recurso limitado.'},
  {t:'Sim, com round robin, que distribui a carga ao longo do mês',
   fb:'Round robin distribui entre servidores **no mesmo instante** — não distribui carga ao longo do tempo. Espalhar trabalho no tempo é papel de agendamento e janela de processamento.'},
  {t:'Não, o problema é o relatório; basta reduzir visuais',
   fb:'Ajuda no tempo de carga, mas não explica a sazonalidade. Se o mesmo relatório abre em 3 segundos no dia 20 e em 30 no dia 2, o que mudou não foi o relatório. Persiga a variável que mudou.'}
 ],
 reforco:'Antes de escalar, descubra onde está a fila. Se o gargalo é o banco, adicionar servidores de aplicação não ajuda — e pode piorar.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u2', ordem:2, titulo:'Horizontal, vertical e elasticidade',
secoes:[
 {p:'**Vertical** é trocar a máquina por uma maior: mais CPU, mais memória. **Horizontal** é somar máquinas iguais. A diferença parece sutil e define o teto do seu sistema.'},
 {t:'A comparação', tabela:{cab:['','Vertical','Horizontal'],linhas:[
   ['Como','Máquina maior','Mais máquinas'],
   ['Complexidade','Baixa — nada muda no código','Alta — precisa ser stateless'],
   ['Teto','Existe: a maior máquina disponível','Praticamente não existe'],
   ['Downtime para escalar','Geralmente sim','Não'],
   ['Tolerância a falha','Nenhuma — uma máquina, um ponto de falha','Boa — perde uma, continua'],
   ['Custo','Cresce de forma desproporcional','Cresce proporcional']
 ]}},
 {t:'Elasticidade: o que a nuvem realmente trouxe', p:'O ganho central da nuvem não é escalar — data center também escala. É **encolher**. Você sobe 10 máquinas na Black Friday e volta para 2 na terça-feira, pagando pelas 10 só nas horas em que existiram. Em infraestrutura própria, você compra para o pico e paga por ele o ano inteiro.'},
 {t:'O que precisa ser verdade para escalar horizontalmente', passos:[
  'Sessão fora da memória do servidor (Redis, banco, token).',
  'Arquivos em armazenamento compartilhado (S3), não em disco local.',
  'Nada de estado em variável de processo entre requisições.',
  'Processos agendados com controle de concorrência — senão as 10 máquinas rodam o mesmo job 10 vezes.'
 ]},
 {erro:'Subir uma segunda instância de uma aplicação que guarda estado em memória e tratar o comportamento errático como "bug intermitente". O bug é a premissa: ela nunca foi feita para rodar em duas.'}
],
caso:{t:'O job que rodou dez vezes',
 p:'A empresa escalou a aplicação de 1 para 10 instâncias atrás de um load balancer. Na manhã seguinte, o relatório diário chegou por e-mail dez vezes para cada destinatário, e a tabela de consolidação ficou com dados multiplicados.'},
q:{
 pergunta:'O que aconteceu?',
 ops:[
  {t:'O agendador roda dentro da aplicação, então cada uma das 10 instâncias executou o job; é preciso um orquestrador externo ou um mecanismo de eleição de líder',
   ok:true,
   fb:'Exato — e é um dos efeitos colaterais mais comuns de escalar horizontalmente. Processo agendado embutido na aplicação pressupõe instância única. A correção é tirar o agendamento de dentro da app: orquestrador externo, serviço de agendamento da nuvem, ou *lock* distribuído que garanta um executor só.'},
  {t:'O load balancer duplicou as requisições entre as instâncias',
   fb:'Load balancer **distribui**, não duplica: cada requisição vai para uma instância só. O problema não veio de requisição externa — veio de um gatilho interno que existe em cada cópia.'},
  {t:'Erro de configuração do servidor de e-mail',
   fb:'O e-mail foi sintoma, não causa. A tabela de consolidação também multiplicou, o que mostra que o processamento rodou dez vezes — não que o envio repetiu.'},
  {t:'Faltou aumentar o banco junto com a aplicação',
   fb:'Capacidade do banco não tem relação com a execução repetida. Mesmo com um banco enorme, dez execuções do mesmo job produzem dados multiplicados.'}
 ],
 reforco:'Ao escalar horizontalmente, pergunte: **o que neste sistema pressupõe existir só um?** Agendador, cache em memória, arquivo em disco local, contador — todos quebram na segunda instância.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u3', ordem:3, titulo:'EC2, Lambda e containers',
secoes:[
 {p:'São três formas de rodar código na nuvem, com modelos de custo e operação bem diferentes.'},
 {t:'A comparação', tabela:{cab:['','EC2','Lambda','Container (ECS/Fargate)'],linhas:[
   ['O que é','Máquina virtual','Função por evento','Aplicação empacotada'],
   ['Você gerencia','SO, libs, app','Só o código','A imagem'],
   ['Paga por','Tempo ligado','Execução e duração','Tempo de execução da tarefa'],
   ['Ocioso custa','Sim','Não','Depende do modo'],
   ['Tempo máximo','Sem limite','15 minutos','Sem limite'],
   ['Partida a frio','Não','Sim (cold start)','Pequena'],
   ['Bom para','Processo contínuo, ambiente específico','Evento curto e esporádico','Quase tudo no meio']
 ]}},
 {t:'As três perguntas que decidem', passos:[
  '**Com que frequência roda?** Contínuo tende a EC2 ou container; esporádico, a Lambda.',
  '**Quanto dura cada execução?** Acima de 15 minutos, Lambda está fora.',
  '**Precisa de estado entre execuções?** Lambda é efêmera por natureza.'
 ]},
 {t:'Serverless não é "sem servidor"', p:'Existe servidor — você só não o administra. O que muda é o modelo: você entrega a função, a nuvem decide onde executar, escala sozinha e cobra por execução. O preço disso é menos controle do ambiente e a partida a frio na primeira chamada depois de um período parado.'},
 {dica:'Para pipeline de dados, o padrão mais comum hoje: Lambda para eventos curtos (arquivo chegou, converte), container ou serviço de batch para o processamento pesado, e orquestrador coordenando.'}
],
caso:{t:'Dois processos para colocar na nuvem',
 p:'Processo A: converter um CSV para Parquet sempre que um arquivo chega no S3 — cerca de 20 vezes por dia, 40 segundos cada. Processo B: reconciliação mensal de 200 milhões de linhas, aproximadamente 3 horas.'},
q:{
 pergunta:'Onde você coloca cada um?',
 ops:[
  {t:'A em Lambda, disparada pelo evento do S3; B em container ou serviço de batch, porque 3 horas ultrapassa o limite da Lambda',
   ok:true,
   fb:'Correto pelos dois critérios certos: gatilho por evento com execução curta é exatamente o desenho da Lambda, e o teto de 15 minutos elimina o processo B. Para o B, uma instância que sobe, processa e é desligada ao final evita pagar por máquina ociosa o mês inteiro.'},
  {t:'Os dois em Lambda, quebrando o B em partes menores',
   fb:'É tecnicamente possível e às vezes é certo — mas você acrescenta orquestração, controle de estado entre pedaços e tratamento de falha parcial. Para um job mensal, essa complexidade raramente compensa. Simplicidade também é critério.'},
  {t:'Os dois em EC2, para ter controle do ambiente',
   fb:'No processo A você pagaria por uma máquina ligada 24h para executar 13 minutos de trabalho por dia. É desperdício, e ainda te obriga a manter SO e dependências.'},
  {t:'A em EC2 por ser frequente; B em Lambda por ser raro',
   fb:'Aqui a frequência foi usada sozinha. O que inverte a decisão é a **duração**: 3 horas simplesmente não roda em Lambda. Avalie frequência, duração e estado juntos.'}
 ],
 reforco:'Evento + execução curta + sem estado → Lambda. Processo longo ou contínuo → container ou EC2. E o teto de 15 minutos decide sozinho muitos casos.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u4', ordem:4, titulo:'S3, RDS e Redshift: onde o dado mora',
secoes:[
 {p:'Três lugares diferentes para guardar dado, com propósitos que não se substituem.'},
 {t:'Cada um serve para quê', tabela:{cab:['Serviço','O que é','Use para'],linhas:[
   ['S3','Armazenamento de objetos (arquivos)','Data lake, backup, arquivos brutos, Parquet'],
   ['RDS','Banco relacional gerenciado','Aplicação transacional (Postgres, MySQL, SQL Server)'],
   ['Redshift','Data warehouse colunar','Análise sobre grande volume, muitos usuários de BI'],
   ['Athena','SQL direto sobre arquivos no S3','Consulta esporádica sem cluster'],
   ['Glue Catalog','Catálogo de metadados','Dar esquema aos arquivos do S3']
 ]}},
 {t:'A diferença que mais confunde: RDS x Redshift', p:'Os dois falam SQL e parecem intercambiáveis. Não são. **RDS** é orientado a linha, otimizado para muitas operações pequenas — gravar um pedido, ler um cliente. **Redshift** é colunar, otimizado para varrer milhões de linhas somando poucas colunas. Rodar relatório analítico no RDS de produção derruba a aplicação; rodar gravação transacional no Redshift é lento e caro.'},
 {t:'O desenho típico de um pipeline', codigo:
`ORIGEM (RDS / Salesforce / API)
        ↓  extração incremental
S3 · camada raw          ← bruto, imutável, permite reprocessar
        ↓  limpeza e padronização (Glue / Lambda / container)
S3 · camada curated      ← Parquet, particionado por data do evento
        ↓  modelagem dimensional
S3 gold  ou  Redshift    ← pronto para consumo
        ↓
Power BI / Tableau`,
  nota:'A camada raw imutável é o que torna qualquer erro de regra recuperável: você reprocessa a partir dela em vez de pedir os dados de novo à origem.'},
 {atencao:'Apontar o BI direto para o banco transacional da operação é o erro que mais derruba sistema em fechamento. Entre os dois, uma camada analítica.'}
],
caso:{t:'O BI que derrubou o sistema de vendas',
 p:'Um relatório novo foi publicado apontando direto para o banco de produção do sistema de vendas. Na primeira segunda-feira, com 30 pessoas abrindo o relatório ao mesmo tempo, o sistema de vendas ficou lento e travou pedidos.'},
q:{
 pergunta:'Qual é a correção estrutural?',
 ops:[
  {t:'Criar uma camada analítica separada — réplica de leitura ou data warehouse — e apontar o BI para lá, nunca para o banco transacional',
   ok:true,
   fb:'Exato. Consulta analítica varre muitas linhas e segura recursos; o banco transacional é feito para operações pequenas e rápidas. Separar as cargas é o que impede que um relatório impeça a empresa de vender. Réplica de leitura é o caminho mais barato; warehouse é o mais completo.'},
  {t:'Limitar o número de usuários simultâneos do relatório',
   fb:'Isso administra o sintoma e penaliza o uso legítimo. O problema não é haver 30 pessoas — é a carga analítica estar no lugar errado.'},
  {t:'Aumentar o tamanho do banco de produção',
   fb:'Alivia por um tempo, custa caro continuamente e mantém o risco: o próximo relatório pesado volta a competir com a operação.'},
  {t:'Trocar o relatório para modo Import com atualização diária',
   fb:'Ajuda bastante e é um bom paliativo — a carga passa a ser uma vez por dia em vez de a cada acesso. Mas o refresh continua batendo no banco de produção; melhor fazê-lo contra a réplica.'}
 ],
 reforco:'Carga transacional e carga analítica competem pelos mesmos recursos. Separá-las é uma das decisões de arquitetura com melhor relação entre custo e risco evitado.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u5', ordem:5, titulo:'VPC, Security Group e por que o BI não conecta',
secoes:[
 {p:'Uma **VPC** é a sua rede privada dentro da nuvem. Tudo que você cria vive nela e, por padrão, nada de fora entra. É o muro do condomínio.'},
 {t:'As peças', tabela:{cab:['Peça','Papel'],linhas:[
   ['VPC','A rede privada inteira'],
   ['Sub-rede pública','Alcançável pela internet'],
   ['Sub-rede privada','Só acessível de dentro da VPC'],
   ['Security Group','Porteiro do recurso: quem entra, em qual porta'],
   ['NACL','Filtro no nível da sub-rede'],
   ['NAT Gateway','Deixa a sub-rede privada sair para a internet, sem ser alcançada'],
   ['VPN / peering','Liga sua rede corporativa à VPC']
 ]}},
 {t:'A regra que resolve metade dos chamados', p:'Banco de produção vive em **sub-rede privada**. Não há motivo para ele estar exposto à internet. Isso significa que qualquer ferramenta fora da VPC — o gateway do Power BI na sua máquina, por exemplo — precisa de um caminho explícito: VPN, peering, endpoint privado ou liberação de IP no Security Group.'},
 {t:'Classificar o erro antes de investigar', tabela:{cab:['Mensagem','Camada','Primeira verificação'],linhas:[
   ['Timeout / conexão recusada','Rede','Security Group, rota, VPN, porta'],
   ['Nome não resolvido','Rede (DNS)','Nome correto? cache de DNS?'],
   ['Usuário ou senha inválidos','Credencial','Usuário certo? senha expirou?'],
   ['Permissão negada no objeto','Autorização','Grants no banco']
 ]}},
 {dica:'A distinção que economiza horas: **timeout é silêncio** (ninguém atendeu — rede); **erro de autenticação é recusa** (atenderam e disseram não — credencial). São investigações completamente diferentes.'}
],
caso:{t:'O gateway que não enxerga o banco',
 p:'Você configurou o gateway do Power BI numa máquina do escritório para ler um banco em sub-rede privada na AWS. A conexão dá timeout. Usuário e senha estão corretos — um colega que trabalha de dentro da rede da empresa conectou com os mesmos dados.'},
q:{
 pergunta:'Onde está o problema?',
 ops:[
  {t:'Na camada de rede: o gateway está fora da VPC e não há rota nem liberação no Security Group para o IP dele',
   ok:true,
   fb:'Isso, e a evidência decisiva é o **timeout** em vez de erro de senha. Timeout significa que o pacote não chegou ou não voltou — você sequer alcançou o serviço para ser recusado. A solução é de rede: VPN, peering, endpoint privado ou liberação explícita do IP.'},
  {t:'A senha do usuário de serviço deve ser diferente',
   fb:'Se fosse credencial, a resposta seria uma recusa rápida e explícita. Timeout é silêncio — a conexão nem se estabeleceu.'},
  {t:'O banco está fora do ar',
   fb:'O colega conectou de dentro da rede, o que prova que o serviço está de pé. Quando você tem evidência de funcionamento em outro contexto, o que **difere** entre os contextos é onde está o problema.'},
  {t:'O driver do Power BI está desatualizado',
   fb:'Driver incompatível costuma dar erro de protocolo, não timeout puro. E o mesmo raciocínio se aplica: de dentro da rede funciona.'}
 ],
 reforco:'**Timeout ou conexão recusada = rede.** **Usuário ou senha inválidos = credencial.** Classificar a mensagem corretamente é metade do diagnóstico.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u6', ordem:6, titulo:'IAM e o menor privilégio na prática',
secoes:[
 {p:'IAM é quem pode fazer o quê, sobre qual recurso. É onde se erra mais em nuvem — e onde o erro é mais caro.'},
 {t:'Os conceitos', tabela:{cab:['Conceito','O que é'],linhas:[
   ['Usuário','Uma identidade com credencial fixa'],
   ['Role','Uma identidade assumida temporariamente — sem senha permanente'],
   ['Policy','O documento que diz o que pode ser feito'],
   ['Principal','Quem está pedindo'],
   ['Resource','Sobre o que (o ARN)']
 ]}},
 {t:'Uma policy mínima, lida em partes', codigo:
`{
  "Effect": "Allow",              ← permitir (ou Deny)
  "Action": ["s3:GetObject"],     ← só leitura de objeto
  "Resource": "arn:aws:s3:::lake/gold/vendas/*"
}                                    ↑ repare no /* no final:
                                       sem ele, a permissão não
                                       alcança os objetos`,
  nota:'`s3:ListBucket` é permissão de **bucket**, não de objeto — e por isso precisa de condição de prefixo, ou você expõe a listagem do lake inteiro.'},
 {t:'Role em vez de chave', p:'Chave de acesso é credencial permanente: vaza uma vez e vale para sempre, inclusive depois que a pessoa sai da empresa. **Role assumida** gera credencial temporária, com validade curta, sem nada para vazar em arquivo de configuração. É a diferença entre uma chave de casa e um crachá que expira no fim do dia.'},
 {t:'As quatro perguntas de uma concessão', passos:[
  '**Quem** precisa? Um usuário ou role dedicado por integração — nunca a credencial pessoal de alguém.',
  '**O que** precisa fazer? Se é BI, é leitura. Nunca escrita.',
  '**Sobre o quê?** O prefixo ou a tabela necessária, não o recurso inteiro.',
  '**Até quando?** Toda concessão precisa de data de revisão — senão "temporário" vira permanente.'
 ]},
 {erro:'Tornar um bucket público para resolver acesso interno. É a causa recorrente de vazamento de dado corporativo, e quase sempre existe caminho privado para o mesmo objetivo.'}
],
caso:{t:'O acesso temporário de um ano atrás',
 p:'Para resolver um incidente, deram permissão ampla de escrita ao usuário de integração do BI. O incidente foi resolvido no mesmo dia. Ninguém removeu a permissão. Hoje começou uma auditoria.'},
q:{
 pergunta:'Como você conduz a correção?',
 ops:[
  {t:'Levantar o que a credencial realmente usa hoje, reduzir para leitura no escopo necessário e registrar dono e data de revisão',
   ok:true,
   fb:'Correto nas duas partes. O risco é real — um bug ou um vazamento daquela credencial afeta tudo. Mas a redução precisa ser informada: em um ano, outros processos podem ter passado a depender dela. Medir o uso antes evita derrubar produção e queimar a própria iniciativa de segurança.'},
  {t:'Remover a permissão imediatamente',
   fb:'A intenção está certa e a pressa é o problema. Corte cego derruba processos que passaram a depender daquilo sem documentação — e o próximo pedido de redução de privilégio encontra resistência.'},
  {t:'Não há risco: o BI só faz leitura',
   fb:'O BI faz leitura, mas a **credencial** permite escrita. Segurança se avalia pela permissão concedida, não pelo uso pretendido. Se ela vazar ou for reaproveitada em outro script, o poder dela é o que vale.'},
  {t:'Documentar a exceção e manter',
   fb:'Registrar um risco não o mitiga. O auditor vai perguntar por que a permissão é necessária, e "um incidente de um ano atrás" não é justificativa.'}
 ],
 reforco:'Para BI: usuário dedicado, somente leitura, escopo restrito, role em vez de chave, e **data de revisão** definida no momento da concessão.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u7', ordem:7, titulo:'Cache: rápido, porém desatualizado',
secoes:[
 {p:'Cache é guardar o resultado de algo caro para não refazê-lo. Se uma consulta leva 8 segundos e o resultado muda uma vez por dia, não faz sentido recalculá-la a cada acesso.'},
 {t:'A troca, sempre a mesma', p:'O ganho é enorme e o preço é um só: **o dado servido pode estar desatualizado**. A pergunta certa não é "posso cachear?", é **"quanto de defasagem esse número tolera?"** — segundos, minutos ou horas. Essa resposta vem do negócio, não da tecnologia.'},
 {t:'Onde o cache aparece sem você perceber', tabela:{cab:['Camada','Exemplo'],linhas:[
   ['Navegador','Arquivos da página'],
   ['CDN','Conteúdo estático perto do usuário'],
   ['Aplicação','Redis guardando resultado de consulta'],
   ['Banco','Plano de execução e páginas em memória'],
   ['BI','Power BI em modo Import é um cache com refresh agendado'],
   ['DNS','O IP resolvido, por TTL']
 ]}},
 {t:'Invalidar é a parte difícil', p:'Duas estratégias: por **tempo** (TTL — vale 10 minutos e expira) ou por **evento** (o dado mudou na origem, alguém avisa o cache). TTL é simples e aceita defasagem; evento é preciso e exige que a origem coopere.'},
 {dica:'Em qualquer discussão de "o dado está errado no dashboard", mapeie **todas** as camadas de cache entre a origem e a tela, com o horário de atualização de cada uma. E exiba esse horário no próprio relatório: metade das discussões morre ali.'}
],
caso:{t:'A correção que não aparece',
 p:'A diretora lançou uma correção de faturamento às 9h30 e às 10h cobra que o dashboard ainda mostra o valor antigo. O refresh do dataset é às 3h, e existe uma tabela agregada no banco reconstruída à meia-noite.'},
q:{
 pergunta:'O que você responde?',
 ops:[
  {t:'Que existem duas camadas de defasagem — a tabela agregada da meia-noite e o dataset das 3h — e que a correção das 9h30 só aparece na próxima execução de ambas',
   ok:true,
   fb:'Isso, e o mérito é ter identificado **duas** camadas. É comum enxergar só a mais próxima. Com camadas encadeadas, o dado só aparece quando todas forem atualizadas, na ordem certa. A resposta profissional mostra o horário de cada uma.'},
  {t:'Que o dashboard está com problema e precisa ser republicado',
   fb:'Republicar não muda o dado — ele vem do dataset, que só se atualiza no refresh. É o tipo de ação que parece produtiva e não altera nada, e queima confiança quando o número continua igual.'},
  {t:'Que a correção dela provavelmente não foi salva',
   fb:'Vale checar, é barato. Mas não é a explicação mais provável: há duas camadas declaradas com horários que explicam o comportamento inteiro. Comece pela hipótese que as evidências já sustentam.'},
  {t:'Que é preciso mudar para DirectQuery',
   fb:'Resolveria a defasagem do dataset, não a da tabela agregada — que continuaria da meia-noite. E traz custo de desempenho e carga no banco. É decisão de arquitetura, não resposta a incidente.'}
 ],
 reforco:'"Dado desatualizado" quase nunca é bug: é cache fazendo o trabalho dele. Mapeie as camadas, mostre os horários, e decida com o negócio quanta defasagem é aceitável.'
}});

ESTUDO.add('cld-1', {
id:'cld-1-u8', ordem:8, titulo:'Custo é decisão de engenharia',
secoes:[
 {p:'Em nuvem, a fatura é consequência direta de escolha técnica. Por isso custo deixou de ser assunto do financeiro e virou responsabilidade de quem desenha a solução.'},
 {t:'O que mais faz a conta crescer', tabela:{cab:['Causa','Exemplo','Correção'],linhas:[
   ['Recurso ocioso','Cluster ligado 24h para 3 consultas/semana','Serverless ou ligar sob demanda'],
   ['Varredura desnecessária','Athena lendo o lake inteiro','Partição + Parquet + colunas específicas'],
   ['Transferência de dados','Tráfego entre regiões','Manter o processamento perto do dado'],
   ['Armazenamento frio caro','Histórico de 5 anos na classe padrão','Lifecycle para classe de arquivo'],
   ['Log sem retenção','Log guardado para sempre','Política de expiração'],
   ['Ambiente esquecido','Homologação ligada desde 2024','Inventário com tag e dono']
 ]}},
 {t:'A métrica que você deve acompanhar', p:'Não é só o total da fatura — é **custo por execução** e **dados varridos por consulta**. São elas que mostram ineficiência antes de virar valor absoluto alto. Se o volume do lake cresceu 20% e o custo cresceu 200%, o que mudou foi a eficiência, não o tamanho.'},
 {t:'O básico que toda conta deveria ter', passos:[
  'Alerta de orçamento configurado desde o primeiro dia.',
  'Tag por projeto e por dono em todo recurso.',
  'Lifecycle no armazenamento: dado frio sai da classe cara.',
  'Revisão mensal dos cinco maiores itens.',
  'Ambiente de teste que desliga sozinho fora do horário comercial.'
 ]},
 {atencao:'Tempo de execução é custo e é risco. Pipeline que roda em 6 minutos pode ser reprocessado à vontade quando algo falha; um de 4 horas transforma cada incidente em decisão difícil.'}
],
caso:{t:'A fatura que triplicou',
 p:'O custo de consultas analíticas triplicou em dois meses. O volume de dados no lake cresceu 20% no período. Não houve mudança de arquitetura nem aumento no número de usuários.'},
q:{
 pergunta:'Por onde você investiga?',
 ops:[
  {t:'Pelo volume de dados varridos por consulta — o custo cresceu muito mais que o volume, então o que mudou foi a eficiência',
   ok:true,
   fb:'Exato, e o raciocínio é o que importa: 20% mais dado não explica 200% mais custo. A desproporção é a pista de que há consulta sem filtro de partição ou com `SELECT *`, e o crescimento do lake amplificou o efeito. Essa métrica é reportada em cada execução.'},
  {t:'Pedir aumento de orçamento, já que o lake cresceu',
   fb:'Trata o custo como consequência inevitável do crescimento. A desproporção entre 20% e 200% é justamente o sinal de que existe ineficiência a corrigir.'},
  {t:'Migrar para um modelo de custo fixo',
   fb:'Mudar o modelo de cobrança sem entender a causa pode sair mais caro, e você levaria as consultas ineficientes para o novo ambiente. Diagnostique antes de mudar de arquitetura.'},
  {t:'Reduzir o histórico do lake',
   fb:'Ataca o sintoma e destrói capacidade analítica. Se as consultas filtrassem por partição, o histórico antigo sequer seria lido — e não custaria nada a mais.'}
 ],
 reforco:'Custo em nuvem é métrica de engenharia. Monitore dados varridos por consulta e tempo por pipeline, e configure alerta de orçamento desde o dia um.'
}});
