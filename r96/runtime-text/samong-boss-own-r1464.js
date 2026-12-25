// R1464 사몽 보스가 빌린 그림·빌린 스킬 대신 제 것을 쓰게 — 사용자 2026-12-10 07:50Z "보스가 왜 다른그림으로 나와?" → "당연하지",
//  07:51Z "서사에맞는 고유 프레임애니메이션 이펙트스킬도 사용해야해", "사몽역행 미카엘라엔딩까지 다".
//  전수(헤드리스, qa/r1464/boss-census.mjs, 18명 32자리): 사몽 보스는 이야기 몹 틀(donor)을 이름만 바꿔 쓴다.
//   · 재판관·백색 사수: 전용 R380 시트가 대면 구역(RC-3·RE-3)에만 걸려 같은 장 다른 구역에서는 R161 검은 꼭두각시로 나옴.
//   · 상대 초인: R380 네모 머리 임시 로봇이 Dots CX-0156SP(팔뚝 블레이드·부유 포구, R1177b) 시트를 가림.
//   · 일곱 번째 나팔: 전용 그림 없음(꼭두각시)(첫 번째 나팔은 12-10 Dots 도착 → R1452-23 r2 표, OWN_R1377), 검은 고리 보스: 같은 이름 일반 몹 그림 → Dots 요청(SW-2D-R1464), PENDING.
//   · 스킬: 모든 사몽 보스가 원본 몹 id(nativeId)로 R1346·R1358 표를 찾아 그 몹의 고유 스킬(예: 상대 초인 = u203-mid 기억 깔때기)을 빌려 씀.
//  ① 그림: 재판관·백색 사수는 그 장 어디서든 제 R380 시트(좌우 짝 포함). 시트를 아직 못 읽은 순간에도 원본 틀(남의 그림)을 내지 않는다(8게임초까지).
//     상대 초인은 R161 이 Dots CX-0156SP 시트로 그리게 한다(puppetRule). R1098 미카엘라 첫 순간도 같은 원칙(이 파일 michaelaFrame).
//  ② 스킬: 사몽 보스는 e.r1346Id='sm1464:<이름>' 으로 R1346 표를 찾는다(boss-identity-r1346.js idOf 한 줄). 보스마다 서사에 맞춘 (모양, 프레임 시트) 하나.
//     시트는 Dots 전용 시트(SW-FX-R1464)가 오기 전까지 저장소의 공용 Dots 프레임 시트(R411·R438·R431·R1352 D05·R100 sig-slash) 임시본 — 다른 보스 전용 시트(r1358)는 쓰지 않는다.
//     DOTS 표에 경로를 넣으면 그 보스만 정식 시트로 바뀐다. 바닥 예고·도형 투사체 없음(R1346 틀 그대로), 낙인(R1358)·공용 운석은 다른 보스와 같다.
//  ③ 상대 초인(S-06 DYS-03 원문): 고유 스킬 = 팔뚝 고주파 진동 블레이드(보스→영웅 직선 베기). 쓰러질 때 '왼쪽 흉부 보조 동력관 단검' 마무리
//     (가슴 왼쪽에 단검 찌르기 칸 → 불꽃 튐, 0.9초, 피 없음 15세). 마무리 그림도 Dots 시트 전까지 D05 임시본.
//  끄기: localStorage['storyworld.r1464.samongBoss']='{"on":false}'.
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__)return;
const REV='R1464-samong-boss-own-1',KEY='storyworld.r1464.samongBoss';
let prefs={on:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const G=k=>{try{return Function('return typeof '+k+'!=="undefined"?'+k+':undefined')();}catch(_){return undefined;}};
const T=()=>{const t=G('time');return typeof t==='number'&&Number.isFinite(t)?t:0;};
const stats={tagged:0,ownFrames:0,waits:0,finishers:0,draws:0,errors:0};let lastError=null,lastFinisher=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
// ---- 보스 표: 이름 → 고유 스킬(모양, 시트, 서사 근거). 같은 이름은 어느 장·구역이든 같은 스킬 ----
const B='boss-',V='sm1464-';
const SKILL=Object.freeze({
 '코어 아래의 검은 뿌리':{shape:'line',sheet:B+'tentacle-bind',why:'P 코어 아래 검은 뿌리가 바닥을 뚫고 일직선으로 찌름'},
 '봉합부인':{shape:'spiral',sheet:'enemy-curse-brand',why:'S-01 꿰맨 장미 — 실 바늘이 영웅 둘레를 감아 들어오며 꿰맴'},
 '순찰자':{shape:'chase',sheet:B+'infection-mark',why:'S-02·RA 똑같은 발소리가 영웅 발자국을 따라옴'},
 '검은 고리':{shape:'orbit',sheet:B+'gravity-well',why:'S-03 쓰러진 몸을 다시 일으키는 주술 태엽 고리가 한 바퀴 돎'},
 '강재헌':{shape:'expand',sheet:B+'corpse-explosion',why:'S-04 13층 — 훔친 감정이 해일처럼 되밀려 퍼짐'},
 '교주의 인장':{shape:'cross',sheet:'black-burst',why:'S-05 교주의 검은 도장이 십자로 덧찍힘'},
 '상대 초인':{shape:'line',sheet:V+'vibro-blade',why:'S-06 DYS-03 팔뚝에서 뻗은 고주파 진동 블레이드 베기'},
 '검은 명령선':{shape:'zigzag',sheet:B+'lightning-strike',why:'S-06 검은 명령 신호선이 꺾이며 영웅까지 내리침'},
 '페르소나':{shape:'zigzag',sheet:'black-flare',why:'S-07 내 얼굴을 쓴 자 — 거울 분신이 엇갈려 덮침'},
 '총지배인':{shape:'wall',sheet:B+'ground-fissure',why:'RB 어느 길을 골라도 그의 이익으로 닫히는 선택지 벽'},
 '백색 손님':{shape:'ring',sheet:'enemy-cold-wave',why:'RB-6 흰 군복 장교의 박수 — 만찬 식탁 둘레가 하얗게 얼어붙음'},
 '재판관':{shape:'rain',sheet:V+'gavel-stone',why:'RC 의사봉 망치 — 바닥이 접히고 종이칼이 폭우처럼'},
 '종이 왕':{shape:'wall',sheet:B+'bone-spikes',why:'RC-6 종이 왕국의 날 선 종이 성벽'},
 '첫 번째 나팔':{shape:'expand',sheet:B+'lightning-strike',why:'RD 수업 종·코드 블루·열차 안내가 겹친 나팔 소리가 번져 나감'},
 '백색 사수':{shape:'chase',sheet:B+'meteor',why:'RE 승전식 — 대구경 철갑 저격탄이 발 디딘 자리를 따라 박힘'},
 '스토리텔러':{shape:'rain',sheet:'enemy-poison-mist',why:'RF·RG-3 빈 얼굴의 선생님 — 원고 잉크 안개가 흩뿌려짐'},
 '일곱 번째 나팔':{shape:'spiral',sheet:B+'gravity-well',why:'RG 여백의 전쟁 — 나팔 주둥이가 본명을 빨아들임'},
 '미카엘라':{shape:'spiral'/* QA 10차(12-11): 보스 둘레 orbit 은 판석이 벽 위에 겹쳐 영웅을 노리는 게 안 읽힘 → 영웅 둘레를 조여 오는 나선 */,sheet:B+'tentacle-bind',why:'M 마지막에 남은 사람 — 상담실로 밀려온 성벽이 영웅 둘레를 돌며 조여 옴'}});
// R1643: 보스전 연출(boss-stage-r1641)이 쏘기 .7초 전에 머리 위에 띄우는 짧은 이름. why 는 설명글이라 화면에 내지 않는다.
const LABEL=Object.freeze({'코어 아래의 검은 뿌리':'솟는 뿌리','봉합부인':'꿰매는 바늘','순찰자':'뒤따르는 발소리','검은 고리':'되감는 고리','강재헌':'되밀리는 감정','교주의 인장':'덧찍는 도장','상대 초인':'진동 블레이드','검은 명령선':'꺾이는 명령선','페르소나':'거울 분신','총지배인':'선택지의 벽','백색 손님':'얼어붙은 박수','재판관':'의사봉','종이 왕':'종이 성벽','첫 번째 나팔':'겹친 나팔 소리','백색 사수':'철갑 저격탄','스토리텔러':'잉크 안개','일곱 번째 나팔':'이름을 빠는 나팔','미카엘라':'조여 오는 성벽'});
// Dots 전용 스킬 시트(SW-FX-R1464)가 오면 이름 → {path,cell,n,fps,py,scale} 를 넣는다. 들어온 보스만 정식 시트로 바뀐다.
const DOTS=new Proxy({},{get:(_,n)=>{const X=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;return X&&X.fx?X.fx[n]:undefined;}});// Dots SW-R1464 전용 스킬 fx24(samong-boss-dots-r1464-data.js, 12-10 10:16Z 1차 4종)
const PENDING=Object.freeze([]);// 전용 2D 몸 그림 Dots 대기(SW-2D-R1464) — 12-10 10:16Z 4종 모두 도착
const OWN_R380=Object.freeze({'재판관':'reverse-m089-v4-right','백색 사수':'reverse-m093-v1-right'});
const PUPPET_DOTS=new Set([]);// (12-10 10:16Z 전) 상대 초인 = R161 S-06 Dots CX-0156SP 시트 → 이제 Dots SW-R1464 B1 전용 몸(R1377 '@samongboss:')
const PRE=/^(?:(?:보스격|보스|중간보스|준보스)\s*·\s*)+/;
const nameOf=e=>String(e?.name||'').replace(PRE,'').replace(/\s*·\s*짙은 형상$/,'').trim();
function bossName(e){if(!prefs.on||!e||!e.boss||!String(e.id||'').startsWith('sm103:')||!e.samongR103)return null;const n=nameOf(e);return SKILL[n]?n:null;}
// ---- ① 그림 ----
// R1377 전용 그림(총지배인 = 새빛호텔 총지배인 본인 R1395 시트)으로 그리는 보스는 꼭두각시로 덮지 않는다(시트 읽는 첫 순간 검은 꼭두각시가 번쩍이던 것)
const OWN_R1377=new Set(['총지배인','첫 번째 나팔','상대 초인','일곱 번째 나팔','검은 고리']);// R1377·R1452 표의 제 시트(첫 번째 나팔 = Dots SAMONG9 S2 원화 + R1452-23 r2, 12-10 사용자)
// R161 이 Dots 칠한 시트로 그리는 보스의 필터(밝기·대비·채도만 — 기록기 안전). 큰 꼭두각시 기본(brightness .82)보다 밝고 또렷하게: 바닥과 실루엣 분리.
const LIT='saturate(.95) contrast(1.16) brightness(1.04)';
function filterFor(e){const n=bossName(e);return n&&PUPPET_DOTS.has(n)?LIT:null;}
/* 원본 틀(c104-mid)이 몸 그림을 안 그려 R1377 이 바꿔 낄 몸 명령이 없음 → 엔진에 Dots 몸 시트 대기 칸을 자리 몸으로 넘기고 R1377 이 그 칸을 동작 칸으로 바꾼다.
   (꼭두각시 길로 두면 R161 의 붉은 발밑 기운·어둡게·죽음 칸이 따라옴 — 헤드리스 12-10 RG-1 4/71 장면) */
const HOST_SHEET={'일곱 번째 나팔':'@samongboss:일곱 번째 나팔'};
function hostEntry(n){const k=HOST_SHEET[n];if(!k)return null;const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.[k],S=D?.sheets?.idle_side;if(!S)return null;
 const c=D.cell||512,fe=Math.max(...(S.feet||[D.foot||488]));return {id:'r1464-host:'+n,kind:'strip',path:S.path,cell:[c,c],cols:S.n,pivot:[D.cx||c/2,fe],visibleHeight:D.vis||300,move:[...Array(S.n).keys()],attack:[0],idle:[0],facing:'right'};}
function puppetRule(e){const n=bossName(e);if(!n)return undefined;if(PUPPET_DOTS.has(n))return true;if(OWN_R380[n]||OWN_R1377.has(n))return false;return undefined;}
let idx=null;
try{if(typeof fetch==='function')fetch('assets/r380/mobs/index.json').then(r=>r.json()).then(j=>{idx=new Map((j.mobs||[]).map(m=>[m.id,m]));}).catch(fail);}catch(e){fail(e);}
const asked=new Map();function want(p){const t=Date.now();if(t-(asked.get(p)||0)<1500)return;asked.set(p,t);try{const en=G('ensureImages');if(typeof en==='function')Promise.resolve(en([p])).catch(()=>{});}catch(_){}}
const ready=p=>{try{const r=G('readyImage')?.(p);return !!(r&&r.image&&(r.image.naturalWidth||r.image.width)>0);}catch(_){return false;}};
const WAIT=8;// 시트를 못 읽은 채 이만큼(게임초) 지나면 예전처럼 원본 틀
/* 고유 스킬 시전 자세(Dots SW-R1464 cast_side6): R1377 표가 있는 보스는 R1377 이 cast_side 로 바꿔 낀다. 표 없이 제 R380 그림으로 그리는 보스(검은 뿌리·봉합부인·순찰자)는
   R1346 시전 시각(e.r1346CastT)부터 n/fps 초 동안 여기서 그 칸을 넘긴다(몸 키 = 시전 시트의 몸 키, 발 = 칸마다 발 줄). 맞는 중엔 피격 그림 우선. */
const CAST=new Proxy({},{get:(_,n)=>{const X=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__;return X&&X.cast?X.cast[n]:undefined;}});
function hasR1377(n){const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies;return !!(D&&(D['@samongboss:'+n]||D['@samong:'+n]));}
function castFrame(e,n,A,b){const C=CAST[n];if(!C||!C.path||e.r1346CastT==null||e.hitTimer>0||!(e.hp>0)||hasR1377(n))return null;if(C.when&&!String(b&&b.path||'').includes(C.when))return null;/* S9 페르소나: 환도 얼굴 시전 자세만 — 다른 얼굴은 제 그림 */const fps=C.fps||10,t=T()-e.r1346CastT;if(!(t>=0)||t>=C.n/fps)return null;
 if(!ready(C.path)){want(C.path);return null;}const k=Math.min(C.n-1,Math.floor(t*fps)),c=C.cell||512,fy=C.feet&&C.feet[k]>0?C.feet[k]:488;
 return A.frameOf(e,{id:'r1464-cast:'+n,kind:'strip',path:C.path,cell:[c,c],cols:C.n,pivot:[c/2,fy],visibleHeight:C.vis||300,move:[k],attack:[k],idle:[k],facing:C.facing==='left'?'left':'right'},'r1464-cast:'+n);}/* 시트 얼굴 방향(S3 r2 는 왼쪽) — 좌우는 R380 frameOf 가 R444 로 정함 */
function ownFrame(e,base){const n=bossName(e),A=window.__STORYWORLD_APPROVED_MOBS_R380__;if(n&&A?.frameOf){const cf=castFrame(e,n,A,base);if(cf)return cf;}const H=n&&HOST_SHEET[n]?hostEntry(n):null;const id=H?H.id:n&&OWN_R380[n];if(!id||!A?.frameOf||!H&&!idx)return base;let m=H||idx.get(id);if(!m)return base;
 if(m.twin&&typeof A.faceLeft==='function'&&A.faceLeft(e)!==(m.facing==='left')){const t=idx.get(m.twin);if(t){if(ready(t.path))m=t;else want(t.path);}}
 if(!ready(m.path)){want(m.path);stats.waits++;const now=T();if(e.r1464Wait==null)e.r1464Wait=now;if(now-e.r1464Wait>WAIT)return base;}
 stats.ownFrames++;return A.frameOf(e,m,id);}
// R1098 미카엘라: 시트를 못 읽은 순간 R1098 은 원본 틀(시간의 숲 대행자 kair-great-03 그림)을 넘긴다 → 그 순간에도 미카엘라 칸을 넘긴다(엔진은 안 읽힌 그림을 안 그림). 8게임초 넘으면 예전처럼.
function michaelaFrame(e,b){const F=window.__STORYWORLD_SAMONG_FACE_R1098__,A=window.__STORYWORLD_APPROVED_MOBS_R380__;if(!prefs.on||!F?.covers?.(e)||!F.MICH||!A?.frameOf)return b;const M=F.MICH;if(b&&b.path===M.path)return b;
 if(ready(M.path))return b;want(M.path);stats.waits++;const now=T();if(e.r1464Wait==null)e.r1464Wait=now;if(now-e.r1464Wait>WAIT)return b;const f=A.frameOf(e,M,M.id);return f&&f.assetFrame?f:b;}
let mine=null,installs=0;
function install(){const S=window.__STORYWORLD_STORY_COMBAT_R54__;if(!S||typeof S.frameFor!=='function')return false;if(mine&&S.frameFor===mine)return true;if(installs>60)return false;
 const inner=S.frameFor;mine=function(e,f){const b=inner.call(this,e,f);try{return michaelaFrame(e,ownFrame(e,b));}catch(err){fail(err);return b;}};
 window.__STORYWORLD_STORY_COMBAT_R54__=Object.freeze({...S,__r1464:true,frameFor:mine});/* R2089: 이 감싸기 바로 안쪽에 무엇이 있는지 적어 둔다 → 짝이 '바로 위에 있는 것이 나를 밀어낸 남이 아니라 늘 바깥에 서는 짝'임을 알고 다시 감싸지 않는다(서로 번갈아 60겹까지 자라던 것) */(window.__STORYWORLD_WRAP_OVER_R2089__||(window.__STORYWORLD_WRAP_OVER_R2089__=new WeakMap())).set(mine,inner);installs++;return true;}
// ---- ② 스킬 ----
const SH={[V+'vibro-blade']:{path:'assets/r100/sig-slash-teal.webp',cell:160,n:12,fps:16,py:80,scale:1.5,bright:1.25,ink:.55}/* QA 12-10: D05 베기는 작고 흐린 베이지 → 청록 고주파 칼날 호(R100 공용 시트)+먹 테두리 */,
 [V+'gavel-stone']:{path:'assets/r1352/SW-R1352-D05_melee_hit_stone_12f.png',cell:256,n:12,fps:16,py:200,scale:1.2}};
let registered=false;
function registerAll(){const I=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!I||typeof I.register!=='function'||registered)return registered;
 for(const [k,v] of Object.entries(SH))try{I.addSheet?.(k,v);}catch(e){fail(e);}
 for(const [n,s] of Object.entries(SKILL)){let sheet=s.sheet;const d=DOTS[n];if(d&&d.path){const k=V+'dots-'+n;try{I.addSheet?.(k,d);sheet=k;}catch(e){fail(e);}}
  I.register('sm1464:'+n,{own:false,sig:{shape:s.shape,sheet,why:s.why,label:LABEL[n]}});}
 registered=true;return true;}
