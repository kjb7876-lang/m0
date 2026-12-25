/* R1682 바닥이 답한다 — 땅을 치는 적과 달리는 발밑이 그 지역의 진짜 바닥을 튀긴다.
 *  사용자 2026-12-23 "어느 지역을 가도 똑같은 몹 웨이브와 동일한 연출이 반복되지 않도록", "같은 계열 적이라도 맵의 서사적 맥락에 따라 … 이펙트 톤이 구별되게".
 *  원인: R1340 이 땅을 치는 적에게 어느 지역이든 같은 돌 시트 한 장을 주었고(눈밭·마루·늪에서도 돌), 달리는 발밑은 어디서나 같은 갈색 연기였다.
 *  바꿈(그림만. 판정·피해·때·자리는 그대로):
 *   ① 재질 표: 화면에 깔린 바닥 그림(r118Tiles.file) → 재질. 그림이 없는 지역은 지역 표, 그다음 환경 갈래로 정한다. 지역이 아니라 바닥 그림을 보므로 맵을 다시 그려도 따라간다.
 *   ② 땅 치기: R1340 이 'ground' 로 고른 그 한 번에만 시트를 바꾸고, 몸 위가 아니라 몸 뒤에 세운다. 돌바닥은 있던 돌 시트, 물바닥은 있던 Dots 물보라. 그림이 아직 안 왔으면 예전 그대로.
 *      어느 지역에서나 똑같이 터지던 R98 꽃 불꽃(sig-hit·contact)은 땅이 답한 그 한 방에서만 쉰다(took). 보스·베는 적·끈 설정은 그대로.
 *   ③ 발밑: 흙·재·눈·모래·진흙·물에서는 연기 대신 그 재질이 작게 인다. 몸 뒤에 깔리고(깊이를 받음) .35 를 넘지 않으며(실금뿐인 물결만 .75) 한꺼번에 스물넷까지. 단단한 바닥은 예전 먼지 그대로.
 *  시트: scripts/r1682-ground-sheets.py → assets/r1682/ground-*.webp (내려치기 12칸 + 발걸음 6칸, 게임 바닥 그림에서 떼어 만든다).
 *  끄기 localStorage storyworld.r1682.ground {"on":false}. 움직임 줄이기면 발밑은 예전 먼지, 땅 치기는 바뀐 그림으로 한 번(원래도 한 번 나오는 것). */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_GROUND_ANSWER_R1682__)return;
const REV='R1682-ground-answer-1',KEY='storyworld.r1682.ground';
const prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)prefs.on=false;}catch(_){}
const stats={slams:0,steps:0,held:0,waiting:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);},G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite;
/* 재질 → 시트. steps: 발걸음 칸이 있는가. water 는 새로 그리지 않고 있던 Dots 그림 둘을 쓴다 */
const CELL=Object.freeze([384,320]),PIVOT=Object.freeze([192,200]),COLS=6,FRAMES=12,STEPS=6;
const MATS=Object.freeze({soil:true,ash:true,snow:true,sand:true,mud:true,clay:false,tile:false,wood:false,metal:false});
const fileOf=m=>'assets/r1682/ground-'+m+'.webp',nameOf=m=>'mob-r1682-'+m/* 'mob' 낱말: R350 이 적 쪽 이펙트로 본다 */;
/* 바닥 그림 이름 → 재질. 화면을 보고 정했다(지역 121곳 사진) */
const by=(m,l)=>l.split(' ').map(k=>[k,m]);
const TILE=Object.freeze(Object.fromEntries([
 ...by('soil','garden cave gravepath meadow blood-memory nightfield palacegarden p5f p5m p3d p4n p4o p4i northline towerlot p1l gymtent'),
 ...by('ash','castle burntaltar balrogcath p1i p2f'),
 ...by('snow','snow cabin snowroad sunlesssnow greensnow snowalley p2n p2z'),
 ...by('sand','sandblack sandgold p5a p5g p5h p5r p5z kairocorridor p4j'),/* 5부: 시간을 거두는 모래. 석판 틈에서 모래가 샌다 */
 ...by('mud','swampmud sleepport p1h'),
 ...by('water','asphalt p7road rooftop p7roof rainalley swampdoor p1b p1j p2b gymrain'),/* 젖은 도로·비 오는 옥상·물 위의 문 */
 ...by('clay','kitchen p2k springglass'),
 ...by('tile','arbelia hotel villastair rosehouse gyeongseong sparring p7hotel clinic gardenward hangcorridor lamp14ward lastline yesterdaystation m4ward threedays medwait sealvault towerfire towerledger towerguard towermeal towerlobby towerpatron towerhall coolward p4u p1a p1c p1d p1e p2s p2v p2x fallenbox verdictfiles bluefacets'),
 ...by('wood','slothhouse school theatre emptyclass lessonroom longtable railcar redbridge roseparlor dogyeommuseum dogyeomstudio quietstudio stitchedland p5v p6c p6r p8real m1room burnhouse govoffice trambar towerplank towergallery towerbook p4r oneroom p3q p2r p2h p2t p2q gymring gymstopped gymcanvas gymmaple'),
 ...by('metal','corevault cultaltar vault workshop kc-deck kc-forge pillarring p5e p8bind p8war p8gate m3door goldvault corearchive icebunker twincontrol glassjail blackforge upperpass p3c p3e timerotunda deadcontrol'),
 ...by('stone','blackkeep cement14 p5n p5w p6a p6b p7villa p8goal p8dream p8left leanvillage oldplatform paperhall papergold popupstreet triumph twocastle wreckplat dojowall courtfold chandstair selfmask sixmirrors m2maze leapstreet islandbunker refuge3 ammostore underpass cutbridge paradetown fleshplant discmall cinderstreet tramstreet towersixteen towerraw towerbreak p3g p3f p4b p1f p1g p1k p1m gymexam turntable paperroad genkoplaza oldhomeyard')]));
