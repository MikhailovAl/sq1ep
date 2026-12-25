// On a narrow screen the tabs fold into one button that names the open tab
import { $, onButton } from './dom.js';

const isOpen = () => $('cur').getAttribute('aria-expanded') === 'true';
const toggleTabs = open => $('cur').setAttribute('aria-expanded', open);

export const paintCurrentTab = () => {
  $('cur').innerHTML = $('tabs').querySelector('[aria-pressed=true]').innerHTML;
};

export const setupTabMenu = () => {
  $('cur').addEventListener('click', () => {
    toggleTabs(!isOpen());
    if (isOpen()) $('tabs').scrollIntoView({ block: 'nearest' });
  });
  onButton($('tabs'), () => {
    if (!isOpen()) return;
    toggleTabs(false);
    $('cur').focus({ preventScroll: true });
  });
  addEventListener('click', e => { if (!$('cur').contains(e.target) && !$('tabs').contains(e.target)) toggleTabs(false); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen()) return;
    toggleTabs(false);
    $('cur').focus();
  });
};
