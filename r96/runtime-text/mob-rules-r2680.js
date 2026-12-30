/* R2680 일반 몹의 행동 규칙 — 사용자 2026-12-26 "일반몹 블링크등 순간이동 없애버려 … 근접몹은 근접공격하도록 해줘 그리고 몹들이 일정범위내에서 영웅발견하면
 *  알아서 먼저 공격하도록 일정범위 벗어나면 그만 쫓아오고 … 규칙및공격들도 aaa급 게임들 참고해서", "조형물이 적으로나타나 공격하는거 없애주셈".
 *  규칙은 여기 한 곳에서 정하고, 몹을 움직이는 다른 파일이 묻는다. 이 파일이 없거나 꺼져 있으면 모두 예전 그대로다.
 *   ① 순간이동 없음(noBlink): 일반 몹은 걸어서만 자리를 옮긴다. 옆자리 블링크(R230·R425·R268), 돌진 대신 블링크(R286), 뒤에서 솟기(R1672), 갇힌 적 데려오기(R280), 끼임 풀기 한 걸음(R1424)이 묻는다. 보스·중간보스는 그대로.
 *   ② 역할(roleOf): 근접 몹은 근접 공격만, 원거리 몹은 예전 순환(쏘기 셋, 다가가 치기 하나). R1210 의 표가 먼저이고, 표에 없는 몹은 그림을 보고 정한 아래 목록, 그 밖은 엔진 전투 방식을 따른다.
 *   ③ 발견과 놓침(next): 쉼 → 알아챔(.35초 바라봄) → 쫓음 → 돌아감. 보이는 6.5칸(원거리 몹 7.5칸)이나 바로 곁 2칸이면 알아채고, 맞으면 곧장, 곁의 동료가 나서면 조금 늦게 따라나선다.
 *      13칸 넘게 벌어지거나, 4.5초 넘게 안 보이거나, 제자리에서 18칸 넘게 끌려 나오면 그만두고 걸어서 돌아간다. 체력은 채우지 않는다. 돌아가다 다시 보면 다시 쫓는다.
 *      본편의 분대(R1672)는 분대째 같은 규칙을 쓴다(깨우기·재우기는 그 파일이 하고, 거리는 여기 RULE 을 읽는다).
 *      예외: 멀리서 몰려오는 것이 싸움의 뼈대인 곳(무한생존·탑·사몽 물결 = aggro 60 이상, 집결 R78, 코어 방어전 SW-0019), 보스·중간보스·페르소나, 하수인, 협동.
 *   ④ 조형물 적 없음(noThings): 피의 육망성 조형물·일곱 기둥·문 앞 터렛은 적으로 서지 않고, 부수는 물건(발록의 소환진, 사몽 F 구역의 조각)은 때리지 않는다. 엔진 R75 가 무리마다 제자리에 박아 둔 몹은 풀어 준다.
 *  체력·피해·속도·쿨다운 값은 바꾸지 않는다. 새 그림·바닥 표시·새 키는 없다. 끄기: localStorage 'storyworld.r2680.rules' {"on":false} (부분: blink·role·sight·things). */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_RULES_R2680__)return;
const REV='R2680-mob-rules-1',KEY='storyworld.r2680.rules',prefs={on:true,blink:true,role:true,sight:true,things:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');for(const k of Object.keys(prefs))if(typeof s?.[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={noticed:0,hits:0,allies:0,lost:0,home:0,rehomed:0,freed:0,denied:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};
const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const T=()=>typeof time==='number'&&fin(time)?time:0,here=()=>typeof room!=='undefined'&&room?room:null,hero=()=>typeof player!=='undefined'&&player&&player.hp>0&&fin(player.x+player.y)?player:null;
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};

// ── 누구인가 ──
const major=e=>!!(e.boss||e.midboss||e.persona||e.trial||e.cosmic||e.samongBoss||e.samongBossR170||e.r600Boss||e.towerR1431||e.combatProfile?.major);
const thing=e=>!!(e.r170Tower||e.r446Pillar!=null||e.r251Circle||e.towerR193||e.r193Tower||e.prop||e.object);
const ordinary=e=>!!e&&typeof e==='object'&&!e.hero&&!e.ally&&!e.friendly&&!major(e)&&!thing(e);
const noBlink=e=>prefs.on&&prefs.blink&&ordinary(e);

