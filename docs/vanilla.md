# Version vanilla (sans React)

`dist/clem2k-vanilla.js` : les composants clem2k sans framework, sans dépendance, **29 Kio (10 Kio gzip)** contre 216 Kio (66 Kio gzip) + React pour la version React. Même CSS (`dist/clem2k.css`), même balisage, même arbre d'accessibilité : la CI le vérifie composant par composant (voir « Parité » plus bas).

À choisir pour les pages statiques, les templates Python rendus côté serveur (Jinja, FastAPI, Flask, Django), htmx, ou n'importe quelle page où React serait de trop. La version React reste le choix pour les applications React.

## Installation

```html
<link rel="stylesheet" href="clem2k.css">
<script src="clem2k-vanilla.js" defer></script>
```

Le script enregistre les éléments `<ck-*>` et les comportements délégués ; l'API est sur `window.clem2kVanilla`. En module ES :

```js
import { init, toast } from "clem2k-ui/vanilla";   // dist/clem2k-vanilla.mjs
init();
```

Côté Python, `clem2k_ui.head_tags(vanilla=True)` donne les deux balises, et le blueprint Flask sert les fichiers.

## Principe

- **Composants statiques** : du HTML avec les classes `ck-`, aucun script. Les recettes exactes sont les fichiers `design-system/previews-vanilla/<Nom>.html` (copiables tels quels).
- **Composants interactifs** : des éléments personnalisés en *light DOM* (`<ck-tabs>`, `<ck-menu>`…). Ils lisent leurs attributs et leurs enfants une fois, puis rendent le même balisage que React. La balise elle-même ne crée pas de boîte (`display: contents`).
- **Comportements délégués** (validation des champs, ouverture des dialogues) : écoutés sur `document`, ils marchent aussi pour du HTML ajouté plus tard (htmx).
- **Événements** : `ck-change`, `ck-action`, `ck-select`, `ck-close` (`CustomEvent`, `bubbles`, données dans `event.detail`).
- Les icônes : `<ck-icon name="bot" size="12">` est remplacé par son `<svg>` (sans JS : `dist/icons.svg`).

## Composants

