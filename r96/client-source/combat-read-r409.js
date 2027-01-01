// R409 — 사용자 2026-11-08 "전투중에 이펙트 적모형 영웅모형 다 잘들어나게 aaa급게임참고해서 이펙트연출감독 검수로".
//  헤드리스 실측(중앙 코어 이주실 u206, 몹 6마리와 A·S·Q·W·E·R 스킬):
//   ① 회색 로브 몹이 회색 바닥에 묻힌다(외곽선 없음, 명도 차 작음).
//   ② 영웅 쪽 큰 이펙트(R106 육망성 sigil·룬 고리, sig-aura-blue 등)가 몹 몸을 통째로 덮어 누가 어디 있는지 안 보인다.
//   ③ 영웅은 R350 가 이미 가림 옅게·유령으로 살린다(여기서는 테두리만 더한다).
//  AAA 액션 RPG 의 읽기 규칙(디아블로 IV·패스 오브 엑자일·로스트아크 등의 공통 원리 — 자산·코드는 쓰지 않음):
//   - 적은 어두운 테두리 + 붉은 바깥 테(적대 신호), 영웅은 따뜻한 밝은 테 — 배경 명도와 상관없이 실루엣이 선다.
//   - 플레이어 쪽 큰 효과는 적 몸 위에서 옅어진다(작은 타격 불꽃은 그대로 — 타격감은 남긴다).
//   - 적의 예고·탄·위험지대는 절대 옅게 하지 않는다(게임 정보).
//  방법: Three 기록기 명령(frame.commands)을 render 직전에 고친다(R350 과 같은 자리, 바깥쪽에서 먼저 돈다).
//   1) 테두리(outline): 살아 있는 몹·영웅 몸 그림(바뀌지 않는 이미지 명령)을 같은 그림 + 테두리를 구운 캔버스로 바꾼다.
//      구운 캔버스는 원본 잘라낸 칸 둘레에 여백(pad)을 두고, 화면 네 귀퉁이도 그만큼 넓혀 크기·위치가 그대로다.
//      캐시(원본·칸·두께·색) → 같은 프레임 그림은 한 번만 굽는다(텍스처·메시 재생성 없음). 최대 96장, 1.6M 픽셀 넘는 그림은 건너뜀.
//   2) 몹 위 가림 옅게(enemyVeil): 영웅 쪽 이펙트·장면 그림 가운데 몹 몸보다 훨씬 큰 것(1.6배 이상)이 몹 몸을 덮으면
//      덮는 비율만큼 최대 42% 옅게 한다. 작은 타격 그림·적 쪽 그림·바닥 붙은 그림·글자·R350 피 튐은 건드리지 않는다.
//  판정·피해·AI·저장·자산 원본은 바꾸지 않는다(그림만). 끄기: localStorage['storyworld.r409.combatRead']='{"outline":false,"enemyVeil":false,"castBehind":false}'.
(()=>{'use strict';
if(window.__STORYWORLD_COMBAT_READ_R409__)return;
const REV='R409-combat-read-4',KEY='storyworld.r409.combatRead';
let prefs={outline:true,enemyVeil:true,castBehind:true,fastBake:true};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={frames:0,enemyBodies:0,heroBodies:0,outlined:0,baked:0,bakeSkipped:0,cacheEvicted:0,veiled:0,castBehind:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// 적 쪽 그림(R350 과 같은 규칙) — 옅게 하지 않는다.
const ENEMY_ID=/^(r98|r241|r114:(windup|charge|thrown)|r160|r170:hex|r105|r169|r240|r328|r111:boss|r162|r167|r248|r286|r330|r341|story-vfx|enemy|boss|mob|hazard|final\d*-r)/i;
const ENEMY_WORD=/(^|[:_-])(enemy|mob|mobs|boss|hazard|hex|sigil)([:_-]|$)/i;
const HOSTILE_R88=new Set([99,111,213,214,215,251,259,260,261,262]);
function enemySide(o){if(!o)return false;const id=String(o.id||'');return o.pxfSide==='enemy'||o.storyVfx===true||o.enemy===true||o.r98===true||ENEMY_ID.test(id)||ENEMY_WORD.test(id)||(o.r88Final42===true&&HOSTILE_R88.has(Number(o.r88SourceIndex)));}
function bbox(c){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;const add=p=>{if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];};
 if(c.kind==='image'&&Array.isArray(c.points))for(const p of c.points)add(p);else if(Array.isArray(c.paths))for(const path of c.paths)for(const p of path.points||[])add(p);
 return x1>x0&&y1>y0?{x0,y0,x1,y1}:null;}
const areaOf=b=>b?(b.x1-b.x0)*(b.y1-b.y0):0;
const overlap=(a,b)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0));

// ── 테두리 색(색채심리: 적=핏빛 적흑 — 위협, 영웅=따뜻한 상아·금 — 주인공 시선 고정). 두 겹: 바깥 옅은 테 + 안쪽 진한 선.
const LOOK={
 enemy:{outer:'rgba(170,22,26,0.62)',inner:'rgba(14,4,6,0.92)',k:1},
 hero:{outer:'rgba(255,232,170,0.55)',inner:'rgba(40,24,8,0.70)',k:.8}};
// R434(사용자 2026-11-08 "보고한 바탕으로 개선" — 디아블로·이터널 리턴식 실루엣): 상아색 테는 옅은 영웅 그림과 갈색 바닥 위에서 거의 안 보였다.
//  → 영웅 테를 그 영웅 고유색(R302)의 차가운 빛으로(따뜻한 바닥과 보색 대비), 안쪽 선은 더 진하게·조금 두껍게.
//  붉은 계열 고유색(미카엘라·슬레이어·헌터)은 적 테(핏빛)와 섞이지 않게 은색(보조색). 끄기: localStorage storyworld.r434.readability {"heroRim":false}.
const RED_HERO=new Set(['michaela','slayer','hunter']);
function heroRimOn(){try{return JSON.parse(localStorage.getItem('storyworld.r434.readability')||'{}').heroRim!==false;}catch(_){return true;}}
// R821: 흑백 마름모 바닥(찻잔 안의 집)처럼 밝은 무늬 바닥에서는 밝은 테가 흰 칸에 녹는다 → 그 방에서는 R821 이 주는 어두운 테를 쓴다.
function heroLook(){try{const D=window.__STORYWORLD_HERO_GROUND_R821__?.rim?.();if(D&&D.outer&&D.inner)return{key:'hero:'+D.key,outer:D.outer,inner:D.inner,k:Number(D.k)||1.05};}catch(_){}
 try{if(!heroRimOn())return null;const id=typeof player!=='undefined'&&player?String(player.hero||''):'';const P=window.__STORYWORLD_HERO_PALETTE_R302__?.palette?.[id];if(!P)return null;
 const c=RED_HERO.has(id)?(P.sub||[226,232,242]):P.main;return{key:'hero:'+id,outer:'rgba('+c.join(',')+',0.72)',inner:'rgba(6,8,12,0.88)',k:1.05};}catch(_){return null;}}
