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
  function snap() {
    document.querySelectorAll('section, main, footer').forEach(function (s) {
      s.style.marginTop = '';
      var t = s.getBoundingClientRect().top + window.scrollY, f = t - Math.floor(t);
      if (f > 0.001) s.style.marginTop = (1 - f) + 'px';
    });
    // 문의 순서 목록: 행 높이를 짝수 정수로 (선 1px + 위 18.5 + 내용 48 이 정수 자리에 오게), 남는 것은 설명 아래 간격으로
    var ol = document.querySelector('.cf-steps'), lead = document.querySelector('.contact-lead');
    if (ol && lead) {
      lead.style.marginBottom = '';
      if (getComputedStyle(ol).flexGrow !== '0') {
        var r0 = ol.getBoundingClientRect(), top = r0.top + window.scrollY;
        var fr = Math.ceil(top - 0.001) - top, H1 = r0.height - fr;
        var r = Math.floor(H1) % 6 + (H1 - Math.floor(H1));
        lead.style.marginBottom = (32 + fr + r) + 'px';
      }
    }
  }
  var tm;
  function later() { clearTimeout(tm); tm = setTimeout(snap, 60); }
  snap();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
  window.addEventListener('load', snap);
  window.addEventListener('resize', later);
  if ('ResizeObserver' in window) new ResizeObserver(later).observe(document.body);  // 그림이 늦게 들어와 높이가 바뀌어도 다시 맞춤
})();

// 문의 양식: Web3Forms 로 보내 메일로 받음 (키 없으면 준비 중 안내)
(function () {
  var f = document.querySelector('.cf');
  if (!f) return;
  var msg = f.querySelector('.cf-msg'), btn = f.querySelector('.cf-send');
  function say(t, k) { msg.textContent = t; msg.className = 'cf-msg' + (k ? ' is-' + k : ''); }
  function wrapOf(el) { return el.closest('.cf-f') || el.closest('.cf-agree'); }
  f.addEventListener('input', function (ev) { var w = wrapOf(ev.target); if (w) w.classList.remove('is-bad'); });
  f.addEventListener('change', function (ev) { var w = wrapOf(ev.target); if (w) w.classList.remove('is-bad'); });
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (f.elements['botcheck'].checked) return;
    var bad = null;
    [].forEach.call(f.querySelectorAll('[required]'), function (el) {
      var ok = el.type === 'checkbox' ? el.checked : (el.value.trim() !== '' && el.checkValidity());
      var w = wrapOf(el); if (w) w.classList.toggle('is-bad', !ok);
      if (!ok && !bad) bad = el;
    });
    if (bad) {
      say(bad.name === 'agree' ? '개인정보를 받는 데 동의해 주세요.' :
          (bad.type === 'email' && bad.value.trim() ? '이메일 주소를 다시 확인해 주세요.' : '빈 칸을 채워 주세요.'), 'err');
      bad.focus(); return;
    }
    var key = f.getAttribute('data-key');
    if (!key) { say('양식을 준비하고 있어요. 지금은 숨고나 크몽으로 문의해 주세요.', 'err'); return; }
    var el = f.elements, name = el['name'].value.trim(), kind = el['kind'].value;
    var data = { access_key: key, subject: '[포트폴리오 문의] ' + kind + ' — ' + name,
      from_name: f.getAttribute('data-site') + ' 포트폴리오', name: name, email: el['email'].value.trim(),
      '문의 종류': kind, message: el['message'].value.trim(), botcheck: false };
    btn.disabled = true; say('보내는 중이에요…');
    fetch('https://api.web3forms.com/submit', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.success) throw new Error(j.message || 'fail'); f.reset(); say('보냈어요. 메일로 답장드릴게요.', 'ok'); })
      .catch(function () { say('보내지 못했어요. 잠시 뒤 다시 해 주시거나 숨고·크몽으로 문의해 주세요.', 'err'); })
      .then(function () { btn.disabled = false; });
  });
})();
