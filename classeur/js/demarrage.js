/* ---------- Démarrage ---------- */
(async()=>{
  const lent=setTimeout(()=>{if(PORTE==="attente")porte("lent")},8000);
  coLoad().catch(()=>{}).then(()=>{if(db&&$("#home").style.display!=="none")renderHome()});/* cours : lus à part, une panne ou une lenteur ici ne bloque jamais les fiches */
  try{db=await openDb();await load();porte(await dejaUtilise()?"":"vide");const m=await DB.get("meta","dirty");S.dirty=!!(m&&m.v);REV=(m&&m.r)||null;await svtLoad();await codeLoad();await cleanup().catch(()=>{});/* le ménage peut attendre la prochaine ouverture */await orgCleanup();
    if(!S.dirty&&!await DB.get("meta","saved"))await sigSave(clSig(S.fiches,S.listes));/* classeur déjà sauvegardé avant l'arrivée des empreintes */
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){db=null;porte("panne")}
  clearTimeout(lent);
  renderHome();
  try{const d=db&&await DB.get("meta","draft");if(d&&d.v&&d.v.sections&&fixFiche(d.v)){E=d.v;draftSnap=JSON.stringify(E);edOpen(true);toast("Fiche en cours récupérée : pense à l’enregistrer.");return}}catch(e){}
  if(db&&!PORTE&&!(S.fiches&&S.fiches.length))openOv("restore");
})();
/* l'outil d'aperçu PDF se prépare en arrière-plan, une fois l'accueil affiché : le premier PDF s'ouvre plus vite */
window.addEventListener("load",()=>setTimeout(()=>pjLoad().catch(()=>{}),800));
/* ouverture sans Internet (sw.js) : une copie du site est gardée sur l'appareil. L'état est écrit dans « Sauvegarde ». */
/* recharge la page : la copie gardée, déjà complète, s'affiche (même sans réseau) */
function majGo(b){b.disabled=true;b.textContent="Mise à jour…";location.reload()}
const hlShow=t=>{$("#hl").textContent=t};
if("serviceWorker" in navigator&&location.protocol!=="file:"){
/* La copie s'ouvre d'abord. Une nouvelle version reçue derrière fait apparaître « Mise à jour appli » à l'accueil (demandé par Gio 30/12) ; sinon elle s'affiche à l'ouverture suivante. */
const majShow=()=>document.body.classList.add("maj");
/* la copie gardée n'a plus le même numéro ?v= que la page affichée : elle est plus récente */
const majVoir=()=>caches.match(new URL("./",location.href).href).then(r=>r&&r.text()).then(t=>{if(t&&verOf(t)!==CODEV)majShow()}).catch(()=>{});
navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="nouvelle version")majShow()});
/* retour sur le classeur resté ouvert (icône de l'iPhone) : on demande à sw.js s'il y a du nouveau, une fois par minute au plus */
let majT=Date.now();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;majVoir();
  const w=navigator.serviceWorker.controller;if(w&&Date.now()-majT>60000){majT=Date.now();w.postMessage("vérifier")}});
window.addEventListener("load",()=>{
  majVoir();/* reçue avant que la page soit prête à écouter */
  const neuf=!navigator.serviceWorker.controller;hlShow("Ouverture sans Internet : pas encore prête.");
  navigator.serviceWorker.register("sw.js").catch(()=>{});
  navigator.serviceWorker.ready.then(()=>{hlShow("✓ Le site s’ouvre sans Internet sur cet appareil.");if(neuf&&!PORTE)toast("Prêt : le site s’ouvre maintenant sans Internet.")})})}
