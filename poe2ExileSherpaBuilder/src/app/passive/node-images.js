// ---- 패시브·전직 노드 그림: 노드 번호에 맞는 그림 이름만 들고 있고(nicons.json), 그림은 poe2db 서버에서 그때그때 불러온다. 못 불러오면 원래 동그라미로 둔다
let NIC = null;
const NIM = new Map(),
  nicU = id => {
    const i = NIC?.n[id];
    return i === undefined || NIC.x.has(i) ? '' : `https://cdn.poe2db.tw/image/Art/2DArt/SkillIcons/${NIC.u[i]}.webp`;
  };
fetch(AT + 'nicons.json')
  .then(x => x.json())
  .then(x => {
    NIC = { ...x, x: new Set() };
    if (!r || S.nw) return;
    asc();
    info();
    paint();
    mcUp();
  })
  .catch(() => {});
const nicBad = u => {
  const i = NIC?.u.findIndex(p => u.endsWith(`/${p}.webp`));
  if (i >= 0) NIC.x.add(i);
};
// 지도용: 둥글게 자른 그림. 아직 안 왔으면 0을 돌려주고, 오면 다시 그린다
function nicC(id) {
  const u = nicU(id);
  if (!u) return 0;
  let z = NIM.get(u);
  if (z) return z.c || 0;
  z = { c: 0 };
  NIM.set(u, z);
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => {
    const c = document.createElement('canvas'),
      n = (c.width = c.height = Math.max(96, Math.min(192, im.naturalWidth || 96))),
      g = c.getContext('2d');
    g.beginPath();
    g.arc(n / 2, n / 2, n / 2, 0, 7);
    g.clip();
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, n, n);
    z.c = c;
    paint();
  };
  im.onerror = () => {
    nicBad(u);
    paint();
  };
  im.src = u;
  return 0;
}
// 이미 받아 둔 그림만. 새로 받지는 않는다
const nicP = id => NIM.get(nicU(id))?.c || 0;
// 글 안에 넣는 그림. no를 주면 귀퉁이에 번호를 붙인다
const nicH = (id, no, c = '') => {
  const u = nicU(id);
  return u
    ? `<span class="nic" style="--rc:${c || 'var(--ac)'}"><img src="${u}" alt="" width="40" height="40" loading="lazy">${no ? `<b>${no}</b>` : ''}</span>`
    : no
      ? `<span class="no"${c ? ` style="--rc:${c}"` : ''}>${no}</span>`
      : '';
};
document.addEventListener(
  'error',
  e => {
    const i = e.target,
      u = i.currentSrc || i.href?.baseVal || i.src;
    if (!u || !/SkillIcons/.test(u) || !(i.closest?.('.nic') || i.closest?.('.an'))) return;
    nicBad(u);
    const s = i.closest('.nic');
    if (s) {
      const b = s.querySelector('b');
      if (b) {
        s.className = 'no';
        s.textContent = b.textContent;
      } else s.remove();
    } else i.remove();
  },
  true
);
