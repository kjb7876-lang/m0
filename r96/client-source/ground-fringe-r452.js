// R452 — 길 가장자리 풀 덩어리(사용자 2026-11-09 참고 화면 6장 "이런느낌들 거의 유사하게" → 제안 3번 "바닥 가장자리를 덮는 겹겹의 바닥 장식" 승인 "응").
//  참고 화면에서 따온 것은 규칙뿐(모양·배치·자산은 가져오지 않음): 걷는 바닥과 못 걷는 곳(둔덕·벽)의 경계선이 직선으로 드러나지 않게
//  풀이 경계에 겹쳐 자라고, 길 한가운데는 비어 있다.
//  · 그림: 이미 게임에 쓰는 승인 자산 두 장만 — 늪 수초 덩어리(r138 weed)와 그 반대 방향 배치본(r257 weed-opp). 늘이기·회전·뒤집기 없이
//    크기만 바꾼다(r207·r257 규칙). 새 그림이 아니므로 최종 아트가 아니다 — 덤불·꽃·잔돌 묶음은 Dots 요청 목록으로 남긴다.
//  · 어디에: R450 PLACE 표의 실외(out) 지역 중 풀이 자랄 곳(정원·늪·해안·석조 폐허; 잿더미는 마른 풀로 드물게). 포장된 도시(교차로·옥상)와
//    바닥이 옛 지도 그림인 쉼터·마을은 빼고, 바닥이 세계 층(R81)으로 그려지는 곳만.
//    실내·동굴·기억 공간·눈·기계·대장간에는 놓지 않는다(사용자 2026-11-09 "실내 실외구분도 잘해야해").
//  · 자리: 바닥 칸의 바깥 변(이웃이 바닥이 아닌 변)을 따라 반 칸마다 확률로 덩어리(1~3 포기)를 둔다.
//    R204 둔덕 지형이 있는 지역은 그 거리장으로 둔덕 윗면 가장자리(경계선을 넘어 늘어짐) 또는 절벽 밑(바닥 쪽 0.2~0.4칸)에,
//    없는 지역은 벽 밑 바닥 쪽에. R169 길 칸·문·제단·목표·입구·소품 둘레는 비운다(길은 그대로 보인다).
//  · 그리기: 한 지역의 모든 포기를 판 한 묶음(메시 1개, 그리기 1번)으로 — 카메라를 향한 판(R204 풀과 같은 모양), 밑동은 조금 어둡게.
//    R451 국지 조명이 같은 빛을 입힌다(세운 판 → 앞 바닥 빛). 충돌·판정·길찾기·저장은 바꾸지 않는다(그림만).
//  · R4092: 영웅 앞(카메라 쪽)에서 몸을 덮는 포기는 옆으로 누우며 낮아진다. 둑 바위는 영웅 둘레가 비치는데(R204) 풀은 그대로여서,
//    늪지대에서 바닥 40곳 가운데 5곳은 풀이 영웅 몸을 30~75% 덮었다. 꼭짓점 셰이더 몇 줄뿐이라 그리기 횟수는 같다. 끄기는 풀과 같은 스위치.
//  끄기: localStorage['storyworld.r452.fringe']='{"on":false}' (다음 지역부터).
(()=>{'use strict';
if(window.__STORYWORLD_GROUND_FRINGE_R452__)return;
const A=window.StoryPhase1,C=A?.ThreeRenderer?.prototype;if(!A||!C)return;
const REV='R452-fringe-5',KEY='storyworld.r452.fringe';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={builds:0,rebuilds:0,quads:0,spots:0,skippedPath:0,skippedAvoid:0,buildMs:0,sight:0,resight:0,errors:0};let lastError=null,disposed=false;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const finite=v=>Number.isFinite(v),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function h32(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}

// ---- 지역별 결 ------------------------------------------------------------------------------------------------
// rate: 바깥 변 반 칸마다 덩어리가 날 확률, k: 판 크기(그림 px × k ÷ 48px/칸), tint: 색(그림 × tint), top: R204 둔덕 윗면에 둘 비율.
const FAM=Object.freeze({
 garden:{rate:.62,k:[.16,.25],tint:[.95,1.06,.88],top:.55},
 swamp:{rate:.66,k:[.17,.26],tint:[.82,.96,.78],top:.5},
 coast:{rate:.42,k:[.14,.22],tint:[.9,.98,.84],top:.5},
 regional:{rate:.44,k:[.14,.22],tint:[.92,1,.86],top:.45},
 stone:{rate:.3,k:[.13,.2],tint:[.88,.94,.8],top:.45},
 ash:{rate:.18,k:[.12,.18],tint:[.8,.7,.56],top:.5}});            // 잿더미: 마른 풀(갈색)로 드물게
const ART=Object.freeze([{id:'weed',path:'assets/r138/props/weed.webp'},{id:'weed-opp',path:'assets/r257/props/weed-opp.webp'}]);
const PPU=34*Math.SQRT2,MAX_QUADS=1500;

function familyOf(r){try{const L=r?.exploration,z=typeof zone!=='undefined'?zone:null;
  return L?.surface?.art?.r81Environment||L?.worldWardR81?.environment?.family||window.__STORYWORLD_ENVIRONMENT_R81__?.specs?.[z]?.family||'regional';}catch(_){return'regional';}}
function placeOf(r){try{const f=window.__STORYWORLD_WEATHER_R450__?.placeOf;if(typeof f==='function')return f(r)?.kind||null;}catch(_){}return null;}
// 포장된 도시(비 그친 교차로의 횡단보도·젖은 도로, 청록빌라 옥상)는 R81 이 색 묶음으로 '해안'에 넣었을 뿐 풀이 자랄 땅이 아니다(독립 심사 지적: 난간·차선을 따라 늪 수초).
const NO_FRINGE=new Set(['murder01','murder03']);
// 바닥이 세계 층(R81 길·R82 피난처·병원 B2)으로 그려지는 곳만 — 쉼터·마을(R78 안전 지역)은 바닥 대부분이 1번 층 옛 지도 그림이라
//  바닥 칸 가장자리와 그림 속 가장자리가 맞지 않고, R451 국지 조명도 그곳은 맡지 않는다(예전 모습 그대로).
function floorOwned(L){if(!L?.floorCells?.length)return false;try{const f=window.__STORYWORLD_WORLD_PRESENTATION_R81__?.eligible;if(typeof f==='function')return !!f(L);}catch(_){}
 return !!(L.hospitalCoreB2||L.worldWardR81||L.refugeR82);}
/* R1740: 서사에 맞춰 실내로 다시 꾸민 지역(제 벽·바닥이 보이는 곳)에는 풀이 자라지 않는다 */
function hall(r){try{return !!(window.__STORYWORLD_STORY_SET_R1740__?.specOf?.(r)&&window.__STORYWORLD_CAVE_R204__?.zoneKind?.(r.id));}catch(_){return false;}}
function specFor(r){const kind=placeOf(r);if(kind!=='out'||hall(r)||NO_FRINGE.has(r?.id)||!floorOwned(r?.exploration))return null;return FAM[familyOf(r)]||null;}

// ---- 그림 묶음(두 장을 한 캔버스에) --------------------------------------------------------------------------------
let artState='idle',atlas=null;
function loadImg(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('image '+src));im.src=src;});}
function bboxOf(c,g,y0,w,h){const d=g.getImageData(0,y0,w,h).data;let x0=w,yy0=h,x1=0,y1=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(y<yy0)yy0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
 return{x0,y0:yy0,x1:x1+2,y1:y1+2,cx:(x0+x1+2)/2};}
