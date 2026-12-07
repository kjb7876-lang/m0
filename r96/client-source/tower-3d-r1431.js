// R1431 무한의 탑 — 완전 3D 보스방(사용자 2026-12-07 05:56Z "무한의탑 3d 보스방은 모든게 3d화 해서 완전 3d플레이로", 05:57Z "투사체와 이펙트는 1인칭이나 쿼터뷰등
//  시점따라 화면에 맞게 계산해서 적용", "이펙트가 조금 멀리서 부터 보이면 좀 낫지 않을까", 06:0xZ "응 구현해").
//  설계: dots-requests/SW-TOWER01/tower-3d-room-design.md, 계획 plans/survival-4wing-boss-plan.md 6절.
//
//  · 방: 24×24 m(4 m 격자 6×6), 가운데 지름 12 m 결투단, 기둥 4·층수 비석 1·실 다발 2·북쪽 봉인문(문짝 2장). 영웅 1 : 3D 보스 1 결투장.
//    방 그림: Dots SW-TOWER01 r1 **후보**(assets/r1431, 7분야 심사 전 — 최종 아트 아님) 조립본 glb + layout.json 충돌. 주기마다 아틀라스 A→B→C.
//    자산을 못 읽으면 **임시판**(three.js 상자·원기둥, 단색)으로 떨어진다. 층 구간별 방 R1~R6(10층마다, 60층 뒤 다시)은 ROOMS 표 — R2~R6 은 그림이 없어 R1 모양+색조 임시판.
//    ※ 게임 카메라는 +x+y 대각선(쿼터뷰)에서 본다. 요청서는 '+Z 정면'을 가정해 남쪽만 난간으로 적었지만, 게임에서는 동쪽 벽·남동 기둥도 영웅을 가린다
//      → 임시판은 남·동을 1 m 난간, 남동 기둥을 그루터기로 낮춘다(modules({low:['S']}) 로 요청서 배치도 만들 수 있음). glb 는 동쪽 벽을 난간(W04) 모양으로 바꾸고 남동 기둥을 그루터기로 낮춘다(viewRole).
//  · 같은 three 렌더러·같은 WebGL 문맥에 붙인다(새 문맥·새 렌더러 없음). 탑 메시는 모두 userData.r1055Skip·r451(수묵 R1055·국지광 R451 제외).
//    엔진 2D 바닥·벽은 숨긴다: 지형 메시 layers.mask=0(원래 값 기억, R204 방식), 바닥·출구·표식 그림 명령은 render 감싸기에서 frame.commands 로 뺀다.
//  · 충돌: 엔진과 같은 길(__STORYWORLD_EXPLORATION__.layout → explorationBlocked)로, floorCells·floorRects·walls 를 한곳(buildLayout)에서 같이 만든다.
//    문이 열리면 새 지형 객체로 바꿔 끼운다(엔진 색인이 객체별 캐시). 결투 공간(가운데 16×16 m)에는 충돌 물체가 없다.
//  · 보스: 방에 room.towerR1431=true(무한생존 표시는 붙이지 않음) → R1396 이 지정표의 3D 보스를 설정과 상관없이 3D 로 그린다.
//    GPU 문맥을 잃었거나 저사양 단계(R1023 낮음·보통)면 room.tower2dR1431=true 로 2D 로 바꾸고 화면에 알린다. 한 층에 보스 1명, 층을 넘기면 이전 보스 GLB 의 GPU 자원을 푼다.
//    층 f 보스 = 명단[(f−1) mod N], 주기 k=⌊(f−1)/N⌋, 체력 ×1.35^k(k≥20 부터 ×1.15)·피해 ×1.18^k. 명단 = 이야기 지역 보스·중간보스 중 R1396 표가 3D 인 것(서사 순서).
//  · 이펙트·투사체를 시점에 맞는 3D 판으로(그림 시트는 엔진 것을 그대로):
//      공중 이펙트(주인 effect·hazard 의 그림) → 카메라를 향하는 빌보드 판   바닥 이펙트(groundAligned 그림) → 바닥에 눕힌 판
//      투사체(주인 projectile 의 그림) → 실제 3D 자리, 카메라를 향하되 그 카메라에 비친 진행 방향으로 돌림 + 지나온 자리 3칸 꼬리(같은 그림, 옅게)
//    크기는 미터(화면 픽셀 ÷ pixelsPerUnit)라 쿼터뷰에서는 지금 2D 와 같은 크기·자리. 가까운 거리 흐리기: 카메라에서 near(1.5 m) 안은 안 보이고 다음 2 m 에서 서서히.
//    영웅 자신의 이펙트는 카메라가 가까울 때 몸 앞 1 m 로 민다(쿼터뷰는 카메라가 멀어 0). 알파는 R1369 가 정한 값을 그대로 받는다(CommandScene 맨 안쪽에서 가로챔).
//    3D 판으로 바꾸지 않는 것(엔진 2D 겹그림 그대로): 선·면으로 그린 것(보스 예고·범위·궤적 fill/stroke), 자르기(clip)가 있는 그림(R1369 위험 범위 안쪽),
//      영웅·몹 몫으로 그린 이펙트(오라·보호막 등 owner 가 hero·enemy), 소품·접촉 그림자, 글자(피해 숫자).
//  · 시점: 지금은 엔진 쿼터뷰 고정(카메라를 기울이거나 돌리지 않음). 1인칭·가까운 3인칭은 사용자 결정 대기 — 카메라 거리는 CAM.distance 매개변수로만 열어 둔다.
//  · 입구: window.__STORYWORLD_TOWER_R1431__ enter({floor})·advance()·exit()·state(). 주소 ?tower=N(게임이 시작되면 N층으로). 무한생존 허브(R1430)가 이 API 를 부른다.
//    탑 안에서는 저장·처치 보상(경험치·포인트 떨굼)·지역 완료 처리를 하지 않는다(보상은 R1430 설계). 영웅이 쓰러지면 들어오기 전 자리로 돌아간다.
//  · 정식 입구: 무한생존 허브 북쪽 포탈(R1430 registerWing('N') — 있으면 등록, 없으면 기다림). 해금 = 결말 기록(R950) 또는 시험용 표시.
//  · 미검증: 실제 GPU·실기기 모바일·자연 플레이, R1430 포탈과의 실제 왕복(그 오버레이가 아직 없음), 1인칭(미구현). 헤드리스 소프트웨어 렌더 검사만(r96/qa/r1431).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_R1431__)return;
const REV='R1431-tower-3d-2';
const SPEC=Object.freeze({size:24,grid:4,wallT:.4,wallH:6,railH:1,daisR:6,daisH:.15,duel:16,pillarH:6,pillarR:.6,steleH:1.6,doorW:2,doorH:2.35});
const NEAR=1.5,FADE_SPAN=2,HERO_FX_PUSH=1,TRAIL_N=3,TRAIL_ALPHA=Object.freeze([.28,.18,.09]),AIR_BIAS=.75,GROUND_Y=.055,HOST_LAYER=2,FLOOR_LAYER=1,FLOOR_ORDER=.5;
const GLB_URL='assets/r1431/SW-TOWER01_room_assembled.glb',LAYOUT_URL='assets/r1431/SW-TOWER01_layout.json',ATLAS_URL=v=>'assets/r1431/SW-TOWER01_atlas_'+v+'.png';
// 층 구간별 방(10층마다 바뀌고 60층 뒤 R1 부터 다시). 자료 표 — 방 그림이 오면 glb·layout·atlas 경로만 넣는다.
//  R1 = Dots SW-TOWER01 r1(후보, 7분야 심사 전). R2~R6 은 그림이 아직 없어 R1 모양을 빌려 색조(tint)만 바꾼 임시판(temp).
//  이름은 스토리 모드의 그 장 보스방(요청서 SW-TOWER-GPT 2부) — 새 지역·설정을 지어내지 않는다.
const ROOMS=Object.freeze([
 {id:'R1',floors:[1,10],name:'1부 · 악마화 나무의 정원·소환진·지옥문',glb:GLB_URL,layout:LAYOUT_URL,atlas:ATLAS_URL,tint:[1,1,1],temp:false},
 {id:'R2',floors:[11,20],name:'1부 병원 · 격리병동·주사실',glb:null,layout:null,atlas:null,tint:[.8,1.06,1.04],temp:true},
 {id:'R3',floors:[21,30],name:'2부 7대죄 호텔 · 탐식 주방·색욕 바·불타는 식당',glb:null,layout:null,atlas:null,tint:[1.16,.96,.72],temp:true},
 {id:'R4',floors:[31,40],name:'기계 회랑 · 카이로스 기계 회랑·중앙 제어',glb:null,layout:null,atlas:null,tint:[1.12,.82,.78],temp:true},
 {id:'R5',floors:[41,50],name:'사몽 · 서막 원형 광장·꿈 유리',glb:null,layout:null,atlas:null,tint:[.94,.82,1.2],temp:true},
 {id:'R6',floors:[51,60],name:'교단 · 교단 지역·마지막 결전',glb:null,layout:null,atlas:null,tint:[1.22,1.22,1.16],temp:true}
].map(r=>Object.freeze({...r,floors:Object.freeze(r.floors),tint:Object.freeze(r.tint)})));
const roomOf=f=>{const n=Math.floor(+f);return ROOMS[Math.floor(((fin(n)&&n>=1?n:1)-1)/10)%ROOMS.length];};
const assetsOf=room=>{const own=!!(room&&room.glb&&room.layout),src=own?room:ROOMS[0];return {glb:src.glb,layout:src.layout,atlas:src.atlas,borrowed:!own};};
// glb 조각의 게임 속 역할: 게임 카메라는 남동(+x+z)에서 본다 → 동쪽 6 m 벽은 남쪽 난간(W04) 모양으로 바꾸고 남동 기둥은 그루터기로 낮춘다(안 그러면 영웅을 가린다).
function viewRole(name){const n=String(name||'');if(/^D02_leaf_[LR]$/.test(n))return 'leaf';if(/^P02$/.test(n))return 'stele';if(/^E_-?\d+$/.test(n))return 'rail';if(/^P01_9_8$/.test(n))return 'stump';return 'keep';}
const GLB_GAIN=Object.freeze({A:2.3,B:2.3,C:1.05}),STUMP=.2,WING_KEY='storyworld.r1431.tower.unlock',FINALE_REC='storyworld.r950.finale.rec';
// 임시판 색(아틀라스 A·B·C 자리): A 흑요+은, B 실금이 먹붉은 색, C 잿빛 흰 돌+먹색 실금
// 임시판 색조: 장면에 조명이 없어도 읽히도록 밝기를 올린 값(최종 색은 Dots 아틀라스)
const ATLAS_TINT=Object.freeze({A:0x3a3b46,B:0x46303a,C:0x77746b});
const ATLAS_TRIM=Object.freeze({A:0x8a90a0,B:0x8e3a40,C:0x2a2a30});
const LOCK2D=new Set(['u204','u205','last302','last303']);
const CAM={distance:null,near:NEAR,span:FADE_SPAN};// distance=null → 엔진 카메라 그대로(쿼터뷰). 숫자를 넣으면 그 거리의 카메라로 흐리기·밀기만 계산(시점 자체는 사용자 결정 뒤).
const stats={enters:0,floors:0,clears:0,exits:0,hidden:0,dropped:0,saveBlocked:0,fallbacks:0,errors:0,frames:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const fin=Number.isFinite;

// ───────── 순수 계산(r96/qa/r1431 CPU 검사가 직접 부른다) ─────────
// 방 모듈(방 한가운데 바닥이 원점, x=동, z=남, 미터). 임시판: 모양·치수만 요청서를 따르고 그림은 없다.
function modules(opt){const low=new Set((opt&&opt.low)||['S','E']),S=SPEC,H=S.size/2,T=S.wallT,out=[];
 const add=m=>{out.push(Object.assign({tempR1431:true,collide:false,shape:'box',y:0,rotY:0},m));};
 let n=0;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const edge=i===0||j===0||i===5||j===5;add({name:(edge?'F03':'F01'+'abc'[(i+2*j)%3])+'_'+(n++),type:'floor',variant:edge?'edge':'abc'[(i+2*j)%3],x:-H+2+4*i,z:-H+2+4*j,w:4,d:4,h:.1,y:-.1});}
 add({name:'F02',type:'dais',shape:'cyl',x:0,z:0,r:S.daisR,w:S.daisR*2,d:S.daisR*2,h:S.daisH,drawH:.04});
 const sideH=s=>low.has(s)?S.railH:S.wallH,sideT=s=>low.has(s)?'rail':'wall',c=H-T/2;
 // 벽: 4 m 조각 6개씩. 북쪽 가운데에는 봉인문(D02), 남쪽 가운데에는 입구 문틀(D01)이 끼어 가운데 두 조각이 3 m 로 줄어든다.
 for(const s of ['N','S','E','W']){const horiz=s==='N'||s==='S',sg=s==='N'||s==='W'?-1:1,gate=s==='N'||s==='S';
  const spans=gate?[[-12,-8],[-8,-4],[-4,-1],[1,4],[4,8],[8,12]]:[[-12,-8],[-8,-4],[-4,0],[0,4],[4,8],[8,12]];
  spans.forEach(([a,b],i)=>{const mid=(a+b)/2,len=b-a;add({name:(low.has(s)?'W04':i%2?'W02':'W01')+'_'+s+i,type:sideT(s),side:s,x:horiz?mid:sg*c,z:horiz?sg*c:mid,w:horiz?len:T,d:horiz?T:len,h:sideH(s),collide:true});});}
 for(const [sx,sz,a,b] of [[-1,-1,'N','W'],[1,-1,'N','E'],[-1,1,'S','W'],[1,1,'S','E']])add({name:'W03_'+a+b,type:'corner',x:sx*(H-.3),z:sz*(H-.3),w:.6,d:.6,h:low.has(a)&&low.has(b)?S.railH+.2:S.wallH+.2,collide:true});
 // 문: D01 남쪽 입구(늘 닫힘 — 포탈로 들어온 자리), D02 북쪽 봉인문(층을 깨면 열림)
 add({name:'D01_frame',type:'frame',side:'S',x:0,z:c,w:S.doorW,d:T,h:S.doorH});add({name:'D01_block',type:'door',side:'S',x:0,z:c,w:S.doorW,d:T,h:S.railH,collide:true});
 add({name:'D02_frame',type:'frame',side:'N',x:0,z:-c,w:S.doorW,d:T,h:S.doorH});add({name:'D02_lintel',type:'lintel',side:'N',x:0,z:-c,w:S.doorW,d:T,h:sideH('N')-S.doorH,y:S.doorH});
 add({name:'D02_block',type:'door',side:'N',x:0,z:-c,w:S.doorW,d:T,h:S.doorH,collide:true,seal:true});
 add({name:'D02_leaf_L',type:'leaf',x:-S.doorW/2,z:-c+.08,w:S.doorW/2,d:.12,h:S.doorH,hinge:-1});add({name:'D02_leaf_R',type:'leaf',x:S.doorW/2,z:-c+.08,w:S.doorW/2,d:.12,h:S.doorH,hinge:1});
 for(let k=0;k<3;k++)add({name:'D02_stair_'+k,type:'stair',x:0,z:-H-.5-k*.6,w:S.doorW,d:.6,h:.2*(k+1)});
 // 기둥 4개(결투 공간 밖 모서리). 카메라 쪽(남동) 기둥은 영웅을 가리지 않게 그루터기로 그린다(규격 높이 h 는 6 m 그대로, drawH 만 낮춤).
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const near=low.has('S')&&low.has('E')&&sx>0&&sz>0;add({name:'P01_'+(sz<0?'N':'S')+(sx<0?'W':'E'),type:'pillar',shape:'cyl',x:sx*10,z:sz*10,r:S.pillarR,w:S.pillarR*2,d:S.pillarR*2,h:S.pillarH,drawH:near?1.2:S.pillarH,collide:true});}
 add({name:'P02',type:'stele',x:3.2,z:-10.4,w:.9,d:.36,h:S.steleH,collide:true});
 add({name:'P03_a',type:'chain',x:-7,z:-10.9,w:.5,d:.3,h:5,y:1});add({name:'P03_b',type:'chain',x:-10.9,z:5,w:.3,d:.5,h:5,y:1});
 return out;}
