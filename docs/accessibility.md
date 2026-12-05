# Accessibilité et lisibilité

clem2k est fait pour être lu longtemps. Ces règles ne se négocient pas.

## Contrastes (thème dark)

| texte | fond | ratio |
|---|---|---|
| `ink` | `bg-000` → `bg-300` | 13.8 → 11.2:1 |
| `ink-strong` | `bg-000` → `bg-300` | 17.1 → 13.9:1 |
| `ink-muted` | `bg-000` → `bg-200` / `bg-300` | ≥ 7.5:1 / 6.8:1 |
| `neon` | `bg-000` → `bg-300` | 11.9 → 9.6:1 |
| `bot-text` | tous fonds | ≥ 5.6:1 |
| `py-blue-text` | tous fonds | ≥ 6:1 |
| `py-yellow` | tous fonds | ≥ 11:1 |
| `on-neon` sur `neon` | bouton primaire | 11.8:1 |
| `on-bot` sur `bot` | bouton danger | 5.5:1 |

## Contrastes (thème light)

| texte | fond | ratio |
|---|---|---|
| `ink` | `bg-000` → `bg-300` | ≥ 12.7:1 |
| `ink-muted` | tous fonds | ≥ 5.7:1 |
| `neon` (#156b08) | tous fonds | ≥ 5.3:1 |
| `bot-text` / `py-blue-text` / `py-yellow` | tous fonds | ≥ 4.9:1 |
| `on-neon` (blanc) sur `neon` | bouton primaire | 6.7:1 |
| `line-strong` | tous fonds | ≥ 3.4:1 |

En clair, le néon vif `#3be81a` serait illisible sur papier : `neon` devient un vert phosphore profond, et `py-yellow` un ocre. Le verre est blanc à 85 % : `ink` garde 11:1 même au-dessus d'un contenu noir.

Le thème **`hc`** monte tout le texte à 7:1 minimum (AAA), rend les filets visibles (5:1), le verre quasi opaque et l'anneau de focus à 3px.

`bot` et `py-blue` (couleurs d'origine) restent pour les remplissages, icônes et bordures ; pour du **texte**, toujours `bot-text` et `py-blue-text`.

## Verre

- Dark : `glass-fill` est opaque à 80 % : `ink` garde 6.4:1 même si une zone blanche ou néon passe derrière (7.7:1 en usage normal).
- Dans un élément `.ck-glass`, `ink-muted` et `bot-text` sont remplacés automatiquement par `ink-muted-glass` et `bot-text-glass`, plus contrastés : tout texte posé sur du verre garde 4.5:1 quel que soit le fond derrière (blanc, noir, néon, jaune ou bleu Python), vérifié par `scripts/check_contrast.py`.
- Jamais de texte long sur du verre. Le verre est pour le chrome.
- `prefers-reduced-transparency: reduce` → verre opaque `bg-200`.

## Ce qui est vérifié automatiquement

- `scripts/check_contrast.py` : 216+ couples (fonds pleins dans les 3 thèmes + texte sur verre au-dessus de 5 fonds extrêmes).
- Tests Vitest + axe-core : rôles, noms accessibles, focus (Dialog, Menu, Tabs, palette, Tooltip, Toolbar, validation des champs, notifications).
- Instantanés d'arbre d'accessibilité Playwright (`tests/visual/aria.spec.mjs`) : ce qu'un lecteur d'écran reçoit pour 13 composants clés ; toute régression de rôle, de nom ou d'état fait échouer la CI.
- Lecteur d'écran virtuel (`tests/screenreader.test.jsx`, @guidepup/virtual-screen-reader) : ce qui est réellement prononcé en parcourant une fenêtre, des onglets, un champ en erreur, des alertes et notifications. Il a trouvé deux défauts corrigés en 0.10.0 : le compteur de la sidebar collé au libellé (« vision4 éléments ») et les glyphes des boutons de fenêtre lus en plus de leur nom.
- Version vanilla : `tests/visual/vanilla.spec.mjs` exige le même arbre d'accessibilité que React pour chaque composant (au repos et après des interactions), `tests/vanilla.test.js` passe axe sur chaque jumeau et le lecteur d'écran virtuel sur les widgets.
- **Orca, le vrai lecteur d'écran de GNOME** (`tests/screenreader/orca.mjs`, job CI `screenreader`, en local `npm run test:orca:docker`) : Chromium dans un écran virtuel, Orca branché par AT-SPI comme sur le bureau Ubuntu ; 12 widgets parcourus au clavier (onglets, menu, dialogue, switch, contrôle segmenté, fenêtre, sidebar, champs en erreur, palette, pagination, barre d'outils, dock), en React et en vanilla : les phrases attendues doivent être prononcées dans les deux. Les deux versions donnent aujourd'hui les mêmes transcriptions.
- Trouvé par Orca et corrigé en 0.12.0 :
  - Chromium transmet au lecteur d'écran le texte **après** `text-transform: uppercase` (« NOM D'HÔTE », « UP », qu'espeak peut épeler). Les champs sont maintenant nommés par une copie cachée du libellé tel qu'écrit (`aria-labelledby`), les en-têtes de colonne, légendes et titres de sidebar / footer par `aria-label`, et les badges, sur-titres et en-têtes de code affichent les capitales à l'œil seulement (`<span aria-hidden>` + copie `ck-sr`). Le test Orca vérifie la casse.
  - Une info-bulle qui répète le nom de son bouton (dock, bouton icône) n'est plus lue une deuxième fois.
- Reste manuel : VoiceOver sur Mac avant chaque version majeure (liste ci-dessous) ; Orca est couvert par la CI.

## Vérification manuelle (Orca sur Ubuntu, VoiceOver sur Mac)

Ouvrir `examples/desktop.html` puis `examples/web.html`, lecteur d'écran actif, souris débranchée :

1. Tab depuis le haut : chaque arrêt est annoncé avec un nom clair, en français ; le Dock, la barre d'outils, les onglets et le sélecteur segmenté ne coûtent qu'un arrêt Tab chacun (flèches à l'intérieur).
2. Menu « Fichier » : Entrée l'ouvre, flèches et première lettre fonctionnent, Échap le ferme et le focus revient sur « Fichier ».
3. Ctrl K : la palette s'ouvre, le champ est annoncé comme liste déroulante, chaque flèche annonce l'option active, Entrée exécute, Échap ferme.
4. Bouton supprimer : la boîte de dialogue est annoncée avec sa question ; Tab reste dedans ; Échap ferme et rend le focus.
5. Notification : elle est lue sans déplacer le focus ; une erreur est lue immédiatement.
6. Formulaire du site : envoyer vide ; chaque champ en erreur annonce son message « [err] … ».
7. Vue d'ensemble des titres et des zones (H / D sous Orca, rotor sous VoiceOver) : la structure est lisible.

## Statuts

Toujours un mot ou un préfixe en plus de la couleur : `[ok]`, `[warn]`, `[info]`, `[err]`. Succès (vert) et erreur (rouge-orangé) diffèrent aussi en clarté.

## Clavier et focus

- `focus-ring` (anneau néon plein) sur tout élément focusable, sans exception.
- `CommandPalette` : flèches + Entrée ; `Dialog` : Échap ; `IconButton` exige un `label`.

## Mouvement

- Seule animation permanente : le curseur `▋` du `Terminal`.
- `prefers-reduced-motion: reduce` coupe le curseur, les skeletons, la barre indéterminée et le spinner.
- Pas de pluie de code animée dans une interface.

## Texte

- Corps 16/26, lignes ≤ 72 caractères.
- Icônes en multiples de 12 px uniquement (sinon les pixels bavent).
