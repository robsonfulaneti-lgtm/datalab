/* ═══════════════════════════════════════════════════════════
   PILAR 5 · PROMPTS PARA AS ÁREAS
   Não é "escrever bem com a IA". É transformar o problema de
   uma área em um prompt que ela usa sozinha, com critério de
   validação — e saber o que nunca entra ali.
   ═══════════════════════════════════════════════════════════ */

TRILHA.add({
id:'prompts', nome:'Prompts para as Áreas', icone:'🧠', cor:'#ff5cf0',
resumo:'Especializar-se em prompt para habilitar o comercial, o financeiro, o RH e a diretoria a usarem IA com segurança. Estrutura, ancoragem em dado real, critério de validação e o que não pode entrar.',
modulos:[
 {id:'metodo', nome:'Método', desc:'Estrutura, contexto, formato, decomposição'},
 {id:'habilitar', nome:'Habilitar as áreas', desc:'Template, validação, limites'},
 {id:'biblioteca', nome:'Biblioteca por setor', desc:'Prompts prontos para entregar'}
],
questoes:[], casos:[]
});

MODULO.add('prompts', {
id:'pr-1', num:1, mod:'metodo', nome:'Engenharia de prompt aplicada',
resumo:'Como sair do "pedir coisa pro ChatGPT" e chegar em prompt de produção: estrutura, ancoragem, formato verificável e decomposição. Mais o que diferencia quem entende de quem só cola.',
min:50,
consolidado:[
 'Prompt de produção tem papel, contexto, tarefa, formato e restrição.',
 'A IA não sabe o que só existe na sua empresa — contexto é obrigação sua.',
 'Formato que não pode ser verificado não pode ser confiado.',
 'Ancore em dado colado; sem dado, a IA preenche o vazio com plausibilidade.',
 'Um prompt que faz cinco coisas faz mal as cinco.'
]});

MODULO.add('prompts', {
id:'pr-2', num:2, mod:'habilitar', nome:'Habilitar as áreas de negócio',
resumo:'Transformar um prompt que funciona na sua mão em um template que o comercial usa sozinho — com variáveis, critério de validação e limite de dado. É isso que separa ajudar de virar gargalo.',
min:40,
consolidado:[
 'Template com [VARIÁVEIS] é o que a área consegue reusar sem você.',
 'Todo prompt entregue vai com instrução de como validar a resposta.',
 'Dado pessoal e dado de cliente têm regra antes de ir para qualquer IA.',
 'Prompt sem dono e sem versão apodrece em três meses.'
]});

/* ───────────────────────── MÓDULO 1 · MÉTODO ───────────────────────── */

