// R1583 — 고려·조선 떠돌이 무사 차림의 새 환도 몸을 원래 GLB 의 뼈대·동작·칼 자리에 끼워 넣는다. 원래 파일은 읽기만 한다.
//  node assemble.mjs <node_modules 폴더> <meshoptimizer 폴더> <원래 GLB 푼 것> <export.py 가 낸 폴더> <색 png> <나올 GLB> <나올 hood.bin> [webp 품질=84]
//  · 원래 13 관절의 이름·쉬는 자세·클립 3개·무기 노드는 그대로. 새 관절(발목·손목·자락 8·소매 끝 2)만 자식 목록 끝에 더하고, 쥔 자리 표시 Grip_R 을 오른손에 단다.
//  · 기본 몸 = 두건 당긴 모습(탑), hood.bin = 두건 걷은 자리 + 얼굴 그림 판(R1550 형식).
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const [NM,MO,OLD,DIR,PNG,OUT,HOOD,Q='84']=process.argv.slice(2),rq=createRequire(path.join(path.resolve(NM),'x.js')),im=n=>import(pathToFileURL(rq.resolve(n)).href);
const {NodeIO}=await im('@gltf-transform/core'),{ALL_EXTENSIONS,KHRMeshQuantization,EXTTextureWebP}=await im('@gltf-transform/extensions'),{prune,textureCompress}=await im('@gltf-transform/functions'),sharp=(await im('sharp')).default;
const {MeshoptEncoder}=await import(pathToFileURL(path.join(path.resolve(MO),'meshopt_encoder.module.js')).href);await MeshoptEncoder.ready;
const inv=m=>{const r=[],[a,b,c,,d,e,f,,g,h,i,,x,y,z]=m,D=a*(e*i-f*h)-d*(b*i-c*h)+g*(b*f-c*e);r[0]=(e*i-f*h)/D;r[1]=(c*h-b*i)/D;r[2]=(b*f-c*e)/D;r[3]=0;r[4]=(f*g-d*i)/D;r[5]=(a*i-c*g)/D;r[6]=(c*d-a*f)/D;r[7]=0;r[8]=(d*h-e*g)/D;r[9]=(b*g-a*h)/D;r[10]=(a*e-b*d)/D;r[11]=0;r[12]=-(r[0]*x+r[4]*y+r[8]*z);r[13]=-(r[1]*x+r[5]*y+r[9]*z);r[14]=-(r[2]*x+r[6]*y+r[10]*z);r[15]=1;return r;};
const mul=(p,q)=>{const r=Array(16).fill(0);for(let c=0;c<4;c++)for(let k=0;k<4;k++)for(let l=0;l<4;l++)r[c*4+l]+=p[k*4+l]*q[c*4+k];return r;};
const B=JSON.parse(fs.readFileSync(path.join(DIR,'body.json'))),raw=fs.readFileSync(path.join(DIR,'body.bin')),ab=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),get=(C,k)=>new C(ab,B.layout[k][0],B.layout[k][1]);
let P=get(Float32Array,'pos'),X=get(Float32Array,'open'),N=get(Float32Array,'nor'),M=get(Float32Array,'openNor'),uv=get(Uint16Array,'uv'),jn=get(Uint8Array,'joint'),wt=get(Uint8Array,'weight'),kind=get(Uint8Array,'kind'),ix=get(Uint32Array,'index').slice();const n=B.vertices;
{// 그리는 차례를 정리한다: 파일이 작아지고 그래픽 칩이 같은 꼭짓점을 덜 다시 셈한다
 const [remap,unique]=MeshoptEncoder.reorderMesh(ix,true,true);if(unique!==n)throw Error('안 쓰는 꼭짓점 '+(n-unique));
 const mv=(a,k)=>{const o=new a.constructor(a.length);for(let i=0;i<n;i++)for(let c=0;c<k;c++)o[remap[i]*k+c]=a[i*k+c];return o;};P=mv(P,3);X=mv(X,3);N=mv(N,3);M=mv(M,3);uv=mv(uv,2);jn=mv(jn,4);wt=mv(wt,4);kind=mv(kind,1);}
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS),A=await io.read(OLD),ra=A.getRoot(),buf=ra.listBuffers()[0],skin=ra.listSkins()[0],node=ra.listNodes().find(q=>q.getSkin()===skin),old=node.getMesh(),J=skin.listJoints(),ibm=skin.getInverseBindMatrices(),I=J.map((_,i)=>Array.from(ibm.getElement(i,[])));
const world=q=>{let m=q.getMatrix(),p=q.getParentNode();while(p){m=mul(p.getMatrix(),m);p=p.getParentNode();}return m;},REST=J.map(world),far=(a,b)=>Math.max(...a.map((v,k)=>Math.abs(v-b[k])));
{const D=REST.map((m,i)=>mul(m,I[i])),e=Math.max(...D.map(d=>far(d,D[0])));console.log('쉬는 자세와 묶음 자세 차이(m)',e.toFixed(5));if(e>.002)throw Error('쉬는 자세가 묶음 자세와 다름');}
for(const [i,j] of J.entries()){const k=B.bones.indexOf(j.getName());if(k>=0){const e=far(REST[i],B.rest[k]);if(e>1e-4)throw Error('원래 관절 자리가 다름 '+j.getName()+' '+e);}}
const names=()=>J.map(j=>j.getName());for(const i of [...B.bones.keys()].filter(i=>!names().includes(B.bones[i])).sort((a,b)=>B.bones[a]<B.bones[b]?-1:1)){const k=names().indexOf(B.parents[i]);if(k<0)throw Error('부모 관절 없음 '+B.parents[i]);const j=A.createNode(B.bones[i]).setMatrix(mul(inv(REST[k]),B.rest[i]));J[k].addChild(j);skin.addJoint(j);J.push(j);REST.push(B.rest[i]);}
{const k=names().indexOf('Weapon_SocketHand_R');J[k].addChild(A.createNode('Grip_R').setMatrix(mul(inv(REST[k]),B.grip)));}
// 자리 16비트: 두 두건 상태가 모두 들어가는 상자
const lo=[9,9,9],hi=[-9,-9,-9];for(const a of [P,X])for(let i=0;i<n;i++)for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],a[i*3+c]);hi[c]=Math.max(hi[c],a[i*3+c]);}
// 눈금 0.2 mm: 이보다 잘게 적으면 파일만 커진다
const S=Math.max(...hi.map((v,c)=>v-lo[c]))/8191,q=(v,c)=>Math.max(0,Math.min(65535,Math.round((v-lo[c])/S))),i8=(a,i,c)=>Math.round(a[i*3+c]/(Math.hypot(a[i*3],a[i*3+1],a[i*3+2])||1)*127);
const DQ=[S,0,0,0,0,S,0,0,0,0,S,0,...lo,1];skin.setInverseBindMatrices(A.createAccessor().setType('MAT4').setArray(new Float32Array(REST.map(m=>mul(inv(m),DQ)).flat())).setBuffer(buf));
const qp=new Uint16Array(n*3),qn=new Int8Array(n*3),map=B.bones.map(b=>names().indexOf(b)),qj=jn.map(v=>map[v]);for(let i=0;i<n;i++)for(let c=0;c<3;c++){qp[i*3+c]=q(P[i*3+c],c);qn[i*3+c]=i8(N,i,c);}for(let i=0;i<qj.length;i++)if(!wt[i])qj[i]=0;
A.createExtension(KHRMeshQuantization).setRequired(true);const acc=(type,arr,norm)=>A.createAccessor().setType(type).setArray(arr).setNormalized(norm).setBuffer(buf);
const tex=A.createTexture('hwando-r1583').setImage(new Uint8Array(await sharp(PNG).webp({quality:+Q,effort:6}).toBuffer())).setMimeType('image/webp');A.createExtension(EXTTextureWebP).setRequired(true);
const mat=A.createMaterial('Hwando_Cloth').setBaseColorTexture(tex).setMetallicFactor(0).setRoughnessFactor(.92).setDoubleSided(true);
const prim=A.createPrimitive().setIndices(acc('SCALAR',n>65535?ix:new Uint16Array(ix),false)).setAttribute('POSITION',acc('VEC3',qp,false)).setAttribute('NORMAL',acc('VEC3',qn,true)).setAttribute('TEXCOORD_0',acc('VEC2',uv,true)).setAttribute('JOINTS_0',acc('VEC4',qj,false)).setAttribute('WEIGHTS_0',acc('VEC4',wt,true)).setMaterial(mat);
node.setMesh(A.createMesh('Hwando_Body').addPrimitive(prim)).setTranslation(lo).setScale([S,S,S]);old.dispose();await A.transform(prune({keepLeaves:true,keepAttributes:true}),textureCompress({encoder:sharp,targetFormat:'webp',quality:88,pattern:/^(?!hwando-r1583$)/}));
fs.mkdirSync(path.dirname(OUT),{recursive:true});await io.write(OUT,A);
// ── 두건·얼굴 파일(R1550 형식) ──
const HY=1.44,hood=[],np=[],nn=[],face=[];for(let i=0;i<n;i++){if(kind[i]===1){hood.push(i);for(let c=0;c<3;c++){np.push(q(X[i*3+c],c));nn.push(i8(M,i,c));}}else if(kind[i]===3&&X[i*3+2]>.03&&X[i*3+1]-HY>.01)face.push(i);}
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},vm=new Map(),V=[],D=[],isF=new Set(face),kk=a=>X[a*3].toFixed(5)+','+X[a*3+1].toFixed(5)+','+X[a*3+2].toFixed(5);
for(let i=0;i<ix.length;i+=3){const v=[ix[i],ix[i+1],ix[i+2]];if(v.some(a=>!isF.has(a)||Math.abs(X[a*3])>.074||X[a*3+1]-HY<.020||X[a*3+1]-HY>.222||N[a*3+2]<.05))continue;
 for(const a of v){const k=kk(a);if(!vm.has(k)){vm.set(k,V.length/4);const nz=N[a*3+2],x=Math.abs(X[a*3]),y=X[a*3+1]-HY;V.push(X[a*3]+N[a*3]*.0008,y+N[a*3+1]*.0008,X[a*3+2]+nz*.0008,Math.max(sm(.12,.5,nz),(1-sm(.032,.046,x))*sm(.045,.060,y))*(1-sm(.052,.066,x))*sm(.028,.045,y)*(1-sm(.196,.212,y)));}}
 D.push(...v.map(a=>vm.get(kk(a))));}
const c=hood.length,nv=V.length/4,nt=D.length/3,b=Buffer.alloc(24+c*4+face.length*4+Math.ceil(c*6/4)*4+nv*16+nt*12+c*3);let o=4;b.write('HF50');for(const v of [n,c,face.length,nv,nt]){b.writeUInt32LE(v,o);o+=4;}for(const v of [...hood,...face]){b.writeUInt32LE(v,o);o+=4;}const o1=o;for(const v of np){b.writeUInt16LE(v,o);o+=2;}o=o1+Math.ceil(c*6/4)*4;for(const v of V){b.writeFloatLE(v,o);o+=4;}for(const v of D){b.writeUInt32LE(v,o);o+=4;}for(const v of nn){b.writeInt8(v,o);o+=1;}
fs.writeFileSync(HOOD,b);console.log({vertices:n,tris:ix.length/3,joints:J.length,hood:c,face:face.length,plate:[nv,nt],glb:fs.statSync(OUT).size,hoodBytes:b.length,step:+(S*1000).toFixed(4)+' mm'});
