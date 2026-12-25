// R2130 자동 플레이 재기(자가개선 루프의 '재기' 단계). 빌드된 진짜 게임을 Node 안에서 켜고, 같은 봇이 같은 씨앗으로 싸우게 해서 빌드별 손맛 값을 낸다.
// 그림·GPU·손맛 검증이 아니다. 영웅 체력은 늘 가득 채운다(공격 쪽만 잰다).
//  node r96/qa/r2130/bench.cjs --mode story --zone dist01 --level 8 --sec 90 --build none,iai,wind,ink --seed 7
//  node r96/qa/r2130/bench.cjs --mode survival --sec 180 --build none
const {openGame,hyp}=require('../r1672/real-engine.cjs');
const arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1];};
const waitPumped=async(g,p)=>{let done=false,v,e;Promise.resolve(p).then(x=>{done=true;v=x;},x=>{done=true;e=x;});for(let i=0;i<6000&&!done;i++){g.pump(.05);await g.rest();}if(e)throw e;if(!done)throw Error('시간 안에 끝나지 않음');return v;};
// 처치·피해 기록을 엔진 바깥에서 한 겹 감싸 받는다
const PROBE=`(()=>{if(window.__b)return;const b=window.__b={kills:[],hits:0,dmg:0,by:{},hitKeys:new Map(),fxPeak:0,fxSum:0,fxN:0};
 const h=hitEnemy;hitEnemy=function(e,v,o,...r){const a=e?e.hp:0,k=e&&!e.deadRecorded,res=h.call(this,e,v,o,...r);const d=Math.max(0,a-Math.max(0,e?.hp||0));if(d>0){b.hits++;b.dmg+=d;const s=o?.r2130||o?.r590||o?.r945||(o?.r348Clone?'clone348':o?.sourceSlot)||'basic';const q=b.by[s]||(b.by[s]={d:0,n:0});q.d+=d;q.n++;}return res;};
 const k=killEnemy;killEnemy=function(e,...r){const n=e&&!e.deadRecorded,res=k.call(this,e,...r);if(n&&e.deadRecorded)b.kills.push(time);return res;};})()`;
// 봇: 가장 가까운 적에게 다가가고, 공격 키를 누른 채 둔다(A 를 누르고 있으면 스킬도 스스로 나간다 — R597)
const BOT=`(()=>{keys.add('attack');const D=e=>Math.hypot(e.x-player.x,e.y-player.y),E=room.enemies.filter(e=>e.hp>0&&e.spawnState!=='hidden'&&(!e.boss||room.engaged)).sort((a,b)=>D(a)-D(b));if(!E.length)return 0;
 if(D(E[0])<=1.7&&clearLine(player,E[0],room)){window.__nav=[];return E.length;}
 if(!(time<(window.__navAt||0))||!window.__nav?.length){window.__navAt=time+.6;window.__nav=[];for(const b of E.slice(0,8)){const p=clearLine(player,b,room)?[{x:b.x,y:b.y}]:findPath({x:player.x,y:player.y},{x:b.x,y:b.y},room,.3);if(p&&p.length){window.__nav=p.slice(0,80);break;}}
  if(!__nav.length){window.__warps=(window.__warps||0)+1;const b=E[0];for(let i=0;i<24;i++){const a=i*2.399,r=3+(i%4)*.6,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r;if(!blocked(x,y,.4,room)&&clearLine({x,y},b,room)){player.x=x;player.y=y;break;}}}}
 let left=5/30;while(left>1e-6&&__nav.length){const q=__nav[0],k=Math.hypot(q.x-player.x,q.y-player.y),m=Math.min(k,left),x=k?player.x+(q.x-player.x)/k*m:q.x,y=k?player.y+(q.y-player.y)/k*m:q.y;if(blocked(x,y,.25,room)&&!blocked(player.x,player.y,.25,room)){window.__nav=[];window.__navAt=0;break;}player.x=x;player.y=y;left-=m||1e-3;if(k<=m+1e-6)__nav.shift();}
 return E.length;})()`;/* 초당 5칸으로 걷는다. 길이 닿지 않으면(닫힌 문 너머) 그 적 곁으로 옮긴다 */
