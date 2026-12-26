// only pictures change: put new .webp pictures into the shipped GLB, every other byte of the model (shape, bones, skin) stays.
// node repaint.mjs <in.glb> <out.glb> <mesh>:<map|emi|orm>=<file.webp> …
import fs from 'node:fs';
const [src,dst,...set]=process.argv.slice(2),b=fs.readFileSync(src),n=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+n)),bin=b.slice(28+n),put=new Map();
for(const q of set){const [,m,k,f]=/^(\d+):(map|emi|orm)=(.+)$/.exec(q),mt=j.materials[j.meshes[m].primitives[0].material],t={map:mt.pbrMetallicRoughness.baseColorTexture,emi:mt.emissiveTexture,orm:mt.occlusionTexture}[k];put.set(j.images[j.textures[t.index].extensions.EXT_texture_webp.source].bufferView,fs.readFileSync(f));}
const out=[];let len=0;const add=d=>{const pad=(4-len%4)%4;out.push(Buffer.alloc(pad),d);len+=pad+d.length;return len-d.length;};
j.bufferViews.forEach((q,k)=>{const o=q.extensions?.EXT_meshopt_compression||q,d=put.get(k)||bin.slice(o.byteOffset||0,(o.byteOffset||0)+o.byteLength);o.byteOffset=add(d);o.byteLength=d.length;});add(Buffer.alloc(0));
j.buffers[0].byteLength=len;let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,0x20)]);const head=Buffer.alloc(20);head.write('glTF',0,'latin1');head.writeUInt32LE(2,4);head.writeUInt32LE(28+js.length+len,8);head.writeUInt32LE(js.length,12);head.write('JSON',16,'latin1');const bh=Buffer.alloc(8);bh.writeUInt32LE(len,0);bh.write('BIN\0',4,'latin1');
fs.writeFileSync(dst,Buffer.concat([head,js,bh,...out]));console.log(dst,fs.statSync(dst).size,'bytes;',put.size,'pictures replaced');
