/* ---------- OUVERTURE SANS INTERNET ----------
   Garde sur l'appareil une copie du site (page, css, js) pour qu'il s'ouvre à chaque fois, même sans réseau.
   Ce fichier ne touche jamais aux fiches ni aux photos (IndexedDB, voir donnees.js).
   - La copie s'ouvre toujours tout de suite, sans attendre le réseau (demandé par Gio 28/12, trop lent en 3G).
   - Avec du réseau, la dernière version est cherchée en arrière-plan : le bouton « Mise à jour appli » apparaît à l'accueil (demarrage.js) ; sinon elle s'affiche à l'ouverture suivante.
   - Classeur resté ouvert : la page demande « vérifier » quand on y revient.
   - Première ouverture (pas encore de copie) : la page vient d'Internet.
   La liste des fichiers est lue dans index.html : rien à changer ici quand on ajoute un fichier js. */
const BOITE="classeur-site-1";
const PAGE=new URL("./",self.location).href;
/* absents d'index.html : pdf.js est chargé après l'ouverture ; sw.js et LICENSE servent à « Code » (code.js), même sans Internet */
const EN_PLUS=["sw.js","js/pdfjs/pdf.min.js","js/pdfjs/pdf.worker.min.js","js/pdfjs/LICENSE"].map(f=>new URL(f,PAGE).href);
const fichiers=html=>[...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>new URL(m[1],PAGE).href).filter(u=>u.startsWith(PAGE)).concat(EN_PLUS);

/* la page sur Internet ; refusée si ce n'est pas le classeur (page de connexion d'un Wi-Fi, erreur du serveur) */
async function pageNet(){const r=await fetch(PAGE,{cache:"no-store"});/* jamais une page gardée par le navigateur */
  if(!r.ok||r.redirected||!(await r.clone().text()).includes("js/demarrage.js"))throw new Error("page refusée");
  return r}
/* La page est rangée en dernier, quand tous ses fichiers sont là : une copie à moitié reçue ne remplace jamais la bonne.
   Les fichiers de la copie d'avant sont gardés : un onglet peut encore s'en servir.
   Renvoie vrai si une copie plus ancienne vient d'être remplacée. */
async function garder(r){const c=await caches.open(BOITE),html=await r.clone().text(),L=fichiers(html),o=await c.match(PAGE),old=o?await o.text():null;
  const R=await Promise.all(L.map(async u=>{const x=await fetch(u,{cache:"no-cache"});if(!x.ok||x.redirected)throw new Error("fichier refusé : "+u);return [u,x]}));
  const G=new Set([PAGE,...L,...(old?fichiers(old):[])]);
  for(const [u,x] of R)await c.put(u,x);
  await c.put(PAGE,r);
  for(const q of await c.keys())if(!G.has(q.url))await c.delete(q);
  return old!=null&&old!==html}
const prevenir=async()=>{for(const w of await self.clients.matchAll({type:"window"}))w.postMessage("nouvelle version")};
/* la page est demandée seule ; les autres fichiers seulement si elle a changé */
const verifier=async()=>{const r=await pageNet(),o=await copie(PAGE);if(o&&await o.text()===await r.clone().text())return;if(await garder(r))await prevenir()};
const copie=async u=>(await caches.open(BOITE)).match(u);

self.addEventListener("install",e=>e.waitUntil(pageNet().then(garder).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith("classeur-site-")&&k!==BOITE)await caches.delete(k);
  await self.clients.claim()})()));
self.addEventListener("message",e=>{if(e.data==="vérifier")e.waitUntil(verifier().catch(()=>{}))});
self.addEventListener("fetch",e=>{const q=e.request,u=q.url.split("#")[0];
  if(q.method!=="GET"||!u.startsWith(PAGE))return;
  if(q.mode==="navigate"){const p=u.split("?")[0];if(p!==PAGE&&p!==PAGE+"index.html")return;
    const net=pageNet();
    e.waitUntil(net.then(r=>garder(r.clone())).then(n=>n&&prevenir()).catch(()=>{}));
    e.respondWith(copie(PAGE).catch(()=>null).then(c=>c||net.then(r=>r.clone()).catch(()=>fetch(q))));
    return}
  e.respondWith(copie(u).catch(()=>null).then(c=>c||fetch(q)))});