/* 바닥 그림이 아직 붙지 않았을 때 환경 갈래와 달리 보이는 곳(4~8부는 R1740 이 새 바닥을 깐다) */
const REGION=Object.freeze({ep1b01:'water',ep1a11:'tile',kair01:'sand',kair04:'sand',kair05:'sand',kair06:'soil',kair08:'stone',hando03:'wood',cult03:'metal',cult05:'wood',cult06:'stone'});
const FAMILY=Object.freeze({garden:'soil',cave:'soil',ash:'ash',clinical:'tile',coast:'water',domestic:'wood',forge:'metal',memory:'metal',neural:'metal',stone:'stone',snow:'snow',swamp:'mud'});
function matOf(r=G(()=>room,null)){return G(()=>{const a=r.exploration.surface.art,f=a.r118Tiles?.file;return f&&TILE[f]||REGION[r.id]||FAMILY[a.r81Environment||a.theme]||'stone';},'stone');}
// ---- 그림 ------------------------------------------------------------------------------------------
const PX=()=>window.__STORYWORLD_PIXELFX_R163__,DIR='assets/r163/pixelfx/',ALIAS=Object.fromEntries(Object.keys(MATS).map(m=>[DIR+'r1682/ground-'+m+'.webp',fileOf(m)]));
try{const real=p=>typeof p==='string'&&ALIAS[p]||p;/* 엔진이 '..' 를 막으므로 R1177·R1340 과 같은 별칭 */
 if(typeof readyImage==='function'){const base=readyImage;readyImage=function(p,...a){return base.call(this,real(p),...a);};}
 if(typeof addImage==='function'){const base=addImage;addImage=function(p,...a){return base.call(this,real(p),...a);};}}catch(e){fail(e);}
const image=p=>G(()=>readyImage(p)?.image,null)||null;let askedAt=-9;
function want(m){const p=MATS[m]!==undefined?fileOf(m):null;if(!p)return null;const im=image(p);if(!im){const t=T();if(Math.abs(t-askedAt)>1.2){askedAt=t;G(()=>Promise.resolve(ensureImages([p])).catch(()=>{}));}}return im;}
function register(m){const M=G(()=>PX().meta(),null);if(!M||MATS[m]===undefined)return false;const k=nameOf(m);if(!M[k])M[k]={file:'r1682/ground-'+m+'.webp',frame:[...CELL],pivot:[...PIVOT],columns:COLS,frames:FRAMES,fps:15,loop:false,r1682:'바닥 재질 '+m};return true;}
const T=()=>typeof time==='number'&&fin(time)?time:0;
// ---- ② 땅 치기 -------------------------------------------------------------------------------------
/* 예전 돌 시트는 이펙트 층에서 몸 위에 얹혀, 영웅과 겹치면 .35 로 옅어져 거의 보이지 않았다. 여기서는 발밑 그림처럼 '서 있는 물건'으로 세워 곁의 어느 몸보다도 뒤에 둔다:
 * 몸을 가리지 않으니 적중 이펙트 불투명도 설정(기본 .666)을 그대로 쓰고(덩이·조각은 1.4배), 그 방의 빛을 받는다. 돌바닥·물바닥은 있던 시트를 같은 방식으로 세운다. */
