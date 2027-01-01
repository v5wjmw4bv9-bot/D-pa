/* ---------- PROGRAMME : dans la page « Variables », onglets « Programme » et « Comparer » (demandé par Gio 01/01) ----------
   Le programme d'automate, exporté en texte, qu'il ouvrait dans le Bloc-notes : combien de fois une variable est utilisée, sur quelles lignes, et ce qui change entre deux programmes.
   Privé comme le tableau Excel : même base (« classeur-variables », voir variables.js), ids « p1 » (ancien) et « p2 » (nouveau). */
let VPR={},VPI=1,VPD=null;/* programmes lus {1: {n: fichier, t: date, L: lignes, N: lignes sans accents, x: lignes recoupées}, 2: …} ; place à remplir ; comparaison déjà faite */
const VPNOM={1:"Programme 1 (ancien)",2:"Programme 2 (nouveau)"},VPERR={illisible:"Ce fichier n’est pas du texte lisible. Exporte le programme en texte ou en XML depuis le logiciel de l’automate.",lourd:"Ce fichier est trop lourd (plus de 30 Mo)."};
/* Texte du fichier, quel que soit l'encodage de Windows. Un fichier qui n'est pas du texte (projet du logiciel, ZIP) est refusé au lieu d'afficher n'importe quoi */
function vpTexte(u){const nul=i=>{let n=0;for(let k=i;k<Math.min(u.length,4000);k+=2)if(!u[k])n++;return n/Math.max(1,Math.min(u.length,4000)/2)},de=(c,f)=>new TextDecoder(c,{fatal:!!f}).decode(u);
  if(u[0]===0xff&&u[1]===0xfe||nul(1)>.4&&nul(0)<.1)return de("utf-16le");if(u[0]===0xfe&&u[1]===0xff)return de("utf-16be");
  if(u[0]===80&&u[1]===75&&u[2]===3||u.subarray(0,4000).includes(0))throw new Error("illisible");
  try{return de("utf-8",true)}catch(e){return de("windows-1252")}}
function vpPret(p){let s=p.x.normalize("NFC"),L=s.split(/\r\n|\r|\n/),x=false;
  /* XML écrit sur une seule ligne : recoupé à chaque balise, les numéros de ligne ne sont alors plus ceux du Bloc-notes */
  if(s.length/L.length>1000&&/></.test(s)){L=s.replace(/></g,">\n<").split(/\r\n|\r|\n/);x=true}
  L=L.map(l=>l.replace(/\t/g,"  ").trimEnd());if(!L[L.length-1])L.pop();return {n:p.n,t:p.t,L,N:L.map(vaN),x}}
async function vpFile(ev){const f=ev.target.files[0],i=VPI;ev.target.value="";if(!f||VAE)return;VAE="Lecture du programme…";renderHome();
  try{if(f.size>3e7)throw new Error("lourd");const p={id:"p"+i,n:f.name,t:Date.now(),x:vpTexte(new Uint8Array(await f.arrayBuffer()))};if(!p.x.trim())throw new Error("illisible");
    await vaTx("readwrite",o=>o.put(p));VPR[i]=vpPret(p);VPD=null;VAM=VAP;toast("Programme importé : "+plural(VPR[i].L.length,"ligne")+".");if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}
  catch(e){toast(e&&VPERR[e.message]||(e&&e.name==="QuotaExceededError"?"Plus assez de place sur l’appareil.":"Ce fichier n’a pas pu être lu."))}
  VAE="";if(S.tst==="v")renderHome()}
let vpArm=0;
async function vpDel(i){if(vpArm!==i){vpArm=i;renderHome();setTimeout(()=>{if(vpArm===i){vpArm=0;if(S.tst==="v")renderHome()}},4000);return}
  vpArm=0;try{await vaTx("readwrite",o=>o.delete("p"+i));delete VPR[i];VPD=null;toast("Programme retiré de cet appareil.")}catch(e){toast("Impossible de retirer le programme.")}renderHome()}
/* les deux importés dans le mauvais ordre */
async function vpInv(){try{await vaTx("readwrite",o=>{const a=o.get("p1"),b=o.get("p2");b.onsuccess=()=>{o.put({...b.result,id:"p1"});o.put({...a.result,id:"p2"})};return b});VPR={1:VPR[2],2:VPR[1]};VPD=null;VAM=VAP}catch(e){toast("Échec de l’enregistrement.")}renderHome()}
const vpDeux=()=>!!(VPR[1]&&VPR[2]);
const vpChoix=()=>[1,2].map(i=>{const p=VPR[i];return `<div class="var"><small>${VPNOM[i]}${p?`<i>${new Date(p.t).toLocaleDateString("fr-FR")}</i>`:""}</small>${p?`<b>${esc(p.n)}</b><p class="mut">${plural(p.L.length,"ligne")}${p.x?" (recoupées : pas les mêmes numéros que dans le Bloc-notes)":""}</p>`:""}<div class="acts"><button${p?"":' class="p"'} onclick="VPI=${i};$('#vpfile').click()">${p?"Remplacer":"Importer"}</button>${p?`<button class="d" onclick="vpDel(${i})">${vpArm===i?"Confirmer ?":"Retirer"}</button>`:""}</div></div>`}).join("");

