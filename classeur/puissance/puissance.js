/* ---------- FEUILLE « PUISSANCE » SEULE, pour l'écran d'accueil du téléphone (Gio 29/12) ----------
   Même feuille et mêmes calculs que dans le classeur (groupe.js et calculs.js) : rien à recopier ici.
   Aucune fiche n'est lue : la feuille s'ouvre aussi sur un appareil vide. */
ccOpen("p");
if("serviceWorker" in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
