/* ═══════════════════════════════════════════════════════════
   DataLab OS · NÍVEIS DE CARREIRA
   O que Júnior, Pleno e Sênior de fato fazem — em
   comportamento observável, não em anos de experiência.
   ═══════════════════════════════════════════════════════════ */

NIVEL.add({
id:'junior', nome:'Júnior', em:'◈', cor:'#00ffa3',
frase:'Executa bem o que foi pedido, com direção.',
resumo:'O júnior é avaliado pela qualidade da execução. Alguém define o problema e o caminho; ele entrega com correção e faz boas perguntas quando trava. Não é falta de capacidade — é a etapa em que se constrói repertório.',
secoes:[
 {t:'O que ele faz no dia a dia', passos:[
  'Recebe uma tarefa definida ("crie este relatório com estes filtros") e entrega.',
  'Escreve queries e medidas a partir de um requisito já traduzido.',
  'Corrige bugs apontados por outra pessoa.',
  'Atualiza dashboards existentes e ajusta visuais.',
  'Documenta o que fez, quando pedido.'
 ]},
 {t:'O que se espera tecnicamente', tabela:{cab:['Área','Nível esperado'],linhas:[
   ['SQL','JOIN, GROUP BY, subquery; começa a usar window functions'],
   ['Power BI','Medidas simples, relacionamentos básicos, visuais bem formatados'],
   ['Python','Scripts que rodam; pandas para manipulação básica'],
   ['Git','clone, commit, push, branch; ainda tem medo de conflito'],
   ['Negócio','Entende a área que atende; ainda não questiona a métrica']
 ]}},
 {t:'O que trava o júnior', passos:[
  'Entregar rápido sem conferir o número — e o erro aparecer na reunião.',
  'Não avisar quando travou, e perder dois dias em algo que se resolveria com uma pergunta.',
  'Aceitar o pedido literal sem entender o objetivo por trás.',
  'Copiar solução da internet ou da IA sem entender o que ela faz.'
 ]},
 {t:'O que faz virar pleno', passos:[
  'Começar a conferir o próprio trabalho antes de entregar — validação virou hábito.',
  'Perguntar "para que serve esse número?" antes de construir.',
  'Resolver o problema inteiro, incluindo os casos de borda que ninguém mencionou.',
  'Precisar de menos acompanhamento: recebe o problema, não o passo a passo.'
 ]},
 {dica:'O maior salto do júnior não é técnico, é de hábito: parar de entregar o que foi pedido e passar a entregar o que foi pedido **conferido**.'}
],
autoavaliacao:[
 'Entrego uma query sem conferir o resultado contra outra fonte',
 'Preciso que alguém me diga qual o próximo passo da tarefa',
 'Tenho receio de mexer em algo que já está em produção',
 'Quando o número não bate, não sei por onde começar a investigar'
]});

NIVEL.add({
id:'pleno', nome:'Pleno', em:'◆', cor:'#ffc857',
frase:'Resolve o problema sozinho, do requisito à entrega.',
resumo:'O pleno recebe um problema, não uma tarefa. Ele traduz o pedido do negócio em solução técnica, decide o caminho, antecipa o que pode dar errado e entrega funcionando. A autonomia é a marca do nível.',
secoes:[
 {t:'O que ele faz no dia a dia', passos:[
  'Conversa com a área, entende o objetivo e traduz em requisito técnico.',
  'Decide a modelagem: qual grão, quais dimensões, o que materializar.',
  'Constrói o pipeline inteiro — extração, transformação e publicação.',
  'Investiga divergência de número até a causa raiz, sem precisar de ajuda.',
  'Revisa código de colegas em pull request.',
  'Documenta decisão e não só implementação.'
 ]},
 {t:'O que se espera tecnicamente', tabela:{cab:['Área','Nível esperado'],linhas:[
   ['SQL','Window functions, CTE, leitura de plano de execução, otimização'],
   ['Power BI','Contexto de filtro, time intelligence, performance do modelo'],
   ['Python','Código modular, tratamento de erro, logging, automação agendada'],
   ['Git','Fluxo com PR, resolve conflito sem pânico, revisa código alheio'],
   ['Cloud','Entende os serviços e consegue construir um pipeline simples'],
   ['Negócio','Questiona a métrica e propõe alternativa melhor']
 ]}},
 {t:'A diferença real para o júnior', p:'Não é saber mais funções. É **saber o que pode dar errado**. O pleno já viu um número inflar por fan-out, já viu integração quebrar por token expirado, já viu relatório atrasar porque a fonte manual não foi atualizada. Essa memória de falhas é o que muda o comportamento: ele valida antes, trata exceção e não confia no caminho feliz.'},
 {t:'O que trava o pleno', passos:[
  'Resolver tudo sozinho e não deixar rastro — vira gargalo de conhecimento.',
  'Escolher a solução tecnicamente elegante em vez da que o time consegue manter.',
  'Aceitar requisito ambíguo e descobrir na entrega que era outra coisa.',
  'Não dizer não: aceita todos os pedidos e nenhum sai bem.'
 ]},
 {t:'O que faz virar sênior', passos:[
  'Passar a pensar no sistema, não só na entrega: o que isso quebra daqui a seis meses?',
  'Escrever de forma que outra pessoa consiga manter — inclusive você daqui a um ano.',
  'Influenciar decisão antes de ela virar problema, em vez de consertar depois.',
  'Assumir a definição do número com o negócio, e não só a implementação.'
 ]},
 {dica:'O pleno entrega a solução. O sênior entrega a solução **e** reduz a chance de o problema voltar.'}
],
autoavaliacao:[
 'Consigo pegar um pedido vago e transformar em requisito claro sozinho',
 'Quando o número diverge, sei o roteiro de investigação de cor',
 'Meu código tem tratamento de erro e log, não só o caminho feliz',
 'Reviso pull request de colegas e consigo justificar o que aponto'
]});

