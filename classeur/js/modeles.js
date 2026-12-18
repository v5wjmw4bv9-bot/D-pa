/* ---------- 3. MODÈLES (libellés neutres, modifiables à volonté) ---------- */
const TYPES={texte:"Texte",etapes:"Étapes numérotées",photos:"Photos et schémas",docs:"Documents",paliers:"Tableau de relevés",form:"Champs à remplir"};
/* Champs des formulaires : [clé, libellé, genre (n = nombre, d = date), pleine largeur] */
const FORMS={
  ident:[["client","Nom","",1,"c"],["site","Site","",1,"c"],["adresse","Adresse","",1,"c"],["repere","Information du : (texte libre, ex : GE 1)","",1,"r"],["type","Type","",1,"e"],["pkva","Puissance (kVA)","n",0,"e"],["pnom","Puissance (kW) – base des calculs","n",0,"e"],["groupe","Numéro de série","",1,"e"],["hd","Heures moteur - début","n",0,"e"],["hf","Heures moteur - fin","n",0,"e"]],
  concl:[["obs","Observations","t",1]],
  fhd:[["num","N° de fiche"],["ver","Version / date"]],
  procav:[["outil","Outillage","",1],["app","Appareil de mesure","",1],["pieces","Pièces / consommables","",1],["secu","Sécurité / consignation","t",1],["avant","À faire avant (autre procédure)","",1]],
  secu:[["secu","Sécurité / consignation","t",1],["etat","État du groupe pendant les contrôles (à l’arrêt, en marche, en charge…)","",1],["outil","Outillage / appareil de mesure","",1]],
  defaut:[["aff","Texte affiché sur l’automate","",1],["quand","Quand ça arrive (démarrage, en charge, moteur chaud…)","t",1],["symp","Ce qu’on constate","t",1]],
  isoconcl:[["verdict","Conclusion","ok",0],["obs","Observations","t",1]],
  isoident:[["repere","Repère (ex : GE 1)","",1,"r"],["gemod","Marque / modèle du groupe","",1,"g"],["geserie","N° de série du groupe","",1,"g"],["moteur","Moteur (marque / type)","",1,"g"],["hm","Heures moteur","n",0,"g"],["type","Marque / Type (ex : Leroy-Somer LSA 49.3)","",1,"e"],["serie","Numéro de série","",1,"e"],["pt","Puissance / Tension (ex : 650 kVA / 400 V)","",1,"e"],["client","Nom","",1,"c"],["site","Site","",1,"c"],["adresse","Adresse","",1,"c"]],
  isoprep:[["p1","Groupe consigné (démarrage verrouillé, disjoncteur ouvert)","cb",1],["p2","Absence de tension vérifiée","cb",1],["p3","Câbles de puissance déconnectés","cb",1],["p4","AVR et électronique débranchés","cb",1],["p5","Diodes, excitatrice, PMG : procédure de la notice respectée","cb",1],["p6","Sondes et résistance de réchauffage débranchées","cb",1],["p7","Bobinages propres et secs","cb",1],["p8","Température et humidité relevées","cb",1],["p9","Mesures à 1 min et à 10 min notées","cb",1],["p10","Bobinages déchargés après chaque essai","cb",1],["p11","Tout reconnecté et resserré","cb",1],["p12","Essai de fonctionnement fait","cb",1]],
  isomes:[["meg","Mégohmmètre (Marque / Modèle)","",1],["tamb","Température ambiante (°C)","n",0],["hum","Humidité relative (%)","n",0]],
  pv:[["indice","Indice"],["client","Client","",1],["repere","Nom du GE (ex : GE 1)","",1],["affaire","Affaire","",1],["om","OM","",1],["descr","Descriptif","t",1],["recep","Ce jour nous réceptionnons l’installation ci dessus référencée","rc",1],["nbres","Nombre de réserves (liste jointe)","n"],["comm","Commentaires","t",1]],
  pres:[["client","Client"],["site","Site"],["affaire","Affaire"],["formation","Intitulé de la formation"],["fge","Groupe électrogène","dl",1],["finst","Configuration","dl",1],["faut","Automate","dl"],["date","Date","d"]],
  fsig:[["formateur","Nom et prénom du formateur"]],
  sign:[["tnom","Technicien – Nom"],["tpre","Technicien – Prénom"],["cnom","Client – Nom"],["cpre","Client – Prénom"],["date","Date","d"]]
};
const PALCOLS=[["temps","Temps (min)","nk"],["charge","Charge (%)","n"],["kw","Puissance active (kW)","n"],["u","Tension (V)","n"],["i","Courant (A)","n"],["hz","Fréq. (Hz)","n"],["teau","Temp. Eau (°C)","n"],["poil","Pression d’huile (bar)","n"]];
const IMPCOLS=[["ech","Échelon testé",""],["ui","Tension initiale (V)","n"],["umin","Tension min (V)","n"],["umax","Tension max (V)","n"],["fi","Fréq. initiale (Hz)","n"],["fmin","Fréq. min (Hz)","n"],["fmax","Fréq. max (Hz)","n"]];
const PVR=[["sans","Sans réserve"],["nb","Avec des réserves non bloquantes"],["b","Avec des réserves bloquantes"]];
const STAGCOLS=[["nom","Nom",""],["prenom","Prénom",""],["soc","Société",""],["fonc","Fonction",""],["sig","Signature","sig"]];
const FONCS=["Technicien","Responsable maintenance","Responsable de site","Chargé d'affaires","Directeur / Direction","Sécurité incendie"];
const STAG2COLS=[["nom","Nom",""],["prenom","Prénom",""],["sig","Signature","sig"],["mat","Matin","cb"],["apm","Après-midi","cb"]];
const ISOCOLS=[["circ","Circuit testé",""],["ut","Tension d’essai (V DC)","n"],["val","Isolement à 1 min (MΩ)","n"],["val10","Isolement à 10 min (MΩ)","n"],["ip","IP (10 min / 1 min)","n"],["seuil","Seuil min.",""],["res","Résultat","ok"]];
const ISOROWS=[["Stator principal : Phase U / Masse (V+W à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Stator principal : Phase V / Masse (U+W à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Stator principal : Phase W / Masse (U+V à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Rotor principal (roue polaire) / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Stator d’excitation / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Rotor d’excitation / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["PMG (si équipé) / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Résistance de réchauffage / Masse","> 1 MΩ"]];
const colsOf=s=>s&&s.form==="impact"?IMPCOLS:s&&s.form==="stag"?STAGCOLS:s&&s.form==="stag2"?STAG2COLS:s&&s.form==="iso"?ISOCOLS:PALCOLS;
const fieldsOf=s=>FORMS[s.form]||[];
const fval=(kd,v)=>kd==="cb"?(v?"Oui":""):kd==="rc"?((PVR.find(x=>x[0]===v)||[,""])[1]):kd==="d"&&v?new Date(v+"T12:00").toLocaleDateString("fr-FR"):v;
const fdata=s=>fieldsOf(s).map(([k,l,kd])=>[l,fval(kd,String((s.data||{})[k]||"").trim())]).filter(x=>x[1]);
const frows=s=>(s.rows||[]).filter(r=>colsOf(s).some(([k])=>String(r[k]||"").trim()));
const has=s=>!!(s.data&&(s.data.sigT||s.data.sigC||s.data.sigF)||s.texte||s.items.length||s.files.length||fdata(s).length||frows(s).length);

const MODELES={
  depannage:{nom:"Procédure de dépannage",cat:"Dépannage",diag:1,sections:[["form","Référence","fhd"],["form","Défaut","defaut"],["texte","Causes probables (de la plus fréquente à la plus rare)"],["etapes","Déroulé du dépannage (lier les procédures de contrôle)"],["texte","Cause trouvée et solution"],["texte","Vérification finale"],["photos","Photos"]]},
  procedure:{nom:"Procédure de contrôle",cat:"Procédures",simple:1,sections:[["etapes","Étapes"]]},
  presence:{nom:"Feuille de présence (formation)",titre:"Feuille de présence",cat:"Formation",noEquip:1,pres:1,sections:[["form","En-tête","pres"],["paliers","Personnes présentes","stag"],["form","Formateur","fsig"]]},
  presence2:{nom:"Feuille de présence (ancien modèle)",titre:"Feuille de présence",cat:"Formation",noEquip:1,pres:2,sections:[["form","En-tête","pres"],["paliers","Stagiaires","stag2"],["form","Signature du formateur","fsig"]]},
  pv:{nom:"Procès Verbal de Réception d’installation (FORM-220)",titre:"Procès Verbal de Réception d’installation",cat:"Réception",noEquip:1,pv:1,sections:[["form","Groupe électrogène installé","pv"],["form","Signatures (Pour le client / Pour REHLKO)","sign"]]},
  essai:{nom:"Essai en charge sur banc de charge",titre:"Essai sur banc de charge",cat:"Essai en charge",noEquip:1,sections:[["form","Informations de l’intervention","ident"],["paliers","Montée en charge par paliers","montee"],["paliers","Relevés à 100 % pendant 2 heures (relevé toutes les 20 minutes)","essai"],["paliers","Essais d’impacts de charge et délestage","impact"],["form","Observations","concl"],["form","Signatures","sign"]]},
  iso:{nom:"Contrôle d’isolement alternateur",titre:"Contrôle d’isolement alternateur",cat:"Contrôle d’isolement",noEquip:1,iso:1,sections:[["form","À ne pas oublier","isoprep"],["form","Informations de l’intervention","isoident"],["form","Appareil de mesure & conditions","isomes"],["paliers","Relevés d’isolement à 500 V DC (mesures à 1 et 10 minutes, indice de polarisation)","iso"],["form","Conclusion","isoconcl"],["form","Signatures","sign"]]}
};
/* Étape « pas à pas » : ce qu'on contrôle, comment, ce qui est bon, puis si bon / si pas bon */
const papItem=()=>({t:"",files:[],c:1,b:1,sok:"Étape suivante"});
const newSection=(type,titre,form)=>({id:uid(),type,titre,texte:"",items:[],files:[],data:{},rows:[],form:form||""});
/* Icône affichée à gauche de chaque modèle dans « Nouvelle fiche » */
const TICO={depannage:"🔧",pas:"🔎",mise:"⚡",procedure:"📘",presence:"👥",presence2:"🗂️",pv:"✅",essai:"📈",iso:"🛡️"};
/* Petit carré à gauche : miniature du PDF vierge du modèle (créée une fois, gardée en mémoire). On la touche pour voir le PDF en grand. */
const THUMB={};
function tplButtons(){$("#tplbtns").innerHTML=Object.keys(MODELES).map(k=>`<div class="acts tr"><button class="th" id="th-${k}" onclick="tplView('${k}')" aria-label="Voir le PDF vierge">${THUMB[k]?`<img src="${THUMB[k]}" alt="">`:TICO[k]||"📄"}</button><button class="nm" onclick="useModel('${k}')">${esc(MODELES[k].nom)}</button><button class="ex" onclick="exPdfK('${k}')" aria-label="Voir un exemple">👁 Exemple</button></div>`).join("");tplThumbs()}
let THB=false;
async function tplThumbs(){
  if(THB||!window.jspdf)return;THB=true;
  try{
    if(!window.pdfjsLib){await loadJs(PJ+"pdf.min.js");window.pdfjsLib.GlobalWorkerOptions.workerSrc=PJ+"pdf.worker.min.js"}
    for(const k of Object.keys(MODELES)){
      if(THUMB[k])continue;
      let b=null;CAP=[];PREF=modelOf(k);
      try{await toPdf();b=CAP[0]}catch(e){}finally{CAP=null;PREF=null}
      if(!b)continue;
      try{const pdf=await window.pdfjsLib.getDocument({data:new Uint8Array(await b.arrayBuffer())}).promise,pg=await pdf.getPage(1),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:160/Math.max(v0.width,v0.height)}),cv=document.createElement("canvas");
        cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;THUMB[k]=cv.toDataURL("image/png");
        const el=$("#th-"+k);if(el)el.innerHTML=`<img src="${THUMB[k]}" alt="">`}catch(e){}
    }
  }catch(e){}finally{THB=false}
}
async function tplView(k){if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}PREF=modelOf(k);PDFV=true;try{await toPdf()}catch(e){}finally{PREF=null;PDFV=false}}
function secButtons(){$("#secbtns").innerHTML=Object.keys(TYPES).filter(k=>k!=="form").map(k=>`<div class="acts"><button onclick="addSec('${k}')">${esc(TYPES[k])}</button></div>`).join("")}
function modelOf(k){const m=MODELES[k];const E={id:uid(),titre:m.titre||"",categorie:m.cat,sections:m.sections.map(([t,n,f])=>newSection(t,n,f)),createdAt:Date.now()};if(m.noEquip)E.noEquip=true;if(m.simple)E.simple=true;if(m.pv)E.pv=true;if(m.pres)E.pres=m.pres===2?2:true;if(m.iso)E.iso=true;E.sections.forEach(s=>{if(s.form==="essai"||s.form==="stag"||s.form==="stag2")s.rows=[{}];if(s.form==="montee")s.rows=[{}];if(s.form==="impact")s.rows=["Impact 0 → 50 %","Impact 50 → 100 %","Délestage 100 → 0 %"].map(ech=>({ech}));if(s.form==="iso")s.rows=ISOROWS.map(([circ,seuil])=>({circ,ut:"500",val:"",seuil,res:""}));if(s.type==="etapes"&&m.pap){s.pap=1;s.items=[papItem()]}else if(s.type==="etapes"&&(k==="procedure"||k==="depannage")){if(m.diag)s.diag=1;s.items=[{t:"",files:[],b:m.diag?1:undefined}]}});return E}
/* Dans un dossier client : les infos communes (client, site, adresse, affaire, OM, noms) sont reprises
   des fiches de ce client déjà sur le téléphone. Les signatures et la date ne sont jamais reprises. */
