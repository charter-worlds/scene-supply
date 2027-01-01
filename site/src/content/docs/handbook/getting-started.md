---
title: Bake a workbench
description: Find and verify five pieces and open the result in a fresh project.
sidebar:
  order: 1
---

## Inspect the job

Use Godot 4.7 and Node.js 22 or later. In a [source checkout](https://github.com/charter-worlds/scene-supply), open `index.html` in your browser. Search for **repair small parts after dark**. The right-hand lamp leaves the middle free for work. The tool chest opens toward the aisle.

![The five pieces of the repair bench](/scene-supply/media/night-repairs.png)

## Export the assembly

Run from the project root. The Node CLI has no runtime package dependencies.

```sh
node supply.mjs find "repair small parts after dark"
node supply.mjs pack --task night-repairs out/bench
node supply.mjs verify out/bench
node supply.mjs bake out/bench out/scenes
```

For the npm distribution, install `@charter-worlds/scene-supply` and replace `node supply.mjs` with `npx scene-supply`. Set `GODOT_BIN` if your Godot binary is outside PATH. Use new directories for each pack and bake.

## Test the delivery

1. Copy only `out/scenes/set-night-repairs.scn` to a blank Godot project.
2. Instance it under a Node3D. Add a camera and directional light.
3. Enable **Editable Children** and inspect the five roots. Select the lantern's flame marker to position an OmniLight3D.
4. Turn the parent 90 degrees. The wood grain follows the bench. If a surface goes flat, check that you opened the baked scene.

## Save your own combination

Add pieces from the offline shelf with **+**, then choose **Save list**. The list pins each revision. Replace `--task night-repairs` with the path to that JSON file. A selection containing all the parts of another recipe also exports that recipe.

[Inspect joints and revisions](../reference/)
