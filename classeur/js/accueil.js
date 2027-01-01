/* ---------- 4. ACCUEIL : recherche, trois grands dossiers et sous-dossiers ---------- */
function openFromList(id){S.back=[];openFiche(id)}
/* Fiche signée (verte) : on ouvre directement l'aperçu PDF, recréé à la volée (rien n'est stocké) */
let QUICK=false;
/* Une fiche s'ouvre directement en PDF : en haut Modifier · Envoyer · Fermer,
   en dessous les procédures liées et les documents joints. Sans module PDF (hors connexion), affichage simple de la fiche. */
/* La page du PDF s'ouvre dès le toucher (« Ouverture… ») : avant, rien ne bougeait pendant la préparation et le site semblait figé (Gio 31/12).
   Fiche refermée, ou autre fiche touchée : la préparation en cours s'arrête (PV n'est plus « me »). reste = PDF déjà affiché, gardé à l'écran en attendant le nouveau (signature) */
async function openFiche(id,reste){S.cur=id;const f=curS();if(!f)return;recAdd(f.id);
  if(!window.jspdf){openSheet(id);toast("PDF indisponible hors connexion : affichage simple.");return}
  QUICK=true;$("#pvEd").style.display="";
  const L=[],seen=new Set(),addP=pid=>{const p=pid&&S.fiches.find(g=>same(g.id,pid));if(p&&!seen.has(p.id)){seen.add(p.id);L.push(`<button onclick="goProc('${esc(p.id)}')">📘 ${esc(p.titre)}</button>`)}};
  f.sections.forEach(s=>{if(!f.simple)(s.items||[]).forEach(x=>addP(x.proc));/* fiche simple : le lien est dans le PDF, à côté de l'étape */(s.rows||[]).forEach(r=>addP(r.proc));if(s.type==="docs")(s.files||[]).forEach(x=>L.push(`<button onclick="docDl('${esc(x.fid)}')">📎 ${esc(x.name||"Document")}</button>`))});
  L.unshift(...ccBtns(f));const c2=isoC2Btn(f);if(c2)L.unshift(c2);
  addP(f.proc);/* retour d'expérience : fiche liée */const dv=dvBtn(f);if(dv)L.unshift(dv);$("#pvx").innerHTML=dvHtml(f);
  $("#pvq").innerHTML=L.join("");$("#pvq").style.display=L.length?"flex":"none";
  if(PV&&PV.url)URL.revokeObjectURL(PV.url);const me=PV={};pvSend(false);
  if(!reste){pvClear();$("#pvpages").innerHTML='<p class="mut">Ouverture…</p>';$("#pv").scrollTop=0;openOv("pv")}
  try{await viewPdf(()=>PV!==me)}catch(e){}
  if(PV===me){/* PDF impossible : affichage simple */PV=null;closeOv("pv");pvClear();quickEnd();openSheet(id)}}
function quickEnd(){QUICK=false;$("#pvx").innerHTML="";$("#pvq").style.display="none";$("#pvEd").style.display="none"}
function pvEdit(){const id=S.cur;quickEnd();pdfClose();S.cur=id;editSheet()}
/* Procédure liée à une étape : bouton « Voir la procédure », retour à la fiche d'origine */
function goProc(id){if(S.cur)S.back.push(S.cur);if(PV&&PV.url)URL.revokeObjectURL(PV.url);PV=null;/* le PDF avec annexes de la fiche quittée n'est plus à préparer */openFiche(id)}
const procBtn=x=>{const p=x.proc&&S.fiches.find(f=>same(f.id,x.proc));return p?`<div><button onclick="goProc('${esc(p.id)}')" style="margin-top:6px">📘 Voir la procédure : ${esc(p.titre)}</button></div>`:""};
const procSel=(i,j,it)=>{const L=procList();if(!L.length)return "";return `<div class="row" style="margin-top:6px"><span class="mut" style="white-space:nowrap">Procédure :</span><select data-s="${i}" data-j="${j}" data-k="proc" onchange="ein(this)"><option value="">— aucune —</option>${L.map(f=>`<option value="${esc(f.id)}"${same(f.id,it.proc)?" selected":""}>${esc(f.titre)}${f.categorie?" ("+esc(f.categorie)+")":""}</option>`).join("")}</select></div>`};
/* Contrôle d'isolement : bouton « Comment tester ? » par circuit, lié à une fiche du classeur (affichée par-dessus la fiche en cours) */
/* Seulement les fiches des dossiers Procédures et Procédures de dépannage (pas d'essais en charge…), choix de Gio 19/12 */
const procList=()=>S.fiches.filter(f=>AUTP.some(a=>norm(a[0])===norm(f.categorie||""))&&(!E||!same(f.id,E.id))).sort((a,b)=>(b.categorie==="Procédures")-(a.categorie==="Procédures")||a.titre.localeCompare(b.titre,"fr"));
const isoProcLbl=r=>(r.files&&r.files.length)||(r.proc&&S.fiches.some(f=>same(f.id,r.proc)))?"📘 Voir comment tester":"📘 Comment tester ?";
let IP=null;
function isoProcOpen(si,ri){IP=[si,ri];isoProcRender();openOv("isoproc");$("#isoproc").scrollTop=0}
function isoProcRender(){const [si,ri]=IP,r=E.sections[si].rows[ri],L=procList(),p=r.proc&&S.fiches.find(f=>same(f.id,r.proc));
  $("#isoprocbody").innerHTML=`<h2>Comment tester ?</h2><p class="mut">${esc(r.circ||"")}</p>`+isoRowPh(si,ri,r)+(L.length?`<div class="fl"><span>Procédure liée</span><select onchange="isoProcSet(this.value)"><option value="">— aucune —</option>${L.map(f=>`<option value="${esc(f.id)}"${same(f.id,r.proc)?" selected":""}>${esc(f.titre)}${f.categorie?" ("+esc(f.categorie)+")":""}</option>`).join("")}</select></div>${p?`<div class="acts"><button onclick="isoProcAll()">Lier aussi aux autres circuits</button></div>`:""}`:`<p class="mut">Aucune fiche à lier pour l’instant. Crée d’abord ta procédure (modèle Procédure), puis reviens la choisir ici.</p>`)+(p?isoImgPick(p,r)+`<div class="sheet"><h1>${esc(p.titre)}</h1>${p.sections.map(secView).join("")}</div>`:"");
  hydrate($("#isoprocbody"))}
/* Photos jointes directement à un circuit (sans fiche procédure), annotables */
function isoRowPh(si,ri,r){const F=r.files||[],st=/^stator principal/i.test(r.circ||"");
  return `<div class="k" style="margin-top:6px">Photos de ce circuit</div>${F.map((x,k)=>`<div style="margin-top:8px"><img data-f="${esc(x.rid)}" alt="" onclick="zoom(this.src)" style="width:100%;border-radius:8px;background:#fff"><div class="row" style="margin-top:4px"><button onclick="annOpen(${si},${k},'r${ri}')">✎ Annoter</button><button class="d" onclick="isoPhDel(${k})">× Retirer</button></div></div>`).join("")}
  <div class="acts"><button onclick="PICK={i:${si},r:${ri}};openOv('qual')">+ Photo</button>${F.length&&st?`<button onclick="isoPhStator()">Copier sur les autres phases du stator</button>`:""}</div>
  <p class="mut">Ou lie une fiche procédure complète :</p>`}
