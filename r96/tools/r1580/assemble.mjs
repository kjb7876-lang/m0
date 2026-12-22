// R1580 — 새 환도 몸을 원래 GLB 의 뼈대·동작·칼에 끼워 넣는다. 원래 파일은 읽기만 한다.
//  node assemble.mjs <node_modules 폴더> <원래 GLB 푼 것> <블렌더 GLB> <kind.bin> <색 png> <나올 GLB> <나올 hood.bin>
//  · 원래 11 뼈의 이름·쉬는 자세·클립 3개·무기 노드는 그대로. 새 뼈(발목·손목·망토)만 자식 목록 끝에 더한다.
//  · 기본 몸 = 두건 당긴 모습(탑), hood.bin = 두건 걷은 자리 + 얼굴 그림 판(R1550 형식). 꼭짓점 순서는 바꾸지 않는다.
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const [NM,OLD,NEW,KIND,PNG,OUT,HOOD,Q='84']=process.argv.slice(2),rq=createRequire(path.join(path.resolve(NM),'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)).href);
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,KHRMeshQuantization,EXTTextureWebP}=await im('@gltf-transform/extensions'),{prune,textureCompress}=await im('@gltf-transform/functions'),sharp=(await im('sharp')).default;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),A=await io.read(OLD),B=await io.read(NEW),ra=A.getRoot(),buf=ra.listBuffers()[0];
const inv=m=>{const r=[],[a,b,c,,d,e,f,,g,h,i,,x,y,z]=m,D=a*(e*i-f*h)-d*(b*i-c*h)+g*(b*f-c*e);r[0]=(e*i-f*h)/D;r[1]=(c*h-b*i)/D;r[2]=(b*f-c*e)/D;r[3]=0;r[4]=(f*g-d*i)/D;r[5]=(a*i-c*g)/D;r[6]=(c*d-a*f)/D;r[7]=0;r[8]=(d*h-e*g)/D;r[9]=(b*g-a*h)/D;r[10]=(a*e-b*d)/D;r[11]=0;r[12]=-(r[0]*x+r[4]*y+r[8]*z);r[13]=-(r[1]*x+r[5]*y+r[9]*z);r[14]=-(r[2]*x+r[6]*y+r[10]*z);r[15]=1;return r;};
const mul=(p,q)=>{const r=Array(16).fill(0);for(let c=0;c<4;c++)for(let k=0;k<4;k++)for(let l=0;l<4;l++)r[c*4+l]+=p[k*4+l]*q[c*4+k];return r;};
const skin=ra.listSkins()[0],node=ra.listNodes().find(n=>n.getSkin()===skin),old=node.getMesh(),J=skin.listJoints(),ibm=skin.getInverseBindMatrices(),I=J.map((_,i)=>Array.from(ibm.getElement(i,[])));
// 스킨 행렬: 원래 파일은 양자화 단위(정수 자리)를 뼈 행렬 안에 풀어 넣는다 → 쉬는 자세(미터)를 노드에서 구하고, 새 몸의 양자화 행렬을 끝에 곱해 같은 규칙으로 쓴다.
const REST=J.map(j=>{let m=j.getMatrix(),q=j.getParentNode();while(q){m=mul(q.getMatrix(),m);q=q.getParentNode();}return m;});
{const D=REST.map((m,i)=>mul(m,I[i])),e=Math.max(...D.map(d=>Math.max(...d.map((v,k)=>Math.abs(v-D[0][k])))));console.log('기본 자세와 묶음 자세 차이(m)',e.toFixed(5));if(e>.002)throw Error('쉬는 자세가 묶음 자세와 다름');}
const nb=B.getRoot().listNodes().find(n=>n.getMesh()&&n.getSkin()&&n.getMesh().listPrimitives()[0].listTargets().length),sb=nb.getSkin(),jb=sb.listJoints(),ib=sb.getInverseBindMatrices();
const names=J.map(j=>j.getName()),order=[...jb.keys()].filter(i=>!names.includes(jb[i].getName())).sort((a,b)=>jb[a].getName()<jb[b].getName()?-1:1);
for(const i of order){const src=jb[i],m=Array.from(ib.getElement(i,[])),par=src.getParentNode().getName(),k=J.findIndex(j=>j.getName()===par);if(k<0)throw Error('부모 뼈 없음 '+par);
 const w=inv(m),n=A.createNode(src.getName()).setMatrix(mul(inv(REST[k]),w));J[k].addChild(n);skin.addJoint(n);J.push(n);REST.push(w);}
