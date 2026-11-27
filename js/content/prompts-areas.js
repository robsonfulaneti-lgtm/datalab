/* ═══════════════════════════════════════════════════════════
   BIBLIOTECA DE PROMPTS POR ÁREA
   Material pronto para entregar. Cada um tem variáveis
   marcadas, roteiro de validação e limite de dado.
   ═══════════════════════════════════════════════════════════ */

/* ───────────────────────── COMERCIAL ───────────────────────── */

PROMPT.add({
id:'com-1', setor:'comercial', titulo:'Diagnóstico de meta por consultor',
problema:'O gestor olha o ranking e vê quem está abaixo, mas não sabe se o problema é número de vendas ou ticket baixo — e trata os dois do mesmo jeito.',
quemUsa:'Gerente comercial, na reunião semanal de pipeline.',
prompt:`Você é analista comercial de uma operadora de turismo.

CONTEXTO
Abaixo está o fechamento de [PERÍODO: ex. outubro/2026] da equipe [EQUIPE].
Meta individual do período: R$ [VALOR DA META]
Ticket médio esperado: R$ [TICKET ESPERADO]

[COLE AQUI O EXPORT — colunas: consultor, nº de vendas, valor total]

TAREFA
1. Calcule, por consultor: % da meta atingida e ticket médio realizado.
2. Classifique em: acima da meta / perto (90 a 99%) / abaixo (menos de 90%).
3. Para quem está abaixo, diagnostique a causa dominante:
   - VOLUME  : nº de vendas baixo e ticket dentro do esperado
   - TICKET  : nº de vendas ok e ticket abaixo do esperado
   - AMBOS   : os dois abaixo
4. Para cada diagnóstico, indique a ação de gestão correspondente
   (prospecção, treinamento de negociação, revisão de mix, etc.).

FORMATO
Tabela: consultor | % meta | nº vendas | ticket médio | classificação | causa | ação sugerida
Depois da tabela, 3 linhas: o padrão que aparece na equipe como um todo.

RESTRIÇÃO
Use exclusivamente os números do export colado. Não estime valores ausentes —
escreva "dado insuficiente". Mostre a conta do ticket médio de ao menos um
consultor para que eu possa conferir.`,
validar:['A soma dos valores por consultor bate com o total do export?','Todos os consultores do export aparecem na tabela de saída?','A conta de ticket médio exibida está correta (valor total ÷ nº de vendas)?','Algum "dado insuficiente" onde você sabe que houve venda?'],
cuidados:['Não cole nome de cliente nem CPF — o export deve ter só consultor, quantidade e valor.','Se o export trouxer coluna de cliente, apague antes de colar.'],
variacoes:['Trocar consultor por filial ou canal de venda.','Acrescentar comparação com o mesmo período do ano anterior, colando as duas tabelas.']
});

PROMPT.add({
id:'com-2', setor:'comercial', titulo:'Preparação de reunião com cliente',
problema:'O consultor entra na reunião sem ter lido o histórico, repete pergunta já respondida e perde a abertura.',
quemUsa:'Consultor de vendas, antes de cada reunião relevante.',
prompt:`Você é um consultor sênior de vendas B2B no setor de turismo corporativo.

CONTEXTO
Reunião com: [EMPRESA CLIENTE]
Objetivo da reunião: [EX. renovar contrato / apresentar novo pacote / recuperar conta]
Último contato: [DATA E O QUE FOI TRATADO]

Histórico de interações e observações registradas:
[COLE AQUI AS NOTAS DO CRM — remova nomes de pessoas, use CONTATO_1, CONTATO_2]

TAREFA
1. Resuma em 5 linhas onde essa relação está hoje.
2. Liste 3 pontos de atenção que aparecem no histórico (objeção repetida,
   promessa pendente, insatisfação não resolvida).
3. Proponha 4 perguntas abertas para fazer na reunião, cada uma ligada
   a um ponto concreto do histórico.
4. Antecipe as 2 objeções mais prováveis e uma resposta para cada,
   baseada no que já foi discutido antes.

FORMATO
Seções curtas com os títulos: SITUAÇÃO / ATENÇÃO / PERGUNTAS / OBJEÇÕES.
Em cada item, cite entre parênteses o trecho do histórico que o sustenta.

RESTRIÇÃO
Baseie-se somente no histórico colado. Se algo importante não constar
(ex. motivo de uma recusa anterior), liste em "LACUNAS" em vez de supor.`,
validar:['Cada ponto de atenção aponta um trecho real do histórico?','As perguntas são abertas (não respondíveis com sim ou não)?','A seção LACUNAS existe e faz sentido com o que você sabe da conta?'],
cuidados:['Anonimize os nomes das pessoas de contato antes de colar.','Não cole valores de contrato de terceiros nem condição comercial de outro cliente.'],
variacoes:['Para recuperação de conta perdida, acrescentar: "identifique o que mudou na nossa oferta desde a perda".','Para renovação, pedir também um resumo de valor entregue no período.']
});

