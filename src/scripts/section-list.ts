// Bold the section you are reading in the side list.
const links = [...document.querySelectorAll<HTMLAnchorElement>('aside a')];
const sections = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);
const update = () => {
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let now = sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.3);
  if (atEnd) now = sections.length - 1;
  links.forEach((a, i) => (i === Math.max(now, 0) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
if (links.length) {
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}
