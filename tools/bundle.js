// Joins the ES modules in src into one script: dependencies first, `import` lines and `export` words removed.
// All files end up in one scope, so top-level names have to be unique; a clash is a syntax error in the build.
const fs = require('fs'), path = require('path');
const verify = require('./verify.js');
const SRC = path.join(__dirname, '../src');

const read = file => JSON.parse(fs.readFileSync(path.join(SRC, 'data', file), 'utf8'));
const more = read('more-algs.json');
const { cases, corrected, rejected } = verify(read('cases.json'), more);
const texts = require('../src/data/texts.js');
const DATA = {
  '/*CASES*/[]': () => '[\n' + cases.map(c => JSON.stringify(c)).join(',\n') + ']',
  '/*LISTS*/[]': () => JSON.stringify(['Sarah Strong', ...more.map(x => x.name)]),
  '/*LANGS*/[]': () => JSON.stringify(texts.list),
  // a page has the texts of its own language, the single-file version (page -1) has all of them
  '/*TEXT*/{}': page => JSON.stringify(page < 0 ? texts.text
    : Object.fromEntries(Object.entries(texts.text).map(([key, row]) => [key, [row[page]]]))),
  '/*PAGE_LANG*/-1': page => String(page),
};

// page: the number of the language in texts.list, or -1
const bundle = (entry, page = -1) => {
  const files = new Map(); // file -> { code, exports, imports }
  const parts = [];
  const add = file => {
    const name = path.relative(SRC, file);
    if (files.has(file)) { if (!files.get(file)) throw new Error('circular import of ' + name); return; }
    files.set(file, null);
    const imports = [];
    const code = fs.readFileSync(file, 'utf8').replace(/^import \{ (.*) \} from '(.*)';\n/gm, (_, names, from) => {
      const source = path.resolve(path.dirname(file), from);
      add(source);
      for (const x of names.split(', ')) {
        if (!files.get(source).exports.includes(x)) throw new Error(`${name}: ${from} has no ${x}`);
        imports.push(x);
      }
      return '';
    });
    files.set(file, { name, code, imports, exports: [...code.matchAll(/^export (?:const|let) ([\w$]+)/gm)].map(m => m[1]) });
    parts.push(`// ---- ${name}\n` + code.replace(/^export /gm, '').trim());
  };
  add(path.join(SRC, entry));

  // a forgotten import would still work here, because of the shared scope, so look for it
  for (const { name, code, imports } of files.values()) for (const other of files.values()) for (const x of other.exports)
    if (other.name !== name && !imports.includes(x) && new RegExp(`(?<![\\w.'$-])${x.replace('$', '\\$')}(?![\\w'$:{-])`).test(code.replace(/\/\/.*/g, '')))
      throw new Error(`${name} uses ${x} without importing it from ${other.name}`);

  let script = parts.join('\n\n');
  for (const [mark, value] of Object.entries(DATA)) script = script.replace(mark, () => value(page));
  return script;
};

module.exports = { bundle, texts, corrected, rejected, count: cases.length, algs: cases.reduce((n, c) => n + c[2].length, 0), SRC };
