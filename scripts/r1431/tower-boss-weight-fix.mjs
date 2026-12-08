// R1431c — Dots 탑 보스 GLB(SW-TOWER02) 늘어남 손질 도구. Blender 없이 node 만으로 돈다(결과는 입력이 같으면 늘 같다).
//
// 원인(실측): 몸 메시(허깅페이스 생성본 한 덩어리)에 Dots 뼈대를 붙일 때 가중치가 '뼈까지 거리'로만 매겨져, 표면에서 이웃인 정점끼리 가중치가 크게 뛴다
//  (예: 골반 .91 ↔ 허벅지 .45/정강이 .45, 옷자락 뼈 Tail·Coat·TrailingRoot ↔ 다리·몸통). 뼈가 움직이면 그 경계의 삼각형이 길게 끌려 늘어난다.
//  늘어나는 변은 16종 모두 몸 메시 한 장에만 있고(소품 메시 0), 뼈의 자리·크기 키는 Root 말고는 없다.
// 손질 (a): 늘어나는 변(키의 1% 넘게·두 배 넘게 늘거나, 키의 3% 넘게 느는 변)의 두 끝과 그 이웃 한 겹만 골라 가중치를 이웃 평균으로 편다(라플라스, 한 번에 6걸음).
//  다시 재서 기준 안(목표 slab .2%·p99.9 .03 — 판정 기준 .6%·.05 보다 빡빡하게)에 들 때까지 최대 80번. 같은 자리 정점은 한 묶음(이음매가 안 벌어지게).
//  정점 자리·면·UV·재질·뼈대는 건드리지 않는다. JOINTS_0/WEIGHTS_0 값만 제자리에서 바꾼다(가중치 합 1 → 쉬는 자세 모양은 원본과 같다).
// 손질 (b): 팔·집게가 몸통·의자에 붙어 생성된 두 종(B20·B23)은 (a)만으로 기준을 못 넘어, 그 팔 뼈들의 회전 키를 쉬는 자세 쪽으로 줄인다(q' = slerp(쉼, q, 배율)).
// 판정은 이 도구가 아니라 r96/qa/r1339/stretch-check.mjs 의 measure()(r96/qa/r1431/r1431-cpu-check.cjs ⑯)가 한다.
//
// node scripts/r1431/tower-boss-weight-fix.mjs <Dots 원본 GLB 폴더> <출력 폴더> [B01,B04,…]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// 손질 표: [번호, 원본 파일, (b) 회전 줄일 뼈=배율]
export const RECIPE=[['B01','SW-TOWER02-B01_GoblinChieftain.glb',null],['B04','SW-TOWER02-B04_Arbelia.glb',null],['B06','SW-TOWER02-B06_BoyMammon.glb',null],['B07','SW-TOWER02-B07_CompanionRevenant.glb',null],
 ['B08','SW-TOWER02-B08_ShadowCourier.glb',null],['B10','SW-TOWER02-B10_RuinHeart.glb',null],['B13','SW-TOWER02-B13_WarRegistrar.glb',null],['B14','SW-TOWER02-B14_MercyProctor.glb',null],
 ['B15','SW-TOWER02-B15_FirstCommandBlight.glb',null],['B16','SW-TOWER02-B16_SignalDevourer.glb',null],['B17','SW-TOWER02-B17_CoreBearer.glb',null],['B18','SW-TOWER02-B18_BladeEffigy.glb',null],
 ['B19','SW-TOWER02-B19_WrongwayWitness.glb',null],['B20','SW-TOWER02-B20_TestimonySeal.glb',{Arm_L:.4,Arm_R:.4,Forearm_L:.4,Forearm_R:.4,Claw_L:.4,Claw_R:.4}],
 ['B21','SW-TOWER02-B21_RooftopKeeper.glb',null],['B23','SW-TOWER02-B23_IncubatorThrone.glb',{Shoulder_L:.5,Shoulder_R:.5,Wrist_L:.5,Wrist_R:.5}]];
