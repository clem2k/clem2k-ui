# Composants

48 composants React 18. Trois façons de les charger (voir [integration.md](integration.md)) :

- ES module : `import { Button, Window } from "clem2k-ui"` (+ `import "clem2k-ui/clem2k.css"`).
- Script global : React 18 UMD puis `dist/clem2k.js` → `window.clem2k.Button`…
- Sans React : les classes `ck-` en HTML pur (voir `examples/html-only.html`).

Les props exactes sont dans [`dist/clem2k.d.ts`](../dist/clem2k.d.ts). Exemples complets : `examples/web.html`, `examples/desktop.html`.

Règle d'or : **ce qui flotte est en verre et arrondi ; ce qui est posé est opaque et carré.**

## Sommaire

- **Fondations** : [Icon](#icon), [Glass](#glass)
- **Actions** : [Button](#button), [IconButton](#iconbutton), [SegmentedControl](#segmentedcontrol), [Switch](#switch)
- **Formulaires** : [TextField](#textfield), [TextArea](#textarea), [Select](#select), [Checkbox](#checkbox), [RadioGroup](#radiogroup), [Slider](#slider), [SearchField](#searchfield)
- **Navigation web** : [NavBar](#navbar), [Tabs](#tabs), [Breadcrumbs](#breadcrumbs), [Pagination](#pagination), [Footer](#footer), [Hero](#hero)
- **App desktop** : [Window](#window), [Toolbar](#toolbar), [Sidebar](#sidebar), [StatusBar](#statusbar), [Dock](#dock), [CommandPalette](#commandpalette), [Menu](#menu)
- **Contenu** : [Card](#card), [Badge](#badge), [Avatar](#avatar), [Prose](#prose), [Kbd](#kbd), [Table](#table), [CodeBlock](#codeblock), [Terminal](#terminal), [EmptyState](#emptystate)
- **Feedback** : [Alert](#alert), [Toast](#toast), [ToastProvider](#toastprovider), [Progress](#progress), [Spinner](#spinner), [Skeleton](#skeleton), [Tooltip](#tooltip), [Dialog](#dialog)
- **Mobile** : [TabBar](#tabbar), [Chip](#chip), [List](#list), [Fab](#fab), [Sheet](#sheet) — et les adaptations tactiles de tous les composants : [mobile.md](mobile.md)

## Fondations

### Icon

Les 67 icônes pixel art clem2k en SVG inline, qui prennent la couleur du texte (`currentColor`).

Fournir : `name` (une des clés de `clem2k.Icon.names`), `size` (24 par défaut ; utiliser 16, 24 ou 48 seulement), `label` si l'icône est seule et porte du sens (sinon elle est décorative, `aria-hidden`).

- Colorer via le parent ou `color` : `ink` par défaut, `neon` actif, `bot-text` erreur/bot, `py-yellow` avertissement, `py-blue-text` info.
- Ne pas mettre à l'échelle à 18 ou 32px : les pixels bavent.

### Glass

Le matériau verre clem2k : fond teinté `glass-fill`, flou `blur-glass`, liseré `glass-edge`, reflet en haut et ombre `glass-shadow`. Base de tout ce qui flotte.

Fournir : `children`, `shape` (`"xl"` par défaut, `"lg"`, `"pill"`), `as` (balise), et tout attribut HTML.

- Uniquement pour le chrome : navigation, barres d'outils, sidebar, dock, menus, toasts, dialogs. Jamais derrière un paragraphe ou un tableau.
- Toujours du contenu derrière, sinon le verre ne se voit pas : c'est fait pour flotter au-dessus d'une page ou d'un fond d'écran.
- Respecte `prefers-reduced-transparency` (devient opaque `bg-200`) et le thème High contrast (quasi opaque).
- `className="ck-glass-lite"` : même aspect sans le flou, pour les grandes surfaces ou au-delà de 3 ou 4 panneaux de verre à l'écran (coût mesuré dans `docs/performance.md`).

## Actions

### Button

Bouton d'action, carré (`radius-sm`), texte en casse normale (14px, graisse 600), posé dans le contenu. Basé sur le `Button` de React Aria : il sert de déclencheur à `Menu`, `Dialog` et `Tooltip`, et gère clavier, pointeur et tactile de façon homogène.

Fournir : `children` (verbe d'action), `variant` (`primary`, `secondary` par défaut, `ghost`, `danger`, `glass`), `size` (`sm`, `lg`), `icon` (nom d'Icon), `onClick` (ou `onPress`), `disabled`.

- Un seul `primary` (néon) par vue : l'action pour laquelle la page existe.
- `danger` (rouge bot) pour les actions destructrices, toujours confirmées par un Dialog.
- `glass` (pilule translucide) uniquement posé sur du verre ou sur une image.

### IconButton

Bouton carré ne contenant qu'une icône pixel.

Fournir : `icon`, `label` (obligatoire : sert d'`aria-label` et d'infobulle native), `variant` (`ghost` par défaut, `secondary`, `primary`, `glass`), `size` (`sm`), `onClick`, `count` (pastille de compteur sur l'icône, fond `bot` ; lue avec le libellé : « Notifications, 3 nouveaux » ; 99+ au-delà).

- Dans une Toolbar ou une barre de titre, utiliser `ghost` ; `glass` pour un bouton flottant seul (fermer un panneau, retour en haut).

### SegmentedControl

Choix exclusif entre 2 à 5 vues, en pilule de verre ; l'option active passe en `neon`. Flèches gauche/droite pour se déplacer, Espace/Entrée pour choisir (React Aria `ToggleButtonGroup`).

Fournir : `options` (chaînes ou `{value,label}`), `value`/`onChange` ou `defaultValue`, `label` (nom du groupe pour les lecteurs d'écran).

### Switch

Interrupteur on/off à effet immédiat (React Aria `Switch` : vrai `input role="switch"`, Espace pour basculer, anneau de focus au clavier).

Fournir : `label`, `checked`/`onChange` ou `defaultChecked`, `disabled`.

- Effet immédiat uniquement. Dans un formulaire validé par un bouton, utiliser Checkbox.

## Formulaires

### TextField

Champ texte d'une ligne avec libellé, aide et erreur ; fond `bg-000`, curseur néon, carré.

Fournir : `label`, `placeholder`, `help` ou `error` (message qui dit quoi faire), `prompt` (ajoute le `>` néon, pour les commandes), et les attributs `input` (`value`, `onChange`, `type`…).

- Le libellé est toujours visible ; le placeholder montre un exemple, jamais la consigne.
- Erreur : bordure `bot`, message `[err]` en `bot-text`.


Validation native : `required`, `type="email"`, `pattern` (+ `title` comme message), `minLength`, `min`/`max`… sont vérifiés à la sortie du champ et à l'envoi du formulaire, avec des messages en français (« champ obligatoire », « adresse e-mail invalide »…), sans la bulle du navigateur. `messages` remplace un message (`{ valueMissing: "Donne un nom au conteneur" }`) ; `error` force un message (validation serveur). Un champ obligatoire affiche « (obligatoire) » après son libellé. Même fonctionnement pour `TextArea` et `Select`.
### TextArea

Zone de texte multiligne, mêmes règles que TextField.

Fournir : `label`, `help`/`error`, attributs `textarea` (`rows`, `value`, `onChange`).

### Select

Liste déroulante native, habillée clem2k (chevron néon).

Fournir : `label`, `options` (chaînes ou `{value,label}`), `value`/`onChange` ou `defaultValue`, `help`/`error`.

- Au-delà de 12 options, préférer un SearchField filtrant ou la CommandPalette.

### Checkbox

Case à cocher carrée, cochée en `neon`.

Fournir : `label`, `checked`/`onChange` ou `defaultChecked`, `disabled`.

### RadioGroup

Choix exclusif entre 2 à 6 options visibles.

Fournir : `label` (légende du groupe), `options`, `value`/`onChange` ou `defaultValue`.

### Slider

Curseur de valeur continue ; la piste remplie est néon, la valeur s'affiche à droite.

Fournir : `label`, `min`, `max`, `step`, `value`/`onChange` ou `defaultValue`, `format` (affichage de la valeur).

- Sur écran tactile, la piste reste fine mais la poignée et toute la ligne font 48 de haut au toucher.

### SearchField

Champ de recherche en pilule avec loupe pixel.

Fournir : `placeholder`, `label` (si pas de texte visible autour), `onGlass` quand il est posé sur du verre (NavBar, Toolbar), attributs `input`.

## Navigation web

### NavBar

Barre de navigation web en pilule de verre, collée en haut. Sous 720px, les liens passent dans un menu (bouton ☰, navigation clavier).

Fournir : `brand`, `logo`, `links` (`{label,href,current}`), `actions` (un Button `primary` `sm` au plus), `homeHref`, `label`.

- Liens en minuscules façon commande ; le lien courant en `neon` (`aria-current="page"`).
- 5 liens maximum.

### Tabs

Onglets de contenu (React Aria `Tabs`) : flèches gauche/droite et Début/Fin pour changer d'onglet, un seul arrêt de tabulation, panneau relié à son onglet.

Fournir : `tabs` (`{id,label,content}`), `value`/`onChange` ou `defaultValue`, `label`.

### Breadcrumbs

Fil d'Ariane façon chemin de fichiers, séparé par `/`.

Fournir : `items` (`{label,href}` ; le dernier est la page courante, sans lien).

### Pagination

Pagination numérotée avec précédent/suivant ; page courante encadrée en `neon`.

Fournir : `pages`, `page`/`onChange` ou `defaultPage`.

### Footer

Pied de page web, posé et opaque (`bg-000`), en colonnes.

Fournir : `brand`, `tagline`, `legal`, `columns` (`{title,links:[{label,href}]}`), 4 colonnes maximum.

### Hero

En-tête de page d'accueil : surtitre, titre `display` avec prompt `>`, texte, actions, visuel à droite.

Fournir : `title`, `eyebrow`, `text`, `actions` (un `primary` `lg` + un `glass` `lg`), `aside` (logo, avatar ou visuel).

- Posé sur le fond `ck-wall` ou sur une image ; le texte reste opaque et ≥ 7:1.

## App desktop

### Window

Fenêtre d'application desktop : coque de verre `radius-xl`, barre de titre, sidebar, barre d'outils, contenu opaque et barre d'état.

Fournir : `title`, `sidebar` (un Sidebar), `toolbar` (une Toolbar), `children` (le contenu, sur `bg-100`), `statusbar` (une StatusBar), `titlebarStart`/`titlebarEnd` (contrôles en plus), `onMinimize`/`onMaximize`/`onClose`.

- Contrôles de fenêtre à droite (– □ ×), le × passe en rouge `bot` au survol.
- Le verre est réservé à la coque, la sidebar et la toolbar ; le contenu reste opaque pour la lecture.

### Toolbar

Barre d'outils flottante en pilule de verre (React Aria `Toolbar`) : un seul arrêt Tab, flèches pour passer d'un bouton à l'autre.

Fournir : `children` (IconButton `ghost`, au plus un Button `primary` `sm`), `label`, et `clem2k.Toolbar.Separator` entre les groupes.

### Sidebar

Liste de sources latérale (desktop) en verre, avec sections, icônes et compteurs.

Fournir : `sections` (`{title,items:[{label,icon,href,current,count,onClick}]}`), `floating` (détachée, arrondie, pour une app sans Window), sinon collée au bord gauche d'une Window.

- Élément courant : fond néon léger, icône `neon`, texte `ink-strong`.

### StatusBar

Barre d'état en bas de fenêtre : opaque, `small`, en `ink-muted` ; un point néon signale la connexion.

Fournir : `left` et `right` (listes de textes ou nœuds), `online` (false pour masquer le point).

### Dock

Dock flottant en verre : icônes pixel 24px, point néon sous les apps ouvertes (annoncé « (ouvert) »), infobulle au survol et au focus, flèches pour naviguer.

Fournir : `items` (`{label,icon,current,onClick}` ou `"-"`), `label`.

### CommandPalette

Palette de commandes en verre (motif combobox + listbox) : filtrage sans accents (« re » trouve « Réglages »), flèches, Entrée, option active annoncée aux lecteurs d'écran.

Fournir : `items` (`{label,icon,hint,keywords}`), `onSelect(item)`, `placeholder`.
- Mode modal : `open` + `onClose` → focus piégé, Échap et clic dehors ferment, focus rendu à l'élément d'origine. L'app gère seulement le raccourci Ctrl K.
- Sans `open` : rendu dans la page (aperçus, panneau latéral).

### Menu

Menu en verre `radius-lg` (React Aria `Menu`) : flèches, Début/Fin, recherche par première lettre, Entrée pour activer, raccourcis affichés.

Fournir : `items` (`{label,icon,shortcut,danger,disabled,href,onClick}` ou `"-"`), `label`, `onAction(id)`.
- Avec `trigger` (un Button ou IconButton clem2k) : s'ouvre dans un popover positionné automatiquement (`placement`, « bottom end » par défaut), se ferme à Échap ou au clic dehors, et rend le focus au déclencheur.
- Sans `trigger` : menu affiché en place.
- Action destructrice en dernier, `danger`, après un séparateur.

## Contenu

### Card

Carte de contenu posée : opaque `bg-200`, carrée (`radius-md`), filet `line`.

Fournir : `title`, `meta`, `children` (texte court), `actions`, `href` (toute la carte devient un lien, bordure néon au survol).

- Pas de verre : une carte contient du texte à lire.

### Badge

Étiquette d'état ou de catégorie, en capitales, liseré de la couleur du ton.

Fournir : `children` (un ou deux mots), `tone` (`neutral`, `ok`, `warn`, `info`, `err`, `bot`), `solid` (rempli, pour un seul état fort par vue), `icon`.

- Le mot porte le sens ; la couleur ne fait que le renforcer.

### Avatar

Avatar rond (image ou initiales en minuscules), avec point en ligne optionnel ; liseré `bot` pour les bots.

Fournir : `src`, `name` (alt et initiales), `size` (28, 40, 56), `online`, `bot`.

### Prose

Conteneur de lecture longue : police Atkinson Hyperlegible Next (conçue pour la lisibilité), 17/28, 68 caractères par ligne au plus. Titres, code et liens restent dans l'identité clem2k (mono, `##` néon).

Fournir : `children` (paragraphes, listes, citations, titres, code), `lead` (chapeau en `prose-lead`), `as` (`article`, `section`…), `lang`.

- Uniquement pour le texte long : articles, documentation, notes de plus de trois paragraphes. Toute l'interface reste en mono.
- Jamais sur du verre.

### Kbd

Touche de clavier pour raccourcis dans le texte, menus et palettes.

Fournir : `children` (nom de la touche).

### Table

Tableau de données posé, carré, en-têtes `label`, chiffres alignés à droite (tabulaires).

Fournir : `columns` (`{key,label,numeric,render}`), `rows`, `selected` (id ou index de la ligne sélectionnée), `caption`.

### CodeBlock

Bloc de code carré sur `bg-000`, numéros de ligne, bouton copier.

Fournir : `code`, `title` ou `lang`, `lineNumbers` (false pour masquer), `copy` (false pour masquer l'en-tête).

### Terminal

Sortie de terminal : prompt néon, préfixes de statut colorés, curseur `▋` clignotant (seule animation permanente autorisée).

Fournir : `lines` (chaînes, ou `{prompt,tone,text}` avec `tone` = `ok`/`warn`/`info`/`err`/`mut`), `prompt`, `cursor` (false pour masquer).

### EmptyState

État vide : icône pixel 48px, titre, explication, une action.

Fournir : `title`, `text`, `icon`, `action`. Un clin d'œil est permis dans le titre, jamais dans une erreur.

## Feedback

### Alert

Message dans la page, posé : bordure et icône de la couleur du ton, titre préfixé `[ok]` `[warn]` `[info]` `[err]`.

Fournir : `tone`, `title`, `children` (ce qu'il faut faire).

### Toast

Notification éphémère en verre `radius-lg`, en bas à droite.

Fournir : `children` (une phrase), `tone` (`ok` par défaut, `err`, `warn`, `info`), `action` (un Button `ghost` `sm`), `onClose`. L'app gère la pile et la durée (5 s, jamais pour une erreur).

### ToastProvider

Centre de notifications : à poser une fois autour de l'application. `useToast().show("Conteneur redémarré.")` en React, `clem2k.toast("…", { tone: "err" })` depuis un script. Trois toasts visibles au plus, empilés en bas à droite dans une région « Notifications » ; fermeture automatique après 5 s (`duration`), sauf les erreurs qui restent jusqu'à leur fermeture ; le minuteur se met en pause au survol et au focus.

Fournir : `children` (l'app), `max` (3), `label`. Options de `show` : `tone`, `action` (un Button `ghost` `sm`), `duration`.

### Progress

Barre de progression en blocs, façon téléchargement terminal ; sans `value` elle est indéterminée.

Fournir : `value` (0–100), `label`.

### Spinner

Indicateur d'attente textuel `| / - \` en néon, suivi d'un libellé.

Fournir : `label`. Au-delà de 2 s, préférer Progress.

### Skeleton

Placeholder de chargement qui reprend la forme du contenu à venir.

Fournir : `width`, `height`, `circle`.

### Tooltip

Infobulle en verre (React Aria `TooltipTrigger`) : au survol après `delay` (600 ms), immédiatement au focus clavier, positionnée automatiquement, fermée par Échap.

Fournir : `content` (quelques mots), `children` (un Button / IconButton clem2k, ou un autre déclencheur React Aria), `placement`, `delay`, `open` (forcer).

### Dialog

Boîte de dialogue modale en verre `radius-xl` (React Aria `Modal` + `Dialog`) : focus piégé dans la boîte, rendu au déclencheur à la fermeture, Échap et clic sur le voile ferment (sauf `dismissable={false}`), titre relié à la boîte.

Fournir : `title` (question explicite), `children`, `actions` (nœuds ou `(close) => nœuds`), et soit `trigger` (un Button clem2k, état géré tout seul), soit `open` + `onClose`. `role="alertdialog"` pour une confirmation destructrice.

- Action destructrice : bouton `danger` à droite, libellé = le verbe (« Supprimer »), jamais « OK ».

## Mobile

Composants pour les apps de téléphone (web mobile, PWA, WebView). Les règles tactiles qui s'appliquent à tous les composants sont dans [mobile.md](mobile.md).

### TabBar

Barre d'onglets du bas : la navigation principale d'une app de téléphone, 3 à 5 destinations. Verre `radius-xl`, icône pixel 24 + mot, la destination courante en `neon`.

Fournir : `items` (`{ label, icon, href | onClick, current, count }`), `label` (« Navigation principale » par défaut), `fixed` (collée en bas, au-dessus de l'indicateur d'accueil ; les `Toast` et le `Fab` se placent alors au-dessus).

- Une seule TabBar par app, toujours les mêmes destinations dans le même ordre ; jamais d'action (« Nouveau ») dans la barre.
- Libellés d'un mot. `count` affiche une pastille et l'ajoute au nom lu (« messages, 3 nouveaux »).

### Chip

Puce de filtre : un bouton à bascule carré (`radius-sm`), coche quand il est actif.

Fournir : `children`, `selected` + `onChange` ou `defaultSelected`, `icon` (remplacé par la coche quand la puce est active), `disabled`.

- Pour filtrer une liste ou choisir plusieurs options courtes. Ne pas confondre avec `Badge`, qui est une étiquette et ne se touche pas.

### List

Liste de lignes pour écran de téléphone : opaque sur `bg-100`, filets `line`, lignes de 56px (zone tactile ≥ 48).

Fournir : `items` (`{ title, text, icon, meta, href | onClick, selected, chevron }`), `label`. Une ligne avec `href` ou `onClick` est touchable sur toute sa largeur et porte un chevron.

- Titre court en `ink-strong`, une ligne de détail en `ink-muted`, valeur ou statut à droite (`meta`).

### Fab

Bouton d'action flottant : l'action principale de l'écran, pastille `neon`, seul élément qui garde le `glow`.

Fournir : `icon` (`plus` par défaut), `label` (obligatoire : lu, et affiché avec `extended`), `extended`, `fixed` (en bas à droite, au-dessus de la TabBar), `onClick`.

- Un seul par écran, et seulement si l'action est la raison d'être de l'écran ; sinon un `Button` `primary`.

### Sheet

Feuille du bas : un `Dialog` qui monte du bord inférieur (mêmes props que `Dialog`, ou `Dialog` avec `sheet`). Coque en verre arrondie en haut, poignée, défile au-delà de 85 % de la hauteur, boutons en pleine largeur (l'action principale en premier).

- Se ferme par le bouton « Fermer » (fourni), un balayage vers le bas, un toucher à côté, Échap ou Retour sur Android (Chrome, Edge). `dismissable={false}` enlève tout ça : prévoir alors des `actions`.
- Pour un choix ou un réglage rapide sur téléphone. Contenu long : le poser sur `bg-200` opaque à l'intérieur.

