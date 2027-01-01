// R1487 무한의 탑 '완전 3D' 시험판 CPU 검사(사용자 2026-12-17 "기획부터 해서 들어갈 때 고르는 걸로, 완전 3D는 한 공간·한 보스 테스트, 상호작용·최적화·버그 없게").
//  실제 오버레이(tower-full3d-r1487.js)를 vm 에서 읽어 순수 계산을 본다. 충돌은 실제 탑 오버레이(tower-3d-r1431.js)의 layout 해석 + Dots layout.json 으로.
//  ① 설정·끄기 키·주소 ② 고르기 창 판정(발록 층만·저사양·GPU 잃음·싸움 중만) ③ 카메라 궤도·위아래 제한 ④ 카메라 벽 당김·천장
//  ⑤ 이동 방향(카메라 기준) ⑥ 원-상자 미끄럼 충돌(벽 통과 불가·빠른 이동도 터널 없음) ⑦ 부채꼴 적중 경계 ⑧ 보스 행동 선택 ⑨ 광폭화 수치
//  ⑩ 피해 상한 30% ⑪ 엔진 자리·체력 넘김 왕복 ⑫ 이펙트 알파 상한 .666·가까움 숨김 ⑬ 빌드 연결 5곳. GPU·실기기·실제 플레이는 보지 않는다(미검증).
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const ROOT=path.resolve(__dirname,'../../..'),CS=ROOT+'/r96/client-source/',RT=ROOT+'/r96/runtime-text/';
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
const F='tower-full3d-r1487.js';
ok(fs.existsSync(CS+F),'오버레이 있음');
const src=fs.readFileSync(CS+F,'utf8');
ok(fs.existsSync(RT+F)&&fs.readFileSync(RT+F,'utf8')===src,'runtime-text 사본 같음');
function load(file,{search='',store={}}={}){const win={};win.window=win;
 const ls={getItem:k=>Object.prototype.hasOwnProperty.call(store,k)?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 const ctx={window:win,navigator:{webdriver:false,maxTouchPoints:0},location:{search},localStorage:ls,console,performance:{now:()=>0},requestAnimationFrame:()=>0,cancelAnimationFrame(){},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},
  addEventListener(){},removeEventListener(){},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){},addEventListener(){},classList:{add(){},remove(){},toggle(){}}}),addEventListener(){},removeEventListener(){},baseURI:'http://x/',head:null,body:null,documentElement:null,hidden:false}};
 ctx.window.localStorage=ls;Object.assign(win,ctx,{window:win});vm.runInNewContext(fs.readFileSync(CS+file,'utf8'),ctx);return win;}
const W=load(F),A=W.__STORYWORLD_TOWER_FULL3D_R1487__;ok(A&&A.pure,'API·순수 계산 내보냄');const P=A.pure;
ok(/^R1487/.test(A.revision),'판 이름 R1487');

// ① 설정·끄기
let d=P.settings({flag:null,saved:null,url:null});ok(d.enabled===true&&d.remembered==='ask','기본 = 켜짐·물어보기');
d=P.settings({flag:'off',saved:'full3d',url:null});ok(d.enabled===false,'끄기 키 off 면 완전 3D 통째로 꺼짐');
d=P.settings({flag:null,saved:'quarter',url:null});ok(d.enabled&&d.remembered==='quarter','기억한 선택 쿼터뷰');
d=P.settings({flag:null,saved:'full3d',url:null});ok(d.remembered==='full3d','기억한 선택 완전 3D');
d=P.settings({flag:null,saved:'zzz',url:null});ok(d.remembered==='ask','이상한 저장값은 물어보기');
d=P.settings({flag:'off',saved:null,url:'1'});ok(d.enabled===true&&d.remembered==='full3d'&&d.test===true,'주소 ?tower3d87=1 은 시험 입구(끄기 키보다 우선)');
d=P.settings({flag:null,saved:'full3d',url:'0'});ok(d.enabled===false,'주소 ?tower3d87=0 은 끔');
ok(P.KEYS.flag==='storyworld.r1487.full3d'&&P.KEYS.view==='storyworld.r1487.towerView','설정 키 이름');

// ② 고르기 창 판정
const base={enabled:true,towerActive:true,phase:'fight',bossKey:'r1338:balrog',lowTier:false,glLost:false};
let o=P.offer(base);ok(o.show&&o.full3d&&o.reason===null,'발록 층·싸움 중 → 창 보이고 완전 3D 가능');
o=P.offer({...base,bossKey:'b09:knight'});ok(o.show&&!o.full3d&&o.reason==='boss','다른 보스 층 → 창은 보이되 완전 3D 꺼짐(이유 boss)');
o=P.offer({...base,lowTier:true});ok(!o.full3d&&o.reason==='tier','저사양 → 꺼짐(tier)');
o=P.offer({...base,glLost:true});ok(!o.full3d&&o.reason==='gpu','GPU 잃음 → 꺼짐(gpu)');
o=P.offer({...base,enabled:false});ok(!o.show,'끄기 키면 창 자체 없음');
o=P.offer({...base,phase:'cleared'});ok(!o.show,'층을 깬 뒤엔 창 없음');
o=P.offer({...base,towerActive:false});ok(!o.show,'탑 밖은 창 없음');
ok(P.isTrialBoss('r1338:balrog')&&P.isTrialBoss('balrog')&&!P.isTrialBoss('b01')&&!P.isTrialBoss(null),'시험판 보스 = 발록만');

// ③ 카메라 궤도
const D2R=Math.PI/180;ok(near(P.clampPitch(-80*D2R),-40*D2R)&&near(P.clampPitch(60*D2R),25*D2R)&&near(P.clampPitch(.1),.1),'위아래 −40°~+25°');
ok(P.clampPitch(NaN)===0,'NaN 위아래 → 0');
let c=P.orbit({x:0,y:1.5,z:0},0,0,4,0);ok(near(c.x,0)&&near(c.y,1.5)&&near(c.z,4),'yaw 0 = 북(−Z)을 봄 → 카메라는 남(+Z) 4 m');
c=P.orbit({x:0,y:1.5,z:0},Math.PI/2,0,4,0);ok(near(c.x,4)&&near(c.z,0,1e-9),'yaw 90° = 서(−X)를 봄 → 카메라는 동(+X)');
c=P.orbit({x:0,y:1.5,z:0},0,-30*D2R,4,0);ok(c.y>1.5&&near(Math.hypot(c.x,c.y-1.5,c.z),4),'내려다보면 카메라가 위로, 거리 유지');
c=P.orbit({x:0,y:1.5,z:0},0,0,4,.55);ok(near(c.x,.55),'오른쪽 어깨 0.55 m');
const f=P.forward(0,0);ok(near(f.x,0)&&near(f.z,-1)&&near(f.y,0),'앞 벡터 yaw0 = −Z');

// 실제 탑 충돌 자료(Dots layout.json + R1 구조 표)
const TW=(()=>{const win={};win.window=win;const ctx={window:win,navigator:{webdriver:false},location:{search:''},localStorage:{getItem:()=>null,setItem(){}},console,performance:{now:()=>0},requestAnimationFrame:()=>0,setInterval:()=>0,setTimeout:()=>0,
 document:{getElementById:()=>null,createElement:()=>({style:{},getContext:()=>null,appendChild(){},setAttribute(){}}),baseURI:'http://x/',head:null,documentElement:null}};vm.runInNewContext(fs.readFileSync(CS+'tower-3d-r1431.js','utf8'),ctx);return win.__STORYWORLD_TOWER_R1431__.pure;})();
const layout=JSON.parse(fs.readFileSync(RT+'assets/r1431/SW-TOWER01_layout.json','utf8'));
const boxes=P.arenaBoxes(TW,layout);ok(Array.isArray(boxes)&&boxes.length>=10,'충돌 상자 = 탑 layout + R1 기둥',boxes.length);
ok(boxes.some(b=>/^P01/.test(b.name))&&boxes.some(b=>b.seal),'기둥·봉인문 상자 포함');
const fb=P.arenaBoxes(TW,null);ok(fb.length>=10,'layout 못 읽으면 임시판 상자(modules)로');

