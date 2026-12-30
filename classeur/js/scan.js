/* ---------- SCAN : des photos de feuilles deviennent un PDF pleine page, léger (demandé par Gio 30/12) ----------
   Pour renvoyer les schémas annotés à la main après une mise en service.
   Chaque photo : bords de la feuille trouvés tout seuls (4 coins à déplacer si besoin), feuille redressée, fond blanchi (couleurs du stylo gardées).
   Les scans restent dans le classeur (Gio 30/12) : S.listes.scans = [ { id, n: nom, d: date, c: client (norm du nom, vide = à ranger), ids: [id des pages dans « fichiers »], sh: [cadres rouges de chaque page], seulement s'il y en a } ], donc compris dans l'export / l'import.
   Seule la page finie est gardée (environ 0,4 Mo), pas la photo d'origine : on peut encore la recadrer, mais pas retrouver ce qui a été coupé avant. */
const SCSRC=3200,SCPX=2600,SCQ=.6;/* photo gardée pour recadrer ; plus grand côté d'une page ; qualité JPEG */
let SCC="",SCO=null,SCN=[],SCK=null,SCB=false;/* client du scan ; scan ouvert (son id) ; ses pages {id (dans « fichiers », vide = à enregistrer),src,q (coins, de 0 à 1, dans le sens de la montre),r (quarts de tour),blob,w,h,u,sh (cadres rouges),vb et vu (page avec ses cadres)} ; coins en cours de réglage ; travail en cours */
const SCALL=[[0,0],[1,0],[1,1],[0,1]];
const scImg=b=>new Promise((ok,ko)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("photo illisible"))};i.src=u});
/* pixels d'une image, plus grand côté = max */
function scPix(im,max){const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
  const g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height);cvFree(c);return d}
const scAire=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
/* les 4 coins forment bien une feuille (ni croisés, ni aplatis) */
const scOk=q=>q.every((b,i)=>{const a=q[(i+3)%4],c=q[(i+1)%4];return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>.004});
/* Cherche la feuille : une zone sans bord net à l'intérieur (une ombre est progressive, le bord du papier est net), ou plus claire que la table.
   Plusieurs réglages sont essayés ; gagne la zone dont le tour est le plus net (feuille plus claire dedans que juste dehors, sur ses 4 côtés). En cas de doute, toute la photo est gardée (jamais de morceau coupé au hasard). */
