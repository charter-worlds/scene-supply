<p align="center">
  <a href="README.md">English</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

**Scene Supply** は、24個のGodotモデルと30個の組み立て済みのオブジェクトを提供します。「夜間に小さな部品を修理する」といった仕事を探すと、バイス、スツール、工具箱を備えた照明付きの作業台が見つかります。

目的別に選択し、正確なバージョンを保存し、必要なセットのみを適用します。複合仕上げを使用すると、7つのパーツに凹凸が加えられ、スレート、木材、ブロンズ、鉄の質感がセットに投影されます。`godot --path .`で部屋に入り、`godot --path . -- --original`と比較します。

![稼働中のドア、吊り下げられた鐘、バイスの横にあるランプを備えた鋳造所](previews/river-ward.png)

## 使用方法

`project.godot`を開くか、`index.html`をオフラインで参照します。Godot 4.7でサンプルを直接実行できます。npmリリースには、Windows、macOS、またはLinuxでNode.js 22以降を使用します。

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

`out/scenes/set-night-repairs.scn`をゲームにドラッグします。作業台、バイス、ランタン、スツール、工具箱は、それぞれ個別のメッシュ、マーカー、コリジョンを持っています。GodotコンソールバイナリがPATH外にある場合は、`GODOT_BIN`を設定します。

## ソースから

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

組み立てとインポート、トラブルシューティング、および復旧については、[オペレーターガイド](HANDBOOK.md)を参照してください。バージョン0.1.xがサポートされています。

## セキュリティと信頼性

CLIは、ローカルのGLBファイルとレコードを読み取ります。インポートおよびカタログコマンドは、インストールされているライブラリを更新するため、作成時には書き込み可能なチェックアウトを使用してください。パックとベイクには、新しい出力フォルダーが必要です。ベイクのみが外部のGodot実行ファイルを実行します。これらのツールは、通常のファイルアクセスが必要です。テレメトリーなしでオフラインで実行され、認証情報を要求しません。信頼できるプロジェクトと入力を使用してください。[セキュリティ](SECURITY.md)を参照してください。

## ライセンス

コードは[MIT](LICENSE)、アートは[CC BY 4.0](ART.md)です。Charter Worldsにクレジットを記載し、変更があればその旨を明記してください。

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
