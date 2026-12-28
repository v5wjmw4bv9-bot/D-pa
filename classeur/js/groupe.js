/* ---------- CALCULS : icône « Calculs » de l'accueil, séparée de « Mesures » (Mesures = contrôler un équipement, Calculs = calculer ; choix de Gio 27/12) ----------
   Une fiche par calcul, rangée sous un titre (do) qui s’ouvre ; même écran que « Mesures » (calculs.js), sans procédure liée (pas de ti).
   Même forme qu'un calcul de capteurs.js ; les clés (k) ne doivent pas exister déjà dans capteurs.js.
   Triphasé au départ. sw = [autre champ, {choix : valeur}] : changer le réseau change aussi la tension, si elle n'a pas été modifiée (3e valeur à 1 : change toujours).
   us = champ qui donne l'unité, choisie à droite du chiffre (ce champ-là porte dans:1) ; nom = {unité : nom de la case} ; si = la case ne se montre que si c'est vrai.
   avec = [champs] posés sur la même ligne, dessous le nom (ces champs-là portent dans:1). Résultat "t" = un tableau [lignes], la 1re = les titres. */
const geK=v=>v.ty==="Monophasé"?1:Math.sqrt(3);/* √3 en triphasé */
const geTY=["ty","Réseau",{opt:["Triphasé","Monophasé"],sw:["U",{"Triphasé":"400","Monophasé":"230"}]}],geU=["U","Tension",{un:"V",def:"400"}],geUP=["U","Tension entre phases",{un:"V",def:"400"}],
  geI=["I","Courant",{un:"A",ex:"100"}],geC=["co","cos φ",{def:"0,8"}],geS=["S","Puissance du groupe (plaque)",{un:"kVA",ex:"200"}],geCP=["cp","cos φ de la plaque",{def:"0,8"}],geP=["Pk","Puissance",{un:"kW",ex:"100"}];
const geAU="Triphasé : tension entre deux phases. Monophasé : tension entre phase et neutre.";
/* cases qui doivent être plus grandes que 0 ; cos φ entre 0 et 1 : renvoie l'alerte, ou rien */
const geBad=(v,...K)=>K.some(k=>v[k]===0)?[["Une des valeurs est à 0 : vérifie les cases.","w"]]:["co","cp","cb"].some(k=>K.includes(k)&&v[k]>1)?[["Le cos φ est toujours entre 0 et 1.","w"]]:null;
/* courant : inutile d'afficher les centièmes au-dessus de 10 A */
const geA=x=>ccR(x,x<1?3:x<10?2:1);
const geVide=(v,...K)=>K.some(k=>v[k]==null);
const geH=h=>h>=48?`${ccR(h/24,1)} jours`:`${ccR(h,1)} h`;
/* SECTION DU CÂBLE (demandé par Gio 27/12 : câbles provisoires dehors, banc de charge ou groupe de secours, H07RN-F, un conducteur par câble, un câble ou plus par phase).
   Valeurs relevées dans des tableaux de fabricants, ne pas les changer sans source :
   - GSI : intensité d'un câble H07RN-F à 1 conducteur, cuivre, triphasé, à l'air libre à 30 °C, usage mobile (âme à 60 °C). La Triveneta Cavi (tables_EN.pdf) et Top Cable (Xtrem H07RN-F, colonne « mobile ») donnent les mêmes.
     Les tableaux « installation fixe » (âme à 85 °C, ex. Nexans Titanex 50 mm² = 203 A) sont plus hauts : pas pour des câbles posés au sol.
   - GST : correction selon la température de l'air ; GSN : 1 à 6 câbles par phase, tous en contact (La Triveneta Cavi)
   - GSR : câble laissé sur touret ventilé, selon le nombre de couches (BS 7671, tableau 4F1A) */
