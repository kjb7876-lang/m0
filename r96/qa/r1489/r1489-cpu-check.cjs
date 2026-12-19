'use strict';
// R1489 무한의 탑 보스 소환: 테마에 맞는 3D 몹을 중간보스급으로(보스 체력 75·50·25% 또는 20·42·64초), 상한, 보스가 쓰러지면 함께 사라짐
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const T=fs.readFileSync(path.join(R,'runtime-text','tower-summon-r1489.js'),'utf8');
const Csrc=fs.readFileSync(path.join(R,'client-source','tower-summon-r1489.js'),'utf8');
const H=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(T===Csrc,'runtime-text 사본 같음');ok(T.includes("REV='R1489-tower-summon-5'"),'판 5');
const iT=H.indexOf('<script src="./tower-3d-r1431.js"></script>'),iS=H.indexOf('<script src="./tower-summon-r1489.js"></script>');
ok(iT>0&&iS>iT,'탑 다음에 읽음');
ok(!/crystal|CRYSTAL|FINAL=|awaken/i.test(T.replace(/고정값\([^)]*\)/,'')),'고정값(크리스털·각성·결전) 안 건드림');

// ── 가짜 게임 ──
function world(opt){opt=opt||{};
 const ls=new Map(Object.entries(opt.ls||{}));
 const names={r1410:{twB05:'겨울숲 가시파수',computeCore:'생체부트로더 연산핵',mobA:'호텔 경비 인형',mobB:'붉은 장부 도깨비',other:'다른 장 보스'},r1330:{mammon:'회장에게 고용된 총지배인 · 맘몬',ledgerWatcher:'금고 장부감시자'}};
 const table={'r1410:computeCore':'3d','r1410:mobA':'3d','r1410:mobB':'3d','r1410:other':'3d','r1330:mammon':'3d','r1330:ledgerWatcher':'3d','r1410:twB05':'2d'};
 const warmed=[];const toasts=[];
 const prof=nm=>({path:'img/'+nm+'.png'});
 const natives={ep1b06:[{name:'회장에게 고용된 총지배인 · 맘몬',boss:true,profile:prof('m')},{name:'중간보스 · 금고 장부감시자',midboss:true,profile:prof('l')},{name:'호텔 경비 인형 2',profile:prof('a')},{name:'평범한 2D 몹',profile:prof('z')}],
  ep1b09:[{name:'생체부트로더 연산핵',boss:true,profile:prof('c')}],cult03:[{name:'다른 장 보스',boss:true,profile:prof('o')}]};
 const ctx={console,Math,Object,Array,Map,Set,WeakMap,String,Number,JSON,Error,Promise,setInterval:()=>0,clearInterval:()=>{},setTimeout:()=>0,performance:{now:()=>0},
  localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v))},time:0,loading:false,player:{x:15,y:30},
  regionById:{ep1b06:{index:12,paths:[]},ep1b09:{index:15,paths:[]},cult03:{index:30,paths:[]}},
  makeRoom:(z)=>({enemies:(natives[z]||[]).map(e=>({...e}))}),
  actor3:(d,id,x,y,boss,l,def,mid)=>({id,x,y,profile:d,boss:!!boss,midboss:!!mid,hp:300,maxHp:300,damage:10,cd:1,name:'?',combatProfile:{aggro:10}}),
  toast:(t)=>toasts.push(t)};
 ctx.window=ctx;const rel=[];ctx.casts=0;ctx.relR1489=rel;ctx.tick=function(){ctx.ticks=(ctx.ticks||0)+1;if(!opt.relInTick)while(rel.length)rel.shift()();if(opt.r61)ctx.tickEnemies();};
 if(opt.r61)opt.r61(ctx);
 if(!opt.noFields)ctx.__STORYWORLD_FIELDS_R61__={beginMotion:(e,kind,o)=>{if(opt.busy)return null;ctx.casts++;ctx.lastCast={kind,windup:o.windup};rel.push(o.onRelease);return {kind};}};
 ctx.fx=(t,x,y)=>{(ctx.fxs=ctx.fxs||[]).push(t);};
 ctx.addImage=p=>{(ctx.imgs=ctx.imgs||[]).push(p);};
 for(const [tag,glob] of [['r1410','__STORYWORLD_MOB3D_R1410__'],['r1330','__STORYWORLD_MOB3D_R1330__']])ctx[glob]={names:names[tag],warm:k=>warmed.push(tag+':'+k)};
 ctx.__STORYWORLD_MOB3D_MASTER_R1396__={table:()=>({...table}),towerTable:()=>({'r1410:twB05':'3d'})};
 const roster=[{zone:'ep1b06',name:'금고 장부감시자',key:'r1330:ledgerWatcher',mid:true},{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon',mid:false},{zone:'ep1b09',name:'생체부트로더 연산핵',key:'r1410:computeCore',mid:false},{zone:'cult03',name:'다른 장 보스',key:'r1410:other',mid:false}];
 let cycle=opt.cycle||0;
 ctx.__STORYWORLD_TOWER_R1431__={roster:()=>roster.map(r=>({...r})),state:()=>({cycle})};
 vm.createContext(ctx);vm.runInContext(T,ctx);
 const A={x0:10,y0:10,x1:22,y1:22};
 const mkRoom=(zone,entry,boss)=>{const r={id:zone,towerR1431:true,towerInfoR1431:{entry,src:null},exploration:{towerR1431:{arena:A,boss:{x:16,y:15.5}}},enemies:[boss]};return r;};
 return {ctx,warmed,toasts,mkRoom,api:ctx.__STORYWORLD_TOWER_SUMMON_R1489__,setCycle:c=>{cycle=c;}};}

const W=world();const P=W.api.pure;
ok(P.chapterOf('ep1b04')==='ep1b'&&P.chapterOf('cult03')==='cult'&&P.chapterOf('u206')==='u2'&&P.chapterOf('last301')==='last3','장 이름');
ok(P.exactName('중간보스 · 금고 장부감시자')==='금고 장부감시자'&&P.baseName('호텔 경비 인형 2')==='호텔 경비 인형','이름 다듬기');
// 소환 계획
let p=P.wavePlan(1,0,0,0,0);ok(p.n===0&&p.done===0,'처음엔 없음');
p=P.wavePlan(.74,3,0,0,0);ok(p.n===1&&p.done===1,'75% 지나면 1마리');
p=P.wavePlan(.2,3,0,0,0);ok(p.n===2&&p.done===3,'한꺼번에 세 차례 지나도 살아 있는 수 상한 2');
p=P.wavePlan(.49,3,1,2,0);ok(p.n===0&&p.done===2,'꽉 차 있으면 차례만 넘김');
p=P.wavePlan(.9,23.9,0,0,0);ok(p.n===0,'24초 전엔 없음');p=P.wavePlan(.9,24,0,0,0);ok(p.n===1&&p.done===1,'24초 버티면 첫 차례');
p=P.wavePlan(.9,50,1,0,0);ok(p.n===1&&p.done===2,'50초 둘째 차례');
p=P.wavePlan(.74,3,0,0,1);ok(p.n===2,'2주기부터 한 번에 2마리');
p=P.wavePlan(.2,3,0,0,2);ok(p.n===3,'3주기부터 상한 3');
p=P.wavePlan(.1,99,3,0,0);ok(p.n===0&&p.done===3,'세 차례 뒤엔 더 없음');
const s=P.addStats({maxHp:10000,damage:40});ok(s.hp===1800&&Math.abs(s.dmg-15.2)<1e-9,'세기: 보스 체력 18%·공격 38%');
const ra=P.ringAt(11,11,0,2,{x0:10,y0:10,x1:22,y1:22},0);ok(ra.x>=11.2&&ra.y>=11.2,'결투단 안쪽으로 당김');
// 후보 고르기
const map=P.nameKeys({'r1330:ledgerWatcher':'금고 장부감시자','r1410:mobA':'호텔 경비 인형','r1410:x':'2D 몹'},{'r1330:ledgerWatcher':'3d','r1410:mobA':'3d','r1410:x':'2d'});
ok(map.size===2,'3D 표 밖은 안 씀');
const pool=P.poolOf({zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},
 [{name:'호텔 경비 인형 2'},{name:'중간보스 · 금고 장부감시자',mid:true},{name:'평범한 2D 몹'},{name:'회장에게 고용된 총지배인 · 맘몬',boss:true}],
 [{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},{zone:'ep1b09',name:'생체부트로더 연산핵',key:'r1410:computeCore'},{zone:'cult03',name:'다른 장 보스',key:'r1410:other'}],
 new Map([...map,['생체부트로더 연산핵','r1410:computeCore'],['다른 장 보스','r1410:other'],['회장에게 고용된 총지배인 · 맘몬','r1330:mammon']]));
ok(pool.length===3,'세 종');ok(pool[0].key==='r1330:ledgerWatcher'&&pool[0].from==='zone','같은 지역 중간보스 먼저');
ok(pool[1].key==='r1410:mobA','다음 같은 지역 3D 일반 몹');ok(pool[2].key==='r1410:computeCore'&&pool[2].from==='chapter','다음 같은 장(ep1b)');
ok(!pool.some(x=>x.key==='r1330:mammon'),'보스 자신은 빼고');
const lone=P.poolOf({zone:'cult03',name:'다른 장 보스',key:'r1410:other'},[],[{zone:'ep1b06',name:'a',key:'k:a'},{zone:'cult03',name:'다른 장 보스',key:'r1410:other'},{zone:'ep1b09',name:'b',key:'k:b'}],new Map(),3);
ok(lone.length===2&&lone[0].from==='near','지역·장에 없으면 명단에서 가까운 차례');

// ── 실제 흐름 ──
{const w=world();const boss={name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 const T0=()=>w.ctx.tick(.016);
 T0();ok(r.enemies.length===1,'첫 틀엔 고르지 않음(렉 막기)');
 w.ctx.time=.5;for(let k=0;k<5;k++)T0();const I=w.api.inspect();ok(I.floor&&I.floor.pool.length===3,'후보 3종 고름');ok(I.floor.pool[0].key==='r1330:ledgerWatcher','맘몬 → 금고 장부감시자 먼저');
 ok(w.warmed.includes('r1330:ledgerWatcher')&&w.warmed.includes('r1410:mobA'),'3D 모델 미리 읽음');
 ok(!(w.ctx.imgs||[]).includes('img/l.png'),'같은 지역 그림은 다시 걸지 않음');
 ok(r.enemies.length===1,'체력 그대로면 아직');
 boss.hp=7400;w.ctx.time=1;T0();ok(w.ctx.casts===1&&w.ctx.lastCast.kind==='summon'&&!r.enemies.some(e=>e.towerAddR1489),'먼저 보스가 소환 동작');
 w.ctx.time=1.9;T0();const adds=r.enemies.filter(e=>e.towerAddR1489);ok(w.ctx.fxs&&w.ctx.fxs.includes('burst'),'나온 자리에 빛');
 ok(r.r61Summons&&r.r61Summons.owners[adds[0]&&adds[0].id]&&r.r61Summons.owners[adds[0].id].used>=1e6,'소환된 몹은 R61 기본 소환을 다시 안 함');
 ok(adds.length===1,'75% 지나 1마리');ok(adds[0].midboss===true&&adds[0].boss===false,'중간보스로');ok(adds[0].maxHp===1800&&adds[0].hp===1800&&Math.abs(adds[0].damage-15.2)<1e-9,'중간보스급 세기');
 ok(adds[0].r61Summoned&&adds[0].r61Summoned.kind==='towerR1489','R61 하수인 표시(보상·진행 집계 없음)');ok(adds[0].name==='금고 장부감시자','이름 다듬어짐');ok(!adds[0].towerR1431,'탑 보스 표시 안 붙임');ok(adds[0].combatProfile.aggro===80,'바로 덤빔');
 ok(adds[0].x>=11.2&&adds[0].x<=20.8&&adds[0].y>=11.2&&adds[0].y<=20.8,'결투단 안');ok(w.toasts.some(t=>t.includes('소환')),'알림');
 boss.hp=4000;w.ctx.time=2;T0();w.ctx.time=2.9;T0();ok(r.enemies.filter(e=>e.towerAddR1489).length===2,'50% 지나 2마리');
 boss.hp=2000;w.ctx.time=3;T0();w.ctx.time=3.9;T0();ok(r.enemies.filter(e=>e.towerAddR1489).length===2,'상한 2');
 const keys=new Set(r.enemies.filter(e=>e.towerAddR1489).map(e=>e.summonKeyR1489));ok(keys.size===2,'차례마다 다른 종');
 r.enemies.find(e=>e.towerAddR1489).deadRecorded=true;w.ctx.time=4;T0();ok(w.api.inspect().floor.alive===1,'죽은 소환은 셈에서 빠짐');
 boss.hp=0;boss.deadRecorded=true;w.ctx.time=5;T0();ok(!r.enemies.some(e=>e.towerAddR1489&&!e.deadRecorded),'보스가 쓰러지면 남은 소환도 사라짐');
 ok(w.api.inspect().floor.over===true,'그 층은 끝');}
// 오래 버티는 싸움, 2주기
{const w=world({cycle:1});const boss={name:'생체부트로더 연산핵',hp:9000,maxHp:9000,damage:30,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b09',{zone:'ep1b09',name:'생체부트로더 연산핵',key:'r1410:computeCore'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();ok(w.api.inspect().floor.pool.length>=1,'혼자 사는 보스도 후보 있음(같은 장)');
 ok((w.ctx.imgs||[]).includes('img/l.png')||(w.ctx.imgs||[]).includes('img/m.png'),'다른 지역 몹 2D 그림도 미리 걸어 둠');
 w.ctx.time=20.6;w.ctx.tick();w.ctx.time=21.5;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'24초 전엔 아직');w.ctx.time=24.6;w.ctx.tick();w.ctx.time=25.5;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length===2,'24초 지나 2주기 2마리');}
// 보스가 바빠 소환 동작을 못 하면 1.5초 뒤 바로, 그 사이 보스가 쓰러지면 안 나옴
{const w=world({busy:true});const boss={name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();w.ctx.time=2;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'바쁜 동안 1.5초는 기다림');
 w.ctx.time=2.6;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length===1,'1.5초 넘으면 바로');
 boss.hp=4000;w.ctx.time=3;w.ctx.tick();boss.hp=0;boss.deadRecorded=true;w.ctx.time=5;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'기다리던 중 보스가 쓰러지면 안 나오고 남은 것도 치움');}
{const w=world({noFields:true});const boss={name:'b',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();w.ctx.time=2.6;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length===1,'R61 동작이 없어도 나옴');}
// 끄기
{const w=world({ls:{'storyworld.r1489.summon':'0'}});const boss={name:'b',hp:10,maxHp:100,damage:1,x:16,y:15,towerR1431:true};const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'b',key:'x:b'},boss);w.ctx.room=r;
 for(let i=0;i<5;i++){w.ctx.time=i;w.ctx.tick();}ok(r.enemies.length===1,'끄기 키면 소환 없음');}
