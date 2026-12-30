# Changelog

## 0.14.2 — 2026-12-30

Quatre réserves de la bible UI/UX levées, en React et en vanilla.

- **Texte agrandi** (`TYP-02`, `TYP-03`) : interlignes et hauteurs fixes (boutons, champs, barres) en `rem`, comme les polices, dans le CSS et le preset Tailwind. À 200 %, les lignes ne se chevauchent plus ; rien ne change à la taille par défaut.
- **`Slider`** (`ERG-01`) : sur écran tactile, poignée et ligne de 48 au toucher ; la piste reste fine.
- **`Sheet`** (`FEU-02`) : bouton « Fermer », balayage vers le bas, geste Retour d'Android (`CloseWatcher` : Chrome, Edge), qui ferme aussi `Dialog`. Rien de tout ça avec `dismissable={false}`.
- **Flou** (`MAT-04`) : sur écran tactile, seules la barre du haut et la `TabBar` restent floutées. La transparence réduite redonne bien un fond opaque aux menus et aux toasts.
- **`Dialog`** : ne déborde plus à droite sur un écran plus étroit que 440px (le bouton de confirmation était coupé).
- Tests : chaque aperçu contrôlé sur téléphone à 200 % et pour le flou, balayage et curseur essayés au toucher, captures de `Slider` et `Dialog`.

## 0.14.1 — 2026-12-30

- `List` : les morceaux d'une ligne sont séparés pour les lecteurs d'écran (Orca lisait « traefikreverse proxy · up64 Mo », il lit maintenant « traefik, reverse proxy · up, 64 Mo »), en React et en vanilla ; le test Orca le vérifie.

## 0.14.0 — 2026-12-30

