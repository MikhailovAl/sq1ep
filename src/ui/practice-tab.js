// Practice: Start and Solved. After Solved the next setup is there at once, with the last time under it.
import { CASES } from '../math/cases.js';
import { practiceSetup } from '../math/setup.js';
import { timeText } from '../math/time.js';
import { $, onButton } from './dom.js';
import { fitsParity, load, save, setPracticeSet, state, statusOf } from './store.js';
import { tr } from './text.js';
import { algHtml, movesHtml, pictures, titleHtml } from './pictures.js';

const KEEP = 20, AVERAGE_OF = 5; // times per case: how many are stored and how many count
const SLAP = 250; // ms: keys hit within this time are one slap of the hands

// case id -> times in ms. Older versions stored pairs: recognition and execution.
const times = Object.fromEntries(Object.entries(load('ep-times', {}))
  .map(([id, list]) => [id, list.map(x => Array.isArray(x) ? x[0] + x[1] : x)]));
let round = null; // { c, setup, startedAt }, startedAt is set while the clock runs
let last = null; // { c, ms }: the solve that has just ended
let deleting = ''; // whose times are about to be deleted: a case id or 'all'
let clockFrame = 0, tallest = 0, stageHeight = 0, lastKey = 0;

const average = c => {
  const recent = (times[c.id] || []).slice(-AVERAGE_OF);
  return recent.reduce((a, b) => a + b, 0) / recent.length;
};
const saveTimes = () => save('ep-times', times);
const running = () => !!round?.startedAt;
const casesOf = set => CASES.filter(c => statusOf(c) === set && fitsParity(c));
const pool = () => casesOf(state.practiceSet);

// Frequent, slow and untried cases are more likely; the same case does not come twice in a row
const nextRound = () => {
  const cases = pool();
  if (!cases.length) return null;
  const averages = cases.map(c => times[c.id]?.length ? average(c) : 0), tried = averages.filter(Boolean);
  const usual = tried.reduce((a, b) => a + b, 0) / tried.length;
  const chances = cases.map((c, i) => {
    if (cases.length > 1 && c === round?.c) return 0;
    const slowness = averages[i] ? Math.min(3, Math.max(.4, averages[i] / usual)) : 2;
    return Math.sqrt(c.weight) * slowness;
  });
  let rest = Math.random() * chances.reduce((a, b) => a + b, 0), i = 0;
  while (i < cases.length - 1 && (rest -= chances[i]) >= 0) i++;
  if (!chances[i]) i = chances.findIndex(Boolean);
  return { c: cases[i], setup: practiceSetup(cases[i].index), startedAt: 0 };
};

// Stays in place while the clock runs, but cannot be pressed
const setsHtml = () => `<div class="sets" role="group" aria-label="${tr('train')}">${[['known', 'known'], ['doing', 'doing'], ['left', 'todo']].map(([set, name]) =>
  `<button data-set="${set}" aria-pressed="${set === state.practiceSet}"${running() ? ' disabled' : ''}>${tr(name)} <b>${casesOf(set).length}</b></button>`).join('')}</div>`;
const confirmHtml = (question, id) =>
  `${question}<button class="sm red" data-delete="${id}">${tr('del')}</button><button class="sm" data-delete="">${tr('no')}</button>`;
const timeHtml = c => deleting === c.id
  ? `<div class="del">${confirmHtml(`<span>${tr('delone', { n: times[c.id].length })}</span>`, c.id)}</div>`
  : `<button data-ask="${c.id}">${pictures(c.top, c.bottom)}<b>${timeText(Math.round(average(c) / 10) * 10)}</b></button>`;
const timesHtml = () => {
  const cases = CASES.filter(c => times[c.id]?.length && fitsParity(c)).sort((a, b) => average(b) - average(a));
  if (!cases.length) return '';
  return `<h2>${tr('times')}<span>${tr('timesn')}</span></h2><div class="tm">${cases.map(timeHtml).join('')}</div><div class="clr">`
    + (deleting === 'all' ? confirmHtml(`<p>${tr('delall')}</p>`, 'all') : `<button class="sm" data-ask="all">${tr('clear')}</button>`) + '</div>';
};
const lastHtml = () => !last ? ''
  : `<h2>${tr('last')}<span class="ms">${timeText(last.ms)}</span></h2><div class="res">${pictures(last.c.top, last.c.bottom)}`
    + `<div>${titleHtml(last.c)}${algHtml(last.c)}</div><button class="sm" id="drop">${tr('drop')}</button></div>`;

