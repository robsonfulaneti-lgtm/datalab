/* DataLab · Service Worker — app shell offline */
const CACHE = 'datalab-v7';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/fx.js',
  './js/charts.js',
  './js/store.js',
  './js/engine.js',
  './js/app.js',
  './js/content/index.js',
  './js/content/salesforce.js',
  './js/content/powerbi.js',
  './js/content/tableau.js',
  './js/content/sql.js',
  './js/content/python.js',
  './js/content/aws.js',
  './js/content/git.js',
  './js/content/fundamentos.js',
  './js/content/ia.js',
  './js/content/licoes.js',
  './js/content/checkpoints.js',
  './js/content/laboratorios.js',
  './js/content/guias.js',
  './js/content/engenharia.js',
  './js/content/engenharia2.js',
  './js/content/guias-engenharia.js',
  './js/content/leitura.js',
  './js/content/carreira.js',
  './js/content/essenciais-sql.js',
  './js/content/essenciais-python.js',
  './js/content/essenciais-excel.js',
  './js/content/essenciais-powerbi.js',
  './js/content/pilar-arquitetura.js',
  './js/content/pilar-cloud.js',
  './js/content/pilar-banco.js',
  './js/content/pilar-python.js',
  './js/content/pilar-prompts.js',
  './js/content/prompts-areas.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png'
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

/* Navegações: rede primeiro (pega atualizações), cai para o cache offline.
   Demais arquivos: cache primeiro, atualizando em segundo plano. */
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
