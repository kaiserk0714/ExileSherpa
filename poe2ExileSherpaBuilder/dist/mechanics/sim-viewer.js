// 기제 데이터 뷰어의 '시뮬레이션' 탭 (export.js가 dist/mechanics/sim-viewer.js로 복사한다)
// 사이트 화면(../index.html)을 그대로 띄워 직업·전직·주력 스킬을 고르고, 그 빌드로 맵 한 판을 버튼으로 돌린다.
// Simulation tab of the mechanics viewer. Embeds the site page for build selection and runs one map per click.
(() => {
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'k' : Math.round(v).toLocaleString());
  const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const SUB = [['site', '빌드 (사이트 화면)'], ['log', '진행 기록'], ['kills', '처치 통계'], ['triggers', '발동 집계'], ['usage', '빌드 사용 내역'], ['map', '지도 속성']];
  let P = null, B = null, last = null, sub = 'site', loading = null;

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
        <strong>시뮬레이션 설정</strong>
        <div class="controls" style="margin-top:0">
          <label class="sim-lab">맵 티어 <select id="sim-tier">${Array.from({ length: 16 }, (_, i) => `<option value="${i + 1}"${i + 1 === 15 ? ' selected' : ''}>${i + 1}티어 (지역 레벨 ${65 + i})</option>`).join('')}</select></label>
          <label class="sim-lab">몬스터 수 <select id="sim-mode"><option value="avg">평균 (일반 1,500~2,000)</option><option value="max">최대 (일반 3,000~4,000)</option></select></label>
          <label class="sim-lab">맵 <select id="sim-map"><option value="">무작위</option></select></label>
          <button type="button" class="stats-toggle" id="sim-read">빌드 읽기</button>
          <button type="button" class="folder-button" id="sim-run">시뮬레이션 실행</button>
        </div>
        <p class="muted" id="sim-msg" role="status" style="margin:8px 0 0">직업·전직·주력 스킬은 '빌드 (사이트 화면)'에서 고르세요. 고른 뒤 '빌드 읽기'를 누르면 그 빌드로 시뮬레이션합니다. 지도 속성은 실행할 때마다 무작위로 정해집니다.</p>
      </div>
      <div class="stats" id="sim-stats"></div>
      <nav class="sim-sub" aria-label="시뮬레이션 하위 탭">${SUB.map(([k, t]) => `<button type="button" data-sim-sub="${k}" aria-pressed="${k === sub}">${t}</button>`).join('')}</nav>
      <div id="sim-site" class="sim-pane"><iframe id="sim-frame" title="사이트 빌드 화면" src="../index.html"></iframe></div>
      <div id="sim-body" class="detail sim-pane" hidden></div>`;
    const panels = $('#panels');
    panels.parentNode.insertBefore(root, panels);
    btn.addEventListener('click', () => show(true));
    document.querySelectorAll('[data-entity-type]').forEach(b => b.addEventListener('click', () => show(false)));
    root.querySelectorAll('[data-sim-sub]').forEach(b => b.addEventListener('click', () => { sub = b.dataset.simSub; paint(); }));
    $('#sim-read').addEventListener('click', () => readBuild(true));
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
      P = SimCore.prepare({ levels, monsters, areas, rules, waystone, modPool, players, calibration: manifest.counts.pinnacle_life_calibration });
      $('#sim-map').innerHTML = '<option value="">무작위</option>' + [...P.maps].sort((a, b) => a.base_name.localeCompare(b.base_name)).map(m => `<option value="${esc(m.id)}">${esc(m.base_name)} (몬스터 ${m.monster_ids.length})</option>`).join('');
      say(`자료 준비 완료 · 맵 ${P.maps.length}곳, 몬스터 ${P.monsters.size}종, 경로석 옵션 ${P.waystone.length}개, 희귀 수정자 ${P.rareMods.length}개, 성소 ${P.shrines.length}종`);
    })().catch(e => { say('시뮬레이션 자료를 읽지 못했습니다: ' + e.message, 'error'); loading = null; });
    return loading;
  }

  // 사이트 창의 현재 빌드를 읽는다 (같은 주소라 사이트의 전역 상태를 바로 읽을 수 있다)
  function readBuild(verbose) {
    const win = $('#sim-frame').contentWindow;
    let ev;
    try { ev = s => win.eval(s); ev('1'); } catch (e) { say('사이트 화면에 접근하지 못했습니다. 뷰어를 사이트와 같은 주소에서 열어야 합니다.', 'error'); return null; }
    const r = ev('typeof r === "undefined" ? null : r');
    if (!r || !r.P || !r.P.g) { if (verbose) say("사이트 화면에서 직업·전직·주력 스킬을 골라 빌드를 먼저 만드세요.", 'error'); return null; }
    const K = ev('K'), E = ev('E'), S = ev('S'), nodes = ev('nodes'), WU = ev('typeof WU === "undefined" ? {} : WU') || {};
    const ON = { ...K.ON };
    for (const k of Object.keys(K.ON)) delete K.ON[k];
    let x, d, gains;
    try {
      const o = { boss: 0, q: S.q, uni: WU, part: null };
      x = K.calc(r, o, nodes);
      d = K.dfn(r, nodes, WU, null);
      gains = x ? SimCore.conditionGains(K, r, o, nodes, x) : [];
    } finally {
      for (const k of Object.keys(K.ON)) delete K.ON[k];
      Object.assign(K.ON, ON);
    }
    if (!x) { say('이 빌드는 DPS를 계산할 수 없습니다.', 'error'); return null; }
    const nm = z => (z && (z.k || z.n)) || '';
    const charms = [];
    try {
      const n = ev('typeof chN === "function" ? chN() : 0');
      for (let k = 1; k <= n; k++) {
        const c = ev(`chAt(${k})`);
        if (!c) continue;
        const base = P && P.charmBases.find(b => b.name === (c.b || ''));
        if (base) charms.push({ name: base.name, event: base.trigger_event, used: base.values.charges_used, max: base.values.charges_max, duration: base.values.duration, buff: base.text.join(', '), trigger: base.trigger_text });
        else if (c.u) charms.push({ name: c.u, event: null, used: 99, max: 0, duration: 0, buff: '고유 호신부 (발동 조건은 아직 계산하지 않음)' });
      }
    } catch (e) { /* 호신부 칸을 읽지 못하면 빈 채로 */ }
    const supOf = z => (z.sup || []).map(s => nm(s.s || s)).filter(Boolean);
    const asc = r.o && r.o.asc;
    const ascNodes = (r.A && r.A.order || []).map(id => { const nd = E.AN && E.AN[asc] && E.AN[asc].get(id); return nd ? nd.n : String(id); });
    const gear = (r.E || []).map(e => ({ sl: e.sl, base: Array.isArray(e.base) ? e.base[1] || e.base[0] : e.base, use: e.use, mods: (e.mods || []).map(m => (Array.isArray(m) ? m[0] : m)) }));
    B = {
      name: `${D_cls(S, ev)} · ${nm(r.P.g)}`,
      x, d, gains, tags: r.P.g.st || [], rate: x.a.rate || 1, charms,
      info: {
        main: { name: nm(r.P.g), en: r.P.g.n, sup: (r.U && r.U.main || []).map(s => nm(s.s || s)).filter(Boolean) },
        helpers: (r.F || []).map(z => ({ name: nm(z.g), sup: supOf(z), off: !!z.off })),
        spirit: (r.S && r.S.use || []).map(z => ({ name: nm(z.g), sup: supOf(z), off: !!z.off })),
        gear, granted: gear.flatMap(g => g.mods.filter(m => /Grants Skill|Trigger/i.test(m)).map(m => ({ sl: g.sl, line: m }))),
        asc: ascNodes, ascName: asc, passives: nodes.length,
        sheet: { dps: x.a.dps, dpsAll: x.b.dps, life: d.life, es: d.es, ms: d.ms, res: d.res, ar: d.ar, ev: d.ev, maxHit: d.ph }
      }
    };
    if (verbose) say(`빌드를 읽었습니다 · ${B.name} · 시트 DPS ${fmt(x.a.dps)} · 생명력+보호막 ${fmt(d.life + d.es)} · 이동 속도 ${Math.round(d.ms * 100)}% · 조건부 효과 ${gains.length}묶음 · 호신부 ${charms.length}개`);
    paint();
    return B;
  }
  function D_cls(S, ev) {
    try { const D = ev('D'); return `${(D.C[S.cls] || {}).n || ''}/${S.asc || ''}`; } catch (e) { return ''; }
  }

  async function runOnce() {
    await loadData();
    if (!P) return;
    if (!readBuild(false) && !B) { say("사이트 화면에서 빌드를 먼저 만드세요.", 'error'); return; }
    last = SimCore.run(B, P, { tier: +$('#sim-tier').value, mode: $('#sim-mode').value, mapId: $('#sim-map').value || null, seed: (Math.random() * 1e9) | 0 });
    say(`한 판 완료 · ${B.name} · ${last.map} · 클리어 ${mm(last.total)}`);
    if (sub === 'site') sub = 'log';
    paint();
  }

  function stat(v, t) { return `<div class="stat"><b>${v}</b><span>${t}</span></div>`; }
  function paint() {
    const root = $('#sim-root');
    if (!root || root.hidden) return;
    root.querySelectorAll('[data-sim-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.simSub === sub)));
    $('#sim-site').hidden = sub !== 'site';
    $('#sim-body').hidden = sub === 'site';
    const R = last;
    $('#sim-stats').innerHTML = R
      ? [stat(mm(R.total), '클리어 시간'), stat(R.stats.normal.n.toLocaleString(), '일반 처치'), stat(R.stats.magic.n, '마법 처치'), stat(R.stats.rare.n, '희귀 처치'), stat(R.stats.unique.n, '맵 보스 처치'),
        stat(fmt(B.x.a.dps * (1 + 0)), '시트 DPS'), stat(fmt(R.biggest.v), `가장 큰 한 방 (풀 ${fmt(R.pool)})`), stat(Math.round((R.uptime.moving || 0) * 100) + '%', '이동 비율'), stat(R.shrines.length, '성소')].join('')
      : B ? [stat(fmt(B.x.a.dps), '시트 DPS'), stat(fmt(B.d.life + B.d.es), '생명력+보호막'), stat(Math.round(B.d.ms * 100) + '%', '이동 속도'), stat(B.gains.length, '조건부 효과 묶음')].join('') : '';
    if (sub === 'site') return;
    $('#sim-body').innerHTML = (sub === 'usage' ? usage() : !R ? '<p class="empty">시뮬레이션 실행을 누르면 결과가 나옵니다.</p>' : { log: logView, kills: killView, triggers: trigView, map: mapView }[sub]());
  }

  function logView() {
    const R = last;
    return `<h2>진행 기록</h2><p class="muted">${esc(B.name)} · ${esc(R.map)} · ${R.tier}티어 · ${R.mode === 'max' ? '최대' : '평균'} · 기록 ${R.log.length}줄</p>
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
    return `<h2>지도 속성</h2><p class="muted">${esc(R.map)} · ${R.tier}티어 (지역 레벨 ${R.level}) · 실행할 때마다 무작위</p>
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
      <h3>패시브</h3><p>찍은 노드 ${I.passives}개 · 트리 그림은 '빌드 (사이트 화면)'의 패시브 화면에서 봅니다.</p>`;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