// 싸움 중 끄고 보스가 쓰러져도 이미 나온 소환은 치움
{const w=world();const boss={name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();w.ctx.time=1.9;w.ctx.tick();ok(r.enemies.some(e=>e.towerAddR1489),'소환 나옴');
 w.ctx.localStorage.setItem('storyworld.r1489.summon','0');boss.hp=0;boss.deadRecorded=true;w.ctx.time=3;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'꺼도 보스와 함께 치움');}
// 닷츠 38: 소환 동작 중 끄면 안 나옴, 다시 켜면 다음 차례부터
{const w=world();const boss={name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();ok(w.ctx.casts===1,'시전 시작');
 w.ctx.localStorage.setItem('storyworld.r1489.summon','0');w.ctx.time=1.9;w.ctx.tick();w.ctx.time=3;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'시전 중 끄면 안 나옴');
 w.ctx.localStorage.setItem('storyworld.r1489.summon','1');w.ctx.time=3.1;w.ctx.tick();w.ctx.time=4;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),'곧바로 켜도 취소된 예약은 안 살아남');
 boss.hp=4000;w.ctx.time=5;w.ctx.tick();w.ctx.time=6;w.ctx.tick();w.ctx.time=7;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length>=1,'다시 켜면 다음 차례는 나옴');}
