import { applyToLayer, quartersBetween, turnLayer } from './layers.js';
import { CASES } from './cases.js';
import { TURNS, caseAfter, splitTurn } from './combos.js';

const CHOICES = 8; // a setup is drawn from this many shortest ones

// a layer turn as -5..6
const shortTurn = x => { x = ((x % 12) + 12) % 12; return x > 6 ? x - 12 : x; };

// Merges neighbouring layer turns and drops slashes that cancel out
const tidy = steps => {
  const out = [];
  let top = 0, bottom = 0;
  const flush = () => {
    top = shortTurn(top); bottom = shortTurn(bottom);
    if (top || bottom) out.push(`${top},${bottom}`);
    top = bottom = 0;
  };
  for (const step of steps) {
    if (step !== '/') { top += step[0]; bottom += step[1]; continue; }
    flush();
    if (out.at(-1) !== '/') { out.push('/'); continue; }
    out.pop();
    if (out.length && out.at(-1) !== '/') [top, bottom] = out.pop().split(',').map(Number);
  }
  flush();
  return out.join(' ');
};

// Moves that turn a solved puzzle into the case. They undo a solution made of two other algorithms,
// so they do not give the case away.
export const practiceSetup = (index, random = Math.random) => {
  const ways = [];
  for (let turn = 0; turn < TURNS; turn++) for (const first of CASES) {
    const next = caseAfter(index, turn, first.index);
    if (next >= 0 && next !== index && first.index !== index)
      ways.push({ moves: first.moves + CASES[next].moves, turn, first, second: CASES[next] });
  }
  ways.sort((a, b) => a.moves - b.moves);
  const { turn, first, second } = ways[Math.floor(random() * Math.min(CHOICES, ways.length))];

  const start = CASES[index], before = splitTurn(turn);
  const between = ['top', 'bottom'].map((side, i) =>
    quartersBetween(applyToLayer(turnLayer(start[side], before[i]), first[side]), second[side]));
  const stepsOf = c => [...c.alg.split(' ').map(x => x === '/' ? x : x.split(',').map(Number)), c.finish];

  const solution = [
    before.map(q => 3 * q), ...stepsOf(first),
    between.map(q => 3 * q), ...stepsOf(second),
    before.map((q, i) => -3 * (q + between[i])),
  ];
  const undo = solution.reverse().map(x => x === '/' ? x : x.map(v => -v));
  const lastTurn = [3 * Math.floor(random() * 4), 3 * Math.floor(random() * 4)];
  return tidy([...undo, lastTurn]);
};
