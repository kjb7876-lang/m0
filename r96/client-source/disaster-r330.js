// R330 보스급 재해 스킬 — 사용자 2026-11-05
//  "적들 스킬에 이펙트 생성해서 볼케이노·토네이도·블리자드 같은 재해 스킬, 재해 스킬은 보스급만. 육망성이 그려지고 위협적인 무언가가
//   날아가거나 소환되어 플레이어에게 위협이 되어야 해" + "생화학 독안개·폭탄 폭발·핵폭탄 폭발+방사능 오염·침수 홍수 등 다양한 재해,
//   보스 특성에 맞게 각각 고유 재해. 동양 요괴·요괴/귀신 작품들 참고".
//  · 보스·중간보스(보스급)만. 영웅이 12칸 안에 있으면 보스 13초·중간보스 18초마다 그 보스의 고유 재해를 한 번 쓴다.
//  · 순서는 늘 같다: 보스 머리 위 허공에 핏빛 육망성(1초, 부적 조각이 돈다) → 재해가 날아오거나 소환된다 → 엔진 위험지대(hazards)로 실제 피해.
//    떨어질 자리에는 바닥에 핏빛 육망성(CX-0043: 바닥 예고는 육망성만 기본으로 보인다)이 먼저 그려져 피할 틈을 준다.
//  · 고유 재해는 보스 이름 → 지역 성격(R81 family) 순으로 고른다. 지역·보스 설정은 지어내지 않고 이미 있는 이름·성격만 읽는다.
//      화산(불·지옥·대장간·잿더미·석조·동굴) / 회오리(바람·하늘·천사·기본) / 눈보라(눈·얼음) / 생화학 독안개(병원·정원·역병·약)
//      폭탄(도시·기계·신경) / 홍수(해안·늪·물) / 도깨비불 행렬(기억·꿈·집·인형·귀신 — 동양 요괴의 귀화(鬼火)·부적 모티프, 원리만)
//      핵폭발+방사능(우주적·최종 보스만, 가장 긴 예고).
//  · 색: SKILL.md 10절 — 적 = 호러 배색(위협 #0B0D0E·#641B25·국소 #D12835 / 부패 #52402D·#929B30 / 불쾌한 골짜기 #568B84·#BCA99F).
//  · 그림은 R106 칠한 스프라이트만(외부 게임 자산 없음). 동시 효과 상한, 이지 난이도 피해 ×0.6.
//  · 끄기: localStorage['storyworld.r330.disaster']='0'.
// R1476 테마 재해 — 사용자 2026-12-11 "오물, 전염병(옆으로 퍼지는 감염), 혼란(조작 뒤집힘). 환각과 심신불안도 … 재해로 구현 그리고 재해 더 다양하게 테마 만들어서 구현해봐".
//  · 새 재해 8종(모두 21종): 오물 역류·전염병(병동) / 혼란·환각·심신불안(정신) / 시간 역류(시간) / 과전류 격자(기계) / 추적 낙인(저주).
//  · 테마는 지어내지 않고 이미 있는 것만 읽는다: 보스가 선 구역(R431 구역 테마와 같은 구역) → 보스 이름 → 자기 재해 종류. 보스마다 최대 2개.
//    테마가 있는 보스는 자기 재해 → 테마 재해 → 짝 재해 → 다음 테마 재해 … 순으로 돈다. 테마가 없는 보스와 맘몬 지역(ep1b06·ep1b06b)은 예전 그대로(자기↔짝).
//  · 상태이상은 실제로 맞았을 때만: 오물(감속+지속 피해)·감염(지속 피해, 곁의 영웅에게 옮음)·혼란(조작 반대 3.2초)·환각(가짜 눈을 가릴 수 없고 헛것이 보임)·
//    심신불안(걸음이 좌우로 흔들림)·시간 정체(감속)·마비(감속)·낙인(지속 피해). 공명 방어·무적이면 붙지 않고, 공명 방어를 새로 켜면 지워진다(R137 정화).
//  · 바닥 예고 금지(R1346)에 맞춰 예고는 장판이 아니라 '작게 피어오르는 것'(끓는 거품·부푸는 고름집·감겨 오르는 소용돌이·떠지는 눈·뛰는 심장·전극 기둥·머리 위 낙인).
//  · 그림은 R106 칠한 조각 합성 = 임시. 정식 프레임 시트는 Dots SW-R1476 요청. 끄기: localStorage['storyworld.r1476.themes']='0'.
(()=>{'use strict';
if(window.__STORYWORLD_DISASTER_R330__)return;
const REV='R330-disaster-15',KEY='storyworld.r330.disaster';
let on=true;try{on=localStorage.getItem(KEY)!=='0';}catch(_){}
const stats={casts:0,byKind:{},hazards:0,draws:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const T=()=>typeof time==='number'?time:0,TAU=Math.PI*2;
// 협동(R62): 손님은 판정·시전을 하지 않고(호스트 스냅숏의 위험지대만 받는다) 그림만 그린다. 상태이상은 영웅마다 따로.
const COOP=()=>window.__STORYWORLD_COOP_SIM_R62__;
const guest=()=>{try{return COOP()?.mode?.()==='guest';}catch(_){return false;}};
const heroes=()=>{try{const c=COOP(),m=c?.mode?.();if(m==='host'||m==='guest'){const l=c.livingPlayers?.();if(Array.isArray(l)&&l.length)return l;}}catch(_){}return typeof player==='object'&&player?[player]:[];};
const actorNow=()=>{try{const c=COOP();if(c?.mode?.()==='host'){const a=c.currentPlayer?.();if(a)return a;}}catch(_){}return player;};
const SPR=()=>{const s=window.__STORYWORLD_FX_SPRITES_R106__;return s&&s.on&&s.on()?s:null;};
const H=()=>typeof actorHeight==='function'?actorHeight():60;
const rnd=()=>Math.random();
const C=(a,b,c)=>c?{a,b,c}:{a,b};
// 호러 팔레트(SKILL.md 10절)
const P={blood:C([100,27,37],[209,40,53]),ink:C([11,13,14],[100,27,37]),ember:C([100,27,37],[255,120,60]),ash:C([40,40,42],[104,108,108]),
 rot:C([82,64,45],[146,155,48]),mustard:C([82,64,45],[166,154,66]),frost:C([40,60,70],[188,200,205]),sick:C([30,60,58],[86,139,132]),ghost:C([28,38,48],[80,104,118],[150,176,188]),dzyB:C([58,30,86],[140,96,196],[186,150,232]),
 rad:C([40,70,30],[160,210,70]),ashL:C([74,72,74],[176,172,170]),rotL:C([96,88,40],[206,198,92]),waterL:C([24,56,62],[150,206,196]),water:C([10,24,30],[86,139,132]),wisp:C([67,52,71],[188,169,159]),bruise:C([40,30,50],[84,64,94])};
Object.assign(P,{muck:C([30,24,16],[112,96,50]),pus:C([40,30,46],[84,64,94],[129,144,131]),daze:C([58,40,78],[176,146,198]),brass:C([82,64,45],[214,198,172]),volt:C([70,76,120],[214,222,255]),pit:C([6,7,8],[11,13,14]),mire:C([42,36,24],[82,64,45]),ooze:C([64,72,28],[146,155,48]),slime:C([84,92,34],[166,154,66]),boil:C([70,82,64],[129,144,131]),miasma:C([58,66,28],[146,155,48]),clot:C([60,14,20],[100,27,37]),vein:C([100,27,37],[209,40,53]),gore:C([100,27,37],[209,40,53],[232,69,42]),dzy:C([52,40,58],[67,52,71],[110,90,126]),dzyL:C([60,46,68],[110,90,126],[140,120,156]),brs:C([52,40,58],[67,52,71],[110,96,130]),lid:C([40,30,46],[67,52,71],[84,64,94]),sclera:C([70,58,78],[150,134,126]),heart:C([40,10,14],[100,27,37],[120,26,36]),wire:C([40,32,44],[67,52,71],[84,64,94]),arc:C([100,27,37],[209,40,53],[232,217,207]),rust:C([52,46,40],[104,108,108]),rock:C([42,20,22],[100,27,37]),rockd:C([11,13,14],[42,20,22]),lava:C([100,27,37],[220,80,36],[250,160,70]),crust:C([30,10,12],[100,27,37]),pool:C([100,27,37],[209,40,53])});/* R1476 · R1476d(12-11 독립 심사): 적 이펙트는 어둡고 탁하게, 선혈 적색은 터질 때만 */
for(const k in P)P[k].n=k;
const KINDS=['volcano','tornado','blizzard','poison','bomb','flood','wisp','nuke','quake','storm','bloodrain','eclipse','rockfall','meteor','filth','plague','confuse','mirage','dread','timeslip','overload','brand'];/* R1468: 새 재해 5종 · R1476: 테마 재해 8종 · R1476b: 유성우(예전 화산) + 새 화산 폭발 */
const NAME={volcano:'화산 폭발',meteor:'유성우',tornado:'회오리',blizzard:'눈보라',poison:'생화학 독안개',bomb:'폭탄 폭발',flood:'홍수',wisp:'도깨비불 행렬',nuke:'핵폭발 · 방사능 오염',quake:'지진 균열',storm:'번개 폭풍',bloodrain:'피의 비',eclipse:'일식',rockfall:'낙석',filth:'오물 역류',plague:'전염병',confuse:'혼란',mirage:'환각',dread:'심신불안',timeslip:'시간 역류',overload:'과전류 격자',brand:'추적 낙인'};
/* R1468: 보스마다 자기 재해 ↔ 짝 재해를 번갈아(같은 재해 연달아 없음). 보스별 표(R1465 disasterKinds)가 짝을 정하면 그것이 먼저 */
const SECOND={volcano:'quake',tornado:'storm',blizzard:'rockfall',poison:'bloodrain',bomb:'rockfall',flood:'storm',wisp:'eclipse',nuke:'eclipse',quake:'volcano',storm:'tornado',bloodrain:'poison',eclipse:'wisp',rockfall:'bomb',meteor:'eclipse',filth:'plague',plague:'filth',confuse:'mirage',mirage:'dread',dread:'confuse',timeslip:'eclipse',overload:'storm',brand:'bloodrain'};
let surge=true;try{surge=localStorage.getItem('storyworld.r1468.surge')!=='0';}catch(_){}
const BYNAME=[[/화염|불꽃|불의|용암|지옥|발록|화로|재의|잿|태양/,'volcano'],[/바람|폭풍|하늘|천사|날개|깃털|까마귀/,'tornado'],[/얼음|눈의|서리|겨울|빙/,'blizzard'],
 [/독|역병|병동|약|부패|시체|환자|중독|수술|의사|간호/,'poison'],[/폭탄|화약|기계|군|무기|공장|전기|코어|관리자/,'bomb'],[/물|바다|익사|비의|홍수|늪|파도|해/,'flood'],
 [/기억|꿈|인형|귀신|유령|무당|그림자|거울|아이|어머니|사몽/,'wisp']];
const BYFAM={clinical:'poison',garden:'poison',swamp:'flood',coast:'flood',cave:'volcano',stone:'volcano',ash:'volcano',forge:'volcano',snow:'blizzard',domestic:'wisp',memory:'wisp',neural:'bomb',regional:'tornado'};
/* samongR103 은 사몽 몹 전체에 붙는 표식이라 쓰지 않는다(보스급만 — Codex 리뷰). 사몽 보스는 boss, 중간보스는 samongMidR162 */
const major=e=>!!(e&&(e.boss||e.midboss||e.persona||e.cosmic||e.trial||e.samongMidR162));
const isBoss=e=>!!(e&&(e.boss||e.persona||e.cosmic));
function fam(){try{const L=room?.exploration;return L?.surface?.art?.r81Environment||L?.worldWardR81?.environment?.family||window.__STORYWORLD_ENVIRONMENT_R81__?.specs?.[room?.id]?.family||'regional';}catch(_){return'regional';}}
function kindOf(e){if(e.r330Kind)return e.r330Kind;/* R1346: 보스별 표의 서사 맞춤 재해 종류가 먼저 */const r1346=window.__STORYWORLD_BOSS_IDENTITY_R1346__?.disasterKind?.(e);if(r1346){e.r330Kind=r1346;return r1346;}let k=null;const n=String(e.name||'');
 if(e.cosmic||/최종|종말|신의|우주/.test(n))k='nuke';
 if(!k)for(const[re,v]of BYNAME)if(re.test(n)){k=v;break;}
 if(!k)k=BYFAM[fam()]||'tornado';
 e.r330Kind=k;return k;}
function easy(){try{const d=String(room?.difficultyR63||'');return/easy|이지|쉬움/i.test(d);}catch(_){return false;}}
function dmgBase(e){const d=Number(e.damage)||20;return Math.max(4,d)*(easy()?.6:1)*(isBoss(e)?1:.7);}
/* ---- R1476 재해 테마: 보스가 선 지역(R431 구역 테마와 같은 구역) → 보스 이름 → 자기 재해 종류 순으로 최대 2개. 테마 없는 보스는 예전 그대로 ---- */
const THEMES={nature:{name:'천재지변',kinds:KINDS.slice(0,14)},ward:{name:'병동',kinds:['filth','plague']},mind:{name:'정신',kinds:['confuse','mirage','dread']},time:{name:'시간',kinds:['timeslip']},machine:{name:'기계',kinds:['overload']},cult:{name:'저주',kinds:['brand']}};
const THEME_OF={};for(const[th,v]of Object.entries(THEMES))for(const k of v.kinds)THEME_OF[k]=th;
let themesOn=true;try{themesOn=localStorage.getItem('storyworld.r1476.themes')!=='0';}catch(_){}
const TZONE={ep1a08:'ward',ep1a09:'ward',ep1b09:'machine',cult01:'cult',cult03:'cult',cult04:'cult'};TZONE.ep1b06=TZONE.ep1b06b='mind';/* R2182 맘몬: 언제나 같은 결과로 이끄는 속임수, 산장의 기억 */for(let i=1;i<=6;i++)TZONE['u20'+i]='machine';for(let i=1;i<=10;i++)TZONE['kair'+(i<10?'0':'')+i]='time';
const TNAME=[[/시간|시계|수문장/,'time'],[/교주|목사|사제|성당|신도|제단|저주|낙인|이단|적그리스도|역십자가/,'cult'],[/기계|공장|전기|전선|코어|관리자|회로|네트워크|사이보그|부트로더|연산|검열기|프레임/,'machine'],
 [/병원|병동|환자|수술|의사|간호|집도|주사|역병|감염|오물|시체|부패|폐기|늪/,'ward'],[/기억|꿈|악몽|불면|환각|망상|잔영|잔향|그림자|거울|가면|인형|귀신|유령|무당|사몽|나태|의존/,'mind']];
const TKIND={poison:'ward',bloodrain:'ward',wisp:'mind',eclipse:'mind'};
function themesOf(e){if(!themesOn||!e)return[];let id='';try{id=String(room?.id||'');}catch(_){}
 const out=[],add=v=>{if(v&&!out.includes(v)&&out.length<2)out.push(v);};add(TZONE[id]);const n=String(e.name||'');for(const[re,v]of TNAME)if(re.test(n))add(v);add(TKIND[kindOf(e)]);return out;}
const themeOf=e=>themesOf(e)[0]||null;
function themedOf(e){const own=kindOf(e),s2=secondOf(e),out=[];for(const th of themesOf(e))for(const k of THEMES[th].kinds)if(GO[k]&&k!==own&&k!==s2&&!out.includes(k))out.push(k);return out;}
function hashOf(e){const s=String(e&&e.id||'');let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
const label=k=>{const th=THEME_OF[k];return(th&&th!=='nature'?THEMES[th].name+' 재해 · ':'재해 · ')+NAME[k];};
let uidN=0;
const BUMP={magma:2.2,erupt:3.2,lava:1.4,bomb:2.6,nuke:3.6,quake:3,rockfall:2.4,storm:1.8,eclipse:3.4,flood:1.4,ice:1.2,filth:1.3,plague:1.2,confuse:1.6,mirage:1.4,dread:1.8,timeslip:1.5,overload:1.7,brand:2.4};
function hz(e,x,y,radius,warning,life,damage,extra){if(surge&&damage>0&&BUMP[extra?.kind])later(T()+warning,()=>bump(BUMP[extra.kind]));try{if(typeof hazards==='undefined'||!Array.isArray(hazards))return null;
 const h={id:typeof uid!=='undefined'?++uid:'r330:'+(++uidN),type:'r330-'+(extra?.kind||'hit'),owner:e.id,x,y,radius,age:0,warning,life,asset:null,damage,lastHit:-99,r330:true,...(extra||{})};
 hazards.push(h);stats.hazards++;return h;}catch(err){fail(err);return null;}}
const fx=[];const SENT={type:'r330-fx',x:0,y:0,age:0,life:Infinity};
function arm(){try{if(typeof effects!=='undefined'&&Array.isArray(effects)&&!effects.includes(SENT)){SENT.age=0;effects.push(SENT);}}catch(_){}}
/* R1476j: 재해 그림이 다 끝나도 영웅에게 상태이상이 남아 있으면 그리기 표지를 유지한다 — 그동안은 머리 위 상태 표식이 아예 안 그려졌다(6차 촬영에서 혼란·오물·전염병 표식이 비어 있던 원인) */
function stLeft(){try{for(const a of heroes()){const s=statusOf.get(a);if(s&&Object.keys(s).length)return true;}}catch(_){}return false;}
function disarm(){try{if(typeof effects!=='undefined'){const i=effects.indexOf(SENT);if(i>=0)effects.splice(i,1);}}catch(_){}}
let CUR=null,TGT=null;/* TGT: 이 시전이 노리는 영웅(보스와 가장 가까운 살아 있는 영웅) */
const aimFor=e=>{let best=null,bd=1e9;for(const a of heroes()){if(!(a&&a.hp>0))continue;const d=Math.hypot(a.x-e.x,a.y-e.y);if(d<bd){bd=d;best=a;}}return best||player;};/* 시전 중인 보스·방: 이 시전이 만든 예고·대기열·남는 재해에 붙여, 보스가 죽거나 방을 옮기면 아직 안 온 것을 버린다(Codex 리뷰) */
function push(f){if(CUR&&!f.src)f.src=CUR;if(fx.length>40)fx.shift();fx.push(f);arm();return f;}
function near(x,y,r){const a=rnd()*TAU,d=Math.sqrt(rnd())*r;let px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;try{if(typeof blocked==='function'&&blocked(px,py,.3,room)){px=x;py=y;}}catch(_){}return{x:px,y:py};}
// ---- 재해별 시전(육망성 1초 뒤 phase 'go') --------------------------------------------------------------------
const SIGIL=1.0;
// ---- 지역에 남는 재해(불길·서리·독안개·물웅덩이·방사능)와 상태이상 ---------------------------------------------------
//  사용자 2026-11-05 "불길 등 상호작용이 지역에 몇 초간 지속되도록, 거기 맞는 상태이상도". 영웅이 그 자리에 들어가면 상태이상이 붙고(나와도 남은 시간 동안 지속),
//  화상·중독·피폭은 시간당 피해, 빙결·젖음은 이동 감속. 공명 방어(guard)·무적은 R51 규칙대로 피해를 막는다(hurt 를 거침).
const ST={burn:{name:'화상',dur:3,tickEvery:.5,dmg:.06,pal:P.ember},poison:{name:'중독',dur:4,tickEvery:.6,dmg:.05,pal:P.rotL||P.rot},rad:{name:'방사능 피폭',dur:5,tickEvery:.7,dmg:.045,pal:P.rad},bleed:{name:'출혈',dur:4,tickEvery:.5,dmg:.04,pal:P.blood},
 chill:{name:'빙결',dur:2.5,slow:.62,pal:P.frost},wet:{name:'젖음',dur:3,slow:.8,pal:P.water}};
const zones=[],statusOf=new WeakMap(),zoneFx=new WeakMap();let tickSerial=0;
/* R1476 테마 재해의 상태이상 — 맞았을 때(실제로 피해가 들어갔을 때)만 붙는다. 공명 방어·무적이면 붙지 않는다 */
Object.assign(ST,{filth:{name:'오물',dur:4,slow:.72,tickEvery:.8,dmg:.03,pal:P.muck},plague:{name:'감염',say:'감염 · 곁으로 옮는다',dur:6,tickEvery:.75,dmg:.045,spread:1.7,pal:P.pus},
 confuse:{name:'혼란',say:'혼란 · 조작 반대',dur:3.2,flip:true,pal:P.daze},mirage:{name:'환각',say:'환각 · 가짜가 섞인다',dur:5,pal:P.daze},dread:{name:'심신불안',say:'심신불안 · 걸음이 흔들린다',dur:5,sway:.55,slow:.9,pal:P.blood},
 slip:{name:'시간 정체',dur:1.6,slow:.5,pal:P.brass},jolt:{name:'마비',dur:1.4,slow:.55,pal:P.volt},hex:{name:'낙인',dur:6,tickEvery:1,dmg:.035,pal:P.blood}});
const afSrc=new WeakMap(),immune=new WeakMap();
function hzA(e,x,y,R,w,life,dmg,kind,st,D){const h=hz(e,x,y,R,w,life,dmg,{kind,afflict:st});if(h)afSrc.set(h,{e,D});return h;}
function free(x,y){try{if(typeof blocked==='function'&&blocked(x,y,.3,room))return false;}catch(_){}return true;}
const localHero=()=>{try{const c=COOP(),m=c?.mode?.();if(m==='host'||m==='guest'){const a=c.localPlayer?.();if(a)return a;}}catch(_){}return typeof player==='object'&&player?player:null;};
const has=(a,k)=>{const s=a&&statusOf.get(a);return!!(s&&s[k]&&s[k].until>T());};
/* 틱마다: 감염 옮김(곁 1.7칸의 다른 영웅), 추적 낙인 이동, 환각에 걸린 영웅 주변의 헛것 */
let ghostAt=0;
function tickTheme(dt){const t=T(),hs=heroes();
 if(hs.length>1)for(const a of hs){const sa=statusOf.get(a)?.plague;if(!sa||!(a.hp>0)||t>sa.until)continue;for(const b of hs){if(b===a||!(b.hp>0)||b.guard||b.invincible>0||has(b,'plague')||t<(immune.get(b)||0))continue;
   if(Math.hypot(a.x-b.x,a.y-b.y)<ST.plague.spread){giveStatus(b,'plague',sa.D,sa.owner);immune.set(b,t+ST.plague.dur+5);immune.set(a,t+ST.plague.dur+5);/* 서로 끝없이 되옮기지 않게 */stats.spread=(stats.spread||0)+1;}}}
 for(const f of fx){if(f.k!=='brand'||!f.tg||t<f.t0||t>=f.lock)continue;const tg=f.tg;if(!(tg.hp>0))continue;const dx=tg.x-f.x,dy=tg.y-f.y,L=Math.hypot(dx,dy);if(L>1e-4){const m=Math.min(3.4*dt,L);f.x+=dx/L*m;f.y+=dy/L*m;}}
 const me=localHero();if(me&&me.hp>0&&has(me,'mirage')&&t>=ghostAt&&fx.length<34){ghostAt=t+.85;const p=near(me.x,me.y,2.6);push({k:'phantom',x:p.x,y:p.y,t0:t,warn:1.1,R:.9,fake:true,ghost:true,pal:P.daze,seed:rnd()*6});stats.ghosts=(stats.ghosts||0)+1;}}
/* 혼란: 조작 뒤집힘. 내 영웅은 엔진 틱이 읽는 입력(방향키·조이스틱·찍어 가기)을 그 틱 동안만 뒤집었다가 되돌린다. 협동에서 호스트가 대신 굴리는 동료는 걸음을 뒤집는다 */
let F=null;
function swapKeys(k){for(const[a,b]of[['ArrowLeft','ArrowRight'],['ArrowUp','ArrowDown']]){const ha=k.has(a),hb=k.has(b);if(ha!==hb){if(ha){k.delete(a);k.add(b);}else{k.delete(b);k.add(a);}}}}
function flipIn(){F=null;try{if(!on||guest())return;const me=localHero();if(!(me&&me.hp>0&&has(me,'confuse')))return;const f={};
  if(typeof keys!=='undefined'&&keys&&typeof keys.has==='function'){swapKeys(keys);f.keys=keys;}
  if(typeof joystickVector!=='undefined'&&joystickVector){f.joy=joystickVector;f.neg={x:-(Number(joystickVector.x)||0),y:-(Number(joystickVector.y)||0)};joystickVector=f.neg;}
  if(typeof route!=='undefined'&&Array.isArray(route)&&route.length){const p=route[0];f.route=route;f.mir=[{...p,x:2*me.x-p.x,y:2*me.y-p.y}];route=f.mir;}
  F=f;stats.flips=(stats.flips||0)+1;}catch(err){fail(err);}}
function flipOut(){const f=F;F=null;if(!f)return;try{if(f.keys&&typeof keys!=='undefined'&&keys===f.keys)swapKeys(keys);/* 틱 도중 조작이 통째로 초기화됐으면 그대로 둔다 */
  if(f.neg&&typeof joystickVector!=='undefined'&&joystickVector===f.neg)joystickVector=f.joy;
  if(f.mir&&typeof route!=='undefined'&&route===f.mir)route=f.route;}catch(err){fail(err);}}
function bend(who,dx,dy){const st=who&&statusOf.get(who);if(!st)return[dx,dy];const t=T();
 if(st.confuse&&st.confuse.until>t){let host=false;try{host=COOP()?.mode?.()==='host';}catch(_){}if(host&&who!==localHero()){dx=-dx;dy=-dy;}}
 if(st.dread&&st.dread.until>t){const a=ST.dread.sway*Math.sin(t*6.3),c=Math.cos(a),s=Math.sin(a),x=dx*c-dy*s,y=dx*s+dy*c;dx=x;dy=y;}
 return[dx,dy];}
function stOf(a){let s=statusOf.get(a);if(!s){s={};statusOf.set(a,s);}return s;}
function zone(fxKind,x,y,R,start,life,D,st){const zr={x,y,R,start,end:start+life,D,st,src:CUR};zones.push(zr);if(!fxKind){for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(Math.abs(f.x-x)<.01&&Math.abs(f.y-y)<.01){zr.f=f;break;}}}
 /* 협동 손님도 남는 불길·독안개를 보도록, 피해 0 짜리 엔진 위험지대로 모양·수명을 함께 실어 보낸다(스냅숏으로 복제됨 — Codex 리뷰) *//* (영역이 실제로 시작될 때 tickStatus 가 만든다) */if(zones.length>30)zones.shift();if(fxKind)zr.f=push({k:fxKind,x,y,t0:start,life,R,seed:rnd()*6});}
function giveStatus(a,st,D,owner){const s=ST[st];if(!s)return;const status=stOf(a),t=T(),cur=status[st];if(!cur){status[st]={until:t+s.dur,D,next:t+(s.tickEvery||0),owner};stats.status=(stats.status||0)+1;
   try{/* 엔진 fx(전역 함수)는 이 파일 안의 fx 배열에 가려지므로 window 로 부른다 */if(typeof window.fx==='function')window.fx('text',a.x,a.y,{text:s.say||s.name,color:'#e8b0a0',life:.9});}catch(_){}}else{cur.until=Math.max(cur.until,t+s.dur);cur.D=Math.max(cur.D,D);if(owner)cur.owner=owner;}}
function hurtAs(a,dmg,src){const c=COOP();if(c?.mode?.()==='host'&&typeof c.withPlayer==='function')return c.withPlayer(a,()=>hurt(dmg,src));return hurt(dmg,src);}
function tickStatus(){const t=T(),hs=heroes();for(const z of zones){if(t<z.start||t>z.end)continue;if(z.h&&z.h!==1&&typeof hazards!=='undefined'&&Array.isArray(hazards)&&!hazards.includes(z.h))z.h=null;/* 엔진이 표식을 치웠으면(시전자 정리 등) 다시 만든다 — Codex 리뷰 */if(!z.h){try{z.h=hz(z.src?.e||{id:null},z.x,z.y,z.R,0,Math.max(.1,z.end-t),0,{kind:'zone-'+z.st,r330Zone:true,st:z.st,owner:null})||1;/* 피해 0 표식은 주인 없이 — 보스가 죽어도 cleanupOwner3 가 지우지 않게(남은 불길은 계속 보이도록) */if(z.h!==1&&z.f)zoneFx.set(z.h,z.f);}catch(err){fail(err);z.h=1;}}for(const a of hs)if(a.hp>0&&Math.hypot(a.x-z.x,a.y-z.y)<z.R)giveStatus(a,z.st,z.D,z.src?.e);}
 for(let i=zones.length-1;i>=0;i--)if(t>zones[i].end)zones.splice(i,1);
 for(const a of hs){const status=stOf(a);for(const k of Object.keys(status)){const s=status[k],d=ST[k];if(t>s.until||!(a.hp>0)){delete status[k];continue;}
  if(d.dmg&&t>=s.next){s.next=t+d.tickEvery;try{if(typeof hurt==='function')hurtAs(a,s.D*d.dmg,{type:'r330-status',status:k,r330:true,owner:s.owner||undefined,coopEventR62:'r330:'+k+':'+(++tickSerial)});/* 협동 R62 중복 방지 토큰을 틱마다 따로 — 같은 프레임 화상·중독·방사능이 하나로 묶이지 않게(Codex 리뷰) *//* 시전한 적을 붙여 난이도 배율(enemySource)이 적용되게 — Codex 리뷰 */}catch(err){fail(err);}}}}}
function slowMul(a){const status=statusOf.get(a);if(!status)return 1;let m=1;for(const k of Object.keys(status))if(ST[k].slow)m=Math.min(m,ST[k].slow);return m;}
const GO={
 /* R1476b(사용자 12-11 08:10Z "지금 화산폭발재해는 유성우재해로 명칭바꾸고 화산폭발재해를 새로 … 땅에서 마그마가 산처럼 솟아오르며 마그마를 내뿜는 방식"): 예전 화산(불덩이 6발)은 이름만 '유성우'로 바꿔 그대로 둔다 */
 meteor(e,t,D){for(let i=0;i<8;i++){const p=i===0?{x:TGT.x,y:TGT.y}:near(TGT.x,TGT.y,2.7),d=t+i*.22,w=.95;/* R1476g: 8개, 영웅 곁 2.7칸 안에(R1476h: 0.22초 간격 — 동시에 4~5개) */
   const f=push({k:'meteor',x:p.x,y:p.y,t0:d,warn:w,R:.95,pal:P.ember,seed:rnd()*6});
   later(d,()=>{f.h=hz(e,p.x,p.y,.95,w,w+.3,D*.55,{kind:'magma'});});zone('blaze',p.x,p.y,.9,d+w,4.2,D,'burn');}},
 /* 화산 폭발(새로): 영웅이 선 땅이 갈라지며 마그마 산이 1.5초 동안 솟는다(솟는 모습 자체가 예고 — 바닥 장판 없음) → 다 솟는 순간 밑동이 터지고,
    분화구가 4.6초 동안 세 번 용암 덩이를 내뿜는다(덩이는 포물선으로 날아가 .95초 뒤 떨어지고, 떨어진 자리에 용암이 남아 탄다. 한 발은 그 순간 영웅 자리로) → 산 둘레에 용암이 흘러 고인다(화상) → 식으며 가라앉는다.
    그림은 R106 칠한 조각 합성(임시) — 정식 프레임 시트는 Dots SW-R1476 요청에 함께 */
 volcano(e,t,D){const tg=TGT,x=tg.x,y=tg.y,rise=1.5,act=4.6,R=1.7,RP=2.7;sheetImg(SHEETS.quake.path);sheetImg(SHEETS.rock.path);/* 산·덩이 그림 미리 부르기 */
   const f=push({k:'volcano',x,y,t0:t,warn:rise,act,life:rise+act+1.3,R,RP,vol:[],pal:P.ember,seed:rnd()*6});
   later(t,()=>{f.h=hz(e,x,y,R,rise,rise+.4,D*.7,{kind:'erupt'});});later(t+.2,()=>bump(1));later(t+.85,()=>bump(1.4));/* 솟는 동안 땅울림 */
   zone(null,x,y,RP,t+rise,act+.6,D,'burn');
   for(let v=0;v<3;v++)later(t+rise+.05+v*1.3,()=>{if(!fx.includes(f)||f.cut!=null)return;const now=f.t0+rise+.05+v*1.3/* 산 그림의 시계 기준(사몽 감속으로 밀리면 같이 밀린다) */,n=v?3:4,a0=rnd()*TAU;f.vol.push(now);if(v)bump(1.6);
     for(let i=0;i<n;i++){let p=null;if(i===0&&tg&&tg.hp>0){const dx=tg.x-x,dy=tg.y-y,L=Math.hypot(dx,dy);if(L>R+.5){const m=Math.min(L,5.5)/L;p={x:x+dx*m,y:y+dy*m};}}
      if(!p||!free(p.x,p.y)){const a=a0+i*TAU/n+(rnd()-.5)*.6,r=2.3+rnd()*2;p={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r};if(!free(p.x,p.y))p=near(x,y,2.6);}
      const lag=i*.14,d=now+lag,fl=.95,bx=p.x,by=p.y,g=push({k:'lavabomb',x:bx,y:by,sx:x,sy:y,t0:d,warn:fl,life:fl+2.8,R:.95,pal:P.ember,seed:rnd()*6});
      g.h=hz(e,bx,by,.95,fl+lag,fl+lag+.3,D*.42,{kind:'lava'});zone(null,bx,by,.95,d+fl,2.6,D,'burn');}});},
 tornado(e,t,D){const f=push({k:'tornado',x:e.x,y:e.y,t0:t,warn:.6,life:5,R:1.15,pal:P.ash,seed:rnd()*6,owner:e});
   later(t,()=>{f.h=hz(e,f.x,f.y,1.15,.6,5,D*.22,{kind:'tornado'});});},
 blizzard(e,t,D){const cx=TGT.x,cy=TGT.y;push({k:'snowcloud',x:cx,y:cy,t0:t,life:3.6,R:3,pal:P.frost});
   for(let i=0;i<11;i++){const p=near(cx,cy,3),d=t+.25+i*.28;const f=push({k:'icicle',x:p.x,y:p.y,t0:d,warn:.75,R:.7,pal:P.frost,seed:rnd()*6});later(d,()=>{f.h=hz(e,p.x,p.y,.7,.75,1.05,D*.35,{kind:'ice'});});if(i%3===0)zone('frost',p.x,p.y,.9,d+.75,3.5,D,'chill');}},
 poison(e,t,D){const x=TGT.x,y=TGT.y;const f=push({k:'fog',x,y,t0:t,warn:.8,life:6.5,R:2.3,pal:P.rot,seed:rnd()*6});later(t,()=>{f.h=hz(e,x,y,2.3,.8,6.5,D*.16,{kind:'poison'});});zone(null,x,y,2.3,t+.8,5.7,D,'poison');
   for(let i=0;i<3;i++){const p=near(e.x,e.y,1.4);push({k:'canister',x:p.x,y:p.y,tx:x,ty:y,t0:t,life:.8,pal:P.mustard});}},
 bomb(e,t,D){for(let i=0;i<3;i++){const p=i===0?{x:TGT.x,y:TGT.y}:near(TGT.x,TGT.y,2.6),d=t+i*.3,fuse=1.35;
   const f=push({k:'bomb',x:p.x,y:p.y,sx:e.x,sy:e.y,t0:d,warn:fuse,R:1.45,pal:P.blood,seed:rnd()*6});later(d,()=>{f.h=hz(e,p.x,p.y,1.45,fuse,fuse+.3,D*.8,{kind:'bomb'});});zone('blaze',p.x,p.y,1,d+fuse,3,D,'burn');}},
 flood(e,t,D){const dx=TGT.x-e.x,dy=TGT.y-e.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
   for(let i=0;i<7;i++){const s=1.2+i*1.15,x=e.x+ux*s,y=e.y+uy*s,d=t+i*.22;const f=push({k:'wave',x,y,ux,uy,t0:d,warn:.55,R:1.35,pal:P.water,seed:rnd()*6});
    later(d,()=>{f.h=hz(e,x,y,1.35,.55,.95,D*.42,{kind:'flood',push:{x:ux,y:uy}});});}
   push({k:'puddle',x:TGT.x,y:TGT.y,t0:t+1.4,life:4,R:2.4,pal:P.water});zone(null,TGT.x,TGT.y,2.4,t+1.4,4,D,'wet');},
 wisp(e,t,D){const n=7,tg=TGT;/* 이 시전의 목표를 붙잡아 둔다(다른 보스 시전이 TGT 를 바꿔도) — Codex 리뷰 */for(let i=0;i<n;i++){const d=t+.5+i*.32;const wf=push({k:'wisp',e,i,n,t0:t,launch:d,life:d-t+1.4,pal:P.wisp,seed:rnd()*6});/* 사몽 감속이 launch 를 밀어도 찾을 수 있게 그림을 직접 붙잡는다 — Codex 리뷰 */
   later(d,()=>{const x=tg.x,y=tg.y;const f=fx.includes(wf)?wf:null;if(f){f.tx=x;f.ty=y;}const h2=hz(e,x,y,.85,.7,1,D*.3,{kind:'wisp'});push({k:'mark',x,y,t0:T(),warn:.7,R:.85,pal:P.blood,h:h2});});}},
 nuke(e,t,D){const x=TGT.x,y=TGT.y,w=2.6;const f=push({k:'nuke',x,y,t0:t,warn:w,life:w+2.4/* 버섯구름이 다 피어오를 때까지(그림만) */,R:4,pal:P.blood,seed:rnd()*6});
   later(t,()=>{f.h=hz(e,x,y,4,w,w+.35,D*1.6,{kind:'nuke'});rf.h=hz(e,x,y,3.4,w+.4,w+7.4,D*.12,{kind:'radiation'});});
   const rf=push({k:'rad',x,y,t0:t+w+.3,life:7,R:3.4,pal:P.rad,seed:rnd()*6});zone(null,x,y,3.4,t+w+.3,7,D,'rad');},
 /* R1468 새 재해 — 그림은 R106 칠한 조각 합성(임시), 정식 프레임 시트는 Dots SW-R1468 요청 */
 quake(e,t,D){const dx=TGT.x-e.x,dy=TGT.y-e.y,a0=Math.atan2(dy,dx);for(let l=0;l<5;l++){const a=a0+(l-2)*.42,ux=Math.cos(a),uy=Math.sin(a);
   for(let i=0;i<7;i++){const s=1+i,x=e.x+ux*s,y=e.y+uy*s,d=t+i*.14+Math.abs(l-2)*.08;try{if(typeof blocked==='function'&&blocked(x,y,.3,room))break;}catch(_){}
    const f=push({k:'fissure',x,y,ang:a,t0:d,warn:.5,R:.75,pal:P.ember,seed:rnd()*6});later(d,()=>{f.h=hz(e,x,y,.75,.5,.85,D*.42,{kind:'quake'});});}}},
 storm(e,t,D){const cx=TGT.x,cy=TGT.y;push({k:'stormcloud',x:cx,y:cy,t0:t,life:4.6,R:4.4,pal:P.bruise});
   for(let i=0;i<13;i++){const p=i===0?{x:cx,y:cy}:i<4?near(cx,cy,2):{x:cx+Math.cos(i*2.4)*(3.6+rnd()*.9),y:cy+Math.sin(i*2.4)*(3.6+rnd()*.9)},d=t+.3+i*.24;const f=push({k:'bolt',x:p.x,y:p.y,t0:d,warn:.7,R:.75,pal:P.bruise,seed:rnd()*6});later(d,()=>{f.h=hz(e,p.x,p.y,.75,.7,.95,D*.38,{kind:'storm'});});}},
 bloodrain(e,t,D){const x=TGT.x,y=TGT.y;push({k:'bloodcloud',x,y,t0:t,life:5.6,R:4.2,pal:P.blood,seed:rnd()*6});zone(null,x,y,4.2,t+.8,4.6,D,'bleed');
   for(let i=0;i<18;i++){const p=near(x,y,4.2),d=t+.4+i*.25;const f=push({k:'drop',x:p.x,y:p.y,t0:d,warn:.55,R:.55,pal:P.blood,seed:rnd()*6});later(d,()=>{f.h=hz(e,p.x,p.y,.55,.55,.8,D*.22,{kind:'bloodrain'});});}},
 eclipse(e,t,D){const x=TGT.x,y=TGT.y,w=2.6;const f=push({k:'eclipse',x,y,t0:t,warn:w,R:3,pal:P.bruise,seed:rnd()*6});later(t,()=>{f.h=hz(e,x,y,3,w,w+.4,D*1.1,{kind:'eclipse'});});},
 rockfall(e,t,D){for(let i=0;i<11;i++){const p=i===0?{x:TGT.x,y:TGT.y}:i<4?near(TGT.x,TGT.y,1.8):{x:TGT.x+Math.cos(i*2.1)*(2.6+rnd()*1.2),y:TGT.y+Math.sin(i*2.1)*(2.6+rnd()*1.2)},d=t+i*.2;const f=push({k:'boulder',x:p.x,y:p.y,t0:d,warn:.9,R:.9,pal:P.ashL,seed:rnd()*6});
   later(d,()=>{f.h=hz(e,p.x,p.y,.9,.9,1.2,D*.5,{kind:'rockfall'});});push({k:'rubble',x:p.x,y:p.y,t0:d+.9,life:2.4,R:.9,pal:P.ash,seed:rnd()*6});}},
 /* ---- R1476 테마 재해(병동·정신·시간·기계·저주) — 그림은 R106 칠한 조각 합성(임시), 정식 프레임 시트는 Dots SW-R1476 요청 ---- */
 filth(e,t,D){for(let i=0;i<5;i++){const p=i===0?{x:TGT.x,y:TGT.y}:near(TGT.x,TGT.y,3),d=t+i*.34,w=.9;
   const f=push({k:'geyser',x:p.x,y:p.y,t0:d,warn:w,life:w+5.2,R:.95,pal:P.muck,seed:rnd()*6});
   later(d,()=>{f.h=hzA(e,p.x,p.y,.95,w,w+.35,D*.4,'filth','filth',D);});zone(null,p.x,p.y,1.2,d+w,5,D,'filth');}},
 plague(e,t,D){const x0=TGT.x,y0=TGT.y,dx=x0-e.x,dy=y0-e.y,L=Math.hypot(dx,dy)||1,sx=-dy/L,sy=dx/L;/* 보스→영웅 방향의 옆(좌우)으로 번진다 */
   const cell=(x,y,d,w,R,dm,fx0,fy0,gen)=>{const f=push({k:'pustule',x,y,fx0,fy0,gen,t0:d,warn:w,life:w+4,R,pal:P.pus,seed:rnd()*6});later(d,()=>{f.h=hzA(e,x,y,R,w,w+.35,D*dm,'plague','plague',D);});zone(null,x,y,R+.1,d+w,3.8,D,'plague');};
   cell(x0,y0,t,.9,.85,.3,null,null,0);
   for(const s of[-1,1]){let lx=x0,ly=y0;for(let g=1;g<=4;g++){const nx=x0+sx*s*g*1.3,ny=y0+sy*s*g*1.3;if(!free(nx,ny))break;cell(nx,ny,t+.25+g*.62,.6,.8,.26,lx,ly,g);lx=nx;ly=ny;}}},
 confuse(e,t,D){const ps=[{x:TGT.x,y:TGT.y}];for(let i=1;i<5;i++){let p=null;for(let k=0;k<12;k++){const c=near(TGT.x,TGT.y,3.2);if(ps.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>=2.45)){p=c;break;}}if(p)ps.push(p);}/* R1476d: 소용돌이끼리 2.45칸 넘게 띄운다(그림이 겹쳐 한 덩이로 보이지 않게) */
  for(let i=0;i<ps.length;i++){const p=ps[i],d=t+i*.3,w=1;
   const f=push({k:'vertigo',x:p.x,y:p.y,t0:d,warn:w,R:1.05,dir:i%2?1:-1,pal:P.daze,seed:rnd()*6});later(d,()=>{f.h=hzA(e,p.x,p.y,1.05,w,w+.35,D*.26,'confuse','confuse',D);});}},
 mirage(e,t,D){const cx=TGT.x,cy=TGT.y,n=9,ps=[];/* 아홉 눈 가운데 셋만 진짜(첫째는 늘 영웅 자리). R1476d: 설 수 있는 자리를 먼저 정한 뒤 진짜를 고른다 — 벽에 막혀 진짜가 줄지 않게 */
   for(let i=0;i<n;i++){const a=i*TAU/(n-1)+.4,r=1.7+rnd()*1.5,p=i===0?{x:cx,y:cy}:{x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r};if(i&&!free(p.x,p.y))continue;ps.push(p);}
   const rest=ps.slice(1).map((_,j)=>j+1);for(let j=rest.length-1;j>0;j--){const m=Math.floor(rnd()*(j+1));[rest[j],rest[m]]=[rest[m],rest[j]];}const real=new Set([0,...rest.slice(0,2)]);
   for(let i=0;i<ps.length;i++){const p=ps[i],w=1.15,fake=!real.has(i);
    const f=push({k:'phantom',x:p.x,y:p.y,t0:t,warn:w,R:.9,fake,pal:P.daze,seed:rnd()*6});if(!fake)later(t,()=>{f.h=hzA(e,p.x,p.y,.9,w,w+.35,D*.45,'mirage','mirage',D);});}},
 dread(e,t,D){const tg=TGT,beats=[0,.95,1.8,2.55,3.2];/* 심장 박동이 점점 빨라진다 — 박동마다 그때 영웅이 선 자리, 마지막은 크게 */
   for(let i=0;i<5;i++){const big=i===4,w=big?.75:.6,R=big?1.9:1.3;later(t+beats[i],()=>{if(!(tg&&tg.hp>0))return;const x=tg.x,y=tg.y,f=push({k:'pulse',x,y,t0:T(),warn:w,R,big,pal:P.blood,seed:rnd()*6});f.h=hzA(e,x,y,R,w,w+.3,D*(big?.5:.24),'dread','dread',D);});}},
 timeslip(e,t,D){const tg=TGT,x=tg.x,y=tg.y;push({k:'stasis',x,y,t0:t,warn:.6,life:4.4,R:2.3,pal:P.brass,seed:rnd()*6});zone(null,x,y,2.3,t+.6,3.8,D,'slip');
   /* 잔상: 조금 전에 서 있던 자리가 차례로 터진다 — 정체장에 붙들려 느려지면 따라잡힌다 */
   for(let i=0;i<6;i++){const w=1.05;later(t+.5+i*.42,()=>{if(!(tg&&tg.hp>0))return;const ex=tg.x,ey=tg.y,f=push({k:'echo',x:ex,y:ey,t0:T(),warn:w,R:.8,pal:P.brass,seed:rnd()*6});f.h=hzA(e,ex,ey,.8,w,w+.3,D*.3,'timeslip','slip',D);});}},
 overload(e,t,D){const tg=TGT,cx=tg.x,cy=tg.y,dx=cx-e.x,dy=cy-e.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,vx=-uy,vy=ux;
   /* 격자: 먼저 세 줄(보스→영웅 방향과 나란히), 1.25초 뒤 가로지르는 세 줄. 줄과 줄 사이(1칸 폭)가 안전 */
   const line=(ox,oy,ax,ay,d)=>{const pts=[],hs=[];for(let i=-3;i<=3;i++){const x=ox+ax*i*1.1,y=oy+ay*i*1.1;if(free(x,y))pts.push({x,y});}if(pts.length<2)return;push({k:'arcline',x:ox,y:oy,pts,hs,t0:d,warn:.95,R:.6,pal:P.volt,seed:rnd()*6});
    later(d,()=>{for(const p of pts){const h=hzA(e,p.x,p.y,.6,.95,1.25,D*.34,'overload','jolt',D);if(h)hs.push(h);}});};
   for(const o of[-2.2,0,2.2])line(cx+vx*o,cy+vy*o,ux,uy,t);for(const o of[-2.2,0,2.2])line(cx+ux*o,cy+uy*o,vx,vy,t+1.25);},
 brand(e,t,D){const tg=TGT,trk=1.9,w=.8;/* 낙인이 1.9초 동안 영웅을 뒤쫓다가 굳고, 굳은 자리에서 네 갈래 사슬 낙인이 이어진다 */
   const one=d=>later(d,()=>{if(!(tg&&tg.hp>0))return;const t1=T(),f=push({k:'brand',x:tg.x,y:tg.y,tg,t0:t1,lock:t1+trk,warn:trk+w,life:trk+w+1.9,R:1.3,pal:P.blood,seed:rnd()*6});
    later(t1+trk,()=>{if(!fx.includes(f))return;const x=f.x,y=f.y,t2=T();f.tg=null;f.lock=Math.min(f.lock,t2);f.h=hzA(e,x,y,1.3,w,w+.35,D*.6,'brand','hex',D);const a0=rnd()*TAU;
     for(let i=0;i<4;i++){const a=a0+i*TAU/4,bx=x+Math.cos(a)*1.9,by=y+Math.sin(a)*1.9;if(!free(bx,by))continue;const dl=w+i*.15,g=push({k:'brandlet',x:bx,y:by,fx0:x,fy0:y,t0:t2+dl,warn:.75,R:.75,pal:P.blood,seed:rnd()*6});/* R1476g: 사슬 낙인은 0.15초씩 차례로 */later(t2+dl,()=>{g.h=hzA(e,bx,by,.75,.75,1.05,D*.3,'brand','hex',D);});}});});
   one(t);one(t+1.7);},
};
const queue=[];function later(at,fn){queue.push({at,fn,src:CUR});}
/* R1468: 짝 재해 — 보스별 표가 먼저, 없으면 자기 종류의 짝 */
function secondOf(e){try{const l=window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.disasterKinds?.(e);if(Array.isArray(l)&&GO[l[1]]&&l[1]!==kindOf(e))return l[1];}catch(_){}return SECOND[kindOf(e)]||null;}
/* R1476b: 화산 폭발이 자기 재해인 보스(불 계열)는 짝이 둘 — 유성우(예전 화산)와 지진 균열을 번갈아. 보스별 표(R1465)가 짝을 따로 정했으면 그것만 */
const SECOND_ALT={volcano:'meteor'};
function secAt(e,i){const k=kindOf(e),s2=secondOf(e),alt=SECOND_ALT[k];if(alt&&GO[alt]&&s2===SECOND[k]&&i%2===0)return alt;return s2&&GO[s2]?s2:null;}
function pick(e){const k=kindOf(e);if(!surge)return k;const n=e.r1468N=(e.r1468N||0)+1;const th=themedOf(e);
 if(!th.length){const sec=n%2===0?secAt(e,n/2-1):null;return sec||k;}/* 테마 없는 보스: 예전 그대로 자기↔짝(화산 폭발 보스는 자기 → 유성우 → 자기 → 지진 균열) */
 if(n%2===0)return th[(n/2-1+hashOf(e))%th.length];/* R1476 테마 있는 보스: 자기 → 테마 → 짝 → 다음 테마 → 자기 … (같은 재해 연달아 없음) */
 if((n-1)/2%2===1){const sec=secAt(e,(n-3)/4);if(sec)return sec;}return k;}
const LONG={volcano:6.4,nuke:5.5,eclipse:4.6,storm:4.6,bloodrain:5,quake:3.4,rockfall:3.6,filth:6,plague:5.5,confuse:3.6,mirage:3.4,dread:4.6,timeslip:4.4,overload:3.6,brand:5};
/* R3290: 소리가 없던 재해에 소리(시전자가 쓰러지면 대기줄과 함께 취소). R4133: 나머지 16종과 첫 한 방의 예고음 */
function voice(k,t){for(const [d,s] of [...window.__STORYWORLD_SFX_R3290__?.cues?.(k)||[],...window.__STORYWORLD_SFX_R3295__?.cues?.(k)||[],...window.__STORYWORLD_DISASTER_SOUND_R4133__?.cues?.(k,CUR?.e,t-T())||[]])later(t+d,()=>{if(typeof sound==='function')Promise.resolve(sound(s)).catch(()=>{});});}
function cast(e,force){const k=force&&GO[force]?force:pick(e),t=T(),D=dmgBase(e);stats.casts++;stats.byKind[k]=(stats.byKind[k]||0)+1;prep(k);
 CUR={e,room};TGT=aimFor(e);try{push({k:'sigil',e,t0:t,life:SIGIL+.35,kind:k,sc:isBoss(e)?1.3:1});
 try{GO[k](e,t+SIGIL,D);voice(k,t+SIGIL);}catch(err){fail(err);}
 /* R1468 광폭: 체력 절반 아래 본보스는 1.8초 뒤 두 번째 파도(피해 절반) */
 if(surge&&isBoss(e)&&Number(e.maxHp)>0&&e.hp/e.maxHp<.5){stats.surges=(stats.surges||0)+1;later(t+SIGIL+1.8,()=>{if(!(e.hp>0))return;const was=TGT;TGT=aimFor(e);try{GO[k](e,T(),D*.5);voice(k,T());}catch(err){fail(err);}finally{TGT=was;}});}}finally{CUR=null;}
 if(surge){omen(e,k,t,t+SIGIL+(LONG[k]||3)+(isBoss(e)&&e.hp/e.maxHp<.5?1.8:0));banner(k,e);}
 try{if(typeof toast==='function'&&(stats.byKind[k]<=2))toast(label(k)+' — '+(e.name||'보스'),2.2);}catch(_){}}
/* ---- R1468 압도 연출: 하늘 어둠(가장자리 ≤0.35, 일식 0.42, 가운데=영웅 자리는 가장자리의 1/4), 화면 흔들림(움직임 줄이기면 없음), 큰 재해 글자 ---- */
const omens=[];let dimEl=null,banEl=null,banUntil=0;
const reduceMotion=()=>{try{return!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;}catch(_){return false;}};
function bump(v){if(!surge||reduceMotion())return;try{if(typeof shake==='number')shake=Math.max(shake,v);stats.bumps=(stats.bumps||0)+1;}catch(_){}}
function omen(e,k,t0,t1){omens.push({e,k,t0,t1,peak:k==='eclipse'?.42:.3});if(omens.length>6)omens.shift();}
function omenNow(){const t=T();let edge=0;for(let i=omens.length-1;i>=0;i--){const o=omens[i];if(t>o.t1+.8||o.e&&!(o.e.hp>0)&&t>o.t0+.3){omens.splice(i,1);continue;}if(t<o.t0)continue;const r=Math.max(0,Math.min(1,(t-o.t0)/.6,(o.t1+.8-t)/.8));edge=Math.max(edge,o.peak*r);}return{edge:+edge.toFixed(3),center:+(edge*.25).toFixed(3)};}
const SKY={bloodrain:[70,6,12],eclipse:[6,4,14],storm:[18,14,30],volcano:[52,14,4],meteor:[40,10,6],nuke:[40,10,6],filth:[26,22,8],plague:[10,24,18],confuse:[22,12,30],mirage:[26,14,28],dread:[50,6,10],timeslip:[20,18,12],overload:[8,14,24],brand:[36,6,10]};
function skyBg(k){const c=(SKY[k]||[14,4,8]).join(','),s=a=>'rgba('+c+','+a+')';return'linear-gradient(180deg, '+s(1)+' 0%, '+s(.55)+' 30%, '+s(0)+' 62%), radial-gradient(ellipse at 50% 55%, '+s(.25)+' 0%, '+s(.25)+' 22%, '+s(1)+' 100%)';}
let skyKind=null;
function layer(){try{if(typeof document==='undefined'||!document?.createElement)return null;const host=document.getElementById?.('stage')||document.body;if(!host)return null;
 if(!dimEl){dimEl=document.createElement('div');dimEl.className='r1468-sky';Object.assign(dimEl.style,{position:'absolute',left:'0',top:'0',right:'0',bottom:'0',pointerEvents:'none',zIndex:'4',opacity:'0',transition:'none',
  background:skyBg(null)});host.appendChild(dimEl);}
 if(!banEl){banEl=document.createElement('div');banEl.className='r1468-banner';banEl.id='r1468Banner';Object.assign(banEl.style,{position:'absolute',left:'0',right:'0',top:'16%',textAlign:'center',pointerEvents:'none',zIndex:'6',opacity:'0',
  font:'700 34px "Nanum Myeongjo","Noto Serif KR",serif',letterSpacing:'.32em',color:'rgb(214,198,172)',textShadow:'0 0 18px rgba(209,40,53,.85), 0 2px 0 rgba(11,13,14,.9)'});host.appendChild(banEl);}
 return host;}catch(err){fail(err);return null;}}
function banner(k,e){if(!layer()||!banEl)return;if(dimEl&&skyKind!==k){skyKind=k;dimEl.style.background=skyBg(k);}banEl.textContent=label(k);banEl.style.opacity='1';banUntil=T()+1.8;stats.banners=(stats.banners||0)+1;}
function paintOmen(){const o=omenNow();if(dimEl)dimEl.style.opacity=String(o.edge);if(banEl&&banEl.style.opacity!=='0'){const left=banUntil-T();banEl.style.opacity=left<=0?'0':String(+Math.min(1,left/.5).toFixed(3));}return o;}
const stale=src=>!!src&&(src.room!==room||!(src.e&&src.e.hp>0));
function purge(all){const t=T();if(all){queue.length=0;fx.length=0;zones.length=0;omens.length=0;try{paintOmen();}catch(_){}disarm();return;}
 for(let i=queue.length-1;i>=0;i--)if(stale(queue[i].src)){queue.splice(i,1);stats.cancelled=(stats.cancelled||0)+1;}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(f.src&&f.src.room!==room||stale(f.src)&&(f.launch??f.t0)>t)fx.splice(i,1);}
 for(let i=zones.length-1;i>=0;i--){const z=zones[i];if(z.src&&z.src.room!==room||stale(z.src)&&z.start>t){zones.splice(i,1);try{if(z.h&&typeof hazards!=='undefined'){const k=hazards.indexOf(z.h);if(k>=0)hazards.splice(k,1);}}catch(_){}}}}
/* 협동: 호스트가 쓰러져도 살아 있는 동료가 있으면 계속 돈다(R62 는 살아남은 동료로 세계를 진행 — Codex 리뷰) */
function live(){return typeof started!=='undefined'&&started&&typeof player==='object'&&player&&heroes().some(a=>a&&a.hp>0)&&typeof room==='object'&&room&&Array.isArray(room.enemies);}
const guardWas=new WeakMap();
function tickAll(dt){try{paintOmen();}catch(err){fail(err);}try{pumpBake(T());}catch(err){fail(err);}if(!live()){for(const a of heroes())statusOf.delete(a);return;}const t=T();purge(false);
 /* 엔진 effects 개수 제한으로 그리기 표지(SENT)가 밀려나도, 재해 그림이 남아 있으면 매 틱 다시 건다 — Codex 리뷰 */if(fx.length||stLeft())arm();
 /* 공명방어가 새로 켜진 영웅마다 재해 상태이상 정화(협동 원격 영웅은 R62 가 붙잡아 둔 guardStart 를 직접 불러 감싸기를 지나치므로 상태 변화로 본다 — Codex 리뷰) */try{const pr=window.__STORYWORLD_COMBAT_R137__?.prefs?.();if(!pr||pr.guardCleanse!==false)for(const a of heroes()){const g=!!a.guard;if(g&&!guardWas.get(a))clearStatus(a);guardWas.set(a,g);}}catch(err){fail(err);}
 if(guest()){for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(t>(f.launch??f.t0)+(f.life??((f.warn||0)+1.2))+.2)fx.splice(i,1);}if(!fx.length&&!stLeft())disarm();return;}/* 손님: 시전·판정 없음 */
 tickStatus();
 try{tickTheme(dt);}catch(err){fail(err);}/* R1476 */
 for(let i=queue.length-1;i>=0;i--)if(t>=queue[i].at){const q=queue.splice(i,1)[0];/* 대기 콜백이 만드는 그림(예고 표식 등)도 시전자 출처를 물려받아 사몽 감속을 같이 받게(Codex 리뷰) */const was=CUR;CUR=q.src||null;try{q.fn();}catch(err){fail(err);}finally{CUR=was;}}
 if(on)for(const e of room.enemies){if(!major(e)||!(e.hp>0)||e.r251Circle||e.spawnState&&e.spawnState!=='active')continue;if(window.__STORYWORLD_BOSS_IDENTITY_R1346__?.allow?.('disaster',e)===false)continue;/* R1346: 고유 스킬 있는 본보스는 공용 재해를 쓰지 않음 */
  const tg=aimFor(e),d=Math.hypot(tg.x-e.x,tg.y-e.y);if(d>12){if(e.r330Next)e.r330Next=Math.max(e.r330Next,t+2);continue;}
  if(!e.r330Next){e.r330Next=t+5+rnd()*2;preload(e);/* R1476d: 첫 재해 5초 전에 그림을 미리 굽는다 */continue;}
  if(t>=e.r330Next&&!(e.attack&&e.attack.committed)){if(window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.commonOk?.('disaster',e,t)===false){e.r330Next=t+3;continue;}/* R1465: 고유 스킬 위주 — 공용 재해는 비율·간격을 채운 뒤에만 */e.r330Next=t+(isBoss(e)?13:18)+rnd()*2;cast(e);try{window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.note?.('common',e,'disaster',t);}catch(_){}}}
 // 회오리: 영웅을 쫓아가며 빨아들인다 / 홍수: 밀어낸다 / 화산: 시전한 보스가 쓰러지면 그 자리에서 식어 가라앉는다
 for(const f of fx){if(f.k==='volcano'&&f.cut==null&&f.src&&!(f.src.e&&f.src.e.hp>0)&&t>=f.t0&&t-f.t0<f.warn+f.act){f.cut=t-f.t0;f.life=Math.min(f.life,f.cut+1.3);}
  /* R2464: 독안개도 시전자가 쓰러지면 .8초 안에 걷힌다(처치 장면을 덮지 않게). 판정도 함께 끝난다 */if(f.k==='fog'&&f.cut==null&&f.src&&!(f.src.e&&f.src.e.hp>0)){f.cut=t-f.t0;f.life=Math.min(f.life,f.cut+.8);if(f.h)f.h.life=Math.min(f.h.life,f.h.age||0);for(const z of zones)if(z.f===f)z.end=Math.min(z.end,t);}
  if(f.k==='tornado'&&t>=f.t0&&t-f.t0<f.life){const e=f.owner,tg=aimFor(f),dx=tg.x-f.x,dy=tg.y-f.y,L=Math.hypot(dx,dy)||1,sp=1.9*dt;
   let nx=f.x+dx/L*Math.min(sp,L),ny=f.y+dy/L*Math.min(sp,L);try{if(typeof blocked==='function'&&blocked(nx,ny,.3,room)){nx=f.x;ny=f.y;}}catch(_){}f.x=nx;f.y=ny;if(f.h){f.h.x=nx;f.h.y=ny;/* R62 협동 판정이 캐시한 발자국(footprint154)도 새 자리로 — Codex 리뷰 */delete f.h.footprint154;}
   if(typeof moveActor==='function')for(const a of heroes()){if(!(a&&a.hp>0)||a.invincible>0)continue;const ax=a.x-f.x,ay=a.y-f.y,la=Math.hypot(ax,ay);if(la<2.4&&la>.25)try{moveActor(a,-ax/la*dt*1.1,-ay/la*dt*1.1);}catch(_){}}}}
 if(typeof hazards!=='undefined'&&Array.isArray(hazards)&&typeof moveActor==='function')for(const h of hazards){if(!(h.r330&&h.push&&h.age>=h.warning&&h.age<h.life))continue;for(const a of heroes())if(a&&a.hp>0&&Math.hypot(a.x-h.x,a.y-h.y)<h.radius&&!(a.invincible>0))try{moveActor(a,h.push.x*dt*2.2,h.push.y*dt*2.2);}catch(_){}}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i],end=(f.launch??f.t0)+(f.life??((f.warn||0)+1.2));if(t>end+.2||f.k==='sigil'&&!(f.e.hp>0))fx.splice(i,1);}
 if(!fx.length&&!stLeft())disarm();}
