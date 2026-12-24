// 환도 기술 동작을 재는 자(qa/r1585 검사와 손질 도구가 같이 쓴다): 그려지는 순간의 뼈·칼·칼집·발바닥. 단위 모델 m, 초, 도
const {stage,FILES,SRC,SCALE,BODY}=require('../r1580/stage.cjs'),fs=require('fs');
const ACTS='hwando-acts-r1585.js',MOTION='hwando-motion-r1581.js',HAS=fs.existsSync(SRC(ACTS)),BASE=[...FILES,MOTION],ALL=HAS?[...FILES,ACTS,MOTION]:BASE,D=180/Math.PI;
const r3=x=>+x.toFixed(3),r1=x=>+x.toFixed(1),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=a=>{const l=len(a)||1;return a.map(v=>v/l);},ang=(a,b)=>Math.acos(Math.min(1,Math.max(-1,dot(unit(a),unit(b)))))*D,wrap=a=>((a+540)%360+360)%360-180;
const max=a=>a.reduce((x,y)=>Math.max(x,y),-Infinity),min=a=>a.reduce((x,y)=>Math.min(x,y),Infinity),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// 새 몸에서 잰 자리(골반 기준, 쉬는 자세): 칼집 입구 가운데와 축(입구 쪽), 다 꽂았을 때 입구에서 칼자루 가운데까지, 칼날 끝(코등이 → 칼끝, 칼자루 가운데 기준)
const MOUTH=[.2114,.1295,.1123],AXIS=unit([-.066,.482,.873]),SEAT=.074,TIP=.994,GUARD=.075;
// 게임이 때리는 때(시전 뒤 초, 12-24 실제 게임에서 잼)와 보이는 칼이 앞을 지나야 하는 틈
const HITS={q:[0,.133,.267,.5,.62],w:[.14],e:[.14],r:[.28,.42,.56,.70,.84,.98,1.12]},LOCK={q:.70,w:.52,e:.50,r:1.55},EARLY=.05,LATE=.12,E7=[0,1,2,3,4,5,6].map(i=>.46+.07*i);
const FACE=[[1.6,0],[1.1,1.1],[0,1.6],[-1.1,1.1],[-1.6,0],[-1.1,-1.1],[0,-1.6],[1.1,-1.1]];
// 한 장면: 세계 자리(뿌리가 아니라 몸 묶음이 그려진 자리 기준으로도 볼 수 있게 root 를 함께), 뼈 회전, 칼, 칼집
function eye(S){const {T,mesh,group,model}=S,sk=mesh.skeleton,v=new T.Vector3(),q=()=>new T.Quaternion(),rest=b=>{const m=new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert(),p=new T.Vector3(),r=q();m.decompose(p,r,new T.Vector3());return {p,q:r};};
 const B=Object.fromEntries(['Pelvis','Spine_Chest','Head_Hood','Arm_L','Arm_R','Forearm_L','Forearm_R','Weapon_SocketHand_L','Weapon_SocketHand_R','Thigh_L','Thigh_R','Shin_L','Shin_R','Sole_L','Sole_R'].map(k=>[k,S.bone(k)])),pr=rest(B.Pelvis),cr=rest(B.Spine_Chest),mount=model.getObjectByName('r1313-hwando-weapon')||model.getObjectByName('r1509-hwando-weapon')/* 탑에서 붙는 이름(qa/r1586) */,K=S.scale||SCALE,hr=B.Weapon_SocketHand_R,/* 손목의 0도 = 뼈대를 묶은 쉬는 자세. 첫 장면의 손에서 읽으면 이미 굽힌 겨눔이 0도가 되어 15도쯤 어긋난다 */hq=hr?rest(B.Forearm_R).q.invert().multiply(rest(hr).q):null;
 // 위팔이 제 축으로 도는 각(qa/r1581 H 와 같은 규칙)
 const arm=['R','L'].map(k=>{const ar=B['Arm_'+k],A=rest(ar),F=rest(B['Forearm_'+k]),a=F.p.clone().sub(A.p).normalize(),c=new T.Vector3(k==='R'?-.3:.3,-.6,.74).normalize();return {k,ar,A,a,c,K:q().setFromUnitVectors(a,c)};});
 return ()=>{const f={t:S.W.time,root:[group.position.x/K,group.position.z/K],at:[S.player.x/K,S.player.y/K],J:{},Q:{}};for(const k in B)if(B[k]){f.J[k]=S.pos(B[k]);f.Q[k]=B[k].getWorldQuaternion(q()).toArray();}
  f.J.grip=S.pos(mount);f.J.tip=S.pos('BladeTip');f.dir=v.set(0,1,0).applyQuaternion(mount.getWorldQuaternion(q())).toArray();const fw=v.set(0,0,1).applyQuaternion(model.getWorldQuaternion(q())).toArray();f.face=Math.atan2(fw[0],fw[2])*D;
  const pq=B.Pelvis.getWorldQuaternion(q()).multiply(pr.q.clone().invert()),cq=B.Spine_Chest.getWorldQuaternion(q()).multiply(cr.q.clone().invert());f.mouth=add(f.J.Pelvis,v.fromArray(MOUTH).applyQuaternion(pq).toArray());f.sheath=v.fromArray(AXIS).applyQuaternion(pq).toArray();
  const yawOf=k=>{const w=v.set(0,0,1).applyQuaternion(k).toArray();return Math.atan2(w[0],w[2])*D;};f.hips=yawOf(pq);f.chest=yawOf(cq);f.up=v.set(0,1,0).applyQuaternion(cq).toArray();f.cut=mount.userData.r1585Cut??null;
  if(hr){const rel=hr.quaternion.clone().multiply(hq.clone().invert()),ax=hr.position.clone().normalize(),k=ax.x*rel.x+ax.y*rel.y+ax.z*rel.z,tw=Math.abs(2*Math.atan2(k,rel.w)*D),tq=new T.Quaternion(ax.x*k,ax.y*k,ax.z*k,rel.w).normalize(),sw=rel.multiply(tq.invert());f.bend=2*Math.acos(Math.min(1,Math.abs(sw.w)))*D;f.twist=tw>180?360-tw:tw;}
  const ci=cq.clone().invert();f.S={};for(const o of arm){const r=ci.clone().multiply(o.ar.getWorldQuaternion(q()).multiply(o.A.q.clone().invert())),u=o.a.clone().applyQuaternion(r),d=r.clone().multiply(q().setFromUnitVectors(o.c,u).multiply(o.K).invert());f.S[o.k]={turn:wrap(2*Math.atan2(d.x*u.x+d.y*u.y+d.z*u.z,d.w)*D),back:180-u.angleTo(o.c)*D};}
  f.sole=S.soles();return f;};}
