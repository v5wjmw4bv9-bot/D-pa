/* ---------- 2. STOCKAGE (IndexedDB, sur le téléphone) ---------- */
let db=null;
const req=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
function openDb(){return new Promise((ok,ko)=>{const r=indexedDB.open("classeur-depannage",1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("fiches",{keyPath:"id"});d.createObjectStore("fichiers",{keyPath:"id"});d.createObjectStore("meta",{keyPath:"k"})};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
/* L'iPhone coupe parfois l'accès au stockage quand la page est restée en arrière-plan : on le rouvre et on refait l'opération, sinon plus rien ne s'enregistre */
const dbTry=async fn=>{try{return await fn()}catch(e){if(!db||!e||!["InvalidStateError","UnknownError"].includes(e.name))throw e;db=await openDb();return fn()}};
const rd=(s,fn)=>dbTry(()=>req(fn(db.transaction(s,"readonly").objectStore(s))));
/* écriture : terminée seulement quand le téléphone a vraiment tout enregistré (mémoire pleine = erreur, pas un faux « Fiche enregistrée ») */
const wr=(s,fn)=>dbTry(()=>new Promise((ok,ko)=>{const t=db.transaction(s,"readwrite"),r=fn(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>ko(t.error||r.error||new Error("annulé"))}));
const DB={all:s=>rd(s,o=>o.getAll()),get:(s,k)=>rd(s,o=>o.get(k)),put:(s,v)=>wr(s,o=>o.put(v)),del:(s,k)=>wr(s,o=>o.delete(k)),clr:s=>wr(s,o=>o.clear()),keys:s=>rd(s,o=>o.getAllKeys())};
const S={fiches:[],q:"",client:null,pd:null,auto:null,eq:null,back:[],cur:null,dirty:false,listes:{nature:["Mécanique","Électrique"],automate:[],generatrice:[],moteur:[],regulateur:[],dossier:[]}};
let E=null,PICK=0;
const urls={};
async function furl(id){if(!urls[id]){const r=await DB.get("fichiers",id);if(!r)return "";urls[id]=URL.createObjectURL(r.blob)}return urls[id]}
/* Petites images des écrans de saisie (.thumbs) : une miniature, faite une seule fois par photo, l'une après l'autre. Avec les photos entières, une fiche de 20 photos
   prenait 240 Mo, rechargés à chaque bouton touché : l'iPhone se figeait (Gio 31/12) */
const MINI={};let MINQ=Promise.resolve();
const mini=im=>{const id=im.dataset.f;if(MINI[id]){im.src=MINI[id];return}
  MINQ=MINQ.then(async()=>{if(!im.isConnected)return;/* écran refait ou fermé entre-temps */
    if(!MINI[id]){const r=await DB.get("fichiers",id);if(!r)return;MINI[id]=URL.createObjectURL(await imgJpg(r.blob,400,.75)||r.blob)}im.src=MINI[id]}).catch(()=>{})};
function hydrate(root){root.querySelectorAll("img[data-f]").forEach(async im=>{if(im.closest(".thumbs"))return mini(im);im.src=await furl(im.dataset.f)})}
/* Fiche complétée : les cases manquantes (rubriques, étapes, photos…) sont ajoutées vides.
   Une fiche importée incomplète ne peut ainsi jamais bloquer le classeur. Renvoie null si ce n'est pas une fiche. */
const arr=v=>Array.isArray(v)?v:[];
function fixFiche(f){if(!f||typeof f!=="object"||f.id==null||f.id==="")return null;f.id=String(f.id);if(typeof f.titre!=="string")f.titre=String(f.titre||NOTI);
  f.sections=arr(f.sections).filter(s=>s&&typeof s==="object");
  f.sections.forEach(s=>{if(!s.id)s.id=uid();if(!TYPES[s.type])s.type="texte";if(s.titre==null)s.titre="";if(!s.data||typeof s.data!=="object")s.data={};
    s.rows=arr(s.rows).filter(r=>r&&typeof r==="object");s.files=arr(s.files).filter(x=>x&&x.fid);
    s.items=arr(s.items).filter(it=>it&&typeof it==="object");s.items.forEach(it=>{if(it.t==null)it.t="";it.files=arr(it.files).filter(x=>x&&x.fid);
      if(it.subs!=null){it.subs=arr(it.subs).filter(u=>u&&typeof u==="object");it.subs.forEach(u=>{if(u.t==null)u.t="";u.files=arr(u.files).filter(x=>x&&x.fid)})}});
    s.rows.forEach(r=>{if(r.files)r.files=arr(r.files).filter(x=>x&&x.fid)})});
  f.res=arr(f.res).filter(x=>x&&x.fid);if(!f.res.length)delete f.res;/* photos à placer (fiche « À finir ») */
  return f}
const resOf=f=>arr(f&&f.res),resIds=f=>resOf(f).flatMap(x=>[x.fid,x.rid]);
/* photos d'une fiche placées depuis la réserve : src = {fid: photo d'origine, w: largeur de la photo placée}, gardé tant que la fiche est « À finir » */
const srcPh=f=>f.sections.flatMap(secFiles).filter(x=>x&&x.src),srcIds=f=>srcPh(f).map(x=>x.src.fid);
/* Information importante qui manque pour ranger la fiche (Gio 27/12) : la case « À finir » se coche toute seule (afauto = cochée par le classeur) à l'enregistrement,
   et se décoche dès que l'information est là. Une case cochée par Gio n'est jamais décochée. afok = procédure ou dépannage sans équipement, décochée exprès par Gio : on n'insiste pas. */
const NOTI="Sans titre";
const sansPlace=f=>!clientOf(f)&&!f.dossier&&!autoOf(f);/* ni client, ni dossier, ni Procédure, ni Dépannage : resterait en bas de l'accueil */
const afManque=f=>[f.titre===NOTI&&"le titre",sansPlace(f)&&(f.iso===2?"le client":"le client ou le dossier"),autoOf(f)&&!f.exp/* retour d'expérience : équipement facultatif */&&!f.dossier&&!f.afok&&!EQUIP.some(([k])=>eqVals(f,k).length)&&"l’équipement"].filter(Boolean);
/* old : à l'ouverture du classeur, seules les fiches restées en bas de l'accueil sont déplacées */
function afAuto(f,old){const M=afManque(f);
  if(M.length){if(!f.afinir&&(!old||sansPlace(f)))f.afinir=f.afauto=1}
  else if(f.afauto){delete f.afauto;if(!resOf(f).length)delete f.afinir}}
async function load(){
  S.fiches=(await DB.all("fiches")).map(fixFiche).filter(Boolean).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  S.fiches.forEach(f=>{f.sections.forEach(s=>{if(s.form==="impact")s.rows.forEach(r=>{if(r.um&&r.umin==null&&r.umax==null){const [a,b]=String(r.um).split("/");r.umin=(a||"").trim();r.umax=(b||"").trim();delete r.um}if(r.fm&&r.fmin==null&&r.fmax==null){const [a,b]=String(r.fm).split("/");r.fmin=(a||"").trim();r.fmax=(b||"").trim();delete r.fm}if(r.res==="OK")r.res="Conforme";else if(r.res==="NOK")r.res="Non conforme"});s.items.forEach(it=>{if(!it.files)it.files=[]});if(s.form==="stag")s.rows.forEach(r=>{if(!r.sig&&(r.sigM||r.sigA))r.sig=r.sigM||r.sigA;delete r.sigM;delete r.sigA})});if(f.pres){const p=f.sections.find(s=>s.form==="pres"),g=f.sections.find(s=>s.form==="fsig");if(p&&g&&p.data.formateur&&!g.data.formateur)g.data.formateur=p.data.formateur;if(p&&g)delete p.data.formateur;if(p)delete p.data.repere}});
  const m=await DB.get("meta","listes"),L=(m&&m.v)||{};S.listes.ordre=Array.isArray(L.ordre)?L.ordre:[];S.listes.parent=(L.parent&&typeof L.parent==="object")?L.parent:{};S.listes.photos=phFix(L.photos);S.listes.scans=scFix(L.scans);S.listes.mots=(Array.isArray(L.mots)?L.mots:[]).filter(w=>typeof w==="string");
  S.listes.tests=Object.fromEntries(Object.entries(L.tests&&typeof L.tests==="object"?L.tests:{}).filter(([,id])=>S.fiches.some(f=>same(f.id,id))));/* procédure liée à chaque calcul de « Mesures » */
  S.listes.eqx=(Array.isArray(L.eqx)?L.eqx:[]).filter(x=>Array.isArray(x)&&/^x_/.test(x[0])&&String(x[1]||"").trim());
  EQUIP.splice(4);/* repart des 4 équipements de base : après un import, ceux de l'ancien classeur disparaissent */
  S.listes.eqx.forEach(x=>{if(!EQUIP.some(e=>e[0]===x[0]))EQUIP.push([x[0],String(x[1])])});/* types d'équipement ajoutés par Gio */
  for(const k of ["nature",...EQUIP.map(x=>x[0]),"dossier"]){
    const base=k==="nature"?["Mécanique","Électrique"]:[];
    /* nature et dossier : une seule valeur (un nom de dossier peut contenir une virgule) ; équipements : plusieurs valeurs séparées par « , » */
    const vals=f=>k==="nature"||k==="dossier"?[String(f[k]||"").trim()]:eqVals(f,k);
    S.listes[k]=[...new Set(base.concat(arr(L[k]),S.fiches.flatMap(vals)).filter(v=>v&&v!=="Tous").map(String))];
    if(k!=="nature")S.listes[k].sort((a,b)=>a.localeCompare(b,"fr"));
  }
  /* références connues par marque : celles de la liste gardée + celles des fiches */
  S.listes.refs={};EQUIP.forEach(([k])=>{const R=(L.refs||{})[k];if(R&&typeof R==="object")Object.keys(R).forEach(m=>arr(R[m]).forEach(r=>refAdd(k,m,String(r))));
    S.fiches.forEach(f=>{const r=refOf(f,k);if(r)refAdd(k,eqVals(f,k)[0],r)})});
  S.fiches.forEach(f=>afAuto(f,true));
}
/* Équipements d'une fiche (ligne sous le titre) : clé, libellé. Génératrice et Régulateur ajoutés le 18/12/2026 (absents des anciennes fiches = vides). */
const EQUIP=[["automate","Automate"],["generatrice","Génératrice"],["moteur","Moteur"],["regulateur","Régulateur"]];
/* Plusieurs valeurs possibles par équipement (ex. 2 automates) : gardées dans le même champ, séparées par « , » (les anciennes fiches à une valeur restent valables) */
const eqVals=(f,k)=>String((f&&f[k])||"").split(",").map(v=>v.trim()).filter(Boolean);
/* Référence sous la marque (ex. Moteur : Mitsubishi → S12R), demandé par Gio 24/12. Fiche : refs = { moteur: "S12R" } ;
   listes : refs = { moteur: { Mitsubishi: ["S12R"] } }. Pas pour l'automate (sa valeur est déjà le modèle) ni pour « Tous ». */
const refOk=(f,k)=>{const V=eqVals(f,k);return k!=="automate"&&V.length===1&&V[0]!=="Tous"};
const refOf=(f,k)=>refOk(f,k)?String((f.refs&&f.refs[k])||"").trim():"";
const refList=(k,m)=>((S.listes.refs||{})[k]||{})[m]||[];
function refAdd(k,m,r){const R=S.listes.refs=S.listes.refs||{},K=R[k]=R[k]||{},A=K[m]=K[m]||[];if(r&&!A.includes(r)){A.push(r);A.sort((a,b)=>a.localeCompare(b,"fr",{numeric:true}))}}
const eqLines=f=>EQUIP.map(([k,l])=>{const v=String(f[k]||"").trim();return v&&l+" : "+[v,refOf(f,k)].filter(Boolean).join(" ")});/* « Moteur : Mitsubishi S12R » */
const eqTags=f=>[f.nature].concat(eqLines(f)).filter(Boolean);
const tagsHtml=f=>eqTags(f).concat(f.dossier?["🗂️ "+f.dossier]:[]).map(t=>`<span class="tag">${esc(t)}</span> `).join("");
/* Toutes les photos et documents d'une rubrique : rubrique, étapes, sous-étapes (1.1, 1.2…) et lignes de tableau */
const secFiles=s=>s.files.concat(...s.items.flatMap(it=>[it.files||[]].concat((it.subs||[]).map(u=>u.files||[]))),...(s.rows||[]).map(r=>r.files||[]));
/* Toutes les photos et documents utilisés quelque part (fiches, réserves, dossiers photos). Une photo peut servir à plusieurs fiches (« Dupliquer ») : on n'efface que ce qui n'est pas dans cette liste */
const usedIds=L=>new Set(L.flatMap(f=>f.sections.flatMap(s=>secFiles(s).flatMap(x=>[x.fid,x.rid])).concat(resIds(f),srcIds(f))).concat(phIds()));
/* Ménage : un fichier qui ne sert plus est d'abord noté (« orphelins »), et effacé seulement s'il ne sert toujours pas 2 jours après.
   Une photo n'est ainsi jamais effacée sur un malentendu (ex. le classeur ouvert dans deux onglets). */
async function cleanup(ms=2*864e5){
  const d=await DB.get("meta","draft"),dr=d&&fixFiche(d.v),used=usedIds(S.fiches.concat(dr?[dr]:[]));
  const m=await DB.get("meta","orphelins"),O=(m&&m.v)||{},N={},t=Date.now();
  for(const id of await DB.keys("fichiers"))if(!used.has(id)){const t0=O[id]||t;if(t-t0>=ms)await DB.del("fichiers",id);else N[id]=t0}
  if(JSON.stringify(N)!==JSON.stringify(O))await DB.put("meta",{k:"orphelins",v:N});
}
let CHGN=0;/* nombre de changements : ce qui est modifié pendant un export reste à exporter */
let REV=null;/* marque du dernier changement : différente = un autre onglet a modifié le classeur */
/* Empreinte du classeur (fiches, dossiers, dossiers photos), sans les dates ni l'ordre : comparée à celle de la dernière sauvegarde.
   Fiche créée puis supprimée = même empreinte = rien à sauvegarder. Sans empreinte connue, ou au moindre écart : orange. */
function clSig(F,L){
  const srt=(k,v)=>k==="updatedAt"||k==="createdAt"?undefined:v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v,
    t=JSON.stringify([F.slice().sort((a,b)=>String(a.id)<String(b.id)?-1:1),(L.dossier||[]).slice().sort(),L.parent||{},L.photos||null].concat(Object.keys(L.tests||{}).length?[L.tests]:[],(L.scans||[]).length?[{scans:L.scans}]:[]),srt);
  let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  return t.length+"-"+(a>>>0).toString(36)+"-"+(b>>>0).toString(36)}
/* t : heure de la sauvegarde (absente si on ne la connaît pas) */
const sigSave=(v,t)=>{SVT=t||null;return DB.put("meta",{k:"saved",v,t:SVT}).catch(()=>{})};
const svtLoad=async()=>{const m=await DB.get("meta","saved");SVT=(m&&m.t)||null};
async function sigSame(){try{const m=await DB.get("meta","saved");return !!(m&&m.v)&&m.v===clSig(S.fiches,S.listes)}catch(e){return false}}
async function setDirty(v){if(v)CHGN++;if(v&&await sigSame())v=false;S.dirty=v;REV=uid();try{await DB.put("meta",{k:"dirty",v,r:REV})}catch(e){}saveMark()}
/* Retour sur la page : si le classeur a été modifié dans un autre onglet, on relit tout. Sinon cet onglet garderait d'anciennes listes et écraserait les nouvelles. */
async function tabSync(){if(!db||edOn||(EXP&&EXP.busy))return;
  try{const m=await DB.get("meta","dirty");if(!m||!m.r||m.r===REV||edOn)return;REV=m.r;S.dirty=!!m.v;CHGN++;await svtLoad();await load();if(PORTE==="vide")porte("");/* sauvegarde remise dans un autre onglet */if($("#home").style.display!=="none")renderHome()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")tabSync()});
/* Rappel discret : le badge devient orange tant que des changements ne sont pas exportés (« Sauvegarder »), puis tant que le code d'une nouvelle version du site n'est pas enregistré (« Code », Gio 30/12). Les deux à faire : deux boutons orange côte à côte à l'accueil (#svc, Gio 01/01) */
function saveMark(){const b=$("#svb"),d=!!(S.dirty&&(S.fiches.length||phIds().length)),c=codeDue();b.classList.toggle("due",d);b.classList.toggle("cod",!d&&c);b.textContent=d?"Sauvegarder":c?"Code":"À jour";$("#codeb").classList.toggle("cod",c);$("#svc").hidden=!(d&&c);b.parentNode.classList.toggle("deux",d&&c);svtShow()}
/* Badge : toucher l'orange lance la sauvegarde. Appui long ou clic droit, vert ou orange : écran Exporter / Importer (choix de Gio 28/12) */
let SVL=false;
function svcGo(){if(SVL){SVL=false;return}openMenu();codeSave()}
function svbGo(){if(SVL){SVL=false;return}if($("#svb").classList.contains("due")){openMenu();exportAll()}else if(codeDue())svcGo();else toast("Tout est sauvegardé. Appui long ou clic droit pour importer.")}
["#svb","#svc"].forEach(s=>{const b=$(s);let T=null,x=0,y=0;const stop=()=>{clearTimeout(T);T=null},go=()=>{stop();SVL=true;openMenu()};
  b.addEventListener("pointerdown",e=>{SVL=false;stop();if(e.button)return;x=e.clientX;y=e.clientY;T=setTimeout(go,500)});
  b.addEventListener("pointermove",e=>{if(T&&Math.hypot(e.clientX-x,e.clientY-y)>8)stop()});
  ["pointerup","pointercancel","pointerleave"].forEach(n=>b.addEventListener(n,stop));
  b.addEventListener("contextmenu",e=>{e.preventDefault();if(!SVL)go()})});
/* Heure de la dernière sauvegarde, sous le titre de l'accueil */
let SVT=null;
function svtShow(){const e=$("#svt"),on=SVT&&document.body.classList.contains("acc");e.style.display=on?"":"none";if(!on)return;
  const d=new Date(SVT),j=d.toDateString()===new Date().toDateString()?"":"le "+d.toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})+" à ";
  e.textContent="Dernière sauvegarde : "+j+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}

/* ---------- 8. EXPORT / IMPORT / PDF ---------- */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
/* fichier d'un ZIP : lu une fois pour son contrôle, puis laissé dans le stockage du téléphone (b) au lieu d'être recopié en mémoire */
const zent=async(n,b)=>{const d=new Uint8Array(await b.arrayBuffer());return {n,b,c:crc(d),L:d.length}};
/* files : [{n: nom, d: contenu}] ou fichiers préparés par zent */
function zip(files){
  const enc=new TextEncoder();let off=0;const loc=[],cen=[];
  files.forEach(f=>{
    const n=enc.encode(f.n),c=f.b?f.c:crc(f.d),L=f.b?f.L:f.d.length;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,L,true);h.setUint32(22,L,true);h.setUint16(26,n.length,true);
    loc.push(new Uint8Array(h.buffer),n,f.b||f.d);
    const g=new DataView(new ArrayBuffer(46));g.setUint32(0,0x02014b50,true);g.setUint16(4,20,true);g.setUint16(6,20,true);g.setUint16(8,0x0800,true);g.setUint16(14,0x21,true);g.setUint32(16,c,true);g.setUint32(20,L,true);g.setUint32(24,L,true);g.setUint16(28,n.length,true);g.setUint32(42,off,true);
    cen.push(new Uint8Array(g.buffer),n);off+=30+n.length+L;
  });
  const cl=cen.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
  return new Blob([...loc,...cen,new Uint8Array(e.buffer)]);
}

/* Contenu d'un ZIP : { nom: fonction qui lit ce fichier }. Seuls les fichiers demandés sont lus (une sauvegarde contient aussi tous les PDF, inutiles pour « Importer ») */
async function unzip(f){
  const part=async(a,b)=>new Uint8Array(await f.slice(a,b).arrayBuffer()),z0=Math.max(0,f.size-65557),t=await part(z0,f.size),tv=new DataView(t.buffer);let e=t.length-22;
  while(e>=0&&tv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;
  const n=tv.getUint16(e+10,true),dec=new TextDecoder(),out={},p0=tv.getUint32(e+16,true),u8=await part(p0,p0+tv.getUint32(e+12,true)),dv=new DataView(u8.buffer);let p=0;
  for(let i=0;i<n;i++){
    const m=dv.getUint16(p+10,true),sz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    /* ZIP refait par l'iPhone ou l'ordinateur (dézippé puis rezippé) : compressé (m = 8). Contrôle de chaque fichier lu (cr) : une sauvegarde abîmée ne remplace jamais le classeur */
    const cr=dv.getUint32(p+16,true);
    out[dec.decode(u8.subarray(p+46,p+46+nl))]=async()=>{const h=new DataView((await part(lo,lo+30)).buffer),s=lo+30+h.getUint16(26,true)+h.getUint16(28,true);let d=await part(s,s+sz);
      if(m===8)d=new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());else if(m!==0)throw 0;
      if(crc(d)!==cr)throw new Error("abîmé");return d};p+=46+nl+xl+cl;
  }
  return out;
}
const MIME={pdf:"application/pdf",zip:"application/zip",json:"application/json",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"};
/* Téléchargement direct d'un fichier (ordinateur, ou navigateur sans partage) */
function saveFile(f){const u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)}
/* Partage de l'iPhone (« Enregistrer dans Fichiers »…) ; sans partage : téléchargement un par un. false = annulé ou impossible */
async function shareFiles(files){
  try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files});return true}}
  catch(e){if(e&&e.name==="AbortError")return false;toast("Partage impossible : "+((e&&e.message)||"erreur"));return false}
  for(const f of files){saveFile(f);if(files.length>1)await new Promise(r=>setTimeout(r,400))}
  return true}
