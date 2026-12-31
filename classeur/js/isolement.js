/* Contrôle d'isolement, feuille 2 : seuils par constructeur, correction à 40 °C, point de rosée, assistant à l'écran.
   Une fiche sans constructeur (feuille 1, anciennes fiches) garde l'ancien calcul (isoRes). */
/* ip : le stator est non conforme sous cette valeur d'IP (notice Marelli : ne pas faire tourner sous 1,5) ; sinon sous 1 */
/* seuils des notices, valeurs ramenées à 40 °C : Leroy-Somer réf. 5382 fr (5 MΩ minimum au stator, rotor, excitatrice et PMG ; non conforme en dessous, choix de Gio 26/12), Stamford HC (5 en service, 10 neuf), Mecc Alte ECP (5 MΩ minimum), Marelli MJB 160 (30 MΩ à 20 °C = 7,5 à 40 °C, interdit en dessous) */
/* Standard : fiche générique (pas un document REHLKO), mêmes seuils partout, 1 et 5 MΩ (choix de Gio 26/12) */
/* [non conforme sous, conforme à partir de, 1 = strictement au-dessus] en MΩ ; st = stator principal, ro = rotor, excitation, PMG */
/* sec : température de séchage de la notice (sinon 50-80 °C : Marelli 80 au plus, Stamford 90 au plus) ; mrch : isolement minimum de la résistance de réchauffage (Leroy-Somer 5 MΩ, sinon plus de 1 MΩ) */
const ISOK={
  std:{n:"Standard",st:[1,5,1],ro:[1,5,1]},
  ls:{n:"Leroy-Somer",sec:"75 °C maximum",mrch:5,st:[5,5],ro:[5,5]},
  stam:{n:"Stamford",st:[5,10],ro:[5,10],pm:[3,5]},
  mecc:{n:"Mecc Alte",sec:"50-60 °C",st:[5,5],ro:[5,5]},
  mar:{n:"Marelli Motori",ip:1.5,st:[7.5,7.5],ro:[2,5]}};
const ISOETAT=["À froid (avant démarrage)","À chaud (après essai)"];
const isoSec=C=>"("+(C.sec||"50-80 °C")+")";
const fr=x=>String(x).replace(".",",");
const isoD=(f,k)=>(f.sections.find(s=>s.form===k)||{}).data||{};
const isoCt=f=>f&&f.iso===2?ISOK[isoD(f,"isoident").constr]||null:null;
/* fiche avec le choix du constructeur (même pas encore choisi : aucun résultat calculé) */
const isoNew=f=>!!f&&f.iso===2&&isoD(f,"isoident").constr!==undefined;
/* constructeur reconnu dans « Marque / Type » */
const ISOREC=[["ls",/leroy|nidec|\bLSA|\bTAL/i],["stam",/stamford|newage|\b(UC|HC)[IDM]?\s?\d|\bUC[IDM]\b|\bHC[IKM]\b/i],["mecc",/mecc|\bEC[OP]\s?\d/i],["mar",/marelli|\bM[JX]B/i],["std",/kohler|rehlko|sdmo/i]];
/* bobinages auxiliaires d'excitation (AREP, Leroy-Somer), bornes X1-X2 et Z1-Z2 (demande de Gio 30/12) */
const ISOAUX=/auxiliaire.*\b[XZ]1/i;
/* tension nominale : case « Tension (V) », sinon l'ancienne case « Puissance / Tension » */
const isoVn=ID=>String(ID.volt||"").trim()?ID.volt+" V":ID.pt;
/* tension d'essai conseillée. Leroy-Somer : PMG 100 V, auxiliaires 250 V, le reste 500 V (table des notices, identique dans 13 notices). PMG à 500 V seulement si la notice le dit (Stamford HC, table 19 ; Mecc Alte, tous les bobinages) ; sinon 100 V : une tension trop haute peut l'abîmer */
const isoUt=(f,r)=>{const c=r.circ||"",C=isoCt(f);return /^\s*stator principal/i.test(c)?isoUtOf(isoVn(isoD(f,"isoident")))||500:ISOAUX.test(c)?250:/pmg/i.test(c)?(C===ISOK.stam||C===ISOK.mecc?500:100):500};
const isoGrp=r=>{const c=r.circ||"";return /^\s*stator principal/i.test(c)?"st":/c[âa]ble/i.test(c)?"cab":/réchauff/i.test(c)?"rch":ISOAUX.test(c)||/rotor|excit|pmg|polaire|induit|inducteur/i.test(c)?"ro":""};
/* seuils d'une ligne ; pm = PMG quand la notice lui donne ses propres valeurs */
const isoLim=(C,r)=>/pmg/i.test(r.circ||"")&&C.pm||C[isoGrp(r)];
/* mesure saisie : « > 1000 » compte pour 1000, « < 1 » pour un peu moins de 1 */
function isoNb(v){const t=String(v||"").replace(/\s/g,""),x=nb(t.replace(/^[^0-9]+/,""));return x==null?null:/^</.test(t)?x*.999:x}
/* air (point de rosée) et bobinage (correction). À chaud, la température de l'air ne remplace jamais celle du bobinage.
   cond, risque de condensation : bobinage mesuré = à moins de 3 °C du point de rosée ; sinon, d'après l'air seul (ou plus de 80 % d'humidité).
   imp, contrôle non réalisable (Gio 30/12) : bobinage mesuré trop près du point de rosée. Jamais affirmé sans la température du bobinage */
function isoEnv(f){const M=isoD(f,"isomes"),T=nb(M.tamb),H=nb(M.hum),tb=nb(M.tbob),chaud=/chaud/i.test(M.etat||""),hOk=H!=null&&H>0&&H<=100;let R=null;
  if(T!=null&&T>-60&&T<80&&hOk){const a=17.27*T/(237.7+T)+Math.log(H/100);R=237.7*a/(17.27-a)}
  return {T,H,hOk,chaud,imp:R!=null&&tb!=null&&tb-R<3,Tb:tb!=null?tb:chaud?null:T,R,cond:R!=null&&tb!=null?tb-R<3:(R!=null&&T-R<3)||(hOk&&H>80)}}