/* ---------- Où une variable est utilisée ---------- */
const vpEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* le nom exact : M1.2.3 n'est ni dans M1.2.30, ni dans M1.2.3.1, ni dans AM1.2.3, mais bien dans %M1.2.3 ou « M1.2.3. » */
const vpExact=w=>new RegExp("(^|[^a-z0-9_.]|[^a-z0-9_]\\.)("+vpEsc(w)+")(?![a-z0-9_]|\\.[a-z0-9_])","g");
/* un seul mot : lignes où il est exact (k = nombre de fois), et noms plus longs qui le contiennent (pr). Plusieurs mots : lignes qui les ont tous */
function vpCherche(p,q){const W=vaN(q).split(/\s+/).filter(Boolean),out=[],pr=new Set();let k=0;if(!W.length)return {L:out,k,pr};
  const re=W.length===1&&vpExact(W[0]),lg=W.length===1&&new RegExp("[a-z0-9_.]*"+vpEsc(W[0])+"[a-z0-9_.]*","g");
  p.N.forEach((l,i)=>{if(!W.every(w=>l.includes(w)))return;if(!re){out.push(i);return}
    const n=[...l.matchAll(re)].length;if(n){k+=n;out.push(i)}
    if(pr.size<13)for(const m of l.matchAll(lg)){const t=m[0].replace(/^\.+|\.+$/g,"");if(t!==W[0])pr.add(p.N[i].length===p.L[i].length?p.L[i].substr(m.index+m[0].indexOf(t),t.length):t)}});
  return {L:out,k,pr}}
/* ligne très longue : seulement autour du premier mot trouvé */
function vpCourt(s,re){if(s.length<=240)return s;re.lastIndex=0;const m=re.exec(vaN(s)),a=Math.max(0,(m?m.index:0)-80);re.lastIndex=0;return (a?"…":"")+s.slice(a,a+220)+(a+220<s.length?"…":"")}
/* toucher une ligne montre les trois d'avant et d'après */
const vpLigne=(p,i,re)=>`<details><summary><i>${i+1}</i><code>${vaMarq(vpCourt(p.L[i].trim(),re),re)}</code></summary><pre>${p.L.slice(Math.max(0,i-3),i+4).map((l,j)=>{const n=Math.max(0,i-3)+j;return `<span${n===i?' class="on"':""}>${n+1}  ${esc(vpCourt(l,re))}</span>`}).join("")}</pre></details>`;
/* repères d'automate écrits dans le programme (M1.2.3, %MW12, DB3.DBX0.1), avec leur nombre : les plus utilisés d'abord */
function vpTous(p){if(p.r)return p.r;const M=new Map();for(const l of p.L)for(const m of l.matchAll(/(?:^|[^A-Za-z0-9_.])(%[A-Za-z]{1,3}\d+(?:\.\d+)*|[A-Za-z]{1,4}\d+(?:\.[A-Za-z]{0,3}\d+)+)(?![A-Za-z0-9_]|\.[A-Za-z0-9_])/g)){const k=m[1].toUpperCase();M.set(k,(M.get(k)||0)+1)}
  return p.r=[...M].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"fr",{numeric:true}))}
