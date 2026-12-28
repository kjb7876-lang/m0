// R2100 — 자아 회복도(사용자 2026-12-24 12:46Z "자아 회복도라는개념을 만들어서 최종데미지가 증가하는형식 … 모든모드에서 … 부족하면 하드나 헬모드는 깨기 어렵게 하고
//  무한의탑도 깨기 어렵게 … 스토리모드와 무한생존모드를 밸런스있게 누적플레이하면 확률적으로오르게 하고 보스가 드랍", 12:48Z "이지는 회복도0으로도 클리어 … 노멀은10정도 …
//  모드마다 50%까지는 빨리, 그 뒤는 느리게 … 하나만 몇 시간 해도 100%까지는 … 일단은 깨기어렵게 맞춰서 너무 클리어 쉽지않게해").
//  ① 회복도 0~100%, 1% 마다 영웅 쪽이 주는 최종 피해 +1%(100% = 2배). 이야기·사몽·무한생존·무한의 탑, 모든 영웅·배치 영웅이 같이 쓴다. 저장 자리와 상관없이 이 기기의 계정 하나.
//  ② 보스를 이기면 '자아의 조각'. 처음 이긴 보스는 꼭, 다시 이기면 30%(세 번 연속 안 나오면 네 번째는 꼭). 모드마다 50% 까지는 그대로, 그 뒤는 SLOW 배로 오른다.
//  ③ 난이도: 적 체력 숫자는 건드리지 않는다(R61/R63/R71 정규화와 저장이 다시 계산하고, 무한생존 체력은 영웅 공격력에서 나온다). R1225·R1520 처럼 적이 받는 피해를 나눈다 = 체력을 곱한 것과 같다.
//     권장 회복도: 이지 0 · 노멀 0→10(첫 처치만으로 따라감) · 하드 40 · 악몽 70 · 이야기 헬 90(R3400) · 탑은 층마다 올라 50층 90. 들어가는 것은 막지 않고 숫자만 보여 준다.
//  ④ 저장: localStorage storyworld.r2100.self + 저장 파일의 selfRecoveryR2100. 불러올 때 큰 쪽을 남긴다. 이미 깬 지역의 보스는 이긴 것으로 쳐 준다.
//  ⑤ 777: 진짜 회복도는 안 오르고, 코드 창의 '자아 회복도' 칸으로 이 판만 바꿔 본다. 영화 모드: 효과·조각 없음(R384 서사 맞춤 피해가 따로 있음).
//  ⑥ 멀티: 피해는 방장이 계산하므로 손님이 자기 회복도를 패시브 명령 자리(sv2100-숫자, R1149 와 같은 길)로 알린다. 안 알리면 0%. 조각은 저마다 자기 것을 얻는다.
//  끄기: localStorage storyworld.r2100.self.prefs {"on":false}. 점검 window.__STORYWORLD_SELF_RECOVERY_R2100__.
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(window.__STORYWORLD_SELF_RECOVERY_R2100__)return;
const REV='R2100-self-recovery-1',KEY='storyworld.r2100.self',PREF=KEY+'.prefs';
const MAX=100,FAST=50,SLOW=.6,CHANCE=.3,PITY=3,TOP=50;
const fz=Object.freeze;
const GAIN=fz({story:fz({B:1,m:.5}),survival:fz({B:1,m:.5})});// 조각 하나: 보스 1%, 중간보스 0.5%. 어림 시간(하나만 100%까지) 이야기 약 28시간, 무한생존 약 16시간, 둘 다 약 13시간
// 권장 회복도(%). 노멀은 앞부분 보스를 처음 이기며 차는 만큼만 따라 올라간다(이야기 16번째 지역·무한생존 8번째 장에서 10%).
const REC=fz({easy:0,normal:10,hard:40,nightmare:70,hell:90/* R3400 이야기 헬 */}),RAMP=fz({story:16,survival:8}),TOWER_REC=90;
// 권장치를 채워도 남는 단단함(적 체력을 곱한 것과 같다). 숫자는 이야기로 자란 영웅의 자동 전투를 헤드리스로 재서 정했다(2026-12-24, 노멀 보스 24종).
//  하드 boss 1.5: 회복도 0% 에서는 광폭화 재생(초당 0.6%)과 비겨 안 끝나고, 40% 에서는 느리지만 끝난다. 손전투(R274, 최대 ×2.54)는 이보다 빠르다.
//  특수 보스(SW-0020, 체력 2배 여덟)는 노멀에서도 이미 재생과 비기는 수준이라 하드에서 덜 단단하게, 가장 오래 걸리는 사이보그 회장(b09)은 노멀에서도 회복도만큼 쉬워지게 한다.
const EXTRA=fz({story:fz({normal:fz({mob:1,boss:1,stuck:1/1.1}),hard:fz({mob:1,boss:1.5,special:.96,stuck:.83}),hell:fz({mob:1,boss:1.5,special:.96,stuck:.83})}),survival:fz({hard:fz({mob:1,boss:1.4}),nightmare:fz({mob:1,boss:1.5})})}),TOWER_EXTRA=.3;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const stats={hits:0,drops:0,misses:0,credited:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};