// ---- ③ 상대 초인 동력관 단검 마무리 ----
const FIN={stab:{path:'assets/r100/sig-slash-pale.webp',cell:160,n:12,fps:18},spark:{path:'assets/r100/sig-hit-gold.webp',cell:160,n:12,fps:14,delay:.22}/* QA 12-10: D05 작은 불꽃은 화면에서 안 읽힘 → 금빛 방전 터짐(동력관 단락) */};
const LIFE=.9;let fins=[];const watched=new Set();
function img(p){try{const r=G('readyImage')?.(p);if(r?.image)return r.image;}catch(_){}want(p);return null;}
function unit(x,y){const pr=G('project');if(typeof pr!=='function')return 34;const a=pr(x,y),b=pr(x+1,y),c=pr(x,y+1);return Math.max(Math.hypot(b.x-a.x,b.y-a.y),Math.hypot(c.x-a.x,c.y-a.y))*1.25;}
function finisher(e){if(e.r1464Fin)return;e.r1464Fin=true;stats.finishers++;const p=G('player');lastFinisher={name:nameOf(e),t:T(),x:+e.x.toFixed(2),y:+e.y.toFixed(2)};
 fins.push({x:e.x,y:e.y,t0:T(),left:p?p.x<e.x:true});arm();
 try{const fx=G('effects');if(Array.isArray(fx))fx.push({type:'text',x:e.x,y:e.y-1.6,text:'보조 동력관',color:'#ffd9b0',age:0,life:1.1});}catch(_){}}
