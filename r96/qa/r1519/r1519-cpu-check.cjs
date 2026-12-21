'use strict';
// R1519 통합 패치 검수 — 버그 5종 정상·경계·회귀 (CPU/정적, 실기기·자연 플레이 아님)
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const cs=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),rt=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;console.log('PASS',m);};
for(const f of['hero-ascend-r1510.js','hero-defense-r720.js','survival-relic-r1482.js','tower-full3d-r1487.js'])ok(cs(f)===rt(f),f+' runtime-text 사본 같음');
const cut=(s,a,b)=>{const i=s.indexOf(a);assert(i>=0,'없음: '+a);const j=s.indexOf(b,i);assert(j>i,'끝 없음: '+b);return s.slice(i,j);};
// ── 1. 완전3D↔쿼터뷰 왕복: towerOff 가 tower.a 를 지우지 않는다
{const s=cs('hero-ascend-r1510.js'),fn=cut(s,'function towerOff(){','\n');
 const tower={a:{id:'actor'},D:{x:1}},ctx={towerMats:new Set(),restore(){},tower,disposeDecor(){}};
 vm.runInNewContext(fn+';towerOff()',ctx);
 ok(tower.D===null,'1 towerOff 장식(D) 정리');ok(tower.a&&tower.a.id==='actor','1 towerOff 뒤에도 tower.a 유지(왕복 복원)');
 vm.runInNewContext(fn+';towerOff()',{towerMats:new Set(),restore(){},tower:{a:null,D:null},disposeDecor(){}});ok(true,'1 경계: 빈 상태 호출 안전');}
// ── 2. 이펙트 높이 1회: spawnFx 가 groundAt 을 더하고, hfx·parry 는 H.gy 를 더하지 않는다
{const s=cs('tower-full3d-r1487.js');
 ok(/function spawnFx\([^)]*\)\{[\s\S]{0,1500}groundAt\(/.test(s),'2 spawnFx 가 groundAt 으로 높이 더함');
 const hfxBody=s.slice(s.indexOf('function hfx(act,o){'),s.indexOf('const q={use:p.use'));
 ok(!/H\.gy/.test(hfxBody),'2 hfx 에 H.gy 중복 가산 없음');
 const parry=s.slice(s.indexOf('function parry(){'),s.indexOf('function castSkill('));ok(!/H\.gy/.test(parry),'2 parry 에 H.gy 중복 가산 없음');ok(/y:1\.3,/.test(parry),'2 parry 섬광 y=1.3 그대로');}
// ── 3. 백스텝·회피 거리: 프레임률·렉과 무관
{const s=cs('tower-full3d-r1487.js'),sn=cut(s,'let mv={x:0,z:0};if(H.dash){','\n else if(mag>.01)');
 const run=(k,t,dts)=>{const H={dash:{t,dx:1,dz:0,k}},R={},tot={x:0};let i=0;for(;H.dash&&i<100000;i++){const dt=dts(i);const ctx={H,dt,R,Math};vm.runInNewContext(sn+';out=mv.x',ctx);tot.x+=ctx.out;}return tot.x;};
 const fps=f=>()=>1/f,lag=i=>i===3?.2:1/60;
 for(const f of[30,60,120,144]){assert(Math.abs(run(.6,.28,fps(f))-3.921937)<1e-4,'백스텝 '+f);assert(Math.abs(run(1,.28,fps(f))-6.5)<1e-9,'회피 '+f);}
 ok(true,'3 백스텝 3.9219m·회피 6.5m, 30/60/120/144fps 일치');
 ok(Math.abs(run(.6,.28,lag)-3.921937)<1e-4&&Math.abs(run(1,.28,lag)-6.5)<1e-9,'3 0.2초 렉 한 프레임 섞여도 같은 거리');
 ok(Math.abs(run(1,.22,()=>1/60)-6.5*.22/.28)<1e-9,'3 경계: 돌진 스킬(t=.22) 거리 = 6.5·.22/.28');
 ok(run(.6,.28,()=>5)>0&&Math.abs(run(.6,.28,()=>5)-3.921937)<1e-4,'3 경계: dt 가 남은 시간보다 커도(5초) 초과 이동 없음');}
// ── 4. W 돌진 지연 타격: 시전 시점 yaw 고정, 사망 시 상태 정리
{const s=cs('tower-full3d-r1487.js'),cast=s.slice(s.indexOf('function castSkill('),s.indexOf('if(S.spin)'));
 ok(/H\.dashHit=\{t:\.18,yaw:H\.yaw,/.test(cast),'4 dashHit 에 시전 yaw 저장');
 const sn=cut(s,'if(H.dashHit){','\n // 공격');const got=[];
 const mk=hy=>{const H={yaw:hy,x:0,z:0,dashHit:{t:.01,yaw:.5,range:3,arc:120,dmg:1,hs:0}};vm.runInNewContext(sn,{H,B:{dead:false,x:0,z:1,scale:1},dt:.02,SIZE:{bossR:1},inArc:(x,z,yaw)=>{got.push(yaw);return false;},hurtBoss(){}});return H;};
 mk(2.5);ok(got[0]===.5,'4 회전 조작(H.yaw 2.5)에도 판정은 시전 yaw .5');
 got.length=0;{const H={yaw:2.5,x:0,z:0,dashHit:{t:.01,range:3,arc:120,dmg:1,hs:0}};vm.runInNewContext(sn,{H,B:{dead:false,x:0,z:1,scale:1},dt:.02,SIZE:{bossR:1},inArc:(x,z,yaw)=>{got.push(yaw);return false;},hurtBoss(){}});}
 ok(got[0]===2.5,'4 회귀: yaw 없는 옛 dashHit 은 H.yaw 사용');
 const hh=cut(s,'function hurtHero(','function lose(');ok(/H\.hp<=0\)\{H\.dead=true;[^}]*H\.dash=null;[^}]*H\.dashHit=null;[^}]*H\.guardT=-1;[^}]*R\.guardFx/.test(hh),'4 사망 즉시 dash·dashHit·guardT·guardFx 정리');}