function vpAller(t){S.q=t;$("#q").value=t;VAM=VAP;renderHome();window.scrollTo(0,0)}
const vpSuite=n=>n>VAM?'<div class="acts"><button onclick="VAM+=VAP;renderHome()">Voir la suite</button></div>':"";
function vpHtml(){const P=[1,2].filter(i=>VPR[i]),q=S.q.trim();
  if(!P.length)return '<div class="empty">Importe le programme de l’automate en texte, celui que tu ouvres dans le Bloc-notes.<br>Il reste sur cet appareil.</div>'+vpChoix();
  if(!q){const T=vpTous(VPR[P[P.length-1]]).filter(x=>x[1]>1);/* le plus récent */
    return vpChoix()+(T.length?`<div class="k">Utilisées plusieurs fois${P.length>1?" (programme 2)":""}</div><div class="fli">${T.slice(0,VAM).map(([n,k])=>`<button class="flr" data-v="${esc(n)}" onclick="vpAller(this.dataset.v)"><b>${esc(n)}</b><small>${k} fois</small></button>`).join("")}</div>`+vpSuite(T.length):"")}
  const W=vaN(q).split(/\s+/),seul=W.length===1,re=seul?new RegExp(vpEsc(W[0])+"(?![a-z0-9_]|\\.[a-z0-9_])","g"):new RegExp(W.map(vpEsc).join("|"),"g");
  /* sa description, prise dans le tableau Excel : lignes où ce nom est écrit en entier */
  const D=seul?vaTrouve(q).filter(x=>x[0]<=1).slice(0,3):[];
  const ex=D.map(x=>vaCarte(x,re)).join("")||(seul&&/\d/.test(q)?`<p class="mut van">${VAT.length?"Pas trouvée dans "+(vaSel()?"le mapping choisi.":VAT.length>1?"tes mappings.":"ton mapping."):"Importe aussi ton mapping Excel pour voir sa description ici."}</p>`:"");
  return ex+P.map(i=>{const p=VPR[i],{L,k,pr}=vpCherche(p,q),G=[...pr].slice(0,12);
    return `<div class="var vp"><small>${esc(p.n)}${P.length>1?`<i>${VPNOM[i]}</i>`:""}</small><b>${!L.length?"Pas utilisée":seul?`Utilisée ${k} fois`+(L.length!==k||k>1?`, sur ${plural(L.length,"ligne")}`:""):plural(L.length,"ligne")+(L.length>1?" trouvées":" trouvée")}</b>${G.length?`<p class="mut">Pas comptées : ${G.map(esc).join(" · ")}${pr.size>12?"…":""}</p>`:""}${L.slice(0,VAM).map(n=>vpLigne(p,n,re)).join("")}${vpSuite(L.length)}</div>`}).join("")
    +(seul?'<p class="mut">Une variable écrite dans un commentaire est comptée aussi. Touche une ligne pour voir celles autour.</p>':"")}

/* ---------- Comparer deux programmes ---------- */
/* Différences ligne par ligne, sans tenir compte des espaces : [[lignes enlevées], [lignes ajoutées]] pour chaque endroit qui change.
   Les lignes présentes une seule fois dans chacun servent de repères (rapide même sur un gros programme) ; entre deux repères, plus longue suite commune */
function vpDiff(A,B){const out=[];let R=[],P=[];const fin=()=>{if(R.length||P.length)out.push([R,P]);R=[];P=[]};
  const go=(a,x,b,y)=>{while(a<x&&b<y&&A[a]===B[b]){fin();a++;b++}let f=0;while(x>a&&y>b&&A[x-1]===B[y-1]){x--;y--;f=1}
    if(a===x||b===y){for(;a<x;a++)R.push(a);for(;b<y;b++)P.push(b)}
    else{const C=new Map();for(let i=a;i<x;i++){const c=C.get(A[i]);if(c)c[0]++;else C.set(A[i],[1,i,0,0])}for(let j=b;j<y;j++){const c=C.get(B[j]);if(c){c[2]++;c[3]=j}}
      const U=[...C.values()].filter(c=>c[0]===1&&c[2]===1),T=[],pv=[];/* repères : plus longue suite qui avance dans les deux */
      U.forEach((c,i)=>{let l=0,h=T.length;while(l<h){const m=(l+h)>>1;if(U[T[m]][3]<c[3])l=m+1;else h=m}pv[i]=l?T[l-1]:-1;T[l]=i});
      if(T.length){const K=[];for(let i=T[T.length-1];i>=0;i=pv[i])K.push(U[i]);K.reverse();for(const c of K){go(a,c[1],b,c[3]);fin();a=c[1]+1;b=c[3]+1}go(a,x,b,y)}
      else if((x-a)*(y-b)<=4e6){const n=x-a,m=y-b,w=m+1,M=new Uint16Array((n+1)*w);for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)M[i*w+j]=A[a+i]===B[b+j]?M[(i+1)*w+j+1]+1:Math.max(M[(i+1)*w+j],M[i*w+j+1]);
        let i=0,j=0;while(i<n&&j<m){if(A[a+i]===B[b+j]){fin();i++;j++}else if(M[(i+1)*w+j]>=M[i*w+j+1])R.push(a+i++);else P.push(b+j++)}for(;i<n;i++)R.push(a+i);for(;j<m;j++)P.push(b+j)}
      else{for(;a<x;a++)R.push(a);for(;b<y;b++)P.push(b)}}
    if(f)fin()};
  go(0,A.length,0,B.length);fin();return out}
