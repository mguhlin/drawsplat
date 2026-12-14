/* DrawSplatTM offline shell. Caches the static app on first load. */
const CACHE = 'drawsplat-v3.1.52-security-libraries-2';
const SHELL = [
  './',
  './index.html',
  './privacy/', './privacy/index.html',
  './assets/js/privacy-controls.js', './assets/css/privacy-controls.css',
  './assets/js/privacy-center.js', './assets/css/privacy-center.css',
  './pages/features.html',
  './pages/start.html',
  './pages/background-templates.html',
  './pages/support.html',
  './guides/',
  './guides/index.html',
  './guides/core-whiteboard-tools.html',
  './guides/images-stickers-coloring.html',
  './guides/graphs-picture-graphs.html',
  './guides/diagrams-maps-word-clouds.html',
  './guides/templates-backgrounds.html',
  './guides/classroom-widgets-tools.html',
  './guides/collaboration-turn-ins.html',
  './guides/saving-exporting.html',
  './guides/scratchart.html',
  './guides/google-setup.html',
  './guides/mysql-setup.html',
  './guides/project-reference.html',
  './guides/images/scratchart-in-drawsplat.png',
  './guides/images/google-drive-sheets-setup.png',
  './guides/images/panel-background-templates.png',
  './guides/images/home-feature-preview.png',
  './guides/images/mysql-setup-guide.png',
  './guides/images/project-reference-guide.png',
  './pages/pricing.html',
  './legal/terms-privacy.html',
  './legal/district-addendum.html',
  './legal/privacy-builder.html',
  './admin/access.html',
  './README.md',
  './admin/mysql-setup.html',
  './app/whiteboard.html','./languages/index-sp.html','./languages/index-vn.html','./languages/index-ab.html','./languages/index-cn.html','./languages/index.uh.html',
  './admin/admin.html','./assets/js/admin.js','./assets/js/admin-gate.js','./assets/js/mysql-setup.js',
  './assets/js/gif-encoder.js','./assets/js/consent-banner.js','./assets/js/safety.js?v=0.1','./assets/js/timelimits.js?v=0.1',
  './assets/js/app.js',
  './assets/js/mysql-cloud.js','./assets/js/recording-support.js','./assets/js/video-notes.js','./assets/css/app.css','./assets/js/i18n.js','./assets/js/locales.js','./assets/js/template-gallery.js','./assets/js/privacy-builder.js','./assets/brand/DrawSplat_logo.png','./assets/brand/DrawSplat_Terms_Privacy.png','./assets/brand/DrawSplat_Privacy_Builder.png',
  './blog/index.html',
  './blog/blog.js',
  './blog/drawsplat.rss',
  './assets/brand/DrawSplat_Subscribe_RSS.png',
  './solutions/bingo-card-generator/index.html',
  './solutions/bingo-caller/index.html',
  './solutions/coinflipping/index.html',
  './solutions/coinflipping/assets/coin-heads.png',
  './solutions/coinflipping/assets/coin-tails.png',
  './solutions/CipherSplat/index.html',
  './solutions/CipherSplat/styles.css',
  './solutions/CipherSplat/security.css',
  './solutions/CipherSplat/mobile.css',
  './solutions/CipherSplat/app.js',
  './solutions/CipherSplat/integrity.json',
  './solutions/CipherSplat/assets/ciphersplat-hero.png',
  './solutions/CipherSplat/assets/drawsplat-logo.png',
  './solutions/CipherSplat/assets/tools.svg',
  './solutions/CipherSplat/vendor/openpgp/openpgp.min.js',
  './solutions/CipherSplat/vendor/openpgp/LICENSE',
  './solutions/CipherSplat/downloads/CipherSplat-offline.zip',
  './solutions/concept-map/index.html',
  './solutions/dice/index.html',
  './solutions/markdown-studio/index.html',
  './solutions/mermaid/index.html',
  './solutions/memepuzzle/index.html',
  './solutions/memepuzzle/student.html',
  './solutions/memesplat/index.html',
  './solutions/wordsearch/index.html',
  './solutions/storywheel/index.html',
  './solutions/dicebreakers/index.html',
  './solutions/dicebreakers/play.html',
  './solutions/rubric-builder/index.html',
  './assets/backgrounds/kwl-chart.svg',
  './assets/backgrounds/frayer-model.svg',
  './assets/backgrounds/t-chart.svg',
  './assets/backgrounds/storyboard.svg',
  './assets/backgrounds/venn-diagram.svg',
  './assets/backgrounds/timeline.svg',
  './assets/backgrounds/cornell-notes.svg',
  './assets/backgrounds/exit-ticket.svg',
  './assets/backgrounds/lab-notes.svg',
  './assets/backgrounds/vocabulary-builder.svg',
  './assets/backgrounds/coordinate-plane.svg',
  './assets/backgrounds/reading-response.svg',
  './assets/backgrounds/choice-board.svg',
  './assets/backgrounds/blank-anchor-chart.svg',
  './assets/scratch-art/manifest.json',
  './assets/scratch-art/scratch_bkgrnd1.png',
  './assets/scratch-art/scratch_bkgrnd2.png',
  './assets/scratch-art/scratch_bkgrnd3.png',
  './assets/scratch-art/scratch_bkgrnd4.png',
  './assets/scratch-art/scratch_bkgrnd5.png',
  './assets/scratch-art/scratch_bkgrnd6.png',
  './assets/scratch-art/scratch_bkgrnd7.png',
  './assets/scratch-art/scratch_bkgrnd8.png',
  './assets/scratch-art/scratch_bkgrnd9.png',
  './assets/scratch-art/scratch_bkgrnd10.png',
  './assets/scratch-art/scratch_bkgrnd11.png',
  './assets/scratch-art/scratch_bkgrnd12.png',
  './assets/scratch-art/scratch_bkgrnd13.png',
  './assets/feature-graph-creator.svg',
  './assets/feature-picture-graph.svg',
  './assets/feature-mermaid.svg',
  './assets/feature-concept-map.svg',
  './assets/feature-dot-pictures.svg',
  './assets/feature-sticker-library.svg',
  './assets/feature-collage.svg',
  './assets/smithsonian-animals/clouded-leopard-cub.jpg',
  './assets/smithsonian-animals/african-lion-cub.jpg',
  './assets/smithsonian-animals/asian-elephant.jpg',
  './assets/smithsonian-animals/cheetah.jpg',
  './assets/smithsonian-animals/california-sea-lion.jpg',
  './assets/smithsonian-animals/alpaca.jpg',
  './assets/smithsonian-animals/giant-panda.jpg',
  './assets/smithsonian-animals/grevys-zebra.jpg',
  './assets/smithsonian-animals/elds-deer.jpg',
  './assets/smithsonian-animals/fennec-fox.jpg'
  /* './vendor/mermaid.min.js' — add manually after downloading; not in SHELL by default so the SW install doesn't fail when it's absent */
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('drawsplat-v')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

const NETWORK_FIRST_PATHS = ['/assets/js/app-language.js','/assets/js/admin-gate.js','/assets/js/home-discovery.js','/splatworks/shared/google-drive.js','/splatworks/shared/google-drive-auth.js','/splatworks/showsplat/app.js','/assets/js/privacy-controls.js','/assets/css/privacy-controls.css','/assets/js/privacy-center.js','/assets/js/protect-review.js','/splatworks/shared/file-bridge.js','/assets/js/mysql-cloud.js','/assets/js/recording-support.js','/assets/js/video-notes.js','/assets/js/app.js','/assets/css/app.css','/assets/js/consent-banner.js','/assets/js/locales.js','/assets/js/i18n.js','/assets/js/template-gallery.js','/blog/drawsplat.rss'];
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;
  /* Same-origin only — never intercept Apps Script POSTs or any third-party. */
  const url = new URL(req.url);
  if(url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname === '/setup' || url.searchParams.has('open-file') || req.headers.has('Authorization') || req.cache === 'no-store') return;
  const isDiscoveryAsset = url.pathname.startsWith('/assets/js/tool-') || url.pathname === '/data/drawsplat-tools.json';
  const isBackdropShell = url.pathname.startsWith('/solutions/backdropsplat/') && !url.pathname.includes('/vendor/');
  const isShellScript = url.pathname.startsWith('/solutions/graphsplat/') || isBackdropShell || url.pathname.startsWith('/solutions/imagesplat/') || url.pathname.startsWith('/solutions/pdfsplat/') || url.pathname.startsWith('/splatworks/layoutsplat/') || url.pathname.startsWith('/splatworks/shared/') || url.pathname === '/assets/js/layoutsplat-cache-recovery.js' || url.pathname === '/assets/css/support-wiki.css' || url.pathname.startsWith('/assets/js/support-') || isDiscoveryAsset || NETWORK_FIRST_PATHS.some(p => url.pathname.endsWith(p));
  e.respondWith((async()=>{
    /* Network first for HTML and app-shell scripts so edits land on next reload. */
    if(req.mode === 'navigate' || req.destination === 'document' || isShellScript){
      try{ const fresh = await fetch(req); if(fresh && fresh.ok){ const c = await caches.open(CACHE); c.put(req, fresh.clone()) } return fresh }
      catch(_){
        let cached = await caches.match(req) || (isShellScript ? await caches.match(req, {ignoreSearch:true}) : null);
        if(req.mode === 'navigate'){
          // Static hosts redirect .html URLs to extensionless paths. The initial
          // precache still uses the .html key, before this client is controlled.
          if(!cached && !url.pathname.endsWith('/') && !/\.[^/]+$/.test(url.pathname)){
            const htmlUrl = new URL(url); htmlUrl.pathname += '.html';
            cached = await caches.match(htmlUrl.href, {ignoreSearch:true});
          }
          cached = cached || await caches.match('./index.html');
          // A navigation with manual redirect mode cannot reuse the redirected
          // Response stored by cache.addAll; serve its final HTML as a fresh response.
          if(cached) return new Response(cached.body, {status:cached.status, statusText:cached.statusText, headers:cached.headers});
        }
        return cached || new Response('', {status:504});
      }
    }
    /* Cache first for vendor and other static assets. */
    const cached = await caches.match(req);
    if(cached) return cached;
    try{ const fresh = await fetch(req); if(fresh && fresh.ok){ const c = await caches.open(CACHE); c.put(req, fresh.clone()) } return fresh }
    catch(_){ return cached || new Response('', {status: 504}) }
  })());
});
