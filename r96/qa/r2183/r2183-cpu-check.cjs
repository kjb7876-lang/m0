// R2183 — 맘몬 두 지역(ep1b06 맘몬의 금고, ep1b06b 눈보라 속의 소년)의 몹이 다른 지역과 똑같이 움직이는지 진짜 엔진으로 견준다.
//  사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게".
//  같은 몹을 같은 자리에 두고 방 이름만 바꿔 가며, 아홉 파일이 내는 값이 기준 지역(ep1b05)과 같은지 본다.
'use strict';const fs=require('node:fs'),path=require('node:path');const R=path.join(__dirname,'..','..');
let fails=0;const ok=(n,v,d)=>{if(!v)fails++;console.log((v?'PASS ':'FAIL ')+n+(v||d===undefined?'':' '+JSON.stringify(d)));};
const FILES=['enemy-face-r444.js','enemy-face-final-r1371.js','mob-sway-r1439.js','mob-motion-consistency-r1226.js','dys-ranged-r1210.js','pos-steady-r1234.js','enemy-rules-r1053.js','projectile-sheets-r912.js','projectile-size-r911.js'];
const ZONES=['ep1b05','ep1b06','ep1b06b'],SKIP="for(let i=0;i<120&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);";
(async()=>{
 for(const f of FILES){const s=fs.readFileSync(path.join(R,'client-source',f),'utf8');
  ok(f+': 맘몬 예외 코드가 없다',!/mammon|ep1b06/i.test(s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/.*$/mg,'')));
  ok(f+': 실행본이 원본과 같다',s===fs.readFileSync(path.join(R,'runtime-text',f),'utf8'));}
 const {createHarness}=require('../harness.cjs');const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);
 h.run("{const ids=regions.map(r=>r.id);for(const k of ids.slice(0,ids.indexOf('ep1b07')))progress.STORY[k]=true;}");await h.run('restoreSave(JSON.parse(JSON.stringify(serializeSave())))');
 const got={};
 for(const z of ZONES){await h.run(`enterRegion('${z}',null,{layer:'STORY',restore:true,difficultyR63:'normal'})`);h.run(SKIP);
  ok(z+' 에 들어갔고 적이 있다',h.run(`room.id==='${z}'&&room.enemies.length>10`)===true);
  // ① 그 지역의 진짜 몹·보스 모두
  got[z]=JSON.parse(h.run(`(()=>{const F=__STORYWORLD_ENEMY_FACE_R444__,E=__STORYWORLD_ENEMY_RULES_R1053__;const mobs=room.enemies.filter(e=>!e.persona&&!e.r170Tower&&!e.r446Pillar&&!e.r251Circle&&!e.prop&&!e.object&&!e.r193Tower&&!e.towerR193);
   for(const e of mobs){if(!(e.hp>0))e.hp=e.maxHp;try{drawEnemy(e);}catch(_){}}
   const noFace=mobs.filter(e=>typeof F.left(e)!=='boolean').map(e=>e.name),bosses=mobs.filter(e=>e.boss||e.midboss);
   return JSON.stringify({n:mobs.length,noFace:noFace.length,bosses:bosses.length,major:bosses.filter(e=>E.major(e)).length});})()`));
  const g=got[z];ok(z+': 몹 '+g.n+'마리 모두 보는 쪽이 정해진다(R444)',g.n>10&&g.noFace===0,g);ok(z+': 보스·중간보스에 전투 규칙(R1053)이 걸린다',g.bosses>=1&&g.major===g.bosses,g);
  // ② 같은 몹을 같은 자리에 두고 방만 다르게: 제자리 떨림(R1234)·걸음 표시(R1439)·원거리 공격(R1210)
  got[z].same=JSON.parse(h.run(`(()=>{const b=room.enemies.find(e=>!e.boss&&!e.midboss);const e={...b,id:'r2183',name:'유리 망령',nativeId:'x',hp:50,maxHp:50,spawnState:'active',disabled:false,boss:false,midboss:false,wardChampionR81:false,attack:null,state:'walk',hitTimer:0,rangedWindup:0,x:10,y:10,r1439Moving:false,miniBoss:false};
   const S=__STORYWORLD_POS_STEADY_R1234__,W=__STORYWORLD_MOVE_SWAY_R1439__,D=__STORYWORLD_DYS_RANGED_R1210__;const t0=time;let sway=0;const n0=S.inspect().stats.steadied;
   for(let i=0;i<60;i++){time+=1/30;e.x=10+(i%2?.12:0);try{drawEnemy(e);}catch(_){}}const calm=S.inspect().stats.steadied-n0;
   for(let i=0;i<40;i++){time+=1/30;e.x+=1.4/30;W.post(e,[{kind:'image',sourcePath:'a/b.webp',sourceRect:[0,0,9,9],points:[[0,0],[50,0],[50,100],[0,100]]}],0);sway=Math.max(sway,Number(e.r1439Sway)||0);}
   const r={steady:calm>20,moving:e.r1439Moving,sway:sway>.5,shoots:D.eligible(e),role:D.effRole(e)};time=t0;return JSON.stringify(r);})()`));}
 const A=got.ep1b05.same;ok('기준 지역에서 값이 실제로 움직인다(빈 비교 아님)',A.moving===true&&A.sway===true&&A.shoots===true&&A.steady===true,A);
 for(const z of ['ep1b06','ep1b06b'])ok(z+': 같은 몹이 ep1b05 와 똑같이 움직이고 쏜다',JSON.stringify(got[z].same)===JSON.stringify(A),got[z].same);
 console.log('R2183 CPU: '+(fails?fails+' FAIL':'모두 통과'));process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
