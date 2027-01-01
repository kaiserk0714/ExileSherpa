# 한국어 app.js로 영어판 app.en.js를 만든다
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tok import *

SRC = "../"  # src/data에서 돌린다
DIST = "../../dist/"
EN = json.load(open(SRC + "i18n/en.json"))
miss = set()


def tr(src, name):
    def f(kind, k, ctx):
        t = k.strip()
        if kind == "q" and kept(k, *ctx):
            return None
        if t in KEEP:
            return None
        if t not in EN:
            miss.add((name, t))
            return None
        v = EN[t]
        return v if v.strip() == v else v

    return walk(parse(src), f)


COND = dict(
    stun="Heavy Stun",
    freeze="Freeze",
    chill="Chill",
    shock="Shock",
    ignite="Ignite",
    bleed="Bleeding",
    poison="Poison",
    crit="Crit",
    slam="Slam",
    strike="Strike",
    projectile="Projectile",
    melee="Melee",
    spell="Spell",
    minion="Minion",
    companion="Companion",
    totem="Totem",
    block="Block",
    trap="Trap",
    grenade="Grenade",
    warcry="Warcry",
    shape="Shapeshift",
    charge="Charges",
    rage="Rage",
    herald="Herald",
    attack="Attack",
    es="Energy Shield",
    armour="Armour",
    evasion="Evasion",
)
KEEP = {"보조 무기", "반지 1", "반지 2", "반지 3", "몸에 새긴 룬", "동전 1", "동전 2", "이(가)"}


def sub(x, p, r):
    y, n = re.subn(p, lambda m: r, x, count=1, flags=re.S)
    assert n == 1, p
    return y


a = open(DIST + "app.js").read()
a = sub(a, r"const josa = w => \{.*?\n\};\n", "const josa = () => '';\n")
a = sub(
    a,
    r"const fm = n =>\s.*?toLocaleString\(\)",
    "const fm = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e8 ? 0 : 1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K' : Math.round(n).toLocaleString('en')",
)
a = sub(a, r"E = makeEngine\(D, D\.ASC, D\.SPI, MECH\);", "E = makeEngine(D, D.ASC, D.SPI, MECH); Object.assign(E.COND, " + json.dumps(COND) + ");")
# 한국어는 같지만 뜻이 다른 말: 게시판의 추천(Like)은 추천 장비·젬(Suggested)과, 버튼의 수정(Edit)은 스킬 부분 이름(Crystal)과 구분한다
a = sub(a, r"▲ <span>추천</span>", "▲ <span>Like</span>")
assert a.count("<span>추천</span>") == 2 and a.count('<th class="v">추천</th>') == 1
a = a.replace("<span>추천</span>", "<span>Likes</span>").replace('<th class="v">추천</th>', '<th class="v">Likes</th>')
a = tr(a, "app")
a = sub(a, r"(?<=\n  Crystal: )'Edit'", "'Crystal'")
EM = {
    "링크는 읽을": "Links can't be read. In PoB, use Import/Export Build, Generate, Copy, and paste the code.",
    "PoB 코드가 아니": "This is not a PoB code. Check that you copied all of it.",
    "코드가 중간에": "The code is cut off or damaged. Copy it again.",
    "코드 내용을": "The code could not be read. Copy it again.",
    "POE1 빌드": "This is a POE1 build. Only codes from PoB for POE2 can be imported.",
    "PoB 빌드 코드가": "This is not a PoB build code.",
    "빌드 정보가": "This code has no build in it.",
    "직업(": "Unknown class.",
    "패시브 정보가": "This code has no passive tree.",
    "피해를 주는": "No main damage skill found. Set one in PoB and copy it again.",
}
assert a.count("e.user ? e.message") == 1
a = a.replace(
    "e.user ? e.message",
    "e.user ? ((M, m) => (Object.entries(M).find(z => m.startsWith(z[0])) || [0, m])[1])("
    + json.dumps(EM, ensure_ascii=False)
    + ", e.message)",
)
# 고정 화면 문구
h = open(DIST + "index.html").read()
g = re.sub(r"<(style|script)[\s\S]*?</\1>", "", h)
S = []
for m in re.finditer(r'>([^<>]*[가-힣][^<>]*)<|"([^"<>]*[가-힣][^"<>]*)"', g):
    t = (m[1] or m[2]).strip()
    if t not in S:
        S.append(t)
ST = json.load(open(SRC + "i18n/st.json"))
print("고정 문구 빠짐", [t for t in S if t not in ST][:5])
pre = """// 한국어판에서 자동으로 만든 영어판. 직접 고치지 않는다
{ const M=%s, H=/[가-힣]/, tr=t=>{const k=t.trim(),v=M[k];return v===undefined?t:t.replace(k,()=>v)}, w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT), L=[]; while(w.nextNode()) L.push(w.currentNode); for(const n of L) if(H.test(n.data)&&!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) n.data=tr(n.data); for(const e of document.querySelectorAll('[aria-label],[placeholder],[title]')) for(const a of ['aria-label','placeholder','title']) if(H.test(e.getAttribute(a)||'')) e.setAttribute(a,tr(e.getAttribute(a))); document.title='Exile Sherpa - POE2 Builds'; }
""" % json.dumps(ST, ensure_ascii=False)
open(DIST + "app.en.js", "w").write(pre + a)
print("빠진 문구", len(miss), sorted(miss)[:200])