// fn(때(시전 = 0), 장면, S) → 무대 입력. pre 초 동안 겨눔을 잡고 시작한다. dt 장면 사이, sub 기록할 때 솎기
async function film(sec,fn,o={}){const hz=o.hz||60,S=await stage({files:o.files||ALL,passes:true,lunge:true,...o}),F=[],N0=Math.round((o.pre??.5)*hz),N=Math.round(sec*hz);let look=null;for(let i=-N0;i<=N;i++){const inp=fn(i/hz,i,S)||{};S.step(1/hz,inp,s=>{look=look||eye(s);const f=look();f.i=i;f.u=i/hz;F.push(f);});}F.S=S;F.hz=hz;F.after=F.filter(f=>f.i>=0);F.after.hz=hz;return F;}
// 적은 세계에 가만히 있다(영웅이 뛰어도). foe: 시전 자리 기준 칸
const side=([x,y])=>{const a=x-y,b=(x+y)/2;return Math.abs(a)>Math.abs(b)?(a>0?'right':'left'):b>0?'front':'back';};
const cast=(k,foe,more)=>(t,i,S)=>{const o={foe:foe?[foe[0]-S.player.x,foe[1]-S.player.y]:null};if(i<0&&foe)S.player.direction=side(foe);/* 쓰기 전부터 적 쪽을 보고 있다 → 몸 돌리느라 걷는 것과 섞이지 않는다 */if(i===0)o.cast=k;return Object.assign(o,more?more(t,i,S):{});};
const rel=(f,p)=>[p[0]-f.root[0],p[1],p[2]-f.root[1]],aimOf=foe=>Math.atan2(foe[0],foe[1])*D,az=v=>Math.atan2(v[0],v[2])*D;
// 칼끝 빠르기(뿌리 기준, m/초)와 겨눈 쪽에서 벗어난 각
const speeds=F=>F.map((f,i)=>{if(!i)return 0;const p=F[i-1];return len(sub(rel(f,f.J.tip),rel(p,p.J.tip)))*F.hz;});
// 몸통·머리·다리를 굵은 막대로 보고 칼날(코등이 → 칼끝)이 파고든 깊이(음수면 파고듦)
const CAPS=[['Pelvis','Spine_Chest',.115],['Spine_Chest','Head_Hood',.115],['Thigh_L','Shin_L',.065],['Thigh_R','Shin_R',.065],['Shin_L','Sole_L',.045],['Shin_R','Sole_R',.045]];
function seg(p1,q1,p2,q2){const d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),c=dot(d1,r),b=dot(d1,d2),den=a*e-b*b;let s=den>1e-9?clamp((b*f-c*e)/den,0,1):0,t=(b*s+f)/e;if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}return len(sub(add(p1,mul(d1,s)),add(p2,mul(d2,t))));}
const clear=f=>{const g=add(f.J.grip,mul(f.dir,GUARD)),e=f.cut===null?f.J.tip:add(f.J.grip,mul(f.dir,Math.min(TIP,Math.max(GUARD+.001,f.cut))));return min(CAPS.map(([a,b,r])=>seg(g,e,f.J[a],f.J[b])-r));};
// 칼집에 든 정도: 칼 축과 칼집 축이 이루는 각, 칼자루가 칼집 축에서 벗어난 거리, 입구에서 뽑힌 길이
const inScab=f=>{const d=sub(f.J.grip,f.mouth),a=dot(d,f.sheath);return {ang:180-ang(f.dir,f.sheath),off:len(sub(d,mul(f.sheath,a))),out:a-SEAT};};
const qturn=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0))))*D;
module.exports={stage,FILES,BODY,ACTS,MOTION,HAS,BASE,ALL,D,r3,r1,add,sub,mul,len,dot,unit,ang,wrap,max,min,clamp,MOUTH,AXIS,SEAT,TIP,GUARD,HITS,LOCK,EARLY,LATE,E7,FACE,eye,film,cast,side,rel,aimOf,az,speeds,clear,inScab,qturn};
