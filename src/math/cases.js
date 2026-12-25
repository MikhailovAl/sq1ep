import { layerFromColors, swapCount, viewCount } from './layers.js';

// Filled in by the build: [row, column, top colors, bottom colors, algorithm, layer turns that would finish it]
const ROWS = /*CASES*/[];

export const CASES = ROWS.map(([row, col, topColors, bottomColors, alg, finish], index) => {
  const top = layerFromColors(topColors, 0), bottom = layerFromColors(bottomColors, 1);
  const parts = alg.split(' '), slashes = parts.filter(x => x === '/').length;
  const layerMoves = parts.filter(x => x !== '/').flatMap(x => x.split(',')).filter(x => +x).length;
  return {
    index, id: `c${row}-${col}`, row, col, top, bottom, alg, finish, slashes,
    moves: slashes + layerMoves, // (3,0) is one move, (3,3) is two
    parity: (swapCount(top) + swapCount(bottom)) % 2 === 1,
    weight: viewCount(top) * viewCount(bottom), // how often the case comes up, out of 576
  };
});

export const WEIGHTS = CASES.map(c => c.weight);
export const COUNT = CASES.length;
