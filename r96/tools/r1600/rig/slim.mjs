// thin out the skin after export: node slim.mjs <hero> <target tris> [max error m] [x0,x1,y0,y1,z0,z1 kept box in metres]
// only merges into existing corners, so uv, normals and bone weights stay the painted ones; seams are respected.
import fs from 'node:fs';
const {MeshoptSimplifier:M}=await import('/tmp/w/npm/node_modules/meshoptimizer/meshopt_simplifier.module.js');await M.ready;M.useExperimentalFeatures=true;
const [hero,target,err='0.0016',box]=process.argv.slice(2),O='/tmp/w/out/',J=JSON.parse(fs.readFileSync(O+hero+'.json')),S=J.scale,p=J.prims.find(q=>q.name==='body'),raw=fs.readFileSync(O+'body.vtx'),b=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),st=24,n=p.verts;
const ii=fs.readFileSync(O+'body.idx'),I=new Uint32Array(ii.buffer.slice(ii.byteOffset,ii.byteOffset+ii.length));const dv=new DataView(b),P=new Float32Array(n*3),A=new Float32Array(n*3),L=new Uint8Array(n),B=box?box.split(',').map(Number):null;
for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=dv.getInt16(i*st+k*2,true)*S;A[i*3+k]=dv.getInt8(i*st+8+k)/127;}if(B&&P[i*3]>B[0]&&P[i*3]<B[1]&&P[i*3+1]>B[2]&&P[i*3+1]<B[3]&&P[i*3+2]>B[4]&&P[i*3+2]<B[5])L[i]=1;}
// small loose pieces (chain links, studs, buckles) keep every corner
if(+process.env.KEEP){const id=new Map(),w=new Int32Array(n),par=[];for(let i=0;i<n;i++){const k=[0,1,2].map(c=>dv.getInt16(i*st+c*2,true)).join();if(!id.has(k)){id.set(k,id.size);par.push(par.length);}w[i]=id.get(k);}const fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x;};for(let t=0;t<I.length;t+=3){const a=fd(w[I[t]]),b=fd(w[I[t+1]]);par[a]=b;par[fd(w[I[t+2]])]=fd(b);}const c=new Map();for(let t=0;t<I.length;t+=3){const r=fd(w[I[t]]);c.set(r,(c.get(r)||0)+1);}for(let i=0;i<n;i++)if((c.get(fd(w[i]))||0)<=+process.env.KEEP)L[i]=1;}
const [raw_,e]=M.simplifyWithAttributes(I,P,3,A,3,[.35,.35,.35],L,+target*3,+err,['ErrorAbsolute']);
// triangles that became a line once corners fell together are dropped (their two long sides cancel out)
const out=(()=>{const id=new Map(),w=new Int32Array(n);for(let i=0;i<n;i++){const k=[0,1,2].map(c=>dv.getInt16(i*st+c*2,true)).join();if(!id.has(k))id.set(k,id.size);w[i]=id.get(k);}const r=[];for(let t=0;t<raw_.length;t+=3){const [a,b,c]=[raw_[t],raw_[t+1],raw_[t+2]];if(w[a]!==w[b]&&w[b]!==w[c]&&w[a]!==w[c])r.push(a,b,c);}return Uint32Array.from(r);})();
const used=new Int32Array(n).fill(-1);let m=0;const N=new Uint32Array(out.length);for(let i=0;i<out.length;i++){if(used[out[i]]<0)used[out[i]]=m++;N[i]=used[out[i]];}
const v=new Uint8Array(m*st),src=new Uint8Array(b);for(let i=0;i<n;i++)if(used[i]>=0)v.set(src.subarray(i*st,i*st+st),used[i]*st);
fs.writeFileSync(O+'body.vtx',v);fs.writeFileSync(O+'body.idx',new Uint8Array(N.buffer));console.log('locked',L.reduce((a,x)=>a+x,0),'tris',I.length/3,'->',N.length/3,'verts',n,'->',m,'error m',e.toFixed(5));p.verts=m;p.tris=N.length/3;
for(let k=0;k<3;k++){let a=1e9,z=-1e9;const d=new DataView(v.buffer);for(let i=0;i<m;i++){const x=d.getInt16(i*st+k*2,true);a=Math.min(a,x);z=Math.max(z,x);}p.min[k]=a;p.max[k]=z;}
fs.writeFileSync(O+hero+'.json',JSON.stringify(J));
