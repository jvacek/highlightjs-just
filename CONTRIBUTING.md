# Contributing

## Setup

You need Node 22+, [`just`](https://just.systems) and [`prek`](https://github.com/j178/prek) (or `pre-commit`).

```sh
just setup   # npm ci, and install the git hooks
just --list  # all tasks
```

## Changing the grammar

The grammar is `src/languages/just.js`. Builtin, setting and attribute lists follow the
[just manual](https://just.systems/man/en/); use it as the source of truth.

1. Add or edit a fixture in `test/markup/just/NAME.txt`.
2. Run `just update-expect` to rewrite `NAME.expect.txt`, and review the diff.
3. Run `just preview` to check the result in a browser.
4. Run `just test`.

If you change relevance (detection weights), also run `just detect-corpus`. It checks that Just doesn't change the
detected language of any of highlight.js's own samples.

## Tests

- `test/markup/just/`: highlighted output compared with `*.expect.txt`. Same layout as highlight.js's markup tests.
- `test/detect/just/`: justfiles that must auto-detect as Just.
- `test/detect/other/`: samples from other languages whose detection must not change. `*.hljs.txt` files come from
  highlight.js (BSD-3-Clause, see `HIGHLIGHTJS-LICENSE`).
- `test/dist.test.js`: the CommonJS and CDN bundles load.

## Releasing

Run `just release patch` (or `minor`, `major`) on a clean `main`. It bumps the version, commits, tags and pushes. The
tag starts `.github/workflows/release.yml`, which tests and publishes to npm with
[trusted publishing](https://docs.npmjs.com/trusted-publishers) (no npm token, provenance included) and creates a
GitHub release.

The trusted publisher on npmjs.com is GitHub Actions, repository `jvacek/highlightjs-just`, workflow `release.yml`,
environment `npm`. If any of those change, update it there too.

## Build output

`dist/` is committed, because CDN users and highlight.js's build read it. The pre-commit hook rebuilds the unminified
files. After a grammar change, run `just build-cdn` to refresh `dist/*.min.js` with highlight.js's own tooling. CI fails
when any of them are stale.