/* Renvoie false si l'envoi a été annulé (partage fermé) ou a échoué ; null si l'iPhone redemande un toucher avant de partager (seulement si tap) */
async function dl(name,data,tap){
  if(CAP&&/\.pdf$/i.test(name)){CAP.push(data);return true}
  if(PDFV&&/\.pdf$/i.test(name)){if(PSTOP&&PSTOP())return false;/* refermé entre-temps */PDFV=false;pvSend(!PANX);PVP=showPdf(data,name);PVP.catch(()=>{});return true}
  const ext=name.split(".").pop().toLowerCase(),type=data.type||MIME[ext]||"application/octet-stream";
  try{const d=window.claude&&window.claude.use&&await window.claude.use("downloads");if(d){await d.save({filename:name,data});return true}}
  catch(e){if(e&&e.code==="declined")return false}
  const file=new File([data],name,{type});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){if(tap&&navigator.userActivation&&!navigator.userActivation.isActive)return null;await navigator.share({files:[file]});return true}}
  catch(e){if(e&&e.name==="AbortError")return false;if(tap&&e&&e.name==="NotAllowedError")return null}
  try{saveFile(file);return true}
  catch(e){toast("Échec du téléchargement.");return false}
}
/* Export : un PDF de chaque fiche, rangé dans les mêmes dossiers que sur le site (demandé par Gio 24/12) :
   PDF/Clients/<client>/, PDF/Procédures/<équipement>/<marque ou modèle>/<référence>/, PDF/Dépannage/…, PDF/<dossier personnel>/, PDF/À finir/<type>/.
   Une fiche visible dans plusieurs dossiers est copiée dans chacun ; une fiche « Tous » est une seule fois, directement dans le dossier de l'équipement.
   Les noms ne changent pas d'un export à l'autre (ni date, ni ordre de modification) : Gio dézippe par-dessus l'ancien dossier. */
