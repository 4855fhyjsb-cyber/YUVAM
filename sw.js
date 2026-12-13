const CACHE='yuvam-v1-8';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./rates.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('yuvam-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
const isNav=req.mode==='navigate',isFeed=url.pathname.endsWith('/feed.json'),isRates=url.pathname.endsWith('/rates.json');
if(isFeed)return;
e.respondWith((async()=>{const c=await caches.open(CACHE);try{const response=await fetch(req,(isNav||isRates)?{cache:'no-store'}:{});if(response.ok&&(isNav||isRates)){const target=isNav?new URL('./index.html',self.registration.scope):new URL('./rates.json',self.registration.scope);try{await c.put(target,response.clone())}catch{}}return response}catch{const key=isNav?new URL('./index.html',self.registration.scope):req;return await c.match(key)||Response.error()}})())});