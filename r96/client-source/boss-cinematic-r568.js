// R568 — 주요 서사 보스 마주침 컷신(사용자 2026-11-10 "코드로 주요서사구간에 몹과캐릭과배경에맞는 시네마틱영상 생성해서 넣어줘").
//  · 영상 파일을 새로 넣지 않는다(사이트 용량이 1GB 권장 한도 근처라). 게임이 이미 가진 그림만 코드로 합성해 실시간으로 그린다:
//    배경 = 그 순간의 실제 게임 화면(그 지역 맵) 정지 화면, 영웅 = 고른 영웅의 각성 그림(rc91), 보스 = 그 보스의 게임 그림(e.path).
//  · 흐름(10초): 열기(위아래 검은 띠·화면 색이 가라앉음) → 공간(지역 화면으로 천천히 다가감·안개·잿불·장 제목) →
//    영웅(각성 그림, 보스 쪽에서 오는 테두리 빛, 정본 독백 한 줄) → 보스(실루엣 → 번쩍 → 드러남, 영웅 어깨 너머 구도, 이름 카드) → 닫기.
//  · 글은 새로 쓰지 않는다: 자막은 정본(story-canon-r106-data) 그 지역 문단에서 낱말 조각으로 찾은 문장 그대로, 이름은 데이터의 보스 이름 그대로.
//    R450 박자 줄(마주침 문장)과 다른 문장을 골라, 컷신 뒤 같은 줄이 두 번 나오지 않게 한다.
//  · 언제: STORY 층에서 표에 있는 보스와 보스전이 열리고(room.engaged) 보스가 깨어 있을 때, 서사 장면·창이 닫힌 뒤 한 번(저장에 기억).
//    영화 모드(R370 음성 낭독)·협동·자동 검사(webdriver)에서는 틀지 않는다(?cine568=1 또는 play({force:true}) 로 강제).
//  · 재생 중 게임 시간은 멈춘다(엔진 tick 건너뜀). 판정·체력·AI·세이브 진행은 바꾸지 않는다. BGM 은 그대로 둔다.
//  · 건너뛰기: 단추 · 화면 누르기 · Esc/Enter/Space. 다른 지역으로 가면 닫힌다.
//  · 루시퍼(ep1a11)와 R2182 맘몬 두 곳(ep1b06·ep1b06b, 사용자 2026-12-24 12:32Z "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게"). 이미 영상이 있는 곳(R372 뿌리 문지기·R368 배신·R369 중독 도시)도 넣지 않는다.
//  · R2182 표의 덧붙임: pose = 싸움에서 보는 새 그림(R1395 시트 한 칸, 못 받으면 e.path) · ghost = 정본이 말하는 겹쳐 보이는 형상 · air = 그 자리의 공기.
//      금고: "총지배인의 얼굴을 보니 여우의 눈을 단 탐욕의 귀가 빙의되어 이미지가 겹쳐 보이고 있었다" → 드러난 총지배인의 얼굴에 여우 가면이 겹치고 지폐가 날아온다.
//      산장: "산장 안의 아이와 총지배인의 얼굴을 번갈아 보았다" → 눈보라 속 소년 뒤에 어른이 된 총지배인의 형상이 위태롭게 흔들린다.
//  · 끄기: localStorage['storyworld.r568.cine']='{"on":false}'. 다시 보기: __STORYWORLD_BOSS_CINEMATIC_R568__.play({force:true}).
(()=>{'use strict';
if(window.__STORYWORLD_BOSS_CINEMATIC_R568__)return;
const REV='R568-boss-cinematic-4',KEY='storyworld.r568.cine';
// [지역, 보스 nativeId, 정본 낱말 조각(자막), 분위기 색(어둠 쪽), 빛 색(테두리·번쩍)]
const TABLE=Object.freeze([
 {zone:'ep1a11',enemy:'a11-boss',needle:'교만의 악마 루시퍼라는 직감이',shade:'#3a0d22',light:'#e9c27a'},
 // pose·ghost: [몹 그림 표의 이름, 시트, 칸, 그 칸에서 쓸 네모(x0,y0,x1,y1), 맞출 자리(x,y)]. 512칸 기준
 {zone:'ep1b06',enemy:'b06-boss',needle:'여우의 눈을 단 탐욕의 귀가',shade:'#2e1f0a',light:'#e2b457',air:'bills',set:'vault',
  pose:{id:'b06-boss@ep1b06',sheet:'walk_down',f:0,part:[180,77,357,491],at:[267,103]},
  ghost:{id:'b06-c1@ep1b06',sheet:'atk_down',f:3,part:[172,196,384,452],at:[277,340],k:.9,over:.66,eyes:[[259,342],[296,342]]}},
 {zone:'ep1b06b',enemy:'b06b-boss',needle:'산장 안의 아이와 총지배인의 얼굴을',shade:'#1a2636',light:'#c3d8ec',air:'snow',set:'lodge',
  pose:{id:'b06b-boss@ep1b06b',sheet:'walk_down',f:0,part:[153,66,358,490],at:[262,488]},
  ghost:{id:'b06-boss@ep1b06',sheet:'walk_down',f:0,part:[180,77,357,491],at:[262,494],k:1.42,sway:1,cool:'#7fa6d6'}}]);
const CUTS=Object.freeze([0,.8,3.4,6.2,9.3,10]),SHOTS=['open','place','hero','boss','close'],DUR=CUTS[CUTS.length-1];
function shotAt(t){if(!(t>=0))return'open';for(let i=1;i<CUTS.length;i++)if(t<CUTS[i])return SHOTS[i-1];return'done';}
let prefs={on:true,seen:[]};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object'){if(s.on===false)prefs.on=false;if(Array.isArray(s.seen))prefs.seen=s.seen.filter(x=>typeof x==='string').slice(0,64);}}catch(_){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}};
const stats={plays:0,ended:0,skips:0,closedByRoom:0,errors:0,frames:0,snapshot:0,missingArt:0};let lastError=null,active=null,closing=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
// ---- 정본 문장 ----
const capCache=new Map();
function caption(zone,enemy){const k=zone+'|'+enemy;if(capCache.has(k))return capCache.get(k);const row=TABLE.find(r=>r.zone===zone&&r.enemy===enemy);let out=null;
 try{const z=window.__STORYWORLD_STORY_CANON_R106__?.zones?.[zone];if(row&&z)for(const b of z.blocks||[]){for(const p of b.paras||[]){const flat=String(p).replace(/\s*\n\s*/g,' ');if(!flat.includes(row.needle))continue;
  for(const s of flat.split(/(?<=[.?!…])\s+/))if(s.includes(row.needle)){out=s.trim();break;}if(out)break;}if(out)break;}}catch(e){fail(e);}
 capCache.set(k,out);return out;}
// ---- 상태 읽기 ----
const here=()=>typeof room!=='undefined'?room:null;
const solo=()=>{try{const s=window.__STORYWORLD_COOP_SIM_R62__;return !s?.mode||s.mode()==='off';}catch(_){return true;}};
const cinemaVoice=()=>{try{return !!window.__STORYWORLD_CINEMA_MODE_R370__?.prefs?.()?.on;}catch(_){return false;}};
const forced=()=>{try{return /[?&]cine568=1\b/.test(location.search);}catch(_){return false;}};
const automated=()=>{try{return !!navigator.webdriver&&!forced();}catch(_){return false;}};
const calm=()=>{try{return typeof started!=='undefined'&&started&&!(typeof loading!=='undefined'&&loading)&&!(typeof modal!=='undefined'&&modal)&&!(typeof storyScene!=='undefined'&&storyScene)
 &&typeof player!=='undefined'&&player&&player.hp>0&&!(typeof document!=='undefined'&&document.hidden);}catch(_){return false;}};
const storyLayer=r=>{try{return r&&r.layer==='STORY'&&(typeof layer==='undefined'||layer==='STORY');}catch(_){return false;}};
const awake=e=>e&&!e.r61Clone&&!e.r61Summoned&&e.hp>0&&!e.deadRecorded&&e.spawnState==='active';
function candidate(r=here()){if(!r||!storyLayer(r)||!r.engaged)return null;for(const e of r.enemies||[]){if(!awake(e)||!(e.boss||e.midboss))continue;
 const row=TABLE.find(t=>t.zone===r.id&&t.enemy===e.nativeId);if(row&&!prefs.seen.includes(row.zone+'|'+row.enemy))return{row,e};}return null;}
// ---- 그림 ----
function art(path){try{const r=typeof readyImage==='function'?readyImage(path):null;if(!r?.image)return null;const iw=r.image.naturalWidth||r.image.width||1,ih=r.image.naturalHeight||r.image.height||1;
 const c=r.crop||{x:0,y:0,w:iw,h:ih};return{img:r.image,x:+c.x||0,y:+c.y||0,w:Math.max(1,+c.w||iw),h:Math.max(1,+c.h||ih)};}catch(_){return null;}}
// R2182: 몹 그림 표(R1377·R1395)의 시트 한 칸. 부드럽게 지우기(fade)는 형상에만 쓴다
const dirPath=p=>{try{return p&&window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__?.enemies?.[p.id]?.sheets?.[p.sheet]?.path||null;}catch(_){return null;}};
const billPath=row=>{try{return row?.air==='bills'?window.__STORYWORLD_SIN_SKILLS_R1263__?.sheets?.bill||null:null;}catch(_){return null;}};
const rowArt=row=>[dirPath(row?.pose),dirPath(row?.ghost),billPath(row)];
function cellArt(p){const path=dirPath(p);if(!path)return null;try{const im=typeof readyImage==='function'?readyImage(path)?.image:null;if(!im)return null;const iw=im.naturalWidth||im.width||0,ih=im.naturalHeight||im.height||0,[x0,y0,x1,y1]=p.part;if(!(iw>=(p.f+1)*512&&ih>=512))return null;
 return{img:im,x:p.f*512+x0,y:y0,w:x1-x0,h:y1-y0,ax:p.at[0]-x0,ay:p.at[1]-y0,ox:x0,oy:y0};}catch(e){fail(e);return null;}}
function ghostArt(row){const p=row.ghost,a=cellArt(p);if(!a)return null;try{const c=canvas(a.w,a.h),g=c.getContext('2d');g.filter=p.sway?'brightness(1.05) saturate(.12) contrast(1.06)':'brightness(1.12) contrast(1.08)';g.drawImage(a.img,a.x,a.y,a.w,a.h,0,0,a.w,a.h);g.filter='none';c.r1653ghost=true;if(p.cool){g.globalCompositeOperation='source-atop';g.globalAlpha=.5;g.fillStyle=p.cool;g.fillRect(0,0,a.w,a.h);g.globalAlpha=1;}
 // 가장자리로 갈수록 연기처럼 사라진다: 여우는 얼굴 둘레만, 어른의 형상은 발치만
 g.globalCompositeOperation='destination-in';let gr;if(p.sway){gr=g.createLinearGradient(0,a.h*.55,0,a.h);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,a.w,a.h);}
 else{const ry=Math.min(a.ay+6,a.h-a.ay)*1.02,rx=Math.min(a.ax,a.w-a.ax);g.save();g.translate(a.ax,a.ay-8);g.scale(rx,ry);gr=g.createRadialGradient(0,0,.5,0,0,1);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.72)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(-a.w/rx,-a.h/ry,a.w*2/rx,a.h*2/ry);g.restore();}
 return{img:c,x:0,y:0,w:a.w,h:a.h,ax:a.ax,ay:a.ay,eyes:(p.eyes||[]).map(([x,y])=>[x-a.ox,y-a.oy])};}catch(e){fail(e);return null;}}