// ── 역할 ── 표(R1210)에 없는 이름만 여기서 정한다. 그림이 칼·발톱·이빨이면 근접, 떠 있거나 던지거나 주문을 외면 원거리
const TAIL=/\s+(?:\d+|우두머리|증원|추격대|후속 증원)$/,SHAPE=/ · 짙은 형상$/;
const bare=n=>{let s=String(n??'').trim();for(let i=0;i<4&&TAIL.test(s);i++)s=s.replace(TAIL,'').trim();return s;};
const list=s=>s.split('|');
const ROLE=new Map([...list('개와 늑대의 시간|검은기둥 가고일 수호자|검은 고리의 대련생|다시 일으켜 세워진 도전자|최초명령 훈련파동|박제된 여우의 악마|검은 공방의 용광로 박제공 잔영|숲 고블린|늪의 염소머리 악마|순찰자|검은 태양의 학교 순찰자').map(n=>[n,'melee']),
 /* 같은 이름인데 자리마다 엔진 전투 방식이 달라 어떤 것은 쏘고 어떤 것은 때리던 몹: 몸이 하는 대로 근접 하나로 */...list('눈먼 벽의 두드림|성벽과 시곗바늘의 잔해|늪에서 되살아난 전우|진흙등 거미|뿌리 추적자|기운 누더기 골렘|박수치는 객석의 잔영|번호 없는 우편함 인식기|기억을 담은 유리병|판자로 지은 빈집|빼앗긴 이능의 껍데기|빈 의자의 제물|물감 철로의 유령 승객|찢어진 사진의 망령|폭격기억 사이보그 사냥개|칠판을 벗어난 글씨|악마화 나무의 침식 근위|피냄새 추적자|보라검 추격천사|쓰러진 수호병|기억 운반거미|눈보라 속 여우 악마|재 나방|보랏빛 알집지기|거미줄에 묶인 수호병|되살아난 방패동료|이름 잃은 전우|피로 꿰맨 전령|되살아난 수호기사|소독등 타락천사|중립초원 슬라임|중립초원 늑대|장미이슬 슬라임|늪에서 되살아난 혼령체|늪 뿌리 추적자|소환진 순례악마|칼날이 된 지폐|모든 면이 뒷면인 동전').map(n=>[n,'melee']),
 ...list('중독의 폐허핵|낡은 장난감 요요|시간핵의 명령 파동|시간핵의 명령 잔류|피리 고블린|고슴도치 가시 사탕|수렁 주문사').map(n=>[n,'ranged'])]);
/* 수문장은 번호마다 그림이 다르다: 무기를 쥔 몸은 근접, 떠 있는 문·눈·시계는 원거리 */
const GATE_MELEE=new Set([1,5,6,7,12,13,14,19,20,24,25,28,29,31,32,33,34,35,40,42,45,46,47,54,55,57,60]),GATE=/^(?:시간|상위)수문장\s*0*(\d+)/;
function named(name){const full=bare(name),g=GATE.exec(String(name??'').trim());if(g)return GATE_MELEE.has(+g[1])?'melee':'ranged';return ROLE.get(full)||ROLE.get(full.replace(SHAPE,''))||null;}
function roleByName(name){if(!prefs.on||!prefs.role)return null;return named(name);}
/* 이름표에도 없을 때: 엔진 전투 방식. 섞어 쓰는 몹은 무기를 본다 */
const roleBy=(ai,weapon)=>ai==='ranged'?'ranged':ai==='hybrid'&&/caster|ranged/.test(String(weapon||''))?'ranged':'melee';
const combatName=e=>e?.r2291?G(()=>window.__STORYWORLD_MOB_ROSTER_R2291__.combatName(e),e.name):e?.name;
function roleOf(e){if(!e)return null;/* 분대 우두머리(R373)는 이름에서 번호가 빠지므로 원래 이름으로 본다 */if(e.squadLeaderR373&&e.r373Name&&GATE.test(e.r373Name))return named(e.r373Name);if(e.r2291&&!e.r2291.keep){/* 색 변형으로 대신 선 몹(R2291): 보이는 몸이 먼저. R3460 keep: 새로 지은 쏘는 몸은 원래 몹의 방식 */const r=window.__STORYWORLD_DYS_RANGED_R1210__?.roleFor?.(e.name)||(named(e.name)==='melee'?'melee':null);if(r)return r;}return window.__STORYWORLD_DYS_RANGED_R1210__?.roleFor?.(combatName(e))||named(combatName(e))||roleBy(e.r1214Ai??e.ai,e.weapon);}
/* 근접 몹인가: 원거리 공격(탄·겨누기·무기 던지기)을 시작하려는 파일이 묻는다 */
const meleeOnly=e=>prefs.on&&prefs.role&&ordinary(e)&&!e.r61Clone&&roleOf(e)==='melee';

