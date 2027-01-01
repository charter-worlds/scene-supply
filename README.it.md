<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.md">English</a> | <a href="README.pt-BR.md">Português (BR)</a>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/mcp-tool-shop-org/brand/main/logos/scene-supply/readme.png" width="400" alt="Scene Supply">
</p>

<p align="center">
  <a href="https://github.com/charter-worlds/scene-supply/actions/workflows/ci.yml"><img src="https://github.com/charter-worlds/scene-supply/actions/workflows/ci.yml/badge.svg" alt="Verify"></a>
  <a href="https://codecov.io/gh/charter-worlds/scene-supply"><img src="https://codecov.io/gh/charter-worlds/scene-supply/graph/badge.svg" alt="Coverage"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-457268" alt="MIT code"></a>
  <a href="ART.md"><img src="https://img.shields.io/badge/art-CC_BY_4.0-9f5f30" alt="CC BY 4.0 art"></a>
  <a href="https://charter-worlds.github.io/scene-supply/"><img src="https://img.shields.io/badge/visit-handbook-1e434c" alt="Website"></a>
</p>

**Scene Supply** offre 24 modelli Godot e 30 set di oggetti preassemblati. Cerca un lavoro come “riparazione di piccole parti al buio” per trovare una panca illuminata con una morsa, uno sgabello e una cassetta degli attrezzi.

Scegli in base all’utilizzo, salva le revisioni esatte ed esegui il rendering solo del set di cui hai bisogno. La finitura combinata aggiunge rilievo a sette elementi e proietta texture di ardesia, legno, bronzo e ferro sul set. Entra nella stanza con `godot --path .`. Confronta con `godot --path . -- --original`.

![Una fonderia con una porta funzionante, una campana sospesa e una lampada accanto alla morsa](previews/river-ward.png)

## Usalo

Apri `project.godot` o sfoglia `index.html` offline. Godot 4.7 esegue gli esempi direttamente. Per il rilascio npm, utilizza Node.js 22 o versioni successive su Windows, macOS o Linux.

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

Trascina `out/scenes/set-night-repairs.scn` nel tuo gioco. La sua panca, morsa, lanterna, sgabello e cassetta hanno mesh, marcatori e collisioni separati. Imposta `GODOT_BIN` se il file eseguibile della console Godot si trova al di fuori di PATH.

## Dal codice sorgente

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

Consulta la [guida per l’utente](HANDBOOK.md) per l’assemblaggio e l’importazione, la risoluzione dei problemi e il ripristino. È supportata la versione 0.1.x.

## Sicurezza e affidabilità

La CLI legge i file GLB e i record locali. I comandi di importazione e catalogazione aggiornano la libreria installata, quindi utilizza una copia modificabile per la creazione. L’impacchettamento e il rendering richiedono nuove cartelle di output. Solo il rendering esegue un file eseguibile Godot esterno. Gli strumenti richiedono l’accesso ordinario ai file. Funzionano offline, senza telemetria e non richiedono credenziali. Utilizza progetti e input affidabili. Consulta [sicurezza](SECURITY.md).

## Licenza

[MIT](LICENSE) per il codice e [CC BY 4.0](ART.md) per gli elementi grafici. Riconosci Charter Worlds e indica eventuali modifiche.

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
