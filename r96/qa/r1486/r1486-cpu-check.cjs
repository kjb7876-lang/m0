'use strict';
// R1486 최종 결전 읽기 쉽게: 저사양 연결선·방패 유지, 한 줄 안내(방패 n/3·약화 초·다시 솟기까지·안전지대 방향), 물러난 이유 한 줄
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const T=fs.readFileSync(path.join(R,'runtime-text','survival-relic-r1482.js'),'utf8');
const C=fs.readFileSync(path.join(R,'client-source','survival-relic-r1482.js'),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(T===C,'runtime-text 사본 같음');ok(T.includes("REV='R1486-relic-3'"),'판 3');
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
console.log('R1486 CPU check OK',n,'assertions');