ESTUDO.add('pr-1', {
id:'pr-1-u1', ordem:1, titulo:'Por que arquitetura e cloud te separam do vibe coder',
secoes:[
 {p:'Hoje qualquer pessoa consegue fazer a IA escrever uma query, um dashboard ou uma automação. Isso deixou de ser diferencial. O que a IA **não** faz por você é decidir se aquilo deve existir, onde deve rodar, quanto vai custar e o que quebra quando dobrar o volume.'},
 {t:'A diferença, em uma frase', p:'O vibe coder pede a solução. Quem entende de arquitetura **enuncia o problema com as restrições certas** — e por isso consegue julgar a resposta.'},
 {t:'O mesmo pedido, dois níveis', tabela:{cab:['Vibe','Com arquitetura'],linhas:[
   ['"Faz uma API que puxa os pedidos"','"Preciso expor pedidos para o BI. Volume de 2M linhas/dia, leitura analítica, não pode competir com a operação. Avalie réplica de leitura versus extração em lote e diga o custo de cada uma"'],
   ['"Automatiza esse processo"','"Esse processo roda 4x por dia e pode falhar no meio. Preciso que seja idempotente e retomável. Proponha o desenho e aponte onde ficam os pontos de falha"'],
   ['"Otimiza essa query"','"Essa query ficou 20x mais lenta após carga de histórico. O plano mostra scan com estimativa de 1.200 e real de 58M. Analise o predicado antes de sugerir índice"']
 ]}},
 {p:'Perceba o que mudou: o segundo prompt contém **volume, restrição, critério e sinal de diagnóstico**. Ele não pede mágica — pede análise dentro de um espaço de decisão que você delimitou. E você consegue avaliar a resposta porque conhece o espaço.'},
 {atencao:'O risco real do vibe coding não é a IA errar. É ela acertar de forma que funciona hoje e cobra caro depois: sem índice, sem idempotência, sem limite de custo, sem observabilidade. Quem não conhece esses nomes não percebe a falta deles na resposta.'}
],
caso:{t:'O pedido do diretor',
 p:'O diretor pede: "use IA e monta um painel que mostra tudo de vendas em tempo real". Você tem acesso ao Salesforce, a um banco SQL Server com o histórico e ao Power BI.'},
q:{
 pergunta:'Qual é a primeira coisa que você faz?',
 ops:[
  {t:'Traduzir "tempo real" e "tudo" em requisitos verificáveis — qual decisão o painel apoia, qual latência é aceitável, quais métricas — antes de escolher ferramenta',
   ok:true,
   fb:'Exato. "Tempo real" pode significar 5 segundos ou 1 hora, e a diferença entre as duas muda toda a arquitetura e todo o custo. "Tudo" nunca é tudo: é o conjunto de métricas que sustenta uma decisão específica. Levantar isso é o trabalho — e é justamente o que a IA não pode fazer no seu lugar, porque ela não tem acesso ao diretor.'},
  {t:'Pedir à IA para gerar o modelo e as medidas DAX, e refinar a partir do que vier',
   fb:'Você vai receber algo plausível e vai gastar duas semanas descobrindo que resolve a pergunta errada. A IA vai preencher as lacunas com suposições genéricas, porque você não deu as suas.'},
  {t:'Conectar o Power BI em DirectQuery no banco de produção para atender o "tempo real"',
   fb:'Isso coloca carga analítica direto no transacional — exatamente o padrão que trava a operação quando o painel é aberto. E você ainda não sabe se a latência exigida justifica esse custo.'},
  {t:'Dizer que "tempo real" não é possível com a infraestrutura atual',
   fb:'Provavelmente é possível em algum nível, e essa resposta encerra a conversa em que você deveria estar liderando. A posição é trazer as opções com latência e custo de cada uma.'}
 ],
 reforco:'Seu diferencial começa antes do prompt: na capacidade de transformar pedido vago em requisito com número. Ferramenta e IA vêm depois.'
}});

ESTUDO.add('pr-1', {
id:'pr-1-u2', ordem:2, titulo:'A anatomia de um prompt de produção',
secoes:[
 {p:'Prompt de conversa é descartável. **Prompt de produção** é um ativo: alguém vai usar amanhã, sem você por perto, e o resultado vai alimentar uma decisão. Ele tem cinco partes.'},
 {t:'As cinco partes', tabela:{cab:['Parte','Responde','Exemplo'],linhas:[
   ['Papel','De que lugar a IA fala','"Você é analista de crédito"'],
   ['Contexto','O que ela não tem como saber','Regras da empresa, o dado colado, o histórico'],
   ['Tarefa','O que fazer, em verbo','"Classifique", "compare", "liste", "reescreva"'],
   ['Formato','Como devolver','Tabela com 4 colunas, JSON, 3 bullets'],
   ['Restrição','O que não fazer','"Não invente valores", "use só o dado colado"']
 ]}},
 {t:'Antes e depois', codigo:
`❌ "Me ajuda a analisar essas vendas"

✅ Você é analista comercial de uma operadora de turismo.

   CONTEXTO
   Abaixo estão as vendas fechadas por consultor no último mês.
   Meta individual: R$ 180.000. Ticket médio esperado: R$ 3.500.
   [COLE AQUI A TABELA]

   TAREFA
   Classifique cada consultor em: acima da meta, perto (90-100%),
   abaixo. Para quem está abaixo, aponte se o problema é volume de
   vendas ou ticket médio baixo.

   FORMATO
   Tabela: consultor | % da meta | nº de vendas | ticket médio |
   diagnóstico (volume / ticket / ambos)

   RESTRIÇÃO
   Use exclusivamente os números da tabela colada. Se faltar dado
   para algum consultor, escreva "dado insuficiente" — não estime.`},
 {t:'Por que a restrição é a parte mais importante', p:'Sem ela, a IA preenche lacunas com o que é **estatisticamente plausível** — e plausível parece certo. Em relatório de vendas, um ticket médio inventado passa batido por três reuniões.'},
 {dica:'O teste do prompt bom: entregue-o a alguém da área sem explicar nada. Se a pessoa consegue usar e consegue perceber quando a resposta está errada, está pronto.'}
],
caso:{t:'O prompt que o comercial já usa',
 p:'Uma consultora do comercial te mostra o prompt dela: "analise esses leads e me diz quais são bons". Ela cola a lista do CRM e usa o resultado para priorizar ligações. Ela está satisfeita com o resultado.'},
q:{
 pergunta:'Qual é o problema mais grave e o que você acrescenta?',
 ops:[
  {t:'"Bom" não está definido, então o critério muda a cada execução; é preciso fixar o que qualifica um lead e exigir que a classificação cite o campo que a sustenta',
   ok:true,
   fb:'Exato, e o risco está escondido na satisfação dela: sem critério fixo, duas execuções com a mesma lista podem priorizar leads diferentes, e ninguém percebe. Exigir que cada classificação aponte o campo que a justifica — origem, ticket potencial, última interação — torna a resposta auditável e força a IA a se ancorar no dado.'},
  {t:'O prompt é curto demais; o problema é a falta de papel e formato',
   fb:'Papel e formato ajudam na apresentação, mas o erro central é de **conteúdo**: nenhum critério de qualificação foi dado. Um prompt longo com critério indefinido continua produzindo resultado instável.'},
  {t:'Ela não deveria usar IA para priorizar leads sem passar por você',
   fb:'Isso te transforma em gargalo e ela vai usar de todo jeito, só sem te contar. A especialização que te pediram é justamente habilitá-la a fazer isso bem sozinha.'},
  {t:'Está funcionando; o que falta é documentar o prompt',
   fb:'Documentar um prompt sem critério apenas registra a instabilidade. Primeiro conserte, depois documente.'}
 ],
 reforco:'Adjetivo sem definição ("bom", "relevante", "crítico") é onde o prompt falha silenciosamente. Troque por critério e exija a evidência no dado.'
}});

