# Changelog

## 0.7.0 — 2026-12-05

Filets de sécurité.

- Tests visuels Playwright : les 43 aperçus du design system en dark et light (+ `hc` pour 10 composants clés) et les deux exemples, 100 captures de référence dans `tests/visual/__screenshots__/`. Rendu déterministe dans l'image `mcr.microsoft.com/playwright:v1.65.1-noble` (deux passages identiques au pixel près) ; tolérance 10 pixels. Vérifié : passer `radius-sm` de 2px à 6px fait échouer 48 captures.
- `npm run test:visual:docker` / `npm run test:visual:update` (Docker), job `visual` dans la CI GitLab (images de différence gardées en cas d'échec).
- `scripts/ci-local.sh` : rejoue toute la CI GitLab en local dans les mêmes images, quand aucun runner n'est disponible.

## 0.6.0 — 2026-12-05

Icônes et dépôts.

- 67 icônes pixel (26 → 67) : flèches et chevrons, plus/moins, édition, copie, lien, lien externe, rafraîchir, téléverser, œil, étoile, cloche, mail, calendrier, horloge, cloud, base de données, globe, clé, bouclier, filtre, « plus », grille, liste, image, musique, manette, cube (impression 3D), disquette, pause, stop, wifi, soleil, lune, menu.
- Redessinées pour rester lisibles à 12px : `warning` (triangle plein, point d'exclamation en creux), `branch` (graphe git), `rain` (quatre colonnes régulières).
- `docs/icons.md` généré : toutes les icônes avec aperçu. Le design system Claude reçoit les mêmes icônes dans son groupe « Icons ».
- CI déplacée sur GitLab (`.gitlab-ci.yml`), suppression du workflow GitHub Actions : GitHub devient un miroir. Le pipeline garde l'export du design system comme artefact.

## 0.5.0 — 2026-12-05

Polices auto-hébergées et police de lecture.

- JetBrains Mono et Atkinson Hyperlegible Next livrées dans `dist/fonts/` (woff2, sous-ensembles latin et latin-ext, licence OFL) ; `@font-face` générés depuis `tokens.json`. Plus aucune requête vers Google Fonts.
- Nouvelle famille `prose` et styles `prose-lead`, `prose-body`, `prose-small` pour le texte long ; nouveau composant `Prose` et classe `.ck-prose` (42 composants).
- `apply_qt` charge JetBrains Mono depuis le paquet (woff fournis pour Qt) : plus besoin d'installer la police.
- Preset Tailwind : `font-prose`.

## 0.4.0 — 2026-12-05

Une seule source de vérité, vérifiée automatiquement.

- Le dépôt devient la source unique : la charte (`docs/brand.md`), les fiches (`docs/components.md`), les aperçus (`design-system/previews/`) et l'index des images (`design-system/index.json`) y vivent ; `scripts/export_design_system.py` génère le design system Claude.
- `scripts/check_contrast.py` : 141 paires couleur/fond contrôlées dans les 3 thèmes.
- CI GitHub Actions : contrastes, build à jour, tests, paquet Python, export.
- `IconButton size="sm"` : icône 12px (au lieu de 24px dans un bouton de 28px).
- Aperçu `Dialog` : `role="alertdialog"` au lieu de l'ancien `inline`.

## 0.3.0 — 2026-12-05

Composants prêts pour la prod : le comportement vient de React Aria, et tout est testé.

- `Dialog` : focus piégé, rendu au déclencheur, Échap / clic dehors, `trigger` ou `open`/`onClose`, `role="alertdialog"`, `actions` en fonction `(close) => …`.
- `Menu` : flèches, Début/Fin, recherche par lettre ; `trigger` pour l'ouvrir dans un popover positionné.
- `Tabs`, `SegmentedControl`, `Toolbar`, `Dock` : navigation aux flèches, un seul arrêt Tab.
- `Tooltip` : survol avec délai, focus clavier, positionnement automatique.
- `CommandPalette` : vrai motif combobox (option active annoncée), filtre sans accents, mode modal avec `open`/`onClose`.
- `Switch` : vrai `role="switch"`. `Button`/`IconButton` : React Aria (déclencheurs), `onClick` conservé.
- `NavBar` : les liens passent dans un menu sous 720px ; `Hero` et `Footer` s'adaptent aussi.
- Champs : message d'aide/erreur relié (`aria-describedby`). `Avatar`, `Table`, `CodeBlock`, `Toast`, `Pagination` : libellés accessibles.
- Nouvelle icône `menu`.
- Build JS avec esbuild depuis `src/js/*.jsx` (fin du bundle écrit à la main et de l'ES module bricolé).
- Tests : Vitest + Testing Library + axe-core (14 tests), vérification des types TypeScript.
- Cassant : `Dialog` perd `inline` ; les titres de `Card`, `EmptyState`, `Sidebar`, `Footer`, `Dialog` utilisent des classes (`ck-card-title`…) au lieu des balises.

## 0.2.0 — 2026-11-24

- Nouveau thème **light** (`data-theme="light"`) : papier légèrement vert, vert phosphore profond `#156b08` lisible en texte, ocre pour les avertissements, verre blanc à 85 %. Tous les textes ≥ 4.5:1, détail dans `docs/accessibility.md`.
- `data-theme="auto"` : suit `prefers-color-scheme` (dark par défaut, light si le système le demande).
- Nouveaux tokens `hover-tint`, `hover-tint-strong`, `scrim`, `field-on-glass`, `wall-dot` : plus aucune couleur codée en dur dans les composants.
- `dist/clem2k-light.qss`, `clem2k_ui.qss("light")`, `apply_qt(app, "light")`, `textual_theme("light")`.
- `scripts/build.py` ne vide plus `dist/` d'un coup : il réécrit les fichiers puis retire seulement ceux devenus obsolètes.

## 0.1.0 — 2026-11-21

Première version.

- Tokens : thèmes `dark` et `hc`, 21 couleurs, verre (`glass-fill`, `glass-edge`, `glass-sheen`, `glass-shadow`, `blur-glass`), 8 styles de texte JetBrains Mono, 5 espacements, 6 rayons.
- 41 composants React 18 (web + desktop) en ES module et script global, classes `ck-` utilisables sans React.
- Preset Tailwind, feuilles QSS dark/hc, thèmes Rich et Textual.
- Paquet Python `clem2k_ui` (FastAPI/Starlette, Flask, Django, Qt).
- 25 icônes pixel (SVG + sprite), logo, favicon, `.ico`.
- Skill Claude `clem2k-design`, documentation et exemples.
