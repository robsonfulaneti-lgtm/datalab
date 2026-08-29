/* ═══════════════════════════════════════════════════════════
   DataLab OS · ENGENHARIA TÉCNICA — módulos 5 a 10
   Segurança, versionamento, engenharia de dados, IA,
   saúde de banco/BI e diagnóstico.
   ═══════════════════════════════════════════════════════════ */

/* ═══════════════ MÓDULO 5 — SEGURANÇA ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m5', num:5, mod:'seguranca', nome:'Segurança aplicada ao dia a dia',
resumo:'Os erros de segurança que aparecem em projeto de BI e automação — e que raramente vêm de ataque sofisticado, e sim de descuido rotineiro.',
min:14,
consolidado:[
 'Credencial em código é credencial vazada — o histórico do Git é permanente.',
 'Menor privilégio: conceda a ação e o recurso mínimos, e revise periodicamente.',
 'Criptografia em trânsito protege o caminho; em repouso protege o disco. São coisas diferentes.',
 'Segurança na camada de apresentação não é segurança.'
]});

ESTUDO.add('eng-m5', {
id:'eng-m5-u1', ordem:1, titulo:'Onde as credenciais vazam de verdade',
texto:[
 'Vazamento de credencial em time de dados raramente vem de invasão. Vem de quatro lugares banais: código versionado no Git, planilha compartilhada, print em chamado e variável em ferramenta de automação sem controle de acesso.',
 'O caso do Git é o mais traiçoeiro porque parece resolvido quando não está. Se você comitou uma senha e depois a removeu em outro commit, ela **continua** no histórico — qualquer pessoa com acesso ao repositório consegue recuperá-la. Reescrever o histórico é trabalhoso e frequentemente incompleto, porque cópias já foram clonadas.',
 'A regra que resolve na prática é curta: **credencial exposta é credencial comprometida — rotacione.** Trocar a senha ou o token é mais rápido, mais barato e mais confiável do que tentar apagar rastro.',
 'A prevenção tem três camadas: `.gitignore` cobrindo `.env` e afins; segredos lidos de variável de ambiente ou de um cofre (Secrets Manager, Key Vault); e um `.env.example` versionado com as chaves e sem os valores, para que a próxima pessoa saiba o que precisa configurar.'
],
caso:{t:'O token no Flow',
 p:'Você descobre que um Flow do Salesforce criado por uma consultoria tem o token de uma API externa escrito diretamente dentro de uma fórmula. O Flow está em produção há oito meses e funciona.'},
q:{
 pergunta:'Qual é a sua primeira ação?',
 ops:[
  {t:'Rotacionar o token na origem e reconfigurar o Flow para usar Named Credential — assumindo que ele já pode ter sido visto',
   ok:true,
   fb:'Isso. Oito meses de exposição a qualquer pessoa com acesso ao Setup significa que você não tem como afirmar que ninguém o viu. Rotacionar primeiro fecha a janela; a correção estrutural (Named Credential ou Custom Setting protegido) vem em seguida.'},
  {t:'Apagar o token do Flow e manter o mesmo token na API externa',
   fb:'Isso remove a evidência, mas não o risco: se alguém copiou o valor nesses oito meses, ele continua funcionando. A ordem correta é inverter — primeiro invalide o segredo, depois limpe onde ele aparecia.'},
  {t:'Não mexer, porque está em produção e funcionando',
   fb:'"Funciona" e "é seguro" são coisas diferentes. Um segredo exposto é um risco em aberto que não se manifesta até se manifestar. E há um agravante: em auditoria, isso é achado imediato.'},
  {t:'Restringir o acesso ao Setup para que menos pessoas vejam o Flow',
   fb:'É uma boa prática complementar, mas não resolve: o token já esteve visível para todos que tiveram acesso nesses oito meses. Reduzir a exposição futura não corrige a exposição passada.'}
 ],
 reforco:'Segredo exposto se troca, não se esconde. E o padrão para o Salesforce chamar API externa é Named Credential, que guarda a credencial fora da lógica do Flow.'
}});

ESTUDO.add('eng-m5', {
id:'eng-m5-u2', ordem:2, titulo:'Menor privilégio na prática',
texto:[
 'Menor privilégio significa conceder exatamente a permissão necessária para a tarefa — nada além. É simples de enunciar e difícil de manter, porque a pressão do dia a dia sempre empurra para o caminho mais rápido: dar acesso amplo e seguir.',
 'O custo do acesso amplo aparece depois: uma integração com permissão de escrita que deveria só ler acaba alterando dado por bug; uma credencial de administrador usada por um script fica ativa por anos depois de a pessoa sair; um bucket aberto expõe o data lake inteiro.',
 'Três perguntas resolvem a maioria dos casos. **Quem** precisa? Um usuário dedicado por integração, nunca a credencial pessoal de alguém. **O quê** precisa fazer? Se é BI, é leitura — nunca escrita. **Sobre o quê**? Apenas os objetos ou prefixos necessários, não o recurso inteiro.',
 'E há um quarto elemento que quase todo mundo esquece: **revisão periódica**. Permissão concedida "temporariamente" é permanente na prática, a menos que alguém tenha a tarefa de revisá-la. Documente dono, finalidade e data da última revisão para cada credencial.'
],
caso:{t:'O acesso rápido que virou permanente',
 p:'Há um ano, para resolver um incidente, deram Modify All Data ao usuário de integração do Power BI. O incidente foi resolvido no mesmo dia. Ninguém removeu a permissão. Hoje começou uma auditoria.'},
q:{
 pergunta:'Qual é o risco concreto e como você conduz a correção?',
 ops:[
  {t:'A integração pode alterar ou excluir qualquer dado da org; reduzir para leitura nos objetos necessários, mas antes verificar o que ela realmente usa hoje',
   ok:true,
   fb:'Correto nas duas partes. O risco é real (um bug ou um uso indevido dessa credencial afeta a org inteira), e a redução precisa ser informada: levantar o uso real antes evita derrubar um processo que passou a depender dessa permissão sem ninguém documentar.'},
  {t:'Remover a permissão imediatamente, sem análise',
   fb:'A intenção está certa e a pressa é o problema. Em um ano, outros processos podem ter passado a depender dessa credencial. Corte cego derruba produção e queima a credibilidade da própria iniciativa de segurança.'},
  {t:'Não há risco: o Power BI só faz leitura',
   fb:'O Power BI faz leitura, mas a **credencial** permite escrita. Segurança se avalia pela permissão concedida, não pelo uso pretendido. Se a credencial vazar ou for reaproveitada em outro script, o poder dela é o que vale.'},
  {t:'Documentar a exceção e manter, já que está funcionando',
   fb:'Documentar é necessário, porém insuficiente. Registrar um risco não o mitiga. O auditor vai perguntar por que a permissão é necessária — e "para resolver um incidente de um ano atrás" não é justificativa válida.'}
 ],
 reforco:'Para BI: usuário dedicado, somente leitura, escopo restrito aos objetos necessários, com dono e data de revisão documentados. E quando precisar reduzir privilégio em algo antigo, meça o uso antes de cortar.'
}});

/* ═══════════════ MÓDULO 6 — VERSIONAMENTO ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m6', num:6, mod:'versionamento', nome:'Versionamento de código e de dados',
resumo:'Git resolve o versionamento do código. Dado tem um problema diferente e mais difícil — e é o que separa "reprocessei" de "perdi o histórico".',
min:16,
consolidado:[
 'Versionar código é sobre poder voltar; versionar dado é sobre poder reproduzir.',
 'Reprocessar sem idempotência duplica; com overwrite por partição, é seguro.',
 'SCD Tipo 2 versiona o dado dentro do modelo; snapshot versiona o estado no tempo.',
 'Um número só é auditável se você consegue reconstruí-lo como ele era na data.'
]});

ESTUDO.add('eng-m6', {
id:'eng-m6-u1', ordem:1, titulo:'Versionar dado não é versionar código',
texto:[
 'Git versiona **código**: cada alteração vira um commit, e você volta no tempo quando quiser. A tentação é achar que a mesma ideia serve para dado. Não serve — e por dois motivos.',
 'Primeiro, volume: um repositório com arquivos de gigabytes fica inutilizável. Segundo, e mais importante, a pergunta é outra. Em código você quer saber "o que mudou nesta linha". Em dado você quer saber "**como este número estava na data X**" — e isso não se responde com diff.',
 'Existem três estratégias práticas, e elas se combinam. **Snapshot**: guardar uma foto do estado em cada período (o saldo do dia 31, a base de clientes do fechamento). **SCD Tipo 2**: versionar registros dentro da própria dimensão, com data de início, fim e flag de versão corrente. **Camada raw imutável**: nunca sobrescrever o dado bruto, para que qualquer reprocessamento parta da origem original.',
 'A pergunta que define do que você precisa é: "se a diretoria questionar o número de março daqui a um ano, eu consigo reconstruí-lo exatamente como estava?" Se a resposta for não, falta versionamento de dado — não de código.'
],
caso:{t:'O relatório do ano passado que mudou',
 p:'Um cliente foi reclassificado do segmento "Varejo" para "Corporativo" em março. Em abril, ao reabrir o relatório de vendas de janeiro, os números por segmento apareceram diferentes do que foram apresentados na época. Ninguém alterou vendas.'},
q:{
 pergunta:'O que aconteceu, e qual seria a modelagem correta?',
 ops:[
  {t:'A dimensão de cliente foi sobrescrita (SCD Tipo 1); com SCD Tipo 2, a venda de janeiro continuaria apontando para a versão antiga do cliente',
   ok:true,
   fb:'Exato. Como só existe uma versão do cliente e ela foi atualizada, todo o histórico foi reescrito retroativamente. Com Tipo 2, cada venda aponta para a versão vigente na data — e o relatório de janeiro permanece reproduzível.'},
  {t:'As vendas de janeiro foram alteradas por engano',
   fb:'O enunciado descarta isso, e há uma pista mais forte: só a divisão **por segmento** mudou. Quando o total permanece e só a distribuição entre categorias muda, o problema está na dimensão, não no fato.'},
  {t:'É comportamento normal — relatórios refletem a realidade atual',
   fb:'É uma escolha legítima **se o negócio tiver decidido isso conscientemente**. O problema aqui é que ninguém decidiu: o histórico mudou por acidente de modelagem, e um número já apresentado deixou de ser reproduzível.'},
  {t:'Faltou atualizar o cache do relatório',
   fb:'Cache explicaria o inverso — mostrar dado velho. Aqui o relatório mostrou dado **novo** onde deveria mostrar o histórico. Repare que a direção do erro elimina essa hipótese.'}
 ],
 reforco:'Pergunte ao negócio, atributo por atributo: "quando isso mudar, o relatório antigo deve mudar junto?" Se a resposta for não, é SCD Tipo 2. Essa conversa vale mais que qualquer refinamento técnico posterior.'
}});

ESTUDO.add('eng-m6', {
id:'eng-m6-u2', ordem:2, titulo:'Reprocessar sem duplicar',
texto:[
 'Toda carga vai falhar em algum momento — rede, origem indisponível, arquivo atrasado, bug. A pergunta que define a qualidade do pipeline não é "como evito falha?", é "**posso rodar de novo com segurança?**".',
 'Um pipeline é **idempotente** quando executá-lo duas vezes com a mesma entrada produz o mesmo resultado de executá-lo uma vez. Sem isso, cada falha vira um evento manual: alguém precisa descobrir o que já entrou, apagar, e rodar de novo com cuidado — no meio de uma pressão de prazo.',
 'A técnica mais simples é **escrita por partição com sobrescrita**: em vez de acrescentar linhas (append), você reescreve a partição inteira daquele dia. Se o dia 15 falhou no meio, rodar de novo substitui o que havia lá. Duplicação deixa de ser possível por construção.',
 'A alternativa em bancos relacionais é o **upsert** (MERGE) por chave de negócio: se o registro existe, atualiza; se não, insere. É o mesmo princípio aplicado linha a linha.',
 'Há ainda um detalhe que separa pipeline maduro de improvisado: **dado atrasado**. Se um arquivo do dia 15 chega no dia 17, particionar pela data do **evento** (e não da chegada) permite simplesmente reprocessar a partição do dia 15 — sem distorcer a série histórica.'
],
caso:{t:'A carga que falhou na metade',
 p:'A carga diária de 400 mil linhas caiu depois de gravar aproximadamente 250 mil. O processo usa INSERT simples. O time quer rodar de novo agora, porque o dashboard abre para a diretoria em uma hora.'},
q:{
 pergunta:'O que você faz?',
 ops:[
  {t:'Limpar a partição do dia e recarregar do zero — e, depois do incidente, mudar a escrita para overwrite por partição',
   ok:true,
   fb:'Correto, e nas duas frentes. A ação imediata garante um resultado consistente agora; a mudança estrutural evita que o próximo incidente vire outra emergência. Repare que a solução imediata só é segura porque você delimita a partição, e não a tabela inteira.'},
  {t:'Rodar de novo — o banco vai ignorar as linhas repetidas',
   fb:'Só ignoraria se houvesse uma constraint de unicidade na chave de negócio, o que raramente existe em tabela analítica. Com INSERT puro, as 250 mil linhas entram de novo e o número infla — em silêncio, bem a tempo da reunião.'},
  {t:'Rodar só a partir da linha 250.001',
   fb:'É frágil: você precisa saber exatamente onde parou, e uma falha no meio da gravação nem sempre deixa isso claro. Além disso, se algumas linhas foram gravadas parcialmente, o corte não bate. Recarregar a partição inteira é mais simples e mais confiável.'},
  {t:'Apagar a tabela inteira e recarregar todo o histórico',
   fb:'Resolve, mas com um custo desproporcional e um risco alto: recarregar todo o histórico demora, pode falhar de novo e, no meio, o dashboard fica sem dado nenhum. Delimite sempre o menor escopo que resolve.'}
 ],
 reforco:'Regra do pipeline: escrita por partição com overwrite, particionada pela data do evento. Assim, qualquer falha se resolve com "rode de novo" — e ninguém precisa investigar o que entrou pela metade.'
}});

/* ═══════════════ MÓDULO 7 — ENGENHARIA DE DADOS ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m7', num:7, mod:'versionamento', nome:'Como pensa um engenheiro de dados',
resumo:'A diferença de mentalidade entre analista e engenheiro: o analista pergunta se o número está certo hoje; o engenheiro pergunta se ele vai continuar certo sozinho por seis meses.',
min:18,
consolidado:[
 'Engenheiro de dados projeta para a falha, não para o caminho feliz.',
 'Contrato de dados torna explícito o combinado com quem fornece a origem.',
 'Sem observabilidade, o pipeline falha em silêncio e alguém descobre pelo diretor.',
 'Custo e tempo de execução são requisitos de engenharia, não detalhes.'
]});

ESTUDO.add('eng-m7', {
id:'eng-m7-u1', ordem:1, titulo:'A pergunta que muda tudo: e quando falhar?',
texto:[
 'A diferença entre analista e engenheiro de dados aparece na hora de construir. O analista pergunta: "esse número está certo?". O engenheiro pergunta: "**e quando isso falhar, o que acontece?**".',
 'Não é pessimismo, é estatística. Um processo que roda diariamente executa 365 vezes por ano. Se ele tem 99% de confiabilidade, vai falhar três ou quatro vezes. A pergunta não é se falha — é o que acontece quando falhar.',
 'A partir dessa pergunta nascem preocupações que o analista raramente tem. **A falha é visível?** Um pipeline que quebra e ninguém percebe é pior que um que quebra ruidosamente. **A falha é recuperável?** Dá para rodar de novo sem estragar o que já entrou. **A falha é isolada?** Quando a origem A cai, as origens B e C continuam. **A falha é diagnosticável?** O log diz o que aconteceu, ou só "erro"?',
 'E há a preocupação mais desconfortável: **falha silenciosa**. O processo termina com sucesso, o dashboard atualiza, e o número está errado — porque a origem mandou metade dos dados, ou porque um join passou a duplicar. Nada quebra. É o pior cenário, e é o que testes de qualidade automatizados existem para pegar.'
],
caso:{t:'O pipeline que "nunca deu problema"',
 p:'Um pipeline roda há oito meses sem nenhum incidente registrado. Ele lê três origens, junta tudo e grava numa tabela que alimenta o dashboard da diretoria. Não tem log, não tem alerta e não tem teste. O analista que o construiu diz que nunca precisou mexer.'},
q:{
 pergunta:'Como um engenheiro de dados lê essa situação?',
 ops:[
  {t:'Com desconfiança: sem log nem alerta, não há como afirmar que nunca falhou — só que ninguém percebeu',
   ok:true,
   fb:'Exato, e o raciocínio é o ponto: "nenhum incidente registrado" e "nenhuma falha" são afirmações diferentes quando não existe registro. A primeira ação é criar visibilidade — log, contagem de linhas por origem e alerta de frescor — antes de qualquer refatoração.'},
  {t:'Como um bom sinal: oito meses estáveis indicam que o desenho está sólido',
   fb:'Estabilidade aparente sem observabilidade não é evidência de qualidade — é ausência de informação. Falha silenciosa é justamente aquela que não se manifesta: o número sai errado e o dashboard continua atualizando normalmente.'},
  {t:'Como problema de documentação: basta documentar o pipeline',
   fb:'Documentar ajuda quem for manter, mas não detecta falha. Documentação descreve o que **deveria** acontecer; observabilidade mostra o que **está** acontecendo. São necessidades diferentes.'},
  {t:'Como algo a reescrever do zero com as boas práticas',
   fb:'Reescrever antes de entender é arriscado: você perde o comportamento atual sem saber quais regras implícitas ele carrega. Instrumente primeiro, observe o comportamento real, e então refatore com base em evidência.'}
 ],
 reforco:'A frase que resume a mentalidade: **se não é observável, você não sabe se funciona.** Antes de melhorar qualquer pipeline herdado, instrumente-o.'
}});

ESTUDO.add('eng-m7', {
id:'eng-m7-u2', ordem:2, titulo:'Contrato de dados: o combinado com quem fornece',
texto:[
 'A maior parte dos incidentes de pipeline não nasce dentro dele. Nasce na origem: alguém renomeou uma coluna, mudou o formato da data, passou a enviar o arquivo às 10h em vez das 6h, ou incluiu uma categoria nova que ninguém previu.',
 'O **contrato de dados** é o acordo explícito entre quem produz e quem consome. Ele responde: quais campos existem e de que tipo; quais são obrigatórios; qual o volume esperado; até que horas chega; o que acontece se mudar. Não precisa ser um documento formal de dez páginas — pode ser uma página combinada por e-mail. O que importa é ser **explícito**.',
 'Sem contrato, a mudança na origem chega como surpresa e a culpa recai sobre quem consome ("o BI está errado"). Com contrato, a conversa muda: houve uma alteração que não foi comunicada, e existe um combinado para revisar.',
 'A contrapartida técnica é validar na entrada. O pipeline deve verificar o que recebeu **antes** de processar: as colunas esperadas existem? Os tipos batem? O volume está dentro da faixa? Chegou dentro da janela? Falhar cedo, com mensagem clara, é infinitamente mais barato que descobrir três camadas depois.'
],
caso:{t:'A coluna que mudou de nome',
 p:'A origem renomeou `valor_total` para `valor_bruto` sem avisar. Seu pipeline usa um SELECT com nomes explícitos e quebrou às 3h. O dashboard não atualizou e a diretoria percebeu às 8h.'},
q:{
 pergunta:'Qual é a resposta mais completa a esse incidente?',
 ops:[
  {t:'Corrigir o mapeamento agora; criar validação de esquema na entrada com mensagem clara; e acordar com a origem um aviso prévio para mudanças',
   ok:true,
   fb:'Isso: as três camadas. A correção imediata restabelece o serviço; a validação de esquema faz o próximo incidente falhar com "coluna valor_total ausente" em vez de um erro genérico; e o acordo ataca a causa, que é organizacional, não técnica.'},
  {t:'Usar SELECT * para o pipeline nunca mais quebrar por nome de coluna',
   fb:'Isso troca uma falha ruidosa por uma silenciosa — que é bem pior. Com `SELECT *`, a coluna renomeada entraria como campo novo, o campo esperado ficaria nulo, e o número sairia errado sem ninguém perceber. Prefira quebrar alto.'},
  {t:'Adicionar um try/except para o pipeline seguir mesmo com erro',
   fb:'Engolir a exceção faz o processo "terminar com sucesso" publicando dado incompleto. É o pior padrão possível em pipeline: transforma uma falha detectável em uma falha invisível.'},
  {t:'Cobrar formalmente o time da origem pelo prejuízo',
   fb:'Sem um combinado prévio, não havia obrigação de avisar — a cobrança gera atrito e não previne a próxima. O que previne é estabelecer o contrato agora, de forma colaborativa.'}
 ],
 reforco:'Todo incidente de origem merece três respostas: correção imediata, detecção mais rápida da próxima vez, e acordo com quem fornece. Só a primeira é técnica de verdade.'
}});

ESTUDO.add('eng-m7', {
id:'eng-m7-u3', ordem:3, titulo:'Observabilidade: freshness, volume e qualidade',
texto:[
 'Observabilidade de dados responde a uma pergunta simples: **como eu sei que está tudo certo agora, sem ninguém me avisar?** Ela se apoia em três sinais.',
 '**Frescor (freshness).** Quando foi a última atualização bem-sucedida? Se a tabela deveria atualizar às 3h e ainda está com o dado de anteontem, isso precisa gerar alerta — independentemente de o pipeline ter registrado erro. Muita falha se manifesta como ausência de execução, não como exceção.',
 '**Volume.** Quantas linhas entraram, comparado ao padrão histórico? Uma carga que normalmente traz 400 mil linhas e hoje trouxe 12 mil não vai gerar erro nenhum: ela vai simplesmente gravar 12 mil. O alerta de faixa esperada é o que pega isso.',
 '**Qualidade.** A chave continua única? Os campos críticos estão preenchidos? Os valores estão dentro do domínio permitido? Existe fato sem dimensão correspondente?',
 'Um detalhe de maturidade: alerta que dispara todo dia deixa de ser lido, e leva junto os alertas legítimos. Se uma regra falha cronicamente, ou ela está errada ou o processo está errado — conviver com o ruído não é opção.'
],
caso:{t:'Os 12 mil registros',
 p:'A carga diária de pedidos normalmente traz entre 380 e 420 mil linhas. Hoje trouxe 12 mil. O pipeline terminou com sucesso, sem nenhum erro, e o dashboard atualizou normalmente.'},
q:{
 pergunta:'Que tipo de monitoramento pegaria isso, e por quê?',
 ops:[
  {t:'Alerta de volume por faixa esperada — porque o processo não falhou tecnicamente, só recebeu menos dado do que o normal',
   ok:true,
   fb:'Exato. Nenhum monitoramento de erro pegaria isso: não houve erro. O sinal disponível é estatístico — o volume saiu da faixa histórica. Esse é o tipo de verificação que separa pipeline instrumentado de pipeline que só sabe reclamar quando quebra.'},
  {t:'Monitoramento de exceção no log do pipeline',
   fb:'Não haveria nada no log: o processo executou do início ao fim sem exceção. Monitorar erro só pega falha ruidosa; falha silenciosa exige verificação sobre o **resultado**, não sobre a execução.'},
  {t:'Verificação de frescor da tabela',
   fb:'O frescor está bom — a tabela foi atualizada hoje, no horário. Esse alerta pegaria uma carga que não rodou, mas não uma que rodou com pouco dado. Por isso os três sinais são complementares.'},
  {t:'Teste de unicidade da chave primária',
   fb:'A unicidade provavelmente continua válida nas 12 mil linhas. Testes de integridade verificam se o dado que chegou é consistente; não verificam se ele está **completo**.'}
 ],
 reforco:'Monitore os três: frescor (atualizou no horário?), volume (quantidade dentro da faixa?) e qualidade (o dado é íntegro?). Cada um pega uma classe diferente de falha — e a mais perigosa, a silenciosa, só aparece nos dois últimos.'
}});

ESTUDO.add('eng-m7', {
id:'eng-m7-u4', ordem:4, titulo:'Custo e tempo também são requisitos',
texto:[
 'Em nuvem, custo é consequência direta de decisão técnica — e por isso vira responsabilidade de engenharia, não do financeiro. Uma query mal escrita no Athena que varre o dataset inteiro em vez de uma partição pode custar centenas de vezes mais. Um cluster Redshift provisionado para três consultas semanais paga 24 horas por dia por ociosidade.',
 'A mesma lógica vale para tempo de execução. Um pipeline que roda em 6 minutos pode ser reprocessado à vontade quando algo dá errado. Um que roda em 4 horas transforma qualquer incidente em uma decisão difícil: reprocessar significa não ter o dado a tempo.',
 'Isso muda o desenho. Preferir formato colunar comprimido, particionar pelo campo que se filtra, materializar agregações que muitos consomem, processar de forma incremental em vez de recarregar tudo — todas essas escolhas afetam custo e tempo ao mesmo tempo.',
 'A prática que fecha o ciclo: **medir e registrar**. Anote o tempo de execução e o volume processado a cada rodada. Assim você percebe a degradação antes de ela virar incidente — um pipeline que passou de 6 para 20 minutos em três meses está te avisando de algo.'
],
caso:{t:'A fatura que triplicou',
 p:'O custo de consultas do Athena triplicou em dois meses. O volume de dados no lake cresceu 20% no período. Não houve mudança de arquitetura nem aumento no número de usuários.'},
q:{
 pergunta:'Por onde você começa a investigar?',
 ops:[
  {t:'Pelo volume de dados varridos por consulta: provavelmente há queries sem filtro de partição ou usando SELECT *, e o crescimento do lake amplificou o efeito',
   ok:true,
   fb:'Exato, e note o raciocínio: o custo cresceu muito mais que o volume, então o que mudou foi a **eficiência** por consulta, não a quantidade de dado. O Athena cobra por dados varridos e reporta esse número em cada execução — é a métrica que responde diretamente.'},
  {t:'Pedir aumento de orçamento, já que o lake cresceu',
   fb:'Aqui o custo foi tratado como consequência inevitável do crescimento. Mas 20% mais dado não explica 200% mais custo — a desproporção é justamente a pista de que existe ineficiência a corrigir.'},
  {t:'Migrar para Redshift, que tem custo fixo',
   fb:'Trocar o modelo de cobrança sem entender a causa pode sair mais caro ainda, e você levaria as consultas ineficientes para o novo ambiente. Diagnostique antes de mudar de arquitetura.'},
  {t:'Reduzir o histórico do lake para diminuir o volume',
   fb:'Isso ataca o sintoma e destrói capacidade analítica. Se as consultas filtrassem por partição, o histórico antigo sequer seria lido — e não custaria nada a mais.'}
 ],
 reforco:'Custo em nuvem é métrica de engenharia. Monitore dados varridos por consulta, tempo de execução por pipeline e configure alerta de orçamento desde o primeiro dia.'
}});

/* ═══════════════ MÓDULO 8 — IA COM CRITÉRIO ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m8', num:8, mod:'agentes', nome:'IA com critério: código e agentes',
resumo:'Como revisar o que a IA gera e o que muda quando ela deixa de responder e passa a agir.',
min:14,
consolidado:[
 'Código gerado por IA roda sem erro e pode estar semanticamente errado — leia antes de executar.',
 'Agente é modelo + ferramentas + memória + loop de decisão.',
 'Ação irreversível exige confirmação humana explícita.',
 'Quem revisa, aprova e publica responde pelo resultado.'
]});

ESTUDO.add('eng-m8', {
id:'eng-m8-u1', ordem:1, titulo:'Revisar código de IA: o checklist mental',
texto:[
 'Código gerado por IA tem uma característica perigosa: ele quase sempre **roda**. A sintaxe está correta, as funções existem, nada explode. O erro, quando existe, é semântico — o código faz algo diferente do que você precisava, e devolve um número plausível.',
 'Por isso a revisão precisa de método, não de intuição. Quatro perguntas cobrem a maior parte dos casos.',
 '**Trata erro?** O que acontece se a origem estiver vazia, se a rede cair no meio, se um campo vier nulo? Código de exemplo assume o caminho feliz.',
 '**Expõe algo?** Credencial no meio do código, log imprimindo dado sensível, consulta sem filtro de permissão.',
 '**É eficiente ou é força bruta?** O laço que faz uma chamada de API por registro funciona com 10 e derruba a integração com 40 mil.',
 '**Existe forma mais simples?** Frequentemente a resposta é sim, e a versão simples é a que o time vai conseguir manter.',
 'E o teste que pega mais defeito em análise: **rode mentalmente com casos de borda**. Entrada vazia, valor duplicado, NULL na chave, período sem dados. É onde a lógica costuma escorregar.'
],
caso:{t:'A query que parecia perfeita',
 p:'Você pediu à IA uma query de retenção por coorte. Ela devolveu algo bem estruturado, com CTEs nomeadas e comentários. A query executa e devolve percentuais entre 40% e 70% — números plausíveis. Você tem 20 minutos antes da reunião.'},
q:{
 pergunta:'O que você faz nesses 20 minutos?',
 ops:[
  {t:'Verificar a semântica das agregações (COUNT de conta ou de evento?), o tratamento de NULL e comparar uma coorte com um número que você já conhece',
   ok:true,
   fb:'Isso, e a ordem importa: as agregações são onde mora o erro que mais engana, porque produzem números plausíveis. A comparação com um valor conhecido é o teste definitivo — é a única coisa que prova que o resultado está certo, e não apenas verossímil.'},
  {t:'Apresentar com a ressalva de que foi gerado por IA e ainda não validado',
   fb:'Transferir a incerteza para a audiência não é o papel de quem apresenta. Se o número não está validado, ele não deveria ser apresentado como resultado — melhor apresentar sem ele do que com um asterisco que ninguém vai lembrar.'},
  {t:'Rodar em produção e comparar com o dashboard atual',
   fb:'Comparar com uma referência é ótimo. Rodar direto em produção sem ler é que é o problema: você não sabe o que a query faz, e em análise o custo é de carga, mas o hábito é o mesmo que leva a rodar um UPDATE sem WHERE.'},
  {t:'Confiar: números entre 40% e 70% estão dentro do esperado para retenção',
   fb:'Plausibilidade é a armadilha central deste caso. Um erro de agregação (contar eventos em vez de contas distintas) produz números perfeitamente plausíveis — e completamente errados. Faixa esperada é filtro grosseiro, não validação.'}
 ],
 reforco:'A validação que prova alguma coisa é a comparação com um número conhecido. Todo o resto — sintaxe correta, faixa plausível, código bonito — é indício, não prova.'
}});

ESTUDO.add('eng-m8', {
id:'eng-m8-u2', ordem:2, titulo:'Agente de IA: quando ela deixa de responder e passa a agir',
texto:[
 'Um prompt comum é uma troca: você pergunta, o modelo responde, acabou. Um **agente** é diferente: ele recebe um objetivo, decide quais ações tomar, executa essas ações através de ferramentas, observa o resultado e decide de novo — em um laço, até concluir.',
 'Ele tem quatro componentes. O **modelo**, que raciocina e decide. As **ferramentas** (tools), que são as ações disponíveis: consultar um banco, chamar uma API, ler um arquivo. A **memória**, que mantém o contexto entre as etapas. E o **loop de decisão**, que repete o ciclo até o objetivo ser atingido ou um limite ser atingido.',
 'A mudança de natureza é essa: ele **age**. Um erro em um prompt comum gera um texto errado que você descarta. Um erro em um agente gera uma **ação** — um registro alterado, um e-mail enviado, uma tabela sobrescrita.',
 'Daí decorrem três cuidados inegociáveis. Ação irreversível (excluir, enviar, aprovar, pagar) exige confirmação humana explícita. Ferramentas recebem permissão mínima — se ele só precisa ler, a credencial não pode escrever. E o laço precisa de limite: número máximo de iterações e teto de custo, porque um agente em loop consome chamadas de API indefinidamente.'
],
caso:{t:'O agente de atendimento a chamados',
 p:'Você quer um agente que leia o chamado, consulte o Salesforce, gere um resumo e atualize o status do caso. Um colega sugere dar ao agente as mesmas permissões do seu usuário, para não travar em falta de acesso.'},
q:{
 pergunta:'Qual é o problema dessa sugestão?',
 ops:[
  {t:'O agente passaria a poder tudo que você pode, inclusive excluir e alterar dados fora do escopo dele — e ações erradas seriam feitas em seu nome',
   ok:true,
   fb:'Exato, e há um agravante de rastreabilidade: as ações apareceriam no log como suas, tornando impossível distinguir o que você fez do que o agente fez. A configuração correta é um usuário dedicado, com leitura no que ele precisa consultar e escrita apenas no campo de status.'},
  {t:'Nenhum, desde que o agente seja bem testado antes',
   fb:'Teste reduz a probabilidade de erro, não o **alcance** dele. Segurança se projeta para o caso em que o erro acontece: com permissão ampla, um comportamento inesperado tem consequência ampla.'},
  {t:'O problema é de desempenho: muitas permissões deixam a consulta lenta',
   fb:'Permissão não afeta desempenho de forma relevante. A questão aqui é de risco e de rastreabilidade, não de velocidade.'},
  {t:'Só seria problema se o agente fosse acessível por usuários externos',
   fb:'O risco existe mesmo em uso interno: um laço de decisão que interpreta mal o objetivo pode agir de forma destrutiva sem qualquer intenção maliciosa. Menor privilégio protege de erro, não só de ataque.'}
 ],
 reforco:'Para agente: usuário dedicado, permissão mínima por ferramenta, confirmação humana em ação irreversível, e limite de iterações e de custo no laço.'
}});

/* ═══════════════ MÓDULO 9 — SAÚDE DE BANCO E BI ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m9', num:9, mod:'saude', nome:'Saúde de banco de dados e de BI',
resumo:'Como saber que está tudo bem antes de alguém reclamar — e quais sinais indicam degradação silenciosa.',
min:12,
consolidado:[
 'Dashboard saudável tem dado fresco, carga rápida e número reconciliado.',
 'Query saudável usa índice, lê o volume proporcional ao que devolve e tem tempo estável.',
 'Banco saudável não acumula conexões nem locks longos.',
 'O pior estado não é o quebrado — é o que parece bom e está errado.'
]});

ESTUDO.add('eng-m9', {
id:'eng-m9-u1', ordem:1, titulo:'O dashboard está funcionando bem?',
texto:[
 '"Está funcionando" costuma significar "abre sem erro" — e isso é o critério mais fraco possível. Um dashboard saudável se avalia por quatro dimensões.',
 '**Frescor.** O dado é do período que o usuário acredita estar vendo? Exibir a hora da última atualização no próprio relatório resolve metade das dúvidas antes de virarem chamado.',
 '**Desempenho.** Quanto tempo até a primeira informação útil aparecer? Acima de 10 segundos, o usuário abandona ou passa a exportar para Excel — e aí você perdeu o controle do dado.',
 '**Corretude.** O número reconcilia com a fonte oficial? Isso exige uma conferência periódica, não apenas na entrega.',
 '**Uso.** Alguém abre? Um dashboard sem acesso há três meses não é um ativo, é manutenção sem retorno — e vale desligar ou entender por que não serviu.',
 'Existe um sintoma que merece atenção especial porque é silencioso: **número inflado por duplicação**. Nada quebra, o relatório abre rápido, o valor parece razoável — e está errado porque um relacionamento passou a duplicar linhas depois que a origem mudou.'
],
caso:{t:'Ninguém reclamou, mas...',
 p:'Você assume um dashboard usado pela diretoria há dois anos. Ele abre em 4 segundos, atualiza diariamente e ninguém nunca reclamou.'},
q:{
 pergunta:'O que você verifica primeiro?',
 ops:[
  {t:'Se os números reconciliam com a fonte oficial hoje — ausência de reclamação não é evidência de corretude',
   ok:true,
   fb:'Isso. Frescor e desempenho já estão demonstrados pelo enunciado; o que não está demonstrado é a corretude. E é justamente a dimensão que ninguém percebe: se o número está 6% inflado há dois anos, ninguém reclama, porque não há com o que comparar no dia a dia.'},
  {t:'O tempo de carregamento em diferentes horários',
   fb:'Vale medir, mas 4 segundos já é um bom indicador. Você estaria refinando a dimensão que já está saudável enquanto a mais crítica segue sem verificação.'},
  {t:'Se a documentação está atualizada',
   fb:'Importante para manutenção, mas não responde se o dashboard está certo. Documentação descreve a intenção; reconciliação verifica o resultado.'},
  {t:'Nada — se ninguém reclama, está funcionando',
   fb:'Esse é o raciocínio que a aula quer desfazer. Ausência de reclamação mede visibilidade do erro, não ausência de erro. Falha silenciosa é definida exatamente por não gerar reclamação.'}
 ],
 reforco:'Avalie dashboard por frescor, desempenho, corretude e uso. E estabeleça uma reconciliação periódica com a fonte oficial — não só na entrega.'
}});

/* ═══════════════ MÓDULO 10 — DIAGNÓSTICO ═══════════════ */
MODULO.add('engenharia', {
id:'eng-m10', num:10, mod:'diagnostico', nome:'Diagnóstico e troubleshooting',
resumo:'Aqui não se aprende conceito novo: treina-se o raciocínio de investigação. Dado um sintoma, por onde começar — e por quê.',
min:20,
consolidado:[
 'A ordem que resolve: origem → pipeline → banco → modelo → visual.',
 'A pergunta que economiza mais tempo: o que mudou desde que funcionava?',
 'Quando o problema atinge parte das pessoas, procure a diferença entre elas.',
 'A mensagem de erro classifica a camada: timeout é rede, 401 é credencial, 403 é permissão.'
]});