const box2=m=>({name:m.name,min:[m.x-m.w/2,m.z-m.d/2],max:[m.x+m.w/2,m.z+m.d/2],h:m.h,seal:!!m.seal});
function collisionOf(list){return (list||[]).filter(m=>m&&m.collide).map(box2);}
// Dots layout.json(SW-TOWER01-layout-v1): assembled.colliders [{id,min:[x,y,z],max:[x,y,z]}] + assembled.portals(D01 남쪽 입구·D02 북쪽 봉인문).
//  머리 위 상자(상인방 등 바닥에서 1.9 m 넘게 뜬 것)는 걷는 데 걸리지 않아 뺀다. 문짝 충돌은 납품본에 없다('게임이 관리') → 문 자리마다 막이를 넣는다(D02 는 봉인 = 층을 깨면 빠짐).
//  옛 가정 형식(modules[].collision)도 읽는다.
function collisionFromLayout(json){const out=[];if(!json||typeof json!=='object')return out;
 const push=(name,min,max,seal)=>{if(!Array.isArray(min)||!Array.isArray(max))return;const three=min.length>=3&&max.length>=3;const x0=+min[0],z0=+min[three?2:1],x1=+max[0],z1=+max[three?2:1];if(![x0,z0,x1,z1].every(fin)||!(x1>x0)||!(z1>z0))return;
  if(three&&fin(+min[1])&&+min[1]>=1.9)return;out.push({name:String(name||''),min:[x0,z0],max:[x1,z1],h:three&&fin(+max[1])?+max[1]:SPEC.wallH,seal:!!seal});};
 const A=json.assembled;
 if(A&&Array.isArray(A.colliders)){for(const c of A.colliders)if(c)push(c.id,c.min,c.max,false);
  for(const p of Array.isArray(A.portals)?A.portals:[]){const t=p&&p.translation;if(!Array.isArray(t))continue;const x=+t[0],z=+t[2],w=(+p.clearWidthM>0?+p.clearWidthM:SPEC.doorW)/2;if(!fin(x)||!fin(z))continue;
   if(/D02/.test(String(p.id)))push('D02_block',[x-w,0,z-1.19],[x+w,SPEC.doorH,z+.2],true);else push(String(p.id||'door')+'_block',[x-w,0,z-.2],[x+w,SPEC.railH,z+.24],false);}
  return out;}
 for(const m of Array.isArray(json.modules)?json.modules:[]){const c=m&&m.collision;if(!c)continue;const k=out.length;push(m.name,c.min,c.max,/D02_block/.test(String(m.name||'')));if(out.length>k&&!(c.min.length>=3&&c.max.length>=3))out[k].h=SPEC.wallH;}
 return out;}
// 지형: 바닥 칸·바닥 사각형·벽을 여기 한곳에서 같이 만든다(판정과 그림이 어긋나지 않게). 문이 열리면 봉인문 막이만 뺀 새 객체.
function buildLayout(id,host,boxes,opt){const S=SPEC,H=S.size/2,b=host&&Array.isArray(host.bounds)&&host.bounds.length===4&&host.bounds.every(fin)?host.bounds:[0,0,100,104];
 const [bx0,by0,bx1,by1]=b,clampC=(lo,hi)=>Math.max(Math.ceil(lo)+H,Math.min(Math.floor(hi)-H,Math.round((lo+hi)/2)));
 const cx=clampC(bx0,bx1),cy=clampC(by0,by1),A={x0:cx-H,y0:cy-H,x1:cx+H,y1:cy+H,w:S.size,h:S.size,cx,cy},doorOpen=!!(opt&&opt.doorOpen),cells=[];
 for(let y=A.y0;y<A.y1;y++)for(let x=A.x0;x<A.x1;x++)cells.push([x,y]);
 const walls=[];let n=0;for(const q of boxes||[]){if(doorOpen&&q.seal)continue;const w=q.max[0]-q.min[0],d=q.max[1]-q.min[1];if(!(w>0&&d>0))continue;
  walls.push({id:'r1431-wall:'+id+':'+(n++),name:q.name,x:cx+(q.min[0]+q.max[0])/2,y:cy+(q.min[1]+q.max[1])/2,width:w,depth:d,height:fin(q.h)?q.h:S.wallH,annex:true,towerR1431:true});}
 const entry={x:cx,y:cy+7};
 return {version:(host&&host.version)||'storyworld-exploration-r1431',id,type:'r1431-tower',rotation:0,mirrored:false,bounds:[bx0,by0,bx1,by1],chunkSize:10,chunkColumns:Math.ceil((bx1-bx0)/10),chunkRows:Math.ceil((by1-by0)/10),walls,centralArena:null,branches:[],
  surface:host&&host.surface?{...host.surface}:undefined,expanded:true,floorCells:cells,floorRects:[{x:A.x0,y:A.y0,width:A.w,depth:A.h}],nodes:[{id:0,x:cx,y:cy,radius:H,shape:'square',width:A.w,depth:A.h}],edges:[],
  coreFloorRects:[],coreReshaped:true,connectorFloorRects:[],backdropRects:[],fogRects:[],chunkMinX:bx0,chunkMinY:by0,entry,entrance:{...entry},
  renderEnvelope:{u0:bx0-by1-4,u1:bx1-by0+4,v0:bx0+by0-4,v1:bx1+by1+4},regional55:null,regional59:null,scenery59:null,mazeR73:null,voidCover:{tint:'#050507',opacity:1},
  worldR74:{...((host&&host.worldR74)||{mode:'outdoor',style:'stone-garden'}),rooms:[],doors:[],nativeCorePreserved:true,wallCount:walls.length,floorCount:cells.length,towerR1431:true},
  worldR75:null,worldR78:null,worldWardR81:null,refugeR82:null,towerR1431:{centre:{x:cx,y:cy},arena:A,doorOpen,boss:{x:cx,y:cy-3},door:{x:cx,y:A.y0}}};}
function doorTrigger(L,x,y){const t=L&&L.towerR1431;return !!(t&&t.doorOpen&&Math.abs(x-t.door.x)<SPEC.doorW/2&&y<=t.door.y+1);}
// 가까운 거리 흐리기: near 안은 0, near+span 부터 1, 사이는 부드럽게(smoothstep)
function nearFade(d,near,span){const n=fin(near)?near:NEAR,s=fin(span)&&span>0?span:FADE_SPAN;if(!fin(d))return 1;if(d<=n)return 0;if(d>=n+s)return 1;const t=(d-n)/s;return t*t*(3-2*t);}
function camDistance(a,b){return Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));}
// 영웅 자신의 이펙트: 카메라가 가까울수록 바라보는 쪽으로 최대 1 m(쿼터뷰처럼 멀면 0)
function heroFxOffset(facing,camDist,near,span){const k=HERO_FX_PUSH*(1-nearFade(camDist,fin(near)?near:NEAR,fin(span)?span:FADE_SPAN));if(!(k>0)||!fin(facing))return {dx:0,dy:0};return {dx:Math.cos(facing)*k,dy:Math.sin(facing)*k};}
// 이펙트 3분류. 그림 명령만(선·면·글자, 자르기가 있는 그림은 2D 그대로).
function classify(c){if(!c||c.kind!=='image'||!c.owner||!Array.isArray(c.points)||c.points.length!==4)return null;if(Array.isArray(c.clips)&&c.clips.length)return null;
 const k=c.owner.kind;if(k==='projectile')return 'projectile';if(k==='effect'||k==='hazard')return c.owner.groundAligned===true?'ground':'air';return null;}
function uvOf(c){const r=Array.isArray(c.sourceRect)&&c.sourceRect.length===4?c.sourceRect:[0,0,1,1],s=Array.isArray(c.imageSize)&&c.imageSize.length===2?c.imageSize:[r[2]||1,r[3]||1];
 const u0=r[0]/s[0],u1=(r[0]+r[2])/s[0],v0=1-r[1]/s[1],v1=1-(r[1]+r[3])/s[1];return [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];}
