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
  isodio:[],/* page « Diodes tournantes et entrefer » : voir diodes.js */
  isotrav:[],/* travaux avant un 2e contrôle : voir controle2.js */
  isoconcl:[["verdict","Conclusion","ok",0],["obs","Observations","t",1]],
  isoident:[["repere","Repère (ex : GE 1)","",1,"r"],["gemod","Marque / modèle du groupe","",1,"g"],["geserie","N° de série du groupe","",1,"g"],["moteur","Moteur (marque / type)","",1,"g"],["gkva","Puissance (kVA)","n",1,"g"],["hm","Heures moteur","n",1,"g"],["type","Marque / Type (ex : Leroy-Somer LSA 49.3)","",1,"e"],["serie","Numéro de série","",1,"e"],["volt","Tension (V)","n",1,"e"],["pt","Puissance / Tension (ex : 650 kVA / 400 V)","",1,"e"],["client","Nom","",1,"c"],["site","Site","",1,"c"],["adresse","Adresse","",1,"c"]],
  isoprep:[["p1","Groupe consigné (démarrage verrouillé, disjoncteur ouvert)","cb",1],["p2","Absence de tension vérifiée","cb",1],["p3","Câbles de puissance déconnectés","cb",1],["p4","AVR et électronique débranchés","cb",1],["p5","Diodes, excitatrice, PMG : procédure de la notice respectée","cb",1],["p6","Sondes débranchées (et résistance de réchauffage, s’il y en a une)","cb",1],["p7","Bobinages propres et secs","cb",1],["p8","Température et humidité relevées","cb",1],["p9","Mesures à 1 min et à 10 min notées","cb",1],["p10","Bobinages déchargés après chaque essai","cb",1],["p11","Tout reconnecté et resserré","cb",1],["p12","Essai de fonctionnement fait","cb",1]],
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
const ISOROWS=[["Stator principal : Phase U / (V+W à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Stator principal : Phase V / (U+W à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Stator principal : Phase W / (U+V à la masse)","> 1 MΩ (recommandé > 5 MΩ)"],["Rotor principal (roue polaire) / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Stator d’excitation / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Rotor d’excitation / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["PMG (si équipé) / Masse","> 0,1 MΩ (recommandé > 1 MΩ)"],["Résistance de réchauffage / Masse","> 1 MΩ"]];
/* Feuille 2 : toutes les lignes « Stator principal » ensemble, en haut du tableau ; les autres gardent leur ordre */
function isoOrd(R,nom){const st=r=>/^\s*stator principal/i.test((nom?nom(r):r.circ)||"");return R.filter(st).concat(R.filter(r=>!st(r)))}
/* Feuille 2 (lignes au choix) : circuits en option, décochés au départ. Dans une ligne, on:"" = décochée (absente du PDF) ; sans « on » = affichée. */
/* premier contrôle : phases U, V, W une par une, rotor, excitation ; entre phases et câbles s'ajoutent seuls en cas de défaut */
const ISOROWS2=isoOrd(ISOROWS.slice(0,6).map(r=>[...r,"1"]).concat([["Stator principal : U+V+W / Masse (Neutre couplé)","> 1 MΩ (recommandé > 5 MΩ)",""]],["U","V","W"].map(q=>["Stator principal : Phase "+q+" / Masse","> 1 MΩ (recommandé > 5 MΩ)",""]),[["Stator principal : Phase U / Phase V","> 1 MΩ (recommandé > 5 MΩ)",""],["Stator principal : Phase V / Phase W","> 1 MΩ (recommandé > 5 MΩ)",""],["Stator principal : Phase U / Phase W","> 1 MΩ (recommandé > 5 MΩ)",""],["Bobinage auxiliaire X1-X2 / Masse","",""],["Bobinage auxiliaire Z1-Z2 / Masse","",""],["PMG / Masse","> 0,1 MΩ (recommandé > 1 MΩ)",""],["Résistance de réchauffage / Masse","> 1 MΩ",""],["Câbles de puissance / Masse","> 1 MΩ",""]]),r=>r[0]);
/* Feuille 2 : signature du client en option (cliOn "1" / ""). Sans choix fait : affichée seulement si un client a déjà signé */
const cliSig=(f,D)=>f.iso!==2||(D.cliOn==null?!!D.sigC:!!D.cliOn);
/* Feuille 2 : page 2 « Annexe technique » en option (anx "1"), décochée au départ */
const anxOn=f=>f.iso===2&&f.sections.some(s=>s.form==="sign"&&s.data&&s.data.anx==="1");
/* bobinages auxiliaires AREP : lignes de la feuille 2 montrées et cochées seulement avec Leroy-Somer (voir isolement.js) */
const rowOn=r=>r.on!=="";
const colsOf=s=>s&&s.form==="impact"?IMPCOLS:s&&s.form==="stag"?STAGCOLS:s&&s.form==="stag2"?STAG2COLS:s&&s.form==="iso"?ISOCOLS:PALCOLS;
const fieldsOf=s=>FORMS[s.form]||[];
const fval=(kd,v)=>kd==="cb"?(v?"Oui":""):kd==="rc"?((PVR.find(x=>x[0]===v)||[,""])[1]):kd==="d"&&v?new Date(v+"T12:00").toLocaleDateString("fr-FR"):v;
const fdata=s=>fieldsOf(s).flatMap(([k,l,kd])=>s.form==="isoident"&&k==="type"&&s.data&&s.data.constr?isoRefP(s.data):[[l,fval(kd,String((s.data||{})[k]||"").trim())]]).filter(x=>x[1]);
const frows=s=>(s.rows||[]).filter(r=>rowOn(r)&&colsOf(s).some(([k])=>String(r[k]||"").trim()));
const has=s=>!!(s.data&&(s.data.sigT||s.data.sigC||s.data.sigF)||s.texte||s.items.length||s.files.length||fdata(s).length||frows(s).length);

const MODELES={
  depannage:{nom:"Dépannage",cat:"Dépannage",simple:1,sections:[["etapes","Étapes"]]},
  procedure:{nom:"Procédure",cat:"Procédures",simple:1,sections:[["etapes","Étapes"]]},
  experience:{nom:"Expérience",cat:"Expérience",simple:1,exp:1,sections:[["etapes","Étapes"]]},/* voir experience.js */
  presence:{nom:"Feuille de présence (formation)",titre:"Feuille de présence",cat:"Formation",noEquip:1,pres:1,sections:[["form","En-tête","pres"],["paliers","Personnes présentes","stag"],["form","Formateur","fsig"]]},
  presence2:{nom:"Feuille de présence (ancien modèle)",titre:"Feuille de présence",cat:"Formation",noEquip:1,pres:2,sections:[["form","En-tête","pres"],["paliers","Stagiaires","stag2"],["form","Signature du formateur","fsig"]]},
  pv:{nom:"Procès Verbal de Réception d’installation (FORM-220)",titre:"Procès Verbal de Réception d’installation",cat:"Réception",noEquip:1,pv:1,sections:[["form","Groupe électrogène installé","pv"],["form","Signatures (Pour le client / Pour REHLKO)","sign"]]},
  essai:{nom:"Essai en charge sur banc de charge",titre:"Essai sur banc de charge",cat:"Essai en charge",noEquip:1,sections:[["form","Informations de l’intervention","ident"],["paliers","Montée en charge par paliers","montee"],["paliers","Relevés à 100 % pendant 2 heures (relevé toutes les 20 minutes)","essai"],["paliers","Essais d’impacts de charge et délestage","impact"],["form","Observations","concl"],["form","Signatures","sign"]]},
  /* iso : ancienne feuille d'isolement, retirée du menu (anc), gardée pour les fiches déjà faites */
  iso:{anc:1,nom:"Contrôle d’isolement alternateur",titre:"Contrôle d’isolement alternateur",cat:"Contrôle d’isolement",noEquip:1,iso:1,sections:[["form","À ne pas oublier","isoprep"],["form","Informations de l’intervention","isoident"],["form","Appareil de mesure & conditions","isomes"],["paliers","Relevés d’isolement à 500 V DC (mesures à 1 et 10 minutes, indice de polarisation)","iso"],["form","Conclusion","isoconcl"],["form","Signatures","sign"]]},
  iso2:{nom:"Contrôle d’isolement alternateur",titre:"Contrôle d’isolement alternateur",cat:"Contrôle d’isolement",noEquip:1,iso:2,sections:[["form","Informations de l’intervention","isoident"],["form","Appareil de mesure & conditions","isomes"],["paliers","Relevés d’isolement (mesures à 1 et 10 minutes, indice de polarisation)","iso"],["form","Conclusion","isoconcl"],["form","Signatures","sign"]]}
};
/* « Contrôle d'isolement 2 » (essai demandé par Gio 31/12) : même feuille, mêmes calculs, avec en plus la page « Diodes tournantes et entrefer » (diodes.js) et la signature à la fin.
   Rien à voir avec le 2e contrôle après travaux (controle2.js) */
MODELES.iso3={...MODELES.iso2,nom:"Contrôle d’isolement 2",titre:"Contrôle d’isolement 2",dio:1};
/* Étape « pas à pas » (anciennes fiches de dépannage pas à pas) : ce qu'on contrôle, comment, ce qui est bon, puis si bon / si pas bon */
const papItem=()=>({t:"",files:[],c:1,b:1,sok:"Étape suivante"});
const newSection=(type,titre,form)=>({id:uid(),type,titre,texte:"",items:[],files:[],data:{},rows:[],form:form||""});
/* Icône affichée à gauche de chaque fiche client, le temps que sa miniature soit prête */
const TICO={presence:"👥",presence2:"🗂️",pv:"✅",essai:"📈",iso:"🛡️",iso2:"🛡️",iso3:"🛡️"};
/* Fiches clients, petit carré à gauche : miniature du PDF vierge du modèle (créée une fois, gardée en mémoire). On la touche pour voir le PDF en grand. */
const THUMB={};
/* bouton de chaque modèle à la couleur de son dossier : procédures turquoise, dépannage corail, fiches clients bleu (Gio 21/12).
   Premier écran : Dépannage, Procédure, Expérience, Client ; « Client » ouvre ensuite les fiches clients (TPLC).
   Dans le dossier d'un client : seulement Client, Scan document et Photo (Gio 30/12). */
let TPLC=false,TPLE=false;/* TPLE : la fiche en cours vient de « Fiche client » */
const TPLP=["depannage","procedure","experience"];
/* « + Nouvelle fiche » selon le dossier ouvert (Gio 01/01) : Dépannage, Procédures, Expérience = la fiche vide tout de suite ; Clients = les fiches clients ;
   accueil, « À finir » et dossier d'un client = le menu (tplButtons) */
const tplIci=()=>{const t=topKey();return TPLP.find(k=>"a:"+MODELES[k].cat===t)||(t==="c"&&(!S.client||S.client===ALLC)?"c":"")};
/* nom du bouton : ce qu'il ouvre (Gio 01/01) */
const fabNom=()=>"+ "+({procedure:"Nouvelle procédure",depannage:"Nouveau dépannage",experience:"Nouvelle expérience",c:"Nouvelle fiche client"}[tplIci()]||"Nouvelle fiche");
function tplCl(){openOv("tpl");TPLC=true;tplButtons()}
function fabGo(){const k=tplIci();if(k==="c")tplCl();else if(k){TPLC=false;useModel(k)}else openOv("tpl")}
/* Premier écran : mêmes icônes que les cartes de l’accueil, plus de feuilles blanches (Gio 01/01) */
function tplButtons(){const ti=(k,t,go,id,ico)=>`<div class="acts tr"><button class="th hc hi" data-key="${k}" style="--hc:${HCOL[k]}" onclick="${go}" aria-label="${t}">${ico||`<svg viewBox="0 0 24 24" aria-hidden="true">${LICO[k]}</svg>`}</button><button class="nm"${id?` id="${id}"`:""} style="background:${ICOL[k]};color:#fff" onclick="${go}">${t}</button></div>`,nm=k=>`<div class="acts tr"><button class="th" id="th-${k}" onclick="tplView('${k}')" aria-label="Voir le PDF vierge">${THUMB[k]?`<img src="${THUMB[k]}" alt="">`:TICO[k]||"📄"}</button><button class="nm" style="background:${ICOL["a:"+MODELES[k].cat]||ICOL.c};color:#fff" onclick="useModel('${k}')">${esc(MODELES[k].nom)}</button></div>`;
  /* retour = flèche ronde + titre, comme partout ; plus de bouton Annuler : la flèche ferme la fenêtre (Gio 21/12) */
  const cl=S.client&&S.client!==ALLC;
  const hd=`<div class="fh"><button class="hback" aria-label="Retour" onclick="${TPLC&&tplIci()!=="c"?"TPLC=false;tplButtons()":"closeOv('tpl')"}">${BACKSVG}</button><h2>${TPLC?"Fiche client":"Nouvelle fiche"}</h2></div>`;
  $("#tplbtns").innerHTML=hd+(TPLC?Object.keys(MODELES).filter(k=>!TPLP.includes(k)&&!MODELES[k].anc).map(nm).join("")
    :(cl?"":TPLP.filter(k=>MODELES[k]).map(k=>ti("a:"+MODELES[k].cat,esc(MODELES[k].nom),`useModel('${k}')`)).join(""))+ti("c","Client","TPLC=true;tplButtons()","tplcl")+(cl?ti("c","Scan document","scOpen()","tplsc",SCICO)+ti("c","Photo","phNew()","tplph",PHICO):""));
  tplThumbs()}
let THB=false;
async function tplThumbs(){
  if(THB||!window.jspdf)return;THB=true;
  try{
    /* seulement celles de l'écran, et tant qu'il est ouvert : sinon la fiche commencée ensuite était ralentie (Gio 31/12) */
    for(const vu=new Set();$("#tpl").classList.contains("on");){const k=Object.keys(MODELES).find(x=>!THUMB[x]&&!vu.has(x)&&$("#th-"+x));if(!k)break;vu.add(k);
      const b=await pdfBlob(modelOf(k));if(!b)continue;
      try{const pdf=await pjOpen(b),pg=await pdf.getPage(1),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:160/Math.max(v0.width,v0.height)}),cv=document.createElement("canvas");
        cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;THUMB[k]=cv.toDataURL("image/png");cvFree(cv);pdf.destroy();
        const el=$("#th-"+k);if(el)el.innerHTML=`<img src="${THUMB[k]}" alt="">`}catch(e){}
    }
  }catch(e){}finally{THB=false}
}
async function tplView(k){if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}await pdfRun(async()=>{PREF=modelOf(k);PDFV=true;try{await toPdf()}catch(e){}finally{PREF=null;PDFV=false}})}
function secButtons(){$("#secbtns").innerHTML=Object.keys(TYPES).filter(k=>k!=="form").map(k=>`<div class="acts"><button onclick="addSec('${k}')">${esc(TYPES[k])}</button></div>`).join("")}
function modelOf(k){const m=MODELES[k];const E={id:uid(),titre:m.titre||"",categorie:m.cat,sections:m.sections.map(([t,n,f])=>newSection(t,n,f)),createdAt:Date.now()};if(m.noEquip)E.noEquip=true;if(m.simple)E.simple=true;if(m.exp)E.exp=1;if(m.pv)E.pv=true;if(m.pres)E.pres=m.pres===2?2:true;if(m.iso)E.iso=m.iso===2?2:true;if(m.dio)dioAdd(E);E.sections.forEach(s=>{if(s.form==="essai"||s.form==="stag"||s.form==="stag2")s.rows=[{}];if(s.form==="montee")s.rows=[{}];if(s.form==="impact")s.rows=["Impact 0 → 50 %","Impact 50 → 100 %","Délestage 100 → 0 %"].map(ech=>({ech}));if(s.form==="iso")s.rows=m.iso===2?ISOROWS2.map(([circ,seuil,on])=>({circ,ut:"500",val:"",seuil,res:"",on})):ISOROWS.map(([circ,seuil])=>({circ,ut:"500",val:"",seuil,res:""}));if(s.type==="etapes"&&(k==="procedure"||k==="depannage"))s.items=[{t:"",files:[]}];if(m.exp)s.items=expItems()});if(m.iso===2){E.sections.find(s=>s.form==="isoident").data.constr="";E.sections.find(s=>s.form==="isomes").data.neu="";E.sections.forEach(s=>{if(s.form==="iso")s.rows.forEach(r=>{if(ISOK.std[isoGrp(r)])r.seuil="";r.ut=String(isoUt(E,r))})})}return E}
/* Dans un dossier client : les infos communes (client, site, adresse, affaire, OM, noms) sont reprises
   des fiches de ce client déjà sur le téléphone. Les signatures et la date ne sont jamais reprises. */
