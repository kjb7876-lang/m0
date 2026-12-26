// R3020 브라우저 검사(헤드리스 Chromium·소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증 아님).
//  빌드한 게임에서 무한생존을 단추로 시작해 실제 북쪽 문으로 무한의 탑을 오가며 레벨·스킬·패시브 포인트가 하나로 이어지는지 본다.
//  VIEW=quarter(기본) | full3d, HERO=hwando, SW_URL, SHOTS(있으면 스크린샷). 보스는 검사용으로 바로 쓰러뜨린다(qaClear).
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',VIEW=process.env.VIEW||'quarter',HERO=process.env.HERO||'hwando',SHOTS=process.env.SHOTS||'';let fail=0;
const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,420):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:640,height:360},deviceScaleFactor:SHOTS?2:1});
await ctx.addInitScript(v=>{try{localStorage.setItem('storyworld.r1487.towerView',v);localStorage.setItem('storyworld.r237.autolevel','{"on":false}');}catch(_){}},VIEW);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));const A=(f,a)=>p.evaluate(f,a);
const shot=async n=>{if(!SHOTS)return;await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(2500);await p.screenshot({path:SHOTS+'/'+VIEW+'-'+n+'.png'}).catch(e=>console.log('shot',String(e).slice(0,80)));await p.setViewportSize({width:640,height:360});};
await p.goto(URL,{waitUntil:'commit'});await p.locator('#survivalStartR600').waitFor({timeout:180000});await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="normal"]').click();await p.locator(`[data-r600hero="${HERO}"]`).click();await p.locator('#r600Go').click();
await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:240000});
await A(()=>window.__STORYWORLD_SURVIVAL_R600__.skipNarration());
// 영웅은 죽지 않게, 본진 몹은 멀리 두지 않고 그대로
await A(()=>{setInterval(()=>{try{player.hp=maxHP();player.invincible=99;}catch(_){}},100);});
const G=()=>A(()=>{const s=window.__STORYWORLD_SURVIVAL_R600__,g=window.__STORYWORLD_SKILL_GROWTH_R663__,u=window.__STORYWORLD_SKILL_UNLOCK_R1275__,t=window.__STORYWORLD_TOWER_R1431__.state(),S=s.state();
 return {here:s.here(),tower:!!t.active,phase:t.phase,floor:t.floor,lv:S.lv,hero:player.hero,plv:player.level,pts:player.points,q:S.choiceQ,mode:u.mode(),lock:['q','w','e','r'].filter(k=>g.locked(k)).join(''),rank:['q','w','e','r'].map(k=>g.rank(k)).join(''),up:JSON.stringify(player.upgrades||{}),p1:u.at('p1'),over:S.over};});
