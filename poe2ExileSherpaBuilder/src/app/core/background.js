// ---- 추천 빌드를 뒤에서 계산하기
// 생존 방식 네 가지를 일꾼(engine-worker.js) 여럿이 나눠 만들고, 뽑힌 하나를 그 일꾼이 마저 다듬는다. 결과는 한 번에 만든 것과 같다
// 그동안 화면에는 방식을 비교하지 않은 빠른 빌드를 먼저 보여 주고, 다 되면 바꿔 그린다. 일꾼을 못 쓰는 브라우저에서는 화면에서 바로 계산한다
let bzN = 0;
// 진행률: 지금 기다리는 일들(L)이 끝난 만큼. 하는 중인 일은 전에 걸린 시간(sec, 초)으로 어림한다. 줄어들지 않고, 다 끝나기 전에는 99%까지만 오른다
const BP = { L: [], top: 0, t: 0, sec: { init: 2, try: 5, end: 3, level: 8, fast: 3 } };
const bpItem = k => ({ k, t0: 0, done: 0 }),
  bpRun = z => {
    z.t0 ||= performance.now();
  },
  bpEnd = z => {
    if (z.t0 && !z.done) BP.sec[z.k] = (BP.sec[z.k] + (performance.now() - z.t0) / 1000) / 2;
    z.done = 1;
  };
const bpSet = L => {
  BP.L = L;
  BP.top = 0;
  bpDraw();
};
const bpDraw = () => {
  let a = 0,
    b = 0;
  for (const z of BP.L) {
    const s = BP.sec[z.k];
    b += s;
    a += z.done ? s : z.t0 ? s * 0.95 * (1 - Math.exp((-1.5 * (performance.now() - z.t0)) / 1000 / s)) : 0;
  }
  BP.top = Math.max(BP.top, b ? Math.min(99, Math.floor((a / b) * 100)) : 0);
  $('bzp').textContent = BP.top + '%';
};
// 화면을 한 번 그린 뒤에 이어서 한다. 창이 가려져 있으면 그리기가 멈추므로 0.2초 안에 안 그려지면 그냥 이어 간다
const painted = f => {
  let on = 0;
  const go = () => {
    if (!on) setTimeout(f, 0);
    on = 1;
  };
  requestAnimationFrame(go);
  setTimeout(go, 200);
};
// '계산 중 n%' 표시. 여러 계산이 겹쳐도 모두 끝나야 사라진다
const busy = n => {
  if (!bzN && n > 0) bpSet([]);
  bzN = Math.max(0, bzN + n);
  clearInterval(BP.t);
  if (bzN) BP.t = setInterval(bpDraw, 200);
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
    if (j.it) bpRun(j.it);
    w.w.postMessage({ ...j.msg, id: (j.id = ++BG.id), sw3: E.sw3 });
  }
  bgRest();
};
const bgHire = () => {
  if (BG.W.length) return;
  BG.init = bpItem('init');
  bpRun(BG.init);
  const files = [...document.scripts].map(s => s.src).filter(s => s.startsWith(AT) && !/\/(app|boot)(\.en)?\.js/.test(s));
  for (let i = bgSize(); i--;) {
    const w = { w: new Worker(AT + 'engine-worker.js'), job: null };
    w.job = { no() {}, ok() {}, id: ++BG.id, it: BG.init };
    w.w.onerror = e => bgFail(e.message || 'error');
    w.w.onmessage = ({ data }) => {
      const j = w.job;
      if (!j || data.id !== j.id) return;
      if (data.err) return bgFail(data.err);
      w.job = null;
      if (j.it) bpEnd(j.it);
      j.ok({ v: data.v, w });
      bgPump();
    };
    w.w.postMessage({ what: 'init', id: w.job.id, files, data: new URL(DURL, location.href).href });
    BG.W.push(w);
  }
};
// it: 진행률에 넣을 칸 (bpItem)
const bgAsk = (msg, w, live, it) =>
  new Promise((ok, no) => {
    BG.Q.push({ msg, w, live, it, ok, no });
    bgHire();
    bgPump();
  });
