// R4392 기억사수: 소총의 반동을 온몸으로 받는가. 전투 화면 크기(1080p, 1m 에 39픽셀)로 잰다. 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt = R4140 판): 센 넷째 발 말고는 쏘고 나서 몸이 6~10도, 머리가 8~10픽셀 움직여 0.5초마다 이어 쏘면 아직 약했고, 골반이 가장 빠른 장면은 1/60초에 9cm 넘게 튀었다.
//  ① 보통 발도 몸이 뒤로 밀린다 ② 힘은 어깨 → 골반 차례 ③ 다음 발 전에 다시 총에 몸을 싣는다 ④ 쏘는 순간의 총구 자리와 방향은 예전 그대로(was.json) ⑤ 한 장면에 튀지 않는다 ⑥ 센 넷째 발이 여전히 가장 세다 ⑦ 총구가 위로 튄다
//  쓰기: node r96/qa/r4392/r4392-gunner-recoil-cpu-check.cjs   (예전 동작은 MOTION=<폴더>, 표 적기는 --record)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{max,min,hypot,atan2,acos,PI,round}=Math,PX=39,D=180/PI,J=k=>S.JN.indexOf(k)*3,L=S.lead('gunner'),WAS=path.join(__dirname,'was.json');let n=0,bad=0;
if(process.env.MOTION)S.load=id=>{const b=fs.readFileSync(path.join(process.env.MOTION,id+'-motion.bin'));return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(v));},r=x=>+x.toFixed(1),M=S.load('gunner'),cd=S.interval('gunner'),N=M.strokes;
const P=(a,j)=>[0,1,2].map(k=>a.p[J(j)+k]),lean=a=>atan2(a.p[J('Head')+2]-a.p[J('Pelvis')+2],a.p[J('Head')+1]-a.p[J('Pelvis')+1])*D,px=(a,b,j)=>hypot(...P(a,j).map((v,i)=>v-P(b,j)[i]))*PX;
const run=(gap,hz,lap=1)=>S.play('gunner',M,Array.from({length:N*lap+1},(_,i)=>[.4+i*gap,{attack:{id:10+i,lead:L,cd:gap}}]),.4+(N*lap+1)*gap+.3,hz);
// 총: 손잡이를 쥔 손의 자리와 방향(소총은 그 손에 묶여 있다)
const gun=(gap,hz)=>{const g=S.RIG.create(M.def,M,S.HE.gunner.body||{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0],view:[.612,.5,.612]},i=g.ix.Weapon_Socket_R,out=[];let k=0;for(let f=0;f<=round((.4+N*gap+.1)*hz);f++){const t=f/hz;I.turn=0;if(k<N&&t>=.4+k*gap-1e-9)I.attack={id:50+k++,lead:L,cd:gap};g.step(1/hz,I);out.push({p:[...g.GP.slice(i*3,i*3+3)],q:[...g.GQ.slice(i*4,i*4+4)]});}return Array.from({length:N},(_,k)=>{const i0=round((.4+k*gap+L)*hz),a=out[i0],e=q=>{const [x,y,z,w]=q,v=S.HE.gunner.gun.muzzle,b=S.HE.gunner.gun.back,d=v.map((c,i)=>c-b[i]),t=[2*(y*d[2]-z*d[1]),2*(z*d[0]-x*d[2]),2*(x*d[1]-y*d[0])],r=[d[0]+w*t[0]+y*t[2]-z*t[1],d[1]+w*t[1]+z*t[0]-x*t[2],d[2]+w*t[2]+x*t[1]-y*t[0]];return atan2(r[1],hypot(r[0],r[2]))*D;};return{p:a.p,q:a.q,up:max(...out.slice(i0,i0+round(.12*hz)).map(o=>e(o.q)))-e(a.q)};});};
if(process.argv[2]==='--record'){fs.writeFileSync(WAS,JSON.stringify(Object.fromEntries([.5,.4].map(g=>[g,gun(g,240).map(a=>({p:a.p.map(v=>+v.toFixed(4)),q:a.q.map(v=>+v.toFixed(5))}))]))));console.log('적음');process.exit(0);}
for(const [what,gap] of [['보통',cd],['가장 빠르게',.4]])for(const hz of [60,144]){const A=run(gap,hz),at=(k,u)=>A[round((.4+k*gap+L+u)*hz)],W=(k,a,b)=>A.filter(x=>x.t>=.4+k*gap+L+a-1e-6&&x.t<=.4+k*gap+L+b+1e-6),tag=`${what} ${hz}장`,few=[0,1,2,4,5],all=[0,1,2,3,4,5];
 const back=all.map(k=>lean(at(k,0))-min(...W(k,0,.14).map(lean))),head=all.map(k=>max(...W(k,0,.14).map(a=>px(a,at(k,0),'Head')))),hip=all.map(k=>max(...W(k,0,.14).map(a=>px(a,at(k,0),'Pelvis'))));
 ok(few.every(k=>back[k]>=14)&&few.every(k=>head[k]>=12),`① ${tag}: 보통 발도 쏘면 몸이 14도, 머리가 12픽셀 넘게 뒤로 밀린다 [도, 픽셀]`,all.map(k=>[r(back[k]),r(head[k])]));
 ok(few.every(k=>hip[k]>=3),`① ${tag}: 골반도 3픽셀 넘게 밀린다`,hip.map(r));
 if(hz===144){const half=(k,j)=>{const w=W(k,0,.14),v=w.map(a=>px(a,at(k,0),j)),m=max(...v)*.5;return w[v.findIndex(x=>x>=m)].t-(.4+k*gap+L);},o=few.map(k=>[half(k,'Weapon_Socket_R'),half(k,'Pelvis')].map(v=>round(v*1000)));ok(o.every(([a,b])=>a<b),`② ${tag}: 총을 받친 어깨가 먼저, 골반은 나중에 밀린다(절반까지 가는 데 걸린 ms)`,o);}
 const rec=few.map(k=>{const lo=min(...W(k,0,.14).map(lean)),w=W(k,.14,gap-.02).map(lean);return max(...w)-lo;});ok(min(...rec)>=7,`③ ${tag}: 다음 발 전에 다시 7도 넘게 앞으로 몸을 싣는다`,rec.map(r));
 let w=0,when=0;for(let i=1;i<A.length;i++){const v=hypot(...P(A[i],'Pelvis').map((x,q)=>x-P(A[i-1],'Pelvis')[q]))*hz/60*100;if(v>w){w=v;when=A[i].t;}}ok(w<=6.7,`⑤ ${tag}: 골반이 예전 판의 가장 빠른 곳(1/60초에 6.6cm)보다 빨라지지 않는다`,[r(w),r(when)]);
 ok(head[3]>=max(...few.map(k=>head[k]))*1.15,`⑥ ${tag}: 센 넷째 발이 가장 크게 밀린다`,head.map(r));}
{const was=JSON.parse(fs.readFileSync(WAS));for(const g in was){const now=gun(+g,240),d=now.map((a,k)=>{const b=was[g][k];return[hypot(...a.p.map((v,i)=>v-b.p[i]))*100,2*acos(min(1,Math.abs(a.q.reduce((s,v,i)=>s+v*b.q[i],0))/hypot(...b.q)/hypot(...a.q)))*D];});ok(d.every(([c,a])=>c<=2.5&&a<=1.5),`④ ${g}초마다: 쏘는 순간 총의 자리(2.5cm)와 방향(1.5도)이 예전 그대로`,d.map(x=>x.map(r)));}}
{for(const g of [cd,.4]){const u=gun(g,240).map(a=>a.up);ok([0,1,2,4,5].every(k=>u[k]>=12)&&u[3]>=28,`⑦ ${g}초마다: 보통 발은 총구가 12도, 센 발은 28도 넘게 튄다`,u.map(r));}}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
