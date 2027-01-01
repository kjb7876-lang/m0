// arm-sane.mjs 모델.glb 새모델.glb 동작,동작… : 옛 동작(걷기·부르기·변신·무릎)의 팔을 사람 팔의 한도 안으로 되돌린다(R4538, 잣대는 qa/r4531/elbow)
//  접힘이 106도를 넘으면 그만큼 펴고, 팔꿈치를 어깨 높이로 든 채 아래팔이 늘어지면 펴고, 앞·등에서 윗팔이 몸 안쪽으로 돌면 바깥으로 민다. 고친 몫은 앞뒤 .2초에 걸쳐 번진다. poseclip 뒤, slim 앞
import {createRequire} from 'node:module';const req=createRequire(process.env.GT||'/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const [src,out,names]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),a=await io.read(src),R=a.getRoot(),buf=R.listBuffers()[0],N=Object.fromEntries(R.listNodes().map(n=>[n.getName(),n]));
const FLEX=+(process.env.FLEX||106),IN=.40,lerp=(p,q,u)=>{const s=p.length===4&&p.reduce((x,y,i)=>x+y*q[i],0)<0?-1:1,v=p.map((x,i)=>x*(1-u)+s*q[i]*u);if(p.length!==4)return v;const l=Math.hypot(...v);return v.map(x=>x/l);};
const val=(h,t)=>{const s=h.getSampler(),I=s.getInput().getArray(),o=s.getOutput();let i=0;while(i<I.length-2&&t>=I[i+1]-1e-6)i++;return I.length<2?o.getElement(0,[]):lerp(o.getElement(i,[]),o.getElement(i+1,[]),Math.max(0,Math.min(1,(t-I[i])/(I[i+1]-I[i]))));};
const P=b=>N[b].getWorldMatrix().slice(12,14),sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],len=v=>Math.hypot(...v),D=180/Math.PI,ang=v=>Math.atan2(v[1],v[0])*D,wr=x=>((x+180)%360+360)%360-180,rz=(q,d)=>{const z=Math.sin(d/2/D),c=Math.cos(d/2/D);return [q[0]*c+q[1]*z,q[1]*c-q[0]*z,q[2]*c+q[3]*z,q[3]*c-q[2]*z];};
const TRS=R.listNodes().map(n=>[n,n.getTranslation(),n.getRotation(),n.getScale()]);
for(const name of names.split(',')){const m=R.listAnimations().find(x=>x.getName()===name);if(!m)continue;const H=m.listChannels(),end=Math.max(...H.map(h=>h.getSampler().getInput().getArray().at(-1))),n=Math.round(end*30),v=name.at(-1);
 for(const [n0,t,r,s] of TRS){n0.setTranslation(t);n0.setRotation(r);n0.setScale(s);}
 for(let pass=0;pass<3;pass++){const fix={};for(const q of 'RL')fix[q]=[Array(n+1).fill(0),Array(n+1).fill(0)];let hit=0;
  for(let i=0;i<=n;i++){for(const h of H){const w=h.getTargetNode(),p=h.getTargetPath(),x=val(h,i/30);p==='rotation'?w.setRotation(x):p==='translation'?w.setTranslation(x):w.setScale(x);}
   const up=sub(P('head'),P('chest')),ul=len(up),mid=P('chest');for(const q of 'RL'){const s=P('arm'+q),e=P('fore'+q),w=P('hand'+q),u=sub(e,s),f=sub(w,e);if(len(u)<.05||len(f)<.05)continue;const fx=wr(ang(f)-ang(u)),o=Math.sign(s[0]-mid[0])||1,sin=-u[0]*o/len(u);
    let need=Math.max(0,Math.abs(fx)-FLEX);if((u[0]*up[0]+u[1]*up[1])/len(u)/ul>-.27&&-f[1]/len(f)>.42&&Math.abs(fx)>43)need=Math.max(need,Math.abs(fx)-42);if(need){fix[q][1][i]=-Math.sign(fx)*need;hit++;}
    if(v!=='S'&&sin>IN){const d=(Math.asin(Math.min(1,sin))-Math.asin(IN))*D+1;fix[q][0][i]=(u[1]<0?1:-1)*o*d;hit++;}}}
  if(!hit)break;console.log(name,pass,'고칠 장면',hit);
  for(const q of 'RL')for(const [k,b] of [[0,'arm'],[1,'fore']]){const F=fix[q][k];if(!F.some(x=>x))continue;const G=F.map((_,i)=>{let g=0;for(let j=-6;j<=6;j++){const x=(F[i+j]||0)*(.5+.5*Math.cos(Math.PI*j/7));if(Math.abs(x)>Math.abs(g))g=x;}return g;});const h=H.find(c=>c.getTargetNode().getName()===b+q&&c.getTargetPath()==='rotation');if(!h)throw Error(name+' '+b+q+' 회전 길이 없다');
   const V=G.flatMap((g,i)=>rz(val(h,i/30),g));h.setSampler(a.createAnimationSampler().setInterpolation('LINEAR').setInput(a.createAccessor().setType('SCALAR').setArray(Float32Array.from({length:n+1},(_,i)=>i/30)).setBuffer(buf)).setOutput(a.createAccessor().setType('VEC4').setArray(Float32Array.from(V)).setBuffer(buf)));m.addSampler(h.getSampler());}}}
for(const [n0,t,r,s] of TRS){n0.setTranslation(t);n0.setRotation(r);n0.setScale(s);}
await io.write(out,a);
