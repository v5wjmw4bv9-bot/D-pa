/* Sondes : température du bobinage lue avec une PT100 (feuille « Contrôle d'isolement alternateur »).
   Le technicien saisit les Ω ; le résultat va dans « Température du bobinage » (tbob), que la correction à 40 °C utilise comme avant.
   data de la rubrique isomes : bsd = "pt" si PT100, om = Ω lus, _tb = température saisie au thermomètre, gardée si on revient en arrière */
/* PT100 selon la norme IEC 60751 : R = 100 × (1 + A·t + B·t²), et sous 0 °C un terme de plus : C·(t − 100)·t³ */
const PTA=3.9083e-3,PTB=-5.775e-7,PTC=-4.183e-12;
const ptOhm=t=>100*(1+PTA*t+PTB*t*t+(t<0?PTC*(t-100)*t*t*t:0));
/* Ω → °C, au dixième. Hors de −40 à 200 °C : impossible pour un bobinage, donc null (calculs.js donne une plage plus large) */
const PTMIN=-40,PTMAX=200;
function ptTemp(r,a=PTMIN,b=PTMAX){if(r==null||r<ptOhm(a)||r>ptOhm(b))return null;while(b-a>.001){const m=(a+b)/2;if(ptOhm(m)<r)a=m;else b=m}return Math.round((a+b)*5)/10||0}
const ptOn=D=>D.bsd==="pt";
/* message sous les Ω : la température trouvée, ou ce qui ne va pas */
function ptMsg(f){const D=isoD(f,"isomes"),r=nb(D.om),t=ptTemp(r);if(r==null)return "La température s’affiche ici.";
  if(t==null)return "⚠ "+(r<100?"Valeur trop basse : sonde en court-circuit, ou ce n’est pas une PT100.":"Valeur trop haute : sonde coupée, mauvais contact, ou ce n’est pas une PT100.")+" La température du bobinage reste vide.";
  const V=isoEnv(f),d=V.T==null?0:t-V.T;
  return "Bobinage : "+fr(t)+" °C"+(d<-10||(d>10&&!V.chaud)?". ⚠ L’air est à "+fr(V.T)+" °C : "+(d>0?"si le groupe n’a pas tourné et que le moteur n’est pas préchauffé, ":"")+"vérifie que c’est bien une PT100 et refais la mesure.":"")}
/* partie « bobinage » de la rubrique : choix de l'appareil, puis °C ou Ω */
const ptH=(i,D,tbobH)=>`<div class="fl w"><span>Température du bobinage lue avec</span><select data-s="${i}" data-d="1" data-k="bsd" onchange="ptSet(this)"><option value="">Un thermomètre (°C)</option><option value="pt"${ptOn(D)?" selected":""}>Une sonde PT100 (Ω)</option></select></div>
  <div id="ptno" class="w"${ptOn(D)?` style="display:none"`:""}>${tbobH}</div>
  <div id="ptoui" class="fl w"${ptOn(D)?"":` style="display:none"`}><span>Valeur lue sur la PT100 (Ω)</span><input inputmode="decimal" data-s="${i}" data-d="1" data-k="om" value="${esc(D.om||"")}" oninput="ptIn(this)"><b id="ptmsg" style="display:block;margin:6px 0">${esc(ptMsg(E))}</b><p class="mut">Sonde débranchée, à l’ohmmètre. Touche d’abord les deux pointes ensemble et retire cette valeur : 0,4 Ω de trop = 1 °C de trop.</p></div>`;
/* range la température trouvée dans tbob (vide si la valeur est impossible) */
function ptPut(D){const t=ptTemp(nb(D.om));D.tbob=t==null?"":fr(t);const e=document.querySelector('#edbody [data-k="tbob"]');if(e)e.value=D.tbob}
function ptSet(el){const D=E.sections[el.dataset.s].data,on=el.value==="pt";if(on===ptOn(D))return;
  if(on){D._tb=D.tbob||"";ptPut(D)}else{D.tbob=D._tb||"";delete D._tb;const e=document.querySelector('#edbody [data-k="tbob"]');if(e)e.value=D.tbob}
  document.getElementById("ptno").style.display=on?"none":"";document.getElementById("ptoui").style.display=on?"":"none";ein(el)}
function ptIn(el){const v=el.value.replace(/[^0-9.,]/g,"").replace(/^([0-9]*[.,]?)(.*)$/,(a,b,c)=>b+c.replace(/[.,]/g,""));if(v!==el.value)el.value=v;const D=E.sections[el.dataset.s].data;D.om=v;ptPut(D);ein(el)}
/* l'air ou l'état de la machine change aussi le message */
function ptShow(){const e=document.getElementById("ptmsg");if(e)e.textContent=ptMsg(E)}
/* ligne du PDF, sous la température : la valeur lue */
const ptPdf=D=>ptOn(D)&&D.tbob?[["Sonde PT100 (bobinage)",fr(String(D.om).trim())+" Ω"]]:[];
