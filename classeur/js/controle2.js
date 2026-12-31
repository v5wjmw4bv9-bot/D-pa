/* Contrôle d'isolement, feuille 2 : 2e contrôle après travaux (demande de Gio 26/12).
   La 1re feuille n'est jamais modifiée. La 2e est une autre fiche, avec une rubrique « isotrav » :
   data = {src: identifiant de la feuille d'avant, num: 2, 3…, w: [{t, on}] travaux, « on » = coché par Gio}.
   Dans une ligne de mesure, c1 = nom du circuit dans la feuille d'avant. Les valeurs d'avant sont lues dans cette feuille, jamais recopiées. */
const isoTrv=f=>isoD(f,"isotrav");
const isoOrdN=n=>(n===1?"1er":n+"e")+" contrôle";
const isoNum=f=>isoTrv(f).num||1;
const isoPrec=f=>{const s=isoTrv(f).src;return s&&S.fiches.find(x=>same(x.id,s)&&x.iso===2&&!same(x.id,f.id))||null};
const isoSuiv=f=>S.fiches.find(x=>x.iso===2&&isoTrv(x).src&&same(isoTrv(x).src,f.id)&&!same(x.id,f.id));
/* avertissement avant de supprimer une feuille reprise dans le rapport du contrôle suivant ("" sinon) */
const isoSort=f=>{const n=f&&f.iso===2&&isoSuiv(f);return n?"Confirmer ? Elle sortira du rapport du "+isoOrdN(isoNum(n)):""};
/* toutes les feuilles du rapport : 1er contrôle, 2e… jusqu'à celle-ci */
function isoChain(f){const L=[f];for(let p=isoPrec(f);p&&!L.some(x=>same(x.id,p.id));p=isoPrec(p))L.unshift(p);return L}
const isoRate=f=>[isoD(f,"isoconcl").verdict].concat(f.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(rowOn).map(r=>r.res)).some(v=>v==="Non conforme"||v==="À surveiller");
/* bouton sur la feuille enregistrée, seulement si le contrôle n'est pas bon ; s'il est déjà fait, on l'ouvre */
function isoC2Btn(f){if(!isoNew(f))return "";const n=isoSuiv(f);
  return n?`<button onclick="goProc('${esc(n.id)}')">Ouvrir le ${isoOrdN(isoNum(n))}</button>`:isoRate(f)?`<button onclick="isoC2('${esc(f.id)}')">Faire un ${isoOrdN(isoNum(f)+1)}</button>`:""}
/* action « à faire » → travail fait, à cocher. Consignes de sécurité et de fin de contrôle : pas des travaux */
const ISOFAIT={cab:()=>"Câbles de puissance réparés ou remplacés.",cabm:()=>"Câbles de puissance contrôlés à part.",
  insp:t=>t.replace(/^Contrôler les /,"Contrôle des ").replace(/^Contrôler /,"Contrôle de "),net:t=>t.replace(/^Nettoyer et (sécher à chaud|étuver)/,"Nettoyage et séchage à chaud"),
  atel:()=>"Réparation en atelier de bobinage.",sec:t=>/faire tourner/.test(t)?"Séchage en faisant tourner à vide, régulateur débranché.":t.replace(/^Sécher/,"Séchage"),
  chau:()=>"Bobinage réchauffé et séché.",rch:()=>"Résistance de réchauffage remplacée.",cond:t=>/résistance/.test(t)?"Résistance de réchauffage vérifiée et mise en service.":""};
const isoFaits=L=>(L||[]).filter(a=>String(a.t||"").trim()&&(!a.k||ISOFAIT[a.k])).map(a=>({t:a.k&&!a.m?ISOFAIT[a.k](a.t):a.t,on:""})).filter(a=>a.t);
/* nouvelle feuille : client et alternateur repris ; mesures, conditions, conclusion, date et signatures vides */
function isoC2(id){const P=S.fiches.find(x=>same(x.id,id));if(!P)return;quickEnd();pdfClose();S.cur=P.id;
  const f=JSON.parse(JSON.stringify(P)),n=isoNum(P)+1;f.id=uid();f.createdAt=Date.now();["updatedAt","afinir","afauto","res"].forEach(k=>delete f[k]);
  f.titre=String(P.titre||"").replace(/ – \d+e contrôle$/,"")+" – "+isoOrdN(n);f.sections=f.sections.filter(s=>s.form!=="isotrav");
  f.sections.forEach(s=>{s.id=uid();for(const x of secFiles(s))delete x.src;const D=s.data||{};
    if(s.form==="isoident")delete D.hm;
    if(s.form==="isodio")s.data={on:D.on||"",...(D.nb?{nb:D.nb}:{})};
    if(s.form==="isoprep"||s.form==="isoconcl")s.data={};
    if(s.form==="isomes")s.data={meg:D.meg||"",...(D.neu!=null?{neu:D.neu}:{})};
    if(s.form==="sign")["date","sigT","sigC"].forEach(k=>delete D[k]);
    if(s.form==="iso")s.rows.forEach(r=>{r.c1=r.circ;if(r._dg&&isoNb(r.val)==null)r.on="";["val","val10","ip","res","_rm","_dg","_ia","com"].forEach(k=>delete r[k])})});
  const T=newSection("form","Travaux réalisés après le "+isoOrdN(n-1),"isotrav");T.data={src:P.id,num:n,w:isoFaits(isoD(P,"isoconcl").td)};
  f.sections.splice(f.sections.findIndex(s=>s.form==="isoident")+1,0,T);
  E=f;edOpen();toast("Client et alternateur repris. Coche les travaux faits, puis refais les mesures.")}