// R1393(사용자 2026-11-28 "몹들에게 빨간선같은거 둘러있어서 특히 초반몹 뭔가 잘안보임 자연스럽게"): 적 테 색·두께는 enemy-rim-r1393 이 주면 그것을 쓴다
//  (핏빛 바깥 테 → 붉은 기 없는 옅은 먹빛 그늘). 그 파일이 없거나 꺼지면 위 LOOK.enemy(예전 핏빛) 그대로. 캐시 열쇠에 모양 열쇠를 넣어 바꾸면 다시 굽는다.
function enemyLook(){try{const D=window.__STORYWORLD_ENEMY_RIM_R1393__?.look?.();if(D&&D.outer&&D.inner)return D;}catch(_){}return null;}
// R4350(사용자 2026-12-31 카드 "모두 빼기"·"몹·보스 모두 빼기"): 3D 가 뜨기 전에 잠깐 보이는 2D 그림도 둘레선 없이.
//  굽기와 이름표(r409Outlined·r409:outline:…)는 그대로 두고 선 색만 비운다: 여러 3D 덧씌우기가 그 이름표로 몸 그림을 알아보고 크기를 잰다. 되돌리기 storyworld.r4350.outline='on'(3D 와 같은 키)
const LINE4350=(()=>{try{return localStorage.getItem('storyworld.r4350.outline')==='on';}catch(_){return false;}})(),NONE='rgba(0,0,0,0)';
const lookOf=side=>{const L=(side==='hero'?heroLook():enemyLook())||LOOK[side];return LINE4350?L:{...L,outer:NONE,inner:NONE};};
const BUCKETS=[1,2,3,4,6,8,11,15,20];
const bucket=v=>{for(const b of BUCKETS)if(v<=b)return b;return BUCKETS[BUCKETS.length-1];};
const SCREEN_R=2.4;/* 화면에서 바깥 테 두께(px) — 1280×720 기준. 안쪽 선은 그 절반쯤 */
const MAX_PX=1600000,CACHE_MAX=288,CACHE_PX=7000000;
// R992: 모바일은 R980 예산(px('r409-outline'))으로 더 낮춘다. 데스크톱은 7M 그대로.
// R1397: 넉넉한 PC 는 데스크톱 상한을 14M 으로(새 큰 시트에서 7M 이 한 지역 15초 만에 차 버렸다 다시 굽기). 모바일은 R980 예산이 그대로 더 작다.
const deskPx=()=>{try{const v=window.__STORYWORLD_DRAW_CACHE_R1397__?.outlinePx?.(CACHE_PX);return Number.isFinite(v)&&v>0?v:CACHE_PX;}catch(_){return CACHE_PX;}};
const capScale=()=>deskPx()/CACHE_PX;/* 넉넉한 PC 2배, 그 밖 1배 */
const capPx=()=>{const d=deskPx();try{const v=window.__STORYWORLD_MOBILE_MEMORY_R980__?.px?.('r409-outline',d);return Number.isFinite(v)&&v>0?v:d;}catch(_){return d;}};
// R441 렉: 예전 96장 상한은 영웅 동작 칸 + 몹 여러 종의 걷기·공격 칸을 다 못 담아, 꽉 찬 뒤엔 같은 그림을 버렸다 다시 구웠다
//  (헤드리스 40초: ep1a10·dist02·ep1b06 에서 새로 굽기 80~88번 = 버리기 78~84번). 장수 상한을 288 로 올리고 대신 픽셀 합계 7M(약 28MB)로 묶는다.
const BAKE_BUDGET_MS=6;const bakeFrame={n:0,ms:0,at:-1e9};
let processingFrame=false;
const cache=new Map();let cachePx=0;/* key → canvas (삽입 순서 = 오래된 순) */
const ids=new WeakMap();let idSerial=0;
// R441: 주소가 있는 그림(img)은 주소로 열쇠를 삼는다 — 지역을 옮기면 본편이 같은 그림을 새 Image 로 다시 받아(R154) 예전엔 열쇠가 바뀌어
//  같은 영웅 걷기 칸도 지역마다 다시 구웠다. 주소가 같으면 픽셀이 같다. 주소 없는 캔버스(물들인 사본 등)는 예전처럼 물체마다 번호.
const imgId=im=>{if(im&&im.__r1199AlphaOf)return imgId(im.__r1199AlphaOf)+':g';/* R1199·R1211: R111 흑백 사본은 '원본 열쇠+:g' — 구운 칸에 몸 그림(RGB)이 들어가 컬러와 나눠야 하고(R1211), 사본을 다시 만들어도 열쇠는 같다 */let v=ids.get(im);if(!v){const u=typeof im?.currentSrc==='string'&&im.currentSrc||(typeof im?.src==='string'&&im.src)||'';v=u&&!/^blob:/.test(u)?'u:'+u:++idSerial;ids.set(im,v);}return v;};
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
// R1449: 캐시에서 밀려난 테두리 그림은 다시 쓰이지 않는다(같은 그림이 또 필요하면 새로 굽는다). 그런데 렌더러 대기 캐시(R89, PC 60초)와 다른 참조가
//  캔버스를 계속 쥐어 무한생존처럼 몹이 계속 바뀌는 곳에서 상한(PC 53MB)의 3배까지 GPU 에 남았다(실측 156MB).
//  → 밀려난 캔버스에 __swDead 표시(R89 가 보고 GPU 사본을 곧바로 버린다), GRAVE_MS 뒤에는 캔버스 크기를 0 으로 줄여 화소 메모리도 놓는다
//    (그 장면에서 아직 그리는 중일 수 있어 바로 줄이지 않는다. 크기 0 그림은 엔진 drawImage 가 그리지 않고 지나간다).
const GRAVE_MS=1500,grave=[],tnow=()=>{try{return performance.now();}catch(_){return Date.now();}};
function reap(){try{const t=tnow();while(grave.length&&t-grave[0].at>=GRAVE_MS){const c=grave.shift().c;c.width=c.height=0;stats.graveFreed=(stats.graveFreed||0)+1;}}catch(e){fail(e);}}
function bury(c){try{if(!c||c.__swDead)return;c.__swDead=true;grave.push({c,at:tnow()});reap();}catch(e){fail(e);}}
try{setInterval(reap,GRAVE_MS);}catch(_){}
// 알파 0.45 넘는 곳만 실루엣으로(그림 안 반투명 그림자·연기 띠에 테가 붙지 않게).
// R440(사용자 2026-11-09 "영웅 잘 보이게 하는 선이 좀 잘리는 느낌, 어색"): 영웅 테가 가는 칼날(무채색 금속)까지 굵은 관처럼 감싸고,
//  칼끝 옅은 픽셀(알파≤115)에서 뚝 끊겨 '잘린 막대'처럼 보였다 → 영웅 테 실루엣에서 '몸(굵은 부분) 밖의 가는 무채색 금속'을 뺀다.
//  (환도만 — 아래 BLADE_HEROES) 굵은 부분 = 실루엣을 반지름 R(칸 높이의 2.2%)로 깎았다 다시 불린 것(열기). 무채색 = RGB 폭 < 26. 칼날 둘레 1px 도 함께 뺀다.
//  망토 끝·손·장화(베이지·갈색)는 그대로 테를 받는다. 칼날은 바깥 색 테 없이 가는 어두운 선(안쪽 선의 2/3 두께)만 받아 은빛이 바닥 위에서도 읽힌다. 적 테는 바뀌지 않는다.
//  끄기: localStorage storyworld.r409.combatRead {"bladeRim":true} (예전처럼 칼날도 감쌈).
// 환도만: 망토가 베이지라 '가는 무채색' = 칼날로 가를 수 있다. 슬레이어·라우렌처럼 검은 옷의 가는 몸은 무채색이라 몸 테까지 빠져(헤드리스 확인) 넣지 않는다.
const BLADE_HEROES=new Set(['hwando']);
function bladeCut(){if(prefs.bladeRim===true)return false;try{return typeof player!=='undefined'&&BLADE_HEROES.has(String(player?.hero||''));}catch(_){return false;}}
// Binary square erosion/dilation. Each line keeps the count in its zero-padded window.
function morph(mask, width, height, radius, grow) {
 const horizontal = new Uint8Array(mask.length);
 const result = new Uint8Array(mask.length);
 const required = grow ? 1 : 2 * radius + 1;
 for (let y = 0; y < height; y++) {
  const row = y * width;
  let count = 0;
  for (let x = 0; x < Math.min(width, radius + 1); x++) count += mask[row + x];
  for (let x = 0; x < width; x++) {
   horizontal[row + x] = count >= required ? 1 : 0;
   if (x >= radius) count -= mask[row + x - radius];
   if (x + radius + 1 < width) count += mask[row + x + radius + 1];
  }
 }
 const counts = new Uint32Array(width);
 for (let y = 0; y < Math.min(height, radius + 1); y++) {
  for (let x = 0; x < width; x++) counts[x] += horizontal[y * width + x];
 }
 for (let y = 0; y < height; y++) {
  const row = y * width, leaving = (y - radius) * width, entering = (y + radius + 1) * width;
  for (let x = 0; x < width; x++) {
   result[row + x] = counts[x] >= required ? 1 : 0;
   if (leaving >= 0) counts[x] -= horizontal[leaving + x];
   if (entering < horizontal.length) counts[x] += horizontal[entering + x];
  }
 }
 return result;
}
function mask(src,sx,sy,sw,sh,side){const m=makeCanvas(sw,sh),g=m.getContext('2d',{willReadFrequently:true});g.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
 const d=g.getImageData(0,0,sw,sh),a=d.data,N=sw*sh,S=new Uint8Array(N),B=new Uint8Array(N);for(let i=0,j=0;j<N;i+=4,j++)S[j]=a[i+3]>115?1:0;
 if(side==='hero'&&bladeCut()){try{const R=Math.max(2,Math.round(sh*.022)),thick=morph(morph(S,sw,sh,R,false),sw,sh,R,true),steel=new Uint8Array(N);let n=0;
  for(let i=0,j=0;j<N;i+=4,j++)if(S[j]&&!thick[j]&&Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2])<26){steel[j]=1;n++;}
  if(n){const near=morph(steel,sw,sh,1,true);for(let j=0;j<N;j++)if(near[j]&&!thick[j]){S[j]=0;if(a[j*4+3]>40)B[j]=1;}stats.bladeCut=(stats.bladeCut||0)+1;}}catch(e){fail(e);}}
 let solid=0,nb=0,bd=null;for(let j=0;j<N;j++)if(B[j]){nb++;}
 if(nb){const bm=makeCanvas(sw,sh),bg=bm.getContext('2d'),bdat=bg.createImageData(sw,sh);for(let j=0;j<N;j++)if(B[j])bdat.data[j*4+3]=255;bg.putImageData(bdat,0,0);bd=bm;}
 for(let i=0,j=0;j<N;i+=4,j++){if(S[j]){a[i]=a[i+1]=a[i+2]=0;a[i+3]=255;solid++;}else a[i+3]=0;}
 g.putImageData(d,0,0);if(solid<=12)return null;m.r440Blade=bd;return m;}
