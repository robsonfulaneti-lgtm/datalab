/* ═══════════════════════════════════════════════════════════
   DataLab OS · persistência local (localStorage) — 100% offline
   ═══════════════════════════════════════════════════════════ */
(function(){
  const KEY = 'datalab.v1';

  const base = () => ({
    criadoEm: Date.now(),
    xp: 0,
    streak: 0,
    ultimoDia: null,
    diasAtivos: [],       // 'YYYY-MM-DD'
    atividade: {},        // 'YYYY-MM-DD' -> nº de questões respondidas
    q: {},                // qid -> {n, ok, err, ultimo, dominado, t}
    casos: {},            // casoId -> {feitoEm, acertos, total, melhor}
    licoes: {},           // licaoId -> {lidaEm, praticaOk, praticaTotal}
    labs: {},             // labId   -> {abertoEm, dicas, resolvidoEm, autoavaliacao}
    checks: {},           // checkpoint 'licaoId#i' -> true quando acertado
    estudo: {},           // unidadeId -> {vistoEm, acertou, tentativas}
    diags: {},            // diagId    -> {feitoEm, acertou}
    leituras: {},         // leituraId -> {feitoEm, acertou, tentativas}
    nivelAlvo: null,      // 'junior' | 'pleno' | 'senior'
    sessoes: [],          // [{ts, t, acertos, total, ms}] — últimas 60
    badges: [],
    melhorCombo: 0,
    tempoTotal: 0,        // ms de estudo acumulado
    semanaFeito: {}       // 'YYYY-MM-DD' -> [trilhaId,...]
  });

  let state = null;

  function load(){
    if (state) return state;
    try{
      const raw = localStorage.getItem(KEY);
      state = raw ? Object.assign(base(), JSON.parse(raw)) : base();
    }catch(e){ state = base(); }
    return state;
  }
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(state)); }
    catch(e){ console.warn('[store] falha ao salvar', e); }
  }
  const hoje = () => new Date().toISOString().slice(0,10);

  function marcarDia(){
    const d = hoje();
    state.atividade[d] = (state.atividade[d] || 0) + 1;
    if (state.ultimoDia === d) return;
    const ontem = new Date(Date.now()-864e5).toISOString().slice(0,10);
    state.streak = (state.ultimoDia === ontem) ? state.streak + 1 : 1;
    state.ultimoDia = d;
    if (!state.diasAtivos.includes(d)) state.diasAtivos.push(d);
  }

  const Store = {
    get state(){ return load(); },
    save, hoje,

    /* ── questões ── */
    registrar(qid, acertou, trilhaId, combo = 0){
      load(); marcarDia();
      const r = state.q[qid] || {n:0, ok:0, err:0, ultimo:0, dominado:false, t:trilhaId};
      r.n++; r.t = trilhaId; r.ultimo = Date.now();
      if (acertou){
        r.ok++;
        const bonus = Math.min(10, combo * 2);           // multiplicador de sequência
        state.xp += (r.dominado ? 4 : 10) + bonus;
      } else {
        r.err++; state.xp += 2;                          // XP mínimo por tentativa
      }
      r.dominado = r.ok >= 2 && r.ok >= r.err + 2;
      state.q[qid] = r;
      if (combo > state.melhorCombo) state.melhorCombo = combo;
      save();
      return r;
    },
    stat(qid){ return load().q[qid] || null; },

    /* ── sessões ── */
    registrarSessao(trilhaId, acertos, total, ms){
      load();
      state.sessoes.push({ts:Date.now(), t:trilhaId, acertos, total, ms});
      if (state.sessoes.length > 60) state.sessoes = state.sessoes.slice(-60);
      state.tempoTotal += ms || 0;
      save();
    },

    /* ── casos ── */
    registrarCaso(casoId, acertos, total, ms){
      load(); marcarDia();
      const ant = state.casos[casoId];
      state.casos[casoId] = {
        feitoEm: Date.now(), acertos, total,
        melhor: Math.max(acertos, ant ? (ant.melhor || 0) : 0)
      };
      state.xp += 25 + acertos * 5;
      state.tempoTotal += ms || 0;
      save();
    },
    casoFeito(id){ return !!load().casos[id]; },

    /* ── aulas ── */
    registrarLeitura(licaoId){
      load(); marcarDia();
      const r = state.licoes[licaoId] || {};
      if (!r.lidaEm){ r.lidaEm = Date.now(); state.xp += 15; }   // XP só na 1ª leitura
      state.licoes[licaoId] = r;
      save();
    },
    registrarPratica(licaoId, acertos, total){
      load();
      const r = state.licoes[licaoId] || {lidaEm: Date.now()};
      r.praticaOk = Math.max(acertos, r.praticaOk || 0);
      r.praticaTotal = total;
      state.licoes[licaoId] = r; save();
    },
    licaoLida(id){ return !!load().licoes[id]?.lidaEm; },
    licaoConcluida(id){
      const r = load().licoes[id];
      return !!(r && r.lidaEm && r.praticaTotal && r.praticaOk >= Math.ceil(r.praticaTotal*0.6));
    },

    /* ── checkpoints (perguntas dentro da aula) ── */
    registrarCheck(licaoId, indice, acertou){
      load();
      const k = licaoId + '#' + indice;
      if (acertou && !state.checks[k]){ state.checks[k] = true; state.xp += 5; save(); }
      return !!state.checks[k];
    },
    checkFeito(licaoId, indice){ return !!load().checks[licaoId + '#' + indice]; },

    /* ── laboratórios ── */
    abrirLab(labId){
      load(); marcarDia();
      const r = state.labs[labId] || {abertoEm: Date.now(), dicas: 0};
      state.labs[labId] = r; save();
      return r;
    },
    revelarDica(labId){
      load();
      const r = state.labs[labId] || {abertoEm: Date.now(), dicas: 0};
      r.dicas = (r.dicas || 0) + 1;
      state.labs[labId] = r; save();
      return r.dicas;
    },
    concluirLab(labId, autoavaliacao, ms){
      load(); marcarDia();
      const r = state.labs[labId] || {abertoEm: Date.now(), dicas: 0};
      const primeira = !r.resolvidoEm;
      r.resolvidoEm = Date.now();
      r.autoavaliacao = autoavaliacao;          // 'sozinho' | 'com-dica' | 'nao-consegui'
      state.labs[labId] = r;
      if (primeira){
        const pontos = {sozinho: 60, 'com-dica': 40, 'nao-consegui': 20};
        state.xp += pontos[autoavaliacao] || 20;
      }
      state.tempoTotal += ms || 0;
      save();
    },
    labFeito(id){ return !!load().labs[id]?.resolvidoEm; },

    /* ── estudo guiado ── */
    registrarEstudo(unidadeId, acertou){
      load(); marcarDia();
      const r = state.estudo[unidadeId] || {tentativas:0};
      r.tentativas++;
      r.vistoEm = Date.now();
      if (acertou && !r.acertou){ r.acertou = true; state.xp += 20; }
      state.estudo[unidadeId] = r; save();
    },
    estudoFeito(id){ return !!load().estudo[id]?.acertou; },
    estudoVisto(id){ return !!load().estudo[id]?.vistoEm; },

    /* ── diagnóstico ── */
    registrarDiag(diagId, acertou){
      load(); marcarDia();
      const r = state.diags[diagId] || {};
      if (!r.feitoEm) state.xp += acertou ? 30 : 12;
      r.feitoEm = Date.now(); r.acertou = acertou || r.acertou;
      state.diags[diagId] = r; save();
    },
    diagFeito(id){ return !!load().diags[id]?.feitoEm; },

    /* ── ler código ── */
    registrarLeitura2(id, acertou){
      load(); marcarDia();
      const r = state.leituras[id] || {tentativas:0};
      r.tentativas++; r.feitoEm = Date.now();
      if (acertou && !r.acertou){ r.acertou = true; state.xp += 15; }
      state.leituras[id] = r; save();
    },
    leituraFeita(id){ return !!load().leituras[id]?.acertou; },

    /* ── nível de carreira escolhido ── */
    definirNivelAlvo(n){ load(); state.nivelAlvo = n; save(); },
    labResolvidoSozinho(id){ return load().labs[id]?.autoavaliacao === 'sozinho'; },

    /* ── plano semanal ── */
    marcarPlano(dia, trilhaId){
      load();
      const arr = state.semanaFeito[dia] || [];
      if (!arr.includes(trilhaId)) arr.push(trilhaId);
      state.semanaFeito[dia] = arr; save();
    },
    planoFeito(dia, t){ return (load().semanaFeito[dia] || []).includes(t); },

    /* ── badges ── */
    concederBadge(id){
      load();
      if (state.badges.includes(id)) return false;
      state.badges.push(id); save(); return true;
    },
    temBadge(id){ return load().badges.includes(id); },

    /* ── utilidades ── */
    resetar(){ localStorage.removeItem(KEY); state = base(); save(); },
    exportar(){ return JSON.stringify(load(), null, 2); },
    importar(txt){ state = Object.assign(base(), JSON.parse(txt)); save(); }
  };

  window.Store = Store;
})();
