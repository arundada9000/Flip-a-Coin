// Serves dist/ the way Netlify does: /help finds help.html, and unknown paths get 404.html.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { watch } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../dist", import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".md": "text/plain; charset=utf-8",
};
const isFile = (p) => stat(p).then((s) => s.isFile(), () => false);

export function serve(port = 0, root = ROOT) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).split(sep).join("/");
    const tries = path.endsWith("/") ? [`${path}index.html`] : [path, `${path}.html`, `${path}/index.html`];
    let file;
    for (const t of tries) if (await isFile(join(root, t))) { file = join(root, t); break; }
    res.statusCode = file ? 200 : 404;
    file ||= join(root, "404.html");
    res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    try {
      res.end(await readFile(file));
    } catch {
      res.end("Not built yet. Run: node build.mjs");
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ server, url: `http://localhost:${server.address().port}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // its own folder, so a build for the tests never collides with a rebuild here
  const OUT = "dist-dev";
  const build = () => spawnSync(process.execPath, ["build.mjs"], { stdio: "inherit", env: { ...process.env, OUT } });
  build();
  const { url } = await serve(Number(process.env.PORT) || 4180, fileURLToPath(new URL(`../${OUT}`, import.meta.url)));
  console.log(`EasyFlipping is on ${url}`);
  if (process.argv.includes("--watch")) {
    let timer;
    watch("src", { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 150); });
  }
}
