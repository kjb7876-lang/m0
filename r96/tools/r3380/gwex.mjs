// gwex.mjs 모델.glb 나갈.json : 게임 모델에서 뼈대·동작·설명을 꺼낸다(작업 원본이 없는 보스용)
import {createRequire} from 'node:module';import fs from 'fs';const req=createRequire('/tmp/gt/x.js');const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const {ALL_EXTENSIONS}=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder}=await import(req.resolve('meshoptimizer'));await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});const d=await io.read(process.argv[2]),R=d.getRoot(),P={};
for(const n of R.listNodes())for(const c of n.listChildren())P[c.getName()]=n.getName();
const host=R.listNodes().concat(R.listScenes()).find(n=>n.getExtras()?.clips),X=host.getExtras();
const el=(a,i)=>{const o=[];a.getElement(i,o);return o;},all=a=>Array.from({length:a.getCount()},(_,i)=>el(a,i).map(v=>+v.toFixed(6)));
const A={};for(const a of R.listAnimations()){const T={};let t=null;for(const c of a.listChannels()){const s=c.getSampler(),n=c.getTargetNode().getName(),k=c.getTargetPath()==='translation'?'p':c.getTargetPath()==='rotation'?'q':'s';(T[n]=T[n]||{})[k]=all(s.getOutput());T[n]['t'+k]=all(s.getInput()).map(v=>v[0]);}A[a.getName()]=T;}
fs.writeFileSync(process.argv[3],JSON.stringify({nodes:R.listNodes().map(n=>({n:n.getName(),p:P[n.getName()]??null,t:n.getTranslation(),q:n.getRotation(),mesh:!!n.getMesh()})),clips:A,ex:X}));console.log(R.listNodes().length,Object.keys(A).length);