DIAG.add({
id:'diag-1', nivel:1, titulo:'O BI não trouxe os dados de ontem',
sintoma:'Na segunda de manhã, o dashboard de vendas mostra dados apenas até sexta-feira. O refresh está agendado para todo dia às 3h. Ninguém alterou o relatório.',
pergunta:'Onde você investiga primeiro, e por quê?',
ops:[
 {t:'No histórico de atualização do dataset: descobrir se o refresh de sábado e domingo rodou e se falhou',
  ok:true,
  fb:'Certo, e por um bom motivo: é a verificação mais rápida e a que mais elimina hipóteses de uma vez. Se o refresh falhou, você já tem a mensagem de erro e a camada. Se rodou com sucesso, o problema está na origem — e você acabou de dividir a investigação pela metade com dois cliques.'},
 {t:'No banco de dados, conferindo se os dados de sábado e domingo existem lá',
  fb:'É uma verificação necessária, mas não a primeira. Se o refresh nem executou, o dado poderia estar perfeito no banco e o resultado seria o mesmo. Comece pelo passo que separa "não atualizou" de "atualizou sem dado" — isso decide para que lado ir.'},
 {t:'Refazendo o relatório no Power BI',
  fb:'Aqui houve troca de camada. O relatório não mudou e a apresentação não é a causa quando o dado simplesmente não está lá. Mexer na camada visual diante de um problema de dado é o erro mais comum — e o que mais consome tempo sem resultado.'},
 {t:'Perguntando ao time de negócio se houve vendas no fim de semana',
  fb:'Não é absurdo — em algumas operações o fim de semana realmente não tem movimento, e vale confirmar. Mas é uma hipótese barata que você checa **em paralelo**, não o primeiro passo. Comece pela evidência técnica que está ao seu alcance imediato.'}
],
causa:'A causa mais provável é falha no agendamento de refresh (gateway offline, credencial expirada ou timeout), ou uma janela de manutenção no fim de semana que derrubou a origem.',
caminho:[
 'Histórico de atualização do dataset: rodou? falhou? qual mensagem?',
 'Se falhou: ler o erro — credencial, gateway, timeout, limite de capacidade.',
 'Se rodou com sucesso: consultar a origem e verificar se o dado do período existe.',
 'Se não existe na origem: subir para o pipeline que alimenta a origem.',
 'Só depois de tudo isso, olhar filtros e medidas do relatório.'
],
licao:'Siga o fluxo do dado de trás para frente, e comece sempre pela verificação mais barata que elimina mais hipóteses.'
});

