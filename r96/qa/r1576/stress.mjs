// R1576 SW-0027 화면 검사 준비 단계 되풀이 시험(사람이 돌리는 도구, CI 에는 넣지 않음).
// 가끔 실패하던 세 상황을 일부러 만들어 hero-summon-v1/browser.mjs 의 기본 공격 사례만 돈다. 단언은 원본 그대로다.
//  node r96/qa/r1576/stress.mjs <drift|squad|dance|blood|rally|none> [browser.mjs 경로]   (SW_URL=http://127.0.0.1:포트/m0/)
//  SLOW=1400 을 주면 장면마다 그만큼 더 멈춰 느린 CI(게임 1초에 실제 15초쯤)를 흉내 낸다(R1577)
//  drift = 때릴 적이 맞기 전에 영웅 쪽으로 0.12칸 밀림, squad = 헌터 무리 패시브가 앞 공격에서 발동, dance = 앞에서 시작한 군무가 아직 도는 중, rally = 첫 적이 집결 구역(R81) 안에 서 있음(R1723), blood = 슬레이어 피 패시브(BLOOD=swords|needle|lattice)가 앞 공격에서 발동
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),mode=process.argv[2]||'none',src=path.resolve(process.argv[3]||path.join(here,'../hero-summon-v1/browser.mjs'));
let s=fs.readFileSync(src,'utf8');const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('바꿀 자리 1곳이 아님: '+a.slice(0,60));s=s.replace(a,()=>b);};
const heroes={drift:['slayer'],squad:['hunter'],dance:['hwando'],blood:['slayer'],rally:['hwando'],none:['hwando','slayer','hunter']}[mode];if(!heroes)throw Error('모드: drift squad dance blood rally none');
rep("chromiumSandbox:true","chromiumSandbox:false");rep("await p.goto(url.href);","await p.goto(url.href,{timeout:180000});");
rep("import {installRestoreProbe} from './restore-probe.mjs'","import {installRestoreProbe} from '"+path.join(here,'../hero-summon-v1/restore-probe.mjs')+"'");
rep("import('../r444/lib.mjs')","import('"+path.join(here,'../r444/lib.mjs')+"')");
rep("for(const [h,family,limit] of [['seoha','excluded',null],","for(const [h,family,limit] of [");
rep("    const label=sc.label+'-'+h;","    if(!"+JSON.stringify(heroes)+".includes(h))continue;const label=sc.label+'-'+h;");
if(mode==='rally')rep("async function placement(p,h,{requireDamageable=false}={}){\n await quiet(p);","async function placement(p,h,{requireDamageable=false}={}){\n await quiet(p);await STRESS.rally(p);");
rep("    let fx=await (h==='hunter'","    await STRESS.before(p);let fx=await (h==='hunter'");
rep("await mark(p,{id:fx.enemy.id});\n    await p.keyboard.press('KeyA');await waitRow(p,'echo');await capture(p,label","await mark(p,{id:fx.enemy.id});await STRESS.press(p,'echo');\n    await p.keyboard.press('KeyA');await waitRow(p,'echo');await capture(p,label");
rep("walk:{ux:fx.ux,uy:fx.uy,ranged:family==='ranged'}});","walk:{ux:fx.ux,uy:fx.uy,ranged:family==='ranged'}});await STRESS.after(p,fx);await STRESS.press(p,'warp');");
rep("   // Isolated slot only; author a live echo","   console.log('STRESS PASS '+sc.label);await ctx.close();continue;\n   // Isolated slot only; author a live echo");
s=s.replace("\ntry{\n for(const sc of scenarios){",()=>"\nconst STRESS={t0:Date.now(),before:p=>p.evaluate(m=>{const slow="+(+process.env.SLOW||0)+";if(slow){const base=draw;draw=function(...a){const r=base.apply(this,a),end=performance.now()+slow;while(performance.now()<end);return r;};}if(m==='blood')return __STORYWORLD_SLAYER_BLOOD_PASSIVE_R947__.force("+JSON.stringify(process.env.BLOOD||'swords')+");if(m==='squad')return __STORYWORLD_HUNTER_SQUAD_R952__.force("+JSON.stringify(process.env.TIER||'squad')+");},"+JSON.stringify(mode)+").then(async()=>{if("+JSON.stringify(mode)+"==='dance'){await placement(p,'hwando');await p.keyboard.press('KeyT');await p.waitForFunction(()=>__STORYWORLD_DANCES_R74__.moving(player),null,{timeout:20000});}}),\n"
 +" press:async(p,step)=>{console.log('WAIT',step,((Date.now()-STRESS.t0)/1000).toFixed(1)+'s');STRESS.t0=Date.now();const v=await p.evaluate(()=>({squads:__STORYWORLD_HUNTER_SQUAD_R952__.inspect().squads,dance:!!__STORYWORLD_DANCES_R74__.moving(player),shots:projectiles.filter(b=>b.friendly&&!b.dead).length}));console.log('STATE',step,JSON.stringify(v));assert(!v.squads&&!v.dance&&!v.shots,'준비가 덜 된 채 공격 키를 누름: '+step);},\n"
 +" rally:p=>p.evaluate(()=>{const a=room.exploration.worldWardR81.gatherAnchor,e=room.enemies.find(v=>v.hp>0&&!v.boss&&!v.midboss&&v.spawnState==='active');room.enemies.splice(room.enemies.indexOf(e),1);room.enemies.unshift(e);e.x=a.x;e.y=a.y;console.log('rally foe',e.id);}),"
 +" after:async(p,fx)=>"+JSON.stringify(mode)+"!=='drift'?null:p.evaluate(id=>{const e=room.enemies.find(v=>v.id===id),base=tick;let moved=0;tick=function(...a){const r=base.apply(this,a);if(moved<.12){const d=Math.hypot(player.x-e.x,player.y-e.y),k=.012;e.x+=(player.x-e.x)/d*k;e.y+=(player.y-e.y)/d*k;moved+=k;}return r;};},fx.enemy.id)};\ntry{\n for(const sc of scenarios.filter(v=>!process.env.VP||v.label===process.env.VP)){");
if(!s.includes('const STRESS='))throw Error('시작 자리를 못 찾음');
const tmp=fs.mkdtempSync('/tmp/r1576-'),f=path.join(tmp,'run.mjs');fs.writeFileSync(f,s);
const r=spawnSync(process.execPath,[f],{stdio:'inherit',env:{...process.env,SW0027_OUTPUT:path.join(tmp,'out')}});console.log('MODE',mode,'exit',r.status,tmp);process.exit(r.status??1);
