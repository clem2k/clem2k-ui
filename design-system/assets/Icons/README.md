Les 67 icônes pixel art clem2k (générées depuis `src/icons.json` du dépôt clem2k-ui) : grille 12×12 de pixels 2px, viewBox 24×24, `shape-rendering="crispEdges"`. Encre unique `ink` (#cfdccf) intégrée dans chaque fichier (un `<img>` ne peut pas hériter de la couleur) : pour une autre couleur (`neon` à l'état actif, `bot` pour un bot ou une erreur, `py-yellow` pour un avertissement), inliner le SVG et remplacer le `fill` du `<g>`.

Tailles : multiples de 12 uniquement (12, 24, 36, 48) — jamais 16 ou 32, les pixels deviendraient flous. Le composant `Icon` du bundle dessine ces mêmes icônes en SVG inline qui hérite de la couleur du texte. Ajouter `image-rendering: pixelated` en cas de mise à l'échelle.

`tie.svg` reprend la cravate pixel de l'ancien avatar : c'est la marque clem2k, à utiliser comme favicon ou signature. `rain.svg` évoque la pluie de code, en icône uniquement, jamais en animation.