function isoPhDel(k){const [si,ri]=IP,r=E.sections[si].rows[ri];rsBack(r.files.splice(k,1));isoProcBtn(si,ri);isoProcRender()}
function isoPhStator(){const [si,ri]=IP,s=E.sections[si],F=s.rows[ri].files||[];let n=0;s.rows.forEach((r,k)=>{if(k!==ri&&/^stator principal/i.test(r.circ||"")){r.files=F.map(x=>JSON.parse(JSON.stringify(x)));n++;isoProcBtn(si,k)}});toast(n?`Photos copiées sur ${n} autre(s) phase(s).`:"Aucune autre phase du stator.")}
/* Photo propre à chaque circuit (ex : schéma avec le stator entouré), choisie parmi les photos de la procédure liée */
const isoPhotos=p=>p.sections.filter(s=>s.type!=="docs").flatMap(s=>secFiles(Object.assign({},s,{rows:[]}))).filter(x=>x&&x.rid);
function isoImgPick(p,r){const P=isoPhotos(p);if(!P.length)return "";const c=P.find(x=>same(x.fid,r.pimg));
  return (c?`<div class="k" style="margin-top:10px">Où mesurer : ${esc(r.circ||"")}</div><img data-f="${esc(c.rid)}" alt="" onclick="zoom(this.src)" style="width:100%;border-radius:8px;margin-top:6px;background:#fff">`:"")+
  `<div class="mut" style="margin-top:10px">${c?"Changer la photo de ce circuit :":"Choisis la photo à montrer pour ce circuit (ex : celle où tu as entouré le stator) :"}</div><div class="thumbs">${P.map(x=>`<div><img data-f="${esc(x.rid)}" alt="" onclick="isoImgSet('${esc(x.fid)}')" style="${same(x.fid,r.pimg)?"outline:4px solid var(--acc,#1d4ed8);outline-offset:2px":""}"></div>`).join("")}</div>`}
function isoImgSet(fid){const [si,ri]=IP,r=E.sections[si].rows[ri];r.pimg=same(r.pimg,fid)?"":fid;isoProcRender()}
function isoProcBtn(si,ri){const b=$(`#ipb-${si}-${ri}`);if(b)b.textContent=isoProcLbl(E.sections[si].rows[ri])}
function isoProcSet(v){const [si,ri]=IP;E.sections[si].rows[ri].proc=v;isoProcBtn(si,ri);isoProcRender()}
function isoProcAll(){const [si,ri]=IP,s=E.sections[si],v=s.rows[ri].proc;let n=0;s.rows.forEach((r,k)=>{if(!r.proc){r.proc=v;n++;isoProcBtn(si,k)}});toast(n?`Procédure liée à ${n} autre(s) circuit(s)`:"Tous les circuits ont déjà une procédure")}
/* Tension d'essai conseillée selon la tension nominale saisie (IEEE 43 ; la notice du constructeur prévaut) */
function isoUtOf(t){const M=[...String(t||"").matchAll(/(\d+(?:[.,]\d+)?)\s*(kV|V)(?![a-z])/gi)];if(!M.length)return null;const m=M[M.length-1];let v=parseFloat(m[1].replace(",","."));if(/k/i.test(m[2]))v*=1000;return v<1000?500:v<=2500?1000:v<=5000?2500:5000}
function isoUtAll(){if(!E)return;const id=E.sections.find(x=>x.form==="isoident"),st=isoUtOf(id&&isoVn(id.data));if(!st)return;
  E.sections.forEach((s,si)=>{if(s.form!=="iso")return;s.rows.forEach((r,ri)=>{if(r._um||isoNb(r.val)!=null)return;const u=String(isoUt(E,r));if(r.ut!==u){r.ut=u;const e=document.querySelector(`#edbody input[data-s="${si}"][data-r="${ri}"][data-k="ut"]`);if(e)e.value=u}})});
  toast(`Tension d’essai conseillée : ${st} V DC sur le stator principal, 500 V DC sur rotor, excitation et réchauffage, ${isoUt(E,{circ:"PMG"})} V DC sur PMG${isoCt(E)===ISOK.ls?", 250 V DC sur les bobinages auxiliaires":""} (selon IEEE 43 — la notice du constructeur prévaut)`)}
document.addEventListener("change",e=>{const d=e.target&&e.target.dataset;if(d&&(d.k==="pt"||d.k==="volt")&&d.d!=null)isoUtAll()});
/* Titre du tableau d'isolement : la tension indiquée suit celle des relevés */
function isoTitre(s){const t=s?s.titre:"Relevés d'isolement à 500 V DC (mesures à 1 et 10 minutes)";if(!s)return t;const U=[...new Set((s.rows||[]).map(r=>String(r.ut||"").trim()).filter(Boolean))];if(!U.length)return t;
  const st=(s.rows.find(r=>/^stator principal/i.test(r.circ||"")&&String(r.ut||"").trim())||{}).ut,txt=U.length===1?`à ${U[0]} V DC`:st&&U.filter(u=>u!==String(st).trim()).length===1&&U.includes("500")&&String(st).trim()!=="500"?`à ${String(st).trim()} V DC (stator principal) et 500 V DC`:"(tension d'essai : voir tableau)";
  return /à\s*[0-9 ]+\s*V\s*DC/i.test(t)?t.replace(/à\s*[0-9 ]+\s*V\s*DC/i,txt):t}
/* Étapes : avertissement, mesure (valeur attendue / relevée / OK-NOK) et suite « si OK / si NOK » */
const WARN={danger:["DANGER",[185,28,28],[254,226,226]],attention:["ATTENTION",[154,52,18],[255,237,213]],note:["NOTE",[55,65,81],[238,240,242]]};
const MESF=[["mp","Point de mesure"],["ma","Appareil / calibre"],["mc","Conditions"],["mv","Valeur attendue"],["mr","Valeur relevée"]];
const CTLF=[["ck","Comment contrôler"],["cv","Ce qui est bon (valeur attendue)"]];
const hasCtl=x=>CTLF.some(([k])=>String(x[k]||"").trim());
const hasMes=x=>MESF.some(([k])=>String(x[k]||"").trim())||!!x.mo;
const stepView=x=>{let h="";
  if(x.wl&&String(x.wt||"").trim())h+=`<div class="wb ${esc(x.wl)}"><b>${WARN[x.wl]?WARN[x.wl][0]:""}</b> · ${esc(x.wt)}</div>`;
  h+=x.c?`<div><b>${esc(x.t)}</b></div>`:`<div>${esc(x.t)}</div>`;
  if(hasCtl(x))h+=`<div class="mbx ctl">${CTLF.map(([k,l])=>String(x[k]||"").trim()?`<div><span>${l}</span><div>${esc(x[k])}</div></div>`:"").join("")}</div>`;
  if(hasMes(x))h+=`<div class="mbx">${MESF.map(([k,l])=>String(x[k]||"").trim()?`<div class="kv"><span>${l}</span><b>${esc(x[k])}</b></div>`:"").join("")}${x.mo?`<div class="kv"><span>Résultat</span>${x.mo==="ok"?'<span class="okt">OK</span>':'<span class="nokt">NOK</span>'}</div>`:""}</div>`;
  const so=String(x.sok||"").trim(),sn=String(x.snok||"").trim();
  if(x.c){if(so)h+=`<div class="br"><span class="okt">✅ Si bon</span> → ${esc(so)}</div>`;if(sn)h+=`<div class="br"><span class="nokt">❌ Si pas bon</span> → ${esc(sn)}</div>`}
  else if(so||sn)h+=`<div class="br">${so?`<span class="okt">Si OK</span> → ${esc(so)}`:""}${so&&sn?" &nbsp;·&nbsp; ":""}${sn?`<span class="nokt">Si NOK</span> → ${esc(sn)}`:""}</div>`;
  return h};
const stepEd=(i,j,it)=>{const A=k=>`data-s="${i}" data-j="${j}" data-k="${k}"`;let h="";
  if(it.wl)h+=`<div class="sbx"><div class="row"><b>Avertissement (affiché avant l’étape)</b><button class="d" onclick="stepOpt(${i},${j},'w',0)">×</button></div><select ${A("wl")} onchange="ein(this)">${Object.keys(WARN).map(o=>`<option value="${o}"${o===it.wl?" selected":""}>${WARN[o][0]}</option>`).join("")}</select>${inpH(A("wt"),"t",it.wt)}</div>`;
  if(it.c)h+=`<div class="sbx"><div class="row"><b>Contrôle</b><button class="d" onclick="stepOpt(${i},${j},'c',0)">×</button></div><div class="g"><div class="fl w"><span>Comment contrôler</span>${inpH(A("ck")+' placeholder="Où, avec quoi, dans quelles conditions"',"t",it.ck)}</div><div class="fl w"><span>Ce qui est bon (valeur attendue)</span>${inpH(A("cv")+' placeholder="La valeur ou l’état attendu"',"",it.cv)}</div></div></div>`;
  if(it.m)h+=`<div class="sbx"><div class="row"><b>Mesure / relevé</b><button class="d" onclick="stepOpt(${i},${j},'m',0)">×</button></div><div class="g">${MESF.map(([k,l])=>`<div class="fl"><span>${l}</span>${inpH(A(k),"",it[k])}</div>`).join("")}<div class="fl"><span>Résultat</span><select ${A("mo")} onchange="ein(this)">${[["","—"],["ok","OK"],["nok","NOK"]].map(([o,l])=>`<option value="${o}"${o===(it.mo||"")?" selected":""}>${l}</option>`).join("")}</select></div></div></div>`;
  if(it.b)h+=`<div class="sbx"><div class="row"><b>${it.c?"Si bon / si pas bon":"Suite selon le résultat"}</b><button class="d" onclick="stepOpt(${i},${j},'b',0)">×</button></div><div class="g"><div class="fl w"><span>${it.c?"Si bon →":"Si OK →"}</span>${inpH(A("sok")+' placeholder="Ex : étape 4"',"",it.sok)}</div><div class="fl w"><span>${it.c?"Si pas bon → correction / modification":"Si NOK →"}</span>${inpH(A("snok")+(it.c?' placeholder="Ce qu’on corrige, remplace ou modifie"':' placeholder="Ex : capteur HS, voir P-013"'),it.c?"t":"",it.snok)}</div></div></div>`;
  const B=[];if(!it.c&&E.sections[i].pap)B.push(`<button onclick="stepOpt(${i},${j},'c',1)">+ Contrôle</button>`);if(!it.wl)B.push(`<button onclick="stepOpt(${i},${j},'w',1)">+ Avertissement</button>`);if(!it.m)B.push(`<button onclick="stepOpt(${i},${j},'m',1)">+ Mesure</button>`);if(!it.b)B.push(`<button onclick="stepOpt(${i},${j},'b',1)">+ Si OK / Si NOK</button>`);
  return h+(B.length?`<div class="acts">${B.join("")}</div>`:"")};
function stepOpt(i,j,k,on){const it=E.sections[i].items[j];
  if(k==="w"){if(on)it.wl="attention";else{delete it.wl;delete it.wt}}
  else if(k==="c"){if(on)it.c=1;else{delete it.c;CTLF.forEach(([f])=>delete it[f])}}
  else if(k==="m"){if(on)it.m=1;else{delete it.m;MESF.forEach(([f])=>delete it[f]);delete it.mo}}
  else{if(on)it.b=1;else{delete it.b;delete it.sok;delete it.snok}}
  edHtml()}
function match(f,words){
  const t=norm([f.titre,clientOf(f),geOf(f),f.categorie,f.dossier,f.defaut].concat(eqTags(f)).concat(f.sections.map(s=>[s.titre,s.texte].concat(s.items.map(x=>[f.exp?"":x.ti/* questions, les mêmes partout */,x.t,x.ck,x.cv,x.wt,x.mp,x.ma,x.mc,x.mv,x.sok,x.snok].concat((x.subs||[]).map(u=>u.t),[x].concat(x.subs||[]).flatMap(u=>(u.files||[]).map(q=>q.cap))).filter(Boolean).join(" ")),s.files.map(x=>x.name||""),fdata(s).map(x=>x.join(" ")),frows(s).map(r=>colsOf(s).map(([k])=>r[k]||"").join(" "))).join(" "))).join(" "));
  return words.every(w=>t.includes(w)||eqHas(f,w));
}
/* « s12r » trouve aussi un moteur écrit « S12 R », « apm802 » un automate écrit « APM 802 » */
const eqHas=(f,w)=>/\d/.test(w)&&eqLines(f).some(l=>l&&norm(l).replace(/\s+/g,"").includes(w));
/* Résultats de recherche : d'abord les fiches dont le titre ou l'équipement contient tous les mots, puis celles où un mot est seulement dans le texte (demandé par Gio 25/12) */
const byTitle=(L,words)=>{const n=f=>{const t=norm([f.titre].concat(eqTags(f)).join(" "));return words.every(w=>t.includes(w)||eqHas(f,w))?0:1};return L.map(f=>[n(f),f]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
/* Équipements de la fiche sous le titre, dans les résultats de recherche seulement (ailleurs : titre et date) ; le moteur en premier */
const eqSub=f=>{const L=eqLines(f),m=EQUIP.findIndex(x=>x[0]==="moteur"),T=[L[m]].concat(L.filter((x,i)=>i!==m)).filter(Boolean);return T.length?`<div class="sub eqsub">${esc(T.join(" · "))}</div>`:""};
/* Nom du GE (champ « Information du : ») et nom du client, lus dans les champs de la fiche */
const fget=(f,k)=>{for(const s of f.sections){const v=String((s.data||{})[k]||"").trim();if(v)return v}return ""};
/* Fiche signée : toutes les sections « Signatures » ont la signature du technicien ET celle du client.
   null = fiche sans signatures à faire (dépannage, procédure…) */
/* Feuille de présence : cadres Client (client, site, affaire) et Prise en main (groupe, configuration, automate) remplis, au moins une personne, chaque ligne remplie complète et signée (les lignes vides ne comptent pas), et signature du formateur */
const presSigned=f=>{const st=(f.sections||[]).find(x=>x.form==="stag"||x.form==="stag2");if(!st)return null;const t=x=>String(x==null?"":x).trim();
  const R=(st.rows||[]).filter(r=>["nom","prenom","soc","fonc","sig"].some(k=>t(r[k])));const H=Object.assign({},...(f.sections||[]).map(x=>x.data||{}));
  const hok=st.form==="stag2"||["client","site","affaire","fge","finst","faut"].every(k=>t(H[k]));
  return !!(hok&&R.length&&R.every(r=>(t(r.nom)||t(r.prenom))&&r.sig&&(st.form==="stag2"||(t(r.soc)&&t(r.fonc))))&&H.sigF)};
const signedOf=f=>{const P=presSigned(f);if(P!==null)return P;const L=(f.sections||[]).filter(x=>x.form==="sign");return L.length?L.every(x=>x.data&&x.data.sigT&&(x.data.sigC||!cliSig(f,x.data))):null};
/* Coche dessinée : le caractère ✔ s'affiche en gris sur l'iPhone, qui le remplace par un émoji (vu par Gio 30/12) */
const OKV='<svg class="okv" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.5 5.5L20 6.5"/></svg>';
/* Dossier d'un client : coche s'il n'y a plus rien à remplir = au moins une feuille à signer, toutes signées, et aucune fiche « À finir » pour ce client.
   Les fiches sans signature à faire (dépannage, procédure…) ne comptent pas */
const clDone=k=>{const L=S.fiches.filter(f=>norm(clientOf(f)||"")===k),v=L.map(signedOf).filter(x=>x!==null);return v.length>0&&v.every(Boolean)&&!L.some(f=>f.afinir)};
const okBadge=f=>signedOf(f)?'<span class="okb">'+OKV+' Terminé et signé</span>':"";
const geOf=f=>fget(f,"repere");
const clientOf=f=>fget(f,"client");
/* Nom du PDF comme Gio range ses fichiers : « GE-2 essai sur banc de charge », « feuille de présence ».
   Repère du GE (s'il y en a un) + titre de la fiche en minuscules (les sigles en majuscules comme GE, TGBT restent tels quels).
   Accents et espaces gardés ; seuls les caractères interdits dans un nom de fichier sont retirés. */
const fileTxt=t=>String(t||"").replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").replace(/^[\s.]+|[\s.]+$/g,"").slice(0,120);
const lowTitle=t=>String(t||"").replace(/[^\s\-–]+/g,w=>/^[^a-zà-ÿ]*[A-Z0-9][^a-zà-ÿ]*$/.test(w)&&/[A-Z]{2}|\d/.test(w)?w:w.toLowerCase());
const pdfBase=f=>fileTxt([geOf(f),lowTitle(f.titre)].filter(t=>String(t||"").trim()).join(" "))||"fiche";
const pdfName=f=>pdfBase(f)+".pdf";
const ALLC="__clients__";
/* Dossiers automatiques : toutes les procédures de contrôle / de dépannage (sans client), rangées par automate */
const AUTO=[["Procédures","📘","Procédures"],["Dépannage","🔧","Dépannage"],["Expérience","💡","Expérience"]];
const AUTP=AUTO.slice(0,2);/* fiches qu'on peut lier : pas les retours d'expérience */
const autoOf=f=>!clientOf(f)&&AUTO.find(a=>norm(a[0])===norm(f.categorie||""));
/* Appui long sur un dossier de l'accueil, puis glisser pour le déplacer (comme sur l'écran d'accueil de l'iPhone) */
(()=>{let T=null,D=null,sx=0,sy=0,gx=0,gy=0,justDragged=false;
  const list=()=>document.getElementById("flds");
  const stop=()=>{clearTimeout(T);T=null};
  /* le dossier suit le doigt (en grille : à l'horizontale et à la verticale) */
  const follow=e=>{D.style.transform="";const r=D.getBoundingClientRect();D.style.transform=`translate(${e.clientX-gx-r.left}px,${e.clientY-gy-r.top}px) scale(1.05)`};
  const inR=(e,r)=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  document.addEventListener("pointerdown",e=>{const c=e.target.closest&&e.target.closest("#flds .fold");if(!c||c.dataset.fix)return;sx=e.clientX;sy=e.clientY;stop();
    T=setTimeout(()=>{T=null;D=c;const r=c.getBoundingClientRect();gx=sx-r.left;gy=sy-r.top;c.classList.add("drag");c.style.transform="scale(1.05)";const u=document.getElementById("fup");if(u){u.style.display="block"}if(navigator.vibrate)navigator.vibrate(15)},450)});
  let TG=null;const tgt=o=>{if(TG===o)return;if(TG)TG.classList.remove("tgt");TG=o;if(o)o.classList.add("tgt")};
  document.addEventListener("pointermove",e=>{if(T&&Math.hypot(e.clientX-sx,e.clientY-sy)>8)stop();if(!D)return;
    const L=list();if(!L)return;const others=[...L.children].filter(x=>x!==D);
    const u=document.getElementById("fup");if(u&&inR(e,u.getBoundingClientRect())){tgt(u);follow(e);return}
    /* au centre d'un autre dossier : on le range dedans ; sur son bord : on change l'ordre */
    const hit=others.find(o=>inR(e,o.getBoundingClientRect()));let into=null;
    if(hit){const r=hit.getBoundingClientRect(),cx=(e.clientX-r.left)/r.width;
      if(cx>.25&&cx<.75)into=hit;else if(!hit.dataset.fix){if(cx<=.25)L.insertBefore(D,hit);else L.insertBefore(D,hit.nextSibling)}}
    tgt(into);follow(e)});
  const end=async()=>{stop();if(!D)return;const c=D;D=null;c.classList.remove("drag");c.style.transform="";justDragged=true;setTimeout(()=>justDragged=false,400);
    const into=TG;tgt(null);const u=document.getElementById("fup");if(u)u.style.display="none";
    const L=list();if(!L)return;S.listes.parent=S.listes.parent||{};const k=c.dataset.key;
    if(into){const dest=into.id==="fup"?par(into.dataset.lvl):into.dataset.key;if(dest&&!okKey(dest)){toast("On ne peut pas ranger un dossier ici.");renderHome();return}if(dest&&isIn(dest,k)){toast("Impossible : ce dossier est déjà dedans.");renderHome();return}if(dest)S.listes.parent[k]=dest;else delete S.listes.parent[k];
      try{await DB.put("meta",{k:"listes",v:S.listes});await setDirty(true);toast(dest?"Rangé dans « "+keyName(dest)+" ».":"Remis à l’accueil.")}catch(e){toast("Échec de l’enregistrement.")}
      renderHome();return}
    const O=(S.listes.ordre||[]).slice(),cur=[...L.children].map(x=>x.dataset.key);
    S.listes.ordre=cur.concat(O.filter(x=>!cur.includes(x)));
    try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){toast("Échec de l’enregistrement de l’ordre.")}};
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
  /* pendant le déplacement : pas de défilement de la page */
  document.addEventListener("touchmove",e=>{if(D)e.preventDefault()},{passive:false});
  document.addEventListener("click",e=>{if(justDragged&&e.target.closest&&e.target.closest("#flds")){e.preventDefault();e.stopImmediatePropagation()}},true);
  document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest("#flds"))e.preventDefault()});
})();
/* Dossiers rangés dans un dossier : S.listes.parent = { clé du dossier : "d:<dossier parent>" }
   Les grands dossiers de l'accueil (FIXK) restent toujours à l'accueil. */
