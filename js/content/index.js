/* ============================================================
   DataLab · Registro de conteúdo
   Cada arquivo de trilha chama TRILHA.add({...}).

   Formato de uma trilha:
   {
     id, nome, icone, cor, resumo,
     modulos: [{id, nome, desc}],
     questoes:[{
        id, mod, nivel: 1|2|3,
        tipo: 'mc' (uma correta) | 'multi' (várias) | 'ordem' (sequenciar),
        q, ops:[], ok: idx | [idx,...] | (ordem: ops já na ordem correta),
        exp, erro
     }],
     casos: [{
        id, nivel, titulo, empresa, cenario,
        dados:[linhas de contexto],
        etapas:[{q, tipo, ops, ok, exp}],
        entregavel, checklist:[]
     }]
   }
   ============================================================ */
window.TRILHAS = [];
window.TRILHA = {
  add(t){
    t.questoes = t.questoes || [];
    t.casos = t.casos || [];
    t.modulos = t.modulos || [];
    t.licoes = t.licoes || [];
    window.TRILHAS.push(t);
  },

  /* Aulas — conteúdo didático passo a passo, com prática no final.
     Ficam em js/content/licoes.js para não misturar com o banco de questões.
     Formato:
     {
       id, trilha, mod, nivel, titulo, resumo, min (tempo de leitura),
       secoes: [
         {t:'Título', p:'parágrafo'},                    // texto
         {t:'Título', passos:['passo 1','passo 2']},     // lista numerada
         {t:'Título', codigo:'...', nota:'...'},         // bloco de código
         {dica:'...'} | {atencao:'...'} | {erro:'...'},  // destaques
         {t:'Título', tabela:{cab:[], linhas:[[]]}}      // tabela
       ],
       leve: ['ponto-chave 1','ponto-chave 2'],          // resumo final
       pratica: ['id-questao','id-questao']              // questões desta aula
     } */
  addLicao(trilhaId, licao){
    const t = this.get(trilhaId);
    if (!t){ console.warn('[licoes] trilha inexistente:', trilhaId); return; }
    licao.trilha = trilhaId;
    t.licoes.push(licao);
  },
  licao(trilhaId, licaoId){
    const t = this.get(trilhaId);
    return t ? t.licoes.find(l => l.id === licaoId) : null;
  },
  totalLicoes(){ return window.TRILHAS.reduce((s,t)=>s+t.licoes.length,0); },

  get(id){ return window.TRILHAS.find(t => t.id === id); },
  questao(qid){
    for (const t of window.TRILHAS){
      const q = t.questoes.find(x => x.id === qid);
      if (q) return { q, trilha:t };
    }
    return null;
  },
  totalQuestoes(){ return window.TRILHAS.reduce((s,t)=>s+t.questoes.length,0); },
  totalCasos(){ return window.TRILHAS.reduce((s,t)=>s+t.casos.length,0); }
};

/* Rótulos de nível usados em toda a interface */
window.NIVEIS = {
  1:{nome:'Iniciante',    cls:'n1'},
  2:{nome:'Intermediário',cls:'n2'},
  3:{nome:'Avançado',     cls:'n3'}
};

/* ═══════════════════════════════════════════════════════════
   CHECKPOINTS — perguntas de compreensão DENTRO da aula.
   Aparecem entre as seções, com resposta imediata e sem sair
   da leitura. Ficam separados para não inchar licoes.js.
   CHECK.add('sql-l1', [{apos: 3, q, ops, ok, exp}])
   'apos' = índice da seção após a qual o checkpoint aparece.
   ═══════════════════════════════════════════════════════════ */
window.CHECKPOINTS = {};
window.CHECK = {
  add(licaoId, lista){ window.CHECKPOINTS[licaoId] = lista; },
  de(licaoId){ return window.CHECKPOINTS[licaoId] || []; },
  total(){ return Object.values(window.CHECKPOINTS).reduce((s,l)=>s+l.length,0); }
};

/* ═══════════════════════════════════════════════════════════
   LABORATÓRIOS — prática guiada de mão na massa.
   Você recebe o contexto e os dados, tenta resolver sozinho,
   pode abrir dicas em ordem e só então ver o gabarito comentado.
   {
     id, trilha, nivel, min, titulo, contexto,
     dados: [{nome, colunas}] | texto,
     tarefa, criterios: [],
     dicas: [],                 reveladas uma a uma
     gabarito, comentario,
     armadilhas: []
   }
   ═══════════════════════════════════════════════════════════ */
window.LABS = [];
window.LAB = {
  add(trilhaId, lab){ lab.trilha = trilhaId; window.LABS.push(lab); },
  daTrilha(id){ return window.LABS.filter(l => l.trilha === id); },
  get(id){ return window.LABS.find(l => l.id === id); },
  total(){ return window.LABS.length; }
};

/* ═══════════════════════════════════════════════════════════
   GUIAS RÁPIDOS — referência de consulta por trilha.
   Usa o mesmo formato de seções das aulas.
   ═══════════════════════════════════════════════════════════ */
window.GUIAS = [];
window.GUIA = {
  add(trilhaId, guia){
    guia.trilha = trilhaId;
    guia.id = guia.id || trilhaId;          // trilhas com um guia só usam o id da trilha
    window.GUIAS.push(guia);
  },
  daTrilha(id){ return window.GUIAS.filter(g => g.trilha === id); },
  get(id){ return window.GUIAS.find(g => g.id === id); },
  total(){ return window.GUIAS.length; }
};