function sheetCell(sh,f,x,y,w,alpha,mirror){const c=G('ctx'),im=img(sh.path);if(!c||!im||!(f>=0&&f<sh.n))return;const was=c.globalAlpha,wf=c.filter;c.globalAlpha=alpha;c.filter='brightness(1.5) saturate(1.25)';
 try{if(mirror&&typeof c.save==='function'){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(im,f*sh.cell,0,sh.cell,sh.cell,-w/2,-w/2,w,w);c.restore();}else c.drawImage(im,f*sh.cell,0,sh.cell,sh.cell,x-w/2,y-w/2,w,w);}finally{c.globalAlpha=was;c.filter=wf;}stats.draws++;}
function drawFins(){const c=G('ctx'),pr=G('project');if(!c||typeof pr!=='function')return;const now=T();
 for(const F of fins){const a=now-F.t0;if(a<0||a>LIFE)continue;const q=pr(F.x,F.y),U=unit(F.x,F.y),sd=F.left?-1:1,cx=q.x+sd*U*.16,cy=q.y-U*1.15,ox=cx+sd*U*.42;/* 가슴 왼쪽(영웅 쪽) 동력관. 불꽃은 몸 밖으로 뿜어(몸 위 겹침 0.3 규칙에 안 묻히게) — QA 12-10 마무리가 거의 안 읽힘 */
  /* R1369 규칙: 적중 그림은 주인 id 를 처음 본 때부터 .1초 ≤.6 → .25. 칼끝 찌름·불꽃 두 번을 각각 다른 적중(주인 id)으로 그려 저마다 첫 순간이 또렷하게 — 몸 상자 40% 가림 감쇠도 피하려 몸 옆(영웅 쪽)에 */
  const part=(k,fn)=>{if(typeof c.scope==='function')c.scope({id:'r1464:fin:'+k+':'+F.t0,kind:'effect',x:F.x,y:F.y,groundAligned:false,enemy:true,ownerType:'enemy'},fn);else fn();};
  const f1=2+Math.floor(a*FIN.stab.fps);if(f1<FIN.stab.n)part('stab',()=>sheetCell(FIN.stab,f1,cx+sd*U*.3,cy,U*2.6,1,!F.left));/* 첫 두 칸은 작은 획 → 2칸부터 */
  const a2=a-FIN.spark.delay,f2=Math.floor(a2*FIN.spark.fps);if(a2>=0&&f2<FIN.spark.n)part('spark1',()=>sheetCell(FIN.spark,f2,ox,cy,U*3.1,1,false));
  const a3=a2-.16,f3=Math.floor(a3*FIN.spark.fps);if(a3>=0&&f3<FIN.spark.n)part('spark2',()=>sheetCell(FIN.spark,f3,ox+sd*U*.5,cy-U*.35,U*2,1,true));}}