const SLAB_T=.2,P999_T=.03,ROUNDS=80,ITERS=6,RING=1;
function readGlb(src){const b=Buffer.isBuffer(src)?src:fs.readFileSync(src);const jn=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+jn));const bo=20+jn,binOff=bo+8,binLen=b.readUInt32LE(bo);
 const NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},CS={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};
 const loc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n=NC[a.type],cs=CS[a.componentType];return {a,n,cs,stride:v.byteStride||cs*n,off:binOff+(v.byteOffset||0)+(a.byteOffset||0)};};
 const acc=i=>{const {a,n,cs,stride,off}=loc(i),out=new Float64Array(a.count*n);const rd={5120:o=>b.readInt8(o),5121:o=>b.readUInt8(o),5122:o=>b.readInt16LE(o),5123:o=>b.readUInt16LE(o),5125:o=>b.readUInt32LE(o),5126:o=>b.readFloatLE(o)}[a.componentType];
  const nz=a.normalized?{5121:x=>x/255,5123:x=>x/65535}[a.componentType]:x=>x;for(let k=0;k<a.count;k++)for(let c=0;c<n;c++)out[k*n+c]=nz(rd(off+k*stride+c*cs));return {n,a:out};};
 return {b,j,acc,loc,binOff,binLen,jsonLen:jn};}
const mul=(A,B)=>{const C=new Float64Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=A[k*4+r]*B[c*4+k];C[c*4+r]=s;}return C;};
const trs=(t,q,s)=>{const [x,y,z,w]=q;const M=new Float64Array(16);
 M[0]=(1-2*(y*y+z*z))*s[0];M[1]=2*(x*y+z*w)*s[0];M[2]=2*(x*z-y*w)*s[0];M[4]=2*(x*y-z*w)*s[1];M[5]=(1-2*(x*x+z*z))*s[1];M[6]=2*(y*z+x*w)*s[1];
 M[8]=2*(x*z+y*w)*s[2];M[9]=2*(y*z-x*w)*s[2];M[10]=(1-2*(x*x+y*y))*s[2];M[12]=t[0];M[13]=t[1];M[14]=t[2];M[15]=1;return M;};
const slerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];const bb=d<0?b.map(x=>-x):b;d=Math.abs(d);let k0=1-t,k1=t;if(d<0.9995){const th=Math.acos(d),s=Math.sin(th);k0=Math.sin((1-t)*th)/s;k1=Math.sin(t*th)/s;}
 const r=a.map((x,i)=>x*k0+bb[i]*k1),l=Math.hypot(...r);return r.map(x=>x/l);};
