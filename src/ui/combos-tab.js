// My combos: cases to solve with two or more known algorithms
import { turnLayer } from '../math/layers.js';
import { CASES } from '../math/cases.js';
import { solveWith, splitTurn } from '../math/combos.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign } from './store.js';
import { tr } from './text.js';
import { algHtml, caseName, paintBox, pictures, titleHtml } from './pictures.js';

// Unknown cases that known algorithms solve: [{ c, steps, moves }]
export const findCombos = () => {
  const solutions = solveWith(CASES.filter(isKnown).map(c => c.index));
  return CASES.filter(c => !isKnown(c) && fitsParity(c) && solutions[c.index]).map(c => {
    const steps = [];
    for (let at = c.index; at >= 0; at = solutions[at].next)
      steps.push({ from: CASES[at], turn: splitTurn(solutions[at].turn), alg: CASES[solutions[at].alg] });
    return { c, steps, moves: solutions[c.index].moves };
  });
};

// A case, turned as needed. Points at its card, like the cells of the map.
const caseHtml = (c, top, bottom, kind) =>
  `<a class="${kind}" href="#${c.id}" data-c="${c.id}" aria-label="${caseName(c)}">${pictures(top, bottom)}${titleHtml(c)}</a>`;
// Only pictures: from the case, by the arrows with known algorithms, to a case that is known itself
const stepHtml = ({ from, turn: [top, bottom], alg }, i, steps) => {
  const last = i === steps.length - 1;
  return `<li>${caseHtml(from, turnLayer(from.top, top), turnLayer(from.bottom, bottom), last ? 'goal' : '')}`
    + `${last ? '' : caseHtml(alg, alg.top, alg.bottom, 'arrow')}</li>`;
};
// The case's own algorithm, on demand and only where it is shorter
const briefHtml = ({ c, moves }, open) => c.moves >= moves ? '' : `<details class="brief" data-case="${c.id}"${open ? ' open' : ''}><summary>${tr('brief')}</summary>`
  + `<div><div>${algHtml(c)}</div><label><input type="checkbox" data-c="${c.id}" aria-label="${tr('know')}: ${caseName(c)}"></label></div></details>`;

export const drawCombos = combos => {
  // a tick draws the list anew: what was open and in focus stays so
  const opened = [...$('combo').querySelectorAll('.brief[open]')].map(x => x.dataset.case);
  const ticked = $('combo').contains(document.activeElement) && document.activeElement.matches('input') && document.activeElement.dataset.c;
  const comboHtml = x => `<div class="co"><ol>${x.steps.map(stepHtml).join('')}</ol>${briefHtml(x, opened.includes(x.c.id))}</div>`;
  const unreachable = CASES.filter(c => !isKnown(c) && fitsParity(c)).length - combos.length;
  const byLength = {};
  for (const x of combos) (byLength[x.steps.length] ??= []).push(x);
  const groups = Object.entries(byLength).map(([n, list]) =>
    `<h2>${tr('comboh', { n })}<span>${tr('cases', { n: list.length })}</span></h2>`
    + list.sort((a, b) => sortSign() * (a.moves - b.moves)).map(comboHtml).join('')).join('');
  const anyKnown = CASES.some(isKnown);
  const intro = !anyKnown ? 'comboempty' : !combos.length && !unreachable ? 'done' : 'combointro';
  $('combo').innerHTML = `<h2 class="vh">${tr('combo')}</h2><p>${tr(intro)}</p>${groups}`
    + (anyKnown && unreachable ? `<p>${tr('lost', { n: unreachable })}</p>` : '');
  for (const box of $('combo').querySelectorAll('input')) paintBox(box, CASES.find(c => c.id === box.dataset.c));
  if (ticked) $('combo').querySelector(`input[data-c="${ticked}"]`)?.focus({ preventScroll: true });
};
