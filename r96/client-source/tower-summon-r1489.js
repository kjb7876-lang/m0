// R1489 무한의 탑 보스 소환(12-17, 죠죠 "무한의탑에서 보스들이 3d몹도 보스에 맞게 소환하게해줘 중간보스급으로")
//  탑 보스가 싸우는 동안 자기 테마에 맞는 3D 몹을 중간보스급으로 불러낸다.
//  · 고르는 차례: 1) 보스가 원래 사는 지역의 3D 몹(중간보스 먼저, 다음 일반 몹, 다음 그 지역의 다른 보스)
//                 2) 탑 명단(R1431 roster)의 같은 지역 3D 보스  3) 같은 장(지역 번호 앞부분이 같은 곳)  4) 명단에서 가까운 차례.
//    3D 표(R1396 table·towerTable)에서 '3d' 인 것만 — 탑 방에서는 그 표대로 3D 로 그려진다. 2D 단계(저사양·문맥 잃음)면 2D 로 나온다.
//  · 세기: 중간보스(actor3 mid) 몸에 보스 최대 체력의 22%, 보스 공격력의 50%. 주기(cycle)가 오르면 보스를 따라 함께 오른다.
//  · 때: 보스 체력 75%·50%·25% 를 처음 지날 때, 또는 싸움 20초·42초·64초가 지나도 그 차례가 안 왔으면(오래 버티는 싸움).
//    한 번에 1마리(2주기부터 2마리), 살아 있는 소환은 2마리(3주기부터 3마리)까지.
//  · 불러낼 때 보스가 R61 소환 동작(.85초 멈춰 모으기)을 하고, 그 자리에 빛 터짐. 소환된 몹은 R61 기본 소환을 다시 하지 않는다.
//  · 보스가 쓰러지면 남은 소환은 함께 사라진다(층 정리·문 열기는 R1431 그대로). 층을 떠나면 그 층 것은 버린다.
//  · 3D 모델은 층이 시작되면 미리 읽는다(오버레이 warm). 다른 지역 몹은 2D 그림도 미리 건다. 새 그림·새 리깅은 만들지 않는다.
//  · 고정값(크리스털 값·각성 조건·결전 FINAL)은 건드리지 않는다.
//  끄기: localStorage storyworld.r1489.summon = '0'.
//  판 4(#1420 병합 뒤 자동 리뷰 3건, 12-18): ① 중간보스 층(R1431 이 room.engaged 를 끄는 층)에서도 소환이 R61 정리에 바로 지워지지 않게,
//    적 틀(tickEnemies) 동안만 R61 표시를 잠시 내려 두었다가 되돌린다(죽는 처리는 R61 길 그대로 — 보상 없음).
//    ② 소환 몸 id 를 층마다 1부터 다시 세지 않고 페이지 전체에서 늘 올라가게(같은 지역 층이 이어질 때 3D 그리는 쪽 기억과 엇갈리지 않게).
//    ③ 그리는 쪽이 지역·보스 여부로 거르는 모델(R1312 뿌리·R1315 기사/탐식·R1329·R1338 발록·사몽 전용·마지막 결전 2D 방)은 그 탑 방에서 3D 로 그려질 때만 후보.
//  판 5(#1439 병합 뒤 자동 리뷰, 12-18): R61 은 적 틀 '안'에서 소환 동작의 onRelease 를 부르므로, 중간보스 층에서 그 틀에 새로 나온 소환도
//    처음부터 R61 표시를 내려 둔 채 태어나게 한다(틀이 끝나면 되돌림). 기존 소환 보호·보상 없음은 그대로.
//  미검증: 실제 화면(GPU)·실기기 손맛. CPU 검사 r96/qa/r1489.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_SUMMON_R1489__)return;
const REV='R1489-tower-summon-5',KEY='storyworld.r1489.summon';
const C=Object.freeze({AT:Object.freeze([.75,.5,.25]),FIRST:24,EVERY:26,HP:.18,DMG:.38,WAVE:1,WAVE_C:2,MAX:2,MAX_C:3,KINDS:3,RING:2.4,EDGE:1.2,GRACE:.9,AGGRO:80,CAST:.85,CAST_WAIT:1.5});
const APIS=Object.freeze({r1312:'__STORYWORLD_MOB3D_R1312__',r1315:'__STORYWORLD_MOB3D_R1315__',r1316:'__STORYWORLD_MOB3D_R1316__',r1317:'__STORYWORLD_MOB3D_R1317__',r1322:'__STORYWORLD_MOB3D_R1322__',r1322c:'__STORYWORLD_BOSS3D_R1322C__',r1329:'__STORYWORLD_MOB3D_R1329__',r1330:'__STORYWORLD_MOB3D_R1330__',r1338:'__STORYWORLD_BALROG3D_R1338__',r1343:'__STORYWORLD_MOB3D_R1343__',r1382:'__STORYWORLD_MOB3D_R1382__',r1410:'__STORYWORLD_MOB3D_R1410__'});
/* 판 4 ③: 그리는 쪽이 지역·보스 여부로 걸러 내는 것(각 파일에서 그대로 옮김, CPU 검사가 원본과 맞는지 다시 읽어 본다) */
const ZONE_ONLY=Object.freeze({r1312:Object.freeze(['dist00']),r1329:Object.freeze(['dist01','dist02','dist03','dist06','ep1a10']),r1338:Object.freeze(['dist06'])});
const KIND_ZONE=Object.freeze({'r1315:knight':'ep1b08'});/* R1315 는 종류마다 제 지역에서만, 보스 종류는 보스 몸에만 */
const NEVER=new Set(['r1315:glutton','r1410:enemyCommandEntity','r1410:enemyCommandCraft']);/* 보스 몸 전용 · 사몽 방 전용 */
const NO3D_TAGS=new Set(['r1410','r1322','r1322c','r1330','r1343','r1382']),NO3D=new Set(['last302','last303']);
function fits(key,roomId){const k=String(key||''),tag=k.split(':')[0],z=String(roomId||'');if(!tag||NEVER.has(k))return false;
 if(Object.prototype.hasOwnProperty.call(KIND_ZONE,k))return KIND_ZONE[k]===z;if(tag==='r1315')return false;
 if(ZONE_ONLY[tag])return ZONE_ONLY[tag].includes(z);if(NO3D_TAGS.has(tag)&&NO3D.has(z))return false;return true;}
