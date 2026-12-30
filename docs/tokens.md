# Tokens

> Généré par `scripts/build.py` depuis `tokens/tokens.json`. Ne pas éditer à la main.

## Couleurs et ombres

| token | dark | hc | light | kawaii | usage |
|---|---|---|---|---|---|
| `--bg-000` | `#0a0d0b` | `#000000` | `#eaefe9` | `#0d0a10` | Deepest ground: terminal panes, code blocks, the area behind the page shell. |
| `--bg-100` | `#0e120f` | `#050705` | `#f5f8f4` | `#120d16` | Page background. Near-black with a faint green cast, never pure #000. |
| `--bg-200` | `#151a16` | `#0d110e` | `#ffffff` | `#1a1320` | Raised surfaces: panels, cards, menus, inputs. |
| `--bg-300` | `#1d241e` | `#161c17` | `#e0e8df` | `#241a2c` | Hover and pressed rows, active tab, the lowest ground any text sits on. |
| `--selection` | `#173d12` | `#123a0e` | `#d2f0c9` | `#3d1530` | Selected rows and text selection. ink and neon both read on it (8.6:1, 7.4:1). |
| `--line` | `#283129` | `#7d907f` | `#ccd6cb` | `#2f2436` | Hairlines and dividers between surfaces. Decorative in Dark; in High contrast it reaches 5:1 so surfaces are set apart by borders, not shade alone. |
| `--line-strong` | `#5f7261` | `#a3b5a5` | `#6c7f6e` | `#7a6585` | Control borders (inputs, secondary buttons, checkboxes): 3:1 or more on bg-000 to bg-300. |
| `--ink` | `#cfdccf` | `#f0f7f0` | `#1c241d` | `#ecdcea` | Body text: soft phosphor white. 11:1 or more on bg-000 to bg-300. The default for every paragraph. |
| `--ink-strong` | `#eaf2ea` | `#ffffff` | `#0b100c` | `#fff0fa` | Headings and emphasised words on bg-000 to bg-300. |
| `--ink-muted` | `#9cae9e` | `#c2d0c3` | `#4a5c4c` | `#b8a3b8` | Secondary text, metadata, timestamps, placeholders, comments in code. 7.5:1 or more on bg-000 to bg-200, 6.8:1 on bg-300 (Dark); 10.8:1 or more (High contrast). |
| `--ink-muted-glass` | `#b0c1b2` | `#c2d0c3` | `#4a5c4c` | `#cbb8cb` | ink-muted as used on glass (applied automatically inside .ck-glass). Keeps 4.8:1 or more even when a white, yellow or neon area sits behind the glass (Dark); same as ink-muted in Light and High contrast. |
| `--neon` | `#3be81a` | `#4dff2b` | `#156b08` | `#ff6fb5` | The brand green from the profile pictures. Accents only: links, the prompt sign, cursor, focus ring, primary button fill, active indicators, success. Never for paragraphs. 9.6:1 or more on bg-000 to bg-300. Light: #156b08, a deep phosphor green that keeps 5.3:1 or more as text; the bright #3be81a is too pale on paper. |
| `--neon-soft` | `#a8f59a` | `#c4ffb8` | `#0f5a04` | `#ffb3d9` | Link hover and visited-free highlight text; a calmer green for longer accent runs (12:1 or more on all grounds). |
| `--on-neon` | `#0a0d0b` | `#000000` | `#ffffff` | `#12080f` | Text and icons on a neon fill (primary button). 11.8:1. Light: white on the deep green (6.7:1). |
| `--bot` | `#f84818` | `#ff6a45` | `#c7380c` | `#ff3b5c` | Bot red-orange from the bot avatar's keys, kept exact. Fills, icons, borders and badges for anything said or done by a bot, and errors/danger. For TEXT use bot-text. |
| `--bot-text` | `#ff6a45` | `#ff8f70` | `#b3320a` | `#ff7088` | Bot and error TEXT on every ground: 5.6:1 or more on bg-000 to bg-300 (Dark), 7.7:1 or more (High contrast). |
| `--bot-text-glass` | `#ffa58c` | `#ff8f70` | `#a82d08` | `#ffa3b3` | bot-text as used on glass (applied automatically inside .ck-glass: destructive menu items, error toasts). 4.8:1 or more over any backdrop. |
| `--on-bot` | `#0a0d0b` | `#000000` | `#ffffff` | `#12080f` | Text on a bot fill (destructive button, bot badge). 5.5:1. Light: white (5.3:1). |
| `--py-yellow` | `#ffd43b` | `#ffd43b` | `#7a5c00` | `#ffe08a` | Python yellow from the header. Warnings, Python-related tags, highlighted search matches. 11:1 or more on all grounds. Light: #7a5c00 (dark ochre) so warnings stay readable on paper. |
| `--py-blue` | `#4b8bbe` | `#6aa6d8` | `#306998` | `#9b7bff` | Python blue from the header, kept exact. Info fills, icons, borders, Python tags. For TEXT use py-blue-text. |
| `--py-blue-text` | `#6aa6d8` | `#8fc2ec` | `#2b5f8c` | `#c3adff` | Info and secondary-link TEXT on every ground: 6:1 or more (Dark), 9:1 or more (High contrast). |
| `--glass-fill` | `rgba(22, 28, 23, 0.8)` | `rgba(13, 17, 14, 0.94)` | `rgba(255, 255, 255, 0.85)` | `rgba(26, 19, 32, 0.86)` | Tint of every glass surface (Glass, NavBar, Toolbar, Sidebar, Dock, Menu, Toast, Dialog). 80% opaque: ink keeps 6.4:1 or more even over a pure white or neon area behind (7.7:1 typical); 94% in High contrast. Light: 85% white; ink keeps 11:1 even over black content behind. Kawaii: 86%, for the pink accent to keep 4.5:1 over white content behind. |
| `--glass-fill-lite` | `rgba(21, 26, 22, 0.94)` | `rgba(13, 17, 14, 0.97)` | `rgba(255, 255, 255, 0.95)` | `rgba(24, 18, 30, 0.94)` | Fill of .ck-glass-lite: glass look (rim, sheen, shadow) without the blur, for large or numerous surfaces. Almost opaque, so text keeps its solid-ground contrast. |
| `--glass-fill-hover` | `rgba(40, 50, 42, 0.78)` | `rgba(29, 36, 30, 0.96)` | `rgba(255, 255, 255, 0.95)` | `rgba(48, 34, 58, 0.78)` | Hover state of glass buttons. |
| `--glass-edge` | `rgba(207, 220, 207, 0.16)` | `rgba(207, 220, 207, 0.55)` | `rgba(28, 36, 29, 0.14)` | `rgba(255, 179, 217, 0.18)` | 1px rim and inner separators of glass surfaces. Decorative in Dark; a real 3:1 boundary in High contrast. |
| `--glass-sheen` | `rgba(255, 255, 255, 0.07)` | `rgba(255, 255, 255, 0)` | `rgba(255, 255, 255, 0.7)` | `rgba(255, 255, 255, 0.08)` | Top-down specular highlight that gives glass its liquid look. Off in High contrast. |
| `--hover-tint` | `rgba(207, 220, 207, 0.08)` | `rgba(207, 220, 207, 0.14)` | `rgba(28, 36, 29, 0.06)` | `rgba(255, 179, 217, 0.08)` | Hover fill of rows and links on glass (nav links, sidebar items, window controls, dock tiles). |
| `--hover-tint-strong` | `rgba(207, 220, 207, 0.12)` | `rgba(207, 220, 207, 0.2)` | `rgba(28, 36, 29, 0.1)` | `rgba(255, 179, 217, 0.13)` | Resting fill of dock tiles and stronger hover. |
| `--scrim` | `rgba(5, 7, 5, 0.55)` | `rgba(0, 0, 0, 0.75)` | `rgba(20, 30, 20, 0.35)` | `rgba(8, 4, 10, 0.6)` | Overlay behind dialogs and the command palette. |
| `--field-on-glass` | `rgba(10, 13, 11, 0.55)` | `rgba(0, 0, 0, 0.8)` | `rgba(255, 255, 255, 0.9)` | `rgba(13, 10, 16, 0.55)` | Background of a search field sitting on glass. |
| `--wall-dot` | `rgba(207, 220, 207, 0.1)` | `rgba(207, 220, 207, 0.1)` | `rgba(28, 36, 29, 0.12)` | `rgba(255, 179, 217, 0.12)` | Dot grid of the ck-wall backdrop. |
| `--focus-ring` | `0 0 0 2px #3be81a` | `0 0 0 3px #4dff2b` | `0 0 0 2px #156b08` | `0 0 0 2px #ff6fb5` | Keyboard focus on every interactive element: a solid 2px neon ring, 9.6:1 or more on every ground. High contrast: 3px. |
| `--glow` | `0 0 12px rgba(59, 232, 26, 0.35)` | `none` | `0 0 12px rgba(21, 107, 8, 0.25)` | `0 0 12px rgba(255, 111, 181, 0.4)` | Phosphor glow. Only on the active/primary element of a view (primary button hover, live cursor). Never on text blocks. Off in High contrast. |
| `--glass-shadow` | `0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.1)` | `0 8px 32px rgba(0, 0, 0, 0.6)` | `0 8px 32px rgba(20, 40, 20, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9)` | `0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)` | Lift and inner top light of glass surfaces. The only drop shadow in the system. |
| `--ansi-black` | `#0a0d0b` | `#000000` | `#1c241d` | `#0d0a10` |  |
| `--ansi-red` | `#ff6a45` | `#ff8f70` | `#b3320a` | `#ff7088` |  |
| `--ansi-green` | `#3be81a` | `#4dff2b` | `#156b08` | `#7ee8b0` |  |
| `--ansi-yellow` | `#ffd43b` | `#ffd43b` | `#7a5c00` | `#ffe08a` |  |
| `--ansi-blue` | `#6aa6d8` | `#8fc2ec` | `#2b5f8c` | `#8fb5ff` |  |
| `--ansi-magenta` | `#d38cf0` | `#e5a8ff` | `#8a3fa8` | `#ff6fb5` |  |
| `--ansi-cyan` | `#5fd7c7` | `#7ff0e0` | `#0d6b63` | `#8ff0e8` |  |
| `--ansi-white` | `#cfdccf` | `#f0f7f0` | `#4a5c4c` | `#ecdcea` |  |
| `--ansi-bright-black` | `#6f8571` | `#a3b5a5` | `#56685a` | `#7d6a84` |  |
| `--ansi-bright-red` | `#ffa58c` | `#ffb8a3` | `#8f2808` | `#ffa3b3` |  |
| `--ansi-bright-green` | `#a8f59a` | `#c4ffb8` | `#0f5a04` | `#b5f5d2` |  |
| `--ansi-bright-yellow` | `#ffe58a` | `#ffe88f` | `#5e4700` | `#fff0b8` |  |
| `--ansi-bright-blue` | `#9cc7ec` | `#b9daf5` | `#1f4a6e` | `#bcd2ff` |  |
| `--ansi-bright-magenta` | `#e7bdf8` | `#f1d0ff` | `#6e2f87` | `#ffb3d9` |  |
| `--ansi-bright-cyan` | `#a3ebe0` | `#b8f7ee` | `#09544e` | `#c2fbf6` |  |
| `--ansi-bright-white` | `#eaf2ea` | `#ffffff` | `#0b100c` | `#fff0fa` |  |

