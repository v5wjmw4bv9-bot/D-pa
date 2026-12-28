/* ---------- Démarrage ---------- */
/* Compteur d'inconnus (demandé par Gio 28/12) : seul un appareil sans aucune donnée est compté, jamais ceux où le classeur est ouvert.
   Rien du classeur n'est envoyé : juste « /appareil-sans-donnees » au compte GoatCounter ci-dessous. Vide = compteur éteint. Sans réseau, rien ne se passe. */
const VISITES="";
function visite(c=VISITES){if(!c||PORTE!=="vide")return;const i=new Image();i.referrerPolicy="no-referrer";i.src="https://"+c+".goatcounter.com/count?p=/appareil-sans-donnees&rnd="+Date.now()}
(async()=>{
  const lent=setTimeout(()=>{if(PORTE==="attente")porte("lent")},8000);
  try{db=await openDb();await load();porte(await dejaUtilise()?"":"vide");visite();const m=await DB.get("meta","dirty");S.dirty=!!(m&&m.v);REV=(m&&m.r)||null;await svtLoad();await cleanup().catch(()=>{});/* le ménage peut attendre la prochaine ouverture */await orgCleanup();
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
const hlShow=t=>{$("#hl").textContent=t};
if("serviceWorker" in navigator&&location.protocol!=="file:"){
/* la copie s'ouvre d'abord ; une nouvelle version reçue derrière s'affiche à l'ouverture suivante */
let maj=false;
const majShow=()=>{if(maj)return;if(PORTE){if(PORTE==="attente"||PORTE==="lent")setTimeout(majShow,500);/* fiches encore en lecture */return}maj=true;toast("Nouvelle version reçue : ferme et rouvre le site pour la voir.")};
navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="nouvelle version")majShow()});
window.addEventListener("load",()=>{
  /* reçue avant que la page soit prête à écouter : la copie gardée n'a déjà plus le même numéro ?v= que la page */
  const v=document.querySelector('script[src*="demarrage.js"]').getAttribute("src");
  caches.match(new URL("./",location.href).href).then(r=>r&&r.text()).then(t=>{if(t&&!t.includes(v))majShow()}).catch(()=>{});
  const neuf=!navigator.serviceWorker.controller;hlShow("Ouverture sans Internet : pas encore prête.");
  navigator.serviceWorker.register("sw.js").catch(()=>{});
  navigator.serviceWorker.ready.then(()=>{hlShow("✓ Le site s’ouvre sans Internet sur cet appareil.");if(neuf&&!PORTE)toast("Prêt : le site s’ouvre maintenant sans Internet.")})})}
