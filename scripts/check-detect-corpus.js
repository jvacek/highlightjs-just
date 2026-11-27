// Checks that registering Just does not change auto-detection for any sample in
// highlight.js's own detection corpus.
//
//   node scripts/check-detect-corpus.js path/to/highlight.js/test/detect
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import hljs from 'highlight.js';
import just from '../dist/just.es.js';

const corpus = process.argv[2];
if (!corpus) {
  console.error('usage: node scripts/check-detect-corpus.js <highlight.js>/test/detect');
  process.exit(2);
}

const require = createRequire(import.meta.url);
const withJust = hljs.newInstance();
for (const name of hljs.listLanguages()) {
  withJust.registerLanguage(name, require(`highlight.js/lib/languages/${name}`));
}
withJust.registerLanguage('just', just);

let changed = 0;
let total = 0;
for (const language of fs.readdirSync(corpus)) {
  if (!fs.statSync(path.join(corpus, language)).isDirectory()) continue;
  for (const file of fs.readdirSync(path.join(corpus, language))) {
    const source = fs.readFileSync(path.join(corpus, language, file), 'utf8');
    const before = hljs.highlightAuto(source).language;
    const after = withJust.highlightAuto(source);
    total++;
    if (before !== after.language) {
      changed++;
      console.log(`${language}/${file}: ${before} -> ${after.language} (relevance ${after.relevance})`);
    }
  }
}
console.log(`${changed} of ${total} samples changed detection`);
process.exit(changed ? 1 : 0);
