import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Accept only the regular file that was reviewed, never a glob or a link.
export function verifiedArchive(directory, expected) {
  const archives = readdirSync(directory).filter(path => path.endsWith(".tgz"));
  if (archives.length !== 1) throw new Error("Expected exactly one npm archive");
  const [file] = archives;
  const path = join(directory, file);
  if (!/^[a-z0-9][a-z0-9._-]*\.tgz$/.test(file) || !lstatSync(path).isFile()) {
    throw new Error("Invalid npm archive path");
  }
  const actual = "sha512-" + createHash("sha512").update(readFileSync(path)).digest("base64");
  if (actual !== expected) throw new Error("npm archive differs from the reviewed SHA-512");
  return "./" + file;
}
