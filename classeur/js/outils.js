/* =====================================================================
   CLASSEUR DÉPANNAGE – le code est rangé en plusieurs fichiers (dossier js/),
   chargés dans cet ordre par index.html :
   outils.js    petites fonctions communes
   donnees.js   stockage sur le téléphone (IndexedDB), export / import
   modeles.js   modèles de fiches, formulaires, exemples fictifs
   isolement.js contrôle d'isolement : seuils, calculs, conclusion, liste « À faire »
   sondes.js    sonde PT100 (Ω → °C) pour la température du bobinage
   annexe-isolement.js page 2 « Annexe technique » du contrôle d'isolement
   controle2.js 2e contrôle d'isolement après travaux
   capteurs.js  liste des capteurs du dossier « Mesures » et leurs calculs
   cours.js     icône « Cours » : cours et quiz importés, gardés sur l'appareil
   groupe.js    icône « Calculs » : puissance, courant, groupe électrogène…
   calculs.js   dossier « Mesures » : l'écran des calculs, procédures liées
   accueil.js   liste, recherche, dossiers, affichage d'une fiche
   variables.js 2e page de l'accueil : recherche dans le tableau Excel des variables d'automate
   programme.js programme d'automate (page Variables) : où une variable est utilisée, comparer deux programmes
   experience.js retours d'expérience (« Expérience », « Déjà vécu »)
   editeur.js   modifier une fiche, rubriques, photos annotées
   proposer.js  groupes déjà enregistrés chez le client, proposés dans une nouvelle fiche
   pdf.js       fabrication et aperçu des PDF, signature du client
   photos.js    dossiers photos du client (photos allégées)
   scan.js      « Scan » : photos de feuilles → PDF pleine page, léger
   orthographe.js bouton « Corriger l’orthographe » (LanguageTool)
   code.js      bouton « Code » : copie du site dans un ZIP
   zoom.js      zoom bloqué sur l'accueil et les dossiers, gardé dans les fiches, photos et PDF
   demarrage.js lancement du classeur (toujours en dernier)
   Tous les fichiers partagent les mêmes variables : un nom ne doit être déclaré qu'une fois.
   Modèle de données (schema 6) :
   fiche = {id, titre, categorie, sections:[…], createdAt, updatedAt}
   section = {id, type:"texte|etapes|photos|docs|form|paliers", titre, texte, items:[{t, files, proc (id de la fiche procédure liée), wl/wt (avertissement), m + mp/ma/mc/mv/mr/mo (mesure), b + sok/snok (si OK / si NOK), c + ck/cv (contrôle « pas à pas » : comment contrôler / ce qui est bon)}], pap (étapes « pas à pas »), files:[…],
   form (clé du formulaire), data:{champ:valeur}, rows:[{palier}]}
   retour d'expérience : exp:1, proc (id de la fiche Dépannage ou Procédure liée)
   fiche « À finir » : res:[{fid (photo d'origine), rid (miniature)}] = photos à placer
   photo = {fid (original), rid (image affichée), shapes (annotations)}
   Les images et documents sont rangés à part (magasin « fichiers »).
   ===================================================================== */

/* ---------- 1. OUTILS ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const uid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2,10);
const same=(a,b)=>String(a)===String(b);
/* flèche « retour » des boutons ronds (même dessin partout) */
const BACKSVG='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 3.5L6 10l6.5 6.5"/></svg>';
function toast(t){const e=$("#toast");e.textContent=t;e.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display="none",3200)}
function openOv(id){if(id==="tpl"){TPLC=false;tplButtons()}if(id==="addsec")secButtons();if(id==="qual")rsQual();$("#"+id).classList.add("on")}
function closeOv(id){$("#"+id).classList.remove("on")}
const toData=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ok("data:,")/* fichier illisible : traité comme une image illisible, sans bloquer la suite */;r.readAsDataURL(b)});
const imgSize=p=>new Promise(ok=>{const i=new Image();i.onload=()=>ok({w:i.width,h:i.height});i.onerror=()=>ok({w:4,h:3,bad:true});i.src=p});
/* Rend tout de suite la mémoire d'un dessin terminé : sinon l'iPhone la garde et finit par en manquer (long export, beaucoup de photos) */
const cvFree=c=>{c.width=c.height=0};
/* Photo réduite (max = plus grand côté en pixels, q = qualité JPEG) ; null si l'image est illisible (ex. HEIC sur un PC Windows) */
const imgJpg=(blob,max,q)=>new Promise(ok=>{const u=URL.createObjectURL(blob),im=new Image();
  im.onload=()=>{try{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
    /* fond blanc : les zones transparentes (schémas, captures) ne deviennent pas noires en JPEG */
    const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>{cvFree(c);ok(b||blob)/* mémoire pleine : la photo d'origine est gardée */},"image/jpeg",q)}catch(e){URL.revokeObjectURL(u);ok(blob)}};
  im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u});
