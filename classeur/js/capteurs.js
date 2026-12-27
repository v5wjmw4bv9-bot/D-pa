/* ---------- CAPTEURS : la liste des calculs du dossier « Mesures » (l'écran est dans calculs.js) ----------
   Valeurs propres à une marque (CTN, pression, jauge) : toujours tapées d'après la notice, jamais proposées ici.
   Un calcul = { k (clé), n (nom), ti (titre proposé pour sa procédure), mo (autres mots pour la recherche), d (ce qu'il donne), f:[champs], r (mesures → lignes [texte, genre]), fo (formule affichée) }
   champ = [clé, nom, réglages] : un = unité affichée à côté de la case ("u" = celle choisie dans le champ u), fac = facultatif, neg = valeur négative possible, opt = liste de choix, ex = exemple grisé
   genre d'une ligne : "g" = résultat en grand (|…| = la partie écrite en très grand), "w" = alerte, "" = texte simple */
const ccR=(x,n)=>fr(+x.toFixed(n)||0);
const ccSg=(x,n)=>(+x.toFixed(n)>0?"+":"")+ccR(x,n);
/* courant : 3 chiffres après la virgule sous 1 A (secondaire d'un TI), 2 sinon */
const ccA=x=>ccR(x,Math.abs(x)<1?3:2);
const CCPT=[-50,600];/* plage acceptée pour une PT100, plus large que pour un bobinage (échappement…) */
/* calibres standard de TI (primaire, en A) ; à 6 % près = « calibre standard proche » (pas répété s’il est égal au résultat) */
const CCTI=[50,60,75,80,100,120,125,150,160,200,250,300,400,500,600,750,800,1000,1200,1250,1500,1600,2000,2500,3000,4000,5000];
/* étiquette du TI pas accessible (demandé par Gio 27/12) : calibre retrouvé avec le courant de l'automate et celui du secondaire */
const ccCal=v=>{if(v.a==null||v.m==null)return v.a!=null||v.m!=null?[["Sans le primaire du TI, remplis les deux courants pour retrouver son calibre.",""]]:[];
  if(!v.a||!v.m)return [["Il faut du courant : fais la mesure avec le groupe en charge.","w"]];
  const x=v.a/v.m*v.s,P=CCTI.filter(c=>Math.abs(x-c)/c<=.06),L=[[`Calibre retrouvé : |${ccR(x,0)}/${v.s}|`,"g"]];
  if(P.length!==1||P[0]!==Math.round(x))L.push([P.length?`Calibre standard proche : ${P.map(c=>ccR(c,0)+"/"+v.s).join(" ou ")}`:"Aucun calibre standard proche : vérifie les deux mesures (même phase, même moment).",P.length?"":"w"]);
  L.push(["C’est le calibre réglé dans l’automate, pas forcément celui du TI monté. Pour vérifier : pince sur le câble de puissance de la même phase, tu dois trouver le courant de l’automate.",""]);
  if(v.m<v.s*.1)L.push(["Courant faible : résultat peu précis. Refais la mesure avec plus de charge.","w"]);
  if(v.m>v.s*1.2)L.push([`Plus de ${v.s} A au secondaire : vérifie la mesure, ou choisis l’autre secondaire (5 ou 1).`,"w"]);
  return L};
/* sonde platine : PT100 (K = 1) ou PT1000 (K = 10, même courbe) */
const ccPt=K=>v=>{const L=[],fil=v.fil||0,ok=v.vt!=null&&v.vt>=CCPT[0]&&v.vt<=CCPT[1];let t=null;
  if(v.om!=null){const o=v.om-fil;t=ptTemp(o/K,...CCPT);
    if(t!=null)L.push([`|${ccR(t,1)} °C|`,"g"]);
    else L.push([o<100*K?`Valeur trop basse : sonde ou fils en court-circuit, ou ce n’est pas une PT${100*K}${K>1?" (une PT100 donne 100 Ω à 0 °C)":""}.`:`Valeur trop haute : sonde coupée, mauvais contact, ou autre type de sonde${K>1?"":" (une PT1000 donne 1 000 Ω à 0 °C)"}.`,"w"])}
  if(ok)L.push([`À ${ccR(v.vt,1)} °C, tu dois lire ${ccR(ptOhm(v.vt)*K+fil,1)} Ω.`,""]);
  else if(v.vt!=null)L.push([`Température hors de la plage du calcul (${CCPT[0]} à ${CCPT[1]} °C).`,"w"]);
  if(ok&&t!=null)L.push([`Écart avec le thermomètre : ${ccSg(t-v.vt,1)} °C`,""]);
  return L};
