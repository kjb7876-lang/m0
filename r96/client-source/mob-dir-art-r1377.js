// R1377 2D 몹·보스 상·하·옆 공격·이동 그림 — 사용자 2026-11-27 "2d몹들 상하옆(좌우반전)공격이동모션 크기및 동작일관성있게 어색함없게 닷츠랑상호작용해서 전수조사해서 적용 … 특히일관성부분".
//  전수조사(qa/r1377/census.mjs, 95지역): 2D 몸 272종 가운데 위·아래 공격 전용 그림은 없고(옆 그림을 그대로 씀), 위·아래 걷기는 R974·R1018 표 49종만.
//  Dots SW-2D-R1377 시트(512칸, 발 488, 같은 몹은 한 축척)를 표(mob-dir-art-r1377-data.js)로 받아
//  · 공격: 영웅이 화면에서 위·아래에 있으면(세로가 가로의 1.25배 넘음) atk_up/atk_down, 아니면 atk_side(영웅 쪽을 봄). 방향은 한 번 휘두르는 동안 고정.
//    칸은 공격 진행도로 고른다: 준비(windup) → 치기(가운데 칸, active) → 회수(recovery). 판정·피해·시간은 그대로(그림만).
//  · 걷기: 화면 진행 방향(R974 와 같은 1.25/.8 문턱)으로 walk_up/down/side, 칸은 걸은 거리로 넘긴다(미끄러짐 없음). 옆은 가는 쪽으로 뒤집는다.
//  · 대기·피격: 표에 idle_side/hit_side 가 있을 때만.
//  · 크기·발: 그 몹이 마지막으로 서 있던 엔진 대기 그림(표의 idle, 경로·칸이 같을 때)의 몸통 키·발 줄·가운데를 화면 한 칸 길이로 나눠 기억해 두고,
//    시트를 같은 몸통 키·같은 발 줄·같은 가운데에 놓는다(다른 덧씌우기가 키운 크기·화면 배율을 그대로 따른다). 대기를 아직 못 봤으면 바꾸지 않는다(크기 짐작 금지).
//  · R974 가 맨 바깥 drawEnemy 감싸기에서 moveArt 다음에 post() 를 부른다(감싸기를 새로 만들지 않음 — R1344 핑퐁 방지).
//  끄기: localStorage['storyworld.r1377.dirArt']='{"on":false}'. 점검: window.__STORYWORLD_MOB_DIR_ART_R1377__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_MOB_DIR_ART_R1377__)return;
const REV='R1377-dir-art-4',KEY='storyworld.r1377.dirArt';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={posts:0,swapped:0,atk:0,walk:0,idle:0,hit:0,noRef:0,waiting:0,errors:0};let last=null,lastError=null;
const DATA=()=>window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies||{};
/* R1435(사용자 2026-12-07 "모든 2d몹들 모션및방향전환등에서 크기나 굵기가 오차가 심해지는거 개선"): 기준 크기 고정.
   전수(qa/r1435/census.mjs): 새 그림 몹(anyRef)은 서 있는 동안 엔진 옛 대기 그림의 칸마다 다른 알파 키·발 줄을 프레임마다 8% 씩 따라 배워, 대기·피격 때 몸이 3~18% 출렁이고
   걷기·공격으로 넘어가는 순간의 값에 굳었다(멈출 때마다 다른 크기). → 서 있는 표본의 중앙값을 0.6초 뒤 굳히고(lock), 엔진이 몸을 실제로 5% 넘게 키운 게 1.2초 넘게 이어질 때만 그 비율로 따라간다.
   같은 몹(같은 표·엔진 id·이름 줄기)은 처음 굳힌 값을 같이 쓴다(TYPE) — 쫓아오기만 해 아직 서 본 적 없는 몹도 임시 기준(걷기 그림 키) 대신 그 크기라 처음 설 때 튀지 않는다. 15% 넘게 다른 변종은 제 크기.
   끄기: localStorage['storyworld.r1435.mobUniform']='{"on":false}' (예전 따라 배우기로) */
const KEY35='storyworld.r1435.mobUniform';let u35=true;try{const q=JSON.parse(localStorage.getItem(KEY35)||'null');if(q&&q.on===false)u35=false;}catch(_){}
const TYPE=new Map(),DID=new WeakMap(),s35={locks:0,relocks:0,shared:0,adopted:0};let did35=0;
/* 표본 대푯값: 위·아래 10% 를 뺀 평균 — 대기 칸이 몇 장뿐이라(서로 다른 키 3~4가지) 중앙값은 칸 수가 엇비슷할 때 이 값 저 값으로 튄다 */
const med35=a=>{const q=a.filter(Number.isFinite).sort((x,y)=>x-y);if(!q.length)return NaN;const k=q.length>=10?Math.floor(q.length*.1):0;let t=0;for(let i=k;i<q.length-k;i++)t+=q[i];return t/(q.length-2*k);};
/* 같은 몹 열쇠 = 표 열쇠(+표 몸 키) | 엔진 id | 보스·중간보스 | 이름 줄기(끝 번호 뗌). 세션이 바뀌어도 같다 */
function typeKey(e,D){let d=DID.get(D);if(!d){const A=DATA();for(const k in A)if(A[k]&&!DID.has(A[k]))DID.set(A[k],k+'~'+(A[k].vis||0));d=DID.get(D);if(!d)DID.set(D,d='?'+(++did35));}
 return d+'|'+String(e.nativeId||'')+'|'+(e.boss?1:0)+(e.midboss?1:0)+'|'+String(e.name||'').replace(/\s+\d+$/,'').trim();}
/* 굳힌 기준을 기기에 적어 둔다(storyworld.r1435.types, 최대 400종): 다음 판부터는 그 몹을 처음 만나 쫓아오기만 할 때도 임시 기준(걷기 그림 키) 없이 바로 제 크기 —
   '쫓아오다 처음 멈추는 순간 한 번 튀던 것'이 첫 만남 한 번으로 준다. 적어 둔 값이 지금 엔진 그림과 15% 넘게 다르면(그림·표가 바뀜) 버리고 새로 적는다 */
const KEYT='storyworld.r1435.types';let saveT=0;
function loadTypes(){try{const o=JSON.parse(localStorage.getItem(KEYT)||'null');if(!o||o.v!==1||!o.t)return;for(const k in o.t){const q=o.t[k];if(Array.isArray(q)&&q.length>=4&&q[0]>0&&[q[0],q[1],q[2]].every(Number.isFinite))TYPE.set(k,{visU:q[0],footU:q[1],cxU:q[2],footGround:!!q[3],saved:true});}}catch(_){}}
function saveTypes(){if(saveT)return;saveT=1;const run=()=>{saveT=0;try{const t={};for(const [k,q] of TYPE)if(k[0]!=='?')t[k]=[+q.visU.toFixed(4),+q.footU.toFixed(4),+q.cxU.toFixed(4),q.footGround?1:0];localStorage.setItem(KEYT,JSON.stringify({v:1,t}));}catch(_){}};try{setTimeout(run,1500);}catch(_){run();}}
if(u35)loadTypes();
function adopt35(e,s,D,flip){const ty=TYPE.get(typeKey(e,D));if(!ty)return false;s.ref={visU:ty.visU,footU:ty.footU,footGround:ty.footGround,cxU:ty.cxU,flip:flip||s.ref?.flip||1,prov:false,typed:true};s35.adopted++;return true;}
/* 서 있는 표본 하나(n)를 받아 기준을 돌려준다. 굳힌 뒤에는 알파 키를 더 배우지 않는다(짧게 설 때마다 걸리는 대기 칸이 달라 평균이 5% 씩 흔들린다).
   엔진이 몸을 실제로 키웠는지는 같은 그림 칸(ck)이 화면에 그려진 칸 높이(cu, 화면 한 칸 길이로 나눈 값)로 본다: 굳힐 때보다 5% 넘게 다른 값이 0.3초·6번 넘게 이어지면
   (광폭화 +6% 등) 그 비율 g 만큼 기준 키·발 줄·가운데를 따라 키운다. 처음 보는 그림 칸은 지금 비율로 적어 둔다 */
function lock35(e,s,D,n,noFoot,flip,cu,ck){const t=T(),L=s.rs||(s.rs=[]);if(L.length&&t<L[L.length-1].t)L.length=0;
 const K=s.lock,o=s.ref&&!s.ref.prov?s.ref:null;
 if(!K){if(!L.length||t-L[L.length-1].t>=.03){L.push({t,v:n.visU,f:noFoot?NaN:n.footU,c:n.cxU,cu,ck});if(L.length>60)L.shift();}
  const v=med35(L.map(q=>q.v)),f=med35(L.map(q=>q.f)),c=med35(L.map(q=>q.c)),ground=Number.isFinite(f),own={visU:v,footU:ground?f:(o&&!o.typed?o.footU:n.footU),footGround:ground,cxU:c};
  const ty=TYPE.get(typeKey(e,D)),near=ty&&Math.abs(v/ty.visU-1)<=(n.row&&ty.saved?.06:.15),/* R2814: 예전에 우연한 칸으로 굳혀 기기에 적어 둔 값은 6% 넘게 다르면 새로 잰 값으로 바꾼다 */use=near?{visU:ty.visU,footU:ty.footGround||!ground?ty.footU:own.footU,footGround:ty.footGround||ground,cxU:ty.cxU}:own;
  if(L.length>=8&&t-L[0].t>=.6){const cells=new Map();for(const q of L)if(q.ck&&q.cu>0&&!cells.has(q.ck))cells.set(q.ck,q.cu);s.lock={g:1,cells,pend:null,vis0:use.visU,foot0:use.footU,cx0:use.cxU,...use};L.length=0;s35.locks++;
   if(near)s35.shared++;else{/* 처음 굳힌 몹, 또는 적어 둔 값이 지금 그림과 15% 넘게 다름(적어 둔 값만 바꾼다 — 이번 판에 이미 그 크기로 나온 몹은 그대로) */if(!ty||ty.saved){if(TYPE.size>400)TYPE.delete(TYPE.keys().next().value);TYPE.set(typeKey(e,D),{...use});saveTypes();}}}
  return {...use,flip,prov:false};}
 if(ck&&cu>0){const c0=K.cells.get(ck);if(!c0){if(K.cells.size<64)K.cells.set(ck,cu/K.g);}
  else{const r=cu/c0;if(Math.abs(r/K.g-1)>.05){const P=K.pend;if(P&&Math.abs(r/P.g-1)<=.02)P.n++;else K.pend={g:r,t0:t,n:1};
    if(K.pend.n>=6&&t-K.pend.t0>=.3){K.g=K.pend.g;K.pend=null;K.visU=K.vis0*K.g;K.footU=K.foot0*K.g;K.cxU=K.cx0*K.g;s35.relocks++;}}
   else K.pend=null;}}
 if(!K.footGround&&!noFoot&&Number.isFinite(n.footU)){K.foot0=n.footU/K.g;K.footU=n.footU;K.footGround=true;}
 return {visU:K.visU,footU:K.footU,footGround:K.footGround,cxU:K.cxU,flip,prov:false};}
const T=()=>typeof time==='number'&&Number.isFinite(time)?time:performance.now()/1000;
const FX=/r251\/atlas|pixelfx|\/fx|effect|vfx|ring|circle|sigil|shadow|aura|hexagram|blood|flame|r572|r571|r92\/boss|death|dissol|burn/i;
const srcOf=c=>String(c?.sourcePath||c?.image?.currentSrc||c?.image?.src||'');
const Hq=c=>Math.abs(c.points[3][1]-c.points[0][1]);
/* R1394 사몽 전용 그림: 사몽 몹(id 'sm103:')은 이야기 몹 틀(nativeId)을 이름만 바꿔 쓰므로, 표의 '@samong:<이름>' 이 있으면 nativeId·호스트 표보다 먼저 쓴다.
   이름 앞 '보스 · '·'중간보스 · ' 같은 등급 말과 뒤 ' · 짙은 형상' 은 떼고 찾는다. 사몽이 아닌 같은 nativeId(교단 c105-mid 등)는 그대로 */