// ④ 카메라 벽 당김
let cc=P.camCollide({x:0,y:1.5,z:10},{x:0,y:3,z:14.5},boxes,{});ok(cc.pos.z<11.8&&cc.t<1,'남쪽 벽 너머 카메라 → 벽 앞으로 당김',cc);
cc=P.camCollide({x:0,y:1.5,z:0},{x:0,y:3,z:4},boxes,{});ok(near(cc.t,1)&&near(cc.pos.z,4),'가운데(빈 결투 공간)는 그대로');
cc=P.camCollide({x:0,y:5,z:0},{x:0,y:9,z:3},boxes,{});ok(cc.pos.y<=5.6+1e-9,'천장 5.6 m 상한');
{const tg={x:0,y:1.45,z:2.2};for(const pt of [P.PITCH.max,.2,0]){const w=P.orbit(tg,1.04,pt,4.2,.55),c=P.camCollide(tg,w,boxes,{});ok(c.pos.y>=.35-1e-9&&Number.isFinite(c.pos.x),'위를 올려다봐도 카메라는 바닥(0.35 m) 아래로 안 감 pitch '+pt,c);}
 const w=P.orbit(tg,0,P.PITCH.max,4.2,0),c=P.camCollide(tg,w,boxes,{});ok(c.t<1&&near(c.pos.y,.35),'바닥에 닿으면 영웅 쪽으로 당김(경계: 딱 0.35 m)',c);
 const w2=P.orbit(tg,0,P.PITCH.min,4.2,0),c2=P.camCollide(tg,w2,boxes,{});ok(near(c2.t,1),'내려다볼 때(바닥 위)는 그대로(회귀)',c2);}
