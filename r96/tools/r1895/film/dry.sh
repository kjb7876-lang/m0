#!/bin/bash
# dry.sh 포트 '<JSON>' : 그리지 않고 촬영 순서만 돌려 언제 어떤 동작이 나오는지 본다(열어 둔 화면에서, 20초쯤)
python3 - "$@" <<'P'
import sys,json
c={'out':'/tmp/w/fm_dry','dry':1};c.update(json.loads(sys.argv[2]) if len(sys.argv)>2 else {})
open('/tmp/w/film5_dry'+sys.argv[1]+'.js','w').write(open('/tmp/w/film5.js').read().replace('CFG;',json.dumps(c)+';',1))
P
bash /tmp/w/ev.sh $1 < /tmp/w/film5_dry$1.js | python3 -c "
import sys,json
t=sys.stdin.read()
try:
    for r in json.loads(t):print(r)
except Exception as e:print('?',t[:1500])"
