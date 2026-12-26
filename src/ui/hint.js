// The note at the brackets of any card: what every part means and how hard the case is to recognise.
// When the mouse rests there, so that it does not jump out at a mouse passing by, and on a tap. It has a box of its own, because the card of the map has brackets too.
import { $ } from './dom.js';
import { tr } from './text.js';
import { placeAt } from './tip.js';

const REST = 600; // ms
const LOOK_TEXTS = ['look1', 'look2', 'look3'];

let resting = 0;

const hideHint = () => { clearTimeout(resting); $('hint').hidden = true; };
// Every part of the brackets in words: [1/576|5|14|P|M]. P and M are there only when they apply.
const showHint = label => {
  clearTimeout(resting);
  const parts = label.textContent.slice(1, -1).split('|');
  const rows = parts.map((part, i) => [part, tr(['hchance', 'hslash', 'hmoves'][i] ?? (part === 'P' ? 'hpar' : 'hmid'))]);
  $('hint').innerHTML = `<dl>${rows.map(([part, text]) => `<dt>${part}</dt><dd>${text}</dd>`).join('')}</dl><p>${tr(LOOK_TEXTS[label.dataset.look])}</p>`;
  placeAt($('hint'), label, true);
};

export const setupHint = () => {
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const label = e.target.closest('.lb');
    hideHint();
    if (label) resting = setTimeout(showHint, REST, label);
  });
  document.documentElement.addEventListener('pointerleave', hideHint);
  // brackets inside a button belong to the button: a tap picks that algorithm
  document.addEventListener('click', e => {
    const label = e.target.closest('.lb');
    if (label && !label.closest('button')) showHint(label); else hideHint();
  });
  addEventListener('scroll', hideHint, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') hideHint(); });
};
