import { CASES } from '../math/cases.js';
import { $, onButton, press } from './dom.js';
import { fitsParity, isKnown, setKnown, setParity, setSort, setTab, state } from './store.js';
import { setupLanguages, tr, translatePage } from './text.js';
import { addArrowHead, layerPicture } from './pictures.js';
import { drawList, drawMap, filterList, paintTicks, sortList } from './list.js';
import { drawCombos, findCombos } from './combos-tab.js';
import { paintPlanTicks, showPlan } from './learn-tab.js';
import { forgetHeight, leavePractice, setupPractice, showPractice } from './practice-tab.js';
import { paintFilterMenu, setupFilterMenu } from './filter-menu.js';
import { setupShare } from './share.js';
import { askReset, setupReset } from './reset.js';
import { connect, paintStatus, sendTicks } from './sync.js';

const nav = document.querySelector('nav');

// Everything that depends on the ticks
const paint = () => {
  const known = CASES.filter(isKnown).length, left = CASES.length - known;
  $('n').textContent = known;
  $('left').textContent = left ? tr('left', { t: CASES.length, r: left }) : tr('alldone');
  $('reset').disabled = !known;
  paintTicks();
  paintPlanTicks();

  const shown = CASES.filter(fitsParity), shownKnown = shown.filter(isKnown).length, combos = findCombos();
  const counts = [shown.length, shown.length - shownKnown, shownKnown, combos.length];
  $('tabs').querySelectorAll('b').forEach((b, i) => { b.textContent = counts[i]; });
  if (state.tab === 'combo') drawCombos(combos);
};

const showTab = () => {
  const { tab } = state;
  for (const id of ['combo', 'learn', 'train']) $(id).hidden = tab !== id;
  if (tab === 'combo') drawCombos(findCombos());
  if (tab === 'learn') showPlan();
  if (tab === 'train') showPractice(); else leavePractice();
  filterList();
  paintFilterMenu();
  press($('tabs'), b => b.dataset.f === tab);
  const button = $('tabs').querySelector('[aria-pressed=true]');
  $('tabs').scrollLeft = button.offsetLeft - $('tabs').offsetLeft - 60;
};

const scrollToList = () => {
  const top = $('main').offsetTop - nav.offsetHeight;
  if (scrollY > top) scrollTo(0, top);
};

// Easter egg: the cell of the solved case
const showEgg = () => {
  $('eggtext').textContent = [tr('egg'), !CASES.every(isKnown) && tr('almost')].filter(Boolean).join(' ');
  $('eggcard').showModal();
};

const redraw = () => {
  forgetHeight();
  translatePage();
  drawMap();
  drawList();
  askReset(false);
  $('ten').innerHTML = CASES.filter(c => c.row === 2).map(c => layerPicture(c.top, 0)).join('');
  paintStatus();
  sortList();
  paint();
  showTab();
};

addArrowHead();
setupLanguages($('lang'), redraw);
setupFilterMenu();
setupPractice();
setupShare();
$('eggclose').addEventListener('click', () => $('eggcard').close());
$('eggcard').addEventListener('click', e => { if (e.target === $('eggcard')) $('eggcard').close(); });
setupReset(() => { paint(); showTab(); sendTicks(); });

$('main').addEventListener('change', e => {
  const card = e.target.closest('article');
  if (!card) return;
  setKnown(card.id, e.target.checked);
  paint();
  sendTicks();
});
$('learn').addEventListener('change', e => { if (e.target.dataset.c) $('k-' + e.target.dataset.c).click(); });
onButton($('learn'), b => { if (b.id === 'redo') { showPlan(); scrollToList(); } });
onButton($('tabs'), b => { setTab(b.dataset.f); showTab(); scrollToList(); });
onButton($('par'), b => { setParity(b.dataset.p); paint(); showTab(); scrollToList(); });
onButton($('order'), b => { setSort(b.dataset.o); sortList(); showTab(); scrollToList(); });
// a link to a card that is filtered out shows all cards first
for (const id of ['map', 'combo']) $(id).addEventListener('click', e => {
  if (e.target.id === 'egg') return showEgg();
  const link = e.target.closest('a');
  if (!link || !$(link.hash.slice(1)).hidden) return;
  setTab('all');
  setParity('');
  paint();
  showTab();
});
// the link in the header opens the folded explanation
for (const link of document.querySelectorAll('a[href="#math"]')) link.addEventListener('click', () => { $('math').open = true; });
// cards jumped to must not hide under the sticky bar
new ResizeObserver(() => { document.documentElement.style.scrollPaddingTop = nav.offsetHeight + 4 + 'px'; }).observe(nav);

redraw();
connect(first => { paint(); if (first) showTab(); });
