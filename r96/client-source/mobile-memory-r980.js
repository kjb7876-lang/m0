// R980 (사용자 2026-11-13 "모바일로 무한생존모드 슬레이어로 플레이하던중 갑자기 꺼지는 문제 … 렉이나 메모리쪽"):
//  모바일 전용 메모리 예산. 헤드리스 모바일 뷰포트(844×390, DPR2) 측정에서 렌더러 프로세스가 생존 시작 직후 약 1.2GB,
//  15분 뒤 약 1.65GB 까지 커졌다. 그중 상한 없이(또는 데스크톱 기준 상한으로) 쌓이던 것:
//   · 몹 물들인 픽셀 시트 R163(최대 40장, 시트 한 장 최대 약 9MB → 측정 140MB)
//   · R106 이펙트 색 사본(최대 220장 → 측정 54MB)
//   · 엔진 효과음 디코딩 캐시 buffers(상한 없음, 지역마다 새 몹·보스 소리 → 15분 51MB, 계속 증가)
//  고침(모바일만, 데스크톱 불변):
//   ① px(name, desktop) — 캐시별 픽셀 상한. R163·R106 이 이 값으로 오래 안 쓴 사본부터 버린다(데스크톱은 desktop 값 그대로).
//   ② 효과음 디코딩 캐시 — 쓸 때마다 맨 뒤로(LRU), 디코딩 합이 예산을 넘으면 오래 안 쓴 소리부터 캐시에서 뺀다.
//      재생 중인 소리는 재생 노드가 버퍼를 쥐고 있어 끊기지 않는다. 다시 필요하면 엔진이 평소처럼 다시 받아 디코딩한다.
//  R992(코디네이터 2026-11-13 '바닥값 낮추기'): 30분 측정에서 Blink partition(출처 미상)이 지역을 불러올 때마다 뛰어
//   129→457MB, 그림 캐시 427장 중 356장이 30초 넘게 안 쓰인 다른 영웅 스킬·적 이펙트 미리 읽기였다(각 오버레이가 지역마다 다시 미리 읽음).
//   JS 힙은 R61 포탈 계산이 지나간 지역마다 방 전체를 otherRooms 에 보관해 늘었다(1500게임초에 방 83개).
//   (그림 캐시 정리는 시험했으나 뺐다: 미리 읽은 그림 382장을 강제로 비워도 partition 은 13MB 만 줄었다 — 그림 원본 바이트가 주인이 아님.)
//   ③ 생존 단계가 바뀌면 R61 지난 방 캐시(otherRooms)를 비운다(생존은 포탈을 쓰지 않음, 다시 필요하면 엔진이 다시 만든다).
//  R992b(사용자 2026-11-13 "출처를 끝까지 찾기", "초반구간에 일어남"): partition 의 주인은 buffer 영역이었다. 지역에 들어갈 때마다
//   엔진 releaseImageMemory 가 그림 캐시를 비우면 오버레이들이 같은 그림을 곧바로 다시 받아(3지역에 361종 1360번) 받을 때마다
//   buffer 가 그림 원본 크기의 약 1.7배씩 늘고 줄지 않았다(8지역 212→340MB). 비우기를 멈추면 8지역 286MB·렌더러 RSS −72MB,
//   그림 해독 메모리(cc, Chrome 상한 약 530MB)는 그대로였다.
//   ⑤ 모바일 생존에서는 releaseImageMemory 를 건너뛴다(데스크톱·캠페인은 그대로).
//   ⑥ 단계가 바뀌면 엔진 지면 캐시(groundCache3, 지역 그림 크기 캔버스 최대 6장 약 41MB)를 지금 지역 것만 남긴다.
//   ⑦ R409 외곽선 캐시 픽셀 상한을 모바일 3M(약 12MB)로(데스크톱 7M 그대로).
//  R1000(사용자 기기 아이폰 13 미니, 생존 3~4분·첫 보스 즈음 꺼짐): ⑧ 엔진 addImage 는 받는 그림마다 im.decode() 로 픽셀까지 풀어 둔다.
//   생존 15단계에 한 번도 안 그린 캐시 그림이 165장(해독 약 210MB)이었다. 크롬은 해독 메모리를 스스로 약 530MB 로 묶지만 아이폰 사파리는
//   decode() 로 푼 픽셀을 들고 있을 수 있다 → 모바일에서는 decode() 가 '받기 끝'만 기다리고, 픽셀은 처음 그릴 때 풀린다(화면 그대로).
//  R1000b(사용자 2026-11-13 결정 카드 "모바일만 저해상도"): ⑨ 50만 화소 이상 그림은 모바일에서 가로·세로 절반 사본(픽셀 1/4)으로 그린다.
//   3D 장면은 CommandScene.texture 에서 원본 대신 절반 사본으로 텍스처를 만든다(UV 는 0~1 비율이라 그림 자리·잘라 쓰기 그대로,
//   명령의 image·sourceRect 는 손대지 않으므로 다른 오버레이의 '같은 그림' 비교도 그대로). 오프스크린 2D 그리기(지면·외곽선·물들이기)는
//   drawImage 에서 원본 자리에 절반 사본을 넣고 잘라 쓸 칸만 절반으로 줄인다(그려지는 크기 그대로). 데스크톱은 원본 그대로.
//   끄기: localStorage storyworld.r980.mobileMemory = {"half":false}
//  R1023(사용자 2026-11-14 "모바일은 지금을 최저 사양으로, 좋은 환경이면 PC급까지"): mobile-tier-r1023.js 가 단계에 따라
//   절반 사본 문턱(setHalfMin: 0단계 50만·1단계 200만 화소)과 절반 사본 끄기(setTierHalf(false): 2단계 PC급)를 바꾼다(저장하지 않는 실행 중 값).
//   PC 에서도 사람이 그래픽 단계를 낮음·보통·높음으로 고르면 setTierHalf(true,true) 로 절반 사본을 쓴다(PC 기본은 그대로 원본).
//   단계를 오가면 같은 그림이 절반·원본 두 텍스처로 동시에 쓰일 수 있어, 3D 장면 텍스처는 절반으로 내준 참조 수를 따로 세고
//   release 때 그 수만큼 절반 쪽을 돌려준다(예전에는 원본이 텍스처 목록에 있으면 절반 참조가 영영 안 풀렸다).
//  R3315(사용자 2026-12-28 "아이폰13미니로 세로모드에서 스토리모드첫맵진입 페르소나영웅으로 두번튕김진입실패"): 이야기 첫 지역에 들어가는 몇 초 동안
//   그림 약 800종을 1,590~1,790번 받아 같은 그림이 두 벌씩 살아 있었다(생존이 아니면 ⑤가 쉬기 때문).
//   ⑩ 휴대폰은 엔진이 비운 그림을 잠깐 들고 있다가 다시 달라고 하면 그것을 돌려준다. 들어간 뒤 20초 동안 아무도 안 찾은 그림은 놓는다(원래대로 비워짐).
//   ⑪ 3D 영웅·몹의 긴 변 2048 이상 그림은 절반으로 푼다(그래픽 메모리와 원본이 각각 1/4, 영웅 하나 47MB → 12MB). 휴대폰 화면에서 몸은 200점이 안 된다.
//  그림 원본 파일·전투·세이브는 바꾸지 않는다(표시 해상도·캐시만).
(()=>{'use strict';
if(window.__STORYWORLD_MOBILE_MEMORY_R980__)return;
const REV='R3315-mobile-memory-9',KEY='storyworld.r980.mobileMemory';
// 모바일 예산(픽셀 수, 1픽셀 = 4바이트)
const MOBILE_PX={'r163-tint':12e6/* 약 48MB */,'r106-tint':6e6/* 약 24MB */,'r409-outline':3e6/* 약 12MB */};
const AUDIO_MB=24,EVERY_MS=2000;
let on=true,halfOn=true,lastError=null;try{const v=JSON.parse(localStorage.getItem(KEY)||'null');on=v?.on!==false;halfOn=v?.half!==false;}catch(_){}
const stats={kept:0,reused:0,letGo:0,bodyHalved:0,halfRefMismatch:0,halfRefOut:0,decodeSkipped:0,releaseSkipped:0,groundTrimmed:0,roomsCleared:0,checks:0,halfMade:0,halfPx:0,halfPeakPx:0,halfEvicted:0,halfDraws:0,halfTex:0,half2d:0,audioTrims:0,audioEvicted:0,audioEvictedMB:0,audioPeakMB:0,audioLastMB:0,errors:0};
function fail(e){stats.errors++;lastError=String(e?.stack||e).slice(0,300);}
function mobile(){
 try{const m=window.__STORYWORLD_MOBILE_R63__;if(typeof m?.isMobile==='function')return !!m.isMobile();}catch(_){}
 try{return typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;}catch(_){return false;}
}
const active=()=>on&&mobile();
function px(name,desktop){if(!active())return desktop;const v=MOBILE_PX[name];return Number.isFinite(v)?Math.min(v,desktop):desktop;}
function audioBudgetMB(){return active()?AUDIO_MB:Infinity;}

// 효과음 캐시(엔진 전역 buffers: 경로 → 디코딩 약속). 크기는 약속이 풀릴 때 WeakMap 에 적는다.
const sizeOf=new WeakMap();
const cacheMap=()=>{try{return typeof buffers!=='undefined'&&buffers instanceof Map?buffers:null;}catch(_){return null;}};
function note(pr){if(!pr||typeof pr.then!=='function'||sizeOf.has(pr))return;sizeOf.set(pr,-1);
 pr.then(a=>{try{sizeOf.set(pr,a&&a.length?a.length*a.numberOfChannels*4:0);}catch(_){sizeOf.set(pr,0);}},()=>sizeOf.set(pr,0));}
let wrapped=false;
function wrap(){if(wrapped||typeof audioBuffer!=='function')return;const orig=audioBuffer;
 const w=function(path){const r=orig.apply(this,arguments);try{const B=cacheMap();if(B&&active()){const k=typeof cleanPath==='function'?cleanPath(path):path;const v=B.get(k);if(v){B.delete(k);B.set(k,v);note(v);}}}catch(e){fail(e);}return r;};
 try{audioBuffer=w;wrapped=true;}catch(e){fail(e);}}
function trimAudio(){const B=cacheMap();if(!B)return;let total=0;for(const v of B.values()){note(v);const s=sizeOf.get(v);if(s>0)total+=s;}
 const mb=total/1e6;stats.audioLastMB=Math.round(mb);stats.audioPeakMB=Math.max(stats.audioPeakMB,stats.audioLastMB);if(mb<=AUDIO_MB)return;
 stats.audioTrims++;const goal=AUDIO_MB*1e6*.8;
 for(const [k,v] of [...B]){if(total<=goal)break;const s=sizeOf.get(v);if(!(s>0))continue;/* 아직 디코딩 중인 것은 두고 */B.delete(k);total-=s;stats.audioEvicted++;stats.audioEvictedMB+=s/1e6;}
 stats.audioEvictedMB=Math.round(stats.audioEvictedMB*10)/10;}
// ⑤ 엔진 그림 캐시 비우기(지역 진입마다): 모바일 생존에서는 건너뛴다. 전역 함수라 엔진 안 호출도 이 이름을 다시 찾는다.
let relWrapped=false;
const survival=()=>{try{return typeof room!=='undefined'&&!!room?.survivalR600;}catch(_){return false;}};
const spare=new Map()/* 경로 → [그림 줄, 비운 때] */,SPARE_MS=20000;let spareAt=0;
const entering=()=>{try{return typeof loading!=='undefined'&&!!loading;}catch(_){return false;}};
const rows=()=>{try{return typeof imageCache!=='undefined'&&imageCache instanceof Map?imageCache:null;}catch(_){return null;}};
function wrapRelease(){if(relWrapped||typeof releaseImageMemory!=='function')return;const orig=releaseImageMemory;
 const w=function(){try{if(active()&&survival()){stats.releaseSkipped++;return;}}catch(e){fail(e);}return orig.apply(this,arguments);};
 try{releaseImageMemory=w;relWrapped=releaseImageMemory===w;}catch(e){fail(e);}}
// ⑩ 비운 그림을 다시 달라고 하면 새로 받지 않는다. 지역 이동(엔진)과 영웅 바꾸기(R1281)가 모두 기억에서 delete 로 비우므로 그 한 곳에서 받는다
let addWrapped=false;
function wrapAdd(){const C=rows();if(addWrapped||typeof addImage!=='function'||!C)return;const orig=addImage,del=C.delete;
 C.delete=function(k){try{const r=active()?this.get(k):null;if(r?.ready&&r.image instanceof HTMLImageElement){spare.delete(k);spare.set(k,[r,nowMs()]);stats.kept++;}}catch(e){fail(e);}return del.call(this,k);};
 const w=function(path){try{if(spare.size){const k=typeof cleanPath==='function'?cleanPath(path):path,r=spare.get(k)?.[0];if(r){spare.delete(k);if(!rows().has(k)){rows().set(k,r);stats.reused++;}}}}catch(e){fail(e);}return orig.apply(this,arguments);};
 try{Object.assign(w,orig);addImage=w;addWrapped=addImage===w;}catch(e){fail(e);}}
function trimSpare(){if(!spare.size)return;if(entering()){spareAt=nowMs();return;}const old=nowMs()-SPARE_MS;if(spareAt>old)return;for(const[k,v]of spare)if(v[1]<=old){spare.delete(k);stats.letGo++;}}
// ⑪ 3D 몸 그림(모델 파일에서 꺼낸 Blob, 긴 변 2048 이상)은 절반으로. R3317: 모델 읽기(three ImageBitmapLoader)는 알파를 곱하지 말라고만 하고 뒤집지 않는다.
//   미리 풀기(R1714)는 2D 시트를 Blob 으로 넘기되 뒤집거나 아무 말도 없으므로 건드리지 않는다. 줄이지 못하면 원래 그림 그대로
let bmWrapped=false;const BODY_PX=2048,isBlob=v=>typeof Blob==='function'&&v instanceof Blob;
function wrapBitmap(){try{const orig=window.createImageBitmap;if(bmWrapped||typeof orig!=='function'||!active())return;
 window.createImageBitmap=async function(...a){const b=await orig.apply(window,a);try{const o=a.length===2&&a[1]&&typeof a[1]==='object'?a[1]:{};
   if(a.length>2||!active()||!halfOn||!tierHalf||o.resizeWidth||o.resizeHeight||!isBlob(a[0])||o.premultiplyAlpha!=='none'||o.imageOrientation||Math.max(b.width,b.height)<BODY_PX)return b;
   const keep={premultiplyAlpha:o.premultiplyAlpha,colorSpaceConversion:o.colorSpaceConversion};for(const k in keep)if(keep[k]===undefined)delete keep[k];/* 뒤집기는 이미 되어 있다 */
   const h=await orig.call(window,b,{...keep,resizeWidth:b.width/2,resizeHeight:b.height/2,resizeQuality:'high'});b.close?.();stats.bodyHalved++;return h;}catch(e){fail(e);return b;}};
 bmWrapped=true;}catch(e){fail(e);}}
wrapBitmap();/* 첫 화면에서 영웅 모델을 먼저 받으므로 바로 건다 */
// ⑥ 지면 캐시: 지금 지역 그림 것만 남긴다(키 = 지역 그림 경로|층|각성). 다시 필요하면 엔진이 다시 굽는다.
function trimGround(){try{if(typeof groundCache3==='undefined'||!(groundCache3 instanceof Map)||groundCache3.size<=1)return;
 const path=typeof regionById!=='undefined'&&typeof zone!=='undefined'?regionById[zone]?.map:null;
 for(const k of [...groundCache3.keys()])if(!path||String(k).split('|')[0]!==path){groundCache3.delete(k);stats.groundTrimmed++;}}catch(e){fail(e);}}
// ⑧ 모바일: decode() 는 받기 끝만 기다린다(이미 받았으면 바로). 깨진 그림은 원래 decode 가 거절하게 둔다.
let decWrapped=false;
function wrapDecode(){try{if(decWrapped||!active()||typeof HTMLImageElement!=='function')return;const P=HTMLImageElement.prototype,orig=P.decode;if(typeof orig!=='function')return;
 P.decode=function(){try{if(!active())return orig.apply(this,arguments);const im=this;if(im.complete){if(im.naturalWidth>0){stats.decodeSkipped++;return Promise.resolve();}return orig.apply(this,arguments);}
  stats.decodeSkipped++;return new Promise((res,rej)=>{const off=()=>{im.removeEventListener('load',ok);im.removeEventListener('error',bad);},ok=()=>{off();res();},bad=()=>{off();rej(new DOMException('The source image cannot be decoded.','EncodingError'));};im.addEventListener('load',ok);im.addEventListener('error',bad);});
 }catch(e){fail(e);return orig.apply(this,arguments);}};decWrapped=true;}catch(e){fail(e);}}
wrapDecode();
// ⑨ 모바일: 큰 그림은 절반 해상도 사본으로 그린다.
const HALF_MIN_PX=5e5,HALF_BUDGET_PX=12e6/* 약 48MB */,HALF_IDLE_MS=15000,NATIVE=typeof CanvasRenderingContext2D==='function'?CanvasRenderingContext2D.prototype.drawImage:null;
// 사본 목록(오래 안 쓴 것부터 놓는다). 놓은 사본은 그것으로 만든 텍스처가 쥐고 있는 동안만 살고 그 뒤 GC 가 거둔다(픽셀을 지우지 않는다).
const halves=new Map(),sceneHalves=new WeakMap(),nowMs=()=>{try{return performance.now();}catch(_){return Date.now();}};
let live=false,sceneWrapped=false,halfMin=HALF_MIN_PX,tierHalf=true,forceHalf=false;const nativeWrapped=new WeakSet();
const refreshLive=()=>{try{live=halfOn&&tierHalf&&(active()||forceHalf);}catch(_){live=false;}return live;};
// Full source only for the active actor, boss body or painted attack tell. The three reservations
// share the 12M-pixel cache so that a preloaded boss or a series of hero poses cannot crowd out a tell.
const ROLE_PX=2097152,MAX_AXIS=4096;
const originals=new Map(),used={hero:0,boss:0,tell:0};
let fullPixels=0,epoch=0,eligible=false,maxAxis=0,commands=null,qualityKey='',contextCanvas=null;
function classify(src){
 const path=src.split(/[?#]/,1)[0],at=path.lastIndexOf('assets/');
 if(at<0||(at>0&&path[at-1]!=='/'))return null;
 const name=path.slice(at+7);
 if(/^r1107\/persona-(red-star|eclipse)\.webp$/.test(name)||name==='r411/fx/boss-meteor.webp')return {role:'tell'};
 if(/^r1104b\/persona-walk-(front|rear|side)\.webp$/.test(name))return {role:'hero',hero:'persona'};
 let match=name.match(/^(?:r(?:130|425|710)|r143\/attack)\/(hwando|hunter|gunner|lauren|seoha|michaela|neon|slayer)\/(?:walk|attack|idle)-[a-z]+\.webp$/);
 if(match)return {role:'hero',hero:match[1]};
 if(/^(?:r1063\/)?(?:r283\/hwando\/r(?:242|271)|r(?:242|271|436|439)\/hwando)\/(?:walk|hit|attack)-[ensw]+\.webp$/.test(name)||
    /^hero-authored-v314rc5\/hwando-(?:walk|action)-atlas\.png$/.test(name))return {role:'hero',hero:'hwando'};
 match=name.match(/^rc135\/midboss-motions\/sheets\/mb-(dist0[1-6])\.png$/);
 if(match)return {role:'boss',zone:match[1]};
 match=name.match(/^(?:r281\/bosses\/mb-([a-z0-9]+)-walk6|r1029\/float\/mb-([a-z0-9]+)-p4)\.webp$/);
 if(match)return {role:'boss',zone:match[1]||match[2]};
 if(/^r620\/bosses\/b03-(?:idle6|hit4)\.webp$/.test(name))return {role:'boss',zone:'ep1b03'};
 if(/^r760\/boss\/sheet-(?:idle2?|move(?:Up|Down)?|cast|atk[AB]2?|reveal|hit2?)\.webp$/.test(name))return {role:'boss',zone:'last303'};
 if(/^r380\/mobs\/samong-(?:hostess|patroller)-boss-v1\.webp$/.test(name))return {role:'boss',dream:true};
 return null;
}
function relevant(tag){
 if(tag.hero){const p=typeof player==='object'&&player;return p&&(p.personaHeroR1113&&p.hero==='lauren'?'persona':p.hero)===tag.hero;}
 if(tag.zone||tag.dream){const r=typeof room==='object'&&room;return r&&(tag.dream?!!r.samongR103:r.id===tag.zone);}
 return true;
}
function forgetOriginal(im,rec){originals.delete(im);fullPixels-=rec.px;used[rec.role]-=rec.px;epoch++;}
function pinned(im,rec){return !!rec.scene?.textures?.get(im)?.refs;}
function keepOriginal(im,rec){return rec.src===im.src&&!lost&&rec.scene===commands&&(eligible||pinned(im,rec));}
let lost=false;
function suspendPriority(){lost=true;eligible=false;maxAxis=0;epoch++;}
function restorePriority(){lost=false;updatePriority();}
function rendererBusy(three){
 const samples=three?.metrics?.samples;
 if(!samples||samples.length<12)return false;
 let slow=0;for(let i=samples.length-12;i<samples.length;i++)if(samples[i].milliseconds>32)slow++;
 return slow>=10;
}
function updatePriority(){
 const state=window.__STORYWORLD_PHASE1__?.controller?.state,three=state?.three,renderer=three?.renderer;
 const cv=renderer?.domElement||three?.canvas||null;
 if(cv!==contextCanvas){
  contextCanvas?.removeEventListener?.('webglcontextlost',suspendPriority);
  contextCanvas?.removeEventListener?.('webglcontextrestored',restorePriority);
  contextCanvas=cv;lost=false;
  contextCanvas?.addEventListener?.('webglcontextlost',suspendPriority);
  contextCanvas?.addEventListener?.('webglcontextrestored',restorePriority);
 }
 const mobileBudget=live&&!forceHalf;
 const t=mobileBudget&&window.__STORYWORLD_MOBILE_TIER_R1023__?.inspect?.(),step=mobileBudget&&window.__STORYWORLD_PERF7_R1043__?.step?.();
 const gl=mobileBudget&&renderer?.getContext?.(),axis=Number(renderer?.capabilities?.maxTextureSize)||0;
 const ok=t&&step!==undefined&&step!==1&&!state?.failed&&!three?.disposed&&!lost&&typeof gl?.isContextLost==='function'&&!gl.isContextLost()&&axis>0&&
   !t.crashGuard&&!(t.heap>=.7)&&!(t.slowFor>=4000)&&!(t.cooldownLeft>0)&&!rendererBusy(three);
 const p=typeof player==='object'&&player,r=typeof room==='object'&&room;
 const key=[!!ok,axis,step,p?.hero,!!p?.personaHeroR1113,r?.id,!!r?.samongR103].join('|');
 if(key!==qualityKey||commands!==three?.commands){epoch++;qualityKey=key;}
 eligible=!!ok;maxAxis=eligible?Math.min(axis,MAX_AXIS):0;commands=three?.commands||null;
 const now=nowMs();
 for(const [im,rec]of originals){
  if(!pinned(im,rec)&&(!eligible||im.src!==rec.src||!relevant(rec.tag)||now-rec.at>HALF_IDLE_MS))forgetOriginal(im,rec);
 }
}
function useOriginal(im,src,w,h,tag,scene){
 if(!eligible||!tag||originals.has(im)||!relevant(tag)||w>maxAxis||h>maxAxis||!commands||(scene&&scene!==commands))return false;
 const px=w*h;
 if(used[tag.role]+px>ROLE_PX||stats.halfPx+fullPixels+px>HALF_BUDGET_PX)return false;
 // Do not change the backing image of an existing mesh halfway through its lifetime.
 if(sceneHalves.get(commands)?.has(im))return false;
 originals.set(im,{src,tag,role:tag.role,px,scene:commands,at:nowMs()});
 used[tag.role]+=px;fullPixels+=px;return true;
}
function dropHalf(im,m){halves.delete(im);stats.halfPx-=m.px;stats.halfEvicted++;}
function sweepHalves(force){if(!halves.size)return;const now=nowMs();for(const[im,m]of halves){if(stats.halfPx+fullPixels<=HALF_BUDGET_PX&&!(force&&now-m.at>HALF_IDLE_MS))break;if(now-m.at>HALF_IDLE_MS||stats.halfPx+fullPixels>HALF_BUDGET_PX)dropHalf(im,m);}}
function halfOf(im,scene){try{
 if(!(im instanceof HTMLImageElement)||!im.complete||!NATIVE)return null;const w=im.naturalWidth,h=im.naturalHeight;if(!(w*h>=halfMin))return null;
 const src=im.src;if(!src)return null;const m=halves.get(im),rec=originals.get(im);
 if(rec){
  if(keepOriginal(im,rec)&&(!scene||scene===rec.scene)){rec.at=nowMs();return null;}
  if(!pinned(im,rec))forgetOriginal(im,rec);
 }
 let tag=null;
 if(m&&m.src===src){
  if(!m.tag||m.epoch===epoch||!useOriginal(im,src,w,h,m.tag,scene)){
   m.epoch=epoch;halves.delete(im);m.at=nowMs();halves.set(im,m);return m.c;
  }
  dropHalf(im,m);return null;
 }
 if(m)dropHalf(im,m);
 // Eviction removes a cache entry, but an active mesh can still own that exact half sheet.
 const owner=scene||commands,held=owner&&sceneHalves.get(owner)?.get(im);
 if(held)for(const c of held.keys())if(c.src===src&&owner.textures?.has(c))return c;
 // Only classify a newly encountered image. Ordinary cache hits never inspect paths or renderer state.
 if(!forceHalf&&w<=MAX_AXIS&&h<=MAX_AXIS&&w*h<=ROLE_PX)tag=classify(typeof im.__path==='string'&&im.__path||im.currentSrc||src);
 if(tag&&!rec&&useOriginal(im,src,w,h,tag,scene))return null;
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w/2));c.height=Math.max(1,Math.round(h/2));
 // 모바일의 크롭·윤곽 검사가 이 사본을 자주 읽는다. PC 수동 저사양은 기존 그리기 경로를 쓴다.
 const g=c.getContext('2d',live&&!forceHalf?{willReadFrequently:true}:undefined);if(!g)return null;
 g.imageSmoothingEnabled=true;if('imageSmoothingQuality'in g)g.imageSmoothingQuality='high';NATIVE.call(g,im,0,0,w,h,0,0,c.width,c.height);
 Object.defineProperty(c,'src',{value:src});if(im.__path)c.__path=im.__path;c.__storyworldStaticSource=Object.freeze({path:src,immutable:true,r1000Half:true});c.r1000Full=[w,h];
 const px=c.width*c.height;halves.set(im,{src,c,px,tag,epoch,at:nowMs()});stats.halfMade++;stats.halfPx+=px;stats.halfPeakPx=Math.max(stats.halfPeakPx,stats.halfPx);if(stats.halfPx+fullPixels>HALF_BUDGET_PX)sweepHalves(false);return c;}catch(e){fail(e);return null;}}
// R412 asks before sampling a prop mask. An unclassified large image must use the live
// draw path; asking this question must never allocate a canvas or reserve priority pixels.
function usesHalfSource(im){
 if(!live||!NATIVE||typeof HTMLImageElement!=='function'||!(im instanceof HTMLImageElement)||!im.complete||
    !im.src||im.naturalWidth*im.naturalHeight<halfMin)return false;
 const rec=originals.get(im);
 return !(rec&&keepOriginal(im,rec));
}
function halfArgs(a){const im=a[0],c=halfOf(im);if(!c)return null;const w=im.naturalWidth,h=im.naturalHeight,kx=c.width/w,ky=c.height/h;
 if(a.length===3)return [c,0,0,c.width,c.height,a[1],a[2],w,h];if(a.length===5)return [c,0,0,c.width,c.height,a[1],a[2],a[3],a[4]];
 if(a.length===9)return [c,a[1]*kx,a[2]*ky,a[3]*kx,a[4]*ky,a[5],a[6],a[7],a[8]];return null;}
function wrapNative(P){try{if(!P||nativeWrapped.has(P)||typeof P.drawImage!=='function')return;const o=P.drawImage;
 P.drawImage=function(im){if(live&&im instanceof HTMLImageElement){const a=halfArgs(arguments);if(a){stats.halfDraws++;stats.half2d++;return o.apply(this,a);}}return o.apply(this,arguments);};nativeWrapped.add(P);}catch(e){fail(e);}}
// 3D 장면 텍스처: 장면마다 그림 → (절반 사본 → 내준 참조 수). release 는 내준 수만큼 절반 쪽을 돌려준다.
function wrapScene(){try{if(sceneWrapped)return;const CS=window.StoryPhase1?.CommandScene?.prototype;if(!CS||typeof CS.texture!=='function'||typeof CS.release!=='function')return;const t=CS.texture,r=CS.release;
 CS.texture=function(image,mutable){if(live&&!mutable&&image instanceof HTMLImageElement){let map=sceneHalves.get(this);if(!map)sceneHalves.set(this,map=new Map());let hs=map.get(image);
  let c=null;if(hs)for(const k of hs.keys())if(this.textures?.has(k)&&k.src===image.src)c=k;
  if(!c)c=halfOf(image,this);if(c){const texture=t.call(this,c,mutable);if(!hs)map.set(image,hs=new Map());hs.set(c,(hs.get(c)||0)+1);stats.halfRefOut++;stats.halfDraws++;stats.halfTex++;return texture;}}return t.apply(this,arguments);};
 CS.release=function(image){try{if(image instanceof HTMLImageElement){const map=sceneHalves.get(this),hs=map?.get(image),orig=this.textures?.get(image);
  if(hs&&hs.size&&!(live&&orig&&orig.refs>0)){/* 지금 절반을 쓰는 중이면 남은 원본 참조(예전 단계)부터, 아니면 절반부터 돌려준다 */let c=null;for(const k of hs.keys())c=k;const n=hs.get(c)-1;if(n>0)hs.set(c,n);else hs.delete(c);if(!hs.size)map.delete(image);stats.halfRefOut--;return r.call(this,c);}
  if(!orig)stats.halfRefMismatch++;}}catch(e){fail(e);}return r.apply(this,arguments);};
 sceneWrapped=true;}catch(e){fail(e);}}
function wrapHalf(){refreshLive();updatePriority();if(!live)return;wrapNative(window.CanvasRenderingContext2D?.prototype);wrapNative(window.OffscreenCanvasRenderingContext2D?.prototype);wrapScene();}
wrapHalf();
// ④ R61 지난 방
let lastStage=null;
function trimRooms(){try{const H=window.__STORYWORLD_R61_OTHER_ROOMS__;if(!H||typeof room==='undefined'||!room?.survivalR600)return;if(room.id===lastStage)return;lastStage=room.id;const n=H.clear();if(n)stats.roomsCleared+=n;trimGround();}catch(e){fail(e);}}
function check(){stats.checks++;try{wrapHalf();sweepHalves(true);if(!active())return;wrap();wrapAdd();wrapRelease();trimSpare();trimAudio();trimRooms();}catch(e){fail(e);}}
// ⑫ R3316 꺼짐 기록: 휴대폰은 꺼지기 직전 아무 신호도 주지 않으므로, 하는 일을 1초마다 적어 두고 제대로 닫히면 지운다.
//   남아 있으면 지난번에 꺼진 것이다. 다음에 열 때 어디서 꺼졌는지 한 줄로 알려 원인을 좁힌다(이 기기 안에만 적는다)
const TRAIL='storyworld.r3316.trail';let away=false,trailWas='';
const gone=()=>{try{trailWas='';localStorage.removeItem(TRAIL);}catch(_){}};
function trail(){if(!active()||away)return;try{if(typeof started==='undefined'||!started&&!entering())return;
 const p=typeof player!=='undefined'?player:null,step=entering()?'enter':'play',where=typeof displayRegion==='function'?String(displayRegion()):'',hero=p?.personaHeroR1113?'페르소나':(typeof HEROES!=='undefined'&&HEROES?.[p?.hero]?.name)||'';
 const key=step+where+hero;if(key===trailWas)return;localStorage.setItem(TRAIL,JSON.stringify({step,where,hero,images:rows()?.size||0,at:Date.now()}));trailWas=key;}catch(_){/* 저장 공간이 없으면 적지 않는다 */}}
function tellCrash(){let t=null;try{t=active()&&JSON.parse(localStorage.getItem(TRAIL)||'null');if(active())gone();}catch(_){gone();}if(!t?.step)return;lastCrash=t;
 try{const n=document.createElement('div');n.id='crashNoteR3316';n.setAttribute('role','status');
  n.textContent='지난번에 게임이 갑자기 꺼졌어요.\n꺼진 때: '+(t.where?t.where+(t.step==='enter'?'에 들어가는 중':'에서 놀던 중'):(t.step==='enter'?'들어가는 중':'놀던 중'))+(t.hero?' · '+t.hero:'');
  n.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);z-index:2147483000;padding:6px 12px;background:rgba(12,10,14,.92);border:1px solid #6b5636;color:#e9dcc0;font:13px/1.45 "Nanum Myeongjo",AppleMyungjo,"Noto Serif KR",serif;text-align:center;word-break:keep-all;white-space:pre-line';
  if(window.innerWidth>window.innerHeight)n.style.cssText+=';left:auto;width:max-content;max-width:60%;box-sizing:border-box;bottom:auto;top:calc(env(safe-area-inset-top,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 12px)';/* 가로에서는 단추가 없는 오른쪽 위에 */
  n.onclick=()=>n.remove();document.body.appendChild(n);setTimeout(()=>n.remove(),15000);}catch(e){fail(e);}}
let lastCrash=null;
function startTrail(){tellCrash();setInterval(trail,1000);const leave=()=>{away=true;if(active())gone();},back=()=>{away=false;};
 window.addEventListener('pagehide',leave);window.addEventListener('pageshow',back);document.addEventListener?.('visibilitychange',()=>document.visibilityState==='hidden'?leave():back());}
let timer=null;
function start(){wrapDecode();wrapHalf();wrapBitmap();wrap();wrapAdd();wrapRelease();if(!timer){timer=setInterval(check,EVERY_MS);startTrail();}}
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
window.__STORYWORLD_MOBILE_MEMORY_R980__=Object.freeze({revision:REV,mobile,active,px,audioBudgetMB,usesHalfSource,check,roomsCleared:()=>stats.roomsCleared,
 set:v=>{on=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on,half:halfOn}));}catch(_){}refreshLive();return on;},
 setHalf:v=>{halfOn=v!==false;try{localStorage.setItem(KEY,JSON.stringify({on,half:halfOn}));}catch(_){}wrapHalf();refreshLive();return halfOn;},
 setHalfMin:v=>{const n=Number(v);if(Number.isFinite(n)&&n>=1e4&&n<=1e9)halfMin=n;return halfMin;},
 setTierHalf:(v,force)=>{tierHalf=v!==false;forceHalf=!!force;/* force: PC 에서 사람이 낮은 그래픽 단계를 골랐을 때 */if(tierHalf)wrapHalf();refreshLive();return tierHalf;},
 inspect:()=>({revision:REV,on,lastCrash,half:halfOn,tierHalf,forceHalf,halfMinPx:halfMin,live,mobile:mobile(),wrapped,relWrapped,decWrapped,sceneWrapped,halfMB:Math.round(stats.halfPx*4/1e5)/10,halfPeakMB:Math.round(stats.halfPeakPx*4/1e5)/10,halfBudgetMB:HALF_BUDGET_PX*4/1e6,priority:{eligible,maxAxis,rolePx:ROLE_PX,pixels:fullPixels,used:{...used}},budgets:{...MOBILE_PX,audioMB:AUDIO_MB},stats:{...stats},lastError,presentationOnly:true,gameplayChanged:false,savesTouched:false})});
})();
