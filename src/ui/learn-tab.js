// Optimal learning: what to learn next
import { CASES } from '../math/cases.js';
import { LOOKS, coreSize, learningPlan } from '../math/roadmap.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign, state } from './store.js';
import { decimal, tr } from './text.js';
import { algHtml, pictures } from './pictures.js';

let plan = null; // { basis, now, picks, core, start, end }: start and end = time per solve before and after the plan

const noParity = () => state.parity === 'even';
// What the plan was made for: the known algorithms and the parity filter
const basis = () => CASES.filter(isKnown).map(c => c.id).join() + (noParity() ? '|even' : '');

const makePlan = () => {
  const steps = learningPlan(CASES.filter(isKnown).map(c => c.index), CASES.map(c => noParity() && c.parity ? 0 : c.weight));
  const now = steps.next().value, picks = [...steps], ratings = [now, ...picks.map(x => x.rating)];
  return {
    basis: basis(), now, core: coreSize(now, picks),
    // times can be compared only once every case can be solved
    start: ratings.find(r => !r.lost)?.time, end: ratings.at(-1).time,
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

const pickHtml = x =>
  `<div>${pictures(x.c.top, x.c.bottom).replace('>', ` data-n="${x.place}">`)}`
  + `<label><input type="checkbox" id="o-${x.c.id}" data-c="${x.c.id}" aria-label="${tr('know')}"></label>`
  + `${algHtml(x.c)}<small><b>${gain(x)}</b>${tr('often', { n: Math.round((noParity() ? 288 : 576) / x.c.weight) })} ${lookName(x.c)}</small></div>`;

const listHtml = picks => `<div class="six">${picks.filter(x => fitsParity(x.c))
  .sort((a, b) => sortSign() * (a.c.moves - b.c.moves)).map(pickHtml).join('')}</div>`;

const draw = () => {
  const { now, picks, core, start, end } = plan;
  const saved = core && start - picks[core - 1].rating.time;
  $('learn').innerHTML = !picks.length ? `<p>${tr('done')}</p>`
    : `<p>${tr('road')}</p>${now.lost ? `<p><b>${tr('now')}: ${tr('lost', { n: now.lost })}</b></p>` : ''}`
      + (saved > 0 ? `<p><b>${tr('core', { n: core, p: percent(saved / (start - end)), t: percent(saved / start) })}</b></p>` : '')
      + (noParity() ? '' : `<p>${tr('csp')}</p>`)
      + `<button id="redo" hidden>${tr('redo')}</button>${listHtml(picks.slice(0, core))}`
      + (core < picks.length ? `<details><summary>${tr('rest', { n: picks.length - core })}</summary>${listHtml(picks.slice(core))}</details>` : '');
  paintPlanTicks();
};

export const showPlan = () => {
  if (plan?.basis !== basis()) plan = makePlan();
  draw();
};

// Ticks do not reorder the plan by themselves, a button offers to
export const paintPlanTicks = () => {
  for (const box of $('learn').querySelectorAll('input')) box.checked = !!state.known[box.dataset.c];
  if ($('redo')) $('redo').hidden = !plan || plan.basis === basis();
};
