/* Course pages: image viewer and the simultaneous-contrast demo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const dlg = $('#lightbox');
  if (dlg) {
    const big = $('img', dlg);
    document.querySelectorAll('.zoom').forEach(b => b.addEventListener('click', () => { big.src = b.dataset.image; big.alt = $('img', b)?.alt || ''; dlg.showModal(); }));
    $('.close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }
  const join = $('#crJoin'), demo = $('.cr-demo');
  if (join && demo) join.addEventListener('click', () => {
    const on = demo.dataset.joined !== 'true';
    demo.dataset.joined = on; join.setAttribute('aria-pressed', on);
    join.textContent = on ? 'Separate them again' : 'Connect the squares';
  });
})();