const NAME_EXTRA=Object.freeze({'r1315:glutton':'최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'});
const stats={floors:0,pools:0,empty:0,waves:0,spawned:0,cleared:0,warmed:0,errors:0};
let lastError=null;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const fin=v=>Number.isFinite(v);
function fail(e){stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);}

// ───────── 순수 함수(검사용으로 내보냄) ─────────
const exactName=n=>String(n||'').replace(/^중간보스\s*·\s*/,'').replace(/\s+(후속 증원|증원|추격대)$/,'').trim();
const baseName=n=>exactName(n).replace(/\s+\d+$/,'').trim();
// 장: 지역 번호의 끝 두 자리를 뗀 앞부분(ep1b04→ep1b, cult03→cult, u206→u2, last301→last3)
const chapterOf=id=>String(id||'').replace(/\d{2}$/,'');
// 이름 → 3D 표 열쇠('tag:kid'). 같은 이름이 여럿이면 먼저 나온 것.
function nameKeys(names,table){const m=new Map();for(const key of Object.keys(names||{})){if((table||{})[key]!=='3d')continue;const nm=exactName(names[key]);if(nm&&!m.has(nm))m.set(nm,key);}return m;}
function keyOf(map,name){return map.get(exactName(name))||map.get(baseName(name))||null;}
// 소환 후보: boss={zone,name,key}, zoneMobs=[{name,boss,mid,src}](보스 지역의 원래 몹), roster=[{zone,name,key,mid}](탑 명단, 차례대로)
function poolOf(boss,zoneMobs,roster,map,max){max=max||C.KINDS;const out=[],seen=new Set([boss&&boss.key].filter(Boolean)),bossName=exactName(boss&&boss.name);
 const add=(key,name,zone,src,from)=>{if(out.length>=max||!key||seen.has(key)||exactName(name)===bossName||!fits(key,boss&&boss.zone))return;seen.add(key);out.push({key,name:exactName(name),zone,src:src||null,from});};
 const rank=m=>m.mid?0:m.boss?2:1;
 for(const m of (zoneMobs||[]).filter(m=>m&&m.name).slice().sort((a,b)=>rank(a)-rank(b)))add(keyOf(map,m.name),m.name,boss.zone,m.src,'zone');
 const R=(roster||[]).filter(r=>r&&r.key),bi=Math.max(0,R.findIndex(r=>r.key===boss.key&&r.zone===boss.zone));
 for(const r of R)if(r.zone===boss.zone)add(r.key,r.name,r.zone,null,'roster');
 const ch=chapterOf(boss.zone),near=R.map((r,i)=>({r,d:Math.abs(i-bi)})).sort((a,b)=>a.d-b.d);
 for(const {r} of near)if(chapterOf(r.zone)===ch)add(r.key,r.name,r.zone,null,'chapter');
 for(const {r} of near)add(r.key,r.name,r.zone,null,'near');
 return out;}
