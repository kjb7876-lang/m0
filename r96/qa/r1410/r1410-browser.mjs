// R1410 HF 보스·중간보스 3D 3종 브라우저 검사(헤드리스 Chromium + SwiftShader, 그래픽 검증 아님, GPU·실기기 미검증).
//  ① 기본(3D 설정 끔) = 2종 모두 2D 그대로(인스턴스 안 보임).
//  ② ?mob3d96=1(R1396 키 하나 켬) = 2종 3D 로 보임, 오류 0. SHOT=폴더 를 주면 장면을 찍는다.
// 실행: 정적 서버 뒤 `SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1410/r1410-browser.mjs`
import {chromium,URL as BASE} from '../r444/lib.mjs';
let fail=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)fail++;};
const API='__STORYWORLD_MOB3D_R1410__';
const CASES=[['last304','장미이슬 슬라임','roseDewSlime'],['kair03','시간핵의 명령 파동 3','orderWave3'],['last305','숲 고블린','forestGoblin'],['kair10','시간수문장 40','timeGate40'],['kair02','시간수문장 44','timeGate44'],['kair10','시간수문장 39','timeGate39'],['kair10','시간수문장 41','timeGate41'],['kair02','상위수문장 60','upperGate60'],['kair02','시간수문장 43','timeGate43'],['kair10','시간수문장 38','timeGate38'],['kair02','시간수문장 45','timeGate45'],['kair02','시간수문장 46','timeGate46'],['kair02','시간수문장 48','timeGate48'],['kair08','시간수문장 25','timeGate25'],['kair08','시간수문장 26','timeGate26'],['kair08','시간수문장 28','timeGate28'],['kair08','시간수문장 30','timeGate30'],['kair09','상위수문장 56','upperGate56'],['kair09','시간수문장 31','timeGate31'],['kair09','시간수문장 32','timeGate32'],['kair09','시간수문장 34','timeGate34'],['kair09','시간수문장 36','timeGate36'],['kair10','시간수문장 37','timeGate37'],['hando02','붕괴선 파수병','collapseSentry'],['kair06','시간수문장 15','timeGate15'],['kair06','시간수문장 17','timeGate17'],['kair06','시간수문장 18','timeGate18'],['kair07','상위수문장 53','upperGate53'],['kair08','상위수문장 55','upperGate55'],['kair05','시간수문장 09','timeGate09'],['kair05','시간수문장 12','timeGate12'],['kair07','시간수문장 19','timeGate19'],['kair07','시간수문장 22','timeGate22'],['kair07','상위수문장 54','upperGate54'],['kair07','시간수문장 23','timeGate23'],['kair05','시간수문장 08','timeGate08'],['kair05','시간수문장 10','timeGate10'],['kair05','시간수문장 11','timeGate11'],['kair06','상위수문장 52','upperGate52'],['kair06','시간수문장 13','timeGate13'],['kair06','시간수문장 14','timeGate14'],['kair06','시간수문장 16','timeGate16'],['kair07','시간수문장 21','timeGate21'],['kair04','시간수문장 03','timeGate03'],['kair04','시간수문장 02','timeGate02'],['kair04','시간수문장 04','timeGate04'],['kair05','상위수문장 51','upperGate51'],['kair03','시간핵의 명령 파동 1','orderWave1'],['kair04','시간수문장 01','timeGate01'],['kair04','시간수문장 06','timeGate06'],['kair03','시간핵의 명령 파동 5','orderWave5'],['kair04','상위수문장 49','upperGate49'],['kair04','상위수문장 50','upperGate50'],['kair04','시간수문장 05','timeGate05'],['u201','전쟁기억 정찰드론','warDrone'],['u201','참호 공명기사','trenchKnight'],['u203','최종문 공명기사','finalGateKnight'],['kair01','최초명령 훈련파동 우두머리','drillWaveLeader'],['ep1b09','강철 턱의 사이보그 개','steelJawDog'],['u202','기계화 망각거미 1','mechSpider1'],['u202','감옥 공명기사','prisonKnight'],['u206','기계화 공명술사','mechCaster'],['last305','피리 고블린','fluteGoblin'],['dist04','첫 동료의 악마잔영','firstComradeShade'],['dist06','소환진 검은기둥','blackPillar'],['sz115-S06-3','적 지휘 개체','enemyCommandEntity'],['sz115-S06-18','적 지휘 기체','enemyCommandCraft'],['kair06','대수문장 02','greatGatekeeper02'],['ep1b09','생체부트로더 연산핵','computeCore'],['last301','타락천사 기사','fallenKnight'],['cult03','이단의목사 한리안','hanLian'],['cult02','네트워크 합창체','networkChorus'],['cult03','이단의목사 백이온','baekion'],['cult04','교만의 사이보그 교주','cultLeader'],['cult06','기계재판 집행핵','execCore'],['dist01','보라검천사','violetAngel'],['kair04','휴식 수확관 · 과로의 수문장','restHarvester'],['kair07','대수문장 04','greatGatekeeper04'],['kair08','대수문장 05','greatGatekeeper05'],['kair09','망각 묘지기 · 삭제된 선택','oblivionGravekeeper'],['murder02','공실장부 당직감사','ledgerAuditor'],['murder03','파란불','blueExecutor'],['ep1b01','교만의 잔향 · 제72문','gate72'],['ep1b07','호텔 화염기사','flameKnight']];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const mode of (process.env.MODES||'on,off').split(',')){
 const errs=[];const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(BASE+'?mob3d96='+(mode==='on'?1:0));
 await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
 const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 for(const [zone,name,kind] of CASES){
  // R1443: 사몽 구역(sz115-*)은 사몽 장 이동으로 들어간다(room.id 는 바탕 지역 id 라 이름으로 찾음).
  await p.evaluate(async z=>{if(room?.id===z)return;if(z.startsWith('sz115')){const SM=__STORYWORLD_SAMONG_R103__,i=SM.episodes.findIndex(e=>e.key==='S-06');await SM.go(i,null,{zone:z});}else enterRegion(z,null,{layer:'STORY',restore:true});},zone);
  if(zone.startsWith('sz115'))await p.waitForFunction(()=>!loading&&!!room?.samongR103,null,{timeout:150000}).then(()=>p.waitForTimeout(4000));else await p.waitForFunction(z=>!loading&&room?.id===z,zone,{timeout:150000});await skip();
  const id=await p.evaluate(([name,dx,dy])=>{player.hp=player.maxHp=1e6;for(const e of room.enemies)e.damage=0;
   const s=room.enemies.find(e=>e.hp>0&&String(e.name).replace(/^중간보스 · /,'')===name);if(!s)return null;
   s.hp=s.maxHp=1e7;s.speed=0;if('spawnState'in s)s.spawnState='active';s.visible=true;s.x=player.x+dx;s.y=player.y+dy;s.homeX=s.x;s.homeY=s.y;s.nav=[];
   for(const o of room.enemies)if(o!==s&&Math.hypot(o.x-player.x,o.y-player.y)<5){o.x+=25;o.homeX=o.x;}return String(s.id);},[name,+(process.env.DX??-1.4),+(process.env.DY??-1.0)]);
  if(!id){ok(false,mode+' '+zone+' '+name+' 찾기');continue;}
  if(mode==='on')await p.waitForFunction(([api,id])=>window[api]?.inspect().instances.some(x=>x.id===id&&x.visible),[API,id],{timeout:240000}).catch(()=>{});
  else await p.waitForTimeout(8000);
  await p.waitForTimeout(1500);
  const it=await p.evaluate(([api,id])=>window[api]?.inspect().instances.find(x=>x.id===id)||null,[API,id]);
  if(mode==='on')ok(!!it?.visible&&it.kind===kind,mode+' '+name+' 3D 보임 '+JSON.stringify(it));
  else ok(!it?.visible,mode+' '+name+' 2D 그대로 '+JSON.stringify(it));
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/r1410-'+mode+'-'+kind+'.png'});
 }
 const st=await p.evaluate(api=>window[api]?.inspect(),API);ok(st&&!st.lastError,mode+' 오버레이 오류 없음 '+(st?.lastError||''));
 ok(errs.length===0,mode+' 페이지 오류 0 '+errs.slice(0,2).join(' | '));
 await ctx.close();
}
await b.close();console.log(fail?'R1410 browser FAIL '+fail:'R1410 browser PASS');process.exit(fail?1:0);
