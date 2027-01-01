// R4158 네온 이어 찌르기 다섯 획: 온몸이 젖혔다 덮치는가. 전투 화면 크기(1080p, 1m 에 39픽셀)로 잰다. 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt): 다섯 획 내내 골반에서 머리까지 18도 안쪽으로만 기울어, 전투 화면에서는 창만 움직이고 몸은 서 있는 것처럼 보였다.
//  쓰기: node r96/qa/r4158/r4158-neon-body-cpu-check.cjs   (예전 동작은 MOTION=<폴더>)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{max,min,hypot,atan2,PI}=Math,PX=39,J=k=>S.JN.indexOf(k)*3,L=.16;let n=0,bad=0;
if(process.env.MOTION)S.load=id=>{const b=fs.readFileSync(path.join(process.env.MOTION,id+'-motion.bin'));return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(v));},r=x=>+x.toFixed(1),M=S.load('neon'),cd=S.interval('neon');
const lean=a=>atan2(a.p[J('Head')+2]-a.p[J('Pelvis')+2],a.p[J('Head')+1]-a.p[J('Pelvis')+1])*180/PI,H=a=>[0,1,2].map(k=>a.p[J('Head')+k]);
for(const [what,gap] of [['가장 빠르게',cd],['천천히',.6]])for(const hz of [60,144]){const A=S.play('neon',M,[...Array.from({length:6},(_,i)=>[.4+i*gap,{attack:{id:10+i,lead:L,cd:gap}}])],.4+6*gap+.5,hz),W=(k,a,b)=>A.filter(x=>x.t>=.4+k*gap+L+a-1e-6&&x.t<=.4+k*gap+L+b+1e-6),tag=`${what} ${hz}장`;
 const swing=[],travel=[],hold=[];for(let k=0;k<5;k++){const back=W(k,-.16,-.04),hit=W(k,-.02,.06),up=k===2;/* 셋째는 밑에서 위로 올려 베는 획: 웅크렸다가 젖힌다 */
  swing.push(up?max(...back.map(lean))-min(...W(k,0,.09).map(lean)):max(...hit.map(lean))-min(...back.map(lean)));
  let d=0;for(const a of back)for(const b of up?W(k,0,.09):hit)d=max(d,hypot(...H(a).map((v,i)=>v-H(b)[i]))*PX);travel.push(d);
  if(!up){const pk=max(...hit.map(lean));hold.push(W(k,0,.12).filter(a=>lean(a)>=pk*.6).length/hz*1000);}
 }
 ok(min(...swing)>=22,`① ${tag}: 다섯 획 모두 몸이 22도 넘게 젖혔다 덮친다(셋째는 숙였다 젖힌다)`,swing.map(r));
 ok(min(...travel)>=12&&travel.reduce((a,b)=>a+b)/5>=19,`② ${tag}: 머리가 획마다 12픽셀, 평균 19픽셀 넘게 움직인다`,travel.map(r));
 const on=[0,1,3,4].map(k=>max(...W(k,-.02,.06).map(lean)));ok(min(...on)>=24,`③ ${tag}: 닿는 순간 몸통이 24도 넘게 앞으로 실린다`,on.map(r));
 ok(min(hold[0],hold[1],hold[3])>=60,`④ ${tag}: 찌르기와 내려 베기는 실린 자세가 .06초 넘게 보인다(넷째는 도는 획)`,hold.map(r));
 {let w=0,at=0;for(let i=1;i<A.length;i++){const v=hypot(...[0,1,2].map(k=>A[i].p[J('Pelvis')+k]-A[i-1].p[J('Pelvis')+k]))*hz/60*100;if(v>w){w=v;at=A[i].t;}}ok(w<=10.95,`⑤ ${tag}: 가장 빠른 곳(다섯째 획의 도약)에서도 골반이 예전 판의 10.9cm(1/60초)보다 빨라지지 않는다`,[r(w),r(at)]);}}
// 획 사이가 서로 다른 실루엣인가
{const A=S.play('neon',M,Array.from({length:5},(_,i)=>[.4+i*cd,{attack:{id:10+i,lead:L,cd}}]),3.2,240),h=Array.from({length:5},(_,k)=>A[Math.round((.4+k*cd+L+.06)*240)].p[J('Head')+1]*PX);ok(max(...h)-min(...h)>=12,'⑥ 다섯 획의 머리 높이가 12픽셀 넘게 서로 다르다',h.map(r));}
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
