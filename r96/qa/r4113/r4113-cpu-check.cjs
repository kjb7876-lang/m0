/* R4113 시체들이 되살아난 밤(첫 동료의 싸움터) 한가운데 바닥의 문장에서, 곧은 창과 날개가 달빛 색이라 화면에서 밝은 세로 막대처럼 보였다(심사 12-31).
 * 문장은 남기되 돌에 새긴 자국처럼 돌보다 어둡게. 고리는 그대로 밝다. 그림을 실제로 풀어 밝기를 잰다. 그려진 게임 화면은 아니다. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),R=path.resolve(__dirname,'../..');let ok=0,bad=0;const T=(c,m)=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+m);};
for(const d of['client-source','runtime-text']){const s=fs.readFileSync(path.join(R,d,'story-set-r1740-p1.js'),'utf8'),m=[...s.matchAll(/\["assets\/r1740\/decal\/(p1-crest[^"]*)\.webp",11\.4,8\.0/g)].map(q=>q[1]);T(m.length===2&&m.every(q=>q==='p1-crest-dim'),d+': 싸움터 문장은 어둡게 새긴 판 '+m);}
const f=path.join(R,'runtime-text/assets/r1740/decal/p1-crest-dim.webp');T(fs.existsSync(f),'새 그림이 있음');
if(fs.existsSync(f)){const py=`
import sys,json
from PIL import Image
q=lambda p:Image.open(p).convert('RGBA').resize((1024,1024))
a,b=q(sys.argv[1]),q(sys.argv[2])
def lum(i,u,v):
  r,g,bb,_=i.getpixel((int(512+u*512),int(512+v*512)));return .2126*r+.7152*g+.0722*bb
# 그림 속 곧은 창: 왼쪽 위에서 오른쪽 아래로(화면에서는 세로)
sp=[(k*.7071*.70,k*.7071*.70) for k in [x/40-.72 for x in range(0,58)]]
nb=[(u+.10,v-.10) for u,v in sp]
m=lambda i,P:sum(lum(i,u,v) for u,v in P)/len(P)
import math
ring=[(.70*math.cos(t),.70*math.sin(t)) for t in [x*.02-.6 for x in range(0,60)]]
print(json.dumps(dict(old=[m(a,sp),m(a,nb)],new=[m(b,sp),m(b,nb)],ring=[m(a,ring),m(b,ring)],size=b.size)))
`;const r=JSON.parse(execFileSync('python3',['-I','-c',py,path.join(R,'runtime-text/assets/r1740/decal/p1-crest.webp'),f],{encoding:'utf8'}));console.log(JSON.stringify(r));
 T(r.old[0]-r.old[1]>25,'옛 그림의 창은 둘레 돌보다 훨씬 밝았음(재는 자리가 맞음)');T(r.new[0]<=r.new[1]+3,'새 그림의 창은 둘레 돌보다 밝지 않음');T(Math.abs(r.ring[0]-r.ring[1])<12,'둘레 고리는 그대로');T(fs.statSync(f).size<250e3,'그림 크기 '+fs.statSync(f).size);}
console.log(`${ok}/${ok+bad}`);process.exit(bad?1:0);
