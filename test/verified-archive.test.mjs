import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { verifiedArchive } from "../scripts/verified-archive.mjs";

test("only one unchanged archive with an explicit integrity value can be published", t => {
  const dir = mkdtempSync(join(tmpdir(), "reviewed-package-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const body = Buffer.from("an archive");
  const sri = "sha512-" + createHash("sha512").update(body).digest("base64");
  const path = join(dir, "sample-0.1.0.tgz");
  assert.throws(() => verifiedArchive(dir, sri), /exactly one/);
  writeFileSync(path, body);
  assert.equal(verifiedArchive(dir, sri), "./sample-0.1.0.tgz");
  for (const value of [undefined, "", " ", sri + " ", sri.slice(7)]) {
    assert.throws(() => verifiedArchive(dir, value), /SHA-512/);
  }
  writeFileSync(path, "An archive");
  assert.throws(() => verifiedArchive(dir, sri), /SHA-512/);
  renameSync(path, join(dir, "-bad.tgz"));
  assert.throws(() => verifiedArchive(dir, sri), /path/);
  writeFileSync(path, body);
  assert.throws(() => verifiedArchive(dir, sri), /exactly one/);
});

test("smoke test verifies archive integrity and installs offline without running scripts", () => {
  const smoke = readFileSync(new URL("../scripts/smoke.mjs", import.meta.url), "utf8");
  assert.match(smoke, /verifiedArchive\(/);
  assert.match(smoke, /"pack","--ignore-scripts"/);
  assert.match(smoke, /"install","--offline","--ignore-scripts"/);
});