const SM_PRE=/^(?:(?:보스격|보스|중간보스|준보스|출현 둥지)\s*·\s*)+/,SM_SUF=/\s*·\s*짙은 형상$/;
/* R1442: 빈 조각 자리를 채우는 복제 몹(R1206 'r1206:fill:', 사몽 몹을 그대로 본뜸)도 사몽 몹 — 옛 R410·R1187 그림으로 떨어지던 것 */
function smName(e){if(!String(e?.id||'').startsWith('sm103:')&&!(e?.r1206Fill&&e.samongR103)&&!(typeof room!=='undefined'&&room?.survivalR600?.roster?.samongKey))return '';/* R1438: 무한생존 사몽 16장(R1006, 명단 samongKey)도 같은 이름이라 같은 새 그림 */return String(e.name||'').replace(SM_PRE,'').replace(SM_SUF,'').trim();}
/* R1408 같은 지역 이름 맞춤: 같은 지역에서 엔진 id 와 몹 이름이 엇갈린다(보랏빛 알집지기 4 = dist01-sp1, 표는 dist01-sp2 / 재 나방 우두머리 = dist01-s1 / 뿌리 추적자 = a11-c1).
   id 표의 game 이 이름과 안 맞으면 버리기만 하던 것 → 그 지역('<id>@<지역>') full 표 가운데 game 줄기가 이름에 든 것(긴 이름 먼저). 다른 지역·game 없는 표로는 번지지 않는다 */
/* R1702: 표가 늘었는지 보려고 부를 때마다(몹 한 마리에 세 번) 열쇠 수백 개를 세던 것 → 게임 시간이 바뀔 때 한 번만 센다(시간이 멈춘 화면에서는 256번에 한 번). 표를 바꿔 끼우면 바로 다시 만든다 */
let NIDX=null,NN=-1,ND=null,NT=NaN,NC=0;
function nameIdx(D){const t=T();if(NIDX&&ND===D&&NT===t&&++NC<256)return NIDX;const ks=Object.keys(D),same=NIDX&&ND===D&&NN===ks.length;ND=D;NT=t;NC=0;if(same)return NIDX;NIDX=new Map();NN=ks.length;
 for(const k of ks){const v=D[k],at=k.indexOf('@');if(at<=0||!v||!v.full||v.own)continue;/* R1395m own: 제 엔진 id 에만(이름 맞춤으로 번지지 않음) */const g=String(v.game||'').trim().replace(/\s+\d+$/,'')/* R1418: 표 이름 끝 번호('기계화 망각거미 1')는 떼고 맞춘다 — 무한생존은 같은 몹을 다른 엔진 id 로 낸다 */;if(g.length<2)continue;const z=k.slice(at+1);let L=NIDX.get(z);if(!L)NIDX.set(z,L=[]);L.push([g,v]);}
 for(const L of NIDX.values())L.sort((a,b)=>b[0].length-a[0].length);return NIDX;}
function byName(D,z,nm){const L=z&&nm?nameIdx(D).get(z):null;if(!L)return null;for(const [g,v] of L)if(nm.includes(g))return v;return null;}
/* R1452 이름 다른 몹 막기: game 줄기 없는 지역 id 표('<id>@<지역>')가 같은 엔진 id 를 빌린 다른 이름 몹(R74 순찰 유리 망령·태엽 수집자, 소독등 타락천사,
   기계화 감옥 공명기사, 검은 소환 기둥)에도 붙어 남의 그림이 나왔다(사용자 12-09) → 줄기(중간보스·/기계화/번호·증원·우두머리·추격대·짙은 형상 뗌)가 서로 안 겹치면 그 표를 쓰지 않는다.
   R74 순찰 몹도 같은 규칙(재 나방·뿌리 추적자 순찰은 제 이름 새 그림 유지, 유리 망령·태엽 수집자는 제 이름 R248/R410 그림). */
const core1452=(s,keep)=>{let t=String(s||'').replace(/^(중간보스|출현 둥지|지역 수호자)\s*·\s*/,'').replace(/\s*·\s*짙은 형상$/,'');if(!keep)t=t.replace(/^기계화\s+/,'');return t.replace(/(\s+(\d+|증원|후속 증원|우두머리|추격대))+$/,'').trim();};
/* R1452 첫 묶음(Dots SW-2D-R1452): 여러 지역에 여러 엔진 id 로 나오는 이름 몹(유리 망령·태엽 수집자·검은기둥 주문사)은 '@name:<이름 줄기>' 표 하나로 — 제 지역 표가 맞으면 그쪽이 먼저 */
/* '기계화 감옥 공명기사'(kair07)처럼 '기계화' 가 붙은 이름은 그 이름 표를 먼저 — 기계화 아닌 '감옥 공명기사'(u202)는 제 그림 */
const named1452=(D,nm)=>{const k1=core1452(nm,1),k=core1452(nm);return (k1.length>=2&&D['@name:'+k1])||(k.length>=2&&D['@name:'+k])||null;};
function foreign1452(R,e,nm){if(R.game||!R.name)return false;const a=core1452(nm),b=core1452(R.name);return a.length>=2&&b.length>=2&&!a.includes(b)&&!b.includes(a);}
/* R1736: 말없이 사라지는 적(사몽 코어에 닿음·구역 정리 — killEnemy·R462 재 소멸을 안 거치고 hp 0·deadAt 만 적힘)은 엔진 drawEnemy 가 0.8초 동안 흐려지게 그린다.
   그때 '죽은 적'이라고 손을 떼면 옛 그림(다른 몹 모습)으로 바뀌어 보였다 → 방금(1초 안)까지 새 그림으로 그린 적은 흐려지는 동안에도 같은 표로 그린다 */
function falling(e){const L=LOOKS.get(e.id);return !!(L&&L.path&&T()-L.t>=0&&T()-L.t<1);}
function entry(e){if(!prefs.on||!e||!(e.hp>0)&&!falling(e)||e.persona||e.disabled)return null;const D=DATA(),n=smName(e);const r91=e.r2291&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e);if(r91){const q=window.__STORYWORLD_MOB_ROSTER_R2291__?.artOf(e.r2291.as);if(q)return q;}/* R2291 색 변형: 대신 선 몹의 원화 */if(n&&e.boss&&D['@samongboss:'+n])return D['@samongboss:'+n];/* R1464 사몽 보스 전용 몸(같은 이름 일반 몹과 따로) */if(n&&D['@samong:'+n])return D['@samong:'+n];const id=String(e.nativeId||''),z=typeof room!=='undefined'&&room?.id?String(room.id):'',nm=String(e.name||'');
 /* R1392 교단: 같은 엔진 id 를 다른 몹(기계화 복종 봉인구·자비 교정관·태엽 수집자·설원 아래의 기계 다리 등)이 같이 쓴다 → 표 game(게임 이름 줄기)이 이름에 있을 때만 */
 const fit=R=>R&&!(R.game&&!nm.includes(R.game))&&!foreign1452(R,e,nm)?R:null;
 const Z=z?D[id+'@'+z]:null;if(Z)return fit(Z)||byName(D,z,nm)||named1452(D,nm);/* 지역 표가 다른 몹 것이면 지역 없는 옛 id 표로 내려가지 않는다(R1392 ③) */return byName(D,z,nm)||named1452(D,nm)||fit(D[id])||null;}
function img(p){try{const r=typeof readyImage==='function'?readyImage(p):null;if(r&&r.ready!==false&&r.image)return r.image;}catch(_){}
 try{if(typeof addImage==='function')addImage(p,'R1377 방향 그림');}catch(_){}return null;}
function bodyCmd(cmds,st0){let best=null,bh=0;for(let i=st0;i<cmds.length;i++){const c=cmds[i];if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.r620Ghost||c.r760Ghost||!Array.isArray(c.points)||c.points.length<4)continue;
  if(FX.test(srcOf(c))&&!/assets\/r974\/|assets\/r1377\/|\/mobs\/hexagram-experiment|assets\/r\d+\/move\/|\/r380\/mobs\/legacy-m\d+-|\/r380\/mobs\/syringe-|_bloodied\.webp|\/silverless_shadow\.webp|assets\/r\d+\/shades\/ring-sparrer\.webp/.test(srcOf(c)))continue;/* R2790: 고리를 멘 대련생의 몸 그림 이름에 'ring' *//* R2291c: 피 묻은 몸 그림(…_bloodied)과 백은 없는 그림자도 이펙트가 아니라 몸 *//* R1390: 백은 없는 그림자 몸 그림 이름에 'shadow' *//* R1395 12-01: 'syringe'(주사기 환영체 몸 그림) 안의 'ring' 이 FX 로 잡혀 새 시트가 안 탔음 */const h=Hq(c);if(h>bh){bh=h;best=c;}}return best;}
function idleOf(D,c){const p=srcOf(c).split('?')[0],r=c.sourceRect;for(const I of D.idle){if(!p.endsWith(I.path))continue;if(!Array.isArray(r)||r.length<4)return I;
  if(I.rect.every((v,i)=>Math.abs(v-r[i])<=1.5))return I;}return null;}
const ST=new WeakMap();const stOf=e=>{let s=ST.get(e);if(!s)ST.set(e,s={wx:NaN,wy:NaN,lastT:-1,hx:0,hy:0,move:0,dir:'side',sideSg:1,stride:0,ref:null,akey:null,adir:null,asg:1,aT0:0,rwMax:0});return s;};
// 화면 한 칸 길이(배율이 바뀌어도 기억한 크기가 따라가게)
function unitAt(x,y){try{const a=project(x,y),b=project(x+1,y);const u=Math.hypot(b.x-a.x,b.y-a.y);return u>1e-6&&Number.isFinite(u)?u:null;}catch(_){return null;}}
/* R1478(사용자 "몹과 보스들 갈팡질팡안하게"): 보스·중간보스는 '스스로 걸었나'를 R425 기록(tickEnemies 동안 제 걸음, 밀려남·넉백 제외)으로 본다.
   브라우저 실측(dist01 보라검천사 자동전투): R61 시전 중 맞아서 밀리는 0.5~1.5초 동안 이동량만 보고 걷기로 읽어 옆·위·아래 걷기 그림과 좌우가 0.05초마다 바뀌었다.
   시전(원거리 준비·R61 동작·R1462 시전) 중에도 걷지 않는다(R620 과 같은 규칙). R425 걷기 기록이 없으면(끔·협동·제외 적) 예전처럼 이동량으로 본다. 일반 몹은 그대로. */
const DIR_HOLD=.3;
function selfWalk(e,t){
 if(window.__STORYWORLD_ENEMY_FACE_R444__?.settled?.(e))return false;
 let own=null,on=false;try{const F=window.__STORYWORLD_COMBAT_FLOW_R425__;on=!!F?.ownOn?.();const o=F?.ownStep?.(e);if(o&&Number.isFinite(o.t)&&t-o.t>=0&&t-o.t<.12)own=o;}catch(_){}if(own===null&&!on)return null;
 /* R1478 3차: R425 가 켜져 있으면 제 걸음 기록이 없는 틱(R61 돌진처럼 행동이 옮기는 틱)에도 시전 중이면 걷기·방향·좌우를 바꾸지 않는다(브라우저 진단: dist01 보라검천사가 R61 중 0.05초마다 좌우·위아래 그림이 바뀜) */
 const a=e.r61Action,r61=a&&!a.cancelled&&Number.isFinite(a.endAt)&&t<a.endAt+.02,c=e.r1462Cast,cast=e.rangedWindup>0||r61||(c&&t>=c.t0&&t<c.t1);if(cast){stats.castHold=(stats.castHold||0)+1;return false;}if(own===null)return null;if(!(own.sp>.18)){stats.slideHold=(stats.slideHold||0)+1;return false;}return own;}