PROMPT.add({
id:'com-3', setor:'comercial', titulo:'Qualificação de leads com critério fixo',
problema:'Cada pessoa qualifica lead por intuição, a prioridade muda de semana para semana e ninguém consegue auditar a fila.',
quemUsa:'Pré-vendas e consultores, na triagem diária.',
prompt:`Você é responsável pela triagem de leads de uma operadora de turismo.

CRITÉRIO DE QUALIFICAÇÃO (use exatamente este, sem acrescentar outro)
- PORTE: acima de [Nº] colaboradores = forte
- ORIGEM: [EX. indicação e evento = forte; formulário do site = médio; lista fria = fraco]
- MOMENTO: demanda declarada para os próximos [Nº] meses = forte
- FIT: segmento dentro de [SEGMENTOS ALVO] = forte
Classificação final:
  A = 3 ou 4 critérios fortes
  B = 2 critérios fortes
  C = 1 ou nenhum

[COLE AQUI A LISTA DE LEADS — colunas: id do lead, porte, origem, segmento, observação]

TAREFA
Classifique cada lead em A, B ou C aplicando o critério acima.

FORMATO
CSV com cabeçalho: id_lead;classificacao;criterios_fortes;campo_que_justifica;confianca
- criterios_fortes = quais dos quatro foram atendidos
- campo_que_justifica = o dado da linha que sustentou a decisão
- confianca = alta / media / baixa (baixa quando faltar dado para 2 ou mais critérios)

RESTRIÇÃO
Não use conhecimento externo sobre as empresas. Decida apenas com as
colunas fornecidas. Lead sem dado de porte e origem recebe confianca = baixa,
independentemente da classificação.`,
validar:['Pegue 5 leads classificados como A e confira o critério à mão.','Nenhum lead recebeu A com confianca baixa?','O total de linhas de saída é igual ao total colado?','Rode duas vezes a mesma lista: o resultado foi idêntico? Se mudou, o critério está vago.'],
cuidados:['Use id do lead, não razão social com dados de contato.','Não cole telefone nem e-mail — eles não entram em nenhum dos critérios.'],
variacoes:['Ajustar os pesos por temporada (alta e baixa estação mudam o critério MOMENTO).','Pedir a fila ordenada por classificação e porte para virar roteiro de ligação.']
});

/* ───────────────────────── FINANCEIRO ───────────────────────── */

PROMPT.add({
id:'fin-1', setor:'financeiro', titulo:'Análise de variação orçamentária',
problema:'O relatório mostra que estourou, mas a explicação some em meio a dezenas de linhas e a reunião vira caça ao culpado.',
quemUsa:'Analista e coordenador financeiro, no fechamento mensal.',
prompt:`Você é analista de planejamento financeiro (FP&A).

CONTEXTO
Período: [MÊS/ANO]
Abaixo estão as linhas de orçamento com valor previsto e realizado.
Materialidade: só comente desvios acima de R$ [VALOR] ou de [N]%.

[COLE AQUI A TABELA — colunas: centro de custo, conta, previsto, realizado]

TAREFA
1. Calcule desvio absoluto e percentual por linha.
2. Separe em: estouro relevante / economia relevante / dentro do esperado.
3. Ordene os estouros por impacto absoluto, não percentual.
4. Para cada estouro relevante, formule uma pergunta de investigação
   específica para levar ao responsável do centro de custo.
5. Aponte se há linhas em que economia e estouro podem ser o mesmo
   fato (ex. despesa reclassificada entre contas).

FORMATO
Tabela: centro de custo | conta | previsto | realizado | desvio R$ | desvio % | situação
Depois: lista de perguntas de investigação, uma por estouro relevante.
Por último: TOP 3 por impacto absoluto, com uma linha de leitura cada.

RESTRIÇÃO
Não proponha causa que não esteja nos dados — formule pergunta em vez de
hipótese. Exiba a conta de desvio de pelo menos duas linhas para conferência.
Se previsto ou realizado estiver vazio, marque "incompleto" e não calcule %.`,
validar:['A soma de previsto e de realizado bate com o total do relatório oficial?','Desvio percentual com previsto zero foi marcado como incompleto, e não como infinito ou 100%?','As perguntas de investigação são específicas da linha ou genéricas?'],
cuidados:['Não cole folha de pagamento individualizada — use o total da conta.','Dado de salário por pessoa não entra em prompt, nem anonimizado.'],
variacoes:['Acrescentar acumulado do ano ao lado do mês para separar desvio pontual de tendência.','Pedir versão executiva de 5 linhas para a diretoria, a partir do TOP 3.']
});

