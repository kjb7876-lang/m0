// R1474 — 화면에 작게 그려지는 큰 그림은 작은 사본으로 GPU 에 올린다(사용자 2026-12-11 "둘다개선" — 렉 원인 재고 그림 최적화).
//  헤드리스 실측(r96/qa/r1474/lag-census.mjs, 1280×720 DPR1, 병원 ep1a08·질투 ep1b03·dist00 각 15초 자동 전투):
//   · 그려진 그림 15~34장 중 14~31장이 원본의 절반 이하 크기로 그려졌다(가로·세로 비율 중간값 4.0).
//     예: r1395 몹 걷기 시트 3072×512(8MB)가 4배 작게, 병원 소품 아틀라스 2048²(8MB)가 6배 작게, 소품 512²가 7배 작게.
//   · 이런 그림이 싸움 도중 처음 보일 때 원본 그대로 GPU 에 올라가 한 장에 20~44ms(소프트웨어 GPU 기준) 걸렸다(15초에 35~176번).
//  고침: 이미지 명령이 처음 그려질 때 '원본 화소 ÷ 화면 화소' 비율을 재서 2배 이상 작게 그려지면 가로·세로 1/2,
//   4배 이상이면 1/4 사본(고품질 축소)을 텍스처 원본으로 쓴다. 3차원 밉맵(LinearMipmapLinear)은 비율 r 일 때 log2(r) 단계를 읽으므로
//   r≥f 면 원본도 1/f 단계 아래만 읽는다 → 1/f 사본과 같은 단계를 읽는다(1차 측정 평균 화소 차 0~0.4/255). 밉맵을 안 쓰는 텍스처는 건드리지 않는다.
//   GPU 는 원래도 밉맵으로 그만큼 줄인 단계를 읽으므로
//   화면 그림은 거의 같고, 올리는 화소·GPU 메모리는 1/4~1/16 로 준다.
//   같은 그림이 나중에 더 크게 그려지면(비율이 사본 배율보다 작아지면) 원본으로 되돌리고 그 그림은 이후 원본으로 고정한다.
//   UV 는 0~1 비율이라 잘라 쓰는 칸 자리는 그대로다. 나눠떨어지지 않는 크기는 GPU 밉맵 단계처럼 내림한 크기로 줄인다.
//   2차 측정(브라우저 검사): GPU 로 가는 큰 그림의 절반 이상이 게임이 만든 캔버스(몹 칸 잘라낸 것·색 바꾼 영웅 시트·구름 띠 등)였다.
//   바뀌지 않는(mutable 아님) 캔버스는 원래도 처음 그릴 때 한 번만 올라가므로(phase1 texture()), 같은 순간의 사본도 똑같이 올린다.
//   그 캔버스가 나중에 바뀌는(mutable) 명령으로 그려지면 바로 원본으로 되돌린다.
//  하지 않는 것: 이미 GPU 에 올라간 텍스처를 다시 줄이기(다시 올리기 낭비), 바뀌는 캔버스(mutable), 작은 그림(25만 화소 미만),
//   R980 이 절반 사본으로 바꾼 텍스처. 그림 원본 파일·명령·판정·저장은 바꾸지 않는다.
//  끄기: localStorage 'storyworld.r1474.tex' = '0'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TEXTURE_DENSITY_R1474__)return;
const REV='R1474-texture-density-3',KEY='storyworld.r1474.tex';
const MIP=new Set([1004,1005,1007,1008]);/* Three 밉맵 필터 상수 */
const MIN_PX=250000,MARGIN=1,BACK=0.9,MAX_F=4;
let on=true,qa=false;try{on=localStorage.getItem(KEY)!=='0';qa=localStorage.getItem('storyworld.r1474.qa')==='1';}catch(_){}
const stats={copies:0,copyMs:0,savedPx:0,upgrades:0,keptUploaded:0,keptOdd:0,keptSmall:0,keptOther:0,keptNoMip:0,decided:0,errors:0};
let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const now=()=>{try{return performance.now();}catch(_){return Date.now();}};
// 텍스처 → {orig, f, pinned}. 경로 → 이번 실행에서 본 가장 작은 비율(다시 만들어진 텍스처도 같은 배율로).
const info=new WeakMap(),minRatioBySrc=new Map(),minRatioByObj=new WeakMap(),recent=[],seen=[],why={},qaPairs=[];
const learned=k=>typeof k==='string'?minRatioBySrc.get(k):minRatioByObj.get(k);
const learn=(k,r)=>{if(typeof k==='string'){if(k)minRatioBySrc.set(k,r);}else if(k)minRatioByObj.set(k,r);};
const keyOf=im=>im&&im.src?String(im.src):im;
// 진단: 처음 본 텍스처마다 왜 그렇게 정했는지(종류별 수 + 25만 화소 넘는 것 최근 120건).
const note=(w0,im,w,h,r,f)=>{const cls=im?.constructor?.name||typeof im;why[w0+':'+cls]=(why[w0+':'+cls]||0)+1;if(w0==='small')return;seen.push({why:w0,cls,src:String(im?.src||'').slice(-70),w,h,ratio:r>0?Math.round(r*100)/100:0,f});if(seen.length>120)seen.shift();};
const three=()=>{try{return window.__STORYWORLD_PHASE1__?.controller?.state?.three||null;}catch(_){return null;}};
let pxScale=1,pxScaleAt=-1;
function bufferScale(){const t=now();if(t-pxScaleAt<500)return pxScale;pxScaleAt=t;
 try{const r=three()?.renderer,cv=r?.domElement;const s=cv&&cv.clientWidth>0?cv.width/cv.clientWidth:(r?.getPixelRatio?.()||window.devicePixelRatio||1);pxScale=Number.isFinite(s)&&s>0?s:1;}catch(_){pxScale=1;}return pxScale;}
