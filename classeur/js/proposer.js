/* Groupes déjà enregistrés chez le client (demande de Gio 31/12) : dans une nouvelle fiche client, les groupes déjà saisis
   dans les autres fiches de ce client sont proposés. Seulement une proposition : rien n'est rempli sans toucher, un autre groupe se tape à la main.
   Tout est relu dans les fiches, rien n'est stocké à part. Heures moteur, mesures, dates et signatures ne sont jamais reprises. */
/* formulaire → {information du groupe : champ} ; « mod » marque / modèle, a… = alternateur */
const GPK={isoident:{rep:"repere",mod:"gemod",ser:"geserie",kva:"gkva",act:"constr",aty:"type",ase:"serie",vol:"volt",site:"site",adr:"adresse"},
  ident:{rep:"repere",mod:"type",ser:"groupe",kva:"pkva",kw:"pnom",site:"site",adr:"adresse"},pv:{rep:"repere"},pres:{mod:"fge",site:"site"}};
const gpSec=f=>f.sections.find(s=>GPK[s.form]);
const gpN=v=>norm(v).replace(/[^a-z0-9]+/g,"");/* « GE 1 » = « GE1 » */
const gpLire=f=>{const s=gpSec(f),g={};if(s)for(const [k,c] of Object.entries(GPK[s.form])){const v=String((s.data||{})[c]||"").trim();if(v)g[k]=v}return g};
/* même groupe : au moins le n° de série, le repère ou le modèle en commun, et aucune information qui dit le contraire */
const gpMeme=(a,b)=>{const eq=k=>!!a[k]&&!!b[k]&&gpN(a[k])===gpN(b[k]),non=k=>!!a[k]&&!!b[k]&&!eq(k);
  if(eq("ser"))return true;if(["ser","rep","site","mod","ase","kva"].some(non))return false;
  return eq("rep")||eq("ase")||(eq("mod")&&(gpSeul(a)||gpSeul(b)))};
const gpSeul=g=>!g.rep&&!g.ser;/* feuille de présence : le modèle seulement */
/* groupes du client ; à égalité, la fiche la plus récente d'abord ; ses cases vides sont complétées par les plus anciennes */
function gpListe(f){const k=norm(clientOf(f)||""),L=[];if(!k)return L;
  /* les fiches avec n° de série d'abord, puis repère, puis modèle seul : une fiche peu remplie rejoint le bon groupe au lieu d'en faire un deuxième */
  const rg=g=>g.ser?0:g.rep?1:2;
  clientFiches(k).filter(x=>!same(x.id,f.id)).sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0)).map(gpLire).sort((a,b)=>rg(a)-rg(b)).forEach(g=>{if(!g.rep&&!g.mod&&!g.ser&&!g.ase)return;
    const o=L.find(y=>gpMeme(y,g));if(!o){L.push(g);return}
    /* adresse avec son site, constructeur avec sa référence : jamais mélangés entre deux fiches */
    const P=[["site","adr"],["act","aty"]];P.forEach(p=>{if(!p.some(c=>o[c]))p.forEach(c=>{if(g[c])o[c]=g[c]})});
    for(const c in g)if(!o[c]&&!P.some(p=>p.includes(c)))o[c]=g[c]});
  return L}
const gpNom=(g,site)=>[g.rep,g.mod,g.ser&&"n° "+g.ser,!g.ser&&g.kva&&g.kva+" kVA",!g.rep&&!g.mod&&!g.ser&&"alternateur n° "+g.ase,site&&g.site].filter(Boolean).join(" · ");
/* nouvelle fiche, ou fiche dont le groupe est encore vide ; pas dans un 2e contrôle, où le groupe est déjà repris */
let GPL=[],GPT=false,GPF="";/* groupes affichés, liste entière demandée, et pour quelle fiche */
function gpH(){if(!E)return "";if(GPF!==E.id){GPF=E.id;GPT=false}const me=gpLire(E);GPL=[];
  if(!gpSec(E)||isoD(E,"isotrav").src||(S.fiches.some(f=>same(f.id,E.id))&&(me.rep||me.mod||me.ser)))return "";
  const ici=g=>!me.site||!g.site||gpN(g.site)===gpN(me.site);
  GPL=gpListe(E);GPL=GPL.filter(ici).concat(GPL.filter(g=>!ici(g)));if(!GPL.length)return "";
  const n=GPT||GPL.length<=5?GPL.length:4,pris=g=>["rep","mod","ser"].some(k=>me[k])&&["rep","mod","ser"].every(k=>!GPK[gpSec(E).form][k]||gpN(me[k])===gpN(g[k])||(!me[k]&&!g[k]));
  return `<div class="gpl"><div class="mut">${GPL.length>1?"Groupes déjà enregistrés":"Groupe déjà enregistré"} chez ce client. Touche pour remplir, ou tape un autre groupe dans les cases.</div>`
    +GPL.slice(0,n).map((g,i)=>`<button type="button" onclick="gpPrend(${i})">${pris(g)?"✓ ":""}${esc(gpNom(g,!ici(g)||new Set(GPL.map(x=>gpN(x.site)).filter(Boolean)).size>1))}</button>`).join("")
    +(n<GPL.length?`<button type="button" onclick="GPT=true;gpMaj()">Voir les ${GPL.length-n} autres</button>`:"")+"</div>"}
const gpMaj=()=>{const e=document.getElementById("gpl");if(e)e.innerHTML=gpH()};
/* le groupe touché remplit ses cases. Une case qu'il ne connaît pas est vidée seulement si elle vient d'un autre groupe proposé : jamais deux groupes mélangés */
function gpPrend(i){const g=GPL[i],s=E&&gpSec(E);if(!g||!s)return;const K=GPK[s.form],D=s.data=s.data||{},me=gpLire(E),v={...g};
  if(s.form==="pv"&&!v.rep)v.rep=g.mod||g.ser||"";if(s.form==="pres"&&!v.mod)v.mod=g.rep||(g.kva?g.kva+" kVA":"");
  const lieu=!!g.site&&gpN(g.site)!==gpN(me.site);/* groupe d'un autre site : le site et l'adresse suivent */
  for(const [k,c] of Object.entries(K)){if((k==="site"||k==="adr")&&!lieu)continue;if(k==="act"&&!isoNew(E))continue;if(E.iso&&E.iso!==2&&(k==="kva"||k==="vol"))continue;
    if(v[k])D[c]=v[k];else if(me[k]&&GPL.some(x=>x!==g&&x[k]===me[k]))D[c]=""}
  if(isoNew(E))D._ca=D.constr?0:1;
  const el=document.getElementById("gpl"),y=el?el.getBoundingClientRect().top:0;edHtml();const e2=document.getElementById("gpl");if(e2)$("#ed").scrollTop+=e2.getBoundingClientRect().top-y;
  if(isoNew(E)&&D.volt&&D.volt!==me.vol)isoUtAll();/* tension d'essai suivant la tension reprise */
  toast("Groupe repris"+(lieu&&K.site?", avec son site":"")+". Vérifie sur la plaque.");
  if(isoNew(E))isoAuto({k:"type"});
  const p=K.kw&&document.querySelector(`#edbody [data-k="${K.kw}"]`);if(p)ein(p)/* charges en % recalculées */}
document.addEventListener("input",e=>{const d=e.target&&e.target.dataset;if(d&&d.d!=null&&E&&e.target.closest("#edbody"))gpMaj()});
