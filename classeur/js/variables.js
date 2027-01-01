/* ---------- VARIABLES : 2e page de l'accueil, en glissant de droite à gauche (demandé par Gio 01/01) ----------
   Son tableau Excel de variables d'automate (16 onglets ou plus) : un mot, un défaut ou un numéro, cherché dans tous les onglets à la fois, sans Internet.
   Le tableau vient de son entreprise : jamais dans le dépôt ni dans le site, seulement sur l'appareil, dans sa propre base (« classeur-variables »), à part des fiches et de la sauvegarde.
   Plusieurs tableaux (« mappings ») possibles, cherchés un par un ou tous ensemble (Gio 01/01). Ids : « 1 » (le tout premier), puis « t… ». */
let VADB=null,VAT=null,VAE="",VAM=0,vaArm="",VAI="";/* base ; mappings lus [{id, n: fichier, t: date, f: [{n: onglet, h: titres des colonnes, R: [{l: ligne Excel, c: cases, t: texte cherché, e: ligne de titres}]}]}], null = pas encore lus ; message pendant la lecture ; résultats montrés ; id dont « Retirer » est touché une fois ; id à remplacer par le prochain fichier, vide = en ajouter un */
let VAO="t";/* onglet ouvert : "t" tableau Excel, "p" programme, "c" comparer (programme.js) */
const VAP=40;/* résultats montrés d'un coup */
const vaBase=()=>new Promise((ok,ko)=>{const r=indexedDB.open("classeur-variables",1);r.onupgradeneeded=()=>r.result.createObjectStore("tab",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
/* comme coTx : terminé seulement quand tout est enregistré ; stockage coupé par l'iPhone : rouvert une fois */
async function vaTx(mode,fn,re){
  try{if(!VADB)VADB=await vaBase();
    return await new Promise((ok,ko)=>{const t=VADB.transaction("tab",mode),r=fn(t.objectStore("tab"));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>ko(t.error||new Error("annulé"))})}
  catch(e){if(re||!e||!["InvalidStateError","UnknownError"].includes(e.name))throw e;VADB=null;return vaTx(mode,fn,true)}}

/* ---------- Lecture du fichier Excel (.xlsx, .xlsm) : un ZIP de pages XML ---------- */
const vaAt=(t,n)=>{const m=new RegExp("(?:^|\\s)"+n+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')").exec(t);return m?m[1]??m[2]:""};
const VAENT={lt:"<",gt:">",quot:'"',apos:"'",amp:"&"};
const vaTxt=s=>s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,(m,h,d,n)=>h||d?String.fromCodePoint(parseInt(h||d,h?16:10)):VAENT[n]||m).replace(/_x000D_/g," ").replace(/\s+/g," ").trim().normalize("NFC");
/* balises <n>…</n> d'un morceau de XML, avec ou sans préfixe : [attributs, contenu] */
const vaTags=(x,n)=>[...x.matchAll(new RegExp("<(?:\\w+:)?"+n+"(?=[\\s/>])([^>]*?)(?:/>|>([\\s\\S]*?)</(?:\\w+:)?"+n+">)","g"))].map(m=>[m[1],m[2]||""]);
const vaT=x=>vaTxt(vaTags(x.replace(/<(?:\w+:)?rPh[\s>][\s\S]*?<\/(?:\w+:)?rPh>/g,""),"t").map(m=>m[1]).join(""));
/* « AB » → 27 */
const vaCol=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
/* Nombre comme Excel le montre, pour les formats qu'on trouve dans un tel tableau : 0012, 1,20, « MW »0, dates. Le reste : le nombre tel quel */
function vaNum(v,f){const x=Number(v);if(v===""||!isFinite(x))return v;
  const nu=f.replace(/"[^"]*"|\\.|\[[^\]]*\]/g,"");
  if(/[yd]/i.test(nu)&&!/general/i.test(nu)){const d=new Date(Math.round((x-25569)*864e5));return isNaN(d)?v:d.toLocaleDateString("fr-FR",{timeZone:"UTC"})}
  const m=/^((?:"[^"]*"|\\.)*)([#0]*0)(?:\.(0+))?(%?)((?:"[^"]*"|\\.)*)$/.exec(f.split(";")[0]),lit=s=>s.replace(/"([^"]*)"|\\(.)/g,(a,b,c)=>b??c);
  if(!m)return String(Number(x.toPrecision(15))).replace(".",",");
  const [e,d]=Math.abs(m[4]?x*100:x).toFixed((m[3]||"").length).split(".");
  return lit(m[1])+(x<0?"-":"")+e.padStart(m[2].replace(/#/g,"").length,"0")+(d?","+d:"")+m[4]+lit(m[5])}
const VAFMT={1:"0",2:"0.00",9:"0%",10:"0.00%",14:"d",15:"d",16:"d",17:"d",22:"d"};
/* un onglet → [[n° de ligne Excel, [cases]]…], sans les lignes vides */
function vaFeuille(x,SS,FM){const R=new Map();let l=0;
  for(const [a,ct] of vaTags(x,"row")){l=+vaAt(a,"r")||l+1;let c=-1;const C=[];
    for(const [b,v] of vaTags(ct,"c")){const r=/^[A-Z]+/.exec(vaAt(b,"r"));c=r?vaCol(r[0]):c+1;if(!v)continue;
      const t=vaAt(b,"t"),w=(vaTags(v,"v")[0]||[,""])[1],s=t==="s"?SS[+w]||"":t==="inlineStr"?vaT(v):t==="e"?"":t==="b"?(w==="1"?"VRAI":"FAUX"):t==="str"?vaTxt(w):vaNum(w,FM[+vaAt(b,"s")]||"");
      if(s)C[c]=s}
    if(C.length)R.set(l,C)}
  /* cases fusionnées sur plusieurs lignes (« Températures » à côté de dix variables) : le mot vaut pour chaque ligne */
  for(const [a] of vaTags(x,"mergeCell")){const m=/^([A-Z]+)(\d+):[A-Z]+(\d+)$/.exec(vaAt(a,"ref"));if(!m||+m[3]<=+m[2])continue;
    const k=vaCol(m[1]),v=(R.get(+m[2])||[])[k];if(v)for(let i=+m[2]+1;i<=+m[3];i++){const C=R.get(i);if(C&&!C[k])C[k]=v}}
  return [...R].sort((a,b)=>a[0]-b[0]).map(([n,C])=>[n,Array.from(C,v=>v||"")])}
/* Ligne des titres de colonnes : une des premières lignes, bien remplie, avec des mots courts, tous différents et presque sans chiffres. Dans le doute, aucune (-1) : les cases sont alors montrées sans titre */
function vaTitres(R){const T=R.slice(0,30).map(r=>r[1].filter(Boolean)),max=Math.max(0,...T.map(c=>c.length));
  return T.findIndex((c,i)=>i<R.length-1&&c.length>1&&c.length>=max*.6&&new Set(c).size===c.length&&c.every(v=>v.length<=40&&!/^[\d\s.,%-]+$/.test(v))&&c.filter(v=>/\d/.test(v)).length<=c.length/4)}
async function vaLire(f,dit){
  const sig=new Uint8Array(await f.slice(0,4).arrayBuffer());
  if(sig[0]===0xd0&&sig[1]===0xcf)throw new Error("ancien");if(sig[0]!==80||sig[1]!==75)throw new Error("autre");
  const z=await unzip(f),N=Object.keys(z),lis=async n=>n&&z[n]?new TextDecoder().decode(await z[n]()):"",wb=N.find(n=>/^\/?xl\/workbook\w*\.xml$/.test(n));
  if(!wb)throw new Error(N.some(n=>/\.xlsb$|^xl\/workbook\.bin$/.test(n))?"ancien":"autre");
  const W=await lis(wb),RL=Object.fromEntries(vaTags(await lis(wb.replace(/([^/]+)$/,"_rels/$1.rels")),"Relationship").map(([a])=>[vaAt(a,"Id"),[vaAt(a,"Type"),coVers(wb,vaAt(a,"Target"))]])),
    de=t=>(Object.values(RL).find(r=>r[0].endsWith("/"+t))||[])[1];
  const SS=vaTags(await lis(de("sharedStrings")),"si").map(m=>vaT(m[1])),st=await lis(de("styles")),NF=Object.assign({},VAFMT,Object.fromEntries(vaTags(st,"numFmt").map(([a])=>[vaAt(a,"numFmtId"),vaTxt(vaAt(a,"formatCode"))]))),
    FM=vaTags((vaTags(st,"cellXfs")[0]||[,""])[1],"xf").map(([a])=>NF[vaAt(a,"numFmtId")]||"");
  const F=vaTags((vaTags(W,"sheets")[0]||[,""])[1],"sheet"),out=[];
  for(let i=0;i<F.length;i++){dit(i+1,F.length);await new Promise(r=>setTimeout(r));/* l'écran reste vivant entre deux onglets */
    const R=vaFeuille(await lis((RL[vaAt(F[i][0],"\\w+:id")]||[])[1]),SS,FM);if(R.length)out.push({n:vaTxt(vaAt(F[i][0],"name")),h:vaTitres(R),r:R})}
  if(!out.length)throw new Error("vide");return out}

/* ---------- Recherche ---------- */
/* sans accents ni majuscules ; « 1,5 » et « 1.5 » pareils ; même nombre de lettres qu'avant, pour surligner au bon endroit */
const vaN=s=>norm(s).replace(/’/g,"'").replace(/(\d),(?=\d)/g,"$1.");
/* Mots qui veulent dire pareil, reconnus en entier (« temp. » mais pas « temps »). À compléter d'après le vrai tableau de Gio */
const VASYN=["defauts?|def|alarmes?|alarms?|alm|faults?","temperatures?|temp|t°c?"];
const VAPT=["de","du","des","le","la","les","et","au","aux","un","une"];/* petits mots : ne bloquent pas la recherche, mais comptent pour l'ordre (palier DE) */
/* Nom court d'un mapping (Gio 01/01) : « mapping_V1_13_2.xlsx » s'affiche « mapping_v1.13 » ; si deux mappings donnent le même nom court, la version entière, puis le nom du fichier */
const vaCourt=(n,tout)=>{const b=n.replace(/\.xls[xm]$/i,""),m=/^(.*?)[\s_-]*\bv(\d+)[. -](\d+)((?:[. -]\d+)*)(.*)$/i.exec(b.replace(/_/g," "));return m?(m[1]?m[1].trim().replace(/ /g,"_")+"_":"")+"v"+m[2]+"."+m[3]+(tout?m[4].replace(/[ _-]/g,"."):"")+m[5]:b};
const vaNom=T=>{for(const t of [false,true]){const n=vaCourt(T.n,t);if(VAT.filter(x=>vaCourt(x.n,t)===n).length<2)return n}return T.n.replace(/\.xls[xm]$/i,"")};
/* mapping choisi pour la recherche (gardé sur l'appareil), vide = tous ; celui qui a été retiré ne compte plus */
const vaSel=()=>{let c="";try{c=localStorage.getItem("mapping")||""}catch(e){}return VAT&&VAT.length>1&&VAT.some(T=>T.id===c)?c:""};
function vaSelSet(v){try{localStorage.setItem("mapping",v)}catch(e){}VAM=VAP;renderHome()}
const vaChoix=()=>VAT.length>1?`<select class="vach" aria-label="Chercher dans" onchange="vaSelSet(this.value)"><option value="">Tous les mappings (${VAT.length})</option>${VAT.map(T=>`<option value="${esc(T.id)}"${T.id===vaSel()?" selected":""}>${esc(vaNom(T))}</option>`).join("")}</select>`:"";
const vaMots=q=>{const L=vaN(q).replace(/(^|\s)[dl]'/g," ").split(/\s+/).filter(Boolean),pl=L.some(w=>!VAPT.includes(w));
  return L.map(w=>{const s=VASYN.find(g=>new RegExp("^(?:"+g+")\\.?$").test(w));
    return {w,b:/^[a-z]{5,}s$/.test(w)?w.slice(0,-1):w,d:/\d/.test(w),p:pl&&VAPT.includes(w),s:s&&new RegExp("(?:^|[^a-z0-9])(?:"+s+")(?![a-z0-9°])"),g:s}})};
const vaColle=s=>s.replace(/\s+/g,"");
/* le numéro exact d'abord (0), puis le mot entier, M1.2.3.1 avant M1.2.30, puis un bout de mot, puis un mot qui veut dire pareil */
function vaRang(r,W,q){const C=r.c.filter(Boolean).map(vaN),K=C.map(vaColle);if(K.includes(q))return 0;
  const T=C.flatMap(c=>c.split(/[^a-z0-9._°-]+/)).map(t=>t.replace(/[.-]+$/,"")).concat(K);let n=1;
  for(const {w,b,p} of W){if(T.includes(w))continue;if(p){n++;continue}const S=T.filter(t=>t.startsWith(b));n+=S.some(t=>!/\d/.test(t[b.length]||""))?1:S.length?2:r.t.includes(b)?3:4}
  return n}
function vaTrouve(q){const W=vaMots(q),k=vaColle(vaN(q)),out=[];if(!W.length||!VAT)return [];const ch=vaSel();
  for(const T of VAT)if(!ch||T.id===ch)for(const f of T.f)for(const r of f.R){let col=null;
    if(W.every(m=>m.p||r.t.includes(m.b)||(m.d&&(col=col||vaColle(r.t)).includes(m.b))||(m.s&&m.s.test(r.t))))out.push([vaRang(r,W,k)+(r.e?1000:0),f,r,T])}/* la ligne des titres : tout à la fin */
  return out.sort((a,b)=>a[0]-b[0])}/* à égalité : l'ordre du tableau */
/* texte avec les mots cherchés surlignés */
function vaMarq(v,re){const t=vaN(v);if(!re||t.length!==v.length)return esc(v);let h="",i=0;for(const m of t.matchAll(re)){h+=esc(v.slice(i,m.index))+"<mark>"+esc(v.slice(m.index,m.index+m[0].length))+"</mark>";i=m.index+m[0].length}return h+esc(v.slice(i))}
/* un résultat : le mapping s'il y en a plusieurs, l'onglet et la ligne Excel, puis toutes les cases remplies, sous le titre de leur colonne */
const vaCarte=([,f,r,T],re)=>`<div class="var">${VAT.length>1?`<p class="mut">${esc(vaNom(T))}</p>`:""}<small>${esc(f.n)}<i>ligne ${r.l}</i></small><div>${r.c.map((v,i)=>v?`<span>${f.h[i]&&!r.e?`<em>${esc(f.h[i])}</em>`:""}${vaMarq(v,re)}</span>`:"").join("")}</div></div>`;

/* ---------- Écran ---------- */
const openVar=()=>{vaArm="";VAM=VAP;openTst("v","v");if(VAT===null&&!VAE)vaLoad().then(()=>{if(S.tst==="v")renderHome()})};
const vaPret=x=>({id:x.id,n:x.n,t:x.t,f:x.f.map(f=>({n:f.n,h:f.h<0?[]:f.r[f.h][1],R:f.r.map(([l,c],i)=>({l,c,t:vaN(c.filter(Boolean).join(" | ")),e:i===f.h}))}))});
const vaPos=x=>+x.id.replace("t","");/* ordre d'ajout */
async function vaLoad(){VAE="Lecture…";try{const T=await vaTx("readonly",o=>o.getAll()),de=i=>T.find(x=>x.id===i);for(const i of [1,2]){const p=de("p"+i);if(p)VPR[i]=vpPret(p)}VAT=T.filter(x=>!/^p/.test(x.id)).sort((a,b)=>vaPos(a)-vaPos(b)).map(vaPret);VAE=""}catch(e){VAE="";VAT=null;toast("Les mappings n’ont pas pu être lus. Reviens sur cette page pour réessayer.")}}
/* recherche gardée en passant d'un onglet à l'autre : la même variable dans le tableau, puis dans le programme */
function vaOng(k){VAO=k;VAM=VAP;renderHome();window.scrollTo(0,0)}
const vaCherche=()=>VAO==="t"?!!VAT&&VAT.length>0:VAO==="p"?!!(VPR[1]||VPR[2]):vpDeux();/* quelque chose à chercher dans cet onglet */
/* appelée par renderList ; la recherche est la barre du haut (S.q), comme dans Procédures */
function vaHtml(){const hd='<div class="dh"><button onclick="pgGo(0)">‹ Accueil</button><h2>Variables</h2></div><div class="seg vas">'+[["t","Mapping"],["p","Programme"],["c","Comparer"]].map(([k,t])=>`<button class="${k===VAO?"on":""}" aria-pressed="${k===VAO}" onclick="vaOng('${k}')">${t}</button>`).join("")+'</div>';
  if(VAE||VAT===null)return hd+`<div class="empty">${esc(VAE||"Les mappings n’ont pas encore pu être lus.")}</div>`;
  if(VAO!=="t")return hd+(VAO==="p"?vpHtml():vcHtml());
  const plus=p=>`<div class="acts"><button${p} onclick="vaPick('')">${VAT.length?"Ajouter un mapping":"Importer mon mapping Excel"}</button></div>`;
  if(!VAT.length)return hd+'<div class="empty">Aucun mapping sur cet appareil.<br>Importe ton fichier Excel : il reste ici, même sans Internet.</div>'+plus(' class="p"');
  if(S.q.trim()){const L=vaTrouve(S.q),W=vaMots(S.q).filter(m=>!m.p&&m.b.length>1)/* surligner chaque « m » n'aiderait pas */,re=W.length?new RegExp(W.map(m=>m.b.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+(m.g?"|(?:"+m.g+")(?![a-z0-9°])":"")).join("|"),"g"):null;
    if(!L.length)return hd+vaChoix()+'<div class="empty">Aucune variable trouvée.<br>Essaie avec un seul mot, ou le début du numéro.</div>';
    return hd+vaChoix()+`<p class="mut van">${plural(L.length,"ligne")} dans ${plural(new Set(L.map(x=>x[1])).size,"onglet")}</p>`+L.slice(0,VAM).map(x=>vaCarte(x,re)).join("")+(L.length>VAM?`<div class="acts"><button onclick="VAM+=VAP;renderHome()">Voir la suite</button></div>`:"")}
  return hd+vaChoix()+VAT.map(T=>`<div class="var"><b>${esc(vaNom(T))}</b>
    <div class="acts"><button data-t="${esc(T.id)}" onclick="vaPick(this.dataset.t)">Remplacer</button><button class="d" data-t="${esc(T.id)}" onclick="vaDel(this.dataset.t)">${vaArm===T.id?"Confirmer ?":"Retirer"}</button></div></div>`).join("")+plus("")
    +'<p class="mut">Tape un défaut, un mot ou un numéro : tous les onglets sont cherchés en même temps. Garde bien tes fichiers Excel : ils ne sont pas dans la sauvegarde de tes fiches.</p>'}
function vaPick(id){VAI=id;$("#vafile").click()}
async function vaDel(id){if(vaArm!==id){vaArm=id;renderHome();setTimeout(()=>{if(vaArm===id){vaArm="";if(S.tst==="v")renderHome()}},4000);return}
  vaArm="";try{await vaTx("readwrite",o=>o.delete(id));VAT=VAT.filter(T=>T.id!==id);toast("Mapping retiré de cet appareil.")}catch(e){toast("Impossible de retirer le mapping.")}if(S.tst==="v")renderHome()}
const VAERR={ancien:"Ce fichier est dans un ancien format, ou protégé par un mot de passe. Dans Excel : « Enregistrer sous », format .xlsx, sans mot de passe.",autre:"Ce n’est pas un tableau Excel (.xlsx).",vide:"Ce tableau est vide.","abîmé":"Ce fichier est abîmé."};
async function vaFile(ev){const f=ev.target.files[0];ev.target.value="";if(!f||VAE||!VAT)return;const id=VAT.some(T=>T.id===VAI)?VAI:"t"+Date.now();
  const dit=(i,n)=>{VAE=`Lecture du mapping… ${i?i+" / "+n:""}`;if(S.tst==="v")renderHome()};dit();
  try{const pris=n=>VAT.some(T=>T.id!==id&&T.n===n);let n=f.name;for(let k=2;pris(n);k++)n=f.name.replace(/(\.\w+)?$/,` (${k})$1`);/* même nom qu'un autre mapping : les deux sont gardés */
    const x={id,n,t:Date.now(),f:await vaLire(f,dit)};await vaTx("readwrite",o=>o.put(x));{const k=VAT.findIndex(T=>T.id===id);VAT=k<0?VAT.concat(vaPret(x)):VAT.map((T,i)=>i===k?vaPret(x):T)}VAM=VAP;
    toast(`Mapping importé : ${plural(x.f.length,"onglet")}.`);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}
  catch(e){toast((e&&VAERR[e.message]||(e&&e.name==="QuotaExceededError"?"Plus assez de place sur l’appareil.":"Ce fichier n’a pas pu être lu."))+(VAT.length?" Tes mappings n’ont pas changé.":""))}
  VAE="";if(S.tst==="v")renderHome()}

/* ---------- Glisser entre l'accueil (page 1) et Variables (page 2) ----------
   Seulement sur ces deux écrans, à un doigt, et si le geste part nettement sur le côté : le défilement, l'appui long et le déplacement d'un dossier gardent la priorité. Sur ordinateur : les points du bas ou la flèche. */
const pgIci=()=>S.tst==="v"?1:document.body.classList.contains("acc")?0:-1;
let PGB=false;/* changement de page en cours */
function pgGo(v){if(PGB||pgIci()===v)return;const h=$("#home"),s=v?-1:1,va=()=>{if(v)openVar();else goUp("v")},mettre=(x,o,t)=>{h.style.transition=t;h.style.transform=x?`translateX(${x}%)`:"";h.style.opacity=o};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){mettre(0,"","");va();return}
  PGB=true;document.body.classList.add("pgb");mettre(s*45,"0","transform .12s ease-in,opacity .12s");
  setTimeout(()=>{try{va()}finally{mettre(-s*45,"0","none");h.getBoundingClientRect();mettre(0,"","transform .2s ease-out,opacity .2s");setTimeout(()=>{h.style.transition="";PGB=false;document.body.classList.remove("pgb")},210)}},120)}
(()=>{let G=null,fin=0;const h=$("#home"),lache=()=>{if(G&&G.on){h.style.transition="transform .18s ease-out";h.style.transform="";setTimeout(()=>{if(!PGB&&!G)h.style.transition=""},190)}G=null;if(!PGB)document.body.classList.remove("pgb")};
  const libre=e=>e.touches.length===1&&!PGB&&!PORTE&&pgIci()>=0&&h.style.display!=="none"&&!document.querySelector(".ov.on")&&$("#big").style.display!=="flex"&&document.documentElement.classList.contains("fixe")&&!(e.target.closest&&e.target.closest("input,#svb,#svc"))&&getSelection().isCollapsed;
  document.addEventListener("touchstart",e=>{lache();if(libre(e)){const p=e.touches[0];G={x:p.clientX,y:p.clientY,t:Date.now(),d:0,on:false}}},{passive:true});
  document.addEventListener("touchmove",e=>{if(!G)return;if(e.touches.length>1||document.querySelector(".fold.drag")){lache();return}
    const p=e.touches[0],dx=p.clientX-G.x,dy=p.clientY-G.y;
    if(!G.on){if(Math.hypot(dx,dy)<10)return;if(Math.abs(dx)<Math.abs(dy)*1.5){G=null;return}G.on=true;document.body.classList.add("pgb")}
    if(e.cancelable)e.preventDefault();G.d=dx;const bon=pgIci()?dx>0:dx<0;h.style.transition="none";h.style.transform=`translateX(${bon?dx:dx*.15}px)`/* pas de page de ce côté : ça résiste */},{passive:false});
  document.addEventListener("touchend",()=>{if(!G)return;const {on,d,t}=G,v=pgIci()?0:1,ok=on&&(v?d<0:d>0)&&(Math.abs(d)>80||(Math.abs(d)>35&&Date.now()-t<300));if(on)fin=Date.now();if(ok){G=null;pgGo(v)}else lache()});
  document.addEventListener("touchcancel",lache);
  /* le doigt qui se lève après avoir glissé n'ouvre pas la carte qui est dessous */
  document.addEventListener("click",e=>{if(e.isTrusted&&Date.now()-fin<350){fin=0;e.preventDefault();e.stopImmediatePropagation()}},true)})();
