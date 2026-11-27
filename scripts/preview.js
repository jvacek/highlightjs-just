// Renders every test fixture (or the files given as arguments) into
// preview.html with the GitHub theme (dark when the OS is), for eyeballing
// grammar changes.
//
//   npm run preview [-- path/to/justfile …]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import hljs from 'highlight.js/lib/core';
import just from '../dist/just.es.js';

hljs.registerLanguage('just', just);

const require = createRequire(import.meta.url);
const css = (name) => fs.readFileSync(require.resolve(`highlight.js/styles/${name}.css`), 'utf8');
const root = path.join(import.meta.dirname, '..');

const fixtures = (dir) =>
  fs
    .readdirSync(path.join(root, dir))
    .filter((f) => f.endsWith('.txt') && !f.endsWith('.expect.txt'))
    .map((f) => path.join(root, dir, f));

const files =
  process.argv.length > 2 ? process.argv.slice(2) : [...fixtures('test/markup/just'), ...fixtures('test/detect/just')];

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const sections = files.map((file) => {
  const html = hljs.highlight(fs.readFileSync(file, 'utf8'), { language: 'just' }).value;
  return `<h2>${escapeHtml(path.relative(root, file))}</h2>\n<pre><code class="hljs">${html}</code></pre>`;
});

const page = `<!doctype html>
<meta charset="utf-8">
<title>highlightjs-just preview</title>
<style>
body { font-family: system-ui, sans-serif; margin: 2rem; }
pre { font-size: 14px; }
</style>
<style>${css('github')}</style>
<style media="(prefers-color-scheme: dark)">${css('github-dark')} body { background: #0d1117; color: #c9d1d9; }</style>
${sections.join('\n')}
`;

const out = path.join(root, 'preview.html');
fs.writeFileSync(out, page);
console.log(`wrote ${out}`);