function scCoins(im){
  const {width:W,height:H,data:D}=scPix(im,260),N=W*H,X=i=>i%W,Y=i=>(i/W)|0,V=[-1,1,-W,W,-W-1,-W+1,W-1,W+1];
  /* les traits fins et le texte sont effacés (point le plus clair autour, deux fois) */
  let L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=(D[i*4]*3+D[i*4+1]*6+D[i*4+2])/10;
  const bord=i=>{const x=X(i),y=Y(i);return x<1||y<1||x>W-2||y>H-2},vois=(A,f)=>{const R=A.slice();for(let i=0;i<N;i++)if(!bord(i)){let m=A[i];for(const v of V)m=f(m,A[i+v]);R[i]=m}return R};
  L=vois(vois(L,Math.max),Math.min);
  const G=new Float32Array(N);for(let i=0;i<N;i++)G[i]=bord(i)?1e9:Math.hypot(L[i+1]-L[i-1],L[i+W]-L[i-W])/Math.max(40,L[i])*100;
  const C=new Float32Array(N);for(let i=0;i<N;i++){const a=D[i*4],b=D[i*4+1],c=D[i*4+2],M=Math.max(a,b,c);C[i]=(M-Math.min(a,b,c))/Math.max(30,M)}
  /* part du tour où l'intérieur est nettement plus clair que l'extérieur ; feuille coupée par le bord de la photo : on ne sait pas, compté à moitié */
  const tour=q=>{const p=q.map(c=>[c[0]*W,c[1]*H]);let s=0,min=1;for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=(a[0]-b[0])/l;let n=0;
      for(let t=1;t<30;t++){const x=a[0]+(b[0]-a[0])*t/30,y=a[1]+(b[1]-a[1])*t/30,pt=d=>{const u=Math.round(x+nx*d-.5),v=Math.round(y+ny*d-.5);return u<1||v<1||u>W-2||v>H-2?-1:v*W+u},i=pt(-2),o=pt(4);
        n+=o<0||i<0?.5:L[i]>L[o]*1.1?1:0}
      s+=n/29/4;min=Math.min(min,n/29)}return s*.6+min*.4};
  const tri=L.slice().sort(),trC=C.slice().sort(),P=new Int32Array(N);let best=null;
  const essai=f=>{const m=new Uint8Array(N);for(let i=0;i<N;i++)m[i]=!bord(i)&&f(i)?1:0;
    for(let s=0;s<N;s++){if(m[s]!==1)continue;let n=0,a=0;P[n++]=s;m[s]=2;let tl=s,tr=s,br=s,bl=s;
      while(a<n){const i=P[a++],x=X(i),y=Y(i);if(x+y<X(tl)+Y(tl))tl=i;if(x+y>X(br)+Y(br))br=i;if(x-y>X(tr)-Y(tr))tr=i;if(x-y<X(bl)-Y(bl))bl=i;
        for(let v=0;v<4;v++){const j=i+V[v];if(m[j]===1){m[j]=2;P[n++]=j}}}
      if(n<N*.12)continue;const q=[tl,tr,br,bl].map(i=>[(X(i)+.5)/W,(Y(i)+.5)/H]);if(!scOk(q))continue;
      const A=scAire(q),r=n/N/A;if(A<.15||r<.8||r>1.06)continue;const note=tour(q)+A*.15;if(note>.62&&(!best||note>best.note))best={note,q}}};
  for(const g of [4,6,9,13,18])essai(i=>G[i]<g);
  for(const c of [.25,.35,.45,.55,.65]){const t=tri[Math.floor(N*c)];essai(i=>L[i]>t);const u=trC[Math.floor(N*(1-c))];essai(i=>C[i]<u)}
  if(!best)return SCALL;
  /* chaque côté est poussé jusqu'au vrai bord du papier (le cadre du schéma arrête parfois la recherche un peu avant), avec une petite marge : ne jamais rogner la feuille */
  const p=best.q.map(c=>[c[0]*W,c[1]*H]),D4=p.map((a,k)=>{const b=p[(k+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=(a[0]-b[0])/l,val=(x,y)=>L[Math.min(H-2,Math.max(1,Math.round(y-.5)))*W+Math.min(W-2,Math.max(1,Math.round(x-.5)))];
    let bd=0,bs=0;for(let d=0;d<=7;d+=.5){let e=0;for(let t=2;t<29;t++){const x=a[0]+(b[0]-a[0])*t/30+nx*d,y=a[1]+(b[1]-a[1])*t/30+ny*d;e+=val(x-nx*1.5,y-ny*1.5)-val(x+nx*1.5,y+ny*1.5)}if(e>bs*1.05){bs=e;bd=d}}
    const x=a[0]+nx*(bd+.6),y=a[1]+ny*(bd+.6);return [nx,ny,nx*x+ny*y]});
  const r=D4.map((n,k)=>{const m=D4[(k+3)%4],d=m[0]*n[1]-m[1]*n[0];return [(m[2]*n[1]-m[1]*n[2])/d/W,(m[0]*n[2]-m[2]*n[0])/d/H].map(v=>Math.min(1,Math.max(0,v)))});
  return scOk(r)?r:best.q}
/* Passage du rectangle (0..1) aux 4 coins de la photo (perspective) */
function scProj(q){const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2,D=a*d-b*c,g=(sx*d-b*sy)/D,h=(a*sy-sx*c)/D;
  return [x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h]}
/* Blanchit le fond : l'ombre et la couleur du papier sont mesurées par petits carrés, puis retirées */
function scBlanc(D,W,H){
  const S=Math.max(8,Math.round(Math.max(W,H)/60)),bw=Math.ceil(W/S),bh=Math.ceil(H/S),B=[0,1,2].map(()=>new Float32Array(bw*bh)),h=new Uint16Array(64);
  for(let c=0;c<3;c++)for(let by=0;by<bh;by++)for(let bx=0;bx<bw;bx++){h.fill(0);let n=0;
    for(let y=by*S;y<Math.min(H,by*S+S);y+=3)for(let x=bx*S;x<Math.min(W,bx*S+S);x+=3){h[D[(y*W+x)*4+c]>>2]++;n++}
    let k=n*.2,v=63;while(v>0&&(k-=h[v])>0)v--;B[c][by*bw+bx]=v*4+2}
  const vois=(A,f)=>{const R=new Float32Array(A.length);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let m=0,s=0,n=0;for(let j=Math.max(0,y-1);j<=Math.min(bh-1,y+1);j++)for(let i=Math.max(0,x-1);i<=Math.min(bw-1,x+1);i++){const v=A[j*bw+i];if(v>m)m=v;s+=v;n++}R[y*bw+x]=f?m:s/n}return R};
  const Q=new Uint8Array(1101);for(let i=0;i<1101;i++)Q[i]=Math.round(255*Math.pow(Math.min(1,Math.max(0,(i/1000-.12)/.8)),1.35));/* 0,92 du fond = blanc ; les stylos clairs restent bien visibles */
  for(let c=0;c<3;c++){const g=Float32Array.from(B[c]).sort()[Math.floor(bw*bh*.9)]*.4;/* une grande zone noire reste noire */
    const F=vois(vois(B[c].map(v=>Math.max(v,g)),true),false);
    for(let y=0;y<H;y++){const fy=Math.min(bh-1,Math.max(0,(y+.5)/S-.5)),j=Math.min(bh-1,fy|0),j2=Math.min(bh-1,j+1),ty=fy-j;
      for(let x=0;x<W;x++){const fx=Math.min(bw-1,Math.max(0,(x+.5)/S-.5)),i=fx|0,i2=Math.min(bw-1,i+1),tx=fx-i;
        const f=(F[j*bw+i]*(1-tx)+F[j*bw+i2]*tx)*(1-ty)+(F[j2*bw+i]*(1-tx)+F[j2*bw+i2]*tx)*ty,p=(y*W+x)*4+c;
        D[p]=Q[Math.min(1100,D[p]/f*1000|0)]}}}}