let CAP=null;
const safeDir=t=>String(t||"").replace(/[\\/:*?"<>|]+/g,"-").replace(/^[\s.]+|[\s.]+$/g,"").slice(0,60).trim()||"Sans nom";
const fichesStables=()=>S.fiches.slice().sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)||(a.id<b.id?-1:a.id>b.id?1:0));
/* un seul nom de dossier par client, même si le nom est écrit de deux façons (majuscules, accents) : celui de sa plus ancienne fiche */
const clientDir=k=>{const f=fichesStables().find(x=>norm(clientOf(x))===k);return safeDir(capName(f?clientOf(f):k))};
/* chemin d'un dossier du classeur, avec les dossiers qui le contiennent */
const keyPath=k=>{const P=[];let n=0;while(k&&n++<50){P.unshift(safeDir(keyName(k)));k=par(k)}return P.join("/")};
/* Dossiers où la fiche est visible sur le site (mêmes règles que renderList) */
function ficheDirs(f){
  const c=clientOf(f),a=autoOf(f),out=[];
  if(f.afinir)return [keyPath("f")+"/"+(a?safeDir(a[2]):c?"Client - "+clientDir(norm(c)):"Autres fiches")];
  if(c)out.push(keyPath("c")+"/"+clientDir(norm(c)));
  if(f.dossier&&S.listes.dossier.includes(f.dossier))out.push(keyPath("d:"+f.dossier));
  if(a&&!inSub(f,"a:"+a[0])){
    const top=keyPath("a:"+a[0]),n=out.length;
    EQUIP.forEach(([k])=>{const V=eqVals(f,k),d=top+"/"+safeDir(eqLbl(k)),r=refOf(f,k);
      if(V.includes("Tous"))out.push(d);else V.forEach(v=>out.push(d+"/"+safeDir(v)+(r?"/"+safeDir(r):"")))});
    if(out.length===n)out.push(top);
  }
  if(!out.length)out.push("Autres fiches");
  return out.filter((d,i)=>out.findIndex(x=>x.toLowerCase()===d.toLowerCase())===i);
}
async function allPdfs(step){
  const out=[],used=new Set(),F=fichesStables();out.bad=[];
  for(const [i,f] of F.entries()){if(step)step(i+1,F.length);
    const b=await pdfBlob(f);/* avec ses annexes : dans Fichiers, les liens ne s'ouvrent pas (Gio 24/12) */if(!b){out.bad.push(f.titre);continue}
    const z=await zent("",b),base=pdfBase(f);
    for(const x of ficheDirs(f)){const dr="PDF/"+x;let n=dr+"/"+base+".pdf",k=2;while(used.has(n.toLowerCase()))n=dr+"/"+base+" ("+(k++)+").pdf";used.add(n.toLowerCase());out.push({...z,n})}
  }
  /* scans : avec les fiches de leur client (« Scans à ranger » : à part) ; du plus ancien au plus récent, pour des noms stables */
  for(const x of arr(S.listes.scans).slice().reverse()){const b=await scBlob(x);if(!b){out.bad.push(scNom(x));continue}
    const dr="PDF/"+keyPath("c")+"/"+(x.c?clientDir(x.c):"Scans à ranger"),base=scPdfNom(x);let n=dr+"/"+base+".pdf",k=2;while(used.has(n.toLowerCase()))n=dr+"/"+base+" ("+(k++)+").pdf";used.add(n.toLowerCase());out.push(await zent(n,b))}
  return out;
}
/* Export en cours ou prêt. Safari n'autorise le partage que juste après un toucher : si la préparation a été longue,
   le bouton devient « Enregistrer la sauvegarde » et un 2e toucher ouvre le partage (avant : simple téléchargement, sans le menu de partage). */