// ── 규칙(순수 함수) ──
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:0;
const pct=v=>Math.min(MAX,v===Infinity?MAX:num(v)),r2=v=>Math.round(v*100)/100;
const mult=p=>1+pct(p)/100;
function gain(have,base){have=pct(have);base=num(base);const fast=Math.max(0,Math.min(base,FAST-have));return Math.min(MAX-have,fast+(base-fast)*SLOW);}
function roll(first,miss,rnd){return first||num(miss)>=PITY||rnd<CHANCE?{hit:true,miss:0}:{hit:false,miss:num(miss)+1};}
const tierOf=t=>Object.prototype.hasOwnProperty.call(REC,t)?t:'normal';
function rec(c){if(!c)return 0;if(c.mode==='tower')return Math.round(TOWER_REC*Math.min(TOP,Math.max(1,num(c.floor)))/TOP);
 const t=tierOf(c.tier),k=t==='normal'?Math.min(1,num(c.step)/(RAMP[c.mode]||RAMP.story)):1;return Math.round(REC[t]*k);}
function resist(c,kind){if(!c)return 1;const base=1+rec(c)/100;if(c.mode==='tower')return base*(1+TOWER_EXTRA*Math.min(TOP,Math.max(1,num(c.floor)))/TOP);
 const row=EXTRA[c.mode]?.[tierOf(c.tier)];return Math.max(1,row?base*(row[kind]??row.boss):base);}
const blank=()=>({v:1,story:0,survival:0,claims:{},miss:{story:0,survival:0}});
function clean(raw){const o=blank();if(!raw||typeof raw!=='object'||Array.isArray(raw))return o;
 for(const k of ['story','survival']){o[k]=r2(pct(raw[k]));o.miss[k]=Math.min(PITY,Math.floor(num(raw.miss?.[k])));}
 if(raw.claims&&typeof raw.claims==='object'&&!Array.isArray(raw.claims))for(const k of Object.keys(raw.claims).slice(0,2000))if(raw.claims[k]&&k.length<=80)o.claims[k]=1;return o;}
function merge(a,b){a=clean(a);b=clean(b);return {v:1,story:Math.max(a.story,b.story),survival:Math.max(a.survival,b.survival),claims:{...a.claims,...b.claims},miss:{story:Math.max(a.miss.story,b.miss.story),survival:Math.max(a.miss.survival,b.miss.survival)}};}
const show=v=>String(Math.floor(v*10+1e-6)/10);

// ── 계정 값 ──
let prefs={on:true};{const s=G(()=>JSON.parse(localStorage.getItem(PREF)||'null'),null);if(typeof s?.on==='boolean')prefs.on=s.on;}
const stored=()=>G(()=>JSON.parse(localStorage.getItem(KEY)||'null'),null);
let S=clean(stored()),test=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(_){/* 저장 공간이 막히면 이 판 동안만 */}};
const total=s=>Math.min(MAX,s.story+s.survival);
const cheat=()=>G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false);
const value=()=>{if(cheat())return test;if(test)test=0;return total(S);};
const cinema=()=>G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const COOP=()=>window.__STORYWORLD_COOP_SIM_R62__,coopMode=()=>G(()=>COOP().mode(),'off');

// ── 지금 어디인가 ──
const index=new Map();const stepOf=id=>{if(!index.size)G(()=>regions.forEach((r,i)=>index.set(r.id,Math.max(0,i-1))));return index.get(id)??RAMP.story;};// 사몽 에피소드처럼 지역표에 없는 곳은 이야기 뒤쪽으로 본다
const survivalOn=r=>!!r?.survivalR600||G(()=>window.__STORYWORLD_SURVIVAL_R600__.active()===true,false);
function where(r){if(!r||cinema())return null;if(r.towerR1431)return {mode:'tower',floor:r.towerInfoR1431?.floor};
 if(survivalOn(r)){const s=G(()=>window.__STORYWORLD_SURVIVAL_R600__.state(),null);return {mode:'survival',tier:s?.diff,step:s?.loop>0?RAMP.survival:s?.i};}
 return {mode:'story',tier:r.difficultyR63,step:stepOf(r.id)};}
