// Filled in by the build from data/texts.js
const LANGS = /*LANGS*/[], TEXT = /*TEXT*/{};

const findLang = tag => LANGS.findIndex(([code]) => code === (tag || '').slice(0, 2).toLowerCase());
// Links shared in a language come here as ?lang=ru. A language chosen earlier in this browser wins.
const linkLang = () => {
  const url = new URL(location.href), code = url.searchParams.get('lang');
  if (code === null) return null;
  url.searchParams.delete('lang');
  try { history.replaceState(null, '', url); } catch { /* not allowed in an embed */ }
  return code;
};
const firstLang = () => {
  let saved = null;
  try { saved = localStorage.getItem('ep-lang'); } catch { /* no storage */ }
  return Math.max(0, [saved, linkLang(), ...(navigator.languages || [])].map(findLang).find(i => i >= 0) ?? 0);
};
let lang = firstLang();
export const langCode = () => LANGS[lang][0];

// The text in the current language; {n} in it is replaced by values.n
export const tr = (key, values = {}) => TEXT[key][lang].replace(/\{(\w)\}/g, (_, name) => values[name]);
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

export const setupLanguages = (select, onChange) => {
  select.innerHTML = LANGS.map(([code, name], i) => `<option value="${i}" lang="${code}">${name}</option>`).join('');
  select.value = lang;
  select.addEventListener('change', () => {
    lang = +select.value;
    try { localStorage.setItem('ep-lang', LANGS[lang][0]); } catch { /* no storage */ }
    onChange();
  });
};