const p=nb.getMesh().listPrimitives()[0],t=p.listTargets()[0],P=p.getAttribute('POSITION').getArray(),N=p.getAttribute('NORMAL').getArray(),dP=t.getAttribute('POSITION').getArray(),dN=t.getAttribute('NORMAL').getArray(),uv=p.getAttribute('TEXCOORD_0').getArray(),jn=p.getAttribute('JOINTS_0').getArray(),wt=p.getAttribute('WEIGHTS_0').getArray(),ix=p.getIndices().getArray(),n=P.length/3;
// 자리 16비트: 두 두건 상태가 모두 들어가는 상자
const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<n;i++)for(let c=0;c<3;c++)for(const v of [P[i*3+c],P[i*3+c]+dP[i*3+c]]){lo[c]=Math.min(lo[c],v);hi[c]=Math.max(hi[c],v);}
const S=Math.max(...hi.map((v,c)=>v-lo[c]))/16383,q=(v,c)=>Math.max(0,Math.min(65535,Math.round((v-lo[c])/S))),i8=(a,k)=>{const l=Math.hypot(a[0],a[1],a[2])||1;return Math.round(a[k]/l*127);};
const DQ=[S,0,0,0,0,S,0,0,0,0,S,0,...lo,1];skin.setInverseBindMatrices(A.createAccessor().setType('MAT4').setArray(new Float32Array(REST.map(m=>mul(inv(m),DQ)).flat())).setBuffer(buf));
const qp=new Uint16Array(n*3),qn=new Int8Array(n*3),qu=new Uint16Array(n*2),qj=new Uint8Array(n*4),qw=new Uint8Array(n*4),map=jb.map(j=>J.findIndex(k=>k.getName()===j.getName()));
for(let i=0;i<n;i++){const nn=[N[i*3],N[i*3+1],N[i*3+2]];for(let c=0;c<3;c++){qp[i*3+c]=q(P[i*3+c],c);qn[i*3+c]=i8(nn,c);}for(let c=0;c<2;c++)qu[i*2+c]=Math.max(0,Math.min(65535,Math.round(uv[i*2+c]*65535)));
 const w=[0,1,2,3].map(k=>Math.round(wt[i*4+k]*255)),big=w.indexOf(Math.max(...w));w[big]+=255-w.reduce((a,b)=>a+b,0);for(let k=0;k<4;k++){qw[i*4+k]=w[k];qj[i*4+k]=w[k]?map[jn[i*4+k]]:0;}}
