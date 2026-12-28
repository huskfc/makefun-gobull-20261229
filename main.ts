// GoBull make.fun builder
// Reads POST.json beside this file, validates an https x.com status URL,
// and writes the canonical URL to MAKEFUN_OUTPUT_DIR/output.json and POST.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const inputPath = path.join(here, "POST.json");
const raw = fs.readFileSync(inputPath, "utf8");
const data = JSON.parse(raw);

if (!data || typeof data.url !== "string") {
  throw new Error("POST.json must contain a string url");
}

const parsed = new URL(data.url.trim());

if (parsed.protocol !== "https:") {
  throw new Error("url must use https");
}

if (parsed.hostname !== "x.com" && parsed.hostname !== "www.x.com") {
  throw new Error("url hostname must be x.com");
}

const match = parsed.pathname.match(/^\/([A-Za-z0-9_]+)\/status\/(\d+)\/?$/);
if (!match) {
  throw new Error("url must be an x.com status URL");
}

const canonical = `https://x.com/${match[1]}/status/${match[2]}`;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || here;
fs.mkdirSync(outputDir, { recursive: true });

const payload = JSON.stringify({ url: canonical }) + "\n";
fs.writeFileSync(path.join(outputDir, "output.json"), payload);
fs.writeFileSync(path.join(outputDir, "POST.json"), payload);

console.log(canonical);