// 이번 틀에 불러낼 수: frac=보스 체력 비율, age=싸움 시간(초), done=이미 지난 차례 수, alive=살아 있는 소환 수
function wavePlan(frac,age,done,alive,cycle){const at=C.AT;let due=done;while(due<at.length&&(frac<=at[due]||age>=C.FIRST+due*C.EVERY))due++;
 if(due===done)return {n:0,done};const per=cycle>=1?C.WAVE_C:C.WAVE,cap=cycle>=2?C.MAX_C:C.MAX;return {n:Math.max(0,Math.min((due-done)*per,cap-alive)),done:due};}
function addStats(boss){const hp=Math.max(1,Math.round((+boss.maxHp>0?+boss.maxHp:+boss.hp>0?+boss.hp:1)*C.HP)),dmg=(+boss.damage>0?+boss.damage:8)*C.DMG;return {hp,dmg};}
// 보스 둘레 자리(결투단 안쪽): i 번째, 모두 n 마리
function ringAt(cx,cy,i,n,A,phase){const a=(phase||0)+Math.PI*2*(i+.5)/Math.max(1,n);let x=cx+Math.cos(a)*C.RING,y=cy+Math.sin(a)*C.RING;
 if(A){x=Math.max(A.x0+C.EDGE,Math.min(A.x1-C.EDGE,x));y=Math.max(A.y0+C.EDGE,Math.min(A.y1-C.EDGE,y));}return {x,y};}

// ───────── 게임 쪽 ─────────
const on=()=>G(()=>localStorage.getItem(KEY),null)!=='0';
const towerApi=()=>G(()=>window.__STORYWORLD_TOWER_R1431__,null);
const inTower=()=>{const r=G(()=>room,null);return r&&r.towerR1431===true&&r.towerInfoR1431&&r.exploration&&r.exploration.towerR1431?r:null;};
const gameTime=()=>{const t=G(()=>time,NaN);return fin(t)?t:G(()=>performance.now()/1000,0);};
const per=new WeakMap(),nativeCache=new Map();
/* 판 4 ②: 소환 몸 id — 페이지 전체에서 늘 올라가는 수 + 읽은 때 표시(저장에서 되살린 것과도 겹치지 않게) */
let uid=0;const NONCE=Math.floor((+G(()=>Date.now(),0)||0)/1000).toString(36);
function names3d(){const out=Object.assign({},NAME_EXTRA);for(const tag of Object.keys(APIS)){const nm=G(()=>window[APIS[tag]].names,null);if(nm)for(const kid of Object.keys(nm))out[tag+':'+kid]=String(nm[kid]);}return out;}
function table3d(){const M=G(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__,null);return Object.assign({},G(()=>M.table(),null)||{},G(()=>M.towerTable(),null)||{});}
function nativeMobs(zone){if(nativeCache.has(zone))return nativeCache.get(zone);let list=[];const mk=G(()=>makeRoom,null);
 try{const t=typeof mk==='function'?mk(zone,'STORY'):null;list=((t&&t.enemies)||[]).filter(e=>e&&e.profile&&e.name).map(e=>({name:e.name,boss:!!e.boss,mid:!e.boss&&!!e.midboss,src:e}));}catch(e){fail(e);}
 if(nativeCache.size>24)nativeCache.delete(nativeCache.keys().next().value);nativeCache.set(zone,list);return list;}
