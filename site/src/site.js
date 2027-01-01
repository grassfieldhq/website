// Grassfield website: the changing title, the desktop one can change, the phone cards, the copy buttons.
{
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const all = (s, r = document) => [...r.querySelectorAll(s)];

// The end of the title goes through its words once, then stays on the first. All of it takes less than five seconds: past that, WCAG 2.2.2
// asks for a way to stop it.
for (const b of all('.hero h1 b')) {
  const words = b.dataset.words.split('|');
  let i = 0;
  const next = () => {
    if (i >= words.length) return;
    b.classList.add('out');
    setTimeout(() => { i++; b.textContent = words[i % words.length]; b.classList.remove('out'); setTimeout(next, 1100); }, 330);
  };
  if (!still) setTimeout(next, 1000);
}

// The desktop: the moment of the day (the visitor's own hour first) and the form of the Dock.
const hour = new Date().getHours();
const now = hour < 6 || hour >= 21 ? 'night' : hour < 9 ? 'dawn' : hour < 18 ? 'day' : 'evening';
for (const live of all('.live')) {
  const desk = live.querySelector('.desk'), dock = live.querySelector('.dk');
  const set = (group, v) => {
    if (group === 'when') desk.className = 'desk ' + v; else dock.className = 'dk ' + v;
    all(`[data-${group}]`, live).forEach(x => x.setAttribute('aria-pressed', x.dataset[group] === v));
  };
  live.addEventListener('click', e => {
    const x = e.target.closest('button');
    if (x?.dataset.when) set('when', x.dataset.when);
    if (x?.dataset.dock) set('dock', x.dataset.dock);
  });
  set('when', now);
}

for (const box of all('.phone')) {
  const list = box.querySelector('.slide');
  const go = d => list.scrollBy({ left: d * (list.firstElementChild.offsetWidth + 22), behavior: still ? 'auto' : 'smooth' });
  all('.arr button', box).forEach((b, i) => b.addEventListener('click', () => go(i ? 1 : -1)));
  list.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
}

for (const b of all('.cmd button')) b.addEventListener('click', async () => {
  const code = b.parentNode.querySelector('code'), was = b.dataset.was ??= b.textContent;
  try { await navigator.clipboard.writeText(code.textContent.trim()); b.textContent = b.dataset.done; }
  catch { getSelection().selectAllChildren(code); b.textContent = b.dataset.hand; }
  setTimeout(() => b.textContent = was, 2200);
});

for (const d of all('.nav details')) {
  d.addEventListener('click', e => { if (e.target.closest('a')) d.open = false; });
  document.addEventListener('click', e => { if (!d.contains(e.target)) d.open = false; });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { d.open = false; d.firstElementChild.focus(); } });
}
}
