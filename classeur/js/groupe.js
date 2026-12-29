/* ---------- CALCULS : icône « Calculs » de l'accueil, séparée de « Mesures » (Mesures = contrôler un équipement, Calculs = calculer ; choix de Gio 27/12) ----------
   Une fiche par calcul, rangée sous un titre (do) qui s’ouvre ; même écran que « Mesures » (calculs.js), sans procédure liée (pas de ti).
   Même forme qu'un calcul de capteurs.js ; les clés (k) ne doivent pas exister déjà dans capteurs.js.
   Triphasé au départ. sw = [autre champ, {choix : valeur}] : changer le réseau change aussi la tension, si elle n'a pas été modifiée (3e valeur à 1 : change toujours).
   us = champ qui donne l'unité, choisie à droite du chiffre (ce champ-là porte dans:1) ; nom = {unité : nom de la case} ; si = la case ne se montre que si c'est vrai.
   avec = [champs] posés sur la même ligne, dessous le nom (ces champs-là portent dans:1). Résultat "t" = un tableau [lignes], la 1re = les titres.
   Calculs dans tous les sens (Gio 29/12 : « il y a toutes les valeurs, je rentre celles que je veux et celle que je n'ai pas rentrée passe en rose ») :
   eq = [groupes de cases liées] : dans un groupe, la case qui manque se calcule avec les autres (le tri des cases est dans calculs.js) ; qm = { case qui manque : son nom dans geInv, "" = sens normal } ;
   doux = valeur de départ remplacée en premier si on tape toutes les cases ; n = chiffres après la virgule quand la case est calculée (ou une fonction).
   Le résultat r porte alors .v = { case : valeur calculée }. Les lignes "g" et "c" (elles répètent une case) ne s'affichent pas : seules les autres valeurs et les alertes restent, sous les cases.
   Trop de résultats pour ça (section du câble, paliers, démarrage d'un moteur) : boutons « Je cherche » (qu) : geCh("nom complet" ou "nom complet|texte court du bouton"…) ; geSi cache une case pour ces choix-là, geSe la montre seulement pour eux. */
const geK=v=>v.ty==="Monophasé"?1:Math.sqrt(3);/* √3 en triphasé */
const geTY=["ty","Réseau",{opt:["Triphasé","Monophasé"],sw:["U",{"Triphasé":"400","Monophasé":"230"}]}],geU=["U","Tension",{un:"V",def:"400"}],geUP=["U","Tension entre phases",{un:"V",def:"400"}],
  geI=["I","Courant",{un:"A",ex:"100",n:x=>geA(x)}],geC=["co","cos φ",{def:"0,8",n:2}],geS=["S","Puissance du groupe (plaque)",{un:"kVA",ex:"200"}],geCP=["cp","cos φ de la plaque",{def:"0,8"}];
const geAU="Triphasé : tension entre deux phases. Monophasé : tension entre phase et neutre.";
/* cases qui doivent être plus grandes que 0 ; cos φ entre 0 et 1 : renvoie l'alerte, ou rien */
const geBad=(v,...K)=>K.some(k=>v[k]===0)?[["Une des valeurs est à 0 : vérifie les cases.","w"]]:["co","cp","cb"].some(k=>K.includes(k)&&v[k]>1)?[["Le cos φ est toujours entre 0 et 1.","w"]]:null;
/* courant : inutile d'afficher les centièmes au-dessus de 10 A */
const geA=x=>ccR(x,x<1?3:x<10?2:1);
const geVide=(v,...K)=>K.some(k=>v[k]==null);
const geH=h=>h>=48?`${ccR(h/24,1)} jours`:`${ccR(h,1)} h`;
const geJ=(n,h)=>h>=48?[[`${n} : ${geH(h)}`,""]]:[];/* la case est en heures : en jours aussi quand c'est long */
const geCh=(...O)=>{const L=O.map(x=>x.split("|"));return ["qu","Je cherche",{opt:L.map(x=>x[0]),ab:L.map(x=>x[1]||x[0])}]},geL=([k,l,o],x)=>[k,`${l} (${x})`,o],geSi=([k,l,o={}],...Q)=>[k,l,{...o,si:V=>!Q.includes(V.qu)&&(!o.si||o.si(V))}],geSe=([k,l,o={}],...Q)=>[k,l,{...o,si:V=>Q.includes(V.qu)}];
/* dir = le calcul dans son sens normal ; S = { autre choix : fonction } qui rend rien (il manque des cases), des lignes toutes faites, ou {v: valeurs trouvées, t: résultat en grand, x: lignes en plus}.
   Dans ce dernier cas, le calcul normal est refait avec la valeur trouvée : ses lignes et ses alertes viennent dessous. nom = ce que donne sa ligne en grand. D = valeur que trouve le sens normal, pour sa case. */
const geInv=(dir,nom,S,D)=>v=>{const f=S[v.qu],avec=(L,x)=>{L.v=x;return L};if(!f){const L=dir(v);return D&&L.some(x=>x[1]==="g")?avec(L,D(v)):L}
  const x=f(v);if(!x)return [];if(Array.isArray(x))return x;
  return avec([[x.t,"g"],...(x.x||[]),...dir({...v,...x.v}).map(([t,k],i)=>[k==="g"&&!i&&nom?nom+" : "+t:t,k==="g"?"c":k])],x.v)};
/* PUISSANCE, COURANT, TENSION, cos φ : le même calcul pour deux fiches (« Courant » et « cos φ »), seules les valeurs de départ changent. En kVA, le cos φ ne sert pas à trouver les autres */
const gePF=(c0,...U)=>[geTY,["Pn","Puissance (P)",{ex:"55",us:"pu"}],["pu","Unité",{opt:U,dans:1}],geL(geU,"U"),geL(geI,"I"),["co","cos φ",{...geC[2],def:c0}]],
  geEP=V=>[V.pu==="kVA"?["Pn","U","I"]:["Pn","U","I","co"]],gePQ={Pn:"",U:"Tension",I:"Courant",co:"cos φ"};
const geKva=v=>v.pu==="kW"?v.Pn/v.co:v.Pn,geSansC=v=>v.pu==="kW"&&v.co==null?[["Remplis le cos φ pour partir des kW.","w"]]:null;
const gePR=geInv(v=>{if(geVide(v,"U","I"))return [];const b=geBad(v,"U","co");if(b)return b;
    const s=geK(v)*v.U*v.I/1000;if(v.co==null)return [[`|${ccR(s,1)} kVA|`,"g"],["Remplis le cos φ pour avoir les kW.",""]];
    if(v.pu==="kVA")return [[`|${ccR(s,1)} kVA|`,"g"],[`Soit ${ccR(s*v.co,1)} kW`,""],[`Puissance réactive : ${ccR(s*Math.sqrt(1-v.co*v.co),1)} kvar`,""]];
    return [[`|${ccR(s*v.co,1)} kW|`,"g"],[`Puissance apparente : ${ccR(s,1)} kVA`,""],[`Puissance réactive : ${ccR(s*Math.sqrt(1-v.co*v.co),1)} kvar`,""]]},"Puissance",{
  "Courant":v=>{if(geVide(v,"U","Pn"))return;const b=geBad(v,"U","co")||geSansC(v);if(b)return b;const I=geKva(v)*1000/geK(v)/v.U;return {v:{I},t:`|${geA(I)} A|`}},
  "Tension":v=>{if(geVide(v,"I","Pn"))return;const b=geBad(v,"I","Pn","co")||geSansC(v);if(b)return b;const U=geKva(v)*1000/geK(v)/v.I;return {v:{U},t:`|${ccR(U,1)} V|`+(v.ty==="Monophasé"?"":" entre phases")}},
  "cos φ":v=>{if(geVide(v,"U","I","Pn"))return;const b=geBad(v,"U","I");if(b)return b;
    const c=v.Pn*1000/geK(v)/v.U/v.I;if(c>1.005)return [["Impossible : les kW dépassent les kVA. Vérifie les mesures (même moment) et le réseau choisi.","w"]];
    return {v:{co:Math.min(1,c)},t:`cos φ = |${ccR(Math.min(1,c),2)}|`}}},v=>({Pn:geK(v)*v.U*v.I/1000*(v.pu==="kVA"?1:v.co)}));