// 공중·투사체 판: 주인 바닥 자리(없으면 화면 가운데)를 기준으로, 화면에서 본 중심을 세계 자리(가로=화면 오른쪽 축, 세로=높이)로 옮기고 꼭짓점은 중심 기준 미터로.
function planeOf(c,P){const ppu=P.pixelsPerUnit,o=c.owner||{};const anchor=fin(o.x)&&fin(o.y)?{x:o.x,y:o.y}:P.screenToWorld(P.width/2,P.height*.52);
 const s=P.worldToScreen(anchor.x,anchor.y,0),p=c.points;let mx=0,my=0;for(const q of p){mx+=q[0];my+=q[1];}mx/=4;my/=4;
 const right=(mx-s.x)/ppu,up=(s.y-my)/ppu,k=Math.SQRT1_2;
 const verts=p.map(q=>[(q[0]-mx)/ppu,(my-q[1])/ppu]);
 return {x:anchor.x+right*k,y:anchor.y-right*k,height:up/(Math.sqrt(3)/2)+(fin(o.renderHeight)?o.renderHeight:0),w:Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])/ppu,h:Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])/ppu,verts,uv:uvOf(c),anchor};}
function groundQuad(c,P){return c.points.map(q=>{const w=P.screenToWorld(q[0],q[1]);return [w.x,w.y];});}
// 속도를 그 카메라 화면에 비춘 방향(라디안, 화면 y 는 아래로)
function velAngle(vx,vy,project,x,y){const n=Math.hypot(vx,vy);if(!(n>1e-9))return null;const a=project(x,y),b=project(x+vx/n*.5,y+vy/n*.5);const dx=b.x-a.x,dy=b.y-a.y;if(!(Math.hypot(dx,dy)>1e-9))return null;return Math.atan2(dy,dx);}
// 2D 그림은 엔진 투영(proj2d)의 진행 방향으로 이미 돌아가 있다 → 지금 카메라(projCam)에서의 방향과의 차이만큼만 더 돌린다(쿼터뷰는 0).
function projectileRoll(vx,vy,proj2d,projCam,x,y){const a=velAngle(vx,vy,proj2d,x,y),b=velAngle(vx,vy,projCam,x,y);if(a===null||b===null)return 0;let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;return d;}
const cycleOf=(f,N)=>{const n=Math.floor(+N)||0;if(n<=0)return 0;return Math.floor((Math.max(1,Math.floor(+f)||1)-1)/n);};
const bossIndexOf=(f,N)=>{const n=Math.floor(+N)||0;if(n<=0)return 0;return (Math.max(1,Math.floor(+f)||1)-1)%n;};
// 주기 k: 체력 ×1.35^k(주기 20 부터는 ×1.15 씩), 피해 ×1.18^k
function scaleOf(k){k=Math.max(0,Math.floor(+k)||0);return {hp:Math.pow(1.35,Math.min(k,20))*Math.pow(1.15,Math.max(0,k-20)),dmg:Math.pow(1.18,k)};}
const atlasOf=k=>'ABC'[(Math.max(0,Math.floor(+k)||0))%3];
const exactName=n=>String(n||'').replace(/^중간보스\s*·\s*/,'').replace(/\s+(후속 증원|증원|추격대)$/,'').trim();
const baseName=n=>exactName(n).replace(/\s+\d+$/,'').trim();
// 탑 명단: 지역(서사 순서)마다 보스·중간보스 중 3D 표가 '3d' 인 것. names: 'tag:kid' → 게임 이름, table: 'tag:kid' → '3d'|'2d'
function rosterOf(rows,names,table,opt){const hold=new Set((opt&&opt.hold)||[]),byName=new Map();for(const key of Object.keys(names||{})){if((table||{})[key]!=='3d'||hold.has(key))continue;const nm=String(names[key]);if(!byName.has(nm))byName.set(nm,key);}
 const out=[];for(const r of rows||[]){if(!r||LOCK2D.has(String(r.id)))continue;for(const b of r.bosses||[]){if(!b||!(b.boss||b.mid))continue;const ex=exactName(b.name),key=byName.get(ex)||byName.get(baseName(b.name));if(!key)continue;
   out.push({zone:String(r.id),name:ex,key,mid:!b.boss,nativeId:b.nativeId||''});}}
 return out;}
// 3D 모델 한 그루의 GPU 자원을 한 번씩 푼다(지오메트리·재질·텍스처·뼈 텍스처). JS 쪽 데이터는 남아 다시 쓰면 three 가 다시 올린다.
const TEX_KEYS=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','aoMap','alphaMap','bumpMap','specularMap','lightMap'];
function releaseTree(root){const st={geometries:0,materials:0,textures:0,skeletons:0};if(!root||typeof root.traverse!=='function')return st;const gs=new Set(),ms=new Set(),ts=new Set(),ss=new Set();
 root.traverse(o=>{if(!o)return;if(o.geometry&&typeof o.geometry.dispose==='function')gs.add(o.geometry);const m=o.material;for(const one of Array.isArray(m)?m:m?[m]:[]){if(typeof one.dispose==='function')ms.add(one);for(const k of TEX_KEYS){const t=one[k];if(t&&typeof t.dispose==='function')ts.add(t);}}
  if(o.skeleton&&typeof o.skeleton.dispose==='function')ss.add(o.skeleton);});
 for(const x of gs){try{x.dispose();st.geometries++;}catch(_){}}for(const x of ms){try{x.dispose();st.materials++;}catch(_){}}for(const x of ts){try{x.dispose();st.textures++;}catch(_){}}for(const x of ss){try{x.dispose();st.skeletons++;}catch(_){}}
 return st;}
// 탑 방에서 빼는 엔진 2D 그림: 바닥·출구·표식, 엔진 벽 그림, 주인 지역 소품(room.props 밖에서 그리는 지역 잔해·R92 등불 포함). 배우·이펙트·글자는 남긴다.
function dropCommand(c){const o=c&&c.owner;if(!o||c.kind==='text')return false;return o.kind==='ground'||o.kind==='exits'||o.kind==='objective'||o.kind==='prop'||o.terrainWall===true;}

// ───────── 상태 ─────────
let S=null,stage=null,entering=0,busy=false,serial=0,makeNative=null,installed=false,inHit=0,inKill=false,rosterCache=null,assetState=null;
const here=()=>!!(S&&S.active&&stage&&G(()=>room,null)===stage&&stage.towerR1431===true);
const now=()=>G(()=>time,0);
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T&&r.projection&&r.commands?r:null;};
// 명단에서 빼 두는 것: 표는 3d 지만 지금 게임 그림이 3D 모델과 다른 모습이라 3D 로 나오지 않는 보스(헤드리스 전수 확인 r96/qa/r1431/census.txt). 2D 로 나오면 '모든 보스 3D' 와 어긋난다.
// 표에는 3D 지만 지금 그림 길로는 3D 모델이 붙지 않는 보스(2026-12-07 헤드리스 전수 qa/r1431/census.txt): R1395 가 2D 그림을 바꾼 뒤 R1382 의 형태 확인(FORM)이 맞지 않아 원래 지역에서도 2D 로 나온다 → 탑 명단에서 뺀다(고쳐지면 여기서 지운다)
const HOLD=Object.freeze(['r1382:slothMan','r1382:wrathEar']);
const APIS={r1312:'__STORYWORLD_MOB3D_R1312__',r1315:'__STORYWORLD_MOB3D_R1315__',r1316:'__STORYWORLD_MOB3D_R1316__',r1317:'__STORYWORLD_MOB3D_R1317__',r1322:'__STORYWORLD_MOB3D_R1322__',r1322c:'__STORYWORLD_BOSS3D_R1322C__',r1329:'__STORYWORLD_MOB3D_R1329__',r1330:'__STORYWORLD_MOB3D_R1330__',r1338:'__STORYWORLD_BALROG3D_R1338__',r1343:'__STORYWORLD_MOB3D_R1343__',r1382:'__STORYWORLD_MOB3D_R1382__',r1410:'__STORYWORLD_MOB3D_R1410__'};
// 이름표가 없는 오버레이(R1315)의 보스: 지역 명부 이름 그대로(탐식의 주방 ep1b04 보스).
const NAME_EXTRA=Object.freeze({'r1315:glutton':'최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'});
function names3d(){const out=Object.assign({},NAME_EXTRA);for(const tag of Object.keys(APIS)){const nm=G(()=>window[APIS[tag]].names,null);if(nm)for(const kid of Object.keys(nm))out[tag+':'+kid]=String(nm[kid]);}return out;}
function regionRows(){const list=G(()=>regions,[])||[];const ids=list.filter(r=>r&&r.id&&!r.safe&&r.layer!=='DREAM').slice().sort((a,b)=>(+a.index||0)-(+b.index||0)).map(r=>r.id);const mk=makeNative||G(()=>makeRoom,null);
 return ids.map(id=>{const t=G(()=>mk(id,'STORY'),null);return {id,bosses:((t&&t.enemies)||[]).filter(e=>e&&e.profile&&(e.boss||e.midboss)).map(e=>({name:e.name,boss:!!e.boss,mid:!e.boss&&!!e.midboss,nativeId:e.nativeId||''}))};});}
function roster(){if(rosterCache&&rosterCache.length)return rosterCache;try{const table=G(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__.table(),null);if(!table)return [];rosterCache=rosterOf(regionRows(),names3d(),table,{hold:HOLD});}catch(e){fail(e);rosterCache=[];}return rosterCache;}

// ───────── 방 그리기(같은 장면·같은 문맥) ─────────
const R={r:null,group:null,source:'none',mats:null,leaves:[],stele:null,steleTex:null,steleCanvas:null,steleText:'',doorAngle:0,doorTarget:0,atlas:'A',theme:'R1',meshes:0,viewHidden:0,glbTried:false,glbBase:null,glbAtlas:null,glbRoot:null,swapped:0};
function mark(o,role){o.userData.r1431=role;o.userData.r1055Skip=true;o.userData.r451=true;o.userData.presentationOnly=true;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;}
function materialsFor(T,atlas){const base=ATLAS_TINT[atlas]||ATLAS_TINT.A,trim=ATLAS_TRIM[atlas]||ATLAS_TRIM.A,C=h=>new T.Color(h);
 const mk=(hex,mul,floor)=>{const m=new T.MeshBasicMaterial({color:C(hex).multiplyScalar(mul),vertexColors:true});if(floor){m.transparent=true;m.opacity=1;m.depthWrite=true;}m.userData.r1431=true;return m;};
 return {floorA:mk(base,1,1),floorB:mk(base,.9,1),floorC:mk(base,1.1,1),edge:mk(base,.62,1),dais:mk(base,1.34,1),groove:mk(trim,1,1),wall:mk(base,1.18),wall2:mk(base,1.02),rail:mk(base,1.12),pillar:mk(base,1.26),trim:mk(trim,1),dark:mk(base,.5),door:mk(trim,.55)};}
