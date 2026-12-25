import { applyToLayer, canonical, turnLayer } from './layers.js';
import { CASES, COUNT, choiceCount } from './cases.js';

const BY_LAYERS = {};
for (const c of CASES) BY_LAYERS[canonical(c.top) + canonical(c.bottom)] = c.index;

// Before an algorithm the layers can be turned in 16 ways: 4 for the top times 4 for the bottom
export const TURNS = 16;
export const splitTurn = turn => [turn % 4, turn >> 2];

let table = null, tableFor = -1; // built again when another algorithm is chosen
const buildTable = () => {
  const names = {}, nameOf = p => names[p.join('')] ??= canonical(p);
  const out = new Int8Array(COUNT * TURNS * COUNT);
  for (const c of CASES) for (let turn = 0; turn < TURNS; turn++) {
    const [t, b] = splitTurn(turn), top = turnLayer(c.top, t), bottom = turnLayer(c.bottom, b);
    for (const a of CASES)
      out[(c.index * TURNS + turn) * COUNT + a.index] =
        BY_LAYERS[nameOf(applyToLayer(top, a.top)) + nameOf(applyToLayer(bottom, a.bottom))] ?? -1;
  }
  return out;
};

// The case left after turning the layers and doing an algorithm, -1 when solved
export const caseAfter = (index, turn, alg) => {
  if (tableFor !== choiceCount()) { table = buildTable(); tableFor = choiceCount(); }
  return table[(index * TURNS + turn) * COUNT + alg];
};

// The best way to solve every case with the known algorithms: fewest algorithms first, then fewest moves.
// Result per case: { algs, moves, turn, alg, next }, next = the case left; nothing for unreachable cases.
export const solveWith = known => {
  const best = [];
  for (const k of known) best[k] = { algs: 1, moves: CASES[k].moves, turn: 0, alg: k, next: -1 };
  for (let algs = 2; ; algs++) {
    const found = []; // added after the pass, so that a pass only builds on shorter solutions
    for (let i = 0; i < COUNT; i++) {
      if (best[i]) continue;
      let pick = null;
      for (let turn = 0; turn < TURNS; turn++) for (const alg of known) {
        const next = caseAfter(i, turn, alg), rest = next >= 0 && best[next];
        if (!rest) continue;
        const moves = CASES[alg].moves + rest.moves;
        if (!pick || moves < pick.moves) pick = { algs, moves, turn, alg, next };
      }
      if (pick) found.push([i, pick]);
    }
    if (!found.length) return best;
    for (const [i, pick] of found) best[i] = pick;
  }
};