// ---- 그림 ------------------------------------------------------------------------------------------------
function ground(S,pal,q,w,a,ang){if(window.__STORYWORLD_BOSS_IDENTITY_R1346__?.groundSigil?.()===false)return;/* R1346: 바닥 육망성 예고 끔(바닥 예고 금지) */S.draw('rune',P.ink,q.x,q.y,w*2.05,w*2.05,{squash:.5,angle:ang,alpha:.55*a,blend:'source-over'});S.draw('rune',pal,q.x,q.y,w*2,w*2,{squash:.5,angle:ang,alpha:a});}
function px(x,y){const a=project(x,y),b=project(x+1,y),c=project(x,y+1);return Math.max(Math.hypot(b.x-a.x,b.y-a.y),Math.hypot(c.x-a.x,c.y-a.y))*1.25;}/* 바닥 1칸의 화면 길이 */
/* R1468c: Dots 정식 시트(SW-R1468-01~05, 12-11, 24칸 256², 피벗 128,200). 그림이 준비되면 시트 프레임, 아니면 위 임시 합성 */
/* 화산이 빌려 쓰는 quake 시트의 칸별 바위 높이(12칸 = 1) — 불씨·연기·분화구 위치를 그림에 맞춘다 */const VOLH=[0,0,.01,.02,.11,.12,.19,.42,.47,.73,.76,.97,1,.62,.58,.53,.51,.35,.33,.28,.26,.22,0,0];
const SHEETS={quake:{path:'assets/r1468/SW-R1468-01_quake24.webp',n:24},storm:{path:'assets/r1468/SW-R1468-02_storm24.webp',n:24},drop:{path:'assets/r1468/SW-R1468-03_bloodrain24.webp',n:24},
 cloud:{path:'assets/r1468/SW-R1468-03_bloodcloud12.webp',n:12},eclipse:{path:'assets/r1468/SW-R1468-04_eclipse24.webp',n:24},rock:{path:'assets/r1468/SW-R1468-05_rockfall24.webp',n:24}};
