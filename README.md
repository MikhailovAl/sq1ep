# Square-1 EP

A tracker for all 99 edge permutation (EP) algorithms of the Square-1 puzzle.

**Open it: https://mikhailoval.github.io/sq1ep/**

- **Track.** Tick the algorithms you know. A 10 × 10 map shows what is left.
- **My combos.** Solves the cases you have not learned yet by chaining algorithms you already know.
- **Optimal learning.** Ranks what to learn next, starting from your own ticks.
- Filter by parity, sort by length, 9 languages, light and dark theme.

It is one static HTML page. Ticks stay in your browser and are not sent anywhere.

## Notation

`(a,b)` turns the top layer by `a` and the bottom layer by `b` twelfths of a circle, `/` turns the right half.

Under every algorithm there is a label such as `[13|26|P|M]`:

| Part | Meaning |
|---|---|
| `13` | slashes |
| `26` | all moves: slashes plus layer turns. `(3,0)` is one move, `(3,3)` is two |
| `P` | parity: the case needs an odd number of edge swaps |
| `M` | odd number of slashes, so the middle layer changes shape |

Turns after the last slash are left out on purpose: you have to realign the layers at the end anyway.

## The math

### Why 99 cases

Write what is wrong with one layer as a permutation `p` of its 4 edges: the edge at position `i` has to go to `p(i)`. There are 4! = 24 of them.

Turning the whole layer by a quarter, `r`, changes `p` into `r p r⁻¹`. To the solver this is the same case seen from another side. Burnside's lemma counts the cases that remain different, by averaging how many permutations each of the 4 turns leaves unchanged:

```
(24 + 4 + 8 + 4) / 4 = 10
```

A case is a pair of layers, so there are 10 × 10 pairs, minus the solved one: **99**.

### My combos

An algorithm is a fixed pair of permutations, one per layer. Applied to a case it was not made for, it produces another case.

Before an algorithm each layer can be turned 4 ways, which gives 4 × 4 = 16 starting positions. The page builds one table of results:

```
next[case][turn][algorithm]      99 × 16 × 99 = 156,816 entries
```

Then it works backwards from the solved state:

1. A case whose algorithm you know takes 1 algorithm.
2. A case takes `n` algorithms if one known algorithm turns it into a case that takes `n − 1`, and no shorter way exists.
3. Among the ways with the same number of algorithms, the one with the fewest moves is kept:

```
moves(case) = min over turn, algorithm of  length(algorithm) + moves(next[case][turn][algorithm])
```

4. Stop when a pass adds nothing. Cases still without a route cannot be reached with your algorithms. For example, algorithms without parity can never solve a case with parity.

This is a breadth-first search, so the number of algorithms is the smallest possible, and so is the number of moves for that number of algorithms. Layer turns between two algorithms are not counted.

### Optimal learning

For a set of known algorithms `K`, the page scores all 99 cases with three numbers, compared in this order:

1. cases that cannot be solved at all
2. algorithms needed, summed over all cases
3. moves needed, summed over all cases

It tries adding every unknown algorithm to `K`, keeps the one with the best score, treats it as learned and repeats.

This is a greedy method. Each step is the best single step, but the whole order is not guaranteed to be the best possible. Every case has the same weight, although symmetric cases come up less often in real solves.

For comparison, the smallest set that solves every case in at most two algorithms has **6** algorithms. An exhaustive search found none with 5 or fewer. That search is not part of this repository.

## Development

No dependencies, only Node.js:

```bash
node src/build.js
```

| File | Purpose |
|---|---|
| `src/cases.json` | cases and algorithms read from the source sheet |
| `src/template.html` | layout and logic |
| `src/lang.js` | texts in 9 languages |
| `src/build.js` | checks everything and writes `index.html` |

The build runs every algorithm through a Square-1 simulator and fails if one does not solve its case. That is how 19 errors in the source sheet were found and corrected. It also fails if a text is missing in any language.

`index.html` is generated, do not edit it by hand.

## Credits

The algorithms come from a "Square-1: EP" PDF sheet whose author is not named in it. If it is yours, please open an issue so that you can be credited. The look is inspired by [CubeZone](https://www.cubezone.be/square1step5.html).

Translations other than English could use a check by native speakers. Corrections to `src/lang.js` are welcome.