let EXP=null;/* {busy} pendant la préparation, puis {name,z,n (valeur de CHGN au départ)} */
const expBtn=(t,off)=>{const b=$("#expb");b.textContent=t;b.disabled=!!off};
function expEnd(){EXP=null;expBtn("Exporter")}
async function expSend(tap){const X=EXP,ok=await dl(X.name,X.z,tap);
  if(ok){await sigSave(X.sig,Date.now());await setDirty(X.n!==CHGN);menuClose();toast(S.dirty?"Des fiches ont changé depuis : sauvegarde encore une fois.":"Sauvegarde faite.");return}/* pas confirmé : « Sauvegarde » reste orange, le fichier reste prêt */
  expBtn("Enregistrer la sauvegarde");if(ok===null)toast("Sauvegarde prête : touche « Enregistrer la sauvegarde ».");else expAsk()}
/* Partage vers un raccourci : l'iPhone peut répondre « annulé » même quand le raccourci a réussi (https://developer.apple.com/forums/thread/859419).
   Impossible de le distinguer d'une vraie annulation : on demande, et seul « Oui » enlève l'orange. */
function expAsk(){$("#expqh").textContent=new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});openOv("expq")}
async function expYes(){const X=EXP;closeOv("expq");if(!X||X.busy)return;
  await sigSave(X.sig,Date.now());if(X.n!==CHGN&&!await sigSame()){await setDirty(true);menuClose();toast("Des fiches ont changé depuis : sauvegarde encore une fois.");return}
  await setDirty(false);menuClose();toast("Sauvegarde confirmée.")}
