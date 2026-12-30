/* ---------- DOSSIERS PHOTOS DU CLIENT ----------
   Dans le dossier d'un client : « 📷 Photos », avec des dossiers photos créés par l'utilisateur (ex. « Armoire TGBT »).
   Les photos sont gardées en bonne qualité mais allégées : 1600 px au plus, JPEG 70 % (≈ 300 à 500 Ko).
   Rangement : S.listes.photos = { clé du client (norm du nom) : [ { n: nom du dossier, ids: [id dans « fichiers »], an: { id de la photo : { rid: photo avec ses cadres rouges, sh: cadres } } } ] }
   La photo d'origine est toujours gardée : les cadres (« Encadrer », Gio 30/12) s'enlèvent.
   (sauvegardé avec les listes, donc compris dans l'export / l'import du classeur). */
const PHPX=1600,PHQ=.7;
const phFix=v=>{const o={};if(v&&typeof v==="object"&&!Array.isArray(v))for(const k in v){const L=arr(v[k]).filter(d=>d&&typeof d==="object"&&d.n).map(d=>{const r={n:String(d.n),ids:arr(d.ids).filter(Boolean).map(String)},an={};for(const id of r.ids){const x=d.an&&d.an[id],sh=arr(x&&x.sh).filter(s=>s&&typeof s==="object");if(x&&x.rid&&sh.length)an[id]={rid:String(x.rid),sh}}if(Object.keys(an).length)r.an=an;return r});if(L.length)o[k]=L}return o};
const phIds=()=>Object.values(S.listes.photos||{}).flatMap(L=>L.flatMap(phAll)).concat(scIds());/* avec les pages des scans (scan.js) */
/* clients qui ont des photos ou des scans : leur dossier reste visible même sans fiche */
const phKeys=()=>[...new Set(Object.keys(S.listes.photos||{}).filter(k=>phDirs(k).length).concat(arr(S.listes.scans).map(x=>x.c).filter(Boolean)))];
/* photo à montrer : avec ses cadres s'il y en a */
const phVue=(d,id)=>d.an&&d.an[id]?d.an[id].rid:id;
const phAll=d=>d.ids.concat(Object.values(d.an||{}).map(x=>x.rid));
const phDirs=k=>(S.listes.photos||{})[k]||[];
const lightJpg=blob=>imgJpg(blob,PHPX,PHQ);
async function phSave(){S.listes.photos=phFix(S.listes.photos);await DB.put("meta",{k:"listes",v:S.listes});await setDirty(true)}

/* Carte « Photos » en haut du dossier client : seulement si le client a déjà un dossier photos (Gio 30/12). Il se crée tout seul avec « Photo » dans le « + » (phNew) */
function phCard(k){const L=phDirs(k);if(!L.length)return "";
  return `<div class="fgrid">${ftile("Photos",plural(L.length,"élément"),"phOpen(null)")}</div>`}
