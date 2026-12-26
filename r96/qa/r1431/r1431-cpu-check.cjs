// R1431 무한의 탑 완전 3D 보스방 CPU 검사(사용자 2026-12-07 "3d 보스방은 모든게 3d화", "투사체와 이펙트는 시점따라 화면에 맞게 계산", "이펙트가 조금 멀리서부터 보이면").
//  실제 오버레이(tower-3d-r1431.js·mob3d-master-r1396.js)와 실제 엔진 묶음(dist/phase1.js 의 explorationBlocked·Projection)을 vm 에서 돌린다.
//  보는 것: ① 방 규격(24×24 m·4 m 격자·벽 6 m·카메라 쪽 난간 1 m·결투단 12 m·기둥 4·비석) ② 충돌(결투 공간 16×16 m 비어 있음·벽 막힘·문 열림)
//   ③ 탑 방 = 3D 고정(설정 꺼짐·자동 검사 legacy 에서도), 무한생존·사몽은 그대로 2D, GPU 대체(tower2dR1431)면 2D ④ 가까운 거리 흐리기 0/1.5/2.5/3.5 m
//   ⑤ 이펙트 3분류·판 크기(미터)·투사체 방향 = 속도 ⑥ 주기 수치 k=0·1·20 ⑦ 층 넘길 때 GPU 자원 풀기 ⑧ 렌더 감싸기 표식 물려받기 ⑨ 빌드 연결 5곳 ⑮ 전투 이펙트 시트(R1431d).
//  GPU·실기기·실제 플레이는 여기서 보지 않는다(미검증).
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const F='tower-3d-r1431.js';
ok(fs.existsSync(CS+F),'오버레이 있음');
const src=fs.readFileSync(CS+F,'utf8');
ok(fs.existsSync(RT+F)&&fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');

// ── 실제 엔진 묶음 ──
const engWin={};engWin.window=engWin;vm.runInNewContext(fs.readFileSync(RT+'dist/phase1.js','utf8'),{window:engWin,globalThis:engWin,console,performance:{now:()=>0},document:{createElement:()=>({getContext:()=>null,style:{}})}});
const SP=engWin.StoryPhase1;ok(typeof SP.explorationBlocked==='function'&&typeof SP.Projection==='function','엔진 판정·투영 읽음');

// ── 오버레이 읽기(엔진 전역 없이도 죽지 않아야 한다) ──
function loadTower({marker=true,extra={},search='',pre=null}={}){const win={};win.window=win;const calls=[];if(pre)pre(win);
 class ThreeRenderer{render(frame){calls.push(frame);return 'base';}}
 if(marker){ThreeRenderer.prototype.render.__r1410=true;ThreeRenderer.prototype.render.__r1312=true;}
 win.StoryPhase1={ThreeRenderer};
 const ctx=Object.assign({window:win,navigator:{webdriver:false},location:{search},localStorage:{getItem:()=>null,setItem(){}},console,performance:{now:()=>0},requestAnimationFrame:()=>0,setInterval:()=>0,setTimeout:()=>0,
  document:{getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),baseURI:'http://x/',head:null,documentElement:null}},extra);
 vm.runInNewContext(src,ctx);return {A:win.__STORYWORLD_TOWER_R1431__,win,ThreeRenderer,calls,ctx};}
const {A,ThreeRenderer,calls}=loadTower();const collisionOf0=35;/* 2차 손질 전 임시판 충돌 상자 수 */
ok(A&&/R1431/.test(A.revision),'API 있음');
for(const k of ['enter','advance','exit','state','inspect'])ok(typeof A[k]==='function','API '+k);
const P=A.pure;ok(P&&typeof P==='object','순수 계산 묶음');
ok(A.state().active===false,'처음엔 꺼져 있음');

// ① 방 규격
{const S=P.SPEC;ok(S.size===24&&S.grid===4&&S.wallH===6&&S.railH===1&&S.wallT===.4&&S.daisR===6&&S.duel===16&&S.steleH===1.6&&S.pillarH===6,'규격 상수(24 m·4 m·6 m·1 m·0.4 m·단 반지름 6 m·결투 16 m)');
 const M=P.modules();ok(Array.isArray(M)&&M.length>40,'모듈 '+M.length+'개');
 const by=t=>M.filter(m=>m.type===t);
 ok(by('floor').length===36,'바닥판 6×6=36');
 ok(by('floor').every(m=>m.w===4&&m.d===4),'바닥판 4×4 m');
 {const xs=by('floor').map(m=>m.x),zs=by('floor').map(m=>m.z);ok(Math.min(...xs)-2===-12&&Math.max(...xs)+2===12&&Math.min(...zs)-2===-12&&Math.max(...zs)+2===12,'바닥 전체 24×24 m');}
 ok(by('dais').length===1&&by('dais')[0].r===6&&by('dais')[0].x===0&&by('dais')[0].z===0,'가운데 결투단 지름 12 m');
 ok(by('pillar').length===4&&by('pillar').every(m=>m.h===6),'기둥 4개 6 m');
 ok(by('stele').length===1&&by('stele')[0].h===1.6,'층수 비석 1.6 m');
 ok(by('chain').length===2,'실·쇠사슬 2묶음');
 ok(by('leaf').length===2&&by('leaf').every(m=>/^D02_leaf_[LR]$/.test(m.name)),'봉인문 문짝 2장(따로 메시)');
 const walls=by('wall'),rails=by('rail');
 ok(walls.length>0&&walls.every(m=>m.h===6),'높은 벽 6 m');ok(rails.length>0&&rails.every(m=>m.h===1),'난간 1 m');
 // 게임 카메라는 +x+z 대각선(남·동)에서 본다 → 기본은 남·동이 난간, 북·서가 6 m 벽
 ok(walls.every(m=>m.side==='N'||m.side==='W')&&rails.every(m=>m.side==='S'||m.side==='E'),'카메라 쪽(남·동)은 난간, 북·서는 6 m 벽');
 // 요청서 그대로(카메라가 +Z 정면)로도 만들 수 있다: 남만 난간
 {const M2=P.modules({low:['S']});ok(M2.filter(m=>m.type==='rail').every(m=>m.side==='S')&&M2.filter(m=>m.type==='wall').some(m=>m.side==='E'),'low=[S] 면 남쪽만 난간(요청서 배치)');}
 ok(M.every(m=>m.tempR1431===true),'모든 모듈에 임시판 표시');
 ok(M.filter(m=>m.collide).every(m=>['wall','rail','corner','pillar','stele','door'].includes(m.type)),'충돌은 벽·기둥·비석(·닫힌 문)만');
 // 결투 공간(가운데 16×16)에는 충돌 모듈이 없다
 const C=P.collisionOf(M);ok(C.length>=10,'충돌 상자 '+C.length);
 ok(C.every(b=>!(b.min[0]<8&&b.max[0]>-8&&b.min[1]<8&&b.max[1]>-8)),'결투 공간에 충돌 상자 없음');
 ok(C.every(b=>b.min[0]>=-12-1e-9&&b.max[0]<=12+1e-9&&b.min[1]>=-12-1e-9&&b.max[1]<=12+1e-9),'충돌 상자는 방 안(24×24)');
}
// Dots layout.json(도착 전 가정 형식) → 같은 충돌 상자
{const J={modules:[{name:'W01_n0',x:-10,z:-11.8,rotY:0,collision:{min:[-12,0,-12],max:[-8,6,-11.6]}},{name:'P01_a',x:10,z:10,rotY:0,collision:{min:[9.4,9.4],max:[10.6,10.6]}},{name:'F01a_0',x:0,z:0,rotY:0,collision:null},{name:'P03_a',x:1,z:1}]};
 const C=P.collisionFromLayout(J);ok(C.length===2,'충돌 있는 모듈만');ok(C[0].min[0]===-12&&C[0].min[1]===-12&&C[0].max[0]===-8&&near(C[0].max[1],-11.6)&&C[0].h===6,'3성분 min/max(x,y,z) → 바닥 상자+높이');
 ok(C[1].min[0]===9.4&&C[1].max[1]===10.6,'2성분 min/max(x,z)');ok(P.collisionFromLayout(null).length===0&&P.collisionFromLayout({}).length===0,'빈 입력');}

// ② 지형(엔진 판정 그대로)
const host={version:'v',bounds:[0,0,100,104],surface:{a:1},voidCover:{tint:'#000',opacity:1},worldR74:{mode:'outdoor',style:'stone-garden'}};
const L=P.buildLayout('last301',host,P.collisionOf(P.modules()));
{const T=L.towerR1431;ok(T&&T.centre.x===50&&T.centre.y===52,'방 중심 = 지역 한가운데');
 ok(L.floorCells.length===576,'바닥 칸 24×24=576');ok(L.floorRects.length===1&&L.floorRects[0].width===24&&L.floorRects[0].depth===24&&L.floorRects[0].x===38&&L.floorRects[0].y===40,'바닥 사각형 24×24');
 ok(L.type==='r1431-tower'&&L.expanded===true&&!L.survivalR600,'탑 지형 표시(무한생존 표시 없음)');
 ok(L.walls.length>=10&&L.walls.every(w=>Number.isFinite(w.x+w.y+w.width+w.depth+w.height)&&w.towerR1431===true),'벽 목록');
 const B=(x,y,r=.3)=>SP.explorationBlocked(L,x,y,r);
 let free=0,tot=0;for(let x=-8;x<=8;x+=.5)for(let z=-8;z<=8;z+=.5){tot++;if(!B(50+x,52+z))free++;}
 ok(free===tot&&tot===1089,'결투 공간 16×16 m 전부 걸을 수 있음 '+free+'/'+tot);
 ok(B(50,52-11.9)&&B(50-11.9,52)&&B(50+11.9,52)&&B(50,52+11.9),'네 벽 막힘');
 ok(B(50,52-13)&&B(50+13,52)&&B(50,52+13),'방 밖 막힘');
 ok(B(50+10,52+10)&&B(50-10,52-10),'기둥 막힘');ok(!B(50+10,52),'기둥 사이 통로는 열림');
 ok(B(50,52-11.5,.3),'봉인문 닫힘: 북쪽 문 자리 막힘');
 const L2=P.buildLayout('last301',host,P.collisionOf(P.modules()),{doorOpen:true});
 ok(L2!==L,'문이 열리면 새 지형 객체(엔진 색인 캐시가 객체별)');ok(!SP.explorationBlocked(L2,50,52-11.5,.3),'봉인문 열림: 문 자리 통과');ok(SP.explorationBlocked(L2,50+3,52-11.8,.3),'문 옆 벽은 그대로');
 ok(P.doorTrigger(L2,50,52-11.4)===true&&P.doorTrigger(L2,50,52)===false&&P.doorTrigger(L,50,52-11.4)===false,'문 안쪽에 서면 다음 층(열렸을 때만)');
 ok(Math.abs(L.entry.x-50)<1e-9&&L.entry.y>52+4&&L.entry.y<52+9&&!B(L.entry.x,L.entry.y),'들어오는 자리 = 남쪽, 결투 공간 안');
 // 경계: 작은 지역 한계(87×113)에서도 방이 한계 안
 const Ls=P.buildLayout('cult04',{bounds:[0,0,87,113]},P.collisionOf(P.modules()));const A2=Ls.towerR1431.arena;ok(A2.x0>=0&&A2.y0>=0&&A2.x1<=87&&A2.y1<=113&&A2.x1-A2.x0===24,'작은 지역에서도 한계 안');
 ok(P.buildLayout('x',null,[]).floorCells.length===576,'주인 지형 없어도 만든다(기본 한계)');
}

// ③ 3D 판정: 탑 방은 3D 고정, 무한생존·사몽은 그대로
function loadDim({webdriver=false,search='',zone='last301',layer='STORY',ls=webdriver?{}:{'storyworld.r1396.mob3d':'off'}/* R2920: 고른 적 없으면 3D 라, 따로 적지 않으면 2D 를 고른 사람 */,extra={}}={}){
 const win={};const store=Object.assign({},ls);const room=Object.assign({id:zone,layer},extra);
 const ctx={window:win,navigator:{webdriver},location:{search},localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},room,console};win.window=win;
 for(const f of ['mob-3d-zone-r1326.js','mob-dim-rule-r1385.js','mob-scope-r1389.js','mob3d-master-r1396.js'])vm.runInNewContext(fs.readFileSync(CS+f,'utf8'),ctx);
 return {D:win.__STORYWORLD_MOB_DIM_R1385__,M:win.__STORYWORLD_MOB3D_MASTER_R1396__,room};}
