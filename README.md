# DataLab OS · Formação de Analista de Dados Sênior

PWA de **estudo guiado** — não é banco de questões. Você lê, vê o caso real, responde e recebe
correção que explica onde o raciocínio falhou.

**20 módulos · 104 unidades de estudo · 18 prompts prontos por área · 6 diagnósticos ·
15 exercícios de ler código · 3 níveis de carreira · 16 aulas · 8 laboratórios · 11 guias ·
146 exercícios · 13 casos.**

## Os 5 pilares

O eixo do estudo. A premissa: qualquer pessoa consegue pedir a solução para a IA — o que diferencia
é saber **se aquilo deve existir, onde deve rodar, quanto custa e o que quebra ao dobrar o volume**.

| Pilar | O que cobre |
|---|---|
| 🏛️ **Arquitetura** | Escolher qual problema ter · monolito x serviços · acoplamento · síncrono, assíncrono e filas · projetar para a falha · onde mora a regra de negócio · idempotência · observabilidade |
| ☁️ **Cloud e AWS** | Load balancer · escala horizontal x vertical · EC2, Lambda e containers · S3, RDS e Redshift · VPC e security group (por que o BI não conecta) · IAM e menor privilégio · cache · custo como decisão de engenharia |
| 🗄️ **Banco de Dados** | Índices de verdade · ler um plano de execução · ACID e isolamento · lock e deadlock · normalizar e quando quebrar · réplica, particionamento e sharding · pool de conexões · backup que ninguém testou |
| 🐍 **Python de produção** | Idempotência · memória e dtypes · tratar erro sem esconder · log em vez de print · credencial fora do código · armadilhas do pandas · consumir API sem derrubar nada · contrato de dados |
| 🧠 **Prompts para as áreas** | Anatomia do prompt de produção · ancoragem contra alucinação · formato verificável · decomposição · template entregável · o que nunca entra num prompt · como medir se funciona |

### Biblioteca de prompts por área

18 prompts prontos para sair da sua mão para a mesa do comercial, do financeiro, do RH, da operação,
da diretoria e da TI. Cada um traz: o problema que resolve, quem usa, o texto com **[VARIÁVEIS]**
marcadas, o roteiro de validação da resposta, os cuidados com dado pessoal e as variações úteis.

## As demais camadas de aprendizado

| Camada | O que faz |
|---|---|
| 🛠️ **Formação em Engenharia Técnica** | Texto → caso de uso real → pergunta de raciocínio. A correção diz **onde** seu raciocínio falhou e deixa você tentar de novo |
| 🎖️ **Carreira Jr/Pleno/Sênior** | O que cada nível faz, o que trava, o que faz avançar — e autoavaliação |
| 👁️ **Ler código** | "O que esta query retorna?" com execução passo a passo |
| 🔎 **Diagnóstico** | Sintoma real → "onde você investiga?" → avaliação do caminho + causa provável |
| 📖 **Aulas** | Passo a passo com código, com checkpoints de compreensão no meio |
| 🔬 **Laboratórios** | Você resolve primeiro; dicas uma a uma; gabarito comentado |
| 📑 **Guias** | Referência: sintaxe, checklists de segurança por tipo de sistema, status HTTP |
| 🧩 **Estudos de caso** | Decisões em sequência num cenário de empresa |

## Essenciais — as 40 perguntas

Quatro módulos com os tópicos que mais caem em entrevista e no dia a dia. Cada um tem explicação
com código, caso de uso e pergunta de raciocínio.

| Módulo | Tópicos |
|---|---|
| **SQL** | ordem de execução · WHERE/HAVING · ROW_NUMBER/RANK/DENSE_RANK · N-ésimo maior salário · UNION · JOINs · CTE · window functions · DELETE/TRUNCATE/DROP · duplicados |
| **Python** | lista/tupla/set/dict · lambda · `==` vs `is` · `*args`/`**kwargs` · cópia rasa vs profunda · geradores · `loc`/`iloc` · nulos no pandas · comprehension · iterável vs iterador |
| **Excel** | PROCV/PROCX/ÍNDICE+CORRESP · tabela dinâmica · Power Query · CONT.SE(S) · SOMASE(S) · formatação condicional · referências · duplicatas · dashboard · fórmulas do dia a dia |
| **Power BI** | medida vs coluna · DAX · star schema · Import vs DirectQuery · CALCULATE · contextos · RLS · dashboard vs relatório · performance · Power Query vs DAX |

## Os 10 módulos da formação em engenharia

