// R1420 겹친 타격 검사(game-feel 스킬 7단계 "이벤트를 30ms 간격으로 두 번 쏘고, 효과가 정확히 제자리로 돌아오는지") — 게임 코드는 바꾸지 않는 회귀 검사.
//  사용자 2026-12-02 "참고해서 오류없이 이식개선가능한거 골라봐" → "안전하게 다 개선적용".
//  ① R750 적중 방향 화면 반동: 30ms 간격 두 번(약→강, 강→약, 같은 세기)·10ms 간격 세 번 → 마지막 적중 뒤 RISE+FALL(115ms)+5ms 안에 0, 스타일 '' 로 비움.
//     세기는 한 번 칠 때 최댓값을 넘지 않음(쌓임 없음). 약한 두 번째가 강한 첫 반동을 다시 시작해 늘이지 않음.
//  ② R1406 히트스톱: HOLD 는 정확히 .10(공격 0.5초 기준 50ms, 사용자 결정 11-29 14:00Z) — 늘어나도(.14 → 70ms) 줄어도 실패.
//     멈춤은 strike~strike+HOLD 동안만 — 끝나고 .01 뒤에는 자세가 다시 움직인다(멈춤이 길게 남지 않음).
//  정적·CPU 검사(가짜 엔진). GPU·실기기·실플레이 아님.
const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..'),ROOT=path.join(R,'..');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const rd=p=>{try{return fs.readFileSync(path.isAbsolute(p)?p:path.join(R,p),'utf8');}catch(_){return '';}};
const F750=process.env.R1420_R750||'client-source/hit-feel-r750.js',F1406=process.env.R1420_R1347||'client-source/hero-sword-combo-3d-r1347.js';
const S750=rd(F750),S1347=rd(F1406);
ok('R750 overlay present',S750.length>0);ok('R1347/R1406 overlay present',S1347.length>0);
// ---- ① R750 ----
function sandbox(){const store=new Map();let now=1000;const canvases={game:{style:{}},'phase1-webgl':{style:{}},'combat-hud-r51':{style:{}}};
 const sb={console,Math,JSON,Number,String,Object,Array,Map,WeakMap,Set,Date,Error,isFinite,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},performance:{now:()=>now},setTimeout:()=>0,
  document:{getElementById:id=>canvases[id]||null},started:true,modal:null,loading:false,time:5,zoom:1,settings:{reducedMotion:false},
  player:{hero:'lauren',x:10,y:10,attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,hurtAnim:0,guard:false},room:{enemies:[]},
  ctx:{save(){},restore(){},translate(){},getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),drawImage(){}},actorHeight:()=>54,project:(x,y)=>({x:(x-y)*20+300,y:(x+y)*10})};
 sb.window=sb;sb.globalThis=sb;sb.drawHero=function(){};sb.drawEffect=function(){};sb.hitEnemy=function(e,v){if(!e||e.hp<=0)return false;e.hp-=v;return true;};sb.draw=function(){};
 vm.createContext(sb);vm.runInContext(S750,sb,{filename:'r750'});return {sb,canvases,set:v=>{now=v;}};}
const amp=c=>{const m=(c.game.style.translate||'').match(/(-?[\d.]+)px (-?[\d.]+)px/);return m?Math.hypot(+m[1],+m[2]):0;};
function run(hits){const S=sandbox();const e={x:13,y:10,hp:100};S.sb.room.enemies.push(e);let last=0;const samples=[];
 // hits: [{t, v}] — v>=hp 이면 처치(더 센 반동)
 const T=hits.map(h=>h.t),end=Math.max(...T)+220;let hi=0;
 for(let t=T[0];t<=end;t+=5){while(hi<hits.length&&hits[hi].t<=t){S.set(hits[hi].t);if(hits[hi].kill)e.hp=1;S.sb.hitEnemy(e,hits[hi].kill?5:1);if(e.hp<=0)e.hp=100;last=hits[hi].t;hi++;}S.set(t);S.sb.draw();samples.push({t,a:amp(S.canvases),s:S.canvases.game.style.translate||''});}
 return {samples,last};}
function single(kill){return Math.max(...run([{t:1000,kill}]).samples.map(x=>x.a));}
if(S750){
 const p1=single(false),pK=single(true);ok('baseline single hit has a kick',p1>.5,{p1});
 for(const [label,hits] of [['weak→weak 30ms',[{t:1000},{t:1030}]],['weak→kill 30ms',[{t:1000},{t:1030,kill:true}]],['kill→weak 30ms',[{t:1000,kill:true},{t:1030}]],['3 hits 10ms apart',[{t:1000},{t:1010},{t:1020}]]]){
  const r=run(hits),rest=r.samples.filter(x=>x.t>=r.last+120);const peak=Math.max(...r.samples.map(x=>x.a));
  ok(`① ${label}: back to rest (0 px) within 120 ms after the last hit`,rest.length>0&&rest.every(x=>x.a===0),{tail:rest.slice(0,4)});
  ok(`① ${label}: style cleared ('') at rest — no residual translate`,rest.every(x=>x.s===''),{tail:rest.slice(0,2)});
  ok(`① ${label}: peak never exceeds one kill-sized kick (no stacking)`,peak<=pK+1e-6,{peak,pK});}
 {const a=run([{t:1000,kill:true}]),b=run([{t:1000,kill:true},{t:1030}]);const endA=Math.max(...a.samples.filter(x=>x.a>0).map(x=>x.t)),endB=Math.max(...b.samples.filter(x=>x.a>0).map(x=>x.t));
  ok('① weaker second hit 30ms later does not restart/extend the stronger kick',endB===endA,{endA,endB});}
}
// ---- ② R1406 ----
if(S1347){const sb={window:{},localStorage:{getItem:()=>null,setItem(){}},setInterval(){},setTimeout(){},performance:{now:()=>0},Number,Math,Object,String,Array,JSON,RegExp,console,isFinite,Map,WeakMap,Set,WeakSet};
 vm.createContext(sb);let err=null;try{vm.runInContext(S1347,sb,{filename:'r1347'});}catch(x){err=x;}const P=sb.window.__STORYWORLD_SWORD_COMBO_R1347__?.pure;
 ok('R1347 pure API loads',!err&&P&&typeof P.warp==='function',{err:String(err||'')});
 const atk=+((S1347.match(/ATK_SEC=([\d.]+)/)||[])[1]);
 if(P){const ms=P.HOLD*atk*1000;ok(`② hit-stop is exactly 50 ms (HOLD ${P.HOLD} × attack ${atk}s = ${ms.toFixed(1)} ms)`,Math.abs(ms-50)<.5,{ms});
  for(const mv of P.MOVES){const s=mv.strike,w=t=>P.warp(mv,t);const held=w(s);
   let still=true;for(let t=s;t<=s+P.HOLD-1e-9;t+=.005)if(Math.abs(w(t)-held)>1e-9)still=false;
   ok(`② ${mv.id}: pose frozen during strike..strike+HOLD`,still);
   ok(`② ${mv.id}: pose moves again right after the hold (+.01 → recovering)`,w(s+P.HOLD+.01)>held+1e-6,{held,after:w(s+P.HOLD+.01)});
  }}
}
const fail=checks.filter(x=>!x.pass);for(const x of checks)console.log((x.pass?'PASS ':'FAIL ')+x.name+(x.pass?'':' '+JSON.stringify(x.detail||'')));
console.log(`R1420 ${checks.length-fail.length}/${checks.length}`);if(fail.length)process.exit(1);
