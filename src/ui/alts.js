// Other algorithms for a case, folded. Picking one makes it the case's algorithm on the whole page.
import { CASES, LISTS, chooseAlg } from '../math/cases.js';
import { load, save } from './store.js';
import { tr } from './text.js';
import { algHtml } from './pictures.js';

const chosen = load('ep-alg', {}); // case id -> moves, only where it is not the shortest
for (const c of CASES) if (chosen[c.id]) chooseAlg(c, chosen[c.id]);

export const pickAlg = (c, alg) => {
  chooseAlg(c, alg);
  if (alg === c.algs[0].alg) delete chosen[c.id]; else chosen[c.id] = alg;
  save('ep-alg', chosen);
};

const optionHtml = (c, x) =>
  `<button data-case="${c.id}" data-alg="${x.alg}">${algHtml(x)}<small>${x.lists.map(i => LISTS[i]).join(', ')}</small></button>`;
export const altsHtml = c => c.algs.length < 2 ? ''
  : `<details class="alts"><summary aria-label="${tr('alts', { n: c.algs.length - 1 })}"></summary>`
    + `${c.algs.filter(x => x.alg !== c.alg).map(x => optionHtml(c, x)).join('')}</details>`;
