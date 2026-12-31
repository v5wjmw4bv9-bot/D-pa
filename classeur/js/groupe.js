/* ---------- CALCULS : icône « Calculs » de l'accueil, séparée de « Mesures » (Mesures = contrôler un équipement, Calculs = calculer ; choix de Gio 27/12) ----------
   Une fiche par calcul, chacune avec son icône ovale (do = le nom écrit dedans, deux petites lignes au plus) ; même écran que « Mesures » (calculs.js), sans procédure liée (pas de ti).
   Même forme qu'un calcul de capteurs.js ; les clés (k) ne doivent pas exister déjà dans capteurs.js.
   Triphasé au départ. sw = [autre champ, {choix : valeur}] : changer le réseau change aussi la tension, si elle n'a pas été modifiée.
   us = champ qui donne l'unité, choisie à droite du chiffre (ce champ-là porte dans:1) ; nom = {unité : nom de la case} ; si = la case ne se montre que si c'est vrai.
   Dix calculs retirés à la demande de Gio le 30/12 (statisme, partages, moteur diesel, gasoil, démarrage d'un moteur, batterie, court-circuit, 400 / 230 V, déséquilibre) : ils restent dans l'historique GitHub (avant la version 20261230za), ne pas les remettre sans sa demande.
   Calculs dans tous les sens (Gio 29/12 : « il y a toutes les valeurs, je rentre celles que je veux et celle que je n'ai pas rentrée passe en rose ») :
   eq = [groupes de cases liées] : dans un groupe, la case qui manque se calcule avec les autres (le tri des cases est dans calculs.js) ; qm = { case qui manque : son nom dans geInv, "" = sens normal } ;
   doux = valeur de départ remplacée en premier si on tape toutes les cases ; n = chiffres après la virgule quand la case est calculée (ou une fonction).
   Le résultat r porte alors .v = { case : valeur calculée }. Les lignes "g" et "c" (elles répètent une case) ne s'affichent pas : seules les autres valeurs et les alertes restent, sous les cases.
   Trop de résultats pour ça (section du câble, paliers) : boutons « Je cherche » (qu) : geCh("nom complet" ou "nom complet|texte court du bouton"…) ; geSi cache une case pour ces choix-là, geSe la montre seulement pour eux. */
const geK=v=>v.ty==="Monophasé"?1:Math.sqrt(3);/* √3 en triphasé */
const geTY=["ty","Réseau",{opt:["Triphasé","Monophasé"],sw:["U",{"Triphasé":"400","Monophasé":"230"}]}],geU=["U","Tension",{un:"V",def:"400"}],
  geI=["I","Courant",{un:"A",ex:"100",n:x=>geA(x)}],geC=["co","cos φ",{def:"0,8",n:2}],geS=["S","Puissance du groupe (plaque)",{un:"kVA",ex:"200"}],geCP=["cp","cos φ de la plaque",{def:"0,8"}];
const geAU="Triphasé : tension entre deux phases. Monophasé : tension entre phase et neutre.";
/* cases qui doivent être plus grandes que 0 ; cos φ entre 0 et 1 : renvoie l'alerte, ou rien */
const geBad=(v,...K)=>K.some(k=>v[k]===0)?[["Une des valeurs est à 0 : vérifie les cases.","w"]]:["co","cp","cb"].some(k=>K.includes(k)&&v[k]>1)?[["Le cos φ est toujours entre 0 et 1.","w"]]:null;
/* courant : inutile d'afficher les centièmes au-dessus de 10 A */
const geA=x=>ccR(x,x<1?3:x<10?2:1);
const geVide=(v,...K)=>K.some(k=>v[k]==null);
const geCh=(...O)=>{const L=O.map(x=>x.split("|"));return ["qu","Je cherche",{opt:L.map(x=>x[0]),ab:L.map(x=>x[1]||x[0])}]},geL=([k,l,o],x)=>[k,`${l} (${x})`,o],geSi=([k,l,o={}],...Q)=>[k,l,{...o,si:V=>!Q.includes(V.qu)&&(!o.si||o.si(V))}],geSe=([k,l,o={}],...Q)=>[k,l,{...o,si:V=>Q.includes(V.qu)}];
/* dir = le calcul dans son sens normal ; S = { autre choix : fonction } qui rend rien (il manque des cases), des lignes toutes faites, ou {v: valeurs trouvées, t: résultat en grand, x: lignes en plus}.
   Dans ce dernier cas, le calcul normal est refait avec la valeur trouvée : ses lignes et ses alertes viennent dessous. nom = ce que donne sa ligne en grand. D = valeur que trouve le sens normal, pour sa case. */