const SENT={type:'r1464-fx',x:0,y:0,age:0,life:Infinity};
function arm(){try{const fx=G('effects');if(Array.isArray(fx)&&!fx.includes(SENT)){SENT.age=0;fx.push(SENT);}}catch(_){}}
// ---- 매 틱 ----
let lastRoom=null;
function step(){if(!prefs.on)return;registerAll();install();const r=G('room');if(!r)return;if(r!==lastRoom){lastRoom=r;watched.clear();fins=[];}
 for(const e of r.enemies||[]){const n=bossName(e);if(!n)continue;if(e.r1346Id!=='sm1464:'+n){e.r1346Id='sm1464:'+n;stats.tagged++;}
  if(n==='상대 초인'){if(e.hp>0){if(!e.spawnState||e.spawnState==='active')watched.add(e);}else if(watched.has(e)){watched.delete(e);finisher(e);}}}
 for(const e of [...watched])if(!(r.enemies||[]).includes(e)){watched.delete(e);if(!(e.hp>0))finisher(e);}
 const now=T();fins=fins.filter(F=>now-F.t0<=LIFE+.1);if(fins.length)arm();}
const DE=G('drawEffect');if(typeof DE==='function'){const base=DE;try{Function('f','drawEffect=f')(function(fx,...a){if(fx&&fx.type==='r1464-fx'){try{if(prefs.on)drawFins();}catch(err){fail(err);}return;}return base.apply(this,[fx,...a]);});}catch(err){fail(err);}}
const TK=G('tick');if(typeof TK==='function'){const base=TK;try{Function('f','tick=f')(function(...a){const r=base.apply(this,a);try{step();}catch(err){fail(err);}return r;});}catch(err){fail(err);}}
let tries=0;(function arm0(){try{registerAll();install();}catch(e){fail(e);}if(++tries<80&&typeof setTimeout==='function')setTimeout(arm0,250);})();
function set(v){prefs={...prefs,...(v&&typeof v==='object'?v:{on:v!==false})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__=Object.freeze({revision:REV,set,SKILL,DOTS,pending:PENDING,OWN_R380,bossName,puppetRule,filterFor,ownFrame,
 registerAll,inspect:()=>({revision:REV,prefs:{...prefs},...stats,registered,idx:!!idx,lastFinisher,lastError})});
})();
