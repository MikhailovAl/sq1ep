# Square-1 EP

A free tracker and trainer for all 99 edge permutation (EP) algorithms of the Square-1 puzzle (SQ1 EP algs). It works in the browser, without an account.

### [Open the site →](https://mikhailoval.github.io/sq1ep/)

[English](https://mikhailoval.github.io/sq1ep/?lang=en) · [中文](https://mikhailoval.github.io/sq1ep/zh/) · [Deutsch](https://mikhailoval.github.io/sq1ep/de/) · [Español](https://mikhailoval.github.io/sq1ep/es/) · [Français](https://mikhailoval.github.io/sq1ep/fr/) · [Português](https://mikhailoval.github.io/sq1ep/pt/) · [Polski](https://mikhailoval.github.io/sq1ep/pl/) · [Русский](https://mikhailoval.github.io/sq1ep/ru/) · [Українська](https://mikhailoval.github.io/sq1ep/uk/)

<a href="https://mikhailoval.github.io/sq1ep/"><img src="docs/preview/readme/page.png" width="100%" alt="The start page: 30 of 99 algorithms known, and a 10 by 10 map of the cases"></a>

## What it does

<table>
<tr><th width="33%">My combos</th><th width="33%">Optimal learning</th><th width="33%">Practice</th></tr>
<tr><td width="33%" valign="top">Solves cases you have not learned yet with algorithms you already know</td><td width="33%" valign="top">What to learn next: six algorithms that solve every case, then lessons from easy to hard</td><td width="33%" valign="top">Sets up a random case and times you. Start with Space, stop with any key</td></tr>
<tr><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/preview/readme/combos-dark.png"><img src="docs/preview/readme/combos-light.png" width="100%" alt="A case solved with two known algorithms"></picture></td><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/preview/readme/learn-dark.png"><img src="docs/preview/readme/learn-light.png" width="100%" alt="A numbered list of algorithms to learn next"></picture></td><td width="33%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/preview/readme/practice-dark.png"><img src="docs/preview/readme/practice-light.png" width="100%" alt="A setup, and the Start button of the timer"></picture></td></tr>
</table>

- **Track.** One click on a case means you are learning it, the second one that you know it. The map shows both.
- **Choose.** 93 of the 99 cases have more than one published algorithm. The one with the fewest moves is shown first, the others open from the small triangle under the tick.
- **Settings.** Layer colors (white, yellow or black), `M U D` instead of `(1,1) (3,0) (0,3)`, turns after the last slash, names of the cases (`Adj / Opp`, top layer first) and the label `[1/144|13|26|P|M]` shown or hidden.
- **Share.** Sends a picture of your map with the score and a link.
- **Also.** Parity filter and sorting by length in the lists, light and dark theme.

Every language is one static HTML page that can be read without scripts. Ticks and times stay in your browser and are not sent anywhere.

## Notation

`(a,b)` turns the top layer by `a` and the bottom layer by `b` twelfths of a circle, `/` turns the right half.

Under every algorithm there is a label such as `[1/144|13|26|P|M]`:

| Part | Meaning |
|---|---|
| `1/144` | chance: the case comes up in 1 of 144 solves |
| `13` | slashes |
| `26` | all moves: slashes plus layer turns. `(3,0)` is one move, `(3,3)` is two |
| `P` | parity: the case needs an odd number of edge swaps |
| `M` | odd number of slashes, so the middle layer changes shape |

The turns after the last slash only realign the layers. The label does not count them, and the settings can hide them, as well as the label itself.

The settings also have a short notation. Only whole moves are replaced, all others stay as numbers, and slashes stay too:

| Move | Short | | Move | Short |
|---|---|---|---|---|
| `(3,0)` | `U` | | `(-3,0)` | `U'` |
| `(0,3)` | `D` | | `(0,-3)` | `D'` |
| `(1,1)` | `M` | | `(-1,-1)` | `M'` |

The move `M` has nothing to do with the `M` in the label.

## The math under the hood

### My combos: Konrad Zuse and Edward F. Moore

An algorithm done on a case it was not made for leaves another case. The page knows all these results and searches back from the solved state, with the [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) of Zuse (1945) and Moore (1959):

```math
n(c) = 1 + \min_{t,\; a \in K} n(\mathrm{next}(c, t, a)) \qquad n(\mathrm{solved}) = 0
```

$n(c)$ is the number of algorithms that case $c$ takes, $K$ the algorithms you know, $t$ one of the 16 ways to turn the layers first. If several ways need the same number of algorithms, the one with the fewest moves wins.

### Optimal learning: Richard Bellman and Christiaan Huygens

The quickest way to solve a case follows [Bellman's](https://en.wikipedia.org/wiki/Bellman_equation) rule, the best route consists of best routes:

```math
T(c) = \min\left( R(c) + \ell(c),\;\; \min_{t,\; a \in K} \left[ \ell(a) + 4 + T(\mathrm{next}(c, t, a)) \right] \right)
```

The first option is the case's own algorithm and counts only if you know it. $\ell$ is the length in moves, $R$ the time to recognise the case (0 to 8 moves), 4 the break between two algorithms.

The average over all cases is the [expected value](https://en.wikipedia.org/wiki/Expected_value) of Huygens (1657). $w(c)$ is how often a case comes up, out of 576:

```math
E[T] = \frac{1}{576} \sum_{c} w(c)\,T(c)
```

The programme has eight levels:

1. Four short algorithms: all 49 cases without parity, three algorithms per case at most.
2. Adj/solved and solved/Adj, the first parity for everyone: all 50 cases with parity, still three at most. They are long but the easiest to see.
3. The easy ones.
4. The four cases of Adj with U. They save the most of all, so they go before the rest of parity.
5. The rest without parity.
6. Parity without W and O.
7. W and pairs of O without parity. They are hard to recognise.
8. Parity with W and O.

A lesson is a family of one to four cases: a case, its mirror image, and both with the layers swapped. From level 5 on the lessons go from the fewest moves plus slashes to the most. Known cases are skipped. The percentage of a lesson is how much it lowers the average; the first level leaves parity out of it.

$R$ and the break are estimates, not measurements. The order of the cases by difficulty follows [Andrew Nelson](http://andrewknelson.com/2012/03/25/square-1-permutation-recognition/) and the [Statue PLL guide](https://stachu.cubing.net/onelookpll/StatuePLL.pdf).

## Development

No dependencies, only Node.js:

```bash
node tools/build.js && node tools/test.js
```

| Path | Purpose |
|---|---|
| `src/math/` | the math, without any page code: `layers.js` (permutations), `cases.js`, `combos.js` (My combos), `roadmap.js` (Optimal learning), `setup.js` (practice setups), `time.js` (how times are written) |
| `src/ui/` | the page: `app.js` ties it together, one file per tab, `pictures.js` draws the diagrams, `store.js` keeps the ticks, `settings.js` is the settings menu, `share.js` makes the picture |
| `src/data/` | `cases.json` is what was read from Sarah Strong's sheet, `more-algs.json` has the algorithms of the other lists, `texts.js` has the texts in 9 languages |
| `src/page.html`, `src/style.css` | markup and styles |
| `tools/build.js` | checks everything and writes the site into `docs/` (one page per language, `sitemap.xml`, `llms.txt`) and `artifact/index.html`, a single file that works on its own |
| `tools/verify.js`, `tools/simulator.js` | check the algorithms on a simulated Square-1 |
| `tools/bundle.js` | joins the modules into one script |
| `tools/preview.js` | draws `docs/preview/`: the pictures messengers show for a link, the card of this repository and the screenshots above (needs Chrome) |
| `docs/` | the site as GitHub Pages serves it: a file here has the same path in its address |
| `docs/index.html`, `docs/<language>/index.html` | generated pages with all texts and cases in the HTML; the root address leads to the visitor's language |
| `docs/fonts/` | [Golos Text](https://github.com/googlefonts/golos-text), SIL Open Font License |
| `tools/indexnow.js` | tells Bing and Yandex that the pages have changed, run after publishing |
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

The [Square-1 EP Optimizer](https://mzrg.com/rubik/ep_optimizer.html) on mzrg.com came earlier: you enter the algorithms you know, and it finds the most common cases you cannot solve yet. No algorithms were taken from it.

The build runs every algorithm on a simulated Square-1, assigns it to the case it solves and leaves out those that solve none. The algorithm with the fewest moves is shown first; the others are folded under it, and picking one makes it the case's algorithm everywhere on the page.

The look is inspired by CubeZone.

Translations other than English could use a check by native speakers. Corrections to `src/data/texts.js` are welcome.

If the site helps you, you can [buy me a coffee on Ko-fi](https://ko-fi.com/mikhailov_al).

## License

The code is under the [MIT License](LICENSE). It does not cover the algorithm lists, which belong to the authors named in the credits, or the font in `docs/fonts/`, which has its own license, SIL OFL.