function track(e,s){const t=T(),dt=s.lastT<0?0:Math.max(0,Math.min(.1,t-s.lastT));if(t<s.lastT){s.lastT=-1;s.wx=NaN;s.dirT=-9;s.hx=s.hy=s.move=0;}if(s.lastT>=0&&dt<=0)return;if(s.lastT<0||t<s.seenT)s.seenT=t;s.lastT=t;
 if(Number.isFinite(s.wx)&&dt>0){const sw=selfWalk(e,t),raw=Math.hypot(e.x-s.wx,e.y-s.wy);
  const guided=Number.isFinite(sw?.dx)&&Number.isFinite(sw?.dy);
  const sp=sw===false?0:guided?sw.sp:raw/dt,d=guided?sp*dt:raw,jump=raw>.9;
  if(!jump){if(sp>.18){s.stride+=d;s.mvT=t;}let sx,sy;try{const a=guided?project(e.x-sw.dx,e.y-sw.dy):project(s.wx,s.wy),b=project(e.x,e.y);
   const rate=guided?sp/(Math.hypot(sw.dx,sw.dy)||1):1/dt;sx=(b.x-a.x)*rate;sy=(b.y-a.y)*rate;}catch(_){sx=sy=NaN;}
   if(Number.isFinite(sx)&&Number.isFinite(sy)&&sp>.18){const k=Math.min(1,dt*6);s.hx+=(sx-s.hx)*k;s.hy+=(sy-s.hy)*k;const ax=Math.abs(s.hx),ay=Math.abs(s.hy),v=s.dir==='up'||s.dir==='down';
    const nd=(v?ay<ax*.8:!(ay>ax*1.25))?'side':(s.hy<0?'up':'down'),next=nd==='side'&&ax>1e-6?(s.hx>0?1:-1):s.sideSg;
    const change=nd!==s.dir||next!==s.sideSg;
    const hold=change&&t-(s.dirT??-9)<((e.boss||e.midboss)?DIR_HOLD:.14);/* 방향·좌우 모두 보스 0.30초, 일반 0.14초 유지 */
    if(hold)stats.dirHold=(stats.dirHold||0)+1;else{if(change)s.dirT=t;s.dir=nd;s.sideSg=next;}}}
  s.move+=(((!jump&&sp>.18)?1:0)-s.move)*Math.min(1,dt*8);}
 s.wx=e.x;s.wy=e.y;}
/* R2380: 쓸 시트가 아직 안 읽혔으면 옛 엔진 그림 대신 이미 읽힌 같은 몹의 새 그림을 붙든다(방금 그린 칸 → 대기 → 걷기 → 나머지). 뿌리의 문지기가 걷기 시작할 때 두 장면쯤 옛 그림이 나오던 것 */
function held(e,s,D){const L=s.fin;if(L&&Object.values(D.sheets).includes(L[0])&&img(L[0].path))return L;
 for(const k of ['idle_side','walk_side','walk_down',...Object.keys(D.sheets)]){const S=D.sheets[k];if(S?.path&&/^(idle|walk|hit)_/.test(k)&&img(S.path))return [S,0,faceSg(e,D,s.ref.flip)];}return null;}
/* 걷는 칸: 걸은 거리로 넘긴다. R2380: 아주 느린 몹(첫 지역 0.5칸/초)은 한 칸에 .3~.5초씩 멈춰 그림이 미끄러지는 것처럼 보였다 → 걷는 동안은 한 바퀴 1.2초(한 칸 .24초)보다 느려지지 않는다.
   방향이 바뀌어 다른 시트로 가도 발 차례(0~1)는 이어진다. */
const TURN=1.2,HOLD=.24;
function stepCell(s,S,t){const per=S.stride||.18*S.n;if(!(s.stepAt<=t)||t-s.stepAt>.5||!(s.stepD<=s.stride))s.cyc=(s.stride/per)%1;
 else{const d=(s.stride-s.stepD)/per,h=s.mvT===t?(t-s.stepAt)/Math.min(TURN,HOLD*S.n):0;s.cyc=(s.cyc+Math.max(d,h))%1;}
 s.stepD=s.stride;s.stepAt=t;return Math.floor(s.cyc*S.n)%S.n;}
// 지금 공격 중인가 + 진행 단계. 반환 {key, ph:'windup'|'active'|'recovery', p:0..1}
function attackOf(e,s,t){const A=e.attack;
 if(A&&typeof A==='object'){const sh=A.shape154||e.combatProfile?.attackShape||{},W=Number(A.castWindup150??sh.windup)||0,Ac=Number(sh.active)||0,Rc=Number(sh.recovery)||0,el=Number(A.elapsed)||0;
  if(W+Ac+Rc<=0)return {key:A,ph:'windup',p:Math.min(1,el/.6)};
  if(el<W)return {key:A,ph:'windup',p:W>0?el/W:1};if(el<W+Ac)return {key:A,ph:'active',p:0};return {key:A,ph:'recovery',p:Rc>0?Math.min(1,(el-W-Ac)/Rc):1};}
 if(e.storyAttackState5&&t<e.storyAttackUntil5){const key='s'+e.storyAttackStart5+'|'+e.storyAttackUntil5,st=e.storyAttackStart5,tail=e.storyAttackUntil5-.12;
  if(s.akey!==key)s.aT0=t;
  if(t<st)return {key,ph:'windup',p:st>s.aT0?(t-s.aT0)/(st-s.aT0):1};if(t<tail)return {key,ph:'active',p:0};return {key,ph:'recovery',p:Math.min(1,(t-tail)/.12)};}
 if(s.artAtk){const el=T()-s.artT0;return {key:'art'+s.artT0,ph:el<.32?'windup':el<.46?'active':'recovery',p:el<.32?el/.32:el<.46?0:Math.min(1,(el-.46)/.3)};}
 /* R1547: R1210 원거리 공격(레이저·암흑 구체·폭탄…)은 e.attack 을 엔진 그림 그리는 동안만 흉내 내고 되돌린다 → 이 시트는 늘 대기 그림으로 쐈다. 겨누기·쏘기를 여기서 직접 읽는다 */
 const q=e.r1210;if(q&&(q.mode==='windup'||q.mode==='fire')){const el=Math.max(0,t-q.t0);return q.mode==='windup'?{key:'d'+q.count,ph:'windup',p:Math.min(1,el/Math.max(.05,Number(q.windup)||.5))}:{key:'d'+(q.count-1),ph:'active',p:0};}
 if(e.rangedWindup>0){const key='rw';if(s.akey!==key||e.rangedWindup>s.rwMax)s.rwMax=e.rangedWindup;return {key,ph:'windup',p:s.rwMax>0?1-e.rangedWindup/s.rwMax:0};}
 return null;}
/* R1472(사용자 2026-12-11 "둘다개선"): motion-r1472.js 가 있으면 칸 머무는 시간(준비 끝 칸·치는 칸 이어 보기·피격 첫 칸)과 칸 배율(fk)을 거기서 — 없거나 끄면 옛 규칙 */
const M72=()=>{const M=window.__STORYWORLD_MOTION_R1472__;return M&&M.on?M:null;};
function cell72(fn,n,x,dflt){try{const M=M72(),v=M&&M[fn](n,x);if(Number.isInteger(v)&&v>=0&&v<n)return v;}catch(_){}return dflt;}
function atkCell(n,a){const k=Math.floor(n/2);if(a.ph==='active')return k;if(a.ph==='windup')return Math.max(0,Math.min(k-1,Math.floor(a.p*k)));
 return Math.max(k+1,Math.min(n-1,k+1+Math.floor(a.p*(n-k-1))));}
function heroDir(e){try{const pl=typeof player==='object'&&player?player:null;if(!pl)return null;const a=project(e.x,e.y),b=project(pl.x,pl.y),dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dy)>Math.abs(dx)*1.25)return {dir:dy<0?'up':'down',sg:1};
  let sg=dx<0?-1:1;try{const F=window.__STORYWORLD_ENEMY_FACE_R444__;if(F&&typeof F.left==='function'){const l=F.left(e);if(typeof l==='boolean')sg=l?-1:1;}}catch(_){}
  return {dir:'side',sg};}catch(_){return null;}}
/* R1394 anyRef(사몽 전용 그림): 엔진 대기 그림 표가 없으니 지금 몸으로 그려지는 그림의 실제 알파 몸통 키·발 줄을 기준으로(몹이 지금 보이는 크기 그대로) — 서 있을 때만 배움 */
/* R1408: 쫓고 때리기만 하는 몹(실제 플레이 대부분)은 서 있는 순간이 없어 기준이 끝내 없었다 → 옛 엔진 그림 그대로. 기준이 아직 없으면 걷기·공격 그림으로 임시 기준(prov)을 잡고,
   처음 서 있을 때 그 대기 크기로 한 번에 바꾼다(그 뒤로는 서 있을 때만 천천히 따라감) */
/* R1435: 처음 본 0.1초(움직이는지 아직 모름)·방금(0.2초 안) 움직인 몹의 그림은 '서 있는 표본'이 아니다 — 걷기 그림 키가 대기 기준에 섞여 들던 것 */
function anyRef(e,s,c,atk){const t=T(),mv=s.move>.2||!!atk||(u35&&(!(t-s.seenT>=.1)||t-s.mvT<.2));if(mv&&s.ref)return null;const v=abox(c);if(!v||!(v.h>0))return null;const r=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect:[0,0,100,100];
 const R=u35?rowBox(c,v):v,w=R||v;return {path:'',rect:[r[0],r[1],r[2],r[3]],body:w.h*r[3],bbox:[0,0,r[2],w.b*r[3]],prov:mv||!R,row:w!==v};}
/* R1394 anyRef 몹은 엔진(빌린 원본 몹) 그림의 좌우 극성을 모르니, 서 있을 때·맞을 때 좌우도 R444 얼굴 방향을 바로 묻는다(Dots 시트는 오른쪽을 봄) */
function faceSg(e,D,dflt){if(!D.anyRef&&!D.full)return dflt;try{const F=window.__STORYWORLD_ENEMY_FACE_R444__;if(F&&typeof F.left==='function'){const l=F.left(e);if(typeof l==='boolean')return l?-1:1;}}catch(_){}return dflt;}
/* R1408b(사용자 11-30 "고쳐서 새그림으로 나오게"): 엔진 대기 표 몹(full 아님)도 대기를 아직 못 봤으면 지금 몸 그림 알파로 임시 기준(prov) — 시트가 있는 표만.
   엔진 대기 그림을 처음 보면 표 크기로 한 번에 바뀐다. 임시 기준 그림은 '대기 그림 유지'(holdIdle)에 쓰지 않는다 */
const hasSheets=D=>!!D&&!!D.sheets&&Object.keys(D.sheets).length>0;
function remember(e,s,D,c,atk){if(u35&&(!s.ref||s.ref.prov))adopt35(e,s,D);let I=D.anyRef?anyRef(e,s,c,atk):atk?null:idleOf(D,c);if(!I&&!D.anyRef&&!s.ref&&hasSheets(D)){I=anyRef(e,s,c,atk);if(I)I.prov=true;}if(!I)return;const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return;
 const P=c.points,px=I.pad?.[0]||0,py=I.pad?.[1]||0,W=(P[1][0]-P[0][0])/(1+2*px),H=Hq(c)/(1+2*py),top=Math.min(P[0][1],P[3][1])+py*H,[,,rw,rh]=I.rect,B=I.bbox;
 const vis=H*I.body/rh,foot=top+H*B[3]/rh,cx=P[0][0]+W*(px+(B[0]+B[2])/2/rw);if(![vis,foot,cx].every(Number.isFinite)||vis<=0)return;
 /* 엔진 대기 그림이 출렁이거나(대기 애니) 대기 변형 그림이 번갈아 나와도 기준 키·발 줄이 흔들리지 않게 천천히 따라간다(R1377b QA 발 줄 폭) */
 const n={visU:vis/u,footU:(foot-G.y)/u,cxU:(cx-G.x)/u*(W<0?-1:1),row:!!I.row},o=s.ref&&!(s.ref.prov&&!I.prov)?s.ref:null,q=o?.08:1;
 /* 공중에 뜨는 대기 그림(I.noFoot, 예: h103 p4-float)은 발 줄을 가르치지 않는다 — 뜬 높이만큼 Dots 시트 발이 오르내리던 것(R1377c 격자 12~40px). 땅 대기 그림을 처음 보면 바로 그 발 줄로 맞춘다 */
 const fq=I.noFoot?0:(o&&o.footGround?q:1),fU=o?o.footU+(n.footU-o.footU)*fq:n.footU;
 if(u35&&!I.prov)s.ref=lock35(e,s,D,n,!!I.noFoot,W<0?-1:1,Hq(c)/u,srcOf(c).split('?')[0]+'|'+(Array.isArray(c.sourceRect)?c.sourceRect.map(Math.round).join(','):''));else if(u35&&I.prov&&s.ref&&!s.ref.prov){/* 같은 몹 기준을 이미 받았다 — 임시 기준으로 덮지 않는다 */}else
 s.ref={visU:o?o.visU+(n.visU-o.visU)*q:n.visU,footU:fU,footGround:!!(o&&o.footGround)||!I.noFoot,cxU:o?o.cxU+(n.cxU-o.cxU)*q:n.cxU,flip:W<0?-1:1,prov:!!I.prov&&(!o||!!o.prov)};
 if(I.prov&&!D.anyRef)return;s.art={image:c.image,path:c.sourcePath,rect:Array.isArray(c.sourceRect)?c.sourceRect.slice():null,size:Array.isArray(c.imageSize)?c.imageSize.slice():null,rel:P.map(([x,y])=>[(x-G.x)/u,(y-G.y)/u]),flip:W<0?-1:1,h:Hq(c)/u};}
