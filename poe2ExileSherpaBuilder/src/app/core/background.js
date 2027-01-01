// ---- 추천 빌드를 뒤에서 계산하기
// 생존 방식 네 가지를 일꾼(engine-worker.js) 여럿이 나눠 만들고, 뽑힌 하나를 그 일꾼이 마저 다듬는다. 결과는 한 번에 만든 것과 같다
// 그동안 화면에는 방식을 비교하지 않은 빠른 빌드를 먼저 보여 주고, 다 되면 바꿔 그린다. 일꾼을 못 쓰는 브라우저에서는 화면에서 바로 계산한다
let bzN = 0;
// '계산 중…' 표시. 여러 계산이 겹쳐도 모두 끝나야 사라진다
const busy = n => {
  bzN = Math.max(0, bzN + n);
  $('bz').hidden = !bzN;
  document.body.classList.toggle('busy', !!bzN);
};
const BG = {
  n: 0, // 띄울 일꾼 수
  off: typeof Worker !== 'function' || !location.protocol.startsWith('http'),
  W: [],
  Q: [], // 기다리는 일
  id: 0,
  rest: 0
};
// 일꾼 하나가 메모리를 수백 MB 쓰므로 PC 성능에 맞춰 1~4개만 띄운다
const bgSize = () => {
  const c = navigator.hardwareConcurrency || 2,
    m = navigator.deviceMemory || 4;
  return c >= 8 && m >= 8 ? 4 : c >= 4 && m >= 4 ? 2 : 1;
};
const bgFail = e => {
  console.warn('background', e);
  BG.off = true;
  const L = [...BG.Q, ...BG.W.map(w => w.job).filter(Boolean)];
  for (const w of BG.W) w.w.terminate();
  BG.W = [];
  BG.Q = [];
  for (const j of L) j.no(e);
};
// 한동안 쓰지 않으면 일꾼을 닫아 메모리를 돌려준다
const bgRest = () => {
  clearTimeout(BG.rest);
  BG.rest = setTimeout(() => {
    if (BG.Q.length || BG.W.some(w => w.job)) return;
    for (const w of BG.W) w.w.terminate();
    BG.W = [];
  }, 90000);
};
const bgPump = () => {
  // 그사이 조건이 바뀌어 필요 없어진 일은 건너뛴다
  const old = BG.Q.filter(j => j.live && !j.live());
  BG.Q = BG.Q.filter(j => !old.includes(j));
  for (const j of old) j.ok({ drop: 1 });
  for (const w of BG.W) {
    if (w.job) continue;
    const i = BG.Q.findIndex(j => !j.w || j.w === w);
    if (i < 0) continue;
    const j = (w.job = BG.Q.splice(i, 1)[0]);
    j.w = w;
    w.w.postMessage({ ...j.msg, id: (j.id = ++BG.id), sw3: E.sw3 });
  }
  bgRest();
};
const bgHire = () => {
  if (BG.W.length) return;
  const files = [...document.scripts].map(s => s.src).filter(s => s.startsWith(AT) && !/\/(app|boot)(\.en)?\.js/.test(s));
  for (let i = bgSize(); i--;) {
    const w = { w: new Worker(AT + 'engine-worker.js'), job: null };
    w.job = { no() {}, ok() {}, id: ++BG.id };
    w.w.onerror = e => bgFail(e.message || 'error');
    w.w.onmessage = ({ data }) => {
      const j = w.job;
      if (!j || data.id !== j.id) return;
      if (data.err) return bgFail(data.err);
      w.job = null;
      j.ok({ v: data.v, w });
      bgPump();
    };
    w.w.postMessage({ what: 'init', id: w.job.id, files, data: new URL(DURL, location.href).href });
    BG.W.push(w);
  }
};
const bgAsk = (msg, w, live) =>
  new Promise((ok, no) => {
    BG.Q.push({ msg, w, live, ok, no });
    bgHire();
    bgPump();
  });
