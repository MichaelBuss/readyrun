import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isNpmAlreadyPublished,
  isNpmSetupError,
  npmSetupInstructions,
  planRelease,
} from "../scripts/release.ts";

test("a version not on npm publishes there", () => {
  assert.deepEqual(planRelease({ version: "0.2.0", npmVersions: ["0.1.5"] }), { npm: true });
});

test("a version already on npm is not re-published", () => {
  assert.deepEqual(planRelease({ version: "0.2.0", npmVersions: ["0.1.5", "0.2.0"] }), {
    npm: false,
  });
});

test("registry rejections that a human must fix count as setup errors", () => {
  assert.equal(isNpmSetupError("npm error 404 Not Found - Package name not found"), true);
  assert.equal(
    isNpmSetupError("npm error 403 Forbidden - You do not have permission to publish"),
    true,
  );
  assert.equal(isNpmSetupError("npm error code ENEEDAUTH"), true);
  assert.equal(isNpmSetupError("npm error 402 Payment Required"), true);
});

test("transient npm failures are not setup errors", () => {
  assert.equal(isNpmSetupError("npm error network ECONNRESET"), false);
  assert.equal(isNpmSetupError("npm error ETIMEDOUT"), false);
  assert.equal(isNpmSetupError("npm error 500 Internal Server Error"), false);
});

test("an already-published race is recognized, not misread as a setup problem", () => {
  const stderr = "npm error 409 Conflict - Cannot publish over the previously published versions: 0.2.0.";
  assert.equal(isNpmAlreadyPublished(stderr), true);
  assert.equal(isNpmSetupError(stderr), false);
});

test("the setup instructions name the scope, trusted publishing, and the re-run", () => {
  const text = npmSetupInstructions("@readyrun/readyrun", "0.2.0");
  assert.match(text, /npmjs\.com/);
  assert.match(text, /@readyrun/);
  assert.match(text, /trusted publishing/i);
  assert.match(text, /re-run/i);
});