/* IEEE 43 : coefficient pour ramener à 40 °C. Sous 40 °C : ÷ 2 tous les 10 °C. Au-dessus : le plus sévère entre cette règle et la formule des isolants récents (thermodurcissables, classes F / H), pour ne pas embellir une mesure à chaud */
const isoK40=t=>{const k=Math.pow(2,(t-40)/10);return t>40?Math.min(k,Math.exp(4230*(1/313-1/(t+273)))):k};
/* R40 = R lue × coefficient, bobinages seulement (ni câbles, ni résistance de réchauffage) */
function isoR40(f,r){const g=isoGrp(r),v=isoNb(r.val),t=isoEnv(f).Tb;const C=isoCt(f);return C&&(g==="st"||g==="ro")&&v!=null&&t!=null?v*isoK40(t):null}
const isoF=x=>x==null?"":fr(x<10?Math.round(x*100)/100:x<100?Math.round(x*10)/10:Math.round(x));
const isoLimT=L=>L[0]===L[1]?`≥ ${fr(L[1])} MΩ`:`> ${fr(L[0])} MΩ (recommandé ${L[2]?">":"≥"} ${fr(L[1])} MΩ)`;
function isoIp(r){const v=isoNb(r.val),w=isoNb(r.val10);return v&&w!=null?Math.round(w/v*100)/100:nb(r.ip)}
/* IEEE 43 : au-dessus de 5 000 MΩ à 1 min, valeur à 40 °C, l'IP n'est plus significatif et ne compte pas */
const isoIpOk=(f,r)=>(isoR40(f,r)??isoNb(r.val))<=5000;
function isoSt(f,r){const C=isoCt(f),g=isoGrp(r),v=isoNb(r.val);if(!C||v==null)return "";
  const bob=g==="st"||g==="ro";let L=bob&&!r._sm?isoLim(C,r):null,sm=false;
  if(!L){const N=[...String(r.seuil||"").matchAll(/([0-9]+(?:[.,][0-9]+)?)/g)].map(m=>nb(m[1]));if(!N.length)return "";L=[N[0],N[1]==null?N[0]:N[1]];sm=!/^\s*≥/.test(r.seuil)}
  const x=isoR40(f,r)??v,ip=bob&&isoIpOk(f,r)?isoIp(r):null;
  if(x<L[0]||(sm&&x<=L[0])||(ip!=null&&ip<(g==="st"&&C.ip||1)))return "Non conforme";
  return (L[2]?x<=L[1]:x<L[1])||(ip!=null&&ip<2)?"À surveiller":"Conforme"}
/* résistance de réchauffage : rare sur les groupes (Gio 26/12), donc jamais supposée. Équipé = case cochée dans « Alternateur », ou ligne de mesure cochée */
const isoRchR=f=>f.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(r=>isoGrp(r)==="rch");
const isoRch=f=>isoD(f,"isoident").rch==="1"||isoRchR(f).some(rowOn);
function isoRchSet(el){isoD(E,"isoident").rch=el.checked?"1":"";isoRchR(E).forEach(r=>{r.on=el.checked?"1":""});const y=el.getBoundingClientRect().top;edHtml();if(isoNew(E))isoAuto({});
  const e=document.getElementById("isorch"),b=e&&e.closest(".box");if(b)b.scrollTop+=e.getBoundingClientRect().top-y}
/* Résultat choisi à la main (Gio 30/12) : plus sévère que le calcul, oui (« si je trouve des choses bizarres ») ; meilleur, jamais, ni dans le tableau ni dans la conclusion.
   Une fiche déjà faite n'est corrigée que si on la modifie */
const ISORG={"Conforme":0,"À surveiller":1,"Non conforme":2},isoRg=v=>ISORG[v]??-1;
const isoMieux=(v,c)=>isoRg(v)>=0&&isoRg(v)<isoRg(c);
const isoBloc=c=>toast(c==="Non conforme"?"Sous la limite, la machine ne doit pas démarrer : ça reste « Non conforme ».":"Le résultat ne peut pas être meilleur que le calcul : « "+c+" ».");
/* pire résultat des lignes affichées, calcul compris */
const isoPireR=f=>f.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(r=>rowOn(r)&&isoNb(r.val)!=null).flatMap(r=>[r.res,isoSt(f,r),isoEnv(f).imp?"À surveiller":""]).reduce((a,b)=>isoRg(b)>isoRg(a)?b:a,"");
/* choisi à la main et plus sévère que le calcul */
const isoPlus=(f,r)=>!!r._rm&&isoNb(r.val)!=null&&isoSt(f,r)!==""&&isoRg(r.res)>isoRg(isoSt(f,r));
/* case « Pourquoi ce résultat ? » sous la mesure ; gardée si le calcul devient aussi sévère ensuite */
const isoComOn=(f,r)=>isoPlus(f,r)||(!!r._rm&&isoRg(r.res)>0&&!!String(r.com||"").trim());
const isoComH=(i,n,r)=>`<div class="fl w" id="com-${i}-${n}"${isoComOn(E,r)?"":' style="display:none"'}><span>Pourquoi ce résultat ? (écrit dans Observations)</span><textarea data-s="${i}" data-r="${n}" data-k="com" oninput="ein(this)" placeholder="Ex : trace de brûlure sur une borne" style="min-height:80px" spellcheck="true" autocorrect="on" lang="fr">${esc(r.com||"")}</textarea></div>`;
/* choix interdits grisés dans les menus, case du commentaire montrée ou cachée */
function isoOpt(){if(!isoNew(E))return;const g=(e,c)=>{if(e)[...e.options].forEach(o=>{o.disabled=isoMieux(o.value,c)})};
  E.sections.forEach((s,i)=>{const q=x=>document.querySelector(`#edbody select[data-s="${i}"]${x}`);if(s.form==="isoconcl")g(q('[data-k="verdict"]'),isoPireR(E));
    if(s.form==="iso")s.rows.forEach((r,n)=>{g(q(`[data-r="${n}"][data-k="res"]`),isoSt(E,r));const c=document.getElementById(`com-${i}-${n}`);if(c)c.style.display=isoComOn(E,r)?"":"none";
      if(ISOPHR.test(r.circ||"")||ISOUVW.test(r.circ||"")){const o=document.getElementById(`iso-on-${i}-${n}`);if(o)o.closest(".pal").style.display=isoCache(E,r)?"none":""}
      if(ISOAUX.test(r.circ||"")){const o=document.getElementById(`iso-on-${i}-${n}`);if(o)o.closest(".pal").style.display=isoCt(E)===ISOK.ls||rowOn(r)?"":"none"}})})}
/* feuille commencée avant l'ajout des bobinages auxiliaires : bouton dans l'aide au diagnostic */
const isoAuxNo=f=>isoCt(f)===ISOK.ls&&!f.sections.some(s=>s.form==="iso"&&s.rows.some(r=>ISOAUX.test(r.circ||"")));
function isoAuxAdd(){const s=E.sections.find(x=>x.form==="iso");if(!s||!isoAuxNo(E))return;const k=s.rows.findIndex(r=>/pmg|réchauff|c[âa]ble/i.test(r.circ||""));
  s.rows.splice(k<0?s.rows.length:k,0,...ISOROWS2.filter(q=>ISOAUX.test(q[0])).map(q=>({circ:q[0],ut:"250",val:"",seuil:"",res:"",on:"1"})));edHtml();isoAuto({});toast("Bobinages auxiliaires X1-X2 et Z1-Z2 ajoutés au tableau.")}
