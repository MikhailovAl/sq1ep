// Checks the math: practice setups and the learning plan
const { bundle } = require('./bundle.js');
const { layer, turn, run, offset } = require('./simulator.js');
const load = (entry, names) => new Function(`${bundle(entry)};return{${names}}`)();
const { CASES, practiceSetup } = load('math/setup.js', 'CASES,practiceSetup');
const { CASES: PLAN_CASES, chooseAlg, solveWith, WEIGHTS, LOOKS, caseAfter, rateSet, isBetter, learningPlan, LESSONS, effort } = load('math/roadmap.js', 'CASES,chooseAlg,solveWith,WEIGHTS,LOOKS,caseAfter,rateSet,isBetter,learningPlan,LESSONS,effort');
const check = (ok, message) => { if (!ok) { console.error('FAILED:', message); process.exit(1); } };
const solved = p => offset(p.top, 'U') >= 0 && offset(p.bottom, 'D') >= 0;

// every setup must lead to its own case: the case's algorithm solves it from one of the 16 layer positions
let setups = 0;
for (const c of CASES) for (let i = 0; i < 12; i++) {
  const setup = practiceSetup(c.index), start = run([layer('U'), layer('D')], setup);
  check(!start.blocked, 'blocked slash in ' + setup);
  check(!/\/ \/|\d \S*\d/.test(setup), 'unmerged moves in ' + setup);
  check(!solved(start), 'the setup leaves the puzzle solved');
  let works = false;
  for (let t = 0; t < 4; t++) for (let b = 0; b < 4; b++) {
    const end = run(turn([start.top, start.bottom], 3 * t, 3 * b), c.alg);
    works ||= !end.blocked && solved(end);
  }
  check(works, `setup ${setup} is not case ${c.id}`);
  setups++;
}
console.log('practice setups checked:', setups);

check(WEIGHTS.reduce((a, b) => a + b, 0) === 575 && Math.min(...WEIGHTS) === 1 && Math.max(...WEIGHTS) === 16, 'case weights');
const inversions = p => p.reduce((n, x, i) => n + p.slice(i + 1).filter(y => x > y).length, 0);
const noParity = CASES.map(c => (inversions(c.top) + inversions(c.bottom)) % 2 ? 0 : c.weight);
check(noParity.filter(Boolean).length === 49, 'parity count');

// the plan's fast ratings must match a slow recount written independently, and a pick must be the best single choice
const recount = (set, weights) => {
  const times = CASES.map(c => set.includes(c.index) ? LOOKS[c.index] + c.moves : Infinity);
  for (let changed = true; changed;) {
    changed = false;
    for (const c of CASES) for (let turn = 0; turn < 16; turn++) for (const alg of set) {
      const next = caseAfter(c.index, turn, alg), time = next < 0 ? Infinity : CASES[alg].moves + 4 + times[next];
      if (time < times[c.index]) { times[c.index] = time; changed = true; }
    }
  }
  const s = { lost: 0, lostWeight: 0, time: 0 };
  weights.forEach((w, i) => { if (w && times[i] === Infinity) { s.lost++; s.lostWeight += w; } else if (w) s.time += w * times[i]; });
  return s;
};
// the programme: every case has a place, the rest of it runs from easy to hard
const listed = LESSONS.flat(2);
check(new Set(listed).size === 99 && listed.length === 99, 'the lessons do not have every case once');
check(LESSONS.flat().every(x => x.length >= 1 && x.length <= 4), 'a lesson is too long');
for (const level of LESSONS.slice(4)) check(level.every((x, n) => !n || effort(level[n - 1][0]) <= effort(x[0])), 'lessons are not sorted by effort');
check(LESSONS.every((level, n) => level.flat().every(c => c.parity === [1, 3, 5, 7].includes(n))), 'parity is in a wrong level');
check(LESSONS.slice(0, 6).flat(2).every(c => c.row !== 9 && c.col !== 9), 'W comes too early');

