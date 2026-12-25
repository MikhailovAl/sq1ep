// The red button that clears all ticks. It asks in the page itself: confirm() is blocked in some embeds.
import { $ } from './dom.js';
import { forgetAll, state } from './store.js';
import { tr } from './text.js';

export const askReset = on => {
  $('ask').hidden = !on;
  $('reset').hidden = on;
  if (on) $('sure').textContent = tr('sure', { n: Object.keys({ ...state.known, ...state.doing }).length });
};

export const setupReset = onReset => {
  $('reset').addEventListener('click', () => { askReset(true); $('no').focus(); });
  $('no').addEventListener('click', () => { askReset(false); $('reset').focus(); });
  $('yes').addEventListener('click', () => { forgetAll(); askReset(false); onReset(); });
};
