// Share: a picture with the map and the score, plus the link to the site
import { CASES } from '../math/cases.js';
import { $ } from './dom.js';
import { isKnown, statusOf } from './store.js';
import { langCode, tr } from './text.js';

const SITE = 'https://mikhailoval.github.io/sq1ep/';
const WIDTH = 1080, HEIGHT = 1350, MARGIN = 90, GAP = 8;
// Every language but English has its own address, so that messengers show the card in that language
const linkToSite = () => langCode() === 'en' ? SITE : `${SITE}${langCode()}/`;
let file = null, address = '';

const drawResult = known => {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const write = (text, y, size, weight, align = 'left') => {
    g.font = `${weight} ${size}px "Golos Text", system-ui, sans-serif`;
    g.textAlign = align;
    g.fillText(text, align === 'left' ? MARGIN : WIDTH - MARGIN, y);
  };
  g.fillStyle = '#ffe500';
  g.fillRect(0, 0, WIDTH, HEIGHT);
  g.fillStyle = '#111';
  write(`${known.length}/${CASES.length}`, 224, 180, 800);
  write('Square-1', 152, 56, 800, 'right');
  write('EP', 222, 56, 800, 'right');
  write(SITE.replace(/^https:\/\/|\/$/g, ''), 1290, 42, 500);

  const step = (WIDTH - 2 * MARGIN + GAP) / 10, size = step - GAP;
  g.strokeStyle = '#111';
  g.lineWidth = 5;
  // the first cell is the solved case, blue as on the page
  for (const c of [{ row: 0, col: 0 }, ...CASES]) {
    const x = MARGIN + c.col * step, y = 290 + c.row * step;
    const status = c.id ? statusOf(c) : 'known';
    g.fillStyle = status === 'known' ? '#0b3fd6' : '#ffe500';
    g.beginPath();
    g.roundRect(x + 2.5, y + 2.5, size - 5, size - 5, 5);
    g.fill();
    if (status === 'doing') {
      g.fillStyle = '#0b3fd6';
      g.fill(new Path2D(`M${x + size - 3} ${y + 3}V${y + size - 3}H${x + 3}Z`));
    }
    g.stroke();
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('no picture')), 'image/png'));
};

const showDialog = () => {
  URL.revokeObjectURL(address);
  address = URL.createObjectURL(file);
  $('shot').src = $('download').href = address;
  $('download').download = file.name;
  $('shot').alt = tr('sharetext', { n: CASES.filter(isKnown).length, t: CASES.length });
  $('copy').textContent = tr('copy');
  $('link').value = linkToSite();
  $('card').showModal();
};

const share = async () => {
  const known = CASES.filter(isKnown);
  file = new File([await drawResult(known)], 'square-1-ep.png', { type: 'image/png' });
  const message = { files: [file], text: tr('sharetext', { n: known.length, t: CASES.length }), url: linkToSite() };
  if (!navigator.canShare?.(message)) return showDialog();
  try { await navigator.share(message); } catch (error) {
    if (error.name !== 'AbortError') showDialog(); // AbortError: the person closed the menu
  }
};

export const setupShare = () => {
  $('share').addEventListener('click', share);
  $('close').addEventListener('click', () => $('card').close());
  $('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(linkToSite());
      $('copy').textContent = tr('copied');
    } catch { $('link').select(); } // no access to the clipboard: the link is ready to be copied by hand
  });
};