const PICK=`(()=>{if(!modal)return 0;const c=document.querySelectorAll('[data-r600pick],.r600Cards button,.r600Card')||[];if(c.length){c[0].click?c[0].click():c[0].onclick?.();return 1;}return 0;})()`;
async function open(mode,o){const g=await openGame({seed:+o.seed||7,cheat:false,journey:mode!=='survival'}),{run}=g;
 if(mode==='survival'){await waitPumped(g,run(`__STORYWORLD_SURVIVAL_R600__.start('hwando','${o.diff||'normal'}')`));}
 else{run("window.__STORYWORLD_COOP_SIM_R62__={...__STORYWORLD_COOP_SIM_R62__,authoritativeRegionLoad:()=>true}");
  await waitPumped(g,run(`enterRegion('${o.zone}',null,{layer:'STORY',restore:true})`));
  if(run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await waitPumped(g,run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()'));}g.skip();
  run(`player.level=${+o.level};player.points=${+o.level};`);for(let i=0;i<60;i++)run('__STORYWORLD_AUTOLEVEL_R237__.step(false)');/* 하네스는 setInterval 을 돌리지 않으므로 자동 스킬레벨업을 직접 돌려 점수를 다 쓰게 한다 */}
 run(PROBE);return g;}
async function measure(g,mode,o){const {run,step}=g,sec=+o.sec||60,T=run('window.__STORYWORLD_SKILL_TREE_R2130__');
 if(o.build&&o.build!=='none'){if(!T)throw Error('스킬트리가 없습니다');run(`__STORYWORLD_SKILL_TREE_R2130__.qaBuild(${JSON.stringify(o.build)})`);}
 const t0=run('time');let n=0;const wall=Date.now();
 await step(sec,i=>{n=run(BOT);if(mode==='survival'&&i%6===0)run(PICK);if(i%5===0){const f=run('effects.length');run(`__b.fxPeak=Math.max(__b.fxPeak,${f});__b.fxSum+=${f};__b.fxN++`);}return mode==='survival'||n>0;});
 const r=JSON.parse(run(`JSON.stringify({...__b,hitKeys:0,t:time,lv:${mode==='survival'?'__STORYWORLD_SURVIVAL_R600__.state().lv':'player.level'},ap:attackPower(),left:room.enemies.filter(e=>e.hp>0).length})`));
 const dt=r.t-t0,K=r.kills;let multi=0,best=0;{let i=0;while(i<K.length){let j=i;while(j+1<K.length&&K[j+1]-K[j]<=.35)j++;const m=j-i+1;if(m>=3)multi++;best=Math.max(best,m);i=j+1;}}
 const by=Object.fromEntries(Object.entries(r.by).sort((a,b)=>b[1].d-a[1].d).slice(0,9).map(([k,v])=>[k,Math.round(v.d/r.dmg*100)+'%/'+v.n]));
 return {build:o.build||'none',sec:+dt.toFixed(1),kills:K.length,kpm:+(K.length/dt*60).toFixed(1),dps:Math.round(r.dmg/dt),hits:r.hits,sweep3:multi,bestSweep:best,fxAvg:+(r.fxSum/r.fxN).toFixed(1),fxPeak:r.fxPeak,ap:Math.round(r.ap),lv:r.lv,left:r.left,by,wallMs:Date.now()-wall};}
module.exports={open,measure,waitPumped,BOT,PICK,PROBE,hyp};
if(require.main===module)(async()=>{const mode=arg('mode','story'),o={zone:arg('zone','dist01'),level:arg('level','8'),sec:arg('sec','60'),seed:arg('seed','7'),diff:arg('diff','normal')};
 for(const build of arg('build','none').split(',')){const g=await open(mode,o);const r=await measure(g,mode,{...o,build});console.log(JSON.stringify({mode,zone:mode==='story'?o.zone:undefined,seed:+o.seed,...r}));}process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
