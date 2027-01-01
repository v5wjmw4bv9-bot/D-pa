/* ---------- 6. ÉDITEUR : rubriques libres ---------- */
let adding=null;
let eqOn=new Set();/* équipements affichés dans la fiche ouverte (choisis dans le menu, même encore vides) */
let E0="";
function edOpen(fromDraft){adding=null;ISOP=null;eqOn=new Set(EQUIP.map(x=>x[0]).filter(k=>eqVals(E,k).length));edOn=true;E0=fromDraft?"":JSON.stringify(E);edHtml();const ex=E&&S.fiches.some(f=>same(f.id,E.id));$("#edx").style.display=ex?"flex":"none";$("#edok").textContent=E&&E.sections.some(s=>s.form==="sign")?"Terminer":"Enregistrer";edTitle();openOv("ed");txtGrand()}
/* Brouillon : la fiche en cours est gardée automatiquement tant qu'elle n'est pas enregistrée */
let edOn=false,draftSnap="";
async function saveDraft(){if(!edOn||!E||!db)return;const j=JSON.stringify(E);if(j===draftSnap)return;
  if(j===E0){/* fiche comme à l'ouverture : pas de « fiche récupérée » au retour */if(draftSnap){draftSnap="";try{await DB.del("meta","draft")}catch(e){}}return}
  draftSnap=j;try{await DB.put("meta",{k:"draft",v:JSON.parse(j),at:Date.now()})}catch(e){draftSnap="";/* pas gardé : on réessaie au prochain passage */}}
async function dropDraft(){edOn=false;draftSnap="";try{await DB.del("meta","draft")}catch(e){}}
function edCancel(){const id=E&&E.id;dropDraft();closeOv("ed");
  if(id&&S.fiches.some(f=>same(f.id,id)))openFiche(id);
  else if(E&&isoPrec(E))openFiche(isoPrec(E).id)/* 2e contrôle pas enregistré : retour au 1er */}
/* En haut de la fiche : son titre, ou le nom du modèle tant qu'elle n'a pas de titre */
function edTitle(){const t=$("#edt");if(!t||!E)return;t.textContent=String(E.titre||"").trim()||(Object.values(MODELES).find(m=>m.cat===E.categorie)||{}).nom||"Nouvelle fiche"}
/* Flèche retour en haut de la fiche : sans modification, on part tout de suite ;
   sinon une fenêtre propose « Enregistrer » ou « Supprimer les modifications » */
/* Nouvelle fiche laissée vide : la flèche retour ramène directement à « Nouvelle fiche » (ou « Fiche client »), demandé par Gio 21/12, ou au dossier d'où elle a été ouverte */
function edBack(){if(ADDN){toast("Un instant : photos en cours d’ajout…");addEnd().then(()=>{if(edOn)edBack()});return}
  refFlush();
  if(!(E&&JSON.stringify(E)!==E0)){const neu=E&&!S.fiches.some(f=>same(f.id,E.id)),cl=TPLE;edCancel();if(neu&&!isoPrec(E)&&!ccBtns(E).length/* ouverte depuis « À écrire » : retour à cette liste */){if(cl)tplCl();else if(!TPLP.includes(tplIci())/* ouverte directement depuis son dossier : retour au dossier (Gio 01/01) */)openOv("tpl")}return}
  const neu=!S.fiches.some(f=>same(f.id,E.id));$("#edqd").textContent=neu?"Supprimer la fiche":"Supprimer les modifications";openOv("edq")}
function edqGo(save){closeOv("edq");if(save)edSave();else edCancel()}
/* la copie reprend ce qui est à l'écran (même pas encore enregistré) */
async function edDup(){if(!E)return;if(ADDN)await addEnd();await refFlush();isoFlush();const src=E;S.cur=E.id;dropDraft();closeOv("ed");PREF=src;try{await dupSheet()}finally{PREF=null}}
async function edDel(btn){if(!E)return;S.cur=E.id;const ok=await delSheet(btn);if(ok){dropDraft();closeOv("ed")}}
setInterval(saveDraft,1500);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")saveDraft()});
window.addEventListener("pagehide",saveDraft);
function selHtml(k,l){
  const v=E[k]||"",opts=(k==="nature"||k==="dossier"?[]:["Tous"]).concat(S.listes[k]);if(v&&!opts.includes(v))opts.push(v);
  return `<label>${l}</label><div class="row"><select data-k="${k}" onchange="ein(this)${k==="nature"||k==="dossier"?"":`;refReset('${k}')`}"><option value="">—</option>${opts.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")}</select><button onclick="showAdd('${k}')" aria-label="Ajouter à la liste">+</button></div>${adding===k?`<div class="row" style="margin-top:6px"><input id="newv" placeholder="${l} à ajouter" onkeydown="if(event.key==='Enter')addList('${k}')"><button class="p" onclick="addList('${k}')">Ajouter</button></div>`:""}`;
}
/* Référence de l'équipement, propre à sa marque (facultatif) : aucune connue = une case à remplir ; sinon le menu des références de cette marque et « + » */
function refHtml(k,l){if(!refOk(E,k))return "";const v=refOf(E,k),L=refList(k,eqVals(E,k)[0]),opts=v&&!L.includes(v)?L.concat(v):L,add=adding==="ref:"+k||!opts.length;
  return `<div class="ref"><label>Référence ${esc(l.toLowerCase())} (facultatif)</label>${opts.length?`<div class="row"><select data-ref="${k}" onchange="refSet('${k}',this.value)"><option value="">—</option>${opts.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")}</select><button onclick="showAdd('ref:${k}')" aria-label="Ajouter une référence">+</button></div>`:""}${add?`<div class="row"${opts.length?' style="margin-top:6px"':""}><input data-newref="${k}" placeholder="Référence à ajouter" autocapitalize="characters" autocorrect="off" spellcheck="false" onchange="refNew(this)" onkeydown="if(event.key==='Enter')this.blur()"><button class="p" onclick="refNew(this.previousElementSibling)">Ajouter</button></div>`:""}</div>`}
function refSet(k,v){const R=Object.assign({},E.refs);if(v)R[k]=v;else delete R[k];if(Object.keys(R).length)E.refs=R;else delete E.refs}
/* autre marque : l'ancienne référence ne va plus */
function refReset(k){refSet(k,"");adding=null;edHtml()}
/* l'iPhone laisse la case ouverte quand on touche « Enregistrer », « Dupliquer » ou la flèche retour : la référence tapée est prise à ce moment-là */
const refFlush=()=>{const e=E&&document.querySelector("#edbody [data-newref]");return e&&refNew(e)};
/* enregistrée dès qu'on quitte la case, ou avec « Ajouter » */
async function refNew(el){const k=el.dataset.newref,v=el.value.trim();if(!v||el.dataset.ok||!E)return;el.dataset.ok="1";
  const m=eqVals(E,k)[0],sq=x=>norm(x).replace(/\s+/g,""),old=refList(k,m).find(x=>sq(x)===sq(v));/* « s12r » = « S12R » : pas de doublon */
  if(!old)refAdd(k,m,v);refSet(k,old||v);adding=null;edHtml();toast("Référence ajoutée.");
  if(!old)try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){/* la référence reste dans la fiche ; la liste sera refaite au prochain chargement */}}
/* Automate à plusieurs valeurs (ex. APM 802, APM 202 ; seulement l'automate, choix de Gio) : une pastille par valeur (× pour l'enlever), un menu pour en ajouter une, « + » pour une nouvelle */
function eqHtml(k,l){const V=eqVals(E,k),opts=["Tous"].concat(S.listes[k]).filter(o=>!V.includes(o));
  return `<label>${l}</label><div class="chips">${V.map((v,n)=>`<span class="chip">${esc(v)}<b onclick="eqDel('${k}',${n})" aria-label="Enlever">×</b></span>`).join("")}</div><div class="row"><select data-k="${k}" onchange="eqAdd('${k}',this.value)"><option value="">${V.length?"+ Ajouter un autre":"—"}</option>${opts.map(o=>`<option>${esc(o)}</option>`).join("")}</select><button onclick="showAdd('${k}')" aria-label="Ajouter à la liste">+</button></div>${adding===k?`<div class="row" style="margin-top:6px"><input id="newv" placeholder="${l} à ajouter" onkeydown="if(event.key==='Enter')addList('${k}')"><button class="p" onclick="addList('${k}')">Ajouter</button></div>`:""}`}
function eqAdd(k,v){if(!v)return;const V=eqVals(E,k);if(!V.includes(v))V.push(v);E[k]=V.join(", ");edHtml()}
function eqDel(k,n){const V=eqVals(E,k);V.splice(n,1);E[k]=V.join(", ");edHtml()}
function showAdd(k){adding=adding===k?null:k;edHtml();if(adding)setTimeout(()=>{const e=$(k==="__eq"?"#neweq":k.startsWith("ref:")?`[data-newref="${k.slice(4)}"]`:"#newv");if(e)e.focus()},50)}
/* Un seul menu pour les équipements (Gio 24/12 : trop de menus vides) : la fiche ne montre que ceux qui sont remplis ou choisis ici ;
   dernier choix = créer un nouvel équipement. Un équipement laissé vide disparaît à la prochaine ouverture. */
function eqsHtml(){const on=([k])=>eqOn.has(k)||eqVals(E,k).length;
  return `<div class="eqs">${EQUIP.filter(on).map(([k,l])=>k==="automate"&&E.simple?eqHtml(k,l):selHtml(k,l)+refHtml(k,l)).join("")}
  <label>Équipement</label><select id="eqpick" onchange="eqPick(this.value)"><option value="">+ Ajouter un équipement</option>${EQUIP.filter(x=>!on(x)).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join("")}<option value="__eq">Nouvel équipement…</option></select>
  ${adding==="__eq"?`<div class="row" style="margin-top:6px"><input id="neweq" placeholder="Ex : Inverseur, Disjoncteur…" onkeydown="if(event.key==='Enter')eqNewOk()"><button class="p" onclick="eqNewOk()">Ajouter</button></div>`:""}</div>`}
/* aucun modèle connu pour cet équipement : la case pour écrire le premier s'ouvre tout de suite */
function eqPick(k){if(!k)return;adding=null;if(k!=="__eq"){eqOn.add(k);if(S.listes[k].length){edHtml();return}}showAdd(k)}
/* Nouveau type d'équipement ajouté par Gio (ex. Inverseur) : même menu, même dossier automatique que Génératrice ou Moteur ; gardé dans S.listes.eqx */
async function eqNewOk(){const l=($("#neweq").value||"").trim();if(!l)return;
  const old=EQUIP.find(x=>norm(x[1])===norm(l));if(old){eqPick(old[0]);return}/* existe déjà : on l'affiche */
  const b="x_"+(norm(l).replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"")||"eq");let k=b,n=2;while(EQUIP.some(x=>x[0]===k))k=b+"_"+n++;
  S.listes.eqx=(S.listes.eqx||[]).concat([[k,l]]);EQUIP.push([k,l]);S.listes[k]=[];
  try{await DB.put("meta",{k:"listes",v:S.listes});toast("« "+l+" » ajouté.")}catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}eqPick(k)}
