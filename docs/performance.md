# Performance

## Poids du JavaScript

| fichier | brut | gzip | contenu |
|---|---|---|---|
| `dist/clem2k.mjs` (ES module) | 41 Kio | 10 Kio | les composants seuls ; React et React Aria sont des dépendances que ton bundler dédoublonne |
| `dist/clem2k.js` (script global) | 216 Kio | 66 Kio | composants + React Aria + React Stately (React chargé à part) |
| `dist/clem2k.css` | voir `npm run build` | | polices déclarées, tokens, composants |

Répartition du script global (mesurée avec le metafile esbuild) : React Aria ~130 Kio, React Aria Components ~27 Kio, React Stately ~21 Kio, code clem2k ~25 Kio. Déjà fait :

- icônes empaquetées en hexadécimal (12 Kio → 3 Kio) ;
- textes d'interface de React Aria limités au français et à l'anglais dans le script global (34 langues → 2) ;
- l'ES module ne contient pas React Aria : avec Vite/Next, seul ce qui est utilisé est gardé.

Ce qui reste est la logique d'accessibilité de React Aria (focus, clavier, annonces, positionnement). Pour descendre nettement plus bas, il faut une couche sans React : voir [vanilla.md](vanilla.md).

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

(3 passages, écart < 5 %.) Avec un GPU, le flou coûte beaucoup moins, mais la tendance est la même : **le coût suit le nombre et la surface des panneaux floutés**.

Règles :

- 3 ou 4 surfaces de verre floutées à l'écran au plus (barre de navigation, sidebar, une surface flottante).
- Grandes surfaces permanentes ou listes de cartes en verre : `ck-glass-lite` (même liseré, reflet et ombre, sans flou, remplissage presque opaque `glass-fill-lite`).
- Pas de verre dans du verre : le flou intérieur est déjà coupé par le CSS.
- `prefers-reduced-transparency` désactive le flou partout.
