#!/bin/bash
# film5.sh 포트 폴더 '<추가 JSON>' : 준비된 화면에서 촬영을 건다(돌아오면 뒤에서 찍는 중, 끝나면 log.json 에 done)
python3 - "$@" <<'P'
import sys,json
c={'out':sys.argv[2]};c.update(json.loads(sys.argv[3]) if len(sys.argv)>3 else {})
s=open('/tmp/w/film5.js').read().replace('CFG;',json.dumps(c)+';',1);open('/tmp/w/film5_'+sys.argv[1]+'.js','w').write(s)
P
bash /tmp/w/ev.sh $1 < /tmp/w/film5_$1.js; echo
