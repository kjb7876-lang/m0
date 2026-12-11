// R1464 브라우저 검사(헤드리스, 그래픽 검증 아님) — 사몽(에피소드·역행·미카엘라) 보스가 빌린 그림·꼭두각시·빌린 스킬 대신 제 것을 쓰는지.
// 실행: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1464/r1464-browser.mjs
//  ① 장마다 첫 구역 + 대면 구역에서 그 자리 보스를 세우고 실제 그린 몸 그림(가장 큰 적 이미지 명령) 전부가 그 보스 전용 그림인지(첫 순간 포함, 꼭두각시·원본 틀 0).
//     Dots 그림을 기다리는 보스(PENDING)는 목록이 정확히 맞는지와 남의 보스 그림이 아닌지만 본다(그림이 오면 목록에서 빼야 통과).
//  ② 모든 사몽 보스의 고유 스킬 표 id 가 'sm1464:' (원본 몹 id 로 빌린 스킬이 아님), 보스마다 서로 다른 (모양, 시트), 시트가 다른 보스 전용 시트(r1358)가 아님.
//     총지배인(RB)은 이야기 맘몬 장의 새빛호텔 총지배인 본인이라 그 R1395 시트·옛 이야기 그림(ep1b06 greed general manager)이 제 그림이다(원문 R-03·R-04).
//  ③ 상대 초인: 팔뚝 진동 블레이드 시전이 실제로 시작되고, 쓰러질 때 왼쪽 흉부 동력관 단검 마무리가 한 번만 돈다. 회귀: 다른 보스는 마무리 없음.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c){bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d).slice(0,400));}else console.log('ok',m);};
const OWN={'코어 아래의 검은 뿌리':/samong-p2-core-root|r1464\/s1-black-root\/cast\//,'봉합부인':/samong-hostess-boss|r1464\/s2-stitched-lady\/cast\//,'순찰자':/samong-patroller-boss|r1464\/s3-patroller-steps\/cast\//,'강재헌':/samong-s04-kang-jaeheon|r1464\/s5-kang-emotion-surge\/cast\//,'교주의 인장':/r1394\/04-cult-seal\/|r1464\/s6-cult-seal-cross\/cast\//,
 '상대 초인':/r1464\/(b1-rival-superhuman|s7-rival-vibro\/cast)\//,'일곱 번째 나팔':/r1464\/(b3-seventh-trumpet|s17-seventh-trumpet\/cast)\//,'검은 고리':/r1464\/(b4-black-loop-boss|s4-black-loop\/cast)\//,'검은 명령선':/samong-s06-command-wire|r1464\/s8-command-wire\/cast\//,'페르소나':/r380\/mobs\/persona-[a-z]+-w|r1464\/s9-persona-mirror\/cast\//,'총지배인':/r1395\/013-mammon-adult-general-manager\/|ep1b06_greed_general_manager|r1464\/s10-choice-wall\/cast\//,'백색 손님':/reverse-m086-v4|r1464\/s11-guest-clap-frost\/cast\//,
 '재판관':/reverse-m089-v4|r1464\/s12-judge-gavel-fold\/cast\//,'종이 왕':/r1394\/09-paper-king\/|r1464\/s13-paper-king-rampart\/cast\//,'백색 사수':/reverse-m093-v1|r1464\/s15-white-sniper-tracks\/cast\//,'스토리텔러':/samong-rf-storyteller|r1464\/s16-manuscript-ink-squall\/cast\//,'미카엘라':/persona-michaela-w|r1098|r1464\/s18-counsel-slab\/cast\//,'첫 번째 나팔':/r1452\/23-first-trumpet\/|r1464\/s14-first-trumpet\/cast\//};
const PENDING=[];// 12-10 10:16Z Dots SW-R1464 몸 4종 도착(상대 초인 B1·일곱 번째 나팔 B3·검은 고리 B4) → 모두 제 그림 필수// 12-10 첫 번째 나팔 Dots 도착(SAMONG9 S2 원화 + R1452-23 r2) → 제 그림 필수
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
/* 미카엘라 시트를 늦게 받게 해 첫 순간(시트 못 읽음)을 반드시 만든다 */
await ctx.route(/persona-michaela-w\.webp/,async r=>{await new Promise(z=>setTimeout(z,1500));await r.continue();});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>15000)?r():setTimeout(f,40);f();}),s);
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{window.__B={seen:{}};const PEND=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);const r=bd.call(this,e,...a);
 try{if(C&&e)PEND.set(e,{a:C,l:C.slice(n0)});if(prev&&e&&e.hp>0&&e.__b1464){let best=null,ba=0;for(const q of prev.l)if(q&&prev.a.includes(q)&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
  const o=__B.seen[e.__b1464]||(__B.seen[e.__b1464]={name:e.name,n:0,none:0,src:{}});o.n++;
  if(best){let s=String(best.sourcePath||best.image?.src||'?');if(/^r409:outline:enemy:\d+$/.test(s)&&best.image?.__r1464src)s=best.image.__r1464src;s=s.replace(/^r409:outline:enemy:u:/,'').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').replace(/:\d+,\d+,\d+,\d+.*$/,'');o.src[s]=(o.src[s]||0)+1;}else o.none++;}}catch(err){__B.err=String(err);}return r;};});
const has=await p.evaluate(()=>!!window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__);ok(has,'R1464 오버레이 실림');
const pend=await p.evaluate(()=>window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.pending?.slice().sort()||null);ok(JSON.stringify(pend)===JSON.stringify(PENDING.slice().sort()),'① Dots 그림 대기 보스 목록 = '+PENDING.join('·'),pend);
const jobs=await p.evaluate(()=>{const A=window.__STORYWORLD_SAMONG_R103__,CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters,J=[];
 A.episodes.forEach(ep=>{const L=CH[ep.key]||[];if(L[0])J.push({ep:ep.key,zone:L[0].id,boss:ep.boss});for(const z of L)if(z.kind==='confront')J.push({ep:ep.key,zone:z.id,boss:z.boss||ep.boss});});return J;});
const ONLY=process.env.ZONES?process.env.ZONES.split(','):null;const skills={},castSeen=new Set();
for(const j of jobs){if(ONLY&&!ONLY.includes(j.zone))continue;const nm=j.boss.name;try{
 await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.zone);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
 const sp=await p.evaluate(j=>{__B.seen={};player.invincible=1e9;(room.enemies||[]).forEach(e=>{e.hp=0;});const A=window.__STORYWORLD_SAMONG_R103__;
  const e=A.spawnMob(j.boss.donor,{x:player.x+3,y:player.y-1},{boss:true,name:j.boss.name,tag:'t1464'});if(!e)return null;e.__b1464=j.zone;e.samongBoss=true;e.spawnState='active';e.hp=e.maxHp=1e9;window.__TE=e;
  return {nid:e.nativeId};},j);
 for(let k=0;k<4;k++){await waitGame(.8);await skip();await p.evaluate(()=>{player.invincible=1e9;});}
 const r=await p.evaluate(()=>{const e=__TE,I=window.__STORYWORLD_BOSS_IDENTITY_R1346__,s=I?.spec(e);return {seen:__B.seen[e.__b1464]||null,spec:s?{id:s.id,shape:s.sig?.shape,sheet:s.sig?.sheet,path:I.sheetOf(s.sig?.sheet)?.path}:null};});
 const src=r.seen?.src||{},paths=Object.keys(src),tot=Object.values(src).reduce((a,b)=>a+b,0);
 if(PENDING.includes(nm)){const other=paths.filter(s=>Object.entries(OWN).some(([k,re])=>k!==nm&&re.test(s)));ok(tot>0&&other.length===0,`① ${j.zone} ${nm}: Dots 대기 — 다른 보스 전용 그림은 아님`,src);}
 else{const own=OWN[nm],badp=paths.filter(s=>!own.test(s));ok(tot>=20&&badp.length===0,`① ${j.zone} ${nm}: 그린 몸 그림 전부 전용(${tot}번)`,src);}
 ok(!!r.spec&&/^sm1464:/.test(r.spec.id)&&!!r.spec.shape,`② ${j.zone} ${nm}: 고유 스킬 id sm1464(빌린 '${sp?.nid}' 아님)`,r.spec);
 ok(!!r.spec&&!/assets\/r1358\//.test(r.spec.path||''),`② ${j.zone} ${nm}: 스킬 시트가 다른 보스 전용 시트 아님`,r.spec);
 if(r.spec)(skills[nm]=skills[nm]||new Set()).add(r.spec.shape+'|'+r.spec.sheet);
 /* ② 제 R380 그림 보스(검은 뿌리·봉합부인·순찰자): 고유 스킬 시전 동안 Dots SW-R1464 시전 자세 칸으로 그림(R1464 frameFor) — 장마다 처음 한 번 */
 const CASTRE={'코어 아래의 검은 뿌리':/r1464\/s1-black-root\/cast\//,'봉합부인':/r1464\/s2-stitched-lady\/cast\//,'순찰자':/r1464\/s3-patroller-steps\/cast\//,'강재헌':/r1464\/s5-kang-emotion-surge\/cast\//,'검은 명령선':/r1464\/s8-command-wire\/cast\//,'페르소나':/r1464\/s9-persona-mirror\/cast\//,'총지배인':/r1464\/s10-choice-wall\/cast\//,'미카엘라':/r1464\/s18-counsel-slab\/cast\//,'백색 손님':/r1464\/s11-guest-clap-frost\/cast\//,'재판관':/r1464\/s12-judge-gavel-fold\/cast\//,'종이 왕':/r1464\/s13-paper-king-rampart\/cast\//,'백색 사수':/r1464\/s15-white-sniper-tracks\/cast\//,'스토리텔러':/r1464\/s16-manuscript-ink-squall\/cast\//};
 if(CASTRE[nm]&&!castSeen.has(nm)){castSeen.add(nm);await p.evaluate(()=>{__B.seen={};__TE.hitTimer=0;window.__STORYWORLD_BOSS_IDENTITY_R1346__.cast(__TE);});await waitGame(.45);
  const c=await p.evaluate(()=>__B.seen[__TE.__b1464]?.src||{});const hit=Object.entries(c).filter(([k])=>CASTRE[nm].test(k)).reduce((a,[,v])=>a+v,0);ok(hit>=2,`② ${j.zone} ${nm}: 고유 스킬 시전 자세 = Dots 시전 칸(${hit}번)`,c);}
}catch(e){ok(false,`${j.zone} ${nm} 실행`,String(e).slice(0,200));}}
if(!ONLY){const pairs=Object.entries(skills).map(([k,v])=>[k,[...v]]);ok(pairs.every(([,v])=>v.length===1),'② 같은 보스는 어느 구역이든 같은 스킬',pairs);
 const flat=pairs.map(([,v])=>v[0]);ok(new Set(flat).size===flat.length&&flat.length===18,'② 보스 18명 (모양,시트) 모두 다름',pairs);}
// ③ 상대 초인 블레이드·마무리
{await p.evaluate(async()=>{await window.__STORYWORLD_SAMONG_R103__.goZone('sz115-S06-5');});await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
 await p.evaluate(()=>{player.invincible=1e9;(room.enemies||[]).forEach(e=>{e.hp=0;});});await waitGame(.5);
 await p.evaluate(()=>{const A=window.__STORYWORLD_SAMONG_R103__,B=A.episodes.find(e=>e.key==='S-06').boss;const e=A.spawnMob(B.donor,{x:player.x+2.5,y:player.y},{boss:true,name:B.name,tag:'t1464f'});e.samongBoss=true;e.spawnState='active';window.__TF=e;});await waitGame(.3);
 const a=await p.evaluate(()=>{player.invincible=0;player.hp=player.maxHp=1e7;const e=__TF;const O=window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__;const f0=O?O.inspect().finishers:-1;
  const I=window.__STORYWORLD_BOSS_IDENTITY_R1346__,s=I.spec(e);const c0=I.inspect().casts;const did=I.cast(e);return {f0,did,c1:I.inspect().casts-c0,sheet:s?.sig?.sheet,hp0:player.hp};});
 await waitGame(1.6);
 const h=await p.evaluate(()=>({hp:player.hp,hits:window.__STORYWORLD_BOSS_IDENTITY_R1346__.inspect().hits}));
 ok(a.did&&a.c1===1&&/^sm1464-(vibro-blade|dots-상대 초인)$/.test(a.sheet||''),'③ 상대 초인 팔뚝 진동 블레이드 시전(Dots S7 전용 시트가 오면 그 시트)',a);
 ok(h.hp<a.hp0,'③ 블레이드가 실제로 영웅을 벤다(체력 줄어듦)',[a.hp0,h.hp]);
 const dd0=await p.evaluate(()=>window.__STORYWORLD_MOB_DEATH_R462__?.inspect?.().stats?.dotsDeath||0);
 await p.evaluate(()=>{player.invincible=1e9;__TF.hp=0;killEnemy(__TF);});await waitGame(1.2);/* 실제 처치 길(killEnemy → 죽음 불꽃 → R462) */
 const dd=await p.evaluate(()=>({n:window.__STORYWORLD_MOB_DEATH_R462__?.inspect?.().stats?.dotsDeath||0,inRoom:room.enemies.includes(__TF)}));ok(dd.n>dd0&&!dd.inRoom,'③ 쓰러짐 = Dots F1 12칸(R1377 death_side, 옛 네모머리 그림 아님)',[dd0,dd]);
 const f=await p.evaluate(()=>(window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.inspect?.()||{finishers:-9}));ok(f.finishers===a.f0+1&&f.lastFinisher?.name==='상대 초인','③ 쓰러질 때 동력관 단검 마무리 한 번',f);
 await waitGame(1);const f2=await p.evaluate(()=>(window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.inspect?.()||{finishers:-9}).finishers);ok(f2===a.f0+1,'③ 경계: 마무리는 한 번만',f2);
 const g=await p.evaluate(()=>{const A=window.__STORYWORLD_SAMONG_R103__;const e=A.spawnMob(['u201','u201-e2'],{x:player.x+2,y:player.y},{boss:true,name:'검은 명령선',tag:'t1464g'});e.spawnState='active';window.__TG=e;return (window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.inspect?.()||{finishers:-9}).finishers;});
 await p.evaluate(()=>{__TG.hp=0;});await waitGame(1);const g2=await p.evaluate(()=>(window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.inspect?.()||{finishers:-9}).finishers);ok(g2===g,'③ 회귀: 다른 보스는 마무리 없음',[g,g2]);}
ok(errs.length===0,'페이지 오류 없음',errs.slice(0,3));
console.log(`R1464 browser: ${n-bad}/${n} 통과`);await b.close();process.exit(bad?1:0);