for (const [name, known, csp] of [['none known', []], ['10 known', [0, 2, 3, 4, 9, 10, 20, 29, 39, 49]], ['no parity', [3, 4, 10], true]]) {
  const lessons = [...learningPlan(known, csp)], set = [...known], knowsParity = known.some(x => PLAN_CASES[x].parity);
  const all = [...new Set([...known, ...lessons.flatMap(x => x.algs)])];
  check(all.length === known.length + lessons.flatMap(x => x.algs).length, name + ': a case comes twice');
  check(csp ? lessons.every(x => x.algs.every(i => !PLAN_CASES[i].parity)) && PLAN_CASES.every(c => c.parity || all.includes(c.index)) : all.length === 99, name + ': wrong cases');
  const first = ['c0-1', 'c1-0'].map(id => PLAN_CASES.find(c => c.id === id).index).filter(i => !known.includes(i));
  check(lessons.filter(x => x.level === 1).flatMap(x => x.algs).join() === (csp ? '' : first.join()), name + ': Adj/solved and solved/Adj are the first parity');
  lessons.forEach(({ level, algs, rating }, n) => {
    set.push(...algs);
    const full = recount(set, csp || level === 0 && !knowsParity ? noParity : WEIGHTS);
    for (const k of ['lost', 'lostWeight', 'time']) check(full[k] === rating[k], `${name}: ${k} at lesson ${n + 1}`);
  });
  console.log('plan checked:', name, lessons.length, 'lessons');
}
const known17 = '0-1 0-3 0-4 0-5 0-6 1-0 1-1 2-2 2-7 2-8 3-0 4-0 5-0 6-0 7-0 7-2 8-2'.split(' ').map(x => CASES.findIndex(c => c.id === 'c' + x));

// every listed algorithm must solve its own case, the shortest comes first
let variants = 0;
const setupOf = c => run([layer('U'), layer('D')], practiceSetup(c.index));
for (const c of CASES) {
  check(c.algs.every(x => x.moves >= c.moves), 'the shortest algorithm is not first: ' + c.id);
  const start = setupOf(c);
  for (const x of c.algs) {
    let works = false;
    for (let t = 0; t < 4; t++) for (let b = 0; b < 4; b++) {
      const end = run(turn([start.top, start.bottom], 3 * t, 3 * b), x.alg);
      works ||= !end.blocked && solved(end);
    }
    check(works, `${x.alg} does not solve ${c.id}`);
    variants++;
  }
}
console.log('algorithms checked:', variants);

// the answer about what to learn first: four cases solve all 49 without parity, with the first two of parity all 99, three algorithms at most
const firstSix = LESSONS.slice(0, 2).flat(2).map(c => c.index), byFour = solveWith(firstSix.slice(0, 4)), bySix = solveWith(firstSix);
check(firstSix.map(i => PLAN_CASES[i].id).join() === 'c1-1,c2-2,c3-3,c4-4,c0-1,c1-0', 'the six of the answer');
check(noParity.every((weight, i) => !weight || byFour[i]?.algs <= 3), 'four algorithms are not enough for the 49 cases');
check(PLAN_CASES.every((_, i) => bySix[i]?.algs <= 3), 'six algorithms are not enough for the 99 cases');
// any parity algorithm opens the rest
check(PLAN_CASES.every(c => !c.parity || Object.keys(solveWith([firstSix[0], c.index])).length === 99), 'Adj/Adj and a parity algorithm do not solve everything');
console.log('first six checked');

// picking other algorithms changes the lengths, never what can be reached
const reach = () => solveWith(known17).map(w => w.algs).join();
const reachBefore = reach(), totalBefore = rateSet(known17).time;
for (const i of known17) chooseAlg(PLAN_CASES[i], PLAN_CASES[i].algs.at(-1).alg);
check(reach() === reachBefore, 'reach changed with the algorithm');
check(rateSet(known17).time >= totalBefore, 'longer algorithms made the plan faster');
for (const i of known17) chooseAlg(PLAN_CASES[i], '');
check(rateSet(known17).time === totalBefore, 'the choice was not undone');
console.log('choice of algorithms checked');