/* nom de la mesure écrit au client : « Stator principal : Phase U » */
const isoNomC=r=>/phase [uvw] \/ masse\s*$/i.test(r.circ||"")?r.circ.trim():String(r.circ||"Mesure").replace(/\s*\/\s*(masse.*|\(.*)$/i,"").trim();
/* commentaires recopiés dans Observations, une ligne par mesure : D.coms = dernières lignes écrites. Une ligne que Gio a retouchée dans Observations reste telle quelle tant que le commentaire ne change pas */
function isoComs(i){const D=E.sections[i].data,V=D.coms||[],N=[];let L=String(D.obs||"").split("\n");
  E.sections.forEach(s=>{if(s.form==="iso")s.rows.forEach(r=>{const t=String(r.com||"").replace(/\s+/g," ").trim();if(!t||!rowOn(r)||!isoComOn(E,r))return;
    const b=isoNomC(r);let p=b,n=1;while(N.some(a=>a.p===p))p=b+" ("+(++n)+")";N.push({p,t:p+" – "+r.res+" : "+t})})});
  if(JSON.stringify(N)===JSON.stringify(V))return;
  V.forEach(o=>{if(!N.some(a=>a.p===o.p))L=L.filter(x=>x!==o.t)});
  N.forEach(a=>{const o=V.find(x=>x.p===a.p);if(o&&o.t===a.t)return;let k=o?L.indexOf(o.t):-1;if(k<0)k=L.findIndex(x=>x.startsWith(a.p+" – "));if(k>=0)L[k]=a.t;else{if(L.length===1&&!L[0].trim())L=[];L.push(a.t)}});
  D.coms=N;D.obs=L.join("\n");const e=document.querySelector(`#edbody textarea[data-s="${i}"][data-k="obs"]`);if(e&&e.value!==D.obs)e.value=D.obs}
/* recalcule toute la feuille ouverte et met l'écran à jour sans perdre le champ en cours de saisie */
function isoAll(){if(!isoNew(E))return;const C=isoCt(E)||{};
  E.sections.forEach((s,si)=>{if(s.form!=="iso")return;s.rows.forEach((r,ri)=>{const g=isoGrp(r),put=(k,v)=>{if(r[k]===v)return;r[k]=v;const e=document.querySelector(`#edbody [data-s="${si}"][data-r="${ri}"][data-k="${k}"]`);if(e&&e!==document.activeElement)e.value=v};
    if((g==="st"||g==="ro")&&!r._sm)put("seuil",C[g]?isoLimT(isoLim(C,r)):"");
    if(g==="rch"&&!r._sm)put("seuil",C.mrch?"≥ "+C.mrch+" MΩ":"> 1 MΩ");
    const aux=ISOAUX.test(r.circ||""),vide=isoNb(r.val)==null;/* tension jamais changée après une mesure : elle a été faite à la tension affichée */
    if((aux||/pmg/i.test(r.circ||""))&&!r._um&&vide)put("ut",String(isoUt(E,r)));
    if(aux&&vide){const on=C===ISOK.ls&&!r._off?"1":"";if((r.on||"")!==on){r.on=on;const c=document.getElementById(`iso-on-${si}-${ri}`);if(c){c.checked=!!on;c.closest(".pal").querySelector(".g").style.display=on?"":"none"}}}
    if(isoNb(r.val)&&isoNb(r.val10)!=null){put("ip",fr(isoIp(r)));r._ia=1}else if(r._ia){put("ip","");delete r._ia}/* IP calculé : effacé si une des deux mesures est effacée */
    const st=isoSt(E,r),bl=r._rm&&isoMieux(r.res,st);if(bl){delete r._rm;isoBloc(st)}
    if(!r._rm)put("res",st);if(bl){const e=document.querySelector(`#edbody [data-s="${si}"][data-r="${ri}"][data-k="res"]`);if(e)e.value=st}
    const m=document.getElementById(`r40-${si}-${ri}`);if(m)m.textContent=isoR40T(E,r)})});
  const p=document.getElementById("isoassist");if(p)p.innerHTML=isoAssistH();const q=document.getElementById("isosech");if(q&&q.dataset.h!==isoSecH(E))q.innerHTML=q.dataset.h=isoSecH(E);ptShow();isoOpt()}
const isoR40T=(f,r)=>{if(isoNew(f)&&!isoCt(f)&&isoNb(r.val)!=null)return "⚠ Choisis le constructeur dans « Alternateur » : sans lui, pas de seuil ni de résultat.";const x=isoR40(f,r);return x==null?"":"Valeur à 40 °C : "+isoF(x)+" MΩ"};
/* Saisie dont la conclusion n'est pas encore recalculée. L'iPhone peut laisser le champ ouvert quand on touche « Enregistrer » : le calcul est alors fait à ce moment-là (isoFlush) */
let ISOP=null;
/* constructeur choisi en haut, puis sa référence seule dessous (Gio 30/12) ; « Standard » : marque et modèle s'écrivent ensemble dans « Référence », et le PDF n'affiche que ça.
   La marque choisie n'est jamais répétée devant la référence (anciennes fiches « Leroy-Somer LSA 49.3 ») */
const ISOREF={ls:["LSA 49.3",/^leroy[\s-]*somer(?![\wÀ-ÿ])[\s\-–/:,]*/i],stam:["HCI 544",/^stamford(?![\wÀ-ÿ])[\s\-–/:,]*/i],mecc:["ECO 38",/^mecc[\s-]*alte(?![\wÀ-ÿ])[\s\-–/:,]*/i],mar:["MJB 250",/^marelli(\s+motori)?(?![\wÀ-ÿ])[\s\-–/:,]*/i]};
const isoRefL=c=>c==="std"?"Référence (marque et modèle)":`Référence (ex : ${(ISOREF[c]||ISOREF.ls)[0]})`;
const isoRefP=ID=>{const x=ISOREF[ID.constr],t=String(ID.type||"").trim();return x?[["Constructeur",ISOK[ID.constr].n],["Référence",t.replace(x[1],"")]]:ID.constr==="std"?[["Référence",t]]:[["Constructeur",""],["Marque / Type",t]]};
function isoRefMaj(c){const e=document.querySelector('#edbody [data-k="type"]');if(e)e.closest(".fl").querySelector("span").textContent=isoRefL(c)}
function isoFlush(){const d=ISOP;if(!d||!isoNew(E))return;if(d.k==="pt"||d.k==="volt")isoUtAll();isoAuto(d)}
/* après une saisie : un résultat ou un seuil choisi à la main est gardé ; une nouvelle mesure relance le calcul */
function isoMaj(d){if(!isoNew(E))return;ISOP={k:d.k};const s=E.sections[d.s],r=d.r!=null&&s&&s.form==="iso"?s.rows[d.r]:null;
  if(r){if(d.k==="res"){if(r.res)r._rm=1;else delete r._rm}if(d.k==="seuil"){if(String(r.seuil||"").trim())r._sm=1;else delete r._sm}if(d.k==="val"||d.k==="val10")delete r._rm;if(d.k==="ip")delete r._ia}
  if(d.k==="constr"){s.data._ca=0;isoRefMaj(s.data.constr)}if(d.k==="verdict")s.data._vm=s.data.verdict?1:0;
  isoAll()}
/* À la sortie d'un champ (jamais pendant la frappe) : constructeur reconnu, contrôles en plus si le stator est en défaut, conclusion et texte écrits seuls */
document.addEventListener("change",e=>{if(isoNew(E)&&e.target.closest&&e.target.closest("#edbody"))isoAuto(e.target.dataset||{})});
function isoAuto(d){ISOP=null;const ID=isoD(E,"isoident");
  if(d.k==="type"&&(!ID.constr||ID._ca)){const m=ISOREC.find(([,x])=>x.test(ID.type||"")),v=m?m[0]:"";if(v!==ID.constr){ID.constr=v;ID._ca=1;const s=document.querySelector('#edbody [data-k="constr"]');if(s)s.value=v;isoRefMaj(v);if(v)toast("Constructeur reconnu : "+ISOK[v].n)}}
  /* référence d'une autre marque que celle choisie : on prévient, sans rien changer */
  if((d.k==="type"||d.k==="constr")&&ISOK[ID.constr]){const m=ISOREC.find(([,x])=>x.test(ID.type||""));if(m&&m[0]!==ID.constr)toast(`⚠ Cet alternateur ressemble à un ${ISOK[m[0]].n} : vérifie le constructeur choisi.`)}
  isoAll();if(!isoCt(E))return;let G=isoDiag(E),n=0;
  E.sections.forEach((s,si)=>{if(s.form!=="iso")return;s.rows.forEach((r,ri)=>{if(r._dg&&rowOn(r)&&isoNb(r.val)==null&&ISORCH.test(r.circ||"")){r.on="";delete r._dg;const c=document.getElementById(`iso-on-${si}-${ri}`);if(c){c.checked=false;c.closest(".pal").querySelector(".g").style.display="none"}return}/* cochée toute seule avant le 31/12, jamais remplie */
    if(!isoDGL(E).some(x=>x.test(r.circ||"")))return;
    const on=G.def&&!rowOn(r)&&!r._off,off=!G.def&&r._dg&&rowOn(r)&&isoNb(r.val)==null;if(!on&&!off)return;r.on=on?"1":"";if(on){r._dg=1;n++}else delete r._dg;
    const c=document.getElementById(`iso-on-${si}-${ri}`);if(c){c.checked=on;c.closest(".pal").querySelector(".g").style.display=on?"":"none"}})});
  if(n)toast("Stator en défaut : "+n+(n>1?" contrôles ajoutés.":" contrôle ajouté."));
  G=isoDiag(E);const i=E.sections.findIndex(s=>s.form==="isoconcl");if(i>=0){const D=E.sections[i].data;
    const pr=isoPireR(E);if(D._vm&&isoMieux(D.verdict,pr)){D._vm=0;isoBloc(pr)}
    if(!D._vm&&(D.verdict||"")!==G.v){D.verdict=G.v;const s=document.querySelector(`#edbody [data-s="${i}"][data-k="verdict"]`);if(s)s.value=G.v}
    if(!D.auto||String(D.obs||"").includes(D.auto))isoObsPut(i,G.v||!G.fait.length?G.txt:"");isoComs(i);isoTdMaj(i,G);if(isoPrec(E))isoTdMaj(i,G,"pc")}
  isoAll()}
const isoSelH=(i,k,v,O)=>`<select data-s="${i}" data-d="1" data-k="${k}" onchange="ein(this)">${O.map(([a,l])=>`<option value="${esc(a)}"${a===(v||"")?" selected":""}>${esc(l)}</option>`).join("")}</select>`;
/* ---- Point neutre (Gio 30/12) : isomes.neu = "c" : case « Neutre couplé » cochée ; tout le reste = découplé, l'état normal ----
   Couplé : la mesure U+V+W passe en premier ; phase par phase et entre phases sont décochées et cachées, car il faut ouvrir le neutre pour les faire.
   Les valeurs déjà tapées restent dans les lignes ; r._nu = coche d'avant, remise si on revient à « découplé ». Choix pour la saisie seulement : rien de plus dans le PDF (Gio) */
const ISOPHR=/phase [uvw]\b/i,ISOUVW=/U ?\+ ?V ?\+ ?W \/ masse/i;
const isoNeuC=f=>f.iso===2&&isoD(f,"isomes").neu==="c";
const isoNeuH=D=>`<div class="pal"><b>Point neutre</b><label style="display:flex;align-items:center;gap:10px;margin:8px 0"><input type="checkbox" id="isoneu" style="width:22px;height:22px;flex:none"${D.neu==="c"?" checked":""} onchange="isoNeuSet(this.checked?'c':'d')"><span style="flex:1;text-align:left">Neutre couplé</span></label></div>`;
function isoNeuSet(v){const M=isoD(E,"isomes"),av=M.neu==="c",c=v==="c";M.neu=v;let n=0;
  if(c!==av)E.sections.forEach(s=>{if(s.form!=="iso")return;
    if(c&&!s.rows.some(r=>ISOUVW.test(r.circ||""))){const q=ISOROWS2.find(q=>ISOUVW.test(q[0]));s.rows.unshift({circ:q[0],ut:String(isoUt(E,{circ:q[0]})),val:"",seuil:"",res:"",on:""})}
    s.rows.forEach(r=>{const p=ISOPHR.test(r.circ||"");if(!p&&!ISOUVW.test(r.circ||""))return;
      if(c){r._nu=rowOn(r)?"1":"";r.on=p?"":"1";if(p&&isoNb(r.val)!=null)n++}else{r.on=r._nu||"";delete r._nu;if(!p&&!rowOn(r)&&isoNb(r.val)!=null)n++}})});
  const e0=document.getElementById("isoneu"),y=e0?e0.getBoundingClientRect().top:0;edHtml();if(isoNew(E))isoAuto({});
  const e=document.getElementById("isoneu"),b=e&&e.closest(".box");if(b)b.scrollTop+=e.getBoundingClientRect().top-y;
  if(n)toast(c?"Mesures phase par phase gardées, mais absentes du rapport.":"Mesure U+V+W gardée, mais absente du rapport.")}
/* contrôle ajouté tout seul quand le stator est en défaut : les câbles */
const isoDGL=()=>ISODG.filter(x=>x.test("Câbles de puissance"));
/* stator (Gio 31/12, « on utilise jamais tout ça ») : couplé = U+V+W seul ; découplé = les trois « Phase U / (V+W à la masse) ».
   Les lignes pour chercher un défaut (vers la masse seule, entre phases) restent cachées et décochées ; un bouton les montre (isomes.rech), et une ligne cochée se voit toujours */
const ISORCH=/phase [uvw] \/ (masse\s*$|phase)/i;
const isoCache=(f,r)=>{const c=r.circ||"";return isoNeuC(f)?ISOPHR.test(c):!rowOn(r)&&(ISOUVW.test(c)||(ISORCH.test(c)&&!isoD(f,"isomes").rech))};
function isoRechOn(){E.sections.forEach(s=>{if(s.form!=="iso")return;ISOROWS2.filter(q=>ISORCH.test(q[0])&&!s.rows.some(r=>String(r.circ||"").toLowerCase()===q[0].toLowerCase())).forEach(q=>s.rows.push({circ:q[0],ut:String(isoUt(E,{circ:q[0]})),val:"",seuil:"",res:"",on:""}));s.rows=isoOrd(s.rows)});
  isoD(E,"isomes").rech="1";edHtml();isoAuto({});toast("Mesures ajoutées au tableau : coche seulement celles que tu fais.")}
/* le clavier décimal de l'iPhone n'a pas de signe moins */
function isoSign(b){const e=b.parentNode.querySelector("input"),v=e.value.trim();if(!v)return;e.value=v[0]==="-"?v.slice(1):"-"+v;ein(e);isoFlush()}
function isoTIn(e){const m=/^\s*-/.test(e.value);let v=e.value.replace(/[^0-9.,]/g,"");v=(m?"-":"")+v.replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==e.value)e.value=v;ein(e)}
function isoMesH(i,D,fl){const t=(k,l)=>`<div class="fl"><span>${l}</span><div class="isot"><input inputmode="decimal" data-s="${i}" data-d="1" data-k="${k}" value="${esc(D[k]||"")}" oninput="isoTIn(this)"><button onclick="isoSign(this)" aria-label="Changer le signe">±</button></div></div>`;
  return `<div class="pal"><b>Appareil de mesure</b><div class="g">${fl[0]}<div class="fl w"><span>État machine</span>${isoSelH(i,"etat",D.etat,[["","—"]].concat(ISOETAT.map(x=>[x,x])))}</div>${t("tamb","Température de l’air (°C)")}${fl[2]}${ptH(i,D,t("tbob","Température du bobinage (°C)"))}</div><p class="mut">Bobinage laissé vide = même température que l’air. Si le moteur est préchauffé, mesure le bobinage : il peut être plus chaud. À chaud, après un essai, il faut toujours le mesurer.</p><div id="isosech">${isoSecH(E)}</div></div>${isoNeuH(D)}`}
