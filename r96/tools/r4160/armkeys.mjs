// armkeys.mjs 모델.glb 새모델.glb 고칠것.json : 카드 인형의 동작 몇 개에서 팔·몸의 길을 다시 적는다(그림은 그대로)
//  "warp":{동작:[[때,본디 때],…,["끝","끝"]]}          모든 뼈의 때를 다시 잇는다(닿는 자세가 늦거나 이를 때)
//  "from":{동작:{src:다른 동작,bones:[…],only:"rotation"}}   그 뼈의 길을 다른 동작에서 가져온다
//  "keys":{동작:{뼈:[[때,도,(in|out|lin)],…]}}  그 때부터 그 때까지 각도를 적는다("=" 은 본디 각도, "+20" 은 본디에서 더한 각도). in 은 점점 빠르게
//  "mix":{동작:{keep:[뼈…],seg:[[동작,[[때,본디 때],…]],…]}}  토막마다 다른 동작의 다른 때에서 자세를 가져온다(당김 그림과 닿음 그림의 차례를 바꿀 때). keep 은 제자리
//  "layer":{그림 번호:{뼈:앞으로 m}}   그 그림에서 그 뼈의 조각을 몸보다 앞에 그린다(손이 몸 앞으로 지나갈 때)
//  "reach":{동작:{R:[[때,x,y,(ease),(팔꿈치 1|-1),(손 각도)],…],L:… 또는 '뼈,뼈,뼈':…}}  가슴에서 본 손 자리(키의 몇 배)로 어깨와 팔꿈치를 푼다. x 자리에 "=" 은 본디 자세
//  "push":{동작:{뼈:배}}  그 뼈가 첫 자세에서 옮겨 간 거리를 몇 배로 한다(몸을 더 깊이 싣기)
//  "cut"·"extra":{동작:값}  그림이 바뀌는 칸, 그 밖의 표
//  "vis":{동작:[[때,[그림],보기],…]}        보이는 그림을 바꾼다
import fs from 'node:fs';import {createRequire} from 'node:module';const req=createRequire(process.env.GT||'/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS,EXTMeshoptCompression}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const [src,out,spec]=process.argv.slice(2),S=JSON.parse(fs.readFileSync(spec)),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),a=await io.read(src),R=a.getRoot(),X=[...R.listNodes(),...R.listScenes()].filter(h=>h.getExtras()?.clips),CL=structuredClone(X[0].getExtras().clips),AN=Object.fromEntries(R.listAnimations().map(m=>[m.getName(),m])),buf=R.listBuffers()[0];
const lerp=(p,q,u)=>{const g=p.length===4&&p.reduce((x,y,i)=>x+y*q[i],0)<0?-1:1,v=p.map((x,i)=>x*(1-u)+g*q[i]*u);if(p.length!==4)return v;const l=Math.hypot(...v);return v.map(x=>x/l);};
const ch=(c,b,k)=>AN[c].listChannels().find(h=>h.getTargetNode().getName()===b&&h.getTargetPath()===k),read=h=>{const s=h.getSampler(),T=[...s.getInput().getArray()],o=s.getOutput();return {T,V:T.map((_,i)=>o.getElement(i,[]))};},val=({T,V},t)=>{let i=0;while(i<T.length-2&&t>=T[i+1]-1e-6)i++;for(const j of [i,i+1])if(T[j]!=null&&Math.abs(t-T[j])<1e-4)return V[j];return T.length<2?V[0]:lerp(V[i],V[i+1],Math.max(0,Math.min(1,(t-T[i])/(T[i+1]-T[i]))));};
const pl=(m,t)=>{if(t<=m[0][0])return m[0][1];for(let i=1;i<m.length;i++)if(t<=m[i][0])return m[i-1][1]+(m[i][1]-m[i-1][1])*(t-m[i-1][0])/(m[i][0]-m[i-1][0]);return m[m.length-1][1];},E={in:u=>u*u,out:u=>1-(1-u)*(1-u),lin:u=>u,ss:u=>u*u*(3-2*u)},ang=q=>2*Math.atan2(q[2],q[3])*180/Math.PI;
const names=new Set(['warp','from','keys','mix','reach','push'].flatMap(k=>Object.keys(S[k]||{}))),set=[];
for(const c of names){const D=Math.max(...AN[c].listChannels().map(h=>{const t=h.getSampler().getInput().getArray();return t[t.length-1];})),T0=AN[c].listChannels().map(h=>[...h.getSampler().getInput().getArray()]).sort((x,y)=>y.length-x.length)[0],T=T0.length===Math.round(D*30)+1?T0/* 본디 때를 그대로(소수 끝자리까지) */:Array.from({length:Math.round(D*30)+1},(_,i)=>Math.min(D,i/30)),w=S.warp?.[c]?.map(q=>q.map(x=>x==='끝'?D:x));
 const mix=S.mix?.[c],rk={},touch=new Set(),A={};
 const turn=(V,K)=>{const base=t=>ang(V[Math.min(V.length-1,Math.round(t*30))]);let p=null;const Q=K.map(([t,d,e])=>{let v=typeof d==='number'?d:base(t)+(d==='='?0:+d);if(typeof d!=='number'&&p!=null)v-=360*Math.round((v-p)/360);p=v;return [t,v,e||'ss'];});
   return V.map((q,i)=>{const t=T[i];if(t<Q[0][0]-1e-4||t>Q[Q.length-1][0]+1e-4)return q;let j=1;while(j<Q.length-1&&t>Q[j][0])j++;const u=Math.max(0,Math.min(1,(t-Q[j-1][0])/(Q[j][0]-Q[j-1][0]))),d=(Q[j-1][1]+(Q[j][1]-Q[j-1][1])*E[Q[j][2]](u)-ang(q))*Math.PI/360,z=Math.sin(d),w=Math.cos(d);/* 깊이 쪽으로 기운 뼈도 그대로 두고 화면 각도만 돌린다 */return [w*q[0]-z*q[1],w*q[1]+z*q[0],w*q[2]+z*q[3],w*q[3]-z*q[2]];});};
 for(const h of AN[c].listChannels()){const b=h.getTargetNode().getName(),k=h.getTargetPath(),f=S.from?.[c],K=k==='rotation'&&S.keys?.[c]?.[b],g=f&&f.bones.includes(b)&&(!f.only||f.only===k)&&ch(f.src,b,k),mm=mix&&!(mix.keep||[]).includes(b);const r=read(g||h);
  const seg=mm&&mix.seg.map(([n,m])=>[m,read(ch(n,b,k)||h),n]);
  let V=T.map(t=>{if(seg){const q=seg.find(([m])=>t<=(m[m.length-1][0]==='끝'?D:m[m.length-1][0])+1e-4)||seg[seg.length-1],sd=q[1].T[q[1].T.length-1];return val(q[1],pl(q[0].map(x=>[x[0]==='끝'?D:x[0],x[1]==='끝'?sd:x[1]]),t));}return val(r,w&&!g?pl(w,t):t);});
  const pu=k==='translation'&&S.push?.[c]?.[b];if(pu)V=V.map(v=>v.map((x,i)=>V[0][i]+(x-V[0][i])*pu));
  if(K)V=turn(V,K);A[b+'/'+k]={h,b,k,V};if(w||K||g||mm||pu)touch.add(b+'/'+k);}
 if(S.reach?.[c]){const N=Object.fromEntries(R.listNodes().map(n=>[n.getName(),n])),pose=i=>{for(const {h,k,V} of Object.values(A)){const n=h.getTargetNode();k==='rotation'?n.setRotation(V[i]):k==='translation'?n.setTranslation(V[i]):n.setScale(V[i]);}},P=b=>N[b].getWorldMatrix().slice(12,14),rest=R.listNodes().map(n=>[n,n.getTranslation(),n.getRotation(),n.getScale()]);pose(0);const H=Math.max(.5,(N.head?P('head')[1]:P('chest')[1]+.4)+1),wrap=(v,p)=>v-360*Math.round((v-p)/360);
  for(const [sd,pts] of Object.entries(S.reach[c])){const ks=sd.includes(',')?sd.split(','):['arm'+sd,'fore'+sd,'hand'+sd],o=[[],[],[]];
   for(const [t,x,y,e,el,hd] of pts){const i=Math.min(T.length-1,Math.round(t*30));pose(i);const a0=ks.map(b=>ang(A[b+'/rotation'].V[i])),C=P('chest'),s0=P(ks[0]),e0=P(ks[1]),h0=P(ks[2]);let dA=0,dF=0;
    if(x!=='='){const G=[C[0]+x*H,C[1]+y*H],l1=Math.hypot(e0[0]-s0[0],e0[1]-s0[1]),l2=Math.hypot(h0[0]-e0[0],h0[1]-e0[1]),dx=G[0]-s0[0],dy=G[1]-s0[1],d=Math.max(Math.abs(l1-l2)+1e-3,Math.min((l1+l2)*.995,Math.hypot(dx,dy))),th=Math.atan2(dy,dx),cr=Math.sign((e0[0]-s0[0])*(h0[1]-e0[1])-(e0[1]-s0[1])*(h0[0]-e0[0]))||1,sg=el||cr,al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),wa=th-sg*al,ex=s0[0]+l1*Math.cos(wa),ey=s0[1]+l1*Math.sin(wa),hx=s0[0]+d*Math.cos(th),hy=s0[1]+d*Math.sin(th),wf=Math.atan2(hy-ey,hx-ex);
     dA=(wa-Math.atan2(e0[1]-s0[1],e0[0]-s0[0]))*180/Math.PI;dF=(wf-Math.atan2(h0[1]-e0[1],h0[0]-e0[0]))*180/Math.PI-dA;}
    [dA,dF,0].forEach((q,j)=>{const last=o[j][o[j].length-1];let v=j===2&&typeof hd==='number'?hd:a0[j]+q;v=last?wrap(v,last[1]):wrap(v,a0[j]);o[j].push([t,v,e]);});}
   if(process.env.LOG)console.log(c,sd,JSON.stringify(o.map(q=>q.map(z=>[z[0],Math.round(z[1])]))));
   ks.forEach((b,j)=>{if(j===2&&!pts.some(q=>typeof q[5]==='number'))return;A[b+'/rotation'].V=turn(A[b+'/rotation'].V,o[j]);touch.add(b+'/rotation');});}
  for(const [n,t,r,s] of rest)n.setTranslation(t).setRotation(r).setScale(s);}
 for(const q of touch){const {h,k}=A[q];let V=A[q].V;
  if(k==='rotation')V=V.map((q,i,W)=>i&&q.reduce((x,y,j)=>x+y*W[i-1][j],0)<0?(W[i]=q.map(x=>-x)):q);/* 네 값의 부호를 앞 키와 맞춘다 */
  set.push([c,h,T,V]);}}
