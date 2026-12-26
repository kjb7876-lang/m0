// 지금 게임의 GLB(겉면·색·다른 동작 그대로)에 새 Attack 동작만 옮겨 심는다: node swap.mjs <지금.glb> <새 raw.glb> <출력.glb>
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {resample,prune,meshopt} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,a,b,o]=process.argv,A=await io.read(a),B=await io.read(b),pick=d=>d.getRoot().listAnimations().find(x=>/^attack/i.test(x.getName())),X=pick(A),Y=pick(B),nodes=new Map(A.getRoot().listNodes().map(n=>[n.getName(),n])),buf=A.getRoot().listBuffers()[0];
for(const c of X.listChannels())c.dispose();for(const s of X.listSamplers())s.dispose();const T=new Map();let n=0;
for(const c of Y.listChannels()){const t=nodes.get(c.getTargetNode().getName());if(!t)throw Error('뼈 없음 '+c.getTargetNode().getName());const s=c.getSampler(),i=s.getInput();if(!T.has(i))T.set(i,A.createAccessor().setType('SCALAR').setArray(new Float32Array(i.getArray())).setBuffer(buf));
 const q=s.getOutput(),el=[],v=new Float32Array(q.getCount()*q.getElementSize());for(let k=0;k<q.getCount();k++){q.getElement(k,el);v.set(el,k*q.getElementSize());}const S=A.createAnimationSampler().setInput(T.get(i)).setOutput(A.createAccessor().setType(q.getType()).setArray(v).setBuffer(buf)).setInterpolation(s.getInterpolation());X.addSampler(S).addChannel(A.createAnimationChannel().setTargetNode(t).setTargetPath(c.getTargetPath()).setSampler(S));n++;}
await A.transform(resample({ready:Promise.resolve()}),prune({keepAttributes:true,keepLeaves:true}));
await io.write(o,A);console.log('옮긴 길',n);
