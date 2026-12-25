// ---- 저장함
const SVM = 50;
const svG = () => {
    try {
      return JSON.parse(localStorage.getItem('poe2saves') || '[]');
    } catch (e) {
      return [];
    }
  },
  svP = L => {
    try {
      localStorage.setItem('poe2saves', JSON.stringify(L));
      return 1;
    } catch (e) {
      return 0;
    }
  };
function svList() {
  const L = svG();
  $('svl').innerHTML = L.length
    ? L.map(
        (z, i) =>
          `<div class="opt"><div class="gr"><b>${esc(z.n)}</b><small class="ef">${esc(z.d)}</small></div><button class="lk" data-sd="${i}">삭제</button><button class="btn" data-so="${i}">열기</button></div>`
      ).join('')
    : '<p class="dim">아직 저장한 빌드가 없어요.</p>';
}
// 저장함 전체를 파일 하나로 내보내고 불러온다. 이미 있는 빌드는 건너뛴다
const svOk = z => {
  try {
    if (!z || typeof z.n !== 'string' || typeof z.d !== 'string' || typeof z.s !== 'string') return null;
    const q = JSON.parse(z.s);
    return q && D.C[q.cls]?.as_.some(a => a[0] === q.asc) && D.G[q.main] ? { n: z.n.slice(0, 80), d: z.d.slice(0, 160), s: z.s } : null;
  } catch (e) {
    return null;
  }
};
$('svo').onclick = async () => {
  const L = svG(),
    J = jwG();
  if (!L.length && !J.length) {
    $('sve').textContent = '내보낼 빌드가 없어요. 먼저 지금 빌드를 저장하세요.';
    return;
  }
  if (!dl) {
    $('sve').textContent = '여기서는 파일을 저장할 수 없어요. exilesherpa.com에서 내보내세요.';
    return;
  }
  const t = new Date(),
    nd = v => String(v).padStart(2, '0');
  try {
    await dl.save({
      filename: `exile-sherpa-${t.getFullYear()}${nd(t.getMonth() + 1)}${nd(t.getDate())}.json`,
      data: new Blob([JSON.stringify({ app: 'exile-sherpa', v: 1, saves: L, jewels: J })], { type: 'application/json' })
    });
    $('sve').textContent = `빌드 ${L.length}개${J.length ? `와 주얼 ${J.length}개` : ''}를 파일로 내보냈어요.`;
  } catch (e) {
    $('sve').textContent = '파일을 저장하지 못했어요. 다시 눌러 보세요.';
  }
};
$('svi').onclick = () => $('svf').click();
$('svf').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let q;
  try {
    q = JSON.parse(await f.text());
  } catch (x) {}
  if (!q || q.app !== 'exile-sherpa' || !Array.isArray(q.saves)) {
    $('sve').textContent = '저장함에서 내보낸 파일이 아니에요.';
    return;
  }
  const L = svG(),
    has = new Set(L.map(z => z.s)),
    N0 = q.saves.map(svOk).filter(z => z && !has.has(z.s)),
    N = N0.slice(0, Math.max(0, SVM - L.length)),
    J = jwG(),
    hj = new Set(J.map(z => JSON.stringify(z))),
    NJ = (Array.isArray(q.jewels) ? q.jewels : []).filter(
      z => z && typeof z.b === 'string' && Array.isArray(z.l) && z.l.every(l => typeof l === 'string') && !hj.has(JSON.stringify(z))
    );
  if (N.length && !svP([...L, ...N])) {
    $('sve').textContent = '이 브라우저에 저장하지 못했어요. 저장 공간이나 비공개 모드를 확인하세요.';
    return;
  }
  if (NJ.length) jwP([...J, ...NJ]);
  svList();
  $('sve').textContent =
    !N0.length && !NJ.length
      ? '이미 다 있는 빌드예요. 새로 넣은 건 없어요.'
      : `빌드 ${N.length}개${NJ.length ? `와 주얼 ${NJ.length}개` : ''}를 넣었어요.${N0.length > N.length ? ` 자리가 없어서 ${N0.length - N.length}개는 못 넣었어요.` : ''}`;
};
{
  const dl2 = $('svd');
  $('svb').onclick = () => {
    $('svn').value = '';
    $('svn').placeholder = S.nw ? '' : title();
    $('sve').textContent = '';
    svList();
    dl2.showModal();
  };
  $('svx').onclick = () => dl2.close();
  dl2.onclick = e => {
    if (e.target === dl2) dl2.close();
  };
  $('svs').onclick = () => {
    const L = svG();
    if (L.length >= SVM) {
      $('sve').textContent = `${SVM}개까지 저장할 수 있어요. 안 쓰는 빌드를 지우세요.`;
      return;
    }
    const t = new Date(),
      nd = v => String(v).padStart(2, '0');
    L.unshift({
      n: $('svn').value.trim() || title(),
      d: `${title()}, 레벨 ${S.lv}${X ? `, DPS ${fm(X.a.dps)}` : ''}, ${t.getMonth() + 1}/${t.getDate()} ${nd(t.getHours())}:${nd(t.getMinutes())}`,
      s: JSON.stringify(S)
    });
    if (!svP(L)) {
      $('sve').textContent = '이 브라우저에 저장하지 못했어요. 저장 공간이나 비공개 모드를 확인하세요.';
      return;
    }
    $('svn').value = '';
    $('sve').textContent = '';
    svList();
  };
  $('svl').addEventListener('click', async e => {
    const b = e.target.closest('[data-so],[data-sd]');
    if (!b) return;
    const L = svG();
    if (b.dataset.sd !== undefined) {
      if (!b.dataset.ok) {
        svList();
        const c = $('svl').querySelector(`[data-sd="${b.dataset.sd}"]`);
        c.dataset.ok = 1;
        c.classList.add('sdk');
        c.textContent = '정말 삭제';
        c.focus();
        return;
      }
      L.splice(+b.dataset.sd, 1);
      svP(L);
      svList();
      return;
    }
    const z = L[+b.dataset.so];
    let q;
    try {
      q = JSON.parse(z.s);
    } catch (x) {
      return;
    }
    b.disabled = true;
    const old = [IM, JSON.stringify(S)],
      lang = S.lang;
    try {
      for (const k in S) if (!(k in q)) delete S[k];
      Object.assign(S, q, { lang });
      HS = [];
      RB = null;
      gsel = asel = null;
      IM = null;
      await Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {})]);
      if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
      if (S.pob) await loadPob(S.pob, 1);
      else {
        await loadKO().catch(() => {});
        gen(1);
      }
      form();
      tabs();
      dl2.close();
      say(`${z.n} 빌드를 열었어요.`);
    } catch (x) {
      console.error(x);
      Object.assign(S, JSON.parse(old[1]));
      IM = old[0];
      form();
      gen(1);
      $('sve').textContent = '이 빌드를 열지 못했어요. 지금 보던 빌드는 그대로예요.';
      b.disabled = false;
    }
  });
}
