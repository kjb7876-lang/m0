// R1740 벽 그림 비율 — CPU 검사(화면 검증 아님).
//  엔진은 벽 그림의 세로를 '옛 r74 벽 조각'의 가로세로 비율로 편다. 대장간풍(forge) 조각은 85×291 이라, 정사각형으로 그린 R118·R1740 벽 그림을 넣으면
//  위아래가 3.4배로 늘어나 아래쪽 29% 만 보였다(문장·휘장·선반이 잘리고 벽돌이 길쭉). 넣는 그림이 정사각형이면 세로도 가로와 같은 배율이어야 한다.
'use strict';
const fs=require('fs'),path=require('path');
const {R,ROOT}=require('./lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
(async()=>{const{createHarness}=require(path.join(R,'qa','harness.cjs')),h=createHarness({timeoutMs:300000});await h.boot();await h.start();
 const G=JSON.parse(await h.run(`(async()=>{const T=window.__STORYWORLD_TILES_R118__,out=[];closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;
  for(const id of Object.keys(regionById)){let r=null;try{r=getRoom(id,'STORY');}catch(_){continue;}const a=r?.exploration?.surface?.art,s=a?.r118Tiles;if(!s||s.wall==null)continue;out.push({id,file:s.file,rect:a.wallRect,rep:T.wallRepeat?T.wallRepeat(a):null});}
  return JSON.stringify({rows:out,odd:T.wallRepeat?[T.wallRepeat(null),T.wallRepeat({}),T.wallRepeat({wallRect:[0,0,0,5]}),T.wallRepeat({wallRect:[0,0,100,100]}),T.wallRepeat({wallRect:[0,0,297,298]})]:null});})()`));
 ok('벽 그림을 넣는 지역이 있다',G.rows.length>=16,G.rows.length);ok('그 가운데 옛 조각이 정사각형이 아닌 지역이 있다(고칠 대상)',G.rows.some(r=>r.rect[3]/r.rect[2]>1.1),G.rows.map(r=>r.rect).slice(0,4));
 const SQ=q=>Math.abs(q[3]/q[2]-1)<.02;
 for(const r of G.rows){if(r.id==='ep1b06'){ok('ep1b06 맘몬 금고는 사용자 승인 전이라 예전 그대로다',r.rep&&r.rep[0]===1&&r.rep[1]===1,r.rep);continue;}const v=r.rep&&r.rep[1]*r.rect[2]/r.rect[3];ok(r.id+' '+r.file+' 벽 그림의 세로 배율이 가로와 같다',r.rep&&r.rep[0]===1&&(SQ(r.rect)?r.rep[1]===1:Math.abs(v-1)<.01),{rect:r.rect.slice(2),rep:r.rep});}
 ok('경계값: 조각 정보가 없거나 정사각형이면 그대로 1',G.odd&&G.odd.every(q=>q[0]===1&&Math.abs(q[1]-1)<.01),G.odd);
 const s=fs.readFileSync(path.join(ROOT,'r96/client-source/world-tiles-r118.js'),'utf8');ok('칠할 때 이 배율을 쓴다',/wallRepeat\(art\)/.test(s));
 ok('배포 연결: CI 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1740/r1740-wall-aspect-cpu-check.cjs'));
 const f=rows.filter(x=>!x).length;console.log(`R1740 wall aspect cpu: ${rows.length-f}/${rows.length} passed`);process.exit(f?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
