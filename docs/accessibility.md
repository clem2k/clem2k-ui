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

- `scripts/check_contrast.py` : 216 couples (fonds pleins dans les 3 thèmes + texte sur verre au-dessus de 5 fonds extrêmes).
- Tests Vitest + axe-core : rôles, noms accessibles, focus (Dialog, Menu, Tabs, palette, Tooltip, Toolbar, validation des champs, notifications).
- Instantanés d'arbre d'accessibilité Playwright (`tests/visual/aria.spec.mjs`) : ce qu'un lecteur d'écran reçoit pour 13 composants clés ; toute régression de rôle, de nom ou d'état fait échouer la CI.
- Reste manuel : un passage avec un vrai lecteur d'écran (Orca sur Ubuntu, VoiceOver sur Mac) avant une version majeure.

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
