'use strict';
const J=v=>JSON.parse(JSON.stringify(v));/* vm 안 객체는 다른 realm 이라 값으로 비교 */
// R1482 CPU 검사: 성유물 표·조합·값, 장착 효과(근접·투사체·배치 영웅 분리·피해 감소·재생), 히든 각성 조건, 히든 보스, 남쪽 최종 결전
// (오벨리스크 보호막 → 폭딜 → 안전지대 → 다시 솟음 → 승리·패배 복귀), 함께 하기·끄기 스위치, 새 WebGL 없음, R720 창·스크립트 순서.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const read=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const src=read('survival-relic-r1482.js'),hd=read('hero-defense-r720.js'),html=read('index.html');

function make(o={}){
 const log={hits:[],hurts:[],gives:[],toasts:[],shots:[],deaths:0,suspends:0,resumes:0,wing:null,bossSpawns:[],spawns:[]};
 let wallet=o.crystals??500;
 const arena={x0:2,x1:28,y0:2,y1:28,w:26,h:26},centre={x:15,y:15};
 const baseRoom={id:'base',survivalR600:{centre,arena,roster:{boss:{name:'원래 보스',profile:{path:'b.webp'}},mid:null,normal:[{name:'몹',profile:{path:'m.webp'}}]}},enemies:[],props:[]};
 const S={active:true,over:false,multi:false,guest:false,ready:true,lv:o.lv??1,diff:'normal'};
 let serial=0;
 const mk=(s,q,extra)=>({id:'e'+(++serial),name:s.name,x:q.x,y:q.y,hp:100,maxHp:100,damage:5,speed:1,cd:1,...extra});
 const ctxStub=new Proxy({},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>{t[k]=v;return true;}});
 const g={console,setTimeout:()=>0,
  time:0,layer:'STORY',loading:false,modal:null,settings:{lowFx:!!o.low},room:baseRoom,TILE:64,zoom:1,ctx:ctxStub,
  player:{hp:200,x:15,y:18,attackCD:0,blinkCD:0,specialCD:0,invincible:0,visible:true},
  VFX:{slash:'v/slash',burst:'v/burst',barrier:'v/barrier',cross:'v/cross',glitch:'v/glitch',heal:'v/heal',bolt:'v/bolt',mark:'v/mark',clock:'v/clock',blink:'v/blink',flare:'v/flare',aura:'v/aura',core:'v/core',crown:'v/crown'},
  PROPS:{clock:'p/time_obelisk.webp'},
  localStorage:{getItem:k=>o.off&&k==='storyworld.r1482.relic'?'{"on":false}':null,setItem(){}},
  document:{getElementById(){return null;},createElement(){return {};},head:{appendChild(){}},querySelectorAll(){return [];}},
  hitEnemy(e,v){log.hits.push(v);e.hp=Math.max(0,e.hp-v);if(e.hp<=0)g.killEnemy(e);return true;},
  makeShot(x,y,a,s,d,opt){log.shots.push(d);return {d};},
  hurt(d){log.hurts.push(d);g.player.hp-=d;return 'hit';},
  maxHP(){return 200;},
  tick(dt){g.time+=dt;},
  killEnemy(e){if(e.deadRecorded)return;e.hp=0;e.deadRecorded=true;},
  showDeath(){log.deaths++;},
  drawHero(){},drawEnemy(){},texture(){return true;},sprite(){return true;},shadow(){},project:(x,y)=>({x:x*10,y:y*10}),actorHeight:()=>60,
  fx(){},toast(t){log.toasts.push(t);},sound(){},floatText(){},ensureImages:()=>Promise.resolve(0)};
 g.window=g;
 g.__STORYWORLD_COOP_SIM_R62__={mode:()=>'off'};
 g.__STORYWORLD_SURVIVAL_R600__={here:()=>g.room===baseRoom,coop:{multi:()=>!!o.multi},
  wings:{S:()=>S,on:()=>true,busy:()=>false,
   boss:(s,q)=>{const e=mk(s,q,{boss:true,r600Boss:true,maxHp:1000,hp:1000});g.room.enemies.push(e);log.bossSpawns.push(e);return e;},
   spawn:(s,q)=>{const e=mk(s,q,{});g.room.enemies.push(e);log.spawns.push(e);return e;},
   guard(){},roster:id=>id==='cult04'?{boss:{name:'마지막 원래 보스',profile:{path:'c.webp',frames:{a:{path:'c1.webp'}}}}}:{boss:null}}};
 g.__STORYWORLD_HERO_DEFENSE_R720__={state:()=>({crystals:wallet}),give:n=>{wallet=Math.max(0,wallet+n);log.gives.push(n);return true;},close(){}};
 g.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__={summary:()=>({kills:o.kills??0})};
 g.__STORYWORLD_SURVIVAL_WINGS_R1430__={registerWing:(side,h)=>{log.wing={side,h};return true;},pure:{EAST:[['dist00','a'],['cult04','b']]}};
 vm.createContext(g);vm.runInContext(src,g);
 const api=g.__STORYWORLD_SURVIVAL_RELIC_R1482__;
 const rnd=v=>vm.runInContext('Math.random=()=>'+v,g);/* drawRoll = 1단계 16종 중 floor(r*16) — R1512(사용자 12-20 24→34종) */
 const pick=id=>{rnd((api.pure.T1.indexOf(id)+.5)/api.pure.T1.length);const r=api.draw();assert(r.ok,JSON.stringify(r));assert.equal(r.id,id);};
 return {g,api,log,S,wallet:()=>wallet,setWallet:v=>{wallet=v;},P:api.pure,pick,rnd};
}

