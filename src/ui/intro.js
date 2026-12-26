// Three steps for a newcomer in place of the score. Shown once: until Start, the cross or the first mark
import { $ } from './dom.js';
import { load, save } from './store.js';

const root = document.documentElement; // style.css shows the steps or the score by data-intro
const isOver = () => root.dataset.intro === 'seen';

export const endIntro = () => {
  if (isOver()) return;
  const header = document.querySelector('header'), before = header.offsetHeight, wasAt = scrollY;
  root.style.overflowAnchor = 'none'; // not every browser keeps the place on its own, so none does
  root.dataset.intro = 'seen';
  save('ep-intro', 'seen');
  const change = header.offsetHeight - before;
  if (wasAt >= before) scrollTo(0, wasAt + change); // the list under the finger stays where it was
  requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
};

export const setupIntro = onBegin => {
  if (load('ep-intro', '') === 'seen') root.dataset.intro = 'seen';
  $('skipintro').addEventListener('click', () => { endIntro(); $('share').focus({ preventScroll: true }); });
  $('begin').addEventListener('click', () => { endIntro(); onBegin(); });
};