async function exportAll(){
  if(EXP&&EXP.busy)return;if(EXP&&EXP.n===CHGN)return expSend();
  EXP={busy:1};expBtn("Préparation…",1);const n0=CHGN;PCA=new Map();
  try{
    /* les fiches d'abord, puis les photos : une photo ajoutée pendant l'export ne peut pas manquer */
    const fiches=S.fiches.slice(),listes=JSON.parse(JSON.stringify(S.listes)),d0=await DB.get("meta","draft"),dr=d0&&fixFiche(d0.v),
      enc=new TextEncoder(),zf=[],manifest=[],sig=clSig(fiches,listes),used=usedIds(fiches.concat(dr?[dr]:[]));let lost=0,msg="";
    for(const id of used){const r=await DB.get("fichiers",id);if(!r)continue;
      let z;const ext=((r.name||"").split(".").pop()||"bin").replace(/[^a-z0-9]/gi,"").slice(0,6)||"bin",path="fichiers/"+r.id+"."+ext;
      try{z=await zent(path,r.blob)}catch(e){lost++;continue}/* une photo illisible n'empêche pas de sauvegarder le reste */manifest.push({id:r.id,name:r.name||"",type:r.type||"",path});zf.push(z);
    }
    if(window.jspdf){const P=await allPdfs((i,n)=>expBtn("Préparation… "+i+" / "+n,1));for(const x of P)zf.push(x);if(P.bad.length)msg="PDF impossible pour : "+P.bad.join(", ")+". Les fiches et les photos sont bien dans la sauvegarde."}
    else msg="PDF non ajoutés (module PDF non chargé) : la sauvegarde est faite quand même.";
    if(lost)msg=plural(lost,"photo")+" illisible"+(lost>1?"s":"")+" : pas dans la sauvegarde. "+msg;
    /* photos allégées de chaque client : PDF/Clients/<client>/Photos/<dossier photos>/ et …/Photos/Fiches/<fiche>/ */
    {const C={};phKeys().forEach(k=>C[k]=[]);/* client dont il ne reste que les photos : gardé aussi */
      fichesStables().forEach(f=>{const c=clientOf(f);if(c)(C[norm(c)]=C[norm(c)]||[]).push(f)});
      for(const k in C)for(const x of await clientPhotoEntries(k,C[k],"PDF/"+keyPath("c")+"/"+clientDir(k)+"/Photos/"))zf.push(x)}
    zf.unshift({n:"fiches.json",d:enc.encode(JSON.stringify({app:"classeur-depannage",schema:6,exportedAt:new Date().toISOString(),fiches,listes,manifest}))});
    const dn=new Date(),p2=n=>String(n).padStart(2,"0");
    EXP={n:n0,sig,name:"classeur-"+dn.getFullYear()+"-"+p2(dn.getMonth()+1)+"-"+p2(dn.getDate())+"-"+p2(dn.getHours())+"h"+p2(dn.getMinutes())+".zip",z:zip(zf)};
    await expSend(true);if(msg)toast(msg);
  }catch(e){expEnd();toast("Export impossible : "+((e&&e.message)||"erreur"))}finally{PCA=null}
}
/* Dossier client : appui long (ou bouton « Enregistrer ») → les PDF du client, un fichier par fiche (sans ZIP),
   envoyés au menu de partage de l'iPhone → « Enregistrer dans Fichiers » → choix du dossier.
   Les PDF sont préparés dès l'ouverture du menu : le toucher sur « Enregistrer » ouvre ainsi directement le partage
   (Safari n'autorise le partage que juste après un toucher). */
