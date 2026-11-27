// Language detection tests.
// - test/detect/just/*: must auto-detect as Just among all highlight.js languages.
// - test/detect/other/<language>.<variant>.txt: Just must not change what
//   these detect as. Files named *.hljs.txt come from highlight.js (see
//   HIGHLIGHTJS-LICENSE).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, it } from 'node:test';
import hljs from 'highlight.js';
import just from '../dist/just.es.js';

// A second instance with every bundled language plus Just, so `hljs` keeps
// the baseline detection.
const require = createRequire(import.meta.url);
const withJust = hljs.newInstance();
for (const name of hljs.listLanguages()) {
  withJust.registerLanguage(name, require(`highlight.js/lib/languages/${name}`));
}
withJust.registerLanguage('just', just);

const dir = path.join(import.meta.dirname, 'detect');
const samples = (sub) =>
  fs
    .readdirSync(path.join(dir, sub))
    .filter((f) => f.endsWith('.txt'))
    .map((f) => path.join(dir, sub, f));

describe('detect', () => {
  for (const file of samples('just')) {
    it(`detects ${path.basename(file)} as just`, () => {
      const result = withJust.highlightAuto(fs.readFileSync(file, 'utf8'));
      assert.equal(result.language, 'just', `second best: ${result.secondBest?.language}`);
    });
  }

  for (const file of samples('other')) {
    it(`leaves ${path.basename(file)} alone`, () => {
      const source = fs.readFileSync(file, 'utf8');
      const expected = path.basename(file).split('.')[0];
      assert.equal(hljs.highlightAuto(source).language, expected, 'baseline detection changed');
      assert.equal(withJust.highlightAuto(source).language, expected);
    });
  }
});