async function loadArt(){if(artState!=='idle')return;artState='loading';
 try{const ims=await Promise.all(ART.map(a=>loadImg(a.path)));const W=Math.max(...ims.map(i=>i.naturalWidth)),GAP=4,H=ims.reduce((s,i)=>s+i.naturalHeight+GAP,0);
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});let y=0;const parts=[];
  ims.forEach((im,i)=>{g.drawImage(im,0,y);const w=im.naturalWidth,h=im.naturalHeight,b=bboxOf(c,g,y,w,h);parts.push({id:ART[i].id,y,w,h,box:b});y+=h+GAP;});
  atlas={canvas:c,W,H,parts};artState='ready';}catch(e){artState='failed';fail(e);}}

// ---- 자리 고르기(순수 계산 — qa/r452 가 직접 시험) --------------------------------------------------------------------
// cells [[x,y]…], spec FAM 한 줄, opt: {seed, path:Set('x,y'), avoid:[{x,y,r}], walls:[[x0,y0,x1,y1]…], fieldAt:(x,y)=>부호 거리(바닥 +), topAt:(x,y)=>둔덕 높이}
function plan(cells,spec,opt={}){const S=new Set(cells.map(c=>c[0]+','+c[1])),has=(x,y)=>S.has(x+','+y),seed=(opt.seed||1)>>>0,path=opt.path||new Set(),avoid=opt.avoid||[],walls=opt.walls||[];
 const grid=new Map(),near=(x,y,r)=>{const gx=Math.floor(x*2),gy=Math.floor(y*2);for(let j=gy-2;j<=gy+2;j++)for(let i=gx-2;i<=gx+2;i++){const L=grid.get(i+','+j);if(L)for(const q of L)if(Math.hypot(q.x-x,q.y-y)<r)return true;}return false;};
 const put=q=>{const k=Math.floor(q.x*2)+','+Math.floor(q.y*2);let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(q);};
 const inWall=(x,y)=>walls.some(b=>x>b[0]-.12&&x<b[2]+.12&&y>b[1]-.12&&y<b[3]+.12);
 const onPath=(x,y)=>path.has(Math.floor(x)+','+Math.floor(y));
 const spots=[],counts={path:0,avoid:0};
 for(const[x,y]of cells)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(has(x+dx,y+dy))continue;
  for(const t of[.25,.75]){const rnd=rng(h32(seed+':'+x+','+y+':'+dx+','+dy+':'+t));if(rnd()>spec.rate)continue;
   const ex=x+.5+dx*.5+(dy?t-.5:0),ey=y+.5+dy*.5+(dx?t-.5:0),front=dx>0||dy>0;// 앞쪽(카메라 쪽) 변: 둔덕이 화면에서 바닥 앞에 있다
   let px,py,h=.02,side='floor';
   if(opt.fieldAt&&opt.topAt&&rnd()<spec.top){const d=.32+rnd()*.38;px=ex+dx*d;py=ey+dy*d;const fv=opt.fieldAt(px,py);if(!(fv<-.1&&fv>-1.6))continue;h=opt.topAt(px,py);if(!(h>=.3))continue;side='top';
    if(onPath(x+.5,y+.5)&&front){counts.path++;continue;}}                      // 길 바로 앞 낮은 둔덕 풀은 길을 가린다
   else{const d=.2+rnd()*.18;px=ex-dx*d;py=ey-dy*d;if(opt.fieldAt){const fv=opt.fieldAt(px,py);if(!(fv>.04&&fv<.8))continue;}else if(inWall(px,py))continue;
    if(onPath(px,py)){counts.path++;continue;}}
   if(avoid.some(a=>Math.hypot(a.x-px,a.y-py)<a.r)){counts.avoid++;continue;}
   if(near(px,py,.62))continue;
   const q={x:+px.toFixed(3),y:+py.toFixed(3),h:+h.toFixed(3),side,front,ax:dy?1:0,ay:dx?1:0,r:rnd()};put(q);spots.push(q);}}
 return{spots,counts};}