const asked=new Map();
function sheetImg(p){try{if(typeof readyImage!=='function')return null;const got=readyImage(p);if(got?.image)return got.image;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}}catch(err){fail(err);}return null;}
function sheet(key,fr,x,y,size,alpha,sizeY){const sh=SHEETS[key],im=sh&&sheetImg(sh.path);if(!im||typeof ctx==='undefined'||!ctx||typeof ctx.drawImage!=='function')return false;const f=Math.max(0,Math.min(sh.n-1,Math.floor(fr)));
 const was=ctx.globalAlpha;ctx.globalAlpha=Math.max(0,Math.min(1,alpha==null?1:alpha));try{{const sy=sizeY||size;ctx.drawImage(im,f*256,0,256,256,x-size/2,y-sy*200/256,size,sy);}}catch(err){fail(err);return false;}finally{ctx.globalAlpha=was;}stats.sheets=(stats.sheets||0)+1;return true;}
/* R4035: 낙석의 바위와 조각은 입체가 맡는다. 참을 돌려주면 돌 그림을 건너뛴다. 씨는 자리에서 뽑아 떨어진 바위와 깨진 조각의 크기가 이어진다 */
const SOLID=()=>{try{const s=window.__STORYWORLD_SOLID_FX_R4035__;return s?.ready()?s:null;}catch(_){return null;}},stoneSeed=f=>Math.abs(f.x*7.31+f.y*3.17)%6;
const hasSheet=k=>!!(SHEETS[k]&&sheetImg(SHEETS[k].path)&&typeof ctx!=='undefined'&&ctx&&typeof ctx.drawImage==='function');
/* ---- R1476c·d: 게임에 이미 있는 '칠한' 시트(R108 EDEN·R1300 모래 기둥)를 재해 색으로 물들여 쓴다(임시 — Dots SW-R1476 시트가 오면 교체).
   반 해상도로 한 번만 굽고(틱마다 조금씩, 재해 문양이 뜨는 1초 동안 미리), 굽기 전이거나 그림이 없으면 R106 조각 합성으로 그린다. ctx.filter 안 씀(Three 기록기 규칙).
   R1476d(12-11 독립 심사 반영): 색을 호러 팔레트의 어둡고 탁한 쪽으로 낮추고(선혈 적색은 터지는 순간에만), 번개·갈라진 용암 땅·불덩이 시트를 더 쓴다 ---- */
const PAINT={gush:{path:'assets/r1300/sand-geyser.webp',n:12,cols:6,cw:192,ch:384,px:96,py:372,lum:96},
 swirl:{path:'assets/r108/eden/smoke.webp',n:15,cols:4,cw:256,ch:256,px:128,py:228},cloud:{path:'assets/r108/eden/poison.webp',n:16,cols:4,cw:256,ch:256,px:128,py:128},
 nova:{path:'assets/r108/eden/nova.webp',n:16,cols:4,cw:256,ch:256,px:128,py:130},hit:{path:'assets/r108/eden/hit.webp',n:15,cols:4,cw:256,ch:256,px:128,py:128},
 dome:{path:'assets/r108/eden/dome.webp',n:16,cols:4,cw:256,ch:256,px:128,py:205},zap:{path:'assets/r108/eden/lightning.webp',n:16,cols:4,cw:256,ch:256,px:128,py:224},
 rift:{path:'assets/r108/eden/earth.webp',n:16,cols:4,cw:256,ch:256,px:128,py:142,lum:215,ab:1.35},blast:{path:'assets/r108/eden/fire.webp',n:16,cols:4,cw:256,ch:256,px:128,py:128,lum:215,ab:1.35}};
/* 색 사다리(어두운 곳 → 밝은 곳, 고른 간격). top = 칸의 위쪽으로 갈수록 섞는 둘째 사다리(오물 기둥 꼭대기의 부패 황록), hot = 붉은기가 센 화소에만 쓰는 둘째 사다리(용암) */
const TONE={sludge:{st:[[10,8,5],[38,30,20],[82,64,45],[112,92,56]],top:[[14,16,6],[50,54,26],[96,100,44],[128,132,64]]},
 stench:[[18,22,12],[46,54,30],[80,92,62],[110,124,98]],pus:[[18,12,22],[56,42,64],[84,64,94],[129,144,131]],
 daze:[[14,8,20],[32,18,44],[52,30,70],[72,44,94],[92,60,118]],clotred:[[30,6,10],[64,14,22],[100,27,37],[168,32,44],[209,40,53]],
 brassy:[[14,12,20],[34,28,44],[52,40,58],[46,78,74],[86,139,132]],arcred:[[36,8,14],[100,27,37],[160,30,44],[209,40,53],[209,40,53],[214,58,60],[232,217,207]],
 magma:{st:[[9,8,8],[30,16,16],[56,36,34],[92,74,70]],hot:[[48,10,14],[110,30,24],[190,60,30],[232,110,40],[250,170,80]]}};
const BK=.5,baked=new Map(),bakeQ=[];let bakeSweep=0;
const lutOf=st=>{const n=st.length-1,L=new Uint8ClampedArray(768);for(let i=0;i<256;i++){const x=Math.min(n-1e-6,i/255*n),j=Math.floor(x),k=x-j,a=st[j],b=st[j+1];for(let c=0;c<3;c++)L[i*3+c]=a[c]+(b[c]-a[c])*k;}return L;};
function blank(w,hh){if(typeof document==='undefined'||typeof document.createElement!=='function')return null;const cv=document.createElement('canvas');if(!cv||typeof cv.getContext!=='function')return null;cv.width=w;cv.height=hh;const g=cv.getContext('2d',{willReadFrequently:true});return g&&typeof g.getImageData==='function'?{cv,g}:null;}
function bakeOne(key,tone){const sh=PAINT[key],tn=TONE[tone];if(!sh||!tn)return null;const src=sheetImg(sh.path);if(!src)return undefined;/* 그림이 아직 안 옴 — 다음 틱에 다시 */
 try{const w=Math.max(1,Math.round((src.naturalWidth||src.width)*BK)),hh=Math.max(1,Math.round((src.naturalHeight||src.height)*BK)),B=blank(w,hh);if(!B)return null;const{cv,g}=B;
  g.drawImage(src,0,0,w,hh);const id=g.getImageData(0,0,w,hh),d=id.data,L=sh.lum||0,st=tn.st||tn,L1=lutOf(st),L2=tn.top?lutOf(tn.top):tn.hot?lutOf(tn.hot):null,chS=Math.max(1,sh.ch*BK),ab=sh.ab||(L?1:1.3);
  for(let i=0;i<d.length;i+=4){const a=d[i+3];if(!a)continue;/* 모래 기둥·용암 그림은 밝기로, 나머지 EDEN(밝기가 알파에 든 그림)은 알파로 색을 고른다 */const r=d[i],gg=d[i+1],b=d[i+2],j=Math.floor(Math.min(255,L?(r*.3+gg*.59+b*.11)/L*255:a))*3;let c0=L1[j],c1=L1[j+1],c2=L1[j+2];
   if(L2){const m=tn.top?Math.max(0,Math.min(1,(.5-(Math.floor(i/4/w)%chS)/chS)/.3)):Math.max(0,Math.min(1,((r-b)/Math.max(r,gg,b,1)-.45)/.35));if(m>0){c0+=(L2[j]-c0)*m;c1+=(L2[j+1]-c1)*m;c2+=(L2[j+2]-c2)*m;}}
   /* R1476h: 칸 가장자리 6화소를 부드럽게 지운다 — 칸 밖까지 번진 그림이 칼같이 잘려 네모 상자·격자 무늬로 보였다(4차 심사, 전염병 구름) */const px0=(i>>2)%w,py0=Math.floor((i>>2)/w),cwS=Math.max(1,sh.cw*BK),ex=Math.min(px0%cwS,cwS-1-px0%cwS),ey=Math.min(py0%chS,chS-1-py0%chS),fe=key==='gush'?1:Math.min(1,Math.min(ex,ey)/6);/* 모래 기둥은 칸 바닥까지 닿아야 하므로 제외 */
   d[i]=c0;d[i+1]=c1;d[i+2]=c2;d[i+3]=Math.min(255,a*ab)*fe;}
  g.putImageData(id,0,0);cv.__storyworldStaticSource={path:'r1476:hazard:'+tone+':'+sh.path,round:'R1476'};cv.r1476={key,tone,k:BK,lum:L,stops:st,top:tn.top||null,hot:tn.hot||null,ab};stats.baked=(stats.baked||0)+1;return cv;}catch(err){fail(err);return null;}}
/* R1476d: R106 조각(회색 밝기 그림)을 '흰 끝 없이' 물들인다 — R106 의 색 사다리는 가장 밝은 곳을 늘 흰색으로 만들어, 핏빛이어야 할 문양·균열·번개가 창백하게 보였다(12-11 독립 심사).
   같은 사다리에서 맨 끝만 팔레트 색(c, 없으면 b)으로 바꾼 판을 직접 굽는다. 준비 전·실패 시에는 R106 그림 그대로(tDraw 의 물러남) */
function tintLut(F){const a=F.a,b=F.b,c=F.c||F.b,st=[[0,a.map(v=>v*.1)],[.3,a.map(v=>v*.5)],[.55,a],[.76,a.map((v,i)=>v+(b[i]-v)*.6)],[.9,b],[1,c]],L=new Uint8ClampedArray(768);
 for(let i=0;i<256;i++){const l=i/255;let j=1;while(j<5&&l>st[j][0])j++;const p=st[j-1],q=st[j],k=Math.max(0,Math.min(1,(l-p[0])/(q[0]-p[0])));for(let n=0;n<3;n++)L[i*3+n]=p[1][n]+(q[1][n]-p[1][n])*k;}return L;}
function bakeTint(name,pn){const S0=SPR(),m=S0&&S0.meta&&S0.meta[name],F=P[pn];if(!m||!F)return null;const src=sheetImg((S0.base||'assets/r106/fx/')+name+'.webp');if(!src)return undefined;
 try{const W0=src.naturalWidth||src.width,H0=src.naturalHeight||src.height;if(!(W0>0&&H0>0))return null;const k=W0*H0>70000?.5:1,w=Math.max(1,Math.round(W0*k)),hh=Math.max(1,Math.round(H0*k)),B=blank(w,hh);if(!B)return null;const{cv,g}=B;
  g.drawImage(src,0,0,w,hh);const id=g.getImageData(0,0,w,hh),d=id.data,L=tintLut(F);for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const j=d[i]*3;d[i]=L[j];d[i+1]=L[j+1];d[i+2]=L[j+2];}
  g.putImageData(id,0,0);cv.__storyworldStaticSource={path:'r1476:hazard:tint:'+pn+':'+name,round:'R1476'};cv.r1476={tint:name,pal:pn,k,a:F.a,b:F.b,c:F.c||F.b};stats.baked=(stats.baked||0)+1;return cv;}catch(err){fail(err);return null;}}
function wantPaint(key,tone){const k=key+'|'+tone;if(!baked.has(k)&&!bakeQ.includes(k))bakeQ.push(k);}
function wantTint(name,pn){const k='~'+name+'|'+pn;if(!baked.has(k)&&!bakeQ.includes(k))bakeQ.push(k);}
/* 틱마다: 큰 판은 한 장, 작은 조각은 몇 장(합쳐서 화소 12만 개까지) */
function pumpBake(t){if(bakeQ.length){let n=Math.min(bakeQ.length,4),sum=0;while(n-->0&&sum<120000){const k=bakeQ.shift(),i=k.indexOf('|'),r=k[0]==='~'?bakeTint(k.slice(1,i),k.slice(i+1)):bakeOne(k.slice(0,i),k.slice(i+1));if(r===undefined)bakeQ.push(k);else{baked.set(k,r);if(r){r.r1476.used=t;sum+=r.width*r.height;}}}return;}
 /* 한동안 안 쓴 구운 그림은 놓아 준다(다시 쓰면 다시 굽는다) */if(t<bakeSweep||t-bakeSweep>12){bakeSweep=t;for(const[k,cv]of baked)if(cv&&!fx.length&&(t<(cv.r1476.used||0)||t-(cv.r1476.used||0)>45))baked.delete(k);}}
function canPaint(key,tone){const cv=baked.get(key+'|'+tone);if(cv===undefined)wantPaint(key,tone);return !!cv&&typeof ctx!=='undefined'&&!!ctx&&typeof ctx.drawImage==='function';}
/* 칠한 시트 한 칸을 (x,y)=피벗 자리에 w×hh 로 그린다. o: alpha·blend·angle(피벗을 축으로 돌림)·px·py(피벗 바꿈) */
function paint(key,tone,fr,x,y,w,hh,o){const sh=PAINT[key],cv=baked.get(key+'|'+tone);if(!cv||!sh)return false;let a=Math.max(0,Math.min(1,o&&o.alpha!=null?o.alpha:1));if(!(a>.004)||!(w>.5&&hh>.5))return true;
 const f=Math.max(0,Math.min(sh.n-1,Math.floor(fr))),s=cv.r1476.k,pvx=o&&o.px!=null?o.px:sh.px,pvy=o&&o.py!=null?o.py:sh.py,ang=o&&o.angle||0;if(VB){const e2=ang?Math.max(w,hh):0;a*=veilBox(ang?x:x-w*pvx/sh.cw+w/2,ang?y:y-hh*pvy/sh.ch+hh/2,e2||w,e2||hh);}cv.r1476.used=T();
 ctx.save();try{ctx.globalAlpha*=a;/* R1476e: 칠한 시트는 늘 덮어 칠한다(바깥 그리기 층이 빛 더하기로 남아 있으면 회보라 혼란 터짐이 흰빛으로 탔다 — 12-11 재심사) */ctx.globalCompositeOperation=o&&o.blend||'source-over';if(ang){ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(cv,(f%sh.cols)*sh.cw*s,Math.floor(f/sh.cols)*sh.ch*s,sh.cw*s,sh.ch*s,-w*pvx/sh.cw,-hh*pvy/sh.ch,w,hh);}
  else ctx.drawImage(cv,(f%sh.cols)*sh.cw*s,Math.floor(f/sh.cols)*sh.ch*s,sh.cw*s,sh.ch*s,x-w*pvx/sh.cw,y-hh*pvy/sh.ch,w,hh);}catch(err){fail(err);return false;}finally{ctx.restore();}
 stats.paints=(stats.paints||0)+1;return true;}
