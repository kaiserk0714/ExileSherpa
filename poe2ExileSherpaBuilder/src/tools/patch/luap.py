import re

T = re.compile(
    r"""\s+|--\[\[.*?\]\]|--[^\n]*|(?P<l>\[\[.*?\]\])|(?P<s>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(?P<n>-?\d+\.?\d*(?:e[+-]?\d+)?)|(?P<i>[A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)*)|(?P<p>[{}\[\]=,;()+\-*/:~<>#.%^!?|&])""",
    re.S,
)


def toks(s):
    out = []
    p = 0
    while p < len(s):
        m = T.match(s, p)
        if not m:
            raise Exception(s[p : p + 80])
        p = m.end()
        k = m.lastgroup
        if k:
            out.append((k, m.group(k)))
    return out


class P:
    def __init__(s, t, i=0):
        s.t = t
        s.i = i

    def pk(s):
        return s.t[s.i][1] if s.i < len(s.t) and s.t[s.i][0] == "p" else None

    def val(s):
        k, v = s.t[s.i]
        if k == "s":
            s.i += 1
            r = v[1:-1].replace('\\"', '"').replace("\\'", "'").replace("\\n", "\n")
        elif k == "l":
            s.i += 1
            r = v[2:-2].lstrip("\n")
        elif k == "n":
            s.i += 1
            r = float(v) if ("." in v or "e" in v) else int(v)
        elif k == "i":
            s.i += 1
            if v == "function":
                d = 1
                while d:
                    x = s.t[s.i][1]
                    s.i += 1
                    if s.t[s.i - 1][0] == "i" and x in ("function", "if", "for", "while"):
                        d += 1
                    if x == "end" and s.t[s.i - 1][0] == "i":
                        d -= 1
                return None
            r = {"true": True, "false": False, "nil": None}.get(v, v)
            if s.pk() == "(":
                s.i += 1
                a = []
                while s.pk() != ")":
                    a.append(s.val())
                    if s.pk() == ",":
                        s.i += 1
                s.i += 1
                r = ("call", v, a)
        elif v == "{":
            r = s.tab()
        elif v == "-":
            s.i += 1
            r = -s.val()
        elif v == "(":
            s.i += 1
            r = s.val()
            s.i += 1
        else:
            raise Exception((v, s.t[s.i - 5 : s.i + 5]))
        while s.pk() in ("+", "*", "/", "-"):
            s.i += 1
            s.val()
        return r

    def tab(s):
        s.i += 1
        d = {}
        l = []
        while s.pk() != "}":
            if s.pk() == "[":
                s.i += 1
                k = s.val()
                s.i += 2
                d[k] = s.val()
            elif s.t[s.i][0] == "i" and s.t[s.i + 1] == ("p", "="):
                k = s.t[s.i][1]
                s.i += 2
                d[k] = s.val()
            else:
                l.append(s.val())
            if s.pk() in (",", ";"):
                s.i += 1
        s.i += 1
        if l and not d:
            return l
        for i, x in enumerate(l):
            d[i + 1] = x
        return d


def ret(path):
    s = open(path).read()
    t = toks(s)
    i = next(i for i, x in enumerate(t) if x == ("i", "return"))
    return P(t, i + 1).val()


def skills(path):
    s = open(path).read()
    out = {}
    parts = re.split(r'(?m)^skills\["([^"]+)"\] = ', s)
    for k, b in zip(parts[1::2], parts[2::2]):
        try:
            out[k] = P(toks(re.sub(r"(?m)^end$", "", b))).val()
        except Exception as e:
            out[k] = None
            print("ERR", k, str(e)[:100])
    return out