// 막은 그림(표 block: 다른 인물·다른 결로 그려진 걷기·공격·피격 그림) 대신 마지막 대기 그림을 같은 자리에 — 걸을 때 출렁임, 칠 때 영웅 쪽으로 살짝 숙임, 맞을 때 뒤로.
//  Dots 가 같은 인물로 그린 시트가 표에 들어오면 그 시트가 먼저다(이건 그 전까지의 일관성 지킴이).
function blocked(D,c){const B=D.block;if(!Array.isArray(B)||!B.length)return false;const p=srcOf(c);return B.some(b=>p.includes(b));}
function holdIdle(e,s,c,cmds,st0,mode,a){const A=s.art;if(!A||!A.image)return false;const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return false;
 let sg=A.flip,dx=0,dy=0,sq=1;const h=A.h*u;
 if(mode==='atk'){if(s.adir==='side')sg=s.asg;const k=a?.ph==='active'?1:a?.ph==='windup'?-.35*(a.p||0):Math.max(0,1-(a?.p||0));
  if(s.adir==='side')dx=sg*h*.05*k;else dy=(s.adir==='down'?1:-1)*h*.035*k;sq=1-.03*Math.max(0,-k);}
 else if(mode==='walk'){if(s.dir==='side')sg=s.sideSg;const st=Math.sin((s.stride/.72)*Math.PI*2);dy=-Math.abs(st)*h*.02;dx=st*h*.012;}
 else if(mode==='hit'){const q=Math.min(1,e.hitTimer/.15);dx=-A.flip*h*.04*q;}
 const m=sg*A.flip;
 for(let i=cmds.length-1;i>=st0;i--){const k=cmds[i];if(k!==c&&k?.kind==='image'&&k.r620Ghost&&k.owner?.kind==='enemy')cmds.splice(i,1);}
 c.points=A.rel.map(([x,y])=>[G.x+x*u*m+dx,G.y+(y*u)*(y<0?sq:1)+dy]);c.image=A.image;c.sourcePath=A.path;if(A.rect)c.sourceRect=A.rect.slice();if(A.size)c.imageSize=A.size.slice();c.r1377=true;c.r1377Hold=mode;
 stats.held=(stats.held||0)+1;return true;}
// 시트가 없는 방향은 엔진 그림을 그대로 두되, 그 그림 파일(같은 인물)의 실제 몸 키 중앙값·발 줄을 기억한 대기 몸통 키·발 줄에 맞춘다
//  (엔진이 상태마다 다른 배율로 그려 몸이 커졌다 작아졌다 하던 것 — 칸마다 배우지 않아 자세 차이는 그대로 남는다).
const ABOX=new Map(),PATHB=new Map();
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
function abox(c){const r=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect:null,p=srcOf(c).split('?')[0],k=p+'|'+(r?r.join(','):'');
 if(ABOX.has(k))return ABOX.get(k);let v=null;
 /* R1408: 그림이 아직 안 실린 순간의 '모름'을 캐시하지 않는다(그 칸은 영영 기준을 못 배웠다) */if(c.image&&c.image.complete===false||!canRead(c.image))return null;
 try{const im=c.image;if(im&&im.complete!==false&&r&&r[2]>0&&r[3]>0&&typeof document!=='undefined'&&document.createElement){
  const Hh=64,Ww=Math.max(4,Math.min(128,Math.round(Hh*r[2]/r[3]))),cv=document.createElement('canvas');cv.width=Ww;cv.height=Hh;const g=cv.getContext('2d',{willReadFrequently:true});
  readTo(g,im,r[0],r[1],r[2],r[3],0,0,Ww,Hh);const d=g.getImageData(0,0,Ww,Hh).data,rows=[];let m=0;
  for(let y=0;y<Hh;y++){let n=0;for(let x=0;x<Ww;x++)if(d[(y*Ww+x)*4+3]>24)n++;rows.push(n);if(n>m)m=n;}
  if(m>0){let t=-1,b=-1;for(let y=0;y<Hh;y++)if(rows[y]>=m*.12){if(t<0)t=y;b=y;}if(t>=0)v={h:(b-t+1)/Hh,b:(b+1)/Hh};}}}catch(_){v=null;}
 ABOX.set(k,v);if(v){let L=PATHB.get(p);if(!L)PATHB.set(p,L=[]);if(L.length<24)L.push(v);}return v;}
const med=a=>{const q=a.slice().sort((x,y)=>x-y);return q[q.length>>1];};
/* R2814: 엔진 대기 그림이 여러 칸짜리 시트면(날갯짓 네 칸의 몸 키가 칸의 59~95%) 처음 0.6초에 우연히 본 칸의 키로 기준이 굳어, 같은 몹이 만날 때마다 최대 29% 다르게 나왔다
   (dist05 검은기둥 가고일 수호자 실측 2.06·2.32·2.66). → 지금 칸 대신 서 있기·걷기 칸 모두의 평균(키·발 줄)으로 잰다. 빈 칸은 빼고, 한 칸짜리·칸이 안 맞는 그림은 지금 칸 그대로.
   걷기와 공격이 한 시트에 섞인 그림(피로 꿰맨 전령의 엎드린 공격 다섯 칸 등)은 그림 목록(index.json)의 move·idle 칸만 쓴다. 목록에 없는 시트는 걷기만 든 시트라 한 줄을 모두 쓴다.
   목록을 읽는 동안(시작 뒤 잠깐, 길어도 8초)은 임시 기준으로만 그리고 굳히지 않는다 */