DIAG.add({
id:'diag-2', nivel:2, titulo:'O card mostra número inflado',
sintoma:'Um card de faturamento passou a mostrar R$ 8,4 milhões. O valor real é cerca de R$ 4,2 milhões — praticamente o dobro. O relatório não foi alterado. Na semana passada estava correto.',
pergunta:'Qual a primeira hipótese e como você a testa?',
ops:[
 {t:'Duplicação de linhas por relacionamento ou join — testo comparando a contagem de linhas da fato com a contagem de chaves distintas',
  ok:true,
  fb:'Exato, e o sinal que sustenta a hipótese é a proporção: praticamente o dobro sugere que cada linha está sendo contada duas vezes. O teste que você propôs é decisivo e leva um minuto — se linhas > chaves distintas, está confirmado.'},
 {t:'Erro na medida DAX — reviso a fórmula',
  fb:'A medida não mudou e antes estava certa, então ela dificilmente é a causa. Quando algo funcionava e parou, procure **o que mudou** — e o que costuma mudar sozinho é o dado, não a fórmula.'},
 {t:'Problema de formatação no visual',
  fb:'Formatação alteraria a escala (mil vs milhão), produzindo um número 1.000 vezes maior ou menor. O dobro exato é assinatura de duplicação de linhas, não de formatação.'},
 {t:'A empresa realmente vendeu o dobro',
  fb:'Vale confirmar com o negócio, e é rápido. Mas dobrar exatamente é um padrão suspeito demais — crescimento real raramente é tão redondo. Use a forma do erro como pista.'}
],
causa:'A causa mais provável é a origem ter passado a enviar registros duplicados (carga executada duas vezes), ou uma dimensão que ganhou linhas duplicadas e transformou o relacionamento em muitos-para-muitos.',
caminho:[
 'Comparar COUNT(*) com COUNT(DISTINCT chave) na fato.',
 'Se houver duplicidade: verificar se a carga rodou duas vezes na data.',
 'Se a fato estiver íntegra: procurar duplicidade na dimensão relacionada.',
 'No modelo, conferir a cardinalidade dos relacionamentos.',
 'Corrigir a causa e criar um teste de unicidade que falhe se voltar a ocorrer.'
],
licao:'A forma do erro é pista: dobro sugere duplicação; ordem de mil sugere formatação; diferença pequena sugere critério de recorte diferente.'
});