function dilate(m,r,color,W,H,pad){const c=makeCanvas(W,H),g=c.getContext('2d');const n=r<=2?8:r<=6?12:16;
 for(let ring=r;ring>0;ring-=Math.max(1,r/2.5))for(let i=0;i<n;i++){const t=i/n*Math.PI*2;g.drawImage(m,pad+Math.cos(t)*ring,pad+Math.sin(t)*ring);}
 g.drawImage(m,pad,pad);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,W,H);return c;}
// 그림이 그래픽 카드에 올라가 있는지(쓰는 중이거나 R89 가 쉬게 둔 것). 화면 정보를 알 수 없으면 올라가 있다고 본다.
function uploaded(src){try{const S=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;return !S?.textures||S.textures.has(src)||!!S.r89Idle?.has(src);}catch(_){return true;}}
// R2179 렉: 새 몹 시트는 한 칸이 512×512 인데 화면에는 110px 안팎으로 그려진다. 칸 크기 그대로 구우면 한 장이 0.27M 점이라 상한(PC 14M)에 50장 남짓만 들어가,
//  사몽 P-2 처럼 방향·동작 칸이 100장을 넘는 곳에서는 쓰던 테를 버리고 장면마다 4장씩 다시 구웠다(헤드리스 240장면: 서로 다른 219장을 979번).
//  → 줄여 그려도 화면 점보다 촘촘한 큰 적 칸은 절반 크기로 굽는다(점 1/4). 화면에서는 어차피 그보다 더 줄여 그린다. 영웅 칸은 그대로.
const HALF_CELL=384,HALF_MIN=2.2,pixelRatio=()=>{try{const v=typeof dpr==='number'?dpr:window.devicePixelRatio;return Number.isFinite(v)&&v>0?v:1;}catch(_){return 1;}};
const halfOf=(side,sw,sh,screenW)=>side==='enemy'&&prefs.fastBake!==false&&Math.min(sw,sh)>=HALF_CELL&&sw/(screenW*pixelRatio())>=HALF_MIN;
const cachePxCap=()=>Math.min(CACHE_PX*capScale(),capPx());
function bake(src,sx,sy,sw,sh,r,side,half=false){
 sx=Math.round(sx);sy=Math.round(sy);sw=Math.round(sw);sh=Math.round(sh);if(sw<4||sh<4)return null;
 const key=imgId(src)+(bakeGray?':g':'')+':'+sx+','+sy+','+sw+','+sh+':'+r+':'+(side==='hero'?(heroLook()?.key||side)+(bladeCut()?':b':''):side+(enemyLook()?.key?':'+enemyLook().key:''))+(half?':half':'');let hit=cache.get(key);
 if(hit){cache.delete(key);cache.set(key,hit);return hit;}
 const dw=half?Math.round(sw/2):sw,dh=half?Math.round(sh/2):sh,pad=r+1,W=dw+pad*2,H=dh+pad*2;if(W*H>MAX_PX){stats.bakeSkipped++;return null;}
 // R441 렉: 새 그림 굽기가 한 장면에 몰리면(지역 입장·무리 등장) 그 장면이 끊긴다 → 장면당 굽기 시간 BAKE_BUDGET_MS 를 넘으면
 //  나머지는 다음 장면으로 미룬다(그 장면만 테두리 없이 그리고, 다음 장면에 구워 붙인다). 장면마다 적어도 1장은 굽는다.
 if(!processingFrame){const t=performance.now();if(t-bakeFrame.at>40){bakeFrame.n=0;bakeFrame.ms=0;bakeFrame.at=t;}}/* 장면 밖(검사·다른 호출)에서 부르면 시간으로 새 장면을 친다 */
 // R1710: 미룬 장면은 원본 시트를 그대로 그린다. 그 시트가 아직 그래픽 카드에 없으면 통째로 올리느라(한 장 30~45ms) 굽기보다 더 오래 서므로 미루지 않는다.
 if(bakeFrame.n>0&&bakeFrame.ms>=BAKE_BUDGET_MS&&uploaded(src)){stats.bakeDeferred=(stats.bakeDeferred||0)+1;return null;}
 /* R1718: 아직 안 풀린 시트는 풀릴 때까지 미룬다. 그래픽 카드에 없는 시트는 위와 같은 까닭으로 미루지 않는다 */if(uploaded(src)&&!canRead(src)){stats.bakeDeferred=(stats.bakeDeferred||0)+1;return null;}
 const t0=performance.now();bakeFrame.n++;try{return bake0(src,sx,sy,sw,sh,r,side,key,pad,W,H,dw,dh);}finally{bakeFrame.ms+=performance.now()-t0;}}
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
// R492 렉(사용자 2026-11-09 밤 "렉도 최대한 없도록"): 테두리 굽기가 길잡이 12초 프로파일에서 게임 JS 의 16%(세 지역 2.2초)로 가장 컸다.
//  예전 굽기는 가림판(mask) 캔버스를 둘레 각도 8~16개 × 고리 2~3겹으로 수십 번 drawImage 해 '불린' 뒤 색을 덮었다(바깥 테·안쪽 선 두 번).
//  같은 모양을 거리 변환(EDT, Felzenszwalb 2단 1차원 — 픽셀마다 몸까지의 실제 거리)으로 한 번에 구한다:
//   덮임 = clamp(반지름 + 0.5 − 거리), 바깥 테 → 안쪽 선 → 칼날 선(R440, 알파 .75) → 원본 그림 순으로 겹치는 것은 예전과 같다.
//  각도 표본 사이 틈(큰 반지름에서 생기던 톱니)이 없는 둥근 테가 되고, 두께·색·알파·여백(pad)·캐시 열쇠는 그대로다.
//  끄기: localStorage storyworld.r409.combatRead {"fastBake":false} (예전 drawImage 불리기).
const INF=1e20;let edtF=new Float64Array(0),edtD=new Float64Array(0),edtZ=new Float64Array(0),edtV=new Int32Array(0);
function edtSize(n){if(edtF.length<n+1){const m=Math.max(n+1,256);edtF=new Float64Array(m);edtD=new Float64Array(m);edtZ=new Float64Array(m+1);edtV=new Int32Array(m);}}
function edt1(n){// 무한(몸 없음) 칸은 포물선을 세우지 않는다(같은 무한값끼리 비교하면 정밀도가 사라져 느려짐)
 const f=edtF,d=edtD,z=edtZ,v=edtV;let k=-1;
 for(let q=0;q<n;q++){const fq=f[q];if(fq>=INF)continue;if(k<0){k=0;v[0]=q;z[0]=-INF;z[1]=INF;continue;}
  let s=((fq+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;if(k<0)break;s=((fq+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);}
  if(k<0){k=0;v[0]=q;z[0]=-INF;z[1]=INF;continue;}k++;v[k]=q;z[k]=s;z[k+1]=INF;}
 if(k<0){for(let q=0;q<n;q++)d[q]=INF;return;}
 k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const t=q-v[k];d[q]=t*t+f[v[k]];}}
// A: sw×sh 가림판(1=몸) → W×H(사방 pad) 격자의 '가장 가까운 몸 픽셀까지 거리'.
//  세로: 0/1 가림판이라 앞뒤 두 번 훑기로 정확한 세로 거리(제곱), 가로: Felzenszwalb 포물선 아래 껍질(정확한 유클리드 거리).
function distanceField(A,sw,sh,W,H,pad){const D=new Float32Array(W*H);edtSize(Math.max(W,H));const f=edtF;
 for(let x=0;x<W;x++){const ax=x-pad;if(ax<0||ax>=sw){for(let y=0,i=x;y<H;y++,i+=W)D[i]=INF;continue;}
  let last=-1e9;for(let y=0;y<H;y++){const ay=y-pad;if(ay>=0&&ay<sh&&A[ay*sw+ax])last=y;f[y]=y-last;}
  last=1e9;for(let y=H-1,i=y*W+x;y>=0;y--,i-=W){const ay=y-pad;if(ay>=0&&ay<sh&&A[ay*sw+ax])last=y;const g=Math.min(f[y],last-y);D[i]=g>=1e8?INF:g*g;}}
 for(let y=0;y<H;y++){const o=y*W;let any=false;for(let x=0;x<W;x++){const v=D[o+x];f[x]=v;if(v<INF)any=true;}if(!any)continue;edt1(W);const d=edtD;for(let x=0;x<W;x++)D[o+x]=Math.sqrt(d[x]);}
 return D;}
// R1706 렉: 테에 드는 것은 몸에서 반지름 안의 점뿐이고, 그 거리의 제곱은 늘 정수(r²+r 이하)다. 칸 전체에 실수 거리 변환을 돌리는 대신
//  몸을 두르는 상자 안에서 정수로만 센다: 세로 거리(r 까지)를 두 번 훑고, 줄마다 옆으로 r 칸까지 적는다. 옆 칸의 세로 거리가 더 짧거나 같으면
//  그 칸이 적는 값이 늘 더 작으므로 적지 않는다(몸 속은 거의 다 건너뛴다). 값은 거리 변환의 제곱과 같고, 넘는 곳은 FAR 다.
const FAR=65535,roomFor=(a,n)=>a.length<n?new a.constructor(Math.max(n,Math.ceil(a.length*1.5))):a;/* 다시 쓰는 자리: 모자랄 때만 넉넉히 새로 */
let reach=new Uint8Array(0);const nearPool=[new Uint16Array(0),new Uint16Array(0)];
function boundsOf(mask,sw,sh){let x0=sw,x1=-1,y0=sh,y1=-1;
 for(let y=0;y<sh;y++){const row=y*sw,end=row+sw;let left=row;while(left<end&&!mask[left])left++;if(left===end)continue;
  let right=end-1;while(!mask[right])right--;if(left-row<x0)x0=left-row;if(right-row>x1)x1=right-row;if(y<y0)y0=y;y1=y;}
 return x1<0?null:{x0,y0,x1,y1};}
// 되돌려 주는 상자는 가림판 좌표(몸 상자 + 사방 r). near 는 다음 부를 때 다시 쓰이는 자리다.
function nearSquares(mask,sw,sh,r,slot=0,b=boundsOf(mask,sw,sh)){if(!b)return null;
 const cols=b.x1-b.x0+1,w=cols+r*2,h=b.y1-b.y0+1+r*2,size=w*h,far=r+1,max=r*r+r;
 reach=roomFor(reach,cols*h);nearPool[slot]=roomFor(nearPool[slot],size);
 const g=reach,near=nearPool[slot];near.fill(FAR,0,size);g.fill(far,0,cols*r);
 for(let y=b.y0,o=cols*r;y<=b.y1;y++,o+=cols){const from=y*sw+b.x0;for(let x=0;x<cols;x++){const v=g[o+x-cols];g[o+x]=mask[from+x]?0:v<far?v+1:far;}}
 for(let i=cols*(h-r);i<cols*h;i++){const v=g[i-cols];g[i]=v<far?v+1:far;}
 for(let i=cols*(h-1)-1;i>=0;i--){const v=g[i+cols]+1;if(v<g[i])g[i]=v;}
 for(let y=0,o=0,n=r;y<h;y++,o+=cols,n+=w)for(let x=0,left=far;x<cols;x++){const v=g[o+x],right=x+1<cols?g[o+x+1]:far;
  if(v<far){const base=v*v,at=n+x;if(base<near[at])near[at]=base;
   if(right>v)for(let d=1,t=base+1;t<=max;d++,t=base+d*d)if(t<near[at+d])near[at+d]=t;
   if(left>v)for(let d=1,t=base+1;t<=max;d++,t=base+d*d)if(t<near[at-d])near[at-d]=t;}
  left=v;}
 return{x:b.x0-r,y:b.y0-r,w,h,near};}
// 같은 값을 칸 전체 크기의 거리로(칼날 선이 쓴다). 반지름 밖은 r+1.
let rimPool=new Float32Array(0);
function rimField(mask,sw,sh,width,height,pad,radius){
 if(!Number.isInteger(radius)||radius<1||!Number.isInteger(pad)||pad<radius+1)return distanceField(mask,sw,sh,width,height,pad);
 rimPool=roomFor(rimPool,width*height);const field=rimPool.subarray(0,width*height);field.fill(radius+1);
 const q=nearSquares(mask,sw,sh,radius,1);if(!q)return field;
 for(let y=0,i=0;y<q.h;y++){const row=(q.y+pad+y)*width+q.x+pad;for(let x=0;x<q.w;x++,i++)if(q.near[i]!==FAR)field[row+x]=Math.sqrt(q.near[i]);}
 return field;}
const rgbaMemo=new Map();
function rgbaOf(css){let v=rgbaMemo.get(css);if(v)return v;const m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(String(css));
 v=m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:[0,0,0,1];if(rgbaMemo.size>64)rgbaMemo.clear();rgbaMemo.set(css,v);return v;}
// mask() 와 같은 규칙(알파>115 = 몸, R440 칼날 빼기)을 캔버스 없이 배열로. cell = 굽는 크기로 떼어 낸 칸(R3714: 몸도 이 칸으로 그린다. 쓰고 나면 비울 것)
function maskBits(src,sx,sy,cw,ch,side,sw=cw,sh=ch){const m=makeCanvas(sw,sh),g=m.getContext('2d',{willReadFrequently:true});g.drawImage(src,sx,sy,cw,ch,0,0,sw,sh);
 const a=g.getImageData(0,0,sw,sh).data,S=new Uint8Array(sw*sh);let B=null,solid=0,x0=sw,x1=-1,y0=sh,y1=-1;
 for(let y=0,j=0,i=3;y<sh;y++){let first=-1,last=-1;for(let x=0;x<sw;x++,j++,i+=4)if(a[i]>115){S[j]=1;solid++;last=x;if(first<0)first=x;}
  if(last<0)continue;if(first<x0)x0=first;if(last>x1)x1=last;if(y<y0)y0=y;y1=y;}
 let box=x1<0?null:{x0,y0,x1,y1};
 if(box&&side==='hero'&&bladeCut()){try{B=cutBlade(S,a,sw,sh,box);}catch(e){fail(e);}solid=0;for(let j=0;j<S.length;j++)solid+=S[j];box=boundsOf(S,sw,sh);}
 if(solid<=12){m.width=m.height=0;return null;}return{S,B,box,cell:m};}
// 몸 상자 밖에는 가를 칼날이 없으므로(둘레 1px 까지) 그 상자만 셈한다. S 에서 칼날을 지우고, 칼날 선을 그을 자리를 돌려준다.
function cutBlade(S,a,sw,sh,b){
 const x0=Math.max(0,b.x0-1),y0=Math.max(0,b.y0-1),w=Math.min(sw,b.x1+2)-x0,h=Math.min(sh,b.y1+2)-y0,body=new Uint8Array(w*h);
 for(let y=0;y<h;y++){const from=(y0+y)*sw+x0;body.set(S.subarray(from,from+w),y*w);}
 const R=Math.max(2,Math.round(sh*.022)),thick=morph(morph(body,w,h,R,false),w,h,R,true),steel=new Uint8Array(w*h);let n=0,B=null;
 for(let y=0,k=0;y<h;y++)for(let x=0,i=((y0+y)*sw+x0)*4;x<w;x++,k++,i+=4)if(body[k]&&!thick[k]&&Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2])<26){steel[k]=1;n++;}
 if(!n)return null;const near=morph(steel,w,h,1,true);
 for(let y=0,k=0;y<h;y++)for(let x=0,j=(y0+y)*sw+x0;x<w;x++,k++,j++)if(near[k]&&!thick[k]){S[j]=0;if(a[j*4+3]>40){B=B||new Uint8Array(sw*sh);B[j]=1;}}
 stats.bladeCut=(stats.bladeCut||0)+1;return B;}