// ── 발견과 놓침(순수) ──
const RULE=Object.freeze({melee:6.5,ranged:7.5,hear:2,notice:.35,squad:.45,give:13,far:20,near:4,unseen:4.5,tether:18,loose:7,ally:7,grace:4,wary:1.5,arrive:.6,stuck:30,stall:3,back:1.15});
/* s = {mode:'rest'|'notice'|'chase'|'return', t, lost, grace, call}. i = {d 영웅까지, see 보이는가, hit 방금 맞았는가, hd 제자리까지, ranged, dt} */
const fresh=()=>({mode:'rest',t:0,lost:0,grace:0,call:-1,best:Infinity,still:0});
/* 돌아가는 길이 막혔는가: 3초 동안 제자리에 .4칸도 가까워지지 못하면 거기를 제자리로 삼는다(벽에 대고 제자리걸음을 하지 않게). s={best,still} 를 고친다 */
function stalled(s,hd,dt){if(!(hd>=s.best-.4)){s.best=hd;s.still=0;return false;}s.still+=dt;return s.still>=RULE.stall;}
function senses(s,i){const k=s.mode==='return'&&s.t<RULE.wary?.6:1;return i.see&&i.d<=(i.ranged?RULE.ranged:RULE.melee)*k||i.d<=RULE.hear*k;}
function quits(s,i){if(s.grace>0)return false;/* 맞은 뒤 4초는 거리와 상관없이 쫓는다(20칸 밖에서 맞아도 깨자마자 다시 잠들지 않게) */return i.d>RULE.give||s.lost>=RULE.unseen&&i.d>RULE.near||i.hd>RULE.tether&&i.d>RULE.loose;}
function next(s,i){const o={...s,t:s.t+i.dt,grace:Math.max(0,s.grace-i.dt)},to=m=>{o.mode=m;o.best=Infinity;o.still=0;o.t=0;o.lost=0;o.call=-1;return o;};
 if(i.hit){o.grace=RULE.grace;o.lost=0;return s.mode==='chase'?o:to('chase');}
 if(s.mode==='chase'){o.lost=i.see?0:s.lost+i.dt;return quits(o,i)?to('return'):o;}
 if(s.call>=0){o.call=s.call-i.dt;if(o.call<0)return i.d<=RULE.give?to('chase'):to(s.mode==='notice'?'rest':s.mode);}
 const on=senses(s,i);
 if(s.mode==='notice')return on?o.t>=RULE.notice?to('chase'):o:o.call>=0?o:to('rest');
 if(on){const c=o.call;to('notice');o.call=c;return o;}
 if(s.mode==='return'&&(i.hd<=RULE.arrive||o.t>=RULE.stuck||stalled(o,i.hd,i.dt)))return to('rest');
 return o;}

