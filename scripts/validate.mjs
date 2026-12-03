import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const walk = (directory) => readdirSync(directory, { withFileTypes: true })
  .flatMap((entry) => entry.isDirectory() ? walk(resolve(directory, entry.name)) : [resolve(directory, entry.name)]);
const files = ["AGENTS.md", ...["src", "public", "styles", "docs", "scripts"].flatMap(walk)];
const changedFiles = new Set([
  ...spawnSync("git", ["diff", "--name-only"], { encoding: "utf8" }).stdout.trim().split("\n"),
  ...spawnSync("git", ["ls-files", "--others", "--exclude-standard"], { encoding: "utf8" }).stdout.trim().split("\n"),
].map((file) => resolve(file.trim())));
let modules = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  if (changedFiles.has(resolve(file))) {
    assert.match(source, /[^\r\n]\r?\n$/, `${file}: expected exactly one final newline`);
  }
  if (/\.(?:m?js)$/.test(file)) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    modules += 1;
    if (file.startsWith(resolve("src")) && source.includes("localStorage") && !file.startsWith(resolve("src/shared/storage"))) {
      assert.fail(`${file}: localStorage belongs exclusively to shared/storage`);
    }
  }
  const html = file.endsWith(".html");
  const baseHref = html ? source.match(/<base\s+href=["']([^"']+)["'][^>]*>/)?.[1] : null;
  const referenceDirectory = resolve(dirname(file), baseHref ?? ".");
  if (baseHref) assert.ok(existsSync(referenceDirectory), `${file}: missing base ${baseHref}`);
  const references = file.endsWith(".js") || file.endsWith(".mjs")
    ? [...source.matchAll(/(?:from|import)\s*["']([^"']+)["']/g)].map((match) => match[1])
    : html
      ? [...source.replace(/<base\b[^>]*>/g, "").matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1])
      : file.endsWith(".css")
        ? [...source.matchAll(/@import\s+["']([^"']+)["']/g)].map((match) => match[1])
        : file === "AGENTS.md"
          ? [...source.matchAll(/\]\((docs\/[^)]+)\)/g)].map((match) => `./${match[1]}`)
          : [];
  for (const reference of references.filter((value) => value.startsWith("."))) {
    assert.ok(existsSync(resolve(referenceDirectory, reference)), `${file}: missing ${reference}`);
  }
}
assert.match(readFileSync(".gitignore", "utf8"), /^\/outputs\/$/m);
console.log(`Validated ${modules} JavaScript modules, local references, storage ownership, and text endings.`);
