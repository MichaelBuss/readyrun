import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("npm ships compiled JS, not TypeScript sources", async () => {
  const pkg = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  ) as {
    name: string;
    bin: Record<string, string>;
    exports: Record<string, string>;
    files: string[];
  };
  assert.equal(pkg.name, "@readyrun/readyrun");

  // Node refuses to strip types under node_modules, so npm entry points
  // point at compiled JS.
  assert.equal(pkg.exports["."], "./dist/mod.js");
  assert.equal(pkg.exports["./cli"], "./dist/cli.js");
  assert.equal(pkg.bin["readyrun"], "dist/cli.js");
  assert.match(pkg.exports["."], /\.js$/);
  assert.match(pkg.exports["./cli"], /\.js$/);

  // The npm tarball ships the compiled output, not the sources.
  assert.ok(pkg.files.includes("dist"), "files must include dist");
  assert.ok(!pkg.files.includes("src"), "files must not ship src");
});
