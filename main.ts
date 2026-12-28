// GoBull quote entry: validate POST.json, copy it to the output dir.
// POST.json is one JSON object naming the X post address, e.g.
// {"url": "https://x.com/huskawesome/status/1234567890"}
// Node stdlib only, no network, deterministic output bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POST.json"), "utf8");
const data = JSON.parse(raw) as { url?: unknown };
if (typeof data.url !== "string") throw new Error("POST.json needs a url string");
const u = new URL(data.url);
if (u.protocol !== "https:") throw new Error("url must be https");
if (!["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(u.hostname)) {
  throw new Error("url must be on x.com");
}
const m = u.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?$/);
if (!m) throw new Error("url must be a status address");
const out = { url: `https://x.com/${m[1]}/status/${m[2]}` };
const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "POST.json"), JSON.stringify(out, null, 2) + "\n");
console.log("POST.json ok:", out.url);
