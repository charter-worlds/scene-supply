---
title: Working in River Ward
description: Find, fit and move modular Godot scenery.
sidebar:
  order: 0
---

The bell hangs from the yoke. The door swings inside its arch. Both should still work after you move the room, change its lighting or open it months from now.

![River Ward in Godot](/scene-supply/media/combined.png)

[Start with a workbench](./getting-started/) or [look up the assembly commands](./reference/).

## Choose the right file

| What you want | What to keep |
| --- | --- |
| Rework the shape in a modeler | The raw GLB with base materials |
| Reopen the same selection | The list of revision IDs and a copy of the matching library |
| Share editable parts | The entire pack, including the hidden `.finish` directory and lock |
| Drop a lit bench into a level | The baked `set-night-repairs.scn`, plus a light at the lantern's flame marker |

The lantern mesh does not light the room by itself. The host owns light, sound, motion and navigation. Every baked file contains the artwork and physics shapes it needs.

## Reusing the art

Credit **Charter Worlds** and link [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Note changes in your credits. The [asset terms](https://github.com/charter-worlds/scene-supply/blob/main/ART.md) explain the generated materials. MIT covers original code and documentation.

[Compare the two renders](/scene-supply/)
