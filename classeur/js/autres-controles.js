/* Contrôle d'isolement, feuille 2 : partie facultative « Autres contrôles » (demande de Gio 26/12) :
   résistance des bobinages, diodes, entrefer, essai à vide. Rubrique « isoautre », data.on "1" = affichée et dans le PDF.
   Aucune limite n'est écrite ici : elles dépendent de la notice. Le technicien choisit le résultat (champs ar_…).
   Le calcul d'isolement n'est pas touché : isoAutG complète seulement la conclusion quand un de ces contrôles n'est pas bon. */
/* groupe, titre, nom dans une phrase, aide à l'écran */
const ISOAUT=[
["bob","Résistance des bobinages","résistance des bobinages","À mesurer groupe arrêté, bobinages débranchés. Sers-toi de la même méthode pour les trois phases."],
["dio","Diodes","diodes","Écris la valeur lue en test diode, ou « bon »."],
["ent","Entrefer","entrefer","Mesure à quatre endroits, groupe arrêté."],
["ess","Essai à vide","essai à vide","À remplir une fois tout rebranché."]];
/* à ajouter aussi aux feuilles faites avant cette partie, juste avant la conclusion */
function isoAutAdd(f){if(!f||f.iso!==2||f.sections.some(s=>s.form==="isoautre"))return;const i=f.sections.findIndex(s=>s.form==="isoconcl");if(i>=0)f.sections.splice(i,0,newSection("form","Autres contrôles","isoautre"))}
const isoAutD=f=>{const D=isoD(f,"isoautre");return f.iso===2&&D.on==="1"?D:null};
/* contrôles pas bons : [[groupe, nom, résultat]] */
const isoAutBad=f=>{const D=isoAutD(f);return D?ISOAUT.filter(([g])=>!isoOk(D["ar_"+g])).map(([g,,n])=>[g,n,D["ar_"+g]]):[]};
/* écart entre la plus grande et la plus petite valeur : en % de la moyenne (résistances) ou en mm (entrefer) ; seulement si tout est mesuré */
function isoAutEc(D,K,pc){const V=K.map(k=>nb(D[k]));if(V.some(v=>v==null||v<=0))return "";const d=Math.max(...V)-Math.min(...V);
  return pc?"écart "+fr(Math.round(d/(V.reduce((a,b)=>a+b,0)/V.length)*1000)/10)+" %":"écart "+fr(Math.round(d*1000)/1000)+" mm"}
const ISOAUTE=[["a_su","a_sv","a_sw"],["a_eu","a_ev","a_ew"],["a_e12","a_e3","a_e6","a_e9"]];
/* lignes de mesures d'un groupe, pour le PDF */
function isoAutL(D,g){const v=k=>String(D[k]||"").trim(),L=[],set=(t,K,u,e)=>{const P=K.filter(([k])=>v(k)).map(([k,l])=>l+" "+v(k));if(P.length)L.push(t+P.join(" – ")+" "+u+(e?" ("+e+")":""))},un=(k,a,u)=>v(k)?a+v(k)+u:"",ph=c=>["u","v","w"].map(p=>["a_"+c+p,p.toUpperCase()]);
  if(g==="bob"){set("Stator principal : ",ph("s"),"mΩ",isoAutEc(D,ISOAUTE[0],1));const m=[un("a_rp","Rotor principal : "," Ω"),un("a_se","Stator d'excitation : "," Ω")].filter(Boolean);if(m.length)L.push(m.join(" – "));set("Rotor d'excitation : ",ph("e"),"Ω",isoAutEc(D,ISOAUTE[1],1))}
  if(g==="dio"){const m=[un("a_dd","Sens direct : ",""),un("a_di","Sens inverse : ","")].filter(Boolean);if(m.length)L.push(m.join(" – "))}
  if(g==="ent")set("",[["a_e12","12 h :"],["a_e3","3 h :"],["a_e6","6 h :"],["a_e9","9 h :"]],"mm",isoAutEc(D,ISOAUTE[2]));
  if(g==="ess"){const m=[un("a_u",""," V"),un("a_hz",""," Hz"),un("a_n",""," tr/min"),un("a_te","eau "," °C"),un("a_ph","huile "," bar")].filter(Boolean);if(m.length)L.push(m.join(" – "))}
  return L}
/* lignes du tableau du PDF : [titre, mesures, résultat], sans les contrôles laissés vides */
const isoAutR=f=>{const D=isoAutD(f);return D?ISOAUT.map(([g,t])=>[t,isoAutL(D,g),D["ar_"+g]||""]).filter(([,L,r])=>L.length||r):[]};
/* ---- écran ---- */
const isoAutE=(D,n)=>isoAutEc(D,ISOAUTE[n],n<2).replace(/^é/,"É");
function isoAutH(i,D,fl){const F=FORMS.isoautre;
  return `<label style="display:flex;gap:12px;align-items:center;justify-content:flex-start;text-align:left;margin:4px 0;font-weight:600"><input type="checkbox" id="isoauton"${D.on==="1"?" checked":""} onchange="isoAutSet(this,${i})" style="width:26px;height:26px;flex:none"><span>Ajouter d’autres contrôles (bobinages, diodes, entrefer, essai à vide)</span></label>
  <div id="isoautb"${D.on==="1"?"":' style="display:none"'}><p class="mut">Remplis seulement ce que tu as fait : un contrôle laissé vide n’apparaît pas dans le PDF. Compare tes valeurs à la notice, puis choisis le résultat.</p>${ISOAUT.map(([g,t,,h])=>`<div class="pal"><b>${t}</b><p class="mut">${h}</p><div class="g">${fl.filter((x,n)=>F[n][4]===g).join("")}</div>${(g==="bob"?[0,1]:g==="ent"?[2]:[]).map(n=>`<p class="mut" id="isoaute${n}">${isoAutET(D,n)}</p>`).join("")}</div>`).join("")}</div>`}
