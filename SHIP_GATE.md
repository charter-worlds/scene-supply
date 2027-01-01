# Ship Gate

For the 0.1.0 candidate, run `npm run verify`, `npm run smoke` and the executed Shipcheck gates. Registry access and the GitHub release are separate operator checks.

## A. Security Baseline

- [x] `[all]` SECURITY.md documents the private reporting channel, supported versions and response targets.
- [x] `[all]` README includes threat model paragraph (data touched, data NOT touched, permissions required)
- [x] `[all]` No secrets, tokens, or credentials in source or diagnostics output
- [x] `[all]` No telemetry by default — state it explicitly even if obvious

### Default safety posture

- [ ] `[cli|mcp|desktop]` SKIP: No process control or bulk delete commands.
- [x] `[cli|mcp|desktop]` Explicit input paths, local project files and specified output locations.
- [ ] `[mcp]` SKIP: No MCP server.

## B. Error Handling

- [x] `[all]` CLI errors include code, message and hint.
- [x] `[cli]` Exit 0 on success, 1 on invalid input, 2 on operational failure. No partial-success mode.
- [x] `[cli]` No raw stack traces without `--debug`
- [ ] `[mcp]` SKIP: No MCP server.
- [ ] `[desktop]` SKIP: No such distribution.
- [ ] `[vscode]` SKIP: No such distribution.

## C. Operator Docs

- [x] `[all]` README is current: what it does, install, usage, supported platforms + runtime versions
- [x] `[all]` CHANGELOG.md (Keep a Changelog format)
- [x] `[all]` LICENSE file present and repo states support status
- [x] `[cli]` `--help` output accurate for all commands and flags
- [x] `[cli|mcp|desktop]` Normal stdout and stderr diagnostics documented. No debug or verbose mode.
- [ ] `[mcp]` SKIP: No such distribution.
- [x] `[complex]` HANDBOOK.md: daily ops, warn/critical response, recovery procedures

## D. Shipping Hygiene

- [x] `[all]` `verify` script exists (test + build + smoke in one command)
- [x] `[all]` Manifest targets 0.1.0. The dispatch checks the tag, package version and checkout before any npm publication.
- [x] `[all]` Dependency scanning runs in CI (ecosystem-appropriate)
- [x] `[all]` Root and site dependency audits found no high or critical issues.
- [ ] `[all]` SKIP: Optional automated update PRs. CI audits dependencies.
- [x] `[npm]` Configure OIDC and `--provenance` in a manual workflow. Registry authorization and live provenance are pending.
- [x] `[npm]` Shipcheck confirms the published file set includes README, license and all declared paths.
- [x] `[npm]` `engines.node` set
- [x] `[npm]` Lockfiles for root and site are included in the release tree.
- [ ] `[vsix]` SKIP: No such distribution.
- [ ] `[desktop]` SKIP: No such distribution.

## E. Identity

- [x] `[all]` Logo in README header
- [x] `[all]` README in eight languages
- [x] `[org]` Landing page and handbook
- [x] `[all]` Repository metadata applied on GitHub (2027-01-01)

## Release checks

Do not publish until the tarball and the release tree have been reviewed, GitHub alerts are verified and the repository is approved for public visibility. npm also requires scope access and a configured Trusted Publisher. Publishing is manual on an exact version tag.
