// walkfix.mjs 모델.glb 나갈.glb walkS,walkF,walkB : 걷기에서 다리 관절이 한 칸 사이에 툭 꺾였다 돌아오는 것과 뜬 발이 옆으로 튀는 것을 편다.
//  디딘 발의 자리는 그대로 두고, 뜬 발의 옆자리는 뗀 자리에서 디딜 자리까지 곧게 잇는다. 무릎은 두 마디 역산으로 다시 맞춘다.
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';const req=createRequire((process.env.GT||'/tmp/gt')+'/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const T=await import(pathToFileURL(process.env.THREE||'/tmp/wtF/r96/hospital-three-pc/site/vendor/three/build/three.module.js').href);
const [src,out,names]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),d=await io.read(src),R=d.getRoot();
const O=new Map();for(const n of R.listNodes()){const o=new T.Object3D();o.name=n.getName();o.position.fromArray(n.getTranslation());o.quaternion.fromArray(n.getRotation());o.scale.fromArray(n.getScale());O.set(n,o);}for(const n of R.listNodes())for(const c of n.listChildren())O.get(n).add(O.get(c));const by=k=>[...O.values()].find(o=>o.name===k),root=O.get(R.listScenes()[0].listChildren()[0]);
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
for(const name of names.split(',')){const A=R.listAnimations().find(m=>m.getName()===name),ch=A.listChannels(),D=Math.max(...ch.map(c=>{const t=c.getSampler().getInput().getArray();return t[t.length-1];})),N=Math.round(D*30)+1,n=N-1;
 const el=(c,x)=>{const s=c.getSampler(),t=s.getInput().getArray(),o=s.getOutput();let i=0;while(i<t.length-2&&t[i+1]<=x+1e-6)i++;const u=t.length<2?0:Math.max(0,Math.min(1,(x-t[i])/(t[i+1]-t[i]))),a=o.getElement(i,[]),b=t.length<2?a:o.getElement(i+1,[]);if(a.length===4)return new T.Quaternion(...a).normalize().slerp(new T.Quaternion(...b).normalize(),u).toArray();return a.map((v,j)=>v+(b[j]-v)*u);};
 const pose=i=>{for(const c of ch){const o=O.get(c.getTargetNode()),v=el(c,i/n*D);c.getTargetPath()==='rotation'?o.quaternion.fromArray(v):c.getTargetPath()==='translation'?o.position.fromArray(v):0;}root.updateMatrixWorld(true);},w=o=>o.getWorldPosition(V()),wq=o=>o.getWorldQuaternion(Q());
 // 돌고 도는 한 바퀴를 고르게 편다
 const blur=(a,s)=>a.map((_,i)=>{let z=0,m=0;for(let k=-8;k<=8;k++){const g=Math.exp(-k*k/2/s/s);z+=a[((i+k)%n+n)%n]*g;m+=g;}return z/m;}),bq=(a,s)=>a.map((q,i)=>{const o=[0,0,0,0];for(let k=-8;k<=8;k++){const g=Math.exp(-k*k/2/s/s),p=a[((i+k)%n+n)%n],f=p.dot(q)<0?-1:1;p.toArray().forEach((v,j)=>o[j]+=v*g*f);}return new T.Quaternion(...o).normalize();});
 const res=new Map();
 for(const S of ['L','R']){const th=by('th'+S),sh=by('sh'+S),ft=by('ft'+S);if(!th||!sh||!ft)continue;const P=[],KP=[],THW=[],SHW=[],FW=[];for(let i=0;i<n;i++){pose(i);P.push(w(ft));KP.push(w(sh));THW.push(wq(th));SHW.push(wq(sh));FW.push(wq(ft));}
  const lo=Math.min(...P.map(p=>p.y)),air=P.map(p=>p.y>lo+.022),g=blur(air.map(x=>+x),.8);
  // 뜬 구간(가장 긴 한 덩이)
  let s0=0,len=0;for(let i=0;i<n;i++)if(air[i]&&!air[(i-1+n)%n]){let k=0;while(k<n&&air[(i+k)%n])k++;if(k>len){len=k;s0=i;}}
  const Y=P.map(p=>p.clone()),sx=blur(P.map(p=>p.x),1.1),sy=blur(P.map(p=>p.y),1.1);if(len>2){const a=P[(s0-1+n)%n].z,b=P[(s0+len)%n].z;for(let k=0;k<len;k++){const i=(s0+k)%n,z=a+(b-a)*ss((k+1)/(len+1)),m=ss(Math.min(k+1,len-k)/2.5);Y[i].set(P[i].x+(sx[i]-P[i].x)*m,Math.max(lo,P[i].y+(sy[i]-P[i].y)*m),z);}}
  // 무릎 길을 고르게 펴고(옆자리는 더 넓게), 두 마디 길이를 지키는 원 위에서 그 쪽을 보게 한다. 마디의 비틀림은 제 것을 편 값
  const kx=blur(KP.map(p=>p.x),1.2),ky=blur(KP.map(p=>p.y),1.2),kz=blur(KP.map(p=>p.z),2.6),TW=bq(THW,1.3),SW=bq(SHW,1.3),FW2=bq(FW,1.2);
  const o=[[],[],[]];for(let i=0;i<n;i++){pose(i);const H=w(th),a=H.distanceTo(w(sh)),b=w(sh).distanceTo(w(ft)),e=Y[i].clone().sub(H),t=Math.min(a+b-1e-4,e.length());e.normalize();const h=(a*a-b*b+t*t)/(2*t),r=Math.sqrt(Math.max(0,a*a-h*h)),k9=new T.Vector3(kx[i],ky[i],kz[i]).sub(H);k9.addScaledVector(e,-k9.dot(e)).normalize();const K=H.clone().addScaledVector(e,h).addScaledVector(k9,r);
   set(th,TW[i]);turn(th,Q().setFromUnitVectors(w(sh).sub(H).normalize(),K.clone().sub(H).normalize()));set(sh,SW[i]);turn(sh,Q().setFromUnitVectors(w(ft).sub(w(sh)).normalize(),Y[i].clone().sub(w(sh)).normalize()));
   const p=wq(ft.parent).invert(),W=FW[i].clone().slerp(FW2[i],Math.min(1,g[i]*1.2));ft.quaternion.copy(p.multiply(W));root.updateMatrixWorld(true);o[0].push(th.quaternion.clone());o[1].push(sh.quaternion.clone());o[2].push(ft.quaternion.clone());}
  [['th',0],['sh',1],['ft',2]].forEach(([k,j])=>res.set(k+S,o[j]));}
 function set(b,q){b.quaternion.copy(wq(b.parent).invert().multiply(q)).normalize();root.updateMatrixWorld(true);}
 function turn(b,q){const p=wq(b.parent),pi=p.clone().invert();b.quaternion.premultiply(pi.multiply(q).multiply(p)).normalize();root.updateMatrixWorld(true);}
 const buf=R.listBuffers()[0],even=ch.map(c=>c.getSampler().getInput()).find(t=>t.getCount()===N)||d.createAccessor().setType('SCALAR').setBuffer(buf).setArray(Float32Array.from({length:N},(_,i)=>i/n*D));
 for(const [k,a] of res){const v=new Int16Array(N*4);let last=null;for(let i=0;i<N;i++){const q=a[i%n];if(last&&last.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);last=q.clone();q.toArray().forEach((x,j)=>v[i*4+j]=Math.round(Math.max(-1,Math.min(1,x))*32767));}
  const c=ch.find(c=>c.getTargetNode().getName()===k&&c.getTargetPath()==='rotation');const s=d.createAnimationSampler().setInterpolation('LINEAR').setInput(even).setOutput(d.createAccessor().setType('VEC4').setNormalized(true).setBuffer(buf).setArray(v));A.addSampler(s);c.setSampler(s);}
 console.log(name,'칸',N,[...res.keys()].join(' '));}
for(const A of R.listAnimations()){const used=new Set(A.listChannels().map(c=>c.getSampler()));for(const s of A.listSamplers())if(!used.has(s))s.dispose();}
for(const a of R.listAccessors())if(a.listParents().filter(p=>p.propertyType!=='Root').length===0)a.dispose();
await io.write(out,d);
