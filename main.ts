// GoBull make.fun builder.
// Reads POST.json next to this file, validates that it contains an
// https://x.com/<username>/status/<id> URL, canonicalizes it, and writes
// {"url": canonical} to output.json and POST.json inside MAKEFUN_OUTPUT_DIR.
// Node standard library only. No dependencies.

(async (): Promise<void> => {
  const fs = await import("node:fs");
  const path = await import("node:path");

  // Folder containing this script (works in both ESM and CommonJS runners).
  const scriptDir: string =
    typeof __dirname !== "undefined"
      ? __dirname
      : path.dirname(path.resolve(process.argv[1] ?? "main.ts"));

  const postPath: string = path.join(scriptDir, "POST.json");
  const raw: string = fs.readFileSync(postPath, "utf8");
  const data: unknown = JSON.parse(raw);

  if (data === null || typeof data !== "object" || !("url" in data)) {
    throw new Error("POST.json must be an object with a url field");
  }
  const urlValue: unknown = (data as { url: unknown }).url;
  if (typeof urlValue !== "string" || urlValue.trim() === "") {
    throw new Error("POST.json url must be a non-empty string");
  }

  let parsed: URL;
  try {
    parsed = new URL(urlValue.trim());
  } catch {
    throw new Error(`Invalid URL in POST.json: ${urlValue}`);
  }

  if (parsed.protocol !== "https:") {
    throw new Error(`URL must use https: ${urlValue}`);
  }
  if (parsed.hostname !== "x.com" && parsed.hostname !== "www.x.com") {
    throw new Error(`URL host must be x.com: ${urlValue}`);
  }

  const match: RegExpMatchArray | null = parsed.pathname.match(
    /^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?$/,
  );
  if (match === null) {
    throw new Error(
      `URL path must be /<username>/status/<numeric id>: ${urlValue}`,
    );
  }

  const username: string = match[1];
  const statusId: string = match[2];
  const canonical: string = `https://x.com/${username}/status/${statusId}`;

  const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? process.cwd();
  fs.mkdirSync(outputDir, { recursive: true });

  const payload: string = JSON.stringify({ url: canonical }) + "\n";
  fs.writeFileSync(path.join(outputDir, "output.json"), payload, "utf8");
  fs.writeFileSync(path.join(outputDir, "POST.json"), payload, "utf8");

  console.log(canonical);
})().catch((err: unknown) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err));
  process.exit(1);
});
