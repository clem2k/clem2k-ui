#!/usr/bin/env bash
# Build every release package of clem2k-ui into build/packages/ (see docs/packages.md).
#   scripts/package.sh            run after `npm run build` (dist/ and packages/ up to date)
# Each ecosystem's package is built with its own tool when it is installed (cargo, gem, javac, npx for the
# VS Code .vsix); otherwise that package is skipped with a message. The release CI job has all of them.
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(node -p 'require("./package.json").version')
OUT="$PWD/build/packages"
rm -rf "$OUT" && mkdir -p "$OUT"
TMP=$(mktemp -d)
have() { command -v "$1" >/dev/null 2>&1; }
skip() { echo "  (sauté : $1)"; }
step() { echo "== $*"; }

step "npm      clem2k-ui-$V.tgz"
npm pack --silent --pack-destination "$OUT" >/dev/null

step "Python   wheel + sdist"
if (cd /tmp && python3 -c "import build") 2>/dev/null; then (R=$PWD; cd /tmp && python3 -m build --wheel --outdir "$OUT" "$R" >/dev/null && python3 -m build --sdist --outdir "$OUT" "$R" >/dev/null); else skip "pip install build"; fi

step "Rust     clem2k-$V.crate"
if have cargo; then
  (cd packages/rust && cargo package --quiet --allow-dirty --no-verify --target-dir "$TMP/cargo")
  cp "$TMP/cargo/package/clem2k-$V.crate" "$OUT/"
else skip "cargo absent"; fi

step "Ruby     clem2k-$V.gem"
if have gem; then (cd packages/ruby && gem build --silent clem2k.gemspec -o "$OUT/clem2k-$V.gem" >/dev/null); else skip "gem absent"; fi

step "Java     clem2k-tokens-$V.jar"
if have javac && have jar; then
  mkdir -p "$TMP/jar/META-INF/maven/io.clem2k/clem2k-tokens"
  javac -encoding UTF-8 --release 8 -nowarn -d "$TMP/jar" packages/java/src/main/java/io/clem2k/Clem2kTokens.java 2>/dev/null \
    || javac -encoding UTF-8 -d "$TMP/jar" packages/java/src/main/java/io/clem2k/Clem2kTokens.java
  cp packages/java/src/main/java/io/clem2k/Clem2kTokens.java "$TMP/jar/io/clem2k/"
  cp packages/java/pom.xml "$TMP/jar/META-INF/maven/io.clem2k/clem2k-tokens/pom.xml"
  jar --create --file "$OUT/clem2k-tokens-$V.jar" -C "$TMP/jar" .
else skip "JDK absent"; fi

step ".NET     Clem2k.Tokens.$V.nupkg"
python3 - "$V" "$OUT" <<'PY'
import sys, zipfile
v, out = sys.argv[1], sys.argv[2]
nuspec = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://schemas.microsoft.com/packaging/2013/05/nuspec.xsd">
  <metadata>
    <id>Clem2k.Tokens</id><version>{v}</version><authors>clem2k</authors>
    <description>clem2k design tokens: C# constants and XAML resource dictionaries (dark, light, high contrast).</description>
    <projectUrl>https://github.com/clem2k/clem2k-ui</projectUrl><tags>design-tokens theme clem2k</tags>
    <contentFiles>
      <files include="cs/any/Clem2k.Tokens.cs" buildAction="Compile" />
      <files include="any/any/*.xaml" buildAction="None" copyToOutput="true" />
    </contentFiles>
  </metadata>
</package>'''
ct = '''<?xml version="1.0" encoding="utf-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />
<Default Extension="nuspec" ContentType="application/octet" /><Default Extension="cs" ContentType="application/octet" />
<Default Extension="xaml" ContentType="application/octet" /><Default Extension="md" ContentType="application/octet" /></Types>'''
rels = '''<?xml version="1.0" encoding="utf-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Type="http://schemas.microsoft.com/packaging/2010/07/manifest" Target="/Clem2k.Tokens.nuspec" Id="R1" /></Relationships>'''
with zipfile.ZipFile(f"{out}/Clem2k.Tokens.{v}.nupkg", "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("Clem2k.Tokens.nuspec", nuspec)
    z.writestr("[Content_Types].xml", ct)
    z.writestr("_rels/.rels", rels)
    z.write("packages/dotnet/Clem2k.Tokens.cs", "contentFiles/cs/any/Clem2k.Tokens.cs")
    for th in ("Dark", "Light", "Hc"):
        z.write(f"packages/dotnet/Clem2k.{th}.xaml", f"contentFiles/any/any/Clem2k.{th}.xaml")
    z.write("packages/dotnet/README.md", "README.md")
PY

step "VS Code  clem2k-theme-$V.vsix"
if [ "${CK_NO_NETWORK:-}" != 1 ] && (cd packages/themes/vscode && npx --yes @vscode/vsce@3 package --no-dependencies --skip-license -o "$OUT/clem2k-theme-$V.vsix" >/dev/null 2>"$TMP/vsce.log"); then :
else skip "vsce indisponible ($(tail -1 "$TMP/vsce.log" 2>/dev/null))"; fi

step "Dart     clem2k-dart-$V.tar.gz"
tar -czf "$OUT/clem2k-dart-$V.tar.gz" -C packages dart

step "archives par langage et d'usage"
z() { local name=$1; shift; (cd "$1" && shift && zip -qr "$OUT/$name" "$@"); }
for lang in go swift kotlin php lua c dotnet java; do z "clem2k-$lang-$V.zip" packages "$lang"; done
z "clem2k-terminal-themes-$V.zip" packages/themes alacritty kitty wezterm ghostty foot xresources konsole iterm2 windows-terminal gnome-terminal
z "clem2k-vim-$V.zip" packages/themes nvim vim
z "clem2k-tokens-$V.zip" dist tokens tokens.json tokens.css tailwind.preset.cjs clem2k.qss clem2k-light.qss clem2k-hc.qss
z "clem2k-web-$V.zip" . dist/clem2k.css dist/tokens.css dist/clem2k.components.css dist/clem2k.js dist/clem2k.mjs dist/clem2k.d.ts \
  dist/clem2k-vanilla.js dist/clem2k-vanilla.mjs dist/clem2k-vanilla.d.ts dist/icons.svg dist/icons dist/fonts assets/logo
z "clem2k-icons-$V.zip" dist icons icons.svg

(cd "$OUT" && sha256sum -- * > SHA256SUMS)
rm -rf "$TMP"
echo
ls -l "$OUT" | awk 'NR>1 {printf "  %-42s %8.1f Kio\n", $9, $5/1024}'