// R24 시야(횃불·손전등) 마스크 — R481 덤불·R204 땅처럼 시야 밖 풀도 함께 어두워진다(R452-4, 독립 심사 지적: 없으면 검은 화면 구석·벽 뒤에
//  풀만 바닥 가장자리를 따라 떠 보여 시야 모드가 숨기는 길 모양이 드러났다). 기본 'glow' 시야는 sightEnabled24=0 이라 ×1 — 그림 그대로.
//  R451 셰이더는 이 위에 덧붙고 표식(__storySight24)을 옮겨 적어 같은 시야 상태로 두 번 붙지 않는다.
//  한 재질에 한 번만 붙인다 — 이미 붙은 재질에 새 상태로 또 붙이면 셰이더 선언이 겹친다(시야 상태는 clearScene 에서만 새로 생기고, 그때 이 판 묶음도 새로 지어진다).
function sight(mat,r){if(!mat||!r?.sightState24||typeof A.attachSight24!=='function'||mat.userData?.sight24)return false;
 A.attachSight24(mat,r.sightState24);stats.sight++;return true;}
// ---- R4092 영웅 앞의 풀 눕히기 ------------------------------------------------------------------------------------
// 포기마다 밑동(x,높이,y)과 키 hh 를 꼭짓점에 적고, 셰이더가 영웅 몸 상자(무릎~머리)와 겹치는 만큼 k(0~1)로 눕힌다. bend 와 glsl 은 같은 셈(qa/r4092 가 맞춰 본다).
const BEND=Object.freeze({CHEST:.9,WIDE:.34,LOW:.38,HIGH:.8,HALF:.42,SOFT:.7,NEAR:.02,FULL:.42,DOWN:.8,LEAN:.4});
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function bend(b,hero,ax){if(!hero||!finite(hero[0]+hero[1])||!(hero[2]>0))return 0;const c=BEND,d=[b[0]-hero[0],b[1]-c.CHEST,b[2]-hero[1]],sx=dot3(d,ax.RX),sy=dot3(d,ax.UP),fr=dot3(d,ax.BK),
  gx=Math.max(0,Math.abs(sx)-c.WIDE-c.HALF*b[3]),gy=Math.max(0,Math.max(sy-c.HIGH,-c.LOW-sy-b[3]));
 return(1-smooth(0,c.SOFT,Math.sqrt(gx*gx+gy*gy)))*smooth(c.NEAR,c.FULL,fr)*smooth(0,.25,b[3]+sy+c.LOW);}