ESTUDO.add('pr-1', {
id:'pr-1-u3', ordem:3, titulo:'Ancoragem: o antídoto da alucinação',
secoes:[
 {p:'A IA não consulta um banco de verdade quando você pergunta "quanto vendemos em março". Ela gera a continuação mais provável do texto. Se você não deu o número, ela produz **um número com a cara certa** — e esse é o modo de falha mais perigoso, porque não parece erro.'},
 {t:'Três níveis de ancoragem', tabela:{cab:['Nível','Como','Confiança'],linhas:[
   ['Nenhuma','"Qual foi nossa receita em março?"','Zero — vai inventar'],
   ['Dado colado','Tabela/CSV dentro do prompt','Alta, se a restrição for explícita'],
   ['Ferramenta / MCP','A IA consulta a fonte e devolve o dado','Alta, e rastreável']
 ]}},
 {t:'A restrição que fecha a porta', codigo:
`RESTRIÇÃO
Responda exclusivamente com base nos dados fornecidos acima.
Se a informação necessária não estiver nos dados, responda
"não consta nos dados fornecidos".
Não estime, não complete e não use conhecimento externo.`,
  nota:'Essa frase não é enfeite: ela muda o comportamento do modelo, porque dá a ele uma saída legítima para o "eu não sei" — que de outro modo ele evita.'},
 {t:'Onde isso aparece no seu trabalho', p:'Quando você usa MCP para a IA consultar o Salesforce ou o banco, está no terceiro nível: o dado vem da fonte, não da memória do modelo. É a diferença entre "a IA disse" e "a IA leu e disse de onde".'},
 {erro:'Pedir para a IA "calcular o crescimento" sobre uma tabela colada com valores em texto e separadores diferentes. Ela vai calcular algo. Mande-a primeiro listar os valores que entendeu — e confira essa lista antes do cálculo.'}
],
caso:{t:'O número que ninguém achou de onde veio',
 p:'Um gerente apresenta na reunião que "a IA calculou 23% de crescimento no trimestre". Quando o financeiro pede a memória de cálculo, ninguém consegue reproduzir. O prompt dele era: "analise o crescimento das vendas no trimestre".'},
q:{
 pergunta:'Qual foi a falha e como ela se previne?',
 ops:[
  {t:'Nenhum dado foi fornecido, então o número foi gerado por plausibilidade; previne-se colando a base e exigindo que a resposta mostre os valores de origem e a conta feita',
   ok:true,
   fb:'Exato, e a prevenção tem duas partes. Ancorar resolve a origem; exigir que a resposta exponha os valores usados e a operação torna o resultado conferível por qualquer pessoa, inclusive pelo financeiro na reunião. Resultado sem memória de cálculo não deveria chegar a slide.'},
  {t:'O modelo usado não é bom para cálculo; deveria ter usado uma planilha',
   fb:'Planilha é ótima, mas o problema não foi a aritmética: foi não existir dado de entrada nenhum. O mesmo prompt em qualquer modelo produziria um número inventado.'},
  {t:'Faltou pedir mais detalhes na resposta',
   fb:'Mais detalhe sobre um número inventado produz uma explicação inventada e mais convincente. A correção é na entrada, não na saída.'},
  {t:'O gerente não deveria usar IA para número financeiro',
   fb:'Ele pode, com ancoragem e memória de cálculo — é assim que a área fica habilitada. Proibir só move o uso para a sombra.'}
 ],
 reforco:'Se o número não estava no prompt, ele não é um número: é uma previsão de texto. Ancore, e exija a memória de cálculo na resposta.'
}});

