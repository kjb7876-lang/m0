// 장면에 담긴 동작표(extras.clips)를 파일 맨 위 extras 에도 적는다. 옛 검사(r1821)와 도구가 거기서 읽는다.  node rootx.mjs 모델.glb
import fs from 'node:fs';
const f=process.argv[2],b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),c=j.scenes[0].extras.clips;j.extras={...j.extras,clips:Object.fromEntries(Object.entries(c).map(([k,v])=>[k,{vis:v.vis}]))};
let s=Buffer.from(JSON.stringify(j));s=Buffer.concat([s,Buffer.alloc((4-s.length%4)%4,32)]);const h=Buffer.from(b.subarray(0,20));h.writeUInt32LE(s.length,12);const o=Buffer.concat([h,s,b.subarray(20+n)]);o.writeUInt32LE(o.length,8);fs.writeFileSync(f,o);
