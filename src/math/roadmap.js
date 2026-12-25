import { swapCount, viewCount } from './layers.js';
import { CASES, COUNT, WEIGHTS } from './cases.js';
import { TURNS, caseAfter } from './combos.js';

// All times are counted in moves. Estimates, not measurements:
// a break between two algorithms (stop, look again, turn the layers) costs as much as PAUSE moves
const PAUSE = 4;
// How long it takes to recognise a layer. It is read by its blocks, edges that already stand between their corners:
// one swap leaves two, three edges leave one. H and Z leave none but are told at a glance, O and W by exclusion.
// Sources are in the README.
const lookAt = p => [0, 1, viewCount(p) === 4 ? 2 : 1, 4][swapCount(p)];
export const LOOKS = CASES.map(c => lookAt(c.top) + lookAt(c.bottom));

// before[alg][next] = cases that algorithm alg turns into case next
let before = null;
const buildBefore = () => {
  const out = CASES.map(() => CASES.map(() => []));
  for (let i = 0; i < COUNT; i++) for (let alg = 0; alg < COUNT; alg++) {
    const next = new Set();
    for (let turn = 0; turn < TURNS; turn++) next.add(caseAfter(i, turn, alg));
    next.delete(-1);
    for (const n of next) out[alg][n].push(i);
  }
  return out;
};

// times[i] = the quickest way to solve case i with the algorithms in set, Infinity if there is none.
// Returns new times for the set with x added; x must not be in it yet.
const withAlg = (times, set, x) => {
  const out = times.slice(), queue = [];
  const improve = (i, time) => { if (time < out[i]) { out[i] = time; queue.push(i); } };
  improve(x, LOOKS[x] + CASES[x].moves);
  for (let next = 0; next < COUNT; next++) if (out[next] < Infinity)
    for (const i of before[x][next]) improve(i, CASES[x].moves + PAUSE + out[next]);
  // a quicker case makes the cases that lead to it quicker as well
  for (const next of queue) for (const alg of [...set, x])
    for (const i of before[alg][next]) improve(i, CASES[alg].moves + PAUSE + out[next]);
  return out;
};

// Weighted by how often a case comes up. lost = unreachable cases, time = the sum over the others
const rate = (times, weights) => {
  const s = { lost: 0, lostWeight: 0, time: 0 };
  weights.forEach((weight, i) => {
    if (!weight) return;
    if (times[i] < Infinity) s.time += weight * times[i]; else { s.lost++; s.lostWeight += weight; }
  });
  return s;
};
export const isBetter = (a, b) => !b || (a.lostWeight - b.lostWeight || a.time - b.time) < 0;

// The rating of a set of algorithms
export const rateSet = (set, weights = WEIGHTS) => {
  before ??= buildBefore();
  return rate(set.reduce((times, x, n) => withAlg(times, set.slice(0, n), x), Array(COUNT).fill(Infinity)), weights);
};

// The order: short algorithms first, parity last. Five short ones come before all: they solve every case without parity,
// two algorithms at most, and no smaller set does. The filters of the page do not change it.
const BASE = ['c1-1', 'c2-2', 'c3-3', 'c4-4', 'c1-9']; // Adj/Adj, Opp/Opp, cw U/cw U, ccw U/ccw U, W/Adj
export const STAGES = ['base', 'even', 'parity'];
export const stageOf = c => BASE.includes(c.id) ? 0 : c.parity ? 2 : 1;
const NO_PARITY = CASES.map(c => c.parity ? 0 : c.weight);

// What to learn next: { alg, stage, before, rating } for every unknown case. Of equally long algorithms the one that
// saves the most goes first. The ratings before and after leave parity out until its stage.
export const learningPlan = function* (known) {
  before ??= buildBefore();
  const set = [], open = new Set(CASES.map(c => c.index));
  let times = Array(COUNT).fill(Infinity);
  const learn = (x, result) => { times = result; set.push(x); open.delete(x); };
  for (const x of known) learn(x, withAlg(times, set, x));

  while (open.size) {
    const cases = [...open].map(x => CASES[x]), stage = Math.min(...cases.map(stageOf)), staged = cases.filter(c => stageOf(c) === stage);
    const moves = Math.min(...staged.map(c => c.moves)), weights = stage === 2 ? WEIGHTS : NO_PARITY, old = rate(times, weights);
    let best = null;
    for (const { index } of staged.filter(c => c.moves === moves)) {
      const result = withAlg(times, set, index), rating = rate(result, weights);
      if (isBetter(rating, best?.rating)) best = { alg: index, rating, result };
    }
    learn(best.alg, best.result);
    yield { alg: best.alg, stage, before: old, rating: best.rating };
  }
};
