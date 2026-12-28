// GoBull quote entry by yin.
// Reads POST.json next to this file, checks it names one public X status,
// and writes the canonical address to the output directory.
// Node stdlib only. No network. Same input, same output bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PostFile = { url?: unknown };

const here = dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(readFileSync(join(here, "POST.json"), "utf8")) as PostFile;

if (typeof parsed.url !== "string" || parsed.url.length === 0) {
  throw new Error("POST.json must carry a url string");
}

const address = new URL(parsed.url);
const hosts = new Set(["x.com", "www.x.com", "twitter.com", "www.twitter.com"]);
if (address.protocol !== "https:" || !hosts.has(address.hostname)) {
  throw new Error("url must be an https x.com address");
}

const match = address.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?$/);
if (!match) throw new Error("url must point at one status post");

const canonical = `https://x.com/${match[1]}/status/${match[2]}`;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POST.json"), JSON.stringify({ url: canonical }, null, 2) + "\n");
console.log("POST.json ok:", canonical);