PROMPT.add({
id:'fin-2', setor:'financeiro', titulo:'Régua de cobrança por faixa de atraso',
problema:'A cobrança é feita com o mesmo texto para quem atrasou 3 dias e para quem atrasou 90 — e o tom errado queima cliente bom.',
quemUsa:'Analista de contas a receber, na rotina de cobrança.',
prompt:`Você é especialista em cobrança consultiva, não agressiva.

CONTEXTO
Empresa: operadora de turismo. Canal: [E-MAIL / WHATSAPP].
Política da casa: [EX. juro de X% ao mês, multa de Y%, negociação a partir de 30 dias]

TAREFA
Escreva um texto de cobrança para cada faixa de atraso abaixo, usando
exclusivamente as variáveis indicadas — nunca dados reais de cliente:
  [NOME], [VALOR], [VENCIMENTO], [DIAS DE ATRASO], [LINK DE PAGAMENTO]

Faixas:
  1. 1 a 7 dias   — tom de lembrete, assume esquecimento
  2. 8 a 30 dias  — tom firme e cordial, oferece canal de dúvida
  3. 31 a 60 dias — informa consequência contratual, oferece negociação
  4. acima de 60  — formal, registra as tentativas, informa próximo passo

FORMATO
Para cada faixa: assunto (se e-mail) + corpo de no máximo 6 linhas.
Nenhum texto deve passar de 600 caracteres.

RESTRIÇÃO
Não prometa desconto, não ameace negativação ou medida judicial, não cite
prazo legal. Use apenas as variáveis listadas. O texto precisa funcionar
com qualquer valor preenchido nelas.`,
validar:['Os textos usam só as variáveis em colchetes, sem nenhum dado real?','Nenhum texto promete desconto ou cita consequência que a política não prevê?','O tom da faixa 1 é diferente mesmo do da faixa 4?'],
cuidados:['NUNCA cole a lista de inadimplentes. O prompt gera o modelo; a planilha ou o sistema faz o preenchimento em massa.','Nome, CPF, telefone e valor devido de pessoa real não entram aqui em nenhuma hipótese.'],
variacoes:['Versão para cliente pessoa jurídica, com referência a nota fiscal e contrato.','Versão de segunda tentativa, que referencia o contato anterior sem repetir o texto.']
});

PROMPT.add({
id:'fin-3', setor:'financeiro', titulo:'Conferência de base antes de fechar',
problema:'O erro aparece depois que o número já foi apresentado — duplicidade, data fora do período, valor em texto.',
quemUsa:'Analista financeiro, antes de consolidar qualquer fechamento.',
prompt:`Você é auditor de dados. Seu trabalho é encontrar problema, não concluir análise.

CONTEXTO
Base de [DESCRIÇÃO: ex. lançamentos de receita] do período [PERÍODO].
Regras que a base deve respeitar:
  - Datas dentro de [DATA INICIAL] a [DATA FINAL]
  - Valores positivos, exceto conta [CONTAS QUE ACEITAM NEGATIVO]
  - Toda linha deve ter [CAMPOS OBRIGATÓRIOS]
  - Não deve haver duplicidade pela combinação [CHAVE: ex. documento + data + valor]

[COLE AQUI A BASE]

TAREFA
Verifique e relate, em ordem de gravidade:
1. Linhas duplicadas pela chave informada.
2. Datas fora do período.
3. Valores negativos onde não são permitidos, e valores iguais a zero.
4. Campos obrigatórios vazios.
5. Valores que parecem texto (vírgula, ponto, R$, espaço) e podem somar errado.
6. Outliers: valores acima de [LIMITE] ou mais de 10x a mediana da base.

FORMATO
Para cada achado: tipo do problema | quantas linhas | identificador das linhas |
impacto em R$ se aplicável. No fim: VEREDITO = "pode consolidar" ou
"corrigir antes", com o motivo em uma linha.

RESTRIÇÃO
Não corrija nada e não calcule totais do fechamento. Apenas aponte.
Se não encontrar nenhum problema em uma categoria, diga explicitamente
"nenhum achado" — não omita a categoria.`,
validar:['Todas as 6 categorias aparecem no relatório, mesmo as sem achado?','Confira manualmente 2 duplicidades apontadas — são duplicidade real ou lançamento legítimo repetido?','O veredito é coerente com os achados listados?'],
cuidados:['Se a base tiver cliente nominal, substitua por código antes de colar.','Em base grande, cole em blocos e rode o prompt por bloco — resposta truncada esconde achado.'],
variacoes:['Versão para base de despesa, com regra de centro de custo obrigatório.','Versão para conciliação, comparando duas bases coladas lado a lado.']
});

/* ───────────────────────────── RH ───────────────────────────── */

PROMPT.add({
id:'rh-1', setor:'rh', titulo:'Síntese de pesquisa de clima com sustentação',
problema:'Centenas de respostas abertas viram um resumo bonito que apaga a diferença entre o que 30 pessoas disseram e o que 2 disseram.',
quemUsa:'RH, ao consolidar pesquisa de clima ou de engajamento.',
prompt:`Você é analista de pessoas. Sua obrigação é preservar a proporção das falas.

CONTEXTO
Pesquisa: [NOME DA PESQUISA], [Nº] respondentes.
Pergunta aberta analisada: "[TEXTO DA PERGUNTA]"

[COLE AQUI AS RESPOSTAS — uma por linha, sem nome de quem respondeu]

TAREFA
1. Agrupe as respostas em temas, criando os temas a partir do que aparece
   (não use lista pré-definida).
2. Conte quantas respostas sustentam cada tema.
3. Para cada tema, traga 2 citações literais representativas.
4. Marque como SUSTENTAÇÃO BAIXA todo tema com menos de [Nº: ex. 3] respostas.
5. Separe, à parte, respostas que relatam situação grave individual
   (assédio, discriminação, risco à saúde) — sem agrupar e sem resumir.

FORMATO
Tabela: tema | nº de respostas | % do total | citações | sustentação (alta/baixa)
Ordenada por nº de respostas, maior primeiro.
Depois: seção ATENÇÃO INDIVIDUAL, se houver.

RESTRIÇÃO
Não interprete intenção, não sugira ação, não una temas diferentes para
deixar a tabela mais limpa. Citação precisa ser literal — se precisar
abreviar, use reticências. Toda resposta colada deve estar contada em
algum tema (ou em "não classificável").`,
validar:['A soma das respostas por tema é igual ao total colado?','Pegue um tema e confira se as citações realmente pertencem a ele.','Temas com 1 ou 2 respostas estão marcados como sustentação baixa?','A seção de atenção individual preserva o texto original sem resumo?'],
cuidados:['Respostas devem vir sem nome, cargo ou área se a área tiver poucas pessoas — a combinação reidentifica.','Relato de assédio ou de saúde segue o fluxo interno próprio; não é material de análise agregada.'],
variacoes:['Comparar duas rodadas da pesquisa, colando as duas e pedindo a variação por tema.','Versão por diretoria, apenas se cada grupo tiver massa suficiente para não identificar pessoas.']
});

