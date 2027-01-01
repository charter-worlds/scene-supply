<p align="center">
  <a href="README.ja.md">日本語</a> | <a href="README.zh.md">中文</a> | <a href="README.es.md">Español</a> | <a href="README.md">English</a> | <a href="README.hi.md">हिन्दी</a> | <a href="README.it.md">Italiano</a> | <a href="README.pt-BR.md">Português (BR)</a>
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

**Scene Supply** vous propose 24 modèles Godot et 30 assemblages prêts à l’emploi. Recherchez un travail comme « réparer de petites pièces après le coucher du soleil » pour trouver un banc éclairé avec un étau, un tabouret et une boîte à outils.

Choisissez en fonction de l’utilisation, enregistrez les révisions exactes et ne réalisez que le rendu des éléments dont vous avez besoin. La finition combinée ajoute du relief à sept pièces et projette des textures d’ardoise, de bois, de bronze et de fer sur les éléments. Entrez dans la pièce avec `godot --path .`. Comparez avec `godot --path . -- --original`.

![Une fonderie avec une porte fonctionnelle, une cloche suspendue et une lampe à côté de l’étau](previews/river-ward.png)

## Utilisez-le

Ouvrez `project.godot` ou consultez `index.html` hors ligne. Godot 4.7 exécute les exemples directement. Pour la version npm, utilisez Node.js 22 ou une version ultérieure sur Windows, macOS ou Linux.

```sh
npm install @charter-worlds/scene-supply@0.1.0
npx scene-supply find "repair small parts after dark"
npx scene-supply pack --task night-repairs out/bench
npx scene-supply verify out/bench
npx scene-supply bake out/bench out/scenes
```

Faites glisser `out/scenes/set-night-repairs.scn` dans votre jeu. Son banc, son étau, sa lanterne, son tabouret et sa boîte à outils ont des maillages, des marqueurs et des collisions distincts. Définissez `GODOT_BIN` si le fichier binaire de la console Godot se trouve en dehors de PATH.

## À partir du code source

```sh
npm ci --ignore-scripts
npm run verify
godot --headless --path . --script res://godot/verify.gd
```

Consultez le [guide d’utilisation](HANDBOOK.md) pour l’assemblage et l’importation, le dépannage et la récupération. La version 0.1.x est prise en charge.

## Sécurité et confiance

L’interface en ligne de commande lit les fichiers GLB et les enregistrements locaux. Les commandes d’importation et de catalogage mettent à jour la bibliothèque installée, utilisez donc un répertoire accessible en écriture pour la création. Le regroupement et le rendu nécessitent de nouveaux dossiers de sortie. Seul le rendu exécute un exécutable Godot externe. Les outils nécessitent un accès ordinaire aux fichiers. Ils fonctionnent hors ligne sans télémétrie et ne demandent pas d’informations d’identification. Utilisez des projets et des données d’entrée fiables. Consultez la section [sécurité](SECURITY.md).

## Licence

[MIT](LICENSE) pour le code et [CC BY 4.0](ART.md) pour les éléments graphiques. Mentionnez Charter Worlds et indiquez les modifications apportées.

<p align="center">Built by <a href="https://mcp-tool-shop.github.io/">MCP Tool Shop</a></p>
