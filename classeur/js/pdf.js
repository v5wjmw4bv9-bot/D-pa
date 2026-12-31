/* ---------- PDF ---------- */
// Symbole Rehlko placé à gauche du mot REHLKO dans les en-têtes PDF
const RLOGO="data:image/png;base64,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";
function brand(doc,x,yb,al){const fs=doc.getFontSize(),h=fs*.3528*.84,w=h*160/155,g=h*.3,tw=doc.getTextWidth("REHLKO"),x0=al==="center"?x-(w+g+tw)/2:x;try{doc.addImage(RLOGO,"PNG",x0,yb-h,w,h)}catch(e){}doc.text("REHLKO",x0+w+g,yb)}
/* Nouveau PDF. Les émojis (🔧, 📷…) n'existent pas dans les polices du PDF et s'affichaient en signes bizarres (« Ø=Ý ») : ils sont retirés du texte du PDF seulement (la fiche les garde). */
const EMO=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;/* pas ® ni → : utilisés pour les flèches */
const noEmo=t=>typeof t==="string"?t.replace(EMO,""):Array.isArray(t)?t.map(noEmo):t;
function pdfNew(o){const doc=new window.jspdf.jsPDF(o),T=doc.text.bind(doc),SP=doc.splitTextToSize.bind(doc);
  doc.text=(t,...a)=>T(noEmo(t),...a);doc.splitTextToSize=(t,...a)=>SP(noEmo(String(t==null?"":t)),...a);return doc}
async function bancPdf(f){
  const doc=pdfNew({unit:"mm",format:"a4"}),M=12,TW=186,PB=286;let y=12;
  const sec=k=>f.sections.find(s=>s.form===k),D=k=>(sec(k)||{data:{}}).data||{};
  const ID=D("ident"),SG=D("sign"),OB=D("concl");
  const font=(b,sz)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz)};
  const clean=t=>String(t==null?"":t).replace(/’/g,"'");
  const segs=t=>{const out=[];let cur="";for(const ch of clean(t)){if(ch==="φ"||ch==="→"){if(cur)out.push([cur,0]);out.push([ch==="φ"?"f":"®",1]);cur=""}else cur+=ch}if(cur)out.push([cur,0]);return out};
  const SYW={"f":.521,"®":.987},sw=(s,sy,b,sz)=>{if(sy)return (SYW[s]||.6)*sz*.3528+.4;font(b,sz);return txtW(doc,s)};
  const rw=(t,b,sz)=>segs(t).reduce((w,[s,sy])=>w+sw(s,sy,b,sz),0);
  const rt=(t,x,yy,b,sz,al)=>{let xx=al==="center"?x-rw(t,b,sz)/2:al==="right"?x-rw(t,b,sz):x;doc.setTextColor(0,0,0);
    for(const [s,sy] of segs(t)){const w=sw(s,sy,b,sz);if(sy){doc.setFont("symbol","normal");doc.setFontSize(sz)}else font(b,sz);doc.text(s,xx,yy);xx+=w}};
  const need=h=>{if(y+h>PB){doc.addPage();y=12;return true}return false};
  doc.setDrawColor(60);doc.setLineWidth(.3);
  // bandeau
  const HC=[44,TW-88,44],HH=13;let x=M;HC.forEach(w=>{doc.rect(x,y,w,HH);x+=w});
  font(true,16);doc.setTextColor(37,99,235);brand(doc,M+5,y+HH/2+2);
  rt("ESSAI SUR BANC DE CHARGE",M+HC[0]+HC[1]/2,y+HH/2+2,true,14,"center");
  rt("Date : "+(SG.date?fval("d",SG.date):"___/___/______"),M+HC[0]+HC[1]+HC[2]/2,y+HH/2+1.5,true,10.5,"center");
  y+=HH+4;
  // informations
  const hh=v=>{v=String(v||"").trim();return v&&/^[0-9 ,.]+$/.test(v)?v+" h":v};
  const pw=()=>{const a=String(ID.pkva||"").trim(),b=String(ID.pnom||"").trim();return ([a&&a+" kVA",b&&b+" kW"].filter(Boolean).join(" / ")||String(ID.puissance||"").trim())};
  const L=[["Type",ID.type],["Puissance",pw()],["Numéro de série",ID.groupe],["Heures moteur - début",hh(ID.hd)],["Heures moteur - fin",hh(ID.hf)]];
  const R=[["Nom",ID.client],["Site",ID.site],["Adresse",ID.adresse]];
  /* valeurs en entier : si trop longues, elles continuent à la ligne, alignées après le libellé ; le cadre s'agrandit */
  const half=TW/2,lh=5.2,LH2=4.4,RP=String(ID.repere||"").trim();
  const lay=arr=>{let h=0;const I=arr.map(([l,v])=>{font(true,10);const lb=l+" : ",lw=doc.getTextWidth(lb);font(false,10);const V=doc.splitTextToSize(clean(v),half-8-lw);const o={lb,lw,V:V.length?V:[""],dy:h};h+=lh+(o.V.length-1)*LH2;return o});return {I,h}};
  const LL=lay(L),RR=lay(R),bh=Math.max(LL.h,RR.h)+5;
  need(8+bh);doc.setFillColor(229,231,235);doc.rect(M,y,half,8,"FD");doc.setFillColor(229,231,235);doc.rect(M+half,y,half,8,"FD");
  rt("Information du : "+RP,M+3,y+5.5,true,11);rt("Client",M+half+3,y+5.5,true,11);y+=8;
  doc.rect(M,y,half,bh);doc.rect(M+half,y,half,bh);
  [[LL,M+3],[RR,M+half+3]].forEach(([C,xx])=>C.I.forEach(o=>{const yy=y+5.5+o.dy;font(true,10);doc.setTextColor(0,0,0);doc.text(o.lb,xx,yy);
    o.V.forEach((t,j)=>rt(t,xx+o.lw,yy+j*LH2,false,10))}));
  y+=bh;
  // tableaux
  const table=(title,cols,W,rows,leftFirst)=>{
    const hdr=()=>{font(true,9);const HL=cols.map((c,i)=>doc.splitTextToSize(clean(c[1]),W[i]-3)),h=Math.max(...HL.map(a=>a.length))*3.6+2.6;let xx=M;
      HL.forEach((a,i)=>{doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(xx,y,W[i],h,"FD");a.forEach((l,n)=>rt(l,xx+W[i]/2,y+h/2+1.2-(a.length-1)*1.8+n*3.6,true,9,"center"));xx+=W[i]});y+=h};
    y+=5.5;need(20);rt(title,M,y,true,11);y+=2.2;hdr();
    for(const r of rows){const RH=6.4;if(need(RH))hdr();let xx=M;
      cols.forEach(([k],i)=>{doc.setDrawColor(60);doc.rect(xx,y,W[i],RH);const v=doc.splitTextToSize(clean(r[k]),W[i]-3)[0]||"";
        if(leftFirst&&i===0)rt(v,xx+2,y+4.4,false,9.5);else rt(v,xx+W[i]/2,y+4.4,false,9.5,"center");xx+=W[i]});y+=RH}};
  const WP=[18,20,28,24,24,25,24];WP.push(TW-WP.reduce((a,b)=>a+b,0));
  const WI=[38,25,25,25,25,24];WI.push(TW-WI.reduce((a,b)=>a+b,0));
  const PC=PALCOLS.map(c=>({hz:["hz","Fréquence\n(Hz)"],u:["u","Tension\n(V)"],i:["i","Courant\n(A)"],teau:["teau","Température\neau (°C)"],charge:["charge","Charge\n(%)"]}[c[0]]||c));
  for(const [k,cols,W,lf] of [["montee",PC,WP,0],["essai",PC,WP,0],["impact",IMPCOLS,WI,1]]){const s=sec(k);if(!s)continue;const rows=(s.rows&&s.rows.length?s.rows:[{}]).map(r=>k==="impact"?r:Object.assign({},r,{temps:String(r.temps||"").replace(/^\s*T\s*\+?\s*/i,"")}));table(s.titre,cols,W,rows,lf)}
  // observations
  const ot=clean(String(OB.obs||"").trim()).replace(/\s*\n\s*/g," ");font(true,10.5);const lb="Observations : ",lw=doc.getTextWidth(lb);font(false,10);
  const f1=ot?doc.splitTextToSize(ot,TW-6-lw)[0]:"",rest=ot.slice(f1.length).trim(),OL=rest?doc.splitTextToSize(rest,TW-6):[];
  const oh=Math.max(14,8.5+OL.length*4.8);
  y+=5;need(oh);doc.setDrawColor(60);doc.rect(M,y,TW,oh);rt(lb,M+3,y+6,true,10.5);if(f1)rt(f1,M+3+lw,y+6,false,10);OL.forEach((l,n)=>rt(l,M+3,y+10.8+n*4.8,false,10));y+=oh;
  // signatures (bloc indivisible)
  const SW=TW*.46,SH=22;y+=7;need(SH+4);
  [["sigT","Signature du technicien",SG.tpre,SG.tnom],["sigC","Signature du client",SG.cpre,SG.cnom]].forEach(([k,t,pr,nm],n)=>{const xx=n?M+TW-SW:M,who=[pr,nm].filter(Boolean).join(" ");
    rt(t+" :"+(who?" "+who:""),xx,y,true,10);doc.setDrawColor(60);doc.rect(xx,y+2.5,SW,SH);if(k==="sigC")sbox(doc,xx,y+2.5,SW,SH);if(SG[k]){const ih=SH-2,iw=Math.min(SW-2,ih*800/300);doc.addImage(SG[k],"PNG",xx+(SW-iw)/2,y+3.5,iw,ih)}});
  y+=SH+3;
  const NP=doc.internal.getNumberOfPages();
  for(let n=1;n<=NP;n++){doc.setPage(n);font(false,8);doc.setTextColor(120,120,120);doc.text("Page "+n+" / "+NP,105,291,{align:"center"})}
  doc.setTextColor(0,0,0);
  await dl(pdfName(f),doc.output("blob"));
}
/* Ω, ≥, ≤ (ex. « 10 MΩ ») : absents de la police Helvetica du PDF (s'affichaient « M© »). On les écrit avec la police Symbol, au même endroit. */
const SYMC={"Ω":"W","≥":"\u00b3","≤":"\u00a3"};
/* Largeur réelle d'un texte. jsPDF arrondit la largeur de chaque lettre au centième (0,55 au lieu de 0,556) : sur une longue ligne, l'Ω écrit ensuite montait sur le M */
const WFIX={55:.006,66:.007,58:.004,94:.004,73:.007,47:.004,35:.005},WFC={};
function txtW(doc,t){const F=doc.getFont(),k=F.fontName+F.fontStyle;let a=0;for(const c of t){const q=k+c;if(WFC[q]==null)WFC[q]=WFIX[Math.round(doc.getTextWidth(c)/doc.getFontSize()/.35278*100)]||0;a+=WFC[q]}return doc.getTextWidth(t)+a*doc.getFontSize()*.3528}
function symText(doc){const T=doc.text.bind(doc);
  doc.text=(s,x,y,o)=>{if(typeof s!=="string"||!/[Ω≥≤]/.test(s))return T(s,x,y,o);
    const F=doc.getFont(),sz=doc.getFontSize(),P=[];let cur="";for(const ch of s){if(SYMC[ch]){if(cur)P.push([cur,0]);P.push([SYMC[ch],1]);cur=""}else cur+=ch}if(cur)P.push([cur,0]);
    const W=P.map(([t,sy])=>{if(sy)return (t==="W"?.768:.549)*sz*.3528+.25;/* largeur réelle des signes Symbol */doc.setFont(F.fontName,F.fontStyle);doc.setFontSize(sz);return txtW(doc,t)}),al=o&&o.align;
    let xx=al==="center"?x-W.reduce((a,b)=>a+b,0)/2:al==="right"?x-W.reduce((a,b)=>a+b,0):x;
    P.forEach(([t,sy],n)=>{if(sy)doc.setFont("symbol","normal");else doc.setFont(F.fontName,F.fontStyle);doc.setFontSize(sz);T(t,xx,y);xx+=W[n]});doc.setFont(F.fontName,F.fontStyle);return doc};
  return doc}
/* feuille 2 : 1 seule page A4, la mise en page se resserre par paliers seulement si besoin */
/* 2e contrôle : le rapport contient toutes les feuilles, dans l'ordre (1er contrôle, puis 2e), et l'annexe une seule fois à la fin */
async function isoPdf(f){const L=f.iso===2?isoChain(f):[f];let doc=null;
  /* mêmes espaces sur toutes les feuilles (Gio 30/12) ; très remplie : on serre un peu, puis on réduit toute l'écriture, pour rester sur 1 page */
  const ES=f.iso===2?[[4,1.5],[4,1],[5,1],[5,.5],[5,0],[6,0],[7,0],[8,0],[9,0]]:[[0,0]];
  for(const g of L){let e,t;for(e of ES){t=isoDoc(g,e[0],null,L.length,e[1]);if(t.internal.getNumberOfPages()===1)break}
    if(!doc)doc=t;else{doc.addPage();isoDoc(g,e[0],doc,L.length,e[1])}if(dioOn(g)){doc.addPage();dioPage(doc,g)}}
  if(anxOn(f)){doc.addPage();isoAnx(doc,f)}
  const NP=doc.internal.getNumberOfPages();
  for(let n=1;n<=NP;n++){doc.setPage(n);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(120,120,120);doc.text("Page "+n+" / "+NP,105,291,{align:"center"})}
  doc.setTextColor(0,0,0);await dl(pdfName(f),doc.output("blob"))}
/* cadres de signature du contrôle d'isolement : bas de la feuille, ou bas de la page « Diodes » quand elle est jointe */
function isoSig(doc,f,y,SH,rt){const M=12,TW=186,SW=TW*.46,SG=isoD(f,"sign");
  [["sigT","Signature du technicien",SG.tpre,SG.tnom],["sigC","Signature du client",SG.cpre,SG.cnom]].filter(([k])=>k==="sigT"||cliSig(f,SG)).forEach(([k,t,pr,nm],n)=>{const xx=n?M+TW-SW:M,who=[pr,nm].filter(Boolean).join(" ");
    rt(t+" :"+(who?" "+who:""),xx,y,true,10);doc.setDrawColor(60);doc.rect(xx,y+2.5,SW,SH);if(k==="sigC")sbox(doc,xx,y+2.5,SW,SH);if(SG[k]){const ih=SH-2,iw=Math.min(SW-2,ih*800/300);doc.addImage(SG[k],"PNG",xx+(SW-iw)/2,y+3.5,iw,ih)}});return y+2.5+SH}
