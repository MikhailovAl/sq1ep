// Checks the algorithms and the texts, then writes the site into docs (one page per language, sitemap.xml, llms.txt) and the single-file version into artifact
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

const SITE = 'https://mikhailoval.github.io/sq1ep/', ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs'); // the folder GitHub Pages serves, so its paths are the addresses of the site
const LANGS = texts.list.map(([code]) => code);
const address = i => i ? `${SITE}${LANGS[i]}/` : SITE;
const escape = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LOCALES = { en: 'en_US', zh: 'zh_CN', de: 'de_DE', es: 'es_ES', fr: 'fr_FR', pt: 'pt_BR', pl: 'pl_PL', ru: 'ru_RU', uk: 'uk_UA' };
const QUESTIONS = [1, 2, 3, 5, 4, 6]; // in the order of the page

// In China people pay with WeChat or Alipay, which Ko-fi does not offer. The footer has a button for each in every language;
// on the Chinese page the button in the header leads to Afdian as well
const KOFI = 'https://ko-fi.com/mikhailov_al', AFDIAN = 'https://afdian.com/a/sq1ep';
const forChina = html => {
  if (html.split(`href="${KOFI}"`).length !== 3 || html.split(`href="${AFDIAN}"`).length !== 2) throw new Error('expected two Ko-fi buttons and one of Afdian');
  const end = html.indexOf('</a>', html.indexOf(`href="${AFDIAN}"`)) + 4;
  return `${html.slice(0, end)}<span>微信 / 支付宝</span>${html.slice(end)}`.replace(`href="${KOFI}"`, `href="${AFDIAN}"`);
};

// Search engines and answer engines
const structuredData = i => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication', '@id': address(i) + '#app', name: 'Square-1 EP', alternateName: ['SQ1 EP', 'Square One EP'], url: address(i), inLanguage: LANGS[i],
      description: texts.preview.desc[i], image: `${SITE}preview/${LANGS[i]}.png`,
      applicationCategory: 'EducationalApplication', operatingSystem: 'Any', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
      author: { '@type': 'Person', name: 'MikhailovAl', url: 'https://github.com/MikhailovAl', sameAs: ['https://www.worldcubeassociation.org/persons/2013MIKH01'] },
    },
    {
      '@type': 'FAQPage', '@id': address(i) + '#faq', inLanguage: LANGS[i],
      mainEntity: QUESTIONS.map(n => ({
        '@type': 'Question', name: texts.text['q' + n][i], acceptedAnswer: { '@type': 'Answer', text: texts.text['a' + n][i] },
      })),
    },
  ],
});

// The root address leads to the language chosen before, otherwise to the browser's; not when the visitor comes from another page of the site
const TO_LANGUAGE = `<script>{let s=null,q=new URLSearchParams(location.search).get('lang');try{s=localStorage.getItem('ep-lang')}catch{}
const c=[s,q,...navigator.languages||[]].map(x=>(x||'').slice(0,2).toLowerCase()).find(x=>${JSON.stringify(LANGS)}.includes(x));
if(c&&c!=='en'&&!document.referrer.startsWith(location.origin+location.pathname))location.replace(c+'/'+location.hash)}</script>`;