DIAG.add({
id:'diag-3', nivel:2, titulo:'A automação parou no meio',
sintoma:'Sua automação em Python que consome a API do Salesforce rodou por 40 minutos e parou. O log final mostra apenas "Erro na requisição". Parte dos registros foi processada.',
pergunta:'Qual é o seu primeiro movimento?',
ops:[
 {t:'Descobrir qual foi o erro real — a mensagem genérica indica exceção engolida; preciso do status code e do corpo da resposta',
  ok:true,
  fb:'Isso. Sem o código de resposta você está adivinhando entre rate limit (429), token expirado (401), permissão (403) e falha do servidor (5xx) — e cada um leva a uma correção completamente diferente. Melhorar o log é parte da correção, não desvio dela.'},
 {t:'Rodar de novo, porque pode ter sido instabilidade momentânea',
  fb:'Rodar de novo sem saber a causa tem dois riscos: se a carga não for idempotente, você duplica os registros já processados; e se a causa for rate limit, você piora o bloqueio. Diagnostique antes de repetir.'},
 {t:'Aumentar o timeout e o número de tentativas',
  fb:'É uma correção às cegas — pode ser exatamente o oposto do necessário. Se a causa for limite de API, mais tentativas agravam o problema.'},
 {t:'Verificar se o Salesforce está fora do ar',
  fb:'É rápido de checar (status.salesforce.com) e vale como verificação paralela. Mas 40 minutos de execução bem-sucedida antes da falha sugerem algo que se **esgotou** durante o processo — cota ou token — mais do que uma indisponibilidade repentina.'}
],
causa:'As causas mais prováveis, nessa ordem: limite de API atingido (429) depois de 40 minutos de chamadas, ou token de acesso expirado durante a execução (401).',
caminho:[
 'Melhorar o log para registrar status code, corpo da resposta e cabeçalhos.',
 'Verificar o consumo de API da org no Setup, no período da execução.',
 'Conferir a validade do token e se há renovação automática implementada.',
 'Avaliar o desenho: uma chamada por registro? Trocar por operação em lote.',
 'Tornar a carga idempotente (upsert por External Id) para que reprocessar seja seguro.'
],
licao:'Log sem contexto transforma cinco minutos de diagnóstico em uma tarde. Registre sempre status, resposta e o identificador do registro em processamento.'
});

