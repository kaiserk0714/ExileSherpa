// 엔진테스트: 모든 직업·전직을 빠짐없이 넣어 1,000회 넘게 빌드를 뽑고, 결과를 빠짐없이 기록한다
// Engine test: generate 1,000+ builds covering every class and ascendancy and record every result in full.
//
// 사이트(dist/index.html)를 브라우저로 열어 사이트와 같은 엔진(메카닉 자료 1순위)으로 빌드를 만들고, 빌드마다 가이드 코드(ESG2-)도 만든다
// 전직마다 가이드 하나를 만들고, 테스트 레벨이 들어가는 구간에 그 빌드를 넣어 가이드 코드로 저장한다
// 기록: data/engine-test/results.jsonl (한 줄에 1회). 같은 회차 번호가 이미 있으면 건너뛰어 이어서 돈다
// 사용: 저장소 폴더에서 python3 -m http.server 8777 --bind 127.0.0.1 을 띄우고
//   NODE_PATH=<playwright가 있는 node_modules> node src/tools/engine-test/run.js [회차 수(기본 1026)] [시간 한도 초]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.resolve(__dirname, '../../data/engine-test');
const FILE = path.join(OUT, 'results.jsonl');
const TOTAL = +(process.argv[2] || 1026), LIMIT = +(process.argv[3] || 1e9) * 1000;
const LV = [95, 90, 85, 80, 70, 64, 53, 45, 32, 21];
fs.mkdirSync(OUT, { recursive: true });
const done = new Set(fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).id) : []);
const t0 = Date.now();