// 테의 색은 몸까지의 거리만으로 정해진다: 바깥 테 → 안쪽 선 → 칼날 선(R440) 순으로 겹친 색
function rimColour(d,db,look,px,i){const {r,ri,rb,O,I}=look;let a=clamp(r+.5-d)*O[3],cr=O[0],cg=O[1],cb=O[2];
 const ai=clamp(ri+.5-d)*I[3];if(ai>0){const A=ai+a*(1-ai);cr=(I[0]*ai+cr*a*(1-ai))/A;cg=(I[1]*ai+cg*a*(1-ai))/A;cb=(I[2]*ai+cb*a*(1-ai))/A;a=A;}
 const ab=clamp(rb+.5-db)*I[3]*.75;if(ab>0){const A=ab+a*(1-ab);cr=(I[0]*ab+cr*a*(1-ab))/A;cg=(I[1]*ab+cg*a*(1-ab))/A;cb=(I[2]*ab+cb*a*(1-ab))/A;a=A;}
 if(a<=0)return;px[i]=cr;px[i+1]=cg;px[i+2]=cb;px[i+3]=Math.round(a*255);}
// 거리 제곱 0..r²+r 의 색표(네 바이트를 한 수로). 색·두께가 같으면 다시 쓴다.
const rimTables=new Map();
function rimTable(look,key){let t=rimTables.get(key);if(t)return t;const n=look.r*look.r+look.r+1,px=new Uint8ClampedArray(n*4);for(let q=0;q<n;q++)rimColour(Math.fround(Math.sqrt(q)),Infinity,look,px,q*4);
 t=new Uint32Array(px.buffer);if(rimTables.size>=64)rimTables.clear();rimTables.set(key,t);return t;}
