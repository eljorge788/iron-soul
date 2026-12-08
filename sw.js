// Iron Soul service worker: network-first for the page and the content files so updates (new weeks) arrive
// on next open, cache fallback so it still works offline. Bump CACHE when changing icons or the manifest.
const CACHE='iron-soul-v3';
const CORE=['./','index.html','manifest.webmanifest','content/your-friend-god.js','content/advent-2026.js','content/galatians.js','content/justice-proverbs.js','content/wonder.js','content/proverbs-month.js','content/pathways.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  const isFont=/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(url.origin!==location.origin&&!isFont)return;
  const fresh=req.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.includes('/content/');
  if(fresh){
    const k=req.mode==='navigate'?'index.html':req;
    e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(k,cp))}return r}).catch(()=>caches.match(k)));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
