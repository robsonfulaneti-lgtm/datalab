/* ═══════════════════════════════════════════════════════════
   DataLab OS · ESSENCIAIS — EXCEL
   ═══════════════════════════════════════════════════════════ */

MODULO.add('essenciais', {
id:'ess-xl', num:3, mod:'ess-xl', nome:'Excel essencial',
resumo:'Procura de valores, tabela dinâmica, Power Query e as fórmulas que resolvem 90% do dia.',
min:35,
consolidado:[
 'PROCX substitui PROCV sem as limitações; ÍNDICE+CORRESP é a versão clássica equivalente.',
 'Tabela dinâmica agrega sem fórmula; Power Query trata e transforma antes.',
 'CONT.SE tem um critério; CONT.SES tem vários — o mesmo vale para SOMASE/SOMASES.',
 '`$` trava a referência ao arrastar: é o que faz uma fórmula funcionar em toda a coluna.',
 'Remover duplicatas apaga em definitivo; sempre trabalhe em cópia.'
]});

ESTUDO.add('ess-xl', {
id:'ess-xl-1', ordem:1, titulo:'PROCV, PROCX e ÍNDICE+CORRESP',
secoes:[
 {p:'As três resolvem o mesmo problema — buscar um valor em outra tabela — com limitações bem diferentes. Saber por que o PROCV falha é o que impede horas de retrabalho.'},
 {t:'As limitações do PROCV', codigo:
`=PROCV(A2; Clientes!A:D; 3; FALSO)
        ^     ^          ^    ^
        |     |          |    correspondência exata (nunca esqueça o FALSO)
        |     |          coluna 3 da matriz — quebra se inserirem coluna
        |     matriz: a chave TEM que estar na primeira coluna
        valor procurado`,
  nota:'Duas fragilidades: só procura da esquerda para a direita, e o número da coluna é posicional — inserir uma coluna no meio quebra todas as fórmulas silenciosamente.'},
 {t:'PROCX resolve as duas', codigo:
`=PROCX(A2; Clientes[CNPJ]; Clientes[Cidade]; "não encontrado")
        ^    ^                ^                ^
        |    onde procurar    o que retornar   valor se não achar
        o que procurar

' procura para a esquerda? sem problema:
=PROCX(A2; Clientes[Cidade]; Clientes[CNPJ])`,
  nota:'Correspondência exata é o **padrão** no PROCX, e o tratamento do "não encontrado" já vem embutido — sem precisar de SEERRO em volta.'},
 {t:'ÍNDICE+CORRESP: a solução clássica', codigo:
`=ÍNDICE(Clientes[Cidade]; CORRESP(A2; Clientes[CNPJ]; 0))
         ^                 ^
         coluna a retornar  posição da chave (0 = exata)`,
  nota:'CORRESP acha a **posição**; ÍNDICE devolve o valor daquela posição. Funciona em qualquer versão do Excel, inclusive antigas onde o PROCX não existe.'},
 {t:'Qual usar', tabela:{cab:['Situação','Escolha'],linhas:[
   ['Excel 365 / 2021','PROCX'],
   ['Versão antiga da empresa','ÍNDICE+CORRESP'],
   ['Chave à direita do retorno','PROCX ou ÍNDICE+CORRESP'],
   ['Planilha herdada que já usa PROCV','Mantenha, mas trave a coluna com CORRESP']
 ]}},
 {erro:'Esquecer o `FALSO` no PROCV. Sem ele, o padrão é correspondência **aproximada**, que devolve o valor mais próximo abaixo — resultado errado sem nenhum aviso de erro.'}
],
caso:{t:'A planilha que quebrou depois da reunião',
 p:'Uma planilha de comissões usa `=PROCV(A2;Vendas!A:F;5;FALSO)`. Alguém inseriu uma coluna nova entre a C e a D. Ninguém viu erro na tela, mas as comissões saíram todas trocadas.'},
q:{
 pergunta:'Por que não apareceu erro, e qual solução evita a recorrência?',
 ops:[
  {t:'O índice 5 continua válido — só passou a apontar para outra coluna. PROCX com referência nomeada (ou ÍNDICE+CORRESP) elimina o índice posicional',
   ok:true,
   fb:'Exato. O PROCV não sabe o que é a "coluna 5", ele só conta posições. Com a inserção, a quinta coluna passou a ser outra, e a fórmula continua sintaticamente perfeita devolvendo o dado errado. Referenciar a coluna pelo **nome** remove essa fragilidade.'},
  {t:'O erro apareceria se a matriz usasse referência absoluta com `$`',
   fb:'O `$` trava a referência ao **arrastar** a fórmula, o que é outro problema. Ele não protege contra mudança de posição das colunas dentro da matriz.'},
  {t:'Faltou o FALSO no final da fórmula',
   fb:'O FALSO está presente na fórmula do enunciado — a correspondência é exata. O defeito está no número da coluna, não no tipo de correspondência.'},
  {t:'É preciso recalcular a planilha com F9',
   fb:'O Excel já recalculou: por isso os valores mudaram. Recalcular de novo produz o mesmo resultado errado, porque a fórmula está apontando para o lugar errado.'}
 ],
 reforco:'Índice numérico de coluna é dívida técnica em planilha. Use PROCX com colunas nomeadas ou ÍNDICE+CORRESP — assim, inserir coluna deixa de quebrar nada.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-2', ordem:2, titulo:'Tabela dinâmica',
secoes:[
 {p:'Tabela dinâmica agrega dados sem escrever fórmula. Você arrasta campos para quatro áreas e ela resume: é o GROUP BY do Excel, com interface.'},
 {t:'As quatro áreas', tabela:{cab:['Área','O que faz','Equivale em SQL a'],linhas:[
   ['Linhas','Quebra vertical','GROUP BY'],
   ['Colunas','Quebra horizontal','GROUP BY + PIVOT'],
   ['Valores','O número agregado','SUM / COUNT / AVG'],
   ['Filtros','Recorte do conjunto','WHERE']
 ]}},
 {t:'O que a origem precisa ter', passos:[
  'Uma linha de cabeçalho, sem células mescladas.',
  'Uma linha por registro — nada de subtotais no meio dos dados.',
  'Sem linhas ou colunas totalmente vazias no meio.',
  'Tipos consistentes: data como data, número como número.',
  'De preferência, formatada como **Tabela** (Ctrl+T) — assim a dinâmica cresce junto com os dados.'
 ]},
 {t:'O detalhe que quase todo mundo esquece', p:'A tabela dinâmica trabalha sobre um **cache** dos dados. Alterar a origem não muda o resultado até você atualizar (botão Atualizar, ou Alt+F5). É a mesma lógica do refresh de um dataset: o que você vê é uma foto, não o dado ao vivo.'},
 {dica:'Se a dinâmica não estiver somando um campo numérico e sim contando, quase sempre há texto disfarçado de número na coluna — o Excel muda a agregação padrão para Contagem quando encontra qualquer valor não numérico.'}
],
caso:{t:'A dinâmica que conta em vez de somar',
 p:'Você arrasta a coluna Valor para a área de Valores esperando a soma, e o Excel mostra "Contagem de Valor". Trocar manualmente para Soma dá um total muito menor que o esperado.'},
q:{
 pergunta:'Qual é a causa provável?',
 ops:[
  {t:'Parte dos valores está como texto — o Excel escolhe Contagem quando a coluna não é totalmente numérica, e a soma ignora as células de texto',
   ok:true,
   fb:'Exato, e os dois sintomas se explicam pela mesma causa. Valores importados de sistema costumam vir como texto (com espaço, vírgula decimal ou apóstrofo invisível). Eles não somam e ainda mudam a agregação padrão.'},
  {t:'A tabela dinâmica está desatualizada e precisa de refresh',
   fb:'Refresh resolveria dado faltando, não a escolha da agregação. E o total menor persistiria depois de atualizar, porque o texto continua não somando.'},
  {t:'Faltou definir a coluna como campo calculado',
   fb:'Campo calculado serve para criar métricas derivadas (margem, ticket). Somar uma coluna existente não precisa disso.'},
  {t:'O intervalo de origem está pequeno demais',
   fb:'É uma hipótese válida para total menor que o esperado — vale checar. Mas ela não explica a agregação ter vindo como Contagem, que é a pista específica de coluna não numérica.'}
 ],
 reforco:'Antes de montar a dinâmica, verifique os tipos. O sinal mais rápido: números alinham à direita, texto alinha à esquerda por padrão. Corrija na origem ou no Power Query, não célula a célula.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-3', ordem:3, titulo:'Power Query',
secoes:[
 {p:'Power Query é a camada de ETL dentro do Excel (e do Power BI). Ele conecta na origem, aplica transformações **gravadas em etapas** e devolve o resultado tratado. A diferença central para fazer na mão: as etapas ficam salvas e se repetem a cada atualização.'},
 {t:'O ganho real', tabela:{cab:['Na mão','Com Power Query'],linhas:[
   ['Refaz tudo todo mês','Atualiza com um clique'],
   ['Ninguém sabe o que foi feito','Etapas nomeadas e visíveis'],
   ['Erro humano a cada rodada','Mesma transformação sempre'],
   ['Não escala além do limite de linhas','Processa e devolve só o resultado']
 ]}},
 {t:'As transformações que resolvem quase tudo', passos:[
  '**Remover colunas** que ninguém usa — reduz volume desde o início.',
  '**Alterar tipo** com o local correto (vírgula decimal brasileira).',
  '**Substituir valores** e aparar espaços (Trim, Clean).',
  '**Dividir coluna** por delimitador.',
  '**Não Dinamizar Colunas** (unpivot) — transforma meses em colunas numa coluna de mês; é a transformação que mais salva relatório mal exportado.',
  '**Mesclar** (join) e **Acrescentar** (union) consultas.',
  '**Agrupar por** — o GROUP BY antes de trazer para a planilha.'
 ]},
 {t:'A ordem importa', p:'Filtre e remova colunas **no começo** da sequência. Cada etapa posterior trabalha sobre menos dado, e em conexões com banco isso pode ser enviado para a origem processar (query folding), em vez de trazer tudo e filtrar aqui.'},
 {atencao:'Power Query **transforma** o dado na carga; a tabela dinâmica **resume** o que já está lá. Não são concorrentes: o fluxo saudável é Power Query para tratar, depois dinâmica ou fórmulas para analisar.'}
],
caso:{t:'O relatório de doze colunas de mês',
 p:'O sistema exporta uma planilha com uma coluna por mês: Jan, Fev, Mar... Dez. Você precisa de uma tabela com uma linha por produto e mês para montar a análise, e esse arquivo chega todo mês.'},
q:{
 pergunta:'Qual é o caminho correto?',
 ops:[
  {t:'Power Query com "Não Dinamizar Colunas" nas colunas de mês — vira uma linha por produto e mês, e a transformação se repete a cada atualização',
   ok:true,
   fb:'Isso. O unpivot é exatamente a transformação para esse formato: converte colunas em linhas, criando um par atributo/valor. E como fica gravado como etapa, o arquivo do mês seguinte passa pelo mesmo tratamento sem retrabalho.'},
  {t:'Copiar e colar transposto, montando a estrutura manualmente',
   fb:'Resolve uma vez e você repete todo mês, com risco de erro a cada rodada. É exatamente o trabalho que o Power Query existe para eliminar.'},
  {t:'Criar doze fórmulas PROCV, uma para cada mês',
   fb:'Multiplica a complexidade e continua com o formato errado: você teria o dado espalhado em colunas, que é justamente o que impede a análise por período.'},
  {t:'Fazer a tabela dinâmica direto sobre as doze colunas',
   fb:'A dinâmica precisaria de doze campos de valor separados, e você não conseguiria filtrar ou eixar por "mês" — porque mês não existe como coluna, e sim como estrutura.'}
 ],
 reforco:'Dado em formato "largo" (uma coluna por período) precisa virar "longo" (uma coluna de período) antes de qualquer análise. No Power Query isso é o Unpivot; é a mesma ideia de grão que vale em modelagem dimensional.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-4', ordem:4, titulo:'CONT.SE e CONT.SES',
secoes:[
 {p:'As duas contam células que atendem a critério. A diferença é a quantidade de condições: **CONT.SE aceita uma; CONT.SES aceita várias**, combinadas com E (todas precisam ser verdadeiras).'},
 {t:'A sintaxe', codigo:
`' um critério
=CONT.SE(C:C; "pago")

' vários critérios (E entre eles)
=CONT.SES(C:C; "pago"; D:D; ">1000"; B:B; "SP")
'         ^^^  ^^^^^^  ^^^  ^^^^^^^
'         intervalo/critério, aos pares

' com referência de célula no critério
=CONT.SES(C:C; $G$1; D:D; ">" & $G$2)`,
  nota:'Operadores vão **dentro de aspas**: `">1000"`. Ao combinar com célula, concatene: `">" & G2`.'},
 {t:'Os critérios que dão dúvida', tabela:{cab:['Critério','Escreve-se'],linhas:[
   ['Igual a texto','`"pago"`'],
   ['Maior que número','`">1000"`'],
   ['Diferente de','`"<>cancelado"`'],
   ['Contém texto','`"*erro*"`'],
   ['Célula vazia','`""`'],
   ['Célula não vazia','`"<>"`'],
   ['Data a partir de','`">=" & DATA(2026;1;1)`']
 ]}},
 {atencao:'CONT.SES combina critérios com **E**, nunca com OU. Para "SP ou RJ", some dois CONT.SES ou use SOMARPRODUTO.'},
 {dica:'Prefira `C:C` (coluna inteira) apenas em planilhas pequenas. Em arquivos grandes, referencie a Tabela (`Vendas[Status]`) — é mais rápido e cresce sozinho com os dados.'}
],
caso:{t:'O contador que devolve zero',
 p:'A fórmula `=CONT.SES(Status; "pago"; Valor; ">1000"; UF; "SP"; UF; "RJ")` deveria contar pedidos pagos acima de mil reais em São Paulo ou Rio de Janeiro. Ela devolve zero.'},
q:{
 pergunta:'Por que zero, e qual é a correção?',
 ops:[
  {t:'CONT.SES exige que **todos** os critérios sejam verdadeiros: nenhuma linha tem UF igual a SP e a RJ ao mesmo tempo. A correção é somar dois CONT.SES, um por UF',
   ok:true,
   fb:'Exato. Ao repetir o mesmo intervalo com valores diferentes, você pediu uma condição impossível. A forma direta é `=CONT.SES(...;"SP") + CONT.SES(...;"RJ")` — ou SOMARPRODUTO, se as condições ficarem numerosas.'},
  {t:'O intervalo UF foi repetido e o Excel ignora a segunda ocorrência',
   fb:'O Excel não ignora: ele aplica as duas condições ao mesmo intervalo, exigindo ambas. É justamente por aplicar que o resultado é zero.'},
  {t:'Falta colocar aspas no critério numérico',
   fb:'O `">1000"` já está com aspas na fórmula, que é o correto. O problema está na combinação impossível de UF.'},
  {t:'Os intervalos precisam ter o mesmo tamanho',
   fb:'Precisam mesmo, e essa é uma causa comum de erro — mas produziria `#VALOR!`, não zero. Zero indica que a condição foi avaliada e nenhuma linha atendeu.'}
 ],
 reforco:'CONT.SES e SOMASES combinam critérios com **E**. Para OU no mesmo campo, some as parcelas ou use SOMARPRODUTO, que aceita lógica booleana livre.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-5', ordem:5, titulo:'SOMASE e SOMASES',
secoes:[
 {p:'Mesma lógica do CONT.SE/CONT.SES, com uma diferença de sintaxe que confunde muita gente: **a ordem dos argumentos é invertida entre as duas**.'},
 {t:'A pegadinha da ordem', codigo:
`' SOMASE: o intervalo a somar vem por ÚLTIMO
=SOMASE(UF; "SP"; Valor)
'        ^^^^^^^^^  ^^^^^
'        critério    soma

' SOMASES: o intervalo a somar vem PRIMEIRO
=SOMASES(Valor; UF; "SP"; Status; "pago")
'         ^^^^^  ^^^^^^^^^^^^^^^^^^^^^^^
'         soma    critérios (aos pares)`,
  nota:'É a inversão que mais gera erro. Regra de memória: o SES começa pela **soma** e depois lista os critérios — como se dissesse "some isto, onde tal e tal".'},
 {t:'Vale para a família toda', tabela:{cab:['Função','O que faz'],linhas:[
   ['SOMASES','Soma com vários critérios'],
   ['CONT.SES','Conta com vários critérios'],
   ['MÉDIASES','Média com vários critérios'],
   ['MÁXIMOSES / MÍNIMOSES','Maior e menor com critérios'],
   ['SOMARPRODUTO','Qualquer lógica, inclusive OU e cálculo linha a linha']
 ]}},
 {dica:'Quando a lógica passar de três critérios ou exigir OU, considere levar a agregação para uma tabela dinâmica ou para o Power Query. Fórmula complexa demais é difícil de auditar e ninguém confere.'}
],
caso:{t:'O total que veio errado',
 p:'Um analista escreveu `=SOMASES(UF; "SP"; Valor)` esperando somar os valores de São Paulo. O Excel aceitou e devolveu um número, mas ele não corresponde ao esperado.'},
q:{
 pergunta:'O que essa fórmula está calculando de fato?',
 ops:[
  {t:'Ela soma o intervalo UF onde Valor é igual a "SP" — argumentos invertidos: no SOMASES, o intervalo de soma vem primeiro',
   ok:true,
   fb:'Isso. O Excel leu `UF` como o intervalo a somar e o par `"SP"; Valor` como critério, o que quase nunca faz sentido — mas é sintaticamente válido, então não há erro na tela. A forma correta é `=SOMASES(Valor; UF; "SP")`.'},
  {t:'A fórmula está correta; o problema é o formato dos valores',
   fb:'A ordem dos argumentos está mesmo invertida em relação ao SOMASES. Formato pode causar outros problemas, mas aqui há um erro estrutural antes disso.'},
  {t:'Faltou um terceiro par de critério',
   fb:'SOMASES aceita um único par de critérios sem problema. A questão não é quantidade, é qual argumento ocupa a primeira posição.'},
  {t:'SOMASES não aceita critério de texto',
   fb:'Aceita normalmente. Texto entre aspas é o critério mais comum nessa função.'}
 ],
 reforco:'`SOMASE(critério...; soma)` versus `SOMASES(soma; critério...)`. Quando a fórmula devolve número estranho sem dar erro, confira a posição do intervalo de soma antes de qualquer outra coisa.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-6', ordem:6, titulo:'Formatação condicional',
secoes:[
 {p:'Formatação condicional muda a **aparência** da célula conforme uma regra. Ela não altera valor nem cria dado: é comunicação visual, e por isso vale a disciplina de usá-la com parcimônia.'},
 {t:'Os tipos', tabela:{cab:['Tipo','Serve para'],linhas:[
   ['Regras de valor','Destacar acima/abaixo de um limite'],
   ['Escala de cores','Ver a distribuição de um intervalo'],
   ['Barras de dados','Comparar magnitude dentro da coluna'],
   ['Conjunto de ícones','Sinalizar status (semáforo)'],
   ['Fórmula personalizada','Qualquer regra, inclusive olhando outras colunas']
 ]}},
 {t:'A opção que resolve os casos reais: fórmula', codigo:
`' destacar a LINHA inteira quando o status for atrasado
' (selecione A2:F100 e use "Usar uma fórmula")
=$C2="atrasado"

' o $ trava a COLUNA C, e a linha 2 é relativa:
' assim a regra acompanha cada linha do intervalo`,
  nota:'Esse `$` na coluna e livre na linha é o segredo de destacar linha inteira. Sem ele, a regra só pinta a célula analisada.'},
 {atencao:'Formatação condicional aplicada em coluna inteira, muitas regras sobrepostas e intervalos duplicados deixam a planilha lenta. Em Gerenciar Regras, é comum encontrar dezenas de regras redundantes criadas por cópia e cola.'},
 {dica:'Escolha uma cor por significado e mantenha em toda a pasta: vermelho só para problema, verde só para meta atingida. Cor sem semântica consistente vira ruído.'}
],
caso:{t:'A regra que pinta só uma célula',
 p:'Você quer que a linha inteira fique vermelha quando a coluna Status (coluna C) for "atrasado". Criou a regra com a fórmula `=C2="atrasado"` aplicada a A2:F100, mas só a coluna C ficou pintada corretamente — as outras pintam fora de hora.'},
q:{
 pergunta:'O que corrigir na fórmula?',
 ops:[
  {t:'Travar a coluna com `$`: `=$C2="atrasado"` — assim toda célula da linha consulta a coluna C, e não a coluna dela mesma',
   ok:true,
   fb:'Exato. Sem o `$`, a referência é relativa nas duas direções: ao aplicar em A2 a regra olha C2, mas em D2 ela desloca e passa a olhar F2. Travar a coluna e deixar a linha livre é o padrão para destacar linha inteira.'},
  {t:'Travar tudo: `=$C$2="atrasado"`',
   fb:'Aí a regra inteira olharia sempre a célula C2 — todas as 99 linhas seriam pintadas ou nenhuma, conforme o status da primeira. A linha precisa continuar relativa.'},
  {t:'Criar uma regra separada para cada coluna',
   fb:'Funciona e multiplica a manutenção por seis. Uma regra com a referência correta cobre o intervalo inteiro.'},
  {t:'Usar formatação de tabela em vez de condicional',
   fb:'Estilo de tabela aplica formatação fixa (linhas alternadas), não condicional. Ele não reage ao conteúdo da célula.'}
 ],
 reforco:'Em fórmula de formatação condicional, escreva a regra pensando na **primeira célula do intervalo**: o Excel a desloca para as demais. Trave com `$` o que não deve se deslocar.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-7', ordem:7, titulo:'Referência relativa, absoluta e mista',
secoes:[
 {p:'É o conceito que faz uma fórmula funcionar (ou quebrar) ao ser arrastada. O `$` congela a parte da referência que ele antecede.'},
 {t:'Os quatro modos', tabela:{cab:['Escrita','Ao arrastar','Nome'],linhas:[
   ['`A1`','Coluna e linha mudam','Relativa'],
   ['`$A$1`','Nada muda','Absoluta'],
   ['`$A1`','Coluna fixa, linha muda','Mista'],
   ['`A$1`','Linha fixa, coluna muda','Mista']
 ]}},
 {t:'O caso clássico', codigo:
`' Coluna B tem valores; B1 tem a alíquota de imposto.

=B2*$B$1     ' certo: a alíquota fica travada ao arrastar
=B2*B1       ' errado: ao arrastar vira B3*B2, B4*B3...`,
  nota:'O atalho **F4** alterna entre os quatro modos com o cursor sobre a referência — é o atalho que mais economiza tempo em planilha.'},
 {t:'A referência mista na tabela de duas entradas', codigo:
`'        B        C        D
' 1              10%      20%      <- percentuais na linha 1
' 2   1000    =$A2*B$1  =$A2*C$1
' 3   2000    =$A2*B$1  ...
'
' $A2 -> coluna A travada, linha acompanha
' B$1 -> linha 1 travada, coluna acompanha`,
  nota:'Com essa combinação, você escreve **uma** fórmula e arrasta para a matriz inteira. É o uso que justifica entender referência mista.'},
 {dica:'Trabalhando com Tabelas (Ctrl+T), a referência estruturada (`Vendas[@Valor]`) resolve boa parte disso sozinha e é mais legível que letra e número.'}
],
caso:{t:'A coluna de comissão errada a partir da segunda linha',
 p:'A célula C2 tem `=B2*E1`, onde E1 guarda o percentual de comissão. O valor de C2 está certo, mas ao arrastar para baixo todas as demais linhas ficam zeradas.'},
q:{
 pergunta:'Por quê?',
 ops:[
  {t:'`E1` é relativa: ao arrastar, vira E2, E3... que estão vazias — a correção é `$E$1`',
   ok:true,
   fb:'Isso, e a evidência está no padrão do erro: a primeira linha certa e todas as seguintes zeradas. Multiplicar por célula vazia dá zero. Travar com `$E$1` mantém a referência no percentual.'},
  {t:'A coluna B precisa ser travada com `$B2`',
   fb:'B precisa justamente **acompanhar** a linha: cada comissão usa o valor da sua própria linha. Travar B quebraria o cálculo de outro jeito.'},
  {t:'O formato de E1 está como texto',
   fb:'Se fosse texto, a primeira linha também falharia — provavelmente com `#VALOR!`. Como C2 está correta, E1 é numérica.'},
  {t:'Falta usar SEERRO em volta da fórmula',
   fb:'SEERRO esconde mensagem de erro; aqui não há erro, há resultado zero. Envolver em SEERRO mascararia o problema sem corrigi-lo.'}
 ],
 reforco:'Antes de arrastar, pergunte de cada referência: "essa deve acompanhar ou ficar parada?" O que fica parado leva `$`. Use F4 para alternar rapidamente.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-8', ordem:8, titulo:'Remover duplicatas',
secoes:[
 {p:'O Excel tem o botão em Dados → Remover Duplicatas. Ele é rápido, direto e **irreversível** depois de salvar — o que exige um cuidado prévio.'},
 {t:'O passo que quase todo mundo pula', p:'Antes de remover, **conte**. Você precisa saber quantas linhas vai perder e, principalmente, por qual chave o duplicado se define. O botão pergunta quais colunas considerar, e essa escolha muda tudo.'},
 {codigo:
`' quantas vezes cada pedido aparece
=CONT.SE(A:A; A2)

' marcar apenas a primeira ocorrência
=SE(CONT.SE($A$2:A2; A2)>1; "duplicado"; "primeiro")

' contar duplicados sem remover
=SOMARPRODUTO((CONT.SE(A2:A1000;A2:A1000)>1)*1)`,
  nota:'A segunda fórmula usa intervalo que cresce (`$A$2:A2`) — ela conta quantas vezes o valor apareceu **até aquela linha**, o que identifica a primeira ocorrência.'},
 {t:'As alternativas', tabela:{cab:['Ferramenta','Comportamento'],linhas:[
   ['Remover Duplicatas','Apaga no lugar, definitivo'],
   ['Filtro Avançado','Copia os únicos para outro local'],
   ['`ÚNICO()` (365)','Fórmula dinâmica, origem intacta'],
   ['Power Query','Etapa gravada, repetível na atualização'],
   ['Tabela dinâmica','Agrupa sem apagar nada']
 ]}},
 {atencao:'Remover Duplicatas considera apenas as colunas que você marcar. Se marcar todas e houver um id técnico ou timestamp diferente entre as cópias, ele não remove nada — e você conclui que não havia duplicidade.'}
],
caso:{t:'A base que ficou menor do que devia',
 p:'Um analista selecionou a tabela inteira, clicou em Remover Duplicatas com todas as colunas marcadas, e o Excel avisou que removeu 4.200 linhas. Depois ele percebeu que precisava daquelas linhas: eram pedidos legítimos do mesmo cliente, com valores iguais em dias diferentes — mas a coluna de data não estava selecionada.'},
q:{
 pergunta:'Qual é a lição de processo aqui?',
 ops:[
  {t:'Duplicidade se define pela chave de negócio, e a remoção deve ser feita em cópia — ou com ÚNICO/Power Query, que preservam a origem',
   ok:true,
   fb:'Exato, nos dois pontos. A chave errada transformou registros distintos em "duplicados", e a ação direta na tabela original não deixou volta. Trabalhar em cópia ou com ferramenta não destrutiva teria custado dez segundos a mais.'},
  {t:'O erro foi não salvar antes de remover',
   fb:'Salvar antes ajuda a voltar, mas trata o sintoma. A causa é a definição errada de duplicidade — que produziria o mesmo estrago mesmo com backup, só que reversível.'},
  {t:'Remover Duplicatas não deveria ser usado nunca',
   fb:'É uma ferramenta legítima quando a chave está clara e você trabalha em cópia. O problema não é a ferramenta, é o uso sem definir a chave.'},
  {t:'Faltou ordenar a tabela antes',
   fb:'Ordenação não influencia o resultado do Remover Duplicatas — ele compara os valores das colunas marcadas, independentemente da ordem.'}
 ],
 reforco:'Roteiro: (1) defina a chave de negócio; (2) conte os duplicados antes; (3) trabalhe em cópia ou use ferramenta não destrutiva; (4) confira o total de linhas depois.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-9', ordem:9, titulo:'Montar um dashboard no Excel',
secoes:[
 {p:'Dashboard no Excel funciona bem quando você separa as camadas. O erro mais comum é misturar dado bruto, cálculo e visualização na mesma aba — o que torna qualquer manutenção arriscada.'},
 {t:'A estrutura em três camadas', passos:[
  '**Dados** — abas de origem, idealmente carregadas por Power Query. Ninguém edita aqui.',
  '**Cálculo** — tabelas dinâmicas e fórmulas de apoio, em abas separadas e ocultas.',
  '**Visual** — a aba do dashboard, só com gráficos, indicadores e segmentações.'
 ]},
 {t:'O que conecta tudo', tabela:{cab:['Recurso','Papel'],linhas:[
   ['Segmentação de Dados','Filtro visual clicável'],
   ['Linha do Tempo','Filtro de período'],
   ['Conexões de Relatório','Faz uma segmentação controlar várias dinâmicas'],
   ['Gráfico Dinâmico','Gráfico ligado à dinâmica'],
   ['Câmera / Imagem vinculada','Trazer um bloco de outra aba para o layout']
 ]}},
 {t:'As decisões de layout que mais importam', passos:[
  'Indicadores principais no topo, com comparação (vs meta, vs mês anterior).',
  'Um gráfico por pergunta — se você não consegue dizer que pergunta ele responde, tire.',
  'Ordenar barras por valor, não por ordem alfabética.',
  'Título que afirma a conclusão, não que nomeia o eixo.',
  'Desligar linhas de grade da planilha para o visual respirar.'
 ]},
 {atencao:'O passo que separa o dashboard confiável do improvisado: uma **Segmentação de Dados conectada a todas as dinâmicas** (botão Conexões de Relatório). Sem isso, o usuário filtra um gráfico e os outros continuam mostrando outro recorte — e ninguém percebe.'}
],
caso:{t:'Os gráficos que discordam entre si',
 p:'Você montou quatro gráficos dinâmicos no dashboard e adicionou uma segmentação de Região. Ao clicar em "Sul", só o primeiro gráfico muda. Os outros três continuam mostrando o Brasil inteiro, sem nenhum aviso.'},
q:{
 pergunta:'Qual é a causa e a correção?',
 ops:[
  {t:'A segmentação está conectada apenas à primeira dinâmica; é preciso vinculá-la às demais em Conexões de Relatório',
   ok:true,
   fb:'Exato, e repare na gravidade do sintoma: nada quebra e nada avisa. O usuário vê quatro números lado a lado achando que são o mesmo recorte. É o tipo de falha silenciosa que destrói a confiança no relatório quando alguém descobre.'},
  {t:'Cada gráfico precisa da própria segmentação',
   fb:'Isso funcionaria tecnicamente e criaria quatro filtros na tela, que o usuário teria de manter sincronizados manualmente — reintroduzindo o mesmo risco por outro caminho.'},
  {t:'Os gráficos precisam usar a mesma tabela dinâmica',
   fb:'Não é necessário: dinâmicas diferentes podem compartilhar uma segmentação, desde que estejam conectadas a ela. É exatamente para isso que existe o Conexões de Relatório.'},
  {t:'Falta atualizar os gráficos com F9',
   fb:'F9 recalcula fórmulas; a segmentação atua imediatamente sobre as dinâmicas conectadas. O problema é de conexão, não de recálculo.'}
 ],
 reforco:'Ao terminar um dashboard, teste clicando em cada segmentação e conferindo se **todos** os visuais reagem. É a verificação de trinta segundos que evita reunião constrangedora.'
}});

ESTUDO.add('ess-xl', {
id:'ess-xl-10', ordem:10, titulo:'As fórmulas do dia a dia',
secoes:[
 {p:'Não são muitas. Um analista resolve a maior parte do trabalho com cerca de vinte fórmulas — e o ganho está em conhecê-las bem, não em decorar duzentas.'},
 {t:'Busca e referência', codigo:
`PROCX(proc; onde; retorna; se_nao_achar)
ÍNDICE(coluna; CORRESP(proc; chave; 0))
DESLOC / INDIRETO         ' intervalos dinâmicos (use com parcimônia)`},
 {t:'Agregação com critério', codigo:
`SOMASES(soma; crit_int; crit; ...)
CONT.SES(crit_int; crit; ...)
MÉDIASES / MÁXIMOSES / MÍNIMOSES
SOMARPRODUTO((A:A="SP")*(B:B>1000)*C:C)   ' lógica livre, inclusive OU`},
 {t:'Texto', codigo:
`ARRUMAR(texto)               ' remove espaços extras
CONCAT / UNIRTEXTO(sep; ...)
ESQUERDA / DIREITA / EXT.TEXTO
LOCALIZAR / PROCURAR
SUBSTITUIR / MUDAR
TEXTO(valor; "0,00")         ' formata como texto`},
 {t:'Data', codigo:
`HOJE() / AGORA()
ANO / MÊS / DIA
DATADIF(inicio; fim; "m")    ' diferença em meses
FIMMÊS(data; 0)              ' último dia do mês
DIATRABALHOTOTAL(ini; fim; feriados)`},
 {t:'Lógica e tratamento de erro', codigo:
`SE(cond; verdadeiro; falso)
SES(cond1; val1; cond2; val2; ...)      ' evita SE aninhado
E / OU / NÃO
SEERRO(formula; "")          ' cuidado: esconde o erro`},
 {erro:'`SEERRO` em volta de tudo por reflexo. Ele transforma qualquer defeito em célula vazia — inclusive os que você precisava enxergar. Use quando o erro é **esperado** (chave não encontrada), não para calar a planilha.'},
 {dica:'Fórmula que você não consegue ler em voz alta está grande demais. Quebre em colunas auxiliares (podem ser ocultadas) ou leve o cálculo para o Power Query.'}
],
caso:{t:'A planilha com a fórmula de 400 caracteres',
 p:'Você herda uma planilha com uma única fórmula gigante: PROCVs aninhados dentro de SEs, tudo envolvido em SEERRO. O resultado está errado em algumas linhas e ninguém consegue dizer onde.'},
q:{
 pergunta:'Qual é o primeiro movimento?',
 ops:[
  {t:'Quebrar em colunas auxiliares, uma etapa por coluna, e conferir cada etapa até achar onde o valor diverge — o SEERRO provavelmente está escondendo a pista',
   ok:true,
   fb:'Exato, e a observação sobre o SEERRO é a chave: ele suprime justamente a mensagem que apontaria a causa. Ao decompor, cada coluna vira uma etapa inspecionável — é a mesma ideia de trocar subqueries aninhadas por CTEs nomeadas.'},
  {t:'Refazer a fórmula do zero com PROCX',
   fb:'PROCX é melhor, mas reescrever antes de entender faz você perder as regras implícitas que estão ali dentro — e algumas provavelmente estão corretas.'},
  {t:'Aplicar Avaliar Fórmula e seguir passo a passo',
   fb:'É uma ferramenta útil e vale usar. Mas em fórmula desse tamanho o avaliador percorre dezenas de passos por célula, e você precisaria repetir para cada linha divergente. Decompor em colunas resolve para a coluna inteira de uma vez.'},
  {t:'Remover o SEERRO e ver quais células dão erro',
   fb:'Bom instinto e é parte da solução — mas sozinho mostra só onde há erro explícito. Linhas com resultado errado **sem** erro continuariam invisíveis.'}
 ],
 reforco:'Fórmula longa é caixa-preta. Decomponha em etapas nomeadas (colunas auxiliares) ou mova a lógica para o Power Query, onde cada transformação é uma etapa visível.'
}});