/* cw×ch = 원본 칸, sw×sh = 굽는 크기(R2179: 큰 적 칸은 절반) */
function bakeFast(src,sx,sy,cw,ch,r,side,key,pad,W,H,sw=cw,sh=ch){
 const M=maskBits(src,sx,sy,cw,ch,side,sw,sh);if(!M){stats.bakeSkipped++;return null;}
 const L=lookOf(side),O=rgbaOf(L.outer),I=rgbaOf(L.inner),ri=Math.max(1,Math.round(r*.45));
 const rb=Math.max(1,Math.round(r*.3));
 const look={r,ri,rb,O,I},table=rimTable(look,r+L.outer+L.inner),q=nearSquares(M.S,sw,sh,r,0,M.box),DB=M.B?rimField(M.B,sw,sh,W,H,pad,rb):null;
 const out=makeCanvas(W,H),g=out.getContext('2d',{willReadFrequently:true});/* R1718: R1676 이 이 그림의 모양을 되읽는다 — 그래픽 카드에 두면 되가져오느라 1~24ms */
 // 칼날 선이 있으면 몸 상자 밖에도 그릴 수 있어 칸 전체를, 없으면 몸 상자만 채워 붙인다.
 const box=DB?{x:0,y:0,w:W,h:H}:{x:q.x+pad,y:q.y+pad,w:q.w,h:q.h},img=g.createImageData(box.w,box.h),px=img.data,px32=new Uint32Array(px.buffer),left=q.x+pad-box.x,top=q.y+pad-box.y;
 for(let y=0,i=0;y<q.h;y++)for(let x=0,o=(top+y)*box.w+left;x<q.w;x++,i++,o++){const n=q.near[i];if(n!==FAR)px32[o]=table[n];}
 if(DB)for(let j=0;j<DB.length;j++)if(DB[j]<=rb+.5){const x=j%W-left,y=(j-j%W)/W-top,n=x>=0&&y>=0&&x<q.w&&y<q.h?q.near[y*q.w+x]:FAR;rimColour(n===FAR?r+1:Math.fround(Math.sqrt(n)),DB[j],look,px,j*4);}
 g.putImageData(img,box.x,box.y);if(bakeGray)g.filter=bakeGray;/* R3714: 원본 시트를 다시 그리면 필터(사몽 흑백)가 걸린 채라 풀어 둔 사본(R1714)을 못 쓰고 큰 시트를 통째로 다시 푼다 */g.drawImage(M.cell,0,0,sw,sh,pad,pad,sw,sh);g.filter='none';M.cell.width=M.cell.height=0;
 const row={canvas:out,pad,sw,sh};out.__storyworldStaticSource={path:'r409:outline:'+side+':'+key};
 cache.set(key,row);stats.baked++;stats.fastBaked=(stats.fastBaked||0)+1;cachePx+=out.width*out.height;
 while(cache.size>CACHE_MAX||cachePx>CACHE_PX*capScale()||cachePx>capPx()){const k=cache.keys().next().value,old=cache.get(k);cache.delete(k);cachePx-=old.canvas.width*old.canvas.height;bury(old.canvas);/* R1449 */stats.cacheEvicted++;}
 return row;}