const geInv=(dir,nom,S,D)=>v=>{const f=S[v.qu],avec=(L,x)=>{L.v=x;return L};if(!f){const L=dir(v);return D&&L.some(x=>x[1]==="g")?avec(L,D(v)):L}
  const x=f(v);if(!x)return [];if(Array.isArray(x))return x;
  return avec([[x.t,"g"],...(x.x||[]),...dir({...v,...x.v}).map(([t,k],i)=>[k==="g"&&!i&&nom?nom+" : "+t:t,k==="g"?"c":k])],x.v)};
const geKva=v=>v.pu==="kW"?v.Pn/v.co:v.Pn,geSansC=v=>v.pu==="kW"&&v.co==null?[["Remplis le cos φ pour partir des kW.","w"]]:null;
/* kW, kVA, kvar et cos φ : deux valeurs donnent les deux autres. Rend { v } ou une alerte, rien s'il en manque */
const geTR=[["vP","vS","vQ"],["vP","vS","co"],["vS","vQ","co"],["vP","vQ","co"]];
function geTri(P,A,Q,c){if([P,A,Q,c].filter(x=>x!=null).length<2)return null;
  if(A!=null&&(P>A*1.005||Q>A*1.005))return [[`Impossible : les ${P>A?"kW":"kvar"} ne peuvent pas dépasser les kVA${P>A?` (${ccR(P,1)} kW pour ${ccR(A,1)} kVA)`:""}. Vérifie les valeurs.`,"w"]];
  if(Q!=null&&c!=null&&(Q===0||c===1))return [[c===1?"Avec un cos φ de 1, il n’y a pas de kvar. Donne plutôt les kW ou les kVA.":"Avec 0 kvar, le cos φ est de 1. Donne plutôt les kW ou les kVA.","w"]];
  if(A==null)A=c==null?Math.hypot(P,Q):P!=null?P/c:Q/Math.sqrt(1-c*c);
  if(P==null)P=c!=null?A*c:Math.sqrt(Math.max(0,A*A-Q*Q));if(Q==null)Q=Math.sqrt(Math.max(0,A*A-P*P));
  return {v:{vP:P,vS:A,vQ:Q,co:c!=null?c:Math.min(1,P/A)}}}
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
const geW=w=>w<1000?`${ccR(w,w<10?1:0)} W`:`${ccR(w/1000,1)} kW`;
/* CHUTE DE TENSION, « Tension à l’arrivée » (Ua, Gio 31/12 : « je mesure chez lui 380 V ») : elle et le % se donnent l'une l'autre, puis le calcul f cherche la dernière case.
   Volts et ampères seuls ne donnent pas à la fois la longueur et la section : on le dit. Tension mesurée : ce que veut dire un écart avec le vrai câble */