const vpMotsDe=s=>s.match(/[\p{L}\d_%.]+|[^\s\p{L}\d_%.]/gu)||[];
/* assez de mots en commun : la même ligne, modifiée */
const vpProche=(s,t)=>{const M=x=>vpMotsDe(x).filter(w=>/[\p{L}\d]/u.test(w))/* sans compter := ( ; */,A=M(s),B=M(t),L=B.slice();let n=0;for(const w of A){const i=L.indexOf(w);if(i>=0){n++;L.splice(i,1)}}return 2*n/Math.max(1,A.length+B.length)>=.5};
/* → [{a: ligne du 1, b: ligne du 2}] ; a seul = enlevée, b seul = ajoutée, les deux = modifiée */
function vpComp(){if(VPD)return VPD;const [p,q]=[VPR[1],VPR[2]],cle=L=>L.map(l=>l.replace(/\s+/g," ").trim()),A=cle(p.L),B=cle(q.L),out=[];
  for(const [R,P] of vpDiff(A,B)){let j=0;for(const i of R){if(!A[i])continue;/* ligne vide */let k=-1;for(let m=j;m<Math.min(P.length,j+20);m++)if(B[P[m]]&&vpProche(A[i],B[P[m]])){k=m;break}
      if(k<0){out.push({a:i});continue}for(;j<k;j++)if(B[P[j]])out.push({b:P[j]});out.push({a:i,b:P[k]});j=k+1}
    for(;j<P.length;j++)if(B[P[j]])out.push({b:P[j]})}
  return VPD=out}
/* mots qui changent, surlignés ; c = mots de l'autre ligne */
function vpMarqD(s,t){const A=vpMotsDe(s),B=vpMotsDe(t);let d=0,f=0;while(d<A.length&&d<B.length&&A[d]===B[d])d++;while(f<A.length-d&&f<B.length-d&&A[A.length-1-f]===B[B.length-1-f])f++;
  let h="",pos=0,a=-1,z=0;A.forEach((w,i)=>{const k=s.indexOf(w,pos);if(i===d)a=k;if(i<A.length-f)z=k+w.length;pos=k+w.length});
  if(a<0||z<=a)return esc(s);h=esc(s.slice(0,a))+"<mark>"+esc(s.slice(a,z))+"</mark>"+esc(s.slice(z));return h}
function vcHtml(){if(!vpDeux())return '<div class="empty">Importe deux programmes pour voir ce qui change entre les deux.</div>'+vpChoix();
  const D=vpComp(),W=vaN(S.q).split(/\s+/).filter(Boolean),p=VPR[1],q=VPR[2],un=W.length===1&&/\d/.test(W[0])?new RegExp(vpExact(W[0]).source):null,a=(N,i)=>i!=null&&(un?un.test(N[i]):W.every(w=>N[i].includes(w))),
    L=W.length?D.filter(d=>a(p.N,d.a)||a(q.N,d.b)):D,n=f=>L.filter(f).length,m=n(d=>d.a!=null&&d.b!=null),pl=n(d=>d.a==null),mo=n(d=>d.b==null),e=(k,t)=>k?`${k} ${t}${k>1?"s":""}`:"";
  const c=s=>s.length>400?s.slice(0,400)+"…":s,li=(s,i,k,h)=>`<div class="${k}"><i>${s}${i+1}</i><code>${h}</code></div>`;
  const noms=`<div class="var"><small>${VPNOM[1]}</small><b>${esc(p.n)}</b><small style="margin-top:8px">${VPNOM[2]}</small><b>${esc(q.n)}</b><div class="acts"><button onclick="vpInv()">Inverser</button><button onclick="vaOng('p')">Changer de fichier</button></div></div>`;
  return (W.length?"":noms)+`<p class="mut van">${!D.length?"Les deux programmes sont identiques.":!L.length?"Aucune différence avec ce mot.":[e(m,"modifiée"),e(pl,"ajoutée"),e(mo,"enlevée")].filter(Boolean).join(" · ")}</p>`
    +L.slice(0,VAM).map((d,i)=>{const s=d.a!=null?c(p.L[d.a].trim()):null,t=d.b!=null?c(q.L[d.b].trim()):null,z=(x,y)=>x&&y&&(x.a==null&&y.a==null&&y.b===x.b+1||x.b==null&&y.b==null&&y.a===x.a+1),sf=i+1<VAM&&z(d,L[i+1]);/* lignes ajoutées (ou enlevées) à la suite : un seul cadre */
      return (i&&z(L[i-1],d)?"":`<div class="var vd"><small>${s==null?(sf?"Ajoutées":"Ajoutée"):t==null?(sf?"Enlevées":"Enlevée"):"Modifiée"}</small>`)+(s!=null?li("− ",d.a,"mo",t!=null?vpMarqD(s,t):esc(s)):"")+(t!=null?li("+ ",d.b,"pl",s!=null?vpMarqD(t,s):esc(t)):"")+(sf?"":"</div>")}).join("")+vpSuite(L.length)}