async function addList(k){
  const v=($("#newv").value||"").trim();if(!v)return;
  if(norm(v)==="tous"&&EQUIP.some(x=>x[0]===k)){E[k]="Tous";refSet(k,"")}
  else{
    const sq=x=>norm(x).replace(/\s+/g,""),f=S.listes[k].find(x=>sq(x)===sq(v));/* « APM802 » = « APM 802 » : pas de dossier en double */
    const put=x=>{if(k==="automate"&&E.simple){const V=eqVals(E,k);if(!V.includes(x))V.push(x);E[k]=V.join(", ")}else{if(E[k]!==x)refSet(k,"");E[k]=x}};/* automate : ajouté aux autres */
    if(f)put(f);
    else{S.listes[k].push(v);if(k!=="nature")S.listes[k].sort((a,b)=>a.localeCompare(b,"fr"));put(v);try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){/* la valeur reste dans la fiche ; la liste sera refaite au prochain chargement */}}
  }
  adding=null;edHtml();toast("Ajouté à la liste.");
}
function editSheet(){if(!curS())return;E=JSON.parse(JSON.stringify(curS()));if(toSimpleOk(E))toSimple();edOpen()}/* ancienne procédure : « Modifier » ouvre directement le nouvel écran en étapes */
const fld=(i,k)=>`data-s="${i}" data-k="${k}" oninput="ein(this)"`;
const inpH=(a,kd,v)=>kd==="cb"?`<input type="checkbox" ${a} ${v?"checked":""} onchange="cbIn(this)" style="width:26px;height:26px">`:kd==="rc"?`<select ${a} onchange="ein(this)">${[["","—"]].concat(PVR).map(([o,l])=>`<option value="${o}"${o===(v||"")?" selected":""}>${l}</option>`).join("")}</select>`:kd==="ok"?`<select ${a} onchange="ein(this)">${["","Conforme","À surveiller","Non conforme"].map(o=>`<option value="${o}"${o===(v||"")?" selected":""}>${o||"—"}</option>`).join("")}</select>`:kd==="t"?`<textarea ${a} oninput="ein(this)" spellcheck="true" lang="fr">${esc(v||"")}</textarea>`:kd==="nk"?`<input inputmode="decimal" ${a} value="${esc(v||"")}" oninput="ein(this)">`:`<input ${kd==="d"?'type="date"':kd==="n"?'inputmode="decimal"':'spellcheck="true" lang="fr"'} ${a} value="${esc(v||"")}" oninput="${kd==="n"?"numIn(this)":"ein(this)"}">`;
/* Fonction du stagiaire : menu déroulant + « Autre » en texte libre */
/* Champ avec suggestions : valeurs déjà tapées dans les autres fiches (et liste des automates) */
const dlVals=k=>[...new Set(S.fiches.flatMap(f=>(f.sections||[]).map(x=>x.data&&x.data[k])).concat(k==="faut"?S.listes.automate:[]).filter(v=>v&&v!=="Tous").map(String))].sort((a,b)=>a.localeCompare(b,"fr"));
const DLPH={fge:"Ex : PI450KVA",finst:"Ex : Groupe électrogène couplé réseau",faut:"Ex : APM802"};
const dlH=(a,k,v)=>`<input ${a} list="dl-${k}" placeholder="${DLPH[k]||""}" value="${esc(v||"")}" spellcheck="true" lang="fr" oninput="ein(this)"><datalist id="dl-${k}">${dlVals(k).map(o=>`<option value="${esc(o)}">`).join("")}</datalist>`;
const foncH=(a,v)=>{const au=!!v&&!FONCS.includes(v);return `<select ${a} onchange="foncSel(this)"><option value="">—</option>${FONCS.map(o=>`<option${o===v?" selected":""}>${o}</option>`).join("")}<option value="*"${au?" selected":""}>Autre…</option></select><input ${a} value="${esc(au?v:"")}" placeholder="Préciser la fonction" spellcheck="true" lang="fr" oninput="ein(this)" style="margin-top:6px${au?"":";display:none"}">`};
function foncSel(el){const t=el.nextElementSibling,au=el.value==="*";t.style.display=au?"":"none";t.value="";if(au){ein(t);t.focus()}else ein(el)}
let SG=null;
function cbIn(el){const s=E.sections[el.dataset.s],v=el.checked?"1":"";if(el.dataset.r!=null)s.rows[el.dataset.r][el.dataset.k]=v;else s.data[el.dataset.k]=v}
function sigOpen(i,k,r,t){SG={i,k,r,d:false};const cv=$("#sc"),c=cv.getContext("2d");cv.width=800;cv.height=300;c.fillStyle="#fff";c.fillRect(0,0,800,300);$("#sigt").textContent=t||({sigT:"Signature du technicien",sigC:"Signature du client",sigF:"Signature du formateur"}[k]||"Signature");openOv("sig")}
function sigClr(){if(!SG)return;const c=$("#sc").getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,800,300);SG.d=false}
function sigClose(ok){if(SG&&SG.pv&&ok){if(!$("#sgnom").value.trim()){toast("Indiquez votre nom.");return}if(!SG.d){toast("Signez dans le cadre blanc.");return}const D=E.sections[SG.i].data;D.cnom=$("#sgnom").value.trim();D.cpre=$("#sgpre").value.trim()}
  const pv=!!(SG&&SG.pv);$("#sgn").style.display="none";
  if(SG&&ok&&SG.d){const v=$("#sc").toDataURL("image/png");if(SG.r!=null)E.sections[SG.i].rows[SG.r][SG.k]=v;else{const D=E.sections[SG.i].data;D[SG.k]=v;/* contrôle d'isolement : la première signature met la date du jour si elle est vide */if(E.iso===2&&!D.date){const t=new Date(),p2=n=>String(n).padStart(2,"0");D.date=t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate())}}}SG=null;closeOv("sig");if(!pv)edHtml();else if(ok){const e=$("#pv"),y=e.scrollTop;edSave().then(()=>{e.scrollTop=y})}}/* signé dans le PDF : fiche enregistrée, PDF refait au même endroit */
const sigDel=(i,k,r)=>{if(r!=null)delete E.sections[i].rows[r][k];else delete E.sections[i].data[k];edHtml()};
(()=>{const cv=$("#sc");let dr=false;
  const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.addEventListener("pointerdown",e=>{if(!SG)return;e.preventDefault();dr=true;cv.setPointerCapture(e.pointerId);const c=cv.getContext("2d"),[x,y]=pt(e);c.strokeStyle="#111";c.lineWidth=4;c.lineCap=c.lineJoin="round";c.beginPath();c.moveTo(x,y);c.lineTo(x+.1,y+.1);c.stroke();SG.d=true});
  cv.addEventListener("pointermove",e=>{if(!dr||!SG)return;e.preventDefault();const c=cv.getContext("2d"),[x,y]=pt(e);c.lineTo(x,y);c.stroke();c.beginPath();c.moveTo(x,y)});
  const up=()=>{dr=false};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
})();
function genRows(i){
  const s=E.sections[i],h=nb(s.data.dur)||2,iv=nb(s.data.intv)||20,tot=Math.round(h*60);
  if(iv<=0||tot<=0||tot/iv>60){toast("Vérifie la durée et l’intervalle.");return}
  const old={};s.rows.forEach(r=>{const t=String(r.temps||"").replace(/^\s*T\s*\+?\s*/i,"").trim();if(t)old[t]=r});
  const R=[];for(let t=0;t<=tot+1e-9;t+=iv){const k=String(Math.round(t*10)/10).replace(".",",");R.push(Object.assign({},old[k]||{},{temps:k,charge:"100"}))}
  s.rows=R;const hh=Math.floor(h),mm=Math.round((h-hh)*60),dt=mm?hh+" h "+String(mm).padStart(2,"0"):hh+(hh>1?" heures":" heure");
  if(/^Relevés à 100 %/.test(s.titre||""))s.titre=`Relevés à 100 % pendant ${dt} (relevé toutes les ${String(iv).replace(".",",")} minutes)`;
  edHtml();R.forEach((r,ri)=>{autoCalc(i,ri,"charge");alertRow(i,ri)});toast(R.length+" lignes créées.")}
/* Feuille d'isolement 2 : ligne décochée = repliée à l'écran, absente du PDF ; ses valeurs sont gardées */
document.addEventListener("change",e=>{const d=e.target&&e.target.dataset;if(!d||d.k!=="circ"||d.r==null||!E||E.iso!==2)return;const s=E.sections[d.s],R=isoOrd(s.rows),r=s.rows[d.r];if(R.every((x,n)=>x===s.rows[n]))return;
  s.rows=R;edHtml();const c=document.getElementById("iso-on-"+d.s+"-"+R.indexOf(r));if(c)c.closest(".pal").scrollIntoView({block:"center"})});