const geArr=f=>v=>{if(v.U==null)return [];const N={I:"Courant",lg:"Longueur",se:"Section"},M=Object.keys(N).filter(k=>v[k]==null),mes=v.Ua!=null,X={};
  if(mes){const b=geBad(v,"U","Ua");if(b)return b;if(v.Ua>=v.U)return [["À l’arrivée, la tension doit être plus basse qu’au départ : vérifie les deux.","w"]];X.dm=(1-v.Ua/v.U)*100}
  else if(v.dm!=null){if(v.dm>=100)return [["La chute de tension doit rester sous 100 %.","w"]];X.Ua=v.U*(1-v.dm/100)}
  const w={...v,...X,mes},fin=L=>{L.v={...X,...L.v};return L};
  if(w.dm==null&&M.length){if(M.length===3&&!Object.keys(v["#"]).length)return [];return [[`Remplis encore ${M.length>1?M.length+" cases":"une case"} : ${M.map(k=>N[k]).join(", ")} ou Tension à l’arrivée.`,""]]}
  if(M.length>1)return fin([[`Perdu dans le câble : ${ccR(v.U*w.dm/100,1)} V`,""],[M.length===2&&v.I!=null?"Remplis la longueur ou la section : l’autre se calcule. Avec les volts et les ampères seuls, on ne peut pas trouver les deux.":`Remplis encore ${M.length===3?"2 cases":"une case"} : ${M.map(k=>N[k]).join(M.length>2?", ":" ou ")}.`,""]]);
  if(v.co==null)return fin([["Remplis le cos φ.","w"]]);
  const L=f({...w,qu:M.length?{I:"Courant maxi",lg:"Longueur maxi",se:"Section"}[M[0]]:""});if(!L.v)return fin(L);
  if(M[0]==="se"&&!mes)return fin(Object.assign(L.filter(x=>!/^Perdu/.test(x[0])),{v:L.v}));/* « Avec ça » donne déjà la perte du câble à mettre */
  if(!M.length)X.Ua=v.U*(1-L.v.dm/100);
  if(mes)L.push([`${{I:"Si tu mesures nettement moins d’ampères",lg:"Si le vrai câble est nettement plus court",se:"Si la vraie section est nettement plus grande"}[M[0]]}, il y a une perte en plus : mauvais serrage, connexion oxydée ou câble abîmé.`,""]);
  return fin(L)};
/* puissance perdue dans le câble, s = section totale par phase */
const geWp=(v,s)=>geW((v.ty==="Monophasé"?2:3)*(v.ma==="Cuivre"?.023:.037)*v.lg/s*v.I*v.I);
/* SECTION À METTRE (Gio 31/12 : 1000 A, 200 m, 1 % ne donnait qu'une erreur) : n câbles par phase, le moins possible, et la plus petite section du commerce qui respecte la chute de tension
   et, pour le cuivre, le courant (tableau de « Dimensionnement du câble » ; au-delà de 6 câbles, correction de 6). Rend les deux premières possibilités [n, section] */
const geMul=v=>{const {e,r,x}=geCab(v),L=[],cu=v.ma==="Cuivre";for(let n=1;n<=20&&L.length<2;n++){const g=GSI.find(([s,iz])=>(r/s+x)/n*v.I*v.lg<=e*(1+1e-9)&&(!cu||iz*GSN[Math.min(n,6)-1]*n>=v.I));if(g&&(!L.length||g[0]<L[0][1]))L.push([n,g[0]])}return L};
const geMT=([n,s])=>(n>1?n+"\u00a0×\u00a0":"")+s+"\u00a0mm²";
const geMet=(v,se)=>{const L=geMul(v);if(!L.length)return [["Trop de courant ou trop long, même avec 20 câbles par phase : accepte plus de chute de tension, ou rapproche le groupe.","w"]];
  const [n,s]=L[0],c=geCab(v),du=(c.r/s+c.x)/n*v.I*v.lg/c.e*v.U*v.dm/100,R=[[`À mettre : ${geMT(L[0])} par phase`,"b"],[`Avec ça : ${ccR(du,1)} V et ${geWp(v,n*s)} perdus, il arrive ${ccR(v.U-du,1)} V.`,""]];if(n>1&&L[1])R.push([`Ou ${geMT(L[1])} par phase.`,""]);
  if(n===1&&s>GSI.find(g=>g[0]>=se-1e-9)[0])R.push(["C’est le courant qui impose cette section.",""]);
  if(n>4&&v.dm<3){const M=geMul({...v,dm:3})[0];if(M&&M[0]<n)R.push([`${ccR(v.dm,2)} %, c’est très peu : avec 3 %, ${geMT(M)} par phase suffisent.`,""])}
  R.push([v.ma==="Cuivre"?"Courant vérifié pour du câble souple H07RN-F à l’air libre, 30 °C maximum.":"Courant non vérifié pour l’aluminium : regarde le tableau du fabricant.",""]);return R};
