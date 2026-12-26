// R2740 배치·소환 영웅의 가벼운 몸: 새 3D 영웅 파일의 삼각형 차례만 줄인 목록을 만든다(꼭짓점·뼈·그림은 게임이 원본을 그대로 쓴다).
//   npm i meshoptimizer @gltf-transform/core @gltf-transform/extensions   (저장소에는 넣지 않는다)
//   node lod.mjs <node_modules 가 있는 폴더>      → runtime-text/assets/r2740/<영웅>-lod.bin
// 영웅의 .glb 를 다시 내보내면 이것도 다시 돌린다. 안 돌려도 게임은 꼭짓점 수가 다른 것을 알아보고 원본 목록을 쓴다.
// 파일: u32 메시 수, 메시마다 u32×3(꼭짓점 수, 줄인 목록 길이, 담긴 바이트), 이어서 meshopt TRIANGLES 로 누른 목록들(4바이트 맞춤)
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import fs from 'node:fs';import path from 'node:path';
const mods=path.resolve(process.argv[2]||'.'),rq=createRequire(path.join(mods,'x.js')),load=async n=>{const m=await import(pathToFileURL(rq.resolve(n)).href);return m.default&&!m.NodeIO&&!m.MeshoptDecoder?{...m.default,...m}:m;};
const {NodeIO}=await load('@gltf-transform/core'),{ALL_EXTENSIONS}=await load('@gltf-transform/extensions'),{MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier}=await load('meshoptimizer');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);
const TARGET=15000,SMALL=.4,ERR=.02,here=path.dirname(new URL(import.meta.url).pathname),A=path.join(here,'../../runtime-text/assets'),OUT=path.join(A,'r2740');fs.mkdirSync(OUT,{recursive:true});
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder}),src={hwando:'r1583/hwando-3d.glb'};
for(const f of fs.readdirSync(path.join(A,'r1600')))if(/-3d\.glb$/.test(f))src[f.replace('-3d.glb','')]='r1600/'+f;
const read=(acc,n)=>{const o=new Float32Array(acc.getCount()*n),e=[];for(let i=0;i<acc.getCount();i++){acc.getElement(i,e);for(let k=0;k<n;k++)o[i*n+k]=e[k];}return o;};
for(const [id,file] of Object.entries(src)){const doc=await io.read(path.join(A,file)),parts=[];
 for(const mesh of doc.getRoot().listMeshes())for(const p of mesh.listPrimitives()){const pos=read(p.getAttribute('POSITION'),3),nv=pos.length/3,ix=new Uint32Array(p.getIndices().getArray()),n=read(p.getAttribute('NORMAL'),3),uv=p.getAttribute('TEXCOORD_0')?read(p.getAttribute('TEXCOORD_0'),2):new Float32Array(nv*2),at=new Float32Array(nv*5);
  for(let i=0;i<nv;i++)at.set([n[i*3],n[i*3+1],n[i*3+2],uv[i*2],uv[i*2+1]],i*5);
  const goal=Math.min(ix.length,Math.round(ix.length/3>20000?TARGET:ix.length/3*SMALL)*3),[got,err]=MeshoptSimplifier.simplifyWithAttributes(ix,pos,3,at,5,[.4,.4,.4,1,1],null,goal,ERR,['Prune']);
  // 카드가 읽기 좋은 차례로: 꼭짓점 번호는 원본 그대로 되돌린다
  const L=got.slice(),[remap]=MeshoptEncoder.reorderMesh(L,true,false),back=new Uint32Array(nv);for(let i=0;i<nv;i++)if(remap[i]!==0xffffffff)back[remap[i]]=i;for(let i=0;i<L.length;i++)L[i]=back[L[i]];
  const key=a=>{const s=new Set();for(let i=0;i<a.length;i+=3){const t=[a[i],a[i+1],a[i+2]],m=t.indexOf(Math.min(...t));s.add(t[m]+'_'+t[(m+1)%3]+'_'+t[(m+2)%3]);}return s;},a=key(got),b=key(L);if(a.size!==b.size||[...a].some(k=>!b.has(k)))throw Error('차례 바꾸기가 삼각형을 바꿈 '+id);
  const bytes=MeshoptEncoder.encodeGltfBuffer(new Uint8Array(L.buffer,L.byteOffset,L.byteLength),L.length,4,'TRIANGLES');parts.push({nv,count:L.length,bytes});console.log(id,mesh.getName()||'(이름 없음)',ix.length/3,'->',L.length/3,'어긋남',err.toFixed(4));}
 const pad=n=>n+3&~3,size=4+parts.length*12+parts.reduce((s,p)=>s+pad(p.bytes.length),0),o=Buffer.alloc(size);o.writeUInt32LE(parts.length,0);let h=4,d=4+parts.length*12;for(const p of parts){o.writeUInt32LE(p.nv,h);o.writeUInt32LE(p.count,h+4);o.writeUInt32LE(p.bytes.length,h+8);h+=12;Buffer.from(p.bytes).copy(o,d);d+=pad(p.bytes.length);}
 fs.writeFileSync(path.join(OUT,id+'-lod.bin'),o);console.log(' ',id+'-lod.bin',size);}
