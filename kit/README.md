# River Ward

A lockside bell works in twenty-four pieces. The slate has bronze ties where the paving split. The same diamond mark turns up on the forge wall, the guardrail and the bell. Put oak under the winding drum, where workers could lift boards to reach the shaft. Leave room at the crank end.

## Use the kit

From a Node ESM module at the repository root, import the factory and separate the binary from the catalogue entry.

```js
import { riverKit } from "./kit/river.mjs";

const parts = riverKit({combined:true}); // Omit the option for first revisions.
const { glb, ...record } = parts.find(part => part.id === "sounding-bell");
```

Each call builds a fresh array in memory. The host decides where to store the GLB buffer and the JSON record. The factory uses Node built-ins and local source only. All forms, marks and palette values are authored here. There are no texture, network or studio dependencies.

| Field | Meaning |
| --- | --- |
| `id`, `title`, `category` | Stable local key, display name and library category |
| `tags`, `materials` | Search terms including `river-ward`, and names of the materials used by this mesh |
| `surface` | Primary contact material for sound selection |
| `anchors` | Local connectors with `id`, `kind`, position `at` and outward unit `normal` |
| `colliders` | Local axis-aligned boxes with `center` and full `size` |
| `glb` | GLB 2.0 Buffer, one scene and one identity node with an indexed triangle mesh |

## Lay out the stonework

Use metres, Y up, east +X and south +Z. The finished floor is y = 0. Place modules by their origins. Auto-centering by visible bounds will move the hardware off its marks.

| ID | Placement |
| --- | --- |
| `slate-floor` | Centre of a 2 × 2 m tile, 0.18 m below the walking plane at the bottom |
| `oak-floor` | Same pitch and height, boards run along X |
| `forge-wall` | Base centre, 2 m wide × 3 m tall, 0.40 m structural depth, seal faces +Z |
| `vent-wall` | Same wall bay, reserve space out to z = 0.36 for the hot register |
| `arch-doorway` | Same bay, open through the middle, `threshold` on the +Z face |
| `oak-door` | Origin on the hinge line at floor height, leaf extends along +X |

For a run of wall on the north side of the floor, put tile centres at [0, 0, 0] and [2, 0, 0]. Put wall bases at [0, 0, −1] and [2, 0, −1]. This centres the wall on the tile boundary. Allow for the half-depth on each side. Wall `west` and `east` meet at the base. A floor's `centre` mates with a standing prop's `foot`.

## Fit the moving and connecting pieces

The following offsets are in the parent assembly's local space. Match connector positions with normals facing each other at rest. The normal describes the mating face. Use the axes below for rotation.

### Hang the door

1. Keep the arch fixed. Place the door at **[−0.66, 0, 0.33]** relative to the arch, with no initial rotation. The two `lower-hinge` points meet at y = 0.38 and the two `upper-hinge` points at y = 1.64.
2. Rotate the door root around local Y from 0° to −90° to swing toward +Z. Reserve 1.32 m of swing radius on that side. Parent the leaf's boxes and any interaction at `pull` to the same moving root.
3. The bare opening is 1.36 m wide up to the spring at 2.02 m. The nominal crown is 2.70 m. Two jambs and 24 stepped head boxes approximate the curve conservatively. Keep them separate. A single bounds box will close the passage. The open leaf takes up some space on the hinge side.

### Turn a corner with railings

Place two `rail-post` bases at [0, 0, 0] and [2, 0, 0]. Put `bronze-rail` at **[1, 0.32, 0]**. Its origin is halfway along the lower bar. The 1.82 m span reaches both sockets. The first post's `east-low` meets the span's `west-low` at [0.09, 0.32, 0]. The high pair meets at y = 0.95. At the opposite end reverse east and west.

For a corner add a third post at [2, 0, 2]. Place a second span at [2, 0.32, 1] with −90° Y rotation. The middle post accepts both spans.

### Seat the bell

Stand `bell-yoke` on the floor. Place `sounding-bell` at **[0, 2.09, 0]** relative to it. The bell's `crown` meets the frame's `axle`. The clapper ends 0.724 m above the floor at rest. The pin runs along Z. If the host adds swing, start with ±3° around local Z and check the lip against both posts. This is a proposed preview range. The clapper is part of the casting mesh and moves with it. The `lip` and `clapper` marks are available for host cues.

## Dress the work area

| ID | Detail and useful marks |
| --- | --- |
| `watch-lantern` | Freestanding cage with a `bail` for hanging. An optional host light belongs at `flame` [0, 0.311, 0]. |
| `winding-drum` | The rope leaves `lead` toward +Z at [0.263, 0.913, 0.462]. Keep +X clear for the `crank`. Drum and brake are one rigid asset. |
| `tool-chest` | Put the `clasp` toward the aisle. Use `lid` to locate dressing on top. |
| `pour-ladle` | Origin under the bowl. `grip` extends toward +X and the `pour` lip faces −X. |

The GLBs contain geometry and materials only. The host owns lights, sound, motion, physics and interactions. Prop boxes simplify small relief, handles and curved surfaces. The boxes for a moving part travel in its own frame.

## Workshop and quay

Use `node supply.mjs find` for the complete recipe list. A recipe reuses the same part at several placements where useful.

| Part | Joining detail |
| --- | --- |
| `fitters-bench` | 0.88 m work surface with separate marks for a vise on the left and lamp on the right |
| `bench-vise` | Match its foot to the bench’s vise mount. Leave the handle free toward +Z |
| `shop-stool` | A low tripod with a seat mark at 0.452 m |
| `smith-anvil` | The horn points toward −X. Allow swing room at the strike point |
| `cargo-pallet` | Crate support plane at 0.15 m. Keep both fork channels accessible |
| `banded-crate` | Stack on the 0.74 m corner posts. Turn the label toward the aisle |
| `water-cask` | Keep the bung accessible from above |
| `mooring-bollard` | Two separate socket marks for mooring lines |
| `stone-stair` | A 1 m rise toward −Z over 2 m with six box steps. Set up navigation and character step height in the host |
| `drain-floor` | Same top plane as slate, with an outlet on the +Z edge |

## Change the design

- Edit `architecture.mjs`, `fittings.mjs` `foundry.mjs` or `workshop.mjs` for profiles and hardware. Keep the corresponding calls to `mark` and `solid` beside the dimensions they describe.
- Use `mesh.mjs` for convex prisms, chamfered boxes, beams and turned profiles. Seed wear per piece so catalogue order does not change the cut pattern.
- Add swatches in `glb.mjs` as sRGB hex, metallic factor, roughness and optional emissive hex. The writer converts colours to linear light and emits one primitive per used material with baked positions, normals and 32-bit indices.
- Register new pieces through `make` in a collection called by `river.mjs`. Keep IDs unique across collections.

For the first import, inspect backface culling inside the bell, walk the arch with and without the leaf, sweep the door past the jamb and check both levels of the corner rail. Compare the lantern and register under neutral lighting before placing host lights.
