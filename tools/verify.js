// Turns the source sheet into checked cases. Throws if an algorithm does not solve its case.
const { layer, turn, run, offset } = require('./simulator.js');

// Errors in the sheet. SWAPPED: the algorithm stands in another cell, [that cell, turns before it].
const SWAPPED = {
  '2,7': ['2,8', ''], '2,8': ['2,7', ''], '3,0': ['4,0', 'D2'], '4,0': ['3,0', 'D2'],
  '3,7': ['4,7', 'D'], '4,7': ['3,7', ''], '7,8': ['8,7', ''], '8,7': ['7,8', ''],
};
// The turns before the algorithm are wrong
const FIRST_TURNS = {
  '2,1': '', '3,2': 'U D2', '3,4': "U' D'", '3,6': 'D', '3,8': 'D', '4,3': 'U D', '4,6': "D'",
  '7,1': "U'", '8,1': "U'", '9,3': 'U D2', '9,5': 'D',
};

const key = c => c.row + ',' + c.col;
// "U D2" -> quarter turns of one layer
const quarters = (turns, side) => {
  const t = turns.split(' ').find(x => x[0] === side);
  return !t ? 0 : t.endsWith('2') ? 2 : t.endsWith("'") ? 3 : 1;
};
// Turns the picture of a layer; home = the colors in solved order
const turnColors = (colors, home, k) => {
  const out = [];
  [...colors].forEach((x, i) => out[(i + k) % 4] = home[(home.indexOf(x) + k) % 4]);
  return out.join('');
};
const puzzleOf = (top, bottom) => [layer('U', [top[2], top[1], top[0], top[3]]), layer('D', [...bottom])];
// a layer turn as -5..6
const shortTurn = x => { x = ((x % 12) + 12) % 12; return x > 6 ? x - 12 : x; };

module.exports = sheet => {
  const cells = Object.fromEntries(sheet.map(c => [key(c), c])), seen = new Set();
  let corrected = 0;
  const cases = sheet.map(cell => {
    const at = key(cell), swap = SWAPPED[at], fail = why => { throw new Error(`case ${at}: ${why}`); };
    const text = (swap ? cells[swap[0]] : cell).txt.replace(/- (\d)/g, '-$1');
    const first = FIRST_TURNS[at] ?? swap?.[1] ?? text.match(/\(([^)]*)\)/)?.[1] ?? '';
    if (swap || at in FIRST_TURNS) corrected++;
    const moves = text.replace(/\([^)]*\)/, '').match(/\/|-?\d+,-?\d+/g).join(' ');

    // as printed: turns before the algorithm, then the algorithm
    const top = turnColors(cell.T, 'BOGR', quarters(first, 'U')), bottom = turnColors(cell.B, 'GOBR', quarters(first, 'D'));
    const check = (puzzle, alg, step) => {
      const end = run(puzzle, alg), off = [offset(end.top, 'U'), offset(end.bottom, 'D')];
      if (end.blocked || off.some(x => x < 0 || x % step)) fail('not solved by ' + alg);
      return off;
    };
    check(turn(puzzleOf(cell.T, cell.B), 3 * quarters(first, 'U'), 3 * quarters(first, 'D')), moves, 3);
    // the same case with its picture already turned
    check(puzzleOf(top, bottom), moves, 3);
    // an asterisk marks an odd number of slashes
    if ((moves.split('/').length % 2 === 0) !== text.includes('*')) fail('wrong asterisk');

    // the turn after the last slash is dropped; finish = what would realign the layers
    const alg = moves.slice(0, moves.lastIndexOf('/') + 1), [t, b] = check(puzzleOf(top, bottom), alg, 1);
    const finish = [shortTurn(t), shortTurn(-b)];
    check(puzzleOf(top, bottom), `${alg} ${finish}`, 12);

    seen.add(cell.T + cell.B);
    return [cell.row, cell.col, top, bottom, alg, finish];
  });
  if (seen.size !== 99) throw new Error('99 different cases expected, got ' + seen.size);
  return { cases, corrected };
};