/* thermocouple K : mV à t °C (soudure froide à 0 °C), table NIST ITS-90 / IEC 60584 ; coefficients du degré 0 au plus grand */
const TCKN=[0,.39450128025e-1,.23622373598e-4,-.32858906784e-6,-.49904828777e-8,-.67509059173e-10,-.57410327428e-12,-.31088872894e-14,-.10451609365e-16,-.19889266878e-19,-.16322697486e-22];
const TCKP=[-.17600413686e-1,.38921204975e-1,.1855877032e-4,-.99457592874e-7,.31840945719e-9,-.56072844889e-12,.56075059059e-15,-.3202072e-18,.97151147152e-22,-.12104721275e-25];
const TCK=[-50,1200];
const tcMv=t=>(t<0?TCKN:TCKP).reduceRight((s,c)=>s*t+c,0)+(t<0?0:.1185976*Math.exp(-.1183432e-3*(t-126.9686)**2));
const tcTemp=x=>{let[a,b]=TCK;if(x<tcMv(a)||x>tcMv(b))return null;while(b-a>.01){const m=(a+b)/2;if(tcMv(m)<x)a=m;else b=m}return (a+b)/2};
/* capteur « en ligne droite » : le signal va de a (valeur v.lo) à b (valeur v.hi) ; un = unité du signal, def = défaut vu sur la mesure (texte ou rien), ech = phrase si l'échelle manque */
const ccLin=(v,a,b,un,def,ech)=>{const L=[],u=" "+v.u,m=v.m,bas=Math.min(a,b),haut=Math.max(a,b);let x=null;
  const bon=v.lo!=null&&v.hi!=null&&v.lo!==v.hi&&a!=null&&b!=null&&a!==b,et=bon?v.hi-v.lo:0,n=Math.abs(et)<100?2:1,df=m!=null&&def(m);
  if(df)L.push([df,"w"]);
  else if(m!=null&&bon)L.push([`|${ccR(x=v.lo+(m-a)/(b-a)*et,n)}${u}|`,"g"]);
  if(x!=null&&(m<bas||m>haut))L.push([`Un peu ${m<bas?"en dessous de "+ccR(bas,2):"au-dessus de "+ccR(haut,2)} ${un} : la mesure sort de l’échelle du capteur.`,"w"]);
  if(!bon&&(m!=null||v.vv!=null))L.push([ech,"w"]);
  if(bon&&v.vv!=null){const e=a+(v.vv-v.lo)/et*(b-a);
    if(+e.toFixed(2)<+bas.toFixed(2)||+e.toFixed(2)>+haut.toFixed(2))L.push([`${ccR(v.vv,n)}${u} est en dehors de l’échelle du capteur.`,"w"]);
    else L.push([`Pour ${ccR(v.vv,n)}${u}, tu dois mesurer ${ccR(e,2)} ${un}.`,""]);
    if(x!=null)L.push([`Écart avec la valeur vraie : ${ccSg(x-v.vv,n)}${u}`,""])}
  return L};
const ccEch=v=>v.lo!=null&&v.lo===v.hi?"Les deux valeurs de l’échelle doivent être différentes.":"Remplis l’échelle du capteur (écrite sur son étiquette ou sa notice).";
/* capteur résistif (pression, jauge) : r0 et r1 = résistances aux deux bouts, tapées d'après la notice ; elles changent d'une marque à l'autre, donc jamais proposées */
const ccOhm=v=>{const a=v.r0,b=v.r1,ok=a!=null&&b!=null,bas=Math.min(a,b),haut=Math.max(a,b);
  return ccLin(v,a,b,"Ω",m=>!ok||a===b?"":m<bas*.5?"Résistance trop basse : court-circuit, ou ce n’est pas le bon capteur.":m>haut+(haut-bas)*.15?"Résistance trop haute : fil coupé, mauvais contact, ou ce n’est pas le bon capteur.":"",
    ok&&a===b?"Les deux résistances doivent être différentes.":"Remplis les valeurs du capteur (écrites dans sa notice).")};