const okKey=v=>v==="c"||(v.startsWith("a:")&&AUTO.some(a=>"a:"+a[0]===v))||(v.startsWith("d:")&&S.listes.dossier.includes(v.slice(2)));
const FIXK=["c"].concat(AUTO.map(a=>"a:"+a[0]),["t","k","u","f"]);/* t = « Mesures » (voir calculs.js) ; k = « Calculs » (voir groupe.js) ; u = « Cours » (voir cours.js) ; f = dossier « À finir » (fiches pas terminées, demandé par Gio 20/12) */
const par=k=>{if(FIXK.includes(k))return null;const v=(S.listes.parent||{})[k];return v&&v!==k&&okKey(v)?v:null};
const isIn=(dest,k)=>{let x=dest,n=0;while(x&&n++<50){if(x===k)return true;x=par(x)}return false};
/* Fiche rangée dans un sous-dossier (même lointain) du dossier k : elle n'apparaît que dans ce sous-dossier */
const inSub=(f,k)=>!!f.dossier&&S.listes.dossier.includes(f.dossier)&&isIn(par("d:"+f.dossier),k);
const keyName=k=>k==="t"?"Mesures":k==="k"?"Calculs":k==="u"?"Cours":k==="f"?"À finir":k==="c"?"Clients":k.startsWith("a:")?(AUTO.find(a=>"a:"+a[0]===k)||[,,k])[2]:k.slice(2);
const openKey=k=>{if(k==="f")openAf();else if(k==="c")openClient(ALLC);else if(k.startsWith("a:"))openAuto(AUTO.findIndex(a=>"a:"+a[0]===k));else openPdN(k.slice(2))};
const openPdN=n=>{const i=S.listes.dossier.indexOf(n);openPd(i<0?null:i)};
const goUp=k=>{S.ph=null;S.af=false;S.tst=false;const p=par(k);if(p)openKey(p);else{S.auto=null;S.client=null;S.pd=null;renderHome();window.scrollTo(0,0)}};
const upLbl=k=>{const p=par(k);return "‹ "+(p?esc(keyName(p)):"Accueil")};
const plural=(n,m)=>`${n} ${m}${n>1?"s":""}`;
/* Dossier comme dans l'appli Fichiers : icône de dossier bleue, nom, nombre de fiches (en grille) */
/* Le dossier prend la couleur de son grand dossier (variable --fd posée sur la liste, voir topKey) ; reflet clair par-dessus */
const FSVG='<svg viewBox="0 0 100 74" aria-hidden="true"><defs><linearGradient id="fgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="fb" d="M3 9a5 5 0 0 1 5-5h22c2 0 3 .6 4.2 1.8L38 10h54a5 5 0 0 1 5 5v48H3z"/><rect class="fp" x="8" y="12" width="84" height="20" rx="3"/><path class="ff" d="M3 21a4 4 0 0 1 4-4h86a4 4 0 0 1 4 4v46a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M3 21a4 4 0 0 1 4-4h86a4 4 0 0 1 4 4v46a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" fill="url(#fgr)"/></svg>';
const ftile=(nm,info,click,attrs,ico)=>`<div class="card fold fi"${attrs||""} onclick="${click}">${ico||FSVG}<b>${nm}</b><small>${info}</small></div>`;
/* Icônes des grands dossiers : carré arrondi de couleur, dessin blanc (dessins propres au classeur) */
/* une couleur par grand dossier, codes choisis par Gio (21/12) */
const ICOL={c:"#5468D4","a:Procédures":"#35889E","a:Dépannage":"#C95B4B","a:Expérience":"#8A5CB8",t:"#4C8C5A",k:"#B0527C",u:"#7F8F35",f:"#C48835"};
/* les mêmes, plus claires, pour les dessins au trait de l’accueil : sinon ils se voient mal sur le fond bleu pétrole (31/12) */
const HCOL={c:"#6b80f5","a:Procédures":"#55b4cf","a:Dépannage":"#e87a63","a:Expérience":"#a583ec",t:"#6cc08a",k:"#d873a4",u:"#b5c75a",f:"#e0a44e"};
/* Grand dossier de la vue ouverte (pour la couleur des dossiers qu'elle contient) */
const topKey=()=>{if(S.tst)return S.tk;if(S.auto!=null)return "a:"+S.auto;if(S.client!=null)return "c";if(S.af)return "f";if(S.pd!=null){let k="d:"+S.pd,n=0;while(par(k)&&n++<50)k=par(k);return k}return null};
const openAf=()=>{S.ph=null;S.af=true;S.tst=false;S.auto=null;S.client=null;S.pd=null;S.eq=null;renderHome();window.scrollTo(0,0)};
/* Accueil en cartes (demandé par Gio 28/12) : dessins au trait dans la couleur du dossier (tracés Lucide, licence ISC). */
/* Procédures = livre ; Dépannage = le même livre avec une clé devant (choix de Gio 28/12), détourée de la couleur de la carte */
const LIVRE='<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>';
const LICO={
  c:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  "a:Procédures":LIVRE,
  "a:Dépannage":LIVRE+['style="stroke:var(--card);fill:var(--card);stroke-width:7.6"','style="stroke-width:2.74"'].map(a=>`<path transform="translate(9.6 9.2) scale(.62)" ${a} d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`).join(""),
  "a:Expérience":'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
  t:'<path d="m12 14 4-4M3.34 19a10 10 0 1 1 17.32 0"/>',
  k:'<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>',
  u:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  f:'<path d="M12 20h9M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>'};
