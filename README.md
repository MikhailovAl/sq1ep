# Square-1 EP

A free tracker and trainer for all 99 edge permutation (EP) algorithms of the Square-1 puzzle. It works in the browser, without an account.

### [Open the site →](https://mikhailoval.github.io/sq1ep/)

[English](https://mikhailoval.github.io/sq1ep/?lang=en) · [中文](https://mikhailoval.github.io/sq1ep/zh/) · [Deutsch](https://mikhailoval.github.io/sq1ep/de/) · [Español](https://mikhailoval.github.io/sq1ep/es/) · [Français](https://mikhailoval.github.io/sq1ep/fr/) · [Português](https://mikhailoval.github.io/sq1ep/pt/) · [Polski](https://mikhailoval.github.io/sq1ep/pl/) · [Русский](https://mikhailoval.github.io/sq1ep/ru/) · [Українська](https://mikhailoval.github.io/sq1ep/uk/)

<a href="https://mikhailoval.github.io/sq1ep/"><picture><source media="(prefers-color-scheme: dark)" srcset="preview/readme/page-dark.png"><img src="preview/readme/page-light.png" width="100%" alt="The start page: 30 of 99 algorithms known, and a 10 by 10 map of the cases"></picture></a>

## What it does

<table>
<tr><th width="33%">My combos</th><th width="33%">Optimal learning</th><th width="33%">Practice</th></tr>
<tr><td width="33%" valign="top">Solves cases you have not learned yet with algorithms you already know</td><td width="33%" valign="top">Ranks what to learn next, starting from your own ticks</td><td width="33%" valign="top">Sets up a random case and times you. Start with Space, stop with any key</td></tr>
<tr><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="preview/readme/combos-dark.png"><img src="preview/readme/combos-light.png" width="100%" alt="A case solved with two known algorithms"></picture></td><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="preview/readme/learn-dark.png"><img src="preview/readme/learn-light.png" width="100%" alt="A numbered list of algorithms to learn next"></picture></td><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="preview/readme/practice-dark.png"><img src="preview/readme/practice-light.png" width="100%" alt="A setup, and the Start button of the timer"></picture></td></tr>
</table>

- **Track.** One click on a case means you are learning it, the second one that you know it. The map shows both.
- **Choose.** 93 of the 99 cases have more than one published algorithm. The one with the fewest moves is shown first, the others open from the small triangle under the tick.
- **Settings.** Layer colors (yellow, white or black), `M U D` instead of `(1,1) (3,0) (0,3)`, turns after the last slash shown or hidden.
- **Share.** Sends a picture of your map with the score and a link.
- **Also.** Parity filter, sorting by length, light and dark theme.

Every language is one static HTML page that can be read without scripts. Ticks and times stay in your browser and are not sent anywhere.

## Notation

`(a,b)` turns the top layer by `a` and the bottom layer by `b` twelfths of a circle, `/` turns the right half.

Under every algorithm there is a label such as `[13|26|P|M]`:

| Part | Meaning |
|---|---|
| `13` | slashes |
| `26` | all moves: slashes plus layer turns. `(3,0)` is one move, `(3,3)` is two |
| `P` | parity: the case needs an odd number of edge swaps |
| `M` | odd number of slashes, so the middle layer changes shape |

Turns after the last slash are hidden by default: you have to realign the layers at the end anyway. The settings can show them; the label never counts them.

The settings also have a short notation. Only whole moves are replaced, all others stay as numbers, and slashes stay too:

| Move | Short | | Move | Short |
|---|---|---|---|---|
| `(3,0)` | `U` | | `(-3,0)` | `U'` |
| `(0,3)` | `D` | | `(0,-3)` | `D'` |
| `(1,1)` | `M` | | `(-1,-1)` | `M'` |

The move `M` has nothing to do with the `M` in the label.

## The math under the hood

Six old ideas do all the work:

| Idea | Who | What it does here |
|---|---|---|
| Counting up to symmetry | Augustin-Louis Cauchy 1845, Georg Frobenius 1887, William Burnside 1897 | there are exactly 99 cases |
| Orbits | Joseph-Louis Lagrange 1770–71 | how often each case comes up |
| The sign of a permutation | Gabriel Cramer 1750, Cauchy 1815 | parity: 50 cases with it, 49 without |
| Breadth-first search | Konrad Zuse 1945, Edward F. Moore 1959 | My combos |
| Shortest paths | Alfonso Shimbel 1955, Lester Ford 1956, Richard Bellman 1958 | the quickest way to solve each case |
| Expected value | Christiaan Huygens 1657, after Blaise Pascal and Pierre de Fermat 1654 | the average that Optimal learning brings down |

### Why 99 cases: Cauchy, Frobenius, Burnside

Write what is wrong with one layer as a permutation $p$ of its 4 edges: the edge at position $i$ has to go to $p(i)$. There are $4! = 24$ of them.

Turning the whole layer by a quarter, $r$, changes $p$ into $r\,p\,r^{-1}$. To the solver this is the same case seen from another side. The number of cases that remain different is the average number of permutations that a turn leaves unchanged:

```math
\frac{1}{|G|}\sum_{g \in G} |X^g| = \frac{24 + 4 + 8 + 4}{4} = 10
```

A case is a pair of layers, so there are $10 \times 10 - 1 = 99$ of them without the solved one.

The formula is known as Burnside's lemma, but Cauchy and Frobenius had it first. Peter Neumann wrote a paper about that in 1979, called "A lemma that is not Burnside's".

### How often a case comes up: Lagrange

A layer picture that looks different after every quarter turn stands for 4 of the 24 permutations, a symmetric one for 2 or 1:

```math
|\mathrm{Orb}(p)| = \frac{|G|}{|\mathrm{Stab}(p)|} = \frac{4}{|\mathrm{Stab}(p)|}
\qquad
w(\mathrm{case}) = |\mathrm{Orb}(\mathrm{top})| \cdot |\mathrm{Orb}(\mathrm{bottom})|
```

The weight $w$ runs from 1 to 16, out of $24 \times 24 = 576$.

### Parity: Cramer, Cauchy

A permutation is even or odd, depending on the number of swaps it is made of. Signs multiply:

```math
\mathrm{sgn}(p\,q) = \mathrm{sgn}(p)\,\mathrm{sgn}(q)
\qquad
\mathrm{parity\ case} \iff \mathrm{sgn}(\mathrm{top}) \cdot \mathrm{sgn}(\mathrm{bottom}) = -1
```

So algorithms without parity never solve a case with parity, however many you chain: a product of $+1$ stays $+1$. Of the 99 cases 50 have parity, and they make up exactly half of the weight, 288 of 576.

### My combos: Zuse, Moore

An algorithm is a fixed pair of permutations, one per layer. Applied to a case it was not made for, it produces another case. Before an algorithm each layer can be turned 4 ways, which gives $4 \times 4 = 16$ starting positions. The page builds one table of results, $99 \times 16 \times 99 = 156{,}816$ entries:

```math
\mathrm{next}(\mathrm{case}, \mathrm{turn}, \mathrm{algorithm})
```

Then it works backwards from the solved state. $K$ is the set of algorithms you know, $n(c)$ the number of algorithms that case $c$ takes:

```math
n(c) = \begin{cases} 1 & c \in K \\ 1 + \min\limits_{t,\; a \in K} n(\mathrm{next}(c, t, a)) & \mathrm{otherwise} \end{cases}
```

Among the ways with the same number of algorithms, the one with the fewest moves is kept. The search stops when a pass adds nothing: the cases still without a route cannot be reached with your algorithms.

This is a breadth-first search, so the number of algorithms is the smallest possible, and so is the number of moves for that number of algorithms. Layer turns between two algorithms are not counted.

Zuse described the search in 1945 in a thesis that was published only in 1972. Moore found it again and used it to get out of a maze.

### Optimal learning: Shimbel, Ford, Bellman, Huygens

The goal is the lowest average EP time with as few new algorithms as possible. All times are counted in moves. $T(c)$ is the quickest way to solve case $c$, $\ell(a)$ the length of algorithm $a$, $R(c)$ the time to recognise the case:

```math
T(c) = \min \begin{cases} R(c) + \ell(c) & c \in K \\ \min\limits_{t,\; a \in K} \left( \ell(a) + 4 + T(\mathrm{next}(c, t, a)) \right) \end{cases}
```

The 4 is the break between two algorithms: stop, look again, turn the layers. This is a shortest path problem. The page solves it by improving the times until nothing changes, as in the Bellman–Ford method.

What gets compared is the expected time of a random EP:

```math
E[T] = \frac{1}{576} \sum_{c} w(c)\,T(c)
```

The page tries adding every unknown algorithm, keeps the one that saves the most, treats it as learned and repeats:

```math
a^{*} = \arg\min_{a \notin K} E[T_{K \cup \{a\}}]
```

While some cases cannot be solved at all, making them solvable comes first. The algorithms that together give 80% of the possible saving are shown at once, the rest are folded. If you fix parity during cubeshape (CSP), choose "No parity": the 50 parity cases get weight 0, and the plan covers the other 49.

This is a greedy method. Each step is the best single step, but the whole order is not guaranteed to be the best possible. George Nemhauser, Laurence Wolsey and Marshall Fisher proved in 1978 that for one class of problems (submodular ones) such a choice reaches at least $1 - 1/e \approx 63\%$ of the best result. It has not been checked whether this problem belongs to that class, so no such promise is made here.

For comparison, the smallest set that solves every case in at most two algorithms has **6** algorithms. An exhaustive search found none with 5 or fewer. That search is not part of this repository. It is a relative of set covering, one of the 21 problems that Richard Karp proved NP-complete in 1972: no fast method is known for the general case, but 99 cases are few enough to check.

#### Recognition

It is counted per layer and added up, so $R$ runs from 0 to 8:

| Layer | Cost | Why |
|---|---|---|
| solved | 0 | |
| Adj, Opp | 1 | two edges already stand between their corners, [Andrew Nelson](http://andrewknelson.com/2012/03/25/square-1-permutation-recognition/) reads such blocks first |
| H, Z | 1 | one look at two sides is enough, according to the [Statue PLL guide](https://stachu.cubing.net/onelookpll/StatuePLL.pdf) |
| U | 2 | the same guide: easy, but the direction takes one more look |
| O, W | 4 | all four edges are wrong and it is neither H nor Z |

The order comes from these guides, the numbers and the break are estimates. No measured recognition times per case were found.

### Practice

The setup for a case is the reverse of a two-algorithm solution that does not use the case's own algorithm, so the moves do not give the case away. A random turn of each layer is added at the end.

Cases are drawn at random. Frequent, slow and untried ones have a higher chance. Times stay in your browser.

### Where the names and dates come from

- [Burnside's lemma](https://en.wikipedia.org/wiki/Burnside%27s_lemma) and [Cauchy–Frobenius lemma](https://mathworld.wolfram.com/Cauchy-FrobeniusLemma.html)
- [Lagrange](https://ncatlab.org/nlab/show/Joseph-Louis+Lagrange), whose memoir of 1770–71 is the origin of his theorem on groups
- [Parity of a permutation](https://en.wikipedia.org/wiki/Parity_of_a_permutation), and [a history of determinants](https://arxiv.org/pdf/1204.4716) for the rule of signs
- [Breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search)
- [On the history of the shortest path problem](https://ems.press/content/book-chapter-files/27360) by Alexander Schrijver
- [Expected value](https://en.wikipedia.org/wiki/Expected_value)
- [Nemhauser, Wolsey, Fisher 1978](https://doi.org/10.1007/BF01588971) and [Karp 1972](https://doi.org/10.1007/978-1-4684-2001-2_9)

## Development

No dependencies, only Node.js:

```bash
node tools/build.js && node tools/test.js
```

| Path | Purpose |
|---|---|
| `src/math/` | the math, without any page code: `layers.js` (permutations), `cases.js`, `combos.js` (My combos), `roadmap.js` (Optimal learning), `setup.js` (practice setups) |
| `src/ui/` | the page: `app.js` ties it together, one file per tab, `pictures.js` draws the diagrams, `store.js` keeps the ticks, `settings.js` is the settings menu, `share.js` makes the picture |
| `src/data/` | `cases.json` is what was read from Sarah Strong's sheet, `more-algs.json` has the algorithms of the other lists, `texts.js` has the texts in 9 languages |
| `src/page.html`, `src/style.css` | markup and styles |
| `tools/build.js` | checks everything and writes one page per language, `sitemap.xml`, `llms.txt` and `artifact/index.html`, a single file that works on its own |
| `tools/verify.js`, `tools/simulator.js` | check the algorithms on a simulated Square-1 |
| `tools/bundle.js` | joins the modules into one script |
| `tools/preview.js` | draws `preview/`: the pictures messengers show for a link, the card of this repository and the screenshots above (needs Chrome) |
| `index.html`, `<language>/index.html` | generated pages with all texts and cases in the HTML; the root address leads to the visitor's language |
| `fonts/` | [Golos Text](https://github.com/googlefonts/golos-text), SIL Open Font License |
| `tools/test.js` | checks the practice setups, the learning plan, the notations and the built pages |

The build runs every algorithm through a Square-1 simulator and fails if one does not solve its case. That is how 19 cells of the source sheet that needed a change were found. It also fails if a text is missing in any language.

The generated files are not to be edited by hand.

## Accessibility

The target is WCAG 2.2 AA: everything works with a keyboard, states are not shown by color alone, text contrast is at least 4.5:1, and the pages work at a width of 320 px and with text enlarged to 200%. If something is hard to use, please open an issue.

## Credits

No algorithm here was generated: all of them come from published lists.

- [Sarah Strong's EP sheet](https://sarah.cubing.net/square-1/ep), one algorithm for each of the 99 cases. 19 cells are changed by `tools/verify.js`: in 11 the turns before the algorithm did not match the picture, and 8 algorithms stood in the cell of the mirrored case. The latter may be a different convention rather than a mistake.
- [EP list](https://docs.google.com/spreadsheets/d/16lJ3YvrVJOi6AxkrM2W4MfRVQCbJWiKd_yjCTaMs8QA/edit), a shared Google sheet
- [SpeedCubeDB](https://speedcubedb.com/a/SQ1/SQ1EP)
- [CubeZone](https://www.cubezone.be/square1step5.html) by Lars Vandenbergh
- [Andrew Nelson's tutorial](http://andrewknelson.com/square-1-tutorial/more-edge-permutation/)

The build runs every algorithm on a simulated Square-1, assigns it to the case it solves and leaves out those that solve none. The algorithm with the fewest moves is shown first; the others are folded under it, and picking one makes it the case's algorithm everywhere on the page.

The look is inspired by CubeZone.

Translations other than English could use a check by native speakers. Corrections to `src/data/texts.js` are welcome.

If the site helps you, you can [buy me a coffee on Ko-fi](https://ko-fi.com/mikhailov_al).
