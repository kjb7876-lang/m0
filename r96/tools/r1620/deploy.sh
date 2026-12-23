#!/bin/bash
# 시험판에 넣기: 저장소의 원본(client-source)을 쓰고, 하드링크를 끊어 새 파일만 바꾼다. 자료·그림은 공방(/tmp/w/bl, /tmp/w/dev)에서 저장소로 먼저 옮긴다
C=/home/user/m0/r96/client-source; A=/home/user/m0/r96/runtime-text/assets/r1620; S=/tmp/w/site-dev
cp /tmp/w/dev/samong-set-r1620-data.js $C/
mkdir -p $A/atlas $A/decal $A/tiles
python3 - <<'P'
import json,re,os,shutil,subprocess
A='/home/user/m0/r96/runtime-text/assets/r1620';j=subprocess.run(['node','-e',"global.window={};require('/home/user/m0/r96/client-source/samong-set-r1620-data.js');const D=window.__STORYWORLD_SAMONG_SET_DATA_R1620__;console.log(JSON.stringify([...Object.values(D.atlas).map(a=>a[0]),...Object.values(D.look).map(l=>l.dir+l.file+'.webp'),...Object.values(D.zone).flatMap(z=>(z.decal||[]).map(d=>d[0]))]))"],capture_output=True,text=True)
want=set(json.loads(j.stdout));have={os.path.relpath(os.path.join(r,f),A+'/../..') for r,_,fs in os.walk(A) for f in fs}
for w in want:
    s='/tmp/w/bl/'+w.split('assets/r1620/')[1];d=A+'/../../'+w
    if not os.path.exists(d) or open(s,'rb').read()!=open(d,'rb').read(): shutil.copyfile(s,d);print('그림',w)
for h in have-want: os.remove(A+'/../../'+h);print('뺌',h)
P
cd $S
cp --remove-destination $C/samong-set-r1620.js $C/samong-set-r1620-data.js $C/play-r113.js $C/light-atmos-r300.js $C/dark-r123.js .
rm -rf assets/r1620; cp -r $A assets/r1620; grep -c samong-set-r1620 index.html; du -sh assets/r1620 | cut -f1
