/* Contrôle d'isolement, feuille 2 : page « Diodes tournantes et entrefer » du modèle « Contrôle d'isolement 2 » (essai, Gio 31/12) ; case au-dessus de la conclusion, décochée au départ (Gio : « en option »). La feuille habituelle n'a ni la case ni la page.
   Rubrique « isodio », tout dans data : on, nb (6 ou 12), p1… (sens passant, V), b1… (sens bloquant), r1… (OK / HS), v / vr (varistance),
   a1-a4 / ar (entrefer rotor / stator, mm), x1-x4 / xr (excitatrice), obs. m… = résultat choisi à la main.
   Chiffres lus dans les notices : Stamford (0,3 à 0,9 V en direct, au moins 20 MΩ en inverse, varistance plus de 100 MΩ, jeu de six diodes à changer) ;
   Leroy-Somer et Mecc Alte ne donnent aucune valeur en volts (la diode doit passer dans un seul sens). Entrefer : seule la notice 5382 (LSA 52.3 / 53.2 / 54.2) donne une tolérance. */
const dioS=f=>f.sections.find(s=>s.form==="isodio"),dioOn=f=>f.iso===2&&!!dioS(f)&&dioS(f).data.on==="1";
/* choix courts : ils tiennent dans la case de l'iPhone et disent lequel est normal (Gio 01/01) */
const DIOB=[["","—"],["OL","OL : bon"],["P","Passe : HS"],["C","Coupée : HS"]],DIOV=[["","—"],["OL","OL : bon"],["P","Passe : HS"],["B","Abîmée : HS"],["A","Aucune"]],DIOR=[["","—"],["OK","OK"],["HS","HS"]],DIOE=[["","—"],...["Conforme","À surveiller","Non conforme"].map(x=>[x,x])];
const DIOPT=["Haut","Droite","Bas","Gauche"],dioTyp=f=>String(isoD(f,"isoident").type||""),dioStam=f=>isoD(f,"isoident").constr==="stam";
/* 12 diodes (6 + 6) : LSA 49.3, LSA 50.2 et TAL 049 ; 6 (3 + 3) pour les autres */
const dioNb=f=>+dioS(f).data.nb||(isoD(f,"isoident").constr==="ls"&&/49[.,]3|50[.,]2|tal ?0?49/i.test(dioTyp(f))?12:6);
const dioTol=f=>isoD(f,"isoident").constr==="ls"&&/5(2[.,]3|3[.,]2|4[.,]2)/.test(dioTyp(f));
/* résultat calculé ; "" = pas assez de mesures, ou au technicien de juger */
function dioCalc(D,n){const p=nb(D["p"+n]),b=D["b"+n];if(b==="P"||b==="C"||(p!=null&&p<=0))return "HS";return p==null?"":p<.3||p>.9?"?":b==="OL"?"OK":""}
const dioAuto=(f,k)=>{const D=dioS(f).data;if(k==="vr")return D.v==="OL"?"OK":D.v==="P"||D.v==="B"?"HS":"";if(k==="ar"||k==="xr"){const e=dioEnt(f,k[0]);return e&&e.n===4&&e.tol!=null?(e.ec<=e.tol+1e-9?"Conforme":"Non conforme"):""}
  const r=dioCalc(D,k.slice(1));return r==="?"?(dioStam(f)&&nb(D["p"+k.slice(1)])<=3?"HS":""):r/* plus de 3 V : erreur de saisie ou d'unité, jamais un HS automatique */};
/* moyenne et plus grand écart ; tolérance rotor / stator : courbe de la notice 5382 (20 % jusqu'à 3 mm, 15 % de 4 à 12, 10 % au-dessus de 18, paliers entre) */
function dioEnt(f,k){const D=dioS(f).data,V=[1,2,3,4].map(n=>nb(D[k+n])).filter(v=>v!=null&&v>0);if(!V.length)return null;const m=V.reduce((a,b)=>a+b,0)/V.length;
  return {n:V.length,m,ec:Math.max(...V.map(v=>Math.abs(v-m))),tol:k==="a"&&dioTol(f)?(m<=3?.2*m:m<4?.6:m<=12?.15*m:m<=18?1.8:.1*m):null}}
