# clem2k-ui — notes pour Claude

Dépôt du kit du design system clem2k (voir README.md).

- Source unique des valeurs : `tokens/tokens.json`. Ne jamais éditer `dist/` ni `docs/tokens.md` : lancer `python3 scripts/build.py`.
- Sources : `src/clem2k.css`, `src/clem2k.js` (script classique, `window.React`, pas d'`import`, pas de `</script` littéral), `src/clem2k.d.ts`, `src/icons.json`.
- Toute modification de couleur doit respecter `docs/accessibility.md` (4.5:1 texte, 3:1 bordures/icônes, 7:1 en `hc`, dans les quatre thèmes : dark, light, hc, kawaii).
- Version vanilla (`src/vanilla/`, `dist/clem2k-vanilla.js`) : toute modification d'un composant React, de son aperçu ou du CSS se reporte dans la version vanilla, son jumeau `design-system/previews-vanilla/<Nom>.html` et `docs/vanilla.md`, dans le même commit ; `tests/visual/vanilla.spec.mjs` exige mêmes pixels et même arbre d'accessibilité.
- Après un changement : rebuild, ouvrir `examples/*.html` en dark et hc, mettre à jour `docs/components.md` et `CHANGELOG.md`.
- Ce dépôt est la seule source de vérité. Le design system Claude (https://claude.ai/artifact/B7erxb7Ut5e5Zp2fREiDFH) est généré par `scripts/export_design_system.py` ; ne jamais l'éditer directement (`docs/maintenance.md`).
- Avant de commiter : `python3 scripts/check_contrast.py`, `npm run build`, `npm test`, et `npm run test:visual:docker` si le rendu change (références à régénérer avec `npm run test:visual:update` quand le changement est voulu). `scripts/ci-local.sh` rejoue toute la CI GitLab en local.
- Deux dépôts à garder synchronisés : le GitLab maison (`origin` dans le clone de VIPER, http://192.168.1.69:9080/clem2k/clem2k-ui, avec la CI) et GitHub (`github`, miroir). clem2k-ui est l'un des seuls projets qui vont aussi sur GitHub (Clem, 30/12/2026) : toujours pousser sur les deux, tags et releases compris (`scripts/publish-github.sh`). Interdit : GitHub Actions ou toute action lancée côté GitHub ; la CI et les pipelines, c'est sur GitLab.
- Langue : documentation et UI en français, tutoiement. « clem2k » toujours en minuscules.