let CLS=null;
const clientFiches=k=>S.fiches.filter(f=>{const c=clientOf(f);return c&&norm(c)===k});
/* stop : menu refermé, inutile de continuer */
async function clientPdfFiles(k,stop){
  const out=[],used=new Set();
  for(const f of clientFiches(k)){if(stop&&stop())break;
    const b=await pdfBlob(f);if(!b)continue;
    const base=pdfBase(f);let n=base+".pdf",i=2;
    while(used.has(n.toLowerCase()))n=base+" ("+(i++)+").pdf";used.add(n.toLowerCase());
    out.push(new File([b],n,{type:"application/pdf"}));
  }
  for(const x of scDe(k)){if(stop&&stop())break;const b=await scBlob(x);if(!b)continue;
    const base=scPdfNom(x);let n=base+".pdf",i=2;while(used.has(n.toLowerCase()))n=base+" ("+(i++)+").pdf";used.add(n.toLowerCase());out.push(new File([b],n,{type:"application/pdf"}))}
  return out;
}
const capName=c=>c.charAt(0).toUpperCase()+c.slice(1);
const clientNom=k=>{const f=clientFiches(k)[0];return capName(f?clientOf(f):k)};
async function clSaveOpen(k){
  if(!k)return;
  if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}
  const L=clientFiches(k);if(!L.length&&!phKeys().includes(k)){toast("Aucune fiche pour ce client.");return}
  const nom=clientNom(k),me={k,files:null,photos:null};CLS=me;
  $("#clst").textContent="📁 "+nom;
  $("#clsm").textContent="Préparation des PDF…";$("#clsp").textContent="";
  const b=$("#clsb"),bp=$("#clspb");b.disabled=true;b.textContent="Enregistrer";bp.disabled=true;bp.textContent="📷 Photos allégées";
  openOv("clsave");
  let files=[];try{files=await clientPdfFiles(k,()=>CLS!==me)}catch(e){}
  if(CLS!==me)return;
  me.files=files;
  $("#clsm").textContent=files.length?files.length+" PDF, un fichier par fiche ou scan (sans ZIP). Touche « Enregistrer », puis « Enregistrer dans Fichiers » et choisis le dossier.":L.length?"Aucun PDF n’a pu être créé pour ce client.":"Aucune fiche pour ce client, seulement des photos.";
  if(files.length){b.textContent="Enregistrer ("+files.length+" PDF)";b.disabled=false}
  $("#clsp").textContent="Préparation des photos allégées…";
  let ph=[];try{ph=await clientPhotoEntries(k,L,"Photos "+safeDir(nom)+"/",()=>CLS!==me)}catch(e){}
  if(CLS!==me)return;
  if(!ph.length){$("#clsp").textContent="Aucune photo pour ce client.";return}
  const z=zip(ph),mo=(z.size/1048576).toLocaleString("fr-FR",{maximumFractionDigits:1});
  me.photos=new File([z],"Photos "+safeDir(nom)+".zip",{type:"application/zip"});
  $("#clsp").textContent=ph.length+" photo"+(ph.length>1?"s":"")+" allégée"+(ph.length>1?"s":"")+" ("+mo+" Mo) : tes dossiers photos, et un dossier par fiche. Dans Fichiers, touche le ZIP : il devient le dossier « Photos "+nom+" ».";
  bp.textContent="📷 Photos allégées ("+ph.length+")";bp.disabled=false;
}
async function clPhotosGo(){const f=CLS&&CLS.photos;if(f&&await shareFiles([f]))clSaveClose()}
function clSaveClose(){CLS=null;closeOv("clsave")}
async function clSaveGo(){const files=CLS&&CLS.files;if(files&&files.length&&await shareFiles(files))clSaveClose()}
/* Appui long sur un dossier client (≈0,5 s) ; clic droit sur ordinateur */
(function(){
  let t=null,x=0,y=0,fired=false;
  const pt=e=>e.touches?e.touches[0]:e;
  document.addEventListener("touchstart",e=>{fired=false;const el=e.target.closest&&e.target.closest("[data-cl]");if(!el)return;
    const p=pt(e);x=p.clientX;y=p.clientY;clearTimeout(t);
    t=setTimeout(()=>{t=null;fired=true;if(navigator.vibrate)navigator.vibrate(15);clSaveOpen(el.dataset.cl)},550)},{passive:true});
  document.addEventListener("touchmove",e=>{if(!t)return;const p=pt(e);if(Math.abs(p.clientX-x)>10||Math.abs(p.clientY-y)>10){clearTimeout(t);t=null}},{passive:true});
  const end=()=>{clearTimeout(t);t=null};
  document.addEventListener("touchend",end);document.addEventListener("touchcancel",end);
  /* Le relâchement après l'appui long ne doit pas ouvrir le dossier ni fermer le menu */
  document.addEventListener("click",e=>{if(fired){fired=false;e.preventDefault();e.stopPropagation()}},true);
  document.addEventListener("contextmenu",e=>{const el=e.target.closest&&e.target.closest("[data-cl]");if(!el)return;e.preventDefault();if(!fired)clSaveOpen(el.dataset.cl)});
})();
/* Écran affiché à la place du classeur (demandé par Gio 27/12). "" = classeur ouvert.
   vide : aucune donnée sur l'appareil, seul « Importer » est proposé. panne / lent : stockage illisible ou qui ne répond pas, jamais confondu avec un appareil vide. */