const dioKeys=f=>[...Array(dioNb(f)).keys()].map(n=>"r"+(n+1)).concat("vr",...["a","x"].filter(k=>dioEnt(f,k)).map(k=>k+"r"));
function dioBilan(f){const D=dioS(f).data,K=dioKeys(f).filter(k=>!(k==="vr"&&D.v==="A")),R=K.map(k=>D[k]||"");return R.some(r=>r==="HS"||r==="Non conforme")?"Non conforme":R.some(r=>!r)?"":R.includes("À surveiller")?"À surveiller":"Conforme"}
/* place de la case et de la rubrique : juste avant la conclusion */
const dioPos=f=>f.sections.findIndex(x=>/^(isodio|isoconcl|sign)$/.test(x.form||"")),dioCase=()=>!dioS(E)?"":`<div class="edsec"><label style="display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;font-weight:600"><input type="checkbox" id="dioon"${dioOn(E)?" checked":""} onchange="dioSet(this)" style="width:26px;height:26px;flex:none"><span>Contrôler aussi les diodes, la varistance et l’entrefer (page 2)</span></label></div>`;
function dioAdd(f){const s=newSection("form","Diodes tournantes et entrefer","isodio"),k=dioPos(f);f.sections.splice(k<0?f.sections.length:k,0,s)}
function dioSet(el){const s=dioS(E);if(!s)return;s.data.on=el.checked?"1":"";edHtml();if(el.checked){const h=document.getElementById("isodio");if(h)h.scrollIntoView({block:"start"})}}
/* résultats remplis tout seuls ; un choix à la main est gardé, sauf s'il est meilleur que le calcul */
function dioMaj(){if(!E||!dioOn(E))return;const D=dioS(E).data;["ar","xr",...dioKeys(E)].forEach(k=>{const a=dioAuto(E,k);if(!D["m"+k]||a==="HS"||a==="Non conforme")D[k]=a||(D["m"+k]?D[k]:"");if(a==="HS"||a==="Non conforme")delete D["m"+k];const e=document.querySelector(`#isodio [data-k="${k}"]`);if(e)e.value=D[k]||""});
  ["a","x"].forEach(k=>{const e=document.getElementById("dioe-"+k);if(e)e.textContent=dioEntT(E,k)});dioAideMaj();const b=document.getElementById("diob");if(b)b.innerHTML=dioBilH(E)}
document.addEventListener("change",e=>{const t=e.target;if(!E||!t.closest||!t.closest("#isodio"))return;const k=t.dataset.k||"",D=dioS(E).data;if(/^([avx]r|r\d+)$/.test(k)){if(t.value)D["m"+k]=1;else delete D["m"+k]}if(k==="nb"){edHtml();return}dioMaj()});
/* phrase sous chaque diode : ce qui manque pour que le résultat se mette tout seul, ou pourquoi il est mauvais (Gio 01/01) */
function dioAide(f,n){const D=dioS(f).data,t=String(D["p"+n]||"").trim(),p=nb(t),b=D["b"+n];
  if(b==="P")return "HS : le courant passe aussi dans le sens bloquant, la diode est en court-circuit.";if(b==="C")return "HS : le courant ne passe dans aucun sens, la diode est coupée.";
  if(p==null)return b==="OL"?"Il manque le sens passant.":"";if(p<=0)return "HS : court-circuit.";
  if(p<.3||p>.9)return p<=3&&dioStam(f)?"HS : "+t+" V, la notice Stamford demande 0,3 à 0,9 V.":"⚠ "+t+" V : pas normal, il faut entre 0,3 et 0,9 V. "+(p>=300&&p<=900?"Ton appareil est sans doute en mV : écris "+fr(p/1000)+".":"Vérifie la valeur et refais la mesure.");
  return b!=="OL"?"Il manque le sens bloquant : inverse les deux pointes, puis choisis ce que tu lis.":D["mr"+n]&&D["r"+n]==="HS"?"Les deux sens sont bons, mais tu as choisi HS. Remets « — » pour revenir au calcul.":"✓ Les deux sens sont bons."}