const CELLS=new Map(),ROWB=new Map(),pathKey=p=>{const q=String(p||'').split('?')[0],i=q.lastIndexOf('assets/');return i<0?q:q.slice(i);},standCells=p=>CELLS.get(pathKey(p))||null;
let cellsWait=0;function learnCells(j){for(const m of j?.mobs||[]){const S=m.states,c=[...new Set([...(S?.idle||m.idle||[]),...(S?.move||m.move||[])])].filter(Number.isInteger);if(!m.path||!c.length)continue;
 const v={cells:c,perRow:!!S};CELLS.set(m.path,v);/* mob-fix-r275 이 배경을 지운 같은 칸의 사본으로 바꿔 그린다 */if(/^assets\/r(208|223)\//.test(m.path))CELLS.set(m.path.replace(/^assets\/r\d+/,'assets/r275'),v);}}
if(u35&&typeof fetch==='function'){for(const r of ['r208','r223','r374','r375','r380']){cellsWait++;let open=true;const done=()=>{if(open){open=false;cellsWait--;}};
 try{fetch('assets/'+r+'/mobs/index.json').then(q=>q.ok?q.json():null).then(learnCells).catch(()=>{}).then(done);setTimeout(done,8000);}catch(_){done();}}}
function rowBox(c,v){const r=c.sourceRect,W=c.image?.naturalWidth||c.imageSize?.[0]||0;if(!Array.isArray(r)||r.length<4||!(r[2]>0&&r[3]>0)||!(W>0))return v;
 const N=Math.round(W/r[2]),w=W/N,at=Math.round(r[0]/w),row=Math.round(r[1]/r[3]);if(N<2||N>16||Math.abs(w-r[2])>1.5||Math.abs(r[0]-at*w)>1.5)return v;
 if(cellsWait>0)return null;const k=pathKey(srcOf(c))+'|'+[N,...r.slice(1)].join(',');let m=ROWB.get(k);if(m!==undefined)return m||v;
 const S=Math.abs(r[1]-row*r[3])<=1.5?standCells(srcOf(c)):null,Q=S?S.cells.filter(i=>!S.perRow||i<N).map(i=>[i%N,S.perRow?row:Math.floor(i/N)]):Array.from({length:N},(_,i)=>[i,row]),L=[];
 for(const [i,y] of Q){const here=i===at&&y===row,q=here?v:abox({...c,sourceRect:[Math.round(i*w),y===row?r[1]:y*r[3],r[2],r[3]]});if(q&&q.h>0)L.push(q);}
 m=L.length?{h:med35(L.map(q=>q.h)),b:med35(L.map(q=>q.b))}:null;ROWB.set(k,m);return m||v;}
function fitEngine(e,s,c){if(c.r1377||c.r1377Fit||!s.ref)return false;const v=abox(c);if(!v)return false;const L=PATHB.get(srcOf(c).split('?')[0]);if(!L||!L.length)return false;
 const G=project(e.x,e.y),u=unitAt(e.x,e.y);if(!u||!G)return false;const h=Hq(c),mh=med(L.map(q=>q.h)),mb=med(L.map(q=>q.b));if(!(h>0&&mh>0))return false;
 const g=s.ref.visU*u/(mh*h),P=c.points,top=Math.min(P[0][1],P[1][1]),fy=top+h*mb,cx=(P[0][0]+P[1][0])/2,dy=G.y+s.ref.footU*u-fy;
 if(!Number.isFinite(g)||g<.4||g>2.5||!Number.isFinite(dy))return false;
 c.points=P.map(([x,y,...r])=>[cx+(x-cx)*g,fy+(y-fy)*g+dy,...r]);c.r1377Fit=true;stats.fit=(stats.fit||0)+1;return true;}
/* R1392j(R1376 '최종보스 교주는 끝까지 한 인물, 체력 따라 색만 짙어짐'): 표 darkBy=[형태 경계…] 면 같은 새 시트를 체력 형태마다 한 단계씩 어둡게 —
   오프스크린 캔버스에 brightness·contrast 로 한 번 구워 둔다(게임 ctx.filter 는 쓰지 않음, Three 기록기 Legacy 함정) */
const DARK=new Map(),DARK_K=[1,.86,.74,.62];
function darkImg(im,path,k){const key=path+'|'+k;let v=DARK.get(key);if(v!==undefined)return v;v=null;try{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(w>0&&h>0&&typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.filter='brightness('+k+') contrast(1.1) saturate(1.15)';x.drawImage(im,0,0);v=cv;}}catch(_){v=null;}DARK.set(key,v);return v;}
function formOf(e,t){const r=e&&e.maxHp>0&&Number.isFinite(e.hp)?e.hp/e.maxHp:1;return r>t[0]?0:r>t[1]?1:r>t[2]?2:3;}
/* R1504: 새 시트가 아직 안 읽혔을 때(처음 나온 몹·일기토 보스 등장 직후) 엔진 옛 그림이 1~8프레임 보이던 것 → 처음 1.5초 동안은 옛 몸 그림을 투명하게(alpha 0, 명령은 그대로 둬 기존 '시트 안 읽힘 → 엔진 그림' 검사와 맞음) 비운다(시트가 끝내 안 오면 1.5초 뒤 옛 그림으로 되돌려 사라지지 않게). */
const LOADT=new WeakMap();
function loadBlank(e,cmds,st0,c){const t=T();let t0=LOADT.get(e);if(t0==null){t0=t;LOADT.set(e,t0);}if(t-t0>1.5)return;if(!c||c.r1504Blank)return;c.style={...(c.style||{}),globalAlpha:0};c.r1504Blank=1;stats.loadBlank=(stats.loadBlank||0)+1;}
/* R1649(대수문장 01·02·04·06 공격 그림에서 망토가 직선으로 잘리던 것): 한 장에 네 자세가 붙은 옛 엔진 그림은 자세마다 테두리 다각형으로 오려 그린다(기록기 clips).
   그 선은 옛 그림에만 맞으므로 새 그림으로 바꾼 명령에서는 빼고, 옛 그림을 보스 배율로 키울 때는 같은 배율로 옮긴다. 몸을 그리기 전부터 걸려 있던 바깥 오려내기는 그대로 둔다.
   목록 안의 것은 다른 명령도 함께 쓰므로 고치지 않고 새로 만든다 */
const outerClips=()=>typeof ctx!=='undefined'&&Array.isArray(ctx?.clips)?ctx.clips.length:0;
function dropClips(c){const n=outerClips();if(Array.isArray(c.clips)&&c.clips.length>n)c.clips=c.clips.slice(0,n);}
function moveClips(c,f){const n=outerClips();if(Array.isArray(c.clips)&&c.clips.length>n)c.clips=c.clips.map((q,i)=>i<n?q:{...q,paths:q.paths.map(p=>({...p,points:p.points.map(f)}))});}
function place(e,s,D,c,S,f,sg,cmds,st0){let im=img(S.path);if(!im){stats.waiting++;try{loadBlank(e,cmds,st0,c);}catch(_){}return false;}
 if(Array.isArray(D.darkBy)){const k=DARK_K[formOf(e,D.darkBy)];if(k<1)im=darkImg(im,S.path,k)||im;}
 /* R1392m: 표 phaseDark='<폴더>/' 면 보스 단계(e.phase) 1 이상(루시퍼 가면 공개·거짓 빛 붕괴)에 같은 이름의 '흰 날개가 검게 물든' 시트로 —
    옛 그림 R1239 darkFor(masks-r1239.js) 와 같은 규칙을 새 시트에. 칸·발 자리 같음, 아직 안 읽혔으면 1단계 시트 그대로 */
 let ip=S.path;/* R1392n: 실제로 그린 시트 경로 — 그리기 명령·죽음 연출(keepLook→R462)이 같은 판을 쓰게(밝은 경로가 남아 죽을 때 흰 날개로 돌아가던 것) */
 if(D.phaseDark&&Number(e.phase)>=1){const dp=D.phaseDark+String(S.path).slice(String(S.path).lastIndexOf('/')+1),di=img(dp);if(di){im=di;ip=dp;stats.phaseDark=(stats.phaseDark||0)+1;}}
 if(e.r2291&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e)){const t=window.__STORYWORLD_MOB_ROSTER_R2291__?.tinted(ip,e.r2291.tint);if(t){im=t.image;ip=t.path;}}/* R2291: 색을 입혀 따로 구운 시트 */
 const G=project(e.x,e.y),u=unitAt(e.x,e.y),R=s.ref;if(!u||!G)return false;
 /* R1435 시트 배율표(mob-uniform-r1435-data.js 가 붙이는 S.k): 같은 몹의 다른 시트보다 크게·작게 그려진 시트만 발 줄·가운데 기준으로 맞춘다 */const sk=(u35?(S.k>0?S.k:1)*/* R1435c 칸 배율(발록 공격 준비 칸처럼 그 칸만 크게 그려진 그림) */(Array.isArray(S.fk)&&S.fk[f]>0?S.fk[f]:1):1)*(/* R1472 칸 배율(한 단계 작게 다시 그려진 칸, 시트 경로로) — R1435 칸 배율을 이미 가진 시트는 그대로 */Array.isArray(S.fk)?1:(()=>{try{const M=M72();return M?M.fk(S.path,f):1;}catch(_){return 1;}})()),/* R1435b 보스 배율 */bk=u35&&(e.boss||e.midboss)?bossK(e,BK.get(e)?.h>0?BK.get(e).h:/* 아직 못 쟀으면 지금 그릴 칸의 알파 키로 어림 */(()=>{const v=abox({image:im,sourcePath:ip,sourceRect:[f*D.cell,0,D.cell,D.cell]});return v&&v.h>0?v.h*D.cell/(S.vis||D.vis)*R.visU*sk:R.visU;})()):1,vis=R.visU*u*bk,kk=vis/(S.vis||D.vis)*sk,/* R1435(사용자 "거미가 하늘에 떠다니는거 같은거 땅에서 기어다니게"): 새 그림 다리형 몹(표 full, float 아님)인데 배운 발 줄이 몸 키의 4% 넘게 떠 있으면(엔진 옛 그림이 날던 몹·뜬 그림 — 보랏빛 알집지기 12%, 뿌리 추적자 9%) 몹의 땅 자리에 세운다 */gnd=u35&&D.full&&(D.r1395||D.r1392)/* 부유형 표시(float)를 가진 표만 — 표시가 없으면 다리형 */&&!D.float&&!D.hover&&R.footU<-.04*R.visU,foot=G.y+(gnd?0:R.footU)*u*bk,cx=G.x+R.cxU*u*sg*bk,cell=D.cell,w=cell*kk,x0=cx-sg*D.cx*kk;
 /* 칸마다 실제 몸 아래 끝(표 feet)을 대기 발 줄에 — Dots 칸끼리 발이 12~15px 오르내리던 것(R1377b QA) */const fr=Array.isArray(S.feet)?Number(S.feet[f]):NaN,y0=foot-(fr>0&&fr<=cell?fr:D.foot)*kk;
 if(![kk,x0,y0,w].every(Number.isFinite)||kk<=0)return false;
 for(let i=cmds.length-1;i>=st0;i--){const k=cmds[i];if(k!==c&&k?.kind==='image'&&k.r620Ghost&&k.owner?.kind==='enemy')cmds.splice(i,1);}
 c.points=[[x0,y0],[x0+sg*w,y0],[x0+sg*w,y0+w],[x0,y0+w]];c.image=im;c.sourcePath=ip;c.imageSize=[cell*S.n,cell];c.sourceRect=[f*cell,0,cell,cell];c.r1377=true;dropClips(c);
 /* 뒤 단계(R1229 발록 크기 고정)가 이 칸을 몸으로 알아보고 한 배율로 맞추게 몸 키·발 자리를 남긴다 */c.r1377Vis=vis;c.r1377Foot=[cx,foot];c.r1435B=bk;c.r1435H=w;
 /* R1416: 죽음 연출(R462)이 이 칸을 그대로 쓰게 지금 그린 새 그림 칸을 남긴다(발 기준점·몸 키·좌우 포함) */try{keepLook(e,ip,[f*cell,0,cell,cell],[D.cx,fr>0&&fr<=cell?fr:D.foot],(S.vis||D.vis)/sk,vis,sg<0,c,cell,e.r2291&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e)?null:deathOf(D));}catch(_){}
 stats.swapped++;return true;}
// R1416(사용자 2026-12-02 "몹들죽을때예전몹그림안나오게"): 몹마다 마지막으로 그린 새 그림 칸. R462 재 소멸이 이걸 먼저 쓴다(옛 엔진 그림·옛 Dots 죽음 시트 대신).
const LOOKS=new Map();
/* R1454(사용자 2026-12-09 발록 Gemini 죽음 6칸): 표에 death_side 시트가 있는 몹은 R462 재 소멸이 마지막 칸 대신 그 6칸을 쓰게 시트 정보를 남긴다 */
function deathOf(D){const S=D&&D.sheets&&D.sheets.death_side;if(!S||!S.path||!(S.n>0))return null;try{img(S.path);}catch(_){}/* 죽기 전에 미리 읽어 둔다 */
 return {path:S.path,n:S.n,cell:D.cell||512,cx:S.cx||D.cx||256/* R2935: 등짐이 뒤로 무너지는 시트는 몸 가운데가 칸 가운데가 아니다 */,foot:D.foot||488,feet:Array.isArray(S.feet)?S.feet.slice():null,vis:S.vis||D.vis};}
function keepLook(e,path,rect,pivot,vh,vis,flip,cmd,cell,death){if(!e||e.id==null)return;const z=typeof zoom==='number'&&zoom>0?zoom:1;let L=LOOKS.get(e.id);
 if(!L){if(LOOKS.size>300){const it=LOOKS.keys();for(let i=0;i<60;i++)LOOKS.delete(it.next().value);}L={r1416:true,frame:{assetFrame:{}}};LOOKS.set(e.id,L);}
 const A=L.frame.assetFrame;A.sourceRect=rect;A.pivot=pivot;A.visibleHeight=vh;L.path=path;L.h=vis/z;L.flip=!!flip;L.name=e.name;L.nativeId=e.nativeId;L.id=e.id;L.t=T();L.cmd=cmd||null;L.cell=cell||0;L.z=z;L.death=death||null;}
function lookOf(id){const L=LOOKS.get(id);/* 오래된 칸(3초 넘게 새 그림으로 안 그려짐 — 3D 로 바뀜 등)은 쓰지 않는다 */if(!L||!L.path||!(T()-L.t<=3))return null;
 /* R1418(외부 검수 "발록은 죽는 순간 작아짐"): 몸 키는 놓을 때 값이 아니라 그 프레임 마지막 그리기 명령 크기 — R1229 발록 크기 고정 등 뒤 단계가 칸을 키운다(헤드리스 244px→죽음 126px) */
 let h=L.h;try{const P=L.cmd&&L.cmd.points,vh=L.frame.assetFrame.visibleHeight;if(Array.isArray(P)&&P.length>=4&&L.cell>0&&vh>0&&String(L.cmd.sourcePath||'').includes(L.path)){const hc=Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1]),v=hc*vh/L.cell/(L.z||1);if(Number.isFinite(v)&&v>0&&v/L.h>.25&&v/L.h<4)h=v;}}catch(_){}
 const {cmd,cell,z,...R}=L;return {...R,h,frame:{assetFrame:{...L.frame.assetFrame,sourceRect:L.frame.assetFrame.sourceRect.slice(),pivot:L.frame.assetFrame.pivot.slice()}}};}
/* R1435b(사용자 2026-12-07 "모든 보스몹크기 일반몹1.6배이상은 되게해서 확실히 보스 티가 나도록"): 보스(e.boss)는 같은 지역 일반 몹 몸 키(종류별 중앙값)의 1.6배,
   중간보스(e.midboss)는 1.3배에 못 미치면 그만큼만 키워 그린다(이미 크면 그대로 — 발록 R1229 ×1.66 같은 기존 크기 규칙 위에 또 곱하지 않는다. 판정·체력은 그대로).
   · 표 있는 보스는 place() 가 기준 몸 키·발 줄에 같은 배율을 곱해(죽음 연출 칸 정보까지) 그리고, 그 밖의 그리기 명령(표 없는 보스의 엔진 그림·그림자)은 맨 끝에 발 자리 기준으로 키운다.
   · 지역 일반 몹 키는 굳힌 기준(표 몹) 또는 엔진 그림 알파 키(표 없는 몹, 12번 재고 끝)로 모아 기기에 적어 둔다(storyworld.r1435.zoneN) → 다음 판에는 첫 칸부터 그 크기.
   · 그 지역 일반 몹을 아직 못 봤으면 다른 지역 중앙값, 그것도 없으면 그대로. 기준이 나중에 생기면 0.5초쯤에 걸쳐 자란다(한 번). */
