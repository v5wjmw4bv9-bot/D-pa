/* ---------- CODE DU SITE ----------
   « Sauvegarde » > « Code » (demandé par Gio 30/12) : enregistre une copie du site (page, css, js) dans un ZIP, pour ne pas dépendre de GitHub.
   Aucune fiche ni photo dedans. Les fichiers viennent de la copie gardée sur l'appareil (sw.js) : marche aussi sans Internet, ou si le site n'est plus en ligne. */
/* absents d'index.html : à garder d'accord avec EN_PLUS dans sw.js */
const CODE_PLUS=["sw.js","js/pdfjs/pdf.min.js","js/pdfjs/pdf.worker.min.js","js/pdfjs/LICENSE"];
const CODE_LIRE=`CODE DU SITE « CLASSEUR »
Copie du __DATE__

Ce ZIP contient le site lui-même, pas tes fiches ni tes photos.
Tes fiches sont dans l'autre sauvegarde (bouton « Exporter »).

Pour remettre le site en ligne :
1. Dézipper ce fichier.
2. Mettre le dossier « classeur » chez un hébergeur de sites (GitHub Pages ou un autre), sans changer le nom des fichiers.
3. Ouvrir la nouvelle adresse, toucher « Importer » et choisir la dernière sauvegarde des fiches.

Pour modifier le site : donner ce ZIP à Claude ou à un développeur.
`;
/* version du site (numéro ?v= de la page) dont le code est déjà enregistré, notée sur chaque appareil : [celle du ZIP, celle affichée ce jour-là] (la copie gardée peut être en avance d'une version sur la page) */
/* lue sur le 1er fichier js : quand ce script se lance, la fin de la page (demarrage.js) n'est pas encore arrivée */
const verOf=t=>(/\.js\?v=(\w+)/.exec(t)||[])[1]||"",CODEV=verOf(document.documentElement.innerHTML);
let CODEOK=null;/* null : pas encore lu */
const codeLoad=async()=>{const m=await DB.get("meta","code");CODEOK=arr(m&&m.v)};
const codeDue=()=>!!CODEOK&&!CODEOK.includes(CODEV)&&!!(S.fiches.length||phIds().length);/* classeur vide : pas de rappel */
let CODEZ=null;/* ZIP prêt : Safari n'autorise le partage que juste après un toucher, un 2e toucher peut être demandé */
const codeBtn=(t,off)=>{const b=$("#codeb");b.textContent=t;b.disabled=!!off};
function codeEnd(){CODEZ=null;codeBtn("Code")}
async function codeZip(){
  const lire=async u=>{const r=await fetch(u);if(!r.ok||r.redirected)throw new Error("fichier refusé : "+u);return new Uint8Array(await r.arrayBuffer())};
  const page=await lire("./"),html=new TextDecoder().decode(page);if(!html.includes("js/demarrage.js"))throw new Error("page refusée");
  const L=[...new Set([...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(m=>m[1]).concat(CODE_PLUS))];
  const F=await Promise.all(L.map(async u=>({n:"classeur/"+u.split("?")[0],d:await lire(u)})));
  const lm=new TextEncoder().encode(CODE_LIRE.replace("__DATE__",new Date().toLocaleDateString("fr-FR")));
  return {v:verOf(html),z:zip([{n:"LISEZ-MOI.txt",d:lm},{n:"classeur/index.html",d:page},...F].filter((f,i,A)=>A.findIndex(x=>x.n===f.n)===i))}}
async function codeSave(){
  if(!CODEZ){codeBtn("Préparation…",1);
    try{CODEZ=await codeZip()}catch(e){codeEnd();toast("Code pas récupéré : réessaie avec Internet.");return}}
  const X=CODEZ,d=new Date(),p2=n=>String(n).padStart(2,"0");
  const ok=await dl("code-du-site-"+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+".zip",X.z,true);
  if(ok===null){codeBtn("Enregistrer le code");toast("Code prêt : touche « Enregistrer le code ».");return}
  codeEnd();if(!ok)return;/* annulé : reste orange */
  CODEOK=[X.v,CODEV];await DB.put("meta",{k:"code",v:CODEOK}).catch(()=>{});saveMark();menuClose();toast("Code du site enregistré.")}