const dioCoul=t=>/^(HS|⚠)/.test(t)?"#f87171":t[0]==="✓"?"#4ade80":"#fbbf24";
function dioAideMaj(){document.querySelectorAll("#isodio [data-aide]").forEach(e=>{const t=dioAide(E,+e.dataset.aide);if(e.textContent!==t){e.textContent=t;e.style.color=dioCoul(t)}})}
/* réaction dès la frappe, sans attendre la sortie de la case ; « 0 » ou « 0, » = frappe pas finie */
document.addEventListener("input",e=>{const t=e.target,k=t.dataset&&t.dataset.k||"";if(!E||!/^p\d+$/.test(k)||!t.closest("#isodio")||/^0?[.,]?0*$/.test(t.value.trim())&&t.value.trim())return;if(dioCalc(dioS(E).data,k.slice(1))==="OK")dioMaj();else dioAideMaj()});
const dioEntT=(f,k)=>{const e=dioEnt(f,k),r=x=>fr(Math.round(x*100)/100);return e?`Moyenne ${r(e.m)} mm, plus grand écart ${r(e.ec)} mm (${fr(Math.round(e.ec/e.m*100))} %)`+(e.tol!=null?`, permis ${r(e.tol)} mm`:"")+(e.n<4?". Il faut 4 points.":""):""};
function dioBilH(f){const D=dioS(f).data,b=dioBilan(f),col={"Non conforme":"#b91c1c","À surveiller":"#b45309",Conforme:"#15803d"}[b]||"var(--line)";
  return `<div style="border-left:5px solid ${col};padding:6px 10px;margin:8px 0;font-weight:600">${b?"Résultat de cette page : "+b:"Résultat de cette page : il reste des contrôles à remplir."}</div>`}
function dioH(i,D){const N=dioNb(E),L=(k,l,h,w)=>`<div class="fl${w?" w":""}"><span>${l}</span>${h}</div>`,I=(k,ex)=>`<input inputmode="decimal"${ex?` placeholder="${ex}"`:""} data-s="${i}" data-d="1" data-k="${k}" value="${esc(D[k]||"")}" oninput="ein(this)">`;
  const ent=(k,t)=>`<div class="pal"><b>${t}</b><div class="g">${DIOPT.map((p,n)=>L("",p+" (mm)",I(k+(n+1)))).join("")}${L("","Résultat",isoSelH(i,k+"r",D[k+"r"],DIOE),1)}</div><p class="mut" id="dioe-${k}">${esc(dioEntT(E,k))}</p></div>`;
  return `<div id="isodio" class="isoed"><b>Diodes tournantes et entrefer</b><p class="mut">Machine arrêtée et consignée. Débranche les diodes avant de les mesurer, multimètre sur « test diode ».</p><p class="mut">« OK » se met tout seul quand les deux sens sont remplis et bons : <b>0,3 à 0,9 V</b> dans le sens passant, <b>OL</b> dans l’autre sens (le courant ne passe pas).</p>
  <div class="g">${L("","Nombre de diodes",isoSelH(i,"nb",String(N),[["6","6 (3 + et 3 −)"],["12","12 (6 + et 6 −)"]]),1)}</div>`
  +[...Array(N).keys()].map(n=>{const k=n+1;return `<div class="pal"><b>Diode D${k} (pont ${n<N/2?"+":"−"})</b><div class="g">${L("","Sens passant (V)",I("p"+k,"ex : 0,5"))}${L("","Sens bloquant",isoSelH(i,"b"+k,D["b"+k],DIOB))}${L("","Résultat",isoSelH(i,"r"+k,D["r"+k],DIOR),1)}</div><p class="mut" data-aide="${k}" style="margin:6px 0 0;color:${dioCoul(dioAide(E,k))}">${esc(dioAide(E,k))}</p></div>`}).join("")
  +`<div class="pal"><b>Varistance</b><div class="g">${L("","Dans les 2 sens",isoSelH(i,"v",D.v,DIOV))}${L("","Résultat",isoSelH(i,"vr",D.vr,DIOR))}</div></div>`
  +`<p class="mut">Entrefer : facultatif. Mesure 4 points, à 90° l’un de l’autre. ${dioTol(E)?"Tolérance de la notice Leroy-Somer appliquée. Machine à deux paliers : la notice dit que ce contrôle n’est pas nécessaire.":"Je n’ai pas de tolérance pour ce modèle : choisis toi-même le résultat."}</p>`+ent("a","Entrefer alternateur (rotor / stator)")+ent("x","Entrefer excitatrice")
  +`<div class="g">${L("","Observations de cette page",`<textarea data-s="${i}" data-d="1" data-k="obs" oninput="ein(this)" style="min-height:80px" spellcheck="true" lang="fr">${esc(D.obs||"")}</textarea>`,1)}</div><div id="diob">${dioBilH(E)}</div></div>`}
