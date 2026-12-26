// ---- 가이드 코드 → 구간을 모두 담은 PoB 코드 하나 (PoB의 Loadouts)
function gyMergePob(xml, names) {
  const P = xml.map(x => new DOMParser().parseFromString(x, 'application/xml')),
    base = P[P.length - 1],
    root = base.documentElement,
    one = (d, t) => d.documentElement.getElementsByTagName(t)[0],
    empty = e => {
      while (e.firstChild) e.firstChild.remove();
      return e;
    };
  const src = P.map(d => d.cloneNode(true)),
    S0 = empty(one(base, 'Skills')),
    I0 = empty(one(base, 'Items')),
    T0 = empty(one(base, 'Tree'));
  let C0 = one(base, 'Config'),
    n = 0;
  if (!C0 && src.some(d => one(d, 'Config'))) C0 = root.insertBefore(base.createElement('Config'), one(base, 'Notes'));
  if (C0) empty(C0);
  src.forEach((d, i) => {
    const id = String(i + 1),
      tag = (e, k) => {
        const q = base.importNode(e, true);
        if (k !== 'Spec') q.setAttribute('id', id);
        q.setAttribute('title', names[i]);
        return q;
      },
      map = {};
    for (const it of [...one(d, 'Items').children].filter(e => e.tagName === 'Item')) {
      const q = base.importNode(it, true);
      map[it.getAttribute('id')] = String(++n);
      q.setAttribute('id', String(n));
      I0.append(q);
    }
    const set = tag(one(d, 'ItemSet'), 'ItemSet'),
      sp = tag(one(d, 'Spec'), 'Spec'),
      cf = one(d, 'ConfigSet');
    for (const e of [...set.getElementsByTagName('Slot'), ...sp.getElementsByTagName('Socket')])
      if (map[e.getAttribute('itemId')]) e.setAttribute('itemId', map[e.getAttribute('itemId')]);
    I0.append(set);
    T0.append(sp);
    S0.append(tag(one(d, 'SkillSet'), 'SkillSet'));
    if (C0) {
      const c = cf ? tag(cf, 'ConfigSet') : base.createElement('ConfigSet');
      c.setAttribute('id', id);
      c.setAttribute('title', names[i]);
      C0.append(c);
    }
  });
  const last = String(src.length);
  T0.setAttribute('activeSpec', last);
  S0.setAttribute('activeSkillSet', last);
  I0.setAttribute('activeItemSet', last);
  if (C0) C0.setAttribute('activeConfigSet', last);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(root);
}
// 가이드를 잠깐 화면에 올려 구간마다 XML을 만들고, 끝나면 보던 상태와 저장값을 그대로 되돌린다
let gyCv = null,
  gyInfo = null; // 마지막 구간의 직업·전직·스킬·DPS (빌드 소개 카드)
// step(끝난 구간 수, 전체 구간 수): 진행 표시용
function gyToPob(code, step) {
  return (gyCv ||= gyConvertPob(code, step).finally(() => (gyCv = null)));
}
async function gyConvertPob(code, step = () => {}) {
  const g = await gyDec(code),
    sg = g.sg.filter(s => s.st);
  if (!sg.length) throw new Error('no_build');
  if (GM) gyFlush();
  gyLoad();
  const keys = ['poe2gen', 'poe2guide2'],
    store = keys.map(k => localStorage.getItem(k)),
    was = { S: JSON.stringify(S), IM, PK, HS, RB, GM, gyL, gyI, gyQ, gyV, gyE, gyP0 };
  const xml = [];
  try {
    await loadUR();
    GM = 1;
    gyL = [g];
    gyI = 0;
    gyV = 1;
    gyE = 0;
    step(0, sg.length);
    for (const s of sg) {
      gyQ = g.sg.indexOf(s);
      await gyState(gyRaw(g, s.st));
      r.ch = chPob();
      xml.push(w3Nat((a, b) => pobXML(D, r, E, nodes, WU, a, b, ttPob())));
      step(xml.length, sg.length);
      gyInfo = { c: D.C[S.cls].n, a: S.asc, k: r.P.g.n, d: hX()?.a.dps || 0 };
    }
  } finally {
    clearTimeout(gyTm);
    gyTm = 0;
    ({ GM, gyL, gyI, gyQ, gyV, gyE, gyP0 } = was);
    const q = JSON.parse(was.S);
    IM = was.IM;
    PK = was.PK;
    Object.assign(S, { pob: q.pob, p0: q.p0 });
    await gyState(q);
    HS = was.HS;
    RB = was.RB;
    keys.forEach((k, i) => (store[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, store[i])));
    tabs();
  }
  return pobCode(
    xml.length < 2 ? xml[0] : gyMergePob(xml, sg.map((s, i) => `${i + 1}. Lv ${s.f}-${s.t}`))
  );
}
// 누른 직후에 복사를 걸어 두고 내용은 변환이 끝나면 채운다 (오래 걸려도 복사가 막히지 않는다)
async function gyCopyPob(code, say2) {
  const p = gyToPob(code);
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': p.then(t => new Blob([t], { type: 'text/plain' })) })]);
    say2();
  } catch (e) {
    await copy(await p, 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.');
  }
}