const DICO='<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/>';/* dossier personnel */
const htile=(k,nm,info,click)=>{const ic=`<span class="hi"><svg viewBox="0 0 24 24" aria-hidden="true">${LICO[k]||DICO}</svg></span>`,n=k==="f";
  return `<div class="card fold hc${n?" hf":""}" data-key="${esc(k)}"${FIXK.includes(k)?' data-fix="1"':""} style="--hc:${HCOL[k]||HCOL.c}" onclick="${click}">${ic}<div class="hn"><b>${esc(nm)}</b><small>${info}</small></div>${n?'<span class="ht">À traiter</span>':k==="u"?'<svg class="hv" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>':""}</div>`};
const tile=(k,nm,info,click)=>par(k)===null?htile(k,nm,info,click):ftile(esc(nm),info,click,` data-key="${esc(k)}"`);
function buildFD(base,want){const FD=[],nc=new Set(base.map(clientOf).filter(Boolean).map(norm).concat(phKeys())).size,sub=k=>Object.keys(S.listes.parent||{}).filter(x=>par(x)===k).length;
  const cnt=(n,k)=>plural(n+sub(k),"élément");
  FD.push(["c",tile("c","Clients",plural(nc+sub("c"),"élément"),"openClient(ALLC)")]);
  AUTO.forEach((a,i)=>{const k="a:"+a[0],n=base.filter(f=>autoOf(f)===a&&!inSub(f,k)).length;FD.push([k,tile(k,a[2],cnt(n,k),`openAuto(${i})`)])});
  S.listes.dossier.forEach((v,i)=>{const k="d:"+v,n=base.filter(f=>f.dossier===v).length;FD.push([k,tile(k,v,cnt(n,k),`openPd(${i})`)])});
  FD.push(["t",tile("t","Mesures",plural(CALC.length,"mesure"),"openTst()")]);
  FD.push(["k",tile("k","Calculs",plural(GEC.length,"calcul"),"openTst(true,'k')")]);
  FD.push(["u",tile("u","Cours",coNb(),"openCours()")]);
  const nf=S.fiches.filter(f=>f.afinir).length;if(nf)FD.push(["f",tile("f","À finir",plural(nf,"fiche"),"openAf()")]);/* seulement s'il y a des fiches à finir (choix de Gio) ; en dernier, un carré comme les autres (Gio 01/01) */
  const L=FD.filter(x=>par(x[0])===want),O=S.listes.ordre||[],pos=k=>{const i=O.indexOf(k);return i<0?1e6:i},fx=k=>{const i=FIXK.indexOf(k);return k==="f"?100:i<0?99:i};
  L.forEach((x,i)=>x.i=i);L.sort((a,b)=>fx(a[0])-fx(b[0])||pos(a[0])-pos(b[0])||a.i-b.i);
  /* nombre impair de cartes : « Cours » prend toute la largeur, jamais de place vide à côté (Gio 01/01) */
  if(want==null&&L.length%2)L.forEach(x=>{if(x[0]==="u")x[1]=x[1].replace("fold hc","fold hc hu")});
  return (want!=null?`<div id="fup" data-lvl="${esc(want)}" class="card fold" style="display:none;border-style:dashed;text-align:center"><h2 style="justify-content:center">↑ Sortir de ce dossier</h2></div>`:"")+`<div id="flds" class="${want==null?"hgrid":"fgrid"}">${L.map(x=>x[1]).join("")}</div>`}
