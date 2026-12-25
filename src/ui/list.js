// The tabs All, To learn and Known, and the 10 x 10 map
import { swapCount } from '../math/layers.js';
import { CASES } from '../math/cases.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign, state } from './store.js';
import { tr } from './text.js';
import { algHtml, pictures, swapNames } from './pictures.js';
import { altsHtml } from './alts.js';

// Groups by the number of swaps, 'bottom-top'
const GROUPS = {};
for (const c of CASES) (GROUPS[`${swapCount(c.bottom)}-${swapCount(c.top)}`] ??= []).push(c);
const sections = () => document.querySelectorAll('section[data-g]');

const cardHtml = c => `${pictures(c.top, c.bottom)}<div class="txt">${algHtml(c)}${altsHtml(c)}</div>`
  + `<label><input type="checkbox" id="k-${c.id}" aria-label="${tr('know')}: ${swapNames(c)}"></label>`;
const card = c => `<article id="${c.id}">${cardHtml(c)}</article>`;
// After another algorithm was picked. The tick is painted by paintTicks.
export const redrawCard = c => { $(c.id).innerHTML = cardHtml(c); };

export const drawList = () => {
  $('main').innerHTML = Object.keys(GROUPS).sort().map(key => {
    const [d, u] = key.split('-').map(Number);
    return `<section data-g="${key}"><h2>${tr('group', { u, d })}<span></span></h2><div class="list">${GROUPS[key].map(card).join('')}</div></section>`;
  }).join('') + '<div id="flat" class="list"></div><p id="none" hidden></p>';
};

export const drawMap = () => {
  // the first cell is the solved case: always blue, not one of the 99
  $('map').innerHTML = `<button id="egg" class="on" aria-label="${tr('case', { a: 1, b: 1 })}"></button>` + CASES.map(c =>
    `<a href="#${c.id}" id="m-${c.id}" aria-label="${tr('case', { a: c.row + 1, b: c.col + 1 })}"></a>`).join('');
};

export const paintTicks = () => {
  for (const c of CASES) {
    const on = isKnown(c);
    $('k-' + c.id).checked = on;
    for (const id of [c.id, 'm-' + c.id]) $(id).classList.toggle('on', on);
  }
  for (const s of sections()) {
    const group = GROUPS[s.dataset.g];
    s.querySelector('h2 span').textContent = `${group.filter(isKnown).length} / ${group.length}`;
  }
};

// Sorted cards move into one flat list, unsorted ones back into their groups
export const sortList = () => {
  const sign = sortSign();
  if (sign) {
    const sorted = [...CASES].sort((a, b) => sign * (a.moves - b.moves || a.slashes - b.slashes));
    $('flat').append(...sorted.map(c => $(c.id)));
  } else for (const s of sections()) s.querySelector('.list').append(...GROUPS[s.dataset.g].map(c => $(c.id)));
  $('flat').hidden = !sign;
};

// Applied when a tab is picked: a card ticked by mistake stays in place and can be unticked
export const filterList = () => {
  const listTab = ['all', 'left', 'known'].includes(state.tab);
  let any = false;
  for (const s of sections()) {
    let visible = false;
    for (const c of GROUPS[s.dataset.g]) {
      const show = listTab && fitsParity(c) && (state.tab === 'all' || (state.tab === 'known') === isKnown(c));
      $(c.id).hidden = !show;
      visible ||= show;
    }
    s.hidden = !visible || !!sortSign();
    any ||= visible;
  }
  $('none').hidden = any || !listTab;
  $('none').textContent = tr(state.tab === 'known' ? 'empty' : 'done');
};