const REAL=Object.freeze({'assets/r163/pixelfx/r1340/SW-R1352-D05_melee_hit_stone_12f.png':'assets/r1352/SW-R1352-D05_melee_hit_stone_12f.png'})/* R1340 의 별칭 */,STONE_K=2.3,SIZE=1.1,STONE_SIZE=.7,POWDER=Object.freeze(['ash','snow','water']),SOLID=1.4/* 덩이·조각은 비치면 유령처럼 보인다 */,WATER_K=1,HITS=8,NEAR_BODY=2,hits=[],took=new WeakSet();let hitRoom=null;/* 화면 너비 = 영웅 키 두 배 반 남짓 */
function answer(r,e,x,y){if(!prefs.on||!r||r.skip||!r.o||!/stone/.test(String(r.name))||!fin(x+y))return r;const h=G(()=>room,null),m=matOf(h),raw=fin(r.o.k)?r.o.k:STONE_K,k=raw/STONE_K,big=Math.min(1.5,Math.pow(Math.max(1,fin(+e?.defScale)?e.defScale:1),.6))/* 큰 몸이 칠수록 크게 */;
 let name,size;if(m==='water'){name='mob-coast';size=k*WATER_K;}else if(m==='stone'){name=r.name;size=raw*STONE_SIZE;}else{if(!want(m)||!register(m)){stats.waiting++;return r;}name=nameOf(m);size=k*SIZE;}
 const row=G(()=>PX().meta()[name],null);if(!row||!image(DIR+row.file)){stats.waiting++;return r;}
 if(hitRoom!==h){hitRoom=h;hits.length=0;}sweep();for(let i=hits.length-1;i>=0;i--)if(hits[i].born!==undefined&&same(hits[i],x,y))hits.splice(i,1);if(hits.length>=HITS)hits.shift();
 hits.push({name,x,y,at:T(),rate:fin(r.o.rate)?r.o.rate:1,flip:!!r.o.flip,k:size*big,solid:!POWDER.includes(m)});stats.slams++;if(e&&!e.boss&&e.attack&&typeof e.attack==='object')took.add(e.attack);/* R98 의 꽃 불꽃이 이 한 방에서만 쉰다(보스는 그대로) */return{...r,skip:true};}
/* R1684: 다른 파일이 고른 시트를 같은 방식으로(몸 뒤에 세워 방의 빛을 받게) 한 번 세운다. k = 시트 1px 이 영웅 키의 몇 배인가, lift = 발에서 띄운 높이(영웅 키의 배수), from = 시작 칸 */
function raise({row,path,x,y,k,lift=0,flip=false,solid=true,from=0}){if(!prefs.on||!row||!fin(x+y+k)||!image(path))return false;const h=G(()=>room,null);if(hitRoom!==h){hitRoom=h;hits.length=0;}sweep();if(hits.some(q=>q.born===undefined&&same(q,x,y)))return false;if(hits.length>=HITS)hits.shift();hits.push({name:path,row,path,x,y,born:T(),at:T()-from/(row.fps||15),rate:1,flip:!!flip,px:k,lift,solid});return true;}
/* 땅이 답한 그 순간(.2초 안) 그 발밑(두 칸 안)에는 작은 조각을 겹쳐 남기지 않는다: 여럿이 한꺼번에 칠 때 두 겹으로 튀어 영웅의 발을 덮었다. born = raise 로 남긴 조각만 갖는 때 */
const same=(q,x,y)=>Math.abs(T()-(q.born??q.at))<.2&&Math.hypot(q.x-x,q.y-y)<2;
const rowOf=h=>h.row||G(()=>PX().meta()[h.name],null),frameOf=(h,row)=>Math.floor((T()-h.at)*(row.fps||15)*h.rate);
function sweep(){for(let i=hits.length-1;i>=0;i--){const row=rowOf(hits[i]),f=row?frameOf(hits[i],row):-1;if(!(f>=0&&f<row.frames))hits.splice(i,1);}}
/* 깊이 자리: 영웅과 두 칸 안의 살아 있는 몸 모두보다 카메라에서 먼 곳. 벽이 있으면 그 앞까지만 물러난다 */
function behind(x,y){let low=x+y;const near=e=>{if(e&&fin(e.x+e.y)&&e.x+e.y<low&&Math.hypot(e.x-x,e.y-y)<=NEAR_BODY)low=e.x+e.y;};G(()=>near(player));G(()=>{for(const e of room.enemies)if(e.hp>0)near(e);});
 let d=Math.min(NEAR_BODY,(x+y-low)/2+.06);while(d>.06&&G(()=>blocked(x-d,y-d,.05,room),false))d-=.1;d=Math.max(.02,d);return{x:x-d,y:y-d};}
