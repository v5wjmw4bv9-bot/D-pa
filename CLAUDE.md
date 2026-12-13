# Consignes pour Claude — dépôt D-pa

Le classeur est dans `classeur/index.html` (un seul fichier : HTML + CSS + JavaScript). Il est publié avec GitHub Pages.
Le `index.html` de la racine sert uniquement de redirection vers `classeur/` (l'ancien « Carnet dépannage » a été retiré) : ne jamais le modifier, toujours travailler dans `classeur/index.html`.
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