ESTUDO.add('pr-1', {
id:'pr-1-u4', ordem:4, titulo:'Formato verificável',
secoes:[
 {p:'Pedir o formato não é estética. Formato define **se a resposta pode ser checada e reusada** — por uma pessoa, por uma planilha ou por outro sistema.'},
 {t:'O que pedir, segundo o destino', tabela:{cab:['Destino','Formato','Por quê'],linhas:[
   ['Pessoa lendo','Tabela ou bullets curtos','Comparação visual rápida'],
   ['Planilha','CSV com cabeçalho declarado','Cola e usa, sem retrabalho'],
   ['Outro sistema','JSON com schema fixo','Parse previsível'],
   ['Decisão','Recomendação + 3 motivos + o que vigiar','Separa conclusão de fundamento'],
   ['Revisão humana','Resposta + nível de confiança + lacunas','Mostra onde olhar com atenção']
 ]}},
 {t:'O campo que muda a conversa', codigo:
`FORMATO
Para cada item, devolva:
  item | classificação | campo_que_justifica | confianca (alta/media/baixa)

Marque confianca = baixa quando o dado disponível for
insuficiente para decidir, e diga o que falta.`,
  nota:'Pedir confiança e lacuna cria um lugar legítimo para a incerteza aparecer. Sem esse campo, toda resposta sai com o mesmo tom seguro.'},
 {dica:'Em prompt que vai para a área, peça também uma linha final de "o que conferir antes de usar". A pessoa passa a ter um roteiro de validação embutido na própria resposta.'}
],
caso:{t:'O resumo que virou decisão',
 p:'O RH usa um prompt que resume 40 respostas de uma pesquisa de clima em um texto corrido de dois parágrafos. A diretoria leu o resumo e decidiu mudar a política de home office.'},
q:{
 pergunta:'Qual mudança de formato tornaria isso seguro?',
 ops:[
  {t:'Saída em tabela por tema, com número de respostas que sustentam cada um, citação literal de exemplo e marcação de temas com pouca sustentação',
   ok:true,
   fb:'Exato. O texto corrido apaga a diferença entre um tema citado por 28 pessoas e outro citado por 2 — e em decisão de política essa diferença é tudo. Contagem, citação literal e marcação de baixa sustentação devolvem à diretoria o que ela precisa para pesar o que leu.'},
  {t:'Pedir um resumo mais longo e detalhado',
   fb:'Mais texto não resolve a perda da estrutura. O problema é não saber o peso de cada afirmação, e isso só volta com contagem.'},
  {t:'Deixar a diretoria ler as 40 respostas na íntegra',
   fb:'Elimina o ganho do resumo e não vai acontecer. O resumo é legítimo; o formato dele é que precisa carregar a sustentação.'},
  {t:'Trocar o modelo por um mais capaz',
   fb:'O modelo atendeu ao que foi pedido: um texto corrido. A instrução é que não pedia sustentação.'}
 ],
 reforco:'Em síntese que vira decisão, o formato precisa carregar **quantas evidências** sustentam cada ponto. Número de ocorrências e citação literal são o mínimo.'
}});

