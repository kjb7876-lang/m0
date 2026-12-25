// 무한의 탑 환도를 재는 자(qa/r1586 검사와 손질 도구가 같이 쓴다). 뼈·칼·발바닥은 qa/r1585/eye.cjs 와 같은 방법으로 재고, 탑에만 있는 것(몸 묶음 기울기·카메라에서 보이는 칼·온몸의 가장 낮은 점)을 더한다. 단위 모델 m, 초, 도
'use strict';
const E=require('../r1585/eye.cjs'),{tower,HAS,OWN}=require('./stage.cjs'),{D,add,sub,mul,len,dot,unit,ang,wrap,max,min,clamp,GUARD,TIP}=E;
// 몸통·머리·팔다리를 굵은 막대로 보고(반지름 m) 카메라에서 칼날의 몇 몫이 안 가려지나
const BODY=[['Pelvis','Spine_Chest',.17],['Spine_Chest','Head_Hood',.15],['Thigh_L','Shin_L',.09],['Thigh_R','Shin_R',.09],['Arm_R','Forearm_R',.07],['Arm_L','Forearm_L',.07]];
function near(p,q,a,b){const u=sub(q,p),v=sub(b,a),w=sub(p,a),A=dot(u,u),B=dot(u,v),C=dot(v,v),d=dot(u,w),e=dot(v,w),k=A*C-B*B;let s=k>1e-9?clamp((B*e-C*d)/k,0,1):0,t=clamp((B*s+e)/C,0,1);s=clamp((B*t-d)/A,0,1);return [len(sub(add(p,mul(u,s)),add(a,mul(v,t)))),s];}
const seen=f=>{let n=0;for(let i=0;i<12;i++){const p=add(f.J.grip,mul(f.dir,GUARD+(TIP-GUARD)*(i+.5)/12));if(!BODY.some(([a,b,r])=>{const [d,s]=near(f.cam,p,f.J[a],f.J[b]);return d<r&&s<.985;}))n++;}return n/12;};
// 허리·목·엉덩이·무릎이 굽은 각(도, 앞으로가 +): 쉬는 자세를 0으로 보고 골반에서 본 가슴, 가슴에서 본 머리, 골반에서 본 허벅지, 허벅지와 정강이
function joints(S){const {T,mesh}=S,sk=mesh.skeleton,q=()=>new T.Quaternion(),v=new T.Vector3(),B=['Pelvis','Spine_Chest','Head_Hood'].map(n=>{const b=S.bone(n),m=new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert(),r=q();m.decompose(new T.Vector3(),r,new T.Vector3());return [b,r.invert()];});
 return f=>{const [P,C,H]=B.map(([b,r])=>b.getWorldQuaternion(q()).multiply(r)),tilt=(a,b)=>{const u=v.set(0,1,0).applyQuaternion(b).applyQuaternion(a.clone().invert());return Math.atan2(u.z,u.y)*D;},pi=P.clone().invert(),leg=k=>{const d=v.fromArray(sub(f.J['Shin_'+k],f.J['Thigh_'+k])).applyQuaternion(pi);return Math.atan2(d.z,-d.y)*D;};
  return {waist:tilt(P,C),neck:tilt(C,H),hip:max(['L','R'].map(leg)),back:min(['L','R'].map(leg)),knee:max(['L','R'].map(k=>ang(sub(f.J['Shin_'+k],f.J['Thigh_'+k]),sub(f.J['Sole_'+k],f.J['Shin_'+k]))))};};}
function look(S){const base=E.eye(S),bent=joints(S),{T,R,mesh,scale:k}=S,v=new T.Vector3(),P=mesh.geometry.attributes.position,q=new T.Quaternion();const pick=[];for(let i=0;i<P.count;i+=7)pick.push(i);
 return (o={})=>{const f=base(),H=R.H;f.t=R.t;f.H={hp:H.hp,atkT:H.atkT,combo:H.combo,hit:!!H.hitDone,yaw:H.yaw*D+180,x:H.x,z:H.z,dash:!!H.dash,guard:H.guardT>=0,dead:H.dead,stop:R.hitstop>0};f.bent=bent(f);S.hero.obj.getWorldQuaternion(q);f.lean=Math.acos(clamp(v.set(0,1,0).applyQuaternion(q).y,-1,1))*D;
  const c=R.cam.position;f.cam=[c.x/k,(c.y-(H.gy||0))/k,c.z/k];const to=[R.B.x/k-f.root[0],R.B.z/k-f.root[1]];f.boss=Math.atan2(to[0],to[1])*D;f.fore=[Math.sin(f.H.yaw/D),0,Math.cos(f.H.yaw/D)];/* 게임이 정한 앞 */
  if(o.skin){let lo=9,hi=-9;for(const i of pick){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);const y=(v.y-(H.gy||0))/k;if(y<lo)lo=y;if(y>hi)hi=y;}f.low=lo;f.high=hi;}
  return f;};}
// fn(때(0 = 쓴 순간), 장면, S) → 무대 입력. pre 초 동안 먼저 돌린다(보스와 영웅은 제자리)
async function film(sec,fn,o={}){const hz=o.hz||60,S=await tower({...o,hz}),F=[],n0=Math.round((o.pre??.5)*hz),N=Math.round(sec*hz);let eye=null;for(let i=-n0;i<=N;i++)S.step(1/hz,fn(i/hz,i,S)||{},()=>{if(!eye){if(!S.model.getObjectByName('BladeTip'))return;/* 칼이 아직 안 붙음 */eye=look(S);}const f=eye(o);f.i=i;f.u=i/hz;F.push(f);});F.S=S;F.hz=hz;F.after=F.filter(f=>f.i>=0);F.after.hz=hz;return F;}
const press=(k,more)=>(t,i,S)=>({...(i===0&&k?{[k]:true}:{}),...(more?more(t,i,S):{})});
module.exports={...E,film,look,seen,press,tower,HAS,OWN};
