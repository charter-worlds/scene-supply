# Scene Supply release review

Version 0.1.0 · January 1, 2027

## Starting point

The first audit stopped at the missing ship gate. The original repository had a private manifest, no public license, no publishing workflow and no operator security policy. The package was not ready for public distribution.

## Local evidence

| Area | Reproduction | What this verifies |
| --- | --- | --- |
| Source | `npm ci --ignore-scripts`, then `npm run verify` | Catalog, mesh generation, recipe selection and locked pack validation |
| Package | `npm run smoke` | The actual archive installs in an empty consumer directory with no workspace links |
| Packed root | Run `npm run verify` and then `npm run check:artifact` | The archive matches the npm file list. Shipcheck must check one publishable root and scan at least one eligible file. |
| Engine | `godot --headless --path . --script res://godot/verify.gd` | Geometry, joints, collision, door clearance and assemblies |
| Site | Run `npm ci --ignore-scripts` and `npm run build` in `site` | The homepage, three handbook routes and Pagefind index build together |
| Art | [Provenance](godot/finish/CREDITS.md) | Four named source maps with individual checksums |

The catalog export has an explicit file and digest list. New local imports are excluded from that list. If the reviewed shelf changes, the site build stops for review.

## Package review

The archive check verified 180 members and scanned 113 eligible files for secrets with zero findings. The package includes the models and their license alongside the library and CLI.

The audit recorded 26 checked, nine documented skips and no open items. CI enforces 90% line coverage. The Codecov job runs only on a public main branch push.

## Release conditions

Check [the gate](SHIP_GATE.md) and the final published artifacts separately. CI checks and GitHub settings must be verified on the target repository. The npm workflow requires an explicit dispatch on a version tag after the registry trust relationship is configured.
