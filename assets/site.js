// 분야 거르기 · 그림 크게 보기 · 보관함 그림 넘겨 보기
(() => {
  // 핀터레스트식 격자: 품목 칩으로 거르고, 짧은 칸부터 채워 왼쪽→오른쪽 순서를 지킴, 40개씩 더 보기
  const grid = document.querySelector('.masonry');
  if (grid) {
    const chips = document.querySelectorAll('.filters .chip');
    const pins = [...grid.querySelectorAll('.pin')];
    const more = document.querySelector('.more'), STEP = 40;
    let f = 'all', shown = STEP, ncol = 0;
    const colsFor = w => w >= 1000 ? 4 : w >= 620 ? 3 : 2;
    const layout = force => {
      const n = colsFor(grid.clientWidth);
      if (!force && n === ncol) return;
      ncol = n;
      const list = pins.filter(p => f === 'all' || p.dataset.g === f);
      grid.classList.add('js');
      const cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'mcol'; return d; });
      pins.forEach(p => { p.hidden = true; });
      grid.replaceChildren(...cols);
      const hs = () => cols.map(c => c.offsetHeight);
      const put = p => { const h = hs(); let k = 0; for (let i = 1; i < n; i++) if (h[i] < h[k] - 0.5) k = i; cols[k].appendChild(p); p.hidden = false; };
      const used = new Set();
      if (list.length - shown <= 8) shown = list.length;   // 몇 개 안 남으면 다 보임
      // 12/21 BI·CI 처럼 칸 크기가 모두 같으면 바둑판처럼: 왼쪽→오른쪽으로 한 줄씩, 행 위끝이 가로로 맞음
      const r0 = list.length ? parseFloat(list[0].dataset.r) : 0;
      const even = list.length > 1 && list.every(p => Math.abs(parseFloat(p.dataset.r) - r0) < 0.01);
      grid.classList.toggle('even', even);
      if (even) {
        if (shown < list.length) shown = Math.min(list.length, Math.ceil(shown / n) * n);   // 끝 줄을 채움
        list.slice(0, shown).forEach((p, i) => { cols[i % n].appendChild(p); p.hidden = false; used.add(p); });
      } else list.slice(0, shown).forEach(p => { put(p); used.add(p); });
      // 칸 아래끝 맞추기: 가장 짧은 칸에, 뒤따르는 작업 중 빈 높이에 가장 잘 맞는 것을 넣음 (최대 12개)
      const gapPx = parseFloat(getComputedStyle(cols[0]).rowGap) || 0, cw = cols[0].clientWidth;
      const first = list.find(p => used.has(p));
      const txt = first ? first.offsetHeight - first.querySelector('.pin-img').offsetHeight + gapPx : 60;
      const est = p => cw * parseFloat(p.dataset.r) + txt;
      // 1) 칸 끝 차이 줄이기: 가장 짧은 칸에 차이를 가장 줄이는 뒤 작업을 넣거나(뒤 40개 중), 안 되면 가장 긴 칸 끝 작업을 다음 묶음으로 넘김
      const skip = new Set(), canTrim = list.length > used.size;
      for (let it = 0, added = 0; !even && it < 40; it++) {
        const h = hs(), mx = Math.max(...h), mn = Math.min(...h), k = h.indexOf(mn), gap = mx - mn;
        if (gap < 16) break;
        let best = null, bs = gap - 4;
        if (added < 20) list.filter(p => !used.has(p) && !skip.has(p)).slice(0, 40).forEach(p => {
          const nh = h.slice(); nh[k] += est(p); const s = Math.max(...nh) - Math.min(...nh);
          if (s < bs) { bs = s; best = p; } });
        if (best) { cols[k].appendChild(best); best.hidden = false; used.add(best); added++; continue; }
        const tk = h.indexOf(mx), last = cols[tk].lastElementChild;
        if (!canTrim || !last || cols[tk].children.length < 2) break;
        const nh = h.slice(); nh[tk] -= last.offsetHeight + gapPx;
        if (Math.max(...nh) - Math.min(...nh) >= gap) break;
        last.hidden = true; used.delete(last); skip.add(last); last.remove();
      }
      // 1-2) 칸 끝 작업끼리 옮기거나 맞바꿔 차이를 더 줄임
      const ph = p => p.offsetHeight + gapPx;
      for (let it = 0; !even && it < 30; it++) {
        const h = hs(), mx = Math.max(...h), sp = mx - Math.min(...h);
        if (sp < 8) break;
        let bestMove = null, bs = sp - 2;
        cols.forEach((ca, a) => cols.forEach((cb, b) => {
          if (a === b) return;
          const la = ca.lastElementChild, lb = cb.lastElementChild;
          if (la && ca.children.length > 1) {   // a 끝 작업을 b 로 옮김
            const nh = h.slice(); nh[a] -= ph(la); nh[b] += ph(la); const s = Math.max(...nh) - Math.min(...nh);
            if (s < bs) { bs = s; bestMove = () => cb.appendChild(la); }
          }
          if (la && lb && a < b) {                // a, b 끝 작업 맞바꿈
            const d = ph(la) - ph(lb), nh = h.slice(); nh[a] -= d; nh[b] += d; const s = Math.max(...nh) - Math.min(...nh);
            if (s < bs) { bs = s; bestMove = () => { ca.appendChild(lb); cb.appendChild(la); }; }
          }
        }));
        if (!bestMove) break;
        bestMove();
      }
      // 2) 남은 차이는 짧은 칸의 사이 간격에 고르게 나눠 아래끝을 맞춤 (간격은 20px 까지만 더 벌림)
      const h = hs(), mx = Math.max(...h);
      cols.forEach((c, i) => {
        const m = c.children.length - 1, ex = mx - h[i];
        c.style.rowGap = (!even && m > 0 && ex > 0) ? (gapPx + Math.min(ex / m, 20)) + 'px' : '';
      });
      // 더 보기 단추 위끝을 정수 px 에 (칸 간격이 소수라 글자가 1px 들쭉날쭉 반올림되는 것 막기)
      const mw = document.querySelector('.more-wrap');
      if (mw) { mw.style.marginTop = ''; const y = mw.getBoundingClientRect().top + scrollY, fr = y - Math.floor(y);
        if (fr > 0.001) mw.style.marginTop = (parseFloat(getComputedStyle(mw).marginTop) + 1 - fr) + 'px'; }
      shown = used.size;
      const left = list.length - shown;
      if (more) { more.hidden = left <= 0; more.querySelector('b').textContent = left > 0 ? left : ''; }
    };
    const apply = (g, push) => {
      f = g; shown = STEP;
      chips.forEach(c => { const on = c.dataset.f === g; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on); });
      layout(true);
      if (push) history.replaceState(null, '', g === 'all' ? location.pathname : '#' + g);
    };
    chips.forEach(c => c.addEventListener('click', () => {
      apply(c.dataset.f, true);
      const bar = document.querySelector('.fbar');
      const top = grid.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight + 68 + 24 : 90);
      if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
    }));
    if (more) more.addEventListener('click', () => { shown += STEP; layout(true); });
    const hs = location.hash.slice(1);
    apply([...chips].some(c => c.dataset.f === hs) ? hs : 'all', false);
    addEventListener('resize', () => layout(false));
  }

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
    if (!key) { say('양식 준비 중입니다. 숨고나 크몽으로 문의해 주세요.', 'err'); return; }
    var el = f.elements, name = el['name'].value.trim(), kind = el['kind'].value;
    var data = { access_key: key, subject: '[포트폴리오 문의] ' + kind + ' — ' + name,
      from_name: f.getAttribute('data-site') + ' 포트폴리오', name: name, email: el['email'].value.trim(),
      '문의 종류': kind, message: el['message'].value.trim(), botcheck: false };
    btn.disabled = true; say('보내는 중…');
    fetch('https://api.web3forms.com/submit', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.success) throw new Error(j.message || 'fail'); f.reset(); say('보냈습니다. 메일로 답장드리겠습니다.', 'ok'); })
      .catch(function () { say('보내지 못했습니다. 잠시 뒤 다시 보내 주시거나 숨고 · 크몽으로 문의해 주세요.', 'err'); })
      .then(function () { btn.disabled = false; });
  });
})();