PROMPT.add({
id:'rh-2', setor:'rh', titulo:'Triagem de currículos contra requisitos declarados',
problema:'A triagem demora, e quando é apressada vira filtro por palavra-chave — perde candidato bom e não tem como explicar o corte.',
quemUsa:'Recrutamento, na primeira triagem de uma vaga.',
prompt:`Você apoia a triagem técnica de uma vaga. A decisão final é humana.

VAGA
Cargo: [CARGO]
Requisitos OBRIGATÓRIOS (ausência elimina):
  1. [REQUISITO]
  2. [REQUISITO]
Requisitos DESEJÁVEIS (somam, não eliminam):
  1. [REQUISITO]
  2. [REQUISITO]

[COLE AQUI O CURRÍCULO — remova nome, idade, endereço, foto e estado civil]

TAREFA
1. Para cada requisito obrigatório: ATENDE / NÃO ATENDE / NÃO É POSSÍVEL SABER,
   citando o trecho do currículo que sustenta.
2. Para cada desejável: a mesma avaliação.
3. Veredito: SEGUE / NÃO SEGUE / PRECISA DE ENTREVISTA PARA DECIDIR.
4. Liste 3 perguntas a fazer na entrevista para confirmar o que ficou
   em dúvida.

FORMATO
Tabela: requisito | tipo | avaliação | trecho que sustenta
Depois: VEREDITO + motivo em uma linha + as 3 perguntas.

RESTRIÇÃO
Avalie somente o que está escrito. Não infira competência a partir do nome
da empresa, da faculdade ou do tempo de carreira. Não comente nada que não
seja requisito da vaga. Na dúvida, use "PRECISA DE ENTREVISTA" — nunca
elimine por falta de informação.`,
validar:['Todo "NÃO ATENDE" tem trecho do currículo citado?','Nenhum candidato foi eliminado por falta de informação em vez de ausência do requisito?','A avaliação se limita aos requisitos listados, sem comentário sobre perfil?'],
cuidados:['Remova nome, idade, endereço, foto, estado civil e qualquer dado que permita viés — a triagem avalia experiência, não pessoa.','Não cole currículo em ferramenta não aprovada pela empresa: é dado pessoal de terceiro.'],
variacoes:['Versão comparativa: colar 3 currículos anonimizados e pedir o quadro lado a lado por requisito.','Versão para vaga técnica, exigindo evidência de prática (projeto, ferramenta) e não só menção.']
});

PROMPT.add({
id:'rh-3', setor:'rh', titulo:'Descrição de vaga a partir da realidade do time',
problema:'A vaga é publicada com lista genérica de requisitos, atrai perfil errado e o gestor reclama dos candidatos.',
quemUsa:'RH junto com o gestor da vaga, na abertura.',
prompt:`Você é especialista em atração de talentos. Escreve vaga honesta, não vaga de catálogo.

CONTEXTO
Cargo: [CARGO] · Área: [ÁREA] · Senioridade: [JÚNIOR/PLENO/SÊNIOR]
O que essa pessoa vai REALMENTE fazer nos primeiros 6 meses:
  [COLE AQUI O QUE O GESTOR DESCREVEU, com as palavras dele]
Ferramentas do dia a dia: [FERRAMENTAS]
O que é difícil nessa vaga: [DESAFIO REAL — ex. volume alto em temporada]
Modelo: [PRESENCIAL/HÍBRIDO/REMOTO] · Faixa: [FAIXA, se divulgada]

TAREFA
1. Escreva a descrição da vaga em linguagem direta, sem clichê.
2. Separe requisitos em OBRIGATÓRIOS (no máximo 5) e DESEJÁVEIS.
3. Inclua uma seção "como é o dia a dia" baseada no que o gestor descreveu.
4. Inclua "o que é desafiador aqui", usando o desafio real informado.
5. Aponte, para mim e não para o anúncio, quais requisitos parecem
   incompatíveis com a senioridade ou com a faixa informada.

FORMATO
Anúncio pronto para publicar + seção final ALERTAS (só para uso interno).

RESTRIÇÃO
Proibido: "ambiente dinâmico", "vestir a camisa", "sangue nos olhos",
"somos uma família", "profissional 360". Nada de requisito que não tenha
sido mencionado pelo gestor. Máximo de 5 obrigatórios — se houver mais,
mova o excedente para desejáveis e me avise no ALERTAS.`,
validar:['Os obrigatórios são no máximo 5 e todos vieram da descrição do gestor?','A seção ALERTAS apontou incompatibilidades reais (ex. 5 anos de experiência em vaga júnior)?','Nenhum clichê da lista proibida sobrou no texto?'],
cuidados:['Não inclua dado de quem saiu da vaga nem motivo de desligamento.','Faixa salarial só entra se a empresa já decidiu divulgar.'],
variacoes:['Versão curta para publicação em redes sociais.','Versão com roteiro de entrevista derivado dos obrigatórios.']
});

