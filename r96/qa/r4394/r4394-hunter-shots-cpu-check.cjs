// R4394 헌터 이어 쏘기: 네 발 모두 뒤로 물러 당겼다가 앞으로 실려 놓는다 — 계산 회귀(Node, 그래픽 없음)
//  고치기 전(fail-first.txt): 버튼을 누르고 있으면(.2초마다 한 발) 첫 발은 몸통이 5도, 넷째 발은 10도만 움직여 서서 팔만 바꿨다.
//  ① 빠르게(.2·.25초마다) 눌러도, 천천히(.33·.39초마다) 눌러도 네 발 모두 몸통이 눈에 띄게 넘어온다 ② 네 발을 합친 폭이 커졌다 ③ 디딘 발이 안 끌리고 골반이 안 튄다 ④ 쏘는 동안 활 든 팔이 한 장면에 휙 돌지 않는다 ⑤ 손을 떼면 쉬는 자세로 돌아온다 ⑥ 이어 쏘기의 길이와 박자는 그대로
//  쓰기: node r96/qa/r4394/r4394-hunter-shots-cpu-check.cjs   (예전 동작은 MOTION=<폴더>)
const fs=require('fs'),S=require('../r1610/sim.cjs'),{max,min,hypot,atan2,abs,PI}=Math,D=180/PI,PX=39,FILE=(process.env.MOTION||S.ROOT+'/r96/runtime-text/assets/r1600')+'/hunter-motion.bin';let n=0,bad=0;
const ok=(c,m,v)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,v===undefined?'':JSON.stringify(v));},r=x=>+x.toFixed(1),b=fs.readFileSync(FILE),M=S.RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),J=k=>S.JN.indexOf(k)*3,P=(a,k)=>[0,1,2].map(i=>a.p[J(k)+i]),away=(a,c,k)=>hypot(...P(a,k).map((v,i)=>v-P(c,k)[i]));
const lean=a=>atan2(a.p[J('Head')+2]-a.p[J('Pelvis')+2],a.p[J('Head')+1]-a.p[J('Pelvis')+1])*D,L=S.lead('hunter');
// 가장 적게 넘어와야 하는 각(도)과 네 발을 합친 각. 빠를수록 자세를 잡을 틈이 짧다
const NEED={.2:[12,85],.25:[18,92],.33:[15,85],.39:[15,85]};
for(const cd of [.2,.25,.33,.39])for(const hz of [30,60,144]){const ev=[[0,{calm:false}]];for(let i=0;i<9;i++)ev.push([.5+i*cd,{attack:{id:i+1,lead:L,cd}}]);const T=.5+9*cd,A=S.play('hunter',M,ev,T+1.6,hz),tag=`${cd}초마다 ${hz}장`;
 const W=[4,5,6,7].map(i=>{const w=A.filter(a=>a.t>=.5+i*cd-1e-6&&a.t<.5+(i+1)*cd),l=w.map(lean);let h=0;for(const x of w)for(const y of w)h=max(h,away(x,y,'Head')*PX);return[max(...l)-min(...l),h];}),sum=W.reduce((s,x)=>s+x[0],0);
 ok(W.every(x=>x[0]>=NEED[cd][0]-(hz===30?4:0)&&x[1]>=(hz===30?6:7.5)),`① ${tag}: 네 발 모두 몸통이 ${NEED[cd][0]}도 넘게 넘어오고 머리가 8픽셀쯤 넘게 움직인다 [발마다 도, 픽셀]`,W.map(x=>x.map(r)));ok(sum>=NEED[cd][1]-(hz===30?6:0),`② ${tag}: 네 발의 몸통 폭을 더하면 ${NEED[cd][1]}도 넘는다`,r(sum));
 let v=0,at=0;for(let i=1;i<A.length;i++){const s=away(A[i],A[i-1],'Pelvis')*hz/60*100;if(s>v){v=s;at=A[i].t;}}ok(v<=(hz===144?12.5:10),`③ ${tag}: 골반이 1/60초에 ${hz===144?12.5:10}cm 넘게 안 튄다(예전에 가장 컸던 값 12.3) [cm, 때]`,[r(v),+at.toFixed(2)]);const g=S.drag(A,.5,T);ok(g.v<=2,`③ ${tag}: 디딘 발이 2cm 넘게 안 끌린다 [cm]`,r(g.v));
 if(hz>=60){const t=S.turn(A,hz,['Arm_R','Pelvis','Spine_Chest','Head'].filter(k=>S.QN.includes(k)),.5,T);ok(t.v<=75,`④ ${tag}: 위팔·골반·가슴·머리가 한 장면(1/60초)에 75도 넘게 안 돈다(셋째와 넷째 발 사이의 한 바퀴 포함)`,[r(t.v),t.j,+t.at.toFixed(2)]);}
 if(cd===.2||cd===.39){const B=S.play('hunter',M,[[0,{calm:false}]],T+1.6,hz),a=A[A.length-1],c=B[B.length-1],d=max(...['Pelvis','Head','Weapon_Socket_R'].map(k=>away(a,c,k)*100));ok(d<=3,`⑤ ${tag}: 손을 떼고 1초쯤 뒤 쉬는 자세와 3cm 안`,r(d));}}
ok(M.clips.chain.n===94&&M.strokes===4&&abs(L-.12)<1e-6,'⑥ 이어 쏘기의 장면 수(94), 네 발, 놓는 때(.12초)는 그대로',[M.clips.chain.n,M.strokes,L]);
console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
