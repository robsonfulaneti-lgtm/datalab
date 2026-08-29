/* ═══════════════════════════════════════════════════════════
   DataLab OS · gráficos SVG (sem bibliotecas externas)
   Dial de progresso, radar de competências, heatmap, sparkline.
   ═══════════════════════════════════════════════════════════ */
(function(){
  let uid = 0;
  const nid = p => `${p}${++uid}`;

  /* ─────────── dial circular animado ─────────── */
  function dial(pct, {tam=118, rotulo='domínio', esp=9} = {}){
    const r = (tam - esp) / 2 - 2;
    const c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    const g = nid('gA');
    return `<div class="dial" style="width:${tam}px;height:${tam}px">
      <svg width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}">
        <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#00e5ff"/><stop offset="55%" stop-color="#8b5cf6"/>
          <stop offset="100%" stop-color="#ff5cf0"/></linearGradient></defs>
        <circle class="trk" cx="${tam/2}" cy="${tam/2}" r="${r}" fill="none" stroke-width="${esp}"/>
        <circle class="val" cx="${tam/2}" cy="${tam/2}" r="${r}" fill="none" stroke-width="${esp}"
          stroke="url(#${g})" stroke-dasharray="${c}" stroke-dashoffset="${c}"
          data-off="${off}"/>
      </svg>
      <div class="cen"><b data-count="${pct}">0</b><small>${rotulo}</small></div>
    </div>`;
  }

  /* dispara as animações dos dials presentes no DOM */
  function animarDials(raiz, agendar){
    const quando = agendar || (fn => requestAnimationFrame(fn));
    quando(()=>{
      raiz.querySelectorAll('.dial .val').forEach(el => el.style.strokeDashoffset = el.dataset.off);
    });
    raiz.querySelectorAll('[data-count]').forEach(el=>{
      FX.contar(el, +el.dataset.count, {dur:1200, sufixo: el.dataset.suf ?? '%'});
    });
  }

  /* ─────────── radar de competências ─────────── */
  function radar(itens, {tam=290} = {}){
    const cx = tam/2, cy = tam/2 + 4, R = tam/2 - 42;
    const n = itens.length;
    const ang = i => (Math.PI*2*i/n) - Math.PI/2;
    const ponto = (i, v) => [cx + Math.cos(ang(i))*R*v, cy + Math.sin(ang(i))*R*v];

    let teia = '';
    [.25,.5,.75,1].forEach(k=>{
      const pts = Array.from({length:n},(_,i)=>ponto(i,k).map(v=>v.toFixed(1)).join(',')).join(' ');
      teia += `<polygon class="web" points="${pts}"/>`;
    });
    let eixos = '', rots = '', pts = '', bolas = '';
    itens.forEach((it,i)=>{
      const [ex,ey] = ponto(i,1);
      eixos += `<line class="axis" x1="${cx}" y1="${cy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/>`;
      const [lx,ly] = ponto(i,1.20);
      const anc = Math.abs(lx-cx) < 12 ? 'middle' : (lx > cx ? 'start' : 'end');
      rots += `<text x="${lx.toFixed(1)}" y="${(ly+3).toFixed(1)}" text-anchor="${anc}">${it.rot}</text>`;
      const v = Math.max(.04, it.v/100);
      const [px,py] = ponto(i,v);
      pts += `${px.toFixed(1)},${py.toFixed(1)} `;
      bolas += `<circle class="pt" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6"/>`;
    });
    const g = nid('gR');
    return `<svg class="radar" width="${tam}" height="${tam+8}" viewBox="0 0 ${tam} ${tam+8}">
      <defs><radialGradient id="${g}">
        <stop offset="0%" stop-color="rgba(0,229,255,.42)"/>
        <stop offset="100%" stop-color="rgba(139,92,246,.14)"/></radialGradient></defs>
      ${teia}${eixos}
      <polygon class="area" points="${pts.trim()}" style="fill:url(#${g})"/>
      ${bolas}${rots}
    </svg>`;
  }

  /* ─────────── heatmap de atividade ─────────── */
  function heatmap(mapa, semanas=13){
    const hoje = new Date(); hoje.setHours(0,0,0,0);
    const dow = (hoje.getDay()+6)%7;                 // 0 = segunda
    const fim = new Date(hoje.getTime() + (6-dow)*864e5);
    const total = semanas*7;
    const ini = new Date(fim.getTime() - (total-1)*864e5);
    let out = '', max = 1;
    Object.values(mapa).forEach(v => { if (v > max) max = v; });

    for (let i=0;i<total;i++){
      const d = new Date(ini.getTime() + i*864e5);
      const iso = d.toISOString().slice(0,10);
      const v = mapa[iso] || 0;
      const nivel = v === 0 ? 0 : Math.min(4, Math.ceil(v/max*4));
      const futuro = d > hoje;
      out += `<i class="${nivel?'l'+nivel:''}" style="animation-delay:${(i*3)}ms;${futuro?'opacity:.25':''}"
                title="${iso}: ${v} questão(ões)"></i>`;
    }
    return `<div class="heat">${out}</div>`;
  }

  /* ─────────── sparkline de precisão ─────────── */
  function sparkline(vals, {w=280, h=54} = {}){
    if (vals.length < 2) return '<div class="mute mono" style="padding:10px 0">dados insuficientes — faça mais sessões</div>';
    const min = 0, max = 100, pad = 4;
    const px = i => pad + i*(w-pad*2)/(vals.length-1);
    const py = v => h - pad - ((v-min)/(max-min))*(h-pad*2);
    const linha = vals.map((v,i)=>`${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    const area = `${pad},${h-pad} ${linha} ${(w-pad).toFixed(1)},${h-pad}`;
    const g = nid('gS'), ult = vals[vals.length-1];
    return `<svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"
      style="overflow:visible">
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(0,229,255,.34)"/>
        <stop offset="100%" stop-color="rgba(0,229,255,0)"/></linearGradient></defs>
      <polygon points="${area}" fill="url(#${g})"/>
      <polyline points="${linha}" fill="none" stroke="#00e5ff" stroke-width="1.8"
        stroke-linejoin="round" stroke-linecap="round"
        style="filter:drop-shadow(0 0 6px rgba(0,229,255,.7))"/>
      <circle cx="${px(vals.length-1).toFixed(1)}" cy="${py(ult).toFixed(1)}" r="3.4"
        fill="#00ffa3" style="filter:drop-shadow(0 0 7px #00ffa3)"/>
    </svg>`;
  }

  /* ─────────── barra de módulo (mini) ─────────── */
  function mini(pct){
    return `<div class="bar" style="width:56px"><i style="width:${pct}%"></i></div>`;
  }

  window.Charts = {dial, animarDials, radar, heatmap, sparkline, mini};
})();