// ── 게임 쪽 ──
const S=new WeakMap();let frame=1/60,cur=null;
const get=e=>{let s=S.get(e);if(!s)S.set(e,s={...fresh(),hp:e.hp,at:-1e9,see:false});return s;};
const press=e=>G(()=>window.__STORYWORLD_PRESS_R1672__?.squadOf?.(e),null)||null;
const arena=r=>!!(r.survivalR600||r.towerR193||r.towerR1431)||G(()=>window.__STORYWORLD_SURVIVAL_R600__?.active?.(),false)===true;
const phaseOf=r=>G(()=>{const W=window.__STORYWORLD_WORLD_COMBAT_R78__;return W?.controlled?.(r)?W.state(r)?.phase||null:null;},null);
function applies(){const r=here();return prefs.on&&prefs.sight&&!!r&&Array.isArray(r.enemies)&&solo()&&!arena(r)&&phaseOf(r)!=='rally'?r:null;}
let zone=null,zoneT=-1;
const active=()=>{const t=T();if(zoneT!==t||zone&&zone!==here()){zoneT=t;zone=applies();}return zone;};
/* 이 규칙으로 움직이는 몹인가(분대는 R1672 가 분대째 맡는다) */
const roams=e=>ordinary(e)&&!e.wardChampionR81&&!e.r61Summoned&&!e.r61Clone&&!e.samongSurvival&&!e.samongSubR170&&!e.r763Ally&&!(Number(e.combatProfile?.aggro)>=60)&&!/kair-academy-wave/.test(String(e.id||''));
const live=e=>e.hp>0&&!e.deadRecorded&&e.spawnState==='active'&&fin(e.x+e.y);
const sees=(e,h,r)=>G(()=>typeof clearLine!=='function'||clearLine(e,h,r),false);
/* 지금 덤비면 안 되는 몹인가 */
function resting(e){if(!e||!active()||!roams(e)||!live(e))return false;const q=press(e);if(q)return !q.awake;const s=S.get(e);return !!s&&s.mode!=='chase';/* 아직 한 번도 세지 않은 몹(이번 장면에 생김)은 막지 않는다 */}
const chasing=e=>{if(!e||!active()||!roams(e)||!live(e))return null;const q=press(e);if(q)return null;const s=S.get(e);return s?s.mode==='chase':null;};
/* R3740: 둘째 무리는 영웅을 이미 알고 들어온다 */function rouse(e,grace=RULE.grace){const s=get(e);Object.assign(s,fresh(),{mode:'chase',grace,hp:e.hp});}
function call(r,from){for(const e of r.enemies)if(e!==from&&live(e)&&roams(e)&&!press(e)){const s=get(e);if(s.mode!=='chase'&&s.call<0&&hyp(e,from)<=RULE.ally&&sees(e,from,r)){s.call=.2+.12*(stats.allies++%4);}}}
function think(dt){const r=active();if(!r)return;const h=hero(),t=T();if(!h)return;if(cur!==r){cur=r;loosen(r);}
 for(const e of r.enemies){if(!e||!live(e)||!roams(e)||press(e))continue;const s=get(e),hit=e.hp<s.hp-1e-9;s.hp=e.hp;if(t<s.at)s.at=-1e9;
  /* 시야는 한 몹이 .12초에 한 번만 잰다. 맞은 때는 바로 */const gap=t-s.at;if(gap<.12&&!hit)continue;s.at=t;const d=hyp(e,h),ranged=s.role===undefined||s.name!==e.name?(s.name=e.name,s.role=roleOf(e)==='ranged'):s.role;
  s.see=d<=RULE.far&&sees(e,h,r);const was=s.mode,o=next(s,{d,see:s.see,hit,hd:fin(e.homeX+e.homeY)?Math.hypot(e.x-e.homeX,e.y-e.homeY):0,ranged,dt:Math.min(.3,Math.max(dt,gap>5?dt:gap))}),called=s.call>=0;
  if(was!==o.mode){e.nav=[];if(o.mode==='chase'){if(hit)stats.hits++;else if(!called)stats.noticed++;if(!called)call(r,e);}
   else if(o.mode==='return')stats.lost++;
   else if(o.mode==='rest'&&was==='return'){if(fin(e.homeX+e.homeY)&&Math.hypot(e.x-e.homeX,e.y-e.homeY)>RULE.arrive){e.homeX=e.x;e.homeY=e.y;stats.rehomed++;}else stats.home++;}}
  Object.assign(s,o);}}
/* 엔진 R75 가 무리마다 한 마리씩 제자리에 박아 둔 몹(r75Tower)을 풀어 준다. 속도는 같은 이름의 몹, 없으면 그 방 일반 몹의 가운데 값 */
function loosen(r){if(!prefs.on||!prefs.things||!Array.isArray(r?.enemies))return;const walk=r.enemies.filter(e=>e&&ordinary(e)&&!e.r75Tower&&e.speed>0);
 for(const e of r.enemies){if(!e?.r75Tower||!ordinary(e)||e.stationary)continue;const same=walk.find(o=>o.nativeId&&o.nativeId===e.nativeId||bare(o.name)===bare(e.name)),v=walk.map(o=>o.speed).sort((a,b)=>a-b),sp=same?.speed||v[v.length>>1]||1.5;
  delete e.r75Tower;e.speed=sp;e.ai=same?same.r1214Ai??same.ai:roleBy('hybrid',e.weapon);stats.freed++;}}
