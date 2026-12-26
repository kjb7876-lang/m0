// make room for new pieces: node thin.mjs <hero> <faces wanted>  (raw/<hero>.idx → raw/<hero>.idx, the old one is kept as .idx0)
import fs from 'node:fs';
const {MeshoptSimplifier:M}=await import('/tmp/w/npm/node_modules/meshoptimizer/meshopt_simplifier.module.js');await M.ready;
const [h,n]=process.argv.slice(2),R='/tmp/w/r30/raw/'+h;if(!fs.existsSync(R+'.idx0'))fs.copyFileSync(R+'.idx',R+'.idx0');const b=fs.readFileSync(R+'.idx0'),v=fs.readFileSync(R+'.vtx'),sc=JSON.parse(fs.readFileSync(R+'.json')).scale;const src=new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),st=24,N=v.length/st,P=new Float32Array(N*3);
for(let i=0;i<N;i++)for(let k=0;k<3;k++)P[i*3+k]=v.readInt16LE(i*st+k*2)*sc;const I=Uint32Array.from(src);const [o,e]=M.simplify(I,P,3,+n*3,.004,['LockBorder']);console.log('faces',I.length/3,'->',o.length/3,'error',e,'x scale',M.getScale(P,3));fs.writeFileSync(R+'.idx',Buffer.from(Uint16Array.from(o).buffer));
