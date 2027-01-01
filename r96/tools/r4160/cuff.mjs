// cuff.mjs 들.glb 날.glb 묶음 옮길만큼 (R4424)
// 소매 밖으로 나온 손 그림을 팔꿈치 쪽으로 조금 밀어 넣는다: 팔을 길게 뻗으면 넓은 소매가 아래로 늘어지면서 손과 소매 사이로 바닥이 비쳐 손만 떠 보인다.
// 그 묶음(그림)에서 손 뼈에 매인 조각 전체를 손목→팔꿈치 방향으로 옮긴다(그림과 무게는 그대로)
import {createRequire} from 'module';const r=createRequire((process.env.GT||'/tmp/gt')+'/x.js');const {NodeIO}=r('@gltf-transform/core'),X=r('@gltf-transform/extensions'),{MeshoptDecoder,MeshoptEncoder}=r('meshoptimizer');await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),[,,IN,OUT,SET,BY='.08']=process.argv,D=await io.read(IN),R=D.getRoot();
const n=R.listNodes().find(x=>x.getMesh()&&x.getSkin()),sk=n.getSkin(),J=sk.listJoints().map(x=>x.getName()),ib=sk.getInverseBindMatrices(),at=b=>{const m=ib.getElement(J.indexOf(b),[]);return [0,1].map(c=>-m[12+c]/m[c*5]);};
for(const p of n.getMesh().listPrimitives()){const g=s=>p.getAttribute(s),P=g('POSITION'),U=g('TEXCOORD_1'),JJ=g('JOINTS_0'),W=g('WEIGHTS_0'),I=p.getIndices().getArray(),N=P.getCount(),up=[...Array(N).keys()],find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},key=new Map();
 for(let t=0;t<I.length;t+=3)for(const q of [1,2])up[find(I[t+q])]=find(I[t]);for(let i=0;i<N;i++){const k=[...P.getElement(i,[]),...g('TEXCOORD_0').getElement(i,[]),...U.getElement(i,[])].join();if(key.has(k))up[find(i)]=find(key.get(k));else key.set(k,i);}
 const G=new Map();for(let i=0;i<N;i++)if(Math.round(U.getElement(i,[])[0]*32)===+SET){const f=find(i);(G.get(f)||G.set(f,[]).get(f)).push(i);}
 for(const v of G.values())for(const s of ['L','R']){const h=J.indexOf('hand'+s);if(!v.some(i=>JJ.getElement(i,[]).some((a,k)=>a===h&&W.getElement(i,[])[k]>.9)))continue;const a=at('fore'+s),b=at('hand'+s),d=[a[0]-b[0],a[1]-b[1]],l=Math.hypot(...d),m=d.map(x=>x/l*+BY);for(const i of v){const q=P.getElement(i,[]);P.setElement(i,[q[0]+m[0],q[1]+m[1],q[2]]);}console.log('손',s,v.length+'점',m.map(x=>+x.toFixed(3)));}}
await io.write(OUT,D);