const isoAutET=(D,n)=>{const e=isoAutE(D,n);return e?["Stator principal : ","Rotor d’excitation : ",""][n]+(n<2?e.replace(/^É/,"é"):e):""};
function isoAutShow(){const D=isoD(E,"isoautre");ISOAUTE.forEach((x,n)=>{const e=document.getElementById("isoaute"+n);if(e)e.textContent=isoAutET(D,n)})}
/* décochée : les valeurs sont gardées, mais ne comptent plus */
function isoAutSet(el,i){E.sections[i].data.on=el.checked?"1":"";document.getElementById("isoautb").style.display=el.checked?"":"none";if(isoNew(E))isoAuto({})}
/* ---- conclusion ----
   G = résultat du calcul d'isolement, rendu tel quel si les autres contrôles sont bons. Sinon la conclusion devient la plus sévère des deux.
   G.anc = au moins un de ces contrôles est non conforme */
function isoAutG(f,G){const B=isoAutBad(f),nc=B.filter(b=>b[2]==="Non conforme").map(b=>b[1]),as=B.filter(b=>b[2]!=="Non conforme").map(b=>b[1]);
  if(!nc.length&&(!as.length||!G.v))return G;/* « à surveiller » attend que l'isolement soit conclu */
  const v=nc.length||G.v==="Non conforme"?"Non conforme":"À surveiller",hd=v==="Non conforme"?"NON CONFORME — "+(G.p===2?"Interdiction de démarrer. ":"Ne pas remettre en service. "):"À SURVEILLER — ",
    ft=(nc.length?" Autres contrôles en défaut : "+nc.join(", ")+".":"")+(as.length?" Autres contrôles à surveiller : "+as.join(", ")+".":""),
    is=t=>{t=t.replace(/^CONFORME — Isolement correct, aucun séchage nécessaire\./,"Isolement correct.").replace(/^CONFORME, mais air humide( — |\.)/,(m,a)=>"Isolement correct, mais air humide."+(a==="."?"":" ")).replace(/^NON CONFORME — (Interdiction de démarrer|Ne pas remettre en service)\. ?/,"Isolement non conforme. ").replace(/^À SURVEILLER — /,"Isolement à surveiller. ");
      return nc.length?t.replace("Faire tourner le groupe à vide 15 à 30 min, régulateur débranché, pour sécher, puis","Sécher à l’air chaud, puis"):t},
    k=G.txt.indexOf("\n"),l1=G.fait.length?k<0?G.txt:G.txt.slice(0,k):"",l2=k<0?"":G.txt.slice(k+1),N=G.N.slice(),rg={"Conforme":0,"À surveiller":1,"Non conforme":2},m=isoD(f,"isoconcl").verdict;
  if(rg[m]<rg[v]&&!N.some(n=>/^La conclusion choisie/.test(n)))N.push("La conclusion choisie en bas (« "+m+" ») est meilleure que les autres contrôles.");
  return {...G,v,c:v==="Non conforme"?"nc":"as",N,anc:nc.length>0,t:hd+is(G.t)+ft,txt:(l1?l1+"\n":"")+(hd+is(l2)+ft).replace(/ {2,}/g," ")}}
/* actions de la liste « À faire » : [clé, à faire, travail fait (2e contrôle)] */
const ISOAUTT={bob:["abob","Chercher le défaut des bobinages : branchements d'abord, puis atelier de bobinage si besoin.","Défaut des bobinages recherché."],
  dio:["adio","Remplacer les diodes en défaut, puis refaire leur contrôle.","Diodes en défaut remplacées."],
  ent:["aent","Contrôler les roulements et le centrage du rotor, puis remesurer l'entrefer.","Roulements et centrage du rotor contrôlés."],
  ess:["aess","Chercher la cause du défaut vu à l'essai à vide, puis refaire l'essai.","Cause du défaut à l'essai à vide recherchée."]};
Object.values(ISOAUTT).forEach(([k,,w])=>{ISOFAIT[k]=()=>w});
function isoAutTd(f,add){const B=isoAutBad(f),as=B.filter(b=>b[2]!=="Non conforme").map(b=>b[1]);
  B.filter(b=>b[2]==="Non conforme").forEach(([g])=>add(ISOAUTT[g][0],ISOAUTT[g][1]));
  if(as.length)add("asur","Comparer à la notice et contrôler de nouveau : "+as.join(", ")+".")}
