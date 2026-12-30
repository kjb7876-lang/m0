/* R1432 — 3D 몹 모델 GPU 자원 놓기(3D 몹 설정을 켰을 때만 일이 생긴다. 화면·게임 규칙 변경 없음).
   문제: 3D 몹 오버레이 12개(r1312·r1315·r1316·r1317·r1322·r1322c·r1329·r1330·r1338·r1343·r1382·r1410)는 한 번 받은 모델(원본 장면·재질)을 계속 들고 있고,
         몹이 사라져도 GPU 에 올린 텍스처·형상을 놓지 않는다 → 3D 를 켜고 여러 지역을 돌면 GPU 메모리가 계속 쌓인다
         (헤드리스 실측: 보스·중간보스 17종을 본 뒤 쉼터에서 GL 텍스처 54MB → 496MB, 버퍼 4MB → 59MB).
   방법: 장면의 'rNNNN-mob3d:<몹 id>' 묶음 가운데 지금 보이는 것의 형상·텍스처를 1초마다 적어 두고,
         · 다른 지역으로 떠난 뒤 awayMs(20초) 넘게 안 보인 것
         · 같은 지역이라도 idleMs(2분) 넘게 안 보인 것(사몽처럼 지역 이름이 안 바뀌는 경우)
         은 dispose() 로 GPU 쪽만 놓는다. 자바스크립트 쪽 그림·정점 자료는 그대로라 다시 보이면 three 가 스스로 다시 올린다(처음 나올 때와 같은 한 번의 올리기).
         재질(셰이더 프로그램)은 놓지 않는다 — 다시 만들 때 끊김이 크다. 3D 몹 묶음이 아닌 것(영웅·무기·지형)은 보지도 않는다. */
(()=>{'use strict';
if(window.__STORYWORLD_MOB3D_GPU_RELEASE_R1432__)return;
const REV='R1432-mob3d-gpu-release-1';
const CFG=Object.freeze({scanMs:1000,awayMs:20000,idleMs:120000});
const NAME=/^r\d+[a-z]?-mob3d:/;
const MAPS=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','aoMap','alphaMap','bumpMap','specularMap','lightMap','gradientMap','matcap'];
const stats={scans:0,tracked:0,released:0,geoReleased:0,texReleased:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
const live=new Map();// 자원 → {seen:마지막으로 보인 때, zone:그때 지역, geo:형상인가}
const zoneNow=()=>{try{return typeof room==='object'&&room?String(room.id||''):'';}catch(_){return '';}};
const sceneNow=()=>{try{return window.__STORYWORLD_PHASE1__?.controller?.state?.three?.scene||null;}catch(_){return null;}};
function mark(res,geo,now,zone){if(!res||typeof res.dispose!=='function')return;const m=live.get(res);if(m){m.seen=now;m.zone=zone;}else live.set(res,{seen:now,zone,geo});}
function walk(o,now,zone,depth){if(!o||(o.visible===false&&!(depth===0&&o.userData?.r3690Off))||depth>24)return;
 if(o.isMesh){mark(o.geometry,true,now,zone);const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m)continue;for(const k of MAPS){const t=m[k];if(t&&t.isTexture)mark(t,false,now,zone);}}}
 const c=o.children;if(c)for(let i=0;i<c.length;i++)walk(c[i],now,zone,depth+1);}
function scan(){
 try{stats.scans++;const now=performance.now(),zone=zoneNow(),scene=sceneNow(),c=scene?.children;
  // 먼저 지금 보이는 것을 적고(오래 멈췄다 돌아온 뒤에도 보이는 것은 지키게), 그다음 안 보인 지 오래된 것을 놓는다.
  if(c)for(let i=0;i<c.length;i++){const g=c[i];if(g&&(g.visible!==false||g.userData?.r3690Off/* 화면 밖에서 잠깐 쉬는 몹(R3690) */)&&NAME.test(String(g.name||'')))walk(g,now,zone,0);}
  for(const [res,m] of live){const age=now-m.seen;if(!(age>CFG.idleMs||(age>CFG.awayMs&&m.zone!==zone)))continue;
   live.delete(res);// 먼저 지운다: dispose 가 던져도 같은 자원을 되풀이해 건드리지 않게
   try{res.dispose();stats.released++;if(m.geo)stats.geoReleased++;else stats.texReleased++;}catch(e){fail(e);}}
  stats.tracked=live.size;
 }catch(e){fail(e);}}
try{setInterval(scan,CFG.scanMs);}catch(e){fail(e);}
window.__STORYWORLD_MOB3D_GPU_RELEASE_R1432__=Object.freeze({revision:REV,config:CFG,scan,
 inspect:()=>({revision:REV,stats:{...stats},lastError,gameplayChanged:false,visualChanged:false,browserVerified:false,GPUVerified:false})});
})();
