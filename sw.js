// keeps what has already been downloaded: a file asked for with its version number never changes
const KEEP='bb-1';
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||!/^\?\d{6,}$/.test(u.search))return;
 e.respondWith((async()=>{const c=await caches.open(KEEP),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok&&r.status==200){c.put(e.request,r.clone()).then(async()=>{for(const k of await c.keys())if(new URL(k.url).search!=u.search)c.delete(k)}).catch(()=>{})}return r})())});