/* Séchage avant l'essai (Gio 30/12 : une seule feuille, juste un commentaire) : isomes.sech garde « bobinage;point de rosée » d'avant séchage, pour la phrase écrite dans Observations */
const isoSecT=f=>{const [b,r]=String(isoD(f,"isomes").sech||"").split(";");return r?"Risque de condensation avant l'essai (bobinage "+b+" °C, point de rosée "+r+" °C). Séchage réalisé, ":""};
function isoSecH(f){const M=isoD(f,"isomes"),V=isoEnv(f);if(!V.imp&&!M.sech)return "";
  return `${V.imp?`<p style="margin:8px 0">⚠ Bobinage trop près du point de rosée (${fr(Math.round(V.R*10)/10)} °C) : contrôle non réalisable. Il faut sécher avant.</p>`:""}<label style="display:flex;align-items:center;gap:10px;margin:8px 0"><input type="checkbox" id="isosec" style="width:22px;height:22px;flex:none"${M.sech?" checked":""} onchange="isoSecSet(this.checked)"><span style="flex:1;text-align:left">Séchage fait</span></label>${M.sech?`<p class="mut">Relève à nouveau l’air, l’humidité et le bobinage, puis fais toutes les mesures.</p>`:""}`}
function isoSecSet(v){const M=isoD(E,"isomes"),V=isoEnv(E);if(v&&V.imp)M.sech=fr(V.Tb)+";"+fr(Math.round(V.R*10)/10);else delete M.sech;isoAuto({})}
/* ligne « Phase U / (V+W à la masse) », ou « Phase U / Masse (…) » dans les fiches d'avant */
const isoPh=q=>new RegExp("phase "+q+" \\/ (masse )?\\(","i");
/* ligne « Phase U / Masse » : une phase seule, les deux autres libres (Gio 30/12, en option) */
const isoMs=q=>new RegExp("phase "+q+" \\/ masse\\s*$","i");
/* lignes de diagnostic proposées si le stator principal est en défaut */
const ISODG=[isoPh("U"),isoPh("V"),isoPh("W"),isoMs("U"),isoMs("V"),isoMs("W"),/c[âa]bles de puissance/i,/phase u \/ phase v/i,/phase v \/ phase w/i,/phase u \/ phase w/i];
/* phases basses et paires de phases basses, parmi les contrôles faits */
function isoBas(fait){const bad=x=>{const r=fait.find(r=>x.test(r.circ||""));return !!r&&!isoOk(r.res)};
  const Q=["U","V","W"];return {K:Q.filter(q=>bad(isoPh(q))||bad(isoMs(q))),C:Q.filter(q=>bad(isoPh(q))),M:Q.filter(q=>bad(isoMs(q))),P2:[["U","V"],["V","W"],["U","W"]].filter(([a,b])=>bad(new RegExp("phase "+a+" \\/ phase "+b,"i")))}}