function model(file){const G=readGlb(file),{j,acc}=G;const skin=j.skins[0];
 const meshNodes=j.nodes.map((n,i)=>i).filter(i=>j.nodes[i].mesh!==undefined&&j.nodes[i].skin!==undefined);
 const parent=new Int32Array(j.nodes.length).fill(-1);j.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>{parent[c]=i;}));
 const base=j.nodes.map(n=>({t:n.translation||[0,0,0],r:n.rotation||[0,0,0,1],s:n.scale||[1,1,1],m:n.matrix}));
 const ibm=acc(skin.inverseBindMatrices).a;const prims=[];
 for(const ni of meshNodes)j.meshes[j.nodes[ni].mesh].primitives.forEach((p,pi)=>{const P=acc(p.attributes.POSITION).a,J=acc(p.attributes.JOINTS_0).a,W=acc(p.attributes.WEIGHTS_0).a;const nv=P.length/3;let I;if(p.indices!==undefined)I=acc(p.indices).a;else{I=new Float64Array(nv);for(let k=0;k<nv;k++)I[k]=k;}
  const es=new Set(),E=[];for(let k=0;k+2<I.length;k+=3)for(const [a,b] of [[I[k],I[k+1]],[I[k+1],I[k+2]],[I[k+2],I[k]]]){const key=a<b?a*4194304+b:b*4194304+a;if(!es.has(key)){es.add(key);E.push(a<b?a:b,a<b?b:a);}}
  prims.push({P,J,W,nv,I,E:Int32Array.from(E),node:ni,name:j.nodes[ni].name,mesh:j.nodes[ni].mesh,pi,jAcc:p.attributes.JOINTS_0,wAcc:p.attributes.WEIGHTS_0,pAcc:p.attributes.POSITION});});
 const world=pose=>{const Wm=new Array(j.nodes.length);const get=i=>{if(Wm[i])return Wm[i];const b=pose[i];const L=b.m?Float64Array.from(b.m):trs(b.t,b.r,b.s);return (Wm[i]=parent[i]<0?L:mul(get(parent[i]),L));};for(let i=0;i<j.nodes.length;i++)get(i);return Wm;};
 const jm=pose=>{const Wm=world(pose);return skin.joints.map((ji,k)=>mul(Wm[ji],ibm.subarray(k*16,k*16+16)));};
 const skinned=pose=>{const JM=jm(pose);return prims.map(pr=>{const out=new Float64Array(pr.nv*3);for(let v=0;v<pr.nv;v++){const x=pr.P[v*3],y=pr.P[v*3+1],z=pr.P[v*3+2];let ox=0,oy=0,oz=0,ws=0;
   for(let c=0;c<4;c++){const w=pr.W[v*4+c];if(!w)continue;const M=JM[pr.J[v*4+c]];ws+=w;ox+=w*(M[0]*x+M[4]*y+M[8]*z+M[12]);oy+=w*(M[1]*x+M[5]*y+M[9]*z+M[13]);oz+=w*(M[2]*x+M[6]*y+M[10]*z+M[14]);}
   if(ws>0){ox/=ws;oy/=ws;oz/=ws;}out[v*3]=ox;out[v*3+1]=oy;out[v*3+2]=oz;}return out;});};
 const samp=an=>an.samplers.map(s=>({inp:acc(s.input).a,out:acc(s.output),interp:s.interpolation||'LINEAR'}));
 const poses=[];// 모든 클립 8 순간
 for(const an of j.animations||[]){let t1=0;const S=samp(an);for(const s of S)t1=Math.max(t1,s.inp[s.inp.length-1]);if(/^death/i.test(an.name))t1*=0.5;
  for(let si=0;si<8;si++){const t=t1*si/7,pose=base.map(b=>({...b}));
   for(const ch of an.channels){const sm=S[ch.sampler],n=ch.target.node,pth=ch.target.path;if(pth==='weights')continue;const inp=sm.inp,o=sm.out,w=o.n,cubic=sm.interp==='CUBICSPLINE';let k=0;while(k<inp.length-1&&inp[k+1]<=t)k++;
    const val=idx=>{const off=cubic?(idx*3+1)*w:idx*w;return Array.from(o.a.subarray(off,off+w));};let v;if(k>=inp.length-1||sm.interp==='STEP'||t<=inp[0])v=val(t<=inp[0]?0:k);else{const f=(t-inp[k])/(inp[k+1]-inp[k]),a=val(k),b=val(k+1);v=pth==='rotation'?slerp(a,b,f):a.map((x,i)=>x+(b[i]-x)*f);}
    pose[n]={...pose[n],m:undefined,[pth==='translation'?'t':pth==='rotation'?'r':'s']:v};}
   poses.push({clip:an.name,si,t,pose});}}
 const rest=skinned(base);let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];for(const r of rest)for(let k=0;k<r.length;k+=3)for(let c=0;c<3;c++){mn[c]=Math.min(mn[c],r[k+c]);mx[c]=Math.max(mx[c],r[k+c]);}
 const H=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
 const len=(Q,E)=>{const L=new Float64Array(E.length/2);for(let k=0;k<L.length;k++){const a=E[2*k]*3,b=E[2*k+1]*3;L[k]=Math.hypot(Q[a]-Q[b],Q[a+1]-Q[b+1],Q[a+2]-Q[b+2]);}return L;};
 return {G,j,skin,prims,base,poses,rest,H,mn,mx,skinned,jm,len,jointNames:skin.joints.map(i=>j.nodes[i].name)};}

// (b) 뼈 회전 줄이기 — GLB 바이트를 돌려준다
function damp(buf,want){const G=readGlb(buf),{j}=G;const out=Buffer.from(G.b);const done=new Map();for(const k of Object.keys(want))if(!j.nodes.some(nd=>nd.name===k))throw Error('뼈 없음 '+k);
 for(const an of j.animations)for(const ch of an.channels){const nd=j.nodes[ch.target.node];if(ch.target.path!=='rotation'||!(nd.name in want))continue;const s=an.samplers[ch.sampler];if((s.interpolation||'LINEAR')==='CUBICSPLINE')throw Error('CUBICSPLINE 미지원');
  if(done.has(s.output)){if(done.get(s.output)!==nd.name)throw Error('회전 키를 다른 뼈와 같이 씀');continue;}done.set(s.output,nd.name);
  const l=G.loc(s.output);if(l.a.componentType!==5126)throw Error('회전 키 형식');const rest=nd.rotation||[0,0,0,1],f=want[nd.name];
  for(let k=0;k<l.a.count;k++){const o=l.off+k*l.stride,q=[0,1,2,3].map(c=>out.readFloatLE(o+c*4)),r=slerp(rest,q,f);r.forEach((x,c)=>out.writeFloatLE(x,o+c*4));}}
 return out;}

