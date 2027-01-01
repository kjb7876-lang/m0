'use strict';
// R4157 환도의 묵직한 마무리(R4096 시험판이 켜졌을 때 정수리 내려치기): 더 크게 들고, 닿은 뒤 온몸으로 눌러 버티는가. 계산 회귀(Node, 그래픽 없음)
//  신호 = __STORYWORLD_HIT_SYNC_R1552__.swing().heavy {lead, rest, power}. 없으면 예전 동작 그대로.
//  쓰기: node r96/qa/r4157/r4157-hwando-finisher-body-cpu-check.cjs   (고치기 전 결과 = fail-first.txt)
process.env.HWANDO_BODY='r1583';const {film,qturn}=require('../r1585/eye.cjs'),PX=39,GAP=.48,HEAVY=Object.freeze({lead:.10,rest:.10,power:1.42});
let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));},r2=x=>+x.toFixed(2),r3=x=>+x.toFixed(3);
const rel=(f,k)=>[f.J[k][0]-f.root[0],f.J[k][1],f.J[k][2]-f.root[1]],at=(L,u)=>L.reduce((a,b)=>Math.abs(b.u-u)<Math.abs(a.u-u)?b:a),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
// 다섯째 = 정수리 내려치기, 그 뒤 역횡베기. on: 신호를 켠다, slow: 신호 없이 때만 늘린다(지금 시험판이 몸 없이 켜졌을 때)
async function go({on=false,slow=on,hz=120,stop=false,run=false}={}){const T=[0,1,2,3,4].map(i=>.1+GAP*i),t4=T[4],next=t4+GAP+(slow?.2:0),lead=.25+(slow?.1:0);if(!stop)T.push(next);const k=x=>Math.round(x*hz);
 const F=await film(next+1.2,(t,i,S)=>{const H=S.W.__STORYWORLD_HIT_SYNC_R1552__;if(!H.r4157){const b=H.swing;H.r4157=true;H.swing=()=>{const w=b();return w&&slow&&Math.abs(w.at-(S.r4157at??-9))<.004?{...w,lead:w.lead+.1,heavy:on?HEAVY:null}:w;};}
  const press=T.some(x=>k(x)===i);if(i===k(t4))S.r4157at=S.W.time+1/hz;return {foe:[1.6-S.player.x,-S.player.y],attack:press,...(run&&t>t4+lead+.03?{move:[-1,0]}:{})};},{hz,pre:.5});return {L:F.filter(f=>f.u>=0),c:t4+lead,t4,next,hz};}