function paintHits(){if(!hits.length||!prefs.on||G(()=>room,null)!==hitRoom)return;sweep();const H=heroPx(),A=Math.max(0,Math.min(1,G(()=>window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),.666)));
 for(const h of hits){const row=rowOf(h),path=h.path||DIR+row.file,im=image(path);if(!im)continue;const n=frameOf(h,row),[fw,fh]=row.frame,[px,py]=row.pivot,z=h.px?H*h.px:H*h.k*1.9/fh,q=project(h.x,h.y),at=behind(h.x,h.y),real=REAL[path]||ALIAS[path]||path/* 별칭을 푼 진짜 경로라야 '몸'으로 적힌다 */;
  const draw=()=>{ctx.save();try{ctx.globalAlpha*=h.solid?Math.min(1,A*SOLID):A;if(row.filter)ctx.filter=row.filter;ctx.translate(q.x,q.y-H*(h.lift||0));ctx.scale(h.flip?-z:z,z);ctx.drawImage(im,(n%row.columns)*fw,Math.floor(n/row.columns)*fh,fw,fh,-px,-py,fw,fh);}finally{ctx.restore();}};
  if(typeof ctx.scope==='function')ctx.scope({id:'r1682:slam:'+h.at+':'+h.x.toFixed(2),kind:'prop',sourcePath:real,bodyPath:real,x:at.x,y:at.y,alive:true,renderHeight:0,groundAligned:false,r448:true},draw);else draw();}}
function wrapRoute(){const A=window.__STORYWORLD_MELEE_HITFX_R1340__;if(!A||typeof A.route!=='function'||A.r1682)return;
 window.__STORYWORLD_MELEE_HITFX_R1340__=Object.freeze({...A,r1682:true,route(e,n,x,y,o){const r=A.route(e,n,x,y,o);try{return answer(r,e,x,y);}catch(err){fail(err);return r;}}});}
