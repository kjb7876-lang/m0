// 노드: slim98.mjs 폴더 목표세모 — pos/att/idx/lock.bin 을 읽어 줄인 idx2.bin 을 쓴다
import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';await S.ready;
const d=process.argv[2],n=+process.argv[3],f=a=>{const b=fs.readFileSync(d+'/'+a);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const P=new Float32Array(f('pos.bin')),A=new Float32Array(f('att.bin')),I=new Uint32Array(f('idx.bin')),K=new Uint8Array(f('lock.bin'));const m=A.length/(P.length/3);
const [o,e]=S.simplifyWithAttributes(I,P,3,A,m,[.6,.6,.6,1.2,1.2,...Array(m-5).fill(.5)].slice(0,m),K,n*3,1e-1,[]);console.log(I.length/3,'→',o.length/3,'오차',e.toFixed(5));fs.writeFileSync(d+'/idx2.bin',Buffer.from(o.buffer,o.byteOffset,o.byteLength));