// R2981: 숨은 영웅은 player.hero 가 바탕 영웅(환도·라우렌)이라 지금 형상의 컷신 그림을 먼저 묻는다(그림 표는 hero-gate-r1770). back 은 시트에서 몸이 든 한 칸
const formArt=()=>{try{const G=window.__STORYWORLD_HERO_GATE_R1770__;return G?.cine?.[G.who()]||null;}catch(_){return null;}};
const backPath=()=>{const f=formArt();if(f)return f.back.path;try{return heroArt[player.hero]?.idle?.back||null;}catch(_){return null;}};
const heroPath=()=>{const f=formArt();if(f)return f.hero;try{const a=heroArt[player.hero];return a?.awakening||a?.idle?.right||null;}catch(_){return null;}};
function backArt(path){const c=formArt()?.back;if(c?.path!==path)return art(path);
 try{const im=typeof readyImage==='function'?readyImage(path)?.image:null;if(!im||(im.naturalWidth||im.width||0)<c.x+c.w||(im.naturalHeight||im.height||0)<c.y+c.h)return null;return{img:im,x:c.x,y:c.y,w:c.w,h:c.h};}catch(_){return null;}}
// R2174: 표에 자세(pose)가 없는 보스는 엔진 옛 원화 대신 지금 몸을 그리는 그림 한 칸
const lookOf=e=>{try{return window.__STORYWORLD_MOB_DIR_ART_R1377__?.portrait?.(e,'front')||null;}catch(_){return null;}};
function lookArt(e){const p=lookOf(e);if(!p)return art(e?.path);const im=typeof readyImage==='function'?readyImage(p.path)?.image:null,c=window.__STORYWORLD_MOB_DIR_ART_R1377__?.tight?.(p.path,p.crop)||p.crop;return im&&c?{img:im,x:c.x,y:c.y,w:c.w,h:c.h}:null;}
function want(paths){try{if(typeof ensureImages==='function'){const p=ensureImages(paths.filter(Boolean));if(p&&typeof p.catch==='function')p.catch(()=>{});}}catch(_){}}
function canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;}
// 원본 그림이 칼로 자른 듯 끝나는지: 끝 열의 불투명 픽셀이 높이의 12%를 넘으면 그쪽이 잘린 것(부드러운 가장자리는 몇 픽셀뿐)
function edgeCut(left,right,h){const out=[];if(!(h>0))return out;if(left>h*.12)out.push('left');if(right>h*.12)out.push('right');return out;}
// 잘린 그림은 잘린 쪽 끝 14% 를 투명하게 서서히 지워 칼로 자른 선이 보이지 않게 한다(거울 채우기는 이음매가 더 어색해 쓰지 않음). 온전한 그림은 Dots 요청.
function complete(a){if(!a)return a;try{const c=canvas(a.w,a.h),g=c.getContext('2d');g.drawImage(a.img,a.x,a.y,a.w,a.h,0,0,a.w,a.h);const d=g.getImageData?.(0,0,c.width,c.height)?.data;if(!d)return a;
 const W=c.width,H=c.height,col=new Array(W).fill(0);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40)col[x]++;
 const end=k=>Math.max(col[k]||0,col[k+(k?-1:1)]||0),sides=edgeCut(end(0),end(W-1),H);if(!sides.length)return a;
 const q=g;q.save();q.globalCompositeOperation='destination-out';const F=Math.max(8,W*.14);
 for(const side of sides){const gr=side==='right'?q.createLinearGradient(W-F,0,W,0):q.createLinearGradient(F,0,0,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=gr;
  if(side==='right')q.fillRect(W-F,0,F,H);else q.fillRect(0,0,F,H);}q.restore();const out=c,NW=W;
 stats.completed=(stats.completed||0)+1;return{img:out,x:0,y:0,w:NW,h:H};}catch(e){fail(e);return a;}}
