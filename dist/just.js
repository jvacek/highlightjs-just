/*! `just` grammar built and tested with Highlight.js 11.12.0 */

var hljsJust = (function () {
  'use strict';

  /*
  Language: Just
  Description: Grammar for justfiles, the recipe files of the `just` command runner.
  Author: Jonas Vacek
  Website: https://just.systems
  Category: config, scripting
  */

  /*
  Based on the `just` grammar from metonym/svelte-highlight
  (https://github.com/metonym/svelte-highlight, scripts/custom-languages/just.js),
  used under the MIT License:

    Copyright (c) 2019-present Eric Liu

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in
    all copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
  */

  // Lists follow the just manual: https://just.systems/man/en/

  // https://just.systems/man/en/functions.html
  const DIRECTORY_FUNCTIONS = [
    'cache_directory',
    'config_directory',
    'config_local_directory',
    'data_directory',
    'data_local_directory',
    'executable_directory',
    'home_directory',
    'invocation_directory',
    'justfile_directory',
    'module_directory',
    'parent_directory',
    'runtime_directory',
    'source_directory',
  ];

  const FUNCTIONS = [
    ...DIRECTORY_FUNCTIONS,
    // Every `*_directory` function can be abbreviated to `*_dir`.
    ...DIRECTORY_FUNCTIONS.map((name) => name.replace(/_directory$/, '_dir')),
    'invocation_directory_native',
    'invocation_dir_native',
    'absolute_path',
    'append',
    'arch',
    'blake3',
    'blake3_file',
    'bool',
    'canonicalize',
    'capitalize',
    'choose',
    'clean',
    'datetime',
    'datetime_utc',
    'encode_uri_component',
    'env',
    'env_var',
    'env_var_or_default',
    'error',
    'extension',
    'file_name',
    'file_stem',
    'is_dependency',
    'join',
    'join_list',
    'just_executable',
    'just_pid',
    'just_version',
    'justfile',
    'kebabcase',
    'len',
    'lowercamelcase',
    'lowercase',
    'module_file',
    'module_path',
    'num_cpus',
    'num_jobs',
    'os',
    'os_family',
    'path_exists',
    'prepend',
    'quote',
    'read',
    'recipe_name',
    'replace',
    'replace_regex',
    'require',
    'semver_matches',
    'sha256',
    'sha256_file',
    'shell',
    'shoutykebabcase',
    'shoutysnakecase',
    'show',
    'snakecase',
    'source_file',
    'split',
    'style',
    'titlecase',
    'trim',
    'trim_end',
    'trim_end_match',
    'trim_end_matches',
    'trim_start',
    'trim_start_match',
    'trim_start_matches',
    'uppercamelcase',
    'uppercase',
    'uuid',
    'which',
    'without_extension',
  ];

  // https://just.systems/man/en/constants.html
  const CONSTANTS = [
    'HEX',
    'HEXLOWER',
    'HEXUPPER',
    'PATH_SEP',
    'PATH_VAR_SEP',
    'CLEAR',
    'NORMAL',
    'BOLD',
    'ITALIC',
    'UNDERLINE',
    'INVERT',
    'HIDE',
    'STRIKETHROUGH',
    'BLACK',
    'RED',
    'GREEN',
    'YELLOW',
    'BLUE',
    'MAGENTA',
    'CYAN',
    'WHITE',
    'BG_BLACK',
    'BG_RED',
    'BG_GREEN',
    'BG_YELLOW',
    'BG_BLUE',
    'BG_MAGENTA',
    'BG_CYAN',
    'BG_WHITE',
  ];

  // https://just.systems/man/en/settings.html
  const SETTINGS = [
    'allow-duplicate-recipes',
    'allow-duplicate-variables',
    'default-list',
    'default-script',
    'dotenv-command',
    'dotenv-filename',
    'dotenv-load',
    'dotenv-override',
    'dotenv-path',
    'dotenv-required',
    'dry-run',
    'export',
    'fallback',
    'guards',
    'ignore-comments',
    'indentation',
    'lazy',
    'lists',
    'minimum-version',
    'no-cd',
    'no-exit-message',
    'positional-arguments',
    'quiet',
    'script-interpreter',
    'shell',
    'tempdir',
    'unstable',
    'windows-powershell',
    'windows-shell',
    'working-directory',
  ];

  // https://just.systems/man/en/attributes.html
  const ATTRIBUTES = [
    'android',
    'arg',
    'cache',
    'confirm',
    'continue',
    'default',
    'doc',
    'dragonfly',
    'env',
    'exit-message',
    'extension',
    'freebsd',
    'group',
    'linux',
    'macos',
    'metadata',
    'netbsd',
    'no-cd',
    'no-exit-message',
    'no-quiet',
    'openbsd',
    'parallel',
    'positional-arguments',
    'private',
    'script',
    'shell',
    'timestamp',
    'unix',
    'windows',
    'working-directory',
  ];

  /** @type {import("highlight.js").LanguageFn} */
  function just(hljs) {
    const regex = hljs.regex;

    const NAME = /[a-zA-Z_][\w-]*/;
    // `module::recipe`
    const NAME_PATH = /[a-zA-Z_][\w-]*(?:::[a-zA-Z_][\w-]*)*/;
    // A whole name, not the start of a longer one.
    const word = (re) => regex.concat(/(?<![\w-])/, re, /(?![\w-])/);
    const oneOf = (list) => word(regex.either(...list));

    const KEYWORDS = {
      $pattern: NAME,
      keyword: ['if|0', 'else|0', 'assert|0'],
      // Words like RED or HEX are common elsewhere, so they don't help detection.
      built_in: CONSTANTS.map((name) => `${name}|0`),
    };

    const COMMENT = hljs.COMMENT(/#/, /$/, { relevance: 0 });

    // `{{{{` is how a literal `{{` is written in recipe bodies and f-strings.
    const ESCAPED_BRACES = { match: /\{\{\{\{/, relevance: 0 };

    // Many themes draw `subst` like plain text, so the delimiters also get the
    // scope template languages use for `{{ … }}`.
    const SUBST = {
      scope: 'subst',
      begin: /\{\{/,
      beginScope: 'template-variable',
      end: /\}\}/,
      endScope: 'template-variable',
      keywords: KEYWORDS,
      relevance: 5,
      contains: [],
    };

    const ESCAPE = {
      scope: 'char.escape',
      match: /\\(?:[nrt"\\]|u\{[0-9a-fA-F]{1,6}\}|\r?\n)/,
      relevance: 0,
    };

    // `x"…"` strings are shell-expanded: highlight the variables they expand.
    const SHELL_EXPANSION = {
      scope: 'variable',
      match: /\$\{[^}\n]*\}|\$[a-zA-Z_]\w*/,
      relevance: 0,
    };

    // Single-quoted strings are raw. Double-quoted strings process escapes.
    // `x` (shell-expanded) and `f` (format) prefixes can be put on either kind.
    const stringModes = (prefix, extra) => [
      { begin: regex.concat(prefix, /"""/), end: /"""/, contains: [ESCAPE, ...extra] },
      { begin: regex.concat(prefix, /'''/), end: /'''/, contains: extra },
      { begin: regex.concat(prefix, /"/), end: /"/, contains: [ESCAPE, ...extra] },
      { begin: regex.concat(prefix, /'/), end: /'/, contains: extra },
    ];

    const STRING = {
      scope: 'string',
      relevance: 0,
      variants: [
        ...stringModes(/(?<![\w-])x/, [SHELL_EXPANSION]),
        ...stringModes(/(?<![\w-])f/, [ESCAPED_BRACES, SUBST]),
        ...stringModes(/(?<![\w-])/, []),
      ],
    };

    const BACKTICK = {
      scope: 'string',
      relevance: 0,
      variants: [
        { begin: /```/, end: /```/ },
        { begin: /`/, end: /`/ },
      ],
    };

    const BUILTIN_CALL = {
      scope: 'built_in',
      match: regex.concat(oneOf(FUNCTIONS), regex.lookahead(/\s*\(/)),
      relevance: 0,
    };

    const FUNCTION_CALL = {
      scope: 'title.function.invoke',
      match: regex.concat(/(?<![\w-])/, /(?!(?:if|else|assert)(?![\w-]))/, NAME, regex.lookahead(/\s*\(/)),
      relevance: 0,
    };

    const OPERATOR = {
      scope: 'operator',
      match: /==|!=|=~|!~|&&|\|\||\+\+|[+/!]/,
      relevance: 0,
    };

    const PARENS = { begin: /\(/, end: /\)/, keywords: KEYWORDS, relevance: 0, contains: [] };
    const BRACES = { begin: /\{(?!\{)/, end: /\}/, keywords: KEYWORDS, relevance: 0, contains: [] };
    const BRACKETS = { begin: /\[/, end: /\]/, keywords: KEYWORDS, relevance: 0, contains: [] };

    const EXPRESSION = [COMMENT, STRING, BACKTICK, BUILTIN_CALL, FUNCTION_CALL, OPERATOR, PARENS, BRACES, BRACKETS];
    for (const mode of [SUBST, PARENS, BRACES, BRACKETS]) {
      mode.contains = EXPRESSION;
    }

    // ---------------------------------------------------------------- items

    const ASSIGN = { scope: 'operator', match: /:=/, relevance: 0 };

    const ATTRIBUTE = {
      scope: 'meta',
      end: /\]/,
      keywords: { $pattern: /[a-zA-Z_][\w-]*/, keyword: ATTRIBUTES },
      relevance: 0,
      contains: [
        COMMENT,
        STRING,
        // `[arg('foo', long='bar')]`: keyword arguments.
        {
          begin: /\(/,
          end: /\)/,
          keywords: KEYWORDS,
          relevance: 0,
          contains: [
            { scope: 'attr', match: regex.concat(NAME, regex.lookahead(/\s*=(?!=)/)), relevance: 0 },
            ...EXPRESSION,
          ],
        },
      ],
      variants: [
        // Known attribute names are a strong hint that this is a justfile.
        { begin: regex.concat(/^\[\s*/, regex.lookahead(oneOf(ATTRIBUTES))), relevance: 5 },
        { begin: /^\[/ },
      ],
    };

    const SET = {
      begin: [/^set/, /[ \t]+/, oneOf(SETTINGS)],
      beginScope: { 1: 'keyword', 3: 'attr' },
      end: /$/,
      keywords: { ...KEYWORDS, literal: ['true', 'false'] },
      relevance: 5,
      contains: [ASSIGN, ...EXPRESSION],
    };

    // `set shell := […]` is in most justfiles, and in nothing else.
    const SET_SHELL = {
      ...SET,
      begin: [/^set/, /[ \t]+/, /shell/, /(?=\s*:=)/],
      relevance: 10,
    };

    // An unknown setting still gets `set` highlighted.
    const SET_OTHER = {
      ...SET,
      begin: [/^set/, /(?=[ \t]+[a-zA-Z_][\w-]*[ \t]*(?::=|#|$))/],
      beginScope: { 1: 'keyword' },
      relevance: 0,
    };

    const ALIAS = {
      match: [/^alias/, /[ \t]+/, NAME, /\s*/, /:=/, /\s*/, NAME_PATH],
      scope: { 1: 'keyword', 3: 'title.function', 5: 'operator', 7: 'title.function.invoke' },
      relevance: 5,
    };

    // `NAME :=`, `export NAME :=`, `eager NAME :=`. The value is highlighted
    // by the top-level expression rules, so multi-line values work.
    const ASSIGNMENT = {
      relevance: 2,
      variants: [
        {
          match: [/^(?:export|eager)/, /[ \t]+/, NAME, /\s*/, /:=/],
          scope: { 1: 'keyword', 3: 'variable', 5: 'operator' },
        },
        {
          match: [/^/, NAME, /\s*/, /:=/],
          scope: { 2: 'variable', 4: 'operator' },
        },
      ],
    };

    const UNEXPORT = {
      match: [/^unexport/, /[ \t]+/, NAME, /(?=[ \t]*(?:#|$))/],
      scope: { 1: 'keyword', 3: 'variable' },
      relevance: 2,
    };

    const IMPORT = {
      begin: [/^import\??/, /(?=[ \t]+[xf]?['"])/],
      beginScope: { 1: 'keyword' },
      end: /$/,
      relevance: 2,
      contains: [STRING, COMMENT],
    };

    const MOD = {
      begin: [/^mod\??/, /[ \t]+/, NAME, /(?=[ \t]*(?:#.*)?$|[ \t]+[xf]?['"])/],
      beginScope: { 1: 'keyword', 3: 'title.class' },
      end: /$/,
      relevance: 2,
      contains: [STRING, COMMENT],
    };

    // `name(param, …) := expression` (user-defined functions).
    const FUNCTION_DEFINITION = {
      begin: [/^/, NAME, /\((?=[^)\n]*\)\s*:=)/],
      beginScope: { 2: 'title.function' },
      end: [/\)/, /\s*/, /:=/],
      endScope: { 3: 'operator' },
      relevance: 2,
      contains: [{ scope: 'params', match: NAME, relevance: 0 }],
    };

    // ------------------------------------------------------------- recipes

    // What may follow a recipe name in its header, up to the `:`. Checking
    // this keeps assignments, function definitions and look-alikes from other
    // languages (`key: value`, `call(arg: x)`) out.
    const STRING_RE = regex.either(
      /"""(?:[^"\n]|"(?!""))*"""/,
      /'''(?:[^'\n]|'(?!''))*'''/,
      // Never the start of a triple-quoted string, so `"""` has one reading.
      /"(?!"")(?:[^"\\\n]|\\.)*"/,
      /'(?!'')[^'\n]*'/,
      /`[^`\n]*`/,
    );
    // Parentheses nest one level deep. Each alternative starts with a different
    // character, so the match can't backtrack exponentially.
    const PAREN_TEXT = regex.either(STRING_RE, /[^()"'`\n]/);
    const PARENS_RE = regex.concat('\\((?:', PAREN_TEXT, '|\\((?:', PAREN_TEXT, ')*\\))*\\)');
    const VALUE_RE = regex.either(
      regex.concat(/[xf]?/, STRING_RE),
      PARENS_RE,
      regex.concat(NAME, '(?:', PARENS_RE, ')?'),
    );
    const PARAM_RE = regex.concat(/[ \t]+[*+]?\$?/, NAME, '(?:[ \\t]*=[ \\t]*', VALUE_RE, ')?');
    const HEADER_REST = regex.concat('(?:', PARAM_RE, ')*', /[ \t]*:(?![=:])/);
    // A line that reads like a shell command rather than YAML-style
    // `key: value`, `- item` or `> text`, a spaced `name = value` (invalid in
    // shell) or a block opener ending in `:` (Python and friends).
    const BODY_TEXT = /(?![-?>] |[\w-]+(?: [\w-]+)*:(?:\s|$)|[\w.]+ += |[^\n]*:[ \t]*$)\S/;

    // A recipe line starts with a sigil: `@` quiet, `-` ignore errors, `?` guard.
    const LINE_PREFIX = {
      scope: 'meta',
      match: /(?<=^[ \t]+)[@?-]+/,
      relevance: 0,
    };

    // Shell comments in a recipe body. `{{…}}` is still expanded in them.
    const BODY_COMMENT = {
      scope: 'comment',
      begin: /(?<=^[ \t]+)#/,
      end: /$/,
      relevance: 0,
      contains: [ESCAPED_BRACES, SUBST],
    };

    // Everything else in the body is passed to the shell or script interpreter
    // unchanged, so it stays plain text apart from `{{…}}`.
    const RECIPE_BODY = {
      end: /^(?=\S)/,
      relevance: 0,
      contains: [
        // Recipe lines are mostly plain text, which other languages score on
        // by accident. Each space-indented line after a header counts a little.
        // Makefiles must indent with tabs, so tab-indented lines don't.
        { match: regex.concat(/^ +/, regex.lookahead(BODY_TEXT)), relevance: 1 },
        BODY_COMMENT,
        LINE_PREFIX,
        ESCAPED_BRACES,
        SUBST,
      ],
    };

    // The first line of the body may be a shebang, which makes the recipe a
    // script. Anywhere else, `#!` is an ordinary comment.
    const SHEBANG = {
      end: [/(?:\n[ \t]+(?=#!))?/, /(?:#!.*)?/],
      endScope: { 2: 'meta' },
      relevance: 0,
      starts: RECIPE_BODY,
    };

    const DEPENDENCIES = {
      begin: /:(?![=:])/,
      endsWithParent: true,
      relevance: 0,
      keywords: KEYWORDS,
      contains: [
        COMMENT,
        { scope: 'operator', match: /&&/, relevance: 0 },
        {
          // `(dep arg…)` and `*(dep *arg…)`
          begin: [/\*?\(/, /\s*/, NAME_PATH],
          beginScope: { 3: 'title.function.invoke' },
          end: /\)/,
          keywords: KEYWORDS,
          relevance: 0,
          contains: [{ scope: 'operator', match: /\*/, relevance: 0 }, ...EXPRESSION],
        },
        { scope: 'title.function.invoke', match: NAME_PATH, relevance: 0 },
      ],
    };

    const PARAMETER_DEFAULT = {
      // Not a call, and not the `x`/`f` prefix of a string.
      match: [/=/, /\s*/, regex.concat(NAME, /(?![\w'"-])(?!\s*\()/)],
      scope: { 1: 'operator' },
      relevance: 0,
    };

    const RECIPE = {
      beginScope: { 1: 'meta', 2: 'title.function' },
      end: /$/,
      variants: [
        // Makefiles must indent recipes with tabs, so a body indented with
        // spaces points to a justfile.
        {
          begin: [/^@?/, NAME, regex.lookahead(regex.concat(HEADER_REST, /[^\n]*\n +/, BODY_TEXT))],
          relevance: 3,
        },
        { begin: [/^@?/, NAME, regex.lookahead(HEADER_REST)], relevance: 0 },
      ],
      contains: [
        COMMENT,
        DEPENDENCIES,
        PARAMETER_DEFAULT,
        { scope: 'operator', match: /=|[$*+]/, relevance: 0 },
        STRING,
        BACKTICK,
        BUILTIN_CALL,
        FUNCTION_CALL,
        PARENS,
        { scope: 'params', match: NAME, relevance: 0 },
      ],
      starts: SHEBANG,
    };

    return {
      name: 'Just',
      aliases: ['justfile'],
      keywords: KEYWORDS,
      contains: [
        COMMENT,
        ATTRIBUTE,
        SET_SHELL,
        SET,
        SET_OTHER,
        ALIAS,
        UNEXPORT,
        IMPORT,
        MOD,
        ASSIGNMENT,
        FUNCTION_DEFINITION,
        RECIPE,
        ...EXPRESSION.slice(1),
      ],
    };
  }

  return just;

})();
hljs.registerLanguage("just", hljsJust);
