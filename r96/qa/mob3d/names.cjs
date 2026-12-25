// r1410 에 실제로 적힌 새 몹(R1791~): 이름 → 종류. NEW3D 표의 줄과, 그 전 방식으로 적힌 줄(종류:['assets/r18xx/…',/(?!)/,'이름',false])을 모두 읽는다. 예전 몹 검사의 '다른 이름' 줄이 쓴다.
const fs=require('fs'),path=require('path');const s=fs.readFileSync(path.join(__dirname,'../../client-source/mob-3d-hf-r1410.js'),'utf8');
const t=s.slice(s.indexOf('const NEW3D={'),s.indexOf('// NEW3D 끝'));if(!t.includes('glb:'))throw Error('NEW3D 표를 못 읽음');
const old=[...s.matchAll(/^\s*(?:TABLE\.)?(\w+)[:=]\['assets\/r(?:179\d|18\d\d|19\d\d|20\d\d)\/[^']+\.glb',\/\(\?!\)\/,'([^']+)',false\]/gm)];if(!old.length)throw Error('예전 방식 줄을 못 읽음');
module.exports=new Map([...old,...t.matchAll(/^\s*(\w+):\{glb:'[^']+',name:'([^']+)'/gm)].map(m=>[m[2],m[1]]));
