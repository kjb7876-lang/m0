// r1410 의 NEW3D 표에 실제로 적힌 새 몹: 이름 → 종류. 예전 몹 검사의 '다른 이름' 줄이 쓴다.
const fs=require('fs'),path=require('path');const s=fs.readFileSync(path.join(__dirname,'../../client-source/mob-3d-hf-r1410.js'),'utf8');
const t=s.slice(s.indexOf('const NEW3D={'),s.indexOf('// NEW3D 끝'));if(!t.includes('glb:'))throw Error('NEW3D 표를 못 읽음');
module.exports=new Map([...t.matchAll(/^\s*(\w+):\{glb:'[^']+',name:'([^']+)'/gm)].map(m=>[m[2],m[1]]));