/* ───────────────────────── OPERAÇÃO ───────────────────────── */

PROMPT.add({
id:'ope-1', setor:'operacao', titulo:'Análise de tickets para achar causa raiz',
problema:'A operação apaga incêndio todo dia e nunca descobre que 40% dos tickets vêm da mesma causa.',
quemUsa:'Coordenação de operação ou suporte, em revisão semanal ou mensal.',
prompt:`Você é analista de operações. Sua tarefa é CLASSIFICAR, não concluir.
Esta é a etapa 1 de 2 — não proponha melhorias ainda.

CONTEXTO
Período: [PERÍODO] · Total de tickets: [Nº]
Categorias possíveis (use apenas estas):
  - FALHA DE SISTEMA   : erro, indisponibilidade, comportamento incorreto
  - DÚVIDA DE USUÁRIO  : o sistema funcionou, faltou conhecimento
  - FALHA DE PROCESSO  : o sistema funcionou, o processo estava errado
  - FALHA DE DADO      : cadastro errado, duplicado, incompleto
  - SOLICITAÇÃO        : pedido de acesso, mudança ou novo recurso
  - NÃO CLASSIFICÁVEL  : descrição insuficiente

[COLE AQUI OS TICKETS — colunas: id, título, descrição, canal]

TAREFA
Classifique cada ticket em UMA categoria e indique a frase da descrição
que sustentou a escolha.

FORMATO
CSV: id;categoria;frase_que_sustenta;confianca(alta/media/baixa)
Depois do CSV, apenas a contagem por categoria. Nada além disso.

RESTRIÇÃO
Não sugira solução, não agrupe por causa raiz, não recomende nada —
isso é a etapa 2, e só começa depois que eu validar esta classificação.
Ticket com descrição vaga vai para NÃO CLASSIFICÁVEL com confianca baixa;
não adivinhe para esvaziar essa categoria.`,
validar:['Confira 15 tickets à mão: a categoria está certa? Erro sistemático em uma categoria invalida tudo que vier depois.','Os "NÃO CLASSIFICÁVEL" são realmente vagos, ou a IA desistiu?','A contagem por categoria soma o total colado?'],
cuidados:['Remova nome e contato do solicitante — a análise é de padrão, não de pessoa.','Não cole anexo de ticket com print de tela contendo dado de cliente.'],
variacoes:['Etapa 2 (só depois de validar): "sobre o CSV validado abaixo, agrupe os de FALHA DE SISTEMA por causa provável e ordene por volume".','Versão por produto ou por módulo, para achar onde a falha concentra.']
});

PROMPT.add({
id:'ope-2', setor:'operacao', titulo:'Mapear processo a partir de quem executa',
problema:'O processo existe na cabeça de duas pessoas. Quando uma falta, a operação para — e ninguém consegue documentar porque não sabe perguntar.',
quemUsa:'Analista de processos ou coordenação, ao documentar uma rotina.',
prompt:`Você é analista de processos. Vai transformar relato falado em processo documentado.

CONTEXTO
Processo: [NOME DO PROCESSO]
Área responsável: [ÁREA] · Frequência: [DIÁRIO/SEMANAL/MENSAL/POR DEMANDA]
Sistemas envolvidos: [SISTEMAS]

Relato de quem executa, nas palavras da pessoa:
[COLE AQUI A TRANSCRIÇÃO OU AS ANOTAÇÕES]

TAREFA
1. Liste as etapas na ordem em que acontecem, com quem executa e em qual sistema.
2. Marque cada etapa como MANUAL / SEMI / AUTOMÁTICA.
3. Aponte os pontos de decisão (onde o fluxo se divide) e o critério usado.
4. Aponte os pontos de falha: etapa que depende de uma pessoa específica,
   de memória, de planilha local ou de mensagem de WhatsApp.
5. Liste as PERGUNTAS ABERTAS — o que o relato não explica e precisa ser
   confirmado com quem executa.

FORMATO
Tabela: nº | etapa | quem | sistema | tipo | observação
Depois: DECISÕES, PONTOS DE FALHA e PERGUNTAS ABERTAS, em listas.

RESTRIÇÃO
Não invente etapa que não foi relatada, não "corrija" o processo e não
proponha melhoria. Se a ordem das etapas não ficou clara no relato,
marque "ordem a confirmar" em vez de escolher uma.`,
validar:['Toda etapa listada aparece de fato no relato?','As perguntas abertas são as que você também teria?','Os pontos de falha que você já conhecia foram capturados?'],
cuidados:['Transcrição pode conter comentário sobre pessoas — limpe antes de colar.','Não inclua credencial de acesso mencionada no relato, mesmo de passagem.'],
variacoes:['Depois de validado, pedir: "proponha onde automatizar primeiro, ordenado por risco removido e esforço".','Versão de handover, para quando alguém sai da função.']
});