let PORTE="attente";
const PORTES={vide:["Aucune donnée","Importer",()=>$("#imp").click()],
  panne:["Les données de cet appareil n’ont pas pu être lues.","Réessayer",()=>location.reload()],
  lent:["L’ouverture prend plus de temps que prévu.","Réessayer",()=>location.reload()]};
function porte(e){PORTE=e;document.body.classList.toggle("ferme",!!e);const p=PORTES[e];if(!p)return;
  const t=$("#portet"),b=$("#porteb");t.classList.remove("att");t.textContent=p[0];b.textContent=p[1];b.onclick=p[2];b.disabled=false;b.style.display=""}
/* Appareil déjà utilisé : des fiches, des photos, un brouillon, ou au moins un changement enregistré un jour (toutes les fiches supprimées = toujours ouvert).
   « saved » ne compte pas : il est écrit même à la première ouverture. Une erreur de lecture remonte : ce n'est pas un appareil vide. */
async function dejaUtilise(){for(const s of ["fiches","fichiers"])if((await DB.keys(s)).length)return true;
  return (await DB.keys("meta")).some(k=>["dirty","draft","listes"].includes(k))}
/* « Importer » : remet une sauvegarde ZIP à la place du classeur actuel.
   Le fichier est vérifié et préparé d'abord (IMPQ) ; si le classeur n'est pas vide, on demande confirmation avant de remplacer. */