// ── 두건·얼굴 파일(R1550 형식) ──
const K=new Float32Array(fs.readFileSync(KIND).buffer.slice(0)),key=(x,y,z)=>Math.round(x*2e4)+','+Math.round(y*2e4)+','+Math.round(z*2e4),km=new Map();for(let i=0;i<K.length;i+=4)if(K[i+3])for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1]){const k=(Math.round(K[i]*2e4)+a)+','+(Math.round(K[i+1]*2e4)+b)+','+(Math.round(K[i+2]*2e4)+c);if(!km.has(k)||(!a&&!b&&!c))km.set(k,K[i+3]);}
const kind=new Uint8Array(n),X=new Float64Array(n*3);for(let i=0;i<n;i++){for(let c=0;c<3;c++)X[i*3+c]=P[i*3+c]+dP[i*3+c];kind[i]=km.get(key(X[i*3],X[i*3+1],X[i*3+2]))||0;}
// 두건 앞 가운데 이음: 같은 자리 꼭짓점끼리 법선을 고르게(안 하면 가운데 금이 가고 먹선 껍질이 벌어진다)
const weld=(pos,nor)=>{const m=new Map();for(let i=0;i<n;i++){const k=kind[i];if(k!==1&&k!==2)continue;const q=k+':'+[0,1,2].map(c=>Math.round(pos(i,c)*4e3)).join();if(!m.has(q))m.set(q,[]);m.get(q).push(i);}
 const o=new Map();for(const g of m.values()){const v=[0,0,0];for(const i of g)for(let c=0;c<3;c++)v[c]+=nor(i,c);for(const i of g)o.set(i,v);}return o;};
{const o=weld((i,c)=>P[i*3+c],(i,c)=>N[i*3+c]);for(const [i,v] of o)for(let c=0;c<3;c++)qn[i*3+c]=i8(v,c);}
const openN=weld((i,c)=>X[i*3+c],(i,c)=>N[i*3+c]+dN[i*3+c]);
const HY=1.44,hood=[],np=[],nn=[],face=[];for(let i=0;i<n;i++){const k=kind[i];if(k===1||k===2){hood.push(i);const v=openN.get(i);for(let c=0;c<3;c++){np.push(q(X[i*3+c],c));nn.push(i8(v,c));}}else if(k===3&&X[i*3+2]>.03&&X[i*3+1]-HY>.01)face.push(i);}
A.createExtension(KHRMeshQuantization).setRequired(true);const acc=(type,arr,norm)=>A.createAccessor().setType(type).setArray(arr).setNormalized(norm).setBuffer(buf);
const tex=A.createTexture('hwando-r1580').setImage(new Uint8Array(await sharp(PNG).webp({quality:+Q,effort:6}).toBuffer())).setMimeType('image/webp');A.createExtension(EXTTextureWebP).setRequired(true);
const mat=A.createMaterial('Hwando_Cloth').setBaseColorTexture(tex).setMetallicFactor(0).setRoughnessFactor(.92).setDoubleSided(true);
const prim=A.createPrimitive().setIndices(acc('SCALAR',n>65535?new Uint32Array(ix):new Uint16Array(ix),false)).setAttribute('POSITION',acc('VEC3',qp,false)).setAttribute('NORMAL',acc('VEC3',qn,true)).setAttribute('TEXCOORD_0',acc('VEC2',qu,true)).setAttribute('JOINTS_0',acc('VEC4',qj,false)).setAttribute('WEIGHTS_0',acc('VEC4',qw,true)).setMaterial(mat);
node.setMesh(A.createMesh('Hwando_Body').addPrimitive(prim)).setTranslation(lo).setScale([S,S,S]);old.dispose();
await A.transform(prune({keepLeaves:true,keepAttributes:true}),textureCompress({encoder:sharp,targetFormat:'webp',quality:88}));
for(const e of ra.listExtensionsUsed())if(/texture_transform/i.test(e.extensionName)&&0)e.dispose();
fs.mkdirSync(path.dirname(OUT),{recursive:true});await io.write(OUT,A);
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},vm=new Map(),V=[],D=[];const isF=new Set(face);
for(let i=0;i<ix.length;i+=3){const v=[ix[i],ix[i+1],ix[i+2]];if(v.some(a=>!isF.has(a)||Math.abs(X[a*3])>.074||X[a*3+1]-HY<.020||X[a*3+1]-HY>.222||N[a*3+2]<.05))continue;
 for(const a of v){const k=X[a*3].toFixed(5)+','+X[a*3+1].toFixed(5)+','+X[a*3+2].toFixed(5);if(!vm.has(k)){vm.set(k,V.length/4);const nz=N[a*3+2],x=Math.abs(X[a*3]),y=X[a*3+1]-HY;V.push(X[a*3]+N[a*3]*.0008,y+N[a*3+1]*.0008,X[a*3+2]+nz*.0008,Math.max(sm(.12,.5,nz),(1-sm(.032,.046,x))*sm(.045,.060,y))*(1-sm(.052,.066,x))*sm(.028,.045,y)*(1-sm(.196,.212,y)));}}
 D.push(...v.map(a=>vm.get(X[a*3].toFixed(5)+','+X[a*3+1].toFixed(5)+','+X[a*3+2].toFixed(5))));}
const c=hood.length,nv=V.length/4,nt=D.length/3,b=Buffer.alloc(24+c*4+face.length*4+Math.ceil(c*6/4)*4+nv*16+nt*12+c*3);let o=4;b.write('HF50');for(const v of [n,c,face.length,nv,nt]){b.writeUInt32LE(v,o);o+=4;}for(const v of [...hood,...face]){b.writeUInt32LE(v,o);o+=4;}const o1=o;for(const v of np){b.writeUInt16LE(v,o);o+=2;}o=o1+Math.ceil(c*6/4)*4;for(const v of V){b.writeFloatLE(v,o);o+=4;}for(const v of D){b.writeUInt32LE(v,o);o+=4;}for(const v of nn){b.writeInt8(v,o);o+=1;}
fs.writeFileSync(HOOD,b);console.log({vertices:n,tris:ix.length/3,joints:J.length,hood:c,face:face.length,plate:[nv,nt],glb:fs.statSync(OUT).size,hoodBytes:b.length});