// 1) 표: 34종(16·12·6) · 조합 23(R1512, 사용자 12-20 24→34·13→23) · 결과는 한 단계 위 · 모든 2단계·신화를 만들 수 있다 · 이름 중복 없음 · 값
{const {P}=make();
 assert.equal(P.RELICS.length,34);for(const t of [1,2,3])assert.equal(P.RELICS.filter(r=>r.tier===t).length,[0,16,12,6][t]);
 assert.equal(new Set(P.RELICS.map(r=>r.name)).size,34);assert.equal(P.RECIPES.length,23);for(const id of P.T1)assert(P.RECIPES.some(x=>x[0]===id||x[1]===id),'짝 없는 1단계 없음 '+id);
 const made=new Set();for(const [a,b,c] of P.RECIPES){assert(P.BY[a]&&P.BY[b]&&P.BY[c]);assert.equal(P.BY[a].tier,P.BY[b].tier);assert.equal(P.BY[c].tier,P.BY[a].tier+1);made.add(c);}
 for(const r of P.RELICS)if(r.tier>1)assert(made.has(r.id),r.id);
 const t2=2*P.COST.draw+P.COST.t2,t3=2*t2+P.COST.t3;assert(P.REFUND[1]<P.COST.draw&&P.REFUND[2]<t2&&P.REFUND[3]<t3,'분해로 결정이 늘지 않는다');
 assert(P.COST.draw<45,'R1477 랜덤 소환(45)보다 싸다');assert(P.COST.wake<t3);
 const all=P.sumStats(P.RELICS.map(r=>r.id),true);for(const k in all)assert(all[k]<=P.CAP[k]+1e-9,k);
 assert.equal(P.auraPlan(['edge1','wardA','time1'],false,false).length,3);assert.equal(P.auraPlan(['edge1','wardA','time1'],true,false).length,2,'저사양은 오라 수 줄임');
 assert.equal(P.auraPlan(['edge1','wardA'],false,false)[0].fam,'ward');assert.equal(P.auraPlan([],false,true).length,1);
 assert.deepEqual(J(P.recipeFor(['edge1','x','edge2'],0)),{a:0,b:2,out:'edgeA',cost:P.COST.t2});assert.equal(P.recipeFor(['edge1'],0),null);
 assert.equal(P.recipesFor(['edgeA','edgeB'])[0].out,'edgeM');assert.equal(P.recipesFor(['edgeA','edgeB'])[0].cost,P.COST.t3);}

// 2) 뽑기·분해·칸 한도·결정 부족
{const {api,P,wallet,setWallet}=make({crystals:1000});
 assert(api.draw().ok);assert.equal(wallet(),1000-P.COST.draw);
 for(let i=0;i<5;i++)assert(api.draw().ok);assert.equal(api.state().ids.length,6);assert.equal(api.draw().why,'full');
 const w=wallet();const s=api.sell(0);assert(s.ok);assert.equal(wallet(),w+P.REFUND[1]);assert.equal(api.state().ids.length,5);
 setWallet(10);assert.equal(api.draw().why,'cost');}

