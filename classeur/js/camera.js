/* ---------- PLUSIEURS PHOTOS D'AFFILÉE (demandé par Gio 30/12) ----------
   L'appareil photo de l'iPhone rend une seule photo à la fois, à valider à chaque fois : un site ne peut pas l'éviter.
   Ici la caméra s'ouvre dans la page : un toucher = une photo, sans validation, puis « Terminé ».
   Chaque photo est enregistrée tout de suite (sauf « Scan » : à la fin). L'appareil photo de l'iPhone et la photothèque restent proposés.
   La photo est l'image de la caméra, demandée en 4032 x 3024. Sur téléphone ou tablette seulement (camOk). */
const camOk=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)&&matchMedia("(pointer:coarse)").matches;
let CAM=null;/* caméra ouverte : {on: que faire d'une photo, st: flux, n: photos prises, p: enregistrements en cours, u: dernière miniature, busy, sh: prise en cours, fin, done: à faire une fois fermée} */
let CAMQ=null;/* choix en attente : [d'affilée, appareil photo ou photothèque] */
/* petit choix avant d'ajouter ; sans caméra utilisable (ordinateur), les fichiers directement, comme avant */
function camChoix(suite,un){if(!camOk())return un();CAMQ=[suite,un];openOv("camq")}
function camqGo(k){closeOv("camq");const f=CAMQ&&CAMQ[k];CAMQ=null;if(f)f()}
/* on(photo) est appelé pour chaque photo, l'une après l'autre */
function camOpen(on){if(CAM)return;CAM={on,st:null,n:0,p:Promise.resolve(),u:"",busy:false,fin:false};
  $("#camn").textContent="";$("#camu").removeAttribute("src");$("#camf").textContent="Terminé";document.body.classList.add("camon");$("#camv").classList.add("on");return camStart()}
const camStop=C=>{if(C.st){C.st.getTracks().forEach(t=>t.stop());C.st=null}};
async function camStart(){const C=CAM,v=$("#camvid");if(!C||C.wait)return;C.wait=true;camStop(C);$("#caml").style.display="none";
  try{const st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:4032},height:{ideal:3024}}});
    if(CAM!==C||C.fin){st.getTracks().forEach(t=>t.stop());return}/* fermée pendant la demande d'autorisation */
    C.st=st;v.srcObject=st;await v.play().catch(()=>{});
    const t=st.getVideoTracks()[0],c=t.getCapabilities?t.getCapabilities():{};C.lamp=false;$("#caml").classList.remove("on");if(c.torch)$("#caml").style.display=""}
  catch(e){if(CAM!==C)return;toast(e&&e.name==="NotAllowedError"?"Caméra refusée. Autorise-la, ou choisis « Appareil photo ou photothèque ».":"Caméra indisponible. Choisis « Appareil photo ou photothèque ».");camEnd()}
  finally{C.wait=false}}
async function camLamp(){const C=CAM,t=C&&C.st&&C.st.getVideoTracks()[0];if(!t)return;
  try{await t.applyConstraints({advanced:[{torch:!C.lamp}]});C.lamp=!C.lamp;$("#caml").classList.toggle("on",C.lamp)}catch(e){toast("Lampe indisponible.")}}
function camShot(){const C=CAM;if(C&&!C.busy)return C.sh=camPrend(C)}
async function camPrend(C){const v=$("#camvid");if(C.fin||!C.st||v.readyState<2||!v.videoWidth)return;C.busy=true;$("#camb").disabled=true;
  try{const w=v.videoWidth,h=v.videoHeight,c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(v,0,0,w,h);
    v.classList.remove("clic");void v.offsetWidth;v.classList.add("clic");/* éclair : la photo est prise */
    const b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.92));cvFree(c);if(!b)throw new Error("mémoire pleine");
    if(!C.n&&Math.max(w,h)<1900)toast("Caméra peu détaillée ici : pour un petit texte, prends l’appareil photo de l’iPhone.");
    C.n++;$("#camn").textContent=plural(C.n,"photo");if(C.u)URL.revokeObjectURL(C.u);$("#camu").src=C.u=URL.createObjectURL(b);
    const f=new File([b],"photo.jpg",{type:"image/jpeg"});C.p=C.p.then(()=>C.on(f)).catch(e=>toast(phErr(e)))}
  catch(e){toast("Photo non prise : "+((e&&e.message)||"erreur"))}
  C.busy=false;$("#camb").disabled=false}
/* « Terminé » : la fenêtre se ferme quand tout est enregistré (20 s au plus) */
async function camEnd(){const C=CAM;if(!C||C.fin)return;C.fin=true;$("#camf").textContent="Enregistrement…";await C.sh;/* photo en train d'être prise */camStop(C);
  await Promise.race([C.p,new Promise(ok=>setTimeout(ok,20000))]);
  $("#camvid").srcObject=null;if(C.u)URL.revokeObjectURL(C.u);$("#camv").classList.remove("on");document.body.classList.remove("camon");CAM=null;if(C.done)C.done()}
/* retour sur le classeur : l'iPhone a pu couper la caméra */
document.addEventListener("visibilitychange",()=>{const C=CAM;if(document.visibilityState!=="visible"||!C||C.fin||!C.st)return;
  if(C.st.getVideoTracks()[0].readyState==="ended")camStart();else $("#camvid").play().catch(()=>{})});
