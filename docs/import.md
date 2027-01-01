# Bring in a batch

Put a JSON file alongside the models in a staging directory outside the library. All file names are relative to that manifest. Use the source model’s origin. Put the nominal grid size in the attachment points and collision, leaving the shelf to show the full visible size including protruding fittings.

```json
{
  "source": {
    "author": "Workshop",
    "origin": "Stone set, issue 1",
    "tool": "Exporter 1",
    "terms": "Original work for internal evaluation",
    "scope": "private"
  },
  "assets": [
    {
      "file": "paving.glb",
      "id": "flagstone",
      "revision": 1,
      "title": "Pale flagstone",
      "category": "floor",
      "tags": ["paving", "market"],
      "materials": ["limestone"],
      "purposes": ["pave a market stall", "mark a pedestrian lane"],
      "surface": "stone",
      "anchors": [
        {"id": "east", "kind": "edge", "at": [1,0,0], "normal": [1,0,0]},
        {"id": "west", "kind": "edge", "at": [-1,0,0], "normal": [-1,0,0]}
      ],
      "colliders": [{"center": [0,-0.09,0], "size": [2,0.18,2]}]
    }
  ]
}
```

Use optional `purposes` to describe jobs in the words a designer would type, such as "pave a market stall". Both the shelf and `list` recognize these phrases. Up to 30 short phrases per asset are allowed. Multi-part recipes live in `kit/intent.mjs` and include exact local placements.

Change the example dimensions, rights and source to match the actual model. Use lowercase slugs for identifiers and tags. Normals are outward unit vectors. Use full extents for box size in metres. Give each part a stable ID. Increment the positive integer revision for every change, including a new collider, updated rights or a title change. A per-item source overrides the batch source.

For generated assets, add an optional `recipe` object to `source`. Save the exported workflow’s SHA-256 in `workflowSha256` as 64 lowercase hex digits, `seed` as a decimal **string**, and a short, non-sensitive `settings` note. Keep the actual workflow and original inputs in the production archive. A digest identifies the workflow, it cannot recreate it. Never put credentials, user paths or private inputs into metadata.

```sh
node supply.mjs import ../incoming/batch.json
godot --path . --resolution 1280x800 -- --capture
node supply.mjs catalog
node supply.mjs check
```

A new entry is searchable immediately, with a pending preview until rendered. Capture writes missing previews and refreshes the demonstration image. Use `-- --capture --all` to reshoot every card. Refresh the offline page after rebuilding the catalog. The renderer frames the measured bounds of metre-scale parts. Review pieces with distant pivots or extreme sizes manually.

## Limits

Use trusted GLB 2.0 files with one scene, one embedded binary buffer and static triangle geometry. Positions must be 32-bit float vectors. Embedded PNG or JPEG textures are allowed. The profile excludes external resources, compressed primitives, sparse accessors, morph targets, skeletal animation, required extensions and files above 64 MiB or two million instantiated triangles. Node transforms are included in the measured bounds. This inspector checks the library profile, not every glTF rule or image payload. Verify imported geometry and appearance in Godot.

A failed preflight installs no part of that batch. Identical imports do nothing. The importer serializes writers with a temporary directory. A machine crash during installation can leave a partial set and a stale `library/.importing` directory. Inspect that directory and the installed revisions before recovering. Keep the library in source control, and run a single writer at a time.

Pack checksums detect changed files against the supplied lock. They are not signatures. Keep the lock with a trusted project revision. Rights notes are declarations, not automated license clearance.
