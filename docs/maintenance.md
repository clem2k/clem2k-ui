# Maintenance

## Modifier une valeur

1. Éditer `tokens/tokens.json` (format : listes `{"name","value","usage"}` ; couleurs par thème `{"dark": …, "hc": …, "light": …}`).
2. `npm run build` (ou `python3 scripts/build.py` pour les tokens seuls) : régénère `dist/` et `docs/tokens.md`.
3. Vérifier `examples/web.html` et `examples/desktop.html` dans le navigateur, en `dark`, `light` et `hc`.
4. Vérifier les contrastes si une couleur de texte ou de fond change (règles dans [accessibility.md](accessibility.md)).

## Modifier un composant

- Styles : `src/clem2k.css`. Composants : `src/js/*.jsx` (React + React Aria pour le comportement). Types : `src/clem2k.d.ts`. Doc : `docs/components.md`.
- Code commun aux versions React et vanilla (gestes de fermeture) : `src/shared/`.
- `npm install` puis `npm run build` (tokens + JS) et `npm test` (Vitest + axe-core + vérification des types).
- Le comportement (focus, clavier, ARIA) vient de React Aria : ne pas le réimplémenter à la main, ajouter plutôt un test dans `tests/`.
- **Version vanilla, dans le même commit** : `src/vanilla/` (éléments `<ck-*>`), le jumeau `design-system/previews-vanilla/<Nom>.html` et la ligne du tableau de `docs/vanilla.md`. `tests/visual/vanilla.spec.mjs` compare chaque aperçu React à son jumeau (pixels + arbre d'accessibilité, chaque thème, et après des interactions) : il échoue tant que les deux versions divergent. Nouveau composant : ajouter aussi ses interactions dans la liste `RUNS` de ce fichier. Vérifier en local : `npm run test:visual:docker` (ou `npx playwright test tests/visual/vanilla.spec.mjs`, qui ne dépend d'aucune image de référence).
- Icônes : grilles 12×12 dans `src/icons.json` (`#` = pixel). Le build produit `dist/icons/*.svg`, `dist/icons.svg` et le composant `Icon`.
- Jamais d'édition directe dans `dist/`.

## Publier une version

Voir aussi [packages.md](packages.md) : le tag `vX.Y.Z` déclenche le job `release` (paquets, registres GitLab, release GitLab), puis `scripts/publish-github.sh` crée la release GitHub avec les mêmes fichiers.


1. Mettre à jour `version` dans `package.json`, `pyproject.toml` et `python/clem2k_ui/__init__.py`.
2. Ajouter une entrée au [CHANGELOG](../CHANGELOG.md).
3. `git commit`, `git tag vX.Y.Z`, puis pousser sur les deux dépôts (voir plus bas).
4. Dans les projets : changer le tag épinglé.

Versionnage : patch = correctif visuel, mineure = nouveau composant/token, majeure = renommage ou suppression de token/composant/prop.

## Polices

`scripts/vendor_fonts.py` copie les polices depuis les paquets `@fontsource` (dépendances npm) vers `fonts/` et les déclare dans `tokens.json` : JetBrains Mono en latin, latin étendu, cyrillique, grec et vietnamien ; Atkinson Hyperlegible Next en latin et latin étendu (la prose dans un autre alphabet retombe sur `system-ui` / Noto Sans). Le navigateur ne télécharge un sous-ensemble que si la page en utilise un caractère.

## Une seule source : ce dépôt

Tout part du dépôt ; le design system Claude « clem2k » n'est qu'une sortie.