/* mesure du même circuit dans la feuille d'avant : {t: valeur, res} (valeur à 40 °C quand elle est calculée) */
function isoAv(f,r){const P=isoPrec(f),n=r.c1||r.circ,x=P&&n&&P.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).find(x=>rowOn(x)&&x.circ===n&&isoNb(x.val)!=null);if(!x)return null;
  const v=isoR40(P,x);return {t:v!=null?isoF(v):String(x.val).trim(),c:v!=null,res:x.res||""}}
const isoAvH=(f,r)=>{const a=isoAv(f,r);return a?`<div class="mut fl w">${isoOrdN(isoNum(f)-1)} : ${esc(a.t)} MΩ${a.c?" à 40 °C":""}${a.res?" – "+esc(a.res):""}</div>`:""};
/* circuits en défaut à la feuille d'avant et absents de celle-ci */
function isoOubli(f){const P=isoPrec(f);if(!P)return [];const R=f.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(rowOn);
  return P.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(x=>rowOn(x)&&isoNb(x.val)!=null&&!isoOk(x.res)&&!R.some(r=>(r.c1||r.circ)===x.circ)).map(x=>x.circ)}
/* travaux cochés, dans le PDF */
const isoFait=f=>(isoTrv(f).w||[]).filter(a=>a.on).map(a=>String(a.t||"").trim()).filter(Boolean);
function isoWH(i){const D=E.sections[i].data,L=D.w||[];
  return `<p class="mut">Coche seulement ce qui a vraiment été fait. Une ligne non cochée n’apparaît pas dans le PDF.</p>`+(isoPrec(E)?"":`<p style="margin:6px 0">⚠ La feuille du ${isoOrdN(isoNum(E)-1)} n’est plus dans le classeur : elle ne sera pas dans le PDF.</p>`)
  +L.map((a,n)=>`<div class="row" style="margin:8px 0;align-items:flex-start"><input type="checkbox" aria-label="Travail ${n+1} fait"${a.on?" checked":""} onchange="E.sections[${i}].data.w[${n}].on=this.checked?'1':''" style="width:26px;height:26px;flex:none;margin-top:10px"><textarea class="grow" style="min-width:0;min-height:100px" data-tw="${n}" aria-label="Travail ${n+1}" oninput="E.sections[${i}].data.w[${n}].t=this.value" spellcheck="true" autocorrect="on" lang="fr">${esc(a.t)}</textarea><button class="d" onclick="isoWDel(${i},${n})" aria-label="Supprimer cette ligne">×</button></div>`).join("")
  +`<div class="acts"><button onclick="isoWAdd(${i})">+ Travail</button></div>`}
const isoWShow=i=>{const e=document.getElementById("isotw");if(e)e.innerHTML=isoWH(i)};
function isoWDel(i,n){E.sections[i].data.w.splice(n,1);isoWShow(i);if(isoNew(E))isoAuto({})}
/* ligne ajoutée à la main : cochée d'office, Gio écrit ce qu'il a fait */
function isoWAdd(i){const D=E.sections[i].data;(D.w=D.w||[]).push({t:"",on:"1"});isoWShow(i);const T=document.querySelectorAll("#isotw textarea");T[T.length-1].focus()}
/* Le séchage a suffi (défaut avant, conforme maintenant, sans réparation) : conseils au client pour que l'humidité ne revienne pas (Gio 26/12).
   La cause reste « probable » : la feuille ne peut pas la prouver */
function isoPrecau(G){const P=isoPrec(E),W=isoFait(E);if(G.v!=="Conforme"||!P||!isoRate(P)||!W.some(t=>/s[ée]ch|tourn|étuv/i.test(t))||W.some(t=>/atelier|rebobin|c[âa]bles?.*(r[ée]par|rempla)/i.test(t)))return [];
  const R=isoRch(E),rk=["rech",R?"Laisser la résistance de réchauffage en service quand le groupe est à l'arrêt.":"Si le problème revient, faire installer une résistance de réchauffage dans l'alternateur."];
  return [["cause","L'isolement est redevenu correct après "+(W.some(t=>/tourn/i.test(t))?"avoir fait tourner le groupe":"séchage")+". Cause probable : de l'humidité dans l'alternateur."],
    ...(R?[rk]:[]),
    ["essai","Faire tourner le groupe régulièrement, en charge si possible."],
    ["local","Garder le local (ou le capotage) sec et bien ventilé."],
    ["froid","Refaire un contrôle d'isolement à froid pour confirmer, puis après chaque long arrêt."],...(R?[]:[rk]),
    ["risque","Sans ces précautions, l'isolement peut se dégrader à nouveau, avec un risque de court-circuit et de destruction de l'alternateur."]].map(([k,t])=>({k,t}))}
