// raw arrays -> compressed GLB. node pack.mjs <hero> <out.glb> [anim.json]
import fs from 'node:fs';
const M='/tmp/w/npm/node_modules/meshoptimizer/';const {MeshoptEncoder:E}=await import(M+'meshopt_encoder.module.js');const {MeshoptDecoder:D}=await import(M+'meshopt_decoder.module.js');await E.ready;await D.ready;
const [hero,dst,anim]=process.argv.slice(2),O='/tmp/w/out/',X='/tmp/w/tex/',J=JSON.parse(fs.readFileSync(O+hero+'.json','utf8'));
const out=[];let len=0;const put=u=>{const pad=(4-len%4)%4;if(pad){out.push(new Uint8Array(pad));len+=pad;}const o=len;out.push(u);len+=u.length;return o;};
const j={asset:{version:'2.0',generator:'storyworld-r1600'},extensionsUsed:['KHR_mesh_quantization','EXT_meshopt_compression','EXT_texture_webp'],extensionsRequired:['KHR_mesh_quantization','EXT_meshopt_compression','EXT_texture_webp'],scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],skins:[],materials:[],textures:[],images:[],samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],accessors:[],bufferViews:[],animations:[]};
let fb=0;const view=(raw,count,stride,mode,target)=>{const data=E.encodeGltfBuffer(raw,count,stride,mode),back=new Uint8Array(count*stride);D.decodeGltfBuffer(back,count,stride,data,mode);if(mode==='ATTRIBUTES'&&Buffer.compare(Buffer.from(back),Buffer.from(raw)))throw Error('round trip');
 const o=put(data);fb+=(4-fb%4)%4;j.bufferViews.push({buffer:1,byteOffset:fb,byteLength:raw.length,...(mode==='ATTRIBUTES'?{byteStride:stride}:{}),target,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:o,byteLength:data.length,byteStride:stride,mode,count}}});fb+=raw.length;return j.bufferViews.length-1;};
const plain=(u8)=>{const o=put(u8);j.bufferViews.push({buffer:0,byteOffset:o,byteLength:u8.length});return j.bufferViews.length-1;};
const acc=a=>{j.accessors.push(a);return j.accessors.length-1;};
for(const n of J.nodes)j.nodes.push({name:n.name,translation:n.t.map(v=>+v.toFixed(6)),rotation:n.q.map(v=>+v.toFixed(7))});
J.nodes.forEach((n,i)=>{if(n.parent>=0){const p=j.nodes[n.parent];(p.children=p.children||[]).push(i);}});
const ibm=new Float32Array(J.nodes.flatMap(n=>n.ibm));const ib=acc({bufferView:plain(new Uint8Array(ibm.buffer)),componentType:5126,count:J.nodes.length,type:'MAT4'});
j.skins.push({joints:J.nodes.map((_,i)=>i),inverseBindMatrices:ib,skeleton:0});
const img=f=>{const b=fs.readFileSync(X+f);j.images.push({mimeType:'image/webp',bufferView:plain(new Uint8Array(b))});j.textures.push({sampler:0,extensions:{EXT_texture_webp:{source:j.images.length-1}}});return j.textures.length-1;};
const mat=(name,p)=>{const orm=img(p+'-orm.webp');j.materials.push({name,doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:img(p+'-map.webp')},metallicRoughnessTexture:{index:orm},metallicFactor:1,roughnessFactor:1},occlusionTexture:{index:orm},emissiveTexture:{index:img(p+'-emi.webp')},emissiveFactor:[1,1,1]});return j.materials.length-1;};
const mats={body:mat('r1600-body',hero),sword:mat('r1600-weapon','sword')};const kids=[];
for(const p of J.prims){
 let v=new Uint8Array(fs.readFileSync(O+p.name+'.vtx')),i=new Uint32Array(new Uint8Array(fs.readFileSync(O+p.name+'.idx')).buffer);const st=p.stride||24;
 const [re,un]=E.reorderMesh(i,true,true);const nv=new Uint8Array(un*st);for(let k=0;k<p.verts;k++)if(re[k]!==0xffffffff)nv.set(v.subarray(k*st,k*st+st),re[k]*st);v=nv;const i16=Uint16Array.from(i);
 const vb=view(v,un,st,'ATTRIBUTES',34962),ivb=view(new Uint8Array(i16.buffer),i16.length,2,'TRIANGLES',34963);
 const at={POSITION:acc({bufferView:vb,byteOffset:0,componentType:5122,count:un,type:'VEC3',min:p.min,max:p.max}),NORMAL:acc({bufferView:vb,byteOffset:8,componentType:5120,normalized:true,count:un,type:'VEC3'}),TEXCOORD_0:acc({bufferView:vb,byteOffset:12,componentType:5123,normalized:true,count:un,type:'VEC2'}),...(p.parent?{}:{JOINTS_0:acc({bufferView:vb,byteOffset:16,componentType:5121,count:un,type:'VEC4'}),WEIGHTS_0:acc({bufferView:vb,byteOffset:20,componentType:5121,normalized:true,count:un,type:'VEC4'})})};
 j.meshes.push({name:hero+'-'+p.name,primitives:[{attributes:at,indices:acc({bufferView:ivb,componentType:5123,count:i16.length,type:'SCALAR'}),material:mats[p.name]}]});
 j.nodes.push({name:hero==='slayer'&&p.name==='sword'?'slayer-greatsword-r1600':hero+'-'+p.name+'-r1600',mesh:j.meshes.length-1,...(p.parent?{}:{skin:0}),scale:[J.scale,J.scale,J.scale]});const me=j.nodes.length-1;if(p.parent){const q=j.nodes[J.nodes.findIndex(n=>n.name===p.parent)];(q.children=q.children||[]).push(me);}else kids.push(me);}
