/* ---------- MESURES : tuile « Mesures » de l'accueil, petits calculs de contrôle (sonde PT100, TI, capteur 4-20 mA) ----------
   Le technicien tape ses mesures, le résultat s'affiche tout de suite. Les mesures ne sont pas enregistrées (gardées tant que la page est ouverte).
   Un calcul peut être lié à une fiche du classeur : S.listes.tests = { clé du calcul : id de la fiche } (compris dans l'export).
   Un calcul = { k (clé), n (nom), ti (titre proposé pour sa procédure), mo (autres mots pour la recherche), d (ce qu'il donne), av (danger, facultatif), f:[champs], r (mesures → lignes [texte, genre]), fo (formule affichée) }
   champ = [clé, nom, réglages] : un = unité affichée à côté de la case ("u" = celle choisie dans le champ u), fac = facultatif, neg = valeur négative possible, opt = liste de choix, ex = exemple grisé
   genre d'une ligne : "g" = résultat en grand (|…| = la partie écrite en très grand), "w" = alerte, "" = texte simple */
const ccR=(x,n)=>fr(+x.toFixed(n)||0);
const ccSg=(x,n)=>(+x.toFixed(n)>0?"+":"")+ccR(x,n);
/* courant : 3 chiffres après la virgule sous 1 A (secondaire d'un TI), 2 sinon */
const ccA=x=>ccR(x,Math.abs(x)<1?3:2);
const CCPT=[-50,600];/* plage acceptée pour une PT100, plus large que pour un bobinage (échappement…) */
/* calibres standard de TI (primaire, en A) ; à 6 % près = « calibre standard proche » (pas répété s’il est égal au résultat) */
const CCTI=[50,60,75,80,100,120,125,150,160,200,250,300,400,500,600,750,800,1000,1200,1250,1500,1600,2000,2500,3000,4000,5000];
/* étiquette du TI pas accessible (demandé par Gio 27/12) : calibre retrouvé avec le courant de l'automate et celui du secondaire */
const ccCal=v=>{if(v.a==null||v.m==null)return v.a!=null||v.m!=null?[["Sans le primaire du TI, remplis les deux courants pour retrouver son calibre.",""]]:[];
  if(!v.a||!v.m)return [["Il faut du courant : fais la mesure avec le groupe en charge.","w"]];
  const x=v.a/v.m*v.s,P=CCTI.filter(c=>Math.abs(x-c)/c<=.06),L=[[`Calibre retrouvé : |${ccR(x,0)}/${v.s}|`,"g"]];
  if(P.length!==1||P[0]!==Math.round(x))L.push([P.length?`Calibre standard proche : ${P.map(c=>ccR(c,0)+"/"+v.s).join(" ou ")}`:"Aucun calibre standard proche : vérifie les deux mesures (même phase, même moment).",P.length?"":"w"]);
  L.push(["C’est le calibre réglé dans l’automate, pas forcément celui du TI monté. Pour vérifier : pince sur le câble de puissance de la même phase, tu dois trouver le courant de l’automate.",""]);
  if(v.m<v.s*.1)L.push(["Courant faible : résultat peu précis. Refais la mesure avec plus de charge.","w"]);
  if(v.m>v.s*1.2)L.push([`Plus de ${v.s} A au secondaire : vérifie la mesure, ou choisis l’autre secondaire (5 ou 1).`,"w"]);
  return L};