const PREK=["client","site","adresse","affaire","om","tnom","tpre","cnom","cpre"];
function prefill(E){const k=S.client;if(!k||k===ALLC)return;
  const L=clientFiches(k).slice().sort((a,b)=>(b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0));if(!L.length)return;
  const V={};PREK.forEach(x=>{for(const f of L){const v=fget(f,x);if(v){V[x]=v;break}}});
  E.sections.forEach(s=>{const F=fieldsOf(s);F.forEach(([x])=>{if(!V[x])return;s.data=s.data||{};if(!String(s.data[x]||"").trim())s.data[x]=V[x]})})}
/* Procédure, dépannage ou expérience : la fiche prend le dossier ouvert à l'accueil (ex. APM802). */
async function orgPrep(k){if(!TPLP.includes(k)||!E)return;if(!E.dossier&&S.pd)E.dossier=S.pd;if(S.eq&&!eqVals(E,S.eq[0]).length)E[S.eq[0]]=S.eq[1]||"";/* créée avec la marque « APM 802 » choisie : automate déjà rempli */}
/* Une seule fois : retire les dossiers créés automatiquement autrefois (Moteur, Cuve gasoil…), seulement s'ils sont vides */
const ORGANES=["Moteur","Cuve gasoil","Alternateur","Armoire / automate","Batteries et charge"];
async function orgCleanup(){try{const m=await DB.get("meta","orgclean");if(m&&m.v)return;
  const P=S.listes.parent||{},rm=S.listes.dossier.filter(d=>ORGANES.some(o=>norm(o)===norm(d))&&!S.fiches.some(f=>f.dossier===d)&&!Object.keys(P).some(x=>P[x]==="d:"+d));
  if(rm.length){S.listes.dossier=S.listes.dossier.filter(d=>!rm.includes(d));rm.forEach(d=>delete P["d:"+d]);S.listes.ordre=(S.listes.ordre||[]).filter(x=>!rm.some(d=>x==="d:"+d));await DB.put("meta",{k:"listes",v:S.listes})}
  await DB.put("meta",{k:"orgclean",v:1})}catch(e){}}
