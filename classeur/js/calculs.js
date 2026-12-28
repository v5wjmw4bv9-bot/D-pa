/* ---------- MESURES et CALCULS : tuiles « Mesures » et « Calculs » de l'accueil, l'écran d'un calcul (listes dans capteurs.js et groupe.js) ----------
   Le technicien tape ses mesures, le résultat s'affiche tout de suite. Les mesures ne sont pas enregistrées (gardées tant que la page est ouverte).
   Un calcul peut être lié à une fiche du classeur : S.listes.tests = { clé du calcul : id de la fiche } (compris dans l'export). */
const CCV={};let CCK=null,CCO=null;/* mesures tapées, par calcul ; calcul ouvert ; titre ouvert dans « Calculs » */
const ccDef=k=>CALC.concat(GEC).find(c=>c.k===k);
const ccNew=c=>Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt?o.opt[0]:o.def||""]));
const ccProc=k=>{const id=(S.listes.tests||{})[k];return id&&S.fiches.find(f=>same(f.id,id))};
/* S.tk = l'icône ouverte ("t" Mesures, "k" Calculs) ; S.tst : true = l'écran de l'icône, "w" = À écrire, "d:Sondes" = un dossier de Mesures */
const openTst=(v,k)=>{openAf();S.af=false;CCO=null;S.tst=v||true;S.tk=k||"t";renderHome()};
const ccSet=()=>S.tk==="k"?GEC:CALC,ccNom=()=>S.tk==="k"?"Calculs":"Mesures";
/* contenu de « Mesures » ou « Calculs » (appelé par renderList) : « À écrire » en haut (Mesures seulement), puis ses dossiers (demandés par Gio 27/12) ; Calculs = une grande ligne par titre, sans dossiers, qui s’ouvre sur place (Gio 28/12) ; pendant une recherche, seulement les calculs trouvés (nom, autres mots, titre de la procédure liée) */
const ccFind=W=>ccSet().filter(c=>{const p=ccProc(c.k),t=" "+norm([c.n,c.ti,c.d,c.mo,p?p.titre:""].join(" ")).replace(/[(’']/g," ");return W.every(w=>t.includes(" "+w))/* début de mot : « pt » ne trouve pas « capteur » */});
const ccCard=c=>`<div class="card" style="border-left-color:${ICOL.t}" onclick="ccOpen('${c.k}')"><h2>${esc(c.n)}</h2><span class="mut">${esc(c.d)}</span></div>`;
/* lignes de « Calculs » : le nom seul, toucher ouvre le calcul */
const ccRows=L=>`<div class="ccrows">${L.map(c=>`<button onclick="ccOpen('${c.k}')">${esc(c.n)}</button>`).join("")}</div>`;
/* titres de « Calculs » : toucher ouvre ou referme ses calculs dessous, un seul ouvert à la fois ; la ligne touchée ne bouge pas sous le doigt */
const ccTits=()=>ccDoss().map((d,i)=>`<div class="ccx${d===CCO?" on":""}"><button class="cct" aria-expanded="${d===CCO}" onclick="ccTit(${i})">${esc(d)}<i>${ccDe(d).length}</i></button>${d===CCO?ccRows(ccDe(d)):""}</div>`).join("");
function ccTit(i){const y=()=>document.querySelectorAll("#list .cct")[i].getBoundingClientRect().top,a=y(),d=ccDoss()[i];CCO=CCO===d?null:d;renderHome();document.querySelectorAll("#list .cct")[i].focus({preventScroll:true});window.scrollBy(0,y()-a)}
/* dossiers de Mesures, titres de Calculs = le « do » de chaque calcul, dans l'ordre de la liste */
const ccDoss=()=>[...new Set(ccSet().map(c=>c.do))],ccDe=d=>ccSet().filter(c=>c.do===d);
const ccDosOpen=i=>openTst("d:"+ccDoss()[i]);
const ccDosH=d=>`<div class="dh"><button onclick="openTst()">‹ Mesures</button><h2>${esc(d)}</h2></div>`+ccDe(d).map(ccCard).join("");
const ccList=W=>{const K=S.tk==="k",n=K?0:ccTodo().length,F=W.length?ccFind(W):[],hd=`<div class="dh"><button onclick="${W.length?"qClear()":"goUp(S.tk)"}">‹ ${W.length?ccNom():"Accueil"}</button><h2>${ccNom()}</h2></div>`;
  if(W.length)return hd+(!F.length?`<div class="empty">${K?"Aucun calcul":"Aucune mesure"} ne correspond.</div>`:K?ccRows(F):F.map(ccCard).join(""));
  if(K)return hd+ccTits();
  return hd+(n?`<div class="fgrid">${ftile("À écrire",plural(n,"procédure"),"openTst('w')",' id="cctodo"',icoSvg("f"))}</div>`:"")+`<div class="fgrid">${ccDoss().map((d,i)=>ftile(esc(d),plural(ccDe(d).length,"mesure"),`ccDosOpen(${i})`,` data-do="${esc(d)}"`)).join("")}</div>`};
/* dossier « À écrire » (demandé par Gio 27/12, comme « À finir ») : un calcul y reste tant qu'aucune procédure ne lui est liée */
const ccTodo=()=>CALC.filter(c=>!ccProc(c.k));
const ccTodoH=()=>`<div class="dh"><button onclick="openTst()">‹ Mesures</button><h2>À écrire</h2></div>`+ccTodo().map(c=>`<div class="card" style="border-left-color:${ICOL.f}" onclick="ccWrite('${c.k}')"><h2>${esc(c.ti)}</h2><span class="mut">Toucher pour l’écrire</span></div>`).join("")
  +'<p class="mut">Déjà écrite ? Ouvre la mesure et choisis ta procédure en bas.</p>';
/* nouvelle procédure avec son titre, liée d'avance : le lien ne compte qu'une fois la fiche enregistrée (load oublie les liens vers une fiche absente) */
async function ccWrite(k){const f=modelOf("procedure");f.titre=ccDef(k).ti;const T=S.listes.tests=S.listes.tests||{};T[k]=f.id;
  try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){toast("Échec de l’enregistrement.");return}E=f;edOpen()}
/* boutons « Faire le calcul » d'une fiche liée à un calcul (au-dessus de son PDF) */
const ccBtns=f=>CALC.filter(c=>same((S.listes.tests||{})[c.k],f.id)).map(c=>`<button onclick="ccOpen('${c.k}')">Faire le calcul : ${esc(c.n)}</button>`);
function ccOpen(k){CCK=k;ccDraw();openOv("calc");$("#calc").scrollTop=0}
/* procédure déjà choisie : la liste est cachée (demandé par Gio 27/12) ; ch = « En choisir une autre » dans le menu de l'appui long, on la remontre */
function ccDraw(ch){const c=ccDef(CCK),V=CCV[CCK]=CCV[CCK]||ccNew(c),L=procList(),p=ccProc(CCK);
  const F=k=>c.f.find(x=>x[0]===k),sel=k=>`<select data-c="${k}" onchange="ccIn(this)"${F(k)[2].dans?' class="ccu" aria-label="Unité"':""}>${F(k)[2].opt.map(x=>`<option${x===V[k]?" selected":""}>${esc(x)}</option>`).join("")}</select>`;
  const box=([k,,o={}],nom)=>`<span class="ccn${o.us?" ccnu":""}"${nom?` data-l="${k}"`:""}>${o.opt?sel(k)
    :`${o.neg?'<button onclick="ccSign(this)" aria-label="Changer le signe">±</button>':""}<input inputmode="decimal" autocomplete="off" data-c="${k}"${nom?` aria-label="${esc(nom)}"`:""} value="${esc(V[k])}" placeholder="${o.ex?"ex. "+o.ex:""}" oninput="ccIn(this)">`}${o.us?sel(o.us):""}${o.un?`<i data-un="${o.un}">${esc(o.un)}</i>`:""}</span>`;
  const inp=([k,l,o={}])=>o.dans?"":o.avec?`<div class="ccf ccq" data-l="${k}"><span>${esc(l)}</span>${[k,...o.avec].map(x=>box(F(x),l+", "+F(x)[2].un).replace(` data-l="${k}"`,"")).join("")}</div>`
    :`<label class="ccf" data-l="${k}"><span><span>${esc(l)}</span>${o.fac?"<small>facultatif</small>":""}</span>${box(F(k))}</label>`;
  $("#calcb").classList.toggle("ccge",!c.ti);$("#calcb").innerHTML=`<div class="cch"><button class="hback" aria-label="Retour" onclick="closeOv('calc')">${BACKSVG}</button><button class="lk" onclick="ccClr()">Effacer</button></div><h2>${esc(c.n)}</h2>`
    +`<div id="ccres" aria-live="polite"></div><div class="ccl">${c.f.map(inp).join("")}</div><p class="mut">${esc(c.aide)}</p>`
    +(!c.ti?"":p&&!ch?`<div class="ccl"><button class="ccgo" id="ccvoir" onclick="ccGo()">Voir la procédure</button></div>`
      :L.length||p?`<div class="ccl"><label class="ccf ccp"><span>Ma procédure pour cette mesure</span><select id="ccproc" onchange="ccLink(this.value)"><option value="">— aucune —</option>${L.concat(p&&!L.includes(p)?[p]:[]).map(f=>`<option value="${esc(f.id)}"${f===p?" selected":""}>${esc(f.titre)}</option>`).join("")}</select></label></div>`
      :'<p class="mut">Quand tu auras écrit ta procédure pour cette mesure, tu pourras la lier ici.</p>')
    +`<details class="ccl"><summary>Formule utilisée</summary><p>${esc(c.fo)}</p></details>`;
  ccShow()}
/* résultat : une carte avec le nombre en très grand, puis les alertes à part, en rouge */
function ccShow(){const c=ccDef(CCK),V=CCV[CCK],v=Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt&&!/^\d+$/.test(V[k])?V[k]:nb(V[k])])),L=c.r(v),
    tx=t=>esc(t).replace(/ (?=[%°Ω:]|(m?A|m?bar|kPa|mm|m?V|Hz|tr\/min|dents)\b)/g,"\u00a0").replace(/(\d) (kVA|kvar|kW|W|L\/h|h|jours|ch|N·m)(?![a-zà-ÿ])/g,"$1\u00a0$2")/* l’unité reste avec son chiffre */,
    li=g=>L.filter(x=>(x[1]==="w")===g).map(([t,k])=>k==="t"?`<table class="cctab">${t.map((r,i)=>`<tr>${r.map(x=>i?`<td>${tx(x)}</td>`:`<th>${tx(x)}</th>`).join("")}</tr>`).join("")}</table>`:k==="g"?`<div class="ccg">${tx(t).replace(/\|(.+?)\|/,"<b>$1</b>")}</div>`:`<div class="cc${k}">${tx(t.replace(/\|/g,""))}</div>`).join(""),R=li(false);
  $("#ccres").innerHTML=(R||!L.length?`<div class="ccr">${R||'<div class="mut">Le résultat s’affiche ici.</div>'}</div>`:"")+li(true);
  c.f.forEach(([k,,o={}])=>{const e=(o.si||o.nom)&&document.querySelector(`#calcb [data-l="${k}"]`);if(!e)return;if(o.si)e.style.display=o.si(V)?"":"none";if(o.nom)e.querySelector("span>span").textContent=o.nom[V[o.us]]});/* cases cachées et noms qui dépendent de l'unité */
  document.querySelectorAll('#calcb [data-un="u"]').forEach(e=>e.textContent=V.u)}
/* chiffres et une seule virgule ; le signe − seulement où il a un sens */
function ccIn(e){const k=e.dataset.c,V=CCV[CCK],o=ccDef(CCK).f.find(x=>x[0]===k)[2]||{};
  if(!o.opt){const v=(o.neg&&/^\s*[-−]/.test(e.value)?"-":"")+e.value.replace(/[^0-9.,]/g,"").replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==e.value)e.value=v}
  V[k]=e.value;
  if(o.sw){const [t,m,f]=o.sw;if(f||!V[t]||Object.values(m).includes(V[t])){V[t]=m[e.value];document.querySelector(`#calcb [data-c="${t}"]`).value=V[t]}}
  ccShow()}
function ccSign(b){const e=b.parentNode.querySelector("input"),v=e.value;e.value=v[0]==="-"?v.slice(1):"-"+v;ccIn(e)}
function ccClr(){delete CCV[CCK];ccDraw()}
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
