# dist/의 파일마다 내용 표시(?v=)를 붙여 업데이트가 바로 보이게 하고, /poe2 주소 파일과 첫 화면의 버전을 맞춘다. src/data에서 돌린다
import datetime, hashlib, json, os, re

DIST = "../../dist/"
ROOT = "../../../"
URL = "/poe2ExileSherpaBuilder/dist/"
h = {f: hashlib.md5(open(DIST + f, "rb").read()).hexdigest()[:8] for f in os.listdir(DIST) if os.path.isfile(DIST + f)}
# 메카닉 자료 묶음은 하위 폴더에 있다 (엔진보다 먼저 읽음)
for f in sorted(os.listdir(DIST + "mechanics")):
    if f.startswith("mechanics-data-"):
        h["mechanics/" + f] = hashlib.md5(open(DIST + "mechanics/" + f, "rb").read()).hexdigest()[:8]
read = lambda p: open(p, encoding="utf-8").read()


def write(p, s):
    with open(p, "w", encoding="utf-8") as o:
        o.write(s)


for f in ["app.js", "app.en.js"]:
    s, n = re.subn(r"AT \+ '([\w.]+\.json)'", lambda m: f"AT + '{m[1]}?v={h[m[1]]}'", read(DIST + f))
    assert n >= 10, n
    assert s.count("AT + 'engine-worker.js'") == 1, f
    s = s.replace("AT + 'engine-worker.js'", f"AT + 'engine-worker.js?v={h['engine-worker.js']}'")
    assert s.count("AT + 'mechanics/mechanics-data-monster.js'") == 1, f
    s = s.replace("mechanics/mechanics-data-monster.js'", f"mechanics/mechanics-data-monster.js?v={h['mechanics/mechanics-data-monster.js']}'")
    assert s.count("'__DATA_SIZE__'") == 1, f
    s = s.replace("__DATA_SIZE__", str(os.path.getsize(DIST + "data.json")))
    V = json.load(open(DIST + "data.json", encoding="utf-8"))[0]["V"]
    for k, v in (("__PATCH__", V["p"]), ("__DATE__", V["d"])):
        assert s.count(f"'{k}'") == 1, (f, k)
        s = s.replace(k, v)
    write(DIST + f, s)
    h[f] = hashlib.md5(s.encode()).hexdigest()[:8]
s, n = re.subn(r"'(app(?:\.en)?\.js)'", lambda m: f"'{m[1]}?v={h[m[1]]}'", read(DIST + "boot.js"))
assert n == 2, n
write(DIST + "boot.js", s)
h["boot.js"] = hashlib.md5(s.encode()).hexdigest()[:8]

s = read(DIST + "index.html")
s, n = re.subn(r'(src|href)="([\w./-]+\.(?:js|json|png|webp))"', lambda m: f'{m[1]}="{m[2]}?v={h[m[2]]}"' if m[2] in h else m[0], s)
assert n >= 15, n
write(DIST + "index.html", s)
# exilesherpa.com/poe2로 열리는 파일. 내용은 dist/index.html과 같고 파일 위치만 전체 주소로 적는다
s, n = re.subn(r'(src|href)="([\w./-]+\?v=)', lambda m: f'{m[1]}="{URL}{m[2]}', s)
assert n >= 15, n
s = s.replace("<head>", '<head><link rel="canonical" href="https://exilesherpa.com/poe2">', 1)
write(ROOT + "poe2.html", s)

# 첫 화면: 버전, 올린 시각(한국), 게임 자료 버전
ver = read("../version.txt").strip()
assert re.fullmatch(r"\d+\.\d+\.\d+", ver), ("version.txt", ver)
now = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime("%Y-%m-%d %H:%M")
patch = json.load(open("data.json"))[0]["V"]["p"]
s = read(ROOT + "index.html")
for a, b, k in [
    (r"<b>Ver [\d.]+</b><span>[^<]*</span>", f"<b>Ver {ver}</b><span>{now}</span>", 1),
    (r"게임 패치 [\d.]+\w* 자료", f"게임 패치 {patch} 자료", 2),
    (r"Game patch [\d.]+\w* data", f"Game patch {patch} data", 1),
]:
    s, n = re.subn(a, b, s)
    assert n == k, (a, n)
write(ROOT + "index.html", s)
print("poe2.html", ver, now)
