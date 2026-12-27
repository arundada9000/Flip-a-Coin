// Checks the built files in dist/. Run after: node build.mjs
import { gzipSync } from "node:zlib";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "../src/art.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, process.env.OUT || "dist");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST);
const pages = files.filter((f) => f.endsWith(".html")).map((f) => ({ name: relative(DIST, f).replaceAll("\\", "/"), html: readFileSync(f, "utf8") }));
const find = (html, re) => html.match(re)?.[1];
const there = (path) => {
  const p = decodeURIComponent(path.split(/[?#]/)[0]);
  return [p, `${p}.html`, `${p.replace(/\/$/, "")}/index.html`].some((x) => existsSync(join(DIST, x)) && statSync(join(DIST, x)).isFile());
};
const unent = (s) => s.replace(/&#?\w+;/g, "x");

test("every page has one h1, a title and a description of a sensible length", () => {
  for (const { name, html } of pages) {
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${name}: h1`);
    const title = unent(find(html, /<title>(.*?)<\/title>/));
    const desc = unent(find(html, /<meta name="description" content="(.*?)">/));
    assert.ok(title.length >= 10 && title.length <= 75, `${name}: title is ${title.length} long`);
    if (!/noindex/.test(html)) assert.ok(desc.length >= 70 && desc.length <= 170, `${name}: description is ${desc.length} long`);
  }
  for (const re of [/<title>(.*?)<\/title>/, /<meta name="description" content="(.*?)">/]) {
    const all = pages.map((p) => find(p.html, re));
    assert.equal(new Set(all).size, all.length, "titles and descriptions are unique");
  }
});

test("every local link, script, style and image exists, and so does every #anchor", () => {
  for (const { name, html } of pages) {
    const flat = html.replace(/<script[\s\S]*?<\/script>/g, (m) => m.split(">")[0]);
    for (const [, url] of flat.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(url)) continue;
      assert.ok(url.startsWith("#") || url.startsWith("/"), `${name}: relative link ${url}`);
      if (url.startsWith("#")) assert.ok(html.includes(`id="${url.slice(1)}"`), `${name}: ${url}`);
      else assert.ok(there(url), `${name}: ${url} is missing`);
    }
    assert.ok(!html.includes("%A%") && !/undefined|\[object/.test(flat), `${name}: template leak`);
  }
});

test("every sprite icon that is used has been drawn", () => {
  const known = new Set([...ICONS, "h", "t"]);
  for (const f of files.filter((x) => /\.(html|js)$/.test(x))) {
    const s = readFileSync(f, "utf8");
    for (const [, id] of s.matchAll(/sprite\.svg#(\w+)"/g)) assert.ok(known.has(id), `${relative(DIST, f)}: ${id}`);
    for (const [, id] of s.matchAll(/\bicon(?:\(|: )"(\w+)"/g)) assert.ok(known.has(id), `${relative(DIST, f)}: ${id}`);
  }
});

test("structured data parses, and share images exist", () => {
  for (const { name, html } of pages) {
    const ld = JSON.parse(find(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/));
    assert.ok(ld["@graph"].some((x) => x["@type"] === "Person" && x.name === "Arun Neupane"), `${name}: author`);
    const og = find(html, /property="og:image" content="([^"]+)"/);
    assert.ok(there(new URL(og).pathname), `${name}: ${og}`);
    if (name.startsWith("blog/") && name !== "blog/index.html") assert.ok(ld["@graph"].some((x) => x["@type"] === "BlogPosting" && x.datePublished), name);
  }
});

test("the developer is credited, with a link, on every page", () => {
  for (const { name, html } of pages) {
    assert.match(html, /Struck by <a href="\/developer">Arun Neupane/, name);
    assert.ok(html.includes("https://arundada9000.vercel.app"), name);
  }
});

test("sitemap lists every public page and nothing else", () => {
  const map = readFileSync(join(DIST, "sitemap.xml"), "utf8");
  const locs = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const wanted = pages.filter((p) => !/name="robots" content="noindex"/.test(p.html)).map((p) => find(p.html, /rel="canonical" href="([^"]+)"/));
  assert.deepEqual([...locs].sort(), [...wanted].sort());
});

test("the installed app has all its pictures, at the size it claims", () => {
  const m = JSON.parse(readFileSync(join(DIST, "manifest.json"), "utf8"));
  for (const i of [...m.icons, ...m.screenshots, ...m.shortcuts.flatMap((s) => s.icons)]) {
    assert.ok(there(i.src), i.src);
    if (i.type !== "image/png") continue;
    const b = readFileSync(join(DIST, i.src));
    assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src);
  }
  for (const s of m.shortcuts) assert.ok(there(s.url === "/" ? "/index.html" : s.url), s.url);
  const need = JSON.parse(find(readFileSync(join(DIST, "sw.js"), "utf8"), /NEED = (\[.*?\]);/));
  for (const u of need) assert.ok(there(u === "/" ? "/index.html" : u), `offline copy: ${u}`);
});

test("text sources are plain ASCII", () => {
  const own = [...walk(join(ROOT, "src")), ...walk(join(ROOT, "scripts")), ...walk(join(ROOT, "test")), ...files.filter((f) => /\.(txt|xml|json|js|css)$/.test(f)), ...["README.md", "CHANGELOG.md", "CONTRIBUTING.md", "build.mjs"].map((f) => join(ROOT, f))];
  for (const f of own.filter((x) => /\.(m?js|css|json|txt|xml|md)$/.test(x))) {
    const bad = readFileSync(f, "utf8").replace(/^\ufeff/, "").match(/[^\x00-\x7f]/);
    assert.ok(!bad, `${relative(ROOT, f)}: ${bad?.[0]}`);
  }
});

test("the first page stays light", () => {
  const css = files.find((f) => f.endsWith("style.css"));
  // compressed, because that is what is sent
  const sent = (f) => gzipSync(readFileSync(f)).length;
  assert.ok(sent(css) < 20_000, `style.css is ${sent(css)}`);
  const js = files.filter((f) => /assets.*\.js$/.test(f)).reduce((n, f) => n + sent(f), 0);
  assert.ok(js < 70_000, `all scripts are ${js}`);
});