let memo={at:NaN,room:null,c:null};const here=()=>{const r=G(()=>room,null),t=G(()=>time,0);if(memo.room!==r||memo.at!==t)memo={at:t,room:r,c:where(r)};return memo.c;};// 한 장면에 수백 번 맞아도 한 번만 본다

// ── 최종 피해 ──
const INSTAKILL=new Set(window.__STORYWORLD_STORY_HALF_DMG_R1225__?.INSTAKILL||['r1144-laser','hero-samong-storm-r114','hero-samong-storm-r75','hero-samong-ultimate-r139','hero-samong-cross-r425']);
const major=e=>!!(e&&(e.boss||e.midboss||e.r600Boss||e.persona||e.cosmic||e.trial||e.wardChampionR81));
const kindOf=e=>!major(e)?'mob':e.specialBossSW20?(e.nativeId==='b09-boss'?'stuck':'special'):'boss';
const peers=new Map();
function owner(src){if(coopMode()==='off')return value();const me=G(()=>COOP().localPlayer().coopIdR62,null),id=src?.coopOwnerR62||G(()=>COOP().currentPlayer().coopIdR62,null)||me;return id===me?value():peers.get(id)||0;}
function scale(e,v,src){if(!prefs.on||!e||!(e.hp>0)||!Number.isFinite(v)||v<=0)return v;const c=here();if(!c)return v;
 if(!major(e)&&v>=e.hp&&INSTAKILL.has(String(src?.kind||'')))return v;stats.hits++;return v*mult(owner(src))/resist(c,kindOf(e));}
if(typeof hitEnemy==='function'){const base=hitEnemy,w=function(e,v,src,...a){try{v=scale(e,v,src);}catch(err){fail(err);}return base.call(this,e,v,src,...a);};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}
// 완전 3D 탑(R1487)은 엔진 hitEnemy 를 쓰지 않아 영웅 피해 비율에 이 값을 직접 곱한다.
const tower3d=floor=>prefs.on&&!cinema()?mult(value())/resist({mode:'tower',floor},'boss'):1;

// 무한생존·탑 보스는 1초에 최대 체력 6% 까지만 깎인다(R960). 보통 이 상한에 닿아 피해만 바꾸면 아무 차이가 없다(실측: 어려움·악몽 0% 도 30초) → 상한도 같이 움직인다.
//  모자랄 때는 제곱으로 좁혀(악몽 0% = 초당 0.9%, 광폭화 재생 0.6% 를 겨우 넘음) 오래 걸리게, 남을 때는 그 배율만큼만 넓힌다(가장 커도 초당 12%).
//  탑의 처음 열 층은 피해만 줄고 상한은 6% 그대로 두고(0% 로 시작하는 곳이라), 11층부터 좁혀 20층에서 다른 곳과 같은 제곱이 된다.
const capOf=(k,c)=>k>=1?k:Math.pow(k,c?.mode==='tower'?2*Math.min(1,Math.max(0,(num(c.floor)-10)/10)):2);
function party(){const m=coopMode();if(m==='off')return value();const ids=G(()=>COOP().players().map(p=>p.coopIdR62),[]),me=G(()=>COOP().localPlayer().coopIdR62,null);return ids.length?ids.reduce((t,id)=>t+(id===me?value():peers.get(id)||0),0)/ids.length:value();}
function bossCap(e){if(!prefs.on)return 1;const c=here(),k=c?kindOf(e):'mob';return k==='mob'?1:capOf(mult(party())/resist(c,k),c);}
const cap3d=floor=>capOf(tower3d(floor),{mode:'tower',floor});
const label=floor=>prefs.on&&!cinema()?' · 자아 회복도 '+show(value())+'% (권장 '+rec({mode:'tower',floor})+'%)':'';
// ── 자아의 조각 ──
//  한 지역의 보스(B)와 중간보스(m)를 한 자리로 센다: 여럿이 함께 나오면 마지막 하나가, 한 방에서 한 번만 떨어뜨린다.
const bossesOf=(id,l='STORY')=>{const r=G(()=>regionById[id],null);if(!r)return '';if(id==='ep1a09b')return 'B';if(l==='STORY'){if(id==='ep1a08')return 'mB';if(id==='ep1a09')return 'm';}return (r.midboss?'m':'')+(r.bosses?.length?'B':'');};// 셋은 지역표에 없고 방에서 붙는 보스
const letter=e=>e.midboss&&!e.boss?'m':'B',counts=e=>!!(e&&(e.boss||e.midboss||e.r600Boss||e.towerR1431&&!e.towerAddR1489))&&!e.r1462;/* 탑은 처치하는 동안 e.boss 를 잠깐 내리는 곳(last301·hando01)이 있어 탑 표시로도 알아본다(소환된 부하 R1489 는 뺌) */// 문지기 대장(R81)·악성 사념체(R1462)는 지역의 보스가 아니라 빠진다
const rolled=new WeakMap();
const placeOf=(r,c)=>(c.mode==='tower'?'TW:':c.mode==='survival'?'SV:':G(()=>layer,'STORY')+':')+r.id;
function defeated(e){const r=G(()=>room,null),c=here();if(!prefs.on||!r||!c||!counts(e)||cheat())return;
 const L=letter(e);if((r.enemies||[]).some(o=>o!==e&&o.hp>0&&!o.deadRecorded&&counts(o)&&letter(o)===L))return;
 let done=rolled.get(r);if(!done)rolled.set(r,done=new Set());if(done.has(L))return;done.add(L);drop(c.mode==='story'?'story':'survival',L,placeOf(r,c)+':'+L,e);}
