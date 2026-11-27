// Smoke tests for the CommonJS and CDN (IIFE) bundles in dist/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { it } from 'node:test';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const dist = path.join(import.meta.dirname, '..', 'dist');

it('CommonJS bundle exports the language function', () => {
  const just = require('../dist/just.cjs');
  assert.equal(typeof just, 'function');
  assert.equal(just(require('highlight.js/lib/core')).name, 'Just');
});

for (const file of ['just.js', 'just.min.js']) {
  it(`${file} registers itself as "just"`, () => {
    const registered = {};
    const hljs = { registerLanguage: (name, fn) => (registered[name] = fn) };
    vm.runInNewContext(fs.readFileSync(path.join(dist, file), 'utf8'), { hljs });
    assert.equal(typeof registered.just, 'function');
  });
}
