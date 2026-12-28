'use strict';
// R3104 라우렌 궁극기(R)의 군더더기 휘두름 — 사용자 "뭔가 갑자기 허우적거려서 모션이 엉성한데"(2026-12-28). 화면은 그리지 않고 실제 뼈대 코드로 잰다
//  예전: 0.6초 안에 두 손과 머리가 다섯 번씩 되꺾였다(들고, 내리고, 왼쪽, 오른쪽 뒤, 위, 아래). 새것: 내려 베고, 올려 베고, 내리찍는 세 획
//  ① 되꺾임 수 ② 머리·골반이 휘청이지 않음 ③ 세 번 닿는 순간 창끝은 예전만큼 앞에, 골반은 예전 자리 ④ 획은 약해지지 않음 ⑤ 느린 화면·달리다가·평타 뒤에도 같음 ⑥ 손대지 않은 동작과 길이는 그대로
//  고치기 전 값: WAS=1 node … 이 was.json 을 적는다(고치기 전 동작 파일로 한 번)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{hypot,max,min,round}=Math;let n=0,bad=0;const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m,v===undefined?'':JSON.stringify(v));};
const FILE=process.env.MOTION||path.join(__dirname,'../../runtime-text/assets/r1600/lauren-motion.bin'),raw=fs.readFileSync(FILE),k0=raw.readUInt32LE(4),H=JSON.parse(raw.subarray(8,8+k0)),m=S.RIG.readMotion(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),HIT=[.28,.46,.64],WF=path.join(__dirname,'was.json');
const hash=k=>{const h=H.clips[k],s=H.stride*2;let v=2166136261;for(let i=8+k0+h.at*s;i<8+k0+(h.at+h.n+1)*s;i++)v=Math.imul(v^raw[i],16777619)>>>0;return v;};
const play=(F,pre)=>{const r=S.RIG.create(m.def,m,S.HE.lauren.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[0,.57,.82],calm:false},G=b=>[0,1,2].map(a=>r.GP[r.ix[b]*3+a]);for(let i=0;i<F;i++){if(pre)pre(I,i/F);r.step(1/F,I);}I.moving=false;I.vel=[0,0];I.skill={id:1,name:'R'};const x0=[I.x,I.y,I.z],rows=[];
 for(let i=1;i<=round((H.clips.R.T+.3)*F);i++){r.step(1/F,I);const R=G('Weapon_Socket_R'),L=G('Weapon_Socket_L'),d=L.map((x,a)=>x-R[a]),h=hypot(...d)||1;rows.push({t:i/F,R,L,머리:G('Head'),골반:G('Pelvis'),tip:R.map((x,a)=>x+d[a]/h*1.2)});}return rows;};