function drop(mode,L,claim,e){S=merge(S,stored());const before=total(S),first=!S.claims[claim];S.claims[claim]=1;if(before>=MAX){save();return;}
 const q=roll(first,S.miss[mode],Math.random());S.miss[mode]=q.miss;if(!q.hit){stats.misses++;save();return;}
 S[mode]=r2(S[mode]+Math.min(MAX-before,gain(S[mode],GAIN[mode][L])));save();stats.drops++;const now=total(S);
 tell({from:before,to:now,gain:r2(now-before),mode,name:e?.name||'',where:G(()=>room.towerR1431?'무한의 탑':regionById[room.id].title,'')});
 try{fly(e);}catch(err){fail(err);}say('자아의 조각 · 자아 회복도 '+show(before)+'% → '+show(now)+'%');gild(show(now)+'%');pulse(now-before);}
const tell=d=>{try{window.dispatchEvent(new CustomEvent('r2100:self',{detail:d}));}catch(_){}};// 전용 성장 화면(R2530)이 듣는다. 듣는 곳이 없으면 아무 일도 없다
const say=t=>{try{toast(t,3.4);}catch(_){}};
// 알림에서 조각 이름과 오른 숫자만 금빛으로(글은 그대로). 다음 알림이 글을 통째로 바꾸면 함께 사라진다.
function gild(to){try{const el=document.getElementById('toast'),t=el?.textContent||'';if(!t.startsWith('자아의 조각')||!t.endsWith(to))return;css();const b=x=>{const n=document.createElement('b');n.textContent=x;return n;};el.replaceChildren(b('자아의 조각'),t.slice(6,-to.length),b(to));}catch(_){}}
// 영화 모드로 새로 깬 지역은 표시만 남겨 나중에도 쳐 주지 않는다. 그 보스를 직접 이기면 처음 이긴 것으로 센다.
const cleared=()=>{const p=G(()=>progress,null)||{};return ['STORY','DREAM'].flatMap(l=>Object.keys(p[l]||{}).filter(id=>p[l][id]===true).map(id=>l+':'+id));};
function filmed(had){const now=cleared().filter(k=>!had.has(k));if(!now.length)return;S=merge(S,stored());for(const k of now)S.claims['cine:'+k]=1;save();}
// 이미 깬 지역의 보스는 이긴 것으로 쳐 준다. 기록(claims)으로 한 번만이라 몇 번 불러도 같다.
function credit(){if(cheat()||coopMode()!=='off')return 0;const p=G(()=>progress,null);if(!p)return 0;S=merge(S,stored());const before=total(S);let n=0;
 for(const l of ['STORY','DREAM'])for(const id of Object.keys(p[l]||{}))if(p[l][id]===true&&!S.claims['cine:'+l+':'+id])for(const L of bossesOf(id,l)){const k=l+':'+id+':'+L;if(S.claims[k])continue;S.claims[k]=1;S.story=r2(S.story+Math.min(MAX-total(S),gain(S.story,GAIN.story[L])));n++;}
 if(n){save();stats.credited+=n;if(total(S)>before){say('지금까지 이긴 보스만큼 자아를 되찾았습니다 · 자아 회복도 '+show(total(S))+'%');pulse(total(S)-before);}}return n;}
