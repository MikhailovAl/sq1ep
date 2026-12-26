// The card that pops up at a cell of the map: on hover, on keyboard focus, and on a tap where needed
import { $ } from './dom.js';

const LEAVE = 200; // ms to move the mouse from the cell into the card
const TIP_GAP = 6;
let leaving = 0;

export const hideTip = () => { clearTimeout(leaving); $('tip').hidden = true; };

// Shows a box under the element, or above it where there is no room. fromLeft: they start at the same line, otherwise it is centered
export const placeAt = (box, cell, fromLeft = false) => {
  box.hidden = false;
  const at = cell.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = box;
  const below = at.bottom + TIP_GAP, wide = document.documentElement.clientWidth;
  box.style.left = Math.max(TIP_GAP, Math.min(fromLeft ? at.left : at.left + at.width / 2 - w / 2, wide - w - TIP_GAP)) + 'px';
  box.style.top = (below + h <= innerHeight || at.top < h + TIP_GAP ? below : at.top - TIP_GAP - h) + 'px';
};

export const showTip = (cell, html) => {
  clearTimeout(leaving);
  $('tip').innerHTML = html;
  placeAt($('tip'), cell);
};

// map: the map or the combos. show(cell) is called for every link or button in it the mouse or the keyboard gets to
export const setupTip = (map, show) => {
  const tip = $('tip'), leave = () => { clearTimeout(leaving); leaving = setTimeout(hideTip, LEAVE); };
  map.addEventListener('pointerover', e => {
    const cell = e.target.closest('a, button');
    if (e.pointerType !== 'mouse') return;
    if (cell) show(cell); else leave();
  });
  map.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
  map.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) show(e.target); });
  map.addEventListener('focusout', leave);
  tip.addEventListener('pointerenter', () => clearTimeout(leaving));
  tip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
  addEventListener('scroll', hideTip, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  addEventListener('pointerdown', e => { if (!tip.contains(e.target) && !map.contains(e.target)) hideTip(); });
};
