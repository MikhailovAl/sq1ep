// Draws the pictures that messengers show for a link: preview/<language>.png, and the icon preview/icon.png. Needs Chrome or Chromium; CHROME=path if it is elsewhere.
// Run it after changing the texts or the design; the pictures are kept in the repository.
const fs = require('fs'), os = require('os'), path = require('path');
const { promisify } = require('util');
const execFile = promisify(require('child_process').execFile);
const { bundle, texts } = require('./bundle.js');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = path.join(__dirname, '../preview');

const CASES = new Function(bundle('math/cases.js') + ';return CASES')();
// a map that is partly filled in: the algorithms with the fewest moves
const known = new Set([...CASES].sort((a, b) => a.moves - b.moves).slice(0, 38).map(c => c.id));
const cells = '<i class="on"></i>' + CASES.map(c => `<i${known.has(c.id) ? ' class="on"' : ''}></i>`).join('');

const html = ([code], i) => `<!DOCTYPE html><html lang="${code}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@500;800&display=block">
<style>
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;overflow:hidden;background:#ffe500;color:#111;font-family:"Golos Text","PingFang SC",system-ui,sans-serif;display:grid;grid-template-columns:1fr 510px;gap:50px;padding:60px;align-items:center}
h1{margin:0;font-size:104px;line-height:1;font-weight:800;letter-spacing:-.02em}
p{margin:36px 0 0;font-size:42px;line-height:1.25;font-weight:500;text-wrap:balance;word-break:keep-all}
div{display:grid;grid-template-columns:repeat(10,1fr);gap:6px}
i{aspect-ratio:1;border:3px solid #111;border-radius:4px}.on{background:#0b3fd6}
</style><main><h1>Square-1<br>EP</h1><p>${texts.preview.line[i]}</p></main><div>${cells}</div></html>`;

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sq1ep-'));
  fs.mkdirSync(OUT, { recursive: true });
  const icon = `<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${fs.readFileSync(path.join(OUT, 'icon.svg'), 'utf8')}`;
  const draw = async (lang, i) => {
    const page = path.join(tmp, lang[0] + '.html');
    fs.writeFileSync(page, i < 0 ? icon : html(lang, i));
    await execFile(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', i < 0 ? '--window-size=180,180' : '--window-size=1200,630', '--force-device-scale-factor=1',
      '--virtual-time-budget=5000', `--user-data-dir=${path.join(tmp, 'profile-' + lang[0])}`,
      `--screenshot=${path.join(OUT, lang[0] + '.png')}`, 'file://' + page], { timeout: 40000 });
    console.log('drawn:', lang[0]);
  };
  try {
    // three at a time
    const queue = [...texts.list.map((lang, i) => [lang, i]), [['icon'], -1]];
    await Promise.all([1, 2, 3].map(async () => { while (queue.length) await draw(...queue.shift()); }));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exit(1); });
