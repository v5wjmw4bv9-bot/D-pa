/* ---------- MESURES et CALCULS : tuiles « Mesures » et « Calculs » de l'accueil, l'écran d'un calcul (listes dans capteurs.js et groupe.js) ----------
   Le technicien tape ses mesures, le résultat s'affiche tout de suite. Les mesures ne sont pas enregistrées (gardées tant que la page est ouverte).
   Un calcul peut être lié à une fiche du classeur : S.listes.tests = { clé du calcul : id de la fiche } (compris dans l'export). */
const CCV={};let CCK=null,CCO=null,CCU=null,CCR=null;/* mesures tapées, par calcul ; calcul ouvert ; titre ouvert dans « Mesures » ou « Calculs » ; case de l’unité touchée (GEU) ; unité où revenir */
const ccDef=k=>CALC.concat(GEC).find(c=>c.k===k);
const ccNew=c=>Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt?o.opt[0]:o.def||""]).concat([["#",{}]]));/* "#" = ordre dans lequel les cases ont été tapées */
const ccProc=k=>{const id=(S.listes.tests||{})[k];return id&&S.fiches.find(f=>same(f.id,id))};
/* S.tk = l'icône ouverte ("t" Mesures, "k" Calculs) ; S.tst : true = l'écran de l'icône, "w" = À écrire */
const openTst=(v,k)=>{openAf();S.af=false;CCO=null;S.tst=v||true;S.tk=k||"t";renderHome()};
const ccSet=()=>S.tk==="k"?GEC:CALC,ccNom=()=>S.tk==="k"?"Calculs":"Mesures";
/* contenu de « Mesures » ou « Calculs » (appelé par renderList) : « À écrire » en haut (Mesures seulement), puis une grande ligne par titre, sans dossiers, qui s’ouvre sur place (Gio 28/12) ; dans « Calculs », des icônes (Gio 30/12) ; pendant une recherche, seulement les calculs trouvés (nom, autres mots, titre de la procédure liée) */
const ccFind=W=>ccSet().filter(c=>{const p=ccProc(c.k),t=" "+norm([c.n,c.ti,c.d,c.mo,p?p.titre:""].join(" ")).replace(/[(’']/g," ");return W.every(w=>t.includes(" "+w))/* début de mot : « pt » ne trouve pas « capteur » */});
/* une ligne par calcul : le nom seul, toucher ouvre le calcul */
const ccRows=(L,u)=>`<div class="ccrows">${L.map(c=>`<button onclick="ccOpen('${c.k}'${u?`,null,'${u}'`:""})">${esc(c.n)}</button>`).join("")}</div>`;
/* les titres : toucher ouvre ou referme ses calculs dessous, un seul ouvert à la fois ; la ligne touchée ne bouge pas sous le doigt */
const ccTits=()=>ccDoss().map((d,i)=>`<div class="ccx${d===CCO?" on":""}"><button class="cct" data-d aria-expanded="${d===CCO}" onclick="ccTit(${i})">${esc(d)}<i>${ccDe(d).length}</i></button>${d===CCO?ccRows(ccDe(d)):""}</div>`).join("");
/* « Calculs » : une icône ovale par unité, puis une par mot (« Puissance » s'ouvre par les unités) ; un mot avec un seul calcul l'ouvre directement, sinon ses calculs se montrent sous sa rangée */
const ccIcos=()=>`<div class="cci">${GEU.map(([u,k])=>`<button class="ccun" onclick="ccUn('${k}')">${u}</button>`).join("")}${ccDoss().map((d,i)=>{const L=ccDe(d),on=d===CCO;return `<button data-d ${L.length<2?`onclick="ccOpen('${L[0].k}')"`:`aria-expanded="${on}" onclick="ccTit(${i})"`}>${esc(d)}</button>`+(on?ccRows(L):"")}).join("")}</div>`;
function ccTit(i){const b=()=>document.querySelectorAll("#list [data-d]")[i],y=()=>b().getBoundingClientRect().top,a=y(),d=ccDoss()[i];CCO=CCO===d?null:d;renderHome();b().focus({preventScroll:true});window.scrollBy(0,y()-a)}
/* titres = le « do » de chaque calcul, dans l'ordre de la liste */
const ccDoss=()=>[...new Set(ccSet().map(c=>c.do).filter(Boolean))],ccDe=d=>ccSet().filter(c=>c.do===d);
const ccList=W=>{const n=S.tk==="k"?0:ccTodo().length,F=W.length?ccFind(W):[],hd=`<div class="dh"><button onclick="${W.length?"qClear()":"goUp(S.tk)"}">‹ ${W.length?ccNom():"Accueil"}</button><h2>${ccNom()}</h2></div>`;
  if(W.length)return hd+(F.length?ccRows(F):`<div class="empty">${S.tk==="k"?"Aucun calcul":"Aucune mesure"} ne correspond.</div>`);
  return hd+(n?`<div class="ccrows ccaf"><button id="cctodo" onclick="openTst('w')">À écrire<i>${plural(n,"procédure")}</i></button></div>`:"")+(S.tk==="k"?ccIcos():ccTits())};
/* « À écrire » (demandé par Gio 27/12, comme « À finir ») : un calcul y reste tant qu'aucune procédure ne lui est liée */
const ccTodo=()=>CALC.filter(c=>!ccProc(c.k));
const ccTodoH=()=>`<div class="dh"><button onclick="openTst()">‹ Mesures</button><h2>À écrire</h2></div>`+ccTodo().map(c=>`<div class="card" style="border-left-color:${ICOL.f}" onclick="ccWrite('${c.k}')"><h2>${esc(c.ti)}</h2><span class="mut">Toucher pour l’écrire</span></div>`).join("")
  +'<p class="mut">Déjà écrite ? Ouvre la mesure et choisis ta procédure en bas.</p>';
/* nouvelle procédure avec son titre, liée d'avance : le lien ne compte qu'une fois la fiche enregistrée (load oublie les liens vers une fiche absente) */
async function ccWrite(k){const f=modelOf("procedure");f.titre=ccDef(k).ti;const T=S.listes.tests=S.listes.tests||{};T[k]=f.id;
  try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){toast("Échec de l’enregistrement.");return}E=f;edOpen()}
/* boutons « Faire le calcul » d'une fiche liée à un calcul (au-dessus de son PDF) */
const ccBtns=f=>CALC.filter(c=>same((S.listes.tests||{})[c.k],f.id)).map(c=>`<button onclick="ccOpen('${c.k}')">Faire le calcul : ${esc(c.n)}</button>`);
/* u = case mise en grand en haut de « Puissance » ; r = unité d'où l'on vient (le retour y ramène) */
/* unité touchée = celle qu'on cherche : sa valeur de départ (cos φ 0,8, 400 V) s'efface, et celle des autres cases revient si rien ne les donne déjà (Gio 30/12). Une valeur tapée reste */
function ccUn(u){const c=ccDef("p"),V=CCV.p=CCV.p||ccNew(c),[t,m]=c.f[0][2].sw;for(const k of ["U","co"]){if(V["#"][k])continue;V[k]="";if(k!==u&&!ccTire(ccEq(c,V),c.f.map(x=>x[0]).filter(x=>V[x]!=="")).has(k))V[k]=k===t?m[V.ty]:c.f.find(x=>x[0]===k)[2].def}ccOpen("p",u)}
function ccBack(){if(CCR)ccOpen("p",CCR);else closeOv("calc")}
function ccOpen(k,u,r){CCK=k;CCU=u||null;CCR=r||null;ccDraw();openOv("calc");$("#calc").scrollTop=0}
/* procédure déjà choisie : la liste est cachée (demandé par Gio 27/12) ; ch = « En choisir une autre » dans le menu de l'appui long, on la remontre */
function ccDraw(ch){const c=ccDef(CCK),V=CCV[CCK]=CCV[CCK]||ccNew(c),L=procList(),p=ccProc(CCK),E=ccLies(c,V);
  const F=k=>c.f.find(x=>x[0]===k),sel=k=>`<select data-c="${k}" onchange="ccIn(this)"${F(k)[2].dans?' class="ccu" aria-label="Unité"':""}>${F(k)[2].opt.map(x=>`<option${x===V[k]?" selected":""}>${esc(x)}</option>`).join("")}</select>`;
  const box=([k,,o={}],nom)=>`<span class="ccn${o.us?" ccnu":""}"${nom?` data-l="${k}"`:""}>${o.opt?sel(k)
    :`${o.neg?'<button onclick="ccSign(this)" aria-label="Changer le signe">±</button>':""}${E.includes(k)?`<button class="ccvi" onclick="ccVide(this)" aria-label="Vider ${esc(F(k)[1])}">×</button>`:""}<input inputmode="decimal" autocomplete="off" data-c="${k}"${nom?` aria-label="${esc(nom)}"`:""} value="${esc(V[k])}" placeholder="${o.ex?"ex. "+o.ex:""}" oninput="ccIn(this)"${c.eq?' onfocus="ccSel(this)" onclick="ccSel(this,1)" onblur="ccFin(this)"':""}>`}${o.us?sel(o.us):""}${o.un?`<i data-un="${o.un}">${esc(o.un)}</i>`:""}</span>`;
  const inp=([k,l,o={}])=>o.dans?"":o.ab?`<div class="ccq2" role="group" aria-label="${esc(l)}"><span>${esc(l)} : <b></b></span><div>${o.opt.map((x,i)=>`<button data-q="${esc(x)}" aria-label="${esc(x)}" onclick="ccQu(this)">${esc(o.ab[i])}</button>`).join("")}</div></div>`:o.avec?`<div class="ccf ccq" data-l="${k}"><span>${esc(l)}</span>${[k,...o.avec].map(x=>box(F(x),l+", "+F(x)[2].un).replace(` data-l="${k}"`,"")).join("")}</div>`
    :`<label class="ccf" data-l="${k}"><span><span>${esc(l)}</span>${o.fac?"<small>facultatif</small>":""}</span>${box(F(k))}</label>`;
  if(c.duo){const u=GEU.find(x=>x[1]===CCU);$("#calcb").className="box ccge ccduo";$("#calcb").innerHTML=`<div class="cch"><button class="hback" aria-label="Retour" onclick="ccBack()">${BACKSVG}</button><h2>${esc(u?u[0]:c.n)}</h2><button class="lk" onclick="ccClr()">Effacer</button></div>`
    +`<div class="ccsr"><div class="ccseg">${F("ty")[2].opt.map(x=>`<button data-ty="${x}" onclick="ccTy(this)">${x}</button>`).join("")}</div><button id="ccfb" aria-expanded="false" aria-controls="ccfo" onclick="ccFo(this)">Formules</button></div><div hidden>${sel("ty")}</div><div id="ccfo" class="ccl" hidden></div>`
    +`<div class="ccg2">${(u?[F(CCU)]:[]).concat(c.f.filter(x=>x[0]!=="ty"&&x[0]!==CCU)).map(([k,l,o])=>`<label class="ccn${k===CCU?" ccgr":""}" data-l="${k}"><small>${o.un||l}</small><button class="ccvi" onclick="ccVide(this)" aria-label="Vider ${esc(l)}">×</button><input inputmode="decimal" autocomplete="off" data-c="${k}" aria-label="${esc(l)}" value="${esc(V[k])}" oninput="ccIn(this)" onfocus="ccSel(this)" onclick="ccSel(this,1)" onblur="ccFin(this)"></label>`).join("")}</div>`
    +'<div id="ccres" class="ccbas" aria-live="polite"></div>'+(u&&u[2].length?`<p class="ccau">Autres calculs avec des ${esc(u[0])}</p>`+ccRows(u[2].map(ccDef),CCU):"");return ccShow()}
  $("#calcb").classList.remove("ccduo");
  const RES=`<div id="ccres"${c.eq?' class="ccbas"':""} aria-live="polite"></div>`;
  $("#calcb").classList.toggle("ccge",!c.ti);$("#calcb").innerHTML=`<div class="cch"><button class="hback" aria-label="Retour" onclick="ccBack()">${BACKSVG}</button><button class="lk" onclick="ccClr()">Effacer</button></div><h2>${esc(c.n)}</h2>`
    +(c.eq?["",RES]:[RES,""]).join(`<div class="ccl">${c.f.map(inp).join("")}</div>`)+`<p class="mut">${esc(c.aide)}</p>`
    +(!c.ti?"":p&&!ch?`<div class="ccl"><button class="ccgo" id="ccvoir" onclick="ccGo()">Voir la procédure</button></div>`
      :L.length||p?`<div class="ccl"><label class="ccf ccp"><span>Ma procédure pour cette mesure</span><select id="ccproc" onchange="ccLink(this.value)"><option value="">— aucune —</option>${L.concat(p&&!L.includes(p)?[p]:[]).map(f=>`<option value="${esc(f.id)}"${f===p?" selected":""}>${esc(f.titre)}</option>`).join("")}</select></label></div>`
      :'<p class="mut">Quand tu auras écrit ta procédure pour cette mesure, tu pourras la lier ici.</p>')
    +`<details class="ccl"><summary>Formule utilisée</summary><p>${esc(c.fo)}</p></details>`;
  ccShow()}
/* CASES LIÉES (Gio 29/12) : c.eq = groupes de cases ; quand il n'en manque qu'une dans un groupe, elle se calcule et passe en rose. V ne garde que les cases tapées */
const ccEq=(c,V)=>typeof c.eq==="function"?c.eq(V):c.eq||[],ccLies=(c,V)=>[...new Set((c.eq?ccEq(c,ccNew(c)).concat(ccEq(c,V)):[]).flat())];
const ccTire=(E,T)=>{const X=new Set(T);for(let n=-1;n!==X.size;){n=X.size;for(const R of E){const m=R.filter(k=>!X.has(k));if(m.length===1)X.add(m[0])}}return X};/* tout ce qu'on peut trouver avec les cases T */
/* trop de cases tapées : on en rend une au calcul, jamais celle qu'on vient de taper (K). D'abord une valeur « douce », puis la plus ancienne tapée, et les valeurs de départ (400 V, cos φ) en dernier */
let ccNum=0;
function ccTri(c,V,K){const E=ccEq(c,V),rang=k=>V["#"][k]||((c.f.find(x=>x[0]===k)[2]||{}).doux?0:1e9);
  for(;;){const T=[...new Set(E.flat())].filter(k=>V[k]!==""),D=T.filter(k=>k!==K&&ccTire(E,T.filter(x=>x!==k)).has(k)).sort((a,b)=>rang(a)-rang(b));if(!D.length)return;V[D[0]]="";delete V["#"][D[0]]}}
/* « Puissance », cases à remplir en rose (résultats en vert, Gio 29/12) : une seule de celles-là suffit pour en trouver d'autres */
function ccLum(c,V){const E=ccEq(c,V),T=[...new Set(E.flat())].filter(k=>V[k]!==""),X=ccTire(E,T);return[...new Set(E.flat())].filter(k=>!X.has(k)&&ccTire(E,T.concat(k)).size>X.size+1)}
/* ce qu'il reste à remplir, quand rien ne peut encore se calculer */
function ccManque(c,V){const E=ccEq(c,V),vide=k=>V[k]==="",nom=k=>c.f.find(x=>x[0]===k)[1],C=[...new Set(E.flat())];
  const P=c.f.filter(([k,,o={}])=>vide(k)&&!C.includes(k)&&!o.opt&&!o.fac&&(!o.si||o.si(V))).map(x=>x[1]);
  if(!Object.keys(V["#"]).length)return C.length?[["Remplis ce que tu connais : la case qui manque se calcule toute seule, en rose.",""]]:[];
  if(E.length===1&&E[0].filter(vide).length>1){const M=E[0].filter(vide),n=M.length-1;return [[`Remplis encore ${n>1?n+" cases":"une case"} : ${M.map(nom).join(M.length>2?", ":" ou ")}.`,""]]}
  return [[P.length?`Remplis aussi : ${P.join(", ")}.`:"Remplis encore une case.",""]]}
/* cases calculées : en rose, avec leur valeur ; celle où l'on tape n'est jamais remplie toute seule (la valeur s'y voit en grisé) */
function ccRose(c,V,X){const B=c.duo?ccLum(c,V):[];ccLies(c,V).forEach(k=>{const e=document.querySelector(`#calcb [data-c="${k}"]`),o=c.f.find(x=>x[0]===k)[2]||{},x=V[k]===""&&X&&X[k]!=null&&isFinite(X[k])?(typeof o.n==="function"?o.n(X[k]):ccR(X[k],o.n==null?1:o.n)):"",la=e===document.activeElement;
  e.parentNode.classList.toggle("ccros",!!x);e.parentNode.classList.toggle("ccpas",V[k]===""&&!x);if(c.duo)e.parentNode.classList.toggle("cclum",B.includes(k));if(V[k]===""){if(!la)e.value=x}else if(e.value!==V[k])e.value=V[k];e.placeholder=x||(o.ex?"ex. "+o.ex:"")})}
/* toucher une case : le chiffre suivant remplace le contenu. Case rose : elle se vide, sa valeur reste en grisé. Case tapée : le contenu est sélectionné (au clic aussi, sinon la souris l'annule sur PC) */
let ccNeuf=null;
function ccSel(e,clic){if(clic&&ccNeuf!==e)return;ccNeuf=clic?null:e;if(CCV[CCK][e.dataset.c]==="")e.value="";else try{e.setSelectionRange(0,e.value.length)}catch(x){}}
/* en quittant une case vide, sa valeur calculée s'y écrit ; rien à faire si l'écran vient de changer */
function ccFin(e){setTimeout(()=>{if(e.isConnected&&ccDef(CCK).eq)ccShow()},0)}
function ccVide(b){const e=b.parentNode.querySelector("input");e.value="";ccIn(e);e.focus()}
/* résultat : une carte avec le nombre en très grand, puis les alertes à part, en rouge */
function ccLignes(c,V){const v=Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt&&!/^\d+$/.test(V[k])?V[k]:nb(V[k])]).concat([["#",V["#"]]]));if(!c.eq)return c.r(v);if(c.qm){const M=ccEq(c,V)[0].filter(k=>V[k]==="");if(M.length!==1)return ccManque(c,V);v.qu=c.qm[M[0]]}
  const L=c.r(v);return L.length?L:ccManque(c,V)}
/* deux colonnes : sous les cases, seulement l'alerte ou quoi remplir. Les formules du réseau choisi se montrent avec leur bouton (Gio 29/12) */
function ccDuo(c,V,T){$("#ccfo").innerHTML=c.fo(V).map(x=>`<span>${esc(x)}</span>`).join("");document.querySelectorAll("#calcb [data-ty]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.ty===V.ty));
  const W=T.filter(x=>x[1]==="w");return W.length?W:ccLum(c,V).length?[...T.filter(x=>x[1]==="a"),["Remplis une des cases roses.",""]]:T.some(x=>x[1]==="a")?T.filter(x=>x[1]==="a"):T.v?[]:[["Remplis encore une case.",""]]}
function ccFo(b){const e=$("#ccfo");e.hidden=!e.hidden;b.setAttribute("aria-expanded",!e.hidden)}
function ccTy(b){const e=document.querySelector('#calcb [data-c="ty"]');e.value=b.dataset.ty;ccIn(e)}
function ccShow(){const c=ccDef(CCK),V=CCV[CCK],T=ccLignes(c,V),L=c.duo?ccDuo(c,V,T):c.eq&&T.v?T.filter(x=>x[1]!=="g"&&x[1]!=="c"):T,/* case rose : pas de grand résultat ni de ligne qui répète une case (Gio 29/12) */
    tx=t=>esc(t).replace(/ (?=[%°Ω:]|(m?A|m?bar|kPa|mm|m?V|Hz|tr\/min|dents)\b)/g,"\u00a0").replace(/(\d) (kVA|kvar|kW|W|L\/h|h|jours|ch|N·m)(?![a-zà-ÿ])/g,"$1\u00a0$2")/* l’unité reste avec son chiffre */,
    li=g=>L.filter(x=>(x[1]==="w")===g).map(([t,k])=>k==="t"?`<table class="cctab">${t.map((r,i)=>`<tr>${r.map(x=>i?`<td>${tx(x)}</td>`:`<th>${tx(x)}</th>`).join("")}</tr>`).join("")}</table>`:k==="g"?`<div class="ccg">${tx(t).replace(/\|(.+?)\|/,"<b>$1</b>")}</div>`:`<div class="cc${k==="c"?"":k}">${tx(t.replace(/\|/g,""))}</div>`).join(""),R=li(false);
  $("#ccres").innerHTML=(R||!T.length?`<div class="ccr">${R||'<div class="mut">Le résultat s’affiche ici.</div>'}</div>`:"")+li(true);
  c.f.forEach(([k,,o={}])=>{const e=(o.si||o.nom)&&document.querySelector(`#calcb [data-l="${k}"]`);if(!e)return;if(o.si)e.style.display=o.si(V)?"":"none";if(o.nom)e.querySelector("span>span").textContent=o.nom[V[o.us]]});/* cases cachées et noms qui dépendent de l'unité */
  document.querySelectorAll("#calcb [data-q]").forEach(b=>{const on=b.dataset.q===V.qu;b.setAttribute("aria-pressed",on);if(on)document.querySelector("#calcb .ccq2 b").textContent=V.qu});
  if(c.eq)ccRose(c,V,T.v);
  document.querySelectorAll('#calcb [data-un="u"]').forEach(e=>e.textContent=V.u)}
/* chiffres et une seule virgule ; le signe − seulement où il a un sens */
function ccIn(e){ccNeuf=null;const k=e.dataset.c,V=CCV[CCK],o=ccDef(CCK).f.find(x=>x[0]===k)[2]||{};
  if(!o.opt){const v=(o.neg&&/^\s*[-−]/.test(e.value)?"-":"")+e.value.replace(/[^0-9.,]/g,"").replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==e.value)e.value=v}
  V[k]=e.value;if(e.value===""||o.opt)delete V["#"][k];else V["#"][k]=++ccNum;
  if(o.sw){const [t,m,f]=o.sw;if(f||!V[t]&&!ccDef(CCK).eq||Object.values(m).includes(V[t])){V[t]=m[e.value];document.querySelector(`#calcb [data-c="${t}"]`).value=V[t]}}
  if(ccDef(CCK).eq)ccTri(ccDef(CCK),V,k);ccShow()}
/* bouton de « Je cherche » : les cases déjà remplies restent */
function ccQu(b){CCV[CCK].qu=b.dataset.q;ccShow()}
function ccSign(b){const e=b.parentNode.querySelector("input"),v=e.value;e.value=v[0]==="-"?v.slice(1):"-"+v;ccIn(e)}
function ccClr(){delete CCV[CCK];if(CCU)ccUn(CCU);else ccDraw()}
async function ccLink(id){const T=S.listes.tests=S.listes.tests||{};if(id)T[CCK]=id;else delete T[CCK];ccDraw();
  try{await DB.put("meta",{k:"listes",v:S.listes});await setDirty(true);toast(id?"Procédure liée. Appui long ou clic droit pour la changer.":"Procédure retirée.")}catch(e){toast("Échec de l’enregistrement.")}}
/* la procédure est déjà ouverte dessous : on ferme juste le calcul */
function ccGo(){const p=ccProc(CCK);if(!p)return;closeOv("calc");if(same(S.cur,p.id))return;if(S.cur)goProc(p.id);else openFromList(p.id)}
/* appui long sur « Voir la procédure » : petit menu ; rien ne change tant qu'une autre procédure n'est pas choisie (demandé par Gio 27/12) */
function ccMenu(){const p=ccProc(CCK);if(!p)return;$("#ccmt").textContent=p.titre;openOv("ccmenu")}
function ccAutre(){closeOv("ccmenu");ccDraw(true);$("#ccproc").scrollIntoView({block:"center"})}
function ccModif(){const p=ccProc(CCK);closeOv("ccmenu");closeOv("calc");if(!p)return;if(!S.cur)S.back=[];S.cur=p.id;pvEdit()}
/* ≈0,5 s au doigt ou à la souris ; clic droit sur ordinateur */
(()=>{let t=null,x=0,y=0,fired=false;
  const sur=e=>e.target.closest&&e.target.closest("#ccvoir"),end=()=>{clearTimeout(t);t=null},
    deb=(e,p)=>{fired=false;end();if(!sur(e))return;x=p.clientX;y=p.clientY;t=setTimeout(()=>{t=null;fired=true;if(navigator.vibrate)navigator.vibrate(15);ccMenu()},550)},
    bouge=p=>{if(t&&(Math.abs(p.clientX-x)>10||Math.abs(p.clientY-y)>10))end()},
    fin=()=>{end();if(fired)setTimeout(()=>{fired=false},400)},
    souris=f=>e=>{if(e.pointerType==="mouse"&&e.button<1)f(e,e)};
  document.addEventListener("touchstart",e=>deb(e,e.touches[0]),{passive:true});document.addEventListener("touchmove",e=>bouge(e.touches[0]),{passive:true});
  document.addEventListener("touchend",fin);document.addEventListener("touchcancel",fin);
  document.addEventListener("pointerdown",souris(deb));document.addEventListener("pointermove",souris(bouge));document.addEventListener("pointerup",souris(fin));
  /* le relâchement après l'appui long n'ouvre pas la procédure et ne referme pas le menu */
  document.addEventListener("click",e=>{if(fired){fired=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  document.addEventListener("contextmenu",e=>{if(!sur(e))return;e.preventDefault();end();ccMenu()});
})();