function isoOn(el,i,n){const R=E.sections[i].rows[n];R.on=el.checked?"1":"";delete R._dg;if(el.checked)delete R._off;else R._off=1;if(isoGrp(R)==="rch"){isoD(E,"isoident").rch=R.on;const c=document.getElementById("isorch");if(c)c.checked=el.checked}el.closest(".pal").querySelector(".g").style.display=el.checked?"":"none";isoAll()}
/* Feuille d'isolement 2 : signature du client en option ; décochée après coup, elle est gardée mais absente du PDF */
function anxSet(el,i){E.sections[i].data.anx=el.checked?"1":""}
function cliOnSet(el,i){E.sections[i].data.cliOn=el.checked?"1":"";edHtml()}
const addRow=i=>{E.sections[i].rows.push({});edHtml()};
const delRow=(i,r)=>{rsBack(E.sections[i].rows.splice(r,1).flatMap(x=>x.files||[]));edHtml();if(isoNew(E))isoAuto({})/* ligne d'isolement supprimée : conclusion et liste refaites */};
function secEditor(s,i){
  if(s.form==="fsig"){const D=s.data;return `<div class="g"><div class="fl w"><span>Nom et prénom du formateur</span>${inpH(`data-s="${i}" data-d="1" data-k="formateur"`,"",D.formateur)}</div></div>`+(D.sigF?`<img class="sg" src="${esc(D.sigF)}" alt=""><div class="acts"><button onclick="sigOpen(${i},'sigF')">Refaire</button><button class="d" onclick="sigDel(${i},'sigF')">Effacer</button></div>`:`<div class="acts"><button class="p" onclick="sigOpen(${i},'sigF')">✍ Signer (formateur)</button></div>`)}
  if(s.type==="form"){
    const D=s.data,fl=fieldsOf(s).map(([k,l,kd,w])=>`<div class="fl${w?" w":""}"><span>${esc(E.iso===2&&s.form==="isoident"&&k==="type"?isoRefL(D.constr):l)}</span>${(kd==="dl"?dlH:(a,k2,v)=>inpH(a,kd,v))(`data-s="${i}" data-d="1" data-k="${k}"`,k,D[k])}</div>`);
    if(s.form==="pv")return `<div id="gpl">${gpH()}</div><div class="g">${fl.join("")}</div>`;
    if(s.form==="pres"&&E.pres!==2)return `<div id="gpl">${gpH()}</div><div class="g">${fl.filter((x,n)=>fieldsOf(s)[n][0]!=="formation").join("")}</div>`;
    if(s.form==="isomes"&&E.iso===2)return isoMesH(i,D,fl);
    if(s.form==="isomes")return `<div class="g">${fl[0]}${fl[1]}${fl[2]}</div>`;
    if(s.form==="isoconcl"&&E.iso===2)return `<div class="g">${fl[0]}</div><div id="isotd">${isoTdH(i)}</div>${isoPrec(E)?`<div id="isopc">${isoTdH(i,"pc")}</div>`:""}<div class="g">${fl[1]}</div>`;
    if(s.form==="isodio")return dioH(i,D);
    if(s.form==="isotrav")return `<div id="isotw">${isoWH(i)}</div>`;
    if(s.form==="isoprep")return `<p class="mut">Pense-bête pour toi : n’apparaît pas dans le PDF du client.</p>`+fieldsOf(s).map(([k,l])=>`<label style="display:flex;gap:12px;align-items:center;margin:8px 0;text-align:left;justify-content:flex-start"><span style="flex:none;display:flex">${inpH(`data-s="${i}" data-d="1" data-k="${k}"`,"cb",D[k])}</span><span style="flex:1;text-align:left;font-weight:500">${esc(l)}</span></label>`).join("");
    if(s.form==="ident"||s.form==="isoident"){/* feuille 2 (Gio 30/12) : « Moteur » et « Puissance / Tension » retirés, gardés si déjà remplis ; à la place, « Puissance (kVA) » du groupe et « Tension (V) » de l'alternateur, absents de la feuille 1 */
      const cache=k=>s.form==="isoident"&&(E.iso===2?(k==="moteur"||k==="pt")&&!String(D[k]||"").trim():k==="gkva"||k==="volt"),G=g=>fieldsOf(s).map((x,n)=>x[4]!==g||cache(x[0])?"":fl[n]).join("");if(s.form==="isoident"){const al=`<div class="pal"><b>Alternateur</b><div class="g">${E.iso===2?`<div class="fl w"><span>Constructeur</span>${isoSelH(i,"constr",D.constr,[["","— Choisir —"]].concat(Object.entries(ISOK).map(([k,v])=>[k,v.n])))}</div>`:""}${G("e")}</div>${E.iso===2?`<label style="display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;margin:12px 0 4px;font-weight:600"><input type="checkbox" id="isorch"${isoRch(E)?" checked":""} onchange="isoRchSet(this)" style="width:26px;height:26px;flex:none"><span>Équipé d’une résistance de réchauffage</span></label>`:""}</div>`,gr=`<div class="pal"><b>Groupe électrogène</b><div id="gpl">${gpH()}</div><div class="g">${G("r")}${G("g")}</div></div>`;const cl=`<div class="pal"><b>Client</b><div class="g">${G("c")}</div></div>`;return E.iso===2?cl+gr+al:gr+al+cl/* feuille 2 : ordre de Gio (30/12) */}return `<div class="pal"><b>Information du :</b><div id="gpl">${gpH()}</div><div class="g">${G("r")}${G("e")}</div></div><div class="pal"><b>Client</b><div class="g">${G("c")}</div></div>`}
    if(s.form==="sign"){const F=k=>fl[FORMS.sign.findIndex(x=>x[0]===k)],box=(k,t)=>D[k]?`<img class="sg" src="${esc(D[k])}" alt=""><div class="acts">${k==="sigC"?"":`<button onclick="sigOpen(${i},'${k}')">Refaire</button>`}<button class="d" onclick="sigDel(${i},'${k}')">Effacer</button></div>`:k==="sigC"?`<p class="mut">Le client signe sur le PDF : touche « Terminer », puis le cadre du client.</p>`:`<div class="acts"><button class="p" onclick="sigOpen(${i},'${k}')">✍ Signer (${t})</button></div>`;
      return `<div class="pal"><b>Technicien</b><div class="g">${F("tnom")}${F("tpre")}</div>${box("sigT","technicien")}</div>${E.iso===2?`<label style="display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;margin:12px 0;font-weight:600"><input type="checkbox" id="clion"${cliSig(E,D)?" checked":""} onchange="cliOnSet(this,${i})" style="width:26px;height:26px;flex:none"><span>Ajouter la signature du client</span></label>`:""}${cliSig(E,D)?`<div class="pal"><b>Client</b><div class="g">${F("cnom")}${F("cpre")}</div>${box("sigC","client")}</div>`:""}<div class="g">${F("date")}</div>${E.iso===2?`<label style="display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;margin:12px 0;font-weight:600"><input type="checkbox" id="anxon"${D.anx==="1"?" checked":""} onchange="anxSet(this,${i})" style="width:26px;height:26px;flex:none"><span>Joindre l’Annexe technique (dernière page)</span></label>`:""}`}
    return `<div class="g">${fl.join("")}</div>`;
  }
  if(s.form==="stag2")return s.rows.map((r,n)=>{const nm=esc([r.nom,r.prenom].filter(Boolean).join(" ")||"Stagiaire "+(n+1)).replace(/'/g,"&#39;"),sb=r.sig?`<div class="fl w"><span>Signature</span><img class="sg" src="${esc(r.sig)}" alt="" onclick="sigOpen(${i},'sig',${n},'Signature – '+this.dataset.n)" data-n="${nm}"><button class="d" onclick="sigDel(${i},'sig',${n})">Effacer</button></div>`:`<div class="fl w"><span>Signature</span><button class="p" data-n="${nm}" onclick="sigOpen(${i},'sig',${n},'Signature – '+this.dataset.n)">✍ Signer</button></div>`;
    return `<div class="pal"><div class="row"><b class="grow">Stagiaire ${n+1}</b><button class="d" onclick="delRow(${i},${n})">×</button></div><div class="g">${[["nom","Nom"],["prenom","Prénom"]].map(([k,l])=>`<div class="fl"><span>${l}</span>${inpH(`data-s="${i}" data-r="${n}" data-k="${k}"`,"",r[k])}</div>`).join("")}${sb}${[["mat","Matin"],["apm","Après-midi"]].map(([k,l])=>`<div class="fl"><span>${l}</span>${inpH(`data-s="${i}" data-r="${n}" data-k="${k}"`,"cb",r[k])}</div>`).join("")}</div></div>`}).join("")+`<div class="acts"><button onclick="addRow(${i})">+ Stagiaire</button></div>`;
  if(s.form==="stag")return s.rows.map((r,n)=>{const nm=esc([r.nom,r.prenom].filter(Boolean).join(" ")||"Personne "+(n+1)).replace(/'/g,"&#39;"),sb=(k,t)=>r[k]?`<div class="fl w"><span>${t}</span><img class="sg" src="${esc(r[k])}" alt="" onclick="sigOpen(${i},'${k}',${n},'${t} – '+this.dataset.n)" data-n="${nm}"><button class="d" onclick="sigDel(${i},'${k}',${n})">Effacer</button></div>`:`<div class="fl w"><span>${t}</span><button class="p" data-n="${nm}" onclick="sigOpen(${i},'${k}',${n},'${t} – '+this.dataset.n)">✍ Signer</button></div>`;
    return `<div class="pal"><div class="row"><b class="grow">Personne ${n+1}</b><button class="d" onclick="delRow(${i},${n})">×</button></div><div class="g">${[["nom","Nom"],["prenom","Prénom"],["soc","Société"]].map(([k,l])=>`<div class="fl"><span>${l}</span>${inpH(`data-s="${i}" data-r="${n}" data-k="${k}"`,"",r[k])}</div>`).join("")}<div class="fl"><span>Fonction</span>${foncH(`data-s="${i}" data-r="${n}" data-k="fonc"`,r.fonc)}</div>${sb("sig","Signature")}</div></div>`}).join("")+`<div class="acts"><button onclick="addRow(${i})">+ Personne</button></div>`;
  if(s.type==="paliers")return (s.form==="essai"?`<div class="pal"><b>Créer les lignes automatiquement</b><div class="g"><div class="fl"><span>Durée de l’essai (h)</span>${inpH(`data-s="${i}" data-d="1" data-k="dur" placeholder="2"`,"n",s.data.dur)}</div><div class="fl"><span>Relevé toutes les (min)</span>${inpH(`data-s="${i}" data-d="1" data-k="intv" placeholder="20"`,"n",s.data.intv)}</div></div><div class="acts"><button class="p" onclick="genRows(${i})">Créer les lignes</button></div><p class="mut">Remplace les lignes du tableau. Les mesures déjà saisies aux mêmes temps sont gardées.</p></div>`:"")+(s.form==="iso"&&E.iso===2?`<p class="mut">Coche les lignes à afficher dans le PDF.${isoNeuC(E)?" Neutre couplé : les mesures phase par phase sont cachées.":" Phases une par une : ouvre d’abord le point neutre. « Phase U / Masse » : V et W restent libres."}</p>`:"")+s.rows.map((r,n)=>`<div class="pal"><div class="row">${s.form==="iso"&&E.iso===2?`<input type="checkbox" id="iso-on-${i}-${n}" aria-label="Afficher cette ligne dans le PDF"${rowOn(r)?" checked":""} onchange="isoOn(this,${i},${n})" style="width:26px;height:26px;flex:none">`:""}<b class="grow">${s.form==="essai"?"Relevé "+(n+1):s.form==="impact"?esc(r.ech||"Essai "+(n+1)):s.form==="iso"?esc(r.circ||"Circuit "+(n+1)):"Palier "+(n+1)}</b><button class="d" onclick="delRow(${i},${n})">×</button></div><div class="g"${s.form==="iso"&&E.iso===2&&!rowOn(r)?' style="display:none"':""}>${colsOf(s).map(([k,l,kd,w])=>`<div class="fl${w?" w":""}"><span>${esc(l)}</span>${inpH(`data-s="${i}" data-r="${n}" data-k="${k}"`,kd,r[k])}</div>`).join("")}${s.form==="iso"?`<div class="fl"><span>Procédure</span><button id="ipb-${i}-${n}" onclick="isoProcOpen(${i},${n})">${isoProcLbl(r)}</button></div>`:""}${s.form==="iso"&&E.iso===2?`<div class="mut fl w" id="r40-${i}-${n}">${isoR40T(E,r)}</div>${ISOAUX.test(r.circ||"")?`<div class="mut fl w">Machine AREP seulement. Pas de bornes X1-X2 / Z1-Z2 (PMG ou shunt) : décoche la ligne.</div>`:""}${isoComH(i,n,r)}${isoAvH(E,r)}`:""}</div><div class="alm" id="alm-${i}-${n}"></div></div>`).join("")+`<div class="acts"><button onclick="addRow(${i})">${s.form==="essai"?"+ Relevé":s.form==="impact"?"+ Essai":s.form==="iso"?"+ Circuit":"+ Palier"}</button></div>`+(s.form==="iso"&&E.iso===2?`<div class="pal" id="isoassist">${isoAssistH()}</div>`:"");
  if(s.type==="texte")return `<textarea ${fld(i,"texte")} spellcheck="true" autocorrect="on" lang="fr">${esc(s.texte)}</textarea><div class="thumbs">${s.files.map((f,k)=>`<div><img data-f="${esc(f.rid)}" alt=""><b onclick="delFile(${i},${k})">×</b><i onclick="annOpen(${i},${k})">✎</i>${szSel(f,`${i},${k},null`)}</div>`).join("")}</div><div class="acts"><button onclick="pickFile(${i})">+ Photo</button></div>`;
  if(s.type==="etapes")return s.items.map((it,j)=>`<div class="stp">${s.pap?`<div class="row"><b class="grow">Étape ${j+1} – ce qu’on contrôle</b><button class="d" onclick="delItem(${i},${j})">×</button></div><textarea data-s="${i}" data-j="${j}" data-k="t" placeholder="Ex : tension batterie" oninput="ein(this)" spellcheck="true" autocorrect="on" lang="fr">${esc(it.t)}</textarea>`:`<div class="row"><b>${j+1}.</b><textarea data-s="${i}" data-j="${j}" data-k="t" oninput="ein(this)" spellcheck="true" autocorrect="on" lang="fr">${esc(it.t)}</textarea><button class="d" onclick="delItem(${i},${j})">×</button></div>`}${stepEd(i,j,it)}${procSel(i,j,it)}<div class="thumbs">${it.files.map((f,k)=>`<div><img data-f="${esc(f.rid)}" alt=""><b onclick="delFile(${i},${k},${j})">×</b><i onclick="annOpen(${i},${k},${j})">✎</i>${szSel(f,`${i},${k},${j}`)}</div>`).join("")}</div><div class="acts"><button onclick="pickFile(${i},${j})">${s.pap?"+ Photo (où contrôler)":"+ Photo"}</button></div></div>`).join("")+`<div class="acts"><button onclick="addItem(${i})">+ Étape</button></div>`;
  const ph=s.type==="photos";
  return `<div class="thumbs">${s.files.map((f,j)=>ph?`<div><img data-f="${esc(f.rid)}" alt=""><b onclick="delFile(${i},${j})">×</b><i onclick="annOpen(${i},${j})">✎</i>${szSel(f,`${i},${j},null`)}</div>`:`<div class="doc">📄 ${esc(f.name)}<b onclick="delFile(${i},${j})">×</b></div>`).join("")}</div><div class="acts"><button onclick="pickFile(${i})">${ph?"+ Photo ou schéma":"+ Document"}</button></div>`;
}
/* Fiche procédure simple (terrain) : titre, équipements, puis des étapes (texte + photos). Pas de rubriques ni de catégorie à gérer. */
/* Lier une procédure à une étape ou une sous-étape (j = "2" ou "2.0", voir itemOf) : on la choisit en parcourant les dossiers (Procédures → Automate → APM 802 → fiche), comme dans le classeur */
/* i = -1 : la fiche liée à un retour d'expérience (la fiche elle-même porte le lien, voir experience.js) */
const ppObj=(i,j)=>i<0?E:itemOf(i,j);
const procPick=(i,j,it)=>{const p=it.proc&&S.fiches.find(f=>same(f.id,it.proc));
  return p?`<div class="row" style="margin-top:6px"><button class="grow" onclick="ppOpen(${i},'${j}')">📘 ${esc(p.titre)}</button><button class="d" onclick="ppDel(${i},'${j}')" aria-label="Enlever le lien">×</button></div>`
    :`<div class="acts"><button onclick="ppOpen(${i},'${j}')">📘 ${i<0?"Lier une fiche":"Lier une procédure"}</button></div>`};
let PP=null;
const ppCard=(f,sub)=>`<div class="card ppc" data-id="${esc(f.id)}" onclick="ppSet(this.dataset.id)"><h2>${esc(f.titre)}</h2>${sub||""}</div>`;
function ppOpen(i,j){PP={i,j,cat:null,ek:null,ev:null,q:""};ppDraw();openOv("ppick")}
function ppGo(o){Object.assign(PP,o);ppDraw()}
/* Recherche dans la fenêtre : dans le dossier ouvert (Procédures ou Procédures de dépannage), ou dans les deux depuis le début ; liste à plat */
function ppQ(v){PP.q=v;ppRes()}
function ppRes(){const words=norm(PP.q).split(/\s+/).filter(Boolean),el=$("#ppres");if(!el)return;
  if(!words.length){el.innerHTML=PP.h;return}
  const A=AUTP.filter(a=>!PP.cat||a[0]===PP.cat).map(a=>[a[2],byTitle(procList().filter(f=>norm(f.categorie||"")===norm(a[0])&&match(f,words)),words)]).filter(g=>g[1].length);
  el.innerHTML=A.length?A.map(([t,L])=>(PP.cat?"":`<div class="k">${esc(t)}</div>`)+L.map(f=>ppCard(f,eqSub(f))).join("")).join(""):'<div class="empty">Aucune procédure ne correspond.</div>'}
function ppDel(i,j){delete ppObj(i,j).proc;edHtml()}
function ppSet(id){const p=S.fiches.find(f=>same(f.id,id));if(p&&PP)ppObj(PP.i,PP.j).proc=p.id;PP=null;closeOv("ppick");edHtml()}
function ppDraw(){const F=procList(),cards=(t,L)=>L.length?(t?`<div class="k">${t}</div>`:"")+L.map(f=>ppCard(f)).join(""):"";
  let t="Choisir une procédure",back=null,h="";
  if(!PP.cat)h=`<div class="fgrid">${AUTP.map(a=>ftile(esc(a[2]),plural(F.filter(f=>norm(f.categorie||"")===norm(a[0])).length,"fiche"),`ppGo({cat:'${a[0]}'})`,` data-pc="${a[0]}" style="--fd:${ICOL["a:"+a[0]]}"`)).join("")}</div>`;
  else{const a=AUTO.find(x=>x[0]===PP.cat),L=F.filter(f=>norm(f.categorie||"")===norm(a[0])),G=eqGroups(L),gr=PP.ek&&G.find(x=>x[0]===PP.ek);
    if(!gr){t=a[2];back="{cat:null}";const inF=new Set(G.flatMap(x=>x[2].flatMap(y=>y[1]).concat(x[3])));
      h=(G.length?`<div class="fgrid">${G.map(([ek,l,V,T])=>ftile(esc(l),V.length?plural(V.length,"dossier"):plural(T.length,"fiche"),`ppGo({ek:'${ek}',ev:null})`,` data-pe="${ek}"`)).join("")}</div>`:"")+cards(G.length?"Autres fiches":"",L.filter(f=>!inF.has(f)))}
    else if(PP.ev==null){t=eqLbl(PP.ek);back="{ek:null}";h=`<div class="fgrid">${gr[2].map(([v,X])=>ftile(esc(v),plural(X.length,"fiche"),"ppGo({ev:this.dataset.v})",` data-v="${esc(v)}"`)).join("")}</div>`+cards(EQTOUS[PP.ek]||"Pour tous",gr[3])}
    else{const g=gr[2].find(x=>x[0]===PP.ev);t=PP.ev;back="{ev:null}";h=cards("",g?g[1]:[])}
    if(!h)h='<div class="empty">Aucune procédure ici.</div>'}
  const a=PP.cat&&AUTO.find(x=>x[0]===PP.cat);PP.h=h;
  $("#ppbody").style.setProperty("--fd",PP.cat?ICOL["a:"+PP.cat]:"");$("#ppbody").innerHTML=`<div class="fh">${back?`<button class="hback" aria-label="Retour" onclick="ppGo(${back})">${BACKSVG}</button>`:""}<h2>${esc(t)}</h2></div>`
    +`<input id="ppq" type="search" value="${esc(PP.q)}" oninput="ppQ(this.value)" placeholder="${!a?"Rechercher dans toutes les procédures…":a[0]==="Dépannage"?"Rechercher un dépannage, un défaut…":"Rechercher une procédure, un mot…"}" spellcheck="false" autocomplete="off"><div id="ppres"></div>`;ppRes()}
function simpleHtml(){const i=E.sections.findIndex(s=>s.type==="etapes"),s=E.sections[i];
  return `<label>Titre *</label><input class="big" data-k="titre" value="${E.titre===NOTI?"":esc(E.titre)}" oninput="ein(this)" placeholder="${E.exp?"Ex : Ne démarre pas, arrêt d’urgence":"Ex : Remplacer une entrée automate"}" spellcheck="true" autocorrect="on" lang="fr">${afHtml()}
  ${E.categorie==="Dépannage"&&String(E.defaut||"").trim()/* case retirée (Gio met le défaut dans le titre) : seulement les anciennes fiches qui en ont un */?`<label>Défaut affiché sur l’automate</label><input data-k="defaut" value="${esc(E.defaut||"")}" oninput="ein(this)" placeholder="Ex : Manque préchauffage" spellcheck="true" lang="fr">`:""}
  ${eqsHtml()}`+(E.exp?expHtml(i,s):`
  ${s.items.map((it,j)=>`<div class="sst" data-mv="${j}"><div class="row"><b class="grow">Étape ${j+1}</b>${mvBtns(i,j,null,s.items.length)}${s.items.length>1?`<button class="d" onclick="delItem(${i},${j})" aria-label="Supprimer l’étape">×</button>`:""}</div>
    <input class="stt" data-s="${i}" data-j="${j}" data-k="ti" value="${esc(it.ti||"")}" oninput="ein(this)" placeholder="Titre de l’étape (facultatif)" spellcheck="true" lang="fr">
    ${blkHtml(i,String(j),it)}${procPick(i,j,it)/* lien vers une autre fiche (« Procédure : X » à côté de l'étape dans le PDF) */}
    ${(it.subs||[]).map((u,n)=>`<div class="ssub" data-mv="${j}.${n}"><div class="row"><b class="grow">${j+1}.${n+1}</b>${mvBtns(i,j,n,it.subs.length)}<button class="d" onclick="delSub(${i},${j},${n})" aria-label="Supprimer la sous-étape">×</button></div>${blkHtml(i,j+"."+n,u)}${procPick(i,j+"."+n,u)}</div>`).join("")}
    <div class="acts"><button onclick="addSub(${i},${j})">+ Sous-étape</button></div></div>`).join("")}
  <div class="acts"><button class="p" onclick="addItem(${i})">+ Étape</button></div>
  <div class="acts"><button onclick="this.parentNode.nextElementSibling.style.display='block';this.parentNode.remove()">📋 Coller un texte (remplit les étapes)</button></div>
  <div class="pst" style="display:none"><p class="mut">Colle le texte. « Étape 2 – Titre » commence une étape, « 3.1 … » une sous-étape, le reste va dans le texte. Les photos restent à leur étape.</p>
    <textarea id="pstx" rows="10" placeholder="Étape 1 – Titre&#10;– ce qu’il faut faire&#10;1.1 Sous-étape"></textarea>
    <div class="acts"><button class="p" onclick="pasteSteps(${i},$('#pstx').value)">Remplacer les étapes par ce texte</button></div></div>`)}
/* Texte collé → étapes : « Étape N – titre » (avec ou sans **), « N.M texte » = sous-étape, autres lignes = texte.
   Les photos et les procédures liées déjà là restent : étape N garde celles de l'ancienne étape N (sous-étapes aussi) ; les photos en trop vont à la dernière étape.
   Une étape n'a qu'une procédure liée : si sa place est déjà prise, le lien en trop est signalé. */
function parseSteps(txt){const R=[];let cur=null,su=null;
  String(txt||"").split(/\r?\n/).forEach(l0=>{const l=l0.trim();if(!l)return;
    const h=l.replace(/^\*+|\*+$/g,"").trim().match(/^[ÉéEe]tape\s*(\d+)\s*(?:[–—:-]\s*(.*))?$/);
    if(h){cur={ti:(h[2]||"").trim(),t:"",files:[],subs:[],n:+h[1]};su=null;R.push(cur);return}
    if(!cur){cur={ti:"",t:"",files:[],subs:[]};R.push(cur)}
    /* « 3.1 », « 3.2 »… ne sont des sous-étapes que dans l'étape 3 et dans l'ordre : « 1.5 V environ » reste du texte */
    const m=l.match(/^(\d+)\.(\d+)\.?\s+(.*)$/);
    if(m&&+m[1]===(cur.n||R.length)&&+m[2]===cur.subs.length+1){su={t:m[3].trim(),files:[]};cur.subs.push(su);return}
    const o=su||cur;o.t=o.t?o.t+"\n"+l:l});
  return R}
function pasteSteps(i,txt){const N=parseSteps(txt);if(!N.length){toast("Aucun texte à coller.");return}
  const lost=[],lk=(o,...T)=>{const p=o.proc&&S.fiches.find(f=>same(f.id,o.proc));if(!p)return;const t=T.find(n=>n&&(!n.proc||same(n.proc,p.id)));if(t)t.proc=p.id;else lost.push(p.titre)};
  const O=E.sections[i].items;O.forEach((o,k)=>{const n=N[Math.min(k,N.length-1)],keep=k<N.length;n.files=n.files.concat(o.files||[]);lk(o,n);
    (o.subs||[]).forEach((u,q)=>{lk(u,keep&&n.subs[q],n);if(keep&&n.subs[q])n.subs[q].files=n.subs[q].files.concat(u.files||[]);else n.files=n.files.concat(u.files||[])})});
  N.forEach(n=>{delete n.n;if(!n.ti)delete n.ti;if(!n.subs.length)delete n.subs});E.sections[i].items=N;edHtml();toast(lost.length?"Étapes remplacées. À lier de nouveau : "+lost.join(", ")+".":"Étapes remplacées. Vérifie puis touche « Enregistrer ».")}
/* Texte + photos (avec texte au-dessus) + bouton « Ajouter une photo » : pour une étape (m = "2") ou une sous-étape (m = "2.0") */
const blkHtml=(i,m,it)=>`<textarea data-s="${i}" data-j="${m}" data-k="t" oninput="ein(this)" placeholder="Ce qu’il faut faire" spellcheck="true" autocorrect="on" lang="fr">${esc(it.t||"")}</textarea>
    ${phsHtml(i,m,it.files||[])}
    <div class="row ph2"><button class="p" onclick="galGo(${i},'${m}')">Ajouter une photo</button></div>`;
/* photos d'une étape. « + » à côté d'une photo : ajoute une photo à la suite, côte à côte (menus : photo 1, 2, 3…, Gio 22/12) ;
   des photos côte à côte se montrent en rangée, sans choix de place ; une photo seule garde son choix */
const phOne=(i,m,f,k)=>`<div><img data-f="${esc(f.rid)}" alt=""><b onclick="delFile(${i},${k},'${m}')">×</b><i onclick="annOpen(${i},${k},'${m}')">✎</i></div>`;
function phsHtml(i,m,F){let h="";for(let k=0;k<F.length;){const f=F[k];let e=k+1;if(f.pl==="c")while(e<F.length&&F[e].pl==="c")e++;const R=F.slice(k,e),row=R.length>1;
    h+=`<div class="sph">${R.map((g,n)=>String(g.cap||"").trim()/* champ retiré (Gio 22/12 : le texte va dans l'étape) ; gardé seulement pour une photo qui en a déjà un, jusqu'à ce qu'il soit vidé */?`<input placeholder="Texte au-dessus de la photo" value="${esc(g.cap||"")}" oninput="capIn(${i},${k+n},'${m}',this.value)" spellcheck="true" lang="fr">`:"").join("")}
      <div class="thumbs">${R.map((g,n)=>phOne(i,m,g,k+n)).join("")}<button class="phplus" onclick="galPlus(${i},'${m}',${e-1})" title="Ajouter une photo à côté">+</button></div>
      ${row?`<div class="hint">Côte à côte : 3 par ligne dans le PDF, numéros à la suite</div>`:`<div class="seg">${[["","À droite du texte"],["c","Côte à côte"],["g","Grande, en dessous"]].map(([v,l])=>`<button class="${(f.pl||"")===v?"on":""}" onclick="plSet(${i},${k},'${m}','${v}')">${l}</button>`).join("")}</div>`}</div>`;k=e}
  return h}
function galPlus(i,m,k){PICK={i,j:m,c:k};openOv("qual")}
/* Étape ou sous-étape à partir de sa clé : 2 → étape 3 ; "2.0" → sous-étape 3.1 */
const itemOf=(i,m)=>{const [a,b]=String(m).split("."),it=E.sections[i].items[+a];if(b==null)return it;it.subs=it.subs||[];return it.subs[+b]};
const addSub=(i,j)=>{const it=E.sections[i].items[j];(it.subs=it.subs||[]).push({t:"",files:[]});edHtml()};
const delSub=(i,j,n)=>{rsBack(E.sections[i].items[j].subs.splice(n,1).flatMap(u=>u.files||[]));edHtml()};
/* place de la photo dans le PDF : à droite du texte (8 × 6 cm) ou grande en dessous (pleine largeur) */
function plSet(i,k,j,v){const p=getPh(i,k,j);if(!p)return;if(v)p.pl=v;else delete p.pl;saveDraft();edHtml()}
function capIn(i,k,j,v){const p=getPh(i,k,j);if(!p)return;v=v.trim()?v:"";if(v)p.cap=v;else delete p.cap;saveDraft()}
/* Ancienne procédure (rubriques Texte / Photos / Étapes simples) → nouvelle fiche en étapes, sans rien perdre :
   chaque rubrique devient une étape (titre de la rubrique s'il n'est pas générique, texte, photos avec leurs dessins).
   Fait à l'ouverture de « Modifier » ; rien n'est enregistré avant « Enregistrer » : « Retour » annule. */
const GENT=["commentaire","texte","photos","photos et schemas","etapes","etapes numerotees"];
const toSimpleOk=e=>!e.simple&&!e.noEquip&&["Procédures","Dépannage"].includes(e.categorie)&&e.sections.every(s=>["texte","photos","etapes"].includes(s.type)&&!s.pap&&s.items.every(it=>!["c","m","sok","snok","proc","wl","wt","ck","cv"].some(k=>it[k])));
function toSimple(){if(!toSimpleOk(E))return;const st=newSection("etapes","Étapes"),fix=x=>Object.assign({},x);
  E.sections.forEach(s=>{const ti=String(s.titre||"").trim(),txt=[GENT.includes(norm(ti))?"":ti,String(s.texte||"").trim()].filter(Boolean).join("\n");
    if(s.type==="etapes"){if(txt)st.items.push({t:txt,files:[]});s.items.forEach(it=>st.items.push({t:it.t||"",files:(it.files||[]).map(fix)}));if(s.files.length)st.items.push({t:"",files:s.files.map(fix)})}
    else if(txt||s.files.length)st.items.push({t:txt,files:s.files.map(fix)})});
  if(!st.items.length)st.items.push({t:"",files:[]});E.sections=[st];E.simple=true}
/* un seul bouton : l'iPhone propose lui-même « Prendre une photo » ou « Photothèque » (choix de Gio 19/12) */
/* choix de la qualité à chaque ajout de photo (Gio 22/12 : détails d'un schéma ou d'un écran illisibles) */
function galGo(i,j){PICK={i,j};openOv("qual")}
/* Texte toujours affiché en entier : une case qui défile dedans retenait le doigt, et la page semblait figée (Gio 01/01) */
function txtGrand(){const T=[...$("#edbody").querySelectorAll("textarea")];T.map(t=>t.scrollHeight>t.clientHeight+1?t.scrollHeight+t.offsetHeight-t.clientHeight:0).forEach((h,k)=>{if(h)T[k].style.height=h+"px"})}
$("#edbody").addEventListener("input",txtGrand);window.addEventListener("resize",txtGrand);
function edHtml(){const e=$("#ed"),y=e.scrollTop;edDraw();txtGrand();if(e.scrollTop!==y)e.scrollTop=y}
function edDraw(){
  $("#edbody").classList.toggle("isoed",E.iso===2);
  if(E.simple&&E.sections.some(s=>s.type==="etapes")){$("#edbody").innerHTML=simpleHtml();hydrate($("#edbody"));return}
  const cats=[...new Set(S.fiches.map(f=>f.categorie).filter(Boolean))];
  $("#edbody").innerHTML=`${E.iso===2&&!E.dossier?"":selHtml("dossier","Dossier (facultatif)")/* feuille d'isolement : inutile pour Gio (30/12), gardé si elle est déjà dans un dossier */}${E.noEquip?"":selHtml("nature","Nature")}
  <label>Titre *</label><input data-k="titre" value="${E.titre===NOTI?"":esc(E.titre)}" oninput="ein(this)" placeholder="${E.categorie==="Procédures"?"Ex : Capteur, remplacer une entrée automate":"Titre de la fiche"}" spellcheck="true" autocorrect="on" lang="fr">${afHtml()}
  ${E.noEquip?"":eqsHtml()}
  <label>Catégorie</label><input data-k="categorie" list="cats" value="${esc(E.categorie)}" oninput="ein(this)" placeholder="Ex : Dépannage"><datalist id="cats">${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist>
  ${E.sections.map((s,i)=>(E.iso===2&&i===dioPos(E)?dioCase():"")+(E.iso===2&&(s.form==="isoprep"||(s.form==="isodio"&&!dioOn(E)))?""/* pense-bête retiré par Gio (30/12) : caché dans les feuilles déjà faites */:E.iso===2&&/^iso(mes|ident|dio)$/.test(s.form||"")?`<div class="edsec">${secEditor(s,i)}</div>`/* cadres à titre fixe ; « Informations de l’installation » retiré de l’écran (Gio 30/12), gardé dans les données */:`<div class="edsec"><div class="row"><input class="grow" ${fld(i,"titre")} value="${esc(s.titre)}" placeholder="Titre de la rubrique"><button onclick="mvSec(${i},-1)">↑</button><button onclick="mvSec(${i},1)">↓</button><button class="d" onclick="delSec(${i})">×</button></div><div class="mut" style="margin:4px 0">${esc(TYPES[s.type])}</div>${secEditor(s,i)}</div>`)).join("")}
  <div class="acts"><button onclick="openOv('addsec')">+ Ajouter une rubrique</button></div>`;
  hydrate($("#edbody"));alertAll();isoOpt();
}
function numIn(el){let v=el.value.replace(/[^0-9.,]/g,"");const m=v.search(/[.,]/);if(m>=0)v=v.slice(0,m+1)+v.slice(m+1).replace(/[.,]/g,"");if(v!==el.value)el.value=v;ein(el)}
const nb=v=>{const x=parseFloat(String(v||"").replace(",","."));return isFinite(x)?x:null};
const f1=x=>String(Math.round(x*10)/10).replace(".",",");
function alertRow(si,ri){
  const s=E.sections[si];if(!s||(s.form!=="montee"&&s.form!=="essai"))return;const r=s.rows[ri];if(!r)return;
  const id=E.sections.find(x=>x.form==="ident"),P=id&&nb(id.data.pnom);let c=nb(r.charge);if(c==null&&P&&nb(r.kw)!=null)c=nb(r.kw)/P*100;
  const cls=c==null?"":c>110?"w-crit":c>100?"w-esp":"";
  ["charge","kw"].forEach(k=>{const e=document.querySelector(`#edbody input[data-s="${si}"][data-r="${ri}"][data-k="${k}"]`);if(e){e.classList.remove("w-esp","w-crit");if(cls)e.classList.add(cls)}});
  const m=document.getElementById(`alm-${si}-${ri}`);if(m){m.className="alm"+(cls==="w-crit"?" crit":cls==="w-esp"?" esp":"");m.textContent=cls==="w-crit"?"⚠ Surcharge critique : charge supérieure à 110 %":cls==="w-esp"?"Régime secours (ESP) : charge entre 100 % et 110 %":""}
}
const alertAll=()=>E.sections.forEach((s,si)=>(s.rows||[]).forEach((r,ri)=>alertRow(si,ri)));
function autoCalc(si,ri,k){
  const s=E.sections[si];if(!s||(s.form!=="montee"&&s.form!=="essai"))return;
  const id=E.sections.find(x=>x.form==="ident"),P=id&&nb(id.data.pnom);if(!P)return;
  const r=s.rows[ri],set=(kk,val)=>{r[kk]=val;const e=document.querySelector(`#edbody input[data-s="${si}"][data-r="${ri}"][data-k="${kk}"]`);if(e)e.value=val};
  if(k==="charge"){r._m=0;const c=nb(r.charge);set("kw",c==null?"":f1(P*c/100))}
  else if(k==="kw"){r._m=1;const w=nb(r.kw);set("charge",w==null?"":f1(w/P*100))}
}
function isoRes(si,ri){const s=E.sections[si];if(!s||s.form!=="iso"||isoNew(E))return;const r=s.rows[ri],v=nb(r.val),v10=nb(r.val10);if(v!=null&&v10!=null&&v>0){r.ip=String(Math.round(v10/v*100)/100).replace(".",",");const ei=document.querySelector(`#edbody input[data-s="${si}"][data-r="${ri}"][data-k="ip"]`);if(ei)ei.value=r.ip}const m=String(r.seuil||"").match(/>\s*([0-9]+(?:[.,][0-9]+)?)/);if(v==null||!m)return;const ip=nb(r.ip);const rc=String(r.seuil||"").match(/recommandé\s*>\s*([0-9]+(?:[.,][0-9]+)?)/);r.res=(v<=nb(m[1])||(ip!=null&&ip<1))?"Non conforme":((rc&&v<nb(rc[1]))||(ip!=null&&ip<2&&v<=5000))?"À surveiller":"Conforme";const e=document.querySelector(`#edbody select[data-s="${si}"][data-r="${ri}"][data-k="res"]`);if(e)e.value=r.res}
/* Case « À finir » : la fiche va dans le dossier À finir de l'accueil (et nulle part ailleurs) jusqu'à ce que la case soit décochée */
const CAMSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z"/><circle cx="12" cy="13" r="3.8"/></svg>';
const PICSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M3.5 17.5l5.5-5 3.5 3 3.5-3.5 4.5 4.5"/></svg>';
const afHtml=()=>`<div class="afr"><label class="afc"><input type="checkbox"${E.afinir?" checked":""} onchange="afSet(this.checked)"> À finir</label>${E.afinir?`<button class="cam" aria-label="Mettre des photos de côté" onclick="rsAdd()">${CAMSVG}</button>${resOf(E).length?`<button class="cam" aria-label="Voir les photos à placer" onclick="rsOpen()">${PICSVG}<span>${resOf(E).length}</span></button>`:""}`:""}</div>`;
function afSet(v){const n=resOf(E).length;
  if(!v&&n)toast(`Il reste ${plural(n,"photo")} à placer : mets-les dans les étapes ou retire-les.`);/* la case reste cochée */
  else{delete E.afauto;delete E.afok;if(v)E.afinir=1;else{delete E.afinir;if(autoOf(E))E.afok=1}}
  saveDraft();edHtml()}
/* « Photos à placer » (Gio 23/12) : réserve de photos propre à une fiche « À finir ». E.res = [{fid: photo d'origine, telle que donnée par l'iPhone, rid: miniature, et si elle est entourée : shapes, lg, w}].
   « Ajouter une photo » propose d'abord ces photos ; une photo placée est allégée à la qualité choisie et quitte la réserve. */
function rsAdd(){PICK={res:1};const f=$("#file");f.accept="image/*";f.multiple=true;f.click()}
/* 2e petit logo, avec le nombre de photos (Gio 23/12) : voir les photos mises de côté, les agrandir, les entourer, les supprimer */
function rsOpen(){rsDraw();openOv("rsv")}
function rsDraw(){const R=resOf(E);if(!R.length)return closeOv("rsv");$("#rsvn").textContent="Photos à placer ("+R.length+")";
  $("#rsvb").innerHTML=R.map((x,k)=>`<div><img data-f="${esc(x.rid)}" alt="" onclick="rsZoom(${k})"><b onclick="rsDel(${k},this)">×</b><i onclick="annOpen('res',${k})">✎</i></div>`).join("");hydrate($("#rsvb"))}
/* photo en grand ; glisser le doigt à gauche ou à droite = photo suivante ou précédente (Gio 23/12) */
let ZG=null;
async function rsBig(x){const r=await DB.get("fichiers",x.fid).catch(()=>null);if(!r)return "";const b=(x.shapes||[]).length&&await rsDrawn(x,await shrink(r.blob))||r.blob;return URL.createObjectURL(b)}
const rsGet=(Z,k)=>Z.u[k]=Z.u[k]||rsBig(Z.L[k]);
async function rsZoom(k){const Z={L:resOf(E).slice(),u:{},k:0};if(!Z.L[k])return;zoom("");ZG=Z;$("#big").classList.add("gal");await rsShow(k)}
async function rsShow(k){const Z=ZG;if(!Z||!Z.L[k])return;Z.k=k;$("#bign").textContent=Z.L.length>1?(k+1)+" / "+Z.L.length:"";
  const u=await rsGet(Z,k);if(ZG!==Z||Z.k!==k)return;$("#bigimg").src=u;
  /* voisines préparées, les autres libérées : les originaux sont lourds */
  for(const n in Z.u)if(Math.abs(n-k)>1){Z.u[n].then(v=>v&&URL.revokeObjectURL(v));delete Z.u[n]}
  [k+1,k-1].forEach(n=>Z.L[n]&&rsGet(Z,n))}
function bigClose(){$("#big").style.display="none";$("#big").classList.remove("gal");$("#bign").textContent="";
  if(ZG){Object.values(ZG.u).forEach(p=>p.then(v=>v&&URL.revokeObjectURL(v)));ZG=null;$("#bigimg").removeAttribute("src")}}
(()=>{const el=$("#big"),im=$("#bigimg");let d=null,mv=false;
  const big=()=>window.visualViewport&&window.visualViewport.scale>1.02;/* photo agrandie à deux doigts : le doigt déplace la photo, sans changer */
  if(window.visualViewport)window.visualViewport.addEventListener("resize",()=>el.classList.toggle("zin",big()));
  el.addEventListener("pointerdown",e=>{mv=false;if(!e.isPrimary){d=null;im.style.transform="";return}if(ZG&&!big())d={x:e.clientX,y:e.clientY}});
  el.addEventListener("pointermove",e=>{if(!d||!e.isPrimary)return;const x=e.clientX-d.x;if(Math.abs(x)>10)mv=true;if(mv)im.style.transform=`translateX(${x}px)`});
  const end=e=>{if(!d||!e.isPrimary)return;const x=e.clientX-d.x;d=null;im.style.transform="";if(e.type==="pointerup"&&Math.abs(x)>50&&ZG)rsShow(ZG.k+(x<0?1:-1))};
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
  el.addEventListener("click",()=>{if(mv){mv=false;return}bigClose()})})();
/* dessins faits dans la réserve : positions notées pour une photo de largeur x.w, mises à l'échelle de la photo placée */
const rsScale=(S0,k)=>JSON.parse(JSON.stringify(S0||[]),(n,v)=>typeof v==="number"&&["x","y","x1","y1","x2","y2","r","rx","ry"].includes(n)?v*k:v);
async function rsDrawn(x,blob,q){const im=blob&&await createImageBitmap(blob).catch(()=>null);return im?annJpg(im,x,rsScale(x.shapes,im.width/(x.w||im.width)),q||.85):null}
let rsArm=null;
function rsDel(k,btn){const x=resOf(E)[k];if(!x)return;
  if(rsArm!==x){rsArm=x;btn.textContent="?";setTimeout(()=>{if(rsArm===x){rsArm=null;btn.textContent="×"}},3000);return}
  rsArm=null;E.res.splice(k,1);saveDraft();edHtml();rsDraw()}
async function rsFiles(files){let bad=0;const F=E;
  toast("Ajout de "+plural(files.length,"photo")+"…");
  try{for(const file of files){const mini=await imgJpg(file,400,.7);if(!mini){bad++;continue}
      const fid=uid(),rid=uid();await DB.put("fichiers",{id:fid,name:file.name||"photo.jpg",type:file.type||"image/jpeg",blob:file});
      await DB.put("fichiers",{id:rid,name:"miniature.jpg",type:"image/jpeg",blob:mini});(F.res=resOf(F)).push({fid,rid});F.afinir=1}
    toast(bad?badMsg(bad):"Photos mises de côté.")}
  catch(err){toast(phErr(err))}
  saveDraft();if(E===F)edHtml()}
/* Fenêtre « Ajouter une photo » : les photos à placer d'abord ; on les touche dans l'ordre voulu, puis on choisit la qualité */
let RSEL=[];
function rsQual(){RSEL=[];rsQualDraw()}
function rsPick(k){const x=resOf(E)[k],n=RSEL.indexOf(x);if(!x)return;if(n<0)RSEL.push(x);else RSEL.splice(n,1);rsQualDraw()}
function rsQualDraw(){const R=resOf(E),el=$("#qualr"),n=RSEL.length;
  $("#qualm").textContent=n?`${plural(n,"photo")} à placer ici : choisis la qualité.`:R.length?"Touche tes photos à placer. Ou choisis directement la qualité pour prendre une autre photo.":"Choisis la qualité de la photo.";
  el.innerHTML=R.length?`<div class="k">Photos à placer</div><div class="thumbs">${R.map((x,k)=>{const o=RSEL.indexOf(x);return `<div class="${o<0?"":"sel"}" onclick="rsPick(${k})"><img data-f="${esc(x.rid)}" alt="">${o<0?"":`<b>${o+1}</b>`}</div>`}).join("")}</div>`:"";
  hydrate(el)}
/* Fiche « À finir » : toute photo retirée d'une étape (ou étape supprimée) va dans les photos à placer, avec ses dessins : rien ne se perd (Gio 23/12).
   On la supprime pour de bon depuis la réserve. Une fois la fiche finie et enregistrée, une photo retirée est supprimée comme avant. */
async function rsBack(files){const F=E,L=files.filter(x=>x&&x.shapes&&(F.afinir||x.src));if(!L.length)return;F.afinir=1;
  const N=L.map(x=>{const n={fid:x.src?x.src.fid:x.fid,rid:x.rid};if(x.shapes.length){n.shapes=x.shapes;if(x.src)n.w=x.src.w;if(x.lg)n.lg=x.lg}return n});
  F.res=resOf(F).concat(N);toast(N.length>1?N.length+" photos remises dans les photos à placer.":"Photo remise dans les photos à placer.");
  await addRun(async()=>{for(const [k,n] of N.entries()){try{if(n.shapes&&!n.w)n.w=(await imgSize(await furl(n.fid))).w;if(!await DB.get("fichiers",n.fid))n.fid=L[k].fid;/* original absent : la photo placée le remplace */
      const r=await DB.get("fichiers",L[k].rid),m=r&&await imgJpg(r.blob,400,.7);if(m){const id=uid();await DB.put("fichiers",{id,name:"miniature.jpg",type:"image/jpeg",blob:m});n.rid=id}}catch(e){}}});
  saveDraft()}
/* photos choisies dans la réserve → étape ; chacune ne quitte la réserve qu'une fois bien enregistrée */
async function rsPlace(T,sel){const L=[];for(const x of sel){const r=await DB.get("fichiers",x.fid).catch(()=>null);if(r&&r.blob)L.push([r.blob,x])}
  if(L.length<sel.length)toast("Photo introuvable.");
  if(L.length)await addPhotos(T,L.map(l=>l[0]),L.map(l=>l[1]))}
function ein(el){const d=el.dataset,k=d.k;if(d.s==null){E[k]=el.value;if(k==="titre")edTitle()}else if(d.d!=null){E.sections[d.s].data[k]=el.value;if(k==="pnom")setTimeout(alertAll);if(k==="pnom"&&nb(el.value))E.sections.forEach((x,si)=>{if(x.form==="montee"||x.form==="essai")x.rows.forEach((r,ri)=>{if(r._m&&nb(r.kw)!=null)autoCalc(si,ri,"kw");else if(nb(r.charge)!=null)autoCalc(si,ri,"charge")})})}else if(d.r!=null){E.sections[d.s].rows[d.r][k]=el.value;if(k==="ut")E.sections[d.s].rows[d.r]._um=1;if(k==="charge"||k==="kw"){autoCalc(+d.s,+d.r,k);alertRow(+d.s,+d.r)}if(k==="val"||k==="val10"||k==="seuil")isoRes(+d.s,+d.r)}else if(d.j==null)E.sections[d.s][k]=el.value;else itemOf(d.s,d.j)[k]=el.value;if(E&&E.iso===2&&d.s!=null)isoMaj(d)}
const addSec=t=>{E.sections.push(newSection(t,TYPES[t]));closeOv("addsec");edHtml()};
const delSec=i=>{rsBack(E.sections.splice(i,1).flatMap(secFiles));edHtml()};
const mvSec=(i,d)=>{const a=E.sections,t=i+d;if(t<0||t>=a.length)return;[a[i],a[t]]=[a[t],a[i]];edHtml()};
/* Changer l'ordre des étapes (n = null) ou des sous-étapes d'une étape : l'élément entier bouge (texte, photos, dessins, liens),
   les numéros se refont tout seuls. L'étape déplacée reste à la même hauteur sur l'écran : on peut toucher la flèche plusieurs fois de suite. */
const mvBtns=(i,j,n,nb)=>nb<2?"":[[-1,"↑","Monter"],[1,"↓","Descendre"]].map(([d,c,l])=>{const t=(n==null?j:n)+d;return `<button class="mv" onclick="mvStep(${i},${j},${n},${d})" aria-label="${l} ${n==null?"l’étape":"la sous-étape"}"${t<0||t>=nb?" disabled":""}>${c}</button>`}).join("");
function mvStep(i,j,n,d){const it=E.sections[i].items,a=n==null?it:it[j].subs,k=n==null?j:n,t=k+d;if(t<0||t>=a.length)return;
  const el=x=>$(`#edbody [data-mv="${n==null?x:j+"."+x}"]`),y=el(k).getBoundingClientRect().top;
  [a[k],a[t]]=[a[t],a[k]];saveDraft();edHtml();
  const m=el(t);let b=m.parentElement;while(b&&!/auto|scroll/.test(getComputedStyle(b).overflowY))b=b.parentElement;
  (b||document.scrollingElement).scrollTop+=m.getBoundingClientRect().top-y;m.classList.add("mvd")}
const addItem=i=>{const s=E.sections[i];s.items.push(s.pap?papItem():{t:"",files:[]});edHtml()};
const delItem=(i,j)=>{rsBack(E.sections[i].items.splice(j,1).flatMap(it=>[it].concat(it.subs||[]).flatMap(u=>u.files||[])));edHtml()};
const delFile=(i,j,m)=>{rsBack((m==null?E.sections[i].files:itemOf(i,m).files).splice(j,1));edHtml()};
/* Taille d'une photo dans le PDF : p = petit (5 cm), n = normal (8 cm, par défaut), g = grand (12 cm), tg = très grand (toute la largeur) */
const PHSZ=[["p","Petit"],["n","Normal"],["g","Grand"],["tg","Très gd"]];
const szSel=(x,a)=>`<select class="szs" aria-label="Taille dans le PDF" onchange="phSz(${a},this.value)">${PHSZ.map(([v,l])=>`<option value="${v}"${(x.sz||"n")===v?" selected":""}>${l}</option>`).join("")}</select>`;
function phSz(i,j,m,v){const ph=getPh(i,j,m==null?undefined:m);if(!ph)return;if(v==="n")delete ph.sz;else ph.sz=v}
const getPh=(i,j,m)=>i==="res"?resOf(E)[j]:m==null?E.sections[i].files[j]:String(m)[0]==="r"?E.sections[i].rows[+String(m).slice(1)].files[j]:itemOf(i,m).files[j];
function pickFile(i,j){PICK={i,j};if(j!=null||E.sections[i].type!=="docs")return openOv("qual");const f=$("#file");f.accept="*/*";f.multiple=true;f.click()}
/* Qualité choisie à l'ajout d'une photo : normale (2000 px, JPEG 75 % : compromis netteté / poids, Gio 21/12) ou « haute qualité » (3000 px, JPEG 85 %, gardée dans la photo : q=85) */
function qualGo(q){PICK.q=q;closeOv("qual");if(RSEL.length){const s=RSEL,T=PICK;RSEL=[];return addRun(()=>rsPlace(T,s))}const f=$("#file");f.accept="image/*";f.multiple=true;f.click()}
const shrink=(file,q)=>imgJpg(file,q?3000:2000,q?q/100:.75);
const NOPLACE="Plus de place sur le téléphone : exporte puis supprime des fiches.";
const badMsg=n=>n+" photo"+(n>1?"s":"")+" illisible"+(n>1?"s":"")+" (format non reconnu) : non ajoutée"+(n>1?"s":"")+".";
const phErr=err=>err&&err.name==="QuotaExceededError"?NOPLACE:"Photo non ajoutée : "+((err&&err.name)||"erreur");
async function onFiles(e){const files=[...e.target.files];e.target.value="";/* remis à zéro tout de suite : la même photo peut être choisie à nouveau */
  if(!files.length)return;const T=PICK;return addRun(()=>T.res?rsFiles(files):addPhotos(T,files))}
/* Ajouts de photos l'un après l'autre ; « Enregistrer » et la flèche retour attendent la fin (ADDN > 0) : sinon une photo encore en préparation serait perdue */
let ADDP=Promise.resolve(),ADDN=0,ADDG=0;
function addRun(fn){const g=ADDG;ADDN++;const p=ADDP.then(fn);ADDP=p.catch(()=>{}).then(()=>{if(g===ADDG)ADDN--});return p}
/* 20 s au plus : une photo bloquée n'empêche jamais d'enregistrer le texte */
function addEnd(ms=20000){let t;return Promise.race([ADDP,new Promise(ok=>{t=setTimeout(()=>{ADDG++;ADDN=0;ADDP=Promise.resolve();ok()},ms)})]).finally(()=>clearTimeout(t))}
/* from : photos de la réserve d'où viennent les fichiers (même ordre) */
async function addPhotos(T,files,from){
  const F=E,sec=E.sections[T.i],row=T.r!=null?sec.rows[T.r]:null,it=T.j!=null?itemOf(T.i,T.j):null;if(row&&!row.files)row.files=[];const list=row?row.files:it?it.files:sec.files,ph=!!row||!!it||sec.type!=="docs";
  let bad=0;
  try{for(const [n,file] of files.entries()){
    const id=uid(),blob=ph?await shrink(file,T.q):file;if(!blob){bad++;continue}
    await DB.put("fichiers",{id,name:ph?"photo.jpg":file.name,type:blob.type||file.type,blob});
    const nf=ph?{fid:id,rid:id,shapes:[],...(T.q?{q:T.q}:{})}:{fid:id,rid:id,name:file.name,size:file.size};
    const x=from&&from[n],d=x&&await imgSize(await furl(id));if(x)nf.src={fid:x.fid,w:d.w};
    if(x&&(x.shapes||[]).length){/* entourée dans la réserve : les dessins suivent */
      const b=await rsDrawn(x,blob,T.q?T.q/100:.75);
      if(b){nf.rid=uid();await DB.put("fichiers",{id:nf.rid,name:"photo-annotee.jpg",type:"image/jpeg",blob:b})}
      nf.shapes=rsScale(x.shapes,d.w/(x.w||d.w));if(x.lg)nf.lg=x.lg}
    if(T.c!=null&&list[T.c]){list[T.c].pl="c";nf.pl="c";list.splice(++T.c,0,nf)}/* « + » : à la suite, côte à côte */else list.push(nf);
    if(from)F.res=resOf(F).filter(y=>y!==x);
  }if(bad)toast(badMsg(bad));else if(from&&!F.res.length)toast("Toutes les photos sont placées.")}
  catch(err){toast(phErr(err))}
  saveDraft();edHtml();if(row&&IP)isoProcRender();
}
async function edSave(){
  if(ADDN){toast("Un instant : photos en cours d’ajout…");await addEnd();if(!edOn)return}
  await refFlush();isoFlush();
  E.titre=E.titre.trim()||NOTI;const auto0=E.afauto;afAuto(E);
  if(!E.afinir)srcPh(E).forEach(x=>delete x.src);/* fiche finie : les originaux ne servent plus */
  /* rien de changé (fiche juste ouverte puis enregistrée) : pas de demande d'export */
  const old=await DB.get("fiches",E.id).catch(()=>null),sig=f=>{if(!f)return "";const{updatedAt,createdAt,afauto,...r}=f;if(afauto)delete r.afinir;return JSON.stringify(r)},chg=sig(old)!==sig(E);
  /* modifiée entre-temps dans un autre onglet : l'autre version est gardée à côté, rien n'est écrasé */
  const two=chg&&old&&(old.updatedAt||0)>(E.updatedAt||0);if(two)try{await DB.put("fiches",{...old,id:uid(),titre:old.titre+" (autre version)"})}catch(e){toast("Échec de l’enregistrement : "+((e&&e.name)||"erreur"));return}
  if(chg||!old){E.updatedAt=Date.now()}E.createdAt=E.createdAt||E.updatedAt||Date.now();
  try{await DB.put("fiches",E);await dropDraft();await load();if(chg)await setDirty(true);closeOv("ed");
    /* photos supprimées de la réserve, ou fiche finie : les originaux, lourds, sont effacés tout de suite */
    if(old&&fixFiche(old)){const ids=f=>resIds(f).concat(srcIds(f)),keep=usedIds(S.fiches);for(const id of ids(old))if(!keep.has(id))await DB.del("fichiers",id).catch(()=>{})}
    S.cur=E.id;toast(two?"Fiche enregistrée. Elle avait aussi été modifiée dans un autre onglet : cette version est gardée sous « (autre version) ».":E.afauto?"Fiche enregistrée dans « À finir » : il manque "+afManque(E).join(" et ")+".":auto0&&!E.afinir?"Fiche enregistrée et rangée. Elle n’est plus dans « À finir ».":"Fiche enregistrée.");
    /* Fiche terminée : on montre directement le PDF (boutons « Voir la fiche » et « Modifier » en haut) */
    await openFiche(E.id,$("#pv").classList.contains("on"))}
  catch(err){toast("Échec de l’enregistrement : "+((err&&err.name)||"erreur"))}
}

/* ---------- 7. PHOTOS ANNOTÉES : « Entourer » (rond, carré, trait = flèche) ; les anciens dessins (flèche, cercle, numéro, légende) restent affichés ---------- */
let A=null;
/* traits fins (Gio 21/12 : « beaucoup plus fins ») ; LW : épaisseur imposée (PDF) */
function drawShapes(ctx,shapes,w,nl,LW){
  const lw=LW||Math.max(1.5,w/450),fs=Math.round(w/22);ctx.lineCap="round";ctx.lineJoin="round";
  for(const s of shapes){if(s.c&&!nl){if(s.t==="a"){ctx.font="bold "+fs+"px -apple-system,sans-serif";const tw=ctx.measureText(s.c).width,x=Math.max(4,Math.min(s.x1-tw/2,ctx.canvas.width-tw-4)),y=s.y1<fs*1.5?s.y1+fs*1.1:s.y1-fs*.4;ctx.lineWidth=fs/5;ctx.strokeStyle="#fff";ctx.strokeText(s.c,x,y);ctx.fillStyle="#ef4444";ctx.fillText(s.c,x,y)}else cmt(ctx,s,w,lw,fs)}
    ctx.strokeStyle=ctx.fillStyle=s.col||"#ef4444";ctx.lineWidth=lw;
    if(s.t==="a"){
      ctx.beginPath();ctx.moveTo(s.x1,s.y1);ctx.lineTo(s.x2,s.y2);ctx.stroke();
      const g=Math.atan2(s.y2-s.y1,s.x2-s.x1),h=Math.max(lw*4,w/70);
      ctx.beginPath();ctx.moveTo(s.x2,s.y2);ctx.lineTo(s.x2-h*Math.cos(g-.45),s.y2-h*Math.sin(g-.45));ctx.lineTo(s.x2-h*Math.cos(g+.45),s.y2-h*Math.sin(g+.45));ctx.closePath();ctx.fill();
    }else if(s.t==="c"){ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.stroke()}
    else if(s.t==="e"){ctx.beginPath();ctx.ellipse(s.x,s.y,s.rx,s.ry,0,0,2*Math.PI);ctx.stroke()}
    else if(s.t==="r"){ctx.strokeRect(s.x-s.rx,s.y-s.ry,2*s.rx,2*s.ry)}
    else if(s.t==="f"&&s.pts.length>1){ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(s.pts[0].x,s.pts[0].y);s.pts.forEach(q=>ctx.lineTo(q.x,q.y));ctx.stroke();ctx.globalAlpha=1}
    else if(s.t==="n"){
      const f2=fs*(s.z||1),r=f2*.8;ctx.beginPath();ctx.arc(s.x,s.y,r,0,7);ctx.fill();
      ctx.fillStyle="#fff";ctx.font="bold "+f2+"px -apple-system,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(s.n,s.x,s.y+1);ctx.textAlign="start";
    }else if(s.t==="t"&&s.s){
      ctx.font="bold "+fs+"px -apple-system,sans-serif";ctx.textBaseline="alphabetic";
      const w2=ctx.measureText(s.s).width,x=Math.max(4,Math.min(s.x,ctx.canvas.width-w2-4)),y=Math.max(fs+4,s.y);
      ctx.lineWidth=fs/5;ctx.strokeStyle="#fff";ctx.strokeText(s.s,x,y);ctx.fillStyle="#ef4444";ctx.fillText(s.s,x,y);
    }
  }
}
/* Commentaire d'une zone entourée : flèche qui part du bord de la photo (côté le plus proche) et touche la zone, texte au bout */
function cmt(ctx,s,w,lw,fs){const H=ctx.canvas.height*(w/ctx.canvas.width)||ctx.canvas.height,R=s.t==="c"?s.r:s.rx,right=s.x<w/2,ax=right?s.x+R:s.x-R,ay=s.y;
  ctx.font="bold "+fs+"px -apple-system,sans-serif";const tw=Math.min(ctx.measureText(s.c).width,w*.45),ex=right?w-tw-fs*.6:tw+fs*.6,ty=Math.max(fs*1.2,Math.min(ay,H-fs*.4));
  ctx.strokeStyle=ctx.fillStyle="#ef4444";ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(ex,ty);ctx.lineTo(ax,ay);ctx.stroke();
  const g=Math.atan2(ay-ty,ax-ex),h=lw*4;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax-h*Math.cos(g-.45),ay-h*Math.sin(g-.45));ctx.lineTo(ax-h*Math.cos(g+.45),ay-h*Math.sin(g+.45));ctx.closePath();ctx.fill();
  const tx=right?w-tw-fs*.3:fs*.3;ctx.textBaseline="middle";ctx.lineWidth=fs/5;ctx.strokeStyle="#fff";ctx.strokeText(s.c,tx,ty,w*.45);ctx.fillStyle="#ef4444";ctx.fillText(s.c,tx,ty,w*.45);ctx.textBaseline="alphabetic"}
/* Photo d'une fiche simple, dessinée comme dans le PDF : numéros (une couleur chacun) ou noms à côté des zones, flèches regroupées.
   Sert au PDF (prep) et à l'écran « Annoter » pour que les deux se ressemblent (Gio 22/12). mm = millimètres par pixel de la photo dans le PDF. Renvoie les numéros posés. */
const NUMCOL=["#D24441","#3673D9","#4C9C4F","#DC8A1D","#8754A7","#1F9191","#C6416F","#826751"]/* 8 couleurs entre vives et douces (Gio 21/12) ; le 9 reprend la couleur du 1, etc. */,ncol=n=>NUMCOL[(Math.max(1,+n)-1)%NUMCOL.length],nrgb=n=>{const h=ncol(n);return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
function annPaint(ctx,x,W0,H0,mm){let nums=[];
  let sh=(x.shapes||[]).map(q=>["seul","num"].includes(annMode(x))&&["r","e","c","a"].includes(q.t)&&!q.c?Object.assign({},q,{c:" "}):q);
  const NM=[];
        /* chaque zone entourée a son numéro (légende en bas de la photo) ou son nom écrit à côté (choix de Gio 21/12 : « Nom » s'il n'y a qu'une chose, « Numéros » s'il y en a plusieurs, ou au choix).
           Le numéro ou le nom se met à côté de la zone (droite, dessous, gauche ou dessus, là où il y a la place), relié par une petite flèche : il ne cache pas la zone */
                {/* photo imprimée petite (en hauteur, côte à côte) : ronds plus petits, dans la même proportion que sur une photo large ; jamais moins de 1,4 mm (lisible) (Gio 22/12) */
          const fn=Math.max(1.75/mm,Math.min(2.75/mm,.04*Math.sqrt(W0*H0))),fs=fn,r=fn*.8,cl=(v,a,b)=>Math.max(a,Math.min(v,b)),n0=Math.max(+x.n0||0,...sh.filter(q=>q.t==="n").map(q=>+q.n||0))/* n0 : photos côte à côte, les numéros continuent après ceux des photos d'avant */,P=[],nom=annMode(x)==="nom",lf=3.9/mm*fn/(2.75/mm);/* numéros et noms à la taille de l'écriture normale (11), quelle que soit la photo (Gio 21/12) */
          ctx.font="bold "+lf+"px -apple-system,sans-serif";NM.lf=lf;
          /* les numéros ne se chevauchent pas, et ne se posent pas sur une autre zone entourée (Gio 21/12) */
          const ZB=sh.filter(q=>["r","e","c"].includes(q.t)).map(q=>{const X=q.t==="c"?q.r:q.rx||0,Y=q.t==="c"?q.r:q.ry||0;return {q,b:[q.x-X,q.y-Y,q.x+X,q.y+Y]}}),
            inb=(x,y)=>x>r+2&&x<W0-r-2&&y>r+2&&y<H0-r-2,noN=(x,y)=>P.every(p=>Math.hypot(p.x-x,p.y-y)>r*2.4),
            noZ=(x,y,me)=>ZB.every(z=>z.q===me||!(x+r>z.b[0]&&x-r<z.b[2]&&y+r>z.b[1]&&y-r<z.b[3])),
            pick=(L,me)=>L.find(c=>inb(c[0],c[1])&&noN(c[0],c[1])&&noZ(c[0],c[1],me))||L.find(c=>inb(c[0],c[1])&&noN(c[0],c[1]))||L.find(c=>inb(c[0],c[1]));
          /* plusieurs flèches qui partent du même point = un seul numéro (Gio 22/12) */
          /* … dans les deux sens : des flèches dont les pointes se rejoignent sont retournées (pointes vers les choses montrées, départ commun = le numéro) */
          {const tol=Math.max(W0,H0)/18,A0=sh.filter(q=>q.t==="a"),HG=new Map();
            A0.forEach((q,k)=>{if(String(q.c||"").trim())return;/* une flèche avec son propre nom garde son numéro */const l=A0.slice(0,k).find(o=>(!HG.has(o)||HG.get(o)===o)&&Math.hypot(o.x2-q.x2,o.y2-q.y2)<tol);if(l){HG.set(q,l);if(!HG.has(l))HG.set(l,l)}});
            if(HG.size){const P0=new Map();HG.forEach(l=>{if(!P0.has(l))P0.set(l,{x:l.x2,y:l.y2})});
              sh=sh.map(q=>{if(!HG.has(q))return q;const c=P0.get(HG.get(q));return Object.assign({},q,{x1:c.x,y1:c.y,x2:q.x1,y2:q.y1})})}}
          const FOL=new Map(),AR=sh.filter(q=>q.t==="a");AR.forEach((q,k)=>{if(String(q.c||"").trim())return;const l=AR.slice(0,k).find(o=>!FOL.has(o)&&Math.hypot(o.x1-q.x1,o.y1-q.y1)<Math.max(W0,H0)/25);if(l)FOL.set(q,l)});
          sh.forEach(q=>{if(q.t==="t"&&q.s){if(!nom)P.push({x:q.x+r,y:q.y-fs*.35,s:q.s})}
            else if(q.t==="a"&&FOL.has(q)){/* flèche qui part du même point qu'une autre : même numéro, même couleur */}
            else if(q.t==="a"&&q.c){/* flèche avec un nom : numéro ou nom au départ de la flèche */const an=Math.atan2(q.y1-q.y2,q.x1-q.x2);
              if(nom){const tw=ctx.measureText(q.c).width,X=Math.cos(an)>=0?q.x1+fs*.4:Math.cos(an)<-.3?q.x1-fs*.4-tw:q.x1-tw/2,Y=Math.sin(an)>.3?q.y1+lf:Math.sin(an)<-.3?q.y1-lf*.3:q.y1+lf*.35;NM.push({s:q.c,x:cl(X,2,Math.max(2,W0-2-tw)),y:cl(Y,lf,H0-4)})}
              else{const L=[1.2,2.6,4,5.5,7].flatMap(k=>[0,.5,-.5,1,-1].map(da=>[q.x1+Math.cos(an+da)*r*k,q.y1+Math.sin(an+da)*r*k])),o=pick(L,q)||L[0];P.push({x:o[0],y:o[1],s:q.c,q})}}
            else if(q.c){
            const RX=q.t==="c"?q.r:q.rx||0,RY=q.t==="c"?q.r:q.ry||0,tw=nom?ctx.measureText(q.c).width:0,D=nom?fs*1.6:r*4,g=fs*.3,
              C=[[q.x+RX+D,q.y,q.x+RX,q.y,"r"],[q.x,q.y+RY+D,q.x,q.y+RY,"b"],[q.x-RX-D,q.y,q.x-RX,q.y,"l"],[q.x,q.y-RY-D,q.x,q.y-RY,"t"]],
              box=([x,y,,,s])=>!nom?[x-r,y-r,x+r,y+r]:s==="r"?[x+g,y-lf*.6,x+g+tw,y+lf*.6]:s==="l"?[x-g-tw,y-lf*.6,x-g,y+lf*.6]:s==="b"?[x-tw/2,y+g,x+tw/2,y+g+lf*1.1]:[x-tw/2,y-g-lf*1.1,x+tw/2,y-g],
              o=!nom&&q.np?annNp(q,RX,RY):nom?C.find(c=>{const b=box(c);return b[0]>2&&b[2]<W0-2&&b[1]>2&&b[3]<H0-2}):
                pick([1,1.6,2.3].flatMap(k=>{const d=D*k,e=d*.72;return [[q.x+RX+d,q.y,q.x+RX,q.y],[q.x,q.y+RY+d,q.x,q.y+RY],[q.x-RX-d,q.y,q.x-RX,q.y],[q.x,q.y-RY-d,q.x,q.y-RY],
                  [q.x+RX*.7+e,q.y-RY*.7-e,q.x+RX*.7,q.y-RY*.7],[q.x+RX*.7+e,q.y+RY*.7+e,q.x+RX*.7,q.y+RY*.7],[q.x-RX*.7-e,q.y+RY*.7+e,q.x-RX*.7,q.y+RY*.7],[q.x-RX*.7-e,q.y-RY*.7-e,q.x-RX*.7,q.y-RY*.7]]}),q);
            if(!o){if(nom){const b=box(C[1]),dx=cl(b[0],2,Math.max(2,W0-2-tw))-b[0];NM.push({s:q.c,x:b[0]+dx,y:cl(b[3]-lf*.25,lf,H0-4)})}else P.push({x:q.x+RX-r*1.5,y:q.y-RY+r*1.5,s:q.c,q})/* pas de place autour : dans le coin de la zone */;return}
            const an=Math.atan2(o[3]-o[1],o[2]-o[0]),k=nom?0:r*1.1,A={t:"a",x1:o[0]+Math.cos(an)*k,y1:o[1]+Math.sin(an)*k,x2:o[2],y2:o[3]};
            if(nom){const b=box(o);NM.push({s:q.c,x:b[0],y:b[3]-lf*.25,a:A})}else P.push({x:o[0],y:o[1],s:q.c,a:A,q})}});
          const COL=new Map(),oo=p=>p.q&&p.q.o!=null?p.q.o:1e9;P.sort((p,q)=>oo(p)-oo(q)||p.y-q.y||p.x-q.x)/* numéros dans l'ordre où Gio les a tracés (o) ; anciens dessins sans ordre : de haut en bas */.forEach((p,k)=>{p.n=n0+k+1;p.col=ncol(p.n);if(p.q)COL.set(p.q,p.col);if(p.a)p.a.col=p.col;p.x=cl(p.x,r+2,W0-r-2);p.y=cl(p.y,r+2,H0-r-2)});FOL.forEach((l,f)=>{if(COL.has(l))COL.set(f,COL.get(l))});
          sh=sh.filter(q=>!(q.t==="t"&&q.s&&!nom)).map(q=>{if(!q.c&&!COL.has(q))return q;const o=Object.assign({},q);delete o.c;if(COL.has(q))o.col=COL.get(q);return o}).concat(P.concat(NM).filter(p=>p.a).map(p=>p.a),P.map(p=>({t:"n",x:p.x,y:p.y,n:p.n,col:p.col,z:fn/Math.round(W0/22)})));nums=P}
        drawShapes(ctx,sh,W0,false,.35/mm*Math.max(.7,Math.min(1,.04*Math.sqrt(W0*H0)*mm/2.75)))/* traits plus fins aussi sur une photo imprimée petite */;
        ctx.font="bold "+(NM.lf||0)+"px -apple-system,sans-serif";ctx.textBaseline="alphabetic";NM.forEach(t=>{ctx.lineWidth=NM.lf/5;ctx.strokeStyle="#fff";ctx.strokeText(t.s,t.x,t.y);ctx.fillStyle="#ef4444";ctx.fillText(t.s,t.x,t.y)});
  return nums}
/* « Entourer » : le tracé à main levée devient un rond ou un rectangle propre, selon sa forme */
function tidy(P){if(P.length<5)return null;const X=P.map(q=>q.x),Y=P.map(q=>q.y),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2||1,ry=(y1-y0)/2||1;let eE=0,eR=0;
  P.forEach(q=>{const u=(q.x-cx)/rx,v=(q.y-cy)/ry;eE+=Math.abs(Math.hypot(u,v)-1);eR+=Math.abs(Math.max(Math.abs(u),Math.abs(v))-1)});
  const pad=Math.max(rx,ry)*.04;return {t:eR<eE?"r":"e",x:cx,y:cy,rx:rx+pad,ry:ry+pad}}
/* fiche simple : la photo se dessine comme dans le PDF (couleurs, numéros, noms à côté) ; mm par pixel selon la place de la photo (à droite 8 × 6 cm, ou en grand) */
const annMM=(ph,W,H)=>ph.pl==="g"?Math.min(PTW/W,120/H):ph.pl==="c"?Math.min(PRW/W,60/H):Math.min(PCW/W,60/H);
function annPaintPh(ctx,ph,shapes,W,H){const mm=annMM(ph,W,H),N=annPaint(ctx,{shapes:shapes.map((q,i)=>Object.assign({},q,{_i:i})),lg:ph.lg,pl:ph.pl,n0:A?A.n0:0},W,H,mm);
  if(A)A.N=N.filter(p=>p.q).map(p=>({x:p.x,y:p.y,r:2.75*.8/mm,i:p.q._i,col:p.col}))/* numéros posés : les toucher ouvre leur légende (Gio 22/12) */}
/* toucher un numéro de la photo : écrire ou changer sa légende */
function annNumHit(p){if(!A||!A.N)return null;const cv=$("#cv"),tol=Math.max(cv.width/30,...A.N.map(n=>n.r*1.6));let b=null,bd=1e18;A.N.forEach(n=>{const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<tol&&d<bd){bd=d;b=n}});return b}
function annNumAt(p){const b=annNumHit(p);return b?A.shapes[b.i]:null}
/* numéro déplacé à la main (np) : sa petite flèche part vers le bord de la zone, du côté du numéro */
function annNp(q,RX,RY){const dx=q.np.x-q.x,dy=q.np.y-q.y,t=q.t==="r"?1/Math.max(Math.abs(dx)/RX||0,Math.abs(dy)/RY||0,1e-9):1/Math.sqrt((dx/RX)**2+(dy/RY)**2||1e-18);
  return [q.np.x,q.np.y,q.x+dx*Math.min(1,t),q.y+dy*Math.min(1,t)]}
function annAsk(z){if(A.i==="scan")return;/* page scannée : seulement encadrer */A.pend=z;$("#ct").value=String(z.c||"").trim();$("#cm").style.display="flex";$("#ct").focus()}
/* un numéro déjà posé ne change plus quand Gio en ajoute un (22/12) : à l'ouverture, les dessins sans ordre gardent leur numéro actuel (de haut en bas), puis chaque nouveau tracé prend le suivant */
function annFreeze(){if(!A||!(E&&E.simple)||A.shapes.every(q=>q.o!=null))return;const W=A.im.width,H=A.im.height,c=document.createElement("canvas");c.width=c.height=1;
  const T=A.shapes.map((q,i)=>Object.assign({},q,{_i:i,o:q.o}));const N=annPaint(c.getContext("2d"),{shapes:T,lg:A.lg},W,H,annMM(getPh(A.i,A.j,A.m),W,H));
  let k=Math.max(0,...A.shapes.map(q=>q.o||0));N.forEach(p=>{const q=p.q&&A.shapes[p.q._i];if(q&&q.o==null)q.o=++k})}
function annDraw(){const cv=$("#cv"),ctx=cv.getContext("2d");A.N=null;{let k=Math.max(0,...A.shapes.map(q=>q.o||0));A.shapes.forEach(q=>{if(q.o==null&&["r","e","c","a"].includes(q.t))q.o=++k})}ctx.drawImage(A.im,0,0,cv.width,cv.height);
  if(A.i!=="scan"&&E&&E.simple){const ph={lg:A.lg,pl:getPh(A.i,A.j,A.m).pl};annPaintPh(ctx,ph,A.shapes,cv.width,cv.height);if(A.cur)drawShapes(ctx,[A.cur],cv.width,false,.35/annMM(ph,cv.width,cv.height))}
  else drawShapes(ctx,A.shapes.concat(A.cur?[A.cur]:[]),cv.width,false,A.lw);
  /* le tour de la case prend la couleur du numéro touché (Gio 24/12) */
  const n=A.pend&&(A.N||[]).find(q=>A.shapes[q.i]===A.pend);$("#ct").style.setProperty("--nc",n?n.col:"var(--acc)");annLgShow()}
/* Annoter : un seul outil, « Entourer » (Gio 21/12 : Flèche, Cercle, Numéro, Légende retirés ; les anciens dessins restent).
   Dans le PDF, chaque zone a son nom à côté, ou un numéro avec la légende en bas : au choix ; sinon « Nom » s'il n'y a qu'une chose, « Numéros » s'il y en a plusieurs */
const annMode=p=>p.lg||((p.shapes||[]).filter(q=>q.c||(q.t==="t"&&q.s)).length>1?"num":"nom");
/* bouton « Entourer » : tant qu'il n'est pas allumé, le doigt fait défiler sans dessiner ; zoom en pinçant à deux doigts, 1× à 4× (Gio 21/12 ; boutons − / + et texte d'aide retirés le 22/12) */
function annDrawOn(v){if(!A)return;A.draw=!!v;$("#cv").classList.toggle("draw",A.draw);$("#anon").classList.toggle("on",A.draw)}
/* zoom vers z (1 à 4) en gardant fixe le point (px,py) de la fenêtre photo */
function annZoomTo(z,px,py){if(!A)return;const w=$("#cvw"),z0=A.z||1;z=Math.max(1,Math.min(4,z));if(Math.abs(z-z0)<.01)return;
  const cx=(w.scrollLeft+px)/z0,cy=(w.scrollTop+py)/z0;A.z=z;$("#cv").style.width=z*100+"%";
  w.scrollLeft=cx*z-px;w.scrollTop=cy*z-py}
/* pincer avec deux doigts pour zoomer (Gio 21/12) ; un 2e doigt annule le trait commencé */
(()=>{const w=$("#cvw");let P=null;const d=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  w.addEventListener("touchstart",e=>{if(!A||e.touches.length!==2)return;e.preventDefault();A.cur=null;if(A.drag){const D=A.drag;A.drag=null;if(D.G)D.G.forEach(g=>{g.o["x"+g.k]=g.x;g.o["y"+g.k]=g.y});else if(D.np)D.q.np=D.np;else delete D.q.np}/* 2e doigt : le numéro reprend sa place */annDraw();const r=w.getBoundingClientRect();P={d:d(e.touches),z:A.z||1,r}},{passive:false});
  w.addEventListener("touchmove",e=>{if(!P||e.touches.length!==2)return;e.preventDefault();const t=e.touches;annZoomTo(P.z*d(t)/P.d,(t[0].clientX+t[1].clientX)/2-P.r.left,(t[0].clientY+t[1].clientY)/2-P.r.top)},{passive:false});
  w.addEventListener("touchend",e=>{if(e.touches.length<2)P=null});
  ["gesturestart","gesturechange"].forEach(k=>w.addEventListener(k,e=>e.preventDefault()))/* Safari : pas de zoom de toute la page */})();
function annLg(v){if(!A)return;A.lg=v;annDraw()}
function annLgShow(){if(!A)return;const v=annMode({lg:A.lg,shapes:A.shapes});document.querySelectorAll("#anlg button").forEach(b=>b.classList.toggle("on",b.dataset.v===v)/* « Nom à côté » retiré (Gio 22/12) : les anciennes photos le gardent tant qu'on ne change pas */)}
/* photo avec ses dessins, en JPEG */
async function annJpg(im,ph,shapes,q){const c=document.createElement("canvas");c.width=im.width;c.height=im.height;const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0);if(E&&E.simple)annPaintPh(ctx,ph,shapes,c.width,c.height);else drawShapes(ctx,shapes,c.width);
  return new Promise(ok=>c.toBlob(b=>{cvFree(c);ok(b)},"image/jpeg",q))}
