import {execFileSync} from "node:child_process";
import {mkdtempSync,readFileSync,rmSync,writeFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
import {verifiedArchive} from "./verified-archive.mjs";

const slug="scene-supply";
const name="@charter-worlds/"+slug;
const dir=mkdtempSync(join(tmpdir(),slug+"-"));
const opts={encoding:"utf8",timeout:90000,stdio:["ignore","pipe","pipe"],windowsHide:true};
const run=(...args)=>execFileSync(process.execPath,args,{...opts,cwd:dir});
const npm=process.env.npm_execpath;
assert.ok(npm,"Use npm run smoke");
try {
  const [pack]=JSON.parse(execFileSync(process.execPath,[npm,"pack","--ignore-scripts","--json","--pack-destination",dir],opts));
  assert.equal(pack.name,name);
  assert.equal(pack.version,JSON.parse(readFileSync("package.json")).version);
  const files=new Set(pack.files.map(x=>x.path));
  for(const path of ["LICENSE","ART.md","README.md","godot/finish/manifest.json","godot/finish/wood.png","library/forge-wall/r2/asset.glb"])assert.ok(files.has(path),path);
  for(const path of files)assert.doesNotMatch(path,/(^|\/)(node_modules|\.godot|\.env|site|test|packages|\.github)(\/|$)|\.(?:log|uid|import)$/);
  assert.equal(verifiedArchive(dir,pack.integrity),"./"+pack.filename);
  writeFileSync(join(dir,"package.json"),'{"private":true,"type":"module"}');
  run(npm,"install","--offline","--ignore-scripts","--no-audit","--no-fund","--omit=optional","./"+pack.filename);
  const base=join(dir,"node_modules",name);
  const entry=join(base,"supply.mjs");
  assert.ok(existsSync(join(dir,"node_modules",".bin",slug+(process.platform==="win32"?".cmd":""))));
  assert.match(run(entry,"--help"),/pack/);
  assert.match(run(entry,"find","repair small parts after dark"),/night-repairs/);
  assert.match(run(entry,"pack","--task","night-repairs","bench"),/5 packed/);
  assert.match(run(entry,"verify","bench"),/5 verified/);
  assert.match(run(entry,"check"),/31 verified/);
  run("--input-type=module","-e",'import {findTasks} from "@charter-worlds/scene-supply/intent";if(findTasks("tie up a barge")[0].id!=="moor-boat")process.exit(1)');
  console.log(pack.name,pack.version,files.size,"files",pack.size,"bytes, clean installation passed");
} finally {
  rmSync(dir,{recursive:true,force:true});
}