const f4=v=>{const t=(+v).toFixed(5);return v<0?'('+t+')':t;},v3=a=>'vec3('+a.map(v=>(+v).toFixed(5)).join(',')+')';
function glsl(vs,ax){const c=BEND;return'attribute vec4 r4092Base;\nuniform vec3 r4092Hero;\n'+vs.replace('#include <begin_vertex>','#include <begin_vertex>\n{/*r4092*/'+
 `vec3 H=vec3(r4092Hero.x,${f4(c.CHEST)},r4092Hero.y);vec3 d=r4092Base.xyz-H;float sx=dot(d,${v3(ax.RX)});float sy=dot(d,${v3(ax.UP)});float fr=dot(d,${v3(ax.BK)});`+
 `float gx=max(0.,abs(sx)-${f4(c.WIDE)}-${f4(c.HALF)}*r4092Base.w);float gy=max(0.,max(sy-${f4(c.HIGH)},-${f4(c.LOW)}-sy-r4092Base.w));`+
 `float k=r4092Hero.z*(1.-smoothstep(0.,${f4(c.SOFT)},sqrt(gx*gx+gy*gy)))*smoothstep(${f4(c.NEAR)},${f4(c.FULL)},fr)*smoothstep(0.,.25,r4092Base.w+sy+${f4(c.LOW)});/*r4092k*/`+
 `float up=dot(transformed-r4092Base.xyz,${v3(ax.UP)});transformed-=${v3(ax.UP)}*(up*k*${f4(c.DOWN)});transformed+=${v3(ax.RX)}*(clamp(sx*3.,-1.,1.)*up*k*${f4(c.LEAN)});}`);}
function bendMat(mat,ax){const u={value:[0,0,0]},before=mat.onBeforeCompile,key=mat.customProgramCacheKey;
 mat.onBeforeCompile=function(sh,...q){if(typeof before==='function')before.call(this,sh,...q);sh.uniforms.r4092Hero=u;sh.vertexShader=glsl(sh.vertexShader,ax);};
 mat.customProgramCacheKey=function(){return(typeof key==='function'?key.call(this):'')+'|r4092';};mat.userData.r4092=u;}
