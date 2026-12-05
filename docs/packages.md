# Paquets et formats

Chaque version (`vX.Y.Z`) est publiée en **release sur GitLab et sur GitHub**, avec les mêmes fichiers et un `SHA256SUMS`. Sur GitLab, les paquets sont aussi dans les registres du projet (npm, PyPI, NuGet, générique). Tout est produit par `scripts/package.sh` à partir de `tokens/tokens.json` et du code du kit ; le job CI `release` le lance sur chaque tag.

## Fichiers d'une release

| fichier | pour | contenu |
|---|---|---|
| `clem2k-ui-X.tgz` | npm (JS, TS, React, CSS) | tout le kit web : CSS, React, vanilla, tokens, icônes, polices, preset Tailwind |
| `clem2k_ui-X-py3-none-any.whl`, `clem2k_ui-X.tar.gz` | Python | paquet `clem2k_ui` (FastAPI, Flask, Django, Qt, Rich, Textual) avec le kit web embarqué |
| `clem2k-X.crate` | Rust | crate `clem2k` : thèmes, palette terminal, espacements, polices |
| `clem2k-X.gem` | Ruby | gem `clem2k` |
| `clem2k-tokens-X.jar` | Java, Kotlin, Android | classe `io.clem2k.Clem2kTokens` (+ sources, pom) |
| `Clem2k.Tokens.X.nupkg` | C#, .NET (WPF, WinUI, Avalonia, MAUI) | `Clem2k.Tokens.cs` + dictionnaires XAML par thème |
| `clem2k-theme-X.vsix` | VS Code | thèmes clem2k Dark, Light, High Contrast |
| `clem2k-dart-X.tar.gz` | Dart, Flutter | package `clem2k` |
| `clem2k-go-X.zip`, `clem2k-swift-X.zip`, `clem2k-kotlin-X.zip`, `clem2k-php-X.zip`, `clem2k-lua-X.zip`, `clem2k-c-X.zip`, `clem2k-dotnet-X.zip`, `clem2k-java-X.zip` | sources par langage | à copier dans un projet sans gestionnaire de paquets |
| `clem2k-terminal-themes-X.zip` | terminaux | Alacritty, Kitty, WezTerm, Ghostty, foot, Xresources (xterm, urxvt, st), Konsole, iTerm2, Windows Terminal, GNOME Terminal (script) |
| `clem2k-vim-X.zip` | Neovim, Vim | `colors/clem2k.lua`, `colors/clem2k.vim` (sombre ou clair selon `background`) |
| `clem2k-tokens-X.zip` | outils de design, build | tokens DTCG (Figma Tokens Studio, Style Dictionary), SCSS, Less, JS/TS, GTK, palettes GIMP et Adobe, CSS, QSS |
| `clem2k-web-X.zip` | sites statiques sans npm | CSS, React, vanilla, icônes, polices, logo |
| `clem2k-icons-X.zip` | partout | les icônes pixel en SVG + sprite |

## Installer, langage par langage

Les commandes utilisent GitHub (miroir) ; remplace par le dépôt GitLab sur le réseau local.

| langage | installation | usage |
|---|---|---|
| JavaScript / TypeScript | `npm i github:clem2k/clem2k-ui#vX.Y.Z` ou le `.tgz` de la release | `import { tokens } from "clem2k-ui/tokens"` ; composants : `clem2k-ui`, `clem2k-ui/vanilla` |
| CSS / SCSS / Less | `dist/clem2k.css` ; `@use "clem2k-ui/dist/tokens/tokens" as ck;` ; `@import "…/tokens.less";` | variables `--neon`… ; `ck.$ck-dark-neon`, `map.get(ck.$ck-themes, dark)` |
| Python | `pip install "clem2k-ui @ git+https://github.com/clem2k/clem2k-ui@vX.Y.Z"` ou la roue | `clem2k_ui.tokens("dark")`, `clem2k_ui.ansi("dark")`, `apply_qt`, `rich_theme`, `mount`… |
| Rust | `clem2k = { git = "https://github.com/clem2k/clem2k-ui", tag = "vX.Y.Z" }` (la crate est dans `packages/rust`) | `clem2k::DARK.neon.css`, `clem2k::theme("light")` |
| Go | `go get github.com/clem2k/clem2k-ui/packages/go@vX.Y.Z` (tag `packages/go/vX.Y.Z`) | `clem2k.Dark.Neon.CSS`, `clem2k.Themes["hc"]` |
| Swift / SwiftUI | Swift Package Manager : `https://github.com/clem2k/clem2k-ui`, version `X.Y.Z` | `Clem2k.dark.neon.color` |
| Kotlin / Compose | `clem2k-tokens-X.jar` ou `packages/kotlin/Clem2k.kt` | `Color(Clem2k.Dark.neon)` |
| Java / Android | `clem2k-tokens-X.jar` | `Clem2kTokens.Dark.NEON` (int ARGB) |
| Dart / Flutter | `clem2k: { git: { url: https://github.com/clem2k/clem2k-ui, path: packages/dart, ref: vX.Y.Z } }` | `Clem2k.dark.neon` (`Color`) |
| C# / .NET | `dotnet add package Clem2k.Tokens --source <registre NuGet GitLab>` ou le `.nupkg` | `Tokens.Dark.Neon.Argb` ; `<ResourceDictionary Source="Clem2k.Dark.xaml"/>` |
| PHP | `composer.json` → dépôt `vcs` + `packages/php`, ou le zip | `\Clem2k\Tokens::theme('dark')['neon']` |
| Ruby | `gem install clem2k-X.gem` | `Clem2k::DARK["neon"]` |
| Lua | `packages/lua/clem2k.lua` (rockspec fourni) | `require("clem2k").dark.neon` |
| C / C++ | `packages/c/clem2k_tokens.h` | `CK_DARK_NEON` (ARGB), `CK_SPACE_3` |
| GTK / libadwaita | `dist/tokens/gtk-dark.css` dans ton `Gtk.CssProvider` | `@ck_neon`, et les couleurs nommées d'Adwaita (`accent_bg_color`…) |
| Figma, Penpot, Style Dictionary | `dist/tokens/tokens.dtcg.json` (format W3C Design Tokens) | |
| GIMP, Inkscape, Krita / Adobe, Affinity | `dist/tokens/clem2k.gpl` / `dist/tokens/clem2k.ase` | |

## Palette terminal

Les thèmes de terminal, d'éditeur et `clem2k_ui.ansi()` utilisent la palette 16 couleurs `ansi` de `tokens/tokens.json` (variables CSS `--ansi-red`…). Toutes les couleurs sauf le noir dépassent 4.5:1 sur `bg-100` (7:1 en `hc`), vérifié par `scripts/check_contrast.py`. Magenta et cyan n'existent que là : l'interface n'en utilise pas.

## Publier

1. `npm run build` (régénère `dist/`, `dist/tokens/`, `packages/`, `Package.swift`), commit.
2. `scripts/release-dry-run.sh` : le job de release rejoué en local dans la même image (aucune publication).
3. Tag `vX.Y.Z` (et `packages/go/vX.Y.Z` pour Go), push sur GitLab puis GitHub, tags compris.
4. Le job CI `release` (sur le tag) construit les paquets, les publie dans les registres GitLab et crée la release GitLab.
5. `GITLAB_TOKEN=… scripts/publish-github.sh X.Y.Z` (machine connectée avec `gh`) : même release sur GitHub, mêmes fichiers (sommes vérifiées). Pas de GitHub Actions.
