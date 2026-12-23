cd /home/claude/pobrun; echo '{}' > cf.json; echo '[1,1]' > mg.json
for v in A B; do (V=$v python3 ref.py 2>&1 | tail -1) & done; wait
python3 mkcf.py; python3 mkpx.py > /dev/null; bash cyc.sh; V=C python3 dump.py | tail -1; V=C python3 ref.py 2>&1 | tail -1; python3 cmp4.py A B C; echo DONE
