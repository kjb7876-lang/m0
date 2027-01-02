# g9.sh "폴더들" [조각들] : 여럿을 한꺼번에 넣고 나란히(넷) 검사
cd /tmp/w; . /tmp/oC/env.sh; L=""
for d in $1;do cd /tmp/w;node gen3.cjs /tmp/w/nb/$d||exit 1;K=$(python3 -c "import json;print(json.load(open('/tmp/w/nb/$d/g3.json'))['kid'])");L="$L,$K";python3 row3.py $K nb/$d/rows.txt "$(cat nb/$d/kn)" "$(cat nb/$d/spec)";done
L=${L#,};cd /tmp/wtF;node --check r96/client-source/boss3d-atelier-r1590.js||exit 1
for K in ${L//,/ };do for p in ${2:-0};do (echo "$K/$p $(PART=$p BOSS=$K node r96/qa/r4160/gatekeeper-moves-cpu-check.cjs 2>&1|grep 'FAIL\|R4165\|rror'|cut -c1-150)")& while [ $(jobs -r|wc -l) -ge 4 ];do sleep .1;done;done;done;wait
(PROBE=1 ONLY=$L node r96/qa/r4160/real-reach-cpu-check.cjs 2>&1|python3 -c "
import sys,re
o=[]
for l in sys.stdin:
    m=re.match(r'(.*?) (\w+): .*?(-?[\d.]+)칸',l)
    if m:o.append((m[2],m[3]))
    if not m or l.startswith('FAIL'):print(l.strip()[:120])
print(' '.join(a+' '+b+('\n' if a=='crush' else '') for a,b in o))")&
(ONLY=$L node r96/qa/r4160/kneel-face-cpu-check.cjs 2>&1|cut -c1-110)&wait;echo $L
