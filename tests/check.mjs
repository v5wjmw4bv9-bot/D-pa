// Contrôle rapide du classeur (classeur/index.html)
// 1) recherche d'erreurs dans tout le JavaScript (ESLint), fichiers de classeur/js/
// 2) test des fonctions principales dans un vrai navigateur (Chromium)
// Lancer : cd tests && npm install && npx playwright install chromium && node check.mjs
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import http from "node:http";
import { ESLint } from "eslint";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const page = path.join(here, "..", "classeur", "index.html");
const html = readFileSync(page, "utf8");
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? "  ✔ " : "  ✘ ") + msg); if (!cond) fails++; };

// ---------- 1. Erreurs de code ----------
console.log("1. Recherche d'erreurs dans le code");
// le code est rangé dans classeur/js/ : on lit les fichiers dans l'ordre où la page les charge
const jsFiles = [...html.matchAll(/<script src="(js\/[^"?]+)/g)].map(m => m[1]).filter(f => !f.includes("jspdf"));/* jsPDF : bibliothèque copiée telle quelle, pas notre code */
ok(!/<(script|link)[^>]+(src|href)="(https?:)?\/\//.test(html), "la page s'ouvre sans dépendre d'un autre site");
ok(["index.html", "classeur/index.html", "calculs/index.html"].every(f => /<meta name="robots" content="noindex/.test(readFileSync(path.join(here, "..", f), "utf8"))), "toutes les pages demandent à Google de ne pas les afficher");
ok(/rel="apple-touch-icon" href="icone\.png/.test(html) && readFileSync(path.join(here, "..", "classeur", "icone.png")).readUInt32BE(16) >= 180, "icône de l'écran d'accueil présente (180 px ou plus)");
ok(jsFiles.length > 0 && !/<script>/.test(html), "le code est dans les fichiers js/ (" + jsFiles.join(", ") + ")");
const js = jsFiles.map(f => readFileSync(path.join(here, "..", "classeur", f), "utf8")).join("\n");
const G = Object.fromEntries(("window document navigator indexedDB setTimeout clearTimeout setInterval clearInterval URL Blob File FileReader Image " +
  "TextEncoder TextDecoder DataView Uint8Array ArrayBuffer Node console location fetch alert confirm requestAnimationFrame getComputedStyle history " +
  "caches localStorage DecompressionStream CompressionStream Response atob btoa performance structuredClone Intl matchMedia scrollTo crypto Event " +
  "DOMParser ResizeObserver MutationObserver URLSearchParams getSelection Path2D createImageBitmap ImageData queueMicrotask AbortController HTMLCanvasElement")
  .split(" ").map(k => [k, "readonly"]));
const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: { languageOptions: { ecmaVersion: 2022, sourceType: "script", globals: G },
  rules: { "no-undef": "error", "no-redeclare": "error", "no-dupe-keys": "error", "no-const-assign": "error", "no-func-assign": "error",
    "no-dupe-else-if": "error", "no-duplicate-case": "error", "no-unsafe-negation": "error", "valid-typeof": "error", "no-unreachable": "error" } } });
const [res] = await eslint.lintText(js, { filePath: "classeur.js" });
const errs = res.messages.filter(m => m.severity === 2);
errs.forEach(m => console.log(`     ligne ${m.line} : ${m.message}`));
ok(!res.messages.some(m => m.fatal) && errs.length === 0, `aucune erreur de code (${errs.length} trouvée(s))`);
const ids = [...html.matchAll(/\sid="([^"$]+)"/g)].map(m => m[1]), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
ok(dup.length === 0, "aucun identifiant en double" + (dup.length ? " : " + dup.join(", ") : ""));

// ---------- 2. Test dans le navigateur ----------
console.log("2. Test des fonctions principales");
// faux module PDF : enregistre les appels sans dessiner (pas besoin d'internet)
const mock = `window.jspdf={jsPDF:function(){const self=new Proxy({},{get(t,k){
  if(k in t)return t[k];if(k==="getFont")return()=>({fontName:"helvetica",fontStyle:"normal"});
  if(k==="splitTextToSize")return s=>String(s).split("\\n");if(k==="getTextWidth")return s=>String(s).length*2;
  if(k==="getFontSize")return()=>10;if(k==="getLineHeightFactor")return()=>1.15;if(k==="getNumberOfPages")return()=>1;
  if(k==="output")return()=>new Blob(["%PDF-test"],{type:"application/pdf"});
  if(k==="internal")return{pageSize:{getWidth:()=>210,getHeight:()=>297,width:210,height:297},getNumberOfPages:()=>1,getCurrentPageInfo:()=>({pageNumber:1})};
  return(...a)=>{if(k==="setFont")window.__ft=a[1];if(k==="text")(window.__txf=window.__txf||[]).push([window.__ft,String(a[0])]);if(k==="addImage")(window.__imgs=window.__imgs||[]).push(a.slice(1,6));if(k==="text")(window.__txt=window.__txt||[]).push(String(a[0]));return self}}});return self}};`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const ctx = await browser.newContext({ viewport: { width: 400, height: 800 } }), pg = await ctx.newPage();
const pageErrors = []; pg.on("pageerror", e => pageErrors.push(String(e)));
await pg.addInitScript(mock);
// les vrais modules PDF sont testés à part, à la fin
await pg.route(/^https?:|jspdf\.umd/, r => r.abort());
await pg.goto("file://" + page); await pg.waitForTimeout(800);
await pg.evaluate(async () => { CODEOK = [CODEV]; await DB.put("meta", { k: "code", v: CODEOK }); saveMark(); porte("") });/* rappel « Code » testé à part ; appareil vide : on ouvre le classeur pour la suite (écran testé à part, plus bas) */
await pg.evaluate(() => document.querySelectorAll(".ov").forEach(o => o.classList.remove("on")));
// aperçu : version de test qui ouvre juste la fenêtre (le vrai est testé à la fin)
await pg.evaluate(() => { window.showPdf = async (blob, name) => { PV = { blob, name }; openOv("pv") } });
const wait = ms => pg.waitForTimeout(ms);
const on = id => pg.evaluate(i => document.getElementById(i).classList.contains("on"), id);

// PDF de tous les modèles
const pdfs = await pg.evaluate(async () => { const out = [];
  for (const k of Object.keys(MODELES)) for (const kind of ["vide", "exemple"]) {
    try { PREF = kind === "vide" ? modelOf(k) : exOf(k); CAP = []; await toPdf(); out.push([k + "/" + kind, CAP.length ? "" : "pas de PDF"]) }
    catch (e) { out.push([k + "/" + kind, e.message]) } finally { CAP = null; PREF = null } }
  return out });
pdfs.forEach(([k, e]) => ok(!e, "PDF du modèle " + k + (e ? " : " + e : "")));

// Photos annotées : 1 photo seule + 4 photos (3 côte à côte puis 1)
const ph = await pg.evaluate(async () => {
  const cv = document.createElement("canvas"); cv.width = 800; cv.height = 1000; const c = cv.getContext("2d"); c.fillStyle = "#456"; c.fillRect(0, 0, 800, 1000);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), ids = [];
  for (let i = 0; i < 4; i++) { const id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob }); ids.push(id) }
  const sh = [{ t: "r", x: 300, y: 400, rx: 80, ry: 60, c: "Entrée automate" }, { t: "t", x: 500, y: 700, s: "Légende" }, { t: "c", x: 600, y: 200, r: 50, c: "Borne" }];
  const f = modelOf("procedure"); f.titre = "Test procédure"; f.automate = "APM 802"; delete f.simple; f.sections = [newSection("texte", "Commentaire"), newSection("photos", "Photos")]; /* ancien modèle */
  f.sections[0].files = [{ fid: ids[0], rid: ids[0], shapes: sh }];
  const p = f.sections.find(s => s.type === "photos") || f.sections[1]; p.files = ids.map(id => ({ fid: id, rid: id, shapes: sh }));
  const c2 = document.createElement("canvas"); c2.width = 800; c2.height = 1000; drawShapes(c2.getContext("2d"), sh, 800);
  await DB.put("fiches", f); await load(); S.cur = f.id; window.__imgs = []; CAP = []; await toPdf(); const n = CAP.length; CAP = null;
  return { n, imgs: window.__imgs.length, rows: new Set(window.__imgs.slice(1, 4).map(a => Math.round(a[2]))).size, id: f.id } });
ok(ph.n === 1 && ph.imgs === 5, "photos annotées dans le PDF (" + ph.imgs + " images)");
ok(ph.rows === 1, "3 photos côte à côte sur une ligne");

// Taille des photos dans le PDF : petit 5 cm, grand 12 cm, très grand = toute la largeur (17,8 cm)
const tz = await pg.evaluate(async () => {
  const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 800; const c = cv.getContext("2d"); c.fillStyle = "#456"; c.fillRect(0, 0, 1000, 800);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  const f = modelOf("procedure"); f.titre = "Test tailles"; delete f.simple; const st = newSection("etapes", "Étapes numérotées");
  const sh = [{ t: "r", x: 300, y: 300, rx: 80, ry: 60, c: "Zone A" }, { t: "r", x: 700, y: 400, rx: 80, ry: 60, c: "Zone B" }];
  st.items = [{ t: "Étape", files: [{ fid: id, rid: id, shapes: [], sz: "p" }, { fid: id, rid: id, shapes: [], sz: "g" }, { fid: id, rid: id, shapes: sh, sz: "tg" }] }]; f.sections.push(st);
  PREF = f; window.__imgs = []; CAP = []; await toPdf(); CAP = null; PREF = null; return window.__imgs.map(a => Math.round(a[3])) });
ok(tz.join(",") === "50,113,178", "tailles des photos dans le PDF : petit, grand, très grand (" + tz.join(", ") + " mm)");

// Équipements sous le titre (Automate, Génératrice, Moteur, Régulateur) : éditeur, PDF, recherche, anciennes fiches
const eq = await pg.evaluate(async () => {
  E = modelOf("procedure"); edHtml(); const ed = EQUIP.every(([k]) => { eqPick(k); return !!document.querySelector(`#edbody select[data-k="${k}"]`) }); E = null;
  const f = modelOf("procedure"); f.titre = "Test équipements"; Object.assign(f, { automate: "APM 802", generatrice: "LSA 46", moteur: "Volvo TAD", regulateur: "R450" });
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; const t = window.__txt.join("|");
  const pdf = ["Automate : APM 802", "Génératrice : LSA 46", "Moteur : Volvo TAD", "Régulateur : R450"].every(x => t.includes(x)) && !window.__txt.includes("Procédures");
  const old = modelOf("procedure"); old.titre = "Ancienne"; old.regulateur = "R450"; PREF = old; window.__txt = []; CAP = []; let okOld = true; try { await toPdf() } catch (e) { okOld = false } CAP = null; PREF = null;
  const t2 = window.__txt.join("|"); okOld = okOld && t2.includes("Régulateur : ") && !t2.includes("Automate : ") && !t2.includes("Moteur : ");
  const o2 = modelOf("procedure"); o2.titre = "Autre";
  const srch = match(f, ["apm", "lsa", "r450"]) && match(f, ["volvo"]) && !match(f, ["r999"]) && match(f, [norm("régulateur")]) && match(f, ["generatrice"]) && !match(o2, ["regulateur"]);
  return { ed, pdf, okOld, srch } });
ok(eq.ed, "éditeur : menus Automate, Génératrice, Moteur, Régulateur");
ok(eq.pdf, "PDF procédure : ligne des équipements sous le titre");
ok(eq.okOld, "champs facultatifs : seul le régulateur rempli apparaît dans le PDF");
const rgl = await pg.evaluate(() => { const f = modelOf("procedure"); f.titre = "Fiche R"; f.regulateur = "D550"; S.fiches.push(f); S.q = ""; openAuto(0);
  const k = [...document.querySelectorAll("#list .eqb b")].map(x => x.textContent); S.fiches.pop(); renderHome(); return k.includes("Régulateur") && eqLbl("regulateur") === "Régulateur de tension" && EQUIP.find(x => x[0] === "regulateur")[1] === "Régulateur" });
ok(rgl, "rangée d'équipements, fiche et PDF : « Régulateur » ; dossiers (export, liens) : « Régulateur de tension »");
ok(eq.srch, "recherche par automate, génératrice, moteur, régulateur (valeur ou mot « régulateur »)");

// Procédures : équipements sur une rangée, fiches dessous sur la même page ; une fiche sous chaque équipement qui la concerne, « Tous » à part
const eqd = await pg.evaluate(async () => { const F0 = S.fiches, r = {}, R0 = localStorage.getItem("recents"), all = q => [...document.querySelectorAll("#list " + q)], tx = q => all(q).map(x => x.textContent).join(",");
  const mk = (t, o) => { const f = modelOf("procedure"); f.titre = t; Object.assign(f, o); return f }, A = mk("Fiche A", { automate: "APM 802, APM 303", regulateur: "R450" }), B = mk("Fiche B", { automate: "Tous" }), C = mk("Fiche C", {}), D = mk("Fiche <D>", { moteur: "Marque <M>", refs: { moteur: "S12R" } });
  S.fiches = [D, C, B, A]; S.q = ""; openAuto(0); r.haut = tx(".eqb b") === "Automate,Moteur,Régulateur" && !all(".fgrid:not(#flds)").length;
  r.toutes = tx(".k") === "Toutes les fiches" && tx(".flr b") === "Fiche <D>,Fiche A,Fiche B,Fiche C" && tx(".flr small") === "Marque <M>,APM 802, APM 303,Tous les automates";
  const tap = q => document.querySelector("#list " + q).click(); tap('[data-eqf="automate"]'); r.auto = tx(".eqb .on b") === "Automate" && tx(".mqs button") === "Toutes,APM 303,APM 802" && tx(".k") === "APM 303,APM 802,Tous les automates" && tx(".flr b") === "Fiche A,Fiche A,Fiche B";
  tap('[data-ev="APM 802"]'); r.marque = tx(".mqs .on") === "APM 802" && tx(".flr b") === "Fiche A,Fiche B"; E = modelOf("procedure"); await orgPrep("procedure"); r.neuve = E.automate === "APM 802"; E = null;
  tap('[data-eqf="moteur"]'); r.ref = !all(".mqs").length && tx(".k") === "Marque <M>" && tx(".flr small") === "S12R"; tap('[data-eqf="moteur"]'); r.retouche = !S.eq && tx(".k") === "Toutes les fiches";
  tap('[data-eqf="moteur"]'); document.getElementById("hback").click(); r.retour = S.auto == null && !S.eq;
  /* beaucoup de fiches : les dernières ouvertes, et celles sans équipement restent visibles */
  localStorage.removeItem("recents"); S.fiches = S.fiches.concat([1, 2, 3, 4, 5, 6].map(n => mk("Autre " + n, { moteur: "Marque " + n, updatedAt: n }))); openAuto(0); r.modif = tx(".k") === "Dernières modifiées,Sans équipement" && all(".fli")[1].textContent.includes("Fiche C");
  recAdd("effacée"); recAdd(A.id); recAdd(B.id); recAdd(A.id); r.recentes = tx(".k") === "Ouvertes récemment,Sans équipement" && [...all(".fli")[0].querySelectorAll("b")].map(x => x.textContent).join() === "Fiche A,Fiche B";
  openAuto(null); S.fiches = F0; if (R0 == null) localStorage.removeItem("recents"); else localStorage.setItem("recents", R0); renderHome(); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(eqd).every(v => v === true), "équipements sur une rangée, fiches dessous, marques, dernières ouvertes (" + JSON.stringify(eqd) + ")");
// Même hauteur et même écriture pour les lignes de Procédures, Calculs et Mesures (choix de Gio 29/12)
const tail = await pg.evaluate(() => { const F0 = S.fiches, f = modelOf("procedure"), v = q => { const e = document.querySelector("#list " + q), b = e.querySelector(":scope>b") || e; return Math.round(parseFloat(getComputedStyle(e).minHeight)) + "/" + getComputedStyle(b).fontSize };
  f.titre = "Fiche"; f.moteur = "M"; S.fiches = [f]; S.q = ""; openAuto(0); const r = [v(".flr")], eq = v(".eqb button").split("/")[0]; openTst(true, "t"); ccTit(0); r.push(v(".cct"), v(".ccrows button"));
  S.fiches = F0; goUp("t"); return { r, eq } }).catch(e => ({ r: [String(e)] }));
ok(tail.r.length === 3 && new Set(tail.r).size === 1 && tail.r[0].startsWith(tail.eq + "/"), "lignes de même taille dans Procédures et Mesures (" + JSON.stringify(tail) + ")");

// Fiche procédure simple : titre, équipements, étapes avec 📷 Photo / 🖼 Galerie, texte au-dessus de chaque photo ; PDF « Étape 1 », photos en grand
const smp = await pg.evaluate(async () => {
  E = modelOf("procedure"); edHtml(); const b = document.getElementById("edbody");
  const ui = { simple: !!E.simple, rub: b.textContent.includes("Ajouter une rubrique"), cat: !!b.querySelector('[data-k="categorie"]'), cam: [...b.querySelectorAll('button[onclick^="galGo"]')].some(x => x.textContent === "Ajouter une photo"), one: !b.querySelector('button[onclick^="camGo"]') };
  addItem(0); ui.steps = document.querySelectorAll("#edbody .sst").length; E = null;
  const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 750; cv.getContext("2d").fillRect(0, 0, 1000, 750);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  const f = modelOf("procedure"); f.titre = "Simple"; const st = f.sections[0]; st.items = [{ t: "Couper le groupe", files: [{ fid: id, rid: id, shapes: [], cap: "Entrée APM – Menu 55" }] }, { t: "Deux photos", files: [{ fid: id, rid: id, shapes: [], cap: "Gauche" }, { fid: id, rid: id, shapes: [] }] }];
  PREF = f; window.__imgs = []; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null;
  return { ...ui, w: window.__imgs.map(a => Math.round(a[3])).join(","), txt: ["Étape 1", "Étape 2", "Couper le groupe", "Entrée APM - Menu 55", "Gauche"].filter(x => !window.__txt.some(t => t.replace(/[–’]/g, m => m === "–" ? "-" : "'").includes(x))) } });
ok(smp.simple && !smp.rub && !smp.cat && smp.cam && smp.one && smp.steps === 2, "fiche procédure simple : étapes + un seul bouton « Ajouter une photo », sans rubriques ni catégorie (" + JSON.stringify(smp) + ")");
ok(smp.w === "80,80,80" && smp.txt.length === 0, "PDF simple : étapes numérotées, photos à droite du texte, toutes à 8 cm (" + smp.w + " | manque : " + smp.txt + ")");

// Procédure de dépannage : même fiche simple, plus de case « Défaut affiché » (le défaut est dans le titre) ; une ancienne fiche garde son défaut (fiche, PDF, recherche)
const dep = await pg.evaluate(async () => {
  E = modelOf("depannage"); edHtml(); const ui = !!E.simple && !document.querySelector('#edbody input[data-k="defaut"]') && !!document.querySelector('#edbody button[onclick^="galGo"]');
  E.defaut = "Ancien"; edHtml(); const old = !!document.querySelector('#edbody input[data-k="defaut"]'); E = null;
  const f = modelOf("depannage"); f.titre = "Dép"; f.defaut = "Manque préchauffage"; PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null;
  return { ui, old, pdf: window.__txt.some(t => t.includes("Défaut : Manque préchauffage")), srch: match(f, ["prechauffage"]) } });
ok(dep.ui && dep.old && dep.pdf && dep.srch, "procédure de dépannage simple avec le défaut affiché (" + JSON.stringify(dep) + ")");

// Fiche simple : titre d'étape facultatif et sous-étapes (1.1) avec texte et photos
const sst = await pg.evaluate(async () => {
  E = modelOf("procedure"); E.titre = "T"; edHtml(); const tiIn = document.querySelector('#edbody input[data-k="ti"]'); tiIn.value = "Consignation"; ein(tiIn);
  addSub(0, 0); const ta = document.querySelector('#edbody .ssub textarea'); ta.value = "Ouvrir le disjoncteur"; ein(ta);
  E.sections[0].items[0].subs[0].files.push({ fid: "z", rid: "z", shapes: [] }); edHtml(); capIn(0, 0, "0.0", "Disjoncteur"); delFile(0, 0, "0.0");
  const it = JSON.parse(JSON.stringify(E.sections[0].items[0])); const f = E; E = null;
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null;
  return { ti: it.ti, sub: it.subs[0].t, files: it.subs[0].files.length, pdf: window.__txt.includes("Étape 1 – Consignation") && ["1.1", "Ouvrir", "disjoncteur"].every(x => window.__txt.join(" ").includes(x)) } });
ok(sst.ti === "Consignation" && sst.sub === "Ouvrir le disjoncteur" && sst.files === 0 && sst.pdf, "titre d'étape et sous-étapes dans la fiche et le PDF (" + JSON.stringify(sst) + ")");

// Sous-étapes : même aspect partout (« 1.1 – texte » en écriture normale) ; gras seulement pour un début avec deux-points
const ssa = await pg.evaluate(async () => { const f = modelOf("procedure"); f.titre = "T"; f.sections[0].items = [{ t: "a", files: [], subs: ["Purger", "Si désamorcé", "Si rien : pomper"].map(t => ({ t, files: [] })) }];
  PREF = f; window.__txf = []; CAP = []; await toPdf(); CAP = null; PREF = null; return window.__txf.map(x => x[0] + "|" + x[1]) });
ok(["bold|1.1 –", "normal|Purger", "bold|1.2 –", "normal|Si désamorcé", "bold|1.3 –", "bold|Si rien :", "normal|pomper"].every(x => ssa.includes(x)), "sous-étapes : même mise en page partout (" + ssa.join(", ") + ")");

// Ω dans le PDF (« 10 MΩ ») : écrit avec la police Symbol, plus de « M© »
const om = await pg.evaluate(async () => { const f = modelOf("procedure"); f.titre = "Ω"; f.sections[0].items = [{ t: "Attendre plus de 10 MΩ", files: [] }];
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; return window.__txt });
ok(!om.some(t => t.includes("Ω")) && om.includes("Attendre plus de 10 M") && om.includes("W"), "symbole Ω dans le PDF (" + om.join("|") + ")");

// Coller un texte dans une fiche simple : étapes, titres, sous-étapes, photos gardées à leur étape
const pst = await pg.evaluate(() => {
  E = modelOf("procedure"); E.titre = "T"; E.sections[0].items = [{ t: "Schéma", files: [{ fid: "s1", rid: "s1", shapes: [], sz: "tg" }] }, { t: "x", files: [] }, { t: "y", files: [{ fid: "s2", rid: "s2", shapes: [] }] }];
  edHtml(); pasteSteps(0, "**Étape 1 – Schéma de la génératrice**\n\n**Étape 2 – Préparation**\n– Ouvrir le disjoncteur.\n– Retirer la barrette.\nÉtape 3 – Stator\n3.1 Réglage : 500 V DC\n3.2 Branchement : pince rouge sur U\n3.3 Action : plus de 10 MΩ");
  const I = E.sections[0].items, r = I.map(x => (x.ti || "") + "|" + x.t + "|" + x.files.length + "|" + (x.subs || []).map(u => u.t).join("/")).join(" # "); E = null; return r });
ok(pst === "Schéma de la génératrice||1| # Préparation|– Ouvrir le disjoncteur.\n– Retirer la barrette.|0| # Stator||1|Réglage : 500 V DC/Branchement : pince rouge sur U/Action : plus de 10 MΩ", "coller un texte : étapes, titres, sous-étapes, photos gardées (" + JSON.stringify(pst) + ")");

// Émojis retirés du texte du PDF (les polices du PDF ne les ont pas), flèches gardées
const emo = await pg.evaluate(async () => { const f = modelOf("procedure"); f.titre = "🔧 Pompe 📷"; f.sections[0].items = [{ t: "Étape ✅ → suite", files: [] }];
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; return window.__txt.join("|") });
ok(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(emo) && emo.includes("Pompe") && emo.includes("→ suite"), "émojis retirés du PDF (" + emo + ")");

// Coller un texte : « 1.5 V » au début d'une ligne reste du texte (seuls 1.1, 1.2… dans l'étape 1 sont des sous-étapes)
const pst2 = await pg.evaluate(() => { const R = parseSteps("Étape 1 – Mesurer\nRégler à\n1.5 V environ\n1.1 Couper\n1.2 Remettre\nÉtape 2\n2.1 Brancher");
  return R.map(x => x.t + "|" + x.subs.map(u => u.t).join("/")).join(" # ") });
ok(pst2 === "Régler à\n1.5 V environ|Couper/Remettre # |Brancher", "coller un texte : un nombre comme 1.5 V n'est pas pris pour une sous-étape (" + JSON.stringify(pst2) + ")");

// Fiche « Génératrice : Tous » sans aucun modèle : « Génératrice » apparaît dans la rangée et la fiche est dessous
const tous = await pg.evaluate(() => { const f = modelOf("procedure"); f.titre = "Iso Tous"; f.generatrice = "Tous"; S.fiches.push(f); S.q = ""; openAuto(0);
  const t = document.querySelector('#list [data-eqf="generatrice"]');
  openEq("generatrice"); const r = { t: !!t, k: [...document.querySelectorAll("#list .k")].map(x => x.textContent).join(","), cards: [...document.querySelectorAll("#list .flr b")].map(x => x.textContent).join(",") };
  S.fiches = S.fiches.filter(x => x !== f); openAuto(null); return r });
ok(tous.t && tous.k === "Toutes les génératrices" && tous.cards === "Iso Tous", "fiche « Tous » : rangée sous Génératrice (" + JSON.stringify(tous) + ")");

// Fiche simple (dépannage) : une étape peut être liée à une autre fiche (menu « Procédure : »)
const lnk = await pg.evaluate(() => { const p = modelOf("procedure"); p.titre = "Tester une résistance"; p.moteur = "Volvo TAD"; S.fiches.push(p); const ess = modelOf("essai"); ess.titre = "Essai X"; S.fiches.push(ess);
  E = modelOf("depannage"); E.titre = "Défaut préchauffage"; edHtml(); const btn = [...document.querySelectorAll("#edbody .sst button")].find(x => x.textContent.includes("Lier une procédure"));
  let v = null, path = [];
  if (btn) { btn.click(); const q = s => document.querySelector("#ppbody " + s);
    q('[data-pc="Procédures"]').click(); path.push($("#ppbody h2").textContent); q('[data-pe="moteur"]').click(); path.push($("#ppbody h2").textContent);
    q('[data-v="Volvo TAD"]').click(); path.push($("#ppbody h2").textContent); q(".ppc").click(); v = E.sections.find(s => s.type === "etapes").items[0].proc }
  const linked = [...document.querySelectorAll("#edbody .sst button")].some(x => x.textContent.includes("Tester une résistance"));
  const noEss = !procList().some(f => f === ess);
  const r = { simple: !!E.simple, sel: !!btn, ok: same(v, p.id), linked, path: path.join(">"), closed: !$("#ppick").classList.contains("on"), noEss }; E = null; S.fiches = S.fiches.filter(x => x !== p && x !== ess); return r });
ok(lnk.simple && lnk.sel && lnk.ok && lnk.linked && lnk.closed && lnk.noEss && lnk.path === "Procédures>Moteur>Volvo TAD", "fiche dépannage : étape liée à une procédure choisie par les dossiers, pas d'essai (" + JSON.stringify(lnk) + ")");

// Sous-étape (2.2…) liée à une procédure : choix, lien dans le PDF, puis lien enlevé ; l'étape elle-même n'est pas touchée
const lks = await pg.evaluate(async () => { const p = modelOf("procedure"); p.titre = "Réamorcer zorglub"; S.fiches.push(p);
  E = modelOf("depannage"); E.titre = "X"; edHtml(); const i = E.sections.findIndex(s => s.type === "etapes"); addSub(i, 0); addSub(i, 0);
  const it = E.sections[i].items[0]; it.subs[1].t = "Si désamorcé"; edHtml(); const B = () => [...document.querySelectorAll("#edbody .ssub")][1];
  [...B().querySelectorAll("button")].find(x => x.textContent.includes("Lier une procédure")).click(); ppQ("zorglub"); document.querySelector("#ppres .ppc").click();
  const r = { ok: same(it.subs[1].proc, p.id) && !it.proc && !it.subs[0].proc, shown: B().textContent.includes("Réamorcer zorglub") };
  const f = E; PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; r.pdf = window.__txt.includes("Voir annexe 1 : Réamorcer zorglub") && PLNK.length === 1 && same(PLNK[0].id, p.id);
  B().querySelector('[aria-label="Enlever le lien"]').click(); r.del = !it.subs[1].proc; E = null; S.fiches = S.fiches.filter(x => x !== p); return r });
ok(lks.ok && lks.shown && lks.pdf && lks.del, "sous-étape liée à une procédure, lien dans le PDF (" + JSON.stringify(lks) + ")");

// Lier une procédure : la recherche trouve une fiche dans Procédures et Procédures de dépannage (ou seulement dans le dossier ouvert)
const pps = await pg.evaluate(() => { const p = modelOf("procedure"); p.titre = "Contrôle courroie zorglub"; S.fiches.push(p); const d = modelOf("depannage"); d.titre = "Panne zorglub"; S.fiches.push(d);
  E = modelOf("depannage"); E.titre = "X"; edHtml(); ppOpen(E.sections.findIndex(s => s.type === "etapes"), 0);
  const ti = () => [...document.querySelectorAll("#ppres .ppc h2")].map(x => x.textContent).join(",");
  const inp = $("#ppq"); inp.value = "ZORGLUB"; inp.dispatchEvent(new Event("input")); const all = ti();
  ppQ(""); document.querySelector('#ppbody [data-pc="Dépannage"]').click(); $("#ppq").value = "zorglub"; $("#ppq").dispatchEvent(new Event("input")); const dep = ti();
  document.querySelector("#ppres .ppc").click(); const v = E.sections.find(s => s.type === "etapes").items[0].proc;
  const r = { all, dep, ok: same(v, d.id) }; E = null; S.fiches = S.fiches.filter(x => x !== p && x !== d); return r });
ok(pps.all === "Contrôle courroie zorglub,Panne zorglub" && pps.dep === "Panne zorglub" && pps.ok, "lier une procédure : recherche dans les deux dossiers ou dans le dossier ouvert (" + JSON.stringify(pps) + ")");

// Annexes : numéros dans l'ordre des liens, une seule fois par procédure, liens en boucle sans blocage, aussi dans la sauvegarde
const anx = await pg.evaluate(async () => { const N = (t, L) => { const f = modelOf("procedure"); f.titre = t; f.sections[0].items = L.map(p => ({ t: "Texte " + t, files: [], subs: [], proc: p && p.id })); return f };
  const a = N("Aaa", [null]), b = N("Bbb", [a]), c = N("Ccc", [null]), m = N("Mmm", [b, a, b]); a.sections[0].items[0].proc = b.id; c.sections[0].items[0].proc = m.id; a.sections[0].items.push({ t: "x", files: [], subs: [{ t: "y", files: [], proc: c.id }] });
  S.fiches.push(a, b, c, m); window.__txt = []; await pdfBlob(m); const t = window.__txt, n = x => t.filter(y => y === x).length;
  const r = { titres: t.filter(x => ["Mmm", "Aaa", "Bbb", "Ccc"].includes(x)).join(), b: n("Voir annexe 1 : Bbb"), a: n("Voir annexe 2 : Aaa"), c: n("Voir annexe 3 : Ccc"), boucle: n("Procédure : Mmm"), rep: ["Annexe 1", "Annexe 2", "Annexe 3"].every(x => n(x) >= 1) };
  window.__txt = []; await allPdfs(); r.zip = window.__txt.includes("Voir annexe 1 : Bbb") && window.__txt.includes("Annexe 3"); 
  /* sur le site : seulement le lien ; « Envoyer » attend le PDF avec annexes, et c'est lui qui part */
  window.__txt = []; PREF = m; await viewPdf(); PREF = null; const pb = document.getElementById("pvSend");
  r.vue = !window.__txt.some(x => /annexe/i.test(x)) && window.__txt.includes("Procédure : Bbb"); r.attend = pb.disabled;
  window.__txt = []; for (let k = 0; k < 50 && pb.disabled; k++) await new Promise(z => setTimeout(z, 50));
  r.pret = !pb.disabled && window.__txt.includes("Voir annexe 1 : Bbb"); const fu = PV.full; CAP = []; await pdfSave(); r.envoi = !!fu && CAP[0] === fu; CAP = null; pdfClose();
  PREF = c; c.sections[0].items[0].proc = null; await viewPdf(); PREF = null; r.sansLien = !pb.disabled && !PV.full; pdfClose();
  S.fiches = S.fiches.filter(x => ![a, b, c, m].includes(x)); return r });
ok(anx.titres === "Mmm,Bbb,Aaa,Ccc" && anx.b === 3 && anx.a === 2 && anx.c === 1 && anx.boucle === 1 && anx.rep && anx.zip && anx.vue && anx.attend && anx.pret && anx.envoi && anx.sansLien, "PDF : procédures liées en annexe (" + JSON.stringify(anx) + ")");

// PDF fiche simple : lien « Procédure : … » à côté du numéro de l'étape (zone touchable), plus de gros bouton en haut
const plk = await pg.evaluate(async () => { const p = modelOf("procedure"); p.titre = "Test résistance"; S.fiches.push(p);
  const f = modelOf("depannage"); f.titre = "Dépannage résistance"; f.sections[0].items[0].ti = "Contrôle"; f.sections[0].items[0].t = "Tester"; f.sections[0].items[0].proc = p.id;
  PREF = f; window.__txt = []; CAP = []; let e = null; try { await toPdf() } catch (x) { e = x.message } CAP = null; PREF = null;
  const r = { e, txt: window.__txt.some(t => String(t).includes("Voir annexe 1 : Test résistance")), n: PLNK.length, id: PLNK[0] && same(PLNK[0].id, p.id) };
  S.fiches = S.fiches.filter(x => x !== p); return r });
ok(!plk.e && plk.txt && plk.n === 1 && plk.id, "PDF : lien vers la procédure à côté de l'étape (" + JSON.stringify(plk) + ")");

// Gio ajoute lui-même un type d'équipement (ex. Inverseur) : menu dans la fiche, dossier automatique dans Procédures, ligne du PDF, gardé après rechargement
const eqx = await pg.evaluate(async () => { E = modelOf("procedure"); E.titre = "Fiche inverseur"; edHtml(); const b = document.getElementById("eqpick");
  const r = { btn: !!b }; if (!b) return r; b.value = "__eq"; b.onchange(); document.getElementById("neweq").value = "Inverseur"; await eqNewOk();
  const k = (EQUIP.find(x => x[1] === "Inverseur") || [])[0]; r.k = k; r.sel = !!document.querySelector(`#edbody select[data-k="${k}"]`);
  E[k] = "ATS 40"; const f = E; E = null; S.fiches.push(f); S.q = ""; openAuto(0); r.fold = !!document.querySelector(`#list [data-eqf="${k}"]`);
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; r.pdf = window.__txt.some(t => String(t).includes("Inverseur : ATS 40"));
  S.fiches = S.fiches.filter(x => x !== f); const n = EQUIP.length; await load(); r.kept = EQUIP.length === n && EQUIP.some(x => x[0] === k);
  S.listes.eqx = []; EQUIP.splice(4); await DB.put("meta", { k: "listes", v: S.listes }); openAuto(null); return r });
ok(eqx.btn && eqx.sel && eqx.fold && eqx.pdf && eqx.kept, "équipement ajouté par l'utilisateur : menu, dossier, PDF, gardé (" + JSON.stringify(eqx) + ")");

// Un seul menu pour les équipements : rien d'autre dans une fiche neuve, les équipements remplis restent visibles, choisir un équipement affiche son menu
const eq1 = await pg.evaluate(() => { const seen = () => [...document.querySelectorAll("#edbody .eqs select[data-k]")].map(x => x.dataset.k).join(), opt = () => [...document.getElementById("eqpick").options].map(o => o.value).join();
  const L = S.listes.moteur, r = {}; E = modelOf("procedure"); edOpen(); r.vide = seen(); r.menu = opt();
  E = modelOf("procedure"); E.generatrice = "Tous"; E.automate = "APM 802, APM 202"; edOpen(); r.rempli = seen(); r.reste = opt();
  S.listes.moteur = ["Volvo"]; let p = document.getElementById("eqpick"); p.value = "moteur"; p.onchange(); r.choisi = seen(); r.saisie = !!document.getElementById("newv");
  S.listes.moteur = []; eqOn.delete("moteur"); edHtml(); p = document.getElementById("eqpick"); p.value = "moteur"; p.onchange(); r.saisieVide = !!document.getElementById("newv");
  r.garde = E.generatrice === "Tous" && E.automate === "APM 802, APM 202"; S.listes.moteur = L; edCancel(); E = null; return r });
ok(eq1.vide === "" && eq1.menu === ",automate,generatrice,moteur,regulateur,__eq" && eq1.rempli === "automate,generatrice" && eq1.reste === ",moteur,regulateur,__eq" && eq1.choisi === "automate,generatrice,moteur" && !eq1.saisie && eq1.saisieVide && eq1.garde,
  "un seul menu pour ajouter un équipement (" + JSON.stringify(eq1) + ")");

// Référence sous la marque (ex. Moteur → Mitsubishi → S12R) : case dans la fiche, sous-dossier, PDF, recherche, liste gardée ; effacée si la marque change
const rf = await pg.evaluate(async () => { const r = {}, M = S.listes.moteur, R0 = S.listes.refs, L0 = await DB.get("meta", "listes");
  S.listes.moteur = ["Marque A", "Marque B"]; S.listes.refs = {}; E = modelOf("procedure"); E.titre = "Fiche réf"; edOpen(); eqPick("moteur");
  const mk = v => { const s = document.querySelector('#edbody select[data-k="moteur"]'); s.value = v; s.onchange() }, inp = () => document.querySelector('#edbody [data-newref="moteur"]');
  r.avant = !inp(); mk("Marque A"); r.saisie = !!inp(); inp().value = "S12R"; await refNew(inp());
  r.fiche = E.refs && E.refs.moteur === "S12R" && document.querySelector('#edbody select[data-ref="moteur"]').value === "S12R";
  mk("Marque B"); r.efface = !E.refs && !!inp() && !document.querySelector('#edbody select[data-ref="moteur"]'); mk("Tous"); r.tous = !inp(); mk("Marque A");
  showAdd("ref:moteur"); inp().value = "s 12r"; await refNew(inp()); r.doublon = E.refs.moteur === "S12R" && refList("moteur", "Marque A").length === 1;
  const f = E, g = modelOf("procedure"); g.titre = "Sans réf"; g.moteur = "Marque A"; edOn = false; closeOv("ed"); S.fiches.push(f, g); S.q = ""; openAuto(0); openEq("moteur", "Marque A");
  const T = () => document.getElementById("list").textContent; r.dossier = [...document.querySelectorAll("#list .flr")].map(x => x.textContent).join() === "Fiche réfS12R,Sans réf" && T().includes("Marque A");
  PREF = f; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; r.pdf = window.__txt.some(t => t.includes("Moteur : Marque A S12R")); r.cherche = match(f, ["s12r"]) && !match(g, ["s12r"]);
  S.fiches = S.fiches.filter(x => x !== f && x !== g); await load(); r.garde = refList("moteur", "Marque A").join() === "S12R";
  if (L0) await DB.put("meta", L0); else await DB.del("meta", "listes"); S.listes.moteur = M; S.listes.refs = R0; await load(); openAuto(null); return r });
ok(Object.values(rf).every(Boolean), "référence sous la marque (" + JSON.stringify(rf) + ")");

// Place de chaque photo : à droite (8 cm) ou grande en dessous (pleine largeur)
const plc = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 750; cv.getContext("2d").fillRect(0, 0, 1000, 750);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.titre = "Place"; E.sections[0].items[0].files = [{ fid: id, rid: id, shapes: [] }, { fid: id, rid: id, shapes: [] }]; edHtml();
  const segs = document.querySelectorAll("#edbody .seg").length; plSet(0, 1, "0", "g"); const on = document.querySelectorAll("#edbody .seg button.on")[1].textContent;
  PREF = E; window.__imgs = []; CAP = []; await toPdf(); CAP = null; PREF = null; const w = window.__imgs.map(a => Math.round(a[3])).join(","); E = null; return { segs, on, w } });
ok(plc.segs === 2 && plc.on === "Grande, en dessous" && plc.w === "80,160", "photo à droite ou grande en dessous, au choix (" + JSON.stringify(plc) + ")");

// Fiche simple : les textes écrits sur la photo restent sur la photo, à leur place (pas recopiés en petit dessous)
const asis = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 750; cv.getContext("2d").fillRect(0, 0, 1000, 750);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.titre = "Sur la photo"; E.sections[0].items[0].files = [{ fid: id, rid: id, shapes: [{ t: "a", x1: 100, y1: 100, x2: 300, y2: 300 }, { t: "t", x: 320, y: 320, s: "le nom du label" }, { t: "c", x: 600, y: 400, r: 50, c: "en bleu la variable" }] }, { fid: id, rid: id, pl: "g", shapes: [{ t: "t", x: 50, y: 50, s: "tapé l'entrée" }] }];
  PREF = E; window.__imgs = []; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; const t = window.__txt.join("|");
  const sk = await new Promise(async ok => { await annOpen(0, 0, "0"); for (let k = 0; k < 50 && !A; k++) await new Promise(r => setTimeout(r, 50)); const T = (x, y, id) => new Touch({ identifier: id, target: $("#cvw"), clientX: x, clientY: y }), wr = $("#cvw").getBoundingClientRect(), mx = wr.left + 100, my = wr.top + 80;
    $("#cvw").dispatchEvent(new TouchEvent("touchstart", { touches: [T(mx - 20, my, 1), T(mx + 20, my, 2)], cancelable: true, bubbles: true }));
    $("#cvw").dispatchEvent(new TouchEvent("touchmove", { touches: [T(mx - 40, my, 1), T(mx + 40, my, 2)], cancelable: true, bubbles: true }));
    $("#cvw").dispatchEvent(new TouchEvent("touchend", { touches: [], cancelable: true, bubbles: true })); const zp = A.z; annZoomTo(1);
    annDrawOn(true); window.__zp = zp; const cv = $("#cv"), R = cv.getBoundingClientRect(), ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { clientX: R.left + x * R.width, clientY: R.top + y * R.height, pointerId: 1, isPrimary: true, bubbles: true }));
    ev("pointerdown", .1, .5); for (let k = 1; k <= 10; k++) ev("pointermove", .1 + k * .06, .5 + k * .02); ev("pointerup", .7, .7); const t = A.shapes[A.shapes.length - 1].t; annClose(false); ok(t) });
  const ui = sk === "a" && Math.abs(window.__zp - 2) < .05 && !document.querySelector("#ann #tools") && document.querySelectorAll("#anlg button").length === 2 && annMode({ shapes: [{ t: "r", c: "a" }] }) === "nom" && annMode({ lg: "num", shapes: [] }) === "num";
  const r = { ui, sk, imgs: window.__imgs.length, below: ["le nom du label", "en bleu la variable", "tapé l'entrée"].filter(x => t.includes(x)).join("|") }; E = null; return r });
const seul = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.titre = "Numéros seuls"; E.sections[0].items = [{ t: "1 Taper l'entrée\nVoir la variable (2), puis valider.\n24 V sur la borne", files: [{ fid: id, rid: id, lg: "seul", shapes: [{ t: "r", x: 200, y: 150, rx: 80, ry: 40 }, { t: "e", x: 500, y: 400, rx: 60, ry: 60 }] }] }, { t: "24 V sur la borne (3)", files: [] }];
  PREF = E; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; const t = window.__txt; E = null;
  return { n1: t.includes("1") && t.some(x => x.startsWith("Taper")), n2: t.includes("2") && t.includes(",") && t.some(x => x.startsWith("puis")), keep: t.some(x => x.includes("24 V sur la borne (3)")) } });
const grp = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.titre = "Flèches"; E.sections[0].items = [{ t: "1 Les cosses", files: [{ fid: id, rid: id, lg: "num", shapes: [{ t: "a", x1: 100, y1: 100, x2: 300, y2: 300, c: "Cosses" }, { t: "a", x1: 101, y1: 101, x2: 500, y2: 200 }, { t: "a", x1: 100, y1: 100, x2: 200, y2: 500 }] }, { fid: id, rid: id, lg: "num", shapes: [{ t: "a", x2: 400, y2: 100, x1: 200, y1: 500, c: "Bornes" }, { t: "a", x2: 415, y2: 112, x1: 600, y1: 500 }, { t: "a", x2: 390, y2: 95, x1: 700, y1: 300 }] }] }];
  PREF = E; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; const t = window.__txt; E = null; return { one: t.filter(x => x === "Cosses").length, inv: t.filter(x => x === "Bornes").length, two: t.includes("3") } });
const annc = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .9)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.simple = true; E.sections[0].items = [{ t: "", files: [{ fid: id, rid: id, lg: "seul", shapes: [{ t: "r", x: 200, y: 150, rx: 80, ry: 40 }, { t: "e", x: 500, y: 400, rx: 60, ry: 60 }] }] }];
  await annOpen(0, 0, "0"); for (let k = 0; k < 50 && !A; k++) await new Promise(r => setTimeout(r, 50));
  const d = $("#cv").getContext("2d").getImageData(0, 0, 800, 600).data; let blue = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > 180 && d[i] < 90) blue++; annClose(false); E = null; return blue });
const nord = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .9)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.simple = true; E.sections[0].items = [{ t: "", files: [{ fid: id, rid: id, lg: "seul", shapes: [{ t: "e", x: 500, y: 450, rx: 60, ry: 60 }, { t: "r", x: 200, y: 200, rx: 80, ry: 40 }] }] }];
  await annOpen(0, 0, "0"); for (let k = 0; k < 50 && !A; k++) await new Promise(r => setTimeout(r, 50));
  A.shapes.push({ t: "r", x: 600, y: 80, rx: 50, ry: 30 }); annDraw(); const c = document.createElement("canvas"); c.width = c.height = 1;
  const N = annPaint(c.getContext("2d"), { shapes: A.shapes, lg: "seul" }, 800, 600, .1), n = y => (N.find(p => p.q && p.q.y === y) || {}).n; const r = [n(200), n(450), n(80)].join(","); annClose(false); E = null; return r });
ok(nord === "1,2,3", "numéros : les anciens gardent leur numéro, un nouveau tracé prend le suivant (" + nord + ")");
const cote = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.simple = true; E.titre = "Menus"; E.sections[0].items = [{ t: "Aller dans les menus", files: [0, 1, 2, 3].map(() => ({ fid: id, rid: id, pl: "c" })) }];
  PREF = E; window.__imgs = []; CAP = []; await toPdf(); CAP = null; PREF = null; E = null; const I = window.__imgs.slice(-4);
  return { n: I.length, row1: new Set(I.slice(0, 3).map(a => Math.round(a[2]))).size, cols: new Set(I.slice(0, 3).map(a => Math.round(a[1]))).size, row2: I[3] && I[3][2] > I[0][2] + 30 && Math.round(I[3][1]) === Math.round(I[0][1]) } });
ok(cote.n === 4 && cote.row1 === 1 && cote.cols === 3 && cote.row2, "photos côte à côte : 3 par ligne, la 4e dessous (" + JSON.stringify(cote) + ")");
const tapn = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .9)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  E = modelOf("procedure"); E.simple = true; E.sections[0].items = [{ t: "", files: [{ fid: id, rid: id, lg: "num", shapes: [{ t: "r", x: 200, y: 150, rx: 80, ry: 40 }, { t: "e", x: 500, y: 400, rx: 60, ry: 60, c: "Bornes" }] }] }];
  await annOpen(0, 0, "0"); for (let k = 0; k < 50 && !A; k++) await new Promise(r => setTimeout(r, 50)); openOv("ann"); await new Promise(r => setTimeout(r, 100));
  const n = A.N.find(p => p.i === 1), c = $("#cv"), R = c.getBoundingClientRect(); const ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: R.left + x * R.width / c.width, clientY: R.top + y * R.height / c.height, pointerId: 1, isPrimary: true, bubbles: true }));
  ev("pointerdown", n.x, n.y); ev("pointerup", n.x, n.y);
  const col = getComputedStyle($("#ct")).borderTopColor, oc = getComputedStyle($("#ct")).outlineColor, st = document.activeElement === $("#ct"); const n1 = A.N.find(p => p.i === 0); ev("pointerdown", n1.x, n1.y); ev("pointerup", n1.x, n1.y); const col1 = getComputedStyle($("#ct")).borderTopColor; ev("pointerdown", n.x, n.y); ev("pointerup", n.x, n.y);
  const shown = $("#ct").value; $("#ct").value = "Cosses"; annOk();
  const m = A.N.find(p => p.i === 1); ev("pointerdown", m.x, m.y); ev("pointermove", m.x + 60, m.y + 40); ev("pointermove", 700, 100); ev("pointerup", 700, 100); const np = A.shapes[1].np, m2 = A.N.find(p => p.i === 1);
  const r = { N: A.N.length, shown, col: [col1, col, st ? oc : col].join(" ") === [1, 2, 2].map(k => "rgb(" + nrgb(k).join(", ") + ")").join(" "), c: A.shapes[1].c, moved: !!np && Math.abs(m2.x - 700) < 5 && Math.abs(m2.y - 100) < 5, ask: $("#cm").style.display }; annClose(false); E = null; return r });
ok(tapn.N === 2 && tapn.shown === "Bornes" && tapn.c === "Cosses" && tapn.moved && tapn.ask === "none", "Annoter : toucher un numéro ouvre sa légende, le faire glisser le déplace (" + JSON.stringify(tapn) + ")");
ok(tapn.col, "Annoter : le tour de la case légende prend la couleur du numéro touché");
const suite = await pg.evaluate(async () => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  const z = (a, b) => ({ fid: id, rid: id, pl: "c", lg: "num", shapes: [{ t: "r", x: 200, y: 150, rx: 80, ry: 40, c: a }, { t: "e", x: 500, y: 400, rx: 60, ry: 60, c: b }] });
  E = modelOf("procedure"); E.simple = true; E.titre = "Suite"; E.sections[0].items = [{ t: "Menus", files: [z("Menu", "Alternateur"), z("Réglages", "Tension")] }];
  const h = document.createElement("div"); h.innerHTML = phsHtml(0, "0", E.sections[0].items[0].files); const ui = h.querySelectorAll(".sph").length === 1 && h.querySelectorAll(".sph img").length === 2 && !!h.querySelector(".phplus") && !h.querySelector(".seg");
  const n0 = await annN0(0, 1, "0");
  PREF = E; window.__txt = []; CAP = []; await toPdf(); CAP = null; PREF = null; E = null; const t = window.__txt; return { ui, n0, n4: t.includes("4") && t.includes("Tension") } });
ok(suite.ui && suite.n0 === 2 && suite.n4, "photos ajoutées avec « + » : en rangée, numéros à la suite d'une photo à l'autre (" + JSON.stringify(suite) + ")");
ok(annc > 50, "Annoter (fiche simple) : mêmes couleurs que le PDF (" + annc + " points bleus)");
ok(grp.one === 1 && grp.inv === 1 && !grp.two, "plusieurs flèches qui partent du même point, ou dont les pointes se rejoignent : un seul numéro (" + JSON.stringify(grp) + ")");
ok(seul.n1 && seul.n2 && seul.keep, "« Numéros seuls » : numéros du texte de l'étape dans un rond, seulement si l'étape a une telle photo (" + JSON.stringify(seul) + ")");
ok(asis.imgs === 2 && asis.below === "le nom du label|en bleu la variable" && asis.ui, "photo annotée : seulement « Entourer » ; plusieurs zones = numéros + légende en bas, une seule = nom à côté (" + JSON.stringify(asis) + ")");

// Case « À finir » : la fiche va seulement dans le dossier « À finir » de l'accueil (qui n'existe que s'il y a des fiches à finir)
const afn = await pg.evaluate(async () => { openAuto(null); const t0 = !document.querySelector('#list [data-key="f"]');
  E = modelOf("procedure"); edHtml(); const box = !!document.querySelector('#edbody .afc input'); afSet(true); const f = E; E = null;
  f.titre = "Pas finie"; f.automate = "APM 9"; f.id = uid(); await DB.put("fiches", f); await load(); openAuto(null);
  const tile = document.querySelector('#list [data-key="f"]'), n = tile && tile.textContent.includes("1 fiche");
  openAf(); const inAf = document.querySelector("#list").textContent.includes("Pas finie") && [...document.querySelectorAll("#list .k")].some(k => k.textContent === "Procédures");
  openAuto(0); openEq("automate"); const notProc = !document.querySelector("#list").textContent.includes("APM 9");
  f.afinir = undefined; delete f.afinir; await DB.put("fiches", f); await load(); openAuto(0); openEq("automate"); const back = document.querySelector("#list").textContent.includes("APM 9");
  await DB.del("fiches", f.id); await load(); openAuto(null); return { t0, box, n, inAf, notProc, back } });
ok(Object.values(afn).every(Boolean), "fiche « À finir » rangée dans son dossier puis à sa place une fois finie (" + JSON.stringify(afn) + ")");
// Fiche client « À finir » : case présente, rangée dans « À finir » sous le nom du client, plus dans le dossier du client
const afc = await pg.evaluate(async () => { E = modelOf("essai"); edHtml(); const box = !!document.querySelector('#edbody .afc input'); afSet(true); const f = E; E = null;
  f.titre = "Essai pas fini"; f.id = uid(); f.sections[0].data = Object.assign(f.sections[0].data || {}, { client: "Client Test" }); await DB.put("fiches", f); await load();
  openAf(); const inAf = document.querySelector("#list").textContent.includes("Essai pas fini") && [...document.querySelectorAll("#list .k")].some(k => k.textContent === "Client : Client Test");
  openAuto(null); const notCl = !S.fiches.filter(x => !x.afinir).some(x => clientOf(x) === "Client Test");
  await DB.del("fiches", f.id); await load(); openAuto(null); return { box, inAf, notCl } });
ok(Object.values(afc).every(Boolean), "fiche client « À finir » rangée sous le nom du client dans « À finir » (" + JSON.stringify(afc) + ")");

// Fiche sans client ni dossier : « À finir » se coche toute seule au retour + Enregistrer, et se décoche dès que la fiche peut se ranger
const afa = await pg.evaluate(async () => { const r = {}, get = id => S.fiches.find(f => f.id === id), home = () => { S.back = []; closeSheet(); openAuto(null); return document.querySelector("#list").textContent };
  const put = async (g, n) => { E = JSON.parse(JSON.stringify(g)); edOpen(); n(E); edBack(); r.ask = document.getElementById("edq").classList.contains("on"); closeOv("edq"); await edSave(); closeOv("pv") };
  const g = modelOf("iso2"), id = g.id, ident = f => f.sections.find(s => s.form === "isoident").data; await put(g, e => { ident(e).repere = "GE auto" });
  r.auto = get(id).afinir === 1 && get(id).afauto === 1; r.home = !home().includes("Autres fiches"); openAf(); r.inAf = document.querySelector("#list").textContent.includes("GE auto");
  await put(get(id), e => { ident(e).client = "Client Auto" }); r.range = !get(id).afinir && !get(id).afauto; home(); openClient("client auto"); r.client = document.querySelector("#list").textContent.includes("GE auto");
  /* cochée par Gio : reste cochée même avec un client */
  await put(get(id), () => afSet(true)); await put(get(id), e => { ident(e).repere = "GE main" }); r.main = get(id).afinir === 1 && !get(id).afauto;
  /* ancienne fiche déjà en bas de l'accueil : rangée à l'ouverture du classeur ; dossier supprimé : pareil */
  const o = await DB.get("fiches", id); delete o.afinir; delete ident(o).client; await DB.put("fiches", o); await load(); r.old = get(id).afauto === 1 && !home().includes("Autres fiches");
  await put(get(id), e => { S.listes.dossier.push("Dos auto"); e.dossier = "Dos auto" }); r.dos = !get(id).afinir;
  const i = S.listes.dossier.indexOf("Dos auto"), b = document.createElement("button"); await dirDel(i, b); await dirDel(i, b); r.dosDel = get(id).afauto === 1 && !home().includes("Autres fiches");
  /* procédure : il manque le titre ou l'équipement ; décochée exprès par Gio = respecté */
  const p = modelOf("procedure"), P = () => get(p.id); await put(p, e => { e.sections[0].items[0].t = "a" }); r.titre = P().titre === "Sans titre" && P().afauto === 1 && document.getElementById("toast").textContent.includes("le titre et l’équipement");
  E = JSON.parse(JSON.stringify(P())); edOpen(); r.vide = document.querySelector('#edbody [data-k="titre"]').value === ""; await dropDraft(); closeOv("ed");
  await put(P(), e => { e.titre = "Proc auto" }); r.eq = P().afauto === 1; await put(P(), e => { e.automate = "APM 7" }); r.eqOk = !P().afinir;
  await put(P(), e => { e.automate = "" }); r.eq2 = P().afauto === 1; await put(P(), () => afSet(false)); await put(P(), e => { e.titre = "Proc auto 2" }); r.force = !P().afinir;
  await DB.del("fiches", id); await DB.del("fiches", p.id); await load(); await setDirty(false); home(); return r });
ok(Object.values(afa).every(Boolean), "fiche sans client ni dossier : « À finir » cochée toute seule, décochée une fois rangeable (" + JSON.stringify(afa) + ")");

// Photos à placer : réserve d'une fiche « À finir » (originaux intacts, placées à une étape, case bloquée tant qu'il en reste)
const rsv = await pg.evaluate(async () => { const r = {}, has = async id => !!(await DB.get("fichiers", id)), tick = () => document.querySelector("#edbody .afc input");
  const c = document.createElement("canvas"); c.width = 3200; c.height = 2400; c.getContext("2d").fillRect(0, 0, 900, 900); const b = await new Promise(k => c.toBlob(k, "image/jpeg", .95));
  const mk = n => new File([b], n, { type: "image/jpeg" }), give = L => onFiles({ target: { files: L, value: "" } });
  E = modelOf("procedure"); E.titre = "Réserve"; edOpen(); r.hid = !document.querySelector("#edbody .afr button"); openOv("qual"); r.plain = !document.querySelector("#qualr img"); closeOv("qual");
  afSet(true); r.shown = !!document.querySelector("#edbody .afr button") && document.querySelectorAll("#edbody .cam").length === 1; PICK = { res: 1 }; await give([mk("a.jpg"), mk("b.jpg"), mk("c.jpg"), new File([new Uint8Array(50)], "x.heic", { type: "image/heic" })]);
  r.three = E.res.length === 3 && /illisible/.test(document.querySelector("#toast").textContent); const [A1, B1, C1] = E.res; r.orig = (await DB.get("fichiers", A1.fid)).blob.size === b.size;
  // logo « voir » : nombre de photos, entourer dans la réserve sans toucher à l'original, puis le dessin suit la photo dans l'étape
  r.cnt = document.querySelectorAll("#edbody .cam")[1].textContent === "3"; rsOpen(); r.grid = document.querySelectorAll("#rsvb img").length === 3;
  // en grand : glisser le doigt fait défiler, sans sortir de la liste ; un simple toucher ferme
  { const g = document.getElementById("big"), n = () => document.getElementById("bign").textContent, w = () => new Promise(k => setTimeout(k, 120));
    const sw = async (a, z) => { for (const [t, x] of [["pointerdown", a], ["pointermove", z], ["pointerup", z]]) g.dispatchEvent(new PointerEvent(t, { isPrimary: true, clientX: x, clientY: 300, bubbles: true })); g.click(); await w() };
    await rsZoom(0); const s = [n()], u = [document.getElementById("bigimg").src]; await sw(300, 100); s.push(n()); u.push(document.getElementById("bigimg").src); await sw(300, 100); s.push(n()); await sw(300, 100); s.push(n()); await sw(100, 300); s.push(n());
    r.swipe = s.join() === "1 / 3,2 / 3,3 / 3,3 / 3,2 / 3" && u[0] !== u[1] && g.style.display === "flex"; await sw(200, 200); r.tapClose = g.style.display === "none" && !ZG }
  await annOpen("res", 0); for (let k = 0; k < 100 && !A; k++) await new Promise(r => setTimeout(r, 50)); const W = A.im.width; A.shapes.push({ t: "e", x: W / 2, y: 600, rx: 200, ry: 100, c: "Borne" }); const rid0 = A1.rid; await annClose(true);
  r.ann = W === 2000 && E.res[0].shapes.length === 1 && E.res[0].rid !== rid0 && (await DB.get("fichiers", A1.fid)).blob.size === b.size && document.getElementById("rsv").classList.contains("on"); closeOv("rsv");
  { const o = E; E = JSON.parse(JSON.stringify(E)); galGo(0, "0"); rsPick(0); await qualGo(85); const q = E.sections[0].items[0].files[0]; r.follow = q.shapes[0].x === 1500 && q.shapes[0].rx === 300 && q.shapes[0].c === "Borne" && q.rid !== q.fid; E = o; edHtml() }
  tick().checked = false; afSet(false); r.lock = E.afinir === 1 && tick().checked;
  const id = E.id; await edSave(); closeOv("pv"); await cleanup(); r.keep = await has(A1.fid) && await has(A1.rid); r.dirty = S.dirty;
  // la copie n'emporte pas la réserve
  S.cur = id; await dupSheet(); r.dup = !E.res && E.id !== id; const cid = E.id; await dropDraft(); closeOv("ed"); await DB.del("fiches", cid); await load();
  // b puis a placées dans l'étape 1, dans l'ordre touché, allégées ; c reste
  S.cur = id; editSheet(); galGo(0, "0"); r.list = document.querySelectorAll("#qualr img").length === 3; rsPick(1); rsPick(0); await qualGo(0);
  const F = E.sections[0].items[0].files, sz = await imgSize(await furl(F[0].fid)); r.placed = F.length === 2 && sz.w === 2000 && E.res.length === 1 && E.res[0].fid === C1.fid;
  // retirée de l'étape : revient dans la réserve, même après « Enregistrer », avec l'original intact et ses dessins ; étape supprimée aussi
  { const T = () => new Promise(k => setTimeout(k, 250)), keepE = JSON.stringify(E), I = () => E.sections[0].items[0].files;
    await edSave(); closeOv("pv"); await cleanup(); S.cur = id; editSheet(); I()[0].shapes = [{ t: "e", x: 1000, y: 600, rx: 200, ry: 100 }]; const f0 = I()[0].src.fid;
    delFile(0, 0, "0"); await T(); const z = E.res[E.res.length - 1]; r.back = E.res.length === 2 && I().length === 1 && z.fid === f0 && (await DB.get("fichiers", f0)).blob.size === b.size && await has(z.rid);
    galGo(0, "0"); rsPick(1); await qualGo(85); r.again = I()[1].shapes[0].x === 1500 && I()[1].src.w === 3000;
    delFile(0, 1, "0"); await T(); await annOpen("res", 1); for (let k = 0; k < 100 && !A; k++) await new Promise(r => setTimeout(r, 50)); r.scale = Math.round(A.shapes[0].x) === 1000; await annClose(false);
    addItem(0); delItem(0, 0); await T(); r.step = E.res.length === 3;
    galGo(0, "0"); PICK.q = 0; closeOv("qual"); await give([mk("e.jpg")]); delFile(0, 0, "0"); await T(); r.direct = E.res.length === 4 && await has(E.res[3].fid);
    await dropDraft(); E = JSON.parse(keepE); E.updatedAt = Date.now(); E.sections[0].items[0].files = []; E.res = [A1, B1, C1]; await edSave(); closeOv("pv"); r.orig3 = await has(A1.fid) && await has(B1.fid);
    S.cur = id; editSheet(); E = JSON.parse(keepE); }
  // autre photo : toujours possible, la réserve ne bouge pas
  galGo(0, "0"); closeOv("qual"); PICK.q = 85; await give([mk("d.jpg")]); r.other = E.sections[0].items[0].files.length === 3 && E.res.length === 1;
  // abandon : la fiche enregistrée garde ses 3 photos à placer
  edCancel(); await cleanup(); r.cancel = S.fiches.find(f => f.id === id).res.length === 3 && await has(A1.fid);
  S.cur = id; editSheet(); galGo(0, "0"); rsPick(0); rsPick(1); await qualGo(85); r.hq = E.sections[0].items[0].files[0].q === 85;
  rsOpen(); const x = document.querySelector("#rsvb b"); rsDel(0, x); r.arm = E.res.length === 1; rsDel(0, x); r.gone = E.res.length === 0 && !document.getElementById("rsv").classList.contains("on");
  tick().checked = false; afSet(false); r.free = !E.afinir && !document.querySelector("#edbody .cam");
  await edSave(); closeOv("pv"); r.del = !await has(A1.fid) && !await has(B1.fid) && !await has(C1.fid) && await has(S.fiches.find(f => f.id === id).sections[0].items[0].files[0].fid);
  await DB.del("fiches", id); await load(); await cleanup(); await setDirty(false); S.back = []; closeSheet(); openAuto(null); return r });
ok(Object.values(rsv).every(Boolean), "photos à placer d'une fiche « À finir » (" + JSON.stringify(rsv) + ")");

// Plusieurs automates sur une fiche (APM 802, APM 202) : la fiche est dans les 2 dossiers ; plus de « + Nouveau dossier ici » dans les procédures
const mau = await pg.evaluate(async () => {
  E = modelOf("procedure"); E.titre = "Multi"; S.listes.automate = ["APM 202", "APM 802"]; edHtml(); eqAdd("automate", "APM 802"); eqAdd("automate", "APM 202");
  const chips = document.querySelectorAll("#edbody .chip").length, val = E.automate, multiOther = !document.querySelector('#edbody .chip ~ * select[onchange^="eqAdd(\'moteur"]');
  eqDel("automate", 0); const afterDel = E.automate; eqAdd("automate", "APM 802"); const f = E; E = null; S.fiches.push(f); S.q = ""; openAuto(0); const nh = !!document.querySelector("#list .nhb"); openEq("automate");
  const names = [...document.querySelectorAll("#list .fli")].filter(x => x.textContent.includes("Multi")).map(x => x.previousElementSibling.textContent).join(",");
  S.fiches = S.fiches.filter(x => x !== f); openAuto(null);
  return { chips, val, afterDel, names, nh } });
ok(mau.chips === 2 && mau.val === "APM 802, APM 202" && mau.afterDel === "APM 202" && mau.names === "APM 202,APM 802" && !mau.nh, "plusieurs automates sur une fiche, dans chaque dossier ; pas de « Nouveau dossier ici » (" + JSON.stringify(mau) + ")");

// Ancienne procédure → « Modifier » ouvre le nouveau format en étapes, photos, dessins et taille gardés
const cvt = await pg.evaluate(() => {
  const f = modelOf("procedure"); delete f.simple; f.titre = "Ancienne"; const a = newSection("texte", "Commentaire"); a.texte = "Shémas génératrice"; a.files = [{ fid: "x1", rid: "x1", shapes: [{ t: "c", x: 1, y: 1, r: 5, c: "Rotor" }] }];
  const p = newSection("photos", "Photos"); p.files = [{ fid: "x2", rid: "x2", shapes: [], sz: "tg" }]; const t = newSection("texte", "Sécurité"); t.texte = "Consigner"; f.sections = [a, p, t, newSection("photos", "Photos")];
  S.fiches.push(f); S.cur = f.id; editSheet(); const st = E.sections[0];
  const r = { simple: E.simple, n: E.sections.length, steps: st.items.map(i => i.t + ":" + i.files.length).join("|"), shape: st.items[0].files[0].shapes[0].c, ui: !!document.querySelector("#edbody .sst"), tg: st.items[1].files[0].sz, saved: !cur().simple };
  closeOv("ed"); edOn = false; S.fiches = S.fiches.filter(x => x !== f);
  E = modelOf("depannage"); delete E.simple; E.sections = [newSection("form", "Défaut", "defaut")]; r.keepOld = !toSimpleOk(E); E = null; return r });
ok(cvt.simple && cvt.n === 1 && cvt.steps === "Shémas génératrice:1|:1|Sécurité\nConsigner:0" && cvt.shape === "Rotor" && cvt.ui && cvt.tg === "tg" && cvt.saved && cvt.keepOld, "ancienne procédure ouverte au nouveau format sans rien perdre (" + JSON.stringify(cvt) + ")");

// Anciens dossiers automatiques (Moteur, Cuve gasoil…) : retirés une seule fois, seulement s'ils sont vides
const oc = await pg.evaluate(async () => {
  const keep = S.listes.dossier.slice(); S.listes.dossier.push("Moteur", "Cuve gasoil"); const f = modelOf("procedure"); f.titre = "Dans Moteur"; f.dossier = "Moteur"; S.fiches.push(f);
  await DB.del("meta", "orgclean"); await orgCleanup(); const r1 = S.listes.dossier.join(",");
  S.listes.dossier.push("Alternateur"); await orgCleanup(); const r2 = S.listes.dossier.includes("Alternateur");
  S.fiches = S.fiches.filter(x => x !== f); S.listes.dossier = keep; await DB.put("meta", { k: "listes", v: S.listes });
  modelOf("procedure"); E = modelOf("procedure"); await orgPrep("procedure"); const r3 = S.listes.dossier.includes("Moteur"); E = null;
  return { r1, r2, r3 } });
ok(oc.r1.includes("Moteur") && !oc.r1.includes("Cuve gasoil"), "anciens dossiers vides retirés, ceux avec des fiches gardés");
ok(oc.r2, "retrait fait une seule fois (un dossier recréé ensuite est gardé)");
ok(!oc.r3, "une nouvelle procédure ne recrée plus les dossiers automatiquement");

// Import d'une fiche incomplète (rubrique sans étapes ni photos) : complétée, le classeur redémarre normalement
const imp = await pg.evaluate(async () => {
  const j = { fiches: [{ id: "imp1", titre: "Fiche importée", categorie: "procédure", sections: [{ type: "texte", titre: "Commentaire", texte: "Bonjour" }, null] }] };
  j.fiches.unshift(...S.fiches);
  await importFile({ target: { files: [new File([zip([{ n: "fiches.json", d: new TextEncoder().encode(JSON.stringify(j)) }])], "s.zip")], value: "" } }); await impGo();
  const x = await DB.get("fiches", "imp1"); CAP = []; S.cur = "imp1"; await toPdf(); const n = CAP.length; CAP = null; S.cur = null;
  return { ok: !!x && x.sections.length === 1 && Array.isArray(x.sections[0].items) && Array.isArray(x.sections[0].files), pdf: n } });
ok(imp.ok, "fiche importée incomplète : complétée avant d'être enregistrée");
ok(imp.pdf === 1, "PDF de la fiche importée");
await pg.evaluate(async () => { await DB.put("fiches", { id: "imp2", titre: "Abîmée", sections: [{ type: "etapes" }] }) });
await pg.reload(); await wait(800);
ok(await pg.evaluate(() => !!db && S.fiches.some(f => f.id === "imp2")), "une fiche abîmée ne bloque pas le démarrage");
await pg.evaluate(async () => { await DB.del("fiches", "imp1"); await DB.del("fiches", "imp2"); await load(); renderHome();
  document.querySelectorAll(".ov").forEach(o => o.classList.remove("on")); window.showPdf = async (blob, name) => { PV = { blob, name }; openOv("pv") } });

// Restauration ZIP : si une écriture échoue, rien n'est effacé
const rz = await pg.evaluate(async () => {
  const before = (await DB.all("fiches")).length, enc = new TextEncoder();
  const bad = { app: "classeur-depannage", schema: 6, fiches: [{ id: "z1", titre: "Z", sections: [] }], manifest: [{ id: "m1", path: "fichiers/m1.bin", name: "x", type: "" }], listes: {} };
  const blob = zip([{ n: "fiches.json", d: enc.encode(JSON.stringify(bad)) }, { n: "fichiers/m1.bin", d: new Uint8Array([1, 2, 3]) }]);
  const orig = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v) { if (v && v.id === "m1") throw new Error("plein"); return orig.apply(this, arguments) };
  try { await importFile({ target: { files: [new File([blob], "s.zip")], value: "" } }); await impGo() } finally { IDBObjectStore.prototype.put = orig }
  const after = (await DB.all("fiches")).length;
  const good = zip([{ n: "fiches.json", d: enc.encode(JSON.stringify({ ...bad, fiches: [...S.fiches, ...bad.fiches] })) }, { n: "fichiers/m1.bin", d: new Uint8Array([1, 2, 3]) }]);
  await importFile({ target: { files: [new File([good], "s.zip")], value: "" } }); await impGo();
  const ok2 = !!(await DB.get("fiches", "z1")) && !!(await DB.get("fichiers", "m1"));
  await DB.del("fiches", "z1"); await load(); return { before, after, ok2 } });
ok(rz.before > 0 && rz.after === rz.before, "restauration ZIP qui échoue : rien n'est effacé (" + rz.after + "/" + rz.before + " fiches)");
ok(rz.ok2, "restauration ZIP normale");
// Écran Sauvegarde (22/12) : flèche retour, Exporter, Importer ; importer demande confirmation avant de remplacer
const az = await pg.evaluate(async () => {
  const vis = id => document.getElementById(id).classList.contains("on"), btn = t => [...document.querySelectorAll("#impq button")].find(b => b.textContent === t);
  const r = {}, before = (await DB.all("fiches")).length, keep = zip([{ n: "fiches.json", d: new TextEncoder().encode(JSON.stringify({ fiches: S.fiches, listes: S.listes })) }]);
  openMenu(); r.btns = [...document.querySelectorAll("#menu button")].map(b => b.textContent.trim()).filter(Boolean).join("|"); document.querySelector("#menu .hback").click(); r.back = !vis("menu");
  const z = zip([{ n: "fiches.json", d: new TextEncoder().encode(JSON.stringify({ exportedAt: "2026-12-20T10:00:00Z", fiches: [{ id: "z2", titre: "Z2", sections: [] }], manifest: [] })) }]);
  const imp = b => importFile({ target: { files: [new File([b], "s.zip")], value: "" } });
  await imp(z); r.ask = vis("impq") && /20\/12\/2026/.test(document.getElementById("impqt").textContent) && (await DB.all("fiches")).length === before;
  btn("Annuler").click(); await impGo(); r.no = !vis("impq") && (await DB.all("fiches")).length === before;
  await imp(z); btn("Remplacer mon classeur").click(); await new Promise(ok => setTimeout(ok, 300)); r.yes = S.fiches.length === 1 && S.fiches[0].id === "z2";
  await DB.clr("fiches"); await load(); await imp(keep); r.empty = !vis("impq") && S.fiches.length === before; return r });
ok(az.btns === "Exporter|Importer|Code" && az.back, "écran Sauvegarde : flèche retour, Exporter, Importer, Code (" + az.btns + ")");
ok(az.ask && az.no, "Importer : demande confirmation, Annuler ne change rien");
ok(az.yes && az.empty, "Importer : remplace après accord, sans question si le classeur est vide");

// Ouvrir une fiche => PDF, Modifier, Retour sans modification, Retour avec modification, Enregistrer
await pg.evaluate(async () => { await setDirty(false) });
await pg.evaluate(id => openFromList(id), ph.id); await wait(300);
ok(await on("pv"), "une fiche s'ouvre directement en PDF");
ok(await pg.evaluate(() => getComputedStyle(document.getElementById("pvEd")).display !== "none"), "bouton Modifier visible sur le PDF");
await pg.evaluate(() => pvEdit()); await wait(200);
ok(await on("ed"), "Modifier ouvre la fiche");
await pg.evaluate(() => edBack()); await wait(300);
ok(!(await on("ed")) && await on("pv"), "Retour sans modification : ferme directement et revient au PDF");
await pg.evaluate(() => pvEdit()); await wait(200);
const edt = await pg.evaluate(() => document.getElementById("edt").textContent);
await pg.evaluate(() => { E.titre = "Test modifié"; edBack() }); await wait(100);
ok(edt === "Test procédure" && await on("ed") && await on("edq") && await pg.evaluate(() => !document.querySelector("#ed .box > .acts:not(#edx):not(#edor) button:not(.p)") && document.getElementById("edqd").textContent === "Supprimer les modifications"), "titre de la fiche en haut, plus de Retour en bas ; retour après modification : fenêtre Enregistrer / Supprimer");
await pg.evaluate(() => edqGo(0)); await wait(300);
ok(!(await on("ed")) && (await pg.evaluate(id => S.fiches.find(f => f.id === id).titre, ph.id)) === "Test procédure", "les modifications effacées ne sont pas gardées");
await pg.evaluate(() => pvEdit()); await wait(200);
await pg.evaluate(async () => { await edSave() }); await wait(300); /* 1er enregistrement : l'ancienne fiche passe au nouveau format (vrai changement) */
await pg.evaluate(async () => { S.dirty = false; await setDirty(false); pvEdit() }); await wait(200);
await pg.evaluate(async () => { await edSave() }); await wait(300);
ok(await pg.evaluate(() => !S.dirty), "enregistrer sans rien changer : Sauvegarde pas en orange");
await pg.evaluate(() => pvEdit()); await wait(200);
await pg.evaluate(async () => { E.titre = "Test procédure 2"; await edSave() }); await wait(300);
ok(await on("pv") && await pg.evaluate(() => S.dirty && document.getElementById("svb").classList.contains("due")), "enregistrer une modification : PDF ouvert + Sauvegarde en orange");
await pg.evaluate(() => pdfClose()); await wait(200);
ok(!(await on("pv")) && await pg.evaluate(() => getComputedStyle(document.getElementById("home")).display !== "none"), "Fermer revient à la liste");

// Procédure liée depuis un dépannage
const lk = await pg.evaluate(async id => { const d = modelOf("depannage"); d.titre = "Test dépannage"; const st = d.sections.find(s => s.type === "etapes");
  if (st) st.items = [{ id: uid(), text: "Vérifier", files: [], proc: id }]; await DB.put("fiches", d); await load(); openFromList(d.id);
  await new Promise(r => setTimeout(r, 300)); const has = !!st && PLNK.some(l => same(l.id, id)) && !document.querySelector("#pvq").innerText.includes("Test procédure");
  if (has) { goProc(id); await new Promise(r => setTimeout(r, 300)) } const inProc = S.cur === id; pdfClose(); await new Promise(r => setTimeout(r, 300));
  return { has, inProc, back: S.cur === d.id && document.getElementById("pv").classList.contains("on") } }, ph.id);
ok(lk.has, "lien de la procédure liée dans le PDF (plus de bouton en haut)");
ok(lk.inProc && lk.back, "ouvrir la procédure puis Fermer revient au dépannage");
await pg.evaluate(() => pdfClose());

// Dossiers et sous-dossiers
const dos = await pg.evaluate(async () => { S.listes.dossier = ["A", "B"]; S.listes.parent = { "d:A": "d:B" }; renderHome(); const k = () => [...document.querySelectorAll("#flds .fold")].map(x => x.dataset.key).join(",");
  const r = { home: k() }; openPdN("B"); r.inB = k(); const i = S.listes.dossier.indexOf("B"); document.getElementById("dr" + i).value = "C"; await dirRen(i);
  r.ren = JSON.stringify(S.listes.parent); const ia = S.listes.dossier.indexOf("C"), bt = document.createElement("button"); await dirDel(ia, bt); await dirDel(ia, bt);
  r.del = JSON.stringify(S.listes.parent) + "|" + S.listes.dossier.join(","); goUp("d:A"); return r });
ok(!dos.home.includes("d:A") && dos.inB.includes("d:A"), "sous-dossier rangé dans son dossier");
ok(dos.ren === '{"d:A":"d:C"}', "renommer un dossier garde ses sous-dossiers");
ok(dos.del === "{}|A", "supprimer un dossier fait remonter ses sous-dossiers");
// glisser pour changer l'ordre
await pg.evaluate(() => { S.listes.dossier = ["A", "B", "Z"]; S.listes.parent = {}; S.listes.ordre = []; S.auto = null; S.pd = null; S.client = null; renderHome() });
const a = await pg.locator('[data-key="d:A"]').boundingBox(), z = await pg.locator('[data-key="d:Z"]').boundingBox();
await pg.mouse.move(a.x + 50, a.y + 10); await pg.mouse.down(); await wait(600);
for (let i = 1; i <= 10; i++) { await pg.mouse.move(a.x + 50 + (z.x + z.width * .92 - a.x - 50) * i / 10, a.y + 10 + (z.y + z.height / 2 - a.y - 10) * i / 10); await wait(30) }
await pg.mouse.up(); await wait(300);
const ord = await pg.evaluate(() => [...document.querySelectorAll("#flds .fold")].map(x => x.dataset.key).filter(k => k.startsWith("d:")).join(","));
ok(ord === "d:B,d:Z,d:A", "glisser un dossier change l'ordre (" + ord + ")");

// « Scan » : photo d'une feuille de travers sur une table → page redressée, blanchie, pleine page
await wait(700);/* après le glisser d'un dossier, les touchers sont ignorés un instant */
const scn = await pg.evaluate(async () => {
  const r = {}, c = document.createElement("canvas"); c.width = 2000; c.height = 1500; const g = c.getContext("2d");
  g.fillStyle = "#7a5a3a"; g.fillRect(0, 0, 2000, 1500); g.fillStyle = "#c8c2b4"; g.beginPath();[[300, 200], [1700, 260], [1760, 1250], [240, 1200]].forEach(p => g.lineTo(...p)); g.fill();
  const o = g.createLinearGradient(0, 0, 2000, 0); o.addColorStop(.4, "rgba(0,0,0,0)"); o.addColorStop(.9, "rgba(0,0,0,.4)"); g.fillStyle = o; g.fillRect(0, 0, 2000, 1500); g.fillStyle = "#c02020"; g.fillRect(900, 650, 200, 120);
  const b = await new Promise(z => c.toBlob(z, "image/jpeg", .9)), av = [S.fiches.length, (await DB.keys("fichiers")).length].join(), F = [new File([b], "a.jpg", { type: "image/jpeg" }), new File(["x"], "b.jpg", { type: "image/jpeg" })];
  goUp('c'); r.pasAccueil = !document.querySelector('#flds [data-key="s"]'); openOv("tpl"); r.pasAilleurs = !document.getElementById("tplsc"); closeOv("tpl");
  const fc = modelOf("pv"); fc.sections.find(s => fieldsOf(s).some(([k]) => k === "client")).data = { client: "Client Zoé" }; await DB.put("fiches", fc); await load(); const cz = norm("Client Zoé"); openClient(cz); openOv("tpl"); document.getElementById("tplsc").click(); r.ouvert = !document.getElementById("tpl").classList.contains("on") && document.getElementById("scan").classList.contains("on") && document.getElementById("scnom").value === "Schéma" && document.getElementById("scanb").textContent.includes("Client Zoé");
  await scFiles({ target: { files: F, value: "" } }); r.uneSeule = SCN.length === 1/* photo illisible refusée */; const p = SCN[0];
  r.coins = [[.15, .133], [.85, .173], [.88, .833], [.12, .8]].every((q, i) => Math.hypot(p.q[i][0] - q[0], p.q[i][1] - q[1]) < .02); r.a4 = Math.abs(p.w / p.h - Math.SQRT2) < .01;
  const px = scPix(await scImg(p.blob), 400), at = (x, y) => { const i = ((y * px.height | 0) * px.width + (x * px.width | 0)) * 4; return [...px.data.slice(i, i + 3)] };
  r.blanc = [[.05, .1], [.95, .1], [.9, .9], [.1, .9]].every(q => at(...q).every(v => v > 240)); const ro = at(.5, .53); r.rouge = ro[0] > 120 && ro[1] < 80; r.leger = p.blob.size < b.size;
  scEdit(0); r.quatre = document.querySelectorAll("#scz i").length === 4; await scFin(1); r.tourne = p.h > p.w && !SCK;
  /* encadrer en rouge au doigt : visible dans la page du PDF, suit la page si on la tourne, « Ignorer » ne garde rien */
  { const cv = document.getElementById("cv"), tr = P => P.forEach(([x, y], i) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(i ? "pointermove" : "pointerdown", { bubbles: true, isPrimary: true, pointerId: 1, clientX: b.left + x * b.width, clientY: b.top + y * b.height })) }), fin = () => cv.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, isPrimary: true, pointerId: 1 })), sp = cv.setPointerCapture; cv.setPointerCapture = () => { };
    const Q = [], C = [[.2, .1], [.4, .1], [.4, .2], [.2, .2], [.2, .1]]; C.slice(1).forEach((b, i) => { for (let k = 0; k < 10; k++) Q.push([C[i][0] + (b[0] - C[i][0]) * k / 10, C[i][1] + (b[1] - C[i][1]) * k / 10]) }); Q.push(C[0]);
    await scMark(0); r.cadreEcran = document.getElementById("ann").classList.contains("on") && A.draw; tr(Q); fin(); const s = A.shapes[0]; r.cadre = A.shapes.length === 1 && s.t === "r" && Math.abs(s.x / cv.width - .3) < .02 && document.getElementById("cm").style.display === "none"; await annClose(true);
    const rg = async (x, y) => { const d = scPix(await scImg(p.vb), 1200), X = x * d.width | 0, Y = y * d.height | 0; for (let j = -8; j <= 8; j++)for (let i = -8; i <= 8; i++) { const o = ((Y + j) * d.width + X + i) * 4; if (d.data[o] > 180 && d.data[o + 1] < 130) return true } return false };
    r.cadrePage = await rg(.3, .1) && await rg(.2, .15) && !await rg(.7, .15); scEdit(0); await scFin(1); r.cadreSuit = await rg(.9, .3) && await rg(.85, .2) && !await rg(.3, .1);
    scEdit(0); await scFin(1); await scMark(0); annUndo(); await annClose(false); r.cadreIgnore = p.sh.length === 1; await load(); r.cadreGarde = S.listes.scans[0].sh[0].length === 1; const x = S.listes.scans[0], FP = FileReader.prototype, td = FP.readAsDataURL, L = []; FP.readAsDataURL = function (b) { L.push(b.size); return td.call(this, b) }; await scBlob(x); await scBlob({ ...x, sh: undefined }); FP.readAsDataURL = td; r.cadreExport = L.length === 2 && L[0] === p.vb.size && L[1] === p.blob.size;/* image vraiment mise dans le PDF */
    await scMark(0); annUndo(); await annClose(true); r.cadreRetire = !p.vb && !S.listes.scans[0].sh; scEdit(0); await scFin(1); scEdit(0); await scFin(1); cv.setPointerCapture = sp }
  window.__imgs = []; const nm = document.getElementById("scnom"); nm.value = "Schéma GE/2"; nm.dispatchEvent(new Event("input")); await scRen(); await scPdf(); const im = window.__imgs[0]; r.pleinePage = im[1] === 0 && im[2] === 0 && Math.abs(im[3] - 210) < 1 && im[4] === 297; r.nom = PV && PV.name === "Client Zoé - Schéma GE-2.pdf"; pdfClose();
  const p0 = SCN[0].blob.size; scBack(); await load(); await cleanup(0);/* site rouvert */
  renderHome(); r.liste = !document.getElementById("scan").classList.contains("on") && /Schéma GE\/2/.test(document.getElementById("list").textContent) && SCN.length === 0; await scVoir(S.listes.scans[0].id); r.garde = SCN.length === 1 && SCN[0].blob.size === p0 && SCN[0].h > SCN[0].w && document.getElementById("scnom").value === "Schéma GE/2";
  const li = () => document.querySelectorAll("#list [data-sc]").length; r.pdfClient = (await clientPdfFiles(cz)).map(f => f.name).includes("Client Zoé - Schéma GE-2.pdf"); r.pdfZip = (await allPdfs()).some(x => x.n === "PDF/Clients/Client Zoé/Client Zoé - Schéma GE-2.pdf");
  /* scan d'avant le rangement par client : visible dans Clients, puis rangé */
  scBack(); delete S.listes.scans[0].c; await DB.put("meta", { k: "listes", v: S.listes }); await load(); renderHome(); r.horsClient = li() === 0; openClient(ALLC); r.aRanger = li() === 1 && /Scans à ranger/.test(document.getElementById("list").textContent);
  await scVoir(S.listes.scans[0].id); const se = document.getElementById("sccl"); se.value = cz; await scRange(se.value); scBack(); r.range = li() === 0 && S.listes.scans[0].c === cz; openClient(cz); r.range2 = li() === 1; await scVoir(S.listes.scans[0].id);
  /* plus aucune fiche : le dossier du client reste, avec son scan */
  await DB.del("fiches", fc.id); await load(); openClient(ALLC); r.sansFiche = !!document.querySelector('[data-cl="' + cz + '"]');
  r.zip = usedIds([]).has(SCN[0].id) && clSig([], S.listes) !== clSig([], { ...S.listes, scans: [] }) && clSig([], { ...S.listes, scans: [] }) === clSig([], { ...S.listes, scans: undefined }); r.croise = !scOk([[0, 0], [1, 1], [1, 0], [0, 1]]);
  /* iPhone : la flèche est touchée sans quitter la case du nom, le nom tapé est gardé */
  { const e = document.getElementById("scnom"), id = SCO; e.value = "Armoire 12"; scDraw.nm = e.value; await scBack(); r.nomGarde = S.listes.scans.find(x => x.id === id).n === "Armoire 12"; await scVoir(id);
    /* « Enregistrer » : nom gardé, écran fermé, message avec le client */
    const n = document.getElementById("scnom"); n.value = scDraw.nm = "Schéma à modifier"; openClient(cz); document.getElementById("scok").click(); for (let i = 0; i < 100 && SCB; i++) await new Promise(z => setTimeout(z, 20));
    r.enregistrer = !document.getElementById("scan").classList.contains("on") && S.listes.scans.length === 1 && S.listes.scans[0].n === "Schéma à modifier" && /Schéma à modifier/.test(document.getElementById("list").textContent) && document.body.textContent.includes("« Schéma à modifier » enregistré dans " + clientNom(cz) + "."); await scVoir(id) }
  const vb = [...document.querySelectorAll("#scanb button")].pop(); scVide(vb); r.demande = SCN.length === 1; await scVide(vb); await cleanup(0); goUp("c"); r.vide = SCN.length === 0 && !S.listes.scans.length && [S.fiches.length, (await DB.keys("fichiers")).length].join() === av; closeOv("scan"); return r });
ok(Object.values(scn).every(Boolean), "« Scan » : feuille trouvée et redressée, fond blanc, couleurs gardées, scan retrouvé après réouverture et dans la sauvegarde, PDF pleine page (" + JSON.stringify(scn) + ")");
// iPhone : référence tapée puis « Enregistrer » touché sans quitter la case = référence gardée ; « Dupliquer » touché deux fois de suite = une seule copie
const dbl = await pg.evaluate(async () => { const r = {}, M = S.listes.moteur, L0 = await DB.get("meta", "listes"), n = S.fiches.length; S.listes.moteur = ["Marque A"]; E = modelOf("procedure"); E.titre = "Réf tapée"; E.moteur = "Marque A"; edOpen(); eqPick("moteur");
  const id = E.id, e = document.querySelector('#edbody [data-newref="moteur"]'); if (e) e.value = "S12R"; await edSave(); r.ref = ((await DB.get("fiches", id)).refs || {}).moteur === "S12R"; pdfClose();
  S.cur = id; await Promise.all([dupSheet(), dupSheet()]); r.copie = S.fiches.length === n + 2; const c = E.id; await dropDraft(); edOn = false; closeOv("ed"); E = null; S.cur = null;
  await DB.del("fiches", id); await DB.del("fiches", c); if (L0) await DB.put("meta", L0); else await DB.del("meta", "listes"); S.listes.moteur = M; await load(); renderHome(); return r });
ok(Object.values(dbl).every(Boolean), "référence tapée gardée sans quitter la case, une seule copie si « Dupliquer » est touché deux fois (" + JSON.stringify(dbl) + ")");

// Accueil : pas de filtres, trois grands dossiers toujours là, sous-dossiers « + Nouveau dossier ici »
const acc = await pg.evaluate(async () => { S.q = ""; S.listes.dossier = []; S.listes.parent = {}; S.auto = null; S.pd = null; S.client = null; renderHome();
  const big = [...document.querySelectorAll("#flds [data-fix]")].map(x => x.dataset.key).join(",");
  const r = { big, chips: !!document.querySelector("#list .chip,#chips,#dirs") };
  openAuto(0); r.btn = !!document.querySelector(".nhb"); S.listes.dossier.push("APM802 test"); S.listes.parent["d:APM802 test"] = "a:Procédures"; await dirsSave(); openAuto(0);
  r.sub = [...document.querySelectorAll("#flds .fold:not([data-fix])")].map(x => x.dataset.key).join(",");
  const f = S.fiches.find(x => x.categorie === "Procédures" && !clientOf(x));
  if (f) { f.dossier = "APM802 test"; renderHome(); r.out = !document.getElementById("list").innerText.includes(f.titre); openPdN("APM802 test"); r.in = document.getElementById("list").innerText.includes(f.titre); delete f.dossier } r.f = !!f;
  openPdN("APM802 test"); document.querySelector(".nhb").click(); document.getElementById("dhere").value = "Moteur d'APM"; document.querySelector(".nh .p").click(); await new Promise(z => setTimeout(z, 200));
  r.nest = S.listes.parent["d:Moteur d'APM"] === "d:APM802 test";
  goUp("d:APM802 test"); r.back = S.auto === "Procédures"; openClient(ALLC); r.cl = document.querySelector(".dh h2").textContent === "Clients";
  goUp("c"); r.home = document.querySelectorAll("#flds [data-fix]").length;
  S.listes.dossier = []; S.listes.parent = {}; await DB.put("meta", { k: "listes", v: S.listes }); renderHome(); return r });
ok(acc.big === "c,a:Procédures,a:Dépannage,a:Expérience,t,k,u" && !acc.chips, "accueil : Clients, Procédures, Procédures de dépannage, Expérience, Mesures, Calculs, Cours, sans filtres (" + acc.big + ")");
ok(!acc.btn && acc.sub === "d:APM802 test" && acc.nest, "pas de « + Nouveau dossier ici » dans Procédures ; un ancien sous-dossier reste visible et peut contenir un dossier");
ok(acc.f && acc.out && acc.in, "une fiche rangée dans le sous-dossier n'apparaît que dedans");
ok(acc.back && acc.cl && acc.home === 7, "retour du sous-dossier vers Contrôle, puis Clients, puis accueil");
const dark = await pg.evaluate(() => { openAuto(0); const c = document.querySelector("#list .fli"), r = c ? getComputedStyle(c) : null;
  const res = (r ? r.backgroundColor + "|" + r.color : "aucune fiche") + "|" + getComputedStyle(document.body).backgroundColor; openFromList(S.fiches[0].id); const sh = getComputedStyle(document.querySelector("#pv")).backgroundColor;
  pdfClose(); goUp("a:Procédures"); return res + "|" + sh });
ok(dark === "rgb(23, 32, 39)|rgb(236, 234, 230)|rgb(10, 42, 53)|rgb(10, 42, 53)" && /theme-color" content="#0a2a35"/.test(html), "site sombre, zone de l'heure de la même couleur que le haut du fond, même si le téléphone est en mode clair : accueil, listes et fenêtre de la fiche (" + dark + ")");

// Barre de recherche : cachée sur l'accueil et dans Clients, visible dans Procédures et Dépannage, et ne cherche que dans ce dossier
const rq = await pg.evaluate(() => { const p = modelOf("procedure"); p.titre = "Zorglub proc"; const d = modelOf("depannage"); d.titre = "Zorglub dep"; S.fiches.push(p, d);
  S.q = ""; openAuto(null); const q = document.getElementById("q"), r = { home: q.style.display === "none" }; openClient(ALLC); r.cl = q.style.display === "none";
  openAuto(1); r.dep = q.style.display !== "none"; S.q = "zorglub"; q.value = "zorglub"; renderHome(); r.found = [...document.querySelectorAll("#list .card h2")].map(x => x.textContent).join(",");
  qClear(); openAuto(null); r.cleared = !S.q && q.style.display === "none"; S.fiches = S.fiches.filter(x => x !== p && x !== d); return r });
ok(rq.home && rq.cl && rq.dep && rq.found === "Zorglub dep" && rq.cleared, "recherche seulement dans Procédures / Dépannage, limitée à ce dossier (" + JSON.stringify(rq) + ")");
// Résultats de recherche : équipements sous le titre (moteur en premier), plusieurs mots dans n'importe quel ordre, titre avant texte ; ailleurs, titre et date seulement
const rm = await pg.evaluate(() => { const F0 = S.fiches, r = {}, mk = (t, o) => Object.assign(modelOf("procedure"), { titre: t }, o);
  const txt = mk("Filtre zorglub"); txt.sections[0].items = [{ t: "le moteur se désamorce", files: [] }];
  const a = mk("Moteur désamorcer", { moteur: "Marque A", refs: { moteur: "S12 R" }, automate: "APM 802" }), b = mk("Moteur désamorcer", { moteur: "Marque <B>" }); S.fiches = [txt, a, b];
  const C = () => [...document.querySelectorAll("#list .card:not(.fold)")], go = v => { S.q = v; renderHome(); return C() }; openAuto(0);
  const L = go("Desamor"); r.ordre = L.map(x => x.dataset.fid).join() === [a.id, b.id, txt.id].join(); r.moteur = L[0].querySelector(".eqsub").textContent === "Moteur : Marque A S12 R · Automate : APM 802" && L[1].querySelector(".eqsub").textContent === "Moteur : Marque <B>"; r.sans = !L[2].querySelector(".eqsub");
  for (const v of ["desamor marque a s12", "S12R désamor", "apm802 desamor"]) { const x = go(v); r[v] = x.length === 1 && x[0].dataset.fid === a.id }
  qClear(); openEq("moteur", "Marque <B>"); r.dossier = document.querySelectorAll("#list .flr").length === 1 && !C().length;
  PP = { i: 0, j: "0", cat: null, ek: null, ev: null, q: "desamor" }; ppDraw(); r.lier = document.querySelectorAll("#ppres .card").length === 3 && document.querySelector("#ppres .eqsub").textContent.includes("Marque A"); PP = null;
  S.fiches = F0; openEq(); openAuto(null); return r });
ok(Object.values(rm).every(Boolean), "recherche : moteur affiché, plusieurs mots, titre d'abord (" + JSON.stringify(rm) + ")");

// Appui long sur une fiche : menu Partager (PDF prêt) / Supprimer (deux touchers)
const lp = await pg.evaluate(async () => { const f = modelOf("procedure"); f.titre = "Fiche à supprimer"; await DB.put("fiches", f); await load(); S.auto = "Procédures"; S.pd = null; S.client = null; S.q = "supprimer"; renderHome();
  const c = document.querySelector(`#list [data-fid="${f.id}"]`); c.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  for (let i = 0; i < 30 && document.getElementById("fmsh").disabled; i++) await new Promise(z => setTimeout(z, 100));
  const r = { open: document.getElementById("fmenu").classList.contains("on"), share: !document.getElementById("fmsh").disabled && !!(FM && FM.file && /\.pdf$/.test(FM.file.name)) };
  const b = document.getElementById("fmdel"); await fmDel(b); r.still = S.fiches.some(x => x.id === f.id); await fmDel(b);
  r.gone = !S.fiches.some(x => x.id === f.id) && !document.getElementById("fmenu").classList.contains("on"); S.q = ""; renderHome(); return r });
ok(lp.open && lp.share, "appui long sur une fiche : menu avec « Partager le PDF »");
ok(lp.still && lp.gone, "« Supprimer » demande un 2e toucher puis supprime la fiche");

// Dossier d'un client : « ‹ Clients » revient à la liste des clients sans rien enregistrer ; « Enregistrer » à l'autre bout de la ligne
await pg.evaluate(async () => { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); const f = modelOf("essai"); f.sections.find(s => s.form === "ident").data.client = "Client Retour"; await DB.put("fiches", f); await load(); S.q = ""; openClient("client retour") });
const bk = await pg.locator("#hback").boundingBox(), en = await pg.locator("#list .dh button").nth(1).boundingBox(), t1 = await pg.locator("#htitle").textContent();
await pg.locator("#hback").click(); await wait(200);
const rt = await pg.evaluate(async () => { const r = document.getElementById("htitle").textContent === "Clients" && S.client === ALLC && !document.getElementById("clsave").classList.contains("on"); const f = S.fiches.find(x => clientOf(x) === "Client Retour"); await DB.del("fiches", f.id); await load(); goUp("c"); return r && document.getElementById("htitle").textContent === "Classeur" && document.getElementById("hback").style.display === "none" });
ok(t1 === "Client Retour" && rt && en.x - (bk.x + bk.width) > 80, "dossier client : nom du dossier en titre, flèche retour en haut à gauche, « Enregistrer » bien à part (" + t1 + ")");

// Flèche retour ronde en haut de la fiche : modifiée = 2e toucher demandé ; et en haut du PDF
const eb = await pg.evaluate(async () => { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); E = modelOf("procedure"); edOpen(); const r = { vis: !!document.querySelector("#ed .fh .hback") };
  E.titre = "modifié"; edBack(); r.first = document.getElementById("ed").classList.contains("on") && document.getElementById("edq").classList.contains("on") && document.getElementById("edqd").textContent === "Supprimer la fiche"; edqGo(0); r.closed = !document.getElementById("ed").classList.contains("on");
  r.pv = !!document.querySelector("#pv .fh #pvBack"); return r });
ok(eb.vis && eb.first && eb.closed && eb.pv, "flèche retour en haut de la fiche (fenêtre Enregistrer / Supprimer si modifiée) et du PDF");

// Nouvelle fiche vide, rien touché : la flèche retour part tout de suite (un seul toucher), pour chaque modèle
const nb = await pg.evaluate(async () => { const bad = []; for (const k of Object.keys(MODELES)) { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); await useModel(k); await new Promise(z => setTimeout(z, 50)); edBack(); if (document.getElementById("ed").classList.contains("on")) { bad.push(k); edqGo(0) } } return bad.join(",") });
ok(nb === "", "nouvelle fiche non modifiée : la flèche retour part sans message" + (nb ? " (bloqué : " + nb + ")" : ""));

// Qualité des photos : normale (2000 px, 60 %) ou « document à lire » (2500 px, 85 %)
const qp = await pg.evaluate(async () => {
  const cv = document.createElement("canvas"); cv.width = 4000; cv.height = 3000; const c = cv.getContext("2d");
  for (let i = 0; i < 4000; i += 20) { c.fillStyle = `hsl(${i % 360},70%,${30 + i % 40}%)`; c.fillRect(i, 0, 10, 3000) }
  const file = await new Promise(r => cv.toBlob(r, "image/png"));
  const dim = async b => { const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); return im.width };
  const n = await shrink(file), d = await shrink(file, 85);
  openOv("qual"); const vis = getComputedStyle(document.getElementById("qual")).display !== "none"; closeOv("qual");
  return { wn: await dim(n), wd: await dim(d), sn: n.size, sd: d.size, vis } });
ok(qp.vis && qp.wn === 2000 && qp.wd === 3000 && qp.sd > qp.sn, `qualité des photos : normale ${qp.wn} px, haute qualité ${qp.wd} px (plus lourde : ${qp.sd > qp.sn})`);

// Sauvegarde en orange : gardé après rechargement, redevient normal après un export
await pg.evaluate(async () => { await setDirty(true) });
await pg.reload(); await wait(800);
const sv = await pg.evaluate(async () => { const due = () => document.getElementById("svb").classList.contains("due"), a = due(), d0 = dl; window.dl = async () => false; await exportAll(); await new Promise(z => setTimeout(z, 100)); const b = due(); window.dl = async () => true; await exportAll(); await new Promise(z => setTimeout(z, 100)); window.dl = d0; return [a, b, due()].join() });
ok(sv === "true,true,false", "Sauvegarde en orange après rechargement et export annulé, normal après l'export (" + sv + ")");
// Accueil en cartes et badge de sauvegarde (28/12)
const hc = await pg.evaluate(async () => {
  const z = t => new Promise(k => setTimeout(k, t)), r = {}, B = document.getElementById("svb"), vis = id => document.getElementById(id).classList.contains("on"), h = () => document.getElementById("svt"), d0 = dl, p0 = allPdfs, l0 = S.listes.dossier.slice();
  const ev = (t, o) => B.dispatchEvent(new PointerEvent(t, Object.assign({ bubbles: true, cancelable: true }, o))); let n = 0;
  window.allPdfs = async () => Object.assign([], { bad: [] }); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); closeSheet(); openAuto(null);
  r.cartes = [...document.querySelectorAll("#flds .hc")].slice(0, 6).map(c => c.dataset.key + getComputedStyle(c.querySelector(".hi svg")).stroke).join() === ["c", "a:Procédures", "a:Dépannage", "a:Expérience", "t", "k"].map(k => { const v = parseInt(HCOL[k].slice(1), 16); return k + `rgb(${v >> 16}, ${v >> 8 & 255}, ${v & 255})` }).join();
  await sigSave(clSig(S.fiches, S.listes)); await setDirty(false); r.vert = B.textContent === "À jour" && h().style.display === "none"; B.click(); r.vertRien = !vis("menu");
  ev("pointerdown"); await z(650); ev("pointerup"); B.click(); r.long = vis("menu"); menuClose(); ev("contextmenu"); r.droit = vis("menu"); menuClose(); ev("pointerdown"); ev("pointerup");
  S.listes.dossier.push("Badge"); await dirsSave(); r.orange = B.textContent === "Sauvegarder" && B.classList.contains("due");
  ev("pointerdown"); await z(650); ev("pointerup"); B.click(); r.longOrange = vis("menu") && B.classList.contains("due"); menuClose(); ev("pointerdown"); ev("pointerup");
  window.dl = async () => { n++; return n > 1 }; B.click(); await z(300); r.refus = n === 1 && vis("expq") && B.classList.contains("due") && !SVT; closeOv("expq"); menuClose();
  B.click(); await z(300); r.fait = n === 2 && B.textContent === "À jour" && !vis("menu") && /^Dernière sauvegarde : \d\d:\d\d$/.test(h().textContent) && h().style.display === "" && (await DB.get("meta", "saved")).t === SVT;
  const t = SVT; SVT = null; await svtLoad(); r.relu = SVT === t; SVT = new Date(2026, 0, 5, 9, 7).getTime(); svtShow(); r.date = h().textContent === "Dernière sauvegarde : le 05/01 à 09:07"; SVT = t;
  openAuto(0); r.dedans = h().style.display === "none" && !document.body.classList.contains("acc") && getComputedStyle(document.getElementById("fab")).position === "fixed"; openAuto(null);
  const f = modelOf("procedure"); f.id = "hcf"; f.titre = "x"; f.afinir = true; S.fiches.push(f); renderHome(); window.scrollTo(0, 1e6); await z(50);
  const c = document.querySelector("#flds .hf"), g = document.querySelector("#flds .hc").getBoundingClientRect(), b = c.querySelector(".ht").getBoundingClientRect(), ic = c.querySelector(".hi").getBoundingClientRect(); r.finir = c === document.getElementById("flds").lastElementChild && c.textContent.includes("À traiter") && Math.abs(c.getBoundingClientRect().width - g.width) < 1 && Math.abs(c.getBoundingClientRect().height - g.height) < 1 && b.left > ic.right;
  const bar = document.getElementById("fabz").getBoundingClientRect(); r.barre = Math.abs(bar.bottom - innerHeight) < 1 && document.getElementById("list").getBoundingClientRect().bottom <= bar.top;
  S.fiches.pop(); renderHome(); r.sansFinir = !document.querySelector("#flds .hf"); { const C = [...document.querySelectorAll("#flds .hc")], u = document.querySelector('#flds [data-key="u"]').getBoundingClientRect(), seul = C.every(e => e.dataset.key === "u" || Math.abs(e.getBoundingClientRect().top - u.top) > 1); r.cours = (C.length % 2 === 1) === seul && seul === (u.width > 1.5 * C[0].getBoundingClientRect().width) }; window.scrollTo(0, 0); S.listes.dossier = l0; await dirsSave(); await setDirty(false); window.dl = d0; window.allPdfs = p0; return r });
ok(Object.values(hc).every(Boolean), "accueil en cartes, « À finir » jamais cachée, badge et heure de sauvegarde (" + JSON.stringify(hc) + ")");
// Partage vers un raccourci : l'iPhone répond « annulé » même si c'est réussi => question, seul « Oui » enlève l'orange
const expR = await pg.evaluate(async () => {
  const due = () => document.getElementById("svb").classList.contains("due"), vis = id => document.getElementById(id).classList.contains("on"), btn = t => [...document.querySelectorAll("#expq button")].find(b => b.textContent.startsWith(t));
  const z = () => new Promise(k => setTimeout(k, 100)), r = {}; let n = 0;
  Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
  Object.defineProperty(navigator, "share", { value: async () => { n++; throw new DOMException("Abort due to cancellation of share.", "AbortError") }, configurable: true });
  const ex = async () => { await exportAll(); if (!vis("expq")) await exportAll(); await z() };/* 2e appel : si un toucher est redemandé */
  const vrai = async () => { S.listes.dossier.push("Essai " + uid()); await dirsSave() };/* un vrai changement */
  await vrai(); openMenu(); await ex(); r.ask = n === 1 && vis("expq") && due();
  btn("Non").click(); await z(); r.non = !vis("expq") && due() && vis("menu") && document.getElementById("expb").textContent === "Enregistrer la sauvegarde";
  await exportAll(); await z(); await vrai(); btn("Oui").click(); await z(); r.change = due();
  await ex(); btn("Oui").click(); await z(); r.oui = !due() && !vis("expq") && !vis("menu") && (await DB.get("meta", "dirty")).v === false;
  delete navigator.canShare; delete navigator.share; return r });
ok(expR.ask && expR.non && expR.change && expR.oui, "partage non confirmé par l'iPhone : question, orange gardé sauf « Oui » (" + JSON.stringify(expR) + ")");
// Export rangé comme le site (24/12) : mêmes dossiers, noms stables d'un export à l'autre, ZIP réimportable
const xr = await pg.evaluate(async () => {
  const enc = new TextEncoder(), d0 = dl, avant = S.fiches.map(f => JSON.stringify(f)).sort().join();
  const imp = async b => { await importFile({ target: { files: [new File([b], "s.zip")], value: "" } }); await impGo() };
  const keep = zip([{ n: "fiches.json", d: enc.encode(JSON.stringify({ fiches: S.fiches, listes: S.listes })) }]);
  const F = (id, titre, o, client) => ({ id, titre, createdAt: +id.slice(1), updatedAt: +id.slice(1), sections: client ? [{ id: "s" + id, type: "texte", form: "x", titre: "", data: { client } }] : [], ...o });
  const P = { categorie: "Procédures" }, D = { categorie: "Dépannage" };
  const fiches = [F("x1", "Deux automates", { ...P, automate: "APM 802, APM 202" }), F("x2", "Vidange", { ...P, moteur: "Mitsubishi", refs: { moteur: "S12R" } }), F("x3", "Pour tous", { ...P, automate: "Tous" }),
    F("x4", "Sans rien", P), F("x5", "Panne", { ...D, regulateur: "D550" }), F("x6", "Panne", { ...D, regulateur: "D550" }), F("x7", "Rapport", {}, "hôpital A/B"), F("x8", "Rapport bis", {}, "Hopital a/b"),
    F("x9", "Brouillon", { ...P, automate: "APM 802", afinir: true }), F("x10", "Rapport ter", { afinir: true }, "Hôpital A/B"), F("x11", "Divers", {}), F("x12", "Rangée", { ...P, moteur: "Volvo", dossier: "Sous" })];
  await imp(zip([{ n: "fiches.json", d: enc.encode(JSON.stringify({ fiches, listes: { dossier: ["Sous", "Dessus"], parent: { "d:Sous": "d:Dessus", "d:Dessus": "a:Procédures" }, photos: { "client photo": [{ n: "Armoire", ids: ["ph1"] }] } }, manifest: [{ id: "ph1", type: "image/jpeg", path: "fichiers/ph1.jpg" }] })) }, { n: "fichiers/ph1.jpg", d: new Uint8Array([1, 2, 3]) }]));
  let z = null; window.dl = async (n, b) => { if (CAP) return d0(n, b); z = b; return true }; /* les PDF passent aussi par dl */
  const run = async () => { await exportAll(); return Object.keys(await unzip(z)).filter(n => n.startsWith("PDF/")).map(n => n.slice(4)).sort() };
  const a = await run(); S.fiches.reverse(); const b = await run();
  await imp(z); const re = S.fiches.length + "," + phIds().length + "," + !!(await DB.get("fichiers", "ph1")); window.dl = d0;
  await imp(keep); return { a, stable: a.join() === b.join(), re, remis: avant === S.fiches.map(f => JSON.stringify(f)).sort().join() };
});
const xw = ["Clients/Client photo/Photos/Armoire/photo 1.jpg", "Clients/Hôpital A-B/rapport bis.pdf", "Clients/Hôpital A-B/rapport.pdf",
  "Dépannage/Régulateur de tension/D550/panne (2).pdf", "Dépannage/Régulateur de tension/D550/panne.pdf", "Procédures/Automate/APM 202/deux automates.pdf", "Procédures/Automate/APM 802/deux automates.pdf",
  "Procédures/Automate/pour tous.pdf", "Procédures/Dessus/Sous/rangée.pdf", "Procédures/Moteur/Mitsubishi/S12R/vidange.pdf", "Procédures/sans rien.pdf", "À finir/Autres fiches/divers.pdf", "À finir/Client - Hôpital A-B/rapport ter.pdf", "À finir/Procédures/brouillon.pdf"].sort();
ok(xr.a.join() === xw.join(), "export : PDF rangés dans les mêmes dossiers que le site" + (xr.a.join() === xw.join() ? "" : "\n" + xr.a.join("\n")));
ok(xr.stable, "export : mêmes noms de dossiers et de fichiers d'un export à l'autre");
ok(xr.re === "12,1,true" && xr.remis, "export : le ZIP rangé se réimporte (fiches et photos) (" + xr.re + ")");

// Feuille de présence : menu Fonction (choix dans la liste ou « Autre » en texte libre)
const fo = await pg.evaluate(() => { E = modelOf("presence"); const i = E.sections.findIndex(s => s.form === "stag"); E.sections[i].rows = [{}, { fonc: "Chef d'équipe" }]; edHtml();
  const sel = n => document.querySelector(`#edbody select[data-s="${i}"][data-r="${n}"][data-k="fonc"]`);
  const s0 = sel(0); s0.value = "Chargé d'affaires"; s0.dispatchEvent(new Event("change")); const a = E.sections[i].rows[0].fonc;
  s0.value = "*"; s0.dispatchEvent(new Event("change")); const t = s0.nextElementSibling; t.value = "Plombier"; t.dispatchEvent(new Event("input"));
  const r = [a, E.sections[i].rows[0].fonc, sel(1).value, sel(1).nextElementSibling.value]; E = null; return r.join("|") });
ok(fo === "Chargé d'affaires|Plombier|*|Chef d'équipe", "menu Fonction de la feuille de présence (" + fo + ")");

// Feuille de présence : GE / Installation / Automate avec suggestions des fiches déjà faites
const fm = await pg.evaluate(async () => { const old = exOf("presence"); await DB.put("fiches", old); await load();
  E = modelOf("presence"); edHtml(); const inp = document.querySelector('#edbody input[data-k="finst"]');
  const sug = [...document.querySelectorAll("#dl-finst option")].map(o => o.value); inp.value = "1 GE seul"; inp.dispatchEvent(new Event("input"));
  const v = E.sections.find(s => s.form === "pres").data.finst; CAP = []; PREF = E; await toPdf(); const n = CAP.length; CAP = null; PREF = null; E = null;
  return [sug.includes("2 GE avec inverseur Normal/Secours"), v, n, !!document.querySelector('#edbody input[data-k="formation"]')].join("|") });
ok(fm === "true|1 GE seul|1|false", "champs GE / Installation / Automate de la feuille de présence (" + fm + ")");

// Feuille de présence : badge « Terminé et signé » dès qu'une personne est complète et signée + signature du formateur + cadres Client et Prise en main remplis (lignes vides ignorées)
const pv = await pg.evaluate(() => { const f = modelOf("presence"), st = f.sections.find(s => s.form === "stag"), fs = f.sections.find(s => s.form === "fsig"), r = [];
  const H = f.sections.find(s => s.form === "pres").data; Object.assign(H, { client: "Client Exemple", site: "Site Exemple", affaire: "AFF-EX-01", fge: "GE Exemple", finst: "Config Exemple" });
  st.rows = [{ nom: "Exemple A", soc: "Société Exemple", fonc: "Technicien", sig: "data:x" }, {}, { nom: "" }]; r.push(signedOf(f));
  fs.data.sigF = "data:x"; r.push(signedOf(f)); H.faut = "Automate Exemple"; r.push(signedOf(f)); st.rows.push({ nom: "Exemple B", soc: "Société Exemple", fonc: "Technicien" }); r.push(signedOf(f));
  st.rows = [{}, {}]; r.push(signedOf(f)); return r.join("|") });
ok(pv === "false|false|true|false|false", "badge vert de la feuille de présence (" + pv + ")");
const coche = await pg.evaluate(async () => { const px = "data:image/png;base64,iVBORw0KGgo=", av = S.fiches, r = [], mk = (t, o) => { const f = modelOf(t); Object.assign(f, o || {}); (f.sections.find(s => s.data && ["ident", "isoident"].includes(s.form)) || {}).data.client = "Client Coche"; return f };
  const vu = L => { S.fiches = L; S.q = ""; openClient(ALLC); const e = document.querySelector('#list [data-cl="client coche"] .okd svg'), w = e ? e.getBoundingClientRect().width : 0; r.push(w > 8 && w < 30 ? 1 : w ? "taille" : 0) };
  const a = mk("essai"), b = mk("essai"), sg = f => Object.assign(f.sections.find(s => s.form === "sign").data, { sigT: px, sigC: px });
  vu([a, b]); sg(a); vu([a, b]); sg(b); vu([a, b]); vu([a, Object.assign(mk("essai"), { afinir: 1 })]); sg(b); b.afinir = 1; vu([a, b]);
  S.fiches = av; openAuto(null); return r.join("") });
ok(coche === "00100", "coche verte du dossier client : seulement si tout est signé et rien « À finir » (" + coche + ")");

// Nom du PDF comme Gio range ses fichiers : repère du GE + titre en minuscules, « feuille de présence », caractères interdits retirés
const nm = await pg.evaluate(() => { const r = [], e = modelOf("essai"); e.sections.find(s => s.form === "ident").data = { repere: "GE-2" }; r.push(pdfName(e));
  const p = modelOf("pv"); p.sections.find(s => s.form === "pv").data = { repere: "GE-1 et GE-2" }; r.push(pdfName(p));
  r.push(pdfName(modelOf("presence"))); r.push(pdfName({ titre: "Test TGBT : 2/3", sections: [] })); return r.join("|") });
ok(nm === "GE-2 essai sur banc de charge.pdf|GE-1 et GE-2 procès verbal de réception d’installation.pdf|feuille de présence.pdf|test TGBT 2 3.pdf", "nom des PDF (" + nm + ")");

// Dossiers photos du client : création, ajout (photo allégée 1600 px), gardés après rechargement et nettoyage, enregistrement en ZIP
const pa = await pg.evaluate(async () => { const r = [], f = modelOf("presence"); f.sections.find(s => s.form === "pres").data.client = "Client Photos"; await DB.put("fiches", f); await load();
  const card = () => { openClient("client photos"); return !!document.querySelector(`#list [onclick="phOpen(null)"]`) };
  r.push(card()); /* aucune photo : pas de carte « Photos » */ phOpen(null);
  $("#phnew").value = "Armoire TGBT"; await phAdd(); r.push(S.ph.a === 0);
  const cv = document.createElement("canvas"); cv.width = 4000; cv.height = 3000; cv.getContext("2d").fillRect(0, 0, 10, 10);
  const blob = await new Promise(ok => cv.toBlob(ok, "image/jpeg", .9));
  await phFiles({ target: { files: [new File([blob], "a.jpg", { type: "image/jpeg" })], value: "" } });
  await load(); await cleanup(); const ids = phDirs("client photos")[0].ids, rec = ids.length && await DB.get("fichiers", ids[0]);
  const im = rec && await createImageBitmap(rec.blob); r.push(ids.length, im && im.width);
  r.push(card()); /* photos déjà rangées : carte toujours là */ phOpen(null); phOpen(0);
  // « + » dans un client : Client, Scan document, Photo ; la première photo crée le dossier du jour, la suivante y va aussi, annuler ne crée rien
  openClient("client photos"); openOv("tpl"); r.push([...document.querySelectorAll("#tplbtns .nm")].map(b => b.textContent).join("/"));
  const inp = $("#phfile"), clic = inp.click; inp.click = () => {}; const un = () => ({ target: { files: [new File([blob], "b.jpg", { type: "image/jpeg" })], value: "" } });
  $("#tplph").click(); r.push($("#tpl").classList.contains("on")); await phFiles({ target: { files: [], value: "" } }); r.push(phDirs("client photos").length);
  for (let i = 0; i < 2; i++) { openClient("client photos"); openOv("tpl"); $("#tplph").click(); await phFiles(un()) }
  const jr = phDirs("client photos")[1]; r.push(phDirs("client photos").length, /^\d\d-\d\d-\d{4}$/.test(jr.n) && jr.ids.length === 2, S.ph.a === 1);
  openOv("tpl"); $("#tplph").click(); await phFiles(un()); r.push(jr.ids.length + phDirs("client photos")[1].ids.length > 4); inp.click = clic;
  const d2 = document.querySelector('#list .dh + .row button.d'); await phDel(d2); await phDel(d2); phOpen(0);
  // « Encadrer » : l'original ne change pas, l'enregistrement prend la photo encadrée, le cadre s'enlève, rien ne traîne
  { const k = "client photos", c0 = (await DB.get("fichiers", ids[0])).blob.size, nb = async () => (await DB.keys("fichiers")).length, n0 = await nb(), an = () => phDirs(k)[0].an, red = async b => { const d = scPix(await scImg(b), 1600).data; let n = 0; for (let i = 0; i < d.length; i += 4)if (d[i] > 180 && d[i + 1] < 130) n++; return n > 500 };
    const cadre = async () => { document.querySelector("#list .thumbs .scr").click(); for (let i = 0; i < 100 && (!A || SCB); i++) await new Promise(z => setTimeout(z, 20)) };
    await cadre(); A.shapes.push({ t: "r", x: 800, y: 600, rx: 300, ry: 200 }); await annClose(false); r.push(!an() && await nb() === n0);
    await cadre(); A.shapes.push({ t: "r", x: 800, y: 600, rx: 300, ry: 200 }); await annClose(true); await load(); await cleanup(0); const x = an()[ids[0]], zb = await clientPhotoEntries(k, [], "P/");
    r.push(!!x && await red((await DB.get("fichiers", x.rid)).blob) && (await DB.get("fichiers", ids[0])).blob.size === c0 && zb.length === 1 && document.querySelector("#list .thumbs img").dataset.f === x.rid && usedIds([]).has(x.rid));
    phOpen(0); await cadre(); r.push(A.shapes.length); annUndo(); await annClose(true); r.push(!an() && await nb() === n0 && document.querySelector("#list .thumbs img").dataset.f === ids[0]) }
  const z = await clientPhotoEntries("client photos", clientFiches("client photos"), "Photos Client Photos/"); r.push(z.map(x => x.n).join(","));
  const del = document.querySelector('#list .dh + .row button.d'); await phDel(del); await phDel(del); r.push(phDirs("client photos").length, !!(await DB.get("fichiers", ids[0])), S.ph === null);
  await DB.del("fiches", f.id); await load(); S.client = null; S.ph = null; renderHome(); return r.join("|") });
ok(pa === "false|true|1|1600|true|Client/Scan document/Photo|false|1|2|true|true|true|true|true|1|true|Photos Client Photos/Armoire TGBT/photo 1.jpg|0|false|true", "dossiers photos du client (" + pa + ")");

// Anciennes fiches (enregistrées avant les dernières modifications, parfois incomplètes) : elles s'ouvrent, se modifient et donnent un PDF
const anc = await pg.evaluate(async () => {
  const F = [{ id: 777, titre: "Ancienne sans rubriques" },
    { id: "anc-essai", titre: "Essai ancien", categorie: "Essai en charge", noEquip: true, sections: [{ type: "form", form: "ident", data: { client: "client ancien", repere: "GE 1" } }, { type: "paliers", form: "impact", rows: [{ ech: "0→50", um: "360/430", res: "OK" }] }] },
    { id: "anc-pap", titre: "Pas à pas ancien", categorie: "Dépannage", automate: "APM 802", moteur: "Moteur X", sections: [{ type: "etapes", pap: 1, items: [{ t: "Tension", c: 1, b: 1, ck: "multimètre", cv: "24 V" }, { t: "Mesure", m: 1, mp: "borne", wl: "danger", wt: "attention" }] }, null] },
    { id: "anc-cass", titre: "Rubriques cassées", sections: [{ type: "inconnu", items: [null, { t: null }], rows: "x" }] }];
  for (const f of F) await DB.put("fiches", f); await load(); const r = [];
  for (const f of F) { const id = String(f.id); try { openSheet(id); E = JSON.parse(JSON.stringify(cur())); edHtml(); E = null; CAP = []; S.cur = id; await toPdf(); r.push(CAP.length); CAP = null; closeSheet() } catch (e) { r.push("erreur " + e.message) } }
  const g = S.fiches.find(f => f.id === "anc-essai").sections[1].rows[0]; r.push(g.umin + "-" + g.umax + "-" + g.res);
  openAuto(1); openEq("automate"); r.push(/APM 802/.test($("#list").innerText));
  for (const f of F) await DB.del("fiches", String(f.id)); await load(); goUp("a:Dépannage"); return r.join("|") });
ok(anc === "1|1|1|1|360-430-Conforme|true", "anciennes fiches : ouverture, modification et PDF (" + anc + ")");
// Photos des sous-étapes (1.1, 1.2…) : gardées par le ménage des fichiers, partagées avec la copie par « Dupliquer »
const sub = await pg.evaluate(async () => {
  const fid = uid(); await DB.put("fichiers", { id: fid, name: "photo.jpg", type: "image/jpeg", blob: new Blob(["x"], { type: "image/jpeg" }) });
  const f = modelOf("procedure"); f.titre = "Test sous-étape photo"; f.sections[0].items = [{ t: "a", files: [], subs: [{ t: "sous", files: [{ fid, rid: fid, shapes: [] }] }] }];
  await DB.put("fiches", f); await load(); await cleanup(); const kept = !!(await DB.get("fichiers", fid));
  S.cur = f.id; await dupSheet(); closeOv("ed"); const c = S.fiches.find(x => x.titre === "Test sous-étape photo (copie)"), cf = c && c.sections[0].items[0].subs[0].files[0];
  const one = !!cf && cf.fid === fid && (await DB.keys("fichiers")).filter(k => k === fid).length === 1;
  /* la fiche d'origine supprimée : la copie garde sa photo ; les deux supprimées : la photo aussi */
  await DB.del("fiches", f.id); await load(); await cleanup(); const alive = !!(await DB.get("fichiers", fid));
  if (c) await DB.del("fiches", c.id); await load(); await cleanup(); const garde = !!(await DB.get("fichiers", fid)); /* gardée 2 jours, puis effacée */ await cleanup(0); renderHome(); if (!garde) return "effacée trop tôt";
  return [kept, one, alive, !(await DB.get("fichiers", fid))].join("|");
});
ok(sub === "true|true|true|true", "photos des sous-étapes gardées ; Dupliquer ne les enregistre pas 2 fois et n'en perd aucune (" + sub + ")");

// « Dupliquer la fiche » depuis l'écran Modifier : la copie garde ce qui est écrit, même pas encore enregistré
const dupEd = await pg.evaluate(async () => {
  const f = modelOf("procedure"); f.titre = "Dup écran"; f.sections[0].items = [{ t: "avant", files: [] }]; await DB.put("fiches", f); await load();
  E = JSON.parse(JSON.stringify(f)); edOpen(); E.sections[0].items[0].t = "modifié"; await edDup(); closeOv("ed");
  const c = S.fiches.find(x => x.titre === "Dup écran (copie)"), o = await DB.get("fiches", f.id);
  for (const x of [f, c]) if (x) await DB.del("fiches", x.id); await dropDraft(); E = null; await load(); renderHome();
  return (c && c.sections[0].items[0].t) + "|" + o.sections[0].items[0].t + "|" + (PREF === null) });
ok(dupEd === "modifié|avant|true", "Dupliquer depuis Modifier garde le texte à l'écran (" + dupEd + ")");

// Correcteur d'orthographe : propositions, sigles (AVR) gardés, « Tout corriger » met le texte de la fiche à jour (service en ligne simulé)
const orth = await pg.evaluate(async () => {
  const f = modelOf("procedure"); f.titre = "Contrôle du régulateur"; E = JSON.parse(JSON.stringify(f)); E.simple = true; E.sections[0].items = [{ t: "Verifier le AVR et la tention", files: [] }]; edOpen();
  const f0 = window.fetch; window.fetch = async (u, o) => { const t = new URLSearchParams(o.body).get("text"), at = w => t.indexOf(w);
    return { ok: true, json: async () => ({ matches: [
      { offset: at("Verifier"), length: 8, replacements: [{ value: "Vérifier" }], rule: { issueType: "misspelling" } },
      { offset: at("AVR"), length: 3, replacements: [{ value: "AVE" }], rule: { issueType: "misspelling" } },
      { offset: at("tention"), length: 7, replacements: [{ value: "tension" }, { value: "attention" }], rule: { issueType: "misspelling" } }] }) } };
  await orCheck(); window.fetch = f0; const n = document.querySelectorAll("#orthb .orc").length; orAll();
  const r = n + "|" + E.sections[0].items[0].t + "|" + /corrigé/.test($("#orthb").innerText); closeOv("orth"); await dropDraft(); edOn = false; closeOv("ed"); E = null; return r });
ok(orth === "2|Vérifier le AVR et la tension|true", "correcteur d'orthographe : corrige, garde les sigles (" + orth + ")");

// Nouvelle fiche : 4 boutons (dépannage, procédure, expérience, Client), « Client » ouvre les fiches clients
const tp = await pg.evaluate(() => { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); openOv("tpl");
  const a = [...document.querySelectorAll("#tplbtns .nm")].map(b => b.textContent); document.getElementById("tplcl").click();
  const b = [...document.querySelectorAll("#tplbtns .nm")].length, ok = !!document.querySelector("#tplbtns .nm[onclick*=presence]"); closeOv("tpl"); return [a.length, a[3], b, ok] });
ok(tp[0] === 4 && tp[1] === "Client" && tp[2] === Object.values(await pg.evaluate(() => MODELES)).filter(m => !m.anc).length - 3 && tp[3], "Nouvelle fiche : 4 boutons puis les fiches clients (" + tp.join("|") + ")");
// Nouvelle fiche laissée vide : la flèche retour revient au choix (Nouvelle fiche, ou Fiche client)
const vb = await pg.evaluate(async () => { const on = i => document.getElementById(i).classList.contains("on"), n = S.fiches.length;
  openOv("tpl"); await useModel("depannage"); edBack(); const a = on("tpl") && !on("ed") && !on("edq") && !TPLC;
  document.getElementById("tplcl").click(); await useModel("essai"); edBack(); const b = on("tpl") && TPLC && !on("ed");
  closeOv("tpl"); return a && b && S.fiches.length === n });
ok(vb, "fiche vide + retour : revient à Nouvelle fiche / Fiche client sans rien enregistrer");
// « + Nouvelle fiche » ouvre directement la bonne fiche selon le dossier (Gio 01/01) ; laissée vide, rien n'est gardé
const fbd = await pg.evaluate(async () => { const r = {}, on = i => document.getElementById(i).classList.contains("on"), z = () => new Promise(f => setTimeout(f, 60)), fab = async () => { document.getElementById("fab").click(); await z() };
  const noms = () => [...document.querySelectorAll("#tplbtns .nm")].length, ret = () => document.querySelector("#tplbtns .hback").click(), nom = () => document.getElementById("fab").textContent, n = (await DB.all("fiches")).length;
  document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); if ($("#sheet").style.display !== "none") closeSheet();
  for (const k of ["depannage", "procedure", "experience"]) { openAuto(AUTO.findIndex(a => a[0] === MODELES[k].cat)); r[k + "Nom"] = nom() === { depannage: "+ Nouveau dépannage", procedure: "+ Nouvelle procédure", experience: "+ Nouvelle expérience" }[k]; await fab();
    r[k] = on("ed") && !on("tpl") && E.categorie === MODELES[k].cat; await saveDraft(); edBack(); await z();
    r[k + "Retour"] = !on("ed") && !on("tpl") && !on("edq") && S.auto === MODELES[k].cat && !(await DB.get("meta", "draft")) }
  openClient(ALLC); r.clientsNom = nom() === "+ Nouvelle fiche client"; await fab(); r.clients = on("tpl") && TPLC && noms() > 4; await useModel("essai"); edBack(); r.clientsVide = on("tpl") && TPLC; ret(); r.clientsRetour = !on("tpl") && S.client === ALLC;
  goUp("c"); r.accueilNom = nom() === "+ Nouvelle fiche"; await fab(); r.accueil = on("tpl") && !TPLC && noms() === 4; document.getElementById("tplcl").click(); ret(); r.accueilClient = on("tpl") && !TPLC && noms() === 4; ret(); r.ferme = !on("tpl");
  S.af = true; await fab(); r.aFinir = on("tpl") && noms() === 4; closeOv("tpl"); S.af = false; renderHome();
  r.rien = (await DB.all("fiches")).length === n && S.fiches.length === n; return r });
ok(Object.values(fbd).every(x => x === true), "« + Nouvelle fiche » : la bonne fiche selon le dossier, rien gardé si elle reste vide (" + JSON.stringify(fbd) + ")");
// Retours d'expérience : fiche à cinq questions, lien facultatif, « Déjà vécu » à l'écran seulement, export et import
const xp = await pg.evaluate(async () => { const r = {}, off = () => document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")), q = x => document.querySelector(x), n0 = S.fiches.length; off();
  const d = modelOf("depannage"); d.titre = "Zz ne démarre pas"; d.automate = "APM 802"; d.sections[0].items[0].t = "Contrôler"; d.updatedAt = 1; await DB.put("fiches", d); await load(); const avant = JSON.stringify(S.fiches.find(f => f.id === d.id));
  openAuto(null); openAuto(2); r.dossier = q("#htitle").textContent === "Expérience" && q("#q").style.display === "";
  await useModel("experience"); const id = E.id, T = [...document.querySelectorAll("#edbody .sst textarea")]; r.cinq = T.length === 5 && !/Étape/.test(q("#edbody").textContent);
  E.titre = "Zz panne vécue"; T[0].value = "Arrêt d’urgence affiché"; ein(T[0]); T[2].value = "Connecteur desserré"; ein(T[2]); await edSave(); await load(); off();
  const x = () => S.fiches.find(f => f.id === id); r.sansEquip = !!x() && !x().afinir && !x().proc;
  S.cur = null; S.back = []; openAuto(2); r.liste = q("#list").textContent.includes("Zz panne vécue"); S.q = "desserre"; renderHome(); r.cherche = document.querySelectorAll("#list .card").length === 1; S.q = "retiens"; renderHome(); r.questions = document.querySelectorAll("#list .card").length === 0; qClear();
  await openFiche(d.id); r.rien = !q("#pvx").textContent && !/Déjà vécu/.test(q("#pvq").textContent); pdfClose();
  E = JSON.parse(JSON.stringify(x())); edOpen(); ppOpen(-1, ""); r.pasExp = !/Expérience/.test(q("#ppick").textContent); ppQ("panne vecue"); r.pasLiable = !q("#ppres .card"); ppQ("zz ne demarre"); q("#ppres .card").click(); r.choisi = E.proc === d.id && q("#edbody").textContent.includes("Zz ne démarre pas"); await edSave(); await load(); off();
  S.cur = null; S.back = []; window.__txt = []; await openFiche(d.id); r.vecu = /Déjà vécu.*Zz panne vécue.*Connecteur desserré/.test(q("#pvx").textContent) && /Déjà vécu \(1\)/.test(q("#pvq").textContent); r.pdfSans = !window.__txt.some(t => /vécu|Connecteur/.test(t));
  window.__txt = []; q("#pvx .card").click(); await new Promise(k => setTimeout(k, 300)); r.ouvre = S.cur === id && q("#pvq").textContent.includes("Zz ne démarre pas") && !q("#pvx").textContent;
  r.pdf = window.__txt.includes("Ce que j'ai vu") && window.__txt.includes("La vraie cause") && !window.__txt.some(t => /cherché|Étape|Zz ne démarre|annexe/i.test(t)); pdfClose(); await new Promise(k => setTimeout(k, 300)); r.retour = S.cur === d.id && /Déjà vécu/.test(q("#pvx").textContent); pdfClose(); await new Promise(k => setTimeout(k, 100)); r.ferme = !q("#pvx").textContent;
  r.depIntact = JSON.stringify(S.fiches.find(f => f.id === d.id)) === avant; r.rangement = ficheDirs(x()).join() === "Expérience";
  const d0 = dl; let z = null; window.dl = async (n, b) => CAP ? d0(n, b) : (z = b, true); await exportAll(); window.dl = d0; r.zip = !!z && Object.keys(await unzip(z)).some(n => n.startsWith("PDF/Expérience/") && n.endsWith(".pdf"));
  const N = S.fiches.length, ref = JSON.stringify(S.fiches.map(f => f.id).sort()), X = JSON.stringify(x()); await DB.del("fiches", id); await load(); await importFile({ target: { files: [new File([z], "c.zip")], value: "" } }); if (IMPQ) await impGo(); r.import = S.fiches.length === N && JSON.stringify(S.fiches.map(f => f.id).sort()) === ref && JSON.stringify(x()) === X;
  await DB.del("fiches", d.id); await load(); await openFiche(id); r.lienPerdu = !q("#pvq").textContent && q("#pv").classList.contains("on"); pdfClose(); await DB.del("fiches", id); await load(); openAuto(null); off(); r.net = S.fiches.length === n0; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(xp).every(v => v === true), "retours d'expérience : fiche, lien, « Déjà vécu », recherche, PDF, export et import (" + JSON.stringify(xp) + ")");
// Relecture 21/12 : un seul PDF à la fois, dossier avec virgule, brouillon inutile évité
const au = await pg.evaluate(async () => { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); const r = {};
  const f = modelOf("procedure"); f.titre = "Série PDF"; await DB.put("fiches", f); await load();
  const pb = pdfBlob(f); S.cur = f.id; PV = null; const vp = viewPdf(); const b = await pb; await vp;
  r.serial = !!b && document.getElementById("pv").classList.contains("on") && PV && /série pdf/i.test(PV.name); closeOv("pv"); PV = null; S.cur = null;
  const g = modelOf("procedure"); g.titre = "Virgule"; g.dossier = "Moteur, alternateur"; await DB.put("fiches", g); await load();
  r.comma = S.listes.dossier.includes("Moteur, alternateur") && !S.listes.dossier.includes("alternateur");
  for (const x of S.fiches.filter(x => ["Série PDF", "Virgule"].includes(x.titre))) await DB.del("fiches", x.id);
  S.listes.dossier = S.listes.dossier.filter(d => d !== "Moteur, alternateur"); await load();
  await DB.del("meta", "draft"); E = modelOf("procedure"); edOpen(); await saveDraft(); r.noDraft = !(await DB.get("meta", "draft"));
  E.titre = "change"; await saveDraft(); r.draft = !!(await DB.get("meta", "draft")); E.titre = ""; await saveDraft(); r.back = !(await DB.get("meta", "draft"));
  await dropDraft(); closeOv("ed"); E = null; return r });
ok(au.serial, "un seul PDF à la fois (miniature + aperçu en même temps)");
ok(au.comma, "un nom de dossier avec une virgule reste un seul dossier");
ok(au.noDraft && au.draft && au.back, "brouillon gardé seulement si la fiche a changé (" + JSON.stringify(au) + ")");

// Relecture 22/12 : Annoter « Ignorer », photo illisible, sous-étapes hors connexion, nombres du texte, légendes longues, photos d'un client sans fiche
const rl = await pg.evaluate(async () => { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); const r = {}, T = ms => new Promise(k => setTimeout(k, ms));
  const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.getContext("2d").fillRect(0, 0, 800, 600);
  const id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob: await new Promise(k => cv.toBlob(k, "image/jpeg")) });
  const z = { t: "r", x: 300, y: 300, rx: 60, ry: 50, c: "Borne" }, P = o => Object.assign({ fid: id, rid: id, lg: "num", shapes: [JSON.parse(JSON.stringify(z))] }, o || {});
  E = modelOf("procedure"); E.titre = "Relecture"; const it = E.sections[0].items[0];
  it.files = [P({ pl: "c" }), P(), P({ pl: "c" })]; edOpen(); const avant = JSON.stringify(E);
  await annOpen(0, 2, "0"); for (let k = 0; k < 100 && !A; k++) await new Promise(r => setTimeout(r, 50)); r.n0 = A.n0; r.lg = document.getElementById("anlg").style.display === "";
  A.shapes[0].np = { x: 1, y: 1 }; A.shapes[0].c = "Autre"; await annClose(false); r.ign = JSON.stringify(E) === avant;
  await annOpen(0, 1, "0"); for (let k = 0; k < 100 && !A; k++) await new Promise(r => setTimeout(r, 50)); A.shapes[0].c = "Autre"; const a = annClose(true), b = annClose(true); await a; await b;
  r.term = it.files[1].shapes[0].c === "Autre" && it.files[1].rid !== id && !document.getElementById("ann").classList.contains("on");
  // photo illisible (HEIC sur PC) : refusée ; déjà dans une fiche : sautée dans le PDF
  PICK = { i: 0, j: "0" }; await onFiles({ target: { files: [new File([new Uint8Array(50)], "a.heic", { type: "image/heic" })], value: "" } }); r.heic = it.files.length === 3 && /illisible/.test(document.getElementById("toast").textContent);
  const bad = uid(); await DB.put("fichiers", { id: bad, name: "photo.jpg", type: "image/heic", blob: new Blob([new Uint8Array(50)]) });
  const pdf = async items => { const f = modelOf("procedure"); f.titre = "x"; f.sections[0].items = items; window.__txt = []; window.__imgs = []; CAP = []; PREF = f; try { await toPdf(); return [window.__txt, window.__imgs.length] } finally { CAP = null; PREF = null } };
  r.bad = (await pdf([{ t: "a", files: [{ fid: bad, rid: bad, shapes: [] }] }]))[1] === 0;
  // « 10 minutes » reste du texte, « 1 borne » devient un rond
  const n = (await pdf([{ t: "10 minutes\n1 borne", files: [P()] }]))[0]; r.nb = n.includes("10 minutes") && n.includes("1") && !n.includes("1 borne");
  r.nb0 = (await pdf([{ t: "1 borne", files: [P({ shapes: [] })] }]))[0].includes("1 borne");
  // texte au-dessus d'une photo en hauteur : ne sort pas de la page à droite (faux PDF : 2 mm par lettre)
  { const c2 = document.createElement("canvas"); c2.width = 300; c2.height = 400; c2.getContext("2d").fillRect(0, 0, 300, 400); const v = uid(); await DB.put("fichiers", { id: v, name: "v.jpg", type: "image/jpeg", blob: await new Promise(k => c2.toBlob(k, "image/jpeg")) });
    const o = pdfNew; let x = null; window.pdfNew = q => { const d = o(q), t = d.text; d.text = (s, a, ...z) => { if (s === "x".repeat(35)) x = a; return t(s, a, ...z) }; return d };
    await pdf([{ t: "a", files: [{ fid: v, rid: v, shapes: [], cap: "x".repeat(35) }] }]); window.pdfNew = o; r.cap = x === 124 }
  // hors connexion : titre d'étape et sous-étapes visibles
  const h = secView({ ...newSection("etapes", "É"), items: [{ ti: "Titre étape", t: "a", files: [], subs: [{ t: "Sous texte", files: [P()] }] }] }); r.sub = h.includes("Titre étape") && h.includes("1.1") && h.includes("Sous texte") && h.includes(id);
  await dropDraft(); closeOv("ed"); E = null;
  // client sans fiche : ses photos restent accessibles
  S.listes.photos["client orphelin"] = [{ n: "Armoire", ids: [id] }]; openClient(ALLC); r.orph = !!document.querySelector('#list [data-cl="client orphelin"]');
  openClient("client orphelin"); r.orph2 = S.client === "client orphelin" && document.getElementById("list").textContent.includes("Photos");
  S.dirty = true; saveMark(); r.due = document.getElementById("svb").classList.contains("due"); await setDirty(false);
  // équipement ajouté dans l'ancien classeur : disparaît quand le classeur importé ne l'a pas
  const L0 = await DB.get("meta", "listes"); EQUIP.push(["x_ancien", "Ancien"]); await load(); r.eqx = !EQUIP.some(x => x[0] === "x_ancien") && EQUIP.length === 4 + S.listes.eqx.length; if (L0) await DB.put("meta", L0);
  delete S.listes.photos["client orphelin"]; goUp("c"); return r });
ok(Object.values(rl).every((v, i) => Object.keys(rl)[i] === "n0" ? v === 1 : v), "relecture 22/12 : Ignorer, photo illisible, hors connexion, nombres, photos client (" + JSON.stringify(rl) + ")");

// Relecture 24/12 : liens gardés par « Coller un texte », photo encore en préparation, export (2e toucher, changement pendant l'export), photo partagée jamais effacée
const r24 = await pg.evaluate(async () => { const r = {}, w = n => new Promise(z => setTimeout(z, n)), P = ["Pa", "Pb", "Pc"].map(t => Object.assign(modelOf("procedure"), { titre: t }));
  for (const p of P) await DB.put("fiches", p); await load(); const [a, b, c] = P.map(p => p.id), T = () => document.getElementById("toast").textContent;
  E = modelOf("depannage"); E.titre = "R24"; const I = () => E.sections[0].items; I().splice(0, 1, { t: "x", files: [], proc: a, subs: [{ t: "y", files: [], proc: b }] }, { t: "z", files: [], proc: c }); edOpen();
  pasteSteps(0, "Étape 1 – Un\n1.1 sous\nÉtape 2 – Deux"); r.liens = I()[0].proc === a && I()[0].subs[0].proc === b && I()[1].proc === c;
  pasteSteps(0, "Étape 1 – Seule"); r.trop = I().length === 1 && I()[0].proc === a && /Pb/.test(T()) && /Pc/.test(T());
  /* « Enregistrer » touché alors que la photo n'est pas encore prête : elle est quand même dans la fiche */
  const cv = document.createElement("canvas"); cv.width = 3000; cv.height = 2000; cv.getContext("2d").fillRect(0, 0, 900, 900); const bl = await new Promise(k => cv.toBlob(k, "image/jpeg", .9));
  PICK = { i: 0, j: "0" }; const add = onFiles({ target: { files: [new File([bl], "1.jpg", { type: "image/jpeg" })], value: "" } }); await edSave(); await add; closeOv("pv");
  const id = E.id, f = await DB.get("fiches", id); r.photo = f.sections[0].items[0].files.length === 1;
  E = JSON.parse(JSON.stringify(f)); edOpen(); const ad2 = onFiles({ target: { files: [new File([bl], "2.jpg", { type: "image/jpeg" })], value: "" } }); edBack(); r.retour = document.getElementById("ed").classList.contains("on");
  await ad2; await w(50); r.demande = document.getElementById("edq").classList.contains("on"); edqGo(0); await w(100); closeOv("pv");
  /* photo de la réserve utilisée aussi par une autre fiche : supprimée de la réserve, gardée pour l'autre */
  const x = f.sections[0].items[0].files[0], g = modelOf("procedure"); g.titre = "R24 réserve"; g.afinir = 1; g.res = [{ fid: x.fid, rid: x.rid }]; await DB.put("fiches", g); await load();
  E = JSON.parse(JSON.stringify(g)); delete E.res; edOpen(); await edSave(); closeOv("pv"); r.partage = !!(await DB.get("fichiers", x.fid));
  /* export : partage refusé faute de toucher récent → bouton prêt, 2e toucher sans tout refaire ; un changement pendant l'export reste à exporter */
  const d0 = dl, n = [], B = document.getElementById("expb"), pd = allPdfs; let faits = 0; window.allPdfs = async s => { faits++; return pd(s) };
  window.dl = async (nm, z, tap) => { if (CAP) return d0(nm, z); n.push(tap); return tap ? null : true }; await setDirty(true); openMenu(); await exportAll();
  r.pret = B.textContent === "Enregistrer la sauvegarde" && !B.disabled && S.dirty; await exportAll(); r.envoi = n.join() === "true," && faits === 1 && !S.dirty && B.textContent === "Exporter";
  window.dl = async (nm, z) => CAP ? d0(nm, z) : true; await setDirty(true); const ex = exportAll(); S.listes.dossier.push("Pendant export"); await dirsSave(); await ex; r.pendant = S.dirty; menuClose(); window.dl = d0; window.allPdfs = pd;
  /* sauvegarde sans les photos qui ne servent plus ; PDF impossible signalé */
  await DB.put("fichiers", { id: "orphelin", name: "p.jpg", type: "image/jpeg", blob: bl }); let Z = null; window.dl = async (nm, z) => { if (CAP) return d0(nm, z); Z = z; return true }; await exportAll(); window.dl = d0;
  const N = Object.keys(await unzip(Z)); r.orphelin = !N.some(k => k.includes("orphelin")) && N.includes("fichiers/" + x.fid + ".jpg");
  /* fabrication d'un PDF devenue inutile : arrêtée */
  r.stop = await pdfBlob(f, () => true) === null && !!(await pdfBlob(f));
  for (const q of [...P, f, g]) await DB.del("fiches", q.id); await load(); await cleanup(); await dropDraft(); E = null; S.cur = null; S.back = []; renderHome(); return r });
ok(Object.values(r24).every(Boolean), "relecture 24/12 : liens, photos en préparation, export, photos partagées (" + JSON.stringify(r24) + ")");

// 2e relecture 24/12 : aucune fiche ni photo perdue (stockage coupé par l'iPhone, deux onglets, photo illisible, sauvegarde abîmée, incomplète ou rezippée)
const sur = await pg.evaluate(async () => { const r = {}, w = n => new Promise(z => setTimeout(z, n)), T = () => document.getElementById("toast").textContent, enc = new TextEncoder();
  const f = modelOf("procedure"); f.titre = "Sûr"; f.updatedAt = 1000; await DB.put("fiches", f); await load();
  /* stockage coupé : rouvert tout seul */
  db.close(); await DB.put("meta", { k: "essai", v: 1 }); r.coupe = (await DB.get("meta", "essai")).v === 1; db.close(); E = JSON.parse(JSON.stringify(f)); edOpen(); E.sections[0].items[0].t = "écrit"; await edSave(); closeOv("pv");
  r.enreg = (await DB.get("fiches", f.id)).sections[0].items[0].t === "écrit"; await DB.del("meta", "essai");
  /* mémoire pleine au moment où le téléphone écrit : erreur, pas « Fiche enregistrée » ; la fiche reste à l'écran */
  { const o = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v) { const q = o.call(this, v); if (this.name === "fiches") this.transaction.abort(); return q };
    E = JSON.parse(JSON.stringify(S.fiches.find(x => x.id === f.id))); edOpen(); E.sections[0].items[0].t = "perdu ?"; await edSave(); IDBObjectStore.prototype.put = o; r.plein = /Échec/.test(T()) && document.getElementById("ed").classList.contains("on"); await edSave(); closeOv("pv"); r.plein2 = (await DB.get("fiches", f.id)).sections[0].items[0].t === "perdu ?" }
  /* même fiche modifiée dans deux onglets : les deux versions restent */
  E = JSON.parse(JSON.stringify(S.fiches.find(x => x.id === f.id))); edOpen(); E.sections[0].items[0].t = "onglet A"; const o2 = await DB.get("fiches", f.id); o2.sections[0].items[0].t = "onglet B"; o2.updatedAt = Date.now() + 5; await DB.put("fiches", o2); await edSave(); closeOv("pv");
  r.onglets = S.fiches.filter(x => x.titre.startsWith("Sûr")).map(x => x.sections[0].items[0].t).sort().join() === "onglet A,onglet B";
  /* un autre onglet a ajouté une fiche : relue au retour sur la page */
  const g = modelOf("procedure"); g.titre = "Sûr autre"; await DB.put("fiches", g); await DB.put("meta", { k: "dirty", v: true, r: "autre" }); await tabSync(); r.retour = S.fiches.some(x => x.id === g.id) && S.dirty;
  /* photo bloquée : « Enregistrer » n'attend pas sans fin */
  addRun(() => new Promise(() => {})); await addEnd(30); r.bloquee = ADDN === 0; let ok2 = 0; await addRun(async () => { ok2 = 1 }); await w(0); r.suite = ok2 === 1 && ADDN === 0;
  /* sauvegarde abîmée, incomplète, rezippée dans un dossier */
  const j = { fiches: [{ id: "q", titre: "Q", sections: [{ type: "photos", files: [{ fid: "ph9", rid: "ph9" }] }] }], manifest: [{ id: "ph9", type: "image/jpeg", path: "fichiers/ph9.jpg" }] }, J = enc.encode(JSON.stringify(j)), I = async b => { await importFile({ target: { files: [new File([b], "s.zip")], value: "" } }) }, n0 = S.fiches.length;
  const u = new Uint8Array(await zip([{ n: "fiches.json", d: J }, { n: "fichiers/ph9.jpg", d: new Uint8Array(200).fill(7) }]).arrayBuffer()); u[30 + 11 + J.length + 30 + 16 + 50] = 9; await I(new Blob([u])); r.photoAbimee = IMPQ && IMPQ.F.length === 1 && !IMPQ.P.length && /1 photo/.test(document.getElementById("impqt").textContent); impNo(); u[30 + 11 + 20] ^= 1; await I(new Blob([u])); r.abimee = /abîmée/.test(T()) && !IMPQ && S.fiches.length === n0;
  await I(zip([{ n: "fiches.json", d: J }])); r.incomplete = /1 photo absente ou abîmée/.test(document.getElementById("impqt").textContent); impNo();
  await I(zip([{ n: "Classeur/fiches.json", d: J }, { n: "Classeur/fichiers/ph9.jpg", d: new Uint8Array(3) }])); r.dossier = !!IMPQ && IMPQ.P.length === 1; impNo();
  /* photo illisible : le reste est sauvegardé, avec un message */
  const h = modelOf("procedure"); h.titre = "Sûr photo"; h.sections[0].items[0].files = [{ fid: "casse", rid: "casse", shapes: [] }]; await DB.put("fichiers", { id: "casse", name: "p.jpg", type: "image/jpeg", blob: new Blob(["x"]) }); await DB.put("fiches", h); await load();
  const a0 = Blob.prototype.arrayBuffer, d0 = dl; let Z = null; Blob.prototype.arrayBuffer = function () { return this.size === 1 ? Promise.reject(new Error("illisible")) : a0.call(this) }; window.dl = async (n, b) => { if (CAP) return d0(n, b); Z = b; return true }; await exportAll(); Blob.prototype.arrayBuffer = a0; window.dl = d0;
  r.illisible = !!Z && /1 photo illisible/.test(T()) && Object.keys(await unzip(Z)).some(n => n === "fiches.json");
  for (const x of S.fiches.filter(x => x.titre.startsWith("Sûr"))) await DB.del("fiches", x.id); await load(); await cleanup(0); await dropDraft(); E = null; S.cur = null; S.back = []; renderHome(); return r });
ok(Object.values(sur).every(Boolean), "aucune fiche ni photo perdue (" + JSON.stringify(sur) + ")");

// Chantier : titre + « À finir » + photos, puis la page se ferme sans « Enregistrer » : tout revient à la réouverture
await pg.evaluate(async () => { for (const f of await DB.all("fiches")) await DB.del("fiches", f.id); await DB.del("meta", "draft"); E = modelOf("depannage"); edOpen();
  const t = document.querySelector('#edbody input[data-k="titre"]'); t.value = "Défaut chantier"; ein(t); afSet(true);
  const c = document.createElement("canvas"); c.width = 800; c.height = 600; const b = await new Promise(k => c.toBlob(k, "image/jpeg")); PICK = { res: 1 };
  await onFiles({ target: { files: ["1.jpg", "2.jpg"].map(n => new File([b], n, { type: "image/jpeg" })), value: "" } }) });
await pg.waitForTimeout(300); await pg.close();
const pg2 = await ctx.newPage(); pg2.on("pageerror", e => pageErrors.push(String(e))); await pg2.addInitScript(mock); await pg2.route(/^https?:|jspdf\.umd/, r => r.abort());
await pg2.goto("file://" + page); await pg2.waitForTimeout(1200);
const chan = await pg2.evaluate(async () => { const r = { open: document.getElementById("ed").classList.contains("on"), titre: E && E.titre === "Défaut chantier", af: !!(E && E.afinir), n: resOf(E).length === 2 };
  r.ph = (await Promise.all(resIds(E).map(i => DB.get("fichiers", i)))).every(x => x && x.blob.size > 0); return r });
ok(Object.values(chan).every(Boolean), "page fermée sans « Enregistrer » : titre, « À finir » et photos retrouvés (" + JSON.stringify(chan) + ")");

// Changer l'ordre des étapes et des sous-étapes : tout suit, les numéros se refont, l'étape reste sous le doigt
const mv = await pg2.evaluate(async () => { const r = {}; await dropDraft(); E = modelOf("procedure"); E.titre = "Ordre"; edOpen();
  const ph = x => ({ fid: x, rid: x, shapes: [{ t: "e", x: 1, y: 1, rx: 1, ry: 1 }] }), I = () => E.sections[0].items, B = () => [...document.querySelectorAll("#edbody .sst")];
  E.sections[0].items = [{ ti: "A", t: "a", files: [ph("pa")], proc: "p1", subs: [{ t: "a1", files: [ph("s1")], proc: "p2" }, { t: "a2", files: [] }] }, { ti: "B", t: "b", files: [] }, { ti: "C", t: "c", files: [] }]; edHtml();
  const b = B(); r.bords = b[0].querySelector(".mv").disabled && b[2].querySelectorAll(".mv")[1].disabled && !b[1].querySelector(".mv:disabled");
  const tx = b[0].querySelector("input.stt"); tx.value = "A bis"; ein(tx);
  B()[1].scrollIntoView(); B()[1].querySelector(".mv").click();
  r.ordre = I().map(x => x.ti).join() === "B,A bis,C"; const a = I()[1]; r.suit = a.proc === "p1" && a.files[0].shapes.length === 1 && a.subs.length === 2;
  r.num = B()[1].querySelector("b").textContent === "Étape 2" && B()[1].querySelector(".ssub b").textContent === "2.1" && B()[1].querySelector("input.stt").value === "A bis";
  B()[1].querySelectorAll(".mv")[1].scrollIntoView({ block: "center" }); const bt = B()[1].querySelectorAll(".mv")[1], y1 = bt.getBoundingClientRect().top; bt.click();
  r.doigt = Math.abs(B()[2].querySelectorAll(".mv")[1].getBoundingClientRect().top - y1) < 2; r.bas = I()[2].ti === "A bis";
  B()[2].querySelectorAll(".ssub")[1].querySelector(".mv").click(); r.sous = I()[2].subs.map(u => u.t).join() === "a2,a1" && I()[2].subs[1].files[0].fid === "s1" && I()[2].subs[1].proc === "p2";
  const d = await DB.get("meta", "draft"); r.brouillon = !!d; await dropDraft(); closeOv("ed"); E = null; return r });
ok(Object.values(mv).every(Boolean), "changer l'ordre des étapes et sous-étapes (" + JSON.stringify(mv) + ")");

// Rappel de sauvegarde (26/12) : orange seulement si le classeur est différent de la dernière sauvegarde
const sgA = await pg2.evaluate(async () => { const r = {}, due = () => document.getElementById("svb").classList.contains("due"), d0 = dl, p0 = allPdfs; window.dl = async () => true; window.allPdfs = async () => Object.assign([], { bad: [] });
  const mk = async t => { E = modelOf("procedure"); E.titre = t; const id = E.id; edOpen(); await edSave(); closeOv("pv"); S.cur = null; return id }, sup = async id => { FM = { id }; fmArm = true; await fmDel({}) };
  const sgId = await mk("Fiche gardée"); r.nouvelle = due(); await exportAll(); r.export = !due();
  const x = await mk("Fiche d'essai"); r.creee = due(); await sup(x); r.supprimee = !due() && (await DB.get("meta", "dirty")).v === false;
  const chg = async t => { E = JSON.parse(JSON.stringify(S.fiches.find(f => f.id === sgId))); E.titre = t; edOpen(); await edSave(); closeOv("pv"); S.cur = null };
  await chg("Autre titre"); r.modifiee = due(); await chg("Fiche gardée"); r.remise = !due();
  /* sauvegarde faite pendant un changement ensuite annulé : c'est bien le contenu exporté qui sert de référence */
  const y = await mk("Pendant"), ex = exportAll(); await sup(y); await ex; r.pendant = due(); await exportAll(); r.fin = !due();
  window.dl = d0; window.allPdfs = p0; return r });
await pg2.reload(); await pg2.waitForTimeout(800);
const sgB = await pg2.evaluate(async () => { const r = {}, due = () => document.getElementById("svb").classList.contains("due"), sup = async id => { FM = { id }; fmArm = true; await fmDel({}) };
  document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); r.recharge = !due();
  E = modelOf("procedure"); E.titre = "Essai 2"; const x = E.id; edOpen(); await edSave(); closeOv("pv"); S.cur = null; await sup(x); r.apresRecharge = !due();
  E = modelOf("procedure"); E.titre = "Reste"; edOpen(); await edSave(); closeOv("pv"); S.cur = null; await sup(S.fiches.find(f => f.titre === "Fiche gardée").id); r.vraieSuppression = due(); return r });
ok(Object.values({ ...sgA, ...sgB }).every(v => v === true), "rappel de sauvegarde seulement si le classeur a vraiment changé (" + JSON.stringify({ ...sgA, ...sgB }) + ")");

// le vrai module PDF est bien livré avec le site (sans internet)
const pg3 = await ctx.newPage(); pg3.on("pageerror", e => pageErrors.push(String(e))); await pg3.route(/^https?:/, r => r.abort());
await pg3.goto("file://" + page); await pg3.waitForTimeout(500);
ok(await pg3.evaluate(async () => { const d = pdfNew(); d.text("essai", 20, 20); return (await d.output("blob").slice(0, 5).text()) === "%PDF-" }).catch(() => false), "le vrai module PDF fonctionne sans internet");
ok(await pg3.evaluate(async () => { const d = pdfNew(); d.text("essai", 20, 20); await showPdf(d.output("blob"), "essai");
  const c = document.querySelector("#pvpages canvas"); if (!c || !c.width) return false;
  const px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < px.length; i += 4) if (px[i] < 100 && px[i + 3] > 200) return true; return false }).catch(e => { console.log("     " + e); return false }), "le vrai aperçu PDF s'affiche sans internet");
ok(await pg3.evaluate(async () => { const w = await pjLoad(), d = pdfNew(); d.text("deux", 20, 20); await showPdf(d.output("blob"), "deux"); return !!document.querySelector("#pvpages canvas") && (await pjLoad()) === w && !w.destroyed }).catch(() => false), "l'outil d'aperçu est préparé une fois et resservi");

// site figé (Gio 31/12) : une fiche s'ouvre dès le toucher, seule la dernière touchée est préparée, une fiche refermée ne revient pas ; petites images dans Modifier
const fg = await pg3.evaluate(async () => { const r = {}, q = s => document.querySelector(s), on = i => q("#" + i).classList.contains("on");
  const cv = document.createElement("canvas"); cv.width = 1600; cv.height = 1200; cv.getContext("2d").fillRect(0, 0, 900, 900); const blob = await new Promise(k => cv.toBlob(k, "image/jpeg", .8)), id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob });
  const L = ["Fige A", "Fige B"].map(t => { const f = modelOf("procedure"); f.titre = t; f.sections[0].items = [1, 2, 3].map(n => ({ t: "Étape " + n, files: [{ fid: id, rid: id, shapes: [{ t: "r", x: 300, y: 300, rx: 80, ry: 60, c: "N" + n }] }] })); return f });
  for (const f of L) await DB.put("fiches", f); await load(); porte(""); const [a, b] = L.map(f => f.id), s0 = showPdf, vus = []; window.showPdf = (x, n) => { vus.push(n); return s0(x, n) };
  const P = [openFiche(a)]; r.ouvre = on("pv") && /Ouverture/.test(q("#pvpages").textContent) && q("#pvSend").disabled; P.push(openFiche(a), openFiche(b)); await Promise.all(P); r.derniere = vus.join() === "fige b.pdf" && !!q("#pvpages canvas") && !q("#pvSend").disabled;
  pdfClose(); vus.length = 0; const p = openFiche(a); pdfClose(); await p; r.fermee = !on("pv") && !vus.length && S.cur === null && q("#home").style.display !== "none";
  const t0 = toPdf; window.toPdf = async () => { throw new Error("panne") }; await openFiche(a); window.toPdf = t0; r.sansPdf = !on("pv") && q("#sheet").style.display === "block";
  PREF = L[1]; editSheet(); PREF = null; r.bonneFiche = E.id === a; for (let k = 0; k < 40 && !q("#edbody .thumbs img").naturalWidth; k++) await new Promise(z => setTimeout(z, 50)); r.miniature = q("#edbody .thumbs img").naturalWidth === 400;
  await dropDraft(); closeOv("ed"); E = null; closeSheet(); window.showPdf = s0;
  /* outil d'aperçu coupé par l'iPhone : relancé, la fiche s'ouvre quand même */
  const st = setTimeout; window.setTimeout = (f, t, ...x) => st(f, t === 15000 ? 500 : t, ...x); PJP = Promise.resolve(new pdfjsLib.PDFWorker({ port: { addEventListener() {}, removeEventListener() {}, postMessage() {} } })); await openFiche(b); window.setTimeout = st; r.relance = !!q("#pvpages canvas"); pdfClose();
  for (const f of L) await DB.del("fiches", f.id); await load(); renderHome(); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(fg).every(v => v === true), "fiche ouverte dès le toucher, jamais bloquée par une autre, petites images dans Modifier (" + JSON.stringify(fg) + ")");

// fenêtre figée (Gio 01/01) : avec le doigt, la page cachée derrière ne défile jamais, et une case de texte ne retient pas le défilement
{ const cx = await browser.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true }), p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e))); await p.goto("file://" + page); await p.waitForTimeout(500);
  const c = await cx.newCDPSession(p), r = {}, pos = () => p.evaluate(() => [Math.round(scrollY), Math.round((document.querySelector(".ov.on") || {}).scrollTop)]);
  const doigt = async (y, dy) => { const t = (type, yy) => c.send("Input.dispatchTouchEvent", { type, touchPoints: yy == null ? [] : [{ x: 200, y: yy }] }); await t("touchStart", y); for (let i = 1; i <= 10; i++) { await t("touchMove", y + dy * i / 10); await p.waitForTimeout(16) } await t("touchEnd"); await p.waitForTimeout(300) };
  await p.evaluate(() => { porte(""); closeOv("restore"); document.getElementById("list").style.height = "3000px"; scrollTo(0, 300); document.getElementById("pvpages").textContent = "Ouverture…"; openOv("pv") });
  await doigt(600, -250); r.ouverture = (await pos())[0] === 300; await doigt(300, 250); r.ouverture2 = (await pos())[0] === 300;
  await p.evaluate(() => { closeOv("pv"); E = modelOf("procedure"); E.sections[0].items = [1, 2, 3, 4, 5, 6].map(n => ({ t: "Ligne de texte\n".repeat(9), files: [] })); edOpen() });
  r.entier = await p.evaluate(() => [...document.querySelectorAll("#edbody .sst textarea")].every(t => t.scrollHeight <= t.clientHeight + 1)); await doigt(300, 250); r.haut = (await pos()).join() === "300,0";
  await p.evaluate(() => { document.querySelectorAll("#edbody .sst textarea")[2].scrollIntoView({ block: "center" }) }); const a = await pos(); await doigt(400, -150); const b = await pos(); r.surTexte = b[1] > a[1] + 80 && b[0] === 300;
  const y = b[1]; await p.evaluate(() => addItem(0)); r.place = (await pos())[1] === y; await p.evaluate(() => { document.getElementById("ed").scrollTop = 1e6 }); await doigt(600, -250); r.bas = (await pos())[0] === 300;
  await p.evaluate(async () => { await dropDraft(); closeOv("ed"); E = null }); await doigt(600, -150); r.accueil = (await pos())[0] > 380;
  ok(Object.values(r).every(Boolean), "au doigt, une fenêtre ne se fige pas : rien ne défile derrière, texte des étapes entier (" + JSON.stringify(r) + ")"); await cx.close() }

// aperçu net sur ordinateur : un point dessiné = un point de l'écran, aussi après un changement de fenêtre ; au doigt (iPhone), toujours dessiné en grand
for (const [nom, o] of [["ordinateur", { viewport: { width: 1536, height: 760 }, deviceScaleFactor: 1.25 }], ["iPhone", { viewport: { width: 393, height: 760 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }]]) {
  const cx = await browser.newContext(o), p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e))); await p.goto("file://" + page); await p.waitForTimeout(500);
  const mes = () => p.evaluate(() => [...document.querySelectorAll("#pvpages canvas")].map(c => [c.width, c.clientWidth * devicePixelRatio, c.height / c.width]));
  await p.evaluate(async () => { const d = pdfNew(); d.text("un", 20, 20); d.addPage(); d.text("deux", 20, 20); await showPdf(d.output("blob"), "net") });
  const L = [await mes()]; if (nom === "ordinateur") { await p.setViewportSize({ width: 600, height: 700 }); await p.waitForTimeout(1500); L.push(await mes()) }
  ok(L.every(x => x.length === 2 && x.every(([w, e, f]) => Math.abs(f - 297 / 210) < .01 && (nom === "iPhone" ? w > 1890 : Math.abs(w - e) <= 1))) && (!L[1] || L[1][0][0] < L[0][0][0]), "aperçu PDF net sur " + nom + " (" + JSON.stringify(L) + ")");
  await cx.close();
}

// Zoom bloqué sur l'accueil et les dossiers, gardé dans les fiches, photos et PDF ; « + Nouvelle fiche » absent de Mesures et Calculs (Gio 31/12)
{
  const cx = await browser.newContext({ viewport: { width: 393, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e)));
  await p.goto("file://" + page); await p.waitForTimeout(600);
  await p.evaluate(async () => { porte(""); document.querySelectorAll(".ov").forEach(o => o.classList.remove("on"));
    for (let i = 0; i < 24; i++) { const f = modelOf(i < 18 ? "procedure" : "essai"); f.id = "zz" + i; f.titre = "Fiche " + i; f.createdAt = f.updatedAt = i + 1; if (i < 18) f.automate = "Marque longue " + i; else f.sections.forEach(s => { if (s.data) s.data.client = "Essai" }); f.afinir = i === 1; S.fiches.push(f); await DB.put("fiches", f) }
    S.listes.dossier.push("Perso"); renderHome() });
  const cdp = await cx.newCDPSession(p), ech = () => p.evaluate(() => visualViewport.scale), pause = t => p.waitForTimeout(t);
  /* vrais doigts : deux qui s'écartent, ou un qui glisse */
  const doigts = async (P0, P1, n = 8) => { const at = t => P0.map(([x, y], i) => ({ x: x + (P1[i][0] - x) * t, y: y + (P1[i][1] - y) * t, id: i })), ev = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await ev("touchStart", at(0)); for (let i = 1; i <= n; i++) { await ev("touchMove", at(i / n)); await pause(16) } await ev("touchEnd", []); await pause(80) };
  const pince = async (y = 400) => { await doigts([[170, y], [230, y]], [[90, y], [310, y]]); return ech() }, glisse = (x, y, dx, dy) => doigts([[x, y]], [[x + dx, y + dy]]);
  const r = {}, bloque = {}, champs = [], bouton = {};
  /* tous les éléments visibles, fond compris, et les champs de texte */
  const etat = () => p.evaluate(() => { const vu = e => e.getClientRects().length, T = [document.documentElement, ...document.body.querySelectorAll("*"), document.body].filter(vu);
    return { ta: T.every(e => /^pan-y$|^pan-x pan-y$/.test(getComputedStyle(e).touchAction)), ch: T.filter(e => e.matches("input,select,textarea")).map(e => parseFloat(getComputedStyle(e).fontSize)), fab: !!vu(document.getElementById("fab")), vide: parseFloat(getComputedStyle(document.body).paddingBottom), plein: document.body.getBoundingClientRect().bottom >= innerHeight - 1 } });
  const V = { accueil: "openAuto(null)", clients: "openClient(ALLC)", client: "openClient(norm(clientOf(S.fiches.find(clientOf))||''))", procedures: "openAuto(0)", depannage: "openAuto(1)", experience: "openAuto(2)", afinir: "openAf()", perso: "openPd(S.listes.dossier.indexOf('Perso'))", mesures: "openTst()", ecrire: "openTst('w')", calculs: "openTst(true,'k')", mesure: "openTst();ccOpen(CALC[0].k)", puissance: "openTst(true,'k');ccOpen(GEC[0].k)", calcul: "ccOpen(GEC[1].k)", cours: "openCours()", variables: "openVar()" };
  for (const [n, js] of Object.entries(V)) { await p.evaluate(js); await pause(60); const e = await etat(), z = await pince(); bloque[n] = e.ta && e.plein && z < 1.01; champs.push(...e.ch); bouton[n] = e.fab; if (n === "calculs" || n === "mesures") r["bas_" + n] = e.vide <= 12; await p.evaluate("closeOv('calc')") }
  r.bloque = Object.values(bloque).every(Boolean); r.champs = champs.length > 5 && champs.every(x => x >= 16);
  r.bouton = Object.entries(bouton).every(([n, v]) => v === !["mesures", "ecrire", "calculs", "mesure", "puissance", "calcul", "cours", "variables"].includes(n));
  await p.evaluate("openAuto(0)"); await p.tap(".eqb button"); await pause(60);
  const q = await p.evaluate(() => { const e = [...document.querySelectorAll(".eqb,.mqs")].find(e => e.scrollWidth > e.clientWidth + 20), b = e && e.getBoundingClientRect(); return b && { c: e.className, y: b.top + b.height / 2 } });
  if (q) await glisse(300, q.y, -150, 0); r.cote = !!q && await p.evaluate(c => document.querySelector("." + c).scrollLeft > 20, q.c);
  await p.evaluate("S.listes.dossier.push(...Array.from({length:30},(x,i)=>'D'+i));openAuto(null)"); await glisse(200, 500, 0, -250); r.bas = await p.evaluate(() => scrollY > 100);
  /* fiche simple, PDF, modification et photo : on peut zoomer ; au retour, taille normale et zoom de nouveau bloqué */
  const O = { fiche: ["openSheet('zz0')", "closeSheet()"], pdf: ["openFromList('zz0')", "pdfClose()"], modifier: ["E=modelOf('procedure');edOpen()", "closeOv('ed')"], photo: ["zoom(document.createElement('canvas').toDataURL())", "bigClose()"] };
  for (const [n, [a, b]] of Object.entries(O)) { await p.evaluate("openAuto(0)"); await p.evaluate(a); await pause(n === "pdf" ? 1800 : 100); const z = await pince(); await p.evaluate(b); await pause(700); const n1 = await ech(), z2 = await pince(); r[n] = z > 1.3 && n1 < 1.01 && z2 < 1.01 && await p.evaluate(() => $('meta[name="viewport"]').content === ZVUE) || [z, n1, z2] }
  await p.evaluate("openTst();openSheet('zz0');closeSheet()"); r.retourMesures = !(await etat()).fab; await p.evaluate("openAuto(0)"); r.revient = (await etat()).fab;
  ok(Object.values(r).every(x => x === true), "zoom bloqué à l'accueil et dans les dossiers, gardé dans fiche, photo et PDF ; pas de « + Nouvelle fiche » dans Mesures et Calculs (" + JSON.stringify(r) + (r.bloque && r.bouton ? "" : JSON.stringify({ bloque, bouton })) + ")");
  await cx.close();
}

// Contrôle d'isolement, feuille 2 : seules les lignes cochées sortent dans le PDF, sur 1 page même toutes cochées ; la feuille 1 ne change pas
const is2 = await pg3.evaluate(async () => { const r = {}, w = await pjLoad(); const D = [...document.querySelectorAll(".ov.on")]; D.forEach(o => o.classList.remove("on"));
  const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b); let t = ""; for (let i = 1; i <= p.numPages; i++) t += (await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ") + " "; return [p.numPages, t.replace(/\s+/g, " ")] };
  E = modelOf("iso2"); edOpen(); const si = E.sections.findIndex(s => s.form === "iso"), C = n => document.getElementById("iso-on-" + si + "-" + n), R = E.sections[si].rows;
  r.cases = R.length === 18 && R.every((x, n) => C(n).checked === (n < 3 || (n > 9 && n < 13))) && R.every((x, n) => /^Stator principal/.test(x.circ) === n < 10);
  let [n, t] = await lire(E); r.defaut = n === 1 && t.includes("Rotor d'excitation") && ["U / (V+W", "V / (U+W", "W / (U+V"].every(x => t.includes("Phase " + x + " à la masse)")) && !/PMG|Déconnectés|Câbles|Neutre couplé|IEEE Std|500 V DC \(/.test(t) && t.includes("IP = isolement à 10 min / isolement à 1 min");
  C(15).click(); C(0).click(); [n, t] = await lire(E); r.choix = t.includes("PMG / Masse") && !t.includes("Phase U / (V+W");
  // une ligne « Stator principal » ajoutée à la main rejoint le stator, avec ses valeurs
  addRow(si); const z = document.querySelector(`#edbody input[data-s="${si}"][data-r="15"][data-k="circ"]`); z.value = "Stator principal : essai"; ein(z); E.sections[si].rows[15].val = "77"; z.dispatchEvent(new Event("change", { bubbles: true }));
  const R2 = E.sections[si].rows; r.range = R2[10].circ === "Stator principal : essai" && R2[10].val === "77" && R2.length === 19 && !!C(10) && C(10).checked;
  [n, t] = await lire({ ...E, sections: E.sections.map(s => s.form === "iso" ? { ...s, rows: [...s.rows.filter(x => x !== R2[7]), R2[7]] } : s) }); r.ordre = t.indexOf("Stator principal : essai") < t.indexOf("Rotor principal");
  closeOv("ed"); E = null; const F = exOf("iso2"); F.sections.find(s => s.form === "iso").rows.forEach(x => { x.on = "1" }); [n, t] = await lire(F); r.toutes = n === 1 && t.includes("Câbles de puissance");
  /* signature du client en option : décochée au départ, comme avant une fois cochée, gardée si on décoche */
  const G2 = exOf("iso2"), sd = G2.sections.find(s => s.form === "sign").data, px = document.createElement("canvas").toDataURL("image/png"), cl = () => t.includes("Signature du client");
  [n, t] = await lire(G2); r.seul = t.includes("Signature du technicien") && !cl(); sd.sigT = px; r.vert = signedOf(G2) === true; sd.sigC = px; [n, t] = await lire(G2); r.dejaSignee = cl();
  sd.cliOn = ""; [n, t] = await lire(G2); r.decochee = !cl() && !!sd.sigC; sd.cliOn = "1"; delete sd.sigC; r.attente = signedOf(G2) === false;
  G2.sections.find(s => s.form === "iso").rows.forEach(x => { x.on = "1" }); [n, t] = await lire(G2); r.cochee = n === 1 && cl();
  E = modelOf("iso2"); edOpen(); const ch = k => document.querySelector(`#edbody input[data-k="${k}"]`); r.ecran = !!ch("tnom") && !ch("cnom"); document.getElementById("clion").click(); r.ecran2 = !!ch("cnom") && document.getElementById("clion").checked; closeOv("ed");
  E = modelOf("iso"); edOpen(); r.ecran1 = !!ch("cnom") && !document.getElementById("clion"); closeOv("ed"); E = null;
  [n, t] = await lire(exOf("iso")); r.feuille1 = n === 1 && cl() && t.includes("IEEE Std 43-2013") && !t.includes("Déconnectés") && t.includes("PMG (si équipé)"); /* date du jour mise à la première signature, date déjà choisie gardée ; phrase sur la tension d'essai (PMG seule à 100 V) */
  /* pense-bête et dossier retirés ; feuille d'avant : pense-bête caché mais gardé, dossier gardé ; constructeur manquant signalé sous la mesure */
  E = modelOf("iso2"); edOpen(); { const txt = () => document.getElementById("edbody").textContent, w = E.sections.find(s => s.form === "iso"), k = E.sections.indexOf(w); r.allege = !E.sections.some(s => s.form === "isoprep") && !/Dossier \(facultatif\)|Pense-bête/.test(txt());
    /* cases d'une même ligne : même hauteur, même largeur, alignées (écran de téléphone) */
    const G = [...document.querySelectorAll("#edbody .g")].filter(g => g.offsetParent), mal = []; for (const g of G) { const L = {}; [...g.children].filter(c => c.offsetParent && c.matches(".fl:not(.w)")).forEach(c => { const e = c.querySelector("input,select,button"), b = e.getBoundingClientRect(), y = Math.round(c.getBoundingClientRect().top); (L[y] = L[y] || []).push([b.top, b.height, b.width]) }); for (const y in L) if (L[y].some(b => b.some((v, n) => Math.abs(v - L[y][0][n]) > 1))) mal.push(g.textContent.slice(0, 40)) } r.aligne = !mal.length || mal.join("|");
    w.rows[0].val = "500"; isoAll(); const h = () => document.getElementById("r40-" + k + "-0").textContent; r.sansMarque = /Choisis le constructeur/.test(h()) && !w.rows[0].res; isoD(E, "isoident").constr = "ls"; isoAll(); r.sansTemp = !/Choisis/.test(h()) && w.rows[0].res === "Conforme" && w.rows[0].seuil === "≥ 5 MΩ";
    const p = newSection("form", "À ne pas oublier", "isoprep"); p.data = { p1: "1" }; E.sections.unshift(p); E.dossier = "Essai"; S.listes.dossier.push("Essai"); edHtml(); r.avant = !/Pense-bête/.test(txt()) && /Dossier \(facultatif\)/.test(txt()) && E.sections[0].data.p1 === "1"; S.listes.dossier.pop() } closeOv("ed"); E = null;
  E = modelOf("iso2"); edOpen(); { const sg = isoD(E, "sign"), k = E.sections.findIndex(s => s.form === "sign"), go = q => { sigOpen(k, q); SG.d = true; sigClose(true) }; go("sigT"); const t = new Date(), v = sg.date; r.dateSign = /^\d{4}-\d\d-\d\d$/.test(v || "") && +v.slice(8) === t.getDate() && +v.slice(5, 7) === t.getMonth() + 1; sg.date = "2027-01-04"; go("sigC"); r.dateGardee = sg.date === "2027-01-04" }
  isoD(E, "isoident").constr = "ls"; isoD(E, "isoident").pt = "400 V"; { const o = window.toast; let m = ""; window.toast = x => { m = x }; isoUtAll(); window.toast = o; r.phraseTension = m.includes("excitation et réchauffage, 100 V DC sur PMG, 250 V DC sur les bobinages auxiliaires (") } closeOv("ed"); E = null;
  return r }).catch(e => ({ erreur: String(e), ok: false }));
ok(Object.values(is2).every(v => v === true), "contrôle d'isolement 2 : lignes au choix (" + JSON.stringify(is2) + ")");

// Feuille d'isolement 2 : seuils constructeur, correction à 40 °C, point de rosée, assistant, 1 page A4
const isA = await pg3.evaluate(async () => { const r = {}; await pjLoad(); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on"));
  const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b); let t = ""; for (let i = 1; i <= p.numPages; i++) t += (await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ") + " "; return [p.numPages, t.replace(/\s+/g, " ")] };
  const CF = "Conforme", AS = "À surveiller", NC = "Non conforme", S = "Stator principal : Phase U / Masse", O = "Rotor principal / Masse", mk = c => { const F = modelOf("iso2"); isoD(F, "isoident").constr = c; isoD(F, "isomes").tamb = "40"; return F };
  /* chaque limite des 5 profils, à 40 °C (sans correction) */
  const K = { std: [[S, ["0,99", NC], ["1", AS], ["5", AS], ["5,01", CF]], [O, ["0,99", NC], ["1", AS], ["5", AS], ["5,01", CF]]], ls: [[S, ["1", NC], ["4,99", NC], ["5", CF]], [O, ["0,1", NC], ["4,99", NC], ["5", CF]], ["PMG / Masse", ["4,99", NC], ["5", CF]]], stam: [[S, ["4,99", NC], ["5", AS], ["9,99", AS], ["10", CF]], [O, ["4,99", NC], ["5", AS], ["9,99", AS], ["10", CF]]], mecc: [[S, ["4,99", NC], ["5", CF]], [O, ["4,99", NC], ["5", CF]]], mar: [[S, ["7,49", NC], ["7,5", CF]], [O, ["1,99", NC], ["4,99", AS], ["5", CF]]] };
  const ko = []; for (const c in K) { const F = mk(c); for (const [n, ...L] of K[c]) for (const [v, x] of L) if (isoSt(F, { circ: n, val: v }) !== x) ko.push(c + v) } r.seuils = !ko.length || ko.join();
  /* R40 : 20 °C → ÷4, −10 °C → ÷32 ; à chaud, coefficient IEEE 43 des isolants récents (50 °C → ×1,52) ; pas de correction des câbles */
  /* relecture des notices (30/12) : température de séchage par marque, réchauffage Leroy-Somer 5 MΩ, pas de valeur ou de norme absente des notices */
  { const T = c => { const f = mk(c); f.sections.find(s => s.form === "iso").rows.forEach((x, n) => { if (!n) { x.val = "0,1"; x.res = NC } }); const o = E; E = f; const G = isoDiag(f), t = G.t + isoTodo(G).map(a => a.t).join(); E = o; return t };
    r.sechage = T("ls").split("(75 °C maximum)").length === 3 && T("mecc").split("(50-60 °C)").length === 3 && ["std", "stam", "mar"].every(c => T(c).split("(50-80 °C)").length === 3);
    const h = (c, v) => isoSt(mk(c), { circ: "Résistance de réchauffage / Masse", val: v, seuil: c === "ls" ? "≥ 5 MΩ" : "> 1 MΩ" }); r.rech = h("ls", "4,9") === NC && h("ls", "5") === CF && h("stam", "1") === NC && h("stam", "2") === CF;
    r.annexes = !/10 MΩ/.test(ANXC.ls[1]) && !/IEC|IEEE/.test(ANXC.stam[1] + ANXC.mecc[1]) }
  const F = mk("stam"), M = isoD(F, "isomes"), q = (T, n = S) => { M.tamb = T; return isoR40(F, { circ: n, val: "64" }) };
  r.r40 = q("20") === 16 && Math.round(q("50") * 10) === 972 && q("-10") === 2 && q("30", "Rotor d’excitation / Masse") === 32 && q("20", "Câbles de puissance / Masse") === null && q("20", "Résistance de réchauffage / Masse") === null;
  isoD(F, "isoident").constr = "ls"; M.tamb = "20"; r.ls = isoR40(F, { circ: S, val: "10" }) === 2.5 && isoSt(F, { circ: S, val: "10" }) === NC && isoSt(F, { circ: S, val: "20" }) === CF && isoSt(F, { circ: S, val: "20", val10: "30" }) === AS; isoD(F, "isoident").constr = "stam"; r.corrige = isoSt(F, { circ: S, val: "39" }) === AS && isoSt(F, { circ: S, val: "40" }) === CF;
  M.etat = ISOETAT[1]; r.chaud = isoR40(F, { circ: S, val: "10" }) === null; M.tbob = "60"; r.chaud2 = Math.round(isoR40(F, { circ: S, val: "10" }) * 10) === 225 && Math.round(isoK40(80) * 100) === 462; M.etat = ""; M.tbob = ""; M.tamb = "40";
  r.ip = isoSt(F, { circ: S, val: "100", val10: "90" }) === NC && isoSt(F, { circ: S, val: "100", val10: "190" }) === AS && isoSt(F, { circ: S, val: "100", val10: "200" }) === CF && isoSt(F, { circ: S, val: "6000", val10: "6000" }) === CF;
  { const m = mk("mar"), z = { circ: S, val: "100", val10: "140" }; r.ipMar = isoSt(m, z) === NC && isoSt(m, { ...z, val10: "150" }) === AS && isoSt(m, { ...z, circ: O }) === AS && isoSt(mk("mecc"), z) === AS;
    const p = mk("stam"); isoD(p, "isoident").type = "Stamford P80"; r.p80 = isoDiag(p).N.some(x => /P80/.test(x)) && !isoDiag(mk("stam")).N.some(x => /P80/.test(x)) }
  r.pmg = isoSt(F, { circ: "PMG / Masse", val: "2,9" }) === NC && isoSt(F, { circ: "PMG / Masse", val: "3" }) === AS && isoSt(F, { circ: "PMG / Masse", val: "5" }) === CF;
  /* point de rosée (Magnus) : 20 °C / 50 % → 9,3 ; 25 °C / 60 % → 16,7 */
  const ro = (T, H) => { M.tamb = T; M.hum = H; const V = isoEnv(F); return [V.R == null ? null : Math.round(V.R * 10) / 10, V.cond].join() };
  r.rosee = [ro("20", "50"), ro("25", "60"), ro("20", "85"), ro("10", "81"), ro("20", "100"), ro("20", "0"), ro("20", "120")].join("|") === "9.3,false|16.7,false|17.4,true|6.9,true|20,true|,false|,false" || [ro("20", "50"), ro("25", "60"), ro("20", "85"), ro("10", "81"), ro("20", "100"), ro("20", "0"), ro("20", "120")].join("|");
  /* bobinage mesuré : c'est lui qui décide (chaud = pas d'alerte même à 85 %, plus froid que l'air = alerte même à 75 %) */
  { const cb = (T, H, B) => { Object.assign(M, { tamb: T, hum: H, tbob: B }); return isoEnv(F).cond }; r.condBob = cb("5", "85", "30") === false && cb("15", "75", "8") === true && cb("5", "85", "") === true && cb("15", "75", "") === false && cb("20", "50", "12,2") === true && cb("20", "50", "12,4") === false; M.tbob = "" }
  /* constructeur reconnu dans la marque */
  const rec = x => (ISOREC.find(([, q]) => q.test(x)) || [""])[0]; r.reconnu = ["Leroy-Somer LSA 49.3", "LSA49.3", "Nidec", "TAL046", "Stamford HCI544", "UCI274", "Mecc Alte ECO38", "Marelli MJB250", "Kohler", "Inconnu 12"].map(rec).join() === "ls,ls,ls,ls,stam,stam,mecc,mar,std,";
  /* écran, en automatique : on saisit et on sort du champ */
  E = modelOf("iso2"); edOpen(); const W = E.sections.find(s => s.form === "iso"), wi = E.sections.indexOf(W), P = () => document.getElementById("isoassist").textContent, OB = isoD(E, "isoconcl"), on = () => W.rows.filter(rowOn).length, no = x => W.rows.findIndex(q => x.test(q.circ));
  const fi = (k, v, n) => { const e = document.querySelector(`#edbody [data-k="${k}"]${n == null ? "" : `[data-r="${n}"]`}`); e.value = v; (k === "tamb" || k === "tbob" ? isoTIn : ein)(e); return e }, ch = (k, v, n) => fi(k, v, n).dispatchEvent(new Event("change", { bubbles: true }));
  ch("val", "500", 0); r.sansConstr = !W.rows[0].res && P().includes("Choisis d’abord") && !OB.verdict && !OB.obs; ch("val", "", 0);
  ch("type", "Stamford HCI544"); r.auto1 = isoD(E, "isoident").constr === "stam"; const pmg = () => W.rows.find(x => /PMG/.test(x.circ)).ut, u0 = pmg(); ch("type", "Leroy-Somer LSA 49.3"); r.auto2 = isoD(E, "isoident").constr === "ls" && document.querySelector('#edbody [data-k="constr"]').value === "ls" && u0 === "500" && pmg() === "100" && modelOf("iso2").sections.find(s => s.form === "iso").rows.find(x => /PMG/.test(x.circ)).ut === "100";
  /* ordre des cadres et point neutre : couplé = U+V+W en premier, phases cachées, jamais dans le PDF ni la conclusion, valeurs gardées */
  { const E0 = E, W0 = W; const X = modelOf("iso2"); E = X; isoD(X, "isoident").constr = "ls"; isoD(X, "isomes").tamb = "40"; isoD(X, "isomes").hum = "20"; edOpen(); const R = X.sections.find(s => s.form === "iso").rows, xi = X.sections.findIndex(s => s.form === "iso"), B = [...document.querySelectorAll("#edbody .pal>b")].map(b => b.textContent), vis = () => R.map((x, n) => [x, document.getElementById("iso-on-" + xi + "-" + n).closest(".pal")]).filter(([, p]) => p.style.display !== "none").map(([x]) => x.circ), pl = x => R.findIndex(q => x.test(q.circ)), neu = v => { const e = document.getElementById("isoneu"); if (e.checked !== (v === "c")) e.click() }; r.cadres = B.slice(0, 5).join() === "Client,Groupe électrogène,Alternateur,Appareil de mesure,Point neutre" && ![...document.querySelectorAll("#edbody input")].some(e => /Appareil de mesure/.test(e.value)) || B.join();
    const uvw = pl(/U\+V\+W/), U = pl(/Phase U \/ \(/); const v0 = vis().join(); const nc = () => document.getElementById("isoneu").checked; r.neutre = [!nc(), ![...document.querySelectorAll("#edbody input")].some(e => /Informations de l/.test(e.value))]; neu("d"); r.neutre.push(vis().join() === v0, rowOn(R[U]), !rowOn(R[uvw]), !nc());
    ch("val", "2", U); r.neutre.push(isoD(E, "isoconcl").verdict === "Non conforme"); neu("c"); r.neutre.push(nc(), /^Stator principal : U\+V\+W/.test(vis()[0]), !vis().some(c => /phase/i.test(c)), rowOn(R[uvw]), R[U].val === "2", isoD(E, "isoconcl").verdict !== "Non conforme");
    R.forEach((x, n) => { if (rowOn(x)) ch("val", "500", n) }); r.neutre.push(isoD(E, "isoconcl").verdict === "Conforme"); ch("val", "3", uvw); isoDgOn(); r.neutre.push(isoD(E, "isoconcl").verdict === "Non conforme", !R.some(x => /phase/i.test(x.circ) && rowOn(x)), rowOn(R[pl(/bles/)]), /décoche « Neutre couplé »/.test(isoAssistH()));
    let [, t] = await lire(E); r.neutre.push(!t.includes("Point neutre"), t.includes("U+V+W / Masse (Neutre couplé)"), !/Phase [UVW]/.test(t)); neu("d"); [, t] = await lire(E); r.neutre.push(rowOn(R[U]), R[U].val === "2", !rowOn(R[uvw]), R[uvw].val === "3", vis().join().includes("Phase U / Phase V"), !t.includes("Point neutre"), !t.includes("U+V+W")); r.neutre = r.neutre.every(q => q) || r.neutre.map(Number).join("");
    const V = exOf("iso2"); delete isoD(V, "isomes").neu; [, t] = await lire(V); r.neutreAncien = t.includes("Phase U"); E = E0; edOpen(); if (W0 !== W) throw "W" }
  /* même taille d'écriture partout : écran, et PDF (14 contrôles, observations, sur 1 page, sans réduire l'écriture) */
  { const E0 = E, X = exOf("iso2"); E = X; isoD(X, "isoident").constr = "ls"; X.sections.find(s => s.form === "iso").rows = ISOROWS2.map(([circ, seuil]) => ({ circ, ut: "500", val: "900", val10: "2300", ip: "2,56", seuil, res: "Conforme", on: "1" })); edOpen();
    const T = new Set([...document.querySelectorAll("#edbody .isoed .fl > span, #edbody .isoed .mut, #edbody .isoed .fl input, .isoed .fl > span, .isoed .mut")].map(e => getComputedStyle(e).fontSize)); const [, t] = await lire(X), np = isoDoc(X, 4, null, 1, 1.5).internal.getNumberOfPages(); r.tailles = T.size === 1 && np === 1 && t.includes("Page 1 / 1") || [...T].join() + "/" + np; E = E0; edOpen() }
  /* point de rosée : phrase dans Observations si le bobinage mesuré est trop froid ; modifiable, supprimable, jamais en double */
  { const E0 = E, X = modelOf("iso2"); E = X; isoD(X, "isoident").constr = "ls"; edOpen(); const O = () => isoD(E, "isoconcl"), R = X.sections.find(s => s.form === "iso").rows, nbs = q => O().obs.split(q).length - 1, tout = v => R.forEach((x, n) => { if (rowOn(x)) ch("val", v, n) }); const q = [];
    ch("tamb", "15"); ch("hum", "75"); q.push(!O().obs); ch("tbob", "8"); q.push(nbs("non réalisable") === 1, O().obs.includes("bobinage 8 °C, point de rosée 10,6 °C"), !O().verdict, O().td.map(x => x.k).join() === "chau,ref"); ch("hum", "76"); q.push(nbs("non réalisable") === 1); let [, t] = await lire(E); q.push(t.includes("contrôle d'isolement non réalisable"));
    ch("tbob", "30"); q.push(!O().obs, !O().td.length); ch("tbob", ""); ch("hum", "90"); q.push(!O().obs, /Mesure la température du bobinage/.test(isoAssistH())); ch("hum", "75"); ch("tbob", "8"); tout("5000"); q.push(O().verdict === "À surveiller", nbs("mesures non fiables") === 1, !/non réalisable|CONFORME, mais|Isolement correct/.test(O().obs), O().td.map(x => x.k).join() === "chau,ref", !!document.querySelector('#edbody select[data-k="verdict"] option[value="Conforme"]').disabled);
    ch("val", "2", 0); q.push(O().verdict === "Non conforme", nbs("mesures non fiables") === 1); ch("val", "5000", 0); ch("tbob", "30"); q.push(O().verdict === "Conforme" || O().verdict === "", !O().obs.includes("fiables")); ch("tbob", "8");
    { const M = isoD(E, "isomes"), k = () => document.getElementById("isosec"); q.push(!!k() && !k().checked); k().click(); q.push(M.sech === "8;10,6", nbs("mesures non fiables") === 1); ch("tbob", "30"); q.push(nbs("Risque de condensation avant l'essai (bobinage 8 °C, point de rosée 10,6 °C). Séchage réalisé, puis contrôle effectué.") === 1, !O().obs.includes("fiables"), k().checked, /Isolement correct après séchage/.test(O().obs), !/aucun séchage/.test(O().obs)); [, t] = await lire(E); q.push(/Séchage réalisé, puis contrôle effectué/.test(t)); tout(""); q.push(nbs("Séchage réalisé, contrôle à faire.") === 1); tout("5000"); k().click(); q.push(!M.sech, !O().obs.includes("Séchage"), !k()); ch("tbob", "8") }
    ch("obs", "Mon texte"); ch("hum", "74"); q.push(O().obs === "Mon texte"); r.roseePhrase = q.every(x => x) || q.map(Number).join(""); E = E0; edOpen() }
  /* tensions par marque ; auxiliaires X1-X2 / Z1-Z2 avec Leroy-Somer seulement ; une tension tapée à la main ou déjà mesurée ne change pas */
  { const V0 = c => W.rows.find(x => c.test(x.circ)), pal = n => document.getElementById("iso-on-" + wi + "-" + n).closest(".pal").style.display !== "none", ax = no(/X1-X2/), pg = no(/PMG/), tn = {}; for (const c of ["ls", "stam", "mecc", "mar", "std", ""]) { ch("constr", c); tn[c] = [V0(/PMG/).ut, V0(/^Rotor d/).ut, V0(/Phase U/).ut, V0(/X1-X2/).on, V0(/Z1-Z2/).on, pal(ax)].join() }
    r.tensions = JSON.stringify(tn) === JSON.stringify({ ls: "100,500,500,1,1,true", stam: "500,500,500,,,false", mecc: "500,500,500,,,false", mar: "100,500,500,,,false", std: "100,500,500,,,false", "": "100,500,500,,,false" }) || JSON.stringify(tn);
    ch("constr", "ls"); r.aux = [V0(/X1-X2/).ut, V0(/Z1-Z2/).ut, V0(/X1-X2/).seuil].join() === "250,250,≥ 5 MΩ"; ch("val", "4", ax); r.aux = r.aux && V0(/X1-X2/).res === NC && isoDiag(E).def === false; ch("val", "", ax); document.getElementById("iso-on-" + wi + "-" + ax).click(); ch("hum", ""); r.auxDecoche = !rowOn(W.rows[ax]) && pal(ax); document.getElementById("iso-on-" + wi + "-" + ax).click();
    ch("val", "50", pg); ch("constr", "stam"); r.utMesure = V0(/PMG/).ut === "100"; ch("val", "", pg); ch("constr", "ls"); ch("ut", "250", pg); ch("constr", "stam"); r.utMain = V0(/PMG/).ut === "250"; delete V0(/PMG/)._um; ch("constr", "ls"); r.utRetour = V0(/PMG/).ut === "100";
    const O = modelOf("iso2"); isoD(O, "isoident").constr = "ls"; const os = O.sections.find(s => s.form === "iso"); os.rows = os.rows.filter(x => !ISOAUX.test(x.circ)); const E0 = E; E = O; r.auxAncien = /isoAuxAdd/.test(isoAssistH()); edHtml(); isoAuxAdd(); r.auxAncien = r.auxAncien && os.rows.length === 18 && ISOAUX.test(os.rows[13].circ) && !/isoAuxAdd/.test(isoAssistH()); E = E0; edHtml(); isoD(E, "isoident")._ca = 1 }
  /* constructeur en haut, référence dessous ; marque jamais répétée dans le PDF ; « Standard » garde la marque ; autre marque signalée */
  { const al = [...document.querySelectorAll("#edbody .pal")].find(p => p.querySelector('[data-k="constr"]')), lb = () => al.querySelector('[data-k="type"]').closest(".fl").textContent, o = window.toast; let m = ""; r.enHaut = [...al.querySelectorAll("[data-k]")].map(e => e.dataset.k).join() === "constr,type,serie,volt";
    ch("constr", "stam"); r.libelle = lb().includes("HCI 544"); ch("constr", "std"); r.libelle = r.libelle && lb() === "Référence (marque et modèle)"; ch("constr", "ls"); r.moteur = !document.querySelector('#edbody [data-k="moteur"]'); window.toast = x => { m = x }; ch("type", "Stamford HCI544"); r.autreMarque = m.includes("ressemble à un Stamford") && isoD(E, "isoident").constr === "ls"; m = ""; ch("type", "LSA 49.3"); r.autreMarque = r.autreMarque && !/ressemble/.test(m); window.toast = o;
    const p = (constr, type) => isoRefP({ constr, type }).at(-1).join("="); r.reference = p("ls", "Leroy-Somer LSA 49.3") === "Référence=LSA 49.3" && p("ls", "LEROY SOMER - LSA 47.2") === "Référence=LSA 47.2" && p("ls", "LSA 49.3") === "Référence=LSA 49.3" && p("ls", "Nidec TAL 046") === "Référence=Nidec TAL 046" && p("stam", "Stamford HCI544") === "Référence=HCI544" && p("mecc", "Mecc Alte ECO38") === "Référence=ECO38" && p("mar", "Marelli Motori MJB250") === "Référence=MJB250" && p("mar", "Marelli MJB250") === "Référence=MJB250" && p("std", "Kohler KH") === "Référence=Kohler KH" && p("", "Leroy-Somer LSA") === "Marque / Type=Leroy-Somer LSA";
    const X = exOf("iso2"); Object.assign(isoD(X, "isoident"), { constr: "ls", type: "Leroy-Somer LSA 49.3" }); const [, tx] = await lire(X); r.refPdf = /Constructeur : *Leroy-Somer/.test(tx) && /Référence : *LSA 49.3/.test(tx) && isoD(X, "isoident").type === "Leroy-Somer LSA 49.3"; isoD(E, "isoident")._ca = 1;
    /* « Standard » : le PDF montre seulement la référence tapée, marque comprise ; moteur absent, sauf fiche déjà remplie */
    Object.assign(isoD(X, "isoident"), { constr: "std", type: "Kohler KH 01234" }); const [, t2] = await lire(X), vue = () => { const d = document.createElement("div"); d.innerHTML = X.sections.map(secView).join(""); return d.textContent }; r.marqueStd = /Référence : *Kohler KH 01234/.test(t2) && !/Constructeur :/.test(t2) && t2.includes("Rappel des valeurs : Standard") && !/Moteur :/.test(t2) && vue().includes("RéférenceKohler KH 01234") && !vue().includes("Constructeur");
    Object.assign(isoD(X, "isoident"), { constr: "ls", type: "LSA 49.3", moteur: "Volvo" }); const [, t3] = await lire(X); r.moteurGarde = /Moteur : *Volvo/.test(t3) && vue().includes("ConstructeurLeroy-SomerRéférenceLSA 49.3") }
  /* puissance avec le groupe, tension seule avec l'alternateur ; ancienne case gardée si elle est remplie */
  { const X = exOf("iso2"), D = isoD(X, "isoident"); let [, t] = await lire(X); r.kvaV = /Puissance : *500 kVA/.test(t) && /Tension : *400 V/.test(t) && !t.includes("Puissance / Tension"); D.gkva = ""; [, t] = await lire(X); r.kvaV = r.kvaV && !/Puissance :/.test(t) && /Tension : *400 V/.test(t);
    D.volt = ""; D.pt = "168 400"; [, t] = await lire(X); r.ptAncien = /Puissance \/ Tension : *168 400/.test(t) && !/ Tension : *(400|Relev)/.test(t.replace("Puissance / Tension :", "")); r.ptAncien = r.ptAncien && !document.querySelector('#edbody [data-k="pt"]') && !!document.querySelector('#edbody [data-k="gkva"]');
    const st = () => W.rows.find(x => /Phase U \//.test(x.circ)).ut; ch("volt", "1000"); r.volt = st() === "1000" && isoDiag(E).N.some(q => /1 000 V ou plus/.test(q)); ch("volt", "400"); r.volt = r.volt && st() === "500" }
  ch("volt", "400"); r.tension = W.rows.every(x => x.ut === (/PMG/.test(x.circ) ? "100" : /auxiliaire/.test(x.circ) ? "250" : "500")); ch("etat", ISOETAT[0]); ch("tamb", "20"); ch("hum", "50"); r.depart = on() === 8 && /Phase U \/ \(V\+W à la masse\)$/.test(W.rows[0].circ) && !/AVR \/ Diodes/.test(document.getElementById("edbody").textContent);
  W.rows.forEach((x, n) => { if (rowOn(x)) { ch("val", "500", n); ch("val10", "1200", n) } });
  r.ok = on() === 8 && OB.verdict === CF && OB.obs.includes("CONFORME — Isolement correct") && W.rows.filter(rowOn).every(x => x.res === CF && x.ip === "2,4") && P().includes("9,3 °C") && !P().includes("Défaut stator");
  ch("hum", "90"); r.cond = P().includes("Air trop humide : risque de condensation") && OB.obs.includes("air humide") && !OB.obs.includes("Isolement correct"); ch("hum", "50");
  /* pendant la frappe (5 puis 50 puis 500) : rien ne s'ajoute ni ne s'écrit */
  const o0 = OB.obs; fi("val", "0,5", 0); r.frappe = on() === 8 && OB.obs === o0 && W.rows[0].res === NC;
  ch("val10", "0,6", 0); r.nc = on() === 15 && !rowOn(W.rows[no(/U\+V\+W/)]) && OB.verdict === NC && OB.obs.includes("Interdiction de démarrer") && OB.td.some(a => a.t.includes("au moins 5 MΩ (stator)")) && !OB.obs.includes("Isolement correct") && /Contrôles encore à faire : [^.]*Phase U \/ Masse[^.]*Phase U \/ Phase V/.test(P()) && P().includes("point neutre");
  ch("val", "500", 0); ch("val10", "1200", 0); r.retour = on() === 8 && OB.verdict === CF && OB.obs === o0; ch("val", "0,5", 0); ch("val10", "0,6", 0);
  const U = no(isoPh("U")), V = no(isoPh("V")), X = no(isoPh("W")), cb = no(/câbles/i), uv = no(/phase u \/ phase v/i); ch("val", "0,4", U); ch("val", "300", V); ch("val", "280", X); r.une = OB.obs.includes("Défaut localisé sur la phase U."); ch("val", "0,5", V); r.deux = OB.obs.includes("phases U et V : vers la masse ou entre elles."); ch("val", "0,6", X); r.trois = OB.obs.includes("Les trois phases sont basses");
  /* phase seule vers la masse, en option */
  { const m = ["U", "V", "W"].map(q => no(isoMs(q))), q = [m.every(n => n >= 0)]; ch("val", "300", V); ch("val", "280", X); ch("val", "400", m[0]); q.push(OB.obs.includes("Défaut probable entre phases : la phase U est bonne vers la masse")); ch("val", "0,4", m[0]); q.push(OB.obs.includes("Défaut vers la masse sur la phase U."), OB.td.some(a => a.t.includes("Contrôler la phase U :"))); ch("val", "400", U); q.push(OB.verdict === NC, OB.obs.includes("Défaut vers la masse sur la phase U.")); m.forEach(n => ch("val", "", n)); ch("val", "0,4", U); ch("val", "0,5", V); ch("val", "0,6", X); r.seule = q.every(x => x) || q.map(Number).join("") + OB.obs }
  ch("val", "0,2", cb); ch("val", "0,3", uv); r.loc = OB.obs.includes("câbles de puissance.") && OB.obs.includes("Isolement faible entre U et V.");
  /* le technicien garde la main : texte autour, texte modifié, conclusion, ligne décochée */
  ch("obs", "Mon texte.\n" + OB.obs); ch("val", "300", V); r.autour = OB.obs.startsWith("Mon texte.\nContrôle à froid") && OB.obs.split("Contrôle à froid").length === 2;
  const c0 = document.getElementById("iso-on-" + wi + "-" + uv); c0.click(); ch("hum", "51"); r.decoche = !rowOn(W.rows[uv]); isoDgOn(); r.bouton = rowOn(E.sections[wi].rows[uv]);
  ch("obs", "Texte à moi"); ch("hum", "52"); r.modifie = OB.obs === "Texte à moi" && P().includes("Tu as modifié"); isoObs(); r.remis = OB.obs.startsWith("Texte à moi\nContrôle à froid"); ch("verdict", AS); ch("hum", "53"); r.verdict = OB.verdict === NC;
  /* « Non conforme » calculé : rien de mieux à la main, choix grisés ; plus sévère reste possible ; IP insuffisant et câbles pareil */
  { const sel = (k, n) => document.querySelector(`#edbody select[data-k="${k}"]${n == null ? "" : `[data-r="${n}"]`}`), gris = e => [...e.options].filter(o => o.disabled).map(o => o.value).join(), F2 = [CF, AS].join(); r.bloque = [W.rows[0].res, gris(sel("res", 0)), gris(sel("verdict"))].join("|") === [NC, F2, F2].join("|");
    for (const x of [CF, AS]) { ch("res", x, 0); r.bloque = r.bloque && W.rows[0].res === NC && sel("res", 0).value === NC; ch("verdict", x); r.bloque = r.bloque && OB.verdict === NC && sel("verdict").value === NC }
    r.libre = gris(sel("res", V)) === "" && W.rows[V].res === CF; ch("res", NC, V); r.libre = r.libre && W.rows[V].res === NC; ch("res", AS, V); r.libre = r.libre && W.rows[V].res === AS; ch("res", "", V); r.libre = r.libre && W.rows[V].res === CF;
    const a = W.rows[0].val, b = W.rows[0].val10; ch("val10", "", 0); ch("val", "500", 0); r.ipVide = W.rows[0].ip === ""; r.debloque = gris(sel("res", 0)) === ""; ch("val10", "250", 0); r.ipBloque = W.rows[0].res === NC && gris(sel("res", 0)) === F2; ch("res", AS, 0); r.ipBloque = r.ipBloque && W.rows[0].res === NC;
    ch("val10", "600", 0); r.ipAs = W.rows[0].res === AS && gris(sel("res", 0)) === CF; ch("res", CF, 0); r.ipAs = r.ipAs && W.rows[0].res === AS;
    /* commentaire : une ligne dans Observations, suivie, jamais en double ; texte de Gio gardé */
    ch("val10", "", 0); W.rows.forEach((x, n) => { if (rowOn(x) && n && isoGrp(x) !== "cab") { ch("val10", "", n); ch("val", "500", n) } else if (rowOn(x) && n) ch("val", "500", n) }); ch("val", "500", 0); OB.obs = ""; OB.auto = ""; ch("hum", "50"); const cx = () => document.getElementById("com-" + wi + "-0").style.display !== "none", nb1 = q => OB.obs.split(q).length - 1; r.com = [cx() === false, OB.verdict === CF];
    ch("res", AS, 0); r.com.push(cx(), P().includes("Écris pourquoi"), OB.verdict === AS, !/umidité probable/.test(OB.obs), OB.obs.includes("Décision du technicien après vérification : Stator principal : Phase U.") && isoDiag(E).def === false, !OB.td.some(q => /Sécher|sécher/.test(q.t))); ch("com", "bruit à la borne", 0); r.com.push(OB.obs.endsWith("\nStator principal : Phase U – À surveiller : bruit à la borne"), !P().includes("Écris pourquoi"));
    ch("com", "trace noire", 0); r.com.push(nb1("Phase U – ") === 1, OB.obs.includes("trace noire"), !OB.obs.includes("bruit")); ch("obs", OB.obs.replace("trace noire", "trace noire sur U1") + "\nMerci."); ch("hum", "51"); r.com.push(OB.obs.includes("trace noire sur U1\nMerci."), nb1("Phase U – ") === 1); ch("res", NC, 0); r.com.push(OB.obs.includes("Phase U – Non conforme : trace noire\nMerci."), OB.verdict === NC, OB.td[0].k === "stop");
    const [nq, tq] = await lire(E); r.com.push(tq.includes("Non conforme : trace noire"), nq === 1); ch("res", "", 0); r.com.push(!OB.obs.includes("trace noire"), OB.obs.includes("Merci."), OB.verdict === CF); r.com = r.com.every(q => q) || r.com.map(Number).join("");
    const t0 = isoD(E, "isomes").tamb; ch("tamb", "-55"); r.tempBloque = W.rows[0].res === NC; ch("tamb", t0); ch("val", a, 0); ch("val10", b, 0); isoObs() }
  ch("val", "500", 0); ch("val10", "", 0); ch("res", AS, 0); r.main = W.rows[0].res === AS && P().includes("choisi à la main"); ch("tamb", "21"); r.main2 = W.rows[0].res === AS; ch("val", "0,7", 0); r.main3 = W.rows[0].res === NC;
  let [n, t] = await lire(E); r.pdf = n === 1 && t.includes("Leroy-Somer") && t.includes("Valeur à 40") && t.includes("À froid") && t.includes("< 5") && t.includes("≥ 5") && !t.includes("de 1 à 5") && !t.includes("de 0,1 à 5") && !/Assistant|Activer les|Insérer/.test(t);
  ch("constr", "mecc"); [n, t] = await lire(E); r.pdf40 = n === 1 && t.includes("Valeur à 40") && t.includes("< 5") && !t.includes("de 2 à 5"); ch("type", "Leroy-Somer"); r.manuel = isoD(E, "isoident").constr === "mecc"; closeOv("ed"); E = null;
  /* pire cas : 13 lignes, 2 signatures, adresse et diagnostic longs → toujours 1 page */
  const G = exOf("iso2"), px = document.createElement("canvas").toDataURL("image/png"); Object.assign(isoD(G, "isoident"), { constr: "stam", adresse: "Zone industrielle de l’Exemple, bâtiment 12, 1 rue de l’Exemple, 00000 Exemple-Ville" }); Object.assign(isoD(G, "isomes"), { etat: ISOETAT[1], bsd: "pt", om: "125,2", tbob: "65", hum: "90" }); Object.assign(isoD(G, "sign"), { cliOn: "1", sigT: px, sigC: px });
  G.sections.find(s => s.form === "iso").rows.forEach(x => { x.on = ISOAUX.test(x.circ) ? "" : "1"; x.val = "0,05"; x.res = isoSt(G, x) }); isoD(G, "isoconcl").verdict = NC; isoD(G, "isoconcl").obs = "Remarque du technicien sur le site, sur une ligne entière pour prendre de la place dans le cadre.\n" + isoDiag(G).txt; E = G; isoTdMaj(G.sections.findIndex(s => s.form === "isoconcl"), isoDiag(G)); E = null; r.pireListe = isoD(G, "isoconcl").td.length >= 6 || isoD(G, "isoconcl").td.length; [n, t] = await lire(G); r.pire = n === 1 && t.includes("Câbles") && t.includes("Signature du client") && t.includes("Page 1 / 1");
  /* même pire cas avec Leroy-Somer et ses bobinages auxiliaires (machine AREP : pas de PMG) */
  isoD(G, "isoident").constr = "ls"; G.sections.find(s => s.form === "iso").rows.forEach(x => { x.on = /PMG/.test(x.circ) ? "" : "1"; x.val = "0,05"; x.ut = String(isoUt(G, x)); x.res = isoSt(G, x) }); [n, t] = await lire(G); r.pireAux = (n === 1 && t.includes("Bobinage auxiliaire X1-X2 / Masse 250 0,05") && t.includes("Bobinage auxiliaire Z1-Z2")) || n + t.slice(900, 1900);
  /* fiche d'avant, lignes « Phase U / Masse (…) » : même diagnostic, aucune ligne en double */
  E = modelOf("iso2"); isoD(E, "isoident").constr = "std"; isoD(E, "isomes").tamb = "40"; const AR = E.sections.find(s => s.form === "iso"); AR.rows.forEach(x => { x.circ = x.circ.replace("/ (", "/ Masse (") }); edOpen(); Object.assign(AR.rows[0], { val: "0,4", res: NC }); isoAuto({}); isoDgOn();
  r.ancienNom = AR.rows.length === 18 && AR.rows[0].circ === "Stator principal : Phase U / Masse (V+W à la masse)" && isoDiag(E).def && AR.rows.filter(rowOn).length === 13; closeOv("ed"); E = null;
  /* ancienne fiche sans constructeur : rien ne change */
  const A = exOf("iso2"); delete isoD(A, "isoident").constr; [n, t] = await lire(A); r.ancienne = n === 1 && !t.includes("Constructeur") && !t.includes("Valeur à 40") && t.includes("< 0,1"); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isA).every(v => v === true), "contrôle d'isolement 2 : constructeurs, 40 °C, point de rosée, assistant (" + JSON.stringify(isA) + ")");

// Sonde PT100 : Ω → °C, écran, correction à 40 °C et PDF
const isP = await pg3.evaluate(async () => { const r = {}; await pjLoad(); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on"));
  const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b); let t = ""; for (let i = 1; i <= p.numPages; i++) t += (await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ") + " "; return [p.numPages, t.replace(/\s+/g, " ")] };
  /* valeurs du tableau de la norme IEC 60751, puis tableau de Gio (Ω au dixième) */
  r.norme = [[-40, 84.27], [-20, 92.16], [0, 100], [20, 107.79], [40, 115.54], [100, 138.51], [150, 157.33], [200, 175.86]].every(([t, o]) => Math.abs(ptOhm(t) - o) < .006 && Math.abs(ptTemp(Math.max(o, ptOhm(-40))) - t) <= .1 || t === 200 && ptTemp(175.85) === 200);
  r.tableau = [[100, 0], [103.9, 10], [105.8, 15], [107.8, 20], [109.7, 25], [111.7, 30], [113.6, 35], [115.5, 40], [117.5, 45], [119.4, 50], [123.2, 60]].every(([o, t]) => Math.round(ptTemp(o)) === t);
  r.impossible = [null, 0, .5, 80, 180, 1078].every(o => ptTemp(o) === null);
  E = modelOf("iso2"); edOpen(); const M = isoD(E, "isomes"), W = E.sections.find(s => s.form === "iso"), q = k => document.querySelector(`#edbody [data-k="${k}"]`), vu = id => document.getElementById(id).style.display !== "none", msg = () => document.getElementById("ptmsg").textContent;
  const ch = (k, v) => { const e = q(k); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })) };
  ch("constr", "stam"); ch("tamb", "18"); ch("hum", "50"); ch("tbob", "25"); ch("val", "64"); r.depart = vu("ptno") && !vu("ptoui") && !ptPdf(M).length;
  ch("bsd", "pt"); r.choix = !vu("ptno") && vu("ptoui") && M.tbob === ""; ch("om", "107.8"); r.calcul = M.tbob === "20" && msg() === "Bobinage : 20 °C" && isoR40(E, W.rows[0]) === 16 && document.getElementById("r40-" + E.sections.indexOf(W) + "-0").textContent.includes("16 MΩ") && isoDiag(E).txt.includes("bobinage 20 °C");
  const c40 = isoR40(E, W.rows[0]); ch("bsd", ""); r.retour = M.tbob === "25" && q("tbob").value === "25" && !ptPdf(M).length; ch("tbob", "20"); r.memeCalcul = isoR40(E, W.rows[0]) === c40; ch("bsd", "pt"); r.garde = M.tbob === "20" && M.om === "107.8";
  ch("om", "0,3"); r.court = M.tbob === "" && msg().includes("court-circuit"); ch("om", "1078"); r.coupee = M.tbob === "" && msg().includes("coupée"); ch("om", ""); r.vide = M.tbob === "" && !msg().includes("⚠");
  ch("om", "138,5"); r.doute = M.tbob === "100" && msg().includes("n’a pas tourné"); ch("etat", ISOETAT[1]); r.chaud = msg() === "Bobinage : 100 °C"; ch("om", "96,1"); r.froid = msg().includes("vérifie que c’est bien une PT100"); ch("om", "123,2");
  edHtml(); r.rouvre = q("om").value === "123,2" && vu("ptoui") && msg() === "Bobinage : 59,9 °C"; const [n, t] = await lire(E); r.pdf = (n === 1 && /bobinage 59,9 °C Sonde PT100 \(bobinage\) : 123,2/.test(t)) || t.slice(0, 600);
  closeOv("ed"); E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isP).every(v => v === true), "contrôle d'isolement 2 : sonde PT100 (" + JSON.stringify(isP) + ")");

// Conclusion : liste « À faire » écrite selon les mesures ; une ligne modifiée ou supprimée à la main le reste
const isT = await pg3.evaluate(async () => { const r = {}, NC2 = "Non conforme"; await pjLoad(); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on"));
  const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b); let t = ""; for (let i = 1; i <= p.numPages; i++) t += (await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ") + " "; return [p.numPages, t.replace(/\s+/g, " ")] };
  E = modelOf("iso2"); edOpen(); const D = isoD(E, "isoconcl"), i = E.sections.findIndex(s => s.form === "isoconcl"), W = E.sections.find(s => s.form === "iso"), K = () => (D.td || []).map(a => a.k || "-").join(), T = () => [...document.querySelectorAll("#isotd textarea")];
  const ch = (k, v, n) => { const e = document.querySelector(`#edbody [data-k="${k}"]${n == null ? "" : `[data-r="${n}"]`}`); e.value = v; ein(e); e.dispatchEvent(new Event("change", { bubbles: true })) }, ro = W.rows.findIndex(x => /^Rotor principal/.test(x.circ));
  r.vide = !K() && !T().length; let [n, t] = await lire(E); r.videPdf = !t.includes("À faire"); ch("constr", "stam"); ch("tamb", "40"); ch("hum", "20");
  W.rows.forEach((x, n) => { if (rowOn(x)) ch("val", "500", n) }); r.ok = K() === "reb,ess" && T().length === 2;
  ch("val", "7", 0); r.surv = K() === "sec,ref" && D.td[0].t.includes("à vide 15 à 30 min") && D.td[1].t.includes("au moins 10 MΩ (stator)");
  ch("val", "2", 0); r.nc = K() === "stop,cabm,insp,net,ref,atel" && D.td[2].t.includes("la phase U :") && D.td[3].t.includes("stator principal") && !D.td[3].t.includes("rotor") && D.obs.includes("Interdiction de démarrer") && !D.obs.includes("50-80");
  ch("val", "0,5", W.rows.findIndex(x => /^Câbles/.test(x.circ))); r.cab = K() === "stop,cab,insp,net,ref,atel"; ch("val", "0,5", ro); r.rotor = D.td[3].t.includes("rotor principal");
  /* la main de Gio : modifier, supprimer, ajouter */
  const e = T()[3]; e.value = "Nettoyer au solvant."; e.dispatchEvent(new Event("input", { bubbles: true })); isoTdDel(i, 5); isoTdAdd(i); const z = T()[5]; z.value = "Prévenir le client."; z.dispatchEvent(new Event("input", { bubbles: true })); z.dispatchEvent(new Event("change", { bubbles: true }));
  ch("val", "0,4", ro); r.garde = K() === "stop,cab,insp,net,ref,-" && D.td[3].t === "Nettoyer au solvant." && T()[5].value === "Prévenir le client."; edHtml(); r.ecran = T().length === 6;
  [n, t] = await lire(E); r.pdf = n === 1 && t.includes("À faire :") && t.includes("Nettoyer au solvant.") && t.includes("Prévenir le client.") && !t.includes("atelier de bobinage") && t.indexOf("À faire :") > t.indexOf("Conclusion :") && t.indexOf("À faire :") < t.indexOf("Observations :");
  isoTdAuto(i); r.remis = K() === "stop,cab,insp,net,ref,atel,-" && D.td[3].t.includes("sécher à chaud"); closeOv("ed"); E = null;
  /* toutes les combinaisons de relevés : la conclusion suit le pire résultat, aucun défaut sans action, aucune action contradictoire */
  const M = modelOf("iso2"), Q = M.sections.find(s => s.form === "iso").rows, ix = x => Q.findIndex(q => x.test(q.circ)), I = { U: ix(isoPh("U")), V: ix(isoPh("V")), W: ix(isoPh("W")), uv: ix(/Phase U \/ Phase V/), ro: ix(/^Rotor principal/), re: ix(/^Rotor d.exc/), pmg: ix(/PMG/), rch: ix(/chauffage/), cab: ix(/bles/) }, N3 = ["nc", "as", "ok"], SC = [];
  for (const a of N3) for (const b of N3) for (const c of N3) for (const x of [{}, { cab: "ok", uv: "nc" }, { cab: "nc" }, { rch: "nc" }, { ro: "as" }, { re: "nc" }, { pmg: "as" }]) SC.push({ U: a, V: b, W: c, ro: "ok", re: "ok", ...x });
  const ko = []; let nb0 = 0; for (const c in ISOK) for (const e of [["20", "", "50"], ["15", "", "90"], ["30", "80", "40"]]) for (const s of SC) for (const ip of [0, .8, 1.5, 2.5]) { nb0++; E = modelOf("iso2"); isoD(E, "isoident").constr = c; Object.assign(isoD(E, "isomes"), { tamb: e[0], tbob: e[1], hum: e[2], etat: e[1] ? ISOETAT[1] : "" });
    const w = E.sections.find(s => s.form === "iso").rows, f = isoK40(isoEnv(E).Tb); w.forEach(x => { x.on = "" });
    for (const k in s) { const x = w[I[k]], aux = k === "cab" || k === "rch", L = aux ? [1, 1] : isoLim(ISOK[c], x), v = s[k] === "nc" ? L[0] * .5 : s[k] === "as" ? (L[0] + L[1]) / 2 : L[1] * 3; x.on = "1"; x.val = fr(aux ? v : v / f); if (ip && !aux) x.val10 = fr(isoNb(x.val) * ip); x.res = isoSt(E, x) }
    const G = isoDiag(E), A = isoTodo(G), t = A.map(a => a.t).join(" "), on = w.filter(rowOn), pire = on.some(x => x.res === NC2) ? NC2 : on.some(x => x.res !== "Conforme") ? "À surveiller" : "Conforme", cab = s.cab === "nc";
    if (G.v !== pire || !A.length || (cab && (!/Ne pas démarrer/.test(t) || /à vide/.test(t))) || (s.rch && /ou avec la résistance/.test(t)) || (pire !== "Conforme" && /Rebrancher/.test(t)) || new Set(A.map(a => a.k)).size !== A.length || /undefined|NaN| : \./.test(t + G.t + G.txt)) ko.push([c, e.join("/"), JSON.stringify(s), ip, G.v, pire, t].join(" ")) }
  E = null; r.combinaisons = (!ko.length && nb0 > 10000) || nb0 + " : " + ko.length + " ko, ex. " + ko[0];
  /* rien du nouveau dans la feuille 1 */ E = modelOf("iso"); edOpen(); r.feuille1 = !document.getElementById("isotd"); closeOv("ed"); E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isT).every(v => v === true), "contrôle d'isolement 2 : liste « À faire » (" + JSON.stringify(isT) + ")");

// Page 2 « Annexe technique » : en option, décochée au départ, bloc 5 selon le constructeur, toujours 2 pages
const isX = await pg3.evaluate(async () => { const r = {}; await pjLoad(); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on"));
  const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b), T = []; for (let i = 1; i <= p.numPages; i++) T.push((await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ").replace(/\s+/g, " ")); return T };
  E = modelOf("iso2"); edOpen(); const c = document.getElementById("anxon"); r.depart = !!c && !c.checked; let T = await lire(E); r.sans = T.length === 1 && T[0].includes("Page 1 / 1");
  c.click(); T = await lire(E); r.avec = T.length === 2 && T[0].includes("Page 1 / 2") && T[1].includes("Page 2 / 2") && T[1].includes("ANNEXE TECHNIQUE"); edHtml(); r.garde = document.getElementById("anxon").checked; document.getElementById("anxon").click(); r.decoche = (await lire(E)).length === 1; closeOv("ed"); E = null;
  const px = document.createElement("canvas").toDataURL("image/png"), N = { ls: "Leroy-Somer", stam: "Stamford", mecc: "Mecc Alte", mar: "Marelli" };
  for (const k of ["", ...Object.keys(ISOK)]) { const F = exOf("iso2"), I = isoD(F, "isoident"); I.constr = k; I.type = ""; I.geserie = "SN-EXEMPLE-TRES-LONG-0123456789"; Object.assign(isoD(F, "sign"), { anx: "1", cliOn: "1", sigT: px, sigC: px }); F.sections.find(s => s.form === "iso").rows.forEach(x => { x.on = "1" });
    T = await lire(F); r["bloc5" + k] = T.length === 2 && T[1].includes("Page 2 / 2") && T[1].includes("4. Interprétation") && T[1].includes("Spécificités") === !!N[k] && Object.keys(N).every(q => T[1].includes(N[q]) === (q === k));
    const d = pdfNew({ unit: "mm", format: "a4" }); r["place" + k] = isoAnx(d, F) < 281.1; d.setFont("helvetica", "italic"); d.setFontSize(8); const so = ANXS[k] || ANXN + "."; r["source" + k] = T[1].includes(so) && T[1].split("Sources :").length === 2 && d.getTextWidth(so) < 186 }
  r.ls5 = /En dessous de 5 MΩ, l'alternateur est non conforme/.test(ANXC.ls[1]) && !/0,1 MΩ|1 MΩ, le/.test(ANXC.ls[1]); r.notices = /3 MΩ en exploitation/.test(ANXC.stam[1]) && /≥ 5 MΩ sous 500 V DC/.test(ANXC.mecc[1]) && /30 MΩ à 20 °C/.test(ANXC.mar[1]);
  T = await lire(exOf("iso")); r.feuille1 = !T.join().includes("ANNEXE"); E = modelOf("iso"); edOpen(); r.ecran1 = !document.getElementById("anxon"); closeOv("ed"); E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isX).every(v => v === true), "contrôle d'isolement 2 : annexe technique en page 2 (" + JSON.stringify(isX) + ")");
/* page 2 en option : diodes tournantes et entrefer (Gio 31/12) */
{
  const r = await pg3.evaluate(async () => { const r = {};
    const lire = async F => { let b; const o = dl; window.dl = async (n, x) => { b = x }; try { await isoPdf(F) } finally { window.dl = o } const p = await pjOpen(b), T = []; for (let i = 1; i <= p.numPages; i++) T.push((await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ")); return T };
    const pose = k => { E = exOf(k); const I = isoD(E, "isoident"); I.constr = "ls"; I.type = "LSA 46.3"; isoD(E, "sign").anx = ""; edOpen(); isoAuto({}); return I };
    /* la feuille habituelle ne change pas ; « Contrôle d'isolement 2 » = la même, avec la page en plus */
    pose("iso2"); const av = await lire(E); r.habituelle = av.length === 1 && !dioS(E) && !document.getElementById("dioon") && !document.getElementById("isodio") && /Signature du technicien/.test(av[0]);
    const I = pose("iso3"); const c0 = document.getElementById("dioon"), T0 = await lire(E); r.option = T0.length === 1 && T0[0] === av[0]; r.depart = !c0.checked && !document.getElementById("isodio") && E.titre.endsWith("isolement 2") && E.iso === 2; c0.checked = true; dioSet(c0);
    const D = dioS(E).data, set = (k, v) => { const e = document.querySelector(`#isodio [data-k="${k}"]`); if (e.tagName !== "SELECT") { e.value = v; ein(e) } else { e.value = v; D[k] = v } e.dispatchEvent(new Event("change", { bubbles: true })) };
    r.six = dioNb(E) === 6; for (let n = 1; n <= 6; n++) { set("p" + n, "0,5"); set("b" + n, "OL") } r.incomplet = dioBilan(E) === ""; set("v", "OL"); r.bon = dioBilan(E) === "Conforme";
    const aide = n => document.querySelector(`#isodio [data-aide="${n}"]`).textContent;
    r.aide = aide(1) === "✓ Les deux sens sont bons."; set("b1", ""); r.aideManque = D.r1 === "" && aide(1).startsWith("Il manque le sens bloquant"); set("p1", "30"); r.aide30 = D.r1 === "" && aide(1).includes("30 V : pas normal"); set("p1", "500"); r.aideMv = aide(1).includes("écris 0,5"); set("p1", "0,5"); set("b1", "OL"); r.aideOk = D.r1 === "OK";
    { const e = document.querySelector('#isodio [data-k="p1"]'), tape = v => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })) }; tape("10"); r.direct = aide(1).includes("10 V : pas normal"); tape("0,6"); r.directOk = aide(1).startsWith("✓") && D.r1 === "OK" && D.p1 === "0,6"; set("p1", "0,5") }
    set("b2", "P"); r.hs = D.r2 === "HS" && dioBilan(E) === "Non conforme"; set("r2", "OK"); r.jamaisMieux = D.r2 === "HS"; set("b2", "OL"); r.revient = D.r2 === "OK"; set("p3", "1,4"); r.douteux = D.r3 === ""; I.constr = "stam"; dioMaj(); r.stam = D.r3 === "HS"; I.constr = "ls"; set("p3", "0,5");
    /* entrefer : exemples de la notice 5382 (3 mm : 2,4 accepté ; 10 mm : 8,5 accepté), aucune limite pour les autres modèles */
    const tol = (V, t) => { I.type = t; V.forEach((v, n) => D["a" + (n + 1)] = v); return dioEnt(E, "a").tol }, p = (a, b) => Math.abs(a - b) < 1e-6;
    r.tol = p(tol(["3", "3", "3", "3"], "LSA 53.2"), .6) && p(tol(["10", "10", "10", "10"], "LSA 53.2"), 1.5) && p(tol(["15", "15", "15", "15"], "LSA 53.2"), 1.8) && tol(["10", "10", "10", "10"], "LSA 46.3") === null;
    ["1,2", "1,3", "1,25", "1,2"].forEach((v, n) => set("a" + (n + 1), v)); r.aLaMain = D.ar === "" && dioBilan(E) === ""; set("ar", "Conforme");
    const T = await lire(E); r.pdf = T.length === 2 && T[0].split("Signature")[0] === av[0].split("Signature")[0] && !/Signature du/.test(T[0]) && /Signature du technicien/.test(T[1]) && /DIODES TOURNANTES/.test(T[1]) && /ROTOR/.test(T[1]) && /1,24/.test(T[1]);
    /* signature à la fin (Gio 31/12) : cadre du client touchable page 2 ; observations très longues = page de plus, rien ne déborde */
    isoD(E, "sign").cliOn = "1"; SBOX = null; let TS = await lire(E); r.signe = TS.length === 2 && /Signature du client/.test(TS[1]) && SBOX.p === 2 && SBOX.y + SBOX.h < 286; D.nb = "12"; ["x1", "x2", "x3", "x4"].forEach(k => D[k] = "1"); TS = await lire(E); r.plein = TS.length === 2 && SBOX.p === 2 && SBOX.y + SBOX.h < 286;
    D.obs = "Observation longue. ".repeat(150); TS = await lire(E); r.long = TS.length === 3 && SBOX.p === 3; D.obs = ""; delete D.nb; ["x1", "x2", "x3", "x4"].forEach(k => delete D[k]); isoD(E, "sign").cliOn = "";
    isoD(E, "sign").anx = "1"; const T3 = await lire(E); r.annexe = T3.length === 3 && T3[2].includes("ANNEXE TECHNIQUE"); I.type = "LSA 49.3"; r.douze = dioNb(E) === 12 && (await lire(E)).length === 3;
    const k = document.getElementById("dioon"); k.checked = false; dioSet(k); r.decoche = (await lire(E)).length === 2 && !document.getElementById("isodio") && D.p1 === "0,5"; closeOv("ed"); E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
  ok(Object.values(r).every(v => v === true), "page « Diodes tournantes et entrefer » en option (" + JSON.stringify(r) + ")");
}

// Conclusion toujours à jour : « Enregistrer » touché sans quitter le champ (iPhone), ligne supprimée, signe ± changé
const isV = await pg3.evaluate(async () => { const r = {}; document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on"));
  const C = () => isoD(E, "isoconcl"), neuf = () => { E = modelOf("iso2"); isoD(E, "isoident").constr = "mecc"; Object.assign(isoD(E, "isomes"), { tamb: "40", hum: "20" }); edOpen() }, si = () => E.sections.findIndex(s => s.form === "iso"),
    tape = (n, v) => { const e = document.querySelector(`#edbody [data-s="${si()}"][data-r="${n}"][data-k="val"]`); e.value = v; ein(e); return e };
  neuf(); const id = E.id; tape(0, "1"); r.avant = !C().verdict; await edSave(); pdfClose(); const f = S.fiches.find(x => x.id === id); r.enregistre = isoD(f, "isoconcl").verdict === "Non conforme" && isoD(f, "isoconcl").td.some(a => /Ne pas démarrer/.test(a.t));
  E = JSON.parse(JSON.stringify(f)); isoD(E, "isoconcl").verdict = "Conforme"; edOpen(); isoFlush(); r.intacte = C().verdict === "Conforme"; closeOv("ed"); await dropDraft();
  neuf(); tape(0, "1").dispatchEvent(new Event("change", { bubbles: true })); tape(1, "500").dispatchEvent(new Event("change", { bubbles: true })); r.mauvais = C().verdict === "Non conforme"; delRow(si(), 0); r.supprimee = C().verdict === "" || C().verdict === "Conforme"; r.liste = !C().td.some(a => /Ne pas démarrer/.test(a.t));
  neuf(); isoD(E, "isomes").tamb = "10"; edHtml(); tape(0, "50").dispatchEvent(new Event("change", { bubbles: true })); const a = C().obs, b = document.querySelector('#edbody [data-k="tamb"]').parentNode.querySelector("button"); b.click(); r.signe = isoD(E, "isomes").tamb === "-10" && C().obs !== a && C().obs.includes("air -10 °C");
  neuf(); const w = E.sections[si()].rows; w.forEach(x => { x.on = "" }); isoD(E, "isoident").constr = "stam"; Object.assign(w[0], { on: "1", val: "7", res: "À surveiller" }); Object.assign(w.find(x => isoGrp(x) === "cab"), { on: "1", val: "7", res: "À surveiller" }); r.cables = /ne pas faire tourner/.test(isoDiag(E).t);
  closeOv("ed"); await dropDraft(); E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isV).every(v => v === true), "contrôle d'isolement 2 : conclusion toujours à jour (" + JSON.stringify(isV) + ")");

// Profil « Standard » : rotor et excitation comme le stator (1 et 5 MΩ à 40 °C), dans le calcul et dans le PDF
const isS = await pg3.evaluate(async () => { const r = {}, F = exOf("iso2"); isoD(F, "isomes").tamb = "40"; const w = F.sections.find(s => s.form === "iso").rows.filter(x => isoGrp(x) === "ro"), st = v => w.map(x => isoSt(F, { ...x, val: v, val10: "", ip: "" }));
  r.lignes = w.length === 6; for (const [v, a] of [["0,99", "Non conforme"], ["1", "À surveiller"], ["5", "À surveiller"], ["5,1", "Conforme"]]) r["v" + v] = st(v).every(x => x === a);
  { const ip = (tamb, val, val10) => { isoD(F, "isomes").tamb = tamb; const x = isoSt(F, { ...w[0], val, val10, ip: "" }); isoD(F, "isomes").tamb = "40"; return x }; /* limite de 5 000 MΩ prise à 40 °C : 10 000 MΩ lus à 20 °C = 2 500, l'IP compte */ r.ip5 = ip("20", "10000", "11000") === "À surveiller" && ip("20", "21000", "22000") === "Conforme" && ip("40", "5000", "5500") === "À surveiller" && ip("40", "5001", "5500") === "Conforme" && ip("", "6000", "6000") === "Conforme" }
  r.texte = isoLimT(isoLim(ISOK.std, w[0])) === "> 1 MΩ (recommandé > 5 MΩ)"; await pjLoad(); const p = await pjOpen(await pdfBlob(F)), T = (await (await p.getPage(1)).getTextContent()).items.map(x => x.str).join(" ").replace(/\s+/g, " ");
  r.ordre = T.indexOf("Mesure & conditions") > 0 && T.indexOf("Mesure & conditions") < T.indexOf("Groupe électrogène :"); r.ligneIp = /dépasse 5 000 M ?Ω \(5 G ?Ω ?\) à 40 °C, l'isolant est très bon et l'IP n'est pas pris en compte/.test(T); { const d = pdfNew({ unit: "mm", format: "a4" }); d.setFont("helvetica", "normal"); d.setFontSize(10); r.largeur = Math.abs(txtW(d, "0".repeat(100)) - 55.6 * 3.528) < .1 } r.rappel = /Rappel des valeurs : Standard/.test(T) && T.split("de 1 à 5").length === 3 && !/0,5 à 1/.test(T); r.sources = /NF C 15-100\.$/.test(ANXS.std) && !/REHLKO/i.test(ANXS.std); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(isS).every(v => v === true), "contrôle d'isolement 2 : seuils « Standard » (" + JSON.stringify(isS) + ")");

// 2e contrôle : 1re feuille intacte, travaux à cocher, précautions au client si le séchage a suffi, les 2 feuilles dans le même PDF ; résistance de réchauffage jamais supposée
const is2c = await pg3.evaluate(async () => { const r = {}, w = ms => new Promise(x => setTimeout(x, ms)); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); await pjLoad();
  const ch = (k, v, n) => { const e = document.querySelector(`#edbody [data-k="${k}"]${n == null ? "" : `[data-r="${n}"]`}`); e.value = v; ein(e); e.dispatchEvent(new Event("change", { bubbles: true })) }, R = () => E.sections.find(s => s.form === "iso").rows, C = () => isoD(E, "isoconcl"),
    lire = async f => { const p = await pjOpen(await pdfBlob(f)), T = []; for (let i = 1; i <= p.numPages; i++) T.push((await (await p.getPage(i)).getTextContent()).items.map(x => x.str).join(" ").replace(/\s+/g, " ")); return T };
  const A = E = modelOf("iso2"); Object.assign(isoD(A, "isoident"), { client: "Client Exemple", constr: "std", hm: "12" }); isoD(A, "sign").sigT = document.createElement("canvas").toDataURL(); edOpen(); ch("tamb", "40"); ch("hum", "90"); ch("date", "2026-01-05");
  R().forEach((x, n) => { if (rowOn(x)) ch("val", n ? "500" : "3", n) }); const sansR = () => ![...C().td.map(a => a.t), C().obs, isoAssistH()].some(t => /réchauffage/.test(t)); r.sansRes = C().verdict === "À surveiller" && sansR();
  document.getElementById("isorch").click(); r.avecRes = !sansR() && rowOn(isoRchR(E)[0]); document.getElementById("isorch").click(); r.sansRes2 = sansR() && !rowOn(isoRchR(E)[0]);
  await edSave(); const a0 = JSON.stringify(S.fiches.find(f => f.id === A.id)), nb0 = S.fiches.length; r.bouton = /Faire un 2e contrôle/.test($("#pvq").textContent); r.seule = (await lire(S.fiches.find(f => f.id === A.id))).length === 1;
  isoC2(A.id); r.vide = R().every(x => !x.val && !x.res) && !isoD(E, "isomes").tamb && !C().verdict && !isoD(E, "sign").sigT && !isoD(E, "sign").date && !isoD(E, "isoident").hm && isoD(E, "isoident").client === "Client Exemple" && / – 2e contrôle$/.test(E.titre);
  const W = isoTrv(E).w; r.rienCoche = W.length > 0 && W.every(a => !a.on) && !(await lire(E))[1].includes("Travaux réalisés"); ch("tamb", "40"); ch("hum", "40"); R().forEach((x, n) => { if (rowOn(x)) ch("val", "500", n) }); r.pasCoche = C().verdict === "Conforme" && !(C().pc || []).length;
  document.querySelector("#isotw input").click(); r.precau = C().pc.length === 6 && /tourner/.test(C().pc[0].t) && /probable/.test(C().pc[0].t) && isoAssistH().includes("bobinage est chaud");
  isoTdDel(E.sections.findIndex(s => s.form === "isoconcl"), 1, "pc"); ch("hum", "41"); r.suppr = C().pc.length === 5; isoWAdd(E.sections.findIndex(s => s.form === "isotrav")); const z = [...document.querySelectorAll("#isotw textarea")].pop(); z.value = "Alternateur réparé en atelier."; z.dispatchEvent(new Event("input", { bubbles: true })); z.dispatchEvent(new Event("change", { bubbles: true })); r.repare = !C().pc.length;
  isoWDel(E.sections.findIndex(s => s.form === "isotrav"), isoTrv(E).w.length - 1); r.revient = C().pc.length === 5; isoD(E, "sign").anx = "1"; await edSave(); const B = S.fiches.find(f => isoTrv(f).src === A.id); r.intacte = JSON.stringify(S.fiches.find(f => f.id === A.id)) === a0 && S.fiches.length === nb0 + 1;
  const T = await lire(B); r.pdf = T.length === 3 && /1er contrôle/.test(T[0]) && /05\/01\/2026/.test(T[0]) && /2e contrôle/.test(T[1]) && /Travaux réalisés/.test(T[1]) && /Précautions/.test(T[1]) && /ANNEXE/.test(T[2]) && /Page 3 \/ 3/.test(T[2]) && !/ANNEXE/.test(T[0] + T[1]);
  isoRchR(E)[0].on = "";r.ouvrir = /Ouvrir le 2e contrôle/.test(isoC2Btn(S.fiches.find(f => f.id === A.id))); R(); const m = B.sections.find(s => s.form === "iso").rows[0]; m.on = ""; r.oubli = isoDiag(B).N.some(n => /pas remesuré : Phase U/.test(n)); pdfClose();
  for (const f of [A, B]) await DB.del("fiches", f.id); await load(); r.sansAvant = isoChain(B).length === 1; E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(is2c).every(v => v === true), "contrôle d'isolement 2 : 2e contrôle après travaux (" + JSON.stringify(is2c) + ")");

// Dossier « Mesures » : calculs PT100, TI, 4-20 mA, valeurs impossibles, procédure liée dans les deux sens
const cal = await pg3.evaluate(async () => { const r = {}, w = ms => new Promise(x => setTimeout(x, ms)); document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); goUp("t");
  const res = () => document.getElementById("ccres").textContent.replace(/\u00a0/g, " "), ch = (k, v) => { const e = document.querySelector(`#calc [data-c="${k}"]`); e.value = v; e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })) }, set = o => { ccClr(); Object.entries(o).forEach(([k, v]) => ch(k, v)); return res() };
  document.querySelector('#flds [data-key="t"]').click(); r.dossier = document.getElementById("htitle").textContent === "Mesures" && [...document.querySelectorAll("#list .cct")].map(x => x.firstChild.data).join() === "Sondes,Transformateurs,Capteurs,Jauges" && !document.querySelector("#list .fold") && !document.querySelector("#list .ccx .ccrows") && CALC.length === 9 && document.getElementById("q").style.display === "";
  document.querySelector("#list .cct").click(); r.ouvert = document.getElementById("htitle").textContent === "Mesures" && document.getElementById("q").style.display === "" && [...document.querySelectorAll("#list .ccx .ccrows button")].map(x => x.textContent).join() === "Sonde PT100,Sonde PT1000";
  document.querySelector("#list .ccx .ccrows button").click(); r.vide = res() === "Le résultat s’affiche ici.";
  r.pt = set({ om: "107,8" }).startsWith("20 °C") && set({ om: "108.2", fil: "0,4" }).startsWith("20 °C") && set({ om: "313,7" }).startsWith("600 °C") && set({ om: "92,16" }).startsWith("-20 °C");
  r.ptNon = /court-circuit/.test(set({ om: "0,3" })) && /coupée/.test(set({ om: "1078" })) && /Écart avec le thermomètre : \+4,9 °C/.test(set({ om: "109,7", vt: "20" })) && /tu dois lire 107,8 Ω/.test(set({ vt: "20" })) && /hors de la plage/.test(set({ vt: "900" }));
  ccOpen("ti"); r.ti = /Au secondaire, tu dois trouver 1,5 A/.test(set({ p: "160", a: "48" })) && /1,5 A au secondaire = 48 A dans le câble/.test(set({ p: "160", m: "1,5" })) && /Écart.* : 0 %/.test(set({ p: "160", a: "48", m: "1,5" })) && /trouver 0,3 A/.test(set({ p: "160", s: "1", a: "48" }));
  r.tiCal = /Calibre retrouvé : 160\/5C’est le calibre réglé dans l’automate/.test(set({ a: "48", m: "1,5" })) && /retrouvé : 160\/1/.test(set({ a: "48", m: "0,3", s: "1" })) && /retrouvé : 163\/5.*standard proche : 160\/5/.test(set({ a: "49", m: "1,5" })) && /Aucun calibre standard/.test(set({ a: "10", m: "4" })) && /proche : 150\/5 ou 160\/5/.test(set({ a: "46,5", m: "1,5" })) && /peu précis/.test(set({ a: "4,8", m: "0,15" })) && /Plus de 1 A/.test(set({ a: "48", m: "1,5", s: "1" })) && /Il faut du courant/.test(set({ a: "0", m: "0" })) && /ne peut pas être 0/.test(set({ p: "0", a: "48", m: "1,5" }));
  r.tiNon = /remplis les deux courants/.test(set({ a: "48" })) && /plus que le calibre/.test(set({ p: "160", m: "6" })) && !/DANGER/.test($("#calc").textContent);
  ccOpen("ma"); r.ma = set({ hi: "10", m: "12" }) === "5 bar" && set({ hi: "150", u: "°C", lo: "-50", m: "4" }) === "-50 °C" && /tu dois mesurer 12 mA/.test(set({ hi: "10", vv: "5" })) && /Écart avec la valeur vraie : -0,5 bar/.test(set({ hi: "10", m: "11,2", vv: "5" }));
  r.maNon = /fil coupé/.test(set({ hi: "10", m: "0" })) && /trop haut/.test(set({ hi: "10", m: "22" })) && /Remplis l’échelle/.test(set({ m: "12" })) && /différentes/.test(set({ hi: "0", m: "12" })) && /sort de l’échelle/.test(set({ hi: "10", m: "3,8" })) && /en dehors/.test(set({ hi: "10", vv: "12" }));
  set({ hi: "10", vv: "5" }); document.querySelector('#calc [data-c="vv"]').parentNode.querySelector("button").click(); r.signe = CCV.ma.vv === "-5"; ch("m", "1a2,,5"); r.saisie = CCV.ma.m === "12,5";
  const s0 = clSig(S.fiches, S.listes), f = modelOf("procedure"); f.titre = "Tester une PT100"; await DB.put("fiches", f); await load(); r.sig = s0 === clSig(S.fiches.filter(x => x.id !== f.id), S.listes);
  ccOpen("pt100"); set({ om: "107,8" }); await ccLink(f.id); await load(); r.lien = S.listes.tests.pt100 === f.id && !document.getElementById("ccproc") && /Voir la procédure/.test($("#calc").textContent) && await (async () => { const v = () => document.getElementById("ccvoir"), to = t => { const b = v(); b.dispatchEvent(new TouchEvent(t, { bubbles: true, touches: t === "touchend" ? [] : [new Touch({ identifier: 1, target: b, clientX: 50, clientY: 50 })] })) }; to("touchstart"); await w(150); to("touchend"); await w(600); const court = !!v(); to("touchstart"); await w(700); document.dispatchEvent(new TouchEvent("touchend")); await w(450); const M = document.getElementById("ccmenu"), menu = M.classList.contains("on") && !!v() && S.listes.tests.pt100 === f.id; M.querySelectorAll("button")[1].click(); return court && menu && !M.classList.contains("on") && !v() && document.getElementById("ccproc").value === f.id && $("#calc").classList.contains("on") })() && clSig(S.fiches, S.listes) !== clSig(S.fiches, { ...S.listes, tests: {} }); ccGo(); await w(1200);
  const b = [...document.querySelectorAll("#pvq button")].find(x => /Faire le calcul/.test(x.textContent)); r.fiche = !!b && $("#pv").classList.contains("on") && !$("#calc").classList.contains("on"); b.click(); r.retour = $("#calc").classList.contains("on") && res() === "20 °C"; ccGo(); r.dessous = $("#pv").classList.contains("on") && !$("#calc").classList.contains("on");
  pdfClose(); r.tests = document.getElementById("htitle").textContent === "Mesures" && document.querySelector("#list .cct").getAttribute("aria-expanded") === "true"; await DB.del("fiches", f.id); await load(); ccOpen("pt100"); r.supprimee = !ccProc("pt100") && !/Voir la procédure/.test($("#calc").textContent); await ccLink(""); closeOv("calc"); goUp("t"); r.accueil = document.getElementById("htitle").textContent === "Classeur"; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
// « À écrire » : un calcul sans procédure y est, la fiche créée depuis là est liée une fois enregistrée
const calw = await pg3.evaluate(async () => { const r = {}, w = ms => new Promise(x => setTimeout(x, ms)), T = () => [...document.querySelectorAll("#list .card h2")].map(x => x.textContent), n0 = S.fiches.length;
  openTst(); { const q = document.getElementById("q"), ch = v => { q.value = v; q.dispatchEvent(new Event("input", { bubbles: true })); return [...document.querySelectorAll("#list .ccrows button")].map(x => x.textContent).join() }, L = document.getElementById("list");
    r.ordre = !!(document.getElementById("cctodo").compareDocumentPosition(L.querySelector(".cct")) & 4); r.cherche = ch("Température pt") === "Sonde PT100,Sonde PT1000" && !document.getElementById("cctodo") && ch("4-20") === "Capteur 4-20 mA" && ch("ti") === "Transformateur de courant (TI)" && ch("tc") === "Transformateur de courant (TI)" && ch("zzz") === "" && /Aucune mesure/.test(L.textContent);
    document.getElementById("hback").click(); r.efface = q.value === "" && L.querySelectorAll(".cct").length === 4 && document.getElementById("htitle").textContent === "Mesures"; ch("pt100"); openTst("w"); r.sansBarre = q.style.display === "none" && S.q === ""; openTst(); ch("pt100"); goUp("t"); r.accueil = S.q === "" && q.style.display === "none"; openTst() }
  r.dossier = /9 procédures/.test(document.getElementById("cctodo").textContent); document.getElementById("cctodo").click(); r.liste = T().length === CALC.length && document.getElementById("htitle").textContent === "À écrire";
  document.querySelector("#list .card").click(); await w(200); r.titre = edOn && E.titre === "Contrôler une sonde PT100" && E.categorie === "Procédures"; const id = E.id; edBack(); await w(200); if (edOn) { edqGo(0); await w(200) } await load(); r.abandon = !S.listes.tests.pt100 && S.fiches.length === n0 && ccTodo().length === CALC.length;
  openTst("w"); document.querySelector("#list .card").click(); await w(200); const id2 = E.id; await edSave(); await w(900); pdfClose(); await load(); r.lie = id2 !== id && S.listes.tests.pt100 === id2 && ccTodo().length === CALC.length - 1; openTst("w"); r.sortie = T().length === CALC.length - 1 && !T().some(x => /PT100$/.test(x));
  document.getElementById("hback").click(); r.retour = document.getElementById("htitle").textContent === "Mesures"; for (const c of ccTodo()) S.listes.tests[c.k] = id2; openTst("w"); r.toutEcrit = !document.getElementById("cctodo") && document.querySelectorAll("#list .cct").length === 4;
  S.listes.tests = {}; await DB.put("meta", { k: "listes", v: S.listes }); await DB.del("fiches", id2); await load(); goUp("t"); S.cur = null; E = null; return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
// Autres capteurs de « Mesures » : bons résultats et défauts
const capt = await pg3.evaluate(() => { const r = {}, set = (k, o) => { ccOpen(k); ccClr(); Object.entries(o).forEach(([c, v]) => { const e = document.querySelector(`#calc [data-c="${c}"]`); e.value = v; e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })) }); return document.getElementById("ccres").textContent.replace(/\u00a0/g, " ") };
  r.pt1000 = set("pt1000", { om: "1077,9" }) === "20 °C" && /PT100 donne/.test(set("pt1000", { om: "107,8" })) && /lire 1077,9 Ω/.test(set("pt1000", { vt: "20" }));
  r.tp = /trouver 100 V/.test(set("tp", { p: "20000", a: "20000" })) && /= 19000 V au primaire/.test(set("tp", { p: "20000", m: "95" })) && /Primaire retrouvé : 20000 V/.test(set("tp", { a: "19000", m: "95" })) && /étiquette/.test(set("tp", { m: "95" }));
  r.volt = set("volt", { hi: "10", m: "5" }) === "5 bar" && set("volt", { sg: "0,5-4,5 V", hi: "10", m: "2,5" }) === "5 bar" && /pas alimenté/.test(set("volt", { sg: "0,5-4,5 V", hi: "10", m: "0" })) && /fil coupé/.test(set("volt", { hi: "10", m: "0" })) && /trop haute/.test(set("volt", { hi: "10", m: "24" })) && /mesurer 2,5 V/.test(set("volt", { sg: "0,5-4,5 V", hi: "10", vv: "5" }));
  const P = { r0: "20", r1: "120", hi: "10" }; r.prr = set("prr", { ...P, m: "70" }) === "5 bar" && /coupé/.test(set("prr", { ...P, m: "5000" })) && /court-circuit/.test(set("prr", { ...P, m: "0" })) && /notice/.test(set("prr", { m: "50" })) && /mesurer 70 Ω/.test(set("prr", { ...P, vv: "5" }));
  r.jauge = set("jauge", { r0: "200", r1: "40", m: "120" }) === "50 %" && /coupé/.test(set("jauge", { r0: "200", r1: "40", m: "900" })) && /différentes/.test(set("jauge", { r0: "40", r1: "40", m: "40" }));
  r.vit = /trouver 3000 Hz/.test(set("vit", { z: "120", n: "1500" })) && set("vit", { z: "120", m: "3000" }) === "3000 Hz au capteur = 1500 tr/min" && /dents : 120F/.test(set("vit", { n: "1500", m: "3000" })) && /Aucun signal/.test(set("vit", { z: "120", m: "0" })) && /nombre rond/.test(set("vit", { n: "1500", m: "3010" }));
  r.vides = CALC.every(c => { const t = set(c.k, {}); return t === "Le résultat s’affiche ici." }) && new Set(CALC.map(c => c.k)).size === CALC.length;
  CALC.forEach(c => delete CCV[c.k]); closeOv("calc"); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(capt).every(v => v === true), "dossier « Mesures » : les autres capteurs (" + JSON.stringify(capt) + ")");
ok(Object.values(calw).every(v => v === true), "dossier « Mesures » : procédures à écrire (" + JSON.stringify(calw) + ")");
ok(Object.values(cal).every(v => v === true), "dossier « Mesures » : calculs PT100, TI, 4-20 mA et procédure liée (" + JSON.stringify(cal) + ")");

// Icône « Calculs » : une fiche par calcul, en liste sous des titres, triphasé au départ
const gec = await pg3.evaluate(() => { const r = {}, vu0 = () => document.getElementById("ccres").textContent.replace(/\u00a0/g, " "), /* cases roses : l'écran ne montre pas toutes les lignes, on lit le calcul */
  res = () => { const c = ccDef(CCK); if (!c.eq) return vu0(); const L = ccLignes(c, CCV[CCK]); return [false, true].flatMap(w => L.filter(x => (x[1] === "w") === w)).map(x => x[0].replace(/\|/g, "")).join("").replace(/\u00a0/g, " ") }, ch = (c, v) => { if (c === "qu") return document.querySelector(`#calcb [data-q="${v}"]`).click(); const e = document.querySelector(`#calc [data-c="${c}"]`); e.value = v; e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })) }, set = (k, o) => { ccOpen(k); ccClr(); Object.entries(o).forEach(([c, v]) => ch(c, v)); return res() };
  const T = { p: [[{ I: "100" }, /^55,4 kW69,3 kVA41,6 kvar$/], [{ ty: "Monophasé", I: "10", co: "1" }, /^2,3 kW2,3 kVA0 kvar$/], [{ I: "100", co: "" }, /^69,3 kVA$/], [{ I: "100", co: "1,2" }, /entre 0 et 1/], [{ I: "10", U: "0" }, /à 0/],
      [{ vP: "160" }, /^200 kVA120 kvar288,7 A$/], [{ vS: "200" }, /^160 kW120 kvar288,7 A$/], [{ vQ: "120" }, /^160 kW200 kVA288,7 A$/], [{ vP: "180", vS: "200" }, /^87,2 kvar288,7 Acos φ = 0,9$/], [{ vP: "50", I: "100" }, /^69,3 kVA48 kvarcos φ = 0,72$/], [{ vP: "160", vQ: "120" }, /^200 kVA288,7 Acos φ = 0,8$/], [{ vP: "160", vQ: "120", vS: "250" }, /^219,3 kW360,8 Acos φ = 0,88$/],
      [{ U: "", vP: "55,43", co: "0,8", I: "100" }, /^69,3 kVA41,6 kvar400 V$/], [{ U: "", vS: "2,3", I: "10", ty: "Monophasé" }, /230 V$/], [{ U: "", vP: "160" }, /^200 kVA120 kvar$/], [{ vP: "60", I: "50" }, /^Impossible : les kW .*60 kW pour 34,6 kVA/], [{ vQ: "0" }, /Avec 0 kvar/], [{ vQ: "0", I: "100" }, /^69,3 kW69,3 kVAcos φ = 1$/], [{ U: "", co: "" , vP: "10" }, /encore une case/]],
    ch: [[{ S: "200", I: "288,68" }, /diesel : 100 %.*160 kW sur 160 kW.*alternateur : 100 %/], [{ S: "200", I: "288,68", co: "1" }, /diesel : 125 %.*diesel en surcharge/], [{ S: "200", I: "40" }, /encrasse/]],
    pal: [[{ S: "200" }, /À 100 % : 230,9 ASoit 160 kW75 % : 120 kW, 173,2 A50 % : 80 kW, 115,5 A25 % : 40 kW, 57,7 A$/], [{ S: "200", cb: "0,6" }, /dépasse/]],
    hz: [[{ n: "1500" }, /^50 Hz$/], [{ hz: "60" }, /^1800 tr\/min$/], [{ po: "2", n: "3000" }, /^50 Hz$/], [{ n: "1500", hz: "60" }, /^1800 tr/]],
    cab: [[{ I: "100", lg: "50", se: "70", co: "1" }, /^0,71 %Soit 2,8 V/], [{ ty: "Monophasé", I: "10", lg: "50", se: "2,5", co: "1" }, /^4 %Soit 9,2 V/], [{ I: "100", lg: "50", se: "70", ma: "Aluminium", co: "1" }, /^1,14 %/]],
    sec: [[{ Pn: "200", pu: "kVA", lg: "50" }, /^Par phase : 150 mm²Courant : 288,7 A\. Ce câblage supporte 300 A.*tension : 1,1 % \(4,3 V\)Autre possibilité : 2 × 70 mm² par phase/], [{ Pn: "148", pu: "A", lg: "10" }, /^Par phase : 50 mm²/], [{ Pn: "149", pu: "A", lg: "10" }, /^Par phase : 70 mm²/],
      [{ Pn: "148", pu: "A", lg: "10", ta: "40" }, /^Par phase : 70 mm².*supporte 151 A/], [{ Pn: "100", pu: "A", lg: "10", tr: "4 couches" }, /^Par phase : 150 mm².*supporte 105 A.*Déroule tout/], [{ Pn: "500", pu: "A", lg: "20" }, /^Par phase : 2 × 185 mm².*supporte 545 A/],
      [{ Pn: "30", pu: "A", lg: "300" }, /^Par phase : 25 mm².*tension : 3,6 %.*longueur qui impose/], [{ ty: "Monophasé", Pn: "30", lg: "50" }, /^Par phase : 10 mm².*tension : 3 %/], [{ Pn: "160", pu: "kW", lg: "50", co: "" }, /Remplis le cos φ/], [{ Pn: "160", pu: "kW", lg: "50" }, /^Par phase : 150 mm²/], [{ Pn: "1100", pu: "A", lg: "10" }, /^Par phase : 4 × 300 mm².*supporte 1216 A/], [{ Pn: "468", pu: "A", lg: "10" }, /^Par phase : 300 mm².*supporte 468 A/], [{ Pn: "469", pu: "A", lg: "10" }, /^Par phase : 2 × 150 mm².*supporte 480 A/], [{ Pn: "2000", pu: "A" }, /ne suffisent pas/], [{ Pn: "100" }, /Remplis la longueur/], [{ Pn: "0" }, /à 0/]],
    ohm: [[{ oU: "230", oP: "1000" }, /^4,35 A52,9 Ω$/], [{ oU: "24", oI: "2" }, /^12 Ω48 W$/], [{ oI: "2", oR: "12" }, /^24 V48 W$/], [{ oR: "12", oP: "48" }, /^24 V2 A$/], [{ oI: "2", oP: "48" }, /^24 V12 Ω$/], [{ oU: "24", oR: "12" }, /^2 A48 W$/], [{ oU: "1", oI: "2", oR: "12" }, /^24 V48 W$/]] };
  // les autres sens (la case à trouver est vidée, ou « Je cherche ») : même exemple que le sens normal, on doit retrouver la valeur de départ
  const C = "Courant", U = "Tension", G = "Groupe (kVA)", R = "Charge (%)", inv = {
    ch: [[{ I: "", S: "200", pc: "75" }, /^216,5 ACharge du moteur diesel : 75 %/], [{ U: "", S: "200", I: "216,5", pc: "75" }, /^400 V/], [{ S: "", I: "216,5", pc: "75" }, /^Groupe de 200 kVA/], [{ co: "", S: "200", I: "216,5", pc: "75" }, /^cos φ = 0,8/], [{ co: "", S: "200", I: "100", pc: "100" }, /Impossible/]],
    sec: [[{ qu: "Courant maxi", se: "150" }, /^Par phase : 300 A maxiSoit 207,8 kVA.*Remplis la longueur/], [{ qu: "Courant maxi", se: "70", nc: "2", ta: "40" }, /^Par phase : 242 A/], [{ qu: "Courant maxi", se: "25", lg: "300" }, /longueur qui limite.* 94 A/], [{ qu: "Longueur maxi", se: "25", Pn: "30" }, /^416 m maxi/], [{ qu: "Longueur maxi", se: "25", Pn: "100" }, /supporte 94 A, et il en faut 100/]],
    cab: [[{ se: "", I: "100", lg: "50", dm: "0,72" }, /^\d+(,\d)? mm² au minimumSection du commerce au-dessus : \d+ mm²Chute de tension : 0,72 %/], [{ lg: "", I: "100", se: "70", dm: "2" }, /maxi \(aller\)Chute de tension : 2 %/], [{ I: "", lg: "50", se: "70", dm: "2" }, /^\d+(,\d)? A maxiChute de tension : 2 %/], [{ se: "", I: "5000", lg: "900", dm: "5" }, /même très gros/]],
    pal: [[{ qu: R, S: "200", I: "115,47" }, /^Charge du groupe : 50 %Soit 80 kW sur 160 kW$/], [{ qu: R, S: "200", I: "300" }, /surcharge/]], hz: [[{ po: "À trouver", n: "1500", hz: "50" }, /^4 pôles/], [{ po: "À trouver", n: "1000", hz: "50" }, /^6 pôles/], [{ po: "À trouver", n: "1200", hz: "50" }, /ne donnent pas/]] };
  for (const k in inv) T[k].push(...inv[k]);
  const Q = GEC.filter(g => g.f.some(x => x[0] === "qu")); r.toutSens = Q.every(g => g.f.find(x => x[0] === "qu")[2].opt.slice(1).every(o => GEC.some(h => h.r === g.r && T[h.k].some(([z]) => z.qu === o))));
  r.sensVides = Q.flatMap(g => g.f.find(x => x[0] === "qu")[2].opt.filter(o => set(g.k, { qu: o }) !== "Le résultat s’affiche ici.").map(o => g.k + " " + o)).join() === "sec Courant maxi";/* lui a déjà toutes ses cases : section et tension choisies d’office */
  r.boutons = (() => { const vu = k => document.querySelector(`#calcb [data-l="${k}"]`).offsetHeight > 0; set("pal", {}); const a = !vu("I"); ch("qu", R); return a && vu("I") && Q.map(g => g.k).join() === "sec,pal" && Q.every(g => { ccOpen(g.k); return [...document.querySelectorAll("#calcb [data-q]")].every(b => b.scrollWidth <= b.clientWidth && b.offsetHeight >= 44 && b.getBoundingClientRect().right <= innerWidth - 14) }) })();
  /* demandé par Gio le 29/12 : toutes les cases visibles, celle qui manque se calcule en rose */
  const el = k => document.querySelector(`#calcb [data-c="${k}"]`), rose = () => [...document.querySelectorAll("#calcb .ccros input")].map(e => e.dataset.c + "=" + e.value.replace(/\u00a0/g, " ")).join(), gris = () => [...document.querySelectorAll("#calcb .ccpas input")].map(e => e.dataset.c).join();
  r.rose = (() => { const n = []; const t = (nom, x, y) => { if (x !== y) n.push(nom + " : " + x) };
    set("p", {}); t("départ", rose() + "/" + gris(), "/vS,I,vP,vQ"); ch("I", "100"); t("tout en rose", rose() + "/" + gris(), "vS=69,3,vP=55,4,vQ=41,6/"); ch("I", "200"); t("mêmes cases", rose(), "vS=138,6,vP=110,9,vQ=83,1"); ch("U", "230"); t("mêmes cases 2", rose(), "vS=79,7,vP=63,7,vQ=47,8"); ch("vP", "60"); t("kW tapés : cos φ", rose(), "vS=79,7,co=0,75,vQ=52,4"); ch("vP", "70"); t("elle reste", rose().slice(8, 15), "co=0,88");
    ch("co", "0,8"); t("cos tapé, la plus ancienne repart", rose().slice(8, 15), "I=219,6"); set("p", {}); ch("vP", "60"); ch("vS", "80"); t("kW + kVA", rose(), "I=115,5,co=0,75,vQ=52,9");
    set("p", {}); el("U").parentNode.querySelector(".ccvi").click(); t("400 effacé", CCV.p.U + "/" + gris(), "/vS,U,I,vP,vQ"); ch("vS", "69,28"); ch("I", "100"); t("case où l’on est : valeur en grisé", el("U").value + "/" + el("U").placeholder, "/400"); el("U").blur(); ccShow(); t("U", rose().slice(0, 5), "U=400"); ch("ty", "Monophasé"); t("mono ne remplit pas", CCV.p.U, "");
    return n.length ? n : true })();
  r.kvaEnHaut = (() => { set("p", {}); const C = [...document.querySelectorAll("#calcb .ccg2 .ccn")], w = C.map(x => x.offsetWidth); return C.map(x => x.dataset.l).join() === "vS,U,I,co,vP,vQ" && w[0] === w[5] && w[0] > 2 * w[1] && C[0].offsetHeight > C[1].offsetHeight })();
  r.formules = (() => { set("p", {}); const t = () => [...document.querySelectorAll("#ccfo span")].map(x => x.textContent), a = t(), f = document.getElementById("ccfo"), cache = f.offsetHeight === 0; document.getElementById("ccfb").click(); const ouvre = f.offsetHeight > 0 && f.getBoundingClientRect().bottom <= el("U").getBoundingClientRect().top; document.querySelector('[data-ty="Monophasé"]').click(); const b = t(); return cache && ouvre && f.offsetHeight > 0 && document.querySelector("#calcb h2").textContent === "Puissance" && a[0] === "kVA = √3 × V × A ÷ 1000" && a[1] === "A = kVA × 1000 ÷ (√3 × V)" && b[0] === "kVA = V × A ÷ 1000" && b[1] === "A = kVA × 1000 ÷ V" && b.includes("kvar = √(kVA² − kW²)") && CCV.p.U === "230" && document.querySelector('[data-ty="Monophasé"]').getAttribute("aria-pressed") === "true" })();
  r.aRemplir = (() => { const n = [], B = () => [...document.querySelectorAll("#calcb .cclum input")].map(e => e.dataset.c).join(), t = (o, x, m) => { set("p", o); if (B() !== x || !m.test(vu0())) n.push(JSON.stringify(o) + " " + B() + " " + vu0()) }, une = /^Remplis une des cases roses\.$/;
    t({}, "vS,I,vP,vQ", une); t({ I: "100" }, "", /^$/); t({ I: "100", co: "" }, "co,vP,vQ", une); t({ U: "", vP: "60" }, "U,I", une); t({ U: "", co: "", I: "100" }, "vS,U", une); t({ U: "", co: "" }, "", /encore une case/); t({ vP: "60", I: "50" }, "", /^Impossible/); const bas = /^cos φ très bas : vérifie tes mesures\.$/; t({ I: "100", vP: "18" }, "", bas); if (el("co").value !== "0,26" || document.querySelector("#ccres .ccw")) n.push("cos bas"); t({ I: "100", vP: "35" }, "", /^$/); t({ co: "0,3", I: "100" }, "", /^$/); t({ U: "", vP: "18", vS: "69,3" }, "U,I", /^cos φ très bas.*Remplis une des cases roses\.$/); set("p", { I: "100" }); const co = k => getComputedStyle(el(k)).color.match(/\d+/g).map(Number), vert = co("vP"); if (!(vert[1] > vert[0] && vert[1] > vert[2])) n.push("vert " + vert); ccOpen("ch"); if (document.querySelector(".cclum") || document.querySelector(".ccduo")) n.push("autre calcul"); return n.length ? n : true })();
  r.sansGros = (() => { const n = [], t = (k, o, m) => { set(k, o); const x = vu0(); if (!m.test(x)) n.push(k + " " + x) };
    t("p", { I: "100" }, /^$/); t("p", { I: "100", co: "1,2" }, /^Le cos φ est toujours/); t("ohm", { oU: "24", oR: "12" }, /^$/); t("hz", { po: "À trouver", n: "1500", hz: "50" }, /^4 pôles/); t("sec", { Pn: "148", pu: "A", lg: "10" }, /^Par phase : 50 mm²/);
    set("p", {}); const y = q => document.querySelector("#calcb " + q).getBoundingClientRect().top; if (!(y("#ccres") > y('[data-l="co"]')) || document.querySelector("#ccres .ccg")) n.push("place"); set("sec", {}); if (!(y("#ccres") < y('[data-l="Pn"]'))) n.push("place sec"); return n.length ? n : true })();
  /* aller-retour : chaque case de chaque groupe, vidée, retrouve sa valeur à partir des autres */
  r.allerRetour = (() => { const n = [], D = { p: { U: "400", I: "100", co: "0,8" }, ch: { S: "200", U: "400", I: "200", co: "0,9" }, cab: { I: "100", lg: "50", se: "70" }, ohm: { oU: "24", oR: "12" }, hz: { n: "1500" } };
    const X = GEC.filter(g => g.eq); if (X.map(g => g.k).sort().join() !== Object.keys(D).sort().join()) n.push("liste");
    for (const g of X) { set(g.k, D[g.k]); const V = CCV[g.k], v = {}; ccLies(g, V).forEach(k => v[k] = el(k).value.replace(/[\s\u00a0\u202f]/g, "")); if (Object.values(v).some(x => !x)) { n.push(g.k + " vide " + JSON.stringify(v)); continue }
      for (const E of ccEq(g, V)) for (const k of E) { ccOpen(g.k); ccClr(); Object.entries(D[g.k]).forEach(([q, x]) => { if (!(q in v)) ch(q, x) }); Object.keys(v).forEach(q => { if (CCV[g.k][q] !== "") ch(q, "") }); E.filter(q => q !== k).forEach(q => ch(q, v[q])); const a = nb(el(k).value), b = nb(v[k]); if (!el(k).parentNode.classList.contains("ccros") || !(Math.abs(a - b) <= Math.abs(b) * .03)) n.push(g.k + "." + k + " " + el(k).value + " ≠ " + v[k] + " " + res()) } } return n.length ? n : true })();
  const faux = []; for (const k in T) T[k].forEach(([o, m], i) => { const t = set(k, o); if (!m.test(t)) faux.push(k + i + " " + t) }); r.calculs = faux.length ? faux : true;
  r.tousTestes = GEC.every(g => T[g.k] && g.d && g.do) && GEC.length === Object.keys(T).length; r.vides = GEC.every(g => (g.eq ? /^Remplis ce que tu connais/ : /^Le résultat s’affiche ici\.$/).test(set(g.k, {})));
  set("p", {}); r.tri = CCV.p.ty === "Triphasé" && CCV.p.U === "400"; ch("ty", "Monophasé"); r.mono = CCV.p.U === "230"; ch("U", "240"); ch("ty", "Triphasé"); r.tapee = CCV.p.U === "240"; r.sansProc = !document.getElementById("ccproc") && !document.getElementById("ccvoir");
  r.unite = (() => { const L = k => document.querySelector(`#calcb [data-l="${k}"]`), nom = () => L("Pn").querySelector("span>span").textContent; const a = set("sec", { Pn: "200", lg: "10" }), okA = CCV.sec.pu === "A" && nom() === "Courant" && L("co").style.display === "none" && !L("pu") && L("Pn").querySelector("select").value === "A"; ch("pu", "kW"); const okW = nom() === "Puissance" && L("co").style.display === "" && res() !== a && /Courant : 360,8 A/.test(res()); ch("pu", "kVA"); return okA && okW && L("co").style.display === "none" && /Courant : 288,7 A/.test(res()) })();
  const K = CALC.concat(GEC).map(c => c.k); r.cles = new Set(K).size === K.length; closeOv("calc"); goUp("t");
  const H = () => [...document.querySelectorAll("#list .card h2")].map(x => x.textContent), t = () => document.getElementById("htitle").textContent, back = () => document.getElementById("hback").click();
  document.querySelector('#flds [data-key="k"]').click(); const N = () => [...document.querySelectorAll("#list .ccrows button")], X = () => [...document.querySelectorAll("#list .cci button")], T1 = () => document.querySelector("#calcb h2").textContent; r.icone = t() === "Calculs" && document.getElementById("svb").style.display === "" && X().map(x => x.firstChild.data).join() === GEC.map(c => c.do).join() && X()[0].firstChild.data === "Puissance" && X()[1].textContent === "Dimensionnement du câble" && X()[2].textContent === "Chute de tension" && !document.getElementById("cctodo") && !document.querySelector("#list .fold") && !N().length;
  r.unToucher = GEC.every((c, i) => { X()[i].click(); const o = document.getElementById("calc").classList.contains("on") && T1() === c.n; document.querySelector("#calcb .hback").click(); return o && !document.getElementById("calc").classList.contains("on") });
  r.taille = X().every(x => { const b = x.getBoundingClientRect(); return b.height >= 60 && b.height <= 110 && b.width >= 140 && b.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1 });
  const q = document.getElementById("q"), f = v => { q.value = v; q.dispatchEvent(new Event("input", { bubbles: true })); return (N().map(x => x.textContent).join()) }; r.cherche = q.style.display === "" && ["kvar", "cos phi", "courant", "ampère"].every(x => f(x).split(",").includes("Puissance")) && ["gasoil", "statisme", "batterie", "couplage", "court-circuit", "déséquilibre"].every(x => f(x) === "") && f("PT100") === "" && /Aucun calcul/.test(document.getElementById("list").textContent); f("paliers"); N()[0].click(); r.ouvre = document.querySelector("#calcb h2").textContent === GEC.find(c => c.k === "pal").n; closeOv("calc"); back(); r.efface = t() === "Calculs" && q.value === ""; back(); r.accueil = t() === "Classeur"; openTst(); r.separe = t() === "Mesures" && f("gasoil") === "Jauge de niveau (gasoil)"; goUp("t"); GEC.forEach(g => delete CCV[g.k]); return r }).catch(e => ({ erreur: String(e.stack || e), ok: false }));
ok(Object.values(gec).every(v => v === true), "icône « Calculs » (" + JSON.stringify(gec) + ")");
// Une seule feuille d'isolement dans le menu ; une fiche faite avec l'ancienne s'ouvre et se modifie toujours
const isU = await pg3.evaluate(async () => { const r = {}; document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); openOv("tpl"); tplButtons(); document.getElementById("tplcl").click(); r.menu = [...document.querySelectorAll("#tplbtns .nm")].filter(b => /isolement/i.test(b.textContent)).map(b => b.textContent).join() === MODELES.iso2.nom + "," + MODELES.iso3.nom && !document.querySelector("#th-iso"); closeOv("tpl");
  E = exOf("iso"); const id = E.id; edOpen(); await edSave(); closeOv("pv"); const f = S.fiches.find(x => x.id === id); r.gardee = !!f && f.iso === true; E = JSON.parse(JSON.stringify(f)); edOpen(); const e = document.querySelector('#edbody [data-k="val"][data-r="0"]'); e.value = "0,5"; ein(e); r.calcul = E.sections.find(s => s.form === "iso").rows[0].res === "Non conforme" && !document.getElementById("isoassist"); closeOv("ed"); E = null; S.cur = null; return r }).catch(e => ({ erreur: String(e), ok: false }));
ok(Object.values(isU).every(v => v === true), "feuille d’isolement et sa copie « 2 » au menu, anciennes fiches gardées (" + JSON.stringify(isU) + ")");
// Relecture du 27/12 : retour depuis « À écrire », avertissement avant de supprimer un 1er contrôle
const r27 = await pg3.evaluate(async () => { const r = {}, off = () => document.querySelectorAll(".ov").forEach(o => o.classList.remove("on")), q = s => document.querySelector(s);
  off(); const k = ccTodo()[0].k; openTst("w"); await ccWrite(k); edBack(); r.ecrire = !q(".ov.on") && q("#htitle").textContent === "À écrire"; await load();
  await useModel("procedure"); edBack(); r.modele = q("#tpl").classList.contains("on"); off();
  const f = exOf("iso2"); await DB.put("fiches", f); await load(); isoC2(f.id); const id2 = E.id; await edSave(); off();
  const b = q("#fmdel"), arme = async id => { FM = { id }; fmArm = false; await fmDel(b); fmArm = false; return b.textContent };
  r.averti = /rapport du 2e contrôle/.test(await arme(f.id)); r.normal = (await arme(id2)) === "Toucher encore pour confirmer"; r.garde = S.fiches.some(x => x.id === f.id);
  FM = null; for (const i of [f.id, id2]) await DB.del("fiches", i); S.cur = null; await load(); renderHome(); return r });
ok(Object.values(r27).every(Boolean), "retour à « À écrire », avertissement avant de supprimer une feuille du rapport (" + JSON.stringify(r27) + ")");

// Groupes déjà enregistrés chez le client : proposés dans chaque fiche client, jamais remplis tout seuls (Gio 31/12)
const gpt = await pg3.evaluate(async () => { const r = {}, off = () => document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")), D = k => isoD(E, k), bs = () => [...document.querySelectorAll("#gpl button")], ids = [];
  const mk = async (k, form, data, t) => { const f = modelOf(k); f.titre = "GP " + t; f.createdAt = f.updatedAt = t; Object.assign(f.sections.find(s => s.form === form).data, { client: "Client Groupes" }, data); ids.push(f.id); await DB.put("fiches", f); return f };
  await mk("essai", "ident", { site: "Site A", adresse: "1 rue A", repere: "GE1", type: "PI450", pkva: "450", pnom: "360", groupe: "SN-1", hd: "120" }, 1);
  await mk("iso2", "isoident", { site: "Site A", adresse: "1 rue A", repere: "GE 1", geserie: "SN-1", hm: "130", constr: "stam", type: "HCI 544", serie: "ALT-1", volt: "400" }, 2);
  await mk("essai", "ident", { site: "Site B", adresse: "2 rue B", repere: "GE 1", type: "PI800", groupe: "SN-2" }, 3);
  await mk("presence", "pres", { fge: "PI450" }, 4); await mk("pv", "pv", { repere: "GE 3" }, 5);
  await load(); off(); S.client = "client groupes"; await useModel("iso2"); const I = D("isoident");
  r.adresse = I.client === "Client Groupes" && I.site === "Site B" && I.adresse === "2 rue B"; r.rienSeul = !I.repere && !I.geserie && !I.type && !I.serie;
  r.trois = bs().length === 3 && bs().filter(b => b.textContent.includes("SN-1")).length === 1;
  const go = x => bs().find(b => b.textContent.includes(x)).click(), v = () => [I.repere, I.gemod, I.geserie, I.gkva, I.constr, I.type, I.serie, I.volt, I.site, I.adresse].map(x => x || "").join("|");
  go("SN-1"); r.ge1 = v() === "GE 1|PI450|SN-1|450|stam|HCI 544|ALT-1|400|Site A|1 rue A" && !I.hm; r.ecran = document.querySelector('#edbody [data-k="constr"]').value === "stam" && bs().filter(b => b.textContent.startsWith("✓")).length === 1;
  r.seuil = E.sections.find(s => s.form === "iso").rows.some(x => /5/.test(x.seuil)); go("SN-2"); r.sansMelange = v() === "GE 1|PI800|SN-2||||||Site B|2 rue B";
  const i = document.querySelector('#edbody [data-k="serie"]'); i.value = "A-MOI"; i.dispatchEvent(new Event("input", { bubbles: true })); go("GE 3"); r.garde = I.serie === "A-MOI" && I.repere === "GE 3" && !I.geserie;
  off(); await useModel("essai"); go("SN-1"); r.essai = D("ident").groupe === "SN-1" && D("ident").pnom === "360" && !D("ident").hd;
  off(); await useModel("pv"); go("SN-1"); r.pv = D("pv").repere === "GE 1"; off(); await useModel("presence"); go("SN-1"); r.presence = D("pres").fge === "PI450";
  off(); S.client = null; await useModel("iso2"); r.sansClient = !bs().length; const c = document.querySelector('#edbody [data-k="client"]'); c.value = "client groupes"; c.dispatchEvent(new Event("input", { bubbles: true })); r.clientTape = bs().length === 3;
  off(); await useModel("procedure"); r.procedure = !document.getElementById("gpl"); off();
  E = JSON.parse(JSON.stringify(S.fiches.find(f => f.id === ids[1]))); edOpen(); r.dejaRemplie = !bs().length; off();
  await new Promise(z => setTimeout(z, 50)); E = null; edOn = false; for (const x of ids) await DB.del("fiches", x); await DB.del("meta", "draft"); await load(); renderHome(); return r });
ok(Object.values(gpt).every(Boolean), "groupes déjà enregistrés chez le client, proposés sans rien remplir seuls (" + JSON.stringify(gpt) + ")");

// ---------- 3. Ouverture sans Internet (sw.js) ----------
console.log("3. Ouverture sans Internet");
{
  const sw = readFileSync(path.join(here, "..", "classeur", "sw.js"), "utf8");
  const [rs] = await eslint.lintText(sw, { filePath: "sw.js" });
  const es = rs.messages.filter(m => m.severity === 2 && !/'(self|caches)' is not defined/.test(m.message));
  ok(es.length === 0, "aucune erreur de code dans sw.js" + es.map(m => ` | ligne ${m.line} : ${m.message}`).join(""));
  // petit serveur : version du site, panne de réseau, réseau très lent, fichier manquant, page d'un Wi-Fi à la place du site
  const N = { v: "A", mode: "ok" }, mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
  const srv = http.createServer((q, r) => {
    const u = q.url.split("?")[0], f = u.replace("/classeur/", "") || "index.html";
    if (N.mode === "coupé") return q.socket.destroy();
    if (N.mode === "lent") return;
    if (N.mode === "wifi") { r.writeHead(200, { "content-type": "text/html" }); return r.end("<h1>Connexion au Wi-Fi</h1>") }
    if (N.mode === "incomplet" && f === "js/photos.js") { r.writeHead(500); return r.end() }
    if (N.mode === "moitié" && f === "js/photos.js") return q.socket.destroy();
    let b; try { b = readFileSync(path.join(here, "..", "classeur", f)) } catch { r.writeHead(404); return r.end() }
    if (f === "index.html") b = String(b).replace(/\?v=\w+/g, "?v=" + N.v).replace("<title>", `<meta name="ver" content="${N.v}"><title>`);
    r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream", "cache-control": "max-age=0" }); r.end(b) });
  await new Promise(k => srv.listen(0, k));
  const url = `http://localhost:${srv.address().port}/classeur/`, cx = await browser.newContext({ viewport: { width: 400, height: 800 } });
  const err = [];
  // ouvre le site dans un nouvel onglet : version affichée, nombre de fiches, module PDF
  const visite = async (f, adr = url) => { const p = await cx.newPage(); p.on("pageerror", e => err.push(String(e)));
    try { await p.goto(adr, { timeout: 15000 }); await p.waitForFunction(() => typeof S !== "undefined" && db && document.querySelector("#list .fold"), null, { timeout: 8000 });
      const r = await p.evaluate(() => ({ v: document.querySelector("meta[name=ver]").content, n: S.fiches.length, pdf: !!window.jspdf })); if (f) r.f = await f(p); return r }
    catch (e) { return { ko: String(e).slice(0, 120) } } finally { await p.close() } };
  // la copie gardée sur l'appareil est-elle à cette version ?
  const copie = v => async p => p.waitForFunction(async v => { const r = await caches.match(location.href); return !!r && (await r.text()).includes(`content="${v}"`) }, v, { timeout: 8000 }).then(() => true, () => false);
  const d = await visite(async p => { await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(300);
    return p.evaluate(async () => { const c = document.createElement("canvas"); c.width = 800; c.height = 600; const g = c.getContext("2d"); g.fillStyle = "#c33"; g.fillRect(0, 0, 800, 600);
      const id = uid(); await DB.put("fichiers", { id, name: "p.jpg", type: "image/jpeg", blob: await new Promise(k => c.toBlob(k, "image/jpeg")) });
      const f = modelOf("procedure"); f.id = uid(); f.titre = "Essai"; f.createdAt = f.updatedAt = 1; f.sections[0].items = [{ t: "Couper", files: [{ fid: id, rid: id, shapes: [] }] }]; await DB.put("fiches", f);
      return document.getElementById("hl").textContent }) });
  ok(/^✓/.test(d.f || ""), "copie du site gardée à la première ouverture (" + JSON.stringify(d) + ")");
  N.mode = "coupé"; const hs = [];
  for (let i = 0; i < 3; i++) hs.push(await visite());
  // bouton « Code » sans réseau : tous les fichiers du site, à l'identique, sans aucune fiche ; refusé par « Importer »
  const dansSite = (d => { const L = []; (function lire(x) { for (const e of readdirSync(path.join(d, x), { withFileTypes: true })) { if (e.name.startsWith(".")) continue; const n = x + e.name; if (e.isDirectory()) lire(n + "/"); else L.push(n) } })(""); return L })(path.join(here, "..", "classeur"));
  const cd = await visite(async p => p.evaluate(async noms => { const r = {}, d0 = dl; let nom, Z, tap = null; r.version = CODEV === "A"; window.dl = async (n, b) => { nom = n; Z = b; return tap };
    openMenu(); const B = document.getElementById("codeb"); await codeSave(); r.pret = B.textContent === "Enregistrer le code" && !B.disabled; tap = true; await codeSave(); r.fin = B.textContent === "Code";/* rappel orange : éteint après l’enregistrement, revient avec une nouvelle version, après les fiches */ const G = document.getElementById("svb"), vu = () => G.textContent + G.className + "/" + B.className; await codeLoad(); await setDirty(false); r.vert = vu() === "À jour/"; CODEOK = ["avant"]; saveMark(); r.orange = vu() === "Codecod/cod" && getComputedStyle(G).backgroundColor === "rgb(217, 108, 0)" && getComputedStyle(B).backgroundColor === "rgb(217, 108, 0)"; S.dirty = true; saveMark(); r.fiches = vu() === "Sauvegarderdue/cod";
    const C = document.getElementById("svc"), W = document.getElementById("htitle"), rc = e => e.getBoundingClientRect(); renderHome(); r.coteACote = C.textContent === "Code" && Math.abs(rc(C).top - rc(G).top) < 2 && rc(C).left > rc(G).right && rc(C).right <= innerWidth && W.scrollWidth <= W.clientWidth;
    { let n = 0; const e0 = window.exportAll, c0 = window.codeSave; window.exportAll = () => { n += 1 }; window.codeSave = () => { n += 10 }; C.click(); r.codeSeul = n === 10; menuClose(); G.click(); r.fichesSeules = n === 11; menuClose(); window.exportAll = e0; window.codeSave = c0 }
    S.dirty = false; saveMark(); r.cache = C.offsetWidth === 0; window.dl = async () => false; svbGo(); await new Promise(k => setTimeout(k, 600)); r.annule = vu() === "Codecod/cod"; window.dl = async () => true; svbGo(); await new Promise(k => setTimeout(k, 600)); r.touche = vu() === "À jour/" && !document.getElementById("menu").classList.contains("on"); window.dl = d0; menuClose();
    r.nom = /^code-du-site-\d{4}-\d\d-\d\d\.zip$/.test(nom); const z = await unzip(Z), L = Object.keys(z);
    r.liste = JSON.stringify(L.slice().sort()) === JSON.stringify(noms.map(n => "classeur/" + n).concat("LISEZ-MOI.txt").sort()) || L.join();
    const T = {}; for (const n of L) { const d = await z[n](); T[n] = d.length + ":" + crc(d) } r.T = T;
    await importFile({ target: { files: [Z], value: "" } }); r.import = /code du site/.test(document.getElementById("toast").textContent) && S.fiches.length === 1; return r }, dansSite));
  { const T = (cd.f || {}).T || {}, crcN = await import("node:zlib"); if (cd.f) { delete cd.f.T; cd.f.pareil = dansSite.filter(n => n !== "index.html").every(n => { const b = readFileSync(path.join(here, "..", "classeur", n)); return T["classeur/" + n] === b.length + ":" + crcN.crc32(b) }) } }
  ok(cd.f && Object.values(cd.f).every(x => x === true), "« Code » : tout le site dans un ZIP, même sans réseau, sans les fiches (" + JSON.stringify(cd) + ")");
  hs.push(await visite(async p => { await p.reload(); await p.waitForTimeout(800); return p.evaluate(() => S.fiches.length) }), await visite(null, url + "index.html"));
  ok(hs.every(x => x.v === "A" && x.n === 1 && x.pdf), "sans réseau : s'ouvre à chaque fois, même en actualisant (" + JSON.stringify(hs) + ")");
  const u = await visite(async p => { await p.evaluate(() => openFiche(S.fiches[0].id)); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const c = document.querySelector("#pvpages canvas"); if (!c) return { page: false }; const x = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < x.length; i += 400) if (x[i] > 180 && x[i + 1] < 80 && x[i + 2] < 80) k++; pdfClose(); return { page: true, photo: k > 50 } });
    r.calc = await p.evaluate(() => { openTst(); ccOpen("ma"); for (const [k, v] of [["hi", "10"], ["m", "12"]]) { const e = document.querySelector(`#calcb [data-c="${k}"]`); e.value = v; ccIn(e) } const t = document.getElementById("ccres").textContent; closeOv("calc"); return /^5.bar$/.test(t) });
    r.save = await p.evaluate(async () => { const f = modelOf("procedure"); f.id = uid(); f.titre = "Sans réseau"; f.createdAt = f.updatedAt = 2; E = f; edOpen(); await edSave(); await load(); return S.fiches.length === 2 }); return r });
  ok(u.f && Object.values(u.f).every(Boolean), "sans réseau : PDF, photo, calcul et nouvelle fiche (" + JSON.stringify(u) + ")");
  // bouton « Mise à jour appli » : visible seulement si une nouvelle version est prête, et seulement à l'accueil
  const bouton = p => p.waitForSelector("#maj button", { state: "visible", timeout: 4000 }).then(() => true, () => false), majVu = p => p.isVisible("#maj button");
  const ver = p => p.evaluate(() => document.querySelector("meta[name=ver]").content);
  N.mode = "ok"; const m0 = await visite(async p => { await p.waitForTimeout(1500); return majVu(p) });
  N.v = "B"; const m1 = await visite(async p => await copie("B")(p) && await bouton(p)); N.mode = "coupé"; const m2 = await visite(majVu);
  ok(m0.f === false && m1.v === "A" && m1.f === true && m2.v === "B" && m2.f === false && m2.n === 2, "« Mise à jour appli » seulement quand une nouvelle version est prête, sinon affichée à l'ouverture suivante (" + JSON.stringify([m0, m1, m2]) + ")");
  // classeur resté ouvert : la nouvelle version est vue au retour ; toucher le bouton recharge, même réseau coupé, sans perdre une fiche en cours
  N.mode = "ok"; const m8 = await visite(async p => { const r = {}, retour = () => p.evaluate(() => { const n = Date.now; Date.now = () => n() + 61000;/* plus d’une minute après */ document.dispatchEvent(new Event("visibilitychange")) });
    await p.waitForTimeout(800); await retour(); await p.waitForTimeout(1000); r.pareil = !await majVu(p);
    N.v = "B2"; await retour(); r.retour = await bouton(p) && await ver(p) === "B";
    await p.evaluate(() => openSheet(S.fiches[0].id)); r.fiche = !await majVu(p); await p.evaluate(() => { document.getElementById("sheet").style.display = "none"; document.getElementById("home").style.display = ""; renderHome() }); r.accueil = await majVu(p);
    await p.evaluate(async () => { E = modelOf("procedure"); E.id = uid(); E.titre = "Pas finie"; edOpen(); E.titre = "Pas finie, suite"; await saveDraft(); closeOv("ed") });
    N.mode = "coupé"; await Promise.all([p.waitForEvent("load"), p.click("#maj button")]); await p.waitForFunction(() => typeof E !== "undefined" && E && document.getElementById("ed").classList.contains("on"), null, { timeout: 5000 }).catch(() => {});
    r.recharge = await ver(p) === "B2" && !await majVu(p); r.brouillon = await p.evaluate(() => !!E && E.titre === "Pas finie, suite" && S.fiches.length === 2); await p.evaluate(() => dropDraft()); return r });
  ok(m8.f && Object.values(m8.f).every(Boolean), "« Mise à jour appli » : vu au retour sur le classeur, recharge la nouvelle version, fiches et brouillon gardés (" + JSON.stringify(m8) + ")");
  const m3 = []; N.v = "C"; for (const k of ["incomplet", "moitié"]) { N.mode = k; await visite(p => p.waitForTimeout(1500)); N.mode = "coupé"; m3.push(await visite()) }
  ok(m3.every(x => x.v === "B2" && x.pdf), "version reçue à moitié ou coupure pendant la mise à jour : la copie complète d'avant reste (" + JSON.stringify(m3) + ")");
  N.mode = "wifi"; const m4 = await visite(); N.mode = "lent"; const t0 = Date.now(), m5 = await visite(), dt = Date.now() - t0;
  ok(m4.v === "B2" && m5.v === "B2" && dt < 2500, "page d'un Wi-Fi ou réseau très lent : la copie s'ouvre tout de suite (" + JSON.stringify([m4, m5, dt]) + ")");
  N.mode = "ok"; const m6 = await visite(copie("C")), m7 = await visite(); ok(m6.f && m7.v === "C" && m7.n === 2, "puis la nouvelle version arrive, fiches intactes (" + JSON.stringify([m6, m7]) + ")");
  // signature du client : « Terminer » ouvre le PDF, il touche son cadre et signe (vrai PDF) ; fiche enregistrée signée
  const sl = await visite(async p => { const r = {}, z = "#pvpages .sgz", pret = () => p.waitForFunction(() => PV && PV.ok, null, { timeout: 8000 }), sg = () => p.evaluate(() => S.fiches.find(f => f.id === window.idS).sections.find(s => s.form === "sign").data);
    await p.evaluate(() => { E = exOf("essai"); E.id = window.idS = uid(); edOpen() });
    r.saisie = await p.evaluate(() => document.getElementById("edok").textContent === "Terminer" && !/Lire puis signer|Signer \(client/.test(document.getElementById("edbody").textContent) && /signe sur le PDF/.test(document.getElementById("edbody").textContent));
    await p.click("#edok"); await pret(); r.cadre = await p.textContent(z) === "Signer ici" && !(await sg()).sigC;
    r.grand = await p.evaluate(() => [...document.querySelectorAll("#pvpages canvas")].every(c => c.getBoundingClientRect().width === document.getElementById("pv").clientWidth));
    await p.click(z); r.ouvre = await p.isVisible("#sig") && await p.isVisible("#sgnom");
    await p.click("#sig button:text-is('Annuler')"); r.annule = !await p.isVisible("#sig") && await p.isVisible(z) && !(await sg()).sigC;
    await p.click(z); await p.fill("#sgnom", ""); await p.evaluate(() => sigClose(true)); r.sansNom = await p.isVisible("#sig");
    await p.fill("#sgnom", "Exemple"); const b = await p.locator("#sc").boundingBox(); await p.mouse.move(b.x + 40, b.y + 40); await p.mouse.down(); await p.mouse.move(b.x + 150, b.y + 70, { steps: 4 }); await p.mouse.up();
    await p.click("#sig button:text-is('Valider')"); await p.waitForFunction(() => !document.querySelector("#pvpages .sgz") && PV && PV.ok, null, { timeout: 8000 });
    const d = await sg(); r.signe = /^data:image\/png/.test(d.sigC || "") && d.cnom === "Exemple" && await p.isVisible("#pv") && await p.evaluate(async () => !!(await DB.get("fiches", window.idS)).sections.find(s => s.form === "sign").data.sigC && S.dirty);
    await p.click("#pvEd"); r.effacer = await p.evaluate(() => { sigDel(E.sections.findIndex(s => s.form === "sign"), "sigC"); return true }); await p.click("#edok"); await p.waitForSelector(z, { timeout: 8000 }); await pret(); await p.click("#pvBack");
    r.sansClient = await p.evaluate(async () => { E = exOf("iso2"); E.id = uid(); isoD(E, "sign").cliOn = ""; edOpen(); await edSave(); const x = !document.querySelector("#pvpages .sgz"); pdfClose(); return x });
    r.normale = await p.evaluate(async () => { E = modelOf("procedure"); edOpen(); const t = document.getElementById("edok").textContent; await dropDraft(); closeOv("ed"); return t === "Enregistrer" }); return r });
  ok(sl.f && Object.values(sl.f).every(Boolean), "« Terminer » ouvre le PDF en grand, le client touche son cadre et signe (" + JSON.stringify(sl) + ")");
  ok(!err.length, "aucune erreur sans réseau" + (err.length ? " : " + err.join(" | ") : ""));
  await cx.close(); srv.closeAllConnections(); srv.close();
}

// Page « Calculs » seule, pour un collègue (calculs/) : mêmes résultats que le classeur, aucune donnée lue, aucun lien vers le classeur, sans réseau
{
  const dir = path.join(here, "..", "calculs"), hc = readFileSync(path.join(dir, "index.html"), "utf8"), vs = new Set([...(html + hc).matchAll(/\?v=(\w+)/g)].map(m => m[1]));
  ok(vs.size === 1, "même numéro ?v= dans le classeur et dans la page « Calculs » (" + [...vs].join(", ") + ")");
  const es = []; for (const f of ["sw.js", "page.js"]) { const [x] = await eslint.lintText(readFileSync(path.join(dir, f), "utf8"), { filePath: f }); es.push(...x.messages.filter(m => m.severity === 2 && !/'(self|caches|\$|ccIcos)' is not defined/.test(m.message)).map(m => f + " : " + m.message)) }
  ok(!es.length, "aucune erreur de code dans calculs/" + es.map(x => " | " + x).join(""));
  const N = { v: "A", coupe: false }, mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" }, manque = [], err = [];
  const srv = http.createServer((q, r) => { if (N.coupe) return q.socket.destroy(); let f = q.url.split("?")[0].slice(1), b; if (f.endsWith("/")) f += "index.html";
    try { b = readFileSync(path.join(here, "..", f)) } catch { manque.push(f); r.writeHead(404); return r.end() }
    if (f.endsWith(".html")) b = String(b).replace(/\?v=\w+/g, "?v=" + N.v); r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); r.end(b) });
  await new Promise(k => srv.listen(0, k));
  const base = `http://localhost:${srv.address().port}/`, cx = await browser.newContext({ viewport: { width: 390, height: 760 } });
  const visite = async f => { const p = await cx.newPage(); p.on("pageerror", e => err.push(String(e))); try { await p.goto(base + "calculs/", { timeout: 8000 }); return await f(p) } catch (e) { return String(e).slice(0, 160) } finally { await p.close() } };
  /* chaque calcul, rempli avec ses exemples : tout ce qui s'affiche */
  const tout = () => GEC.map(c => { ccOpen(c.k); ccClr(); for (const [k, , o = {}] of c.f) { const e = document.querySelector(`#calcb [data-c="${k}"]`); if (e && !o.opt && (o.ex || k === "vS")) { e.value = o.ex || "100"; ccIn(e) } } const t = c.n + [...document.querySelectorAll("#calcb input")].map(e => e.value).join("/") + document.getElementById("ccres").textContent; ccClr(); closeOv("calc"); return t }).join("\n");
  const c0 = await browser.newContext(), p0 = await c0.newPage(); await p0.goto(base + "classeur/"); await p0.waitForFunction(() => typeof db !== "undefined" && db); const attendu = await p0.evaluate(tout); await c0.close(); manque.length = 0;
  const a = await visite(async p => { const r = {}, B = p.locator("#list .cci button"); r.sept = await B.count() === 7 && await p.evaluate(() => GEC.length === 7);
    await B.first().click(); r.ouvre = await p.isVisible("#calcb .ccg2"); await p.click("#calcb .hback"); r.retour = !await p.isVisible("#calc") && await B.first().isVisible();
    r.pareil = await p.evaluate(tout) === attendu; r.large = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth); r.sansLien = await p.evaluate(() => !document.querySelector("a,form,[onclick*=openTst]") && !/classeur|procédure/i.test(document.body.innerText));
    await p.evaluate(() => navigator.serviceWorker.ready); r.aPart = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map(x => new URL(x.scope).pathname).join() === "/calculs/" && (await caches.keys()).join() === "calculs-site-1" && !(await indexedDB.databases()).length && !localStorage.length); return r });
  ok(Object.values(a).every(x => x === true) && !manque.length, "page « Calculs » seule : 7 calculs, mêmes résultats que le classeur, rien lu ni gardé (" + JSON.stringify(a) + manque.join() + ")");
  const ver = p => p.evaluate(() => document.querySelector("script").src.split("=")[1]);
  N.coupe = true; const h = await visite(async p => { await p.reload(); return p.evaluate(tout) }); ok(h === attendu, "page « Calculs » : s'ouvre et calcule sans réseau" + (h === attendu ? "" : " " + h));
  N.coupe = false; N.v = "B"; const b1 = await visite(async p => { const x = await ver(p); await p.waitForFunction(async () => (await (await caches.match(location.href)).text()).includes("?v=B"), null, { timeout: 6000 }); return x }); N.coupe = true; const b2 = await visite(ver);
  ok(b1 === "A" && b2 === "B", "page « Calculs » : nouvelle version à l'ouverture suivante (" + b1 + ", " + b2 + ")");
  ok(!err.length, "aucune erreur dans la page « Calculs »" + err.map(x => " | " + x).join(""));
  await cx.close(); srv.closeAllConnections(); srv.close();
}

// Appareil vide : seul « Importer » ; un appareil déjà utilisé s'ouvre toujours ; stockage en panne ≠ appareil vide
{
  const nav = async (cx, init) => { const p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e))); await p.route(/^https?:/, r => r.abort()); if (init) await p.addInitScript(init); await p.goto("file://" + page); await p.waitForTimeout(700); return p };
  const vu = p => p.evaluate(() => document.body.innerText.trim().replace(/\s*\n\s*/g, " | ")), vide = "Aucune donnée | Importer", ouvert = t => /À jour|Sauvegarder|Code/.test(t) && t.includes("Procédures") && !t.includes("Aucune donnée");
  const neuf = () => browser.newContext({ viewport: { width: 400, height: 800 } });
  const c1 = await neuf(), a = await nav(c1), r = {};
  r.vide = await vu(a) === vide && await a.title() === "Classeur"; await a.reload(); await a.waitForTimeout(700); r.vide2 = await vu(a) === vide;
  const zips = await a.evaluate(async () => { const f = modelOf("procedure"); f.id = "z1"; f.titre = "Ma fiche"; f.createdAt = f.updatedAt = 1; const e = x => new TextEncoder().encode(x), b = async L => [...new Uint8Array(await zip(L).arrayBuffer())];
    return { autre: await b([{ n: "photo.txt", d: e("rien") }]), ancien: await b([{ n: "Classeur/fiches.json", d: e(JSON.stringify({ fiches: [f] })) }]) } });
  const donne = async (p, buf) => { const [fc] = await Promise.all([p.waitForEvent("filechooser"), p.click("#porteb")]); await fc.setFiles({ name: "x.zip", mimeType: "application/zip", buffer: Buffer.from(buf) }); await p.waitForTimeout(500) };
  await donne(a, zips.autre); r.autreZip = (await vu(a)).startsWith(vide) && await a.isEnabled("#porteb");
  await donne(a, [1, 2, 3]); r.pasUnZip = (await vu(a)).startsWith(vide);
  const a2 = await nav(c1); await donne(a, zips.ancien); r.import = ouvert(await vu(a)) && await a.evaluate(() => S.fiches.length === 1);
  await a2.evaluate(() => tabSync()); r.autreOnglet = ouvert(await vu(a2)); await a2.close();
  await a.reload(); await a.waitForTimeout(700); r.rouvert = ouvert(await vu(a));
  await a.evaluate(async () => { FM = { id: "z1" }; fmArm = true; await fmDel({}) }); await a.reload(); await a.waitForTimeout(700); r.toutSupprime = await a.evaluate(() => S.fiches.length === 0) && ouvert(await vu(a));
  /* appareil d'avant cette version : des fiches seulement, aucune autre trace */
  const c2 = await neuf(), b = await nav(c2); await b.evaluate(async () => { const f = modelOf("procedure"); f.id = "o1"; f.titre = "Ancienne"; await DB.clr("meta"); await DB.put("fiches", f) }); await b.reload(); await b.waitForTimeout(700); r.appareilActuel = ouvert(await vu(b));
  const c = await nav(c2, () => { IDBFactory.prototype.open = () => { throw new Error("panne") } }); r.panne = /pas pu être lues\. \| Réessayer$/.test(await vu(c));
  const d = await nav(c2, () => { IDBObjectStore.prototype.getAllKeys = () => { throw new Error("panne") } }); r.panneLecture = /pas pu être lues\. \| Réessayer$/.test(await vu(d));
  const l = await nav(c2, () => { const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (...x) { const q = {}; setTimeout(() => { const v = o.apply(this, x); v.onsuccess = () => { q.result = v.result; q.onsuccess() } }, 9500); return q } });
  r.attente = !/Aucune|Importer|Sauvegarde|À jour|Nouvelle fiche/.test(await vu(l)); await l.waitForTimeout(8000); r.lent = /plus de temps que prévu\. \| Réessayer$/.test(await vu(l)); await l.waitForTimeout(2500); r.lentFini = ouvert(await vu(l));
  ok(Object.values(r).every(Boolean), "appareil vide : seulement « Importer » ; appareil déjà utilisé toujours ouvert (" + JSON.stringify(r) + ")");
  await c1.close(); await c2.close();
}

// Icône « Cours » : import d'un ZIP (pages fictives), cadre isolé des fiches, notes gardées, nouvelle version, rien dans la sauvegarde des fiches (Gio 01/01)
{
  const cx = await browser.newContext({ viewport: { width: 393, height: 760 } }), p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e)));
  const vas = async () => { await p.goto("file://" + page); await p.waitForTimeout(600); await p.evaluate(() => { porte(""); document.querySelectorAll(".ov").forEach(o => o.classList.remove("on")); renderHome() }) };
  await vas(); const r = {};
  const P1 = v => `<!DOCTYPE html><html><head><title>C01 Essai ${v}</title><link rel="stylesheet" href="../s/a.css"><script defer src="../s/a.js"></script></head><body><a id="l" href="#bas">bas</a><img src="../s/i.svg"><div style="height:3000px"></div><p id="bas">x</p><a id="q" href="quiz.html">quiz</a></body></html>`;
  const A = { "Cours/s/a.css": "body{background:rgb(1,2,3)}", "Cours/s/a.js": 'let v="";try{v=parent.document.title}catch(e){v="isolé"}window.R={v,avant:localStorage.getItem("n"),b:!!document.getElementById("bas")};localStorage.setItem("n","</script>16")', "Cours/s/i.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"/>',
    "Cours/p/quiz.html": '<title>Quiz C01 à C08</title><a id="c" href="https://claude.ai/artifact/abc">C01 Essai</a><a id="z" href="https://claude.ai/artifact/abd">C09 Autre</a><form id="f" onsubmit="event.preventDefault();window.ok=1"><input><button>Valider</button></form>', "Cours/p/cours.html": '<title>Cours essai</title><a href="c01.html">1</a><a href="quiz.html">2</a>', "__MACOSX/Cours/p/._c01.html": "x" };
  const faire = F => p.evaluate(async F => [...new Uint8Array(await zip(Object.entries(F).map(([n, t]) => ({ n, d: new TextEncoder().encode(t) }))).arrayBuffer())], F);
  const donne = async (sel, F) => { await p.setInputFiles(sel, { name: "cours.zip", mimeType: "application/zip", buffer: Buffer.from(await faire(F)) }); await p.waitForTimeout(400) };
  const rows = () => p.evaluate(() => [...document.querySelectorAll("#list .ccrows button")].map(x => x.textContent).join()), dit = () => p.textContent("#toast");
  const cadre = async () => { await p.waitForTimeout(400); return p.frames()[1] };
  await p.click('#flds [data-key="u"]'); r.vide = await p.textContent("#htitle") === "Cours" && await rows() === "" && !await p.isVisible("#fab");
  await donne("#cofile", { "fiches.json": "{}" }); r.fiches = /sauvegarde de tes fiches/.test(await dit()) && await rows() === "";
  await donne("#cofile", { "a.txt": "a" }); r.rien = /Aucune page/.test(await dit());
  await donne("#cofile", { ...A, "Cours/p/c01.html": P1("un") }); r.import = await rows() === "C01 Essai un,Quiz C01 à C08";
  const bas = () => p.evaluate(() => { scrollTo(0, 1e5); const B = ["coimp", "codel"].map(i => document.getElementById(i).getBoundingClientRect()), d = document.querySelector("#list .mut").getBoundingClientRect(); const v = B.every(x => x.bottom <= innerHeight && x.bottom > innerHeight - 40) && d.bottom <= B[0].top; scrollTo(0, 0); return v });
  r.direct = !await p.isVisible("#list .cct") && await bas();
  await p.evaluate(() => { const l = document.querySelector("#list .ccrows"); for (let i = 0; i < 12; i++) l.append(l.firstChild.cloneNode(true)) }); r.longue = await bas(); await p.evaluate(() => renderHome());
  await p.click("#list .ccrows button"); let f = await cadre(); const R = await f.evaluate(() => ({ ...R, f: getComputedStyle(document.body).backgroundColor, i: document.images[0].naturalWidth, s: document.documentElement.dataset.theme }));
  r.page = R.v === "isolé" && R.avant === null && R.b && R.f === "rgb(1, 2, 3)" && R.i === 5 && R.s === "dark" || R;
  await f.click("#l"); await p.waitForTimeout(100); r.ancre = await f.evaluate(() => scrollY > 1000);
  await f.click("#q"); f = await cadre(); r.lien = await f.evaluate(() => document.title) === "Quiz C01 à C08"; await f.click("#f button"); r.valider = await f.evaluate(() => window.ok === 1);
  await f.click("#z"); await p.waitForTimeout(100); r.absent = /pas sur cet appareil/.test(await dit());
  await f.click("#c"); f = await cadre(); r.lienArtefact = await f.evaluate(() => R.avant) === "</script>16";
  await p.click("#cours .hback"); await p.waitForTimeout(400); r.ferme = !await p.isVisible("#cours") && p.frames().length === 1;
  await vas(); r.tuile = /^Cours1 cours et 1 quiz$/.test(await p.textContent('#flds [data-key="u"]')); await p.click('#flds [data-key="u"]');
  await donne("#cofile", { "Cours/s/a.css": "", "Cours/s/a.js": A["Cours/s/a.js"], "Cours/p/c01.html": P1("deux") }); r.nouvelle = await rows() === "C01 Essai deux,Quiz C01 à C08";
  await p.click("#list .ccrows button"); f = await cadre(); r.notes = await f.evaluate(() => R.avant) === "</script>16"; await p.click("#cours .hback");
  r.horsSauvegarde = await p.evaluate(async () => !(await DB.keys("fiches")).length && !JSON.stringify(S.listes).includes("Essai"));
  await donne("#imp", { ...A, "Cours/p/c01.html": P1("x") }); r.mauvaisBouton = /icône « Cours »/.test(await dit());
  r.sommaire = await p.evaluate(() => COL.some(c => c.id === "cours essai" && c.s === 1)); await p.click("#codel"); await p.click("#codel"); await p.waitForTimeout(200); r.retire = await rows() === "" && await p.evaluate(async () => (await coTx("readonly", t => t.objectStore("memo").getAll())).some(m => m.id === "*" && m.v.n));
  /* mémoires d'avant (une par cours) réunies, puis retrouvées dans un ZIP d'une seule page ; « notes-v1 » reste à chaque cours ; rien n'est effacé */
  await p.evaluate(async () => { await coTx("readwrite", t => { const o = t.objectStore("memo"); o.clear(); o.put({ id: "c01", v: { "notes-c01-v1": '[{"id":"a","t":1}]', "c01-v1": "r1", "notes-v1": "un" } }); o.put({ id: "groupes", v: { "notes-c01-v1": '[{"id":"b","t":2}]', "notes-v1": "tout" } }) }) });
  await donne("#cofile", { "x/index.html": '<title>Groupes</title><a id="e" href="#ecran2">x</a><script>window.L={...Object.fromEntries(Array.from({length:localStorage.length},(x,i)=>[localStorage.key(i),localStorage.getItem(localStorage.key(i))]))};localStorage.setItem("c02-v2","r2");addEventListener("hashchange",()=>window.E=location.hash)</script>' });
  r.unePage = await rows() === "Groupes" && await p.evaluate(() => coNb()) === "1 cours"; await p.click("#list .ccrows button"); f = await cadre(); const L = await f.evaluate(() => L);
  r.reunies = L["notes-c01-v1"] === '[{"id":"a","t":1},{"id":"b","t":2}]' && L["c01-v1"] === "r1" && L["notes-v1"] === "tout" || L;
  await f.click("#e"); await p.waitForTimeout(100); r.ecran = await f.evaluate(() => window.E) === "#ecran2";
  r.rienPerdu = await p.evaluate(async () => { const T = await coTx("readonly", t => t.objectStore("memo").getAll()), g = i => T.find(m => m.id === i).v; return g("c01")["notes-v1"] === "un" && g("c01")["c01-v1"] === "r1" && g("*")["c02-v2"] === "r2" && g("*")["c01-v1"] === "r1" });
  ok(Object.values(r).every(x => x === true), "icône « Cours » : ZIP, cadre isolé, liens, notes gardées, nouvelle version (" + JSON.stringify(r) + ")");
  await cx.close();
}

// Page 2 « Variables » : glisser du doigt, import d'un fichier Excel inventé (titres en 1re ligne, plus bas ou absents, cases fusionnées, formats), recherche dans tous les onglets, rien dans les fiches (Gio 01/01)
{
  const cx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }), p = await cx.newPage(); p.on("pageerror", e => pageErrors.push(String(e)));
  const vas = async () => { await p.goto("file://" + page); await p.waitForTimeout(600); await p.evaluate(() => { porte(""); document.querySelectorAll(".ov").forEach(o => o.classList.remove("on")); renderHome() }) };
  await vas(); const r = {}, cdp = await cx.newCDPSession(p), ici = () => p.evaluate(() => pgIci());
  const glisse = async (x, y, dx, dy) => { const ev = (type, t) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: t == null ? [] : [{ x: x + dx * t, y: y + dy * t }] }); await ev("touchStart", 0); for (let i = 1; i <= 8; i++) { await ev("touchMove", i / 8); await p.waitForTimeout(16) } await ev("touchEnd"); await p.waitForTimeout(500) };
  r.pasLu = await p.evaluate(() => VAT === null);/* jamais lu à l'ouverture du classeur : le site reste léger */
  await glisse(200, 500, -40, -200); await glisse(100, 300, 200, 0); r.reste = await ici() === 0;
  await glisse(330, 300, -200, 10); r.page2 = await ici() === 1 && await p.textContent("#htitle") === "Variables" && !await p.isVisible("#q");
  await glisse(100, 400, 200, 10); r.retour = await ici() === 0 && await p.evaluate(() => $("#home").style.transform === "");
  await p.tap("#pgs button:last-child"); await p.waitForTimeout(500); r.points = await ici() === 1;
  const fais = F => p.evaluate(async F => [...new Uint8Array(await zip(Object.entries(F).map(([n, t]) => ({ n, d: new TextEncoder().encode(t) }))).arrayBuffer())], F);
  const donne = async (F, brut) => { await p.setInputFiles("#vafile", { name: "essai.xlsx", mimeType: "application/octet-stream", buffer: Buffer.from(brut || await fais(F)) }); await p.waitForTimeout(400) }, dit = () => p.textContent("#toast");
  const C = (r, t) => `<c r="${r}" t="inlineStr"><is><t>${t}</t></is></c>`, L = (n, ...c) => `<row r="${n}">${c.join("")}</row>`, FE = (x, m = "") => `<worksheet><sheetData>${x}</sheetData>${m}</worksheet>`;
  const X = { "xl/workbook.xml": '<workbook><sheets><sheet name="Entrées" sheetId="1" r:id="a"/><sheet name="Défauts &amp; alarmes" sheetId="2" r:id="b"/><sheet name="Mots" sheetId="3" r:id="c"/></sheets></workbook>',
    "xl/_rels/workbook.xml.rels": '<Relationships><Relationship Id="a" Type="x/worksheet" Target="worksheets/s1.xml"/><Relationship Id="b" Type="x/worksheet" Target="/xl/worksheets/s2.xml"/><Relationship Id="c" Type="x/worksheet" Target="worksheets/s3.xml"/><Relationship Id="d" Type="x/sharedStrings" Target="sharedStrings.xml"/><Relationship Id="e" Type="x/styles" Target="styles.xml"/></Relationships>',
    "xl/sharedStrings.xml": '<sst><si><t>Variable</t></si><si><t>Description</t></si><si><r><t xml:space="preserve">Défaut </t></r><r><t>température &lt;eau&gt;</t></r></si></sst>',
    "xl/styles.xml": '<styleSheet><numFmts><numFmt numFmtId="170" formatCode="0000"/></numFmts><cellStyleXfs><xf numFmtId="9"/></cellStyleXfs><cellXfs><xf numFmtId="0"/><xf numFmtId="170"/><xf numFmtId="2"/></cellXfs></styleSheet>',
    "xl/worksheets/s1.xml": FE(L(1, '<c r="A1" t="s"><v>0</v></c>', '<c r="B1" t="s"><v>1</v></c>') + L(2, C("A2", "M1.2.30"), C("B2", "Pompe")) + L(3, C("A3", "M1.2.3"), '<c r="B3" t="s"><v>2</v></c>') + L(4, '<c r="A4" s="1"/>')),
    "xl/worksheets/s2.xml": FE(L(1, C("A1", "Liste inventée")) + L(3, C("B3", "Groupe"), C("C3", "Adresse"), C("D3", "Texte")) + L(4, C("B4", "Ventilation"), '<c r="C4" s="1"><v>12</v></c>', C("D4", "Temps de marche")) + L(5, '<c r="C5" s="2"><v>1.5</v></c>', C("D5", "Alarme T° huile")), '<mergeCells count="1"><mergeCell ref="B4:B5"/></mergeCells>'),
    "xl/worksheets/s3.xml": FE(L(7, C("A7", "%M1.2.3"), C("B7", "Température palier DE"), C("C7", "défaut"))) };
  await donne({ "a.txt": "a" }); r.autre = /pas un tableau Excel/.test(await dit()); await donne(null, [0xd0, 0xcf, 0x11, 0xe0, 1, 1]); r.ancien = /\.xlsx, sans mot de passe/.test(await dit());
  await donne(X); r.import = /3 onglets/.test(await dit()) && await p.evaluate(() => VAT[0].f.reduce((n, f) => n + f.R.length, 0)) === 8 && await p.isVisible("#q");
  const ch = async q => { await p.fill("#q", q); return p.evaluate(() => [...document.querySelectorAll("#list .var")].map(e => e.querySelector("small")?.textContent)) };
  const E3 = "Entréesligne 3", M7 = "Motsligne 7", D5 = "Défauts & alarmesligne 5";
  r.numero = (await ch("M1.2.3")).join() === [E3, M7, "Entréesligne 2"].join(); r.numero2 = (await ch("m 1.2.3"))[0] === E3;
  r.ligne = await p.evaluate(() => { const e = document.querySelector("#list .var"); return e.textContent.includes("VariableM1.2.3DescriptionDéfaut température <eau>") && e.querySelector("mark").textContent });
  r.ligne = r.ligne === "M1.2.3" || r.ligne === "1.2.3" || r.ligne;
  r.mots = (await ch("temperature defaut")).join() === [E3, M7, D5].join() && (await ch("défauts de température")).length === 3;/* « Alarme T° » compris, « Temps » non */
  r.fusion = (await ch("ventilation 1.5")).join() === D5 && /GroupeVentilationAdresse1,50TexteAlarme/.test(await p.textContent("#list .var")); r.format = (await ch("0012")).length === 1; r.rien = (await ch("zzz")).length === 0;
  await p.evaluate(() => goUp("v")); await vas(); await p.evaluate(() => openVar()); await p.waitForTimeout(300); r.garde = (await ch("M1.2.3")).length === 3;
  await donne({ "a.txt": "a" }); r.intact = /n’ont pas changé/.test(await dit()) && (await ch("M1.2.3")).length === 3;
  r.horsFiches = await p.evaluate(async () => !(await DB.keys("fiches")).length && !JSON.stringify(S.listes).includes("M1.2"));
  /* programme de l'automate (texte inventé) : nom exact compté, description venant du tableau, comparaison de deux programmes ; rien perdu quand le tableau est retiré */
  const prog = async (i, buffer) => { await p.evaluate(i => { VPI = i }, i); await p.setInputFiles("#vpfile", { name: `p${i}.txt`, mimeType: "text/plain", buffer }); await p.waitForTimeout(300) }, txt = () => p.textContent("#list");
  const P1 = ["V 1.0", "IF M1.2.3 AND M1.2.30 THEN", "  M4.0 := M1.2.3 OR %M1.2.3;", "// défaut été M1.2.3.1", "END_IF;", "", "A := 1;"], P2 = ["V 1.1", "  IF M1.2.3 AND M1.2.30 THEN", "  M4.0 := M1.2.3 OR %M1.2.4;", "// défaut été M1.2.3.1", "END_IF;", "NEUF := <b>;"];
  await p.evaluate(() => vaOng("p")); await prog(1, Buffer.from([80, 75, 3, 4, 0])); r.progRefus = /pas du texte lisible/.test(await dit()) && await p.evaluate(() => !VPR[1]);
  await prog(1, Buffer.from(P1.join("\r\n"), "latin1")); await ch("M1.2.3"); r.unProg = /Utilisée 3 fois/.test(await txt()); await ch(""); r.unSeulProg = !/Programme 2/.test(await txt()); await prog(2, Buffer.from("\ufeff" + P2.join("\r\n"), "utf16le")); r.accents = await p.evaluate(() => VPR[1].L[3] === VPR[2].L[3] && VPR[1].L[3].includes("défaut été"));
  await ch("M1.2.3"); const u = await txt(); r.utilisee = u.includes("Utilisée 3 fois, sur 2 lignes") && u.includes("Utilisée 2 fois, sur 2 lignes") && u.includes("Pas comptées : M1.2.30 · M1.2.3.1") && u.includes("Défaut température <eau>") || u;
  await p.tap(".vp summary"); r.autour = await p.isVisible(".vp pre .on"); await ch("M7.7.7"); r.pasUtilisee = /Pas utilisée/.test(await txt()); await ch(""); r.pasDeListe = !/plusieurs fois|M1\.2\.3\d/.test(await txt());
  await p.evaluate(() => vaOng("c")); const dv = await p.evaluate(() => [...document.querySelectorAll("#list .vd")].map(e => e.textContent)); r.nb = await txt(); r.comparer = JSON.stringify(dv) === JSON.stringify(["Modifiée− 1V 1.0+ 1V 1.1", "Modifiée− 3M4.0 := M1.2.3 OR %M1.2.3;+ 3M4.0 := M1.2.3 OR %M1.2.4;", "Enlevée− 7A := 1;", "Ajoutée+ 6NEUF := <b>;"]) || dv;
  await ch("M1.2.4"); r.nbDiff = /4 différences2 modifiées · 1 ajoutée · 1 enlevée/.test(r.nb); r.nb = true; r.compFiltre = /1 différence1 modifiée(?!s)/.test(await txt()) && await p.evaluate(() => document.querySelectorAll("#list .vd").length) === 1; await ch("");
  r.diff = await p.evaluate(() => { let g = 7; const h = n => (g = g * 48271 % 2147483647) % n; for (let t = 0; t < 200; t++) { const A = Array.from({ length: h(25) }, () => "l" + h(t % 2 ? 6 : 50)), B = A.slice(); for (let k = h(6); k--;) B.splice(h(B.length + 1), h(3), "l" + h(50)); const D = vpDiff(A, B), R = new Set(D.flatMap(d => d[0])), P = new Set(D.flatMap(d => d[1])); if (A.filter((x, i) => !R.has(i)).join() !== B.filter((x, i) => !P.has(i)).join()) return false } return vpDiff(["a"], ["a"]).length === 0 });
  await p.evaluate(() => vpInv()); await vas(); await p.evaluate(() => openVar()); await p.waitForTimeout(300); r.inverse = await p.evaluate(() => VPR[1].n === "p2.txt" && VPR[2].n === "p1.txt"); await p.evaluate(() => vaOng("t"));
  await ch(""); 
  /* plusieurs mappings : même nom gardé deux fois, choix d'un seul ou de tous, remplacement et retrait un par un */
  await p.evaluate(() => { VAI = "" }); await donne({ ...X, "xl/worksheets/s1.xml": FE(L(1, C("A1", "M1.2.3"), C("B1", "Autre automate"))) });
  r.deux = await p.evaluate(() => VAT.map(T => T.n).join()) === "essai.xlsx,essai (2).xlsx"; r.tous = (await ch("M1.2.3")).length === 5 && (await txt()).includes("essai (2)");
  await p.selectOption(".vach", { index: 2 }); await p.waitForTimeout(50); r.unSeul = await p.evaluate(() => [...document.querySelectorAll("#list .var")].every(e => e.textContent.startsWith("essai (2)"))) && (await ch("M1.2.3")).length === 2;
  await vas(); await p.evaluate(() => openVar()); await p.waitForTimeout(300); r.choixGarde = (await ch("M1.2.3")).length === 2;
  await p.evaluate(() => { VAI = VAT[0].id }); await donne({ ...X, "xl/worksheets/s1.xml": FE(L(1, C("A1", "M5.5.5"))) }); r.remplace = await p.evaluate(() => { vaSelSet(""); return VAT.length === 2 && vaTrouve("M5.5.5").length === 1 && vaTrouve("M1.2.30").length === 0 });
  r.noms = await p.evaluate(() => { const V = VAT, n = L => { VAT = L.map(n => ({ n })); const r = VAT.map(vaNom).join("|"); VAT = V; return r }; return [n(["map_V1_13_2.xlsx"]), n(["map_V1_13_2.xlsx", "map_V1_13_3.xlsx", "map V2.4 (2).xlsm"]), n(["V3-1.xlsx", "liste 12.xlsx"])].join(" / ") }); r.noms = r.noms === "map_v1.13 / map_v1.13.2|map_v1.13.3|map_v2.4 (2) / v3.1|liste 12" || r.noms;
  await ch(""); const del = i => p.evaluate(async i => { const id = VAT[i].id; await vaDel(id); await vaDel(id) }, i); await del(0); r.resteUn = await p.evaluate(() => VAT.length === 1 && vaTrouve("autre automate").length === 1); await del(0);
  r.retire = await p.evaluate(async () => VAT.length === 0 && (await vaTx("readonly", o => o.getAll())).map(x => x.id).join() === "p1,p2");
  ok(Object.values(r).every(x => x === true), "page « Variables » : glisser, tableau Excel, recherche dans tous les onglets (" + JSON.stringify(r) + ")");
  await cx.close();
}

ok(pageErrors.length === 0, "aucune erreur dans la page" + (pageErrors.length ? " : " + pageErrors.join(" | ") : ""));
await browser.close();
console.log(fails ? `\n✘ ${fails} problème(s) trouvé(s)` : "\n✔ Tout est bon");
process.exit(fails ? 1 : 0);