/* 추락 맵의 중간보스 '소환진 검은기둥'은 몸이 기둥이라 조형물이다 → 같은 맵의 지옥문 파수악마 가운데 우두머리가 그 자리를 맡는다. id·체력·피해·문 조건은 그대로, 몸과 이름과 걸음만 바뀐다(기둥 파일은 남겨 둔다) */
function demon(r){if(!prefs.on||!prefs.things||!Array.isArray(r?.enemies))return;const m=r.enemies.find(e=>e?.midboss&&e.nativeId==='mb-dist06'&&!e.r2680Demon);if(!m)return;const d=r.enemies.find(e=>e&&ordinary(e)&&!e.wardChampionR81&&e.nativeId==='dist06-h1');if(!d?.profile?.frames)return;
 const p=JSON.parse(JSON.stringify(d.profile)),k=m.profile||{};m.profile={...p,midboss:true,scale:1.55,combatProfile:k.combatProfile||p.combatProfile,storyWorldKey:p.storyWorldKey};
 m.r2680Demon='mb-dist06';m.nativeId=d.nativeId;m.path=d.path;m.name=bare(d.name)+' 우두머리';if(d.r248Key)m.r248Key=d.r248Key;m.ai='melee';m.weapon=d.weapon;delete m.stationary;delete m.r1229Fixed;if(!(m.speed>0))m.speed=1.77;stats.demons=(stats.demons||0)+1;}
/* 쉬는 몹의 걸음: 알아챈 동안은 서서 바라보고, 돌아가는 동안은 제자리로, 쉬는 동안은 엔진처럼 둘레를 서성인다 */
function walk(e,s,base,self,rest){const h=hero();if(s.mode==='notice'){e.moving=false;e.moveDX=e.moveDY=0;e.state='idle';if(h&&typeof facing==='function')e.direction=facing(h.x-e.x,h.y-e.y);return;}
 const hx=fin(e.homeX)?e.homeX:e.x,hy=fin(e.homeY)?e.homeY:e.y;if(s.mode==='return')return base.call(self,e,{x:hx,y:hy},frame*RULE.back,...rest);
 const t=T();return base.call(self,e,{x:hx+Math.sin(t*.35+hx)*.7,y:hy+Math.cos(t*.3+hy)*.7},frame*.5,...rest);}
let installed=false;
function install(){if(installed||typeof tickEnemies!=='function')return;installed=true;
 {const base=tickEnemies;const w=function(dt,...a){frame=fin(dt)?dt:frame;try{think(frame);}catch(e){fail(e);}return base.call(this,dt,...a);};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tickEnemies=w;}
 if(typeof moveAI3==='function'){const base=moveAI3;moveAI3=function(e,goal,dt,...a){let s=null;try{if(chasing(e)===false)s=get(e);}catch(x){fail(x);}return s?walk(e,s,base,this,a):base.call(this,e,goal,dt,...a);};}
 if(typeof makeRoom==='function'){const base=makeRoom;makeRoom=function(...a){const r=base.apply(this,a);try{loosen(r);demon(r);}catch(e){fail(e);}return r;};}
 try{if(here()){loosen(here());demon(here());}}catch(e){fail(e);}
 chase();arm();}
/* 쫓는가: 이 규칙이 맡은 몹은 경보(R74·R75)나 '끝까지 쫓기'(R390) 대신 위의 상태를 따른다 */
function chase(){const W=window.__STORYWORLD_WORLD_R74__;if(!W||W.__r2680||typeof W.pursuing!=='function')return;const base=W.pursuing;
 window.__STORYWORLD_WORLD_R74__=Object.freeze({...W,__r2680:true,pursuing(e,...a){let c=null;try{c=chasing(e);}catch(x){fail(x);}return c===null?base.call(W,e,...a):c;}});}