/* dessin pour le client : alternateur vu de face, entrefer agrandi, points de mesure 1 à 4 */
function dioDess(doc,y,H,tx,wr){const cx=48,cy=y+H/2,R=H/2-5;doc.setDrawColor(60);doc.setLineWidth(.3);doc.rect(12,y,186,H);
  doc.setFillColor(203,213,225);doc.circle(cx,cy,R,"FD");doc.setFillColor(254,240,138);doc.circle(cx,cy,R*.72,"FD");doc.setFillColor(147,197,253);doc.circle(cx,cy,R*.58,"FD");doc.setFillColor(255,255,255);doc.circle(cx,cy,R*.13,"FD");
  tx("ROTOR",cx,cy-R*.27,true,9,1);tx("STATOR",cx,cy+R*.92,true,8,1);
  const g=R*.65;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([a,b],n)=>{doc.setFillColor(185,28,28);doc.circle(cx+a*g,cy+b*g,1.9,"F");tx(String(n+1),cx+a*g,cy+b*g+1.1,true,8,1,[255,255,255])});
  const X=94,L=[[.86,"Stator","partie fixe, autour (gris)",-.75],[.65,"Entrefer","espace d'air entre le rotor et le stator (jaune)",-.5],[.44,"Rotor","partie qui tourne, au centre (bleu)",-.4]];doc.setLineWidth(.25);
  L.forEach(([r,t,d,k],n)=>{const yy=y+7+n*6.2,an=k,px=cx+R*r*Math.cos(an),py=cy+R*r*Math.sin(an);doc.setDrawColor(90);doc.line(X-2,yy-1.1,px,py);doc.setFillColor(60,60,60);doc.circle(px,py,.5,"F");tx(t+" :",X,yy,true,9);tx(d,X+doc.getTextWidth(t+" : ")+.5,yy,false,9)});
  wr("Points de mesure : 1 haut, 2 droite, 3 bas, 4 gauche. L'entrefer doit être régulier tout autour : un écart trop grand entre les points veut dire que le rotor n'est pas bien centré. Dessin de principe, pas à l'échelle.",100,false,9).forEach((l,n)=>tx(l,X,y+28+n*4.2,false,9))}
/* page du PDF, même style que la première ; hauteur des lignes calculée pour que la page soit bien remplie */
function dioPage(doc,f){const FIN=284,N=dioNb(f)+1+(["a","x"].filter(k=>dioEnt(f,k)).length),seul=N===dioNb(f)+1;let e,o;
  for(o of [{sh:22,dh:50},{sh:18,dh:44},{sh:16,dh:40}]){e=dioDraw(pdfNew(),f,{...o,rh:5,oh:10});if(e<=FIN)break}
  const rh=Math.max(5,Math.min(seul?11:8.5,5+(FIN-e)/N));return dioDraw(doc,f,{...o,rh,oh:Math.max(10,Math.min(seul?80:45,10+FIN-e-(rh-5)*N)),fin:FIN})}