const most=(C,a,b,f)=>{let m=-1e9;for(const x of C.L)if(x.u>=a-1e-6&&x.u<=b+1e-6)m=Math.max(m,f(x));return m;},back=f=>{const p=rel(f,'Pelvis'),h=rel(f,'Head_Hood');return p[0]-h[0];};
const jump=(C,a,b,k)=>{let m=0,u=0;for(let i=1;i<C.L.length;i++){const x=C.L[i],p=C.L[i-1];if(x.u<a||x.u>b)continue;const d=dist(rel(x,k),rel(p,k))*C.hz/60;if(d>m){m=d;u=x.u;}}return [r3(m),r2(u-C.c)];};
(async()=>{const A=await go({slow:true}),B=await go({on:true}),N=await go();
 // ① 들어 올릴 때: 칼자루는 지금도 팔이 닿는 끝까지 올라간다 → 몸이 뒤로 휘고, 그 자세가 눈에 남을 만큼 머문다
 const bk=(C,k='Head_Hood')=>most(C,C.t4,C.c-.03,f=>-rel(f,k)[0]),stayed=C=>C.L.filter(f=>f.u>C.t4&&f.u<C.c&&-rel(f,'Head_Hood')[0]>=.10).length/C.hz;ok((bk(B)-bk(A))*PX>=5,'① 들 때 머리가 5픽셀 넘게 더 뒤로 젖혀진다',[r2(bk(A)*PX),r2(bk(B)*PX)]);ok(stayed(B)>=.14&&stayed(B)>=stayed(A)+.06,'① 젖힌 자세가 .14초 넘게 보인다(초)',[r2(stayed(A)),r2(stayed(B))]);
 // ② 닿은 뒤 버팀: 더 깊고, .20초 동안 자세가 멈춰 있다
 const low=C=>-most(C,C.c+.05,C.c+.22,f=>-rel(f,'Head_Hood')[1]);ok((low(A)-low(B))*PX>=4,'② 닿은 뒤 머리가 4픽셀 넘게 더 낮게 눌린다',[r2(low(A)*PX),r2(low(B)*PX)]);
 const h0=at(B.L,B.c+.10),still=['Pelvis','Head_Hood','Weapon_SocketHand_R'].map(k=>r2(PX*most(B,B.c+.08,B.c+.17,f=>dist(rel(f,k),rel(h0,k)))));ok(Math.max(...still)<=3,'② 닿고 .08~.17초 동안 3픽셀 안에서 멈춰 버틴다(골반·머리·손)',still);
 // ③ 닿는 자리·때는 그대로
 const p=C=>rel(at(C.L,C.c),'tip');ok(dist(p(A),p(B))<=.12&&dist(rel(at(A.L,A.c),'tip'),rel(at(N.L,N.c),'tip'))<=.12,'③ 닿는 순간 칼끝이 12cm 안',[r3(dist(p(A),p(B))),r3(dist(p(A),p(N)))]);
 // ④ 한 장면에 튀지 않는다(60장면 기준 m), 손목 62·48도
 for(const [nm,C] of [['이어 벨 때',B],['베고 멈출 때',await go({on:true,stop:true})],['닿자마자 달릴 때',await go({on:true,stop:true,run:true})],['초당 60장면',await go({on:true,hz:60})]]){const K=['Pelvis','Spine_Chest','Head_Hood'],J=K.map(k=>jump(C,C.t4,C.next+.6,k)),W=nm==='닿자마자 달릴 때'?await go({slow:true,stop:true,run:true}):null,was=K.map(k=>W?jump(W,W.t4,W.next+.6,k)[0]*1.5:0)/* 뒤로 돌아 달리면 앞으로 나온 몸이 그만큼 큰 원을 그린다(튀는 것이 아니라 도는 것): 신호 없는 판의 1.5배 안 */,w=[most(C,C.t4,C.next+.3,f=>f.bend),most(C,C.t4,C.next+.3,f=>f.twist)];ok([.075,.10,.12].every((m,i)=>J[i][0]<=Math.max(m,was[i])),'④ '+nm+' 몸이 튀지 않는다 [m, 닿는 때부터 초]',J);ok(w[0]<=62&&w[1]<=48,'④ '+nm+' 손목이 꺾이지 않는다(도)',w.map(r2));
  ok(-most(C,C.t4,C.next+.6,f=>-Math.min(f.J.Sole_L[1],f.J.Sole_R[1]))>-.02,'④ '+nm+' 발이 땅에 묻히지 않는다');}
 // ⑤ 신호가 없으면 예전 그대로(heavy:null 과 칸이 없는 것이 같은 자세)
 const M=await go({slow:false});let d=0;M.L.forEach((f,i)=>{for(const k of ['Head_Hood','tip'])d=Math.max(d,dist(f.J[k],N.L[i].J[k]));});ok(d<1e-9,'⑤ 신호가 없으면 자세가 그대로다',d);
 const e=at(B.L,B.next+1.1),g=at(N.L,N.next+1.1);ok(dist(rel(e,'Head_Hood'),rel(g,'Head_Hood'))<=.03,'⑤ 끝나면 같은 자세로 돌아온다',r3(dist(rel(e,'Head_Hood'),rel(g,'Head_Hood'))));
 console.log((n-bad)+'/'+n);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1);});