- **Téléphone et tactile** (`docs/mobile.md`, d'après la bible UI/UX) : le kit fait lui-même les adaptations mobiles. Sur écran tactile (`pointer: coarse`) : zones de 48 pour boutons, champs, onglets, menus, puces, lignes ; texte des champs à 16px (pas de zoom Safari) ; menus, toasts et info-bulles sans flou. Partout : tailles de police en `rem` (même rendu à 16px, suivent la taille de texte du système), `data-theme="auto"` passe en `hc` quand le système demande plus de contraste, toasts sur la largeur et au-dessus de la barre du bas sous 600px, zones sûres (`safe-area-inset-bottom`).
- **Composants de téléphone**, en React et en vanilla : `TabBar` (barre d'onglets du bas, pastille de compteur), `Chip` (puce à bascule, `<ck-chip>`), `List` (lignes de 56), `Fab` (bouton flottant), `Sheet` (feuille du bas ; aussi `Dialog sheet`, `<ck-dialog sheet>`). `IconButton` prend un `count`. Version vanilla : info-bulle à l'appui long sur écran tactile.
- Tests : captures en écran tactile 390 × 844 (11 composants, dark et kawaii), parité React ⇄ vanilla et Orca pour les nouveaux composants.

## 0.13.0 — 2026-12-30

- **Thème Kawaii** (`data-theme="kawaii"`) : variation pastel goth de Dark. Noir prune, rose bonbon en accent, lavande pour l'info, jaune beurre pour les avertissements, rouge cerise pour les erreurs ; verre prune à 86 %. Contrastes vérifiés comme les autres thèmes (4.5:1, texte sur verre compris), palette terminal assortie. Dans tous les formats : CSS, QSS, Tailwind, Python, paquets de chaque langage, VS Code, Neovim/Vim (`clem2k-kawaii`), terminaux, GTK.
- Mascotte du thème : chauve-souris pixel originale à nœud (`assets/logo/kawaii-bat.svg|png|ico`, `scripts/mascot.py`), affichée à la place du buste sur les images `class="ck-logo"` en thème Kawaii (le logo de `NavBar` l'a d'office).
- 4 icônes : `bat`, `bow`, `heart`, `skull`.
- Exemples : bascule de thème avec `kawaii` ; tests visuels et parité React ⇄ vanilla dans les quatre thèmes.
- Charte : exception PowerPoint / fichiers Office (`docs/brand.md`) : Consolas à la place de JetBrains Mono, Calibri pour la prose, validation OOXML avant livraison. Skill `clem2k-design` mis à jour.
- Registres GitLab : `package.json` n'est plus `private` (il publie vers le registre npm du projet GitLab, `publishConfig`, jamais vers npmjs) et l'envoi PyPI n'utilise plus une option que GitLab refuse. Premier paquet npm publié dans le registre GitLab.

## 0.12.2 — 2026-12-05

- Première release publiée des paquets de la 0.12.0. Les tags `v0.12.0` et `v0.12.1` n'ont pas de release : leur job `release` a échoué (fichiers de compilation Rust commités par erreur, puis compilation Java en ASCII dans l'image CI). Corrigé, et le job est maintenant rejoué en local dans la même image avant chaque tag (`scripts/release-dry-run.sh`).

## 0.12.1 — 2026-12-05

- Fichiers de compilation Rust retirés du dépôt (release non publiée).

## 0.12.0 — 2026-12-05

- **Paquets pour chaque langage**, publiés en release sur GitLab et GitHub (mêmes fichiers, `SHA256SUMS`) et dans les registres GitLab (npm, PyPI, NuGet, générique) : npm, roue + sdist Python, crate Rust, gem Ruby, jar Java/Kotlin, nupkg .NET (C# + XAML), extension VS Code, package Dart/Flutter, module Go, Swift Package ; sources PHP, Lua, C ; thèmes Neovim, Vim, Alacritty, Kitty, WezTerm, Ghostty, foot, Konsole, iTerm2, Windows Terminal, GNOME Terminal, Xresources ; tokens W3C (DTCG), SCSS, Less, JS/TS, GTK/libadwaita, palettes GIMP et Adobe. Détail : `docs/packages.md`. Job CI `release` sur les tags.
- Nouvelle palette terminal 16 couleurs (`ansi` dans les tokens, variables `--ansi-*`, `clem2k_ui.ansi()`), contrastes vérifiés.
- Accessibilité (trouvé par Orca) : les textes en capitales CSS ne sont plus transmis en capitales aux lecteurs d'écran ; une info-bulle qui répète le nom de son bouton n'est plus lue deux fois. React et vanilla.
- sdist Python reconstructible (il n'embarquait pas `dist/`).

## 0.11.2 — 2026-12-05

- Test avec un vrai lecteur d'écran : Orca lit 12 widgets au clavier dans Chromium (écran virtuel, AT-SPI), en React et en vanilla ; nouveau job CI `screenreader`, `npm run test:orca:docker` en local. Les deux versions donnent les mêmes transcriptions.
- Runner VISION bridé : 2 jobs à la fois, 3 cœurs chacun au plus.

## 0.11.1 — 2026-12-05

- Bulles et menus ouverts avant l'arrivée des polices (ex. `Tooltip` avec `open`) : replacés une fois les polices chargées, en React comme en vanilla ; avant, la bulle restait décalée de quelques pixels.
- Vanilla : bulle au-dessus de son ancre calée par le bas, comme React Aria.
- CI : premier pipeline sur VISION ; ces deux écarts n'apparaissaient que dans l'image Playwright de la CI.

## 0.11.0 — 2026-12-05

- **Version vanilla** : `dist/clem2k-vanilla.js` (script classique) et `dist/clem2k-vanilla.mjs`, 29 Kio (10 Kio gzip), sans dépendance. Les 43 composants : HTML + classes `ck-` pour les statiques, éléments personnalisés `<ck-tabs>`, `<ck-menu>`, `<ck-dialog>`, `<ck-palette>`, `<ck-dock>`, `<ck-tooltip>`… pour les interactifs, `toast()` en JS, validation des champs déléguée. Doc : `docs/vanilla.md` ; exemple : `examples/vanilla.html` ; Python : `head_tags(vanilla=True)` ; npm : `clem2k-ui/vanilla`.
- **Parité vérifiée en CI** (`tests/visual/vanilla.spec.mjs`) : chaque aperçu React a un jumeau vanilla (`design-system/previews-vanilla/`), rendu dans le même navigateur pour chaque thème et après 37 interactions : mêmes pixels, même arbre d'accessibilité. La page d'exemple aussi. Le test échoue si un composant n'a pas de jumeau ou de ligne dans `docs/vanilla.md` : la version vanilla suit chaque modification.
- `tests/vanilla.test.js` : comportements (clavier, focus, Échap, page inerte, minuteurs, validation), axe sur chaque jumeau, lecteur d'écran virtuel.
- React : `SearchField` nomme son repère `search` (deux champs de recherche sur une page étaient indiscernables) ; le bouton « copier » de `CodeBlock` ne laisse plus d'erreur non rattrapée quand le presse-papiers est refusé.
- Vanilla, contenu dynamique : `el.update(html)` refait le rendu d'un menu, d'une palette, d'un dock, d'onglets… ; attributs `value`, `page`, `label`, `content` suivis après le rendu ; bulles et menus recalés au défilement. Types TypeScript `dist/clem2k-vanilla.d.ts`.
- Coût du verre mesuré aussi dans Firefox (`npm run bench:glass:engines`) : plus cher que dans Chromium (×3,6 pour 3 panneaux), `ck-glass-lite` ramène à ×1,2.
- CI : runner GitLab déplacé sur le serveur Docker VISION (`ci/runner/compose.yaml`, `scripts/runner-setup.sh`).
- Tags `v0.9.0` et `v0.9.1` (défectueux) retirés des deux dépôts ; utiliser `v0.9.2` ou plus.

## 0.10.0 — 2026-12-05

- Prose hors alphabets latins : Noto Sans (cyrillique, grec, vietnamien) prend le relais d'Atkinson ; téléchargée seulement si la page en contient.
- Script global : 231 → 216 Kio (68 → 66 Kio gzip). Icônes empaquetées (12 → 3 Kio), textes de React Aria limités au français et à l'anglais. ES module : 54 → 41 Kio. Analyse complète dans `docs/performance.md`.
- Lecteur d'écran virtuel dans les tests (`tests/screenreader.test.jsx`) et liste de vérification manuelle Orca / VoiceOver. Corrigé : compteur de la sidebar annoncé collé au libellé, glyphes des boutons de fenêtre lus en double.
- Coût du verre mesuré (`npm run bench:glass`) : 3 panneaux ≈ ×2,2, 10 panneaux ≈ ×5 le travail de rendu sur CPU. Nouvelle variante `ck-glass-lite` (sans flou, token `glass-fill-lite`) et règle « 3 ou 4 surfaces floutées au plus ».
- `docs/vanilla.md` : analyse d'une version sans React (Web Components légers, ~5 Kio gzip estimés).
- Tests visuels : une relance aussi en local (signalée « flaky »), la machine étant parfois très chargée.

## 0.9.2 — 2026-12-05

- Correctif des tests visuels de la 0.9.1 : l'attente du rendu ne voyait pas les modales (rendues hors de `#root`) ni la couverture (sans `#root`) → 6 tests en échec dans la CI GitLab. Vérifié en local et en CI avant publication.

## 0.9.1 — 2026-12-05 (tag retiré)

- Références visuelles régénérées pour les boutons en casse normale (29 captures) : elles manquaient dans la 0.9.0, dont la CI échoue donc sur le job `visual`. Utiliser 0.9.1.
- Tests visuels robustes sous forte charge machine : attente du rendu React, timeouts allongés, une relance en CI (signalée « flaky »).

## 0.9.0 — 2026-12-05 (tag retiré)

- Boutons en casse normale (14px, graisse 600, plus d'espacement des lettres) au lieu des capitales espacées : moins criard, plus lisible. Les étiquettes (`label`, `Badge`, en-têtes de tableau) restent en capitales.
- CI GitLab opérationnelle : runner Docker `viper-docker (clem2k-ui)` enregistré sur le projet.

## 0.8.0 — 2026-12-05

- Texte sur verre : nouveaux tokens `ink-muted-glass` et `bot-text-glass`, appliqués automatiquement dans `.ck-glass`. `check_contrast.py` vérifie maintenant aussi le texte sur verre au-dessus de 5 fonds extrêmes (216 couples) ; il avait trouvé le rouge bot à 3.2:1 sur verre sombre au-dessus d'un fond blanc.
- Pas de verre dans le verre : le flou des éléments `.ck-glass` imbriqués est coupé (performance).
- Validation native des champs (`required`, `type`, `pattern`, `min`/`max`…) avec messages français, au blur et à l'envoi, sans bulle du navigateur ; « (obligatoire) » après le libellé ; `messages` pour personnaliser.
- `ToastProvider` + `useToast()` + `clem2k.toast()` : file de 3 notifications, fermeture auto 5 s (pas pour les erreurs), pause au survol/focus, région « Notifications » (43 composants).
- Polices : JetBrains Mono en cyrillique, grec et vietnamien en plus ; `scripts/vendor_fonts.py` ; Qt reçoit aussi les variantes cyrillique et grecque.
- Icônes `external`, `refresh`, `gamepad` redessinées.
- Tests : `apply_qt` vérifié avec PySide6 (offscreen) dans un nouveau job CI `python` ; instantanés d'arbre d'accessibilité Playwright pour 13 composants ; les captures des exemples n'utilisent plus le réseau (React servi depuis node_modules).
- `scripts/ci-local.sh` rejoue les 3 jobs (check, python, visual).
- Boutons « fermer » cachés des overlays React Aria (Dialog, Menu, palette) annoncés en français (« Rejeter ») : `lang` de la page, français par défaut, `locale` pour forcer. Trouvé grâce aux instantanés d'accessibilité.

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
