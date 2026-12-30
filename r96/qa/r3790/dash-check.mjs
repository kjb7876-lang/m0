// R3790 순간이동(E) 도착 자리의 흰 번짐이 몹의 몸을 지우지 않는지 — 브라우저 검사(헤드리스 소프트웨어 렌더링, 정적 서버 필요: SW_URL, LIVE=1 이면 저장소 원본)
//  node dash-check.mjs [영웅,…]  기준: E 를 쓰는 동안 어느 몹도 몸 자리의 색이 평균 .33 넘게 바뀌지 않는다. 효과가 아예 사라져도 실패(가장 큰 값 .04 이상).
import {spawn} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const HERE=path.dirname(fileURLToPath(import.meta.url)),L=(process.argv[2]||'hunter,hwando,seoha').split(','),OUT=process.env.OUT||'/tmp/play/dash';fs.mkdirSync(OUT,{recursive:true});
const E={...process.env,SIZE:'640,400',EVERY:'6',T:'1.2',CROWD:'8',INIT:'{"storyworld.r1396.mob3d":"on"}'};
const run=h=>new Promise(r=>{const c=spawn('node',[path.join(HERE,'cover.mjs'),h,OUT,'e'],{env:E,stdio:'ignore'});c.on('exit',k=>r(k));});
const R=await Promise.all(L.map(run));let bad=0;
L.forEach((h,i)=>{let ok=false,d='exit '+R[i];if(R[i]===0){const j=JSON.parse(fs.readFileSync(path.join(OUT,`cover-${h}.json`),'utf8')),rows=j.all[h].e,m=Math.max(...rows.flatMap(r=>r.mobs));ok=m<=.33&&m>=.04&&!j.errs.length;d='몹 몸 최대 '+m+(j.errs.length?' 오류 '+j.errs[0]:'');}console.log((ok?'ok   ':'FAIL ')+h+' E: '+d);if(!ok)bad++;});
console.log(`R3790 dash ${L.length-bad}/${L.length}`);process.exit(bad?1:0);