async function useModel(k){TPLE=TPLC;E=modelOf(k);prefill(E);await orgPrep(k);closeOv("tpl");edOpen()}

/* ---------- EXEMPLES FICTIFS (un par modèle, jamais enregistrés dans le classeur) ----------
   Plus affichés dans l'appli : servent au contrôle automatique (tests/check.mjs) pour vérifier le PDF de chaque modèle rempli. */
const EXN="EXEMPLE FICTIF – ";
function exOf(k){
  const f=modelOf(k),F=fo=>f.sections.find(s=>s.form===fo)||{data:{},rows:[]};
  const st=(t,o)=>Object.assign({t,files:[]},o||{});
  const ID={client:"Client Exemple",site:"Site Exemple",adresse:"1 rue de l’Exemple, 00000 Exemple-Ville"};
  const today=new Date().toISOString().slice(0,10);
  const signs=()=>Object.assign(F("sign").data,{tnom:"Exemple",tpre:"Technicien",cnom:"Exemple",cpre:"Client",date:today});
  f.automate="Automate X";f.moteur="Moteur Y";
  if(k==="depannage"){f.titre=EXN+"Défaut manque préchauffage";
    f.sections.find(s=>s.type==="etapes").items=[st("Vérifier la protection du préchauffage, la réarmer si besoin"),st("Mesurer la résistance de préchauffage (débranchée)"),st("Vérifier le thermostat")]}
  else if(k==="procedure"){f.titre=EXN+"Capteur, remplacer une entrée automate";
    f.sections.find(s=>s.type==="etapes").items=[{t:"Couper le groupe et consigner",files:[]},{t:"Débrancher l’ancien capteur et noter le repère du fil",files:[]},{t:"Brancher le capteur sur l’entrée libre et faire un essai",files:[]}]}
  else if(k==="experience"){f.titre=EXN+"Ne démarre pas, arrêt d’urgence affiché";
    ["Arrêt d’urgence affiché, mais bouton relâché","Bouton et câble : bons","Connecteur desserré derrière l’armoire","Connecteur refait, 3 démarrages bons","Bouger les connecteurs avant de changer une pièce"].forEach((t,n)=>f.sections[0].items[n].t=t)}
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
  else if(k==="iso"||MODELES[k].iso===2){
    Object.assign(F("isoident").data,ID,{repere:"GE 1",gemod:"Groupe exemple",geserie:"SN-EXEMPLE",moteur:f.iso===2?"":"Moteur exemple",hm:"120",type:"Alternateur exemple",serie:"ALT-EXEMPLE",...(f.iso===2?{gkva:"500",volt:"400"}:{pt:"500 kVA / 400 V"})});
    Object.assign(F("isomes").data,{meg:"Mégohmmètre exemple",tamb:"20",hum:"50"});if(f.iso===2){F("isoident").data.constr="std";F("isomes").data.neu="d"}
    F("iso").rows.forEach(r=>{r.val="500";r.val10="1200";r.ip="2,4";r.res="Conforme"});
    Object.assign(F("isoconcl").data,{verdict:"Conforme",obs:"Valeurs d’exemple."});signs()}
  if(!f.titre)f.titre=EXN+(MODELES[k].titre||MODELES[k].nom);
  else if(!f.titre.startsWith(EXN))f.titre=EXN+f.titre;
  return f}
