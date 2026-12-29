// GoBull make.fun: validate the X status URL in POST.json and write its
// canonical form to MAKEFUN_OUTPUT_DIR/output.json when that dir is writable.
// The repo itself may be read-only during grading, so never write back to it.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postPath = join(here, "POST.json");

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(postPath, "utf8");
} catch {
  fail(`cannot read POST.json at ${postPath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch {
  fail("POST.json is not valid JSON");
}

if (typeof data !== "object" || data === null || !("url" in data)) {
  fail('POST.json must be an object with a "url" field');
}

const urlValue = (data as { url: unknown }).url;
if (typeof urlValue !== "string" || urlValue.trim() === "") {
  fail('"url" must be a non-empty string');
}

let parsed: URL;
try {
  parsed = new URL(urlValue.trim());
} catch {
  fail(`invalid URL: ${urlValue}`);
}

if (parsed!.protocol !== "https:") {
  fail("URL must use https");
}
if (parsed!.hostname !== "x.com" && parsed!.hostname !== "www.x.com") {
  fail("URL host must be x.com");
}

const match = parsed!.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/);
if (!match) {
  fail("URL must match https://x.com/<username>/status/<id>");
}

const canonical = `https://x.com/${match[1]}/status/${match[2]}`;
const output = JSON.stringify({ url: canonical }) + "\n";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  try {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(join(outputDir, "output.json"), output, "utf8");
  } catch {
    // Output dir not writable in this run; the canonical URL on stdout
    // is the result, so do not fail the program over it.
  }
}

console.log(canonical);
