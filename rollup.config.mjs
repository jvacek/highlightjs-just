import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const hljsVersion = require('highlight.js/package.json').version;
const banner = `/*! \`just\` grammar built and tested with Highlight.js ${hljsVersion} */\n`;

export default {
  input: 'src/languages/just.js',
  output: [
    {
      file: 'dist/just.es.js',
      format: 'es',
      banner,
    },
    {
      file: 'dist/just.cjs',
      format: 'cjs',
      exports: 'default',
      banner,
    },
    {
      file: 'dist/just.js',
      format: 'iife',
      name: 'hljsJust',
      banner,
      footer: 'hljs.registerLanguage("just", hljsJust);',
    },
  ],
};
