# highlightjs-just: justfile syntax highlighting for highlight.js

[![npm](https://img.shields.io/npm/v/highlightjs-just)](https://www.npmjs.com/package/highlightjs-just)
[![CI](https://github.com/jvacek/highlightjs-just/actions/workflows/ci.yml/badge.svg)](https://github.com/jvacek/highlightjs-just/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/highlightjs-just)](LICENSE)

Syntax highlighting for [`just`](https://just.systems) justfiles in [highlight.js](https://highlightjs.org/): recipes,
`{{ }}` interpolation, settings, attributes, strings and built-in functions, following the current
[just manual](https://just.systems/man/en/).

Language id `just`, alias `justfile`. Works with highlight.js 11.

## Usage

### Browser

Load it after highlight.js. The CDN build registers itself.

```html
<script src="https://cdn.jsdelivr.net/npm/highlight.js@11/lib/highlight.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/highlightjs-just/dist/just.min.js"></script>
<script>hljs.highlightAll();</script>

<pre><code class="language-just">build:
    cargo build --release</code></pre>
```

### Node or a bundler

```sh
npm install highlight.js highlightjs-just
```

```js
import hljs from 'highlight.js/lib/core';
import just from 'highlightjs-just'; // or require('highlightjs-just')

hljs.registerLanguage('just', just);
```

## Notes

- Recipe bodies are not highlighted as shell. highlight.js can't combine an embedded language with `{{ }}`
  interpolation, so body text stays plain apart from `{{ }}`, the `@`/`-`/`?` line prefixes and `#` comments.
- `#!` is a shebang only on the first line of a recipe body, as in `just`. Elsewhere it is a comment.
- Auto-detection looks for markers specific to `just` (`set shell`, `:=`, `{{ }}`, attributes) and leaves Makefiles
  and shell scripts alone. Very short justfiles may not be detected, so tag code blocks with `just` where you can.
- The grammar uses regex lookbehind, so it needs Safari 16.4 or later. Other current browsers and Node 22+ are fine.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Based on the `just` grammar from [metonym/svelte-highlight](https://github.com/metonym/svelte-highlight) (MIT). Lists
and test ideas from [nefrob/vscode-just](https://github.com/nefrob/vscode-just) and
[casey/tree-sitter-just](https://github.com/casey/tree-sitter-just).

## Licence

MIT. See [LICENSE](LICENSE).
