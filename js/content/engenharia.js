/* ═══════════════════════════════════════════════════════════
   DataLab OS · TRILHA ENGENHARIA TÉCNICA
   Estudo guiado: texto → caso de uso → pergunta de raciocínio.
   Módulos 1 a 4.
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'engenharia', nome:'Engenharia Técnica', icone:'🛠️', cor:'#00e5ff',
resumo:'A base técnica que ninguém ensina ao analista de dados: redes, arquitetura, performance, cloud, segurança e diagnóstico. Estudo guiado — texto, caso real e pergunta de raciocínio.',
modulos:[
 {id:'redes', nome:'Sistemas e redes', desc:'DNS, HTTP, status codes, cliente-servidor'},
 {id:'arquitetura', nome:'Arquitetura de aplicações', desc:'Front, back, banco, APIs REST e autenticação'},
 {id:'performance', nome:'Performance e escala', desc:'Load balancer, cache, rate limit, plano de execução'},
 {id:'cloud', nome:'AWS e cloud', desc:'EC2, Lambda, S3, RDS, VPC no contexto de BI'},
 {id:'seguranca', nome:'Segurança', desc:'Credenciais, menor privilégio, criptografia'},
 {id:'versionamento', nome:'Versionamento', desc:'Git em time e versionamento de dados'},
 {id:'codigo', nome:'Ler e revisar código', desc:'Entender código alheio e revisar o que a IA gera'},
 {id:'agentes', nome:'Agentes de IA', desc:'Modelo, ferramentas, memória e loop de decisão'},
 {id:'saude', nome:'Saúde de banco e BI', desc:'Sinais de que algo está degradando'},
 {id:'diagnostico', nome:'Diagnóstico', desc:'Dado um sintoma, por onde investigar'}
],
questoes:[], casos:[]
});

/* ═══════════════ MÓDULO 1 — SISTEMAS E REDES ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m1', num:1, mod:'redes', nome:'Fundamentos de sistemas e redes',
resumo:'O caminho que um dado percorre entre o seu dashboard e o servidor. É o assunto que mais aparece em conversa técnica e o que mais deixa analista mudo na reunião.',
min:18,
consolidado:[
 'DNS traduz nome em endereço IP — e o cache dele explica boa parte dos "só funciona na minha máquina".',
 'HTTP é um protocolo de pergunta e resposta, sem memória entre uma chamada e outra.',
 'A família do status code diz de quem é a culpa: 4xx é do pedido, 5xx é do servidor.',
 'Cliente-servidor: quem pede é o cliente; onde a regra e o dado moram é o servidor.'
]});

ESTUDO.add('eng-m1', {
id:'eng-m1-u1', ordem:1, titulo:'DNS: a agenda de contatos da internet',
texto:[
 'Todo servidor na internet é identificado por um número, o endereço IP — algo como `52.14.201.7`. Só que ninguém decora número. Então existe o **DNS** (Domain Name System), que funciona como a agenda de contatos do seu celular: você digita um nome e ele devolve o número correspondente.',
 'Quando você abre `empresa.my.salesforce.com`, seu computador pergunta a um servidor DNS: "qual o IP desse nome?". A resposta volta e só então a conexão de verdade começa. Esse passo acontece antes de qualquer coisa — antes do login, antes da API responder, antes do dashboard carregar.',
 'O detalhe que gera confusão no dia a dia é o **cache de DNS**. A resposta fica guardada por um tempo (o TTL, time to live) no seu computador, no navegador e nos servidores intermediários. Se a empresa muda o servidor de lugar, o IP novo demora a se espalhar. Durante esse intervalo, uma pessoa acessa o servidor novo e outra ainda cai no antigo — as duas com o mesmo link.',
 'É por isso que "na minha máquina funciona" às vezes é literalmente verdade: as duas máquinas estão falando com servidores diferentes, porque uma tem o endereço antigo em cache e a outra não.'
],
caso:{t:'O relatório que funciona para você e não para o time',
 p:'A TI migrou o servidor de banco de dados para uma nova infraestrutura ontem à noite e manteve o mesmo nome: `bi-db.empresa.local`. Hoje de manhã o seu Power BI atualiza normalmente, mas três analistas do time recebem erro de conexão. Ninguém mudou nada no relatório.'},
q:{
 pergunta:'Qual é a explicação mais provável — e o que você faria primeiro?',
 ops:[
  {t:'As máquinas do time ainda têm o IP antigo em cache de DNS; limpar o cache (`ipconfig /flushdns`) ou aguardar o TTL expirar resolve',
   ok:true,
   fb:'Exato. O nome continua o mesmo, mas aponta para outro IP. Quem já tinha resolvido esse nome antes da mudança continua tentando o endereço velho até o TTL expirar. Limpar o cache força uma nova consulta.'},
  {t:'O relatório está corrompido e precisa ser reconstruído do zero',
   fb:'Aqui o raciocínio pulou uma camada. Se o arquivo estivesse corrompido, ele falharia para todo mundo — inclusive para você. O fato de funcionar em uma máquina e não em outra aponta para algo do **ambiente**, não do artefato. Sempre que o mesmo arquivo se comporta diferente por máquina, suspeite de rede, credencial ou versão local.'},
  {t:'As credenciais dos analistas expiraram na migração',
   fb:'É uma hipótese razoável e vale checar depois — mas ela não explica o padrão. Credencial expirada normalmente devolve erro de **autenticação** (401/403), não erro de **conexão**. A mensagem de erro é a pista que separa os dois casos: "não consegui chegar no servidor" é rede; "cheguei mas você não pode entrar" é permissão.'},
  {t:'O servidor novo está fora do ar',
   fb:'Se estivesse fora do ar, falharia para todo mundo. O seu funcionando é a evidência que descarta essa hipótese. Repare no método: sempre que um problema atinge parte das pessoas, procure o que **difere** entre elas — não o que é comum.'}
 ],
 reforco:'A lição que fica: quando o mesmo recurso responde diferente conforme a máquina, o problema quase nunca está no arquivo. Está no caminho até o servidor — DNS, rede, cache ou versão local.'
}});

ESTUDO.add('eng-m1', {
id:'eng-m1-u2', ordem:2, titulo:'HTTP: o protocolo de pergunta e resposta',
texto:[
 'HTTP é o combinado de como cliente e servidor conversam. Ele funciona como uma correspondência formal: você envia um pedido com um endereço, um método e um envelope de informações, e recebe de volta uma resposta com um código e um conteúdo.',
 'A característica mais importante do HTTP é que ele **não tem memória**. Cada requisição é independente: o servidor não lembra que você fez uma chamada dois segundos atrás. É por isso que você precisa mandar o token de autenticação em **toda** requisição — não existe "já me identifiquei antes".',
 'O **HTTPS** é o mesmo protocolo com uma camada de criptografia (TLS) por cima. Sem ele, qualquer um no caminho — o wi-fi do café, o provedor, a rede da empresa — consegue ler o conteúdo que trafega, incluindo tokens e dados de clientes. Por isso navegador moderno recusa instalar um app (PWA) que não esteja em HTTPS.',
 'Uma requisição tem: **método** (a intenção), **URL** (o endereço), **cabeçalhos** (metadados, como o token e o formato aceito) e, opcionalmente, um **corpo** (os dados que você está enviando). A resposta tem: **status code** (o resultado em número), cabeçalhos e corpo.'
],
caso:{t:'A integração que "às vezes falha"',
 p:'Seu script Python consome a API do Salesforce a cada 5 minutos. Ele funciona por horas e de repente começa a receber respostas com código 401. Se você roda de novo na hora, às vezes volta a funcionar.'},
q:{
 pergunta:'O que o código 401 está dizendo, e o que isso sugere sobre a causa?',
 ops:[
  {t:'401 é "não autenticado" — o token provavelmente expirou e o script não está renovando antes de reusar',
   ok:true,
   fb:'Isso mesmo. Token de acesso tem validade. Como o HTTP não guarda estado, o servidor só sabe quem você é pelo token que veio naquela requisição — e se ele venceu, a resposta é 401. A correção é tratar a renovação (refresh) antes de a validade acabar, ou capturar o 401 e renovar automaticamente.'},
  {t:'401 significa que o servidor está sobrecarregado e recusando conexões',
   fb:'Essa é a leitura de um **5xx** ou de um **429**, não de 401. Vale fixar a regra das famílias: 4xx é "o problema está no seu pedido" e 5xx é "o problema está do meu lado". Sobrecarga é problema do servidor, portanto 503. Excesso de chamadas suas é 429.'},
  {t:'401 é erro de rede — a conexão caiu no meio',
   fb:'Erro de rede normalmente nem chega a produzir um status code: você recebe timeout ou falha de conexão, porque a resposta não voltou. Receber 401 é prova de que a comunicação **funcionou** — o servidor entendeu, processou e recusou. Isso já elimina toda a camada de rede da investigação.'},
  {t:'401 indica que a URL do endpoint está errada',
   fb:'URL errada devolve **404** (não encontrei esse recurso). O 401 diz o contrário: o endereço existe, o servidor chegou até ele, mas você não provou quem é. Distinguir 404 de 401 economiza horas — um é endereço, o outro é credencial.'}
 ],
 reforco:'Guarde as famílias: **2xx** deu certo · **3xx** mudou de lugar · **4xx** o pedido está errado (400 malformado, 401 não autenticado, 403 autenticado mas sem permissão, 404 não existe, 429 você excedeu o limite) · **5xx** o servidor falhou (500 erro interno, 502 gateway ruim, 503 indisponível). Saber a família já diz de quem é a responsabilidade de corrigir.'
}});

ESTUDO.add('eng-m1', {
id:'eng-m1-u3', ordem:3, titulo:'401 ou 403: autenticação não é autorização',
texto:[
 'Esses dois códigos são confundidos até por gente experiente, e a diferença é conceitual — vale para qualquer sistema, inclusive o Salesforce.',
 '**401 — não autenticado.** O servidor não sabe quem você é. Ou você não mandou credencial, ou ela é inválida, ou expirou. É a portaria dizendo "não sei quem é você".',
 '**403 — não autorizado.** O servidor sabe exatamente quem você é e, justamente por isso, está recusando. Você entrou no prédio, mas não pode acessar aquele andar. É a diferença entre não ter crachá e ter um crachá que não abre aquela porta.',
 'A consequência prática é grande: um 401 se resolve mexendo em **credencial** (renovar token, corrigir usuário e senha). Um 403 se resolve mexendo em **permissão** (perfil, permission set, política IAM, escopo do OAuth). Se você tentar resolver um 403 renovando o token, vai ficar horas girando em falso.'
],
caso:{t:'O usuário de integração que lê metade dos campos',
 p:'Você configurou um usuário de integração para o Power BI ler o objeto Case do Salesforce. A conexão autentica normalmente, os dados vêm — mas dois campos aparecem sempre vazios, e uma chamada específica a outro objeto devolve 403.'},
q:{
 pergunta:'Onde você vai investigar, e por quê?',
 ops:[
  {t:'Nas permissões: Field-Level Security para os campos vazios e acesso ao objeto para o 403 — a autenticação está funcionando',
   ok:true,
   fb:'Exato, e repare no que você usou como evidência: os dados vieram. Isso prova que a autenticação está correta e move a investigação inteira para a camada de autorização. Campo que vem vazio em vez de dar erro é a assinatura clássica de FLS bloqueando leitura.'},
  {t:'No token de acesso — provavelmente está expirando no meio da extração',
   fb:'Token expirado produziria 401 e derrubaria a extração **inteira**, não campos específicos. O padrão aqui é seletivo: alguns campos e um objeto. Comportamento seletivo aponta para permissão, que é granular, e não para autenticação, que é tudo ou nada.'},
  {t:'Nos campos do Power BI — provavelmente o Power Query não está selecionando essas colunas',
   fb:'Vale checar por eliminação, mas há um sinal que descarta essa hipótese: o **403**. Um erro de seleção no Power Query não gera resposta 403 do servidor. Quando um sintoma vem acompanhado de um código HTTP, ele já indica em que ponta está o problema — e 403 é resposta do Salesforce, não do Power BI.'},
  {t:'Na rede — deve haver um firewall bloqueando parte das chamadas',
   fb:'Firewall bloqueia a **conexão**, não campos dentro de uma resposta que chegou com sucesso. Se parte dos dados chegou, o caminho de rede está aberto. Essa é uma boa regra de eliminação: dado que chegou prova que a rede funciona.'}
 ],
 reforco:'A regra que resolve: **401 é quem você é; 403 é o que você pode**. E em Salesforce especificamente, campo que volta vazio (em vez de erro) quase sempre é Field-Level Security — que vale também para API, não só para a tela.'
}});

ESTUDO.add('eng-m1', {
id:'eng-m1-u4', ordem:4, titulo:'Cliente e servidor: quem faz o quê',
texto:[
 'Cliente-servidor é o modelo por trás de praticamente tudo que você usa. O **cliente** é quem pede: seu navegador, o Power BI Desktop, seu script Python, o app no celular. O **servidor** é quem guarda o dado, aplica a regra e responde.',
 'A distinção importa porque define **onde uma regra realmente vale**. Qualquer coisa que acontece no cliente pode ser contornada — o usuário tem controle da máquina dele. Se a validação só existe no cliente, ela é uma conveniência, não uma garantia.',
 'É exatamente a mesma lógica do Salesforce: esconder um campo do Page Layout é comportamento de cliente (apresentação). Field-Level Security é comportamento de servidor (segurança de verdade). O primeiro melhora a experiência; só o segundo protege o dado.',
 'Isso também explica por que o Power BI em modo Import guarda uma cópia dos dados: o cliente passa a ter os dados localmente. Se houver informação sensível no modelo, ela está no arquivo — mesmo que nenhum visual a exiba.'
],
caso:{t:'O pedido do diretor',
 p:'O diretor comercial pede que apenas gerentes vejam a coluna de margem no dashboard. O caminho mais rápido seria remover o visual da página ou ocultar a coluna no relatório.'},
q:{
 pergunta:'Por que esconder no relatório não resolve o problema de verdade?',
 ops:[
  {t:'Porque os dados continuam no modelo publicado; quem exportar ou consultar o dataset acessa a margem mesmo sem o visual',
   ok:true,
   fb:'Isso. Ocultar é decisão de apresentação, executada no cliente. O dado continua lá, e ferramentas de exportação, "analisar no Excel" ou consulta direta ao dataset chegam nele. Controle real seria RLS/OLS no modelo, ou simplesmente não trazer a coluna na carga.'},
  {t:'Porque o visual oculto deixa o relatório mais lento',
   fb:'Esse raciocínio olha para desempenho quando a pergunta é de **segurança**. Um visual removido até melhora o desempenho. O problema aqui não é custo, é que a informação continua acessível a quem não deveria vê-la.'},
  {t:'Não é problema — se ninguém vê o visual, ninguém acessa o dado',
   fb:'Essa é justamente a confusão que a aula quer desfazer. Interface não é controle de acesso. O mesmo engano aparece em Salesforce quando alguém tira o campo do Page Layout achando que o protegeu — e ele continua saindo na API, no relatório e na extração de BI.'},
  {t:'Porque o Power BI não permite ocultar colunas',
   fb:'Permite, sim — o problema não é a capacidade técnica, é o que esconder significa. Ocultar muda o que aparece, não quem pode acessar.'}
 ],
 reforco:'Fixe esta frase: **o que roda no cliente é conveniência; o que roda no servidor é regra.** Vale para validação de formulário, para Page Layout do Salesforce e para visual do Power BI.'
}});

/* ═══════════════ MÓDULO 2 — ARQUITETURA ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m2', num:2, mod:'arquitetura', nome:'Arquitetura de aplicações',
resumo:'Onde cada coisa vive, como sistemas conversam por API e como eles provam quem são. É o vocabulário para você conversar de igual para igual com o time de engenharia.',
min:16,
consolidado:[
 'Frontend apresenta, backend decide, banco guarda — e a regra de negócio nunca mora só no frontend.',
 'REST usa verbos com significado: GET lê, POST cria, PUT/PATCH altera, DELETE remove.',
 'API key identifica a aplicação; OAuth autoriza em nome de um usuário; JWT é o formato do token que carrega essa informação.',
 'Operação que pode ser repetida sem efeito colateral (idempotente) é o que torna retry seguro.'
]});

ESTUDO.add('eng-m2', {
id:'eng-m2-u1', ordem:1, titulo:'Frontend, backend e banco: onde cada coisa mora',
texto:[
 'Uma aplicação típica tem três camadas. O **frontend** é o que você vê e toca — a tela. O **backend** é o que recebe os pedidos da tela, aplica as regras de negócio e decide o que pode ou não acontecer. O **banco de dados** é onde a informação fica guardada de forma persistente.',
 'A analogia do restaurante ajuda: o frontend é o salão e o cardápio; o backend é a cozinha, onde a comida é de fato preparada segundo as regras da casa; o banco é a despensa. O cliente pede no salão, mas quem decide se o prato pode ser feito é a cozinha.',
 'No seu dia a dia isso mapeia direto: a tela do Salesforce é frontend; os Flows, Validation Rules e Apex são backend; os objetos e registros são o banco. No Power BI, o relatório é frontend; o modelo semântico e as medidas são uma camada intermediária; a fonte de dados é o banco.',
 'A pergunta que essa separação responde no trabalho: **quando algo dá errado, em qual camada procurar?** Se o número está errado mas o dado na origem está certo, o problema está na transformação. Se o dado na origem já está errado, não adianta mexer no relatório.'
],
caso:{t:'Onde está o erro?',
 p:'Um card do Power BI mostra faturamento de R$ 4,2 milhões. Você consulta o banco com a mesma regra e obtém R$ 3,8 milhões. Você já confirmou que o período e os filtros são idênticos nos dois lados.'},
q:{
 pergunta:'Em qual camada está o problema, e como você prova isso?',
 ops:[
  {t:'Na camada de modelagem/transformação — o dado de origem está certo, então algo entre a origem e o visual está multiplicando ou somando errado',
   ok:true,
   fb:'Correto, e principalmente pelo método: você isolou a origem primeiro e a validou. Com a origem correta e o recorte igual, sobra o que existe no meio — relacionamento que duplica linhas, medida que soma no grão errado, ou uma etapa do Power Query. A suspeita número 1 é fan-out em relacionamento.'},
  {t:'No banco de dados — a query que você rodou deve estar errada',
   fb:'Pode ser, mas repare que você inverteu a direção da prova. A query é a sua evidência **controlada**: você escreveu, sabe o que ela faz e pode conferi-la linha a linha. O modelo do Power BI tem muito mais partes móveis. Em investigação, comece pela peça mais simples e confiável, não pela mais complexa.'},
  {t:'No visual — o cartão deve estar com formatação ou agregação errada',
   fb:'É a última camada e a menos provável, mas vale saber por quê: o visual só exibe o que a medida devolve. Ele pode errar na formatação (mostrar milhar como milhão), o que mudaria a **escala** do número. Uma diferença de 10% como essa não tem cara de formatação — tem cara de linhas a mais.'},
  {t:'Na rede — parte dos dados não chegou na atualização',
   fb:'Se faltassem dados, o número do relatório seria **menor** que o da origem, não maior. Usar a direção do erro como filtro de hipótese é um hábito que economiza muito tempo: número inflado sugere duplicação; número menor sugere perda ou filtro extra.'}
 ],
 reforco:'A ordem de investigação que resolve quase tudo: **origem → transformação → modelo → visual**. Sempre valide a camada mais próxima do dado bruto primeiro, porque se ela estiver errada, todo o resto é consequência.'
}});

ESTUDO.add('eng-m2', {
id:'eng-m2-u2', ordem:2, titulo:'API REST: os verbos e o que eles prometem',
texto:[
 'Uma API REST expõe recursos por meio de endereços (endpoints) e você diz o que quer fazer com eles usando um **verbo** HTTP. Os verbos carregam uma promessa de comportamento:',
 '**GET** lê e não deve alterar nada. **POST** cria algo novo. **PUT** substitui um recurso inteiro. **PATCH** altera apenas alguns campos. **DELETE** remove.',
 'Existe uma propriedade central por trás disso: **idempotência**. Uma operação é idempotente quando executá-la várias vezes produz o mesmo resultado de executá-la uma vez. GET, PUT e DELETE são idempotentes; POST não é. Chamar POST duas vezes cria dois registros.',
 'Isso deixa de ser teoria no momento em que a rede falha. Se sua integração enviou um POST e não recebeu resposta, você não sabe se o servidor processou. Repetir pode duplicar. Com PUT você repete tranquilo — o resultado final é o mesmo. É por isso que APIs sérias oferecem "chave de idempotência": um identificador que você manda junto para o servidor reconhecer a repetição e não processar de novo.'
],
caso:{t:'O timeout no meio da carga',
 p:'Seu script cria registros de Oportunidade no Salesforce via API. No meio da execução, uma chamada estoura o tempo limite e não devolve resposta. O script tem retry automático configurado.'},
q:{
 pergunta:'Qual é o risco concreto aqui, e como você o elimina?',
 ops:[
  {t:'O retry pode duplicar registros, porque POST não é idempotente; a solução é usar um External Id com upsert (PATCH) ou uma chave de idempotência',
   ok:true,
   fb:'Exatamente. O timeout é ambíguo por natureza: você não sabe se o servidor processou antes de a resposta se perder. O upsert por External Id transforma a operação em idempotente — se o registro já existe, ele atualiza em vez de criar outro. É o padrão para integração confiável no Salesforce.'},
  {t:'Nenhum risco: se deu timeout, o servidor não processou',
   fb:'Essa é a suposição perigosa. Timeout significa que **a resposta** não chegou a tempo — não que o processamento não aconteceu. É perfeitamente possível que o registro tenha sido criado e a confirmação tenha se perdido no caminho. Trate todo timeout como estado desconhecido, nunca como falha confirmada.'},
  {t:'O risco é perder registros; a solução é aumentar o tempo limite',
   fb:'Aumentar o timeout reduz a frequência do problema, mas não muda a natureza dele — em algum momento vai estourar de novo. E o risco aqui não é perder, é **duplicar**: o retry cego é que cria a segunda cópia. Corrigir a causa vale mais que empurrar o limite.'},
  {t:'Basta remover o retry para não haver duplicação',
   fb:'Aí você troca um problema por outro: sem retry, qualquer instabilidade de rede vira registro perdido, e a carga fica incompleta em silêncio. O caminho certo não é desligar a resiliência, é torná-la segura — retry **com** idempotência.'}
 ],
 reforco:'Regra prática de integração: se a operação pode ser repetida, precisa ser idempotente. No Salesforce isso significa upsert por External Id. Em APIs REST em geral, chave de idempotência no cabeçalho.'
}});

ESTUDO.add('eng-m2', {
id:'eng-m2-u3', ordem:3, titulo:'API key, OAuth e JWT: três coisas diferentes',
texto:[
 'Esses três termos aparecem juntos e são confundidos o tempo todo, mas respondem a perguntas diferentes.',
 '**API key** é uma senha fixa e longa que identifica **uma aplicação**. Simples de usar e difícil de controlar: não expira sozinha, não diz em nome de quem age, e quem a tiver pode tudo que ela permite. Serve para integrações internas de baixo risco.',
 '**OAuth 2.0** é um protocolo de **autorização delegada**. Ele existe para responder: "esta aplicação pode agir em nome deste usuário, com este escopo limitado?" É o fluxo que aparece quando um app pede acesso à sua conta Google e você aprova uma lista de permissões. Você nunca entrega sua senha ao app — ele recebe um token com escopo e prazo.',
 '**JWT** (JSON Web Token) não é um protocolo, é um **formato de token**. É um texto codificado que carrega dentro dele informações (quem é o usuário, quando expira, quais escopos) e uma assinatura que permite ao servidor verificar que ninguém adulterou o conteúdo. OAuth frequentemente entrega tokens no formato JWT — daí a confusão.',
 'Resumindo a diferença de categoria: API key é uma credencial; OAuth é um processo; JWT é um formato.'
],
caso:{t:'A escolha da integração',
 p:'Você vai construir duas integrações. A primeira é um script interno que roda de madrugada e extrai dados do Salesforce para o data lake, sempre com o mesmo usuário de serviço. A segunda é uma ferramenta que cada analista vai conectar à própria conta, para consultar apenas o que ele tem permissão de ver.'},
q:{
 pergunta:'Qual abordagem faz sentido em cada caso?',
 ops:[
  {t:'Na primeira, credencial de serviço (fluxo servidor-a-servidor, sem usuário na frente); na segunda, OAuth com login de cada analista, para respeitar as permissões individuais',
   ok:true,
   fb:'Isso. A pergunta que separa os dois casos é: "as permissões precisam ser as do usuário ou as da aplicação?" No batch noturno não há usuário envolvido — é a aplicação agindo com escopo próprio e mínimo. Na ferramenta interativa, cada pessoa precisa ver só o que lhe cabe, e isso só acontece se o token for dela.'},
  {t:'OAuth nos dois casos, porque é o mais seguro',
   fb:'OAuth é excelente quando existe um usuário para autorizar — mas em um processo automático de madrugada não há ninguém para clicar em "permitir". Segurança não é escolher sempre o mecanismo mais elaborado; é escolher o que corresponde ao cenário. Para servidor-a-servidor existem fluxos próprios.'},
  {t:'API key nos dois casos, porque é mais simples de manter',
   fb:'No segundo caso isso quebraria o requisito central: com uma chave única, todos os analistas agiriam com as **mesmas** permissões — as da chave. Você perderia o controle por pessoa e não conseguiria auditar quem consultou o quê.'},
  {t:'JWT nos dois casos, por ser o padrão moderno',
   fb:'Aqui houve troca de categoria: JWT é o **formato** do token, não a forma de obtê-lo. Você pode acabar usando JWT nos dois casos, mas isso não responde à pergunta de como cada integração se autentica e com quais permissões.'}
 ],
 reforco:'A pergunta que decide: **as permissões devem ser da aplicação ou do usuário?** Da aplicação → credencial de serviço com escopo mínimo. Do usuário → OAuth. O JWT pode aparecer nos dois, porque é só o envelope.'
}});

/* ═══════════════ MÓDULO 3 — PERFORMANCE E ESCALA ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m3', num:3, mod:'performance', nome:'Performance e escalabilidade',
resumo:'Load balancer, cache, rate limit e plano de execução. O vocabulário de quando o sistema começa a sentir o peso — e o que fazer antes de sair comprando máquina maior.',
min:20,
consolidado:[
 'Load balancer distribui carga entre servidores e é o que permite escalar horizontalmente.',
 'Cache troca atualidade por velocidade — o difícil nunca é guardar, é saber quando invalidar.',
 'Rate limit protege o servidor; do lado do cliente, a resposta correta é backoff, não retry imediato.',
 'Escalar horizontalmente é somar máquinas; verticalmente é aumentar a máquina — e há um teto para a segunda.',
 'Em banco, a maior parte da lentidão vem de varredura completa por filtro que invalida o índice.'
]});

ESTUDO.add('eng-m3', {
id:'eng-m3-u1', ordem:1, titulo:'Load balancer: o porteiro que distribui a fila',
texto:[
 'Quando uma aplicação recebe mais requisições do que um servidor aguenta, você tem duas saídas: colocar uma máquina maior (escala **vertical**) ou colocar várias máquinas iguais dividindo o trabalho (escala **horizontal**). A segunda precisa de alguém organizando quem atende quem — esse alguém é o **load balancer**.',
 'Ele fica na frente dos servidores e recebe todas as requisições. Para cada uma, escolhe qual servidor vai atender. As estratégias mais comuns são **round robin** (reveza em ordem: primeiro, segundo, terceiro, primeiro de novo) e **least connections** (manda para quem está com menos conexões abertas no momento).',
 'Além de dividir carga, ele traz duas coisas valiosas. Primeiro, **health check**: ele testa periodicamente cada servidor e para de mandar tráfego para os que não respondem — a aplicação continua no ar mesmo com uma máquina caída. Segundo, ele permite **deploy sem downtime**: tira um servidor da rotação, atualiza, devolve, faz o mesmo com o próximo.',
 'A complicação clássica: se cada servidor guardar sessão na própria memória, o usuário que cair em outro servidor na próxima requisição "perde" a sessão. Por isso aplicações que escalam guardam sessão em um lugar compartilhado (como Redis) — isso se chama ser **stateless**.'
],
caso:{t:'O dashboard que fica lento no fechamento',
 p:'Todo fim de mês, entre os dias 1 e 5, o dashboard executivo demora 30 segundos para carregar. Nos outros dias abre em 3 segundos. A infraestrutura é a mesma o mês inteiro, e a fonte é um Redshift que também é usado pelo time de finanças no fechamento.'},
q:{
 pergunta:'Colocar um load balancer resolveria esse caso?',
 ops:[
  {t:'Não — o gargalo é a concorrência no banco durante o fechamento, não a capacidade de distribuir requisições; a saída é camada agregada, cache ou separar cargas de trabalho',
   ok:true,
   fb:'Exato. Load balancer resolve excesso de requisições **na camada de aplicação**. Aqui o problema é contenção no banco: várias consultas pesadas disputando os mesmos recursos em um período específico. Distribuir as requisições entre mais servidores de aplicação só faria chegar mais consultas ao mesmo banco sobrecarregado.'},
  {t:'Sim — mais servidores atendendo significa resposta mais rápida',
   fb:'Esse raciocínio trata "lento" como sinônimo de "falta de servidor", e nem sempre é. Antes de adicionar capacidade, é preciso saber **onde** está a fila. Se o gargalo é o banco, multiplicar as máquinas na frente dele piora: mais conexões concorrendo pelo mesmo recurso limitado.'},
  {t:'Sim, com round robin, porque distribuiria a carga do fechamento ao longo do mês',
   fb:'Round robin distribui requisições **entre servidores no mesmo instante** — ele não distribui carga ao longo do tempo. Espalhar trabalho no tempo é papel de agendamento e de janelas de processamento, não de balanceamento.'},
  {t:'Não, o problema é o Power BI; basta reduzir o número de visuais',
   fb:'Reduzir visuais ajuda de fato no tempo de carga, mas não explica a **sazonalidade**. Se o mesmo relatório abre em 3 segundos no dia 20 e em 30 segundos no dia 2, o que mudou não foi o relatório. Sempre persiga a variável que mudou.'}
 ],
 reforco:'Antes de escalar, descubra onde está a fila. Se o gargalo é o banco, adicionar servidores de aplicação não ajuda — e pode piorar. Nesse caso o caminho é reduzir o trabalho que chega até ele: agregação, cache ou separação de cargas.'
}});

ESTUDO.add('eng-m3', {
id:'eng-m3-u2', ordem:2, titulo:'Cache: rápido, porém desatualizado',
texto:[
 'Cache é guardar o resultado de algo caro para não precisar refazê-lo. Se uma consulta demora 8 segundos e o resultado muda uma vez por dia, não faz sentido recalculá-la a cada acesso: você guarda o resultado e serve a cópia.',
 'O ganho é enorme e o preço é sempre o mesmo: **o dado servido pode estar desatualizado**. Toda decisão de cache é uma escolha consciente de trocar atualidade por velocidade. A pergunta a fazer não é "posso cachear?", é "quanto de defasagem esse número tolera?" — segundos, minutos ou horas.',
 'Existe uma frase clássica na computação: as duas coisas mais difíceis são nomear coisas e **invalidar cache**. Invalidar é decidir quando jogar fora a cópia velha. Há duas estratégias principais: por **tempo** (TTL — vale por 10 minutos e depois expira) ou por **evento** (quando o dado muda na origem, alguém avisa o cache para descartar).',
 'No seu mundo, o Power BI em modo Import é literalmente um cache: uma cópia dos dados com invalidação por tempo (o agendamento de atualização). Entender isso muda a conversa: quando alguém diz "o dado está errado no dashboard", a primeira pergunta é qual a hora da última atualização.'
],
caso:{t:'O número que "não atualizou"',
 p:'A diretora liga às 10h dizendo que lançou uma correção de faturamento às 9h30 e o dashboard ainda mostra o valor antigo. O refresh do dataset está agendado para 3h da manhã, e existe uma camada de tabela agregada no banco que é reconstruída à meia-noite.'},
q:{
 pergunta:'Qual é a explicação, e o que você responde a ela?',
 ops:[
  {t:'Existem duas camadas de defasagem: a tabela agregada (meia-noite) e o dataset importado (3h). A correção das 9h30 não aparece em nenhuma das duas até a próxima execução',
   ok:true,
   fb:'Isso, e o mais importante é que você identificou **duas** camadas. É comum enxergar só a mais próxima. Quando existem camadas encadeadas de cache, o dado só aparece quando todas forem atualizadas — e na ordem certa. A resposta profissional inclui mostrar o horário de cada camada.'},
  {t:'O dashboard está com bug e precisa ser republicado',
   fb:'Republicar não muda o dado: o conteúdo vem do dataset, que só se atualiza no refresh. Esse é o tipo de ação que parece produtiva e não altera nada — e depois some a confiança quando o número continua igual.'},
  {t:'A correção dela não foi salva no sistema de origem',
   fb:'É uma hipótese válida e barata de checar, então vale confirmar. Mas repare que ela não é a **mais provável**: existem duas camadas de atualização declaradas no cenário, com horários que explicam o comportamento inteiro. Comece pela explicação que já está sustentada pelas evidências que você tem.'},
  {t:'Basta trocar para DirectQuery que o problema acaba',
   fb:'Isso resolveria a defasagem do dataset, mas não a da tabela agregada — que continuaria de meia-noite. Além disso, DirectQuery tem custo de desempenho e carga no banco. É uma decisão de arquitetura, não uma correção de incidente.'}
 ],
 reforco:'Sempre que o assunto for "dado desatualizado", mapeie **todas** as camadas entre a origem e a tela, com o horário de atualização de cada uma. E exiba esse horário no próprio dashboard: metade das discussões morre ali.'
}});

ESTUDO.add('eng-m3', {
id:'eng-m3-u3', ordem:3, titulo:'Rate limit: quando o servidor pede para você parar',
texto:[
 'Todo serviço sério limita quantas chamadas você pode fazer em um intervalo. Isso é **rate limiting**, e existe para proteger o sistema de ser derrubado — por abuso ou por um script mal escrito.',
 'Quando você passa do limite, a resposta é o status **429 (Too Many Requests)**. Frequentemente vem acompanhada do cabeçalho `Retry-After`, dizendo em quantos segundos você pode tentar de novo.',
 'A reação errada é repetir imediatamente: isso consome ainda mais do seu limite e pode estender o bloqueio. A reação correta é **backoff exponencial**: espere 1 segundo, depois 2, depois 4, depois 8 — e respeite o `Retry-After` quando ele existir. Some a isso um pequeno valor aleatório (*jitter*) para que vários processos que falharam juntos não voltem todos no mesmo instante.',
 'No Salesforce o conceito aparece em dois níveis: os **limites de API** por período (contados na org inteira, o que significa que a sua integração divide o limite com todas as outras) e os **governor limits** por transação. Estourar o primeiro derruba integrações de outras áreas — é um problema de vizinhança, não só seu.'
],
caso:{t:'A extração que derrubou a integração do time de vendas',
 p:'Você criou um script que busca detalhes de cada oportunidade individualmente, em um laço: 40 mil chamadas em uma hora. Na manhã seguinte, o time de vendas reclama que a integração deles com o ERP parou de funcionar.'},
q:{
 pergunta:'O que aconteceu, e qual é a correção de fundo?',
 ops:[
  {t:'Você consumiu a cota de API da org inteira; a correção é buscar em lote com uma query só, em vez de uma chamada por registro',
   ok:true,
   fb:'Exato — e o ponto mais importante é o "de fundo". Aumentar o intervalo entre chamadas evitaria o estouro, mas o desenho continuaria ruim. Uma consulta que traz os campos necessários de 40 mil registros de uma vez resolve o problema pela raiz, e ainda roda em uma fração do tempo.'},
  {t:'O script deve ter travado a tabela no banco do Salesforce',
   fb:'Leitura não trava dados dessa forma, e o Salesforce não expõe o banco diretamente. Repare que o sintoma — outra integração parando — aponta para um recurso **compartilhado** entre as duas. O que elas dividem é a cota de API da org.'},
  {t:'Foi coincidência; o problema deles é com o ERP',
   fb:'Pode ser, mas a correlação temporal é forte demais para descartar sem checar. E existe uma verificação direta: o consumo de API da org é auditável no Setup. Investigue antes de descartar — sobretudo quando a sua mudança é a variável nova.'},
  {t:'Basta adicionar um sleep de 2 segundos entre as chamadas',
   fb:'Isso alivia o sintoma, mas 40 mil chamadas com 2 segundos de intervalo levam mais de 22 horas. Você troca um problema de limite por um de duração — e o desenho continua sendo uma chamada por registro, que é a causa real.'}
 ],
 reforco:'Regra: **uma chamada por registro é quase sempre o desenho errado**. Busque em lote. E ao consumir qualquer API, implemente backoff exponencial com jitter e respeite o `Retry-After` — retry imediato é o que transforma um limite temporário em bloqueio prolongado.'
}});

ESTUDO.add('eng-m3', {
id:'eng-m3-u4', ordem:4, titulo:'Ler um plano de execução sem ser DBA',
texto:[
 'Quando uma query fica lenta, a pergunta certa não é "como deixo ela mais rápida?", é "o que o banco está fazendo?". O **plano de execução** responde isso: é o passo a passo que o otimizador escolheu para buscar seus dados. Você o obtém com `EXPLAIN` (Postgres, MySQL) ou pelo botão de plano estimado (SQL Server).',
 'Você não precisa entender tudo. Três sinais já resolvem a maioria dos casos.',
 '**Primeiro: Seq Scan / Table Scan em tabela grande.** Significa que o banco leu a tabela inteira, linha por linha. Aceitável em tabela pequena; sinal de alerta em uma tabela de milhões de linhas quando havia um filtro seletivo.',
 '**Segundo: a diferença entre linhas estimadas e linhas reais.** O otimizador decide o plano com base em estimativas. Se ele estimou 1.200 linhas e vieram 58 milhões, ele escolheu a estratégia errada — normalmente por estatísticas desatualizadas ou por um filtro que ele não consegue avaliar.',
 '**Terceiro: operações de ordenação caras** que poderiam ser evitadas por um índice já na ordem certa.',
 'A causa mais comum de varredura completa é o filtro que **anula o índice** — aplicar função sobre a coluna filtrada. `WHERE YEAR(data) = 2026` obriga o banco a calcular `YEAR()` de cada linha para depois comparar. `WHERE data >= "2026-01-01" AND data < "2027-01-01"` permite usar o índice diretamente.'
],
caso:{t:'De 2 segundos para 40',
 p:'Uma query que alimenta o dashboard sempre rodou em 2 segundos. Depois que o time carregou 4 anos de histórico, passou a demorar 40. O plano mostra Table Scan, com 1.200 linhas estimadas e 58 milhões reais. Existe índice na coluna de data.'},
q:{
 pergunta:'O que essa diferença entre estimado e real está te dizendo?',
 ops:[
  {t:'O otimizador não conseguiu estimar o filtro — provavelmente há função sobre a coluna de data, invalidando o índice, e as estatísticas estão desatualizadas após a carga',
   ok:true,
   fb:'Isso. A discrepância gigante entre estimativa e realidade é o sinal mais confiável de plano ruim. Duas causas se somam aqui: função na coluna impede o uso do índice, e a carga em massa deixou as estatísticas desatualizadas. A correção começa reescrevendo o filtro como intervalo e atualizando as estatísticas — antes de criar qualquer índice novo.'},
  {t:'A tabela precisa de mais índices; crie um índice para cada coluna do WHERE',
   fb:'Índice por coluna raramente é a resposta, e tem custo real: cada índice torna toda inserção mais cara. Além disso, se o filtro tem função aplicada, o índice novo **também** será ignorado. Corrija o predicado antes de adicionar estrutura.'},
  {t:'O servidor está sem memória e precisa de mais recursos',
   fb:'Pode até haver pressão de memória, mas o plano já mostrou uma causa específica: o banco está lendo 58 milhões de linhas onde esperava 1.200. Escalar hardware para compensar um plano ruim é caro e trata o sintoma — a mesma query voltaria a doer quando o volume dobrasse.'},
  {t:'É esperado: com mais dados, a query fica mais lenta proporcionalmente',
   fb:'Cuidado com essa naturalização. Com índice adequado, o tempo cresce de forma logarítmica, não linear — dobrar os dados não dobra o tempo. Um salto de 2 para 40 segundos indica mudança de **estratégia** do otimizador, não crescimento natural.'}
 ],
 reforco:'Roteiro de query lenta: (1) veja o plano; (2) compare estimado com real; (3) procure função sobre coluna filtrada; (4) atualize estatísticas depois de carga em massa; (5) só então considere índice novo — e composto, na ordem dos filtros mais seletivos.'
}});

/* ═══════════════ MÓDULO 4 — AWS / CLOUD ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m4', num:4, mod:'cloud', nome:'AWS e cloud aplicada a dados',
resumo:'EC2, Lambda, S3, RDS e VPC — o que cada um é e como eles se encaixam em um pipeline de BI de verdade.',
min:16,
consolidado:[
 'EC2 é um servidor que fica ligado; Lambda roda por evento e cobra por execução.',
 'S3 guarda arquivos e é a base do data lake — pense em camadas, não em pastas soltas.',
 'RDS é banco relacional gerenciado: você cuida do dado, a AWS cuida da infraestrutura.',
 'VPC e Security Group são o isolamento de rede — o que explica "o BI não conecta no banco".'
]});

ESTUDO.add('eng-m4', {
id:'eng-m4-u1', ordem:1, titulo:'EC2 ou Lambda: máquina ligada ou função por evento',
texto:[
 'São duas formas bem diferentes de rodar código na nuvem.',
 '**EC2** é uma máquina virtual: um servidor que você liga, configura e mantém. Ele fica de pé o tempo todo, e você paga pelo tempo ligado, independentemente de estar processando algo ou ocioso. Você controla sistema operacional, bibliotecas e versões.',
 '**Lambda** é serverless: você entrega apenas a função e diz o que a dispara — um horário, um arquivo chegando no S3, uma chamada de API. Ela executa, devolve o resultado e desaparece. Você paga por execução e por tempo de processamento, com granularidade de milissegundos. Não paga nada quando não roda.',
 'A escolha se resume a três perguntas: **com que frequência roda?**, **quanto tempo dura cada execução?** e **precisa de estado entre execuções?**. Processo curto, esporádico e disparado por evento tem cara de Lambda. Processo longo, contínuo ou que exige ambiente muito específico tem cara de EC2 (ou container).',
 'A restrição prática mais importante da Lambda é o **tempo máximo de execução** (15 minutos na AWS). Um processo de ETL de duas horas não cabe — a menos que você o quebre em pedaços.'
],
caso:{t:'Dois processos para colocar na nuvem',
 p:'Processo A: converter um CSV para Parquet sempre que um arquivo novo chega no S3, o que acontece umas 20 vezes por dia e leva cerca de 40 segundos. Processo B: um job de reconciliação que roda uma vez por mês, processa 200 milhões de linhas e leva cerca de 3 horas.'},
q:{
 pergunta:'Onde você colocaria cada um?',
 ops:[
  {t:'A em Lambda (evento do S3, execução curta); B em EC2 ou serviço de batch, porque 3 horas ultrapassa o limite da Lambda',
   ok:true,
   fb:'Correto, e pelos dois critérios certos: gatilho por evento com execução curta é exatamente o desenho da Lambda, e o teto de 15 minutos elimina o processo B. Para o B, uma instância que sobe, processa e é desligada ao final também evita pagar por máquina ociosa o mês inteiro.'},
  {t:'Os dois em Lambda, quebrando o processo B em partes menores',
   fb:'É tecnicamente possível e às vezes é a melhor escolha — mas você adicionaria orquestração, controle de estado entre pedaços e tratamento de falha parcial. Para um job mensal, essa complexidade raramente compensa. Simplicidade também é critério de arquitetura.'},
  {t:'Os dois em EC2, para ter controle total do ambiente',
   fb:'Funciona, mas no processo A você pagaria por uma máquina ligada 24 horas por dia para executar 20 vezes por dia por 40 segundos — cerca de 13 minutos de uso real. É desperdício, e ainda te obriga a manter sistema operacional e dependências atualizados.'},
  {t:'A em EC2 porque é frequente; B em Lambda porque é raro',
   fb:'Aqui a frequência foi usada isoladamente, e ela é só um dos critérios. O que inverte a decisão é a **duração**: 3 horas simplesmente não roda em Lambda. Ao avaliar, considere frequência, duração e necessidade de estado juntos.'}
 ],
 reforco:'Resumo da escolha: evento + execução curta + sem estado → Lambda. Processo longo, contínuo ou com ambiente específico → EC2 ou container. E lembre do teto de 15 minutos, que decide sozinho muitos casos.'
}});

ESTUDO.add('eng-m4', {
id:'eng-m4-u2', ordem:2, titulo:'VPC e Security Group: por que o BI não conecta',
texto:[
 'Uma **VPC** (Virtual Private Cloud) é a sua rede privada dentro da nuvem. Tudo que você cria vive dentro dela, e por padrão nada de fora entra. É o muro do condomínio.',
 'Dentro da VPC existem **sub-redes**: públicas (alcançáveis pela internet) e privadas (só acessíveis de dentro). Um banco de dados de produção deve viver em sub-rede privada — não há motivo para ele estar exposto ao mundo.',
 'O **Security Group** é o porteiro de cada recurso. Ele define quais origens podem chegar, em qual porta. Por exemplo: "aceito conexões na porta 5432 apenas vindas deste intervalo de IPs". Ele é um filtro por instância, não pela rede inteira.',
 'É por isso que a mensagem "não consigo conectar no banco" quase sempre significa uma de três coisas: o recurso está em sub-rede privada e você está fora dela; o Security Group não libera o seu IP; ou a porta está errada. Note que nada disso tem a ver com usuário e senha — você nem chegou à etapa de autenticação.',
 'Distinguir isso é o que separa uma investigação de 5 minutos de uma tarde inteira: **conexão recusada ou timeout é rede; usuário ou senha inválidos é credencial.**'
],
caso:{t:'O gateway que não enxerga o Redshift',
 p:'Você configurou o gateway do Power BI em uma máquina do escritório para consumir um Redshift que fica em sub-rede privada na AWS. A conexão dá timeout. O usuário e a senha estão corretos — você os testou pelo terminal de um colega que trabalha de dentro da rede da empresa.'},
q:{
 pergunta:'Onde está o problema?',
 ops:[
  {t:'Na camada de rede: o gateway está fora da VPC e não há rota nem liberação no Security Group para o IP dele',
   ok:true,
   fb:'Isso. E repare na evidência decisiva: **timeout**, não erro de senha. Timeout significa que o pacote não chegou ou não voltou — você sequer alcançou o serviço para ser recusado. A solução envolve rede: VPN, peering, endpoint privado ou liberação explícita do IP no Security Group.'},
  {t:'A senha do usuário de serviço deve estar diferente da que você testou',
   fb:'Se fosse credencial, a resposta seria uma **recusa de autenticação**, rápida e explícita. Timeout é silêncio — a conexão nem se estabeleceu. Essa distinção entre "fui recusado" e "ninguém atendeu" é uma das mais úteis em diagnóstico.'},
  {t:'O Redshift está fora do ar',
   fb:'O colega conectou de dentro da rede, o que prova que o serviço está de pé. Quando você tem uma evidência de funcionamento em outro contexto, use-a: o que difere entre os dois contextos é onde está o problema — e aqui a diferença é a origem da conexão.'},
  {t:'O driver do Power BI está desatualizado',
   fb:'Driver incompatível costuma dar erro de protocolo ou de handshake, não timeout puro. E a mesma lógica se aplica: o colega conectou com sucesso, então o caminho até o serviço funciona de dentro da rede. Foque no que muda entre os dois cenários.'}
 ],
 reforco:'Fixe esta separação: **timeout ou conexão recusada = rede** (VPC, Security Group, rota, porta). **Usuário ou senha inválidos = credencial.** Você economiza horas só por classificar corretamente a mensagem de erro.'
}});
