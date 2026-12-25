// The settings menu: colors of the layers, notation, turns after the last slash, what is written on the cards
import { $, onButton, press } from './dom.js';
import { setSetting, state } from './store.js';

const SETTINGS = ['colors', 'notation', 'finish', 'names', 'label']; // names in the state and ids of the button groups
const BY_STYLE = ['colors', 'names', 'label']; // attributes of <html> that style.css reads; the cards stay as they are

const paintSettings = () => {
  for (const name of BY_STYLE) document.documentElement.dataset[name] = state[name];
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
    if (!BY_STYLE.includes(name)) onMoves();
  });
};