NIVEL.add({
id:'senior', nome:'Sênior', em:'⬢', cor:'#00e5ff',
frase:'Resolve o problema certo e faz o time inteiro render mais.',
resumo:'O sênior é medido pelo impacto além das próprias mãos. Ele escolhe qual problema vale resolver, desenha soluções que sobrevivem à rotatividade do time e transforma conhecimento individual em padrão coletivo. Boa parte do trabalho dele é conversa, decisão e documentação — não código.',
secoes:[
 {t:'O que ele faz no dia a dia', passos:[
  'Questiona o pedido: "por que você precisa desse relatório?" — e às vezes a resposta muda a entrega inteira.',
  'Define arquitetura: onde o dado mora, qual o grão, o que é fonte de verdade.',
  'Conduz o acordo de definição de métrica entre áreas que discordam.',
  'Estabelece padrão: convenção de nomes, testes de qualidade, fluxo de revisão.',
  'Antecipa risco: o que quebra quando o volume dobrar, quando a pessoa X sair, quando a origem mudar.',
  'Faz o júnior e o pleno crescerem — por revisão, por par e por documentação.'
 ]},
 {t:'O que se espera tecnicamente', tabela:{cab:['Área','Nível esperado'],linhas:[
   ['SQL','Otimização, modelagem, decisão entre materializar e calcular em tempo real'],
   ['Power BI','Arquitetura de modelo, governança, camada semântica reutilizável'],
   ['Engenharia','Entende rede, API, autenticação, cloud e limites de plataforma'],
   ['Qualidade','Cria testes automatizados e monitoramento, não só corrige incidente'],
   ['Negócio','Traduz nos dois sentidos e é ouvido na decisão, não só na execução']
 ]}},
 {t:'A diferença real para o pleno', p:'O pleno responde bem à pergunta que recebe. O sênior avalia se a pergunta está certa. Quando o diretor pede "um dashboard de churn", o pleno entrega o dashboard; o sênior descobre que existem três definições de churn na empresa e que o problema real é a falta de acordo — e resolve isso primeiro, porque sem ele o dashboard nasce morto.'},
 {t:'O que se cobra e ninguém avisa', passos:[
  'Comunicação: explicar decisão técnica para quem não é técnico, sem simplificar a ponto de mentir.',
  'Priorização: dizer não com argumento e propor alternativa.',
  'Postura em incidente: conduzir a investigação com calma e comunicar status sem esconder o que ainda não sabe.',
  'Assumir erro publicamente e transformá-lo em controle para não repetir.'
 ]},
 {t:'Sinais de que você já está operando como sênior', passos:[
  'Procuram você para decidir, não só para executar.',
  'Você percebe o problema antes de ele virar incidente.',
  'Suas decisões continuam de pé depois que você sai do projeto.',
  'Outras pessoas conseguem manter o que você construiu sem te perguntar.'
 ]},
 {dica:'Não é sobre saber tudo. É sobre saber o que importa naquele contexto e conseguir levar o time junto. O sênior que só sabe e não comunica trava a equipe tanto quanto o que não sabe.'}
],
autoavaliacao:[
 'Questiono o pedido antes de executar quando ele não faz sentido',
 'Deixo o padrão documentado para o time seguir sem mim',
 'Antecipo o que quebra com crescimento de volume ou saída de pessoas',
 'Sou chamado para decidir arquitetura ou definição de métrica',
 'Consigo explicar uma decisão técnica para um diretor sem jargão'
]});
