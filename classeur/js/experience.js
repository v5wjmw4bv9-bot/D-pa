/* ---------- EXPÉRIENCE : retours d'expérience (Gio 27/12) ----------
   Un cas réel vécu, écrit en 2 minutes : cinq questions fixes, équipement et photos facultatifs.
   Fiche simple (simple:1) marquée exp:1 ; les cinq réponses sont les étapes de la fiche (ti = la question), donc photos, recherche, export et PDF marchent comme ailleurs.
   Lien facultatif vers une fiche Dépannage ou Procédure : f.proc = id de cette fiche. Il se voit à l'écran dans les deux sens (« Déjà vécu »), jamais dans le PDF. */
const EXPT=[["Ce que j’ai vu","Ex : ne démarre pas, texte exact du défaut"],["Ce que j’ai cherché","Même ce qui n’a rien donné"],["La vraie cause","Ex : connecteur desserré"],["Ce que j’ai fait","Ex : connecteur refait, essai bon"],["Ce que je retiens","À vérifier en premier la prochaine fois"]];
const expItems=()=>EXPT.map(([ti])=>({ti,t:"",files:[]}));
/* rubriques à montrer : les questions laissées vides sont absentes du PDF (sauf fiche toute vide : aperçu du modèle) */
const expSecs=f=>{if(!f.exp)return f.sections;const plein=it=>String(it.t||"").trim()||it.files.length;
  return f.sections.map(s=>s.items.some(plein)?Object.assign({},s,{items:s.items.filter(plein)}):s)};
/* écran « Modifier » : i = rubrique des étapes */
const expHtml=(i,s)=>s.items.map((it,j)=>`<div class="sst"><div class="row"><b class="grow">${esc(it.ti)}</b><button class="cam" aria-label="Ajouter une photo" onclick="galGo(${i},'${j}')">${CAMSVG}</button></div>
    <textarea data-s="${i}" data-j="${j}" data-k="t" oninput="ein(this)" placeholder="${esc((EXPT[j]||["",""])[1])}" spellcheck="true" autocorrect="on" lang="fr">${esc(it.t)}</textarea>${phsHtml(i,String(j),it.files)}</div>`).join("")
  +`<div class="k">Fiche liée (facultatif)</div>${procPick(-1,"",E)}`;
/* « Déjà vécu » : les cas réels liés à une fiche, le plus récent en premier, avec leur cause */
const dvOf=f=>S.fiches.filter(x=>x.exp&&same(x.proc,f.id)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
const dvHtml=f=>{const L=dvOf(f);return L.length?`<div class="k">Déjà vécu</div>`+L.map(x=>{const c=x.sections.flatMap(s=>s.items).find(it=>it.ti===EXPT[2][0]),t=c?String(c.t||"").trim():"";
  return `<div class="card" style="border-left-color:${ICOL["a:Expérience"]}" data-id="${esc(x.id)}" onclick="goProc(this.dataset.id)"><h2>${esc(x.titre)}</h2>${t?`<div class="sub">${esc(t)}</div>`:""}<span class="mut">${new Date(x.createdAt||Date.now()).toLocaleDateString("fr-FR")}</span></div>`}).join(""):""};
/* en haut de la fiche ouverte : bouton qui descend aux cas réels */
const dvBtn=f=>{const n=dvOf(f).length;return n?`<button onclick="$('#pvx').scrollIntoView({behavior:'smooth',block:'end'})">Déjà vécu (${n}) ↓</button>`:""};
