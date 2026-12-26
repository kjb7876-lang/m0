'use strict';
// R2947·R2948 제미나이 원화판의 2D 시트가 표에 적힌 키·발 줄과 맞는지, 칸 밖으로 잘리지 않는지 그림을 풀어 잰다. 사용자 2026-12-26 "추천한 열셋만"
//  · 표의 vis(선 키)가 실제 그림과 다르면 게임에서 보스가 작거나 크게 나온다. 발 줄이 다르면 뜨거나 가라앉는다.
const fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process'),R=path.resolve(__dirname,'../..'),A=path.join(R,'runtime-text');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c){fail++;console.log('FAIL',m,x===undefined?'':JSON.stringify(x));}};
// 표 읽기
const W={__STORYWORLD_MOB_DIR_ART_R1377_DATA__:{enemies:{}}};W.window=W;vm.runInNewContext(fs.readFileSync(path.join(R,'client-source/era-cast-r2935.js'),'utf8'),W);
const T=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
const BOSS={'b03-boss@ep1b03':'호텔 부매니저 · 레비아탄','mb-ep1b04@ep1b04':'폐기주방 감독','b06b-boss@ep1b06b':'소년이 된 총지배인 · 맘몬','mb-ep1a08@ep1a08':'백의 안정화 감독','mb-murder01@murder01':'파란불 역주행 목격자','blue-executor@murder03':'파란불'};
const SPIRIT={sn08:['r1462/sn08','백태강'],sn09:['r1462/sn09','한시우'],sn13:['r1462/sn13','도겸'],sn14:['r1462/sn14','의목사'],sn19:['r1462/sn19','백재인'],ts05:['r1463/ts05','아린'],ts09:['r1463/ts09','태경']};
const NF={idle_side4:4,walk_side6:6,atk_side6:6,hit_side3:3,death_side6:6,walk_up4:4,atk_up6:6,walk_down4:4,atk_down6:6,skill_cast_side8:8,body:1};
const jobs=[];for(const [k,nm] of Object.entries(BOSS)){const r=T[k];ok(r&&r.name===nm,'표에 있음',k);if(r)for(const [f,s] of Object.entries(r.sheets))jobs.push([s.path,s.n]);}
for(const [d,[old]] of Object.entries(SPIRIT)){for(const [f,c] of Object.entries(NF))jobs.push([`assets/r2935/${d}/${f}.webp`,c]);jobs.push([`assets/${old}/idle_side4.webp`,4]);}
const PY=`
import sys,json
from PIL import Image
o=[]
for p,n in json.loads(sys.argv[1]):
    im=Image.open(p).convert('RGBA').getchannel('A').point(lambda v:255 if v>40 else 0);w=im.width//n;c=[im.crop((i*w,0,i*w+w,im.height)) for i in range(n)]
    o.append(dict(w=im.width,h=im.height,b=[q.getbbox() for q in c]))
print(json.dumps(o))`;
const got=JSON.parse(execFileSync('python3',['-I','-c',PY,JSON.stringify(jobs.map(([p,c])=>[path.join(A,p),c]))],{maxBuffer:1<<26}).toString()),M=new Map(jobs.map(([p],i)=>[p,got[i]]));
for(const [p,g] of M){if(!p.includes('/r2935/'))continue;const c=jobs.find(j=>j[0]===p)[1];ok(g.w===512*c&&g.h===512,p+': 512 칸',[g.w,g.h]);
 g.b.forEach((b,i)=>ok(b&&b[0]>=1&&b[1]>=1&&b[2]<=511&&b[3]<=512,p+` ${i}번 칸: 몸이 칸 안에 다 들어옴`,b));}
for(const [k,nm] of Object.entries(BOSS)){const r=T[k];if(!r)continue;const b=M.get(r.sheets.idle_side.path).b,h=b.map(x=>x[3]-x[1]).sort((a,c)=>a-c)[b.length>>1];
 ok(Math.abs(r.vis/h-1)<=.02,nm+': 표의 선 키가 그림과 같음(2% 안)',{표:r.vis,그림:h});
 for(const f of['idle_side','walk_side','walk_up','walk_down'])for(const [i,x] of M.get(r.sheets[f].path).b.entries()){const d=x[3]-r.sheets[f].feet[i];/* 앞뒤로 걸을 때는 화면 쪽 발은 땅 줄보다 조금 아래, 먼 발은 조금 위에 찍힌다 */ok(/^walk_(up|down)$/.test(f)?d>=-10&&d<=24:Math.abs(d)<=9,nm+` ${f} ${i}: 발 줄이 그림과 같음`,{표:r.sheets[f].feet[i],그림:x[3]});}
 for(const f of['hit_side','death_side','atk_side','atk_up','atk_down'])ok(r.sheets[f].feet.every(v=>v===r.sheets.idle_side.feet[0])&&(r.sheets[f].cx??256)===256,nm+` ${f}: 땅 줄과 몸 가운데가 선 자세와 같음(동작이 바뀔 때 튀지 않게)`,[r.sheets[f].feet,r.sheets[f].cx]);}
for(const [d,[old,nm]] of Object.entries(SPIRIT)){const q=p=>{const b=M.get(p).b;return b.map(x=>x[3]-x[1]).sort((a,c)=>a-c)[2];},a=q(`assets/r2935/${d}/idle_side4.webp`),b=q(`assets/${old}/idle_side4.webp`);ok(Math.abs(a/b-1)<=.12,nm+': 키가 옛 시트와 12% 안(R1472 칸 크기 보정표를 그대로 쓰므로)',{새:a,옛:b});
 const y=M.get(`assets/r2935/${d}/body.webp`).b[0],z=M.get(`assets/r2935/${d}/idle_side4.webp`).b[0];ok(y&&z&&Math.abs(y[1]-z[1])<=2&&Math.abs(y[3]-z[3])<=2,nm+': 초상(body)이 선 자세 첫 칸과 같음',[y,z]);}
console.log(fail?`FAIL ${fail}/${n}`:`r2947 2D 시트의 키와 발 줄: ALL PASS ${n}`);process.exit(fail?1:0);
