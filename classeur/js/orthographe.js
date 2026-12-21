/* ---------- CORRECTEUR D'ORTHOGRAPHE (écran Modifier) ----------
   Bouton « Corriger l'orthographe » : le texte des champs de la fiche est envoyé à LanguageTool
   (correcteur en ligne gratuit, français), puis chaque faute est proposée : on touche la bonne
   proposition, « Ignorer », ou « Garder ce mot » (mot technique ajouté à S.listes.mots, gardé sur le téléphone).
   Ne sont jamais signalés : les sigles en majuscules (AVR, PMG, APM…), les mots avec chiffres ou symboles (Ω, 24V…),
   les mots gardés. Les photos ne sont pas envoyées. */
const LT_URL="https://api.languagetool.org/v2/check";
const LT_OFF="WHITESPACE_RULE,FRENCH_WHITESPACE,APOS_TYP,COMMA_PARENTHESIS_WHITESPACE,UNPAIRED_BRACKETS,DOUBLE_PUNCTUATION";
let OR=null;/* {list:[{el,off,len,reps,msg,lbl,miss}]} */
const orKeep=w=>{const n=norm(w).trim();return !n||/[0-9Ω≥≤°%/\\@#=+_]/.test(w)||(w.length>1&&w===w.toUpperCase()&&/\p{L}/u.test(w))||(S.listes.mots||[]).includes(n)};
function orFields(){return [...document.querySelectorAll("#edbody textarea[spellcheck],#edbody input[spellcheck]")].filter(el=>el.value.trim()&&el.offsetParent!==null)}
function orLabel(el){const sub=el.closest(".ssub"),st=el.closest(".sst");
  if(el.closest(".sph"))return "Texte au-dessus d’une photo"+(st?" – "+st.querySelector("b").textContent:"");
  if(sub)return "Sous-étape "+sub.querySelector("b").textContent;if(st)return st.querySelector("b").textContent+(el.dataset.k==="ti"?" – titre":"");
  if(el.dataset.k==="titre")return "Titre";let p=el.previousElementSibling;while(p&&p.tagName!=="LABEL")p=p.previousElementSibling;
  return p?p.textContent.replace(/\s*\*$/,""):(el.placeholder||"Texte")}
/* découpe en paquets de 8 000 caractères (le service refuse plus de 20 ko par envoi) */
async function orCheck(){const F=orFields();if(!F.length){toast("Rien à corriger : la fiche est vide.");return}
  OR={list:[],busy:true};orDraw();openOv("orth");const packs=[[]];let n=0;
  F.forEach(el=>{const l=el.value.length+2;if(n+l>8000&&packs[packs.length-1].length){packs.push([]);n=0}packs[packs.length-1].push(el);n+=l});
  try{for(const P of packs){let txt="";const at=P.map(el=>{const o=txt.length;txt+=el.value+"\n\n";return o});
      /* réseau faible sur le terrain : on abandonne après 25 s au lieu d'attendre sans fin */
      const ac=new AbortController(),to=setTimeout(()=>ac.abort(),25000);let r;
      try{r=await fetch(LT_URL,{method:"POST",signal:ac.signal,headers:{"Content-Type":"application/x-www-form-urlencoded"},
        body:new URLSearchParams({text:txt,language:"fr",disabledRules:LT_OFF,disabledCategories:"TYPOGRAPHY"})})}finally{clearTimeout(to)}
      if(!r.ok)throw new Error(r.status===429?"trop":"http");const j=await r.json();
      (j.matches||[]).forEach(m=>{const k=at.findIndex((o,i)=>m.offset>=o&&m.offset+m.length<=o+P[i].value.length);if(k<0)return;
        const el=P[k],off=m.offset-at[k],w=el.value.substr(off,m.length),miss=(m.rule&&m.rule.issueType)==="misspelling";
        if(miss&&orKeep(w))return;if(/^[A-Z0-9Ω]{2,}$/.test(w))return;
        OR.list.push({el,off,len:m.length,w,reps:(m.replacements||[]).slice(0,3).map(x=>x.value),msg:m.shortMessage||m.message||"",lbl:orLabel(el),miss})})}
    OR.busy=false}
  catch(e){OR={err:/trop/.test(e.message)?"Trop de vérifications d’un coup : réessaie dans une minute.":"Pas de connexion (ou trop lente) : le correcteur a besoin d’Internet. (Le correcteur du clavier marche toujours.)"}}
  orDraw()}
function orCtx(it){const v=it.el.value,a=Math.max(0,it.off-30),b=Math.min(v.length,it.off+it.len+30);
  return (a?"…":"")+esc(v.slice(a,it.off))+"<mark>"+esc(v.substr(it.off,it.len))+"</mark>"+esc(v.slice(it.off+it.len,b))+(b<v.length?"…":"")}
function orDraw(){const b=$("#orthb");if(!OR)return;
  if(OR.err||OR.busy)$("#orall").style.display="none";
  if(OR.err){b.innerHTML=`<p>${esc(OR.err)}</p>`;return}if(OR.busy){b.innerHTML=`<p class="mut">Vérification en cours…</p>`;return}
  const L=OR.list.filter(x=>!x.done);
  if(!L.length){b.innerHTML=`<p class="orok">${OR.list.length?"Tout est corrigé.":"Aucune faute trouvée."}</p>`;$("#orall").style.display="none";return}
  $("#orall").style.display=L.some(x=>x.reps.length)?"":"none";$("#orall").textContent=`Tout corriger (${L.filter(x=>x.reps.length).length})`;
  b.innerHTML=`<p class="mut">${L.length} faute${L.length>1?"s":""} possible${L.length>1?"s":""}. Touche la bonne écriture.</p>`+OR.list.map((x,n)=>x.done?"":`<div class="orc">
    <div class="mut">${esc(x.lbl)}</div><div class="orx">${orCtx(x)}</div>${x.msg?`<div class="mut">${esc(x.msg)}</div>`:""}
    <div class="orb">${x.reps.map((r,k)=>`<button class="${k?"":"p"}" onclick="orFix(${n},${k})">${esc(r)||"(enlever)"}</button>`).join("")}
    <button onclick="orSkip(${n})">Ignorer</button>${x.miss?`<button onclick="orAdd(${n})">Garder ce mot</button>`:""}</div></div>`).join("")}
function orApply(n,k){const x=OR.list[n];if(!x||x.done||!x.el.isConnected)return;const r=x.reps[k],v=x.el.value;
  if(v.substr(x.off,x.len)!==x.w){x.done=true;return}/* le texte a changé entre-temps */
  x.el.value=v.slice(0,x.off)+r+v.slice(x.off+x.len);const d=r.length-x.len;x.done=true;
  OR.list.forEach(y=>{if(y!==x&&!y.done&&y.el===x.el&&y.off>x.off)y.off+=d});x.el.dispatchEvent(new Event("input",{bubbles:true}))}
function orFix(n,k){orApply(n,k);orDraw()}
function orSkip(n){OR.list[n].done=true;orDraw()}
async function orAdd(n){const x=OR.list[n],w=norm(x.w).trim();S.listes.mots=S.listes.mots||[];if(!S.listes.mots.includes(w))S.listes.mots.push(w);
  OR.list.forEach(y=>{if(!y.done&&y.miss&&norm(y.w).trim()===w)y.done=true});orDraw();
  try{await DB.put("meta",{k:"listes",v:S.listes});toast("« "+x.w+" » ne sera plus signalé.")}catch(e){toast("Échec de l’enregistrement du mot.")}}
function orAll(){[...OR.list.keys()].sort((a,b)=>OR.list[b].off-OR.list[a].off).forEach(n=>{if(OR.list[n].reps.length)orApply(n,0)});orDraw()}