const CALC=[
  {k:"pt100",n:"Sonde PT100",ti:"Contrôler une sonde PT100",mo:"température thermomètre résistance ohm ohmmètre bobinage",d:"Ω → °C",
    f:[["om","Valeur lue sur la sonde",{un:"Ω",ex:"107,8"}],["fil","Résistance des fils",{un:"Ω",fac:1,ex:"0,4"}],["vt","Température au thermomètre",{un:"°C",fac:1,neg:1}]],
    r:v=>{const L=[],fil=v.fil||0,ok=v.vt!=null&&v.vt>=CCPT[0]&&v.vt<=CCPT[1];let t=null;
      if(v.om!=null){const o=v.om-fil;t=ptTemp(o,...CCPT);
        if(t!=null)L.push([`|${ccR(t,1)} °C|`,"g"]);
        else L.push([o<100?"Valeur trop basse : sonde ou fils en court-circuit, ou ce n’est pas une PT100.":"Valeur trop haute : sonde coupée, mauvais contact, ou autre type de sonde (une PT1000 donne 1 000 Ω à 0 °C).","w"])}
      if(ok)L.push([`À ${ccR(v.vt,1)} °C, tu dois lire ${ccR(ptOhm(v.vt)+fil,1)} Ω.`,""]);
      else if(v.vt!=null)L.push([`Température hors de la plage du calcul (${CCPT[0]} à ${CCPT[1]} °C).`,"w"]);
      if(ok&&t!=null)L.push([`Écart avec le thermomètre : ${ccSg(t-v.vt,1)} °C`,""]);
      return L},
    aide:"Sonde débranchée, à l’ohmmètre. Pour les fils : touche les deux pointes ensemble et note la valeur.",
    fo:"Ω = 100 × (1 + 0,0039083 × T − 0,0000005775 × T²), norme IEC 60751 (sous 0 °C, la norme ajoute un petit terme). De tête, jusqu’à 100 °C : (Ω − 100) ÷ 0,385."},
  {k:"ti",n:"Transformateur de courant (TI)",ti:"Contrôler un transformateur de courant (TI)",mo:"tc intensité ampère pince primaire secondaire automate calibre rapport étiquette",d:"Courant du groupe ↔ courant au secondaire",
    av:"Ne débranche jamais le secondaire d’un TI quand le courant passe : tension dangereuse. Mesure avec une pince, sans ouvrir le circuit.",
    f:[["p","Primaire du TI",{un:"A",fac:1,ex:"160"}],["s","Secondaire du TI",{un:"A",opt:["5","1"]}],["a","Courant affiché par l’automate",{un:"A",ex:"48"}],["m","Courant mesuré au secondaire",{un:"A",ex:"1,5"}]],
    r:v=>{const L=[];if(v.p==null)return ccCal(v);if(!v.p)return [["Le primaire du TI ne peut pas être 0 : laisse la case vide si tu ne le connais pas.","w"]];
      const k=v.p/v.s,A=v.m!=null?v.m*k:null;
      if(v.a!=null)L.push([`Au secondaire, tu dois trouver |${ccA(v.a/k)} A|`,"g"]);
      if(A!=null)L.push([`${ccA(v.m)} A au secondaire = |${ccA(A)} A| dans le câble`,v.a!=null?"":"g"]);
      if(A!=null&&v.a)L.push([`Écart entre la mesure et l’automate : ${ccSg((A-v.a)/v.a*100,1)} %`,""]);
      if(v.a>v.p||A>v.p)L.push([`C’est plus que le calibre du TI (${ccA(v.p)} A) : vérifie l’étiquette et la mesure.`,"w"]);
      return L},
    aide:"Primaire connu : remplis un seul courant, ou les deux pour les comparer. Étiquette pas accessible : laisse le primaire vide et remplis les deux courants.",
    fo:"Courant au secondaire = courant du groupe × secondaire ÷ primaire. Exemple : 48 × 5 ÷ 160 = 1,5 A. Sans l’étiquette : primaire = courant de l’automate ÷ courant au secondaire × secondaire du TI. Exemple : 48 ÷ 1,5 × 5 = 160, donc un TI 160/5."},
  {k:"ma",n:"Capteur 4-20 mA",ti:"Contrôler un capteur 4-20 mA",mo:"420 4/20 20 boucle courant milliampère bar pression huile",d:"mA → pression, température, niveau…",
    f:[["lo","Valeur à 4 mA",{un:"u",neg:1,def:"0"}],["hi","Valeur à 20 mA",{un:"u",neg:1,ex:"10"}],["u","Unité",{opt:["bar","mbar","kPa","°C","%","mm"]}],["m","Courant mesuré",{un:"mA",ex:"12"}],["vv","Valeur vraie (manomètre, thermomètre…)",{un:"u",fac:1,neg:1}]],
    r:v=>{const L=[],u=" "+v.u,m=v.m;let x=null;
      const bon=v.lo!=null&&v.hi!=null&&v.lo!==v.hi,et=bon?v.hi-v.lo:0,n=Math.abs(et)<100?2:1;
      if(m!=null&&m<=3.6)L.push(["Courant trop bas : fil coupé, capteur mal alimenté ou en défaut.","w"]);
      else if(m!=null&&m>=21)L.push(["Courant trop haut : court-circuit ou capteur en défaut.","w"]);
      else if(m!=null&&bon)L.push([`|${ccR(x=v.lo+(m-4)/16*et,n)}${u}|`,"g"]);
      if(x!=null&&(m<4||m>20))L.push([`Un peu ${m<4?"en dessous de 4":"au-dessus de 20"} mA : la mesure sort de l’échelle du capteur.`,"w"]);
      if(!bon&&(m!=null||v.vv!=null))L.push([v.lo!=null&&v.lo===v.hi?"Les valeurs à 4 et à 20 mA doivent être différentes.":"Remplis l’échelle du capteur (écrite sur son étiquette ou sa notice).","w"]);
      if(bon&&v.vv!=null){const e=4+(v.vv-v.lo)/et*16;
        if(+e.toFixed(2)<4||+e.toFixed(2)>20)L.push([`${ccR(v.vv,n)}${u} est en dehors de l’échelle du capteur.`,"w"]);
        else L.push([`Pour ${ccR(v.vv,n)}${u}, tu dois mesurer ${ccR(e,2)} mA.`,""]);
        if(x!=null)L.push([`Écart avec la valeur vraie : ${ccSg(x-v.vv,n)}${u}`,""])}
      return L},
    aide:"Appareil en série dans la boucle, sur mA.",
    fo:"Valeur = valeur à 4 mA + (mA − 4) ÷ 16 × (valeur à 20 mA − valeur à 4 mA). Exemple 0-10 bar : 12 mA = 5 bar."}];