/* « + Nouveau dossier ici » : crée un sous-dossier dans le dossier ouvert (ex. APM802 dans Procédures) */
const newHere=k=>`<div class="nh" data-k="${esc(k)}"><button class="nhb" onclick="this.parentNode.classList.add('on');this.parentNode.querySelector('input').focus()">+ Nouveau dossier ici</button><div class="row"><input id="dhere" placeholder="Nom du dossier (ex. APM802)" onkeydown="if(event.key==='Enter')dirHere(this.closest('.nh').dataset.k)"><button class="p" onclick="dirHere(this.closest('.nh').dataset.k)">Créer</button></div></div>`;
/* Dossiers automatiques par équipement : [[clé, libellé, [[valeur, fiches]…]]…], valeurs triées, « Tous » ne crée pas de dossier */
/* Titre des dossiers automatiques (le champ de la fiche et le PDF gardent « Régulateur », choix de Gio 19/12) */
/* Chaque équipement = un dossier qui contient un sous-dossier par valeur (Procédures → Automate → APM 802 ; Régulateur de tension → D550), choix de Gio 19/12 */
const eqLbl=k=>k==="regulateur"?"Régulateur de tension":EQUIP.find(x=>x[0]===k)[1];
const eqGroups=L=>EQUIP.map(([k])=>{const l=eqLbl(k);const V=[...new Set(L.flatMap(f=>eqVals(f,k)).filter(v=>v!=="Tous"))].sort((x,y)=>x.localeCompare(y,"fr",{numeric:true}));
  const T=L.filter(f=>eqVals(f,k).includes("Tous"));/* fiches « Tous » : aussi rangées directement dans le dossier de l'équipement */
  return [k,l,V.map(v=>[v,L.filter(f=>{const X=eqVals(f,k);return X.includes(v)||X.includes("Tous")})]),T]}).filter(x=>x[2].length||x[3].length);
const EQTOUS={automate:"Tous les automates",generatrice:"Toutes les génératrices",moteur:"Tous les moteurs",regulateur:"Tous les régulateurs"};
const openEq=(k,v)=>{S.eq=k?[k,v]:null;/* équipement, marque */renderHome();window.scrollTo(0,0)};
/* Dessins au trait des équipements ; _ = équipement ajouté par Gio (cube, tracé Lucide) */
const EQICO={
  automate:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><rect x="6.5" y="6.5" width="11" height="6" rx="1"/><path d="M8 16.7h.01M12 16.7h.01M16 16.7h.01"/>',
  generatrice:'<circle cx="12" cy="12" r="9.5"/><path d="M14.8 7.6a3.6 3.6 0 1 0 .3 4.4h-2.6M8 17.3c1.3-1.7 2.7-1.7 4 0s2.7 1.7 4 0"/>',
  moteur:'<path d="M5.5 10H8l1.5-1.5H15l2 2.5h1.3v2h1.2v-1.5H22v6.5h-2.5V16.5H18l-2 2.5H9l-2-2H5.5zM12 8.5v-3M9.3 5.5h5.4M2.5 10.5v6M2.5 13.5h3"/>',
  regulateur:'<path d="M21 5h-7M10 5H3M21 12h-9M8 12H3M21 19h-5M12 19H3M14 3v4M8 10v4M16 17v4"/>',
  _:'<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.3 7l8.7 5 8.7-5M12 22V12"/>'};
/* Dernières fiches ouvertes sur cet appareil (seulement leurs numéros, jamais dans l'export) */
const recGet=()=>{try{const R=JSON.parse(localStorage.getItem("recents")||"[]");return Array.isArray(R)?R:[]}catch(e){return []}};
function recAdd(id){try{localStorage.setItem("recents",JSON.stringify([String(id)].concat(recGet().filter(x=>x!==String(id))).slice(0,60)))}catch(e){}
  if(S.auto!=null&&!S.eq&&!S.q&&$("#home").style.display!=="none")renderHome()/* la liste derrière la fiche est déjà à jour au retour */}
/* Une fiche sur une ligne : titre, puis à droite sa marque ou sa référence */
const flRow=(f,r)=>{const ge=geOf(f);return `<button class="flr" data-fid="${esc(f.id)}" onclick="openFromList(this.dataset.fid)"><b>${esc(ge?ge+" · "+f.titre:f.titre)}${signedOf(f)?' <span class="okt">'+OKV+'</span>':""}</b>${r?`<small>${esc(r)}</small>`:""}</button>`};
const flList=(t,L,r)=>L.length?`${t?`<div class="k">${esc(t)}</div>`:""}<div class="fli">${L.map(f=>flRow(f,r?r(f):"")).join("")}</div>`:"";
const eqMain=f=>{const x=["moteur"].concat(EQUIP.map(e=>e[0])).find(k=>eqVals(f,k).length);if(!x)return "";const V=eqVals(f,x);return V.includes("Tous")?EQTOUS[x]||EQUIP.find(e=>e[0]===x)[1]:V.join(", ")};
const byRef=(L,k)=>L.slice().sort((a,b)=>{const x=refOf(a,k),y=refOf(b,k);return (!x)-(!y)||x.localeCompare(y,"fr",{numeric:true})||a.titre.localeCompare(b.titre,"fr",{numeric:true})});
/* Rangée d'équipements (toucher = ses fiches dessous, retoucher = tout), marques en onglets s'il y en a plusieurs, fiches.
   Sans équipement choisi : toutes les fiches s'il y en a peu, sinon les dernières ouvertes. */
