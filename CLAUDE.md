# Consignes pour Claude — dépôt D-pa

Le classeur est dans le dossier `classeur/`. Il est publié avec GitHub Pages.

## Plan des fichiers (aller directement au bon fichier, ne pas toucher aux autres sans raison)
- `classeur/index.html` : la page (boutons, fenêtres) et la liste des fichiers chargés. Garder la ligne `noindex` : Gio ne veut pas que son site apparaisse dans Google (ne pas ajouter de robots.txt, il empêcherait Google de la lire)
- `classeur/icone.png` : icône du classeur sur l'écran d'accueil de l'iPhone (choisie par Gio 30/12, 540 px pour rester nette)
- `classeur/css/style.css` : l'apparence (couleurs, tailles). Le site est toujours sombre, même si le téléphone est en mode clair (Gio 30/12), avec des lueurs bleu pétrole derrière (`--glow`, choix de Gio 31/12 ; mauve et fond uni essayés, pas retenus) ; seuls les pages du PDF, les signatures et les photos gardent un fond blanc
- `classeur/js/outils.js` : petites fonctions communes
- `classeur/js/donnees.js` : stockage sur le téléphone (IndexedDB), export / import, badge de sauvegarde (vert « À jour », orange « Sauvegarder », appui long = Exporter / Importer)
  Images des écrans de saisie (`.thumbs`) : toujours en miniature (`mini`), jamais la photo entière, sinon l'iPhone se fige (31/12)
  L'écran d'ouverture y est aussi (`porte`) : sur un appareil sans aucune donnée, seulement « Aucune donnée » et « Importer ». Un appareil déjà utilisé doit toujours s'ouvrir, et une erreur de stockage ne doit jamais passer pour un appareil vide. Garder le titre de la page neutre (« Classeur »)