// 탑 밖에서는 아무것도 안 함
{const w=world();const r={id:'ep1b06',enemies:[{hp:1,maxHp:100,towerR1431:true}]};w.ctx.room=r;for(let i=0;i<3;i++){w.ctx.time=i;w.ctx.tick();}ok(r.enemies.length===1&&w.api.inspect().floor===null,'탑 밖은 그대로');}

// ── 판 4(#1420 병합 뒤 자동 리뷰 3건) ──
// ③ 그리는 쪽이 거르는 모델: 원본 파일에서 다시 읽어 표가 맞는지
{const CS=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');const g=W.api.gates,F=P.fits;
 const zs=(src,re)=>{const m=src.match(re);return m?m[1].split(',').map(x=>x.trim().replace(/'/g,'')).filter(Boolean).sort().join(','):null;};
 ok(zs(CS('mob-3d-r1329.js'),/const ZONES=new Set\(\[([^\]]*)\]\)/)===[...g.ZONE_ONLY.r1329].sort().join(','),'R1329 지역 표 = 원본');
 ok(zs(CS('mob-3d-r1338.js'),/const ZONES=new Set\(\[([^\]]*)\]\)/)===[...g.ZONE_ONLY.r1338].sort().join(','),'R1338 지역 표 = 원본');
 ok(/ZONE='dist00'/.test(CS('mob-3d-r1312.js'))&&g.ZONE_ONLY.r1312.join()==='dist00','R1312 지역 = 원본');
 const k15=[...CS('mob-3d-r1315.js').matchAll(/(\w+):\{zone:'(\w+)'(,boss:true)?/g)].map(m=>({k:m[1],z:m[2],b:!!m[3]}));
 ok(k15.length===2&&k15.every(x=>x.b?g.NEVER.includes('r1315:'+x.k):g.KIND_ZONE['r1315:'+x.k]===x.z),'R1315 종류별 지역·보스 = 원본');
 ok(/SAMONG_KINDS=new Set\(\['enemyCommandEntity','enemyCommandCraft'\]\)/.test(CS('mob-3d-hf-r1410.js'))&&g.NEVER.includes('r1410:enemyCommandEntity')&&g.NEVER.includes('r1410:enemyCommandCraft'),'사몽 전용 = 원본');
 for(const tag of g.NO3D_TAGS){const f={r1410:'mob-3d-hf-r1410.js'}[tag]||'mob-3d-'+tag+'.js';ok(zs(CS(f),/const NO3D=new Set\(\[([^\]]*)\]\)/)===[...g.NO3D].sort().join(','),tag+' 2D 고정 방 = 원본');}
 ok(!F('r1315:glutton','ep1b04')&&!F('r1315:glutton','ep1b06'),'탐식(보스 전용)은 소환 후보 아님');
 ok(F('r1315:knight','ep1b08')&&!F('r1315:knight','ep1b06'),'전극 기사는 제 지역 탑 방에서만');
 ok(!F('r1338:balrog','ep1b06')&&F('r1338:balrog','dist06'),'발록은 지옥문 방에서만');
 ok(F('r1329:eggkeeper','dist02')&&!F('r1329:eggkeeper','cult03'),'R1329 는 제 지역들에서만');
 ok(!F('r1312:guard','ep1b06')&&F('r1312:guard','dist00'),'R1312 는 뿌리 지역에서만');
 ok(!F('r1410:enemyCommandEntity','ep1b06'),'사몽 전용은 탑에서 안 씀');
 ok(!F('r1330:ledgerWatcher','last302')&&F('r1316:x','last302')&&F('r1330:ledgerWatcher','ep1b06'),'마지막 결전 2D 방은 그 표만 거름');
 const pz=P.poolOf({zone:'ep1b06',name:'보스',key:'r1330:mammon'},[{name:'발록 · 지옥의 문지기'},{name:'탐식'},{name:'경비'}],[],new Map([['발록 · 지옥의 문지기','r1338:balrog'],['탐식','r1315:glutton'],['경비','r1410:mobA']]));
 ok(pz.length===1&&pz[0].key==='r1410:mobA','그려지지 않을 모델은 건너뛰고 다음 후보');}
// ② 같은 지역 층이 이어져도 소환 몸 id 가 겹치지 않음
{const w=world();const ids=[];
 for(let f=0;f<2;f++){const boss={name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true,id:'b'+f};
  const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;const t0=f*100;
  w.ctx.time=t0;w.ctx.tick();w.ctx.time=t0+.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=t0+1;w.ctx.tick();w.ctx.time=t0+1.9;w.ctx.tick();
  ids.push(...r.enemies.filter(e=>e.towerAddR1489).map(e=>e.id));}
 ok(ids.length===2&&ids[0]!==ids[1],'같은 지역 다음 층 소환 id 다름('+ids.join(' / ')+')');}
// ① 중간보스 층(engaged=false): R61 정리(!room.engaged)에 지워지지 않고, 죽으면 R61 길(보상 없음)
const r61=ctx=>{ctx.rewards=0;ctx.removed=0;
 ctx.tickEnemies=function(){const rm=ctx.room;/* 판 5: 실제 R61 fields 처럼 적 틀 안에서 onRelease */if(ctx.relInTickR1489)while(ctx.relR1489.length)ctx.relR1489.shift()();if(ctx.killInTick){const v=rm.enemies.find(e=>e.towerAddR1489&&e.hp>0);if(v){v.hp=0;ctx.killEnemy(v);}ctx.killInTick=false;}
  const own=e=>e.r61Summoned&&e.r61Summoned.owner;const rows=rm.enemies.filter(e=>e.r61Summoned&&(!rm.enemies.some(o=>o.id===own(e)&&o.hp>0)||!rm.engaged));
  for(const e of rows){e.hp=0;e.deadRecorded=true;ctx.removed++;}rm.enemies=rm.enemies.filter(e=>!rows.includes(e));};
 ctx.killEnemy=function(e){if(e.r61Summoned){e.deadRecorded=true;ctx.room.enemies=ctx.room.enemies.filter(o=>o!==e);return;}e.deadRecorded=true;ctx.rewards++;};};
for(const engaged of [false,true]){const w=world({r61});const boss={id:'mb',name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true,midboss:!engaged};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon',mid:!engaged},boss);r.engaged=engaged;w.ctx.room=r;const tag=engaged?'보스 층':'중간보스 층';
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();w.ctx.time=1.9;w.ctx.tick();
 for(let k=0;k<4;k++){w.ctx.time=2+k*.1;w.ctx.tick();}
 const adds=r.enemies.filter(e=>e.towerAddR1489);ok(adds.length===1&&w.ctx.removed===0,tag+': 소환이 R61 정리에 안 지워짐');
 ok(adds[0].r61Summoned&&adds[0].r61Summoned.owner==='mb',tag+': 틀 밖에서는 R61 표시 그대로');
 w.ctx.killInTick=true;w.ctx.time=2.6;w.ctx.tick();ok(w.ctx.rewards===0&&!r.enemies.some(e=>e.towerAddR1489),tag+': 틀 안에서 죽어도 R61 길(보상 없음)');
 boss.hp=4000;w.ctx.time=3;w.ctx.tick();w.ctx.time=3.9;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length===1,tag+': 다음 차례도 나옴');
 boss.hp=0;boss.deadRecorded=true;w.ctx.time=5;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),tag+': 보스가 쓰러지면 함께 사라짐');ok(w.ctx.rewards===0,tag+': 보상 없음');}
