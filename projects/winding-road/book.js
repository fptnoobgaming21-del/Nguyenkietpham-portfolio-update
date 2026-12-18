/* Winding Road flipbook: 32 pages on 16 sheets. pos = number of sheets turned (0 = closed front cover, 16 = back cover). */
(() => {
  const N = 32, S = N / 2, $ = id => document.getElementById(id);
  const src = i => `pages/p${String(i + 1).padStart(2, '0')}.webp`;
  const book = $('wrBook'), sel = $('wrJump'), prev = $('wrPrev'), next = $('wrNext');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sheets = [];
  let pos = 0, busy = false;

  const label = p => p === 0 ? 'Front cover' : p === S ? 'Back cover' : `Pages ${2 * p}–${2 * p + 1}`;
  for (let i = 0; i < S; i++) {
    const leaf = document.createElement('div'); leaf.className = 'wr-sheet';
    for (let k = 0; k < 2; k++) {
      const f = document.createElement('div'); f.className = 'wr-face' + (k ? ' back' : '');
      f.dataset.dir = k ? -1 : 1; f.dataset.page = i * 2 + k;
      f.style.backgroundImage = `url(${src(i * 2 + k)})`;
      leaf.append(f);
    }
    book.append(leaf); sheets.push(leaf);
  }
  for (let p = 0; p <= S; p++) sel.add(new Option(label(p), p));

  // preload the pages near the current spread
  const seen = new Set();
  const preload = () => { for (let i = pos * 2 - 3; i <= pos * 2 + 4; i++) if (i >= 0 && i < N && !seen.has(i)) { seen.add(i); new Image().src = src(i); } };

  function render(active = -1) {
    book.style.transform = `translateX(${pos === 0 ? -25 : pos === S ? 25 : 0}%)`;
    sheets.forEach((el, i) => {
      el.style.zIndex = i === active ? 50 : i < pos ? i + 1 : 2 * S - i;
      el.classList.toggle('turned', i < pos);
      el.classList.toggle('vis', i === pos || i === pos - 1 || i === active);
      el.style.pointerEvents = i === pos || i === pos - 1 ? 'auto' : 'none';
    });
    sel.value = pos; prev.disabled = pos === 0; next.disabled = pos === S;
    book.setAttribute('aria-label', `Open book, ${label(pos).toLowerCase()} of 32 pages.`);
    preload();
  }
  function go(p) {
    if (busy || p < 0 || p > S || p === pos) { sel.value = pos; return; }
    const a = Math.min(pos, p), skip = Math.abs(pos - p) > 1;
    if (skip) sheets.forEach(e => e.style.transition = 'none');
    busy = true; pos = p; render(skip ? -1 : a);
    if (skip) { void book.offsetWidth; sheets.forEach(e => e.style.transition = ''); }
    setTimeout(() => { busy = false; render(); }, reduce || skip ? 0 : 820);
  }
  sel.onchange = () => go(+sel.value);
  prev.onclick = () => go(pos - 1);
  next.onclick = () => go(pos + 1);

  // click or swipe on the book
  const stage = book.parentElement; let start = null;
  stage.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY, +e.target.dataset.dir || 0]; });
  stage.addEventListener('pointercancel', () => start = null);
  stage.addEventListener('pointerup', e => {
    if (!start) return; const [x, y, d] = start; start = null; const dx = e.clientX - x;
    if (Math.abs(e.clientY - y) > Math.abs(dx) + 15) return;
    go(pos + (Math.abs(dx) > 28 ? -Math.sign(dx) : d));
  });

  // close-up viewer
  const dlg = $('wrDlg'), img = $('wrDlgImg'); let cur = 0;
  const show = i => { cur = Math.max(0, Math.min(N - 1, i)); img.src = src(cur); img.alt = `Page ${cur + 1} of ${N}`; $('wrDlgNum').textContent = `Page ${cur + 1} / ${N}`; $('wrDlgPrev').disabled = cur === 0; $('wrDlgNext').disabled = cur === N - 1; dlg.scrollTop = 0; };
  const open = i => { show(i); if (!dlg.open) dlg.showModal(); };
  $('wrZoom').onclick = () => open(pos === 0 ? 0 : 2 * pos - 1);
  $('wrDlgPrev').onclick = () => show(cur - 1);
  $('wrDlgNext').onclick = () => show(cur + 1);
  $('wrDlgClose').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => go(Math.ceil(cur / 2)));

  document.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (dlg.open) { e.preventDefault(); show(cur + d); return; }
    const r = book.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) { e.preventDefault(); go(pos + d); }
  });

  // all-pages grid
  const list = $('wrThumbs');
  for (let i = 0; i < N; i++) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `Open page ${i + 1}`);
    b.innerHTML = `<img src="pages/t${String(i + 1).padStart(2, '0')}.webp" width="340" height="440" alt="" loading="lazy"><span>${i === 0 ? 'Cover' : i === N - 1 ? 'Back' : 'p. ' + (i + 1)}</span>`;
    b.onclick = () => open(i);
    li.append(b); list.append(li);
  }
  render();
})();
