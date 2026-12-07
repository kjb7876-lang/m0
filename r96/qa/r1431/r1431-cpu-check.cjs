// R1431 무한의 탑 완전 3D 보스방 CPU 검사(사용자 2026-12-07 "3d 보스방은 모든게 3d화", "투사체와 이펙트는 시점따라 화면에 맞게 계산", "이펙트가 조금 멀리서부터 보이면").
//  실제 오버레이(tower-3d-r1431.js·mob3d-master-r1396.js)와 실제 엔진 묶음(dist/phase1.js 의 explorationBlocked·Projection)을 vm 에서 돌린다.
//  보는 것: ① 방 규격(24×24 m·4 m 격자·벽 6 m·카메라 쪽 난간 1 m·결투단 12 m·기둥 4·비석) ② 충돌(결투 공간 16×16 m 비어 있음·벽 막힘·문 열림)
//   ③ 탑 방 = 3D 고정(설정 꺼짐·자동 검사 legacy 에서도), 무한생존·사몽은 그대로 2D, GPU 대체(tower2dR1431)면 2D ④ 가까운 거리 흐리기 0/1.5/2.5/3.5 m
//   ⑤ 이펙트 3분류·판 크기(미터)·투사체 방향 = 속도 ⑥ 주기 수치 k=0·1·20 ⑦ 층 넘길 때 GPU 자원 풀기 ⑧ 렌더 감싸기 표식 물려받기 ⑨ 빌드 연결 5곳.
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
const {A,ThreeRenderer,calls}=loadTower();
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
function loadDim({webdriver=false,search='',zone='last301',layer='STORY',ls={},extra={}}={}){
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
{const {D}=loadDim();for(const [t,k] of BOSS3D)ok(D.use(t,k,true)===false,'회귀: 보통 방 기본 2D '+t+':'+k);}
{const {D}=loadDim({extra:{survivalR600:true},ls:{'storyworld.r1396.mob3d':'on'}});for(const [t,k] of BOSS3D)ok(D.use(t,k,true)===false&&D.active(t,true)===false,'회귀: 무한생존 방은 켜도 2D '+t+':'+k);}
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
 ok(P.atlasOf(0)==='A'&&P.atlasOf(1)==='B'&&P.atlasOf(2)==='C'&&P.atlasOf(3)==='A','아틀라스 A→B→C 주기마다');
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
 {const man=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files.map(f=>f.path);for(const f of fs.readdirSync(AD))ok(man.includes('assets/r1431/'+f),'manifest 에 '+f);}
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
 ok(P.roomOf(1).id==='R1'&&P.roomOf(10).id==='R1'&&P.roomOf(11).id==='R2'&&P.roomOf(20).id==='R2'&&P.roomOf(60).id==='R6'&&P.roomOf(61).id==='R1'&&P.roomOf(121).id==='R1','층 1·10→R1, 11→R2, 60→R6, 61→R1');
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

// ⑨ 빌드 연결 5곳
const html=fs.readFileSync(RT+'index.html','utf8');
ok(html.split('<script src="./'+F+'"></script>').length===2,'스크립트 태그 1개');
ok(html.includes('<script src="./mob3d-master-r1396.js"></script>\n<script src="./'+F+'"></script>\n'),'3D 몹 지정(R1396) 바로 뒤에 읽음(3D 오버레이 옆 — 무한생존 R1430 줄·맨 끝 묶음과 겹치지 않음)');
ok(html.indexOf('"./'+F+'"')>html.indexOf('"./mob-3d-hf-r1410.js"')&&html.indexOf('"./'+F+'"')>html.indexOf('"./survival-michaela-ending-r1010.js"')&&html.indexOf('"./'+F+'"')<html.indexOf('<script src="./combat-r118.js"></script>'),'3D 몹 뒤·combat-r118 앞');
// 엔진 연결은 읽을 때가 아니라 첫 화면 갱신 때(뒤에 읽히는 오버레이까지 다 감싼 다음 맨 바깥)
{const raf=[];const eng={makeRoom(){},enterRegion(){},getRoom(){},tick(){}};const t=loadTower({extra:{...eng,requestAnimationFrame:f=>{raf.push(f);return 1;}}});
 ok(t.A.inspect().installed===false&&raf.length===1,'읽을 때는 엔진을 감싸지 않음');raf[0]();ok(t.A.inspect().installed===true,'첫 화면 갱신에서 엔진 연결');}
ok(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8').includes("'"+F+"'"),'공개 검증 목록');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('node r96/qa/r1431/r1431-cpu-check.cjs'),'CI 검사 줄');
ok(JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')).files.some(f=>f.path===F),'manifest');
ok(JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8')).textPaths.includes(F),'runtime-inputs');
console.log('R1431 CPU check OK',n,'assertions');
