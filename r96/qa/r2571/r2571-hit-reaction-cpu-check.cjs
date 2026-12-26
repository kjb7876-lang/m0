// R2571 검사: 영웅이 맞으면 온몸으로 맞는가. 고치기 전에는 머리가 14cm(화면에서 6칸)만 흔들리고 .2초 만에 끝나 맞은 티가 안 났다.
//  ① 서 있다 맞으면 맞은 쪽 반대로 머리·골반·두 손이 크게 밀리고, 두 장면 안에 벌써 보이고, 뒤쪽 발이 한 발 물러섰다 돌아오는가 ② .6초 안에 가라앉는가 ③ 몸이 꺾이거나 튀지 않는가(초당 24·60·144장)
//  ④ 조작을 막지 않는가: 맞자마자 누른 공격이 제때 제자리에 닿고, 맞자마자 달리면 다리는 그대로 달린다 ⑤ 떼에 둘러싸여 이어 맞아도 몸이 떨지 않는가 ⑥ 큰 피해는 크게, 긁힌 피해는 작게
//  고치기 전 코드로 재려면 SRC=<예전 client-source 폴더>
const S=require('../r1610/sim.cjs'),{hypot,max,min,acos,abs,PI,round,sin,cos}=Math,KO={slayer:'슬레이어',seoha:'윤서하',neon:'네온',michaela:'미카엘라',lauren:'라우렌',hunter:'헌터',persona:'페르소나',ego:'EGO',gunner:'기억사수'},IDS=process.argv[2]?process.argv[2].split(','):Object.keys(KO);
let n=0,fail=0;const ok=(c,s,d)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+s+(d===undefined?'':' '+JSON.stringify(d)));},r1=v=>round(v*10)/10,PE=0,CH=1,HE=2,HL=5,HR=6;
const P=(r,j)=>[r.p[j*3],r.p[j*3+1],r.p[j*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>hypot(...a),ang=(u,v)=>2*acos(min(1,abs(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]+u[3]*v[3])))*180/PI,at=(R,t)=>R[max(0,min(R.length-1,round(t*R.fps)))];
const run=(id,M,ev,T,fps=60)=>{const R=S.play(id,M,ev,T,fps);R.fps=fps;return R;},hit=(t,dx,dz,k=1,i=7)=>[t,{hurt:{id:i,dx,dz,k}}],T0=.5;
// 맞은 판과 안 맞은 판의 차이
function look(id,M,dx,dz,k=1,fps=60,T=1.6){const A=run(id,M,[hit(T0,dx,dz,k)],T,fps),B=run(id,M,[],T,fps),o={head:0,pel:0,handL:0,handR:0,tilt:0,early:0,calm:0,step:0,back:9,sink:0,when:0};
 A.forEach((a,i)=>{const b=B[i],t=a.t-T0;if(t<-1e-6)return;const h=sub(P(a,HE),P(b,HE)),along=(h[0]*dx+h[2]*dz)*100,p=sub(P(a,PE),P(b,PE));if(along>o.head){o.head=along;o.when=t;}o.pel=max(o.pel,(p[0]*dx+p[2]*dz)*100);o.sink=max(o.sink,-p[1]*100);
  /* 팔은 밀리는 가슴에서 본 자리로 잰다: 무거운 칼을 쥔 손은 제자리에 남으려 하므로 세계에서 보면 덜 움직인다 */const hand=j=>len(sub(sub(P(a,j),P(a,CH)),sub(P(b,j),P(b,CH))))*100;o.handL=max(o.handL,hand(HL));o.handR=max(o.handR,hand(HR));o.tilt=max(o.tilt,ang(a.q[2],b.q[2]));if(t<.034+1e-6)o.early=max(o.early,along);if(len(h)>.04)o.calm=t;
  for(const f of [0,1]){const d=((a.foot[f][0]-b.foot[f][0])*dx+(a.foot[f][2]-b.foot[f][2])*dz)*100;o.step=max(o.step,d);if(t>1)o.back=min(9,max(o.back===9?0:o.back,abs(d)));}});
 for(const q in o)o[q]=+o[q].toFixed(2);return o;}
const DIR=[['앞에서',0,-1],['옆에서',1,0],['뒤에서',0,1]];
for(const id of IDS){const M=S.load(id),nm=KO[id],cd=S.interval(id),V=[];
 for(const [w,dx,dz] of DIR){const o=look(id,M,dx,dz);V.push(o);
  ok(o.head>=22&&o.pel>=8&&o.tilt>=24&&min(o.handL,o.handR)>=7&&o.handL+o.handR>=20,nm+' '+w+' 맞으면 온몸이 밀린다(머리 22cm, 골반 8cm, 가슴에서 본 두 손 합쳐 20cm, 가슴 24도 넘게)',[o.head,o.pel,o.handL,o.handR,o.tilt]);
  ok(o.early>=4&&o.when<=.15,nm+' '+w+' 맞은 지 두 장면 안에 머리가 4cm 넘게 움직이고 .15초 안에 가장 멀리 간다',[o.early,o.when]);
  ok(o.calm<=.62&&o.back<=1.5,nm+' '+w+' 맞고 .62초 안에 가라앉고 발도 제자리로 돌아온다',[o.calm,o.back]);}
 ok(V[0].step>=8||V[2].step>=8,nm+' 밀린 쪽 발이 한 발(8cm) 넘게 물러서서 버틴다',V.map(o=>o.step));
 {let worst=[0,''],floor=9,drag=[0,''],bad=0;for(const fps of [24,60,144])for(const [w,dx,dz] of DIR){const R=run(id,M,[hit(T0,dx,dz,1.35)],1.5,fps),t=S.turn(R,fps,S.QN,T0),g=S.drag(R,T0);if(t.v>worst[0])worst=[t.v,w+' '+fps+' '+t.j];if(g.v>drag[0])drag=[g.v,w+' '+fps];for(const r of R){floor=min(floor,r.foot[0][1],r.foot[1][1]);for(let j=0;j<r.p.length;j++)if(!Number.isFinite(r.p[j]))bad++;}}
  ok(!bad&&worst[0]<=34&&floor>-.015,nm+' 가장 세게 맞아도 한 장면에 관절이 34도 넘게 돌지 않고 발이 땅을 뚫지 않는다(초당 24·60·144장)',[r1(worst[0]),worst[1],r1(floor*100)]);
  ok(drag[0]<=4,nm+' 맞는 동안 디딘 발이 끌리지 않는다(4cm 안)',[r1(drag[0]),drag[1]]);
  const a=look(id,M,0,-1,1,24),b=look(id,M,0,-1,1,144);ok(abs(a.head-b.head)<=.22*b.head,nm+' 렉이 있어도(초당 24장) 맞은 크기가 같다',[a.head,b.head]);}
 // ④ 조작: 맞은 .05초 뒤에 누른 공격이 닿는 순간의 무기 손 자리와 가슴 방향
 {const L=S.lead(id),A=run(id,M,[hit(T0,0,-1),[T0+.05,{attack:{id:1,lead:L,cd}}]],1.6),B=run(id,M,[[T0+.05,{attack:{id:1,lead:L,cd}}]],1.6),t=T0+.05+max(L,.12)/* 총은 누른 장면에 나간다: 몸은 .12초 뒤에 잰다 */,d=max(...[0,.017].map(e=>max(len(sub(P(at(A,t+e),HR),P(at(B,t+e),HR))),len(sub(P(at(A,t+e),HL),P(at(B,t+e),HL))))))*100,g=ang(at(A,t).q[2],at(B,t).q[2]);
  ok(at(A,T0+.07).st.startsWith('attack')&&d<=9&&g<=14,nm+' 맞자마자 누른 공격이 바로 나가고, 닿는 순간 두 손이 9cm·가슴이 14도 안으로 제자리에 있다',[r1(d),r1(g)]);
  const R=run(id,M,[hit(T0,0,-1),[T0+.05,{moving:true,vel:[0,1]}]],1.4),q=S.turn(R,60,S.QN,T0),z=run(id,M,[[T0+.05,{moving:true,vel:[0,1]}]],1.4),e=max(...R.filter(r=>r.t>T0+.45).map((r,i)=>len(sub(P(r,HE),P(z[R.indexOf(r)],HE)))))*100,qz=S.turn(z,60,S.QN,T0);
  ok(at(R,T0+.09).st.startsWith('run')&&q.v<=max(qz.v+6,34)&&e<=5,nm+' 맞자마자 달려도 바로 달리고 .45초 뒤에는 자세가 남지 않는다',[r1(q.v),r1(qz.v),r1(e)]);}
 // ⑤ 떼에 둘러싸여 .3초마다 맞기: 게임이 정한 크기(sense)로
 {const PU=S.PURE,mem=PU.memory(),base={hero:id,moving:false,hp:100,guard:false,attackAnim:0,attackCD:0,skillAnim:0,specialCD:0,blinkCD:0,dashAnim:0,hurtAnim:0,ready:{w:0,e:0,r:0},swing:null,dancing:false,foe:{x:0,y:1},x:0,y:0,interval:cd,casts:null,threat:true},ks=[];let hp=100,hu=0,last=null;
  for(let i=0;i<200;i++){const now=1+i/60;hu=max(0,hu-1/60);if(i>5&&(i-6)%19===0){hp-=2;hu=.34;}const I=PU.sense(mem,{...base,now,hp,hurtAnim:hu});if(I.hurt&&I.hurt.id!==last){last=I.hurt.id;ks.push(+(I.hurt.k??1).toFixed(2));}}
  const ev=ks.map((k,i)=>hit(T0+i*19/60,0,-1,k,50+i)),A=run(id,M,ev,T0+ks.length*.32+.6),B=run(id,M,[],T0+ks.length*.32+.6),peak=(a,b)=>max(...A.map((r,i)=>r.t>=a&&r.t<b?len(sub(P(r,HE),P(B[i],HE)))*100:0)),first=peak(T0,T0+.3),rest=peak(T0+.65,9);
  ok(ks.length>=5&&rest<=first*.72,nm+' 이어 맞으면 두 번째부터는 작게 흔들려 몸이 떨지 않는다(처음의 72% 안)',[ks.slice(0,5),r1(first),r1(rest)]);
  const one=(from,to)=>{const m=PU.memory();PU.sense(m,{...base,now:1,hp:from});const I=PU.sense(m,{...base,now:1.02,hp:to,hurtAnim:.34});return I.hurt?I.hurt.k??1:0;},big=one(100,70),mid=one(100,94),chip=one(100,99.5);
  ok(big>=mid*1.15&&mid>=chip*1.15&&chip>=.5&&big<=1.4,nm+' 큰 피해는 크게, 긁힌 피해는 작게',[big,mid,chip].map(v=>+v.toFixed(2)));}}
console.log(fail?'실패 '+fail+'/'+n:'통과 '+n+'/'+n);process.exitCode=fail?1:0;
