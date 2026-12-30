# clem2k-ui


Le design system **clem2k** en kit réutilisable : esthétique terminal / Matrix **lisible d'abord**, chrome en verre façon Liquid Glass, une police mono pour l'interface, une police de lecture pour les textes longs, des icônes pixel.

![règle d'or](https://img.shields.io/badge/r%C3%A8gle-ce%20qui%20flotte%20%3D%20verre%20et%20arrondi%2C%20ce%20qui%20est%20pos%C3%A9%20%3D%20opaque%20et%20carr%C3%A9-3be81a?labelColor=0e120f)

| | |
|---|---|
| Tokens | 4 thèmes (`dark` par défaut, `light`, `hc` haut contraste, `kawaii` pastel goth avec sa mascotte chauve-souris) + `auto` qui suit le système, couleurs, typo, espacements, rayons, verre |
| CSS | `dist/clem2k.css` = tokens + styles des composants, classes `ck-` utilisables sans React |
| Vanilla | les mêmes 48 composants sans React : HTML + éléments `<ck-*>`, 10 Kio gzip, sans dépendance ; mêmes pixels et même accessibilité que React (vérifié en CI) |
| Mobile | adaptations tactiles intégrées (zones de 48, champs à 16px, tailles en `rem`, `hc` quand le système demande plus de contraste, toasts au-dessus de la barre du bas) et composants de téléphone `TabBar`, `Chip`, `List`, `Fab`, `Sheet` : [docs/mobile.md](docs/mobile.md) |
| React 18 | 48 composants web + desktop (`NavBar`, `Hero`, `Window`, `Sidebar`, `Dock`, `CommandPalette`…) en ES module ou script global ; comportement clavier et lecteurs d'écran par [React Aria](https://react-spectrum.adobe.com/react-aria/) ; testés (Vitest + axe-core) |
| Tailwind | preset branché sur les variables CSS |
| Autres langages | tokens en Rust, Go, Swift, Kotlin, Java, Dart, C#/.NET (+ XAML), PHP, Ruby, Lua, C ; SCSS, Less, GTK, W3C Design Tokens, palettes GIMP/Adobe |
| Éditeurs et terminaux | VS Code (`.vsix`), Neovim, Vim, Alacritty, Kitty, WezTerm, Ghostty, foot, Konsole, iTerm2, Windows Terminal, GNOME Terminal, Xresources |
| Python | paquet `clem2k_ui` : FastAPI/Starlette, Flask, PySide/PyQt (QSS dark/light/hc), Rich, Textual |
| Polices | JetBrains Mono (interface ; latin, cyrillique, grec, vietnamien), Atkinson Hyperlegible Next (texte long, + Noto Sans hors alphabets latins), hébergées dans `dist/fonts/`, licence OFL |
| Icônes | 71 icônes pixel 12×12 en SVG (`currentColor`) + sprite |
| Logo | buste à cravate néon, favicon `.ico`, apple-touch-icon |
| Claude | skill `clem2k-design` pour que Claude applique le système partout |

## Démarrage rapide

### HTML statique / n'importe quel site

```html
<html data-theme="dark">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/clem2k/clem2k-ui@v0.14.2/dist/clem2k.css">
<button class="ck-btn ck-btn-primary">Déployer</button>
```

(Le CDN jsDelivr ne marche que si le dépôt est public ; sinon copie `dist/` dans ton projet ou sers-le depuis VISION. Garde `dist/fonts/` à côté de `clem2k.css` : les polices sont chargées en relatif.)

### Sans React (pages statiques, Jinja, htmx)

```html
<link rel="stylesheet" href="dist/clem2k.css">
<script src="dist/clem2k-vanilla.js" defer></script>

<ck-tabs label="Vues"><ck-tab value="logs" label="logs">…</ck-tab><ck-tab value="conf" label="réglages">…</ck-tab></ck-tabs>
<button class="ck-btn ck-btn-danger" data-ck-dialog="del">Supprimer</button>
<ck-dialog id="del" role="alertdialog" heading="Supprimer bot-sentinel ?"><p>Définitif.</p>
  <div slot="actions"><button class="ck-btn ck-btn-secondary" data-ck-close>Annuler</button></div></ck-dialog>
```

Tous les composants et leurs attributs : **[docs/vanilla.md](docs/vanilla.md)**.

### React / Vite / Next

```bash
npm i github:clem2k/clem2k-ui#v0.14.2
```

```jsx
import "clem2k-ui/clem2k.css";
import { NavBar, Hero, Button } from "clem2k-ui";

<Button variant="primary" icon="play">Déployer</Button>
```

### Python

```bash
pip install "clem2k-ui[fastapi] @ git+https://github.com/clem2k/clem2k-ui@v0.14.2"
```

```python
import clem2k_ui
clem2k_ui.mount(app, "/clem2k", templates=templates)   # FastAPI : puis {{ clem2k_head() }} dans le <head>
clem2k_ui.apply_qt(qapp)                                # PySide6 / PyQt6
console = Console(theme=clem2k_ui.rich_theme())         # Rich : [ok] [warn] [info] [err]
```

Tous les cas (Flask, Django, Tailwind, Tauri/Electron, Textual, sous-module git…) : **[docs/integration.md](docs/integration.md)**.

## Exemples

Ouvre-les directement dans un navigateur :

- [`examples/web.html`](examples/web.html) : page d'accueil (NavBar en verre, Hero, cartes, terminal, formulaire, footer, bascule de thème dark / light / hc).
- [`examples/desktop.html`](examples/desktop.html) : app desktop (Window, Sidebar, Toolbar, Tabs, Table, StatusBar, Dock, Ctrl K, Dialog, Toast).
- [`examples/vanilla.html`](examples/vanilla.html) : la page web sans React (même rendu au pixel près que `web.html`).
- [`examples/html-only.html`](examples/html-only.html) : les classes seules, sans aucun script.
- [`examples/fastapi/`](examples/fastapi) et [`examples/pyside/`](examples/pyside).

## Documentation

| doc | contenu |
|---|---|
| [docs/brand.md](docs/brand.md) | la charte : principes, couleur, typo, verre, logo, icônes, ton |
| [docs/tokens.md](docs/tokens.md) | tous les tokens et leurs valeurs (généré) |
| [docs/icons.md](docs/icons.md) | les icônes pixel, avec aperçu (généré) |
| [docs/components.md](docs/components.md) | les 48 composants : quand les utiliser, props, à faire / à éviter |
| [docs/integration.md](docs/integration.md) | intégrer le kit dans chaque type de projet |
| [docs/accessibility.md](docs/accessibility.md) | contrastes, verre, mouvement, clavier |
| [docs/claude.md](docs/claude.md) | le skill Claude et le snippet `CLAUDE.md` pour tes projets |
| [docs/performance.md](docs/performance.md) | poids du JS, coût mesuré du verre |
| [docs/vanilla.md](docs/vanilla.md) | la version sans React : installation, chaque composant, parité avec React |
| [docs/mobile.md](docs/mobile.md) | téléphone et tactile : ce que le kit adapte tout seul, composants de téléphone, ce qui reste à l'app |
| [docs/packages.md](docs/packages.md) | les paquets de chaque release, langage par langage |
| [docs/maintenance.md](docs/maintenance.md) | modifier les tokens, rebuild, CI, versions, export du design system |

## Structure

```
tokens/tokens.json      source unique des valeurs
src/                    styles (clem2k.css), composants (js/), types, grilles des icônes
scripts/build.py        tokens, CSS, QSS, icônes, docs/tokens.md (Python standard, zéro dépendance)
scripts/build-js.mjs    composants → dist/clem2k.mjs, dist/clem2k.js (React) et dist/clem2k-vanilla.(m)js (esbuild)
tests/                  Vitest + axe-core + lecteur d'écran virtuel, types, captures et parité React ⇄ vanilla (Playwright)
design-system/          aperçus (React) et leurs jumeaux vanilla, index du design system Claude
.gitlab-ci.yml          CI GitLab : contrastes, build à jour, tests, paquet Python, export
dist/                   fichiers à consommer (versionnés, ne pas éditer)
assets/logo/            logo, favicon, ico
fonts/                  polices auto-hébergées (woff2, + woff pour Qt) et leurs licences OFL
python/clem2k_ui/       paquet Python
skills/clem2k-design/   skill Claude
examples/               démos web, desktop, HTML pur, FastAPI, PySide
docs/                   documentation
```

## Dépôts

Deux dépôts synchronisés : GitLab (instance perso, avec la CI) et GitHub (miroir, sans GitHub Actions). Chaque version est poussée sur les deux, tags compris.

## Marque

« clem2k » s'écrit toujours en minuscules. clem2k est une marque déposée : le logo et le nom ne sont pas réutilisables hors des projets de clem2k. Aucune licence open source n'est appliquée au dépôt pour l'instant.