## Espacements, rayons, flou, polices

| token | valeur | usage |
|---|---|---|
| `--space-1` | `4px` | Icon-to-text gap, tag padding (vertical). |
| `--space-2` | `8px` | Button padding (vertical), gaps inside a row of controls. |
| `--space-3` | `16px` | Panel and card padding, gaps between stacked fields. |
| `--space-4` | `24px` | Gap between panels. |
| `--space-5` | `40px` | Gap between page sections. |
| `--radius-0` | `0px` | Terminal panes, code blocks, tables, the page shell. |
| `--radius-sm` | `2px` | Buttons, inputs, tags. |
| `--radius-md` | `4px` | Solid content containers: cards, alerts. The largest radius for anything that is not glass. |
| `--radius-lg` | `12px` | Glass that floats close to content: menus, toasts, tooltips, sidebar items, dock tiles. |
| `--radius-xl` | `20px` | Large glass: windows, dialogs, command palette, floating sidebar, dock. |
| `--radius-pill` | `999px` | Glass bars and controls: NavBar, Toolbar, SegmentedControl, glass buttons, search fields, switches, avatars. |
| `--blur-glass` | `24px` | backdrop-filter blur of every glass surface (with saturate 140%). |
| `--font-mono` | `"JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace` |  |
| `--font-prose` | `"Atkinson Hyperlegible Next", "Noto Sans", system-ui, -apple-system, "Segoe UI", sans-serif` |  |