ESTUDO.add('pr-1', {
id:'pr-1-u5', ordem:5, titulo:'Decompor: um prompt, uma tarefa',
secoes:[
 {p:'Prompt que pede cinco coisas entrega as cinco medianas. Pior: quando uma sai errada, você não consegue isolar qual instrução falhou.'},
 {t:'O prompt sobrecarregado', codigo:
`❌ "Leia esses tickets, categorize, identifique os críticos,
    sugira melhorias no processo, escreva um resumo para a
    diretoria e proponha indicadores de acompanhamento."

✅ Etapa 1 — categorizar (saída: CSV ticket|categoria|motivo)
   Etapa 2 — sobre o CSV validado, apontar os críticos e por quê
   Etapa 3 — sobre os críticos, propor melhorias no processo
   Etapa 4 — a partir das melhorias, resumo executivo de 5 linhas`,
  nota:'A saída validada de cada etapa é a entrada da próxima. É pipeline, não parágrafo.'},
 {t:'O que você ganha', passos:[
  '**Checkpoint**: você valida a categorização antes de construir em cima dela.',
  '**Isolamento**: se o resumo ficou ruim, o erro está na etapa 4, não em algum lugar das cinco.',
  '**Reuso**: a etapa 1 serve para outros fins, independente das demais.',
  '**Delegação**: a área executa a etapa 1 sozinha; você entra nas que exigem julgamento.'
 ]},
 {atencao:'Erro em etapa inicial se propaga e ganha autoridade. Uma categorização errada na etapa 1 vira "conclusão da análise" na etapa 4, e ninguém mais volta para checar a origem.'}
],
caso:{t:'A conclusão que veio de uma categoria errada',
 p:'Um prompt único processa 300 tickets de suporte e conclui que "o maior problema é treinamento de usuário". Ao conferir por amostragem, você vê que vários tickets de falha de integração foram classificados como dúvida de usuário.'},
q:{
 pergunta:'Qual é a correção estrutural?',
 ops:[
  {t:'Separar em etapas e validar a categorização por amostra antes de qualquer conclusão ser gerada sobre ela',
   ok:true,
   fb:'Exato, e note que a conclusão era **logicamente correta** dado o insumo errado — foi por isso que passou. Separar as etapas cria o ponto onde a amostragem acontece antes de o erro ganhar forma de conclusão executiva.'},
  {t:'Reescrever o prompt com definições melhores de cada categoria',
   fb:'Ajuda e é necessário, mas sem etapa de validação você continua sem saber se funcionou nesta rodada. Definição boa reduz o erro; checkpoint o detecta.'},
  {t:'Processar em lotes menores de 50 tickets',
   fb:'Lote menor melhora a atenção ao contexto, mas você ainda recebe conclusão pronta sem ter conferido a classificação de base.'},
  {t:'Classificar os 300 tickets manualmente',
   fb:'Descarta o ganho inteiro. O caminho é IA classificando e humano auditando amostra — não um ou outro.'}
 ],
 reforco:'Toda cadeia precisa de um ponto onde o humano valida antes de construir em cima. Em classificação, amostra de 10 a 20 itens já revela erro sistemático.'
}});

/* ─────────────────── MÓDULO 2 · HABILITAR AS ÁREAS ─────────────────── */