// the settings change how an algorithm is written, not what it does
const { state, algHtml } = load('ui/pictures.js', 'state,algHtml');
const LETTERS = { U: '3,0', D: '0,3', M: '1,1' };
const readBack = html => html.match(/<div class="al">(.*?)<\/div>/)[1].replace(/<[^>]*>|[()]/g, '').replace(/−/g, '-')
  .replace(/([UDM])('?)/g, (_, x, back) => back ? LETTERS[x].replace(/[13]/g, '-$&') : LETTERS[x]);
for (const notation of ['std', 'short']) for (const finish of ['hide', 'show']) {
  Object.assign(state, { notation, finish });
  for (const c of CASES) for (const x of c.algs) {
    const whole = finish === 'show' && x.finish.some(Boolean) ? `${x.alg} ${x.finish}` : x.alg;
    check(readBack(algHtml(x)) === whole, `${notation}, ${finish}: ${whole}`);
  }
}
console.log('notations checked');

// times as cubers write them
const { timeText } = load('math/time.js', 'timeText');
for (const [ms, text] of [[0, '0.00'], [9, '0.00'], [9876, '9.87'], [12340, '12.34'], [59999, '59.99'], [60000, '1:00.00'], [65300, '1:05.30'], [83456, '1:23.45'], [600050, '10:00.05']])
  check(timeText(ms) === text, `time ${ms}: ${timeText(ms)}, expected ${text}`);
console.log('times checked');

// the built pages: complete without the script, and the numbers in the answers are right
const fs = require('fs'), path = require('path');
const { texts } = require('./bundle.js');
const file = name => fs.readFileSync(path.join(__dirname, '../docs', name), 'utf8');
const codes = texts.list.map(([code]) => code);
codes.forEach((code, i) => {
  const html = file(i ? `${code}/index.html` : 'index.html'), body = html.slice(html.indexOf('<body>'), html.lastIndexOf('<script>'));
  const count = pattern => (body.match(pattern) || []).length;
  check(html.includes(`<html lang="${code}">`), code + ': lang');
  check(texts.preview.title[i].length <= 65 && texts.preview.desc[i].length <= 160 && /SQ1/.test(texts.preview.title[i]), code + ': title or description');
  check(count(/<article /g) === 99 && count(/id="m-c/g) === 99, code + ': cases are missing');
  check(count(/<div class="nm"/g) === 99 && count(/<div class="nm"[^>]*>Adj \/ cw U</g) === 1, code + ': names of the cases');
  check(count(/<small class="lb" data-look="[012]">\[1\/\d+\|/g) === count(/class="lb"/g) && count(/class="lb"/g) >= 99 && body.includes('[1/144|13|26|P|M]') && body.includes('[1/36|10|21|P]'), code + ': the chance in the brackets');
  check(!/data-t="\w+"[^>]*><\//.test(body) && !/\{\w\}|undefined|\/\*[A-Z]+\*\//.test(body), code + ': unfilled text');
  for (const c of CASES) check(body.includes(c.alg.split(' ').find(x => x !== '/').replace(/-/g, '−')), code + ': no algorithm of ' + c.id);
  for (const x of codes) check(html.includes(`<link rel="alternate" hreflang="${x}"`), `${code}: no link to ${x}`);
  check(count(/href="https:\/\/afdian\.com\/a\/sq1ep"/g) === 1 && count(/href="https:\/\/ko-fi\.com\/mikhailov_al"/g) === 1 && count(/href="#coffee"/g) === 1 && count(/id="coffee"/g) === 1, code + ': donation links');
  const intro = body.slice(body.indexOf('id="intro"'), body.indexOf('id="score"'));
  check(/id="begin"/.test(intro) && /id="skipintro"/.test(intro) && intro.includes('49') && intro.includes(texts.text.combo[i]), code + ': the steps for a newcomer');
  const footer = body.slice(body.indexOf('<footer'));
  check(/ko-fi\.com[^>]*>Buy me a coffee /.test(footer) && /afdian\.com[^>]*>请我喝杯咖啡 /.test(footer), code + ': both donation buttons in the footer');
  const ids = [...body.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  check(new Set(ids).size === ids.length, code + ': an id is used twice');
  JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
  for (const [key, numbers] of [['a2', [99, 49, 50]], ['a3', [6]], ['a4', [49]], ['a5', [4, 49, 99]]])
    for (const n of numbers) check(texts.text[key][i].includes(n), `${code}: ${key} does not say ${n}`);
});
console.log('pages checked:', codes.length);
