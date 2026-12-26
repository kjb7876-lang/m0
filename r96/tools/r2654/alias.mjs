// 옆 처치(deathS)를 앞·뒤 이름으로도 부를 수 있게: 값은 같은 자리를 함께 쓴다. 인자: 들어온glb 나갈glb
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const [a,b]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(a),L=d.getRoot().listAnimations(),s=L.find(x=>x.getName()==='deathS');
for(const v of 'FB'){if(L.some(x=>x.getName()==='death'+v))continue;const n=d.createAnimation('death'+v),m=new Map();for(const z of s.listSamplers()){const q=d.createAnimationSampler().setInput(z.getInput()).setOutput(z.getOutput()).setInterpolation(z.getInterpolation());n.addSampler(q);m.set(z,q);}
 for(const c of s.listChannels())n.addChannel(d.createAnimationChannel().setTargetNode(c.getTargetNode()).setTargetPath(c.getTargetPath()).setSampler(m.get(c.getSampler())));}
for(const o of [d.getRoot(),...d.getRoot().listScenes(),...d.getRoot().listNodes()]){const e=o.getExtras();if(!e?.clips)continue;/* 뜻은 뿌리와 장면 두 곳에 적혀 있다: 둘 다 */const c={...e.clips};for(const v of 'FB')c['death'+v]??=c.deathS;o.setExtras({...e,clips:c});}await io.write(b,d);