function autoHtml(L){const G=eqGroups(L);let gr=S.eq&&G.find(x=>x[0]===S.eq[0]);if(!gr)S.eq=null;
  const bar=G.length?`<div class="eqb">${G.map(([k])=>`<button data-eqf="${k}" class="${gr&&gr[0]===k?"on":""}" aria-pressed="${!!gr&&gr[0]===k}" onclick="openEq(this.classList.contains('on')?null:this.dataset.eqf)"><svg viewBox="0 0 24 24" aria-hidden="true">${EQICO[k]||EQICO._}</svg><b>${esc(EQUIP.find(x=>x[0]===k)[1])}</b></button>`).join("")}</div>`:"";
  if(gr){const [k,,V,T]=gr;if(S.eq[1]&&!V.some(x=>x[0]===S.eq[1]))S.eq=[k];const ev=S.eq[1],ref=f=>refOf(f,k),own=F=>byRef(F.filter(f=>!T.includes(f)),k);
    return bar+(V.length>1?`<div class="mqs">${[["","Toutes"]].concat(V.map(x=>[x[0],x[0]])).map(([v,t])=>`<button data-ek="${k}" data-ev="${esc(v)}" class="${v===(ev||"")?"on":""}" aria-pressed="${v===(ev||"")}" onclick="openEq(this.dataset.ek,this.dataset.ev)">${esc(t)}</button>`).join("")}</div>`:"")
      +V.filter(x=>!ev||x[0]===ev).map(([v,F])=>flList(ev&&V.length>1?"":v,own(F),ref)).join("")+flList(EQTOUS[k]||"Pour tous",byRef(T,k))}
  if(!L.length)return '<div class="empty">Aucune fiche ici pour l’instant.</div>';
  const az=F=>F.slice().sort((a,b)=>a.titre.localeCompare(b.titre,"fr",{numeric:true}));
  if(L.length<=8)return bar+flList("Toutes les fiches",az(L),eqMain);
  const R=recGet().map(id=>L.find(f=>same(f.id,id))).filter(Boolean).slice(0,6),d=f=>f.updatedAt||f.createdAt||0;
  return bar+(R.length?flList("Ouvertes récemment",R,eqMain):flList("Dernières modifiées",L.slice().sort((a,b)=>d(b)-d(a)).slice(0,6),eqMain))
    +flList("Sans équipement",az(L.filter(f=>!G.some(x=>eqVals(f,x[0]).length))))}
const openAuto=i=>{S.ph=null;S.af=false;S.tst=false;S.eq=null;S.auto=i==null?null:AUTO[i][0];S.client=null;S.pd=null;renderHome();window.scrollTo(0,0)};
const openPd=i=>{S.ph=null;S.af=false;S.tst=false;S.auto=null;S.pd=i==null?null:S.listes.dossier[i];if(S.pd!=null)S.client=null;renderHome();window.scrollTo(0,0)};
const openClient=k=>{S.ph=null;S.af=false;S.tst=false;S.client=k;S.pd=null;S.auto=null;renderHome();window.scrollTo(0,0)};
/* barre à gauche de la carte = couleur du grand dossier (Procédures turquoise, Dépannage corail), demandé par Gio 21/12 */
const cardHtml=(f,sub)=>{const ge=geOf(f),a=autoOf(f),bc=a&&ICOL["a:"+a[0]];return `<div class="card${signedOf(f)?" done":""}"${bc?` style="border-left-color:${bc}"`:""} data-fid="${esc(f.id)}" onclick="openFromList(this.dataset.fid)"><h2>${esc(ge||f.titre)}</h2>${ge?`<div class="sub">${esc(f.titre)}</div>`:""}${sub||""}${okBadge(f)}<span class="mut">${new Date(f.createdAt||f.updatedAt||Date.now()).toLocaleDateString("fr-FR")}</span></div>`};
/* Appui long sur une fiche d'une liste : menu « Partager » (le PDF, par le partage de l'iPhone) et « Supprimer » (avec confirmation).
   Le PDF est préparé dès l'ouverture du menu : Safari n'autorise le partage que juste après un toucher. */
let FM=null,fmArm=false;
async function fmOpen(id){const f=S.fiches.find(x=>same(x.id,id));if(!f)return;const me={id:f.id,file:null};FM=me;
  $("#fmt").textContent=geOf(f)?geOf(f)+" · "+f.titre:f.titre;const sh=$("#fmsh"),dl_=$("#fmdel");sh.disabled=true;sh.textContent="Préparation du PDF…";dl_.textContent="Supprimer la fiche";fmArm=false;openOv("fmenu");
  const b=await pdfBlob(f);
  if(FM!==me)return;
  if(b){me.file=new File([b],pdfName(f),{type:"application/pdf"});sh.textContent="Partager le PDF";sh.disabled=false}else sh.textContent="PDF indisponible (hors connexion ?)"}
function fmClose(){FM=null;closeOv("fmenu")}
async function fmShare(){const f=FM&&FM.file;if(f&&await shareFiles([f]))fmClose()}
async function fmDel(btn){if(!FM)return;
  if(!fmArm){fmArm=true;btn.textContent=isoSort(S.fiches.find(f=>same(f.id,FM.id)))||"Toucher encore pour confirmer";setTimeout(()=>{if(fmArm){fmArm=false;btn.textContent="Supprimer la fiche"}},4000);return}
  fmArm=false;const id=FM.id;fmClose();
  try{await DB.del("fiches",id);await load();await cleanup();await setDirty(true);renderHome();toast("Fiche supprimée.")}catch(e){toast("Échec de la suppression.")}}
