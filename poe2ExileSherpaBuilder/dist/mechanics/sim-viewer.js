// 기제 데이터 뷰어의 '시뮬레이션' 탭 (export.js가 dist/mechanics/sim-viewer.js로 복사한다)
// 사이트 화면(../index.html)을 그대로 띄워 직업·전직·주력 스킬을 고르고, 그 빌드로 맵 한 판을 버튼으로 돌린다.
// Simulation tab of the mechanics viewer. Embeds the site page for build selection and runs one map per click.
(() => {
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'k' : Math.round(v).toLocaleString());
  const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const SUB = [['build', '빌드'], ['gear', '장비 판단'], ['log', '진행 기록'], ['kills', '처치 통계'], ['triggers', '발동 집계'], ['usage', '빌드 사용 내역'], ['map', '지도 속성']];
  let P = null, B = null, PLAN = null, CTX = null, last = null, sub = 'build', loading = null, EN = null;

  function mount() {
    const nav = document.querySelector('nav.entity-tabs');
    if (!nav || $('#sim-tab')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sim-tab';
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '시뮬레이션';
    nav.append(btn);
    const root = document.createElement('section');
    root.id = 'sim-root';
    root.hidden = true;
    root.innerHTML = `
      <div class="subnav-shell">
        <strong>빌드</strong>
        <div class="controls" style="margin-top:0">
          <label class="sim-lab">직업 <select id="sim-cls"></select></label>
          <label class="sim-lab">전직 <select id="sim-asc"></select></label>
          <label class="sim-lab">주력 스킬 <select id="sim-main"></select></label>
          <label class="sim-lab">레벨 <select id="sim-lv">${[100, 95, 90, 85, 80, 70, 64, 60, 53, 45, 32, 21, 15, 5].map(v => `<option${v === 95 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          <button type="button" class="stats-toggle" id="sim-gen">빌드 만들기</button>
        </div>
        <div class="controls" style="margin-top:6px">
          ${[1, 2, 3].map(k => `<label class="sim-lab">호신부 ${k} <select class="sim-charm" data-k="${k}"></select></label>`).join('')}
        </div>
        <strong style="display:block;margin-top:10px">시뮬레이션 설정</strong>
        <div class="controls" style="margin-top:0">
          <label class="sim-lab">지역 <select id="sim-tier">${[['1장', '1~15'], ['2장', '16~32'], ['3장', '33~45'], ['4장', '46~53'], ['5장', '54~60'], ['6장', '61~64']].map(([n, l], i) => `<option value="a${i + 1}">${n} 지역 (지역 레벨 ${l})</option>`).join('')}${Array.from({ length: 16 }, (_, i) => `<option value="${i + 1}"${i + 1 === 15 ? ' selected' : ''}>${i + 1}티어 (지역 레벨 ${65 + i})</option>`).join('')}</select></label>
          <label class="sim-lab">몬스터 수 <select id="sim-mode"><option value="avg">평균 (일반 1,500~2,000)</option><option value="max">최대 (일반 3,000~4,000)</option></select></label>
          <label class="sim-lab">맵 <select id="sim-map"><option value="">무작위</option></select></label>
          <button type="button" class="folder-button" id="sim-run">시뮬레이션 실행</button>
        </div>
        <p class="muted" id="sim-msg" role="status" style="margin:8px 0 0">직업·전직·주력 스킬을 고르고 '빌드 만들기'를 누르세요. 지도 속성은 실행할 때마다 무작위로 정해집니다.</p>
      </div>
      <div class="stats" id="sim-stats"></div>
      <nav class="sim-sub" aria-label="시뮬레이션 하위 탭">${SUB.map(([k, t]) => `<button type="button" data-sim-sub="${k}" aria-pressed="${k === sub}">${t}</button>`).join('')}</nav>
      <div id="sim-body" class="detail sim-pane"></div>`;
    const panels = $('#panels');
    panels.parentNode.insertBefore(root, panels);
    btn.addEventListener('click', () => show(true));
    document.querySelectorAll('[data-entity-type]').forEach(b => b.addEventListener('click', () => show(false)));
    root.querySelectorAll('[data-sim-sub]').forEach(b => b.addEventListener('click', () => { sub = b.dataset.simSub; paint(); }));
    $('#sim-gen').addEventListener('click', makeBuild);
    // 직업·전직·주력 스킬·레벨을 바꾸면 이전 빌드 결과는 지운다 (다른 빌드 정보가 남아 보이지 않게)
    $('#sim-cls').addEventListener('change', () => { fillAsc(); clearBuild(); });
    $('#sim-asc').addEventListener('change', () => { fillMain(); clearBuild(); });
    $('#sim-main').addEventListener('change', () => clearBuild());
    $('#sim-lv').addEventListener('change', () => clearBuild());
    $('#sim-run').addEventListener('click', runOnce);
  }

  let saved = null;
  function show(on) {
    const root = $('#sim-root');
    if (on === !root.hidden) return;
    const hideList = ['#panels', 'header .controls', '#player-views', '#monster-views'].map(q => document.querySelector(q)).filter(Boolean);
    if (on) {
      saved = hideList.map(el => [el, el.hidden]);
      hideList.forEach(el => { el.hidden = true; });
      document.querySelectorAll('[data-entity-type]').forEach(b => b.setAttribute('aria-pressed', 'false'));
    } else if (saved) {
      // 다른 탭으로 돌아갈 때는 목록과 검색칸만 되돌리고, 하위 탭은 뷰어가 다시 정한다
      saved.forEach(([el, h]) => { if (el.matches('#panels, header .controls')) el.hidden = h; });
      saved = null;
    }
    root.hidden = !on;
    $('#sim-tab').setAttribute('aria-pressed', String(on));
    if (on) { loadData(); paint(); }
  }

  const say = (t, cls = 'muted') => { const m = $('#sim-msg'); m.className = cls; m.textContent = t; };

  async function loadData() {
    if (P || loading) return loading;
    say('시뮬레이션 자료를 불러오는 중입니다 (몬스터 자료 약 10MB)…');
    const lines = async f => (await (await fetch(f)).text()).split(/\r?\n/).filter(Boolean).map(JSON.parse);
    loading = (async () => {
      const [levels, monsters, areas, rules, waystone, modPool, players, manifest] = await Promise.all([
        lines('monster-levels.jsonl'), lines('monster-details.jsonl'), lines('world-areas.jsonl'), lines('monster-rules.jsonl'),
        lines('waystone-mods.jsonl'), lines('monster-mod-pool.jsonl'), lines('player-sources.jsonl'), fetch('manifest.json').then(r => r.json())
      ]);
      await loadEngine();
      const [catalog, equip, affix] = await Promise.all([lines('catalog.jsonl'), lines('equipment-sources.jsonl'), fetch('../affix.json').then(r => r.json())]);
      CTX = { ...EN, A: affix, skillFx: new Map(catalog.filter(c => c.skill_effects).map(c => [c.name.en, c.skill_effects])), uniqFx: new Map(equip.map(c => [c.name.en, c])) };
      P = SimCore.prepare({ levels, monsters, areas, rules, waystone, modPool, players, calibration: manifest.counts.pinnacle_life_calibration });
      $('#sim-map').innerHTML = '<option value="">무작위</option>' + [...P.maps].sort((a, b) => a.base_name.localeCompare(b.base_name)).map(m => `<option value="${esc(m.id)}">${esc(m.base_name)} (몬스터 ${m.monster_ids.length})</option>`).join('');
      fillCharms();
      fillCls();
      say(`자료 준비 완료 · 맵 ${P.maps.length}곳, 몬스터 ${P.monsters.size}종, 경로석 옵션 ${P.waystone.length}개, 희귀 수정자 ${P.rareMods.length}개, 성소 ${P.shrines.length}종`);
    })().catch(e => { say('시뮬레이션 자료를 읽지 못했습니다: ' + e.message, 'error'); loading = null; });
    return loading;
  }

  // 사이트와 같은 계산 파일(../engine.js 등)과 자료(../data.json)를 불러 빌드를 직접 만든다
  async function loadEngine() {
    if (EN) return EN;
    // 엔진 파일 순서는 engine/files.txt 하나로 정한다. 메카닉 자료 묶음을 먼저 읽는다 (cowork/rule.md)
    const v = window.SIM_ENGINE_V || Math.floor(Date.now() / 864e5);
    const files = (await (await fetch(`../files.txt?v=${v}`)).text()).split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
    const add = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => no(new Error(src)); document.head.append(el); });
    for (const [p, k] of [['skill', 'manifest'], ['gear', 'passiveNodes'], ['monster', 'monsterDetails']]) if (!window.MECHANICS_DATA?.[k]) await add(`mechanics-data-${p}.js?v=${v}`);
    for (const f of files) await add(`../${f}.js?v=${v}`);
    const D = (await (await fetch('../data.json')).json())[0];
    D.G0 = D.G;
    D.G = [...D.G, ...(D.GR || [])];
    const MX = makeMech(window.MECHANICS_DATA);
    addGranted(D, MX);
    const E = makeEngine(D, D.ASC, D.SPI, MX), K = makeCalc(D, E);
    K.dfn = makeDef(D, E);
    E.opt.pickSup = K.pickSup;
    E.opt.nodeVal = K.nodeVal;
    E.opt.objective = K.objective;
    EN = { D, E, K, M: MX, RES: makeRes(D, E) };
    return EN;
  }
  const ko = z => (z && (z.k || z.n)) || '';
  function fillCls() {
    $('#sim-cls').innerHTML = EN.D.C.map((c, i) => `<option value="${i}">${esc(c.n)}</option>`).join('');
    fillAsc();
  }
  function fillAsc() {
    const c = EN.D.C[+$('#sim-cls').value];
    $('#sim-asc').innerHTML = c.as_.map(a => `<option value="${esc(a[0])}">${esc(a[0])}</option>`).join('');
    fillMain();
  }
  function fillMain() {
    const { D, E } = EN, c = D.C[+$('#sim-cls').value], asc = $('#sim-asc').value;
    const list = D.G0.filter(g => E.isMain(g) && E.weaponsFor(g, c.n, asc).length).sort((a, b) => ko(a).localeCompare(ko(b), 'ko'));
    $('#sim-main').innerHTML = list.map(g => `<option value="${D.G.indexOf(g)}">${esc(ko(g))} (${esc(g.n)})</option>`).join('');
  }
  function fillCharms() {
    const opts = '<option value="">없음</option>' + P.charmBases.map(b => `<option>${esc(b.name)}</option>`).join('');
    const def = ['Thawing Charm', 'Staunching Charm', 'Silver Charm'];
    document.querySelectorAll('.sim-charm').forEach((el, i) => { el.innerHTML = opts; el.value = P.charmBases.some(b => b.name === def[i]) ? def[i] : ''; });
  }
  function charmsPicked() {
    return [...document.querySelectorAll('.sim-charm')].map(el => P.charmBases.find(b => b.name === el.value)).filter(Boolean)
      .map(b => ({ name: b.name, event: b.trigger_event, used: b.values.charges_used, max: b.values.charges_max, duration: b.values.duration, buff: b.text.join(', '), trigger: b.trigger_text }));
  }

  // 지역 고르기: a1~a6은 1~6장 지역(그 장 지역 레벨, 몬스터 수는 지역 하나 기준), 숫자는 맵 티어
  function simArea() {
    const v = $('#sim-tier').value;
    return v[0] === 'a' ? { act: +v.slice(1), level: +$('#sim-lv').value } : { tier: +v };
  }
  function clearBuild(msg) {
    B = null; PLAN = null; last = null; treeCat = '';
    say(msg || "선택이 바뀌었습니다. '빌드 만들기'를 누르면 새 빌드로 계산합니다.");
    paint();
  }
  async function makeBuild() {
    await loadData();
    if (!EN) return;
    clearBuild('빌드를 만드는 중입니다…');
    try { await makeBuild0(); } catch (e) { clearBuild('빌드를 만들지 못했습니다: ' + e.message); $('#sim-msg').className = 'error'; }
  }
  async function makeBuild0() {
    const { D, E, K } = EN, cls = +$('#sim-cls').value, c = D.C[cls], asc = $('#sim-asc').value, main = +$('#sim-main').value, g = D.G[main];
    say(`빌드를 만드는 중입니다 · ${c.n}/${asc} · ${ko(g)} (몇 초 걸립니다)`);
    await new Promise(r => setTimeout(r, 30));
    let r, CT;
    try {
      CT = GearPlan.chooseTree(CTX, { cls, asc, main, lv: +$('#sim-lv').value, style: 'bal', weapon: E.weaponsFor(g, c.n, asc)[0], boost: [], uni: 1, qp: 0 });
      r = CT.r;
    } catch (e) { say('빌드를 만들지 못했습니다: ' + e.message, 'error'); return; }
    const nodes = r.T.order;
    say(`장비를 판단하는 중입니다 · 방어 방식, 희귀 옵션, 고유 후보 시뮬레이션 (몇 초 걸립니다)`);
    await new Promise(q => setTimeout(q, 30));
    CTX.charms = charmsPicked();
    try { CTX.runOpt = simArea().act ? simArea() : {}; PLAN = GearPlan.plan(CTX, r, P, SimCore, { tier: simArea().tier || 15 }); PLAN.trees = CT.tries; } catch (e) { say('장비 판단에 실패했습니다: ' + e.message, 'error'); return; }
    const M = PLAN.after, x = M.x, d = M.d, gains = M.gains;
    const supOf = z => (z.sup || []).map(s => ko(s.s || s)).filter(Boolean);
    const gear = PLAN.gear.map(e => {
      const u = PLAN.uni[e.id];
      if (u) { const L = u.m.map(i => D.S[i] || ['']); return { sl: e.sl, uni: true, base: u.bk || u.b, use: ko(u), mods: L.map(l => l[1] || l[0]), en: L.map(l => l[0]) }; }
      return { sl: e.sl, base: Array.isArray(e.base) ? e.base[1] || e.base[0] : e.base, use: '', mods: (e.mods || []).map(m => (Array.isArray(m) ? m[1] || m[0] : m)), en: (e.mods || []).map(m => (Array.isArray(m) ? m[0] : m)) };
    });
    const AN = E.AN[asc];
    B = {
      name: `${c.n}/${asc} · ${ko(g)}`,
      x, d, gains, tags: g.st || [], rate: x.a.rate || 1, charms: charmsPicked(),
      tree: { nodes: new Set(nodes), sum: GearPlan.treeSummary(CTX, nodes, PLAN.dt.type) },
      info: {
        main: { name: ko(g), en: g.n, sup: (r.U && r.U.main || []).map(s => ko(s.s || s)).filter(Boolean) },
        helpers: (r.F || []).map(z => ({ name: ko(z.g), sup: supOf(z), why: z.k || '' })),
        spiritBudget: { act: (r.S && r.S.budget || 0) - (r.P.spGear || 0), gear: r.P.spGear || 0, spent: r.S && r.S.spent || 0 },
        spirit: (r.S && r.S.use || []).map(z => ({ name: ko(z.g), sup: supOf(z) })),
        gear,
        granted: gear.flatMap(gg => gg.en.map((m, k) => (/Grants? (Level \d+ )?Skill|Trigger/i.test(m) ? { sl: gg.sl, line: gg.mods[k] } : null)).filter(Boolean)),
        asc: (r.A && r.A.order || []).map(id => { const nd = AN && AN.get(id); return nd ? { n: ko(nd), t: nd.t } : null; }).filter(Boolean),
        ascName: asc, passives: nodes.length,
        sheet: { dps: x.a.dps, dpsAll: x.b.dps, life: d.life, es: d.es, ms: d.ms, res: M.res }
      }
    };
    last = null;
    sub = 'build';
    const nU = Object.keys(PLAN.uni).length;
    say(`빌드 완성 · ${PLAN.dt.label} 빌드 · 고유 ${nU}개 착용 · ${B.name} · 시트 DPS ${fmt(x.a.dps)} · 생명력+보호막 ${fmt(d.life + d.es)} · 이동 속도 ${Math.round(d.ms * 100)}% · 조건부 효과 ${gains.length}묶음`);
    paint();
  }

  async function runOnce() {
    await loadData();
    if (!P) return;
    if (!B) { say("'빌드 만들기'를 먼저 누르세요.", 'error'); return; }
    B.charms = charmsPicked();
    last = SimCore.run(B, P, { ...simArea(), mode: $('#sim-mode').value, mapId: $('#sim-map').value || null, seed: (Math.random() * 1e9) | 0 });
    say(`한 판 완료 · ${B.name} · ${last.map} · 클리어 ${mm(last.total)}`);
    if (sub === 'build') sub = 'log';
    paint();
  }

  function stat(v, t) { return `<div class="stat"><b>${v}</b><span>${t}</span></div>`; }
  function paint() {
    const root = $('#sim-root');
    if (!root || root.hidden) return;
    root.querySelectorAll('[data-sim-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.simSub === sub)));
    const R = last;
    $('#sim-stats').innerHTML = R
      ? [stat(mm(R.total), '클리어 시간'), stat(R.stats.normal.n.toLocaleString(), '일반 처치'), stat(R.stats.magic.n, '마법 처치'), stat(R.stats.rare.n, '희귀 처치'), stat(R.stats.unique.n, '맵 보스 처치'),
        stat(fmt(B.x.a.dps), '시트 DPS'), stat(fmt(R.biggest.v), `가장 큰 한 방 (풀 ${fmt(R.pool)})`), stat(Math.round((R.uptime.moving || 0) * 100) + '%', '이동 비율'), stat(R.shrines.length, '성소')].join('')
      : B ? [stat(fmt(B.x.a.dps), '시트 DPS'), stat(fmt(B.d.life + B.d.es), '생명력+보호막'), stat(Math.round(B.d.ms * 100) + '%', '이동 속도'), stat(B.gains.length, '조건부 효과 묶음')].join('') : '';
    $('#sim-body').innerHTML = (sub === 'build' ? buildView() : sub === 'gear' ? gearView() : sub === 'usage' ? usage() : !R ? '<p class="empty">시뮬레이션 실행을 누르면 결과가 나옵니다.</p>' : { log: logView, kills: killView, triggers: trigView, map: mapView }[sub]());
  }

  function logView() {
    const R = last;
    return `<h2>진행 기록</h2><p class="muted">${esc(B.name)} · ${esc(R.map)} · ${R.act ? R.act + '장 지역 (지역 레벨 ' + R.level + ')' : R.tier + '티어'} · ${R.mode === 'max' ? '최대' : '평균'} · 기록 ${R.log.length}줄</p>
      <div class="sim-log">${R.log.map(l => `<div class="line"><span class="kind">${l.t}</span><span class="${l.cls}">${l.text.replace(/<(?!\/?span\b)[^>]*>/g, '')}</span></div>`).join('')}</div>
      <p class="muted">초록: 내 기제 발동 · 주황: 몬스터 수정자 · 빨강: 큰 피해 (풀의 25% 이상) · 파랑: 지도 속성·성소 · 일반 팩은 25개씩 묶어 기록</p>`;
  }
  function killView() {
    const R = last, KO = { normal: '일반', magic: '마법', rare: '희귀', unique: '맵 보스' };
    const rows = Object.entries(R.stats).map(([k, s]) => `<tr><td>${KO[k]}</td><td class="n">${s.n.toLocaleString()}</td><td class="n">${s.t.toFixed(1)}초</td><td class="n">${s.n ? (s.t / s.n).toFixed(2) + '초' : '-'}</td><td class="n">${fmt(s.dmg)}</td></tr>`).join('');
    return `<h2>처치 통계</h2><table class="sim"><tr><th>등급</th><th class="n">처치</th><th class="n">싸운 시간</th><th class="n">마리당</th><th class="n">받은 피해</th></tr>${rows}</table>
      <h3>시간 구성</h3><table class="sim"><tr><td>이동</td><td class="n">${R.travel.toFixed(1)}초</td></tr><tr><td>전투</td><td class="n">${R.fight.toFixed(1)}초</td></tr><tr><td>합계</td><td class="n">${mm(R.total)}</td></tr></table>
      <h3>가장 큰 한 방</h3><p>${fmt(R.biggest.v)} · ${esc(R.biggest.src)} (풀 ${fmt(R.pool)}의 ${Math.round((R.biggest.v / R.pool) * 100)}%)</p>`;
  }
  function trigView() {
    const R = last, KIND = { mine: ['ev-mine', '내 기제'], foe: ['ev-foe', '몬스터'], map: ['ev-map', '지도'] };
    const rows = R.triggers.map(t => `<tr><td class="${KIND[t.kind][0]}">${KIND[t.kind][1]}</td><td>${esc(t.name)}</td><td>${esc(t.source)}</td><td class="n">${t.count}회</td><td class="n">${t.sec ? Math.round(t.sec) + '초 (' + Math.round((t.sec / R.total) * 100) + '%)' : '-'}</td></tr>`).join('');
    const ups = Object.entries(R.uptime).map(([k, v]) => `<tr><td>${esc(SimCore.STATE_KO[k] || k)}</td><td class="n">${Math.round(v * 100)}%</td></tr>`).join('');
    return `<h2>발동 집계</h2><table class="sim"><tr><th>구분</th><th>기제</th><th>출처</th><th class="n">횟수</th><th class="n">유지 시간</th></tr>${rows}</table>
      <h3>조건 유지 비율</h3><table class="sim">${ups}</table>`;
  }
  function mapView() {
    const R = last;
    return `<h2>지도 속성</h2><p class="muted">${esc(R.map)} · ${R.act ? R.act + '장 지역' : R.tier + '티어'} (지역 레벨 ${R.level}) · 실행할 때마다 무작위</p>
      <h3>경로석 옵션</h3>${R.waystone.map(t => `<div class="line">${esc(t)}</div>`).join('') || '<p class="muted">없음</p>'}
      <h3>몬스터 수</h3><p>일반 ${R.cnt.normal.toLocaleString()} · 마법 ${R.cnt.magic} · 희귀 ${R.cnt.rare}</p>
      <h3>성소</h3><p>${R.shrines.map(esc).join(', ') || '없음'}</p>
      <h3>가정값 (아직 실제 기록으로 맞추지 않음)</h3>${Object.entries(SimCore.ASSUME).map(([k, v]) => `<div class="line"><span class="kind">${esc(k)}</span>${esc(JSON.stringify(v))}</div>`).join('')}`;
  }
  function usage() {
    if (!B) return '<p class="empty">\'빌드 읽기\'를 누르면 빌드 구성과 이번 판 사용 내역이 나옵니다.</p>';
    const I = B.info, R = last;
    const st = e => (R ? Math.round((R.uptime[SimCore.stateOf(e)] || 0) * 100) + '%' : '-');
    const list = (rows, cols) => `<table class="sim"><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.join('') || `<tr><td colspan="${cols.length}" class="muted">없음</td></tr>`}</table>`;
    return `<h2>빌드 사용 내역</h2><p class="muted">${esc(B.name)} · 시트 DPS ${fmt(I.sheet.dps)} (조건 모두 켬 ${fmt(I.sheet.dpsAll)}) · 생명력 ${fmt(I.sheet.life)} · 보호막 ${fmt(I.sheet.es)} · 이동 속도 ${Math.round(I.sheet.ms * 100)}% · 저항 ${I.sheet.res.join(' / ')}</p>
      <h3>주력 스킬</h3>${list([`<tr><td>${esc(I.main.name)}</td><td>${esc(I.main.sup.join(', '))}</td><td class="n">${R ? R.mainUses.toLocaleString() + '회' : '-'}</td></tr>`], ['스킬', '보조젬', '이번 판 사용'])}
      <h3>보조 스킬</h3>${list(I.helpers.map(h => `<tr><td>${esc(h.name)}${h.off ? ' (꺼짐)' : ''}</td><td>${esc(h.sup.join(', '))}</td></tr>`), ['스킬', '보조젬'])}
      <h3>정신력 젬</h3>${list(I.spirit.map(h => `<tr><td>${esc(h.name)}${h.off ? ' (꺼짐)' : ''}</td><td>${esc(h.sup.join(', '))}</td><td class="n">${h.off ? '-' : '상시'}</td></tr>`), ['젬', '보조젬', '유지'])}
      <h3>조건부 효과 (이번 판 유지 비율)</h3>${list(B.gains.map(e => `<tr><td>${esc(SimCore.STATE_KO[SimCore.stateOf(e)] || e.k)}</td><td>${esc((e.text || []).slice(0, 2).join(' / ') || e.k)}</td><td class="n">+${Math.round(e.gain * 100)}%</td><td class="n">${st(e)}</td></tr>`), ['조건', '문구', '켜면 DPS', '유지'])}
      <h3>호신부</h3>${list(B.charms.map(c => { const t = R && R.triggers.find(z => z.name === c.name); return `<tr><td>${esc(c.name)}</td><td>${esc(c.trigger || '')}</td><td>${esc(c.buff)}</td><td class="n">${t ? t.count + '회' : R ? '0회' : '-'}</td></tr>`; }), ['호신부', '발동 조건', '효과', '이번 판 발동'])}
      <h3>장비</h3>${list(I.gear.map(g => `<tr><td>${esc(g.sl)}</td><td>${esc(g.use || g.base || '')}</td><td>${esc(g.mods.slice(0, 6).join(' · '))}</td></tr>`), ['칸', '아이템', '옵션'])}
      <h3>장비 부여 스킬</h3>${list(I.granted.map(g => `<tr><td>${esc(g.sl)}</td><td>${esc(g.line)}</td></tr>`), ['칸', '문구'])}
      <h3>전직 (${esc(I.ascName || '')})</h3><div class="chips">${I.asc.map(n => `<span class="chip">${esc(n)}</span>`).join('') || '<span class="muted">없음</span>'}</div>
      <h3>패시브</h3><p>찍은 노드 ${I.passives}개 · 트리 그림은 '빌드' 탭에서 봅니다.</p>`;
  }

  // 빌드 한눈에 보기: 장비 칸, 스킬 묶음, 전직, 패시브 트리 그림
  const SLOT_ORDER = [['무기', 'a'], ['투구', 'b'], ['보조', 'c'], ['반지', 'd'], ['갑옷', 'e'], ['반지', 'f'], ['장갑', 'g'], ['허리띠', 'h'], ['장화', 'i'], ['목걸이', 'j']];
  function buildView() {
    if (!B) return '<p class="empty">직업·전직·주력 스킬을 고르고 \'빌드 만들기\'를 누르세요.</p>';
    const I = B.info, used = {};
    const slot = (sl, area) => {
      const list = I.gear.filter(gg => gg.sl === sl), gg = list[used[sl] = (used[sl] || 0)];
      used[sl]++;
      return `<div class="sim-slot${gg && gg.uni ? ' uni' : ''}" style="grid-area:${area}"><div class="kind">${esc(sl)}${gg && gg.uni ? ' · 고유' : ''}</div>${gg ? `<b>${esc(gg.use || gg.base || '')}</b>${gg.uni ? `<div class="m">${esc(gg.base)}</div>` : ''}${gg.mods.slice(0, 9).map(m => `<div class="m">${esc(m)}</div>`).join('')}` : '<span class="muted">비어 있음</span>'}</div>`;
    };
    const card = (title, rows, cls = '') => `<div class="sim-card ${cls}"><div class="kind">${title}</div>${rows}</div>`;
    const gem = (z, cls) => card(esc(z.name) + (z.why ? `<div class="m">${esc(z.why)}</div>` : ''), (z.sup.length ? z.sup.map(s => `<div class="m">· ${esc(s)}</div>`).join('') : '<div class="m muted">보조젬 없음</div>'), cls);
    return `<p class="muted">${esc(B.name)} · 시트 DPS ${fmt(I.sheet.dps)} (조건 모두 켬 ${fmt(I.sheet.dpsAll)}) · 생명력 ${fmt(I.sheet.life)} · 보호막 ${fmt(I.sheet.es)} · 이동 속도 ${Math.round(I.sheet.ms * 100)}% · 저항 ${I.sheet.res.join(' / ')}</p>
      <div class="sim-build">
        <section><h3>장비</h3><div class="sim-gear">${SLOT_ORDER.map(([sl, a]) => slot(sl, a)).join('')}</div>
          <h3>호신부</h3><div class="chips">${B.charms.map(c => `<span class="chip">${esc(c.name)} · ${esc(c.trigger || '')}</span>`).join('') || '<span class="muted">없음</span>'}</div>
          <h3>장비 부여 스킬</h3><div class="chips">${I.granted.map(gg => `<span class="chip">${esc(gg.sl)} · ${esc(gg.line)}</span>`).join('') || '<span class="muted">없음</span>'}</div></section>
        <section><h3>스킬</h3><div class="sim-gems">${gem(I.main, 'main')}${I.helpers.map(h => gem(h, '')).join('')}</div>
          <h3>정신력 젬 · 예산 ${I.spiritBudget.act + I.spiritBudget.gear} (액트 보상 ${I.spiritBudget.act}${I.spiritBudget.gear ? ` + 장비 ${I.spiritBudget.gear}` : ', 장비 정신력 안 챙김'}) · 사용 ${I.spiritBudget.spent}</h3><div class="sim-gems">${I.spirit.map(h => gem(h, 'spirit')).join('') || '<span class="muted">없음</span>'}</div>
          <h3>전직 · ${esc(I.ascName)}</h3><div class="chips">${I.asc.map(n => `<span class="chip${n.t ? ' strong' : ''}">${esc(n.n)}</span>`).join('') || '<span class="muted">없음</span>'}</div></section>
      </div>
      <h3>패시브 트리 · 찍은 노드 ${I.passives}개</h3>${treeSvg()}${treeList()}`;
  }
  function gearView() {
    if (!PLAN) return '<p class="empty">\'빌드 만들기\'를 누르면 장비 판단 결과가 나옵니다.</p>';
    const L = PLAN, pc = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + '%';
    const col = (t, m) => `<td class="n">${fmt(m.dps)}</td><td class="n">${fmt(m.life)}</td><td class="n">${fmt(m.es)}</td><td class="n">${m.res.join(' / ')}</td><td class="n">${mm(m.clear)}</td><td class="n">${fmt(m.taken)}</td>`;
    const seen = new Set();
    const rows = L.rows.filter(z => z.m).sort((a, b) => (a.verdict === '착용' ? -1 : 0) - (b.verdict === '착용' ? -1 : 0) || a.dClear - b.dClear).filter(z => { const k = z.u.n; if (seen.has(k)) return false; seen.add(k); return true; });
    const nNo = L.rows.filter(z => !z.m).length;
    return `<h2>장비 판단</h2>
      <h3>방어 방식: ${esc(L.dt.label)}</h3><p class="muted">${L.dt.why.map(esc).join(' · ')}</p>
      <h3>패시브 비교 (방어 방식에 맞춘 희귀 장비 기준)</h3>
      <table class="sim"><tr><th>패시브</th><th class="n">보호막 문구</th><th class="n">시트 DPS</th><th class="n">생명력</th><th class="n">보호막</th><th>사용</th></tr>
      ${(L.trees || []).map(t => `<tr><td>${esc(t.label)}${t.w ? ` (보호막 노드 가중 ${t.w})` : ''}</td><td class="n">${t.esLines}</td><td class="n">${fmt(t.m.dps)}</td><td class="n">${fmt(t.m.life)}</td><td class="n">${fmt(t.m.es)}</td><td class="${t.chosen ? 'ev-mine' : 'muted'}">${t.chosen ? '사용' : '-'}</td></tr>`).join('')}</table>
      <p class="muted">보호막 빌드는 보호막 목표치(레벨 × 50)를 넘는 패시브 중 시트 DPS가 가장 높은 것을 씁니다. 보호막 성향이 아닌 직업은 엔진 기본 패시브만 씁니다. 엔진이 보호막 노드를 묶음으로만 찍어서 중간 단계가 없습니다.</p>
      <h3>비교 (${CTX.runOpt && CTX.runOpt.act ? CTX.runOpt.act + '장 지역' : L.tier + '티어 맵'}, 같은 지도 속성 ${L.seeds.length}판 평균)</h3>
      <table class="sim"><tr><th>구성</th><th class="n">시트 DPS</th><th class="n">생명력</th><th class="n">보호막</th><th class="n">저항</th><th class="n">클리어</th><th class="n">받은 피해</th></tr>
        <tr><td>지금 방식 (희귀, 생명력 옵션)</td>${col('', L.before)}</tr>
        <tr><td>방어 방식 맞춘 희귀</td>${col('', L.base)}</tr>
        <tr><td><b>+ 판단한 고유 ${Object.keys(L.uni).length}개</b></td>${col('', L.after)}</tr></table>
      <h3>희귀 옵션 바꾼 내역</h3>${L.changes.length ? `<table class="sim">${L.changes.map(c => `<tr><td>${esc(c.sl)}</td><td>${esc(c.from)}</td><td>→ ${esc(c.to)}</td></tr>`).join('')}</table>` : '<p class="muted">바꾼 옵션 없음</p>'}
      <h3>고유 후보 (시뮬레이션한 ${rows.length}종, 시너지가 없어 제외한 ${nNo}건은 생략)</h3>
      <table class="sim"><tr><th>판정</th><th>칸</th><th>고유</th><th>근거</th><th>시너지</th><th class="n">시트 DPS</th><th class="n">클리어</th><th class="n">생명력+보호막</th><th>이유</th></tr>
      ${rows.map(z => `<tr><td class="${z.verdict === '착용' ? 'ev-mine' : 'muted'}">${z.verdict}</td><td>${esc(z.sl)}</td><td>${esc(ko(z.u))}<div class="muted">${esc(z.u.n)}</div></td><td>${esc(z.basis || '-')}</td><td>${esc(z.syn.reasons.join(' · ') || '-')}${z.syn.minus.length ? `<div class="ev-hit">${esc(z.syn.minus.join(' · '))}</div>` : ''}</td><td class="n">${pc(z.dpsGain)}</td><td class="n">${pc(z.dClear)}</td><td class="n">${pc(z.dEhp)}</td><td>${esc(z.why)}</td></tr>`).join('')}</table>
      <p class="muted">착용 기준: 시너지(주력 스킬과 조건·태그가 이어지고 클리어 3% 이상 빨라짐), 실제 딜(클리어 15% 이상 빨라짐), 생존(생명력+보호막 20% 이상 늘고 클리어가 3% 넘게 느려지지 않음). 칸마다 하나, 함께 넣어 나빠지면 뺍니다.</p>`;
  }
  let treeCat = '';
  function treeList() {
    const T = B.tree.sum, cnt = Object.entries(T.count).map(([k, v]) => `${k} ${v}`).join(' · ');
    const catRows = T.cats.map(c => `<tr data-cat="${c.key}" class="sim-cat${treeCat === c.key ? ' on' : ''}"><td><b>${esc(c.label)}</b></td><td class="n">${c.nodes.length}개</td><td>${c.lines.slice(0, 4).map(l => `${esc(l.ko.replace('#', l.sum % 1 ? l.sum.toFixed(1) : l.sum))}${l.n > 1 ? ` <span class="muted">(${l.n}노드)</span>` : ''}`).join('<br>')}${c.lines.length > 4 ? `<br><span class="muted">외 ${c.lines.length - 4}가지</span>` : ''}</td></tr>`).join('');
    const has = (T.cats.find(c => c.key === 'es') || { nodes: [] }).nodes.length;
    const mix = (T.cats.find(c => c.key === 'mix') || { nodes: [] }).nodes.length;
    const waste = T.nodes.filter(n => n.unused.length);
    const list = T.nodes.filter(n => !treeCat || n.cats.includes(treeCat)).sort((a, b) => (b.t === 2) - (a.t === 2) || (b.t === 1) - (a.t === 1) || a.name.localeCompare(b.name, 'ko'));
    const dtl = PLAN ? PLAN.dt.label : '';
    return `<h3>찍은 노드 요약</h3><p>${esc(cnt)} · 방어 방식 <b>${esc(dtl)}</b> · 순수 에너지 보호막 노드 ${has}개 · 방어 혼합 노드 ${mix}개${waste.length ? ` · <b class="ev-hit">방어 방식과 안 맞는 효과가 있는 노드 ${waste.length}개</b>` : ''}</p>
      <table class="sim"><tr><th>효과 분류</th><th class="n">노드</th><th>합계 (같은 효과끼리 더함, # 자리에 합계)</th></tr>${catRows}</table>
      <h3>노드 목록 ${treeCat ? `· ${esc((T.cats.find(c => c.key === treeCat) || {}).label)} <button type="button" class="stats-toggle" data-cat="">전체 보기</button>` : '· 분류를 누르면 걸러집니다'}</h3>
      <table class="sim"><tr><th>노드</th><th>종류</th><th>효과</th></tr>${list.map(n => `<tr class="sim-node" data-nid="${n.id}"><td>${esc(n.name)}<div class="muted">${esc(n.en)}</div></td><td>${esc(n.type)}</td><td>${n.lines.map(l => (n.unused.includes(l[1] || l[0]) ? `<span class="ev-hit">${esc(l[1] || l[0])} (안 쓰는 효과)</span>` : esc(l[1] || l[0]))).join('<br>')}</td></tr>`).join('')}</table>`;
  }
  document.addEventListener('click', ev => {
    const cat = ev.target.closest('#sim-body [data-cat]');
    if (cat) { treeCat = treeCat === cat.dataset.cat ? '' : cat.dataset.cat; paint(); return; }
    const row = ev.target.closest('#sim-body .sim-node');
    if (row) {
      document.querySelectorAll('.sim-tree .sel, .sim-node.sel').forEach(e => e.classList.remove('sel'));
      row.classList.add('sel');
      const c = document.querySelector(`.sim-tree circle[data-nid="${row.dataset.nid}"]`);
      if (c) { c.classList.add('sel'); c.parentNode.append(c); c.closest('svg').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
  });
  let TREE = null;
  function treeSvg() {
    const N = EN.E.N;
    if (!TREE) {
      const pts = [], edges = [];
      for (const n of N.values()) {
        pts.push(n);
        for (const a of n.a || []) if (a > n.id && N.has(a)) edges.push([n.id, a]);
      }
      TREE = { pts, edges };
    }
    const on = B.tree.nodes, X = v => ((v + 13000) / 26000) * 1000, Y = v => ((v + 12700) / 25600) * 1000;
    const line = (a, b, c) => { const p = N.get(a), q = N.get(b); return `<line x1="${X(p.x).toFixed(1)}" y1="${Y(p.y).toFixed(1)}" x2="${X(q.x).toFixed(1)}" y2="${Y(q.y).toFixed(1)}" class="${c}"/>`; };
    const dim = TREE.edges.filter(([a, b]) => !(on.has(a) && on.has(b))).map(([a, b]) => line(a, b, 'te')).join('');
    const lit = TREE.edges.filter(([a, b]) => on.has(a) && on.has(b)).map(([a, b]) => line(a, b, 'ton')).join('');
    const dot = n => `<circle data-nid="${n.id}" cx="${X(n.x).toFixed(1)}" cy="${Y(n.y).toFixed(1)}" r="${n.t === 2 ? 6 : n.t === 1 ? 4 : 2.2}" class="${on.has(n.id) ? 'non' : 'nd'}${n.t ? ' big' : ''}"><title>${esc(ko(n))}</title></circle>`;
    return `<svg class="sim-tree" viewBox="0 0 1000 1000" role="img" aria-label="패시브 트리에서 찍은 노드">${dim}${lit}${TREE.pts.filter(n => !on.has(n.id)).map(dot).join('')}${TREE.pts.filter(n => on.has(n.id)).map(dot).join('')}</svg>
      <p class="muted">밝은 점과 선이 찍은 노드입니다. 큰 점은 특화·핵심 노드입니다. 점에 마우스를 올리면 이름이 나옵니다.</p>`;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