const GEC=[
  /* toutes les valeurs sur une feuille (Gio 29/12), à la place de « Courant », « cos φ » et « Puissance réactive (kvar) » : cos φ « doux », donc kW + kVA, ou kW + A, donnent le cos φ */
  {k:"p",do:"Puissance",d:"kW, kVA, kvar, tension, courant et cos φ",n:"Puissance",mo:"kw kva kvar watt apparente active réactive réactif triphasé monophasé tension volt intensité ampère nominal in disjoncteur phi cosinus facteur triangle des puissances condensateur",duo:1,eq:[["vS","U","I"],...geTR],
    f:[geTY,["vS","Puissance apparente",{un:"kVA"}],["U","Tension",{un:"V",def:"400"}],["I","Courant",{un:"A",n:geI[2].n}],["co","cos φ",{...geC[2],doux:1}],["vP","Puissance active",{un:"kW"}],["vQ","Puissance réactive",{un:"kvar"}]],
    r:v=>{const b=geBad(v,"U","I","co","vP","vS");if(b)return b;const w=geK(v)/1000,S=v.vS!=null?v.vS:v.U!=null&&v.I!=null?w*v.U*v.I:null,x=geTri(v.vP,S,v.vQ,v.co);if(x&&!x.v)return x;
      const X=x?x.v:S!=null?{vS:S}:null;if(!X)return [];if(v.I==null&&v.U!=null)X.I=X.vS/w/v.U;if(v.U==null&&v.I!=null)X.U=X.vS/w/v.I;
      const L=Object.entries({vP:"kW",vS:"kVA",vQ:"kvar",U:"V",I:"A",co:""}).filter(([k])=>X[k]!=null&&v[k]==null).map(([k,u])=>[k==="co"?`cos φ = ${ccR(X.co,2)}`:`|${k==="I"?geA(X.I):ccR(X[k],1)} ${u}|`,"c"]);
      if(v.co==null&&X.co<.5)L.push(["cos φ très bas : vérifie tes mesures.","a"]);/* demandé par Gio 29/12 ; 0,5 = simple repère, pas une norme : possible avec des moteurs à vide ou des groupes couplés */
      L.v=X;return L},
    fo:V=>{const u=V.ty==="Monophasé"?"":"√3 × ",d=x=>u?`(${u}${x})`:x;return [`kVA = ${u}V × A ÷ 1000`,`A = kVA × 1000 ÷ ${d("V")}`,`V = kVA × 1000 ÷ ${d("A")}`,"kW = kVA × cos φ","kvar = √(kVA² − kW²)","cos φ = kW ÷ kVA"]}},
  {k:"sec",do:"Dimensionnement du câble",d:"Courant et longueur → mm² par phase",n:"Dimensionnement du câble",mo:"dimensionnement dimensionner câbles h07rn-f souple banc de charge secours extérieur provisoire touret intensité admissible",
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
  {k:"cab",do:"Chute de tension",d:"Longueur, section et courant → volts perdus",n:"Chute de tension dans le câble",mo:"section longueur cuivre aluminium mm² perte perdue arrivée bout client",eq:[["dm","I","lg","se"],["dm","Ua"]],f:[geTY,["U","Tension au départ",geU[2]],geI,["lg","Longueur du câble (aller)",{un:"m",ex:"50"}],["se","Section par phase",{un:"mm²",ex:"70"}],["dm","Chute de tension",{un:"%",ex:"5",n:2}],["Ua","Tension à l’arrivée",{un:"V",ex:"380"}],["ma","Métal",{opt:["Cuivre","Aluminium"]}],geC],
    r:geArr(geInv(v=>{if(geVide(v,"U","I","lg","se"))return [];const b=geBad(v,"U","se","co");if(b)return b;if(v.co==null)return [["Remplis le cos φ.","w"]];
      const z=(v.ma==="Cuivre"?.023:.037)*v.lg/v.se*v.co+.00008*v.lg*Math.sqrt(1-v.co*v.co),d=(v.ty==="Monophasé"?2:Math.sqrt(3))*z*v.I;
      if(d>=v.U)return [["Impossible avec ce câble : vérifie la section, la longueur et le courant.","w"]];
      return [[`|${ccR(d/v.U*100,2)} %|`,"g"],[`Perdu dans le câble : ${ccR(d,1)} V et ${geWp(v,v.se)}`,""]]},"Chute de tension",{
      /* e = volts qu'on accepte de perdre, ramenés à un seul fil et sans √3 */
      "Section":v=>{if(geVide(v,"U","I","lg","co","dm"))return;const b=geBad(v,"U","I","lg","co","dm");if(b)return b;const {e,r,x}=geCab(v),d=e/v.I/v.lg-x;if(d<=0)return geMet(v);
        const se=r/d,n=GSI.find(g=>g[0]>=se-1e-9);return {v:{se},t:`|${ccR(se,1)} mm²| au minimum`,x:v.mes&&n?[[`Section du commerce au-dessus : ${n[0]} mm²`,""]]:geMet(v,se)}},
      "Longueur maxi":v=>{if(geVide(v,"U","I","se","co","dm"))return;const b=geBad(v,"U","I","se","co","dm");if(b)return b;const {e,r,x}=geCab(v),lg=e/v.I/(r/v.se+x);return {v:{lg},t:`|${ccR(lg,1)} m| maxi (aller)`}},
      "Courant maxi":v=>{if(geVide(v,"U","lg","se","co","dm"))return;const b=geBad(v,"U","lg","se","co","dm");if(b)return b;const {e,r,x}=geCab(v),I=e/v.lg/(r/v.se+x);return {v:{I},t:`|${geA(I)} A| maxi`}}},v=>{const z=geCab({...v,dm:1});return {dm:v.I*v.lg*(z.r/v.se+z.x)/z.e}})),
    aide:geAU+" Chez un client : mesure les volts au départ et à l’arrivée, et les ampères, pendant que ça consomme. Plusieurs câbles par phase : additionne leurs sections. Le courant que supporte le câble est vérifié seulement quand tu cherches la section : sinon, va dans « Dimensionnement du câble ».",fo:"Triphasé : V perdus = 1,732 × I × (ρ × longueur ÷ section × cos φ + 0,00008 × longueur × sin φ). Monophasé : 2 à la place de 1,732. ρ = 0,023 pour le cuivre, 0,037 pour l’aluminium (câble chaud). Tension à l’arrivée = tension au départ − V perdus. W perdus = 3 × ρ × longueur ÷ section × I², avec 2 à la place de 3 en monophasé."},
  {k:"ch",do:"Charge du groupe",d:"U et I → % de la puissance du groupe",n:"Charge du groupe (%)",mo:"taux surcharge pourcentage kva kw",eq:[["pc","S","U","I","co"]],qm:{pc:"",S:"Groupe (kVA)",U:"Tension",I:"Courant",co:"cos φ"},f:[geTY,geS,geCP,geL(geU,"U"),geL(geI,"I"),["co","cos φ de l’installation",{def:"0,8",n:2}],["pc","Charge du moteur diesel",{un:"%",ex:"75",n:0}]],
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
  {k:"pal",do:"Paliers banc de charge",d:"25, 50, 75 et 100 % → kW et A",n:"Paliers d’essai sur banc de charge",mo:"25 50 75 100 résistif essai charge courant",f:[geCh("Les paliers","Charge (%)"),geTY,geS,geCP,geU,geSe(["I","Courant mesuré",{un:"A",ex:"100"}],"Charge (%)"),["cb","cos φ du banc",{def:"1"}]],
    r:v=>{if(geVide(v,"S","U")||v.qu==="Charge (%)"&&v.I==null)return [];const b=geBad(v,"S","U","cp","cb");if(b)return b;if(geVide(v,"cp","cb"))return [["Remplis les deux cos φ.","w"]];
      if(v.qu==="Charge (%)"){const k=geK(v)*v.U*v.I*v.cb/1000,p=k/v.S/v.cp*100,a=k/v.cb/v.S*100;return [[`Charge du groupe : |${ccR(p,0)} %|`,"g"],[`Soit ${ccR(k,1)} kW sur ${ccR(v.S*v.cp,1)} kW`,""]].concat(p>100.5||a>100.5?[["Le groupe est en surcharge.","w"]]:[])}
      const P=v.S*v.cp,A=p=>P*p*1000/geK(v)/v.U/v.cb,L=[[`À 100 % : |${geA(A(1))} A|`,"g"],[`Soit ${ccR(P,1)} kW`,""]].concat([.75,.5,.25].map(p=>[`${p*100} % : ${ccR(P*p,1)} kW, ${geA(A(p))} A`,""]));
      if(v.cb<v.cp)L.push(["Avec ce banc, le courant à 100 % dépasse celui de l’alternateur : ne pas monter jusque-là.","w"]);return L},
    aide:geAU+" Banc résistif : cos φ = 1.",fo:"kW du palier = kVA × cos φ de la plaque × palier. A = kW × 1000 ÷ (1,732 × U × cos φ du banc), sans le 1,732 en monophasé."},
  {k:"hz",do:"Fréquence et vitesse",d:"Hz ↔ tr/min",n:"Fréquence ↔ vitesse du moteur",mo:"hertz hz tr/min régime pôles 1500 1800 50 60",eq:V=>V.po==="À trouver"?[]:[["n","hz"]],f:[["po","Pôles de l’alternateur",{opt:["4","2","6","À trouver"]}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500",n:0}],["hz","Fréquence",{un:"Hz",ex:"50",n:2}]],
    r:v=>{if(v.po==="À trouver"){if(geVide(v,"n","hz"))return v.n!=null||v.hz!=null?[["Remplis la vitesse et la fréquence pour trouver le nombre de pôles.",""]]:[];const b=geBad(v,"n","hz");if(b)return b;
        const x=v.hz*120/v.n,p=Math.max(2,Math.round(x/2)*2);return Math.abs(x-p)/p>.05?[["Ces deux mesures ne donnent pas un nombre de pôles possible : refais-les au même moment.","w"]]:[[`|${p}| pôles`,"g"],[`Avec ce nombre de pôles, il faut ${ccR(6000/p,0)} tr/min à 50 Hz.`,""]]}
      if(v.n==null&&v.hz==null)return [];const a=v.n!=null,x=a?v.n*v.po/120:v.hz*120/v.po,L=[[a?`|${ccR(x,2)} Hz|`:`|${ccR(x,0)} tr/min|`,"g"]];L.v=a?{hz:x}:{n:x};return L},
    aide:"4 pôles : 1500 tr/min à 50 Hz, 1800 tr/min à 60 Hz. C’est le cas de la plupart des groupes. Pôles inconnus : choisis « À trouver », puis remplis la vitesse et la fréquence.",fo:"Hz = tr/min × nombre de pôles ÷ 120. Exemple : 1500 × 4 ÷ 120 = 50 Hz."},
  {k:"ohm",do:"Loi d’Ohm",d:"Deux valeurs → les deux autres",n:"Loi d’Ohm (U, I, R, P)",mo:"résistance préchauffage réchauffeur bobine relais continu 12 24 v watt",eq:[["oU","oI","oR"],["oU","oI","oP"],["oI","oR","oP"],["oU","oR","oP"]],f:[["oU","Tension (U)",{un:"V",ex:"230",n:2}],["oI","Courant (I)",{un:"A",n:x=>geA(x)}],["oR","Résistance (R)",{un:"Ω",n:2}],["oP","Puissance (P)",{un:"W",ex:"1000"}]],
    r:v=>{const K=["oU","oI","oR","oP"].filter(k=>v[k]!=null);if(K.length!==2)return [];
      const b=geBad(v,...K);if(b)return b;let {oU:U,oI:I,oR:R,oP:P}=v;
      if(U==null)U=I==null?Math.sqrt(P*R):R==null?P/I:R*I;
      if(I==null)I=R==null?P/U:U/R;
      const T={oU:`${ccR(U,2)} V`,oI:`${geA(I)} A`,oR:`${ccR(U/I,2)} Ω`,oP:`${ccR(U*I,1)} W`};
      const L=Object.keys(T).filter(k=>!K.includes(k)).map(k=>[`|${T[k]}|`,"g"]);L.v={oU:U,oI:I,oR:U/I,oP:U*I};return L},
    aide:"Remplis deux cases, les deux autres se calculent. Pour du continu (12 ou 24 V) ou une résistance (préchauffage) en monophasé.",fo:"U = R × I et P = U × I. Exemple, résistance de préchauffage 1000 W en 230 V : 1000 ÷ 230 = 4,35 A, et 230 ÷ 4,35 = 52,9 Ω."}];