// R2182: 원본에 남은 흰 바탕 찌꺼기(환도 뒷모습의 하얀 안개 테)를 바깥에서부터 지운다. 바깥과 이어진 새하얀 픽셀만 지우므로 흰 옷·은발은 그대로다
function bleach(d,w,h){const out=new Uint8Array(w*h),q=[];let n=0;const ok=i=>{const a=d[i*4+3],m=Math.min(d[i*4],d[i*4+1],d[i*4+2]);return a<=8||m>=236||(a<200&&m>=200);},add=i=>{if(!out[i]&&ok(i)){out[i]=1;q.push(i);if(d[i*4+3]>40)n++;d[i*4+3]=0;}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 while(q.length){const i=q.pop(),x=i%w;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}return n;}
// 찌꺼기를 지운 뒤 몸에서 떨어져 떠 있는 작은 조각(가장 큰 덩어리의 2% 미만)도 지운다
function crumbs(d,w,h){const id=new Int32Array(w*h),size=[0],q=[];for(let s=0;s<w*h;s++){if(id[s]||d[s*4+3]<=40)continue;const k=size.length;let n=0;id[s]=k;q.push(s);while(q.length){const i=q.pop(),x=i%w;n++;for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&!id[j]&&d[j*4+3]>40){id[j]=k;q.push(j);}}size.push(n);}
 const big=Math.max(...size);let gone=0;for(let i=0;i<w*h;i++){const k=id[i];if(k?size[k]<big*.02:d[i*4+3]>0&&!(id[i-1]||id[i+1]||id[i-w]||id[i+w])){d[i*4+3]=0;if(k)gone++;}}return gone;}
// R1653: 발밑에 남은 잿빛 먼지 얼룩. 바깥과 이어진 것 가운데 맨 아래(발목 아래, 키의 11%. 옷자락 끝은 그 위라 안 잘린다)에 있는 옅거나 잿빛인 픽셀만 지운다. 붉은 기가 도는 살빛(r-g>14)과 어두운 각반은 남는다
function soil(d,w,h){let top=h,low=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(y<top)top=y;low=y;}if(low<0)return 0;const from=Math.ceil(low+1-(low+1-top)*.11),seen=new Uint8Array(w*h),q=[];let n=0;
 const ok=i=>{const a=d[i*4+3],r=d[i*4],v=d[i*4+1],b=d[i*4+2];return a<=100||(r-v<=14&&(a<=215||(r-b<=25&&(r+v+b)/3>=100)));},add=i=>{if(!seen[i]&&ok(i)){seen[i]=1;q.push(i);if(d[i*4+3]>40)n++;d[i*4+3]=0;}};
 for(let x=0;x<w;x++)add((h-1)*w+x);for(let y=from;y<h;y++){add(y*w);add(y*w+w-1);}while(q.length){const i=q.pop(),x=i%w;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w*(from+1))add(i-w);if(i<w*(h-1))add(i+w);}return n;}
function cleaned(a){if(!a)return a;try{const P=2,c=canvas(a.w+P*2,a.h+P*2),g=c.getContext('2d');g.drawImage(a.img,a.x,a.y,a.w,a.h,P,P,a.w,a.h);const id=g.getImageData?.(0,0,c.width,c.height);if(!id?.data)return a;
 if(bleach(id.data,c.width,c.height)<c.width*c.height*.004)return a;soil(id.data,c.width,c.height);crumbs(id.data,c.width,c.height);g.putImageData(id,0,0);stats.cleaned=(stats.cleaned||0)+1;return{img:c,x:P,y:P,w:a.w,h:a.h};}catch(e){fail(e);return a;}}
// 새 그림(pose)의 테두리 빛: 몸 전체를 물들이지 않고 빛 쪽 가장자리 몇 픽셀만 남긴다
function edged(a,color,dx=3,dy=2){const r=tinted(a,color);if(!r||r.img===a?.img)return r;try{const g=r.img.getContext('2d');g.globalCompositeOperation='destination-out';g.drawImage(a.img,a.x,a.y,a.w,a.h,dx,dy,a.w,a.h);g.globalCompositeOperation='source-over';}catch(e){fail(e);}return r;}
// 그림 한 장의 실루엣(검게)·빛 테두리용(빛 색) 사본
function tinted(a,color){if(!a)return null;try{const c=canvas(a.w,a.h),g=c.getContext('2d');g.drawImage(a.img,a.x,a.y,a.w,a.h,0,0,a.w,a.h);g.globalCompositeOperation='source-atop';g.fillStyle=color;g.fillRect(0,0,a.w,a.h);
 return{img:c,x:0,y:0,w:a.w,h:a.h};}catch(e){fail(e);return null;}}
// 지금 게임 화면(맵) 정지 화면: 보이는 게임 캔버스들을 순서대로 겹친다(HUD·미니맵은 뺌). WebGL 은 렌더 직후에 읽어야 해서 렌더러 감싸기에서 잡는다.
const SKIP_CANVAS=/^(mini|combat-hud|r568)/i;
function grabScreen(){try{const list=[...document.querySelectorAll('canvas')].filter(c=>!SKIP_CANVAS.test(c.id||'')&&c.width>8&&c.height>8&&!c.closest?.('#r568'));if(!list.length)return null;
 const W0=Math.max(...list.map(c=>c.width)),H0=Math.max(...list.map(c=>c.height));const out=canvas(Math.min(W0,1600),Math.min(H0,1000)),g=out.getContext('2d');g.fillStyle='#050305';g.fillRect(0,0,out.width,out.height);
 let n=0;for(const c of list){let st=null;try{st=getComputedStyle(c);}catch(_){}if(st&&(st.display==='none'||st.visibility==='hidden'||+st.opacity===0))continue;g.globalAlpha=st?clamp(+st.opacity||1):1;try{g.drawImage(c,0,0,out.width,out.height);n++;}catch(_){}}
 g.globalAlpha=1;stats.snapshot=n;return n?out:null;}catch(e){fail(e);return null;}}