## Styles de texte

Classe utilitaire `ck-t-<nom>` dans `tokens.css`.

| style | taille / interligne | graisse | usage |
|---|---|---|---|
| `display` | 40px / 48px | 700 | Page titles and hero lines. One per page. |
| `h1` | 28px / 36px | 700 | Section titles. |
| `h2` | 20px / 28px | 600 | Sub-sections, panel titles. |
| `h3` | 16px / 24px | 600 | Card titles, group labels inside panels. |
| `body` | 16px / 26px | 400 | All running text. Keep lines at 72 characters or fewer. |
| `small` | 13px / 20px | 400 | Metadata, captions, help text, table cells in dense views. |
| `code` | 15px / 24px | 400 | Code blocks and terminal output, on bg-000. |
| `label` | 12px / 16px | 600 | Uppercase labels, tags, table headers. Not for buttons (sentence case, 14px 600). |
| `prose-lead` | 20px / 32px | 400 | Chapeau d'un article ou d'une page de doc, une fois, sous le titre. |
| `prose-body` | 17px / 28px | 400 | Texte long uniquement (articles, documentation, notes de plus de trois paragraphes), dans un conteneur ck-prose de 68ch maximum. |
| `prose-small` | 15px / 24px | 400 | Légendes et notes de bas de page dans un texte long. |