const BOSS3D=[['r1410','fallenKnight'],['r1410','greatGatekeeper02'],['r1338','balrog'],['r1382','lucifer'],['r1343','leviathan'],['r1315','glutton'],['r1322c','seoyun'],['r1330','mammon']];
{const {D,M}=loadDim({extra:{towerR1431:true}});ok(M.mode()==='off','설정은 꺼짐');
 for(const [t,k] of BOSS3D)ok(D.use(t,k,false)===true&&D.active(t,false)===true,'탑 방: 설정 꺼져도 3D '+t+':'+k);
 ok(D.use('r1322c','sirenMor',true)===false&&D.use('r1322c','cyborgChairman',true)===false,'탑 방에서도 3D 문턱 밖(2D 보류) 보스는 2D');
 ok(D.use('r1316','__none__',true)===false,'표 밖은 2D');}
{const {D,M}=loadDim({webdriver:true,extra:{towerR1431:true}});ok(M.mode()==='legacy','자동 검사 legacy');for(const [t,k] of BOSS3D)ok(D.use(t,k,false)===true&&D.active(t,false)===true,'탑 방: legacy 에서도 3D '+t+':'+k);}
{const {D}=loadDim({search:'?mob3d96=0',extra:{towerR1431:true}});ok(D.use('r1410','fallenKnight',false)===true,'탑 방: 주소로 꺼도 3D 고정');}
{const {D}=loadDim({extra:{towerR1431:true,tower2dR1431:true}});for(const [t,k] of BOSS3D)ok(D.use(t,k,true)===false&&D.active(t,true)===false,'탑 방 GPU 대체(저사양·문맥 잃음): 2D '+t+':'+k);}
{const {D}=loadDim({extra:{towerR1431:true,tower2dR1431:true},ls:{'storyworld.r1396.mob3d':'on'}});ok(D.use('r1410','fallenKnight',false)===false,'GPU 대체는 설정이 켜져 있어도 2D');}
// 회귀: 탑이 아닌 방은 예전 그대로
{const {D}=loadDim();for(const [t,k] of BOSS3D)ok(D.use(t,k,true)===false,'회귀: 보통 방 끄면 2D '+t+':'+k);}
{const {D,M}=loadDim({ls:{}});ok(M.mode()==='on','고른 적 없으면 켬(R2920)');for(const [t,k] of BOSS3D)ok(D.use(t,k,false)===true,'보통 방 고른 적 없음 3D '+t+':'+k);}
// R1781(사용자 2026-12-23 "무한생존모드에서도 3d하면 몹다 3d나오게"): 무한생존 방은 설정을 따른다
{const {D}=loadDim({extra:{survivalR600:true},ls:{'storyworld.r1396.mob3d':'on'}});for(const [t,k] of BOSS3D)ok(D.use(t,k,false)===true&&D.active(t,false)===true,'무한생존 방: 켜면 3D '+t+':'+k);}
{const {D}=loadDim({extra:{survivalR600:true}});for(const [t,k] of BOSS3D)ok(D.use(t,k,true)===false&&D.active(t,true)===false,'회귀: 무한생존 방은 끄면 2D '+t+':'+k);}
{const {D}=loadDim({extra:{survivalR600:true,towerR1431:true}});ok(D.use('r1410','fallenKnight',true)===false,'경계: 무한생존 표시가 같이 있으면 2D(탑 방은 survivalR600 을 붙이지 않는다)');}
{const {D}=loadDim({layer:'SAMONG',extra:{towerR1431:true}});ok(D.use('r1410','fallenKnight',true)===false,'경계: 이야기 층 밖 2D');}
{const {D}=loadDim({extra:{towerR1431:1}});ok(D.use('r1410','fallenKnight',true)===false,'경계: towerR1431 은 정확히 true 일 때만');}
{const {D}=loadDim({zone:'ep1b03',ls:{'storyworld.r1396.mob3d':'on'}});ok(D.use('r1343','leviathan',false)===true&&D.use('r1316','trash',false)===true,'회귀: 설정 켬은 예전처럼 지정표 3D');}
{const {D}=loadDim({zone:'last302',extra:{towerR1431:true}});ok(D.use('r1410','fallenKnight',true)===false,'2D 지역 잠금은 탑 방에도 적용(그 지역 보스는 탑 명단에 없음)');}

// ④ 가까운 거리 흐리기
ok(P.nearFade(0)===0&&P.nearFade(1.5)===0,'0 m·1.5 m 는 안 보임');
ok(near(P.nearFade(2.5),.5),'2.5 m 는 절반');ok(P.nearFade(3.5)===1&&P.nearFade(100)===1,'3.5 m 부터 다 보임');
ok(P.nearFade(2)<P.nearFade(2.5)&&P.nearFade(2.5)<P.nearFade(3)&&P.nearFade(2)>0&&P.nearFade(3)<1,'사이는 부드럽게 늘어남');
ok(P.nearFade(1,.5,1)===.5*.5*(3-2*.5),'near·폭은 매개변수');ok(P.nearFade(NaN)===1&&P.nearFade(-1)===0,'경계: 값 없음=그대로, 음수=안 보임');
ok(P.NEAR===1.5&&P.FADE_SPAN===2,'기본 near 1.5 m·폭 2 m');
// 영웅 자신의 이펙트는 가까운 카메라에서 몸 앞 1 m
{const o=P.heroFxOffset(0,.5);ok(near(o.dx,1)&&near(o.dy,0),'카메라가 눈앞: 앞으로 1 m');const o2=P.heroFxOffset(Math.PI/2,.5);ok(near(o2.dx,0,1e-9)&&near(o2.dy,1),'바라보는 쪽으로');
 const far=P.heroFxOffset(0,100);ok(far.dx===0&&far.dy===0,'쿼터뷰(카메라 멂)는 밀지 않음 → 지금 2D 자리와 같음');}
// 카메라 거리
ok(near(P.camDistance({x:0,y:0,z:0},{x:3,y:4,z:0}),5),'카메라 거리');

// ⑤ 이펙트 3분류
{const img=(owner,extra={})=>Object.assign({kind:'image',owner,points:[[0,0],[10,0],[10,10],[0,10]],sourceRect:[0,0,10,10],imageSize:[10,10],style:{globalAlpha:1},clips:[]},extra);
 ok(P.classify(img({kind:'projectile',x:1,y:1}))==='projectile','투사체');
 ok(P.classify(img({kind:'effect',x:1,y:1,groundAligned:true}))==='ground'&&P.classify(img({kind:'hazard',x:1,y:1,groundAligned:true}))==='ground','바닥 이펙트(바닥에 눕힌 판)');
 ok(P.classify(img({kind:'effect',x:1,y:1}))==='air'&&P.classify(img({kind:'hazard',x:1,y:1,groundAligned:false}))==='air','공중 이펙트(빌보드)');
 for(const k of ['hero','enemy','ground','prop','contact','exits','objective','scene','npc'])ok(P.classify(img({kind:k,x:1,y:1}))===null,'몸·바닥·소품은 건드리지 않음 '+k);
 ok(P.classify({kind:'fill',owner:{kind:'effect'},paths:[]})===null&&P.classify({kind:'stroke',owner:{kind:'hazard',groundAligned:true},paths:[]})===null&&P.classify({kind:'text',owner:{kind:'effect'}})===null,'선·면·글자는 2D 그대로');
 ok(P.classify(img({kind:'effect',x:1,y:1},{clips:[{paths:[]}]}))===null,'자르기(clip)가 있는 그림은 2D 그대로');
 ok(P.classify(img({kind:'effect'}))==='air','주인 자리가 없으면 화면 가운데 기준(엔진과 같음)');
 ok(P.classify(null)===null&&P.classify({})===null&&P.classify(img({kind:'effect',x:1,y:1},{points:[[0,0]]}))===null,'경계: 빈 명령');
 // 판 크기(미터)·자리: 쿼터뷰에서 지금 2D 와 같은 크기
 const proj=new SP.Projection();proj.configure({width:960,height:540,zoom:.8,camX:50,camY:52,tile:34});
 const s=proj.worldToScreen(50,49,0),ppu=proj.pixelsPerUnit;
 const c=img({kind:'effect',x:50,y:49},{points:[[s.x-ppu,s.y-3*ppu],[s.x+ppu,s.y-3*ppu],[s.x+ppu,s.y-ppu],[s.x-ppu,s.y-ppu]],sourceRect:[64,0,64,64],imageSize:[256,128]});
 const pl=P.planeOf(c,proj);ok(near(pl.w,2)&&near(pl.h,2),'판 크기 2×2 m(화면 픽셀 ÷ pixelsPerUnit)');
 ok(near(pl.x,50)&&near(pl.y,49),'가로 치우침 없음 → 주인 자리');ok(near(pl.height,2/(Math.sqrt(3)/2),1e-6),'높이 = 화면 올림 ÷ (√3/2)');
 {const q=proj.worldToScreen(pl.x,pl.y,pl.height);ok(near(q.x,s.x,1e-6)&&near(q.y,s.y-2*ppu,1e-6),'판 중심을 다시 비추면 2D 그림 중심(쿼터뷰 보정)');}
 ok(pl.verts.length===4&&near(pl.verts[0][0],-1)&&near(pl.verts[0][1],1)&&near(pl.verts[2][0],1)&&near(pl.verts[2][1],-1),'판 꼭짓점(미터, 중심 기준, 위가 +)');
 ok(near(pl.uv[0][0],.25)&&near(pl.uv[0][1],1)&&near(pl.uv[2][0],.5)&&near(pl.uv[2][1],.5),'시트 칸 UV');
 // 가로로 치우친 그림: 화면 오른쪽 = 세계 (1,-1)/√2
 const c2=img({kind:'effect',x:50,y:49},{points:c.points.map(p=>[p[0]+ppu*Math.SQRT2,p[1]])});const pl2=P.planeOf(c2,proj);ok(near(pl2.x,51,1e-6)&&near(pl2.y,48,1e-6)&&near(pl2.height,pl.height,1e-6),'가로 치우침은 화면 오른쪽 축(세계 수평)으로');
 // 줌이 바뀌어도 미터 크기는 같다
 {const p2=new SP.Projection();p2.configure({width:960,height:540,zoom:1.6,camX:50,camY:52,tile:34});const s2=p2.worldToScreen(50,49,0),u=p2.pixelsPerUnit;const pz=P.planeOf(img({kind:'effect',x:50,y:49},{points:[[s2.x-u,s2.y-3*u],[s2.x+u,s2.y-3*u],[s2.x+u,s2.y-u],[s2.x-u,s2.y-u]]}),p2);ok(near(pz.w,2)&&near(pz.h,2),'줌 2배에서도 2×2 m');}
 // 바닥 판: 네 꼭짓점을 바닥으로
 const g0=[[50,50],[52,50],[52,52],[50,52]].map(([x,y])=>{const q=proj.worldToScreen(x,y,0);return [q.x,q.y];});
 const gq=P.groundQuad(img({kind:'hazard',x:51,y:51,groundAligned:true},{points:g0}),proj);ok(gq.length===4&&gq.every((p,i)=>near(p[0],[50,52,52,50][i],1e-6)&&near(p[1],[50,50,52,52][i],1e-6)),'바닥 판 꼭짓점 = 세계 바닥 좌표');
 // 투사체 방향 = 속도(화면에 비춘 진행 방향)
 for(let k=0;k<8;k++){const a=k*Math.PI/4,vx=Math.cos(a),vy=Math.sin(a);const got=P.velAngle(vx,vy,(x,y)=>proj.worldToScreen(x,y,0),50,50),want=proj.screenVector(a);
  ok(near(Math.cos(got),Math.cos(want),1e-9)&&near(Math.sin(got),Math.sin(want),1e-9),'투사체 화면 방향 = 엔진 screenVector '+k);
  ok(near(P.projectileRoll(vx,vy,(x,y)=>proj.worldToScreen(x,y,0),(x,y)=>proj.worldToScreen(x,y,0),50,50),0,1e-9),'쿼터뷰: 추가 회전 0(지금 2D 와 같음) '+k);}
 {const top=(x,y)=>({x:x*10,y:y*10});// 바로 위에서 보는 카메라
  const r=P.projectileRoll(1,0,(x,y)=>proj.worldToScreen(x,y,0),top,50,50);ok(near(r,0-proj.screenVector(0),1e-9),'다른 시점: 그 카메라에 비춘 진행 방향만큼 돌림');
  const r2=P.projectileRoll(0,1,(x,y)=>proj.worldToScreen(x,y,0),top,50,50);ok(near(Math.cos(r2),Math.cos(Math.PI/2-proj.screenVector(Math.PI/2)),1e-9),'다른 시점 ↓ 방향');}
 ok(P.projectileRoll(0,0,()=>({x:0,y:0}),()=>({x:0,y:0}),0,0)===0&&P.velAngle(0,0,()=>({x:0,y:0}),0,0)===null,'경계: 멈춘 투사체는 돌리지 않음');
 // 꼬리: 지나온 자리 몇 개(짧게), 알파는 몸 위 규칙(≤.3) 아래
 ok(P.TRAIL_N>=2&&P.TRAIL_N<=4&&P.TRAIL_ALPHA.length===P.TRAIL_N&&P.TRAIL_ALPHA.every((a,i,arr)=>a<=.3&&(i===0||a<arr[i-1])),'꼬리 '+P.TRAIL_N+'칸, 점점 옅게, ≤.3');
}