let snapWanted=null;
function wrapRender(fn){if(fn.__r568)return fn;const w=function(...a){const r=fn.apply(this,a);if(snapWanted){const k=snapWanted;snapWanted=null;try{k(grabScreen());}catch(e){fail(e);}}return r;};w.__r568=true;return w;}
const wrappedR=new WeakSet();
function wrapInst(){try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(r&&typeof r.render==='function'&&!wrappedR.has(r)){wrappedR.add(r);r.render=wrapRender(r.render);}}catch(e){fail(e);}}
if(typeof setInterval==='function'){setInterval(wrapInst,700);}
function snapshot(cb){wrapInst();let done=false;const k=s=>{if(done)return;done=true;cb(s);};snapWanted=k;setTimeout(()=>{if(!done){snapWanted=null;k(grabScreen());}},120);}
// ---- 소리: 보스가 드러나는 순간 낮은 울림 한 번(설정 효과음·음량을 따름) ----
function boom(){try{const s=typeof settings!=='undefined'?settings:null;if(s&&(!s.sound||!(+s.volume>0)))return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 const ac=boom.ac||(boom.ac=new AC()),t=ac.currentTime,v=clamp((s?+s.volume:1)*.55);
 const X=window.__STORYWORLD_SYNTH_SFX_R1212__,G=typeof audioContext!=='undefined'&&audioContext&&audioContext.state==='running'?audioContext:ac;// R1212: ElevenLabs 울림 먼저(미리 받아 둔 게임 컨텍스트로, 없으면 이 컨텍스트에 받아 다음부터)
 if(X){if(X.play('boss_reveal',G,G.destination,G.currentTime,{gain:v/.55}))return;X.preload(ac);}const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(74,t);o.frequency.exponentialRampToValueAtTime(31,t+1.6);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+1.9);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+2);
 const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.5|0,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 const f=ac.createBiquadFilter(),ng=ac.createGain();f.type='lowpass';f.frequency.value=420;ng.gain.value=v*.5;n.buffer=b;n.connect(f).connect(ng).connect(ac.destination);n.start(t);}catch(_){}}
// ---- 화면 ----
function css(){if(document.getElementById('r568Css'))return;const s=document.createElement('style');s.id='r568Css';
 s.textContent='#r568{position:fixed;inset:0;z-index:2147482500;background:#000;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;opacity:1;transition:opacity .45s}#r568.out{opacity:0}'
 +'#r568 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'
 +'#r568 .skip{position:absolute;right:max(16px,3vw);bottom:max(14px,2.6vh);z-index:2;padding:7px 15px;font:13px "Malgun Gothic",sans-serif;color:#efe6da;background:rgba(20,12,12,.6);border:1px solid #6b4f4a;border-radius:6px;cursor:pointer}';
 document.head.appendChild(s);}
const SERIF='"Gowun Batang","Noto Serif KR","Nanum Myeongjo",serif';
function cover(g,img,W,H,zoom,fx,fy){const iw=img.width,ih=img.height,s=Math.max(W/iw,H/ih)*zoom,w=iw*s,h=ih*s;
 // 초점(fx,fy: 0~1 그림 안 자리)이 화면 가운데 쪽으로 오게 하되 가장자리가 비지 않게
 let x=W/2-fx*w,y=H/2-fy*h;x=clamp(x,W-w,0);y=clamp(y,H-h,0);g.drawImage(img,x,y,w,h);}
function fitH(a,maxW,maxH){return Math.max(1,Math.min(maxH,maxW*a.h/a.w));}
function drawArt(g,a,cx,footY,h,o={}){if(!a)return null;const w=h*a.w/a.h;g.save();g.globalAlpha=o.alpha??1;if(o.comp)g.globalCompositeOperation=o.comp;
 if(o.flip){g.translate(cx,0);g.scale(-1,1);g.translate(-cx,0);}g.drawImage(a.img,a.x,a.y,a.w,a.h,cx-w/2,footY-h,w,h);g.restore();return{x:cx-w/2,y:footY-h,w,h};}
function wrapText(g,text,maxW){const out=[];let line='';for(const word of String(text).split(' ')){const t=line?line+' '+word:word;if(line&&g.measureText(t).width>maxW){out.push(line);line=word;}else line=t;}if(line)out.push(line);return out;}
function build(o){const W=o.cv.width,H=o.cv.height,R=rng(561),motes=[];for(let i=0;i<70;i++)motes.push({x:R(),y:R(),v:.04+R()*.1,s:.6+R()*1.8,p:R()*6.28});
 const fogs=[0,1,2].map(i=>({y:.45+i*.17,r:.55+i*.12,v:(i%2?-1:1)*(.012+i*.006),x:R()}));
 // 흐린 배경(영웅·보스 컷 뒤): 정지 화면을 흐리고 어둡게 한 번만 만든다(우리 캔버스에서만 filter 사용)
 let blurred=null;if(o.snap){try{blurred=canvas(Math.max(1,W/3),Math.max(1,H/3));const b=blurred.getContext('2d');b.filter='blur(4px) brightness(.6) saturate(.6)';cover(b,o.snap,blurred.width,blurred.height,1.15,o.fx,o.fy);b.filter='none';}catch(e){blurred=null;}}
 return{W,H,motes,fogs,blurred};}