(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'ko-KR' })).newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.route(/\/dist\/app(\.en)?\.js/, async route => { const res = await route.fetch(); let t = await res.text(); t = t.replace(/\}\s*$/, '\nwindow.__x = s => eval(s);\n}'); await route.fulfill({ response: res, body: t, headers: { ...res.headers(), 'content-type': 'text/javascript' } }); });
  await page.goto('http://127.0.0.1:8777/poe2ExileSherpaBuilder/dist/index.html');
  await page.waitForFunction(() => window.__x && window.__x('typeof amMake') === 'function', null, { timeout: 90000 });
  await page.waitForTimeout(6000);

  // 회차 목록: 전직마다 같은 수만큼, 레벨은 돌아가며, 주력은 그 레벨에 쓸 수 있는 스킬을 섞어서 고른다 (같은 씨앗이면 같은 목록)
  const plan = JSON.parse(await page.evaluate(([total, LV]) => window.__x(`(() => {
    const ascs = D.C.flatMap((c, ci) => c.as_.map(a => [ci, c.n, a[0]]));
    const per = Math.ceil(${total} / ascs.length), out = [];
    let seed = 20270101;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    ascs.forEach(([ci, cn, an], ai) => {
      for (let k = 0; k < per; k++) {
        const lv = ${JSON.stringify(LV)}[(ai + k) % ${LV.length}];
        const C = D.G0.filter(g => E.isMain(g) && gemLv(g) <= lv);
        const g = C[Math.floor(rnd() * C.length)];
        out.push({ id: out.length + 1, ci, cls: cn, asc: an, lv, main: g.n });
      }
    });
    return JSON.stringify(out);
  })()`), [TOTAL, LV]));
  console.log(`회차 ${plan.length}개 (전직 ${new Set(plan.map(p => p.asc)).size}개), 이미 한 것 ${done.size}개`);

  let guideFor = '';
  for (const p of plan) {
    if (done.has(p.id)) continue;
    if (Date.now() - t0 > LIMIT) { console.log('시간 한도로 멈춤. 다시 실행하면 이어서 돌아요'); break; }
    const ts = Date.now();
    let row;
    try {
      if (guideFor !== p.asc) {
        await page.evaluate(([cls, asc]) => window.__x(`(async () => {
          await tabGo('gin'); gyLoad(); amC = ${JSON.stringify(cls)}; amA = ${JSON.stringify(asc)}; amM = '';
          const o = amRead(['제목: [엔진테스트] ' + cn(${JSON.stringify(cls)}) + ' ' + cn(${JSON.stringify(asc)}), '■ 1구간', '설명: 엔진테스트 가이드 틀'].join('\\n'));
          await amMake(o, () => {});
        })()`), [p.cls, p.asc]);
        guideFor = p.asc;
      }
      row = JSON.parse(await page.evaluate(P => window.__x(`(async () => {
        const P = ${JSON.stringify(P)};
        const out = { ...P, ok: 1, err: '' };
        try {
          const g = D.G.find(z => z.n === P.main);
          const sgs = gyG().sg;
          const si = Math.max(0, sgs.findIndex(s => P.lv >= s.f && P.lv <= s.t));
          gyQ = si; gyV = 0; await gyOpenSeg(); gyE = 0; gyV = 0;
          S.main = D.G.indexOf(g); S.lv = P.lv; S.weapon = E.weaponsFor(g, D.C[P.ci].n, P.asc)[0];
          delete S.nm; S.gm = null; S.only = null; S.gs = {}; S.aa = null; S.ri = {}; S.uw = {}; S.uni = 1; S.ak = []; S.dk = []; delete S.fg;
          RB = null; IM = null;
          gen(1);
          // 가이드 구간의 장비는 사이트 '추천 장비'(grGo)로 채운다: 희귀(S.ri)·고유(S.uw)·주얼(S.jw)
          await grGo();
          gen(1);
          const sup = L => (L || []).map(q => [q.s.n, q.s.k || '']);
          const nk = id => { const n = E.N.get(id); return n ? [n.n, n.k || '', n.t] : [String(id), '', -1]; };
          const d = DFN(r, nodes, {}, null) || {};
          let comp = null;
          try { comp = Companion.companionDps({ D, E, K, M: MECH }, r); } catch (e) { comp = { err: String(e.message || e) }; }
          Object.assign(out, {
            seg: si + 1, segRange: sgs[si].f + '~' + sgs[si].t,
            mainKo: g.k || '', weapon: r.P.weapon, weaponKo: E.W[r.P.weapon] || '',
            mainSup: sup(r.U.main),
            skills: r.F.map(z => ({ n: z.g.n, k: z.g.k || '', par: z.par || '', granted: !!z.g.ut, sup: sup([...(z.sup || []), ...(z.lin || [])]) })),
            spirit: r.S.use.map(z => ({ n: z.g.n, k: z.g.k || '', c: z.c, granted: !!z.g.ut, sup: sup([...(z.sup || []), ...(z.lin || [])]) })),
            spiritUsed: r.S.spent, spiritTotal: r.S.tot ?? r.S.budget,
            asc: P.asc, ascNodes: r.A.order.map(i => { const n = E.AN[P.asc].get(i); return n ? [n.n, n.k || '', n.t] : [String(i), '', -1]; }),
            treeCount: nodes.length, tree: nodes.map(nk),
            gear: r.E.map(s => {
              const ri = (S.ri || {})[s.id], un = (S.uw || {})[s.id] || '', u = un && D.U.find(x => x.n === un && !x.alt);
              return {
                slot: s.id,
                uni: un, uniKo: u ? u.k || '' : '',
                base: u ? u.b : ri ? ri.b : (s.base ? s.base[0] : ''),
                baseKo: u ? u.bk || '' : ri ? (KOI?.B[ri.b]?.[0] || '') : (s.base ? s.base[1] : ''),
                quality: ri ? ri.q || 0 : 0,
                mods: u ? u.m.map(i => [D.S[i][0], D.S[i][1] || '']) : ri ? ri.l.map(l => [l, '']) : (s.mods || []).map(m => [m[0], m[1] || ''])
              };
            }),
            jewels: Object.values(S.jw || {}).map(j => ({ base: j.b || '', n: j.n || '', lines: j.l || [] })),
            dps: Math.round((X && X.a && X.a.dps) || 0), bossDps: Math.round((X && X.b && X.b.dps) || 0),
            life: d.life || 0, es: d.es || 0, mana: d.mana || 0, armour: d.ar || 0, evasion: d.ev || 0, res: d.res || [], block: d.blk || 0,
            companion: comp ? { meta: comp.meta || '', skill: comp.skill || '', dps: Math.round(comp.dps || 0), err: comp.err || comp.why || '' } : null
          });
          gyPut(1); gySum();
          out.guide = await gyEnc(gyG());
        } catch (e) { out.ok = 0; out.err = String((e && e.stack) || e).slice(0, 800); }
        return JSON.stringify(out);
      })()`), p));
    } catch (e) {
      row = { ...p, ok: 0, err: String(e.message || e).slice(0, 800) };
      guideFor = '';
    }
    row.ms = Date.now() - ts;
    row.at = new Date().toISOString();
    fs.appendFileSync(FILE, JSON.stringify(row) + '\n');
    done.add(p.id);
    if (p.id % 25 === 0 || !row.ok) console.log(`${p.id}/${plan.length} ${p.cls}/${p.asc} ${p.main} ${p.lv} ${row.ok ? 'ok' : '실패 ' + row.err.slice(0, 120)} ${row.ms}ms`);
  }
  await b.close();
  console.log(`끝: 기록 ${done.size}개`);
})();
