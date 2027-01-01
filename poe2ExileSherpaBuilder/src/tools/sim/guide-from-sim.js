// 시뮬레이션 구간 1등 결과(data/sim-log/pick-*-guide.json)로 가이드를 만들고 가이드 코드(ESG2-)로 저장한다
// 1) 사이트의 AI 가이드 가져오기 형식으로 글·구간 틀을 만들고 2) 구간마다 시뮬레이터 빌드(패시브 순서, 전직, 주력 보조 젬, 보조·정신력 스킬, 장비)를 그대로 넣는다
// Build a guide code from the per-segment simulation winners: guide text through the site's AI import, then each segment's exact simulated build.
// 마지막 인자로 PoB 코드 파일을 주면 마지막 구간은 그 PoB를 그대로 불러와 넣는다(기준 빌드)
// 사용: 저장소 폴더에서 python3 -m http.server 8777 --bind 127.0.0.1 를 띄우고, node tools/sim/guide-from-sim.js <pick 파일> <저장할 코드 파일>  (playwright 필요)
const { chromium } = require('playwright');
const fs = require('fs');
const PICK = process.argv[2], OUT = process.argv[3], FINAL = process.argv[4] ? fs.readFileSync(process.argv[4], 'utf8').trim() : '';
(async () => {
  const pick = JSON.parse(fs.readFileSync(PICK, 'utf8'));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'ko-KR' });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  await page.route(/\/dist\/app(\.en)?\.js/, async route => { const res = await route.fetch(); let t = await res.text(); t = t.replace(/\}\s*$/, '\nwindow.__x = s => eval(s);\n}'); await route.fulfill({ response: res, body: t, headers: { ...res.headers(), 'content-type': 'text/javascript' } }); });
  await page.goto('http://127.0.0.1:8777/poe2ExileSherpaBuilder/dist/index.html');
  await page.waitForFunction(() => window.__x && window.__x('typeof amMake') === 'function', null, { timeout: 60000 });
  await page.waitForTimeout(6000);
  const res = await page.evaluate(async P => {
    window.__PICK = P.pick; window.__FINAL = P.fin;
    return await window.__x(`(async () => {
      const P = window.__PICK, cls = 'Duelist', asc = 'Knight';
      const G = n => D.G.find(g => g.n === n), SP = n => D.P.find(s => s.n === n), A = E.AN[asc];
      const gname = n => (G(n) ? gn(G(n)) : n), sname = n => (SP(n) ? gn(SP(n)) : n);
      const L = [];
      const segs = P.segments;
      const last = segs[segs.length - 1].best;
      L.push('제목: [시뮬레이션] 나이트 레벨 1~95 자동 선택 (' + new Date().toISOString().slice(0, 10) + ')');
      L.push('무기: ' + wn(last.weapon));
      L.push('패시브 전체: 구간마다 사이트 엔진이 고른 패시브에서 새로 찍은 주요 노드만 적었어요. 사람이 고르지 않은 시뮬레이션 결과예요.');
      let prev = null;
      segs.forEach((s, i) => {
        const r = s.best;
        L.push('', '■ ' + (i + 1) + '구간');
        if (!r) { L.push('설명: 이 구간은 결과가 없어요.'); return; }
        const area = r.area === '15티어 맵' ? '15티어 맵' : r.area + ' 지역';
        const top = s.top.slice(1, 4).map(t => t[0] + '(' + t[2] + '초)').join(', ');
        L.push('설명: ' + area + '(레벨 ' + r.lv + ') 시뮬레이션에서 후보 ' + s.total + '개 중 1위. 클리어 ' + r.clear + '초, DPS ' + r.dps.toLocaleString() + ', 생명력 ' + r.life + (r.es ? ', 보호막 ' + r.es : '') + '. 다음 후보: ' + top + (r.squire ? '. 종자 소환은 찍었지만 아직 피해·생존 계산에는 안 넣었어요' : ''));
        L.push('주력: ' + gname(r.main) + ' | ' + r.sup.map(sname).join(', ') + ' | 시뮬레이션 클리어 시간 1위 | ');
        for (const [h, su] of r.helpers) L.push('스킬: ' + gname(h) + ' | ' + su.map(sname).join(', ') + ' | 엔진이 고른 보조 스킬 | ');
        for (const sp of r.spirit) L.push('정신력: ' + gname(sp) + ' |  | 엔진이 고른 정신력 스킬 | ');
        const pa = new Set(prev ? prev.ascNodes : []);
        for (const id of r.ascNodes) { const n = A.get(id); if (!pa.has(id) && n && (n.t === 1 || n.t === 2)) L.push('전직: ' + nm(n) + ' | 엔진이 고른 전직 노드'); }
        const pt = new Set(prev ? prev.tree : []);
        const nt = r.tree.filter(id => !pt.has(id)).map(id => E.N.get(id)).filter(n => n && (n.t === 1 || n.t === 2));
        if (nt.length) L.push('패시브: ' + nt.map(amNm).join(', '));
        L.push('장비: ' + (r.uniques.length ? '시뮬레이션에서 결과가 좋아진 고유: ' + r.uniques.map(u => (D.U.find(x => x.n === u[1]) ? gn(D.U.find(x => x.n === u[1])) : u[1])).join(', ') + '. 나머지는 저항과 생명력을 챙긴 희귀 장비예요.' : '저항과 생명력을 챙긴 희귀 장비예요.'));
        prev = r;
      });
      L.push('', '■ 소개글', '사이트 시뮬레이터가 레벨 구간마다 나이트가 쓸 수 있는 주력 스킬을 모두 빌드로 만들어 장 지역과 15티어 맵에서 돌려 보고, 클리어 시간이 가장 짧은 것을 고른 결과예요. 사람이 고르지 않았어요.', '▶ 1~30레벨', '1~2장 지역 시뮬레이션 기준으로 고른 구간이에요.', '▶ 31~64레벨', '2~6장 지역 시뮬레이션 기준이에요.', '▶ 65레벨부터', '15티어 맵 시뮬레이션 기준이에요. 종자 소환은 전직에 찍었지만 아직 계산에 넣지 않았어요.');
      const text = L.join('\\n');
      await tabGo('gin'); gyLoad(); amC = cls; amA = asc; amM = '';
      const o = amRead(text);
      const bad = await amMake(o, () => {});
      // 사이트 추천 장비 대신 시뮬레이터가 고른 장비(희귀 옵션 줄, 고유)를 그대로 넣는다
      const cmp = [];
      for (let i = 0; i < segs.length; i++) {
        const z = segs[i];
        if (!z.gear) continue;
        gyQ = i; gyV = 0; await gyOpenSeg(); gyE = 0; gyV = 0;
        const site0 = Math.round(X?.a.dps || 0);
        const B9 = z.best, sg9 = gyG().sg[i];
        // 패시브: 이 구간만의 패시브 단계로, 시뮬레이터가 찍은 순서 그대로
        sg9.pl = { n: B9.tree.map(id => [id, 3, 2]), at: {}, c: S.cls, e: 1 };
        delete sg9.np;
        // 전직·스킬: 시뮬레이터 빌드 그대로
        S.main = D.G.findIndex(g => g.n === B9.main);
        S.weapon = B9.weapon;
        delete S.nm;
        S.aa = [...B9.ascNodes];
        S.gm = [...B9.sup];
        S.only = [...B9.helpers.map(h => h[0]), ...B9.spirit];
        S.gs = Object.fromEntries(B9.helpers.map(h => [h[0], [...h[1]]]));
        // 전직이 주는 스킬(종자 소환 등)은 직접 추가 목록으로 장착한다
        const GR9 = B9.helpers.map(h => h[0]).filter(n => D.GU && D.GU.some(g => g.n === n));
        S.only = S.only.filter(n => !GR9.includes(n));
        S.ak = [...GR9]; S.dk = []; S.tb = null; delete S.mg;
        S.ri = Object.fromEntries(z.gear.map(e => [e.id, { b: e.b, q: 0, l: e.l, on: 1, e: 0, m: 0 }]));
        S.uw = { ...z.uni };
        S.uni = 2;
        delete S.fg;
        RB = null;
        gen(1);
        plLive(1);
        gen(1);
        gyPut(1);
        gySum();
        cmp.push([i + 1, z.best.mainKo, 'sim', z.check.dps, 'site before', site0, 'site after', Math.round(X?.a.dps || 0), 'nodes sim/site', B9.tree.length, nodes.length, 'asc', B9.ascNodes.length, r.A.order.length, 'main', r.P.g.n, (r.U.main||[]).map(q=>q.s.n).join('/'), 'granted', [...r.F, ...r.S.use].filter(z=>z.g.ut).map(z=>z.g.n).join('/')]);
      }
      // 기준 PoB: 마지막 구간을 PoB 그대로
      if (window.__FINAL) {
        const i = segs.length - 1;
        gyQ = i; gyV = 0; await gyOpenSeg(); gyE = 0; gyV = 0;
        await loadPob(window.__FINAL);
        gen(1);
        gyPut(1);
        gySum();
        cmp.push([i + 1, 'PoB', 'site', Math.round(X?.a.dps || 0), 'main', r.P.g.n, 'asc', r.A.order.length, 'nodes', nodes.length, 'skills', [...r.F, ...r.S.use].map(z => z.g.n).join('/')]);
      }
      gyQ = 0; await gyOpenSeg(); gyFlush();
      const code = await gyEnc(gyG());
      return { text, bad, cmp, code, n: gyG().n, segs: gyG().sg.map(z => [z.f, z.t, z.n, !!z.st, z.sm ? z.sm.sk.map(k => k[0]).slice(0, 2) : null]) };
    })()`);
  }, { pick, fin: FINAL });
  fs.writeFileSync(OUT, res.code);
  fs.writeFileSync(OUT.replace(/\.txt$/, '.answer.txt'), res.text);
  console.log(JSON.stringify({ n: res.n, bad: res.bad, cmp: res.cmp, segs: res.segs, len: res.code.length }, null, 1));
  await b.close();
})();
