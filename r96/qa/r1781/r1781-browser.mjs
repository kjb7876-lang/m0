// R1781 무한생존 3D 실제 흐름(헤드리스 소프트웨어 렌더링 — 실기기 GPU·손맛은 미검증):
//  무한생존 시작 → 물결 → 화면 버튼으로 3D·2D 전환 → 이야기의 문(동쪽) 일기토도 버튼대로 3D(R3660) → 본진으로 돌아오면 다시 3D → 무한의 탑은 버튼이 2D 여도 3D.
//  쓰기: SW_URL=… node r1781-browser.mjs <그림 폴더> pc|phone [본진 단계] [동쪽 보스 순번]
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const [,,OUT,KIND='pc',STAGE='1',EAST='1',ONLY='']=process.argv,URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',phone=KIND!=='pc';fs.mkdirSync(OUT,{recursive:true});
let bad=0,n=0;const ck=(c,m)=>{n++;console.log((c?'ok  ':'BAD ')+KIND+' '+m);if(!c)bad++;};
const b=await chromium.launch(),ctx=await b.newContext({viewport:phone?{width:844,height:390}:{width:1280,height:720},...(phone?{hasTouch:true,isMobile:true}:{})});
await ctx.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});for(const [k,v] of Object.entries({'storyworld.r790.npc':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r619.videopause':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}','storyworld.r1780.seen':'1','storyworld.r1487.towerView':'quarter'}))localStorage.setItem(k,v);});
const p=await ctx.newPage(),errs=[],A=(f,a)=>p.evaluate(f,a);p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const shot=async(name,clip)=>p.screenshot({path:`${OUT}/${KIND}-${name}.jpg`,type:'jpeg',quality:92,...(clip?{clip}:{})});
const ready=()=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!W.state()?.busy;},null,{timeout:150000,polling:200});
// 게임 시간을 직접 굴린다(헤드리스는 화면이 느려 실제 시간으로 기다리면 물결이 안 찬다)
const run=(secs,at)=>A(async([secs,at])=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<40000){document.getElementById('r600Pick0')?.click();if(Z.narr().playing)Z.skipNarration();try{Z.qaCoreHp(1e9);}catch(_){}if(at){const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,s=W.pure.portalSpot(room.survivalR600.arena,at);if(W.state().busy)break;player.x=s.x;player.y=s.y;}player.hp=maxHP();player.invincible=1e9;tick(1/30);if(++k%6===0)await new Promise(r=>setTimeout(r,0));}},[secs,at]);
// 화면에 선 3D 몸 수와, 아직 2D 로 그려지는 살아 있는 몹(이름) — 3D 모델이 있는 몹이 2D 로 남으면 잡는다
const look=()=>A(()=>{const sc=window.__STORYWORLD_PHASE1__.controller.state.three.scene,D=window.__STORYWORLD_MOB_DIM_R1385__,ids=new Set();for(const o of sc.children){const m=/^r\d+[a-z]?-mob3d:(.*)$/.exec(o.name||'');if(m&&o.visible)ids.add(m[1]);}
 const live=room.enemies.filter(e=>e.hp>0),MO=['MOB3D_R1316','MOB3D_R1317','MOB3D_R1322','BOSS3D_R1322C','MOB3D_R1329','MOB3D_R1330','BALROG3D_R1338','MOB3D_R1343','MOB3D_R1382','MOB3D_R1410'],tag=k=>k.replace(/.*_R/,'r').toLowerCase();
 const left={};for(const e of live){if(ids.has(e.id))continue;/* 화면 밖(여유 40px)이라 그리지 않는 몹은 세지 않는다 */const P=window.__STORYWORLD_PHASE1__.controller.state.three.projection,q=P.worldToScreen(e.x,e.y,.5),W=P.width||innerWidth,H=P.height||innerHeight;if(!(q.x>-40&&q.x<W+40&&q.y>-40&&q.y<H+40))continue;for(const k of MO){const kid=window['__STORYWORLD_'+k+'__']?.kindOf?.(e.id);if(kid&&D.decide(tag(k),kid)==='3d')left[e.name]=(left[e.name]||0)+1;}}
 return {n3:ids.size,live:live.length,left,names:[...new Set(live.map(e=>e.name))],room:room.id};});