function bake0(src,sx,sy,sw,sh,r,side,key,pad,W,H,dw,dh){if(prefs.fastBake!==false)return bakeFast(src,sx,sy,sw,sh,r,side,key,pad,W,H,dw,dh);
 const m=mask(src,sx,sy,sw,sh,side);if(!m){stats.bakeSkipped++;return null;}
 const L=lookOf(side),out=makeCanvas(W,H),g=out.getContext('2d',{willReadFrequently:true});/* R1718: R1676 이 이 그림의 모양을 되읽는다 — 그래픽 카드에 두면 되가져오느라 1~24ms */
 g.drawImage(dilate(m,r,L.outer,W,H,pad),0,0);g.drawImage(dilate(m,Math.max(1,Math.round(r*.45)),L.inner,W,H,pad),0,0);
 /* R440: 칼날은 굵은 테 대신 가는 어두운 선만(바닥 위에서 칼이 사라지지 않게) */if(m.r440Blade){g.globalAlpha=.75;g.drawImage(dilate(m.r440Blade,Math.max(1,Math.round(r*.3)),L.inner,W,H,pad),0,0);g.globalAlpha=1;m.r440Blade.width=m.r440Blade.height=0;}
 if(bakeGray)g.filter=bakeGray;g.drawImage(src,sx,sy,sw,sh,pad,pad,sw,sh);g.filter='none';m.width=m.height=0;
 const row={canvas:out,pad,sw,sh};out.__storyworldStaticSource={path:'r409:outline:'+side+':'+key};
 cache.set(key,row);stats.baked++;
 cachePx+=out.width*out.height;
 while(cache.size>CACHE_MAX||cachePx>CACHE_PX*capScale()||cachePx>capPx()){const k=cache.keys().next().value,old=cache.get(k);cache.delete(k);cachePx-=old.canvas.width*old.canvas.height;bury(old.canvas);/* R1449 */stats.cacheEvicted++;}/* 쓰던 캔버스는 렌더러가 참조를 놓으면 GC */
 return row;}