if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const fresh=!!e&&!e.deadRecorded,r=base.apply(this,[e,...a]);if(fresh&&e.deadRecorded)try{defeated(e);}catch(err){fail(err);}return r;};}
if(typeof completeRegion==='function'){const base=completeRegion;completeRegion=function(...a){const film=cinema()&&!cheat(),had=film?new Set(cleared()):null,r=base.apply(this,a);try{if(film)filmed(had);else credit();}catch(err){fail(err);}return r;};}
if(typeof serializeSave==='function'){const base=serializeSave;serializeSave=function(...a){const d=base.apply(this,a);try{if(d&&!cheat())d.selfRecoveryR2100=clean(S);}catch(err){fail(err);}return d;};}
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){const r=await base.apply(this,[raw,...a]);try{if(r!==false&&raw?.cheat777?.active!==true&&!cheat()){if(raw?.selfRecoveryR2100){S=merge(S,raw.selfRecoveryR2100);save();}credit();}}catch(err){fail(err);}return r;};}

// ── 멀티 ──
let told=-1,toldAt=-1e9;const CMD=/^sv2100-(\d{1,3})$/;
function announce(force){if(coopMode()!=='guest')return false;const v=Math.floor(value()),t=G(()=>performance.now(),0);if(!force&&v===told&&t-toldAt<15000)return false;// 방장이 다시 들어와도 알 수 있게 15초마다 한 번
 const sent=G(()=>window.__STORYWORLD_COOP_CLIENT_R62__.send('command',{seq:0,epoch:COOP().inspect().epoch,command:{kind:'upgrade',passiveId:'sv2100-'+v}}),false)===true;if(sent){told=v;toldAt=t;}return sent;}
{const C=COOP();if(C&&typeof C.receive==='function'&&!C.r2100)try{window.__STORYWORLD_COOP_SIM_R62__=Object.freeze({...C,r2100:true,receive(m,...a){const k=m?.type==='command'&&CMD.exec(String(m.command?.passiveId||''));if(k){peers.set(String(m.playerId||''),pct(+k[1]));return true;}return C.receive(m,...a);}});}catch(err){fail(err);}}
// 손님은 처치 계산을 하지 않는다 → 방장이 보내 준 적 목록에서 살아 있던 보스가 쓰러진 것을 보고 자기 몫을 굴린다.
let seen=new Map(),seenRoom=null;
function watch(){const r=G(()=>room,null);if(!r||!Array.isArray(r.enemies))return;if(seenRoom!==r){seenRoom=r;seen=new Map();}
 for(const e of r.enemies){if(!counts(e))continue;if(e.hp>0)seen.set(e.id,true);else if(seen.get(e.id)){seen.set(e.id,false);defeated(e);}}}