function srcFor(ent){if(ent.src)return ent.src;const n=exactName(ent.name),b=baseName(ent.name);const m=nativeMobs(ent.zone).find(x=>exactName(x.name)===n)||nativeMobs(ent.zone).find(x=>baseName(x.name)===b);return m?m.src:null;}
function warm(pool){for(const p of pool){const [tag,kid]=String(p.key).split(':'),api=tag&&APIS[tag]&&G(()=>window[APIS[tag]],null);if(!api||!kid)continue;
  try{if(typeof api.warm==='function'){api.warm(kid);stats.warmed++;}}catch(e){fail(e);}}}
/* #1420 리뷰(제미나이 G1-c): 다른 지역 몹을 찾느라 한 틀에 makeRoom을 여러 번 부르지 않게, 처음 읽는 지역은 한 틀에 하나씩 */
function prepare(r,st){try{if(!st.prep){const info=r.towerInfoR1431,entry=info.entry||{};const boss={zone:String(r.id||entry.zone||''),name:entry.name||'',key:entry.key||''};
  const map=nameKeys(names3d(),table3d()),roster=G(()=>towerApi().roster(),[])||[];st.prep={boss,pool:poolOf(boss,nativeMobs(boss.zone),roster,map),i:0};return;}
  const P=st.prep;while(P.i<P.pool.length){const p=P.pool[P.i];if(!p.src){const fresh=!nativeCache.has(p.zone);p.src=srcFor(p);P.i++;if(fresh&&P.i<P.pool.length)return;}else P.i++;}
  const boss=P.boss,pool=P.pool;st.prep=null;
  st.pool=pool.filter(p=>p.src&&p.src.profile);stats.pools++;if(!st.pool.length)stats.empty++;warm(st.pool);
  /* 다른 지역에서 온 몹은 2D 그림(저사양 단계·3D 읽는 동안)도 미리 걸어 둔다 — 보스 지역 그림은 층을 열 때 이미 읽힌다 */for(const q of st.pool)if(q.zone!==boss.zone)for(const path of pathsOf(q.src))try{if(typeof addImage==='function'){addImage(path);stats.images=(stats.images||0)+1;}}catch(e){fail(e);}}catch(e){fail(e);st.pool=[];}}
function pathsOf(src){const out=new Set(),d=src&&src.profile;if(d){if(d.path)out.add(d.path);for(const f of Object.values(d.frames||{}))if(f&&f.path)out.add(f.path);for(const f of Object.values(d.actions||{}))if(f&&f.path)out.add(f.path);}if(src&&src.path)out.add(src.path);return [...out].slice(0,24);}
function bossOf(r){const list=r.enemies||[];for(const e of list)if(e&&e.towerR1431===true&&!e.towerAddR1489)return e;return null;}
function spawn(r,st,boss,n){const t=r.exploration.towerR1431,A=t.arena,def0=G(()=>regionById[r.id],null),cyc=st.cycle;let made=0;
 const s=addStats(boss),phase=G(()=>Math.atan2(player.y-boss.y,player.x-boss.x),0)+Math.PI/2;
 for(let i=0;i<n;i++){const p=st.pool[(st.waves+i)%st.pool.length];if(!p)break;const def=G(()=>regionById[p.zone],null)||def0;if(!def)continue;const at=ringAt(boss.x,boss.y,i,n,A,phase);let e=null;
  try{e=actor3(p.src.profile,'r1489:'+r.id+':'+NONCE+':'+(++uid),at.x,at.y,false,'STORY',def,true);}catch(err){fail(err);}if(!e)continue;
  if(!e.nativeId&&p.src.nativeId)e.nativeId=p.src.nativeId;e.name=exactName(p.src.name||p.name||e.name);
  e.r61PreserveHealth=true;e.r61PreserveDamage=true;e.spawnState='active';e.homeX=at.x;e.homeY=at.y;e.explorationLeash=null;e.graceUntil=gameTime()+C.GRACE;e.cd=Math.max(.8,e.cd||1);
  e.maxHp=e.hp=s.hp;e.damage=s.dmg;e.towerAddR1489=true;e.summonKeyR1489=p.key;/* #1420 리뷰(G1-b): R990 안개처럼 R61 하수인 표시 — 주인과 함께 거둬지고 보상·진행 집계 없음 */e.r61SummonedR1489={version:1,owner:boss.id,kind:'towerR1489'};/* 판 5: 중간보스 층 적 틀 안에서 태어나면 표시는 틀이 끝날 때 붙인다 */e.r61Summoned=guarding===r?null:e.r61SummonedR1489;e.summonCycleR1489=cyc;if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:C.AGGRO};
  /* R61 기본 소환은 중간보스도 부른다 → 불려 나온 몹이 또 부르지 않게 그 몫을 미리 다 쓴 것으로 둔다 */try{const q=r.r61Summons??={version:1,owners:{}};q.owners[e.id]={used:1e6,waves:0,nextAt:1e12};}catch(err){fail(err);}
  r.enemies.push(e);st.adds.push(e);made++;try{if(typeof fx==='function')fx('burst',at.x,at.y,{life:.55,size:1.8});}catch(_){}}
 if(made){stats.spawned+=made;try{const nm=[...new Set(st.adds.slice(-made).map(e=>e.name))].join(' · ');if(typeof toast==='function')toast(exactName(boss.name)+' · 소환: '+nm,1.8);}catch(_){}}
 return made;}
