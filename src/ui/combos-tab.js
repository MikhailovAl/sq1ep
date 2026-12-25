// My combos: cases to solve with two or more known algorithms
import { turnLayer } from '../math/layers.js';
import { CASES } from '../math/cases.js';
import { solveWith, splitTurn } from '../math/combos.js';
import { $ } from './dom.js';
import { fitsParity, isKnown, sortSign } from './store.js';
import { tr } from './text.js';
import { algMoves, caseName, pictures, titleHtml } from './pictures.js';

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

const SOLVED = [0, 1, 2, 3];
// A case and the arrow to the next one, with the algorithm inside. Both open a card, like the cells of the map.
const stepHtml = ({ from, turn: [top, bottom], alg }, i, steps) =>
  `<li><a href="#${from.id}" data-c="${from.id}" aria-label="${caseName(from)}">${pictures(turnLayer(from.top, top), turnLayer(from.bottom, bottom))}${titleHtml(from)}</a>`
  + `<a class="arrow" href="#${alg.id}" data-c="${alg.id}"><span class="vh">${caseName(alg)}:</span> ${algMoves(alg, i < steps.length - 1)}</a></li>`;
const comboHtml = ({ steps }) =>
  `<ol class="co">${steps.map(stepHtml).join('')}<li>${pictures(SOLVED, SOLVED)}</li></ol>`;

export const drawCombos = combos => {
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
};