// (a) 가중치 고르게 펴기 — GLB 바이트와 수치를 돌려준다
function smooth(buf){const M=model(buf),{prims,poses,rest,H,G,skin}=M,NJ=skin.joints.length;
// 같은 자리 정점 묶기(모든 조각에 걸쳐) — 이음매가 벌어지지 않게 같은 가중치를 준다
const q=H*1e-5,key=new Map(),wid=prims.map(p=>new Int32Array(p.nv));let NW=0;const WP=[];
prims.forEach((p,i)=>{const r=rest[i];for(let v=0;v<p.nv;v++){const k=Math.round(r[v*3]/q)+','+Math.round(r[v*3+1]/q)+','+Math.round(r[v*3+2]/q);let id=key.get(k);if(id===undefined){id=NW++;key.set(k,id);WP.push(p.P[v*3],p.P[v*3+1],p.P[v*3+2]);}wid[i][v]=id;}});
// 주의: 묶음 대표 자리는 메시 공간(POSITION) — 모든 조각이 같은 스킨·같은 공간일 때만 맞다(검사: 쉬는 자세 = POSITION 인지)
const W=new Float64Array(NW*NJ),cnt=new Float64Array(NW);
prims.forEach((p,i)=>{for(let v=0;v<p.nv;v++){const id=wid[i][v];cnt[id]++;let s=0;for(let c=0;c<4;c++)s+=p.W[v*4+c];for(let c=0;c<4;c++)if(p.W[v*4+c])W[id*NJ+p.J[v*4+c]]+=p.W[v*4+c]/s;}});
for(let id=0;id<NW;id++)for(let k=0;k<NJ;k++)W[id*NJ+k]/=cnt[id];
const W0=W.slice();
// 변(묶은 정점 번호)·이웃
const eset=new Set(),E=[];prims.forEach((p,i)=>{for(let k=0;k<p.E.length;k+=2){let a=wid[i][p.E[k]],b=wid[i][p.E[k+1]];if(a===b)continue;if(a>b)[a,b]=[b,a];const kk=a*NW+b;if(!eset.has(kk)){eset.add(kk);E.push(a,b);}}});
const NE=E.length/2,deg=new Int32Array(NW);for(let k=0;k<E.length;k++)deg[E[k]]++;const off=new Int32Array(NW+1);for(let i=0;i<NW;i++)off[i+1]=off[i]+deg[i];const adj=new Int32Array(off[NW]),fill=new Int32Array(NW);
for(let k=0;k<NE;k++){const a=E[2*k],b=E[2*k+1];adj[off[a]+fill[a]++]=b;adj[off[b]+fill[b]++]=a;}
const JMs=poses.map(ps=>M.jm(ps.pose)),restJM=M.jm(M.base);
const pos=(JM,out)=>{for(let v=0;v<NW;v++){const x=WP[v*3],y=WP[v*3+1],z=WP[v*3+2];let ox=0,oy=0,oz=0;for(let k=0;k<NJ;k++){const w=W[v*NJ+k];if(!w)continue;const m=JM[k];ox+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);oy+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);oz+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);}out[v*3]=ox;out[v*3+1]=oy;out[v*3+2]=oz;}};
const Q0=new Float64Array(NW*3);pos(restJM,Q0);const L0=new Float64Array(NE);for(let k=0;k<NE;k++){const a=E[2*k]*3,b=E[2*k+1]*3;L0[k]=Math.hypot(Q0[a]-Q0[b],Q0[a+1]-Q0[b+1],Q0[a+2]-Q0[b+2]);}
const Q=new Float64Array(NW*3);const clipNames=[...new Set(poses.map(p=>p.clip))];
function measure(mark){const st={};for(const c of clipNames)st[c]={slab:0,n:0,d:[]};
 poses.forEach((ps,pi)=>{pos(JMs[pi],Q);const s=st[ps.clip];for(let k=0;k<NE;k++){const a=E[2*k]*3,b=E[2*k+1]*3;const L=Math.hypot(Q[a]-Q[b],Q[a+1]-Q[b+1],Q[a+2]-Q[b+2]),d=(L-L0[k])/H;s.n++;const sl=d>0.01&&L>2*L0[k];if(sl)s.slab++;s.d.push(d);if(mark&&(sl||d>P999_T)){mark[E[2*k]]=1;mark[E[2*k+1]]=1;}}});
 let slab=0,p999=0;for(const c of clipNames){const s=st[c];s.d.sort((a,b)=>a-b);slab=Math.max(slab,s.slab/s.n*100);p999=Math.max(p999,s.d[Math.floor(s.d.length*0.999)]);}return {slab,p999};}