function retint(atlas){if(!R.mats||!R.r)return;const T=R.r.T,next=materialsFor(T,atlas),t=roomOf(S?S.floor:1).tint;for(const k of Object.keys(next)){if(R.mats[k]){R.mats[k].color.copy(next[k].color);R.mats[k].color.r*=t[0];R.mats[k].color.g*=t[1];R.mats[k].color.b*=t[2];}next[k].dispose();}R.atlas=atlas;}
// Dots glb 재질 색: 조명 없는 단색 재질이라 아틀라스별 밝기 배율(GLB_GAIN) × 방 색조
function tintGlb(){if(R.source!=='glb'||!R.mats)return;const g=GLB_GAIN[R.atlas]||1,t=roomOf(S?S.floor:1).tint;for(const k of ['wall','floor'])if(R.mats[k])R.mats[k].color.setRGB(g*t[0],g*t[1],g*t[2]);}
function setGlbMap(tex){if(!R.mats)return;for(const k of ['wall','floor'])if(R.mats[k]&&R.mats[k].map!==tex){R.mats[k].map=tex;R.mats[k].needsUpdate=true;}}
// 면 방향별 밝기를 세계 좌표 법선으로 굽는다(조각마다 돌려 놓은 각이 달라 지오메트리를 조각별로 복제)
function bakeShade(T,geo,nm,v){const n=geo.attributes.normal;if(!n)return;const c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();const k=Math.max(.45,Math.min(1,.45+.55*Math.max(0,v.y)+.33*Math.max(0,v.z)+.17*Math.max(0,v.x)));c[i*3]=c[i*3+1]=c[i*3+2]=k;}geo.setAttribute('color',new T.BufferAttribute(c,3));}
function steleDraw(text){try{if(!R.steleCanvas){R.steleCanvas=document.createElement('canvas');R.steleCanvas.width=128;R.steleCanvas.height=256;}const g=R.steleCanvas.getContext('2d');if(!g)return;
  g.fillStyle='#0d0d11';g.fillRect(0,0,128,256);g.strokeStyle='rgba(150,156,170,.55)';g.lineWidth=3;g.strokeRect(8,8,112,240);g.fillStyle='#c9ccd4';g.textAlign='center';g.textBaseline='middle';
  const s=String(text);g.font='bold '+(s.length>3?44:s.length>2?58:78)+'px serif';g.fillText(s,64,118);g.font='22px serif';g.fillStyle='rgba(180,184,196,.8)';g.fillText('層',64,206);
  R.steleText=s;if(R.steleTex)R.steleTex.needsUpdate=true;}catch(e){fail(e);}}
// 장면 조명을 건드리지 않으려고(3D 보스 조명에 섞임) 면 방향별 밝기를 꼭짓점 색으로 굽는다: 윗면 1·카메라 쪽 옆면 .78/.62·뒷면 .45
function shadeGeo(T,geo){try{const n=geo.attributes.normal;if(!n||geo.attributes.color)return;const c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i);const v=Math.max(.45,Math.min(1,.45+.55*Math.max(0,y)+.33*Math.max(0,z)+.17*Math.max(0,x)));c[i*3]=c[i*3+1]=c[i*3+2]=v;}geo.setAttribute('color',new T.BufferAttribute(c,3));}catch(_){}}
// 임시판(최종 아트 아님): 단색 상자·원기둥. Dots SW-TOWER01 이 오면 glb 로 바뀐다.
function buildPlaceholder(r){const T=r.T,g=new T.Group();g.name='r1431-tower-room';g.userData.r1431='room-root';g.userData.r1055Skip=true;g.userData.tempR1431=true;
 const M=R.mats=materialsFor(T,R.atlas);R.leaves=[];R.stele=null;let n=0;
 // 바닥·결투단은 배경 패스(층 1)에 둔다: 엔진의 배경 칠(순서 0, 투명 목록) 뒤·발 접촉 그림자(순서 1 이상) 앞 → 재질을 투명 목록에 넣고 순서 .5
 const put=(geo,mat,x,y,z,name,layer)=>{shadeGeo(T,geo);const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.name='r1431:'+name;mark(m,'room');m.layers.set(layer);m.renderOrder=layer===FLOOR_LAYER?FLOOR_ORDER:-10;g.add(m);n++;return m;};
 for(const m of modules()){const h=fin(m.drawH)?m.drawH:m.h;
  if(m.type==='floor')put(new T.BoxGeometry(m.w-.04,m.h,m.d-.04),m.variant==='edge'?M.edge:m.variant==='a'?M.floorA:m.variant==='b'?M.floorB:M.floorC,m.x,m.y+m.h/2,m.z,m.name,FLOOR_LAYER);
  else if(m.type==='dais'){put(new T.CylinderGeometry(m.r,m.r,h,48),M.dais,m.x,h/2,m.z,m.name,FLOOR_LAYER).renderOrder=FLOOR_ORDER+.1;
   for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.3;const q=put(new T.BoxGeometry(.5,.012,.14),M.groove,m.x+Math.cos(a)*(m.r-.45),h+.006,m.z+Math.sin(a)*(m.r-.45),'F02_groove_'+k,FLOOR_LAYER);q.rotation.y=-a;q.renderOrder=FLOOR_ORDER+.2;}}
  else if(m.type==='pillar'){put(new T.CylinderGeometry(m.r*.82,m.r,h,10),M.pillar,m.x,h/2,m.z,m.name,HOST_LAYER);put(new T.CylinderGeometry(m.r*1.15,m.r*1.15,.25,10),M.trim,m.x,.125,m.z,m.name+'_base',HOST_LAYER);}
  else if(m.type==='leaf'){const geo=new T.BoxGeometry(m.w,m.h,m.d);geo.translate(-m.hinge*m.w/2,m.h/2,0);const q=put(geo,M.door,m.x,0,m.z,m.name,HOST_LAYER);q.userData.hinge=m.hinge;R.leaves.push(q);}
  else if(m.type==='frame'){for(const sx of [-1,1])put(new T.BoxGeometry(.16,m.h,m.d+.1),M.trim,m.x+sx*(m.w/2+.08),m.h/2,m.z,m.name+(sx<0?'_L':'_R'),HOST_LAYER);put(new T.BoxGeometry(m.w+.32,.16,m.d+.1),M.trim,m.x,m.h+.08,m.z,m.name+'_top',HOST_LAYER);}
  else if(m.type==='door')continue;// 충돌만(그림은 문짝·난간)
  else if(m.type==='stele'){R.stele=put(new T.BoxGeometry(m.w,m.h,m.d),M.pillar,m.x,m.h/2,m.z,m.name,HOST_LAYER);
   if(!R.steleTex){steleDraw(R.steleText||'1');R.steleTex=new T.CanvasTexture(R.steleCanvas);R.steleTex.colorSpace=T.SRGBColorSpace;}
   const face=new T.MeshBasicMaterial({map:R.steleTex,toneMapped:false});face.userData.r1431=true;R.mats.steleFace=face;
   const f1=put(new T.PlaneGeometry(m.w*.8,m.h*.8),face,m.x,m.h*.52,m.z+m.d/2+.012,m.name+'_face',HOST_LAYER);f1.userData.face=true;
   const f2=put(new T.PlaneGeometry(m.d*.8,m.h*.8),face,m.x+m.w/2+.012,m.h*.52,m.z,m.name+'_face_e',HOST_LAYER);f2.rotation.y=Math.PI/2;}
  else if(m.type==='chain'){for(let k=0;k<3;k++)put(new T.BoxGeometry(.05,m.h-k*.7,.05),M.dark,m.x+(k-1)*.16,m.y+(m.h+k*.7)/2,m.z+(k%2?.08:-.06),m.name+'_'+k,HOST_LAYER);}
  else{const mat=m.type==='wall'?(/^W02/.test(m.name)?M.wall2:M.wall):m.type==='rail'?M.rail:m.type==='corner'?M.pillar:m.type==='stair'?M.edge:M.wall;
   put(new T.BoxGeometry(m.w,h,m.d),mat,m.x,m.y+h/2,m.z,m.name,HOST_LAYER);
   if(m.type==='wall'||m.type==='rail')put(new T.BoxGeometry(m.w+(m.side==='N'||m.side==='S'?0:.06),.1,m.d+(m.side==='N'||m.side==='S'?.06:0)),M.trim,m.x,m.y+h+.05,m.z,m.name+'_cap',HOST_LAYER);}}
 R.meshes=n;R.source='placeholder';return g;}
// Dots 방: 조립본 glb 를 같은 장면에 얹는다. 자산을 못 읽으면(404·형식 오류·읽기 실패) 임시판이 그대로 남는다.
const assetCache=new Map();
function probeAssets(a){a=a||assetsOf(ROOMS[0]);const key=String(a.glb)+'|'+String(a.layout);let st=assetCache.get(key);if(!st){st={layout:null,glb:false,urls:a,promise:null};assetCache.set(key,st);
  st.promise=(async()=>{try{if(!a.glb||!a.layout)return st;const q=await fetch(a.layout,{credentials:'same-origin'});if(!q.ok)return st;const j=await q.json();const b=await fetch(a.glb,{method:'HEAD',credentials:'same-origin'});if(!b.ok)return st;
    const C=collisionFromLayout(j);if(C.length>=4&&C.every(q=>!(q.min[0]<SPEC.duel/2&&q.max[0]>-SPEC.duel/2&&q.min[1]<SPEC.duel/2&&q.max[1]>-SPEC.duel/2))){st.layout=j;st.glb=true;}}catch(_){}return st;})();}
 assetState=st;return st.promise;}
function loadGlb(r){if(R.glbTried||!assetState||!assetState.glb)return;R.glbTried=true;const T=r.T,st=assetState,url=st.urls.glb;
 Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js'),fetch(url,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('GLB HTTP '+q.status);return q.arrayBuffer();})])
 .then(async([{GLTFLoader},{MeshoptDecoder},data])=>{await MeshoptDecoder.ready;const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,new URL('.',new URL(url,document.baseURI)).href);
  const root=gltf.scene;if(R.r!==r||!R.group||assetState!==st){releaseTree(root);return;}
  root.name='r1431-tower-room-glb';root.userData.r1431='room-glb';root.userData.r1055Skip=true;root.updateMatrixWorld(true);
  const list=[],olds=new Set();let baseTex=null,railGeo=null;root.traverse(o=>{if(!o.isMesh)return;list.push(o);for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;olds.add(m);if(!baseTex&&m.map)baseTex=m.map;}if(!railGeo&&/^S_-?\d+$/.test(o.name||''))railGeo=o.geometry;});
  if(!list.length||!baseTex)throw Error('GLB 에 메시·바탕 그림 없음');
  const mk=floor=>{const m=new T.MeshBasicMaterial({map:baseTex,vertexColors:true,side:T.DoubleSide});if(floor){m.transparent=true;m.opacity=1;m.depthWrite=true;}m.userData.r1431=true;return m;};
  const M={wall:mk(false),floor:mk(true)},nm=new T.Matrix3(),v=new T.Vector3(),box=new T.Box3(),leaves=[];let n=0,swapped=0,stele=null;
  for(const o of list){const role=viewRole(o.name);
   if(role==='rail'&&railGeo){o.geometry=railGeo;swapped++;}else if(role==='stump'){o.scale.y=STUMP;swapped++;}
   o.updateMatrixWorld(true);const geo=o.geometry.clone();bakeShade(T,geo,nm.getNormalMatrix(o.matrixWorld),v);o.geometry=geo;
   box.setFromObject(o);const floor=box.max.y<.4;o.material=floor?M.floor:M.wall;mark(o,'room');o.layers.set(floor?FLOOR_LAYER:HOST_LAYER);o.renderOrder=floor?FLOOR_ORDER+(box.max.y>.05?.1:0):-10;n++;
   if(role==='leaf'){o.userData.hinge=/_L$/.test(o.name)?-1:1;leaves.push(o);}else if(role==='stele')stele=o;}
  for(const m of olds){for(const k of TEX_KEYS){const t=m[k];if(t&&t!==baseTex&&typeof t.dispose==='function')try{t.dispose();}catch(_){}}try{m.dispose();}catch(_){}}
  // 층수 비석: 앞면(+Z) 빈 판에 층 번호 글자판을 붙인다
  if(stele){stele.geometry.computeBoundingBox();const bb=stele.geometry.boundingBox,w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y;if(!R.steleTex){steleDraw(R.steleText||'1');R.steleTex=new T.CanvasTexture(R.steleCanvas);R.steleTex.colorSpace=T.SRGBColorSpace;}
   const face=new T.MeshBasicMaterial({map:R.steleTex,toneMapped:false});face.userData.r1431=true;M.steleFace=face;const f=new T.Mesh(new T.PlaneGeometry(w*.7,h*.66),face);f.position.set((bb.min.x+bb.max.x)/2,bb.min.y+h*.54,bb.max.z+.014);f.name='r1431:P02_face';mark(f,'room');f.layers.set(HOST_LAYER);f.renderOrder=-9;f.userData.face=true;stele.add(f);n++;}
  disposeRoomMeshes();R.group.userData.tempR1431=false;R.group.add(root);R.mats=M;R.leaves=leaves;R.meshes=n;R.swapped=swapped;R.viewHidden=0;R.source='glb';R.glbRoot=root;R.glbBase=baseTex;R.stele=stele;R.doorAngle=0;
  tintGlb();applyAtlasGlb(r);
 }).catch(e=>{fail(e);/* glb 를 못 읽음 → 임시판 그대로, 충돌도 임시판 것으로 되돌린다(그림과 판정을 같게) */st.glb=false;st.layout=null;stats.glbFail=(stats.glbFail||0)+1;
  try{if(stage&&R.r===r){const L=stage.__L;stage.__L=buildLayout(stage.id,{bounds:L.bounds,version:L.version,surface:L.surface,worldR74:L.worldR74},assetBoxes(),{doorOpen:L.towerR1431.doorOpen});}}catch(e2){fail(e2);}});}
