# PoB 복사본의 전용 문법(+=, a?.b)을 일반 LuaJIT 문법으로 바꾼다. 원본 PoB는 건드리지 않는다
import re, os, sys
root = sys.argv[1]
asg = re.compile(r'^(\s*)([A-Za-z_][\w\.]*(?:\[[^\]=]+\])*(?:\.[\w]+)*)\s*(\+|-|\*|/|\.\.)=\s*(.+?)\s*$')
opt = re.compile(r'([A-Za-z_][\w\.]*(?:\[[^\[\]]*\])*)\?\.(\[)?')
for d, _, fs in os.walk(root):
    for f in fs:
        if not f.endswith('.lua'):
            continue
        p = os.path.join(d, f)
        s = open(p, encoding='utf-8', errors='surrogateescape').read()
        out = []
        for line in s.split('\n'):
            code, sep, cm = line.partition('--') if '--' in line and not re.search(r'["\'].*--', line) else (line, '', '')
            m = asg.match(code)
            if m:
                ind, v, op, rhs = m.groups()
                line = f'{ind}{v} = {v} {op} ({rhs})' + (f' --{cm}' if sep else '')
            if re.search(r'[\w\]\)]\?\.', line):
                parts = re.split(r'("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')', line)
                for i in range(0, len(parts), 2):
                    seg = parts[i]
                    while (m := opt.search(seg)):
                        seg = seg[:m.start()] + f'({m.group(1)} or {{}})' + ('[' if m.group(2) else '.') + seg[m.end():]
                    parts[i] = seg
                line = ''.join(parts)
            out.append(line)
        open(p, 'w', encoding='utf-8', errors='surrogateescape').write('\n'.join(out))
