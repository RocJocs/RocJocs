/* Lletramon: guarda el joc al dispositiu perquè s'obri a l'instant i també sense connexió */
const V='761588bbdd',JOC='lletramon-'+V,MUS='lletramon-musica',LLE='lletramon-lletres',MUSICA=["musica/inici-0a206569.mp3", "musica/combat-3a01f29b.mp3"],CODI='joc-3c1310aab6.js',FIXOS=['manifest.webmanifest','icona-32.png','icona-192.png','icona-mobil.png'];
const url=p=>new URL(p,self.registration.scope).href;
const copia=(t,r)=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8','X-Marca':r.headers.get('ETag')||''}});
/* per si algú canvia el joc sense tocar aquest fitxer: es mira si la pàgina de la web és la mateixa */
async function mira(){
 try{const c=await caches.open(JOC),g=await c.match(url('./'));if(!g)return;const m=g.headers.get('X-Marca'),r=await fetch(url('./'),{cache:'no-cache'}),e=r.headers.get('ETag')||'';
  if(!r.ok||!m||!e||m.replace('W/','')===e.replace('W/',''))return;const t=await r.text(),v=t.includes('lletramon-versio:');if(!v)return;
  const igual=t===await g.text();await c.put(url('./'),copia(t,r));if(!igual)for(const w of await self.clients.matchAll())w.postMessage('NOVA');
 }catch(e){}
}
/* primer s'aprofita el que el navegador acaba de baixar; si no és aquesta versió, es demana de nou */
async function pagina(){
 for(const [u,cache] of[['./','force-cache'],['./?v='+V,'no-cache'],['./?v='+V+'-'+Date.now(),'reload']]){
  try{const r=await fetch(url(u),{cache});if(!r.ok)continue;const t=await r.clone().text();if(t.includes('lletramon-versio:'+V))return copia(t,r);}catch(e){}
 }
 throw new Error('encara no hi ha la versió nova');
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const p=await pagina(),c=await caches.open(JOC);const j=await fetch(url(CODI),{cache:'force-cache'});if(!j.ok)throw new Error('falta el codi');await c.put(url(CODI),j);await c.put(url('./'),p);
 await Promise.all(FIXOS.map(async f=>{try{const r=await fetch(url(f));if(r.ok)await c.put(url(f),r);}catch(e){}}));
 const m=await caches.open(MUS);for(const f of MUSICA)try{if(!await m.match(url(f))){const r=await fetch(url(f),{cache:'force-cache'});if(r.ok)await m.put(url(f),r);}}catch(e){}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^lletramon-[0-9a-f]{10}$/.test(k)&&k!==JOC)await caches.delete(k);
 const m=await caches.open(MUS);for(const q of await m.keys())if(!MUSICA.some(f=>url(f)===q.url))await m.delete(q);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='ARA')self.skipWaiting();});
async function guardat(req,nom){const c=await caches.open(nom),g=await c.match(req.url);if(g)return g;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req.url,r.clone()).catch(()=>{});return r;}
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(guardat(q,LLE));return;}
 if(!q.url.startsWith(self.registration.scope))return;const r=u.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(r===''||r==='index.html'){e.waitUntil(new Promise(s=>setTimeout(s,4000)).then(mira));e.respondWith((async()=>(await (await caches.open(JOC)).match(url('./')))||fetch(q))());return;}
 if(MUSICA.includes(r)){e.respondWith(guardat(q,MUS));return;}
 if(/^joc-[0-9a-f]{10}\.js$/.test(r)){e.respondWith((async()=>(await caches.match(q.url))||fetch(q))());return;}
 if(FIXOS.includes(r))e.respondWith((async()=>(await (await caches.open(JOC)).match(url(r)))||fetch(q))());
});