/* Fabrique la page : feuille redressée, au format A4 (A3, A4… ont la même forme), sinon à sa vraie forme (ticket, plaque) */
async function scPage(p){
  const im=await scImg(p.src),{width:w,height:h,data:I}=scPix(im,SCSRC),q=SCALL.map((_,i)=>{const c=p.q[(i+4-p.r)%4];return [c[0]*(w-1),c[1]*(h-1)]}),l=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let W=(l(q[0],q[1])+l(q[3],q[2]))/2,H=(l(q[0],q[3])+l(q[1],q[2]))/2;const G=Math.max(W,H),r=G/Math.min(W,H);
  const k=r>1.2&&r<1.65?Math.SQRT2:r,M=Math.round(Math.min(SCPX,G)),m=Math.max(1,Math.round(M/k));if(W>H){W=M;H=m}else{W=m;H=M}
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d"),O=g.createImageData(W,H),D=O.data,T=scProj(q);
  for(let y=0;y<H;y++){const v=y/H;for(let x=0;x<W;x++){const u=x/W,z=T[6]*u+T[7]*v+1,X=Math.min(w-1.001,Math.max(0,(T[0]*u+T[1]*v+T[2])/z)),Y=Math.min(h-1.001,Math.max(0,(T[3]*u+T[4]*v+T[5])/z)),i=X|0,j=Y|0,a=X-i,b=Y-j,s=(j*w+i)*4,n=s+w*4,o=(y*W+x)*4;
    for(let c=0;c<3;c++)D[o+c]=(I[s+c]*(1-a)+I[s+4+c]*a)*(1-b)+(I[n+c]*(1-a)+I[n+4+c]*a)*b;D[o+3]=255}}
  scBlanc(D,W,H);g.putImageData(O,0,0);
  const b=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",SCQ));cvFree(cv);if(!b)throw new Error("mémoire pleine");
  if(p.u)URL.revokeObjectURL(p.u);Object.assign(p,{id:null,blob:b,w:W,h:H,u:URL.createObjectURL(b)})}
const scPoids=n=>n<1e6?Math.max(1,Math.round(n/1e3))+" Ko":(n/1e6).toFixed(1).replace(".",",")+" Mo";

