#!/bin/bash
# 시험판에 넣기: 저장소의 원본(client-source)을 쓰고, 하드링크를 끊어 새 파일만 바꾼다. 자료·그림은 공방(/tmp/w/bl, /tmp/w/dev)에서 저장소로 먼저 옮긴다
C=/home/user/m0/r96/client-source; A=/home/user/m0/r96/runtime-text/assets/r1620; S=/tmp/w/site-dev
# 가지마다 넣을 자료만: ONLY=r1620 이면 첫 묶음만
cp /tmp/w/dev/samong-set-${ONLY:-r16}*.js $C/
mkdir -p $A/atlas $A/decal $A/tiles $A/prop
python3 - <<'P'
import json,re,os,shutil,subprocess,glob
A='/home/user/m0/r96/runtime-text/assets/r1620';C='/home/user/m0/r96/client-source'
fs=[C+'/samong-set-r1620-data.js']+sorted(f for f in glob.glob(C+'/samong-set-r16*-*.js') if not f.endswith('r1620-data.js'))
js="global.window={};for(const f of %s)require(f);const P=[window.__STORYWORLD_SAMONG_SET_DATA_R1620__,...(window.__STORYWORLD_SET_PACKS_R1620__||[])];console.log(JSON.stringify(P.flatMap(D=>[...Object.values(D.atlas||{}).map(a=>a[0]),...Object.values(D.look||{}).map(l=>l.dir+l.file+'.webp'),...Object.values(D.zone).flatMap(z=>[...(z.decal||[]).map(d=>d[0]),...(z.block||[]).flatMap(b=>b.slice(0,2))]),...Object.values(D.chest||{}).map(c=>c[0]),...Object.values(D.clue||{}).map(c=>c[0])])))"%json.dumps(fs)
want=set(json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout));have={os.path.relpath(os.path.join(r,f),A+'/../..') for r,_,ff in os.walk(A) for f in ff}
for w in sorted(want):
    s='/tmp/w/bl/'+w.split('assets/r1620/')[1];d=A+'/../../'+w
    if not os.path.exists(d) or open(s,'rb').read()!=open(d,'rb').read(): shutil.copyfile(s,d);print('그림',w)
for h in have-want: os.remove(A+'/../../'+h);print('뺌',h)
# 시험판 태그: 엔진 앞에 꾸러미
S='/tmp/w/site-dev/index.html';t=open(S,encoding='utf8').read();eng='<script src="./samong-set-r1620.js"></script>';n=t
for f in fs[1:]:
    tag='<script src="./%s"></script>'%os.path.basename(f)
    if tag not in n: n=n.replace(eng,tag+'\n'+eng)
if n!=t: os.remove(S);open(S,'w',encoding='utf8').write(n)
P
cd $S; cp --remove-destination $C/samong-set-r16*.js $C/samong-r103.js $C/play-r113.js $C/light-atmos-r300.js $C/dark-r123.js $C/world-retro-r89.js .
rm -rf assets/r1620; cp -r $A assets/r1620; grep -c samong-set-r16 index.html; du -sh assets/r1620 | cut -f1
