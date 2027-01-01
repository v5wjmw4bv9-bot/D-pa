/* ---------- « CALCULS » SEULS, SANS INTERNET ----------
   Même principe que ../classeur/sw.js, avec sa propre copie : celle du classeur n'est jamais touchée.
   La copie s'ouvre tout de suite ; la dernière version est cherchée derrière et s'affiche à l'ouverture suivante.
   La liste des fichiers est lue dans index.html. */
const BOITE="calculs-site-1";
const PAGE=new URL("./",self.location).href;
const fichiers=html=>[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>new URL(m[1],PAGE).href);
/* refusée si ce n'est pas cette page (page de connexion d'un Wi-Fi, erreur du serveur) */
async function pageNet(){const r=await fetch(PAGE,{cache:"no-store"});
  if(!r.ok||r.redirected||!(await r.clone().text()).includes("page.js"))throw new Error("page refusée");
  return r}
/* la page est rangée en dernier, quand tous ses fichiers sont là : une copie à moitié reçue ne remplace jamais la bonne */
async function garder(r){const c=await caches.open(BOITE),L=fichiers(await r.clone().text()),o=await c.match(PAGE),old=o?fichiers(await o.text()):[];
  const R=await Promise.all(L.map(async u=>{const x=await fetch(u,{cache:"no-cache"});if(!x.ok||x.redirected)throw new Error("fichier refusé : "+u);return [u,x]}));
  for(const [u,x] of R)await c.put(u,x);
  await c.put(PAGE,r);
  const G=new Set([PAGE,...L,...old]);
  for(const q of await c.keys())if(!G.has(q.url))await c.delete(q)}
const copie=async u=>(await caches.open(BOITE)).match(u);

self.addEventListener("install",e=>e.waitUntil(pageNet().then(garder).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const q=e.request,u=q.url.split("#")[0];
  if(q.method!=="GET")return;
  if(q.mode==="navigate"){const p=u.split("?")[0];if(p!==PAGE&&p!==PAGE+"index.html")return;
    const net=pageNet();
    e.waitUntil(net.then(r=>garder(r.clone())).catch(()=>{}));
    e.respondWith(copie(PAGE).catch(()=>null).then(c=>c||net.then(r=>r.clone()).catch(()=>fetch(q))));
    return}
  e.respondWith(copie(u).catch(()=>null).then(c=>c||fetch(q)))});
