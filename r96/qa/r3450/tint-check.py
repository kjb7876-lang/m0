"""R3450 테마 색 변형이 원래 몹과도, 같은 몹을 빌린 R2291 의 색 변형과도 눈에 띄게 다르고 명암이 뭉개지지 않는가 (PIL 만 씀). 재는 법은 R3450 tint-check 과 같다."""
import json,subprocess,sys
from pathlib import Path
from PIL import Image,ImageStat
R=Path(__file__).resolve().parents[2]
JS="""const fs=require('fs'),vm=require('vm'),w={};w.window=w;w.localStorage={getItem:()=>null};w.setTimeout=()=>0;w.console=console;vm.createContext(w);
for(const f of ['mob-dir-art-r1377-data.js','mob-2d-r1392-data.js','mob-2d-r1395-data.js','samong-art-r1394-data.js','mob-2d-r1452-data.js','mob-roster-r2291.js','theme-mobs-r3450.js'])vm.runInContext(fs.readFileSync(process.argv[1]+'/client-source/'+f,'utf8'),w);
const A=w.__STORYWORLD_MOB_ROSTER_R2291__,T=w.__STORYWORLD_THEME_MOBS_R3450__;const row=(d,old)=>({old,as:d.as,label:d.label,name:d.tint,tint:A.tints[d.tint],path:A.artOf(d.as).sheets.walk_side.path});
const L=[...T.variants.flatMap(v=>v[2]),...Object.values(T.dream).flatMap(o=>Object.values(o))],as=new Set(L.map(d=>d.as));
console.log(JSON.stringify([...Object.values(A.drop).filter(d=>as.has(d.as)).map(d=>row(d,1)),...L.map(d=>row(d,0))]));"""
rows=json.loads(subprocess.check_output(['node','-e',JS,str(R)],text=True))
W=(.3,.59,.11);lum=lambda c:sum(a*b for a,b in zip(c,W))
def bake(im,q):
    a=im.getchannel('A');k=im.convert('RGB').point(lambda v:max(0,min(255,round((v*q['b']/255-.5)*q['t']*255+127.5))))
    c=[int(q['c'][i:i+2],16) for i in (1,3,5)];out=[]
    for r in (k.get_flattened_data() if hasattr(k,"get_flattened_data") else k.getdata()):
        d=lum(r)-lum(c);x=[v+d for v in c];l=lum(x);n,m=min(x),max(x)
        if n<0:x=[l+(v-l)*l/(l-n) for v in x]
        if m>255:x=[l+(v-l)*(255-l)/(m-l) for v in x]
        out.append(tuple(round(o+(v-o)*q['k']) for o,v in zip(r,x)))
    k.putdata(out);return k,a
def stat(im,a):
    s=ImageStat.Stat(im,a.point(lambda v:255 if v>200 else 0));return s.mean,ImageStat.Stat(im.convert('L'),a.point(lambda v:255 if v>200 else 0)).stddev[0]
bad=[];n=0;seen={}
for r in rows:
    im=Image.open(R/'runtime-text'/r['path']).convert('RGBA');h=im.height;im=im.crop((0,0,h,h)).resize((160,160),Image.LANCZOS)
    s,sd0=stat(im.convert('RGB'),im.getchannel('A'));t,a=bake(im,r['tint']);m,sd=stat(t,a);dist=sum((x-y)**2 for x,y in zip(s,m))**.5
    e=[];n+=3
    if r['old']:seen.setdefault(r['as'],[]).append((r['label'],m));continue
    if dist<25:e.append('원래 몹과 색이 비슷함')
    if lum(m)<58:e.append('너무 어두움')
    if sd<.62*sd0:e.append('명암이 뭉개짐')
    # 같은 몹을 빌린 색 변형끼리도 갈라져야 한다
    for o,(m2) in seen.get(r['as'],[]):
        n+=1
        if sum((x-y)**2 for x,y in zip(m,m2))**.5<25:e.append('같은 몹의 다른 색과 비슷함: '+o)
    seen.setdefault(r['as'],[]).append((r['label'],m))
    if '-v' in sys.argv or e:print(f"{r['label']} ({r['as']} · {r['name']}) 거리 {dist:.0f} 밝기 {lum(s):.0f}→{lum(m):.0f} 폭 {sd0:.0f}→{sd:.0f}",' / '.join(e))
    bad+=e
if bad:print('FAIL',len(bad));sys.exit(1)
print('R3450 tint-check PASS',n)