const KEYZ='storyworld.r1435.zoneN',ZN=new Map(),NB=new WeakMap(),BK=new WeakMap(),/* 문턱 1.6·1.3 에 여유 5%: 기준은 굳힌 대기 몸 키라 자세·잰 방법에 따라 화면 실측이 3~4% 낮게 나온다(뿌리의 문지기 실측 1.56) */BOSS_K=1.68,MID_K=1.365,BOSS_MAX=2.2;let saveZT=0;
const zid=()=>typeof room!=='undefined'&&room?.id?String(room.id):'';
(function(){try{const o=JSON.parse(localStorage.getItem(KEYZ)||'null');if(!o||o.v!==1||!o.z)return;for(const k in o.z){const v=o.z[k];if(typeof v==='number'&&v>0&&v<400&&Number.isFinite(v))ZN.set(k,{n:v,m:new Map()});}}catch(_){}})();
function saveZone(){if(saveZT)return;saveZT=1;const run=()=>{saveZT=0;try{const z={};let i=0;for(const [k,Z] of ZN)if(Z.n>0&&i++<400)z[k]=+Z.n.toFixed(4);localStorage.setItem(KEYZ,JSON.stringify({v:1,z}));}catch(_){}};try{setTimeout(run,1500);}catch(_){run();}}
/* R1838: 싸우는 동안 보스의 크기는 변하지 않는다. 보스가 부른 부하가 일반 몹 기준을 바꿔 맞서 싸우던 보스가 1.71배에서 1.10배로 줄거나 1.00배에서 1.68배로 커졌다
   → 싸움이 시작되면 그때의 배율을 그 보스에 못 박고(b.L, 광폭화처럼 몸이 스스로 커지는 것은 그대로 보임), 그 싸움에서 처음 본 몹은 지역 기준에 넣지 않는다(다시 도전해도 같은 크기). 기준을 아직 모르면 처음 알게 될 때 한 번만 자란다 */
let duel={t:-9,z:''};
/** 분신의 본체: 분신은 늘 본체와 같은 배율로 그린다 */const sourceOf=e=>{try{const id=e.r61Summoned?.owner??e.r61Summon?.owner;return id==null?null:(room.enemies||[]).find(o=>o&&o!==e&&o.id===id&&!o.r61Clone)||null;}catch(_){return null;}};
const inFight=e=>{try{if(e.attack||e.r61Action||Number(e.rangedWindup)>0||Number(e.hp)<Number(e.maxHp))return true;const p=typeof player==='object'&&player;return !!p&&Math.hypot(p.x-e.x,p.y-e.y)<7;}catch(_){return false;}};
function noteNormal(key,h){const z=zid();if(!z||!(h>0)||!Number.isFinite(h))return;let Z=ZN.get(z);if(Z&&Z.n>0&&!Z.m.has(key)&&duel.z===z&&Math.abs(T()-duel.t)<.5)return;if(!Z)ZN.set(z,Z={n:0,m:new Map()});Z.m.set(key,h);
 const v=[...Z.m.values()].sort((a,b)=>a-b),n=v.length%2?v[(v.length-1)/2]:(v[v.length/2-1]+v[v.length/2])/2;if(!(Math.abs(Z.n/n-1)<.02)){Z.n=n;saveZone();}}
function zoneN(){const Z=ZN.get(zid());if(Z&&Z.n>0)return Z.n;const v=[];for(const q of ZN.values())if(q.n>0)v.push(q.n);if(!v.length)return 0;v.sort((a,b)=>a-b);return v[v.length>>1];}
/* 표 없는 몹·보스의 엔진 그림 몸 키(알파 키 × 그린 칸 키 ÷ 화면 한 칸) — 0.05초 간격 12번까지만 잰다 */
function ownH(e,cmds,st0,normal,key,tab){let q=NB.get(e);if(!q)NB.set(e,q={L:[],t:-9,h:0,f:0,nv:0,done:false});const s=tab?ST.get(e):null,R=s&&s.ref&&!s.ref.prov?s.ref:null,
  /* 표 몹은 '실제 그린 몸 키 ÷ 기준 몸 키' 비율을 재서 지금 기준 키에 곱한다(기준이 굳는 0.6초 동안 값이 움직여도 비율은 같다) */val=()=>tab?(R?q.f*R.visU:0):q.f,
  note=()=>{const h=val();if(normal&&h>0&&q.L.length>=6&&!(Math.abs(q.nv/h-1)<.005)){q.nv=h;noteNormal(key||'~'+String(e.nativeId||'')+'|'+String(e.name||'').replace(/\s+\d+$/,'').trim(),h);}return q.h=h;};
 if(q.done)return note();const c=bodyCmd(cmds,st0),t=T();if(!c||(t>=q.t&&t-q.t<.05))return q.h;if(tab&&(!R||!c.r1377||!(c.r1377Vis>0)))return q.h;
 const v=abox(c),u=unitAt(e.x,e.y);if(!v||!(v.h>0)||!u)return q.h;q.t=t;q.L.push(tab?v.h*(c.r1435H>0?c.r1435H:Hq(c))/c.r1377Vis:v.h*Hq(c)/u/(c.r1435B>0?c.r1435B:1));if(q.L.length>=4)q.f=med35(q.L);
 if(q.L.length>=12)q.done=true;return note();}
function bossK(e,hU){if(!u35||!e)return 1;const K=e.boss?BOSS_K:e.midboss?MID_K:0;if(!K)return 1;const src=e.r61Clone&&sourceOf(e);if(src&&BK.get(src)?.k>0)return BK.get(src).k;const t=T();let b=BK.get(e);if(!b)BK.set(e,b={k:0,t,seen:t});if(t<b.seen)b.seen=t;
 let N=zoneN();if(N>0&&hU>0&&Math.abs(N/hU-1)<.012&&!ZN.get(zid())?.m.size)N=0;/* 이번에 잰 몹이 없는데 적어 둔 값이 이 보스의 키와 똑같으면, 예전에 제 분신을 재서 적은 값이다 */if(b.L){duel.t=t;duel.z=zid();}if(!b.L&&!(N>0)||!(hU>0)){b.t=t;return b.k||1;}const tg=b.L||Math.max(1,Math.min(BOSS_MAX,K*N/hU));if(!b.L&&t-b.seen>=.6&&NB.get(e)?.done&&inFight(e))b.L=tg;
 if(!b.k)b.k=t-b.seen<.25?tg:1;if(t-b.seen<.25)b.k=tg;/* 처음 0.25초는 재는 값이 모이는 대로 바로 맞춘다(그 뒤로는 천천히) */else if(Math.abs(tg/b.k-1)>.004){const dt=Math.max(0,Math.min(.1,t-b.t));b.k+=(tg-b.k)*Math.min(1,dt*6);}b.t=t;s35.boss=(s35.boss||0)+1;return b.k;}
function want35(e){if(!u35||!e||e.persona||e.disabled)return false;if(e.boss||e.midboss)return true;if(!(e.hp>0)||e.r170Tower)return false;const q=NB.get(e);return !(q&&q.done);}
/* R2275: 표 없는 보스·중간보스(첫 동료의 악마잔영·숨이 끊긴 전령의 그림자)는 엔진 그림을 위 1.3~1.6배로 키워 그리는데, 엔진 죽음은 명목 키로 그려 죽는 순간 몸이 작아졌다
   → 마지막으로 화면에 그린 칸(그림·칸·발 자리·높이·좌우)을 남긴다. R462 가 엔진 죽음 몸을 이 값으로 맞춘다. lookOf(새 그림)와는 따로라 재 소멸·R92 고르기는 그대로 */
const ENG=new Map();
function keepEngine(e,cmds,st0){if(!(e.hp>0)||e.id==null)return;const c=bodyCmd(cmds,st0),G=project(e.x,e.y);if(!c||!G)return;const m=/assets\/[^?#]+/.exec(srcOf(c));if(!m)return;
 const P=c.points,sr=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect:c.imageSize&&[0,0,c.imageSize[0],c.imageSize[1]];if(!sr||!(sr[2]>0&&sr[3]>0))return;
 const w=P[1][0]-P[0][0],h=Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1]),z=typeof zoom==='number'&&zoom>0?zoom:1;if(!(h>4)||!(Math.abs(w)>1))return;
 ENG.delete(e.id);ENG.set(e.id,{path:m[0],rect:sr.slice(0,4),pivot:[(G.x-P[0][0])/w*sr[2],(G.y-P[0][1])/(P[3][1]-P[0][1])*sr[3]],h:h/z,flip:w<0,t:T()});if(ENG.size>40)ENG.delete(ENG.keys().next().value);}
function engineLook(id){const L=ENG.get(id);return L&&T()-L.t<=3?{path:L.path,h:L.h,flip:L.flip,frame:{path:L.path,assetFrame:{sourceRect:L.rect.slice(),pivot:L.pivot.slice(),visibleHeight:L.rect[3]}}}:null;}
function post35(e,cmds,st0){size35(e,cmds,st0);if(u35&&e&&(e.boss||e.midboss)&&!e.persona&&!entry(e))keepEngine(e,cmds,st0);}
function size35(e,cmds,st0){if(!u35||!e||e.persona||e.disabled)return;const D=entry(e),s=ST.get(e);
 /* 몸 키는 표의 기준 값(visU)이 아니라 마지막에 실제로 그린 칸의 알파 키로 잰다 — 표 vis 가 시트의 실제 몸 키와 다른 몹(코어 오염체: 기준 3.9, 실제 2.9)에서 보스가 덜 커지던 것 */
 if(!(e.boss||e.midboss)){if(!(e.hp>0)||e.r170Tower||e.r61Clone||e.r61Summoned)return;/* R1838: 보스의 분신과 보스가 부른 몹도 넣지 않는다 — 세이렌 모르가 제 분신(키 3.86)의 1.68배로 커졌다 *//* R1829: 움직이지 않는 탑형 적(일곱 기둥 등)은 몸이 아니라 조형물이라 '지역 일반 몹 키'에 넣지 않는다 — 기둥만 먼저 재지면 dist05 값이 2.22→6.32 가 되어 보스가 2.8배로 커졌다 */ownH(e,cmds,st0,true,D?typeKey(e,D):null,!!D);return;}
 const h=ownH(e,cmds,st0,false,null,!!D),q=BK.get(e);if(q)q.h=h;const k=D&&s&&s.ref?(q?q.k:1)||1:bossK(e,h);if(!(k>1.001))return;const G=project(e.x,e.y);if(!G)return;const grow=p=>[G.x+(p[0]-G.x)*k,G.y+(p[1]-G.y)*k];
 for(let i=st0;i<cmds.length;i++){const c=cmds[i];if(!c||c.r1435B||c.owner?.kind!=='enemy'||!Array.isArray(c.points))continue;c.points=c.points.map(grow);moveClips(c,grow);c.r1435B=k;
  if(c.r1377Vis>0){c.r1377Vis*=k;if(Array.isArray(c.r1377Foot))c.r1377Foot=[G.x+(c.r1377Foot[0]-G.x)*k,G.y+(c.r1377Foot[1]-G.y)*k];}}}
/* R4031(사용자 12-31 "필요할 때만 받기"): 3D 몸(R1410·R1590)이 서는 몹은 2D 명령이 자리·키를 재는 데만 쓰이고 화면에는 안 그려진다 → 서 있는 시트 한 장만 받는다.
   3D 가 꺼졌거나 그 몹의 3D 가 없으면 바로, 모델이 10초 넘게 안 오거나 몸이 4초 넘게 안 보이면(마릿수 한도) 그때 나머지를 모두 받아 예전대로 그린다. 끄기: localStorage storyworld.r4031.lite=off */