j.nodes.push({name:hero+'-r1600',children:[0,...kids]});j.scenes[0].nodes=[j.nodes.length-1];
if(anim){const A=JSON.parse(fs.readFileSync(anim,'utf8')),ix=Object.fromEntries(J.nodes.map((n,i)=>[n.name,i]));const f32=(a,type,mm)=>{const f=Float32Array.from(a),n=type==='SCALAR'?1:type==='VEC3'?3:4;const o={bufferView:plain(new Uint8Array(f.buffer)),componentType:5126,count:f.length/n,type};if(mm){o.min=[f[0]];o.max=[f[f.length-1]];}return acc(o);};
 const q16=a=>{const s=Int16Array.from(a,v=>Math.round(Math.max(-1,Math.min(1,v))*32767));return acc({bufferView:plain(new Uint8Array(s.buffer)),componentType:5122,normalized:true,count:s.length/4,type:'VEC4'});};
 for(const c of A){const an={name:c.name,samplers:[],channels:[]};const t=f32(c.times,'SCALAR',true);for(const [n,q] of Object.entries(c.rot)){an.samplers.push({input:t,output:q16(q),interpolation:'LINEAR'});an.channels.push({sampler:an.samplers.length-1,target:{node:ix[n],path:'rotation'}});}for(const [n,p] of Object.entries(c.pos||{})){an.samplers.push({input:t,output:f32(p,'VEC3'),interpolation:'LINEAR'});an.channels.push({sampler:an.samplers.length-1,target:{node:ix[n],path:'translation'}});}j.animations.push(an);}}
if(!j.animations.length)delete j.animations;
const pad=(4-len%4)%4;if(pad){out.push(new Uint8Array(pad));len+=pad;}
j.buffers=[{byteLength:len},{byteLength:fb,extensions:{EXT_meshopt_compression:{fallback:true}}}];
let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,0x20)]);const h=Buffer.alloc(12);h.write('glTF',0,'latin1');h.writeUInt32LE(2,4);h.writeUInt32LE(28+js.length+len,8);const ch=(n,t)=>{const b=Buffer.alloc(8);b.writeUInt32LE(n,0);b.write(t,4,'latin1');return b;};
fs.writeFileSync(dst,Buffer.concat([h,ch(js.length,'JSON'),js,ch(len,'BIN\0'),...out.map(u=>Buffer.from(u.buffer,u.byteOffset,u.length))]));console.log(dst,fs.statSync(dst).size,'bytes; views',j.bufferViews.map(v=>v.extensions?.EXT_meshopt_compression?.byteLength||v.byteLength).join(' '));
