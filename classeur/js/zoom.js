/* ---------- ZOOM (demandé par Gio 31/12) ----------
   Bloqué sur l'accueil, dans tous les dossiers et dans Mesures / Calculs (écran d'un calcul compris) ; gardé dans une fiche, une photo, un scan ou un PDF.
   <html class="fixe"> = zoom bloqué : le blocage est fait par touch-action dans style.css (l'iPhone peut ignorer user-scalable=no).
   Une nouvelle fenêtre où il faut pouvoir zoomer s'ajoute dans ZOK. */
const ZOK=["ed","pv","ann","rsv","scan","sig","cours"],ZMETA=$('meta[name="viewport"]'),ZVUE=ZMETA.content;
let ZESSAI=false,ZT=null;
const zoomPermis=()=>{const on=id=>$("#"+id).classList.contains("on");
  return !on("calc")/* un calcul ouvert depuis une fiche reste un calcul */&&($("#sheet").style.display!=="none"||$("#big").style.display==="flex"||ZOK.some(on))};
const zoomRends=()=>{clearTimeout(ZT);ZT=null;ZMETA.content=ZVUE};
/* Retour d'une fiche zoomée : l'échelle maximale est mise à 1 un court instant, ce qui remet la page à sa taille normale.
   Tant qu'elle est encore agrandie, le zoom n'est PAS bloqué : on peut toujours la réduire avec les doigts, jamais rester coincé en grand */
function zoomMaj(){const ok=zoomPermis(),grand=!!window.visualViewport&&window.visualViewport.scale>1.01;
  document.documentElement.classList.toggle("fixe",!ok&&!grand);document.documentElement.classList.toggle("zoome",grand);
  if(ok){if(ZT)zoomRends();ZESSAI=false}
  else if(!grand)ZESSAI=false;
  else if(!ZESSAI){ZESSAI=true;ZMETA.content=ZVUE+", minimum-scale=1, maximum-scale=1";ZT=setTimeout(zoomRends,400)}}
(()=>{const o=new MutationObserver(zoomMaj);["sheet","big","calc",...ZOK].forEach(id=>o.observe($("#"+id),{attributes:true,attributeFilter:["class","style"]}));
  if(window.visualViewport)window.visualViewport.addEventListener("resize",zoomMaj);
  /* Safari : deuxième sécurité contre le zoom à deux doigts */
  ["gesturestart","gesturechange"].forEach(k=>document.addEventListener(k,e=>{if(document.documentElement.classList.contains("fixe"))e.preventDefault()},{passive:false}));
  zoomMaj()})();
