#!/bin/bash
# film5.sh 포트 출력폴더(/tmp/w 아래) A|F [still] : 열려 있는 화면을 시간표대로 찍는다(느린 구간은 초당 60장)
python3 - "$@" <<'P'
import sys,json,subprocess
port,out,k=sys.argv[1:4];c=json.loads(subprocess.check_output(['python3','/tmp/b2/film/tl.py',k,*sys.argv[4:]]));c['out']='/tmp/w/'+out
s=open('/tmp/w/film4.js').read();a='i%EVERY===0||slow(t)';b="?.pose||null];}";assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,'i%EVERY===0||i%2===0&&slow(t)').replace(b,"?.pose||null,B90.attack?(B90.attack.castWindup150??B90.attack.shape154?.windup??null):null];}").replace('CFG;',json.dumps(c)+';',1)
open(f'/tmp/w/film5_{port}.js','w').write(s)
P
bash /tmp/w/ev.sh $1 < /tmp/w/film5_$1.js; echo
