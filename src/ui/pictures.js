import { cyclesOf, swapCount, viewCount } from '../math/layers.js';
import { lookLevel } from '../math/roadmap.js';
import { tr } from './text.js';
import { state, statusOf } from './store.js';

// Middle of every edge in a 100 x 100 picture: top, right, bottom, left
const EDGES = [[50, 17], [83, 50], [50, 83], [17, 50]];
// Names of the 10 pictures of a layer, in the order of the map
const LAYER_NAMES = ['', 'Adj', 'Opp', 'cw U', 'ccw U', 'Z', 'H', 'cw O', 'ccw O', 'W'];

const CUTS = (() => {
  const t = 48 * Math.tan(Math.PI / 12);
  return [[-t, 48], [t, 48], [48, t], [48, -t]].map(([x, y]) => `<path d="M${50 - x} ${50 - y}L${50 + x} ${50 + y}"/>`).join('');
})();

const arrow = (side, from, to, both) => {
  const [x, y] = EDGES[from], [u, v] = EDGES[to], gap = 5 / Math.hypot(u - x, v - y);
  const dx = (u - x) * gap, dy = (v - y) * gap;
  return `<line x1="${x + dx}" y1="${y + dy}" x2="${u - dx}" y2="${v - dy}" marker-end="url(#ar${side})"${both ? ` marker-start="url(#ar${side})"` : ''}/>`;
};
const arrows = (side, cycle) => cycle.length === 2 ? arrow(side, ...cycle, true)
  : cycle.map((from, i) => arrow(side, from, cycle[(i + 1) % cycle.length])).join('');

// side: 0 top layer, 1 bottom layer
export const layerPicture = (p, side) =>
  `<svg class="lay${side}" viewBox="0 0 100 100" role="img" aria-label="${tr(side ? 'bottom' : 'top')}">`
  + `<use href="#lay${side}"/>${cyclesOf(p).map(cycle => arrows(side, cycle)).join('')}</svg>`;
export const picturePair = (top, bottom) => `${layerPicture(top, 0)}${layerPicture(bottom, 1)}`;
export const pictures = (top, bottom) => `<div class="pics">${picturePair(top, bottom)}</div>`;

// Shared parts of all pictures: the empty layers and the arrow head
// The colors are the variables --face, --cut and --arrow followed by 0 or 1, see style.css
const paper = side => `<g id="lay${side}" style="stroke:var(--cut${side})"><rect x="2" y="2" width="96" height="96" style="fill:var(--face${side})" stroke-width="4"/><g stroke-width="2">${CUTS}</g></g>`;
const arrowHead = side => `<marker id="ar${side}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--arrow${side})"/></marker>`;
export const defsHtml = () =>
  `<svg class="defs" aria-hidden="true"><defs>${[0, 1].map(side => paper(side) + arrowHead(side)).join('')}</defs></svg>`;

// '/ 3,0 /' -> '/ (3,0) /' that breaks only between moves
const SHORT = { '1,1': 'M', '-1,-1': 'M\'', '3,0': 'U', '-3,0': 'U\'', '0,3': 'D', '0,-3': 'D\'' };
const moveText = x => state.notation === 'short' && SHORT[x] || `(${x.replace(/-/g, '−')})`;
export const movesHtml = moves => moves.split(' ').map(x => x === '/' ? x : `<span>${moveText(x)}</span>`).join(' ');
// The label [chance|slashes|moves|P|M]: chance = 1/36 when one solve of 36 has the case, P = parity, M = odd number of slashes, so the middle layer changes shape
export const caseLabel = c =>
  `[${['1/' + 576 / (viewCount(c.top) * viewCount(c.bottom)), c.slashes, c.moves, ...((swapCount(c.top) + swapCount(c.bottom)) % 2 ? ['P'] : []), ...(c.slashes % 2 ? ['M'] : [])].join('|')}]`;
export const algHtml = c => `<div class="al">${movesHtml(state.finish === 'show' && c.finish.some(Boolean) ? `${c.alg} ${c.finish}` : c.alg)}</div><small class="lb" data-look="${lookLevel(c)}">${caseLabel(c)}</small>`;

// The case in words: 'Top layer: Adj, Bottom layer: cw U'
const layerName = type => LAYER_NAMES[type] || tr('solvedl');
export const caseName = c => `${tr('top')}: ${layerName(c.col)}, ${tr('bottom')}: ${layerName(c.row)}`;

// The short title of a card: 'Adj / cw U', top layer first. Screen readers get caseName instead. The settings can hide it.
export const titleHtml = c => `<div class="nm" aria-hidden="true">${layerName(c.col)} / ${layerName(c.row)}</div>`;

// A checkbox with three states: empty, half (being learned), ticked
export const paintBox = (box, c) => {
  const status = statusOf(c);
  box.checked = status === 'known';
  box.indeterminate = status === 'doing';
};
