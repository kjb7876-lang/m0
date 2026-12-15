// R1310 3D 영웅 걷기 모션 개선(사용자 11-25 "모든 3D 영웅 이동모션 이상한 것, 특히 페르소나").
//  · 문제(헤드리스 측정, qa/r1310): TRELLIS 9명 공용 Walk 클립은 키 4개(직선 보간) + 팔이 같은 쪽 다리와 함께 흔들림
//    (오른팔·오른발 앞뒤 상관 +0.95, 사람은 음수) + 골반 오르내림이 다리 길이와 안 맞아 디딤발이 뜨거나 바닥에 묻힘.
//    페르소나는 왼쪽 정강이·발 정점이 오른쪽 정강이 뼈(Shin_R)에 묶여 있어 왼발이 오른발을 따라 함께 차올림.
//  · 고침: GLB 파일·Idle·공격 클립은 그대로 두고, 3D 로더가 Walk 클립으로 동작을 만들 때(AnimationMixer.clipAction)
//    그 클립의 트랙만 새로 계산한 25키 보행으로 바꾼다. 원본 공용 스크립트와 같은 '월드 오일러 → 뼈 로컬' 변환을 쓰고,
//    골반 높이는 다리 각도로 계산해 디딤발이 늘 바닥에 닿게 한다. 페르소나는 왼쪽 정강이 무게를 Shin_L 로 옮긴다.
// SW-0030: 실물 스킨은 10인 모두 발목·디딤 적용. 환도·슬레이어는 공용 상체 교체만 건너뛴다.
(()=>{'use strict';
const host=typeof window==='undefined'?globalThis:window;
const API='__STORYWORLD_HERO_WALK3D_R1310__';
if(host[API])return;
const REV='R1310-walk3d-sw0036d';
const HEROES=['seoha','neon','lauren','michaela','slayer','hunter','gunner','persona','ego'];
const SKIP=new Set(['slayer']);
const KEYS=33;
const D2R=Math.PI/180;
const TAU=Math.PI*2;
const wrap=x=>x-Math.floor(x);
const bump=(p,c,w)=>{let d=Math.abs(wrap(p-c));d=Math.min(d,1-d);return Math.exp(-.5*(d/w)*(d/w));};
// 오른다리 위상 p(0=오른발 뒤꿈치 닿음). 각도는 원본 공용 스크립트와 같은 블렌더 월드 오일러(도):
//  x+ = 뒤로(다리·팔), 무릎(정강이) x+ = 굽힘, z = 수평 비틀기. 왼쪽은 반 주기 뒤.
function leg(p){
 const thigh=-8-19*Math.cos(TAU*p);
 const shin=3+10*bump(p,.12,.06)+50*bump(p,.72,.12);
 return {thigh,shin};
}
function pose(p){
 const R=leg(p),L=leg(p+.5);
 const yaw=6*Math.cos(TAU*p);
 const armR=3+13*Math.cos(TAU*(p-.04)),armL=3+13*Math.cos(TAU*(p-.54));
 const fwdR=(1+Math.cos(TAU*(p-.54)))/2; // 0..1, 1 = 오른팔이 가장 앞
 const fwdL=(1+Math.cos(TAU*(p-.04)))/2;
 return {
  rot:{
   Pelvis:[0,0,yaw],
   Spine_Chest:[5+1.5*Math.cos(2*TAU*p),0,-.8*yaw],
   Head:[-3-1.5*Math.cos(2*TAU*p),0,.55*yaw],
   Thigh_R:[R.thigh,0,0],Shin_R:[R.shin,0,0],
   Thigh_L:[L.thigh,0,0],Shin_L:[L.shin,0,0],
   Arm_R:[armR,-22,0],Forearm_R:[-12-14*fwdR,0,0],
   Arm_L:[armL,22,0],Forearm_L:[-12-14*fwdL,0,0]
  },
  legs:[R,L],
  sway:-.012*Math.sin(TAU*p)
 };
}
// T = three 모듈. rest: 뼈 이름 → {q:[x,y,z,w] 로컬 휴지 회전, t:[x,y,z] 로컬 휴지 위치, parent:이름|null}.
function maker(T){
 const qC=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),qCi=qC.clone().invert();
 const armature=(rest,name)=>{const chain=[];for(let n=name;n&&rest[n];n=rest[n].parent)chain.unshift(n);const q=new T.Quaternion();for(const n of chain)q.multiply(new T.Quaternion().fromArray(rest[n].q));return q;};
 // 블렌더 월드 오일러(XYZ, 도) → glTF 노드 회전(휴지 로컬 × 포즈).
 function world(rest,name,e){
  const Rb=new T.Quaternion().setFromEuler(new T.Euler(e[0]*D2R,e[1]*D2R,e[2]*D2R,'ZYX'));
  const Rg=qC.clone().multiply(Rb).multiply(qCi);
  const A=armature(rest,name),Ai=A.clone().invert();
  const pose=Ai.multiply(Rg).multiply(A);
  return new T.Quaternion().fromArray(rest[name].q).multiply(pose).normalize();
 }
 function worldLoc(rest,name,d){
  const v=new T.Vector3(d[0],d[1],d[2]).applyQuaternion(qC);
  const A=armature(rest,name);v.applyQuaternion(A.clone().invert());
  v.applyQuaternion(new T.Quaternion().fromArray(rest[name].q));
  return new T.Vector3().fromArray(rest[name].t).add(v);
 }
 // 순운동학: 뼈 이름 → 월드(아마추어) 행렬. frame[n]={q,t} 가 없으면 휴지값.
 function fk(rest,frame){
  const W={};const get=n=>{if(W[n])return W[n];const r=rest[n],f=frame[n]||{};
   const m=new T.Matrix4().compose(new T.Vector3().fromArray(f.t||r.t),new T.Quaternion().fromArray(f.q||r.q),new T.Vector3(1,1,1));
   W[n]=r.parent&&rest[r.parent]?get(r.parent).clone().multiply(m):m;return W[n];};
  for(const n in rest)get(n);return W;
 }
 // 발끝 = 정강이 뼈 Y 축으로 휴지 자세에서 바닥(y=0)에 닿는 길이.
 function lengths(rest){
  const W=fk(rest,{}),o=new T.Vector3().setFromMatrixPosition(W.Shin_R),d=new T.Vector3(0,1,0).transformDirection(W.Shin_R);
  return [Math.abs(rest.Shin_R.t[1]),d.y<-.5?o.y/-d.y:o.y];
 }
 // sole: soleOf() 의 발바닥 정점(스키닝 그대로). 없으면 두 정강이 뼈 축 끝.
 function feet(rest,frame,sole){const W=fk(rest,frame),Lb=lengths(rest)[1];
  if(!sole)return ['Shin_R','Shin_L'].map(n=>new T.Vector3(0,Lb,0).applyMatrix4(W[n]));
  const out=[],t=new T.Vector3();
  for(const r of sole){const v=new T.Vector3();for(let k=0;k<r.n.length;k++){if(!W[r.n[k]])continue;v.addScaledVector(t.fromArray(r.l[k]).applyMatrix4(W[r.n[k]]),r.w[k]);}out.push(v);}
  return out;}
 function build(rest,dur,sole,mirror){
  const times=new Float32Array(KEYS),q={},loc=new Float32Array(KEYS*3);
  const names=Object.keys(pose(0).rot).filter(n=>rest[n]);
  for(const n of names)q[n]=new Float32Array(KEYS*4);
  const restFoot=Math.min(...feet(rest,{},sole).map(v=>v.y));
  for(let i=0;i<KEYS;i++){
   const p=i/(KEYS-1),P=pose(p);times[i]=dur*p;const frame={};
   if(mirror)for(const n in P.rot){const e=P.rot[n];P.rot[n]=[-e[0],e[1],-e[2]];}
   for(const n of names){const r=world(rest,n,P.rot[n]);r.toArray(q[n],i*4);frame[n]={q:r.toArray()};}
   // 골반 높이: 둘 중 낮은(디딤) 발끝이 휴지 자세 바닥 높이에 오게 순운동학으로 맞춘다.
   const base=worldLoc(rest,'Pelvis',[P.sway,0,0]);frame.Pelvis.t=base.toArray();
   const low=Math.min(...feet(rest,frame,sole).map(v=>v.y));
   worldLoc(rest,'Pelvis',[P.sway,0,restFoot-low]).toArray(loc,i*3);
  }
  // 이음매 없는 반복: 마지막 키 = 첫 키(쿼터니언 부호까지).
  for(const n of names){const a=q[n];for(let i=1;i<KEYS;i++){let d=0;for(let k=0;k<4;k++)d+=a[i*4+k]*a[(i-1)*4+k];if(d<0)for(let k=0;k<4;k++)a[i*4+k]*=-1;}}
  const tracks=[new T.VectorKeyframeTrack('Pelvis.position',times,loc)];
  for(const n of names)tracks.push(new T.QuaternionKeyframeTrack(n+'.quaternion',times,q[n]));
  return tracks;
 }
 // 앞뒤 거울(정면 축 gl Z 뒤집기): 이미 있는 클립(대기·공격)을 몸 앞쪽이 뼈대 뒤쪽인 메시에 맞춘다.
 function mirrorTrack(rest,track){
  const [n,prop]=track.name.split('.');const r=rest[n];if(!r)return false;
  const A=armature(rest,n),Ai=A.clone().invert(),qr=new T.Quaternion().fromArray(r.q),qri=qr.clone().invert(),v=track.values;
  if(prop==='quaternion'){const q=new T.Quaternion();for(let i=0;i<v.length;i+=4){q.fromArray(v,i);const R=A.clone().multiply(qri.clone().multiply(q)).multiply(Ai);R.x=-R.x;R.y=-R.y;
    qr.clone().multiply(Ai.clone().multiply(R).multiply(A)).normalize().toArray(v,i);}return true;}
  if(prop==='position'){const t=new T.Vector3(),tr=new T.Vector3().fromArray(r.t);for(let i=0;i<v.length;i+=3){t.fromArray(v,i).sub(tr).applyQuaternion(qri).applyQuaternion(A);t.z=-t.z;
    t.applyQuaternion(Ai).applyQuaternion(qr).add(tr).toArray(v,i);}return true;}
  return false;
 }
 return {world,worldLoc,build,lengths,fk,feet,mirrorTrack};
}
function restOf(root){
 const rest={};root.traverse(o=>{if(o.isBone)rest[o.name]={q:o.quaternion.toArray(),t:o.position.toArray(),parent:o.parent?.isBone?o.parent.name:null};});
 return rest;
}
// 발바닥 표본: 휴지 자세(순운동학, 미터)에서 메시 맨 아래 5cm 띠의 정점(최대 240점)을 선형 블렌드 스키닝 그대로(뼈별 로컬 좌표·무게) 담는다.
// (R1305 GLB 는 정점이 양자화 정수라 bindMatrix 공간 단위가 미터가 아니다 → 높이는 뼈 로컬 좌표를 휴지 행렬로 되돌려 잰다.)
function soleOf(T,root,rest){
 const out=[],W=maker(T).fk(rest,{}),v=new T.Vector3(),t=new T.Vector3();
 root.traverse(m=>{
  if(!m.isSkinnedMesh||m.material?.userData?.r1305Ink)return;const bones=m.skeleton.bones,g=m.geometry,P=g.attributes.position,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;
  const rows=[],minY={};
  for(let i=0;i<P.count;i++){const row={n:[],w:[],l:[]};const y=new T.Vector3();
   for(let c=0;c<4;c++){const w=SW.getComponent(i,c);if(w<=0)continue;const bi=SI.getComponent(i,c),bn=bones[bi]?.name;if(!bn||!W[bn])continue;
    const l=v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix).applyMatrix4(m.skeleton.boneInverses[bi]);row.n.push(bn);row.w.push(w);row.l.push(l.toArray());y.addScaledVector(t.copy(l).applyMatrix4(W[bn]),w);}
   if(!row.n.length)continue;row.y=y.y;
   // 어느 다리 정점인지: 왼다리(Thigh_L·Shin_L) 무게 vs 오른다리 무게. 다리 무게 없으면 몸(자락 등).
   let L=0,R=0;row.n.forEach((n,k)=>{if(/_L$/.test(n)&&/^(Thigh|Shin)/.test(n))L+=row.w[k];if(/_R$/.test(n)&&/^(Thigh|Shin)/.test(n))R+=row.w[k];});
   row.side=L>R?'L':R>L?'R':'B';if(row.y<(minY[row.side]??Infinity))minY[row.side]=row.y;rows.push(row);}
  // 두 발을 따로: 각 다리 정점 중 그 다리의 맨 아래 5cm 띠(발마다 최대 120점). 자락은 그 발들보다 낮을 때만.
  const floor=Math.min(minY.L??Infinity,minY.R??Infinity);
  for(const side of ['L','R','B']){if(!Number.isFinite(minY[side]))continue;if(side==='B'&&minY.B>floor)continue;
   const pick=rows.filter(r=>r.side===side&&r.y<minY[side]+.05),step=Math.max(1,Math.ceil(pick.length/120));
   for(let k=0;k<pick.length;k+=step){const r=pick[k];out.push({n:r.n,w:r.w,l:r.l});}}
 });
 return out.length?out:null;
}
// 페르소나: 왼쪽(Shin_L 쪽) 정점이 Shin_R 에 묶인 것을 Shin_L 로. 휴지 자세에서 두 정강이 뼈 중 가까운 쪽으로 가른다.
function fixPersonaSkin(T,root){
 let moved=0;
 root.traverse(m=>{
  if(!m.isSkinnedMesh||m.material?.userData?.r1305Ink)return;const bones=m.skeleton.bones,iL=bones.findIndex(b=>b.name==='Shin_L'),iR=bones.findIndex(b=>b.name==='Shin_R');
  if(iL<0||iR<0)return;
  const g=m.geometry,P=g.attributes.position,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;
  const bL=new T.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[iL].clone().invert()),bR=new T.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[iR].clone().invert());
  const axis=bL.clone().sub(bR),mid=bL.clone().add(bR).multiplyScalar(.5),half=axis.length()/2;axis.normalize();
  const v=new T.Vector3();
  for(let i=0;i<P.count;i++){
   let hasR=-1;for(let k=0;k<4;k++)if(SI.getComponent(i,k)===iR&&SW.getComponent(i,k)>0)hasR=k;
   if(hasR<0)continue;
   v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix);
   const s=v.sub(mid).dot(axis);
   if(s>.15*half){let dupe=-1;for(let k=0;k<4;k++)if(SI.getComponent(i,k)===iL)dupe=k;
    if(dupe>=0){SW.setComponent(i,dupe,SW.getComponent(i,dupe)+SW.getComponent(i,hasR));SW.setComponent(i,hasR,0);}else SI.setComponent(i,hasR,iL);moved++;}
  }
  if(moved){SI.needsUpdate=true;SW.needsUpdate=true;}
 });
 return moved;
}
// SW-0030. 원본에는 발목이 없다. 로드 시 한 번만, 몸과 두 윤곽선이 공유하는 스킨에
// 보조 관절을 단다. 애니메이션의 원래 뼈 번호와 GLB, 공격 클립은 그대로 둔다.
const rigs=new WeakMap();
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const STRIDE={hwando:.555,slayer:.57,ego:.57,lauren:.54,gunner:.53,hunter:.56,
 seoha:.54,neon:.52,michaela:.51,persona:.53};