// 판 5: 실제 순서(적 틀 안에서 onRelease → 틀 끝에서 R61 정리)에서도 중간보스 층의 새 소환이 살아남는다
const r61b=ctx=>{r61(ctx);ctx.relInTickR1489=true;};
for(const engaged of [false,true]){const w=world({r61:r61b,relInTick:true});const boss={id:'mb',name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true,midboss:!engaged};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon',mid:!engaged},boss);r.engaged=engaged;w.ctx.room=r;const tag=(engaged?'보스 층':'중간보스 층')+'(틀 안 onRelease)';
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();ok(w.ctx.casts>=1,tag+': 소환 동작 시작');
 w.ctx.time=1.9;w.ctx.tick();let adds=r.enemies.filter(e=>e.towerAddR1489);ok(adds.length===1&&w.ctx.removed===0,tag+': 같은 틀에 나온 새 소환이 R61 정리에 안 지워짐');
 ok(adds[0]&&adds[0].r61Summoned&&adds[0].r61Summoned.owner==='mb',tag+': 틀이 끝나면 R61 표시가 붙어 있음');
 for(let k=0;k<4;k++){w.ctx.time=2+k*.1;w.ctx.tick();}ok(r.enemies.filter(e=>e.towerAddR1489).length===1&&w.ctx.removed===0,tag+': 다음 틀들에도 남음(기존 소환 보호)');
 w.ctx.killInTick=true;w.ctx.time=2.6;w.ctx.tick();ok(w.ctx.rewards===0&&!r.enemies.some(e=>e.towerAddR1489),tag+': 죽으면 R61 길(보상 없음)');
 boss.hp=4000;w.ctx.time=3;w.ctx.tick();w.ctx.time=3.9;w.ctx.tick();ok(r.enemies.filter(e=>e.towerAddR1489).length===1&&w.ctx.removed===0,tag+': 다음 차례도 틀 안에서 나와 살아남음');
 boss.hp=0;boss.deadRecorded=true;w.ctx.time=5;w.ctx.tick();ok(!r.enemies.some(e=>e.towerAddR1489),tag+': 보스가 쓰러지면 함께 사라짐');ok(w.ctx.rewards===0,tag+': 보상 없음');}
// 함께하기 복제본(소환 id+':coop:n')도 보스와 함께 치움
{const w=world();const boss={id:'b',name:'회장에게 고용된 총지배인 · 맘몬',hp:10000,maxHp:10000,damage:40,x:16,y:15.5,towerR1431:true};
 const r=w.mkRoom('ep1b06',{zone:'ep1b06',name:'회장에게 고용된 총지배인 · 맘몬',key:'r1330:mammon'},boss);w.ctx.room=r;
 w.ctx.tick();w.ctx.time=.5;for(let k=0;k<5;k++)w.ctx.tick();boss.hp=7000;w.ctx.time=1;w.ctx.tick();w.ctx.time=1.9;w.ctx.tick();
 const a=r.enemies.find(e=>e.towerAddR1489);r.enemies.push({...a,id:a.id+':coop:1',coopReplicaR62:true});boss.hp=0;boss.deadRecorded=true;w.ctx.time=3;w.ctx.tick();
 ok(!r.enemies.some(e=>e.towerAddR1489),'복제본까지 치움');}
console.log('R1489 CPU check OK',n,'assertions');
