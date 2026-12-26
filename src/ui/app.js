import { CASES } from '../math/cases.js';
import { $, onButton, press } from './dom.js';
import { fitsParity, isKnown, setParity, setSetting, setSort, setTab, state, statusOf, stepStatus } from './store.js';
import { setupLanguages, tr, translatePage } from './text.js';
import { drawList, drawMap, filterList, paintTicks, redrawCard, sortList, tenHtml } from './list.js';
import { paintBox } from './pictures.js';
import { pickAlg } from './alts.js';
import { drawCombos, findCombos } from './combos-tab.js';
import { mapCardHtml, paintPlanTicks, redrawPlan, showPlan } from './learn-tab.js';
import { forgetHeight, leavePractice, setupPractice, showPractice } from './practice-tab.js';
import { paintCurrentTab, setupTabMenu } from './tab-menu.js';
import { paintFilterMenu, setupMenu } from './filter-menu.js';
import { hideTip, setupTip, showTip } from './tip.js';
import { setupHint } from './hint.js';
import { setupEdges } from './edges.js';
import { setupSettings, usesDefaultMoves } from './settings.js';
import { setupShare } from './share.js';
import { askReset, setupReset } from './reset.js';
import { endIntro, setupIntro } from './intro.js';
import { connect, sendTicks } from './sync.js';

const nav = document.querySelector('nav');

// Everything that depends on the ticks
const paint = () => {
  const known = CASES.filter(isKnown).length, left = CASES.length - known;
  $('n').textContent = known;
  $('left').textContent = left ? tr('left', { r: left }) : tr('alldone');
  const untouched = CASES.every(c => statusOf(c) === 'left');
  $('reset').disabled = untouched;
  if (!untouched) endIntro();
  paintTicks();
  paintPlanTicks();

  const shown = CASES.filter(fitsParity), combos = findCombos();
  const counts = [shown.length, ...['left', 'doing', 'known'].map(x => shown.filter(c => statusOf(c) === x).length), combos.length];
  $('tabs').querySelectorAll('b').forEach((b, i) => { b.textContent = counts[i]; });
  if ($('tabs').querySelector('[aria-pressed=true]')) paintCurrentTab();
  if (state.tab === 'combo') drawCombos(combos);
};

const showTab = () => {
  const { tab } = state;
  for (const id of ['combo', 'learn', 'train']) $(id).hidden = tab !== id;
  if (tab === 'combo') drawCombos(findCombos());
  if (tab === 'learn') showPlan();
  if (tab === 'train') showPractice(); else leavePractice();
  filterList();
  paintTicks();
  paintFilterMenu();
  press($('tabs'), b => b.dataset.f === tab);
  paintCurrentTab();
};

const openView = (tab, parity) => {
  setTab(tab);
  setParity(parity);
  paint();
  showTab();
};

const scrollToList = () => {
  const top = $('main').offsetTop - nav.offsetHeight;
  if (scrollY > top) scrollTo(0, top);
};

// Easter egg: the cell of the solved case
const eggHtml = () =>
  `<b>${tr('eggh')}</b><p>${[tr('egg'), !CASES.every(isKnown) && tr('almost')].filter(Boolean).join(' ')}</p>`;
const showCase = (cell, id) => {
  const c = CASES.find(x => x.id === id);
  showTip(cell, mapCardHtml(c));
  paintBox($('tip').querySelector('input'), c);
};
const showCell = cell => { if (cell.id === 'egg') showTip(cell, eggHtml()); else showCase(cell, cell.id.slice(2)); };

// The pages of the site come with all of this already in the HTML
const drawPage = () => {
  translatePage();
  drawMap();
  drawList();
  $('ten').innerHTML = tenHtml();
};
const redraw = () => {
  forgetHeight();
  askReset(false);
  sortList();
  paint();
  showTab();
};