// 화면 네 귀퉁이를 원본 칸 바깥으로 pad 만큼 넓힌다(u·v 방향 각각 비율로).
function grow(points,sw,sh,pad){const [a,b,,d]=points,u=[(b[0]-a[0])/sw,(b[1]-a[1])/sw],v=[(d[0]-a[0])/sh,(d[1]-a[1])/sh];
 const P=(s,t)=>[a[0]+u[0]*s+v[0]*t,a[1]+u[1]*s+v[1]*t];return [P(-pad,-pad),P(sw+pad,-pad),P(sw+pad,sh+pad),P(-pad,sh+pad)];}
function aliveEnemy(o){try{if(typeof room==='undefined'||!room?.enemies)return true;if(!Number.isFinite(o?.x))return true;
 let best=null,bd=.9;for(const e of room.enemies){const d=Math.hypot(e.x-o.x,e.y-o.y);if(d<bd){bd=d;best=e;}}return !best||best.hp>0;}catch(_){return true;}}
const HERO_FX=/\/r100\/sig-(?:aura|gather)-/;
function bodyOf(c,side){if(!c||c.kind!=='image'||c.mutable||c.owner?.r350||c.owner?.r409||c.owner?.groundAligned===true)return false;
 /* R1785: 영웅 그리기 안에서 같이 그리는 R100 손그림 오라·소용돌이(EGO·페르소나)는 몸이 아니다 — 테두리가 둘러져 배치 EGO 발밑이 파란 덩어리로 보였다 */if(side==='hero'&&HERO_FX.test(String(c.sourcePath||'')))return false;
 if(!Array.isArray(c.points)||c.points.length!==4||!Array.isArray(c.sourceRect))return false;
 const q=bbox(c);if(!q)return false;const w=q.x1-q.x0,h=q.y1-q.y0;if(w<14||h<18)return false;/* 아주 작은 표지·아이콘은 몸이 아니다 */
 return side==='hero'?c.owner?.kind==='hero':c.owner?.kind==='enemy';}
// R1217(사용자 2026-11-19 "1-4 개선적용" ①): 사몽 흑백은 이제 R111 이 그리기 filter 앞에 흑백 필터를 붙여 셰이더로 한다(흑백 사본 없음).
//  테두리 칸은 몸과 테를 한 장에 구우므로 그 필터를 그대로 두면 핏빛 테까지 흑백이 된다 → 흑백 필터가 붙은 몸은 몸만 흑백으로 구운 칸(':g')을 쓰고 명령의 흑백 필터는 뗀다(예전 사본 방식과 같은 그림).
const grayF=()=>{try{const v=window.__STORYWORLD_PLAY_R111__?.grayFilter;return typeof v==='string'&&v?v:'';}catch(_){return '';}};
let bakeGray='';const soon=()=>{try{return !!window.__STORYWORLD_PLAY_R111__?.samongSoon?.();}catch(_){return false;}};/* 지금 굽는 몸을 이 필터로(흑백) 그린다 */
function outline(c,side){const [sx,sy,sw,sh]=c.sourceRect,[a,b]=c.points,screenW=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(screenW>0))return false;
 const GF=grayF(),f=typeof c.style?.filter==='string'?c.style.filter:'',gray=!!(GF&&f.startsWith(GF));
 const half=halfOf(side,sw,sh,screenW),r=bucket(Math.max(1,SCREEN_R*lookOf(side).k*(half?sw/2:sw)/screenW)),src=c.image;let row;bakeGray=gray?GF:'';try{row=bake(src,sx,sy,sw,sh,r,side,half);}finally{bakeGray='';}if(!row)return false;
 /* R1217 ② 미리 굽기: 사몽 준비 중(R111 samongSoon — 꿈 층·대기 3초 이하)이면 적 컬러 몸을 구운 뒤 장면 굽기 예산(R441) 안에서 흑백 몸 칸도 미리 굽는다 → 각성 첫 장면에 굽기가 몰리지 않는다 */
 /* R2179: 미리 굽느라 지금 쓰는 테를 밀어내면 안 된다 → 자리가 넉넉할 때만 */if(!gray&&GF&&side==='enemy'&&soon()&&cachePx<cachePxCap()*.6){const b0=stats.baked;bakeGray=GF;try{bake(src,sx,sy,sw,sh,r,side,half);}finally{bakeGray='';}if(stats.baked>b0)stats.grayPrebaked=(stats.grayPrebaked||0)+1;}
 if(gray){const rest=f.slice(GF.length).trim();c.style={...c.style,filter:rest||'none'};stats.grayBodies=(stats.grayBodies||0)+1;}
 c.image=row.canvas;c.mutable=false;c.sourcePath=row.canvas.__storyworldStaticSource.path;c.immutableTint=row.canvas.__storyworldStaticSource;
 c.sourceRect=[0,0,row.canvas.width,row.canvas.height];c.imageSize=[row.canvas.width,row.canvas.height];c.points=grow(c.points,row.sw,row.sh,row.pad);c.r409Outlined=side;stats.outlined++;return true;}