1. **Sistemas e redes** — DNS, HTTP, status codes, cliente-servidor
2. **Arquitetura** — front/back/banco, REST, API key vs OAuth vs JWT
3. **Performance e escala** — load balancer, cache, rate limit, plano de execução
4. **AWS e cloud** — EC2 vs Lambda, S3, RDS, VPC e Security Group
5. **Segurança** — onde credenciais vazam, menor privilégio
6. **Versionamento** — de código e **de dados** (SCD, snapshot, reprocessamento)
7. **Como pensa um engenheiro de dados** — falha, contrato de dados, observabilidade, custo
8. **IA com critério** — revisar código gerado, agentes e seus riscos
9. **Saúde de banco e BI** — sinais de degradação silenciosa
10. **Diagnóstico** — 6 cenários de investigação

## Rodar e instalar localmente

Dê **duplo clique em `Abrir DataLab.cmd`**. Ele sobe o servidor e abre o navegador.

Para instalar como app: no Chrome, menu ⋮ → **Instalar aplicativo**. O `localhost` conta como
contexto seguro, então a instalação funciona sem deploy. Depois de instalado, o service worker
serve tudo do cache — funciona mesmo com o servidor desligado.

Quando o deploy no Netlify for liberado, publique a pasta `publicar/` e use
**Perfil → Exportar progresso** aqui e **Importar progresso** lá para levar seu histórico.

Funciona 100% offline depois de instalado no celular. Não precisa de PC ligado, servidor ou internet
para usar — só para a instalação inicial.

## Interface

Tema deep-space com vidro, neon e movimento — construído sem nenhuma biblioteca externa:

- **Boot sequence** com log em máquina de escrever (toque pula, trava de segurança em 2,6s)
- **Fundo vivo**: rede de partículas em canvas que reage ao toque, aurora em gradiente e grade em perspectiva
- **Gráficos SVG próprios**: dial de progresso com traço animado, radar das 9 competências, heatmap de 13 semanas e sparkline de precisão por sessão
- **Sistema de ranks**: Trainee → Analista Jr → Pleno → Sênior → Especialista → Staff/Arquiteto → Principal
- **Combo multiplicador**: acertos consecutivos rendem XP extra e disparam confete a partir de x5
- **Command palette** (`Ctrl/⌘+K`): busca trilhas, casos e módulos por assunto — digite `dax`, `lod`, `iam` ou `window` e caia direto no treino
- **Atalhos de teclado**: `1`–`6` escolhe a alternativa, `Enter` confirma e avança, `Esc` volta
- **Háptico** em cada resposta (padrões distintos para acerto, erro e conquista)
- **Modal de conquista** com confete ao desbloquear badge

Tudo respeita `prefers-reduced-motion` e pausa quando o app sai de foco, para não gastar bateria.

---

## Trilhas

| Trilha | Aulas | Exercícios | Casos |
|---|---|---|---|
| ☁️ Salesforce (Flows, permissões, modelagem, regras, governança) | 2 | 22 | 2 |
| 📊 Power BI (modelagem, DAX, time intelligence, Power Query, performance) | 3 | 21 | 2 |
| 📈 Tableau (dashboards, LOD, parâmetros, live vs extract, performance) | 2 | 15 | 1 |
| 🗄️ SQL (joins, window functions, CTEs, otimização, troubleshooting) | 2 | 17 | 2 |
| 🐍 Python (pandas, automação, visualização, APIs, scripts reutilizáveis) | 2 | 15 | 1 |
| ☁ AWS/Cloud (S3, Athena, Glue, Redshift, IAM, BI na nuvem) | 1 | 13 | 1 |
| 🔀 Git (branches, conflitos, commits, PR e code review) | 2 | 15 | 1 |
| 🧱 Fundamentos de Dados (dimensional, SCD, qualidade, governança, linhagem) | 1 | 15 | 1 |
| 🤖 Integração com IA (prompt, automação, documentação, revisão de outputs) | 1 | 13 | 2 |

### As 16 aulas

Cada aula tem título, passo a passo numerado, blocos de código/fórmula, tabelas comparativas,
caixas de *dica / atenção / erro comum*, um resumo "para levar" e a prática vinculada no final
(conclui com 60% de acerto).

| Trilha | Aula |
|---|---|
| SQL | Pegar o registro mais recente de cada cliente · Descobrir por que o número não bate |
| Power BI | Escrever sua primeira medida DAX · CALCULATE: o comando que mais confunde · Montar a tabela Calendário do zero |
| Salesforce | Escrever uma Validation Rule do zero · Construir um Record-Triggered Flow sem quebrar a org |
| Tableau | LOD expressions na prática · Medida dinâmica com parâmetro |
| Python | Limpar um CSV bagunçado com pandas · Transformar seu script em algo reutilizável |
| Git | Do zero ao Pull Request · Resolver um conflito de merge sem pânico |
| AWS | Consultar arquivos do S3 com SQL no Athena |
| Fundamentos | Modelar um esquema estrela do zero |
| IA | Escrever um prompt de análise que funciona |

Para acrescentar aulas, copie um objeto em [js/content/licoes.js](js/content/licoes.js) — o formato
está documentado no topo de [js/content/index.js](js/content/index.js).