setupLanguages($('lang'), () => { drawPage(); redraw(); });
for (const id of ['filt', 'lang', 'set']) setupMenu($(id));
setupTabMenu();
setupSettings(() => { drawList(); redraw(); });
setupPractice();
setupShare();
setupTip($('map'), showCell);
setupTip($('combo'), cell => showCase(cell, cell.dataset.c));
setupHint();
setupIntro(() => {
  setTab('learn');
  showTab();
  scrollTo(0, $('main').offsetTop - nav.offsetHeight);
  $('content').focus({ preventScroll: true });
});
setupReset(() => { paint(); showTab(); sendTicks(); });

$('main').addEventListener('change', e => {
  const card = e.target.closest('article');
  if (!card) return;
  stepStatus(CASES.find(c => c.id === card.id));
  paint();
  sendTicks();
});
for (const id of ['learn', 'tip', 'combo']) $(id).addEventListener('change', e => { if (e.target.dataset.c) $('k-' + e.target.dataset.c).click(); });
$('learn').addEventListener('change', e => {
  if (e.target.id !== 'csp') return;
  setSetting('csp', e.target.checked);
  showPlan();
  $('csp').focus({ preventScroll: true });
});
// Another algorithm for a case. box: the tab it was picked in
const pick = (box, { dataset }) => {
  const c = CASES.find(x => x.id === dataset.case);
  pickAlg(c, dataset.alg);
  redrawCard(c);
  if (state.tab === 'learn') redrawPlan();
  paint();
  box.querySelector(`[data-case="${c.id}"]`).closest('details').querySelector('summary').focus({ preventScroll: true });
};
onButton($('main'), b => { if (b.dataset.alg) pick($('main'), b); });
onButton($('learn'), b => {
  if (b.dataset.alg) return pick($('learn'), b);
  if (b.id === 'redo') { showPlan(); scrollToList(); }
});
onButton($('tabs'), b => { setTab(b.dataset.f); showTab(); scrollToList(); });
onButton($('par'), b => { setParity(b.dataset.p); paint(); showTab(); scrollToList(); });
onButton($('order'), b => { setSort(b.dataset.o); sortList(); showTab(); scrollToList(); });
// a link to a card that is filtered out shows all cards first
for (const id of ['map', 'combo']) $(id).addEventListener('click', e => {
  if (e.target.id === 'egg') return showCell(e.target); // for a tap: there is no hover
  const link = e.target.closest('a');
  if (link) hideTip();
  if (!link || !$(link.hash.slice(1)).hidden) return;
  if (!(e.metaKey || e.ctrlKey || e.shiftKey)) {
    history.replaceState({ tab: state.tab, parity: state.parity, y: scrollY }, '');
    history.pushState(null, '', link.hash); // a step of its own even when the address already ends with this card
  }
  openView('all', '');
});
// Back returns to the tab and the place the card was opened from, Forward to the card
addEventListener('popstate', ({ state: from }) => {
  const card = location.hash && $(location.hash.slice(1));
  if (from?.tab) {
    openView(from.tab, from.parity);
    const toPlace = () => scrollTo(0, from.y);
    toPlace();
    requestAnimationFrame(toPlace); // some browsers restore their own place after this event
  } else if (card?.matches('article') && card.hidden) {
    openView('all', '');
    card.scrollIntoView();
  }
});
// the link in the header opens the folded explanation
for (const link of document.querySelectorAll('a[href="#math"]')) link.addEventListener('click', () => { $('math').open = true; });
// cards jumped to must not hide under the sticky bar
new ResizeObserver(() => { document.documentElement.style.scrollPaddingTop = nav.offsetHeight + 4 + 'px'; }).observe(nav);

if ($('main').firstElementChild && usesDefaultMoves()) for (const c of CASES) { if (c.alg !== c.algs[0].alg) redrawCard(c); } else if ($('main').firstElementChild) drawList(); else drawPage();
redraw();
setupEdges();
connect(first => { paint(); if (first) showTab(); });
