// R1462 헤드리스: 실제 게임(ep1a10)에서 마지막 수호자 악성 사념체가 제단 다음 단계 중간보스로 나오고, 고유 스킬 시트를 쓰는지.
//  ① 처음엔 사념체 없음(원래 적 그대로), 폐허핵이 쓰러진 뒤 숨은 사념체 1명  ② 제단 → 폐허핵 소환, 폐허핵 쓰러진 뒤 제단 → 사념체 소환(보스바 이름)
//  ③ 사념체가 살아 있는 동안 지역 완료 안 됨  ④ 시전 중 몸 그림이 skill_cast_side8 시트, 이펙트 시트가 그려짐, 영웅이 자리 안이면 맞음
//  ⑤ 사념체 쓰러지면 지역이 다음으로 진행(완료 또는 보스 단계)
//  헤드리스 소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증이 아니다. node r1462-browser.mjs <outDir>
import {chromium,boot,skip,go} from '../r444/lib.mjs';import fs from 'node:fs';
const out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true});const Z='ep1a10';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:960,height:540}});
const waitGame=s=>p.evaluate(()=>time).then(t0=>p.waitForFunction(([t0,s])=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+s;},[t0,s],{timeout:240000,polling:150}));
const SN=()=>p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn01');return e?{name:e.name,st:e.spawnState,hp:e.hp,mid:!!e.midboss}:null;});
const ticks=n=>p.evaluate(n=>{for(let i=0;i<n;i++){tick(.05);for(let j=0;j<40&&storyScene;j++)advanceScene();if(modal)closePanel(true);}},n);
const altar=async()=>{const r=await p.evaluate(()=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);player.invincible=99999;player.x=room.objective.x+.5;player.y=room.objective.y+.5;interact();return {stage:room.encounterStage,act:room.activeEncounter};});await skip(p);await ticks(4);return r;};
const kill=f=>p.evaluate(src=>{const pick=new Function('e','return ('+src+')(e)');for(let k=0;k<20;k++){const rows=room.enemies.filter(e=>e.hp>0&&!e.deadRecorded&&pick(e));if(!rows.length)break;for(const e of rows){e.hp=0;e.spawnState='active';killEnemy(e);}for(let i=0;i<30;i++)tick(.05);}},String(f));
try{
 await p.evaluate(async z=>{await enterRegion(z,null,{layer:'DREAM',restore:true});},Z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;});
 const s0=await SN();const mid0=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='mb-ep1a10');return e?{name:e.name,st:e.spawnState}:null;});
 ok(!s0,'① 처음엔 사념체 없음(makeRoom 원래 적 그대로): '+JSON.stringify(s0));ok(mid0&&mid0.name==='오만의 폐허핵','① 원래 중간보스 그대로: '+JSON.stringify(mid0));
 // 일반 몹 정리(방해 없이 제단 단계만 본다)
 const a1=await altar();await kill(e=>!e.boss&&!e.midboss);await ticks(400);
 const st1=await p.evaluate(()=>({mid:room.enemies.find(e=>e.nativeId==='mb-ep1a10')?.spawnState,sn:room.enemies.find(e=>e.nativeId==='r1462-sn01')?.spawnState,act:room.activeEncounter}));
 ok(st1.mid==='active'&&!st1.sn&&st1.act==='midboss','② 첫 제단: 폐허핵만 깨어남 '+JSON.stringify({a1,st1}));
 await kill(e=>e.nativeId==='mb-ep1a10');await skip(p);await ticks(80);await skip(p);
 const s1=await SN();ok(s1&&s1.name==='마지막 수호자 악성 사념체'&&s1.mid&&s1.st==='hidden','① 폐허핵이 쓰러진 뒤 숨은 사념체 1명: '+JSON.stringify(s1));
 const a2=await altar();await ticks(400);await skip(p);const s2=await SN();
 ok(s2&&s2.st==='active','② 둘째 제단: 사념체 깨어남 '+JSON.stringify({a2,s2}));
 const bar=await p.evaluate(()=>document.getElementById('bossTitle')?.textContent||'');ok(/악성 사념체/.test(bar),'② 보스바 이름: '+bar);
 const done0=await p.evaluate(z=>!!completed(z,'DREAM'),Z);ok(!done0,'③ 사념체가 살아 있는데 지역 완료됨');
 // ④ 시전
 await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn01');for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__r1462hurt=0;const h=hurt;window.__r1462h0=h;});
 await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn01');window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);});
 await waitGame(.35);
 const mid=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn01');const A=window.__STORYWORLD_MOB_DIR_ART_R1377__;const srcs=[];try{for(const c of (ctx.commands||[]))if(c&&c.kind==='image'&&c.owner&&c.owner.kind==='enemy'){const s=String(c.image?.currentSrc||c.image?.src||c.image?.sourcePath||c.path||'');if(s)srcs.push(s.slice(-48));}}catch(_){}
  return {cast:e.r1462Cast,srcs:srcs.filter(s=>/r1462/.test(s)),insp:A.lookOf?.(e.id)||null};});
 await p.screenshot({path:out+'/r1462-cast.png'});
 ok(mid.cast&&mid.cast.sheet==='skill_cast_side','④ 시전 중 '+JSON.stringify(mid.cast));
 ok(/skill_cast_side8/.test(JSON.stringify(mid.insp||'')+mid.srcs.join(' ')),'④ 몸 그림이 시전 시트: '+JSON.stringify(mid).slice(0,400));
 // 영웅을 이펙트 자리에 세워 둔다
 const hp0=await p.evaluate(()=>{player.hp=player.maxHp=1e9;return player.hp;});
 await p.waitForFunction(()=>{for(let i=0;i<40&&storyScene;i++)advanceScene();const sp=window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().spots;if(sp.length){player.x=sp[0][0];player.y=sp[0][1];player.invincible=0;}return window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn>0&&window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().hits>0;},null,{timeout:120000,polling:100}).catch(()=>{});
 await p.screenshot({path:out+'/r1462-fx.png'});
 const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());
 ok(I.fxDrawn>0,'④ 이펙트 시트 그림 '+JSON.stringify(I));ok(I.hits>=1,'④ 자리 안 영웅이 맞음 '+JSON.stringify({hits:I.hits}));ok(I.errors===0,'④ 오류 없음 '+I.lastError);
 // ⑤ 사념체 쓰러짐 → 진행
 await kill(e=>e.nativeId==='r1462-sn01');await skip(p);await ticks(80);await skip(p);
 const a3=await altar();await ticks(60);
 const end=await p.evaluate(z=>({mids:room.enemies.filter(e=>e.midboss||e.boss).map(e=>e.nativeId+':'+e.spawnState+':'+Math.round(e.hp)),def:window.__STORYWORLD_THOUGHTFORM_R1462__.defeated(),done:!!completed(z,'DREAM'),act:room.activeEncounter,stage:room.encounterStage,fin:!!room.finalizing,id:room.id}),Z);
 ok(end.act==='boss'||end.fin||(end.done&&!a3.wasDone),'⑤ 사념체 뒤 다음 단계로: '+JSON.stringify({a3,end}));

 // ⑥ SN-02~07: 구역마다 원래 중간보스가 쓰러진 뒤 사념체가 나오고, 제 시전 시트·이펙트를 그리며, 자산이 다 읽힌다
 for(const [sn,z,mid,name] of [['02','u202','u202-mid','의목사 B'],['03','hando01','mb-hando01','라우렌 두 주인'],['04','murder01','mb-murder01','윤하람'],['05','murder02','mb-murder02','장민재'],['06','murder04','murder04-mid','고서진'],['07','murder03','mb-murder03','한이경'],['14','ep1b01','mb-ep1b01','의목사 A'],['15','ep1b05','mb-ep1b05','서윤']]){
  await p.evaluate(async z=>{await enterRegion(z,null,{layer:'DREAM',restore:true});},z);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;});
  await kill({toString:()=>'e=>e.nativeId==='+JSON.stringify(mid)});await skip(p);await ticks(40);await skip(p);
  const g=await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);return e?{name:e.name,st:e.spawnState}:null;},sn);
  ok(g&&g.name===name+' 악성 사념체'&&g.st==='hidden','⑥ SN-'+sn+' '+z+' 등장 '+JSON.stringify(g));if(!g)continue;
  const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);
  await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);e.spawnState='active';for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},sn);
  await waitGame(.35);const look=await p.evaluate(sn=>JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.((room.enemies.find(e=>e.nativeId==='r1462-sn'+sn)||{}).id)||null),sn);
  await waitGame(1.4);const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());
  if(sn==='04'||sn==='14'||sn==='15')await p.screenshot({path:out+'/r1462-sn'+sn+'.png'});
  ok(new RegExp('r1462/sn'+sn+'/skill_cast_side8').test(look)&&I.fxDrawn>f0&&I.errors===0,'⑥ SN-'+sn+' 시전 시트·이펙트 '+JSON.stringify({look:look.slice(0,90),fx:I.fxDrawn-f0,err:I.lastError}));
  const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);
  ok(bad.length===0,'⑥ SN-'+sn+' 자산 읽기 '+bad.join(','));}

 // ⑦ 사몽(R1462i): 이야기 사념체가 사몽 방(host ep1a10·u202 인 RA·RE)에 새지 않음 / S-03 입문 시험장 처치 절반에 SN-08, 관람석 뒤 천막 끝의 문 가까이에 SN-09
 const goZ=async id=>{await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},id);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;player.invincible=99999;});};
 for(const k of ['RA','RE']){const id=await p.evaluate(k=>window.__STORYWORLD_SAMONG_ZONES_R115__.chapters[k]?.[0]?.id||null,k);if(!id){ok(false,'⑦ '+k+' 구역 없음');continue;}await goZ(id);await ticks(60);
  const leak=await p.evaluate(()=>({host:room.id,zone:room.samongR103?.zone,sn:room.enemies.filter(e=>/^r1462-sn0[1-7]$/.test(e.nativeId||'')).map(e=>e.name)}));ok(leak.sn.length===0&&/^(ep1a10|u202)$/.test(leak.host),'⑦ 사몽 '+k+' 방에 이야기 사념체 안 샘 '+JSON.stringify(leak));}
 await goZ('sz115-S03-2');await ticks(20);
 const g8a=await p.evaluate(()=>({zone:room.samongR103?.zone,sn:room.enemies.some(e=>e.nativeId==='r1462-sn08'),goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-S03-2')?.goal}));ok(g8a.zone==='sz115-S03-2'&&!g8a.sn,'⑦ 입문 시험장 처음엔 SN-08 없음 '+JSON.stringify(g8a));
 await p.evaluate(()=>{const S=window.__STORYWORLD_SAMONG_R103__,g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-S03-2').goal.kills||66;S.test.setKills(Math.ceil(g/2));});await ticks(20);
 const g8=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn08');return e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,done:window.__STORYWORLD_SAMONG_ZONES_R115__.done(room,window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-S03-2'))}:null;});
 ok(g8&&g8.name==='백태강 악성 사념체'&&g8.st==='active'&&g8.gate&&g8.hp>0,'⑦ 처치 절반에 SN-08 깨어 등장 '+JSON.stringify(g8));
 await p.evaluate(()=>{window.__STORYWORLD_SAMONG_R103__.test.setKills(999);});await ticks(10);
 const d8=await p.evaluate(()=>({done:window.__STORYWORLD_SAMONG_ZONES_R115__.done(room,window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-S03-2')),portal:!!room.samongR103.portal,unlock:document.getElementById('questUnlock')?.textContent||''}));
 ok(!d8.done&&!d8.portal,'⑦ SN-08 살아 있으면 처치 목표를 채워도 문 안 열림 '+JSON.stringify(d8));
 {const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn08');for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);});
  await waitGame(.35);const look=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn08');return JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null);});await waitGame(1.4);const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());
  await p.screenshot({path:out+'/r1462-sn08.png'});ok(/r1462\/sn08\/skill_cast_side8/.test(look)&&I.fxDrawn>f0&&I.errors===0,'⑦ SN-08 시전 시트·이펙트 '+JSON.stringify({look:look.slice(0,90),fx:I.fxDrawn-f0,err:I.lastError}));}
 await kill(e=>e.nativeId==='r1462-sn08');await ticks(120);
 /* 입문 시험장 목표는 처치+단서(clues)라 문은 단서까지 읽어야 열린다 — 여기서는 사념체 잠금만 풀렸는지 본다 */
 const e8=await p.evaluate(()=>({gate:room.enemies.some(e=>e.samongBossR170&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead'),unlock:document.getElementById('questUnlock')?.textContent||'',def:window.__STORYWORLD_THOUGHTFORM_R1462__.defeated()}));
 ok(!e8.gate&&!/악성 사념체/.test(e8.unlock)&&e8.def['SAMONG:sz115-S03-2']===1,'⑦ SN-08 쓰러진 뒤 문 잠금 풀림·기억 '+JSON.stringify(e8));
 await goZ('sz115-S03-6');await ticks(20);
 const L9=await p.evaluate(()=>{const X=room.exploration.samongR103.exit;return {X,sn:room.enemies.some(e=>e.nativeId==='r1462-sn09'),portal:room.props.filter(p=>p.samongR103==='portal').length,kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-S03-6')?.kind,d:Math.hypot(player.x-X.x,player.y-X.y)};});
 ok(L9.kind==='maze'&&!L9.sn&&L9.d>10,'⑦ 천막 미로 입구에선 SN-09 없음 '+JSON.stringify(L9));
 await p.evaluate(()=>{const X=room.exploration.samongR103.exit;const n=room.exploration.floorCells.map(([x,y])=>({x:x+.5,y:y+.5})).filter(q=>{const d=Math.hypot(q.x-X.x,q.y-X.y);return d>6&&d<9;}).sort((a,b)=>Math.hypot(a.x-X.x,a.y-X.y)-Math.hypot(b.x-X.x,b.y-X.y))[0];player.x=n.x;player.y=n.y;});await ticks(20);
 const g9=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn09');return e?{name:e.name,st:e.spawnState,portal:room.props.filter(p=>p.samongR103==='portal').length,onFloor:!blocked(e.x,e.y,.45,room)}:null;});
 ok(g9&&g9.name==='한시우 악성 사념체'&&g9.st==='active'&&g9.portal===0&&g9.onFloor,'⑦ 끝의 문 가까이에 SN-09 등장·문 걷힘 '+JSON.stringify(g9));
 {await ticks(4);const h=await p.evaluate(()=>{updateHUD();return ['questText','questUnlock'].map(k=>document.getElementById(k)?.textContent||'');});ok(h.every(x=>/한시우 악성 사념체를 쓰러뜨리면/.test(x)),'⑦ SN-09 살아 있는 동안 HUD 문구 '+JSON.stringify(h));}
 {const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn09');for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);});
  await waitGame(1.6);const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());await p.screenshot({path:out+'/r1462-sn09.png'});ok(I.fxDrawn>f0&&I.errors===0,'⑦ SN-09 이펙트 '+JSON.stringify({fx:I.fxDrawn-f0,err:I.lastError}));}
 await kill(e=>e.nativeId==='r1462-sn09');await ticks(20);
 const e9=await p.evaluate(()=>room.props.filter(p=>p.samongR103==='portal').length);ok(e9===1,'⑦ SN-09 쓰러진 뒤 문 돌려놓음 '+e9);
 for(const sn of ['08','09']){const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);ok(bad.length===0,'⑦ SN-'+sn+' 자산 읽기 '+bad.join(','));}


 // ⑩ R1462j: SN-10 경성 장교(S05-2)·SN-11 지현(S05-5)·SN-13 도겸(RA-3) 처치 목표 절반에 깨어 등장·문 잠금, SN-12 기억사수(RE-3 승전식) 단상 16칸 안에서 등장, 시전 시트·이펙트
 for(const [sn,z,name] of [['10','sz115-S05-2','경성 장교'],['11','sz115-S05-5','지현'],['13','sz115-RA-3','도겸']]){await goZ(z);await ticks(20);
  const a=await p.evaluate(({z,sn})=>({zone:room.samongR103?.zone,sn:room.enemies.some(e=>e.nativeId==='r1462-sn'+sn),goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z)?.goal}),{z,sn});
  ok(a.zone===z&&!a.sn&&a.goal&&a.goal.kills>0,'⑩ '+z+' 들어선 뒤 SN-'+sn+' 없음·처치 목표 '+JSON.stringify(a));
  await p.evaluate(z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2));},z);await ticks(20);
  const g=await p.evaluate(({z,sn})=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(e)window.__STORYWORLD_SAMONG_R103__.test.setKills(999);const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;const o=e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,done:Z.done(room,Z.zone(z))}:null;if(e){e.maxHp=e.hp=1e9;}return o;},{z,sn});/* 검사 동안 영웅이 먼저 쓰러뜨리지 않게 */
  ok(g&&g.name===name+' 악성 사념체'&&g.st==='active'&&g.gate&&g.hp>0&&!g.done,'⑩ 처치 절반에 SN-'+sn+' 깨어 등장·살아 있으면 문 잠김 '+JSON.stringify(g));if(!g)continue;
  const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);
  await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},sn);
  await waitGame(1.6);const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());await p.screenshot({path:out+'/r1462-sn'+sn+'.png'});
  ok(I.fxDrawn>f0&&I.errors===0,'⑩ SN-'+sn+' 이펙트 '+JSON.stringify({fx:I.fxDrawn-f0,err:I.lastError}));
  await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(e)e.hp=0;},sn);await ticks(20);
  const d=await p.evaluate(sn=>({def:window.__STORYWORLD_THOUGHTFORM_R1462__.defeated()}),sn);ok(d.def['SAMONG:'+z]===1,'⑩ SN-'+sn+' 쓰러짐 기억 '+JSON.stringify(d));}
 {await goZ('sz115-RE-3');await ticks(20);const L=await p.evaluate(()=>{const X=room.exploration?.samongR103?.dais;return {kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone('sz115-RE-3')?.kind,dais:X,d:X?Math.hypot(player.x-X.x,player.y-X.y):-1,sn:room.enemies.some(e=>e.nativeId==='r1462-sn12')};});
  ok(L.kind==='confront'&&!!L.dais&&(L.d>16?!L.sn:true),'⑩ 승전식 단상·입구 '+JSON.stringify(L));
  await p.evaluate(()=>{const X=room.exploration.samongR103.dais;for(const r of [14,13,12,15,11,10])for(let k=0;k<16;k++){const a=k*Math.PI/8,q={x:X.x+Math.cos(a)*r,y:X.y+Math.sin(a)*r};if(!blocked(q.x,q.y,.45,room)){player.x=q.x;player.y=q.y;return;}}});await ticks(20);
  const g=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn12');const o=e?{name:e.name,st:e.spawnState,hp:e.maxHp,onFloor:!blocked(e.x,e.y,.3,room)}:null;if(e){e.maxHp=e.hp=1e9;}return o;});
  ok(g&&g.name==='기억사수 악성 사념체'&&g.st==='active'&&g.hp>0&&g.onFloor,'⑩ 단상 16칸 안에서 SN-12 등장 '+JSON.stringify(g));
  if(g){const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn12');for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);});
   await waitGame(1.6);const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());await p.screenshot({path:out+'/r1462-sn12.png'});ok(I.fxDrawn>f0&&I.errors===0,'⑩ SN-12 이펙트 '+JSON.stringify({fx:I.fxDrawn-f0,err:I.lastError}));}}
 for(const sn of ['10','11','12','13','14']){const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);ok(bad.length===0,'⑩ SN-'+sn+' 자산 읽기 '+bad.join(','));}

 // ⑫ R1462l: SN-16 아르벨리아(kair02, 원래 중간보스 없음) = 보스 앞 중간보스 — 들어서면 숨은 채, 첫 제단에 사념체가 먼저 깨고 보스는 숨은 채, 쓰러진 뒤 제단에 보스.
 //  SN-17 이우솔(murder02) = 장민재 사념체(SN-05)가 쓰러진 뒤 두 번째 사념체. 둘 다 시전 시트·이펙트, 맞으면 느려짐.
 const castCheck=async(sn,tag)=>{const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn),h0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().hits);
  await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(!e)return;e.spawnState='active';/* 등장 확인 때 이미 붙잡았으면(⑬·⑭ hold) 그 실제 체력을 그대로 둔다 */if(window.__r1462hpSn!==sn){window.__r1462hp=[e.hp,e.maxHp];window.__r1462hpSn=sn;}e.hp=e.maxHp=1e9;player.heroSlowUntil150=0;for(const [dx,dy] of [[2.5,.3],[-2.5,.3],[0,2.5],[0,-2.5],[1.8,1.8],[-1.8,1.8],[1.8,-1.8],[-1.8,-1.8]]){if(!blocked(e.x+dx,e.y+dy,.4,room)){player.x=e.x+dx;player.y=e.y+dy;break;}}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},sn);
  /* 몸 그림은 실제로 그려진 프레임에서만 기억된다 — 한 순간만 재면 그 프레임이 아직 안 그려졌을 때 null(12-16 SN-20·21 간헐) → 시전 중 몇 번 다시 잰다 */let look='null';for(let k=0;k<8;k++){await waitGame(k?.15:.35);look=await p.evaluate(sn=>JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.((room.enemies.find(e=>e.nativeId==='r1462-sn'+sn)||{}).id)||null),sn);if(/skill_cast_side8/.test(look))break;}
  await p.waitForFunction(h0=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);const sp=window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().spots;if(sp.length){player.x=sp[0][0];player.y=sp[0][1];player.invincible=0;}return window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().hits>h0;},h0,{timeout:240000,polling:150}).catch(()=>{});
  await waitGame(.25);const I=await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(e&&window.__r1462hp){e.hp=window.__r1462hp[0];e.maxHp=window.__r1462hp[1];}window.__r1462hp=null;window.__r1462hpSn=null;/* 찍기 전 실제 체력으로(QA 12-11: 1e9 고정이 보스바에 보임) */return {...window.__STORYWORLD_THOUGHTFORM_R1462__.inspect(),slow:player.heroSlowUntil150>time,hpShown:e?e.maxHp:null};},sn);I.h0=h0;await p.screenshot({path:out+'/r1462-sn'+sn+'.png'});
  ok(new RegExp('r1462/sn'+sn+'/skill_cast_side8').test(look)&&I.fxDrawn>f0&&I.errors===0,tag+' SN-'+sn+' 시전 시트·이펙트 '+JSON.stringify({look:look.slice(0,90),fx:I.fxDrawn-f0,err:I.lastError}));return I;};
 {await p.evaluate(async z=>{await enterRegion(z,null,{layer:'DREAM',restore:true});},'kair02');await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;});await ticks(5);
  const st=()=>p.evaluate(()=>({sn:room.enemies.find(e=>e.nativeId==='r1462-sn16')?.spawnState||null,snHp:room.enemies.find(e=>e.nativeId==='r1462-sn16')?.hp??null,boss:room.enemies.find(e=>e.boss)?.spawnState,act:room.activeEncounter,stage:room.encounterStage}));
  const s0=await st();ok(s0.sn==='hidden'&&s0.boss==='hidden','⑫ kair02 들어서면 보스 앞 숨은 SN-16 '+JSON.stringify(s0));
  await kill(e=>!e.boss&&!e.midboss);const a1=await altar();await ticks(200);const s1=await st();
  ok(s1.sn==='active'&&s1.boss==='hidden'&&s1.act==='midboss','⑫ 첫 제단: SN-16 먼저 깨어남(보스는 숨은 채) '+JSON.stringify({a1,s1}));
  const bar=await p.evaluate(()=>document.getElementById('bossTitle')?.textContent||'');ok(/아르벨리아 악성 사념체/.test(bar),'⑫ 보스바 이름 '+bar);
  const I=await castCheck('16','⑫');ok(I.slow,'⑫ SN-16 모래 맞으면 느려짐 '+JSON.stringify({hits:I.hits,slows:I.slows}));
  await kill(e=>e.nativeId==='r1462-sn16');await skip(p);await ticks(60);await skip(p);const a2=await altar();await ticks(200);const s2=await st();
  ok(s2.boss==='active'&&s2.act==='boss'&&!(s2.snHp>0),'⑫ SN-16 쓰러진 뒤 제단: 보스 '+JSON.stringify({a2,s2}));}
 // murder02 는 ⑥ 에서 DREAM 층을 끝냈으니(원래 중간보스를 제단 없이 바로 쓰러뜨리면 구역이 끝남) STORY 층에서 제단 차례대로 본다
 {await p.evaluate(async z=>{localStorage.removeItem('storyworld.r1462.defeated');await enterRegion(z,null,{layer:'STORY',restore:true});},'murder02');await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;});
  const live=()=>p.evaluate(()=>({sn:room.enemies.filter(e=>/r1462-sn/.test(e.nativeId||'')&&e.hp>0).map(e=>e.nativeId+':'+e.spawnState),done:!!completed('murder02','STORY'),act:room.activeEncounter}));
  const d0=await live();ok(!d0.done&&!d0.sn.length,'⑫ murder02(STORY) 끝나지 않은 새 방 '+JSON.stringify(d0));
  /* murder02 는 헤드리스에서 제단으로 원래 중간보스가 안 깨어남(stage bossReady, 12-11 관찰 — SN-05 이전부터의 흐름, 별도 확인) → ⑥ 처럼 바로 쓰러뜨려 차례만 본다 */
  await kill(e=>!e.boss&&!e.midboss);const a1=null;await kill(e=>e.nativeId==='mb-murder02');await skip(p);await ticks(80);await skip(p);
  const g5=await live();ok(g5.sn.join()==='r1462-sn05:hidden'&&!g5.done,'⑫ 원래 중간보스 뒤엔 SN-05 만(숨은 채) '+JSON.stringify({a1,g5}));
  await kill(e=>e.nativeId==='r1462-sn05');await skip(p);await ticks(80);await skip(p);
  const g17=await live();ok(g17.sn.join()==='r1462-sn17:hidden'&&!g17.done,'⑫ SN-05 쓰러진 뒤 SN-17(숨은 채)·지역 안 끝남 '+JSON.stringify(g17));
  if(g17.sn.length){const I=await castCheck('17','⑫');ok(I.slow,'⑫ SN-17 연기 손 맞으면 느려짐 '+JSON.stringify({hits:I.hits,slows:I.slows}));}
  await kill(e=>e.nativeId==='r1462-sn17');await skip(p);await ticks(80);await skip(p);const de=await p.evaluate(()=>JSON.parse(localStorage.getItem('storyworld.r1462.defeated')||'{}'));
  ok(de['STORY:murder02']===1&&de['STORY:murder02:SN-17']===1,'⑫ 쓰러짐 기억 키(SN-05 예전 키·SN-17 제 키) '+JSON.stringify(de));}
 for(const sn of ['15','16','17']){const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);ok(bad.length===0,'⑫ SN-'+sn+' 자산 읽기 '+bad.join(','));}
 // ⑬ SN-18~22(Dots 12-11, 2순위 사몽 5종): 처치 66 전투 구역 → 들어선 뒤 없음, 처치 절반에 깨어 등장·문 잠금, 시전 시트·이펙트·한 번 맞음(SN-22 느려짐), 찍을 때 실제 체력, 쓰러짐 기억
 for(const [sn,z,name] of [['18','sz115-S01-2','얼굴 없는 정원사'],['19','sz115-S03-3','백재인'],['20','sz115-S03-5','서문철'],['21','sz115-S03-4','서연화'],['22','sz115-S06-16','나루']]){await goZ(z);await ticks(20);
  const a=await p.evaluate(({z,sn})=>({zone:room.samongR103?.zone,sn:room.enemies.some(e=>e.nativeId==='r1462-sn'+sn),goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z)?.goal}),{z,sn});
  ok(a.zone===z&&!a.sn&&a.goal&&a.goal.kills>0,'⑬ '+z+' 들어선 뒤 SN-'+sn+' 없음·처치 목표 '+JSON.stringify(a));
  await p.evaluate(z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2));},z);await ticks(20);
  const g=await p.evaluate(({z,sn})=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(e)window.__STORYWORLD_SAMONG_R103__.test.setKills(999);const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;const R=e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,done:Z.done(room,Z.zone(z))}:null;/* 등장을 본 그 순간 실제 체력을 붙잡아 둔다 — 앞 구역에서 쌓인 EGO·소환이 시전 확인 전에 먼저 쓰러뜨리던 간헐(12-15 SN-19) */if(e){window.__r1462hp=[e.hp,e.maxHp];window.__r1462hpSn=sn;e.hp=e.maxHp=1e9;}return R;},{z,sn});
  ok(g&&g.name===name+' 악성 사념체'&&g.st==='active'&&g.gate&&g.hp>0&&g.hp<1e8&&!g.done,'⑬ 처치 절반에 SN-'+sn+' 깨어 등장·살아 있으면 문 잠김 '+JSON.stringify(g));if(!g)continue;
  const I=await castCheck(sn,'⑬');ok(I.hits>I.h0&&I.hpShown===g.hp,'⑬ SN-'+sn+' 맞음·찍을 때 실제 체력 '+JSON.stringify({hits:I.hits,hp:I.hpShown,g:g.hp}));if(sn==='22')ok(I.slow,'⑬ SN-22 장막 맞으면 느려짐 '+JSON.stringify({slows:I.slows}));
  await p.evaluate(sn=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn'+sn);if(e)e.hp=0;},sn);await ticks(20);
  const d=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.defeated());ok(d['SAMONG:'+z]===1,'⑬ SN-'+sn+' 쓰러짐 기억 '+JSON.stringify(d).slice(0,200));}
 for(const sn of ['18','19','20','21','22']){const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);ok(bad.length===0,'⑬ SN-'+sn+' 자산 읽기 '+bad.join(','));}
 // ⑭ SN-23 해온(S06-9 처치 66 → 처치 절반) · SN-24 미카엘라(M-2 미로 → 끝의 문 가까이, 문 걷음, 맞으면 느려짐)
 {const sn='23',z='sz115-S06-9';await goZ(z);await ticks(20);
  const a=await p.evaluate(z=>({zone:room.samongR103?.zone,sn:room.enemies.some(e=>e.nativeId==='r1462-sn23'),goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z)?.goal}),z);
  ok(a.zone===z&&!a.sn&&a.goal&&a.goal.kills>0,'⑭ '+z+' 들어선 뒤 SN-23 없음·처치 목표 '+JSON.stringify(a));
  await p.evaluate(z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2));},z);await ticks(20);
  const g=await p.evaluate(z=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn23');if(e)window.__STORYWORLD_SAMONG_R103__.test.setKills(999);const Z=window.__STORYWORLD_SAMONG_ZONES_R115__;const R=e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,done:Z.done(room,Z.zone(z))}:null;/* 등장을 본 그 순간 실제 체력을 붙잡아 둔다 — 앞 구역에서 쌓인 EGO·소환이 시전 확인 전에 먼저 쓰러뜨리던 간헐(12-15 SN-19) */if(e){window.__r1462hp=[e.hp,e.maxHp];window.__r1462hpSn='23';e.hp=e.maxHp=1e9;}return R;},z);
  ok(g&&g.name==='해온 악성 사념체'&&g.st==='active'&&g.gate&&g.hp>0&&g.hp<1e8&&!g.done,'⑭ 처치 절반에 SN-23 깨어 등장·문 잠김 '+JSON.stringify(g));
  if(g){const I=await castCheck(sn,'⑭');ok(I.hits>I.h0&&I.hpShown===g.hp,'⑭ SN-23 맞음·찍을 때 실제 체력 '+JSON.stringify({hits:I.hits,hp:I.hpShown}));
   await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn23');if(e)e.hp=0;});await ticks(20);
   const d=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.defeated());ok(d['SAMONG:'+z]===1,'⑭ SN-23 쓰러짐 기억');}}
 {const z='sz115-M-2';await goZ(z);await ticks(20);
  const L=await p.evaluate(z=>{const X=room.exploration.samongR103?.exit;return {kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(z)?.kind,X:!!X,sn:room.enemies.some(e=>e.nativeId==='r1462-sn24'),d:X?Math.hypot(player.x-X.x,player.y-X.y):null};},z);
  ok(L.kind==='maze'&&L.X&&!L.sn,'⑭ M-2 미로 입구에선 SN-24 없음 '+JSON.stringify(L));
  await p.evaluate(()=>{const X=room.exploration.samongR103.exit;const n=room.exploration.floorCells.map(([x,y])=>({x:x+.5,y:y+.5})).filter(q=>{const d=Math.hypot(q.x-X.x,q.y-X.y);return d>6&&d<9;}).sort((a,b)=>Math.hypot(a.x-X.x,a.y-X.y)-Math.hypot(b.x-X.x,b.y-X.y))[0];player.x=n.x;player.y=n.y;});await ticks(20);
  const g=await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn24');const R=e?{name:e.name,st:e.spawnState,hp:e.maxHp,portal:room.props.filter(p=>p.samongR103==='portal').length,onFloor:!blocked(e.x,e.y,.45,room)}:null;if(e){window.__r1462hp=[e.hp,e.maxHp];window.__r1462hpSn='24';e.hp=e.maxHp=1e9;}return R;});
  ok(g&&g.name==='미카엘라 악성 사념체'&&g.st==='active'&&g.portal===0&&g.onFloor,'⑭ 끝의 문 가까이에 SN-24 등장·문 걷힘 '+JSON.stringify(g));
  if(g){const I=await castCheck('24','⑭');ok(I.hits>I.h0&&I.slow&&I.hpShown===g.hp,'⑭ SN-24 맞음·느려짐·실제 체력 '+JSON.stringify({hits:I.hits,slow:I.slow,hp:I.hpShown}));
   await p.evaluate(()=>{const e=room.enemies.find(e=>e.nativeId==='r1462-sn24');if(e)e.hp=0;});await ticks(20);
   const e=await p.evaluate(()=>room.props.filter(p=>p.samongR103==='portal').length);ok(e===1,'⑭ SN-24 쓰러진 뒤 문 돌려놓음 '+e);}}
 for(const sn of ['23','24']){const bad=await p.evaluate(async sn=>{const out=[];for(const f of ['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','skill_fx8','body']){const r=await fetch('assets/r1462/sn'+sn+'/'+f+'.webp');if(!r.ok)out.push(f+':'+r.status);}return out;},sn);ok(bad.length===0,'⑭ SN-'+sn+' 자산 읽기 '+bad.join(','));}
}catch(e){fail++;console.log('FAIL error',String(e).slice(0,300));try{await p.screenshot({path:out+'/r1462-error.png'});}catch(_){}}
console.log(`R1462 browser ${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0);