/* kW, kVA, kvar et cos φ : deux valeurs donnent les deux autres. Rend { v } ou une alerte, rien s'il en manque */
const geTR=[["vP","vS","vQ"],["vP","vS","co"],["vS","vQ","co"],["vP","vQ","co"]];
function geTri(P,A,Q,c){if([P,A,Q,c].filter(x=>x!=null).length<2)return null;
  if(A!=null&&(P>A*1.005||Q>A*1.005))return [[`Impossible : les ${P>A?"kW":"kvar"} ne peuvent pas dépasser les kVA${P>A?` (${ccR(P,1)} kW pour ${ccR(A,1)} kVA)`:""}. Vérifie les valeurs.`,"w"]];
  if(Q!=null&&c!=null&&(Q===0||c===1))return [[c===1?"Avec un cos φ de 1, il n’y a pas de kvar. Donne plutôt les kW ou les kVA.":"Avec 0 kvar, le cos φ est de 1. Donne plutôt les kW ou les kVA.","w"]];
  if(A==null)A=c==null?Math.hypot(P,Q):P!=null?P/c:Q/Math.sqrt(1-c*c);
  if(P==null)P=c!=null?A*c:Math.sqrt(Math.max(0,A*A-Q*Q));if(Q==null)Q=Math.sqrt(Math.max(0,A*A-P*P));
  return {v:{vP:P,vS:A,vQ:Q,co:c!=null?c:Math.min(1,P/A)}}}
const gePX=" Dans l’autre sens : U = kW × 1000 ÷ (1,732 × I × cos φ), A = kW × 1000 ÷ (1,732 × U × cos φ), cos φ = kW × 1000 ÷ (1,732 × U × I).";
/* SECTION DU CÂBLE (demandé par Gio 27/12 : câbles provisoires dehors, banc de charge ou groupe de secours, H07RN-F, un conducteur par câble, un câble ou plus par phase).
   Valeurs relevées dans des tableaux de fabricants, ne pas les changer sans source :
   - GSI : intensité d'un câble H07RN-F à 1 conducteur, cuivre, triphasé, à l'air libre à 30 °C, usage mobile (âme à 60 °C). La Triveneta Cavi (tables_EN.pdf) et Top Cable (Xtrem H07RN-F, colonne « mobile ») donnent les mêmes.
     Les tableaux « installation fixe » (âme à 85 °C, ex. Nexans Titanex 50 mm² = 203 A) sont plus hauts : pas pour des câbles posés au sol.
   - GST : correction selon la température de l'air ; GSN : 1 à 6 câbles par phase, tous en contact (La Triveneta Cavi)
   - GSR : câble laissé sur touret ventilé, selon le nombre de couches (BS 7671, tableau 4F1A) */
const GSI=[[4,30],[6,38],[10,53],[16,71],[25,94],[35,117],[50,148],[70,185],[95,222],[120,260],[150,300],[185,341],[240,407],[300,468]];
const GST={"≤ 30":1,35:.91,40:.82,45:.71,50:.58},GSN=[1,.8,.7,.65,.6,.57],GSR={"Non":1,"1 couche":.85,"2 couches":.65,"3 couches":.45,"4 couches":.35};
/* plus petite section qui convient avec n câbles par phase : courant, puis chute de tension */
const geSK=(v,n)=>GSN[n-1]*GST[v.ta]*GSR[v.tr]*n;/* intensité supportée = celle du tableau × geSK */
/* volts perdus par ampère et par mètre ; en A ou kVA, cos φ pas demandé (Gio 28/12) : le cas le plus défavorable */
const geDu=(v,s,n)=>(v.ty==="Monophasé"?2:Math.sqrt(3))*(v.pu==="kW"?.023/s*v.co+.00008*Math.sqrt(1-v.co*v.co):Math.hypot(.023/s,.00008))/n;
const geSec=(v,I,n)=>{const k=geSK(v,n),tient=GSI.find(x=>x[1]*k>=I),du=s=>geDu(v,s,n)*I*(v.lg||0);
  const x=GSI.find(x=>x[1]*k>=I&&du(x[0])<=v.U*v.dm/100);return x?{n,s:x[0],iz:x[1]*k,du:du(x[0]),long:x!==tient,t:(n>1?n+" × ":"")+x[0]+" mm²"}:null};
const geSA=v=>(v.tr!=="Non"?[["Déroule tout le câble si tu peux : enroulé, il chauffe beaucoup plus.","w"]]:[]).concat([["Aide au choix : le tableau du fabricant de ton câble passe avant. Le court-circuit et le déclenchement de la protection ne sont pas vérifiés.",""]]);
const geSI=v=>v.pu==="A"?v.Pn:geKva(v)*1000/geK(v)/v.U;
/* câble déjà choisi : le courant ou la longueur à ne pas dépasser */
const geSImax=v0=>{const v={...v0,pu:"A"};if(geVide(v,"U"))return [];const b=geBad(v,"U","dm");if(b)return b;if(v.lg&&v.dm==null)return [["Remplis la chute de tension maxi.","w"]];
  const iz=GSI.find(x=>x[0]===v.se)[1]*geSK(v,v.nc),il=v.lg?v.U*v.dm/100/geDu(v,v.se,v.nc)/v.lg:Infinity,I=Math.min(iz,il);
  return [[`Par phase : |${ccR(Math.floor(I+1e-9),0)} A| maxi`,"g"],[`Soit ${ccR(I*geK(v)*v.U/1000,1)} kVA`,""],
    il<iz?[`C’est la longueur qui limite : pour la chaleur, ce câblage supporte ${ccR(Math.floor(iz+1e-9),0)} A.`,""]:v.lg?[`Chute de tension : ${ccR(geDu(v,v.se,v.nc)*I*v.lg/v.U*100,1)} %`,""]:["Remplis la longueur pour vérifier la chute de tension.","w"]].concat(geSA(v))};
const geSLmax=v=>{if(geVide(v,"U","Pn"))return [];const b=geBad(v,"U","Pn","dm",...(v.pu==="kW"?["co"]:[]))||geSansC(v);if(b)return b;if(v.dm==null)return [["Remplis la chute de tension maxi.","w"]];
  const I=geSI(v),iz=GSI.find(x=>x[0]===v.se)[1]*geSK(v,v.nc);if(I>iz+1e-9)return [[`Ce câblage supporte ${ccR(Math.floor(iz),0)} A, et il en faut ${geA(I)} : prends plus gros, ou plus de câbles par phase.`,"w"]];
  return [[`|${ccR(Math.floor(v.U*v.dm/100/geDu(v,v.se,v.nc)/I+1e-9),0)} m| maxi (aller)`,"g"],[`Courant : ${geA(I)} A. Ce câblage supporte ${ccR(Math.floor(iz+1e-9),0)} A.`,""],[`Au-delà, la chute de tension dépasse ${ccR(v.dm,1)} %.`,""]].concat(geSA(v))};
const geCab=v=>({e:v.U*v.dm/100/(v.ty==="Monophasé"?2:Math.sqrt(3)),r:(v.ma==="Cuivre"?.023:.037)*v.co,x:.00008*Math.sqrt(1-v.co*v.co)});
/* PARTAGE DES KVAR entre groupes couplés (demandé par Gio 28/12, centrales jusqu'à 6 groupes ; 8 possibles).
   Écart = kvar du groupe ÷ ses kvar de plaque − la même chose pour toute la centrale (définition ISO 8528-5, pareil pour les kW).
   Limites ISO 8528-5, classes G2 et G3, de 20 à 100 % de charge : kvar ±10 % ; kW ±5 % au-dessus de 80 %, sinon ±10 %.
   Ce n'est pas le courant qui circule entre les groupes : seulement ce que chacun fournit en trop ou en moins. */
