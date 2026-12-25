// The settings menu: colors of the layers, notation, turns after the last slash
import { $, onButton, press } from './dom.js';
import { setSetting, state } from './store.js';

const SETTINGS = ['colors', 'notation', 'finish']; // names in the state and ids of the button groups

const paintSettings = () => {
  document.documentElement.dataset.colors = state.colors;
  for (const name of SETTINGS) press($(name), b => b.dataset.v === state[name]);
};

// The cards in the HTML are written with the default settings
export const usesDefaultMoves = () => state.notation === 'std' && state.finish === 'show';

// onMoves is called when the algorithms have to be written anew
export const setupSettings = onMoves => {
  paintSettings();
  for (const name of SETTINGS) onButton($(name), b => {
    setSetting(name, b.dataset.v);
    paintSettings();
    if (name !== 'colors') onMoves();
  });
};