/* 흰 끝 없이 물들인 조각 한 장을 R106 과 같은 자리·크기·회전으로 그린다(판이 아직 없으면 굽기를 걸고 R106 그림으로) */
function tDraw(S0,name,F,x,y,w,hh,o){if(VB){const m0=S0.meta&&S0.meta[name];if(m0){const vv=veilA(x,y,w,hh,o.pivot||m0[2],o.squash,o.angle);if(vv<1)o={...o,alpha:(o.alpha==null?1:o.alpha)*vv};}}const k=F&&F.n?'~'+name+'|'+F.n:null,cv=k?baked.get(k):null;
 if(!cv||typeof ctx==='undefined'||!ctx||typeof ctx.save!=='function'){if(k&&cv===undefined&&!bakeQ.includes(k))bakeQ.push(k);return S0.draw(name,F,x,y,w,hh,o);}
 const al=o.alpha==null?1:o.alpha;if(!(al>.004)||!(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(w)>=.5&&Math.abs(hh)>=.5))return true;
 const m=S0.meta[name],n=m[3],fr=n>1?((Math.floor(o.frame||0)%n)+n)%n:0,rows=name==='bolt',fw=rows?cv.width:cv.width/n,fh=rows?cv.height/n:cv.height,piv=o.pivot||m[2];cv.r1476.used=T();
 ctx.save();try{ctx.translate(x,y);if(o.squash&&o.squash!==1)ctx.scale(1,o.squash);if(o.angle){if(name==='cross'||name==='runecross'){const c=Math.cos(o.angle);ctx.scale((c<0?-1:1)*Math.max(.18,Math.abs(c)),1);}else ctx.rotate(o.angle);}if(o.flip)ctx.scale(-1,1);
  ctx.globalAlpha*=Math.max(0,Math.min(1,al));ctx.globalCompositeOperation=o.blend||'lighter';ctx.drawImage(cv,rows?0:fr*fw,rows?fr*fh:0,fw,fh,-piv[0]*w,-piv[1]*hh,w,hh);}catch(err){fail(err);}finally{ctx.restore();}
 stats.tints=(stats.tints||0)+1;return true;}
/* 재해가 시작될 때(문양이 뜨는 1초 동안) 그 재해가 쓸 그림을 미리 준비한다: 칠한 시트 굽기 + 조각 물들이기(+ 물러남용 R106 색 조각). 느린 휴대폰에서 첫 장면에 그림이 빠지는 것을 막는다 */
const PREP={filth:[['gush','sludge'],['swirl','stench']],plague:[['cloud','pus']],confuse:[['swirl','daze'],['nova','daze']],mirage:[['hit','clotred']],dread:[['hit','clotred']],
 timeslip:[['dome','brassy']],overload:[['zap','arcred']],brand:[['hit','clotred']],volcano:[['rift','magma'],['blast','magma']],meteor:[['blast','magma'],['rift','magma']]};
const SIGW={blood:['glow','rune'],ink:['rune','glow']};
function prep(k){try{window.__STORYWORLD_DISASTER_ART_R2403__?.warm(k);for(const p of PREP[k]||[])wantPaint(p[0],p[1]);const W=WARM[k],S0=SPR(),tint=!!PREP[k];for(const pn in SIGW)for(const nm of SIGW[pn])wantTint(nm,pn);
  if(W)for(const pn in W)if(P[pn]){if(tint)for(const nm of W[pn])wantTint(nm,pn);if(S0&&typeof S0.warm==='function')S0.warm(P[pn],W[pn]);}stats.preps=(stats.preps||0)+1;}catch(err){fail(err);}}
/* 보스가 재해를 쓸 수 있게 된 순간(첫 재해 5초 전): 첫 재해의 그림을 굽고, 나머지 재해의 시트 파일은 불러만 둔다 */
function preload(e){try{prep(kindOf(e));const ks=[...themedOf(e),secondOf(e),SECOND_ALT[kindOf(e)]];for(const k of ks)for(const p of PREP[k]||[])sheetImg(PAINT[p[0]].path);}catch(err){fail(err);}}
/* 재해별로 실제 쓰는 (색 → 조각 이름) — 점검(r1476)이 빠진 쌍이 없는지 본다 */
const WARM={
 volcano:{ashL:'smoke',blood:'flare glow rune',crust:'crack glow',ember:'flame',ink:'crack glow rune',lava:'crack flame glow orb pillar spark',pool:'smoke',rock:'orb spike',rockd:'orb smoke spike',vein:'orb'},
 tornado:{ash:'smoke',ashL:'pillar ring smoke',blood:'flare glow ring rune spark',ink:'glow rune'},
 blizzard:{ash:'smoke',blood:'flare glow rune',frost:'glow shard smoke spark',ink:'glow rune'},
 poison:{blood:'flare glow rune',ink:'glow rune',mustard:'orb smoke',rad:'glow',rot:'smoke',rotL:'glow smoke'},
 bomb:{ashL:'smoke',blood:'flare glow rune',ember:'flame flare glow spark',ink:'crack glow orb rune'},
 flood:{blood:'flare glow rune',ink:'glow rune',water:'ring',waterL:'glow orb pillar ring smoke'},
 wisp:{blood:'flare glow orb rune',ink:'glow rune',sick:'glow',wisp:'flame'},
 nuke:{ashL:'smoke',blood:'flare glow rune',ember:'glow orb pillar ring smoke',ink:'crack glow orb rune',rad:'glow spark',sick:'ring'},
 quake:{ash:'smoke',ashL:'spark spike',blood:'flare glow rune',ember:'flame flare glow',ink:'crack glow rune'},
 storm:{ash:'smoke',ashL:'line',blood:'flare glow rune',bruise:'bolt glow smoke',ink:'crack glow rune smoke'},
 bloodrain:{blood:'flare glow orb ring rune smoke spark',ink:'glow rune smoke'},
 eclipse:{blood:'flare glow halo ring rune',bruise:'orb',ink:'crack glow orb rune smoke'},
 rockfall:{blood:'flare glow rune',ink:'crack glow rune smoke'},
 meteor:{ash:'smoke',blood:'flare glow rune',ember:'flame glow orb spark',ink:'crack glow rune',rockd:'orb',vein:'orb ring'},
 filth:{blood:'flare glow rune',ink:'glow rune',miasma:'smoke',mire:'crack orb petal smoke',muck:'petal',ooze:'flame orb petal smoke',pit:'pixel',slime:'glow petal smoke'},
 plague:{blood:'flare glow rune',boil:'line orb petal pixel',clot:'crack line orb',ink:'glow rune',pus:'orb petal smoke',vein:'glow orb petal pixel'},
 confuse:{blood:'flare glow rune',dzy:'halo orb',dzyB:'line petal',dzyL:'glow halo orb ring spark',ink:'glow ring rune',pit:'orb'},
 mirage:{blood:'flare glow rune',clot:'line orb pillar',dzy:'orb',dzyL:'spark',gore:'glow orb',ink:'glow ring rune',lid:'line petal smoke',pit:'line orb shard',sclera:'petal',vein:'crack flare glow pillar pixel spark'},
 dread:{blood:'flare glow rune',clot:'crack line orb smoke',heart:'flame orb petal',ink:'glow ring rune',pit:'orb',vein:'crack glow line petal ring'},
 timeslip:{blood:'flare glow rune',brs:'clock halo line pixel',clot:'shard',dzy:'ring shard',ghost:'ring smoke',ink:'glow ring rune',pit:'glow orb',sick:'halo pixel ring',vein:'glow pillar ring'},
 overload:{arc:'bolt flare spark',blood:'flare glow line rune',clot:'bolt',ink:'glow ring rune',pit:'line orb spike',rust:'smoke spike',vein:'glow orb',wire:'line orb'},
 brand:{blood:'flare glow rune',clot:'crack line rune',ink:'glow ring rune',pit:'glow orb',rust:'line',vein:'flame flare glow ring rune spark'}
};
for(const k in WARM)for(const p in WARM[k])WARM[k][p]=WARM[k][p].split(' ');
/* ---- R1476 테마 재해 그림(임시 — Dots SW-R1476 시트가 오면 교체). 예고는 바닥 장판 없이 '작게 피어오르는 것'으로.
   R1476d(12-11 독립 심사 반영): 적 이펙트답게 어둡고 탁하게(호러 팔레트의 흑·암적·회보라·황록·오물 갈색), 선혈 적색은 터지는 순간에만 짧게. 몸통은 덧칠(source-over)로 그려 밝은 바닥에서도 색이 뜨지 않게 하고,
   빛 더하기(lighter)는 짧은 번쩍임에만 쓴다. 칠한 시트가 준비되면 그것으로, 아니면 같은 자리에 R106 조각으로 그린다(판정·시간은 같다) ---- */
let mirSee=false;
/* R1476e(12-11 재심사: '재해가 영웅 몸을 덮는다'): 테마 재해 그림이 내 영웅 몸통 상자를 덮는 만큼 옅게(최대 72%) — R106 의 영웅 가리개와 같은 셈을 테마 재해의 물들인 조각·칠한 시트에도 쓴다. 머리 위 상태 표식·문양에는 쓰지 않는다 */
let VB=null;
function heroBoxV(h){try{const me=localHero();if(!me||me.visible===false||!(me.hp>0))return null;const q=project(me.x,me.y);return {x0:q.x-h*.3,x1:q.x+h*.3,y0:q.y-h*.95,y1:q.y-h*.05,area:h*.6*h*.9};}catch(_){return null;}}
function veilBox(cx,cy,bw,bh){const B=VB;if(!B)return 1;bw=Math.abs(bw);bh=Math.abs(bh);const ix=Math.max(0,Math.min(cx+bw/2,B.x1)-Math.max(cx-bw/2,B.x0)),iy=Math.max(0,Math.min(cy+bh/2,B.y1)-Math.max(cy-bh/2,B.y0)),f=ix*iy/B.area;if(!(f>.04))return 1;stats.veiled=(stats.veiled||0)+1;return 1-Math.min(.82,f*1.3);}
function veilA(x,y,w,hh,piv,sq,ang){sq=sq||1;const aw=Math.abs(w),ah=Math.abs(hh*sq),ext=ang?Math.max(aw,ah):0;return veilBox(x+(ang?0:(.5-piv[0])*w),y+(ang?0:(.5-piv[1])*hh*sq),ext||aw,ext||ah);}
/* 화산 키 배율: 화면 높이에 맞춘다(산과 분수가 화면 위쪽 절반에 들어가게). 카메라가 움직여도 변하지 않는 값만 쓴다 */
function volScale(h){const vh=typeof innerHeight==='number'&&innerHeight>0?innerHeight:720;return Math.max(.62,Math.min(1,(vh*.52-24)/(h*4.6)));}
function seg(S,nm,pal,a,b,th,o){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<1)return;S.draw(nm,pal,nm==='bolt'?a.x:(a.x+b.x)/2,nm==='bolt'?a.y:(a.y+b.y)/2,L,th,{angle:Math.atan2(dy,dx),...o});}
/* 이어진 줄(전선·핏줄·사슬): 'line' 조각은 막대가 폭의 가운데 절반만 차므로 길이의 두 배로 그린다 */
function wire(S,pal,a,b,th,o){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);if(L<1)return;S.draw('line',pal,(a.x+b.x)/2,(a.y+b.y)/2,L*2,th,{angle:Math.atan2(dy,dx),...o});}
const so=(a,o)=>({alpha:a,blend:'source-over',...o});
/* 머리 위에 뜨는 표식이 내려올 수 있는 가장 높은 화면 자리(휴대폰 가로 화면에서는 보스 체력판 아래) */
const TOPY=()=>{const vh=typeof innerHeight==='number'&&innerHeight>0?innerHeight:720;return vh<480?vh*.2:vh*.07;};
const pt=(key,tone,fr,x,y,w,hh,o)=>canPaint(key,tone)&&paint(key,tone,fr,x,y,w,hh,o);
const fadeK=k=>k<.12?k/.12:k>.8?(1-k)/.2:1;
/* 환각의 눈: 꽉 찬 조각으로 만든 아몬드 눈 — 어두운 눈꺼풀, 탁한 흰자, 둥근 눈동자. 진짜 = 검붉은 눈동자에 세로로 찢어진 동공, 가짜 = 보랏빛 눈동자에 둥근 동공 */
function eyeShape(S,x,y,ew,open,real,hot,al){const LH=ew*.5*open,pw=ew*.62;
 for(const s of[-1,1])S.draw('petal',P.lid,x+s*ew*.19,y,pw,LH*1.3+ew*.06,so(al,{flip:s<0}));
 if(open<=.3){S.draw('line',P.pit,x,y,ew*1.5,ew*.06,so(al));return;}
 for(const s of[-1,1])S.draw('petal',P.sclera,x+s*ew*.15,y,pw*.82,LH*.86,so(al*.95,{flip:s<0}));
 const ir=Math.min(LH*.86,ew*.36);if(hot)S.draw('glow',P.vein,x,y,ir*2,ir*2,{alpha:.7*al});
 S.draw('orb',real?(hot?P.gore:P.clot):P.dzy,x,y,ir,ir,so(al));S.draw('orb',real?(hot?P.gore:P.clot):P.dzy,x,y,ir*.8,ir*.8,so(al));
 if(real)S.draw('shard',P.pit,x,y+ir*.08,ir*.3,ir*.92,so(al));else S.draw('orb',P.pit,x,y,ir*.44,ir*.44,so(al));}
/* 심신불안의 심장: 검붉은 두 방(구슬 둘)에 아래로 뾰족한 끝, 겉에 핏줄. flash = 뛰는 순간의 붉은 번쩍임(0~1) */
function heartShape(S,x,y,s,al,flash){for(let k=0;k<2;k++){S.draw('petal',P.heart,x,y+s*.3,s*1.5,s*1.3,so(al,{angle:Math.PI/2}));S.draw('orb',P.heart,x-s*.36,y-s*.2,s*1.15,s*1.15,so(al));S.draw('orb',P.heart,x+s*.36,y-s*.2,s*1.15,s*1.15,so(al));}
 S.draw('crack',P.clot,x,y,s*1.9,s*1.9,so(.85*al,{angle:.6}));if(flash>.02)S.draw('crack',P.vein,x,y,s*2,s*2,{angle:.6,alpha:flash*al});}
/* 낙인: 어두운 바탕 위의 핏빛 육망성 낙인(R1476e: 작은 화면에서 십자 마법진이 십자가로 읽혀 육망성으로 — 십자가는 아군 표식). ang 을 주면 돈다 */
function brandMark(S,x,y,sz,al,hot,ang){S.draw('glow',P.pit,x,y,sz*1.3,sz*1.3,so(.8*al));const o=ang?{angle:ang}:{};
 S.draw('rune',P.ink,x,y,sz*1.12,sz*1.12,so(al,o));S.draw('rune',P.clot,x,y,sz*1.05,sz*1.05,so(al,o));S.draw('rune',hot?P.vein:P.blood,x,y,sz,sz,so(al,o));S.draw('rune',hot?P.vein:P.blood,x+sz*.01,y+sz*.01,sz,sz,so(.9*al,o));
 if(hot)S.draw('glow',P.vein,x,y,sz*1.3,sz*1.3,{alpha:.45*al});}
