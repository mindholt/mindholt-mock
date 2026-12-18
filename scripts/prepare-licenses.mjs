import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFileSync(file, "utf8");
const manifest = (dir) => JSON.parse(read(join(dir, "package.json")));

// Follow each package's own resolution paths, including pnpm's virtual store and nested versions.
function dependencies() {
  const packages = new Map();
  function visit(parent, name, optional) {
    const from = createRequire(join(parent, "package.json"));
    const installed = from.resolve
      .paths(name)
      .map((dir) => join(dir, name))
      .find((dir) => existsSync(join(dir, "package.json")));
    if (!installed && optional) return;
    if (!installed) throw new Error(`Missing ${name} required by ${parent}`);
    const dir = realpathSync(installed);
    if (packages.has(dir)) return;
    const pkg = manifest(dir);
    packages.set(dir, { ...pkg, dir });
    for (const child of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies })) {
      visit(dir, child, !!pkg.optionalDependencies?.[child]);
    }
  }
  for (const name of Object.keys(manifest(root).dependencies)) visit(root, name, false);
  return [...packages.values()].sort((a, b) =>
    `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`, "en"),
  );
}

function notices(pkg) {
  const id = `${pkg.name}@${pkg.version}`;
  const files = readdirSync(pkg.dir, { withFileTypes: true }).filter(
    (entry) =>
      entry.isFile() && /^(licen[cs]e|copyright|notice|copying|ofl)([._-].*)?$/i.test(entry.name),
  );
  let text = files.map(({ name }) => read(join(pkg.dir, name))).join("\n");
  // These packages carry the parent repository license without a separate package file.
  if (!text && pkg.name.startsWith("@next/") && pkg.license === "MIT") {
    const next = join(root, "node_modules/next");
    if (manifest(next).version !== pkg.version) throw new Error(`Check Next.js license for ${id}`);
    text = read(join(next, "license.md"));
  }
  if (!text && id === "client-only@0.0.1" && pkg.license === "MIT") {
    text = read(join(root, "node_modules/react/LICENSE"));
  }
  if (!text && pkg.name.startsWith("@img/sharp-libvips-")) {
    text =
      "Native build platform only, not distributed in this static export.\n" +
      read(join(pkg.dir, "README.md"));
  }
  if (!text.trim()) throw new Error(`Missing license text for ${id}`);
  return `${id} (${pkg.license})\n${text}`;
}

export function licenseFiles() {
  const packages = dependencies();
  const files = {};
  const put = (name, value) => (files[name] = Buffer.from(value));
  put("shotcandy.txt", read(join(root, "LICENSE")));
  put("scenes.txt", ["SCENES.md", "HANDHELD.md"].map((name) => read(join(root, name))).join("\n\n"));
  const noticesList = packages.map(notices);
  // Next ships vendored copies outside the standard dependency graph.
  const vendor = join(root, "node_modules/next/dist/compiled");
  for (const file of readdirSync(vendor, { recursive: true }).sort()) {
    if (/(^|[/\\])(licen[cs]e|notice)([.](txt|md))?$/i.test(file)) {
      noticesList.push(
        `Next.js bundled notices · ${file.replaceAll("\\", "/")}\n${read(join(vendor, file))}`,
      );
    }
  }
  put(
    "third-party.txt",
    noticesList.join("\n\n------------------------------------------------\n\n"),
  );
  const fonts = packages.filter((pkg) => pkg.name.startsWith("@fontsource"));
  for (const font of fonts) {
    put(`fonts/${font.name.split("/")[1]}.txt`, read(join(font.dir, "LICENSE")));
  }
  const media = packages.find((pkg) => pkg.name === "mediabunny");
  if (media?.license !== "MPL-2.0" || manifest(root).dependencies.mediabunny !== media.version)
    throw new Error("Review Mediabunny version and license");
  const src = join(media.dir, "src");
  const names = ["LICENSE", "README.md", "package.json"];
  for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
    if (entry.isFile()) names.push(join(entry.parentPath, entry.name).slice(media.dir.length + 1));
  }
  const archive = Object.fromEntries(
    names.sort().map((name) => [name.replaceAll("\\", "/"), readFileSync(join(media.dir, name))]),
  );
  if (!archive["src/index.ts"]) throw new Error("Missing Mediabunny source");
  put("mediabunny/MPL-2.0.txt", archive.LICENSE);
  put("mediabunny/source.zip", zipSync(archive, { mtime: new Date(2000, 0, 1) }));
  put(
    "index.html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Licenses · MindHolt Mock</title>
<style>body{max-width:44rem;margin:5vh auto;padding:0 5%;font:16px/1.65 system-ui;background:#faf9f6;color:#252521}h2{margin:2rem 0 .3rem;font-size:1.16rem}a{color:#a63616;text-underline-offset:3px}li{margin:.45rem 0}</style></head>
<body><main><a href="/">← MindHolt Mock</a><h1>Licenses &amp; credits</h1>
<h2>Shotcandy</h2><p>MindHolt Mock is based on <a href="https://github.com/btahir/shotcandy/tree/2fa40ad15e6a31f234c87800afdc0c843c2fae9e">Shotcandy</a> by Bilal Tahir. Copyright © 2026 Bilal Tahir. <a href="shotcandy.txt">MIT license</a></p>
<h2>Software</h2><p><a href="third-party.txt">Third-party software notices and licenses</a> for installed production dependencies. Some packages support the build and may not be included in the browser.</p>
<h2>Mediabunny ${media.version}</h2><p>Mediabunny's source files are provided under the <a href="mediabunny/MPL-2.0.txt">Mozilla Public License 2.0</a>. <a download href="mediabunny/source.zip">Download corresponding TypeScript source (ZIP)</a> from the installed package.</p>
<h2>Fonts · SIL Open Font License 1.1</h2><ul>
<li><a href="fonts/bricolage-grotesque.txt">Bricolage Grotesque</a></li>
<li><a href="fonts/figtree.txt">Figtree</a></li>
<li><a href="fonts/geist-mono.txt">Geist Mono</a></li></ul>
<h2>Studio photography</h2><p>Unsplash images are covered separately by the <a href="https://unsplash.com/license">Unsplash License</a>. See the <a href="scenes.txt">scene sources and credits</a>.</p>
</main></body></html>\n`,
  );
  return files;
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, data] of Object.entries(licenseFiles())) {
    const path = join(root, "public/licenses", name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
    console.log(`licenses/${name} (${data.length} bytes)`);
  }
}
