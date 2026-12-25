// One layer of the puzzle is a permutation p of its four edges: the edge at position i has to go to p[i].
// Positions run clockwise in the picture: 0 top, 1 right, 2 bottom, 3 left.
const HOME = [{ B: 0, O: 1, G: 2, R: 3 }, { G: 0, O: 1, B: 2, R: 3 }];
const QUARTERS = [0, 1, 2, 3];

// colors: the edges as they stand now, e.g. 'BGOR'; side: 0 top layer, 1 bottom layer
export const layerFromColors = (colors, side) => [...colors].map(x => HOME[side][x]);

export const turnLayer = (p, quarters) => {
  const out = [];
  p.forEach((to, i) => out[(i + quarters) % 4] = (to + quarters) % 4);
  return out;
};

// What is left of layer p after an algorithm made for layer a
export const applyToLayer = (p, a) => {
  const out = [];
  p.forEach((to, i) => out[a[i]] = to);
  return out;
};

// The same name for all four views of a layer
export const canonical = p => QUARTERS.map(k => turnLayer(p, k).join('')).sort()[0];

// How many of the 24 edge orders look like this layer: 1, 2 or 4
export const viewCount = p => new Set(QUARTERS.map(k => turnLayer(p, k).join())).size;

// Quarter turns that make layer p equal to layer q
export const quartersBetween = (p, q) => QUARTERS.find(k => turnLayer(p, k).join() === q.join());

// Edges that move, as cycles of positions; a cycle starts at the right edge, as on CubeZone
export const cyclesOf = p => {
  const seen = {}, out = [];
  for (const start of [1, 2, 3, 0]) {
    if (seen[start] || p[start] === start) continue;
    const cycle = [];
    for (let at = start; !seen[at]; at = p[at]) { seen[at] = true; cycle.push(at); }
    out.push(cycle);
  }
  return out;
};

export const swapCount = p => cyclesOf(p).reduce((n, cycle) => n + cycle.length - 1, 0);
