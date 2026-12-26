/* ---------- Démarrage ---------- */
(async()=>{
  try{db=await openDb();await load();const m=await DB.get("meta","dirty");S.dirty=!!(m&&m.v);REV=(m&&m.r)||null;await cleanup().catch(()=>{});/* le ménage peut attendre la prochaine ouverture */await orgCleanup();
    if(!S.dirty&&!await DB.get("meta","saved"))await sigSave(clSig(S.fiches,S.listes));/* classeur déjà sauvegardé avant l'arrivée des empreintes */
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){db=null}
  renderHome();
  try{const d=db&&await DB.get("meta","draft");if(d&&d.v&&d.v.sections&&fixFiche(d.v)){E=d.v;draftSnap=JSON.stringify(E);edOpen(true);toast("Fiche en cours récupérée : pense à l’enregistrer.");return}}catch(e){}
  if(db&&!(S.fiches&&S.fiches.length))openOv("restore");
})();
/* l'outil d'aperçu PDF se prépare en arrière-plan, une fois l'accueil affiché : le premier PDF s'ouvre plus vite */
window.addEventListener("load",()=>setTimeout(()=>pjLoad().catch(()=>{}),800));