const CCV={};let CCK=null;/* mesures tapées, par calcul ; calcul ouvert */
const ccDef=k=>CALC.find(c=>c.k===k);
const ccNew=c=>Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt?o.opt[0]:o.def||""]));
const ccProc=k=>{const id=(S.listes.tests||{})[k];return id&&S.fiches.find(f=>same(f.id,id))};
const openTst=v=>{openAf();S.af=false;S.tst=v||true;/* "w" = À écrire */renderHome()};
/* contenu du dossier « Mesures » (appelé par renderList) : « À écrire » en haut, puis les calculs (ordre voulu par Gio 27/12) ; pendant une recherche, seulement les calculs trouvés (nom, autres mots, titre de la procédure liée) */
const ccFind=W=>CALC.filter(c=>{const p=ccProc(c.k),t=" "+norm([c.n,c.ti,c.d,c.mo,p?p.titre:""].join(" ")).replace(/[(’']/g," ");return W.every(w=>t.includes(" "+w))/* début de mot : « pt » ne trouve pas « capteur » */});
const ccList=W=>{const L=ccFind(W),n=W.length?0:ccTodo().length;
  return `<div class="dh"><button onclick="${W.length?"qClear()":"goUp('t')"}">‹ ${W.length?"Mesures":"Accueil"}</button><h2>Mesures</h2></div>`
    +(n?`<div class="fgrid">${ftile("À écrire",plural(n,"procédure"),"openTst('w')",' id="cctodo"',icoSvg("f"))}</div>`:"")
    +(L.map(c=>`<div class="card" style="border-left-color:${ICOL.t}" onclick="ccOpen('${c.k}')"><h2>${esc(c.n)}</h2><span class="mut">${esc(c.d)}</span></div>`).join("")||'<div class="empty">Aucune mesure ne correspond.</div>')};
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
  const inp=([k,l,o={}])=>`<label class="ccf"><span>${esc(l)}${o.fac?"<small>facultatif</small>":""}</span><span class="ccn">${o.opt?`<select data-c="${k}" onchange="ccIn(this)">${o.opt.map(x=>`<option${x===V[k]?" selected":""}>${esc(x)}</option>`).join("")}</select>`
    :`${o.neg?'<button onclick="ccSign(this)" aria-label="Changer le signe">±</button>':""}<input inputmode="decimal" autocomplete="off" data-c="${k}" value="${esc(V[k])}" placeholder="${o.ex?"ex. "+o.ex:""}" oninput="ccIn(this)">`}${o.un?`<i data-un="${o.un}">${esc(o.un)}</i>`:""}</span></label>`;
  $("#calcb").innerHTML=`<div class="cch"><button class="hback" aria-label="Retour" onclick="closeOv('calc')">${BACKSVG}</button><button class="lk" onclick="ccClr()">Effacer</button></div><h2>${esc(c.n)}</h2>`
    +(c.av?`<div class="ccd"><b>DANGER</b> · ${esc(c.av)}</div>`:"")
    +`<div id="ccres" aria-live="polite"></div><div class="ccl">${c.f.map(inp).join("")}</div><p class="mut">${esc(c.aide)}</p>`
    +(p&&!ch?`<div class="ccl"><button class="ccgo" id="ccvoir" onclick="ccGo()">Voir la procédure</button></div>`
      :L.length||p?`<div class="ccl"><label class="ccf ccp"><span>Ma procédure pour cette mesure</span><select id="ccproc" onchange="ccLink(this.value)"><option value="">— aucune —</option>${L.concat(p&&!L.includes(p)?[p]:[]).map(f=>`<option value="${esc(f.id)}"${f===p?" selected":""}>${esc(f.titre)}</option>`).join("")}</select></label></div>`
      :'<p class="mut">Quand tu auras écrit ta procédure pour cette mesure, tu pourras la lier ici.</p>')
    +`<details class="ccl"><summary>Formule utilisée</summary><p>${esc(c.fo)}</p></details>`;
  ccShow()}
/* résultat : une carte avec le nombre en très grand, puis les alertes à part, en rouge */
function ccShow(){const c=ccDef(CCK),V=CCV[CCK],v=Object.fromEntries(c.f.map(([k,,o={}])=>[k,o.opt&&nb(V[k])==null?V[k]:nb(V[k])])),L=c.r(v),
    tx=t=>esc(t).replace(/ (?=[%°Ω:]|(m?A|m?bar|kPa|mm)\b)/g,"\u00a0")/* l’unité reste avec son chiffre */,
    li=g=>L.filter(x=>(x[1]==="w")===g).map(([t,k])=>k==="g"?`<div class="ccg">${tx(t).replace(/\|(.+?)\|/,"<b>$1</b>")}</div>`:`<div class="cc${k}">${tx(t.replace(/\|/g,""))}</div>`).join(""),R=li(false);
  $("#ccres").innerHTML=(R||!L.length?`<div class="ccr">${R||'<div class="mut">Le résultat s’affiche ici.</div>'}</div>`:"")+li(true);
  document.querySelectorAll('#calcb [data-un="u"]').forEach(e=>e.textContent=V.u)}
/* chiffres et une seule virgule ; le signe − seulement où il a un sens */
function ccIn(e){const k=e.dataset.c,o=ccDef(CCK).f.find(x=>x[0]===k)[2]||{};
  if(!o.opt){const v=(o.neg&&/^\s*[-−]/.test(e.value)?"-":"")+e.value.replace(/[^0-9.,]/g,"").replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==e.value)e.value=v}
  CCV[CCK][k]=e.value;ccShow()}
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