function uploaded(tex){try{const p=three()?.renderer?.properties?.get?.(tex);return !!p?.__webglTexture;}catch(_){return true;}}
function ratioOf(c){const rect=c.sourceRect,pts=c.points;if(!Array.isArray(rect)||rect.length<4||!Array.isArray(pts)||pts.length<3)return 0;
 const P=i=>Array.isArray(pts[i])?pts[i]:[pts[i]?.x,pts[i]?.y];const a=P(0),b=P(1),d=P(pts.length>=4?3:2);
 const w=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.hypot(d[0]-a[0],d[1]-a[1]),s=bufferScale();
 if(!(w>0&&h>0))return 0;return Math.min(Math.abs(rect[2])/(w*s),Math.abs(rect[3])/(h*s));}
function factorFor(r){let f=1;while(f<MAX_F&&r>=f*2*MARGIN)f*=2;return f;}
function copyOf(im,f){const t0=now();const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
 const c=document.createElement('canvas');c.width=Math.max(1,Math.floor(w/f));c.height=Math.max(1,Math.floor(h/f));const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(im,0,0,c.width,c.height);stats.copies++;stats.copyMs+=now()-t0;stats.savedPx+=w*h-c.width*c.height;c.__r1474Of=im;c.__r1474F=f;return c;}
