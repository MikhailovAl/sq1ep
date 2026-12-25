// Everything the browser remembers
export const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
export const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: works until the tab is closed */ }
};

const TABS = ['all', 'left', 'known', 'combo', 'learn', 'train'];
const savedTab = load('ep-filter', 'all');

export const state = {
  known: load('ep-known', {}), // case id -> true
  unsent: load('ep-pend', {}), // ticks that are not in the online storage yet: case id -> true or false
  tab: savedTab === 'opt' ? 'learn' : TABS.includes(savedTab) ? savedTab : 'all',
  sort: load('ep-order', 'std'), // std, long, short
  parity: load('ep-parity', ''), // '', odd, even
  practiceSet: load('ep-set', 'known'), // known, left
};

export const isKnown = c => !!state.known[c.id];
export const fitsParity = c => !state.parity || (state.parity === 'odd') === c.parity;
// For sorting by length: 1 shortest first, -1 longest first, 0 no sorting
export const sortSign = () => ({ short: 1, long: -1 })[state.sort] ?? 0;

export const setTab = tab => { state.tab = tab; save('ep-filter', tab); };
export const setSort = sort => { state.sort = sort; save('ep-order', sort); };
export const setParity = parity => { state.parity = parity; save('ep-parity', parity); };
export const setPracticeSet = set => { state.practiceSet = set; save('ep-set', set); };

export const saveTicks = () => { save('ep-known', state.known); save('ep-pend', state.unsent); };
export const setKnown = (id, on) => {
  if (on) state.known[id] = true; else delete state.known[id];
  state.unsent[id] = on;
  saveTicks();
  // asks the browser not to clear the ticks when it runs out of space
  navigator.storage?.persist?.().catch(() => {});
};
export const forgetAll = () => {
  for (const id in state.known) state.unsent[id] = false;
  state.known = {};
  saveTicks();
};