// ── 화면 ──
//  ① 체력 구슬 옆 숫자판: 자아 회복도와 이곳의 권장치. 오르면 잠깐 오른 만큼을 보여 준다(다른 알림에 덮여도 남는다).
//  ② 난이도 고르는 카드(이야기·무한생존)에 권장 회복도 한 줄. 막지 않는다. ③ 777 코드 창에 시험 칸. ④ 조각이 영웅에게 날아와 스며드는 그림(R1343 거울 조각·깨짐 시트를 금빛으로 바꾼 것. 깨짐은 거꾸로 넘겨 흩어진 조각이 모여드는 모습).
const DIR='./assets/r2100/',SHEET=DIR+'self-shard8.webp',ABS=DIR+'self-absorb10.webp',ICON=DIR+'self-shard-icon.webp',$id=id=>document.getElementById(id);
const REC3='.r2100-rec:not(#r2100x):not(#r2100y):not(#r2100z):not(#r2100w)';
function css(){if($id('r2100Css'))return;const s=document.createElement('style');s.id='r2100Css';s.textContent=
 '#r2100Chip{margin-left:auto;width:68px;flex:0 0 68px;text-align:center;font:400 11px/1.25 "Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#cfc7b4;pointer-events:none;text-shadow:0 0 3px #000,0 1px 2px #000;white-space:nowrap}'
 +'#r2100Chip>span{display:block}#r2100Chip b{display:block;font:600 16px/1.25 "Nanum Myeongjo","Noto Serif KR",serif;color:#f0dcae;font-variant-numeric:tabular-nums}'
 +'#r2100Chip b:before{content:"";display:inline-block;width:18px;height:18px;margin-right:2px;vertical-align:-3px;background:url('+ICON+') center/contain no-repeat}'
 +'#r2100Chip i{display:block;font-style:normal;color:#a9a18f}#r2100Chip.low i{color:#e29a86}#r2100Chip.up b{animation:r2100Up .9s ease-out}#r2100Chip.up i{color:#f0dcae}'
 +'@keyframes r2100Up{0%{transform:scale(1)}25%{transform:scale(1.28);color:#fff6dc}100%{transform:scale(1)}}@media(prefers-reduced-motion:reduce){#r2100Chip.up b{animation:none}}'
 +'#heroCard.mobile-hud-r63 #r2100Chip{position:absolute;left:0;bottom:calc(100% + 4px);width:auto;display:flex;gap:6px;align-items:center;margin:0;padding:2px 8px;font-size:11px;background:rgba(14,17,24,.72);border-radius:3px}'
 +'#heroCard.mobile-hud-r63 #r2100Chip b{font-size:13px}.r2100-rec{display:block;font-size:13px!important}#toast b{color:#ffd36e;font-weight:700}'
 // 한지 창(R1086)이 단추 안 작은 글씨 색을 !important 로 정해 두어, 더 센 선택자로 이긴다. 어두운 새 카드 위에서는 같은 창의 '안 읽히는 글씨 먹색으로' 보정(text-fill)까지 이겨야 한다
 +REC3+'.low{color:#9c2415!important;font-weight:700}.x-card>'+REC3+'{margin-top:4px;font:700 clamp(12px,1vw,16px)/1.2 "Nanum Myeongjo","Noto Serif KR",serif!important;color:#cbb88f!important;-webkit-text-fill-color:#cbb88f!important;grid-column:2}.x-card>'+REC3+'.low{color:#f0a48e!important;-webkit-text-fill-color:#f0a48e!important}';document.head.appendChild(s);}
let upText='',upUntil=0,drawn='';
function paint(){const v=value(),c=here(),need=prefs.on?rec(c):0,t=G(()=>performance.now(),0),up=t<upUntil,key=[prefs.on,!!c,show(v),need,up,upText].join('|');let el=$id('r2100Chip');
 if(!prefs.on||!c){if(el)el.remove();drawn='';return;}
 const home=document.querySelector('#heroStats .r93-orbs')||$id('heroStats');if(!home)return;if(!el||el.parentNode!==home){css();el?.remove();el=document.createElement('div');el.id='r2100Chip';home.appendChild(el);drawn='';}
 if(key===drawn)return;const wasUp=el.classList.contains('up');drawn=key;el.innerHTML='<span>자아 회복도</span><b>'+show(v)+'%</b>'+(up?'<i>+'+upText+'%</i>':need?'<i>권장 '+need+'%</i>':'');el.classList.toggle('low',v<need);if(up!==wasUp)el.classList.toggle('up',up);}
function pulse(d){upText=show(d);upUntil=G(()=>performance.now(),0)+5000;drawn='';paint();}
// 조각: 보스 자리에서 떠올랐다가(0.45초) 영웅 가슴으로 날아들고(1.35초), 닿기 직전부터 흩어진 빛이 모여 스며든다(0.6초).
const FX='r2100-shard',LIFE=1.35,RISE=.45,SOAK=.6,ease=k=>k*k*(3-2*k);
function want(){for(const u of [SHEET,ABS])try{if(!readyImage(u))addImage(u);}catch(_){}}
function fly(e){if(!e||!Array.isArray(effects))return;want();effects.push({type:FX,x:e.x,y:e.y,age:0,life:LIFE-.15+SOAK});}
const inScope=(n,fn)=>typeof ctx.scope==='function'?ctx.scope({id:'r2100:'+n,kind:'pickup',/* 때리는 이펙트가 아니라 줍는 물건: 적중 이펙트 불투명도(R1475)·주인 색 규칙을 타지 않는다 */ownerType:'player',x:player.x,y:player.y,groundAligned:false,lightShadowApproved:true},fn):fn();
function soak(f){const k=(f.age-(LIFE-.15))/SOAK;if(k<0||k>=1)return;const im=G(()=>readyImage(ABS).image,null);if(!im||!((im.naturalWidth||im.width)>0))return;const p=project(player.x,player.y),w=TILE*zoom*4.2,y=p.y-G(()=>actorHeight(),60)*.55;
 inScope('soak',()=>{ctx.save();ctx.globalAlpha=.66*Math.min(1,k/.12,(1-k)/.2);const put=()=>ctx.drawImage(im,Math.floor(k*10)*192,0,192,192,p.x-w/2,y-w/2,w,w);put();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.4;put();ctx.restore();});}
