// syringe.mjs 옛.glb 새그림.webp 새.glb : 백의 안정화 감독(R4178). 손에 붙어 있던 주사기를 제 뼈(wpn)로 떼어 자루를 쥔 주먹과 함께 새 그림 묶음 11(옆)·15(앞)·10(등)에 넣는다
//  옛 그림 묶음 1·5·8 은 그대로라 서기·걷기·맞기·큰 동작은 달라지지 않는다. 그림은 syringe_art.py 가 만든다
import fs from 'node:fs';import {createRequire} from 'node:module';const req=createRequire(process.env.GT||'/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS,EXTMeshoptCompression}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const sharp=(await import(req.resolve('sharp'))).default;
const [src,art,out]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder}),a=await io.read(src),R=a.getRoot(),buf=R.listBuffers()[0],node=R.listNodes().find(n=>n.getSkin()),sk=node.getSkin(),J=sk.listJoints(),pr=node.getMesh().listPrimitives()[0];
const img=await sharp(art).ensureAlpha().raw().toBuffer({resolveWithObject:true}),W=img.info.width,H=img.info.height,al=(x,y)=>x<0||y<0||x>=W||y>=H?0:img.data[(y*W+x)*4+3]/255;
const hand=J.findIndex(j=>j.getName()==='handR'),IB=sk.getInverseBindMatrices(),mh=IB.getElement(hand,[]),SC=mh[0];
/* 새 뼈 */const wpn=a.createNode('wpn');J[hand].addChild(wpn);sk.addJoint(wpn);const wi=J.length;
const sem=pr.listSemantics(),g=x=>pr.getAttribute(x),N0=g('POSITION').getCount(),V={};for(const s of sem)V[s]=Array.from({length:N0},(_,i)=>g(s).getElement(i,[]));const I=[...pr.getIndices().getArray()],st=i=>Math.round(V.TEXCOORD_1[i][0]*32),top=i=>{const w=V.WEIGHTS_0[i];return V.JOINTS_0[i][w.indexOf(Math.max(...w))];};
const add=o=>{for(const s of sem)V[s].push(o[s]);return V.POSITION.length-1;};
const DG=Math.PI/180;
/** 그림 조각 하나를 그물로. box=[x,y,w,h] 그림판의 자리, c=뼈가 놓일 점, k=길이 배율, d=돌릴 각, mir=뒤집기, z=[뒤,앞] */
function sheet({box,c,k,d,mir,z,bone,ib,set,cell=20,soft=14}){const [X,Y,w,h]=box,nx=Math.ceil(w/cell),ny=Math.ceil(h/cell),id={},cs=Math.cos(d*DG),sn=Math.sin(d*DG);
 const dist=(x,y)=>{if(al(x,y)<.4)return 0;let b=soft;for(let r=2;r<soft;r+=2)for(let q=0;q<12;q++)if(al(Math.round(x+r*Math.cos(q*.5236)),Math.round(y+r*Math.sin(q*.5236)))<.4){b=r;r=99;break;}return b;};
 const hgt=(x,y)=>Math.sqrt(Math.min(1,dist(x,y)/soft));const at=(i,j)=>{const q=i+','+j;if(id[q]!=null)return id[q];const x=Math.min(X+w,X+i*cell),y=Math.min(Y+h,Y+j*cell),hh=hgt(x,y),gx=(hgt(x+5,y)-hgt(x-5,y))/2,gy=(hgt(x,y+5)-hgt(x,y-5))/2;
  const v=(px,py)=>{const m=mir?-px:px;return [m*cs-py*sn,m*sn+py*cs];},[lx,ly]=v((x-c[0])*k,-(y-c[1])*k),[ax,ay]=v(-gx,gy),l=Math.hypot(ax,ay,1.1),lz=z[0]+(z[1]-z[0])*hh;
  return id[q]=add({POSITION:[(lx-ib[0])/SC,(ly-ib[1])/SC,(lz-ib[2])/SC],NORMAL:[ax/l,ay/l,1.1/l],TEXCOORD_0:[x/W,y/H],TEXCOORD_1:[set/32,0],COLOR_0:[.722,.722,.722,0],JOINTS_0:[bone,0,0,0],WEIGHTS_0:[1,0,0,0]});};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){let s=0;for(let y=Y+j*cell-1;y<=Y+(j+1)*cell+1&&!s;y+=1)for(let x=X+i*cell-1;x<=X+(i+1)*cell+1;x++)if(x>=X&&y>=Y&&x<X+w&&y<Y+h&&al(x,y)>.1){s=1;break;}if(!s)continue;const A=at(i,j),B=at(i+1,j),C=at(i,j+1),D=at(i+1,j+1);if(mir)I.push(A,B,C,B,D,C);else I.push(A,C,B,B,C,D);}}