Cada exercício tem nível (iniciante / intermediário / avançado), explicação da resposta e um
bloco **"erro comum"** — o engano típico que a questão está treinando você a evitar.

---

## Como usar

- **Home** — os 5 pilares em destaque, rank e XP, foco do dia, radar de competências.
- **Pilares** — os cinco eixos com progresso por unidade; abaixo, as demais trilhas como base de apoio.
- **Prompts** — biblioteca por setor, com filtro, cópia para a área de transferência e roteiro de validação.
- **Semana** — plano de rotação entre áreas: um bloco de foco (8 questões) e um de revisão (5) por dia.
- **Erros** — tudo que você errou e ainda não dominou, com a explicação. Sai da lista após 2 acertos consecutivos.
- **Perfil** — telemetria completa: precisão, ritmo (s/questão), tempo total, heatmap de atividade, sparkline de precisão, 36 badges e exportar/importar progresso.

Tipos de exercício: múltipla escolha, múltipla seleção e ordenação de passos.
O motor prioriza, nesta ordem: o que você errou → o que nunca viu → o que viu mas não dominou →
reforço espaçado do que já domina (após 3 dias).

---

## Instalar no celular

O app precisa estar acessível por **HTTPS** (ou localhost) para o navegador oferecer a instalação.
Escolha uma das opções abaixo — todas gratuitas e sem PC ligado depois.

### Opção 1 · Netlify Drop (mais rápida, ~2 minutos)

1. Compacte a pasta do projeto em um `.zip` (todos os arquivos, com `index.html` na raiz).
2. No celular ou no PC, acesse `app.netlify.com/drop`.
3. Arraste o `.zip`. Você recebe uma URL `https://algo.netlify.app`.
4. Abra a URL no celular → menu do navegador → **Instalar app** / **Adicionar à tela inicial**.

### Opção 2 · GitHub Pages

1. Crie um repositório e envie os arquivos (o `index.html` precisa ficar na raiz).
2. Settings → Pages → Source: `main` / `root` → Save.
3. Acesse `https://SEU-USUARIO.github.io/SEU-REPO/` no celular e instale.

### Opção 3 · Teste local antes de publicar

```bash
npx http-server -p 5599 -c-1
```

Abra `http://localhost:5599` no navegador do PC.

### Instalação por sistema

- **Android (Chrome/Edge)** — banner automático ou menu ⋮ → *Instalar aplicativo*. Também há o botão ⤓ na barra superior do app.
- **iPhone (Safari)** — botão Compartilhar → *Adicionar à Tela de Início*. No iOS a instalação só funciona pelo Safari.

Depois de instalado, o app abre em tela cheia, sem barra de navegador, e funciona sem internet.

---

## Progresso e dados

Todo o progresso fica em `localStorage`, **apenas no aparelho**. Nada é enviado para servidor algum.

- Trocar de celular: **Perfil → Exportar progresso** gera um `.json`; no novo aparelho, **Importar progresso**.
- Limpar os dados do site no navegador apaga o progresso — exporte antes.

## Atualizar o conteúdo

Todo o conteúdo está em `js/content/<trilha>.js`, em português e sem build step. Para acrescentar
exercícios, copie um objeto de questão existente e ajuste. O formato está documentado no topo de
`js/content/index.js`.

Ao publicar uma nova versão, incremente `CACHE` em `sw.js` (`datalab-v1` → `datalab-v2`) para forçar
a atualização do cache nos aparelhos já instalados.

## Estrutura

```
index.html               shell do app
manifest.webmanifest     metadados de instalação (PWA)
sw.js                    service worker (offline + atualização automática)
css/app.css              design system (deep-space, glass, neon)
js/fx.js                 motor de efeitos: partículas, confete, contadores, ripple, háptico
js/charts.js             gráficos SVG: dial, radar, heatmap, sparkline
js/store.js              persistência em localStorage
js/engine.js             seleção adaptativa, progresso, ranks, badges, plano semanal
js/app.js                rotas, telas, command palette e motores de quiz/caso
js/content/pilar-*.js    os 5 pilares (arquitetura, cloud, banco, python, prompts)
js/content/prompts-areas.js  biblioteca de prompts por setor
js/content/*.js          demais trilhas e camadas (aulas, labs, guias, diagnósticos)
build.js                 gera docs/ — build plano, tudo embutido num index.html
gera-artifact.js         gera docs/artifact.html para publicar como Artifact
icons/                   ícones do app
```

Publicado em [estudos-analise-dados.netlify.app](https://estudos-analise-dados.netlify.app) e em
[robsonfulaneti-lgtm.github.io/datalab](https://robsonfulaneti-lgtm.github.io/datalab/).

Ao publicar uma versão nova, o app detecta o service worker atualizado e recarrega sozinho uma única
vez — sem misturar HTML novo com JavaScript em cache.