| Composant | Vanilla | Détails |
|---|---|---|
| Icon | `<ck-icon name size label color>` | remplacé par le `<svg>` ; `label` le rend annoncé (`role="img"`) |
| Glass | `<div class="ck-glass">` (+ `ck-glass-lg`, `ck-glass-pill`, `ck-glass-lite`) | statique |
| Button | `<button class="ck-btn ck-btn-primary" type="button">` | variantes `primary`, `secondary`, `ghost`, `danger`, `glass` ; tailles `ck-btn-sm`, `ck-btn-lg` |
| IconButton | `<button class="ck-btn ck-iconbtn ck-btn-ghost" aria-label="…"><ck-icon name></ck-icon></button>` | `aria-label` obligatoire ; compteur : `<span class="ck-count-badge" aria-hidden="true">3</span>` et « , 3 nouveaux » dans l'`aria-label` |
| SegmentedControl | `<ck-segmented label value><option value>…</option></ck-segmented>` | `ck-change` {value} ; `el.value`, `el.select(v)` |
| Switch | `<ck-switch name checked disabled>Libellé</ck-switch>` | vraie case à cocher `role="switch"`, envoyée avec le formulaire ; `ck-change` {checked} ; `el.checked` |
| TextField | `.ck-field` > `label.ck-label` + `input.ck-input` + `span.ck-help` | validation déléguée (plus bas) ; invite `>` : `div.ck-prompt` autour de l'input |
| TextArea | idem avec `textarea.ck-input` | |
| Select | idem avec `select.ck-input` | |
| Checkbox | `<label class="ck-check"><input type="checkbox">…</label>` | statique |
| RadioGroup | `<fieldset class="ck-radios"><legend class="ck-label">` + `label.ck-check` | radios natifs |
| Slider | `<ck-slider label min max step value name format="{v}%">` | `ck-change` {value} |
| SearchField | `<div class="ck-search" role="search" aria-label>` + icône + `input.ck-input type=search` | `ck-on-glass` sur du verre |
| NavBar | `nav.ck-glass.ck-glass-pill.ck-nav` ; menu mobile : `<ck-menu>` dans `.ck-nav-more` | voir la recette |
| Tabs | `<ck-tabs label value><ck-tab value label>contenu</ck-tab></ck-tabs>` | flèches, Début/Fin ; `ck-change` {value} ; `el.select(v)` |
| Breadcrumbs | `nav[aria-label="Fil d'Ariane"] > ol.ck-crumbs` | dernier élément `aria-current="page"` |
| Pagination | `<ck-pagination pages page>` | `ck-change` {page} |
| Footer | `footer.ck-footer` | statique |
| Hero | `section.ck-hero` | statique |
| Window | `div.ck-glass.ck-window[role=group][aria-label]` | statique ; brancher soi-même les boutons de fenêtre |
| Toolbar | `<ck-toolbar label>` boutons, `<hr>` séparateurs `</ck-toolbar>` | flèches, un seul arrêt Tab |
| Sidebar | `aside.ck-glass.ck-sidebar > nav` | compteur : `span.ck-count[aria-hidden]` + `span.ck-sr` « , N éléments » |
| StatusBar | `div.ck-statusbar[role=status]` | statique |
| Dock | `<ck-dock label><ck-dock-item label icon current></ck-dock-item> <hr> …</ck-dock>` | info-bulles, flèches ; `ck-action` {label} |
| CommandPalette | `<ck-palette placeholder modal open><ck-command value icon hint keywords>…</ck-command></ck-palette>` | en ligne par défaut ; `modal` : ouverte par `open`, `el.show()` ou `<button data-ck-palette="id">` ; `ck-select` {value, label} |
| Menu | `<ck-menu label placement><button slot="trigger">…</button><ck-item value icon shortcut danger disabled href>…</ck-item> <hr> …</ck-menu>` | sans déclencheur : menu en ligne ; `ck-action` {value} |
| Card | `article.ck-card` ou `a.ck-card` | statique |
| Badge | `span.ck-badge.ck-badge-ok` | tons `ok`, `warn`, `info`, `err`, `bot`, `neutral` ; `ck-badge-solid` |
| Avatar | `span.ck-avatar[role=img][aria-label]` | `ck-avatar-bot`, pastille `span.ck-avatar-status` |
| Kbd | `<kbd class="ck-kbd">` | statique |
| Table | `table.ck-table` | ligne choisie : `tr[aria-selected=true]` ; nombres : `.ck-num` |
| CodeBlock | `<ck-code title lang copy="false" line-numbers="false">code</ck-code>` | le code est le texte de l'élément (échapper `<` et `&`) ; bouton copier |
| Terminal | `div.ck-term[role=log]` | statique ; attention, `white-space: pre-wrap` : pas d'espaces entre les lignes |
| EmptyState | `div.ck-empty` | statique |
| Prose | `article.ck-prose` (+ `p.ck-lead`) | statique |
| Alert | `div.ck-alert.ck-alert-ok[role=status]` (`role=alert` pour `err`) | statique |
| Toast | `clem2kVanilla.toastElement(message, { tone, action, onClose })` ou la recette | |
| ToastProvider | `<ck-toasts max label>` (facultatif) + `clem2kVanilla.toast(message, { tone, action, duration })` | 3 au plus, 5 s (erreurs : jusqu'à fermeture), pause au survol ; `closeToast(id)` |
| Progress | `div.ck-progress[role=progressbar]` | indéterminée : `ck-progress-ind` sans `aria-valuenow` |
| Spinner | `<ck-spinner label>` | immobile sous `prefers-reduced-motion` |
| Skeleton | `div.ck-skel[aria-hidden=true]` | statique |
| Tooltip | `<ck-tooltip content delay placement open>déclencheur</ck-tooltip>` | appui long (500 ms) sur écran tactile ; survol (dès que le pointeur est l’entrée utilisée, comme React Aria) et focus clavier ; Échap ; `clem2kVanilla.tooltip(el, texte)` en JS |
| TabBar | `nav.ck-glass.ck-tabbar` > `a.ck-tabbar-item` (icône dans `span.ck-tabbar-icon`, mot dans `span.ck-tabbar-label`) | statique ; courante : `aria-current="page"` ; collée en bas : `ck-tabbar-fixed` ; pastille : `span.ck-count-badge[aria-hidden]` + `aria-label` « mot, N nouveaux » |
| Chip | `<ck-chip value selected disabled icon>Libellé</ck-chip>` | bouton à bascule (`aria-pressed`) ; `ck-change` {value, selected} ; `el.selected` |
| List | `ul.ck-list` > `li` > `a.ck-list-item.ck-list-action` (ou `div.ck-list-item`) : icône, `span.ck-list-body` (`ck-list-title`, `ck-list-text`), `span.ck-list-meta` (précédés d'un `<span class="ck-sr">, </span>` pour que le lecteur d'écran sépare les morceaux), chevron `ck-list-chevron` | statique |
| Fab | `<button class="ck-btn ck-btn-primary ck-fab" aria-label="…">` (+ `ck-fab-extended` avec le mot, `ck-fab-fixed`) | statique |
| Sheet | `<ck-dialog sheet …>` | comme Dialog, monte du bas ; bouton « Fermer » fourni, balayage vers le bas ; `dismissable="false"` les enlève |
| Dialog | `<ck-dialog id heading role="alertdialog" label dismissable="false" open>contenu<div slot="actions">…</div></ck-dialog>` | ouvert par `open`, `el.show()` ou `<button data-ck-dialog="id">` ; `[data-ck-close]` ferme ; page inerte, Échap, Retour sur Android (Chrome, Edge), focus rendu ; `ck-close` |

### Texte en capitales

Les capitales des libellés, badges et en-têtes viennent du CSS ; Chromium les transmet telles quelles aux lecteurs d'écran (qui peuvent alors épeler « UP »). Les recettes donnent le texte tel qu'écrit aux lecteurs d'écran :

- champ : `<label class="ck-label" for="host">Nom d'hôte</label><span id="host-name" hidden>Nom d'hôte</span>` et `aria-labelledby="host-name"` sur le champ ;
- en-tête de colonne, légende, titre de sidebar ou de footer : `aria-label` avec le texte ;
- badge, sur-titre : `<span aria-hidden="true">up</span><span class="ck-sr">up</span>`.

### Validation des champs

Comme en React : contraintes natives (`required`, `type`, `pattern`, `min`/`max`, `minlength`…), vérifiées à la sortie du champ et à l'envoi, messages en français dans la ligne d'aide, bulle du navigateur supprimée. Rien à initialiser : tout `.ck-field .ck-input` est concerné.

```html
<div class="ck-field">
  <label class="ck-label" for="host">Nom d'hôte<span class="ck-required"> (obligatoire)</span></label>
  <input id="host" class="ck-input" required aria-describedby="host-help" data-msg-value-missing="donne un nom d'hôte">
  <span id="host-help" class="ck-help">Sans le protocole.</span>
</div>
```

Message personnalisé : `data-msg-<clé>` (`value-missing`, `type-mismatch`, `pattern-mismatch`, `too-short`…). Une erreur rendue par le serveur (`aria-invalid="true"` + `ck-help-err`) disparaît dès que la valeur devient valide.

## Parité avec React (ce qui garde la version vanilla à jour)

- `tests/visual/vanilla.spec.mjs` rend chaque aperçu React (`design-system/previews/`) et son jumeau vanilla (`design-system/previews-vanilla/`) dans le même navigateur, pour chaque thème, puis après une quarantaine d'interactions (clavier, survol, menus, palette, notifications…) : **mêmes pixels** (10 au plus de différence) et **même arbre d'accessibilité**.
- Le même fichier échoue si un composant n'a pas de jumeau vanilla ou pas de ligne dans le tableau ci-dessus.
- `tests/vanilla.test.js` (jsdom) couvre les comportements : événements, focus, Échap, page inerte, minuteurs, validation, axe sur chaque jumeau, lecteur d'écran virtuel.

Règle : **toute modification d'un composant React ou de son aperçu se fait avec sa version vanilla, dans le même commit** (voir `docs/maintenance.md`). La CI GitLab bloque sinon.

## Limites connues

- Contenu dynamique : `el.update(html)` remplace les éléments d'un menu, d'une palette, d'un dock, d'onglets, d'une barre d'outils ou d'un contrôle segmenté et refait le rendu (le déclencheur d'un menu est gardé) ; pour `<ck-dialog>`, `update()` remplace le contenu de la prochaine ouverture. Restent dynamiques sans rien faire : `open` (Dialog, palette modale), `value` (Tabs, SegmentedControl, Slider), `page` / `pages` (Pagination), `label` (Spinner), `content` (Tooltip), `checked` (Switch). Remplacer tout l'élément (htmx) marche aussi.
- Placement des bulles et des menus : `top` / `bottom`, alignés `start` / `end` / centre, retournés s'il n'y a pas la place, recalculés au défilement et au redimensionnement.
- Types TypeScript : `dist/clem2k-vanilla.d.ts` (API, éléments dans `HTMLElementTagNameMap`, événements `ck-*` typés), servis par `import … from "clem2k-ui/vanilla"`.
- Pas de validation propre à `<ck-switch>` ni `<ck-slider>` (rarement utile).
