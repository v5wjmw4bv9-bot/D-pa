/* ---------- 2. STOCKAGE (IndexedDB, sur le téléphone) ---------- */
let db=null;
const req=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
function openDb(){return new Promise((ok,ko)=>{const r=indexedDB.open("classeur-depannage",1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("fiches",{keyPath:"id"});d.createObjectStore("fichiers",{keyPath:"id"});d.createObjectStore("meta",{keyPath:"k"})};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
const st=(s,m)=>db.transaction(s,m).objectStore(s);
const DB={all:s=>req(st(s,"readonly").getAll()),get:(s,k)=>req(st(s,"readonly").get(k)),put:(s,v)=>req(st(s,"readwrite").put(v)),del:(s,k)=>req(st(s,"readwrite").delete(k)),clr:s=>req(st(s,"readwrite").clear())};
const S={fiches:[],q:"",client:null,pd:null,auto:null,eq:null,back:[],cur:null,dirty:false,snooze:false,listes:{nature:["Mécanique","Électrique"],automate:[],generatrice:[],moteur:[],regulateur:[],dossier:[]}};
let E=null,PICK=0;
const urls={};
async function furl(id){if(!urls[id]){const r=await DB.get("fichiers",id);if(!r)return "";urls[id]=URL.createObjectURL(r.blob)}return urls[id]}
function hydrate(root){root.querySelectorAll("img[data-f]").forEach(async im=>{im.src=await furl(im.dataset.f)})}
/* Fiche complétée : les cases manquantes (rubriques, étapes, photos…) sont ajoutées vides.
   Une fiche importée incomplète ne peut ainsi jamais bloquer le classeur. Renvoie null si ce n'est pas une fiche. */
const arr=v=>Array.isArray(v)?v:[];
function fixFiche(f){if(!f||typeof f!=="object"||f.id==null||f.id==="")return null;f.id=String(f.id);if(typeof f.titre!=="string")f.titre=String(f.titre||"Sans titre");
  f.sections=arr(f.sections).filter(s=>s&&typeof s==="object");
  f.sections.forEach(s=>{if(!s.id)s.id=uid();if(!TYPES[s.type])s.type="texte";if(s.titre==null)s.titre="";if(!s.data||typeof s.data!=="object")s.data={};
    s.rows=arr(s.rows).filter(r=>r&&typeof r==="object");s.files=arr(s.files).filter(x=>x&&x.fid);
    s.items=arr(s.items).filter(it=>it&&typeof it==="object");s.items.forEach(it=>{if(it.t==null)it.t="";it.files=arr(it.files).filter(x=>x&&x.fid);
      if(it.subs!=null){it.subs=arr(it.subs).filter(u=>u&&typeof u==="object");it.subs.forEach(u=>{if(u.t==null)u.t="";u.files=arr(u.files).filter(x=>x&&x.fid)})}});
    s.rows.forEach(r=>{if(r.files)r.files=arr(r.files).filter(x=>x&&x.fid)})});
  return f}
async function load(){
  S.fiches=(await DB.all("fiches")).map(fixFiche).filter(Boolean).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  S.fiches.forEach(f=>{f.sections.forEach(s=>{if(s.form==="impact")s.rows.forEach(r=>{if(r.um&&r.umin==null&&r.umax==null){const [a,b]=String(r.um).split("/");r.umin=(a||"").trim();r.umax=(b||"").trim();delete r.um}if(r.fm&&r.fmin==null&&r.fmax==null){const [a,b]=String(r.fm).split("/");r.fmin=(a||"").trim();r.fmax=(b||"").trim();delete r.fm}if(r.res==="OK")r.res="Conforme";else if(r.res==="NOK")r.res="Non conforme"});s.items.forEach(it=>{if(!it.files)it.files=[]});if(s.form==="stag")s.rows.forEach(r=>{if(!r.sig&&(r.sigM||r.sigA))r.sig=r.sigM||r.sigA;delete r.sigM;delete r.sigA})});if(f.pres){const p=f.sections.find(s=>s.form==="pres"),g=f.sections.find(s=>s.form==="fsig");if(p&&g&&p.data.formateur&&!g.data.formateur)g.data.formateur=p.data.formateur;if(p&&g)delete p.data.formateur;if(p)delete p.data.repere}});
  const m=await DB.get("meta","listes"),L=(m&&m.v)||{};S.listes.ordre=Array.isArray(L.ordre)?L.ordre:[];S.listes.parent=(L.parent&&typeof L.parent==="object")?L.parent:{};S.listes.photos=phFix(L.photos);S.listes.mots=(Array.isArray(L.mots)?L.mots:[]).filter(w=>typeof w==="string");
  S.listes.eqx=(Array.isArray(L.eqx)?L.eqx:[]).filter(x=>Array.isArray(x)&&/^x_/.test(x[0])&&String(x[1]||"").trim());
  S.listes.eqx.forEach(x=>{if(!EQUIP.some(e=>e[0]===x[0]))EQUIP.push([x[0],String(x[1])])});/* types d'équipement ajoutés par Gio */
  for(const k of ["nature",...EQUIP.map(x=>x[0]),"dossier"]){
    const base=k==="nature"?["Mécanique","Électrique"]:[];
    /* nature et dossier : une seule valeur (un nom de dossier peut contenir une virgule) ; équipements : plusieurs valeurs séparées par « , » */
    const vals=f=>k==="nature"||k==="dossier"?[String(f[k]||"").trim()]:eqVals(f,k);
    S.listes[k]=[...new Set(base.concat(arr(L[k]),S.fiches.flatMap(vals)).filter(v=>v&&v!=="Tous").map(String))];
    if(k!=="nature")S.listes[k].sort((a,b)=>a.localeCompare(b,"fr"));
  }
}
/* Équipements d'une fiche (ligne sous le titre) : clé, libellé. Génératrice et Régulateur ajoutés le 18/12/2026 (absents des anciennes fiches = vides). */
const EQUIP=[["automate","Automate"],["generatrice","Génératrice"],["moteur","Moteur"],["regulateur","Régulateur"]];
/* Plusieurs valeurs possibles par équipement (ex. 2 automates) : gardées dans le même champ, séparées par « , » (les anciennes fiches à une valeur restent valables) */
const eqVals=(f,k)=>String((f&&f[k])||"").split(",").map(v=>v.trim()).filter(Boolean);
const eqTags=f=>[f.nature].concat(EQUIP.map(([k,l])=>f[k]&&l+" : "+f[k])).filter(Boolean);
const tagsHtml=f=>eqTags(f).concat(f.dossier?["🗂️ "+f.dossier]:[]).map(t=>`<span class="tag">${esc(t)}</span> `).join("");
/* Toutes les photos et documents d'une rubrique : rubrique, étapes, sous-étapes (1.1, 1.2…) et lignes de tableau */
const secFiles=s=>s.files.concat(...s.items.flatMap(it=>[it.files||[]].concat((it.subs||[]).map(u=>u.files||[]))),...(s.rows||[]).map(r=>r.files||[]));
async function cleanup(){
  const used=new Set();let dr=null;try{const d=await DB.get("meta","draft");dr=d&&fixFiche(d.v)}catch(e){}
  S.fiches.concat(dr?[dr]:[]).forEach(f=>f.sections.forEach(s=>secFiles(s).forEach(x=>{used.add(x.fid);used.add(x.rid)})));
  phIds().forEach(id=>used.add(id));
  for(const r of await DB.all("fichiers"))if(!used.has(r.id))await DB.del("fichiers",r.id);
}
async function setDirty(v){S.dirty=v;S.snooze=false;try{await DB.put("meta",{k:"dirty",v});await DB.put("meta",{k:"snooze",v:false})}catch(e){}banner()}
async function snooze(){S.snooze=true;banner();try{await DB.put("meta",{k:"snooze",v:true})}catch(e){}}
function banner(){const e=$("#nb");if(e)e.style.display=(S.dirty&&!S.snooze&&S.fiches.length)?"flex":"none"}

/* ---------- 8. EXPORT / IMPORT / PDF ---------- */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0};
function zip(files){
  const enc=new TextEncoder();let off=0;const loc=[],cen=[];
  files.forEach(f=>{
    const n=enc.encode(f.n),c=crc(f.d),L=f.d.length;
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,L,true);h.setUint32(22,L,true);h.setUint16(26,n.length,true);
    loc.push(new Uint8Array(h.buffer),n,f.d);
    const g=new DataView(new ArrayBuffer(46));g.setUint32(0,0x02014b50,true);g.setUint16(4,20,true);g.setUint16(6,20,true);g.setUint16(8,0x0800,true);g.setUint16(14,0x21,true);g.setUint32(16,c,true);g.setUint32(20,L,true);g.setUint32(24,L,true);g.setUint16(28,n.length,true);g.setUint32(42,off,true);
    cen.push(new Uint8Array(g.buffer),n);off+=30+n.length+L;
  });
  const cl=cen.reduce((s,a)=>s+a.length,0),e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cl,true);e.setUint32(16,off,true);
  return new Blob([...loc,...cen,new Uint8Array(e.buffer)]);
}