const FIST={box:[1500,1010,135,159],c:[1585,1130]},SYR={box:[1812,596,222,662],c:[1892,690]};/* 주먹 한가운데 = 자루에서 쥘 자리 */
const NAT=-57/* 손목을 안 꺾었을 때 바늘의 방향: 아래팔 -132 에서 75 */,tipA=Math.atan2(-(655+0-94),212-80)/DG;
const TW=[.33,-.52,0]/* 주사기 그물의 가운데가 0 에 오게 하는 이음 값 */;
for(const [from,set,k,mir,zs,zf] of [[1,11,.00226,0,[.175,.215],[.225,.265]],[5,15,.00249,0,[.175,.215],[.225,.265]],[8,10,.00249,1,[-.16,-.12],[-.05,-.01]]]){
 const map={};for(let t=0;t<I.length;t+=3){const q=[I[t],I[t+1],I[t+2]];if(q[0]>=N0||q.some(i=>st(i)!==from||top(i)===hand))continue;I.push(...q.map(i=>map[i]??=add(Object.fromEntries(sem.map(s=>[s,s==='TEXCOORD_1'?[set/32,V[s][i][1]]:[...V[s][i]]])))));}
 const dF=mir?-14:-70,tip0=mir?180-tipA:tipA;/* 바늘은 세 그림 모두 뼈에서 보아 NAT 쪽 */
 sheet({...FIST,k,d:dF,mir,z:zf,bone:hand,ib:[mh[12],mh[13],mh[14]],set,cell:18});
 sheet({...SYR,k,d:NAT-tip0,mir,z:zs,bone:wi,ib:TW,set,cell:22});}
const far=Math.max(...V.POSITION.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))));console.log('가장 먼 자리',far.toFixed(2),'점',N0,'→',V.POSITION.length,'면',I.length/3);
for(const s of sem){const o=g(s),A=o.getArray(),n=o.getElementSize(),Q=o.getNormalized(),T=A.constructor,arr=new T(V[s].length*n);const m=Q?(T===Int8Array?127:T===Uint8Array?255:T===Int16Array?32767:65535):1;V[s].forEach((v,i)=>v.forEach((x,j)=>arr[i*n+j]=Q?Math.round(Math.max(-1,Math.min(1,x))*m):x));o.setArray(arr);}
pr.getIndices().setArray(V.POSITION.length>65535?Uint32Array.from(I):Uint16Array.from(I));
{const o=[...Array(J.length)].flatMap((_,i)=>IB.getElement(i,[]));o.push(SC,0,0,0,0,SC,0,0,0,0,SC,0,...TW,1);IB.setArray(Float32Array.from(o));}
R.listTextures()[0].setImage(new Uint8Array(fs.readFileSync(art)));
/* 새 뼈의 길을 모든 동작에: 가만히 */for(const m of R.listAnimations()){const h=m.listChannels().find(h=>h.getTargetNode()===J[hand]&&h.getTargetPath()==='rotation');const t=h.getSampler().getInput(),T=t.getArray();const z=a.createAccessor().setType('SCALAR').setArray(Float32Array.of(T[0],T[T.length-1])).setBuffer(buf),v=a.createAccessor().setType('VEC4').setNormalized(true).setArray(Int16Array.of(0,0,0,32767,0,0,0,32767)).setBuffer(buf),s=a.createAnimationSampler().setInput(z).setOutput(v).setInterpolation('LINEAR');m.addSampler(s).addChannel(a.createAnimationChannel().setTargetNode(wpn).setTargetPath('rotation').setSampler(s));}
a.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(out,a);console.log(fs.statSync(src).size,'→',fs.statSync(out).size);
