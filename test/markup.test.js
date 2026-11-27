// Markup tests: each test/markup/just/NAME.txt is highlighted and compared
// with NAME.expect.txt. Run `npm run test:update` to rewrite the expect files
// after a grammar change, then review the diff.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import hljs from 'highlight.js/lib/core';
import just from '../dist/just.es.js';

hljs.debugMode(); // throw on grammar errors instead of falling back to plain text
hljs.registerLanguage('just', just);

const dir = path.join(import.meta.dirname, 'markup', 'just');
const update = Boolean(process.env.UPDATE_EXPECT);
const inputs = fs.readdirSync(dir).filter((f) => f.endsWith('.txt') && !f.endsWith('.expect.txt'));

describe('markup', () => {
  for (const input of inputs) {
    it(input, () => {
      const source = fs.readFileSync(path.join(dir, input), 'utf8');
      const expectFile = path.join(dir, input.replace(/\.txt$/, '.expect.txt'));
      const actual = hljs.highlight(source, { language: 'just' }).value;

      assert.doesNotMatch(actual, /undefined/);
      if (update) {
        fs.writeFileSync(expectFile, actual);
        return;
      }
      assert.equal(actual.trim(), fs.readFileSync(expectFile, 'utf8').trim());
    });
  }
});
