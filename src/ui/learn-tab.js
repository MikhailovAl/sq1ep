// Optimal learning: the programme, lesson by lesson. The filters do not apply here
import { CASES } from '../math/cases.js';
import { LEVELS, LOOKS, learningPlan } from '../math/roadmap.js';
import { $ } from './dom.js';
import { isKnown, state } from './store.js';
import { decimal, tr } from './text.js';
import { algHtml, caseName, paintBox, pictures, titleHtml } from './pictures.js';
import { altsHtml } from './alts.js';

let plan = null; // { basis, lessons }

// What the plan was made for: the known cases, the picked algorithms and the CSP switch
const basis = () => [CASES.filter(isKnown).map(c => c.id), CASES.filter(c => c.alg !== c.algs[0].alg).map(c => c.id + c.alg), state.csp].join('|');

const makePlan = () => ({
  basis: basis(),
  lessons: [...learningPlan(CASES.filter(isKnown).map(c => c.index), state.csp)].map((x, i) => ({ ...x, place: i + 1 })),
});

const percent = (x, digits = 0) => decimal(100 * x, digits);
const lookName = c => tr(LOOKS[c.index] < 3 ? 'look1' : LOOKS[c.index] < 5 ? 'look2' : 'look3');
// How much shorter EP gets on average. Averages can be compared only once every case can be solved.
const gain = ({ rating, before }) => {
  if (before.lost) return '';
  const saved = 1 - rating.time / before.time;
  return `<b>${tr('gain', { p: saved < 0.0005 ? '<' + percent(0.001, 1) : percent(saved, 1) })}</b>`;
};

const cardOf = c => `${pictures(c.top, c.bottom)}`
  + `<label><input type="checkbox" data-c="${c.id}" aria-label="${tr('know')}: ${caseName(c)}"></label>`
  + `${titleHtml(c)}${algHtml(c)}<small>${tr('often', { n: Math.round(576 / c.weight) })} · ${lookName(c)}</small>`;
const lessonHtml = x => `<section class="lesson"><h3>${tr('lesson', { n: x.place })}${gain(x)}</h3>`
  + `<div class="six">${x.algs.map(i => `<div>${cardOf(CASES[i])}${altsHtml(CASES[i])}</div>`).join('')}</div></section>`;

const levelHtml = (name, level) => {
  const lessons = plan.lessons.filter(x => x.level === level);
  if (!lessons.length) return '';
  return `<h2>${tr(name)}<span>${lessons.reduce((n, x) => n + x.algs.length, 0)}</span></h2><div class="lessons">${lessons.map(lessonHtml).join('')}</div>`;
};

const draw = () => {
  $('learn').innerHTML = `<h2 class="vh">${tr('learn')}</h2>`
    + `<label class="csp"><input type="checkbox" id="csp"${state.csp ? ' checked' : ''}>${tr('csp')}</label>`
    + `<button id="redo" hidden>${tr('redo')}</button>`
    + (LEVELS.map(levelHtml).join('') || `<p>${tr('done')}</p>`);
  paintPlanTicks();
};

export const showPlan = () => {
  if (plan?.basis !== basis()) plan = makePlan();
  draw();
};

// The same card for the map and the combos
export const mapCardHtml = c => `<div class="six"><div>${cardOf(c)}</div></div>`;

// Shows a picked algorithm without reordering the plan
export const redrawPlan = () => { if (plan) draw(); };

// Ticks do not reorder the plan by themselves, a button offers to
export const paintPlanTicks = () => {
  for (const box of $('learn').querySelectorAll('[data-c]')) paintBox(box, CASES.find(c => c.id === box.dataset.c));
  if ($('redo')) $('redo').hidden = !plan || plan.basis === basis();
};
