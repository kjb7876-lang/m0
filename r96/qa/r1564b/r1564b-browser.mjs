// R1564b 헤드리스 확인: node r1564b-browser.mjs [찍을 폴더]  (SW_URL 로 주소 지정. 소프트웨어 그래픽이라 실제 GPU·휴대폰·자연 플레이 확인이 아니다)
process.env.SW_URL||='http://127.0.0.1:4410/m0/';import fs from 'node:fs';const {chromium,boot,go}=await import('../r444/lib.mjs');const dir=process.argv[2];if(dir)fs.mkdirSync(dir,{recursive:true});
const out=[],ok=(n,p,d)=>{out.push(!!p);console.log(p?'ok  ':'FAIL',n,d===undefined?'':JSON.stringify(d).slice(0,260));};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const {p}=await boot(b,{vp:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await go(p,'last303');
await p.evaluate(()=>{player.hero='hwando';player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);});await p.waitForFunction(()=>{if(modal)closePanel(true);return window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown;},null,{timeout:120000});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const M=window.__STORYWORLD_CINEMA_MODE_R370__;window.setCine=v=>{window.__STORYWORLD_CINEMA_MODE_R370__={...M,prefs:()=>({...M.prefs(),on:v})};};setCine(false);window.FOE=room.enemies.find(e=>e.boss);room.engaged=true;FOE.spawnState='active';FOE.visible=true;FOE.hidden=false;FOE.hp=FOE.maxHp=9e6;FOE.damage=0;FOE.speed=0;
 window.adv=(n,atk,shoot)=>{for(let i=0;i<n;i++){if(room.enemies.length!==1)room.enemies.splice(0,room.enemies.length,FOE);FOE.x=player.x+3.4;FOE.y=player.y-1.6;player.hp=player.maxHp;player.moving=false;route.length=0;auto=guide=false;player.attackCD=9;FOE.rangedWindup=0;FOE.attack=null;tick(1/60);if(modal)closePanel(true);player.hp=player.maxHp;if(atk!=null)FOE.attack={elapsed:atk,castWindup150:.9,angle:Math.PI*.85};cameraTick(1/60);}draw();FOE.attack=null;};});
let k=0;const shot=async t=>{if(dir){if(await p.evaluate(()=>{if(modal){closePanel(true);return true;}return false;}))await p.waitForTimeout(400);await p.waitForTimeout(40);await p.screenshot({path:`${dir}/${t}${String(k++).padStart(3,'0')}.jpg`,type:'jpeg',quality:88,clip:{x:150,y:40,width:660,height:460}});}};
const st=()=>p.evaluate(()=>{const c=window.__STORYWORLD_CLUTCH_R1564B__?.inspect(),q=project(player.x,player.y);return {c,hero:[q.x,q.y],z:window.__STORYWORLD_HIT_IMPACT_R1553__.inspect().zoom,t:time};});
// 카메라
for(let i=0;i<8;i++){await p.evaluate(()=>adv(1));await p.waitForTimeout(30);}const a=await st();await p.evaluate(()=>setCine(true));for(let i=0;i<70;i++){await p.evaluate(()=>adv(2));await p.waitForTimeout(16);await shot('cam');}const c=await st();
ok('영화 모드 보스전에서 카메라가 보스 쪽으로 옮겨 가고 영웅은 왼쪽으로 간다',a.hero[0]-c.hero[0]>25&&c.hero[0]>960*.3,[a.hero,c.hero]);ok('당겨 보기 1.12~1.18배',c.z>=1.12&&c.z<=1.18,c.z);
// 몸 예고빛: 준비 끝에서 재질 필터가 붉어지는지
k=0;for(let i=0;i<46;i++){await p.evaluate(i=>adv(1,Math.min(.89,i*.022)),i);await shot('glow');}
const g0=await p.evaluate(()=>{FOE.attack={elapsed:.88,castWindup150:.9};const v=window.__STORYWORLD_CLUTCH_R1564B__?.glow(FOE);FOE.attack=null;return v;});ok('준비 끝 예고빛 세기',g0>.2&&g0<=.25,g0);
// 저스트 회피
k=0;const r=await p.evaluate(async()=>{for(let i=0;i<90;i++)adv(1);player.blinkCD=0;const t=time;blink();const v=hurt(10,FOE),i0=window.__STORYWORLD_CLUTCH_R1564B__?.inspect();const t0=time;tick(.15);const slow=time-t0;return {v,slow,st:i0?.stats,kick:window.__STORYWORLD_CLUTCH_R1564B__?.kick()};});
ok('실제 블링크 직후 공격을 흘리면 느려진다',r.v==='invulnerable'&&r.slow<.06&&r.st?.dodges===1,r);
await p.evaluate(()=>{for(let i=0;i<80;i++)adv(1);});for(let i=0;i<40;i++){await p.evaluate(i=>{if(i===6){player.guard=false;guardStart();window.__pr=hurt(10,FOE);}adv(1);},i);await shot('parry');}
const q=await st();ok('실제 막기 직후 공격을 받으면 패링으로 느려진다',await p.evaluate(()=>window.__pr)==='parried'&&q.c?.stats.parries===1,q.c?.stats);ok('안쪽 오류·페이지 오류 없음',!q.c?.lastError&&!errs.length,[q.c?.lastError,errs]);
await b.close();console.log(`R1564b browser ${out.filter(Boolean).length}/${out.length}`);process.exit(out.every(Boolean)?0:1);
