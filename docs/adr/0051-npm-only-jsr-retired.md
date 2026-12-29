# npm only; JSR is retired

ReadyRun publishes to npm only. JSR gets no new versions; `@readyrun/readyrun` stays on JSR at 0.3.0, marked as moved to npm. This supersedes the "and JSR" part of ADR 0045. Changesets, the Version Packages PR, trusted publishing and the release-guidance comment stay as ADR 0045 describes them.

Why: the npm package is the one Consumers should use. It puts `readyrun` on PATH and ships compiled JavaScript; the JSR npm-compat tarball strips `bin`. Two registries doubled the release surface (two version checks, two publish steps, a second manifest to keep in lockstep) for no user who needed JSR.

## Consequences

- `jsr.json` is gone. `scripts/sync-version.ts` keeps only `package-lock.json` in lockstep with `package.json`.
- `scripts/release.ts` checks and publishes npm only.
- The release-guidance comment reads the published file set from `package.json` `files`, tracing `dist` back to the sources `tsconfig.build.json` compiles.
- CI runs `npm pack --dry-run` where it ran `npx jsr publish --dry-run`.
- ADR 0020 and ADR 0045 stay as history.
