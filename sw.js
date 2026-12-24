const key='gave-5',files=['./','./app.js','./style.css','./manifest.webmanifest','./gift.png','./papir.png','./kop.png'].map(x=>new URL(x,self.location).href)
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(Promise.all([caches.delete('gave-4'),self.clients.claim()]))
self.onfetch=e=>{if(files.includes(e.request.url))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))}
