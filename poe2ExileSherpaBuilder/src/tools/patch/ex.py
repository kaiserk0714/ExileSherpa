import luap, json, glob, os, pickle

D = "/home/claude/src/pob/src/Data/"
gems = luap.ret(D + "Gems.lua")
sk = {}
for f in ["act_dex", "act_int", "act_str", "sup_dex", "sup_int", "sup_str", "other"]:
    sk.update(luap.skills(D + f"Skills/{f}.lua"))
un = {}
for f in glob.glob(D + "Uniques/*.lua"):
    try:
        un[os.path.basename(f)[:-4]] = luap.ret(f)
    except Exception as e:
        print(f, e)
bases = {}
import re

for f in glob.glob(D + "Bases/*.lua"):
    s = open(f).read()
    for k, b in zip(*(lambda p: (p[1::2], p[2::2]))(re.split(r'(?m)^itemBases\["([^"]+)"\] = ', s))):
        try:
            bases[k] = luap.P(luap.toks(b)).val()
        except Exception as e:
            print("B", k, e)
pickle.dump((gems, sk, un, bases), open("/tmp/poe2patch/d.pkl", "wb"))
print(len(gems), len(sk), {k: len(v) for k, v in un.items()}, len(bases))
