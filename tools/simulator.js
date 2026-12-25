// A Square-1 as two lists of 12 slots. Slot 0 is just right of the cut at the front, then front, right, back, left.
const FACES = ['G', 'O', 'B', 'R'];

// An edge takes one slot, a corner two
const layer = (side, edges = FACES) => FACES.flatMap((face, i) => {
  const corner = side + 'c' + face + FACES[(i + 1) % 4];
  return [side + 'e' + edges[i], corner, corner];
});
const rotate = (slots, n) => slots.map((_, i) => slots[(((i + n) % 12) + 12) % 12]);
const turn = ([top, bottom], x, y) => [rotate(top, x), rotate(bottom, -y)];
const cutBlocked = slots => slots[5] === slots[6] || slots[11] === slots[0];

// moves: '/ 3,0 / 0,-3'. blocked = a slash was not possible
const run = (puzzle, moves) => {
  let [top, bottom] = puzzle, blocked = false;
  for (const move of moves.split(' ').filter(Boolean)) {
    if (move !== '/') { [top, bottom] = turn([top, bottom], ...move.split(',').map(Number)); continue; }
    if (cutBlocked(top) || cutBlocked(bottom)) blocked = true;
    // the right half turns by 180 degrees: slot i goes to 5 - i of the other layer
    [top, bottom] = [
      [...bottom.slice(0, 6).reverse(), ...top.slice(6)],
      [...top.slice(0, 6).reverse(), ...bottom.slice(6)],
    ];
  }
  return { top, bottom, blocked };
};

// How far a layer has to be rotated to be solved, -1 when it is not
const offset = (slots, side) => {
  const goal = layer(side).join();
  for (let n = 0; n < 12; n++) if (rotate(slots, n).join() === goal) return n;
  return -1;
};

module.exports = { layer, turn, run, offset };