const PREK=["client","site","adresse","affaire","om","tnom","tpre","cnom","cpre"];
function prefill(E,force){const k=S.client;if(!k||k===ALLC)return;
  const L=clientFiches(k).slice().sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));if(!L.length)return;
  const V={};PREK.forEach(x=>{for(const f of L){const v=fget(f,x);if(v){V[x]=v;break}}});
  E.sections.forEach(s=>{const F=fieldsOf(s);F.forEach(([x])=>{if(!V[x])return;s.data=s.data||{};if(force||!String(s.data[x]||"").trim())s.data[x]=V[x]})})}
/* Procédure de contrôle ou de dépannage : la fiche prend le dossier ouvert à l'accueil (ex. APM802). */
async function orgPrep(k){if(!["procedure","depannage"].includes(k)||!E)return;if(!E.dossier&&S.pd)E.dossier=S.pd;if(S.eq&&!E[S.eq[0]])E[S.eq[0]]=S.eq[1]/* créée dans le dossier « APM 802 » : automate déjà rempli */}
/* Une seule fois : retire les dossiers créés automatiquement autrefois (Moteur, Cuve gasoil…), seulement s'ils sont vides */
const ORGANES=["Moteur","Cuve gasoil","Alternateur","Armoire / automate","Batteries et charge"];
async function orgCleanup(){try{const m=await DB.get("meta","orgclean");if(m&&m.v)return;
  const P=S.listes.parent||{},rm=S.listes.dossier.filter(d=>ORGANES.some(o=>norm(o)===norm(d))&&!S.fiches.some(f=>f.dossier===d)&&!Object.keys(P).some(x=>P[x]==="d:"+d));
  if(rm.length){S.listes.dossier=S.listes.dossier.filter(d=>!rm.includes(d));rm.forEach(d=>delete P["d:"+d]);S.listes.ordre=(S.listes.ordre||[]).filter(x=>!rm.some(d=>x==="d:"+d));await DB.put("meta",{k:"listes",v:S.listes})}
  await DB.put("meta",{k:"orgclean",v:1})}catch(e){}}
