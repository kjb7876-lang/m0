// layer.mjs 들.glb 날.glb 묶음,묶음 뼈이름꼴 옮길깊이 (R4424)
// 그 그림(묶음)에서 뼈이름꼴에 매인 조각의 깊이(z)를 옮긴다. 겹의 사이가 깊으면 몸이 비스듬히 돌 때 뒤 겹(정강이)이 앞 겹(치마) 밖으로 밀려 나와 떨어져 보인다
import {createRequire} from 'module';const r=createRequire((process.env.GT||'/tmp/gt')+'/x.js');const {NodeIO}=r('@gltf-transform/core'),X=r('@gltf-transform/extensions'),{MeshoptDecoder,MeshoptEncoder}=r('meshoptimizer');await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),[,,IN,OUT,SETS,RE,DZ]=process.argv,D=await io.read(IN),R=D.getRoot(),S=new Set(SETS.split(',').map(Number)),re=new RegExp(RE);
const n=R.listNodes().find(x=>x.getMesh()&&x.getSkin()),J=n.getSkin().listJoints().map(x=>x.getName());let c=0;
for(const p of n.getMesh().listPrimitives()){const g=s=>p.getAttribute(s),P=g('POSITION'),U=g('TEXCOORD_1'),JJ=g('JOINTS_0'),W=g('WEIGHTS_0');for(let i=0;i<P.getCount();i++){if(!S.has(Math.round(U.getElement(i,[])[0]*32)))continue;const w=W.getElement(i,[]),b=J[JJ.getElement(i,[])[w.indexOf(Math.max(...w))]];if(!re.test(b))continue;const q=P.getElement(i,[]);q[2]+=+DZ;P.setElement(i,q);c++;}}
console.log('옮긴 점',c);await io.write(OUT,D);
