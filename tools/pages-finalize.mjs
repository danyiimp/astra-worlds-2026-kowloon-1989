// Post-build step for GitHub Pages.
// The site root opens the Round 3 experience (film + walk). The Round 2 film stays at /r2.html.
import { renameSync, writeFileSync, existsSync } from 'node:fs'
if (!existsSync('dist/r3/index.html')) throw new Error('dist/r3/index.html is missing: run build:r3 first')
renameSync('dist/index.html', 'dist/r2.html')
writeFileSync('dist/index.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=./r3/">
<title>Kowloon Walled City 1989 · Astra Worlds 2026</title>
<style>body{margin:0;background:#061517;color:#ffeedd;font:16px/1.6 Georgia,serif;display:grid;place-items:center;min-height:100vh}a{color:#ffad75}</style>
</head><body><p>Loading <a href="./r3/">Kowloon Walled City</a>… (<a href="./r3/?walk">walk in directly</a> · <a href="./r2.html">Round 2 film</a>)</p>
<script>location.replace('./r3/'+location.search+location.hash)</script></body></html>
`)
console.log('pages-finalize: / -> r3/, Round 2 at r2.html')
