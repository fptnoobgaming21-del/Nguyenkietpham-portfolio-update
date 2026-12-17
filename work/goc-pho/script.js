/* Góc Phố case study: process tabs, lightbox, pass flips, LED looks and the logo construction drawing. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ── process stages ── */
  const stages = [
    ['01 / Fifty sketches', 'Go wide first.', 'Fifty quick thumbnails: wordmarks, monograms, stools, coffee filters, awnings and signs.', 'sketches-50.webp', 'Fifty pencil thumbnail sketches for the Góc Phố logo'],
    ['02 / Refine', 'Pick the ideas with a story.', 'I redrew the strongest directions bigger: the stacked sign, the stool, the shop awning and a GP monogram.', 'sketches-refined.webp', 'Refined pencil sketches of the strongest logo directions'],
    ['03 / Digital directions', 'Test them in black and white.', 'Twenty-plus directions set digitally in one colour, so shape had to carry each idea. The stacked shop sign read fastest and felt most like the street.', 'logo-explorations.webp', 'A sheet of black-and-white digital logo directions'],
    ['04 / Colour tests', 'One colour at a time.', 'I tested the sign stack in ink, blue, yellow, red and teal before giving every box its own colour.', 'colour-tests.webp', 'The sign-stack logo tested in single colours'],
    ['05 / Final draft', 'Settle the system.', 'The full street palette, one colour per sign box, plus a symbol sign with no letters for patterns and small sizes. The final V2 artwork then squared up every box so the three lockups share one module.', 'logo-draft.webp', 'Logo draft and symbol sign in the full palette']
  ];
  $$('[data-stage]').forEach(b => b.addEventListener('click', () => {
    const s = stages[+b.dataset.stage];
    $$('[data-stage]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    ['stage-label', 'stage-title', 'stage-copy'].forEach((id, i) => { document.getElementById(id).textContent = s[i]; });
    const im = $('#stage-image'); im.src = 'assets/' + s[3]; im.alt = s[4]; $('#stage-zoom').dataset.image = 'assets/' + s[3];
  }));

  /* ── lightbox ── */
  const dlg = $('#lightbox');
  $$('.zoom').forEach(b => b.addEventListener('click', () => { const i = $('img', dlg); i.src = b.dataset.image; i.alt = $('img', b).alt; dlg.showModal(); }));
  $('.close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ── passes flip ── */
  $$('.gp-flip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

  /* ── LED looks: play only while on screen ── */
  const led = $('#gpLed');
  if (led) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('[data-led]').forEach(b => b.addEventListener('click', () => {
      $$('[data-led]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const k = b.dataset.led; led.src = `assets/led/${k}-stage.mp4`; led.poster = `assets/led/${k}-stage.jpg`; if (!reduce) led.play().catch(() => {});
    }));
    if (!reduce && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? led.play().catch(() => {}) : led.pause()), { threshold: .35 }).observe(led);
    else led.controls = true;
  }

  /* ── logo construction drawing ── */
  const svg = $('#gpSvg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const C = { blue: '#2A3FD6', pink: '#FF4FA7', ink: '#182063', yellow: '#F4C52B' };
  const on = { faces: true, guides: true, dims: true, letter: false, tilt: false, clear: false, art: true };
  let G = null, cur = 'Compact';
  const r2 = v => Math.round(v * 100) / 100, frac = v => { const f = [[.5, '½'], [.25, '¼'], [.75, '¾'], [2 / 3, '⅔'], [1 / 3, '⅓'], [.8, '⅘'], [.9, '0.9']]; const m = f.find(([a]) => Math.abs(v - a) < .035); return m ? m[1] : r2(v); };

  function el(tag, at, parent) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  const B = n => G[cur].blocks.find(b => b.n === n);
  const vh = b => ((b.q[3][1] - b.q[0][1]) + (b.q[2][1] - b.q[1][1])) / 2; // vertical face height
  const fw = b => b.q[1][0] - b.q[0][0];

  function draw() {
    const L = G[cur], bl = L.blocks, g0 = B('G');
    const x = cur === 'Signature' ? bl.reduce((s, b) => s + fw(b), 0) / bl.length : fw(g0);
    const pad = x * .62, [bx0, by0, bx1, by1] = L.bbox;
    const vb = [bx0 - pad, by0 - pad, bx1 - bx0 + 2 * pad, by1 - by0 + 2 * pad];
    svg.innerHTML = `<title id="gpSvgTitle">Construction drawing of the ${cur.toLowerCase()} logo</title>`;
    svg.setAttribute('viewBox', vb.join(' '));
    const sw = x * (cur === 'Horizontal' ? .009 : .006), fs = x * (cur === 'Horizontal' ? .2 : .13);
    svg.closest('.gp-grid').classList.toggle('is-wide', cur === 'Horizontal');
    // grid paper, minor = x/4, locked to the G face
    const defs = el('defs', {}, svg), step = x / 4;
    const pat = el('pattern', { id: 'gpPaper', width: step, height: step, patternUnits: 'userSpaceOnUse', x: g0.q[0][0], y: g0.q[1][1] }, defs);
    el('path', { d: `M ${step} 0 L 0 0 0 ${step}`, fill: 'none', stroke: C.blue, 'stroke-opacity': .16, 'stroke-width': sw * .7 }, pat);
    const lay = n => el('g', { 'data-l': n, style: on[n] === false ? 'display:none' : '' }, svg);
    const paper = lay('guides'); el('rect', { x: vb[0], y: vb[1], width: vb[2], height: vb[3], fill: 'url(#gpPaper)' }, paper);
    el('image', { href: `assets/logo/${cur.toLowerCase()}.webp`, x: 0, y: 0, width: L.size[0], height: L.size[1], opacity: on.art ? 1 : .16, id: 'gpArt' }, svg);

    // guides
    const gd = lay('guides'), dash = `${x * .03} ${x * .02}`;
    const xs = [...new Set(bl.flatMap(b => [b.q[0][0], b.q[1][0]]).map(v => Math.round(v / 6) * 6))];
    const ys = [...new Set(bl.flatMap(b => [b.q[0][1], b.q[3][1]]).map(v => Math.round(v / 10) * 10))];
    xs.forEach(v => el('line', { x1: v, y1: vb[1], x2: v, y2: vb[1] + vb[3], stroke: C.pink, 'stroke-width': sw, 'stroke-dasharray': dash, opacity: .7 }, gd));
    if (cur !== 'Signature') ys.forEach(v => el('line', { x1: vb[0], y1: v, x2: vb[0] + vb[2], y2: v, stroke: C.pink, 'stroke-width': sw, 'stroke-dasharray': dash, opacity: .7 }, gd));

    // faces
    const fc = lay('faces');
    bl.forEach(b => {
      el('polygon', { points: b.q.map(p => p.join(',')).join(' '), fill: C.blue, 'fill-opacity': on.art ? .08 : .12, stroke: C.blue, 'stroke-width': sw * 1.6 }, fc);
      b.q.forEach(p => el('circle', { cx: p[0], cy: p[1], r: sw * 3, fill: '#fff', stroke: C.blue, 'stroke-width': sw }, fc));
    });

    // label pill
    function pill(g, cx, cy, t, col = C.pink) {
      const w = fs * (.42 + .52 * String(t).length), h = fs * 1.25;
      el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h * .22, fill: col }, g);
      const tx = el('text', { x: cx, y: cy + fs * .36, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': 750, fill: '#fff', 'font-stretch': '80%' }, g); tx.textContent = t;
    }
    function dim(g, x1, y1, x2, y2, t, col = C.pink) {
      const tk = x * .04, vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
      el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': sw * 2 }, g);
      [[x1, y1], [x2, y2]].forEach(([a, c]) => el('line', Object.assign(vert ? { x1: a - tk, y1: c, x2: a + tk, y2: c } : { x1: a, y1: c - tk, x2: a, y2: c + tk }, { stroke: col, 'stroke-width': sw * 2 }), g));
      pill(g, (x1 + x2) / 2, (y1 + y2) / 2, t, col);
    }

    // measurements
    const dm = lay('dims'), off = x * .16;
    const top = b => Math.min(b.q[0][1], b.q[1][1]);
    dim(dm, g0.q[0][0], top(g0) - off, g0.q[1][0], top(g0) - off, 'x');
    const spec = [];
    if (cur === 'Compact') {
      const o = B('O-acute'), c = B('C'), o2 = B('O-final'), my = (g0.q[1][1] + g0.q[2][1]) / 2;
      dim(dm, g0.q[0][0] - off, g0.q[0][1], g0.q[0][0] - off, g0.q[3][1], 'x');
      const gut = (o.q[0][0] - g0.q[1][0]) / x, gy = g0.q[2][1] + x * .2; dim(dm, g0.q[1][0], gy, o.q[0][0], gy, r2(gut) + 'x', C.blue);
      const rail = (o2.q[1][1] - c.q[2][1]) / x; dim(dm, c.q[1][0] + off, c.q[2][1], c.q[1][0] + off, o2.q[1][1], frac(rail) + 'x', C.blue);
      spec.push(['Module', `<b>x</b> = one sign face, ${Math.round(x)} px in the master file`], ['Face', `<b>x × ${Math.abs(vh(g0) / x - 1) < .02 ? '' : r2(vh(g0) / x)}x</b>, a square slanted ${g0.ang}°`], ['Grid', `<b>3 × 2</b> boxes, gutter <b>${r2(gut)}x</b>`], ['Rows', `hung <b>${frac(rail)}x</b> apart on two rails`]);
    } else if (cur === 'Horizontal') {
      const o = B('O-acute'), c = B('C'), p = B('P'), my = (g0.q[1][1] + g0.q[2][1]) / 2;
      const hr = vh(g0) / x; dim(dm, g0.q[0][0] - off * 1.9, g0.q[0][1], g0.q[0][0] - off * 1.9, g0.q[3][1], r2(hr) + 'x');
      const gut = (o.q[0][0] - g0.q[1][0]) / x, gy = g0.q[3][1] + x * .2; dim(dm, g0.q[1][0], gy, o.q[0][0], gy, r2(gut) + 'x', C.blue);
      const ws = (p.q[0][0] - c.q[1][0]) / x; const wy = (c.q[1][1] + c.q[2][1]) / 2 + x * .1; dim(dm, c.q[1][0], wy, p.q[0][0], wy, frac(ws) + 'x', C.blue);
      const pw = fw(p) / x; dim(dm, p.q[0][0], top(p) - off, p.q[1][0], top(p) - off, frac(pw) + 'x');
      spec.push(['Module', `<b>x</b> = the G face, ${Math.round(x)} px`], ['Faces', `GÓC boxes <b>x × ${r2(hr)}x</b>; PHỐ boxes are narrower, <b>${frac(pw)}x</b>`], ['Spacing', `gutter <b>${r2(gut)}x</b>, word space <b>${frac(ws)}x</b> (${r2(ws)}x)`], ['Slant', `every face rises the same height, so GÓC sits at ${g0.ang}° and the narrower PHỐ at ${p.ang}°`]);
    } else {
      const o = B('O-acute'), angs = bl.map(b => b.ang), mn = Math.min(...angs), mx = Math.max(...angs);
      const st = (o.q[0][0] - g0.q[0][0]) / x, sy = by1 + x * .2;
      dim(dm, g0.q[0][0], sy, o.q[0][0], sy, frac(st) + 'x', C.blue);
      const ws = bl.map(fw); spec.push(['Module', `<b>x</b> ≈ ${Math.round(x)} px, the average face; boxes range ${Math.min(...ws)}–${Math.max(...ws)} px`], ['Stack', `six signs alternate left and right, staggered <b>${frac(st)}x</b>`], ['Swing', `each sign hangs at its own angle, <b>${Math.round(mn)}–${Math.round(mx)}°</b>, so the stack looks hand-hung`], ['Props', 'pole, wire, brackets, lamp and awning complete the street corner']);
    }

    // letter height (P letter)
    const lt = lay('letter'), p = B('P');
    if (p.L) {
      const [lx, ly, lw, lh] = p.L, rr = lh / vh(p);
      el('rect', { x: lx, y: ly, width: lw, height: lh, fill: C.yellow, 'fill-opacity': .45, stroke: C.ink, 'stroke-width': sw * 1.5 }, lt);
      dim(lt, lx + lw + x * .1, ly, lx + lw + x * .1, ly + lh, (Math.abs(rr - .8) < .04 ? '⅘' : r2(rr)) + ' h', C.ink);
      spec.push(['Letter', `cap height <b>${r2(rr)}</b> of the face${Math.abs(rr - .8) < .04 ? ', about ⅘' : ''}`]);
    }

    // tilt and bolts
    const tl = lay('tilt');
    bl.forEach((b, i) => {
      if (cur !== 'Signature' && i > 0) return;
      const [ax, ay] = b.q[0], len = fw(b) * .62, a = b.ang * Math.PI / 180, R = len * .78;
      el('line', { x1: ax, y1: ay, x2: ax + len, y2: ay, stroke: C.pink, 'stroke-width': sw * 2, 'stroke-dasharray': dash }, tl);
      el('path', { d: `M ${ax + R} ${ay} A ${R} ${R} 0 0 0 ${ax + R * Math.cos(a)} ${ay - R * Math.sin(a)}`, fill: 'none', stroke: C.pink, 'stroke-width': sw * 3 }, tl);
      pill(tl, ax + R * .5, ay + fs * 1.05, b.ang + '°');
    });
    let nb = 0, bd = 0; bl.forEach(b => b.bolts.forEach(([cx, cy, d]) => { nb++; bd += d; el('circle', { cx, cy, r: d * .9, fill: 'none', stroke: C.pink, 'stroke-width': sw * 2.4 }, tl); }));
    spec.push(['Bolts', `<b>${nb / bl.length}</b> per box, Ø ≈ <b>${r2(bd / nb / x)}x</b>`]);

    // clear space ½x
    const cl = lay('clear'), h = x / 2;
    el('rect', { x: bx0 - h, y: by0 - h, width: bx1 - bx0 + 2 * h, height: by1 - by0 + 2 * h, fill: 'none', stroke: C.ink, 'stroke-width': sw * 2.4, 'stroke-dasharray': dash }, cl);
    el('rect', { x: bx0, y: by0, width: bx1 - bx0, height: by1 - by0, fill: 'none', stroke: C.ink, 'stroke-width': sw, opacity: .5 }, cl);
    dim(cl, bx0 - h, by0 + (by1 - by0) * .88, bx0, by0 + (by1 - by0) * .88, '½x', C.ink);
    dim(cl, (bx0 + bx1) / 2, by0 - h, (bx0 + bx1) / 2, by0, '½x', C.ink);
    spec.push(['Clear space', '<b>½x</b> on every side, measured from the outermost part']);

    $('#gpName').textContent = cur;
    $('#gpUse').textContent = { Compact: 'The default. Avatars, the website header, tees, the fan, anywhere close to square.', Signature: 'The hero lockup. Poster, program cover and the promo end card.', Horizontal: 'Wide and short spaces: tickets, banners, the stage header and the site navigation.' }[cur];
    $('#gpSpec').innerHTML = spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  }

  $$('[data-lock]').forEach(b => b.addEventListener('click', () => {
    cur = b.dataset.lock;
    $$('[data-lock]').forEach(x => { x.setAttribute('aria-selected', String(x === b)); x.setAttribute('aria-pressed', String(x === b)); });
    draw();
  }));
  $$('[data-layer]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.layer; on[k] = !on[k]; b.setAttribute('aria-pressed', String(on[k]));
    if (k === 'art') { const a = $('#gpArt'); if (a) a.setAttribute('opacity', on.art ? 1 : .16); return; }
    $$(`[data-l="${k}"]`, svg).forEach(g => { g.style.display = on[k] ? '' : 'none'; });
  }));
  fetch('assets/logo/geometry.json').then(r => r.json()).then(j => { G = j; draw(); });
})();