const RANGES = {
  'cyrillic-ext': 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
  cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
const fontFaces = root => Object.entries(RANGES).map(([name, range]) =>
  `@font-face{font-family:"Golos Text";font-weight:400 900;font-display:swap;src:url(${root}fonts/golos-${name}.woff2) format("woff2");unicode-range:${range}}`).join('\n');

const headTags = i => {
  const code = LANGS[i], root = i ? '../' : '', title = texts.preview.title[i], description = texts.preview.desc[i];
  const meta = (kind, list) => list.map(([name, value]) => `<meta ${kind}="${name}" content="${escape(value)}">`);
  return [
    ...(i ? [] : [TO_LANGUAGE]),
    // the settings that style.css reads, before the first card is drawn
    `<script>for(const[k,v]of[['colors','wy'],['names','show'],['label','show']])try{document.documentElement.dataset[k]=JSON.parse(localStorage.getItem('ep-'+k))||v}catch{}</script>`,
    `<title>${escape(title)}</title>`,
    ...meta('name', [['description', description], ['theme-color', '#ffe500'], ['robots', 'max-image-preview:large']]),
    `<link rel="canonical" href="${address(i)}">`,
    ...LANGS.map((x, n) => `<link rel="alternate" hreflang="${x}" href="${address(n)}">`),
    `<link rel="alternate" hreflang="x-default" href="${SITE}">`,
    ...meta('property', [
      ['og:type', 'website'], ['og:site_name', 'Square-1 EP'], ['og:title', title], ['og:description', description], ['og:url', address(i)],
      ['og:locale', LOCALES[code]], ...LANGS.filter(x => x !== code).map(x => ['og:locale:alternate', LOCALES[x]]),
      ['og:image', `${SITE}preview/${code}.png`], ['og:image:type', 'image/png'], ['og:image:width', 1200], ['og:image:height', 630],
      ['og:image:alt', texts.preview.line[i]],
    ]),
    ...meta('name', [['twitter:card', 'summary_large_image'], ['twitter:title', title], ['twitter:description', description],
      ['twitter:image', `${SITE}preview/${code}.png`], ['twitter:image:alt', texts.preview.line[i]]]),
    `<link rel="icon" href="${root}preview/icon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${root}preview/icon.png">`,
    ...['latin', ...(['ru', 'uk'].includes(code) ? ['cyrillic'] : [])].map(x =>
      `<link rel="preload" href="${root}fonts/golos-${x}.woff2" as="font" type="font/woff2" crossorigin>`),
    `<script type="application/ld+json">${JSON.stringify(structuredData(i)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
};

// In Node there is no storage, so nothing is marked
const partsOf = i => new Function('localStorage', bundle('ui/static.js', i) + ';return PARTS')();

// The page with its texts, map and all cards already in the HTML: it can be read without running the script
const staticPage = i => {
  const { CASES, mapHtml, listHtml, tenHtml, defsHtml, languagesHtml } = partsOf(i);
  const text = (key, values = {}) => escape(texts.text[key][i].replace(/\{(\w)\}/g, (_, x) => values[x]));
  const fill = (html, id, content) => {
    const at = new RegExp(`(<(\\w+)[^>]*\\bid="${id}"[^>]*>)[^<]*(</\\2>)`);
    if (!at.test(html)) throw new Error('no place for ' + id);
    return html.replace(at, (_, open, tag, close) => open + content + close);
  };
  let html = page
    .replace(/<(\w+)([^>]*?) data-a="(\w+)"/g, (all, tag, rest, key) => `${all} aria-label="${text(key)}"${tag === 'button' ? ` title="${text(key)}"` : ''}`)
    .replace(/(<[^>]* data-t="(\w+)"[^>]*>)(?=<\/)/g, (all, open, key) => open + text(key));
  const counts = [CASES.length, CASES.length, 0, 0, 0];
  html = html.replace(/<b><\/b>/g, () => `<b>${counts.shift()}</b>`);
  for (const [id, content] of [['map', mapHtml()], ['main', listHtml()], ['ten', tenHtml()], ['lang', languagesHtml()],
    ['left', text('left', { r: CASES.length })], ['picked', text('filters')]]) html = fill(html, id, content);
  if (LANGS[i] === 'zh') html = forChina(html);
  return html.replace('/*CODE*/', LANGS[i]).replace('/*DEFS*/', defsHtml).replace('/*HEAD*/', () => headTags(i))
    .replace('/*STYLE*/', () => `${fontFaces(i ? '../' : '')}\n${style.trim()}`)
    .replace('/*SCRIPT*/', () => `{\n${bundle('ui/app.js', i)}\n}`);
};

const write = (file, content, dir = DOCS) => {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), content);
};
// lastmod in the sitemap is the day the page last changed: a page that comes out the same keeps its day
const existing = file => fs.existsSync(path.join(DOCS, file)) ? fs.readFileSync(path.join(DOCS, file), 'utf8') : '';
const oldDays = Object.fromEntries([...existing('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(m => [m[1], m[2]]));
const today = new Date().toISOString().slice(0, 10), days = [];
LANGS.forEach((code, i) => {
  if (!fs.existsSync(path.join(DOCS, `preview/${code}.png`))) console.warn(`no docs/preview/${code}.png, run tools/preview.js`);
  const file = i ? `${code}/index.html` : 'index.html', html = staticPage(i);
  days[i] = existing(file) === html && oldDays[address(i)] || today;
  write(file, html);
});

const { CASES, LISTS, caseName, defsHtml } = partsOf(0);

// One file that works on its own, with all languages inside. Not part of the site.
const icon = fs.readFileSync(path.join(DOCS, 'preview/icon.svg'), 'utf8').trim();
write('artifact/index.html', page.replace('/*CODE*/', 'en').replace('/*DEFS*/', defsHtml).replace('/*HEAD*/', () => `<title>Square-1 EP</title>
<meta name="description" content="${escape(texts.preview.desc[0])}">
<meta name="claude:search" content="Square-1 edge permutation (EP) algorithm tracker: 99 cases with diagrams and algorithms. Mark cases as learning or known on a 10 by 10 map, practice with a timer, solve cases by combining known algorithms, and see what to learn next.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(icon)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;700;800&display=swap">`)
  .replace('/*STYLE*/', () => style.trim()).replace('/*SCRIPT*/', () => `{\n${script}\n}`), ROOT);

const alternates = LANGS.map((x, n) => [x, address(n)]).concat([['x-default', SITE]])
  .map(([x, url]) => `<xhtml:link rel="alternate" hreflang="${x}" href="${url}"/>`).join('');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((_, i) => `<url><loc>${address(i)}</loc><lastmod>${days[i]}</lastmod>${alternates}</url>`).join('\n')}
</urlset>
`);

// Plain text for language models: the answers and all algorithms
const inBrackets = alg => alg.replace(/(-?\d+,-?\d+)/g, '($1)');
write('llms.txt', `# Square-1 EP (SQ1 EP algs)

> ${texts.preview.desc[0]}

Site: ${SITE}
Source code: https://github.com/MikhailovAl/sq1ep

## Questions and answers

${QUESTIONS.map(n => `### ${texts.text['q' + n][0]}\n\n${texts.text['a' + n][0]}`).join('\n\n')}

## Notation

(a,b) turns the top layer by a and the bottom layer by b twelfths of a circle, / turns the right half. The turns after the last slash realign the layers and are not counted as moves.

## Sources

Every algorithm comes from a published list and was checked by simulation: ${LISTS.join(', ')}.

## All ${CASES.length} cases, shortest algorithm first

${CASES.map(c => `- [${caseName(c)}](${SITE}#${c.id}): ${c.algs.map(x => `${inBrackets(x.finish.some(Boolean) ? `${x.alg} ${x.finish}` : x.alg)} [${x.moves} moves]`).join('; ')}`).join('\n')}
`);
