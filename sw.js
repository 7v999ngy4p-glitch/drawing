// お絵かき:オフラインでも開けるように、アプリ本体(index.html)を端末に取っておく
// ・ネットにつながるときは、いつも最新版を読み込んで、取っておく分も入れ替える
// ・つながらない(または3秒たっても返事がない)ときは、取っておいた分で開く
const CACHE='oekaki-app';
const PAGE=new URL('./',self.registration.scope).href;

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(PAGE,{cache:'reload'}))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;   // アプリはこの1ページだけ。ほかは通常どおり
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const net=fetch(r.url,{cache:'no-store'}).then(res=>{if(res.ok)c.put(PAGE,res.clone());return res;});
    const saved=await c.match(PAGE);
    if(!saved)return net;
    return Promise.race([
      net.then(res=>res.ok?res:saved).catch(()=>saved),
      new Promise(ok=>setTimeout(()=>ok(saved),3000)),
    ]);
  })());
});
