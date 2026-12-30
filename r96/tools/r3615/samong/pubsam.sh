# pubsam.sh 묶음… : 새 묶음을 만들고(넷으로 나눠) 목록을 고치고 동기화·검사
cd /tmp/ws; echo "$@" | tr ' ' '\n' | xargs -P3 -n8 bash -c 'DONE=/tmp/ws/done.$$.json /tmp/w/venv/bin/python mksam.py "$@"' _ 2>&1 | grep -v "^$"
python3 - <<'P'
import json,re,os
P=json.load(open('/tmp/ws/packs.json'));D='/home/user/m0/r96/runtime-text/assets/r3616';A={a:v for f,p in P for a,v in p['atlas'].items()}
L=sorted((f[:-5] for f in os.listdir(D)),key=lambda s:(re.sub(r'\d','',s),int('0'+re.sub(r'\D','',s))));t=','.join(f'"{a}":[{A[a][1]},{A[a][2]}]' for a in L)
p='/home/user/m0/r96/client-source/samong-props-3d-r3616.js';s=open(p,encoding='utf8').read();s=re.sub(r'/\*LIST\*/.*?/\*END\*/',lambda m:'/*LIST*/'+t+'/*END*/',s,flags=re.S);open(p,'w',encoding='utf8').write(s)
P
cd /home/user/m0; python3 scripts/sync-r99.py samong-props-3d-r3616.js $(cd r96/runtime-text; ls assets/r3616/*) index.html | tail -1; node r96/qa/r3616/r3616-cpu-check.cjs | grep "FAIL\|통과\|실패" | cut -c1-900
