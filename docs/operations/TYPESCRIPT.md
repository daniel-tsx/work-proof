# Cookd — TypeScript toolchain

Status: **current** · Last verified: **2026-08-09** (Next.js 16.3 + TypeScript 7 audit)

Why this repo has **two** TypeScript versions installed, what each one is for,
and what has to happen before we can delete one of them.

## The short version

| Command | Compiler | Purpose |
| --- | --- | --- |
| `pnpm typecheck` | **TypeScript 7.0.2** (native/Go) | The type check. Run this. |
| `pnpm typecheck:ts6` | TypeScript 6.0.3 (JS) | Temporary migration cross-check. |
| `pnpm lint` | TypeScript 6.0.3 (JS API) | typescript-eslint parses with it. |
| `pnpm build` | TypeScript 6.0.3 (JS API) | Next's own build-time type check. |

Both compilers read the same `tsconfig.json` and, as of the last verification,
both report zero errors.

## Why two

TypeScript 7 is the native port. The installed package ships the native `tsc`
CLI but not the JavaScript compiler API required by existing JS-based tooling.
Every tool that imports `typescript` programmatically therefore still needs a
compatible JavaScript implementation.

In this repo exactly one thing does: **typescript-eslint**, pulled in by
`eslint-config-next/typescript`. Its peer range is `>=4.8.4 <6.1.0`, and with
TypeScript 7 installed as `typescript` ESLint crashes on startup:

```
TypeError: Cannot read properties of undefined (reading 'Cjs')
    at @typescript-eslint/typescript-estree/dist/create-program/shared.js
```

That is not a peer-range warning — it is a hard failure, verified on
typescript-eslint 8.61.1. No application code in `src/`, `scripts/`, or
`tests/` imports the compiler API, so typescript-eslint is the only blocker.

## How it is wired

`package.json` follows [Microsoft's aliasing guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/):

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@^7.0.2",
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

- `@typescript/native` is really `typescript@7`, and it owns the `tsc` binary.
- `typescript` is really `@typescript/typescript6`, which re-exports the
  TypeScript 6 API and deliberately names its CLI `tsc6` so the two never
  collide on `node_modules/.bin/tsc`.

So `require("typescript")` → TypeScript 6 (ESLint, editors, Next's build
check), while `tsc` → TypeScript 7.

### Why `experimental.useTypeScriptCli: false`

Next.js 16.3 type-checks builds by shelling out to the project-local `tsc`.
It finds that binary by resolving `typescript/package.json` and reading
`bin.tsc` — which the TypeScript 6 compat package does not have (it only has
`bin.tsc6`). Next then concludes TypeScript is missing and tries to reinstall
it, overwriting the alias.

`next.config.ts` sets `experimental.useTypeScriptCli: false` so the build uses
the compiler API instead. TypeScript 6 still ships that API, so the check runs
normally — it is simply the pre-16.3 code path, not a disabled check.

**Cost:** small. TypeScript 6 checks this project in about the same time as 5.9
did (~10s both, measured over three cold runs each), so the build's type-check
step did not regress. The cost is opportunity, not time spent: TypeScript 7's
CLI checks the same project in ~1.5s, so the build is leaving roughly 9s on the
table until the alias can go away.

`pnpm typecheck` already collects the win — ~10.3s on TypeScript 5.9 to **~1.96s**
on TypeScript 7, about 5× faster.

## Removing the TypeScript 6 alias

All of this collapses to a one-line dependency once **typescript-eslint
supports the TypeScript 7.1 compiler API**. Watch
[typescript-eslint#12518](https://github.com/typescript-eslint/typescript-eslint/issues/12518).

When it does:

1. Replace both alias entries with `"typescript": "^7.x"`.
2. Delete `experimental.useTypeScriptCli: false` from `next.config.ts` — the
   default CLI checker will then find TypeScript 7's `tsc` and the build's
   type-check step should drop to ~1.5s.
3. Delete the `typecheck:ts6` script and this section.
4. Run `pnpm lint && pnpm typecheck && pnpm build`.

## Editors

The repo does not commit a `.vscode/settings.json`, so editors use their own
configured TypeScript support. The `next` language-service plugin remains in
`tsconfig.json` for editors that use the JavaScript TypeScript service.

"Use Workspace Version" is **not** available, though. `node_modules/typescript`
(the compat package) ships `lib/typescript.js` and `lib/tsserverlibrary.js` but
no `lib/tsserver.js`, which is the file editors look for. The real TypeScript 6
package that provides it is nested inside pnpm's store at a version-pinned path
that changes on every bump, so it isn't worth pinning `typescript.tsdk` to.

TypeScript 7's native editor path is an LSP/extension rather than the legacy
workspace `tsserver.js` lookup. This repo does not force either editor choice;
the compiler split is limited to repeatable CLI, lint, and build behavior.

## tsconfig notes

`tsconfig.json` was already compatible with the TypeScript 6/7 defaults and
needed **no changes**. For the record, the things TypeScript 6 tightened and
where this project already stood:

| Change in TS 6/7 | This repo |
| --- | --- |
| `baseUrl` removed | Not used — `paths` are tsconfig-relative |
| `moduleResolution: "node"`/`"node10"` removed | Already `"bundler"` |
| `target: "es5"` removed | Already `ES2017` |
| `esModuleInterop` can't be `false` | Already `true` |
| `ignoreDeprecations` | Not used |
| `types` default tightened | Node globals still resolve — verified with a `NodeJS.ProcessEnv` / `Buffer` probe |

`skipLibCheck: true` predates this work and was left alone; it was not added to
paper over upgrade errors.
