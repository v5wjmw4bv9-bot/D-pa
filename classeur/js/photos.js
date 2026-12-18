/* ---------- DOSSIERS PHOTOS DU CLIENT ----------
   Dans le dossier d'un client : « 📷 Photos », avec des dossiers photos créés par l'utilisateur (ex. « Armoire TGBT »).
   Les photos sont gardées en bonne qualité mais allégées : 1600 px au plus, JPEG 70 % (≈ 300 à 500 Ko).
   Rangement : S.listes.photos = { clé du client (norm du nom) : [ { n: nom du dossier, ids: [id dans « fichiers »] } ] }
   (sauvegardé avec les listes, donc compris dans l'export / l'import du classeur). */
const PHPX=1600,PHQ=.7;
const phFix=v=>{const o={};if(v&&typeof v==="object"&&!Array.isArray(v))for(const k in v){const L=arr(v[k]).filter(d=>d&&typeof d==="object"&&d.n).map(d=>({n:String(d.n),ids:arr(d.ids).filter(Boolean).map(String)}));if(L.length)o[k]=L}return o};
const phIds=()=>Object.values(S.listes.photos||{}).flatMap(L=>L.flatMap(d=>d.ids));
const phDirs=k=>(S.listes.photos||{})[k]||[];
const lightJpg=blob=>new Promise(ok=>{const u=URL.createObjectURL(blob),im=new Image();
  im.onload=()=>{const k=Math.min(1,PHPX/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
    /* fond blanc : les zones transparentes ne deviennent pas noires en JPEG */
    const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>ok(b),"image/jpeg",PHQ)};
  im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u});
async function phSave(){S.listes.photos=phFix(S.listes.photos);await DB.put("meta",{k:"listes",v:S.listes});await setDirty(true)}

/* Carte « 📷 Photos » en haut du dossier client */
function phCard(k){const L=phDirs(k),n=L.reduce((s,d)=>s+d.ids.length,0);
  return `<div class="card fold sf t-c" onclick="phOpen(null)"><span class="ic">📷</span><span class="tx"><b>Photos</b><small>${L.length?`${L.length} dossier${L.length>1?"s":""} · ${n} photo${n>1?"s":""}`:"Créer un dossier photos"}</small></span><span class="chev">›</span></div>`}