| quoi | source dans le dépôt | sortie dans le design system |
|---|---|---|
| valeurs | `tokens/tokens.json` | `tokens.json` |
| charte | `docs/brand.md` | `README.md` |
| fiches composants | `docs/components.md` (une section `### Nom` par composant) | `components/<Nom>/README.md` |
| aperçus | `design-system/previews/<Nom>.html` (+ `Cover.html`) | `components/<Nom>/preview.html` |
| recettes vanilla | `design-system/previews-vanilla/<Nom>.html`, `docs/vanilla.md`, `dist/clem2k-vanilla.js` | `components/<Nom>/vanilla.html`, `vanilla/README.md`, `vanilla/clem2k-vanilla.js` |
| styles, bundle, types | `src/clem2k.css`, `dist/clem2k.js`, `src/clem2k.d.ts` | `components/bundle.css`, `bundle.js`, `index.d.ts` |
| notes des groupes d'images | `design-system/assets/<Groupe>/README.md` | idem |
| index (groupes d'images, ids des fichiers) | `design-system/index.json` | `design-system.json` |

Synchroniser : après chaque version taguée, demander à Claude « synchronise le design system clem2k depuis clem2k-ui vX.Y.Z ». Il lance `scripts/export_design_system.py`, compare les empreintes (sha256) avec le design system et ne publie que les fichiers modifiés. L'export est aussi produit par chaque pipeline GitLab (artefact `build/design-system/`). Ne jamais modifier le design system à la main : la prochaine synchro écraserait la modification. Seules les images (avatars, bannière, logo, icônes PNG/SVG) vivent dans le design system comme fichiers téléversés ; leurs ids sont dans `design-system/index.json`.

## CI

La CI tourne sur **GitLab** (`.gitlab-ci.yml`) ; aucune action GitHub (GitHub est un miroir). À chaque push sur `main`, tag ou merge request :

1. `scripts/check_contrast.py` : couples couleur/fond vérifiés dans les 3 thèmes (4.5:1 texte, 7:1 en `hc`, 3:1 bordures et icônes) ;
2. `npm run build` puis vérification que `dist/` et `docs/tokens.md` commités sont à jour ;
3. `npm test` : Vitest + axe-core + types ;
4. construction et import du paquet Python ;
5. export du design system, gardé une semaine comme artefact du pipeline (`build/design-system/`) ;

job `python` (image `python:3.12-bookworm`) : tests Python, dont `apply_qt` avec PySide6 en mode `offscreen` (police chargée, feuille QSS sans erreur, variantes appliquées) ;

6. job `visual` (image `mcr.microsoft.com/playwright:v1.65.1-noble`) : arbres d'accessibilité de 13 composants (`aria.spec.mjs`) et chaque aperçu du design system en dark / light (+ `hc` pour 10 composants clés) et les deux exemples, comparés pixel à pixel aux références de `tests/visual/__screenshots__/` (tolérance : 10 pixels, le rendu étant déterministe dans l'image). En cas d'écart, les images de différence sont gardées comme artefact du pipeline. Job `screenreader` (même image + Orca) : le vrai lecteur d'écran de GNOME lit 12 widgets, en React et en vanilla (`tests/screenreader/orca.mjs`, transcriptions gardées en artefact). Même job `visual` : parité React ⇄ vanilla (`vanilla.spec.mjs`, sans image de référence : les deux versions sont rendues et comparées entre elles).

Runner : `vision-docker (clem2k-ui)`, conteneur `gitlab-runner-clem2k` sur le serveur Docker **VISION** (`ci/runner/compose.yaml`, exécuteur Docker, `shm` 2 Gio pour Chromium ; 2 jobs à la fois, 3 cœurs chacun au plus, pour laisser de la place aux services de VISION). Le réinstaller ou le déplacer : `GITLAB_TOKEN=… scripts/runner-setup.sh <hôte ssh>` (crée le runner par l'API, lance le conteneur, l'enregistre, met les autres runners du projet en pause). Sans runner, `scripts/ci-local.sh` rejoue exactement les mêmes jobs en local dans les mêmes images (Docker requis).

## Tests visuels

- Vérifier : `npm run test:visual:docker` (Docker, même image que la CI).
- Après un changement visuel voulu : `npm run test:visual:update`, regarder les nouvelles images dans `tests/visual/__screenshots__/`, puis les commiter avec le changement.
- Les références sont produites dans l'image Playwright (polices et anti-crénelage identiques à la CI) : ne pas les régénérer hors Docker.

## Deux dépôts

`gitlab` (http://192.168.1.69:9080/clem2k/clem2k-ui, avec la CI) et `origin` (GitHub, miroir). Publier une version :

```bash
git push --follow-tags gitlab main && git push --follow-tags origin main
```