DIAG.add({
id:'diag-4', nivel:3, titulo:'A query ficou 20 vezes mais lenta',
sintoma:'Uma query que rodava em 2 segundos passou a levar 40. Nada no código dela mudou. O volume da tabela cresceu de 8 para 60 milhões de linhas no último mês.',
pergunta:'Por onde começa a investigação?',
ops:[
 {t:'Pelo plano de execução, comparando linhas estimadas com reais — quero saber se o otimizador mudou de estratégia',
  ok:true,
  fb:'Exato. O plano responde diretamente **o que o banco está fazendo**, em vez de te obrigar a supor. A diferença entre estimado e real é o sinal mais confiável: se ele estimou milhares e leu milhões, escolheu a estratégia errada, e você já sabe onde atuar.'},
 {t:'Criando índices nas colunas do WHERE',
  fb:'Pode até ser a solução final, mas criar índice antes de ver o plano é tentativa e erro — e tem custo permanente de escrita. Se o filtro tiver função aplicada sobre a coluna, o índice novo será ignorado do mesmo jeito.'},
 {t:'Aumentando os recursos do servidor',
  fb:'Trata o sintoma pagando mais caro, e o alívio é temporário: quando o volume dobrar de novo, o problema volta. Escalar hardware é resposta legítima **depois** de descartar plano ruim.'},
 {t:'Reduzindo o período consultado pela query',
  fb:'Isso melhora o tempo mas muda o resultado — você entregaria menos análise. Só é aceitável se o negócio realmente não precisar do período completo, o que é decisão dele, não sua.'}
],
causa:'A causa mais provável é o predicado não-SARGable (função sobre a coluna filtrada) somado a estatísticas desatualizadas após a carga em massa, levando o otimizador a escolher varredura completa.',
caminho:[
 'Obter o plano de execução e comparar linhas estimadas com reais.',
 'Procurar função aplicada sobre coluna filtrada (YEAR, CAST, UPPER).',
 'Reescrever o filtro como intervalo para permitir uso de índice.',
 'Atualizar estatísticas da tabela após a carga em massa.',
 'Só então avaliar índice composto na ordem dos filtros mais seletivos.',
 'Para dashboard, considerar uma camada agregada.'
],
licao:'Quando algo funcionava e degradou, procure o que mudou. Aqui mudou o volume — e volume muda a decisão do otimizador, não só o tempo.'
});

