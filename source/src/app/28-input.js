// ---- 입력
// 오래 걸리는 계산은 '계산 중'을 먼저 그린 뒤에 한다
const later = f => { $('bz').hidden = false; document.body.classList.add('busy'); requestAnimationFrame(() => setTimeout(() => { try { f(); } finally { $('bz').hidden = true; document.body.classList.remove('busy'); } }, 0)); };
const pickEl = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b && !b.disabled) f(b.dataset.v); });
pickEl('tabs', v => { S.tab = v; save(); tabs(); }); $('tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = TABS.findIndex(t => t[0] === S.tab); S.tab = TABS[(i + d + TABS.length) % TABS.length][0]; save(); tabs(); $('b-' + S.tab).focus(); };

const pop = o => { $('skp').hidden = !o; $('skb').setAttribute('aria-expanded', o); if (o) { $('skq').value = ''; list(); $('skq').focus(); } }; $('skb').onclick = () => pop($('skp').hidden); document.addEventListener('pointerdown', e => { if (!e.target.closest('#skw,#ws1p')) pop(false); }); $('skw').addEventListener('keydown', e => { if (e.key === 'Escape') { pop(false); $('skb').focus(); } });
$('more').onclick = () => { const o = $('form').classList.toggle('open'); $('more').setAttribute('aria-expanded', o); };
const chg = (id, f) => { $(id).onchange = e => f(e.target.value); };
const DEF = { Warrior: 'Earthquake', Duelist: 'Cyclone', Mercenary: 'Explosive Grenade', Ranger: 'Lightning Arrow', Huntress: 'Lightning Spear', Shadow: 'Viper Strike', Monk: 'Tempest Flurry', Witch: 'Essence Drain', Sorceress: 'Spark', Druid: 'Furious Slam' };
// 고른 전직이 지금 스킬을 안 쓰면 그 전직이 가장 많이 쓰는 스킬로 바꾼다
function topSkill() { const c = D.C[S.cls].n, H = (E.HOME[c] || []).slice(0, 3), g = D.G[S.main]; if (g && E.isMain(g) && E.weaponsFor(g, c, S.asc).some(w => H.includes(w))) return false; const i = D.G.findIndex(g => g.n === DEF[c]); if (i < 0 || i === S.main) return false; S.main = i; return true; }
const swap = () => { S.weapon = ''; const t = topSkill(); form(); later(() => { gen(); if (t) say(`${gn(r.P.g)} 스킬로 맞췄어요. 주력 스킬에서 바꿀 수 있어요.`); }); };
chg('cls', v => { if (S.nw) { if (v === '') return; S.nw = 2; S.cls = +v; S.asc = D.C[S.cls].as_[0][0]; save(); form(); $('asc').focus(); return; } S.cls = +v; S.asc = D.C[S.cls].as_[0][0]; swap(); });
chg('asc', v => { if (S.nw) { if (v === '') return; S.nw = 3; S.asc = v; const c = D.C[S.cls].n; S.main = Math.max(0, D.G.findIndex(g => g.n === DEF[c])); S.weapon = ''; save(); form(); pop(true); return; } S.asc = v; swap(); }); chg('sty', v => { S.style = v; later(() => gen(IM ? 1 : 0)); }); chg('lang', v => { S.lang = v; save(); try { sessionStorage.setItem('lgv', v); } catch (e) {} history.replaceState(null, '', location.pathname + location.search + '#' + v); location.reload(); });
pickEl('skl', v => { const k = IM && IM.mains.has(D.G[+v].n); S.main = +v; if (!k) S.weapon = ''; const w1 = $('skp').parentNode.id === 'ws1p'; ws1Back(); form(); pop(false); if (!w1) $('skb').focus(); later(() => gen(k ? 1 : 0)); });
$('skq').oninput = list; $('wep').onchange = e => { const [w, d] = wVal(e.target.value); S.weapon = w; if (d !== undefined) S.du = d; later(() => { gen(); form(); }); }; $('lv').oninput = e => { $('lvv').textContent = e.target.value; }; $('lv').onchange = e => { S.lv = +e.target.value; later(() => gen(IM ? 1 : 0)); };
