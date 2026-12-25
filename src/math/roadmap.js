import { CASES, COUNT, WEIGHTS } from './cases.js';
import { TURNS, caseAfter, solveWith } from './combos.js';


// pairs[a][b] = cases solved by algorithm a followed by algorithm b
let pairs = null;
const buildPairs = () => {
  const out = CASES.map(() => CASES.map(() => []));
  for (let i = 0; i < COUNT; i++) for (let alg = 0; alg < COUNT; alg++) {
    const left = new Set();
    for (let turn = 0; turn < TURNS; turn++) left.add(caseAfter(i, turn, alg));
    left.delete(-1);
    for (const next of left) out[alg][next].push(i);
  }
  return out;
};

// How good a set of solutions is. Weighted by how often a case comes up:
// lostWeight (unreachable cases), algs, moves. Plain counts: lost, far (three or more algorithms).
export const rate = (solutions, weights) => {
  const s = { lost: 0, lostWeight: 0, far: 0, algs: 0, moves: 0 };
  let reached = 0;
  weights.forEach((weight, i) => {
    if (!weight) return;
    const way = solutions[i];
    if (!way) { s.lost++; s.lostWeight += weight; return; }
    reached += weight;
    s.algs += weight * way.algs;
    s.moves += weight * way.moves;
    if (way.algs > 2) s.far++;
  });
  s.average = s.moves / Math.max(1, reached);
  return s;
};

export const isBetter = (a, b) => !b || (a.lostWeight - b.lostWeight || a.algs - b.algs || a.moves - b.moves) < 0;

// What to learn next. Yields the current rating, then { alg, rating } of the best next algorithm again and again.
// Cases with weight 0 are neither counted nor suggested.
export const learningPlan = function* (known, weights = WEIGHTS) {
  pairs ??= buildPairs();
  const total = weights.reduce((a, b) => a + b, 0);
  const goal = weights.filter(Boolean).length + known.filter(k => !weights[k]).length;
  const set = [], learned = new Uint8Array(COUNT);
  const viaTwo = new Float64Array(COUNT).fill(Infinity); // fewest moves with exactly two known algorithms

  // Calls visit(case, moves) for every two-algorithm solution that algorithm x adds to the set
  const newPairs = (x, visit) => {
    for (const k of [...set, x]) {
      const moves = CASES[x].moves + CASES[k].moves;
      for (const i of pairs[x][k]) visit(i, moves);
      if (k !== x) for (const i of pairs[k][x]) visit(i, moves);
    }
  };
  const learn = x => {
    newPairs(x, (i, moves) => { if (moves < viaTwo[i]) viaTwo[i] = moves; });
    set.push(x);
    learned[x] = 1;
  };

  known.forEach(learn);
  yield rate(solveWith(set), weights);

  while (set.length < goal) {
    let open = 0, algs = 0, moves = 0; // open = weight of the cases that two algorithms do not solve
    for (let i = 0; i < COUNT; i++) {
      if (learned[i]) { algs += weights[i]; moves += weights[i] * CASES[i].moves; }
      else if (viaTwo[i] < Infinity) { algs += 2 * weights[i]; moves += weights[i] * viaTwo[i]; }
      else open += weights[i];
    }

    // The rating with x added. When two algorithms are enough for everything, only the changes are summed up.
    const rateWith = x => {
      const gains = new Map();
      newPairs(x, (i, m) => {
        if (i !== x && weights[i] && !learned[i] && m < (gains.get(i) ?? viaTwo[i])) gains.set(i, m);
      });
      const hadTwo = viaTwo[x] < Infinity;
      let left = open - (hadTwo ? 0 : weights[x]);
      for (const i of gains.keys()) if (viaTwo[i] === Infinity) left -= weights[i];
      if (left) return rate(solveWith([...set, x]), weights);

      const s = {
        lost: 0, lostWeight: 0, far: 0,
        algs: algs + weights[x] * (hadTwo ? -1 : 1),
        moves: moves + weights[x] * (CASES[x].moves - (hadTwo ? viaTwo[x] : 0)),
      };
      for (const [i, m] of gains) {
        if (viaTwo[i] === Infinity) { s.algs += 2 * weights[i]; s.moves += weights[i] * m; }
        else s.moves += weights[i] * (m - viaTwo[i]);
      }
      s.average = s.moves / total;
      return s;
    };

    let alg = null, rating = null;
    for (let x = 0; x < COUNT; x++) {
      if (learned[x] || !weights[x]) continue;
      const s = rateWith(x);
      if (isBetter(s, rating)) { rating = s; alg = x; }
    }
    learn(alg);
    yield { alg, rating };
  }
};
