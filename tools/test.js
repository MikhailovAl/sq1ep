// Checks the math: practice setups and the learning plan
const { bundle } = require('./bundle.js');
const { layer, turn, run, offset } = require('./simulator.js');
const load = (entry, names) => new Function(`${bundle(entry)};return{${names}}`)();
const { CASES, practiceSetup } = load('math/setup.js', 'CASES,practiceSetup');
const { WEIGHTS, solveWith, rate, isBetter, learningPlan } = load('math/roadmap.js', 'WEIGHTS,solveWith,rate,isBetter,learningPlan');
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

// the plan's fast ratings must match a full recount, and a pick must be the best single choice
const recount = (set, weights) => rate(solveWith(set), weights);
for (const [name, known, weights] of [
  ['none known', [], WEIGHTS],
  ['10 known', [0, 2, 3, 4, 9, 10, 20, 29, 39, 49], WEIGHTS],
  ['no parity', [3, 4, 10], noParity],
]) {
  const plan = learningPlan(known, weights), set = [...known];
  plan.next();
  let picks = 0;
  for (const { alg, rating } of plan) {
    check(weights[alg], name + ': a case without weight was picked');
    if (picks < 3 || picks % 25 === 0) for (const c of CASES)
      if (weights[c.index] && !set.includes(c.index))
        check(!isBetter(recount([...set, c.index], weights), rating), `${name}: pick ${picks} is not the best`);
    set.push(alg);
    const full = recount(set, weights);
    for (const k of ['lost', 'lostWeight', 'far', 'algs', 'moves']) check(full[k] === rating[k], `${name}: ${k} at pick ${picks}`);
    picks++;
  }
  console.log('plan checked:', name, picks, 'picks');
}
