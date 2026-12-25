# 한글이 빠졌던 옵션 문구(ko_add.json)를 pub/ko.json에 더한다. {1}은 영어 문구의 첫째 숫자 자리
import json

K = json.load(open("../../dist/ko.json"))
A = json.load(open("input/ko_add.json"))
n = len(K["T"])
K["T"].update({k: v for k, v in A.items()})
K["K"] = json.load(open("input/abyss_ko.json"))
json.dump(K, open("../../dist/ko.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("옵션 문구", n, "→", len(K["T"]))
