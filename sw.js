/* Service worker : hors ligne + mises à jour automatiques */
const V="2026.12.09-7",CORE="sf-core-"+V,RUN="sf-run";
const PRE=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("sf-core-")&&n!==CORE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 // Page et fichiers de l'appli : réseau d'abord (toujours la dernière version), cache si hors ligne
 if(u.origin===location.origin){e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CORE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));return}
 // Bibliothèque de lecture des codes-barres : cache d'abord, mise à jour en arrière-plan
 if(u.hostname==="cdn.jsdelivr.net"){e.respondWith(caches.open(RUN).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>m);return m||f})));return}
 // Open Food Facts, Wikipédia : réseau uniquement (jamais mis en cache)
});
