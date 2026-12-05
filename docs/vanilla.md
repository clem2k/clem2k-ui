# Une version vanilla JS/CSS ? Analyse

## Ce qui est déjà vanilla

- **Tout le visuel** : `dist/clem2k.css` (tokens, polices, styles de tous les composants en classes `ck-`), `dist/icons.svg` et `dist/icons/*.svg`, les polices. Aucun framework requis : voir `examples/html-only.html`.
- **Les composants sans comportement** s'écrivent en HTML pur avec ces classes : `Card`, `Badge`, `Alert`, `Table`, `CodeBlock` (sauf le bouton copier), `Terminal`, `Hero`, `Footer`, `Breadcrumbs`, `StatusBar`, `Glass`, `Button`, `Kbd`, `Avatar`, `Progress`, `Skeleton`, `EmptyState`, `Prose`, la coque de `Window` et `Sidebar`, les champs de formulaire (`input`, `select`, `textarea`, `checkbox`, `radio`, `range` natifs). C'est environ 30 des 43 composants.

## Ce qui demande du JavaScript

| widget | ce que fait React Aria aujourd'hui | équivalent vanilla | effort |
|---|---|---|---|
| Dialog | focus piégé, Échap, focus rendu, fond inerte | `<dialog>` + `showModal()` le fait nativement (top layer, inert, Échap) | faible |
| Menu | flèches, recherche par lettre, popover positionné, focus rendu | API `popover` (native) + navigation au clavier (~150 lignes) + positionnement (CSS anchor positioning là où il existe, sinon ~40 lignes) | moyen |
| Tabs | flèches, Début/Fin, ARIA | ~60 lignes | faible |
| Tooltip | délai, focus clavier, positionnement | `popover="hint"` ou CSS + ~40 lignes | faible |
| CommandPalette | combobox, filtre, option active annoncée | ~120 lignes (déjà écrit à la main dans la version React) | faible |
| ToastProvider | file, minuteur, région annoncée | ~60 lignes | faible |
| SegmentedControl, Toolbar, Dock | tabindex itinérant, flèches | un module commun ~40 lignes | faible |
| Switch | `role="switch"` | `<input type="checkbox" role="switch">` natif | nul |
| Validation des champs | messages français au blur/envoi | ~50 lignes | faible |

## Options

**A. Web Components légers (recommandé).** Des éléments personnalisés en *light DOM* qui ajoutent seulement le comportement à du HTML qui porte déjà les classes `ck-` : `<ck-dialog>`, `<ck-menu>`, `<ck-tabs>`, `<ck-tooltip>`, `<ck-palette>`, `<ck-toasts>`, `<ck-roving>`, `<ck-field>`. Estimation : 12 à 18 Kio minifiés, **~5 Kio gzip**, contre 66 Kio gzip + React (~45 Kio gzip) aujourd'hui. Fonctionne partout : HTML statique, templates Jinja/FastAPI/Flask/Django (ta pile Python), htmx, et même à côté de React.

**B. Attributs `data-ck-*` + script d'initialisation.** Plus simple à écrire, mais fragile avec du HTML ajouté après coup (il faut un `MutationObserver`) ; les Web Components règlent ça nativement.

**C. Emballer les composants React en Web Components.** Une seule implémentation, mais on embarque toujours React et React Aria : aucun gain de poids. Sans intérêt ici.

## Coûts et risques

- **Deux implémentations du comportement** à maintenir (React Aria et vanilla). Le visuel reste unique (même CSS, mêmes tokens, mêmes icônes).
- **Accessibilité** : React Aria gère beaucoup de cas limites (lecteurs d'écran, tactile, mobile). La version vanilla doit s'appuyer au maximum sur le natif (`<dialog>`, `popover`, `<button>`, `<input role="switch">`, `<details>`) et sur les mêmes filets que la version React : captures visuelles, arbres d'accessibilité Playwright et lecteur d'écran virtuel. Un même aperçu peut être rendu en React et en vanilla, et la CI peut exiger que les deux arbres d'accessibilité soient identiques.
- **Navigateurs** : `<dialog>` et `popover` sont disponibles dans tous les navigateurs récents ; le positionnement par ancre CSS n'est pas encore partout (à vérifier au moment de l'implémentation), d'où un petit repli JS.

## Recommandation

Faire l'option A, limitée aux 8 widgets interactifs, natif d'abord, testée avec les mêmes outils que la version React, publiée comme `dist/clem2k-vanilla.js` (+ types des attributs). La version React reste la référence pour les applications React ; la version vanilla devient le choix par défaut pour les pages statiques et les applications Python rendues côté serveur. Estimation : 2 à 3 sessions de travail, tests compris.
