# Security policy

The latest 0.1.x release is supported. Report vulnerabilities through [GitHub private security advisories](https://github.com/charter-worlds/scene-supply/security/advisories/new). Include the version, OS, minimal reproduction and impact. Omit credentials, personal paths and proprietary artwork. We aim to acknowledge within 48 hours, assess within seven days and provide mitigation for confirmed issues within 30 days.

## Trust model

Use trusted local packs. Review scripts and shaders before running them. The lock detects changed bytes, anyone able to replace the lock can also replace the content. Bake with a trusted Godot binary. Imported models must be standalone static GLBs. Source and attribution metadata become visible to anyone receiving the catalog.

The default CLI works offline, with no telemetry, daemon, shell command input or credential lookup. Use a standard user account and a fresh writable output directory. Large local files can exhaust memory or disk. Run untrusted projects in an isolated environment.
