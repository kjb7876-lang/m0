// R4159·R4390·R4391 라우렌 첫째·둘째·넷째, 페르소나 둘째·넷째, 윤서하 둘째·넷째 획: 팔만 휘두르지 않고 몸통이 젖혔다 덮치는가. 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first-three.txt): 이 일곱 획은 몸통이 4~19도만 기울었고 머리는 전투 화면(1080p, 1m 에 39픽셀)에서 5~14픽셀만 움직였다.
//  쓰기: node r96/qa/r4158/r4159-three-heroes-body-cpu-check.cjs   (예전 동작은 MOTION=<폴더>)
const fs=require('fs'),path=require('path'),S=require('../r1610/sim.cjs'),{max,min,hypot,atan2,PI}=Math,PX=39,J=k=>S.JN.indexOf(k)*3;let n=0,bad=0;
if(process.env.MOTION)S.load=id=>{const b=fs.readFileSync(path.join(process.env.MOTION,id+'-motion.bin'));return S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+' '+JSON.stringify(v));},r=x=>+x.toFixed(1);
const lean=a=>atan2(a.p[J('Head')+2]-a.p[J('Pelvis')+2],a.p[J('Head')+1]-a.p[J('Pelvis')+1])*180/PI,H=a=>[0,1,2].map(k=>a.p[J('Head')+k]);
// [영웅, 고친 획, 손대지 않은 획, 골반이 한 장면(1/60초)에 가장 빨리 움직이던 값 cm, 획마다 넘어야 할 기울기 폭과 머리 픽셀]
const WANT={lauren:['라우렌',{0:[24,10],1:[26,14],3:[26,16]}],persona:['페르소나',{1:[22,7],3:[28,18]}],seoha:['윤서하',{1:[12,10],3:[26,18]}]};
const WAS=JSON.parse(fs.readFileSync(path.join(__dirname,'was-three.json')));const now={};
for(const [id,[ko,strokes]] of Object.entries(WANT)){const M=S.load(id),cd=S.interval(id),L=M.hit,N=M.strokes;now[id]={};
 for(const [what,gap] of [['가장 빠르게',cd],['천천히',max(.6,cd+.1)]])for(const hz of [60,144]){const A=S.play(id,M,Array.from({length:N+1},(_,i)=>[.4+i*gap,{attack:{id:10+i,lead:L,cd:gap}}]),.4+(N+1)*gap+.5,hz),W=(k,a,b)=>A.filter(x=>x.t>=.4+k*gap+L+a-1e-6&&x.t<=.4+k*gap+L+b+1e-6),tag=`${ko} ${what} ${hz}장`,sw={},px={};
  for(const k in strokes){const a=W(+k,-L,-.04),b=W(+k,-.02,.12),u=a.map(lean),v=b.map(lean);sw[+k+1]=r(max(max(...v)-min(...u),max(...u)-min(...v)));let d=0;for(const x of a)for(const y of b)d=max(d,hypot(...H(x).map((q,i)=>q-H(y)[i]))*PX);px[+k+1]=r(d);}
  ok(Object.entries(strokes).every(([k,[g]])=>sw[+k+1]>=g),`① ${tag}: 고친 획마다 몸통이 정한 폭 넘게 젖혔다 덮친다 ${JSON.stringify(Object.values(strokes).map(x=>x[0]))}`,sw);
  ok(Object.entries(strokes).every(([k,[,g]])=>px[+k+1]>=g),`② ${tag}: 머리가 화면에서 정한 픽셀 넘게 움직인다 ${JSON.stringify(Object.values(strokes).map(x=>x[1]))}`,px);
  let w=0,at=0;for(let i=1;i<A.length;i++){const v=hypot(...[0,1,2].map(k=>A[i].p[J('Pelvis')+k]-A[i-1].p[J('Pelvis')+k]))*hz/60*100;if(v>w){w=v;at=A[i].t;}}const key=what+hz;now[id][key]=r(w);const lim=max(11,WAS[id]?.[key]??0);ok(w<=lim+.05,`③ ${tag}: 골반이 튀지 않는다(1/60초에 11cm, 예전이 더 빨랐으면 예전 값 안)`,[r(w),r(at),lim]);}
 // 닿는 순간 무기(손)의 자리는 예전과 같은가: 피해 판정과 획 그림이 이 자리에 맞춰져 있다
 const A=S.play(id,M,Array.from({length:N+1},(_,i)=>[.4+i*cd,{attack:{id:10+i,lead:L,cd}}]),.4+(N+1)*cd+.3,240),hands={};for(const k in strokes){const a=A[Math.round((.4+k*cd+L)*240)-1];hands[k]=['Weapon_Socket_L','Weapon_Socket_R'].map(h=>[0,1,2].map(q=>+a.p[J(h)+q].toFixed(4)));}now[id].hands=hands;
 if(WAS[id]?.hands)for(const k in strokes){const d=hands[k].map((h,i)=>hypot(...h.map((v,q)=>v-WAS[id].hands[k][i][q]))*100);/* 맨손인 윤서하는 때리는 손, 두 손 무기는 두 손 모두 */ok(min(...d)<=4.5&&max(...d)<=8.5,`④ ${ko} ${+k+1}째 획: 닿는 순간 두 손이 예전 자리에서 8.5cm 안, 가까운 손은 4.5cm 안`,d.map(r));}}
if(process.env.WRITE)fs.writeFileSync(path.join(__dirname,'was-three.json'),JSON.stringify(now)+'\n');
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
