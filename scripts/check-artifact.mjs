import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { verifiedArchive } from "./verified-archive.mjs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Run against the archive that will be published, including for workspace roots.
const npm = process.env.npm_execpath;
assert.ok(npm, "Run with npm run check:artifact");
const options = { encoding: "utf8", timeout: 90000, stdio: ["ignore", "pipe", "inherit"] };
const root = JSON.parse(readFileSync("package.json", "utf8"));
const [pack] = JSON.parse(execFileSync(process.execPath,
  [npm, "pack", "--ignore-scripts", "--json", "--pack-destination", "."], options));
assert.equal(pack.name, root.name);
assert.equal(pack.version, root.version);
const scratch = mkdtempSync(join(tmpdir(), "packed-root-"));
try {
  // Shipcheck 1.0.13 only considers child packages when workspaces exist.
  // Give it exactly one child, the unmodified npm archive.
  writeFileSync(join(scratch, "package.json"), JSON.stringify({
    name: "release-review", private: true, workspaces: ["package"]
  }));
  const expected = pack.files.map(file => "package/" + file.path).sort();
  const members = execFileSync("tar", ["-tzf", pack.filename], options).trimEnd().split(/\r?\n/);
  assert.deepEqual(members.sort(), expected, "Archive differs from the npm pack list");
  execFileSync("tar", ["-xzf", pack.filename, "-C", scratch], options);
  const dir = join(scratch, "package");
  for (const { path, size } of pack.files) {
    assert.equal(statSync(join(dir, path)).size, size, path);
  }
  const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  assert.equal(manifest.name, root.name);
  assert.equal(manifest.version, root.version);
  for (const gate of ["pack", "secrets"]) {
    let result;
    try {
      result = JSON.parse(execFileSync(process.execPath, [
        npm, "exec", "--yes", "--package=@mcptoolshop/shipcheck@1.0.13", "--",
        "shipcheck", gate, "--root", scratch, "--json"
      ], options));
    } catch (error) {
      // A secret finding can contain private content. Keep it out of CI logs.
      if (gate === "pack" && error.stdout) console.error(error.stdout);
      throw new Error("Shipcheck " + gate + " failed. Inspect the archive locally.");
    }
    assert.equal(result.status, "pass", gate);
    assert.equal(result.checked, 1, gate + " must check the published root");
    if (gate === "secrets") assert.ok(result.filesScanned > 0, "No files scanned");
    console.log(gate, result);
  }
  const archive = verifiedArchive(".", pack.integrity);
  assert.equal(archive, "./" + pack.filename);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, "archive=" + archive + "\n");
  }
  console.log(pack.filename, pack.files.length, "files", pack.integrity);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