PROMPT.add({
id:'ope-3', setor:'operacao', titulo:'Runbook de incidente',
problema:'O incidente acontece de novo e a resposta depende de quem está de plantão lembrar o que foi feito na última vez.',
quemUsa:'Operação e TI, depois do primeiro incidente de um tipo.',
prompt:`Você escreve runbooks operacionais: objetivos, executáveis sob pressão, sem teoria.

CONTEXTO
Incidente: [NOME: ex. integração Salesforce → banco parou de atualizar]
Como se percebe: [SINTOMA QUE O USUÁRIO OU O MONITOR MOSTRA]
O que foi feito na última ocorrência: [COLE O RELATO]
Sistemas envolvidos: [SISTEMAS] · Quem pode agir: [PAPÉIS]

TAREFA
Escreva o runbook com estas seções:
1. COMO CONFIRMAR que é este incidente (e não outro parecido) — checagens
   objetivas, em ordem, com o resultado esperado de cada uma.
2. IMPACTO: o que para de funcionar e quem é afetado.
3. CONTENÇÃO: o que fazer primeiro para reduzir o dano, mesmo sem saber a causa.
4. DIAGNÓSTICO: onde olhar, em ordem de probabilidade, e o que cada
   resultado indica.
5. CORREÇÃO: passos, com o que verificar depois de cada um.
6. COMUNICAÇÃO: quem avisar, em que momento, com qual informação.
7. QUANDO ESCALAR: critério objetivo (tempo ou sintoma) para chamar ajuda.

FORMATO
Numerado, imperativo ("verifique", "execute"), uma ação por linha.
Toda checagem traz o resultado esperado ao lado.

RESTRIÇÃO
Nenhum passo pode conter senha, token ou string de conexão — referencie
onde a credencial está guardada. Não inclua passo que você não sabe se
funciona: marque como "a validar". Nada de explicação conceitual.`,
validar:['Alguém que não participou do incidente conseguiria executar só com este texto?','Toda checagem diz qual resultado é o esperado?','O critério de escalonamento é objetivo (tempo, sintoma) e não "se achar necessário"?','Nenhuma credencial aparece no texto?'],
cuidados:['Runbook nunca carrega senha, token ou connection string — só o cofre onde estão.','Não cole log com dado de cliente; mascare antes.'],
variacoes:['Versão reduzida de uma página para o plantão.','Pós-incidente: pedir a análise dos 5 porquês a partir do relato, separando causa de sintoma.']
});

/* ───────────────────────── DIRETORIA ───────────────────────── */

PROMPT.add({
id:'dir-1', setor:'diretoria', titulo:'Resumo executivo com o que fazer',
problema:'A diretoria recebe 12 páginas de análise e lê o primeiro parágrafo. A decisão sai sem o essencial.',
quemUsa:'Quem leva análise para a diretoria — você, inclusive.',
prompt:`Você escreve para quem tem 4 minutos e precisa decidir.

CONTEXTO
Decisão em jogo: [QUAL DECISÃO ESSA LEITURA APOIA]
Público: [EX. diretor comercial e CFO]
Análise completa:
[COLE AQUI A ANÁLISE, OS NÚMEROS OU O RELATÓRIO]

TAREFA
1. RECOMENDAÇÃO em uma frase, começando com um verbo.
2. POR QUÊ: 3 motivos, cada um com o número que o sustenta.
3. O QUE ISSO CUSTA: esforço, prazo e investimento, se constarem.
4. RISCO: o que pode dar errado e qual o sinal de alerta a vigiar.
5. SE NÃO FIZER NADA: o que acontece.
6. O QUE AINDA NÃO SABEMOS: as lacunas que a análise não cobre.

FORMATO
Máximo de 300 palavras no total. Sem introdução, sem contextualização,
sem "conforme solicitado". Começa pela recomendação.

RESTRIÇÃO
Todo número citado tem de existir na análise colada — não arredonde para
ficar redondo nem crie percentual que não foi calculado. Se não houver
dado para uma seção, escreva "não avaliado" em vez de preencher.`,
validar:['Cada número do resumo existe na análise original, com o mesmo valor?','A recomendação é acionável (tem verbo e objeto), não uma observação?','A seção de lacunas é honesta, ou virou formalidade?'],
cuidados:['Se a análise contém dado de cliente ou de pessoa, use agregados — resumo executivo não precisa de linha individual.'],
variacoes:['Versão com duas opções comparadas, para decisão entre caminhos.','Versão de uma página com um gráfico sugerido por seção.']
});

