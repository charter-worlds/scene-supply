<p align="center">
  <a href="README.md">English</a> | <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

**Scene Supply** gives you 24 Godot models and 30 ready-made assemblies. Search for a job like “repair small parts after dark” to find a lit bench with a vise, stool and tool chest.

Choose by purpose, save exact revisions and bake only the set you need. The Combined finish adds relief to seven pieces and projects slate, wood, bronze and iron grain onto the set. Enter the room with `godot --path .`. Compare with `godot --path . -- --original`.

![A foundry with a working door, a suspended bell and a lamp beside the vise](previews/river-ward.png)

## Use it

Open `project.godot` or browse `index.html` offline. Godot 4.7 runs the examples directly. For the npm release use Node.js 22 or newer on Windows, macOS or Linux.

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

Drag `out/scenes/set-night-repairs.scn` into your game. Its bench, vise, lantern, stool and chest have separate meshes, markers and collision. Set `GODOT_BIN` if the Godot console binary is outside PATH.

## From source

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

See the [operator guide](HANDBOOK.md) for assembly and import, troubleshooting and recovery. Version 0.1.x is supported.

## Security and trust

The CLI reads local GLBs and records. Import and catalog commands update the installed library, so use a writable checkout for authoring. Pack and bake require new output folders. Only bake runs an external Godot executable. The tools require ordinary file access. They run offline without telemetry and do not request credentials. Use trusted projects and inputs. See [security](SECURITY.md).

## License

[MIT](LICENSE) for code and [CC BY 4.0](ART.md) for art. Credit Charter Worlds and note any changes.

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
