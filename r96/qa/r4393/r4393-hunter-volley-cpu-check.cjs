// R4393 헌터 Q(이어 쏘는 화살 다섯 발): 한 자세로 서서 쏘지 않고, 낮게 뒤로 젖힌 자세에서 한 발마다 몸이 앞으로 실리며 일어선다 — 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt): 다섯 발을 쏘는 동안 몸통이 5도, 머리가 9픽셀만 움직여(1080p, 1m 에 39픽셀) 서 있는 채로 화살만 나갔다.
//  ① 첫 발에서 다섯째 발까지 몸통이 뒤에서 앞으로 크게 넘어온다 ② 한 발마다 빠짐없이 앞으로 간다 ③ 한 발마다 활이 몸을 되민다 ④ 발은 디딘 자리에 있고 골반이 튀지 않는다 ⑤ 두 팔이 접히지 않는다(한 장면에 도는 각) ⑥ 끝나면 쉬는 자세로 돌아온다 ⑦ 달리다 멈춰 쏴도, 이어 쏘다 써도 같다 ⑧ 피해와 화살이 나가는 때(동작 길이)는 그대로
//  쓰기: node r96/qa/r4393/r4393-hunter-volley-cpu-check.cjs   (예전 동작은 MOTION=<폴더>)
const fs=require('fs'),S=require('../r1610/sim.cjs'),{max,min,hypot,atan2,abs,PI}=Math,D=180/PI,PX=39,FILE=(process.env.MOTION||S.ROOT+'/r96/runtime-text/assets/r1600')+'/hunter-motion.bin';let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,v===undefined?'':JSON.stringify(v));},r=x=>+x.toFixed(1),b=fs.readFileSync(FILE),M=S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),J=k=>S.JN.indexOf(k)*3,P=(a,k)=>[0,1,2].map(i=>a.p[J(k)+i]);
const lean=a=>atan2(a.p[J('Head')+2]-a.p[J('Pelvis')+2],a.p[J('Head')+1]-a.p[J('Pelvis')+1])*D,R0=.10,STEP=.092,q=t=>[t,{skill:{id:1,name:'Q'}}];
const near=(A,t)=>A.reduce((x,a)=>abs(a.t-t)<abs(x.t-t)?a:x);
for(const hz of [30,60,144])for(const [name,ev,T0] of [['서서',[[0,{calm:false}],q(.6)],.6],['달리다 멈춰',[[.2,{moving:true,vel:[0,1]}],[1.2,{moving:false}],q(1.2)],1.2],['이어 쏘다',[[.4,{attack:{id:1,lead:.12,cd:.39}}],[.79,{attack:{id:2,lead:.12,cd:.39}}],q(1.18)],1.18]]){
 const A=S.play('hunter',M,ev,T0+1.6,hz),L=[0,1,2,3,4].map(k=>lean(near(A,T0+R0+k*STEP))),w=A.filter(a=>a.t>=T0+.06&&a.t<=T0+R0+4*STEP+.10),tag=`${name} ${hz}장`;let far=0;for(const x of w)for(const y of w)far=max(far,hypot(...P(x,'Head').map((v,i)=>v-P(y,'Head')[i]))*PX);
 ok(L[4]-min(...L)>=20&&far>=15,`① ${tag}: 첫 발에서 다섯째 발까지 몸통이 20도 넘게 앞으로 넘어오고 머리가 15픽셀 넘게 움직인다 [도, 픽셀]`,[r(L[4]-min(...L)),r(far)]);
 {const U=name==='달리다 멈춰'?L.slice(1):L;ok(U.slice(1).every((v,i)=>v-U[i]>=2),`② ${tag}: 한 발마다 2도 넘게 앞으로 실린다${U===L?'':'(달려온 몸이 넘어가는 첫 발은 빼고 둘째 발부터)'}`,L.map(r));}
 if(hz>=60){const k=[0,1,2,3].map(i=>{const u=A.filter(a=>a.t>=T0+R0+i*STEP-.02&&a.t<=T0+R0+(i+1)*STEP).map(lean);let hi=u[0],d=0;for(const v of u){hi=max(hi,v);d=max(d,hi-v);}return d;});ok(k.slice(name==='서서'?0:1).every(v=>v>=4),`③ ${tag}: ${name==='서서'?'네 발 모두':'앞 동작에서 넘어오는 첫 발을 빼고'} 놓는 순간부터 활이 몸을 4도 넘게 되민다`,k.map(r));}
 {const g=S.drag(A,T0+.16,T0+R0+4*STEP+.12);ok(g.v<=1.5,`④ ${tag}: 쏘는 동안 디딘 발이 1.5cm 넘게 안 끌린다 [cm]`,r(g.v));}
 let v=0,at=0;for(let i=1;i<A.length;i++){if(A[i].t<T0-1e-6||A[i].mv)continue;const s=hypot(A[i].p[J('Pelvis')]-A[i-1].p[J('Pelvis')],A[i].p[J('Pelvis')+1]-A[i-1].p[J('Pelvis')+1],A[i].p[J('Pelvis')+2]-A[i-1].p[J('Pelvis')+2])*hz/60*100;if(s>v){v=s;at=A[i].t-T0;}}ok(v<=8,`④ ${tag}: 골반이 1/60초에 8cm 넘게 안 튄다 [cm, 때]`,[r(v),+at.toFixed(2)]);
 if(hz>=60){const t=S.turn(A,hz,['Arm_R','Forearm_R','Pelvis','Spine_Chest','Head'].filter(k=>S.QN.includes(k)),T0+.10,T0+R0+4*STEP);ok(t.v<=40,`⑤ ${tag}: 쏘는 동안 활 든 팔과 몸통이 한 장면(1/60초)에 40도 넘게 안 돈다`,[r(t.v),t.j,+(t.at-T0).toFixed(2)]);}}
{const A=S.play('hunter',M,[[0,{calm:false}],q(.6)],2.6,60),B=S.play('hunter',M,[[0,{calm:false}]],2.6,60),a=A[A.length-1],c=B[B.length-1],d=max(...['Pelvis','Head','Weapon_Socket_R'].map(k=>hypot(...P(a,k).map((v,i)=>v-P(c,k)[i]))*100));ok(d<=3,'⑥ 끝나고 1초 뒤 쉬는 자세와 3cm 안',r(d));}
ok(abs(M.clips.Q.T-.86)<1e-6&&M.clips.Q.n===52,'⑧ 동작 길이는 .86초, 52장면 그대로',[M.clips.Q.T,M.clips.Q.n]);
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