function frame(o,t){const g=o.g,{W,H}=o.scene,U=Math.min(W,H),row=o.row,sh=shotAt(t);stats.frames++;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);
 const bar=H*.115*sm(0,.7,t)*(1-sm(DUR-.35,DUR,t)),top=bar,bot=H-bar,ih=bot-top;
 let shake=0;if(!o.calm&&t>6.7&&t<7.15){shake=(1-(t-6.7)/.45)*U*.012;}const sx=Math.sin(t*61)*shake,sy=Math.cos(t*53)*shake;
 g.save();g.beginPath();g.rect(0,top,W,ih);g.clip();if(sx||sy)g.translate(sx,sy);
 if(sh==='open'||sh==='place'){// 공간: 지역 화면으로 천천히 다가간다
  const k=sm(0,3.4,t);if(o.snap){g.filter=`saturate(${lerp(1,.55,sm(0,.8,t))}) brightness(${lerp(1,.72,sm(0,.8,t))}) contrast(1.08)`;cover(g,o.snap,W,H,lerp(1.02,1.16,k),lerp(.5,o.fx,k),lerp(.5,o.fy,k));g.filter='none';}
  else{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#09060a');gr.addColorStop(1,row.shade);g.fillStyle=gr;g.fillRect(0,0,W,H);}
  g.globalCompositeOperation='multiply';g.globalAlpha=.55*sm(0,.9,t);g.fillStyle=row.shade;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  fog(o,t,.16);motesDraw(o,t,1);
  // 장 제목(데이터 그대로)
  const a=sm(1,1.6,t)*(1-sm(3.0,3.4,t));if(a>0){g.globalAlpha=a;g.textAlign='left';g.textBaseline='top';g.shadowColor='#000';g.shadowBlur=8;
   g.fillStyle='#c9a46a';g.font=`600 ${Math.round(U*.022)}px ${SERIF}`;g.fillText(o.chapter||'',W*.06,top+ih*.08);
   g.fillStyle='#efe2cf';g.font=`700 ${Math.round(U*.05)}px ${SERIF}`;g.fillText(o.title||'',W*.06,top+ih*.08+U*.036);g.shadowBlur=0;g.globalAlpha=1;}}
 else if(sh==='hero'){const k=(t-3.4)/2.8;bg(o,t,.9);
  // 보스 쪽(오른쪽)에서 오는 빛
  const lg=g.createRadialGradient(W*.92,top+ih*.35,0,W*.92,top+ih*.35,W*.7);lg.addColorStop(0,hexA(row.light,.32));lg.addColorStop(1,hexA(row.light,0));g.fillStyle=lg;g.fillRect(0,0,W,H);
  // 멀리 보스 실루엣(오른쪽 끝, 흐릿하게)
  // 그림은 자르지 않는다(사용자 2026-11-10 03:40Z "이미지 안잘리게"): 모든 그림을 위아래 띠 안쪽·화면 좌우 안에 통째로 맞춘다
  const port=W<H,pad=W*.03,foot=bot-ih*.03;
  if(o.bossDark){const bh0=fitH(o.bossDark,port?W*.5:W*.3,ih*.6),bw0=bh0*o.bossDark.w/o.bossDark.h;drawArt(g,o.bossDark,W-pad-bw0/2,foot,bh0,{alpha:.55*sm(3.6,4.6,t)});}
  const push=lerp(1,1.03,k),hh=o.hero?fitH(o.hero,(port?W*.9:W*.5)/1.035,ih*.9/1.04)*push:ih*.8,hw=o.hero?hh*o.hero.w/o.hero.h:0,
   cx=clamp(port?W*.5:W*lerp(.3,.33,sm(0,1,k)),pad+hw/2,W-pad-hw/2),br=1+Math.sin(t*2.1)*.006;
  // R1653: 테두리 빛은 몸과 같은 자리에서 보스 쪽 가장자리 몇 픽셀에만 얹는다(예전에는 물들인 사본을 비켜 깔아 윤곽이 두 겹으로 보였다). 몸에는 그늘을 먼저 얹는다
  if(o.hero){const ha=sm(3.4,3.75,t);g.save();g.translate(cx,foot);g.scale(1,br);g.translate(-cx,-foot);
   drawArt(g,o.hero,cx,foot,hh,{alpha:ha});if(o.heroDark)drawArt(g,o.heroDark,cx,foot,hh,{alpha:.38*ha});if(o.heroRim)drawArt(g,o.heroRim,cx,foot,hh,{alpha:.8*ha*sm(3.5,4.3,t),comp:'screen'});g.restore();}
  fog(o,t,.1);motesDraw(o,t,.7);vign(o,.75);}
 else if(sh==='boss'||sh==='close'){const k=sm(6.2,9.3,t);bg(o,t,1);
  const lit=sm(6.7,7.3,t);const gl=g.createRadialGradient(W*.6,top+ih*.45,0,W*.6,top+ih*.45,U*.75);gl.addColorStop(0,hexA(row.shade,.0+.85*lit));gl.addColorStop(.35,hexA(row.light,.12*lit));gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
  const port=W<H,pad=W*.03,bf=bot-ih*.03,bh=o.boss?fitH(o.boss,(port?W*.9:W*.58)/1.045,ih*.9/1.045)*lerp(1,1.04,k):ih*.8,bw=o.boss?bh*o.boss.w/o.boss.h:0,
   bx=clamp(W*(port?.5:.6),pad+bw/2,W-pad-bw/2);
  if(row.set&&lit>0){const q=Math.min(ih*.96,port?W*.94:W*.7),c=o.set||(o.set=backSet(row,q));if(c){g.globalAlpha=.7*lit;g.drawImage(c,W*(port?.5:.6)-q/2,top+(ih-q)/2,q,q);g.globalAlpha=1;}}
  if(o.boss&&o.ghost&&o.boss.ax!=null)doubled(o,t,{W,H,U,port,pad,bf,ih,lit,k});
  else if(o.boss){drawArt(g,o.bossDark||o.boss,bx,bf,bh,{alpha:sm(6.2,6.45,t)});drawArt(g,o.boss,bx,bf,bh,{alpha:lit});if(o.bossRim)drawArt(g,o.bossRim,bx-U*.005,bf,bh,{alpha:.35*lit*(.75+.25*Math.sin(t*3)),comp:'lighter'});}
  motesDraw(o,t,1.2);
  // 앞쪽 영웅 어깨 너머(검은 실루엣, 왼쪽 아래)
  // 어깨 너머: 게임의 실제 뒷모습 그림(idle.back)을 어둡게, 보스 쪽 가장자리만 빛. 없으면 각성 그림 실루엣
  {const B=o.back?{a:o.back,d:o.backDark,r:o.backRim}:o.heroDark?{a:null,d:o.heroDark,r:o.heroRim}:null;
   if(B){const ref=B.a||B.d,hh2=fitH(ref,port?W*.36:W*.26,port?ih*.42:ih*.66),hw2=hh2*ref.w/ref.h,hx=pad+hw2/2,hf=bot-ih*.02,a2=sm(6.2,6.5,t);
    if(B.r)drawArt(g,B.r,hx+U*.005,hf-U*.002,hh2,{alpha:.4*a2*lit});if(B.a){drawArt(g,B.a,hx,hf,hh2,{alpha:a2});drawArt(g,B.d,hx,hf,hh2,{alpha:.78*a2});}else drawArt(g,B.d,hx,hf,hh2,{alpha:.97*a2});}}
  vign(o,.85);
  // 번쩍
  // 번쩍: 화면 전체가 아니라 보스 뒤에서 퍼지는 빛(가장자리 어둠은 남긴다)
  const fl=(t>6.7?Math.max(0,1-(t-6.7)/.32):0)*(o.calm?.35:1);if(fl>0){const cyB=bf-bh*.55,rB=U*(.35+.7*(1-fl));const bu=g.createRadialGradient(bx,cyB,0,bx,cyB,rB);
   bu.addColorStop(0,hexA(row.light,.85*fl));bu.addColorStop(.45,hexA(row.light,.35*fl));bu.addColorStop(1,hexA(row.shade,0));g.globalCompositeOperation='screen';g.fillStyle=bu;g.fillRect(bx-rB,cyB-rB,rB*2,rB*2);g.globalCompositeOperation='source-over';}
}
 g.restore();
 // 닫기: 검게
 const out=sm(9.3,9.75,t);if(out>0){g.globalAlpha=out;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=1;}
 // 컷 바뀔 때 짧은 검은 숨(0.12초)
 for(const c of [3.4,6.2]){const d=Math.abs(t-c);if(d<.12){g.globalAlpha=1-d/.12;g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=1;}}
 g.fillStyle='#000';g.fillRect(0,0,W,bar);g.fillRect(0,H-bar,W,bar);
 // 자막(정본 독백)은 아래 검은 띠 안에 — 영화 자막 자리라 그림을 가리지 않는다
 if(sh==='hero')subtitle(o,o.caption,sm(3.75,4.2,t)*(1-sm(5.8,6.2,t)));
 if(sh==='boss'||sh==='close')nameCard(o,sm(7.1,7.6,t)*(1-sm(9.0,9.3,t)));}
