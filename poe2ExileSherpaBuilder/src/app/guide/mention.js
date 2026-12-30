// ---- 글 안에 아이콘 넣기: 코멘트에서 @이름을 치면 스킬, 보조 젬, 고유 아이템, 패시브, 전직 노드를 찾아 넣는다
// 저장할 때는 {{g:Arc}} 처럼 적는다. g 스킬, s 보조 젬, u 고유 아이템, p 패시브, a 전직. 끝에 |i 가 붙으면 아이콘만 보인다
const MRE = /\{\{([gspau]):([^{}|]{1,80})(\|i)?\}\}/g,
  mAN = id => {
    for (const a in E.AN) {
      const n = E.AN[a].get(id);
      if (n) return [n, a];
    }
    return null;
  };
const mU = k => D.U.find(u => u.n === k && !u.alt) || D.U.find(u => u.n === k);
const mGet = (t, k) => {
  if (t === 'g') {
    const g = D.G.find(q => q.n === k);
    return g && { n: gn(g), h: gIc(g), t: '스킬' };
  }
  if (t === 's') {
    const s = D.P.find(q => q.n === k);
    return s && { n: gn(s), h: sIc(s), t: '보조 젬' };
  }
  if (t === 'u') {
    const u = mU(k);
    return u && { n: gn(u), h: '', t: '고유' };
  }
  const n = t === 'p' ? E.N.get(+k) : mAN(+k)?.[0];
  return n && { n: nm(n), h: nicH(n.id), t: t === 'p' ? '패시브' : '전직' };
};
const mChip = (t, k, i, e) => {
  const z = mGet(t, k);
  return z
    ? `<span class="mc${t === 'u' ? ' mu' : i ? ' io' : ''}" data-mk="${t}:${esc(k)}" data-gt="${t === 'g' || t === 's' ? esc(k) : `#${t}:${esc(k)}`}" aria-label="${esc(z.n)}"${e ? ' contenteditable="false"' : ''}>${z.h}<b>${esc(z.n)}</b></span>`
    : esc(k);
};
// 읽는 글의 http(s) 주소는 새 창으로 여는 링크로 바꾼다 (쓰는 칸에서는 그대로 둔다)
const gyUrl = (t, e) => (e ? esc(t) : esc(t).replace(/https?:\/\/[^\s<>"']+/g, u => `<a class="lk gy-url" href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`));
const gyTx = (s, e) => {
  let o = '',
    p = 0;
  for (const m of String(s || '').matchAll(MRE)) {
    o += gyUrl(s.slice(p, m.index), e) + mChip(m[1], m[2], m[3], e);
    p = m.index + m[0].length;
  }
  return o + gyUrl(String(s || '').slice(p), e);
};
const mcUp = () => {
  if (D && E && r)
    for (const c of document.querySelectorAll('.mc')) {
      const [, t, k] = c.dataset.mk.match(/^(.):(.*)$/),
        z = mGet(t, k);
      if (z) c.innerHTML = `${z.h}<b>${esc(z.n)}</b>`;
    }
};
const mTip = q => {
  const [, t, k] = q.match(/^#(.):(.*)$/) || [];
  if (t === 'u') {
    const u = mU(k);
    return u
      ? `<div class="atp"><b class="u">${esc(gn(u))}</b><small>${esc(T(u.bk || u.b, u.b))}${u.l > 1 ? `, ${u.l}레벨부터` : ''}</small>${u.m.length ? `<ul>${u.m.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}</div>`
      : '';
  }
  const n = t === 'p' ? E.N.get(+k) : mAN(+k)?.[0];
  return n
    ? `<div class="atp">${nicH(n.id)}<b>${esc(nm(n))}</b>${n.s?.length ? `<ul>${n.s.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}${n.e?.o ? `<ul>${n.e.o.map(q => `<li><b>${esc(T(q[3], q[0]))}</b> ${q[1].map(line).join(', ')}</li>`).join('')}</ul>` : ''}</div>`
    : '';
};
// 글 쓰는 칸. textarea처럼 value와 커서 자리를 읽고 쓸 수 있다
const mLen = n =>
  n.nodeType === 3
    ? n.data.length
    : n.nodeName === 'BR' || n.classList?.contains('mc')
      ? 1
      : [...n.childNodes].reduce((a, c) => a + mLen(c), 0);
const mSer = n =>
  n.nodeType === 3
    ? n.data.replace(/\u00a0/g, ' ')
    : n.nodeName === 'BR'
      ? '\n'
      : n.classList?.contains('mc')
        ? `{{${n.dataset.mk}${n.classList.contains('io') ? '|i' : ''}}}`
        : [...n.childNodes].map((c, i) => (i && /^(DIV|P)$/.test(c.nodeName) ? '\n' : '') + mSer(c)).join('');
class GyEd extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ok) return;
    this.dataset.ok = 1;
    const v = this.textContent;
    this.innerHTML = gyTx(v, 1);
    this.contentEditable = 'plaintext-only';
    if (this.contentEditable !== 'plaintext-only') this.contentEditable = 'true';
    this.spellcheck = false;
    this.setAttribute('role', 'textbox');
    this.setAttribute('aria-multiline', !this.dataset.one);
    this.mark();
  }
  mark() {
    const v = this.value;
    this.toggleAttribute('data-e', !v || v === '\n');
    if (v === '\n') this.textContent = '';
  }
  get value() {
    return mSer(this);
  }
  at(end) {
    const s = getSelection();
    if (!s.rangeCount) return 0;
    const g = s.getRangeAt(0),
      n = end ? g.endContainer : g.startContainer,
      o = end ? g.endOffset : g.startOffset;
    if (!this.contains(n)) return 0;
    const q = document.createRange();
    q.setStart(this, 0);
    q.setEnd(n, o);
    return mLen(q.cloneContents());
  }
  get selectionStart() {
    return this.at(0);
  }
  get selectionEnd() {
    return this.at(1);
  }
  pt(o) {
    for (let i = 0; i < this.childNodes.length; i++) {
      const c = this.childNodes[i],
        l = mLen(c);
      if (o <= l && c.nodeType === 3) return [c, o];
      if (o < l || !o) return [this, i];
      o -= l;
    }
    return [this, this.childNodes.length];
  }
  setSelectionRange(a, b) {
    getSelection().setBaseAndExtent(...this.pt(a), ...this.pt(b));
  }
  ins(h) {
    const s = getSelection();
    if (!s.rangeCount || !this.contains(s.anchorNode)) return;
    const g = s.getRangeAt(0);
    g.deleteContents();
    const f = g.createContextualFragment(h),
      l = f.lastChild;
    if (!l) return;
    g.insertNode(f);
    if (l.nodeType === 3) s.collapse(l, l.data.length);
    else s.collapse(l.parentNode, [...l.parentNode.childNodes].indexOf(l) + 1);
    this.fire();
  }
  fire() {
    this.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
customElements.define('gy-ed', GyEd);
const gyEdH = (at, v, ph) => `<gy-ed ${at} data-ph="${esc(ph)}">${esc(v || '')}</gy-ed>`;
// 찾기: 글자를 자모로 풀어서, 치는 중인 글자도 바로 찾는다
const JMc = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',
  JMv = [
    'ㅏ',
    'ㅐ',
    'ㅑ',
    'ㅒ',
    'ㅓ',
    'ㅔ',
    'ㅕ',
    'ㅖ',
    'ㅗ',
    'ㅗㅏ',
    'ㅗㅐ',
    'ㅗㅣ',
    'ㅛ',
    'ㅜ',
    'ㅜㅓ',
    'ㅜㅔ',
    'ㅜㅣ',
    'ㅠ',
    'ㅡ',
    'ㅡㅣ',
    'ㅣ'
  ],
  JMt = [
    '',
    'ㄱ',
    'ㄲ',
    'ㄱㅅ',
    'ㄴ',
    'ㄴㅈ',
    'ㄴㅎ',
    'ㄷ',
    'ㄹ',
    'ㄹㄱ',
    'ㄹㅁ',
    'ㄹㅂ',
    'ㄹㅅ',
    'ㄹㅌ',
    'ㄹㅍ',
    'ㄹㅎ',
    'ㅁ',
    'ㅂ',
    'ㅂㅅ',
    'ㅅ',
    'ㅆ',
    'ㅇ',
    'ㅈ',
    'ㅊ',
    'ㅋ',
    'ㅌ',
    'ㅍ',
    'ㅎ'
  ];
const jamo = s => {
  let o = '';
  for (const c of s.toLowerCase().replace(/[\s'’]/g, '')) {
    const x = c.charCodeAt(0) - 0xac00;
    o += x >= 0 && x < 11172 ? JMc[(x / 588) | 0] + JMv[((x % 588) / 28) | 0] + JMt[x % 28] : c;
  }
  return o;
};
let MX = null,
  MXk = '';
function mIdx() {
  const k = S.lang;
  if (MX && MXk === k) return MX;
  MXk = k;
  MX = [];
  const add = (t, k, n, e, w) => {
    const a = jamo(n),
      b = jamo(e || '');
    MX.push({ t, k: String(k), n, a, b, w });
  };
  for (const g of D.G0) add('g', g.n, gn(g), g.n);
  // 장비·전직이 주는 스킬(D.GR)도 찾는다
  {
    const had = new Set(D.G0.map(g => g.n));
    for (const g of D.GR || []) if (!had.has(g.n)) add('g', g.n, gn(g), g.n);
  }
  for (const s of D.P) add('s', s.n, gn(s), s.n);
  for (const u of D.U) if (!u.alt) add('u', u.n, gn(u), u.n, T(u.bk || u.b, u.b));
  for (const [i, n] of E.N) if (n.t === 1 || n.t === 2) add('p', i, nm(n), n._n || n.n);
  for (const a in E.AN) for (const [i, n] of E.AN[a]) if (n.t === 1 || n.t === 2) add('a', i, nm(n), n._n || n.n, a);
  return MX;
}
const mUse = () => {
  const u = new Set([`g:${r.P.g.n}`]);
  if (r.U) for (const q of r.U.main) u.add('s:' + q.s.n);
  for (const z of [...r.F, ...r.S.use]) {
    u.add('g:' + z.g.n);
    for (const q of [...(z.sup || []), ...(z.lin || [])]) u.add('s:' + q.s.n);
  }
  for (const s of r.E) if (WU[s.id]) u.add('u:' + WU[s.id].n);
  for (const i of r.A.order) u.add('a:' + i);
  for (const i of nodes) u.add('p:' + i);
  return u;
};
const MO = 'gsupa',
  MT = [
    ['', '전체'],
    ['g', '스킬'],
    ['s', '보조 젬'],
    ['u', '고유'],
    ['p', '패시브'],
    ['a', '전직']
  ];
let mT = '';
// 이름을 안 치면 지금 빌드에서 쓰는 것을 먼저, 그다음 등록된 것을 전부 보여 준다
function mFind(q) {
  const j = jamo(q),
    u = mUse(),
    O = [],
    seen = new Set();
  for (const z of mIdx()) {
    if (mT && z.t !== mT) continue;
    const on = u.has(`${z.t}:${z.k}`),
      c = MO.indexOf(z.t);
    let v;
    if (!j) v = (on ? 0 : 10) + c + (z.t === 'a' && z.w !== S.asc ? 1 : 0);
    else {
      const i = z.a.indexOf(j),
        e = z.b ? z.b.indexOf(j) : -1;
      if (i < 0 && e < 0) continue;
      v = z.a === j || z.b === j ? 0 : !i || !e ? 1 : 2;
      if (!on) v += 0.5;
      if (z.t === 'a' && z.w !== S.asc) v += 3;
      v += c / 20;
    }
    O.push([v, z, on]);
  }
  O.sort((a, b) => a[0] - b[0] || (j ? a[1].n.length - b[1].n.length : 0) || a[1].n.localeCompare(b[1].n, 'ko'));
  return O.filter(([, z]) => {
    const k = `${z.t}${z.n}`;
    return seen.has(k) ? 0 : seen.add(k);
  }).map(z => ({ ...z[1], on: z[2] }));
}
const mRow = (z, i) =>
  `<button type="button" role="option" data-mi="${i}" aria-selected="${i === mC}">${mGet(z.t, z.k).h || (z.t === 'u' ? '' : '<span class="nic"></span>')}<b${z.t === 'u' ? ' class="u"' : ''}>${esc(z.n)}</b><small>${z.on ? '<i>사용 중</i>' : ''}${z.t === 'g' ? '스킬' : z.t === 's' ? '보조 젬' : z.t === 'u' ? `고유, ${esc(z.w || '')}` : z.t === 'p' ? '패시브' : `전직, ${esc(cn(z.w))}`}</small></button>`;
// 목록이 길어서 60개씩 이어 붙인다
const mMore = () => {
  const q = MP.querySelector('.ml'),
    n = q ? q.children.length : 0;
  if (q && n < mL.length)
    q.insertAdjacentHTML(
      'beforeend',
      mL
        .slice(n, n + 60)
        .map((z, i) => mRow(z, n + i))
        .join('')
    );
};
const MP = document.createElement('div');
MP.id = 'mpop';
MP.hidden = true;
MP.setAttribute('role', 'listbox');
document.body.append(MP);
let mH = null,
  mL = [],
  mC = 0,
  mEn = 0,
  mTm = 0;
const mShut = () => {
  mH = null;
  mEn = 0;
  mT = '';
  MP.hidden = true;
};
function mLook(t) {
  const s = getSelection(),
    n = s.anchorNode;
  mH = null;
  if (!r || !n || n.nodeType !== 3 || !t.contains(n)) {
    mShut();
    return;
  }
  const a = n.data.slice(0, s.anchorOffset).match(/@([^@\n{}]{0,20})$/);
  if (!a) {
    mShut();
    return;
  }
  mL = mFind(a[1]);
  if (!mL.length && !mT && /\s/.test(a[1])) {
    mShut();
    return;
  }
  mH = { t, n, a: s.anchorOffset - a[0].length, b: s.anchorOffset };
  mC = 0;
  MP.innerHTML = `<div class="mt">${MT.map(([k, n]) => `<button type="button" data-mt="${k}" aria-pressed="${k === mT}">${n}</button>`).join('')}</div>${mL.length ? '<div class="ml"></div><p>이름을 치면 좁혀져요. ↑↓와 Enter로 넣기</p>' : '<p>맞는 이름이 없어요.</p>'}`;
  mMore();
  MP.querySelector('.ml')?.addEventListener('scroll', e => {
    const q = e.target;
    if (q.scrollTop + q.clientHeight > q.scrollHeight - 300) mMore();
  });
  MP.hidden = false;
  const g = document.createRange();
  g.setStart(n, mH.a);
  g.setEnd(n, mH.a + 1);
  const b = g.getBoundingClientRect(),
    w = MP.offsetWidth,
    H = MP.offsetHeight;
  MP.style.left = Math.max(8, Math.min(b.left, innerWidth - w - 8)) + 'px';
  MP.style.top = (b.bottom + 6 + H > innerHeight && b.top - 6 - H > 0 ? b.top - 6 - H : Math.min(b.bottom + 6, innerHeight - H - 8)) + 'px';
}
const mMove = d => {
  if (!mL.length) return;
  if (mC + d >= MP.querySelectorAll('[data-mi]').length - 1) mMore();
  const L = MP.querySelectorAll('[data-mi]');
  L[mC].setAttribute('aria-selected', false);
  mC = (mC + d + L.length) % L.length;
  L[mC].setAttribute('aria-selected', true);
  L[mC].scrollIntoView({ block: 'nearest' });
};
function mPut(i) {
  const h = mH,
    z = mL[i];
  if (!h || !z || !h.n.isConnected) {
    mShut();
    return;
  }
  const { t, n, a } = h,
    b = Math.min(h.b, n.data.length);
  mShut();
  mTm = Date.now();
  t.focus({ preventScroll: true });
  getSelection().setBaseAndExtent(n, a, n, b);
  const sp = S.lang !== 'en' || n.data[b] === ' ' ? '' : ' ';
  t.ins(mChip(z.t, z.k, 0, 1) + sp);
}
const mEd = e => e.target.closest?.('gy-ed');
document.addEventListener('input', e => {
  const t = mEd(e);
  if (!t) return;
  t.mark();
  mLook(t);
});
document.addEventListener(
  'keydown',
  e => {
    const t = mEd(e);
    if (!t) return;
    const nl = e.key === 'Enter';
    if (nl && Date.now() - mTm < 120) {
      e.preventDefault();
      return;
    }
    if (!mH) {
      if (nl && t.dataset.one) e.preventDefault();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      mMove(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      mShut();
    } else if ((nl || e.key === 'Tab') && mL.length) {
      if (e.isComposing) {
        mEn = 1;
        return;
      }
      e.preventDefault();
      mPut(mC);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') mShut();
  },
  true
);
// 한글을 치던 중에 Enter를 누르면 글자가 끝난 다음에 넣는다
document.addEventListener('compositionend', e => {
  if (mEd(e) && mEn && mH) {
    mEn = 0;
    setTimeout(() => {
      if (mH) mPut(mC);
    }, 0);
  }
});
document.addEventListener('beforeinput', e => {
  const t = mEd(e);
  if (t && /^insert(Paragraph|LineBreak)$/.test(e.inputType) && (t.dataset.one || (mH && mL.length) || Date.now() - mTm < 120))
    e.preventDefault();
});
// 복사하면 다른 곳에는 이름만, 이 칸끼리는 아이콘까지 붙는다
const mCopy = e => {
  const t = mEd(e),
    s = getSelection();
  if (!t || s.isCollapsed) return;
  const f = s.getRangeAt(0).cloneContents(),
    v = mSer(f);
  e.preventDefault();
  e.clipboardData.setData('text/x-esg', v);
  e.clipboardData.setData(
    'text/plain',
    v.replace(MRE, (_, a, b) => mGet(a, b)?.n || b)
  );
  if (e.type === 'cut') {
    s.getRangeAt(0).deleteContents();
    t.fire();
  }
};
document.addEventListener('copy', mCopy);
document.addEventListener('cut', mCopy);
document.addEventListener('paste', e => {
  const t = mEd(e);
  if (!t) return;
  e.preventDefault();
  let v = e.clipboardData.getData('text/x-esg') || e.clipboardData.getData('text/plain');
  v = v.replace(/\r/g, '');
  if (t.dataset.one) v = v.replace(/\n/g, ' ');
  t.ins(gyTx(v, 1));
  mShut();
});
document.addEventListener('drop', e => {
  if (mEd(e)) e.preventDefault();
});
MP.addEventListener('pointerdown', e => e.preventDefault());
MP.addEventListener('mousedown', e => e.preventDefault());
MP.addEventListener('click', e => {
  const k = e.target.closest('[data-mt]'),
    b = e.target.closest('[data-mi]');
  if (k && mH) {
    mT = k.dataset.mt;
    mLook(mH.t);
    return;
  }
  if (b) {
    const i = +b.dataset.mi,
      t = mH?.t;
    if (t) {
      getSelection().removeAllRanges();
      mPut(i);
    }
  }
});
document.addEventListener('focusout', e => {
  if (mEd(e)) mShut();
});
addEventListener(
  'scroll',
  e => {
    if (mH && !MP.contains(e.target) && e.target !== mH.t) mShut();
  },
  true
);
addEventListener('resize', mShut);
document.addEventListener('click', e => {
  const c = e.target.closest?.('gy-ed .mc:not(.mu)');
  if (c) {
    c.classList.toggle('io');
    gtHide();
    c.closest('gy-ed').fire();
  }
});