const lastVeiled=[];
// 타격 그림(맞음·베기·피·불꽃)은 타격감이라 옅게 하지 않는다. 화면 전체 칠(경로 fill — 어둠·조명 막)도 건드리지 않는다(이미지 명령만).
const KEEP_PATH=/(hit|slash|impact|spark|blood|crit)/i;
// 3) 시전 예고 뒤로(castBehind): 몹 시전 예고 육망성(play-r169 'r328:sigil:')은 몹 몸 위에 크게 그려져(overHero) 몸을 덮었다.
//    AAA 관례대로 시전자 '뒤'에 깔리게, 같은 몹 몸 명령보다 칠하는 순서만 앞으로 당긴다(크기·밝기·시간·판정은 그대로 — 예고 정보는 그대로 보인다).
const CAST_ID=/^r328:sigil:/;
function castBehind(commands,bodies){if(!bodies.length)return;for(const c of commands){if(!c||!CAST_ID.test(String(c.owner?.id||'')))continue;const o=c.owner;let best=null,bd=.08;
 for(const b of bodies){const d=Math.hypot((b.owner.x??1e9)-o.x,(b.owner.y??1e9)-o.y);if(d<bd){bd=d;best=b;}}
 if(best&&c.order>best.order){c.order=best.order-.5+Math.min(.4,(c.order-best.order)*1e-3);c.r409Behind=true;stats.castBehind++;}}}
function process(commands){
 if(!Array.isArray(commands)||!commands.length)return;
 stats.frames++;
 if(processingFrame)return processCommands(commands);
 bakeFrame.n=0;bakeFrame.ms=0;bakeFrame.at=performance.now();
 processingFrame=true;
 try{return processCommands(commands);}finally{processingFrame=false;}
}
function processCommands(commands){
 const enemyBoxes=[],bodies=[];
 for(const c of commands){
  /* R953: 기억사수 '귀환 전우' 아군 보스(id 'r953:…')는 적 그리기 사슬로 그리지만 적이 아니다 → 핏빛 적 테 대신 영웅 테(차가운 빛), 적 가림 계산에서도 뺀다 */
  const allyR953=/(^|:)r953:/.test(String(c.owner?.id||''));
  if(allyR953){if(bodyOf(c,'enemy')&&prefs.outline){try{outline(c,'hero');}catch(e){fail(e);}}}
  else if(bodyOf(c,'enemy')&&aliveEnemy(c.owner)){stats.enemyBodies++;bodies.push(c);const q=bbox(c);if(prefs.outline){try{outline(c,'enemy');}catch(e){fail(e);}}
   if(q){const w=q.x1-q.x0,h=q.y1-q.y0;/* 몸 중심부(여백 빼고) */const box={x0:q.x0+w*.2,x1:q.x1-w*.2,y0:q.y0+h*.12,y1:q.y1-h*.04};box.area=areaOf(box);if(box.area>16)enemyBoxes.push(box);}}
  else if(bodyOf(c,'hero')){stats.heroBodies++;if(prefs.outline){try{outline(c,'hero');}catch(e){fail(e);}}}}
 if(prefs.castBehind){try{castBehind(commands,bodies);}catch(e){fail(e);}}
 if(!prefs.enemyVeil||!enemyBoxes.length)return;
 lastVeiled.length=0;
 for(const c of commands){if(!c||c.kind!=='image'||c.mutable||c.spatialRole==='body'||c.r409Outlined||KEEP_PATH.test(String(c.sourcePath||'')))continue;const o=c.owner;if(!o||o.r350||o.r409||o.groundAligned===true)continue;
  if(o.kind!=='effect'&&o.kind!=='scene')continue;if(enemySide(o))continue;
  const q=bbox(c);if(!q)continue;const A=areaOf(q);let cover=0,biggest=0;
  for(const e of enemyBoxes){const ov=overlap(q,e);if(ov<=0)continue;if(A<e.area*1.6)continue;/* 몹보다 작거나 비슷한 타격 그림은 그대로 */cover=Math.max(cover,ov/e.area);biggest=Math.max(biggest,e.area);}
  if(cover<.25)continue;const k=1-.42*clamp((cover-.25)/.6);
  if(c.style){c.style={...c.style,globalAlpha:(c.style.globalAlpha??1)*k};stats.veiled++;if(lastVeiled.length<24)lastVeiled.push([String(o.id||'').slice(0,40),String(c.sourcePath||'').split('/').slice(-1)[0].slice(0,40),+k.toFixed(2)]);}}
}
// render 감싸기 — R350 과 같은 방식(프로토타입 + 인스턴스, 깊이로 안쪽 감싸기 건너뜀). 이 파일은 R350 뒤에 실려 바깥쪽 → 먼저 돈다.
let depth=0;const wrapped=new WeakSet();
const wrapFn=fn=>{if(fn.__r409)return fn;const w=function(frame){if(depth===0){try{if(frame&&Array.isArray(frame.commands))process(frame.commands);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};w.__r409=true;
 for(const k of Object.keys(fn))try{w[k]=fn[k];}catch(_){}return w;};
try{const C=window.StoryPhase1?.ThreeRenderer?.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
function wrapInst(){try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(r&&Object.prototype.hasOwnProperty.call(r,'render')&&!r.render.__r409&&!wrapped.has(r)){wrapped.add(r);r.render=wrapFn(r.render);}}catch(e){fail(e);}}
setInterval(wrapInst,500);wrapInst();
function set(p){const fb=prefs.fastBake;for(const k of ['outline','enemyVeil','castBehind','bladeRim','fastBake'])if(typeof p?.[k]==='boolean')prefs[k]=p[k];if(prefs.fastBake!==fb){cache.clear();cachePx=0;}/* R492: 굽는 길이 바뀌면 다시 굽기 */try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_COMBAT_READ_R409__=Object.freeze({revision:REV,set,process,bake,wrapRender:wrapFn,
 distanceField,/* R492 검사용 */
 /* R492 비교용: 캐시·예산 없이 한 장 굽기(mode 'fast'|'old') */bakeRaw:(src,sx,sy,sw,sh,r,side,mode)=>{const pad=r+1,W=sw+pad*2,H=sh+pad*2,k='raw:'+Math.random(),f=prefs.fastBake;prefs.fastBake=mode!=='old';try{const row=bake0(src,sx,sy,sw,sh,r,side,k,pad,W,H);cache.delete(k);if(row)cachePx-=row.canvas.width*row.canvas.height;return row;}finally{prefs.fastBake=f;}},
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},cached:cache.size,cachedPx:cachePx,capPx:capPx(),lastVeiled:lastVeiled.slice(),lastError,presentationOnly:true,gameplayChanged:false,savesTouched:false}),
 resetStats:()=>{for(const k in stats)stats[k]=0;lastVeiled.length=0;}});
})();