/* ----- Écran ----- */
const scFix=v=>arr(v).filter(x=>x&&typeof x==="object"&&x.id&&arr(x.ids).length).map(x=>({id:String(x.id),n:String(x.n||""),d:+x.d||0,c:String(x.c||""),ids:x.ids.map(String),...(arr(x.sh).some(s=>arr(s).length)?{sh:x.ids.map((_,i)=>arr(x.sh[i]).filter(s=>s&&typeof s==="object"))}:{})}));
const scIds=()=>arr(S.listes.scans).flatMap(x=>x.ids);
/* scans d'un client ; "" = ceux faits avant le rangement par client */
const scDe=k=>arr(S.listes.scans).filter(x=>(x.c||"")===k);
const SCICO=`<svg viewBox="0 0 24 24" aria-hidden="true" class="scico"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8h8M7 12h10M7 16h6"/></svg>`;
/* nom du fichier : avec le nom du client (Gio 30/12), sauf s'il y est déjà */
const scPdfNom=x=>{const n=scNom(x),c=x.c?clientNom(x.c):"";return safeDir(c&&!norm(n).includes(x.c)?c+" - "+n:n)};
const SCNOM="Schéma",scNom=x=>x.n||SCNOM;
/* Enregistre le scan ouvert : les pages d'abord, puis la liste. Un scan sans page n'est pas gardé. Les anciennes pages sont effacées par le ménage (cleanup). */
async function scSave(){const L=arr(S.listes.scans).slice(),i=L.findIndex(x=>x.id===SCO);
  for(const p of SCN)if(!p.id){const id=uid();await DB.put("fichiers",{id,name:"scan.jpg",type:"image/jpeg",blob:p.blob});p.id=id}
  if(SCN.length){const x={id:SCO||uid(),n:scDraw.nm.trim(),d:i<0?Date.now():L[i].d,c:SCC,ids:SCN.map(p=>p.id)};if(SCN.some(p=>arr(p.sh).length))x.sh=SCN.map(p=>arr(p.sh));if(i<0)L.unshift(x);else L[i]=x;SCO=x.id}else{if(i>=0)L.splice(i,1);SCO=null}
  await DB.put("meta",{k:"listes",v:{...S.listes,scans:L}});S.listes.scans=L;await setDirty(true)}