// The tab never gets shorter while practicing, so the bands below it stay still
const holdHeight = () => {
  const box = $('train');
  box.style.minHeight = '';
  tallest = Math.max(tallest, box.offsetHeight);
  box.style.minHeight = tallest + 'px';
};
export const forgetHeight = () => { tallest = 0; };

const tick = () => {
  if (!running() || !$('clock')) return;
  $('clock').textContent = timeText(performance.now() - round.startedAt);
  clockFrame = requestAnimationFrame(tick);
};

export const showPractice = () => {
  cancelAnimationFrame(clockFrame);
  if (!running() && !pool().includes(round?.c)) round = nextRound();
  $('train').innerHTML = `<p>${tr('trintro')}</p>${setsHtml()}` + (!round ? `<p>${tr('trnone')}</p>${timesHtml()}`
    : `<div class="stage"${running() ? ` style="min-height:${stageHeight}px"` : ''}>${running() ? '<div id="clock" role="timer"></div>' : `<h2>${tr('setup')}</h2><p class="setup">${movesHtml(round.setup)}</p>`}</div>`
    + `<button id="hit">${tr(running() ? 'stop' : 'go')}</button><small>${tr(running() ? 'anykey' : 'keys')}</small>`
    + (running() ? '' : lastHtml() + timesHtml()));
  holdHeight();
  tick();
};

export const leavePractice = () => {
  cancelAnimationFrame(clockFrame);
  if (running()) round = null;
  last = null;
  deleting = '';
  forgetHeight();
};

const startOrStop = () => {
  if (!round) return;
  const now = performance.now();
  deleting = '';
  if (running()) {
    last = { c: round.c, ms: Math.round(now - round.startedAt) };
    times[last.c.id] = [...(times[last.c.id] || []), last.ms].slice(-KEEP);
    saveTimes();
    round = nextRound();
  } else {
    round.startedAt = now;
    stageHeight = $('train').querySelector('.stage').offsetHeight; // the button stays under the finger
  }
  showPractice();
  $('hit')?.focus({ preventScroll: true });
};

const dropLast = () => {
  const list = times[last.c.id];
  list.pop();
  if (!list.length) delete times[last.c.id];
  last = null;
  saveTimes();
  showPractice();
  $('hit')?.focus({ preventScroll: true });
};

// id: a case, 'all' or '' to cancel
const deleteTimes = id => {
  for (const key of id === 'all' ? Object.keys(times) : [id]) delete times[key];
  if (id === 'all' || id === last?.c.id) last = null;
  if (id) { saveTimes(); forgetHeight(); }
};

export const setupPractice = () => {
  onButton($('train'), button => {
    if (button.id === 'hit') return startOrStop();
    if (button.id === 'drop') return dropLast();
    if (button.dataset.set) {
      setPracticeSet(button.dataset.set);
      last = null;
      showPractice();
      return $('train').querySelector(`[data-set="${state.practiceSet}"]`).focus({ preventScroll: true });
    }
    const asked = deleting, find = selector => $('train').querySelector(selector);
    if ('delete' in button.dataset) deleteTimes(button.dataset.delete);
    deleting = button.dataset.ask || '';
    showPractice();
    (deleting ? find('[data-delete=""]') : find(`[data-ask="${asked}"]`) || $('hit'))?.focus({ preventScroll: true });
  });

  // Space starts, any key stops
  addEventListener('keydown', e => {
    if (state.tab !== 'train' || !round || e.metaKey || e.ctrlKey || e.altKey) return;
    const elsewhere = e.target.closest?.('select, input, a, nav, footer, dialog, button:not(#hit)');
    if (!running() && (e.code !== 'Space' || elsewhere)) return;
    e.preventDefault();
    if (e.repeat || e.timeStamp - lastKey < SLAP) return;
    lastKey = e.timeStamp;
    startOrStop();
  });
  // a button would also fire on the release of Space
  addEventListener('keyup', e => { if (e.code === 'Space' && e.target.id === 'hit') e.preventDefault(); });
  addEventListener('resize', () => {
    if (state.tab === 'train' && round && !running()) { forgetHeight(); holdHeight(); }
  });
};
