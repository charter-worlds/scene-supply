---
title: Joints and revisions
description: Door clearance, placement, archive checks and material behavior.
sidebar:
  order: 2
---

## night-repairs

The assembled work surface keeps the vise on the left. For independent pieces, call `supply.piece(id, revision)` and place each root under the same Node3D. Then call `supply.shade(room)` once to refresh local contact marks. Call `supply.dispose()` when you finish placing parts. In a moving scene refresh after rearranging the furniture, outside the frame loop.

## close-passage

The 2 m wall bay has 1.36 m of clear width and an arch spring at 2.02 m. The oak leaf starts at `[-0.66, 0, 0.33]` relative to the arch and swings toward positive Z. Reserve 1.32 m on that side.

```sh
node supply.mjs pack --task close-passage ward
```

With the folder at `res://ward`, attach this script to a Node3D.

```gdscript
extends Node3D
const Supply = preload("res://ward/supply.gd")

func _ready():
    var library = Supply.new()
    var arch = library.piece("arch-doorway", 2)
    var door = library.piece("oak-door", 1)
    add_child(arch)
    add_child(door)
    if Supply.join(arch, "lower-hinge", door, "lower-hinge"):
        door.rotation_degrees.y = -75
    library.shade(self)
    library.dispose()
```

If the join fails, compare anchor kinds and make sure their normals oppose each other. A rejected join leaves the door where it was.

## sound-alarm

The yoke supplies an axle. The bell supplies a crown. Check the swing under the crossbeam before attaching a driver. In the pinned revisions `bell-yoke@2` and `sounding-bell@1`, the yoke uprights stand at `x = ±0.823` (so clear-swing travel moves along `±Z` when rotating around local X, matching `suspension/1`), while the modelled hinge pin and gudgeon eye are currently oriented along local Z. Do not drive rotation around local Z into the yoke uprights; re-orienting the physical pin and eye to local X requires a new asset revision with regenerated GLB hashes and previews so existing pinned revisions remain immutable. The bell's cavity is open, while the simplified collider describes a solid envelope.

## Repair a failed check

Run `node supply.mjs verify out/bench`. A changed file invalidates the lock. Restore the original pack from a trusted source or create a new pack from the saved list. A hash proves content equality, not who made a file.

A first revision such as `slate-floor@1` remains available alongside `slate-floor@2`. The revision pins geometry. Preserve the complete pack to pin shader and texture bytes too. For maintenance, see [importing a batch](https://github.com/charter-worlds/scene-supply/blob/main/docs/import.md).