function follow(mesh,frame){const u=mesh?.material?.userData?.r4092;if(!u)return;const h=frame.entities?.find?.(e=>e.hero),v=u.value;if(h&&finite(h.x+h.y)){v[0]=h.x;v[1]=h.y;v[2]=1;}else v[2]=0;}
// ---- 판 묶음 만들기 ------------------------------------------------------------------------------------------------
function build(r,frame,spec,F){const t0=performance.now(),T=r.T,L=frame.exploration,z=frame.zone,rm=typeof room!=='undefined'&&room?.exploration===L?room:null;
 const R204=window.__STORYWORLD_CAVE_R204__,useF=!!(F&&R204?.at&&R204?.topHeight);
 const path=new Set();try{const s=window.__STORYWORLD_PLAY_R169__?.pathCells?.(rm);if(s&&typeof s.forEach==='function')s.forEach(k=>path.add(String(k)));}catch(e){fail(e);}
 const avoid=[];const pt=(q,rr)=>{if(q&&finite(q.x+q.y))avoid.push({x:q.x,y:q.y,r:rr});};
 for(const d of L.worldR74?.doors||[])pt(d,2.2);for(const d of F?.doors||[])if(Array.isArray(d))avoid.push({x:d[0],y:d[1],r:Math.max(2,(d[2]||3)-.6)});
 pt(rm?.altar,2.6);pt(rm?.objective,1.8);pt(L.entry,2.4);pt(L.entrance,2.4);pt(rm?.r72Entry,2.4);
 for(const p of rm?.props||[])if(p&&finite(p.x+p.y)&&p.visible!==false&&!p.r303Hide)pt(p,(p.interactive||p.r414Building?1.6:.9)+(Number(p.radius)||0));
 for(const n of rm?.npcs||[])pt(n,1.8);
 const walls=[];for(const w of L.walls||[])if(w&&!w.decorative&&finite(w.x+w.y+w.width+w.depth))walls.push([w.x-w.width/2,w.y-w.depth/2,w.x+w.width/2,w.y+w.depth/2]);
 const{spots,counts}=plan(L.floorCells||[],spec,{seed:h32(String(z))^0x452,path,avoid,walls:useF?[]:walls,
  fieldAt:useF?(x,y)=>R204.at(F,F.f,x,y):null,topAt:useF?(x,y)=>R204.topHeight(F,z,x,y):null});
 stats.skippedPath=counts.path;stats.skippedAvoid=counts.avoid;stats.spots=spots.length;
 // 카메라 방향(직교·고정 회전): 판은 화면과 평행(Sprite 와 같음) — 오른쪽·위 벡터. 법선은 카메라 쪽 수평(R451 이 세운 면으로 비춘다).
 r.camera.updateMatrixWorld();const e=r.camera.matrixWorld.elements,RX=[e[0],e[1],e[2]],UP=[e[4],e[5],e[6]],BK=[e[8],0,e[10]],bl=Math.hypot(BK[0],BK[2])||1;BK[0]/=bl;BK[2]/=bl;
 const pos=[],uv=[],col=[],nor=[],root=[],idx=[];let quads=0;
 const quad=(x,y,h,part,k,tint)=>{if(quads>=MAX_QUADS)return;const b=part.box,w=part.w*k/PPU,hh=part.h*k/PPU*1.1,cx=b.cx/part.w,cy=(b.y1-4)/part.h;// 밑동 기준점(그림 아래 끝)
  const base=pos.length/3;
  for(const[sx,sy]of[[0,0],[1,0],[1,1],[0,1]]){const ox=(sx-cx)*w,oy=(cy-sy)*hh;// sy=0 → 그림 위(캔버스 y 작음)
   pos.push(x+RX[0]*ox+UP[0]*oy,h+RX[1]*ox+UP[1]*oy,y+RX[2]*ox+UP[2]*oy);
   uv.push(sx*part.w/atlas.W,1-(part.y+sy*part.h)/atlas.H);
   const ao=sy===1?.62:1;col.push(tint[0]*ao,tint[1]*ao,tint[2]*ao);nor.push(BK[0],0,BK[2]);root.push(x,h,y,cy*hh);}
  idx.push(base,base+3,base+1,base+1,base+3,base+2);quads++;};
 const roof=r.__r204?.zone===z?r.__r204.roof:null;
 for(const s of spots){
  if(roof&&R204?.roofVoidAt?.(roof,s.x,s.y))continue;
  const n=1+(s.r<.45?1:0)+(s.r<.15?1:0),parts=atlas.parts,rnd=rng(h32(z+':'+s.x+','+s.y)^0x45201);
  for(let i=0;i<n;i++){const part=parts[(h32(s.x+','+s.y+':'+i)>>>3)%parts.length],k0=spec.k[0]+(spec.k[1]-spec.k[0])*rnd(),k=(i?.62+rnd()*.2:1)*k0*(s.side==='top'&&s.front?.72:1);
   const along=i?(rnd()<.5?-1:1)*(.22+rnd()*.24):0,x=s.x+s.ax*along,y=s.y+s.ay*along,v=.86+rnd()*.24,warm=(rnd()-.5)*.08;
   quad(x,y,s.h+(i?.01:0),part,k,[clamp(spec.tint[0]*v+warm,0,1.2),clamp(spec.tint[1]*v,0,1.2),clamp(spec.tint[2]*v-warm,0,1.2)]);}}
 if(!quads)return null;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('r4092Base',new T.Float32BufferAttribute(root,4));geo.setIndex(idx);geo.computeBoundingSphere();
 const tex=new T.CanvasTexture(atlas.canvas);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 const mat=new T.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:.4,transparent:false,depthWrite:true,side:T.DoubleSide,toneMapped:false});
 bendMat(mat,{RX,UP,BK:[e[8],e[9],e[10]]});
 sight(mat,r);                                                                   // 장면에 붙기 전(첫 컴파일부터 시야 마스크)
 const mesh=new T.Mesh(geo,mat);mesh.name='r452-fringe';mesh.layers.set(2);mesh.renderOrder=-24;mesh.userData.presentationOnly=true;mesh.userData.r452=true;
 for(const x of[geo,mat,tex])r.spatialResources?.add?.(x);r.spatialRoot.add(mesh);
 stats.builds++;stats.quads=quads;stats.buildMs=Math.round(performance.now()-t0);return mesh;}