// 3) 히든 각성 조건: 2단계 이상 + (Lv.10 또는 보스 처치 3회)
{const {P}=make();
 assert.equal(P.wakeOk(['edge1'],30,9),false);assert.equal(P.wakeOk(['edgeA'],9,2),false);
 assert.equal(P.wakeOk(['edgeA'],10,0),true);assert.equal(P.wakeOk(['wardB'],1,3),true);
 const t=make({crystals:999,lv:1,kills:3});t.pick('edge1');t.pick('edge2');assert(t.api.combine(0).ok);assert(t.api.wake().ok,'탑·동쪽 문 보스 3회로도 각성');}

// 4) 장착 효과
{const t=make({crystals:5000});const {g,log}=t;
 t.pick('edge1');
 const e={hp:1e6,maxHp:1e6};g.hitEnemy(e,100);assert.equal(log.hits.at(-1),108,'근접 공격력 +8%');
 g.hitEnemy(e,100,{vx:1,vy:0});assert.equal(log.hits.at(-1),100,'투사체는 맞을 때 다시 곱하지 않는다');
 g.makeShot(0,0,0,1,50,{friendly:true});assert.equal(log.shots.at(-1),54,'아군 투사체는 쏠 때 +8%');
 g.makeShot(0,0,0,1,50,{friendly:false});assert.equal(log.shots.at(-1),50,'적 투사체는 그대로');
 Object.defineProperty(g.player,'r720Ally',{value:true,configurable:true});g.hitEnemy(e,100);assert.equal(log.hits.at(-1),100,'배치 영웅 몸은 성유물 효과 없음');delete g.player.r720Ally;
 t.pick('ward1');g.hurt(100,{});assert(Math.abs(log.hurts.at(-1)-94)<1e-9,'받는 피해 -6%');
 t.pick('ward2');g.player.hp=100;g.tick(.5);assert(Math.abs(g.player.hp-(100+200*.004*.5))<1e-9,'초당 0.4% 회복');
 t.pick('shade1');g.player.attackCD=1;g.tick(.1);assert(g.player.attackCD<1&&g.player.attackCD>0,'공격 속도');
 t.pick('shade2');t.rnd(0);const nh=log.hurts.length;assert.equal(g.hurt(50,{}),'invulnerable');assert.equal(log.hurts.length,nh,'회피');
 t.rnd(.99);g.hurt(50,{});assert.equal(log.hurts.length,nh+1);}

// 5) 함께 하기·끄기 스위치에서는 아무것도 하지 않는다
{const t=make({multi:true});assert.equal(t.api.draw().why,'off');assert.equal(t.api.state(),null);assert.equal(t.api.panelHtml(500),'');
 const e={hp:1000,maxHp:1000};t.g.hitEnemy(e,100);assert.equal(t.log.hits.at(-1),100);
 const u=make({off:true});assert.equal(u.api.draw().why,'off');assert.equal(u.api.panelHtml(500),'');}

async function toFinal(o){const t=make({crystals:5000,lv:12,...o});const {api,log,g}=t;
 t.pick('edge1');t.pick('edge2');assert(api.combine(0).ok);assert(api.wake().ok);assert(api.summonHidden().ok);g.killEnemy(log.bossSpawns.at(-1));
 const apiW={suspend:()=>{log.suspends++;},resume:()=>{log.resumes++;return true;}};assert.equal(await log.wing.h.enter(apiW),true);return t;}

