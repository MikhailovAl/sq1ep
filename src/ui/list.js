// The tabs All, To learn and Known, and the 10 x 10 map
import { swapCount } from '../math/layers.js';
import { CASES } from '../math/cases.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign, state, statusOf } from './store.js';
import { tr } from './text.js';
import { algHtml, caseName, layerPicture, paintBox, pictures, titleHtml } from './pictures.js';
import { altsHtml } from './alts.js';

// Groups by the number of swaps, 'bottom-top'
const GROUPS = {};
for (const c of CASES) (GROUPS[`${swapCount(c.bottom)}-${swapCount(c.top)}`] ??= []).push(c);
const sections = () => document.querySelectorAll('section[data-g]');

const cardHtml = c => `<h3 class="vh">${caseName(c)}</h3>${pictures(c.top, c.bottom)}<div class="txt">${titleHtml(c)}${algHtml(c)}${altsHtml(c)}</div>`
  + `<label><input type="checkbox" id="k-${c.id}" aria-label="${tr('know')}: ${caseName(c)}"></label>`;
const card = c => `<article id="${c.id}">${cardHtml(c)}</article>`;
// After another algorithm was picked. The tick is painted by paintTicks.
export const redrawCard = c => { $(c.id).innerHTML = cardHtml(c); };

export const listHtml = () => Object.keys(GROUPS).sort().map(key => {
    const [d, u] = key.split('-').map(Number);
    return `<section data-g="${key}"><h2>${tr('group', { u, d })}<span>0 / ${GROUPS[key].length}</span></h2><div class="list">${GROUPS[key].map(card).join('')}</div></section>`;
  }).join('') + '<div id="flat" class="list"></div><p id="none" hidden></p>';
export const drawList = () => { $('main').innerHTML = listHtml(); };

// the first cell is the solved case: always blue, not one of the 99
export const mapHtml = () => `<button id="egg" class="known" aria-label="${caseName({ row: 0, col: 0 })}"></button>`
  + CASES.map(c => `<a href="#${c.id}" id="m-${c.id}" aria-label="${caseName(c)}"></a>`).join('');
// The ten pictures of one layer
export const tenHtml = () => CASES.filter(c => c.row === 2).map(c => layerPicture(c.top, 0)).join('');
export const drawMap = () => { $('map').innerHTML = mapHtml(); };

const LIST_TABS = ['all', 'left', 'doing', 'known'];

export const paintTicks = () => {
  for (const c of CASES) {
    const status = statusOf(c), cell = $('m-' + c.id);
    paintBox($('k-' + c.id), c);
    $(c.id).className = cell.className = status;
    cell.setAttribute('aria-label', `${caseName(c)}. ${tr(status === 'left' ? 'todo' : status)}`);
  }
  for (const box of $('tip').querySelectorAll('input')) paintBox(box, CASES.find(c => c.id === box.dataset.c));
  $('hint').hidden = CASES.some(c => statusOf(c) !== 'left') || !['all', 'left'].includes(state.tab);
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
  const listTab = LIST_TABS.includes(state.tab);
  let any = false;
  for (const s of sections()) {
    let visible = false;
    for (const c of GROUPS[s.dataset.g]) {
      const show = listTab && fitsParity(c) && (state.tab === 'all' || state.tab === statusOf(c));
      $(c.id).hidden = !show;
      visible ||= show;
    }
    s.hidden = !visible || !!sortSign();
    any ||= visible;
  }
  $('none').hidden = any || !listTab;
  $('none').textContent = tr({ known: 'empty', doing: 'emptydo' }[state.tab] ?? 'done');
};
