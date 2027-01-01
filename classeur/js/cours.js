/* ---------- COURS : icône « Cours » de l'accueil (demandé par Gio 01/01) ----------
   Ses cours et ses quiz, importés depuis un ZIP. Ils sont privés : jamais dans le dépôt ni dans le site, seulement sur l'appareil,
   dans leur propre base (« classeur-cours »), à part des fiches et de la sauvegarde.
   Chaque page s'ouvre dans un cadre isolé (sandbox) : elle ne peut pas lire les fiches. Ses réponses et ses notes (« memo ») passent par CO_PONT. */
let CODB=null,COL=null,COA=null,COY=0,coArm=false;/* base ; liste [{id, t: titre, s: 1 = sommaire}], null = pas encore lue ; cours ouvert ; place dans la liste ; « Retirer » touché une fois */
function coBase(){return new Promise((ok,ko)=>{const r=indexedDB.open("classeur-cours",1);
  r.onupgradeneeded=()=>{r.result.createObjectStore("cours",{keyPath:"id"});r.result.createObjectStore("memo",{keyPath:"id"})};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
/* fn reçoit la transaction ; terminé seulement quand tout est vraiment enregistré. L'iPhone coupe parfois le stockage : on le rouvre une fois (comme dbTry) */
async function coTx(mode,fn,re){
  try{if(!CODB)CODB=await coBase();
    return await new Promise((ok,ko)=>{const t=CODB.transaction(["cours","memo"],mode),r=fn(t);t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>ko(t.error||new Error("annulé"))})}
  catch(e){if(re||!e||!["InvalidStateError","UnknownError"].includes(e.name))throw e;CODB=null;return coTx(mode,fn,true)}}
const coTri=(a,b)=>(b.s||0)-(a.s||0)||a.t.localeCompare(b.t,"fr",{numeric:true});
async function coLoad(){COL=((await coTx("readonly",t=>t.objectStore("cours").getAll()))||[]).map(({id,t,s})=>({id,t,s})).sort(coTri)}
/* sous le nom de l'icône : « 8 cours et 1 quiz » (le sommaire ne compte pas) ; une seule page : son titre */
const coNb=()=>{if(!COL)return "";const L=COL.filter(c=>!c.s),q=L.filter(c=>/quiz/i.test(c.t)).length,n=L.length-q;return L.length===1?esc(L[0].t):L.length?[n&&n+" cours",q&&q+" quiz"].filter(Boolean).join(" et "):"À importer"};
/* Même cours d'un ZIP à l'autre : « C01 … » est reconnu à son numéro, même si le titre change ; sinon au titre, sans les numéros de cours (« Quiz C01 à C08 » puis « C01 à C09 ») */
const coId=t=>{const n=norm(t).trim(),m=/^c\d+\b/.exec(n);return m?m[0]:n.replace(/\bc\d+\b(\s*(a|-)\s*c\d+\b)?/g,"").replace(/[^a-z0-9]+/g," ").trim()||n};
const openCours=()=>{coArm=false;openTst("u","u")};
/* liste : appelée par renderList. Les pages du ZIP directement, sans dossier ajouté par le site (Gio 01/01 : le ZIP a déjà le sien) ; les deux boutons restent en bas de l'écran.
   Le sommaire (s) n'est pas montré, il ferait doublon, mais il reste sur l'appareil : les liens « Tous les cours » s'en servent */
const coHtml=()=>{const n=COL&&COL.length,hd='<div class="dh"><button onclick="goUp(\'u\')">‹ Accueil</button><h2>Cours</h2></div>';
  if(!COL)return hd+'<div class="empty">Les cours n’ont pas encore pu être lus. Reviens dans un instant.</div>';
  return hd+(n?`<div class="ccrows">${COL.filter(c=>!c.s).map(c=>`<button data-co="${esc(c.id)}" onclick="coOpen(this.dataset.co)">${esc(c.t)}</button>`).join("")}</div><p class="mut">Garde bien le ZIP : les cours ne sont pas dans la sauvegarde de tes fiches.</p>`
      :'<div class="empty">Aucun cours sur cet appareil.<br>Importe le ZIP de tes cours : ils restent ici, même sans Internet.</div>')
    +`<div id="cobas"><div><button class="${n?"":"p"}" id="coimp" onclick="$('#cofile').click()">${n?"Importer une nouvelle version":"Importer mes cours"}</button>${n?`<button class="d" id="codel" onclick="coDel()">${coArm?"Toucher encore pour confirmer":"Retirer les cours de cet appareil"}</button>`:""}</div></div>`};
/* Les réponses et les notes sont gardées : elles reviennent si les cours sont remis */
async function coDel(){if(!coArm){coArm=true;renderHome();setTimeout(()=>{if(coArm){coArm=false;if(S.tst==="u")renderHome()}},4000);return}
  coArm=false;try{await coTx("readwrite",t=>{t.objectStore("cours").clear()});COL=[];toast("Cours retirés de cet appareil.")}catch(e){toast("Impossible de retirer les cours.")}renderHome()}

/* ---------- Import ---------- */
const COMIME={css:"text/css",js:"text/javascript",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",svg:"image/svg+xml",webp:"image/webp",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",mp3:"audio/mpeg",mp4:"video/mp4",pdf:"application/pdf"};
/* fichier du ZIP désigné par une page (« ../images/a.png ») ; rien si c'est une adresse Internet ou un lien dans la page */
const coVers=(de,u)=>{u=String(u||"").trim();if(!u||/^(#|\/\/|[a-z][a-z0-9+.-]*:)/i.test(u))return "";
  const P=u[0]==="/"?[]:de.split("/").slice(0,-1);let x=u.split(/[?#]/)[0];try{x=decodeURIComponent(x)}catch(e){}
  x.split("/").forEach(s=>{if(s==="..")P.pop();else if(s&&s!==".")P.push(s)});return P.join("/")};
/* Une page = un cours complet : images, css et js rangés à côté sont mis dedans */
async function coPage(z,n,html){
  const d=new DOMParser().parseFromString(html,"text/html"),a=(u,de)=>{const v=coVers(de||n,u);return z[v]?v:""},txt=async v=>new TextDecoder().decode(await z[v]());
  const data=async v=>{const b=new Blob([await z[v]()],{type:COMIME[v.split(".").pop().toLowerCase()]||"application/octet-stream"});return new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b)})};
  const css=async(t,de)=>{for(const u of new Set([...t.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map(m=>m[1]))){const v=a(u,de);if(v)t=t.split(u).join(await data(v))}return t};
  for(const e of d.querySelectorAll("link[href]")){const v=a(e.getAttribute("href"));
    if(v&&/stylesheet/i.test(e.rel)){const s=d.createElement("style");s.textContent=await css(await txt(v),v);e.replaceWith(s)}
    /* feuille de style d'un autre site (polices) : ne bloque jamais l'affichage, surtout sans réseau */
    else if(!v&&/stylesheet/i.test(e.rel)){e.media="print";e.setAttribute("onload","this.media='all'")}}
  for(const e of d.querySelectorAll("style"))if(/url\(/.test(e.textContent))e.textContent=await css(e.textContent,n);
  for(const e of d.querySelectorAll("[src]")){const v=a(e.getAttribute("src"));if(!v)continue;
    if(e.tagName==="SCRIPT"){const t=(await txt(v)).replace(/<\/(script)/gi,"<\\/$1");
      /* script extérieur « defer » : il attend la fin de la page, comme avant */
      if(e.defer&&e.type!=="module")d.body.appendChild(e);e.removeAttribute("src");e.removeAttribute("defer");e.textContent=t}else e.setAttribute("src",await data(v))}
  return "<!DOCTYPE html>\n"+d.documentElement.outerHTML}
async function coFile(ev){
  const f=ev.target.files[0],b=$("#coimp");ev.target.value="";if(!f)return;if(b){b.disabled=true;b.textContent="Import en cours…"}
  try{
    const sig=new Uint8Array(await f.slice(0,2).arrayBuffer()),z=sig[0]===80&&sig[1]===75?await unzip(f):{[f.name]:async()=>new Uint8Array(await f.arrayBuffer())};/* une seule page .html : acceptée aussi */
    const N=Object.keys(z);if(N.some(n=>/(^|\/)fiches\.json$/.test(n)))throw new Error("fiches");if(N.some(n=>n.endsWith("js/demarrage.js")))throw new Error("code");
    const H=N.filter(n=>/\.html?$/i.test(n)&&!/(^|\/)(__MACOSX|\.)/.test(n)),ids={},P=[];if(!H.length)throw new Error("vide");
    for(const n of H){const h=new TextDecoder().decode(await z[n]()),nf=n.split("/").pop().replace(/\.html?$/i,""),
        t=(new DOMParser().parseFromString(h,"text/html").title||"").trim()||nf;let id=coId(t);
      if(P.some(p=>p.id===id))id+=" "+norm(n);/* deux pages du même nom dans le ZIP */ids[n]=id;P.push({n,h,id,t})}
    const C=[];for(const p of P){const v=new Set([...new DOMParser().parseFromString(p.h,"text/html").querySelectorAll("a[href]")].map(a=>coVers(p.n,a.getAttribute("href"))));
      /* n, l : place dans le ZIP et page → cours, pour les liens d'un cours à l'autre ; s : page qui mène à toutes les autres = sommaire */
      C.push({id:p.id,t:p.t,n:p.n,l:ids,s:P.length>2&&P.every(x=>x===p||v.has(x.n))?1:0,h:await coPage(z,p.n,p.h)})}
    /* tout ou rien ; un cours absent de ce ZIP est gardé */
    await coTx("readwrite",t=>{const o=t.objectStore("cours");C.forEach(c=>o.put(c))});
    await coLoad();toast(plural(C.length,"page")+" de cours importée"+(C.length>1?"s":"")+".");
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
  }catch(e){const m=e&&e.message;toast(m==="fiches"?"Ce fichier est la sauvegarde de tes fiches, pas tes cours.":m==="code"?"Ce fichier est le code du site, pas tes cours.":m==="vide"?"Aucune page de cours (.html) dans ce fichier.":m==="abîmé"?"Ce ZIP est abîmé : tes cours n’ont pas changé.":e&&e.name==="QuotaExceededError"?"Plus assez de place sur l’appareil : tes cours n’ont pas changé.":"Fichier non reconnu : tes cours n’ont pas changé.")}
  renderHome()}

/* ---------- Réponses et notes ----------
   Une seule mémoire (« * ») pour toutes les pages, comme le localStorage d'un vrai site : les notes se retrouvent si le ZIP change de forme (une page par cours, ou tout dans une seule).
   Exception CO_SEUL : même nom dans chaque cours des anciennes pages, gardé cours par cours. Avant (?v=20270101h), chaque page avait sa mémoire : réunies une fois ici, et jamais effacées. */
const CO_SEUL="notes-v1",coOu=(id,k)=>k===CO_SEUL?id:"*";
let COQ=Promise.resolve();/* écritures l'une après l'autre : la dernière gagne toujours */
/* deux valeurs pour le même nom : listes de notes réunies (par id), sinon la plus complète */
function coUnir(a,b){try{const x=JSON.parse(a),y=JSON.parse(b);if(Array.isArray(x)&&Array.isArray(y))return JSON.stringify(x.concat(y.filter(n=>!x.some(m=>m&&n&&m.id===n.id))).sort((m,n)=>((m&&m.t)||0)-((n&&n.t)||0)))}catch(e){}
  return b.length>a.length?b:a}
async function coMemo(id){await COQ;const T=(await coTx("readonly",t=>t.objectStore("memo").getAll()))||[],un=T.find(m=>m.id===id);let c=T.find(m=>m.id==="*");
  if(!c){const v={};T.forEach(m=>Object.entries(m.v||{}).forEach(([k,x])=>{if(k!==CO_SEUL)v[k]=k in v?coUnir(v[k],x):x}));c={id:"*",v};if(T.length)await coTx("readwrite",t=>{t.objectStore("memo").put(c)})}
  const M={...c.v};if(un&&un.v&&CO_SEUL in un.v)M[CO_SEUL]=un.v[CO_SEUL];return M}
/* un seul changement à la fois, relu et écrit d'un coup : deux onglets ne s'effacent pas leurs notes */
const coNote=(id,k,x)=>coTx("readwrite",t=>{const o=t.objectStore("memo"),w=coOu(id,k),r=o.get(w);r.onsuccess=()=>{const m=r.result||{id:w,v:{}};if(x==null)delete m.v[k];else m.v[k]=x;o.put(m)}});

/* ---------- Lecture ---------- */
/* Ajouté au début de chaque cours. Le cadre isolé n'a pas de stockage : localStorage est remplacé par une copie (M), et chaque changement est envoyé au classeur.
   Liens : dans la page = défile ; vers un autre cours (fichier du ZIP, ou artéfact dont le nom commence par C01…) = l'ouvre ici ; Internet = nouvel onglet. */
function CO_PONT(id,M,n,L){
  const dire=x=>window.parent.postMessage(Object.assign({cours:id},x),"*"),ecrit=(k,v)=>dire({k,v}),
    api={getItem:k=>Object.prototype.hasOwnProperty.call(M,k)?M[k]:null,setItem:(k,v)=>{M[k]=String(v);ecrit(k,M[k])},removeItem:k=>{delete M[k];ecrit(k,null)},clear:()=>{for(const k in M)api.removeItem(k)},key:i=>Object.keys(M)[i]??null,get length(){return Object.keys(M).length}};
  Object.defineProperty(window,"localStorage",{value:api,configurable:true});
  const T={};Object.defineProperty(window,"sessionStorage",{value:{getItem:k=>k in T?T[k]:null,setItem:(k,v)=>{T[k]=String(v)},removeItem:k=>{delete T[k]},clear:()=>{for(const k in T)delete T[k]}},configurable:true});
  document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";/* le site est toujours sombre */
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a||e.defaultPrevented)return;const h=a.getAttribute("href");
    if(h[0]==="#"){e.preventDefault();const c=h.length>1&&document.getElementById(decodeURIComponent(h.slice(1)));try{location.hash=h}catch(x){}/* page qui change d'écran avec « # » */if(c)c.scrollIntoView();else if(h==="#")scrollTo(0,0);return}
    let p="";try{p=decodeURIComponent(new URL(h,"http://zip/"+n).pathname.slice(1))}catch(x){}
    const c=(!/^[a-z][a-z0-9+.-]*:/i.test(h)&&L[p])||(/claude\.ai\//.test(h)&&(/^\s*(c\d+)\b/i.exec(a.textContent)||[])[1]);
    if(c){e.preventDefault();dire({ouvre:c.toLowerCase()});return}
    if(/^https?:/i.test(h)){a.target="_blank";a.rel="noopener"}else if(!/^(mailto|tel|data|blob):/i.test(h))e.preventDefault()})}
const coDoc=(c,m)=>{const h=c.h,s="<script>("+CO_PONT+")("+[c.id,m,c.n||"",c.l||{}].map(v=>JSON.stringify(v).replace(/</g,"\\u003c")).join()+")</"+"script>",x=h.replace(/<head[^>]*>/i,t=>t+s);return x===h?s+h:x};
async function coOpen(id){
  let c=null,M=null;try{c=await coTx("readonly",t=>t.objectStore("cours").get(id));M=await coMemo(id)}catch(e){}
  if(!c||!M){toast("Ce cours n’a pas pu être ouvert.");return}
  if(!$("#cours").classList.contains("on"))COY=window.scrollY;COA=id;$("#cot").textContent=c.t;
  /* cadre refait à chaque fois : rien ne reste du cours d'avant */
  const i=document.createElement("iframe");i.setAttribute("sandbox","allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox");i.title=c.t;i.srcdoc=coDoc(c,M);
  $("#cofr").replaceChildren(i);openOv("cours")}
function coClose(){closeOv("cours");COA=null;setTimeout(()=>{if(!COA)$("#cofr").replaceChildren()},300);/* une dernière réponse peut encore arriver */window.scrollTo(0,COY)}
window.addEventListener("message",e=>{const i=$("#cofr iframe"),x=e.data;if(!i||e.source!==i.contentWindow||!x||typeof x!=="object"||!arr(COL).some(c=>c.id===x.cours))return;
  if(typeof x.k==="string"&&(x.v==null||typeof x.v==="string")){COQ=COQ.then(()=>coNote(x.cours,x.k,x.v)).catch(()=>toast("Ta réponse n’a pas pu être enregistrée."));return}
  if(typeof x.ouvre==="string"&&COA){if(COL.some(c=>c.id===x.ouvre))coOpen(x.ouvre);else toast("Ce cours n’est pas sur cet appareil.")}});
