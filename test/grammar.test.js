// Focused regression tests for grammar behaviour the markup fixtures can't
// express, such as timing and relevance.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import hljs from 'highlight.js/lib/core';
import just from '../dist/just.es.js';

hljs.debugMode();
hljs.registerLanguage('just', just);

const highlight = (source) => hljs.highlight(source, { language: 'just' });

describe('relevance', () => {
  // Words like RED or HEX are common in other code and prose, so they must
  // not count as evidence for Just during auto-detection.
  it('gives built-in constants no relevance', () => {
    const result = highlight('RED BLUE GREEN BOLD HEX CLEAR\n');
    assert.match(result.value, /<span class="hljs-built_in">RED<\/span>/);
    assert.equal(result.relevance, 0);
  });
});

describe('recipe header lookahead', () => {
  // Parenthesised parameter defaults used to backtrack exponentially on lines
  // that look like a recipe header but have no `:`, which froze auto-detection.
  for (const [name, line] of [
    ['calls', `a ${'b=c(d) '.repeat(25)}?\n`],
    ['parens', `a ${'b=(x) '.repeat(25)}c=(\n`],
    ['triple quotes', `a ${'b="""x"" '.repeat(25)}?\n`],
    ['triple quotes in parens', `a ${'b=x("""y""") '.repeat(25)}?\n`],
    ['triple single quotes in parens', `a ${"b=x('''y''') ".repeat(25)}?\n`],
  ]) {
    it(`runs in linear time on ${name}`, () => {
      const start = performance.now();
      highlight(line);
      assert.ok(performance.now() - start < 250, 'took too long');
    });
  }

  for (const header of ['a x=(f(g) + ")"):', 'a x=f((y)) z=(")("):']) {
    it(`still matches ${header}`, () => {
      assert.match(highlight(`${header}\n  true\n`).value, /^<span class="hljs-title function_">a<\/span>/);
    });
  }
});
