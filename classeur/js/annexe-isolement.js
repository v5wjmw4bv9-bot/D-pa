/* Contrôle d'isolement, feuille 2 : page 2 « Annexe technique » en option (case dans Signatures).
   Un texte entre ** ** est en gras. Bloc 5 : seulement celui du constructeur choisi ; aucun pour « Standard » ou sans choix. */
const ANXB=[
["Référentiels normatifs appliqués",[
"**IEEE 43 & IEC 60034-27-4 :** Mesure de la résistance d'isolement et de l'indice de polarisation (IP) des machines électriques tournantes.",
"**NF ISO 8528-3 & IEC 60034-1 :** Caractéristiques assignées, classes d'isolation thermique (classes F / H) et exigences applicables aux alternateurs de groupes électrogènes.",
"**Série NF C 15-100 / IEC 60364-6 :** Vérification des installations électriques basse tension (isolement des câbles et départs de puissance ≥ 1 MΩ)."]],
["Protocole et sécurité des essais",[
"**Consignation et protection électronique :** Déconnexion systématique du régulateur de tension (AVR), des sondes de température (PT100/PTC) et des condensateurs avant injection de tension continue.",
"**Méthode de mesure stator :** Neutre ouvert lorsque accessible (chaque phase testée par rapport à la carcasse avec les deux autres phases reliées à la masse, contrôlant simultanément l'isolement terre et entre bobinages). Si neutre couplé en interne, mesure globale U+V+W / Masse.",
"**Décharge capacitive** systématique des enroulements à la masse après chaque mesure, pendant au moins 4 fois la durée de l'essai."]],
["Influence de la température et de l'hygrométrie",[
"**Correction de température (Base 40 °C) :** La résistance d'isolement baisse quand la température monte (environ divisée par 2 tous les 10 °C). Le résultat est calculé avec la valeur ramenée à 40 °C selon l'IEEE 43 ; au-dessus de 40 °C, le coefficient le plus sévère est retenu.",
"**Point de rosée :** La température des bobinages doit rester au-dessus du point de rosée ambiant, avec une marge pratique d'au moins 3 °C, pour écarter tout risque de condensation."]],
["Interprétation de l'Indice de Polarisation (IP = R10min / R1min)",[
"**IP < 1,0 (Non conforme) :** Dégradation de l'isolement ou forte humidité. Consignation et étuvage obligatoires.",
"**1,0 ≤ IP < 2,0 (À surveiller) :** Bobinage encrassé ou humide. Nettoyage, contrôle du réchauffage ou séchage préconisé.",
"**IP ≥ 2,0 (Conforme) :** Isolant sec et sain (non significatif si R1min > 5 000 MΩ à 40 °C)."]]];
/* chiffres repris des notices : Leroy-Somer LSA 49.3 (6183) et réf. 5382 fr (5 MΩ partout), Stamford HC (A040J849), Mecc Alte ECP (9.5.10.2 : 5 MΩ ; le 1 MΩ d'autres chapitres est plus ancien), Marelli MJB 160 */
const ANXC={
ls:["Spécificités constructeur — Leroy-Somer (Séries LSA)","Selon les notices Leroy-Somer (IEEE 43 / IEC 60034), le stator principal (500 V DC) exige ≥ 10 MΩ à froid avant mise en service et ≥ 5 MΩ (ramené à 40 °C) en exploitation. Le rotor principal et l'excitatrice exigent aussi ≥ 5 MΩ à 40 °C. En dessous de 5 MΩ, l'alternateur est non conforme : ne pas le remettre en service, nettoyer, sécher à chaud, puis refaire la mesure. Les enroulements auxiliaires AREP se testent sous 250 V DC (≥ 5 MΩ) et la PMG sous 100 V DC (≥ 5 MΩ)."],
stam:["Spécificités constructeur — Stamford / Cummins (Séries S, HC, UC)","Selon les manuels Stamford (IEEE 43 / BS EN 60034), le stator principal (500 V DC) exige ≥ 10 MΩ sur machine neuve avant mise en service et ≥ 5 MΩ en exploitation. Le rotor principal et l'excitatrice exigent ≥ 10 MΩ sur machine neuve et ≥ 5 MΩ en exploitation ; la PMG ≥ 5 MΩ neuve et ≥ 3 MΩ en exploitation. En dessous de ces valeurs, un séchage des bobinages est requis avant remise sous tension. Série P80 : suivre sa notice propre."],
mecc:["Spécificités constructeur — Mecc Alte (Séries NPE, ECP, ECO)","Selon les notices Mecc Alte (IEC 60034-1 / IEEE 43), l'ensemble des enroulements (stator principal, rotor principal et excitatrice) exige une résistance minimale de ≥ 5 MΩ sous 500 V DC. En dessous de 5 MΩ, un nettoyage et un étuvage (50-60 °C) sont obligatoires. Sur les modèles à régulation compound/condensateurs, ces composants sont isolés avant essai."],
mar:["Spécificités constructeur — Marelli Motori (Séries MJB)","Selon les manuels Marelli (IEEE 43 / IEC 60034-27-4), stator principal mesuré sous 500 V DC : en dessous de 30 MΩ à 20 °C (7,5 MΩ ramené à 40 °C), la machine ne doit pas tourner : séchage avant démarrage. Même interdiction si l'IP est inférieur à 1,5."]};
/* ligne « Sources » en bas de page ; sans constructeur choisi : les normes seulement */
const ANXN="Sources : Normes IEEE 43 / IEC 60034-27-4",ANXS={
std:"Sources : Normes IEEE 43, IEC 60034-27-4, NF ISO 8528-3 & NF C 15-100.",
ls:ANXN+" & Notices d'installation et de maintenance Leroy-Somer (Gammes LSA).",
stam:ANXN+" & Manuels d'entretien Stamford / Cummins Generator Technologies (Séries S, HC, UC).",
mecc:ANXN+" & Manuels d'instructions et d'entretien Mecc Alte (Séries NPE, ECP, ECO).",
mar:ANXN+" & Manuels de maintenance Marelli Motori (Séries MJB)."};
/* dessine l'annexe sur la page en cours : même marge, même bandeau et mêmes cadres gris que la page 1 */
function isoAnx(doc,f){
  symText(doc);const M=12,TW=186,SZ=10,LH=4.8,PAD=4,ID=isoD(f,"isoident"),SG=isoD(f,"sign"),B=[...ANXB],C=ANXC[ID.constr];if(C)B.push([C[0],[C[1]]]);
  const font=(b,z)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(z);doc.setTextColor(0,0,0)};
  const wd=(t,b,z)=>{font(b,z);let w=0,cur="";for(const c of t){if(SYMC[c])w+=(c==="Ω"?.768:.549)*z*.3528+.25;else cur+=c}return w+doc.getTextWidth(cur)};
  const tx=(t,x,y,b,z,o)=>{font(b,z);doc.text(t,x,y,o||{})};
  /* un signe ou une unité ne reste jamais seul en bout de ligne (« ≥ 5 MΩ », « 40 °C ») */
  const glue=t=>t.replace(/([≥≤<>]) /g,"$1\u0001").replace(/(\d) (?=\d|MΩ|°C|V\b|DC)/g,"$1\u0001").replace(/ ([:/])/g,"\u0001$1");
  const lines=t=>{const W=TW-2*PAD-4,L=[[]];let x=0;glue(t).split("**").forEach((p,n)=>p.split(" ").filter(Boolean).forEach(m=>{const w=m.replace(/\u0001/g," "),b=n%2===1,l=wd(w,b,SZ),s=wd(" ",false,SZ);if(x&&x+s+l>W){L.push([]);x=0}if(x)x+=s;L[L.length-1].push([w,x,b]);x+=l}));return L};
  let y=12;const HH=13,HC=[44,TW-88,44];doc.setDrawColor(60);doc.setLineWidth(.3);let x=M;HC.forEach(w=>{doc.rect(x,y,w,HH);x+=w});
  font(true,16);doc.setTextColor(37,99,235);brand(doc,M+5,y+HH/2+2);
  const cx=M+HC[0]+HC[1]/2,rx=M+HC[0]+HC[1]+HC[2]/2,mid={align:"center"};
  tx("ANNEXE TECHNIQUE —",cx,y+5.6,true,12.5,mid);tx("MÉTHODOLOGIE DE CONTRÔLE",cx,y+10.6,true,12.5,mid);
  const sn="N° de série : "+(String(ID.geserie||"").trim()||"—");let z=9;while(z>6&&wd(sn,true,z)>HC[2]-3)z-=.5;font(true,z);const S=doc.splitTextToSize(sn,HC[2]-3).slice(0,2);
  tx("Date : "+(SG.date?fval("d",SG.date):"___/___/______"),rx,y+(S.length>1?4.2:5.4),true,10,mid);S.forEach((l,n)=>tx(l,rx,y+(S.length>1?8:10.2)+n*3,true,z,mid));
  y+=HH;
  const K=B.map(([t,I])=>[t,I.map(lines)]),h=I=>I.reduce((a,L)=>a+L.length*LH,0)+(I.length-1)*1.4+5,tot=K.reduce((a,[,I])=>a+8+h(I),0),gap=Math.min(7,(281-y-tot)/K.length);
  K.forEach(([t,I],n)=>{y+=gap;doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(M,y,TW,8,"FD");tx((n+1)+". "+t,M+3,y+5.5,true,11);y+=8;const H=h(I);doc.rect(M,y,TW,H);let yy=y+5.6;
    I.forEach(L=>{if(I.length>1)tx("•",M+PAD,yy,false,SZ);L.forEach(l=>{l.forEach(([w,dx,b])=>tx(w,M+PAD+(I.length>1?4:0)+dx,yy,b,SZ));yy+=LH});yy+=1.4});y+=H});
  /* juste au-dessus de « Page 2 / 2 » (écrit à 291) */
  doc.setFont("helvetica","italic");doc.setFontSize(8);doc.setTextColor(120,120,120);doc.text(ANXS[ID.constr]||ANXN+".",105,286,mid);doc.setTextColor(0,0,0);
  return y}
