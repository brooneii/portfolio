// 분야 거르기 · 그림 크게 보기 · 보관함 그림 넘겨 보기
(() => {
  const chips = document.querySelectorAll('.filters .chip');
  const cards = document.querySelectorAll('.grid .card, .agrid .acard');
  const apply = f => {
    chips.forEach(c => { const on = c.dataset.f === f; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
    cards.forEach(c => { c.hidden = !(f === 'all' || c.dataset.g === f); });
  };
  chips.forEach(c => c.addEventListener('click', () => apply(c.dataset.f)));

  const lb = document.querySelector('.lb');
  if (lb) {
    const img = lb.querySelector('img');
    document.querySelectorAll('.zoom').forEach(b => b.addEventListener('click', () => {
      img.src = b.dataset.src; img.alt = b.querySelector('img').alt; lb.showModal();
    }));
    lb.addEventListener('click', e => { if (e.target !== img) lb.close(); });
  }

  const gal = document.querySelector('.gal');
  if (gal) {
    const img = gal.querySelector('img'), tt = gal.querySelector('figcaption b'), sub = gal.querySelector('figcaption span');
    const prev = gal.querySelector('.gal-p'), next = gal.querySelector('.gal-n');
    let cur = null, k = 0;
    const show = () => {
      const srcs = cur.dataset.imgs.split(','), caps = cur.dataset.caps.split('|');
      k = (k + srcs.length) % srcs.length;
      img.src = cur.dataset.base + srcs[k];
      img.alt = `${cur.dataset.t} ${caps[k]}`;
      tt.textContent = cur.dataset.t;
      sub.textContent = `${cur.dataset.m} · ${caps[k]}` + (srcs.length > 1 ? ` (${k + 1}/${srcs.length})` : '');
      prev.hidden = next.hidden = srcs.length < 2;
    };
    document.querySelectorAll('.abtn').forEach(b => b.addEventListener('click', () => { cur = b; k = 0; show(); gal.showModal(); }));
    prev.addEventListener('click', e => { e.stopPropagation(); k--; show(); });
    next.addEventListener('click', e => { e.stopPropagation(); k++; show(); });
    gal.addEventListener('click', e => { if (e.target === gal || e.target.classList.contains('gal-x') || e.target.tagName === 'FIGURE') gal.close(); });
    gal.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { k--; show(); }
      if (e.key === 'ArrowRight') { k++; show(); }
    });
  }
})();

// 구역 위끝을 정수 px 에 맞춤 — 위 구역의 소수 높이 때문에 글자가 1px 씩 들쭉날쭉 반올림되는 것 막기
(function () {
  if (!document.querySelector('.hero')) return;  // 첫 화면만 (다른 쪽은 이미 맞춰 둠)
  function snap() {
    document.querySelectorAll('section, main, footer').forEach(function (s) {
      s.style.marginTop = '';
      var t = s.getBoundingClientRect().top + window.scrollY, f = t - Math.floor(t);
      if (f > 0.001) s.style.marginTop = (1 - f) + 'px';
    });
  }
  var tm;
  function later() { clearTimeout(tm); tm = setTimeout(snap, 60); }
  snap();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
  window.addEventListener('load', snap);
  window.addEventListener('resize', later);
})();
