# Scene Supply

A library of modular environment art for Godot. Pick the parts for a room, check where they meet, then take those exact revisions into a project that can run offline.

![River Ward assembly rendered in Godot](previews/river-ward.png)

## Browse River Ward

Open `index.html` from the local checkout in a browser. No server, network or dependencies required. Start with the job you have in mind. Try **repair small parts after dark**, **guard a drop** or **tie up a barge**. Pick a whole set or inspect its parts. You can also search **hinge**, filter by suspension for the bell assembly, or try **oak floor**. Inspect a card for its measured size, materials, named points and source. Use **Get GLB** for one raw model.

Run `godot --path .` with Godot 4.7 to inspect the actual room. Drag to turn, scroll to zoom, press the arrow keys to browse individual models and press A to switch between pieces and assemblies. Home returns to the room. H hides the controls.

The [River Ward kit](kit/README.md) includes 24 original pieces and 30 assemblies. It shares a 2 m pitch, a 3 m wall bay and a small family of foundry marks. Decorative details can extend beyond a bay. The shelf reports the full visible bounds in width, height and depth. Use the anchors for placement.

## Drag a finished set into Godot

With Node.js 22 or later and Godot 4.7 on your path, run these commands at the root of the checkout.

```sh
node supply.mjs find "repair small parts after dark"
node supply.mjs pack --task night-repairs out/workbench
node supply.mjs bake out/workbench out/scenes
```

Copy **`out/scenes/set-night-repairs.scn`** into your game and drag it into a 3D scene. It contains five objects with their own meshes, materials, markers and collision boxes. The `.scn` file travels alone. To edit an instance’s children, enable **Editable Children** in Godot. For another build, pick a new output directory. Set `GODOT_BIN` to the Godot executable if your installation uses another name.

![Bench, vise, lantern, stool and tool chest in Godot](previews/night-repairs-set.png)

To browse that assembly interactively here, run `godot --path . -- --assembly=night-repairs`. To bake all 54 scenes replace `--task night-repairs` with `examples/river-ward.json` in the pack command.

**How search works.** A local index matches phrases, synonyms, tags and supported measurements. An arch occupies a 2 m wall bay but offers 1.36 m of clear width. Ask for a 1.5 m clear arch and the matching set disappears. Numeric constraints use known dimensions for specific assemblies. The width filter on the shelf uses individual mesh bounds. Search can miss unfamiliar language. Inspect clearances before relying on a suggestion.

## Bring pieces into another Godot project

Use **+** on any card and **Save list** to download a selection. You can also use the [four-piece example](examples/bench.json). Run from this checkout with Node.js 22 or later. No package install is needed.

```sh
node supply.mjs list bronze
node supply.mjs show arch-doorway@1
node supply.mjs pack examples/bench.json ../my-game/ward
node supply.mjs verify ../my-game/ward
```

Replace the example selection with the path to your downloaded JSON to pack your own list. Give each pack a fresh directory. Keep the lock alongside it. A pack has its own GLBs, placement records, compatible assembly plans and GDScript loader. It automatically includes every assembly whose dependencies are present. Repeated posts in a railing need only one file. It can be copied to a different computer without the original catalog.

With the example pack at `res://ward`, attach this script to a Node3D.

```gdscript
extends Node3D

const Supply = preload("res://ward/supply.gd")

func _ready() -> void:
    var supply = Supply.new()
    var floor_tile = supply.piece("slate-floor", 2)
    var arch = supply.piece("arch-doorway", 2)
    var door = supply.piece("oak-door", 1)
    var lantern = supply.piece("watch-lantern", 1)
    for part in [floor_tile, arch, door, lantern]:
        add_child(part)
    arch.position.z = -1
    if Supply.join(arch, "lower-hinge", door, "lower-hinge"):
        door.rotation_degrees.y = -75
    lantern.position = Vector3(0.7, 0, 0.65)
    supply.shade(self)
    supply.dispose()
```

`piece()` returns a Node3D or null for a missing or damaged model. It preserves the original pivot. The children are `Art`, `Anchors` and, for solid pieces, `Solid`. Use `get_meta("surface")` on the piece or physics body for contact sounds. Rotate parts into facing positions first. `join()` moves the guest only when both markers are the same kind with opposing normals under the same parent. Both pieces remain independent. The game owns moving parts, light, sound and interaction.

You can also call `supply.assembly("close-passage")` with the example pack. The runtime loader reads original bytes, so ensure raw GLBs and JSON are included and hidden `.finish` files as raw files when exporting a game with that loader. Baked scenes have no such dependency. Platform export templates and packaged builds are outside this pass.

## Maintain the shelf

See [adding a batch](docs/import.md) for the manifest, validation rules and preview commands. The library accepts static, self-contained GLBs from any compatible producer. The starter kit can be regenerated from its own source. To preserve old rooms, use a new revision for changed art.

```sh
node supply.mjs river
node --test --test-concurrency=1
node supply.mjs check
godot --headless --path . --script res://godot/verify.gd
```

The [design notes](docs/design.md) describe what is measured and what an artist should inspect. See [art terms](ART.md).

## Daily checks and recovery

Use `scene-supply --help` for the available arguments. Normal output goes to stdout and diagnostics to stderr. No logs are written by default. Redirect stdout for quiet operation. There is no verbose or stack trace mode. Exit 0 means success, 1 means invalid input and 2 indicates an operational failure. Partial results are never treated as success.

Keep the saved selection and the original verified pack together. A missing card preview means the catalog needs refreshing. A digest mismatch is a stop condition. Restore the trusted pack or rebuild in a new folder, verify again and then bake. Never fix a mismatch by editing the lock. Import into a checkout, since reinstalling a package can replace its contents.

Use `npm run smoke` to check an actual tarball in a new temporary project. This development check packs with `--ignore-scripts`, verifies the archive SHA-512, and installs offline with `--offline --ignore-scripts`. The GLB alone carries base materials. Use a baked scene for the full finish.

## Reopening an older selection

The Combined pack format is `scene-supply/pack-2`. It adds the four maps, the shader and credits to the lock. Verification still recognizes original `pack-1` archives. For those archives, keep the old loader to see the original finish, or save the `selection` field in a JSON object and pack it again. The new baker checks its installed finish against the lock and stops before creating output if the bytes differ. Use the matching release for an exact bake.
