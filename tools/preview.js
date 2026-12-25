// Draws the pictures that messengers show for a link: docs/preview/<language>.png, and the icon docs/preview/icon.png. Needs Chrome or Chromium; CHROME=path if it is elsewhere.
// Also the pictures of the repository: the card for a link to it, docs/preview/github.png, and the README screenshots in docs/preview/readme.
// Run it after tools/build.js when the texts or the design have changed; the pictures are kept in the repository.
const fs = require('fs'), os = require('os'), path = require('path');
const { promisify } = require('util');
const execFile = promisify(require('child_process').execFile);
const { bundle, texts } = require('./bundle.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, '../docs/preview');

const { CASES, layerPicture, defsHtml } = new Function(bundle('ui/static.js', 0) + ';return{CASES,layerPicture,defsHtml}')();
const FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@500;800&display=block">';
const MAP = `.map{display:grid;grid-template-columns:repeat(10,1fr);gap:6px}
i{aspect-ratio:1;border:3px solid #111;border-radius:4px}.on{background:#0b3fd6}.half{background:linear-gradient(135deg,#0000 50%,#0b3fd6 50%)}`;
// a map that is partly filled in: the algorithms with the fewest moves
const byLength = [...CASES].sort((a, b) => a.moves - b.moves).map(c => c.id);
const cellsWith = (known, doing) => '<i class="on"></i>' + CASES.map(c =>
  `<i${known.includes(c.id) ? ' class="on"' : doing.includes(c.id) ? ' class="half"' : ''}></i>`).join('');

// 1200 x 630, one per language
const linkCard = ([code], i) => `<!DOCTYPE html><html lang="${code}"><meta charset="utf-8">${FONT}
<style>
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#ffe500;color:#111;font-family:"Golos Text","PingFang SC",system-ui,sans-serif;display:grid;grid-template-columns:1fr 510px;gap:50px;padding:60px;align-items:center}
h1{margin:0;font-size:104px;line-height:1;font-weight:800;letter-spacing:-.02em}
p{margin:36px 0 0;font-size:42px;line-height:1.25;font-weight:500;text-wrap:balance;word-break:keep-all}
${MAP}
</style><main><h1>Square-1<br>EP</h1><p>${texts.preview.line[i]}</p></main><div class="map">${cellsWith(byLength.slice(0, 38), [])}</div></html>`;

// 1280 x 640, for GitHub: Settings, Social preview
const DEMO = { known: byLength.slice(0, 30), doing: byLength.slice(30, 38) };
const style = fs.readFileSync(path.join(__dirname, '../src/style.css'), 'utf8');
const sample = CASES.find(c => c.id === 'c3-1');
const githubCard = `<!DOCTYPE html><html lang="en"><meta charset="utf-8">${FONT}
<style>${style.match(/^:root\{--face0.*$/m)[0]}
*{box-sizing:border-box}
body{margin:0;width:1280px;height:640px;overflow:hidden;background:#ffe500;color:#111;font-family:"Golos Text",system-ui,sans-serif;display:grid;grid-template-columns:1fr 500px;gap:60px;padding:70px;align-items:center}
main{display:flex;flex-direction:column;height:500px}
h1{margin:0;font-size:96px;line-height:1;font-weight:800;letter-spacing:-.02em}
p{margin:22px 0 0;font-size:36px;line-height:1.25;font-weight:500}
.pics{display:flex;gap:14px;margin-top:auto}
svg{width:130px;height:130px}.defs{position:absolute;width:0;height:0}.lay0,.lay1{stroke:#0b3fd6;stroke-width:4.5}
.url{margin-top:24px;font-size:28px}
${MAP}
</style>${defsHtml()}<main><h1>Square-1 EP</h1><p>Track, combine and practice<br>all 99 algorithms</p>
<div class="pics">${layerPicture(sample.top, 0)}${layerPicture(sample.bottom, 1)}</div><p class="url">mikhailoval.github.io/sq1ep</p></main>
<div class="map">${cellsWith(DEMO.known, DEMO.doing)}</div></html>`;

// The page itself with some cases marked. act: what to do once it is open
const screenshot = (theme, tab, act = '') => {
  const marks = list => JSON.stringify(JSON.stringify(Object.fromEntries(list.map(id => [id, true]))));
  const seed = `<script>localStorage.clear();for(const[k,v]of[['ep-lang','en'],['ep-filter','"${tab}"'],['ep-known',${marks(DEMO.known)}],['ep-doing',${marks(DEMO.doing)}]])localStorage.setItem(k,v);document.documentElement.dataset.theme='${theme}'</script>`;
  return fs.readFileSync(path.join(__dirname, '../artifact/index.html'), 'utf8').replace('<title>', () => seed + '<title>')
    .replace('</body>', () => `<style>::-webkit-scrollbar{display:none}</style><script>${act}</script></body>`);
};
const TO_LIST = `document.querySelector('header').hidden=true;document.querySelector('#hint').hidden=true;document.querySelector('nav').style.display='none';`;

// [file, width, height, scale, html]
const PICTURES = [
  ...texts.list.map((lang, i) => [lang[0], 1200, 630, 1, () => linkCard(lang, i)]),
  ['icon', 180, 180, 1, () => `<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${fs.readFileSync(path.join(OUT, 'icon.svg'), 'utf8')}`],
  ['github', 1280, 640, 1, () => githubCard],
  // only the yellow header, it looks the same in both themes; 566 is its height at this width
  ['readme/page', 1200, 566, 1.5, () => screenshot('light', 'all')],
  ...['light', 'dark'].flatMap(theme => [
    [`readme/learn-${theme}`, 400, 640, 2, () => screenshot(theme, 'learn', TO_LIST)],
    [`readme/combos-${theme}`, 400, 640, 2, () => screenshot(theme, 'combo', TO_LIST)],
    [`readme/practice-${theme}`, 400, 640, 2, () => screenshot(theme, 'train', TO_LIST)],
  ]),
];

(async () => {
  const only = process.argv.slice(2); // names of pictures; none = all
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sq1ep-'));
  fs.mkdirSync(path.join(OUT, 'readme'), { recursive: true });
  const draw = async ([name, width, height, scale, html]) => {
    const page = path.join(tmp, name.replace('/', '-') + '.html');
    fs.writeFileSync(page, html());
    await execFile(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', `--window-size=${width},${height}`, `--force-device-scale-factor=${scale}`,
      '--virtual-time-budget=5000', `--user-data-dir=${page}-profile`, `--screenshot=${path.join(OUT, name + '.png')}`, 'file://' + page], { timeout: 40000 });
    console.log('drawn:', name);
  };
  try {
    // three at a time
    const queue = PICTURES.filter(([name]) => !only.length || only.some(x => name.startsWith(x)));
    await Promise.all([1, 2, 3].map(async () => { while (queue.length) await draw(queue.shift()); }));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exit(1); });