let tries=0;
function gate(){const M=window.__STORYWORLD_HOSPITAL_MOTION_R53__;if(!M||typeof M.canPrepare!=='function'||M.__r2680)return !!M?.__r2680;if(!M.__r1672&&tries<110)return false;/* R1672 의 문지기가 선 뒤 그 바깥에 선다 */
 window.__STORYWORLD_HOSPITAL_MOTION_R53__=Object.freeze({...M,__r2680:true,canPrepare(e,kind,...a){try{if(chasing(e)===false||kind==='ranged'&&meleeOnly(e)){stats.denied++;return false;}}catch(x){fail(x);}return M.canPrepare.call(this,e,kind,...a);}});return true;}
function arm(){try{if(gate())return;}catch(e){fail(e);}if(++tries<=114&&typeof setTimeout==='function')setTimeout(arm,250);}
/* 조형물 적 대신 서는 일반 몹은 지역에 들어서거나 이어하기가 끝나는 순간 이미 서 있다: 첫 장면 뒤에 늦게 솟지 않게(world-combat 전수 검사가 잡음) */
const settle=out=>{try{if(out!==false)window.__STORYWORLD_COMBAT_R170__?.settle?.();}catch(e){fail(e);}try{if(out!==false)window.__STORYWORLD_SEVEN_PILLARS_R446__?.settle?.();}catch(e){fail(e);}return out;};
if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){return settle(await base.apply(this,a));};}
/* 저장에는 그 몹들의 체력과 자리가 적혀 있지만 엔진은 제가 만든 몹만 되살린다 → 적힌 줄을 들고 있다가 그대로 세운다.
   줄이 없는 저장(이 규칙 전의 저장, 또는 이미 쓰러뜨린 몹)에는 새로 더하지 않는다. 저장된 다른 지역도 다시 들어설 때 같다 */
const kept=new WeakMap();let saved=null;
const savedRows=raw=>{const m=new Map();for(const[k,r]of Object.entries(raw&&typeof raw==='object'&&raw.rooms||{}))if(Array.isArray(r?.enemies))m.set(k,r.enemies.filter(e=>/^r(1206|2680):fill:/.test(String(e?.id||''))).map(e=>({id:e.id,nativeId:e.nativeId,name:e.definition?.name,path:e.definition?.path,hp:+e.hp,maxHp:+e.maxHp,x:+e.x,y:+e.y})));return m;};
const keptOf=r=>r?kept.get(r)||saved?.get(layerKey(r.id,r.layer))||null:null;
if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){const prior=saved;saved=G(()=>savedRows(raw),null);
 try{const out=await base.call(this,raw,...a);if(out!==false&&saved)for(const r of new Set([...Object.values(world),room])){const l=r&&saved.get(layerKey(r.id,r.layer));if(l)kept.set(r,l);}return settle(out);}finally{saved=prior;}};}
/* 자리와 걸음을 감싸는 다른 파일(R425·R1672)의 바깥에 서야 하므로 모두 실린 뒤에 감싼다 */
if(typeof document==='undefined'||document.readyState==='complete')install();else addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
function set(v){if(v&&typeof v==='object'){for(const k of Object.keys(prefs))if(typeof v[k]==='boolean')prefs[k]=v[k];}else prefs.on=v!==false;zoneT=-1;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_MOB_RULES_R2680__=Object.freeze({revision:REV,KEY,RULE,set,ordinary,rouse,noBlink,roleByName,roleOf,meleeOnly,resting,
 roles:()=>prefs.on&&prefs.role,sight:()=>prefs.on&&prefs.sight,noThings:()=>prefs.on&&prefs.things,kept:keptOf,frame:()=>frame,mode:e=>S.get(e)?.mode||null,loosen,
 pure:Object.freeze({next,fresh,senses,quits,stalled,named,roleBy}),
 inspect:()=>{const m={};for(const e of here()?.enemies||[]){const s=live(e)&&S.get(e);if(s)m[s.mode]=(m[s.mode]||0)+1;}return{revision:REV,prefs:{...prefs},installed,gated:!!window.__STORYWORLD_HOSPITAL_MOTION_R53__?.__r2680,modes:m,stats:{...stats},lastError};}});
})();