let lite31=true;try{lite31=localStorage.getItem('storyworld.r4031.lite')!=='off';}catch(_){}
const standKey=D=>D.sheets?.idle_side?'idle_side':D.full?(D.sheets?.[(D.neutral||{}).k||'walk_side']?(D.neutral||{}).k||'walk_side':D.sheets?.atk_side?'atk_side':null):null;
const M10=()=>window.__STORYWORLD_MOB3D_R1410__,B90=()=>window.__STORYWORLD_BOSS3D_R1590__;
/** 이 몹의 3D: 'on' 보임 · 'load' 모델 오는 중 · 'wait' 모델은 있는데 안 보임 · 'new' 아직 안 고름 · 'no' 없음 */
function body31(e){try{const m=M10();if(!lite31||m?.host3d?.()!==true)return 'no';const a=m.body3d(e),b=B90()?.body3d?.(e)||'no';for(const k of ['on','load','wait','new'])if(a===k||b===k)return k;}catch(_){}return 'no';}
const lane31=()=>{try{return lite31&&M10()?.lane?.()===true;}catch(_){return false;}};
const LIMIT31={load:10,wait:4,new:1.5};
function light(e,s,D,t,drawn){if(s.pre===1||!standKey(D))return false;const b=body31(e);if(b==='no')return false;const dt=Math.max(0,Math.min(.1,t-(s.t31??t)));s.t31=t;s.gone31=b==='on'?0:(s.gone31||0)+(drawn?dt:0)/* 화면 밖이라 그리지 않는 동안은 세지 않는다 */;return !(s.gone31>LIMIT31[b]);}
const loadSheet=(D,S)=>{img(S.path);if(D.phaseDark)img(D.phaseDark+String(S.path).slice(String(S.path).lastIndexOf('/')+1));};
function sheetsFor(D,lite){const k=lite?standKey(D):null;return k?[D.sheets[k]]:Object.values(D.sheets||{});}
function post(e,cmds,st0){const D=entry(e);if(!D)return;stats.posts++;const s=stOf(e),t=T();track(e,s);
 /* 처음 본 몹이면 시트를 모두 미리 불러 둔다(첫 위 공격이 엔진 그림으로 새지 않게) */const c=bodyCmd(cmds,st0),lite=light(e,s,D,t,!!c);if(lite?!s.pre:s.pre!==1){if(!lite&&s.pre===2)stats.filled31=(stats.filled31||0)+1;s.pre=lite?2:1;s.was31||=lite;for(const S of sheetsFor(D,lite))loadSheet(D,S);}
 if(!c)return;
 if(!(e.hp>0)){/* R1736 흐려지는 동안은 마지막 자세·좌우 그대로 */if(s.fin&&s.ref&&place(e,s,D,c,...s.fin,cmds,st0))stats.falling=(stats.falling||0)+1;return;}
 // 엔진이 e.attack 없이 공격 그림만 바꾸는 몹(표 atkArt) — 그 그림이 보이는 동안을 한 번의 공격으로 읽는다
 const src=srcOf(c),aa=Array.isArray(D.atkArt)&&D.atkArt.some(b=>src.includes(b));if(aa&&!s.artAtk)s.artT0=t;s.artAtk=aa;
 const a=attackOf(e,s,t),hurt=!a&&e.hitTimer>0&&!(!D.sheets.hit_side&&s.move>.5&&!(e.stunned>0||e.frozen>0)&&D.sheets['walk_'+s.dir]);/* R1439 피격 시트 없는 몹이 걷는 중 맞으면 대기 시트로 미끄러지지 않고 걷기 유지 */if(u35&&s.ref&&s.ref.prov)adopt35(e,s,D);
 if(!a){s.akey=null;/* 손본(R974·R1029) 칸은 기준을 흔들어 평소엔 안 배우지만, 그런 칸만 오는 보스(악몽왕 떠 있는 p4)는 첫 기준만 거기서 잡는다 */if(!c.r974&&!c.r1029||!s.ref)remember(e,s,D,c);}
 else if(!s.ref&&(D.anyRef||hasSheets(D)))remember(e,s,D,c,true);/* R1408 처음부터 때리는 몹도 임시 기준 */
 if(!s.ref){stats.noRef++;last={id:e.nativeId,why:'no-ref',src:srcOf(c).slice(-64),rect:Array.isArray(c.sourceRect)?c.sourceRect.map(Math.round):null,marks:[!!c.r974,!!c.r1029]};return;}
 let S=null,f=0,sg=1,k='';
 /* R1462 악성 사념체 고유 스킬 시전(e.r1462Cast, thoughtform-r1462.js): 표에 skill_cast_side 가 있으면 시전 동안 그 시트를 진행도로(영웅 쪽을 봄) */
 const CS2=D.sheets.cast_side,ct=CS2&&e.r1346CastT!=null?t-e.r1346CastT:-1;/* R1464 사몽 보스 고유 스킬 시전 자세(Dots cast_side6): 시전한 뒤 시트 한 번 도는 동안 몸 그림 */
 const cs=e.r1462Cast,CS=cs&&D.sheets.skill_cast_side;if(CS&&t>=cs.t0&&t<cs.t1){k='skill_cast_side';S=CS;f=Math.max(0,Math.min(S.n-1,Math.floor((t-cs.t0)/Math.max(.05,cs.t1-cs.t0)*S.n)));sg=faceSg(e,D,s.ref.flip);}
 else if(CS2&&ct>=0&&ct<CS2.n/(CS2.fps||10)&&!(e.hitTimer>0&&!a)){k='cast_side';S=CS2;f=Math.max(0,Math.min(CS2.n-1,Math.floor(ct*(CS2.fps||10))));const h=heroDir(e);sg=h&&h.dir==='side'?h.sg:faceSg(e,D,s.ref.flip);}
 else if(a){if(s.akey!==a.key){s.akey=a.key;const h=heroDir(e);s.adir=h?.dir||'side';s.asg=h?.sg||1;}
  k='atk_'+s.adir;S=D.sheets[k];if(S){f=cell72('atkCell',S.n,a,atkCell(S.n,a));sg=s.adir==='side'?s.asg:1;}}
 else if(hurt){k='hit_side';S=D.sheets[k];if(S){f=cell72('hitCell',S.n,1-Math.min(1,e.hitTimer/.15),Math.max(0,Math.min(S.n-1,Math.floor((1-Math.min(1,e.hitTimer/.15))*S.n))));sg=faceSg(e,D,s.ref.flip);}
  /* 피격 시트가 없으면 엔진 피격 그림(크기·발 자리가 다른 그림) 대신 같은 대기 시트로 — 한 모습 유지 */else if(D.sheets.idle_side){k='idle_side';S=D.sheets[k];f=Math.floor(t*(S.fps||6))%S.n;sg=s.ref.flip;}}
 else if(s.move>.5&&!(e.stunned>0||e.frozen>0)){k='walk_'+s.dir;S=D.sheets[k];if(S){f=stepCell(s,S,t);sg=s.dir==='side'?s.sideSg:1;}}
 else{k='idle_side';S=D.sheets[k];if(S){f=Math.floor(t*(S.fps||6))%S.n;sg=faceSg(e,D,s.ref.flip);}}
 /* R1395 전면 재설계 몹(표 full=1): 새 시트에 대기·피격(또는 그 방향)이 없으면 옛 엔진 원화 대신 같은 배우 새 시트의 중립 칸(표 neutral, 기본 walk_side 0칸)을
    같은 몸 키·발 줄로 — Dots QA "필수 6장만이면 대기·첫 피격에 이전 원화가 선택됨". 좌우는 R444 얼굴 방향(공격 중이면 휘두르는 쪽) */
 if(!S&&D.full){const N=D.neutral||{k:'walk_side',f:0},NS=D.sheets[N.k]||D.sheets.atk_side;if(NS){S=NS;f=Math.max(0,Math.min(NS.n-1,N.f|0));sg=a&&s.adir==='side'?s.asg:faceSg(e,D,s.ref.flip);k=(k||'idle_side').split('_')[0]+'_n';}}
 /* R4031: 서 있는 시트만 받은 몹은 무엇을 하든 그 칸으로(3D 몸의 자리와 키). 나머지를 막 받기 시작한 몹도 그 시트가 올 때까지는 서 있는 그림 */
 if(lite||s.was31&&S&&!img(S.path)){const q=standKey(D);S=D.sheets[q];f=q==='idle_side'?Math.floor(t*(S.fps||6))%S.n:Math.max(0,Math.min(S.n-1,(D.neutral?.f)|0));sg=a&&s.adir==='side'?s.asg:!a&&s.move>.5&&s.dir==='side'?s.sideSg:faceSg(e,D,s.ref.flip);if(lite)stats.lite31=(stats.lite31||0)+1;}
 /* 대기 시트가 없는 보스가 서 있는데 엔진이 대기 그림이 아닌 그림(패턴 연출 그림 — 분노의 귀 p2 연기 손 같은 다른 형체)을 몸으로 그리면 마지막 대기 그림 유지(R1377b QA) */
 const odd=!D.anyRef&&!a&&!hurt&&k==='idle_side'&&!idleOf(D,c);
 if(!S){if((odd||blocked(D,c))&&holdIdle(e,s,c,cmds,st0,k.split('_')[0],a)){last={id:e.nativeId,k,hold:true};return;}const fit=!idleOf(D,c)&&fitEngine(e,s,c);last={id:e.nativeId,why:'no-sheet',k,fit};return;}
 if(!a&&!img(S.path)){/* 공격은 엔진의 공격 그림이 낫다(R1649) */const H=held(e,s,D);if(H)[S,f,sg]=H;}
 if(place(e,s,D,c,S,f,sg,cmds,st0)){s.fin=[S,f,sg];if(D.full)juice(e,s,c,a,hurt,k,sg,t);/* R1472 맞는 순간 멈칫(몸만 90ms 떪) */try{const M=M72();if(M)M.after(e,c,k.startsWith('atk')?a:null,k.startsWith('hit')&&hurt,t);}catch(_){}stats[k.split('_')[0]]++;last={id:e.nativeId,k,f,flip:sg<0};}}
/* R1395 7분야 QA(#1145): full 몹은 칸 위에 몸짓을 더한다(발 줄 고정) — 대기 숨쉬기(키 ±1.2%), 피격 뒤로 젖힘(7°·키 4% 밀림, 0.15초에 걸쳐 풀림),
   공격 앞으로 들이밂(준비 때 살짝 물러났다가 때리는 순간 키 6% 영웅 쪽, 위·아래는 4%). 시트 칸만으로는 0.3·0.7 이 비슷해 보이던 것 */
function juice(e,s,c,a,hurt,k,sg,t){const V=c.r1377Vis,F=c.r1377Foot;if(!(V>0)||!F)return;const fx=F[0],fy=F[1];let ang=0,dx=0,dy=0,sy=1,sx=1;
 if(a){const q=a.ph==='active'?1:a.ph==='windup'?-.35*(a.p||0):Math.max(0,1-(a.p||0));if(s.adir==='side')dx=sg*V*.06*q;else dy=(s.adir==='down'?1:-1)*V*.04*q;}
 else if(hurt){const q=Math.min(1,e.hitTimer/.15);ang=-sg*.122*q;dx=-sg*V*.04*q;}
 else if(/^idle/.test(k)){const b=Math.sin(t*Math.PI*2/2.4);sy=1+.012*b;sx=1-.006*b;}
 if(!ang&&!dx&&!dy&&sy===1)return;const cs=Math.cos(ang),sn=Math.sin(ang);
 c.points=c.points.map(([x,y,...r])=>{const X=(x-fx)*sx,Y=(y-fy)*sy;return [fx+X*cs-Y*sn+dx,fy+X*sn+Y*cs+dy,...r];});c.r1395Juice=1;}
/* R1442: 사몽 전용 그림(R1394 '@samong:<이름>') 몹은 엔진 원본 틀이 다른 이야기 몹이다 — 시트를 읽는 첫 순간·크기 기준을 배우기 전에
   원본 그림(다른 몹)이 1~4칸 번쩍이던 것. 새 칸으로 못 바꾼 몸 그림은 처음 2게임초 동안만 빼고 그린다(시트가 끝내 안 오면 예전처럼 원본) */
const BLANK=new WeakMap();
function blankHost(e,cmds,st0){const n=smName(e);if(!n||!(e.hp>0))return;const D=DATA(),E0=entry(e);if(!E0||!(e.r2291&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e))&&E0!==D['@samong:'+n]&&E0!==D['@samongboss:'+n])return;const c=bodyCmd(cmds,st0);if(!c||c.r1377)return;
 const t=T(),w0=BLANK.has(e)?BLANK.get(e):(BLANK.set(e,t),t);if(t-w0>2)return;const i=cmds.indexOf(c);if(i>=st0){cmds.splice(i,1);stats.blankHost=(stats.blankHost||0)+1;}}
/* R1504: 새 그림이 R248 덮어 그림(owner r248:mob:)에 실렸는데 엔진 자신의 몸 그림(owner enemy:, bodyPath = 옛 그림)이 그대로 남아 새 그림 밑에 겹쳐 그려지던 것.
   무한생존 명단 몹은 엔진 프로필(corrupted_guardian)과 실제 그리는 그림(hallucinated_orderly)이 달라 R248 withoutBody 가 못 숨긴다(격리실 감염 의료인). 새 몸이 실렸으면 같은 몹의 엔진 옛 몸 명령을 뺀다. */