async function useModel(k){E=modelOf(k);prefill(E);await orgPrep(k);closeOv("tpl");edOpen()}

/* ---------- EXEMPLES FICTIFS (un par modèle, jamais enregistrés dans le classeur) ---------- */
const EXN="EXEMPLE FICTIF – ";
function exOf(k){
  const f=modelOf(k),S_=t=>f.sections.find(s=>s.titre===t)||{},F=fo=>f.sections.find(s=>s.form===fo)||{data:{},rows:[]};
  const st=(t,o)=>Object.assign({t,files:[]},o||{});
  const ID={client:"Client Exemple",site:"Site Exemple",adresse:"1 rue de l’Exemple, 00000 Exemple-Ville"};
  const today=new Date().toISOString().slice(0,10);
  const signs=()=>Object.assign(F("sign").data,{tnom:"Exemple",tpre:"Technicien",cnom:"Exemple",cpre:"Client",date:today});
  f.automate="Automate X";f.moteur="Moteur Y";
  if(k==="pas"){f.titre=EXN+"Défaut pression d’huile";
    Object.assign(F("defaut").data,{aff:"Défaut pression huile (texte d’exemple)",quand:"Au démarrage, après quelques secondes",symp:"Le groupe démarre puis s’arrête en défaut"});
    Object.assign(F("secu").data,{secu:"Groupe à l’arrêt, démarrage verrouillé pour les contrôles hors tension",etat:"Étapes 1 à 3 à l’arrêt, étape 4 en marche",outil:"Multimètre, jauge"});
    f.sections.find(s=>s.pap).items=[
      st("Niveau d’huile",{c:1,b:1,ck:"Moteur à l’arrêt depuis quelques minutes, lire la jauge",cv:"Entre le mini et le maxi",sok:"Étape suivante",snok:"Compléter le niveau et chercher une fuite"}),
      st("Capteur de pression d’huile (contact sec)",{c:1,b:1,ck:"Voir la procédure « Contrôle capteur contact sec »",cv:"Le contact change d’état comme prévu",sok:"Étape suivante",snok:"Remplacer le capteur"}),
      st("Câblage capteur → automate",{c:1,b:1,ck:"Contrôler les cosses et la continuité du fil jusqu’à l’entrée de l’automate",cv:"Fil continu, cosses serrées",sok:"Étape suivante",snok:"Refaire la connexion ou remplacer le fil"}),
      st("Essai de démarrage",{c:1,b:1,ck:"Démarrer le groupe et le laisser tourner",cv:"Plus de défaut",sok:"Dépannage terminé",snok:"Contrôler la pression d’huile avec un manomètre mécanique"})];
    S_("Cause trouvée et solution").texte="Exemple : cosse du capteur desserrée, resserrée. Essai OK."}
  else if(k==="depannage"){f.titre=EXN+"Défaut manque préchauffage";
    Object.assign(F("fhd").data,{num:"EX-001",ver:"V1"});
    Object.assign(F("defaut").data,{aff:"Manque préchauffage (texte d’exemple)",quand:"Groupe à l’arrêt, en attente",symp:"La température moteur ne monte pas"});
    S_("Causes probables (de la plus fréquente à la plus rare)").texte="1. Protection du préchauffage déclenchée\n2. Résistance coupée\n3. Thermostat défectueux";
    f.sections.find(s=>s.type==="etapes").items=[
      st("Vérifier la protection du préchauffage",{b:1,sok:"Étape 2",snok:"Réarmer, puis chercher la cause du déclenchement"}),
      st("Mesurer la résistance de préchauffage",{m:1,b:1,mp:"Bornes de la résistance (débranchée)",ma:"Ohmmètre",mc:"Hors tension",mv:"Selon la plaque de la résistance",sok:"Étape 3",snok:"Remplacer la résistance"}),
      st("Vérifier le thermostat",{b:1,sok:"Fin du parcours",snok:"Remplacer le thermostat"})];
    S_("Cause trouvée et solution").texte="Exemple : protection déclenchée, réarmée.";S_("Vérification finale").texte="La température moteur remonte."}
  else if(k==="procedure"){f.titre=EXN+"Capteur, remplacer une entrée automate";
    f.sections.find(s=>s.type==="etapes").items=[{t:"Couper le groupe et consigner",files:[]},{t:"Débrancher l’ancien capteur et noter le repère du fil",files:[]},{t:"Brancher le capteur sur l’entrée libre et faire un essai",files:[]}]}
  else if(k==="mise"){f.titre=EXN+"Mise en service d’un groupe";
    S_("Matériel").texte="Multimètre, pince ampèremétrique, ordinateur de paramétrage";
    f.sections.find(s=>s.type==="etapes").items=[st("Contrôles visuels : niveaux, serrages, câblage"),st("Paramétrage de l’automate"),st("Démarrage à vide, contrôle tension et fréquence"),st("Essai en charge et essai de basculement")];
    S_("Relevés").texte="Tension : … V\nFréquence : … Hz"}
  else if(k==="presence"||k==="presence2"){
    Object.assign(F("pres").data,{client:"Client Exemple",site:"Site Exemple",affaire:"AFF-EX-01",formation:"Formation exemple",fge:"GE Exemple 400 kVA",finst:"2 GE avec inverseur Normal/Secours",faut:"Automate Exemple",date:today});
    F("fsig").data.formateur="Formateur Exemple";
    const p=f.sections.find(s=>s.form==="stag"||s.form==="stag2");
    p.rows=[1,2,3].map(n=>p.form==="stag"?{nom:"Exemple",prenom:"Stagiaire "+n,soc:"Société Exemple",fonc:"Technicien"}:{nom:"Exemple",prenom:"Stagiaire "+n,mat:1,apm:n!==3})}
  else if(k==="pv"){
    Object.assign(F("pv").data,{indice:"A",client:"Client Exemple",repere:"GE 1",affaire:"AFF-EX-01",om:"OM-EX-01",descr:"Groupe électrogène exemple avec son armoire",recep:"nb",nbres:"1",comm:"Réserve d’exemple : étiquetage à compléter"});signs()}
  else if(k==="essai"){
    Object.assign(F("ident").data,ID,{repere:"GE 1",type:"Type exemple",pkva:"500",pnom:"400",groupe:"SN-EXEMPLE",hd:"120",hf:"123"});
    const mo=F("montee");mo.rows=[[25,100],[50,200],[75,300],[100,400]].map(([c,kw],n)=>({temps:String((n+1)*10),charge:String(c),kw:String(kw),u:"400",i:String(Math.round(kw/0.692)),hz:"50",teau:String(70+n*3),poil:"4"}));
    const es=F("essai");es.rows=[0,20,40,60,80,100,120].map(t=>({temps:String(t),charge:"100",kw:"400",u:"400",i:"578",hz:"50",teau:"85",poil:"4"}));
    F("impact").rows.forEach(r=>Object.assign(r,{ui:"400",umin:"360",umax:"430",fi:"50",fmin:"47",fmax:"52"}));
    F("concl").data.obs="Observations d’exemple : essai réalisé sans défaut.";signs()}
  else if(k==="iso"){
    Object.assign(F("isoident").data,ID,{repere:"GE 1",gemod:"Groupe exemple",geserie:"SN-EXEMPLE",moteur:"Moteur exemple",hm:"120",type:"Alternateur exemple",serie:"ALT-EXEMPLE",pt:"500 kVA / 400 V"});
    Object.assign(F("isomes").data,{meg:"Mégohmmètre exemple",tamb:"20",hum:"50"});
    F("iso").rows.forEach(r=>{r.val="500";r.val10="1200";r.ip="2,4";r.res="Conforme"});
    Object.assign(F("isoconcl").data,{verdict:"Conforme",obs:"Valeurs d’exemple."});signs()}
  if(!f.titre)f.titre=EXN+(MODELES[k].titre||MODELES[k].nom);
  else if(!f.titre.startsWith(EXN))f.titre=EXN+f.titre;
  return f}
/* Bouton « Exemple » : ouvre directement le PDF de l'exemple (rien n'est enregistré) */
async function exPdfK(k){if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}PREF=exOf(k);PDFV=true;try{await toPdf()}catch(e){}finally{PREF=null;PDFV=false}}
async function demo(){
  const f={id:uid(),titre:"EXEMPLE FICTIF – à supprimer",categorie:"Exemples",createdAt:Date.now(),updatedAt:Date.now(),sections:[newSection("texte","Texte"),newSection("etapes","Étapes")]};
  f.sections[0].texte="Ceci est une fiche d’exemple, entièrement fictive. Elle ne contient aucune information technique.";
  f.sections[1].items=[{t:"Étape d’exemple numéro 1"},{t:"Étape d’exemple numéro 2"}];
  await DB.put("fiches",f);await load();await setDirty(true);closeOv("menu");renderHome();toast("Exemple fictif ajouté.");
}