function applyAtlasGlb(r){if(R.source!=='glb'||!R.glbBase)return;const T=r.T,want=R.atlas,st=assetState;tintGlb();
 if(want==='A'||!st||typeof st.urls.atlas!=='function'){setGlbMap(R.glbBase);if(R.glbAtlas){R.glbAtlas.dispose();R.glbAtlas=null;}return;}
 new T.TextureLoader().load(st.urls.atlas(want),tex=>{const b=R.glbBase;if(R.source!=='glb'||R.atlas!==want||R.r!==r||!b){tex.dispose();return;}tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=b.wrapS;tex.wrapT=b.wrapT;tex.minFilter=b.minFilter;tex.magFilter=b.magFilter;tex.anisotropy=b.anisotropy;tex.needsUpdate=true;
  const old=R.glbAtlas;R.glbAtlas=tex;setGlbMap(tex);if(old)old.dispose();},undefined,()=>{setGlbMap(R.glbBase);/* 변주 그림을 못 읽으면 바탕(A) 그대로 */});}
function disposeRoomMeshes(){if(!R.group)return;const kids=[...R.group.children];for(const o of kids){R.group.remove(o);releaseTree(o);}if(R.mats){for(const k of Object.keys(R.mats))try{R.mats[k].dispose();}catch(_){}}R.mats=null;R.leaves=[];R.stele=null;R.glbRoot=null;if(R.glbBase){try{R.glbBase.dispose();}catch(_){}R.glbBase=null;}if(R.glbAtlas){try{R.glbAtlas.dispose();}catch(_){}R.glbAtlas=null;}}
function ensureRoom(r){if(R.r===r&&R.group&&R.group.parent===r.scene)return;if(R.group)dropRoom();
 R.r=r;R.glbTried=false;R.atlas=atlasOf(S?S.cycle:0);R.theme=roomOf(S?S.floor:1).id;const g=buildPlaceholder(r);retint(R.atlas);const c=stage.exploration.towerR1431.centre;g.position.set(c.x,0,c.y);R.group=g;r.scene.add(g);R.doorAngle=0;loadGlb(r);}
function dropRoom(){try{if(R.group){R.group.removeFromParent();disposeRoomMeshes();}if(R.steleTex){R.steleTex.dispose();R.steleTex=null;}}catch(e){fail(e);}R.group=null;R.r=null;R.source='none';R.meshes=0;R.swapped=0;}
function placeRoom(){if(!R.group||!stage)return;const t=stage.exploration.towerR1431,c=t.centre;if(R.group.position.x!==c.x||R.group.position.z!==c.y)R.group.position.set(c.x,0,c.y);
 const text=String(S?S.floor:1);if(text!==R.steleText)steleDraw(text);
 const at=atlasOf(S?S.cycle:0),th=roomOf(S?S.floor:1).id;if(at!==R.atlas||th!==R.theme){const sw=at!==R.atlas;R.theme=th;if(R.source==='glb'){R.atlas=at;if(sw)applyAtlasGlb(R.r);else tintGlb();}else retint(at);}
 // 봉인문: 열리면 문짝이 방 안쪽(남)으로 105° 돌아간다(문 뒤 계단과 겹치지 않고 카메라에서 열린 것이 보인다)
 R.doorTarget=t.doorOpen?1.83:0;if(R.doorAngle!==R.doorTarget){const d=R.doorTarget-R.doorAngle,stp=.07;R.doorAngle=Math.abs(d)<=stp?R.doorTarget:R.doorAngle+Math.sign(d)*stp;for(const q of R.leaves)q.rotation.y=(q.userData.hinge||1)*R.doorAngle;}}
// 엔진 지형 메시 숨기기: 엔진이 visible 을 매 프레임 되살리므로 layers.mask=0(원래 값 기억)
function hideNative(r){let n=0;r.spatialRoot.traverse(o=>{if(!(o.isMesh||o.isSprite||o.isLine||o.isPoints)||o.userData.r1431)return;if(o.userData.r1431Mask==null)o.userData.r1431Mask=o.layers.mask;if(o.layers.mask!==0){o.layers.mask=0;n++;}});if(n)stats.hidden+=n;r.__r1431Hidden=true;}
// 지역 분위기(비·눈 R450, 어둠·빛 웅덩이·안개 R300, 하늘 연무 R98, 옛 조명 R89)는 주인 지역 것이라 탑 방에서는 끈다(같은 방식, 나가면 되살림).
const ATMOS=/^(r450-|r300-|r98-sky|r89-retro)/;
function hideAtmos(r){for(const o of r.scene.children){if(o.userData.r1431||!ATMOS.test(o.name||''))continue;if(o.userData.r1431Mask==null)o.userData.r1431Mask=o.layers.mask;if(o.layers.mask!==0)o.layers.mask=0;}}
function restoreNative(r){if(!r||!r.spatialRoot)return;const back=o=>{if(o.userData&&o.userData.r1431Mask!=null){o.layers.mask=o.userData.r1431Mask;delete o.userData.r1431Mask;}};r.spatialRoot.traverse(back);for(const o of r.scene.children)back(o);r.__r1431Hidden=false;}
// 주인 지역 꾸밈 소품(R80 조형물·지역 잔해·R92 등불·R103 보물상자)은 탑 방에 두지 않는다 — 방은 3D 메시가 전부다.
function stripProps(){try{if(stage&&Array.isArray(stage.props)&&stage.props.length){stats.propsStripped=(stats.propsStripped||0)+stage.props.length;stage.props.length=0;}}catch(e){fail(e);}}

// ───────── 이펙트·투사체 판 ─────────
const FX={rows:new Map(),list:[],collecting:false,firstBody:Infinity,frame:0,tracks:new Map(),on:true,st:{created:0,removed:0,live:0,air:0,ground:0,projectile:0,trail:0,faded:0}};
const sigOf=c=>String(c.style&&c.style.filter||'none')+'|'+String(c.style&&c.style.globalCompositeOperation||'source-over');
function viewPoint(r){const cam=r.camera;if(CAM.distance==null||!fin(CAM.distance))return cam.position;const P=r.projection,T=r.T,t=new T.Vector3(P.camX,0,P.camY),d=cam.position.clone().sub(t).normalize();return t.addScaledVector(d,CAM.distance);}
function fadeAt(r,x,h,y){const v=viewPoint(r);return nearFade(camDistance({x:v.x,y:v.y,z:v.z},{x,y:h,z:y}),CAM.near,CAM.span);}
function projCam(r){const cam=r.camera,P=r.projection,T=r.T,v=new T.Vector3();return (x,y)=>{v.set(x,0,y).project(cam);return {x:(v.x+1)*P.width/2,y:(1-v.y)*P.height/2};};}
function makeRow(r,c,cls,key){const T=r.T,sc=r.commands,mat=sc.material(c);mat.depthTest=true;mat.depthWrite=false;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2));geo.setIndex([0,1,2,0,2,3]);
 const mesh=new T.Mesh(geo,mat);mesh.name='r1431-fx:'+cls;mark(mesh,'fx');mesh.userData.r1431Class=cls;mesh.layers.set(HOST_LAYER);r.scene.add(mesh);
 const row={key,cls,mesh,image:c.image,sig:sigOf(c),base:fin(mat.userData.originalOpacity)?mat.userData.originalOpacity:1,seen:0,r,roll:0,fade:1};FX.rows.set(key,row);FX.st.created++;FX.st[cls]++;return row;}
function dropRow(row){try{row.mesh.removeFromParent();row.mesh.geometry.dispose();row.mesh.material.dispose();if(row.image&&row.r&&row.r.commands&&!row.r.commands.disposed)row.r.commands.release(row.image);}catch(e){fail(e);}FX.rows.delete(row.key);FX.st.removed++;}
function setQuad(row,verts3,uv){const g=row.mesh.geometry,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++){p.setXYZ(i,verts3[i][0],verts3[i][1],verts3[i][2]);u.setXY(i,uv[i][0],uv[i][1]);}p.needsUpdate=true;u.needsUpdate=true;}
function placeBillboard(row,r,pl,opt){const T=r.T,cam=r.camera,m=row.mesh;m.position.set(pl.x,pl.height,pl.y);m.quaternion.copy(cam.quaternion);
 if(opt&&opt.roll){row.q=row.q||new T.Quaternion();row.axis=row.axis||new T.Vector3(0,0,1);m.quaternion.multiply(row.q.setFromAxisAngle(row.axis,-opt.roll));}
 // 몸에 묻히지 않게 카메라 쪽(배경 순서 그림은 반대쪽)으로 조금 민다 — 정사영에서는 화면 크기·자리가 그대로다
 if(opt&&opt.bias){row.dir=row.dir||new T.Vector3();row.dir.set(0,0,1).applyQuaternion(cam.quaternion);m.position.addScaledVector(row.dir,opt.bias);}
 setQuad(row,pl.verts.map(v=>[v[0],v[1],0]),pl.uv);}
function syncOne(r,c,cls,key,alphaMul,t){const P=r.projection;let row=FX.rows.get(key);
 if(row&&(row.image!==c.image||row.sig!==sigOf(c)||row.cls!==cls||row.r!==r)){dropRow(row);row=null;}
 if(!row)row=makeRow(r,c,cls,key);row.seen=FX.frame;const m=row.mesh;let fade=1;
 if(cls==='ground'){const q=groundQuad(c,P);m.position.set(0,0,0);m.quaternion.identity();setQuad(row,q.map(v=>[v[0],GROUND_Y,v[1]]),uvOf(c));const cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2;fade=fadeAt(r,cx,GROUND_Y,cy);row.world={x:cx,h:GROUND_Y,y:cy};}
 else{const pl=planeOf(c,P);let roll=0;
  if(cls==='air'){const px=G(()=>player.x,NaN),py=G(()=>player.y,NaN);if(fin(px)&&Math.hypot(pl.anchor.x-px,pl.anchor.y-py)<.35){const v=viewPoint(r),o=heroFxOffset(heroFacing(),camDistance({x:v.x,y:v.y,z:v.z},{x:px,y:1,z:py}),CAM.near,CAM.span);pl.x+=o.dx;pl.y+=o.dy;}}
  else{const tr=track(c.owner,t);if(tr&&(tr.vx||tr.vy))roll=projectileRoll(tr.vx,tr.vy,(x,y)=>P.worldToScreen(x,y,0),projCam(r),pl.anchor.x,pl.anchor.y);}
  row.roll=roll;placeBillboard(row,r,pl,{roll,bias:cls==='air'?(fin(c.order)&&c.order<FX.firstBody?-AIR_BIAS:AIR_BIAS):.2});fade=fadeAt(r,pl.x,pl.height,pl.y);row.world={x:pl.x,h:pl.height,y:pl.y};row.plane=pl;}
 row.fade=fade;if(fade<1)FX.st.faded++;const a=Math.max(0,Math.min(1,+(c.style&&c.style.globalAlpha)));m.material.opacity=row.base*(fin(a)?a:1)*fade*alphaMul;m.visible=m.material.opacity>.004;m.renderOrder=fin(c.order)?c.order:0;
 if(c.mutable&&m.material.map)m.material.map.needsUpdate=true;return row;}
