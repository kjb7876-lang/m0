// inject.mjs in.glb 동작.json out.glb [지울 동작,…] : duel.py 가 구운 동작을 모델에 넣는다(같은 이름은 바꾼다)
import fs from 'fs';import {createRequire} from 'module';
const [,,src,js,out]=process.argv;const rq=createRequire(process.env.GT||'/tmp/gt/x.js');
const {NodeIO}=await import(rq.resolve('@gltf-transform/core'));const X=await import(rq.resolve('@gltf-transform/extensions'));const {MeshoptDecoder,MeshoptEncoder}=await import(rq.resolve('meshoptimizer'));
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const a=await io.read(src),R=a.getRoot(),J=JSON.parse(fs.readFileSync(js)),buf=R.listBuffers()[0],N=Object.fromEntries(R.listNodes().map(n=>[n.getName(),n]));
const S=new Set([...Object.keys(J.clips)]);for(const m of R.listAnimations())if(S.has(m.getName())){for(const s of m.listSamplers())s.dispose();for(const c of m.listChannels())c.dispose();m.dispose();}
for(const [n,c] of Object.entries(J.clips)){const m=a.createAnimation(n),T=a.createAccessor().setType('SCALAR').setArray(new Float32Array(c.t)).setBuffer(buf);for(const [b,[p,q]] of Object.entries(c.tr)){if(!N[b])throw Error(b);const flat=(V,e)=>V.every(v=>v.every((x,i)=>Math.abs(x-V[0][i])<e));
 if(p){const s=a.createAnimationSampler().setInput(T).setOutput(a.createAccessor().setType('VEC3').setArray(new Float32Array(p.flat())).setBuffer(buf)).setInterpolation('LINEAR');m.addSampler(s).addChannel(a.createAnimationChannel().setTargetNode(N[b]).setTargetPath('translation').setSampler(s));}
 {const s=a.createAnimationSampler().setInput(T).setOutput(a.createAccessor().setType('VEC4').setNormalized(true).setArray(Int16Array.from(q.flat(),x=>Math.round(x*32767))).setBuffer(buf)).setInterpolation('LINEAR');m.addSampler(s).addChannel(a.createAnimationChannel().setTargetNode(N[b]).setTargetPath('rotation').setSampler(s));}}}
for(const x of R.listAccessors())if(x.listParents().every(p=>p===R))x.dispose();
for(const h of [...R.listNodes(),...R.listScenes(),...R.listMeshes(),...R.listSkins()]){const e=structuredClone(h.getExtras());if(!e.clips)continue;Object.assign(e.clips,J.meta);h.setExtras(e);}
a.createExtension(X.EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:X.EXTMeshoptCompression.EncoderMethod.FILTER});await io.write(out,a);console.log(Object.keys(J.clips).join(' '),fs.statSync(src).size,'→',fs.statSync(out).size);
