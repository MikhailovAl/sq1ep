// Optimal learning: what to learn next
import { CASES } from '../math/cases.js';
import { LOOKS, coreSize, learningPlan } from '../math/roadmap.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign, state } from './store.js';
import { decimal, tr } from './text.js';
import { algHtml, caseName, paintBox, pictures, titleHtml } from './pictures.js';
import { altsHtml } from './alts.js';

let plan = null; // { basis, now, picks, core, start }: start = time per solve before the plan

const noParity = () => state.parity === 'even';
// What the plan was made for: the known cases, the picked algorithms and the parity filter
const basis = () => [CASES.filter(isKnown).map(c => c.id), CASES.filter(c => c.alg !== c.algs[0].alg).map(c => c.id + c.alg), noParity()].join('|');

const makePlan = () => {
  const steps = learningPlan(CASES.filter(isKnown).map(c => c.index), CASES.map(c => noParity() && c.parity ? 0 : c.weight));
  const now = steps.next().value, picks = [...steps], ratings = [now, ...picks.map(x => x.rating)];
  return {
    basis: basis(), now, core: coreSize(now, picks),
    // times can be compared only once every case can be solved
    start: ratings.find(r => !r.lost)?.time,
    picks: picks.map((x, i) => ({ c: CASES[x.alg], place: i + 1, rating: x.rating, before: ratings[i] })),
  };
};

const percent = (x, digits = 0) => decimal(100 * x, digits);
const lookName = c => tr(LOOKS[c.index] < 3 ? 'look1' : LOOKS[c.index] < 5 ? 'look2' : 'look3');
const gain = ({ rating, before }) => {
  if (before.lost) return `${tr('then')}: ${tr('lost', { n: rating.lost })}`;
  const saved = (before.time - rating.time) / plan.start;
  return tr('gain', { p: saved < 0.0005 ? '<' + percent(0.001, 1) : percent(saved, 1) });
};

// x: { c } or a pick of the plan
const cardOf = x =>
  `${pictures(x.c.top, x.c.bottom).replace('>', ` data-n="${x.place ?? ''}">`)}`
  + `<label><input type="checkbox" data-c="${x.c.id}" aria-label="${tr('know')}: ${caseName(x.c)}"></label>`
  + `${titleHtml(x.c)}${algHtml(x.c)}<small>${x.place ? `<b>${gain(x)}</b>` : ''}${tr('often', { n: Math.round((noParity() ? 288 : 576) / x.c.weight) })} · ${lookName(x.c)}</small>`;
const pickHtml = x => `<div>${cardOf(x)}${altsHtml(x.c)}</div>`;

const picksHtml = picks => `<div class="six">${picks.filter(x => fitsParity(x.c))
  .sort((a, b) => sortSign() * (a.c.moves - b.c.moves)).map(pickHtml).join('')}</div>`;

const draw = () => {
  const { now, picks, core, start } = plan;
  const open = $('learn').querySelector(':scope > details')?.open;
  const saved = core && start - picks[core - 1].rating.time;
  $('learn').innerHTML = `<h2 class="vh">${tr('learn')}</h2>` + (!picks.length ? `<p>${tr('done')}</p>`
    : `${now.lost ? `<p><b>${tr('now')}: ${tr('lost', { n: now.lost })}</b></p>` : ''}`
      + (saved > 0 && state.parity !== 'odd' ? `<p><b>${tr('core', { n: core, t: percent(saved / start) })}</b></p>` : '')
      + (noParity() ? '' : `<p>${tr('csp')}</p>`)
      + `<button id="redo" hidden>${tr('redo')}</button>${picksHtml(picks.slice(0, core))}`
      + (core < picks.length ? `<details${open ? ' open' : ''}><summary>${tr('rest', { n: picks.length - core })}</summary>${picksHtml(picks.slice(core))}</details>` : ''));
  paintPlanTicks();
};

export const showPlan = () => {
  if (plan?.basis !== basis()) plan = makePlan();
  draw();
};

// The same card for the map. The list in the open tab keeps its order, so its plan is not replaced.
export const mapCardHtml = c => {
  if (!plan || (state.tab !== 'learn' && plan.basis !== basis())) plan = makePlan();
  return `<div class="six"><div>${cardOf((!isKnown(c) && plan.picks.find(x => x.c === c)) || { c })}</div></div>`;
};

// Shows a picked algorithm without reordering the plan
export const redrawPlan = () => { if (plan) draw(); };

// Ticks do not reorder the plan by themselves, a button offers to
export const paintPlanTicks = () => {
  for (const box of $('learn').querySelectorAll('input')) paintBox(box, CASES.find(c => c.id === box.dataset.c));
  if ($('redo')) $('redo').hidden = !plan || plan.basis === basis();
};
