// ---- 전직 판 확대·축소·이동
let av = { z: 1, x: 0, y: 0, k: '' };
const avB = () => $('t-asc').querySelector('.board'),
  avV = () => {
    const g = avB()?.querySelector('svg');
    if (!g) return;
    const [w, h] = av.d,
      W1 = w / av.z,
      H1 = h / av.z;
    av.x = Math.max(-W1 * 0.6, Math.min(w - W1 * 0.4, av.x));
    av.y = Math.max(-H1 * 0.6, Math.min(h - H1 * 0.4, av.y));
    g.setAttribute('viewBox', `${av.x} ${av.y} ${W1} ${H1}`);
    avB().style.touchAction = av.z > 1.01 ? 'none' : 'pan-y';
  };
function avInit(w, h) {
  const k = S.asc + w;
  if (av.k !== k || MOB()) av = { z: 1, x: 0, y: 0, k };
  av.d = [w, h];
  avV();
}
const avP = e => {
    const g = avB().querySelector('svg'),
      p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse());
    return [p.x, p.y];
  },
  avZ = (f, p) => {
    // 휴대폰은 전직 판을 고정 크기로 둔다(확대·축소·이동 없음)
    if (MOB()) return;
    const z = Math.max(0.6, Math.min(5, av.z * f));
    p = p || [av.x + av.d[0] / av.z / 2, av.y + av.d[1] / av.z / 2];
    const q = av.z / z;
    av.x = p[0] - (p[0] - av.x) * q;
    av.y = p[1] - (p[1] - av.y) * q;
    av.z = z;
    avV();
  };
{
  const T0 = $('t-asc'),
    P = new Map();
  let mv = 0,
    pd = 0;
  T0.addEventListener(
    'wheel',
    e => {
      if (!e.target.closest('.board')) return;
      e.preventDefault();
      avZ(e.deltaY < 0 ? 1.18 : 1 / 1.18, avP(e));
    },
    { passive: false }
  );
  T0.addEventListener('pointerdown', e => {
    if (!e.target.closest('.board svg')) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) mv = 0;
    pd = 0;
  });
  addEventListener('pointermove', e => {
    const o = P.get(e.pointerId);
    if (!o || !avB()) return;
    if (P.size === 1) {
      mv += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]);
      if (mv > 5 && (e.pointerType === 'mouse' || av.z > 1.01)) {
        const s = avB().querySelector('svg').getScreenCTM().a;
        av.x -= (e.clientX - o[0]) / s;
        av.y -= (e.clientY - o[1]) / s;
        avV();
        avB().classList.add('drag');
      }
      P.set(e.pointerId, [e.clientX, e.clientY]);
    } else {
      P.set(e.pointerId, [e.clientX, e.clientY]);
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pd) avZ(d / pd, avP({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }));
      pd = d;
      mv = 99;
    }
  });
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(t, e => {
      P.delete(e.pointerId);
      pd = 0;
      avB()?.classList.remove('drag');
    });
  T0.addEventListener(
    'click',
    e => {
      if (mv > 5 && e.target.closest('.board svg')) {
        e.stopPropagation();
        mv = 0;
        return;
      }
      const b = e.target.closest('[data-az]');
      if (b) {
        if (+b.dataset.az) avZ(+b.dataset.az);
        else {
          av.z = 1;
          av.x = av.y = 0;
          avV();
        }
      }
    },
    true
  );
}
