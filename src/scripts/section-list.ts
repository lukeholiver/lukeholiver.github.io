// Bold the section you are reading in the side list.
const links = [...document.querySelectorAll<HTMLAnchorElement>('aside a:not(.here)')];
const sections = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);
let picked = -1;
const update = () => {
  // A section starts when its heading nears the top of the screen. Sections near the end of a page may never
  // get that high, so they start a little before the bottom instead, each with its own stretch of scrolling.
  let limit = document.documentElement.scrollHeight - innerHeight;
  const starts = sections.map((s) => s.getBoundingClientRect().top + scrollY - 180);
  for (let i = starts.length - 1; i >= 0; i--) starts[i] = limit = Math.min(starts[i], limit - 80);
  const now = picked >= 0 ? picked : Math.max(starts.findLastIndex((y) => y <= scrollY), 0);
  links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
if (links.length) {
  // A clicked section stays bold until the reader scrolls on.
  links.forEach((a, i) => a.addEventListener('click', () => { picked = i; update(); }));
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { picked = -1; }, { passive: true });
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
