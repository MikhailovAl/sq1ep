// The area behind the page shows when it is pulled past its end, and some browsers color their toolbar like it:
// yellow like the header at the top, the color of the page further down
const paintEdges = () => {
  const header = document.querySelector('header'), end = document.documentElement.scrollHeight - innerHeight;
  const down = scrollY >= header.offsetHeight || (end > 1 && scrollY >= end - 1);
  document.documentElement.classList.toggle('down', down);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(down ? document.body : header).backgroundColor);
};

export const setupEdges = () => {
  paintEdges();
  for (const event of ['scroll', 'resize']) addEventListener(event, paintEdges, { passive: true });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintEdges);
};