ESTUDO.add('pr-2', {
id:'pr-2-u1', ordem:1, titulo:'De prompt pessoal a template entregável',
secoes:[
 {p:'Um prompt que funciona na sua mão não funciona na mão da área — porque na sua mão ele vem acompanhado de tudo que você sabe e não escreveu. Entregar significa **externalizar o implícito**.'},
 {t:'O que todo template entregue precisa ter', tabela:{cab:['Bloco','Função'],linhas:[
   ['Para que serve','Em uma frase, qual problema resolve'],
   ['Quem usa','Qual papel, em que momento'],
   ['O prompt','Com [VARIÁVEIS] visíveis para preencher'],
   ['Como validar','O que conferir antes de usar o resultado'],
   ['Cuidados','Que dado não pode ser colado ali'],
   ['Variações','Adaptações comuns, para a pessoa não começar do zero']
 ]}},
 {t:'Variável explícita', codigo:
`Analise as vendas de [PERÍODO: ex. outubro/2026] da equipe
[EQUIPE] contra a meta de [VALOR DA META].

[COLE AQUI O EXPORT DO CRM — colunas: consultor, data, valor]

...

COMO VALIDAR
1. A soma por consultor bate com o total do export?
2. Algum consultor ficou de fora da tabela de saída?
3. Há "dado insuficiente" onde você sabe que havia venda?`,
  nota:'Colchetes em maiúsculas são o sinal visual de "preencha aqui". Quem recebe não precisa decifrar o que é fixo e o que é variável.'},
 {dica:'Todo template entregue leva dono e data. Prompt sem dono não é revisado quando a regra do negócio muda — e aí ele passa a responder sobre uma empresa que não existe mais.'}
],
caso:{t:'O prompt que só funciona com você',
 p:'Você monta um prompt excelente de análise de pipeline e manda por WhatsApp para o gerente comercial. Duas semanas depois, ele diz que "não funcionou" e voltou a fazer na planilha.'},
q:{
 pergunta:'Qual foi a falha mais provável da sua entrega?',
 ops:[
  {t:'Entregou o texto sem dizer onde preencher, com que export alimentar e como conferir o resultado — faltou o pacote em volta do prompt',
   ok:true,
   fb:'Exato. O prompt provavelmente funcionava; ele é que não tinha como saber qual relatório exportar, onde colar, nem como distinguir resposta boa de resposta ruim. Na primeira estranheza, sem critério de validação, a conclusão natural é "não funciona".'},
  {t:'O prompt era complexo demais para um gerente',
   fb:'Complexidade bem embalada se usa sem entender o interior — ninguém entende o motor do carro. O que faltou foi a embalagem, não simplicidade.'},
  {t:'WhatsApp foi o canal errado',
   fb:'O canal piora a durabilidade, mas o mesmo texto num documento bonito falharia igual se não trouxesse variável marcada e critério de validação.'},
  {t:'Ele precisava de treinamento em IA antes',
   fb:'Treinamento genérico ajuda pouco com um template específico. O que habilita é o template trazer suas próprias instruções de uso.'}
 ],
 reforco:'Entregar prompt é entregar um pacote: para que serve, variáveis marcadas, como validar, o que não colar. O texto sozinho é metade do trabalho.'
}});

ESTUDO.add('pr-2', {
id:'pr-2-u2', ordem:2, titulo:'O que nunca entra em um prompt',
secoes:[
 {p:'No momento em que a área cola dados em uma IA, você passa a ter um problema de governança — e normalmente é você quem vai ser perguntado sobre ele.'},
 {t:'A regra prática', tabela:{cab:['Dado','Pode?','O que fazer'],linhas:[
   ['Nome e CPF de cliente','Não','Anonimizar: CLIENTE_01, CLIENTE_02'],
   ['E-mail e telefone','Não','Remover a coluna antes de colar'],
   ['Dado de saúde ou financeiro pessoal','Não','Nem anonimizado, sem base legal clara'],
   ['Credencial, token, string de conexão','Nunca','Nenhuma hipótese, nenhum contexto'],
   ['Valor agregado por região ou produto','Sim','Não identifica pessoa'],
   ['Código-fonte proprietário','Depende','Verifique a política da empresa e da ferramenta']
 ]}},
 {t:'As três perguntas antes de colar', passos:[
  'Esse conteúdo identifica uma pessoa, direta ou indiretamente?',
  'Essa ferramenta é aprovada pela empresa, e o dado alimenta treinamento?',
  'Se esse texto aparecesse publicamente amanhã, qual seria o estrago?'
 ]},
 {t:'O jeito de manter a utilidade', codigo:
`❌ Maria Silva, CPF 123.456.789-00, maria@email.com,
   comprou pacote Bariloche R$ 8.400 em 12/03

✅ CLIENTE_07 | faixa 35-44 | SP | pacote neve
   R$ 8.400 | 12/03

   Para a análise de ticket e sazonalidade, nada se perdeu.`},
 {atencao:'Anonimizar não é só tirar o nome. Se a combinação de cidade pequena, idade e produto identifica uma pessoa, o dado continua pessoal — isso se chama reidentificação.'}
],
caso:{t:'A lista completa no chat',
 p:'Uma analista do financeiro cola a lista completa de inadimplentes — nome, CPF, telefone e valor — em uma IA pública para "gerar mensagens de cobrança personalizadas".'},
q:{
 pergunta:'Qual é a sua resposta?',
 ops:[
  {t:'Interromper o uso, reportar pelo canal interno e devolver um template que gera o texto de cobrança a partir de variáveis anonimizadas, feito uma vez e aplicado em massa pela planilha',
   ok:true,
   fb:'Exato, e as três partes importam. Interromper trata o risco imediato; reportar existe porque isso pode ter obrigação de registro, e não é decisão sua esconder; devolver o template resolve o problema real dela — senão ela repete amanhã em outra ferramenta. A mensagem só precisava de [NOME], [VALOR] e [VENCIMENTO]: a lista inteira nunca precisou sair.'},
  {t:'Orientar a anonimizar os dados antes de colar',
   fb:'Está no caminho certo, mas incompleto: o dado já foi exposto nessa rodada, e isso pode exigir registro interno. Além disso, para gerar mensagem personalizada ela não precisa colar lista nenhuma.'},
  {t:'Avisar que não se faz isso e seguir com seu trabalho',
   fb:'Sem alternativa na mão, ela vai usar de novo — e sem te avisar na próxima. Habilitar é dar o caminho certo junto com o aviso.'},
  {t:'Pedir que ela use a IA aprovada pela empresa',
   fb:'Ferramenta aprovada reduz o risco de vazamento externo, mas não autoriza tratar dado pessoal sem base legal. A pergunta de necessidade vem antes da de ferramenta.'}
 ],
 reforco:'Antes de qualquer prompt com dado de pessoa: esse dado é **necessário** para a tarefa? Quase sempre não é — e o template com variáveis prova isso.'
}});