const scRev=p=>[p.u,p.vu].forEach(u=>u&&URL.revokeObjectURL(u));
/* ----- Encadrer en rouge (Gio 30/12) : les cadres sont gardés à part, la page reste propre, donc ils se changent ou s'enlèvent plus tard ----- */
const scTrait=(w,h)=>Math.max(2,Math.max(w,h)/330);/* 0,9 mm sur le PDF */
/* page avec ses cadres : pour la vignette et le PDF */
async function scRouge(blob,sh){const im=await scImg(blob),w=im.width,h=im.height,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(im,0,0);drawShapes(g,sh,w,false,scTrait(w,h));
  const b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",.7));cvFree(c);if(!b)throw new Error("mémoire pleine");return b}
async function scRed(p){const b=arr(p.sh).length?await scRouge(p.blob,p.sh):null;
  if(p.vu)URL.revokeObjectURL(p.vu);p.vb=b;p.vu=b&&URL.createObjectURL(b)}
/* écran « Encadrer en rouge », aussi pour les photos d'un client (photos.js) ; ok(cadres) = « Terminer » */
const scCadre=(blob,sh,ok)=>scJob(async()=>{const im=await scImg(blob),cv=$("#cv");cv.width=im.width;cv.height=im.height;
  A={i:"scan",im,ok,n0:0,shapes:arr(sh).map(s=>({...s})),cur:null,pend:null,lw:scTrait(im.width,im.height)};
  $("#annt").textContent="Encadrer en rouge";$("#cm").style.display=$("#anlg").style.display="none";cv.style.width="100%";annDrawOn(true);annDraw();openOv("ann")});
/* « Terminer » ou « Ignorer » */
const scMarkOk=save=>save?scJob(async()=>{await A.ok(A.shapes);A=null;closeOv("ann")}):(A=null,closeOv("ann"));
const scMark=i=>{const p=SCN[i];return scCadre(p.blob,p.sh,async sh=>{const o=p.sh;p.sh=sh;try{await scRed(p);await scSave()}catch(e){p.sh=o;throw e}scDraw()})};
/* page recadrée ou tournée : les cadres suivent le dessin. o = réglages d'avant {q,r,w,h}, p = page refaite */
function scSuit(sh,o,p){const m=x=>scProj(SCALL.map((_,i)=>x.q[(i+4-x.r)%4])),[a,b,c,d,e,f,g,h]=m(o),[A1,B1,C1,D1,E1,F1,G1,H1]=m(p);
  const pt=(x,y)=>{const u=x/o.w,v=y/o.h,z=g*u+h*v+1,X=(a*u+b*v+c)/z,Y=(d*u+e*v+f)/z,k=(D1*H1-E1*G1)*X+(B1*G1-A1*H1)*Y+A1*E1-B1*D1;
    return [((E1-F1*H1)*X+(C1*H1-B1)*Y+B1*F1-C1*E1)/k*p.w,((F1*G1-D1)*X+(A1-C1*G1)*Y+C1*D1-A1*F1)/k*p.h]};
  return arr(sh).map(s=>{if(s.t==="a"){const [x1,y1]=pt(s.x1,s.y1),[x2,y2]=pt(s.x2,s.y2);return {...s,x1,y1,x2,y2}}
    const P=[pt(s.x-s.rx,s.y),pt(s.x+s.rx,s.y),pt(s.x,s.y-s.ry),pt(s.x,s.y+s.ry)],X=P.map(q=>q[0]),Y=P.map(q=>q[1]),x=Math.min(...X),y=Math.min(...Y),x2=Math.max(...X),y2=Math.max(...Y);
    return {...s,x:(x+x2)/2,y:(y+y2)/2,rx:(x2-x)/2,ry:(y2-y)/2}})}
function scFerme(){SCN.forEach(scRev);SCN=[];SCO=SCK=null;scDraw.nm=SCNOM}
/* nouveau scan, depuis le « + » du dossier d'un client : il s'y range tout seul */
const scOpen=()=>{closeOv("tpl");if(!SCB){scFerme();SCC=S.client&&S.client!==ALLC?S.client:"";scDraw()}openOv("scan")};
/* l'iPhone laisse la case du nom ouverte quand on touche la flèche : un nom changé est enregistré avant de fermer */
async function scBack(){if(SCB)return;const x=arr(S.listes.scans).find(s=>s.id===SCO);if(x&&scNom(x)!==(scDraw.nm.trim()||SCNOM))await scRen();scFerme();closeOv("scan");renderHome()}
const scListe=(t,L)=>L.length?`<div class="k">${t}</div><div class="fli">${L.map(x=>`<button class="flr" data-sc="${esc(x.id)}" onclick="scVoir(this.dataset.sc)"><b>${esc(scNom(x))}</b><small>${x.ids.length} p., ${new Date(x.d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"2-digit"})}</small></button>`).join("")}</div>`:"";
/* « Enregistrer » (Gio 30/12) : les pages le sont déjà au fur et à mesure, mais ça ne se voyait pas. Garde le nom, ferme et dit où est le scan */
const scGarde=()=>scJob(async()=>{await scSave();const t=`« ${scDraw.nm.trim()||SCNOM} » enregistré ${SCC?"dans "+clientNom(SCC):"dans Clients, à ranger"}.`;scFerme();closeOv("scan");renderHome();toast(t)});
/* « Client » : ranger le scan, ou le changer de dossier */
const scClients=()=>[...new Set(S.fiches.map(clientOf).filter(Boolean).map(norm).concat(phKeys()))].map(k=>[k,clientNom(k)]).sort((a,b)=>a[1].localeCompare(b[1],"fr"));
const scRange=k=>scJob(async()=>{const o=SCC;SCC=k;try{await scSave()}catch(e){SCC=o;scDraw();throw e}scDraw();toast("Rangé dans "+clientNom(k)+".")});
const scVoir=id=>scJob(async()=>{const x=arr(S.listes.scans).find(s=>s.id===id);if(!x)return;const P=[];let bad=0;
  for(const [k,i] of x.ids.entries()){const r=await DB.get("fichiers",i);try{const m=await scImg(r.blob),p={id:i,src:r.blob,blob:r.blob,q:SCALL,r:0,w:m.width,h:m.height,u:URL.createObjectURL(r.blob),sh:arr(x.sh)[k]};await scRed(p);P.push(p)}catch(e){bad++}}
  if(!P.length)throw new Error("pages illisibles");scFerme();SCO=id;SCC=x.c||"";SCN=P;scDraw.nm=scNom(x);scDraw();openOv("scan");if(bad)toast(plural(bad,"page")+" illisible"+(bad>1?"s":"")+".")});