const heroFacing=()=>{const p=G(()=>player,null);if(!p)return NaN;if(fin(p.attackAngle))return p.attackAngle;if(fin(p.skillAngle))return p.skillAngle;const dx=+p.moveVX150||0,dy=+p.moveVY150||0;return dx||dy?Math.atan2(dy,dx):NaN;};
// 투사체 자취: 주인 id 별로 지난 자리·속도를 기억한다(꼬리·진행 방향)
function track(o,t){if(!o||!fin(o.x)||!fin(o.y))return null;const id=String(o.id);let tr=FX.tracks.get(id);if(!tr){tr={x:o.x,y:o.y,vx:0,vy:0,hist:[],seen:FX.frame,at:t};FX.tracks.set(id,tr);return tr;}
 if(tr.seen!==FX.frame){const dx=o.x-tr.x,dy=o.y-tr.y;if(Math.hypot(dx,dy)>1e-5){tr.vx=dx;tr.vy=dy;if(!tr.hist.length||Math.hypot(tr.hist[0].x-tr.x,tr.hist[0].y-tr.y)>.18){tr.hist.unshift({x:tr.x,y:tr.y});if(tr.hist.length>TRAIL_N)tr.hist.length=TRAIL_N;}}tr.x=o.x;tr.y=o.y;tr.seen=FX.frame;tr.at=t;}return tr;}
function frameBegin(r,commands){FX.list.length=0;FX.collecting=FX.on;FX.frame++;let fb=Infinity;for(const c of commands||[])if(c&&c.spatialRole==='body'&&fin(c.order)&&c.order<fb)fb=c.order;FX.firstBody=fb;}
function take(c){const cls=classify(c);if(!cls)return null;FX.list.push(c);return cls;}
function frameEnd(r){FX.collecting=false;const t=now(),low=!!G(()=>settings.lowFx,false);const mainOf=new Map();
 for(const c of FX.list){try{const cls=classify(c),key=String(c.key);syncOne(r,c,cls,key,1,t);
   if(cls==='projectile'&&!low){const id=String(c.owner.id),a=Math.abs((c.points[1][0]-c.points[0][0])*(c.points[3][1]-c.points[0][1]));const cur=mainOf.get(id);if(!cur||a>cur.a)mainOf.set(id,{a,c});}}catch(e){fail(e);}}
 // 꼬리: 투사체마다 가장 큰 그림 한 장을 지나온 자리에 옅게(같은 시트, 최대 24발)
 let shots=0;for(const [id,{c}] of mainOf){if(++shots>24)break;const tr=FX.tracks.get(id);if(!tr)continue;const P=r.projection;
  for(let i=0;i<tr.hist.length&&i<TRAIL_N;i++){try{const h=tr.hist[i],s0=P.worldToScreen(c.owner.x,c.owner.y,0),s1=P.worldToScreen(h.x,h.y,0),dx=s1.x-s0.x,dy=s1.y-s0.y;
    const ghost={...c,key:c.key+':r1431trail'+i,owner:{...c.owner,x:h.x,y:h.y},points:c.points.map(q=>[q[0]+dx,q[1]+dy]),order:(fin(c.order)?c.order:0)-.001*(i+1)};
    const row=syncOne(r,ghost,'projectile',String(ghost.key),TRAIL_ALPHA[i],t);row.trail=true;}catch(e){fail(e);}}}
 let live=0,trail=0;for(const row of [...FX.rows.values()]){if(row.seen!==FX.frame&&!row.qa)dropRow(row);else{live++;if(row.trail)trail++;}}FX.st.live=live;FX.st.trail=trail;
 if(FX.tracks.size>64)for(const [id,tr] of FX.tracks)if(FX.frame-tr.seen>120)FX.tracks.delete(id);}
function clearFx(){for(const row of [...FX.rows.values()])dropRow(row);FX.tracks.clear();FX.list.length=0;FX.collecting=false;FX.st.live=0;FX.st.trail=0;}

// ───────── 렌더 감싸기(밑 함수의 표식을 물려받아 서로 다시 감싸지 않게, 인스턴스 render 도 같이) ─────────
const wrappedScenes=new WeakSet(),wrappedInst=new WeakSet();let depth=0;
function wrapScene(r){const sc=r&&r.commands;if(!sc||typeof sc.render!=='function'||wrappedScenes.has(sc))return;wrappedScenes.add(sc);
 const base=sc.render,w=function(commands){if(!here()||R.r!==r)return base.apply(this,arguments);try{frameBegin(r,commands);}catch(e){fail(e);}try{return base.apply(this,arguments);}finally{try{frameEnd(r);}catch(e){fail(e);FX.collecting=false;}}};
 Object.assign(w,base);w.__r1431=true;sc.render=w;
 // CommandScene 이 명령마다 맨 안쪽에서 부르는 '보이는가' 질문에 끼어 3D 판으로 바꿀 그림을 가져온다 → R1369 등 모든 손질이 끝난 알파를 받는다.
 const vis=sc.visibleCommand24;if(typeof vis==='function'){const v=function(c){if(FX.collecting){try{if(take(c))return false;}catch(e){fail(e);}}return vis.apply(this,arguments);};Object.assign(v,vis);v.__r1431=true;sc.visibleCommand24=v;}}
function before(r,frame){stats.frames++;if(!here()){if(r&&r.__r1431Hidden)restoreNative(r);return;}
 if(R.r&&R.r!==r){clearFx();dropRoom();}
 ensureRoom(r);placeRoom();hideNative(r);hideAtmos(r);wrapScene(r);
 if(Array.isArray(frame&&frame.commands)){const n0=frame.commands.length;frame.commands=frame.commands.filter(c=>!dropCommand(c));stats.dropped+=n0-frame.commands.length;}}
const wrapFn=fn=>{if(typeof fn!=='function'||fn.__r1431)return fn;const w=function(frame){if(depth===0){try{before(this,frame);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};Object.assign(w,fn);w.__r1431=true;return w;};
try{const C=window.StoryPhase1&&window.StoryPhase1.ThreeRenderer&&window.StoryPhase1.ThreeRenderer.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
function wrapInst(){try{const r=host();if(!r)return;if(Object.prototype.hasOwnProperty.call(r,'render')&&!wrappedInst.has(r)){wrappedInst.add(r);r.render=wrapFn(r.render);}}catch(e){fail(e);}}

// ───────── 2D 대체(문맥 잃음·저사양) 알림 ─────────
let force2d=false,noticeTimer=0;
function notice(text){try{let d=document.getElementById('towerNoticeR1431');const st=document.getElementById('stage')||document.body;if(!st)return;if(!d){d=document.createElement('div');d.id='towerNoticeR1431';d.setAttribute('role','status');
   Object.assign(d.style,{position:'absolute',left:'50%',top:'16%',transform:'translateX(-50%)',zIndex:'5',padding:'8px 14px',background:'rgba(12,12,16,.86)',border:'1px solid rgba(150,156,170,.45)',borderRadius:'6px',color:'#dfe2ea',font:'13px/1.5 system-ui,sans-serif',pointerEvents:'none',maxWidth:'86%',textAlign:'center'});st.appendChild(d);}
  d.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{try{d.remove();}catch(_){}},7000);}catch(e){fail(e);}}
function lowTier(){const M=window.__STORYWORLD_MOBILE_TIER_R1023__;return !!G(()=>M.active()&&M.tier()<=1,false);}
function evalMode(){if(!S||!stage)return;const r=host();if(!r&&S.seenThree)S.lost=true;if(r)S.seenThree=true;const want=!!(S.lost||force2d||lowTier());
 if(want!==(stage.tower2dR1431===true)){stage.tower2dR1431=want;if(want){stats.fallbacks++;notice(S.lost?'무한의 탑 · 그래픽 연결이 끊겨 이번 도전은 보스를 2D 로 보여 줍니다.':'무한의 탑 · 저사양 그래픽 단계라 보스를 2D 로 보여 줍니다(설정 › 그래픽 단계를 올리면 3D).');}}}

// ───────── 방·층 ─────────
function assetBoxes(){return assetState&&assetState.layout?collisionFromLayout(assetState.layout):collisionOf(modules());}
function guardTerrain(r){let L=r.__L;try{Object.defineProperty(r,'exploration',{configurable:true,enumerable:true,get:()=>r.__L,set(v){if(v!==r.__L)stats.terrainGuard=(stats.terrainGuard||0)+1;}});}catch(e){fail(e);}return L;}
function buildStage(entry,floor){const id=entry.zone,t=G(()=>makeNative(id,'STORY'),null)||{};const src=(t.enemies||[]).find(e=>e&&e.profile&&(e.boss||e.midboss)&&(exactName(e.name)===entry.name||baseName(e.name)===entry.name))||null;
 const hostL=G(()=>window.__STORYWORLD_EXPLORATION__.layout(id),null),L=buildLayout(id,hostL,assetBoxes());
 const r={...t,id,layer:'STORY',props:[],enemies:[],kills:0,engaged:false,cleared:false,finalizing:false,encounterStage:'towerR1431',activeEncounter:null,fieldWaves6:[],fieldWaveIndex6:0,fieldWaveTotal6:0,fieldWaveCleared6:true,
  storyRosterIds6:[],defeatedActorIds:new Set(),explorationGroups:[],worldR74:1,r75Decorated:true,worldCombatR78:true,worldEnvironmentR81:true,r99Trees:true,r40RosterApplied:true,
  persona:{...(t.persona||{}),phase:'none'},objective:{x:-60,y:-60,path:t.objective&&t.objective.path},towerR1431:true,towerInfoR1431:{floor,entry,src}};
 delete r.exploration;Object.defineProperty(r,'__L',{value:L,writable:true,enumerable:false});guardTerrain(r);
 if(id==='last301')Object.defineProperty(r,'r75Falling',{configurable:true,enumerable:false,get:()=>!inHit,set(){}});/* 마지막 결투의 '정해진 쓰러짐'(스토리 연출)은 탑에서 끈다 — 무한생존 R600 과 같은 방식 */
 return r;}
function srcPaths(src){const out=new Set();const d=src&&src.profile;if(d){if(d.path)out.add(d.path);for(const f of Object.values(d.frames||{}))if(f&&f.path)out.add(f.path);for(const f of Object.values(d.actions||{}))if(f&&f.path)out.add(f.path);}if(src&&src.path)out.add(src.path);return [...out];}
function spawnBoss(){const info=stage.towerInfoR1431,src=info.src,def=G(()=>regionById[stage.id],null),t=stage.exploration.towerR1431;if(!src||!def)return null;let e;
 try{e=actor3(src.profile,'r1431:'+stage.id+':'+(++serial),t.boss.x,t.boss.y,!info.entry.mid,'STORY',def,!!info.entry.mid);}catch(err){fail(err);return null;}if(!e)return null;
 if(!e.nativeId)e.nativeId=src.nativeId;e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'');
 e.r61PreserveHealth=true;e.r61PreserveDamage=true;e.spawnState='active';e.homeX=t.boss.x;e.homeY=t.boss.y;e.explorationLeash=null;e.graceUntil=now()+.6;e.cd=Math.max(.6,e.cd||1);e.towerR1431=true;
 const sc=scaleOf(S.cycle),hp0=+src.maxHp>0?+src.maxHp:+src.hp>0?+src.hp:+e.maxHp||1,d0=+src.damage>0?+src.damage:+e.damage||8;e.maxHp=e.hp=Math.max(1,Math.round(hp0*sc.hp));e.damage=d0*sc.dmg;
 if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:80};
 /* 초당 6% 상한(최소 17초)은 무한생존 것을 그대로 */try{window.__STORYWORLD_SURVIVAL_R600__&&window.__STORYWORLD_SURVIVAL_R600__.pure.guardBossHp(e,now);}catch(err){fail(err);}
 if(!info.entry.mid){stage.engaged=true;e.phaseStage='active';e.phaseAge=0;e.rest=1.2;e.cd=1.5;}
 stage.enemies.push(e);S.boss=e;return e;}
