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

// The start picture an algorithm solves: [top colors, bottom colors], null when it does not solve an edge permutation
const FACES = ['G', 'O', 'B', 'R'];
const startOf = alg => {
  const end = run([layer('U'), layer('D')], alg);
  if (end.blocked) return null;
  const layers = ['U', 'D'].map(side => {
    const slots = end[side === 'U' ? 'top' : 'bottom'], home = layer(side), corner = x => x[1] === 'c';
    for (let n = 0; n < 12; n++) {
      const turned = turn([slots, slots], n, 0)[0];
      if (!home.every((x, i) => !corner(x) || turned[i] === x)) continue;
      // the edge that ends in slot k has to be the one that belongs there
      const start = [];
      for (let k = 0; k < 4; k++) {
        const edge = turned[3 * k];
        if (edge[0] !== side || corner(edge)) return null;
        start[FACES.indexOf(edge[2])] = FACES[k];
      }
      return start;
    }
    return null;
  });
  if (layers.includes(null)) return null;
  const [t, b] = layers;
  return [[t[2], t[1], t[0], t[3]].join(''), b.join('')];
};
// Whole quarters before an algorithm only turn the picture: '-2,0 / ...' is '1,0 / ...' on a turned layer
const short = alg => {
  const parts = alg.slice(0, alg.lastIndexOf('/') + 1).split(' ').map(x => x === '/' ? x : x.split(',').map(y => shortTurn(+y)).join());
  if (parts[0] === '/') return parts.join(' ');
  const first = parts.shift().split(',').map(x => { const r = ((+x % 3) + 3) % 3; return r === 2 ? -1 : r; });
  return (first.some(Boolean) ? first + ' ' : '') + parts.join(' ');
};
const lengthOf = alg => {
  const slashes = alg.split('/').length - 1;
  return [slashes + (alg.match(/-?\d+/g) || []).filter(x => +x).length, slashes];
};

// sheet: the 99 cases with one algorithm each. more: other published lists, [{ name, algs }]
module.exports = (sheet, more = []) => {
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
    return { row: cell.row, col: cell.col, top, bottom, alg };
  });
  if (seen.size !== 99) throw new Error('99 different cases expected, got ' + seen.size);

  // every algorithm of every list goes to the case it really solves, whatever case it is listed under
  const found = new Map(), rejected = [];
  for (const c of cases) {
    c.algs = new Map(); // algorithm -> { top, bottom, from }
    for (let u = 0; u < 4; u++) for (let d = 0; d < 4; d++)
      found.set(turnColors(c.top, 'BOGR', u) + turnColors(c.bottom, 'GOBR', d), c);
  }
  const add = (alg, from) => {
    alg = short(alg);
    const start = startOf(alg), c = start && found.get(start.join(''));
    if (!c) return false;
    const end = run(puzzleOf(...start), alg);
    if (end.blocked || offset(end.top, 'U') < 0 || offset(end.bottom, 'D') < 0) throw new Error('wrong start for ' + alg);
    const entry = c.algs.get(alg) || { top: start[0], bottom: start[1], from: [] };
    if (!entry.from.includes(from)) entry.from.push(from);
    entry.finish = [shortTurn(offset(end.top, 'U')), shortTurn(-offset(end.bottom, 'D'))];
    const whole = run(puzzleOf(...start), `${alg} ${entry.finish}`);
    if (offset(whole.top, 'U') || offset(whole.bottom, 'D')) throw new Error('wrong last turns for ' + alg);
    c.algs.set(alg, entry);
    return c;
  };
  for (const c of cases) if (add(c.alg, 0) !== c) throw new Error(`case ${key(c)} lost its algorithm`);
  more.forEach(({ name, algs }, i) => { for (const alg of algs) if (!add(alg, i + 1)) rejected.push(`${name}: ${alg}`); });

  // shortest first; of equally short ones the algorithm that more lists agree on
  const rows = cases.map(c => [c.row, c.col, [...c.algs].map(([alg, x]) => [x.top, x.bottom, alg, x.finish, x.from])
    .sort((a, b) => {
      const [m, s] = lengthOf(a[2]), [n, t] = lengthOf(b[2]);
      return m - n || s - t || b[4].length - a[4].length;
    })]);
  return { cases: rows, corrected, rejected };
};