/* sonde CTN : loi bêta passant par deux points de la notice */
const ccCtn=v=>{const L=[],K=273.15,{t1,r1,t2,r2,m}=v;if([t1,r1,t2,r2].some(x=>x==null))return m!=null||v.vt!=null?[["Remplis deux points de la notice : une température et sa résistance, deux fois.","w"]]:[];
  if(!r1||!r2||t1<=-K||t2<=-K||(t1-t2)*(r1-r2)>=0)return [["Vérifie les deux points : sur une CTN, la résistance baisse quand la température monte.","w"]];
  const B=Math.log(r1/r2)/(1/(t1+K)-1/(t2+K)),o=x=>ccR(x,x<100?1:0),hors=t=>t<Math.min(t1,t2)-.05||t>Math.max(t1,t2)+.05;let t=null;
  if(m!=null){const y=m?1/(t1+K)+Math.log(m/r1)/B:Infinity;t=1/y-K;
    if(!m||y<=0||t>200)L.push(["Résistance trop basse : sonde ou fils en court-circuit, ou ce n’est pas la bonne sonde.","w"]),t=null;
    else if(t<-50)L.push(["Résistance trop haute : sonde coupée, mauvais contact, ou ce n’est pas la bonne sonde.","w"]),t=null;
    else L.push([`|${ccR(t,1)} °C|`,"g"])}
  if(v.vt!=null&&v.vt>-K)L.push([`À ${ccR(v.vt,1)} °C, tu dois lire environ ${o(r1*Math.exp(B*(1/(v.vt+K)-1/(t1+K))))} Ω.`,""]);
  if(t!=null&&v.vt!=null)L.push([`Écart avec le thermomètre : ${ccSg(t-v.vt,1)} °C`,""]);
  if((t!=null&&hors(t))||(v.vt!=null&&hors(v.vt)))L.push(["En dehors de tes deux points, le résultat est moins sûr : prends deux points qui encadrent la mesure.",""]);
  return L};
