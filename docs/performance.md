# Performance

## Poids du JavaScript

| fichier | brut | gzip | contenu |
|---|---|---|---|
| `dist/clem2k.mjs` (ES module) | 41 Kio | 10 Kio | les composants seuls ; React et React Aria sont des dépendances que ton bundler dédoublonne |
| `dist/clem2k.js` (script global) | 216 Kio | 66 Kio | composants + React Aria + React Stately (React chargé à part) |
| `dist/clem2k-vanilla.js` (sans React) | 29 Kio | 10 Kio | les 43 composants sans dépendance : éléments `<ck-*>` + icônes ([vanilla.md](vanilla.md)) |
| `dist/clem2k.css` | voir `npm run build` | | polices déclarées, tokens, composants |

Répartition du script global (mesurée avec le metafile esbuild) : React Aria ~130 Kio, React Aria Components ~27 Kio, React Stately ~21 Kio, code clem2k ~25 Kio. Déjà fait :

- icônes empaquetées en hexadécimal (12 Kio → 3 Kio) ;
- textes d'interface de React Aria limités au français et à l'anglais dans le script global (34 langues → 2) ;
- l'ES module ne contient pas React Aria : avec Vite/Next, seul ce qui est utilisé est gardé.

Ce qui reste est la logique d'accessibilité de React Aria (focus, clavier, annonces, positionnement). Sans React, la version vanilla fait la même chose en 10 Kio gzip (7 fois moins, React non compté) : voir [vanilla.md](vanilla.md).

## Coût du verre

`npm run bench:glass` fait défiler une longue page sous N panneaux de verre et mesure, dans une trace Chromium, le travail de rendu (image principale + composition, là où le flou est calculé). Chromium headless compose sur le CPU : c'est le pire cas d'une machine sans accélération GPU ; les rapports comptent plus que les valeurs.

| scénario | rendu (ms par seconde de défilement) | × sans verre |
|---|---|---|
| sans verre | 175 | 1.0 |
| 3 panneaux (nav, sidebar, toast) | 395 | 2.2 |
| 10 panneaux | 885 | 5.1 |
| 10 panneaux imbriqués (flou intérieur coupé automatiquement) | 260 | 1.5 |
| 10 panneaux, `prefers-reduced-transparency` | 230 | 1.3 |
| 10 panneaux `ck-glass-lite` (sans flou) | 225 | 1.2 |

(3 passages, écart < 5 %.)

**Firefox** (`npm run bench:glass:engines` : cadence d'images débridée, le temps par image est le coût de rendu ; WebRender logiciel en headless) :

| scénario | ms par image | × sans verre |
|---|---|---|
| sans verre | 0.49 | 1.0 |
| 3 panneaux | 1.80 | 3.6 |
| 10 panneaux | 3.40 | 6.9 |
| 10 panneaux imbriqués | 1.96 | 4.0 |
| 10 panneaux, `prefers-reduced-transparency` | 0.56 | 1.1 |
| 10 panneaux `ck-glass-lite` | 0.61 | 1.2 |

Firefox paie le flou plus cher que Chromium (×3,6 contre ×2,2 pour 3 panneaux) ; `ck-glass-lite` et la transparence réduite ramènent les deux à ×1,1–1,2. Dans Chromium, cette méthode ne voit presque rien (le flou est calculé hors du fil principal) : c'est pourquoi la mesure Chromium passe par la trace. WebKit (Safari) ne permet pas de lever la limite de 60 images/s depuis Playwright : non mesuré. Avec `--headed` sur une machine avec écran, les deux mesures utilisent le vrai GPU.

Avec un GPU, le flou coûte beaucoup moins, mais la tendance est la même : **le coût suit le nombre et la surface des panneaux floutés**.

Règles :

- 3 ou 4 surfaces de verre floutées à l'écran au plus (barre de navigation, sidebar, une surface flottante).
- Grandes surfaces permanentes ou listes de cartes en verre : `ck-glass-lite` (même liseré, reflet et ombre, sans flou, remplissage presque opaque `glass-fill-lite`).
- Pas de verre dans du verre : le flou intérieur est déjà coupé par le CSS.
- `prefers-reduced-transparency` désactive le flou partout.
