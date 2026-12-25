// Optimal learning: what to learn next
import { CASES } from '../math/cases.js';
import { learningPlan } from '../math/roadmap.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign, state } from './store.js';
import { decimal, tr } from './text.js';
import { algHtml, pictures } from './pictures.js';

const SLICE = 40; // ms of work at a time, so that the page stays responsive
let plan = null; // { basis, now, picks, done }

const noParity = () => state.parity === 'even';
// What the plan was made for: the known algorithms and the parity filter
const basis = () => CASES.filter(isKnown).map(c => c.id).join() + (noParity() ? '|even' : '');

const describe = r => [
  r.lost && tr('lost', { n: r.lost }),
  r.far && tr('far', { n: r.far }),
  !r.lost && !r.far && tr('two'),
  r.average && tr('avg', { n: decimal(r.average, 1) }),
].filter(Boolean).join(' ');

const pickHtml = ({ c, place, rating }) =>
  `<div>${pictures(c.top, c.bottom).replace('>', ` data-n="${place}">`)}`
  + `<label><input type="checkbox" id="o-${c.id}" data-c="${c.id}" aria-label="${tr('know')}"></label>`
  + `${algHtml(c)}<small><b>${tr('then')}</b>${describe(rating)}</small></div>`;

const draw = () => {
  const picks = plan.picks.map((x, i) => ({ c: CASES[x.alg], place: i + 1, rating: x.rating }))
    .filter(x => fitsParity(x.c)).sort((a, b) => sortSign() * (a.c.moves - b.c.moves));
  $('learn').innerHTML = !plan.picks.length && plan.done ? `<p>${tr('done')}</p>`
    : `<p>${tr('road')}</p><p><b>${tr('now')}</b><br>${describe(plan.now)}</p>`
      + (noParity() ? '' : `<p>${tr('csp')}</p>`)
      + `<button id="redo" hidden>${tr('redo')}</button><div class="six">${picks.map(pickHtml).join('')}</div>`
      + (plan.done ? '' : `<p>${tr('calc')}</p>`);
  paintPlanTicks();
};

export const showPlan = () => {
  if (plan?.basis === basis()) return draw();
  const steps = learningPlan(CASES.filter(isKnown).map(c => c.index), CASES.map(c => noParity() && c.parity ? 0 : c.weight));
  const mine = plan = { basis: basis(), now: steps.next().value, picks: [], done: false };
  draw();
  const work = () => {
    if (mine !== plan) return; // a newer plan has started
    const end = performance.now() + SLICE;
    while (!mine.done && performance.now() < end) {
      const { value, done } = steps.next();
      if (done) mine.done = true; else mine.picks.push(value);
    }
    if (mine.done) draw(); else setTimeout(work);
  };
  setTimeout(work);
};

// Ticks do not reorder the plan by themselves, a button offers to
export const paintPlanTicks = () => {
  for (const box of $('learn').querySelectorAll('input')) box.checked = !!state.known[box.dataset.c];
  if ($('redo')) $('redo').hidden = !plan || plan.basis === basis();
};
