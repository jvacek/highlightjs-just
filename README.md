# highlightjs-just

A [highlight.js](https://highlightjs.org/) grammar for [`just`](https://just.systems) and its justfiles.

- Language name: `Just`
- Language id: `just`
- Alias: `justfile`

## Usage

### Browser, from a CDN

Load the grammar after highlight.js. The CDN build registers itself.

```html
<script src="https://cdn.jsdelivr.net/npm/highlight.js@11/lib/highlight.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/highlightjs-just/dist/just.min.js"></script>
<script>
  hljs.highlightAll();
</script>
```

Then mark code blocks with `language-just`:

```html
<pre><code class="language-just">build:
    cargo build --release</code></pre>
```

### Node or a bundler

```sh
npm install highlight.js highlightjs-just
```

ESM:

```js
import hljs from 'highlight.js/lib/core';
import just from 'highlightjs-just';

hljs.registerLanguage('just', just);
```

CommonJS:

```js
const hljs = require('highlight.js/lib/core');
hljs.registerLanguage('just', require('highlightjs-just'));
```

## What gets highlighted

- Comments, and `#!` shebangs on the first line of a recipe body
- Recipe headers: the name (including `@` quiet recipes), parameters with `$`, `*` and `+`, defaults, and dependencies such as
  `(build "x")`, `&& after` and `module::recipe`
- Recipe bodies: `{{ … }}` interpolation, the `@`, `-` and `?` line prefixes, and `#` comment lines
- Strings: escapes in `"…"` and `"""…"""` only (single-quoted strings are raw), `x"…"` shell-expanded strings with their
  `$VARIABLES`, and `f"…"` format strings with their `{{ … }}`
- Backticks, including ` ```…``` `
- `alias`, `export`, `unexport`, `eager`, `import`/`import?`, `mod`/`mod?`, `set`, `if`/`else` and `assert`
- Known setting names after `set`, and known attribute names inside `[…]`
- Built-in functions (including the `*_dir` abbreviations) and constants such as `RED`, `BOLD` and `PATH_SEP`, following
  the [just manual](https://just.systems/man/en/)
- Operators: `==`, `!=`, `=~`, `!~`, `&&`, `||`, `+`, `++`, `/`, `!` and `:=`, plus `=` in parameter defaults
- User-defined functions: `name(arg) := …`

## Trade-offs

**Recipe bodies are not highlighted as shell.** highlight.js can hand a region to another grammar (`subLanguage`), but
then it can't also highlight `{{ … }}` inside that region. Interpolation is what makes a recipe body a justfile, so it
wins: apart from `{{ … }}`, line prefixes and `#` comment lines, body text stays plain. Bodies can also be Python, Node
or anything else behind a shebang or `[script]`, so guessing Bash would often be wrong anyway.

**Shebangs only count on the first body line.** That is where `just` reads them. A `#!` line anywhere else is shown as a
comment.

**Auto-detection.** Justfiles look a lot like Makefiles and shell scripts, so the grammar only gives detection weight to
things that are specific to `just`: `set shell := …`, other known settings, `alias`, `:=`, known `[attributes]`, `{{ … }}`
in recipe bodies, and recipe bodies indented with spaces (Makefiles need tabs). CI checks that registering this
grammar changes the detected language of none of highlight.js's own detection samples. A very short justfile without any
of those markers may still be detected as something else, so tag code blocks with `just` where you can.

## Development

You need Node 22 or newer, plus [`just`](https://just.systems) and [`prek`](https://github.com/j178/prek) (or
`pre-commit`) for the conveniences below.

```sh
just setup          # npm ci, and install the git hooks
just test           # build dist/ and run all tests
just update-expect  # rewrite markup expectations after a grammar change
just preview        # render the fixtures to preview.html and open it
just lint           # Biome lint and format check (`just fmt` fixes)
just build-cdn      # build dist/*.min.js with highlight.js's own tooling
just detect-corpus  # check detection against highlight.js's sample corpus
```

`just build-cdn` and `just detect-corpus` clone highlight.js into `.cache/`.

The grammar lives in `src/languages/just.js`. Tests:

- `test/markup/just/NAME.txt` is highlighted and compared with `NAME.expect.txt`. This is the same layout highlight.js
  uses for its own markup tests, and they pass there too.
- `test/detect/just/` holds justfiles that must auto-detect as Just. `test/detect/other/` holds samples from other
  languages whose detection must not change.
- `test/dist.test.js` checks that the CommonJS and CDN bundles load.

`dist/` is committed. The pre-commit hook rebuilds it, and CI fails when it is out of date. After a grammar change, run
`just build-cdn` to refresh the minified files.

## Credits

- The grammar started from the `just` grammar in [metonym/svelte-highlight](https://github.com/metonym/svelte-highlight)
  (MIT, copyright Eric Liu). Its licence notice is kept in `src/languages/just.js`.
- Builtin lists and test ideas came from [nefrob/vscode-just](https://github.com/nefrob/vscode-just) and
  [casey/tree-sitter-just](https://github.com/casey/tree-sitter-just). The [just manual](https://just.systems/man/en/) and
  [`GRAMMAR.md`](https://github.com/casey/just/blob/master/GRAMMAR.md) are the reference.
- The `*.hljs.txt` detection samples come from highlight.js (BSD-3-Clause, see `test/detect/other/HIGHLIGHTJS-LICENSE`).

## Licence

MIT. See [LICENSE](LICENSE).
