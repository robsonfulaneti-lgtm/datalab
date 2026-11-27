/* ═══════════════════════════════════════════════════════════
   DataLab OS · interface, rotas e motores de sessão
   ═══════════════════════════════════════════════════════════ */
(function(){
  const $  = s => document.querySelector(s);
  const view = $('#view'), topTitle = $('#topTitle'), topSub = $('#topSub');
  const btnBack = $('#btnBack'), tabbar = $('#tabbar'), toastEl = $('#toast');

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const md  = s => esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  const LETRA = ['A','B','C','D','E','F'];
  const RAIZ = ['home','formacao','carreira','trilhas','prompts','semana','erros','perfil'];

  /* ─────────── feedback ─────────── */
  let tt;
  function toast(msg){
    toastEl.innerHTML = msg;
    toastEl.classList.add('show');
    clearTimeout(tt); tt = setTimeout(()=>toastEl.classList.remove('show'), 2600);
  }
  function modal(html, ms = 0){
    const m = $('#modal'); $('#modalBox').innerHTML = html;
    m.classList.add('open');
    const fechar = () => m.classList.remove('open');
    m.onclick = fechar;
    if (ms) setTimeout(fechar, ms);
  }
  function celebrar(novas){
    if (!novas.length) return;
    FX.confete(120); FX.vibrar('nivel');
    modal(`<span class="modal-em">${novas[0].icone}</span>
      <div class="mono" style="font-size:.64rem;letter-spacing:2.4px;color:var(--am)">CONQUISTA DESBLOQUEADA</div>
      <h1 style="margin:8px 0 4px;font-size:1.2rem">${esc(novas[0].nome)}</h1>
      <p class="mute">${esc(novas[0].desc)}</p>
      ${novas.length>1?`<p class="mute mono">+${novas.length-1} outra(s) conquista(s)</p>`:''}
      <button class="btn p blk" style="margin-top:14px">Continuar</button>`);
  }

  /* ─────────── componentes ─────────── */
  const tagNivel = n => `<span class="tag ${NIVEIS[n].cls}">${NIVEIS[n].nome}</span>`;

  function cardTrilha(t){
    const p = Engine.progresso(t);
    return `<button class="card cbtn" data-go="#/trilha/${t.id}">
      <div class="trilha">
        <div class="tico" style="--gl:${t.cor}55">${t.icone}</div>
        <div class="grow">
          <div class="tname">${esc(t.nome)}</div>
          <div class="tmeta">${p.dominadas}/${p.total} EXERC · ${p.casosFeitos}/${p.totalCasos} CASOS${p.precisao!==null?' · '+p.precisao+'% ACERTO':''}</div>
        </div>
        <div class="mono" style="font-size:1.15rem;font-weight:700;color:${t.cor}">${p.pct}<small style="font-size:.6rem">%</small></div>
      </div>
      <div class="bar" style="margin-top:12px"><i data-w="${p.pct}"></i></div>
    </button>`;
  }

  /* ─────────── pilares ───────────
     Os cinco eixos do estudo atual. Card maior, numerado, mostrando
     módulos e unidades — é o caminho principal do app. */
  function cardPilar(t, n){
    const p = Engine.progresso(t);
    const mods = MODULO.daTrilha(t.id);
    const un = mods.reduce((s,m)=>s+m.unidades.length,0);
    const feitas = mods.flatMap(m=>m.unidades).filter(u=>Store.estudoFeito(u.id)).length;
    const extra = t.id === 'prompts' ? `${PROMPT.total()} PROMPTS PRONTOS` : `${un} UNIDADES`;
    return `<button class="card cbtn pilar" data-go="#/trilha/${t.id}" style="--pc:${t.cor}">
      <div class="row" style="gap:13px">
        <div class="pnum mono">${String(n).padStart(2,'0')}</div>
        <div class="tico" style="--gl:${t.cor}66">${t.icone}</div>
        <div class="grow">
          <div class="tname">${esc(t.nome)}</div>
          <div class="tmeta">${extra}${un?` · ${feitas}/${un} FEITAS`:''}</div>
        </div>
        <div class="mono" style="font-size:1.15rem;font-weight:700;color:${t.cor}">${p.pct}<small style="font-size:.6rem">%</small></div>
      </div>
      <div class="pres mute">${esc(t.resumo)}</div>
      <div class="bar" style="margin-top:11px"><i data-w="${p.pct}"></i></div>
    </button>`;
  }
  const pilares = () => PILARES.map(id => TRILHA.get(id)).filter(Boolean);
  const outras  = () => TRILHAS.filter(t => !ehPilar(t.id));
  const secaoPilares = () => pilares().map((t,i)=>cardPilar(t,i+1)).join('');

  function cardPrompt(p){
    const s = SETORES.find(x=>x.id===p.setor) || {nome:p.setor, em:'•', cor:'#8ea6c0'};
    return `<button class="card cbtn" data-go="#/prompt/${p.id}">
      <div class="row between" style="margin-bottom:7px">
        <span class="tmeta" style="color:${s.cor}">${s.em} ${esc(s.nome).toUpperCase()}</span>
        <span class="mute">→</span>
      </div>
      <div class="tname">${esc(p.titulo)}</div>
      <div class="mute" style="font-size:.82rem;margin-top:5px">${esc(p.problema)}</div>
    </button>`;
  }

  /* Anima barras e dials depois que entram no DOM.
     rAF + setTimeout: o rAF fica suspenso quando a aba não está compondo quadros,
     e sem o fallback os valores ficariam parados em zero até a aba voltar ao foco. */
  function proximoQuadro(fn){
    let feito = false;
    const uma = () => { if (!feito){ feito = true; fn(); } };
    requestAnimationFrame(uma);
    setTimeout(uma, 40);
  }
  function animar(){
    proximoQuadro(()=>{
      view.querySelectorAll('.bar > i[data-w]').forEach(el => el.style.width = el.dataset.w + '%');
    });
    Charts.animarDials(view, proximoQuadro);
  }
  function render(html, {stagger=true} = {}){
    view.className = 'view' + (stagger ? ' stg' : '');
    view.innerHTML = html;
    animar();
  }

  /* ─────────── roteador ─────────── */
  const rotas = {};
  const rota = (n, fn) => rotas[n] = fn;

  function navegar(){
    const partes = (location.hash || '#/home').slice(2).split('/');
    const nome = partes[0] || 'home';
    (rotas[nome] || rotas.home)(partes.slice(1));
    scrollTo(0,0);
    btnBack.hidden = RAIZ.includes(nome);
    [...tabbar.children].forEach(b => b.classList.toggle('on', b.dataset.route === '#/'+nome));
  }
  addEventListener('hashchange', navegar);
  btnBack.onclick = () => history.length > 1 ? history.back() : (location.hash = '#/home');
  tabbar.onclick = e => { const b = e.target.closest('.tab'); if (b) location.hash = b.dataset.route; };
  const titulo = (t, s) => { topTitle.textContent = t; topSub.textContent = s || 'sistema de treino'; };

  /* ═══════════════ HOME ═══════════════ */
  rota('home', ()=>{
    titulo('DataLab OS', 'painel de comando');
    const S = Store.state, geral = Engine.progressoGeral(), rk = Engine.rank();
    const plano = Engine.planoSemanal(), hoje = plano.find(d=>d.hoje) || plano[0];
    const est = Engine.estatisticas(), erros = Engine.errosDoUsuario().length;
    const fraco = Engine.pontoFraco(), prox = Engine.proximaAula();

    render(`
      <div class="mono mute" style="letter-spacing:2.4px;font-size:.62rem">
        ${new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'}).toUpperCase()}
      </div>
      <h1>Bem-vindo de volta,<br><span class="gradtxt">Analista.</span></h1>
      <p class="sub">Arquitetura, cloud, banco, Python e prompts. ${ESTUDO.total()} unidades de estudo · ${PROMPT.total()} prompts prontos para as áreas.</p>

      <div class="card hi scan">
        <div class="row" style="gap:16px">
          ${Charts.dial(geral, {tam:112})}
          <div class="grow">
            <div class="rank">
              <div class="rank-em">${rk.em}</div>
              <div class="grow">
                <div class="rank-nm gradtxt">${rk.nome}</div>
                <div class="rank-xp"><b data-count="${S.xp}" data-suf=""></b> XP${rk.prox?` · faltam ${rk.falta} p/ ${rk.prox}`:' · nível máximo'}</div>
              </div>
            </div>
            <div class="bar ok"><i data-w="${rk.pct}"></i></div>
            <div class="mono mute" style="margin-top:9px;font-size:.7rem">
              🔥 ${S.streak}d seguidos &nbsp;·&nbsp; 🏅 ${S.badges.length} badges &nbsp;·&nbsp; ⏱ ${est.minutos}min
            </div>
          </div>
        </div>
      </div>

      <div class="kpi">
        <div><b data-count="${est.precisao}" data-suf="%"></b><small>precisão</small></div>
        <div><b data-count="${est.dominadas}" data-suf=""></b><small>dominadas</small></div>
        <div><b data-count="${S.melhorCombo}" data-suf=""></b><small>maior combo</small></div>
      </div>

      <h2>Os 5 pilares</h2>
      <p class="sub" style="margin-top:-4px">O que separa quem entende de quem só pede para a IA. Arquitetura e cloud primeiro — o resto se apoia neles.</p>
      ${secaoPilares()}

      <button class="card cbtn hi" data-go="#/prompts">
        <div class="row"><div class="tico" style="--gl:#ff5cf088">📋</div><div class="grow">
          <div class="tname">Biblioteca de prompts</div>
          <div class="tmeta">${PROMPT.total()} PROMPTS · ${SETORES.length} ÁREAS · PRONTOS PARA ENTREGAR</div></div><span class="mute">→</span></div>
      </button>

      <h2>Foco de hoje · ${hoje.dia}</h2>
      <div class="card">
        <div class="mono mute" style="font-size:.7rem;margin-bottom:11px">▸ ${esc(hoje.tema)}</div>
        <div class="g2">
          <button class="btn p" data-go="#/quiz/${hoje.foco.id}/0/8">${hoje.foco.icone} ${esc(hoje.foco.nome)}</button>
          <button class="btn" data-go="#/quiz/${hoje.revisao.id}/0/5">↻ ${esc(hoje.revisao.nome)}</button>
        </div>
      </div>

      ${prox ? `<h2>Continuar estudando</h2>
      <button class="card cbtn hi" data-go="#/licao/${prox.t.id}/${prox.id}">
        <div class="row between" style="margin-bottom:8px">
          <span class="tmeta">📖 AULA · ${prox.t.icone} ${esc(prox.t.nome).toUpperCase()}</span>
          <span class="tmeta">${prox.min} MIN</span></div>
        <div class="tname">${esc(prox.titulo)}</div>
        <div class="mute" style="font-size:.82rem;margin-top:4px">${esc(prox.resumo)}</div>
      </button>` : ''}

      <h2>Formação</h2>
      <button class="card cbtn hi" data-go="#/formacao">
        <div class="row"><div class="tico" style="--gl:#00e5ff88">🛠️</div><div class="grow">
          <div class="tname">Engenharia Técnica</div>
          <div class="tmeta">${ESTUDO.total()} UNIDADES · TEXTO + CASO + PERGUNTA</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/trilha/essenciais">
        <div class="row"><div class="tico" style="--gl:#ff5cf088">🎯</div><div class="grow">
          <div class="tname">Essenciais</div>
          <div class="tmeta">40 PERGUNTAS · SQL · PYTHON · EXCEL · POWER BI</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/carreira">
        <div class="row"><div class="tico" style="--gl:#8b5cf688">🎖️</div><div class="grow">
          <div class="tname">Júnior · Pleno · Sênior</div>
          <div class="tmeta">O QUE CADA NÍVEL FAZ DE VERDADE</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/ler">
        <div class="row"><div class="tico" style="--gl:#00ffa388">👁️</div><div class="grow">
          <div class="tname">Ler código</div>
          <div class="tmeta">${LEITURA.total()} TRECHOS · O QUE ISSO RETORNA?</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/diags">
        <div class="row"><div class="tico" style="--gl:#ff547088">🔎</div><div class="grow">
          <div class="tname">Diagnóstico</div>
          <div class="tmeta">${DIAG.total()} SINTOMAS · ONDE VOCÊ INVESTIGA?</div></div><span class="mute">→</span></div>
      </button>

      <h2>Modos de treino</h2>
      <button class="card cbtn" data-go="#/aulas">
        <div class="row"><div class="tico" style="--gl:#00ffa388">📖</div><div class="grow">
          <div class="tname">Aulas</div>
          <div class="tmeta">${TRILHA.totalLicoes()} AULAS · PASSO A PASSO + PRÁTICA</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/labs">
        <div class="row"><div class="tico" style="--gl:#ffc85788">🔬</div><div class="grow">
          <div class="tname">Laboratórios</div>
          <div class="tmeta">${LAB.total()} DESAFIOS · VOCÊ RESOLVE, DEPOIS COMPARA</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/quiz/misto/0/10">
        <div class="row"><div class="tico" style="--gl:#00e5ff88">⚡</div><div class="grow">
          <div class="tname">Quiz relâmpago</div>
          <div class="tmeta">10 QUESTÕES · TODAS AS TRILHAS · COMBO ATIVO</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/casos">
        <div class="row"><div class="tico" style="--gl:#8b5cf688">🧩</div><div class="grow">
          <div class="tname">Estudo de caso</div>
          <div class="tmeta">CENÁRIOS REAIS · DECISÃO A DECISÃO</div></div><span class="mute">→</span></div>
      </button>
      <button class="card cbtn" data-go="#/erros">
        <div class="row"><div class="tico" style="--gl:#ff547088">⚑</div><div class="grow">
          <div class="tname">Revisão de erros</div>
          <div class="tmeta">${erros ? erros+' PONTO(S) NA FILA' : 'FILA LIMPA'}</div></div><span class="mute">→</span></div>
      </button>
      ${fraco ? `<button class="card cbtn" data-go="#/trilha/${fraco.id}">
        <div class="row"><div class="tico" style="--gl:${fraco.cor}88">◎</div><div class="grow">
          <div class="tname">Alvo recomendado: ${esc(fraco.nome)}</div>
          <div class="tmeta">SUA TRILHA COM MENOR DOMÍNIO</div></div><span class="mute">→</span></div>
      </button>` : ''}

      <h2>Radar de competências</h2>
      <div class="card">${Charts.radar(Engine.radarData())}</div>

      <h2>Base de apoio</h2>
      <p class="sub" style="margin-top:-4px">Fora do foco atual, mas aqui quando precisar.</p>
      ${outras().map(cardTrilha).join('')}
    `);
  });

  /* ═══════════════ PILARES ═══════════════ */
  rota('trilhas', ()=>{
    titulo('Pilares', `${pilares().length} eixos de especialização`);
    render(`<h1>Os 5 <span class="gradtxt">pilares</span></h1>
      <p class="sub">Arquitetura, cloud, banco de dados, Python e prompts para as áreas. Cada pilar ensina com texto, caso de uso e pergunta — e a correção diz onde o raciocínio falhou.</p>
      <div class="card">${Charts.radar(Engine.radarData())}</div>
      ${secaoPilares()}
      <h2>Base de apoio</h2>
      <p class="sub" style="margin-top:-4px">Ferramentas e fundamentos que continuam disponíveis fora do foco atual.</p>
      ${outras().map(cardTrilha).join('')}`);
  });

  /* ═══════════════ BIBLIOTECA DE PROMPTS ═══════════════ */
  rota('prompts', ([setor])=>{
    titulo('Prompts', `${PROMPT.total()} prontos para entregar`);
    const lista = setor ? PROMPT.doSetor(setor) : PROMPTS;
    const atual = SETORES.find(s=>s.id===setor);
    render(`<h1>Biblioteca de <span class="gradtxt">prompts</span></h1>
      <p class="sub">Material para entregar às áreas. Cada um vem com variáveis marcadas, roteiro de validação e o limite de dado que não pode ser colado.</p>

      <div class="chips">
        <button class="chip${setor?'':' on'}" data-go="#/prompts">TODOS · ${PROMPT.total()}</button>
        ${SETORES.map(s=>`<button class="chip${setor===s.id?' on':''}" data-go="#/prompts/${s.id}"
          style="--cc:${s.cor}">${s.em} ${esc(s.nome).toUpperCase()} · ${PROMPT.doSetor(s.id).length}</button>`).join('')}
      </div>

      ${atual ? `<h2>${atual.em} ${esc(atual.nome)}</h2>` : ''}
      ${lista.length ? lista.map(cardPrompt).join('')
        : '<div class="card"><p class="mute">Nenhum prompt neste setor ainda.</p></div>'}

      <h2>Antes de entregar</h2>
      <div class="card">
        <ol class="passos">
          <li>Preencha as <b>[VARIÁVEIS]</b> com os dados reais da área.</li>
          <li>Rode o <b>roteiro de validação</b> em um caso cuja resposta você já conhece.</li>
          <li>Confira os <b>cuidados</b>: dado pessoal e credencial não entram em prompt.</li>
          <li>Registre <b>dono e data</b>. Prompt sem revisão responde sobre a empresa de três meses atrás.</li>
        </ol>
      </div>
      <button class="card cbtn" data-go="#/modulo/pr-2">
        <div class="row"><div class="tico" style="--gl:#ff5cf088">🧠</div><div class="grow">
          <div class="tname">Como habilitar as áreas</div>
          <div class="tmeta">O MÉTODO POR TRÁS DESTES PROMPTS</div></div><span class="mute">→</span></div>
      </button>`);
  });

  rota('prompt', ([id])=>{
    const p = PROMPT.get(id); if (!p) return location.hash = '#/prompts';
    const s = SETORES.find(x=>x.id===p.setor) || {nome:p.setor, em:'•', cor:'#8ea6c0'};
    titulo(p.titulo, s.nome);
    render(`
      <div class="tmeta" style="color:${s.cor}">${s.em} ${esc(s.nome).toUpperCase()}</div>
      <h1>${esc(p.titulo)}</h1>

      <div class="card hi">
        <div class="pblk">PROBLEMA QUE RESOLVE</div>
        <p>${esc(p.problema)}</p>
        <div class="pblk" style="margin-top:14px">QUEM USA</div>
        <p class="mute">${esc(p.quemUsa)}</p>
      </div>

      <h2>O prompt</h2>
      <div class="card">
        <pre class="pcode" id="ptxt"><code>${esc(p.prompt)}</code></pre>
        <button class="btn p" id="pcopy" style="margin-top:12px;width:100%">⧉ Copiar prompt</button>
        <div class="mono mute" style="font-size:.68rem;margin-top:9px">
          Troque tudo que está entre [COLCHETES] antes de usar.
        </div>
      </div>

      <h2>Como validar a resposta</h2>
      <div class="card"><ol class="passos">${p.validar.map(v=>`<li>${md(v)}</li>`).join('')}</ol></div>

      <h2>Cuidados</h2>
      <div class="card">
        ${p.cuidados.map(c=>`<div class="cx atencao">${md(c)}</div>`).join('')}
      </div>

      ${p.variacoes && p.variacoes.length ? `<h2>Variações</h2>
      <div class="card"><ol class="passos">${p.variacoes.map(v=>`<li>${md(v)}</li>`).join('')}</ol></div>` : ''}

      <div class="g2" style="margin-top:18px">
        <button class="btn" data-go="#/prompts/${p.setor}">↩ ${esc(s.nome)}</button>
        <button class="btn" data-go="#/prompts">Biblioteca</button>
      </div>`);

    const btn = view.querySelector('#pcopy');
    btn.onclick = async () => {
      const txt = p.prompt;
      try {
        await navigator.clipboard.writeText(txt);
        btn.textContent = '✓ Copiado';
      } catch {
        /* clipboard bloqueado (http, permissão): selecionar para copiar à mão */
        const pre = view.querySelector('#ptxt');
        const r = document.createRange(); r.selectNodeContents(pre);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        btn.textContent = '↑ Selecionado — use Ctrl+C';
      }
      setTimeout(()=>{ btn.textContent = '⧉ Copiar prompt'; }, 2600);
    };
  });

  /* ═══════════════ DETALHE DA TRILHA ═══════════════ */
  rota('trilha', ([id])=>{
    const t = TRILHA.get(id); if (!t) return location.hash = '#/trilhas';
    titulo(t.nome, 'trilha');
    const p = Engine.progresso(t);
    const porNivel = n => t.questoes.filter(q=>q.nivel===n).length;
    /* trilhas-pilar ensinam por unidades de estudo e não têm banco de questões:
       as seções de quiz, caso e treino por módulo não se aplicam a elas. */
    const temQ = t.questoes.length > 0;
    const mods = MODULO.daTrilha(t.id);
    const unidades = mods.flatMap(m => m.unidades);
    const unFeitas = unidades.filter(u => Store.estudoFeito(u.id)).length;

    render(`
      <div class="row" style="margin-bottom:12px">
        <div class="tico" style="width:56px;height:56px;font-size:1.7rem;--gl:${t.cor}88">${t.icone}</div>
        <div class="grow">
          <h1 style="margin:0;font-size:1.4rem">${esc(t.nome)}</h1>
          <div class="tmeta">${p.pct}% DOMINADO${p.precisao!==null?` · ${p.precisao}% ACERTO`:''}</div>
        </div>
      </div>
      <p class="sub">${md(t.resumo)}</p>
      <div class="bar" style="margin-bottom:18px"><i data-w="${p.pct}"></i></div>

      ${temQ ? `<div class="kpi">
        <div><b data-count="${p.dominadas}" data-suf="/${p.total}"></b><small>exercícios</small></div>
        <div><b data-count="${p.aulasLidas}" data-suf="/${p.totalAulas}"></b><small>aulas</small></div>
        <div><b data-count="${p.labsFeitos}" data-suf="/${p.totalLabs}"></b><small>labs</small></div>
      </div>` : `<div class="kpi">
        <div><b data-count="${unFeitas}" data-suf="/${unidades.length}"></b><small>unidades</small></div>
        <div><b data-count="${mods.length}" data-suf=""></b><small>módulos</small></div>
        <div><b data-count="${t.id==='prompts'?PROMPT.total():p.pct}" data-suf="${t.id==='prompts'?'':'%'}"></b><small>${t.id==='prompts'?'prompts':'completo'}</small></div>
      </div>`}

      ${t.id === 'prompts' ? `<button class="card cbtn hi" data-go="#/prompts">
        <div class="row"><div class="tico" style="--gl:#ff5cf088">📋</div><div class="grow">
          <div class="tname">Biblioteca de prompts</div>
          <div class="tmeta">${PROMPT.total()} PRONTOS · ${SETORES.length} ÁREAS · COM VALIDAÇÃO</div></div><span class="mute">→</span></div>
      </button>` : ''}

      ${GUIA.daTrilha(t.id) ? `<button class="card cbtn" data-go="#/guia/${t.id}">
        <div class="row"><div class="tico" style="--gl:${t.cor}88">📑</div><div class="grow">
          <div class="tname">Guia rápido de ${esc(t.nome)}</div>
          <div class="tmeta">SINTAXE, PADRÕES E CHECKLISTS PARA CONSULTA</div></div><span class="mute">→</span></div>
      </button>` : ''}

      ${MODULO.daTrilha(t.id).length ? `<h2>Módulos de estudo</h2>
        ${MODULO.daTrilha(t.id).map(cardModulo).join('')}` : ''}

      ${t.licoes.length ? `<h2>Aulas</h2>
        ${t.licoes.map(l=>cardAula(l,t)).join('')}` : ''}

      ${LAB.daTrilha(t.id).length ? `<h2>Laboratórios</h2>
        ${LAB.daTrilha(t.id).map(cardLab).join('')}` : ''}

      ${temQ ? `<h2>Sessões</h2>
      <div class="g2">
        <button class="btn p" data-go="#/quiz/${t.id}/0/8">Adaptativo · 8</button>
        <button class="btn" data-go="#/quiz/${t.id}/0/15">Maratona · 15</button>
      </div>
      <div class="wrap" style="margin-top:10px">
        ${[1,2,3].map(n=>`<button class="chip" data-go="#/quiz/${t.id}/${n}/6">${NIVEIS[n].nome} · ${porNivel(n)}</button>`).join('')}
      </div>` : ''}

      ${t.casos.length ? `<h2>Estudos de caso</h2>
      ${t.casos.map(c=>`
        <button class="card cbtn" data-go="#/caso/${t.id}/${c.id}">
          <div class="row between" style="margin-bottom:8px">${tagNivel(c.nivel)}
            <span class="tmeta">${Store.casoFeito(c.id)?'✓ CONCLUÍDO':c.etapas.length+' DECISÕES'}</span></div>
          <div class="tname">${esc(c.titulo)}</div>
          <div class="tmeta" style="margin-top:3px">${esc(c.empresa)}</div>
        </button>`).join('')}` : ''}

      ${temQ ? `<h2>Módulos</h2>
      <div class="card">
        ${t.modulos.map(m=>{
          const pm = Engine.progressoModulo(t, m.id);
          return `<div class="li">
            <div class="dt ${pm.pct===100?'':'o'}"></div>
            <div class="grow">
              <h3>${esc(m.nome)}</h3>
              <div class="mute">${md(m.desc)}</div>
              <div class="row" style="margin-top:7px;gap:8px">
                ${Charts.mini(pm.pct)}
                <span class="mute mono">${pm.dom}/${pm.total}</span>
              </div>
            </div>
            <button class="chip" data-go="#/quiz/${t.id}/0/6/${m.id}">treinar</button>
          </div>`;
        }).join('')}
      </div>`
      /* sem banco de questões, os eixos declarados valem como escopo, não
         como progresso — o avanço já aparece nos módulos de estudo acima. */
      : `<h2>O que este pilar cobre</h2>
      <div class="card">
        ${t.modulos.map(m=>`<div class="li">
          <div class="dt o"></div>
          <div class="grow">
            <h3>${esc(m.nome)}</h3>
            <div class="mute">${md(m.desc)}</div>
          </div>
        </div>`).join('')}
      </div>`}
    `);
  });

  /* ═══════════════ AULAS ═══════════════ */

  /* card de aula reutilizado em várias telas */
  function cardAula(l, t){
    const lida = Store.licaoLida(l.id), ok = Store.licaoConcluida(l.id);
    return `<button class="card cbtn aula ${ok?'feita':''}" data-go="#/licao/${t.id}/${l.id}">
      <div class="row between" style="margin-bottom:8px">
        <span class="tmeta">${t.icone} ${esc(t.nome).toUpperCase()}</span>
        <span class="tmeta">${ok ? '✓ CONCLUÍDA' : lida ? '◐ LIDA' : l.min+' MIN'}</span>
      </div>
      <div class="tname">${esc(l.titulo)}</div>
      <div class="mute" style="font-size:.82rem;margin:4px 0 9px">${esc(l.resumo)}</div>
      <div class="row" style="gap:7px">${tagNivel(l.nivel)}
        <span class="tmeta">${l.secoes.length} seções · ${l.pratica.length} exercícios</span></div>
    </button>`;
  }

  rota('aulas', ()=>{
    titulo('Aulas', `${TRILHA.totalLicoes()} aulas práticas`);
    const prox = Engine.proximaAula();
    let out = `<h1>Aulas</h1>
      <p class="sub">Conteúdo passo a passo com código e fórmula — e no fim, exercícios sobre o que você acabou de estudar.</p>`;
    if (prox) out += `<h2>Sugerida para você</h2>` + cardAula(prox, prox.t);
    TRILHAS.forEach(t=>{
      if (!t.licoes.length) return;
      out += `<h2>${t.icone} ${esc(t.nome)}</h2>` + t.licoes.map(l=>cardAula(l,t)).join('');
    });
    render(out);
  });

  /* ── leitor de aula ── */
  function secaoHTML(s){
    let out = '';
    if (s.t) out += `<h3 class="sec-t">${md(s.t)}</h3>`;
    if (s.p) out += `<p>${md(s.p)}</p>`;
    if (s.passos) out += `<ol class="passos">${s.passos.map(x=>`<li>${md(x)}</li>`).join('')}</ol>`;
    if (s.codigo) out += `<pre><code>${esc(s.codigo)}</code></pre>`;
    if (s.tabela) out += `<div class="tw"><table>
        <thead><tr>${s.tabela.cab.map(c=>`<th>${md(c)}</th>`).join('')}</tr></thead>
        <tbody>${s.tabela.linhas.map(l=>`<tr>${l.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
    if (s.nota)    out += `<div class="cx nota">${md(s.nota)}</div>`;
    if (s.dica)    out += `<div class="cx dica"><b>◈ DICA</b>${md(s.dica)}</div>`;
    if (s.atencao) out += `<div class="cx atencao"><b>▲ ATENÇÃO</b>${md(s.atencao)}</div>`;
    if (s.erro)    out += `<div class="cx erro"><b>✕ ERRO COMUM</b>${md(s.erro)}</div>`;
    return `<div class="sec">${out}</div>`;
  }

  /* pergunta de compreensão renderizada entre as seções da aula */
  function checkpointHTML(c, i, licaoId){
    const feito = Store.checkFeito(licaoId, i);
    return `<div class="ckp ${feito?'ok':''}" data-ck="${i}">
      <div class="ckp-h mono">◈ ENTENDEU ATÉ AQUI?${feito?' · RESPONDIDO':''}</div>
      <p class="ckp-q">${md(c.q)}</p>
      <div class="ckp-ops">${c.ops.map((o,k)=>
        `<button class="ckp-op" data-op="${k}">${md(o)}</button>`).join('')}</div>
      <div class="ckp-fb"></div>
    </div>`;
  }

  /* intercala as seções da aula com os checkpoints declarados */
  function montarCorpo(l){
    const cks = CHECK.de(l.id);
    return l.secoes.map((s, i) => {
      let out = secaoHTML(s);
      cks.forEach((c, k) => { if (c.apos === i) out += checkpointHTML(c, k, l.id); });
      return out;
    }).join('');
  }

  rota('licao', ([tid, lid])=>{
    const t = TRILHA.get(tid); if (!t) return location.hash = '#/aulas';
    const l = TRILHA.licao(tid, lid); if (!l) return location.hash = '#/trilha/'+tid;
    titulo(l.titulo, 'aula · ' + t.nome);
    Store.registrarLeitura(l.id);
    const ok = Store.licaoConcluida(l.id);

    view.className = 'view';
    view.innerHTML = `
      <div class="lprog"><i id="lprog"></i></div>
      <div class="row between" style="margin-bottom:10px">${tagNivel(l.nivel)}
        <span class="tmeta">${t.icone} ${esc(t.nome).toUpperCase()} · ${l.min} MIN</span></div>
      <h1>${esc(l.titulo)}</h1>
      <p class="sub">${esc(l.resumo)}</p>
      <div class="aula-corpo">${montarCorpo(l)}</div>
      <div class="card leve">
        <h3>◆ Para levar</h3>
        ${l.leve.map(x=>`<div class="li"><div class="dt"></div>
          <div class="grow" style="font-size:.89rem">${md(x)}</div></div>`).join('')}
      </div>
      <div class="card hi">
        <h3>Agora pratique</h3>
        <p class="mute" style="margin-bottom:12px">${l.pratica.length} exercícios sobre exatamente o que você acabou de ler.
        ${ok ? 'Você já concluiu esta aula — pode repetir para reforçar.' : 'Acerte 60% para concluir a aula.'}</p>
        <button class="btn p blk" data-go="#/pratica/${t.id}/${l.id}">▶ Ir para a prática</button>
      </div>
      <div class="g2">
        <button class="btn" data-go="#/aulas">Todas as aulas</button>
        ${GUIA.daTrilha(t.id) ? `<button class="btn" data-go="#/guia/${t.id}">📑 Guia rápido</button>` : ''}
      </div>
    `;
    animar();

    /* checkpoints: resposta imediata, sem sair da leitura */
    const cks = CHECK.de(l.id);
    view.querySelectorAll('.ckp').forEach(box=>{
      const i = +box.dataset.ck, c = cks[i];
      if (!c) return;
      box.querySelector('.ckp-ops').addEventListener('click', e=>{
        const b = e.target.closest('.ckp-op'); if (!b || box.classList.contains('resp')) return;
        const k = +b.dataset.op, certo = k === c.ok;
        box.classList.add('resp', certo ? 'ok' : 'errou');
        box.querySelectorAll('.ckp-op').forEach((el,j)=>{
          el.disabled = true;
          if (j === c.ok) el.classList.add('certa');
          else if (j === k) el.classList.add('errada');
        });
        box.querySelector('.ckp-fb').innerHTML =
          `<div class="fb ${certo?'y':'n'}" style="margin:11px 0 0">
             <b class="h">${certo?'◈ ISSO':'✕ NA VERDADE'}</b>${md(c.exp)}</div>`;
        Store.registrarCheck(l.id, i, certo);
        FX.vibrar(certo ? 'ok' : 'erro');
      });
    });

    /* barra de progresso de leitura */
    const barra = $('#lprog');
    const aoRolar = ()=>{
      const h = document.documentElement.scrollHeight - innerHeight;
      barra.style.width = (h > 0 ? Math.min(100, scrollY/h*100) : 100) + '%';
    };
    addEventListener('scroll', aoRolar, {passive:true});
    aoRolar();
  });

  /* ── prática vinculada à aula ── */
  rota('pratica', ([tid, lid])=>{
    const t = TRILHA.get(tid); if (!t) return location.hash = '#/aulas';
    const l = TRILHA.licao(tid, lid); if (!l) return location.hash = '#/trilha/'+tid;
    const questoes = Engine.questoesDaAula(l);
    if (!questoes.length){ toast('Aula sem exercícios vinculados'); return location.hash = '#/aulas'; }
    titulo(l.titulo, 'prática da aula');
    rodarQuiz(questoes, t, l);
  });


  /* ═══════════════ LABORATÓRIOS ═══════════════ */
  function cardLab(l){
    const t = TRILHA.get(l.trilha);
    const feito = Store.labFeito(l.id);
    const solo  = Store.labResolvidoSozinho(l.id);
    return `<button class="card cbtn lab ${feito?'feita':''}" data-go="#/lab/${l.id}">
      <div class="row between" style="margin-bottom:8px">
        <span class="tmeta">🔬 ${t.icone} ${esc(t.nome).toUpperCase()}</span>
        <span class="tmeta">${feito ? (solo?'✓ SEM DICA':'✓ CONCLUÍDO') : '~' + l.min + ' MIN'}</span>
      </div>
      <div class="tname">${esc(l.titulo)}</div>
      <div class="mute" style="font-size:.82rem;margin:4px 0 9px">${esc(l.contexto).slice(0,120)}…</div>
      <div class="row" style="gap:7px">${tagNivel(l.nivel)}
        <span class="tmeta">${l.criterios.length} critérios · ${l.dicas.length} dicas</span></div>
    </button>`;
  }

  rota('labs', ()=>{
    titulo('Laboratórios', `${LAB.total()} desafios práticos`);
    const prox = Engine.proximoLab();
    let out = `<h1>Laboratórios</h1>
      <p class="sub">Você recebe o cenário e os dados reais e tenta resolver <b>antes</b> de ver a resposta. As dicas saem uma a uma; o gabarito vem comentado, com as armadilhas do caminho.</p>`;
    if (prox) out += `<h2>Sugerido para você</h2>` + cardLab(prox);
    TRILHAS.forEach(t=>{
      const labs = LAB.daTrilha(t.id);
      if (!labs.length) return;
      out += `<h2>${t.icone} ${esc(t.nome)}</h2>` + labs.map(cardLab).join('');
    });
    render(out);
  });

  rota('lab', ([id])=>{
    const l = LAB.get(id); if (!l) return location.hash = '#/labs';
    const t = TRILHA.get(l.trilha);
    titulo(l.titulo, 'laboratório · ' + t.nome);
    const reg = Store.abrirLab(l.id);
    const t0 = Date.now();
    let dicasAbertas = 0;                 // conta apenas esta sessão

    view.className = 'view stg';
    view.innerHTML = `
      <div class="row between" style="margin-bottom:10px">${tagNivel(l.nivel)}
        <span class="tmeta">${t.icone} ${esc(t.nome).toUpperCase()} · ~${l.min} MIN</span></div>
      <h1>${esc(l.titulo)}</h1>

      <div class="card scan"><h3>◆ Contexto</h3><p style="margin:0">${md(l.contexto)}</p></div>

      <div class="card"><h3>◆ Dados disponíveis</h3>
        ${(l.dados||[]).map(d=>`<div class="li"><div class="dt"></div><div class="grow">
          <b class="mono" style="font-size:.84rem">${esc(d.nome)}</b>
          <div class="mute mono" style="font-size:.76rem;margin-top:2px">${esc(d.colunas)}</div>
        </div></div>`).join('')}
        ${l.amostra?`<pre style="margin-top:12px"><code>${esc(l.amostra)}</code></pre>`:''}
      </div>

      <div class="card tarefa"><h3>▶ Sua tarefa</h3>
        <p>${md(l.tarefa)}</p>
        <div class="mono mute" style="font-size:.66rem;letter-spacing:1.4px;margin:14px 0 8px">CRITÉRIOS DE ACEITE</div>
        ${l.criterios.map(c=>`<div class="li"><div class="dt w"></div>
          <div class="grow" style="font-size:.87rem">${md(c)}</div></div>`).join('')}
      </div>

      <div class="cx atencao"><b>▲ ANTES DE CONTINUAR</b>
        Resolva no seu editor, no banco ou na ferramenta de verdade. Só depois abra as dicas —
        é a tentativa que fixa o aprendizado, não a leitura da resposta.</div>

      <h2>Dicas</h2>
      <div id="dicas"></div>
      <button class="btn blk" id="maisDica">💡 Abrir a primeira dica <span class="mono">(1/${l.dicas.length})</span></button>

      <h2>Gabarito</h2>
      <div id="gab"><button class="btn blk" id="verGab">🔓 Já tentei — ver a solução comentada</button></div>
    `;
    animar();

    const $dicas = $('#dicas'), $mais = $('#maisDica');
    $mais.onclick = ()=>{
      const d = l.dicas[dicasAbertas];
      if (!d) return;
      $dicas.insertAdjacentHTML('beforeend',
        `<div class="cx dica"><b>◈ DICA ${dicasAbertas+1}</b>${md(d)}</div>`);
      dicasAbertas++;
      Store.revelarDica(l.id);
      FX.vibrar('toque');
      if (dicasAbertas >= l.dicas.length){ $mais.disabled = true; $mais.textContent = 'Todas as dicas abertas'; }
      else $mais.innerHTML = `💡 Abrir a próxima dica <span class="mono">(${dicasAbertas+1}/${l.dicas.length})</span>`;
    };

    $('#verGab').onclick = ()=>{
      $('#gab').innerHTML = `
        <pre><code>${esc(l.gabarito)}</code></pre>
        <div class="cx nota"><b>POR QUE ASSIM</b>${md(l.comentario)}</div>
        <div class="card"><h3>⚑ Armadilhas deste exercício</h3>
          ${l.armadilhas.map(a=>`<div class="li"><div class="dt b"></div>
            <div class="grow" style="font-size:.87rem">${md(a)}</div></div>`).join('')}
        </div>
        <div class="card hi"><h3>Como foi?</h3>
          <p class="mute" style="margin-bottom:12px">Sua resposta ajusta o que o app sugere depois. Seja honesto — ninguém está olhando.</p>
          <button class="btn blk" style="margin-bottom:8px" data-av="sozinho">✓ Resolvi sozinho</button>
          <button class="btn blk" style="margin-bottom:8px" data-av="com-dica">◐ Resolvi com as dicas</button>
          <button class="btn blk" data-av="nao-consegui">✕ Não consegui — vou refazer</button>
        </div>`;
      $('#gab').querySelectorAll('[data-av]').forEach(b=>{
        b.onclick = ()=>{
          Store.concluirLab(l.id, b.dataset.av, Date.now()-t0);
          const novas = Engine.avaliarBadges();
          if (b.dataset.av === 'sozinho'){ FX.confete(110); toast('🔬 Laboratório concluído sem dica'); }
          else toast('🔬 Laboratório registrado');
          celebrar(novas);
          setTimeout(()=>location.hash = '#/labs', 900);
        };
      });
      FX.vibrar('toque');
    };
  });

  /* ═══════════════ GUIA RÁPIDO ═══════════════ */
  rota('guia', ([gid])=>{
    const g = GUIA.get(gid);
    if (!g){ toast('Guia não encontrado'); return location.hash = '#/trilhas'; }
    const t = TRILHA.get(g.trilha);
    titulo(g.titulo, 'guia rápido');
    render(`
      <div class="row between" style="margin-bottom:10px">
        <span class="tmeta">📑 GUIA RÁPIDO</span>
        <span class="tmeta">${t.icone} ${esc(t.nome).toUpperCase()}</span></div>
      <h1>${esc(g.titulo)}</h1>
      <p class="sub">${esc(g.resumo)}</p>
      <div class="cx nota">Esta página é para consulta — não precisa decorar. Volte aqui enquanto resolve os laboratórios.</div>
      <div class="aula-corpo">${g.secoes.map(secaoHTML).join('')}</div>
      <div class="g2">
        <button class="btn" data-go="#/trilha/${t.id}">Voltar à trilha</button>
        <button class="btn" data-go="#/labs">🔬 Laboratórios</button>
      </div>
    `);
  });

  /* ═══════════════ ESTUDO GUIADO ═══════════════ */
  function cardModulo(m){
    const t = TRILHA.get(m.trilha);
    /* o módulo de diagnóstico não tem unidades: ele roda sobre os cenários */
    const diag = m.mod === 'diagnostico';
    const total  = diag ? DIAG.total() : m.unidades.length;
    const feitas = diag ? DIAGS.filter(d=>Store.diagFeito(d.id)).length
                        : m.unidades.filter(u => Store.estudoFeito(u.id)).length;
    const pct = total ? Math.round(feitas/total*100) : 0;
    const destino = diag ? '#/diags' : '#/modulo/'+m.id;
    return `<button class="card cbtn mod ${pct===100?'feita':''}" data-go="${destino}">
      <div class="row between" style="margin-bottom:8px">
        <span class="tmeta">MÓDULO ${String(m.num).padStart(2,'0')} · ${t.icone} ${esc(t.nome).toUpperCase()}</span>
        <span class="tmeta">${pct===100?'✓ CONCLUÍDO':feitas+'/'+total}</span>
      </div>
      <div class="tname">${esc(m.nome)}</div>
      <div class="mute" style="font-size:.82rem;margin:5px 0 10px">${esc(m.resumo)}</div>
      <div class="bar"><i data-w="${pct}"></i></div>
    </button>`;
  }

  rota('formacao', ()=>{
    titulo('Formação', 'trilha de engenharia técnica');
    const mods = MODULO.daTrilha('engenharia');
    const totalU = mods.reduce((a,m)=>a+m.unidades.length,0);
    const feitasU = mods.reduce((a,m)=>a+m.unidades.filter(u=>Store.estudoFeito(u.id)).length,0);
    const pct = totalU ? Math.round(feitasU/totalU*100) : 0;
    const diagsFeitos = DIAGS.filter(d=>Store.diagFeito(d.id)).length;
    const prox = mods.flatMap(m=>m.unidades).find(u=>!Store.estudoFeito(u.id));

    render(`
      <h1>Formação em<br><span class="gradtxt">Engenharia Técnica</span></h1>
      <p class="sub">O caminho completo, em ordem. Cada unidade tem <b>texto</b>, <b>caso de uso real</b> e uma <b>pergunta de raciocínio</b> — e a correção explica onde o raciocínio falhou, não só qual era a resposta.</p>

      <div class="card hi">
        <div class="row" style="gap:16px">
          ${Charts.dial(pct, {tam:104, rotulo:'formação'})}
          <div class="grow">
            <div class="mono" style="font-size:.72rem;color:var(--cy);letter-spacing:1.6px">PROGRESSO</div>
            <div style="font-size:1.1rem;font-weight:650;margin:4px 0">${feitasU} de ${totalU} unidades</div>
            <div class="mute mono" style="font-size:.7rem">${mods.length} módulos · ${DIAG.total()} diagnósticos · ${diagsFeitos} resolvidos</div>
          </div>
        </div>
      </div>

      ${prox ? `<button class="btn p blk" style="margin-bottom:18px" data-go="#/estudo/${prox.id}">▶ Continuar: ${esc(prox.titulo)}</button>` : ''}

      <h2>Módulos</h2>
      ${mods.map(cardModulo).join('')}

      <h2>Treino de diagnóstico</h2>
      <button class="card cbtn" data-go="#/diags">
        <div class="row"><div class="tico" style="--gl:#ff547088">🔎</div><div class="grow">
          <div class="tname">Investigação de problemas</div>
          <div class="tmeta">${DIAG.total()} CENÁRIOS · ${diagsFeitos} RESOLVIDOS</div></div><span class="mute">→</span></div>
      </button>

      <h2>Referência</h2>
      ${GUIA.daTrilha('engenharia').map(g=>`<button class="card cbtn" data-go="#/guia/${g.id}">
          <div class="row"><div class="tico" style="--gl:#00e5ff88">📑</div><div class="grow">
            <div class="tname">${esc(g.titulo)}</div>
            <div class="tmeta">${esc(g.resumo).toUpperCase()}</div></div><span class="mute">→</span></div>
        </button>`).join('')}
    `);
  });

  rota('modulo', ([mid])=>{
    const m = MODULO.get(mid); if (!m) return location.hash = '#/formacao';
    titulo(m.nome, 'módulo ' + m.num);
    const feitas = m.unidades.filter(u=>Store.estudoFeito(u.id)).length;
    render(`
      <div class="mono mute" style="letter-spacing:2.2px;font-size:.62rem">MÓDULO ${String(m.num).padStart(2,'0')}</div>
      <h1>${esc(m.nome)}</h1>
      <p class="sub">${esc(m.resumo)}</p>
      <div class="bar" style="margin-bottom:18px"><i data-w="${m.unidades.length?Math.round(feitas/m.unidades.length*100):0}"></i></div>

      <h2>Unidades</h2>
      ${m.unidades.map((u,i)=>{
        const ok = Store.estudoFeito(u.id), visto = Store.estudoVisto(u.id);
        return `<button class="card cbtn unid ${ok?'feita':''}" data-go="#/estudo/${u.id}">
          <div class="row">
            <div class="unum ${ok?'ok':''}">${ok?'✓':i+1}</div>
            <div class="grow">
              <div class="tname">${esc(u.titulo)}</div>
              <div class="tmeta">${ok?'CONCLUÍDA':visto?'EM ANDAMENTO':'NÃO INICIADA'}</div>
            </div><span class="mute">→</span>
          </div></button>`;
      }).join('')}

      <div class="card leve"><h3>◆ O que este módulo consolida</h3>
        ${m.consolidado.map(x=>`<div class="li"><div class="dt"></div>
          <div class="grow" style="font-size:.89rem">${md(x)}</div></div>`).join('')}
      </div>
      <button class="btn blk" data-go="#/formacao">Voltar à formação</button>
    `);
  });

  /* leitor de uma unidade de estudo: texto → caso → pergunta */
  rota('estudo', ([uid])=>{
    const achado = ESTUDO.unidade(uid); if (!achado) return location.hash = '#/formacao';
    const u = achado.u, m = achado.m;
    const idx = m.unidades.findIndex(x=>x.id===uid);
    const prox = m.unidades[idx+1];
    titulo(u.titulo, 'módulo ' + m.num + ' · unidade ' + (idx+1));

    const ordem = Engine.embaralhar(u.q.ops.map((_,k)=>k));
    let respondido = false;

    view.className = 'view stg';
    view.innerHTML = `
      <div class="lprog"><i id="lprog"></i></div>
      <div class="row between" style="margin-bottom:10px">
        <span class="tmeta">MÓDULO ${String(m.num).padStart(2,'0')} · UNIDADE ${idx+1}/${m.unidades.length}</span>
        <span class="tmeta">${Store.estudoFeito(u.id)?'✓ CONCLUÍDA':''}</span>
      </div>
      <h1>${esc(u.titulo)}</h1>

      <div class="aula-corpo">${u.secoes
        ? u.secoes.map(secaoHTML).join('')
        : u.texto.map(p=>'<p>'+md(p)+'</p>').join('')}</div>

      <div class="card caso">
        <div class="mono" style="font-size:.64rem;letter-spacing:1.8px;color:var(--am);margin-bottom:8px">▸ CASO DE USO</div>
        <h3>${esc(u.caso.t)}</h3>
        <p style="margin:0">${md(u.caso.p)}</p>
      </div>

      <div class="card pergunta">
        <div class="mono" style="font-size:.64rem;letter-spacing:1.8px;color:var(--vi);margin-bottom:9px">▸ SUA VEZ</div>
        <p style="font-size:1rem;font-weight:550">${md(u.q.pergunta)}</p>
        <div id="ops" style="margin-top:14px"></div>
        <div id="fb"></div>
      </div>
      <div id="nav"></div>
    `;
    animar();

    const $ops = $('#ops');
    $ops.innerHTML = ordem.map((oi,pos)=>
      `<button class="opt" data-oi="${oi}"><span class="k">${LETRA[pos]}</span><span class="tx">${md(u.q.ops[oi].t)}</span></button>`).join('');

    $ops.addEventListener('click', e=>{
      const b = e.target.closest('.opt'); if (!b || respondido) return;
      const oi = +b.dataset.oi, op = u.q.ops[oi], certo = !!op.ok;
      FX.vibrar(certo ? 'ok' : 'erro');
      Store.registrarEstudo(u.id, certo);

      if (certo){
        respondido = true;
        $ops.querySelectorAll('.opt').forEach(el=>{
          el.disabled = true;
          if (+el.dataset.oi === oi) el.classList.add('ok');
        });
        $('#fb').innerHTML = `<div class="fb y"><b class="h">◈ CORRETO</b>${md(op.fb)}
          <div class="why"><b>POR QUE ISSO IMPORTA</b><br>${md(u.q.reforco)}</div></div>`;
        const novas = Engine.avaliarBadges();
        $('#nav').innerHTML = prox
          ? `<button class="btn p blk" style="margin-bottom:10px" data-go="#/estudo/${prox.id}">Próxima unidade →</button>
             <button class="btn blk" data-go="#/modulo/${m.id}">Voltar ao módulo</button>`
          : `<div class="card leve"><h3>◆ Módulo ${m.num} consolidado</h3>
              ${m.consolidado.map(x=>`<div class="li"><div class="dt"></div><div class="grow" style="font-size:.89rem">${md(x)}</div></div>`).join('')}
             </div><button class="btn p blk" style="margin-bottom:10px" data-go="#/formacao">Voltar à formação</button>`;
        if (novas.length) celebrar(novas);
      } else {
        b.classList.add('no');
        b.disabled = true;
        $('#fb').innerHTML = `<div class="fb n"><b class="h">✕ AINDA NÃO</b>${md(op.fb)}
          <div class="why">Leia o retorno acima e escolha outra alternativa — a ideia é entender, não adivinhar.</div></div>`;
      }
      $('#fb').scrollIntoView({behavior:'smooth', block:'nearest'});
    });

    const barra = $('#lprog');
    const aoRolar = ()=>{
      const h = document.documentElement.scrollHeight - innerHeight;
      barra.style.width = (h > 0 ? Math.min(100, scrollY/h*100) : 100) + '%';
    };
    addEventListener('scroll', aoRolar, {passive:true});
    aoRolar();
  });

  /* ═══════════════ DIAGNÓSTICO ═══════════════ */
  rota('diags', ()=>{
    titulo('Diagnóstico', 'treino de investigação');
    render(`<h1>Treino de diagnóstico</h1>
      <p class="sub">Aqui não se aprende conceito novo: treina-se <b>raciocínio de investigação</b>. Você recebe um sintoma e responde por onde começaria a procurar — e a correção avalia o seu caminho, não só a causa.</p>
      ${DIAGS.map(d=>{
        const feito = Store.diagFeito(d.id);
        return `<button class="card cbtn diag ${feito?'feita':''}" data-go="#/diag/${d.id}">
          <div class="row between" style="margin-bottom:8px">${tagNivel(d.nivel)}
            <span class="tmeta">${feito?'✓ RESOLVIDO':'SINTOMA'}</span></div>
          <div class="tname">${esc(d.titulo)}</div>
          <div class="mute" style="font-size:.82rem;margin-top:5px">${esc(d.sintoma).slice(0,110)}…</div>
        </button>`;
      }).join('')}`);
  });

  rota('diag', ([id])=>{
    const d = DIAG.get(id); if (!d) return location.hash = '#/diags';
    titulo(d.titulo, 'diagnóstico');
    const ordem = Engine.embaralhar(d.ops.map((_,k)=>k));
    let respondido = false;

    view.className = 'view stg';
    view.innerHTML = `
      <div class="row between" style="margin-bottom:10px">${tagNivel(d.nivel)}
        <span class="tmeta">🔎 DIAGNÓSTICO</span></div>
      <h1>${esc(d.titulo)}</h1>
      <div class="card sintoma">
        <div class="mono" style="font-size:.64rem;letter-spacing:1.8px;color:var(--rd);margin-bottom:8px">▸ SINTOMA</div>
        <p style="margin:0">${md(d.sintoma)}</p>
      </div>
      <div class="card pergunta">
        <p style="font-size:1rem;font-weight:550;margin-bottom:6px">${md(d.pergunta)}</p>
        <p class="mute" style="margin-bottom:12px">Não responda a causa — responda o <b>caminho</b>: qual camada checar primeiro e por quê.</p>
        <div id="ops"></div><div id="fb"></div>
      </div>
      <div id="final"></div>
    `;
    animar();

    const $ops = $('#ops');
    $ops.innerHTML = ordem.map((oi,pos)=>
      `<button class="opt" data-oi="${oi}"><span class="k">${LETRA[pos]}</span><span class="tx">${md(d.ops[oi].t)}</span></button>`).join('');

    $ops.addEventListener('click', e=>{
      const b = e.target.closest('.opt'); if (!b || respondido) return;
      respondido = true;
      const oi = +b.dataset.oi, op = d.ops[oi], certo = !!op.ok;
      FX.vibrar(certo ? 'ok' : 'erro');
      Store.registrarDiag(d.id, certo);
      $ops.querySelectorAll('.opt').forEach(el=>{
        el.disabled = true;
        const i = +el.dataset.oi;
        if (d.ops[i].ok) el.classList.add(i === oi ? 'ok' : 'rev');
        else if (i === oi) el.classList.add('no');
      });
      $('#fb').innerHTML = `<div class="fb ${certo?'y':'n'}"><b class="h">${certo?'◈ BOM CAMINHO':'✕ CAMINHO MAIS LONGO'}</b>${md(op.fb)}</div>`;
      $('#final').innerHTML = `
        <div class="card"><h3>🎯 Causa mais provável</h3><p style="margin:0">${md(d.causa)}</p></div>
        <div class="card"><h3>🧭 Caminho ideal de investigação</h3>
          <ol class="passos">${d.caminho.map(x=>`<li>${md(x)}</li>`).join('')}</ol></div>
        <div class="cx dica"><b>◈ A LIÇÃO</b>${md(d.licao)}</div>
        <button class="btn p blk" data-go="#/diags">Próximo cenário</button>`;
      $('#fb').scrollIntoView({behavior:'smooth', block:'nearest'});
      const novas = Engine.avaliarBadges(); if (novas.length) celebrar(novas);
    });
  });

  /* ═══════════════ LER CÓDIGO ═══════════════ */
  const LING = {
    sql:{n:'SQL', e:'🗄️'}, dax:{n:'DAX / Power BI', e:'📊'}, git:{n:'Git', e:'🔀'},
    python:{n:'Python', e:'🐍'}, salesforce:{n:'Salesforce', e:'☁️'}, tableau:{n:'Tableau', e:'📈'}
  };

  rota('ler', ()=>{
    titulo('Ler código', LEITURA.total() + ' trechos');
    let out = `<h1>Ler código</h1>
      <p class="sub">"O que este trecho retorna?" — a habilidade de executar código mentalmente antes de rodar. É o que separa quem revisa de quem só executa.</p>`;
    LEITURA.linguagens().forEach(ling=>{
      const meta = LING[ling] || {n:ling, e:'◇'};
      out += `<h2>${meta.e} ${meta.n}</h2>`;
      out += LEITURA.daLing(ling).map(l=>{
        const ok = Store.leituraFeita(l.id);
        return `<button class="card cbtn ler ${ok?'feita':''}" data-go="#/lercod/${l.id}">
          <div class="row between" style="margin-bottom:8px">${tagNivel(l.nivel)}
            <span class="tmeta">${ok?'✓ ACERTOU':'PREVER SAÍDA'}</span></div>
          <div class="tname">${esc(l.titulo)}</div>
        </button>`;
      }).join('');
    });
    render(out);
  });

  rota('lercod', ([id])=>{
    const l = LEITURA.get(id); if (!l) return location.hash = '#/ler';
    const meta = LING[l.ling] || {n:l.ling, e:'◇'};
    titulo(l.titulo, 'ler código · ' + meta.n);
    const ordem = Engine.embaralhar(l.ops.map((_,k)=>k));
    let respondido = false;

    view.className = 'view stg';
    view.innerHTML = `
      <div class="row between" style="margin-bottom:10px">${tagNivel(l.nivel)}
        <span class="tmeta">${meta.e} ${meta.n.toUpperCase()}</span></div>
      <h1>${esc(l.titulo)}</h1>
      ${l.contexto?`<div class="card">
        <div class="mono" style="font-size:.64rem;letter-spacing:1.8px;color:var(--cy);margin-bottom:8px">▸ DADOS DE ENTRADA</div>
        <pre style="margin:0"><code>${esc(l.contexto)}</code></pre></div>`:''}
      <div class="mono mute" style="font-size:.64rem;letter-spacing:1.8px;margin:16px 0 8px">▸ CÓDIGO</div>
      <pre><code>${esc(l.codigo)}</code></pre>
      <div class="card pergunta">
        <p style="font-size:1rem;font-weight:550;margin-bottom:4px">${md(l.pergunta)}</p>
        <p class="mute" style="margin-bottom:12px">Execute mentalmente antes de escolher.</p>
        <div id="ops"></div><div id="fb"></div>
      </div>
      <div id="final"></div>
    `;
    animar();

    const $ops = $('#ops');
    $ops.innerHTML = ordem.map((oi,pos)=>
      `<button class="opt" data-oi="${oi}"><span class="k">${LETRA[pos]}</span><span class="tx">${md(l.ops[oi].t)}</span></button>`).join('');

    $ops.addEventListener('click', e=>{
      const b = e.target.closest('.opt'); if (!b || respondido) return;
      respondido = true;
      const oi = +b.dataset.oi, op = l.ops[oi], certo = !!op.ok;
      FX.vibrar(certo ? 'ok' : 'erro');
      Store.registrarLeitura2(l.id, certo);
      $ops.querySelectorAll('.opt').forEach(el=>{
        el.disabled = true;
        const i = +el.dataset.oi;
        if (l.ops[i].ok) el.classList.add(i === oi ? 'ok' : 'rev');
        else if (i === oi) el.classList.add('no');
      });
      $('#fb').innerHTML = `<div class="fb ${certo?'y':'n'}"><b class="h">${certo?'◈ CORRETO':'✕ NÃO É ISSO'}</b>${md(op.fb)}</div>`;
      $('#final').innerHTML = `
        <div class="card"><h3>▶ Execução passo a passo</h3>
          <ol class="passos">${l.execucao.map(x=>`<li>${md(x)}</li>`).join('')}</ol></div>
        <div class="cx dica"><b>◈ A LIÇÃO</b>${md(l.licao)}</div>
        <button class="btn p blk" data-go="#/ler">Outro trecho</button>`;
      $('#fb').scrollIntoView({behavior:'smooth', block:'nearest'});
      const novas = Engine.avaliarBadges(); if (novas.length) celebrar(novas);
    });
  });

  /* ═══════════════ CARREIRA ═══════════════ */
  rota('carreira', ([alvo])=>{
    titulo('Carreira', 'júnior · pleno · sênior');
    const atual = alvo || Store.state.nivelAlvo || 'junior';
    const n = NIVEL.get(atual) || NIVEIS_CARREIRA[0];
    render(`
      <h1>O que cada nível faz</h1>
      <p class="sub">Nível não é tempo de casa — é comportamento observável. Veja o que se espera, o que trava e o que faz avançar.</p>

      <div class="wrap" style="margin-bottom:18px">
        ${NIVEIS_CARREIRA.map(x=>`<button class="chip ${x.id===atual?'on':''}" data-go="#/carreira/${x.id}">${x.em} ${esc(x.nome)}</button>`).join('')}
      </div>

      <div class="card hi">
        <div class="rank">
          <div class="rank-em" style="color:${n.cor}">${n.em}</div>
          <div class="grow">
            <div class="rank-nm" style="color:${n.cor}">${esc(n.nome)}</div>
            <div class="rank-xp">${esc(n.frase)}</div>
          </div>
        </div>
        <p style="margin:12px 0 0;font-size:.93rem">${md(n.resumo)}</p>
      </div>

      <div class="aula-corpo">${n.secoes.map(secaoHTML).join('')}</div>

      <div class="card"><h3>◆ Autoavaliação honesta</h3>
        <p class="mute" style="margin-bottom:12px">Marque o que descreve você hoje. Serve para se localizar, não para pontuação.</p>
        ${n.autoavaliacao.map((x,i)=>`<label class="autoav"><input type="checkbox" data-av="${i}"><span>${md(x)}</span></label>`).join('')}
      </div>

      <button class="btn p blk" style="margin-bottom:10px" data-go="#/formacao">Ir para a formação técnica</button>
      <button class="btn blk" data-go="#/home">Voltar ao início</button>
    `);
    if (alvo) Store.definirNivelAlvo(alvo);
  });

  /* ═══════════════ LISTA DE CASOS ═══════════════ */
  rota('casos', ()=>{
    titulo('Estudos de caso', `${TRILHA.totalCasos()} cenários`);
    let out = `<h1>Estudos de caso</h1>
      <p class="sub">Briefing de empresa, decisões em sequência e crítica de cada escolha — como numa consultoria.</p>`;
    TRILHAS.forEach(t=>{
      if (!t.casos.length) return;
      out += `<h2>${t.icone} ${esc(t.nome)}</h2>` + t.casos.map(c=>`
        <button class="card cbtn" data-go="#/caso/${t.id}/${c.id}">
          <div class="row between" style="margin-bottom:8px">${tagNivel(c.nivel)}
            <span class="tmeta">${Store.casoFeito(c.id)?'✓ CONCLUÍDO':c.etapas.length+' DECISÕES'}</span></div>
          <div class="tname">${esc(c.titulo)}</div>
          <div class="tmeta" style="margin-top:3px">${esc(c.empresa)}</div>
        </button>`).join('');
    });
    render(out);
  });

  /* ═══════════════ QUIZ ═══════════════ */
  rota('quiz', ([alvo, nivelStr, nStr, modulo])=>{
    const nivel = parseInt(nivelStr||'0',10), n = parseInt(nStr||'8',10);
    let questoes, trilha = null;

    if (alvo === 'misto'){ questoes = Engine.quizMisto(n, nivel); titulo('Quiz relâmpago','modo misto'); }
    else if (alvo === 'erros'){
      questoes = Engine.embaralhar(Engine.errosDoUsuario().map(e=>e.q)).slice(0,n);
      titulo('Revisão de erros','fila de correção');
    } else {
      trilha = TRILHA.get(alvo); if (!trilha) return location.hash = '#/trilhas';
      questoes = Engine.selecionar(trilha, {nivel, n, modulo: modulo||null});
      titulo(trilha.nome, modulo ? 'módulo: '+modulo : 'sessão adaptativa');
    }
    if (!questoes.length){
      render(`<div class="empty"><div class="e">✓</div><p>Nada para treinar aqui agora.</p>
        <button class="btn p" data-go="#/home" style="margin-top:14px">Voltar ao início</button></div>`);
      return;
    }
    rodarQuiz(questoes, trilha);
  });

  let atalhoQuiz = null;   // handler de teclado ativo durante a sessão

  function rodarQuiz(questoes, trilha, licao){
    let i = 0, acertos = 0, combo = 0, comboMax = 0;
    const marcas = questoes.map(()=>'');
    const t0 = Date.now();

    function tela(){
      const q = questoes[i];
      const dono = trilha || TRILHA.questao(q.id).trilha;
      const ordemOps = Engine.embaralhar(q.ops.map((_,k)=>k));
      let selecao = q.tipo === 'ordem' ? ordemOps.slice() : [];
      let respondido = false;

      view.className = 'view';
      view.innerHTML = `
        <div class="hud">
          <div class="pips">${questoes.map((_,k)=>`<i class="${marcas[k]}${k===i?' c':''}"></i>`).join('')}</div>
          ${combo >= 2 ? `<span class="combo ${combo>=5?'hot':''}">▲ x${combo}</span>` : ''}
        </div>
        <div class="qmeta">
          <span>${dono.icone} ${esc(dono.nome).toUpperCase()} · ${esc(q.mod).toUpperCase()}</span>
          ${tagNivel(q.nivel)}
        </div>
        <div class="card qcard"><p style="margin:0;font-size:1.02rem">${md(q.q)}</p></div>
        ${q.tipo==='multi'?'<div class="mono mute" style="margin:-4px 0 11px">▸ SELECIONE TODAS AS CORRETAS</div>':''}
        ${q.tipo==='ordem'?'<div class="mono mute" style="margin:-4px 0 11px">▸ ORDENE OS PASSOS COM ▲ ▼</div>':''}
        <div id="ops"></div><div id="fb"></div>
        <button class="btn p blk" id="acao" disabled>Responder <span class="kbd">↵</span></button>
        <div class="mono mute" style="text-align:center;margin-top:10px;font-size:.64rem">
          QUESTÃO ${i+1}/${questoes.length} · ${acertos} ACERTO(S)
        </div>
      `;
      const $ops = $('#ops'), $fb = $('#fb'), $acao = $('#acao');

      function pintar(){
        if (q.tipo === 'ordem'){
          $ops.innerHTML = selecao.map((oi,pos)=>`
            <div class="ord" data-pos="${pos}">
              <div class="n">${pos+1}</div><div class="tx">${md(q.ops[oi])}</div>
              <div class="mv">
                <button data-mv="${pos}" data-d="-1" ${pos===0?'disabled':''}>▲</button>
                <button data-mv="${pos}" data-d="1" ${pos===selecao.length-1?'disabled':''}>▼</button>
              </div></div>`).join('');
          $acao.disabled = false;
        } else {
          $ops.innerHTML = ordemOps.map((oi,pos)=>`
            <button class="opt" data-oi="${oi}" aria-pressed="${selecao.includes(oi)}">
              <span class="k">${LETRA[pos]}</span><span class="tx">${md(q.ops[oi])}</span>
            </button>`).join('');
          $acao.disabled = !selecao.length;
        }
      }
      pintar();

      function escolher(oi){
        if (respondido) return;
        FX.vibrar('toque');
        if (q.tipo === 'multi')
          selecao = selecao.includes(oi) ? selecao.filter(x=>x!==oi) : selecao.concat(oi);
        else selecao = [oi];
        pintar();
      }

      $ops.addEventListener('click', e=>{
        if (respondido) return;
        const mv = e.target.closest('[data-mv]');
        if (mv){
          const pos = +mv.dataset.mv, np = pos + (+mv.dataset.d);
          if (np < 0 || np >= selecao.length) return;
          [selecao[pos], selecao[np]] = [selecao[np], selecao[pos]];
          FX.vibrar('toque'); pintar();
          const alvo = $ops.querySelector(`[data-pos="${np}"]`);
          if (alvo){ alvo.classList.add('mvd'); setTimeout(()=>alvo.classList.remove('mvd'), 380); }
          return;
        }
        const o = e.target.closest('.opt'); if (o) escolher(+o.dataset.oi);
      });

      const avaliar = () =>
        q.tipo === 'ordem' ? selecao.every((oi,pos)=>oi===pos)
      : q.tipo === 'multi' ? selecao.slice().sort().join(',') === q.ok.slice().sort().join(',')
      : selecao[0] === q.ok;

      function agir(){
        if (!respondido){
          respondido = true;
          const certo = avaliar();
          if (certo){ acertos++; combo++; comboMax = Math.max(comboMax, combo); }
          else combo = 0;
          marcas[i] = certo ? 'd' : 'f';
          Store.registrar(q.id, certo, dono.id, certo ? combo : 0);
          FX.vibrar(certo ? 'ok' : 'erro');
          if (certo && combo >= 5){
            const r = $acao.getBoundingClientRect();
            FX.confete(38, {x:r.left+r.width/2, y:r.top});
          }

          if (q.tipo === 'ordem'){
            $ops.innerHTML = q.ops.map((txt,pos)=>`
              <div class="ord" style="border-color:${selecao[pos]===pos?'rgba(0,255,163,.7)':'rgba(255,84,112,.6)'}">
                <div class="n">${pos+1}</div><div class="tx">${md(txt)}</div></div>`).join('');
          } else {
            $ops.querySelectorAll('.opt').forEach(el=>{
              const oi = +el.dataset.oi;
              const correta = q.tipo==='multi' ? q.ok.includes(oi) : oi === q.ok;
              const marcada = selecao.includes(oi);
              el.disabled = true;
              if (marcada && correta) el.classList.add('ok');
              else if (marcada) el.classList.add('no');
              else if (correta) el.classList.add('rev');
            });
          }
          $fb.innerHTML = `<div class="fb ${certo?'y':'n'}">
            <b class="h">${certo?'◈ CORRETO'+(combo>=3?` · COMBO x${combo}`:''):'✕ INCORRETO'}</b>
            ${md(q.exp)}
            ${q.erro?`<div class="why"><b>⚑ ERRO COMUM</b><br>${md(q.erro)}</div>`:''}
          </div>`;
          $fb.scrollIntoView({behavior:'smooth', block:'nearest'});
          $acao.innerHTML = (i === questoes.length-1 ? 'Ver resultado' : 'Próxima') + ' <span class="kbd">↵</span>';
          $acao.disabled = false;
        } else {
          i++; i < questoes.length ? tela() : final();
        }
      }
      $acao.onclick = agir;

      /* atalhos: 1-6 escolhe, Enter confirma */
      atalhoQuiz = e => {
        if (e.key === 'Enter'){ if (!$acao.disabled) agir(); return; }
        const n = parseInt(e.key,10);
        if (n >= 1 && n <= ordemOps.length && q.tipo !== 'ordem') escolher(ordemOps[n-1]);
      };
    }

    function final(){
      atalhoQuiz = null;
      const ms = Date.now() - t0;
      const pct = Math.round(acertos/questoes.length*100);
      Store.registrarSessao(trilha ? trilha.id : 'misto', acertos, questoes.length, ms);
      if (trilha) Store.marcarPlano(Store.hoje(), trilha.id);
      if (licao)  Store.registrarPratica(licao.id, acertos, questoes.length);
      const novas = Engine.avaliarBadges();
      const rk = Engine.rank();
      const aulaOk = licao ? Store.licaoConcluida(licao.id) : false;
      titulo('Resultado', licao ? 'prática da aula' : 'sessão encerrada');

      const msg = licao
        ? (aulaOk ? 'Aula concluída. O conteúdo fixou.'
                  : 'Ainda não fechou 60% — vale reler a aula e repetir.')
        : pct>=80 ? 'Domínio sólido. Suba de nível.'
        : pct>=50 ? 'Base boa — revise os pontos que falharam.'
        : 'Vale reler o material antes de repetir.';

      view.className = 'view stg';
      view.innerHTML = `
        <div style="text-align:center;padding:10px 0 4px">
          ${Charts.dial(pct, {tam:150, rotulo:'acerto', esp:11})}
          <h1 style="margin-top:16px">${acertos} de ${questoes.length}</h1>
          <p class="sub">${msg}</p>
        </div>
        <div class="kpi">
          <div><b data-count="${comboMax}" data-suf=""></b><small>combo máx</small></div>
          <div><b data-count="${Math.round(ms/1000/questoes.length)}" data-suf="s"></b><small>por questão</small></div>
          <div><b data-count="${Store.state.xp}" data-suf=""></b><small>xp total</small></div>
        </div>
        <div class="card">
          <div class="row between" style="margin-bottom:9px">
            <span class="mono mute" style="font-size:.66rem">${rk.em} ${rk.nome.toUpperCase()}</span>
            <span class="mono mute" style="font-size:.66rem">${rk.prox?rk.falta+' XP P/ '+rk.prox.toUpperCase():'MÁXIMO'}</span>
          </div>
          <div class="bar ok"><i data-w="${rk.pct}"></i></div>
        </div>
        ${novas.length?`<div class="card"><h3>Conquistas</h3><div class="bgrid" style="margin-top:10px">
          ${novas.map(b=>`<div class="bdg got"><span>${b.icone}</span><small>${esc(b.nome)}</small></div>`).join('')}
        </div></div>`:''}
        <div class="card">
          <h3>Revisão da sessão</h3>
          ${questoes.map((q,k)=>`<div class="li">
            <div class="dt ${marcas[k]==='f'?'b':''}"></div>
            <div class="grow"><div style="font-size:.87rem">${md(q.q)}</div>
            <div class="mute mono">${marcas[k]==='f'?'ERROU · FOI PARA A FILA DE REVISÃO':'ACERTOU'}</div></div>
          </div>`).join('')}
        </div>
        ${licao ? `<div class="card ${aulaOk?'hi':''}">
          <h3>${aulaOk?'🎓 Aula concluída':'📖 Aula ainda em aberto'}</h3>
          <p class="mute" style="margin-bottom:12px">${esc(licao.titulo)}</p>
          <div class="g2">
            <button class="btn" data-go="#/licao/${trilha.id}/${licao.id}">Reler a aula</button>
            <button class="btn" data-go="#/aulas">Outras aulas</button>
          </div></div>` : ''}
        <button class="btn p blk" style="margin-bottom:10px" id="rep">${licao?'Refazer a prática':'Nova sessão'}</button>
        <button class="btn blk" data-go="#/home">Voltar ao início</button>
      `;
      animar();
      $('#rep').onclick = () => navegar();
      if (pct >= 80) FX.confete(110);
      celebrar(novas);
    }

    tela();
  }

  /* ═══════════════ ESTUDO DE CASO ═══════════════ */
  rota('caso', ([tid, cid])=>{
    const t = TRILHA.get(tid); if (!t) return location.hash = '#/trilhas';
    const c = t.casos.find(x=>x.id===cid); if (!c) return location.hash = '#/trilha/'+tid;
    titulo(c.titulo, 'estudo de caso');

    render(`
      <div class="row between" style="margin-bottom:10px">${tagNivel(c.nivel)}
        <span class="tmeta">${t.icone} ${esc(t.nome).toUpperCase()}</span></div>
      <h1>${esc(c.titulo)}</h1>
      <p class="sub mono" style="font-size:.75rem">${esc(c.empresa)}</p>
      <div class="card scan"><p style="margin:0">${md(c.cenario)}</p></div>
      <div class="brief">
        <b class="mono" style="font-size:.68rem;letter-spacing:1.6px">▸ DADOS DO CONTEXTO</b>
        <ul>${c.dados.map(d=>`<li>${md(d)}</li>`).join('')}</ul>
      </div>
      <p class="mute mono" style="font-size:.7rem">${c.etapas.length} DECISÕES · CRÍTICA APÓS CADA UMA</p>
      <button class="btn p blk" id="ir">Iniciar o caso</button>
    `);
    $('#ir').onclick = () => rodarCaso(t, c);
  });

  function rodarCaso(t, c){
    let i = 0, acertos = 0;
    const marcas = c.etapas.map(()=>'');
    const t0 = Date.now();

    function etapa(){
      const e = c.etapas[i];
      const ordemOps = Engine.embaralhar(e.ops.map((_,k)=>k));
      let selecao = [], respondido = false;

      view.className = 'view';
      view.innerHTML = `
        <div class="steps">${c.etapas.map((_,k)=>`<i class="${marcas[k]}${k===i?' c':''}">${k+1}</i>`).join('')}</div>
        <div class="qmeta"><span>${esc(c.titulo).toUpperCase()}</span><span>${i+1}/${c.etapas.length}</span></div>
        <div class="card qcard"><p style="margin:0;font-size:1.02rem">${md(e.q)}</p></div>
        ${e.tipo==='multi'?'<div class="mono mute" style="margin:-4px 0 11px">▸ SELECIONE TODAS AS CORRETAS</div>':''}
        <div id="ops"></div><div id="fb"></div>
        <button class="btn p blk" id="acao" disabled>Decidir <span class="kbd">↵</span></button>
      `;
      const $ops = $('#ops'), $fb = $('#fb'), $acao = $('#acao');

      const pintar = () => {
        $ops.innerHTML = ordemOps.map((oi,pos)=>`
          <button class="opt" data-oi="${oi}" aria-pressed="${selecao.includes(oi)}">
            <span class="k">${LETRA[pos]}</span><span class="tx">${md(e.ops[oi])}</span>
          </button>`).join('');
        $acao.disabled = !selecao.length;
      };
      pintar();

      function escolher(oi){
        if (respondido) return;
        FX.vibrar('toque');
        if (e.tipo === 'multi')
          selecao = selecao.includes(oi) ? selecao.filter(x=>x!==oi) : selecao.concat(oi);
        else selecao = [oi];
        pintar();
      }
      $ops.addEventListener('click', ev=>{
        const o = ev.target.closest('.opt'); if (o) escolher(+o.dataset.oi);
      });

      function agir(){
        if (!respondido){
          respondido = true;
          const certo = e.tipo==='multi'
            ? selecao.slice().sort().join(',') === e.ok.slice().sort().join(',')
            : selecao[0] === e.ok;
          if (certo) acertos++;
          marcas[i] = certo ? 'd' : 'f';
          FX.vibrar(certo ? 'ok' : 'erro');
          $ops.querySelectorAll('.opt').forEach(el=>{
            const oi = +el.dataset.oi;
            const correta = e.tipo==='multi' ? e.ok.includes(oi) : oi === e.ok;
            el.disabled = true;
            if (selecao.includes(oi) && correta) el.classList.add('ok');
            else if (selecao.includes(oi)) el.classList.add('no');
            else if (correta) el.classList.add('rev');
          });
          $fb.innerHTML = `<div class="fb ${certo?'y':'n'}">
            <b class="h">${certo?'◈ BOA DECISÃO':'✕ DECISÃO ARRISCADA'}</b>${md(e.exp)}</div>`;
          $fb.scrollIntoView({behavior:'smooth', block:'nearest'});
          $acao.innerHTML = (i===c.etapas.length-1?'Fechar o caso':'Próxima decisão') + ' <span class="kbd">↵</span>';
        } else { i++; i < c.etapas.length ? etapa() : fechar(); }
      }
      $acao.onclick = agir;
      atalhoQuiz = ev => {
        if (ev.key === 'Enter'){ if (!$acao.disabled) agir(); return; }
        const n = parseInt(ev.key,10);
        if (n >= 1 && n <= ordemOps.length) escolher(ordemOps[n-1]);
      };
    }

    function fechar(){
      atalhoQuiz = null;
      const ms = Date.now() - t0;
      Store.registrarCaso(c.id, acertos, c.etapas.length, ms);
      Store.marcarPlano(Store.hoje(), t.id);
      const novas = Engine.avaliarBadges();
      const pct = Math.round(acertos/c.etapas.length*100);
      titulo('Caso concluído', esc(t.nome));

      view.className = 'view stg';
      view.innerHTML = `
        <div style="text-align:center;padding:8px 0">
          ${Charts.dial(pct, {tam:150, rotulo:'decisões', esp:11})}
          <h1 style="margin-top:16px">Caso concluído</h1>
          <p class="sub">${acertos} de ${c.etapas.length} decisões acertadas em ${Math.round(ms/60000)} min</p>
        </div>
        <div class="card"><h3>◆ Entregável esperado</h3><p style="margin:0">${md(c.entregavel)}</p></div>
        <div class="card"><h3>◆ Checklist do sênior</h3>
          ${c.checklist.map(x=>`<div class="li"><div class="dt"></div>
            <div class="grow" style="font-size:.89rem">${md(x)}</div></div>`).join('')}</div>
        ${novas.length?`<div class="card"><h3>Conquistas</h3><div class="bgrid" style="margin-top:10px">
          ${novas.map(b=>`<div class="bdg got"><span>${b.icone}</span><small>${esc(b.nome)}</small></div>`).join('')}
        </div></div>`:''}
        <button class="btn p blk" style="margin-bottom:10px" data-go="#/trilha/${t.id}">Voltar à trilha</button>
        <button class="btn blk" data-go="#/casos">Outros casos</button>
      `;
      animar();
      FX.confete(pct >= 70 ? 130 : 60);
      celebrar(novas);
    }
    etapa();
  }

  /* ═══════════════ SEMANA ═══════════════ */
  rota('semana', ()=>{
    titulo('Plano semanal', 'rotação entre áreas');
    const plano = Engine.planoSemanal();
    render(`<h1>Trilha da semana</h1>
      <p class="sub">Rotação planejada: um bloco de <b>foco</b> (8 questões) e um de <b>revisão</b> (5) por dia. Sábado é nuvem; domingo consolida e limpa a fila de erros.</p>
      ${plano.map(d=>`
        <div class="card ${d.hoje?'hi':''}">
          <div class="row between" style="margin-bottom:8px">
            <b class="mono" style="letter-spacing:1.4px;font-size:.8rem">${d.dia.toUpperCase()}${d.hoje?' · HOJE':''}</b>
            <span class="mute mono">${d.data.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span>
          </div>
          <div class="mute mono" style="margin-bottom:11px;font-size:.68rem">▸ ${esc(d.tema).toUpperCase()}</div>
          <div class="g2">
            <button class="btn ${d.hoje?'p':''}" data-go="#/quiz/${d.foco.id}/0/8">
              ${d.feitoFoco?'✓ ':''}${d.foco.icone} ${esc(d.foco.nome)}</button>
            <button class="btn" data-go="#/quiz/${d.revisao.id}/0/5">
              ${d.feitoRev?'✓ ':''}↻ ${esc(d.revisao.nome)}</button>
          </div>
        </div>`).join('')}
      <h2>Método</h2>
      <div class="card">
        <div class="li"><div class="dt"></div><div class="grow">Bloco de foco: 10–15 min, sem pular a explicação de cada erro.</div></div>
        <div class="li"><div class="dt"></div><div class="grow">Bloco de revisão: 5 min — o que você errou reaparece primeiro.</div></div>
        <div class="li"><div class="dt"></div><div class="grow">Um estudo de caso por semana, de preferência na trilha mais fraca.</div></div>
        <div class="li"><div class="dt w"></div><div class="grow">Streak só conta com pelo menos uma questão respondida no dia.</div></div>
      </div>`);
  });

  /* ═══════════════ ERROS ═══════════════ */
  rota('erros', ()=>{
    titulo('Revisão de erros', 'fila de correção');
    const lista = Engine.errosDoUsuario();
    if (!lista.length){
      render(`<h1>Revisão de erros</h1>
        <div class="empty"><div class="e">◎</div>
        <p>Fila limpa.<br>O que você errar aparece aqui até virar domínio.</p>
        <button class="btn p" style="margin-top:16px" data-go="#/quiz/misto/0/10">Fazer quiz relâmpago</button></div>`);
      return;
    }
    const porTrilha = {};
    lista.forEach(x => (porTrilha[x.trilha.id] = porTrilha[x.trilha.id] || []).push(x));
    render(`<h1>Revisão de erros</h1>
      <p class="sub">${lista.length} ponto(s) não dominados. Uma questão sai da fila após dois acertos consecutivos.</p>
      <button class="btn p blk" style="margin-bottom:18px" data-go="#/quiz/erros/0/10">⚡ Treinar só os erros</button>
      ${Object.keys(porTrilha).map(tid=>{
        const t = TRILHA.get(tid);
        return `<h2>${t.icone} ${esc(t.nome)}</h2>` + porTrilha[tid].map(x=>`
          <div class="card tight">
            <div class="row between" style="margin-bottom:8px">${tagNivel(x.q.nivel)}
              <span class="mute mono" style="font-size:.66rem">${x.r.err} ERRO(S) · ${x.r.ok} ACERTO(S)</span></div>
            <div style="font-size:.9rem;margin-bottom:10px">${md(x.q.q)}</div>
            <div class="fb y" style="margin:0"><b class="h">◈ RESPOSTA</b>${md(x.q.exp)}
              ${x.q.erro?`<div class="why"><b>⚑ ERRO COMUM</b><br>${md(x.q.erro)}</div>`:''}</div>
          </div>`).join('');
      }).join('')}`);
  });

  /* ═══════════════ PERFIL ═══════════════ */
  rota('perfil', ()=>{
    titulo('Perfil', 'telemetria de estudo');
    const S = Store.state, est = Engine.estatisticas(), rk = Engine.rank();
    const conq = Engine.BADGES.filter(b=>Store.temBadge(b.id));
    const pend = Engine.BADGES.filter(b=>!Store.temBadge(b.id));

    render(`
      <h1>Telemetria</h1>
      <div class="card hi">
        <div class="rank">
          <div class="rank-em">${rk.em}</div>
          <div class="grow">
            <div class="rank-nm gradtxt">${rk.nome}</div>
            <div class="rank-xp">${S.xp} XP${rk.prox?` · ${rk.falta} até ${rk.prox}`:''}</div>
          </div>
        </div>
        <div class="bar ok"><i data-w="${rk.pct}"></i></div>
      </div>

      <div class="kpi">
        <div><b data-count="${est.precisao}" data-suf="%"></b><small>precisão</small></div>
        <div><b data-count="${S.streak}" data-suf=""></b><small>streak</small></div>
        <div><b data-count="${Engine.progressoGeral()}" data-suf="%"></b><small>domínio</small></div>
      </div>
      <div class="kpi">
        <div><b data-count="${est.tentativas}" data-suf=""></b><small>respostas</small></div>
        <div><b data-count="${Object.keys(S.casos).length}" data-suf=""></b><small>casos</small></div>
        <div><b data-count="${est.minutos}" data-suf="m"></b><small>tempo</small></div>
      </div>

      <h2>Atividade · 13 semanas</h2>
      <div class="card">${Charts.heatmap(S.atividade)}
        <div class="row between mono mute" style="font-size:.62rem;margin-top:10px">
          <span>MENOS</span>
          <span style="display:flex;gap:3px">
            <i style="width:11px;height:11px;border-radius:3px;background:rgba(255,255,255,.05)"></i>
            <i style="width:11px;height:11px;border-radius:3px;background:rgba(0,229,255,.28)"></i>
            <i style="width:11px;height:11px;border-radius:3px;background:rgba(0,229,255,.52)"></i>
            <i style="width:11px;height:11px;border-radius:3px;background:rgba(0,229,255,.78)"></i>
            <i style="width:11px;height:11px;border-radius:3px;background:#00ffa3"></i>
          </span>
          <span>MAIS</span>
        </div>
      </div>

      <h2>Precisão por sessão</h2>
      <div class="card">${Charts.sparkline(est.serie)}
        ${est.ritmo?`<div class="mute mono" style="font-size:.66rem;margin-top:8px">RITMO MÉDIO: ${est.ritmo}s POR QUESTÃO</div>`:''}
      </div>

      <h2>Radar</h2>
      <div class="card">${Charts.radar(Engine.radarData())}</div>

      <h2>Conquistas · ${conq.length}/${Engine.BADGES.length}</h2>
      ${conq.length?`<div class="bgrid">${conq.map(b=>
        `<div class="bdg got"><span>${b.icone}</span><small>${esc(b.nome)}</small></div>`).join('')}</div>`
        :'<p class="mute">Nenhuma ainda — complete uma sessão para começar.</p>'}

      <h2>A desbloquear</h2>
      <div class="bgrid">${pend.slice(0,12).map(b=>
        `<div class="bdg lock"><span>${b.icone}</span><small>${esc(b.nome)}</small></div>`).join('')}</div>

      <h2>Por trilha</h2>
      ${TRILHAS.map(t=>{const p=Engine.progresso(t);return `<div class="card tight">
        <div class="row between" style="margin-bottom:9px">
          <span>${t.icone} ${esc(t.nome)}</span>
          <b class="mono" style="color:${t.cor}">${p.pct}%</b></div>
        <div class="bar"><i data-w="${p.pct}"></i></div></div>`}).join('')}

      <h2>Dados locais</h2>
      <div class="card">
        <p class="mute">Todo o progresso fica apenas neste aparelho, em <code>localStorage</code>. Nada é enviado para servidor algum.</p>
        <button class="btn blk" id="exp" style="margin-bottom:9px">⤓ Exportar progresso</button>
        <button class="btn blk" id="imp" style="margin-bottom:9px">⤒ Importar progresso</button>
        <button class="btn dg blk" id="rst">Apagar tudo</button>
      </div>
      <p class="mute mono" style="text-align:center;margin-top:20px;font-size:.62rem;letter-spacing:1.6px">
        DATALAB OS · v2 · BUILD LOCAL</p>
    `);

    /* Exportar: tenta baixar o arquivo e SEMPRE mostra o texto para copiar.
       Em ambientes que bloqueiam download (app publicado como página isolada),
       copiar é o único caminho — e é assim que o progresso migra de origem. */
    $('#exp').onclick = ()=>{
      const json = Store.exportar();
      try{
        const b = new Blob([json], {type:'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = `datalab-${Store.hoje()}.json`;
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
      }catch(e){ /* segue para a cópia manual */ }

      modal(`<h1 style="font-size:1.1rem;margin-bottom:6px">Seu progresso</h1>
        <p class="mute" style="margin-bottom:12px">Se o download não abrir, copie o texto abaixo e guarde num arquivo <code>.json</code>.</p>
        <textarea id="expTxt" readonly
          style="width:100%;height:150px;background:#040713;color:#cfe6ff;border:1px solid var(--line);
                 border-radius:11px;padding:10px;font-family:var(--mono);font-size:.68rem;resize:vertical"></textarea>
        <button class="btn p blk" id="expCopy" style="margin-top:12px">Copiar progresso</button>`);
      const ta = document.getElementById('expTxt');
      ta.value = json;
      document.getElementById('expCopy').onclick = async (ev)=>{
        ev.stopPropagation();
        ta.select();
        try{ await navigator.clipboard.writeText(json); }
        catch(e){ try{ document.execCommand('copy'); }catch(e2){} }
        toast('◈ Progresso copiado');
      };
    };
    /* Importar: aceita arquivo ou texto colado — o texto funciona em qualquer ambiente. */
    $('#imp').onclick = ()=>{
      modal(`<h1 style="font-size:1.1rem;margin-bottom:6px">Importar progresso</h1>
        <p class="mute" style="margin-bottom:12px">Cole o conteúdo exportado, ou escolha o arquivo <code>.json</code>.</p>
        <textarea id="impTxt" placeholder='{"xp": ...}'
          style="width:100%;height:130px;background:#040713;color:#cfe6ff;border:1px solid var(--line);
                 border-radius:11px;padding:10px;font-family:var(--mono);font-size:.68rem;resize:vertical"></textarea>
        <button class="btn p blk" id="impOk" style="margin:12px 0 8px">Importar do texto</button>
        <button class="btn blk" id="impArq">Escolher arquivo…</button>`);

      const aplicar = txt => {
        try{
          Store.importar(txt);
          document.getElementById('modal').classList.remove('open');
          toast('◈ Progresso importado'); navegar();
        }catch(e){ toast('✕ Conteúdo inválido'); }
      };
      document.getElementById('impOk').onclick = ev => {
        ev.stopPropagation();
        const v = document.getElementById('impTxt').value.trim();
        if (!v) return toast('Cole o conteúdo primeiro');
        aplicar(v);
      };
      document.getElementById('impArq').onclick = ev => {
        ev.stopPropagation();
        const inp = document.createElement('input');
        inp.type='file'; inp.accept='application/json';
        inp.onchange = ()=>{
          const f = inp.files[0]; if (!f) return;
          const fr = new FileReader();
          fr.onload = ()=> aplicar(fr.result);
          fr.readAsText(f);
        };
        inp.click();
      };
      document.getElementById('impTxt').onclick = ev => ev.stopPropagation();
    };
    $('#rst').onclick = ()=>{
      if (confirm('Apagar todo o progresso deste aparelho?')){
        Store.resetar(); toast('Progresso apagado'); navegar();
      }
    };
  });

  /* ═══════════════ COMMAND PALETTE ═══════════════ */
  const cmdk = $('#cmdk'), cmdkInput = $('#cmdkInput'), cmdkList = $('#cmdkList');
  let cmdSel = 0, cmdItens = [];

  function comandos(){
    const base = [
      {e:'◈', t:'Início', h:'home', go:'#/home'},
      {e:'⚡', t:'Quiz relâmpago · 10 questões', h:'quiz', go:'#/quiz/misto/0/10'},
      {e:'⚑', t:'Revisão de erros', h:'erros', go:'#/erros'},
      {e:'▦', t:'Plano semanal', h:'semana', go:'#/semana'},
      {e:'◉', t:'Perfil e telemetria', h:'perfil', go:'#/perfil'},
      {e:'📖', t:'Aulas — passo a passo', h:'aulas', go:'#/aulas'},
      {e:'🔬', t:'Laboratórios — praticar de verdade', h:'labs', go:'#/labs'},
      {e:'🛠️', t:'Formação em Engenharia Técnica', h:'formação', go:'#/formacao'},
      {e:'🎯', t:'Essenciais — as 40 perguntas', h:'essenciais', go:'#/trilha/essenciais'},
      {e:'🎖️', t:'Carreira: júnior, pleno e sênior', h:'carreira', go:'#/carreira'},
      {e:'👁️', t:'Ler código — o que isso retorna?', h:'ler', go:'#/ler'},
      {e:'🔎', t:'Diagnóstico — onde investigar', h:'diagnóstico', go:'#/diags'},
      {e:'🧩', t:'Todos os estudos de caso', h:'casos', go:'#/casos'}
    ];
    MODULOS.forEach(m => m.unidades.forEach(u => base.push({
      e:'📘', t:'Estudo: '+u.titulo, h:'módulo '+m.num,
      extra: (u.texto ? u.texto.join(' ')
               : u.secoes.map(x=>[x.t,x.p,x.codigo].filter(Boolean).join(' ')).join(' '))
             + ' ' + u.caso.p, go:'#/estudo/'+u.id
    })));
    DIAGS.forEach(d => base.push({
      e:'🔎', t:'Sintoma: '+d.titulo, h:'diagnóstico', extra:d.sintoma, go:'#/diag/'+d.id
    }));
    LEITURAS.forEach(l => base.push({
      e:'👁️', t:'Ler: '+l.titulo, h:l.ling, extra:l.codigo, go:'#/lercod/'+l.id
    }));
    LABS.forEach(l => base.push({
      e:'🔬', t:'Lab: '+l.titulo, h:TRILHA.get(l.trilha).nome,
      extra: l.contexto + ' ' + l.tarefa + ' ' + l.gabarito, go:'#/lab/'+l.id
    }));
    GUIAS.forEach(g => base.push({
      e:'📑', t:'Guia: '+g.titulo, h:'referência',
      extra: g.resumo + ' ' + g.secoes.map(s=>[s.t,s.codigo].filter(Boolean).join(' ')).join(' '),
      go:'#/guia/'+g.trilha
    }));

    /* aulas: indexa também títulos de seção, código e pontos-chave,
       para achar por termo técnico (ROW_NUMBER, DIVIDE, ISBLANK, MSCK...) */
    TRILHAS.forEach(t => t.licoes.forEach(l => {
      const corpo = l.secoes.map(s => [
        s.t, s.codigo,
        s.tabela ? s.tabela.cab.concat(s.tabela.linhas.flat()).join(' ') : ''
      ].filter(Boolean).join(' ')).join(' ');
      base.push({
        e:'📖', t:'Aula: '+l.titulo, h:t.nome,
        extra: l.resumo + ' ' + l.leve.join(' ') + ' ' + corpo,
        go:'#/licao/'+t.id+'/'+l.id
      });
    }));
    TRILHAS.forEach(t=>{
      base.push({e:t.icone, t:'Trilha: '+t.nome, h:'trilha', go:'#/trilha/'+t.id});
      base.push({e:'▶', t:'Treinar '+t.nome+' · 8 questões', h:'sessão', go:'#/quiz/'+t.id+'/0/8'});
      // módulos entram na busca com a própria descrição, para achar por assunto
      t.modulos.forEach(m => base.push({
        e:'◇', t:m.nome+' — '+t.nome, h:'módulo', extra:m.desc,
        go:'#/quiz/'+t.id+'/0/6/'+m.id
      }));
      t.casos.forEach(c => base.push({e:'🧩', t:'Caso: '+c.titulo, h:t.nome, extra:c.empresa, go:'#/caso/'+t.id+'/'+c.id}));
    });
    return base;
  }
  const TODOS = comandos();

  function pintarCmd(filtro=''){
    const f = filtro.toLowerCase().trim();
    cmdItens = f ? TODOS.filter(c => (c.t+' '+c.h+' '+(c.extra||'')).toLowerCase().includes(f)) : TODOS;
    cmdItens = cmdItens.slice(0, 40);
    cmdSel = 0;
    cmdkList.innerHTML = cmdItens.length
      ? cmdItens.map((c,i)=>`<div class="cmdk-it ${i===0?'sel':''}" data-i="${i}">
          <span class="e">${c.e}</span><span class="t">${esc(c.t)}</span><span class="h">${esc(c.h)}</span></div>`).join('')
      : '<div class="cmdk-it"><span class="t mute">Nada encontrado</span></div>';
  }
  function abrirCmd(){
    cmdk.classList.add('open'); pintarCmd(''); cmdkInput.value = '';
    setTimeout(()=>cmdkInput.focus(), 60);
  }
  const fecharCmd = () => cmdk.classList.remove('open');
  function irCmd(i){
    const c = cmdItens[i]; if (!c) return;
    fecharCmd(); location.hash = c.go;
  }
  $('#btnCmd').onclick = abrirCmd;
  cmdk.onclick = e => { if (e.target === cmdk) fecharCmd(); };
  cmdkInput.oninput = () => pintarCmd(cmdkInput.value);
  cmdkList.onclick = e => { const it = e.target.closest('[data-i]'); if (it) irCmd(+it.dataset.i); };
  cmdkInput.onkeydown = e => {
    if (e.key === 'Escape') return fecharCmd();
    if (e.key === 'Enter')  return irCmd(cmdSel);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      cmdSel = Math.max(0, Math.min(cmdItens.length-1, cmdSel + (e.key==='ArrowDown'?1:-1)));
      cmdkList.querySelectorAll('.cmdk-it').forEach((el,i)=>el.classList.toggle('sel', i===cmdSel));
      cmdkList.querySelector('.sel')?.scrollIntoView({block:'nearest'});
    }
  };

  /* ═══════════════ TECLADO GLOBAL ═══════════════ */
  addEventListener('keydown', e=>{
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); return abrirCmd(); }
    if (cmdk.classList.contains('open')) return;
    if ($('#modal').classList.contains('open') && e.key === 'Escape') return $('#modal').classList.remove('open');
    if (e.target.tagName === 'INPUT') return;
    if (atalhoQuiz) return atalhoQuiz(e);
    if (e.key === 'Escape' && !btnBack.hidden) history.back();
  });

  /* ═══════════════ INTERAÇÕES GLOBAIS ═══════════════ */
  document.addEventListener('pointerdown', FX.ripple);
  document.addEventListener('click', e=>{
    const el = e.target.closest('[data-go]');
    if (el) location.hash = el.dataset.go;
  });
  FX.brilhoCards(document.body);

  /* ═══════════════ PWA ═══════════════ */
  let deferred = null;
  const btnInstall = $('#btnInstall');
  addEventListener('beforeinstallprompt', e=>{
    e.preventDefault(); deferred = e; btnInstall.hidden = false;
  });
  btnInstall.onclick = async ()=>{
    if (!deferred) return;
    deferred.prompt(); await deferred.userChoice;
    deferred = null; btnInstall.hidden = true;
  };
  /* Registro do SW + recarga única quando uma versão nova assume o controle.
     Sem isso, o primeiro acesso após uma atualização mistura HTML novo com JS em cache. */
  if ('serviceWorker' in navigator){
    let recarregando = false;
    navigator.serviceWorker.addEventListener('controllerchange', ()=>{
      if (recarregando) return;
      recarregando = true;
      location.reload();
    });
    addEventListener('load', ()=>{
      navigator.serviceWorker.register('sw.js')
        .then(reg => reg.update())
        .catch(e => console.warn('[sw]', e));
    });
  }

  /* ═══════════════ BOOT ═══════════════ */
  let bootFim = null;
  function encerrarBoot(){
    if (!bootFim) return;
    bootFim(); bootFim = null;
    const b = $('#boot'); if (!b) return;
    b.classList.add('gone');
    setTimeout(()=>b.remove(), 600);
  }

  async function boot(){
    FX.redeDeFundo($('#bgfx'));
    const el = $('#boot'), log = $('#bootLog'), bar = $('#bootBar');
    const S = Store.state;
    const linhas = [
      'inicializando DataLab OS…',
      `${TRILHAS.length} trilhas · ${TRILHA.totalQuestoes()} exercícios carregados`,
      `motor adaptativo pronto · ${TRILHA.totalCasos()} estudos de caso`,
      S.xp ? `sessão restaurada · ${S.xp} XP · streak ${S.streak}d` : 'perfil local criado',
      'sistema online.'
    ];
    let cancelado = false;
    bootFim = () => cancelado = true;
    el.onclick = encerrarBoot;                       // toque pula a abertura
    const teto = setTimeout(encerrarBoot, 2600);     // trava de segurança

    bar.style.transition = 'width .35s ease';
    for (let i=0;i<linhas.length && !cancelado;i++){
      bar.style.width = Math.round((i+1)/linhas.length*100) + '%';
      log.textContent = '▸ ';
      const alvo = document.createElement(i === linhas.length-1 ? 'b' : 'span');
      log.appendChild(alvo);
      await FX.digitar(alvo, linhas[i], FX.reduz ? 0 : 7);
      await new Promise(r=>setTimeout(r, FX.reduz ? 0 : 60));
    }
    clearTimeout(teto);
    if (!cancelado){ await new Promise(r=>setTimeout(r,180)); encerrarBoot(); }
  }

  navegar();
  boot();
})();