function dropEngineBody(e,cmds,st0){if(!e||!Array.isArray(cmds)||!(e.hp>0))return;let has=false;const id='enemy:'+e.id;
 for(let i=st0;i<cmds.length;i++){const k=cmds[i];if(k?.kind==='image'&&k.r1377&&k.owner?.kind==='enemy'){has=true;break;}}if(!has)return;
 for(let i=cmds.length-1;i>=st0;i--){const k=cmds[i];if(!k||k.kind!=='image'||k.r1377||k.owner?.kind!=='enemy'||k.owner.id!==id)continue;const bp=String(k.owner.bodyPath||'');if(!bp)continue;const sp=srcOf(k).split('?')[0];if(!sp||!(sp.endsWith(bp)||bp.endsWith(sp)))continue;cmds.splice(i,1);stats.dropEngineBody=(stats.dropEngineBody||0)+1;}}
function wants(e){return !!entry(e);}
/* R1438: 방에 들어서면 방 몹 + 무한생존 명단(R600 normal·mid·boss·finaleBoss — 물결·둥지·보스 차례에 처음 나오는 몹)의 시트를 미리 받는다.
   예전엔 처음 그려지는 순간(post 의 s.pre)에야 받기 시작해 받는 동안 엔진 옛 그림이 보였다(헤드리스 로컬도 보스 등장 첫 3프레임). 같은 방은 한 번, 새 방(일기토·다음 단계)은 다시 */
let warmRoom=null,warmRoster=null;stats.warmed=0;
function warm(){try{if(!prefs.on||typeof room!=='object'||!room)return;const ros=room.survivalR600?.roster||null;if(room===warmRoom&&ros===warmRoster)return;warmRoom=room;warmRoster=ros;
 const L=[...(room.enemies||[])];if(ros)for(const k of ['normal','mid','boss','finaleBoss']){const v=ros[k];if(Array.isArray(v))L.push(...v);else if(v)L.push(v);}
 const seen=new Set();const lite=lane31(),warmD=D=>{if(!D)return;for(const S of sheetsFor(D,lite)){const p=S&&S.path;if(!p||seen.has(p))continue;seen.add(p);img(p);if(D.phaseDark)img(D.phaseDark+String(p).slice(String(p).lastIndexOf('/')+1));stats.warmed++;}};
 const DD=DATA(),zz=room.id?String(room.id):'';
 for(const e of L){if(!e||typeof e!=='object')continue;warmD(entry({...e,hp:Math.max(1,+e.hp||1)}));
  /* R1504: 명단 중간보스('중간보스 · 쓰러진 수호병')는 명단 nativeId(dist03-s1)로는 일반 몹 표가 잡히지만 실제로 나올 땐 증원 id(dist03-s1-w1-r1)라 이름 표(중간보스 시트)로 간다 → 이름 표도 함께 미리 받는다(처음 나올 때 옛 그림 1~3프레임) */
  try{const nm=String(e.name||'');if(nm){warmD(byName(DD,zz,nm));warmD(named1452(DD,nm));}}catch(_){}}}catch(err){stats.errors++;lastError=String(err?.message||err).slice(0,160);}}
/* R1504d: 일기토(무한생존 포탈 보스전) 문이 열릴 때·들어갈 때 그 보스의 시트를 미리 받는다 — 방이 바뀐 뒤에야 받기 시작해 등장 직후 1.5초 동안 보스가 투명해지던 것을 줄인다.
   보스 방(host 지역)은 아직 room 이 아니라 entry() 를 못 쓰므로 표를 id@지역·이름으로 직접 찾는다. */
function warmDuel(id,name,zone){try{const D=DATA(),seen=new Set(),zs=[zone,room&&room.id].filter(Boolean).map(String),nm=String(name||'').replace(/^중간보스\s*·\s*/,'');let n=0;
 const lite=lane31(),put=R=>{if(!R)return;for(const S of sheetsFor(R,lite)){const p=S&&S.path;if(!p||seen.has(p))continue;seen.add(p);img(p);if(R.phaseDark)img(R.phaseDark+String(p).slice(String(p).lastIndexOf('/')+1));n++;}};
 for(const z of zs){put(D[String(id)+'@'+z]);if(nm)put(byName(D,z,nm));}put(D[String(id)]);if(nm)put(named1452(D,nm));
 /* R2171: 사몽 단계(sm1006:) 보스의 전용 표는 열쇠가 '@samongboss:' 라 아래 훑기에서 빠져, 문이 열려도 받지 않고 처음 나올 때 옛 그림이 보였다 → entry() 와 같은 차례로 찾는다.
    이름은 똑같을 때만 — 서로 포함되기만 해도 받던 것은 '총지배인'이 맘몬 둘, '미카엘라'가 악성 사념체, '파란불'이 역주행 목격자 시트까지 받게 했다 */
 if(nm&&String(id).startsWith('sm1006:'))put(D['@samongboss:'+nm]||D['@samong:'+nm]);
 /* 보스 방 지역·id 를 정확히 모를 때를 위해 같은 이름(표 name)·같은 id 줄기의 표는 전부(몇 장 안 됨) */
 if(nm||id){for(const [k,R] of Object.entries(D)){if(!R||typeof R!=='object'||!R.sheets||k.charAt(0)==='@')continue;if((nm&&R.name===nm)||(id&&k.split('@')[0]===String(id)))put(R);}}stats.warmedDuel=(stats.warmedDuel||0)+n;return n;}catch(_){return 0;}}
if(typeof setInterval==='function')setInterval(warm,400);
/* R2174(사용자 12-25 "보스방 진입 때 이전 그림자 이미지", "예전 보스 그림자로 이펙트"): 몸 말고 '그 적의 모습 한 장'을 따로 쓰는 자리(보스 이름 카드 R255·컷신 R568·분신 여섯 R162·환영 R61)는
   엔진 e.path(옛 원화)를 읽었다. 지금 몸을 그리는 그림과 같은 차례(불면귀 R760 → 이 표 → 승인 몹 R380·자세 프레임)로 한 칸을 알려 준다.
   kind 'idle'(기본)·'atk'·'front'(정면, 크게 보여 주는 카드·컷신용). {path, crop:{x,y,w,h}, frame:{path,assetFrame}, left:그림이 왼쪽을 보는가, tall:기준 키에 견준 실제 그림 높이(납작한 뿌리는 0.5)}. 새 그림이 없으면 null(부르는 쪽이 원래 그림을 쓴다) */
function portrait(e,kind='idle'){if(!e||e.persona)return null;
 try{const p=window.__STORYWORLD_BULMYEONGWI_R760__?.portrait?.(e);if(p&&p.path){const c=p.crop;return{path:String(p.path),crop:c||null,frame:c?{path:String(p.path),assetFrame:{sourceRect:[c.x,c.y,c.w,c.h],pivot:[c.w/2,c.h],visibleHeight:c.h}}:null,left:false};}}catch(_){}
 const L=e.hp>0?e:{...e,hp:1};
 try{const D=entry(L),N=D&&D.neutral,S=D&&hasSheets(D)?(kind==='atk'&&D.sheets.atk_side)||(kind==='front'&&D.sheets.walk_down)||D.sheets.idle_side||(D.full?(N&&D.sheets[N.k])||D.sheets.walk_side||D.sheets.atk_side:null):null;
  if(S){const cell=D.cell||512,f=kind==='atk'&&S===D.sheets.atk_side?S.n>>1:N&&S===D.sheets[N.k]&&S!==D.sheets.idle_side?Math.max(0,Math.min(S.n-1,N.f|0)):0,ft=Number(S.feet?.[f]),foot=ft>0&&ft<=cell?ft:D.foot||488,vis=S.vis||D.vis||340;
   let path=S.path;if(D.phaseDark&&Number(e.phase)>=1)path=D.phaseDark+path.slice(path.lastIndexOf('/')+1);
   const top=Math.max(0,foot-vis*1.3),im=img(path),box=im?abox({image:im,sourcePath:path,sourceRect:[f*cell,0,cell,cell]}):null;return{path,tall:box?.h>0?box.h*cell/vis:1,crop:{x:f*cell,y:top,w:cell,h:Math.min(cell,foot+12)-top},frame:{path,assetFrame:{sourceRect:[f*cell,0,cell,cell],pivot:[D.cx||cell/2,foot],visibleHeight:vis}},left:false};}}catch(_){}
 try{const f=window.__STORYWORLD_STORY_COMBAT_R54__?.frameFor?.(L,null),r=f?.assetFrame?.sourceRect;
  if(f?.path&&f.r380Mob&&Array.isArray(r))return{path:f.path,crop:{x:r[0],y:r[1],w:r[2],h:r[3]},frame:{path:f.path,assetFrame:f.assetFrame},left:!!f.flip!==!!window.__STORYWORLD_APPROVED_MOBS_R380__?.faceLeft?.(L)};}catch(_){}
 return null;}
/* 크게 한 번 보여 주는 자리(카드·컷신)에서 칸의 빈 여백을 뺀다: 실린 그림의 칸 → 실제로 그려진 테두리. 이 자리는 어차피 원본을 읽으므로 R1718 뒤에서 풀기를 기다리지 않는다 */
const TIGHT=new Map();
function tight(path,c){const im=c&&img(path);if(!im)return c||null;const k=path+'|'+[c.x,c.y,c.w,c.h].join();if(TIGHT.has(k))return TIGHT.get(k);let o=c;
 try{const n=128,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,c.x,c.y,c.w,c.h,0,0,n,n);const d=g.getImageData(0,0,n,n).data;let x0=n,y0=n,x1=-1,y1=-1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(d[(y*n+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1>x0&&y1>y0){const X=Math.max(0,(x0-1)*c.w/n),Y=Math.max(0,(y0-1)*c.h/n);o={x:c.x+X,y:c.y+Y,w:Math.min(c.w,(x1+2)*c.w/n)-X,h:Math.min(c.h,(y1+2)*c.h/n)-Y};}}catch(_){}
 TIGHT.set(k,o);return o;}
window.__STORYWORLD_MOB_DIR_ART_R1377__=Object.freeze({rev:REV,/** R4031 이 몹이 지금 받는 시트가 서 있는 것뿐이면 그 이름 */onlySheet:D=>lane31()?standKey(D):null,standCells,portrait,tight,wants,warmDuel,entryOf:e=>{try{return entry(e);}catch(_){return null;}},deathSheet:e=>{try{return deathOf(entry(e));}catch(_){return null;}},/* R1435b: 표 없는 보스·아직 키를 재는 일반 몹도 맨 바깥 감싸기(R974)가 post 를 부르게 */wants35:e=>{try{return want35(e);}catch(_){return false;}},full:e=>{try{const D=entry(e);return !!(D&&D.full);}catch(_){return false;}},lookOf:id=>{try{return lookOf(id);}catch(_){return null;}},engineLook:id=>{try{return engineLook(id);}catch(_){return null;}},post:(e,cm,st0)=>{try{post(e,cm,st0);blankHost(e,cm,st0);post35(e,cm,st0);dropEngineBody(e,cm,st0);}catch(err){stats.errors++;lastError=String(err?.message||err).slice(0,160);}},
 inspect:()=>({rev:REV,r1435:{on:u35,types:TYPE.size,...s35},installed:!!window.__STORYWORLD_MOVE_DIR_R974__,enemies:Object.keys(DATA()).length,prefs:{...prefs},stats:{...stats},last,lastError}),
 /* R2657: 이 보스의 크기 배율이 정해졌나(그 지역 일반 몹 키와 보스 키를 다 쟀나). 새 3D 가 그때까지 제 키로 버틴다 */sized35:e=>{try{return !u35||!!(NB.get(e)?.done&&BK.get(e)?.k>0);}catch(_){return true;}},set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;if(typeof p.uniform==='boolean'){u35=p.uniform;try{localStorage.setItem(KEY35,JSON.stringify({on:u35}));}catch(_){}}try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}});
})();
