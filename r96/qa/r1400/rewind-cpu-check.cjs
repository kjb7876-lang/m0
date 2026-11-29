// R1400 CPU 검사 — 게임 시간 되감기(사망 뒤 '저장 지점 불러오기'·슬롯 불러오기·새 여정) 뒤 박자·대기·버프가 미래에 남지 않는지.
// 실행: node r96/qa/r1400/rewind-cpu-check.cjs   (브라우저·빌드 불필요, client-source 를 vm 으로 직접 싣는다)
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const SRC=path.join(__dirname,'../../client-source');
const load=(ctx,f)=>vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),ctx,{filename:f});
function base(extra){
 const store=new Map();
 const ctx={console,Math,Number,JSON,Object,Array,Set,Map,WeakMap,WeakSet,String,Error,Date,Infinity,NaN,isFinite,
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  time:0,started:true,modal:false,loading:false,storyScene:null,auto:false,guide:false,
  safeRegion:()=>false,...extra};
 ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 vm.runInContext('var tick=function(dt){time+=dt;};',ctx);
 return ctx;
}
const results=[];
function check(name,fn){try{fn();results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e&&e.message||e)});}}

// ① R705 반자동 Q 박자
check('R705 semi-auto Q beat resumes right after rewind',()=>{
 let casts=0;const p={hp:10,specialCD:0};
 const ctx=base({auto:true,player:p,__STORYWORLD_HANDO_FINAL_R49__:{autoSpecial(){casts++;p.specialCD=1;}}});
 load(ctx,'semi-auto-r705.js');
 ctx.time=300;p.specialCD=0;ctx.tick(.02);assert.strictEqual(casts,1,'첫 박자');
 ctx.time=20;p.specialCD=0;ctx.tick(.02);assert.strictEqual(casts,2,'되감기 직후 다음 틱에 다시 박자가 돌아야 한다');
});

// ② R597 A키 오토공격 박자
check('R597 auto-A beat resumes right after rewind',()=>{
 let casts=0;const p={hp:10,specialCD:0,resonance:0,egoCD:0,ego:0,samong:0,x:0,y:0,hero:'hwando'};
 const ctx=base({player:p,keys:new Set(['attack']),room:{enemies:[]},HEROES:{hwando:{range:1}},
  __STORYWORLD_HANDO_FINAL_R49__:{autoSpecial(){casts++;p.specialCD=1;},autoTarget:()=>null,rangeFor:()=>0,eligible:()=>false}});
 load(ctx,'auto-attack-r597.js');
 ctx.time=300;p.specialCD=0;ctx.tick(.02);assert.strictEqual(casts,1,'첫 박자');
 ctx.time=20;p.specialCD=0;ctx.tick(.02);assert.strictEqual(casts,2,'되감기 직후 다음 틱에 다시 박자가 돌아야 한다');
 ctx.time=20.1;p.specialCD=0;ctx.tick(.02);assert.strictEqual(casts,2,'정상 진행에서는 0.35초 박자를 지킨다');
});

// ③ R274 손플레이 EGO 겹은 7초를 넘지 않는다
check('R274 manual-bonus stacks drop after rewind',()=>{
 const p={hp:10,ego:0,x:0,y:0,attackCD:0,blinkCD:0,specialCD:0};
 const ctx=base({player:p,room:{enemies:[],engaged:true},route:[],
  hitEnemy:()=>{},hurt:()=>{},gainResonance:()=>{},moveActor:()=>{}});
 load(ctx,'manual-bonus-r274.js');
 const M=ctx.__STORYWORLD_MANUAL_R274__;
 ctx.time=300;p.ego=5;ctx.tick(.02);assert.ok(M.statMult()>1.7,'EGO 겹이 붙어야 한다');
 ctx.time=20;p.ego=0;assert.strictEqual(M.statMult(),1,'되감기 뒤 옛 겹이 남으면 안 된다');
});

// ④ 정적: 고친 자리가 그대로 있는지(다른 오버레이가 덮어쓰지 않았는지)
check('R1400 guards present in sources',()=>{
 const need={'michaela-r247.js':/function clampReady\(\)/,'quest-r840.js':/function rewound\(\)/,'guide-loot-r261.js':/nextPick>T\(\)\+\.5/,
  'boss72-shadows-r1241.js':/if\(now<lastT-\.5\)\{const left=/,'polish-r101.js':/doorPlanAt>time\+\.5/,'play-r111.js':/combatUntil>time\+\.55/,
  'growth-r103.js':/procReadyAt>time\+\.8/,'survival-command-r1124.js':/nextThink>T\(\)\+\.5/,'boss-unique-r1358.js':/mark\.until-T\(\)>MARK\.dur/,
  'auto-attack-r597.js':/if\(next-now>BEAT\)next=-1/,'semi-auto-r705.js':/if\(next-now>BEAT\)next=-1/,'manual-bonus-r274.js':/far=t\+DUR/};
 for(const [f,re] of Object.entries(need))assert.ok(re.test(fs.readFileSync(path.join(SRC,f),'utf8')),f);
});

const ok=results.every(r=>r.ok);
console.log(JSON.stringify({revision:'R1400-rewind-check-1',ok,results},null,1));
process.exitCode=ok?0:1;