const GSI=[[4,30],[6,38],[10,53],[16,71],[25,94],[35,117],[50,148],[70,185],[95,222],[120,260],[150,300],[185,341],[240,407],[300,468]];
const GST={"≤ 30":1,35:.91,40:.82,45:.71,50:.58},GSN=[1,.8,.7,.65,.6,.57],GSR={"Non":1,"1 couche":.85,"2 couches":.65,"3 couches":.45,"4 couches":.35};
/* plus petite section qui convient avec n câbles par phase : courant, puis chute de tension */
const geSec=(v,I,n)=>{const k=GSN[n-1]*GST[v.ta]*GSR[v.tr]*n,tient=GSI.find(x=>x[1]*k>=I);
  const du=s=>(v.ty==="Monophasé"?2:Math.sqrt(3))*I*(v.lg||0)*(v.pu==="kW"?.023/s*v.co+.00008*Math.sqrt(1-v.co*v.co):Math.hypot(.023/s,.00008))/n;/* en A ou kVA, cos φ pas demandé (Gio 28/12) : le cas le plus défavorable */
  const x=GSI.find(x=>x[1]*k>=I&&du(x[0])<=v.U*v.dm/100);return x?{n,s:x[0],iz:x[1]*k,du:du(x[0]),long:x!==tient,t:(n>1?n+" × ":"")+x[0]+" mm²"}:null};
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
  {k:"p",do:"Puissance et courant",d:"U et I → kW, kVA, kvar",n:"Puissance (P = U × I)",mo:"kw kva kvar watt apparente active réactive triphasé monophasé",f:[geTY,geU,geI,geC],
    r:v=>{if(geVide(v,"U","I"))return [];const b=geBad(v,"U","co");if(b)return b;
      const s=geK(v)*v.U*v.I/1000;if(v.co==null)return [[`|${ccR(s,1)} kVA|`,"g"],["Remplis le cos φ pour avoir les kW.",""]];
      return [[`|${ccR(s*v.co,1)} kW|`,"g"],[`Puissance apparente : ${ccR(s,1)} kVA`,""],[`Puissance réactive : ${ccR(s*Math.sqrt(1-v.co*v.co),1)} kvar`,""]]},
    aide:geAU,fo:"Triphasé : kW = 1,732 × U × I × cos φ ÷ 1000. Monophasé : kW = U × I × cos φ ÷ 1000. Sans le cos φ, on obtient les kVA. Exemple triphasé : 1,732 × 400 × 100 × 0,8 ÷ 1000 = 55,4 kW."},
  {k:"i",do:"Puissance et courant",d:"kVA ou kW → A",n:"Courant (avec les kVA ou kW)",mo:"intensité ampère nominal disjoncteur in triphasé monophasé",f:[geTY,geU,["Pn","Puissance",{ex:"200",us:"pu"}],["pu","Unité",{opt:["kVA","kW"],dans:1}],geC],
    r:v=>{if(geVide(v,"U","Pn"))return [];const b=geBad(v,"U","co");if(b)return b;const kw=v.pu==="kW";
      if(kw&&v.co==null)return [["Remplis le cos φ pour partir des kW.","w"]];
      const s=kw?v.Pn/v.co:v.Pn,L=[[`|${geA(s*1000/geK(v)/v.U)} A|`,"g"]];
      if(kw)L.push([`Soit ${ccR(s,1)} kVA`,""]);else if(v.co!=null)L.push([`Soit ${ccR(s*v.co,1)} kW`,""]);return L},
    aide:geAU+" En triphasé, c’est le courant dans chaque phase.",fo:"Triphasé : A = kVA × 1000 ÷ (1,732 × U). Monophasé : A = kVA × 1000 ÷ U. Et kVA = kW ÷ cos φ. Exemple : 200 × 1000 ÷ (1,732 × 400) = 288,7 A."},
  {k:"cos",do:"Puissance et courant",d:"kW, U et I → cos φ",n:"cos φ (avec les kW mesurés)",mo:"facteur puissance phi cosinus réactif",f:[geTY,geU,geI,["Pk","Puissance mesurée",{un:"kW",ex:"55"}]],
    r:v=>{if(geVide(v,"U","I","Pk"))return [];const b=geBad(v,"U","I");if(b)return b;const s=geK(v)*v.U*v.I/1000,c=v.Pk/s;
      if(c>1.005)return [["Impossible : les kW dépassent les kVA. Vérifie les mesures (même moment) et le réseau choisi.","w"]];
      return [[`cos φ = |${ccR(Math.min(1,c),2)}|`,"g"],[`Puissance apparente : ${ccR(s,1)} kVA`,""],[`Puissance réactive : ${ccR(Math.sqrt(Math.max(0,s*s-v.Pk*v.Pk)),1)} kvar`,""]]},
    aide:geAU,fo:"cos φ = kW ÷ kVA, avec kVA = 1,732 × U × I ÷ 1000 (sans le 1,732 en monophasé)."},
  /* kvar demandés par Gio 28/12 : deux valeurs au choix, comme la loi d'Ohm ; 0 kvar est possible (cos φ = 1) */
  {k:"var",do:"Puissance et courant",d:"Deux valeurs → les deux autres",n:"Puissance réactive (kvar)",mo:"kvar kw kva cos phi cosinus facteur triangle des puissances condensateur",f:[["vP","Puissance active",{un:"kW",ex:"160"}],["vS","Puissance apparente",{un:"kVA",ex:"200"}],["vQ","Puissance réactive",{un:"kvar"}],["co","cos φ",{}]],
    r:v=>{const K=["vP","vS","vQ","co"].filter(k=>v[k]!=null);if(!K.length)return [];if(K.length!==2)return [[K.length<2?"Remplis encore une case.":"Remplis seulement deux cases : les autres sont calculées.",K.length<2?"":"w"]];
      const b=geBad(v,...K.filter(k=>k!=="vQ"));if(b)return b;let {vP:P,vS:A,vQ:Q,co:c}=v;
      if(A!=null&&(P>A||Q>A))return [[`Impossible : les ${P>A?"kW":"kvar"} ne peuvent pas dépasser les kVA. Vérifie les valeurs.`,"w"]];
      if(Q!=null&&c!=null&&(Q===0||c===1))return [[c===1?"Avec un cos φ de 1, il n’y a pas de kvar. Donne plutôt les kW ou les kVA.":"Avec 0 kvar, le cos φ est de 1. Donne plutôt les kW ou les kVA.","w"]];
      if(A==null)A=c==null?Math.hypot(P,Q):P!=null?P/c:Q/Math.sqrt(1-c*c);
      if(P==null)P=c!=null?A*c:Math.sqrt(A*A-Q*Q);if(Q==null)Q=Math.sqrt(Math.max(0,A*A-P*P));
      return [["vQ",Q,"Puissance réactive","kvar"],["vP",P,"Puissance active","kW"],["vS",A,"Puissance apparente","kVA"],["co",P/A,"cos φ",""]].filter(x=>!K.includes(x[0]))
        .map(([k,x,n,u],i)=>i?[k==="co"?`cos φ = ${ccR(x,2)}`:`${n} : ${ccR(x,1)} ${u}`,""]:[`|${ccR(x,1)} ${u}|`,"g"])},
    aide:"Remplis deux cases, n’importe lesquelles : les deux autres sont calculées. Pareil en triphasé et en monophasé.",fo:"kVA² = kW² + kvar². cos φ = kW ÷ kVA. Exemple : 200 kVA et 160 kW donnent √(200² − 160²) = 120 kvar, avec un cos φ de 0,8."},
  {k:"ch",do:"Puissance et courant",d:"U et I → % de la puissance du groupe",n:"Charge du groupe (%)",mo:"taux surcharge pourcentage kva kw",f:[geTY,geS,geCP,geU,geI,["co","cos φ de l’installation",{def:"0,8"}]],
    r:v=>{if(geVide(v,"S","U","I"))return [];const b=geBad(v,"S","U","co","cp");if(b)return b;if(geVide(v,"co","cp"))return [["Remplis les deux cos φ.","w"]];
      const s=geK(v)*v.U*v.I/1000,a=s/v.S*100,m=s*v.co/(v.S*v.cp)*100,L=[[`Charge du moteur diesel : |${ccR(m,0)} %|`,"g"],[`Soit ${ccR(s*v.co,1)} kW sur ${ccR(v.S*v.cp,1)} kW`,""],[`Charge de l’alternateur : ${ccR(a,0)} % (${ccR(s,1)} kVA sur ${ccR(v.S,1)} kVA)`,""]];
      if(m>100.5)L.push(["Moteur diesel en surcharge.","w"]);if(a>100.5)L.push(["Alternateur en surcharge.","w"]);
      if(m<30)L.push(["Charge faible : longtemps sous 30 % environ, un moteur diesel s’encrasse.",""]);return L},
    aide:geAU+" Le moteur diesel est limité en kW, l’alternateur en kVA.",fo:"Moteur : kW mesurés ÷ (kVA de la plaque × cos φ de la plaque) × 100. Alternateur : kVA mesurés ÷ kVA de la plaque × 100."},
  {k:"sec",do:"Tension et câbles",d:"Courant et longueur → mm² par phase",n:"Section du câble",mo:"dimensionnement dimensionner câbles h07rn-f souple banc de charge secours extérieur provisoire touret intensité admissible",
    f:[geTY,geU,["Pn","Courant",{ex:"100",us:"pu",nom:{A:"Courant",kVA:"Puissance",kW:"Puissance"}}],["pu","Unité",{opt:["A","kVA","kW"],dans:1}],["co","cos φ",{def:"0,8",si:V=>V.pu==="kW"}],["lg","Longueur du câble (aller)",{un:"m",ex:"50"}],["ta","Température de l’air",{un:"°C",opt:["≤ 30","35","40","45","50"]}],["tr","Câble laissé sur touret",{opt:Object.keys(GSR)}],["dm","Chute de tension maxi",{un:"%",def:"5"}]],
    r:v=>{if(geVide(v,"U","Pn"))return [];const kw=v.pu==="kW",b=geBad(v,"U","Pn","dm",...(kw?["co"]:[]));if(b)return b;if(geVide(v,"dm")||(kw&&v.co==null))return [[`Remplis ${kw&&v.co==null?"le cos φ":"la chute de tension maxi"}.`,"w"]];
      const I=v.pu==="A"?v.Pn:(kw?v.Pn/v.co:v.Pn)*1000/geK(v)/v.U,C=GSN.map((_,i)=>i+1).map(n=>geSec(v,I,n)).filter(Boolean),c=C[0];
      if(!c)return [[`Courant : ${geA(I)} A. Même 6 câbles de 300 mm² par phase ne suffisent pas dans ces conditions.`,"w"]];
      const L=[[`Par phase : |${c.t}|`,"g"],[`Courant : ${geA(I)} A. Ce câblage supporte ${ccR(Math.floor(c.iz),0)} A : règle la protection entre les deux.`,""]];
      L.push(v.lg?[`Chute de tension : ${ccR(c.du/v.U*100,1)} % (${ccR(c.du,1)} V)${c.long?". C’est la longueur qui impose cette section.":""}`,""]:["Remplis la longueur pour vérifier la chute de tension.","w"]);
      if(C[1])L.push([`Autre possibilité : ${C[1].t} par phase`,""]);
      if(v.tr!=="Non")L.push(["Déroule tout le câble si tu peux : enroulé, il chauffe beaucoup plus.","w"]);
      L.push(["Aide au choix : le tableau du fabricant de ton câble passe avant. Le court-circuit et le déclenchement de la protection ne sont pas vérifiés.",""]);return L},
    aide:"Pour du H07RN-F en cuivre, un conducteur par câble, posé au sol à l’air libre. En plein soleil, choisis une température plus haute. Plusieurs câbles par phase : même longueur et même section. Câble de terre non calculé.",
    fo:"Intensités de tableaux de fabricants (La Triveneta Cavi, Top Cable) : câble en usage mobile, 30 °C, âme à 60 °C maximum. Elles sont réduites selon la température, le nombre de câbles par phase (2 : × 0,8 ; 3 : × 0,7 ; 4 : × 0,65 ; 5 : × 0,6 ; 6 : × 0,57) et le touret (1 à 4 couches : × 0,85 à 0,35, norme BS 7671). La section doit supporter le courant et respecter la chute de tension maxi, calculée comme dans « Chute de tension dans le câble ». En A ou en kVA, le cos φ n’est pas demandé : la chute de tension est comptée dans le cas le plus défavorable. En kW, il sert à trouver le courant."},
  {k:"uv",do:"Tension et câbles",d:"400 V ↔ 230 V",n:"Tension entre phases ↔ phase-neutre",mo:"400 230 simple composée volt racine",f:[["Uc","Tension entre phases",{un:"V",ex:"400"}],["Vs","Tension phase-neutre",{un:"V",ex:"230"}]],
    r:v=>{const L=[];if(v.Uc!=null)L.push([`Phase-neutre : |${ccR(v.Uc/Math.sqrt(3),1)} V|`,"g"]);
      if(v.Vs!=null)L.push([`Pour ${ccR(v.Vs,1)} V phase-neutre : |${ccR(v.Vs*Math.sqrt(3),1)} V| entre phases`,L.length?"":"g"]);return L},
    aide:"Remplis une seule case, ou les deux pour comparer.",fo:"Tension entre phases = 1,732 × tension phase-neutre."},
  {k:"des",do:"Tension et câbles",d:"Trois phases → écart en %",n:"Déséquilibre entre les phases",mo:"équilibrage l1 l2 l3 courant tension moyenne",f:[["L1","Phase 1",{ex:"100"}],["L2","Phase 2",{ex:"90"}],["L3","Phase 3",{ex:"110"}]],
    r:v=>{if(geVide(v,"L1","L2","L3"))return [];const T=[v.L1,v.L2,v.L3],m=(T[0]+T[1]+T[2])/3;if(!m)return [["Les trois valeurs sont à 0.","w"]];
      const E=T.map(x=>Math.abs(x-m)),e=Math.max(...E),i=E.indexOf(e);return [[`|${ccR(e/m*100,1)} %|`,"g"],[`Moyenne : ${ccR(m,1)}`,""]].concat(+e.toFixed(6)?[[`Phase la plus éloignée : phase ${i+1} (${ccSg(T[i]-m,1)})`,""]]:[])},
    aide:"Trois courants, ou trois tensions entre phases, mesurés au même moment. Ne mélange pas les deux.",fo:"Déséquilibre = plus grand écart avec la moyenne ÷ moyenne × 100. Exemple : 100, 90 et 110 A → moyenne 100 A, écart 10 A = 10 %."},
  {k:"cab",do:"Tension et câbles",d:"Longueur, section et courant → volts perdus",n:"Chute de tension dans le câble",mo:"section longueur cuivre aluminium mm² perte",f:[geTY,geU,geI,["lg","Longueur du câble (aller)",{un:"m",ex:"50"}],["se","Section par phase",{un:"mm²",ex:"70"}],["ma","Métal",{opt:["Cuivre","Aluminium"]}],geC],
    r:v=>{if(geVide(v,"U","I","lg","se"))return [];const b=geBad(v,"U","se","co");if(b)return b;if(v.co==null)return [["Remplis le cos φ.","w"]];
      const z=(v.ma==="Cuivre"?.023:.037)*v.lg/v.se*v.co+.00008*v.lg*Math.sqrt(1-v.co*v.co),d=(v.ty==="Monophasé"?2:Math.sqrt(3))*z*v.I;
      if(d>=v.U)return [["Impossible avec ce câble : vérifie la section, la longueur et le courant.","w"]];
      return [[`|${ccR(d/v.U*100,2)} %|`,"g"],[`Soit ${ccR(d,1)} V perdus : il reste ${ccR(v.U-d,1)} V au bout.`,""]]},
    aide:geAU+" Plusieurs câbles par phase : additionne leurs sections. Ce calcul ne dit pas si le câble supporte le courant.",fo:"Triphasé : V perdus = 1,732 × I × (ρ × longueur ÷ section × cos φ + 0,00008 × longueur × sin φ). Monophasé : 2 à la place de 1,732. ρ = 0,023 pour le cuivre, 0,037 pour l’aluminium (câble chaud)."},
  {k:"ohm",do:"Tension et câbles",d:"Deux valeurs → les deux autres",n:"Loi d’Ohm (U, I, R, P)",mo:"résistance préchauffage réchauffeur bobine relais continu 12 24 v watt",f:[["oU","Tension",{un:"V",ex:"230"}],["oI","Courant",{un:"A"}],["oR","Résistance",{un:"Ω"}],["oP","Puissance",{un:"W",ex:"1000"}]],
    r:v=>{const K=["oU","oI","oR","oP"].filter(k=>v[k]!=null);if(!K.length)return [];if(K.length!==2)return [[K.length<2?"Remplis encore une case.":"Remplis seulement deux cases : les autres sont calculées.",K.length<2?"":"w"]];
      const b=geBad(v,...K);if(b)return b;let {oU:U,oI:I,oR:R,oP:P}=v;
      if(U==null)U=I==null?Math.sqrt(P*R):R==null?P/I:R*I;
      if(I==null)I=R==null?P/U:U/R;
      const T={oU:`${ccR(U,2)} V`,oI:`${geA(I)} A`,oR:`${ccR(U/I,2)} Ω`,oP:`${ccR(U*I,1)} W`};
      return Object.keys(T).filter(k=>!K.includes(k)).map(k=>[`|${T[k]}|`,"g"])},
    aide:"Remplis deux cases, les deux autres se calculent. Pour du continu (12 ou 24 V) ou une résistance (préchauffage) en monophasé.",fo:"U = R × I et P = U × I. Exemple, résistance de préchauffage 1000 W en 230 V : 1000 ÷ 230 = 4,35 A, et 230 ÷ 4,35 = 52,9 Ω."},
  {k:"pal",do:"Essais et réglages",d:"25, 50, 75 et 100 % → kW et A",n:"Paliers d’essai sur banc de charge",mo:"25 50 75 100 résistif essai charge courant",f:[geTY,geS,geCP,geU,["cb","cos φ du banc",{def:"1"}]],
    r:v=>{if(geVide(v,"S","U"))return [];const b=geBad(v,"S","U","cp","cb");if(b)return b;if(geVide(v,"cp","cb"))return [["Remplis les deux cos φ.","w"]];
      const P=v.S*v.cp,A=p=>P*p*1000/geK(v)/v.U/v.cb,L=[[`À 100 % : |${geA(A(1))} A|`,"g"],[`Soit ${ccR(P,1)} kW`,""]].concat([.75,.5,.25].map(p=>[`${p*100} % : ${ccR(P*p,1)} kW, ${geA(A(p))} A`,""]));
      if(v.cb<v.cp)L.push(["Avec ce banc, le courant à 100 % dépasse celui de l’alternateur : ne pas monter jusque-là.","w"]);return L},
    aide:geAU+" Banc résistif : cos φ = 1.",fo:"kW du palier = kVA × cos φ de la plaque × palier. A = kW × 1000 ÷ (1,732 × U × cos φ du banc), sans le 1,732 en monophasé."},
  {k:"hz",do:"Essais et réglages",d:"Hz ↔ tr/min",n:"Fréquence ↔ vitesse du moteur",mo:"hertz hz tr/min régime pôles 1500 1800 50 60",f:[["po","Pôles de l’alternateur",{opt:["4","2","6"]}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500"}],["hz","Fréquence",{un:"Hz",ex:"50"}]],
    r:v=>{const L=[],N=v.hz!=null?v.hz*120/v.po:null;if(v.n!=null)L.push([`À ${ccR(v.n,0)} tr/min : |${ccR(v.n*v.po/120,2)} Hz|`,"g"]);
      if(N!=null)L.push([`Pour ${ccR(v.hz,2)} Hz : |${ccR(N,0)} tr/min|`,L.length?"":"g"]);
      if(v.n!=null&&N&&Math.abs(v.n-N)/N>.02)L.push(["Les deux mesures ne vont pas ensemble : vérifie le nombre de pôles, le capteur de vitesse ou son réglage.","w"]);return L},
    aide:"4 pôles : 1500 tr/min à 50 Hz, 1800 tr/min à 60 Hz. C’est le cas de la plupart des groupes.",fo:"Hz = tr/min × nombre de pôles ÷ 120. Exemple : 1500 × 4 ÷ 120 = 50 Hz."},
  {k:"st",do:"Essais et réglages",d:"Hz à vide et en charge → %",n:"Statisme (baisse de vitesse en charge)",mo:"droop régulateur vitesse fréquence vide",f:[["f0","Fréquence à vide",{un:"Hz",ex:"52"}],["f1","Fréquence en charge",{un:"Hz",ex:"50"}],["pc","Charge pendant la mesure",{un:"%",def:"100"}]],
    r:v=>{if(geVide(v,"f0","f1","pc"))return [];const b=geBad(v,"f0","f1","pc");if(b)return b;
      if(v.f1>v.f0)return [["La fréquence monte en charge : vérifie les deux mesures.","w"]];
      const d=(v.f0-v.f1)*100/v.pc,f=v.f0-d;if(f<=0)return [["Charge trop faible pour ce calcul : refais la mesure avec plus de charge.","w"]];const L=[[`|${ccR(d/f*100,1)} %|`,"g"]];
      if(v.pc!==100)L.push([`À pleine charge, la fréquence serait de ${ccR(f,2)} Hz.`,""]);if(v.f0===v.f1)L.push(["0 % : régulation isochrone (la vitesse ne baisse pas en charge).",""]);
      if(v.pc<50)L.push(["Mesure faite à faible charge : résultat peu précis.",""]);return L},
    aide:"Groupe seul, pas couplé. Fréquences bien stables.",fo:"Statisme = (Hz à vide − Hz à pleine charge) ÷ Hz à pleine charge × 100. Exemple : (52 − 50) ÷ 50 = 4 %. Si la charge n’est pas à 100 %, la baisse est d’abord ramenée à 100 %."},
  {k:"cou",do:"Essais et réglages",d:"Charge totale → part de chaque groupe",n:"Couplage : partage de la charge",mo:"parallèle répartition centrale groupes synchronisation kw",f:[["pt","Charge totale",{un:"kW",ex:"300"}],["g1","Groupe 1 (kW de la plaque)",{un:"kW",ex:"200"}],["g2","Groupe 2 (kW de la plaque)",{un:"kW",ex:"200"}],["g3","Groupe 3 (kW de la plaque)",{un:"kW",fac:1}],["g4","Groupe 4 (kW de la plaque)",{un:"kW",fac:1}]],
    r:v=>{if(geVide(v,"pt","g1","g2"))return [];const G=[1,2,3,4].filter(i=>v["g"+i]),t=G.reduce((a,i)=>a+v["g"+i],0);if(!t)return [["Remplis la puissance des groupes.","w"]];
      const x=v.pt/t,L=[[`Chaque groupe à |${ccR(x*100,0)} %|`,"g"]].concat(G.map(i=>[`Groupe ${i} : ${ccR(v["g"+i]*x,1)} kW`,""]));
      if(x>1.005)return L.concat([["Les groupes ne suffisent pas pour cette charge.","w"]]);
      const r=t-Math.max(...G.map(i=>v["g"+i]));if(G.length>1)L.push([v.pt<=r?"Si le plus gros groupe s’arrête, les autres suffisent.":"Si le plus gros groupe s’arrête, les autres ne suffisent pas.",""]);return L},
    aide:"Bon partage : tous les groupes au même pourcentage de leur puissance.",fo:"Charge de chaque groupe = charge totale ÷ somme des puissances × puissance du groupe. Exemple : 300 kW sur deux groupes de 200 kW = 75 %, soit 150 kW chacun."},
  {k:"cq",do:"Essais et réglages",d:"kW et kvar de chaque groupe → écarts",n:"Couplage : partage des kvar",mo:"parallèle répartition centrale groupes réactif réactive tension statisme régulateur excitation surcharge kva cos phi",
    f:[["ng","Nombre de groupes",{opt:["2","3","4","5","6","7","8"]}],["tg","Puissance des groupes",{opt:["Tous pareils","Différents"]}],["sn","Un groupe (plaque)",{un:"kVA",ex:"1000",si:V=>V.tg==="Tous pareils"}],geCP].concat(GQF),r:geQ,
    aide:"Lis les kW et les kvar de tous les groupes au même moment. Si l’automate affiche des kvar négatifs ou un cos φ capacitif, touche ±.",fo:"Bon partage : chaque groupe fournit la même part de ses kvar de plaque (kvar de plaque = kVA × √(1 − cos φ²), soit 600 kvar pour 1000 kVA à 0,8). Limites de la norme ISO 8528-5 (classes G2 et G3) : ± 10 % des kvar de plaque ; pour les kW, ± 5 % au-dessus de 80 % de charge et ± 10 % en dessous. L’écart n’est pas exactement le courant qui circule entre les groupes."},
  {k:"mot",do:"Moteur et gasoil",d:"kW électriques → kW moteur, ch, N·m",n:"Puissance et couple du moteur diesel",mo:"mécanique kwm chevaux cv newton mètre",f:[["Pk","Puissance électrique",{un:"kW",ex:"160"}],["re","Rendement de l’alternateur",{un:"%",def:"92"}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500"}]],
    r:v=>{if(geVide(v,"Pk","re"))return [];const b=geBad(v,"re","n");if(b)return b;if(v.re>100)return [["Le rendement ne dépasse pas 100 %.","w"]];
      const m=v.Pk*100/v.re,L=[[`|${ccR(m,1)} kW| au moteur`,"g"],[`Soit ${ccR(m*1.35962,0)} ch`,""]];
      L.push([v.n?`Couple : ${ccR(m*30000/Math.PI/v.n,0)} N·m`:"Remplis la vitesse pour avoir le couple.",""]);return L},
    aide:"Le rendement est dans la notice de l’alternateur ; 92 % est seulement un ordre de grandeur. Le ventilateur n’est pas compté.",fo:"kW du moteur = kW électriques ÷ rendement. ch = kW × 1,36. Couple = 9550 × kW ÷ tr/min."},
  {k:"car",do:"Moteur et gasoil",d:"Litres et consommation → heures",n:"Autonomie en gasoil",mo:"carburant fuel fioul consommation litres réservoir cuve heures",f:[["cu","Gasoil dans le réservoir",{un:"L",ex:"500"}],["cl","Consommation (notice ou mesurée)",{un:"L/h",fac:1,ex:"30"}],["Pk","Sinon : puissance fournie",{un:"kW",ex:"100"}],["cs","Consommation par kWh",{un:"L/kWh",def:"0,27"}]],
    r:v=>{const est=v.cl==null;if(est&&geVide(v,"Pk","cs"))return v.cu!=null?[["Remplis la consommation, ou la puissance fournie pour une estimation.",""]]:[];
      const c=est?v.Pk*v.cs:v.cl;if(!c)return [["La consommation ne peut pas être 0.","w"]];const L=[];
      if(v.cu!=null)L.push([`${est?"Environ ":""}|${geH(v.cu/c)}|`,"g"]);
      if(est){L.push([`Consommation estimée : ${v.cu!=null?"":"|"}${ccR(c,1)} L/h${v.cu!=null?"":"|"}`,v.cu!=null?"":"g"]);
        L.push(["Estimation : à faible charge, un groupe consomme plus par kWh. La notice donne la vraie valeur.",""])}
      return L},
    aide:"Garde une réserve : le tuyau d’aspiration ne prend pas le fond du réservoir.",fo:"Heures = litres ÷ consommation. Sans la notice : consommation = kW × 0,27 environ (ordre de grandeur pour un diesel bien chargé)."},
  {k:"dem",do:"Démarrage et protection",d:"kW du moteur → kVA du groupe et courant de démarrage",n:"Démarrage d’un moteur électrique",mo:"appel pointe id in pompe direct étoile triangle démarreur progressif variateur kva puissance groupe conseillé dimensionnement",
    f:[geTY,geU,["pm","Puissance du moteur (plaque)",{un:"kW",ex:"15"}],["dt","Démarrage",{opt:Object.keys(GDD),sw:["ra",Object.fromEntries(Object.keys(GDD).map(k=>[k,GDD[k][0]])),1]}],["ra","Courant de démarrage ÷ courant normal",{def:"6"}],["cm","cos φ du moteur",{def:"0,85"}],["rd","Rendement du moteur",{un:"%",def:"90"}],
      ["au","Autres appareils déjà en marche",{un:"kW",fac:1}],["dc","Chute de tension acceptée",{un:"%",def:"25"}],["xp","Réactance x′d de l’alternateur",{un:"%",def:"20"}],["S","Puissance de ton groupe",{un:"kVA",fac:1,ex:"100"}]],
    r:v=>{if(geVide(v,"U","pm"))return [];const b=geBad(v,"U","pm","cm","rd","ra","dc","xp","S");if(b)return b;if(geVide(v,"cm","rd","ra","dc","xp"))return [["Remplis toutes les cases, sauf celles marquées « facultatif ».","w"]];
      if(v.cm>1||v.rd>100||v.dc>=100)return [["Le cos φ ne dépasse pas 1, le rendement et la chute de tension ne dépassent pas 100 %.","w"]];
      const s=v.pm/v.cm/(v.rd/100),n=s*1000/geK(v)/v.U,d=s*v.ra,x=v.xp/100,c=v.dc/100,au=(v.au||0)/.8,[,kd,ks]=GDD[v.dt];
      const alt=d*x*(1-c)/c,die=v.pm*kd/.8+au,mar=s*ks+au,g=Math.ceil(Math.max(alt,die,mar)-1e-9);
      const L=[[`Groupe conseillé : au moins |${ccR(g,0)} kVA|`,"g"],[`Soit ${ccR(g*.8,0)} kW. Ce qui décide : ${alt>=die&&alt>=mar?"la chute de tension au démarrage":die>=mar?"l’effort du moteur diesel":"la puissance en marche normale"}.`,""],
        [`Au démarrage : ${geA(n*v.ra)} A, soit ${ccR(d,1)} kVA`,""],[`En marche normale : ${geA(n)} A`,""]];
      if(v.S){L.push([`Avec ton groupe de ${ccR(v.S,1)} kVA : chute de tension d’environ ${ccR(x*d/(v.S+x*d)*100,0)} %`,""]);if(v.S<g)L.push(["Ton groupe est plus petit que la puissance conseillée : le moteur peut mal démarrer, ou d’autres appareils s’arrêter.","w"])}
      L.push(["Estimation : pour choisir un groupe, fais confirmer par son fabricant.",""]);return L},
    aide:geAU+" Les valeurs déjà remplies sont courantes : remplace-les par celles de la plaque ou de la notice. Le mode de démarrage change tout seul le rapport du courant.",
    fo:"Courant de démarrage = courant normal × rapport. Groupe : la plus grande de trois valeurs. 1) Chute de tension : kVA de démarrage × x′d × (1 − chute) ÷ chute (formule NEMA MG1). 2) Moteur diesel : kW du moteur × 2 en direct, × 1,6 en étoile-triangle, × 1,25 sinon (guide STAMFORD AGN 068), ÷ 0,8. 3) Marche normale, comptée double avec un variateur (guide Cummins T-030). Les autres appareils sont ajoutés aux points 2 et 3."},
  {k:"cc",do:"Démarrage et protection",d:"kVA et x″d → A",n:"Court-circuit aux bornes de l’alternateur",mo:"icc réactance subtransitoire xd protection disjoncteur",f:[geS,geUP,["xd","Réactance x″d de l’alternateur",{un:"%",ex:"12"}]],
    r:v=>{if(geVide(v,"S","U","xd"))return [];const b=geBad(v,"S","U","xd");if(b)return b;const n=v.S*1000/Math.sqrt(3)/v.U;
      return [[`Environ |${ccR(n*100/v.xd,0)} A|`,"g"],[`Courant nominal : ${geA(n)} A`,""],["Valeur au tout début du court-circuit triphasé, sans compter le câble. Le courant baisse ensuite très vite.",""]]},
    aide:"La réactance x″d est dans la notice de l’alternateur, donnée pour sa puissance : tape la même puissance ici.",fo:"Courant de court-circuit = courant nominal × 100 ÷ x″d. Courant nominal = kVA × 1000 ÷ (1,732 × U)."},
  {k:"bat",do:"Démarrage et protection",d:"Ah et A → heures",n:"Batterie : autonomie et recharge",mo:"ah ampère-heure chargeur 12 24 démarrage",f:[["ah","Capacité de la batterie",{un:"Ah",ex:"180"}],["ic","Courant consommé",{un:"A",fac:1,ex:"2"}],["ig","Courant du chargeur",{un:"A",fac:1,ex:"10"}]],
    r:v=>{if(v.ah==null||(v.ic==null&&v.ig==null))return [];const b=geBad(v,"ah","ic","ig");if(b)return b;const L=[];
      if(v.ic!=null)L.push([`Batterie vide au bout de |${geH(v.ah/v.ic)}|`,"g"]);
      if(v.ig!=null)L.push([`Recharge complète : environ |${geH(v.ah*1.2/v.ig)}|`,L.length?"":"g"]);
      L.push(["Batterie neuve et bien chargée. Le groupe ne démarrera plus bien avant qu’elle soit vide.",""]);return L},
    aide:"Remplis le courant consommé (chargeur coupé), le courant du chargeur, ou les deux.",fo:"Autonomie = Ah ÷ A consommés. Recharge = Ah × 1,2 ÷ A du chargeur (les 20 % en plus sont les pertes d’une batterie au plomb)."}];
