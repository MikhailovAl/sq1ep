// Checks the algorithms and the texts, then writes ../index.html
const fs = require('fs'), path = require('path');
const { bundle, texts, corrected, rejected, count, algs, SRC } = require('./bundle.js');
console.log('checked:', count, 'corrected:', corrected, 'algorithms:', algs);
if (rejected.length) console.log(`left out, they solve no EP case:\n  ${rejected.join('\n  ')}`);

const page = fs.readFileSync(path.join(SRC, 'page.html'), 'utf8'), style = fs.readFileSync(path.join(SRC, 'style.css'), 'utf8');
const script = bundle('ui/app.js');
new Function(script); // syntax check

// every text must exist in every language with the same placeholders
const holes = x => (x.match(/\{\w\}/g) || []).sort().join();
for (const [key, row] of Object.entries({ ...texts.text, ...texts.preview }))
  if (row.length !== texts.list.length || row.some(x => !x || holes(x) !== holes(row[0]))) throw new Error('text ' + key);
for (const [, key] of (page + script).matchAll(/(?:data-[ta]="|\btr\(')(\w+)/g))
  if (!texts.text[key]) throw new Error('no text ' + key);
console.log('languages:', texts.list.length, 'texts:', Object.keys(texts.text).length);

// What messengers read: they do not run scripts, so every language has its own small page that leads to the site
const SITE = 'https://mikhailoval.github.io/sq1ep/', ROOT = path.join(__dirname, '..');
const quote = x => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const previewTags = (code, i) => [
  ['og:type', 'website'], ['og:site_name', 'Square-1 EP'], ['og:title', 'Square-1 EP'],
  ['og:description', texts.preview.desc[i]], ['og:url', code === 'en' ? SITE : `${SITE}${code}/`],
  ['og:image', `${SITE}preview/${code}.png`], ['og:image:type', 'image/png'],
  ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', texts.preview.line[i]],
].map(([name, value]) => `<meta property="${name}" content="${quote(String(value))}">`).join('\n')
  + '\n<meta name="twitter:card" content="summary_large_image">';

fs.writeFileSync(path.join(ROOT, 'index.html'), page.replace('/*PREVIEW*/', () => previewTags('en', 0))
  .replace('/*STYLE*/', () => style.trim()).replace('/*SCRIPT*/', () => `{\n${script}\n}`));

texts.list.forEach(([code], i) => {
  if (!fs.existsSync(path.join(ROOT, `preview/${code}.png`))) console.warn(`no preview/${code}.png, run tools/preview.js`);
  if (code === 'en') return;
  fs.mkdirSync(path.join(ROOT, code), { recursive: true });
  fs.writeFileSync(path.join(ROOT, code, 'index.html'), `<!DOCTYPE html>
<html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Square-1 EP</title>
<meta name="description" content="${quote(texts.preview.desc[i])}">
${previewTags(code, i)}
<script>location.replace('../?lang=${code}' + location.hash)</script>
</head><body><a href="../?lang=${code}">Square-1 EP</a></body></html>
`);
});