/* o : hauteur des lignes, des observations, du dessin, des signatures ; fin : observations trop longues = observations et signature sur une page de plus */
function dioDraw(doc,f,{rh:RH,oh:OH,dh,sh,fin}){symText(doc);const M=12,TW=186,D=dioS(f).data,ID=isoD(f,"isoident"),SG=isoD(f,"sign"),N=dioNb(f),st=dioStam(f),mm=x=>fr(Math.round(x*100)/100),COL={HS:[185,28,28],"Non conforme":[185,28,28],"À surveiller":[194,120,3],OK:[21,128,61],Conforme:[21,128,61]};
  const cl=t=>String(t==null?"":t).replace(/[’‘]/g,"'"),tx=(t,x,y,b,z,al,c)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(z);doc.setTextColor(...(c||[0,0,0]));doc.text(cl(t),x,y,al?{align:"center"}:{})},wr=(t,w,b,z)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(z);return doc.splitTextToSize(cl(t),w)};
  doc.setDrawColor(60);doc.setLineWidth(.3);let y=9;const HC=[44,98,44];let x=M;HC.forEach(w=>{doc.rect(x,y,w,13);x+=w});doc.setFont("helvetica","bold");doc.setFontSize(16);doc.setTextColor(37,99,235);brand(doc,M+5,y+8.5);
  tx("DIODES TOURNANTES",105,y+5.6,true,12.5,1);tx(dioEnt(f,"a")||dioEnt(f,"x")?"ET ENTREFER ALTERNATEUR":"ALTERNATEUR",105,y+10.6,true,12.5,1);tx("Date : "+(SG.date?fval("d",SG.date):"___/___/______"),M+164,y+8,true,10.5,1);y+=17.5;
  /* client et alternateur pas répétés : ils sont en page 1 (Gio 31/12 : « on peut tout enlever ») */
  const tab=(t,W,H,R,rh)=>{y+=7.5;tx(t,M,y,true,11);y+=2.2;const HL=H.map((c,i)=>wr(c,W[i]-3,true,9)),hh=Math.max(...HL.map(a=>a.length))*3.5+3;let xx=M;HL.forEach((a,i)=>{doc.setFillColor(229,231,235);doc.rect(xx,y,W[i],hh,"FD");a.forEach((l,n)=>tx(l,xx+W[i]/2,y+hh/2+1.1-(a.length-1)*1.75+n*3.5,true,9,1));xx+=W[i]});y+=hh;
    R.forEach(r=>{xx=M;r.forEach((v,i)=>{doc.rect(xx,y,W[i],rh);const c=COL[v];tx(v,i?xx+W[i]/2:xx+2,y+rh/2+1.1,!!c,9,i?1:0,c);xx+=W[i]});y+=rh})},note=t=>{wr(t,TW,false,7.5).forEach(l=>{y+=3.4;tx(l,M,y,false,7.5,0,[90,90,90])})};
  const B={OL:"OL",P:"Passant",C:"OL (coupée)"},VV={OL:"OL",P:"Passant",B:"Abîmée",A:"Absente"};
  tab("Contrôle des diodes tournantes (pont redresseur)",[60,42,42,42],["Diode","Sens passant (V)","Sens bloquant","Résultat"],[...Array(N).keys()].map(n=>["Diode D"+(n+1)+" (pont "+(n<N/2?"+":"-")+")",D["p"+(n+1)],B[D["b"+(n+1)]]||"",D["r"+(n+1)]||""]),RH);
  y+=5;tx("Valeurs attendues :",M,y,true,9);tx(st?"diode 0,3 à 0,9 V dans le sens passant, OL dans l'autre sens (≥ 20 MΩ).":"la diode passe dans un seul sens, OL dans l'autre.",M+33,y,false,9);y+=.6;note("OL = le multimètre indique que le courant ne passe pas. "+({stam:"En cas de défaut : remplacer le jeu complet de six diodes (notice Stamford).",ls:"En cas de défaut : remplacer le pont de diodes (notice Leroy-Somer).",mecc:"En cas de défaut : remplacer le pont complet (conseil de la notice Mecc Alte)."}[ID.constr]||"En cas de défaut : suivre la notice du constructeur."));
  tab("Contrôle de la varistance (protège les diodes des surtensions)",[60,42,42,42],["Composant","Mesure (2 sens)","Valeur attendue","Résultat"],[["Varistance",VV[D.v]||"",D.v==="A"?"–":"OL"+(st?" (> 100 MΩ)":""),D.v==="A"?"–":D.vr||""]],RH);
  const EN=[["a","Alternateur (rotor / stator)"],["x","Excitatrice"]].map(([k,t])=>[k,t,dioEnt(f,k)]).filter(a=>a[2]);
  if(EN.length){tab("Contrôle de l'entrefer (mm)",[44,18,18,18,18,18,28,24],["Mesure","1 Haut","2 Droite","3 Bas","4 Gauche","Moyenne","Plus grand écart","Résultat"],EN.map(([k,t,e])=>[t,...[1,2,3,4].map(n=>D[k+n]),mm(e.m),mm(e.ec)+" ("+Math.round(e.ec/e.m*100)+" %)",D[k+"r"]||""]),RH);
    const e=dioEnt(f,"a");note("Mesure en 4 points, à 90° l'un de l'autre."+(e&&e.tol!=null?" Écart permis pour l'alternateur : "+mm(e.tol)+" mm (notice Leroy-Somer LSA 52.3 / 53.2 / 54.2).":""));y+=4;dioDess(doc,y,dh,tx,wr);y+=dh}
  const b=dioBilan(f);if(b){y+=7.5;tx("Résultat :",M,y,true,11);doc.setFontSize(11);tx(b,M+doc.getTextWidth("Résultat : ")+.5,y,true,11,0,COL[b])}
  const O=wr(String(D.obs||"").trim(),TW-8,false,9),oh=Math.max(OH,O.length*4.2+4);if(fin&&y+19.2+oh+sh>fin+.5){doc.addPage();y=8}y+=7.5;tx("Observations :",M,y,true,11);y+=2.2;doc.rect(M,y,TW,oh);O.forEach((l,n)=>tx(l,M+4,y+4.8+n*4.2,false,9));y+=oh+7;return isoSig(doc,f,y,sh,(t,x,yy,b,z)=>tx(t,x,yy,b,z))}
