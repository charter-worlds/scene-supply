<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.md">English</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

**场景素材包** 包含 24 个 Godot 模型和 30 个现成的组件。搜索类似“夜间修理小零件”的任务，即可找到一个带有台钳、凳子和工具箱的带灯工作台。

按用途选择，保存精确的修订版本，并仅烘焙您需要的组件。组合渲染效果为七个部件添加了浮雕效果，并将石板、木材、青铜和铁的纹理投射到组件上。使用 `godot --path .` 进入房间。与 `godot --path . -- --original` 进行比较。

![一个带有可操作门的铸造厂，一个悬挂的钟和一个位于台钳旁边的灯](previews/river-ward.png)

## 使用方法

打开 `project.godot` 或离线浏览 `index.html`。Godot 4.7 可以直接运行示例。对于 npm 发布，请在 Windows 上使用 Node.js 22 或更高版本，在 macOS 或 Linux 上使用。

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

将 `out/scenes/set-night-repairs.scn` 拖动到您的游戏中。它的工作台、台钳、灯笼、凳子和箱子具有单独的网格、标记和碰撞体。如果 Godot 控制台二进制文件不在 PATH 路径中，请设置 `GODOT_BIN`。

## 从源代码

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

请参阅[操作指南](HANDBOOK.md)，了解组件和导入、故障排除和恢复。支持版本 0.1.x。

## 安全与信任

CLI 读取本地 GLB 文件和记录。导入和编目命令会更新已安装的库，因此请使用可写入的检出目录进行创作。打包和烘焙需要新的输出文件夹。仅烘焙会运行外部 Godot 可执行文件。这些工具需要普通的文件访问权限。它们在离线状态下运行，不进行遥测，并且不会请求凭据。请使用受信任的项目和输入。请参阅[安全](SECURITY.md)。

## 许可

代码采用 [MIT](LICENSE) 许可，艺术作品采用 [CC BY 4.0](ART.md) 许可。请注明 Charter Worlds，并记录任何更改。

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
