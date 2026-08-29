/* ═══════════════════════════════════════════════════════════
   DataLab OS · motor de efeitos
   Rede de partículas, confete, contadores, ripple, háptico.
   Tudo pausa quando a aba sai de foco e respeita reduced-motion.
   ═══════════════════════════════════════════════════════════ */
(function(){
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = () => Math.min(devicePixelRatio || 1, 2);

  /* ─────────── 1. rede neural de fundo ─────────── */
  function redeDeFundo(cv){
    if (!cv || reduz) return;
    const ctx = cv.getContext('2d', {alpha:true});
    let w = 0, h = 0, nodes = [], raf = null, ativo = true;
    const mouse = {x:-999, y:-999};

    function dimensionar(){
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr(); cv.height = h * dpr();
      ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
      const alvo = Math.min(46, Math.round(w * h / 19000));
      nodes = Array.from({length: alvo}, () => ({
        x: Math.random()*w, y: Math.random()*h,
        vx:(Math.random()-.5)*.22, vy:(Math.random()-.5)*.22,
        r: Math.random()*1.5 + .7,
        t: Math.random()*Math.PI*2
      }));
    }

    function quadro(){
      if (!ativo) return;
      ctx.clearRect(0,0,w,h);
      const LIG = 118;

      for (const n of nodes){
        n.x += n.vx; n.y += n.vy; n.t += .015;
        if (n.x < -20) n.x = w+20; if (n.x > w+20) n.x = -20;
        if (n.y < -20) n.y = h+20; if (n.y > h+20) n.y = -20;
        // leve atração pelo ponteiro/toque
        const dx = mouse.x - n.x, dy = mouse.y - n.y;
        const d2 = dx*dx + dy*dy;
        if (d2 < 16000 && d2 > 1){ const f = .00018; n.vx += dx*f; n.vy += dy*f; }
        n.vx = Math.max(-.5, Math.min(.5, n.vx));
        n.vy = Math.max(-.5, Math.min(.5, n.vy));
      }

      // ligações
      for (let i=0;i<nodes.length;i++){
        for (let j=i+1;j<nodes.length;j++){
          const a = nodes[i], b = nodes[j];
          const dx = a.x-b.x, dy = a.y-b.y;
          const d = Math.hypot(dx,dy);
          if (d < LIG){
            const op = (1 - d/LIG) * .17;
            ctx.strokeStyle = `rgba(0,229,255,${op})`;
            ctx.lineWidth = .6;
            ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
          }
        }
      }
      // nós
      for (const n of nodes){
        const p = (Math.sin(n.t)+1)/2;
        ctx.fillStyle = `rgba(139,92,246,${.22 + p*.30})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + p*.5, 0, 6.284); ctx.fill();
      }
      raf = requestAnimationFrame(quadro);
    }

    addEventListener('resize', dimensionar, {passive:true});
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, {passive:true});
    addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; }, {passive:true});
    document.addEventListener('visibilitychange', ()=>{
      ativo = !document.hidden;
      if (ativo) quadro(); else cancelAnimationFrame(raf);
    });
    dimensionar(); quadro();
  }

  /* ─────────── 2. confete / partículas de celebração ─────────── */
  let cvFx = null, ctxFx = null, parts = [], rafFx = null;
  function prepararFx(){
    if (cvFx) return;
    cvFx = document.getElementById('fxfx');
    if (!cvFx) return;
    ctxFx = cvFx.getContext('2d');
    const r = () => {
      cvFx.width = innerWidth * dpr(); cvFx.height = innerHeight * dpr();
      ctxFx.setTransform(dpr(),0,0,dpr(),0,0);
    };
    r(); addEventListener('resize', r, {passive:true});
    // aba oculta suspende o rAF; sem descartar as partículas, elas voltariam
    // todas de uma vez quando o app reaparecesse
    document.addEventListener('visibilitychange', ()=>{
      if (document.hidden){
        parts = [];
        if (rafFx){ cancelAnimationFrame(rafFx); rafFx = null; }
        ctxFx.clearRect(0,0,innerWidth,innerHeight);
      }
    });
  }
  function loopFx(){
    if (!parts.length){ rafFx = null; ctxFx.clearRect(0,0,innerWidth,innerHeight); return; }
    ctxFx.clearRect(0,0,innerWidth,innerHeight);
    parts = parts.filter(p => p.vida > 0);
    for (const p of parts){
      p.vida--; p.x += p.vx; p.y += p.vy; p.vy += .16; p.vx *= .995; p.rot += p.vr;
      ctxFx.save();
      ctxFx.translate(p.x, p.y); ctxFx.rotate(p.rot);
      ctxFx.globalAlpha = Math.max(0, Math.min(1, p.vida/26));
      ctxFx.fillStyle = p.cor;
      if (p.tipo === 0) ctxFx.fillRect(-p.s/2, -p.s/2, p.s, p.s*.6);
      else { ctxFx.beginPath(); ctxFx.arc(0,0,p.s/2,0,6.284); ctxFx.fill(); }
      ctxFx.restore();
    }
    rafFx = requestAnimationFrame(loopFx);
  }
  function confete(qtd = 90, origem){
    prepararFx();
    if (!ctxFx || reduz) return;
    const cx = origem ? origem.x : innerWidth/2;
    const cy = origem ? origem.y : innerHeight/2.4;
    const cores = ['#00e5ff','#8b5cf6','#00ffa3','#ffc857','#ff5cf0','#ffffff'];
    for (let i=0;i<qtd;i++){
      const ang = Math.random()*Math.PI*2;
      const vel = 3 + Math.random()*9;
      parts.push({
        x:cx, y:cy,
        vx: Math.cos(ang)*vel, vy: Math.sin(ang)*vel - 4,
        s: 4 + Math.random()*7, cor: cores[(Math.random()*cores.length)|0],
        rot: Math.random()*6.28, vr: (Math.random()-.5)*.32,
        vida: 60 + Math.random()*45, tipo: Math.random() > .45 ? 0 : 1
      });
    }
    if (!rafFx) loopFx();
  }

  /* ─────────── 3. contador animado ─────────── */
  function contar(el, ate, {dur=1000, sufixo='', prefixo=''} = {}){
    if (!el) return;
    const fim = () => el.textContent = prefixo + ate + sufixo;
    if (reduz) return fim();
    const t0 = performance.now();
    let pronto = false;
    (function passo(t){
      if (pronto) return;
      const p = Math.min(1, (t - t0)/dur);
      el.textContent = prefixo + Math.round(ate * (1 - Math.pow(1-p, 3))) + sufixo;
      if (p < 1) requestAnimationFrame(passo); else pronto = true;
    })(t0);
    // rede de segurança: se o rAF estiver suspenso (aba sem foco), grava o valor final
    setTimeout(()=>{ if (!pronto){ pronto = true; fim(); } }, dur + 150);
  }

  /* ─────────── 4. ripple no toque ─────────── */
  function ripple(e){
    const alvo = e.target.closest('.btn, .cbtn, .opt, .chip, .ico, .tab');
    if (!alvo || reduz) return;
    const r = alvo.getBoundingClientRect();
    const d = Math.max(r.width, r.height);
    const el = document.createElement('span');
    el.className = 'ripple';
    el.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    if (getComputedStyle(alvo).position === 'static') alvo.style.position = 'relative';
    alvo.appendChild(el);
    setTimeout(()=>el.remove(), 640);
  }

  /* ─────────── 5. háptico ─────────── */
  const HAPT = {toque:[8], ok:[12,28,14], erro:[26,44,26], nivel:[14,40,14,40,26]};
  function vibrar(tipo='toque'){
    if (navigator.vibrate) try{ navigator.vibrate(HAPT[tipo] || HAPT.toque); }catch(e){}
  }

  /* ─────────── 6. máquina de escrever ─────────── */
  function digitar(el, txt, vel=17){
    return new Promise(res=>{
      if (reduz){ el.textContent = txt; return res(); }
      let i = 0;
      const t = setInterval(()=>{
        el.textContent = txt.slice(0, ++i);
        if (i >= txt.length){ clearInterval(t); res(); }
      }, vel);
    });
  }

  /* ─────────── 7. brilho que segue o dedo nos cards ─────────── */
  function brilhoCards(raiz){
    raiz.addEventListener('pointermove', e=>{
      const c = e.target.closest('.cbtn'); if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX-r.left)/r.width*100)+'%');
      c.style.setProperty('--my', ((e.clientY-r.top)/r.height*100)+'%');
    }, {passive:true});
  }

  window.FX = {redeDeFundo, confete, contar, ripple, vibrar, digitar, brilhoCards, reduz};
})();