ESTUDO.add('pr-2', {
id:'pr-2-u3', ordem:3, titulo:'Medir se o prompt funciona',
secoes:[
 {p:'"Ficou bom" não é avaliação. Prompt que vai para a área precisa ter sido testado contra casos onde você **já sabe a resposta**.'},
 {t:'O método mínimo', passos:[
  'Monte de 5 a 10 casos de teste com resultado conhecido — incluindo os difíceis.',
  'Rode o prompt nos casos e compare com o esperado.',
  'Rode **o mesmo caso duas vezes**: resposta instável é sinal de critério vago.',
  'Inclua um caso com dado faltando: ele deve dizer que falta, não preencher.',
  'Inclua um caso fora do escopo: ele deve recusar, não improvisar.'
 ]},
 {t:'Os casos que ninguém testa e são os que quebram', tabela:{cab:['Caso','O que revela'],linhas:[
   ['Tabela vazia','Inventa resultado ou avisa?'],
   ['Valor negativo ou zero','Trata ou ignora?'],
   ['Linha duplicada','Conta duas vezes?'],
   ['Texto onde era número','Converte errado em silêncio?'],
   ['Volume 10x maior','Trunca sem avisar?']
 ]}},
 {t:'Quando revisar', p:'Prompt tem validade. Mudou a regra de comissão, o nome do produto, a meta, a estrutura do export? O prompt está desatualizado e continua respondendo com confiança total sobre a empresa antiga. Data e dono no template existem para isso.'},
 {erro:'Validar só com o caso típico. O prompt acerta o caso típico e falha exatamente no excepcional — que é onde a decisão importa e onde ninguém está conferindo.'}
],
caso:{t:'A validação de três meses atrás',
 p:'Um prompt de classificação de oportunidades foi validado em agosto e vem sendo usado desde então. Em novembro, o comercial reclama que "a IA está classificando tudo como baixa prioridade". Nada no prompt foi alterado.'},
q:{
 pergunta:'Qual é a hipótese mais provável?',
 ops:[
  {t:'O critério no prompt usa um valor fixo que a realidade superou — meta ou ticket mudaram e o prompt continua comparando com o patamar antigo',
   ok:true,
   fb:'Exato. Critério com número cravado ("acima de R$ 5.000 é alta prioridade") envelhece junto com o negócio: se o ticket médio subiu, tudo passa a parecer baixo. É o modo de falha mais comum em prompt de produção, e o mais invisível, porque nada deu erro.'},
  {t:'O modelo foi atualizado e mudou de comportamento',
   fb:'Acontece e vale verificar, mas produziria mudança difusa, não um viés consistente em uma direção. Um viés sistemático para "baixa" aponta para o critério, não para o modelo.'},
  {t:'O export do CRM mudou de formato',
   fb:'Boa hipótese e fácil de checar — mas formato errado normalmente quebra a leitura ou gera resposta confusa, não classificação uniforme e coerente.'},
  {t:'O comercial está colando mais oportunidades do que antes',
   fb:'Volume maior pode causar truncamento, com itens sumindo do resultado. Não explica os que aparecem sendo todos classificados como baixa.'}
 ],
 reforco:'Número cravado em prompt é dívida com data de vencimento. Prefira passá-lo como [VARIÁVEL] e registre dono e data de revisão.'
}});