function clearAdds(r,st){const gone=new Set(st.adds);for(const e of r.enemies||[])if(e&&e.towerAddR1489)gone.add(e);/* 함께하기 복제본까지 */if(!gone.size)return 0;for(const e of gone){e.hp=0;e.deadRecorded=true;e.spawnState='dead';e.attack=null;e.rangedWindup=0;try{if(target===e.id)target=null;}catch(_){}}
 if(Array.isArray(r.enemies))r.enemies=r.enemies.filter(e=>!gone.has(e));const n=gone.size;st.adds.length=0;stats.cleared+=n;return n;}
function step(){const r=inTower();if(!r)return;if(!on()){/* #1420 리뷰(G1-a): 싸움 중 꺼도 이미 나온 소환은 보스와 함께 치운다. 아직 안 나온 예약은 바로 취소(닷츠 38) */const s0=per.get(r);if(s0)s0.pending=null;if(s0&&s0.adds.length){const b=bossOf(r);if(!b||b.deadRecorded||!(b.hp>0)){s0.pending=null;clearAdds(r,s0);}}return;}if(G(()=>loading,false))return;let st=per.get(r);
 if(!st){st={pool:null,pending:null,done:0,waves:0,adds:[],serial:0,start:NaN,over:false,prepAt:gameTime(),cycle:Math.max(0,Math.floor(+G(()=>towerApi().state().cycle,0))||0)};per.set(r,st);stats.floors++;}
 if(st.over)return;const boss=bossOf(r);
 if(!boss){if(st.adds.length&&!(r.enemies||[]).some(e=>e&&e.towerR1431===true))clearAdds(r,st);return;}
 if(boss.deadRecorded||!(boss.hp>0)){st.pending=null;clearAdds(r,st);st.over=true;return;}
 st.adds=st.adds.filter(e=>e&&!e.deadRecorded&&e.hp>0&&(r.enemies||[]).includes(e));
 if(st.pool===null){if(gameTime()-st.prepAt<.35)return;/* 층이 뜬 뒤 한숨 쉬고 고른다(첫 틀 렉 막기) */prepare(r,st);if(st.pool===null)return;}
 if(!st.pool.length)return;if(!fin(st.start))st.start=gameTime();
 const frac=(+boss.hp)/Math.max(1,+boss.maxHp||1),plan=wavePlan(frac,gameTime()-st.start,st.done,st.adds.length,st.cycle);
 if(st.pending){callWave(r,st,boss);return;}
 if(plan.done===st.done)return;st.done=plan.done;if(plan.n>0){st.pending={n:plan.n,until:gameTime()+C.CAST_WAIT};callWave(r,st,boss);}}
