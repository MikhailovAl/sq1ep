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
const lookOf = c => lookAt(c.top) + lookAt(c.bottom);
export const LOOKS = CASES.map(lookOf);
// 0 easy to recognise, 1 takes a closer look, 2 hard
export const lookLevel = c => lookOf(c) < 3 ? 0 : lookOf(c) < 5 ? 1 : 2;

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

// The programme: levels of lessons, a lesson is a family of one to four cases learned together.
// The first four levels are set by hand. Four short algorithms solve every case without parity. Adj/solved and
// solved/Adj are the first parity for everyone: long, but the easiest to see, and with them every case can be solved.
// Then come the easy ones. The family of Adj/U goes before the rest of parity: nothing else saves as much.
const FIRST = [
  ['1-1', '2-2', '3-3 4-4'],
  ['0-1 1-0'],
  ['6-6', '1-2 2-1', '5-5', '2-7 2-8 7-2 8-2', '0-5 5-0', '0-6 6-0'],
  ['3-1 1-3 4-1 1-4'],
].map(level => level.map(lesson => lesson.split(' ').map(id => CASES.find(c => c.id === 'c' + id))));
export const LEVELS = ['base', 'onepar', 'easy', 'four', 'plain', 'plainpar', 'withw', 'restpar'];

// Slashes count twice: they are moves as well, and every slash is one more thing to remember. Of equals, fewer slashes.
// Measured on the shortest algorithm, so that picking another one does not change the order.
export const effort = ({ algs: [{ moves, slashes }] }) => 100 * (moves + slashes) + slashes;

// Rows and columns of the map: 3 cw U, 4 ccw U, 7 cw O, 8 ccw O, 9 W
const MIRROR = [0, 1, 2, 4, 3, 5, 6, 8, 7, 9];
// The same for a case, its mirror image, and both with the layers swapped
const familyOf = ({ row, col }) => {
  const pairs = [[row, col], [col, row], [MIRROR[row], MIRROR[col]], [MIRROR[col], MIRROR[row]]];
  return pairs.map(x => x.join()).sort()[0];
};
// W and pairs of O are told only by exclusion, so they wait
const isHard = ({ row, col, parity }) => {
  const count = test => [row, col].filter(test).length, o = count(x => x === 7 || x === 8);
  return count(x => x === 9) > 0 || o > (parity ? 0 : 1);
};
const restOf = level => {
  const families = {}, first = FIRST.flat(2);
  for (const c of CASES.filter(x => !first.includes(x) && 4 + 2 * isHard(x) + x.parity === level).sort((a, b) => effort(a) - effort(b)))
    (families[familyOf(c)] ??= []).push(c);
  return Object.values(families);
};
export const LESSONS = LEVELS.map((_, level) => FIRST[level] ?? restOf(level));
const NO_PARITY = CASES.map(c => c.parity ? 0 : c.weight);

// The lessons left for someone who knows these cases: { level, algs, before, rating }. Known cases are skipped.
// csp: parity is fixed before EP, so it is left out. The ratings leave parity out as well until the second level.
export const learningPlan = function* (known, csp = false) {
  before ??= buildBefore();
  const set = [];
  let times = Array(COUNT).fill(Infinity);
  const learn = x => { times = withAlg(times, set, x); set.push(x); };
  known.forEach(learn);
  const knowsParity = known.some(x => CASES[x].parity);

  for (const [level, lessons] of LESSONS.entries()) {
    const weights = csp || level === 0 && !knowsParity ? NO_PARITY : WEIGHTS;
    for (const lesson of lessons) {
      const algs = lesson.filter(c => !set.includes(c.index) && !(csp && c.parity)).map(c => c.index);
      if (!algs.length) continue;
      const old = rate(times, weights);
      algs.forEach(learn);
      yield { level, algs, before: old, rating: rate(times, weights) };
    }
  }
};