function draw2(S,f,el,q,Rv,t,h){const w=(Rv||1)*px(f.x??0,f.y??0);switch(f.k){
 case'geyser':{if(el>f.life)break;const fr=t*10+f.seed*5,UP=-Math.PI/2;
   if(el<f.warn){const u=el/f.warn,gh=h*(.35+.75*u)*(1+.08*Math.sin(el*23)),gw=w*(.7+.5*u);/* 예고: 바닥 틈에서 검은 오물 줄기가 작게 끓어오른다(바닥 장판 없음) — 탁한 초록 거품이 터지고 방울이 튄다 */
    if(!pt('gush','sludge',fr,q.x,q.y+h*.04,gw,gh,{alpha:.95})){S.draw('petal',P.mire,q.x,q.y-gh/2,gh,gw*.7,so(.95,{angle:-UP}));S.draw('flame',P.ooze,q.x,q.y,gw*1.3,gh*1.1,so(.5,{frame:Math.floor(fr)}));}
    for(let i=0;i<4;i++){const a2=f.seed+i*1.7,k2=(el*2.2+i*.27)%1,s2=h*.2*(.6+.6*u);S.draw('orb',i%2?P.ooze:P.mire,q.x+Math.cos(a2)*w*.5*u,q.y+Math.sin(a2)*w*.25*u-h*.5*k2*(.4+.6*u),s2,s2,so(.95*(1-k2*.6)));}
    for(let i=0;i<3;i++){const a2=f.seed*2+i*2.1,k2=(el*1.8+i*.33)%1,dx=Math.cos(a2)*w*.9,hh=h*(.5+.5*u);S.draw('petal',i%2?P.mire:P.ooze,q.x+dx*k2,q.y-hh*Math.sin(k2*Math.PI),h*.17,h*.11,so(.9*(1-k2*.5),{angle:Math.atan2(-hh*Math.PI*Math.cos(k2*Math.PI),dx)+Math.PI}));}break;}
   const v=el-f.warn,a=Math.min(1,(f.life-el)/.8),bub=(t*.7+f.seed)%1,pg=Math.min(1,.4+v/.5);
   /* 남는 오물 웅덩이: 어두운 진창 얼룩에 탁한 초록 점액 테두리. 거품이 부풀다 터지고, 가는 악취가 오르고, 파리가 꾄다. 가운데서 작은 줄기가 계속 솟는다 */
   S.draw('smoke',P.mire,q.x+w*.15,q.y,w*2.7*pg,w*2.7*pg,so(.95*a,{squash:.5,angle:f.seed*2+1}));S.draw('smoke',P.mire,q.x-w*.12,q.y,w*2.4*pg,w*2.4*pg,so(.9*a,{squash:.5,angle:f.seed+t*.08}));
   for(let i=0;i<5;i++){const a2=f.seed+i*TAU/5+.3*Math.sin(t*.5+i);S.draw('smoke',P.ooze,q.x+Math.cos(a2)*w*pg,q.y+Math.sin(a2)*w*.5*pg,w*.85,w*.85,so(.6*a,{squash:.5,angle:a2}));}
   if(v>=.75){const gx=q.x+Math.sin(f.seed*5)*w*.25,gh=h*(.7+.15*Math.sin(t*7+f.seed)),ga=.9*a*Math.min(1,(v-.75)/.2);if(!pt('gush','sludge',fr,gx,q.y+h*.03,w*.8,gh,{alpha:ga}))S.draw('petal',P.mire,gx,q.y-gh*.4,gh*.8,w*.4,so(ga,{angle:-UP}));}
   for(let i=0;i<3;i++){const a2=f.seed*2+i*2.1,k2=(bub+i*.37)%1,s2=h*.34*(.35+.65*k2);S.draw('orb',i%2?P.mire:P.ooze,q.x+Math.cos(a2)*w*.8,q.y+Math.sin(a2)*w*.4-h*.03,s2,s2*.8,so(.95*a*(k2<.85?1:(1-k2)/.15)));}
   {const k2=(t*.3+f.seed)%1;if(!pt('swirl','stench',1+k2*12,q.x+Math.sin(f.seed*3)*w*.4,q.y-h*.1,w*1.5,h*1.9,{alpha:.42*a*(k2<.8?1:(1-k2)/.2)}))S.draw('smoke',P.miasma,q.x+Math.sin(t*.8+f.seed)*w*.3,q.y-h*(.35+1.2*k2),w*(.8+.5*k2),w*(.7+.4*k2),so(.45*a*(1-k2),{angle:f.seed+k2}));}
   for(let i=0;i<3;i++){const a2=t*(2.6+i*.7)+i*2.1+f.seed;S.draw('pixel',P.pit,q.x+Math.cos(a2)*w*.8,q.y-h*(.65+.15*Math.sin(a2*1.7))+Math.sin(a2)*w*.22,h*.07,h*.07,so(.9*a));}
   if(v<.9){const u=Math.min(1,v/.14),o=Math.min(1,(.9-v)/.4),k2=v/.9,jit=1+.05*Math.sin(t*21),gh=h*1.8*u*jit;
    /* 터짐: 바닥이 갈라지며 검은 오물 기둥이 솟는다(밑동 너비 = 맞는 범위). 낮은 곁줄기 둘, 꼭대기에 퍼지는 부패 황록 덩어리, 포물선으로 떨어지는 방울. 솟는 순간에만 병든 황록빛이 번쩍인다 */
    S.draw('crack',P.mire,q.x,q.y,w*2.6,w*2.6,so(.95*o,{squash:.5,angle:f.seed}));if(v<.18)S.draw('glow',P.slime,q.x,q.y-h*.3,w*2.6,w*1.7,{alpha:.65*(1-v/.18)});
    if(pt('gush','sludge',fr+4,q.x-w*.6,q.y+h*.02,w*1.1,gh*.42,{alpha:.92*o})){pt('gush','sludge',fr+8,q.x+w*.62,q.y+h*.02,w*1.1,gh*.5,{alpha:.92*o});pt('gush','sludge',fr,q.x,q.y+h*.05,w*2.2,gh,{alpha:.98*o});}
    else for(let i=0;i<3;i++){const s3=i-1,ang=UP+s3*.46,len=h*(3-1.6*Math.abs(s3))*u*(i===1?jit:2-jit);S.draw('petal',P.mire,q.x+s3*w*.2+Math.cos(ang)*len/2,q.y+Math.sin(ang)*len/2,len,w*(1.4-.6*Math.abs(s3)),so(.95*o,{angle:ang+Math.PI}));}
    S.draw('smoke',P.ooze,q.x,q.y-gh*.92,w*2.4*(.6+.5*k2),w*1.6*(.6+.5*k2),so(.9*o,{angle:f.seed}));S.draw('smoke',P.slime,q.x+w*.2,q.y-gh*.86,w*1.6,w*1.1,so(.6*o,{angle:-f.seed}));
    pt('swirl','stench',3+k2*9,q.x,q.y-gh*.6,w*2.4,w*2.4,{alpha:.5*o});
    for(let i=0;i<10;i++){const a2=f.seed+i*TAU/10,kq=Math.min(1,k2*1.15),r2=w*2.1*k2*(.7+.3*((i*29)%4)/4),hh=h*1.6*(.45+.55*((i*37)%5)/5),dx=Math.cos(a2)*w*2,dy=Math.sin(a2)*w*.9-hh*Math.PI*Math.cos(kq*Math.PI)*1.15,s2=h*(.26+.08*(i%3));S.draw('petal',i%3===1?P.slime:i%3?P.ooze:P.mire,q.x+Math.cos(a2)*r2,q.y-hh*Math.sin(kq*Math.PI)+Math.sin(a2)*r2*.45,s2,s2*.72,so(.95*o,{angle:Math.atan2(dy,dx)+Math.PI}));}}
   break;}
 case'pustule':{if(el>f.life)break;const from=f.fx0!=null?project(f.fx0,f.fy0):null;
   if(el<f.warn){const u=el/f.warn,thr=1+.08*Math.sin(el*17),s2=w*(.4+.6*u)*thr,py=q.y-s2*.55;
    /* 예고: 옆 칸에서 검붉은 핏줄이 바닥을 타고 기어 오고(첫 칸은 위에서 고름이 떨어진다), 탁한 황록 고름집이 부풀어 오른다. 터지기 직전에 붉은 포자가 샌다(바닥 장판 없음) */
    if(from){const n=4,kk=Math.min(1,u*1.5);for(let i=0;i<n;i++){const k0=i/n*kk,k1=(i+1)/n*kk,wob=Math.sin(i*2.3+f.seed)*h*.07;wire(S,P.clot,{x:from.x+(q.x-from.x)*k0,y:from.y+(q.y-from.y)*k0+(i?wob:0)},{x:from.x+(q.x-from.x)*k1,y:from.y+(q.y-from.y)*k1-(i<n-1?wob:0)},h*.22,so(.95));wire(S,P.boil,{x:from.x+(q.x-from.x)*k0,y:from.y+(q.y-from.y)*k0+(i?wob:0)},{x:from.x+(q.x-from.x)*k1,y:from.y+(q.y-from.y)*k1-(i<n-1?wob:0)},h*.06,so(.7));}
     /* R1476g: 옆 칸에서 번져 오는 고름 덩이가 핏줄을 타고 기어 온다(옆으로 번짐이 한눈에 보이게) */{const bk=kk*(.85+.15*Math.sin(el*8));S.draw('orb',P.boil,from.x+(q.x-from.x)*bk,from.y+(q.y-from.y)*bk-h*.06,h*.3,h*.24,so(.95));S.draw('orb',P.pus,from.x+(q.x-from.x)*bk,from.y+(q.y-from.y)*bk-h*.08,h*.16,h*.13,so(.9));/* R1476i: 번지는 끝에 진행 방향을 가리키는 핏빛 화살촉 */const ang=Math.atan2(q.y-from.y,q.x-from.x),fx1=from.x+(q.x-from.x)*Math.min(1,bk+.12),fy1=from.y+(q.y-from.y)*Math.min(1,bk+.12);S.draw('petal',P.vein,fx1,fy1-h*.04,h*.26,h*.2,so(.9,{angle:ang}));}}
    else for(let i=0;i<4;i++){const k2=(el*1.6+i*.25)%1;S.draw('petal',P.boil,q.x+Math.sin(f.seed+i*2)*w*.5,q.y-h*2.2*(1-k2),h*.2,h*.12,so(.9*k2,{angle:-Math.PI/2}));}
    S.draw('orb',P.clot,q.x,py+s2*.14,s2*2.3,s2*2,so(.9));S.draw('orb',P.boil,q.x,py,s2*2.1,s2*1.9,so(.95));
    for(let i=0;i<3;i++){const a2=f.seed+i*2.2,s3=s2*(.36+.08*i)*Math.min(1,u*1.6);S.draw('orb',P.boil,q.x+Math.cos(a2)*s2*.8,q.y+Math.sin(a2)*s2*.3-s3*.4,s3*2,s3*1.8,so(.9));}
    S.draw('crack',P.clot,q.x,py,s2*1.9,s2*1.7,so(.8,{angle:f.seed}));
    if(u>.72){const k=(u-.72)/.28;S.draw('orb',P.vein,q.x,py,s2*.9,s2*.8,{alpha:.55*k*(.6+.4*Math.sin(el*30))});for(let i=0;i<4;i++){const a2=f.seed+i*1.6+el*3;S.draw('pixel',P.vein,q.x+Math.cos(a2)*s2*(1+.5*k),py+Math.sin(a2)*s2*.7-h*.2*k,h*.08,h*.08,so(.95*k));}}break;}
   const v=el-f.warn,a=Math.min(1,(f.life-el)/.8);
   /* 남는 병독: 바닥에 번진 검붉은 핏줄이 뛰고, 무릎 아래로 가라앉은 탁한 독안개가 깔리고, 가끔 포자가 떠오른다 */
   S.draw('crack',P.clot,q.x,q.y,w*2.9,w*2.9,so((.7+.25*Math.sin(t*5+f.seed))*a,{squash:.5,angle:f.seed}));
   {const k2=(t*.45+f.seed)%1,al=.5*a*Math.min(1,v/.5);
    if(pt('cloud','pus',5+k2*5,q.x,q.y-h*.2,w*2.9,w*1.5,{alpha:al*fadeK(k2)})){const k3=(k2+.5)%1;pt('cloud','pus',5+k3*5,q.x+w*.25,q.y-h*.14,w*2.3,w*1.2,{alpha:al*.8*fadeK(k3)});}
    else for(let i=0;i<2;i++){const a2=f.seed+i*3.1+t*.4;S.draw('smoke',P.pus,q.x+Math.cos(a2)*w*.3,q.y-h*.22+Math.sin(a2)*w*.12,w*2.4,w*1.4,so((i?.4:.55)*a,{angle:a2}));}}
   for(let i=0;i<3;i++){const a2=f.seed*3+i*2.1,k2=(t*.5+i*.33)%1;S.draw('pixel',i?P.boil:P.vein,q.x+Math.cos(a2)*w*.8,q.y+Math.sin(a2)*w*.38-h*1.1*k2,h*.08,h*.08,so(.9*a*(1-k2)));}
   if(v<.6){const u=v/.6;/* 터짐: 고름집이 터지며 탁한 독 구름이 낮게 퍼지고, 고름과 붉은 포자가 사방으로 튄다. 터지는 순간에만 선혈빛이 번쩍인다 */
    if(v<.16)S.draw('glow',P.vein,q.x,q.y-h*.3,w*1.8,w*1.3,{alpha:.65*(1-v/.16)});
    if(!pt('cloud','pus',3+7*u,q.x,q.y-h*.32,w*2.4*(.55+.45*u),w*1.7*(.55+.45*u),{alpha:.98*(1-u*u*.7)}))S.draw('smoke',P.pus,q.x,q.y-h*(.3+.5*u),w*2.8*(.3+.7*u),w*2*(.3+.7*u),so(.85*(1-u)));
    for(let i=0;i<8;i++){const a2=f.seed+i*TAU/8,dx=Math.cos(a2)*w*1.9,dy=Math.sin(a2)*w*.9-h*1.2*Math.PI*Math.cos(u*Math.PI);S.draw('petal',i%2?P.boil:P.pus,q.x+Math.cos(a2)*w*1.9*u,q.y-h*1.2*Math.sin(u*Math.PI)+Math.sin(a2)*w*.9*u,h*.3,h*.2,so(1-u,{angle:Math.atan2(dy,dx)+Math.PI}));}
    for(let i=0;i<6;i++){const a2=f.seed*2+i*1.05,r2=w*(.4+1.3*u);S.draw('pixel',P.vein,q.x+Math.cos(a2)*r2,q.y-h*(.3+.9*u)+Math.sin(a2)*r2*.45,h*.09,h*.09,so(1-u));}}
   break;}
 case'vertigo':{const d=f.dir||1;
   if(el<f.warn){const u=el/f.warn,k=(el*1.2)%1,k3=(k+.5)%1,sx=Math.sin(t*5*d)*w*.12;/* 예고: 탁한 회보라 소용돌이 기둥이 감겨 올라오고, 머리 높이에서 어두운 구슬 셋이 꼬리를 끌며 돈다(바닥 고리는 터질 때만) */
    const vs=.78+.44*((f.seed*3.7)%1),va=((f.seed*5.3)%1-.5)*.6;/* R1476g: 소용돌이마다 크기·기울기를 달리(같은 도장 다섯 개로 보이지 않게), 진한 멍든 보라로 */
    if(pt('swirl','daze',1+k*9,q.x+sx,q.y+h*.08,w*(1.7+.9*u)*vs,h*(1.2+1.4*u)*vs,{alpha:(.42+.28*u)*fadeK(k),angle:va,px:128,py:228}))pt('swirl','daze',1+k3*9,q.x-sx,q.y+h*.08,w*(1.5+.8*u)*vs,h*(1.1+1.2*u)*vs,{alpha:(.3+.22*u)*fadeK(k3),angle:-va*.7,px:128,py:228});
    else for(let i=0;i<4;i++){const kk=i/3,yy=q.y-h*(.15+1.9*kk)*u,ww=w*(2-.9*kk)*(.5+.5*u);S.draw('halo',i%2?P.dzy:P.dzyL,q.x+Math.sin(t*6*d+i*1.4)*w*.2,yy,ww,ww*.38,so((.5+.45*u)*(1-.12*kk),{angle:Math.sin(t*5*d+i)*.24}));}
    for(let i=0;i<3;i++){const a2=-d*(t*4.5)+i*TAU/3,r2=w*(.95-.2*u),ox=q.x+Math.cos(a2)*r2,oy=q.y-h*(.5+1.3*u)+Math.sin(a2)*r2*.3,s2=h*.3;
     S.draw('spark',P.dzyL,ox,oy,h*.55,h*.1,so(.7*u,{angle:a2-d*Math.PI/2}));S.draw('orb',P.dzy,ox,oy,s2,s2,so(.95*u));S.draw('orb',P.dzyL,ox,oy,s2*.5,s2*.5,so(.9*u));}break;}
   const v=el-f.warn;if(v<.7){const u=Math.min(1,v/.3),o=1-v/.7;/* 터짐: 바닥에 어지럼 고리가 퍼지고 기둥이 꺼지며 구슬이 흩어진다 */
    if(v<.15)S.draw('glow',P.dzyL,q.x,q.y-h*.5,w*1.8,w*1.3,{alpha:.55*(1-v/.15)});
    if(!pt('nova','daze',v/.7*11,q.x,q.y,w*2.2,w*2.2,{alpha:.42*o,angle:f.seed}))S.draw('ring',P.dzyL,q.x,q.y,w*2.2*(.5+.6*u),w*2.2*(.5+.6*u),so(.85*o,{squash:.5,angle:d*t*6}));
    if(!pt('swirl','daze',4+v/.7*6,q.x,q.y+h*.08,w*1.7*(1-.35*u),h*1.5*(.6+.4*u),{alpha:.34*o}))for(let i=0;i<4;i++){const ww=w*(1.1+.5*i)*(.6+.6*u);S.draw('halo',i%2?P.dzy:P.dzyL,q.x,q.y-h*(.2+.55*i),ww,ww*.38,so(.85*o,{angle:d*(v*5+i)}));}
    for(let i=0;i<6;i++){const a2=d*(v*7)+i*TAU/6,r2=w*(.5+1.3*u),ox=q.x+Math.cos(a2)*r2,oy=q.y-h*(.9-.5*u)+Math.sin(a2)*r2*.45;/* R1476k: 여섯 갈래 흰 줄은 눈송이로 읽혀 뺐다 */S.draw('orb',P.dzy,ox,oy,h*.2,h*.2,so(o));}}
   break;}
 case'phantom':{const real=!f.fake||mirSee||f.ghost,sd=(f.seed*7.31)%1,ew=w*(real?2.5:1.9)*(.85+.3*sd),ey=Math.max(TOPY()+ew*.32,q.y-h*(1.45+.3*sd));
   if(el<f.warn){const u=el/f.warn,snap=u>=.78,open=snap?Math.min(1,.3+(u-.78)/.06):.16+.1*Math.sin(el*9+f.seed)**2,hot=real&&f.warn-el<.35,fl=real?1:.5+.22*Math.sin(t*19+f.seed*7),x=q.x+(real?0:Math.sin(t*31+f.seed)*h*.03);
    /* 예고: 허공에 감은 눈들이 떠서 꿈틀대다가 한꺼번에 번쩍 뜬다. 진짜는 검붉은 눈동자에 세로 동공이 있고 바닥까지 가는 핏줄이 늘어져 있다. 가짜는 보랏빛 눈동자에 둥근 동공이고 깜빡인다.
       진짜 눈은 뜬 뒤 마지막 순간에만 선혈빛으로 달아오른다(환각에 걸리면 가짜도 진짜처럼 보여 가리지 못한다) */
    if(real){wire(S,P.clot,{x,y:ey+ew*.2},{x:q.x,y:q.y},h*.07,so(.55+.35*u));S.draw('orb',P.clot,q.x,q.y-h*.05*u,h*.16,h*.1,so(.8*u));}
    eyeShape(S,x,ey,ew*(.85+.15*Math.min(1,u*2)),open,real,hot,(real?.98:.38)*fl);/* R1476k: 가짜 눈은 옅게 */
    if(snap&&u<.9)for(let i=0;i<3;i++){const a2=-Math.PI/2+(i-1)*.6;S.draw('spark',real?P.vein:P.dzyL,x+Math.cos(a2)*ew*.62,ey+Math.sin(a2)*ew*.34,ew*.3,h*.07,so(.9*(1-(u-.78)/.12),{angle:a2}));}break;}
   const v=el-f.warn;if(f.fake){if(v<.45){const o=1-v/.45;/* 가짜는 검은 연기로 흩어진다 */S.draw('smoke',P.lid,q.x,ey,ew*.9*(1+v),ew*.6*(1+v),so(.75*o));S.draw('line',P.lid,q.x,ey,ew*1.4,ew*.05,so(.7*o));}break;}
   if(v<.75){const u=Math.min(1,v/.2),o=1-v/.75,bh=Math.max(h*.6,q.y-ey);/* 진짜 눈이 내리꽂는다: 붉은 시선 줄기 + 바닥의 핏빛 터짐과 균열 */
    S.draw('pillar',P.clot,q.x,q.y,w*1.1,bh*1.02,so(.9*o));S.draw('pillar',P.vein,q.x,q.y,w*.5,bh,{alpha:.95*o*(v<.3?1:.5)});
    if(!pt('hit','clotred',8+v/.75*6.9,q.x,q.y-h*.2,w*2.7,w*2.7,{alpha:.95*o}))S.draw('flare',P.vein,q.x,q.y-h*.3,w*2.4*u,w*2.4*u,{alpha:.9*o});
    S.draw('crack',P.vein,q.x,q.y,w*2.3,w*2.3,so(.9*o,{squash:.5,angle:f.seed}));if(v<.14)S.draw('glow',P.gore,q.x,q.y-h*.3,w*2.4,w*1.6,{alpha:.8*(1-v/.14)});
    eyeShape(S,q.x,ey,ew*(1+.12*u),1,true,true,.98*o);
    for(let i=0;i<6;i++){const a2=f.seed+i*1.05;S.draw('pixel',P.vein,q.x+Math.cos(a2)*w*1.2*u,q.y-h*(.2+.6*Math.sin(u*Math.PI))+Math.sin(a2)*w*.6*u,h*.09,h*.09,so(o));}}
   break;}
 case'pulse':{const B=f.big?1.8:1,hs=h*.22*B;if(el<f.warn){const u=el/f.warn,p=(el*2)%1,bt=p<.22?Math.sin(p/.22*Math.PI):p>.3&&p<.5?.6*Math.sin((p-.3)/.2*Math.PI):0,s=hs*(.8+.2*u)*(1+.16*bt),hy=Math.max(TOPY()+s*1.1,q.y-h*(2.1+.15*B)),kk=Math.min(1,u*1.5);
    /* 예고: 머리 위에 검붉은 심장이 떠서 두 번씩 뛴다(쿵-쿵). 핏줄 여섯 가닥이 맞는 범위의 둘레 바닥까지 내려와 뿌리를 박는다(바닥 장판 없음). 뛰는 순간에만 핏줄이 선혈빛으로 번쩍인다 */
    for(let i=0;i<6;i++){const a2=f.seed+i*TAU/6,gx=q.x+Math.cos(a2)*w*.95,gy=q.y+Math.sin(a2)*w*.475,x0=q.x+Math.cos(a2)*s*.4,y0=hy+s*.5,mx=x0+(gx-x0)*kk,my=y0+(gy-y0)*kk;
     wire(S,P.clot,{x:x0,y:y0},{x:mx,y:my},h*.07,so(.75));if(bt>.3)wire(S,P.vein,{x:x0,y:y0},{x:mx,y:my},h*.05,{alpha:.7*bt});
     if(kk>=1)S.draw('orb',P.clot,gx,gy-h*.04,h*.12,h*.1,so(.9));}
    /* R1476g: 뛸 때마다 심장 둘레로 핏빛 고리가 퍼진다(박동이 빨라지는 것이 보이게, 바닥이 아니라 허공에) */if(bt>.05)S.draw('ring',P.vein,q.x,hy,s*(2.2+2.2*(1-bt)),s*(2.2+2.2*(1-bt)),{alpha:.75*bt});
    heartShape(S,q.x,hy,s,.98,bt);break;}
   const v=el-f.warn;if(v<1.2){const u=Math.min(1,v/.3),o=Math.max(0,1-v/.8),res=Math.max(0,1-v/1.2);/* 터짐: 심장이 터지며 핏빛 충격이 맞는 범위만큼 퍼진다 — 바닥 균열, 검은 김, 튀는 핏방울. 균열은 잠깐 남는다 */
    S.draw('crack',P.clot,q.x,q.y,w*2.5,w*2.5,so(.95*res,{squash:.5,angle:f.seed}));
    if(v<.8){if(v<.13)S.draw('glow',P.vein,q.x,q.y,w*2.2,w*1,{alpha:.3*(1-v/.13)});/* R1476i: 영웅 몸통을 붉게 덮지 않게 바닥 쪽으로, 옅게 */
     S.draw('crack',P.vein,q.x,q.y,w*2.6,w*2.6,{squash:.5,angle:f.seed,alpha:.9*o*o});S.draw('ring',P.vein,q.x,q.y,w*2*(.35+.65*u),w*2*(.35+.65*u),so(.9*o,{squash:.5}));
     if(!pt('hit','clotred',8+v/.8*6.9,q.x,q.y-h*.05,w*2,w*2,{alpha:.8*o}))S.draw('flame',P.heart,q.x,q.y,w*2.2,h*1.8*u*Math.sqrt(B),so(.9*o,{frame:Math.floor(t*12)}));
     S.draw('smoke',P.clot,q.x,q.y-h*(.4+.8*u),w*1.9*u,w*1.4*u,so(.6*o));
     for(let i=0;i<8;i++){const a2=f.seed+i*TAU/8,dx=Math.cos(a2)*w*1.4,dy=Math.sin(a2)*w*.7-h*1.2*Math.PI*Math.cos(u*Math.PI);S.draw('petal',i%2?P.heart:P.vein,q.x+Math.cos(a2)*w*1.4*u,q.y-h*1.2*Math.sin(u*Math.PI)+Math.sin(a2)*w*.7*u,h*.28,h*.19,so(o,{angle:Math.atan2(dy,dx)+Math.PI}));}}}
   break;}
 case'stasis':{if(el>f.life)break;const a=Math.min(1,el/f.warn,(f.life-el)/.6),tk=Math.floor(t*4),ph=typeof innerHeight==='number'&&innerHeight>0&&innerHeight<480?.8:1,out=f.life-el<.5?Math.max(0,(f.life-el)/.5):1,
    gr=el<f.warn?1.25-.25*el/f.warn:1,dw=w*2.36*gr*(.6+.4*out),dy=q.y-w*.92*ph,ds=h*1.15;
   /* 멈춘 시간의 둥근 지붕: 낡은 놋쇠빛 벌집 막이 바깥에서 조여 들어와 닫힌다. 안은 어둡고, 눈금판의 두 바늘이 뚝뚝 끊기며 거꾸로 돌고, 먼지가 허공에 멎어 있다. 끝나면 지붕이 무너져 내린다 */
   S.draw('glow',P.pit,q.x,q.y-w*.35*ph,w*2.1,w*1.5*ph,so(.55*a));if(el>=f.warn)/* R1476g: 느려지는 범위의 가장자리 */S.draw('ring',P.ghost,q.x,q.y,w*2.15,w*2.15,so(.6*a,{squash:.5}));
   if(!pt('dome','brassy',out<1?out*3.9:4+(Math.floor(t*5)%12),q.x,q.y+w*.06,dw,dw*ph,{alpha:.55*a}))for(let i=0;i<3;i++){const k=i/2,ww=w*2.1*(1-.42*k)*gr;S.draw('halo',i%2?P.sick:P.brs,q.x,q.y-h*1.7*k*ph,ww,ww*.4,so((.75-.12*k)*a));}
   S.draw('glow',P.pit,q.x,dy,ds*1.25,ds*1.25,so(.8*a));S.draw('ring',P.sick,q.x,dy,ds*1.12,ds*1.12,so(.8*a));S.draw('clock',P.brs,q.x,dy,ds,ds,so(.95*a,{angle:-tk*Math.PI/6}));
   {const a3=-Math.floor(t*4/3)*Math.PI/6-Math.PI/2;wire(S,P.brs,{x:q.x,y:dy},{x:q.x+Math.cos(a3)*ds*.24,y:dy+Math.sin(a3)*ds*.24},ds*.07,so(.95*a));}
   for(let i=0;i<9;i++){const a2=f.seed+i*2.4,r2=w*(.2+.6*((i*53)%9)/9);S.draw('pixel',i%3?P.brs:P.sick,q.x+Math.cos(a2)*r2,q.y-w*(.15+.75*((i*31)%7)/7)*ph+Math.sin(a2)*r2*.4,h*.07,h*.07,so((.6+.35*Math.sin(tk*1.5+i))*a));}break;}
 case'echo':{const ds=h*.62,dy=Math.max(TOPY()+ds*.6,q.y-h*1.55);if(el<f.warn){const u=el/f.warn,gr=1.25-.25*u,dw=w*2.5*gr;/* 예고: 조금 전에 서 있던 자리에 작은 시간 지붕이 조여들고, 머리 위 눈금판의 바늘이 거꾸로 한 바퀴 돌면 터진다(바닥 장판 없음) */
    S.draw('glow',P.pit,q.x,q.y-w*.35,w*1.9,w*1.4,so(.3+.25*u));
    /* R1476g: 조금 전의 내 모습(청회색 잔상)이 그 자리에 서 있다(R1476h: 지금 내 영웅과 겹치는 자리면 그리지 않는다) */const me2=localHero(),onMe=me2&&Math.hypot(me2.x-f.x,me2.y-f.y)<.75;if(!onMe)S.draw('pillar',P.ghost,q.x,q.y,h*.42,h*.9,so(.5*(.45+.55*u)));if(!onMe)S.draw('orb',P.ghost,q.x,q.y-h*.98,h*.3,h*.3,so(.6*(.45+.55*u)));
    if(!pt('dome','brassy',4+(Math.floor(el*10)%12),q.x,q.y+w*.06,dw,dw,{alpha:.35+.25*u})){S.draw('halo',P.brs,q.x,q.y-h*.1,w*2*gr,w*.8*gr,so(.5+.4*u));S.draw('halo',P.sick,q.x,q.y-h*.75,w*1.4*gr,w*.56*gr,so(.45+.35*u));}
    S.draw('glow',P.pit,q.x,dy,ds*1.25,ds*1.25,so(.8));S.draw('ring',P.sick,q.x,dy,ds*1.12,ds*1.12,so(.75));S.draw('clock',P.brs,q.x,dy,ds,ds,so(.95,{angle:-Math.floor(u*12)/12*TAU}));
    if(u>.75)S.draw('ring',P.vein,q.x,dy,ds*1.2,ds*1.2,{alpha:.8*(u-.75)/.25});break;}
   const v=el-f.warn;if(v<.7){const u=Math.min(1,v/.3),o=1-v/.7;/* 터짐: 지붕이 무너지며 가는 붉은 틈이 서고, 놋쇠빛 고리와 파편이 퍼진다 */
    pt('dome','brassy',3.9*(1-u),q.x,q.y+w*.06,w*2.5*(1-.3*u),w*2.5*(1-.3*u),{alpha:.85*o});S.draw('pillar',P.vein,q.x,q.y,w*.3,h*1.9*(1-.4*u),{alpha:.95*o*(v<.25?1:.5)});if(v<.13)S.draw('glow',P.vein,q.x,q.y-h*.4,w*2.2,w*1.6,{alpha:.7*(1-v/.13)});
    /* R1476k: 금·청록 부채꼴(아군 색)을 빼고 회보라 고리 */S.draw('ring',P.dzy,q.x,q.y,w*2.3*(.4+.7*u),w*2.3*(.4+.7*u),so(.85*o,{squash:.5}));
    S.draw('smoke',P.ghost,q.x,q.y-h*.5,w*1.4*u,w*1.1*u,so(.25*o));
    for(let i=0;i<6;i++){const a2=f.seed+i*1.05;S.draw('shard',i%2?P.dzy:P.clot,q.x+Math.cos(a2)*w*1.4*u,q.y-h*(.5+.7*Math.sin(u*Math.PI))+Math.sin(a2)*w*.7*u,h*.14,h*.36,so(o,{angle:a2+v*6}));}}
   break;}
 case'arcline':{const pts=f.pts||[],n=pts.length,PP=pts.map(p=>project(p.x,p.y)),wy=h*.5,SH0=h*.62;
   const stakes=al=>{for(let i=0;i<n;i++){const p=PP[i];S.draw('spike',P.rust,p.x,p.y,h*.26,SH0*1.05,so(.95*al));S.draw('spike',P.pit,p.x+h*.02,p.y,h*.13,SH0,so(.9*al));}};
   if(el<f.warn){const u=el/f.warn,sweep=Math.min(1,u/.55);/* 예고: 녹슨 말뚝이 차례로 박히고, 말뚝 사이로 검은 전선이 쓸듯이 깔린다. 붉은 구슬이 전선을 타고 기어가고, 끝 무렵에 전선이 붉게 깜빡인다(바닥 장판 없음) */
    for(let i=0;i<n;i++){const p=PP[i],k=Math.max(0,Math.min(1,(sweep*n-i)*1.5));if(k<=0)continue;const ph=SH0*k;S.draw('spike',P.rust,p.x,p.y,h*.26,ph*1.05,so(.95));S.draw('spike',P.pit,p.x+h*.02,p.y,h*.13,ph,so(.9));S.draw('orb',P.wire,p.x,p.y-ph,h*.16,h*.16,so(.95));
     if(i){const p0=PP[i-1],k2=Math.max(0,Math.min(1,sweep*n-i));if(k2>0){const a0={x:p0.x,y:p0.y-wy},b0={x:p0.x+(p.x-p0.x)*k2,y:p0.y+(p.y-p0.y)*k2-wy};wire(S,P.wire,a0,b0,h*.11,so(.95));wire(S,P.pit,{x:a0.x,y:a0.y+h*.03},{x:b0.x,y:b0.y+h*.03},h*.07,so(.8));
       if(u>.6&&Math.sin(el*38+i*2)>0)seg(S,'bolt',P.arc,a0,b0,h*.55,{alpha:.85*(u-.6)/.4,frame:Math.floor(el*20)+i});/* R1476i: 곧게 깜빡이던 붉은 줄 대신 지그재그 방전 */
       const kb=(el*1.3+i*.37)%1;if(kb<k2){S.draw('orb',P.vein,p0.x+(p.x-p0.x)*kb,p0.y+(p.y-p0.y)*kb-wy,h*.13,h*.13,so(.95));S.draw('glow',P.vein,p0.x+(p.x-p0.x)*kb,p0.y+(p.y-p0.y)*kb-wy,h*.3,h*.3,{alpha:.5});}}}}break;}
   const v=el-f.warn;if(v<.5){const o=1-v/.5,fr=Math.floor(v*24);/* 방전: 굵은 검붉은 번개가 전선을 따라 한꺼번에 흐른다(가운데만 가늘게 밝다). 말뚝마다 붉은 불꽃, 끝에서 끝까지 큰 줄기 하나 */
    stakes(1);for(let i=1;i<n;i++){const a0={x:PP[i-1].x,y:PP[i-1].y-wy},b0={x:PP[i].x,y:PP[i].y-wy};seg(S,'bolt',P.clot,a0,b0,h*1.05,so(.9*o,{frame:fr+i}));seg(S,'bolt',P.arc,a0,b0,h*.8,{alpha:o,frame:fr+i});}
    if(n>1){const a0={x:PP[0].x,y:PP[0].y-wy*1.3},b0={x:PP[n-1].x,y:PP[n-1].y-wy*1.3};seg(S,'bolt',P.clot,a0,b0,h*1.5,so(.8*o,{frame:fr+2}));seg(S,'bolt',P.arc,a0,b0,h*1.2,{alpha:.9*o,frame:fr+2});}
    for(let i=0;i<n;i++){const p=PP[i],big=i===0||i===n-1||i===(n>>1);S.draw('glow',P.vein,p.x,p.y-wy,w*(big?1.5:1.1),h*(big?.9:.6),{alpha:.4*o});
     if(big){if(!pt('zap','arcred',v/.5*7.9,p.x,p.y,w*2,h*1.7,{alpha:.85*o}))S.draw('flare',P.arc,p.x,p.y-wy,w*1.8*(.6+v),w*1.8*(.6+v),{alpha:.9*o});}}}
   else if(v<1.2){const o=1-(v-.5)/.7;/* 잔열: 전선이 검붉게 식고, 바닥에 그을린 줄이 남고, 김이 오른다 */stakes(o);
    for(let i=1;i<n;i++){wire(S,P.pit,{x:PP[i-1].x,y:PP[i-1].y},{x:PP[i].x,y:PP[i].y},h*.16,so(.8*o));wire(S,P.blood,{x:PP[i-1].x,y:PP[i-1].y-wy},{x:PP[i].x,y:PP[i].y-wy},h*.1,so(.9*o));}
    for(let i=0;i<n;i+=2){const p=PP[i];S.draw('smoke',P.rust,p.x,p.y-h*(.4+.6*(v-.5)),w*1.3,w*.95,so(.45*o));}}
   break;}
 case'brand':{const lock=f.lock-f.t0,S1=h*1.55,by0=Math.max(TOPY()+S1*.6,q.y-h*2.05);
   if(el<lock){const u=el/lock,pulse=.5+.5*Math.sin(el*(5+9*u));/* 머리 위에 뜬 핏빛 낙인이 돌면서 뒤쫓는다 — 녹슨 사슬이 머리 쪽으로 늘어져 있고 불티가 돈다(바닥에는 아무것도 없다) */
    for(let i=0;i<4;i++){const yy=by0+S1*.55+h*.26*i;if(yy>q.y-h*.15)break;S.draw('line',i%2?P.rust:P.clot,q.x+Math.sin(t*3+i)*h*.04,yy,h*.5,h*.11,so(.9,{angle:Math.PI/2+.32*(i%2?1:-1)}));}
    brandMark(S,q.x,by0,S1*(.94+.06*pulse),.98,false,t*2.2);
    for(let i=0;i<3;i++){const a2=t*2.4+i*TAU/3;S.draw('spark',P.vein,q.x+Math.cos(a2)*S1*.68,by0+Math.sin(a2)*S1*.68,h*.3,h*.07,so(.7+.25*pulse,{angle:a2+Math.PI/2}));}break;}
   const wn=f.warn-lock,v=el-lock;if(v<wn){/* 굳었다 — 낙인이 멈춰 서서 달아오르고(짧게 움츠림), 가는 핏줄을 바닥에 늘어뜨린 채 내리찍힌다 */const u=v/wn,k=Math.max(0,(v-.2)/Math.max(.05,wn-.2)),by=by0+(q.y-h*.35-by0)*k*k,sz=S1*(v<.2?1-.15*v/.2:.85+.25*k);
    wire(S,P.clot,{x:q.x,y:by+sz*.5},{x:q.x,y:q.y},h*.07,so(.6+.35*u));brandMark(S,q.x,by,sz,1,true,0);
    if(k>0)S.draw('spark',P.vein,q.x,by-sz*.55,h*.14,h*.7*k,so(.85*k,{angle:Math.PI/2}));break;}
   const z=v-wn;if(z<1.9){const u=Math.min(1,z/.25),sc=Math.max(0,1-z/1.5),o=Math.max(0,1-z/.6);
    /* 내리찍힘: 선혈빛 번쩍임과 핏빛 터짐, 바닥에 눌어붙은 낙인이 달궈졌다가 검붉게 식으며 남는다 */
    if(sc>0){S.draw('glow',P.pit,q.x,q.y,w*2.1,w*2.1,so(.7*sc,{squash:.5}));S.draw('rune',P.clot,q.x,q.y,w*1.95,w*1.95,so(.95*sc,{squash:.5}));S.draw('rune',z<.45?P.vein:P.blood,q.x,q.y,w*1.85,w*1.85,so(.95*sc*(z<.45?1:.8),{squash:.5}));S.draw('crack',P.clot,q.x,q.y,w*2.2,w*2.2,so(.8*sc,{squash:.5,angle:f.seed}));}
    if(z<.6){if(z<.13)S.draw('glow',P.vein,q.x,q.y-h*.3,w*2.6,w*1.9,{alpha:.9*(1-z/.13)});
     if(!pt('hit','clotred',8+z/.6*6.9,q.x,q.y-h*.3,w*3,w*3,{alpha:.95*o}))S.draw('flame',P.vein,q.x,q.y,w*1.7,h*1.8*u,so(.8*o,{frame:Math.floor(t*12)}));
     S.draw('ring',P.vein,q.x,q.y,w*2*(.4+.6*u),w*2*(.4+.6*u),so(.85*o,{squash:.5}));
     for(let i=0;i<5;i++){const a2=f.seed+i*TAU/5;S.draw('spark',P.vein,q.x+Math.cos(a2)*w*1.4*u,q.y-h*.3+Math.sin(a2)*w*.7*u,h*.42,h*.1,so(o,{angle:a2}));}}}
   break;}
 case'volcano':{if(el>f.life)break;const rise=f.warn,end0=rise+f.act,end=f.cut!=null?Math.min(end0,f.cut):end0,early=f.cut!=null&&f.cut<rise,u0=Math.min(1,Math.min(el,end)/rise),u=1-(1-u0)*(1-u0),
    sink=el>end?Math.max(0,1-(el-end)/Math.max(.2,f.life-end)):1,hot=el>end?sink*sink:1,g=u*(.25+.75*sink),fade=Math.min(1,(f.life-el)/.35),bw=w*(.55+.45*u),
    /* R1476c: 실제 화면에서 보스 키만 한 산 — Dots 정식 시트(SW-R1468-01, 용암 갈라진 바위가 솟는 24칸: 0~12 솟음, 12 유지, 13~ 무너짐)를 셋 겹친다.
       뒤에 큰 봉우리 둘(왼쪽·오른쪽), 그 사이가 분화구, 앞에 낮은 바위 테두리. 용암 분수는 봉우리 사이에서 솟아 앞 테두리에 밑동이 가린다.
       키는 화면 높이에 맞춰 줄인다(휴대폰 가로 화면에서 분수가 화면 밖으로 나가지 않게) — 밑동 너비(판정 반지름)는 그대로 */
    sc=volScale(h),SH=hasSheet('quake'),sw=w*2.75,sh=Math.max(sw*.9,Math.min(sw*1.5,h*4.5*sc)),Wm=sw*1.27,fe=Math.min(12,12.4*Math.pow(u0,.6)),fq=el<=end?fe:fe>=9?13+(1-sink)*10.9:fe*sink,
    Hc=SH?sh*.672*VOLH[Math.max(0,Math.min(23,Math.floor(fq)))]:h*3*sc*g,mx=q.x+(el<rise&&!early?Math.sin(el*47)*h*.04*(1.2-u0):0),by=q.y+w*.1,cx=mx+sw*.05,cy=by-Hc*.46,erupting=el>=rise&&el<end,fr=Math.floor(t*10),
    ROCK=P.rock,ROCKD=P.rockd,LAVA=P.lava,CRUST=P.crust,POOL=P.pool,me=localHero(),mq=me&&me.hp>0?project(me.x,me.y):null,occT=mq&&Math.abs(mq.x-mx)<sw*.55&&mq.y>by-Hc&&mq.y<by+w*.3?1:0;
   /* R1476d: 산이 내 영웅을 가리면 뒤 봉우리를 옅게(앞 바위 테두리는 그대로) — 산 뒤로 걸어 들어가도 내 캐릭터가 보이게 */f.occ=(f.occ||0)+(occT-(f.occ||0))*.18;const veil=1-.88*f.occ;
   /* 갈라진 땅: 그을린 자리 + 균열 속 용암빛 */S.draw('glow',P.ink,q.x,q.y,Wm*(.75+.6*u),Wm*(.38+.3*u),{alpha:(.4+.45*u)*fade,blend:'source-over'});if(!SH){S.draw('crack',P.ink,q.x,q.y,bw*3.6,bw*3.6,{squash:.5,angle:f.seed,alpha:(.4+.5*u)*fade,blend:'source-over'});S.draw('crack',LAVA,q.x,q.y,bw*3.1,bw*3.1,{squash:.5,angle:f.seed+.5,alpha:(.35+.4*u0)*hot});}else{S.draw('glow',CRUST,q.x,q.y,Wm,Wm*.5,{alpha:(.5+.4*u0)*hot});S.draw('glow',LAVA,q.x,q.y,Wm*.5,Wm*.25,{alpha:(.2+.25*u0)*hot});}
   if(el>=rise&&!early){/* 산 둘레에 흘러 고인 용암(화상 영역) — 검붉은 껍질 위로 밝은 용암이 비친다 */const pg=Math.min(1,(el-rise)/.9),pa=Math.max(0,Math.min(1,(Math.min(end0+.6,f.life)-el)/.8)),pw=f.RP*px(f.x,f.y)*(.5+.5*pg),fl=.85+.15*Math.sin(t*5+f.seed);
    /* R1476d: 용암 웅덩이 — 화상 판정 반경(RP) 안에 덩이 14개쯤을 바닥 좌표로 흩어 놓아(벽 자리는 건너뜀) 보이는 가장자리가 판정과 맞는다. 굳은 껍질을 먼저, 끓는 속을 나중에 */
    if(!f.blobs){f.blobs=[];for(let i=0;i<14;i++){const a2=f.seed*1.7+i*TAU/14+(((i*53)%7)-3)*.08,rr=f.RP*(.3+.42*((i*37)%11)/10),bx=f.x+Math.cos(a2)*rr,bz=f.y+Math.sin(a2)*rr;if(free(bx,bz))f.blobs.push({x:bx,y:bz,r:f.RP*(.3+.1*((i*29)%7)/6),s:i*1.3});}}
    const gs=.5+.5*pg;for(const b of f.blobs){const p2=project(b.x,b.y),bw2=b.r*px(b.x,b.y)*gs;S.draw('glow',CRUST,p2.x,p2.y,bw2*2.6,bw2*1.3,so(.85*pa));S.draw('glow',CRUST,p2.x,p2.y,bw2*2.1,bw2*1.05,so(.6*pa));}
    for(const b of f.blobs){const p2=project(b.x,b.y),bw2=b.r*px(b.x,b.y)*gs,wob=.9+.1*Math.sin(t*3+b.s);S.draw('smoke',POOL,p2.x,p2.y,bw2*1.7*wob,bw2*1.7*wob,so(.8*pa,{squash:.42,angle:b.s+t*.05}));S.draw('glow',LAVA,p2.x,p2.y,bw2*1.1*wob,bw2*.55*wob,{alpha:.55*pa*fl});}
    {const dr=el-rise;if(dr<.55&&canPaint('rift','magma'))/* 솟자마자 땅이 갈라져 터진다(칠한 갈라진 땅 시트) */paint('rift','magma',3+dr/.55*12,q.x,q.y+w*.05,Wm*1.2,Wm*1.2,{alpha:.55*Math.min(1,(.55-dr)/.15)});}
    for(let i=0;i<6;i++){const a2=f.seed+i*1.05,k2=(t*.8+i*.23)%1,r=pw*(.6+.32*((i*37)%5)/5),sz=h*.13*(1-k2*.5);S.draw('orb',LAVA,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.12*k2,sz,sz,{alpha:.9*pa*(1-k2)});}
    for(let i=0;i<5;i++){const a2=f.seed*3+i*TAU/5+.5;S.draw('flame',LAVA,q.x+Math.cos(a2)*pw*.9,q.y+Math.sin(a2)*pw*.45,h*.4,h*.6*(.8+.3*Math.sin(t*9+i*2)),{alpha:.8*pa,frame:fr+i});}}
   {const la=hot*(.55+.45*u0)*(.85+.15*Math.sin(t*6+f.seed));let burst=0;if(erupting)for(const tv of f.vol){const dv=t-tv;if(dv>=0&&dv<.6)burst=Math.max(burst,1-dv/.6);}
    S.draw('glow',LAVA,mx,by-Hc*.5,Wm*.8,Hc*1.05,{alpha:.24*la*veil});
    /* 뒤 봉우리 둘 — 오른쪽이 반 박자 늦게 솟는다 */if(SH){sheet('quake',fq,mx-sw*.17,by-w*.1,sw,fade*veil,sh);sheet('quake',el<rise?Math.max(0,fq-1.2):fq,mx+sw*.19,by-w*.06,sw*.94,fade*veil,sh*.9);}
    else{S.draw('spike',ROCKD,mx-Wm*.24,by-w*.08,Wm*.6,Hc,{alpha:fade*veil,blend:'source-over'});S.draw('spike',ROCKD,mx+Wm*.26,by-w*.05,Wm*.56,Hc*.9,{alpha:fade*veil,blend:'source-over'});}
    if(erupting){/* 분화: 봉우리 사이 분화구에서 솟는 용암 분수 + 불길 + 화산재 기둥. 덩이를 내뿜는 순간(f.vol)마다 크게 */const pulse=.85+.15*Math.sin(t*15+f.seed),fh=h*sc,fy=cy+Hc*.1;
     for(let i=0;i<4;i++){const k2=(el*.3+i/4)%1;S.draw('smoke',P.ashL,cx+Math.sin(f.seed+i*2+k2*3)*Wm*.1+Wm*.16*k2,cy-fh*(1.9+2.2*k2),Wm*(.3+.42*k2),Wm*(.26+.36*k2),{angle:f.seed+i+k2,alpha:.6*(1-k2),blend:'source-over'});}
     /* 가운데 큰 불길 + 양옆으로 기운 불길 + 굵은 용암 줄기(조각의 불길은 폭의 절반만 차서 넉넉히 잡는다) */S.draw('flame',LAVA,cx,fy,Wm*.9,fh*(3.5+.9*burst)*pulse,{alpha:.95,frame:fr});
     S.draw('flame',LAVA,cx-Wm*.03,fy,Wm*.6,fh*(2.4+.7*burst)*pulse,{angle:-.42,alpha:.9,frame:fr+1});S.draw('flame',LAVA,cx+Wm*.03,fy,Wm*.6,fh*(2.4+.7*burst)*pulse,{angle:.42,alpha:.9,frame:fr+3});
     S.draw('pillar',LAVA,cx,fy,Wm*.34*(1+.35*burst),fh*(2.5+.2*Math.sin(t*11)+1.2*burst),{alpha:.85});S.draw('flame',LAVA,cx,fy,Wm*.58,fh*(2.7+.8*burst)*pulse,{alpha:.95,frame:fr+2});S.draw('glow',LAVA,cx,cy-fh*1.1,Wm*(.6+.3*burst),Wm*(.55+.3*burst),{alpha:.5+.4*burst});
     /* 덩이를 내뿜는 순간마다 분화구에서 불덩이가 터진다(칠한 불 시트 8~15칸) */for(const tv of f.vol){const dv=t-tv;if(dv>=0&&dv<.5&&canPaint('blast','magma'))paint('blast','magma',8+dv/.5*7.9,cx,cy-fh*.35,Wm*1.15,Wm*1.15,{alpha:.7*veil});}}
    else if(u0>.6)S.draw('glow',LAVA,cx,cy,Wm*.4,Wm*.3,{alpha:.8*la});
    /* 앞 바위 테두리(낮게) — 분화구 앞을 두른다 */if(SH)sheet('quake',fq,mx-sw*.11,by+w*.16,sw*.8,fade*(1-.6*f.occ),sh*.62);else S.draw('spike',ROCK,mx+Wm*.03,by+w*.12,Wm*.7,Hc*.6,{alpha:fade*(1-.6*f.occ),blend:'source-over'});
    if(el<rise&&!early){/* 솟는 동안(예고): 튀어 오르는 돌덩이·치솟는 불씨·밑동 흙먼지 */for(let i=0;i<6;i++){const a2=f.seed+i*1.05,k2=(el*1.7+i*.21)%1,r=Wm*(.3+.22*k2),sz=h*(.13+.06*((i*37)%5)/5);S.draw('orb',i%2?ROCK:ROCKD,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*1.1*Math.sin(k2*Math.PI)*(.5+.5*u0),sz,sz*.85,{angle:a2+el*5,alpha:.95*(1-k2*.4),blend:'source-over'});}
     for(let i=0;i<5;i++){const k2=(el*2.1+i*.2)%1;S.draw('spark',LAVA,mx+Math.sin(f.seed+i*2.2)*Wm*.22,by-Hc*(.3+.7*k2)-h*.5*k2,h*.26,h*.07,{angle:-Math.PI/2,alpha:.9*(1-k2)});}
     S.draw('smoke',P.ashL,q.x-Wm*.42,q.y-h*.14,Wm*.42,Wm*.24,{alpha:.55*u0,blend:'source-over'});S.draw('smoke',P.ashL,q.x+Wm*.44,q.y-h*.1,Wm*.4,Wm*.22,{alpha:.5*u0,blend:'source-over'});}
    else if(erupting){/* 포물선으로 튀는 불씨와 용암 방울 — 봉우리를 넘어 산비탈에 떨어진다 */const fh=h*sc;
     for(let i=0;i<8;i++){const k2=(el*.95+i*.125)%1,vx=Math.cos(f.seed+i*2.4)*Wm*.55;S.draw('spark',LAVA,cx+vx*k2,cy-fh*(1.2+4.6*k2-5.6*k2*k2),h*.34,h*.085,{angle:Math.atan2(-fh*(4.6-11.2*k2),vx),alpha:.95*(1-k2*.7)});}
     for(let i=0;i<6;i++){const k2=(el*.8+i/6+.1)%1,vx=Math.cos(f.seed*2+i*1.9)*Wm*.46,sz=h*(.17+.05*(i%2));S.draw('orb',LAVA,cx+vx*k2,cy-fh*(1+4*k2-5.2*k2*k2),sz,sz,{alpha:.95*(1-k2*.4)});}
     /* 산비탈을 타고 흘러내리는 용암 방울(줄기는 그림에 있다) */for(let i=0;i<4;i++){const s2=i<2?-1:1,k=i%2,kk=(t*.45+i*.27+f.seed)%1,th=h*(.13-.02*k);S.draw('orb',LAVA,mx+s2*sw*(.08+(.2+.1*k)*kk),by-Hc*(.62-.5*kk)*(.9+.1*k),th,th*1.3,{alpha:.9*la*(1-kk*.4)});}}
    else if(el>end){/* 식는다: 김·재만 오른다 */for(let i=0;i<3;i++){const k2=((el-end)*.7+i/3)%1;S.draw('smoke',P.ashL,mx+Math.sin(f.seed+i*2.1)*Wm*.2,by-Hc*.6-h*.9*k2,Wm*(.3+.25*k2),Wm*(.26+.2*k2),{alpha:.5*(1-k2)*fade,blend:'source-over'});}}}
   break;}
 case'lavabomb':{if(el>f.life)break;const LAVA=P.lava,ROCKD=P.rockd,CRUST=P.crust,fr=Math.floor(t*10+f.seed);
   if(el<f.warn){const u=el/f.warn,a=project(f.sx,f.sy),sc=volScale(h),y0=a.y-h*3.1*sc,arc=h*2.4*sc,pos=k=>({x:a.x+(q.x-a.x)*k,y:y0+(q.y-y0)*k-arc*4*k*(1-k)}),p=pos(u),p0=pos(Math.max(0,u-.05)),ang=Math.atan2(p.y-p0.y,p.x-p0.x)-Math.PI/2;
    /* 떨어질 자리(예고): 그림자가 짙어지고 작은 불꽃이 커지며 불티가 오른다 — 바닥 장판 없음 */S.draw('glow',P.ink,q.x,q.y,w*(.7+1.6*u),w*(.35+.8*u),so(.4+.5*u));S.draw('glow',P.ink,q.x,q.y,w*(.4+.9*u),w*(.2+.45*u),so(.3+.4*u));S.draw('flame',LAVA,q.x,q.y,w*(.35+.55*u),h*(.3+.7*u),{alpha:.55+.45*u,frame:fr});/* R1476h: 떨어질 자리 한가운데 선혈 점(어두운 바닥에서도 보이게) */S.draw('orb',P.vein,q.x,q.y,h*(.09+.09*u),h*(.055+.055*u),{alpha:.5+.45*u});
    for(let i=0;i<3;i++){const k2=(el*1.6+i/3)%1;S.draw('spark',LAVA,q.x+Math.sin(f.seed+i*2.3)*w*.35,q.y-h*(.15+.7*k2),h*.16,h*.045,{angle:-Math.PI/2,alpha:(.4+.5*u)*(1-k2)});}
    if(canPaint('blast','magma')){/* R1476d: 분화구에서 포물선으로 날아오는 용암 불덩이(칠한 불 시트 0~7칸, 머리가 나는 쪽으로) + 뒤에 남는 검은 연기 */S.draw('smoke',ROCKD,p0.x,p0.y,h*.5,h*.5,so(.45,{angle:f.seed+el*3}));paint('blast','magma',(t*12+f.seed*3)%8,p.x,p.y,h*1.9,h*1.9,{px:208,py:122,angle:Math.atan2(p.y-p0.y,p.x-p0.x)});break;}
    /* 분화구에서 포물선으로 날아오는 용암 덩이: 연기 꼬리 + 불꼬리 + 식은 겉껍질 속 붉은 속 */S.draw('smoke',ROCKD,p0.x,p0.y,h*.5,h*.5,{angle:f.seed+el*3,alpha:.5,blend:'source-over'});S.draw('flame',LAVA,p.x,p.y,h*.46,h*.85,{angle:ang,alpha:.95,frame:fr});
    S.draw('glow',LAVA,p.x,p.y,h*.95,h*.95,{alpha:.55});if(hasSheet('rock')){/* 정식 낙석 시트의 바위를 달군다(바위 중심 = 칸의 128,83) */const sz=h*1.6;sheet('rock',3,p.x,p.y+sz*117/256,sz,1);S.draw('glow',LAVA,p.x,p.y,h*.6,h*.6,{alpha:.75});S.draw('orb',LAVA,p.x-h*.03,p.y+h*.04,h*.2,h*.2,{alpha:.9});break;}
    /* 어두운 겉껍질 위에 붉은 속 */S.draw('orb',ROCKD,p.x,p.y,h*.46,h*.44,{angle:f.seed+el*6,alpha:.95,blend:'source-over'});S.draw('orb',LAVA,p.x,p.y,h*.32,h*.32,{alpha:1});break;}
   const v=el-f.warn,aa=Math.min(1,(f.life-el)/.6);/* 떨어진 자리에 남아 타는 용암 */
   S.draw('glow',CRUST,q.x,q.y,w*2.3,w*1.15,{alpha:.85*aa,blend:'source-over'});S.draw('glow',LAVA,q.x,q.y,w*1.9,w*.95,{alpha:.62*aa*(.85+.15*Math.sin(t*6+f.seed))});S.draw('crack',CRUST,q.x,q.y,w*1.9,w*1.9,{squash:.5,angle:f.seed,alpha:.6*aa});S.draw('orb',LAVA,q.x+Math.cos(f.seed)*w*.3,q.y+Math.sin(f.seed)*w*.15-h*.08*((t*.9+f.seed)%1),h*.11,h*.11,{alpha:.9*aa*(1-(t*.9+f.seed)%1)});
   for(let i=0;i<3;i++){const a2=f.seed+i*2.1;S.draw('flame',LAVA,q.x+Math.cos(a2)*w*.45,q.y+Math.sin(a2)*w*.22,w*.62,h*(.55+.25*((i*13)%3)/3)*(.8+.3*Math.sin(t*9+i*2.1)),{alpha:.88*aa,frame:fr+i});}
   if(v<.6){const u2=Math.min(1,v/.22),o=1-v/.6,k2=v/.6;/* 떨어져 터짐: 용암이 튄다(흰 별빛 없음) */if(canPaint('blast','magma'))paint('blast','magma',8+v/.6*7.9,q.x,q.y-h*.3,w*3,w*3,{alpha:.95});if(v<.45&&canPaint('rift','magma'))paint('rift','magma',4+v/.45*11,q.x,q.y,w*2.6,w*2.6,{alpha:.9});S.draw('glow',LAVA,q.x,q.y-h*.25,w*2.7*u2,w*2*u2,{alpha:.95*o});S.draw('smoke',ROCKD,q.x,q.y-h*(.35+.7*u2),w*1.7*u2,w*1.3*u2,{alpha:.6*o,blend:'source-over'});
    for(let i=0;i<6;i++){const a2=f.seed+i*1.05,r2=w*1.5*k2;S.draw('orb',LAVA,q.x+Math.cos(a2)*r2,q.y+Math.sin(a2)*r2*.45-h*1.1*Math.sin(k2*Math.PI)*(.5+.5*((i*37)%5)/5),h*.12,h*.12,{alpha:.95*o});}}
   else S.draw('spark',LAVA,q.x+Math.sin(f.seed+t)*w*.3,q.y-h*(.3+((el*1.3)%1)*.7),h*.18,h*.05,{angle:-Math.PI/2,alpha:.75*aa});
   break;}
 case'brandlet':{const from=project(f.fx0,f.fy0),S2=h*1.0;if(el<f.warn){const u=el/f.warn,kk=Math.min(1,u*2),by=Math.max(TOPY()+S2*.6,q.y-h*1.6)+(q.y-h*.3-Math.max(TOPY()+S2*.6,q.y-h*1.6))*u*u;
    /* 굳은 낙인에서 녹슨 사슬이 바닥을 타고 뻗어 와, 그 끝에 작은 낙인이 떨어진다 */
    for(let i=0;i<5;i++){const k0=i/5*kk,k1=(i+.7)/5*kk;wire(S,i%2?P.rust:P.clot,{x:from.x+(q.x-from.x)*k0,y:from.y+(q.y-from.y)*k0},{x:from.x+(q.x-from.x)*k1,y:from.y+(q.y-from.y)*k1},h*.11,so(.92));}
    wire(S,P.clot,{x:q.x,y:by+S2*.5},{x:q.x,y:q.y},h*.06,so(.5+.4*u));brandMark(S,q.x,by,S2,1,u>.5,0);break;}
   const v=el-f.warn;if(v<1.2){const u=Math.min(1,v/.25),sc=Math.max(0,1-v/1.2),o=Math.max(0,1-v/.55);
    S.draw('rune',P.clot,q.x,q.y,w*1.9,w*1.9,so(.95*sc,{squash:.5}));S.draw('rune',v<.35?P.vein:P.blood,q.x,q.y,w*1.8,w*1.8,so(.9*sc,{squash:.5}));
    if(v<.55){if(v<.12)S.draw('glow',P.vein,q.x,q.y-h*.25,w*2.4,w*1.7,{alpha:.85*(1-v/.12)});if(!pt('hit','clotred',8+v/.55*6.9,q.x,q.y-h*.25,w*2.3,w*2.3,{alpha:.95*o}))S.draw('flare',P.vein,q.x,q.y-h*.3,w*2.2*u,w*2.2*u,{alpha:.9*o});
     S.draw('ring',P.vein,q.x,q.y,w*2*(.4+.6*u),w*2*(.4+.6*u),so(.8*o,{squash:.5}));}}
   break;}
 }}
