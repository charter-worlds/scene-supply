<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.md">English</a>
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

**Scene Supply** oferece 24 modelos Godot e 30 conjuntos pré-fabricados. Pesquise por um trabalho como “reparar pequenas peças durante a noite” para encontrar um banco iluminado com uma morsa, um banco e uma caixa de ferramentas.

Escolha por finalidade, salve revisões exatas e aplique apenas o conjunto de que precisa. O acabamento combinado adiciona relevo a sete peças e projeta texturas de ardósia, madeira, bronze e ferro no conjunto. Entre na sala com `godot --path .`. Compare com `godot --path . -- --original`.

![Uma fundição com uma porta funcional, um sino suspenso e uma lâmpada ao lado da morsa](previews/river-ward.png)

## Use-o

Abra `project.godot` ou navegue em `index.html` offline. O Godot 4.7 executa os exemplos diretamente. Para a versão npm, use o Node.js 22 ou mais recente no Windows, macOS ou Linux.

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

Arraste `out/scenes/set-night-repairs.scn` para o seu jogo. O seu banco, morsa, lanterna, banco e caixa de ferramentas têm malhas, marcadores e colisões separados. Defina `GODOT_BIN` se o binário do console Godot estiver fora do PATH.

## A partir do código-fonte

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

Consulte o [guia do operador](HANDBOOK.md) para montagem e importação, resolução de problemas e recuperação. A versão 0.1.x é suportada.

## Segurança e confiança

A CLI lê GLBs e gravações locais. Os comandos de importação e catálogo atualizam a biblioteca instalada, portanto, use uma cópia editável para criação de conteúdo. Empacotar e aplicar texturas requer novas pastas de saída. Apenas a aplicação de texturas executa um executável Godot externo. As ferramentas requerem acesso normal a arquivos. Elas são executadas offline, sem telemetria e não solicitam credenciais. Use projetos e entradas confiáveis. Consulte [segurança](SECURITY.md).

## Licença

[MIT](LICENSE) para o código e [CC BY 4.0](ART.md) para a arte. Dê crédito a Charter Worlds e registre quaisquer alterações.

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
