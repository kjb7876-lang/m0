'use strict';
// R1485 무한의 탑 버그 고침 CPU 검사: 다음 층 실패 재시도 간격·쓰러짐 40%·귀환 재시도·층 넘어갈 때 깜빡임·보스 크기 재기 상한
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const T=fs.readFileSync(path.join(R,'runtime-text','tower-3d-r1431.js'),'utf8');
const C=fs.readFileSync(path.join(R,'client-source','tower-3d-r1431.js'),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const seg=(a,b)=>{const i=T.indexOf(a),j=T.indexOf(b,i+1);assert(i>=0&&j>i,a);return T.slice(i,j);};
ok(T===C,'runtime-text 사본이 client-source와 같다');
ok(/REV='R1431-tower-3d-(1[0-9]|[2-9][0-9])'/.test(T),'탑 판 10+');
ok(/const ADV_RETRY=2,DEATH_HP=\.4,BIG_CALLS=240;/.test(T),'상수');
ok(T.includes("&&!(now()-(S.advFailAt??-1e9)<ADV_RETRY)&&doorTrigger("),'문 앞 재시도는 2초 간격');
ok(T.includes("S.phase=stage?prevPhase:'idle';if(stage)S.boss=prevBoss;return false;}"),'실패하면 앞 층 상태·보스 되돌림(날개 밖도)');
ok(!T.includes("(wingProgress?prevPhase:'fight')"),'예전 보스 없는 싸움 상태가 남지 않음');
ok(T.includes('player.hp=Math.max(1,Math.round(G(()=>maxHP(),1)*DEATH_HP))'),'쓰러지면 40%');
ok(!T.includes('player.hp=Math.max(1,G(()=>maxHP(),1));'),'예전 가득 회복 없음');
ok(T.includes("if(S&&S.active&&++tries<8)setTimeout(again,600);"),'귀환 다시 시도');
ok(T.includes("restoreNative(r)")&&T.includes("if(r&&r.__r1431Hidden&&!loadingNext())restoreNative(r);"),'층 읽는 동안 엔진 바닥 되살리지 않음');
ok(T.includes("if((here()||loadingNext())&&"),'층 읽는 동안 확대 유지');
ok(T.includes("const BIG={next:0,top:null,bar:null,n:0,calls:0}")&&T.includes("BIG.calls=0;")&&T.includes("if(++BIG.calls>BIG_CALLS)return;"),'크기 재기 상한');
ok(/function measureBig\(any\)\{[^\n]*?\{const s0=stage\.exploration\.towerR1431\.boss;if\(!any&&Math\.hypot[^\n]*?getElementById\('bossbar'\)/.test(T),'거리 확인이 화면 읽기보다 먼저');
new vm.Script(T,{filename:'tower-3d-r1431.js'});n++;

// advance(): 실패 → 문 되돌림·실패 시각·토스트 1번, 성공 → 기록 없음
const adv=seg('async function advance(){','async function exit(');
function mk(goOk){const c={S:{active:true,floor:3,phase:'cleared',doorOpen:true,best:0},busy:false,entering:0,wingProgress:null,stats:{},msgs:[],t:10,inTower:true};
 vm.createContext(c);vm.runInContext(`var S=this.S,busy=false,entering=0,wingProgress=null,stats=this.stats;const ADV_RETRY=2;
 function now(){return t;}function here(){return inTower;}function toast(m){msgs.push(m);}function fail(e){throw e;}function course(){return null;}
 async function go(f){S.doorOpen=false;return ${goOk};}
 ${adv}; this.advance=advance;this.isBusy=()=>busy;`,c);return c;}
(async()=>{
 const a=mk(false);assert.equal(await a.advance(),false);ok(a.S.doorOpen===true,'실패하면 문이 다시 열림');ok(a.S.advFailAt===10,'실패 시각 기록');
 ok(a.msgs.length===1&&/본진으로 귀환/.test(a.msgs[0]),'토스트 1번·귀환 안내');ok(a.stats.advFails===1,'실패 수');ok(a.isBusy()===false,'busy 풀림');
 const b=mk(true);assert.equal(await b.advance(),true);ok(b.S.advFailAt===undefined&&b.msgs.length===0,'성공은 기록 없음');
 // showDeath: 40% 체력·무적, 귀환 실패 시 다시 시도, 성공 때만 토스트
 const wrap=T.slice(T.indexOf("if(typeof showDeath==='function'){"),T.indexOf('return base.apply(this,a);};}',T.indexOf("if(typeof showDeath==='function'){"))+'return base.apply(this,a);};}'.length);
 const d={player:{hp:0,invincible:0},msgs:[],timers:[],exits:0,okAt:3};vm.createContext(d);
 vm.runInContext(`var S={active:true,floor:7};const DEATH_HP=.4;function G(f,v){try{return f()??v;}catch(_){return v;}}function maxHP(){return 250;}
 function here(){return true;}function toast(m){msgs.push(m);}function fail(e){throw e;}function setTimeout(f){timers.push(f);}
 function exit(){exits++;const k=exits>=okAt;if(k)S.active=false;return Promise.resolve(k);}var showDeath=function(){return 'base';};
 ${wrap}; this.sd=()=>showDeath();`,d);
 d.sd();ok(d.player.hp===100,'체력 40%(250→100)');ok(d.player.invincible===1.5,'잠깐 무적');
 for(let i=0;i<10&&d.timers.length;i++){d.timers.shift()();await new Promise(r=>setImmediate(r));}
 ok(d.exits===3,'귀환 3번째에 성공');ok(d.msgs.length===1&&/돌아왔습니다/.test(d.msgs[0]),'성공 때만 토스트');
 // 탑에 들어갔다 나와도 본진 물결이 남는다(R1430 enterWing)
 const W=fs.readFileSync(path.join(R,'runtime-text','survival-wings-r1430.js'),'utf8');ok(W.includes("const REV='R1430-wings-2'"),'날개 판 2');
 const ew=W.slice(W.indexOf('function enterWing(k,h){'),W.indexOf('// ── 멀티 ──'));
 const w={calls:[],room:{survivalR600:{},enemies:[{r1430Wave:true,hp:5},{r1430Wave:true,hp:3},{r1430Wave:true,hp:0},{hp:9}]}};vm.createContext(w);
 vm.runInContext(`function G(f,d){try{return f()??d;}catch(_){return d;}}function fail(e){throw e;}
 const waveAlive=()=>{let n=0;for(const e of room.enemies)if(e.r1430Wave&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead')n++;return n;};
 function waveClean(v){return {n:v.n,phase:v.phase};}const X={busy:false,suspended:false,back:null,w:{n:4,phase:'fight',junk:1},S:{i:2,core:{hp:77}}};
 function B(){return {go:(i,o)=>{calls.push([i,o]);return true;}};}let gotApi=null;${ew}; this.X=X;this.enter=()=>enterWing('N',{enter:a=>{gotApi=a;}});this.api=()=>gotApi;`,w);
 w.enter();await new Promise(r=>setImmediate(r));w.room.enemies.length=0;w.X.w={n:9,phase:'rest'};
 const back=w.api().resume();ok(back===true&&w.calls.length===1&&w.calls[0][1].back===true,'본진으로 돌아감');
 ok(w.X.back&&w.X.back.sim&&w.X.back.sim.mobs===2&&w.X.back.sim.core===77,'들어갈 때 살아 있던 물결 몹 2·코어 77 기억');ok(w.X.back.sim.w.n===4&&w.X.back.sim.w.phase==='fight','물결 단계 기억');
 console.log('R1485 CPU check OK',n,'assertions');
})().catch(e=>{console.error(e);process.exit(1);});