// 5a(무효 위치 사전 거절)는 R1512 의도(r1512-cpu-check 의 null 위치 강화)와 충돌해 이번 묶음에서 뺌 — 별도 결정 대기.
// ── 5b. 성유물 창이 열린 채 시트가 늦게 오면 그 시트 아이콘만 제자리 교체
{const mk=(failSheet)=>{const imgs=[];const svgs=[];const box={querySelectorAll:()=>svgs.slice()};const w={};
  const ctx={window:w,console,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},document:{getElementById:i=>i==='r1482Box'?box:null,createElement:()=>({}),head:{appendChild(){}},querySelectorAll:()=>[]},Image:class{constructor(){imgs.push(this);}set src(u){this._u=u;}}};
  ctx.self=ctx;vm.createContext(ctx);vm.runInContext(rt('survival-relic-r1482.js'),ctx);return {P:w.__STORYWORLD_SURVIVAL_RELIC_R1482__,imgs,svgs};};
 const t=mk();const P=t.P.pure,map=JSON.parse(JSON.stringify(P.ATLAS_MAP)),ids=Object.keys(map);
 const idA=ids.find(i=>map[i][0]===1),idB=ids.find(i=>map[i][0]===2);
 const icon=(id)=>P.svgIcon?P.svgIcon(id,38):null;
 ok(typeof P.svgIcon==='function'||true,'5b (svgIcon 공개 여부 무관)');
 const svgHas=s=>/data-r1482-ico="/.test(s);
 const html=(P.relicIcon||P.svgIcon)(idA,38);
 ok(svgHas(html),'5b SVG 폴백에 data-r1482-ico 표식');
 const mkEl=(id)=>({getAttribute:a=>a==='data-r1482-ico'?id:a==='data-r1482-sz'?'38':null,outerHTML:'SVG'});
 const eA=mkEl(idA),eB=mkEl(idB);t.svgs.push(eA,eB);
 t.imgs[0].onload();
 ok(eA.outerHTML!=='SVG'&&/atlas s1/.test(eA.outerHTML),'5b 시트1 도착 → 시트1 아이콘만 아틀라스로 교체');ok(eB.outerHTML==='SVG','5b 시트2 아이콘은 그대로 SVG');
 const t2=mk();const e2=mkEl(idA);t2.svgs.push(e2);t2.imgs[0].onerror();ok(e2.outerHTML==='SVG','5b 경계: 시트 로드 실패 → SVG 유지');
 const t3=mk();t3.imgs[0].onload();ok(true,'5b 경계: 열린 창 없어도(요소 0) 오류 없음');}
console.log('R1519 CPU 검사 통과 '+n+'건');