function unzip(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);let e=u8.length-22;
  while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;
  const n=dv.getUint16(e+10,true),dec=new TextDecoder(),out={};let p=dv.getUint32(e+16,true);
  for(let i=0;i<n;i++){
    const m=dv.getUint16(p+10,true),sz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    if(m!==0)throw 0;const s=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);
    out[dec.decode(u8.subarray(p+46,p+46+nl))]=u8.subarray(s,s+sz);p+=46+nl+xl+cl;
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
/* Renvoie false si l'envoi a été annulé (partage fermé) ou a échoué */
async function dl(name,data){
  if(CAP&&/\.pdf$/i.test(name)){CAP.push(data);return true}
  if(PDFV&&/\.pdf$/i.test(name)){PDFV=false;await showPdf(data,name);return true}
  const ext=name.split(".").pop().toLowerCase(),type=data.type||MIME[ext]||"application/octet-stream";
  try{const d=window.claude&&window.claude.use&&await window.claude.use("downloads");if(d){await d.save({filename:name,data});return true}}
  catch(e){if(e&&e.code==="declined")return false}
  const file=new File([data],name,{type});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return true}}
  catch(e){if(e&&e.name==="AbortError")return false}
  try{saveFile(file);return true}
  catch(e){toast("Échec du téléchargement.");return false}
}
/* Export : un PDF de chaque fiche, rangé comme dans le classeur (PDF/Clients/<client>/, PDF/<dossier>/, PDF/Autres fiches/) */
let CAP=null;
const safeDir=t=>String(t||"").replace(/[\\/:*?"<>|]+/g,"-").replace(/^[\s.]+|[\s.]+$/g,"").slice(0,60)||"Sans nom";
async function allPdfs(){
  const out=[],used=new Set();
  for(const f of S.fiches){
    const b=await pdfBlob(f);if(!b)continue;
    const d=new Uint8Array(await b.arrayBuffer()),base=pdfBase(f),dirs=[];
    const c=clientOf(f);if(c)dirs.push("PDF/Clients/"+safeDir(capName(c)));
    if(f.dossier&&S.listes.dossier.includes(f.dossier))dirs.push("PDF/"+safeDir(f.dossier));
    if(!dirs.length)dirs.push("PDF/Autres fiches");
    for(const dr of dirs){let n=dr+"/"+base+".pdf",k=2;while(used.has(n.toLowerCase()))n=dr+"/"+base+" ("+(k++)+").pdf";used.add(n.toLowerCase());out.push({n,d})}
  }
  return out;
}
async function exportAll(){
  try{
    const files=await DB.all("fichiers"),enc=new TextEncoder(),zf=[],manifest=[];
    for(const r of files){
      const ext=((r.name||"").split(".").pop()||"bin").replace(/[^a-z0-9]/gi,"").slice(0,6)||"bin",path="fichiers/"+r.id+"."+ext;
      manifest.push({id:r.id,name:r.name||"",type:r.type||"",path});zf.push({n:path,d:new Uint8Array(await r.blob.arrayBuffer())});
    }
    if(window.jspdf){toast("Préparation des PDF…");for(const x of await allPdfs())zf.push(x)}
    else toast("PDF non ajoutés (module PDF non chargé) : la sauvegarde est faite quand même.");
    /* photos allégées de chaque client : PDF/Clients/<client>/Photos/<dossier photos>/ et …/Photos/Fiches/<fiche>/ */
    {const C={};S.fiches.forEach(f=>{const c=clientOf(f);if(c)(C[norm(c)]=C[norm(c)]||{nom:capName(c),L:[]}).L.push(f)});
      for(const k in C)for(const x of await clientPhotoEntries(k,C[k].L,"PDF/Clients/"+safeDir(C[k].nom)+"/Photos/"))zf.push(x)}
    zf.unshift({n:"fiches.json",d:enc.encode(JSON.stringify({app:"classeur-depannage",schema:6,exportedAt:new Date().toISOString(),fiches:S.fiches,listes:S.listes,manifest}))});
    const dn=new Date(),p2=n=>String(n).padStart(2,"0");
    await dl("classeur-"+dn.getFullYear()+"-"+p2(dn.getMonth()+1)+"-"+p2(dn.getDate())+"-"+p2(dn.getHours())+"h"+p2(dn.getMinutes())+".zip",zip(zf)).then(ok=>ok&&setDirty(false));/* partage annulé : le rappel « Pense à exporter » reste */
  }catch(e){toast("Export impossible : "+((e&&e.message)||"erreur"))}
}
/* Dossier client : appui long (ou bouton « Enregistrer ») → les PDF du client, un fichier par fiche (sans ZIP),
   envoyés au menu de partage de l'iPhone → « Enregistrer dans Fichiers » → choix du dossier.
   Les PDF sont préparés dès l'ouverture du menu : le toucher sur « Enregistrer » ouvre ainsi directement le partage
   (Safari n'autorise le partage que juste après un toucher). */
let CLS=null;
const clientFiches=k=>S.fiches.filter(f=>{const c=clientOf(f);return c&&norm(c)===k});
async function clientPdfFiles(k){
  const out=[],used=new Set();
  for(const f of clientFiches(k)){
    const b=await pdfBlob(f);if(!b)continue;
    const base=pdfBase(f);let n=base+".pdf",i=2;
    while(used.has(n.toLowerCase()))n=base+" ("+(i++)+").pdf";used.add(n.toLowerCase());
    out.push(new File([b],n,{type:"application/pdf"}));
  }
  return out;
}
const capName=c=>c.charAt(0).toUpperCase()+c.slice(1);
const clientNom=k=>{const f=clientFiches(k)[0];return capName(f?clientOf(f):k)};
async function clSaveOpen(k){
  if(!k)return;
  if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}
  const L=clientFiches(k);if(!L.length&&!phDirs(k).length){toast("Aucune fiche pour ce client.");return}
  const nom=clientNom(k),me={k,files:null,photos:null};CLS=me;
  $("#clst").textContent="📁 "+nom;
  $("#clsm").textContent="Préparation des PDF…";$("#clsp").textContent="";
  const b=$("#clsb"),bp=$("#clspb");b.disabled=true;b.textContent="Enregistrer";bp.disabled=true;bp.textContent="📷 Photos allégées";
  openOv("clsave");
  let files=[];try{files=await clientPdfFiles(k)}catch(e){}
  if(CLS!==me)return;
  me.files=files;
  $("#clsm").textContent=files.length?files.length+" PDF, un fichier par fiche (sans ZIP). Touche « Enregistrer », puis « Enregistrer dans Fichiers » et choisis le dossier.":L.length?"Aucun PDF n’a pu être créé pour ce client.":"Aucune fiche pour ce client, seulement des photos.";
  if(files.length){b.textContent="Enregistrer ("+files.length+" PDF)";b.disabled=false}
  $("#clsp").textContent="Préparation des photos allégées…";
  let ph=[];try{ph=await clientPhotoEntries(k,L,"Photos "+safeDir(nom)+"/")}catch(e){}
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
async function fromOld(o){
  const f={id:String(o.id||uid()),titre:String(o.titre||"Sans titre"),categorie:({procedure:"Procédures",mise:"Mise en service"})[o.type]||"Dépannage",automate:o.automate||"",moteur:o.moteur||"",sections:[],createdAt:o.createdAt||o.date||Date.now(),updatedAt:o.date||Date.now()};
  for(const c of o.cas||[]){
    const s=newSection("etapes",c.nom||"Cas");
    for(const e of c.etapes||[]){
      const t=[e.verif&&"Je vérifie : "+e.verif,e.resultat&&"Si je constate : "+e.resultat,e.action&&"Alors : "+e.action].filter(Boolean).join("\n"),it={t,files:[]};
      for(const p of e.photos||[]){const id=uid();await DB.put("fichiers",{id,name:"photo.jpg",type:"image/jpeg",blob:dataBlob(p)});it.files.push({fid:id,rid:id,shapes:[]})}
      if(t||it.files.length)s.items.push(it);
    }
    if(s.items.length)f.sections.push(s);
  }
  return f;
}
/* true = bouton « Ajouter des fiches » : une sauvegarde ZIP choisie là n'efface jamais le classeur */
let IMPADD=false;
async function importFile(e){
  const f=e.target.files[0],add=IMPADD;e.target.value="";IMPADD=false;if(!f)return;
  if(add&&/\.zip$/i.test(f.name)){toast("Ce fichier est une sauvegarde complète : pour la remettre, utilise « Restaurer une sauvegarde ».");return}
  try{
    if(/\.zip$/i.test(f.name)){
      const z=unzip(new Uint8Array(await f.arrayBuffer())),j=JSON.parse(new TextDecoder().decode(z["fiches.json"]));
      if(!Array.isArray(j.fiches))throw 0;
      /* 1. tout est vérifié et préparé AVANT d'effacer quoi que ce soit */
      const F=j.fiches.map(fixFiche).filter(Boolean);if(j.fiches.length&&!F.length)throw 0;
      const P=arr(j.manifest).filter(m=>m&&m.id&&z[m.path]).map(m=>({id:String(m.id),name:m.name||"",type:m.type||"",blob:new Blob([z[m.path]],{type:m.type||""})}));
      /* 2. remplacement en une seule opération : si une écriture échoue, rien n'est effacé */
      await new Promise((ok,ko)=>{const t=db.transaction(["fiches","fichiers","meta"],"readwrite");t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error("annulé"));
        const a=t.objectStore("fiches"),b=t.objectStore("fichiers");try{a.clear();b.clear();P.forEach(x=>b.put(x));F.forEach(x=>a.put(x));if(j.listes&&typeof j.listes==="object")t.objectStore("meta").put({k:"listes",v:j.listes})}catch(e){try{t.abort()}catch(e2){}ko(e)}});
      for(const k in urls){URL.revokeObjectURL(urls[k]);delete urls[k]}
    }else{
      const d=JSON.parse(await f.text()),L0=Array.isArray(d)?d:d&&d.fiches;if(!Array.isArray(L0))throw 0;
      /* Fichier de fiches à ajouter : les photos/documents sont joints en base64 dans « fichiers » */
      /* chaque fiche est vérifiée et complétée avant d'être enregistrée */
      const L=[];for(const o of L0){const x=o&&o.sections?fixFiche(o):o&&typeof o==="object"?await fromOld(o):null;if(x)L.push(x)}if(!L.length)throw 0;
      for(const m of arr(!Array.isArray(d)&&d.fichiers)){if(!m||!m.id)continue;const b=atob(String(m.data||"").split(",").pop());await DB.put("fichiers",{id:m.id,name:m.name||"",type:m.type||"",blob:new Blob([Uint8Array.from(b,c=>c.charCodeAt(0))],{type:m.type||""})})}
      for(const x of L){if(S.fiches.some(g=>same(g.id,x.id)))x.id=uid();/* « ne remplace rien » : même identifiant qu'une fiche du classeur → copie à part */await DB.put("fiches",x)}
      await load();closeOv("menu");closeOv("restore");renderHome();await setDirty(true);toast(L.length>1?L.length+" fiches ajoutées.":"Fiche ajoutée.");return;
    }
    await load();await setDirty(false);closeOv("menu");closeOv("restore");renderHome();toast("Classeur restauré.");
  }catch(err){toast("Fichier non reconnu.")}
}
function openMenu(){openOv("menu")}