// ⑥ 층·주기 수치
{ok(P.cycleOf(1,25)===0&&P.cycleOf(25,25)===0&&P.cycleOf(26,25)===1&&P.cycleOf(51,25)===2,'주기 k=⌊(f−1)/N⌋');
 ok(P.bossIndexOf(1,25)===0&&P.bossIndexOf(25,25)===24&&P.bossIndexOf(26,25)===0,'층 f 보스 = 명단[(f−1) mod N]');
 ok(P.cycleOf(0,25)===0&&P.cycleOf(-3,25)===0&&P.cycleOf(1.9,25)===0&&P.bossIndexOf(0,25)===0&&P.cycleOf(5,0)===0,'경계: 0·음수·소수·빈 명단');
 const s0=P.scaleOf(0),s1=P.scaleOf(1),s20=P.scaleOf(20),s21=P.scaleOf(21);
 ok(s0.hp===1&&s0.dmg===1,'k=0 은 원래 수치');ok(near(s1.hp,1.35)&&near(s1.dmg,1.18),'k=1 체력 ×1.35·피해 ×1.18');
 ok(near(s20.hp,Math.pow(1.35,20),1e-6)&&near(s20.dmg,Math.pow(1.18,20),1e-6),'k=20 체력 ×1.35^20·피해 ×1.18^20');
 ok(near(s21.hp/s20.hp,1.15,1e-9)&&near(s21.dmg/s20.dmg,1.18,1e-9),'k≥20 부터 체력 증가율 ×1.15(피해는 그대로 ×1.18)');
 ok(P.atlasOf(0)==='A'&&P.atlasOf(1)==='B'&&P.atlasOf(2)==='C'&&P.atlasOf(3)==='A','아틀라스 A→B→C(변주 번호−1 마다)');
 ok(P.atlasAt(1)==='A'&&P.atlasAt(60)==='A'&&P.atlasAt(61)==='B'&&P.atlasAt(120)==='B'&&P.atlasAt(121)==='C'&&P.atlasAt(180)==='C'&&P.atlasAt(181)==='B'&&P.atlasAt(241)==='C','아틀라스 글자 = 60층 한 바퀴마다의 변주 번호(보스 명단 주기와 무관 — 한 규칙)');
 ok(!/atlasOf\(S\?S\.cycle/.test(src),'아틀라스를 보스 명단 주기로 고르는 옛 길 없음');
 ok(typeof P.ATLAS_TINT.A==='number'&&P.ATLAS_TINT.A!==P.ATLAS_TINT.B&&P.ATLAS_TINT.B!==P.ATLAS_TINT.C,'임시판은 색조로 구분');
 // 명단: 3D 모델이 있는(표 3d) 보스·중간보스만, 서사 순서
 const rows=[{id:'a',bosses:[{name:'갑',boss:true},{name:'중간보스 · 을 3',mid:true},{name:'잡몹',boss:false,mid:false}]},{id:'last302',bosses:[{name:'병',boss:true}]},{id:'b',bosses:[{name:'정',boss:true},{name:'무',boss:true}]}];
 const names={'r1:x':'갑','r1:y':'을','r2:z':'병','r2:w':'정','r2:v':'무'},table={'r1:x':'3d','r1:y':'3d','r2:z':'3d','r2:w':'2d','r2:v':'3d'};
 const R=P.rosterOf(rows,names,table);ok(R.length===3&&R[0].zone==='a'&&R[0].key==='r1:x'&&R[0].mid===false&&R[1].key==='r1:y'&&R[1].mid===true&&R[2].zone==='b'&&R[2].key==='r2:v','명단: 3D 만·2D 지역 제외·서사 순서');
 ok(P.rosterOf([],names,table).length===0&&P.rosterOf(rows,{},table).length===0,'경계: 빈 명단');
 ok(P.rosterOf(rows,names,table,{hold:['r1:y']}).length===2,'보류 목록은 뺀다');
}

// ⑦ 층 넘길 때 GPU 자원 풀기(같은 것은 한 번만)
{let d=0;const res=()=>({dispose(){d++;}});const tex=res(),geo=res(),mat=Object.assign(res(),{map:tex,emissiveMap:tex,normalMap:res()}),sk=res();
 const mesh={isMesh:true,geometry:geo,material:mat,skeleton:sk,children:[]},mesh2={isMesh:true,geometry:geo,material:[mat],children:[]};
 const root={children:[mesh,{children:[mesh2]}],traverse(f){const go=o=>{f(o);for(const c of o.children||[])go(c);};go(this);}};
 const st=P.releaseTree(root);ok(st.geometries===1&&st.materials===1&&st.textures===2&&st.skeletons===1,'지오메트리·재질·텍스처·뼈 텍스처를 한 번씩');ok(d===5,'dispose 5번(겹치는 것 한 번만)');
 ok(P.releaseTree(null).geometries===0,'경계: 빈 뿌리');}

// ⑧ 렌더 감싸기: 예전 표식을 물려받고, 탑 방이 아니면 그대로 넘긴다
{const r=ThreeRenderer.prototype.render;ok(r.__r1431===true,'렌더 감싸기 표식');ok(r.__r1410===true&&r.__r1312===true,'밑 함수 표식(R1410·R1312)을 물려받음 → 서로 다시 감싸지 않음');
 const inst=new ThreeRenderer(),frame={commands:[{kind:'image',owner:{kind:'ground'}},{kind:'image',owner:{kind:'effect',x:1,y:1}}]};
 ok(inst.render(frame)==='base'&&calls.length===1&&calls[0]===frame&&frame.commands.length===2,'회귀: 탑 방이 아니면 명령을 건드리지 않음');
 const again=loadTower();ok(again.ThreeRenderer.prototype.render.__r1431===true,'다시 읽어도 한 겹');
 ok(P.dropCommand({owner:{kind:'ground'}})===true&&P.dropCommand({owner:{kind:'exits'}})===true&&P.dropCommand({owner:{kind:'objective'}})===true,'탑 방: 2D 바닥·출구·표식 그림은 뺀다');
 ok(P.dropCommand({owner:{kind:'hero'}})===false&&P.dropCommand({owner:{kind:'enemy'}})===false&&P.dropCommand({owner:{kind:'effect'}})===false&&P.dropCommand({owner:{kind:'projectile'}})===false&&P.dropCommand({kind:'text',owner:{kind:'scene'}})===false,'배우·이펙트·글자는 남긴다');
 ok(P.dropCommand({owner:{kind:'scene',terrainWall:true}})===true&&P.dropCommand({owner:{kind:'prop',id:'regional-detail:last301:1'}})===true&&P.dropCommand({owner:{kind:'contact'}})===false&&P.dropCommand({owner:{kind:'scene'}})===false,'엔진 벽 그림·주인 지역 소품은 빼고 발 접촉 그림자는 남긴다');}

// 금지 사항(정적): 새 WebGL 문맥·렌더러를 만들지 않는다, 무한생존 파일을 건드리지 않는다
{const code=src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');
 ok(!/getContext\s*\(/.test(code)||!/getContext\s*\(\s*['"](webgl|webgl2|experimental-webgl)/.test(code),'새 WebGL 문맥을 만들지 않음');
 ok(!/WebGLRenderer\s*\(/.test(code)&&!/new\s+OffscreenCanvas/.test(code),'새 렌더러·오프스크린 캔버스 없음');
 ok(/r1055Skip\s*=\s*true/.test(code)&&/r451\s*=\s*true/.test(code),'탑 메시에 수묵(R1055)·국지광(R451) 제외 표시');
 ok(/layers\.mask\s*=\s*0/.test(code),'엔진 지형은 layers.mask=0 으로 숨김(원래 값 기억)');
 ok(/assets\/r1431\/SW-TOWER01_room_assembled\.glb/.test(code)&&/assets\/r1431\/SW-TOWER01_layout\.json/.test(code),'Dots 방이 오면 먼저 쓰는 경로');
 ok(/임시판/.test(src),'임시판 표시(최종 아트 아님)');
 ok(!/survivalR600\s*=\s*true|survivalR600\s*:/.test(code),'탑 방에 survivalR600 을 붙이지 않음');
 ok(/towerR1431\s*:\s*true|towerR1431\s*=\s*true/.test(code),'탑 방 표시 towerR1431');
 ok(/\[\?&\]tower=\(\\d\+\)/.test(code),'주소 ?tower= 로 바로 들어가기(검사·시험용)');}

// ⑩ Dots SW-TOWER01 r1(후보) 실제 납품본: layout.json(assembled.colliders) → 같은 엔진 충돌, 문짝 막이는 게임이 넣는다
{const AD=ROOT+'/r96/runtime-text/assets/r1431/';
 for(const f of ['SW-TOWER01_room_assembled.glb','SW-TOWER01_layout.json','SW-TOWER01_atlas_B.png','SW-TOWER01_atlas_C.png'])ok(fs.existsSync(AD+f),'자산 '+f);
 const DOC=ROOT+'/r96/assets/r1431/README.md';ok(fs.existsSync(DOC),'자산표 r96/assets/r1431/README.md');
 {const man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files.map(f=>f.path);const walk=d=>fs.readdirSync(AD+d).flatMap(f=>fs.statSync(AD+d+f).isDirectory()?walk(d+f+'/'):[d+f]);for(const f of walk(''))ok(man.includes('assets/r1431/'+f),'manifest 에 '+f);}
 const sha=f=>require('crypto').createHash('sha256').update(fs.readFileSync(AD+f)).digest('hex');
 ok(sha('SW-TOWER01_room_assembled.glb')==='670146e3d2fe18e728213267da7b725b602e31c1a5000bc51e1fec84c6d78f85','조립본 glb 해시 = Dots 납품 기록');
 ok(fs.statSync(AD+'SW-TOWER01_room_assembled.glb').size<=3.1e6,'조립본 3.1 MB 이하');
 const readme=fs.readFileSync(DOC,'utf8');ok(/후보/.test(readme)&&/670146e3d2fe18e7/.test(readme)&&/2702236/.test(readme)&&!/drive\.google\.com|[-\w]{28,}_?[-\w]*\.(?!glb)/.test(readme.replace(/[0-9a-f]{64}/g,'')),'자산표: 후보 표시·해시·크기(공개 저장소라 드라이브 ID 는 적지 않음)');
 const J=JSON.parse(fs.readFileSync(AD+'SW-TOWER01_layout.json','utf8'));ok(J.schema==='SW-TOWER01-layout-v1'&&J.roomFootprintM[0]===24&&J.roomFootprintM[1]===24&&J.gridSpacingM===4,'layout 24×24 m·4 m 격자');
 const C=P.collisionFromLayout(J);ok(C.length>=34,'충돌 상자 '+C.length+'개(정적 34 + 문 막이)');
 ok(C.every(b=>b.min[0]>=-12-1e-9&&b.max[0]<=12+1e-9&&b.min[1]>=-12-1e-9&&b.max[1]<=12+1e-9),'충돌 상자는 방 안');
 ok(C.every(b=>!(b.min[0]<8&&b.max[0]>-8&&b.min[1]<8&&b.max[1]>-8)),'결투 공간(가운데 16×16 m)에 걸치는 충돌 상자 없음');
 ok(C.filter(b=>b.seal).length===1&&C.some(b=>b.seal&&b.min[0]<=-.99&&b.max[0]>=.99&&b.max[1]<-10),'봉인문 막이 1개(문짝 자리, 게임이 넣음)');
 ok(C.some(b=>!b.seal&&/D01/.test(b.name)&&b.min[1]>11),'남쪽 입구 막이(늘 닫힘)');
 const L=P.buildLayout('last301',host,C),B=(x,y,r=.3)=>SP.explorationBlocked(L,x,y,r);
 ok(L.floorCells.length===576&&L.floorRects[0].width===24&&L.floorRects[0].depth===24,'지형 24×24');
 let free=0,tot=0;for(let x=-8;x<=8;x+=.5)for(let z=-8;z<=8;z+=.5){tot++;if(!B(50+x,52+z))free++;}ok(free===tot,'Dots 지형: 결투 공간 전부 걸을 수 있음 '+free+'/'+tot);
 ok(B(50,52-11.8)&&B(50-11.8,52)&&B(50+11.8,52)&&B(50,52+11.8)&&B(50+5,52-11.8),'Dots 지형: 네 벽·문 자리 막힘');
 ok(B(50-9.45,52-8.85)&&B(50+9.45,52+8.85)&&B(50-9.3,52+6.38),'Dots 지형: 기둥·비석 막힘');
 const L2=P.buildLayout('last301',host,C,{doorOpen:true});ok(!SP.explorationBlocked(L2,50,52-11.3,.3)&&SP.explorationBlocked(L2,50+2.5,52-11.8,.3)&&SP.explorationBlocked(L2,50,52+11.8,.3),'Dots 지형: 문 열리면 북쪽 문만 통과');
 ok(P.doorTrigger(L2,50,52-11.2)===true,'Dots 지형: 문 안쪽 = 다음 층');
 ok(P.collisionFromLayout({assembled:{colliders:[{id:'x',min:[0,0],max:[1,1]},{id:'bad',min:[1,0,1],max:[0,1,0]},null]}}).length===1,'경계: 잘못된 상자는 버림');
 // glb 조각 역할: 게임 카메라는 남동(+x+z)에서 보므로 동쪽 6 m 벽은 난간으로 바꾸고 남동 기둥은 그루터기로
 ok(P.viewRole('E_-10')==='rail'&&P.viewRole('E_10')==='rail'&&P.viewRole('P01_9_8')==='stump','동쪽 벽 → 난간, 남동 기둥 → 그루터기');
 ok(P.viewRole('N_-10')==='keep'&&P.viewRole('W_2')==='keep'&&P.viewRole('S_6')==='keep'&&P.viewRole('P01_-9_8')==='keep'&&P.viewRole('P01_9_-8')==='keep'&&P.viewRole('D02_leaf_L')==='leaf'&&P.viewRole('D02_leaf_R')==='leaf'&&P.viewRole('P02')==='stele'&&P.viewRole('')==='keep','나머지는 그대로·문짝·비석');
}

// ⑪ 층 구간별 방(10층마다, 60층 뒤 처음부터) — 자료 표
{const RM=P.ROOMS;ok(Array.isArray(RM)&&RM.length===6&&RM.map(r=>r.id).join()==='R1,R2,R3,R4,R5,R6','방 6종 표');
 ok(P.roomOf(1).id==='R1'&&P.roomOf(10).id==='R1'&&P.roomOf(11).id==='R2'&&P.roomOf(20).id==='R2'&&P.roomOf(60).id==='R6'&&P.roomOf(61).family==='R1'&&P.roomOf(121).family==='R1'&&P.roomOf(181).id==='R1V2','층 1·10→R1, 11→R2, 60→R6, 61·121→R1 계열(변주), 181→R1V2');
 ok(P.roomOf(0).id==='R1'&&P.roomOf(-5).id==='R1'&&P.roomOf(10.9).id==='R1'&&P.roomOf(NaN).id==='R1','경계: 0·음수·소수·NaN');
 ok(RM[0].glb==='assets/r1431/SW-TOWER01_room_assembled.glb'&&RM[0].layout==='assets/r1431/SW-TOWER01_layout.json'&&RM[0].temp!==true,'R1 = Dots SW-TOWER01(후보) 자산');
 ok(RM.slice(1).every(r=>r.glb===null&&r.temp===true&&Array.isArray(r.tint)&&r.tint.length===3&&typeof r.name==='string'&&r.name.length>1),'R2~R6 은 그림이 아직 없어 임시(색조만)');
 ok(new Set(RM.map(r=>r.tint.join())).size===6,'방마다 색조가 다름');
 ok(RM.every((r,i)=>r.floors[0]===i*10+1&&r.floors[1]===i*10+10),'층 구간 표기');
 const a=P.assetsOf(P.roomOf(1)),b=P.assetsOf(P.roomOf(11));ok(a.glb===RM[0].glb&&b.glb===RM[0].glb&&b.borrowed===true&&a.borrowed===false,'그림 없는 방은 R1 모양을 빌려 쓴다(임시)');
}

// ⑫ 무한생존 북쪽 포탈(R1430) 연결: 있으면 등록, 없으면 기다렸다 등록, 거절·오류에도 죽지 않음
{const mkW=(ret)=>{const calls=[];return {calls,api:{registerWing:(k,o)=>{calls.push([k,o]);return ret;}}};};
 const w1=mkW(true);const t1=loadTower({extra:{}, pre:win=>{win.__STORYWORLD_SURVIVAL_WINGS_R1430__=w1.api;}});
 ok(w1.calls.length===1&&w1.calls[0][0]==='N'&&w1.calls[0][1].title==='무한의 탑'&&typeof w1.calls[0][1].ready==='function'&&typeof w1.calls[0][1].enter==='function','바로 등록(N·무한의 탑·ready·enter)');
 ok(w1.calls[0][1].ready()===false,'해금 전에는 ready=false');ok(t1.A.wing().registered===true,'등록 상태');
 // 늦게 생김
 const timers=[];const t2=loadTower({extra:{setInterval:f=>{timers.push(f);return timers.length;},clearInterval:()=>{}}});ok(t2.A.wing().registered===false&&timers.length>=1,'없으면 기다림');
 const w2=mkW(true);t2.win.__STORYWORLD_SURVIVAL_WINGS_R1430__=w2.api;for(const f of timers)f();ok(w2.calls.length===1&&t2.A.wing().registered===true,'나중에 생기면 등록');for(const f of timers)f();ok(w2.calls.length===1,'한 번만 등록');
 // 거절(false)·오류
 const w3=mkW(false);const t3=loadTower({pre:win=>{win.__STORYWORLD_SURVIVAL_WINGS_R1430__=w3.api;}});ok(t3.A&&t3.A.wing().registered===false,'registerWing 이 false 면 등록 안 된 것으로 둔다');
 const t4=loadTower({pre:win=>{win.__STORYWORLD_SURVIVAL_WINGS_R1430__={registerWing(){throw Error('x');}};}});ok(t4.A&&t4.A.wing().registered===false,'registerWing 오류에도 죽지 않음');
 // 해금: 결말 기록(R950 기록) 또는 시험용 표시
 const store=o=>({getItem:k=>k in o?o[k]:null,setItem(){}});
 ok(loadTower({extra:{localStorage:store({'storyworld.r950.finale.rec':'{"a":{"t":1}}'})}}).A.unlocked()===true,'결말 기록이 있으면 해금');
 ok(loadTower({extra:{localStorage:store({'storyworld.r950.finale.rec':'{}'})}}).A.unlocked()===false&&loadTower({extra:{localStorage:store({'storyworld.r950.finale.rec':'x{'})}}).A.unlocked()===false,'빈·깨진 기록은 해금 아님');
 ok(loadTower({extra:{localStorage:store({'storyworld.r1431.tower.unlock':'1'})}}).A.unlocked()===true&&loadTower({search:'?tower=1'}).A.unlocked()===true,'시험용 표시·?tower= 주소면 해금');
 // enter(api): 멈춤(suspend) → 들어가기 실패면 되돌림(resume)
 const seq=[];const ent=w1.calls[0][1].enter({suspend:async()=>{seq.push('s');},resume:async()=>{seq.push('r');}});
 ok(ent&&typeof ent.then==='function','enter 는 Promise');ent.then(v=>{try{assert.ok(v===false&&seq.join('')==='sr','엔진 없이 들어가기 실패 → suspend 뒤 resume');n++;}catch(e){console.error(e.message);process.exitCode=1;}});
}

// ⑬ 회귀: 주인 지역의 바위 언덕(R204)은 탑 방에 판정·그림을 만들지 않는다(결투 공간에 보이지 않는 막힘이 생기던 것)
{const c204=fs.readFileSync(CS+'cave-r204.js','utf8');ok(/const roomOn=r=>!!\(prefs\.on&&solo\(\)&&r&&r\.layer==='STORY'&&r\.towerR1431!==true&&ZONES\[r\.id\]/.test(c204),'R204 roomOn 이 탑 방을 뺀다');
 ok(fs.readFileSync(RT+'cave-r204.js','utf8')===c204,'R204 runtime-text 사본 같음');}

// ⑭ 7분야 심사 2차(2026-12-07 평균 7.24 미달 → 조명·연출·실내·카메라 손질) — 순수 계산·자료
{const P=A.pure,S=P.SPEC,H=S.size/2,D=S.duel/2;
 // 카메라: 탑 보스방에서만 10~15% 확대(기울이기·돌리기 없음)
 ok(P.TOWER_ZOOM>=1.10&&P.TOWER_ZOOM<=1.15,'탑 보스방 확대 10~15%');
 ok(typeof P.zoomIn==='function'&&near(P.zoomIn(.8,true),.8*P.TOWER_ZOOM)&&P.zoomIn(.8,false)===.8,'확대는 탑 안에서만(밖은 그대로)');
 ok(!/camera\.(rotation|quaternion|up)\s*\.(set|copy)|camera\.rotate[XYZ]|camera\.lookAt/.test(src),'카메라를 기울이거나 돌리지 않음');
 // 연출: 보스 시작 자리 — 북쪽 3 m 에서 가운데 쪽으로 2~3칸
 {const L=P.buildLayout('x',null,P.collisionOf(P.modules())),t=L.towerR1431,d=Math.hypot(t.boss.x-t.centre.x,t.boss.y-t.centre.y);
  ok(d<=1+1e-9&&t.boss.y<=t.centre.y&&t.boss.y>=t.centre.y-1,'보스 시작 자리: 결투단 가운데에서 1 m 안(전에는 북쪽 3 m)');
  ok(Math.hypot(L.entry.x-t.boss.x,L.entry.y-t.boss.y)>=6,'영웅 입구와 보스 사이 6 m 이상');}
 // 조명·색: 조명 없는 재질의 밝기 배율(바닥·벽 따로). A·B 바닥 ×1.5 이상, C 노출 0.75 이하 + 먹색 색조(채도)
 for(const k of ['A','B']){const g=P.GLB_GAIN[k];ok(g&&g.floor>=2.3*1.5&&g.wall>2.3&&g.floor>g.wall,'아틀라스 '+k+' 바닥 밝기 ×1.5 이상·벽도 올림(바닥이 더 밝게)');}
 {const g=P.GLB_GAIN.C;ok(g&&g.floor<=1.05*.75&&g.floor>=1.05*.3&&g.wall<=1.05*.75,'아틀라스 C 노출 낮춤(0.75 이하)');
  const t=P.GRADE.C.tint,sat=(Math.max(...t)-Math.min(...t))/Math.max(...t);ok(sat>=.08&&sat<=.35,'아틀라스 C 색조에 채도(먹색·종이빛)를 조금');
  for(const k of ['A','B'])ok(P.GRADE[k].tint.every(v=>v>=.8&&v<=1.2),'아틀라스 '+k+' 색조는 거의 그대로');}
 // 결투단 가운데 따뜻한 머리 위 빛(곱하기 밝힘 판): 가운데만, 가장자리는 어둡게 남김
 {const q=P.LIGHT.pool;ok(q&&q.x===0&&q.z===0&&q.r>=S.daisR&&q.r<=H&&q.color[0]>q.color[2],'가운데 따뜻한 빛: 결투단 중심·반지름은 방 안·따뜻한 색');
  ok(q.strength.A>=.6&&q.strength.B>=.6&&q.strength.C>0&&q.strength.C<q.strength.A,'빛 세기: A·B 는 넉넉히, C 는 약하게');
  ok(P.poolAt(0,'A')===q.strength.A&&P.poolAt(q.r,'A')===0&&P.poolAt(q.r*2,'A')===0&&P.poolAt(q.r*.5,'A')>0&&P.poolAt(q.r*.5,'A')<q.strength.A,'빛은 가운데에서 가장 세고 반지름 끝에서 0');}
 ok(!/new\s+T\.(PointLight|SpotLight|DirectionalLight|AmbientLight|HemisphereLight|RectAreaLight)\b/.test(src),'장면 조명을 더하지 않음(3D 보스 조명에 섞이지 않게)');
 ok(!/WebGLRenderer\s*\(|getContext\(\s*['"](webgl2?|experimental-webgl)/.test(src),'새 WebGL 문맥·렌더러 없음');
 // 바닥 겹무늬(금·먹 번짐·옅은 진): 이펙트를 묻지 않게 옅게
 {const f=P.LIGHT.floorLayer;ok(f&&['A','B','C'].every(k=>f.opacity[k]>0&&f.opacity[k]<=.45)&&f.inkEdge>0&&f.inkEdge<=.5,'바닥 겹무늬는 옅게(불투명도 .45 이하)');}
 // 실내: 벽 가장자리 꾸밈 — 방마다 3종 이상, 모두 벽에 붙어 있고(결투 공간 16×16 m 밖) 충돌을 더하지 않음
 const sig=[];
 for(const room of P.ROOMS){const list=P.decorOf(room.id),kinds=[...new Set(list.map(d=>d.kind))];sig.push(kinds.slice().sort().join('+'));
  ok(list.length>=6&&kinds.length>=3,room.id+' 꾸밈 3종 이상('+kinds.join('·')+' '+list.length+'점)');
  ok(list.every(d=>d.temp===true&&d.collide===false),room.id+' 꾸밈은 임시판·충돌 없음');
  ok(list.every(d=>['N','W'].includes(d.side)),room.id+' 꾸밈은 카메라 맞은편 벽(북·서)에만 — 영웅을 가리지 않음');
  for(const d of list){const x0=d.x-d.w/2,x1=d.x+d.w/2,z0=d.z-d.d/2,z1=d.z+d.d/2;
   ok(!(x0<D&&x1>-D&&z0<D&&z1>-D),room.id+' '+d.kind+' 결투 공간 밖');
   const inner=Math.max(Math.min(Math.abs(x0),Math.abs(x1)),Math.min(Math.abs(z0),Math.abs(z1)));ok(inner>=H-1.2&&Math.max(Math.abs(x0),Math.abs(x1),Math.abs(z0),Math.abs(z1))<=H,room.id+' '+d.kind+' 벽에서 1.2 m 안·방 안');
   ok(!(d.side==='N'&&Math.abs(d.x)<S.doorW/2+.3+d.w/2&&d.y<S.doorH),room.id+' '+d.kind+' 봉인문을 막지 않음');}}
 ok(new Set(sig).size>=5,'방 R1~R6 꾸밈 구성이 서로 다름(색조만 다른 것이 아님) '+sig.join(' | '));
 ok(P.collisionOf(P.modules()).length===collisionOf0,'꾸밈이 충돌 상자를 늘리지 않음');
 {const L=P.buildLayout('x',null,P.collisionOf(P.modules()));let free=0,tot=0;const c=L.towerR1431.centre
  for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){tot++;if(!SP.explorationBlocked(L,c.x+x,c.y+y,.3))free++;}ok(free===289&&tot===289,'결투 공간 289/289 그대로');}
 ok(/임시판/.test(src.split('function decorOf')[1]||'')||/임시판[^\n]*\n[^\n]*function decorOf/.test(src),'꾸밈·R2~R6 은 코드에 임시판으로 적음');
 // 봉인문 강조(문 이펙트 — 바닥 예고 아님): 닫힘 0, 열리면 켜짐
 ok(P.doorGlow(false,0,0)===0&&P.doorGlow(false,1,5)===0,'문이 닫혀 있으면 강조 없음');
 ok(P.doorGlow(true,1,0)>=.6&&P.doorGlow(true,1,3.7)>=.6&&P.doorGlow(true,1,3.7)<=1&&P.doorGlow(true,.3,0)>0&&P.doorGlow(true,.3,0)<P.doorGlow(true,1,0),'문이 열리면 강조가 문 열림을 따라 켜짐');
 ok(P.LIGHT.door&&P.LIGHT.door.y0>=0&&P.LIGHT.door.column>=S.doorH&&P.LIGHT.door.ground===false,'문 강조는 문틀 금테+빛기둥(바닥 예고 아님)');
 // 층 넘김 전환(짧게)
 ok(P.TRANSITION&&P.TRANSITION.ms>=200&&P.TRANSITION.ms<=700,'층 넘김 전환은 0.2~0.7초');
}

// ⑬ 아스트라(GPT) 방 그림(2026-12-07): R2~R6 은 바닥·벽·기둥/문틀·결투단·북벽 부조를 각자 그림으로 — R1 은 Dots glb 그대로
{const SLOTS=['floor','wall','pillar','dais','north'],crypto=require('crypto'),man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files,readme=fs.readFileSync(ROOT+'/r96/assets/r1431/README.md','utf8');
 ok(P.ROOMS[0].skin==null&&P.skinOf(P.ROOMS[0])===null&&P.ROOMS[0].temp===false,'R1 은 방 그림(skin) 없음 — Dots glb 그대로');
 const all=[];let bytes=0;
 for(const room of P.ROOMS.slice(1)){const sk=P.skinOf(room);ok(sk&&SLOTS.every(k=>typeof sk[k]==='string'),room.id+' 방 그림 5칸(바닥·벽·기둥·결투단·북벽)');
  ok(room.temp===true,room.id+' 는 여전히 임시 표시(R1 모양을 빌림·아스트라 그림은 심사 전 후보)');
  for(const k of SLOTS){const u=sk[k];all.push(u);ok(u==='assets/r1431/SW-TOWER-GPT_'+room.id+'_'+k+'.webp',room.id+' '+k+' 경로 '+u);ok(fs.existsSync(RT+u),u+' 파일 있음');
   const buf=fs.readFileSync(RT+u);bytes+=buf.length;ok(buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP',u+' 는 WebP');
   const sha=crypto.createHash('sha256').update(buf).digest('hex');ok(man.some(f=>f.path===u&&f.sha256===sha),u+' manifest 에 같은 해시');ok(readme.includes(u.split('/').pop())&&readme.includes(sha),u+' 자산표에 이름·SHA-256');}}
 ok(new Set(all).size===25,'방 그림 25장 모두 다른 파일');
 ok(new Set(P.ROOMS.slice(1).map(r=>P.skinOf(r).floor)).size===5,'방마다 바닥 그림이 다름');
 ok(new Set(P.ROOMS.slice(1).map(r=>crypto.createHash('sha256').update(fs.readFileSync(RT+P.skinOf(r).floor)).digest('hex'))).size===5,'방마다 바닥 그림 내용이 다름');
 ok(bytes<=6e6,'새 그림 합계 6 MB 이하('+bytes+')');
 ok(!/(^|[^A-Za-z0-9_-])1[A-Za-z0-9_-]{24,}(?![A-Za-z0-9_-])/.test(readme.replace(/[0-9a-f]{64}/g,''))&&!/drive\.google|googledrive/i.test(readme+src),'자산표·코드에 Drive 파일 id·주소 없음');
 // 조각 이름 → 그림 칸
 const slot=(n,w)=>ok(P.skinSlot(n)===w,'칸 '+n+' → '+w+' (지금 '+P.skinSlot(n)+')');
 for(const n of ['F03_00','F01a_11','F01c_43'])slot(n,'floor');slot('F02','dais');
 for(const n of ['N_-10','N_-6','N_6','N_10'])slot(n,'north');
 for(const n of ['N_fill-2.5','N_fill2.5','N_fill-25','N_fill25','corner_-1155_-1155','corner_1155_-1155','NorthLintel','W_-10','W_2','E_6','S_-10','S_fill2.5','corner_-11.55_-11.55'])slot(n,'wall');
 for(const n of ['P01_-9_-8','P01_9_8','P02','P03_W','D01','D02','D02_leaf_L','D02_leaf_R'])slot(n,'pillar');
 // 좌표 → 그림 좌표(방 기준 미터). 바닥 4 m 에 한 장, 북벽 부조는 4×6 m 한 칸에 한 장, 벽은 4 m, 기둥은 2 m
 const uv=(s,p,nn,w)=>{const q=P.skinUV(s,p,nn);ok(near(q[0],w[0])&&near(q[1],w[1]),'그림 좌표 '+s+' '+p+' → '+w+' (지금 '+q+')');};
 uv('floor',[4,0,-8],[0,1,0],[1,2]);uv('floor',[-12,0,12],[0,1,0],[-3,-3]);
 uv('north',[-12,0,-11.6],[0,0,1],[0,0]);uv('north',[-8,6,-11.6],[0,0,1],[1,1]);uv('north',[8,3,-11.6],[0,0,1],[5,.5]);
 uv('wall',[-11.6,2,4],[1,0,0],[-1,.5]);uv('wall',[3,1,11.6],[0,0,-1],[-.75,.25]);uv('pillar',[9,3,-8.2],[0,0,1],[4.5,1.5]);uv('dais',[3,.15,-3],[0,1,0],[.5,.5]);
 // 밝기 배율: 방·칸마다 유한한 양수, 주기(A·B·C)마다 색
 for(const room of P.ROOMS.slice(1))for(const k of SLOTS)for(const at of ['A','B','C']){const c=P.skinColor(room.id,k,at);ok(Array.isArray(c)&&c.length===3&&c.every(v=>Number.isFinite(v)&&v>0&&v<=4),room.id+' '+k+' '+at+' 색 배율');}
 ok(P.skinColor('R1','floor','A')===null,'R1 은 방 그림 색 배율 없음');
 // 그림을 못 읽으면 임시 색조판 그대로
 ok(/skinFail/.test(src)&&/allSettled/.test(src),'방 그림 읽기 실패 길(skinFail·하나라도 실패하면 전부 버림)');
 {const st=A.state(),ins=A.inspect();ok('skin'in st&&st.skin===null&&ins.room.skin&&ins.room.skin.id===null,'상태에 방 그림 표시(처음엔 없음)');}
 ok(A.rooms().slice(1).every(r=>r.skin===true)&&A.rooms()[0].skin===false,'rooms(): R2~R6 방 그림 있음');
}

// ⑰ 방 변주(2026-12-07 아스트라 SW-ASTRA4 ③ 12종 — 후보): 61~120층 = V2, 121~180층 = V3, 181층부터 V2·V3 번갈아. 아틀라스 A·B·C 주기 변주와 한 규칙
{const crypto=require('crypto'),man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files,readme=fs.readFileSync(ROOT+'/r96/assets/r1431/README.md','utf8'),V=P.VARIANTS,VS=['floor','wall','pillar','dais'];
 ok(Array.isArray(V)&&V.length===12&&P.ALL_ROOMS.length===18&&P.LAP===60,'변주 방 12종(계열 6 × V2·V3)·한 바퀴 60층');
 ok(V.map(r=>r.id).join()==='R1V2,R1V3,R2V2,R2V3,R3V2,R3V3,R4V2,R4V3,R5V2,R5V3,R6V2,R6V3','변주 방 이름');
 ok(P.variantOf(1)===1&&P.variantOf(60)===1&&P.variantOf(61)===2&&P.variantOf(120)===2&&P.variantOf(121)===3&&P.variantOf(180)===3&&P.variantOf(181)===2&&P.variantOf(240)===2&&P.variantOf(241)===3&&P.variantOf(301)===2&&P.variantOf(361)===3&&P.variantOf(1e6)===(Math.floor((1e6-1)/60)%2===1?2:3)&&P.variantOf(0)===1&&P.variantOf(NaN)===1&&P.variantOf(-4)===1&&P.variantOf(60.9)===1,'변주 번호: 1~60 기본, 61~120 V2, 121~180 V3, 181층부터 V2·V3 60층씩 번갈아, 경계(0·음수·소수·NaN)');
 // 층대 → 방(안내문: V2 는 61~120층, V3 는 121~180층, T1~T6 순으로 10개 층씩)
 for(let k=0;k<6;k++){const fam='R'+(k+1);for(const [v,base] of [[2,60],[3,120]]){const a=base+k*10+1,b=base+k*10+10,id=fam+'V'+v;
   ok(P.roomOf(a).id===id&&P.roomOf(b).id===id&&P.roomOf(a+4).id===id,id+' = '+a+'~'+b+'층');const r=P.roomOf(a);ok(r.family===fam&&r.variant===v&&r.floors[0]===a&&r.floors[1]===b&&r.temp===true&&r.name===P.ROOMS[k].name,id+' 계열·변주·층 표기·이름은 그 계열 그대로(새 지역 이름을 짓지 않음)');}
  ok(P.roomOf(k*10+1).id===fam&&P.roomOf(180+k*10+1).id===fam+'V2'&&P.roomOf(240+k*10+1).id===fam+'V3'&&P.roomOf(300+k*10+1).id===fam+'V2'&&P.roomOf(360+k*10+5).id===fam+'V3',fam+': 181층부터 V2→V3→V2→V3 (60층씩 번갈아, 기본판은 첫 바퀴만)');}
 ok(P.ROOMS.every(r=>r.family===r.id&&r.variant===1),'기본 방은 변주 1');ok(P.famOf('R3V2')==='R3'&&P.famOf('R6')==='R6'&&P.famOf('')==='R1'&&P.famOf(null)==='R1','계열 읽기');
 // 그림 파일: 변주마다 4칸(바닥·벽·기둥/문틀·결투단), 북벽 부조는 없음(벽 칸을 씀)
 const all=[];let bytes=0;
 for(const r of V){const sk=P.skinOf(r);ok(sk&&VS.every(k=>typeof sk[k]==='string')&&sk.north===undefined,r.id+' 그림 4칸(북벽 부조 없음)');ok(r.daisOnce===true&&(r.floorM===4||r.floorM===8),r.id+' 결투단 한 장·바닥 4 m 또는 8 m');
  for(const k of VS){const u=sk[k];all.push(u);ok(u==='assets/r1431/SW-ASTRA4_'+r.id+'_'+k+'.webp',r.id+' '+k+' 경로 '+u);ok(fs.existsSync(RT+u),u+' 파일 있음');const buf=fs.readFileSync(RT+u);bytes+=buf.length;ok(buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP',u+' 는 WebP');
   const sha=crypto.createHash('sha256').update(buf).digest('hex');ok(man.some(f=>f.path===u&&f.sha256===sha&&f.bytes===buf.length),u+' manifest 에 같은 해시·크기');ok(readme.includes(u.split('/').pop())&&readme.includes(sha),u+' 자산표에 이름·SHA-256');}
  for(const k of VS.concat('north'))for(const at of ['A','B','C']){const c=P.skinColor(r.id,k,at),a=P.skinColor(r.id,k,'A');ok(Array.isArray(c)&&c.length===3&&c.every(v=>Number.isFinite(v)&&v>0&&v<=4)&&c.join()===a.join(),r.id+' '+k+' 색 배율: 유한한 양수·아틀라스 글자와 무관(변주 그림에 색을 더 얹지 않음)');}}
 ok(new Set(all).size===48,'변주 그림 48장 모두 다른 파일');ok(new Set(all.map(u=>crypto.createHash('sha256').update(fs.readFileSync(RT+u)).digest('hex'))).size===48,'변주 그림 48장 내용이 모두 다름');
 ok(bytes<=5.5e6,'변주 그림 합계 5.5 MB 이하('+bytes+')');console.log('변주 그림 48장',bytes,'바이트');
 ok(/SW-ASTRA4/.test(readme)&&/후보/.test(readme.split('SW-ASTRA4')[1]||''),'자산표에 SW-ASTRA4 절·후보 표기');
 // 구조: 변주 표에 적은 것만 바뀌고 나머지는 계열 그대로, 구조물·꾸밈은 계열 것
 for(const r of V){const st=P.structOf(r.id),base=P.structOf(r.family),sv=P.STRUCT_VAR[r.id];ok(!!sv,r.id+' 변주 구조 자료');ok(st.features===base.features&&(sv.pillars?st.pillars===sv.pillars:st.pillars===base.pillars)&&(sv.dais?st.dais===sv.dais:st.dais===base.dais),r.id+' 구조 = 변주 표 + 계열 기본');
  ok(JSON.stringify(P.decorOf(r.id))===JSON.stringify(P.decorOf(r.family)),r.id+' 벽 꾸밈은 계열 구성');ok(P.structOf(r.id)===st,r.id+' 구조 표는 같은 객체를 돌려줌(프레임마다 새로 만들지 않음)');}
 ok(V.filter(r=>{const a=P.structOf(r.id),b=P.structOf(r.family);return a.pillars!==b.pillars||a.dais.sides!==b.dais.sides||a.dais.rim!==b.dais.rim;}).length>=10,'변주 방 10종 이상이 계열 기본판과 기둥이나 결투단 모양이 다름(색만 바뀐 것이 아님)');
 ok(P.structOf('R1')===P.STRUCT.R1&&P.structOf('zzz')===P.STRUCT.R1,'모르는 방은 R1 구조');
 // 북벽 판에 벽 칸·결투단 한 장·바닥 크기 길이 코드에 있음
 ok(/uvSkinWall/.test(src)&&/northAlt/.test(src)&&/daisOnce/.test(src)&&/floorM/.test(src),'북벽 판 = 벽 칸 반복·결투단 한 장·바닥 크기 길');
 ok(A.rooms().length===18&&A.rooms().filter(r=>r.variant>1).every(r=>r.skin===true&&typeof r.note==='string'&&r.note.length>1),'rooms(): 18종(변주 12종에 그림·판 이름)');
 {const st=A.state();ok(st.family==='R1'&&st.variant===1&&st.atlas==='A','상태에 계열·변주');}
}

// ⑭ 3차 손질(7분야 재심사 남은 흠): 방마다 구조가 다름(기둥 수·자리·결투단 모양·벽 쪽 구조물), 빛 가장자리의 보이는 꾸밈, 큰 보스 층은 확대 1.0배
{const AD=RT+'assets/r1431/',J=JSON.parse(fs.readFileSync(AD+'SW-TOWER01_layout.json','utf8')),C0=P.collisionFromLayout(J),host={bounds:[0,0,100,104]},BASE=['R1','R2','R3','R4','R5','R6'],IDS=BASE.concat(P.VARIANTS.map(r=>r.id));/* 변주 방 12종도 같은 규칙(결투 공간 밖·문 길·카메라 쪽 낮게·충돌) */
 ok(IDS.length===18,'구조 검사 대상 18종(기본 6 + 변주 12)');
 ok(typeof P.structOf==='function'&&typeof P.structBoxes==='function'&&typeof P.featuresOf==='function','구조 표·충돌·구조물 함수');
 const inDuel=(x0,z0,x1,z1)=>x0<8&&x1>-8&&z0<8&&z1>-8,sig=[],shapes=new Set();
 for(const id of IDS){const st=P.structOf(id);ok(st&&Array.isArray(st.pillars)&&st.pillars.length>=2&&st.dais&&st.dais.sides>=4,id+' 구조 자료');
  if(BASE.includes(id)){sig.push(st.pillars.length+'|'+st.pillars.map(q=>q.x+','+q.z).sort().join(';'));shapes.add(st.dais.sides+'/'+st.dais.rim);}
  for(const q of st.pillars){const r=q.r;ok(r>=.3&&r<=.7&&q.h>=1&&q.h<=6,id+' 기둥 치수');ok(!inDuel(q.x-r,q.z-r,q.x+r,q.z+r),id+' 기둥은 결투 공간 밖 '+q.x+','+q.z);ok(Math.abs(q.x)+r<=11.3&&Math.abs(q.z)+r<=11.3,id+' 기둥은 벽 안');
   ok(!(Math.abs(q.x)-r<1.7&&Math.abs(q.z)>8),id+' 기둥이 북문·남쪽 입구 길을 막지 않음');
   if(q.x>4&&q.z>4)ok(q.h<=1.5,id+' 카메라 쪽(남동) 기둥은 낮음');}
  const F=P.featuresOf(id);ok(F.length>=2,id+' 벽 쪽 구조물 2점 이상');
  for(const f of F){ok(!inDuel(f.x-f.r,f.z-f.r,f.x+f.r,f.z+f.r),id+' 구조물은 결투 공간 밖');ok(f.x+f.z<0,id+' 구조물은 카메라 맞은편(북·서)');const d=Math.max(Math.abs(f.x),Math.abs(f.z));ok(d>=8.3&&d<=10.4,id+' 구조물은 빛 가장자리(벽에서 1.2 m 넘게 떨어짐) '+d);
   ok(f.light>0&&f.pool>=2,id+' 구조물에 자기 빛(불빛·바닥 빛)');ok(!(Math.abs(f.x)<1.7&&f.z<-8),id+' 구조물이 문 길을 막지 않음');
   for(const q of st.pillars)ok(Math.hypot(q.x-f.x,q.z-f.z)>q.r+f.r+.2,id+' 구조물이 기둥과 겹치지 않음');}
  // 충돌: 기둥 상자는 방 구조대로, 결투 공간 289/289, 문
  const B=P.structBoxes(id,C0);ok(B.filter(b=>/^P01/.test(b.name)).length===st.pillars.length,id+' 기둥 충돌 = 기둥 수');ok(B.filter(b=>/^FX_/.test(b.name)).length===F.length,id+' 구조물 충돌');
  ok(B.every(b=>!inDuel(b.min[0],b.min[1],b.max[0],b.max[1])),id+' 결투 공간에 걸치는 충돌 없음');ok(B.filter(b=>b.seal).length===1&&B.some(b=>/P02/.test(b.name)),id+' 봉인문 막이·비석 그대로');
  const L=P.buildLayout('last301',host,B),c=L.towerR1431.centre,blk=(x,z,r=.3)=>SP.explorationBlocked(L,c.x+x,c.y+z,r);let free=0,tot=0;for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){tot++;if(!blk(x,z))free++;}
  ok(free===289&&tot===289,id+' 결투 공간 289/289');for(const q of st.pillars)ok(blk(q.x,q.z),id+' 기둥 자리 막힘 '+q.x+','+q.z);for(const f of F)ok(blk(f.x,f.z),id+' 구조물 자리 막힘');
  ok(blk(0,-11.8)&&blk(-11.8,0)&&blk(11.8,0)&&blk(0,11.8),id+' 네 벽 막힘');ok(!blk(0,-9.5)&&!blk(0,9.5),id+' 문 앞 길 열림');
  const L2=P.buildLayout('last301',host,B,{doorOpen:true});ok(!SP.explorationBlocked(L2,c.x,c.y-11.3,.3)&&P.doorTrigger(L2,c.x,c.y-12),id+' 문 열리면 통과');
  // 임시판(상자 방)도 같은 구조
  const M=P.modules({room:id}),mp=M.filter(m=>m.type==='pillar'),md=M.find(m=>m.type==='dais');ok(mp.length===st.pillars.length&&md.sides===st.dais.sides&&md.rim===st.dais.rim,id+' 임시판 기둥 수·결투단 모양 같음');
  ok(mp.every(m=>m.collide)&&M.filter(m=>m.type==='feature').length===F.length&&P.collisionOf(M).every(b=>!inDuel(b.min[0],b.min[1],b.max[0],b.max[1])),id+' 임시판 충돌도 결투 공간 밖');}
 ok(new Set(sig).size===6,'여섯 방의 기둥 배치가 모두 다름 '+sig.map(s=>s.split('|')[0]).join(','));ok(new Set(sig.map(s=>s.split('|')[0])).size>=4,'기둥 수가 네 가지 이상');ok(shapes.size>=5,'결투단 모양·테두리가 다섯 가지 이상 '+[...shapes].join(' '));
 ok(P.structOf('R1').pillars.length===4&&P.structOf('R1').dais.sides>=32,'R1 은 Dots 원래 배치(기둥 4·둥근 단)');ok(P.modules().filter(m=>m.type==='pillar').length===4,'modules() 기본 = R1');
 // 큰 보스 층: 확대 1.0배(보스 머리가 보스 체력 막대 밑으로 잘리지 않게)
 ok(near(P.zoomIn(.8,true,true),.8)&&near(P.zoomIn(.8,true,false),.8*P.TOWER_ZOOM)&&P.zoomIn(.8,false,true)===.8,'큰 보스 층은 확대 1.0배');
 ok(typeof P.bigBoss==='function'&&P.bigBoss(60,96)===true&&P.bigBoss(140,96)===false&&P.bigBoss(NaN,96)===false,'큰 보스 판정: 머리 꼭대기가 보스 체력 막대 아래쪽보다 위면 큼');
 ok(typeof P.bigShift==='function'&&P.bigShift(140,96)===0&&near(P.bigShift(80,96),24)&&P.bigShift(NaN,96)===0&&P.BIG_SHIFT_MAX<=4,'1.0배로도 걸리면 보스 시작 자리를 화면 아래로(막대 아래 + 8px 까지, 최대 4 m — 결투 공간 안)');
 ok(/slot:'dais',rim:true/.test(src)&&!/F02_rim[^;]*slot:'pillar'/.test(src),'결투단 테두리는 결투단 칸 재질(배경 패스에서 검게 나오지 않게)');
 // 임시판 테두리(난간 덮개·문틀)는 흰 막대가 아님
 for(const at of ['A','B','C']){const c=P.phTone(at);ok(c&&c.trim<=1.35*c.wall&&c.trim>0,'임시판 테두리 밝기 ≤ 벽의 1.35배('+at+')');}
}

// ⑮ Dots 탑 보스 3D(SW-TOWER02, 2026-12-07): 늘어남 검사(R1339 기준 slab ≤ .6%·p99.9 ≤ .05)를 통과하고 게임 보스 이름과 맞는 7종만 탑 결투에서 3D. 탑 밖(원래 지역)은 2D 그대로.
{const crypto=require('crypto'),cp=require('child_process');
 const TW=[['B02','SW-TOWER02-B02_GreatGatekeeper01.glb','44fe7ea31fbe7637c3293359d6665d269c24a3803393cd7166926f195476da6d','대수문장 01','kair05'],
  ['B03','SW-TOWER02-B03_GreatGatekeeper06.glb','a511afe574afa6b92e55401ab5c6c83be445764e76dba75b82d73099e34bbb11','대수문장 06','kair10'],
  ['B05','SW-TOWER02-B05_NightmareKingEgo.glb','7c704d4af6905b6428b52c02cbaea22e37f84970f3e1977d39ab647595e15e67','EGO 강탈 악몽왕','hando03'],
  ['B09','SW-TOWER02-B09_SummoningMonolith.glb','e930dc167c606e4fb5c03c30cbba8b03082ff448890c5b1a07387e802856954e','소환진 검은기둥','dist06'],
  ['B11','SW-TOWER02-B11_SmilingSeraphMask.glb','44dd37cd4ca6b5ce83ca89f3c43e2141535b73c5cad55b2bc6e4402614bfd5fb','초천사의 웃는 가면','ep1a11'],
  ['B12','SW-TOWER02-B12_WinterthornWarden.glb','bbc5f97e5f9b8e746e8d4908ab12fc79f855044d5a42af5e35bff88a03f2c3f1','겨울숲 가시파수','ep1b06b'],
  ['B22','SW-TOWER02-B22_ChipFirewall.glb','4c0470bbb66c18f841058065a3fcba3d93df82ae4451aaac7b636183216823ff','칩 제단 방화벽','cult01'],
  // ⑯ R1431c(12-07): 늘어남 기준에 걸렸던 16종 중 14종 — 가중치 손질본(B16·B23 은 탑 결투 발-바닥 검사 초과로 미적용)(*_wfix.glb, scripts/r1431/tower-boss-weight-fix.mjs). 여섯째 값 = Dots 원본 SHA-256(손질 전)
  ['B01','SW-TOWER02-B01_GoblinChieftain_wfix.glb','00125fe2ba0b769ac609138a0a2b9af18800f6218d8006346b5bbabc9da6f943','고블린 추장','last305','da14b0ea54a9428d06925e2bbb79333fe4d692da8789d86cdd6a5c533c085878'],
  ['B04','SW-TOWER02-B04_Arbelia_wfix.glb','7d36387cb04de06d21e4b152b4dc008cfbf4278518fd99dd68610ce12a76d982','아르벨리아를 묶은 변조 명령','kair02','17963225a95b3caefd74721db567775ab4533551e7ee2784ffefc184acb90c37'],
  ['B06','SW-TOWER02-B06_BoyMammon_wfix.glb','3466d576f454ae25d9447440fe3bf1fb9e6f47e9435137e94c5fcc1602062b92','소년이 된 총지배인 · 맘몬','ep1b06b','a7387081a6e8f3a59fd98b9cab3eb7312c2446a5b5e02f2d76d701b7862ff91e'],
  ['B07','SW-TOWER02-B07_CompanionRevenant_wfix.glb','e09f7b2672eed89f019114b8f2c1cc8ad3183ce1f24e208738c12efb42c426e2','첫 동료의 악마잔영','dist04','8efe46feeaf72b136c98815aa47a429c3d784cf412fe945c2602b19074ca5cf9'],
  ['B08','SW-TOWER02-B08_ShadowCourier_wfix.glb','8bec0a93057ac9d7205e55650ac1d558d6c11003f2c47bb5bd9e153f11114146','숨이 끊긴 전령의 그림자','dist05','0b2997893d512674b60c10c5e6cd12c2621a43b368112e364b1d74561e31e1a2'],
  ['B10','SW-TOWER02-B10_RuinHeart_wfix.glb','f6e6eace07e7fe6487044c236b28f2475295add1bc1fd7659f7feeea37e88181','오만의 폐허핵','ep1a10','f74d8544cd8298cd6b8ed11b7da8a529909ccebdc4e1714e60bfdde3be9b8fb0'],
  ['B13','SW-TOWER02-B13_WarRegistrar_wfix.glb','ecd0e629728ec2c96c93b8743c1d5b091b024f83b8e4910ec1daa8c009b71186','제4단계 전쟁관리자','u201','5deb5115e854f6fadc753245cc9765e72afbb8a5e711da788f886d984a2cb526'],
  ['B14','SW-TOWER02-B14_MercyProctor_wfix.glb','7c0d8f67cf2a9eafd7b05d4d1b45cf50546cb03dbf555c2444543973cfb6c39b','제8단계 자비 교정관','u202','157f60984d10ac7297b52ce9cece05eebd873c1e882a55338fd233a89be324b8'],
  ['B15','SW-TOWER02-B15_FirstCommandBlight_wfix.glb','86762a1691519770080a94274828dd429a425fe625c30228d2a9bd0748f2bd08','최초명령 코어 오염체','kair01','1f2d4cf0b06b96d12ceccf51816c0e5489fa482b563bb9fbab4183749ad11886'],
  ['B17','SW-TOWER02-B17_CoreBearer_wfix.glb','f08902a562bb7104110f034321555d7582a2954d5fc04e767e245ad56b45dc57','코어 운반 집행자','hando02','5204658c8719597af139ec3404c09671ea7d19a60a9881a80355392b02a52e9c'],
  ['B18','SW-TOWER02-B18_BladeEffigy_wfix.glb','e7bba7b06e53afa86271fe4e2b4fd2e4fc12501c696dafe702446e7d3c319fac','환수검 모조체','hando03','38bf08d5b07f31c348a8a71d988c64e0cca61c288d510da65ddb62fd0c8b293a'],
  ['B19','SW-TOWER02-B19_WrongwayWitness_wfix.glb','3d58b4e95fcb9986f530dd6a7f855c5388f3651e00b60482ab92b4d7185a8d62','파란불 역주행 목격자','murder01','fdfef7ecfbe06ec9ea0d984b1788bacd552bdb9a70db3e2114d57c9e877e48b5'],
  ['B20','SW-TOWER02-B20_TestimonySeal_wfix.glb','d84051741d97a48266f6d3678c9f027b0289d1709e169e069d8c49e703abee21','진술 봉쇄 인과핵','murder04','1e673dcc22f427ad93e017bbf8352b9f477f4ba8eea7578d249731b368d8cf60'],
  ['B21','SW-TOWER02-B21_RooftopKeeper_wfix.glb','1f025ae25215b5ec069c36ec750e8403e6ac265b4c8f9103a6c1aa5adc3c6e5f','옥상 인과보관인','murder03','2c2eded709d9224bbfb33322e624e307112a3d75596af6a10d07b128125fe1b7']];
 // 7분야 심사(12-07, 사용자 3D 문턱 7.0): B09 6.5·B22 6.3 미달 → 탑 전용 표에서 '2d'(명단·3D 결투에서 빠짐). 나머지 5종 7.0~7.4 통과.
 const OFF=new Set(['B09','B22','B10','B18'])/* B10 6.9·B18 6.7(#1277 심사) */,TWON=TW.filter(t=>!OFF.has(t[0]));
 const s1410=fs.readFileSync(CS+'mob-3d-hf-r1410.js','utf8'),s1396=fs.readFileSync(CS+'mob3d-master-r1396.js','utf8'),readme=fs.readFileSync(ROOT+'/r96/assets/r1431/README.md','utf8');const fixTool=fs.readFileSync(ROOT+'/scripts/r1431/tower-boss-weight-fix.mjs','utf8');let total=0;const files=[];
 for(const [b,file,sha,name,zone,srcSha] of TW){const rel='assets/r1431/bosses/'+file,kid='tw'+b;ok(fs.existsSync(RT+rel),b+' GLB 있음 '+rel);const buf=fs.readFileSync(RT+rel);files.push(RT+rel);total+=buf.length;
  ok(crypto.createHash('sha256').update(buf).digest('hex')===sha,b+(srcSha?' SHA-256 = 손질본 기록(scripts/r1431/tower-boss-weight-fix.mjs 결과)':' SHA-256 = Dots DONE 메모(원본 그대로)'));
  if(srcSha){ok(/_wfix\.glb$/.test(file)&&srcSha!==sha&&readme.includes(srcSha),b+' 손질본 표시(_wfix)·자산표에 Dots 원본 SHA-256 도');ok(fixTool.includes("'"+b+"','"+file.replace('_wfix.glb','.glb')+"'"),b+' 손질 도구 표에 있음');}ok(buf.readUInt32LE(0)===0x46546c67&&buf.length<=4e6,b+' glb·4MB 이하');
  const j=JSON.parse(buf.slice(20,20+buf.readUInt32LE(12)).toString('utf8')),an=(j.animations||[]).map(a=>a.name);ok((j.skins||[]).length>=1,b+' 스킨');for(const re of [/^idle$/i,/^(walk|float|move)$/i,/^attack/i,/^hit$/i,/^death$/i])ok(an.some(a=>re.test(a)),b+' 클립 '+re);
  ok(s1410.includes(kid+":['"+rel+"',/(?!)/,'"+name+"',true]"),b+' R1410 표: '+kid+' → '+name);ok(s1396.includes("'r1410:"+kid+"':'"+(OFF.has(b)?'2d':'3d')+"'"),b+' R1396 탑 전용 표'+(OFF.has(b)?'(7분야 7.0 미달로 꺼둠 = 2d)':''));ok(readme.includes(file)&&readme.includes(sha),b+' 자산표(README)에 파일·SHA-256');
  ok(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8').includes(rel),b+' manifest');}
 ok(total<=60e6,'탑 보스 GLB 합계 60MB 이하 '+total);ok(TW.length===21&&TW.filter(t=>t[5]).length===14,'탑 보스 3D 21종(원본 7 + 손질본 14)');
 ok(!/ep1b06|mammon/i.test(fixTool.replace(/BoyMammon/g,''))&&!TW.some(t=>/^assets\/(?!r1431\/)/.test(t[1])),'손질 도구·새 자산은 맘몬 맵·기존 맘몬 자산을 건드리지 않음(assets/r1431/bosses 안에만)');
 ok(/pick\(\/\^move\$\/i\)/.test(s1410),'R1410: Dots 탑 보스의 걷기 클립 이름 move 도 받음');
 ok(/const TOWER_ONLY=new Set\(\[/.test(s1410)&&TW.every(t=>new RegExp("TOWER_ONLY=new Set\\(\\[[^\\]]*'tw"+t[0]+"'").test(s1410))&&/TOWER_ONLY\.has\(k\)&&!inTower\(\)\)k=null/.test(s1410),'R1410: 탑 전용 종류는 탑 방 밖에서 고르지 않음');
 // 늘어남 판정(실제 기준): stretch-check.mjs 는 파일 인자를 주면 수치만 찍고 판정하지 않는다 → 여기서 그 검사의 기준 상수(SLAB_MAX·P999_MAX·GAP_MAX)를 읽어 파일마다 판정한다.
 {const sc=fs.readFileSync(path.join(ROOT,'r96','qa','r1339','stretch-check.mjs'),'utf8'),lim=/const SLAB_MAX = ([\d.]+), P999_MAX = ([\d.]+), GAP_MAX = ([\d.]+);/.exec(sc);ok(!!lim&&+lim[1]===.6&&+lim[2]===.05&&+lim[3]===.02,'늘어남 기준 상수 = slab .6%·p99.9 .05·gap .02(R1339)');
  const out=cp.execFileSync(process.execPath,[path.join(ROOT,'r96','qa','r1339','stretch-check.mjs'),...files],{encoding:'utf8',maxBuffer:1<<24});
  const got=out.split('\n').filter(Boolean).map(l=>{const m=/^(\S+)\s+drag%=\s*([\d.]+)\s+slab%=\s*([\d.]+)\s+p99\.9=([\d.]+)\s+gap=([\d.]+)/.exec(l);return m?{file:m[1].split('/').pop(),slab:+m[3],p999:+m[4],gap:+m[5]}:null;});
  ok(got.length===TW.length&&got.every(Boolean),'늘어남 검사 출력 '+TW.length+'줄(파일마다 한 줄)');const table=[];
  TW.forEach(([b,file],k)=>{const g=got[k]||{};ok(g.file===file&&Number.isFinite(g.slab)&&g.slab<=+lim[1]&&Number.isFinite(g.p999)&&g.p999<=+lim[2]&&Number.isFinite(g.gap)&&g.gap<=+lim[3],b+' 늘어남 판정 통과: slab '+g.slab+'% ≤ '+lim[1]+'·p99.9 '+g.p999+' ≤ '+lim[2]+'·gap '+g.gap+' ≤ '+lim[3]);table.push(b+' '+g.slab+'/'+g.p999);
   const row=readme.split('\n').find(l=>l.includes('| '+file+' |'));if(TW[k][5])ok(!!row&&row.includes('| '+g.slab.toFixed(3)+' | '+g.p999.toFixed(4)+' |'),b+' 자산표의 손질 뒤 수치 = 지금 잰 값('+g.slab.toFixed(3)+' · '+g.p999.toFixed(4)+')');});
  console.log('탑 보스 늘어남(slab%/p99.9):',table.join('  '));}
 // 판정: 탑 방에서만 3D(설정 꺼짐·legacy 포함), 탑 밖은 설정을 켜도 2D, GPU 대체면 2D, 기본 표는 그대로
 for(const [b] of TW.filter(t=>OFF.has(t[0]))){const kid='tw'+b;const {D,M}=loadDim({extra:{towerR1431:true}});ok(D.decide('r1410',kid)==='2d'&&D.use('r1410',kid,true)===false&&M.towerTable()['r1410:'+kid]==='2d','심사 미달 꺼둠: 탑 방에서도 '+kid+' 2D');}
 for(const [b] of TWON){const kid='tw'+b;
  {const {D,M}=loadDim({extra:{towerR1431:true}});ok(D.use('r1410',kid,false)===true&&D.decide('r1410',kid)==='3d','탑 방: '+kid+' 3D');ok(M.table()['r1410:'+kid]===undefined&&M.towerTable()['r1410:'+kid]==='3d','기본 표에는 없고 탑 전용 표에만 '+kid);}
  {const {D}=loadDim({webdriver:true,extra:{towerR1431:true}});ok(D.use('r1410',kid,false)===true,'탑 방 legacy: '+kid+' 3D');}
  {const {D}=loadDim({zone:'kair05',ls:{'storyworld.r1396.mob3d':'on'}});ok(D.use('r1410',kid,true)===false&&D.decide('r1410',kid)==='2d','탑 밖(설정 켬): '+kid+' 2D 그대로');}
  {const {D}=loadDim({extra:{towerR1431:true,tower2dR1431:true}});ok(D.use('r1410',kid,true)===false,'탑 GPU 대체: '+kid+' 2D');}
  {const {D}=loadDim({extra:{survivalR600:true,towerR1431:true}});ok(D.use('r1410',kid,true)===false,'무한생존 방: '+kid+' 2D');}}
 {const {M}=loadDim({ls:{'storyworld.r1396.mob3d':'on'}});ok(Object.keys(M.towerTable()).length===TW.length&&M.inspect().three===Object.values(M.table()).filter(v=>v==='3d').length,'탑 전용 표 '+TW.length+'종·기본 3D 수는 그대로');}
 // 명단: 탑 전용 표를 합치면 서사 순서 자리에 들어간다
 {const rows=[{id:'kair05',bosses:[{name:'대수문장 01',boss:true}]},{id:'z',bosses:[{name:'갑',boss:true}]}],names={'r1410:twB02':'대수문장 01','r1:x':'갑'};
  ok(P.rosterOf(rows,names,{'r1:x':'3d'}).length===1,'탑 전용 표 없이는 명단에 없음');const R2=P.rosterOf(rows,names,Object.assign({'r1:x':'3d'},{'r1410:twB02':'3d'}));ok(R2.length===2&&R2[0].key==='r1410:twB02'&&R2[0].zone==='kair05','탑 전용 표를 합치면 명단에(서사 순서)');
  ok(/towerTable/.test(src),'탑 오버레이가 탑 전용 표를 명단에 합침');}
}
// ⑮ R1431d 전투 이펙트 시트(아스트라 SW-ASTRA4 ④ E01~E18): 표·프레임·알파 규칙(R1369)·쓰임·파일·탑 안에서만
{const D=P.SFX_DEF;ok(D&&Object.keys(D).length===18&&Object.keys(D).join()===Array.from({length:18},(_,i)=>'E'+String(i+1).padStart(2,'0')).join(),'이펙트 시트 표 18종(E01~E18)');
 ok(Object.values(D).reduce((a,d)=>a+d.n,0)===304,'모두 304프레임');ok(['E08','E09'].every(k=>D[k].n===24&&D[k].cols===6)&&Object.keys(D).filter(k=>!['E08','E09'].includes(k)).every(k=>D[k].n===16&&D[k].cols===4),'E08·E09 6×4 24프레임, 나머지 4×4 16프레임');
 const use=u=>Object.keys(D).filter(k=>D[k].use===u).join();ok(use('shot')==='E01,E04,E13,E14,E15,E16,E17,E18'&&use('ground')==='E02,E03,E11,E12'&&use('air')==='E05,E06,E07,E08,E09,E10','쓰임 = 적용 안내(진행 판·바닥 판·빌보드)');
 ok(Object.keys(D).filter(k=>D[k].loop).join()==='E04,E06,E13,E14,E15,E16,E17,E18','반복 재생 = E04·E06(+비행 루프 E13~E18)');
 ok(P.sfxShotOf('R1')==='E13'&&P.sfxShotOf('R2')==='E14'&&P.sfxShotOf('R3')==='E15'&&P.sfxShotOf('R4')==='E16'&&P.sfxShotOf('R5')==='E17'&&P.sfxShotOf('R6')==='E18'&&P.sfxShotOf('R3','line')==='E04'&&P.sfxShotOf('R9')==='E04','방 계열별 비행체(R1~R6 → E13~E18), 줄 모양 = E04');
 // 프레임
 ok(D.E05.start===5&&P.sfxFrame(D.E05,0)===5&&P.sfxFrame(D.E05,.1)===7&&P.sfxFrame(D.E05,9)===15&&D.E05.rim&&D.E05.add&&D.E05.size>=4,'E05: 앞의 작은 점 5칸 건너뜀(첫 0.1초에 퍼지는 파열)·밝은 테두리·가산 판·4 m');
 ok(P.sfxFrame(D.E02,0)===0&&P.sfxFrame(D.E02,D.E02.dur*.5)===8&&P.sfxFrame(D.E02,99)===15,'한 번 재생: 0 → 가운데 8 → 끝 15 에 멈춤');ok(P.sfxFrame(D.E04,0)===0&&P.sfxFrame(D.E04,1/20*17)===1,'반복: 17번째에 1로 돎');
 ok(P.sfxFrame(D.E03,0,.5)===8&&P.sfxFrame(D.E03,0,1)===15&&P.sfxFrame(D.E08,D.E08.dur)===23,'진행 비율·24프레임 끝');
 {const u=P.sfxUV(D.E01,5),w=P.sfxUV(D.E09,7);ok(near(u[0][0],.25)&&near(u[1][0],.5)&&near(u[0][1],.75)&&near(u[2][1],.5),'칸 uv(4열: 5번 = 2행 2열)');ok(near(w[0][0],1/6)&&near(w[1][0],2/6)&&near(w[0][1],.75),'칸 uv(6열: 7번 = 2행 2열)');}
 // 알파 규칙(R1369)
 ok(P.sfxAlpha('hazard',0,0)===.7&&P.sfxAlpha('hazard',1,.9)===.7&&near(P.SFX_HOLE.k*.7,.3),'위험 그림 0.7, 그 안에 선 캐릭터 자리 0.3');
 // 보스 예고 고리(E03): 연기로 다 차오르면 보스 발밑이 새까만 구멍처럼 읽힌다. 붉은 테두리는 그대로 또렷하고 안쪽 연기만 캐릭터 자리 세기(0.3) 아래로
 {/* 처치 이펙트 E08 은 두건 쓴 사람이 재로 흩어지는 그림이다. 새 3D 보스는 제 몸이 쓰러져 흩어지므로 그 뒤에 딴사람이 겹쳐 서 있으면 안 된다(2026-12-25) */const T9=loadTower(),F=T9.A.pure.sfxFall,w0=T9.win,b={name:'보라검천사'};const at=(k,v)=>{const o=w0.__STORYWORLD_BOSS3D_R1590__;if(v===undefined)delete w0.__STORYWORLD_BOSS3D_R1590__;else w0.__STORYWORLD_BOSS3D_R1590__=v;try{return typeof F==='function'?F(k):NaN;}finally{if(o===undefined)delete w0.__STORYWORLD_BOSS3D_R1590__;else w0.__STORYWORLD_BOSS3D_R1590__=o;}};
  ok(at(b,{takes:e=>e===b})===null,'새 3D 로 쓰러지는 보스는 E08 없음');ok(at(b,{takes:()=>false})==='E08','2D·옛 3D 보스는 그대로 E08');ok(at(b)==='E08'&&at(b,{})==='E08','새 3D 가 없어도 그대로');ok(at(b,{takes(){throw Error('x');}})==='E08','물음이 깨져도 그대로');ok(/const fall=sfxFall\(b\);if\(fall\)sfxSpawn\(r,'d:'\+S\.floor,fall/.test(src),'쓰러질 때 그 답을 씀');}
 {const K=P.sfxRingK,R9=P.SFX_RING,has=typeof K==='function'&&!!R9,k=d=>has?K(d):NaN;ok(has,'예고 고리 안쪽을 옅게 하는 계산이 있음');ok(near(k(0),.3)&&near(k(.45),.3),'고리 한가운데는 0.3배');ok(near(k(.78),1)&&near(k(.9),1)&&near(k(1.2),1),'테두리(칸 반지름의 .78 부터)는 그대로 — 예고가 약해지지 않음');
  ok(.7*k(0)<=.3+1e-9&&.7*k(.9)===.7,'안쪽 세기 0.3 이하, 테두리 0.7');let m=0;for(let d=0;d<1;d+=.01)if(k(d+.01)<k(d)-1e-9)m++;ok(has&&m===0,'가운데에서 테두리로 끊김 없이 짙어짐');ok(near(k(NaN),1)&&near(k(-1),.3),'깨진 거리에서는 예고를 지우지 않음');
  ok(D.E03.ring===true&&Object.values(D).filter(d=>d.ring).length===1,'예고 고리 한 장에만(착탄 E02 는 그대로)');const fr=has&&P.sfxHazardGLSL?[P.sfxHazardGLSL(true),P.sfxHazardGLSL(false)]:['',''];
  ok(fr[0].includes('min(')&&fr[0].includes(R9&&R9.k.toFixed(4))&&/smoothstep/.test(fr[0]),'셰이더도 같은 값, 캐릭터 자리와 겹쳐 두 번 옅어지지 않음(더 옅은 쪽 하나만)');ok(fr[1]&&!/uRing/.test(fr[1])&&/gl_FragColor\.a\*=uHoleK/.test(fr[1]),'다른 위험 그림의 셰이더는 앞과 같음');}
 ok(P.sfxAlpha('hit',.05,.9)===.6&&P.sfxAlpha('hit',.1,0)===.25&&P.sfxAlpha('hit',.3,.9)===.25,'적중 첫 0.1초 0.6 → 0.25');
 ok(P.sfxAlpha('bg',0,0,.9)===.35&&P.sfxAlpha('bg',0,.9,.2)===.2&&D.E07.role==='bg'&&D.E11.role==='bg'&&D.E12.role==='bg','배경 0.35 이하(E07·E11·E12)');
 ok(P.sfxAlpha('air',0,.41,.9)===.3&&P.sfxAlpha('air',0,.39,.9)===.9&&P.SFX_BODY.over===.4&&P.SFX_BODY.cap===.3,'캐릭터를 40% 넘게 가리면 0.3');
 ok(Object.values(D).every(d=>d.role!=='air'||d.base<=1)&&D.E05.role==='hit'&&D.E02.role==='hazard'&&D.E03.role==='hazard','역할 배정(E05 적중·E02/E03 위험)');
 // 파일: 가공본 WebP 크기 = 열×256, 행×256, 목록에 들어감
 const man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files.map(f=>f.path),inp=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8'));const inAll=JSON.stringify(inp);
 const webpSize=b=>{const t=b.toString('ascii',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+((v>>14)&0x3fff)];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];};
 for(const k of Object.keys(D)){const rel='assets/r1431/SW-ASTRA4_'+k+'.webp',f=RT+rel;ok(fs.existsSync(f),k+' 시트 파일');const b=fs.readFileSync(f),[w,h]=webpSize(b);ok(w===D[k].cols*256&&h===Math.ceil(D[k].n/D[k].cols)*256,k+' 크기 '+w+'×'+h);
  ok(man.includes(rel)&&inAll.includes(rel),k+' manifest·runtime-inputs');ok(P.SFX_URL(k)===rel,k+' 경로');}
 // 탑 보스방 안에서만·도형 투사체 없음·시트 없으면 엔진 그림 그대로
 const blk=src.slice(src.indexOf('// ───────── 전투 이펙트 시트'),src.indexOf('function sfxInspect'));ok(blk.length>2000,'이펙트 시트 구역');
 ok(/function sfxTick\(r\)\{if\(!here\(\)\|\|R\.r!==r\)return;/.test(blk)&&/function qaSfx\(id,o\)\{const r=host\(\);if\(!r\|\|!here\(\)/.test(blk),'탑 보스방 안에서만 돈다');
 ok(!/(CircleGeometry|RingGeometry|SphereGeometry|lineTo|\.arc\(|LineBasicMaterial)/.test(blk),'도형(코드 원·선)으로 그리지 않음 — 시트 판만');
 ok(/if\(st==='flight'\)\{const id=sfxShotOf\([^;]+;if\(!sfxTex\(id\)\)return false;/.test(blk)&&/sfxTex\('E06'\)/.test(blk)&&/function sfxSpawn\(r,key,id,o\)\{const def=SFX_DEF\[id\],tex=sfxTex\(id\);if\(!def\|\|!tex\)return null;/.test(blk),'시트를 못 읽으면 엔진 그림을 숨기지 않고 판도 안 만듦');
 ok(/function take\(c\)\{if\(sfxTake\(c\)\)return 'sheet';/.test(src)&&/function frameEnd\(r\)\{FX\.collecting=false;try\{sfxTick\(r\);\}/.test(src)&&/function cleanupVisual\(\)\{try\{clearFx\(\);sfxClear\(true\);/.test(src),'렌더 감싸기에 연결·탑을 나가면 텍스처 풂');
 ok(/mark\(m,'fx'\);m\.layers\.set\(HOST_LAYER\)/.test(blk)&&/depthWrite:false,depthTest:true/.test(blk),'판 = r1055Skip·r451 표식·깊이 쓰기 없음');
 ok(/A\.inspect\(\)\.fx/.test('A.inspect().fx')&&typeof A.qaSfx==='function','검사 API qaSfx');}
// ⑨ 빌드 연결 5곳
const html=fs.readFileSync(RT+'index.html','utf8');
ok(html.split('<script src="./'+F+'"></script>').length===2,'스크립트 태그 1개');
ok(html.includes('<script src="./mob3d-master-r1396.js"></script>\n<script src="./draw-cache-r1397.js"></script>\n<script src="./'+F+'"></script>\n'),'3D 몹 지정(R1396)·그림 캐시(R1397) 바로 뒤에 읽음(R1397 의 "R1396 바로 뒤" 단언을 깨지 않음 — 무한생존 R1430 줄·맨 끝 묶음과 겹치지 않음)');
ok(html.indexOf('"./'+F+'"')>html.indexOf('"./mob-3d-hf-r1410.js"')&&html.indexOf('"./'+F+'"')>html.indexOf('"./survival-michaela-ending-r1010.js"')&&html.indexOf('"./'+F+'"')<html.indexOf('<script src="./combat-r118.js"></script>'),'3D 몹 뒤·combat-r118 앞');
// 엔진 연결은 읽을 때가 아니라 첫 화면 갱신 때(뒤에 읽히는 오버레이까지 다 감싼 다음 맨 바깥)
{const raf=[];const eng={makeRoom(){},enterRegion(){},getRoom(){},tick(){}};const t=loadTower({extra:{...eng,requestAnimationFrame:f=>{raf.push(f);return 1;}}});
 ok(t.A.inspect().installed===false&&raf.length===1,'읽을 때는 엔진을 감싸지 않음');raf[0]();ok(t.A.inspect().installed===true,'첫 화면 갱신에서 엔진 연결');}
ok(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8').includes("'"+F+"'"),'공개 검증 목록');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1431/r1431-cpu-check.cjs'),'CI 검사 줄');
ok(JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files.some(f=>f.path===F),'manifest');
ok(JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8')).textPaths.includes(F),'runtime-inputs');
console.log('R1431 CPU check OK',n,'assertions');
