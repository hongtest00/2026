/* 말 많던 2026 */
(async () => {
  'use strict';
  const INK = '#15110F',
    PAPER = '#F3F5F1',
    RED = '#C8281E',
    CREAM = '#EDE3C8';
  const M = window.MONTHS,
    $ = (s, r = document) => r.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstChild;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* 한 글자짜리 꾸밈말이 줄 끝에 홀로 남지 않게 뒷말과 묶는다 */
  const tie = (s) =>
    esc(s)
      .replace(/(^|\s)(한|두|세|안|못|그|이|왜|더|다|첫|제일|온) /g, '$1$2\u00a0')
      .replace(/ (건|게|걸|줄|수|때|뒤)(?=[\s,.!?]|$)/g, '\u00a0$1');

  /* ---------- 색 ---------- */
  const lum = (h) => {
    const v = [1, 3, 5].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  /* 포인트 색 면 위에 올릴 글자색. 4.5를 못 넘으면 null */
  const onColor = (bg) => {
    const c = ratio(bg, INK) > ratio(bg, PAPER) ? INK : PAPER;
    return ratio(bg, c) >= 4.5 ? c : null;
  };

  const lite = document.documentElement.classList.contains('lite'); // 휴대폰: 가볍게 그린다

  /* ---------- 말 ---------- */
  $('#defs').innerHTML = '<defs>' + HORSES.map((s, i) => `<g id="h${i + 1}">${s}</g>`).join('') + '</defs>';
  const horse = (n, cls = '') =>
    `<svg class="horse ${cls}" viewBox="0 0 600 400" aria-hidden="true" focusable="false"><use class="o1" href="#h${n}"/><use class="o2" href="#h${n}"/><use href="#h${n}"/></svg>`;
  const pose = (svg, n) => {
    if (svg._n === n) return;
    svg._n = n;
    for (const u of svg.children) if (u.tagName === 'use') u.setAttribute('href', '#h' + n);
  };
  const shade = (n) => HORSES[n - 1].replace(/fill="[^"]*"/g, 'fill="currentColor"');

  /* ---------- 자개 ---------- */
  const nj = (m, cls) => `<div class="nj nj${m} ${cls}" aria-hidden="true"><i><b></b></i></div>`;
  const pic = (m, k) =>
    `<img class="pic" src="assets/cards/c${String(m).padStart(2, '0')}-${k + 1}.svg" alt="" width="260" height="260" loading="lazy" decoding="async">`;

  /* ---------- 월 화면 ---------- */
  const year = $('#year');
  M.forEach((m, i) => {
    const on = onColor(m.accent),
      L = { 가: 1, 나: 2, 다: 3 }[m.layout],
      tilt = [-2.2, 1.6, -1, 2.4, -1.8];
    const cards = m.cards
      .map((c, k) => {
        const ac = L === 3 && on && k % 2 === 0;
        return `<li${ac ? ' class="ac"' : ''} style="--r:${tilt[k]}deg">${pic(m.month, k)}<div class="txt"><h4>${esc(c.name)}</h4><p class="when">${esc(c.when)}</p><p>${tie(c.copy)}</p></div></li>`;
      })
      .join('');
    const hero = `<div class="hero"><div class="mirror${[2, 5, 8, 10].includes(m.month) ? ' clip' : ''}"><img src="${m.hero.art}" alt="" width="480" height="480" loading="lazy" decoding="async"></div><div>
      <h3>${esc(m.hero.name)}</h3><p class="when">${esc(m.hero.when)}</p><p class="copy">${tie(m.hero.copy)}</p>${m.hero.stat ? `<p class="stat">${esc(m.hero.stat)}</p>` : ''}</div></div>`;
    year.append(
      el(`<section class="month L${L}${m.month > 9 ? ' two' : ''}" id="m${m.month}" data-m="${m.month}" aria-labelledby="t${m.month}" tabindex="-1"
    style="--bg:${m.bg};--fg:${m.text};--ac:${on ? m.accent : INK};--on:${on || PAPER}">${nj(m.month, 'top')}${nj(m.month, 'bot')}<div class="in">
      <header class="m-head"><p class="m-num">${m.month}월</p>${horse(m.horse, m.month === 7 ? 'flip' : '')}</header>
      <h2 class="m-line" id="t${m.month}">${tie(m.headline)}</h2>
      <div class="body">${hero}<ul class="cards">${cards}</ul></div>
      <div class="ask" role="group" aria-labelledby="q${m.month}"><h3 id="q${m.month}">${tie(m.question)}</h3>
        <div class="ans"><button type="button" data-v="O" aria-pressed="false">나도</button><button type="button" data-v="X" aria-pressed="false">난 아님</button></div>
        <p class="ans-log" role="status"></p><a class="back" href="#receipt" hidden>영수증으로 돌아가기</a></div>
    </div></section>`),
    );
    year.append(
      i < 11
        ? el(
            `<section class="run" data-from="${m.month}" data-to="${m.month + 1}" aria-hidden="true"><div class="stage"><div class="wipe wipe-r"></div></div></section>`,
          )
        : el(`<section class="run finale" data-from="12" aria-hidden="true"><div class="stage"></div></section>`),
    );
  });

  /* ---------- 답과 영수증 ---------- */
  const KEY = 'mal-2026';
  let ans = {};
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && typeof v === 'object' && !Array.isArray(v)) ans = v;
  } catch (e) {
    /* 저장을 막아 둔 브라우저 */
  }
  const store = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ans));
    } catch (e) {
      /* 이번 방문에만 유지 */
    }
  };
  const mark = (n) => (ans[n] === 'O' ? 'O' : ans[n] === 'X' ? 'X' : '미신고');
  const score = () => M.filter((m) => ans[m.month] === 'O').length;
  const verdict = (n) =>
    !M.some((m) => ans[m.month])
      ? '신고가 없어 판정 보류함'
      : !n
        ? '유행은 안 탔지만 마음은 편했음'
        : n <= 3
          ? '유행은 덜 탔지만 마음은 편했음'
          : n <= 7
            ? '재밌는 것만 골라 탐'
            : n <= 10
              ? '유행을 등에 태우고 달림'
              : '사실상 적토마';

  function paintAnswers(changed) {
    M.forEach((m) => {
      const box = $('#m' + m.month);
      box.querySelectorAll('.ans button').forEach((b) => b.setAttribute('aria-pressed', String(ans[m.month] === b.dataset.v)));
      if (changed === undefined || changed === m.month)
        $('.ans-log', box).textContent = ans[m.month] ? `영수증에 찍힘: ${m.receipt} ${ans[m.month]}` : '';
    });
    $('#rows').innerHTML = M.map(
      (m) =>
        `<li><span class="n">${String(m.month).padStart(2, '0')}</span><span>${esc(m.receipt)}</span><span class="v">${ans[m.month] ? mark(m.month) : `<a href="#q${m.month}" aria-label="미신고, ${m.month}월 질문에 답하러 가기">미신고</a>`}</span></li>`,
    ).join('');
    $('#count').textContent = `${score()} / 12`;
    $('#verdict').textContent = verdict(score());
    const left = M.filter((m) => !ans[m.month]).length;
    $('#todo').textContent = left ? `미신고가 ${left}건 있습니다. 누르면 그 달 질문으로 돌아갑니다.` : '';
  }
  year.addEventListener('click', (e) => {
    const b = e.target.closest('.ans button');
    if (!b) return;
    const n = +b.closest('.month').dataset.m;
    if (ans[n] === b.dataset.v) delete ans[n];
    else ans[n] = b.dataset.v;
    store();
    paintAnswers(n);
    const back = $('.back', b.closest('.ask'));
    back.hidden = back.dataset.from !== 'receipt';
  });
  paintAnswers();

  /* ---------- 출처 ---------- */
  const link = (s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`;
  const src = (t, items) =>
    `<section><h3>${t}</h3><ul>${items.map((x) => `<li>${esc(x.name)}: ${x.links.map(link).join(', ')}</li>`).join('')}</ul></section>`;
  $('#sources').innerHTML =
    M.map((m) => src(m.month + '월', m.sources)).join('') + src('올해의 밈', [{ name: '딸깍', links: MEME_SOURCES }]);

  /* ---------- 이동 ---------- */
  const go = (id) => {
    const t = document.getElementById(id);
    if (!t) return;
    if (id[0] === 'q') {
      const ask = t.parentNode;
      ask.scrollIntoView({ block: 'center' });
      $('.back', ask).dataset.from = 'receipt';
      $('button', ask).focus({ preventScroll: true });
      return;
    }
    t.scrollIntoView({ behavior: 'auto', block: 'start' });
    if (t.tabIndex === -1) t.focus({ preventScroll: true });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#m"],a[href^="#q"],a[href="#receipt"]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute('href').slice(1));
    toggleJump(false);
  });
  const list = $('#jump-list'),
    jbtn = $('#jump-btn');
  list.innerHTML =
    M.map((m) => `<a href="#m${m.month}" style="--c:${m.bg};--c-fg:${m.text}">${m.month}월</a>`).join('') +
    '<a href="#receipt">영수증</a>';
  function toggleJump(open) {
    list.hidden = !open;
    jbtn.setAttribute('aria-expanded', String(open));
  }
  jbtn.addEventListener('click', () => toggleJump(list.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !list.hidden) {
      toggleJump(false);
      jbtn.focus();
    }
  });
  $('#jump').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) toggleJump(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#jump')) toggleJump(false);
  });

  const key = $('#key');
  key.addEventListener('click', () => {
    key.classList.add('down');
    setTimeout(() => {
      key.classList.remove('down');
      $('#receipt').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      if (!calm)
        gsap.fromTo(
          '#paper',
          { clipPath: 'inset(0 0 100% 0)', y: -30 },
          { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.3, ease: 'steps(14)', clearProps: 'all' },
        );
    }, 130);
  });
  /* 실수로 지우지 않게 두 번 눌러야 지운다 */
  const reset = $('#reset'),
    resetText = reset.textContent;
  let armed = 0;
  const disarm = () => {
    clearTimeout(armed);
    armed = 0;
    reset.textContent = resetText;
    $('#save-msg').textContent = '';
  };
  reset.addEventListener('click', () => {
    if (!armed) {
      reset.textContent = '한 번 더 누르기';
      $('#save-msg').textContent = '한 번 더 누르면 답이 모두 지워집니다';
      armed = setTimeout(disarm, 8000);
      return;
    }
    disarm();
    ans = {};
    store();
    paintAnswers();
    document.querySelectorAll('.back').forEach((n) => {
      n.hidden = true;
      delete n.dataset.from;
    });
    scrollTo(0, 0);
    $('#cover').focus({ preventScroll: true });
    $('#jump-now').textContent = '1월';
  });

  /* ---------- 영수증 이미지 ---------- */
  /* 말은 이미지로 바꾸지 않고 선을 바로 그린다. SVG 이미지를 거치면 저장을 막는 브라우저가 있다 */
  const drawHorse = (g, n, x, y, w) => {
    const parts = [...el(`<svg>${HORSES[n - 1]}</svg>`).children].map((e) => {
      const at = (k) => +e.getAttribute(k);
      let p;
      if (e.tagName === 'circle') {
        p = new Path2D();
        p.arc(at('cx'), at('cy'), at('r'), 0, Math.PI * 2);
      } else p = new Path2D(e.getAttribute('d'));
      return [p, e.getAttribute('fill')];
    });
    g.save();
    g.translate(x, y);
    g.scale(w / 600, w / 600);
    g.translate(0, 10);
    g.lineJoin = 'round';
    [
      [PAPER, 24],
      [INK, 12],
    ].forEach(([c, k]) => {
      g.strokeStyle = c;
      g.lineWidth = (k * 600) / w;
      parts.forEach(([p]) => g.stroke(p));
    });
    parts.forEach(([p, c]) => {
      g.fillStyle = c;
      g.fill(p);
    });
    g.restore();
  };
  /* 기다리다 멈추지 않게 시간을 정해 둔다 */
  const within = (job, ms) => Promise.race([job, new Promise((r) => setTimeout(r, ms, null))]);
  /* 자개 파일은 첫 화면을 막지 않게 나중에 온다. 색이 필요하면 도착을 기다린다 */
  const shellCss = () =>
    new Promise((ok) => {
      const l = $('#nj-css');
      if (!l || l.media === 'all') return ok();
      l.addEventListener('load', () => ok(), { once: true });
      setTimeout(ok, 8000);
    });
  const shellImage = async () => {
    await shellCss();
    return new Promise((ok) => {
      const u = getComputedStyle(document.documentElement)
          .getPropertyValue('--shell')
          .trim()
          .replace(/^url\(["']?|["']?\)$/g, ''),
        im = new Image();
      im.onload = () => ok(im);
      im.onerror = () => ok(null);
      im.src = u;
    });
  };
  async function drawReceipt(k, plain) {
    /* 글꼴을 못 읽어도 기본 글꼴로 계속 그린다 */
    const fonts = Promise.all(
      [
        ['400 100px "Black Han Sans"', '말 많던 2026'],
        ['700 30px "YE Mono"', '영수증 01'],
        ['700 30px "YE Sans"', '올해'],
      ].map(async ([f, t]) => {
        try {
          await document.fonts.load(f, t);
        } catch (e) {
          /* 기본 글꼴 */
        }
      }),
    );
    await within(fonts, 3000);
    const W = 1080,
      H = 1920,
      c = document.createElement('canvas');
    c.width = W * k;
    c.height = H * k;
    const g = c.getContext('2d'),
      n = score();
    if (!g) throw new Error('canvas');
    g.scale(k, k);
    /* 열두 달 색 띠. 지나온 달이 배경이 된다 */
    M.forEach((m, i) => {
      g.fillStyle = m.bg;
      g.fillRect((i * W) / 12, 0, W / 12 + 1, H);
    });
    g.fillStyle = INK;
    g.fillRect(0, 0, W, 330);
    const im = plain ? null : await within(shellImage(), 4000),
      sh = im && g.createPattern(im, 'repeat');
    g.fillStyle = sh || PAPER;
    if (sh) {
      g.fillRect(0, 0, W, 16);
      g.fillRect(0, 314, W, 16);
    }
    g.textAlign = 'center';
    g.font = '400 168px "Black Han Sans"';
    g.fillText('말 많던 2026', W / 2, 222);
    const px = 110,
      py = 640,
      pw = W - 220,
      ph = 1150;
    drawHorse(g, n >= 4 ? 8 : 12, W / 2 - 320, py - 405, 640);
    g.fillStyle = INK;
    g.fillRect(px + 14, py + 14, pw, ph);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px + pw, py);
    g.lineTo(px + pw, py + ph);
    for (let i = 0; i < 20; i++) {
      const s = pw / 20;
      g.lineTo(px + pw - s * (i + 0.5), py + ph - 24);
      g.lineTo(px + pw - s * (i + 1), py + ph);
    }
    g.closePath();
    g.fill();
    const l = px + 60,
      r = px + pw - 60;
    let y = py + 92;
    g.fillStyle = INK;
    g.font = '700 42px "YE Mono"';
    g.fillText('2026 유행 정산 영수증', W / 2, y);
    const dash = (Y) => {
      g.save();
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.setLineDash([14, 10]);
      g.beginPath();
      g.moveTo(l, Y);
      g.lineTo(r, Y);
      g.stroke();
      g.restore();
    };
    dash((y += 42));
    y += 58;
    g.font = '700 36px "YE Mono"';
    M.forEach((m) => {
      g.textAlign = 'left';
      g.fillText(String(m.month).padStart(2, '0'), l, y);
      g.fillText(m.receipt, l + 62, y);
      g.textAlign = 'right';
      g.fillText(mark(m.month), r, y);
      y += 56;
    });
    dash(y - 18);
    y += 50;
    g.textAlign = 'left';
    g.fillText('올해 탄 유행', l, y);
    g.textAlign = 'right';
    g.fillText(`${n} / 12`, r, y);
    y += 58;
    g.textAlign = 'left';
    g.fillText('판정', l, y);
    let fs = 70;
    do {
      g.font = `400 ${fs}px "Black Han Sans"`;
      fs -= 2;
    } while (g.measureText(verdict(n)).width > r - l);
    g.fillText(verdict(n), l, y + 84);
    return c;
  }
  const toBlob = async (c) => {
    const b = await within(new Promise((ok) => c.toBlob(ok, 'image/png')), 6000);
    if (b) return b;
    const [, data] = c.toDataURL('image/png').split(',');
    if (!data) throw new Error('blob');
    return new Blob([Uint8Array.from(atob(data), (x) => x.charCodeAt(0))], { type: 'image/png' });
  };
  /* 한 번 실패하면 자개 빛깔을 빼고, 또 실패하면 크기를 줄여 다시 만든다 */
  async function makeReceipt() {
    let why;
    for (const [k, plain] of [
      [1, false],
      [1, true],
      [0.5, true],
    ]) {
      let c;
      try {
        c = await drawReceipt(k, plain);
        return await toBlob(c);
      } catch (e) {
        why = e;
      } finally {
        if (c) c.width = c.height = 0; // 아이폰은 캔버스 메모리가 넉넉하지 않다
      }
    }
    throw why;
  }
  /* 공유 창은 누른 직후에만 열리는 브라우저가 있어서, 영수증이 보이면 이미지를 미리 만들어 둔다 */
  let made = { sig: '', blob: null, job: null };
  function prepare() {
    const sig = JSON.stringify(ans);
    if (made.sig === sig && made.job) return made.job;
    const m = (made = { sig, blob: null, job: null });
    m.job = makeReceipt().then((b) => (m.blob = b));
    m.job.catch(() => {
      if (made === m) made = { sig: '', blob: null, job: null };
    });
    return m.job;
  }
  /* 카톡, 인스타 같은 앱 안 브라우저는 내려받기와 공유 창이 막혀 있을 수 있다. 이미지를 띄워 길게 눌러 저장하게 한다 */
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\/|DaumApps|Threads|Twitter|; wv\)/i.test(navigator.userAgent),
    touch = matchMedia('(pointer:coarse)').matches,
    shot = $('#shot');
  const open = (title, note, body) => {
    $('#shot-t').textContent = title;
    $('#shot-n').textContent = note;
    $('#shot-body').replaceChildren(body);
    $('#shot-body').classList.toggle('long', body.matches('.shot-paper'));
    if (shot.hasAttribute('open')) return;
    if (shot.showModal) shot.showModal();
    else shot.setAttribute('open', ''); // 아이폰 iOS 15.3 이하
    shot.scrollTop = 0;
  };
  const close = () => (shot.close ? shot.close() : shot.removeAttribute('open'));
  const show = async (blob) => {
    const im = new Image(1080, 1920);
    im.alt = '내 2026 유행 정산 영수증';
    im.src = await new Promise((ok) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => ok(URL.createObjectURL(blob));
      r.readAsDataURL(blob);
    });
    open('이미지를 길게 눌러 저장하세요', '메뉴가 안 뜨면 이 화면을 캡처하세요.', im);
  };
  /* 이미지를 끝내 못 만들면 화면의 영수증을 그대로 크게 띄운다 */
  const showPaper = (e) => {
    const p = $('#paper').cloneNode(true);
    [p, ...p.querySelectorAll('[id]')].forEach((n) => n.removeAttribute('id'));
    p.querySelectorAll('a').forEach((a) => a.replaceWith(a.textContent));
    p.removeAttribute('style');
    p.classList.add('shot-paper');
    open(
      '이 화면을 캡처해 저장하세요',
      `이미지를 만들지 못했습니다 (${(e && (e.name === 'Error' ? e.message : e.name)) || '?'})`,
      p,
    );
  };
  $('#shot-x').addEventListener('click', close);
  $('#save').addEventListener('click', async () => {
    if (armed) disarm();
    const msg = $('#save-msg');
    try {
      let blob = made.sig === JSON.stringify(ans) ? made.blob : null;
      if (!blob) {
        msg.textContent = '이미지를 만드는 중입니다';
        blob = await prepare();
      }
      msg.textContent = '';
      if (touch && !inApp && navigator.canShare) {
        try {
          const files = [new File([blob], '말많던2026-영수증.png', { type: 'image/png' })];
          if (navigator.canShare({ files })) {
            await navigator.share({ files });
            return;
          }
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      }
      if (touch) return await show(blob);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '말많던2026-영수증.png';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      msg.textContent = '영수증 이미지를 저장했습니다';
    } catch (e) {
      msg.textContent = '';
      showPaper(e);
    }
  });

  /* ================= 전환 ================= */
  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  /* 다시 재기는 화면을 맨 위로 보냈다가 되돌린다. 휴대폰에서 스크롤 도중에 일어나면 화면이 튀므로,
     자동으로는 하지 않고 손을 떼고 화면이 멈춘 뒤에만 한다 */
  let moved = 0,
    held = false,
    waiting = 0;
  if (lite) {
    ScrollTrigger.config({ autoRefreshEvents: 'none' });
    const on = (e, f) => addEventListener(e, f, { passive: true });
    on('scroll', () => (moved = performance.now()));
    on('touchstart', () => (held = true));
    ['touchend', 'touchcancel'].forEach((e) =>
      on(e, (x) => {
        held = x.touches.length > 0;
        moved = performance.now();
      }),
    );
  }
  const remeasure = () => {
    if (!lite) return ScrollTrigger.refresh();
    clearTimeout(waiting);
    if (held || performance.now() - moved < 500) waiting = setTimeout(remeasure, 200);
    else ScrollTrigger.refresh();
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t); // 모든 조각이 같은 속도 곡선을 쓴다
  const TAU = Math.PI * 2;
  const rand = (seed) => {
    let a = seed * 7919 + 17;
    return () => (a = (a * 16807) % 2147483647) / 2147483647;
  };
  const P = window.PROPS;
  const svg = (vb, inner) => `<svg viewBox="${vb}" preserveAspectRatio="none">${inner}</svg>`;

  /* 말과 같은 먹선과 흰 테두리를 두른다 */
  const sticker = (s) =>
    s.replace(
      /^(<svg[^>]*>)([^]*)<\/svg>$/,
      (_, a, b) =>
        `${a.replace('<svg', '<svg class="stk"')}<g stroke="${PAPER}" stroke-width="12">${b}</g><g stroke="${INK}" stroke-width="6">${b}</g>${b}</svg>`,
    );

  /* 조각: 앞 그림(a)과 뒤 그림(b)을 겹쳐 두고 swap으로 바꾼다 */
  function bit(layer, w, h, a, b) {
    const n = el(`<div class="bit" style="width:${w}px;height:${h}px"><div>${a}</div>${b ? `<div>${b}</div>` : ''}</div>`);
    layer.append(n);
    const [A, B] = n.children;
    let col = '',
      cut = '';
    return {
      n,
      A,
      B,
      put(x, y, r = 0, s = 1, sx = 1) {
        n.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0) rotate(${r.toFixed(1)}deg) scale(${(s * sx).toFixed(3)},${s.toFixed(3)})`;
      },
      swap(t) {
        const o = 1 - seg(t, 0, 0.5),
          i = seg(t, 0.5, 1);
        A.style.transform = `scale(${o.toFixed(3)})`;
        A.style.visibility = o ? 'visible' : 'hidden';
        B.style.transform = `scale(${i.toFixed(3)})`;
        B.style.visibility = i ? 'visible' : 'hidden';
      },
      color(c, k) {
        if (c !== col) n.style.color = col = c;
        if (k && k !== cut) n.style.setProperty('--cut', (cut = k));
      },
      fade(o) {
        n.style.opacity = o.toFixed(3);
      },
    };
  }

  /* 붓 자국처럼 들쭉날쭉한 경계 */
  function edge(seed) {
    const r = rand(seed),
      n = 15;
    let d = 'M0 0',
      y = 0;
    for (let i = 0; i < n; i++) {
      const h = 100 / n,
        x = 14 + r() * 84;
      d += `L${x * 0.8} ${y + h * 0.12}Q${x} ${y + h * 0.3} ${x} ${y + h * 0.5}Q${x} ${y + h * 0.72} ${x * 0.72} ${y + h * 0.84}L${8 + r() * 10} ${y + h}`;
      y += h;
    }
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}L0 100Z"/></svg>`;
  }

  /* 전환별 장면. make(c)는 조각을 만들고, 진행도에 따라 그리는 함수를 돌려준다 */
  const SCENES = {
    /* 카다이프 가닥 -> 보드 자국 */
    1(c) {
      const { W, H, gy } = c,
        r = rand(1),
        N = 22,
        w = W / 11,
        out = [];
      const strand = svg(
        '0 0 100 24',
        '<path d="M4 14C18 0 28 24 44 12S72 2 96 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>',
      );
      for (let i = 0; i < N; i++)
        out.push({
          b: bit(
            c.front,
            w * 1.12,
            w * 0.26,
            strand,
            '<div style="position:absolute;left:0;right:0;top:36%;height:28%;background:currentColor;border-radius:99px"></div>',
          ),
          x: ((i >> 1) + 0.5) * w,
          row: i % 2,
          a: r() * 150 - 75,
          k: 0.5 + r() * 0.5,
          j: r(),
        });
      return ({ e }) =>
        out.forEach((o) => {
          const t = seg((e - o.x) / W, -0.02, 0.34),
            y1 = gy + H * (0.055 + o.row * 0.06) - (o.x / W - 0.5) * H * 0.05,
            y0 = gy + H * (0.03 + o.j * 0.12);
          o.b.put(
            o.x,
            mix(y0, y1, ease(t)) - Math.sin(Math.PI * t) * H * 0.34 * o.k,
            mix(o.a, o.a > 0 ? 357.4 : -362.6, ease(t)),
            1,
          );
          o.b.swap(ease(t));
          o.b.color(o.x < e && t > 0.5 ? PAPER : '#4A2C1D');
        });
    },
    /* 봄동 잎 -> 응원봉 불빛 */
    2(c) {
      const { W, H, gy } = c,
        r = rand(5),
        N = 22,
        s = Math.max(58, Math.min(W, H) * 0.125),
        out = [];
      const light = `<svg viewBox="0 0 100 100"><path d="M46 62h8v36h-8z" fill="${PAPER}"/><circle cx="50" cy="36" r="33" fill="#F4D58A" opacity=".28"/><circle cx="50" cy="36" r="22" fill="#F4D58A"/></svg>`;
      for (let i = 0; i < N; i++) {
        const x = ((i + 0.5) / N) * W;
        out.push({
          b: bit(c.back, s, s, P.cabbage, light),
          x,
          y0: gy + H * (0.02 + r() * 0.13),
          y1: H * (0.12 + 0.2 * r() + 0.12 * Math.pow((x / W - 0.5) * 2, 2)),
          a: r() * 260 - 130,
          f: r() * TAU,
        });
      }
      return ({ e, p }) =>
        out.forEach((o) => {
          const t = ease(seg((e - o.x) / W, -0.04, 0.3));
          o.b.put(o.x, mix(o.y0, o.y1, t), mix(o.a, 0, t) + Math.sin(p * 26 + o.f) * 13 * t, mix(1, 1.15, t));
          o.b.swap(t);
          o.b.color('#C4D645', '#7E8F1C');
        });
    },
    /* 기와지붕 선 -> 숲 능선 */
    3(c) {
      const { W, H, gy } = c,
        u = Math.max(230, W * 0.3),
        tiers = W < 768 ? [0.7, 1] : [0.62, 1, 0.74],
        L = u * tiers.length * 1.02 + W * 1.9,
        h = Math.min(H * 0.42, u * 0.74),
        r = rand(9);
      const roof = (x, w, k) => {
        const y = (v) => h - v * h * k;
        return `L${x} ${h}L${x + w * 0.16} ${h}L${x + w * 0.16} ${y(0.36)}L${x} ${y(0.42)}Q${x + w * 0.2} ${y(0.5)} ${x + w * 0.27} ${y(0.86)}L${x + w * 0.25} ${y(0.93)}Q${x + w * 0.5} ${y(0.84)} ${x + w * 0.75} ${y(0.93)}L${x + w * 0.73} ${y(0.86)}Q${x + w * 0.8} ${y(0.5)} ${x + w} ${y(0.42)}L${x + w * 0.84} ${y(0.36)}L${x + w * 0.84} ${h}`;
      };
      let d = `M-20 ${h + 20}L-20 ${h}`,
        x = -W * 0.06;
      for (const k of tiers) {
        d += roof(x, u, k);
        x += u * 1.02;
      }
      d += `L${x} ${h}`;
      while (x < L) {
        const w = u * (0.16 + r() * 0.14),
          k = 0.38 + r() * 0.5 * Math.min(1, (x - u * tiers.length) / W + 0.3);
        d += `L${x} ${h * (1 - k * 0.3)}L${x + w * 0.22} ${h * (1 - k * 0.62)}L${x + w * 0.14} ${h * (1 - k * 0.6)}L${x + w * 0.36} ${h * (1 - k * 0.84)}L${x + w * 0.29} ${h * (1 - k * 0.82)}L${x + w * 0.5} ${h * (1 - k)}L${x + w * 0.71} ${h * (1 - k * 0.82)}L${x + w * 0.64} ${h * (1 - k * 0.84)}L${x + w * 0.86} ${h * (1 - k * 0.6)}L${x + w * 0.78} ${h * (1 - k * 0.62)}L${x + w} ${h * (1 - k * 0.3)}`;
        x += w;
      }
      d += `L${L} ${h + H}L-20 ${h + H}Z`;
      const b = bit(
        c.back,
        L,
        h,
        `<svg viewBox="0 0 ${L} ${h}"><path d="${d}" fill="${INK}" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round"/></svg>`,
      );
      /* 끝에서는 숲이 가라앉아 다음 달과 일자로 끊기지 않는다 */
      return ({ p }) => b.put(L / 2 - (L - W) * p, gy - h / 2 + H * (0.01 + 0.62 * ease(seg(p, 0.62, 0.86))));
    },
    /* 늑대가 나란히 달리다 앞질러 나간다 */
    4(c) {
      const { W, H, gy, hw } = c,
        w = hw * 0.66,
        h = w * 0.6;
      const f = [1, 2, 3, 4, 5, 6].map((i) =>
        bit(c.front, w, h, sticker(P['wolf' + i].replace('fill="currentColor"', 'fill="url(#wolf)"'))),
      );
      return ({ p, cx }) => {
        const x = cx + hw * mix(-0.75, 1.1, ease(seg(p, 0.04, 0.9))),
          k = Math.floor(p * 30) % 6;
        f.forEach((b, i) => {
          b.n.style.visibility = i === k ? 'visible' : 'hidden';
          if (i === k) {
            b.put(x, gy + H * 0.1 - h * 0.42);
            b.color(INK, INK);
          }
        });
      };
    },
    /* 파도 -> 관중석 파도타기 */
    5(c) {
      const { W, H } = c,
        cols = W < 768 ? 7 : 11,
        w = W / cols,
        h = w * 1.25,
        out = [],
        back = Math.min(H * 0.1, h * 0.62);
      const wave = `<svg viewBox="0 0 100 125" preserveAspectRatio="none"><path d="M-6 130V74C16 74 26 34 58 30C80 27 92 44 82 56C76 46 62 48 62 60C62 72 80 76 106 74V130Z" fill="${PAPER}" stroke="${INK}" stroke-width="4"/></svg>`;
      const fan = (col, k) =>
        `<svg viewBox="0 0 100 125"><path d="M24 130C22 98 26 84 34 76L${k ? 14 : 10} 28L24 22L44 66H56L76 22L${k ? 86 : 90} 28L66 76C74 84 78 98 76 130Z" fill="${col}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="48" r="16" fill="${col}" stroke="${INK}" stroke-width="4"/></svg>`;
      for (let i = 0; i < cols * 2; i++) {
        const row = i < cols ? 0 : 1;
        out.push({
          row,
          b: bit(c.front, w * 1.04, h, wave, fan((i + row) % 2 ? '#F7A8C4' : PAPER, i % 3)),
          x: ((i % cols) + 0.5 + (row ? 0 : 0.5)) * w,
        });
      }
      return ({ e, p }) =>
        out.forEach((o) => {
          const t = seg((e - o.x) / W, -0.06, 0.16),
            up = Math.exp(-Math.pow((e - o.x) / (W * 0.2), 2));
          o.b.put(o.x, H + h * 0.1 - (o.row ? 0 : back) - up * h * 0.62 + Math.sin(p * 18 + o.x / w) * h * 0.05 * (1 - t));
          o.b.swap(ease(t));
          o.b.fade(1 - seg(p, 0.6, 0.76)); // 올라오는 다음 달에 일자로 잘리지 않게
        });
    },
    /* 역주행: 말 뒤로 음표 */
    6(c) {
      const { H, hw, gy } = c,
        r = rand(21),
        out = [],
        s = hw * 0.15;
      const note = [
        '<path d="M62 8V68A20 15 -18 1 1 50 55V8Z" fill="currentColor"/><path d="M50 8C72 14 84 26 80 48C76 34 66 30 50 30Z" fill="currentColor"/>',
        '<path d="M30 14L88 4V66A17 13 -18 1 1 76 54V24L42 30V76A17 13 -18 1 1 30 64Z" fill="currentColor"/>',
      ];
      for (let i = 0; i < 14; i++)
        out.push({
          b: bit(c.back, s, s, `<svg viewBox="0 0 100 100">${note[i % 2]}</svg>`),
          d: 0.34 + i * 0.1 + r() * 0.05,
          y: gy - hw * (0.12 + r() * 0.42),
          f: r() * TAU,
          k: 0.7 + r() * 0.7,
        });
      return ({ p, cx, e }) =>
        out.forEach((o) => {
          const x = cx + hw * o.d * mix(0.5, 1.25, p);
          o.b.put(x, o.y + Math.sin(p * 14 + o.f) * hw * 0.05, Math.sin(p * 11 + o.f) * 16, o.k);
          o.b.color(x > e ? INK : PAPER);
          o.b.fade(1 - seg(p, 0.62, 0.8));
        });
    },
    /* 바닥의 말 그림자 -> 트로이 목마 */
    7(c) {
      const { gy, hw } = c,
        box = el('<div class="bit"></div>');
      c.back.append(box);
      box.style.cssText = `width:${hw}px;height:${hw * 0.7}px;transform-origin:0 0`;
      const a = el(
          `<div style="color:${INK};transform-origin:50% 0"><svg viewBox="0 0 600 400" style="transform:scaleY(-1);height:${hw / 1.5}px;top:0;position:absolute"></svg></div>`,
        ),
        b = el(
          `<div style="color:${CREAM};--cut:#12355B;transform-origin:50% 0"><div style="transform:scaleY(-1);height:${hw * 0.7}px">${sticker(P.trojan)}</div></div>`,
        );
      box.append(a, b);
      const s = $('svg', a);
      let last = 0;
      return ({ p, cx, k, face }) => {
        if (k !== last) {
          s.innerHTML = shade(k);
          last = k;
        }
        const t = seg(p, 0.3, 0.62),
          o = 1 - seg(t, 0, 0.5),
          i = seg(t, 0.5, 1);
        box.style.transform = `translate3d(${(cx - hw / 2).toFixed(1)}px,${(gy - hw * 0.02).toFixed(1)}px,0) skewX(-14deg) scaleY(.5)`;
        a.style.transform = `scale(${(o * face).toFixed(3)},${o.toFixed(3)})`;
        a.style.visibility = o ? 'visible' : 'hidden';
        b.style.transform = `scale(${i.toFixed(3)})`;
        b.style.visibility = i ? 'visible' : 'hidden';
      };
    },
    /* 책장이 넘어가다 리본으로 묶인다 */
    8(c) {
      const { W, H } = c,
        r = rand(33),
        h = Math.min(H * 0.4, W * 0.62),
        w = h * 0.7,
        X = W * 0.5,
        Y = H * 0.3,
        N = 12,
        out = [];
      const line = [18, 30, 42, 54, 66, 78, 90, 102].map((y, i) => `<path d="M14 ${y}H${i % 4 === 3 ? 56 : 86}"/>`).join('');
      for (let i = 0; i < N; i++)
        out.push({
          b: bit(
            c.back,
            w,
            h,
            `<svg viewBox="0 0 100 143" preserveAspectRatio="none"><rect x="1.5" y="1.5" width="97" height="140" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><g stroke="${INK}" stroke-width="2.4" opacity=".75">${line}</g></svg>`,
          ),
          x0: W * (i % 2 ? 1.05 + r() * 0.3 : -0.05 - r() * 0.3),
          y0: H * (0.02 + r() * 0.8),
          a0: r() * 240 - 120,
          a1: (r() - 0.5) * 13,
          at: 0.06 + i * 0.042,
        });
      const bow = bit(
        c.back,
        w * 1.34,
        w * 0.98,
        `<div style="position:absolute;left:12.5%;right:12.5%;top:39%;height:11%;background:${PAPER};border:4px solid ${INK};border-width:4px 0"></div><div class="bow">${P.bow}</div>`,
      );
      bow.color(PAPER, INK);
      $('.bow svg', bow.n).style.cssText = `stroke:${INK};stroke-width:7;paint-order:stroke`;
      return ({ p }) => {
        out.forEach((o) => {
          const t = ease(seg(p, o.at, o.at + 0.3));
          o.b.put(mix(o.x0, X, t), mix(o.y0, Y, t) - Math.sin(Math.PI * t) * H * 0.1, mix(o.a0, o.a1, t), 1, Math.cos(t * TAU));
        });
        const t = seg(p, 0.8, 0.93);
        bow.put(X, Y + h * 0.06, 0, t ? ease(t) * (1 + 0.18 * Math.sin(Math.PI * t)) : 0);
      };
    },
    /* 토마토소스 방울 -> 낙엽 */
    9(c) {
      const { W, H, gy } = c,
        r = rand(41),
        N = 18,
        s = Math.max(46, Math.min(W, H) * 0.105),
        out = [];
      const drop = `<svg viewBox="0 0 100 100"><path d="M50 6C62 32 80 46 80 66A30 30 0 0 1 20 66C20 46 38 32 50 6Z" fill="#D9432F" stroke="${INK}" stroke-width="7"/><path d="M34 66A16 16 0 0 0 46 80" fill="none" stroke="${PAPER}" stroke-width="6" stroke-linecap="round"/></svg>`;
      const roni = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="#C8281E" stroke="${INK}" stroke-width="7"/><circle cx="38" cy="40" r="6" fill="#F08A7A"/><circle cx="62" cy="46" r="5" fill="#F08A7A"/><circle cx="48" cy="66" r="6" fill="#F08A7A"/></svg>`;
      const cheese = `<svg viewBox="0 0 100 100"><path d="M10 34L90 22L56 88Z" fill="#FFC21A" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="44" r="8" fill="#F0783C"/></svg>`;
      for (let i = 0; i < N; i++)
        out.push({
          b: bit(i % 3 ? c.back : c.front, s, s, [roni, cheese, drop, roni, cheese, roni][i % 6], P.leaf),
          x: ((((i * 7) % N) + 0.5) / N) * W,
          y0: H * (0.04 + r() * 0.36),
          y1: gy + H * (0.03 + r() * 0.14),
          a: r() * 300 - 150,
          f: r() * TAU,
          k: 0.75 + r() * 0.6,
        });
      return ({ e, p }) =>
        out.forEach((o) => {
          const d = (e - o.x) / W,
            t = ease(seg(d, -0.03, 0.1)),
            fall = seg(d, 0.02, 0.75),
            y = o.y0 + H * 0.1 * p;
          o.b.put(
            o.x + Math.sin(fall * 9 + o.f) * s * 0.9 * t * (1 - fall * 0.6),
            mix(y, o.y1, fall),
            mix(0, o.a, t) + Math.sin(fall * 9 + o.f) * 28 * t,
            o.k,
          );
          o.b.swap(t);
          o.b.color('#27435A', '#F0783C');
          o.b.fade(1 - seg(p, 0.64, 0.82));
        });
    },
    /* 해가 지고 가로등이 켜진다 */
    10(c) {
      const { W, H, gy } = c,
        N = W < 768 ? 3 : 5,
        h = H * 0.66,
        w = (h * 160) / 520,
        R = Math.min(W, H) * 0.2,
        out = [];
      const sun = bit(
        c.back,
        R * 2,
        R * 2,
        `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="${PAPER}" stroke="${INK}" stroke-width="3"/></svg>`,
      );
      const glow = `<svg viewBox="0 0 160 520"><path d="M22 190L62 190L190 520L-120 520Z" fill="#F2C879" opacity=".2"/><circle cx="42" cy="142" r="74" fill="#F2C879" opacity=".3"/></svg>`;
      for (let i = 0; i < N; i++)
        out.push({ g: bit(c.back, w, h, glow), b: bit(c.back, w, h, sticker(P.lamp)), x: ((i + 0.62) / N) * W });
      return ({ e, p }) => {
        const left = 1 - seg(p, 0.74, 0.92);
        sun.put(W * 0.7, mix(H * 0.24, H + R * 1.1, ease(seg(p, 0, 0.8))));
        out.forEach((o) => {
          const on = e > o.x - w * 0.2;
          o.g.put(o.x, gy - h / 2 + H * 0.02);
          o.g.fade(on ? left : 0);
          o.b.fade(left);
          o.b.put(o.x, gy - h / 2 + H * 0.02);
          o.b.color(on ? '#F2C879' : INK, on ? '#FFF6EE' : '#F0783C');
        });
      };
    },
    /* 야구공이 터져 머랭 눈이 된다 */
    11(c) {
      const { W, H, gy } = c,
        r = rand(57),
        s = Math.min(W, H) * 0.2,
        X = W * 0.56,
        Y = H * 0.2,
        out = [];
      const ball = bit(c.back, s, s, P.ball);
      ball.color(PAPER, RED);
      $('svg', ball.n).style.cssText = `stroke:${INK};stroke-width:7;paint-order:stroke`;
      const shp = ['6 34 58 6 96 44 50 62', '16 10 90 30 64 92', '4 52 34 14 96 20 82 58 40 90'];
      for (let i = 0; i < 23; i++) {
        const a = (i / 23) * TAU + r() * 0.3,
          z = s * (0.16 + r() * 0.32);
        out.push({
          b: bit(
            i % 3 ? c.back : c.front,
            z,
            z,
            `<svg viewBox="0 0 100 100"><polygon points="${shp[i % 3]}" fill="${PAPER}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/></svg>`,
          ),
          vx: Math.cos(a) * W * (0.2 + r() * 0.42),
          vy: Math.sin(a) * H * 0.2 - H * 0.05,
          y1: gy + H * (0.02 + r() * 0.15),
          a: r() * 500 - 250,
          f: r() * TAU,
        });
      }
      return ({ p }) => {
        const u = seg(p, 0.04, 0.44),
          t = seg(p, 0.44, 0.98);
        ball.put(mix(W * 0.16, X, u), mix(gy, Y, 1 - (1 - u) * (1 - u)), u * 620, t ? 1 + seg(t, 0, 0.06) * 0.3 : mix(0.7, 1, u));
        ball.n.style.visibility = t > 0.05 ? 'hidden' : 'visible';
        out.forEach((o) => {
          const b = 1 - Math.pow(1 - seg(t, 0, 0.4), 3),
            f = seg(t, 0.12, 1);
          o.b.n.style.visibility = t > 0.02 ? 'visible' : 'hidden';
          o.b.put(X + o.vx * b + Math.sin(f * 8 + o.f) * s * 0.16, mix(Y + o.vy * b, o.y1, f * f * (2 - f)), o.a * t, 1);
        });
      };
    },
  };

  /* 전환 하나를 준비한다 */
  let refit;
  function setup(sec) {
    const stage = $('.stage', sec),
      from = +sec.dataset.from || 0,
      to = +sec.dataset.to || 0,
      fin = sec.classList.contains('finale');
    const cF = from ? M[from - 1].bg : INK,
      cT = to ? M[to - 1].bg : INK;
    sec.style.setProperty('--from', cF);
    sec.style.setProperty('--to', cT);
    const dir = from === 6 ? -1 : 1,
      wr = $('.wipe-r', stage),
      wl = $('.wipe-l', stage);
    if (wr) {
      wr.innerHTML = edge(from * 3 + 2);
      if (dir < 0) wr.classList.add('rev');
      else if (from && !calm)
        wr.insertAdjacentHTML(
          'beforeend',
          `<div class="veil" style="--edge:url('data:image/svg+xml,${encodeURIComponent(edge(from * 3 + 2).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).replace(/'/g, '%27')}')"><div class="hold">${nj(to, 'sky')}</div></div>`,
        );
    }
    const hold = $('.hold', stage);
    if (from && !fin) stage.insertAdjacentHTML('afterbegin', nj(from, 'sky'));
    const old = $('.nj.sky', stage);
    if (wl) wl.innerHTML = edge(77);
    const back = el('<div class="bits"></div>'),
      runner = el(`<div class="runner">${horse(from || 12)}</div>`),
      front = el('<div class="bits"></div>');
    const strip = fin && !calm ? el('<div class="strip"></div>') : null;
    if (strip) stage.append(strip);
    if (from === 3)
      stage.append(runner, back, front); // 숲 능선 뒤로 달린다
    else stage.append(back, runner, front);
    const h = $('.horse', runner);
    let c,
      scene,
      sig = '',
      stripW = 0;

    let dirty = true;
    addEventListener('stagesize', () => (dirty = true));
    const layout = () => {
      /* 크기는 바뀌었을 때만 잰다. 매 프레임 재면 스크롤이 끊긴다 */
      if (!dirty) return;
      dirty = false;
      const W = stage.clientWidth,
        H = stage.clientHeight;
      if (sig === W + 'x' + H) return;
      sig = W + 'x' + H;
      const small = innerWidth < 768,
        wide = W > H;
      let hw = small ? Math.min(W * 1.12, H * 0.8) : Math.min(W * 0.62, H * 0.98);
      if (from === 10) hw *= 0.58; // 밤길은 멀리서 작게 달린다
      const gy = H * (from === 7 ? 0.64 : !from ? 0.87 : 0.8);
      let s0 = small && !wide ? W * 0.5 : W * 0.69;
      if (!from && wide) {
        /* 4:3에 가까운 화면에서 말이 제목을 가리지 않게 줄이고 비킨다 */
        const r = document.createRange(),
          x0 = stage.getBoundingClientRect();
        let right = 0;
        for (const n of stage.querySelectorAll('h1 span,.cover-sub span')) {
          r.selectNodeContents(n);
          const q = r.getBoundingClientRect();
          if (q.bottom - x0.top > gy - hw * 0.48) right = Math.max(right, q.right - x0.left);
        }
        if (right) {
          hw = Math.min(hw, (W - right - 44) / 0.64);
          s0 = Math.min(Math.max(s0, right + 24 + hw * 0.32), W * 0.97 - hw * 0.32);
        }
      }
      c = { W, H, hw, gy, s0, back, front };
      h.style.width = hw + 'px';
      h.style.height = hw / 1.5 + 'px';
      back.textContent = front.textContent = '';
      scene = !calm && SCENES[from] ? SCENES[from](c) : null;
      if (strip) {
        const pw = Math.max(W * 0.46, 330);
        stripW = pw * 12;
        strip.innerHTML =
          M.map(
            (m) =>
              `<div style="width:${pw}px;background:${m.bg};color:${m.text}">${nj(m.month, 'pan')}<b class="mm">${m.month}월</b><span>${esc(m.hero.name)}</span></div>`,
          ).join('') + `<div class="end" style="width:${W * 1.1}px"></div>`;
        strip.querySelectorAll('span').forEach((s) => {
          const over = s.scrollWidth / (pw - parseFloat(getComputedStyle(s.parentNode).paddingLeft) - 12);
          if (over > 1) s.style.fontSize = parseFloat(getComputedStyle(s).fontSize) / over + 'px';
        });
      }
    };
    const place = (cx, face = 1) => {
      h.style.transform = `translate3d(${(cx - c.hw / 2).toFixed(1)}px,${(c.gy - c.hw * 0.6).toFixed(1)}px,0) scaleX(${face.toFixed(3)})`;
    };

    let live = !from;
    const draw = (p) => {
      if (!live) return;
      layout();
      const { W, hw, s0 } = c;
      if (calm) {
        if (from) stage.style.backgroundColor = p > 0.5 ? cT : cF;
        place(!from ? s0 : W / 2, (from === 6 && p > 0.5) || (from === 7 && p <= 0.5) ? -1 : 1);
        pose(h, p > 0.5 ? to || 11 : from || 12);
        return;
      }
      if (fin) {
        const k = Math.floor(seg(p, 0.03, 0.97) * 33);
        pose(h, p < 0.03 ? 12 : (k % 11) + 1);
        place(
          mix(W * 0.5, W * (W < 768 ? 0.42 : 0.4), ease(seg(p, 0.03, 0.3))) +
            (W * 0.7 + hw * 0.6) * Math.pow(seg(p, 0.8, 0.98), 2),
        );
        strip.style.transform = `translate3d(${mix(W, -stripW, seg(p, 0.03, 0.9)).toFixed(1)}px,0,0)`;
        return;
      }
      /* 표지는 제자리에서 출발하고, 11월 끝은 점점 느려진다 */
      const q = from === 11 ? 1 - Math.pow(1 - p, 1.7) : p;
      const a = !from ? s0 : -hw * 0.35,
        b = W + hw * 0.56,
        t = !from ? Math.pow(seg(p, 0.04, 1), 1.35) : q;
      const run = mix(a, b, t),
        cx = dir > 0 ? run : W - run;
      let k = !from
        ? p < 0.04
          ? 12
          : (Math.floor(seg(p, 0.04, 1) * 11.99) % 11) + 1
        : ((from - 1 + Math.floor(q * 12 + 1e-6)) % 11) + 1;
      const face = dir < 0 ? -1 : from === 7 ? mix(-1, 1, ease(seg(p, 0.02, 0.12))) : 1;
      pose(h, k);
      place(cx, face || 0.01);
      const lead = from === 7 ? mix(-0.42, 0.5, ease(seg(p, 0.3, 0.55))) * hw : from ? -hw * 0.06 * dir : 0,
        e = cx + lead;
      const tail = W * 0.18;
      if (!from) {
        /* 말이 서 있던 자리에서 색이 양쪽으로 번진다 */
        const o = s0 - hw * 0.1,
          w0 = seg(p, 0.04, 0.32);
        wl.parentNode.style.cssText = `left:0;width:${o + 1}px`;
        wr.parentNode.style.cssText = `left:${o}px;width:${W - o}px`;
        wl.style.transform = `translate3d(${mix(o + tail * 1.3, -tail, w0).toFixed(1)}px,0,0) scaleX(-1)`;
        wr.style.transform = `translate3d(${Math.min(0, mix(-tail * 1.3, cx - o + tail * 0.15, seg(p, 0.04, 0.1)) - W).toFixed(1)}px,0,0)`;
      } else {
        if (hold) {
          hold.style.transform = `translate3d(${Math.max(0, W - (e - tail * 0.55)).toFixed(1)}px,0,0)`;
          /* 두 달의 자개가 뒤엉키지 않게 번갈아 보인다 */
          old.style.opacity = (1 - seg(e / W, 0.18, 0.5)).toFixed(2);
          hold.style.opacity = (lite ? seg(e / W, 0.9, 1.15) : seg(e / W, 0.46, 0.85)).toFixed(2);
        }
        wr.style.transform =
          dir > 0
            ? `translate3d(${Math.min(0, e - W - tail * 0.55).toFixed(1)}px,0,0)`
            : `translate3d(${(e + tail * 0.55).toFixed(1)}px,0,0) scaleX(-1)`;
      }
      if (scene) scene({ p, q, cx, e, k, face: face || 0.01 });
    };

    const redraw = (p) => {
      dirty = true;
      draw(p);
    };
    const st = { p: 0 };
    gsap.to(st, {
      p: 1,
      ease: 'none',
      onUpdate: () => draw(st.p),
      scrollTrigger: calm
        ? { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true, onRefresh: () => redraw(st.p) }
        : {
            trigger: sec,
            start: from && !fin ? (from === 11 ? 'top 8%' : 'top 20%') : 'top top',
            end: fin ? 'bottom bottom' : from ? 'bottom 110%' : 'bottom 120%',
            scrub: 0.35,
            onRefresh: (s) => redraw(s.progress),
          },
    });
    if (!from) {
      stage.classList.add('on');
      /* 글꼴이 들어와 제목 폭이 바뀌면 말 자리를 다시 잡는다 */
      refit = () => {
        sig = '';
        dirty = true;
        draw(st.p);
      };
    }
    draw(0);
    /* 가까이 왔을 때만 장면을 만들고, 그동안만 그래픽 레이어를 쓴다 */
    new IntersectionObserver(
      (es) => {
        const x = es[es.length - 1].isIntersecting;
        stage.classList.toggle('on', x);
        if (x && !live) {
          live = true;
          draw(st.p);
        }
      },
      { rootMargin: '120% 0px' },
    ).observe(sec);
  }
  /* 표지만 바로 준비하고, 나머지는 화면이 뜬 뒤 하나씩 나눠 준비한다. */
  const runs = [...document.querySelectorAll('.run')];
  setup(runs.shift());
  /* 휴대폰: 표지만 먼저 보여 주고 1월부터 아래로 한 달씩 붙인다. 위쪽 높이가 나중에 바뀌지 않으니 보던 자리가 밀리지 않는다 */
  const root = document.documentElement,
    rest = () => new Promise((r) => setTimeout(r, 16)); // 잠깐 쉬어 손짓에 먼저 답한다
  const fresh = root.classList.contains('wait'); // 글꼴과 높이가 정해진 뒤에 장면을 만들었으니 다시 잴 필요가 없다
  if (fresh) {
    const faces = document.fonts ? [...document.fonts].map((f) => f.load().catch(() => {})) : [];
    await Promise.race([Promise.all(faces), new Promise((r) => setTimeout(r, 1500))]);
    for (const n of document.querySelectorAll('#year > *, #year ~ *, .foot')) {
      n.classList.add('ready');
      if (n.matches('.run')) continue;
      n.getBoundingClientRect();
      await rest();
    }
    /* wait는 지우지 않는다. 지우면 페이지 전체를 다시 계산하느라 멈춘다 */
  }
  const later = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 300 }) : (f) => setTimeout(f, 30);
  const more = () => {
    if (!runs.length) return;
    /* 보고 있는 자리에서 가까운 것부터 */
    const gap = (n) => Math.abs(n.getBoundingClientRect().top);
    const n = runs.reduce((a, b) => (gap(b) < gap(a) ? b : a));
    runs.splice(runs.indexOf(n), 1);
    setup(n);
    later(more);
  };
  later(more);

  /* ---------- 마지막 컷: 말이 양이 된다 ---------- */
  (() => {
    const sec = $('#next'),
      svg = $('#morph'),
      a = $('.next-a', sec),
      b = $('.next-b', sec);
    /* 양털 뭉치: 엉덩이에서 목 쪽으로 돋아난다. [x, y, 반지름] */
    const W0 = [
      [172, 214, 40],
      [196, 168, 42],
      [206, 258, 40],
      [246, 144, 44],
      [262, 272, 42],
      [300, 138, 46],
      [318, 276, 42],
      [352, 152, 44],
      [368, 258, 42],
      [394, 204, 44],
      [250, 210, 66],
      [324, 206, 66],
    ];
    /* 머리를 감싸는 털: 말 얼굴을 다 덮은 뒤 걷히면 양 얼굴이다 */
    const HP = [
      [424, 150, 44],
      [452, 108, 46],
      [494, 118, 42],
      [462, 146, 44],
      [446, 72, 30],
    ];
    const curl = (x, y, s) =>
      `<path d="M${x - s} ${y}a${s} ${s} 0 1 1 ${s * 1.5} ${s * 0.8}a${s * 0.6} ${s * 0.6} 0 1 1 ${-s * 0.5} ${-s}" fill="none" stroke="#7E150E" stroke-width="4" stroke-linecap="round"/>`;
    const leg = (x) =>
      `<g class="lg"><path d="M${x - 4} 250h34l-5 88h-23z" fill="#8E1B14"/><path d="M${x} 334h22l7 26h-34z" fill="${INK}"/></g>`;
    $('#defs defs').insertAdjacentHTML(
      'beforeend',
      `<pattern id="shell-p" patternUnits="userSpaceOnUse" width="200" height="200"><image width="200" height="200" preserveAspectRatio="xMidYMid slice"/></pattern>
    <radialGradient id="wolf" cx=".45" cy="-.3" r=".78"><stop offset="1" stop-color="#8E6BBF"/><stop offset="1" stop-color="${PAPER}"/></radialGradient>
    <g id="mA"><g class="hs"><use href="#h12"/></g>${leg(192)}${leg(234)}${leg(316)}${leg(358)}${W0.map(([x, y, r]) => `<circle class="pf" cx="${x}" cy="${y}" r="${r}" fill="${RED}"/>`).join('')}${HP.map(([x, y, r]) => `<circle class="hq" cx="${x}" cy="${y}" r="${r}" fill="${RED}"/>`).join('')}</g>
    <g id="mB" class="hd"><path d="M392 152C366 144 346 156 338 176C360 188 384 184 398 170Z" fill="#E9B9A6"/><path d="M398 128C424 108 462 118 476 148L502 200C512 224 496 242 470 240C440 238 412 222 402 196C394 174 388 146 398 128Z" fill="#FBEBD8"/><circle cx="394" cy="126" r="22" fill="${RED}"/><circle cx="424" cy="106" r="25" fill="${RED}"/><circle cx="456" cy="118" r="20" fill="${RED}"/><circle cx="424" cy="122" r="22" fill="${RED}"/></g>`,
    );
    const lines = `<path class="belly" d="M176 262C196 300 232 318 262 306C284 324 322 322 342 304C368 306 392 290 400 262C372 284 340 288 318 280C292 296 256 294 238 280C216 286 192 280 176 262Z" fill="#8E1B14"/><g class="cu">${curl(214, 190, 13)}${curl(292, 172, 14)}${curl(258, 246, 13)}${curl(338, 232, 14)}${curl(362, 176, 11)}</g>`;
    const face = `<g class="hd"><circle cx="458" cy="164" r="6.5" fill="${INK}"/><path d="M494 208q-6 6 -13 3M488 218q-10 12 -26 4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g class="hn"><path d="M412 132C378 122 356 152 374 178C390 200 424 192 424 168C424 152 404 146 398 160" fill="none" stroke="${INK}" stroke-width="31" stroke-linecap="round"/><path d="M412 132C378 122 356 152 374 178C390 200 424 192 424 168C424 152 404 146 398 160" fill="none" stroke="url(#shell-p)" stroke-width="20" stroke-linecap="round"/></g></g>`;
    /* 폴짝 뛸 때 날리는 털 */
    const fly = Array.from(
      { length: 10 },
      (_, i) => `<circle class="fl" r="${8 + (i % 3) * 5}" cx="290" cy="205" fill="${RED}" stroke="${PAPER}" stroke-width="4"/>`,
    ).join('');
    svg.innerHTML = `${fly}<g class="all"><use class="o1" href="#mA"/><use class="o1" href="#mB"/><use class="o2" href="#mA"/><use href="#mA"/>${lines}<use class="o2" href="#mB"/><use href="#mB"/>${face}</g>`;
    shellImage().then((im) => {
      if (im) $('#shell-p image').setAttribute('href', im.src);
    });
    const all = $('.all', svg),
      hs = $('#mA .hs'),
      run = $('use', hs),
      pf = [...document.querySelectorAll('#mA .pf')],
      hq = [...document.querySelectorAll('#mA .hq')],
      lg = [...document.querySelectorAll('#mA .lg')],
      hd = [$('#mB'), $('.hd', svg)],
      hn = $('.hn', svg),
      belly = $('.belly', svg),
      cu = [...svg.querySelectorAll('.cu path')],
      fl = [...svg.querySelectorAll('.fl')];
    const pop = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.6 * Math.pow(t - 1, 3) + 1.6 * Math.pow(t - 1, 2)); // 살짝 넘쳤다 돌아온다
    const at = (n, x, y, sx, sy = sx, dx = 0, dy = 0) => {
      const off = sx < 0.01 || sy < 0.01,
        t = off
          ? ''
          : `translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-x} ${-y})`;
      if (n.was === t) return; // 그대로인 조각은 건드리지 않는다
      n.was = t;
      n.style.visibility = off ? 'hidden' : '';
      if (!off) n.setAttribute('transform', t);
    };
    let last = 0,
      flew = -1,
      away = 1100; // 말이 화면 왼쪽 밖에서 출발하는 거리
    const measure = () => {
      const s = sec.firstElementChild.clientWidth,
        w = svg.clientWidth;
      away = ((s < w * 1.5 ? (s + w) / 2 : s - s * 0.03) / w) * 600 + 20;
    };
    const ord = W0.map(([x, y]) => W0.filter(([u, v]) => Math.hypot(u - 270, v - 150) < Math.hypot(x - 270, y - 150)).length); // 등에서 바깥으로 번진다
    const draw = (p) => {
      const come = seg(p, 0.16, 0.32),
        k = come >= 1 ? 12 : Math.floor(come * 10.99) + 1;
      if (k !== last) {
        run.setAttribute('href', '#h' + k);
        last = k;
      }
      const j = seg(p, 0.53, 0.73),
        up = Math.sin(j * Math.PI) * 74,
        land = Math.sin(seg(p, 0.72, 0.8) * Math.PI) * 0.07,
        dip = Math.sin(seg(p, 0.47, 0.54) * Math.PI) * 0.06,
        q = land + dip;
      all.setAttribute(
        'transform',
        `translate(${((come - 1) * away).toFixed(1)} ${(-up).toFixed(1)}) translate(290 360) scale(${(1 + q).toFixed(3)} ${(1 - q).toFixed(3)}) translate(-290 -360)`,
      );
      pf.forEach((n, i) => at(n, W0[i][0], W0[i][1], pop(seg(p, 0.35 + ord[i] * 0.005, 0.42 + ord[i] * 0.005))));
      const dn = ease(seg(p, 0.39, 0.43));
      hq.forEach((n, i) => {
        const s = pop(seg(p, 0.345 + i * 0.004, 0.38 + i * 0.004)) * (1 - 0.3 * dn) * (1 - ease(seg(p, 0.44, 0.48)));
        at(n, HP[i][0], HP[i][1], s, s, -32 * dn, 56 * dn);
      });
      at(hs, 330, 220, 1 - ease(seg(p, 0.39, 0.45)));
      lg.forEach((n, i) => at(n, 290, 262, 1, ease(seg(p, 0.41 + i * 0.006, 0.48 + i * 0.006))));
      /* 말 얼굴이 덮이자마자 거의 제 크기의 양 얼굴이 나온다 */
      const hp = p < 0.4 ? 0 : 0.8 + 0.2 * pop(seg(p, 0.4, 0.46));
      hd.forEach((n) => at(n, 450, 170, hp));
      at(hn, 394, 160, pop(seg(p, 0.64, 0.75)));
      belly.style.opacity = seg(p, 0.48, 0.56);
      cu.forEach((n, i) => {
        n.style.opacity = seg(p, 0.46 + i * 0.02, 0.52 + i * 0.02);
      });
      const f = seg(p, 0.53, 0.8);
      if (f !== flew)
        fl.forEach((n, i) => {
          const g = (i / 10) * TAU + 0.3,
            d = 1 - Math.pow(1 - f, 3);
          n.style.visibility = f > 0 && f < 1 ? '' : 'hidden';
          n.setAttribute(
            'transform',
            `translate(${(Math.cos(g) * 250 * d).toFixed(1)} ${(Math.sin(g) * 170 * d + f * f * 60).toFixed(1)})`,
          );
          n.style.opacity = 1 - seg(f, 0.7, 1);
        });
      flew = f;
      const o = 1 - seg(p, 0.47, 0.55),
        t = seg(p, 0.6, 0.72);
      a.style.opacity = o;
      b.style.opacity = t;
      b.style.transform = `translate3d(0,${((1 - ease(t)) * 40).toFixed(1)}px,0)`;
    };
    if (calm) {
      draw(1);
      return;
    }
    const st = { p: 0 };
    gsap.to(st, {
      p: 1,
      ease: 'none',
      onUpdate: () => draw(st.p),
      scrollTrigger: {
        trigger: sec,
        start: 'top 45%',
        end: 'bottom bottom',
        scrub: 0.35,
        onRefresh: (s) => {
          measure();
          st.p = s.progress;
          draw(st.p);
        },
      },
    });
    draw(0);
  })();

  if (fresh) await rest();

  /* ---------- 스크롤하면 조개 빛깔이 흐른다 ---------- */
  if (!calm && !lite) {
    const seen = new Set(),
      io = new IntersectionObserver(
        (es) => {
          es.forEach((x) => {
            x.target.classList.toggle('lit', x.isIntersecting);
            if (x.isIntersecting) seen.add(x.target);
            else seen.delete(x.target);
          });
          shine();
        },
        { rootMargin: '10%' },
      );
    const shine = () => {
      const y = scrollY,
        t = `translate3d(${(Math.sin(y / 900) * 150).toFixed(1)}px,${(Math.cos(y / 1300) * 150).toFixed(1)}px,0)`;
      seen.forEach((n) => {
        n.firstElementChild.style.transform = t;
      });
    };
    document.querySelectorAll('.nj i,.nj-cover i,.band').forEach((n) => io.observe(n));
    addEventListener('scroll', shine, { passive: true });
  }

  /* ---------- 오른쪽 아래 월 표시 ---------- */
  const jump = $('#jump'),
    now = $('#jump-now');
  M.forEach((m) =>
    ScrollTrigger.create({
      trigger: $('#m' + m.month),
      start: 'top 50%',
      endTrigger: $(m.month < 12 ? '#m' + (m.month + 1) : '.meme'),
      end: 'top 50%',
      onToggle: (s) => {
        if (s.isActive) now.textContent = m.month + '월';
      },
    }),
  );
  /* 맨 끝으로 한 번에 건너뛰어도 맞게, 켜짐 여부 대신 진행도로 본다 */
  const atEnd = (s) => {
    if (s.progress > 0) now.textContent = '영수증';
  };
  const started = (s) => {
    jump.hidden = s.progress === 0;
  };
  ScrollTrigger.create({
    trigger: '.meme',
    start: 'top 50%',
    end: 'max',
    onUpdate: atEnd,
    onRefresh: atEnd,
  });
  ScrollTrigger.create({
    trigger: '#m1',
    start: 'top 60%',
    end: 'max',
    onUpdate: started,
    onRefresh: started,
  });

  if (fresh) await rest();

  /* 저장 버튼 위에 겹치지 않게 비켜 준다 */
  const under = new Set(),
    low = new IntersectionObserver(
      (es) => {
        es.forEach((x) => (x.isIntersecting ? under.add(x.target) : under.delete(x.target)));
        jump.classList.toggle('away', under.size > 0);
      },
      { rootMargin: '-86% 0px 0px 0px' },
    );
  low.observe($('#next'));
  if (matchMedia('(max-width:900px)').matches)
    document.querySelectorAll('.ans,#paper,.settle-act').forEach((n) => low.observe(n));
  ScrollTrigger.create({
    trigger: '.settle-act',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (s) => s.isActive && prepare(),
  });
  /* 휴대폰을 돌리면 높이를 다시 잰다 */
  addEventListener('orientationchange', () => setTimeout(remeasure, 350));

  /* ---------- 표지: 말이 붓으로 그려지듯 나타난다 ---------- */
  function intro() {
    if (calm || scrollY > 10) return;
    const h = $('#cover .horse');
    h.insertAdjacentHTML(
      'afterbegin',
      `<defs><filter id="rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02 .09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="34"/></filter><mask id="brush" maskUnits="userSpaceOnUse" x="-40" y="-40" width="680" height="480"><path pathLength="1" d="M20 60L560 30L40 130L590 110L30 200L580 190L40 270L570 265L60 335L560 340L120 390" fill="none" stroke="#fff" stroke-width="92" stroke-linejoin="round" stroke-dasharray="1 1.1" stroke-dashoffset="1" filter="url(#rough)"/></mask></defs>`,
    );
    const line = $('#brush path', h);
    const wrapG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    wrapG.append(...h.querySelectorAll('use'));
    h.append(wrapG);
    wrapG.setAttribute('mask', 'url(#brush)');
    const done = () => {
      if (wrapG.isConnected) {
        h.append(...wrapG.children);
        wrapG.remove();
      }
      const d = $('defs', h);
      if (d) d.remove();
    };
    const split = SplitText.create('#title span', { type: 'chars', aria: 'none' });
    const tl = gsap.timeline({
      onComplete: () => {
        done();
        split.revert();
      },
    });
    tl.from(split.chars, { yPercent: 60, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: { each: 0.07 } }, 0).to(
      line,
      { strokeDashoffset: 0, duration: 1.5, ease: 'power1.inOut' },
      0.25,
    );
    addEventListener('scroll', () => tl.progress(1), { once: true, passive: true });
  }
  /* 글꼴이 들어온 뒤 높이를 한 번 다시 잰다. 늦게 들어오면 그때 한 번 더 */
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  let late = false;
  const settle = () => {
    refit();
    if (!fresh || late) remeasure();
  };
  Promise.race([fonts.then(() => 1), new Promise((r) => setTimeout(r, 1500))]).then((ok) => {
    late = !ok;
    settle();
    intro();
    if (late) fonts.then(settle);
  });
  addEventListener('load', () => {
    if (/^#(m\d+|receipt)$/.test(location.hash)) go(location.hash.slice(1));
  });
})();
