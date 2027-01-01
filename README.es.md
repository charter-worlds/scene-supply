<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.md">English</a> | <a href="README.fr.md">Français</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

**Scene Supply** te ofrece 24 modelos de Godot y 30 conjuntos prefabricados. Busca un trabajo como “reparar piezas pequeñas al anochecer” para encontrar un banco de trabajo iluminado con un tornillo de banco, un taburete y un baúl de herramientas.

Elige según el propósito, guarda las revisiones exactas y aplica solo el conjunto que necesitas. El acabado combinado añade relieve a siete piezas y proyecta texturas de pizarra, madera, bronce y hierro sobre el conjunto. Entra en la habitación con `godot --path .`. Compara con `godot --path . -- --original`.

![Una fundición con una puerta funcional, una campana suspendida y una lámpara junto al tornillo de banco](previews/river-ward.png)

## Úsalo

Abre `project.godot` o explora `index.html` sin conexión. Godot 4.7 ejecuta los ejemplos directamente. Para la versión de npm, utiliza Node.js 22 o una versión más reciente en Windows, macOS o Linux.

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

Arrastra `out/scenes/set-night-repairs.scn` a tu juego. Su banco de trabajo, tornillo de banco, farol, taburete y baúl tienen mallas, marcadores y colisiones separados. Establece `GODOT_BIN` si el archivo binario de la consola de Godot está fuera de PATH.

## Desde el código fuente

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

Consulta la [guía del operador](HANDBOOK.md) para el montaje y la importación, la resolución de problemas y la recuperación. Se admite la versión 0.1.x.

## Seguridad y confianza

La CLI lee los archivos GLB y los registros locales. Los comandos de importación y catalogación actualizan la biblioteca instalada, por lo que utiliza una copia de trabajo con permisos de escritura para la creación de contenido. El empaquetado y la aplicación requieren nuevas carpetas de salida. Solo la aplicación ejecuta un archivo ejecutable externo de Godot. Las herramientas requieren acceso normal a los archivos. Se ejecutan sin conexión, sin telemetría y no solicitan credenciales. Utiliza proyectos y entradas de confianza. Consulta [seguridad](SECURITY.md).

## Licencia

[MIT](LICENSE) para el código y [CC BY 4.0](ART.md) para el arte. Reconoce a Charter Worlds y anota cualquier cambio.

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