/* doc0 : document à compléter (page déjà ajoutée) ; nf : nombre de feuilles du rapport ; sp : espace en plus au-dessus de chaque titre */
function isoDoc(f,dn,doc0,nf,sp=0){
  const P=(...v)=>v[Math.min(dn,v.length-1)],ET=(...v)=>f.iso===2&&dn<6?5.2+sp:P(...v)/* même espace au-dessus de chaque titre */,CT=isoCt(f),NW=isoNew(f),CR=CT||(NW?ISOK.std:null);/* P(normal, puis valeurs de plus en plus serrées) */
  const FU=f.iso===2?P(9,9,9,9,9,9,8.5,8,7.5,7):0,F1=FU||10,F8=FU||8;/* même taille d'écriture partout sur la feuille (Gio 30/12) */
  const doc=doc0||pdfNew({unit:"mm",format:"a4"}),M=12,TW=186,PB=286,NC=nf>1||isoNum(f)>1?isoOrdN(isoNum(f)):"";let y=P(12,12,11,10,9);
  const sec=k=>f.sections.find(s=>s.form===k),D=k=>(sec(k)||{data:{}}).data||{};
  const ID=D("isoident"),MS=D("isomes"),SG=D("sign"),OB=sec("isoconcl")?D("isoconcl"):D("concl");
  const font=(b,sz)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz)};
  const clean=t=>String(t==null?"":t).replace(/[’‘]/g,"'");
  const segs=t=>{const out=[];let cur="";for(const ch of clean(t)){if(SYMC[ch]){if(cur)out.push([cur,0]);out.push([SYMC[ch],1]);cur=""}else cur+=ch}if(cur)out.push([cur,0]);return out};
  const sw=(s,sy,b,sz)=>{if(sy)return (s==="W"?.768:.549)*sz*.3528+.2;font(b,sz);return txtW(doc,s)};
  const rw=(t,b,sz)=>segs(t).reduce((w,[s,sy])=>w+sw(s,sy,b,sz),0);
  const rt=(t,x,yy,b,sz,al,col)=>{let xx=al==="center"?x-rw(t,b,sz)/2:al==="right"?x-rw(t,b,sz):x;const C=col||[0,0,0];
    for(const [s,sy] of segs(t)){const w=sw(s,sy,b,sz);if(sy){doc.setFont("symbol","normal");doc.setFontSize(sz)}else font(b,sz);doc.setTextColor(C[0],C[1],C[2]);doc.text(s,xx,yy);xx+=w}};
  const wrap=(t,w,b,sz)=>{font(b,sz);return doc.splitTextToSize(clean(t),w)};
  const need=h=>{if(y+h>PB){doc.addPage();y=12;return true}return false};
  doc.setDrawColor(60);doc.setLineWidth(.3);
  // 1. bandeau
  const HC=[44,TW-88,44],HH=13,TT="CONTRÔLE D'ISOLEMENT ALTERNATEUR";let x=M;HC.forEach(w=>{doc.rect(x,y,w,HH);x+=w});
  font(true,16);doc.setTextColor(37,99,235);brand(doc,M+5,y+HH/2+2);
  let fz=14;while(rw(TT,true,fz)>HC[1]-4&&fz>9)fz-=.5;
  rt(TT,M+HC[0]+HC[1]/2,y+(NC?5.6:HH/2+fz*.13),true,fz,"center");if(NC)rt(NC,M+HC[0]+HC[1]/2,y+10.6,true,11,"center");
  rt("Date : "+(SG.date?fval("d",SG.date):"___/___/______"),M+HC[0]+HC[1]+HC[2]/2,y+HH/2+1.5,true,10.5,"center");
  const EB=(...v)=>f.iso===2&&dn<6?3+sp:P(...v);/* même espace sous le bandeau et entre les deux rangées de cadres */
  y+=HH+EB(4,3.5,3,2.5,2);
  // 2. blocs côte à côte
  const half=TW/2,lh=P(5.2,4.9,4.6,4.4,4.2),hh=v=>{v=String(v||"").trim();return v&&/^[0-9 ,.]+$/.test(v)?v+" h":v};
  /* valeurs en entier, retour à la ligne aligné après le libellé ; le cadre s'agrandit */
  const lay=arr=>{let h=0;const I=arr.map(([l,v])=>{const lb=l+" : ",lw=rw(lb,true,F1),V=wrap(v,half-8-lw,false,F1),o={lb,lw,V:V.length?V:[""],dy:h};h+=lh+(o.V.length-1)*4.4;return o});return {I,h}};
  const TH=f.iso===2?P(8,8,7.5,7,6.5,6.2):8,box2=(tl,tr,L,R)=>{const LL=lay(L),RR=lay(R),bh=Math.max(LL.h,RR.h)+P(5,4,3,2.4,2);need(TH+bh);doc.setDrawColor(60);doc.setFillColor(229,231,235);
    if(tr==null){doc.rect(M,y,TW,TH,"FD");rt(tl,M+3,y+TH/2+1.5,true,11)}else{doc.rect(M,y,half,TH,"FD");doc.rect(M+half,y,half,TH,"FD");rt(tl,M+3,y+TH/2+1.5,true,11);rt(tr,M+half+3,y+TH/2+1.5,true,11)}
    y+=TH;doc.rect(M,y,half,bh);doc.rect(M+half,y,half,bh);
    [[LL,M+3],[RR,M+half+3]].forEach(([C,xx])=>C.I.forEach(o=>{const yy=y+P(5.5,5.2,4.8,4.4,4.2)+o.dy;rt(o.lb,xx,yy,true,F1);o.V.forEach((t,j)=>rt(t,xx+o.lw,yy+j*4.4,false,F1))}));
    y+=bh};
  /* client et mesure en haut, groupe et alternateur dessous (Gio 26/12) */
  const tamb=String(MS.tamb||"").trim(),hum=String(MS.hum||"").trim(),tbob=NW?String(MS.tbob||"").trim():"",etat=NW?String(MS.etat||"").trim():"";
  box2("Client","Mesure & conditions",[["Nom",ID.client],["Site",ID.site],["Adresse",ID.adresse]],[["Mégohmmètre",MS.meg],["Température",[tamb?tamb+" °C":"",tbob?"bobinage "+tbob+" °C":""].filter(Boolean).join(" – ")],...(NW?ptPdf(MS):[]),["Humidité",hum?hum+" %":""]].concat(NW?[["État machine",etat]]:[]));
  y+=EB(5,4,3,2.5,2);
  box2("Groupe électrogène : "+String(ID.repere||"").trim(),"Alternateur",[["Marque / modèle",ID.gemod],["N° de série",ID.geserie],...(f.iso!==2||String(ID.moteur||"").trim()?[["Moteur",ID.moteur]]:[]),...(f.iso===2&&String(ID.gkva||"").trim()?[["Puissance",ID.gkva+" kVA"]]:[]),["Heures moteur",hh(ID.hm)]],[...(NW?isoRefP(ID):[["Marque / Type",ID.type]]),["N° de série",ID.serie],...(f.iso!==2||String(ID.pt||"").trim()?[["Puissance / Tension",ID.pt]]:[]),...(f.iso===2&&(String(ID.volt||"").trim()||!String(ID.pt||"").trim())?[["Tension",String(ID.volt||"").trim()?ID.volt+" V":""]]:[])]);
  /* listes numérotées dans un cadre (travaux faits, à faire, précautions), chaque ligne en entier */
  const FO=FU||P(10,9.5,9,8.5,8,7.5),LO=FU?P(4.6,4.4,4.2,4.1,4,3.9,3.6,3.4,3.2,3):P(4.8,4.5,4.2,3.9,3.6,3.3);
  const liste=(t,L)=>{if(!L.length)return;const AL=L.map(t=>wrap(t,TW-14,false,FO)),ah=AL.reduce((n,a)=>n+a.length,0)*LO+P(5,4,3.4,3,2.6);y+=ET(5.5,5.2,5,4.6,4.4);need(ah+5);rt(t+" :",M,y,true,11);y+=2.2;doc.setDrawColor(60);doc.rect(M,y,TW,ah);
    let ay=y+P(5.2,4.7,4.3,3.9,3.6,3.3);AL.forEach((a,n)=>{rt((n+1)+".",M+4,ay,true,FO);a.forEach(l=>{rt(l,M+10,ay,false,FO);ay+=LO})});y+=ah};
  if(isoNum(f)>1)liste(String(sec("isotrav").titre||"").trim()||"Travaux réalisés",isoFait(f));
  // 4. tableau des relevés
  const s=sec("iso"),R0=(s&&s.rows?s.rows:[]).filter(rowOn),rows=f.iso===2?isoOrd(R0):R0;
  const AV=rows.map(r=>isoAv(f,r)).filter(Boolean),AVC=AV.some(a=>a.c),COLS=[["circ","Circuit testé"],["ut","Tension d'essai (V DC)"],["val","Isolement 1 min (MΩ)"],["val10","Isolement 10 min (MΩ)"],["ip","IP (10 min / 1 min)"],["res","Résultat"]],W=[72,18,24,24,22,26],R4=!!CT&&rows.some(r=>isoR40(f,r)!=null),FC=FU||P(8.5,8.5,8.5,8,8),
    val=(r,k)=>k==="av"?(a=>a?a.t+(AVC&&!a.c?" mesuré":""):"–")(isoAv(f,r)):k==="r40"?isoF(isoR40(f,r))||(isoNb(r.val)!=null?"–":""):r[k];
  if(R4){COLS.splice(3,0,["r40","Valeur à 40 °C (MΩ)"]);W.splice(0,6,...(FU?[70,16,19,19,19,18,25]:[64,17,20,20,20,19,26]))}/* valeur corrigée : celle qui donne le résultat */
  /* 2e contrôle : valeur et résultat du contrôle d'avant, juste après le circuit */
  if(AV.length){COLS.splice(1,0,["av",isoOrdN(isoNum(f)-1)+(AVC?" (MΩ à 40 °C)":" (MΩ)")]);W.splice(0,W.length,...(R4?[64,18,14,17,17,17,14,25]:[66,20,16,20,20,18,26]))}
  let FH=F8;if(FU)while(FH>7&&COLS.some((c,i)=>c[1].split(" ").some(m=>rw(m,true,FH)>W[i]-3)))FH-=.5;/* titres : jamais un mot coupé en deux */
  const hdr=()=>{const HL=COLS.map((c,i)=>wrap(c[1],W[i]-3,true,FH)),h=Math.max(...HL.map(a=>a.length))*3.3+2.4;let xx=M;
    HL.forEach((a,i)=>{doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(xx,y,W[i],h,"FD");a.forEach((l,n)=>rt(l,xx+W[i]/2,y+h/2+1.1-(a.length-1)*1.65+n*3.3,true,FH,"center"));xx+=W[i]});y+=h};
  const TI=f.iso===2&&(rows.length>9||dn>0);/* beaucoup de lignes cochées : lignes un peu plus serrées pour rester sur 1 page */
  y+=ET(5.5,5.5,5,4.5,4.5);need(30);rt(isoTitre(s),M,y,true,11);y+=2.2;hdr();
  for(const r of rows){const L=COLS.map(([k],i)=>wrap(val(r,k),W[i]-3,k==="res"||k==="av",FC)),RH=Math.max(TI?P(5,5,4.8,4.6,4.4):5.8,Math.max(...L.map(a=>a.length))*3.5+(TI?P(1.5,1.5,1.2,1,.8):2.2))+sp*.2;if(need(RH))hdr();let xx=M;
    COLS.forEach(([k],i)=>{doc.setDrawColor(60);doc.rect(xx,y,W[i],RH);const a=L[i],q=k==="av"?(isoAv(f,r)||{}).res:k==="res"?r.res:"",col=q?(q==="Non conforme"?[185,28,28]:q==="Conforme"?[21,128,61]:q==="À surveiller"?[194,120,3]:null):null;
      a.forEach((l,n)=>{const yy=y+RH/2+1.2-(a.length-1)*1.75+n*3.5;if(i===0)rt(l,xx+2,yy,false,FC);else rt(l,xx+W[i]/2,yy,!!q,FC,"center",col)});xx+=W[i]});y+=RH}
  {const G=[90,90,90],TW2=FU?[40,50,56,40]:[34,50,56,46],RH2=P(4.6,4.6,4.4,4.2,4),HD=[["Qualité de l'isolement"],["Isolement stator (MΩ à 1 min)"],["Isolement rotor / excitatrice (MΩ)"],["IP (10 min / 1 min)"]];
   const ROWS2=[["Non conforme",[185,28,28],"< 1","< 0,1","< 1"],["À surveiller",[194,120,3],"de 1 à 5","de 0,1 à 1","de 1 à 2"],["Conforme",[21,128,61],"> 5","> 1","2 et plus"]];
   if(CR){[["st",2],["ro",3]].forEach(([g,c])=>{const L=CR[g];ROWS2[0][c]="< "+fr(L[0]);ROWS2[1][c]=L[0]===L[1]?"–":"de "+fr(L[0])+" à "+fr(L[1]);ROWS2[2][c]=(L[2]?"> ":"≥ ")+fr(L[1])});if(CR.ip){ROWS2[0][4]="< "+fr(CR.ip)+" (stator)";ROWS2[1][4]="de "+fr(CR.ip)+" à 2"}HD[1][0]="Isolement stator (MΩ à 40 °C)";HD[2][0]="Rotor / excitatrice (MΩ à 40 °C)"}
   need(8+RH2*5+8);y+=ET(5);rt("Rappel des valeurs"+(CR?" : "+CR.n:""),M,y,true,FU?11:9.5);y+=1.8;let xx=M;
   HD.forEach(([t],c)=>{doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(xx,y,TW2[c],RH2+1,"FD");rt(t,xx+TW2[c]/2,y+RH2/2+1.6,true,F8,"center");xx+=TW2[c]});y+=RH2+1;
   ROWS2.forEach(([q,col,a,b2,c2])=>{xx=M;[q,a,b2,c2].forEach((t,c)=>{doc.setDrawColor(60);doc.rect(xx,y,TW2[c],RH2);rt(t,xx+TW2[c]/2,y+RH2/2+1.1,c===0,F8,"center",c===0?col:null);xx+=TW2[c]});y+=RH2});
   if(f.iso===2)wrap("IP = isolement à 10 min / isolement à 1 min. Si l'isolement à 1 min dépasse 5 000 MΩ (5 GΩ)"+(CR?" à 40 °C":"")+", l'isolant est très bon et l'IP n'est pas pris en compte.",TW,false,7.5).forEach((l,n)=>{y+=n?3.3:3.4;rt(l,M,y,false,7.5,null,G)});
   if(CT===ISOK.mar){y+=3.3;rt("La notice Marelli ne donne pas de valeur pour le rotor et l'excitatrice : les valeurs ci-dessus sont retenues par prudence.",M,y,false,7.5,null,G)}
   if(f.iso!==2){y+=3.4;rt("L'IP est peu significatif si l'isolement à 1 min dépasse 5 000 MΩ.",M,y,false,7.5,null,G);
   y+=3.3;rt("Seuils : minimum constructeur courant / recommandation IEEE 43 (stator BT, à 40 °C) ; la notice du modèle prévaut.",M,y,false,7.5,null,G);
   y+=3.3;rt("Références : IEEE Std 43-2013 · IEC 60034-27-4:2018 (NF EN IEC 60034-27-4) · notice du constructeur de l'alternateur.",M,y,false,7.5,null,G)}}
  // 5. observations
  const ot=String(OB.obs||"").trim(),OL=ot?wrap(ot,TW-8,false,FO):[],oh=Math.max(P(12,11,10,9,8),OL.length*LO+P(6,5,4,3.2,2.8));
  const VD=String(OB.verdict||"").trim();if(VD){y+=ET(6,5.5,5,4.8,4.6);need(8);const vc=VD==="Non conforme"?[185,28,28]:VD==="À surveiller"?[194,120,3]:[21,128,61];rt("Conclusion :",M,y,true,11);rt(VD,M+rw("Conclusion : ",true,11),y,true,11,null,vc)}
  const txts=L=>(f.iso===2&&L||[]).map(a=>String(a.t||"").trim()).filter(Boolean);
  liste("À faire",txts(OB.td));if(isoNum(f)>1)liste("Précautions pour éviter que le défaut revienne",txts(OB.pc));
  y+=ET(5.5,5.2,5,4.6,4.4);need(oh+5);rt("Observations :",M,y,true,11);y+=2.2;doc.setDrawColor(60);doc.rect(M,y,TW,oh);OL.forEach((l,n)=>rt(l,M+4,y+P(5.5,5,4.5,4.1,3.8,3.5)+n*LO,false,FO));y+=oh;
  // signatures (bloc indivisible)
  if(dioOn(f)){y+=ET(5.5,5.2,5,4.6,4.4);need(4);rt("Signature : à la fin du contrôle, page suivante.",M,y,false,7.5,null,[90,90,90]);return doc}/* page « Diodes » jointe : la signature est à la fin (Gio 31/12) */
  const SH=P(22,20,18,16,14);y+=ET(7,6,5.5,5,4.6);need(SH+4);isoSig(doc,f,y,SH,rt);
  return doc;
}
async function presPdf(f){
  const doc=pdfNew({unit:"mm",format:"a4"}),M=12,TW=186,FOOT=284;let y=12;
  const D=Object.assign({},...f.sections.map(s=>s.data||{})),st=f.sections.find(s=>s.form==="stag"),T=t=>String(t==null?"":t).replace(/[’‘]/g,"'");
  const R=st?st.rows.filter(r=>r.nom||r.prenom||r.soc||r.fonc||r.sig):[];while(R.length<12)R.push({});
  const font=(b,sz)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(0,0,0)};
  const txt=(t,x,yy,sz,b,o)=>{font(b,sz);doc.text(T(t),x,yy,o||{})};
  doc.setDrawColor(60);doc.setLineWidth(.3);
  // 1. bandeau (même style que l'essai sur banc de charge)
  const HC=[44,TW-88,44],HH=13;let x=M;HC.forEach(w=>{doc.rect(x,y,w,HH);x+=w});
  font(true,16);doc.setTextColor(37,99,235);brand(doc,M+5,y+HH/2+2);
  txt("FEUILLE D'ÉMARGEMENT",M+HC[0]+HC[1]/2,y+HH/2+2,14,true,{align:"center"});
  txt("Date : "+(D.date?fval("d",D.date):"___/___/______"),M+HC[0]+HC[1]+HC[2]/2,y+HH/2+1.5,10.5,true,{align:"center"});
  y+=HH+4;
  // 2. blocs Client / Formation
  const half=TW/2,lh=5.2,Lb=[["Client",D.client],["Site",D.site],["Affaire",D.affaire]],Fm=[["Groupe électrogène",D.fge],["Configuration",D.finst],["Automate",D.faut]];
  // texte entier : si ça dépasse un peu, texte un peu plus petit sur une ligne ; sinon retour à la ligne aligné sous le début de la valeur
  const lay=(L,x0)=>L.map(([l,v])=>{const lb=l+" : ";font(true,10);const lw=doc.getTextWidth(lb),w=half-4.5-lw,s=T(v).replace(/\s+/g," ").trim();
    let sz=[10,9.5,9,8.5].find(z=>{font(false,z);return doc.getTextWidth(s)<=w});if(sz)return {lb,lw,x0,sz,a:[s]};
    font(false,9);return {lb,lw,x0,sz:9,a:doc.splitTextToSize(s,w).map(t=>t.trim())}});
  const CL=lay(Lb,M),CF=lay(Fm,M+half),nl=C=>C.reduce((n,c)=>n+c.a.length,0),bh=Math.max(nl(CL),nl(CF))*lh+5;
  const draw=C=>{let yy=y+5.5;C.forEach(c=>{txt(c.lb,c.x0+3,yy,10,true);c.a.forEach(l=>{txt(l,c.x0+3+c.lw,yy,c.sz);yy+=lh})})};
  doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(M,y,half,8,"FD");doc.rect(M+half,y,half,8,"FD");
  txt("Client",M+3,y+5.5,11,true);txt("Prise en main de l'installation",M+half+3,y+5.5,11,true);y+=8;
  doc.rect(M,y,half,bh);doc.rect(M+half,y,half,bh);draw(CL);draw(CF);
  y+=bh;
  // 3. liste des stagiaires
  const COLS=["Nom Prénom","Société","Fonction","Signature"],CW=[58,40,42,46],RH=12,TH=8;
  const head=()=>{let xx=M;COLS.forEach((t,c)=>{doc.setDrawColor(60);doc.setFillColor(229,231,235);doc.rect(xx,y,CW[c],TH,"FD");txt(t,xx+CW[c]/2,y+5.4,9.5,true,{align:"center"});xx+=CW[c]});y+=TH};
  y+=7;txt("Personnes présentes",M,y,11,true);y+=2.2;head();
  for(const r of R){if(y+RH>FOOT){doc.addPage();y=12;head()}
    let xx=M;[[r.nom,r.prenom].filter(Boolean).join(" "),r.soc,r.fonc,r.sig].forEach((v,c)=>{doc.setDrawColor(60);doc.rect(xx,y,CW[c],RH);
      if(c<3&&v){font(false,9.5);const a=doc.splitTextToSize(T(v),CW[c]-3).slice(0,2);a.forEach((l,k)=>txt(l,xx+1.8,y+RH/2+1.2-(a.length-1)*1.9+k*3.8,9.5))}
      if(c===3&&v){const h=RH-2,ww=Math.min(CW[c]-3,h*800/300);doc.addImage(v,"PNG",xx+(CW[c]-ww)/2,y+1,ww,h)}
      xx+=CW[c]});y+=RH}
  // 4. signature du formateur (bloc indivisible)
  const SW=TW*.46,SH=22;if(y+9+SH+4>FOOT){doc.addPage();y=12}
  y+=9;txt("Formateur :"+(D.formateur?" "+D.formateur:""),M,y,10,true);doc.setDrawColor(60);doc.rect(M,y+2.5,SW,SH);
  if(D.sigF){const ih=SH-2,iw=Math.min(SW-2,ih*800/300);doc.addImage(D.sigF,"PNG",M+(SW-iw)/2,y+3.5,iw,ih)}
  // numéros de page (pas de pied de page société)
  const NP=doc.internal.getNumberOfPages();
  for(let n=1;n<=NP;n++){doc.setPage(n);doc.setFont("helvetica","normal");doc.setFontSize(7);doc.setTextColor(120,120,120);doc.text("Page "+n+" / "+NP,105,292,{align:"center"})}
  doc.setTextColor(0,0,0);
  await dl(pdfName(f),doc.output("blob"));
}
/* Feuille de présence (modèle Rehlko : 4 colonnes, matin / après-midi) */
const PRES_LOGO="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAaQAAAB4CAMAAACKGXbnAAAAYFBMVEX///////7+/////v/+/v/+/v7+/f/9/v/8/f/3+f7p7/zX4/rD1PezyfWeuvOEqO91nO1ij+tRg+lFeuc8dOY3ceU1b+U0b+Uzb+U0buUzbuUzbuQybuUybeUwbOQraeRIFfUgAAAaNUlEQVR42u1dCXujOhL0k5UB3xeHYYD8/3+5Vd0Sl7FjSOz4vbV2dvebiXHUlNTqo7o1m/lhrA3GDjt7j/d4j84wZspT9r2Xno/U+xW88pjbIFyMHqHFXgreb+9JAxAtl6uRY7lcmLl9b79nbaTFcrVeb8aONVDiyfR+gY8f/wTAaLPd7fa7cWMLlELzVnjPGB/EaHc4HEeOw363WS3C9wt89LAw6ewCGB2jOIriEQOfPx2A0jIMJhrw7zEGpOV6e4g/P8uyGjey6EiUFu/X+HiQguV6d0w+P6vRI42OezmY3n7t40GCtovLKknSUSM5p4lD6W07PGUnRVUZxyNByvOyjI+H7Xqle+l9Mj3yTFpt9ycorzQfPbCZnPkwm7/DSg+17mQrlXjnSTYKogy4VplDyczeLtPsYVHVjxA2+B42eJZn4/dSkefOyDPmbT08DCTzEYo3e4pxxozEKcuSpKqc+WD+o5F086P5nclz4F4CSlGSTziYyrL0Rt6LKjzTjO88/JPfOgGkD4k6HI5Rhr00VukliRp5iBEFT15f/28WBKyHLQ+mMhu7mdK0hP0u5sMiDEzwth4ehVEwCwWlE7ZFOVbhZck5V5TeMaIHD0EJ5kNZZMnYzVSUZXaqow8vZeXZbs45HGPd9J9tyRV0f2KetJfmgZoPcVkWo60H6MgXjREh6dxOJy/sCJC6CetlKy9jet8aPgkkGOM1StBg48wH7L3ayBPug30V2xmHbSebHMzuN0GZse5koqkkRLQAXkvrJ6vFs/SHNTDykLagkZdPiBHlCQ+mNWNEr6HwFCQsvFY2eRWOAUky1s2zHiSDs2Gz2++bHDVAeorFxL00c0ZeWY22xBlzLZM6RvQKprjMADGvJumMNRSCdnPv8wtENQ+tZ5cNSKvt4eR/AJmX0I3B0ziS3hQ/n5PxW6nkwSRGHmQxrxCZtEhpUpxE0snJaX8vSHxWAD4lueaiT/uNB8kCpF30WWkuG1peQHrOuTTHjjWIEW05tQnmA9IXPJiEoTIXgvnvgzRbbhDi/0ROk3/i0SAd4/rZQxckJrMr/DtDzNvngeRNcTUfJsaIcmc+fIA4+QIgzQkSiQEl/0QTQAIMhTx7CVICN14c+eeCZAJjnCke5UU53hRP8iomShIjmr8CSFB3cXJO4iSN0/EgHaJzCV3JZw8D6g5f+2R15w/bDx5MMPJiarCxYXGsWBcjCmaz3w241jspTgu85TwppoBUVHgWJ/QlSJ8AD/A/HySeJEHgzIekGH8wIVzhInnLcPYi6i6hSZOXaTkFJFi6ybnAswMg4Ugosuj0CyBJ8kIjeXFRjA24ZnBrqxQobYGShfK0b5Aes5esdUYeEoGj91KRZkVcx4h+0V/6j4OE5d+JEY3NMEFNOpTsL1ri/2mQfIqpTgSON8WzIo0kRoQA8Rukh5nilqGryTGihCqvMR8m6zzznULSr0G6nvx+GkjfTr97Iy8bS/ZSv9YnAufTmJNfEwi+4Bh8AdJNjsJzQPo2SyIIjE8ESowoG2uJJ+VfRvLWmq69ofQGpmq+Eu4izm4uF8IYdWd6T38bJHOTqDIwW+Z3RoMlr8HHiOANjrQesgymeFYbeTcyTE0HCf8hmpf25tTwTFsieeBCxusg9T8r39f5p2+C1OmLMbB89BdeTmHC8Y2nHNsrnhAiwsmUlS5GZCdT8swjDYf5VULnv8S6c+WwgSQCTzyYxgZc4dciRnR0MSIrCasJ9IJuoqbeZKZFQAjdZ7o75CpIFvX24QB7oYXYN0Gy15ea8QJcmcIUnYd34VJMRT5+N2VJK0ZkrpW+t/Awnuax9PSCpThb/WmFnU/gM4twfvdO6jwtz3dIJj8BUo/C0v/62eAUJmoNCep4lCDm2M0E5mRN6XeGff83cK71IO+GTSUwe18PL/l4v8jxf/+QvU756oL59XotWC7CD2EBfAlS2Cu3d48HLfPmOyDNdYJtsZQ36l2GoCcARXASmGl5OHbiYHUMInl5PoHTT7/WRR+GDJ2wRekAHpDmQ/gf221T5N6AhPkbhXDj6AckGmy3W33TYO0Y+9VOCqXaXr5/v9/r83xL8rT5CZDCLoNl4zhURhWfrQUQCZQqoVMQ+Sd4laJCrTMf8moCCzkvfIxoPmAIkEfghwJCJs5uf3D18AchgMzqPWgVQsjmPwGSweHAh2XTzWdfgyTV9k29PR/nYlByxndBsrM/VD27fUus1dLWogeXAtRTIJzTuRKBixGl+SS/Fqb4wVXXdo5QSLRY705ldIo44FUBJDJxjhFitEotODRcHAQVFwtKCHrIqV0sj2dPhHOj2+E2SFKPhTx/1H6e1E4t4NGt+A2QhLIN5zIWmaITw2NL7g6auNTuAwLoFC4kGBdwVWoUDqa8Kmm1jfRri9yTxbvfKyDtSUGQAWmxa7C3DhGZBcIgiCCigkQxqRwpYVTqE6yvdg8neM87Z+6rlNdAWkm1Pb+8eVwylbKRvw2SHA4nL9NnddpTF3D285k2NukJ4OfgJVgG340RpcV5EvfBG3kflyCh9L2Ud0ZpF0h4Y2/h78JKKBuQYMNrXxCswaJU+UoOEbMqE1mLXAn2JkjcqIm0RPAPyzc5Bm4g7tNkkKxo0z0FkFUmNBW+dh6qYhE5AdwSKYckWE7aS+Q+uERglFbjLXEWtju2V3ip7qLPJFJuFNTdQjZS5ZRA0lJ31CM0YCLIozSrRJL7WZqQsQV2RfXX79dbIPH7EyS+ZVJJ4n8TGSVc83yZ3wFpIdX8n6njexEj1tcJSG6hk9vSEoASyN8Qoyl1LQeTuxa6GFHCAr+RsQfEiGSpbnTCprOTos8yxsvKYgFJTozPC5BCsfooYo41CM4CRdR60JwyImuP5ajszIXGlYZBwqo4wsdOqLQFJRn0u4VCQ80U2Gkg4S2FoXvoTJGU07uUL7PWKaOYTLBSBEA5CswqngiJYgTJZC0vzKTGWiw88pG8ckKMCKslc5aBN9XaIJ1zUCP44yW5odUn3iiLcEo6WQ6kQGp7zxXfKWSTGp0sS7NM1GlBSfHOW79jECQs9L2+X1+n6HLPCE7qw/Wzk0CS+aMwpUixflJ542Q2q7bmYfUXxJZEVq0TQCSQv2DNwBlVlIZBMreHsOhoHW+Jkmiw7O7BQnWwkHPufbzAcBikhDtNuW5VWcjrk+2vIAWqR6DlqaiELuvsJ9hpGWKLKfWXaDx54FLd5QVe9EoIj4V/MCFVMFWQCnh0opwsaU5TQAp0IaVQxyyuEwdRGOT4Phu6n+GHKsBfEeBEyzbmmqQAcP5Rg4zdh/jD3E7TeaFje0HljQ4SpaLw8ALNdZBg28D0qlIXJ1R2uYKknQyKrJStk6dQ9+oiwdkQU6LUB2I5BXQr9EGKYcExEBl5HjfeUOJjx/C6MYWd2A7TQOLrEfcBj3AuTldb3ZkiQFI5FwYGby2A2OOZTIMtALCWYMFcEOLMXUFyecgbedyf2aiR8AXuNzdAgkybDU+MqBlHfyaJruDpJSCJIUT/TwIHlJL1vlRZPNrW2lfiEqSTvBE+uhdnn3+LcSzwOxFBxl4XL0As/gk7SZZwxK3JRGkS6YFkWQzkmprA1o+VrQM7SQXYykSwWqA58JriFCcrNmAwBJK5Y7DLzaKJEf3gTpIPnDhraNPT0S8xDI04GGc0VTG32FklZCgFg/EVvmwhY0DJNAZhCyR1G1L1WxmF4cCD9FlSr/HqIzAMR4MEhaweUvWZ6j5yx6PRp+Cji9EgOqLAImsEkACElMJirYASx7NxvdD6jSnlMcGHNx+g8s7ncXx+tUcHzyT5BHcH3rassLr2R2N3LEPBgQw7OZV9xADBWgPgEggTs48gJXISyFsbAInOGJ3WtYs+4/3QRfcgFWKBTgIJ55EeOmhskZL7W7gDiekrHnLiQ5eeYR8xvOAF0DjR4ZRWBOmMCr4Tfhmj4i39Zhi3vX8sBaXjKRo51FMbtu7cOo9Fi239CuOAHCED31DoRZkhEC+aQmKBzG0wpr0QH/FI9jpO3swx6MWimnVAwrPKYdL8gcgiVjE0nuzCvGHfjwTJCkY7Gg3cDUXszkZnwtBF2lHZJZyJehYrFYDoOicXuyiTXSinEjZSS+GZ0d2MGUAc3RFUG4J+DPpJzh6uznR01qtOmD8UGWk5FzEPDhdVv6j3oukH6xw+x3FH0+ESJOe3tINTgQTaEO0SkDK4CdNAUk8V8SzFoXC/iZNQkFYUoPvDXlUhfhltVwGJygCni4/4soxiQjdjHnj7kb112ZAjbAzLizNJg0e6RUJHEPjQl0L3I/+kspNDR22wbsajeUMZisVc/qqt7vRQ3PQ46qF2zuQUUjoux+1KQLIjQVqIh4SYAddJ6v01Pfyt/y2cH1RadNj1p6FdVkuClKldSP+qBil03YxHvu/xTarXUgA8uw4SlJF6kxcpVq5SxCEUJHF61WjyjjbDmi114my0C5C4BlaS9hPWB45YZmmXusY9SDsYVk5VjlF3SwnZldzr+dlFV8SLdSCpk5cQpEznZ5Gw1QGjg26UeB+pgETTwYHEk0mjLSNVlwSYxo9uIrwD0hkQAaS9eLuXIMkyI0g4O6JD/0NMIqGMFQcC4jsESe07sCpaJrjA67RI4N8OjQtmS2CR4OUwTHASVWnuBQkRAjl85FSMxbCBx6P/5khSRh7gPLjNcOqoOp4pP8jPYyaVoyTfJ+Lt0Q622naCIPHrEYi5v/nqX9mumIIZM+amR28bAEl8yWbujqhlJTV4KhQkrV4NwtZH/kiJAfRdLjZsLg7KAEjOl5/VlBjxKghvXOKbCVJ+ovWrEdH7QNKaezn4M6BAkMQFX3ozVkHi7MqWYWPb2T1xvSW0XFYEKWM5lAOp7mYcfY4Zse7lSbUA10EqsyLBgRAar4zcInMgQUaZvztXFsu+0Slrla9BW/CJ69IYDu5Fc313q64DLSVP+WSRCUhy3t0HEgZtTTrVMD8k/oat0glSqpir3fFvKSslUxfB9lhQwUwkqGAdpTpVbgP5j2+UW1XnvLxnpGWtb8ePPmI9kPKYppXpzd5oQoN+kAdpO2xxSuxXQdpfAWmjAHR0qbiZCc8LAUmNjvtBgmo6SiADm0C9aXlBof8tHiSemJmAVKfIulxUiRu1QHIGvAOJBYvZfU3bEy2JF5cULvaYEXRZpwMgZVw+dN0HQYKEChLd0YGxk85IUOfqNV8DSd9yDyQJZniQNuNAkkAvnMYMoVPUKVDZacaj47NLka2CJCemMX2QjNiHN0Cimrgn35qpsy9ZIfP9OqgeSLEo4v5OmumnTrTQUlUvh8EB9xp9sBlLbkDqpyo2i35IrAEpboNk7gEpbUjVgEdSDyVZuy5KW4MUcJWpAZ56DGdBj2Y8E/vuszFh6c6OBwnroBBfGU8HwQNAOh0kJjMMUuVASuN4OKIRx38rTYon0TWQvMnUBQlgfAckpIESxgpSAclZn4FpgQQLct8CaXMFpOWmC1IwBSQNdugyMbMfBYm63AfJuyDN/aeyxPPJvjo4b4B0UVXRASkdB1JSJ02Qa0jTc35GviNVkGzNMwdI+BWgcjiQnEPdJ+zzU5cghRNA0ojAJMryj4GU1sSEq9ednJ4IkgS09TxEhoIgHXdtQuclSLuHgcSMkCNm9bfqD6m7NBoEyX0q/kS6M5NkGbKZw6PxtvcK0tw+GCSNye42DLzlzPXhK1TbNC/pbpCC74OUF96wsyaYPR2kSEDSYtz9V2Onb6lt3T0MJIkuMEmBeIM4QudITYP57MkgsfDFpex/rOfgnSAZ9ymu01Tjb9uv44QSu7MPV3cSFiJdUKKrJfP+sPGU9+RwEMrEonsmtRI2LcMh/KbhkBVnxx78uesOxoGkJngq7Lj1HWFC7+s8ByTa2BL3YfCwyJVa3IA0v8+6W23gJ003wbGPvWFng98AaXfKtL91rEHYoE5mtOoeP9ywdcbqWTvJB27kDReFZvy4nE3tzN7nJzUg0eMdAxKVnef5/VwfmnEg+QCxS7WYr/00+wyQ6nySpCoKOZXAxI596Cy4iDgk7RqEXlhoq2EhgjQ64pCB+nFyiarwl0A6uNhdrCyNQC4T7IxOlMpRhZ8DEoNZEtSR1iR4x+fSM4UcSHhA0iEaYJVAe3gJ0sbF7uATx7oUR4EUnxz15Qd7Bd0Hkpm5KDiznnFa88L6OnceLn7jTOqkzyUBTpDy0tP/rK4ySYfg3TNV4bKEbTEN5ZF8TAkjFkC6Xxc0UfCvQAJd2RvfP9mmfBxInL+AJGHYUGrqA58ysx9C52/TVxbPBknJQll1PoNmnkrTVk0P+3ySpkPgszMkEWhfA08PNq6nL3+dCrnXfNL8PpDgm7io6mz2o/1v7wOpKVUo24ZPyNy3whQo44bldXV4fLPW9PnzQBK6EJCAP8lsSVK2WA4uHRILASJL1bw2QTszaySNf5KIyrmTmb1vJ2k3htXinx9uBDkCJOFx1CA582jWu9J4u68D4nuXmX2i4cAl4x7IPMlYj6Xu72BUwLO9+vVf5DioMwiEPRHlDpB4wYGPfJvfA4kuROzZQqp7Wx71P8LYBMvRBYyO2qq7mz5/MEhhaHTDJ3IqZZom5zStFqTUbCa5iwACzLvX7ij79VyzyFf2fpBcEn+pZsYvgSRxFTDBE2GLxL77uMsFzANh1aJ+DxRQ1mO43OeTQXKFEzh6ClZkSWJJYwuBEgcdm6nMVYAFrwXTM8k3y0CC3JMxmEM2d6k7+viJM75/vOvt3SBJtfCKt+GWudCBXCf/ZZdTG1W+BtWrE2ufC1LgqZYIh6ckDWnggSCFFAAp+hRWBYp3+gJo17qCNU14FXnk6wPvA8mjzvzIL4KknKhU2DiQMpaLgNYNv4EYge9e5OfifJaD+c+TrTuANPfFmC7MmHo7nO4O2UywKkqCRA5rRwAhs8fOfHeEKHs3SOe0pvnZ3wXJkXiVWEdCzsHXRmhxBNj8GUsg09TTP+0vgKQKD5uoYPFL7nlVfEgvXRb2Yy6R0IN2CamLOyox/ni+YAeSJGElkP4FSFkurcm3D7p5ZgRIRltkHPPSXcBV5nHkyy/2rE9C42W52zPJ06ZRt3muunN6eSsdAj19Sw6XQPmNdKOSxF39qgLs3fzZFUhKvnCaOQFcnv8rkIqzdskIHnIj0iiQAq1GRbmiXDCTsjo4dlk+EFDwt1RMv6K20J8PksF1H/pt2BVJbRhrdifwFWalClA0AmD+OE1z1gKzFM4JYO8DKUl95PshzW5HgEQvOtRLWErWzJ6lUpsXFAgBhX8T2R0/VIL8xv7CTjLCvAeNr5CSUjDlJPDwD7sUKnwxBYA+KChAqun+TFo6CHi5vvMFWAPOmL4JEvaRL9Gw4e+DVDc4yqRuO62L6ivafPyL1ELXU352FNyBBP6tV3gaxHMKz1pX3sKQBCveKUDqBJD5p1qQ3vKBZ1+ClKa5j3zPH3P9W7+PQ3ILJIw/7qaTv9KrPBYZywYkCF80LIy6j4NcKIIPoJg2vwESHc34DM5eHyQcg7yMJBu4UIRc0bR/V0XgbJxShdJVszCtS5fjc+UWmQqg85dC+IocGnWurLkDpML1MAlnj7pjx9QUkwp3cuaijG+AZOe+VXnsWV3ta6NF1Ojomm2YdrMN3HJSUtlXt3cSupHii7ogic2F2z/zwZ0kD8T9Ll2umQF/hj9ZVpf8haETICnbHSS0KQWlIWN57wQwX4OE61s85xvRoPkTQEJd/RcguV6jexaCxpnuodIhRJXhe20tglm7iRNDAASpmgjSJ0EqqiGQNLzRBcn4wEPMScEWr2JHDQ+04E8EkHO0xRSkznO1qNL+udul9ApIhbDet6vFA6/XqVupVUJJxf8cb6o7f52dtgRAK6rWNRqps8hVRNvptHWU78Z/49M1kKieEvlIfOyqu1NcP9sF6YT2QfKT07EPklaq4J4w+cWiwdbLOR/8I33Wdtq5Ie3eWukEuLi48hpImXq92vIhfCxIiJacWpcbLq5fYSh1M+FSC3aP3cLqk4OoziO126E1dLzdNZD2R8/ac9WsBEkKcVvPtkHaHuuOHd2LF6VkXHuStOTaSKSR85JucBcC8LcfpKJ++TG7FyRhk8HIkCqrRw6IWzdZ9JeB2ts39C6086Jj6buWD673Y7uW0F1h2mriOHSFqXE6qNu+Ug5uucK09e/NPbN6hemVWRspcV13ekdu6lCcto5khw0//3brS7ml94KqMQAS4xapp50ET7hCsFVVe8kavGzKIruJLTaaPq3ahFV7+dcgmKELfW3/641r+tpuBPtHQQqvXgZse7PuhGQYUTW9S4jZlFKu8g2aSXXmr21gZXX0/J0rIPEMq3f9g0Ey0nu5qdcz97U4ksh3nS7XVsCLobbWweXd57PBzyxdPL3ViFwbRzeTs5393C41NIN3ctcx+mWnu7kY4x0BVk6AYEhtDYGUClHWRb4D80qXzc/cdQFm1uoerr0e6gs2gteY8C1lUAsQNvMP6/Vi5/eBVBfz2VeDqHeXiLK4WrjYF5zxwE0bfQE6BX937aTipznfX3U7bLPl7L13QwadTWO1NcPgJTt3fL9tf6jztcGVZ3GPQqvO1H79e82AAK0+81duHrkCEurVlPNtn7SPjG0The3dOq+7guzVh23n+80dczDDl7d0oPh61rbLgDaXk7K9j1/ZEwMglY52Evz+jct3qb6hO3n+NcMLcJNxegFSluZ1GPn11fv/KUjax0r4xMF89h6vYSh2QMq03Z9vcPkeLwlSmtT9d98v5xVBSthy2bUvf++jFwSJtENkOLJI0+vvF/N6ILn8Y17XtodvmF7JBPSt1NCc/28S+baZwRukFwMpcPSOSPgBvAnMvF/My6k8x444KgVi9gbpJYOyfxbaKFeu8fr3uu//5TEXQtvK15kG5g3Sy6o86fb+Nhhe2Hzo3kr/Hi8bjzVvPffa2i5o2oi8x4uN/wF1Fr7QDLymOAAAAABJRU5ErkJggg==";
const PRES_TITRE="data:image/png;base64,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";
async function pres2Pdf(f){
  const doc=pdfNew({unit:"mm",format:"a4"});
  const D=Object.assign({},...f.sections.map(s=>s.data||{})),st=f.sections.find(s=>s.form==="stag2"),T=t=>String(t==null?"":t).replace(/[’‘]/g,"'");
  const R=st?st.rows.filter(r=>r.nom||r.prenom||r.sig||r.mat||r.apm):[];while(R.length<10||R.length%10)R.push({});
  const font=(b,sz)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(0,0,0)};
  const txt=(t,x,yy,sz,b,o)=>{font(b,sz);doc.text(T(t),x,yy,o||{})};
  const cut=(t,w,sz,b)=>{font(b,sz);return doc.splitTextToSize(T(t),w)[0]||""};
  const X=[23.3,82.1,137.1,164.6,192],RH=13.29,NP=R.length/10;
  for(let p=0;p<NP;p++){if(p)doc.addPage();
    try{doc.addImage(PRES_LOGO,"PNG",28.4,15.4,33.3,9.5)}catch(e){}
    // champs
    const L=[["Affaire",D.affaire,43.8],["Client",D.client,51],["Site",D.site,57.7]],Rr=[["Formation",D.formation,43.8],["Date",D.date?fval("d",D.date):"",51],["Formateur",D.formateur,58.2]];
    L.forEach(([l,v,yy])=>{txt(l,14.8,yy,12,true);txt(":",33,yy,12,true);if(v)txt(cut(v,72,11),36,yy,11)});
    Rr.forEach(([l,v,yy])=>{txt(l,114,yy,12,true);txt(":",143,yy,12,true);if(v)txt(cut(v,52,11),146,yy,11)});
    // titre
    try{doc.addImage(PRES_TITRE,"PNG",50.6,78.5,114,114*182/1600)}catch(e){}
    // tableau d'en-tête
    doc.setDrawColor(0);doc.setLineWidth(.5);doc.rect(X[0],99.1,X[4]-X[0],15.7);
    doc.setLineWidth(.3);doc.line(X[0],107.4,X[4],107.4);doc.line(X[2],99.1,X[2],114.8);doc.line(X[1],107.4,X[1],114.8);doc.line(X[3],107.4,X[3],114.8);
    [["Nom du stagiaire",0],["Signature",1],["Matin",2],["Après-midi",3]].forEach(([t,c])=>txt(t,(X[c]+X[c+1])/2,112.5,11,false,{align:"center"}));
    // lignes stagiaires
    const top=120.3;doc.setLineWidth(.5);doc.rect(X[0],top,X[4]-X[0],RH*10);doc.setLineWidth(.2);
    for(let k=1;k<10;k++)doc.line(X[0],top+k*RH,X[4],top+k*RH);
    [1,2,3].forEach(c=>doc.line(X[c],top,X[c],top+RH*10));
    R.slice(p*10,p*10+10).forEach((r,k)=>{const y=top+k*RH,nm=[r.nom,r.prenom].filter(Boolean).join(" ");
      if(nm){font(false,10.5);const a=doc.splitTextToSize(T(nm),X[1]-X[0]-4).slice(0,2);a.forEach((l,j)=>txt(l,X[0]+2,y+RH/2+1.4-(a.length-1)*2.1+j*4.2,10.5))}
      if(r.sig){const h=RH-2,w=Math.min(X[2]-X[1]-3,h*800/300);try{doc.addImage(r.sig,"PNG",X[1]+(X[2]-X[1]-w)/2,y+1,w,h)}catch(e){}}
      [["mat",2],["apm",3]].forEach(([kk,c])=>{if(r[kk])txt("X",(X[c]+X[c+1])/2,y+RH/2+2,14,true,{align:"center"})})});
    // signature du formateur
    txt("Signature du formateur :",14.8,262.6,12,false);
    if(D.sigF){const ih=17,iw=Math.min(60,ih*800/300);try{doc.addImage(D.sigF,"PNG",62,255,iw,ih)}catch(e){}}
    // pied de page
    doc.setDrawColor(157,195,230);doc.setLineWidth(.2);doc.line(4.3,281.4,60.6,281.4);doc.line(130,281.4,189.7,281.4);
    doc.setFont("helvetica","normal");doc.setFontSize(10.5);doc.setTextColor(46,117,214);doc.text("REHLKO - SDMO Industries",105,282.8,{align:"center"});
    doc.setFontSize(6);doc.setTextColor(64,64,64);
    ["Agence de Méry/Oise : Z.A. des Bosquets – 44 Chemin des Bœufs 95 430 Méry sur Oise – Courriel : franconville@kohler.com",
     "Headquarters / Siège social : 270 rue de Kerervern – 29490 Guipavas - Tel. + 33 (0)2 98 41 41 41",
     "SDMO Industries CS 40047 – 29801 Brest Cedex 9 – France - SAS au capital de 17 066 520 € - R.C.S. Brest 548 202 985 – N° TVA Intracommunautaire : FR60548202985"].forEach((l,k)=>doc.text(l,105,285.7+k*2.9,{align:"center"}));
    if(NP>1){doc.setFontSize(7);doc.setTextColor(120,120,120);doc.text("Page "+(p+1)+" / "+NP,105,294.5,{align:"center"})}
    doc.setTextColor(0,0,0)}
  await dl(pdfName(f),doc.output("blob"));
}
async function pvPdf(f){
  /* Mise en page d'origine ; si ça déborde sur une 2e page, on resserre juste ce qu'il faut :
     d'abord l'espace vide sous le Descriptif (par petits pas), puis, petit à petit, les autres espaces et le texte des commentaires. */
  const A={tg:15,fr:12,dm:105,rs:3.5,sh:40,cs:11,cl:4.8},Z={tg:9,fr:8,dm:0,rs:2,sh:30,cs:8.5,cl:3.6},K=[];
  for(let d=105;d>=75;d-=2)K.push(Object.assign({},A,{dm:d}));
  for(let i=1;i<=10;i++){const k={};for(const n in A)k[n]=n==="dm"?0:A[n]+(Z[n]-A[n])*i/10;K.push(k)}
  let doc;for(const k of K){doc=pvDraw(f,k);if(doc.internal.getNumberOfPages()===1)break}
  await dl(pdfName(f),doc.output("blob"));
}
function pvDraw(f,K){
  const doc=pdfNew({unit:"mm",format:"a4"}),FX=20,FW=170,FT=18,FB=280,IX=FX+11,IW=FW-22;let y,cont="";
  const D=Object.assign({},...f.sections.map(s=>s.data||{})),T=t=>String(t||"").replace(/’/g,"'");
  const txt=(t,x,yy,sz,b,o)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.setTextColor(0,0,0);doc.text(T(t),x,yy,o||{})};
  const lines=(t,w,sz)=>{doc.setFont("helvetica","normal");doc.setFontSize(sz);return doc.splitTextToSize(T(t),w)};
  const newPage=()=>{doc.addPage();y=FT+10;if(cont){txt(cont,IX,y,11,true);y+=6}};
  const need=h=>{if(y+h>FB-6)newPage()};
  // en-tête
  doc.setDrawColor(0);doc.setLineWidth(.35);
  const HC=[40,94,36],HH=20;let x=FX;HC.forEach(w=>{doc.rect(x,FT,w,HH);x+=w});
  {doc.setFont("helvetica","bold");doc.setFontSize(17);doc.setTextColor(37,99,235);brand(doc,FX+HC[0]/2,FT+12.5,"center");doc.setTextColor(0,0,0)}
  txt("Procès Verbal de Réception",FX+HC[0]+HC[1]/2,FT+8.5,13,true,{align:"center"});
  txt("d'installation",FX+HC[0]+HC[1]/2,FT+14.5,13,true,{align:"center"});
  txt("FORM-220",FX+HC[0]+HC[1]+HC[2]/2,FT+8,10,false,{align:"center"});
  txt("Indice"+(D.indice?" "+D.indice:""),FX+HC[0]+HC[1]+HC[2]/2,FT+14,10,false,{align:"center"});
  y=FT+HH+K.tg;
  txt("GROUPE ELECTROGENE INSTALLE",FX+FW/2,y,15,true,{align:"center"});y+=K.tg;
  [["Client :",D.client]].concat(String(D.repere||"").trim()?[["GE :",D.repere]]:[],[["Affaire :",D.affaire],["OM",D.om]]).forEach(([l,v])=>{txt(l,IX,y,13,true);doc.setFont("helvetica","bold");doc.setFontSize(13);const lw=doc.getTextWidth(l)+3;
    const L=lines(v,IW-lw,12);L.forEach((t,k)=>txt(t,IX+lw,y+k*5.2,12));y+=Math.max(K.fr,L.length*5.2+7)});
  txt("Descriptif:",IX,y-2,11,true);y+=4;
  const DL=lines(D.descr,IW,11);DL.forEach(t=>{need(5);txt(t,IX,y,11);y+=4.8});y=Math.max(y+8,FT+HH+K.dm);
  need(52);txt("Ce jour nous réceptionnons l'installation ci dessus référencée",IX,y,11);y+=8;
  const nb=D.nbres?" "+D.nbres:"";
  [["sans",["sans réserve"]],["nb",["avec des réserves non bloquantes dont liste jointe au nombre de :"+(D.recep==="nb"?nb:""),"permettant à REHLKO de facturer le terme correspondant"]],["b",["avec des réserves bloquantes dont liste jointe au nombre de :"+(D.recep==="b"?nb:""),"ne permettant pas à REHLKO de facturer le terme correspondant tant qu'elles ne sont pas levées"]]].forEach(([k,L])=>{
    doc.rect(IX,y-4,6,4.5);if(D.recep===k){doc.setLineWidth(.5);doc.line(IX+1,y-3.3,IX+5,y-.2);doc.line(IX+5,y-3.3,IX+1,y-.2);doc.setLineWidth(.35)}
    let n=0;L.forEach(l=>lines(l,IW-27,10).forEach(t=>{txt(t,IX+27,y+n*4.4,10);n++}));y+=n*4.4+K.rs});
  // signatures (bloc indivisible)
  y+=1;const SH=K.sh;need(SH+6);const BW=(IW-10)/2;
  [["Pour le client",[D.cpre,D.cnom],D.sigC],["Pour REHLKO",[D.tpre,D.tnom],D.sigT]].forEach(([t,nm,sg],c)=>{const bx=IX+c*(BW+10);doc.rect(bx,y,BW,SH);if(!c)sbox(doc,bx,y,BW,SH);
    const who=nm.filter(Boolean).join(" ");txt(t+(who?" : "+who:""),bx+6,y+7,10);txt("Signature:",bx+6,y+SH/2+2,10);if(sg)doc.addImage(sg,"PNG",bx+26,y+11,BW-30,SH-15)});
  y+=SH+8;need(10);txt("DATE :",IX,y,11,true);if(D.date)txt(fval("d",D.date),IX+16,y,11);y+=K.fr-2;
  need(8);txt("Commentaires:",IX,y,11,true);y+=K.cl+1.5;cont="Commentaires (suite) :";
  lines(D.comm,IW,K.cs).forEach(t=>{need(K.cl);txt(t,IX,y,K.cs);y+=K.cl});
  // cadre : pleine hauteur, sauf sur une dernière page de suite où il s'arrête sous le texte
  const NP=doc.internal.getNumberOfPages();
  for(let n=1;n<=NP;n++){doc.setPage(n);doc.setDrawColor(0);doc.setLineWidth(.35);doc.rect(FX,FT,FW,(n>1&&n===NP?Math.min(FB,y+6):FB)-FT);
    if(NP>1){doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(120,120,120);doc.text("Page "+n+" / "+NP,105,291,{align:"center"})}}
  doc.setTextColor(0,0,0);
  return doc;
}
let PLNK=[];
const PTW=178,PRG=4,PRW=(PTW-2*PRG)/3;/* largeur du texte (page en portrait) ; photos « côte à côte » : écart et largeur (3 par ligne) */
const PCW=80;/* largeur max. des photos à droite du texte (fiches simples) */
const BLEU=[30,58,138],ROUGE=[185,28,28],SIRED=/d[ée]faut|d[ée]fectu|coup[ée]|\bhs\b|d[ée]clench|infini|\bnul|absent|\bpas\b|\b0\s?v\b|ouvert|grill[ée]|court-circuit/i;
async function toPdf(){
  const f=cur();if(!f)return;PLNK=[];const VIEW=PDFV;let toAnx=false;if(VIEW)pvSend(true);
  if(!window.jspdf){toast("Module PDF non chargé : vérifie ta connexion.");return}
  if(f.pv)return pvPdf(f);
  if(f.pres===2)return pres2Pdf(f);
  if(f.pres)return presPdf(f);
  if(f.iso)return isoPdf(f);
  if(f.noEquip)return bancPdf(f);
  /* Autres fiches (procédures, dépannages, fiches libres) */
  const land=f.sections.some(s=>s.type==="paliers"&&frows(s).length);
  const doc=symText(pdfNew({unit:"mm",format:"a4",orientation:land?"landscape":"portrait"})),M=land?12:16,TW=land?273:178,PB=land?196:282;let y=M;
  const pgN=()=>doc.internal.getCurrentPageInfo().pageNumber,PEND={},nextP=()=>{const n=pgN();PEND[n]=Math.max(PEND[n]||0,y);if(n<doc.getNumberOfPages())doc.setPage(n+1);else doc.addPage();y=M};
  const need=h=>{if(y+h>PB)nextP()};
  const para=(t,sz,b,g=2)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);const lh=sz*.43;doc.splitTextToSize(String(t).replace(/’/g,"'"),CW).forEach(l=>{need(lh);y+=lh;doc.text(l,M,y)});y+=g};
  /* Annexes (Gio 24/12) : chaque procédure liée est recopiée en entier à la fin du PDF. Numéros dans l'ordre des liens ; une procédure liée plusieurs fois garde le même numéro (donc jamais de boucle) */
  const ANX=[],ALNK=[];
  /* aperçu sur le site : seulement le lien vers la procédure ; les annexes sont dans le PDF envoyé, enregistré ou exporté (Gio 24/12) */
  const anxN=pr=>{if(same(pr.id,f.id)||pr.pv||pr.pres||pr.iso||pr.noEquip)return 0;if(VIEW){toAnx=true;return 0}let n=ANX.findIndex(a=>same(a.f.id,pr.id));if(n<0)n=ANX.push({f:pr,p:0})-1;return n+1};
  const prTxt=pr=>{const n=anxN(pr);return (n?"Voir annexe "+n+" : ":"Procédure : ")+pr.titre};
  const prOld=pr=>{if(!pr)return "";const n=anxN(pr);return " (voir "+(n?"annexe "+n:"procédure")+" : "+pr.titre+")"};/* anciennes fiches */
  let CW=TW,NUMT=0;/* NUMT : plus grand numéro possible sur les photos de l'étape (0 = pas de numéros) ; dans le texte, un nombre plus grand (« 10 minutes ») reste du texte *//* largeur du texte (plus étroite quand les photos sont à droite) */
  /* Photos dans le PDF. Une seule photo : commentaires à droite, reliés par une flèche à la zone entourée.
     Plusieurs photos au même endroit : jusqu'à 3 côte à côte, commentaires en dessous de chaque photo, flèche vers le haut. */
  /* une couleur par numéro : le numéro, sa zone entourée ou sa flèche, et le rond du texte de l'étape (idée de Gio 21/12) */
  /* photo d'origine dans un canevas (2000 ou 3000 px au plus), prête à recevoir ses dessins */
  const phCv=async x=>{const r=await DB.get("fichiers",x.fid);if(!r)return null;
    const im=await new Promise(ok=>{const i=new Image(),u=URL.createObjectURL(r.blob);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);ok(null)};i.src=u});if(!im)return null;
    const W0=im.width,H0=im.height,sc=Math.min(1,(x.q?3000:2000)/Math.max(W0,H0)),c=document.createElement("canvas");c.width=Math.round(W0*sc);c.height=Math.round(H0*sc);
    const ctx=c.getContext("2d");ctx.scale(sc,sc);ctx.drawImage(im,0,0);return {c,ctx,W0,H0}};
  /* pendant un export : une photo déjà préparée est réutilisée (la même procédure peut être en annexe de beaucoup de fiches) ; 60 Mo au plus, les plus anciennes sont oubliées */
  const prep=async(x,fit=null)=>{if(!PCA)return prep0(x,fit);const k=JSON.stringify([x,fit]);let P=PCA.get(k);PCA.delete(k);if(!P){P=await prep0(x,fit);if(!P)return P}
    PCA.set(k,P);let n=0;for(const v of PCA.values())n+=v.d.length;for(const [q,v] of PCA){if(n<=6e7)break;n-=v.d.length;PCA.delete(q)}
    return {...P,labs:P.labs.map(l=>({...l})),nums:P.nums.map(p=>({...p}))}};
  const prep0=async(x,fit)=>{
    /* « Numéros + légende » (et les anciennes photos « Numéros seuls ») : chaque zone entourée et chaque flèche reçoit un numéro, même sans nom ; légende seulement pour celles qui ont un nom (Gio 22/12) */
    if(fit&&["seul","num"].includes(annMode(x)))x=Object.assign({},x,{shapes:(x.shapes||[]).map(q=>["r","e","c","a"].includes(q.t)&&!q.c?Object.assign({},q,{c:" "}):q)});
    const L=(x.shapes||[]).filter(q=>q.t==="t"&&q.s),Z=(x.shapes||[]).filter(q=>q.c);let d,m,labs=[],nums=[];
    /* fit = [largeur, hauteur] max. en mm : photo d'une fiche simple, numéros ou noms posés à côté des zones (Gio 21/12) */
    if(fit&&(L.length||Z.length)){const o=await phCv(x);if(o){const {c,ctx,W0,H0}=o;nums=annPaint(ctx,x,W0,H0,Math.min(fit[0]/W0,fit[1]/H0));
        d=c.toDataURL("image/jpeg",x.q?x.q/100:.82);cvFree(c);m={w:W0,h:H0}}}
    else if(L.length||Z.length){const o=await phCv(x);if(o){const {c,ctx,W0,H0}=o;const O=x.shapes.filter(q=>q.t!=="t");drawShapes(ctx,O,W0,true);
        d=c.toDataURL("image/jpeg",x.q?x.q/100:.82);cvFree(c);m={w:W0,h:H0};const fs=W0/22,cl=(v,M2)=>Math.max(0,Math.min(v,M2));
        /* pour chaque zone : point d'accroche à droite (ax,ay) et en bas (bx,by) */
        const anc=q=>{if(q.t==="a")return {ax:q.x1,ay:q.y1,bx:q.x1,by:q.y1};const R=q.t==="c"?q.r:q.t==="n"?fs*.8:q.rx,RY=q.t==="c"?q.r:q.t==="n"?fs*.8:q.ry;return {ax:q.x+R,ay:q.y,bx:q.x,by:q.y+RY}};
        L.forEach(t=>{let best=null,bd=1e18;O.forEach(q=>{const cx=q.t==="a"?q.x2:q.t==="f"?q.pts[0].x:q.x,cy=q.t==="a"?q.y2:q.t==="f"?q.pts[0].y:q.y,dd=Math.hypot(cx-t.x,cy-t.y);if(dd<bd){bd=dd;best=q}});
          let a={ax:t.x,ay:t.y-fs/3,bx:t.x,by:t.y};if(best){const q=best;if(q.t==="a")a={ax:q.x2,ay:q.y2,bx:q.x2,by:q.y2};else if(q.t==="f"){const X=q.pts.map(p=>p.x),Y=q.pts.map(p=>p.y);a={ax:Math.max(...X),ay:q.pts[0].y,bx:q.pts[0].x,by:Math.max(...Y)}}else a=anc(q)}
          labs.push({s:t.s,...a})});
        Z.forEach(q=>labs.push({s:q.c,...anc(q)}));
        labs.forEach(l=>{l.ax=cl(l.ax,W0);l.ay=cl(l.ay,H0);l.bx=cl(l.bx,W0);l.by=cl(l.by,H0)})}}
    if(!d){const r=await DB.get("fichiers",x.rid);if(!r)return null;d=await toData(r.blob);m=await fSize(x.rid,d);if(m.bad)return null/* image illisible : sautée */}
    return {d,m,labs,nums};
  };
  const arrow=(x1,y1,x2,y2)=>{doc.line(x1,y1,x2,y2);const g=Math.atan2(y2-y1,x2-x1),hh=2;doc.setFillColor(239,68,68);doc.triangle(x2,y2,x2-hh*Math.cos(g-.45),y2-hh*Math.sin(g-.45),x2-hh*Math.cos(g+.45),y2-hh*Math.sin(g+.45),"F")};
  const red=()=>{doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setDrawColor(239,68,68);doc.setFillColor(239,68,68);doc.setLineWidth(.3);doc.setTextColor(0,0,0)};
  const unred=()=>{doc.setLineWidth(.2);doc.setDrawColor(0);doc.setTextColor(0,0,0);doc.setFont("helvetica","normal")};
  /* Taille choisie pour chaque photo : p = petit 5 cm, n = normal 8 cm (par défaut), g = grand 12 cm, tg = très grand (toute la largeur) */
  const SZ={p:[50,40],n:[80,60],g:[120,90]};
  const pic=async x=>{const P=await prep(x);if(!P)return;if(x.sz==="tg")return picTG(P);const {d,m}=P,labs=P.labs.sort((p,q)=>p.ay-q.ay);let [mw,mh]=SZ[x.sz]||SZ.n;
    const k=Math.min(mw/m.w,mh/m.h),w=m.w*k,h=m.h*k;need(h+4);doc.addImage(d,"JPEG",M,y,w,h);
    if(labs.length){const tx=M+w+22,tw=TW-w-24;let last=y-10;red();
      labs.forEach(l=>{const px=M+l.ax*k+1.5,py=y+l.ay*k,T=doc.splitTextToSize(String(l.s).replace(/’/g,"'"),tw);let ty=Math.max(py,last+6,y+2);ty=Math.min(ty,y+h);last=ty+(T.length-1)*4.3;
        arrow(tx-2,ty,px,py);T.forEach((ln,n)=>doc.text(ln,tx,ty+1.3+n*4.3))});unred()}
    y+=h+5};
  /* Hauteur approximative de la première photo d'une étape : le titre de l'étape ne reste pas seul en bas de page */
  const firstH=async L=>{const x=(L||[]).find(Boolean);if(!x)return 0;const m=await fSize(x.rid);if(!m)return 0;
    if(x.sz==="tg")return Math.min(m.h*TW/m.w,Math.min(220,PB-M-24))+12;const [mw,mh]=SZ[x.sz]||SZ.n;return Math.min(mw/m.w,mh/m.h)*m.h+4};
  /* Très grand : toute la largeur de la page, commentaires en dessous (centrés sous leur flèche, sans se chevaucher) */
  const picTG=P=>{const {d,m}=P,MH=Math.min(220,PB-M-24),k=Math.min(TW/m.w,MH/m.h),w=m.w*k,h=m.h*k,x0=M+(TW-w)/2;red();
    const rows=[],L=P.labs.sort((p,q)=>p.bx-q.bx).map(l=>{const T=doc.splitTextToSize(String(l.s).replace(/’/g,"'"),Math.min(70,TW)),tw=Math.max(...T.map(t=>doc.getTextWidth(t))),ax=x0+l.bx*k,tx=Math.max(M,Math.min(ax-tw/2,M+TW-tw));return {l,T,tw,ax,tx}});
    L.forEach(o=>{let r=0;for(;r<rows.length;r++){const R=rows[r],up=rows.slice(0,r).flat();if(!R.some(q=>o.tx<q.tx+q.tw+4&&q.tx<o.tx+o.tw+4)&&!up.some(q=>o.ax>q.tx-1&&o.ax<q.tx+q.tw+1))break}(rows[r]=rows[r]||[]).push(o);o.r=r});
    const RH=rows.map(R=>Math.max(...R.map(o=>o.T.length))*4.3+2),off=RH.map((_,i)=>RH.slice(0,i).reduce((a,b)=>a+b,0)),lab=RH.reduce((a,b)=>a+b,0),gapL=lab?7:0;unred();
    need(h+gapL+lab+4);doc.addImage(d,"JPEG",x0,y,w,h);
    if(L.length){red();L.forEach(o=>{const ty=y+h+gapL+off[o.r];arrow(o.ax,ty-1.5,o.ax,y+o.l.by*k+1.2);o.T.forEach((ln,n)=>doc.text(ln,o.tx,ty+2.5+n*4.3))});unred()}
    y+=h+gapL+lab+5};
  /* Plusieurs photos de suite : les petites et normales côte à côte (jusqu'à 3), les grandes et très grandes chacune sur sa ligne */
  /* (fiches simples : leurs photos passent par picR, à droite du texte ou en grand) */
  const pics=async list=>{list=list.filter(Boolean);let run=[];
    const flush=async()=>{const R=run;run=[];if(R.length<2){for(const x of R)await pic(x)}else await grp(R)};
    for(const x of list){if(x.sz==="g"||x.sz==="tg"){await flush();await pic(x)}else run.push(x)}await flush()};
  const grp=async list=>{const per=3;
    for(let i=0;i<list.length;i+=per){const G=(await Promise.all(list.slice(i,i+per).map(async x=>{const P=await prep(x);return P&&Object.assign(P,{sz:x.sz,cap:String(x.cap||"").trim()})}))).filter(Boolean);if(!G.length)continue;
      const n=Math.max(2,G.length),gap=6,cw=(TW-gap*(n-1))/n,MH=n===2?60:48;
      G.forEach(g=>{g.k=Math.min(cw/g.m.w,MH/g.m.h);if(g.sz==="p")g.k=Math.min(g.k,SZ.p[0]/g.m.w,SZ.p[1]/g.m.h);g.w=g.m.w*g.k;g.h=g.m.h*g.k;g.labs.sort((p,q)=>p.bx-q.bx);
        doc.setFont("helvetica","normal");doc.setFontSize(10);g.T=g.labs.map(l=>doc.splitTextToSize(String(l.s).replace(/’/g,"'"),cw));g.lh=g.T.reduce((a,t)=>a+t.length*4.3+2,0)});
      /* texte au-dessus de chaque photo (facultatif) */
      doc.setFont("helvetica","bold");doc.setFontSize(10.5);G.forEach(g=>g.C=g.cap?doc.splitTextToSize(g.cap.replace(/’/g,"'"),cw):[]);const ch=Math.max(...G.map(g=>g.C.length))*4.5;
      const rh=Math.max(...G.map(g=>g.h)),lab=Math.max(...G.map(g=>g.lh)),gapL=lab?7:0;need(ch+(ch?1.5:0)+rh+gapL+lab+4);
      if(ch){doc.setTextColor(0,0,0);G.forEach((g,c)=>g.C.forEach((l,n)=>doc.text(l,M+c*(cw+gap),y+3.6+n*4.5)));y+=ch+1.5}doc.setFont("helvetica","normal");
      G.forEach((g,c)=>{const x0=M+c*(cw+gap);doc.addImage(g.d,"JPEG",x0,y,g.w,g.h);
        if(g.labs.length){red();let ty=y+rh+gapL;g.labs.forEach((l,n)=>{const T=g.T[n];arrow(x0+Math.min(cw-2,Math.max(2,l.bx*g.k)),ty-1.5,x0+l.bx*g.k,y+l.by*g.k+1.2);
            T.forEach((ln,r)=>doc.text(ln,x0,ty+2.5+r*4.3));ty+=T.length*4.3+2});unred()}});
      y+=rh+gapL+lab+5}};
  /* Bloc d'une fiche simple : intitulé, texte puis photos ; l'intitulé et le texte restent ensemble */
  /* Lien vers la procédure liée, en bleu à côté de « Étape N – titre » ou après le texte d'une sous-étape (xe = fin de ce texte) ; touchable dans l'aperçu (PLNK) */
  const plink=(lab,sz,pr,xe)=>{doc.setFont("helvetica","bold");doc.setFontSize(sz);const L=doc.splitTextToSize(String(lab).replace(/’/g,"'"),CW),lw=doc.getTextWidth(L[L.length-1]);
    const t=prTxt(pr).replace(/’/g,"'");doc.setFont("helvetica","normal");doc.setFontSize(10.5);const tw=Math.min(doc.getTextWidth(t),CW);let x=xe?xe+5:M+lw+5;
    if(x+tw>M+CW){y+=4.8;need(4.8);x=M}const tl=doc.splitTextToSize(t,CW)[0];doc.setTextColor(0,102,204);doc.text(tl,x,y);doc.setDrawColor(0,102,204);doc.setLineWidth(.2);doc.line(x,y+.8,x+doc.getTextWidth(tl),y+.8);doc.setTextColor(0,0,0);doc.setDrawColor(0);
    PLNK.push({p:doc.internal.getCurrentPageInfo().pageNumber,x:x-2,y:y-5.5,w:doc.getTextWidth(tl)+4,h:8.5,id:pr.id,W:doc.internal.pageSize.getWidth(),H:doc.internal.pageSize.getHeight()});
    const n=anxN(pr);if(n)ALNK.push({p:pgN(),x,y:y-4.5,w:doc.getTextWidth(tl),h:6,n})};
  const sblk=async(lab,sz,it,gap,ex=0,pr=null)=>{const F0=(it.files||[]).filter(Boolean);NUMT=F0.filter(f=>["seul","num"].includes(annMode(f))).reduce((n,f)=>{const Q=f.shapes||[];return n+Q.length+Math.max(0,...Q.map(q=>q.t==="n"&&+q.n||0))},0);const F=F0.filter(x=>x.pl!=="g"&&x.pl!=="c"),FG=F0.filter(x=>x.pl==="g"),FC=F0.filter(x=>x.pl==="c"),B=F.length>0;/* pl "c" : côte à côte, 3 par ligne sous le texte (menus, Gio 22/12) *//* pl "g" : photo grande, en dessous (choix photo par photo) */if(B)CW=TW-PCW-6;doc.setFont("helvetica","normal");doc.setFontSize(11);
    const t=String(it.t||"").trim(),th=t?doc.splitTextToSize(t.replace(/’/g,"'"),CW).length*4.73+2.5:0;need(Math.min(th+14+ex,PB-M));
    if(B){/* l'étape et sa 1re photo restent ensemble : sinon tout passe à la page suivante */
      const m=await fSize(F[0].rid);if(m){const hh=Math.min(PCW/m.w,60/m.h)*m.h+(String(F[0].cap||"").trim()?6:0)+((F[0].shapes||[]).filter(q=>q.c||(q.t==="t"&&q.s)).length*5)+gap+8;need(Math.min(hh,PB-M))}
      /* « Numéros + légende » : la légende (rond de couleur + nom) s'écrit à gauche, sous le texte de l'étape (idée de Gio 22/12) */
      const LG=[];for(const x of F)if(annMode(x)==="num"){const P=await prep(x,[PCW,60]);if(P){PRC.set(x,P);LGS.add(x);P.nums.filter(p=>String(p.s).trim()).forEach(p=>LG.push("\u0001"+p.n+"\u0001"+String(p.s).trim()))}}
      y+=gap;gap=0;const p0=pgN(),y0=y;await stxt(lab,sz,t,pr);if(LG.length){stext(LG.join("\n"))}const pt=pgN(),yt=y;doc.setPage(p0);y=y0+1;for(const x of F)await picR(x);const pp=pgN(),yp=y;CW=TW;
      if(pt>pp||(pt===pp&&yt>yp)){doc.setPage(pt);y=yt}else{doc.setPage(pp);y=yp}await picRow(FC);for(const x of FG)await picR(x,TW,120,1);return}
    await stxt(lab,sz,t,pr,gap);await picRow(FC);for(const x of FG)await picR(x,TW,120,1)};
  /* photo à droite du texte (option B) : 8 × 6 cm au plus, texte au-dessus, commentaires dessous en rouge avec flèche */
  const PRC=new Map(),LGS=new Set();
  /* photos « côte à côte » : 3 par ligne sur toute la largeur, dans l'ordre ; la 4e passe à la ligne dessous ; une ligne ne se coupe pas entre deux pages */
  const picRow=async L=>{let off=0;for(let i=0;i<L.length;i+=3){const R=L.slice(i,i+3);let hm=0;
    for(const x of R){const P=await prep(Object.assign({},x,{n0:off}),[PRW,60]);if(!P)continue;PRC.set(x,P);off+=P.nums.length;/* numéros à la suite d'une photo à l'autre */const k=Math.min(PRW/P.m.w,60/P.m.h);
      /* hauteur réelle, légendes sur plusieurs lignes comprises : sinon elles sortaient en bas de la page */
      const g=picT(x,P,PRW);hm=Math.max(hm,P.m.h*k+(g.C.length?g.C.length*4.2+1.2:0)+(g.nh?g.nh+5:8))}
    need(hm);const y0=y;let yb=y;for(let j=0;j<R.length;j++){y=y0;await picR(R[j],PRW,60,1,M+j*(PRW+PRG),1);yb=Math.max(yb,y)}y=yb}};
  /* textes d'une photo : C = texte au-dessus, NL = légendes dessous (nh = leur hauteur) */
  const picT=(x,P,W)=>{const cap=String(x.cap||"").trim();doc.setFont("helvetica","bold");doc.setFontSize(9.5);const C=cap?doc.splitTextToSize(cap.replace(/’/g,"'"),W):[];doc.setFont("helvetica","normal");
    doc.setFontSize(11);const NL=(annMode(x)==="seul"||LGS.has(x)?[]:P.nums.filter(p=>String(p.s).trim())).map(p=>Object.assign(p,{T:doc.splitTextToSize(String(p.s).replace(/’/g,"'"),W-7)}));
    return {C,NL,nh:NL.reduce((a,p)=>a+p.T.length*4.73+1.2,0)}};
  const picR=async(x,W=PCW,MH=60,left=0,X0=null,keep=0)=>{const P=PRC.get(x)||await prep(x,[W,MH]);/* numéros sur la photo, commentaires dessous, même taille que le texte de l'étape, en rouge (choix de Gio 21/12, droite et grande) */if(!P)return;if(left)y+=2;const {d,m}=P,k=Math.min(W/m.w,MH/m.h),w=m.w*k,h=m.h*k,X=X0!=null?X0:left?M:M+TW-w,{C,NL,nh}=picT(x,P,W);
    if(!keep&&y+C.length*4.2+h+(nh?nh+3:0)>PB)nextP();
    if(C.length){doc.setFont("helvetica","bold");doc.setFontSize(9.5);doc.setTextColor(0,0,0);const XC=X0!=null||left?X:Math.min(X,M+TW-Math.max(...C.map(l=>doc.getTextWidth(l))));/* photo en hauteur, plus étroite que son texte : le texte ne sort pas de la page */C.forEach(l=>{y+=4.2;doc.text(l,XC,y)});y+=1.2}
    doc.addImage(d,"JPEG",X,y,w,h);y+=h;
    /* numéros de la photo en grand : « 1  commentaire » en dessous, en rouge écriture normale (choix de Gio), numéro dans une pastille rouge */
    if(NL.length){y+=3;NL.forEach(p=>{doc.setFillColor(...nrgb(p.n));doc.circle(X+2.2,y+2.6,2.2,"F");doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(255,255,255);doc.text(String(p.n),X+2.2,y+3.6,{align:"center"});
      doc.setFont("helvetica","normal");doc.setFontSize(11);doc.setTextColor(0,0,0);p.T.forEach((ln,n)=>doc.text(ln,X+6.5,y+3.8+n*4.73));y+=p.T.length*4.73+1.2});doc.setTextColor(0,0,0)}
    PRC.delete(x);y+=5};/* posée : plus besoin de la garder en mémoire */
  const stxt=async(lab,sz,t,pr,gap=0)=>{/* le texte remplit le bas de page ; la photo passe à la page suivante si besoin, à sa taille. ex : garder le titre avec sa 1re sous-étape */
    y+=gap;
    /* sous-étape : toujours « 1.1 – texte » sur la même ligne, écriture normale (Gio 24/12) ; en gras seulement le numéro et un début avec deux-points
       (« Automate : » en bleu, « Si … : » en noir, ou en rouge si c'est un défaut) */
    if(/^\d+\.\d+$/.test(lab)&&t){const L=t.replace(/’/g,"'").split("\n"),f0=L[0].trim(),si=/^(si\b|s'ils?\b)/i.test(f0),m=f0.match(si?/^([^:]{1,80}:)\s*(.*)$/:/^([^:]{1,40}:)\s*(.*)$/);
      const C=!si?BLEU:m&&SIRED.test(m[1])?ROUGE:[0,0,0],W=(x,b,c)=>x.split(/\s+/).filter(Boolean).map(w=>[w,b,c]);
      const xe=rich([[lab,1,BLEU],["–",1,BLEU],...W(m?m[1]:"",1,C),...W(m?m[2]:f0,0,[0,0,0])],M,CW,false);if(pr)plink(lab,sz,pr,xe);y+=1.2;const r=L.slice(1).join("\n");if(r.trim())stext(r);else y+=2.5;return}
    doc.setTextColor(...BLEU);para(lab,sz,true,0);doc.setTextColor(0,0,0);if(pr)plink(lab,sz,pr);y+=1;if(t)stext(t)};
  /* Texte d'une étape (fiche simple) : une ligne qui commence par « Si » / « S'il » est mise en retrait avec un trait gris,
     le début jusqu'aux deux-points en gras ; en rouge si c'est un défaut (défaut, HS, coupé, déclenché, pas, 0 V, infini, nul, ouvert…) */
  const stext=t=>{
    for(const raw of String(t).replace(/’/g,"'").split("\n")){const L=raw.replace(/\s+$/,"");if(!L.trim()){y+=1.5;continue}
      /* ligne qui commence par un numéro (« 2 recherche, entrée APM ») : le numéro dans un rond rouge, comme sur la photo (idée de Gio 21/12) ; « 1.1 » et « 2. » ne comptent pas */
      const nm=L.match(/^\u0001(\d+)\u0001(.*)$/)||NUMT&&L.match(/^\s*(\d{1,2})\s+(?![\d.,:])(\S.*)$/);/* \u0001 : ligne de légende d'une photo « Numéros + légende » */
      if(nm&&(L[0]==="\u0001"||+nm[1]<=NUMT)){const lh=11*.43;need(lh+1.4);y+=.8;const y0=y;
        doc.setFillColor(...nrgb(nm[1]));doc.circle(M+2.2,y0+lh-1.45,2.2,"F");doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(255,255,255);doc.text(nm[1],M+2.2,y0+lh-.45,{align:"center"});doc.setTextColor(0,0,0);
        rich(nm[2].split(/\s+/).map(w=>[w,0,[0,0,0]]),M+6.5,CW-6.5,false);y+=1.2;continue}
      if(!/^\s*(si\b|s'ils?\b)/i.test(L)){if(NUMT&&/\(\d{1,2}\)/.test(L))rich(L.trim().split(/\s+/).map(w=>[w,0,[0,0,0]]),M,CW,false);else para(L,11,false,0);continue}
      const m=L.trim().match(/^([^:]{1,80}:)\s*(.*)$/),pre=m?m[1]:"",rest=m?m[2]:L.trim(),red=SIRED.test(pre||L);
      const C=red?ROUGE:[0,0,0],tok=[];pre.split(/\s+/).filter(Boolean).forEach(w=>tok.push([w,1,C]));rest.split(/\s+/).filter(Boolean).forEach(w=>tok.push([w,0,[0,0,0]]));
      y+=.6;rich(tok,M+5,CW-5,true);y+=.6}
    y+=2.5};
  /* mots [texte, gras, couleur] mis en lignes ; bar : petit trait gris à gauche (lignes « Si ») */
  /* « (2) » au milieu d'une phrase : devient un rond de couleur avec le numéro (si l'étape a une photo en « Numéros seuls », Gio 21/12) */
  const pz=tok=>!NUMT?tok:tok.flatMap(k=>{const m=k[0].match(/^(.*?)\((\d{1,2})\)(.*)$/);if(!m||+m[2]>NUMT)return [k];return [m[1]&&[m[1],k[1],k[2]],[m[2],1,[255,255,255],"n",m[3]]].filter(Boolean)});/* m[3] : ponctuation collée après le rond (« (1), ») */
  const rich=(tok,X0,MW,bar)=>{tok=pz(tok);const lh=11*.43,ww=([w,b,,n,sf])=>{if(n){doc.setFont("helvetica","normal");doc.setFontSize(11);return 5+(sf?doc.getTextWidth(sf):0)}doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(11);return doc.getTextWidth(w)};
    const lines=[[]];let cw=0;const sp=ww([" ",0]);tok.forEach(k=>{const w=ww(k);if(cw&&cw+sp+w>MW){lines.push([]);cw=0}lines[lines.length-1].push(k);cw+=(cw?sp:0)+w});
    lines.forEach(l=>{need(lh+.6);y+=lh;let x=X0;if(bar){doc.setDrawColor(190);doc.setLineWidth(.6);doc.line(M+1.6,y-lh+.9,M+1.6,y+1.3);doc.setLineWidth(.2);doc.setDrawColor(0)}
      /* mots qui se suivent avec le même style : écrits d'un coup (espaces réguliers) */
      const G=[];l.forEach(k=>{const p=G[G.length-1];if(!k[3]&&p&&!p[3]&&p[1]===k[1]&&String(p[2])===String(k[2]))p[0]+=" "+k[0];else G.push(k.slice())});
      G.forEach(k=>{if(k[3]==="n"){doc.setFillColor(...nrgb(k[0]));doc.circle(x+2.8,y-1.45,2.2,"F");doc.setFont("helvetica","bold");doc.setFontSize(8.5);doc.setTextColor(255,255,255);doc.text(k[0],x+2.8,y-.45,{align:"center"});
          if(k[4]){doc.setFont("helvetica","normal");doc.setFontSize(11);doc.setTextColor(0,0,0);doc.text(k[4],x+5.2,y)}x+=ww(k)+(k[4]?.2:0)+sp;return}
        doc.setFont("helvetica",k[1]?"bold":"normal");doc.setFontSize(11);doc.setTextColor(...k[2]);doc.text(k[0],x,y);x+=ww(k)+sp});doc.setTextColor(0,0,0)});return X0+cw};
  const WP=[28,28,30,45,45,28,32];WP.push(TW-WP.reduce((a,b)=>a+b,0));
  const WI=[45,32,28,28,32,28,28];WI.push(TW-WI.reduce((a,b)=>a+b,0));
  let W=WP,HD=PALCOLS;
  const cell=(t,c)=>doc.splitTextToSize(String(t||"").replace(/’/g,"'").replace(/→/g,"->"),W[c]-2);
  const row=(vals,hd)=>{
    doc.setFont("helvetica",hd?"bold":"normal");doc.setFontSize(hd?8:9);
    const L=vals.map((v,c)=>cell(v,c)),lh=hd?3.6:4,h=Math.max(hd?9:7,Math.max(...L.map(a=>a.length))*lh+2.5);
    if(y+h>PB){doc.addPage();y=M;if(!hd){row(HD.map(c=>c[1]),true);doc.setFont("helvetica","normal");doc.setFontSize(9)}}
    let x=M;doc.setDrawColor(120);
    L.forEach((a,c)=>{if(hd)doc.setFillColor(232,232,232);doc.rect(x,y,W[c],h,hd?"FD":"S");x+=W[c]});
    x=M;doc.setTextColor(0,0,0);
    L.forEach((a,c)=>{a.forEach((l,n)=>doc.text(l,x+1,y+3.6+n*lh));x+=W[c]});
    y+=h;
  };
  /* Contenu d'une fiche : la fiche elle-même (an = 0), puis chaque annexe */
  const fiche=async(f,an)=>{
    const PROC=norm(f.categorie).replace(/s$/,"")==="procedure";
    if(PROC||f.simple){/* Procédure, style épuré (choix de Gio 18/12) : titre en gras centré, sans cadre, trait fin dessous ; pas de « Procédures » ;
       équipements remplis (Automate, Génératrice, Moteur, Régulateur, facultatifs) en une ligne grise discrète */
      const T=String(f.titre||"").replace(/’/g,"'");doc.setFont("helvetica","bold");doc.setFontSize(18);doc.setTextColor(...(f.simple?BLEU:[0,0,0]));
      doc.splitTextToSize(T,TW).forEach(l=>{y+=7.7;doc.text(l,M+TW/2,y,{align:"center"})});doc.setTextColor(0,0,0);y+=3.5;doc.setDrawColor(170);doc.setLineWidth(.3);f.simple?doc.line(M-4,y,M+TW+4,y):doc.line(M,y,M+TW,y);doc.setLineWidth(.2);doc.setDrawColor(0);y+=1;
      const EQ=eqTags(f);
      if(EQ.length){doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(110,110,110);doc.splitTextToSize(EQ.join("     ·     ").replace(/’/g,"'"),TW).forEach(l=>{y+=4.8;doc.text(l,M+TW/2,y,{align:"center"})});doc.setTextColor(0,0,0)}
      if(String(f.defaut||"").trim()){doc.setFont("helvetica","bold");doc.setFontSize(11);doc.splitTextToSize(("Défaut : "+f.defaut).replace(/’/g,"'"),TW).forEach(l=>{y+=5.4;doc.text(l,M+TW/2,y,{align:"center"})})}
      y+=8}
    else{para(f.titre,18,true);if(f.categorie)para(f.categorie,10);if(eqTags(f).length)para(eqTags(f).join("   |   "),10)}
    for(const s of expSecs(f)){
      if(!has(s))continue;
      if(s.form==="sign"){
        const D=s.data||{},BH=7+36+2;y+=4;need(BH);para(s.titre,13,true,2);
        [["sigT","Signature du technicien",D.tpre,D.tnom],["sigC","Signature du client",D.cpre,D.cnom]].forEach(([k,t,pr,nm],n)=>{
          const SW=80,x=M+n*90,who=[pr,nm].filter(Boolean).join(" ");doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(0,0,0);
          doc.text(t+(who?" : "+who:""),x,y+4);doc.setDrawColor(120);doc.rect(x,y+6,SW,26);if(k==="sigC"&&!an)sbox(doc,x,y+6,SW,26);if(D[k]){const ih=24,iw=Math.min(SW-2,ih*800/300);doc.addImage(D[k],"PNG",x+(SW-iw)/2,y+7,iw,ih)}});
        y+=36;continue}
      y+=4;need(20);if(!(f.simple&&s.type==="etapes")&&!(PROC&&(s.titre==="Commentaire"||(s.type==="etapes"&&(!String(s.titre||"").trim()||s.titre===TYPES.etapes)))))para(s.titre,13,true,2);
      for(const [l,v] of fdata(s))para(l+" : "+v,11,false,1);
      const SG2=[["sigT","Signature du technicien"],["sigC","Signature du client"]].filter(([k])=>s.data&&s.data[k]);
      if(SG2.length){y+=2;need(38);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.setTextColor(0,0,0);
        SG2.forEach(([k,t],n)=>{const x=M+n*90;doc.text(t,x,y+4);doc.setDrawColor(120);doc.rect(x,y+6,80,28);doc.addImage(s.data[k],"PNG",x+1,y+7,78,26)});y+=38}
      const R=frows(s);if(R.length){y+=1.8;HD=colsOf(s);W=s.form==="impact"?WI:WP;row(HD.map(c=>c[1]),true);R.forEach(r=>row(HD.map(([k])=>r[k]),false));y+=3}
      if(s.texte)para(s.texte,11);for(const [i,it] of s.items.entries()){if(PSTOP&&PSTOP())throw new Error("arrêt");const prOf=o=>o.proc&&S.fiches.find(x=>same(x.id,o.proc)),pr=prOf(it);
        if(it.wl&&WARN[it.wl]&&String(it.wt||"").trim()){const [lab,tc,bg]=WARN[it.wl];doc.setFont("helvetica","bold");doc.setFontSize(10);const L=doc.splitTextToSize((lab+" : "+it.wt).replace(/’/g,"'").replace(/→/g,"->"),TW-6),h=L.length*4.4+3;need(h+3);y+=1;doc.setFillColor(...bg);doc.rect(M,y,TW,h,"F");doc.setTextColor(...tc);L.forEach((l,n)=>doc.text(l,M+3,y+4.6+n*4.4));doc.setTextColor(0,0,0);y+=h+1}
        if(it.c){para("Étape "+(i+1)+" – "+(it.t||"")+prOld(pr),11,true,1);for(const [k,l] of CTLF)if(String(it[k]||"").trim())para(l+" : "+it[k],10,false,1)}
        else if(f.simple){/* Fiche simple : « Étape N – titre » en gras, le texte, les photos en grand, puis les sous-étapes (1.1, 1.2…) */
          /* cadre fin gris autour de chaque étape (choix de Gio 19/12), coupé proprement si l'étape continue page suivante */
          const ti=String(it.ti||"").trim();doc.setFont("helvetica","normal");doc.setFontSize(11);const t0=String(it.t||"").trim(),th0=t0?doc.splitTextToSize(t0.replace(/’/g,"'"),TW).length*4.73+2.5:0;
          y+=i?5:1;need(Math.min(th0+22,PB-M));const p0=doc.internal.getCurrentPageInfo().pageNumber,y0=y;y+=1.5;
          await sblk(f.exp?ti:"Étape "+(i+1)+(ti?" – "+ti:""),12.5,it,0,!(it.files||[]).length&&(it.subs||[]).length?14:0,pr);
          for(const [n,u] of (it.subs||[]).entries())await sblk((i+1)+"."+(n+1),11.5,u,2,0,prOf(u));
          y+=1;const p1=doc.internal.getCurrentPageInfo().pageNumber;doc.setDrawColor(200);doc.setLineWidth(.3);
          for(let q=p0;q<=p1;q++){if(q===p0&&q<p1&&(PEND[q]||PB)<=y0+4)continue;/* rien sur la 1re page : pas de cadre vide */doc.setPage(q);doc.setDrawColor(200);doc.setLineWidth(.3);const a=q===p0?y0:M-3,b=q===p1?y:Math.min(PB,PEND[q]||PB)+3;doc.roundedRect(M-4,a,TW+8,b-a,1.5,1.5,"S")}
          doc.setPage(p1);doc.setLineWidth(.2);doc.setDrawColor(0);continue}
        else if(PROC){/* Procédure : titre d'étape en gras, plus gros, souligné */
          const fh=await firstH(it.files);need(Math.min(fh+10,PB-M));doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(0,0,0);doc.setDrawColor(0);doc.setLineWidth(.3);y+=2;
          doc.splitTextToSize(((i+1)+". "+(it.t||"")+prOld(pr)).replace(/’/g,"'"),TW).forEach(l=>{need(6);y+=5.6;doc.text(l,M,y);doc.line(M,y+1,M+doc.getTextWidth(l),y+1)});
          doc.setLineWidth(.2);y+=3}
        else para((i+1)+". "+it.t+prOld(pr),11);
        if(hasMes(it)){const r=[.22,.18,.2,.16,.14];W=r.map(v=>TW*v);W.push(TW-W.reduce((a,b)=>a+b,0));HD=MESF.concat([["mo","Résultat"]]);row(HD.map(c=>c[1]),true);row(MESF.map(([k])=>it[k]||"").concat([it.mo==="ok"?"OK":it.mo==="nok"?"NOK":""]),false);y+=3}
        const so=String(it.sok||"").trim(),sn=String(it.snok||"").trim();if(it.c){if(so)para("Si bon -> "+so,10,false,1);if(sn)para("Si pas bon -> "+sn,10,false,1);y+=1}else if(so||sn)para([so&&"Si OK -> "+so,sn&&"Si NOK -> "+sn].filter(Boolean).join("     |     "),10);
        await pics(it.files)}
      if(s.type!=="docs")await pics(s.files);
      else for(const x of s.files)para("Document joint : "+x.name,10);
    }
  };
  await fiche(f,0);
  /* chaque annexe commence sur une nouvelle page ; une annexe peut elle-même en ajouter */
  for(let n=0;n<ANX.length;n++){const a=ANX[n];doc.addPage();y=M;a.p=pgN();await fiche(a.f,n+1);a.q=doc.internal.getNumberOfPages()}
  /* repère « Annexe N » en haut à droite de chaque page d'annexe, toujours au même endroit ; dans le PDF enregistré, « Voir annexe N » mène à sa page */
  ANX.forEach((a,n)=>{const t="Annexe "+(n+1);for(let q=a.p;q<=a.q;q++){doc.setPage(q);doc.setFont("helvetica","bold");doc.setFontSize(11);const w=doc.getTextWidth(t)+8,x=M+TW+4-w;
    doc.setFillColor(...BLEU);doc.roundedRect(x,4,w,7,1.5,1.5,"F");doc.setTextColor(255,255,255);doc.text(t,x+w/2,8.9,{align:"center"})}});
  ALNK.forEach(l=>{doc.setPage(l.p);doc.link(l.x,l.y,l.w,l.h,{pageNumber:ANX[l.n-1].p})});
  const NP=doc.internal.getNumberOfPages(),PH=land?210:297,PW=land?297:210;
  for(let n=1;n<=NP;n++){doc.setPage(n);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(120,120,120);doc.text("Page "+n+" / "+NP,PW/2,PH-6,{align:"center"})}
  doc.setTextColor(0,0,0);
  if(toAnx)pvSend(false);
  await dl(pdfName(f),doc.output("blob"));
  if(toAnx&&PV)pvFull(f,PV);
}
/* Bouton « Envoyer » de l'aperçu. Quand la fiche a des procédures liées, le PDF avec annexes est préparé juste après l'aperçu :
   Safari n'autorise le partage que juste après un toucher, il doit donc être prêt avant. */
const pvSend=ok=>{const b=$("#pvSend");b.disabled=!ok;b.textContent=ok?"Envoyer":"Préparation…"};
async function pvFull(f,me){const b=await pdfBlob(f,()=>PV!==me);if(PV!==me)return;/* aperçu refermé entre-temps */
  if(b)me.full=b;else toast("Annexes impossibles à préparer : le PDF sera envoyé sans elles.");pvSend(true)}
/* Aperçu PDF : affiché dans la page, sans rien enregistrer dans Fichiers */
let PDFV=false,PV=null;
let PCA=null;/* photos déjà préparées pendant un export (voir prep) */
let PSTOP=null;/* renvoie true quand le PDF en cours de fabrication ne sert plus (aperçu refermé) : on arrête, le suivant n'attend pas */
/* taille d'une image enregistrée, lue une seule fois (un fichier enregistré ne change jamais) ; d : image déjà chargée */
const FSZ=new Map();
async function fSize(id,d){if(!FSZ.has(id)){if(!d){const r=await DB.get("fichiers",id).catch(()=>null);if(!r)return null;d=await toData(r.blob)}FSZ.set(id,await imgSize(d))}return FSZ.get(id)}
/* Une seule fabrication de PDF à la fois : CAP, PDFV et PREF sont partagés (ex. miniatures de « Nouvelle fiche » en cours pendant qu'on touche un PDF) */
let PDFQ=Promise.resolve();
const pdfRun=fn=>{const p=PDFQ.then(fn);PDFQ=p.catch(()=>{});return p};
/* PDF d'une fiche, gardé en mémoire sans l'afficher (export, partage, miniatures) ; null si impossible */
const pdfBlob=(f,stop)=>pdfRun(async()=>{if(stop&&stop())return null;const enc=PDFV,pref=PREF;PSTOP=stop||null;PDFV=false;CAP=[];PREF=f;
  try{await toPdf();return CAP[0]||null}catch(e){return null}finally{CAP=null;PSTOP=null;PREF=pref;PDFV=enc}});
const viewPdf=()=>pdfRun(async()=>{PDFV=true;try{await toPdf()}finally{PDFV=false}});
const savePdf=()=>pdfRun(toPdf);
const loadJs=u=>new Promise((ok,ko)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
const PJ="js/pdfjs/";
/* outil d'aperçu (pdf.js) : préparé une seule fois, en avance (demarrage.js), et gardé prêt pour tous les aperçus */
let PJP=null;
const pjLoad=()=>PJP||(PJP=(async()=>{
  if(!window.pdfjsLib)await loadJs(PJ+"pdf.min.js");
  const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc=PJ+"pdf.worker.min.js";
  const w=new L.PDFWorker();await w.promise;return w})().catch(e=>{PJP=null;throw e}));
const pjOpen=async b=>{const worker=await pjLoad();return window.pdfjsLib.getDocument({data:new Uint8Array(await b.arrayBuffer()),worker}).promise};
/* pages de l'aperçu effacées, leur mémoire rendue tout de suite */
function pvClear(){const b=$("#pvpages");b.querySelectorAll("canvas").forEach(cvFree);b.innerHTML=""}
/* Netteté sur ordinateur (Gio 30/12) : une page dessinée plus grande que l'écran puis rétrécie par le navigateur devient floue.
   Avec une souris, elle est donc dessinée exactement à la taille affichée. Au doigt (iPhone), toujours en grand, pour zoomer. */
const PVPC=matchMedia("(hover:hover) and (pointer:fine)");
const pvScale=(p,cv,n)=>{const max=n>8?2.5:3.2;/* plus net quand on zoome avec les doigts (Gio 22/12) ; un peu moins pour les longs PDF (mémoire de l'iPhone) */
  if(!PVPC.matches||!cv.clientWidth)return max;
  const e=cv.clientWidth*(window.devicePixelRatio||1),w=p.getViewport({scale:1}).width,z=window.visualViewport?window.visualViewport.scale:1;
  return Math.max(e,Math.min(e*z,w*max))/w};
const pvPage=(p,cv,scale)=>{const vp=p.getViewport({scale});cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);return p.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise};
/* fenêtre agrandie ou zoom changé sur l'ordinateur : les pages sont redessinées à la nouvelle taille, sans bouger */
let PVT=0;
async function pvRedraw(){
  const me=PV;if(!me||!me.ok||!PVPC.matches)return;let pdf=null;me.ok=false;
  try{const L=[...document.querySelectorAll("#pvpages canvas")];pdf=await pjOpen(me.blob);
    for(let i=0;i<L.length;i++){const p=await pdf.getPage(i+1);if(PV!==me)return;
      const o=L[i],k=pvScale(p,o,L.length);if(Math.abs(p.getViewport({scale:k}).width-o.width)<1)continue;
      const c=document.createElement("canvas");await pvPage(p,c,k);if(PV!==me){cvFree(c);return}o.replaceWith(c);cvFree(o)}
  }catch(e){}finally{me.ok=true;if(pdf)pdf.destroy()}
}
const pvLater=()=>{if(!PV||!PVPC.matches)return;clearTimeout(PVT);PVT=setTimeout(()=>{if(PV&&!PV.ok)pvLater();else pvRedraw()},250)};
window.addEventListener("resize",pvLater);if(window.visualViewport)window.visualViewport.addEventListener("resize",pvLater);
async function showPdf(blob,name){
  const me=PV={blob,name};const box=$("#pvpages");pvClear();box.innerHTML='<p class="mut">Préparation de l’aperçu…</p>';openOv("pv");let pdf=null;
  try{
    pdf=await pjOpen(blob);
    if(PV!==me)return;pvClear();
    for(let n=1;n<=pdf.numPages;n++){
      const p=await pdf.getPage(n),cv=document.createElement("canvas"),v1=p.getViewport({scale:1});
      cv.width=v1.width;cv.height=v1.height;if(PV!==me)return;/* la bonne forme tout de suite ; la vraie taille est connue une fois la page posée */
      const LK=QUICK?PLNK.filter(l=>l.p===n):[];
      if(LK.length&&!(SIGPV!=null&&SBOX&&SBOX.p===n)){const w=document.createElement("div");w.className="pvw";w.appendChild(cv);
        LK.forEach(l=>{const z=document.createElement("button");z.className="plk";z.setAttribute("aria-label","Ouvrir la procédure");z.style.cssText=`left:${l.x/l.W*100}%;top:${l.y/l.H*100}%;width:${l.w/l.W*100}%;height:${l.h/l.H*100}%`;z.onclick=()=>goProc(String(l.id));w.appendChild(z)});box.appendChild(w)}
      else if(SIGPV!=null&&SBOX&&SBOX.p===n){const w=document.createElement("div"),z=document.createElement("button"),B=SBOX;w.className="pvw";w.appendChild(cv);
        z.className="sgz";z.style.cssText=`left:${B.x/B.W*100}%;top:${B.y/B.H*100}%;width:${B.w/B.W*100}%;height:${B.h/B.H*100}%`;z.onclick=sigPvGo;w.appendChild(z);box.appendChild(w);sigLu()}else box.appendChild(cv);
      await pvPage(p,cv,pvScale(p,cv,pdf.numPages));
    }
    me.ok=true;sigLu();
  }catch(e){
    if(PV!==me)return;me.url=URL.createObjectURL(blob);
    box.innerHTML=`<iframe src="${me.url}" title="Aperçu PDF" style="width:100%;height:75vh;border:0;background:#fff;border-radius:4px"></iframe>`;if(SIGPV!=null){SIGLU=true;sigLu()}/* secours : le défilement n’est pas connu, on ne bloque pas la signature */
  }finally{if(pdf)pdf.destroy()}/* les pages sont dessinées : on rend la mémoire du document */
}
/* Signature du client : il lit d'abord le document (aperçu PDF de la fiche en cours) jusqu'à la fin, coche « J’ai lu le document », puis il signe (Gio 31/12).
   SIGLU : fin du document atteinte, la case peut être cochée (une feuille d'une page tient à l'écran : c'est la case qui compte).
   Tant que la case n'est pas cochée, ni le bouton ni le cadre du PDF n'ouvrent la signature. SIGOK : il vient de signer */
let SIGPV=null,SIGLU=false,SIGOK=false;
const sigPvShow=v=>{$("#pvs").style.display=v?"":"none";$("#pv").classList.toggle("lire",v)};
/* avancée de la lecture : barre, texte, bouton et cadre du PDF */
function sigLu(){if(SIGPV==null)return;
  const L=document.querySelectorAll("#pvpages canvas"),pret=!!(PV&&PV.ok&&L.length);let v=0;
  if(pret){const a=L[0].getBoundingClientRect().top,b=L[L.length-1].getBoundingClientRect().bottom,h=$("#pvs").getBoundingClientRect().top;
    if(b<=h+40)SIGLU=true;v=Math.max(0,Math.min(1,(h+40-a)/(b-a)))}
  const C=$("#pvsc"),lu=SIGOK||SIGLU&&C.checked,z=document.querySelector("#pvpages .sgz"),B=$("#pvsb");
  $("#pvs").classList.toggle("lu",lu);C.disabled=!SIGLU;$("#pvsl").style.display=SIGOK?"none":"";$("#pvs i").style.width=(SIGLU?100:Math.round(v*100))+"%";
  $("#pvst").textContent=SIGOK?"✓ Document signé":"J’ai lu le document";
  $("#pvsn").textContent=SIGOK?"Touchez votre signature pour la refaire.":lu?"Vous pouvez signer.":SIGLU?"Cochez la case pour signer.":pret?"Faites défiler jusqu’à la fin.":"Préparation du document…";
  B.textContent=SIGOK?"Terminer":"Signer";B.disabled=!lu;B.onclick=SIGOK?pdfClose:sigPvGo;
  if(z){z.classList.toggle("att",!lu);z.textContent=SIGOK?"":lu?"Signer ici":"À lire d’abord"}}
$("#pv").addEventListener("scroll",sigLu,{passive:true});window.addEventListener("resize",sigLu);
let SBOX=null;
/* position du cadre « Signature du client » dans le PDF (en mm), pour le rendre touchable dans l'aperçu */
function sbox(doc,x,y,w,h){if(SIGPV!=null)SBOX={p:doc.internal.getCurrentPageInfo().pageNumber,x,y,w,h,W:doc.internal.pageSize.getWidth(),H:doc.internal.pageSize.getHeight()}}
async function sigClient(i,done){
  isoFlush();
  if(!window.jspdf){toast("Document impossible à afficher : ferme et rouvre le classeur.");return}/* pas de signature sans lecture */
  SIGPV=i;SBOX=null;SIGOK=SIGLU=!!done;$("#pvsc").checked=false;sigPvShow(true);sigLu();
  await pdfRun(async()=>{PREF=E;PDFV=true;try{await toPdf()}catch(e){}finally{PREF=null;PDFV=false}});
  if(SIGPV===i&&!$("#pv").classList.contains("on")){SIGPV=null;sigPvShow(false);toast("Document impossible à afficher : la signature n’est pas ouverte.")}
}
/* ouvre le cadre de signature du client avec ses champs Nom / Prénom */
function sigPvOpen(i){const D=E.sections[i].data||(E.sections[i].data={});sigOpen(i,"sigC");SG.pv=true;$("#sgnom").value=D.cnom||"";$("#sgpre").value=D.cpre||"";$("#sgn").style.display=""}
function sigPvGo(){if(!SIGOK&&!(SIGLU&&$("#pvsc").checked)){toast(SIGLU?"Cochez « J’ai lu le document » pour signer.":"Lisez d’abord le document jusqu’à la fin.");return}const i=SIGPV;SIGPV=null;sigPvShow(false);pdfClose();if(i!=null)sigPvOpen(i)}
function pdfClose(){if(SIGPV!=null){SIGPV=null;sigPvShow(false)}const q=QUICK;if(q)quickEnd();closeOv("pv");
  if(q){let back=null;while(S.back.length){const b=S.back.pop();if(S.fiches.some(x=>same(x.id,b))){back=b;break}}
    if(PV&&PV.url)URL.revokeObjectURL(PV.url);PV=null;pvClear();if(back){openFiche(back);return}S.cur=null;closeSheet();return}if(PV&&PV.url)URL.revokeObjectURL(PV.url);PV=null;pvClear()}
async function pdfSave(){if(PV)await dl(PV.name,PV.full||PV.blob)}
