import { layerFromColors, swapCount, viewCount } from './layers.js';

// Filled in by the build: [row, column, algorithms], every algorithm is
// [top colors, bottom colors, moves, layer turns that would finish it, lists it is in], the shortest one first
const ROWS = /*CASES*/[];
// Names of the lists the algorithms come from
export const LISTS = /*LISTS*/[];

const variant = ([topColors, bottomColors, alg, finish, lists]) => {
  const parts = alg.split(' '), slashes = parts.filter(x => x === '/').length;
  const layerMoves = parts.filter(x => x !== '/').flatMap(x => x.split(',')).filter(x => +x).length;
  return {
    top: layerFromColors(topColors, 0), bottom: layerFromColors(bottomColors, 1), alg, finish, lists, slashes,
    moves: slashes + layerMoves, // (3,0) is one move, (3,3) is two
  };
};

// A case has its chosen algorithm's fields (top, bottom, alg, finish, lists, slashes, moves); algs = all of them
export const CASES = ROWS.map(([row, col, list], index) => {
  const algs = list.map(variant), [{ top, bottom }] = algs;
  return {
    index, id: `c${row}-${col}`, row, col, algs, ...algs[0],
    parity: (swapCount(top) + swapCount(bottom)) % 2 === 1,
    weight: viewCount(top) * viewCount(bottom), // how often the case comes up, out of 576
  };
});

// Grows with every change of an algorithm, for tables that depend on them
let choices = 0;
export const choiceCount = () => choices;
// alg: moves of one of the case's algorithms; anything else gives the shortest
export const chooseAlg = (c, alg) => {
  Object.assign(c, c.algs.find(x => x.alg === alg) ?? c.algs[0]);
  choices++;
};

export const WEIGHTS = CASES.map(c => c.weight);
export const COUNT = CASES.length;
