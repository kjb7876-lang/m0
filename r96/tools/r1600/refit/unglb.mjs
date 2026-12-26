// shipped GLB -> plain arrays. node unglb.mjs <in.glb> <out prefix>
import fs from 'node:fs';
const M=process.env.MESHOPT||'/tmp/w/npm/node_modules/meshoptimizer/';const {MeshoptDecoder:D}=await import(M+'meshopt_decoder.module.js');await D.ready;
const [src,out]=process.argv.slice(2),b=fs.readFileSync(src),n=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+n)),bin=b.slice(28+n);
const view=i=>{const v=j.bufferViews[i],m=v.extensions?.EXT_meshopt_compression;if(!m)return bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const r=new Uint8Array(m.count*m.byteStride);D.decodeGltfBuffer(r,m.count,m.byteStride,bin.slice(m.byteOffset||0,(m.byteOffset||0)+m.byteLength),m.mode,m.filter);return Buffer.from(r);};
const p=j.meshes[0].primitives[0],ac=j.accessors;fs.writeFileSync(out+'.vtx',view(ac[p.attributes.POSITION].bufferView));fs.writeFileSync(out+'.idx',view(ac[p.indices].bufferView));
const mt=j.materials[p.material],tex=i=>j.images[j.textures[i].extensions.EXT_texture_webp.source];
for(const [k,t] of [['map',mt.pbrMetallicRoughness.baseColorTexture],['orm',mt.occlusionTexture],['emi',mt.emissiveTexture]])fs.writeFileSync(`${out}-${k}.webp`,view(tex(t.index).bufferView));
const at=k=>ac[p.attributes[k]].byteOffset||0,node=j.nodes.find(q=>q.mesh===0),ib=view(ac[j.skins[0].inverseBindMatrices].bufferView);fs.writeFileSync(out+'.ibm',ib);
fs.writeFileSync(out+'.json',JSON.stringify({scale:node.scale[0],verts:ac[p.attributes.POSITION].count,tris:ac[p.indices].count/3,off:Object.fromEntries(Object.keys(p.attributes).map(k=>[k,at(k)])),stride:j.bufferViews[ac[p.attributes.POSITION].bufferView].byteStride,joints:j.skins[0].joints.map(i=>j.nodes[i].name)}));
console.log(src,fs.readFileSync(out+'.json','utf8').slice(0,200));
