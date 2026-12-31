// simp.mjs in.json out.json target_tris err : keep borders, shape by position and shading direction
import fs from 'node:fs';import {MeshoptSimplifier as S} from '/tmp/w/npm/node_modules/meshoptimizer/meshopt_simplifier.module.js';await S.ready;S.useExperimentalFeatures=true;
const [i,o,t,e]=process.argv.slice(2),d=JSON.parse(fs.readFileSync(i)),v=new Float32Array(d.v.flat()),n=new Float32Array(d.n.flat()),f=new Uint32Array(d.f.flat());
const lock=d.lock?Uint8Array.from(d.lock):null;
const [r,er]=S.simplifyWithAttributes(f,v,3,n,3,[.35,.35,.35],lock,+t*3,+e,['LockBorder']);fs.writeFileSync(o,JSON.stringify(Array.from(r)));console.log(f.length/3,'->',r.length/3,'err',er);