/* combien de numéros ont les photos côte à côte placées avant celle-ci (dans l'éditeur, comme dans le PDF) */
async function annN0(i,j,m){if(i==="res"||!(E&&E.simple))return 0;let n0=0;if(getPh(i,j,m).pl!=="c")return 0;const L=[];for(let k=0;k<j;k++){const p=getPh(i,k,m);if(p.pl==="c"&&(p.shapes||[]).length)L.push(p)}
  for(const p of L){if(annMode(p)==="nom")continue;const r=await DB.get("fichiers",p.fid).catch(()=>null);if(!r)continue;const b=await createImageBitmap(r.blob).catch(()=>null);if(!b)continue;
    const c=document.createElement("canvas");c.width=c.height=1;n0+=annPaint(c.getContext("2d"),{shapes:p.shapes||[],lg:p.lg,pl:p.pl},b.width,b.height,annMM(p,b.width,b.height)).length}
  return n0}
async function annOpen(i,j,m){
  const ph=getPh(i,j,m),r=await DB.get("fichiers",ph.fid);if(!r)return;const n0=await annN0(i,j,m),src=i==="res"?await shrink(r.blob):r.blob/* original de l'iPhone : trop grand pour dessiner dessus */;if(!src)return;
  const u=URL.createObjectURL(src),im=new Image();
  im.onload=()=>{const cv=$("#cv");cv.width=im.width;cv.height=im.height;A={i,j,m,im,n0,shapes:rsScale(ph.shapes,i==="res"?im.width/(ph.w||im.width):1)/* copie : « Ignorer » n'enregistre rien, même un numéro déplacé */,cur:null,pend:null,lg:ph.lg||((ph.shapes||[]).length?undefined:"num")};/* nouvelle photo : « Numéros + légende » */URL.revokeObjectURL(u);$("#cm").style.display="none";$("#cv").style.width="100%";$("#annt").textContent="Annoter la photo";$("#anlg").style.display=E&&E.simple?"":"none";/* choix utile seulement dans les fiches simples */annDrawOn(false);annFreeze();annDraw();openOv("ann")};
  im.src=u;
}
function annOk(){if(!A)return;if(A.pend){const v=$("#ct").value.trim();if(v)A.pend.c=v;else delete A.pend.c;A.pend=null}$("#cm").style.display="none";annDraw()}
function annUndo(){if(!A)return;A.shapes.pop();A.pend=null;$("#cm").style.display="none";annDraw()}
async function annClose(save){
  if(A&&A.i==="scan")return scMarkOk(save);
  if(A&&A.busy)return;if(A&&save){
    A.busy=true;/* double toucher sur « Terminer » */
    annOk();const ph=getPh(A.i,A.j,A.m);
    try{if(A.i==="res"||A.shapes.length){
      let blob=await annJpg(A.im,{lg:A.lg,pl:ph.pl},A.shapes,ph.q?ph.q/100:.75);const id=uid();if(blob&&A.i==="res"){blob=await imgJpg(blob,400,.7);ph.w=A.im.width}/* réserve : seule la miniature change, l'original reste intact */if(!blob)throw new Error();
      await DB.put("fichiers",{id,name:"photo-annotee.jpg",type:"image/jpeg",blob});ph.rid=id;
    }else ph.rid=ph.fid;}
    catch(err){A.busy=false;toast(err&&err.name==="QuotaExceededError"?NOPLACE:"Dessin non enregistré : "+((err&&err.name)||"erreur"));return}
    ph.shapes=A.shapes;if(A.lg&&A.shapes.length)ph.lg=A.lg;else if(!A.shapes.length)delete ph.lg;
  }
  const rs=A&&A.i==="res";A=null;closeOv("ann");edHtml();if(rs)rsDraw();if(IP&&$("#isoproc").classList.contains("on"))isoProcRender();
}
(()=>{const cv=$("#cv");
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  /* « Entourer » éteint : faire glisser un numéro le déplace (sa flèche suit) ; un simple toucher ouvre sa légende (Gio 22/12) */
  cv.addEventListener("touchstart",e=>{if(!A||A.draw||e.touches.length!==1)return;if(annNumAt(pt(e.touches[0])))e.preventDefault()},{passive:false});
  cv.addEventListener("pointerdown",e=>{
    if(A&&!A.draw&&e.isPrimary){const p=pt(e),n=annNumHit(p);if(!n)return;e.preventDefault();annOk();cv.setPointerCapture(e.pointerId);const q=A.shapes[n.i];
      A.drag={p,n,q,np:q.np,mv:false,G:q.t!=="a"?null:(()=>{const e1=Math.hypot(q.x1-n.x,q.y1-n.y)<=Math.hypot(q.x2-n.x,q.y2-n.y)?1:2,X=q["x"+e1],Y=q["y"+e1],tol=Math.max(cv.width,cv.height)/18;
        return A.shapes.filter(o=>o.t==="a").flatMap(o=>[1,2].filter(k=>Math.hypot(o["x"+k]-X,o["y"+k]-Y)<tol).slice(0,1).map(k=>({o,k,x:o["x"+k],y:o["y"+k]})))})()};return}
    if(!A||!A.draw||!e.isPrimary)return;e.preventDefault();annOk();const p=pt(e);cv.setPointerCapture(e.pointerId);
    A.cur={t:"f",pts:[p]};
  });
  cv.addEventListener("pointermove",e=>{if(A&&A.drag){e.preventDefault();const D=A.drag,p=pt(e),dx=p.x-D.p.x,dy=p.y-D.p.y;if(!D.mv&&Math.hypot(dx,dy)<cv.width/60)return;D.mv=true;
      if(D.G)D.G.forEach(g=>{g.o["x"+g.k]=g.x+dx;g.o["y"+g.k]=g.y+dy});else D.q.np={x:D.n.x+dx,y:D.n.y+dy};annDraw();return}
    if(!A||!A.cur)return;e.preventDefault();const p=pt(e);
    A.cur.pts.push(p);annDraw()});
  const end=()=>{if(A&&A.drag){const D=A.drag;A.drag=null;if(!D.mv)annAsk(D.q);annDraw();return}if(!A||!A.cur)return;const s=A.cur;A.cur=null;
    const ask=annAsk;
    const P0=s.pts,ln=P0.reduce((a,q,k)=>k?a+Math.hypot(q.x-P0[k-1].x,q.y-P0[k-1].y):0,0);if(ln<cv.width/40){const z=annNumAt(P0[0]);if(z){annAsk(z);annDraw()}return}/* simple toucher : numéro → légende */
    /* trait presque droit = flèche automatique, pointe au bout du trait (Gio 21/12) */
    const P=s.pts,a=P[0],b=P[P.length-1],L=Math.hypot(b.x-a.x,b.y-a.y),dv=L?Math.max(...P.map(q=>Math.abs((b.x-a.x)*(a.y-q.y)-(a.x-q.x)*(b.y-a.y))/L)):1e9;
    if(L>cv.width/25&&dv<Math.max(L*.12,cv.width/80)){const r={t:"a",x1:a.x,y1:a.y,x2:b.x,y2:b.y},o=A.shapes.find(q=>q.t==="a"&&(Math.hypot(q.x1-a.x,q.y1-a.y)<cv.width/20||Math.hypot(q.x2-b.x,q.y2-b.y)<cv.width/18));if(o){if(Math.hypot(o.x1-a.x,o.y1-a.y)<cv.width/20){r.x1=o.x1;r.y1=o.y1}else{r.x2=o.x2;r.y2=o.y2}}/* même départ, ou même pointe (dans le PDF les pointes sont retournées) *//* commencée au départ d'une autre flèche : collée à elle, même numéro (Gio 22/12) */A.shapes.push(r);if(!o)ask(r);annDraw();return}
    const c=tidy(P);if(c&&Math.max(c.rx,c.ry)>cv.width/60){A.shapes.push(c);ask(c)}annDraw()};
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
})();