(()=>{let t=null,x=0,y=0,fired=false;
  const card=e=>e.target.closest&&e.target.closest("#list [data-fid]");
  document.addEventListener("touchstart",e=>{fired=false;const c=card(e);if(!c)return;const p=e.touches[0];x=p.clientX;y=p.clientY;clearTimeout(t);
    t=setTimeout(()=>{t=null;fired=true;if(navigator.vibrate)navigator.vibrate(15);fmOpen(c.dataset.fid)},550)},{passive:true});
  document.addEventListener("touchmove",e=>{if(!t)return;const p=e.touches[0];if(Math.abs(p.clientX-x)>10||Math.abs(p.clientY-y)>10){clearTimeout(t);t=null}},{passive:true});
  const end=()=>{clearTimeout(t);t=null};document.addEventListener("touchend",end);document.addEventListener("touchcancel",end);
  /* le relâchement après l'appui long n'ouvre pas la fiche et ne referme pas le menu qui vient de s'ouvrir */
  document.addEventListener("click",e=>{if(fired){fired=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  /* ordinateur : clic droit */
  document.addEventListener("contextmenu",e=>{const c=card(e);if(!c)return;e.preventDefault();if(!fired)fmOpen(c.dataset.fid)});
})();
/* Dossiers personnels : créés par l'utilisateur, une fiche peut être rangée dans un dossier (champ « dossier ») */
async function dirsSave(){await DB.put("meta",{k:"listes",v:S.listes});await setDirty(true);renderHome()}
async function dirHere(k){
  const v=(($("#dhere")||{}).value||"").trim();if(!v)return;
  if(S.listes.dossier.some(x=>norm(x)===norm(v))){toast("Un dossier porte déjà ce nom dans le classeur.");return}
  try{S.listes.dossier.push(v);S.listes.dossier.sort((a,b)=>a.localeCompare(b,"fr"));S.listes.parent=S.listes.parent||{};S.listes.parent["d:"+v]=k;await dirsSave();toast("Dossier « "+v+" » créé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
async function dirRen(i){
  const old=S.listes.dossier[i],v=(($("#dr"+i)||{}).value||"").trim();if(old==null||!v||v===old)return;
  if(S.listes.dossier.some((x,j)=>j!==i&&norm(x)===norm(v))){toast("Ce nom est déjà pris.");return}
  try{for(const f of S.fiches)if(f.dossier===old){f.dossier=v;await DB.put("fiches",f)}
    S.listes.dossier[i]=v;S.listes.dossier.sort((a,b)=>a.localeCompare(b,"fr"));if(S.pd===old)S.pd=v;
    if(S.listes.ordre){const j=S.listes.ordre.indexOf("d:"+old);if(j>=0)S.listes.ordre[j]="d:"+v}
    {const P=S.listes.parent||{};if(P["d:"+old]!=null){P["d:"+v]=P["d:"+old];delete P["d:"+old]}for(const x in P)if(P[x]==="d:"+old)P[x]="d:"+v}
    await dirsSave();toast("Dossier renommé.")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
let dArm=-1;
async function dirDel(i,btn){
  if(dArm!==i){dArm=i;btn.textContent="Confirmer ?";setTimeout(()=>{if(dArm===i){dArm=-1;btn.textContent="Supprimer"}},3000);return}
  dArm=-1;const old=S.listes.dossier[i];if(old==null)return;
  try{for(const f of S.fiches)if(f.dossier===old){delete f.dossier;afAuto(f);await DB.put("fiches",f)}
    {const P=S.listes.parent||{},up=P["d:"+old]||null;delete P["d:"+old];for(const x in P)if(P[x]==="d:"+old){if(up)P[x]=up;else delete P[x]}}
    S.listes.dossier.splice(i,1);S.listes.ordre=(S.listes.ordre||[]).filter(x=>x!=="d:"+old);if(S.pd===old)S.pd=null;
    await dirsSave();toast("Dossier supprimé (les fiches sont gardées).")}
  catch(e){toast("Échec : "+((e&&e.name)||"erreur"))}
}
/* En-tête : à l'accueil, « Classeur » en grand ; dans un dossier, son nom en titre et une flèche retour ronde à gauche (comme Fichiers).
   Le titre et le bouton retour de la vue ouverte (.dh) sont repris dans l'en-tête. */
function renderHome(){renderList();
  const dh=document.querySelector("#list .dh"),b=$("#hback"),t=$("#htitle");if(!b||!t)return;
  const back=dh&&dh.querySelector("button"),h=dh&&dh.querySelector("h2");
  if(back&&h){b.onclick=()=>back.click();b.style.display="";t.textContent=h.textContent;t.classList.add("in");
    back.style.display="none";h.style.display="none";if(![...dh.children].some(x=>x.style.display!=="none"))dh.style.display="none"}
  else{b.style.display="none";b.onclick=null;t.textContent="Classeur";t.classList.remove("in")}
  document.body.classList.toggle("acc",!(back&&h));/* accueil : gros bouton en bas, heure de la sauvegarde */
  /* Mesures et Calculs : pas de « + Nouvelle fiche », ni la place qui lui est gardée en bas (Gio 31/12) */
  const fi=$("#sheet").style.display!=="none";$("#fab").textContent=fabNom();$("#fab").style.display=S.tst||fi?"none":"";document.body.classList.toggle("sansfab",!!S.tst&&!fi);document.body.classList.toggle("pgv",S.tst==="v"&&!fi);/* page « Variables » (variables.js) */svtShow()}
function qClear(){S.q="";const q=$("#q");if(q)q.value="";renderHome()}
function renderList(){
  saveMark();const el=$("#list");el.style.setProperty("--fd",ICOL[topKey()]||"");
  if(!db){el.innerHTML='<div class="empty">Le stockage du navigateur est indisponible. Ouvre cette page dans Safari (pas en navigation privée).</div>';return}
  /* Barre de recherche seulement dans Procédures, Procédures de dépannage (choix de Gio 19/12) et Mesures (27/12) : elle cherche dans ce dossier */
  if(S.tst==="w"&&!ccTodo().length)S.tst=true;
  const qa=S.auto!=null&&AUTO.find(x=>x[0]===S.auto),qi=$("#q");
  const qm=S.tst===true;if(S.tst==="v"){if(qi){const c=vaCherche();qi.style.display=c?"":"none";qi.placeholder=VAO==="t"?"Un défaut, un mot, M1.2.3…":VAO==="p"?"Une variable du programme…":"Une variable qui a changé…"}el.innerHTML=vaHtml();return}
  if(qi){qi.style.display=qa||qm?"":"none";if(qm)qi.placeholder=S.tk==="k"?"Rechercher un calcul…":"Rechercher une mesure…";if(!qa&&!qm&&S.q){S.q="";qi.value=""}if(qa)qi.placeholder=qa[0]==="Dépannage"?"Rechercher un dépannage, un défaut…":qa[0]==="Expérience"?"Rechercher un défaut, une cause…":"Rechercher une procédure, un mot…"}
  const words=norm(S.q).split(/\s+/).filter(Boolean),base=S.fiches.filter(f=>!f.afinir&&match(f,words));/* fiche « À finir » : seulement dans le dossier À finir */
  if(S.tst==="u"){el.innerHTML=coHtml();return}
  if(S.tst){el.innerHTML=qm?ccList(words):ccTodoH();return}
  if(S.af){const L=S.fiches.filter(f=>f.afinir);if(L.length){/* rangées par type : Gio ne rédige pas pareil une procédure et un dépannage */
    const CL={};L.forEach(f=>{const c=clientOf(f);if(c)(CL[norm(c)]=CL[norm(c)]||["Client : "+capName(c),[]])[1].push(f)});/* fiches client : rangées par nom du client (demandé par Gio 21/12) */
    const GR=AUTO.map(a=>[a[2],L.filter(f=>autoOf(f)===a)]).concat(Object.keys(CL).sort((a,b)=>a.localeCompare(b,"fr")).map(k=>CL[k]),[["Autres fiches",L.filter(f=>!autoOf(f)&&!clientOf(f))]]).filter(g=>g[1].length);
    el.innerHTML=`<div class="dh"><button onclick="goUp('f')">‹ Accueil</button><h2>À finir</h2></div>`+GR.map(([t,F])=>`<div class="k">${esc(t)}</div>`+F.map(f=>cardHtml(f)).join("")).join("");return}S.af=false}
  /* Recherche : liste à plat des fiches trouvées dans ce dossier */
  if(words.length&&qa){const R=byTitle(base.filter(f=>autoOf(f)===qa),words);el.innerHTML=`<div class="dh"><button onclick="qClear()">‹ ${esc(qa[2])}</button><h2>${esc(qa[2])}</h2></div>`+(R.length?R.map(f=>cardHtml(f,eqSub(f))).join(""):'<div class="empty">Aucune fiche ne correspond.</div>');return}
  /* Dossier personnel ouvert : ses sous-dossiers, ses fiches, avec Renommer / Supprimer */
  const PD=S.listes.dossier;if(S.pd!=null&&!PD.includes(S.pd))S.pd=null;
  if(S.pd!=null){const i=PD.indexOf(S.pd),k="d:"+S.pd,L=base.filter(f=>f.dossier===S.pd);
    const SUB=buildFD(base,k),hasSub=SUB.includes('data-key');
    el.innerHTML=`<div class="dh"><button onclick="goUp('d:'+S.pd)">${upLbl(k)}</button><h2>${esc(S.pd)}</h2></div>
    <div class="row" style="margin-bottom:12px"><input id="dr${i}" value="${esc(S.pd)}" onkeydown="if(event.key==='Enter')dirRen(${i})"><button onclick="dirRen(${i})">Renommer</button><button class="d" onclick="dirDel(${i},this)">Supprimer</button></div>`
    +SUB+newHere(k)+(hasSub&&L.length?'<div class="k">Fiches</div>':"")+(L.length?L.map(f=>cardHtml(f)).join(""):'<div class="empty">Aucune fiche dans ce dossier.<br>Touche « '+fabNom()+' » ici, ou ouvre une fiche, « Modifier », et choisis ce dossier dans le menu « Dossier ».</div>');return}
  /* Procédures / Dépannage / Expérience : équipements sur une rangée, fiches juste dessous sur la même page (choix de Gio 28/12, voir autoHtml) */
  if(S.auto!=null){if(qa){const k="a:"+qa[0],L=base.filter(f=>autoOf(f)===qa&&!inSub(f,k)),X=[".eqb",".mqs"].map(c=>{const e=el.querySelector(c);return e?e.scrollLeft:0});
    el.innerHTML=`<div class="dh"><button onclick="goUp('${esc(k)}')">‹ Accueil</button><h2>${esc(qa[2])}</h2></div>`+buildFD(base,k)/* pas de « + Nouveau dossier ici » : tout se range tout seul avec les équipements (choix de Gio) */+autoHtml(L);
    /* rangées qui défilent : elles restent où elles étaient, et le bouton choisi est toujours visible */
    [".eqb",".mqs"].forEach((c,i)=>{const e=el.querySelector(c),o=e&&e.querySelector(".on");if(!e)return;e.scrollLeft=X[i];if(o){const r=o.getBoundingClientRect(),w=e.getBoundingClientRect();if(r.left<w.left)e.scrollLeft-=w.left-r.left+20;else if(r.right>w.right)e.scrollLeft+=r.right-w.right+20}});return}S.auto=null}
  S.eq=null;
  const G={};base.forEach(f=>{const c=clientOf(f);if(!c)return;const k=norm(c);(G[k]=G[k]||{nom:capName(c),f:[]}).f.push(f)});
  /* client dont il ne reste que les photos (nom changé dans la fiche, fiche supprimée ou « À finir ») : son dossier reste visible */
  phKeys().forEach(k=>{if(!G[k])G[k]={nom:clientNom(k),f:[]}});
  const keys=Object.keys(G).sort((a,b)=>G[a].nom.localeCompare(G[b].nom,"fr"));
  /* Navigation : Accueil → Clients → nom du client → fiches rangées par type */
  if(S.client&&S.client!==ALLC&&!G[S.client])S.client=ALLC;
  if(S.client&&S.client!==ALLC){const g=G[S.client],T={};g.f.forEach(f=>{const c=f.categorie||"Autres";(T[c]=T[c]||[]).push(f)});
    if(S.ph&&S.ph.k===S.client){el.innerHTML=phView(g.nom);hydrate(el);return}
    el.innerHTML=`<div class="dh"><button onclick="openClient(ALLC)">‹ Clients</button><h2>${esc(g.nom)}</h2><button data-k="${esc(S.client)}" onclick="clSaveOpen(this.dataset.k)">Enregistrer</button></div>`+phCard(S.client)+Object.keys(T).sort((a,b)=>a.localeCompare(b,"fr")).map(c=>`<div class="k">${esc(c)}</div>`+T[c].map(f=>cardHtml(f)).join("")).join("")+scListe("Scans",scDe(S.client));return}
  if(S.client===ALLC){
    el.innerHTML=`<div class="dh"><button onclick="goUp('c')">‹ Accueil</button><h2>Clients</h2></div>`+buildFD(base,"c")
      +(keys.length?'<div class="fgrid">'+keys.map(k=>ftile(esc(G[k].nom)+(clDone(k)?'<span class="okd" role="img" aria-label="Tout est signé" title="Tout est signé">'+OKV+'</span>':""),plural(G[k].f.length+(phDirs(k).length?1:0)+scDe(k).length,"élément"),"openClient(this.dataset.cl)",` data-cl="${esc(k)}"`)).join("")+'</div>'
        :'<div class="empty">Aucun client pour l’instant.<br>Les rapports (essais sur banc de charge, PV…) où le nom du client est rempli se rangent ici tout seuls.</div>')
      +scListe("Scans à ranger dans un client",scDe(""));return}
  /* Accueil : les trois grands dossiers, les autres dossiers, puis les fiches rangées nulle part (normalement aucune, voir afAuto ; gardé pour qu'une fiche ne soit jamais invisible) */
  const loose=base.filter(f=>!clientOf(f)&&!(f.dossier&&PD.includes(f.dossier))&&!autoOf(f));
  el.innerHTML=buildFD(base,null)+(loose.length?'<div class="k">Autres fiches</div>'+loose.map(f=>cardHtml(f)).join(""):"")
    +(S.fiches.length?"":'<div class="empty">Ton classeur est vide.<br>Touche « + Nouvelle fiche » pour commencer.</div>');
}

/* ---------- 5. FICHE : la « feuille technique » ---------- */
let PREF=null; /* fiche en cours de modification, utilisée pour l'aperçu avant signature du client */
const curS=()=>S.fiches.find(x=>same(x.id,S.cur));/* fiche ouverte à l'écran */
const cur=()=>PREF||curS();/* fiche dont on fabrique le PDF : pendant une sauvegarde, ce n'est pas celle de l'écran. Pour un bouton : toujours curS */
function openSheet(id){S.cur=id;renderSheet();$("#home").style.display="none";$("#sheet").style.display="block";$("#fab").style.display="none";document.body.classList.remove("acc","sansfab","pgv");svtShow();window.scrollTo(0,0)}
function closeSheet(){while(S.back.length){const b=S.back.pop();if(S.fiches.some(x=>same(x.id,b))){openSheet(b);return}}S.cur=null;$("#sheet").style.display="none";$("#home").style.display="block";renderHome()}
function secView(s){
  if(s.form==="isodio")return s.data.on==="1"?`<div class="sec"><h3>${esc(s.titre)}</h3><p>${esc(dioBilan(cur())||"À remplir")}</p></div>`:"";
  if(s.form==="isotrav"){const W=(s.data.w||[]).filter(a=>a.on&&String(a.t||"").trim());return W.length?`<div class="sec"><h3>${esc(s.titre)}</h3><ol class="steps">${W.map(a=>`<li>${esc(a.t)}</li>`).join("")}</ol></div>`:""}
  if(!has(s)||(s.form==="isoprep"&&cur()&&cur().iso===2))return "";
  const phv=L=>L&&L.length?`<div class="ph">${L.map(x=>`${x.cap?`<div>${esc(x.cap)}</div>`:""}<img data-f="${esc(x.rid)}" alt="" onclick="zoom(this.src)">`).join("")}</div>`:"";
  let h=`<div class="sec"><h3>${esc(s.titre)}</h3>`;
  h+=fdata(s).map(([l,v])=>`<div class="kv"><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join("");
  if(s.data&&s.data.sigF)h+=`<div class="k">Signature du formateur</div><img class="sg" src="${esc(s.data.sigF)}" alt="">`;
  if(s.data&&s.data.sigT)h+=`<div class="k">Signature du technicien</div><img class="sg" src="${esc(s.data.sigT)}" alt="">`;
  if(s.data&&s.data.sigC)h+=`<div class="k">Signature du client</div><img class="sg" src="${esc(s.data.sigC)}" alt="">`;
  const R=frows(s);if(R.length)h+=`<div class="tw"><table><tr><th>#</th>${colsOf(s).map(c=>`<th>${esc(c[1])}</th>`).join("")}</tr>${R.map((r,n)=>`<tr><td>${n+1}</td>${colsOf(s).map(([k,,kd])=>`<td>${kd==="cb"?(r[k]?"✓":""):kd==="sig"?(r[k]?`<img src="${esc(r[k])}" alt="" style="height:32px;background:#fff">`:""):esc(r[k]||"")}</td>`).join("")}</tr>`).join("")}</table></div>`;
  if(s.form==="iso")h+=[...new Set((s.rows||[]).map(r=>r.proc).filter(Boolean))].map(id=>procBtn({proc:id})).join("");
  if(s.texte)h+=`<div class="v">${esc(s.texte)}</div>`;
  if(s.items.length)h+=`<ol class="steps">${s.items.map((x,n)=>`<li>${x.ti?`<b>${esc(x.ti)}</b>`:""}${stepView(x)}${procBtn(x)}${phv(x.files)}${(x.subs||[]).map((u,j)=>`<div style="margin-top:8px"><b>${n+1}.${j+1}</b> ${esc(u.t)}</div>${procBtn(u)}${phv(u.files)}`).join("")}</li>`).join("")}</ol>`;
  if(s.files.length)h+=s.type!=="docs"?phv(s.files):s.files.map(x=>`<div class="acts"><button onclick="docDl('${esc(x.fid)}')">📄 ${esc(x.name)}</button></div>`).join("");
  return h+"</div>";
}
function renderSheet(){
  const f=curS();if(!f){closeSheet();return}
  $("#sheet").innerHTML=`<div class="fh"><button class="hback" aria-label="${S.back.length?"Retour à la fiche":"Retour"}" onclick="closeSheet()">${BACKSVG}</button><h2></h2></div>
  <div class="sheet"><h1>${esc(f.titre)}</h1>${okBadge(f)}${f.categorie?`<span class="tag">${esc(f.categorie)}</span> `:""}${tagsHtml(f)}${expSecs(f).map(secView).join("")}${procBtn(f)}</div>${dvHtml(f)}
  <div class="acts"><button onclick="editSheet()">Modifier</button><button onclick="dupSheet()">Dupliquer</button></div>${isoC2Btn(f)?`<div class="acts">${isoC2Btn(f)}</div>`:""}
  <div class="acts"><button class="p" onclick="viewPdf()">Voir le PDF</button><button onclick="savePdf()">Enregistrer le PDF</button></div>
  <div class="acts"><button class="d" onclick="delSheet(this)">Supprimer</button></div>`;
  hydrate($("#sheet"));
}
function zoom(s){$("#bigimg").src=s;$("#big").style.display="flex"}
async function docDl(fid){const r=await DB.get("fichiers",fid);if(r)await dl(r.name||"document",r.blob)}
let armed=null;
async function delSheet(btn){
  const id=S.cur;if(armed!==id){armed=id;btn.textContent=isoSort(curS())||"Confirmer ?";setTimeout(()=>{if(armed===id){armed=null;btn.textContent="Supprimer"}},3000);return}
  armed=null;const f=curS();if(f)await DB.del("fiches",f.id);await load();await cleanup();await setDirty(true);S.back=[];closeSheet();toast("Fiche supprimée.");return true;
}
/* la copie utilise les mêmes photos que la fiche d'origine, sans les enregistrer une 2e fois ; une photo n'est effacée que quand plus aucune fiche ne s'en sert (usedIds) */
let DUP=false;/* touché deux fois de suite : une seule copie */
async function dupSheet(){if(DUP||!cur())return;DUP=true;try{
  const c=JSON.parse(JSON.stringify(cur()));c.id=uid();c.titre+=" (copie)";c.createdAt=c.updatedAt=Date.now();
  for(const s of c.sections){s.id=uid();for(const x of secFiles(s))delete x.src/* l'original reste à la fiche d'origine */}
  /* les photos à placer restent à la fiche d'origine (sauf celles qu'elle n'a pas encore enregistrées, pour ne pas les perdre) */
  {const o=new Set(resIds(S.fiches.find(f=>same(f.id,S.cur))));c.res=resOf(c).filter(x=>!o.has(x.fid));if(!c.res.length)delete c.res}
  await DB.put("fiches",c);await load();await setDirty(true);toast("Fiche dupliquée.");S.cur=c.id;E=JSON.parse(JSON.stringify(c));edOpen();
  }catch(e){toast("Copie impossible : "+((e&&e.name)||"erreur"))}finally{DUP=false}
}