function scDraw(){
  const T=(t,f)=>`<div class="fh"><button class="hback" aria-label="Retour" onclick="${f}">${BACKSVG}</button><h2>${t}</h2></div>`,b=$("#scanb"),n=SCN.length,nm=scDraw.nm;
  if(SCK){
    b.innerHTML=T("Page "+(SCK.i+1),"SCK=null;scDraw()")+`<p class="mut">Place les 4 ronds sur les coins de la feuille.</p>
      <div id="scz"><img src="${SCK.u}" alt="" draggable="false"><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><polygon/></svg>${SCK.q.map((_,i)=>`<i data-i="${i}"></i>`).join("")}</div>
      <div class="acts"><button onclick="SCK.q=SCALL.map(c=>c.slice());scPose()">Toute la photo</button><button class="p" onclick="scFin(0)">Valider</button></div>
      <div class="acts"><button onclick="scFin(1)">Tourner</button>${SCK.i?'<button onclick="scAvant()">Mettre avant</button>':""}<button class="d" onclick="scDel()">Supprimer</button></div>`;
    b.querySelectorAll("#scz i").forEach(e=>{e.onpointerdown=v=>{v.preventDefault();e.setPointerCapture(v.pointerId);const z=$("#scz").getBoundingClientRect(),c=SCK.q[e.dataset.i],dx=v.clientX-z.left-c[0]*z.width,dy=v.clientY-z.top-c[1]*z.height;
      e.onpointermove=m=>{const r=$("#scz").getBoundingClientRect(),q=SCK.q.map(x=>x.slice()),f=t=>Math.min(1,Math.max(0,t));q[e.dataset.i]=[f((m.clientX-r.left-dx)/r.width),f((m.clientY-r.top-dy)/r.height)];if(scOk(q)){SCK.q=q;scPose()}}};
      e.onpointerup=e.onpointercancel=()=>{e.onpointermove=null}});
    scPose();return}
  /* le nom est déjà écrit (« Schéma ») : il se garde ou se change, avant ou après les photos (Gio 30/12) */
  const nom=`<div class="fl" style="margin:12px 0"><span>Nom</span><input id="scnom" placeholder="${SCNOM}" value="${esc(nm)}" oninput="scDraw.nm=this.value" onchange="scRen()"></div>`;
  b.innerHTML=T("Scan document","scBack()")+(n?`<div class="scg">${SCN.map((p,i)=>`<div><button onclick="scEdit(${i})" aria-label="Page ${i+1}"><img src="${p.vu||p.u}" alt=""><span>${i+1}</span></button><button class="scr" onclick="scMark(${i})">Encadrer</button></div>`).join("")}</div>
      <p class="mut">${plural(n,"page")}, ${scPoids(SCN.reduce((s,p)=>s+(p.vb||p.blob).size,0))}. « Encadrer » montre en rouge ce qui a changé. Touche une page pour la recadrer, la tourner ou la supprimer.</p>`
    :'<p class="mut">Prends chaque feuille en photo, bien à plat et en entier. Le classeur la redresse et en fait un PDF léger, une feuille par page.</p>'+(SCC?`<p class="mut">Client : ${esc(clientNom(SCC))}</p>`:"")+nom)
    +`<div class="acts"><button${n?"":' class="p"'} onclick="$('#scfile').click()">${n?"+ Ajouter des pages":"Ajouter des photos"}</button></div>`
    +(n?`${nom}<div class="fl" style="margin-top:12px"><span>Client</span><select id="sccl" onchange="if(this.value)scRange(this.value)">${SCC?"":'<option value="">À ranger : choisir un client</option>'}${scClients().map(([k,c])=>`<option value="${esc(k)}"${k===SCC?" selected":""}>${esc(c)}</option>`).join("")}</select></div><div class="acts"><button onclick="scPdf()">Voir le PDF</button><button class="p" id="scok" onclick="scGarde()">Enregistrer</button></div><div class="acts"><button class="d" onclick="scVide(this)">Supprimer ce scan</button></div>`:"")}
