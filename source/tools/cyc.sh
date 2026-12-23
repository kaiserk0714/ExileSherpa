cd /home/claude/pobrun; python3 mkpx.py >/dev/null; (cd /home/claude/w && bash bld.sh | grep -i err); (V=A timeout 500 python3 dump.py|tail -1) & (V=B timeout 500 python3 dump.py|tail -1) & wait
