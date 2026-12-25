# JS 원문에서 한글이 든 글자 조각을 뽑고(ext), 사전으로 바꿔 넣는다(tr)
import re

H = re.compile(r"[가-힣]")


def parse(s, i=0, end=None):
    """코드 구간을 노드 목록으로: ('c',코드) ('q',따옴표,내용) ('t',[(텍스트)|(노드목록)])"""
    out = []
    b = i
    n = len(s)
    prev = ""

    def flush(j):
        nonlocal b
        if j > b:
            out.append(("c", s[b:j]))

    depth = 0
    while i < n:
        c = s[i]
        if end and c == "}" and depth == 0:
            flush(i)
            return out, i
        if c == "{":
            depth += 1
            prev = c
            i += 1
            continue
        if c == "}":
            depth -= 1
            prev = c
            i += 1
            continue
        if c in "\"'":
            flush(i)
            j = i + 1
            while s[j] != c:
                j += 2 if s[j] == "\\" else 1
            out.append(("q", c, s[i + 1 : j]))
            i = j + 1
            b = i
            prev = "x"
            continue
        if c == "`":
            flush(i)
            parts = []
            j = i + 1
            k = j
            while s[j] != "`":
                if s[j] == "\\":
                    j += 2
                    continue
                if s[j] == "$" and s[j + 1] == "{":
                    parts.append(s[k:j])
                    sub, e = parse(s, j + 2, 1)
                    parts.append(sub)
                    j = e + 1
                    k = j
                    continue
                j += 1
            parts.append(s[k:j])
            out.append(("t", parts))
            i = j + 1
            b = i
            prev = "x"
            continue
        if s.startswith("//", i):
            i = s.find("\n", i)
            i = n if i < 0 else i
            continue
        if s.startswith("/*", i):
            i = s.index("*/", i) + 2
            continue
        if c == "/" and (prev in "(,=:[!&|?{};+-*%~^<>" or prev == "" or re.search(r"\b(return|typeof|case)\s*$", s[max(0, i - 10) : i])):
            j = i + 1
            cl = 0
            while s[j] != "/" or cl:
                if s[j] == "\\":
                    j += 2
                    continue
                if s[j] == "[":
                    cl = 1
                elif s[j] == "]":
                    cl = 0
                j += 1
            j += 1
            while s[j].isalpha():
                j += 1
            i = j
            prev = "x"
            continue
        if not c.isspace():
            prev = c
        i += 1
    flush(n)
    return (out, n) if end else out


SEG = re.compile(r'[^<>"]+')


def segs(parts):
    """템플릿을 태그와 큰따옴표로 끊은 구간. 구간 = [(글자|표현식)]"""
    L = [[]]
    for p in parts:
        if isinstance(p, str):
            for m in re.finditer(r'[<>"]|\n|[^<>"\n]+', p):
                if m[0] in '<>"\n':
                    L.append(m[0])
                    L.append([])
                else:
                    L[-1].append(m[0])
        else:
            L[-1].append(p)
    return L


def keyof(seg):
    k = ""
    n = 0
    for p in seg:
        if isinstance(p, str):
            k += p
        else:
            n += 1
            k += "§"
    return k


def walk(nodes, f, ctx=""):
    """f(kind,key,ctx) -> 번역 또는 None. 새 원문을 돌려준다"""
    o = ""
    for ix, z in enumerate(nodes):
        if z[0] == "c":
            o += z[1]
        elif z[0] == "q":
            t = z[2]
            if H.search(t):
                nx = nodes[ix + 1][1][:14] if ix + 1 < len(nodes) and nodes[ix + 1][0] == "c" else ""
                if "<" in t and ">" in t:
                    t = "".join(
                        q if q in '<>"\n' else (q if not H.search(q) else tr1(f("q", q, (o[-40:], nx)), q, z[1]))
                        for q in re.findall(r'[<>"]|[^<>"]+', t)
                    )
                else:
                    t = tr1(f("q", t, (o[-40:], nx)), t, z[1])
            o += z[1] + t + z[1]
        else:
            o += "`"
            for g in segs(z[1]):
                if isinstance(g, str):
                    o += g
                    continue
                E = [p for p in g if not isinstance(p, str)]
                X = ["${" + walk(p, f) + "}" for p in E]
                k = keyof(g)
                if H.search(k):
                    v = f("t", k, (o[-40:], ""))
                    if v is not None:
                        L = re.match(r"\s*", k)[0]
                        R = re.search(r"\s*$", k)[0] if k.strip() else ""
                        v = L + v + R
                        if re.search(r"§\d", v):
                            o += re.sub(r"§(\d)", lambda m: X[int(m[1]) - 1], v)
                        else:
                            assert v.count("§") == len(X), (k, v)
                            it = iter(X)
                            o += re.sub("§", lambda m: next(it), v)
                        continue
                it = iter(X)
                o += "".join(p if isinstance(p, str) else next(it) for p in g)
            o += "`"
    return o


def tr1(v, t, q):
    if v is None:
        return t
    L = re.match(r"\s*", t)[0]
    R = re.search(r"\s*$", t)[0]
    v = L + v + R
    return v.replace(q, "\\" + q) if q == "'" else v


def kept(k, a, b):
    """비교, 객체 이름, 정규식 검사에 쓰는 글자는 자료라서 바꾸지 않는다"""
    if k == "수치 옵션이 이 빌드와 맞아요." or a.endswith("low[0] === "):
        return False
    if re.search(r"(===|!==|==|includes\(|indexOf\(|startsWith\(|endsWith\(|test\(|case)\s*$", a) or re.match(r"\s*(===|!==)", b):
        return True
    if re.search(r"[{,]\s*$", a) and re.match(r"\s*:", b):
        return True
    return False