// 6) 히든 각성 → 히든 보스 → 남쪽 문 → 최종 결전 승리
const t6=(async()=>{const t=make({crystals:5000,lv:12});const {g,api,log,P}=t;
 assert.equal(log.wing.side,'S');assert.equal(log.wing.h.title,'최종 결전의 문');assert.equal(log.wing.h.ready(),false);
 assert.equal(api.wake().why,'cond');
 t.pick('edge1');t.pick('edge2');assert.deepEqual(J(api.state().ids),['edge1','edge2']);
 assert.equal(api.summonHidden().why,'cond');
 const before=t.wallet();assert(api.combine(0).ok);assert.deepEqual(J(api.state().ids),['edgeA']);assert.equal(t.wallet(),before-P.COST.t2);
 const w0=t.wallet();assert(api.wake().ok);assert.equal(t.wallet(),w0-P.COST.wake);assert(api.state().awake);
 const h=api.panelHtml(t.wallet());assert(h.includes('data-r1482hidden')&&h.includes('히든 각성 완료'));
 assert(api.summonHidden().ok);const hb=log.bossSpawns.at(-1);assert(hb.r1478Hidden||hb.r1482Hidden);assert(hb.name.startsWith('히든 보스 · 원래 보스'));assert.equal(hb.maxHp,1500);
 assert.equal(api.summonHidden().why,'cond','살아 있는 동안 또 부르지 않는다');
 const w1=t.wallet();g.killEnemy(hb);assert.equal(t.wallet(),w1+P.REWARD.hidden);assert(api.state().hiddenBeaten);assert.equal(log.wing.h.ready(),true);
 const apiW={suspend:()=>{log.suspends++;},resume:()=>{log.resumes++;return true;}};
 g.room.enemies.push({hp:50,name:'남은 몹'});
 assert.equal(await log.wing.h.enter(apiW),true);assert.equal(log.suspends,1);
 const fb=log.bossSpawns.at(-1);assert(fb.r1482Final);assert.equal(fb.name,'최종 결전 · 마지막 원래 보스');assert.equal(fb.maxHp,1800);
 assert(!g.room.enemies.some(e=>e.name==='남은 몹'),'남은 물결 몹은 치운다');
 const obs=g.room.enemies.filter(e=>e.r1482Obelisk);assert.equal(obs.length,3);for(const o of obs){assert.equal(o.speed,0);assert.equal(o.damage,0);assert.equal(o.name,'재생 오벨리스크');}
 assert.equal(log.wing.h.ready(),false,'결전 중 문은 닫힘');
 const steps=sec=>{for(let k=0;k<Math.ceil(sec/.25);k++)g.tick(.25);};const mul=1+.14+.2;/* edgeA 공격력 +14% + 각성 +20% */
 g.tick(.1);g.hitEnemy(fb,100);assert(Math.abs(log.hits.at(-1)-100*P.FINAL.shieldMul*mul)<1e-6,'보호막 ×0.25');
 fb.hp=1000;g.tick(1);assert(fb.hp>1000,'오벨리스크가 살아 있으면 재생');
 for(const o of obs){o.hp=0;o.deadRecorded=true;}g.tick(.1);assert(api.state().final.burst);
 g.hitEnemy(fb,100);assert(Math.abs(log.hits.at(-1)-100*P.FINAL.burstMul*mul)<1e-6,'폭딜 ×1.6');
 assert.equal(api.state().final.obAlive,0);
 let guard=0;while(!api.state().final.zone&&guard++<60)g.tick(.5);assert(api.state().final.zone,'안전지대 경고');
 g.player.x=-50;g.player.y=-50;let nh=log.hurts.length;steps(P.FINAL.zoneWarn+.05);assert.equal(log.hurts.length,nh+1,'밖에 있으면 큰 피해');
 steps(P.FINAL.respawn);assert.equal(g.room.enemies.filter(e=>e.r1482Obelisk&&e.hp>0).length,3,'오벨리스크 다시 솟음');
 guard=0;while(!api.state().final.zone&&guard++<60)g.tick(.5);assert(api.state().final.zone);
 const spots=vm.runInContext('0',g);/* 안전지대 안 확인은 pure.inZone */assert(P.inZone({x:1,y:1},[{x:1.5,y:1}],P.FINAL.zoneR));assert(!P.inZone({x:9,y:9},[{x:1,y:1}],P.FINAL.zoneR));
 const w2=t.wallet();fb.hp=0;fb.deadRecorded=true;g.tick(.1);assert.equal(t.wallet(),w2+P.REWARD.final);assert(api.state().finalWon);
 steps(P.FINAL.winWait+.1);assert.equal(log.resumes,1,'승리 뒤 본진으로');assert.equal(api.state().final,null);assert.equal(log.wing.h.ready(),false,'한 판에 한 번');})();