function shard(f){soak(f);if(f.age>=LIFE)return;const im=G(()=>readyImage(SHEET).image,null);if(!im||!((im.naturalWidth||im.width)>0))return;const U=TILE*zoom,ah=G(()=>actorHeight(),60),a=project(f.x,f.y),b=project(player.x,player.y),at=t=>{const r=Math.min(1,Math.max(0,t)/RISE),k=ease(Math.min(1,Math.max(0,(t-RISE)/(LIFE-RISE)))),y0=a.y-ah*(.35+.75*ease(r));return {x:a.x+(b.x-a.x)*k,y:y0+(b.y-ah*.55-y0)*k-Math.sin(Math.PI*k)*U*.7};};
 for(let n=3;n>=0;n--){const t=f.age-n*.05;if(t<0)continue;const p=at(t),q=at(t+.02),w=U*3.4*(1-.45*Math.max(0,(t-1.05)/.3)),ang=t<RISE?-Math.PI/2:Math.atan2(q.y-p.y,q.x-p.x);
  const paintOne=()=>{ctx.save();ctx.globalAlpha=[1,.5,.32,.18][n]*Math.min(1,t/.12);ctx.translate(p.x,p.y);ctx.rotate(ang);const sx=(Math.floor(t*14)%8)*128;ctx.drawImage(im,sx,0,128,128,-w/2,-w/2,w,w);if(!n){ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.25;ctx.drawImage(im,sx,0,128,128,-w/2,-w/2,w,w);}ctx.restore();};
  inScope(n,paintOne);}}
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(f,...a){if(f&&f.type===FX){try{shard(f);}catch(err){fail(err);}return;}return base.apply(this,[f,...a]);};}
if(typeof tick==='function'){const base=tick;let next=0;tick=function(...a){const r=base.apply(this,a);try{const t=performance.now();if(t>=next){next=t+250;if(coopMode()==='guest'){announce();watch();}paint();}}catch(err){fail(err);}return r;};}
// 난이도 카드
const recLine=(c)=>{const n=rec(c),v=value();return '<small class="r2100-rec'+(v<n?' low':'')+'">권장 자아 회복도 '+n+'%'+(v<n?' (지금 '+show(v)+'%)':'')+'</small>';};
const NOTE='자아 회복도는 보스가 떨어뜨리는 자아의 조각으로 오릅니다. 1%마다 내가 주는 최종 데미지가 1% 늘고, 권장치보다 낮으면 적이 그만큼 단단하게 느껴집니다.';
// 새 난이도 창(R2066)은 카드 안을 .x-card 로 덮고 창 아래 글을 숨긴다 → 그 안 맨 끝에 짧은 줄로, 설명은 맨 아래 한 줄에 이어 붙인다. 그 창은 나중에 그려지므로 생기는 것을 기다린다.
function settle(b,c){let e=b.querySelector('.r2100-rec');if(!e){b.insertAdjacentHTML('beforeend',recLine(c));e=b.querySelector('.r2100-rec');}const x=b.querySelector('.x-card');if(!x||!e||e.parentNode===x)return;const n=rec(c),v=value();e.textContent='권장 회복도 '+n+'%'+(v<n?' · 지금 '+show(v)+'%':'');x.appendChild(e);}
function cards(){if(!prefs.on||cinema())return;css();const st=document.querySelectorAll('#r71DifficultyOptions [data-r71-tier]'),sv=document.querySelectorAll('[data-r600diff]');
 const id=G(()=>window.__STORYWORLD_PROGRESSION_R71__.difficultyState().mapId,null);const story=()=>{for(const b of document.querySelectorAll('#r71DifficultyOptions [data-r71-tier]'))settle(b,{mode:'story',tier:b.dataset.r71Tier,step:stepOf(id)});const n=document.querySelector('#panel>.x-note');if(n&&!n.dataset.r2100){n.dataset.r2100='1';const h=n.offsetHeight,t=document.createTextNode(' 자아 회복도는 보스의 조각으로 오르고, 1%마다 최종 데미지 +1%.');n.append(t);if(n.offsetHeight>h+2)t.data=' 자아 회복도 1%마다 최종 데미지 +1%.';if(n.offsetHeight>h+2)t.remove();/* 휴대폰 가로에서 두 줄이 되면 위 단추에 닿는다 */}};
 if(st.length){story();const pn=$id('panel');if(pn&&typeof MutationObserver==='function'){const ob=new MutationObserver(()=>{if(!$id('r71DifficultyOptions')){ob.disconnect();return;}try{story();}catch(err){fail(err);}});ob.observe(pn,{childList:true,subtree:true});}}
 for(const b of sv)if(!b.querySelector('.r2100-rec'))b.insertAdjacentHTML('beforeend',recLine({mode:'survival',tier:b.dataset.r600diff,step:RAMP.survival}));
 const at=$id('r71DifficultyReadout')||(sv.length?sv[sv.length-1].parentNode:null);if(at&&!$id('r2100Note'))at.insertAdjacentHTML('afterend','<p id="r2100Note" class="small">지금 자아 회복도 '+show(value())+'%. '+NOTE+'</p>');}
