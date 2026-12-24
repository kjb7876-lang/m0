// 배포 GLB(meshopt 압축 포함)를 읽어 동작의 한 순간에 꼭짓점이 실제로 놓이는 자리를 계산한다. 브라우저 없이 CI 에서 돈다.
exports.open=async(b,Decoder)=>{
 const jl=b.readUInt32LE(12),g=JSON.parse(b.slice(20,20+jl).toString('utf8')),bin=b.slice(20+jl+8),cache=new Map();
 const view=i=>{if(cache.has(i))return cache.get(i);const v=g.bufferViews[i],x=v.extensions?.EXT_meshopt_compression;let u;
  if(x){u=new Uint8Array(x.count*x.byteStride);Decoder.decodeGltfBuffer(u,x.count,x.byteStride,new Uint8Array(bin.buffer,bin.byteOffset+(x.byteOffset||0),x.byteLength),x.mode,x.filter);}
  else u=new Uint8Array(bin.buffer.slice(bin.byteOffset+(v.byteOffset||0),bin.byteOffset+(v.byteOffset||0)+v.byteLength));
  cache.set(i,{u,s:x?x.byteStride:v.byteStride});return cache.get(i);};
 const W={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},T={5120:['getInt8',1,127],5121:['getUint8',1,255],5122:['getInt16',2,32767],5123:['getUint16',2,65535],5125:['getUint32',4,1],5126:['getFloat32',4,1]};
 const acc=i=>{const a=g.accessors[i],[f,z,q]=T[a.componentType],n=W[a.type],{u,s}=view(a.bufferView),d=new DataView(u.buffer,u.byteOffset),st=s||n*z,out=[];
  for(let k=0;k<a.count;k++){const r=[];for(let c=0;c<n;c++){let v=d[f]((a.byteOffset||0)+k*st+c*z,true);if(a.normalized)v=Math.max(-1,v/q);r.push(v);}out.push(r);}return out;};
 const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
 const trs=(t,[x,y,z,w],s)=>[(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,...t,1];
 const parent={};g.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>parent[c]=i));
 const node=g.nodes.findIndex(n=>n.mesh!=null&&n.skin!=null),prim=g.meshes[g.nodes[node].mesh].primitives[0],P=acc(prim.attributes.POSITION),J=acc(prim.attributes.JOINTS_0),Q=acc(prim.attributes.WEIGHTS_0),skin=g.skins[g.nodes[node].skin],ibm=acc(skin.inverseBindMatrices);
 const clips=Object.fromEntries(g.animations.map(a=>[a.name.split('_')[0],a.channels.map(c=>{const s=a.samplers[c.sampler];return {n:c.target.node,p:c.target.path,t:acc(s.input).map(x=>x[0]),v:acc(s.output)};})]));
 const at=(c,t)=>{let i=0;while(i<c.t.length-2&&c.t[i+1]<=t)i++;if(c.t.length<2)return c.v[0];const f=Math.max(0,Math.min(1,(t-c.t[i])/(c.t[i+1]-c.t[i]||1))),a=c.v[i],b=c.v[i+1];let s=1;if(c.p==='rotation'&&a.reduce((m,x,k)=>m+x*b[k],0)<0)s=-1;const r=a.map((x,k)=>x*(1-f)+b[k]*s*f);if(c.p==='rotation'){const l=Math.hypot(...r);return r.map(x=>x/l);}return r;};
 return {pose(clip,t){const o={};for(const c of clips[clip])(o[c.n]=o[c.n]||{})[c.p]=at(c,t);const wm={};const world=i=>{if(wm[i])return wm[i];const n=g.nodes[i],l=n.matrix&&!o[i]?n.matrix:trs(o[i]?.translation||n.translation||[0,0,0],o[i]?.rotation||n.rotation||[0,0,0,1],o[i]?.scale||n.scale||[1,1,1]);return wm[i]=parent[i]==null?l:mul(world(parent[i]),l);};
  const B=skin.joints.map((n,i)=>mul(world(n),ibm[i]));return P.map((p,i)=>{const r=[0,0,0];let s=0;for(let k=0;k<4;k++){const w=Q[i][k];if(!w)continue;s+=w;const m=B[J[i][k]];for(let c=0;c<3;c++)r[c]+=w*(m[c]*p[0]+m[4+c]*p[1]+m[8+c]*p[2]+m[12+c]);}return r.map(x=>x/s);});}};
};