let IMPQ=null;
async function importFile(e){
  const f=e.target.files[0];e.target.value="";IMPQ=null;if(!f)return;
  if(PORTE==="vide"){$("#portet").textContent="Import en cours…";$("#porteb").disabled=true}/* un gros ZIP prend du temps */
  try{
    const z=await unzip(f),
      /* ZIP refait à la main : tout peut être rangé dans un dossier */
      jn=Object.keys(z).filter(n=>/(^|\/)fiches\.json$/.test(n)&&!n.startsWith("__MACOSX")).sort((a,b)=>a.length-b.length)[0];if(!jn&&Object.keys(z).some(n=>n.endsWith("js/demarrage.js")))throw new Error("code");/* ZIP du bouton « Code » */if(!jn&&Object.keys(z).some(n=>/\.html?$/i.test(n)))throw new Error("cours");
    const pre=jn.slice(0,-11),j=JSON.parse(new TextDecoder().decode(await z[jn]()));
    if(!Array.isArray(j.fiches))throw 0;
    const F=j.fiches.map(fixFiche).filter(Boolean);if(j.fiches.length&&!F.length)throw 0;
    const P=[],M=arr(j.manifest).filter(m=>m&&m.id);/* photo absente ou abîmée : le reste peut quand même être récupéré, avec un avertissement */
    for(const m of M){let d;try{d=await z[pre+m.path]()}catch(e){continue}P.push({id:String(m.id),name:m.name||"",type:m.type||"",blob:new Blob([d],{type:m.type||""})})}
    const miss=M.length-P.length;IMPQ={F,P,t:Date.parse(j.exportedAt)||null,listes:j.listes&&typeof j.listes==="object"?j.listes:null};
    if(!S.fiches.length&&!phIds().length&&!miss)return await impGo();
    const d=new Date(j.exportedAt||NaN),le=isNaN(d)?"":" du "+d.toLocaleDateString("fr-FR")+" à "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
    $("#impqt").textContent=`La sauvegarde${le} contient ${plural(F.length,"fiche")}. Elle va remplacer ton classeur actuel (${plural(S.fiches.length,"fiche")}).`+(miss?` Attention : dans ce fichier, ${plural(miss,"photo")} ${miss>1?"absentes ou abîmées":"absente ou abîmée"}.`:"");
    openOv("impq");
  }catch(err){IMPQ=null;toast(err&&err.message==="abîmé"?"Cette sauvegarde est abîmée : ton classeur n’a pas changé.":err&&err.message==="code"?"Ce fichier est le code du site, pas tes fiches.":err&&err.message==="cours"?"Ce sont tes cours : importe-les avec l’icône « Cours » de l’accueil.":"Fichier non reconnu.")}
  finally{if(PORTE==="vide")porte("vide")}
}
function impNo(){IMPQ=null;closeOv("impq")}
async function impGo(){
  const q=IMPQ;if(!q)return;IMPQ=null;closeOv("impq");
  try{
    /* remplacement en une seule opération : si une écriture échoue, rien n'est effacé */
    await dbTry(()=>new Promise((ok,ko)=>{const t=db.transaction(["fiches","fichiers","meta"],"readwrite");t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error("annulé"));
      const a=t.objectStore("fiches"),b=t.objectStore("fichiers");try{a.clear();b.clear();q.P.forEach(x=>b.put(x));q.F.forEach(x=>a.put(x));if(q.listes)t.objectStore("meta").put({k:"listes",v:q.listes})}catch(e){try{t.abort()}catch(e2){}ko(e)}}));
    for(const U of [urls,MINI])for(const k in U){URL.revokeObjectURL(U[k]);delete U[k]}
    await load();await sigSave(clSig(S.fiches,S.listes),q.t);await setDirty(false);closeOv("menu");closeOv("restore");porte("");renderHome();toast("Classeur importé.");
  }catch(err){toast("Import impossible : ton classeur n’a pas changé.")}
}
function openMenu(){if(EXP&&!EXP.busy&&EXP.n!==CHGN)expEnd();/* fiches changées depuis : l'export est à refaire */openOv("menu")}
/* écran refermé : un export prêt mais pas envoyé est oublié (il prend de la place en mémoire) */
function menuClose(){if(EXP&&!EXP.busy)expEnd();if(CODEZ)codeEnd();closeOv("menu")}