PROMPT.add({
id:'dir-2', setor:'diretoria', titulo:'Pergunta difícil antes da reunião',
problema:'A proposta cai na reunião e morre numa pergunta que ninguém tinha previsto.',
quemUsa:'Qualquer pessoa que vá defender uma proposta em comitê.',
prompt:`Você é o conselheiro mais cético da mesa. Seu papel é furar a proposta antes da reunião.

CONTEXTO
Proposta: [COLE A PROPOSTA OU O RESUMO EXECUTIVO]
Público: [QUEM ESTARÁ NA MESA E O QUE CADA UM PRIORIZA]
Histórico relevante: [EX. uma tentativa parecida falhou em 2024]

TAREFA
1. Liste as 8 perguntas mais difíceis que essa mesa pode fazer, ordenadas
   pela chance de derrubar a proposta.
2. Para cada uma: por que ela é difícil, e qual é a melhor resposta
   possível com o que a proposta traz hoje.
3. Marque as perguntas para as quais NÃO existe boa resposta com o material
   atual — são as que você precisa resolver antes da reunião.
4. Aponte a premissa mais frágil da proposta, aquela que, se falsa,
   derruba o resto.

FORMATO
Tabela: pergunta | por que é difícil | melhor resposta hoje | status (respondida / a resolver)
Depois: PREMISSA MAIS FRÁGIL, em um parágrafo.

RESTRIÇÃO
Seja duro. Não elogie a proposta, não suavize e não invente dado para
sustentar resposta — se a resposta exige número que não existe, marque
"a resolver" e diga qual número é preciso levantar.`,
validar:['As perguntas são específicas da sua proposta ou genéricas de qualquer projeto?','Alguma resposta usa número que não está na proposta? Se sim, levante antes.','Você concorda que a premissa apontada é a mais frágil?'],
cuidados:['Não cole informação confidencial de terceiro (proposta de concorrente, contrato alheio).'],
variacoes:['Versão por interlocutor: "quais perguntas virão do CFO, e quais do diretor comercial".','Rodar duas vezes, uma assumindo que a mesa é favorável e outra que é contrária.']
});

PROMPT.add({
id:'dir-3', setor:'diretoria', titulo:'Leitura de indicador que mudou',
problema:'O número piorou e a reunião vira especulação. Ninguém separa o que é sazonalidade, o que é ruído e o que é problema real.',
quemUsa:'Diretoria e gestores, ao receber um indicador fora do padrão.',
prompt:`Você é analista de performance. Seu papel é separar sinal de ruído.

CONTEXTO
Indicador: [NOME] · Como é calculado: [FÓRMULA OU REGRA]
Valor atual: [VALOR] · Período: [PERÍODO]
Série histórica dos últimos [N] períodos:
[COLE AQUI A SÉRIE — período e valor, uma linha por período]

O que mudou no negócio nesse intervalo (se souber):
[EX. nova política de desconto em setembro; troca de sistema em agosto]

TAREFA
1. Descreva a variação: quanto mudou, em valor e em percentual, e desde quando.
2. Classifique a mudança: TENDÊNCIA (vem de vários períodos) /
   SALTO (um ponto específico) / OSCILAÇÃO (dentro da variação normal da série).
3. Para classificar como oscilação, calcule a variação típica da série
   e mostre a conta.
4. Liste as hipóteses de causa compatíveis com o PADRÃO observado —
   salto pede causa pontual, tendência pede causa estrutural.
5. Para cada hipótese, diga qual dado confirmaria ou descartaria.
6. Diga explicitamente o que esta série NÃO permite concluir.

FORMATO
Seções: VARIAÇÃO / CLASSIFICAÇÃO (com a conta) / HIPÓTESES (tabela:
hipótese | compatível com o padrão porque | dado que confirma) / LIMITES DA LEITURA.

RESTRIÇÃO
Não eleja uma causa. Não use conhecimento externo sobre o mercado.
Se a série tiver menos de 6 períodos, diga que não há base para separar
tendência de oscilação, e pare na descrição.`,
validar:['A conta da variação típica foi exibida e está correta?','As hipóteses são compatíveis com o padrão (pontual para salto, estrutural para tendência)?','A seção de limites existe e é honesta?','Com série curta, o prompt se recusou a classificar, como pedido?'],
cuidados:['Use valores agregados do indicador, sem detalhe por cliente ou por pessoa.'],
variacoes:['Comparar dois indicadores colados juntos, para ver se se movem juntos.','Versão com meta, para separar "caiu" de "ficou abaixo do planejado".']
});

/* ───────────────────────── TI E DADOS ───────────────────────── */

PROMPT.add({
id:'ti-1', setor:'ti', titulo:'Revisão de arquitetura antes de construir',
problema:'A IA entrega a solução que você pediu — e você descobre em produção o que não perguntou.',
quemUsa:'Você, antes de aceitar qualquer desenho técnico.',
prompt:`Você é arquiteto de soluções. Antes de propor, enuncie os trade-offs.

CONTEXTO
Objetivo: [O QUE PRECISA EXISTIR]
Volume: [LINHAS/DIA, USUÁRIOS SIMULTÂNEOS, TAMANHO DA BASE]
Latência aceitável: [EX. até 15 minutos de atraso]
Restrições: [EX. não pode tocar o banco de produção; orçamento limitado]
Ambiente atual: [SISTEMAS, NUVEM, FERRAMENTAS JÁ EM USO]

TAREFA
1. Proponha 2 ou 3 desenhos possíveis — não só o melhor.
2. Para cada um: componentes, fluxo do dado, e onde está o ponto único de falha.
3. Compare em uma tabela: custo relativo, complexidade de operação,
   latência atingível, esforço de implantação, o que quebra ao dobrar o volume.
4. Recomende um, dizendo explicitamente QUAL PROBLEMA ESSA ESCOLHA ACEITA TER.
5. Liste o que precisa ser monitorado desde o primeiro dia.
6. Liste as perguntas que você faria antes de começar a construir.

FORMATO
Um bloco por desenho + tabela comparativa + RECOMENDAÇÃO + MONITORAMENTO + PERGUNTAS.

RESTRIÇÃO
Não escreva código nesta etapa. Não assuma serviço que não existe no ambiente
informado. Se faltar informação para comparar custo ou latência, diga qual
informação falta em vez de estimar.`,
validar:['Os três desenhos são realmente diferentes em estratégia, ou variações do mesmo?','A recomendação diz qual problema aceita ter? Sem isso, não é decisão de arquitetura.','As perguntas finais apontam lacunas reais no que você informou?'],
cuidados:['Não cole string de conexão, endpoint interno, nome de servidor ou credencial.','Descreva o ambiente em termos genéricos ("banco SQL on-premise", não o host).'],
variacoes:['Acrescentar: "estime a conta mensal de cada desenho na AWS, com as premissas explícitas".','Versão de revisão: colar um desenho já feito e pedir a crítica dos pontos de falha.']
});

