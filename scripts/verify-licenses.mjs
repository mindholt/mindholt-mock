import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";
import { licenseFiles } from "./prepare-licenses.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = join(resolve(root, process.argv[2] ?? "out"), "licenses");
const expected = licenseFiles();
for (const [name, data] of Object.entries(expected)) {
  const copy = readFileSync(join(dir, name));
  assert(copy.length && data.equals(copy), `Mismatched or empty ${name} in ${dir}`);
}
const html = expected["index.html"].toString();
for (const name of Object.keys(expected)) {
  if (name !== "index.html") assert(html.includes(`href="${name}"`), `Missing link to ${name}`);
}
assert.match(
  expected["shotcandy.txt"].toString(),
  /Copyright \(c\) 2026 Bilal Tahir[\s\S]+Permission is hereby granted[\s\S]+IN THE\s+SOFTWARE\./,
);
for (const name of ["bricolage-grotesque", "figtree", "geist-mono"]) {
  assert.match(
    expected[`fonts/${name}.txt`].toString(),
    /Copyright[\s\S]+SIL Open Font License, Version 1\.1[\s\S]+DISCLAIMER/i,
  );
}
const archive = unzipSync(readFileSync(join(dir, "mediabunny/source.zip")));
assert(Buffer.from(archive.LICENSE).equals(expected["mediabunny/MPL-2.0.txt"]));
assert.match(
  expected["mediabunny/MPL-2.0.txt"].toString(),
  /Mozilla Public License Version 2\.0[\s\S]+Exhibit B/,
);
assert(archive["src/index.ts"]?.length, "Missing source entry point");
const version = JSON.parse(Buffer.from(archive["package.json"]).toString()).version;
assert(html.includes(`Mediabunny ${version}`));
console.log(
  `Verified ${Object.keys(expected).length} files in ${dir} including Mediabunny ${version} (${Object.keys(archive).length} ZIP entries).`,
);
