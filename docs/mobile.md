# Téléphone et tactile

clem2k a été dessiné pour le web et le bureau. Depuis la 0.14.0, le kit fait lui-même les adaptations du téléphone : une app n'a plus à les recoder. Elles suivent la bible UI/UX de Clem (identifiants de règle entre parenthèses).

## Ce que le kit fait tout seul

| Règle | Bureau, souris | Écran tactile ou petit écran |
|---|---|---|
| Zones tactiles (`ERG-01`) | bouton 36 (28 / 44), champ 40, ligne de menu ~34 | sur `pointer: coarse`, 48 de haut au minimum pour boutons, boutons icône (48 × 48), champs, onglets, contrôle segmenté, pagination, puces, lignes de menu, de sidebar et de palette ; `Slider` : piste fine, mais poignée et ligne de 48 au toucher ; pour case, radio et interrupteur, le dessin reste et toute la ligne (48) se touche |
| Taille du texte (`TYP-02`, `TYP-03`) | | tailles de police, interlignes et hauteurs des boutons, champs et barres en `rem` : même rendu à 16px, mais tout suit la taille de texte choisie par l'utilisateur, sans lignes qui se chevauchent à 200 % |
| Champs (`CHP-01`) | 15px | 16px minimum sur tactile (en dessous, Safari sur iPhone zoome à l'ouverture du champ) |
| Thème (`SOM-01`, `MAT-03`) | `dark` par défaut | utiliser `data-theme="auto"` : clair ou sombre selon le système, et **`hc` dès que le système demande plus de contraste** (`prefers-contrast: more`) |
| Verre (`MAT-04`) | 3 ou 4 surfaces floutées | sur tactile, tout le verre passe sans flou (`glass-fill-lite`), `Sheet`, `Dialog`, `SegmentedControl`, `Toolbar` et `Button` `glass` compris : seules la barre du haut et la `TabBar` restent floutées |
| Messages éphémères (`MSG-05`) | `Toast` en bas à droite, 320px minimum | sous 600px : sur la largeur disponible, au-dessus de la `TabBar` fixe et de l'indicateur d'accueil |
| Astuces (`INF-01`) | `Tooltip` au survol et au focus clavier | version vanilla : appui long (500 ms) pour l'afficher 2,5 s. Version React : React Aria n'ouvre pas les info-bulles au toucher, donc sur téléphone mettre le texte visible ou une astuce ouverte au toucher |
| Fermer une feuille (`FEU-02`) | bouton « Fermer », Échap, clic à côté | en plus, balayage vers le bas (la feuille suit le doigt) et geste ou bouton Retour d'Android, qui ferme aussi un `Dialog`. Retour passe par `CloseWatcher` (Chrome, Edge), sans toucher à l'historique ; ailleurs, Retour garde son effet habituel. Rien de tout ça avec `dismissable={false}` |
| Encoche, indicateur d'accueil | | `TabBar fixed`, `Fab fixed`, `Sheet` et toasts tiennent compte de `env(safe-area-inset-bottom)` (avec `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`) |

## Composants de téléphone

| Besoin (bible) | Composant | Notes |
|---|---|---|
| Barre d'onglets (`NAV`, `TIR-01`, `NAV-01`) | [`TabBar`](components.md#tabbar) | 3 à 5 destinations, verre, icône + mot, courante en `neon`, pastille de compteur |
| Puces (`PUC`) | [`Chip`](components.md#chip) | à bascule, carrée, coche quand active |
| Listes (`LIS`) | [`List`](components.md#list) | lignes opaques de 56, filets `line`, sélection en `selection` |
| Bouton flottant (`FAB`) | [`Fab`](components.md#fab) | `primary`, `radius-pill`, seul élément au `glow` |
| Feuilles (`FEU`) | [`Sheet`](components.md#sheet) ou `Dialog sheet` | coque en verre, `radius-xl` en haut, poignée, 85 % de hauteur au plus |
| Pastille sur icône (`BDG`) | `IconButton count`, `TabBar` `count` | fond `bot`, texte `on-bot`, lue avec le libellé |

Restent à prendre dans la plateforme : pas-à-pas, sélecteurs de date et d'heure, carrousels, galeries.

## Ce qui reste à faire dans l'app

- `SUP-01` : pour une suppression réversible, agir tout de suite puis proposer « Annuler » dans un `Toast` (`toast("Supprimé.", { action: { label: "Annuler", onClick } })`) ; garder le `Dialog` (ou une `Sheet`) pour l'irréversible.
- `Window`, `Dock`, `StatusBar`, `CommandPalette`, `Kbd`, `Hero` et `Footer` sont faits pour le bureau ou le web : pas sur un téléphone. `Sidebar` : tablette seulement.
- Retour dans un navigateur sans `CloseWatcher` : si l'app doit fermer la feuille, elle gère elle-même une entrée d'historique avec son routeur.
- La mono prend de la place : tester à 200 % de taille de texte et en français.
- Natif (SwiftUI, Compose, Flutter) : le kit ne fournit que les tokens ; prendre les composants de la plateforme et appliquer ces mêmes règles.

## Vérifié

- `tests/visual/visual.spec.mjs`, bloc « mobile » : captures en écran tactile 390 × 844 (Chromium, `isMobile` + `hasTouch`) de la TabBar, de la Sheet, des champs, boutons, menus, onglets et toasts, en `dark` et `kawaii`.
- Même fichier, sur chaque aperçu : pas de lignes qui se chevauchent à 200 % de taille de texte, pas d'autre flou que la barre du haut et la `TabBar`. `Slider` et balayage de la `Sheet` essayés au toucher.
- Parité React ⇄ vanilla et lecteur d'écran Orca pour les nouveaux composants, comme pour les autres.