// 계산을 뒤로 넘길 수 있는 빌드인가: 불러온 캐릭터(imN)는 바로 계산해도 빠르다
const bgCan = o => !BG.off && !o.imN && !E.has(o);
const bgIn = L => {
  E.madeIn(L);
  E.onMade?.();
};
// 조건에 맞는 추천 빌드를 미리 만들어 둔다. 끝나면 E.make(o)가 바로 나온다. live: 아직 필요한 계산인지
const bgOn = new Map();
function bgReady(o, live = () => true) {
  if (!bgCan(o)) return Promise.resolve();
  o = JSON.parse(JSON.stringify(o));
  const key = JSON.stringify([E.keyOf(o)]);
  if (bgOn.has(key)) return bgOn.get(key);
  const job = ++BG.id,
    run = (async () => {
      try {
        const R = await Promise.all(E.MODES.map(mode => bgAsk({ what: 'try', job, o, mode }, null, live)));
        if (R.some(x => x.drop)) return;
        const tries = R.map(x => x.v).filter(Boolean),
          m = E.bestOf(tries)?.mode,
          w = R[E.MODES.indexOf(m)]?.w;
        const x = await bgAsk({ what: 'end', job, o, tries }, w, live);
        if (x.drop) return;
        bgIn(x.v);
        if (!E.has(o)) bgFail('empty result'); // 다시 그릴 때 또 뒤로 넘기지 않는다
      } catch (e) {
        // 뒤에서 계산하지 못하면 부른 쪽이 화면에서 바로 계산한다
      } finally {
        bgOn.delete(key);
      }
    })();
  bgOn.set(key, run);
  return run;
}
// 여러 전직을 훑을 때 쓰는 빠른 빌드. more: 이어서 필요한 것들
const bgFastOn = new Map();
const bgFast = (o, more = []) => {
  const go = q => {
    const k = E.keyOf(q);
    if (!bgCan(q)) return Promise.resolve();
    if (!bgFastOn.has(k))
      bgFastOn.set(
        k,
        bgAsk({ what: 'fast', o: JSON.parse(JSON.stringify(q)) })
          .then(x => E.madeIn(x.v))
          .catch(() => {})
          .finally(() => bgFastOn.delete(k))
      );
    return bgFastOn.get(k);
  };
  const p = go(o);
  more.forEach(go);
  return p;
};
// 빌드 보기: 아직 안 만들어 둔 빌드면 뒤에서 계산을 시작하고 true. 다 되면 다시 그린다
// 가이드에서는 만든 결과를 구간에 적어 두므로 임시 빌드를 쓰지 않는다
let bgNow = '';
function bgSoon(o) {
  const key = (bgNow = E.keyOf(o));
  if (GM || !bgCan(o)) return false;
  const mine = () => !GM && bgNow === key && E.keyOf(genO()) === key;
  busy(1);
  bgReady(o, mine).finally(() => {
    busy(-1);
    if (!mine()) return;
    if (bgCan(o) || E.has(o)) gen(1);
    else later(() => gen(1));
  });
  return true;
}
// 가이드: 만든 결과를 바로 구간에 적으므로 다 될 때까지 화면 입력을 막고 기다린다
const bgHold = async o => {
  if (!bgCan(o)) return;
  $('app').inert = true;
  try {
    await bgReady(o);
  } finally {
    $('app').inert = false;
  }
};
// 가이드에서 고른 것을 바꾼 뒤 만들게 될 빌드. keep: 고친 내용을 남기는지 (gen의 keep과 같음)
const bgGuide = keep => {
  if (!GM || (keep && IM)) return;
  const o = { ...genO(), im: undefined, imN: undefined };
  return bgHold(keep ? o : { ...o, boost: [], uw: {}, uni: S.uni === 2 ? 1 : S.uni });
};
// 남은 포인트를 채울 때 보는 추천 빌드. 만들어 둔 것이 없으면 빠른 빌드로 채운다
const recMake = () => {
  const o = { ...S, im: undefined, imN: undefined };
  return E.make(E.has(o) ? o : { ...o, fast: 1 });
};
