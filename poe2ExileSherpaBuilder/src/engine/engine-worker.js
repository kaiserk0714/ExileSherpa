/* global importScripts, readyData, wireEngine */
// 화면을 멈추지 않고 뒤에서 추천 빌드를 계산하는 일꾼. 화면(app/core/background.js)과 똑같은 엔진 파일을 읽는다
// 주고받는 말: init(파일 목록, 자료 주소) → ok / try(방식 하나 만들어 보기) → 점수 / end(뽑힌 빌드 마무리) → 저장용 결과 / fast(빠른 빌드) → 저장용 결과
self.window = self;
let E,
  held = null; // 방금 만든 빌드들. 뽑히면 이어서 다듬는다
const DO = {
  async init({ files, data }) {
    importScripts(...files);
    const D = JSON.parse(await (await fetch(data)).text())[0];
    ({ E } = wireEngine(D, readyData(D, self.MECHANICS_DATA)));
    self.MECHANICS_DATA = null;
    return true;
  },
  try({ job, o, mode }) {
    if (held?.job !== job) held = { job, r: {} };
    const w = E.attempt(o, mode);
    if (!w) return null;
    const { r, ...t } = w;
    held.r[mode] = r;
    return t;
  },
  end({ job, o, tries }) {
    const mode = tries.length && E.pickOf(o, tries).mode,
      r = held?.job === job && held.r[mode];
    E.forget();
    if (r) E.finish(o, r, tries);
    else E.make(o);
    return E.madeOut(o);
  },
  fast({ o }) {
    E.make(o);
    return E.madeOut(o);
  }
};
self.onmessage = async ({ data: { id, sw3, what, ...a } }) => {
  try {
    if (E) E.sw3 = sw3;
    self.postMessage({ id, v: await DO[what](a) });
  } catch (e) {
    self.postMessage({ id, err: String((e && e.stack) || e) });
  }
};
