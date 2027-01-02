# scene-supply: how it works

Mapped at 2027-01-02 from commit 7ca0149 by Atlas 1.28.0.

## What this is

Build modular Godot rooms with 24 models, 30 assemblies and a searchable offline catalog. (written by a person)

13 parts, mostly JavaScript (26 files), GDScript (6), CSS (4), Astro (3), HTML (2), TypeScript (2) and shell (1). Work enters through 8 doors; Verify and Publish each reach 6 parts, and Verify is followed because a pull request goes through it. It publishes a package to npm, chosen at run time. It deploys a site to GitHub Pages. People run scene-supply. People run the game.

## What changed since 2027-01-01 (6a7a7f7)

- Verify's push trigger now also names `main`.
- Verify now also runs scripts/check-site.mjs.
- CodeQL (.github/workflows/codeql.yml) is a new door. It starts on a pull request to main; on a push to main; on a schedule (`23 6 * * 1`), Monday at 06:23 UTC. It runs no file this map can see.
- And 2 more changes to doors.
- index.html is now also read by test/check-site.test.mjs.
- scripts/smoke.mjs is now read by test/verified-archive.test.mjs.
- site/ is now also read by scripts/check-site.mjs.
- In lib/library.mjs, `register` lost a step, `digest`.
- In lib/library.mjs, `catalog` lost a step, `digest`.
- In lib/library.mjs, `register` lost a step, `digest`.
- And 20 more changes to the order of work.
- 6 files added and 9 changed content, across 6 parts.

## What comes in

1. **Verify.** On a pull request; on a push to main. Runs scripts/check-artifact.mjs, scripts/check-site.mjs, scripts/smoke.mjs and 12 more.
2. **Publish.** By hand. On a tag push, it runs scripts/check-artifact.mjs, scripts/smoke.mjs, supply.mjs and 7 more.
3. **Documentation.** By hand. On main, it runs scripts/check-site.mjs, site/catalog.mjs, site/astro.config.mjs and 2 more.
4. **CodeQL.** On a pull request to main; on a push to main; on a schedule (`23 6 * * 1`), Monday at 06:23 UTC. Runs no file this map can see.
5. **OpenSSF Scorecard.** On a `branch_protection_rule` event; on a schedule (`19 2 * * 6`), Saturday at 02:19 UTC; or by hand. Runs no file this map can see.
6. **scene-supply** (a command people run). Runs supply.mjs.
7. **@charter-worlds/scene-supply** (the package's entry, not published from here). Loads lib/library.mjs and kit/intent.mjs.
8. **the game** (what Godot runs). Starts godot/studio.tscn.

## What happens through Verify

1. The workflow runs supply.mjs in the repository root, scripts/check-artifact.mjs, scripts/check-site.mjs and scripts/smoke.mjs in scripts, site/catalog.mjs, site/astro.config.mjs and site/src/ in the site, and test/ in test.
2. That reaches kit (8 files) and lib (2 files).
3. It writes to site/dist/, which is not tracked.
4. It uploads coverage to Codecov.

## Who reads the results

Verify writes only to site/dist/, which is not tracked.

## The other doors

**Publish** runs scripts/check-artifact.mjs, scripts/smoke.mjs, supply.mjs and 7 more on a tag push, reaches kit, lib and the site, and publishes a package to npm, chosen at run time, on a tag push.

**Documentation** runs scripts/check-site.mjs, site/catalog.mjs, site/astro.config.mjs and 2 more on main, writes to site/dist/, which is not tracked, and deploys the site when run by hand with publish true.

**CodeQL** runs no file this map can see and scans code with CodeQL.

**OpenSSF Scorecard** runs no file this map can see and uploads a SARIF report to code scanning.

**scene-supply** (a command people run) runs supply.mjs and reaches kit and lib.

**@charter-worlds/scene-supply** (the package's entry, not published from here) loads lib/library.mjs and kit/intent.mjs.

**the game** (what Godot runs) starts godot/studio.tscn.

## What breaks what

- **kit** is imported by 1 part (the repository root), and by 1 more only from tests; it sits on the path of 4 doors.
- **lib** is imported by 1 part (the repository root), and by 1 more only from tests; it sits on the path of 4 doors.
- **the repository root** is imported only from tests, by 1 part (test), and sits on the path of 3 doors.
- **scripts** is imported only from tests, by 1 part (test), and sits on the path of 3 doors.
- **the site** is imported only from tests, by 1 part (test), and sits on the path of 3 doors.
- **test** is imported by no other part and sits on the path of 2 doors.

## What tends to change together

No two source files changed together often enough to name.

Window: 180 days; a pair counts from 3 shared commits, since the window holds fewer than 30 qualifying commits.

## What no test touches

- **godot** is imported by no test.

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
- 6 writes and 24 reads use paths built at run time and are not named here.
- 1 write goes to places this repository does not track, so it is not listed as generated.
- 10 writes and 30 reads go to a path their caller passes, not to this repository.
- 5 writes and 5 reads go to a temporary directory, not to this repository.
- 9 reads go to the directory the command is run in (godot/, index.html, kit/ and 3 more places), not to this repository.
- 7 commands are built at run time and not followed.
- Statistics confidence is low: fewer than 30 qualifying commits in the window, and fewer than 25 source files reach 10 revisions.

Regenerate with `npx --yes @dogfood-lab/atlas map`.