async function go(floor){const list=roster();if(!list.length||!S)return false;const N=list.length;floor=Math.max(1,Math.floor(+floor)||1);const entry=list[bossIndexOf(floor,N)],id=entry.zone,def=G(()=>regionById[id],null);if(!def)return false;
 await probeAssets(assetsOf(roomOf(floor)));const prev=stage,prevFloor=S.floor,prevCycle=S.cycle;S.floor=floor;S.cycle=cycleOf(floor,N);S.phase='loading';S.boss=null;
 queueRelease();stage=buildStage(entry,floor);if(S.lost||force2d||lowTier())stage.tower2dR1431=true;
 const old=def.paths;def.paths=[...new Set([...(old||[]),...srcPaths(stage.towerInfoR1431.src)])];
 const vis=G(()=>visited,null),vkey=G(()=>layerKey(id,'STORY'),null),hadVisit=!!(vis&&vkey!=null&&vis.has(vkey));
 const CO=window.__STORYWORLD_COOP_SIM_R62__,lift=!!CO;if(lift){try{window.__STORYWORLD_COOP_SIM_R62__={...CO,authoritativeRegionLoad:(rid,l)=>(rid===id&&l==='STORY')||!!(CO.authoritativeRegionLoad&&CO.authoritativeRegionLoad(rid,l))};}catch(e){fail(e);}}
 const t=stage.exploration.towerR1431;entering++;let ok=false;
 try{ok=await enterRegion(id,null,{layer:'STORY',restore:true,noStory:true,position:{x:stage.exploration.entry.x,y:stage.exploration.entry.y}});}catch(e){fail(e);}
 finally{entering--;def.paths=old;if(lift)try{window.__STORYWORLD_COOP_SIM_R62__=CO;}catch(e){fail(e);}if(!hadVisit&&vis&&vkey!=null)try{vis.delete(vkey);}catch(_){}}
 if(!ok||G(()=>room,null)!==stage){stage=prev&&G(()=>room,null)===prev?prev:null;S.floor=prevFloor;S.cycle=prevCycle;S.phase=stage?'fight':'idle';return false;}
 try{guide=false;}catch(_){}
 const boss=spawnBoss();S.phase=boss?'fight':'cleared';S.floorAt=now();stats.floors++;evalMode();
 if(!boss)openDoor();
 try{toast('무한의 탑 · '+floor+'층'+(S.cycle?' · '+(S.cycle+1)+'주기':'')+' · '+entry.name,3.2);}catch(_){}
 if(R.group&&assetState&&assetState.glb&&R.source==='placeholder'&&R.r)loadGlb(R.r);
 return true;}
function openDoor(){if(!stage)return;const L=stage.__L;if(L.towerR1431.doorOpen)return;stage.__L=buildLayout(stage.id,{bounds:L.bounds,version:L.version,surface:L.surface,worldR74:L.worldR74},assetBoxes(),{doorOpen:true});S.doorOpen=true;try{const d=stage.__L.towerR1431.door;stage.objective={...(stage.objective||{}),x:d.x,y:d.y+1.5};}catch(_){}}
// 이전 층 보스 3D 모델: 그 오버레이가 장면에서 뗀 뒤에 GPU 자원을 푼다(붙어 있는 동안 풀면 다음 그리기에서 다시 올라간다)
const pending=[],released={floors:0,geometries:0,materials:0,textures:0,skeletons:0};
function bossGroups(){const r=host(),out=[];if(!r)return out;for(const o of r.scene.children)if(/-mob3d:/.test(o.name||''))out.push(o);return out;}
const freed=new WeakSet();
function liveIds(){const out=new Set();try{for(const e of room.enemies||[])if(e&&e.hp>0)out.add(String(e.id));}catch(_){}return out;}
function stale(g){/* 장면에 숨겨 둔 채 남은 이전 층 모델(오버레이가 떼지 않고 숨기기만 하는 경우) */if(g.visible)return false;const id=String(g.name||'').split('-mob3d:')[1]||'';return !liveIds().has(id);}
function queueRelease(){try{for(const g of bossGroups()){if(g.visible)freed.delete(g);if(freed.has(g))continue;if(!pending.some(p=>p.g===g))pending.push({g,at:performance.now()});}}catch(e){fail(e);}}
function pumpRelease(forceAll){for(let i=pending.length-1;i>=0;i--){const p=pending[i];if(p.g.parent&&!forceAll&&!stale(p.g))continue;if(p.g.parent)freed.add(p.g);
  const cur=bossGroups();/* 같은 모델을 지금 보스가 쓰고 있으면(같은 보스가 이어짐) 풀지 않는다 */let shared=false;const geos=new Set();p.g.traverse(o=>{if(o.geometry)geos.add(o.geometry);});for(const g of cur){if(g===p.g)continue;g.traverse(o=>{if(o.geometry&&geos.has(o.geometry))shared=true;});}
  pending.splice(i,1);if(shared)continue;const st=releaseTree(p.g);released.floors++;released.geometries+=st.geometries;released.materials+=st.materials;released.textures+=st.textures;released.skeletons+=st.skeletons;}}
function step(){if(!S||!S.active)return;evalMode();queueRelease();pumpRelease(false);if(!here()||G(()=>loading,false))return;stripProps();
 const b=S.boss;if(S.phase==='fight'&&b&&(b.deadRecorded||!(b.hp>0))){S.phase='cleared';S.clearAt=now();stats.clears++;stage.cleared=false;openDoor();try{toast('봉인문이 열렸습니다 · 북쪽 문으로 들어가면 '+(S.floor+1)+'층',3.4);}catch(_){}}
 if(S.phase==='cleared'&&!busy&&now()-(S.clearAt||0)>.6&&doorTrigger(stage.exploration,G(()=>player.x,NaN),G(()=>player.y,NaN)))advance();}
function cleanupVisual(){try{clearFx();const r=R.r||host();dropRoom();if(r)restoreNative(r);const h=host();if(h&&h!==r)restoreNative(h);}catch(e){fail(e);}}
function deactivate(){wingApi=null;if(S)S.active=false;queueRelease();cleanupVisual();stage=null;const d=document.getElementById('towerNoticeR1431');if(d)try{d.remove();}catch(_){}}
async function enter(opt){if(busy||entering)return false;if(!install())return false;if(!G(()=>started,false)||G(()=>loading,false))return false;busy=true;
 try{const floor=Math.max(1,Math.floor(+(opt&&opt.floor))||1);if(!roster().length)return false;
  if(!S||!S.active){S={active:true,floor:0,cycle:0,phase:'idle',boss:null,doorOpen:false,lost:false,seenThree:!!host(),origin:{zone:G(()=>zone,null),layer:G(()=>layer,'STORY'),x:G(()=>player.x,15),y:G(()=>player.y,19),guide:G(()=>guide,false)},best:0};stats.enters++;}
  S.doorOpen=false;const ok=await go(floor);if(!ok&&!stage){S.active=false;S=null;}return ok;}catch(e){fail(e);return false;}finally{busy=false;}}
async function advance(){if(busy||entering||!S||!S.active)return false;busy=true;try{S.best=Math.max(S.best,S.phase==='cleared'?S.floor:S.floor-1);S.doorOpen=false;return await go(S.floor+1);}catch(e){fail(e);return false;}finally{busy=false;}}
async function exit(){if(busy||entering||!S)return false;busy=true;const o=S.origin,api=wingApi;try{deactivate();stats.exits++;const def=o&&G(()=>regionById[o.zone],null);S=null;
  /* 무한생존 북쪽 포탈(R1430)로 들어왔으면 그쪽이 되돌린다. 되돌리지 못하면(방이 그대로) 들어오기 전 자리로 */
  if(api&&typeof api.resume==='function'){const old=G(()=>room,null);let moved=false;try{await api.resume();moved=G(()=>room,null)!==old;}catch(e){fail(e);}if(moved){pumpRelease(true);return true;}}
  if(!def)return true;
  entering++;let ok=false;try{ok=await enterRegion(o.zone,null,{layer:o.layer,restore:true,noStory:true,position:{x:o.x,y:o.y}});}finally{entering--;}try{guide=!!o.guide;}catch(_){}pumpRelease(true);return ok!==false;}catch(e){fail(e);return false;}finally{busy=false;}}

// ───────── 엔진 연결(무한생존 R600 과 같은 자리들 — 그 파일은 건드리지 않는다) ─────────
function install(){if(installed)return true;if(typeof makeRoom!=='function'||typeof enterRegion!=='function'||typeof getRoom!=='function'||typeof tick!=='function')return false;installed=true;makeNative=makeRoom;
 const EX=window.__STORYWORLD_EXPLORATION__;if(EX&&typeof EX.layout==='function'){const own={};for(const k of Object.keys(EX))own[k]=EX[k];own.layout=function(id,...a){if(stage&&S&&S.active&&id===stage.id&&G(()=>layer,'')==='STORY'&&(entering||G(()=>room,null)===stage))return stage.exploration;return EX.layout.call(EX,id,...a);};own.towerR1431=true;try{window.__STORYWORLD_EXPLORATION__=Object.freeze(own);}catch(e){fail(e);}}
 const getBase=getRoom;getRoom=function(id=zone,l=layer){if(stage&&S&&S.active&&id===stage.id&&l==='STORY'&&(entering||G(()=>room,null)===stage))return stage;return getBase.apply(this,arguments);};
 const enterBase=enterRegion;enterRegion=async function(...a){if(!entering&&S&&S.active){/* 메뉴 등 다른 길로 탑을 떠남: 탑 그림을 치우고 그대로 보낸다 */deactivate();S=null;}return enterBase.apply(this,a);};
 const tickBase=tick;tick=function(dt){const r=tickBase.apply(this,arguments);try{step();}catch(e){fail(e);}return r;};
 if(typeof gainXP==='function'){const base=gainXP;gainXP=function(...a){if(here()&&inKill)return;return base.apply(this,a);};}
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(...a){if(!here())return base.apply(this,a);inHit++;try{return base.apply(this,a);}finally{inHit--;}};}
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){if(!here()||!e||e.deadRecorded)return base.apply(this,[e,...a]);inKill=true;const hideBoss=!!(e.boss&&['last301','hando01'].includes(G(()=>zone,'')));/* 스토리 처치 가로채기(보스를 살려 두는 연출)는 e.boss 로 고른다 — R600 과 같이 이 한 번만 내린다 */if(hideBoss)e.boss=false;
   try{return base.apply(this,[e,...a]);}finally{inKill=false;if(hideBoss)e.boss=true;try{const r=G(()=>room,null);if(r&&Array.isArray(r.passivePointDropsR64)&&r.passivePointDropsR64.length)r.passivePointDropsR64.length=0;if(r&&Array.isArray(r.props)&&r.props.some(q=>q&&q.passivePointDropR64))r.props=r.props.filter(q=>!(q&&q.passivePointDropR64));}catch(err){fail(err);}}};}
 if(typeof finishEncounter==='function'){const base=finishEncounter;finishEncounter=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof saveGame==='function'){const base=saveGame;saveGame=function(...a){if(S&&S.active){stats.saveBlocked++;return true;/* 탑 안은 저장하지 않는다(스토리 저장의 지역을 탑 방으로 바꾸지 않게) */}return base.apply(this,a);};}
 if(typeof guideStep==='function'){const base=guideStep;guideStep=function(...a){if(here()){try{guide=false;}catch(_){}return;}return base.apply(this,a);};}
 if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof travel==='function'){const base=travel;travel=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof interact==='function'){const base=interact;interact=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof enterNarrative==='function'){const base=enterNarrative;enterNarrative=function(...a){if(S&&S.active)return;return base.apply(this,a);};}
 if(typeof showDeath==='function'){const base=showDeath;showDeath=function(...a){if(here()){const f=S.floor;try{player.hp=Math.max(1,G(()=>maxHP(),1));}catch(_){}setTimeout(()=>{exit().then(()=>{try{toast('무한의 탑 · '+f+'층에서 쓰러졌습니다',3.2);}catch(_){}}).catch(fail);},0);return;}return base.apply(this,a);};}
 if(typeof showTitle==='function'){const base=showTitle;showTitle=function(...a){if(S&&S.active&&!entering){deactivate();S=null;}return base.apply(this,a);};}
 if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(...a){if(S&&S.active){deactivate();S=null;}return base.apply(this,a);};}
 if(typeof newGame==='function'){const base=newGame;newGame=async function(...a){if(S&&S.active&&!entering){deactivate();S=null;}return base.apply(this,a);};}
 return true;}