/* « Photo » dans le « + » du dossier client : les photos vont dans le dossier photos ouvert, sinon dans celui du jour, créé à la première photo (rien n'est créé si on annule) */
const PHICO=`<svg viewBox="0 0 24 24" aria-hidden="true" class="scico"><path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z"/></svg>`;
let PHC=null;/* client qui attend ses photos (vide = dossier photos ouvert) */
function phNew(){PHC=S.ph&&S.ph.k===S.client&&S.ph.a!=null?null:S.client;closeOv("tpl");$("#phfile").click()}
/* dossiers par nom ; ceux créés tout seuls à la fin, le plus récent d'abord */
const phJour=n=>{const m=/^(\d\d)-(\d\d)-(\d{4})$/.exec(n);return m?m[3]+m[2]+m[1]:""};
const phTri=(a,b)=>{const x=phJour(a.n),y=phJour(b.n);return x&&y?y.localeCompare(x):x?1:y?-1:a.n.localeCompare(b.n,"fr")};
const phOpen=a=>{S.ph={k:S.client,a};renderHome();window.scrollTo(0,0)};
function phView(nom){
  const k=S.ph.k,L=phDirs(k);if(S.ph.a!=null&&!L[S.ph.a])S.ph.a=null;
  if(S.ph.a==null)return `<div class="dh"><button onclick="openClient(S.client)">‹ ${esc(nom)}</button><h2>Photos</h2></div>
    <div class="row" style="margin-bottom:12px"><input id="phnew" placeholder="Nouveau dossier (ex. Armoire TGBT)" onkeydown="if(event.key==='Enter')phAdd()"><button class="p" onclick="phAdd()">Créer</button></div>`
    +(L.length?'<div class="fgrid">'+L.map((d,i)=>ftile(esc(d.n),plural(d.ids.length,"élément"),`phOpen(${i})`)).join("")+'</div>'
      :'<div class="empty">Aucun dossier photos pour ce client.<br>Écris un nom ci-dessus et touche « Créer ».</div>');
  const i=S.ph.a,d=L[i];
  return `<div class="dh"><button onclick="phOpen(null)">‹ Photos</button><h2>${esc(d.n)}</h2></div>
    <div class="row" style="margin-bottom:8px"><input id="phren" value="${esc(d.n)}" onkeydown="if(event.key==='Enter')phRen()"><button onclick="phRen()">Renommer</button><button class="d" onclick="phDel(this)">Supprimer</button></div>
    <div class="acts" style="margin:0 0 4px"><button class="p" onclick="PHC=null;$('#phfile').click()">+ Ajouter des photos</button></div>
    <p class="mut" style="margin:0">Bonne qualité, allégées (1600 px). Touche une photo pour l’agrandir.</p>`
    +(d.ids.length?`<div class="thumbs">${d.ids.map((id,j)=>`<div><img data-f="${esc(phVue(d,id))}" alt="" onclick="zoom(this.src)"><b onclick="phRm(${j},this)">×</b><button class="scr" onclick="phMark(${j})">Encadrer</button></div>`).join("")}</div>`
      :'<div class="empty">Ce dossier est vide.<br>Touche « + Ajouter des photos ».</div>');
}
async function phAdd(){
  const v=(($("#phnew")||{}).value||"").trim(),k=S.ph&&S.ph.k;if(!v||!k)return;
  const L=phDirs(k);if(L.some(d=>norm(d.n)===norm(v))){toast("Ce dossier existe déjà.");return}
  try{(S.listes.photos[k]=L).push({n:v,ids:[]});L.sort(phTri);await phSave();S.ph.a=L.findIndex(d=>d.n===v);renderHome();toast("Dossier photos créé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function phRen(){
  const L=phDirs(S.ph.k),d=L[S.ph.a],v=(($("#phren")||{}).value||"").trim();if(!d||!v||v===d.n)return;
  if(L.some(x=>x!==d&&norm(x.n)===norm(v))){toast("Ce nom est déjà pris.");return}
  try{d.n=v;L.sort(phTri);S.ph.a=L.indexOf(d);await phSave();renderHome();toast("Dossier renommé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
let phArm=null;
async function phDel(btn){
  const L=phDirs(S.ph.k),d=L[S.ph.a];if(!d)return;
  if(phArm!==d){phArm=d;btn.textContent=d.ids.length?`Supprimer ${d.ids.length} photo${d.ids.length>1?"s":""} ?`:"Confirmer ?";setTimeout(()=>{if(phArm===d){phArm=null;btn.textContent="Supprimer"}},3000);return}
  phArm=null;
  try{L.splice(L.indexOf(d),1);await phSave();for(const id of phAll(d))await DB.del("fichiers",id).catch(()=>{});if(L.length)S.ph.a=null;else S.ph=null;renderHome();toast("Dossier photos supprimé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function phRm(j,btn){
  const d=phDirs(S.ph.k)[S.ph.a];if(!d)return;const id=d.ids[j];
  if(phArm!==id){phArm=id;btn.textContent="?";setTimeout(()=>{if(phArm===id){phArm=null;btn.textContent="×"}},3000);return}
  phArm=null;
  try{const v=phVue(d,id);d.ids.splice(j,1);await phSave();for(const x of new Set([id,v]))await DB.del("fichiers",x).catch(()=>{});renderHome()}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
/* Encadrer en rouge : même écran que les scans (scan.js) ; la photo d'origine ne change pas */
async function phMark(j){const k=S.ph.k,d=phDirs(k)[S.ph.a],id=d&&d.ids[j],r=id&&await DB.get("fichiers",id).catch(()=>null);if(!r||!r.blob){toast("Photo illisible.");return}
  const o=d.an&&d.an[id];
  return scCadre(r.blob,o&&o.sh,async sh=>{const an={...d.an},av=d.an;delete an[id];
    if(sh.length){const rid=uid();await DB.put("fichiers",{id:rid,name:"photo-annotee.jpg",type:"image/jpeg",blob:await scRouge(r.blob,sh)});an[id]={rid,sh}}
    try{d.an=an;await phSave()}catch(e){d.an=av;throw e}
    if(o)await DB.del("fichiers",o.rid).catch(()=>{});renderHome()})}
async function phFiles(e){
  const files=[...e.target.files];e.target.value="";const k=PHC;PHC=null;let d=k?null:S.ph&&phDirs(S.ph.k)[S.ph.a];if(!k&&!d||!files.length)return;
  toast("Ajout de "+files.length+" photo"+(files.length>1?"s":"")+"…");let n=0;
  try{for(const f of files){const b=await lightJpg(f);if(!b)continue;const id=uid();await DB.put("fichiers",{id,name:"photo.jpg",type:"image/jpeg",blob:b});
      if(!d){const L=S.listes.photos[k]=phDirs(k),v=new Date().toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"}).replace(/\//g,"-");d=L.find(x=>x.n===v);if(!d){L.push(d={n:v,ids:[]});L.sort(phTri)}}
      d.ids.push(id);n++}
    await phSave();if(k&&d&&S.client===k)S.ph={k,a:phDirs(k).findIndex(x=>x.n===d.n)};renderHome();toast(n?n+" photo"+(n>1?"s":"")+" ajoutée"+(n>1?"s":"")+".":"Aucune photo lisible.")}
  catch(err){await phSave().catch(()=>{});renderHome();toast("Échec : "+((err&&err.name)||"erreur"))}
}

/* Pour « Enregistrer » (dossier client) et l'export : les dossiers photos tels quels,
   puis les photos des fiches (annotées comprises), allégées de la même façon, un dossier par fiche. */
const fichePhotos=f=>f.sections.filter(s=>s.type!=="docs").flatMap(secFiles).filter(x=>x&&x.rid);
async function clientPhotoEntries(k,L,pre,stop){
  const out=[],used=new Set(),uniq=b=>{let n=b,i=2;while(used.has(n.toLowerCase()))n=b+" ("+(i++)+")";used.add(n.toLowerCase());return n};
  for(const d of phDirs(k)){const dr=uniq(pre+safeDir(d.n));let n=0;
    for(const id of d.ids){const r=await DB.get("fichiers",phVue(d,id)).catch(()=>null);if(r&&r.blob)out.push(await zent(dr+"/photo "+(++n)+".jpg",r.blob))}}
  for(const f of L){
    const P=fichePhotos(f);if(!P.length)continue;const dr=uniq(pre+"Fiches/"+pdfBase(f));let n=0;
    for(const x of P){if(stop&&stop())return out;const r=await DB.get("fichiers",x.rid).catch(()=>null);if(!r||!r.blob||!/^image\//.test(r.blob.type||r.type||"image/"))continue;
      const b=await lightJpg(r.blob);if(b)out.push(await zent(dr+"/photo "+(++n)+".jpg",b))}
  }
  return out;
}