const vel=(rows,k)=>{const o=[];for(let i=1;i<rows.length;i++)o.push(rows[i][k].map((x,a)=>(x-rows[i-1][k][a])/(rows[i].t-rows[i-1].t)));return o;};
// 되꺾임: 0.1초 사이에 가는 쪽이 크게(코사인 -.2 아래) 바뀌고 앞뒤가 모두 초속 2.5m 를 넘는 때
const turns=(rows,k)=>{const v=vel(rows,k),q=max(1,round(.05/(rows[1].t-rows[0].t))),out=[];let last=-9;for(let i=q;i<v.length-q;i++){const a=v[i-q],c=v[i+q],A=hypot(...a),C=hypot(...c);if(A>2.5&&C>2.5&&(a[0]*c[0]+a[1]*c[1]+a[2]*c[2])/(A*C)<-.2&&rows[i].t-last>.1){out.push(+rows[i].t.toFixed(2));last=rows[i].t;}}return out;};
const top=(rows,k)=>+max(...vel(rows,k).map(v=>hypot(...v))).toFixed(1),at=(rows,t)=>rows.reduce((a,x)=>Math.abs(x.t-t)<Math.abs(a.t-t)?x:a),len=(rows,k,a,b)=>{let s=0;for(let i=1;i<rows.length;i++)if(rows[i].t>a&&rows[i].t<=b)s+=hypot(...rows[i][k].map((x,j)=>x-rows[i-1][k][j]));return +s.toFixed(2);};
const A=play(120),now={T:H.clips.R.T,hit:HIT.map(t=>{const r=at(A,t);return[r.tip,r.골반].map(p=>p.map(v=>+v.toFixed(3)));}),n:Object.fromEntries(Object.entries(H.clips).map(([k,h])=>[k,h.n])),hash:Object.fromEntries(Object.keys(H.clips).filter(k=>k!=='R').map(k=>[k,hash(k)])),bytes:raw.length};
if(process.env.WAS){fs.writeFileSync(WF,JSON.stringify(now));process.exit(0);}
const was=JSON.parse(fs.readFileSync(WF,'utf8')),tR=turns(A,'R'),tL=turns(A,'L'),tH=turns(A,'머리'),tP=turns(A,'골반');
ok(tR.length<=3,'① 뒷손이 되꺾이는 것은 세 번까지(획과 획 사이)',tR);ok(tL.length<=4,'① 앞손이 되꺾이는 것은 네 번까지',tL);
ok(tH.length<=2,'② 머리가 되꺾이는 것은 두 번까지',tH);ok(top(A,'머리')<=8,'② 머리가 초속 8m 를 넘어 휙 움직이지 않는다',top(A,'머리'));ok(tP.length===0&&top(A,'골반')<=4.2,'② 골반이 되꺾이지 않고 초속 4.2m 안',[tP,top(A,'골반')]);
// 창끝은 초속 30~50m 로 지나가고 둘째 획은 옆 베기에서 올려 베기로 바뀌었으므로, 닿는 순간에 창끝이 적이 선 앞쪽 몸 높이에 있고 예전보다 덜 나가지 않는지를 본다
HIT.forEach((t,i)=>{const [o,p]=was.hit[i],c=at(A,t).tip,q=+(hypot(...at(A,t).골반.map((x,a)=>x-p[a]))*100).toFixed(1);ok(c[2]>=o[2]-.08&&c[2]>=.8&&Math.abs(c[0])<=Math.abs(o[0])+.08&&c[1]>=.15&&c[1]<=1.3&&q<=4,`③ ${i+1}번째로 닿는 순간(${t}초) 창끝이 예전만큼 앞에, 몸 높이에 있고 골반은 4cm 안(창끝 옆·높이·앞 m, 예전, 골반 cm)`,[c.map(x=>+x.toFixed(2)),o,q]);});
{const W=[[.18,.36],[.40,.56],[.56,.70]],L=W.map(w=>len(A,'tip',...w)),V=W.map(([a,b])=>+max(...vel(A,'tip').filter((_,i)=>A[i+1].t>a&&A[i+1].t<=b).map(v=>hypot(...v))).toFixed(1));ok(min(...L)>=1.9&&L[0]>=2.6,'④ 획마다 창끝이 지나는 길이 1.9m 넘게(첫 획 2.6m)',L);ok(min(...V)>=20,'④ 획마다 창끝이 초속 20m 를 넘는다',V);
 const mid=len(A,'tip',.37,.41);ok(mid<=.35,'④ 첫 획 끝에서 창이 잠깐 머문다(.37~.41초에 35cm 안)',mid);}
for(const F of [30,60,144]){const r=play(F),a=[turns(r,'R').length,turns(r,'머리').length];ok(a[0]<=3&&a[1]<=2,`⑤ 초당 ${F}장에서도 되꺾임 뒷손 셋·머리 둘까지`,a);}
{const run=play(60,(I)=>{I.moving=true;I.vel=[0,6.7];I.z+=6.7/60;}),hit=play(60,(I,t)=>{if(t>=.75)I.attack={id:1,lead:.16,cd:.42};});for(const [w,r] of [['달리다가',run],['평타 바로 뒤',hit]]){const a=[turns(r.filter(x=>x.t>.12),'R').length,turns(r.filter(x=>x.t>.12),'머리').length,r.every(x=>[...x.R,...x.머리].every(Number.isFinite))];ok(a[0]<=3&&a[1]<=2&&a[2],`⑤ ${w} 써도 같다`,a);}}
{const moved=Object.keys(was.hash).filter(k=>hash(k)!==was.hash[k]);ok(!moved.length&&Object.keys(was.hash).length>=10,'⑥ 다른 동작은 한 값도 안 바뀜',moved);ok(now.T===was.T&&JSON.stringify(now.n)===JSON.stringify(was.n)&&now.bytes===was.bytes,'⑥ 동작의 가짓수·길이·파일 크기는 그대로',[now.T,now.bytes]);}
console.log(JSON.stringify({n,fail:bad}));process.exit(bad?1:0);
