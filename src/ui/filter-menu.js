// The Filters button with parity and sorting
import { $, press } from './dom.js';
import { LIST_TABS, state } from './store.js';
import { tr } from './text.js';

// The button names what is switched on, so an active filter is never hidden
export const paintFilterMenu = () => {
  const { parity, sort } = state;
  const active = [parity && tr(parity === 'odd' ? 'parity' : 'even'), sort !== 'std' && tr(sort)].filter(Boolean);
  $('picked').textContent = active.join(', ') || tr('filters');
  $('filt').hidden = !LIST_TABS.includes(state.tab);
  $('filt').classList.toggle('on', !!active.length);
  $('filt').firstElementChild.setAttribute('aria-label', [tr('filters'), ...active].join(', '));
  press($('par'), b => b.dataset.p === parity);
  press($('order'), b => b.dataset.o === sort);
};

// Closes an open menu on a click elsewhere and on Escape
export const setupMenu = menu => {
  addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
};