const GQN=[1,2,3,4,5,6,7,8],GQF=GQN.flatMap(i=>{const si=V=>i<=V.ng,u={dans:1,si};return [["p"+i,"Groupe "+i,{un:"kW",si,avec:["q"+i,"s"+i]}],["q"+i,"kvar",{un:"kvar",neg:1,...u}],["s"+i,"Plaque",{un:"kVA",dans:1,si:V=>i<=V.ng&&V.tg==="Différents"}]]});
function geQ(v){const N=GQN.slice(0,v.ng),dif=v.tg==="Différents",K=N.flatMap(i=>["p"+i,"q"+i].concat(dif?"s"+i:[]));
  if(K.every(k=>v[k]==null))return [];
  if(geVide(v,"cp")||!dif&&v.sn==null)return [["Remplis la plaque des groupes.",""]];
  const b=geBad(v,"cp",...(dif?N.map(i=>"s"+i):["sn"]));if(b)return b;if(v.cp===1)return [["Avec un cos φ de plaque de 1, le groupe n’est pas prévu pour fournir des kvar. C’est souvent 0,8.","w"]];
  const M=N.filter(i=>geVide(v,"p"+i,"q"+i,...(dif?["s"+i]:[])));if(M.length)return [[`Il manque des valeurs : groupe ${M.join(", ")}.`,""]];
  const sp=Math.sqrt(1-v.cp*v.cp),D=N.map(i=>({i,P:v["p"+i],Q:v["q"+i],S:dif?v["s"+i]:v.sn})),som=k=>D.reduce((a,g)=>a+g[k],0),P=som("P"),Q=som("Q"),S=som("S"),A=Math.hypot(P,Q),
    tp=P/S/v.cp,tq=Q/S/sp,lp=tp>=.8?5:10,cos=(p,q)=>p||q?ccR(p/Math.hypot(p,q),2)+(q<0?" cap.":""):"—",
    le=L=>(L.length>1?"les groupes ":"le groupe ")+L.map(g=>g.i).join(", ").replace(/, (\d)$/," et $1");
  D.forEach(g=>{g.t=tq*g.S*sp;g.e=g.Q-g.t;g.eq=g.e/g.S/sp*100;g.ep=(g.P/g.S/v.cp-tp)*100;g.c=Math.hypot(g.P,g.Q)/g.S*100});
  const mal=(k,l)=>{const T=D.filter(g=>g[k]>l+.01),Z=D.filter(g=>g[k]<-l-.01);return T.length||Z.length?[T.length?"trop sur "+le(T):"",Z.length?"pas assez sur "+le(Z):""].filter(Boolean).join(", "):""};
  const mq=mal("eq",10),mp=mal("ep",lp),x=D.reduce((a,g)=>Math.abs(g.eq)>Math.abs(a.eq)?g:a),L=[];
  L.push([mq?`Groupe ${x.i} : |${ccR(Math.abs(x.e),0)} kvar| ${x.e>0?"de trop":"de moins que sa part"}`:"|kvar OK| bien partagés","g"]);
  L.push([[["Groupe","kvar voulus","Écart","Charge","cos φ"]].concat(D.map(g=>[g.i,ccR(g.t,0),ccSg(g.e,0),ccR(g.c,0)+" %",cos(g.P,g.Q)])),"t"]);
  L.push([`Centrale : ${ccR(P,0)} kW, ${ccR(Q,0)} kvar, ${ccR(A,0)} kVA, cos φ ${cos(P,Q)}, charge ${ccR(A/S*100,0)} %`,""]);
  if(A/S<.2)L.push(["Moins de 20 % de charge : la norme ne donne pas de limite ici, l’écart est une indication.",""]);
  if(mq)L.push([`kvar mal partagés : ${mq}. Regarde la tension : réglage du régulateur, statisme, TI de statisme.`,"w"]);
  if(mp)L.push([`kW mal partagés : ${mp}. Regarde la vitesse : régulation du moteur, répartition de charge.`,"w"]);
  const R=D.filter(g=>g.Q<0),F=D.filter(g=>g.c>100.5);
  if(Q>0&&R.length)L.push([`${le(R).replace("l","L")} ${R.length>1?"reçoivent":"reçoit"} ${ccR(-R.reduce((a,g)=>a+g.Q,0),0)} kvar des autres groupes. Ces kvar tournent entre les groupes, le client ne s’en sert pas.`,"w"]);
  if(Q<0)L.push(["L’installation renvoie des kvar vers les groupes (cos φ capacitif). Regarde les batteries de condensateurs.","w"]);
  if(A/S>1.005)L.push(["La centrale est en surcharge, même avec un bon partage : il faut un groupe de plus ou moins de charge.","w"]);
  else if(F.length)L.push([`Surcharge sur ${le(F)}. Avec un bon partage, chaque groupe serait à ${ccR(A/S*100,0)} %.`,"w"]);
  if(tq>1.005)L.push([`L’installation demande plus de kvar que la plaque des groupes (${ccR(S*sp,0)} kvar). Mieux partager ne suffira pas.`,"w"]);
  return L}
/* DÉMARRAGE D'UN MOTEUR (kVA de groupe conseillés, demandé par Gio 28/12) : { mode : [courant de démarrage ÷ normal, kW demandés au diesel ÷ kW du moteur, kVA à prévoir en marche ÷ kVA du moteur] }
   Sources : STAMFORD AGN 032 (6 en direct, 2,5 en étoile-triangle, 3 avec démarreur) et AGN 068 (diesel : 2 / 1,6 / 1 au démarrage, 1,25 en marche ; chute de 25 %) ; Cummins T-030 (variateur : groupe deux fois plus gros).
   x′d : dans la notice de l'alternateur ; 20 % proposé = ordre de grandeur. */