// 엔진 연결은 첫 화면 갱신 때 한다: 이 파일은 3D 오버레이들 옆(mob3d-master-r1396 뒤)에서 읽히지만, 감싸기는 뒤에 읽히는 오버레이(무한생존 R600·바위 언덕 R204 등)까지 모두 읽힌 다음 맨 바깥에 걸어야 한다
//  (스크립트 순서 검사 r176 이 combat-r118 앞자리를 고정해 두어 맨 끝에는 둘 수 없다). enter()·?tower= 도 install() 을 먼저 부른다.
try{requestAnimationFrame(function loop(){try{if(!installed)install();wrapInst();if(S&&S.active&&!here())pumpRelease(false);}catch(e){fail(e);}requestAnimationFrame(loop);});}catch(e){fail(e);}
// 주소 ?tower=N: 게임이 시작돼 조작할 수 있게 되면 N층으로(검사·시험용 입구. 정식 입구는 무한생존 허브 북쪽 포탈 R1430)
try{const m=/[?&]tower=(\d+)\b/.exec(location.search||'');if(m){const f=Math.max(1,+m[1]||1);let done=false;const iv=setInterval(()=>{try{if(done||!G(()=>started,false)||G(()=>loading,false)||G(()=>storyScene,null)||G(()=>modal,false)||!host())return;done=true;clearInterval(iv);enter({floor:f});}catch(e){fail(e);}},500);}}catch(e){fail(e);}

// ───────── 무한생존 북쪽 포탈(R1430) 연결 — 그 파일들은 건드리지 않고 등록 훅만 부른다 ─────────
// 해금: 결말을 본 기록(R950 결전 기록이 하나라도 있음) 또는 시험용 표시(localStorage storyworld.r1431.tower.unlock='1'·주소 ?tower=N).
function unlocked(){try{if(/[?&]tower=\d+/.test(location.search||''))return true;}catch(_){}
 try{if(localStorage.getItem(WING_KEY)==='1')return true;const o=JSON.parse(localStorage.getItem(FINALE_REC)||'null');return !!(o&&typeof o==='object'&&Object.keys(o).length);}catch(_){return false;}}
let wingReg=false,wingApi=null;
async function wingEnter(api){let sus=false;try{if(api&&typeof api.suspend==='function'){await api.suspend();sus=true;}}catch(e){fail(e);}
 let ok=false;try{ok=await enter({floor:1});}catch(e){fail(e);}
 if(ok)wingApi=api||null;else if(sus&&typeof api.resume==='function'){try{await api.resume();}catch(e){fail(e);}}return ok;}
function tryWing(){if(wingReg)return true;const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;if(!W||typeof W.registerWing!=='function')return false;
 try{wingReg=W.registerWing('N',{title:'무한의 탑',ready:unlocked,enter:wingEnter})!==false;}catch(e){fail(e);wingReg=false;}return wingReg;}
try{if(!tryWing()){let tries=0;const iv=setInterval(()=>{try{if(tryWing()||++tries>900){if(typeof clearInterval==='function')clearInterval(iv);}}catch(e){fail(e);}},1000);}}catch(e){fail(e);}

// ───────── 검사용 ─────────
// 세 종류 판을 정해진 자리에 실제 장면으로 넣어 방향·크기·바닥 눕힘을 잰 뒤 지운다(탑 방 안에서만).
function qaProbe(){const r=host();if(!r||!here())return null;const P=r.projection,T=r.T,cam=r.camera,ppu=P.pixelsPerUnit,c0=stage.exploration.towerR1431.centre;let image=null;for(const row of r.commands.rows.values())if(row.image){image=row.image;break;}if(!image)return null;
 const mk=(owner,pts,key)=>({kind:'image',key,owner,image,mutable:false,sourcePath:'qa',sourceRect:[0,0,8,8],imageSize:[image.naturalWidth||image.width||8,image.naturalHeight||image.height||8],points:pts,style:{globalAlpha:1,filter:'none',globalCompositeOperation:'source-over'},clips:[],order:50});
 const quadAt=(x,y,lift,w,h,ang)=>{const s=P.worldToScreen(x,y,0),cx=s.x,cy=s.y-lift*ppu,ca=Math.cos(ang),sa=Math.sin(ang),hw=w*ppu/2,hh=h*ppu/2;return [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([a,b])=>[cx+a*ca-b*sa,cy+a*sa+b*ca]);};
 const toScreen=v=>{const q=v.clone().project(cam);return {x:(q.x+1)*P.width/2,y:(1-q.y)*P.height/2};},out={};FX.frame++;const t=now();
 try{// 투사체: (−2,2) → (−1.6,1.7) 로 움직임
  const v={x:.4,y:-.3},ang=P.screenVector(Math.atan2(v.y,v.x)),o1={kind:'projectile',id:'r1431qa:p',x:c0.x-2,y:c0.y+2},o2={...o1,x:o1.x+v.x,y:o1.y+v.y};
  track(o1,t);FX.frame++;const pts=quadAt(o2.x,o2.y,.8,1.2,.4,ang),row=syncOne(r,mk(o2,pts,'r1431qa:p'),'projectile','r1431qa:p',1,t);row.qa=true;row.mesh.updateMatrixWorld(true);
  const pp=row.mesh.geometry.attributes.position,a=toScreen(new T.Vector3(pp.getX(0),pp.getY(0),pp.getZ(0)).applyMatrix4(row.mesh.matrixWorld)),b=toScreen(new T.Vector3(pp.getX(1),pp.getY(1),pp.getZ(1)).applyMatrix4(row.mesh.matrixWorld)),got=Math.atan2(b.y-a.y,b.x-a.x),want=velAngle(v.x,v.y,projCam(r),o2.x,o2.y);
  let d=got-want;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;const dir=new T.Vector3(0,0,1).applyQuaternion(cam.quaternion),pos=row.mesh.position.clone().addScaledVector(dir,-.2);
  out.projectile={rollErr:Math.abs(d),roll:row.roll,posErr:Math.hypot(pos.x-o2.x,pos.y-.8/(Math.sqrt(3)/2),pos.z-o2.y),trail:FX.tracks.get('r1431qa:p').hist.length,screenAngle:got,velAngle:want};
  // 바닥
  const gp=[[c0.x+1,c0.y+1],[c0.x+3,c0.y+1],[c0.x+3,c0.y+3],[c0.x+1,c0.y+3]].map(([x,y])=>{const s=P.worldToScreen(x,y,0);return [s.x,s.y];}),rg=syncOne(r,mk({kind:'hazard',id:'r1431qa:g',x:c0.x+2,y:c0.y+2,groundAligned:true},gp,'r1431qa:g'),'ground','r1431qa:g',1,t);rg.qa=true;
  const ys=[];const pa=rg.mesh.geometry.attributes.position;for(let i=0;i<4;i++)ys.push(pa.getY(i));out.ground={flat:ys.every(y=>y===ys[0]),y:ys[0],x0:pa.getX(0),z0:pa.getZ(0)};
  // 공중: 2×1.5 m, 주인 (3,−2), 1 m 위
  const ap=quadAt(c0.x+3,c0.y-2,1,2,1.5,0),ra=syncOne(r,mk({kind:'effect',id:'r1431qa:a',x:c0.x+3,y:c0.y-2},ap,'r1431qa:a'),'air','r1431qa:a',1,t);ra.qa=true;ra.mesh.updateMatrixWorld(true);
  const sv=[];const aa=ra.mesh.geometry.attributes.position;for(let i=0;i<4;i++)sv.push(toScreen(new T.Vector3(aa.getX(i),aa.getY(i),aa.getZ(i)).applyMatrix4(ra.mesh.matrixWorld)));
  const xs=sv.map(q=>q.x),yy=sv.map(q=>q.y),n=new T.Vector3(0,0,1).applyQuaternion(ra.mesh.quaternion);
  out.air={facing:n.dot(dir),screenW:Math.max(...xs)-Math.min(...xs),screenH:Math.max(...yy)-Math.min(...yy),wantW:2*ppu,wantH:1.5*ppu,centreErr:Math.hypot((xs[0]+xs[2])/2-(ap[0][0]+ap[2][0])/2,(yy[0]+yy[2])/2-(ap[0][1]+ap[2][1])/2),w:ra.plane.w,h:ra.plane.h};
  out.fade={quarter:ra.fade,at0:nearFade(0),at15:nearFade(1.5),at25:nearFade(2.5),at35:nearFade(3.5),camDist:camDistance({x:cam.position.x,y:cam.position.y,z:cam.position.z},{x:ra.world.x,y:ra.world.h,z:ra.world.y})};
 }catch(e){fail(e);out.error=String(e&&e.message||e);}
 for(const k of ['r1431qa:p','r1431qa:g','r1431qa:a']){const row=FX.rows.get(k);if(row)dropRow(row);}FX.tracks.delete('r1431qa:p');return out;}
// 검사용: 지금 층 보스를 엔진 처치 길(killEnemy)로 바로 잡는다 — 초당 6% 체력 상한(무한생존 것)을 이 한 번만 푼다. 실제 플레이는 상한 그대로.
function qaClear(){if(!here()||!S.boss)return false;const e=S.boss;try{const v=+e.hp;Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:0});killEnemy(e);return e.deadRecorded===true;}catch(err){fail(err);return false;}}
function state(){return {active:!!(S&&S.active),floor:S?S.floor:0,cycle:S?S.cycle:0,phase:S?S.phase:'idle',boss:stage&&stage.towerInfoR1431?stage.towerInfoR1431.entry.name:null,bossKey:stage&&stage.towerInfoR1431?stage.towerInfoR1431.entry.key:null,zone:stage?stage.id:null,
 room:roomOf(S?S.floor:1).id,roomTemp:roomOf(S?S.floor:1).temp||R.source!=='glb',wing:!!wingApi,doorOpen:!!(stage&&stage.exploration.towerR1431.doorOpen),mode:stage&&stage.tower2dR1431===true?'2d':'3d',atlas:atlasOf(S?S.cycle:0),n:rosterCache?rosterCache.length:0,best:S?S.best:0,here:here()};}
function inspect(){return {revision:REV,stats:{...stats},errors:stats.errors,lastError,room:{source:R.source,meshes:R.meshes,steleText:R.steleText,doorAngle:R.doorAngle,atlas:R.atlas,theme:R.theme,viewHidden:R.viewHidden,swapped:R.swapped,temp:R.source!=='glb'||roomOf(S?S.floor:1).temp},fx:{...FX.st,on:FX.on},
 released:{...released,pending:pending.length},boss3d:bossGroups().some(g=>g.visible),cam:{...CAM},installed,assets:assetState?{glb:assetState.glb,layout:!!assetState.layout}:null};}
window.__STORYWORLD_TOWER_R1431__=Object.freeze({revision:REV,enter,advance,exit,state,inspect,unlocked,wing:()=>({registered:wingReg,inside:!!wingApi}),rooms:()=>ROOMS.map(r=>({id:r.id,floors:[...r.floors],name:r.name,temp:r.temp})),roster:()=>roster().map(r=>({...r})),here,qaProbe,qaClear,
 qaForce2d:v=>{force2d=!!v;evalMode();return force2d;},setCamera:o=>{if(o&&typeof o==='object'){if('distance'in o)CAM.distance=o.distance==null?null:+o.distance;if(fin(+o.near))CAM.near=+o.near;if(fin(+o.span)&&+o.span>0)CAM.span=+o.span;}return {...CAM};},setFx:v=>{FX.on=!!v;if(!FX.on)clearFx();return FX.on;},
 pure:Object.freeze({ROOMS,roomOf,assetsOf,viewRole,GLB_GAIN,SPEC,NEAR,FADE_SPAN,TRAIL_N,TRAIL_ALPHA,ATLAS_TINT,modules,collisionOf,collisionFromLayout,buildLayout,doorTrigger,nearFade,camDistance,heroFxOffset,classify,uvOf,planeOf,groundQuad,velAngle,projectileRoll,cycleOf,bossIndexOf,scaleOf,atlasOf,rosterOf,releaseTree,dropCommand,exactName,baseName})});
})();