/* 영웅에게 붙은 새 상태이상 모습(작게, 어둡게 — 영웅 몸을 가리지 않는다) */
function stFx(S0x,k,q,h,t,a){/* R1476i: 상태 표식은 덧칠(source-over) — 빛 더하기로는 어두운 받침이 사라지고 색보정 뒤 회색이 돼 안 읽혔다(5차 심사) */const S={draw:(n,F,x,y,w,hh,o={})=>S0x.draw(n,F,x,y,w,hh,{...o,blend:'source-over'})},HY=q.y-h*1.02,disc=(r)=>{S.draw('orb',P.pit,q.x,HY,r*1.12,r*1.12,so(.92*a));S.draw('ring',P.ink,q.x,HY,r*1.2,r*1.2,so(.9*a));};switch(k){
 case'filth':for(let i=0;i<3;i++){const k2=(t*1.1+i*.33)%1;S.draw('petal',i%2?P.muck:P.mire,q.x+(i-1)*h*.17,q.y-h*(.95-.8*k2),h*.13,h*.08,so(.95*a,{angle:-Math.PI/2}));}
  for(let i=0;i<2;i++){const a2=t*(4+i)+i*3;S.draw('pixel',P.pit,q.x+Math.cos(a2)*h*.32,q.y-h*(1.05+.08*Math.sin(a2*1.6)),h*.05,h*.05,so(.9*a));}break;
 case'plague':for(let i=0;i<4;i++){const k2=(t*.7+i*.25)%1;S.draw('orb',i%2?P.boil:P.vein,q.x+Math.sin(i*2.2+t)*h*.26,q.y-h*(.2+.95*k2),h*(i%2?.09:.06),h*(i%2?.09:.06),so(.9*a*(1-k2*.5)));}
  S.draw('crack',P.clot,q.x,q.y-h*.55,h*.5,h*.5,so(.6*a*(.7+.3*Math.sin(t*5)),{angle:1.2}));break;
 case'confuse':{const hy=q.y-h*1.22;/* R1476i: 머리 위 둥근 받침 안에 서로 반대를 가리키는 두 화살(밝은 보라) — 조작이 뒤집힌 것이 한눈에 */{disc(h*.46);const sw=.5+.5*Math.sin(t*6),ar=(dir,yy)=>{const x0=q.x-dir*h*(.14+.03*sw),x1=q.x+dir*h*(.16+.03*sw);S.draw('line',P.dzyB,(x0+x1)/2,yy,Math.abs(x1-x0),h*.06,so(.98*a));S.draw('petal',P.dzyB,x1,yy,h*.16,h*.14,so(.98*a,{angle:dir>0?0:Math.PI}));};ar(1,HY-h*.09);ar(-1,HY+h*.09);}for(let i=0;i<3;i++){const a2=t*5+i*TAU/3,ox=q.x+Math.cos(a2)*h*.34,oy=hy+Math.sin(a2)*h*.1;S.draw('spark',P.dzyL,ox,oy,h*.24,h*.05,so(.7*a,{angle:a2+Math.PI/2}));S.draw('orb',P.dzy,ox,oy,h*.15,h*.15,so(.95*a));S.draw('orb',P.dzyL,ox,oy,h*.07,h*.07,so(.9*a));}
  S.draw('spark',P.dzyL,q.x-h*.42,q.y-h*.55,h*.26,h*.07,so(.8*a*(.5+.5*Math.sin(t*9)),{angle:Math.PI}));S.draw('spark',P.dzyL,q.x+h*.42,q.y-h*.55,h*.26,h*.07,so(.8*a*(.5-.5*Math.sin(t*9)),{angle:0}));break;}
 case'mirage':{const bl=(t*.7)%1;disc(h*.46);eyeShape(S,q.x,HY,h*.62,bl>.9?.2:1,false,false,.98*a);break;}
 case'dread':{const p=(t*1.6)%1,bt=p<.2?Math.sin(p/.2*Math.PI):p>.3&&p<.48?.6*Math.sin((p-.3)/.18*Math.PI):0;/* R1476h: 눈처럼 읽히던 균열+구슬 대신 뛰는 심장(어두운 받침) */disc(h*.46);heartShape(S,q.x,HY+h*.02,h*(.15+.025*bt),.98*a,bt);break;}
 case'slip':{const dy=HY;disc(h*.46);S.draw('clock',P.brs,q.x,dy,h*.62,h*.62,so(.95*a,{angle:-Math.floor(t*4)*Math.PI/6}));S.draw('halo',P.sick,q.x,q.y-h*.05,h*.8,h*.3,so(.6*a));break;}
 case'jolt':{const fr=Math.floor(t*14);disc(h*.46);/* R1476k: 받침 안에 세로 번개(옛 것은 납작해 안 보였다) */S.draw('bolt',P.clot,q.x,HY-h*.3,h*.6,h*.34,so(.95*a,{angle:Math.PI/2,frame:fr}));S.draw('bolt',P.arc,q.x,HY-h*.28,h*.56,h*.24,{alpha:.98*a,angle:Math.PI/2,frame:fr});for(let i=0;i<3;i++){const a2=fr*2.4+i*2.1;S.draw('spark',P.arc,q.x+Math.cos(a2)*h*.25,q.y-h*.55+Math.sin(a2)*h*.35,h*.26,h*.06,so(.9*a,{angle:a2}));}break;}
 case'hex':disc(h*.46);brandMark(S,q.x,HY,h*.42,.98*a,false,0);break;
 }}