const touched=new Uint8Array(NW);let r0=measure(null),r=r0,round=0;const tmp=new Float64Array(NJ);
for(;round<ROUNDS;round++){const mark=new Uint8Array(NW);r=measure(mark);if(r.slab<=SLAB_T&&r.p999<=P999_T)break;
 for(let g=0;g<RING;g++){const add=[];for(let v=0;v<NW;v++)if(mark[v])for(let k=off[v];k<off[v+1];k++)if(!mark[adj[k]])add.push(adj[k]);for(const v of add)mark[v]=1;}
 const list=[];for(let v=0;v<NW;v++)if(mark[v]){list.push(v);touched[v]=1;}
 for(let it=0;it<ITERS;it++){const nw=new Float64Array(list.length*NJ);list.forEach((v,li)=>{const n=off[v+1]-off[v];if(!n){for(let k=0;k<NJ;k++)nw[li*NJ+k]=W[v*NJ+k];return;}tmp.fill(0);for(let a=off[v];a<off[v+1];a++){const u=adj[a]*NJ;for(let k=0;k<NJ;k++)tmp[k]+=W[u+k];}for(let k=0;k<NJ;k++)nw[li*NJ+k]=.5*W[v*NJ+k]+.5*tmp[k]/n;});
  list.forEach((v,li)=>{for(let k=0;k<NJ;k++)W[v*NJ+k]=nw[li*NJ+k];});}}
// 정점마다 큰 것 4개로 되쓰기(바뀐 정점만)
const out=Buffer.from(G.b);let changed=0,total=0;const idx=Array.from({length:NJ},(_,k)=>k);
prims.forEach((p,i)=>{const jl=G.loc(p.jAcc),wl=G.loc(p.wAcc);if(jl.a.componentType!==5121||wl.a.componentType!==5126)throw Error('가중치 형식이 다름(JOINTS u8·WEIGHTS f32 만)');
 for(let v=0;v<p.nv;v++){total++;const id=wid[i][v];if(!touched[id])continue;let dif=0;for(let k=0;k<NJ;k++)dif=Math.max(dif,Math.abs(W[id*NJ+k]-W0[id*NJ+k]));if(dif<1e-4)continue;changed++;
  const top=idx.slice().sort((a,b)=>W[id*NJ+b]-W[id*NJ+a]).slice(0,4);let s=0;for(const k of top)s+=W[id*NJ+k];
  top.forEach((k,c)=>{const w=W[id*NJ+k]/s;out.writeUInt8(w>0?k:0,jl.off+v*jl.stride+c);out.writeFloatLE(w>0?w:0,wl.off+v*wl.stride+c*4);});}});
return {out,info:{rounds:round,before:{slab:+r0.slab.toFixed(3),p999:+r0.p999.toFixed(4)},loop:{slab:+r.slab.toFixed(3),p999:+r.p999.toFixed(4)},changedVerts:changed,totalVerts:total,pct:+(changed/total*100).toFixed(1)}};}

if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname)){
 const [src,dst,only]=process.argv.slice(2);if(!src||!dst){console.error('node scripts/r1431/tower-boss-weight-fix.mjs <원본 폴더> <출력 폴더> [B01,B04,…]');process.exit(2);}
 fs.mkdirSync(dst,{recursive:true});const pick=only?only.split(','):null,sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 for(const [b,file,dm] of RECIPE){if(pick&&!pick.includes(b))continue;let buf=fs.readFileSync(path.join(src,file));const srcSha=sha(buf);if(dm)buf=damp(buf,dm);const {out,info}=smooth(buf);const name=file.replace(/\.glb$/,'_wfix.glb');
  if(out.length!==buf.length)throw Error('크기가 달라짐');fs.writeFileSync(path.join(dst,name),out);console.log(JSON.stringify({b,file:name,srcSha,sha:sha(out),bytes:out.length,damp:dm,...info}));}}
