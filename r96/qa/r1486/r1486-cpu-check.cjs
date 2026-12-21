'use strict';
// R1486 최종 결전 읽기 쉽게: 저사양 연결선·방패 유지, 한 줄 안내(방패 n/3·약화 초·다시 솟기까지·안전지대 방향), 물러난 이유 한 줄
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const T=fs.readFileSync(path.join(R,'runtime-text','survival-relic-r1482.js'),'utf8');
const C=fs.readFileSync(path.join(R,'client-source','survival-relic-r1482.js'),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(T===C,'runtime-text 사본 같음');ok(T.includes("REV='R1486-relic-7'"),'판 7(R1515 성유물 아틀라스 34종)');
ok(!T.includes('living(F.boss)&&!low)'),'저사양에서 연결선·방패를 통째로 빼지 않음');
ok(T.includes("ctx.globalAlpha=low?.36:")&&T.includes("if(!low)ctx.setLineDash?.([6,6]);")&&T.includes("{alpha:low?.26:.3}"),'저사양은 실선·고정 밝기');
ok(T.includes("F.zoneHitAt=t;"),'안전지대 피해 시각 기록');
ok(T.includes("finalHud(G(()=>time,0));}catch(e){fail(e);}return r;};}"),'틱마다 안내 갱신');
ok(T.includes("const why=lostWhy(F,G(()=>time,0)),api=F.api;F=null;hudOff();"),'물러날 때 이유·안내 끔');
ok(T.includes("bottom:'182px'"),'자막(136px) 위에 놓음');
new vm.Script(T);n++;
// 규칙 값(죠죠님이 정한 값)은 그대로
ok(T.includes("const FINAL=Object.freeze({obelisks:3,ringR:5.2,shieldMul:.25,regen:.015,burstSecs:10,burstMul:1.6,respawn:25,zoneEvery:15,zoneWarn:3.2,zoneR:2.3,zoneHurt:.5,hpMul:1.8,obeliskHp:.12,winWait:3.2,firstZone:9});"),'결전 수치 그대로');
const i=T.indexOf('// ── R1486'),j=T.indexOf('function drawObelisk(',i);const body=T.slice(i,j);
const c={};vm.createContext(c);
vm.runInContext(`const FINAL={obelisks:3,shieldMul:.25,burstMul:1.6,zoneR:2.3};function G(f,d){try{return f()??d;}catch(_){return d;}}
function inZone(p,spots,r){return spots.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<=r);}function project(x,y){return {x:x*10,y:y*10};}
${body}; this.lostWhy=lostWhy;this.hudParts=hudParts;this.arrowTo=arrowTo;`,c);
ok(/오벨리스크 2개/.test(c.lostWhy({obAlive:2,burstUntil:0},5)),'방패 남은 이유');
ok(/안전지대 밖/.test(c.lostWhy({obAlive:2,zoneHitAt:4.5,burstUntil:0},5)),'안전지대 이유가 먼저');
ok(/약해진 틈/.test(c.lostWhy({obAlive:0,burstUntil:9},5)),'약화 중');
ok(/보스 공격/.test(c.lostWhy({obAlive:0,burstUntil:0},5)),'그 밖');
let p=c.hudParts({obAlive:2,burstUntil:0,respawnAt:0,zone:null},1,0,0,'');ok(p.length===1&&p[0]==='방패 2/3 · 보스 받는 피해 25%','방패 줄');
p=c.hudParts({obAlive:0,burstUntil:7.2,respawnAt:26,zone:null},1,0,0,'');ok(p[0]==='약화 7초 · 보스 받는 피해 160%'&&p[1]==='오벨리스크 다시 솟기까지 25초','약화·다시 솟기');
const Z={obAlive:0,burstUntil:0,respawnAt:0,zone:{at:3,spots:[{x:10,y:0},{x:-20,y:0}]}};
ok(c.arrowTo(Z,0,0)==='→','가까운 안전지대 쪽 화살표');ok(c.arrowTo({zone:{at:3,spots:[{x:0,y:-8}]}},0,0)==='↑','위쪽');
p=c.hudParts(Z,1,0,0,'→');ok(p[0]==='안전지대 → 2.0초','밖이면 방향·초');p=c.hudParts(Z,1,10,0,'→');ok(p[0]==='안전지대 안 · 2.0초','안이면 안');
ok(c.hudParts({obAlive:0,burstUntil:0,respawnAt:0,zone:null},1,0,0,'').length===0,'할 말 없으면 숨김');
// PR #1407 리뷰 고침
const line=k=>{const i=T.indexOf(k);assert(i>=0,k);return T.slice(i,T.indexOf('\n',i));};
ok(!T.includes("if(typeof showDeath==='function'){const base=showDeath;showDeath=function(...a){if(F&&finalLost())return;"),'예전 load 전 감기 없음');
ok(T.includes("window.addEventListener('load',()=>setTimeout(wrapDeath,0),{once:true})"),'모든 스크립트 뒤에 감음');
{const h={F:{x:1},lost:0,calls:[]};vm.createContext(h);vm.runInContext(`function fail(e){throw e;}function finalLost(){lost++;F=null;return true;}
 var showDeath=function(){calls.push('native');};${line('let deathWrap=null;function wrapDeath(){')}
 wrapDeath();const inner=showDeath;showDeath=function(){if(F){calls.push('r600-over');return;}return inner.apply(this,arguments);};/* R600 이 나중에 바깥에 감음 */
 wrapDeath();this.die=()=>showDeath();this.setF=v=>{F=v;};this.again=()=>{const a=showDeath;wrapDeath();return a===showDeath;};`,h);
 h.die();ok(h.lost===1&&h.calls.length===0,'결전 중 쓰러지면 판이 끝나지 않고 물러남(R600보다 먼저)');
 h.die();ok(h.calls.join()==='native','결전 밖은 원래대로');ok(h.again()===true,'두 번 감지 않음');}
{const k={room:{enemies:[]},isBase:true,stats:{}};vm.createContext(k);vm.runInContext(`function G(f,d){try{return f()??d;}catch(_){return d;}}
 function living(e){return !!(e&&e.hp>0);}function cur(){return 1;}function base(){return isBase;}${line('function hiddenUp(r){')}this.hu=hiddenUp;`,k);
 const boss={hp:50},r={hidden:boss};k.room.enemies.push(boss);ok(k.hu(r)===true&&r.hidden===boss,'방에 있으면 살아 있음');
 k.room={enemies:[]};k.isBase=false;ok(k.hu(r)===true&&r.hidden===boss,'탑·일기토 방에서는 지우지 않음');
 k.isBase=true;ok(k.hu(r)===false&&r.hidden===null,'본진 방이 바뀌면 참조를 지워 다시 부를 수 있음');}
{const z={SVh:true,layer:'STORY',room:{survivalR600:{}},F:null};vm.createContext(z);vm.runInContext(`function G(f,d){try{return f()??d;}catch(_){return d;}}function SV(){return {here:()=>SVh};}${line('function arenaOk(){')}this.ok=arenaOk;`,z);
 ok(z.ok()===true,'본진에선 유물 효과');z.room={survivalR600:{duelR1430:true}};ok(z.ok()===false,'일기토는 빼기');
 z.room={survivalR600:{},towerR1431:true};ok(z.ok()===false,'탑은 빼기');z.SVh=false;z.room={towerR1431:true};ok(z.ok()===false,'탑(생존 밖)도 빼기');
 const fr={x:1};z.F={room:fr};z.room=fr;ok(z.ok()===true,'최종 결전은 넣기');}
ok(/function statsNow\(\)\{const r=live\(\);if\(!r\|\|!arenaOk\(\)\)return null;/.test(T),'statsNow 가 자리 확인');
ok(T.includes("hiddenUp:hiddenUp(r),")&&T.includes("&&!hiddenUp(r)&&"),'부르기·상태가 같은 확인을 씀');
{const W=fs.readFileSync(path.join(R,'runtime-text','survival-wings-r1430.js'),'utf8');const el=W.slice(W.indexOf('const EAST='),W.indexOf('\n',W.indexOf('const EAST=')));
 const q={};vm.createContext(q);vm.runInContext(`function G(f,d){try{return f()??d;}catch(_){return d;}}${el}\nlet shape='real';function WG(){return {pure:{EAST:shape==='real'?EAST:EAST.map(e=>[e.id,e.name])}};}${line('function finalId(){')}this.fid=finalId;this.set=v=>{shape=v;};this.last=EAST[EAST.length-1].id;`,q);
 ok(typeof q.last==='string'&&q.fid()===q.last,'실제 R1430 EAST({id,name})로 최종 보스 = 마지막 동쪽 보스(cult04)');ok(q.last==='cult04','마지막은 교만의 사이보그 교주');q.set('arr');ok(q.fid()===q.last,'[id,이름] 모양도 같은 보스');}
// #1409 리뷰 P2: 미리 받기 네트워크 실패 뒤 다시 받기
(async()=>{const TW=fs.readFileSync(path.join(R,'runtime-text','tower-3d-r1431.js'),'utf8');
 ok(TW===fs.readFileSync(path.join(R,'client-source','tower-3d-r1431.js'),'utf8'),'탑 runtime-text 사본 같음');ok(TW.includes("REV='R1431-tower-3d-11'"),'탑 판 11');
 const a0=TW.indexOf('const PROBE_RETRY='),a1=TW.indexOf('\n',TW.indexOf(' if(!keep)assetState=st;return st.promise;}',a0));const src=TW.slice(a0,a1);
 const box={net:false,calls:0,clock:1000};vm.createContext(box);
 vm.runInContext(`const SPEC={duel:4},stats={},assetCache=new Map();let assetState=null;const ROOMS=[{}];function assetsOf(){return {glb:'r.glb',layout:'r.json'};}
 function collisionFromLayout(){return [{min:[3,3],max:[4,4]},{min:[3,3],max:[4,4]},{min:[3,3],max:[4,4]},{min:[3,3],max:[4,4]}];}
 const Date={now:()=>clock*1000};async function fetch(u){calls++;if(!net)throw Error('offline');return {ok:true,json:async()=>({})};}
 ${src}\nthis.probe=probeAssets;this.st=()=>assetState;this.stats=stats;`,box);
 let st=await box.probe(null,true);ok(st.glb===false&&st.err===true,'미리 받기 오프라인 → 실패로 표시');
 box.net=true;st=await box.probe(null,true);ok(st.glb===false,'미리 받기는 5초 안엔 다시 안 받음');
 st=await box.probe(null,false);ok(st.glb===true&&box.st()===st&&box.stats.probeRetries===1,'실제 입장 때는 바로 다시 받아 진짜 GLB 사용(새로고침 없이)');
 box.clock+=60;const c0=box.calls;st=await box.probe(null,true);ok(st.glb===true&&box.calls===c0,'성공한 결과는 다시 받지 않음');
 console.log('R1486 CPU check OK',n,'assertions');})().catch(e=>{console.error(e);process.exit(1);});