function drawAll(){const S0=SPR();if(!S0||typeof project!=='function')return;try{mirSee=has(localHero(),'mirage');}catch(_){mirSee=false;}/* 재해는 영웅 자리에 떨어지므로 R106 의 '영웅 근처 흐리게'를 끈다 */const S={draw:(n,F,x,y,w,hh,o={})=>S0.draw(n,F,x,y,w,hh,{overHero:true,...o})};/* R1476d: 테마 재해·상태 표식·문양은 흰 끝 없이 물들인 조각으로(준비 전에는 R106 그대로) */const SX={draw:(n,F,x,y,w,hh,o={})=>tDraw(S0,n,F,x,y,w,hh,{overHero:true,...o})};const t=T(),h=H(),HB=heroBoxV(h);VB=null;stats.draws++;
 for(const f of fx){const el=t-f.t0;if(el<0)continue;const q=project(f.x??f.e?.x??0,f.y??f.e?.y??0);
  const Rv=f.h&&Number.isFinite(f.h.radius)&&f.h.radius>0?f.h.radius:f.R;/* R205 광폭화가 위험지대 반지름을 키우면 그림도 따라간다(Codex 리뷰) */
  const sc=(fn)=>{if(typeof ctx.scope==='function')ctx.scope({id:'r330:hazard:'+f.k+':'+f.t0,kind:'effect',x:f.x??0,y:f.y??0},fn);else fn();};
  sc(()=>{if(window.__STORYWORLD_DISASTER_ART_R2403__?.draw(f,el,q,Rv*px(f.x??0,f.y??0),t,h,{see:mirSee}))return;/* R2403: 시트가 준비된 재해는 새 그림(false 면 아래 예전 그림) */switch(f.k){
  case'sigil':{const e=f.e,g=project(e.x,e.y),v=Math.min(1,el/SIGIL),out=el>SIGIL?Math.max(0,1-(el-SIGIL)/.35):1,R=h*(.38+.26*(1-(1-v)**3))*f.sc,y=g.y-h*1.75*f.sc;
   /* R1476d: 어두운 바탕 위에 검붉은 육망성을 덧칠(source-over) — 밝은 바닥 위에서 분홍·흰빛으로 뜨지 않게. 빛 더하기는 작은 번쩍임만 */
   SX.draw('glow',P.ink,g.x,y,R*1.7,R*1.7,{alpha:.7*out,blend:'source-over',overHero:true});SX.draw('rune',P.ink,g.x,y,R*2.14,R*2.14,{angle:t*1.3,alpha:out,blend:'source-over',overHero:true});
   SX.draw('rune',P.blood,g.x,y,R*2,R*2,{angle:t*1.3,alpha:out,blend:'source-over',overHero:true});SX.draw('rune',P.blood,g.x+R*.01,y+R*.01,R*2,R*2,{angle:t*1.3,alpha:.8*out,blend:'source-over',overHero:true});
   SX.draw('glow',P.blood,g.x,y,R*.9,R*.9,{alpha:.3*out,overHero:true});
   for(let i=0;i<6;i++){const a=t*2.2+i*TAU/6;S.draw('shard',C([120,96,70],[214,198,172]),g.x+Math.cos(a)*R*1.15,y+Math.sin(a)*R*.55,h*.16,h*.3,{angle:a+Math.PI/2,alpha:.8*out,blend:'source-over',overHero:true});}/* 부적 조각 */
   if(v>.75)S.draw('flare',P.blood,g.x,y,R*1.2,R*1.2,{alpha:.7*out*(v-.75)*4,overHero:true});break;}
  case'meteor':{VB=HB;/* R1476g: 칠한 불덩이가 내 영웅 몸을 덮지 않게 */const w=Rv*px(f.x,f.y),warn=el<f.warn;if(warn){const u=el/f.warn;ground(S,P.blood,q,w,.5+.5*u,f.seed+el);
    /* R1476g: 떨어질 자리에 그림자가 짙어지며 커지고(바닥 장판 없음), 달군 바위가 불꼬리를 끌고 비스듬히 떨어진다 */S.draw('glow',P.ink,q.x,q.y,w*(.7+1.6*u),w*(.35+.8*u),so(.4+.5*u));S.draw('glow',P.ink,q.x,q.y,w*(.4+.9*u),w*(.2+.45*u),so(.3+.4*u));/* R1476k: 떨어질 자리 테두리 */S.draw('ring',P.vein,q.x,q.y,w*1.9,w*1.9,so(.3+.45*u,{squash:.5}));/* R1476h: 그림자 한가운데 작은 선혈 점 */S.draw('orb',P.vein,q.x,q.y,h*(.08+.08*u),h*(.05+.05*u),{alpha:.45+.45*u});
    const sy=q.y-h*3.9,sx=q.x-h*1.9,mx=sx+(q.x-sx)*u*u,my=sy+(q.y-sy)*u*u,ang=Math.atan2(q.y-sy,q.x-sx);S.draw('smoke',P.ash,mx-(q.x-sx)*.1,my-(q.y-sy)*.1,h*1.1,h*1.1,{alpha:.55,overHero:true,blend:'source-over'});
    if(!(canPaint('blast','magma')&&paint('blast','magma',(t*12+f.seed*3)%8,mx,my,h*2.6,h*2.6,{px:208,py:122,angle:ang})))S.draw('flame',P.ember,mx,my,h*1.3,h*1.9,{alpha:.95,angle:ang-Math.PI/2,overHero:true});
    S.draw('glow',P.ember,mx,my,h*1.2,h*1.2,{alpha:.55,overHero:true});if(hasSheet('rock')){const sz=h*(1.6+1.3*((f.seed*3.3)%1));sheet('rock',3,mx,my+sz*117/256,sz,1);S.draw('orb',P.ember,mx-h*.03,my+h*.04,h*.22,h*.22,{alpha:.9,overHero:true});}
    else{S.draw('orb',P.rockd,mx,my,h*.6,h*.56,{alpha:.95,blend:'source-over',overHero:true});S.draw('orb',P.ember,mx,my,h*.32,h*.32,{alpha:.9,overHero:true});}}
   else{const v=el-f.warn,u=Math.min(1,v/.5);if(v<.6){/* R1476g: 부딪는 순간 불덩이가 터지고 땅이 갈라진다(칠한 시트) */if(canPaint('blast','magma'))paint('blast','magma',8+v/.6*7.9,q.x,q.y-h*.3,w*3.2,w*3.2,{alpha:.95});if(v<.45&&canPaint('rift','magma'))paint('rift','magma',4+v/.45*11,q.x,q.y,w*2.8,w*2.8,{alpha:.9});}if(v<.6)/* R1476k: 부딪는 충격 고리 */S.draw('ring',P.vein,q.x,q.y,w*2.8*(.3+.9*u),w*2.8*(.3+.9*u),so(.9*(1-v/.6),{squash:.5}));if(v<1.9){S.draw('glow',P.ink,q.x,q.y,w*2.4,w*1.2,so(.55*(1-v/1.9)));S.draw('crack',P.ink,q.x,q.y,w*2.3,w*1.15,{squash:.5,alpha:.9*(1-v/1.9),blend:'source-over',angle:f.seed});
     S.draw('flame',P.ember,q.x,q.y-h*.1,w*1.1,h*(.9-.4*u),{alpha:.85*(1-v/1.9),overHero:true});if(v<.5)S.draw('glow',C([100,27,37],[235,96,40]),q.x,q.y-h*.3,w*2.4*u,w*1.8*u,{alpha:1-u,overHero:true});/* R1468: 흰 별빛 대신 검붉은 용암빛 + 불씨 */for(let i=0;i<6;i++){const a2=f.seed+i*1.05,r2=w*(.3+.9*u),k2=(v*1.6+i*.17)%1;S.draw('spark',C([100,27,37],[255,120,60]),q.x+Math.cos(a2)*r2,q.y-h*(.2+1.1*k2)+Math.sin(a2)*r2*.4,h*.16,h*.05,{angle:-Math.PI/2+Math.cos(a2)*.4,alpha:.95*(1-v/1.9)});}
     S.draw('smoke',P.ash,q.x+w*.2,q.y-h*(.5+.6*u),w*1.6,w*1.6,{alpha:.55*(1-v/1.9),blend:'source-over'});}}VB=null;break;}
  case'tornado':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=el<f.warn?el/f.warn:Math.min(1,(f.life-el)/.6);S.draw('pillar',P.ashL,q.x,q.y,w*1.3,h*2.6,{alpha:.55*a,overHero:true});for(let i=0;i<7;i++){const k=i/6,r=w*(.5+1.1*k),yy=q.y-h*(.1+2.3*k);S.draw('ring',i%2?P.ashL:P.blood,q.x+Math.sin(t*5+i)*w*.12,yy,r*2,r*.7,{angle:t*(6-i*.5),alpha:(.85-.4*k)*a,overHero:true});}
   for(let i=0;i<6;i++){const k=i/5,r=w*(.45+.75*k),y=q.y-h*(.15+1.9*k),sp=t*(5-i*.4)+i;S.draw('smoke',i%2?P.ashL:P.ash,q.x+Math.cos(sp)*r*.25,y,r*1.5,r*.75,{angle:sp,alpha:.8*a,blend:'source-over',overHero:true});}S.draw('glow',P.blood,q.x,q.y-h*.9,w*1.6,h*1.6,{alpha:.35*a,overHero:true});
   S.draw('ring',P.blood,q.x,q.y,w*2.2,w*1.1,{angle:t*4,alpha:.5*a});for(let i=0;i<4;i++){const sp=t*6+i*1.6;S.draw('spark',P.blood,q.x+Math.cos(sp)*w*.9,q.y-h*(.3+i*.35),h*.18,h*.06,{angle:sp,alpha:.8*a,overHero:true});}break;}
  case'snowcloud':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.4,(f.life-el)/.6);S.draw('glow',P.frost,q.x,q.y-h*2.6,w*2.6,w*1,{alpha:.55*a,overHero:true});S.draw('glow',P.frost,q.x,q.y,w*2.2,w*1.1,{alpha:.3*a});S.draw('smoke',P.frost,q.x,q.y-h*2.6,w*2.4,w*.9,{alpha:.55*a,blend:'source-over',overHero:true});
   S.draw('smoke',P.ash,q.x+w*.4,q.y-h*2.75,w*1.8,w*.7,{alpha:.45*a,blend:'source-over',overHero:true});for(let i=0;i<10;i++){const sx=q.x+(((i*97+Math.floor(el*7))%20)/20-.5)*w*2.2,sy=q.y-h*2.4+((el*h*2.4+i*h*.31)%(h*2.6));S.draw('shard',P.frost,sx,sy,h*.08,h*.18,{angle:.3,alpha:.7*a});}break;}
  case'icicle':{const w=Rv*px(f.x,f.y);if(el<f.warn){const u=el/f.warn;ground(S,P.blood,q,w,.45+.55*u,f.seed);S.draw('shard',P.frost,q.x,q.y-h*(2.6-2.6*u*u),h*.28,h*.75,{alpha:.95,overHero:true});}
   else{const v=el-f.warn;if(v<.6){S.draw('shard',P.frost,q.x,q.y-h*.3,h*.3,h*.7*(1-v),{alpha:1-v/.6,overHero:true});S.draw('spark',P.frost,q.x,q.y-h*.2,w*1.6,w*.6,{alpha:1-v/.6});}}break;}
  case'fog':{if(el>f.life)break;const w=Rv*px(f.x,f.y),grow=Math.min(1,el/f.warn),a=Math.min(1,(f.life-el)/.8);for(let i=0;i<5;i++){const a2=f.seed+i*1.3+el*.3,r=w*.55*grow;S.draw('glow',i%2?P.rotL:P.rad,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.3,w*1.3*grow,w*.8*grow,{alpha:.45*a});}for(let i=0;i<6;i++){const a2=f.seed*3+i*1.7,r=w*.7*((i*29)%6)/6,yy=q.y+Math.sin(a2)*r*.5-((el*h*.5+i*h*.25)%(h*1.2));S.draw('orb',P.mustard,q.x+Math.cos(a2)*r,yy,h*.09,h*.09,{alpha:.8*a*grow});}if(el<f.warn)ground(S,P.blood,q,w*.8,.4+.6*grow,f.seed);
   for(let i=0;i<7;i++){const a2=f.seed+i*TAU/7+el*.25,r=w*(.35+.45*((i*37)%7)/7)*grow;S.draw('smoke',i%3?P.rotL:P.mustard,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.25,w*1.1,w*.7,{alpha:.7*a*grow,blend:'source-over',angle:a2});}
   S.draw('glow',P.rad,q.x,q.y-h*.2,w*2.2,w*1.1,{alpha:.4*a*grow});break;}
  case'canister':{const v=Math.min(1,el/f.life),a=project(f.x,f.y),b=project(f.tx,f.ty),x=a.x+(b.x-a.x)*v,y=a.y+(b.y-a.y)*v-Math.sin(v*Math.PI)*h*1.6;if(el<f.life){S.draw('orb',P.mustard,x,y,h*.22,h*.22,{alpha:.95,overHero:true});S.draw('smoke',P.rot,x-(b.x-a.x)*.05,y,h*.3,h*.3,{alpha:.5,blend:'source-over'});}break;}
  case'bomb':{const w=Rv*px(f.x,f.y);if(el<f.warn){const u=el/f.warn,fl=Math.min(1,el/.45),a=project(f.sx,f.sy),x=a.x+(q.x-a.x)*fl,y=a.y+(q.y-a.y)*fl-Math.sin(fl*Math.PI)*h*1.8;
    ground(S,P.blood,q,w,.35+.65*u,f.seed);S.draw('orb',P.ink,x,y-h*.12,h*.32,h*.32,{alpha:1,blend:'source-over',overHero:true});if(Math.sin(el*(8+16*u))>0)S.draw('glow',P.blood,x,y-h*.2,h*.35,h*.35,{alpha:.9,overHero:true});}
   else{const v=el-f.warn,u=Math.min(1,v/.45);if(v<1.3){S.draw('flare',P.ember,q.x,q.y-h*.35,w*3*u,w*3*u,{alpha:1-u,overHero:true});S.draw('crack',P.ink,q.x,q.y,w*2.2,w*1.1,{squash:.5,alpha:.85*(1-v/1.3),blend:'source-over'});
     S.draw('smoke',P.ashL,q.x,q.y-h*(.4+.8*u),w*2*u,w*1.6*u,{alpha:.7*(1-v/1.3),blend:'source-over'});for(let i=0;i<6;i++){const a2=f.seed+i;S.draw('spark',P.ember,q.x+Math.cos(a2)*w*u*1.4,q.y-h*.3+Math.sin(a2)*w*u*.7,h*.25,h*.07,{angle:a2,alpha:1-u});}}}break;}
  case'wave':{const w=Rv*px(f.x,f.y);if(el<f.warn){ground(S,P.blood,q,w*.7,.35+.65*el/f.warn,f.seed);}else{const v=el-f.warn;if(v<.8){const u=v/.8;S.draw('pillar',P.waterL,q.x,q.y,w*2.2,h*(1.4-.9*u),{alpha:.7*(1-u),overHero:true});S.draw('ring',C([120,170,165],[230,240,235]),q.x,q.y-h*(1-.6*u),w*2,w*.5,{alpha:.8*(1-u),overHero:true});
    S.draw('smoke',P.waterL,q.x,q.y-h*.35,w*2.2,h*(1.3-.8*u),{alpha:.85*(1-u),blend:'source-over',overHero:true});S.draw('glow',P.waterL,q.x,q.y-h*.3,w*2,h,{alpha:.45*(1-u),overHero:true});S.draw('ring',P.water,q.x,q.y,w*2.2*(.6+.6*u),w*1.1*(.6+.6*u),{alpha:.7*(1-u)});
    S.draw('spark',C([60,80,80],[214,220,215]),q.x,q.y-h*(.9-.5*u),w*1.4,h*.12,{alpha:.7*(1-u),overHero:true});}}break;}
  case'blaze':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.25,(f.life-el)/.6);/* 남아 타는 불길(키 큰 불꽃 여러 갈래) */
   S.draw('glow',P.ember,q.x,q.y-h*.2,w*2.4,w*1.3,{alpha:.55*a});S.draw('crack',P.ink,q.x,q.y,w*2,w,{squash:.5,alpha:.7*a,blend:'source-over',angle:f.seed});
   for(let i=0;i<5;i++){const a2=f.seed+i*1.26,r=w*.55*((i*37)%5)/5,fl=.75+.35*Math.sin(t*9+i*2.1);S.draw('flame',P.ember,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5,w*.75,h*(.85+.5*((i*13)%3)/3)*fl,{alpha:.9*a});}
   S.draw('spark',P.ember,q.x,q.y-h*(.6+((el*1.4)%1)*.8),h*.2,h*.06,{angle:-Math.PI/2,alpha:.8*a});break;}
  case'frost':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.25,(f.life-el)/.6);S.draw('glow',P.frost,q.x,q.y,w*2.2,w*1.1,{alpha:.45*a});
   for(let i=0;i<5;i++){const a2=f.seed+i*1.26,r=w*.6*((i*29)%5)/5;S.draw('shard',P.frost,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.12,h*.12,h*.3,{angle:a2*.3,alpha:.85*a});}break;}
  case'puddle':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.3,(f.life-el)/.8);S.draw('ring',P.waterL,q.x,q.y,w*2,w,{alpha:.55*a});S.draw('glow',P.waterL,q.x,q.y,w*2,w,{alpha:.3*a});break;}
  case'wisp':{const e=f.e,g=project(e.x,e.y),sl=t-f.launch;let x,y;if(sl<0||f.tx==null){const a2=t*2.4+f.i*TAU/f.n,R=h*1.1;x=g.x+Math.cos(a2)*R;y=g.y-h*1.4+Math.sin(a2)*R*.45;}
    else{const v=Math.min(1,sl/.7),b=project(f.tx,f.ty),s0x=g.x+Math.cos(f.i*TAU/f.n)*h*1.1,s0y=g.y-h*1.4;x=s0x+(b.x-s0x)*v;y=s0y+(b.y-h*.3-s0y)*v-Math.sin(v*Math.PI)*h*.8;if(sl>.9)break;}
    S.draw('glow',P.sick,x,y,h*.5,h*.5,{alpha:.55,overHero:true});S.draw('flame',P.wisp,x,y,h*.32,h*.5,{alpha:.95,overHero:true});S.draw('orb',P.blood,x,y+h*.06,h*.1,h*.1,{alpha:.9,overHero:true});break;}
  case'mark':{const w=Rv*px(f.x,f.y);if(el<f.warn)ground(S,P.blood,q,w,.4+.6*el/f.warn,el);else if(el<f.warn+.5){const u=(el-f.warn)/.5;S.draw('flame',P.wisp,q.x,q.y-h*.3,w*1.2,h*(.9-.6*u),{alpha:1-u,overHero:true});S.draw('glow',P.sick,q.x,q.y-h*.2,w*1.8,w,{alpha:.6*(1-u)});}break;}
  case'nuke':{const w=Rv*px(f.x,f.y);if(el<f.warn){const u=el/f.warn,pulse=.5+.5*Math.sin(el*(6+10*u));ground(S,P.blood,q,w,.45+.55*u,el*.3);ground(S,P.blood,q,w*.45,.5+.5*pulse,-el*.6);
    S.draw('glow',P.blood,q.x,q.y,w*2.2,w*1.1,{alpha:.18+.25*pulse*u});const sy=q.y-h*9,my=sy+(q.y-h*.4-sy)*u*u;S.draw('orb',P.ink,q.x+h*.6*(1-u),my,h*.5,h*.5,{alpha:1,blend:'source-over',overHero:true});S.draw('glow',P.blood,q.x+h*.6*(1-u),my,h*.7,h*.7,{alpha:.7,overHero:true});}
   else{const v=el-f.warn;if(v<3.2){const u=Math.min(1,v/.6),o=Math.max(0,1-v/3.2);S.draw('pillar',P.ember,q.x,q.y,w*.7*u,h*3.4*u,{alpha:.8*o,overHero:true});S.draw('glow',P.ember,q.x,q.y-h*3.4*u,w*1.8*u,w*1.1*u,{alpha:.85*o,overHero:true});S.draw('orb',P.ember,q.x,q.y-h*3.4*u,w*1.1*u,w*.6*u,{alpha:.7*o,overHero:true});S.draw('ring',P.ember,q.x,q.y,w*2*(.3+1.7*Math.min(1,v/1.2)),w*(.3+1.7*Math.min(1,v/1.2)),{alpha:.9*Math.max(0,1-v/1.2)});S.draw('flare',C([255,220,180],[255,255,240]),q.x,q.y-h*.5,w*3*u,w*3*u,{alpha:o*(v<.4?1:.6),overHero:true});
     S.draw('smoke',P.ember,q.x,q.y-h*(1+2.2*u),w*1.4*u,h*2.4*u,{alpha:.75*o,blend:'source-over',overHero:true});S.draw('smoke',P.ashL,q.x,q.y-h*(2.8+1.6*u),w*2.4*u,w*1.2*u,{alpha:.85*o,blend:'source-over',overHero:true});S.draw('glow',P.ember,q.x,q.y-h*(2.4+1.4*u),w*2*u,w*1.2*u,{alpha:.5*o,overHero:true});/* 버섯구름 */
     S.draw('ring',P.ember,q.x,q.y,w*2.6*u,w*1.3*u,{alpha:.8*o});S.draw('crack',P.ink,q.x,q.y,w*2,w,{squash:.5,alpha:.9*o,blend:'source-over'});}}break;}
  /* ---- R1468 새 재해 그림(R106 칠한 조각 합성 임시본, Dots SW-R1468 시트 오면 교체) ---- */
  case'fissure':{const w=Rv*px(f.x,f.y),ca=f.ang+Math.PI/2;if(hasSheet('quake')){if(el<1.5)sheet('quake',el*16,q.x,q.y,w*3.4,.95);if(el<f.warn)ground(S,P.blood,q,w*.8,.35+.65*el/f.warn,f.seed);break;}if(el<f.warn){const u=el/f.warn;ground(S,P.blood,q,w*.8,.35+.65*u,f.seed);S.draw('crack',P.ink,q.x,q.y,w*1.4*u,w*.5,{angle:f.ang,alpha:.5+.4*u,blend:'source-over'});S.draw('spark',P.ashL,q.x,q.y-h*.1,w*.8,h*.05,{angle:ca,alpha:.6*u});}
   else{const v=el-f.warn;if(v<1.4){const u=Math.min(1,v/.25),o=Math.max(0,1-v/1.4);S.draw('crack',P.ink,q.x,q.y,w*3,w*1.1,{angle:f.ang,alpha:.95*o,blend:'source-over'});S.draw('glow',P.ember,q.x,q.y,w*3,w*.9,{angle:f.ang,alpha:.9*o});S.draw('flame',P.ember,q.x,q.y-h*.2,w*.9,h*(.7+.4*u)*o,{alpha:.85*o});
     for(let i=0;i<3;i++){const sx=q.x+Math.cos(f.ang)*w*(i-1)*.7,sy=q.y+Math.sin(f.ang)*w*(i-1)*.35;S.draw('spike',P.ashL,sx,sy-h*.5*u,w*.6,h*(.9+.4*((i*7)%3)/2)*u,{alpha:.9*o,blend:'source-over',overHero:true});}
     S.draw('smoke',P.ash,q.x,q.y-h*(.3+.5*u),w*1.8,w*1.1,{alpha:.6*o,blend:'source-over'});if(v<.35)S.draw('flare',P.ember,q.x,q.y-h*.2,w*1.6,w*1.6,{alpha:1-v/.35});}}break;}
  case'stormcloud':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.5,(f.life-el)/.7),fl=(Math.sin(el*23)>.86)?1:0;
   S.draw('smoke',P.ink,q.x,q.y-h*3,w*2.8,w*1.1,{alpha:.75*a,blend:'source-over',overHero:true});S.draw('smoke',P.bruise,q.x+w*.5,q.y-h*3.15,w*2.2,w*.9,{alpha:.65*a,blend:'source-over',overHero:true});S.draw('smoke',P.ash,q.x-w*.6,q.y-h*2.85,w*1.9,w*.8,{alpha:.55*a,blend:'source-over',overHero:true});
   S.draw('glow',P.bruise,q.x,q.y-h*3,w*3,w*1.2,{alpha:(.35+.45*fl)*a,overHero:true});S.draw('glow',P.bruise,q.x,q.y,w*2.4,w*1.2,{alpha:.22*a});for(let i=0;i<14;i++){const sx=q.x+(((i*53+Math.floor(el*11))%19)/19-.5)*w*2.6,sy=q.y-h*2.7+((el*h*5+i*h*.41)%(h*2.8));S.draw('line',P.ashL,sx,sy,h*.03,h*.3,{angle:.22,alpha:.55*a});}break;}
  case'bolt':{const w=Rv*px(f.x,f.y),BL=C([120,110,160],[235,230,255]);{const fr=el<f.warn?el/f.warn*10:10+(el-f.warn)*16;if(hasSheet('storm')){if(fr<24)sheet('storm',fr,q.x,q.y,h*3.6,.95);if(el<f.warn)ground(S,P.blood,q,w,.4+.6*el/f.warn,f.seed);break;}}if(el<f.warn){const u=el/f.warn;ground(S,P.blood,q,w,.4+.6*u,f.seed);S.draw('spark',BL,q.x,q.y-h*3,h*.5*u,h*.12,{angle:f.seed,alpha:.8*u,overHero:true});S.draw('glow',P.bruise,q.x,q.y-h*3,h*.8,h*.5,{alpha:.5*u,overHero:true});}
   else{const v=el-f.warn;if(v<.9){const o=1-v/.9;S.draw('glow',BL,q.x,q.y-h*1.5,w*1.6,h*3.2,{alpha:.55*o,overHero:true});S.draw('bolt',BL,q.x,q.y-h*1.55,w*1.5,h*3.2,{alpha:o,overHero:true});S.draw('bolt',P.bruise,q.x+w*.15,q.y-h*1.5,w*.8,h*3,{alpha:.6*o,angle:.08,overHero:true});
     S.draw('flare',BL,q.x,q.y-h*.2,w*2.4*(.5+v),w*2.4*(.5+v),{alpha:o,overHero:true});S.draw('crack',P.ink,q.x,q.y,w*1.8,w*.9,{squash:.5,alpha:.85*o,blend:'source-over',angle:f.seed});for(let i=0;i<4;i++){const a2=f.seed+i*1.6;S.draw('spark',BL,q.x+Math.cos(a2)*w*.8,q.y-h*.2+Math.sin(a2)*w*.4,h*.22,h*.05,{angle:a2,alpha:o});}}}break;}
  case'bloodcloud':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.6,(f.life-el)/.8);if(sheet('cloud',el/f.life*12,q.x,q.y-h*2.2,w*2.6,.9*a)){S.draw('glow',P.blood,q.x,q.y,w*2.3,w*1.15,{alpha:.3*a});for(let i=0;i<34;i++){const sx=q.x+(((i*61+Math.floor(el*9)*7)%37)/37-.5)*w*2.1,sy=q.y-h*3+((el*h*5.5+i*h*.53)%(h*3.6));S.draw('line',C([120,12,22],[236,52,60]),sx,sy,h*(.55+.25*((i*13)%4)/3),h*.16,{angle:1.32,alpha:.95*a});}break;}S.draw('smoke',P.blood,q.x,q.y-h*3,w*2.6,w*1,{alpha:.7*a,blend:'source-over',overHero:true});S.draw('smoke',P.ink,q.x+w*.4,q.y-h*3.2,w*2,w*.8,{alpha:.6*a,blend:'source-over',overHero:true});
   S.draw('glow',P.blood,q.x,q.y,w*2.3,w*1.15,{alpha:.3*a});for(let i=0;i<34;i++){const sx=q.x+(((i*61+Math.floor(el*9)*7)%37)/37-.5)*w*2.1,sy=q.y-h*3+((el*h*5.5+i*h*.53)%(h*3.6));S.draw('line',C([120,12,22],[236,52,60]),sx,sy,h*(.55+.25*((i*13)%4)/3),h*.16,{angle:1.32,alpha:.95*a});}break;}
  case'drop':{const w=Rv*px(f.x,f.y);{const fr=el<f.warn?el/f.warn*10:10+(el-f.warn)*16;if(hasSheet('drop')){if(fr<24)sheet('drop',fr,q.x,q.y,w*3,.95);if(el<f.warn)ground(S,P.blood,q,w,.35+.65*el/f.warn,f.seed);break;}}if(el<f.warn){ground(S,P.blood,q,w,.35+.65*el/f.warn,f.seed);}else{const v=el-f.warn;if(v<.6){const u=v/.6;S.draw('ring',P.blood,q.x,q.y,w*2*(.4+u),w*(.4+u),{alpha:.85*(1-u)});S.draw('spark',P.blood,q.x,q.y-h*.25*(1-u),w*1.2,h*.08,{alpha:1-u});S.draw('glow',P.blood,q.x,q.y,w*1.6,w*.8,{alpha:.5*(1-u)});}}break;}
  case'eclipse':{const w=Rv*px(f.x,f.y);{const fr=el<f.warn?el/f.warn*14:14+(el-f.warn)*12;if(hasSheet('eclipse')){if(fr<24){sheet('eclipse',fr,q.x,q.y+w*.2,w*2.4,.95);const sa=.9*(fr<17?1:Math.max(0,1-(fr-17)/6));if(sa>.01)sheet('eclipse',Math.min(fr,13),q.x,q.y-h*3,h*2.4,sa);}if(el<f.warn)ground(S,P.blood,q,w,.4+.6*el/f.warn,el*.4);break;}}if(el<f.warn){const u=el/f.warn,sy=q.y-h*3.4;ground(S,P.blood,q,w,.4+.6*u,el*.4);S.draw('glow',P.blood,q.x,sy,h*(3+u),h*(3+u),{alpha:.45+.35*u,overHero:true});S.draw('halo',P.blood,q.x,sy,h*(2.2+.7*u),h*(2.2+.7*u),{alpha:.6+.35*u,overHero:true});S.draw('orb',P.ink,q.x,sy,h*(1.4+.8*u),h*(1.4+.8*u),{alpha:1,blend:'source-over',overHero:true});
    for(let i=0;i<8;i++){const a2=el*2.6+i*TAU/8,r=w*(1.5-1.35*u*u);S.draw('glow',P.blood,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.4,h*.55,h*.55,{alpha:.6,overHero:true});S.draw('orb',P.bruise,q.x+Math.cos(a2)*r,q.y+Math.sin(a2)*r*.5-h*.4,h*.26,h*.26,{alpha:.95,blend:'source-over',overHero:true});}}
   else{const v=el-f.warn;if(v<1.4){const u=Math.min(1,v/.5),o=Math.max(0,1-v/1.4),sy=q.y-h*3.4;S.draw('halo',P.blood,q.x,sy,h*2.9,h*2.9,{alpha:.9*o,overHero:true});S.draw('orb',P.ink,q.x,sy,h*2.2,h*2.2,{alpha:o,blend:'source-over',overHero:true});S.draw('ring',P.blood,q.x,q.y,w*2.6*u,w*1.3*u,{alpha:.9*o});S.draw('flare',C([60,40,70],[200,170,210]),q.x,q.y-h*.4,w*2.6*u,w*2.6*u,{alpha:o,overHero:true});S.draw('smoke',P.ink,q.x,q.y-h*(.5+.8*u),w*2.2*u,w*1.4*u,{alpha:.8*o,blend:'source-over'});S.draw('crack',P.ink,q.x,q.y,w*2.2,w*1.1,{squash:.5,alpha:.9*o,blend:'source-over'});}}break;}
  case'boulder':{const w=Rv*px(f.x,f.y),ROCK=C([20,18,18],[92,84,78]),DUST=C([60,54,50],[150,140,128]);if(el<f.warn){const u=el/f.warn;if(SOLID()?.boulder(f.x,f.y,u,f.R,stoneSeed(f),h*6)){S.draw('glow',P.ink,q.x,q.y,w*(.6+1.6*u),w*(.3+.8*u),{alpha:.35+.5*u,blend:'source-over'});ground(S,P.blood,q,w,.35+.65*u,f.seed);break;}}else if(SOLID()){const v=el-f.warn;if(v<1.1){const d=SOLID().dust(v),z=w*d.size;/* 터지는 순간의 흙먼지와 돌 부스러기는 칠한 시트 넉 칸, 그 뒤는 번지는 먼지 */if(v<.26){const F0=ctx.filter;ctx.filter='saturate(0.22) brightness(1.18)';/* 입체 바위와 같은 잿빛 */try{sheet('rock',11+v*8,q.x,q.y,w*2.6,v<.16?1:1-(v-.16)/.10);}finally{ctx.filter=F0||'none';}}const HAZE=C([92,88,80],[206,198,182]);S.draw('smoke',HAZE,q.x-w*.25,q.y-h*(.16+.34*v),z,z*.62,{alpha:d.a,blend:'source-over'});S.draw('smoke',HAZE,q.x+w*.55,q.y-h*(.08+.24*v),z*.72,z*.46,{alpha:d.a*.85,blend:'source-over',angle:.6});}break;}{const u=Math.min(1,el/f.warn),fr=el<f.warn?u*8:8+(el-f.warn)*16;if(fr<24){if(el<f.warn)S.draw('glow',P.ink,q.x,q.y,w*(.6+1.6*u),w*(.3+.8*u),{alpha:.35+.5*u,blend:'source-over'});if(hasSheet('rock')){sheet('rock',fr,q.x,q.y-(el<f.warn?h*6*(1-u*u):0),w*2.6,1);if(el<f.warn)ground(S,P.blood,q,w,.35+.65*u,f.seed);break;}}else if(hasSheet('rock'))break;}if(el<f.warn){const u=el/f.warn;ground(S,P.blood,q,w,.35+.65*u,f.seed);/* 떨어질 자리 그림자가 커짐 */S.draw('glow',P.ink,q.x,q.y,w*(.6+1.6*u),w*(.3+.8*u),{alpha:.35+.5*u,blend:'source-over'});
    const y=q.y-h*(6-6*u*u),sz=h*(1.05+.2*Math.sin(f.seed));S.draw('smoke',DUST,q.x,y-h*1.1,sz*.7,sz*1.6,{alpha:.55*u,blend:'source-over'});S.draw('smoke',C([70,64,60],[190,180,166]),q.x,y-sz*.45,sz*1.18,sz*1,{angle:f.seed+el*2,alpha:.95,blend:'source-over',overHero:true});/* 밝은 테두리(어두운 바닥에서 돌 윤곽) */S.draw('smoke',ROCK,q.x,y-sz*.45,sz,sz*.85,{angle:f.seed+el*2,alpha:1,blend:'source-over',overHero:true});S.draw('smoke',P.ink,q.x+sz*.08,y-sz*.38,sz*.8,sz*.66,{angle:-f.seed-el*2,alpha:.95,blend:'source-over',overHero:true});S.draw('crack',ROCK,q.x,y-sz*.45,sz*.7,sz*.6,{angle:f.seed,alpha:.8,blend:'source-over',overHero:true});}
   else{const v=el-f.warn;if(v<1.1){const u=Math.min(1,v/.35),o=1-v/1.1;S.draw('smoke',DUST,q.x,q.y-h*(.2+.45*u),w*2.8*u,w*1.5*u,{alpha:.85*o,blend:'source-over'});S.draw('smoke',DUST,q.x+w*.6*u,q.y-h*(.1+.3*u),w*1.6*u,w*.9*u,{alpha:.7*o,blend:'source-over'});
     for(let i=0;i<6;i++){const a2=f.seed+i*1.05,dd=w*1.3*u;S.draw('smoke',ROCK,q.x+Math.cos(a2)*dd,q.y-h*.25+Math.sin(a2)*dd*.5-h*.55*Math.sin(u*Math.PI),h*.2,h*.17,{angle:a2,alpha:o,blend:'source-over'});}}}break;}
  case'rubble':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.2,(f.life-el)/.6),ROCK=C([20,18,18],[92,84,78]);S.draw('crack',P.ink,q.x,q.y,w*2,w,{squash:.5,alpha:.8*a,blend:'source-over',angle:f.seed});if(SOLID()?.rubble(f.x,f.y,el,f.life,f.R,stoneSeed(f)))break;S.draw('smoke',ROCK,q.x,q.y-h*.2,h*.62,h*.5,{angle:f.seed,alpha:.95*a,blend:'source-over'});S.draw('smoke',P.ink,q.x+h*.05,q.y-h*.16,h*.46,h*.36,{angle:-f.seed,alpha:.9*a,blend:'source-over'});S.draw('glow',P.ink,q.x,q.y,w*1.4,w*.6,{alpha:.4*a,blend:'source-over'});break;}
  case'rad':{if(el>f.life)break;const w=Rv*px(f.x,f.y),a=Math.min(1,el/.6,(f.life-el)/1);S.draw('glow',P.rad,q.x,q.y,w*2,w,{alpha:.5*a});S.draw('ring',P.sick,q.x,q.y,w*2,w,{angle:t*.4,alpha:.55*a});
   for(let i=0;i<8;i++){const a2=f.seed+i*.8,r=w*(.2+.7*((i*53)%8)/8),yy=q.y+Math.sin(a2)*r*.5-((el*h*.6+i*h*.2)%(h*1.2));S.draw('spark',P.rad,q.x+Math.cos(a2)*r,yy,h*.12,h*.05,{angle:-Math.PI/2,alpha:.75*a});}break;}
  default:VB=HB;try{draw2(SX,f,el,q,Rv,t,h);}finally{VB=null;}/* R1476 테마 재해(R1476e: 영웅 몸통 가리개 켬) */
  }});}
 // 영웅에게 붙은 상태이상 모습
 for(const hero of heroes()){const status=statusOf.get(hero);const ks=status?Object.keys(status):[];if(!ks.length)continue;{const q=project(hero.x,hero.y);for(const k of ks){const u=Math.max(0,status[k].until-t);const a=Math.min(1,u/.4);
  if(k==='burn')for(let i=0;i<3;i++)S.draw('flame',P.ember,q.x+(i-1)*h*.18,q.y-h*(.25+.12*i),h*.22,h*(.35+.1*Math.sin(t*12+i)),{alpha:.85*a});
  else if(k==='poison')for(let i=0;i<3;i++)S.draw('orb',P.mustard,q.x+(i-1)*h*.2,q.y-h*(.4+((t*.8+i*.33)%1)*.9),h*.08,h*.08,{alpha:.85*a});
  else if(k==='rad')for(let i=0;i<4;i++)S.draw('spark',P.rad,q.x+(i-1.5)*h*.16,q.y-h*(.3+((t*1.1+i*.25)%1)*1),h*.12,h*.04,{angle:-Math.PI/2,alpha:.85*a});
  else if(k==='chill'){S.draw('glow',P.frost,q.x,q.y-h*.5,h*.8,h*1.1,{alpha:.4*a});S.draw('shard',P.frost,q.x+h*.18,q.y-h*.35,h*.12,h*.3,{alpha:.8*a});}
  else if(k==='bleed')for(let i=0;i<3;i++)S.draw('orb',P.blood,q.x+(i-1)*h*.16,q.y-h*(.9-((t*1.2+i*.33)%1)*.8),h*.06,h*.1,{alpha:.85*a});
  else if(k==='wet')S.draw('orb',P.waterL,q.x+Math.sin(t*3)*h*.15,q.y-h*(.9-((t*1.5)%1)*.8),h*.06,h*.09,{alpha:.8*a});
  else stFx(SX,k,q,h*1.4,t,a);/* R1476i: 받침 원 안의 아이콘 *//* R1476 (R1476g: 1.4배 — 심사에서 상태 표식이 작아 안 읽혔다) */}}}}
