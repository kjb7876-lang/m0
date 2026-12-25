// R2160 CPU 검사: 이어하기·불러오기를 하면 영웅이 지역 입구에 섰다가 몇 초 뒤 저장한 자리로 튀던 것.
//  저장한 자리를 옛 작은 지도(30칸) 크기로 자르고 들어가, 화면이 열릴 때는 입구에 있다가 겹겹의 감싸기가 다 끝난 뒤에야(헤드리스 약 4초) 제자리로 왔다.
//  진짜 엔진(빌드 결과)에서 화면이 열리는 순간(banner)부터 끝까지 영웅이 저장한 자리에 있는지 본다.
'use strict';
const fs=require('fs'),path=require('path');const {createHarness}=require('../harness.cjs');
const R=path.join(__dirname,'../..');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'PASS':'FAIL',m);};
const CLEAR='for(let i=0;i<120&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
(async()=>{
 ok(/r96\/qa\/r2160\/r2160-cpu-check\.cjs/.test(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8')),'pages.yml 이 이 검사를 돌림');
 {const c=fs.readFileSync(path.join(R,'client-source/mob-hit-r1156.js'),'utf8');ok(c===fs.readFileSync(path.join(R,'runtime-text/mob-hit-r1156.js'),'utf8'),'실행본과 원본이 같음 mob-hit-r1156.js');ok(/const PROBE=\{/.test(c),'자가 점검용 가짜 몹이 안쪽 그림 고르기에 숨은 오류를 만들지 않음');}
 const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(CLEAR);
 h.run("globalThis.__AT=[];{const b=banner;banner=function(...a){const r=b.apply(this,a);__AT.push([player.x,player.y]);return r;};}");
 const save=()=>JSON.parse(h.run('JSON.stringify(serializeSave())')),load=async s=>{h.run('__AT.length=0');h.context.sv=JSON.parse(JSON.stringify(s));await h.run('restoreSave(sv)');const at=JSON.parse(h.run('JSON.stringify([__AT,[player.x,player.y],room.id,blocked(player.x,player.y,.27,room),started&&!loading,[cam.x,cam.y]])'));h.run(CLEAR);return{open:at[0][0],end:at[1],z:at[2],blk:at[3],ok:at[4],cam:at[5]};};
 const ids=JSON.parse(h.run('JSON.stringify(regions.map(r=>r.id))'));
 const craft=z=>{const i=ids.indexOf(z),s=save();s.zone=z;s.rooms={};delete s.worldMazeR81;delete s.worldR74;s.player.level=Math.max(1,Math.min(50,i));s.player.x=s.player.y=null;s.progress={STORY:Object.fromEntries(ids.slice(0,i).map(k=>[k,true])),DREAM:{}};s.visited=ids.slice(0,i+1);return s;};
 const d=(a,b)=>a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):99;
 for(const z of ['dist00','dist01','dist04','ep1a08','ep1b01','u201','kair04','murder01','restEp1b']){
  const base=await load(craft(z));ok(base.z===z&&base.ok,`${z} 준비`);
  // 입구에서 가장 먼, 보스 구역 밖의 설 수 있는 칸을 저장한 자리로 쓴다
  const q=JSON.parse(h.run(`JSON.stringify((()=>{const L=room.exploration,w=L.worldWardR81?.bossBounds,e=[player.x,player.y];let b=null,m=-1;for(const c of L.floorCells){const x=c[0]+.5,y=c[1]+.5;if(blocked(x,y,.4,room)||w&&x>w[0]-3&&x<w[2]+3&&y>w[1]-8&&y<w[3]+4)continue;const k=Math.hypot(x-e[0],y-e[1]);if(k>m){m=k;b=[x,y];}}return[b,e,m];})())`));
  ok(q[2]>6,`${z} 먼 자리 ${q[0]} (입구에서 ${q[2].toFixed(0)}칸)`);
  h.run(`player.x=${q[0][0]};player.y=${q[0][1]};`);const s=save(),r=await load(s);
  ok(d(r.open,q[0])<.6,`${z}: 화면이 열릴 때 저장한 자리 (${r.open?.map(v=>v.toFixed(1))} / 저장 ${q[0]})`);
  ok(d(r.end,q[0])<.6&&!r.blk&&d(r.cam,q[0])<9,`${z}: 끝난 뒤에도 그 자리`);
  if(z==='dist01'){
   for(const [w,x,y] of [['벽 속',3.2,3.2],['지도 밖',9999,-50],['값 없음',null,null],['글자','a','b']]){const t=JSON.parse(JSON.stringify(s));t.player.x=x;t.player.y=y;const k=await load(t);ok(k.ok&&k.z===z&&!k.blk&&Number.isFinite(k.end[0]+k.end[1]),`깨진 자리(${w})도 설 수 있는 곳에서 시작 ${k.end.map(v=>v.toFixed(1))}`);}
  }}
 console.log((bad?'FAIL ':'R2160 cpu-check PASS ')+(n-bad)+'/'+n);process.exit(bad?1:0);
})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
