// Optimal learning: what to learn next. The filters do not apply here, the order is always the same
import { CASES } from '../math/cases.js';
import { LOOKS, STAGES, learningPlan } from '../math/roadmap.js';
import { $ } from './dom.js';
import { isKnown } from './store.js';
import { decimal, tr } from './text.js';
import { algHtml, caseName, paintBox, pictures, titleHtml } from './pictures.js';
import { altsHtml } from './alts.js';

let plan = null; // { basis, picks }

// What the plan was made for: the known cases and the picked algorithms
const basis = () => [CASES.filter(isKnown).map(c => c.id), CASES.filter(c => c.alg !== c.algs[0].alg).map(c => c.id + c.alg)].join('|');

const makePlan = () => ({
  basis: basis(),
  picks: [...learningPlan(CASES.filter(isKnown).map(c => c.index))].map((x, i) => ({ ...x, c: CASES[x.alg], place: i + 1 })),
});

const percent = (x, digits = 0) => decimal(100 * x, digits);
const lookName = c => tr(LOOKS[c.index] < 3 ? 'look1' : LOOKS[c.index] < 5 ? 'look2' : 'look3');
// How much shorter EP gets on average. Averages can be compared only once every case can be solved.
const gain = ({ rating, before }) => {
  if (before.lost) return '';
  const saved = 1 - rating.time / before.time;
  return `<b>${tr('gain', { p: saved < 0.0005 ? '<' + percent(0.001, 1) : percent(saved, 1) })}</b>`;
};

// x: { c } or a pick of the plan
const cardOf = x =>
  `${pictures(x.c.top, x.c.bottom).replace('>', ` data-n="${x.place ?? ''}">`)}`
  + `<label><input type="checkbox" data-c="${x.c.id}" aria-label="${tr('know')}: ${caseName(x.c)}"></label>`
  + `${titleHtml(x.c)}${algHtml(x.c)}<small>${x.place ? gain(x) : ''}${tr('often', { n: Math.round(576 / x.c.weight) })} · ${lookName(x.c)}</small>`;
const pickHtml = x => `<div>${cardOf(x)}${altsHtml(x.c)}</div>`;

const draw = () => {
  const groups = STAGES.map((name, stage) => [name, plan.picks.filter(x => x.stage === stage)]).filter(([, picks]) => picks.length);
  $('learn').innerHTML = `<h2 class="vh">${tr('learn')}</h2><button id="redo" hidden>${tr('redo')}</button>`
    + (groups.map(([name, picks]) => `<h2>${tr(name)}<span>${picks.length}</span></h2><div class="six">${picks.map(pickHtml).join('')}</div>`).join('') || `<p>${tr('done')}</p>`);
  paintPlanTicks();
};

export const showPlan = () => {
  if (plan?.basis !== basis()) plan = makePlan();
  draw();
};

// The same card for the map and the combos
export const mapCardHtml = c => `<div class="six"><div>${cardOf({ c })}</div></div>`;

// Shows a picked algorithm without reordering the plan
export const redrawPlan = () => { if (plan) draw(); };

// Ticks do not reorder the plan by themselves, a button offers to
export const paintPlanTicks = () => {
  for (const box of $('learn').querySelectorAll('input')) paintBox(box, CASES.find(c => c.id === box.dataset.c));
  if ($('redo')) $('redo').hidden = !plan || plan.basis === basis();
};