const phOpen=a=>{S.ph={k:S.client,a};renderHome();window.scrollTo(0,0)};
function phView(nom){
  const k=S.ph.k,L=phDirs(k);if(S.ph.a!=null&&!L[S.ph.a])S.ph.a=null;
  if(S.ph.a==null)return `<div class="dh t-c"><button onclick="openClient(S.client)">← ${esc(nom)}</button><h2>📷 Photos</h2></div>
    <div class="row" style="margin-bottom:12px"><input id="phnew" placeholder="Nouveau dossier (ex. Armoire TGBT)" onkeydown="if(event.key==='Enter')phAdd()"><button class="p" onclick="phAdd()">Créer</button></div>`
    +(L.length?L.map((d,i)=>`<div class="card fold sf t-c" onclick="phOpen(${i})"><span class="ic">📷</span><span class="tx"><b>${esc(d.n)}</b><small>${d.ids.length} photo${d.ids.length>1?"s":""}</small></span><span class="chev">›</span></div>`).join("")
      :'<div class="empty">Aucun dossier photos pour ce client.<br>Écris un nom ci-dessus et touche « Créer ».</div>');
  const i=S.ph.a,d=L[i];
  return `<div class="dh t-c"><button onclick="phOpen(null)">← Photos</button><h2>📷 ${esc(d.n)}</h2></div>
    <div class="row" style="margin-bottom:8px"><input id="phren" value="${esc(d.n)}" onkeydown="if(event.key==='Enter')phRen()"><button onclick="phRen()">Renommer</button><button class="d" onclick="phDel(this)">Supprimer</button></div>
    <div class="acts" style="margin:0 0 4px"><button class="p" onclick="$('#phfile').click()">+ Ajouter des photos</button></div>
    <p class="mut" style="margin:0">Bonne qualité, allégées (1600 px). Touche une photo pour l’agrandir.</p>`
    +(d.ids.length?`<div class="thumbs">${d.ids.map((id,j)=>`<div><img data-f="${esc(id)}" alt="" onclick="zoom(this.src)"><b onclick="phRm(${j},this)">×</b></div>`).join("")}</div>`
      :'<div class="empty">Ce dossier est vide.<br>Touche « + Ajouter des photos ».</div>');
}
async function phAdd(){
  const v=(($("#phnew")||{}).value||"").trim(),k=S.ph&&S.ph.k;if(!v||!k)return;
  const L=phDirs(k);if(L.some(d=>norm(d.n)===norm(v))){toast("Ce dossier existe déjà.");return}
  try{(S.listes.photos[k]=L).push({n:v,ids:[]});L.sort((a,b)=>a.n.localeCompare(b.n,"fr"));await phSave();S.ph.a=L.findIndex(d=>d.n===v);renderHome();toast("Dossier photos créé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function phRen(){
  const L=phDirs(S.ph.k),d=L[S.ph.a],v=(($("#phren")||{}).value||"").trim();if(!d||!v||v===d.n)return;
  if(L.some(x=>x!==d&&norm(x.n)===norm(v))){toast("Ce nom est déjà pris.");return}
  try{d.n=v;L.sort((a,b)=>a.n.localeCompare(b.n,"fr"));S.ph.a=L.indexOf(d);await phSave();renderHome();toast("Dossier renommé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
let phArm=null;
async function phDel(btn){
  const L=phDirs(S.ph.k),d=L[S.ph.a];if(!d)return;
  if(phArm!==d){phArm=d;btn.textContent=d.ids.length?`Supprimer ${d.ids.length} photo${d.ids.length>1?"s":""} ?`:"Confirmer ?";setTimeout(()=>{if(phArm===d){phArm=null;btn.textContent="Supprimer"}},3000);return}
  phArm=null;
  try{L.splice(L.indexOf(d),1);await phSave();for(const id of d.ids)await DB.del("fichiers",id).catch(()=>{});S.ph.a=null;renderHome();toast("Dossier photos supprimé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function phRm(j,btn){
  const d=phDirs(S.ph.k)[S.ph.a];if(!d)return;const id=d.ids[j];
  if(phArm!==id){phArm=id;btn.textContent="?";setTimeout(()=>{if(phArm===id){phArm=null;btn.textContent="×"}},3000);return}
  phArm=null;
  try{d.ids.splice(j,1);await phSave();await DB.del("fichiers",id).catch(()=>{});renderHome()}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function phFiles(e){
  const files=[...e.target.files];e.target.value="";const d=S.ph&&phDirs(S.ph.k)[S.ph.a];if(!d||!files.length)return;
  toast("Ajout de "+files.length+" photo"+(files.length>1?"s":"")+"…");let n=0;
  try{for(const f of files){const b=await lightJpg(f);if(!b)continue;const id=uid();await DB.put("fichiers",{id,name:"photo.jpg",type:"image/jpeg",blob:b});d.ids.push(id);n++}
    await phSave();renderHome();toast(n?n+" photo"+(n>1?"s":"")+" ajoutée"+(n>1?"s":"")+".":"Aucune photo lisible.")}
  catch(err){await phSave().catch(()=>{});renderHome();toast("Échec : "+((err&&err.name)||"erreur"))}
}

/* Pour « Enregistrer » (dossier client) et l'export : les dossiers photos tels quels,
   puis les photos des fiches (annotées comprises), allégées de la même façon, un dossier par fiche. */
const fichePhotos=f=>f.sections.filter(s=>s.type!=="docs").flatMap(s=>s.files.concat(...s.items.map(it=>it.files),...(s.rows||[]).map(r=>r.files||[]))).filter(x=>x&&x.rid);
async function clientPhotoEntries(k,L,pre){
  const out=[],used=new Set(),uniq=b=>{let n=b,i=2;while(used.has(n.toLowerCase()))n=b+" ("+(i++)+")";used.add(n.toLowerCase());return n};
  for(const d of phDirs(k)){const dr=uniq(pre+safeDir(d.n));let n=0;
    for(const id of d.ids){const r=await DB.get("fichiers",id).catch(()=>null);if(r&&r.blob)out.push({n:dr+"/photo "+(++n)+".jpg",d:new Uint8Array(await r.blob.arrayBuffer())})}}
  for(const f of L){
    const P=fichePhotos(f);if(!P.length)continue;const dr=uniq(pre+"Fiches/"+pdfBase(f));let n=0;
    for(const x of P){const r=await DB.get("fichiers",x.rid).catch(()=>null);if(!r||!r.blob||!/^image\//.test(r.blob.type||r.type||"image/"))continue;
      const b=await lightJpg(r.blob);if(b)out.push({n:dr+"/photo "+(++n)+".jpg",d:new Uint8Array(await b.arrayBuffer())})}
  }
  return out;
}