function decide(tex,c){
 const im=c.image;if(info.has(tex))return;
 if(!(im instanceof HTMLImageElement||(typeof ImageBitmap==='function'&&im instanceof ImageBitmap)||(typeof HTMLCanvasElement==='function'&&im instanceof HTMLCanvasElement))||tex.image!==im){stats.keptOther++;note(tex.image!==im?'texImageDiffers':'notImage',im,im?.width,im?.height,0,1);info.set(tex,{orig:tex.image,f:1,pinned:true});return;}
 const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
 if(w*h<MIN_PX){stats.keptSmall++;note('small',im,w,h,0,1);info.set(tex,{orig:im,f:1,pinned:true});return;}
 if(!(tex.generateMipmaps!==false&&MIP.has(tex.minFilter))){stats.keptNoMip++;note('noMip',im,w,h,0,1);info.set(tex,{orig:im,f:1,pinned:true});return;}
 const r=ratioOf(c);if(!(r>0))return;/* 비율을 못 재면 다음 장면에 다시 본다 */
 const key=keyOf(im),src=String(im.src||'');const had=learned(key);const use=had?Math.min(had,r):r;learn(key,use);
 let f=factorFor(use);while(f>1&&(w<f*64||h<f*16))f/=2;/* 아주 가는 띠는 덜 줄인다 */
 if(f>1&&uploaded(tex)){stats.keptUploaded++;note('uploaded',im,w,h,use,f);info.set(tex,{orig:im,f:1,pinned:true});return;}
 stats.decided++;note(f===1?(factorFor(use)>1?'thin':'near'):'copy',im,w,h,use,f);if(f===1){if(factorFor(use)>1)stats.keptOdd++;info.set(tex,{orig:im,f:1,pinned:false});return;}
 tex.image=copyOf(im,f);tex.needsUpdate=true;info.set(tex,{orig:im,f,pinned:false});
 if(qa){qaPairs.push({orig:im,copy:tex.image,ratio:use});if(qaPairs.length>40)qaPairs.shift();}/* 검사용(기본 꺼짐) */
 recent.push({src:src.slice(-90)||(im.constructor?.name||'canvas')+':'+w+'x'+h,w,h,f,ratio:Math.round(use*100)/100});if(recent.length>40)recent.shift();}
// 되돌리기: 이미 작은 크기로 자리 잡은 GPU 텍스처에는 큰 그림을 덮어쓸 수 없다(Three 는 저장 공간을 한 번만 잡는다).
//  그래서 지금 텍스처를 놓고(dispose — 같은 Texture 객체는 다음 그리기에 새로 만들어진다) 새 Source 로 원본을 단다.
function check(tex,c,T){const rec=info.get(tex);if(c.mutable){if(rec&&rec.f>1)restore(tex,rec,T,0);else if(!rec)info.set(tex,{orig:tex.image,f:1,pinned:true});return;}
 if(!rec){decide(tex,c);return;}if(rec.f===1)return;
 const r=ratioOf(c);if(!(r>0))return;
 if(r<rec.f*BACK)restore(tex,rec,T,r);}/* 10% 안쪽 흔들림은 그대로(깜빡임 없음) */
function restore(tex,rec,T,r){{/* 더 크게 그려진다 → 원본으로 되돌리고 고정 */
  if(uploaded(tex)){tex.dispose();if(typeof T?.Source==='function')tex.source=new T.Source(rec.orig);else tex.image=rec.orig;}else tex.image=rec.orig;
  tex.needsUpdate=true;rec.f=1;rec.pinned=true;stats.upgrades++;
  if(r>0){const k=keyOf(rec.orig);learn(k,Math.min(learned(k)||Infinity,r));}}}
let wrapped=false;
function install(){try{if(wrapped)return true;const CS=window.StoryPhase1?.CommandScene?.prototype;if(!CS||typeof CS.applySpatialPolicy!=='function')return false;
 const base=CS.applySpatialPolicy;
 CS.applySpatialPolicy=function(row,c){const v=base.apply(this,arguments);
  if(on)try{if(c&&c.kind==='image'){const tex=row?.mesh?.material?.map;if(tex&&tex.isTexture)check(tex,c,this.T);}}catch(e){fail(e);}
  return v;};
 wrapped=true;return true;}catch(e){fail(e);return false;}}
if(!install()){let n=0;const timer=setInterval(()=>{if(install()||++n>600)clearInterval(timer);},100);}
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0');}catch(_){}return on;}
function inspect(){return {revision:REV,on,wrapped,minPx:MIN_PX,margin:MARGIN,back:BACK,maxFactor:MAX_F,bufferScale:pxScale,learnedSources:minRatioBySrc.size,
 recent:recent.map(r=>({...r})),why:{...why},seen:seen.map(r=>({...r})),stats:{...stats,copyMs:Math.round(stats.copyMs*10)/10,savedMpx:Math.round(stats.savedPx/1e5)/10},lastError};}
window.__STORYWORLD_TEXTURE_DENSITY_R1474__=Object.freeze({revision:REV,inspect,set,factorFor,ratioOf,active:()=>on&&wrapped,qaPairs:()=>qaPairs.slice()});
})();