// ---- 한 프레임 ------------------------------------------------------------------------------------------------
// 보이는 소품 자리 지문(순서 무관). R449 는 방을 처음 볼 때(0.4초 안) R224 가구를 숨기고 제 가구를 벽가에 붙이고, R414 건물·문 소품도 늦게 붙는다
//  → 지문이 바뀌면 그 둘레를 다시 비워 판 묶음을 다시 만든다(0.5초마다 확인, 한 번 들어온 동안 4번까지). 난수는 후보·포기 자리마다 따로라 나머지 풀은 그대로.
function propSig(rm){let n=0,h=0;for(const p of rm?.props||[])if(p&&p.visible!==false&&!p.r303Hide&&finite(p.x+p.y)){n++;h=(h+(Math.imul(Math.round(p.x*4)+7,73856093)^Math.imul(Math.round(p.y*4)+3,19349663)))|0;}return n+':'+h;}
const REBUILD_MAX=4,CHECK_MS=500;
function drop(r,st){const m=st?.mesh;if(!m)return;st.mesh=null;try{r.spatialRoot?.remove?.(m);for(const x of[m.geometry,m.material?.map,m.material]){if(!x)continue;r.spatialResources?.delete?.(x);x.dispose?.();}}catch(e){fail(e);}}
function update(r,frame){if(disposed||!prefs.on||frame?.layer!=='STORY'||!r.spatialBuilt||!r.spatialRoot||!frame.exploration?.floorCells?.length)return;
 const st=r.__r452,z=frame.zone;if(st&&st.gen===r.sceneGeneration&&st.zone===z){if(st.mesh&&!st.mesh.parent)r.spatialRoot.add(st.mesh);follow(st.mesh,frame);
  if(st.mesh&&sight(st.mesh.material,r)){st.mesh.material.needsUpdate=true;stats.resight++;}  // 지을 때 시야 상태가 아직 없었음 → 붙이고 한 번 다시 컴파일
  if(st.spec&&st.rebuilds<REBUILD_MAX){const t=performance.now();if(t>=st.nextCheck){st.nextCheck=t+CHECK_MS;const rm=typeof room!=='undefined'&&room?.exploration===frame.exploration?room:null;
   const sig=rm?propSig(rm):st.psig;if(sig!==st.psig){drop(r,st);st.psig=sig;st.rebuilds++;stats.rebuilds++;try{st.mesh=build(r,frame,st.spec,st.F);}catch(e){fail(e);}}}}
  return;}
 const rm=typeof room!=='undefined'&&room?.exploration===frame.exploration?room:null;if(!rm)return;
 const spec=specFor(rm);if(!spec){r.__r452={gen:r.sceneGeneration,zone:z,mesh:null,skip:'place'};return;}
 if(artState==='idle')loadArt();if(artState!=='ready'){if(artState==='failed')r.__r452={gen:r.sceneGeneration,zone:z,mesh:null,skip:'art'};return;}
 // R204 둔덕 지역은 그 지형이 다 지어진 뒤(거리장) — 꺼져 있으면 거리장 없이 벽 밑에만
 const R204=window.__STORYWORLD_CAVE_R204__;let F=null;
 if(R204?.zones?.includes?.(z)&&R204?.inspect?.()?.prefs?.on!==false){const s4=r.__r204;if(!s4||s4.zone!==z||s4.gen!==r.sceneGeneration||s4.pending)return;if(!s4.failed)F=s4.F||null;}
 let mesh=null;const psig=propSig(rm);try{mesh=build(r,frame,spec,F);follow(mesh,frame);}catch(e){fail(e);}
 r.__r452={gen:r.sceneGeneration,zone:z,mesh,withField:!!F,spec,F,psig,rebuilds:0,nextCheck:performance.now()+CHECK_MS};}