const stand=()=>A(()=>{const A=room.survivalR600.arena,r=Math.max(3.2,Math.min(30,Math.min(A.w,A.h)/2-1.2));player.x=A.cx;player.y=A.cy-r;});
const away=()=>A(()=>{const A=room.survivalR600.arena;player.x=A.cx+2;player.y=A.cy+2;});
const go=async()=>{for(let k=0;k<4;k++){await stand();if(await p.waitForFunction(()=>{const T=window.__STORYWORLD_TOWER_R1431__.state();return T.active&&T.phase==='fight'&&!loading;},null,{timeout:45000,polling:250}).then(()=>true,()=>false))return true;await away();await p.waitForTimeout(1500);}return false;};
const back=async()=>{await A(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading,null,{timeout:120000,polling:300});await away();};
const clear=async()=>{const r=await A(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.state().phase==='cleared',null,{timeout:60000,polling:100});return r;};
const pickAll=async()=>{let n=0;await p.waitForFunction(()=>!!document.getElementById('r3020Pick'),null,{timeout:30000}).catch(()=>{});const pre=await A(()=>({modal,b:document.getElementById('r3020Pick')?.textContent||''}));ok('탑에서 창이 저절로 뜨지 않고 단추가 개수를 보여 줌',!pre.modal&&/^쌓인 강화 고르기 \d+$/.test(pre.b),pre);await p.setViewportSize({width:844,height:390});await p.waitForTimeout(800);const bx=await A(()=>{const R=i=>{const e=document.getElementById(i),r=e&&e.getBoundingClientRect();return r&&r.width?[r.left,r.top,r.right,r.bottom].map(Math.round):null;},k=R('r3020Pick'),hit=b=>!!(b&&k[0]<b[2]&&k[2]>b[0]&&k[1]<b[3]&&k[3]>b[1]),ret=R('r1477Return'),chip=R('r2100Chip');return{k,ret,chip,ok:!!k&&!!ret&&!!chip&&!hit(ret)&&!hit(chip)};});ok('844×390: 고르기 단추가 귀환 단추·자아 회복도 표시와 겹치지 않음',bx.ok,bx);await p.setViewportSize({width:640,height:360});await shot('pick-button');await p.locator('#r3020Pick').click();for(;n<30;n++){const has=await p.waitForFunction(()=>modal&&!!document.getElementById('r600Pick0'),null,{timeout:n?1500:30000,polling:100}).then(()=>true,()=>false);if(!has)break;if(!n){const w=await A(()=>{const e=document.getElementById('r1477Return'),r=document.getElementById('panel').textContent;return{hid:!e||getComputedStyle(e).visibility==='hidden',txt:!/77초/.test(r)};});ok('고르기 창이 열린 동안 귀환 단추가 창을 덮지 않음',w.hid,w);ok('탑 고르기 창에는 77초 글이 없음',w.txt,w);await shot('choice-in-tower');}await A(()=>document.getElementById('r600Pick0').click());}return n;};
const F='window.__STORYWORLD_TOWER_FULL3D_R1487__';
let g=await G();ok('시작: 무한생존 레벨 1·스토리가 아닌 해금표·Q·W·E·R 잠김',g.here&&g.lv===1&&g.mode==='survival'&&g.lock==='qwer',g);
if(VIEW==='quarter'){
 const p0=g.pts;await A(()=>window.__STORYWORLD_SURVIVAL_R600__.qaCredit(52+74+96+118));g=await G();const base=g;
 ok('본진에서 레벨 5: 패시브 포인트 +4·QWER 열림·1단계',g.lv===5&&g.plv===5&&g.pts===p0+4&&g.lock===''&&g.rank==='1111',g);
 ok('북쪽 문으로 탑 1층에 들어감',await go());g=await G();
 ok('탑: 레벨·포인트·스킬 단계·강화가 본진과 같음',g.tower&&g.mode==='survival'&&g.lv===5&&g.pts===base.pts&&g.lock===''&&g.rank===base.rank&&g.up===base.up&&g.p1===30,g);
 const cast=await A(()=>{player.storyWER.ready={};return window.__STORYWORLD_WER__.cast('w')!==false;});ok('탑에서 W 기술이 실제로 나감',cast===true);await shot('tower-lv5');
 await A(()=>window.__STORYWORLD_PROGRESSION_R62__.purchase('skillWR663'));const bought=await G();ok('탑에서 포인트로 W 2단계',bought.rank[1]==='2'&&bought.pts===g.pts-4,{r:bought.rank,pts:bought.pts,was:g.pts});
 const qBefore=bought.q;await clear();await p.waitForFunction(l=>window.__STORYWORLD_SURVIVAL_R600__.state().lv>l||modal,bought.lv,{timeout:20000}).catch(()=>{});
 g=await G();const xp=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.wings.S().xp);ok('탑 1층을 깨면 무한생존 경험치가 오름',xp>0||g.lv>5,{xp,lv:g.lv});
 const n=await pickAll();g=await G();ok('쌓인 강화를 탑 안에서 고름',n>=qBefore&&n>0&&g.q===0&&g.tower,{n,qBefore,q:g.q,tower:g.tower});
 const inT=g;await back();g=await G();ok('본진으로 돌아와도 레벨·포인트·단계·강화 그대로',g.here&&g.lv===inT.lv&&g.pts===inT.pts&&g.rank===inT.rank&&g.up===inT.up,{inT,g});
 await p.waitForTimeout(800);const g2=await G();ok('돌아온 뒤 같은 층 경험치가 다시 들어오지 않음',g2.lv-g.lv<=1&&g2.pts-g.pts===g2.lv-g.lv,{g,g2});
 // 교대
 await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.give(20000));const by=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.buy('slayer')),sw=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.swapTo(0));await p.waitForTimeout(600);const s1=await G();
 ok('교대해도 레벨·포인트·스킬 단계 그대로',by.ok&&sw.ok&&s1.hero!==HERO&&s1.lv>=g2.lv&&s1.pts>=g2.pts&&s1.rank===g2.rank,{s1});
 ok('교대한 채 탑에 들어감',await go());const s2=await G();ok('탑에서도 교대 영웅·레벨·단계 유지',s2.tower&&s2.hero===s1.hero&&s2.lv>=s1.lv&&s2.rank===s1.rank&&s2.lock==='',s2);
 // P 창
 await A(()=>showUpgrades());await p.waitForTimeout(500);const pw=await A(()=>{const t=document.getElementById('panel').innerText;return {skill:/W · /.test(t),pts:/강화 가능 (\d+)/.exec(t)?.[1]||null,lock:[...document.querySelectorAll('#panel [data-r169^="r169up:"]')].filter(b=>/처치 뒤 열립니다/.test(b.textContent)).every(b=>b.disabled)};});
 ok('탑에서 P 창: 스킬 카드가 나오고 보스로 여는 강화는 잠김',pw.skill&&pw.lock,pw);await shot('tower-p-window');await A(()=>closePanel(true));
 // 저장: 이 판은 스토리 저장을 쓰지 않음
 const keys=await A(()=>Object.keys(localStorage).filter(k=>/save|slot/i.test(k)&&(localStorage.getItem(k)||'').length>200));ok('스토리 저장을 쓰지 않음',keys.length===0,keys);
}else{
 ok('레벨 1 로 탑 1층(완전 3D)',await go());await p.waitForFunction(F+'.state().active&&'+F+'.state().phase==="fight"',null,{timeout:120000});await A(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.heroInvuln(true));
 const st=()=>p.evaluate(F+'.state()'),wait=async s=>{const t=(await st()).t;await p.waitForFunction(([t,s])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().t>=t+s,[t,s],{timeout:90000,polling:50});};
 const press=async k=>{await A(()=>{const q=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;q.heroAt(0,2.2);q.bossAt(0,0);q.freezeBoss(true);q.look(0,-.2);});const h=(await st()).boss.hp;await p.keyboard.press(k);await wait(.9);const s=await st();return {d:+(h-s.boss.hp).toFixed(4),cd:s.cd[k==='q'?'skill':k]};};
 const g0=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.towerGrowth(1));ok('성장이 없으면 완전 3D 난이도 배율이 예전과 같음(1·1)',Math.abs(g0.hit-1)<.02&&Math.abs(g0.vital-1)<.02,g0);let r=await press('w');ok('레벨 1: 완전 3D 에서도 W 잠김(피해·재사용 없음)',r.d===0&&!(r.cd>0),r);const msg=await A(()=>document.querySelector('#r1487Hud .r87-msg')?.textContent);ok('잠긴 이유를 알려 줌',/레벨 3/.test(msg||''),msg);await shot('locked');
 await A(()=>window.__STORYWORLD_SURVIVAL_R600__.qaCredit(52+74+96+118));r=await press('w');ok('레벨 5 가 되면 바로 W 가 나감',r.d>0&&r.cd>0,r);await shot('open');
 const dmg=async()=>{await wait(1.2);const h=(await st()).boss.hp;await A(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.hurtBoss(.004));return +(h-(await st()).boss.hp).toFixed(5);};
 const d1=await dmg();await A(()=>{player.upgrades.power=4;});const d2=await dmg();ok('무한생존에서 올린 공격력이 완전 3D 피해에도 붙음',d2>d1*1.2,{d1,d2});
 const lv0=(await G()).lv,q0=(await G()).q;await A(()=>{const q=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;q.bossHp(.0005);q.hurtBoss(.05);});
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.state().phase==='cleared',null,{timeout:120000,polling:200});await p.waitForTimeout(1500);const xp=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.wings.S().xp),g3=await G();ok('완전 3D 로 이겨도 무한생존 경험치',xp>0||g3.lv>lv0,{xp,lv0,g3});
 const n=await pickAll();ok('쿼터뷰로 돌아오면 쌓인 강화를 고름',n>=q0&&n>0,{n,q0});
}
const er=await A(()=>({r600:window.__STORYWORLD_SURVIVAL_R600__.inspect().lastError,r663:window.__STORYWORLD_SKILL_GROWTH_R663__.inspect().lastError,t3:window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().lastError}));
ok('페이지·모듈 오류 없음',!errs.length&&!er.r600&&!er.r663&&!er.t3,{errs,er});
await b.close();console.log(fail?`R3020 browser(${VIEW}): ${fail} FAIL`:`R3020 browser(${VIEW}): ALL PASS`);process.exit(fail?1:0);