- `classeur/js/modeles.js` : modèles de fiches, formulaires, exemples fictifs. « + Nouvelle fiche » (`fabGo`) dépend du dossier ouvert (Gio 01/01) : Dépannage, Procédures et Expérience ouvrent leur fiche vide tout de suite, Clients montre les fiches clients, l'accueil garde le menu complet ; le bouton porte le nom de ce qu'il ouvre (`fabNom`)
- `classeur/js/isolement.js` : contrôle d'isolement feuille 2 (seuils constructeur, correction à 40 °C, point de rosée, assistant à l'écran)
- `classeur/js/sondes.js` : sonde PT100 (Ω → °C) pour la température du bobinage du contrôle d'isolement
- `classeur/js/annexe-isolement.js` : page 2 « Annexe technique » en option du contrôle d'isolement (textes et dessin)
- `classeur/js/diodes.js` : page « Diodes tournantes et entrefer » du modèle « Contrôle d'isolement 2 » (`iso3` dans modeles.js : la feuille d'isolement habituelle, plus cette page et la signature à la fin ; rien à voir avec le 2e contrôle après travaux) (case, saisie, calculs, dessin et page du PDF)
- `classeur/js/controle2.js` : 2e contrôle d'isolement après travaux (bouton, travaux cochés, valeurs d'avant)
- `classeur/js/capteurs.js` : liste des capteurs du dossier « Mesures » et leurs calculs (sondes, TI, TP, 4-20 mA, tension, pression, jauge, vitesse). Un nouveau capteur s'ajoute ici
- `classeur/js/groupe.js` : icône « Calculs » de l'accueil, séparée de « Mesures » : une fiche par calcul (7 : puissance, câble, chute de tension, charge, paliers, fréquence, loi d’Ohm ; dix autres retirés à la demande de Gio 30/12, ne pas les remettre sans sa demande). Toutes les cases sont visibles et celle qui manque se calcule en rose (`eq` dans la fiche, tri des cases dans calculs.js) ; écran en icônes ovales (Gio 30/12) : « Puissance » en grand, puis une par calcul (`do` = le nom écrit dedans). Un nouveau calcul s'ajoute ici
- `classeur/js/calculs.js` : icônes « Mesures » et « Calculs » (« Mesures » : lignes qui s'ouvrent sur place, sans dossiers ; « Calculs » : icônes, `ccIcos` ; l'écran d'un calcul, procédure liée à chaque mesure, « À écrire »)
- `classeur/js/cours.js` : icône « Cours » de l'accueil (Gio 01/01) : ses cours et quiz (pages HTML), importés depuis un ZIP dans une base à part (`classeur-cours`), hors de la sauvegarde des fiches. Ils sont PRIVÉS : ne jamais mettre leur contenu dans le dépôt, même dans un test ou une capture. Chaque page s'ouvre dans un cadre isolé qui ne peut pas lire les fiches ; ses notes passent par `CO_PONT`. Ne pas changer `coId` sans migration : les notes seraient perdues
- `classeur/js/accueil.js` : accueil en cartes (icônes au trait : `LICO`, couleurs : `ICOL`, plus claires sur l'accueil : `HCOL`), liste, recherche, dossiers, affichage d'une fiche. Procédures, Dépannage et Expérience (`autoHtml`) : équipements sur une seule rangée (dessins : `EQICO`), marques en onglets, une ligne par fiche dessous, dernières fiches ouvertes (`recents`, gardées sur l’appareil seulement)
- `classeur/js/variables.js` : page 2 de l’accueil (glisser de droite à gauche, ou les points du bas, Gio 01/01) : recherche dans ses tableaux Excel de variables d’automate (« mappings », un ou plusieurs), tous les onglets à la fois. Ils sont PRIVÉS (son entreprise), gardés dans une base à part (`classeur-variables`), hors sauvegarde : ne jamais mettre leur contenu ni leurs noms dans le dépôt, même dans un test ou une capture. Lecture du .xlsx sans bibliothèque (`vaLire`), colonnes inconnues d’avance (`vaTitres` devine la ligne des titres) ; mots équivalents : `VASYN` ; changement de page : `pgGo`
- `classeur/js/programme.js` : onglets « Programme » et « Comparer » de la page Variables (Gio 01/01) : programme d’automate exporté en texte, où et combien de fois une variable est utilisée (nom exact : M1.2.3 n’est pas M1.2.30), différences entre deux programmes (`vpDiff`). PRIVÉ comme le tableau Excel, même base
- `classeur/js/experience.js` : retours d'expérience (fiche « Expérience » à cinq questions, « Déjà vécu » sous une fiche liée)
- `classeur/js/editeur.js` : modifier une fiche, rubriques, photos annotées, signatures
- `classeur/js/proposer.js` : dans une nouvelle fiche client, les groupes déjà saisis chez ce client sont proposés (`GPK` = champs repris par formulaire). Seulement une proposition : rien ne se remplit sans toucher (Gio 31/12)
- `classeur/js/pdf.js` : fabrication et aperçu des PDF, signature du client (« Terminer » enregistre et ouvre le PDF, le client le lit puis touche son cadre pour signer, jamais depuis l'écran de saisie, Gio 31/12 : `sigPvGo`). Une fiche touchée affiche « Ouverture… » tout de suite et seule la dernière touchée est préparée (`openFiche` dans accueil.js, `PSTOP`) : rien ne doit attendre sans réponse à l'écran (site figé, 31/12). `curS` = fiche à l'écran, `cur` = fiche dont on fabrique le PDF. Aperçu en grand : pages sur toute la largeur de l’écran, sans repère de page (Gio 31/12). Sur ordinateur (souris), la page est dessinée exactement à la taille affichée (`pvScale`), sinon elle est floue ; au doigt, toujours en grand pour zoomer
- `classeur/js/photos.js` : dossiers photos dans le dossier d'un client (photos allégées 1600 px). La carte « Photos » n'est visible que chez un client qui en a déjà ; « Photo » dans le « + » du client crée tout seul le dossier du jour (Gio 30/12). « Encadrer » sous chaque photo : même écran que les scans (`scCadre`), photo d'origine toujours gardée (`an`)
- `classeur/js/scan.js` : « Scan », dans le « + » du dossier d'un client, pas sur l'accueil (Gio 30/12) (photos de schémas annotés → PDF pleine page léger : coins trouvés tout seuls, feuille redressée, fond blanchi, couleurs gardées ; les scans restent dans le classeur : `S.listes.scans`, rangés par client (`c`, vide = « Scans à ranger » dans Clients), nom du client dans le nom du PDF, seule la page finie est gardée ; « Encadrer » : cadres rouges gardés à part (`sh`, dessinés dans le PDF par `scRed`), dans l’écran « Annoter » de editeur.js)
- `classeur/js/orthographe.js` : bouton « Corriger l’orthographe » (correcteur en ligne LanguageTool)
- `classeur/js/code.js` : bouton « Code » de l'écran Sauvegarde (copie du site dans un ZIP, sans les fiches, demandé par Gio 30/12). Le badge devient orange « Code » tant que le code de la version affichée (numéro `?v=`) n'a pas été enregistré sur l'appareil ; fiches et code à faire en même temps : « Sauvegarder » et « Code » côte à côte à l'accueil (`#svc`, Gio 01/01). Sa liste `CODE_PLUS` doit rester d'accord avec `EN_PLUS` de sw.js
- `classeur/js/jspdf.umd.min.js` : bibliothèque PDF jsPDF 2.5.1, copiée telle quelle (ne pas modifier). Elle est dans le dépôt pour que l'ouverture du site ne dépende d'aucun autre site
- `classeur/js/pdfjs/` : bibliothèque pdf.js 3.11.174 (aperçu des PDF à l'écran), copiée telle quelle (ne pas modifier), préparée en arrière-plan après l'ouverture (pjLoad dans pdf.js)
- `classeur/js/zoom.js` : zoom bloqué sur l'accueil, les dossiers, « Mesures » et « Calculs » (`touch-action` dans style.css, classe `fixe`), gardé dans une fiche, une photo, un scan ou un PDF (`ZOK`) ; la page reprend sa taille normale au retour (Gio 31/12). Champs de texte de ces pages : 16 px minimum, sinon l'iPhone zoome tout seul
- Fenêtres (`.ov` dans style.css) : le doigt ne doit jamais faire défiler la page cachée derrière (`overscroll-behavior`), ni rester pris dans une case de texte (`txtGrand` dans editeur.js) : sur l'iPhone, l'écran semble figé jusqu'au retour (Gio 01/01)
- `classeur/js/demarrage.js` : lancement du classeur (toujours chargé en dernier)
- `classeur/sw.js` : ouverture sans Internet (la copie du site gardée sur l'appareil s'ouvre toujours en premier ; la nouvelle version est cherchée derrière et s'affiche avec le bouton « Mise à jour appli » de l'accueil, visible seulement dans ce cas, ou à l'ouverture suivante). Il lit la liste des fichiers dans `index.html` ; un fichier chargé autrement (comme `js/pdfjs/`) doit être ajouté à sa liste `EN_PLUS` et à `CODE_PLUS` (code.js). Ne jamais le supprimer ni le renommer : les appareils garderaient l'ancien
- `calculs/` (à côté de `classeur/`) : page à part avec seulement les calculs, à donner à un collègue (Gio 01/01), avec son icône et son propre `sw.js`. Elle charge `style.css`, `outils.js`, `capteurs.js`, `groupe.js` et `calculs.js` du classeur : ne jamais y recopier un calcul. Ce que ces fichiers prennent ailleurs (`fr`, `nb`, `S`, `procList`) est dans `calculs/page.js` : compléter là si l’un d’eux a besoin d’autre chose. Elle ne lit aucune fiche et n’a aucun lien vers le classeur. Ne pas changer son adresse : les icônes déjà installées ne s’ouvriraient plus

Règles :
- Les fichiers js/ sont de simples scripts qui partagent les mêmes variables : un nom ne doit être déclaré qu'une fois dans l'ensemble des fichiers. Pas d'outil de compilation.
- Un nouveau fichier js doit être ajouté dans `index.html` (avant `demarrage.js`).
- À chaque envoi qui change un fichier css ou js, augmenter le numéro `?v=` de TOUS les liens dans `classeur/index.html` et `calculs/index.html` (même numéro partout), sinon Safari peut garder d'anciens fichiers.
`_config.yml` (racine) : fichiers que GitHub Pages ne doit pas publier (CLAUDE.md, tests).
Le `index.html` de la racine sert uniquement de redirection vers `classeur/` (l'ancien « Carnet dépannage » a été retiré) : ne jamais le modifier, toujours travailler dans le dossier `classeur/` (ou `calculs/`).
Les fiches de l'utilisateur sont stockées dans Safari (IndexedDB), pas dans le code : ne jamais changer les noms des bases ou des clés sans migration.

## Après chaque modification
1. Lancer le contrôle rapide avant d'envoyer sur GitHub :
   `cd tests && npm install && npx playwright install chromium && node check.mjs`
   (dans la session Claude : `ln -s /opt/node-tools/node_modules tests/node_modules` puis
   `CHROME_PATH=<chromium installé> node check.mjs`, et supprimer le lien avant de committer)
2. Si un test échoue : corriger avant d'envoyer.
3. Quand on ajoute une fonction importante, ajouter son test dans `tests/check.mjs`.

## Relecture complète
Tous les 5 à 10 changements, ou après un gros changement : relire tout le code
(doublons, code mort, variables mal déclarées, fonctions qui ne sont plus appelées).

## Façon de travailler avec l'utilisateur
- Avant de coder, reformuler sa demande clairement, point par point.
- Expliquer simplement ce qui a été fait, en français, sans jargon.
- Contenu technique fictif dans les exemples ; aucune information client dans le dépôt.

## GitHub
Le contrôle `.github/workflows/controle.yml` relance `tests/check.mjs` à chaque envoi et prévient par e-mail en cas d'erreur.