const wrappedTargets=new WeakSet();
function wrapFn(fn){const w=function(frame){try{if(!disposed&&this?.T&&this.scene&&this.__r452Frame!==frame){this.__r452Frame=frame;update(this,frame);}}catch(e){fail(e);}
  try{return fn.apply(this,arguments);}finally{if(this)this.__r452Frame=undefined;}};w.__r452=true;return w;}
function wrapOnce(t){if(!t||wrappedTargets.has(t)||typeof t.render!=='function')return;wrappedTargets.add(t);t.render=wrapFn(t.render);}
function wrapAll(){if(disposed)return;try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;const proto=r?Object.getPrototypeOf(r):C;wrapOnce(proto);if(r&&Object.prototype.hasOwnProperty.call(r,'render'))wrapOnce(r);}catch(e){fail(e);}}
const timer=typeof setInterval==='function'?setInterval(wrapAll,500):0;wrapAll();

function set(p={}){if(typeof p.on==='boolean')prefs.on=p.on;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}
 try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(r?.__r452?.mesh)r.__r452.mesh.visible=prefs.on;}catch(_){}return{...prefs};}
function dispose(){disposed=true;if(timer)clearInterval(timer);try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(r?.__r452)drop(r,r.__r452);if(r)r.__r452=null;}catch(_){}}
window.__STORYWORLD_GROUND_FRINGE_R452__=Object.freeze({revision:REV,storageKey:KEY,families:FAM,art:ART,plan,part:Object.freeze({BEND,bend,glsl}),specFor,noFringe:[...NO_FRINGE],set,dispose,
 inspect:()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,st=r?.__r452;return{revision:REV,prefs:{...prefs},art:artState,zone:st?.zone||null,skip:st?.skip||null,withField:!!st?.withField,quads:st?.mesh?stats.quads:0,rebuilds:st?.rebuilds||0,sightMasked:!!st?.mesh?.material?.userData?.sight24,stats:{...stats},lastError,collisionChanged:false,gameplayChanged:false,finalArt:false};}});
})();