/* où est le défaut, d'après les contrôles déjà faits. Les deux autres phases étant à la masse, deux phases basses = défaut vers la masse ou entre elles */
function isoLoc(fait){const get=x=>fait.find(r=>x.test(r.circ||"")),bad=r=>r&&!isoOk(r.res),T=[],{C:K,M,P2:E2}=isoBas(fait),ph=L=>(L.length>1?"les phases ":"la phase ")+L.join(L.length>2?", ":" et ");
  if(bad(get(/c[âa]bles de puissance/i)))T.push("Défaut sur les câbles de puissance.");
  /* phases mesurées seules : basse seule = vers la masse ; bonne seule mais basse avec les deux autres à la masse = entre phases */
  if(M.length===3)T.push("Les trois phases sont basses vers la masse : humidité ou saleté probable.");
  else if(M.length)T.push("Défaut vers la masse sur "+ph(M)+".");
  else if(K.length&&K.every(q=>get(isoMs(q))))T.push("Défaut probable entre phases : "+ph(K)+(K.length>1?" sont bonnes":" est bonne")+" vers la masse en mesure séparée.");
  else if(["U","V","W"].every(q=>get(isoPh(q)))&&K.length)T.push(K.length===3?"Les trois phases sont basses : humidité ou saleté probable.":K.length===2?"Défaut sur les phases "+K.join(" et ")+" : vers la masse ou entre elles.":"Défaut localisé sur la phase "+K[0]+".");
  if(E2.length)T.push("Isolement faible entre "+E2.map(q=>q.join(" et ")).join(", puis entre ")+".");
  return T.length?T.join(" ")+" ":""}
