// keeps what has been downloaded. every file but the page itself carries its fingerprint in its name, so a name never changes its content
const HOUSE='bb-house-2',PAGE='bb-page-2',FIXED=/\.[0-9a-f]{8}\.\w+$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('bb-')&&k!=HOUSE&&k!=PAGE)await caches.delete(k);await clients.claim()})()));
const save=async(c,k,r)=>{try{await(await caches.open(c)).put(k,r)}catch{}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||e.request.headers.has('range'))return;
 if(FIXED.test(u.pathname))return e.respondWith((async()=>{const h=await caches.match(e.request,{cacheName:HOUSE});if(h)return h;const r=await fetch(e.request);if(r.status==200)e.waitUntil(save(HOUSE,e.request,r.clone()));return r})());
 // the page itself: the newest if the network answers soon, otherwise the one from last time
 if(e.request.mode=='navigate')e.respondWith((async()=>{const key=u.origin+u.pathname,net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.status==200)e.waitUntil(save(PAGE,key,r.clone()));return r});const old=await caches.match(key,{cacheName:PAGE});if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))]).then(r=>r.clone())})())});
// after a visit: store what came in before this worker was there, and let go of files no version in use asks for
self.addEventListener('message',e=>{const{all,had}=e.data||{};if(!all)return;e.waitUntil((async()=>{const c=await caches.open(HOUSE),want=new Set(all.map(p=>new URL(p,registration.scope).href));for(const q of await c.keys())if(FIXED.test(q.url)&&!want.has(q.url))await c.delete(q);for(const u of had)if(want.has(u)&&!await c.match(u))try{const r=await fetch(u);if(r.status==200)await c.put(u,r)}catch{return}})())});
