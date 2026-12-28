import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POST.json"), "utf8");
const data: unknown = JSON.parse(raw);

if (typeof data !== "object" || data === null || !("url" in data)) {
  throw new Error("POST.json must contain a url field");
}

const value = (data as { url: unknown }).url;
if (typeof value !== "string") {
  throw new Error("POST.json url must be a string");
}

const parsed = new URL(value);
if (parsed.protocol !== "https:") {
  throw new Error("url must use https");
}
if (parsed.hostname !== "x.com" && parsed.hostname !== "www.x.com") {
  throw new Error("url must be on x.com");
}

const match = parsed.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?$/);
if (!match) {
  throw new Error("url must be an X status URL");
}

const canonical = `https://x.com/${match[1]}/status/${match[2]}`;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "output.json"), JSON.stringify({ url: canonical }) + "\n", "utf8");