wrapRoute();
// ---- ③ 발밑 ----------------------------------------------------------------------------------------
const MAX=24,LIFE=.42,GAP=.24,NEAR=9,ALPHA=.35,THIN=.75/* 물결은 실금뿐이라 .35 면 보이지 않는다(덮는 넓이가 거의 없다) */,RIPPLE=Object.freeze({path:'assets/r108/eden/ripple.webp',cell:256,cols:4,frames:7,pivot:Object.freeze([128,147])}),pool=[],lastAt=new Map();let home=null;
const calm=()=>G(()=>!!settings.reducedMotion,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
/* play-r113 의 dustAt 이 먼저 묻는다. true = 여기서 맡았다(예전 연기를 그리지 않는다) */
function step(x,y,k=1){if(!prefs.on||!fin(x+y)||calm())return false;const r=G(()=>room,null);if(!r)return false;const m=matOf(r);
 if(m!=='water'&&!MATS[m])return false;if(m==='water'?!image(RIPPLE.path):!want(m)){if(m==='water')G(()=>Promise.resolve(ensureImages([RIPPLE.path])).catch(()=>{}));return false;}
 if(home!==r){home=r;pool.length=0;lastAt.clear();}const t=T();
 if(G(()=>Math.hypot(x-player.x,y-player.y),0)>NEAR)return true;
 const c=Math.round(x*2)+','+Math.round(y*2),was=lastAt.get(c);if(was!==undefined&&t>=was&&t-was<GAP)return true;/* 같은 자리에 거듭 쌓지 않는다 */
 for(let i=pool.length-1;i>=0;i--)if(t-pool[i].at>=LIFE||t<pool[i].at)pool.splice(i,1);
 const hero=G(()=>Math.hypot(x-player.x,y-player.y),9)<.5;if(pool.length>=MAX){if(!hero){stats.held++;return true;}pool.shift();}
 if(lastAt.size>160)lastAt.clear();lastAt.set(c,t);pool.push({x,y,at:t,k:Math.max(.6,Math.min(1.5,fin(k)?k:1)),flip:(Math.round(x*7+y*13)&1)===1,m});stats.steps++;return true;}
const alive=()=>{const t=T();let n=0;if(G(()=>room,null)===home)for(const s of pool)if(t>=s.at&&t-s.at<LIFE)n++;return n;};
const heroPx=()=>G(()=>actorHeight(),60)||60;
function paint(){if(!pool.length||!prefs.on||G(()=>room,null)!==home)return;const t=T(),H=heroPx();
 for(let i=0;i<pool.length;i++){const s=pool[i],u=(t-s.at)/LIFE;if(!(u>=0&&u<1))continue;const w=s.m==='water',path=w?RIPPLE.path:fileOf(s.m),im=image(path);if(!im)continue;const q=project(s.x,s.y);
  const fr=Math.min((w?RIPPLE.frames:STEPS)-1,Math.floor(u*(w?RIPPLE.frames:STEPS))),fw=w?RIPPLE.cell:CELL[0],fh=w?RIPPLE.cell:CELL[1],cols=w?RIPPLE.cols:COLS,n=w?fr:FRAMES+fr,px=w?RIPPLE.pivot[0]:PIVOT[0],py=w?RIPPLE.pivot[1]:PIVOT[1],z=H*(w?1.6:2.7)*s.k/fh;
  const draw=()=>{ctx.save();try{ctx.globalAlpha*=(w?THIN:ALPHA)*Math.min(1,(1-u)*2.4);ctx.translate(q.x,q.y);ctx.scale(s.flip?-z:z,z);ctx.drawImage(im,(n%cols)*fw,Math.floor(n/cols)*fh,fw,fh,-px,-py,fw,fh);}finally{ctx.restore();}};
  if(typeof ctx.scope==='function')ctx.scope({id:'r1682:step:'+i,kind:'prop',sourcePath:path,bodyPath:path,x:s.x-.02,y:s.y-.02,alive:true,renderHeight:0,groundAligned:false,r448:true},draw);else draw();}}
try{if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){const r=base.apply(this,a);try{paint();paintHits();}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
/* 지역에 들어가면 그 재질 그림을 미리 청한다(첫 내려치기부터 보이게) */
let warmed=null,matAt=-9,matNow='stone';/* 엔진은 지역을 옮길 때 그림을 비우고, 바닥 그림은 들어온 뒤에 붙기도 한다 → 재질은 1초마다 다시 보고, 그림이 없으면 다시 청한다(want 가 1.2초에 한 번으로 막는다) */
function warm(){const h=G(()=>room,null);if(!prefs.on||!h)return;const t=T();if(warmed!==h||Math.abs(t-matAt)>1){if(warmed!==h)askedAt=-9;warmed=h;matAt=t;matNow=matOf(h);if(matNow==='water')G(()=>{PX().warm(['mob-coast']);if(!image(RIPPLE.path))Promise.resolve(ensureImages([RIPPLE.path])).catch(()=>{});});}
 if(MATS[matNow]!==undefined){register(matNow);want(matNow);}}
try{if(typeof tick==='function'){const base=tick;tick=function(...a){const r=base.apply(this,a);try{warm();}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
function set(v){prefs.on=(v&&typeof v==='object'?v.on:v)!==false;if(!prefs.on)pool.length=hits.length=0;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
try{window.__STORYWORLD_STORY_TONE_R1671__?.addToggle?.('groundR1682','바닥 재질대로 튀는 흙·눈·물·나무',()=>prefs.on,v=>set({on:v}));}catch(e){fail(e);}
window.__STORYWORLD_GROUND_ANSWER_R1682__=Object.freeze({revision:REV,KEY,TILE,REGION,FAMILY,MATS,set,on:()=>prefs.on,raise,matOf,step,took:a=>!!a&&typeof a==='object'&&took.has(a),wrapRoute,sheet:m=>MATS[m]!==undefined?fileOf(m):null,
 inspect:()=>({revision:REV,on:prefs.on,material:matOf(),steps:alive(),hits:(sweep(),hits.map(h=>({...h}))),stats:{...stats},lastError})});
})();