const until=async(f,ms)=>{const t=Date.now();let v;do{v=await look();if(f(v))return {...v,ms:Date.now()-t};await p.waitForTimeout(250);}while(Date.now()-t<ms);return {...v,ms:-1};};
const B=p.locator('#mob3dSwitchR1780'),press=()=>phone?B.tap():B.click(),side=()=>B.getAttribute('aria-pressed').then(v=>v==='true'?'3D':'2D'),tip=()=>A(()=>{const e=document.getElementById('mob3dTipR1780');return e&&!e.hidden?e.textContent:'';});
try{
 await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
 await A(async i=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;await Z.start('hwando','normal');if(+i)await Z.qaGo(+i);},STAGE);await ready();
 await A(()=>{auto=false;guide=false;setInterval(()=>{try{document.getElementById('r600Pick0')?.click();const Z=window.__STORYWORLD_SURVIVAL_R600__;Z.qaCoreHp(1e9);player.hp=maxHP();player.invincible=1e9;}catch(_){}},200);});
 let v;if(ONLY!=='tower'){// ONLY=tower 면 탑만 다시 본다
 await run(14);v=await look();ck(v.live>=12,`물결: 살아 있는 몹 ${v.live} (${v.room} ${v.names.join(', ')})`);ck(v.n3===0&&await side()==='2D','처음은 모두 2D');await p.waitForTimeout(600);await shot('1-survival-2d');
 if(phone){const R=await A(()=>['settingsBtn','mob3dSwitchR1780','r1124TouchHomeBtn'].map(id=>{const e=document.getElementById(id),r=e&&e.offsetParent!==null?e.getBoundingClientRect():null;return r&&r.width?[id,r.left,r.top,r.right,r.bottom].map(v=>typeof v==='number'?Math.round(v*10)/10:v):null;})),B2=R[1],hit=R.filter((r,i)=>i!==1&&r&&r[1]<B2[3]&&r[3]>B2[1]&&r[2]<B2[4]+2&&r[4]+2>B2[2]);ck(!!R[2]&&B2[4]-B2[2]>=44&&!hit.length,'버튼이 본진 버튼과 2px 넘게 떨어짐 '+JSON.stringify(R));}
 if(ONLY==='layout')throw 'LAYOUT_ONLY';
 await press();v=await until(q=>q.n3>0&&!Object.keys(q.left).length,60000);ck(v.ms>=0,`버튼 한 번 → 3D ${v.n3}/${v.live}, 모델이 있는데 2D 로 남은 몹 ${JSON.stringify(v.left)} (${v.ms}ms)`);await p.waitForTimeout(600);await shot('2-survival-3d');
 await run(6);v=await until(q=>!Object.keys(q.left).length,20000);ck(v.ms>=0,`물결이 이어져도 화면 안 몹은 모두 3D ${v.n3}/${v.live}, 2D 로 남은 몹 ${JSON.stringify(v.left)}`);await shot('3-survival-3d-more');
 await press();v=await until(q=>q.n3===0,8000);ck(v.ms>=0&&await side()==='2D',`다시 누르면 2D (${v.ms}ms)`);await press();
 // 이야기의 문
 await A(i=>{const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;W.qa.chain(+i,0,0);W.qa.done(7*(2+ +i));},EAST);await run(.4);await run(4,'E');await p.waitForFunction(()=>room?.survivalR600?.duelR1430===true,null,{timeout:120000,polling:200});await ready();await run(2);await p.waitForTimeout(3000);
 v=await until(q=>q.n3>0,60000);ck(v.live>=1&&v.ms>=0,`이야기의 문(버튼 3D): 보스 ${v.names.join(', ')} 3D ${v.n3}`);ck(await side()==='3D','이야기의 문: 버튼 표시도 3D');
 await shot('4-story-door-3d');await press();v=await until(q=>q.n3===0,8000);ck(v.ms>=0&&await side()==='2D','누르면 2D');await press();
 await A(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.qa.leave());await run(1);await p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200});await ready();await run(8);
 v=await until(q=>q.n3>0&&!Object.keys(q.left).length,30000);ck(v.ms>=0&&await side()==='3D',`본진으로 돌아오면 다시 3D ${v.n3}/${v.live}`);
 await press();}
 // 무한의 탑: 버튼을 2D 로 두고 들어가도 3D
 ck(await side()==='2D','버튼 2D');await run(4,'N');/* 실제처럼 북쪽 포탈에 선다 */await p.waitForFunction(()=>room?.towerR1431===true&&!loading,null,{timeout:150000,polling:200});
 v=await until(q=>q.n3>0,60000);ck(v.ms>=0,`무한의 탑(버튼 2D): 보스 ${v.names.join(', ')} 3D`);await p.waitForTimeout(3000);ck(!await A(()=>[...document.querySelectorAll('button')].some(q=>/건너뛰기/.test(q.textContent)&&q.offsetParent!==null)),'탑에서 이야기 회상 컷신이 뜨지 않음');await shot('5-tower-3d');
 ck(!errs.length,'오류 0 '+errs.slice(0,3).join(' | '));
}catch(e){if(e!=='LAYOUT_ONLY'){bad++;}console.log('ERR',String(e).slice(0,400));await shot('err').catch(()=>{});}finally{await b.close();}
console.log(`R1781 BROWSER ${KIND} ${bad?'FAIL '+bad:'OK'} (${n})`);process.exit(bad?1:0);