// 이 재해 그림(fx)과 이어지지 않은 위험지대(협동 손님이 스냅숏으로 받은 것 등): 예고는 바닥 핏빛 육망성, 터지는 동안은 종류별 빛.
const ZPAL={burn:P.ember,chill:P.frost,wet:P.waterL,poison:P.rot,rad:P.rad,bleed:P.blood,filth:P.muck,plague:P.pus,slip:P.brass};const BARE={magma:P.ember,erupt:P.ember,lava:P.ember,ice:P.frost,poison:P.rot,bomb:P.ember,flood:P.waterL,wisp:P.wisp,nuke:P.ember,radiation:P.rad,tornado:P.ashL,quake:P.ember,storm:P.bruise,rockfall:P.ashL,eclipse:P.bruise,bloodrain:P.blood,filth:P.rot,plague:P.pus,confuse:P.daze,mirage:P.daze,dread:P.blood,timeslip:P.brass,overload:P.volt,brand:P.blood};
function drawBare(h){const S0=SPR();if(!S0||typeof project!=='function')return;const q=project(h.x,h.y),w=(h.radius||1)*px(h.x,h.y),kind=String(h.kind||h.type||'').replace(/^r330-/,''),pal=BARE[kind]||P.blood;stats.bare=(stats.bare||0)+1;
 if(h.r330Zone){if(h.age<h.warning)return;const zp=ZPAL[h.st]||P.blood,v=Math.max(0,Math.min(1,(h.age-h.warning)/Math.max(.2,h.life-h.warning))),fl=.85+.15*Math.sin((h.age||0)*7);S0.draw('glow',zp,q.x,q.y,w*2.3,w*1.15,{alpha:.5*(1-v*.7)*fl,overHero:false});S0.draw('smoke',zp,q.x,q.y-w*.2,w*1.6,w*1.1,{alpha:.35*(1-v),overHero:false});return;}
 if(h.age<h.warning){const u=Math.max(0,Math.min(1,h.age/Math.max(.01,h.warning)));if(THEME_OF[kind]&&THEME_OF[kind]!=='nature'||kind==='erupt'||kind==='lava'){/* R1476: 테마 재해(와 R1476b 화산 폭발)는 바닥 장판 대신 피어오르는 기운으로 예고(협동 손님 화면) */S0.draw('glow',P.ink,q.x,q.y,w*(.6+1.2*u),w*(.3+.6*u),{alpha:.35+.4*u,blend:'source-over',overHero:true});S0.draw('smoke',pal,q.x,q.y-w*.5*u,w*(.5+.6*u),w*(.5+.6*u),{alpha:.35+.45*u,overHero:true});S0.draw('orb',pal,q.x,q.y-w*(.3+.9*((h.age*1.4)%1)),w*.16,w*.16,{alpha:.8,overHero:true});}ground({draw:(n,F,x,y,ww,hh,o={})=>S0.draw(n,F,x,y,ww,hh,{overHero:true,...o})},P.blood,q,w,.45+.55*u,(h.age||0)*.6);}
 else{const v=Math.max(0,Math.min(1,(h.age-h.warning)/Math.max(.2,h.life-h.warning)));S0.draw('glow',pal,q.x,q.y,w*2.2,w*1.1,{alpha:.55*(1-v),overHero:true});S0.draw('ring',pal,q.x,q.y,w*2,w,{alpha:.6*(1-v),overHero:true});}}
function install(){
 if(typeof moveActor==='function'){const base=moveActor;moveActor=function(a,dx,dy,...r){if(on&&a){const who=a===player?actorNow():a,m=slowMul(who);if(m<1){dx*=m;dy*=m;}if(a===player){const b=bend(who,dx,dy);dx=b[0];dy=b[1];}/* R1476: 혼란(호스트가 굴리는 동료)·심신불안 */}return base.apply(this,[a,dx,dy,...r]);};}
 /* R1476: 테마 재해에 실제로 맞았을 때만 상태이상(엔진이 맞은 직후 무적을 주므로 맞는 순간 hurt 에서 본다). 공명 방어 중이거나 막히면 붙지 않는다 */
 if(typeof hurt==='function'){const base=hurt;hurt=function(d,src,...r){let a=null,hp0=0,g=false,st=null;try{if(on&&src&&src.r330&&src.afflict&&ST[src.afflict]){st=src.afflict;a=actorNow();hp0=a?Number(a.hp)||0:0;g=!!(a&&a.guard);}}catch(err){fail(err);}
  const res=base.apply(this,[d,src,...r]);if(st)try{if(a&&!g&&a.hp>0&&(res==='hit'||res==='revived'||a.hp<hp0-1e-6)){const m=afSrc.get(src);giveStatus(a,st,m?m.D:Math.max(1,Number(src.damage)||1),m?m.e:undefined);stats.afflicted=(stats.afflicted||0)+1;}}catch(err){fail(err);}return res;};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='r330-fx'){try{drawAll();}catch(err){fail(err);}return;}return base.apply(this,[e,...a]);};}
 if(typeof drawHazard==='function'){const base=drawHazard;drawHazard=function(h,...a){if(h&&h.r330&&SPR()){if(h.r330Zone&&!guest()){const zf=zoneFx.get(h);if(zf&&fx.includes(zf))return;/* 호스트는 자기 fx 로 이미 그린다 — 그 그림이 개수 제한으로 밀려났으면 아래 drawBare 로 대신(Codex 리뷰) */try{drawBare(h);}catch(err){fail(err);}return;}/* 칠한 스프라이트를 끈 설정(r106.fxsprites)이면 원래 위험지대 그림으로 — 보이지 않는 피해 방지(Codex 리뷰) */if(fx.some(f=>f.h===h||f.hs&&f.hs.includes(h)))return;try{drawBare(h);}catch(err){fail(err);}return;}return base.apply(this,[h,...a]);};}
 if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=async function(...a){purge(true);const r=await base.apply(this,a);try{purge(true);}catch(e){fail(e);}return r;};}
 if(typeof tick==='function'){const base=tick;let last=null;tick=function(...a){flipIn();/* R1476 혼란: 이 틱 동안만 조작을 뒤집는다 */let r;try{r=base.apply(this,a);}finally{flipOut();}try{const t=T(),dt=last==null?0:Math.max(0,Math.min(.1,t-last));last=t;tickAll(dt);}catch(e){fail(e);}return r;};}
 return true;}
const installed=(()=>{try{return install();}catch(e){fail(e);return false;}})();
/* 사몽 감속(samong-r75 shiftFrame)은 엔진 위험지대 나이만 늦춘다 — 재해의 대기열·그림·영역 시계도 같은 시전자의 감속분만큼 함께 민다(Codex 리뷰) */
function clockHook(e,move){if(!e||typeof move!=='function')return;const mine=src=>!!src&&src.e===e;move(e,['r330Next']);
 for(const q of queue)if(mine(q.src))move(q,['at']);
 for(const f of fx)if(mine(f.src)||f.e===e){move(f,['t0','launch']);if(f.lock!=null)move(f,['lock']);}
 for(const z of zones)if(mine(z.src))move(z,['start','end']);}
try{const L=window.__STORYWORLD_ENEMY_CLOCKS_R75__=window.__STORYWORLD_ENEMY_CLOCKS_R75__||[];if(Array.isArray(L)&&!L.includes(clockHook))L.push(clockHook);}catch(err){fail(err);}
function set(v){on=v!==false;try{localStorage.setItem(KEY,on?'1':'0');}catch(_){}return on;}
/* 공명방어 정화(R137 guardCleanse)가 재해 상태이상도 지우게 — Codex 리뷰 */
function clearStatus(a){const st=a&&statusOf.get(a);if(!st)return 0;const n=Object.keys(st).length;statusOf.delete(a);stats.cleansed=(stats.cleansed||0)+n;return n;}
if(typeof guardStart==='function'){const gBase=guardStart;guardStart=function(...a){const was=typeof player!=='undefined'&&!!player?.guard,r=gBase.apply(this,a);try{const pr=window.__STORYWORLD_COMBAT_R137__?.prefs?.();if((!pr||pr.guardCleanse!==false)&&typeof player!=='undefined'&&player&&player.guard&&!was)clearStatus(player);}catch(err){fail(err);}return r;};}
window.__STORYWORLD_DISASTER_R330__=Object.freeze({clearStatus,clockHook,revision:REV,installed,KINDS:KINDS.slice(),NAME:{...NAME},set,kindOf:e=>kindOf(e),
 THEMES:Object.freeze(Object.fromEntries(Object.entries(THEMES).map(([k,v])=>[k,Object.freeze({name:v.name,kinds:Object.freeze(v.kinds.slice())})]))),themeOf:e=>themeOf(e),themesOf:e=>themesOf(e),themed:e=>themedOf(e),label:k=>label(k),
 themes:v=>{if(v!==undefined){themesOn=v!==false;try{localStorage.setItem('storyworld.r1476.themes',themesOn?'1':'0');}catch(_){}}return themesOn;},give:(st,D,a)=>{const who=a||(typeof player==='object'?player:null);if(ST[st]&&who)giveStatus(who,st,D||10);},statusOf:a=>Object.keys(statusOf.get(a)||{}).filter(k=>has(a,k)),

 cast:(e,k)=>{if(k&&GO[k]){cast(e,k);return;}cast(e);},prep:k=>{prep(k);return bakeQ.length;},secondOf:e=>secondOf(e),omen:()=>omenNow(),surge:v=>{if(v!==undefined){surge=v!==false;try{localStorage.setItem('storyworld.r1468.surge',surge?'1':'0');}catch(_){}}return surge;},
 status:()=>Object.fromEntries(Object.entries(statusOf.get(player)||{}).map(([k,v])=>[k,{name:ST[k].name,left:+Math.max(0,v.until-T()).toFixed(2)}])),
 lights:()=>{const t=T();return fx.filter(f=>f.k==='blaze'&&t>=f.t0&&t-f.t0<f.life||f.k==='meteor'&&t-f.t0>f.warn&&t-f.t0<f.warn+1.5||f.k==='bomb'&&t-f.t0>f.warn&&t-f.t0<f.warn+.8||f.k==='volcano'&&t-f.t0>f.warn*.4&&t-f.t0<f.life-.6||f.k==='lavabomb'&&t-f.t0>f.warn&&t-f.t0<f.life).map(f=>({x:f.x,y:f.y,r:3,fire:true}));},
 inspect:()=>({revision:REV,on,installed,stats:{...stats,byKind:{...stats.byKind}},fx:fx.length,fxBy:fx.reduce((m,f)=>(m[f.k]=(m[f.k]||0)+1,m),{}),queued:queue.length,zones:zones.length,status:Object.keys(statusOf.get(player)||{}),themes:themesOn,guest:guest(),paint:{baked:[...baked].filter(e=>e[1]&&e[0][0]!=='~').map(e=>e[0]),tinted:[...baked].filter(e=>e[1]&&e[0][0]==='~').map(e=>e[0].slice(1)),failed:[...baked].filter(e=>!e[1]).map(e=>e[0]),queue:bakeQ.length},lastError})});
})();
