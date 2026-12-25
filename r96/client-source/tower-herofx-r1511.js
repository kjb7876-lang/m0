// R1511 무한의 탑 완전 3D 영웅 공격·기술 이펙트 = 프레임 애니메이션 시트(사용자 2026-12-20 "무한의탑 3d 스킬이펙트랑 공격이펙트등 개선적용").
//  개선 전: 기본 공격·Q·적중·원거리 탄은 영웅 한 장 그림(assets/vfx/heroes/<영웅>-a·q, 256²)을 키우고 흐리게만 했고(프레임 없음, 화면에서 거의 안 보임),
//  W·E·R·EGO 는 nightglass 절차적(코드) 3D 이펙트였다(기억사수 W 광선이 화면을 덮고, 환도 R 은 붉은 덩어리).
//  이 표는 동작마다 본편이 이미 쓰는 손그림 프레임 시트를 고른다(새 그림 없음, 읽기 전용 재사용):
//   · R292 영웅 버튼 띠(Dots 손그림, 사용자 승인 2026-11-04) — 384² 칸 가로 띠 8~12장. 환도 띠(흰·은)는 '흰 시트'로 영웅 색을 곱해 다른 영웅에도 쓴다.
//   · R1244 영웅 궤적 시트 slash-<영웅> — 512×128 칸 4열×3행 12장(영웅 고유 색). 원거리 탄은 꽉 찬 궤적 칸(4~7)을 반복.
//  보스 쪽 E01~E18(아스트라 ④)은 이미 R1431·R1487 이 쓰므로 그대로 둔다.
//  알파는 탑 파일 fxAlpha(R1369·R1475: 시전 .666 상한, 적중 첫 .1초 .6 → .25, 몸 가림 자동 옅게)가 정한다. 렉: 영웅 한 명 시트 8장 안쪽, 판 하나 = 그리기 1회.
//  끄기: localStorage['storyworld.r1511.herofx']='off' → 예전(한 장 그림 + nightglass) 그대로.
(()=>{'use strict';
const W=typeof window!=='undefined'?window:globalThis;if(W.__STORYWORLD_TOWER_HEROFX_R1511__)return;
const fz=Object.freeze,fin=v=>typeof v==='number'&&Number.isFinite(v),KEY='storyworld.r1511.herofx';
const R292='assets/r292/fx/',R1244='assets/r1244/';
const strip=(file,n,dur,o)=>fz(Object.assign({url:R292+file,n,cols:n,dur,ax:1},o||{}));
const sig=(file,dur,o)=>fz(Object.assign({url:'assets/'+file+'.webp',n:24,cols:6,dur,ax:1,add:false,own:true},o||{}));
const trail=h=>fz({url:R1244+'slash-'+h+'.webp',n:12,cols:4,dur:.36,ax:4,from:4,to:8,add:!/^(lauren|persona)$/.test(h)});/* 어두운 보라·핏빛 궤적은 일반 합성 */
// 흰 시트(환도 R292 띠 — 흰·은빛이라 색 곱하기로 영웅 색이 됨). 고유 시트는 제 색 그대로.
const SHEETS=fz({
 whiteArc:strip('hwando/basic.webp',8,.3,{start:1}),      // 휘두름 호
 whiteX:strip('hwando/special.webp',10,.5,{start:2}),     // X 베기
 whiteRing:strip('hwando/w.webp',10,.55,{start:1}),       // 둘레 원 베기(바닥 판)
 whiteDash:strip('hwando/e.webp',8,.4,{from:2,to:6}),  // 시작점→끝점 줄기
 whiteMulti:strip('hwando/r.webp',12,.8,{start:2}),       // 여러 갈래 베기
 neonA:strip('neon/basic.webp',8,.3),neonQ:strip('neon/special.webp',10,.55,{start:1}),
 seohaA:strip('seoha/basic.webp',8,.3),seohaE:strip('seoha/e.webp',8,.4),seohaW:strip('seoha/w.webp',10,.6),
 gunnerE:strip('gunner/e.webp',8,.4),gunnerR:strip('gunner/r.webp',12,.9),gunnerW:strip('gunner/w.webp',8,.5),
 trail_neon:trail('neon'),trail_seoha:trail('seoha'),trail_gunner:trail('gunner'),trail_hunter:trail('hunter'),trail_lauren:trail('lauren'),
 trail_michaela:trail('michaela'),trail_slayer:trail('slayer'),trail_persona:trail('persona'),
 // 심사 2차(6.93): 본편 영웅 기술 손그림 시트(Dots, 6열×4행 24칸, 제 색) — R·기억사수·슬레이어를 영웅마다 다른 모양으로
 hwFinale:sig('r590/hwando-r-finale-draw',.75,{start:1}),hwWind:sig('r590/hwando-q-wind-blade',.5,{add:true}),hwFlash:sig('r590/hwando-e-delayed-flash',.55,{start:3}),
 slCross:sig('r585/slayer-r-cross',.9,{start:3}),slBurst:sig('r585/slayer-burst-big',.6,{start:3}),slExec:sig('r587/slayer-exec',.6,{start:2}),slDash:sig('r585/slayer-e-dash',.5,{start:4}),slSpin:sig('r585/slayer-q-spin-front',.5,{start:2}),
 gnTracer:fz({url:'assets/r561/gunner-w-tracer.webp',n:24,cols:6,dur:.35,ax:4,add:true,own:true,start:3}),neChain:sig('r562/dots/neon-chain',.5,{start:2,add:true}),gnWImp:sig('r561/gunner-w-impact',.45,{add:true}),gnMuzzle:sig('r561/gunner-q-muzzle',.35,{start:4,add:true}),gnFlash:fz({url:'assets/r1600/gunner-flash.webp',n:8,cols:8,dur:.15,ax:1,add:true,own:true}),/* R1609: 등 뒤에서 본 총구 섬광 = gunner-q-muzzle 의 고리와 별빛을 가운데로 모은 것. 탑은 늘 등 뒤에서 보므로 앞으로 뻗는 불꽃 띠는 세로 막대로 눕는다 */gnQImp:sig('r561/gunner-q-impact',.5,{start:2,add:true}),
 neStrike:sig('r562/neon-lightning-strike',.7,{start:3,add:true}),
 seShatter:sig('r564/dots/seoha-timestop-shatter',.7),huBlast:sig('r535/dots/hunter-c-blast',.75,{start:3}),laBoom:sig('r946/lauren-boom',.7,{start:12,add:true}),
 miPillar:sig('r563/dots/michaela-grand-pillar',.8,{start:2,add:true}),peBurst:sig('r1198/persona-hl-burst',.7,{start:6,add:true})});
// 영웅 색(흰 시트에 곱함). 환도 = 먹+흰(은백), EGO = 언주+먹+흰, 페르소나 = 언주(사용자 고유색 결정).
const COLOR=fz({hwando:0xeef2fa,ego:0xf0644c,persona:0x9a2c68,seoha:0x8cc8ff,neon:0x34e6c4,michaela:0xffa6c8,lauren:0x8f62ff,hunter:0xff7a30,slayer:0xc4122e,gunner:0x3f8cff});/* 심사 1차: 바닥에 묻히지 않게 채도 올림 */
// R2061: EGO 는 언주(#cc3428)와 같은 색상을 바닥에 묻히지 않게 밝힌 값(예전 연보라 #b78ad0 은 라우렌 쪽 색이라 '언주+먹+흰'과 어긋났다).
//  환도에게 빌려 쓰는 기술 그림(hw…)은 언주가 밴 밝은 빛을 곱해 두 사람의 기술이 한 사람 것으로 보이지 않게 한다. 먹·흰 붓결은 그림 그대로 남는다.
const LENT=fz({ego:0xffa090});
const HEROES=Object.keys(COLOR);
const SIG_R=fz({hwando:'hwFinale',ego:'hwFinale',slayer:'slCross',gunner:'gunnerR',neon:'neStrike',seoha:'seShatter',hunter:'huBlast',lauren:'laBoom',michaela:'miPillar',persona:'peBurst'});
const colorOf=h=>COLOR[HEROES.includes(h)?h:'hwando'];
// 한 판: sheet, use(air=카메라 향함·swing=영웅 앞을 가로지르는 띠(옆 방향, 3인칭 뒤 시점에서 휘두름이 보이게)·axial=앞으로 뻗는 띠(진행 축은 세계 방향, 면은 카메라 쪽 — 원근으로 길이가 줄어듦)·shot=탄·ground=바닥 판), ink=밑에 먹 그림자 판(밝은 바닥에서도 읽힘), at(영웅 앞 m), y(높이 m), size(m, 시트 칸 세로 기준), base(알파 기본, 탑이 .666 로 자름), role, color(흰 시트만)
function E(sheet,use,o,h){const x=Object.assign({sheet,use,at:0,y:1.2,size:2,base:.95,role:'air',grow:0},o||{});if(/^white/.test(sheet)){x.color=colorOf(h);if(x.add==null)x.add=false;/* 흰 시트는 일반 합성 — 가산이면 밝은 바닥에서 영웅 색이 흰색으로 날아감(심사 1차) */}else{if(!x.tint&&LENT[h]&&/^hw/.test(sheet))x.tint=LENT[h];if(!x.tint)delete x.color;else x.color=x.tint;}return fz(x);}
// 심사 1차(6.29) 반영: 동작마다 실루엣을 다르게(A 가로 호·Q 목표 X·W 돌진 줄기/관통 광선+착탄 고리·E 둘레 원/부채 세 줄기·R 목표 여러 갈래+바닥 폭발),
//  크기 단계 A<Q<W<E<R, Q·W·R 은 발밑 시전 고리, 착탄 판은 목표(보스) 자리(tgt).
function plan(h0,kind){const h=HEROES.includes(h0)?h0:'hwando',tr=SHEETS['trail_'+h]?'trail_'+h:null,ranged=kind==='ranged',ink={ink:true},muz=h==='gunner'?{muz:true}:null;/* 총에서 뻗는 띠: 새 몸이면 3D 총구에서 시작(lay), 총구를 모르면 at·y·side */
 const flash=size=>E('gnFlash','air',{muz:true,depth:true/* 몸 너머의 빛은 몸에 가린다 */,at:.9,y:1.2,size,base:1},h);
 const P={},cast=E('whiteRing','ground',{size:2.6,base:.75},h);
 // 기본 공격: 근접 = 영웅 앞을 가로지르는 호(+고유 궤적), 원거리 = 총구에서 앞으로 뻗는 섬광
 if(!ranged){P.a=[h==='neon'?E('neonA','swing',{at:1.3,y:1.35,size:5},h):E('whiteArc','swing',{at:1.3,y:1.35,size:h==='slayer'?5.2:h==='hwando'||h==='ego'?5:4.4,...ink},h)];if(tr&&h!=='neon')P.a.push(E(tr,'swing',{at:1.4,y:1.4,size:1,base:.85},h));}
 else P.a=[...(h==='gunner'?[flash(1.45)]:[]),h==='seoha'?E('seohaA','axial',{at:.3,y:1.3,size:2.4},h):h==='neon'?E('neonA','axial',{at:.2,y:1.3,size:2.4},h):tr?E(tr,'axial',{at:.3,y:1.3,size:.62,base:.95,...muz},h):E('whiteDash','axial',{at:.3,y:1.3,size:2,...ink},h),...(h==='hunter'||h==='gunner'?[]:[E('whiteArc','air',{at:.7,y:1.35,size:1.3,base:.9},h)])];/* R1605: 활은 베지 않는다 → 몸 앞 칼자국(호·X) 없이 화살 궤적만. R1609: 총도 같다 */
 // 원거리 탄(반복 궤적, 진행 방향 판)
 P.shot=[tr?E(tr,'shot',{size:.5,base:.95,loop:true},h):E('whiteDash','shot',{size:1.3,base:.95,loop:true},h)];
 // Q 고유기: 목표 자리 X 베기(근접 크게, 원거리 작게) + 시전 고리
 P.q=[ranged?(h==='gunner'?E('gnQImp','air',{tgt:true,y:1.5,size:4.2},h):E('whiteX','air',{tgt:true,y:1.5,size:3.4,...ink},h)):h==='slayer'?E('slExec','air',{tgt:true,y:2.6,size:6.4},h):h==='hwando'||h==='ego'?E('hwWind','swing',{at:2.3,y:1.3,size:4.6},h):h==='neon'?E('neonQ','axial',{at:.3,y:1.25,size:5},h):E('whiteX','air',{tgt:true,y:1.5,size:4.6,...ink},h),...(h==='slayer'?[E('slSpin','swing',{at:1.4,y:1.1,size:5},h)]:[]),...(h==='gunner'?[E('gnTracer','axial',{at:.3,y:1.2,size:3.4,side:.55,muz:true},h),E('gnTracer','axial',{at:.3,y:1.35,size:3.2,side:.35,yawOff:4,muz:true},h)]:[]),cast];
 // W: 근접 돌진 베기(줄기) / 원거리 관통 광선 + 목표 착탄 고리
 if(!ranged)P.w=[h==='seoha'?E('seohaE','axial',{at:.2,y:1,size:4.2},h):E('whiteDash','axial',{at:.2,y:1.05,size:h==='neon'?5.6:5,...ink},h),...(tr&&h!=='seoha'?[E(tr,'axial',{at:.3,y:1.1,size:h==='neon'?1.7:1.4,base:.9},h)]:[]),...(h==='slayer'?[E('slDash','swing',{at:1.8,y:1,size:4.2},h)]:[]),cast];
 else P.w=[h==='gunner'?E('gunnerE','axial',{at:.3,y:1.3,size:4.8,muz:true},h):E('whiteDash','axial',{at:.3,y:1.3,size:4.6,...ink},h),h==='gunner'?E('gnWImp','air',{tgt:true,y:1.5,size:3.8},h):E('whiteRing','air',{tgt:true,y:1.5,size:3.6,...ink},h),...(h==='gunner'?[-18,0,18].map(d=>E('trail_gunner','axial',{at:.4,y:1.2,size:1.3,yawOff:d,side:.45,muz:true},h)):[]),cast];
 // E: 근접 회전 베기(바닥 둘레 원) / 원거리 부채꼴 연사(세 줄기 + 총구 X)
 if(!ranged)P.e=[h==='seoha'?E('seohaW','ground',{size:6.2},h):h==='gunner'?E('gunnerW','ground',{size:6.2},h):E('whiteRing','ground',{size:6.4,...ink},h),...(h==='slayer'?[E('slBurst','air',{y:1.55,size:4.4},h)]:h==='hwando'||h==='ego'?[E('hwFlash','swing',{at:1.4,y:1.1,size:6},h)]:h==='neon'?[E('neChain','swing',{at:1.2,y:1,size:6.4},h)]:[])];
 else P.e=h==='gunner'?[E('gunnerW','air',{tgt:true,y:1.7,size:5.8},h),E('gnMuzzle','axial',{at:.25,y:1.25,size:1.7,side:.45,muz:true},h)]:[...(h==='hunter'?[]:[E('whiteX','air',{at:.9,y:1.3,size:2.2,...ink},h)]),...[-24,0,24].map(d=>tr?E(tr,'axial',{at:.4,y:1.3,size:.75,yawOff:d},h):E('whiteDash','axial',{at:.4,y:1.3,size:2.6,yawOff:d},h))];
 // R: 근접 지면 파동 = 목표 자리 여러 갈래 베기 + 바닥 폭발 고리 / 원거리 낙하 폭격 = 겨눈 자리 고리 + 폭발
 // R(심사 2차): 영웅 고유 큰 판(목표·겨눈 자리, 바닥에 붙여 세움; 환도 = 앞으로 뻗는 발도) + 바닥 고리 + 시전 고리. 머리 높이 가로 줄(whiteMulti) 없앰
 const sr=SIG_R[h],sz=ranged?6.4:sr==='slCross'?6.4:7.2,big=sr==='hwFinale'?E(sr,'swing',{at:2.6,y:1.15,size:8.2,ink:true},h):sr==='gunnerR'?E(sr,'air',{aim:true,y:1.6,size:6.4,start:5},h):E(sr,'air',{[ranged?'aim':'tgt']:true,y:sz*(sr==='slCross'?.36:.42),size:sz},h);/* 기억사수 = 본편 R292 푸른 폭격 띠(회색 연기 시트는 심사 5차에서 뭉친 덩어리로 읽힘) */
 P.r=[...(sr==='slCross'?[]:[E(h==='seoha'?'seohaW':'whiteRing','ground',{[ranged?'aim':'tgt']:true,size:ranged?6:7.4,base:.85,...ink},h)]),big,/* 11절: 십자가 둘레 고리 금지 → 슬레이어 R 은 바닥 고리 없이 */...(h==='gunner'?[E('gnQImp','air',{aim:true,y:1.6,size:4.4},h)]:[]),...(sr==='slCross'?[]:[cast])];
 P.rainHit=[h==='gunner'?E('gnWImp','air',{y:1,size:3},h):E('whiteX','ground',{size:3.4,base:.85,...ink},h)];
 // EGO 해방: 여러 갈래 베기 + 바닥 둘레 원(가장 큼)
 P.ego=[E('hwFinale','swing',{at:1.6,y:1.2,size:9},h),E('peBurst','air',{tgt:true,y:2.6,size:6.4},h),E('whiteRing','ground',{size:9,base:.85,...ink},h)];
 // 총구 섬광: 총에서 나가는 기술(Q·W·E)이 저마다의 판과 함께 쓴다
 if(h==='gunner')P.flash=[flash(1.7)];
 // 적중(보스 몸 앞): 영웅 색 작은 호, 역할 hit(첫 .1초 .6 → .25), 섬광이라 가산
 P.hit=[h==='neon'?E('neonA','air',{size:1.9,role:'hit',base:1},h):E('whiteArc','air',{size:2.1,role:'hit',base:1,add:true},h)];
 for(const k of Object.keys(P))P[k]=fz(P[k]);return fz(P);}
// 프레임: 한 번 재생 = 0→n-1(dur 동안), 반복 = [from,to) 를 fps 로
function frame(def,age,loop,st){const n=def.n|0;if(!(n>0))return 0;const a=fin(age)&&age>0?age:0;
 if(loop||def.loop){const f0=fin(def.from)?def.from:0,f1=fin(def.to)?def.to:n,len=Math.max(1,f1-f0),fps=fin(def.fps)?def.fps:16;return f0+(Math.floor(a*fps)%len);}
 if(!(def.dur>0))return 0;const s0=Math.max(0,Math.min(n-1,(fin(st)?st:def.start)|0));/* start = 빈 첫 칸 건너뛰기(3D 에선 첫 .1초에 보여야 읽힘) */return Math.max(s0,Math.min(n-1,s0+Math.floor(a/def.dur*(n-s0))));}
// 칸 uv: offset(왼쪽 아래 기준, 텍스처 flipY) + repeat
function uv(def,f){const cols=def.cols,rows=Math.ceil(def.n/cols),c=f%cols,r=Math.floor(f/cols);return {ox:c/cols,oy:1-(r+1)/rows,rx:1/cols,ry:1/rows};}
function on(){try{return W.localStorage&&W.localStorage.getItem(KEY)==='off'?false:true;}catch(_){return true;}}
function sheetsFor(h){const s=new Set();for(const kind of ['melee','ranged'])for(const L of Object.values(plan(h,kind)))for(const x of L)s.add(x.sheet);return [...s];}
// 앞으로 뻗는 띠(가로 sz×ax)의 가운데 자리. 띠 왼쪽 14% 가 시작점(R292 origin 48~60/384): 총구 mz 를 알면 거기, 모르면 영웅 자리 b 에서 앞으로 at, 옆으로 side(보스가 카메라 줄 위에 있어도 띠가 납작해지지 않게)
function lay(p,sz,ax,b,dx,dz,mz){const o=mz||b,off=(mz?0:p.at)+sz*ax*.36,s=mz?0:p.side||0;return {x:o.x+dx*off+dz*s,z:o.z+dz*off-dx*s};}
const pure=fz({SHEETS,COLOR,plan,frame,uv,colorOf,sheetsFor,lay});
W.__STORYWORLD_TOWER_HEROFX_R1511__=fz({rev:'R1511-herofx-3',pure,on,KEY});
})();
