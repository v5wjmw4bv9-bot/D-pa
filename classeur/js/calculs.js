/* ---------- MESURES : tuile « Mesures » de l'accueil, l'écran des calculs (la liste des capteurs est dans capteurs.js) ----------
   Le technicien tape ses mesures, le résultat s'affiche tout de suite. Les mesures ne sont pas enregistrées (gardées tant que la page est ouverte).
   Un calcul peut être lié à une fiche du classeur : S.listes.tests = { clé du calcul : id de la fiche } (compris dans l'export). */
const CCV={};let CCK=null;/* mesures tapées, par calcul ; calcul ouvert */
const ccDef=k=>k===GEF.k?GEF:CALC.find(c=>c.k===k);
/* fiche à plusieurs calculs (sub) : celui choisi dans la liste (V.calc), sinon le calcul lui-même */
const ccSub=(c,V)=>c.sub?c.sub.find(x=>x.k===V.calc)||c.sub[0]:c;
const ccNew=c=>c.sub?Object.assign({calc:c.sub[0].k},...c.sub.map(ccNew)):Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt?o.opt[0]:o.def||""]));
const ccProc=k=>{const id=(S.listes.tests||{})[k];return id&&S.fiches.find(f=>same(f.id,id))};
const openTst=v=>{openAf();S.af=false;S.tst=v||true;/* "w" = À écrire, "d:Sondes" = un dossier */renderHome()};
/* contenu du dossier « Mesures » (appelé par renderList) : « À écrire » en haut, puis les dossiers de calculs (demandés par Gio 27/12) ; pendant une recherche, seulement les calculs trouvés (nom, autres mots, titre de la procédure liée) */
const ccFind=W=>CALC.filter(c=>{const p=ccProc(c.k),t=" "+norm([c.n,c.ti,c.d,c.mo,p?p.titre:""].join(" ")).replace(/[(’']/g," ");return W.every(w=>t.includes(" "+w))/* début de mot : « pt » ne trouve pas « capteur » */});
const ccCard=c=>`<div class="card" style="border-left-color:${ICOL.t}" onclick="ccOpen('${c.k}')"><h2>${esc(c.n)}</h2><span class="mut">${esc(c.d)}</span></div>`;
/* dossiers = le « do » de chaque calcul, dans l'ordre de la liste */
const ccDos=()=>[...new Set(CALC.map(c=>c.do))].map((d,i)=>ftile(esc(d),plural(CALC.filter(c=>c.do===d).length,"mesure"),`ccDosOpen(${i})`,` data-do="${esc(d)}"`)).join("");
const ccDosOpen=i=>openTst("d:"+[...new Set(CALC.map(c=>c.do))][i]);
const ccDosH=d=>`<div class="dh"><button onclick="openTst()">‹ Mesures</button><h2>${esc(d)}</h2></div>`+CALC.filter(c=>c.do===d).map(ccCard).join("");
const ccList=W=>{const n=ccTodo().length,hd=`<div class="dh"><button onclick="${W.length?"qClear()":"goUp('t')"}">‹ ${W.length?"Mesures":"Accueil"}</button><h2>Mesures</h2></div>`;
  if(W.length)return hd+(ccFind(W).map(ccCard).join("")||'<div class="empty">Aucune mesure ne correspond.</div>');
  return hd+(n?`<div class="fgrid">${ftile("À écrire",plural(n,"procédure"),"openTst('w')",' id="cctodo"',icoSvg("f"))}</div>`:"")+`<div class="fgrid">${ccDos()}</div>`};
/* dossier « À écrire » (demandé par Gio 27/12, comme « À finir ») : un calcul y reste tant qu'aucune procédure ne lui est liée */
const ccTodo=()=>CALC.filter(c=>!ccProc(c.k));
const ccTodoH=()=>`<div class="dh"><button onclick="openTst()">‹ Mesures</button><h2>À écrire</h2></div>`+ccTodo().map(c=>`<div class="card" style="border-left-color:${ICOL.f}" onclick="ccWrite('${c.k}')"><h2>${esc(c.ti)}</h2><span class="mut">Toucher pour l’écrire</span></div>`).join("")
  +'<p class="mut">Déjà écrite ? Ouvre la mesure et choisis ta procédure en bas.</p>';
/* nouvelle procédure avec son titre, liée d'avance : le lien ne compte qu'une fois la fiche enregistrée (load oublie les liens vers une fiche absente) */
async function ccWrite(k){const f=modelOf("procedure");f.titre=ccDef(k).ti;const T=S.listes.tests=S.listes.tests||{};T[k]=f.id;
  try{await DB.put("meta",{k:"listes",v:S.listes})}catch(e){toast("Échec de l’enregistrement.");return}E=f;edOpen()}
/* boutons « Faire le calcul » d'une fiche liée à un calcul (au-dessus de son PDF) */
const ccBtns=f=>CALC.filter(c=>same((S.listes.tests||{})[c.k],f.id)).map(c=>`<button onclick="ccOpen('${c.k}')">Faire le calcul : ${esc(c.n)}</button>`);
function ccOpen(k,s){CCK=k;if(s)(CCV[k]=CCV[k]||ccNew(ccDef(k))).calc=s;ccDraw();openOv("calc");$("#calc").scrollTop=0}
/* procédure déjà choisie : la liste est cachée (demandé par Gio 27/12) ; ch = « En choisir une autre » dans le menu de l'appui long, on la remontre */
function ccDraw(ch){const g=ccDef(CCK),V=CCV[CCK]=CCV[CCK]||ccNew(g),c=ccSub(g,V),L=procList(),p=ccProc(CCK);
  const inp=([k,l,o={}])=>`<label class="ccf"><span>${esc(l)}${o.fac?"<small>facultatif</small>":""}</span><span class="ccn">${o.opt?`<select data-c="${k}" onchange="ccIn(this)">${o.opt.map(x=>`<option${x===V[k]?" selected":""}>${esc(x)}</option>`).join("")}</select>`
    :`${o.neg?'<button onclick="ccSign(this)" aria-label="Changer le signe">±</button>':""}<input inputmode="decimal" autocomplete="off" data-c="${k}" value="${esc(V[k])}" placeholder="${o.ex?"ex. "+o.ex:""}" oninput="ccIn(this)">`}${o.un?`<i data-un="${o.un}">${esc(o.un)}</i>`:""}</span></label>`;
  $("#calcb").classList.toggle("ccge",!!g.sub);$("#calcb").innerHTML=`<div class="cch"><button class="hback" aria-label="Retour" onclick="closeOv('calc')">${BACKSVG}</button><button class="lk" onclick="ccClr()">Effacer</button></div><h2>${esc(g.n)}</h2>`
    +(g.sub?`<div class="ccl ccs"><label class="ccf ccp"><span>Choisis le calcul</span><select id="ccsub" onchange="ccPick(this.value)">${[...new Set(g.sub.map(x=>x.gr))].map(t=>`<optgroup label="${esc(t)}">${g.sub.filter(x=>x.gr===t).map(x=>`<option value="${x.k}"${x===c?" selected":""}>${esc(x.n)}</option>`).join("")}</optgroup>`).join("")}</select></label></div>`:"")
    +`<div id="ccres" aria-live="polite"></div><div class="ccl">${c.f.map(inp).join("")}</div><p class="mut">${esc(c.aide)}</p>`
    +(g.sub?"":p&&!ch?`<div class="ccl"><button class="ccgo" id="ccvoir" onclick="ccGo()">Voir la procédure</button></div>`
      :L.length||p?`<div class="ccl"><label class="ccf ccp"><span>Ma procédure pour cette mesure</span><select id="ccproc" onchange="ccLink(this.value)"><option value="">— aucune —</option>${L.concat(p&&!L.includes(p)?[p]:[]).map(f=>`<option value="${esc(f.id)}"${f===p?" selected":""}>${esc(f.titre)}</option>`).join("")}</select></label></div>`
      :'<p class="mut">Quand tu auras écrit ta procédure pour cette mesure, tu pourras la lier ici.</p>')
    +`<details class="ccl"><summary>Formule utilisée</summary><p>${esc(c.fo)}</p></details>`;
  ccShow()}
/* résultat : une carte avec le nombre en très grand, puis les alertes à part, en rouge */
function ccShow(){const V=CCV[CCK],c=ccSub(ccDef(CCK),V),v=Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt&&!/^\d+$/.test(V[k])?V[k]:nb(V[k])])),L=c.r(v),
    tx=t=>esc(t).replace(/ (?=[%°Ω:]|(m?A|m?bar|kPa|mm|m?V|Hz|tr\/min|dents)\b)/g,"\u00a0").replace(/(\d) (kVA|kvar|kW|W|L\/h|h|jours|ch|N·m)(?![a-zà-ÿ])/g,"$1\u00a0$2")/* l’unité reste avec son chiffre */,
    li=g=>L.filter(x=>(x[1]==="w")===g).map(([t,k])=>k==="g"?`<div class="ccg">${tx(t).replace(/\|(.+?)\|/,"<b>$1</b>")}</div>`:`<div class="cc${k}">${tx(t.replace(/\|/g,""))}</div>`).join(""),R=li(false);
  $("#ccres").innerHTML=(R||!L.length?`<div class="ccr">${R||'<div class="mut">Le résultat s’affiche ici.</div>'}</div>`:"")+li(true);
  document.querySelectorAll('#calcb [data-un="u"]').forEach(e=>e.textContent=V.u)}
/* chiffres et une seule virgule ; le signe − seulement où il a un sens */
function ccIn(e){const k=e.dataset.c,V=CCV[CCK],o=ccSub(ccDef(CCK),V).f.find(x=>x[0]===k)[2]||{};
  if(!o.opt){const v=(o.neg&&/^\s*[-−]/.test(e.value)?"-":"")+e.value.replace(/[^0-9.,]/g,"").replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==e.value)e.value=v}
  V[k]=e.value;
  if(o.sw){const [t,m]=o.sw;if(!V[t]||Object.values(m).includes(V[t])){V[t]=m[e.value];document.querySelector(`#calcb [data-c="${t}"]`).value=V[t]}}
  ccShow()}
/* autre calcul de la même fiche : les valeurs déjà tapées restent */
function ccPick(s){CCV[CCK].calc=s;ccDraw();$("#ccsub").focus({preventScroll:true})}
function ccSign(b){const e=b.parentNode.querySelector("input"),v=e.value;e.value=v[0]==="-"?v.slice(1):"-"+v;ccIn(e)}
function ccClr(){const s=CCV[CCK].calc;delete CCV[CCK];ccOpen(CCK,s)}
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