DIAG.add({
id:'diag-5', nivel:3, titulo:'O erro que só acontece às vezes',
sintoma:'Uma integração falha aproximadamente uma vez a cada dez execuções. Quando você roda manualmente para investigar, funciona. O erro não tem padrão de horário aparente.',
pergunta:'Como você investiga algo que não se reproduz?',
ops:[
 {t:'Instrumentar antes de investigar: registrar timestamp, duração, volume e resposta de cada execução, para achar o padrão nos dados em vez de tentar reproduzir',
  ok:true,
  fb:'Isso, e é a única abordagem que funciona com erro intermitente. Tentar reproduzir manualmente é justamente o que não vai acontecer — você executa em condições diferentes das que causam a falha. Com dados de várias execuções, o padrão aparece: horário, volume, concorrência.'},
 {t:'Adicionar retry automático para contornar as falhas',
  fb:'Isso esconde o sintoma e pode piorar as coisas se a causa for rate limit ou concorrência. E se a operação não for idempotente, o retry passa a duplicar dados — você troca um erro visível por um silencioso.'},
 {t:'Rodar manualmente várias vezes até reproduzir',
  fb:'Consome tempo e raramente funciona, porque o contexto do agendamento é diferente do manual: outros processos concorrendo, volume distinto, credencial diferente. O que difere entre os dois contextos costuma ser a própria causa.'},
 {t:'Aumentar o timeout, já que intermitência costuma ser lentidão',
  fb:'É uma hipótese entre várias, e você a escolheu sem evidência. Intermitência também pode ser rate limit, concorrência, lock, cache ou dado específico de alguns dias.'}
],
causa:'As causas mais comuns de erro intermitente: rate limit atingido quando outro processo concorre no mesmo período; timeout sob volume maior que o normal; lock no banco por processo concorrente; ou um registro específico com dado que quebra a lógica.',
caminho:[
 'Instrumentar: horário, duração, volume, status, mensagem completa.',
 'Coletar de 10 a 20 execuções e cruzar falhas com horário e volume.',
 'Verificar o que mais roda no mesmo período (concorrência).',
 'Se o volume estiver correlacionado, investigar timeout e limites.',
 'Se for registro específico, isolar e reproduzir só com ele.'
],
licao:'Erro intermitente se resolve com dado, não com tentativa. Instrumente primeiro; o padrão aparece na terceira ou quarta ocorrência.'
});