// 심사 1: 벽에 몰려 카메라가 영웅에 붙으면 위로 올리고 시야를 넓힘, 영웅은 0.2 이하로 옅게
ok(typeof P.closeLift==='function'&&P.closeLift(4.2).up===0&&P.closeLift(4.2).fov===0,'멀면 그대로');
ok(P.closeLift(2.2).up===0&&P.closeLift(.6).up>=1&&P.closeLift(.2).up===P.closeLift(.6).up&&P.closeLift(.6).fov>=8,'가까울수록 위로(경계 2.2 m 시작·0.6 m 최대)');
ok(P.closeLift(1.4).up>0&&P.closeLift(1.4).up<P.closeLift(.6).up,'사이는 이어짐');ok(P.closeLift(NaN).up===0,'NaN 은 그대로');
ok(P.heroAlpha(1.0)<=.2&&P.heroAlpha(1.2)===1&&P.heroAlpha(3)===1,'1.1 m 안이면 영웅 0.2 이하');
// 심사 3: 방 꾸밈은 쿼터뷰 탑 꾸밈(r1431-tower-extra)을 그대로 쓰되 바닥 밑 층·사슬은 뺌(그리기 호출)
ok(typeof P.dressKeep==='function'&&P.dressKeep('r1431:brazier')&&P.dressKeep('r1431:brazier_flame')&&P.dressKeep('r1431:sconce')&&P.dressKeep('r1431:statue')&&P.dressKeep('r1431:floor_ink')&&P.dressKeep('r1431:emblem'),'화로·벽등·석상·바닥 먹문양·문장 남김');
ok(!P.dressKeep('r1431:lower_floor_1')&&!P.dressKeep('r1431:lower_glow_2')&&!P.dressKeep('r1431:chain')&&!P.dressKeep(''),'바닥 밑 층·사슬·이름 없음 뺌');
// 심사 2: 타격 이펙트 표(영웅 적중·Q·발록 swing·slam 착지) — 시트 키와 R1369 역할
ok(P.HIT_FX&&P.HIT_FX.heroHit==='E05'&&P.HIT_FX.slamLand==='E02'&&P.HIT_FX.swing==='E01','타격 이펙트 표');
// 사용자 12-17 07:37Z '적중 이펙트 개선': 먹색 E05 가 발록 검붉은 몸 위에서 약함 → 영웅 적중에만 밝은 가산 섬광(기존 slash-flare 그림)을 짧게 겹침
ok(P.HIT_FX.flash==='flare'&&P.FLARE_URL==='assets/vfx/slash-flare.webp'&&/"assets\/vfx\/slash-flare\.webp"/.test(fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8')),'적중 섬광 그림 = slash-flare(기본 묶음에 있는 자산)');
ok(P.FLASH&&P.FLASH.dur>0&&P.FLASH.dur<=.16&&P.FLASH.peak<=.6+1e-9&&P.FLASH.peak>=.5,'섬광은 0.16초 이하·최대 0.6(R1369 적중 첫 0.1초 ≤0.6)');
ok(near(P.flashAlpha(0),P.FLASH.peak)&&P.flashAlpha(P.FLASH.dur)===0&&P.flashAlpha(P.FLASH.dur/2)<P.FLASH.peak&&P.flashAlpha(-1)===0&&P.flashAlpha(NaN)===0,'섬광 알파: 처음 최대 → 끝 0(경계·NaN)');
ok(P.flashAlpha(.1)<=.6&&P.flashAlpha(.11)<=.25+1e-9||P.FLASH.dur<=.11,'0.1초 뒤는 0.25 이하');
cc=P.camCollide({x:-9.45,y:1.5,z:-6},{x:-9.45,y:2,z:-10.5},boxes,{});ok(cc.t<1,'기둥 뒤로 가면 기둥 앞으로 당김',cc);
cc=P.camCollide({x:0,y:1.5,z:11},{x:0,y:1.5,z:30},boxes,{});ok(Math.hypot(cc.pos.x,cc.pos.z-11)>=.6-1e-9||cc.t>0,'최소 거리 유지');

// ⑤ 이동 방향
let m=P.moveDir({f:1,b:0,l:0,r:0},0);ok(near(m.x,0)&&near(m.z,-1),'W = 카메라 앞(yaw0 → −Z)');
m=P.moveDir({f:0,b:0,l:0,r:1},0);ok(near(m.x,1)&&near(m.z,0),'D = 오른쪽(+X)');
m=P.moveDir({f:1,b:0,l:0,r:1},0);ok(near(Math.hypot(m.x,m.z),1),'대각선도 속력 1');
m=P.moveDir({f:1,b:0,l:0,r:0},Math.PI/2);ok(near(m.x,-1)&&near(m.z,0,1e-9),'yaw 90° 에서 W = −X');
m=P.moveDir({f:0,b:0,l:0,r:0},1);ok(m.x===0&&m.z===0,'입력 없으면 0');
m=P.moveDir({f:1,b:1,l:0,r:0},0);ok(m.x===0&&m.z===0,'앞뒤 같이 누르면 0');
m=P.moveDir({jx:.5,jy:0},0);ok(near(m.x,.5)&&near(m.z,0),'모바일 스틱은 크기 유지(0.5)');

// ⑥ 미끄럼 충돌
let q=P.slide({x:0,z:10.5},{x:0,z:5},.4,boxes,[]);ok(q.z<11.6,'남쪽 벽 못 뚫음',q);
q=P.slide({x:0,z:0},{x:0,z:-40},.4,boxes,[]);ok(q.z>-11.6,'아주 빠른 이동도 북쪽 벽 터널 없음',q);
q=P.slide({x:0,z:11},{x:3,z:3},.4,boxes,[]);ok(q.x>2.5&&q.z<11.6,'벽 따라 미끄러짐(옆으로는 감)',q);
q=P.slide({x:-8,z:-8.85},{x:-2,z:0},.4,boxes,[]);ok(q.x>-9.45+.675+.4-1e-6||Math.abs(q.z+8.85)>.675+.4-1e-6,'기둥 못 뚫음',q);
q=P.slide({x:0,z:0},{x:1,z:0},.4,boxes,[{x:2,z:0,r:1.2}]);ok(q.x<=2-1.2-.4+1e-6,'보스 원 못 뚫음',q);
q=P.slide({x:0,z:0},{x:NaN,z:1},.4,boxes,[]);ok(Number.isFinite(q.x)&&Number.isFinite(q.z),'NaN 이동은 무시');
let inside=true;for(let i=0;i<400;i++){const a=i*2.399,r=(i%7)*3;const s=P.slide({x:0,z:0},{x:Math.cos(a)*r*3,z:Math.sin(a)*r*3},.4,boxes,[]);if(Math.abs(s.x)>11.8||Math.abs(s.z)>11.8)inside=false;}ok(inside,'400 방향 무작위 이동 모두 방 안');

// ⑦ 부채꼴 적중
ok(P.inArc(0,0,0,2.6,110,0,-2.5,0),'바로 앞 2.5 m 맞음');ok(!P.inArc(0,0,0,2.6,110,0,-3.5,0),'3.5 m 빗나감');
ok(P.inArc(0,0,0,2.6,110,0,-3.5,1.2),'보스 반지름 더하면 맞음');ok(!P.inArc(0,0,0,2.6,110,0,2,0),'뒤는 빗나감');
ok(P.inArc(0,0,0,4,110,Math.sin(54*D2R)*2,-Math.cos(54*D2R)*2,0)&&!P.inArc(0,0,0,4,110,Math.sin(56*D2R)*2,-Math.cos(56*D2R)*2,0),'경계 55° 안/밖');
ok(near(P.facingYaw(0,-1),0)&&near(P.facingYaw(-1,0),Math.PI/2),'방향 → yaw');

// ⑧ 보스 행동
const ready={swing:true,slam:true,meteor:true,volley:true};
ok(P.bossPick({dist:3,ready,rnd:.9})==='swing','가까우면 휘두르기');ok(P.bossPick({dist:3,ready,rnd:.1})==='slam','가깝고 운 = 내려찍기');
ok(P.bossPick({dist:9,ready,rnd:.2})==='meteor','멀면 운석');ok(P.bossPick({dist:9,ready,rnd:.9})==='volley','멀면 가시 일제');
ok(P.bossPick({dist:9,ready:{swing:true,slam:true,meteor:false,volley:false},rnd:.5})==='chase','멀고 원거리 기술 쿨이면 쫓기');
ok(P.bossPick({dist:3,ready:{swing:false,slam:false,meteor:false,volley:false},rnd:.5})==='chase','다 쿨이면 쫓기');
ok(P.bossPick({dist:NaN,ready,rnd:.5})==='chase','거리 NaN 이면 쫓기');

// ⑨ 광폭화
ok(P.ENRAGE.at===.3&&P.ENRAGE.size===1.06&&P.ENRAGE.mul===1.66&&P.ENRAGE.regen===.006,'광폭화 30%·크기 1.06·능력 1.66·초당 0.6% 재생');
ok(P.enraged(.29,false)&&!P.enraged(.31,false)&&P.enraged(.9,true),'30% 아래면 광폭화, 한 번 되면 유지');

// ⑩ 피해 상한
ok(near(P.capHit(500,1000),300)&&near(P.capHit(100,1000),100)&&P.capHit(NaN,1000)===0&&P.capHit(-5,1000)===0,'한 번에 최대체력 30% 상한·NaN/음수 0');
ok(P.BOSS_DMG.swing*P.ENRAGE.mul>.2,'광폭화 휘두르기는 상한에 걸릴 만큼 큼(상한이 실제로 일함)');

// ⑪ 넘김 왕복
const C0={x:30.5,y:40.25};const e=P.toEngine({x:-3.2,z:5.1},C0);ok(near(e.x,27.3)&&near(e.y,45.35),'방 좌표 → 엔진');const back=P.fromEngine(e,C0);ok(near(back.x,-3.2)&&near(back.z,5.1),'엔진 → 방 좌표 왕복');
ok(near(P.hpSync(.42,1234),.42*1234)&&P.hpSync(-1,100)===0&&P.hpSync(2,100)===100&&P.hpSync(NaN,100)===100,'체력 비율 넘김(0~1 자르기·NaN 은 그대로 가득)');
ok(near(P.hpSync(.0001,100),.01),'체력 넘김은 비율 그대로(정수 맞춤·최소 1 은 엔진에 넣을 때)');
{const h=[];ok(P.BOSS_DPS.cap===.06&&P.BOSS_DPS.win===1,'보스 받는 피해 초당 상한 = 무한생존·탑과 같은 6%/1초');
 ok(near(P.dpsTake(h,0,.05),.05)&&near(P.dpsTake(h,.5,.05),.01)&&P.dpsTake(h,.9,.05)===0,'1초 안 합계 6% 넘는 몫은 버림(경계: 딱 남은 만큼만)');
 ok(near(P.dpsTake(h,1.01,.05),.05),'1초 지나면 창 비움(경계 직후)');ok(P.dpsTake([],0,-1)===0&&P.dpsTake([],NaN,.1)===0&&P.dpsTake([],0,0)===0,'음수·NaN·0 은 0');}

// ⑫ 이펙트 알파·가까움
ok(P.fxAlpha('air',0,0,.9)<=.666+1e-9,'공중 이펙트 최대 .666');ok(P.fxAlpha('hazard',0,0)<=.666+1e-9,'위험 그림 최대 .666');
ok(near(P.fxAlpha('hit',.05,0),.6)&&near(P.fxAlpha('hit',.2,0),.25),'적중 첫 0.1초 .6 → .25');
ok(P.fxAlpha('bg',0,0,.9)<=.35+1e-9,'배경 ≤.35');ok(P.fxAlpha('air',0,.6,.9)<=.3+1e-9,'캐릭터 40% 넘게 가리면 ≤.3');
ok(P.nearFade(1.4)===0&&near(P.nearFade(2.5),.5)&&P.nearFade(4)===1&&P.nearFade(NaN)===1,'카메라 1.5 m 안 숨김·2 m 페이드');

// 영웅 자료
ok(P.heroKind('hwando')==='melee'&&P.heroKind('slayer')==='melee'&&P.heroKind('hunter')==='ranged'&&P.heroKind('gunner')==='ranged'&&P.heroKind('zzz')==='melee','근접/원거리 영웅');
ok(P.heroGlb('hwando')==='assets/r1302/hwando-3d.glb'&&P.heroGlb('slayer')==='assets/r1305/slayer-3d.glb'&&P.heroGlb('ego')==='assets/r1305/ego-3d.glb'&&P.heroGlb('../x')==='assets/r1302/hwando-3d.glb','영웅 모델 경로(모르는 이름은 환도)');
ok(P.BOSS_GLB==='assets/r1338/SW-R1338_balrog_v4.glb'&&P.ROOM_GLB==='assets/r1431/SW-TOWER01_room_assembled.glb','발록·R1 방 자산');
for(const k of [P.BOSS_GLB,P.ROOM_GLB,'assets/r1431/SW-TOWER01_layout.json','assets/r1302/hwando-3d.glb','assets/r1431/SW-ASTRA4_E13.webp'])ok(fs.existsSync(RT+k),'자산 있음 '+k);

// ⑬ 빌드 연결
const html=fs.readFileSync(RT+'index.html','utf8');const iT=html.indexOf('src="./tower-3d-r1431.js"'),iF=html.indexOf('src="./'+F+'"');ok(iF>0&&iF>iT,'스크립트 태그(탑 오버레이 뒤)');
ok(fs.readFileSync(ROOT+'/scripts/verify-r96-public.py','utf8').includes(F),'공개 확인 목록');
ok(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8').includes(F)&&fs.readFileSync(ROOT+'/r96/runtime-manifest.json','utf8').includes(F),'sync 목록');
ok(fs.readFileSync(ROOT+'/.github/workflows/pages.yml','utf8').includes('r96/qa/r1487/r1487-cpu-check.cjs'),'CI 줄');
ok(!/new\s+[A-Za-z.]*WebGLRenderer|getContext\(\s*['"]webgl/.test(src),'새 WebGL 문맥·렌더러를 만들지 않음');
ok(!/claude|opus|sonnet|fable/i.test(src),'모델 식별자 없음');
// R1487d(사용자 12-17 14:16Z 카드: '시험 주소에서만 발록 직행') — 시험판 층 찾기·시험 주소 전용 바로 가기·보통 플레이 안내
ok(typeof P.trialFloor==='function'&&P.trialFloor([{key:'r1410:a'},{key:'r1410:b'},{key:'r1338:balrog'}])===3&&P.trialFloor([{key:'x'}])===0&&P.trialFloor(null)===0&&P.trialFloor([])===0,'발록 층 번호 = 명단 순서+1(없으면 0)');
ok(P.canJump({test:true},{reason:'boss'},5)===true&&P.canJump({test:false},{reason:'boss'},5)===false&&P.canJump({test:true},{reason:null},5)===false&&P.canJump({test:true},{reason:'boss'},0)===false,'바로 가기는 시험 주소·발록 아닌 층·발록 층 있음일 때만');
ok(P.canJump({test:true},{reason:'tier'},5)===false,'저사양이면 바로 가기 없음(가도 완전 3D 불가)');
ok(/data-c="jump"/.test(src)&&/function jumpToTrial/.test(src),'고르기 창 바로 가기 단추·처리');
ok(/id:'r1487Trial'/.test(src)&&/function trialEntryOk/.test(src)&&/room&&room\.survivalR600/.test(src),'시험 주소 바깥 입구(스토리에서만, 무한생존 안에서는 없음)');
ok(!/await T\.exit\(\)/.test(src.slice(src.indexOf('async function jumpToTrial'),src.indexOf('function trialEntryOk'))),'바로 가기가 진행 중인 탑(무한생존 길)을 몰래 나가지 않음');
ok(typeof P.trialHint==='function'&&/5층/.test(P.trialHint(5))&&/발록/.test(P.trialHint(5))&&P.trialHint(0)==='','보통 플레이 1~4층 안내 문구');
// R1487e(사용자 12-17 14:37Z: 영웅이 환도로 바뀜·발이 땅에 묻힘) — 장면 재사용은 같은 영웅일 때만, 결투단·계단 높이 따라 서기
ok(typeof P.sceneReuse==='function'&&P.sceneReuse({r:1,room:2,hero:'slayer'},{r:1,room:2,hero:'slayer'})===true&&P.sceneReuse({r:1,room:2,hero:'hwando'},{r:1,room:2,hero:'slayer'})===false&&P.sceneReuse({r:1,room:2,hero:'slayer'},{r:1,room:3,hero:'slayer'})===false&&P.sceneReuse(null,{r:1,room:2,hero:'slayer'})===false,'영웅이 바뀌면 장면(영웅 모델)을 다시 만든다');
ok(typeof P.groundPick==='function'&&P.groundPick([])===0&&P.groundPick([{y:.32,ny:1}])===.32&&P.groundPick([{y:2.4,ny:1},{y:.3,ny:1}])===.3&&P.groundPick([{y:.5,ny:.2}])===0&&P.groundPick([{y:-1,ny:1}])===0,'바닥 높이: 위를 향한 면 중 발 닿는 높이(0~1.5 m), 머리 위 구조물·벽 옆면은 무시');
ok(typeof P.easeGround==='function'&&Math.abs(P.easeGround(0,.3,1/60)-.3)<.25&&P.easeGround(0,.3,1/60)>0&&P.easeGround(0,.3,1)===.3,'높이 변화는 몇 프레임에 걸쳐 따라감(튀지 않게)');
ok(/R\.heroId!==|hero:G\(\(\)=>(player\.hero|heroForm\(player,window\))/.test(src)&&/sceneReuse\(/.test(src),'ensureScene 이 sceneReuse 로 영웅까지 비교');
ok(/영웅 모델을 읽지 못해/.test(src),'영웅 모델 읽기 실패로 환도로 대신할 때 알림');
// R1487e 키 통일(사용자 12-17 14:37Z "쿼터뷰랑 일반이랑 완전3D랑 키 헷갈리지않게 통일감") — 쿼터뷰(R291) 배치와 같은 뜻
ok(typeof P.keyAction==='function','키 → 동작 표');
{const K=P.keyAction;ok(K('ArrowUp')==='up'&&K('ArrowDown')==='down'&&K('ArrowLeft')==='left'&&K('ArrowRight')==='right','방향키 이동(쿼터뷰와 같음)');
 ok(K('KeyA')==='atk'&&K('KeyJ')==='atk','A·J 기본 공격(쿼터뷰와 같음)');
 ok(K('KeyS')==='dodge','S 블링크(쿼터뷰와 같음)');
 ok(K('KeyQ')==='skill','Q 고유 기술(쿼터뷰와 같음)');
 ok(K('KeyV')==='view'&&K('Escape')==='pause','V 시점 전환·Esc 메뉴');
 ok(K('Space')===null&&K('KeyW')==='w'&&K('KeyD')==='guard'&&K('ShiftLeft')===null,'R1496(사용자 지시로 바뀐 동작): W 기술·D 공명 방어는 쿼터뷰와 같은 일, Space·Shift 는 키보드 방식에서 아무 일 없음');}
ok(!/WASD/.test(P.KEY_HINTS.kb)&&/방향키 이동/.test(P.KEY_HINTS.kb)&&/WASD/.test(P.KEY_HINTS.mouse),'R1496(사용자 지시로 바뀜): 키보드 방식 안내는 방향키(WASD 없음), 마우스 방식 안내는 WASD');
ok(/function onQuarterKey/.test(src),'쿼터뷰에서도 V 로 완전 3D(단추 보일 때)');
// R1492(사용자 12-17 14:37Z "무한의탑 모든보스 쿼터뷰&완3D로 차근차근") — 공용 보스 틀·묶음별 켜기
ok(typeof P.clipMap==='function','동작 이름 공용 짝짓기');
{const C=P.clipMap;
 let m=C(['attack','attack2','cast','death','hit','idle','walk']);ok(m.idle==='idle'&&m.walk==='walk'&&m.attack==='attack'&&m.attack2==='attack2'&&m.cast==='cast'&&m.hit==='hit'&&m.death==='death','발록 동작 그대로');
 m=C(['idle','move','attack','skill','hit','death']);ok(m.walk==='move'&&m.cast==='skill'&&m.attack2==='attack','탑 보스(SW-TOWER02): move→걷기, skill→시전, 둘째 공격 없으면 attack');
 m=C(['Idle','Walk','Attack','Attack_Special','Cast','Hit','Death']);ok(m.attack2==='Attack_Special'&&m.cast==='Cast'&&m.idle==='Idle','대문자·Attack_Special');
 m=C(['Attack','Death','Hit','Idle','Special_DevourMaw','Walk']);ok(m.attack2==='Special_DevourMaw'&&m.cast==='Special_DevourMaw','탐식 Special_* → 둘째 공격·시전');
 m=C(['Idle','Float','Attack','Attack_Special','Cast','Hit','Death']);ok(m.walk==='Float','떠다니는 보스 Float → 걷기');
 m=C(['Idle','Walk','Attack','Hit','Death']);ok(m.cast==='Attack'&&m.attack2==='Attack','시전·둘째 공격 없으면 기본 공격으로');
 m=C([]);ok(Object.keys(m).length===0,'빈 목록');}
ok(typeof P.bossGlbOf==='function'&&P.bossGlbOf('r1338:balrog',{})===P.BOSS_GLB,'발록 GLB 고정');
ok(P.bossGlbOf('r1410:x',{__STORYWORLD_MOB3D_R1410__:{kinds:{x:'assets/a.glb'}}})==='assets/a.glb','몹 3D 오버레이 kinds 에서 GLB 찾기');
ok(P.bossGlbOf('r1322c:seoyun',{__STORYWORLD_BOSS3D_R1322C__:{kinds:{seoyun:'assets/s.glb'}}})==='assets/s.glb','보스 3D 오버레이(R1322c) kinds');
ok(P.bossGlbOf('r1410:none',{__STORYWORLD_MOB3D_R1410__:{kinds:{}}})===null&&P.bossGlbOf('',{})===null&&P.bossGlbOf('bad',{})===null,'못 찾으면 null');
ok(Array.isArray(P.BATCHES)&&P.BATCHES.length>=1&&P.BATCHES[0].includes('r1410:violetAngel')&&P.BATCHES[0].includes('r1338:balrog'),'첫 묶음(1~10층) 명단');
ok(P.inBatch('r1410:violetAngel')&&P.inBatch('r1338:balrog')&&!P.inBatch('b09:knight')&&!P.inBatch(null),'묶음 안 보스만 완전 3D');
{const b2={enabled:true,towerActive:true,phase:'fight',lowTier:false,glLost:false};
 ok(P.offer({...b2,bossKey:'r1410:violetAngel'}).full3d===true,'1층 보라검천사도 완전 3D 가능');
 ok(P.offer({...b2,bossKey:'r1410:violetAngel',hasGlb:false}).reason==='boss','GLB 를 못 찾으면 꺼짐');
 ok(!/발록 층\(5층\)만/.test(P.REASON.boss),'꺼짐 이유 문구가 발록만이라고 하지 않음');}
ok(P.bossHeight({mid:true})<P.bossHeight({mid:false})&&P.bossHeight({mid:false})===P.SIZE.boss,'중간보스는 보스보다 작게');
{const T=P.pickTowerBoss,L=[{id:'r1431:r1462-sn02',name:'의목사 B 악성 사념체',midboss:true,hp:9},{id:'ep1b01:r1462-sn14',name:'X',midboss:true,hp:9},{id:'r1431:u202:2',name:'제8단계 자비 교정관',midboss:true,hp:9}];
 ok(T(L,'제8단계 자비 교정관').id==='r1431:u202:2'&&T(L,null).id==='r1431:u202:2','엔진 보스는 탑이 만든 적(id r1431:지역:번호)·명단 이름 — id 가 r1431: 로 시작하는 사념체도 집지 않음');
 ok(T([{id:'a',name:'n',boss:true,hp:0}],null)===null&&T([],'x')===null,'살아 있는 보스 없으면 null');}
// R1492b 둘째 묶음(11~20층)
ok(P.BATCHES.length>=2&&['r1343:leviathan','r1330:kitchenOverseer','r1315:glutton','r1330:stageDirector','r1322c:seoyun','r1330:ledgerWatcher','r1330:mammon','r1410:twB12','r1410:twB06','r1410:flameKnight'].every(k=>P.inBatch(k)),'둘째 묶음 11~20층 10종');
// R1492c 셋째 묶음(21~30층)
ok(P.BATCHES.length>=3&&["r1322c:hotelChairman", "r1410:computeCore", "r1410:twB13", "r1410:twB14", "r1322:core", "r1322:gateFrame", "r1410:twB01", "r1410:fallenKnight", "r1410:twB15", "r1410:restHarvester"].every(k=>P.inBatch(k)),'셋째 묶음 21~30층 10종');
// R1492d 넷째 묶음(31~40층)
ok(P.BATCHES.length>=4&&["r1410:twB02", "r1410:greatGatekeeper02", "r1410:greatGatekeeper04", "r1410:greatGatekeeper05", "r1410:oblivionGravekeeper", "r1410:twB03", "r1410:twB04", "r1410:twB17", "r1410:twB05", "r1410:twB19"].every(k=>P.inBatch(k)),'넷째 묶음 31~40층 10종');
// R1492e 다섯째 묶음(41~50층) — 탑 명단 50종 모두
ok(P.BATCHES.length>=5&&["r1410:ledgerAuditor", "r1410:twB20", "r1410:twB21", "r1410:blueExecutor", "r1410:networkChorus", "r1322c:cultivationManager", "r1410:execCore", "r1410:hanLian", "r1410:baekion", "r1410:cultLeader"].every(k=>P.inBatch(k))&&P.BATCHES[4].length===10,'다섯째 묶음 41~50층 10종');
ok(new Set(P.BATCHES.flat()).size===53&&P.BATCHES.flat().length===53&&['r1330:corpseBodyguard','r1410:handoDevourer','r1410:handoReplica'].every(k=>P.inBatch(k)),'뒤에 명단에 든 셋까지 모두 53종이 완전 3D 로 열림');
ok(/모든 탑 보스|1~50층/.test(P.REASON.boss),'꺼짐 이유 문구 갱신(모두 켜짐)');
// R1492f 7분야 심사(#1433 7.76·#1434 7.74) 손질: 보스가 영웅 뒤 일직선에 가려짐·어두운 보스가 배경에 묻힘
//  ① 보스 시작 자리 옆으로 비키기 bossStart(hero,boss) — 영웅→원래 보스 줄에서 옆으로 1~1.5 m, 거리 거의 그대로, 방 안
ok(typeof P.bossStart==='function','bossStart 내보냄');
{const perp=(h,b0,b)=>{const dx=b0.x-h.x,dz=b0.z-h.z,l=Math.hypot(dx,dz);return Math.abs((b.x-h.x)*dz-(b.z-h.z)*dx)/l;};
 const cases=[[{x:0,z:5},{x:0,z:-.5}],[{x:0,z:-5},{x:0,z:3}],[{x:4,z:0},{x:-3,z:0}],[{x:2,z:3},{x:-1,z:-4}]];
 for(const [h,b0] of cases){const b=P.bossStart(h,b0);const d0=Math.hypot(b0.x-h.x,b0.z-h.z),d1=Math.hypot(b.x-h.x,b.z-h.z),side=perp(h,b0,b);
  ok(side>=1-1e-6&&side<=1.5+1e-6,'보스 옆으로 1~1.5 m 비킴 '+JSON.stringify([h,b0,side]));
  ok(Math.abs(d1-d0)<=.35,'영웅과 거리는 거의 그대로 '+d0.toFixed(2)+'→'+d1.toFixed(2));}
 // 경계: 벽 가까이면 방 안으로(반대쪽으로 비킴)
 const e=P.bossStart({x:0,z:0},{x:10.6,z:-6});ok(Math.abs(e.x)<=P.ROOM.half-1.6&&Math.abs(e.z)<=P.ROOM.half-1.6,'벽 가까운 보스도 방 안('+JSON.stringify(e)+')');
 ok(perp({x:0,z:0},{x:10.6,z:-6},e)>=.9,'벽 쪽에서도 영웅 줄에서 비킴');
 // 회귀: 영웅과 같은 자리(거리 0)도 NaN 없음
 const z=P.bossStart({x:1,z:1},{x:1,z:1});ok(Number.isFinite(z.x)&&Number.isFinite(z.z),'같은 자리 NaN 없음');}
//  ② 보스 전용 테두리광(셰이더 주입, 방 조명은 그대로)
ok(P.RIM&&P.RIM.k>0&&P.RIM.k<=1.2&&P.RIM.pow>=1.5&&P.RIM.pow<=4,'테두리광 세기·날카로움 범위');
ok(typeof P.rimShader==='function','rimShader 내보냄');
{const frag='void main(){\n#include <normal_fragment_begin>\n#include <emissivemap_fragment>\n}';const o=P.rimShader(frag);
 ok(o!==frag&&/uR1492Rim/.test(o)&&/vViewPosition/.test(o),'emissive 뒤 테두리광 주입');
 ok(o.indexOf('#include <emissivemap_fragment>')<o.indexOf('uR1492Rim*'),'normal 계산 뒤·emissive 다음에 더함');
 ok(P.rimShader(o)===o,'두 번 주입 안 함');ok(P.rimShader('void main(){}')==='void main(){}','emissive 없는 셰이더는 그대로');}
ok(/bossStart\(/.test(src.replace(/function bossStart[\s\S]*?\n/,''))&&/applyRim\(/.test(src),'실제 장면에서 bossStart·applyRim 사용');
// R1487k(사용자 12-18 08:12Z "완전 3d에서 키보드만으로 … 숫자키이용해서 화면이나 시야 마우스사용안하고도 조절가능하게")
{const K=P.keyAction;
 ok(K('Digit1')==='camL'&&K('Digit2')==='camR'&&K('Digit3')==='camU'&&K('Digit4')==='camD'&&K('Digit5')==='lock'&&K('Digit9')==='zoomIn'&&K('Digit0')==='zoomOut','R1496 숫자키 1 좌·2 우·3 위·4 아래·5 보스 고정 켜고 끄기·9·0 거리');
 ok(K('Numpad1')==='camL'&&K('Numpad0')==='zoomOut'&&K('Numpad5')==='lock','숫자패드도 같은 뜻');
 ok(K('Digit6')==='w'&&K('Digit7')==='e'&&K('Digit8')==='r','6·7·8 = W·E·R(쿼터뷰 R291 과 같음)');
 const acts=Object.values(P.KEYMAP);ok(new Set(Object.keys(P.KEYMAP)).size===Object.keys(P.KEYMAP).length&&acts.includes('lock'),'키 표 중복 없음');
 const L0={yaw:0,pitch:-.3,dist:4.2},S=a=>new Set(a);
 let L=P.camKeyStep(L0,S(['camL']),.1);ok(L.yaw>.2&&L.pitch===L0.pitch&&L.dist===L0.dist,'5: 시점 왼쪽(yaw 증가, 마우스 왼쪽과 같은 부호)');
 L=P.camKeyStep(L0,S(['camR']),.1);ok(L.yaw<-.2,'6: 시점 오른쪽');
 L=P.camKeyStep(L0,S(['camU']),.2);ok(L.pitch>L0.pitch,'7: 위로 보기');L=P.camKeyStep(L0,S(['camD']),.2);ok(L.pitch<L0.pitch,'8: 아래로 보기');
 L=P.camKeyStep(L0,S(['camU']),9);ok(L.pitch<=P.PITCH.max+1e-9,'위아래 한계(마우스와 같음)');L={...L0};for(let i=0;i<200;i++)L=P.camKeyStep(L,S(['camD']),.05);ok(Math.abs(L.pitch-P.PITCH.min)<1e-9,'오래 눌러도 아래 한계에서 멈춤');
 L={...L0};for(let i=0;i<200;i++)L=P.camKeyStep(L,S(['zoomIn']),.05);ok(L.dist===2.4,'9: 가까이(2.4 m 까지)');L={...L0};for(let i=0;i<200;i++)L=P.camKeyStep(L,S(['zoomOut']),.05);ok(L.dist===6,'0: 멀리(6 m 까지)');
 L=P.camKeyStep(L0,S(['camL','camR']),.5);ok(L.yaw===L0.yaw,'5·6 같이 누르면 그대로');L=P.camKeyStep(L0,S([]),.5);ok(L.yaw===0&&L.pitch===-.3&&L.dist===4.2,'안 누르면 그대로');
 L=P.camKeyStep(L0,S(['camL']),5);ok(Math.abs(L.yaw-P.CAM_RATE.yaw*.1)<1e-9,'긴 멈춤 뒤 한 프레임은 0.1초까지만(튀지 않음)');
 L={yaw:3.1,pitch:0,dist:4};L=P.camKeyStep(L,S(['camL']),.1);ok(L.yaw<=Math.PI&&L.yaw>=-Math.PI,'각도는 −π~π 로 감김');
 // 보스 고정
 let t=P.lockLook({hx:0,hz:0,bx:0,bz:-6,eye:2.6,bmid:1.5,dist:4.2});ok(Math.abs(t.yaw)<1e-9,'보스가 북쪽이면 yaw 0');
 t=P.lockLook({hx:0,hz:0,bx:-5,bz:0,eye:2.6,bmid:1.5,dist:4.2});ok(Math.abs(t.yaw-Math.PI/2)<1e-9,'보스가 서쪽이면 yaw +90°');
 {const f=P.forward(t.yaw,0);ok(f.x<-.99,'그 yaw 의 앞 방향 = 보스 쪽');}
 ok(t.pitch<0&&t.pitch>-.5,'눈보다 낮은 보스 몸 가운데를 조금 내려다봄');t=P.lockLook({hx:0,hz:0,bx:0,bz:-1,eye:1,bmid:9,dist:2.4});ok(t.pitch<=.12,'올려다보기 한계 .12');
 let Lk={yaw:0,pitch:-.3,dist:4.2};const tg={yaw:2,pitch:-.2};for(let i=0;i<120;i++)Lk=P.lockStep(Lk,tg,1/60);ok(Math.abs(Lk.yaw-2)<.01&&Math.abs(Lk.pitch+.2)<.01,'2초 안에 보스 쪽으로 부드럽게 돌아감');
 Lk={yaw:0,pitch:-.3,dist:4.2};Lk=P.lockStep(Lk,tg,1/60);ok(Lk.yaw>0&&Lk.yaw<.3,'한 프레임에 홱 돌지 않음');
 Lk=P.lockStep({yaw:3,pitch:0,dist:4},{yaw:-3,pitch:0},1/60);ok(Lk.yaw>3-1e-9||Lk.yaw<-3,'짧은 쪽(±π 넘어)으로 돎');
 ok(P.lockLook({hx:1,hz:1,bx:1,bz:1}).yaw===null,'같은 자리면 yaw 바꾸지 않음');
 ok(P.lockLook({hx:0,hz:0,bx:.2,bz:-.1}).yaw===null&&P.lockLook({hx:0,hz:0,bx:.5,bz:0}).yaw!==null&&P.LOCK_NEAR===.35,'보스와 0.35칸 안에서 스치면 좌우 그대로(180° 홱 돌기 막음)');
 ok(P.cardKey({code:'Numpad0',key:'Insert'})==='0'&&P.cardKey({code:'Numpad3',key:'PageDown'})==='3'&&P.cardKey({code:'Digit2',key:'2'})==='2'&&P.cardKey({code:'Escape',key:'Escape'})==='Escape'&&P.cardKey({code:'',key:'1'})==='1','고르기 창: NumLock 꺼진 숫자패드도 숫자');
 ok(/r87-tm \.slots \[data-s="lock"\]\{display:none\}/.test(src)&&/!R\.paused&&!panelOpen\(\)&&!G\(\(\)=>loading,false\)\)camKeys\(dt\)/.test(src)&&/eye:\(H\.gy\|\|0\)\+2\.6/.test(src),'터치판엔 3 고정 칸 숨김 · 불러오는 중엔 시점 안 돎 · 보스 고정 눈높이 고정');
 // 일시정지 메뉴·안내
 ok(P.pauseKey('Digit1')==='resume'&&P.pauseKey('Enter')==='resume'&&P.pauseKey('Digit2')==='quarter'&&P.pauseKey('Digit3')==='exit'&&P.pauseKey('KeyA')===null,'일시정지: 1·Enter 계속 · 2 쿼터뷰 · 3 탑 나가기');
 ok(P.EXIT_CONFIRM_S>1&&P.EXIT_CONFIRM_S<5&&/function exitArmed/.test(src)&&/armExit\(\)/.test(src)&&/function setPause\(v\)\{R\.paused=!!v;disarmExit\(\);/.test(src),'일시정지 3 은 두 번 눌러야 탑을 나감(보스 고정 3 과 헷갈림 방지)');
 ok(/시점 1좌 2우 3위 4아래 · 5 보스 고정/.test(P.KEY_HINT)&&P.KEY_HINT.split('<br>').every(l=>l.length<=43)&&/Esc 메뉴/.test(P.KEY_HINT)&&/방향키/.test(P.KEY_HINT)&&!/WASD/.test(P.KEY_HINT),'화면 안내에 숫자키 시점');
 ok(/1 · 계속/.test(src)&&/2 · 쿼터뷰로 전환/.test(src)&&/3 · 탑에서 나가기/.test(src)&&/0 · 다음부터 묻지 않기/.test(src),'메뉴·고르기 창 단추에 숫자 표시');
 ok(/k==='3'&&R\.cardJump/.test(src)&&/k==='0'/.test(src),'고르기 창: 3 시험 층·0 묻지 않기');
 ok(/camKeys\(dt\)/.test(src)&&/R\.input\.cam\.clear\(\)/.test(src),'매 프레임 숫자키 시점 적용·멈춤/나감/창 바뀜에 손 뗌 처리');
 ok(/camHeld:\[\.\.\.R\.input\.cam\]/.test(src)&&!/[,{]cam:\[\.\.\.R\.input\.cam\]/.test(src),'state().cam 은 카메라 위치 그대로(누른 숫자키는 camHeld — 다른 검사가 cam 위치를 씀)');
 ok(P.LOCK_KEY==='storyworld.r1496.lock','보스 고정은 이 기기에 기억(R1496 새 키 — 기본 켬)');}

// R1494 페르소나·EGO 형상(사용자 12-18 "완전 3d에서 페르소나영웅으로 플레이했는데 라우렌이 나오는문제,모든영웅버그 조사개선"): 쿼터뷰 R1302 heroKey 와 같은 규칙
{const egoOn={__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>true}},egoOff={__STORYWORLD_EGO_SOVEREIGN_R1046__:{formActive:()=>false}};
 ok(P.heroForm({hero:'lauren',personaHeroR1113:true},{})==='persona','페르소나 = 라우렌 + personaHeroR1113 → persona(라우렌 아님)');
 ok(P.heroForm({hero:'lauren'},{})==='lauren'&&P.heroForm({hero:'lauren',personaHeroR1113:'yes'},{})==='lauren','표식 없으면 라우렌');
 ok(P.heroForm({hero:'hunter',personaHeroR1113:true},{})==='hunter','라우렌이 아니면 페르소나 표식 무시');
 ok(P.heroForm({hero:'hwando',egoSovereignR1046:true},egoOn)==='ego'&&P.heroForm({hero:'hwando',egoSovereignR1046:true},{})==='ego','EGO = 환도 + egoSovereignR1046(형상 켜짐·API 없음)');
 ok(P.heroForm({hero:'hwando',egoSovereignR1046:true},egoOff)==='hwando','EGO 형상이 꺼졌으면 환도');
 ok(P.heroForm(null,{})==='hwando'&&P.heroForm({},{})==='hwando','플레이어 없음 → 환도');
 for(const h of ['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner'])ok(P.heroForm({hero:h},{})===h,'일반 영웅 그대로 '+h);
 ok(P.heroGlb(P.heroForm({hero:'lauren',personaHeroR1113:true},{}))==='assets/r1305/persona-3d.glb','페르소나 → persona GLB');
 ok(P.heroGlb(P.heroForm({hero:'hwando',egoSovereignR1046:true},egoOn))==='assets/r1305/ego-3d.glb','EGO → ego GLB');
 ok(P.heroBase('persona')==='lauren'&&P.heroBase('ego')==='hwando'&&P.heroBase('seoha')==='seoha','형상의 바탕 영웅(판정·수치)');
 ok(P.heroKind('persona')==='melee'&&P.heroKind('ego')==='melee'&&P.heroKind('seoha')==='ranged'&&P.heroKind('michaela')==='ranged'&&P.heroKind('neon')==='melee','형상·영웅 근접/원거리');
 // 모든 영웅 모델 파일이 있고 서로 다름(다른 영웅 모델이 나오지 않음)
 const crypto=require('crypto'),seen=new Map();
 for(const id of P.HEROES3D){const g=P.heroGlb(id);ok(fs.existsSync(RT+g),'모델 있음 '+id+' '+g);const h=crypto.createHash('sha256').update(fs.readFileSync(RT+g)).digest('hex');ok(!seen.has(h),'모델이 다른 영웅과 겹치지 않음 '+id+(seen.has(h)?' = '+seen.get(h):''));seen.set(h,id);}
 // 공격 그림: 영웅마다 제 그림, 윤서하는 서하 그림, EGO 는 환도, 페르소나는 라우렌 그림 + 언주빛 돌리기(이펙트에만)
 const fx=id=>P.heroFxUrls(id).ha;
 for(const h of ['hwando','seoha','neon','michaela','lauren','hunter','slayer','gunner'])ok(fx(h)==='assets/vfx/heroes/'+h+'-a.webp','제 공격 그림 '+h);
 ok(fx('ego')==='assets/vfx/heroes/hwando-a.webp'&&fx('persona')==='assets/vfx/heroes/lauren-a.webp','형상은 바탕 영웅 그림');
 ok(/hue-rotate\(100deg\)/.test(P.heroFxTint('persona','ha'))&&P.heroFxTint('persona','flare')===''&&P.heroFxTint('lauren','ha')===''&&P.heroFxTint('ego','hq')==='','페르소나만 언주빛(섬광 빼고)');
 const inputs=JSON.parse(fs.readFileSync(ROOT+'/r96/runtime-inputs.json','utf8')),list=JSON.stringify(inputs);
 for(const id of [...P.HEROES3D])for(const k of ['ha','hq','hs'])ok(list.includes('"'+P.heroFxUrls(id)[k]+'"'),'공격 그림이 배포 목록에 있음 '+id+' '+k);
 {const m=/const TINT='([^']+)'/.exec(fs.readFileSync(CS+'persona-hero-r1113.js','utf8'));ok(m&&P.heroFxTint('persona','ha')===m[1],'페르소나 색 돌리기 = R1113 TINT 와 같음');}
 ok(/heroForm\(player,window\)/.test(src)&&!/G\(\(\)=>player\.hero,/.test(src),'장면은 형상(heroForm)으로 영웅을 고름');
 ok(/FORM_NAME\[id\]/.test(src),'이름표도 형상 이름(페르소나·EGO)');
 // R1494b(제미나이 88번 리뷰): 색 돌리기가 실패해도 공격 그림이 사라지지 않고 원래 경로로 떨어짐
 {const t=/async function texture\(T,url,tint\)\{([\s\S]*?)\n\/\//.exec(src);ok(t&&/if\(tint&&typeof createImageBitmap==='function'\)try\{/.test(t[1])&&/catch\(_\)\{R\.tintFail/.test(t[1])&&/if\(!g\)/.test(t[1])&&t[1].indexOf('catch(_)')<t[1].indexOf('TextureLoader'),'색 돌리기 실패 시 원래 TextureLoader 로 폴백');}}
// ── R1496(사용자 12-18): 완전 3D 조작·전투를 쿼터뷰와 같게 ──
{const K=P.keyAction;
 ok(K('KeyD')==='guard'&&K('KeyW')==='w'&&K('KeyE')==='e'&&K('KeyR')==='r'&&K('KeyF')==='ego','D 공명 방어·W/E/R 기술·F EGO(쿼터뷰 R291 과 같은 글자)');
 ok(K('KeyV')==='view'&&K('Escape')==='pause'&&K('Space')===null,'V 시점·Esc 메뉴, Space 는 아무 일 없음');
 const acts=new Set(Object.values(P.KEYMAP));ok(['atk','dodge','guard','skill','w','e','r','ego','camL','camR','camU','camD','lock'].every(a=>acts.has(a)),'모든 동작에 키가 있음');
 for(const c of ['Digit1','Digit2','Digit3','Digit4','Digit5'])ok(['camL','camR','camU','camD','lock'].includes(K(c)),c+' 는 시점 전용(공격·스킬과 안 겹침)');}
// 사용자 12-18 23:08Z "3d 키셋팅을 마우스 사용용·키보드만 사용용 2개로, 마우스용은 오버워치 같은 구성, 키보드는 시야 1234 숫자키"
{const M=c=>P.keyAction(c,'mouse');
 ok(P.PRESETS&&P.PRESETS.includes('kb')&&P.PRESETS.includes('mouse'),'조작 방식 두 가지(키보드만·마우스)');
 ok(P.keyAction('KeyW')==='w'&&P.keyAction('KeyW','kb')==='w','방식을 안 주면 키보드만 방식');
 ok(M('KeyW')==='up'&&M('KeyS')==='down'&&M('KeyA')==='left'&&M('KeyD')==='right','마우스 방식: WASD 이동(오버워치)');
 ok(M('ShiftLeft')==='dodge'&&M('ShiftRight')==='dodge'&&M('KeyE')==='skill'&&M('KeyQ')==='ego','마우스 방식: Shift 블링크·E 고유기·Q 궁극(EGO)');
 ok(M('KeyR')==='w'&&M('KeyF')==='e'&&M('KeyC')==='r','마우스 방식: R·F·C 기술 셋');
 ok(M('KeyV')==='view'&&M('Escape')==='pause'&&M('Digit5')==='lock','마우스 방식: V 시점·Esc·5 보스 고정');
 ok(M('ArrowUp')==='up','마우스 방식에서도 방향키 이동');
 ok(P.mouseAction(0,'mouse')==='atk'&&P.mouseAction(2,'mouse')==='guard','마우스 방식: 좌클릭 공격·우클릭 공명 방어(누르기)');
 ok(P.mouseAction(0,'kb')==='atk'&&P.mouseAction(2,'kb')==='skill','키보드 방식에서도 마우스 누르면 예전처럼(좌 공격·우 고유기)');
 const acts=new Set(Object.values(P.KEYMAPS.mouse));ok(['atk','dodge','skill','w','e','r','ego','view','pause','lock'].filter(a=>a!=='atk').every(a=>acts.has(a)),'마우스 방식 키 표에 모든 동작');
 for(const pr of P.PRESETS){const codes=Object.keys(P.KEYMAPS[pr]);ok(new Set(codes).size===codes.length,pr+' 키 표 중복 없음');}
 ok(P.lockDefault(null,'mouse')===false&&P.lockDefault(null,'kb')===true,'보스 고정 기본: 키보드 방식 켬, 마우스 방식 끔(마우스로 봄)');
 ok(P.CTRL_KEY==='storyworld.r1496.ctrl'&&P.presetOf('mouse')==='mouse'&&P.presetOf('x')==='kb'&&P.presetOf(null)==='kb','조작 방식 기억·모르는 값은 키보드');
 ok(/data-r87="ctrl"/.test(src)&&/pauseKey\('Digit4'\)|Digit4:'ctrl'|'Digit4'\)return 'ctrl'/.test(src)||P.pauseKey('Digit4')==='ctrl','일시정지 4 · 조작 방식 바꾸기');}
ok(P.lockDefault(null)===true&&P.lockDefault('on')===true&&P.lockDefault('off')===false,'기본은 보스 고정 켬, 끈 뒤엔 기억');
// 난이도: 쉬움·보통·어려움·악몽 — 보스 피해 배율↑, 영웅 피해 배율↓, 모르는 값은 보통
{const D=P.diff3d;const e=D('easy'),n=D('normal'),h=D('hard'),m=D('nightmare');
 ok(n.boss===1&&n.hero===1,'보통 = 1배');ok(e.boss<1&&e.hero>1,'쉬움: 보스가 약하게 때리고 영웅이 세게');
 ok(h.boss>1&&h.hero<1&&m.boss>h.boss&&m.hero<h.hero,'어려움 < 악몽 순으로 강해짐');ok(D('weird').boss===1&&D(undefined).hero===1,'모르는 난이도는 보통');}
// 방어율: 원거리 영웅은 더 맞고, 근거리 영웅은 덜 맞음
ok(P.DEF.ranged>1&&P.DEF.melee<1,'원거리 받는 피해 >1, 근거리 <1');
ok(P.SKILLS.melee.w.range<=P.SKILLS.ranged.w.range&&P.MELEE_REACH<=3,'근거리 영웅은 짧은 거리로 싸움');
// 공명 방어(D 누르기): 첫 0.2초 완벽 방어(피해 0·보스 움찔), 그 뒤 피해 줄임, 오래 누르면 끝·재사용 대기
{const g=P.guardMul;ok(g(0)===0&&g(.19)===0,'완벽 방어 창 0.2초 피해 0');ok(g(.3)>0&&g(.3)<=.35,'그 뒤 피해 ≤35%');ok(g(-1)===1&&g(null)===1,'방어 안 하면 1배');
 ok(P.GUARD.max>=.7&&P.GUARD.cd>0&&P.GUARD.heal>0,'공명 방어: 최대 지속·재사용 대기·회복 있음');}
// W·E·R·F 기술: 근거리·원거리 둘 다, 재사용 대기·피해 있음, 궁극(F) 은 가장 길고 셈
for(const k of ['melee','ranged'])for(const s of ['w','e','r']){const S=P.SKILLS[k][s];ok(S&&S.cd>=3&&S.dmg>0&&S.fx&&S.name,k+' '+s+' 기술 정의');}
ok(P.SKILLS.ego.cd>=P.SKILLS.melee.r.cd&&P.SKILLS.ego.dmg>=P.SKILLS.melee.r.dmg,'F EGO 는 가장 길고 셈');
{const fx=new Set();for(const k of ['melee','ranged'])for(const s of ['w','e','r'])fx.add(P.SKILLS[k][s].fx);ok(fx.size>=4,'기술마다 이펙트가 다양(서로 다른 그림 4종 이상)');}
// 걷기 모션 속도: 움직이는 빠르기에 맞춤(미끄러짐 줄이기), 멈추면 1
ok(P.walkRate(0)===1&&P.walkRate(5)>1.6&&P.walkRate(5)<=2.6&&P.walkRate(2)<P.walkRate(5),'걷기 동작 속도가 이동 빠르기를 따라감');
ok(P.moveSlow('ranged')<P.moveSlow('melee'),'원거리 영웅은 쏠 때 더 느리게 걸음(발 미끄러짐 줄임)');
// R1496 참고 저장소(사용자 12-18 nightglass-afterstrike, MIT) — 기술 이펙트를 절차적 3D 공격으로
{const lib=fs.readFileSync(CS+'nightglass-afterstrike-r1496.js','utf8');ok(/MIT License/.test(lib)&&/Copyright \(c\) 2026 Kevin Ngo/.test(lib),'MIT 저작권 고지 포함');
 ok(/__NIGHTGLASS_AFTERSTRIKE__/.test(lib)&&/__R1496_THREE__/.test(lib)&&!/\bimport\s*[{*]/.test(lib.slice(0,4000)),'게임의 three 를 쓰는 묶음(import 문 없음)');
 const ids=new Set(['crownfall','razor-noon','slipstitch','split-second','afterbell','silk-reaver','choir-rail','paper-tempest','fault-engine','thorn-rush','star-manta']);
 const used=[];for(const k of ['melee','ranged'])for(const s of ['w','e','r'])used.push(P.NG_FX[k][s]);used.push(P.NG_FX.ego);
 ok(used.every(x=>x&&ids.has(x.id)&&x.scale>0&&x.scale<=1&&x.rate>=1),'기술마다 있는 이펙트 이름·크기·속도');ok(new Set(used.map(x=>x.id)).size===7,'7개 기술이 모두 다른 이펙트');
 ok(Math.abs(P.ngYaw(0)-Math.PI/2)<1e-9,'영웅 yaw 0(북) → 효과 +X 를 북으로 돌림');
 ok(/loadNg\(/.test(src)&&/nightglass-afterstrike-r1496\.js/.test(src)&&/ngUpdate\(/.test(src)&&/ngDispose\(/.test(src),'완전 3D 들어갈 때만 늦게 읽고, 매 프레임 갱신·장면 버릴 때 정리');}
// R1496b 심사 7.79 지적: 이펙트 불투명도(R1369 적중 첫 0.1초 ≤0.6·R1475 기본 .666)·조작 바꿈 안내 위치·문구
ok(typeof P.ngCap==='function'&&P.ngCap(0)===.6&&P.ngCap(.099)===.6&&P.ngCap(.1)===.666&&P.ngCap(3)===.666,'nightglass 이펙트 첫 0.1초 .6, 그 뒤 .666');
ok(!/hudMsg\([^)]*오버워치/.test(src),'화면 안내 문구에 외부 게임 이름 없음');
ok(/\.r87-msg\{[^}]*top:1[0-6]%/.test(src),'안내 문구는 화면 위쪽(보스 몸 위 아님)');
console.log('R1487 CPU 검사 통과',n);