/* scan pas encore enregistré (photos en cours) : le nom part avec lui */
const scRen=async()=>SCO&&scSave().catch(()=>toast("Nom pas enregistré."));
function scPose(){const z=$("#scz");if(!z||!SCK)return;z.querySelector("polygon").setAttribute("points",SCK.q.map(c=>c.join(",")).join(" "));z.querySelectorAll("i").forEach((e,i)=>{e.style.left=SCK.q[i][0]*100+"%";e.style.top=SCK.q[i][1]*100+"%"})}
/* un seul travail à la fois ; les boutons attendent */
async function scJob(f){if(SCB)return;SCB=true;$("#scanb").classList.add("busy");
  try{await f()}catch(e){toast("Échec : "+((e&&e.message)||"erreur"))}finally{SCB=false;$("#scanb").classList.remove("busy")}}
function scFiles(e){const F=[...e.target.files];e.target.value="";
  return scJob(async()=>{let bad=0;for(let i=0;i<F.length;i++){toast(`Page ${i+1} sur ${F.length}…`);await new Promise(r=>setTimeout(r,30));
      try{const src=await imgJpg(F[i],SCSRC,.92);if(!src){bad++;continue}const p={src,q:scCoins(await scImg(src)),r:0};await scPage(p);SCN.push(p);scDraw()}catch(x){bad++}}
    if(SCN.length)await scSave();
    if(bad)toast(plural(bad,"photo")+" impossible"+(bad>1?"s":"")+" à lire.")})}
function scEdit(i){if(SCB)return;const p=SCN[i];const u=URL.createObjectURL(p.src);if(scEdit.u)URL.revokeObjectURL(scEdit.u);scEdit.u=u;SCK={i,u,q:p.q.map(c=>c.slice())};scDraw()}
/* Valider le recadrage ; t = tourner d'un quart de tour en plus */
const scFin=t=>scJob(async()=>{const p=SCN[SCK.i],o={q:p.q,r:p.r,w:p.w,h:p.h};p.q=SCK.q;p.r=(p.r+t)%4;toast("Page en préparation…");await new Promise(r=>setTimeout(r,30));
  try{await scPage(p)}catch(e){Object.assign(p,o);throw e}p.sh=scSuit(p.sh,o,p);await scRed(p);await scSave();SCK=null;scDraw()});
const scAvant=()=>scJob(async()=>{const i=SCK.i;SCN.splice(i-1,0,SCN.splice(i,1)[0]);SCK=null;await scSave();scDraw()});
const scDel=()=>scJob(async()=>{scRev(SCN.splice(SCK.i,1)[0]);SCK=null;await scSave();if(!SCN.length)scDraw.nm=SCNOM;scDraw()});
function scVide(b){if(SCB)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Vraiment supprimer ?";setTimeout(()=>{delete b.dataset.ok;b.textContent="Supprimer ce scan"},3000);return}
  return scJob(async()=>{SCN.forEach(scRev);SCN=[];await scSave();scFerme();closeOv("scan");renderHome()})}
/* Une page par photo, sans marge */
async function scDoc(P){let doc=null;
  for(const p of P){const L=p.w>p.h,k=297/Math.max(p.w,p.h),f=[p.w*k,p.h*k],o=L?"l":"p";
    if(doc)doc.addPage(f,o);else doc=pdfNew({unit:"mm",format:f,orientation:o});
    doc.addImage(await toData(p.vb||p.blob),"JPEG",0,0,f[0],f[1])}
  return doc.output("blob")}
/* PDF d'un scan enregistré (export, « Enregistrer » d'un client) ; null si ses pages sont illisibles */
async function scBlob(x){try{const P=[];for(const [k,id] of x.ids.entries()){const b=(await DB.get("fichiers",id)).blob,m=await scImg(b),p={blob:b,w:m.width,h:m.height,sh:arr(x.sh)[k]};await scRed(p);P.push(p)}const d=await scDoc(P);P.forEach(scRev);return d}catch(e){return null}}
const scPdf=()=>scJob(async()=>showPdf(await scDoc(SCN),scPdfNom({n:scDraw.nm.trim(),c:SCC})+".pdf"));