DIAG.add({
id:'diag-6', nivel:3, titulo:'Rodou com sucesso, mas o dado não chegou',
sintoma:'Um Flow do Salesforce registra execução bem-sucedida no debug. O registro deveria ter sido criado no objeto de destino, mas não está lá. Nenhum erro aparece em lugar nenhum.',
pergunta:'Por onde você começa?',
ops:[
 {t:'Verificar se o critério de entrada e as condições internas do Flow foram realmente satisfeitos — "executou com sucesso" pode significar que ele rodou e não fez nada',
  ok:true,
  fb:'Exato, e essa distinção é a chave: um Flow que avalia uma Decision e segue pelo caminho vazio termina com sucesso legítimo, sem criar nada. Sucesso significa "terminei sem erro", não "fiz o que você esperava".'},
 {t:'Verificar se o registro foi criado e depois excluído por outra automação',
  fb:'É uma hipótese real e vale checar no histórico depois. Mas comece pelo mais simples e mais provável: confirmar se a criação chegou a ser tentada. Investigar exclusão antes de confirmar a criação é começar pelo passo dois.'},
 {t:'Recriar o Flow do zero',
  fb:'Reconstruir sem entender a causa costuma reproduzir o mesmo comportamento — e você perde o histórico que ajudaria a diagnosticar. Entenda antes de reescrever.'},
 {t:'Verificar se o usuário tem permissão de criar registros no objeto de destino',
  fb:'Boa hipótese e vale checar. Mas falta de permissão normalmente **gera erro** no Flow, não sucesso silencioso. O sintoma "sucesso sem efeito" aponta mais para caminho lógico não percorrido do que para bloqueio de permissão.'}
],
causa:'A causa mais provável é uma condição do Flow que não foi satisfeita — critério de entrada, Decision seguindo pelo caminho padrão, ou filtro de Get Records que não encontrou registro e seguiu com variável vazia.',
caminho:[
 'Abrir o debug detalhado e seguir o caminho percorrido, elemento a elemento.',
 'Conferir em qual Decision ele saiu do caminho esperado.',
 'Verificar se algum Get Records voltou vazio e não foi tratado.',
 'Conferir critério de entrada contra os valores reais do registro.',
 'Só depois investigar permissão e automações concorrentes.'
],
licao:'"Executou com sucesso" responde se houve erro — não se houve efeito. Sempre valide o resultado esperado, não o status da execução.'
});
