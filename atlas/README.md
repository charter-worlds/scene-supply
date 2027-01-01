# scene-supply: how it works

Mapped at 2027-01-01 from commit b55bfc1 by Atlas 1.29.0.

## What this is

Build modular Godot rooms with 24 models, 30 assemblies and a searchable offline catalog. (written by a person)

13 parts, mostly JavaScript (22 files), GDScript (6), CSS (4), Astro (3), HTML (2), TypeScript (2) and shell (1). Work enters through 6 doors; Verify and Publish each reach 6 parts, and Verify is followed because a pull request goes through it. It publishes to npm. It deploys a site to GitHub Pages. People run scene-supply. People import @charter-worlds/scene-supply. People run the game.

## What changed since 2027-01-01 (479ccc4)

- Verify now also runs scripts/check-artifact.mjs.
- Publish now also runs scripts/check-artifact.mjs.
- package.json is now also read by scripts/check-artifact.mjs.
- 1 file added and 14 changed content, across 3 parts.

## What comes in

1. **Verify.** On a pull request; on a push. Runs scripts/check-artifact.mjs, scripts/smoke.mjs, site/catalog.mjs and 9 more.
2. **Publish.** By hand. On a tag push, it runs scripts/check-artifact.mjs, scripts/smoke.mjs, supply.mjs and 5 more.
3. **Documentation.** By hand. On main, it runs site/catalog.mjs, site/astro.config.mjs and site/src/.
4. **scene-supply** (a command people run). Runs supply.mjs.
5. **@charter-worlds/scene-supply** (the package people import). Loads lib/library.mjs and kit/intent.mjs.
6. **the game** (what Godot runs). Starts godot/studio.tscn.

## What happens through Verify

1. The workflow runs supply.mjs in the repository root, scripts/check-artifact.mjs and scripts/smoke.mjs in scripts, site/catalog.mjs, site/astro.config.mjs and site/src/ in the site, and test/ in test.
2. That reaches kit (8 files) and lib (2 files).
3. It writes to site/dist/, which is not tracked.
4. It uploads coverage to Codecov.

## Who reads the results

Verify writes only to site/dist/, which is not tracked.

## The other doors

**Publish** runs scripts/check-artifact.mjs, scripts/smoke.mjs, supply.mjs and 5 more on a tag push, reaches kit, lib and the site, and publishes to npm on a tag push.

**Documentation** runs site/catalog.mjs, site/astro.config.mjs and site/src/ on main, writes to site/dist/, which is not tracked, and deploys the site when run by hand with publish true.

**scene-supply** (a command people run) runs supply.mjs and reaches kit and lib.

**@charter-worlds/scene-supply** (the package people import) loads lib/library.mjs and kit/intent.mjs.

**the game** (what Godot runs) starts godot/studio.tscn.

## What breaks what

- **kit** is imported by 1 part (the repository root), and by 1 more only from tests; it sits on the path of 4 doors.
- **lib** is imported by 1 part (the repository root), and by 1 more only from tests; it sits on the path of 4 doors.
- **the repository root** is imported only from tests, by 1 part (test), and sits on the path of 3 doors.
- **the site** is imported only from tests, by 1 part (test), and sits on the path of 3 doors.
- **scripts** is imported by no other part and sits on the path of 2 doors.
- **test** is imported by no other part and sits on the path of 2 doors.

## What tends to change together

No two source files changed together often enough to name.

Window: 180 days; a pair counts from 3 shared commits, since the window holds fewer than 30 qualifying commits.

## What no test touches

- **godot** is imported by no test.
- **scripts** is imported by no test.

verify.sh runs in no workflow.

## Written but never read

No place this map can see is written, so none goes unread.

## Helpers that look duplicated

No two parts export a helper that looks alike.

## Generated, never hand-edited

Nothing in this repository writes to a tracked place this map can see.

## Hand-authored

People write .github/, docs/, the repository root and site/. The data in examples/, library/ and previews/ is written by no code this map names; 6 writes with paths built at run time may land here.

## Where to start

.github/workflows/ci.yml → supply.mjs → kit/river.mjs → kit/architecture.mjs → kit/mesh.mjs

Read those in order to follow one pull request end to end.

Beside the path, kit/river.mjs also calls kit/fittings.mjs, kit/foundry.mjs and kit/workshop.mjs.

## What this map cannot see

- 1 import could not be resolved: `test/cli.test.mjs` imports a path built at run time.
- 6 writes and 22 reads use paths built at run time and are not named here.
- 1 write goes to places this repository does not track, so it is not listed as generated.
- 9 writes and 21 reads go to a path their caller passes, not to this repository.
- 9 reads go to the directory the command is run in (godot/, index.html, kit/ and 3 more places), not to this repository.
- 5 writes and 3 reads go to a temporary directory, not to this repository.
- 7 commands are built at run time and not followed.
- Statistics confidence is low: fewer than 30 qualifying commits in the window, and fewer than 25 source files reach 10 revisions.

Regenerate with `npx --yes @dogfood-lab/atlas map`.