/* signaux des capteurs en tension : [mini, maxi, défaut en dessous de, défaut au-dessus de] en V */
const CCVS={"0-10 V":[0,10,null,11],"0-5 V":[0,5,null,5.5],"1-5 V":[1,5,.5,5.5],"0,5-4,5 V":[.5,4.5,.25,4.75]};
const CCUN=["bar","mbar","kPa","°C","%","mm"];
const CALC=[
  {k:"pt100",n:"Sonde PT100",ti:"Contrôler une sonde PT100",mo:"température thermomètre résistance ohm ohmmètre bobinage",d:"Ω → °C",
    f:[["om","Valeur lue sur la sonde",{un:"Ω",ex:"107,8"}],["fil","Résistance des fils",{un:"Ω",fac:1,ex:"0,4"}],["vt","Température au thermomètre",{un:"°C",fac:1,neg:1}]],r:ccPt(1),
    aide:"Sonde débranchée, à l’ohmmètre. Pour les fils : touche les deux pointes ensemble et note la valeur.",
    fo:"Ω = 100 × (1 + 0,0039083 × T − 0,0000005775 × T²), norme IEC 60751 (sous 0 °C, la norme ajoute un petit terme). De tête, jusqu’à 100 °C : (Ω − 100) ÷ 0,385."},
  {k:"pt1000",n:"Sonde PT1000",ti:"Contrôler une sonde PT1000",mo:"température thermomètre résistance ohm ohmmètre",d:"Ω → °C",
    f:[["om","Valeur lue sur la sonde",{un:"Ω",ex:"1078"}],["fil","Résistance des fils",{un:"Ω",fac:1,ex:"0,4"}],["vt","Température au thermomètre",{un:"°C",fac:1,neg:1}]],r:ccPt(10),
    aide:"Sonde débranchée, à l’ohmmètre. Pour les fils : touche les deux pointes ensemble et note la valeur.",
    fo:"Comme une PT100, avec 10 fois plus d’ohms : Ω = 1000 × (1 + 0,0039083 × T − 0,0000005775 × T²), norme IEC 60751. De tête, jusqu’à 100 °C : (Ω − 1000) ÷ 3,85."},
  {k:"tc",n:"Thermocouple K",ti:"Contrôler un thermocouple K",mo:"température échappement gaz millivolt mv sonde",d:"mV → °C (échappement)",
    f:[["m","Tension mesurée",{un:"mV",neg:1,ex:"15,6"}],["ta","Température aux bornes, là où tu mesures",{un:"°C",neg:1,ex:"20"}],["vt","Température au thermomètre",{un:"°C",fac:1,neg:1}]],
    r:v=>{const L=[],dans=t=>t>=TCK[0]&&t<=TCK[1];if(v.ta==null)return v.m!=null||v.vt!=null?[["Remplis la température aux bornes : le thermocouple mesure la différence avec elle.","w"]]:[];
      if(!dans(v.ta)||(v.vt!=null&&!dans(v.vt)))return [[`Température hors de la plage du calcul (${TCK[0]} à ${ccR(TCK[1],0)} °C).`,"w"]];
      const t=v.m!=null?tcTemp(v.m+tcMv(v.ta)):null;
      if(t!=null)L.push([`|${ccR(t,0)} °C|`,"g"]);
      else if(v.m!=null)L.push([v.m<0?"Tension négative trop forte : fils inversés, ou ce n’est pas un thermocouple K.":"Tension trop haute : ce n’est pas un thermocouple K, ou la mesure n’est pas en mV.","w"]);
      if(v.vt!=null)L.push([`À ${ccR(v.vt,0)} °C, tu dois mesurer ${ccR(tcMv(v.vt)-tcMv(v.ta),2)} mV.`,""]);
      if(t!=null&&v.vt!=null)L.push([`Écart avec le thermomètre : ${ccSg(t-v.vt,0)} °C`,""]);
      if(t!=null&&v.m<-.05)L.push(["Tension négative : la sonde est plus froide que les bornes, ou les fils sont inversés.",""]);
      return L},
    aide:"Sonde débranchée, multimètre sur mV continu. Environ 0 mV moteur froid, c’est normal. Sonde coupée : à l’ohmmètre, le circuit est ouvert.",
    fo:"mV de la sonde = mV mesurés + mV de la température aux bornes, puis table officielle du type K (IEC 60584). De tête : environ 0,041 mV par °C d’écart avec les bornes."},
  {k:"ctn",n:"Sonde de température CTN",ti:"Contrôler une sonde de température CTN",mo:"ntc thermistance résistance ohm eau huile moteur liquide refroidissement",d:"Ω → °C (eau, huile moteur…)",
    f:[["t1","Point 1 de la notice : température",{un:"°C",neg:1}],["r1","Point 1 : résistance",{un:"Ω"}],["t2","Point 2 de la notice : température",{un:"°C",neg:1}],["r2","Point 2 : résistance",{un:"Ω"}],["m","Valeur lue sur la sonde",{un:"Ω"}],["vt","Température au thermomètre",{un:"°C",fac:1,neg:1}]],r:ccCtn,
    aide:"Sonde débranchée, à l’ohmmètre. Chaque marque a ses valeurs : prends deux points dans la notice de la sonde, un plus froid et un plus chaud que ta mesure. 1 kΩ = 1000 Ω.",
    fo:"1 ÷ T = 1 ÷ T1 + ln(Ω ÷ Ω1) ÷ B, avec les températures en kelvins (°C + 273,15) et B calculé avec tes deux points. Résultat approché entre les deux points."},
  {k:"ti",n:"Transformateur de courant (TI)",ti:"Contrôler un transformateur de courant (TI)",mo:"tc intensité ampère pince primaire secondaire automate calibre rapport étiquette",d:"Courant du groupe ↔ courant au secondaire",
    f:[["p","Primaire du TI",{un:"A",fac:1,ex:"160"}],["s","Secondaire du TI",{un:"A",opt:["5","1"]}],["a","Courant affiché par l’automate",{un:"A",ex:"48"}],["m","Courant mesuré au secondaire",{un:"A",ex:"1,5"}]],
    r:v=>{const L=[];if(v.p==null)return ccCal(v);if(!v.p)return [["Le primaire du TI ne peut pas être 0 : laisse la case vide si tu ne le connais pas.","w"]];
      const k=v.p/v.s,A=v.m!=null?v.m*k:null;
      if(v.a!=null)L.push([`Au secondaire, tu dois trouver |${ccA(v.a/k)} A|`,"g"]);
      if(A!=null)L.push([`${ccA(v.m)} A au secondaire = |${ccA(A)} A| dans le câble`,v.a!=null?"":"g"]);
      if(A!=null&&v.a)L.push([`Écart entre la mesure et l’automate : ${ccSg((A-v.a)/v.a*100,1)} %`,""]);
      if(v.a>v.p||A>v.p)L.push([`C’est plus que le calibre du TI (${ccA(v.p)} A) : vérifie l’étiquette et la mesure.`,"w"]);
      return L},
    aide:"Primaire connu : remplis un seul courant, ou les deux pour les comparer. Étiquette pas accessible : laisse le primaire vide et remplis les deux courants.",
    fo:"Courant au secondaire = courant du groupe × secondaire ÷ primaire. Exemple : 48 × 5 ÷ 160 = 1,5 A. Sans l’étiquette : primaire = courant de l’automate ÷ courant au secondaire × secondaire du TI. Exemple : 48 ÷ 1,5 × 5 = 160, donc un TI 160/5."},
  {k:"tp",n:"Transformateur de tension (TP)",ti:"Contrôler un transformateur de tension (TP)",mo:"tt haute tension hta volt primaire secondaire rapport étiquette",d:"Tension du groupe ↔ tension au secondaire",
    f:[["p","Primaire du TP",{un:"V",ex:"20000"}],["s","Secondaire du TP",{un:"V",def:"100"}],["a","Tension affichée par l’automate",{un:"V",ex:"20000"}],["m","Tension mesurée au secondaire",{un:"V",ex:"100"}]],
    r:v=>{const L=[];if(v.a==null&&v.m==null)return L;if(!v.p||!v.s)return [["Remplis le primaire et le secondaire du TP (écrits sur son étiquette).","w"]];
      const k=v.p/v.s,A=v.m!=null?v.m*k:null;
      if(v.a!=null)L.push([`Au secondaire, tu dois trouver |${ccR(v.a/k,1)} V|`,"g"]);
      if(A!=null)L.push([`${ccR(v.m,1)} V au secondaire = |${ccR(A,0)} V| au primaire`,v.a!=null?"":"g"]);
      if(A!=null&&v.a)L.push([`Écart entre la mesure et l’automate : ${ccSg((A-v.a)/v.a*100,1)} %`,""]);
      if(v.a>v.p*1.2||A>v.p*1.2)L.push([`C’est beaucoup plus que le primaire du TP (${ccR(v.p,0)} V) : vérifie l’étiquette et la mesure.`,"w"]);
      return L},
    aide:"Compare la même chose des deux côtés : entre deux phases, ou entre phase et neutre. Si l’étiquette écrit « /√3 » des deux côtés, ne le compte pas.",
    fo:"Tension au secondaire = tension du groupe × secondaire ÷ primaire. Exemple : 20 000 × 100 ÷ 20 000 = 100 V."},
  {k:"ma",n:"Capteur 4-20 mA",ti:"Contrôler un capteur 4-20 mA",mo:"420 4/20 20 boucle courant milliampère bar pression huile",d:"mA → pression, température, niveau…",
    f:[["lo","Valeur à 4 mA",{un:"u",neg:1,def:"0"}],["hi","Valeur à 20 mA",{un:"u",neg:1,ex:"10"}],["u","Unité",{opt:CCUN}],["m","Courant mesuré",{un:"mA",ex:"12"}],["vv","Valeur vraie (manomètre, thermomètre…)",{un:"u",fac:1,neg:1}]],
    r:v=>ccLin(v,4,20,"mA",m=>m<=3.6?"Courant trop bas : fil coupé, capteur mal alimenté ou en défaut.":m>=21?"Courant trop haut : court-circuit ou capteur en défaut.":"",ccEch(v)),
    aide:"Appareil en série dans la boucle, sur mA.",
    fo:"Valeur = valeur à 4 mA + (mA − 4) ÷ 16 × (valeur à 20 mA − valeur à 4 mA). Exemple 0-10 bar : 12 mA = 5 bar."},
  {k:"volt",n:"Capteur en tension (V)",ti:"Contrôler un capteur en tension",mo:"volt 5 pression température niveau actif 3 fils",d:"0-10 V, 0,5-4,5 V… → pression, température, niveau…",
    f:[["sg","Signal du capteur",{opt:Object.keys(CCVS)}],["lo","Valeur au plus petit signal",{un:"u",neg:1,def:"0"}],["hi","Valeur au plus grand signal",{un:"u",neg:1,ex:"10"}],["u","Unité",{opt:CCUN}],["m","Tension mesurée",{un:"V",ex:"5"}],["vv","Valeur vraie (manomètre, thermomètre…)",{un:"u",fac:1,neg:1}]],
    r:v=>{const [a,b,mi,ma]=CCVS[v.sg],L=ccLin(v,a,b,"V",m=>mi!=null&&m<mi?"Tension trop basse : fil coupé, capteur pas alimenté ou en court-circuit.":m>ma?"Tension trop haute : masse coupée, court-circuit avec l’alimentation, ou mauvais type de signal.":"",ccEch(v));
      if(v.m===0&&mi==null)L.push(["0 V, c’est peut-être aussi un fil coupé ou un capteur pas alimenté : contrôle son alimentation.","w"]);
      return L},
    aide:"Capteur branché et alimenté, multimètre sur V continu entre le signal et la masse du capteur. En 0,5-4,5 V, contrôle aussi l’alimentation : elle doit être de 5 V.",
    fo:"Valeur = valeur mini + (V − V mini) ÷ (V maxi − V mini) × (valeur maxi − valeur mini). Exemple 0,5-4,5 V et 0-10 bar : 2,5 V = 5 bar."},
  {k:"prr",n:"Capteur de pression résistif",ti:"Contrôler un capteur de pression résistif",mo:"huile ohm résistance bar manomètre sonde moteur",d:"Ω → bar (huile moteur…)",
    f:[["r0","Résistance à 0 bar",{un:"Ω"}],["r1","Résistance à la pression maxi",{un:"Ω"}],["hi","Pression maxi du capteur",{un:"bar"}],["m","Valeur lue sur le capteur",{un:"Ω"}],["vv","Pression au manomètre",{un:"bar",fac:1}]],
    r:v=>ccOhm({...v,lo:0,u:"bar"}),
    aide:"Capteur débranché, à l’ohmmètre. Chaque marque a ses valeurs : prends-les dans la notice du capteur.",
    fo:"Pression = (Ω lus − Ω à 0 bar) ÷ (Ω à la pression maxi − Ω à 0 bar) × pression maxi. Résultat approché : entre les deux bouts, certains capteurs ne vont pas tout droit."},
  {k:"jauge",n:"Jauge de niveau (gasoil)",ti:"Contrôler une jauge de niveau",mo:"carburant fuel fioul réservoir cuve flotteur ohm résistance",d:"Ω → % du réservoir",
    f:[["r0","Résistance réservoir vide",{un:"Ω"}],["r1","Résistance réservoir plein",{un:"Ω"}],["m","Valeur lue sur la jauge",{un:"Ω"}],["vv","Niveau vrai",{un:"%",fac:1}]],
    r:v=>ccOhm({...v,lo:0,hi:100,u:"%"}),
    aide:"Jauge débranchée, à l’ohmmètre. Valeurs vide et plein : dans la notice, ou jauge sortie du réservoir, flotteur en bas puis en haut.",
    fo:"Niveau = (Ω lus − Ω vide) ÷ (Ω plein − Ω vide) × 100. C’est la hauteur du flotteur : dans une cuve ronde, ce n’est pas tout à fait le pourcentage de litres."},
  {k:"cont",n:"Contact (pression, température, niveau)",ti:"Contrôler un capteur à contact",mo:"pressostat manocontact thermostat thermocontact flotteur tout ou rien tor no nf nc sonnette continuité",d:"Contact ouvert ou fermé : bon ou pas bon",
    f:[["ty","Type de contact",{opt:["NO","NF"]}],["et","État du capteur",{opt:["Au repos","Actionné"]}],["m","Contact mesuré",{opt:["À choisir","Fermé (bip)","Ouvert"]}]],
    r:v=>{const at=(v.ty==="NF")===(v.et==="Au repos")?"Fermé":"Ouvert",L=[];
      if(v.m==="À choisir")return [[`Tu dois trouver |${at}|`,"g"]];
      if(v.m.startsWith(at))L.push(["|Bon|","g"],[`${at} : c’est normal pour un ${v.ty} ${v.et.toLowerCase()}.`,""]);
      else L.push([`Pas bon : un ${v.ty} ${v.et.toLowerCase()} doit être ${at.toLowerCase()}. Vérifie d’abord le type et l’état du capteur.`,"w"]);
      return L},
    aide:"Capteur débranché, multimètre sur le bip. Au repos = sans pression, froid ou flotteur en bas. Fais toujours les deux états : un contact collé est bon dans un état et pas dans l’autre.",
    fo:"NO = normalement ouvert : ouvert au repos, fermé quand il est actionné. NF (ou NC) = normalement fermé : le contraire."},
  {k:"vit",n:"Capteur de vitesse",ti:"Contrôler un capteur de vitesse",mo:"pick-up pickup magnétique volant moteur dents couronne hertz fréquence tr/min régime",d:"Hz ↔ tr/min (volant moteur)",
    f:[["z","Nombre de dents du volant",{un:"dents",fac:1}],["n","Vitesse du moteur",{un:"tr/min",ex:"1500"}],["m","Fréquence mesurée au capteur",{un:"Hz"}]],
    r:v=>{const L=[],{z,n,m}=v;
      if(z===0||(z!=null&&z%1))return [["Le nombre de dents doit être un nombre entier.","w"]];
      if(m===0)return [["Aucun signal. Si le moteur tourne : capteur trop loin du volant, sale, ou coupé.","w"]];
      if(z==null){if(!n||!m)return n!=null||m!=null?[["Sans le nombre de dents, remplis la vitesse et la fréquence pour le retrouver.",""]]:[];
        const x=m*60/n;return [[`Nombre de dents : |${ccR(x,0)}|`,"g"],["Fais la mesure à vitesse bien stable, puis compare avec le réglage de l’automate.",""]].concat(Math.abs(x-Math.round(x))>.2?[[`Le calcul donne ${ccR(x,1)} : pas un nombre rond, refais les deux mesures en même temps.`,"w"]]:[])}
      const N=m!=null?m*60/z:null;
      if(n!=null)L.push([`À ${ccR(n,0)} tr/min, tu dois trouver |${ccR(n*z/60,0)} Hz|`,"g"]);
      if(N!=null)L.push([`${ccR(m,0)} Hz au capteur = |${ccR(N,0)} tr/min|`,n!=null?"":"g"]);
      if(N!=null&&n)L.push([`Écart : ${ccSg((N-n)/n*100,1)} %`,""]);
      return L},
    aide:"Moteur en marche, multimètre sur Hz aux bornes du capteur. Nombre de dents inconnu : laisse la case vide et remplis les deux autres.",
    fo:"Hz = tr/min × nombre de dents ÷ 60. Exemple : 1500 × 120 ÷ 60 = 3000 Hz."}];