PROMPT.add({
id:'ti-2', setor:'ti', titulo:'Explicar uma query ou medida para o negócio',
problema:'A área desconfia do número e você não consegue explicar a regra sem abrir o código.',
quemUsa:'Analista de dados e BI, ao documentar ou defender um indicador.',
prompt:`Você traduz lógica técnica para quem decide, sem perder precisão.

CONTEXTO
Público: [EX. gerente comercial, sem conhecimento técnico]
Indicador/objeto: [NOME]

[COLE AQUI A QUERY, A MEDIDA DAX OU A REGRA]

TAREFA
1. Em uma frase, o que isso responde do ponto de vista do negócio.
2. Em linguagem comum, o que está sendo contado, somado ou comparado.
3. O que está sendo EXCLUÍDO e por quê (filtros, status, datas) — esta é a
   parte que gera desconfiança quando fica implícita.
4. Qual o período considerado e como ele se comporta em filtro de data.
5. Em que situação esse número pode parecer errado e estar certo
   (ex. venda cancelada que sai do total).
6. Em que situação ele pode estar realmente errado.

FORMATO
Seis itens numerados, cada um com no máximo 3 linhas. Sem jargão técnico
no corpo — se precisar citar um termo, explique entre parênteses.

RESTRIÇÃO
Não reescreva nem otimize o código. Descreva exatamente o que está escrito,
inclusive se parecer errado. Se algum filtro não tiver justificativa
evidente no código, aponte como "regra sem motivo documentado".`,
validar:['A descrição corresponde ao que o código faz de verdade? Leia os dois lado a lado.','Todos os filtros do código aparecem no item 3?','Alguém da área entenderia sem perguntar nada?'],
cuidados:['Query pode conter nome de schema e servidor — limpe antes de colar.','Não cole resultado com dado de cliente junto com o código.'],
variacoes:['Versão para documentação oficial do indicador, com dono e data.','Versão comparativa: dois cálculos que deveriam dar o mesmo número e não dão.']
});

PROMPT.add({
id:'ti-3', setor:'ti', titulo:'Investigar divergência entre duas fontes',
problema:'O painel mostra um número, o sistema mostra outro, e a reunião trava na discussão de qual está certo.',
quemUsa:'Analista de dados e BI, quando o número é questionado.',
prompt:`Você é investigador de divergência de dados. Não escolhe lado — encontra a causa.

CONTEXTO
Fonte A: [EX. painel Power BI] → valor [VALOR A]
Fonte B: [EX. relatório do Salesforce] → valor [VALOR B]
Divergência: [DIFERENÇA EM VALOR E EM %]
Período e filtros aplicados em cada uma: [DESCREVA OS DOIS]

O que sei sobre cada caminho do dado:
[COLE: origem, transformações, regras de negócio, horário de atualização]

TAREFA
Liste as hipóteses de causa em ordem de probabilidade. Para cada uma:
  - como testar em um passo objetivo
  - qual resultado confirma e qual descarta
Cubra ao menos: período/fuso diferente, filtro de status, registro excluído
logicamente, duplicidade, granularidade diferente, momento da atualização
(uma fonte mais fresca que a outra), regra de negócio aplicada em um lado só,
e conversão de moeda ou arredondamento.

FORMATO
Tabela: hipótese | probabilidade | como testar | confirma se... | descarta se...
Depois: ROTEIRO — a ordem em que você executaria os testes, começando pelo
mais barato e mais provável.

RESTRIÇÃO
Não afirme qual fonte está certa. Não proponha correção antes de a causa
estar identificada. Se a diferença for exatamente igual a um subconjunto
conhecido (ex. um status inteiro), diga isso explicitamente — divergência
com valor "redondo" costuma ter causa única.`,
validar:['O roteiro começa pelo teste mais barato?','As hipóteses cobrem as duas pontas, ou só a fonte que você desconfia?','Algum teste proposto já responde sozinho a maior parte da diferença?'],
cuidados:['Compare agregados; não é preciso colar linha de cliente para achar a causa.'],
variacoes:['Depois de achar a causa: pedir o texto de comunicação para a área, explicando sem culpar ninguém.','Versão preventiva: pedir os pontos de divergência prováveis entre duas fontes antes de publicar o painel.']
});