/* ═══════════════════════════════════════════════════════════
   ESTUDO GUIADO — o formato de ensino de verdade.
   Cada unidade segue: TEXTO -> CASO DE USO -> PERGUNTA.
   O app aguarda a resposta e devolve um retorno ESPECÍFICO
   para a alternativa escolhida, dizendo onde o raciocínio
   falhou — nunca só "errado, a certa é X".

   MODULO.add('engenharia', {id, num, nome, resumo, consolidado:[]})
   ESTUDO.add('eng-m1', {
     id, ordem, titulo,
     texto: ['parágrafo', ...],
     caso:  {t:'título do cenário', p:'descrição'},
     q: {
       pergunta,
       ops: [{t:'alternativa', ok:true|false, fb:'retorno específico'}],
       reforco: 'por que a resposta certa é a certa'
     }
   })
   ═══════════════════════════════════════════════════════════ */
window.MODULOS = [];
window.MODULO = {
  add(trilhaId, m){ m.trilha = trilhaId; m.unidades = []; window.MODULOS.push(m); },
  get(id){ return window.MODULOS.find(m => m.id === id); },
  daTrilha(id){ return window.MODULOS.filter(m => m.trilha === id); },
  total(){ return window.MODULOS.length; }
};
window.ESTUDO = {
  add(moduloId, u){
    const m = window.MODULO.get(moduloId);
    if (!m){ console.warn('[estudo] módulo inexistente:', moduloId); return; }
    u.modulo = moduloId;
    m.unidades.push(u);
  },
  unidade(id){
    for (const m of window.MODULOS){
      const u = m.unidades.find(x => x.id === id);
      if (u) return {u, m};
    }
    return null;
  },
  total(){ return window.MODULOS.reduce((s,m)=>s+m.unidades.length,0); }
};

/* ═══════════════════════════════════════════════════════════
   DIAGNÓSTICO — treino de investigação (Módulo 10).
   Sintoma -> onde você investigaria -> avaliação do raciocínio.
   ═══════════════════════════════════════════════════════════ */
window.DIAGS = [];
window.DIAG = {
  add(d){ window.DIAGS.push(d); },
  get(id){ return window.DIAGS.find(d => d.id === id); },
  total(){ return window.DIAGS.length; }
};

/* ═══════════════════════════════════════════════════════════
   NÍVEIS DE CARREIRA — o que Júnior, Pleno e Sênior fazem.
   ═══════════════════════════════════════════════════════════ */
window.NIVEIS_CARREIRA = [];
window.NIVEL = {
  add(n){ window.NIVEIS_CARREIRA.push(n); },
  get(id){ return window.NIVEIS_CARREIRA.find(n => n.id === id); }
};

/* ═══════════════════════════════════════════════════════════
   LER CÓDIGO — "o que este trecho retorna?"
   Treina a habilidade de executar código mentalmente antes de
   rodar. O retorno explica a execução linha a linha.
   {
     id, ling: 'sql'|'dax'|'git'|'python'|'salesforce'|'tableau',
     nivel, titulo, contexto (dados de entrada), codigo,
     pergunta, ops:[{t, ok, fb}], execucao:[passos], licao
   }
   ═══════════════════════════════════════════════════════════ */
window.LEITURAS = [];
window.LEITURA = {
  add(l){ window.LEITURAS.push(l); },
  get(id){ return window.LEITURAS.find(l => l.id === id); },
  daLing(ling){ return window.LEITURAS.filter(l => l.ling === ling); },
  linguagens(){ return [...new Set(window.LEITURAS.map(l => l.ling))]; },
  total(){ return window.LEITURAS.length; }
};

/* ═══════════════════════════════════════════════════════════
   BIBLIOTECA DE PROMPTS POR ÁREA
   Prompts prontos para entregar às áreas de negócio usarem.
   Não é exercício: é material que sai da sua mão para a mesa
   do comercial, do financeiro, do RH.
   {
     id, setor, titulo, problema, quemUsa,
     prompt   — texto completo, com [VARIÁVEIS] para preencher
     validar  — como conferir o que a IA devolveu
     cuidados — o que não pode entrar nesse prompt
     variacoes— adaptações úteis
   }
   ═══════════════════════════════════════════════════════════ */
window.PROMPTS = [];
window.SETORES = [
  {id:'comercial',  nome:'Comercial',   em:'📈', cor:'#00e5ff'},
  {id:'financeiro', nome:'Financeiro',  em:'💰', cor:'#00ffa3'},
  {id:'rh',         nome:'RH',          em:'👥', cor:'#8b5cf6'},
  {id:'operacao',   nome:'Operação',    em:'⚙️', cor:'#ffc857'},
  {id:'diretoria',  nome:'Diretoria',   em:'🎯', cor:'#ff5cf0'},
  {id:'ti',         nome:'TI e Dados',  em:'🛠️', cor:'#ff5470'}
];
window.PROMPT = {
  add(p){ window.PROMPTS.push(p); },
  get(id){ return window.PROMPTS.find(p => p.id === id); },
  doSetor(s){ return window.PROMPTS.filter(p => p.setor === s); },
  total(){ return window.PROMPTS.length; }
};

/* Marca quais trilhas são os pilares atuais do estudo.
   O resto continua no repositório, fora da navegação principal. */
window.PILARES = ['arquitetura','cloud','banco','python','prompts'];
window.ehPilar = id => window.PILARES.includes(id);
