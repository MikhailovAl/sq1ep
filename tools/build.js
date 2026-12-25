// Checks the algorithms and the texts, then writes ../index.html
const fs = require('fs'), path = require('path');
const { bundle, texts, corrected, count, SRC } = require('./bundle.js');
console.log('checked:', count, 'corrected:', corrected);

const page = fs.readFileSync(path.join(SRC, 'page.html'), 'utf8'), style = fs.readFileSync(path.join(SRC, 'style.css'), 'utf8');
const script = bundle('ui/app.js');
new Function(script); // syntax check

// every text must exist in every language with the same placeholders
const holes = x => (x.match(/\{\w\}/g) || []).sort().join();
for (const [key, row] of Object.entries(texts.text))
  if (row.length !== texts.list.length || row.some(x => !x || holes(x) !== holes(row[0]))) throw new Error('text ' + key);
for (const [, key] of (page + script).matchAll(/(?:data-[ta]="|\btr\(')(\w+)/g))
  if (!texts.text[key]) throw new Error('no text ' + key);
console.log('languages:', texts.list.length, 'texts:', Object.keys(texts.text).length);

fs.writeFileSync(path.join(__dirname, '../index.html'),
  page.replace('/*STYLE*/', () => style.trim()).replace('/*SCRIPT*/', () => `{\n${script}\n}`));