// 보스가 R61 소환 동작(멈춰 서서 모으기)을 한 뒤 내보낸다. 보스가 바빠 동작을 못 하면 1.5초까지 다시 해 보고, 넘으면 바로 내보낸다.
function callWave(r,st,boss){const w=st.pending;if(!w)return;const go=()=>{if(st.pending!==w)return;st.pending=null;/* #1420 닷츠 38: 시전 중 끄면 내보내지 않음 */if(!on())return;if(G(()=>room,null)!==r||boss.deadRecorded||!(boss.hp>0))return;spawn(r,st,boss,w.n);st.waves++;stats.waves++;};
 const F=G(()=>window.__STORYWORLD_FIELDS_R61__,null);let a=null;if(F&&typeof F.beginMotion==='function'&&!w.cast){try{a=F.beginMotion(boss,'summon',{windup:C.CAST,recovery:.45,cooldown:2.4,onRelease:go});}catch(e){fail(e);}}
 if(a){w.cast=true;w.until=gameTime()+C.CAST+1.2;stats.casts=(stats.casts||0)+1;return;}/* 동작이 끝났는데 내보내지 않았으면(끊김) 아래에서 바로 */
 if(gameTime()>=w.until)go();}
let wrapped=false,guarding=null;
/* 판 4 ①: R61 은 적 틀 끝에 '!room.engaged' 인 방의 하수인을 지운다. 중간보스 층은 R1431 이 engaged 를 켜지 않으므로,
   그 층에서만 적 틀 동안 우리 소환의 R61 표시를 잠시 내려 두고 끝나면 되돌린다. 그 사이 죽으면 killEnemy 앞에서 되돌려 R61 길(보상 없음)로. */
function hideAdds(){const r=inTower();if(!r||r.engaged===true)return null;const out=[];
 for(const e of r.enemies||[])if(e&&e.towerAddR1489&&e.r61Summoned&&e.hp>0&&!e.deadRecorded){out.push(e);e.r61Summoned=null;}
 if(out.length)stats.shielded=(stats.shielded||0)+1;return out;}
function restoreAdds(hid){const back=e=>{if(e&&e.towerAddR1489&&!e.r61Summoned&&e.r61SummonedR1489)e.r61Summoned=e.r61SummonedR1489;};
 for(const e of hid||[])back(e);for(const e of G(()=>room.enemies,null)||[])back(e);}
function install(){if(wrapped)return true;if(typeof tick!=='function')return false;const base=tick;tick=function(dt){const out=base.apply(this,arguments);try{step();}catch(e){fail(e);}return out;};
 if(typeof tickEnemies==='function'){const tb=tickEnemies;tickEnemies=function(){let hid=null;try{hid=hideAdds();}catch(e){fail(e);}const prev=guarding;guarding=hid?inTower():null;try{return tb.apply(this,arguments);}finally{guarding=prev;try{restoreAdds(hid);}catch(e){fail(e);}}};stats.guard=1;}
 if(typeof killEnemy==='function'){const kb=killEnemy;killEnemy=function(e){try{if(e&&e.towerAddR1489&&!e.r61Summoned&&e.r61SummonedR1489)e.r61Summoned=e.r61SummonedR1489;}catch(_){}return kb.apply(this,arguments);};}
 wrapped=true;return true;}
if(!install()){let n=0;const h=setInterval(()=>{if(install()||++n>240)clearInterval(h);},500);}
function inspect(){const r=inTower(),st=r&&per.get(r);return {revision:REV,on:on(),installed:wrapped,stats:{...stats},lastError,floor:st?{pool:(st.pool||[]).map(p=>({key:p.key,name:p.name,zone:p.zone,from:p.from})),done:st.done,waves:st.waves,alive:st.adds.length,over:st.over}:null};}
window.__STORYWORLD_TOWER_SUMMON_R1489__=Object.freeze({revision:REV,C,inspect,set:v=>{try{localStorage.setItem(KEY,v?'1':'0');}catch(_){}return on();},
 pure:Object.freeze({exactName,baseName,chapterOf,nameKeys,keyOf,poolOf,wavePlan,addStats,ringAt,fits}),gates:Object.freeze({ZONE_ONLY,KIND_ZONE,NEVER:[...NEVER],NO3D_TAGS:[...NO3D_TAGS],NO3D:[...NO3D]})});
})();
