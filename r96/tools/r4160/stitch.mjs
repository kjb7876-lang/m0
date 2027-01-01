// stitch.mjs 모델.glb 새모델.glb greet,form1,form2,kneel,hit : 선 자세와 어긋난 채 시작하거나 끝나는 동작(다리가 한 장면에 튀는 것)을 첫·끝 .27초에 걸쳐 선 자세(idle 첫 칸)에 잇는다(R4468). poseclip 앞
import {createRequire} from 'node:module';const req=createRequire(process.env.GT||'/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const [src,out,names]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),a=await io.read(src),R=a.getRoot(),buf=R.listBuffers()[0],A=Object.fromEntries(R.listAnimations().map(x=>[x.getName(),x]));
const LEN=.27,w=u=>{u=Math.max(0,Math.min(1,u/LEN));return 1-u*u*(3-2*u);};
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],inv=q=>[-q[0],-q[1],-q[2],q[3]],unit=q=>{const l=Math.hypot(...q);return q.map(x=>x/l);};
const pow=(q,k)=>{if(q[3]<0)q=q.map(x=>-x);const th=Math.acos(Math.min(1,q[3])),s=Math.sin(th);if(s<1e-5)return [0,0,0,1];const m=Math.sin(th*k)/s;return [q[0]*m,q[1]*m,q[2]*m,Math.cos(th*k)];};
const lerp=(p,q,u)=>{const s=p.length===4&&p.reduce((x,y,i)=>x+y*q[i],0)<0?-1:1,v=p.map((x,i)=>x*(1-u)+s*q[i]*u);return p.length===4?unit(v):v;};
for(const n of names.split(','))for(const v of 'SFB'){const m=A[n+v],I0=A['idle'+v];if(!m||!I0)continue;const C=m.listChannels(),end=Math.max(...C.map(h=>h.getSampler().getInput().getArray().at(-1))),N=Math.round(end*30),T=Float32Array.from({length:N+1},(_,i)=>i/30),did=[];
 for(const h of C){const b=h.getTargetNode().getName(),p=h.getTargetPath();if(p==='scale')continue;const i0=I0.listChannels().find(c=>c.getTargetNode().getName()===b&&c.getTargetPath()===p);if(!i0)continue;
  const s=h.getSampler(),I=s.getInput().getArray(),o=s.getOutput(),at=t=>{let i=0;while(i<I.length-2&&t>=I[i+1]-1e-6)i++;return I.length<2?o.getElement(0,[]):lerp(o.getElement(i,[]),o.getElement(i+1,[]),Math.max(0,Math.min(1,(t-I[i])/(I[i+1]-I[i]))));},z=i0.getSampler().getOutput().getElement(0,[]),f=at(0),l=at(end);
  let g,far;if(p==='rotation'){const d=q=>mul(unit(z),inv(unit(q))),D0=d(f),D1=d(l),ang=q=>2*Math.acos(Math.min(1,Math.abs(q[3])))*180/Math.PI;far=Math.max(ang(D0),ang(D1));g=(q,t)=>mul(pow(D0,w(t)),mul(pow(D1,w(end-t)),q));}
  else{const D0=z.map((x,i)=>x-f[i]),D1=z.map((x,i)=>x-l[i]);far=Math.max(Math.hypot(...D0),Math.hypot(...D1))*100;g=(q,t)=>q.map((x,i)=>x+D0[i]*w(t)+D1[i]*w(end-t));}
  if(far<2)continue;did.push(b+':'+far.toFixed(0));const V=[...T].flatMap(t=>g(at(Math.min(t,end)),t));
  h.setSampler(a.createAnimationSampler().setInterpolation('LINEAR').setInput(a.createAccessor().setType('SCALAR').setArray(T).setBuffer(buf)).setOutput(a.createAccessor().setType(p==='rotation'?'VEC4':'VEC3').setArray(Float32Array.from(V)).setBuffer(buf)));m.addSampler(h.getSampler());}
 if(did.length)console.log(n+v,did.slice(0,6).join(' '));}
await io.write(out,a);
