/* ---------- « CALCULS » SEULS, à donner à un collègue (Gio 01/01) ----------
   Les mêmes calculs et le même aspect que l'icône « Calculs » du classeur : groupe.js, calculs.js et style.css sont chargés depuis ../classeur, rien n'est recopié ici.
   Cette page ne lit et n'écrit aucune donnée (donnees.js n'est pas chargé) et n'a aucun lien vers le classeur. */
/* ce que capteurs.js et calculs.js prennent d'habitude dans les autres fichiers du classeur (isolement.js, editeur.js, donnees.js, accueil.js) ; aucune fiche ici, donc aucune procédure */
const fr=x=>String(x).replace(".",","),nb=v=>{const x=parseFloat(String(v||"").replace(",","."));return isFinite(x)?x:null};
const S={fiches:[],listes:{},tk:"k"},procList=()=>[];
$("#list").style.setProperty("--fd","#B0527C");/* couleur de « Calculs » (ICOL.k dans accueil.js) */
$("#list").innerHTML=ccIcos();
/* zoom bloqué, comme dans le classeur (zoom.js) */
document.documentElement.classList.add("fixe");
["gesturestart","gesturechange"].forEach(k=>document.addEventListener(k,e=>e.preventDefault(),{passive:false}));
if("serviceWorker" in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