/* 그리는 앞뒤: 그 그림의 팔을 몸보다 앞으로 옮긴다(점의 z 가 곧 차례라 생김새는 그대로) */
for(const [q,L] of Object.entries(S.layer||{}))for(const n of R.listNodes()){const sk=n.getSkin(),me=n.getMesh();if(!sk||!me)continue;const J=sk.listJoints().map(j=>j.getName()),k=sk.getInverseBindMatrices().getElement(0,[])[10];for(const p of me.listPrimitives()){const g=x=>p.getAttribute(x),po=g('POSITION'),st=g('TEXCOORD_1'),jo=g('JOINTS_0'),we=g('WEIGHTS_0');for(let i=0;i<po.getCount();i++){if(Math.round(st.getElement(i,[])[0]*32)!==+q)continue;const w=we.getElement(i,[]),b=J[jo.getElement(i,[])[w.indexOf(Math.max(...w))]],d=L[b];if(!d)continue;const v=po.getElement(i,[]);v[2]+=d/k;po.setElement(i,v);}}}
const TI={};for(const [c,h,T,V] of set){const rot=V[0].length===4,s=a.createAnimationSampler().setInput(TI[c]??=a.createAccessor().setType('SCALAR').setArray(new Float32Array(T)).setBuffer(buf)).setOutput(a.createAccessor().setType(rot?'VEC4':'VEC3').setNormalized(rot).setArray(rot?Int16Array.from(V.flat(),x=>Math.round(x*32767)):Float32Array.from(V.flat())).setBuffer(buf)).setInterpolation('LINEAR');AN[c].addSampler(s);h.setSampler(s);}
for(const [c,v] of Object.entries(S.vis||{}))CL[c].vis=v;
for(const [c,v] of Object.entries(S.cut||{}))CL[c].cut=v;
for(const [c,v] of Object.entries(S.extra||{}))for(const [k,x] of Object.entries(v))x==null?delete CL[c][k]:CL[c][k]=x;
for(const m of R.listAnimations())for(const s of m.listSamplers())if(!m.listChannels().some(h=>h.getSampler()===s))s.dispose();
for(const x of R.listAccessors())if(x.listParents().every(p=>p===R))x.dispose();
for(const h of X){const e=structuredClone(h.getExtras());e.clips=CL;h.setExtras(e);}
a.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(out,a);console.log(fs.statSync(src).size,'→',fs.statSync(out).size);