const isoNom=r=>r.circ.replace(/\s*\/\s*Masse.*/i,"").replace(/\s*\(.*?\)/g,"").trim().toLowerCase().replace(/\b(pmg|x1|x2|z1|z2)\b/g,x=>x.toUpperCase());
/* nom court, dans les alertes à l'écran */
const isoNom0=c=>String(c||"").replace(/^\s*stator principal\s*:\s*/i,"").replace(/\s*\/?\s*\(.*/,"");
const isoOk=r=>!r||r==="Conforme";
function isoDiag(f){const C=isoCt(f),RC=isoRch(f),V=isoEnv(f),R=f.sections.filter(s=>s.form==="iso").flatMap(s=>s.rows).filter(rowOn),fait=R.filter(r=>isoNb(r.val)!=null),B=fait.filter(r=>C[isoGrp(r)]),A=fait.filter(r=>!C[isoGrp(r)]),
    pire=L=>L.some(r=>r.res==="Non conforme")?2:L.some(r=>r.res==="À surveiller")?1:0,x=r=>isoR40(f,r)??isoNb(r.val),st=B.filter(r=>isoGrp(r)==="st"),ro=B.filter(r=>isoGrp(r)==="ro"),p=pire(B),N=[],mq=R.length-fait.length;
  const tM=B.length&&V.Tb==null,seuil=[["st",st,"stator"],["ro",ro,"rotor / excitation"]].filter(([,L])=>pire(L)).map(([,L,n])=>{const l=L.filter(r=>!isoOk(r.res)).map(r=>isoLim(C,r)).sort((a,b)=>b[1]-a[1])[0];return (l[2]?"plus de ":"au moins ")+fr(l[1])+" MΩ ("+n+")"}).join(", ");let c="",t="",v="";
  if(!fait.length)t="Saisis les mesures : la décision s’affiche ici.";
  else if(p===2){c="nc";v="Non conforme";t="NON CONFORME — Interdiction de démarrer. "+isoLoc(fait)+"Débrancher les câbles de puissance et refaire la mesure. Si le défaut persiste : nettoyer et sécher à chaud "+isoSec(C)+". Valeur attendue : "+seuil+"."}
  else if(p===1){c="as";v="À surveiller";t=B.some(r=>r.res==="À surveiller"&&x(r)<=1)?"À SURVEILLER — "+isoLoc(fait)+"Humidité probable et mesure trop basse (1 MΩ ou moins) : ne pas faire tourner. Sécher à l’air chaud"+(RC?" ou avec la résistance de réchauffage":"")+", puis refaire les mesures.":A.some(r=>isoGrp(r)==="cab"&&!isoOk(r.res))?"À SURVEILLER — "+isoLoc(fait)+"Humidité probable et câbles de puissance en défaut : ne pas faire tourner. Réparer les câbles, sécher, puis refaire les mesures.":"À SURVEILLER — "+isoLoc(fait)+"Humidité probable. Faire tourner le groupe à vide 15 à 30 min, régulateur débranché, pour sécher, puis refaire les mesures."}
  else if(pire(A)){c="nc";v="Non conforme";t="Bobinages conformes, mais défaut sur : "+A.filter(r=>!isoOk(r.res)).map(isoNom).join(", ")+". À débrancher et à réparer avant de remettre en service."}
  else if(!B.length)t="Aucune mesure de bobinage pour le moment.";
  else if(mq)t="Mesures conformes pour le moment. Il reste "+mq+" ligne(s) cochée(s) à mesurer.";
  else if(tM||V.R==null)t="Mesures conformes, à confirmer : saisis la température et l’humidité.";
  else if(V.cond){c="as";v="Conforme";t="CONFORME, mais air humide — "+(RC?"Mettre la résistance de réchauffage en marche et refaire":"Garder le groupe au sec et refaire")+" les mesures s’il reste à l’arrêt."}
  else{c="ok";v="Conforme";t="CONFORME — Isolement correct, aucun séchage nécessaire."}
  /* bobinage seulement « à surveiller », mais câbles ou réchauffage non conformes : la fiche est non conforme */
  if(p===1&&pire(A)===2){c="nc";v="Non conforme";t="NON CONFORME — Ne pas remettre en service. "+isoLoc(fait)+"À réparer : "+A.filter(r=>!isoOk(r.res)).map(isoNom).join(", ")+". Bobinages à surveiller : humidité probable. Sécher, puis refaire les mesures."}
  /* bobinages : seulement des résultats durcis à la main. Le classeur ne connaît pas la raison : ni humidité supposée, ni séchage, elle est dans le commentaire */
  const main=p>0&&!pire(A)&&B.filter(r=>!isoOk(r.res)).every(r=>isoPlus(f,r)),mt=main?v.toUpperCase()+" — "+(p===2?"Ne pas remettre en service. ":"")+"Décision du technicien après vérification : "+B.filter(r=>!isoOk(r.res)).map(isoNomC).join(" ; ")+".":"";if(main)t=mt;
  /* bobinage trop près du point de rosée : la phrase s'écrit dans Observations, et des mesures bonnes ne donnent pas « Conforme » */
  const ip3=V.imp?"Risque de condensation (bobinage "+fr(V.Tb)+" °C, point de rosée "+fr(Math.round(V.R*10)/10)+" °C) : ":"",ph=!V.imp?"":ip3+(fait.length?"mesures non fiables, à refaire après séchage.":"contrôle d'isolement non réalisable dans ces conditions. À faire après séchage."),seul=V.imp&&!!fait.length&&!p&&!pire(A);
  if(V.imp&&!fait.length){c="nc";t=ph}else if(seul){c="as";v="À surveiller";t="À SURVEILLER — "+ph}else if(V.imp)t+=" "+ph;
  const uni=x=>x.replace("humidité ou saleté probable. Humidité probable","humidité ou saleté probable");t=uni(t);/* pas deux fois la même chose */
  if(isoUtOf(isoVn(isoD(f,"isoident")))>500)N.push("Alternateur de 1 000 V ou plus : ces valeurs sont prévues pour la basse tension, suis la notice du constructeur.");
  if(C===ISOK.stam&&/\bP\s?80/i.test(isoD(f,"isoident").type||""))N.push("Stamford P80 : ces valeurs ne conviennent pas. Sa notice demande de mesurer le rotor sous 1 000 V DC : 200 MΩ sur une machine neuve, 100 MΩ sur une machine déjà en service.");
  if(p&&mq)N.push("Contrôles encore à faire : "+R.filter(r=>isoNb(r.val)==null).map(r=>isoNom0(r.circ)).join(", ")+".");
  if(isoFait(f).some(t=>/tourn/i.test(t))&&nb(isoD(f,"isomes").tbob)==null)N.push("Le groupe a tourné, le bobinage est chaud : choisis « À chaud » et saisis la température du bobinage.");
  if(isoPrec(f)&&isoD(isoPrec(f),"isoconcl").verdict==="Non conforme"&&isoFait(f).some(t=>/tourn/i.test(t)))N.push("Le contrôle d’avant était non conforme : dans ce cas, il ne faut pas faire tourner le groupe pour le sécher.");
  const ob=isoOubli(f);if(ob.length)N.push("En défaut au "+isoOrdN(isoNum(f)-1)+" et pas remesuré : "+ob.map(isoNom0).join(", ")+".");
  if(V.cond&&!V.imp)N.push("Air trop humide : risque de condensation sur les bobinages."+(nb(isoD(f,"isomes").tbob)==null?" Mesure la température du bobinage pour savoir si le contrôle est possible.":"")+(RC?" Vérifier la résistance de réchauffage.":""));
  if(V.H!=null&&!V.hOk)N.push("Humidité à corriger : elle doit être entre 1 et 100 %.");
  if(tM)N.push(V.chaud?"À chaud, saisis la température du bobinage : sans elle, le calcul à 40 °C n’est pas fait.":"Saisis la température : sans elle, le calcul à 40 °C n’est pas fait.");
  /* appareil au maximum aux deux mesures : l'IP calculé (1) ne veut rien dire */
  if(B.some(r=>isoNb(r.val)>=1000&&isoNb(r.val)===isoNb(r.val10)&&isoIpOk(f,r)))N.push("Même valeur à 1 min et à 10 min : si ton appareil était au maximum, laisse la mesure à 10 min et l’IP vides.");
  const mm=fait.filter(r=>r._rm&&r.res!==isoSt(f,r)),sc=mm.filter(r=>isoPlus(f,r)&&!String(r.com||"").trim());if(mm.length)N.push("Résultat choisi à la main, différent du calcul : "+mm.map(r=>r.circ).join(" ; ")+"."+(sc.length?" Écris pourquoi sous la mesure : "+sc.map(r=>isoNom0(r.circ)).join(", ")+".":""));
  const rg={"Conforme":0,"À surveiller":1,"Non conforme":2}[isoD(f,"isoconcl").verdict],pt=Math.max(p,pire(A));if(rg!=null&&rg<pt)N.push("La conclusion choisie en bas (« "+isoD(f,"isoconcl").verdict+" ») est meilleure que les résultats du tableau.");
  const mot=L=>["conforme","à surveiller","non conforme"][pire(L)],E1=[];if(V.T!=null)E1.push("air "+fr(V.T)+" °C");if(V.Tb!=null&&V.Tb!==V.T)E1.push("bobinage "+fr(V.Tb)+" °C");if(V.hOk)E1.push("humidité "+fr(V.H)+" %");
  const et=isoD(f,"isomes").etat,G=[];if(st.length)G.push("stator principal "+mot(st));if(ro.length)G.push("rotor / excitation "+mot(ro));if(A.length)G.push("câbles / auxiliaires "+mot(A));
  /* dans Observations : le constat seul, les actions sont dans la liste « À faire » */
  const sec=V.imp?"":isoSecT(f);
  if(sec)t=t.replace(", aucun séchage nécessaire."," après séchage.");
  const ct=seul?t:main?mt:c==="nc"&&p===2?"NON CONFORME — Interdiction de démarrer. "+isoLoc(fait).trim():c==="as"&&p===1?"À SURVEILLER — "+isoLoc(fait)+"Humidité probable.":c==="nc"&&p===1?"NON CONFORME — Ne pas remettre en service. "+isoLoc(fait)+"Bobinages à surveiller, humidité probable.":v==="Conforme"&&V.cond?"CONFORME, mais air humide.":t;
  const tete=(isoNum(f)>1?isoOrdN(isoNum(f)):"Contrôle")+(et?" "+et.replace(/^À/,"à").replace(/\s*\(.*/,""):"")+(E1.length?" : "+E1.join(", "):"")+".",txt=!fait.length?(ph||sec?tete+"\n"+(ph||sec+"contrôle à faire."):""):tete+" Valeurs de référence "+C.n+(!B.length||tM?"":", résultats calculés à 40 °C")+" : "+G.join(" ; ")+"."+(c?"\n"+uni(ct.trim()):"")+(V.imp?(seul?"":" "+ph):V.cond?" Risque de condensation sur les bobinages.":"")+(sec?"\n"+sec+"puis contrôle effectué.":"");
  return {C,V,N,c,v,t,txt,fait,p,seuil,main,def:st.some(r=>/masse/i.test(r.circ)&&!/phase . \/ phase/i.test(r.circ)&&!isoOk(r.res)&&!isoPlus(f,r)),R}}
function isoAssistH(){if(!isoCt(E))return `<b>Aide au diagnostic</b><p style="margin:6px 0">⚠ Choisis d’abord le constructeur dans « Alternateur » : sans lui, aucun résultat n’est calculé.</p>`;
  const G=isoDiag(E),V=G.V,D=isoD(E,"isoconcl"),man=isoDGL(E).some(x=>!G.R.some(r=>x.test(r.circ||""))),col={nc:"#b91c1c",as:"#b45309",ok:"#15803d"}[G.c]||"var(--line)",det=D.auto&&!String(D.obs||"").includes(D.auto);
  return `<b>Aide au diagnostic</b><p class="mut" style="margin:4px 0">À l’écran seulement, absent du PDF. ${V.R!=null?`Risque de condensation si le bobinage descend à <b>${fr(Math.round(V.R*10)/10)} °C</b>.`:"Saisis la température et l’humidité pour connaître le risque de condensation."}</p>
  <div style="border-left:5px solid ${col};padding:6px 10px;margin:8px 0;font-weight:600">${esc(G.t)}</div>${G.N.map(n=>`<p style="margin:6px 0">⚠ ${esc(n)}</p>`).join("")}`
  +(isoAuxNo(E)?`<div class="acts"><button onclick="isoAuxAdd()">Ajouter les bobinages auxiliaires X1-X2 et Z1-Z2 (AREP)</button></div>`:"")
  +(G.def&&man?`<div class="acts"><button onclick="isoDgOn()">Défaut au stator : ajouter la mesure des câbles</button></div>`:"")
  +(!isoNeuC(E)&&!isoD(E,"isomes").rech?`<div class="acts"><button onclick="isoRechOn()">Chercher un défaut : montrer U, V, W / Masse et entre phases</button></div>`:"")
  +(G.def?`<p class="mut">${isoNeuC(E)?"Pour trouver la phase en défaut : ouvre le point neutre, puis décoche « Neutre couplé ».":"Phases une par une et entre phases : ouvre d’abord le point neutre."}</p>`:"")
  +(G.v?(det?`<p style="margin:6px 0">⚠ Tu as modifié le texte automatique dans Observations : il ne se met plus à jour tout seul.</p><div class="acts"><button class="p" onclick="isoObs()">Mettre le diagnostic dans Observations</button></div>`:`<p class="mut">La conclusion et le texte dans Observations s’écrivent tout seuls.</p>`):"")}
function isoDgOn(){E.sections.forEach(s=>{if(s.form!=="iso")return;isoDGL(E).forEach(x=>{const r=s.rows.find(r=>x.test(r.circ||""));if(r){r.on="1";delete r._off}else{const m=ISOROWS2.find(q=>x.test(q[0]));if(m)s.rows.push({circ:m[0],ut:"500",val:"",seuil:m[1],res:"",on:"1"})}});s.rows=isoOrd(s.rows)});
  edHtml();isoAll();toast("Câbles de puissance ajoutés au tableau.")}
/* remplace le texte automatique, garde ce que le technicien a écrit autour ; t vide = le retire */
function isoObsPut(i,t){const D=E.sections[i].data,o=String(D.obs||"");
  if(D.auto&&o.includes(D.auto)){const k=o.indexOf(D.auto);D.obs=o.slice(0,k)+t+o.slice(k+D.auto.length);if(!t)D.obs=D.obs.trim()}else if(t)D.obs=o.trim()?o.trimEnd()+"\n"+t:t;D.auto=t;
  const e=document.querySelector(`#edbody textarea[data-s="${i}"][data-k="obs"]`);if(e&&e.value!==(D.obs||""))e.value=D.obs||""}
function isoObs(){const i=E.sections.findIndex(s=>s.form==="isoconcl");if(i<0){toast("Rubrique Conclusion absente.");return}isoObsPut(i,isoDiag(E).txt);isoAll();toast("Diagnostic ajouté dans Observations.")}
/* ---- Conclusion : liste « À faire » ----
   data.td = [{k,t,m}] : k = action écrite par le classeur (absent si ajoutée à la main), m = texte modifié ; data.tdx = actions supprimées à la main, qui ne reviennent pas */
function isoTodo(G){const L=[],add=(k,t)=>L.push({k,t}),chau=()=>add("chau","Réchauffer et sécher le bobinage : il doit être à plus de 3 °C au-dessus du point de rosée ("+fr(Math.round(G.V.R*10)/10)+" °C).");
  if(G.V.imp&&!G.fait.length){chau();add("ref","Faire le contrôle d'isolement après séchage.");return L}if(!G.v)return L;const f=E,R=G.fait,C=G.C,bad=R.filter(r=>!isoOk(r.res)),bob=bad.filter(r=>C[isoGrp(r)]),st=bob.filter(r=>isoGrp(r)==="st"),ro=bob.filter(r=>isoGrp(r)==="ro"),cab=R.find(r=>isoGrp(r)==="cab"),rch=bad.some(r=>isoGrp(r)==="rch"),
    quoi=(st.length?["stator principal"]:[]).concat(ro.map(isoNom)).join(", "),
    but=G.seuil+(bob.some(r=>{const ip=isoIp(r);return ip!=null&&ip<2&&isoIpOk(f,r)})?", IP de 2 ou plus":""),bas=bob.some(r=>(isoR40(f,r)??isoNb(r.val))<=1),cabKo=!!cab&&!isoOk(cab.res),tourne=G.p===1&&!bas&&!cabKo,{K,P2}=isoBas(R),ou=K.length&&K.length<3?(K.length>1?"les phases ":"la phase ")+K.join(" et "):P2.length?"l'isolement entre "+P2.map(q=>q.join(" et ")).join(", puis entre "):"";
  if(G.V.imp&&!bad.length){chau();add("ref","Refaire toutes les mesures après séchage.");return L}
  if(G.main){const quoi=bob.map(isoNomC).join(" ; ");if(G.p===2)add("stop","Ne pas démarrer le groupe : le garder consigné.");add("insp","Contrôler les bornes, branchements et bobinages : "+quoi+".");add("ref","Refaire la mesure après vérification.");if(G.V.cond)add("cond",isoRch(f)?"Vérifier la résistance de réchauffage et la mettre en service.":"Garder le groupe au sec : air trop humide pendant le contrôle.");return L}
  if(G.p===2||bas||cabKo)add("stop","Ne pas démarrer le groupe : le garder consigné.");
  if(cabKo)add("cab","Réparer ou remplacer les câbles de puissance en défaut, puis refaire la mesure.");
  else if(G.p===2&&st.length&&!cab)add("cabm","Contrôler les câbles de puissance à part, débranchés de l'alternateur.");
  if(st.some(r=>r.res==="Non conforme")&&ou)add("insp","Contrôler "+ou+" : bornes, branchements et bobinages.");
  if(G.p===2){add("net","Nettoyer et sécher à chaud "+isoSec(C)+" : "+quoi+".");add("ref","Refaire le contrôle après séchage. Valeur attendue : "+but+".");add("atel","Si la mesure reste trop basse : envoyer l'alternateur dans un atelier de bobinage.")}
  else if(G.p===1){add("sec",tourne?"Sécher : faire tourner à vide 15 à 30 min, régulateur débranché.":"Sécher à l'air chaud"+(rch||!isoRch(f)?"":" ou avec la résistance de réchauffage")+" : "+quoi+".");add("ref","Refaire le contrôle après séchage. Valeur attendue : "+but+".")}
  if(rch)add("rch","Remplacer la résistance de réchauffage en défaut.");else if(G.V.cond)add("cond",isoRch(f)?"Vérifier la résistance de réchauffage et la mettre en service.":"Garder le groupe au sec : air trop humide pendant le contrôle.");
  if(!bad.length){add("reb","Rebrancher et resserrer tout ce qui a été débranché (câbles, régulateur, sondes).");add("ess","Faire un essai de fonctionnement.")}
  return L}
/* met la liste à jour : les lignes modifiées ou ajoutées à la main restent telles quelles, les supprimées ne reviennent pas */
/* listes de la conclusion : td = « À faire », pc = « Précautions pour le client » (2e contrôle, voir controle2.js) */
const ISOLI={td:["À faire","La liste s’écrit toute seule avec les mesures.",G=>isoTodo(G)],pc:["Précautions pour le client","La liste s’écrit toute seule si le séchage a suffi à corriger le défaut.",G=>isoPrecau(G)]};
function isoTdMaj(i,G,q="td"){const D=E.sections[i].data,O=D[q]||[],X=D[q+"x"]||{},W=ISOLI[q][2](G),old=k=>O.find(a=>a.k===k&&a.m),
    N=W.filter(a=>!X[a.k]).map(a=>old(a.k)||a).concat(O.filter(a=>!a.k||(a.m&&!W.some(w=>w.k===a.k))));
  if(JSON.stringify(N)===JSON.stringify(O))return;D[q]=N;isoTdShow(i,q)}
function isoTdShow(i,q="td"){const e=document.getElementById("iso"+q);if(e)e.innerHTML=isoTdH(i,q)}
function isoTdH(i,q="td"){const D=E.sections[i].data,L=D[q]||[],main=Object.keys(D[q+"x"]||{}).length||L.some(a=>a.k&&a.m);
  return `<div class="pal"><b>${ISOLI[q][0]}</b><p class="mut">${L.length?"Dans le PDF, sous la conclusion. Tu peux modifier ou supprimer chaque ligne.":ISOLI[q][1]+" Tu peux aussi ajouter tes lignes."}</p>`
  +L.map((a,n)=>`<div class="row" style="margin:8px 0;align-items:flex-start"><b style="padding-top:12px">${n+1}.</b><textarea class="grow" style="min-width:0;min-height:100px" data-td="${n}" aria-label="${ISOLI[q][0]} ${n+1}" oninput="isoTdIn(this,${i},${n},'${q}')" spellcheck="true" autocorrect="on" lang="fr">${esc(a.t)}</textarea><button class="d" onclick="isoTdDel(${i},${n},'${q}')" aria-label="Supprimer cette ligne">×</button></div>`).join("")
  +`<div class="acts"><button onclick="isoTdAdd(${i},'${q}')">+ Ligne</button>${main?`<button onclick="isoTdAuto(${i},'${q}')">Remettre la liste automatique</button>`:""}</div></div>`}
function isoTdIn(e,i,n,q){const a=E.sections[i].data[q][n];a.t=e.value;if(a.k)a.m=1}
function isoTdDel(i,n,q="td"){const D=E.sections[i].data,a=D[q][n],x=q+"x";if(a.k)(D[x]=D[x]||{})[a.k]=1;D[q].splice(n,1);isoTdShow(i,q)}
function isoTdAdd(i,q="td"){const D=E.sections[i].data;(D[q]=D[q]||[]).push({t:""});isoTdShow(i,q);const T=document.querySelectorAll("#iso"+q+" textarea");T[T.length-1].focus()}
/* garde les lignes ajoutées à la main */
function isoTdAuto(i,q="td"){const D=E.sections[i].data;delete D[q+"x"];D[q]=(D[q]||[]).filter(a=>!a.k);if(isoCt(E))isoTdMaj(i,isoDiag(E),q);isoTdShow(i,q)}
