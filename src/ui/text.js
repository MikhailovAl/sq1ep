// Filled in by the build from data/texts.js. A page of the site has the texts of its own language only and
// PAGE_LANG is that language. The single-file version has all of them, and PAGE_LANG is -1.
const LANGS = /*LANGS*/[], TEXT = /*TEXT*/{}, PAGE_LANG = /*PAGE_LANG*/-1;

const findLang = tag => LANGS.findIndex(([code]) => code === (tag || '').slice(0, 2).toLowerCase());
const firstLang = () => {
  let saved = null;
  try { saved = localStorage.getItem('ep-lang'); } catch { /* no storage */ }
  return Math.max(0, [saved, ...(navigator.languages || [])].map(findLang).find(i => i >= 0) ?? 0);
};
let lang = PAGE_LANG < 0 ? firstLang() : PAGE_LANG;
export const langCode = () => LANGS[lang][0];

// The text in the current language; {n} in it is replaced by values.n
export const tr = (key, values = {}) => TEXT[key][PAGE_LANG < 0 ? lang : 0].replace(/\{(\w)\}/g, (_, name) => values[name]);
export const decimal = (x, digits) =>
  x.toLocaleString(LANGS[lang][0], { minimumFractionDigits: digits, maximumFractionDigits: digits });

// data-t = text of the element, data-a = its label for screen readers
export const translatePage = () => {
  document.documentElement.lang = LANGS[lang][0];
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = tr(e.dataset.t);
  for (const e of document.querySelectorAll('[data-a]')) {
    e.setAttribute('aria-label', tr(e.dataset.a));
    if (e.tagName === 'BUTTON') e.title = tr(e.dataset.a);
  }
};

// The menu of languages: links to the pages of the other languages
export const languagesHtml = () => {
  const [, current] = LANGS[lang], root = PAGE_LANG > 0 ? '../' : './';
  return `<summary aria-label="${tr('lang')}: ${current}"><span>${current}</span></summary><ul>` + LANGS.map(([code, name], i) =>
    `<li><a href="${PAGE_LANG < 0 ? '#' : root + (i ? code + '/' : '')}" lang="${code}" hreflang="${code}"${i === lang ? ' aria-current="true"' : ''}>${name}</a></li>`).join('') + '</ul>';
};
export const setupLanguages = (menu, onChange) => {
  const draw = () => { menu.innerHTML = languagesHtml(); };
  if (PAGE_LANG < 0) draw();
  menu.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    try { localStorage.setItem('ep-lang', link.lang); } catch { /* no storage */ }
    if (PAGE_LANG >= 0) return; // the link opens the page in that language
    e.preventDefault();
    lang = findLang(link.lang);
    menu.open = false;
    draw();
    onChange();
    menu.querySelector('summary').focus();
  });
};
