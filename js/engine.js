/* ═══════════════════════════════════════════════════════════
   DataLab OS · motor de estudo
   Seleção adaptativa, progresso, ranks, badges, plano semanal.
   ═══════════════════════════════════════════════════════════ */
(function(){

  const embaralhar = arr => {
    const a = arr.slice();
    for (let i=a.length-1;i>0;i--){ const j = (Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  };

  /* ─────────── progresso ─────────── */
  function progresso(trilha){
    const S = Store.state, qs = trilha.questoes;
    let dominadas = 0, vistas = 0, acertos = 0, tentativas = 0;
    qs.forEach(q=>{
      const r = S.q[q.id]; if (!r) return;
      vistas++; acertos += r.ok; tentativas += r.n;
      if (r.dominado) dominadas++;
    });
    const casosFeitos  = trilha.casos.filter(c => S.casos[c.id]).length;
    const aulasLidas   = trilha.licoes.filter(l => Store.licaoLida(l.id)).length;
    const labs         = LAB.daTrilha(trilha.id);
    const labsFeitos   = labs.filter(l => Store.labFeito(l.id)).length;
    /* unidades de estudo guiado (texto → caso → pergunta) */
    const unidades     = MODULO.daTrilha(trilha.id).flatMap(m => m.unidades);
    const unidadesOk   = unidades.filter(u => Store.estudoFeito(u.id)).length;
    /* pesos: questão = 1, aula = 2, unidade = 2, laboratório = 3, caso = 3 */
    const totalPontos = qs.length + trilha.licoes.length*2 + unidades.length*2
                      + labs.length*3 + trilha.casos.length*3;
    const feitos = dominadas + aulasLidas*2 + unidadesOk*2
                 + labsFeitos*3 + casosFeitos*3;
    return {
      pct: totalPontos ? Math.round(feitos/totalPontos*100) : 0,
      dominadas, vistas, total: qs.length,
      casosFeitos, totalCasos: trilha.casos.length,
      aulasLidas, totalAulas: trilha.licoes.length,
      labsFeitos, totalLabs: labs.length,
      unidadesOk, totalUnidades: unidades.length,
      precisao: tentativas ? Math.round(acertos/tentativas*100) : null
    };
  }
  const progressoGeral = () =>
    TRILHAS.length ? Math.round(TRILHAS.reduce((s,t)=>s+progresso(t).pct,0)/TRILHAS.length) : 0;

  function progressoModulo(trilha, modId){
    const qs = trilha.questoes.filter(q=>q.mod===modId);
    const dom = qs.filter(q=>{const r=Store.stat(q.id);return r&&r.dominado;}).length;
    return {dom, total:qs.length, pct: qs.length ? Math.round(dom/qs.length*100) : 0};
  }

  /* ─────────── ranks ─────────── */
  const RANKS = [
    {xp:0,    nome:'Trainee',        em:'◇'},
    {xp:300,  nome:'Analista Jr',    em:'◈'},
    {xp:800,  nome:'Analista Pleno', em:'◆'},
    {xp:1600, nome:'Analista Sênior',em:'⬢'},
    {xp:3000, nome:'Especialista',   em:'⬡'},
    {xp:5000, nome:'Staff / Arquiteto', em:'✦'},
    {xp:8000, nome:'Principal',      em:'★'}
  ];
  function rank(xp = Store.state.xp){
    let i = 0;
    for (let k=0;k<RANKS.length;k++) if (xp >= RANKS[k].xp) i = k;
    const atual = RANKS[i], prox = RANKS[i+1] || null;
    const base = atual.xp, teto = prox ? prox.xp : atual.xp;
    return {
      i, nome: atual.nome, em: atual.em, prox: prox ? prox.nome : null,
      pct: prox ? Math.round((xp-base)/(teto-base)*100) : 100,
      falta: prox ? teto - xp : 0
    };
  }

  /* ─────────── seleção adaptativa ─────────── */
  function selecionar(trilha, {nivel=0, n=8, modulo=null} = {}){
    const S = Store.state;
    let pool = trilha.questoes;
    if (nivel)  pool = pool.filter(q=>q.nivel===nivel);
    if (modulo) pool = pool.filter(q=>q.mod===modulo);
    if (!pool.length) pool = trilha.questoes;

    const agora = Date.now(), TRES = 3*864e5;
    const b = {erradas:[], novas:[], fracas:[], reforco:[]};
    pool.forEach(q=>{
      const r = S.q[q.id];
      if (!r) b.novas.push(q);
      else if (r.err > r.ok) b.erradas.push(q);
      else if (!r.dominado) b.fracas.push(q);
      else if (agora - r.ultimo > TRES) b.reforco.push(q);
    });
    const ordem = [...embaralhar(b.erradas), ...embaralhar(b.novas),
                   ...embaralhar(b.fracas),  ...embaralhar(b.reforco)];
    const sel = ordem.slice(0, n);
    if (sel.length < n){
      const resto = embaralhar(pool.filter(q=>!sel.includes(q)));
      sel.push(...resto.slice(0, n - sel.length));
    }
    return sel;
  }

  function quizMisto(n=10, nivel=0){
    const todas = [];
    TRILHAS.forEach(t => selecionar(t,{nivel,n:3}).forEach(q=>todas.push(q)));
    return embaralhar(todas).slice(0, n);
  }

  /* ─────────── erros ─────────── */
  function errosDoUsuario(){
    const S = Store.state, lista = [];
    Object.keys(S.q).forEach(qid=>{
      const r = S.q[qid];
      if (r.err > 0 && !r.dominado){
        const f = TRILHA.questao(qid);
        if (f) lista.push({...f, r});
      }
    });
    return lista.sort((a,b)=>(b.r.err-b.r.ok)-(a.r.err-a.r.ok));
  }

  /* ─────────── estatísticas ─────────── */
  function estatisticas(){
    const S = Store.state;
    let ok=0, n=0;
    Object.values(S.q).forEach(r=>{ ok+=r.ok; n+=r.n; });
    const serie = S.sessoes.slice(-14).map(s=>Math.round(s.acertos/s.total*100));
    const ritmo = S.sessoes.length
      ? Math.round(S.sessoes.reduce((a,s)=>a+(s.ms||0)/(s.total||1),0)/S.sessoes.length/1000)
      : 0;
    return {
      precisao: n ? Math.round(ok/n*100) : 0,
      tentativas: n,
      serie,
      ritmo,                                   // segundos por questão
      minutos: Math.round(S.tempoTotal/60000),
      dominadas: Object.values(S.q).filter(r=>r.dominado).length,
      totalQuestoes: TRILHA.totalQuestoes()
    };
  }

  const radarData = () => TRILHAS.map(t => ({
    rot: t.nome.split(' ')[0].slice(0,9), v: progresso(t).pct, id: t.id
  }));

  /* ─────────── aulas ─────────── */
  const todasAsAulas = () =>
    TRILHAS.flatMap(t => t.licoes.map(l => ({...l, t})));

  const aulasConcluidas = () =>
    todasAsAulas().filter(l => Store.licaoConcluida(l.id)).length;

  /* próxima aula sugerida: a primeira não lida da trilha mais fraca */
  function proximaAula(){
    const naoLidas = todasAsAulas().filter(l => !Store.licaoLida(l.id));
    if (!naoLidas.length) return null;
    naoLidas.sort((a,b) => progresso(a.t).pct - progresso(b.t).pct || a.nivel - b.nivel);
    return naoLidas[0];
  }

  /* ─────────── laboratórios ─────────── */
  const labsConcluidos = () => LABS.filter(l => Store.labFeito(l.id)).length;
  const labsSozinho    = () => LABS.filter(l => Store.labResolvidoSozinho(l.id)).length;

  /* próximo laboratório: o de menor nível ainda não feito, na trilha mais fraca */
  function proximoLab(){
    const abertos = LABS.filter(l => !Store.labFeito(l.id));
    if (!abertos.length) return null;
    abertos.sort((a,b)=>{
      const pa = progresso(TRILHA.get(a.trilha)).pct, pb = progresso(TRILHA.get(b.trilha)).pct;
      return pa - pb || a.nivel - b.nivel;
    });
    return abertos[0];
  }

  /* questões da prática de uma aula, na ordem declarada */
  const questoesDaAula = licao =>
    (licao.pratica || []).map(id => TRILHA.questao(id)?.q).filter(Boolean);

  /* trilha mais fraca com conteúdo ainda não dominado */
  function pontoFraco(){
    const cand = TRILHAS.map(t=>({t, p:progresso(t)})).filter(x=>x.p.pct < 100);
    if (!cand.length) return null;
    cand.sort((a,b)=>a.p.pct-b.p.pct);
    return cand[0].t;
  }

  /* ─────────── badges ─────────── */
  const BADGES = [];
  TRILHAS.forEach(t=>{
    BADGES.push(
      {id:t.id+'-b', trilha:t.id, icone:'🥉', nome:t.nome+' · Bronze', desc:'25% da trilha dominada', tipo:'pct', alvo:25},
      {id:t.id+'-p', trilha:t.id, icone:'🥈', nome:t.nome+' · Prata',  desc:'60% + 1 estudo de caso',  tipo:'pct', alvo:60},
      {id:t.id+'-o', trilha:t.id, icone:'🥇', nome:t.nome+' · Ouro',   desc:'90% da trilha dominada',  tipo:'pct', alvo:90}
    );
  });
  BADGES.push(
    {id:'streak-7',   icone:'🔥', nome:'Constância 7',    desc:'7 dias seguidos', tipo:'streak', alvo:7},
    {id:'streak-30',  icone:'⚡', nome:'Constância 30',   desc:'30 dias seguidos', tipo:'streak', alvo:30},
    {id:'combo-10',   icone:'🎯', nome:'Combo x10',       desc:'10 acertos seguidos', tipo:'combo', alvo:10},
    {id:'combo-20',   icone:'💥', nome:'Combo x20',       desc:'20 acertos seguidos', tipo:'combo', alvo:20},
    {id:'aula-1',     icone:'📖', nome:'Primeira aula',   desc:'Conclua uma aula com a prática', tipo:'aulas', alvo:1},
    {id:'aula-5',     icone:'📚', nome:'Estudioso',       desc:'5 aulas concluídas', tipo:'aulas', alvo:5},
    {id:'aula-todas', icone:'🎓', nome:'Formado',         desc:'Todas as aulas concluídas', tipo:'aulas', alvo:TRILHA.totalLicoes()},
    {id:'lab-1',      icone:'🔬', nome:'Mão na massa',    desc:'Conclua um laboratório', tipo:'labs', alvo:1},
    {id:'lab-5',       icone:'⚗️', nome:'Praticante',      desc:'5 laboratórios concluídos', tipo:'labs', alvo:5},
    {id:'lab-sozinho', icone:'🧠', nome:'Sem colar',       desc:'3 laboratórios resolvidos sem dica', tipo:'labs-solo', alvo:3},
    {id:'casos-5',    icone:'🧩', nome:'Consultor',       desc:'5 estudos de caso', tipo:'casos', alvo:5},
    {id:'casos-todos',icone:'🏛️', nome:'Arquiteto',       desc:'Todos os estudos de caso', tipo:'casos', alvo:TRILHA.totalCasos()},
    {id:'xp-1000',    icone:'💎', nome:'1.000 XP',        desc:'Acumule 1.000 XP', tipo:'xp', alvo:1000},
    {id:'xp-5000',    icone:'👑', nome:'5.000 XP',        desc:'Acumule 5.000 XP', tipo:'xp', alvo:5000},
    {id:'full-stack', icone:'🛸', nome:'Full Stack Dados',desc:'Todas as trilhas acima de 50%', tipo:'todas', alvo:50}
  );

  function avaliarBadges(){
    const S = Store.state, novas = [];
    BADGES.forEach(b=>{
      if (Store.temBadge(b.id)) return;
      let ok = false;
      if (b.tipo === 'pct'){
        const t = TRILHA.get(b.trilha); if (!t) return;
        const p = progresso(t);
        ok = p.pct >= b.alvo && (b.id.endsWith('-p') ? p.casosFeitos >= 1 : true);
      }
      else if (b.tipo==='streak') ok = S.streak >= b.alvo;
      else if (b.tipo==='combo')  ok = S.melhorCombo >= b.alvo;
      else if (b.tipo==='casos')  ok = Object.keys(S.casos).length >= b.alvo;
      else if (b.tipo==='aulas')  ok = b.alvo > 0 && aulasConcluidas() >= b.alvo;
      else if (b.tipo==='labs')   ok = labsConcluidos() >= b.alvo;
      else if (b.tipo==='labs-solo') ok = labsSozinho() >= b.alvo;
      else if (b.tipo==='xp')     ok = S.xp >= b.alvo;
      else if (b.tipo==='todas')  ok = TRILHAS.every(t=>progresso(t).pct >= b.alvo);
      if (ok && Store.concederBadge(b.id)) novas.push(b);
    });
    return novas;
  }

  /* ─────────── plano semanal ─────────── */
  const DIAS = ['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
  const ROTACAO = [
    ['sql','powerbi'], ['salesforce','ia'], ['python','git'], ['powerbi','fundamentos'],
    ['tableau','sql'], ['aws','python'], ['fundamentos','salesforce']
  ];
  const TEMAS = [
    'Base analítica: consulta + modelo',
    'Plataforma CRM + copiloto de IA',
    'Automação e versionamento',
    'DAX e modelagem dimensional',
    'Visualização e desempenho',
    'Nuvem e pipelines',
    'Consolidação e revisão de erros'
  ];

  function segundaDaSemana(d = new Date()){
    const dt = new Date(d);
    dt.setDate(dt.getDate() - ((dt.getDay()+6)%7));
    dt.setHours(0,0,0,0);
    return dt;
  }
  function planoSemanal(){
    const seg = segundaDaSemana();
    return DIAS.map((nome,i)=>{
      const data = new Date(seg.getTime()+i*864e5);
      const iso = data.toISOString().slice(0,10);
      const [foco, rev] = ROTACAO[i];
      return {
        dia:nome, iso, data, hoje: iso === Store.hoje(),
        foco: TRILHA.get(foco), revisao: TRILHA.get(rev), tema: TEMAS[i],
        feitoFoco: Store.planoFeito(iso, foco),
        feitoRev:  Store.planoFeito(iso, rev)
      };
    });
  }

  window.Engine = {
    embaralhar, progresso, progressoGeral, progressoModulo,
    rank, RANKS, selecionar, quizMisto, errosDoUsuario,
    estatisticas, radarData, pontoFraco,
    todasAsAulas, aulasConcluidas, proximaAula, questoesDaAula,
    labsConcluidos, labsSozinho, proximoLab,
    BADGES, avaliarBadges, planoSemanal, DIAS
  };
})();
