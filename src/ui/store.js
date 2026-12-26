// Everything the browser remembers
export const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
export const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: works until the tab is closed */ }
};

export const LIST_TABS = ['all', 'left', 'doing', 'known']; // the filters work only here
const TABS = [...LIST_TABS, 'combo', 'learn', 'train'];
const savedTab = load('ep-filter', 'all');

export const state = {
  known: load('ep-known', {}), // case id -> true
  doing: load('ep-doing', {}), // cases being learned: case id -> true
  unsent: load('ep-pend', {}), // marks that are not in the online storage yet: case id -> 'known', 'doing' or ''
  tab: savedTab === 'opt' ? 'learn' : TABS.includes(savedTab) ? savedTab : 'all',
  sort: load('ep-order', 'std'), // std, long, short
  parity: load('ep-parity', ''), // '', odd, even
  practiceSet: load('ep-set', 'known'), // left, doing, known
  csp: load('ep-csp', false), // parity is fixed before EP, Optimal learning leaves it out
  // settings
  colors: load('ep-colors', 'wy'), // top and bottom layer: wy, yw, wk, kw (k = black)
  notation: load('ep-notation', 'std'), // std: (3,0), short: U
  finish: load('ep-finish', 'show'), // show or hide the turns after the last slash
  names: load('ep-names', 'show'), // show or hide the names of the cases
  label: load('ep-label', 'show'), // show or hide the label [1/144|13|26|P|M]
};
// Older versions stored true and false
for (const id in state.unsent) if (typeof state.unsent[id] !== 'string') state.unsent[id] = state.unsent[id] ? 'known' : '';

export const isKnown = c => !!state.known[c.id];
// 'left' = not started, 'doing' = being learned, 'known'
export const statusOf = c => state.known[c.id] ? 'known' : state.doing[c.id] ? 'doing' : 'left';
export const fitsParity = c => !state.parity || (state.parity === 'odd') === c.parity;
// For sorting by length: 1 shortest first, -1 longest first, 0 no sorting
export const sortSign = () => ({ short: 1, long: -1 })[state.sort] ?? 0;

export const setTab = tab => { state.tab = tab; save('ep-filter', tab); };
export const setSort = sort => { state.sort = sort; save('ep-order', sort); };
export const setParity = parity => { state.parity = parity; save('ep-parity', parity); };
export const setSetting = (name, value) => { state[name] = value; save('ep-' + name, value); };
export const setPracticeSet = set => { state.practiceSet = set; save('ep-set', set); };

export const saveTicks = () => { save('ep-known', state.known); save('ep-doing', state.doing); save('ep-pend', state.unsent); };
// Every click on the square is one step: not started, being learned, known, not started again
export const stepStatus = c => {
  const next = { left: 'doing', doing: 'known', known: '' }[statusOf(c)];
  for (const mark of ['known', 'doing']) if (next === mark) state[mark][c.id] = true; else delete state[mark][c.id];
  state.unsent[c.id] = next;
  saveTicks();
  // asks the browser not to clear the ticks when it runs out of space
  navigator.storage?.persist?.().catch(() => {});
};
export const forgetAll = () => {
  for (const id in { ...state.known, ...state.doing }) state.unsent[id] = '';
  state.known = {};
  state.doing = {};
  saveTicks();
};
