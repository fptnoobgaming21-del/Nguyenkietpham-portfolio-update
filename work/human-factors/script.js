/* Human Factors case study: report page thumbnails (built when a section opens) and the image viewer. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dlg = $('#lightbox'), big = $('img', dlg);
  const open = (src, alt) => { big.src = src; big.alt = alt || ''; dlg.showModal(); };
  const bind = root => $$('.zoom', root).forEach(b => { if (b.dataset.bound) return; b.dataset.bound = 1; b.addEventListener('click', () => open(b.dataset.image, $('img', b)?.alt)); });
  bind(document);
  $('.close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  $$('.hf-pages').forEach(box => {
    const d = box.closest('details');
    const build = () => {
      if (box.childElementCount) return;
      box.dataset.pages.split(',').forEach(id => {
        const n = id.split('-p')[1], src = `assets/report/${id}.webp`, alt = `Team report, page ${n}, with highlights`;
        box.insertAdjacentHTML('beforeend', `<div><button class="zoom" data-image="${src}" aria-label="Enlarge report page ${n}"><img src="${src}" width="949" height="1228" alt="${alt}" loading="lazy"></button><span>Page ${n}</span></div>`);
      });
      bind(box);
    };
    d.addEventListener('toggle', () => d.open && build());
  });
})();