// R1653 드러나는 순간 뒤에 어둡게 비치는 자리의 윤곽: 금고 = 둥근 금고 문, 산장 = 고드름이 달린 처마 밑의 창. 한 번만 그려 두고 둘레는 어둠에 녹인다
function backSet(row,size){try{const c=canvas(size,size),g=c.getContext('2d'),S=c.width,D='#050304',L=row.light,ring=(r,w,col,a,a0=0,a1=6.2832)=>{g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(.5,.5,r,a0,a1);g.stroke();},disc=(x,y,r,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();},box=(x,y,w,h,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.fillRect(x,y,w,h);},line=(p,w,col,a)=>{g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
 c.r1653=row.set;g.filter=`blur(${Math.max(.6,S*.0022).toFixed(2)}px)`;g.save();g.scale(S,S);g.lineCap='round';g.lineJoin='round';
 if(row.set==='vault'){box(.0,.27,.09,.09,D,.8);box(.0,.64,.09,.09,D,.8);for(const y of[.36,.475,.59])box(.92,y,.07,.05,D,.8);disc(.5,.5,.45,D,.42);ring(.435,.05,D,.9);ring(.462,.005,L,.55,2.6,5.2);ring(.40,.004,L,.3,5.7,8.4);ring(.33,.014,D,.85);
  for(let i=0;i<16;i++){const a=i*.3927+.2;disc(.5+Math.cos(a)*.37,.5+Math.sin(a)*.37,.0125,D,.95);disc(.497+Math.cos(a)*.37,.497+Math.sin(a)*.37,.005,L,.4);}
  ring(.2,.024,D,.9);for(let i=0;i<5;i++){const a=i*1.2566-.4;line([[.5+Math.cos(a)*.04,.5+Math.sin(a)*.04],[.5+Math.cos(a)*.26,.5+Math.sin(a)*.26]],.02,D,.9);disc(.5+Math.cos(a)*.265,.5+Math.sin(a)*.265,.024,D,.95);}}
 else{box(.17,.2,.66,.56,L,.13);for(let i=0;i<7;i++){const y=.15+i*.11;line([[.0,y],[.13,y]],.007,D,.6);line([[.87,y],[1,y]],.007,D,.6);}line([[.02,.13],[.5,.04],[.98,.13]],.045,D,.9);line([[.03,.1],[.5,.012],[.97,.1]],.016,L,.4);
  for(let i=0;i<13;i++){const x=.08+i*.07,y=.142-.09*(1-Math.abs(x-.5)*2)+.012,l=.035+.045*((i*5)%7)/7;g.globalAlpha=.42;g.fillStyle=L;g.beginPath();g.moveTo(x-.009,y);g.lineTo(x+.009,y);g.lineTo(x+.001,y+l);g.fill();}
  line([[.16,.19],[.84,.19],[.84,.77],[.16,.77],[.16,.19]],.036,D,.92);for(const x of[.387,.613])line([[x,.19],[x,.77]],.016,D,.88);line([[.16,.42],[.84,.42]],.016,D,.88);box(.1,.785,.8,.05,D,.92);
  g.globalAlpha=.42;g.fillStyle=L;g.beginPath();g.moveTo(.1,.787);for(let i=0;i<=16;i++)g.lineTo(.1+i*.05,.787-.012-.012*Math.abs(Math.sin(i*1.9+.6)));g.lineTo(.9,.787);g.fill();}
 g.restore();g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='destination-in';const v=g.createRadialGradient(S/2,S/2,S*.2,S/2,S/2,S*.52);v.addColorStop(0,'rgba(0,0,0,1)');v.addColorStop(.72,'rgba(0,0,0,.8)');v.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=v;g.fillRect(0,0,S,S);return c;}catch(e){fail(e);return null;}}
// R2182 겹쳐 보이는 두 형상: 두 그림이 함께 띠 안쪽에 통째로 들어가게 배율을 정하고, 맞출 자리(at)를 포갠다
function doubled(o,t,v){const g=o.g,A=o.boss,B=o.ghost,p=o.row.ghost,gk=p.k,sway=p.sway&&!o.calm?v.U*.011:0,L=Math.max(A.ax,B.ax*gk),R=Math.max(A.w-A.ax,(B.w-B.ax)*gk),up=Math.max(A.ay,B.ay*gk),dn=Math.max(A.h-A.ay,(B.h-B.ay)*gk),
  s=Math.min(((v.port?v.W*.9:v.W*.6)-sway*2)/1.045/(L+R),v.ih*.9/1.045/(up+dn))*lerp(1,1.04,v.k),x=clamp(v.W*(v.port?.5:.6),v.pad+L*s+sway,v.W-v.pad-R*s-sway),y=v.bf-dn*s;
 const put=(a,k,dx,o2)=>drawArt(g,a,x+dx+(a.w/2-a.ax0)*k*s,y+(a.h-a.ay0)*k*s,a.h*k*s,o2),P=a=>({...a,ax0:A.ax,ay0:A.ay}),Q={...B,ax0:B.ax,ay0:B.ay};
 // 형상은 드러난 뒤에 스민다: 한 번 비쳤다가 가라앉고 다시 또렷해진다(번쩍거리지 않게 천천히)
 const come=o.calm?sm(7.5,8.3,t):Math.max(.55*sm(7.4,7.6,t)*(1-sm(7.6,7.8,t)),sm(7.75,8.35,t)),wob=p.sway?.72+.16*Math.sin(t*3.1)+.08*Math.sin(t*7.3):.9+.1*Math.sin(t*2.6),dx=p.sway&&!o.calm?Math.sin(t*2.3)*sway*.7+Math.sin(t*5.1)*sway*.3:0;
 if(come>0)put(Q,gk,dx,{alpha:clamp((p.sway?.6:.9)*come*wob)});
 put(P(o.bossDark||A),1,0,{alpha:sm(6.2,6.45,t)});put(P(A),1,0,{alpha:v.lit});if(o.bossRim)put(P(o.bossRim),1,0,{alpha:.8*v.lit*(.8+.2*Math.sin(t*3)),comp:'screen'});
 if(come>0&&p.over)put(Q,gk,0,{alpha:clamp(p.over*come*(1+(o.calm?0:.26*Math.sin((t-7.95)*2.9))))});// 얼굴 위에도 겹쳐, 총지배인과 여우가 번갈아 또렷해진다
 // 여우의 눈: 눈구멍을 먼저 어둡게 파고 그 안에 가늘고 뜨거운 호박색 눈빛을 켠다(밝은 얼굴 위에서도 읽히게)
 if(come>0&&B.eyes?.length)B.eyes.forEach(([ex,ey],i)=>{const r=13*gk*s,a=come*(.86+.14*Math.sin(t*2.6)),spot=(rx,ry,stops,comp)=>{const e=g.createRadialGradient(0,0,0,0,0,1);for(const[k,c,q]of stops)e.addColorStop(k,hexA(c,q*a));g.save();g.scale(rx,ry);g.globalCompositeOperation=comp;g.fillStyle=e;g.fillRect(-1,-1,2,2);g.restore();};
   g.save();g.globalAlpha=1;g.translate(x+(ex-B.ax)*gk*s,y+(ey-B.ay)*gk*s);g.rotate((i?-1:1)*.42);spot(r*1.12,r*.74,[[0,'#120803',.95],[.55,'#120803',.8],[1,'#120803',0]],'source-over');spot(r*.8,r*.36,[[0,'#fff0c4',1],[.2,'#ffbe4a',1],[.55,'#d8741a',.7],[1,'#6a2c06',0]],'source-over');spot(r*1.9,r*1.3,[[0,'#c8701c',.4],[1,'#5a2a06',0]],'screen');g.restore();});
 if(o.bill)bills(o,t,x+A.w*.32*s,y+A.h*.12*s,s,v);}
// 지폐 다발이 총지배인의 손에서 이쪽으로 날아온다(R1263 '탐욕의 장부'의 지폐 그림 8칸). 띠에 닿기 전에 사라진다
function bills(o,t,x0,y0,s,v){const g=o.g,im=o.bill,cw=(im.naturalWidth||im.width)/8,ch=im.naturalHeight||im.height;if(!(cw>0&&ch>0))return;const top=v.H*.115,bot=v.H-top;
 for(let i=0;i<18;i++){const d=i*.11,u=(t-7.0-d)/1.5;if(u<=0||u>=1)continue;const ang=2.2+((i*2.39)%2.6)-.55,far=v.U*(.62+.3*((i*7)%5)/5),e=u*u*(.35+.65*u),h=v.U*lerp(.034,.15,e),w=h*cw/ch,X=clamp(x0+Math.cos(ang)*far*e*1.25,w/2,v.W-w/2),Y=clamp(y0+Math.sin(ang)*far*e*.75,top+h/2,bot-h/2);
  g.globalAlpha=sm(0,.12,u)*(1-sm(.74,.98,u));g.drawImage(im,(Math.floor(t*12+i*3)%8)*cw,0,cw,ch,X-w/2,Y-h/2,w,h);}g.globalAlpha=1;}
function hexA(h,a){const m=/^#?([0-9a-f]{6})$/i.exec(h||'');const n=m?parseInt(m[1],16):0;return`rgba(${n>>16&255},${n>>8&255},${n&255},${clamp(a)})`;}
function bg(o,t,dark){const g=o.g,{W,H}=o.scene;if(o.scene.blurred){g.globalAlpha=dark;cover(g,o.scene.blurred,W,H,1.04+Math.sin(t*.3)*.01,o.fx,o.fy);g.globalAlpha=1;}
 g.globalCompositeOperation='multiply';g.globalAlpha=.5;g.fillStyle=o.row.shade;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=1;}
function vign(o,a){const g=o.g,{W,H}=o.scene;const v=g.createRadialGradient(W/2,H*.52,Math.min(W,H)*.3,W/2,H*.52,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=v;g.fillRect(0,0,W,H);}
function fog(o,t,a){const g=o.g,{W,H}=o.scene;for(const f of o.scene.fogs){const x=((f.x+t*f.v)%1+1)%1*W*1.4-W*.2,y=H*f.y,r=W*f.r;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(150,140,150,${a})`);gr.addColorStop(1,'rgba(150,140,150,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}}
function motesDraw(o,t,a){const g=o.g,{W,H}=o.scene,U=Math.min(W,H);g.fillStyle=o.row.light;if(o.row.air==='snow')return snow(o,t,a);for(const m of o.scene.motes){const y=((m.y-t*m.v)%1+1)%1,x=m.x+Math.sin(t*.7+m.p)*.01;g.globalAlpha=clamp(a*(.25+.5*Math.sin(t*2+m.p)**2)*Math.min(1,y*4));const r=m.s*U/520,px=x*W,py=y*H,an=t*1.3+m.p;
 g.beginPath();for(let k=0;k<4;k++){const aa=an+k*1.5708,rr=r*(k%2?.45:1)*(1+.25*Math.sin(m.p*7+k));const X=px+Math.cos(aa)*rr,Y=py+Math.sin(aa)*rr;if(k)g.lineTo(X,Y);else g.moveTo(X,Y);}g.closePath();g.fill();}g.globalAlpha=1;}
// 눈보라: 재와 달리 위에서 비스듬히 떨어지고, 가까운 눈송이는 크고 흐리다
function snow(o,t,a){const g=o.g,{W,H}=o.scene,U=Math.min(W,H),mv=o.calm?.35:1;for(const m of o.scene.motes)for(let n=0;n<2;n++){const z=n?.55+m.s*.35:1+m.s*.75,y=((m.y+n*.37+t*mv*(m.v*2.1+.1*z))%1+1)%1,x=((m.x+n*.61+t*mv*(.05+.05*z)+Math.sin(t*.9+m.p)*.012)%1+1)%1,r=z*U/420,X=x*W,Y=y*H;
  g.globalAlpha=clamp(a*(n?.5:.62)*(z>1.8?.6:1)*Math.min(1,y*6)*Math.min(1,(1-y)*6));g.beginPath();for(let k=0;k<7;k++){const q=k*.8976+m.p,rr=r*(.78+.22*Math.sin(m.p*5+k*2.1));k?g.lineTo(X+Math.cos(q)*rr,Y+Math.sin(q)*rr):g.moveTo(X+Math.cos(q)*rr,Y+Math.sin(q)*rr);}g.closePath();g.fill();}g.globalAlpha=1;}
function subtitle(o,text,a){if(!text||a<=0||window.__STORYWORLD_NARRATION_R1037__?.subs?.()===false)return;/* R1037: 서사 자막 끄기 */const g=o.g,{W,H}=o.scene,U=Math.min(W,H),size=Math.round(clamp(U*.03,13,26));g.save();g.globalAlpha=a;g.font=`500 ${size}px ${SERIF}`;g.textAlign='center';g.textBaseline='alphabetic';
 const lines=wrapText(g,text,Math.min(W*.86,size*34)),lh=size*1.5,bar=H*.115,y0=H-bar/2+size*.35-(lines.length-1)*lh/2;g.shadowColor='#000';g.shadowBlur=10;g.fillStyle='rgba(236,228,214,.95)';lines.forEach((l,i)=>g.fillText(l,W/2,y0+i*lh));g.restore();}
function nameCard(o,a){if(a<=0)return;const g=o.g,{W,H}=o.scene,U=Math.min(W,H);g.save();g.globalAlpha=a;const bar=H*.115,big=Math.round(clamp(bar*.46,14,46)),cy=H-bar/2+big*.36,sm2=Math.round(clamp(big*.36,9,15));
 g.font=`700 ${big}px ${SERIF}`;const w=Math.min(W*.94,g.measureText(o.name).width+big*3.2);const x0=W/2-w/2;
 const gr=g.createLinearGradient(x0,0,x0+w,0);gr.addColorStop(0,'rgba(14,4,6,0)');gr.addColorStop(.15,'rgba(14,4,6,.66)');gr.addColorStop(.85,'rgba(14,4,6,.66)');gr.addColorStop(1,'rgba(14,4,6,0)');g.fillStyle=gr;g.fillRect(x0,H-bar,w,bar);
 g.fillStyle=hexA(o.row.light,.8);g.fillRect(x0+w*.1,H-bar+bar*.14,w*.8,1);g.fillRect(x0+w*.1,H-bar*.14,w*.8,1);
 g.textAlign='center';g.shadowColor='#000';g.shadowBlur=12;g.fillStyle='#f3e7da';const maxN=W*.86,nw=Math.min(maxN,g.measureText(o.name).width);g.fillText(o.name,W/2,cy,maxN);g.font=`600 ${sm2}px ${SERIF}`;g.fillStyle=o.row.light;g.shadowBlur=6;
 g.textAlign='right';const lx=W/2-nw/2-big*.45;if(lx-g.measureText('B O S S').width>=4)g.fillText('B O S S',lx,cy-big*.08);g.restore();}
// ---- 재생 ----
function finish(o,reason){if(!o||o.done)return;o.done=true;if(active===o)active=null;closing=o; // 닫힘 페이드(0.48초) 동안 막이 터치를 가로채므로 게임도 멈춘 채try{cancelAnimationFrame(o.raf);}catch(_){}
 if(reason==='ended')stats.ended++;else if(reason==='skip')stats.skips++;else if(reason==='room')stats.closedByRoom++;
 try{o.root.classList.add('out');}catch(_){}setTimeout(()=>{try{o.root.remove();}catch(_){}if(closing===o)closing=null;try{if(typeof keys!=='undefined'&&keys?.clear)keys.clear();}catch(_){}},480);}
function play(opt={}){if(active||typeof document==='undefined')return false;const r=here();let pick=opt.force?(candidate(r)||forcePick(r,opt)):candidate(r);if(!pick)return false;
 if(!opt.force&&(!prefs.on||automated()||cinemaVoice()||!solo()||!calm()))return false;
 const {row,e}=pick,key=row.zone+'|'+row.enemy;if(!prefs.seen.includes(key)){prefs.seen.push(key);save();}
 css();const root=document.createElement('div');root.id='r568';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','보스 등장 컷신');
 const cv=canvas(1,1);cv.id='r568c';root.appendChild(cv);const skipBtn=document.createElement('button');skipBtn.type='button';skipBtn.className='skip';skipBtn.textContent='건너뛰기 ▸';root.appendChild(skipBtn);document.body.appendChild(root);
 const dpr=Math.min(1.5,(typeof devicePixelRatio==='number'?devicePixelRatio:1)||1),W=Math.max(320,(innerWidth||1280)*dpr|0),H=Math.max(240,(innerHeight||720)*dpr|0);cv.width=W;cv.height=H;
 const reg=(typeof regionById!=='undefined'&&regionById?.[row.zone])||{};
 const o={calm:reducedMotion(),row,e,key,root,cv,g:cv.getContext('2d'),room:r,t0:0,raf:0,done:false,at:Number.isFinite(opt.at)?opt.at:null,snap:null,fx:.5,fy:.5,
  title:reg.title||'',chapter:reg.chapter||'',name:String(e.name||'').replace(/\s*\(.*\)\s*$/,''),caption:caption(row.zone,row.enemy),hero:null,boss:null,boomed:false};
 // 보스 화면 자리(배경 다가가기 초점)
 try{if(typeof project==='function'){const q=project(e.x,e.y),gw=(innerWidth||1280),gh=(innerHeight||720);o.fx=clamp(q.x/gw,.15,.85);o.fy=clamp(q.y/gh,.2,.8);}}catch(_){}
 const hp=heroPath(),bp=backPath(),extra=rowArt(row),posed=!!extra[0];want([hp,bp,lookOf(e)?.path||e.path,...extra]);const born=performance.now();
 const arts=()=>{if(!o.hero){o.hero=complete(art(hp));if(o.hero){o.heroDark=tinted(o.hero,'#050304');o.heroRim=edged(o.hero,row.light,-Math.max(2,o.hero.w*.005),Math.max(1,o.hero.w*.003));}}if(!o.back&&bp){o.back=cleaned(backArt(bp));if(o.back){o.backDark=tinted(o.back,'#050304');o.backRim=tinted(o.back,row.light);}}if(row.ghost&&!o.ghost)o.ghost=ghostArt(row);if(extra[2]&&!o.bill)o.bill=readyImage(extra[2])?.image||null;if(!o.boss){o.boss=cellArt(row.pose)||(posed&&performance.now()-born<2500?null:complete(lookArt(e)));if(o.boss){o.bossDark=tinted(o.boss,'#070305');o.bossRim=(row.pose?edged:tinted)(o.boss,row.light);}}};
 arts();if(!o.hero||!o.boss)stats.missingArt++;
 o.scene=build(o);
 snapshot(s=>{if(o.done)return;o.snap=s;try{o.scene=build(o);}catch(err){fail(err);}});
 const end=reason=>finish(o,reason);root.addEventListener('pointerdown',ev=>{ev.preventDefault?.();end('skip');});skipBtn.addEventListener('click',ev=>{ev.stopPropagation?.();end('skip');});
 try{if(typeof keys!=='undefined'&&keys?.clear)keys.clear();}catch(_){}
 active=o;stats.plays++;gateOuter();
 const loop=now=>{if(o.done)return;if(!o.t0)o.t0=now;const t=o.at!=null?o.at:(now-o.t0)/1000;o.t=t;
  try{if(!o.hero||!o.boss||(!o.back&&bp)||(row.ghost&&!o.ghost))arts();if(!o.boomed&&t>=6.7&&o.at==null){o.boomed=true;boom();}frame(o,Math.min(t,DUR));}catch(err){fail(err);}
  if(o.at==null&&t>=DUR)return end('ended');o.raf=requestAnimationFrame(loop);};
 o.raf=requestAnimationFrame(loop);return true;}
// '흔들림·강한 점멸 줄이기' 설정(엔진 settings.reducedMotion, 없으면 브라우저 선호)을 따른다
function reducedMotion(){try{if(typeof settings!=='undefined'&&settings&&'reducedMotion' in settings)return !!settings.reducedMotion;}catch(_){}try{return !!matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(_){return false;}}
// 이 파일보다 뒤에 실린 tick 감싸개(mobile-bonus-r286 의 재사용 대기 회복 등)도 컷신 동안 멈추게, 재생할 때 가장 바깥 tick 에 문을 단다
let gateFn=null;
function gateOuter(){try{if(typeof tick!=='function'||tick===gateFn)return;const outer=tick;const gf=function(...a){if(active){if(here()!==active.room)finish(active,'room');else return;}if(closing)return;return outer.apply(this,a);};gateFn=gf;tick=gf;}catch(e){fail(e);}}
// 강제 재생(검사·다시 보기): 지금 지역의 표 보스를 쓰고, 없으면 표 첫 줄을 흉내 낸다
function forcePick(r,opt){const z=opt.zone||r?.id;const row=TABLE.find(t=>t.zone===z)||TABLE[0];const e=(r?.enemies||[]).find(x=>x&&x.nativeId===row.enemy)||{nativeId:row.enemy,name:'',path:null,x:0,y:0};return{row,e};}
// 키: 재생 중 게임 키를 막고 Esc/Enter/Space 로 건너뛴다(R309 가드 목록에도 올림)
function key(ev){if(!active)return false;ev.preventDefault?.();ev.stopImmediatePropagation?.();if(ev.type==='keydown'&&!ev.repeat&&(ev.key==='Escape'||ev.key==='Enter'||ev.key===' '||ev.code==='Space'))finish(active,'skip');return true;}
try{(window.__STORYWORLD_CINEMA_GUARDS__=window.__STORYWORLD_CINEMA_GUARDS__||[]).push(key);}catch(_){}
if(typeof addEventListener==='function'){addEventListener('keydown',key,true);addEventListener('keyup',key,true);}
// 틱: 재생 중엔 게임 시간을 멈추고, 아니면 시작 조건을 본다. 표 보스 지역에 들어오면 그림을 미리 받아 둔다.
let lastRoom=null;
if(typeof tick==='function'){const base=tick;tick=function(...a){if(active){if(here()!==active.room)finish(active,'room');else return;}if(closing)return;
 const out=base.apply(this,a);
 try{const r=here();if(r!==lastRoom){lastRoom=r;if(prefs.on&&r&&TABLE.some(t=>t.zone===r.id)){const e=(r.enemies||[]).find(x=>TABLE.some(t=>t.zone===r.id&&t.enemy===x?.nativeId));want([heroPath(),lookOf(e)?.path||e?.path,...rowArt(TABLE.find(t=>t.zone===r.id))]);}}
  if(prefs.on&&!active&&candidate(r))play();}catch(e){fail(e);}return out;};}
function set(p){if(p&&typeof p.on==='boolean')prefs.on=p.on;if(p?.resetSeen)prefs.seen=[];save();return{on:prefs.on,seen:[...prefs.seen]};}
window.__STORYWORLD_BOSS_CINEMATIC_R568__=Object.freeze({revision:REV,KEY,TABLE,cuts:CUTS,duration:DUR,shotAt,caption,
 bgmGain:()=>1,edgeCut,bleach,crumbs,soil,play:(o={})=>play({force:true,...o}),skip:()=>{if(!active)return false;finish(active,'skip');return true;},
 seek:t=>{if(!active||!Number.isFinite(t))return false;active.at=clamp(t,0,DUR);return true;},set,candidate:()=>{const c=candidate();return c?c.row.zone+'|'+c.row.enemy:null;},
 inspect:()=>({revision:REV,prefs:{on:prefs.on,seen:[...prefs.seen]},active:!!active,key:active?.key||null,t:active?.t??null,shot:active&&active.t!=null?shotAt(active.t):null,snapshot:!!active?.snap,backView:active?!!active.back:null,stats:{...stats},lastError})});
})();
