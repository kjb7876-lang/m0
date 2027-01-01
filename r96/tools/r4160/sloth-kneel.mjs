// sloth-kneel.mjs 모델.glb 새모델.glb : 나태에 잠식된 남자가 무릎 꿇고 일어설 때(kneelS, 등장과 죽음의 deathS) 등짐이 등에 얹힌 채 함께 움직이게 한다(R4427)
//  예전 동작은 등짐이 미끄러져 한 걸음 뒤에 따로 서 있어서 숙일수록 사이로 바닥이 보였다. 가슴에서 본 등짐의 자리와 각을 다시 적는다
import {createRequire} from 'node:module';const req=createRequire(process.env.GT||'/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS,EXTMeshoptCompression}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const [src,out]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),a=await io.read(src),R=a.getRoot(),buf=R.listBuffers()[0],N=Object.fromEntries(R.listNodes().map(n=>[n.getName(),n])),D=Math.PI/180;
/* [때, 등에 얹힌 몫, 각, 가슴에서 본 자리 x, y] : 그림이 등짐 진 옆모습인 동안만.
   kneelS 받아치기를 맞고 꿇음 · deathS/F/B 1초까지는 등에 얹힌 채 꿇고(등장 장면이 이 자세에서 거꾸로 일어선다) 그 뒤에 등짐이 떨어져 나가 쓰러짐 · form1S 몸을 세우는 순간 */
const KN=[[.34,0,2,-.22,-.16],[.3667,1,1,-.17,-.15],[.6,1,-11,-.18,-.09],[.8,1,-26,-.19,-.03],[.94,1,-38,-.17,.02],[1.04,1,-42,-.145,-.01],[1.2,1,-37,-.155,.0],[3.5,1,-37,-.155,.0],[3.68,1,-33,-.15,-.01],[3.8,1,-25,-.165,-.05],[4.0,1,-17,-.17,-.08],[4.1333,1,-12,-.19,-.10],[4.1667,0,-12,-.22,-.10]];
const DK=[[.40,0,2,-.21,-.15],[.4667,1,-2,-.17,-.14],[.7,1,-13,-.175,-.07],[.9,1,-17,-.18,-.04],[1.12,1,-19,-.185,-.04],[1.56,0,40,-.5,-.1]];
const KS={kneelS:KN,deathS:DK,deathF:DK,deathB:DK,form1S:[[.3333,0,-14,-.20,-.14],[.3667,1,-20,-.19,-.09],[.5,1,-34,-.185,-.0],[1,1,-38,-.18,.01],[1.4,1,-40,-.17,.01],[1.5,1,-14,-.17,-.08],[1.5333,1,-8,-.18,-.11],[1.5667,1,0,-.17,-.14],[1.6333,0,0,-.17,-.14]]};
const REST=Object.entries(N).map(([,n])=>[n,n.getTranslation(),n.getRotation()]);
for(const [CN,K] of Object.entries(KS)){for(const [n,p,q] of REST){n.setTranslation(p);n.setRotation(q);}
const m=R.listAnimations().find(x=>x.getName()===CN),CH={};for(const h of m.listChannels())CH[h.getTargetNode().getName()+'/'+h.getTargetPath()]=h.getSampler();
const val=(k,t)=>{const s=CH[k],T=s.getInput().getArray(),o=s.getOutput();let i=0;while(i<T.length-2&&T[i+1]<t)i++;const u=T.length<2?0:Math.max(0,Math.min(1,(t-T[i])/(T[i+1]-T[i]))),p=o.getElement(i,[]),q=o.getElement(Math.min(i+1,T.length-1),[]),s9=p.length===4&&p.reduce((x,y,j)=>x+y*q[j],0)<0?-1:1,v=p.map((x,j)=>x+(s9*q[j]-x)*u);if(v.length===4){const l=Math.hypot(...v);return v.map(x=>x/l);}return v;};
const put=t=>{for(const k in CH){const [b,p]=k.split('/');p==='rotation'?N[b].setRotation(val(k,t)):p==='translation'&&N[b].setTranslation(val(k,t));}},at=b=>{const w=N[b].getWorldMatrix();return [w[12],w[13],Math.atan2(w[1],w[0])/D];};
const ss=u=>u*u*(3-2*u);
const E=m.listChannels().reduce((x,h)=>Math.max(x,h.getSampler().getInput().getArray().at(-1)),0),n=Math.round(E*30),T=[],P=[],Q=[];
for(let i=0;i<=n;i++){const t=i/30;put(t);const w=at('load'),c=at('chest'),l=N.load.getTranslation();let j=1;while(j<K.length-1&&t>K[j][0])j++;const p=K[j-1],q=K[j],u=ss(Math.max(0,Math.min(1,(t-p[0])/(q[0]-p[0])))),f=k=>p[k]+(q[k]-p[k])*u,g=f(1),W=[0,1].map(k=>w[k]+(c[k]+f(3+k)-w[k])*g),A=w[2]+(f(2)-w[2])*g,d=[W[0]-c[0],W[1]-c[1]],r=-c[2]*D;
 T.push(t);P.push(d[0]*Math.cos(r)-d[1]*Math.sin(r),d[0]*Math.sin(r)+d[1]*Math.cos(r),l[2]);const h=(A-c[2])*D/2,z=[0,0,Math.sin(h),Math.cos(h)];if(Q.length&&Q.at(-2)*z[2]+Q.at(-1)*z[3]<0)z.forEach((x,k)=>z[k]=-x);Q.push(...z);}
const inp=a.createAccessor().setType('SCALAR').setArray(new Float32Array(T)).setBuffer(buf);
for(const h of m.listChannels()){if(h.getTargetNode()!==N.load)continue;const rot=h.getTargetPath()==='rotation';if(!rot&&h.getTargetPath()!=='translation')continue;const s=a.createAnimationSampler().setInput(inp).setOutput(a.createAccessor().setType(rot?'VEC4':'VEC3').setNormalized(rot).setArray(rot?Int16Array.from(Q,x=>Math.round(x*32767)):new Float32Array(P)).setBuffer(buf)).setInterpolation('LINEAR');m.addSampler(s);h.setSampler(s);}
for(const s of m.listSamplers())if(!m.listChannels().some(h=>h.getSampler()===s))s.dispose();}
a.createExtension(EXTMeshoptCompression).setRequired(true);await io.write(out,a);
