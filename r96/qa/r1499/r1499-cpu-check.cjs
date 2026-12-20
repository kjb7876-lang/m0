'use strict';
// R1499 CPU 검사: 무한의 탑(북쪽 문)에 들어갔다 돌아오면 본진 물결 몹이 들어갈 때 있던 자리에 그대로 되살아나는가.
//  R1485 는 살아 있던 몹 '수'만 적어 두고 코어 7~11칸 둘레에 새로 뿌렸다 → 둥지 근처(코어에서 약 22칸)에 있던 몹이 코어 바로 옆,
//  돌아온 영웅 곁으로 옮겨져 귀환하자마자 싸움(실검무)이 붙었다(r1124 브라우저 검사 2층 진입 시간 초과의 원인).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const T=fs.readFileSync(path.join(R,'runtime-text','survival-wings-r1430.js'),'utf8');
const C=fs.readFileSync(path.join(R,'client-source','survival-wings-r1430.js'),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(T===C,'runtime-text 사본이 client-source와 같다');
new vm.Script(T,{filename:'survival-wings-r1430.js'});n++;
// 모듈을 최소 환경에서 띄워 pure 를 꺼낸다
const ctx={window:{},localStorage:{getItem:()=>null,setItem(){}},console,setTimeout:()=>0,setInterval:()=>0,document:{getElementById:()=>null,createElement:()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},addEventListener(){},querySelector:()=>null}),head:{appendChild(){}},body:{appendChild(){}},addEventListener(){}},Image:function(){},Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,String,JSON,Promise,Error};
vm.createContext(ctx);vm.runInContext(T,ctx);
const W=ctx.window.__STORYWORLD_SURVIVAL_WINGS_R1430__;ok(W&&W.pure,'모듈이 뜬다');
const P=W.pure;ok(typeof P.backSpots==='function','pure.backSpots 있음');
const A={x0:0,y0:0,x1:87,y1:113},c={x:43.5,y:56.5};let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const nests=[{x:64.6,y:61.3},{x:38.1,y:77},{x:21.7,y:50.4},{x:49.4,y:33.9}];
// ① 적어 둔 자리 그대로
let s=P.backSpots(nests,4,A,c,rnd);ok(s.length===4,'수 그대로 4');
ok(s.every((q,i)=>Math.abs(q.x-nests[i].x)<1e-9&&Math.abs(q.y-nests[i].y)<1e-9),'들어갈 때 자리 그대로');
// ② 회귀: 둥지 근처 몹이 코어 곁(돌아온 영웅 자리 43.5,58.3)으로 옮겨지지 않는다
const hero={x:43.5,y:58.3};ok(s.every(q=>Math.hypot(q.x-hero.x,q.y-hero.y)>15),'돌아온 영웅 곁(15칸 안)에 되살지 않음');
// ③ 경기장 밖 자리는 안쪽(.8 여백)으로
s=P.backSpots([{x:-5,y:200},{x:90,y:-3}],2,A,c,rnd);ok(s[0].x===.8&&s[0].y===112.2&&s[1].x===86.2&&s[1].y===.8,'경기장 안으로 당김');
// ④ 자리 기록보다 수가 많으면 남는 몹만 예전처럼 코어 7~11칸 둘레
s=P.backSpots([nests[0]],3,A,c,rnd);ok(s.length===3&&s[0].x===nests[0].x,'첫 몹은 적은 자리');
ok(s.slice(1).every(q=>{const d=Math.hypot(q.x-c.x,q.y-c.y);return d>=7-1e-9&&d<=11+1e-9;}),'남는 몹은 7~11칸 둘레');
// ⑤ 수보다 기록이 많으면 수만큼만, 0 이면 없음, 기록 없음(일기토 간이 계산 귀환)은 전부 둘레
ok(P.backSpots(nests,2,A,c,rnd).length===2,'수만큼만');ok(P.backSpots(nests,0,A,c,rnd).length===0,'0이면 없음');
s=P.backSpots(undefined,5,A,c,rnd);ok(s.length===5&&s.every(q=>{const d=Math.hypot(q.x-c.x,q.y-c.y);return d>=7-1e-9&&d<=11+1e-9;}),'기록 없으면 둘레(일기토 경로 그대로)');
// ⑥ 깨진 기록(NaN·null)은 둘레로
s=P.backSpots([null,{x:NaN,y:3},{x:'a',y:1}],3,A,c,rnd);ok(s.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&Math.hypot(q.x-c.x,q.y-c.y)<=11+1e-9),'깨진 기록은 둘레');
// ⑦ enterWing 이 살아 있는 물결 몹 자리만 적는다(죽은 몹·물결 아닌 몹 빼기), 수는 R1485 와 같다
const ew=T.slice(T.indexOf('function enterWing(k,h){'),T.indexOf('// ── 멀티 ──'));
const w={calls:[],room:{survivalR600:{},enemies:[{r1430Wave:true,hp:5,x:64.6,y:61.3},{r1430Wave:true,hp:3,x:21.7,y:50.4},{r1430Wave:true,hp:0,x:1,y:1},{hp:9,x:2,y:2},{r1430Wave:true,hp:4,deadRecorded:true,x:3,y:3}]}};vm.createContext(w);
vm.runInContext(`function G(f,d){try{return f()??d;}catch(_){return d;}}function fail(e){throw e;}
 ${T.match(/const waveAlive=[^\n]*\n/)[0]}${(T.match(/const waveSpots=[^\n]*\n/)||[''])[0]}
 function waveClean(v){return {n:v.n,phase:v.phase};}const X={busy:false,suspended:false,back:null,w:{n:4,phase:'fight'},S:{i:2,core:{hp:77}}};
 function B(){return {go:(i,o)=>{calls.push([i,o]);return true;}};}let gotApi=null;${ew}; this.X=X;this.enter=()=>enterWing('N',{enter:a=>{gotApi=a;}});this.api=()=>gotApi;`,w);
(async()=>{
 w.enter();await new Promise(r=>setImmediate(r));w.room.enemies.length=0;w.api().resume();
 const sim=w.X.back&&w.X.back.sim;ok(sim&&sim.mobs===2,'수 2(R1485 그대로)');
 ok(Array.isArray(sim.pos)&&sim.pos.length===2&&sim.pos[0].x===64.6&&sim.pos[0].y===61.3&&sim.pos[1].x===21.7,'살아 있는 물결 몹 자리 2개만');
 // ⑧ 돌아올 때 그 자리를 쓴다(entered 의 되살리기 줄)
 ok(/returnMobs\(bk\.sim\.mobs,[^\n]*backSpots\(bk\.sim\.pos,/.test(T),'되살리기가 backSpots(bk.sim.pos) 를 쓴다');/* R1508e: 상한 인자(b.cap() → R1507 waveCap)는 이 검사의 뜻(자리 되살리기)과 무관해 글자 고정에서 뺌 */
 ok(!/for\(let k=0;k<n;k\+\+\)\{const a=Math\.random\(\)\*Math\.PI\*2,d=7\+Math\.random\(\)\*4;waveMob/.test(T),'예전 둘레 뿌리기 직접 줄 없음');
 console.log('R1499 CPU check OK',n,'assertions');
})().catch(e=>{console.error(e);process.exit(1);});
