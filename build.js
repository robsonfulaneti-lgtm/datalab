/* ═══════════════════════════════════════════════════════════
   DataLab OS · build de publicação
   Gera a pasta /publicar com estrutura PLANA (sem subpastas):
   CSS e JS embutidos no index.html; manifest, sw e ícones na raiz.
   Rodar:  node build.js
   ═══════════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');

const RAIZ = __dirname;
const SAIDA = path.join(RAIZ, 'docs');

const JS = [
  'js/content/index.js',
  'js/content/salesforce.js',
  'js/content/powerbi.js',
  'js/content/tableau.js',
  'js/content/sql.js',
  'js/content/python.js',
  'js/content/aws.js',
  'js/content/git.js',
  'js/content/fundamentos.js',
  'js/content/ia.js',
  'js/content/licoes.js',
  'js/content/checkpoints.js',
  'js/content/laboratorios.js',
  'js/content/guias.js',
  'js/content/engenharia.js',
  'js/content/engenharia2.js',
  'js/content/guias-engenharia.js',
  'js/content/leitura.js',
  'js/content/carreira.js',
  'js/content/essenciais-sql.js',
  'js/content/essenciais-python.js',
  'js/content/essenciais-excel.js',
  'js/content/essenciais-powerbi.js',
  'js/content/pilar-arquitetura.js',
  'js/content/pilar-cloud.js',
  'js/content/pilar-banco.js',
  'js/content/pilar-python.js',
  'js/content/pilar-prompts.js',
  'js/content/prompts-areas.js',
  'js/fx.js',
  'js/charts.js',
  'js/store.js',
  'js/engine.js',
  'js/app.js'
];

const ler = p => fs.readFileSync(path.join(RAIZ, p), 'utf8');
/* uma tag </script> dentro de string JS encerraria o bloco no parser HTML */
const seguro = s => s.replace(/<\/script>/gi, '<\\/script>');

fs.rmSync(SAIDA, {recursive:true, force:true});
fs.mkdirSync(SAIDA, {recursive:true});

/* ---------- index.html com tudo embutido ---------- */
let html = ler('index.html');

// CSS
html = html.replace(
  '<link rel="stylesheet" href="css/app.css">',
  '<style>\n' + ler('css/app.css') + '\n</style>'
);

// ícones passam a ficar na raiz
html = html.replace(/href="icons\//g, 'href="./');

// JS: substitui o primeiro <script src> pelo pacote e remove os demais
const pacote = JS.map(f =>
  '<script>/* ' + f + ' */\n' + seguro(ler(f)) + '\n</script>'
).join('\n');

html = html.replace(/<script src="js\/content\/index\.js"><\/script>/, '@@PACOTE@@');
html = html.replace(/\n?<script src="js\/[^"]+"><\/script>/g, '');
html = html.replace('@@PACOTE@@', () => pacote);   // função: evita interpretar $& $` $' no conteúdo

fs.writeFileSync(path.join(SAIDA, 'index.html'), html, 'utf8');

/* ---------- manifest com caminhos planos ---------- */
const man = JSON.parse(ler('manifest.webmanifest'));
man.icons = man.icons.map(i => ({...i, src: './' + path.basename(i.src)}));
fs.writeFileSync(path.join(SAIDA, 'manifest.webmanifest'),
  JSON.stringify(man, null, 2), 'utf8');

/* ---------- service worker com a lista plana ---------- */
const versao = 'datalab-flat-v5';
const sw = `/* DataLab OS · Service Worker (build plano) */
const CACHE = '${versao}';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './maskable-512.png'
];

self.addEventListener('install', e=>{
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e=>{
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  if (req.mode === 'navigate'){
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const rede = fetch(req).then(res => {
        if (res && res.status === 200){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || rede;
    })
  );
});
`;
fs.writeFileSync(path.join(SAIDA, 'sw.js'), sw, 'utf8');

/* ---------- ícones para a raiz ---------- */
['icon-192.png','icon-512.png','maskable-512.png'].forEach(n =>
  fs.copyFileSync(path.join(RAIZ, 'icons', n), path.join(SAIDA, n))
);

/* ---------- relatório ---------- */
const arquivos = fs.readdirSync(SAIDA);
console.log('publicar/ gerado — estrutura plana, sem subpastas\n');
arquivos.forEach(a=>{
  const kb = (fs.statSync(path.join(SAIDA,a)).size/1024).toFixed(1);
  console.log('  ' + a.padEnd(26) + kb.padStart(8) + ' KB');
});
const subpastas = arquivos.filter(a => fs.statSync(path.join(SAIDA,a)).isDirectory());
console.log('\nsubpastas: ' + (subpastas.length ? subpastas.join(', ') : 'nenhuma'));
console.log('scripts externos no HTML: ' +
  (html.match(/<script src=/g) || []).length +
  ' | links css externos: ' + (html.match(/<link rel="stylesheet"/g) || []).length);