// 7) 결전 중 쓰러지면 판을 끝내지 않고 40%로 본진에, 문은 다시 열린다
const t7=(async()=>{const t=await toFinal();const {g,log}=t;
 g.player.hp=0;g.showDeath();assert.equal(log.deaths,0);assert.equal(g.player.hp,80);assert.equal(log.resumes,1);assert.equal(log.wing.h.ready(),true);
 g.showDeath();assert.equal(log.deaths,1,'결전 밖 죽음은 원래대로');})();

// 8) 새 WebGL·새 캔버스 없음, 그림은 기존 그린 그림(VFX·PROPS) 사용, R720 창·스크립트 순서
assert(!/getContext\s*\(/.test(src)&&!/createElement\(\s*['"]canvas/.test(src));
assert(/PROPS\.clock/.test(src)&&/VFX\.heal/.test(src));
assert(hd.includes('R1482()?.panelHtml?.(st.crystals)')&&hd.includes('R1482()?.bind?.(render)')&&hd.includes('relicHtml+String(')&&hd.indexOf('relicHtml+String(')>hd.indexOf('r720Slots'));/* R1515: 성유물 칸은 배치 자리 아래 */
const at=s=>html.indexOf('<script src="./'+s+'"></script>');
assert(at('survival-relic-r1482.js')>at('survival-tower-progression-r1477.js')&&at('survival-tower-progression-r1477.js')>0,'R1477 뒤');
assert(at('hero-defense-r720.js')>0&&at('hero-defense-r720.js')<at('survival-relic-r1482.js'),'R720 뒤');
assert(at('survival-wings-r1430.js')>0&&at('survival-wings-r1430.js')<at('survival-relic-r1482.js'),'R1430 뒤');

// 9) R1483: 짝 보정 · 흡혈 한도 · 합계 효과 다시 셈 · 오라 계획 재사용 · 조합표
{const {P}=make();
 assert.equal(P.drawRoll(()=>0),P.T1[0],'옛 부르기 그대로');
 const nopity=P.drawRoll(()=>0,['shade3'],P.PITY-1);assert.equal(nopity.pity,false);
 const p=P.drawRoll(()=>0,['edge3','ward3'],P.PITY);assert(p.pity);assert(['edge1','ward1'].includes(p.id),'가진 조각의 짝');
 assert.equal(P.drawRoll(()=>0,['edge1','edge2'],9).pity,false,'이미 조합이 있으면 보정 없음');
 assert.deepEqual(J(P.partners(['shade3'])),['time1','shade4']);/* R1512: 달실 매듭(shade4+shade3) 조합 추가 */
 assert(P.bookHtml(['edge1']).includes('조합표'));}
{const t=make({crystals:5000});const {api,g,P}=t;
 t.pick('shade3');t.pick('ward3');t.pick('edge3');assert.equal(api.state().ids.length,3);
 t.rnd(0);const r=api.draw();assert(r.ok&&r.pity,'3번 연속 조합 없음 → 다음은 짝');assert(P.hasT2(api.state().ids));
 assert(api.panelHtml(t.wallet()).includes('조합표'));}
{const t=make({crystals:5000});const {api,g,log}=t;
 t.pick('edge2');t.pick('edge1');assert(api.combine(0).ok);/* edgeA 흡혈 4% */
 const e={hp:1e9,maxHp:1e9};g.player.hp=10;for(let i=0;i<20;i++)g.hitEnemy(e,1000);
 assert(Math.abs(g.player.hp-(10+200*.04))<1e-6,'1초 안 흡혈은 최대 체력 4%까지');
 g.tick(1);for(let i=0;i<20;i++)g.hitEnemy(e,1000);assert(Math.abs(g.player.hp-(10+200*.08))<1e-6,'1초 뒤 다시 4%');
 t.pick('ward1');const s0=api.state().stats;assert(s0.dr>0);api.sell(api.state().ids.indexOf('ward1'));t.pick('edge3');
 const s1=api.state().stats;assert(!s1.dr&&s1.boss>0,'칸 수가 같아도 합계를 다시 셈');
 const b0=api.inspect().stats.auraBuilds;for(let i=0;i<30;i++)g.drawHero();const b1=api.inspect().stats.auraBuilds;assert(b1-b0<=1,'오라 계획은 바뀔 때만');}
Promise.all([t6,t7]).then(()=>console.log('R1482 CPU check OK')).catch(e=>{console.error(e);process.exit(1);});