// 계산을 뒤로 넘길 수 있는 빌드인가: 불러온 캐릭터(imN)는 바로 계산해도 빠르다
const bgCan = o => !BG.off && !o.imN && !E.has(o);
const bgIn = L => {
  E.madeIn(L);
  for (const c of new Set(L.filter(x => !x[1].fast).map(x => x[1].c))) E.onMade?.(c);
};
// 나머지 생존 방식도 이어서 다듬어 둔다. 메뉴에서 고르면 바로 바뀐다
const bgMore = (o, job, tries, at) => {
  const best = E.bestOf(tries).mode,
    same = q => E.keyOf({ ...q, want: '' }),
    k0 = same(o),
    live = () => !GM && !IM && same(genO()) === k0;
  for (const { mode } of tries) {
    const q = { ...o, want: mode === best ? '' : mode },
      key = JSON.stringify([E.keyOf(q)]);
    if (!bgCan(q) || bgOn.has(key)) continue;
    const it = bpItem('end'),
      run = bgAsk({ what: 'end', job, o: q, tries }, at(q), live, it)
        .then(x => {
          if (x.drop) return;
          bgIn(x.v);
          svmUp();
        })
        .catch(() => {})
        .finally(() => bgOn.delete(key));
    run.L = [it];
    bgOn.set(key, run);
  }
};
// 조건에 맞는 추천 빌드를 미리 만들어 둔다. 끝나면 E.make(o)가 바로 나온다. live: 아직 필요한 계산인지
const bgOn = new Map();
function bgReady(o, live = () => true) {
  if (!bgCan(o)) return Promise.resolve();
  o = JSON.parse(JSON.stringify(o));
  const key = JSON.stringify([E.keyOf(o)]);
  if (bgOn.has(key)) {
    bpSet(bgOn.get(key).L);
    return bgOn.get(key);
  }
  // 같은 캐릭터의 95레벨 결과가 기록에 있으면 그것을 바탕으로 레벨만 맞춘다
  const g = E.goal(o);
  if (g !== o && E.has(g)) {
    const it = bpItem('level'),
      run = bgAsk({ what: 'level', o, made: E.madeOut(g) }, null, live, it)
        .then(x => {
          if (x.drop) return;
          bgIn(x.v);
          if (!E.has(o)) bgFail('empty result');
        })
        .catch(() => {})
        .finally(() => bgOn.delete(key));
    run.L = BG.init.done ? [it] : [BG.init, it];
    bpSet(run.L);
    bgOn.set(key, run);
    return run;
  }
  const job = ++BG.id,
    L = [...E.MODES.map(() => bpItem('try')), bpItem('end')],
    run = (async () => {
      try {
        const R = await Promise.all(E.MODES.map((mode, i) => bgAsk({ what: 'try', job, o, mode }, null, live, L[i])));
        if (R.some(x => x.drop)) return;
        const tries = R.map(x => x.v).filter(Boolean),
          at = q => R[E.MODES.indexOf(tries.length && E.pickOf(q, tries).mode)]?.w;
        const x = await bgAsk({ what: 'end', job, o, tries }, at(o), live, L[4]);
        if (x.drop) return;
        bgIn(x.v);
        if (!E.has(o)) bgFail('empty result'); // 다시 그릴 때 또 뒤로 넘기지 않는다
        else if (!GM && tries.length) bgMore(o, job, tries, at);
      } catch (e) {
        // 뒤에서 계산하지 못하면 부른 쪽이 화면에서 바로 계산한다
      } finally {
        bgOn.delete(key);
      }
    })();
  if (!BG.init.done) L.unshift(BG.init);
  run.L = L;
  bpSet(L);
  bgOn.set(key, run);
  return run;
}
// 여러 전직을 훑을 때 쓰는 빠른 빌드. more: 이어서 필요한 것들. it: 진행률 칸들 (o, more 순서)
const bgFastOn = new Map();
const bgFast = (o, more = [], it = []) => {
  const go = (q, i) => {
    const k = E.keyOf(q);
    if (!bgCan(q)) return Promise.resolve();
    if (!bgFastOn.has(k))
      bgFastOn.set(
        k,
        bgAsk({ what: 'fast', o: JSON.parse(JSON.stringify(q)) }, null, null, it[i])
          .then(x => E.madeIn(x.v))
          .catch(() => {})
          .finally(() => bgFastOn.delete(k))
      );
    return bgFastOn.get(k);
  };
  const p = go(o, 0);
  more.forEach((q, i) => go(q, i + 1));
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
  const o = { ...S, want: S.sv || '', im: undefined, imN: undefined };
  return E.make(E.has(o) ? o : { ...o, fast: 1 });
};