// 기울어졌을 때 최저점이 될 수 있는 발바닥·발끝·뒤꿈치만 남긴다.
function support(rows){
 const keep=new Set();
 for(const sx of [-.35,0,.35])for(let a=-60;a<=60;a+=10){
  const sz=Math.tan(a*D2R);let low=Infinity,point=null;
  for(const r of rows){const h=r.y+sx*r.x+sz*r.z;if(h<low){low=h;point=r;}}
  if(point)keep.add(point);
 }
 return [...keep];
}
// SW-0031. UV 이음선에서 정점 번호는 달라도 같은 위치의 옷감은 같이 움직인다.
// 연결된 삼각형을 따라 무게가 급변하는 곳만 완화한다. 발바닥, 머리, 손 끝은 고정.
function softenSkin(body,basis){
 const g=body.geometry,index=g.index,{position:P,skinWeight:W,skinIndex:I}=g.attributes;
 const B=body.skeleton.bones.length;
 if(!index||B>20||!W.normalized||W.array.BYTES_PER_ELEMENT!==1)return;
 const map=new Map(),ids=new Int32Array(P.count),first=[];
 ids.fill(-1);
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),y=P.getY(i),z=P.getZ(i),h=y*basis.elements[5]+basis.elements[13];
  if(h<.125||h>1.31)continue;
  const key=(x*65536+y)*65536+z;
  let j=map.get(key);
  if(j===undefined){j=first.length;map.set(key,j);first.push(i);}
  ids[i]=j;
 }
 const count=first.length,weights=new Float32Array(count*B),degree=new Uint16Array(count);
 for(let j=0;j<count;j++){
  const i=first[j];
  for(let k=0;k<4;k++)weights[j*B+I.getComponent(i,k)]+=W.getComponent(i,k);
 }
 const edges=new Int32Array(index.count*2);let end=0;
 for(let i=0;i<index.count;i++){
  const a=ids[index.getX(i)],b=ids[index.getX(i%3===2?i-2:i+1)];
  if(a<0||b<0||a===b)continue;

  edges[end++]=a;edges[end++]=b;degree[a]++;degree[b]++;
 }
 const diff=new Float32Array(weights.length);
 for(let pass=0;pass<8;pass++){
  diff.fill(0);
  for(let j=0;j<end;j+=2){
   const a=edges[j]*B,b=edges[j+1]*B;
   for(let k=0;k<B;k++){
    const d=weights[b+k]-weights[a+k];
    diff[a+k]+=d;diff[b+k]-=d;
   }
  }
  for(let j=0;j<count;j++)if(degree[j]){
   const h=P.getY(first[j])*basis.elements[5]+basis.elements[13];
   const rate=.68*smooth((h-.125)/.055)*smooth((1.31-h)/.09)/degree[j];
   for(let k=j*B;k<(j+1)*B;k++)weights[k]+=diff[k]*rate;
  }
 }
 const top=new Int32Array(4);
 for(let i=0;i<P.count;i++){
  const j=ids[i];if(j<0||!degree[j])continue;
  const offset=j*B;top.fill(-1);
  for(let b=offset;b<offset+B;b++)if(weights[b]>0){
   for(let k=0;k<4;k++)if(top[k]<0||weights[b]>weights[top[k]]){
    for(let q=3;q>k;q--)top[q]=top[q-1];
    top[k]=b;break;
   }
  }
  let sum=0,rest=255;
  for(const b of top)if(b>=0)sum+=weights[b];
  if(!sum)continue;
  for(let k=3;k>=0;k--){
   const b=top[k],w=k===0?rest:b<0?0:Math.round(255*weights[b]/sum);
   I.setComponent(i,k,b<0?0:b-offset);W.setComponent(i,k,w/255);rest-=w;
  }
 }
}
function fitFeet(T,root,id,rest,M){
 let body=null;
 root.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)body=o;});
 const sk=body?.skeleton;
 if(!sk||sk.boneTexture||sk.bones.length>253||rigs.has(root))return null;
 const {position:P,skinIndex:I,skinWeight:W}=body.geometry.attributes;
 if(!P||!I||!W||I.itemSize!==4||W.itemSize!==4)return null;
 root.updateWorldMatrix(true,true);
 const basis=new T.Matrix4().copy(root.matrixWorld).invert().multiply(body.matrixWorld);
 const v=new T.Vector3(),bind=M.fk(rest,{}),legs=[];
 for(const side of ['R','L']){
  const shin='Shin_'+side,thigh='Thigh_'+side,idx=sk.bones.findIndex(b=>b.name===shin);
  if(idx<0||!bind[shin]||!bind[thigh])return null;
  const knee=new T.Vector3().setFromMatrixPosition(bind[shin]);
  legs.push({side,shin,thigh,idx,knee,ankle:'Sole_'+side,rows:[],hip:bind[thigh].elements[13]});
 }
 const [R,L]=legs,mid=(R.knee.x+L.knee.x)/2;
 // gltfpack 의 bindMatrix 단위는 양자화 정수. mesh → 모델 좌표에서만 m 로 비교한다.
 for(let i=0;i<P.count;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(basis);
  if(v.y>(id==='hwando'?.76:.185))continue;
  const leg=(v.x-mid)*(R.knee.x-L.knee.x)>0?R:L;
  leg.rows.push({i,x:v.x,y:v.y,z:v.z});
 }
 if(legs.some(l=>l.rows.length<30||!l.rows.some(r=>r.y<.025)))return null;
 const probes=[];
 for(const l of legs){
  const samples=support(l.rows.filter(r=>r.y<.185));
  // 발목 위쪽은 정강이를 따라 회전한다. 발끝만 재면 질주 중 돌출된 장화가 땅을 뚫는다.
  const cuff=support(l.rows.filter(r=>r.y>=.125&&r.y<.185));
  for(const i of new Set([...samples,...cuff].map(r=>r.i)))probes.push(i);
  l.probeEnd=probes.length;
  l.contact=samples.filter(r=>r.y<.073);
  const bone=new T.Bone();bone.name=l.ankle;
  const local=l.knee.clone();local.y=.09;
  local.applyMatrix4(bind[l.shin].clone().invert());
  bone.position.copy(local);sk.bones[l.idx].add(bone);
  const bi=sk.bones.length;sk.bones.push(bone);
  sk.boneInverses.push(new T.Matrix4().makeTranslation(-local.x,-local.y,-local.z).multiply(sk.boneInverses[l.idx]));
  rest[l.ankle]={q:[0,0,0,1],t:local.toArray(),parent:l.shin};
  // Hwan-do's trousers were weighted mostly to the pelvis at knee height.
  // Follow the same-side femur above the cuff, keeping the hanging coat,
  // waist and equipment on their authored weights.
  const thighIndex=id==='hwando'?sk.bones.findIndex(b=>b.name===l.thigh):-1;
  for(const {i,x,y,z} of l.rows){
   const boot=1-smooth((y-.075)/.09);
   let blend=smooth((y-.12)/.065),thigh=0;
   if(thighIndex>=0){
    const leg=smooth((z+.16)/.035)*smooth((.29-Math.abs(x))/.05);
    blend=(1-leg)*smooth((y-.31)/.07)+leg*smooth((y-.54)/.22);
    thigh=(1-blend)*smooth((y-l.knee.y+.075)/.15);
   }
   if(blend>=1)continue;
   const share=(1-blend)*boot,shin=(1-blend)-share-thigh;
   // 발목 띠는 양자화 오차까지 포함해 무게 합을 1로 유지한다.
   let remaining=1,slot=0;
   function put(index,w){
    if(w<=0||slot>=4)return;
    I.setComponent(i,slot,index);W.setComponent(i,slot,Math.min(w,remaining));
    remaining=Math.max(0,remaining-W.getComponent(i,slot++));
   }
   const old=[];
   if(blend>0)for(let c=0;c<4;c++)if(W.getComponent(i,c)>0)old.push([I.getComponent(i,c),W.getComponent(i,c)]);
   put(bi,share);put(l.idx,shin);put(thighIndex,thigh);
   for(const [index,w] of old)put(index,w*blend);
   if(remaining>1e-6)W.setComponent(i,0,W.getComponent(i,0)+remaining);
   for(;slot<4;slot++){I.setComponent(i,slot,0);W.setComponent(i,slot,0);}
  }
  delete l.rows;
 }
 softenSkin(body,basis);
 sk.init();I.needsUpdate=W.needsUpdate=true;
 const state={body,legs,probes,root,v,id,baseY:root.position.y,step:STRIDE[id]};
 state.footwork=footwork(T,state,bind);
 rigs.set(root,state);stats.fitted[id]=probes.length;
 return state;
}
// 뒤꿈치가 닿아 발바닥이 펴지고, 뒤꿈치를 들어 발끝으로 밀고 나간다.
// 발을 딛는 동안 몸 기준 앞뒤 위치는 등속, 공중에서는 접선이 이어지는 곡선.
const RUN_LENGTH=3.05;
function anklePath(p,step,l,sign,run){
 const u=wrap(p),swing=Math.max(0,2*u-1);
 const q=wrap(p-.22+.5)-.5,a=Math.abs(q);
 const pitch=run ? 24*bump(q,.245,.078)+12*bump(q,.317,.060)-7*bump(q,-.17,.055) : -7*(1-smooth(u/.085))+20*smooth((u-.385)/.20)-27*smooth((u-.59)/.34);
 const angle=pitch*D2R,si=Math.sin(angle)*sign,co=Math.cos(angle);
 let floor=Infinity;
 for(const v of l.contact)floor=Math.min(floor,(v.y-.09)*co-v.z*si);
 if(run){
  // 디딤 구간은 지면과 같은 속도로 뒤로 보낸다. 양 끝에서 감속 후 무릎을 접어 회수한다.
  // Keep the original contact stride. Fold the trailing leg at toe-off,
  // then carry the foot under the hip before extending for the next landing.
  const t=Math.max(0,a-.085),brake=Math.min(.075,t);
  const reach=RUN_LENGTH*(.085+brake-brake*brake/.15);
  const z=a<=.085 ? -q*RUN_LENGTH : -Math.sign(q)*reach*Math.cos(Math.max(0,t-.075)*Math.PI/.68);
  const lift=.18*smooth(t/.31)+.052*bump(q,.317,.077)*smooth(t/.16);
  const tuck=1-.17*smooth((t-.12)/.16);
  return {z:z*tuck,height:lift-floor,pitch,lift};
 }
 const up=.095*Math.sin(Math.PI*swing)**2;
 return {z:step*(.5-2*u+2*smooth(swing)),height:up-floor,pitch,lift:up};
}
function strideTracks(T,M,rest,state,dur,special,mirror,run=false){
 const N=run?97:49,ts=new Float32Array(N),loc=new Float32Array(N*3),rot={},sign=mirror?-1:1;
 const step=state.step;
 for(let i=0;i<N;i++){
  const p=i/(N-1),c=Math.cos(TAU*p),yaw=5*c,drop=run ? .075+.016*Math.cos(2*TAU*(p-.22)):.014+.044*c*c;
  const P=pose(p),keys=special?{}:P.rot;
  if(run&&!special){
   keys.Spine_Chest[0]+=5;keys.Head[0]-=4;
   for(const side of ['L','R']){
    keys['Arm_'+side][0]*=1.45;
    keys['Forearm_'+side][0]-=20;
   }
  }
  keys.Pelvis=[0,0,yaw];
  ts[i]=p*dur;
  M.worldLoc(rest,'Pelvis',[P.sway,0,-drop]).toArray(loc,i*3);
  for(const l of state.legs){
   const goal=anklePath(p+(l.side==='L'?.5:0),step,l,sign,run);
   const a=l.hip-l.knee.y,b=l.knee.y-.09,h=l.hip-drop-goal.height;
   const z=goal.z+l.knee.x*Math.sin(yaw*D2R);
   // 질주 중 다리를 끝까지 뻗으면 acos의 기울기가 급증해 무릎이 한 프레임에 꺾인다.
   // 관절을 완전히 잠그기 전에 도달 한계에 부드럽게 접근한다.
   const cosine=(h*h+z*z-a*a-b*b)/(2*a*b);
   const flex=run&&cosine>.91 ? .91+.08*(1-Math.exp(-12.5*(cosine-.91))) : cosine;
   const knee=Math.acos(Math.max(-1,Math.min(1,flex)));
   const hip=-Math.atan2(z,h)-Math.atan2(b*Math.sin(knee),a+b*Math.cos(knee));
   keys[l.thigh]=[hip/D2R,0,0];keys[l.shin]=[knee/D2R,0,0];
   keys[l.ankle]=[goal.pitch-(hip+knee)/D2R,0,0];
  }
  for(const n in keys)if(rest[n]){
   const [x,y,z]=keys[n],out=rot[n]||(rot[n]=new Float32Array(N*4));
   M.world(rest,n,[sign*x,y,sign*z]).toArray(out,i*4);
  }
 }
 const tracks=[new T.VectorKeyframeTrack('Pelvis.position',ts,loc)];
 for(const n in rot)tracks.push(new T.QuaternionKeyframeTrack(n+'.quaternion',ts,rot[n]));
 return tracks;
}
// SW36. The group remains the gameplay anchor. The renderer
// temporarily solves six leg joints, then restores the sampled animation.
function footwork(T,s,bind){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
 // Persona's skeleton faces -Z. Keep its original bind rotation while
 // solving joint angles in the same forward frame as the other heroes.
 const sign=REVERSED.has(s.id)?-1:1;
 const facing=Q().setFromAxisAngle(V().set(0,1,0),sign<0?Math.PI:0);
 const feet=s.legs.map(l=>{
  const thigh=s.root.getObjectByName(l.thigh),shin=s.root.getObjectByName(l.shin),shoe=s.root.getObjectByName(l.ankle);
  // Sample the heel rise against the actual sole once per rig.
  const roll=new Float32Array(79);
  let pitch=0;
  for(let mm=0;mm<roll.length;mm++){
   while(pitch<.96){
    const c=Math.cos(pitch),t=sign*Math.sin(pitch);
    if(l.contact.some(v=>(.09-v.y)*c+v.z*t>=.090+mm*.001))break;
    pitch+=.005;
   }
   roll[mm]=pitch;
  }
  // A longer toe needs extra clearance during recovery.
  const recovery=66+6*smooth((.39-roll[45])/.18);
  // At a 45 mm heel rise, a shallow pitch indicates a long forefoot.
  const longToe=1-smooth((roll[45]-.26)/.025);
  return {roll,recovery,longToe,l,thigh,shin,shoe,a:shin.position.length(),b:shoe.position.length(),
   side:sign*l.knee.x,restA:Q().setFromRotationMatrix(bind[l.thigh]).premultiply(facing),
   restB:Q().setFromRotationMatrix(bind[l.shin]).premultiply(facing),
   hip:V(),target:V(),prev:V(),start:V(),flex:.06,hipFlex:0,heel:0,lift:0,pitch:0,bank:0};
 });
 // Pelvis is 2 cm above the hip centres in the shared rest pose.
 const standing=s.legs[0].hip+.02;
 const bones=feet.flatMap(f=>[f.thigh,f.shin,f.shoe]),saved=bones.map(Q);
 const pelvis=bones[0].parent,up=V().set(0,1,0);
 const dir=V(),q=Q(),qa=Q(),qb=Q(),inv=Q(),rootQ=Q();
 const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const clamp=(a,r)=>Math.max(-r,Math.min(r,a));
 const mix=(a,b,t)=>a+(b-a)*t;
 let upper,prevTime,px,pz,elapsed,prevSpeed=0,vx=0,vz=0,heading,level,stepAt,mode,lead,active=false,shift=0;
 // All distances below are model metres, in world orientation relative to the group.
 function plan(walk,now){
  const g=s.root.parent;
  if(!g||!Number.isFinite(now)){prevTime=undefined;mode=null;return;}
  const k=g.scale.y,dt=now-prevTime,x=g.position.x,z=g.position.z;
  if(dt===0&&!(s.attack?.enabled&&s.attack.weight>.001)){
   if(mode&&prevSpeed)walk.time=upper;
   return;
  }
  elapsed=dt;
  const dx=(x-px)/k,dz=(z-pz)/k,d=Math.hypot(dx,dz),speed=d/dt;
  prevTime=now;px=x;pz=z;
  const attack=s.attack?.enabled&&s.attack.weight>.001;
  if(!(dt>0&&dt<=.12&&d<1.3&&k>0)||attack||!g.visible){
   mode=null;prevSpeed=0;heading=null;level=null;return;
  }
  const moving=walk.enabled&&speed>.15,turn=moving&&prevSpeed>0&&(vx*dx+vz*dz)<d*.5;
  if((moving&&(!prevSpeed||turn))||(!moving&&prevSpeed)){
   mode=moving?(turn?'turn':'start'):'stop';stepAt=now-dt;
   lead=feet[0].lift<=feet[1].lift?1:0;
   if(turn&&vx*dx+vz*dz<-.5*d)lead=angle(Math.atan2(dx,dz)-(heading??g.rotation.y))<0?0:1;
   for(const f of feet){
    f.start.copy(f.prev);f.startLift=f.lift;f.startPitch=f.pitch;
   }
   if(moving){
    // Bring the free leg through first. Align the next contact to the old
    // walk/run curves instead of beginning a new cycle on the loaded leg.
    s.mix=Math.max(0,Math.min(1,(speed-1.8)/4.7));
    const rate=Math.min(2.3,speed/mix(2*s.step,RUN_LENGTH,s.mix));
    const phase=.22+.5*lead-rate*((turn ? .15 : .14)-dt);
    const duration=walk.getClip().duration;
    shift=turn?wrap(walk.time/duration-phase+.5)-.5:0;
    s.phase=wrap(phase)*duration;
   }
  }
  if(moving){
   vx=dx/d;vz=dz/d;
   const dur=walk.getClip().duration;
   // Keep the original chest and pelvis phase continuous through hard turns.
   upper=walk.time=dur*wrap(s.phase/dur+shift*(1-smooth((now-stepAt)/.48)));
  }
  prevSpeed=moving?speed:0;
  if(mode==='stop'&&now-stepAt>.32)mode=null;
  if(!mode){heading=null;level=null;return;}
  if(moving&&now-stepAt>.28)mode='stride';
  for(const f of feet){f.dx=dx;f.dz=dz;}
 }
 // Work in a single sagittal plane per leg. The old shortest-arc rotations
 // aligned each segment with a point but lost the body's rotation about Y.
 // Keep the same mediolateral axis from hip through knee to ankle.
 const right=V().set(1,0,0),forward=V().set(0,0,1),plane=Q(),yaw=Q();
 function solve(f,fresh=false){
  const {thigh,shin,shoe,hip,target,a,b}=f;
  const sn=Math.sin(f.bank),cs=Math.cos(f.bank);
  const x=target.x-hip.x,z=target.z-hip.z;
  const lateral=x*cs-z*sn,travel=x*sn+z*cs;
  // Keep a long toe loaded until the trailing leg is ready to swing.
  const push=f.clearance*smooth((-travel-.08)/.15)*(1-smooth(f.lift/.016));
  const drop=hip.y-target.y+push*.017,tilt=clamp(Math.atan2(lateral,drop),.15);
  const len=Math.hypot(lateral,drop,travel),r=a+b-(mode==='stop' ? .003 : .022);
  const span=len<=r?len:r+Math.min(a+b-r-.0003,.019)*(1-Math.exp((r-len)/.019));
  const fitted=Math.acos(clamp((span*span-a*a-b*b)/(2*a*b),1));
  // Bias the knee into flexion before toe-off, so the heel can recover
  // under the hip instead of snapping from a straight leg to a high tuck.
  const u=f.cycle;
  // At push-off release dorsiflexion and point the free toe down.
  const dorsiflex=(20-12*f.drive*bump(u,.31,.082))*D2R;
  const arc=(9+12*bump(u,.03,.064)+15*bump(u,.22,.08)+(f.recovery-20*(1-f.drive))*bump(u,.46,.142))*D2R;
  let goal=mix(fitted,arc,f.drive)+f.clearance*.19*bump(u,.22,.06)*smooth(f.lift/.014);
  // Limit the vertical impulse at touchdown. Estimate the height from
  // the two rigid links and a rolling heel, then bend the loaded knee.
  if(f.drive>0&&f.lift<.045){
   const support=1-smooth((f.lift-.007)/.038);
   const leg=a*a+b*b+2*a*b*Math.cos(goal);
   const h=Math.sqrt(Math.max(.04,leg-travel*travel-lateral*lateral));
   const sole=target.y-f.lift;
   goal+=support*f.drive*clamp((h+sole-hip.y)*5.6,.18);
  }
  // Short, bent-knee step while the torso is still reversing.
  if(mode==='turn')goal=Math.max(goal,f.turnKnee);
  const dt=fresh?elapsed:0;
  // Avoid snapping into lockout or folding the free leg in a single frame.
  // Front projection = thigh length * sin(hip angle). Allow a small
  // easing back before landing. Limit both joint angles, never bone lengths.
  const forwardLimit=Math.min(a*.8,.129-.014*(1-f.clearance)*bump(u,.735,.086));
  const maxHip=Math.asin(forwardLimit/a);
  const limit=maxHip+Math.asin(clamp((forwardLimit-travel)/b,.985));
  const flex=f.flex+clamp(Math.max(.045,Math.min(2.18,goal,limit))-f.flex,dt*13);
  const projected=Math.sqrt(a*a+b*b+2*a*b*Math.cos(flex));
  let desired=-Math.asin(clamp(travel/projected,.82))-Math.atan2(b*Math.sin(flex),a+b*Math.cos(flex));
  if(fresh&&f.plant){
   // As the heel rises, pivot around the loaded sole instead of the ankle.
   const prediction=Math.max(f.pitch,desired+flex-dorsiflex);
   const shift=clamp((prediction-f.heel)*(.5*(target.y+.09)),.095);
   target.x+=sn*shift;target.z+=cs*shift;
   desired-=shift/Math.max(.4,Math.sqrt(Math.max(0,projected**2-travel**2)));
  }
  const hipFlex=f.hipFlex+clamp(Math.max(-maxHip,desired)-f.hipFlex,dt*13);
  f.flex=flex;f.hipFlex=hipFlex;
  const shank=hipFlex+flex;
  // The ankle follows the tibia on the recovery stroke. Never keep a
  // horizontal foot glued to a raised, nearly horizontal shin.
  const pitch=Math.min(shank+36*D2R,Math.max(shank-dorsiflex,f.pitch));
  f.heel=pitch;
  yaw.setFromAxisAngle(up,f.bank);
  plane.copy(yaw).multiply(q.setFromAxisAngle(forward,tilt));
  qa.copy(plane).multiply(q.setFromAxisAngle(right,hipFlex)).multiply(f.restA);
  qb.copy(plane).multiply(q.setFromAxisAngle(right,shank)).multiply(f.restB);
  thigh.quaternion.copy(inv).multiply(qa);
  shin.quaternion.copy(qa).invert().multiply(qb);
  shoe.quaternion.copy(qb).invert().multiply(yaw)
   .multiply(q.setFromAxisAngle(right,pitch)).multiply(f.restB);
 }
 function apply(g){
  const k=g.scale.y,now=s.when,age=now-stepAt;
  const read=(bone,v)=>v.setFromMatrixPosition(bone.matrixWorld).sub(g.position).divideScalar(k);
  if(!mode){
   heading=g.rotation.y;
   for(const f of feet){
    read(f.shoe,f.prev);f.lift=Math.max(0,f.prev.y-.09);
    f.bank=g.rotation.y;f.pitch=0;f.heel=0;f.flex=.06;f.hipFlex=0;
   }
   level=Math.max(.76,read(pelvis,dir).y);
   return;
  }
  const fresh=lastDraw!==now;
  if(fresh){
   const goal=g.rotation.y;
   heading=heading==null?goal:heading+clamp(angle(goal-heading),Math.min(.12,Math.max(0,elapsed||0))*13.5);
  }else if(heading==null){
   heading=g.rotation.y;
  }
  rootQ.copy(s.root.quaternion);
  bones.forEach((b,i)=>saved[i].copy(b.quaternion));active=true;
  s.root.rotateY(angle(heading-g.rotation.y));s.root.updateMatrixWorld(true);
  inv.setFromRotationMatrix(rotation.extractRotation(pelvis.matrixWorld)).invert();
  const phase=s.phase==null?0:s.phase/s.run.duration,run=s.mix||0;
  const raw=read(pelvis,dir).y;
  if(fresh){
   const goal=standing-(mode==='stop' ? .026*(1-smooth((age-.118)/.175)):mix(.011,.014,run)+.003*Math.cos(2*TAU*(phase-.22)));
   level=level==null?raw:level+clamp(goal-level,.78*Math.min(.04,elapsed));
  }
  for(const [i,f] of feet.entries()){
   const {l,target,prev,start}=f;
   read(f.thigh,f.hip);f.hip.y+=level-raw;
   if(!fresh){target.copy(prev);solve(f);continue;}
   const idle=mode==='stop',p=phase+i*.5;
   f.previousCycle=f.cycle;
   f.cycle=wrap(p+.03)-.25;
   f.turnKnee=28*D2R*smooth(age/.054)*(1-smooth((age-.068)/.054));
   f.drive=idle?0:run*smooth(age/.11);
   f.clearance=mode==='stride'?f.longToe*(1-smooth(f.drive/.43)):0;
   const walk=anklePath(p,s.step,l,sign,false),sprint=anklePath(p,s.step,l,sign,true);
   let pitch=mix(walk.pitch,sprint.pitch,run)*D2R;
   // Lift only the free leg, then bring it through below the knee.
   const cycle=wrap(p);
   const swing=smooth((cycle-.365)/.078)*smooth((.865-cycle)/.047);
   let lift=(.8-.35*run*(1-run))*mix((.024+.65*walk.lift)*swing,sprint.lift,run);
   const recovery=walk.z-.005-.143*bump(f.cycle,.536,.093)-.075*bump(f.cycle,.183,.08);
   const travel=mix(recovery,sprint.z-.023-.180*bump(f.cycle,.578,.10),run);
   const step=travel>.135 ? .135+.065*(1-Math.exp((.135-travel)/.065)):travel;
   const face=mode==='turn'&&i===lead?Math.atan2(vx,vz):heading;
   target.set(f.side,0,step).applyAxisAngle(up,face);
   if(idle){
    const t=smooth((age-(i===lead?0:.14))/.16);
    read(f.shoe,target);
    target.lerp(start,1-t);
    pitch=f.startPitch*(1-t);lift=(i===lead?f.startLift:0)*(1-t)+.07*Math.sin(Math.PI*t);
   }else if(age<.15){
    const t=smooth(age/(i===lead ? (mode==='turn' ? .092 : .084) : .15));
    target.lerp(start,1-t);pitch=mix(f.startPitch,pitch,t);
    lift=mix(f.startLift,lift,t)+Math.sin(Math.PI*t)*(i===lead ? .115:.035);
   }
   // Push off with the trailing heel, keeping the other ankle clear.
   if(mode==='start'&&i!==lead&&age<.12){
    const push=run*(1-smooth((age-.026)/.094));
    const trail=Math.min(.24,prevSpeed*age);
    target.x-=vx*trail*push;target.z-=vz*trail*push;
    pitch+=.24*push;
   }
   f.nextLift=lift;f.nextPitch=pitch;
  }
  const low=Math.min(feet[0].nextLift,feet[1].nextLift);
  if(fresh)for(const f of feet){
   const {l,target,prev}=f;
   let pitch=f.pitch+clamp(f.nextPitch-f.pitch,elapsed*15);
   // At walking speed, a boot can land before the ankle curve finishes.
   // Once the sole has contacted the floor late in swing, keep that
   // foothold through the handoff to support. Ignore the rising toe.
   const lift=Math.max(0,f.nextLift-low)+(s.flight||0);
   // The walk curve finishes lowering the foot at phase .865.
   // f.cycle is relative to mid-stance (.22).
   const landed=mode==='stride'&&run<.3&&f.cycle>.65&&f.cycle<.73&&
    f.previousCycle>=.615&&l.gap<=.010;
   const plant=lift<=.010&&(f.lift<=.010||landed);
   f.plant=plant;
   if(plant){
    target.x=prev.x-f.dx;target.z=prev.z-f.dz;
    if(mode!=='start'||age>.06)pitch=mix(f.pitch,pitch,smooth((f.cycle+.018)/.053));
   }else{
    // Turn the free boot towards its new foothold before loading it.
    const toe=mode==='turn'?heading+clamp(angle(Math.atan2(vx,vz)-heading),.26):heading;
    f.bank+=clamp(angle(toe-f.bank),elapsed*18);
   }
   f.bank=heading+clamp(angle(f.bank-heading),.27);
   const back=-((target.x-f.hip.x)*Math.sin(f.bank)+(target.z-f.hip.z)*Math.cos(f.bank));
   // Roll on the toe as the heel leaves the ground. Use a continuous
   // lookup on this boot rather than assuming a common sole length.
   if(back>0&&mode!=='stop'){
    // A long frame can carry the foot past toe-off. Sample the roll
    // nearer the middle of that travel so the pelvis doesn't pop up.
    const overshoot=f.plant?Math.max(0,Math.hypot(f.dx,f.dz)-.11):0;
    const x=Math.max(0,back-(f.plant ? .039 : .022)-Math.min(.060,overshoot*.49)*f.drive);
    const clearance=f.clearance;
    const heel=.007+(.009+.009*clearance)*(1-f.drive)*smooth((back-.085)/.155);
    const h=f.hip.y+heel-Math.sqrt(Math.max(.04,(f.a+f.b-.009)**2-x*x));
    const mm=Math.max(0,Math.min(64+14*clearance,1000*(h-.09)));
    const lo=Math.min(77,Math.floor(mm));
    const toe=mix(f.roll[lo],f.roll[lo+1],mm-lo);
    pitch=Math.max(pitch,Math.min(f.heel+elapsed*17,toe-.17*clearance*smooth((back-.34)/.035)));
   }
   f.lift=lift;f.pitch=pitch;
   let bottom=Infinity;
   const sn=Math.sin(pitch),cs=Math.cos(pitch);
   for(const v of l.contact)bottom=Math.min(bottom,(v.y-.09)*cs-sign*v.z*sn);
   target.y=lift-bottom;
   // Slide the target inward only when an instantaneous velocity change would
   // put it beyond the boot's reach. Never move the player to fix the leg.
   // Do not let the turning support leg cross the other knee. In a hard
   // reversal the new travel vector can be behind the rotating pelvis.
   if(mode==='turn'||mode==='start'){
    const side=Math.sign(f.side),ux=side*Math.cos(heading),uz=-side*Math.sin(heading);
    const width=ux*target.x+uz*target.z;
    const move=Math.max(.082,Math.min(.192,width))-width;
    target.x+=ux*move;target.z+=uz*move;
   }
   // The toe can pivot farther back in support than in recovery.
   // This bounds the target only. The two-bone solve preserves both lengths.
   const reach=plant ? .43 : .334;
   const x=target.x-f.hip.x,z=target.z-f.hip.z,ratio=Math.min(1,reach/(Math.hypot(x,z)||1));
   target.x=f.hip.x+x*ratio;target.z=f.hip.z+z*ratio;
   solve(f,true);prev.copy(target);
  }
  lastDraw=now;s.root.updateMatrixWorld(true);
 }
 const rotation=new T.Matrix4();let lastDraw=null;
 function restore(){
  if(!active)return;
  active=false;s.root.quaternion.copy(rootQ);
  bones.forEach((b,i)=>b.quaternion.copy(saved[i]));
 }
 return {plan,apply,restore,braking:()=>mode==='stop'?1-smooth((s.when-stepAt)/.055):1};
}
// 실제 그려지는 자세 기준. 검술 IK·피격 멈춤까지 끝난 뒤 호출하고 그리기가 끝나면 복원.
// 이동·맵 높이·공중 연출은 상위 group 에 남겨 둔다. 매 프레임 전체 메시를 훑지 않는다.
function ground(scene){
 for(const g of scene.children){
  if(!g.visible||!(g.scale.y>0)||!/^r1305-[a-z]+-3d-shared$/.test(g.name))continue;
  for(const model of g.children){
   const s=rigs.get(model);if(!s)continue;
   s.footwork?.apply(g);
   const m=s.body,v=s.v;
   // Reuse the ground probes for the next step. Each vertex is read once.
   let low=Infinity,index=0;
   for(const l of s.legs){
    let height=Infinity;
    while(index<l.probeEnd){
     const i=s.probes[index++];
     height=Math.min(height,m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld).y);
    }
    l.height=height;
    low=Math.min(low,height);
   }
   const delta=(g.matrixWorld.elements[13]-low)/g.scale.y+(s.flight||0);
   if(!Number.isFinite(delta)||Math.abs(delta)>.22){s.footwork?.restore();model.updateMatrixWorld(true);return null;}
   for(const l of s.legs)l.gap=(l.height-low)/g.scale.y+(s.flight||0);
   s.baseY=model.position.y;
   if(Math.abs(delta)>1e-5){model.position.y+=delta;model.updateMatrixWorld(true);}
   stats.frames++;stats.offsetMm=Math.round(delta*10000)/10;
   return s;
  }
 }
 return null;
}
function restoreGround(s){
 s?.footwork?.restore();
 if(s&&(s.footwork||s.root.position.y!==s.baseY)){s.root.position.y=s.baseY;s.root.updateMatrixWorld(true);}
}
const stats={frames:0,offsetMm:0,fitted:{},sole:{},turned:{},mirrored:{},patched:{},skipped:{},personaSkinMoved:0,installs:0,errors:0,lastError:null};
const heroOf=root=>{const m=/^r1305-([a-z]+)-3d-model$/.exec(root?.name||'');return m?m[1]:null;};
// 페르소나 메시는 뼈대와 앞뒤가 반대(얼굴·발끝이 뼈대 -Z, 다른 8명은 +Z)라 게임에서 뒤로 걷고 공격도 등 뒤로 나갔다.
// → 모델을 Y 축으로 180° 돌려 얼굴을 이동 방향에 맞추고, 그 모델의 모든 클립(대기·걷기·공격)을 앞뒤 거울로 바꾼다.
const REVERSED=new Set(['persona']);
function patchClip(T,root,clip){
 const id=heroOf(root);
 if(!id||!(HEROES.includes(id)||id==='hwando')||!clip?.name||clip.userData?.r1310)return false;
 const special=SKIP.has(id)||id==='hwando';
 if(special&&clip.name!=='Walk')return false;
 const rest=restOf(root),M=maker(T),rev=REVERSED.has(id);
 if(!['Pelvis','Thigh_L','Thigh_R','Shin_L','Shin_R','Arm_L','Arm_R'].every(n=>rest[n]))return false;
 if(rev&&!root.userData.r1310Turned){root.rotation.y+=Math.PI;root.userData.r1310Turned=true;stats.turned[id]=true;}
 if(clip.name!=='Walk'){
  if(!rev)return false;
  let n=0;for(const t of clip.tracks)if(M.mirrorTrack(rest,t))n++;
  clip.userData={...(clip.userData||{}),r1310:REV+'-mirror'};stats.mirrored[id]=(stats.mirrored[id]||[]).concat(clip.name+':'+n);return n>0;
 }
 if(id==='persona'&&!root.userData.r1310Skin){stats.personaSkinMoved+=fixPersonaSkin(T,root);root.userData.r1310Skin=true;}
 const rig=fitFeet(T,root,id,rest,M);
 if(special&&!rig){stats.skipped[id]=(stats.skipped[id]||0)+1;return false;}
 const sole=rig?rig.probes:soleOf(T,root,rest);stats.sole[id]=sole?sole.length:0;
 const tracks=rig?strideTracks(T,M,rest,rig,clip.duration,special,rev):M.build(rest,clip.duration,sole,rev);
 const keep=clip.tracks.filter(t=>!tracks.some(n=>n.name===t.name));
 if(rig)rig.run=new T.AnimationClip('SW31_Run',clip.duration,keep.concat(strideTracks(T,M,rest,rig,clip.duration,special,rev,true)));
 clip.tracks=keep.concat(tracks);clip.userData={...(clip.userData||{}),r1310:REV};
 stats.patched[id]=(stats.patched[id]||0)+1;return true;
}
// 원래 속도 입력은 벽에 막혀도 남는다. 실제 이동 거리로 한 주기(두 걸음)를 잰다.
// 빠른 이동은 초당 2.3주기까지만 허용한다. 순간이동·교체·시간 역행은 이어 걷지 않는다.
function advance(s,walk,now){
 const g=s.root.parent;
 if(!Number.isFinite(now)||!g?.visible||!(g.scale.x>0))return;
 const x=g.position.x,z=g.position.z,dt=now-s.when;
 const d=Math.hypot(x-s.x,z-s.z)/g.scale.x;
 s.when=now;s.x=x;s.z=z;
 if(!walk.enabled){s.phase=null;s.mix=0;return;}
 if(s.phase==null||!(dt>=0&&dt<=.16)||!(d<=1.8)){s.phase=walk.time;s.mix=0;return;}
 const seconds=walk.getClip().duration;
 if(dt>0&&s.run){
  const target=Math.max(0,Math.min(1,(d/dt-1.8)/4.7));
  s.mix+=(target-s.mix)*(1-Math.exp(-dt*18));
 }
 const length=2*s.step+(RUN_LENGTH-2*s.step)*(s.mix||0);
 s.phase=(s.phase+seconds*Math.min(d/length,2.3*dt))%seconds;
 walk.time=s.phase;
}
// 기존 clipAction 연결점에서 실제 조작 영웅의 mixer 하나만 동기화한다.
// 몹·타인·소환수의 update 나 다른 영웅의 클립 시각에는 관여하지 않는다.
function syncStride(mixer,walk,root,base){
 const s=rigs.get(root);
 if(!s||s.linked||mixer.getRoot()!==root)return;
 const update=mixer.update,run=base.call(mixer,s.run).play();
 run.enabled=false;
 mixer.update=function(dt){
  run.enabled=false;s.flight=0;
  if(dt!==0||typeof time!=='number')return update.call(this,dt);
  advance(s,walk,time);s.footwork?.plan(walk,time);
  if(!walk.enabled||!(s.mix>.001))return update.call(this,dt);
  // 질주 중 양발이 교차하는 짧은 체공 구간에는 발을 바닥으로 끌어내리지 않는다.
  const weight=walk.weight,phase=(s.footwork&&s.phase!=null?s.phase:walk.time)/walk.getClip().duration;
  const support=Math.abs(wrap(2*(phase-.22)+.5)-.5)*.5;
  const takeoff=s.footwork?smooth((s.mix-.10)/.65):smooth((s.mix-.35)/.65);
  s.flight=.037*weight*takeoff*smooth((support-.056)/.14)*(s.footwork?.braking()??1);
  // 이륙·착지의 처음 12mm는 유지하고 체공 정점을 16mm 이내로 낮춘다.
  // 디딤 판정(10mm)을 지날 때 속도가 이어져 양발이 바닥에 붙지 않는다.
  if(s.footwork&&s.flight>.012)s.flight=.012+.004*(1-Math.exp((.012-s.flight)/.004));
  run.enabled=true;run.time=walk.time;run.weight=weight*s.mix;
  walk.weight=weight*(1-s.mix);
  try{return update.call(this,dt);}
  finally{walk.weight=weight;run.enabled=false;}
 };
 s.linked=true;
}
function install(T){
 const P=T?.AnimationMixer?.prototype;if(!P||P.__r1310)return false;
 const base=P.clipAction;
 P.clipAction=function(clip,root,blend){
  try{const r=root||this.getRoot?.();if(clip?.isAnimationClip||clip?.tracks)patchClip(T,r,clip);}catch(e){stats.errors++;stats.lastError=String(e?.message||e);}
  const act=base.call(this,clip,root,blend);
  if(clip?.name?.startsWith('Attack')){
   const rig=rigs.get(root||this.getRoot?.());
   if(rig?.footwork)rig.attack=act;
  }
  if(clip?.name==='Walk'&&act)syncStride(this,act,root||this.getRoot?.(),base);
  return act;
 };
 Object.defineProperty(P,'__r1310',{value:true});stats.installs++;return true;
}
let done=false;
function poll(){
 if(done)return;
 try{const T=host.__STORYWORLD_PHASE1__?.controller?.state?.three?.T;if(T){install(T);done=true;return;}}catch(_){}
 if(typeof host.requestAnimationFrame==='function')host.requestAnimationFrame(poll);
}
if(typeof host.requestAnimationFrame==='function')poll();
host[API]=Object.freeze({revision:REV,heroes:HEROES.slice(),skip:()=>[...SKIP],pose,maker,restOf,fixPersonaSkin,soleOf,patchClip,install,ground,restoreGround,advance,inspect:()=>({revision:REV,installed:done,...JSON.parse(JSON.stringify(stats))})});
})();
