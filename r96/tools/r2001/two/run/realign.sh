# 다른 가지(main·1부 몹)를 합치다 충돌이 나면: 저쪽 것을 고른 뒤 우리 몹을 다시 붙인다. bash realign.sh
cd /home/user/m0; git diff --name-only --diff-filter=U > /tmp/w/conf.txt
for f in $(cat /tmp/w/conf.txt); do git checkout --theirs -- $f; done
git show HEAD:r96/qa/mob3d/lib.cjs > r96/qa/mob3d/lib.cjs
sed -i "s/N?.kindOf?.(id)===own;};/!!N?.kindOf?.(id);};/" r96/client-source/mob-3d-r*.js
python3 - <<'P'
import re,subprocess
p='r96/client-source/mob-3d-hf-r1410.js';s=open(p,encoding='utf8').read()
if 'MOB_DIR' not in s:
    a="const isBody=c=>c?.kind==='image'&&!NOT_BODY.test(String(c.sourcePath||''));";assert a in s
    s=s.replace(a,"// R2005: 몹 원화 폴더 이름(063-ep1b03-long-snake-shadow, 071-…-lipstick-bullet)에 든 shadow·bullet 은 그림자·탄 그림이 아니다 → 폴더 이름은 빼고 본다\nconst MOB_DIR=/\\/\\d{2,3}-[^\\/]+\\//;\nconst isBody=c=>c?.kind==='image'&&!NOT_BODY.test(String(c.sourcePath||'').replace(MOB_DIR,'/'));");open(p,'w',encoding='utf8').write(s)
ours=subprocess.run(['git','show','HEAD:'+p],capture_output=True,text=True).stdout
OLD={'namelessDread':['1317:nameless'],'moldSack':['1316:refuse'],'movingTrash':['1316:trash'],'envyHusk':['1316:envy','1343:jealousyWraith'],'serpentUmbra':['1330:serpentShadow'],'lamentShroud':['1330:lamentingWoman'],'gourmetScrap':['1317:delicacy'],'kilnStomach':['1330:giantStomach'],'bileCrescent':['1330:digestiveFluid'],'facelessClapper':['1316:mannequin'],'heelBlade':['1316:heel'],'lipstickSlug':['1330:lipstickBullet']}
import json,os
if os.path.exists('/tmp/w/old.json'):OLD.update(json.load(open('/tmp/w/old.json')))
for m in re.finditer(r"^ (\w+):\{glb:'(assets/r20[0-3]\d/[^']+)',name:'([^']+)',size:/([^/]+)/,eye:(\d+)(?:,turn:(\d+))?\},// (R\d+) (\w+)",ours,re.M):
    k,g,n,z,e,t,r,zn=m.groups()
    if not 2001<=int(r[1:])<=2030:continue
    print(subprocess.run(['python3','r96/tools/mob3d/wire.py','.',r,k,g,n,z,e,t or '0',zn]+OLD.get(k,[]),capture_output=True,text=True).stdout.strip()[-90:])
P
python3 - <<'P'
p='.github/workflows/pages.yml';s=open(p,encoding='utf8').read();L='          node r96/qa/r2003/r2003-cpu-check.cjs\n';H='          node r96/qa/r2003/r2003-handoff-cpu-check.cjs\n'
if H not in s:s=s.replace(L,L+H);open(p,'w',encoding='utf8').write(s)
p='r96/qa/r1781/r1781-cpu-check.cjs';s=open(p,encoding='utf8').read()
for a,b in (("['r1316','trash',{name:'살아 움직이는 쓰레기들'}],['r1316','trash',{name:'살아 움직이는 쓰레기들 · 짙은 형상'}],","['r1410','movingTrash',{name:'살아 움직이는 쓰레기들'}],['r1410','movingTrash',{name:'살아 움직이는 쓰레기들 · 짙은 형상'}]/* R2003: 새 모델이 옛 r1316:trash 를 대신한다 */,"),("['r1343','jealousyWraith',{name:'질투로 얼룩진 망령 · 짙은 형상'}],","['r1410','envyHusk',{name:'질투로 얼룩진 망령 · 짙은 형상'}]/* R2004: 새 모델이 옛 r1343:jealousyWraith 를 대신한다 */,")):
    if b not in s:assert a in s,a;s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
P
python3 scripts/sync-r99.py $(cd r96/runtime-text; ls assets/r20{01..30}/*.glb 2>/dev/null) index.html | tail -4
git diff --name-only --diff-filter=U | head
python3 - <<'P'
import json,subprocess
m=json.load(open('r96/runtime-manifest.json'));A={r['path'] for r in m['files']}
for rev in ('HEAD','MERGE_HEAD'):
    try:b={r['path'] for r in json.loads(subprocess.run(['git','show',rev+':r96/runtime-manifest.json'],capture_output=True,text=True).stdout)['files']}
    except Exception as e:print(rev,e);continue
    print(rev,'에만 있는 경로',len(b-A),sorted(b-A)[:4])
P