// 777 코드 창
function cheatRow(){const input=$id('story-code-input'),anchor=$id('r1126PointsRow')||$id('r970LevelRow')||$id('codeApply');if(!input||!anchor||$id('r2100Row'))return;
 anchor.insertAdjacentHTML('afterend','<div id="r2100Row"'+(cheat()?'':' hidden')+'><label for="r2100Test">자아 회복도 (0~100)</label><input id="r2100Test" type="number" inputmode="decimal" min="0" max="100" step="1" autocomplete="off" value="'+show(value())+'" style="font-size:18px;width:90px;margin:8px"/><button id="r2100Apply">회복도 적용</button><p class="small">777 시험 중에만 쓰는 값입니다. 원래 자아 회복도는 바뀌지 않습니다.</p></div>');
 const row=$id('r2100Row'),box=$id('r2100Test');input.addEventListener('input',()=>{row.hidden=!cheat();});for(const n of ['keydown','keyup'])box.addEventListener(n,e=>e.stopPropagation());
 $id('r2100Apply').onclick=()=>{const r=setTest(box.value),m=$id('codeMessage');if(m)m.textContent=r.ok?'777 사용 중 · 자아 회복도 '+show(r.value)+'%':r.message;paint();};}
if(typeof openPanel==='function'){const base=openPanel;openPanel=function(...a){const r=base.apply(this,a);const h=typeof a[0]==='string'?a[0]:'';if(/story-code-input|r71DifficultyOptions|data-r600diff/.test(h))Promise.resolve().then(()=>Promise.resolve()).then(()=>Promise.resolve()).then(()=>{try{h.includes('story-code-input')?cheatRow():cards();}catch(err){fail(err);}});return r;};}

function setTest(v){if(!cheat())return {ok:false,message:'777 시험 모드가 켜져 있을 때만 바꿀 수 있습니다.'};const s=typeof v==='number'?v:String(v??'').trim()===''?NaN:Number(v);if(!Number.isFinite(s))return {ok:false,message:'자아 회복도는 0~100 사이 숫자로 적어 주세요.'};test=Math.min(MAX,Math.max(0,s));return {ok:true,value:test};}
window.__STORYWORLD_SELF_RECOVERY_R2100__=fz({revision:REV,value,state:()=>clean(S),here:()=>here(),recommend:()=>rec(here()),kindOf,stepOf,bossesOf,party,of:src=>owner(src),tower3d,cap3d,bossCap,label,credit,announce,watch,setTest,
 set(p){if(typeof p?.on==='boolean')prefs.on=p.on;try{localStorage.setItem(PREF,JSON.stringify(prefs));}catch(_){}return {...prefs};},
 pure:fz({MAX,FAST,SLOW,GAIN,CHANCE,PITY,REC,num,clean,merge,mult,gain,roll,rec,resist,show}),
 inspect:()=>({revision:REV,prefs:{...prefs},value:value(),state:clean(S),here:here(),peers:[...peers],stats:{...stats},lastError})});
})();