const GDD={"Direct":["6",2,1],"Étoile-triangle":["2,5",1.6,1],"Démarreur":["3",1.25,1],"Variateur":["1,5",1.25,2]};
const GEC=[
  /* toutes les valeurs sur une feuille (Gio 29/12) : cos φ « doux », donc kW + kVA, ou kW + A, donnent le cos φ */
  {k:"p",do:"Puissance et courant",d:"kW, kVA, kvar, tension, courant et cos φ",n:"Puissance",mo:"kw kva kvar watt apparente active réactive triphasé monophasé tension volt",eq:[["vS","U","I"],...geTR],
    f:[geTY,geL(geU,"U"),geL(geI,"I"),["co","cos φ",{...geC[2],doux:1}],["vP","Puissance active (P)",{un:"kW",ex:"55"}],["vS","Puissance apparente (S)",{un:"kVA",ex:"70"}],["vQ","Puissance réactive (Q)",{un:"kvar",ex:"40"}]],
    r:v=>{const b=geBad(v,"U","I","co","vP","vS");if(b)return b;const w=geK(v)/1000,S=v.vS!=null?v.vS:v.U!=null&&v.I!=null?w*v.U*v.I:null,x=geTri(v.vP,S,v.vQ,v.co);if(x&&!x.v)return x;
      const X=x?x.v:S!=null?{vS:S}:null;if(!X)return [];if(v.I==null&&v.U!=null)X.I=X.vS/w/v.U;if(v.U==null&&v.I!=null)X.U=X.vS/w/v.I;
      const L=Object.entries({vP:"kW",vS:"kVA",vQ:"kvar",U:"V",I:"A",co:""}).filter(([k])=>X[k]!=null&&v[k]==null).map(([k,u])=>[k==="co"?`cos φ = ${ccR(X.co,2)}`:`|${k==="I"?geA(X.I):ccR(X[k],1)} ${u}|`,"c"]);
      if(!x)L.push(["Remplis le cos φ, les kW ou les kvar pour avoir le reste.",""]);else if(v.U==null&&v.I==null)L.push(["Remplis la tension ou le courant pour avoir l’autre.",""]);L.v=X;return L},
    aide:geAU,fo:"Triphasé :\nkVA = 1,732 × U × I ÷ 1000\nkW = 1,732 × U × I × cos φ ÷ 1000\nA = kVA × 1000 ÷ (1,732 × U)\nU = kVA × 1000 ÷ (1,732 × I)\n\nMonophasé :\nkVA = U × I ÷ 1000\nkW = U × I × cos φ ÷ 1000\nA = kVA × 1000 ÷ U\nU = kVA × 1000 ÷ I\n\nDans les deux cas :\nkvar = √(kVA² − kW²)\ncos φ = kW ÷ kVA\nkVA = kW ÷ cos φ\n\nExemple en triphasé, 400 V, 100 A et cos φ 0,8 : 69,3 kVA, 55,4 kW et 41,6 kvar."},
  {k:"i",do:"Puissance et courant",d:"kVA ou kW → A",n:"Courant (avec les kVA ou kW)",mo:"intensité ampère nominal disjoncteur in triphasé monophasé",f:gePF("0,8","kVA","kW"),eq:geEP,qm:gePQ,r:gePR,
    aide:geAU+" En triphasé, c’est le courant dans chaque phase.",fo:"Triphasé : A = kVA × 1000 ÷ (1,732 × U). Monophasé : A = kVA × 1000 ÷ U. Et kVA = kW ÷ cos φ. Exemple : 200 × 1000 ÷ (1,732 × 400) = 288,7 A."+gePX},
  {k:"cos",do:"Puissance et courant",d:"kW, U et I → cos φ",n:"cos φ (avec les kW mesurés)",mo:"facteur puissance phi cosinus réactif",f:gePF("","kW","kVA"),eq:geEP,qm:gePQ,r:gePR,
    aide:geAU,fo:"cos φ = kW ÷ kVA, avec kVA = 1,732 × U × I ÷ 1000 (sans le 1,732 en monophasé)."+gePX},
  /* kvar demandés par Gio 28/12 : deux valeurs au choix, comme la loi d'Ohm ; 0 kvar est possible (cos φ = 1) */
  {k:"var",do:"Puissance et courant",d:"Deux valeurs → les deux autres",n:"Puissance réactive (kvar)",mo:"kvar kw kva cos phi cosinus facteur triangle des puissances condensateur",eq:geTR,f:[["vP","Puissance active",{un:"kW",ex:"160"}],["vS","Puissance apparente",{un:"kVA",ex:"200"}],["vQ","Puissance réactive",{un:"kvar"}],["co","cos φ",{n:2}]],
    r:v=>{const b=geBad(v,"vP","vS","co");if(b)return b;const K=["vP","vS","vQ","co"].filter(k=>v[k]!=null),x=geTri(v.vP,v.vS,v.vQ,v.co);if(!x)return [];if(!x.v)return x;const {vP:P,vS:A,vQ:Q}=x.v;
      const L=[["vQ",Q,"Puissance réactive","kvar"],["vP",P,"Puissance active","kW"],["vS",A,"Puissance apparente","kVA"],["co",P/A,"cos φ",""]].filter(x=>!K.includes(x[0]))
        .map(([k,x,n,u],i)=>i?[k==="co"?`cos φ = ${ccR(x,2)}`:`${n} : ${ccR(x,1)} ${u}`,"c"]:[`|${ccR(x,1)} ${u}|`,"g"]);L.v=x.v;return L},
    aide:"Remplis deux cases, n’importe lesquelles : les deux autres se calculent. Pareil en triphasé et en monophasé.",fo:"kVA² = kW² + kvar². cos φ = kW ÷ kVA. Exemple : 200 kVA et 160 kW donnent √(200² − 160²) = 120 kvar, avec un cos φ de 0,8."},
  {k:"ch",do:"Puissance et courant",d:"U et I → % de la puissance du groupe",n:"Charge du groupe (%)",mo:"taux surcharge pourcentage kva kw",eq:[["pc","S","U","I","co"]],qm:{pc:"",S:"Groupe (kVA)",U:"Tension",I:"Courant",co:"cos φ"},f:[geTY,geS,geCP,geL(geU,"U"),geL(geI,"I"),["co","cos φ de l’installation",{def:"0,8",n:2}],["pc","Charge du moteur diesel",{un:"%",ex:"75",n:0}]],
    r:geInv(v=>{if(geVide(v,"S","U","I"))return [];const b=geBad(v,"S","U","co","cp");if(b)return b;if(geVide(v,"co","cp"))return [["Remplis les deux cos φ.","w"]];
      const s=geK(v)*v.U*v.I/1000,a=s/v.S*100,m=s*v.co/(v.S*v.cp)*100,L=[[`Charge du moteur diesel : |${ccR(m,0)} %|`,"g"],[`Soit ${ccR(s*v.co,1)} kW sur ${ccR(v.S*v.cp,1)} kW`,""],[`Charge de l’alternateur : ${ccR(a,0)} % (${ccR(s,1)} kVA sur ${ccR(v.S,1)} kVA)`,""]];
      if(m>100.5)L.push(["Moteur diesel en surcharge.","w"]);if(a>100.5)L.push(["Alternateur en surcharge.","w"]);
      if(m<30)L.push(["Charge faible : longtemps sous 30 % environ, un moteur diesel s’encrasse.",""]);return L},"",{
      "Courant":v=>{if(geVide(v,"S","U","cp","co","pc"))return;const b=geBad(v,"S","U","cp","co","pc");if(b)return b;const I=v.S*v.cp*v.pc*10/v.co/geK(v)/v.U;return {v:{I},t:`|${geA(I)} A|`}},
      "Tension":v=>{if(geVide(v,"S","I","cp","co","pc"))return;const b=geBad(v,"S","I","cp","co","pc");if(b)return b;const U=v.S*v.cp*v.pc*10/v.co/geK(v)/v.I;return {v:{U},t:`|${ccR(U,1)} V|`}},
      "Groupe (kVA)":v=>{if(geVide(v,"U","I","cp","co","pc"))return;const b=geBad(v,"U","I","cp","co","pc");if(b)return b;const S=geK(v)*v.U*v.I*v.co/v.cp/v.pc/10;return {v:{S},t:`Groupe de |${ccR(S,1)} kVA|`}},
      "cos φ":v=>{if(geVide(v,"S","U","I","cp","pc"))return;const b=geBad(v,"S","U","I","cp","pc");if(b)return b;const co=v.S*v.cp*v.pc*10/geK(v)/v.U/v.I;
        return co>1.005?[["Impossible : avec ce courant, le groupe ne peut pas être aussi chargé. Vérifie les valeurs.","w"]]:{v:{co:Math.min(1,co)},t:`cos φ = |${ccR(Math.min(1,co),2)}|`}}},v=>({pc:geK(v)*v.U*v.I*v.co/v.S/v.cp/10})),
    aide:geAU+" Le moteur diesel est limité en kW, l’alternateur en kVA.",fo:"Moteur : kW mesurés ÷ (kVA de la plaque × cos φ de la plaque) × 100. Alternateur : kVA mesurés ÷ kVA de la plaque × 100."},
  {k:"sec",do:"Tension et câbles",d:"Courant et longueur → mm² par phase",n:"Section du câble",mo:"dimensionnement dimensionner câbles h07rn-f souple banc de charge secours extérieur provisoire touret intensité admissible",
    f:[geCh("Section","Courant maxi|Courant","Longueur maxi|Longueur"),geTY,geU,geSe(["se","Section du câble",{un:"mm²",opt:GSI.map(x=>""+x[0])}],"Courant maxi","Longueur maxi"),geSe(["nc","Câbles par phase",{opt:GSN.map((_,i)=>""+(i+1))}],"Courant maxi","Longueur maxi"),geSi(["Pn","Courant",{ex:"100",us:"pu",nom:{A:"Courant",kVA:"Puissance",kW:"Puissance"}}],"Courant maxi"),["pu","Unité",{opt:["A","kVA","kW"],dans:1}],geSi(["co","cos φ",{def:"0,8",si:V=>V.pu==="kW"}],"Courant maxi"),geSi(["lg","Longueur du câble (aller)",{un:"m",ex:"50"}],"Longueur maxi"),["ta","Température de l’air",{un:"°C",opt:["≤ 30","35","40","45","50"]}],["tr","Câble laissé sur touret",{opt:Object.keys(GSR)}],["dm","Chute de tension maxi",{un:"%",def:"5"}]],
    r:v=>{if(v.qu==="Courant maxi")return geSImax(v);if(v.qu==="Longueur maxi")return geSLmax(v);if(geVide(v,"U","Pn"))return [];const kw=v.pu==="kW",b=geBad(v,"U","Pn","dm",...(kw?["co"]:[]));if(b)return b;if(geVide(v,"dm")||(kw&&v.co==null))return [[`Remplis ${kw&&v.co==null?"le cos φ":"la chute de tension maxi"}.`,"w"]];
      const I=geSI(v),C=GSN.map((_,i)=>i+1).map(n=>geSec(v,I,n)).filter(Boolean),c=C[0];
      if(!c)return [[`Courant : ${geA(I)} A. Même 6 câbles de 300 mm² par phase ne suffisent pas dans ces conditions.`,"w"]];
      const L=[[`Par phase : |${c.t}|`,"g"],[`Courant : ${geA(I)} A. Ce câblage supporte ${ccR(Math.floor(c.iz),0)} A : règle la protection entre les deux.`,""]];
      L.push(v.lg?[`Chute de tension : ${ccR(c.du/v.U*100,1)} % (${ccR(c.du,1)} V)${c.long?". C’est la longueur qui impose cette section.":""}`,""]:["Remplis la longueur pour vérifier la chute de tension.","w"]);
      if(C[1])L.push([`Autre possibilité : ${C[1].t} par phase`,""]);
      return L.concat(geSA(v))},
    aide:"Pour du H07RN-F en cuivre, un conducteur par câble, posé au sol à l’air libre. En plein soleil, choisis une température plus haute. Plusieurs câbles par phase : même longueur et même section. Câble de terre non calculé.",
    fo:"Intensités de tableaux de fabricants (La Triveneta Cavi, Top Cable) : câble en usage mobile, 30 °C, âme à 60 °C maximum. Elles sont réduites selon la température, le nombre de câbles par phase (2 : × 0,8 ; 3 : × 0,7 ; 4 : × 0,65 ; 5 : × 0,6 ; 6 : × 0,57) et le touret (1 à 4 couches : × 0,85 à 0,35, norme BS 7671). La section doit supporter le courant et respecter la chute de tension maxi, calculée comme dans « Chute de tension dans le câble ». En A ou en kVA, le cos φ n’est pas demandé : la chute de tension est comptée dans le cas le plus défavorable. En kW, il sert à trouver le courant."},
  {k:"uv",do:"Tension et câbles",d:"400 V ↔ 230 V",n:"Tension entre phases ↔ phase-neutre",mo:"400 230 simple composée volt racine",eq:[["Uc","Vs"]],f:[["Uc","Tension entre phases",{un:"V",ex:"400"}],["Vs","Tension phase-neutre",{un:"V",ex:"230"}]],
    r:v=>{if(v.Uc==null&&v.Vs==null)return [];const a=v.Uc!=null,x=a?v.Uc/Math.sqrt(3):v.Vs*Math.sqrt(3),L=[[`|${ccR(x,1)} V| ${a?"phase-neutre":"entre phases"}`,"g"]];L.v=a?{Vs:x}:{Uc:x};return L},
    aide:"Remplis une case, l’autre se calcule.",fo:"Tension entre phases = 1,732 × tension phase-neutre."},
  {k:"des",do:"Tension et câbles",d:"Trois phases → écart en %",n:"Déséquilibre entre les phases",mo:"équilibrage l1 l2 l3 courant tension moyenne",f:[["L1","Phase 1",{ex:"100"}],["L2","Phase 2",{ex:"90"}],["L3","Phase 3",{ex:"110"}]],
    r:v=>{if(geVide(v,"L1","L2","L3"))return [];const T=[v.L1,v.L2,v.L3],m=(T[0]+T[1]+T[2])/3;if(!m)return [["Les trois valeurs sont à 0.","w"]];
      const E=T.map(x=>Math.abs(x-m)),e=Math.max(...E),i=E.indexOf(e);return [[`|${ccR(e/m*100,1)} %|`,"g"],[`Moyenne : ${ccR(m,1)}`,""]].concat(+e.toFixed(6)?[[`Phase la plus éloignée : phase ${i+1} (${ccSg(T[i]-m,1)})`,""]]:[])},
    aide:"Trois courants, ou trois tensions entre phases, mesurés au même moment. Ne mélange pas les deux.",fo:"Déséquilibre = plus grand écart avec la moyenne ÷ moyenne × 100. Exemple : 100, 90 et 110 A → moyenne 100 A, écart 10 A = 10 %."},
  {k:"cab",do:"Tension et câbles",d:"Longueur, section et courant → volts perdus",n:"Chute de tension dans le câble",mo:"section longueur cuivre aluminium mm² perte",eq:[["dm","I","lg","se"]],qm:{dm:"",I:"Courant maxi",lg:"Longueur maxi",se:"Section"},f:[geTY,geU,geI,["lg","Longueur du câble (aller)",{un:"m",ex:"50"}],["se","Section par phase",{un:"mm²",ex:"70"}],["dm","Chute de tension",{un:"%",ex:"5",n:2}],["ma","Métal",{opt:["Cuivre","Aluminium"]}],geC],
    r:geInv(v=>{if(geVide(v,"U","I","lg","se"))return [];const b=geBad(v,"U","se","co");if(b)return b;if(v.co==null)return [["Remplis le cos φ.","w"]];
      const z=(v.ma==="Cuivre"?.023:.037)*v.lg/v.se*v.co+.00008*v.lg*Math.sqrt(1-v.co*v.co),d=(v.ty==="Monophasé"?2:Math.sqrt(3))*z*v.I;
      if(d>=v.U)return [["Impossible avec ce câble : vérifie la section, la longueur et le courant.","w"]];
      return [[`|${ccR(d/v.U*100,2)} %|`,"g"],[`Soit ${ccR(d,1)} V perdus : il reste ${ccR(v.U-d,1)} V au bout.`,""]]},"Chute de tension",{
      /* e = volts qu'on accepte de perdre, ramenés à un seul fil et sans √3 */
      "Section":v=>{if(geVide(v,"U","I","lg","co","dm"))return;const b=geBad(v,"U","I","lg","co","dm");if(b)return b;const {e,r,x}=geCab(v),d=e/v.I/v.lg-x;if(d<=0)return [["Trop de courant ou trop long pour un seul câble par phase, même très gros.","w"]];
        const se=r/d,n=GSI.find(g=>g[0]>=se-1e-9);return {v:{se},t:`|${ccR(se,1)} mm²| au minimum`,x:[[n?`Section du commerce au-dessus : ${n[0]} mm²`:"Au-dessus de 300 mm² : mets plusieurs câbles par phase.",""]]}},
      "Longueur maxi":v=>{if(geVide(v,"U","I","se","co","dm"))return;const b=geBad(v,"U","I","se","co","dm");if(b)return b;const {e,r,x}=geCab(v),lg=e/v.I/(r/v.se+x);return {v:{lg},t:`|${ccR(lg,1)} m| maxi (aller)`}},
      "Courant maxi":v=>{if(geVide(v,"U","lg","se","co","dm"))return;const b=geBad(v,"U","lg","se","co","dm");if(b)return b;const {e,r,x}=geCab(v),I=e/v.lg/(r/v.se+x);return {v:{I},t:`|${geA(I)} A| maxi`}}},v=>{const z=geCab({...v,dm:1});return {dm:v.I*v.lg*(z.r/v.se+z.x)/z.e}}),
    aide:geAU+" Plusieurs câbles par phase : additionne leurs sections. Ce calcul ne dit pas si le câble supporte le courant.",fo:"Triphasé : V perdus = 1,732 × I × (ρ × longueur ÷ section × cos φ + 0,00008 × longueur × sin φ). Monophasé : 2 à la place de 1,732. ρ = 0,023 pour le cuivre, 0,037 pour l’aluminium (câble chaud)."},
  {k:"ohm",do:"Tension et câbles",d:"Deux valeurs → les deux autres",n:"Loi d’Ohm (U, I, R, P)",mo:"résistance préchauffage réchauffeur bobine relais continu 12 24 v watt",eq:[["oU","oI","oR"],["oU","oI","oP"],["oI","oR","oP"],["oU","oR","oP"]],f:[["oU","Tension (U)",{un:"V",ex:"230",n:2}],["oI","Courant (I)",{un:"A",n:x=>geA(x)}],["oR","Résistance (R)",{un:"Ω",n:2}],["oP","Puissance (P)",{un:"W",ex:"1000"}]],
    r:v=>{const K=["oU","oI","oR","oP"].filter(k=>v[k]!=null);if(K.length!==2)return [];
      const b=geBad(v,...K);if(b)return b;let {oU:U,oI:I,oR:R,oP:P}=v;
      if(U==null)U=I==null?Math.sqrt(P*R):R==null?P/I:R*I;
      if(I==null)I=R==null?P/U:U/R;
      const T={oU:`${ccR(U,2)} V`,oI:`${geA(I)} A`,oR:`${ccR(U/I,2)} Ω`,oP:`${ccR(U*I,1)} W`};
      const L=Object.keys(T).filter(k=>!K.includes(k)).map(k=>[`|${T[k]}|`,"g"]);L.v={oU:U,oI:I,oR:U/I,oP:U*I};return L},
    aide:"Remplis deux cases, les deux autres se calculent. Pour du continu (12 ou 24 V) ou une résistance (préchauffage) en monophasé.",fo:"U = R × I et P = U × I. Exemple, résistance de préchauffage 1000 W en 230 V : 1000 ÷ 230 = 4,35 A, et 230 ÷ 4,35 = 52,9 Ω."},
  {k:"pal",do:"Essais et réglages",d:"25, 50, 75 et 100 % → kW et A",n:"Paliers d’essai sur banc de charge",mo:"25 50 75 100 résistif essai charge courant",f:[geCh("Les paliers","Charge (%)"),geTY,geS,geCP,geU,geSe(["I","Courant mesuré",{un:"A",ex:"100"}],"Charge (%)"),["cb","cos φ du banc",{def:"1"}]],
    r:v=>{if(geVide(v,"S","U")||v.qu==="Charge (%)"&&v.I==null)return [];const b=geBad(v,"S","U","cp","cb");if(b)return b;if(geVide(v,"cp","cb"))return [["Remplis les deux cos φ.","w"]];
      if(v.qu==="Charge (%)"){const k=geK(v)*v.U*v.I*v.cb/1000,p=k/v.S/v.cp*100,a=k/v.cb/v.S*100;return [[`Charge du groupe : |${ccR(p,0)} %|`,"g"],[`Soit ${ccR(k,1)} kW sur ${ccR(v.S*v.cp,1)} kW`,""]].concat(p>100.5||a>100.5?[["Le groupe est en surcharge.","w"]]:[])}
      const P=v.S*v.cp,A=p=>P*p*1000/geK(v)/v.U/v.cb,L=[[`À 100 % : |${geA(A(1))} A|`,"g"],[`Soit ${ccR(P,1)} kW`,""]].concat([.75,.5,.25].map(p=>[`${p*100} % : ${ccR(P*p,1)} kW, ${geA(A(p))} A`,""]));
      if(v.cb<v.cp)L.push(["Avec ce banc, le courant à 100 % dépasse celui de l’alternateur : ne pas monter jusque-là.","w"]);return L},
    aide:geAU+" Banc résistif : cos φ = 1.",fo:"kW du palier = kVA × cos φ de la plaque × palier. A = kW × 1000 ÷ (1,732 × U × cos φ du banc), sans le 1,732 en monophasé."},
  {k:"hz",do:"Essais et réglages",d:"Hz ↔ tr/min",n:"Fréquence ↔ vitesse du moteur",mo:"hertz hz tr/min régime pôles 1500 1800 50 60",eq:V=>V.po==="À trouver"?[]:[["n","hz"]],f:[["po","Pôles de l’alternateur",{opt:["4","2","6","À trouver"]}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500",n:0}],["hz","Fréquence",{un:"Hz",ex:"50",n:2}]],
    r:v=>{if(v.po==="À trouver"){if(geVide(v,"n","hz"))return v.n!=null||v.hz!=null?[["Remplis la vitesse et la fréquence pour trouver le nombre de pôles.",""]]:[];const b=geBad(v,"n","hz");if(b)return b;
        const x=v.hz*120/v.n,p=Math.max(2,Math.round(x/2)*2);return Math.abs(x-p)/p>.05?[["Ces deux mesures ne donnent pas un nombre de pôles possible : refais-les au même moment.","w"]]:[[`|${p}| pôles`,"g"],[`Avec ce nombre de pôles, il faut ${ccR(6000/p,0)} tr/min à 50 Hz.`,""]]}
      if(v.n==null&&v.hz==null)return [];const a=v.n!=null,x=a?v.n*v.po/120:v.hz*120/v.po,L=[[a?`|${ccR(x,2)} Hz|`:`|${ccR(x,0)} tr/min|`,"g"]];L.v=a?{hz:x}:{n:x};return L},
    aide:"4 pôles : 1500 tr/min à 50 Hz, 1800 tr/min à 60 Hz. C’est le cas de la plupart des groupes. Pôles inconnus : choisis « À trouver », puis remplis la vitesse et la fréquence.",fo:"Hz = tr/min × nombre de pôles ÷ 120. Exemple : 1500 × 4 ÷ 120 = 50 Hz."},
  {k:"st",do:"Essais et réglages",d:"Hz à vide et en charge → %",n:"Statisme (baisse de vitesse en charge)",mo:"droop régulateur vitesse fréquence vide",eq:[["sm","f0","f1","pc"]],qm:{sm:"",f0:"Hz à vide",f1:"Hz en charge",pc:"Charge (%)"},f:[["f0","Fréquence à vide",{un:"Hz",ex:"52",n:2}],["f1","Fréquence en charge",{un:"Hz",ex:"50",n:2}],["pc","Charge pendant la mesure",{un:"%",def:"100",n:0}],["sm","Statisme",{un:"%",ex:"4"}]],
    r:geInv(v=>{if(geVide(v,"f0","f1","pc"))return [];const b=geBad(v,"f0","f1","pc");if(b)return b;
      if(v.f1>v.f0)return [["La fréquence monte en charge : vérifie les deux mesures.","w"]];
      const d=(v.f0-v.f1)*100/v.pc,f=v.f0-d;if(f<=0)return [["Charge trop faible pour ce calcul : refais la mesure avec plus de charge.","w"]];const L=[[`|${ccR(d/f*100,1)} %|`,"g"]];
      if(v.pc!==100)L.push([`À pleine charge, la fréquence serait de ${ccR(f,2)} Hz.`,""]);if(v.f0===v.f1)L.push(["0 % : régulation isochrone (la vitesse ne baisse pas en charge).",""]);
      if(v.pc<50)L.push(["Mesure faite à faible charge : résultat peu précis.",""]);return L},"Statisme",{
      "Hz à vide":v=>{if(geVide(v,"sm","f1","pc"))return;const b=geBad(v,"f1","pc");if(b)return b;const f0=v.f1/(1-v.sm/(100+v.sm)*v.pc/100);return f0>0&&isFinite(f0)?{v:{f0},t:`|${ccR(f0,2)} Hz| à vide`}:[["Impossible avec ces valeurs : vérifie la charge et le statisme.","w"]]},
      "Hz en charge":v=>{if(geVide(v,"sm","f0","pc"))return;const b=geBad(v,"f0","pc");if(b)return b;const f1=v.f0*(1-v.sm/(100+v.sm)*v.pc/100);return f1>0?{v:{f1},t:`|${ccR(f1,2)} Hz| en charge`}:[["Impossible avec ces valeurs : vérifie la charge et le statisme.","w"]]},
      "Charge (%)":v=>{if(geVide(v,"sm","f0","f1"))return;const b=geBad(v,"sm","f0","f1");if(b)return b;if(v.f1>=v.f0)return [["La fréquence doit baisser en charge : vérifie les deux mesures.","w"]];const pc=(v.f0-v.f1)/v.f0*(100+v.sm)/v.sm*100;return {v:{pc},t:`Charge : |${ccR(pc,0)} %|`}}},v=>{const d=(v.f0-v.f1)*100/v.pc;return {sm:d/(v.f0-d)*100}}),
    aide:"Groupe seul, pas couplé. Fréquences bien stables.",fo:"Statisme = (Hz à vide − Hz à pleine charge) ÷ Hz à pleine charge × 100. Exemple : (52 − 50) ÷ 50 = 4 %. Si la charge n’est pas à 100 %, la baisse est d’abord ramenée à 100 %."},
  {k:"cou",do:"Essais et réglages",d:"Charge totale → part de chaque groupe",n:"Couplage : partage de la charge",mo:"parallèle répartition centrale groupes synchronisation kw",eq:[["pt","pc"]],qm:{pc:"",pt:"Charge possible"},f:[["g1","Groupe 1 (kW de la plaque)",{un:"kW",ex:"200"}],["g2","Groupe 2 (kW de la plaque)",{un:"kW",ex:"200"}],["g3","Groupe 3 (kW de la plaque)",{un:"kW",fac:1}],["g4","Groupe 4 (kW de la plaque)",{un:"kW",fac:1}],["pt","Charge totale",{un:"kW",ex:"300"}],["pc","Charge de chaque groupe",{un:"%",ex:"75",n:0}]],
    r:geInv(v=>{if(geVide(v,"pt","g1","g2"))return [];const G=[1,2,3,4].filter(i=>v["g"+i]),t=G.reduce((a,i)=>a+v["g"+i],0);if(!t)return [["Remplis la puissance des groupes.","w"]];
      const x=v.pt/t,L=[[`Chaque groupe à |${ccR(x*100,0)} %|`,"g"]].concat(G.map(i=>[`Groupe ${i} : ${ccR(v["g"+i]*x,1)} kW`,""]));
      if(x>1.005)return L.concat([["Les groupes ne suffisent pas pour cette charge.","w"]]);
      const r=t-Math.max(...G.map(i=>v["g"+i]));if(G.length>1)L.push([v.pt<=r?"Si le plus gros groupe s’arrête, les autres suffisent.":"Si le plus gros groupe s’arrête, les autres ne suffisent pas.",""]);return L},"",{
      "Charge possible":v=>{if(geVide(v,"g1","g2","pc"))return;const pt=[1,2,3,4].reduce((a,i)=>a+(v["g"+i]||0),0)*v.pc/100;return pt?{v:{pt},t:`|${ccR(pt,1)} kW| au total`}:[["Remplis la puissance des groupes et la charge voulue.","w"]]}},v=>({pc:v.pt*100/[1,2,3,4].reduce((a,i)=>a+(v["g"+i]||0),0)})),
    aide:"Bon partage : tous les groupes au même pourcentage de leur puissance.",fo:"Charge de chaque groupe = charge totale ÷ somme des puissances × puissance du groupe. Exemple : 300 kW sur deux groupes de 200 kW = 75 %, soit 150 kW chacun."},
  {k:"cq",do:"Essais et réglages",d:"kW et kvar de chaque groupe → écarts",n:"Couplage : partage des kvar",mo:"parallèle répartition centrale groupes réactif réactive tension statisme régulateur excitation surcharge kva cos phi",
    f:[["ng","Nombre de groupes",{opt:["2","3","4","5","6","7","8"]}],["tg","Puissance des groupes",{opt:["Tous pareils","Différents"]}],["sn","Un groupe (plaque)",{un:"kVA",ex:"1000",si:V=>V.tg==="Tous pareils"}],geCP].concat(GQF),r:geQ,
    aide:"Lis les kW et les kvar de tous les groupes au même moment. Si l’automate affiche des kvar négatifs ou un cos φ capacitif, touche ±.",fo:"Bon partage : chaque groupe fournit la même part de ses kvar de plaque (kvar de plaque = kVA × √(1 − cos φ²), soit 600 kvar pour 1000 kVA à 0,8). Limites de la norme ISO 8528-5 (classes G2 et G3) : ± 10 % des kvar de plaque ; pour les kW, ± 5 % au-dessus de 80 % de charge et ± 10 % en dessous. L’écart n’est pas exactement le courant qui circule entre les groupes."},
  {k:"mot",do:"Moteur et gasoil",d:"kW électriques → kW moteur, ch, N·m",n:"Puissance et couple du moteur diesel",mo:"mécanique kwm chevaux cv newton mètre",eq:[["Pk","re","pm"],["pm","n","tq"]],f:[["Pk","Puissance électrique",{un:"kW",ex:"160"}],["re","Rendement de l’alternateur",{un:"%",def:"92",doux:1}],["pm","Puissance du moteur",{us:"um"}],["um","Unité",{opt:["kW","ch"],dans:1}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500",n:0}],["tq","Couple du moteur",{un:"N·m",n:0}]],
    r:v=>{const b=geBad(v,"Pk","re","pm","n","tq");if(b)return b;if(v.re>100)return [["Le rendement ne dépasse pas 100 %.","w"]];const w=Math.PI/30000,u=v.um==="ch"?1.35962:1;
      let {Pk,re,n,tq}=v,m=v.pm!=null?v.pm/u:n!=null&&tq!=null?tq*n*w:Pk!=null&&re!=null?Pk*100/re:null;if(m==null)return [];
      if(Pk==null&&re!=null)Pk=m*re/100;if(re==null&&Pk!=null)re=Pk/m*100;if(tq==null&&n!=null)tq=m/n/w;if(n==null&&tq!=null)n=m/tq/w;
      if(re>100.5)return [["Impossible : l’alternateur ne peut pas donner plus que le moteur. Vérifie les valeurs.","w"]];
      const T=[["pm",m*u,`Moteur : |${ccR(m*u,1)} ${v.um}|`],["Pk",Pk,`Puissance électrique : |${ccR(Pk||0,1)} kW|`],["re",re,`Rendement : |${ccR(re||0,1)} %|`],["n",n,`Vitesse : |${ccR(n||0,0)} tr/min|`],["tq",tq,`Couple : |${ccR(tq||0,0)} N·m|`]].filter(x=>x[1]!=null&&v[x[0]]==null);
      const L=T.map((x,i)=>[x[2],i?"c":"g"]).concat([[u===1?`Moteur en chevaux : ${ccR(m*1.35962,0)} ch`:`Moteur en kW : ${ccR(m,1)} kW`,""]]);L.v=Object.fromEntries(T);return L},
    aide:"Le rendement est dans la notice de l’alternateur ; 92 % est seulement un ordre de grandeur. Le ventilateur n’est pas compté.",fo:"kW du moteur = kW électriques ÷ rendement. ch = kW × 1,36. Couple = 9550 × kW ÷ tr/min."},
  {k:"car",do:"Moteur et gasoil",d:"Litres et consommation → heures",n:"Autonomie en gasoil",mo:"carburant fuel fioul consommation litres réservoir cuve heures",eq:[["cu","hr","cl"],["cl","Pk","cs"]],f:[["cu","Gasoil",{un:"L",ex:"500",n:0}],["hr","Durée de marche",{un:"h",ex:"24"}],["cl","Consommation",{un:"L/h",ex:"30"}],["Pk","Puissance fournie",{un:"kW",fac:1,ex:"100"}],["cs","Consommation par kWh",{un:"L/kWh",def:"0,27",doux:1,n:3}]],
    r:v=>{const b=geBad(v,"cu","hr","cl","Pk","cs");if(b)return b;let {cu,hr,cl:c,Pk,cs}=v;const est=c==null&&Pk!=null&&cs!=null&&(cu==null||hr==null);
      if(c==null)c=cu!=null&&hr!=null?cu/hr:est?Pk*cs:null;if(c==null)return [];
      if(hr==null&&cu!=null)hr=cu/c;if(cu==null&&hr!=null)cu=c*hr;if(cs==null&&Pk!=null)cs=c/Pk;if(Pk==null&&cs!=null&&v["#"].cs)Pk=c/cs;/* 0,27 proposé : pas assez sûr pour en tirer des kW */
      const e=est?"Environ ":"",T=[["hr",hr,`${e}|${geH(hr||0)}|`],["cu",cu,`${e}|${ccR(cu||0,0)} L|`],["cl",c,`Consommation : ${e.toLowerCase()}|${ccR(c,1)} L/h|`],["cs",cs,`Soit |${ccR(cs||0,3)} L/kWh|`],["Pk",Pk,`Puissance : environ |${ccR(Pk||0,1)} kW|`]].filter(x=>x[1]!=null&&v[x[0]]==null);
      const L=T.map((x,i)=>[x[2],i?"c":"g"]);if(v.hr==null)L.push(...geJ("Durée",hr));if(est)L.push(["Estimation : à faible charge, un groupe consomme plus par kWh. La notice donne la vraie valeur.",""]);L.v=Object.fromEntries(T);return L},
    aide:"Sans la consommation, remplis la puissance fournie pour une estimation. Pour la mesurer : note les litres brûlés et la durée. Garde une réserve : le tuyau d’aspiration ne prend pas le fond du réservoir.",fo:"Heures = litres ÷ consommation. Sans la notice : consommation = kW × 0,27 environ (ordre de grandeur pour un diesel bien chargé)."},
  {k:"dem",do:"Démarrage et protection",d:"kW du moteur → kVA du groupe et courant de démarrage",n:"Démarrage d’un moteur électrique",mo:"appel pointe id in pompe direct étoile triangle démarreur progressif variateur kva puissance groupe conseillé dimensionnement",
    f:[geCh("Groupe conseillé","Moteur maxi"),geTY,geU,geSi(["pm","Puissance du moteur (plaque)",{un:"kW",ex:"15"}],"Moteur maxi"),geSe(["sg","Puissance de ton groupe",{un:"kVA",ex:"100"}],"Moteur maxi"),["dt","Démarrage",{opt:Object.keys(GDD),sw:["ra",Object.fromEntries(Object.keys(GDD).map(k=>[k,GDD[k][0]])),1]}],["ra","Courant de démarrage ÷ courant normal",{def:"6"}],["cm","cos φ du moteur",{def:"0,85"}],["rd","Rendement du moteur",{un:"%",def:"90"}],
      ["au","Autres appareils déjà en marche",{un:"kW",fac:1}],["dc","Chute de tension acceptée",{un:"%",def:"25"}],["xp","Réactance x′d de l’alternateur",{un:"%",def:"20"}],geSi(["S","Puissance de ton groupe",{un:"kVA",fac:1,ex:"100"}],"Moteur maxi")],
    r:geInv(v=>{if(geVide(v,"U","pm"))return [];const b=geBad(v,"U","pm","cm","rd","ra","dc","xp","S");if(b)return b;if(geVide(v,"cm","rd","ra","dc","xp"))return [["Remplis toutes les cases, sauf celles marquées « facultatif ».","w"]];
      if(v.cm>1||v.rd>100||v.dc>=100)return [["Le cos φ ne dépasse pas 1, le rendement et la chute de tension ne dépassent pas 100 %.","w"]];
      const s=v.pm/v.cm/(v.rd/100),n=s*1000/geK(v)/v.U,d=s*v.ra,x=v.xp/100,c=v.dc/100,au=(v.au||0)/.8,[,kd,ks]=GDD[v.dt];
      const alt=d*x*(1-c)/c,die=v.pm*kd/.8+au,mar=s*ks+au,g=Math.ceil(Math.max(alt,die,mar)-1e-9);
      const L=[[`Groupe conseillé : au moins |${ccR(g,0)} kVA|`,"g"],[`Soit ${ccR(g*.8,0)} kW. Ce qui décide : ${alt>=die&&alt>=mar?"la chute de tension au démarrage":die>=mar?"l’effort du moteur diesel":"la puissance en marche normale"}.`,""],
        [`Au démarrage : ${geA(n*v.ra)} A, soit ${ccR(d,1)} kVA`,""],[`En marche normale : ${geA(n)} A`,""]];
      if(v.S){L.push([`Avec ton groupe de ${ccR(v.S,1)} kVA : chute de tension d’environ ${ccR(x*d/(v.S+x*d)*100,0)} %`,""]);if(v.S<g)L.push(["Ton groupe est plus petit que la puissance conseillée : le moteur peut mal démarrer, ou d’autres appareils s’arrêter.","w"])}
      L.push(["Estimation : pour choisir un groupe, fais confirmer par son fabricant.",""]);return L},"",{
      /* les trois limites du calcul normal, retournées : chacune donne un moteur, on garde le plus petit */
      "Moteur maxi":v=>{if(geVide(v,"U","sg"))return;const b=geBad(v,"U","sg","cm","rd","ra","dc","xp");if(b)return b;if(geVide(v,"cm","rd","ra","dc","xp"))return [["Remplis toutes les cases, sauf celles marquées « facultatif ».","w"]];if(v.cm>1||v.rd>100||v.dc>=100)return [["Le cos φ ne dépasse pas 1, le rendement et la chute de tension ne dépassent pas 100 %.","w"]];
        const S=Math.floor(v.sg),s=100/v.cm/v.rd,c=v.dc/100,[,kd,ks]=GDD[v.dt],R=S-(v.au||0)/.8,pm=Math.floor(Math.min(S/(s*v.ra*v.xp/100*(1-c)/c),R*.8/kd,R/s/ks)*10+1e-6)/10;
        return pm>0?{v:{pm,S:null},t:`Moteur de |${ccR(pm,1)} kW| maxi`}:[["Il ne reste pas assez de puissance pour démarrer un moteur.","w"]]}}),
    aide:geAU+" Les valeurs déjà remplies sont courantes : remplace-les par celles de la plaque ou de la notice. Le mode de démarrage change tout seul le rapport du courant.",
    fo:"Courant de démarrage = courant normal × rapport. Groupe : la plus grande de trois valeurs. 1) Chute de tension : kVA de démarrage × x′d × (1 − chute) ÷ chute (formule NEMA MG1). 2) Moteur diesel : kW du moteur × 2 en direct, × 1,6 en étoile-triangle, × 1,25 sinon (guide STAMFORD AGN 068), ÷ 0,8. 3) Marche normale, comptée double avec un variateur (guide Cummins T-030). Les autres appareils sont ajoutés aux points 2 et 3."},
  {k:"cc",do:"Démarrage et protection",d:"kVA et x″d → A",n:"Court-circuit aux bornes de l’alternateur",mo:"icc réactance subtransitoire xd protection disjoncteur",eq:[["S","U","xd","ik"]],qm:{ik:"",S:"Groupe (kVA)",U:"Tension",xd:"Réactance x″d"},f:[geS,geUP,["xd","Réactance x″d de l’alternateur",{un:"%",ex:"12"}],["ik","Courant de court-circuit",{un:"A",ex:"2400",n:0}]],
    r:geInv(v=>{if(geVide(v,"S","U","xd"))return [];const b=geBad(v,"S","U","xd");if(b)return b;const n=v.S*1000/Math.sqrt(3)/v.U;
      return [[`Environ |${ccR(n*100/v.xd,0)} A|`,"g"],[`Courant nominal : ${geA(n)} A`,""],["Valeur au tout début du court-circuit triphasé, sans compter le câble. Le courant baisse ensuite très vite.",""]]},"Court-circuit",{
      "Réactance x″d":v=>{if(geVide(v,"S","U","ik"))return;const b=geBad(v,"S","U","ik");if(b)return b;const xd=v.S*1e5/Math.sqrt(3)/v.U/v.ik;return {v:{xd},t:`x″d = |${ccR(xd,1)} %|`}},
      "Groupe (kVA)":v=>{if(geVide(v,"U","xd","ik"))return;const b=geBad(v,"U","xd","ik");if(b)return b;const S=v.ik*v.xd*Math.sqrt(3)*v.U/1e5;return {v:{S},t:`|${ccR(S,1)} kVA|`}},
      "Tension":v=>{if(geVide(v,"S","xd","ik"))return;const b=geBad(v,"S","xd","ik");if(b)return b;const U=v.S*1e5/Math.sqrt(3)/v.xd/v.ik;return {v:{U},t:`|${ccR(U,1)} V| entre phases`}}},v=>({ik:v.S*1e5/Math.sqrt(3)/v.U/v.xd})),
    aide:"La réactance x″d est dans la notice de l’alternateur, donnée pour sa puissance : tape la même puissance ici.",fo:"Courant de court-circuit = courant nominal × 100 ÷ x″d. Courant nominal = kVA × 1000 ÷ (1,732 × U)."},
  {k:"bat",do:"Démarrage et protection",d:"Ah et A → heures",n:"Batterie : autonomie et recharge",mo:"ah ampère-heure chargeur 12 24 démarrage",eq:[["ah","ic","hr"],["ah","ig","hc"]],f:[["ah","Capacité de la batterie",{un:"Ah",ex:"180",n:0}],["ic","Courant consommé",{un:"A",ex:"2",n:x=>geA(x)}],["hr","Autonomie",{un:"h",ex:"24"}],["ig","Courant du chargeur",{un:"A",ex:"10",n:x=>geA(x)}],["hc","Durée de recharge",{un:"h",ex:"12"}]],
    r:v=>{const b=geBad(v,"ah","ic","hr","ig","hc");if(b)return b;let {ah,ic,hr,ig,hc}=v;if(ah==null)ah=ic!=null&&hr!=null?ic*hr:ig!=null&&hc!=null?ig*hc/1.2:null;if(ah==null)return [];
      if(hr==null&&ic!=null)hr=ah/ic;if(ic==null&&hr!=null)ic=ah/hr;if(hc==null&&ig!=null)hc=ah*1.2/ig;if(ig==null&&hc!=null)ig=ah*1.2/hc;
      const T=[["ah",ah,`Capacité : |${ccR(ah,0)} Ah|`],["hr",hr,`Batterie vide au bout de |${geH(hr||0)}|`],["ic",ic,`Consommation maxi : |${geA(ic||0)} A|`],["hc",hc,`Recharge complète : environ |${geH(hc||0)}|`],["ig",ig,`Chargeur : environ |${geA(ig||0)} A|`]].filter(x=>x[1]!=null&&v[x[0]]==null);if(!T.length)return [];
      const L=T.map((x,i)=>[x[2],i?"c":"g"]);if(v.hr==null)L.push(...geJ("Autonomie",hr));if(v.hc==null)L.push(...geJ("Recharge",hc));if(hr!=null)L.push(["Batterie neuve et bien chargée. Le groupe ne démarrera plus bien avant qu’elle soit vide.",""]);L.v=Object.fromEntries(T);return L},
    aide:"Courant consommé : chargeur coupé. Autonomie et recharge sont deux calculs séparés : remplis celui qui t’intéresse.",fo:"Autonomie = Ah ÷ A consommés. Recharge = Ah × 1,2 ÷ A du chargeur (les 20 % en plus sont les pertes d’une batterie au plomb)."}];
