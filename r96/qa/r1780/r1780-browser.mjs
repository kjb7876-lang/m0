// R1780 브라우저 확인: 화면 버튼을 실제로 눌러 2D → 3D → 2D → 3D 로 몹 그림이 바뀌는지, 버튼이 다른 화면 요소를 가리지 않는지.
// 사용: SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1780/r1780-browser.mjs <out> pc|phone|portrait <zone>  (EXPECT=none: 고른 몹 5종에 3D 모델이 없는 방, 예 dist06)
import {chromium,boot,go,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const [,,OUT,KIND='pc',ZONE='ep1b03']=process.argv;fs.mkdirSync(OUT,{recursive:true});
const phone=KIND!=='pc',vp={pc:{width:1280,height:720},phone:{width:844,height:390},portrait:{width:390,height:844}}[KIND];
const b=await chromium.launch();let bad=0;const ck=(c,m)=>{console.log((c?'ok  ':'BAD ')+KIND+' '+m);if(!c)bad++;};
try{const nc=b.newContext.bind(b);
 b.newContext=async o=>{const c=await nc({...o,viewport:vp,...(phone?{hasTouch:true,isMobile:true}:{})});await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));return c;};
 const {p}=await boot(b,{vp,init:{'storyworld.r1396.mob3d':'off'/* R2920: 고른 적 없으면 3D 라, 이 검사는 2D 를 고른 사람에서 시작한다. 기본값은 r2920-browser.mjs */,'storyworld.r619.videopause':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r372.rootgate':'{"on":false}'}});
 const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await go(p,ZONE);await skip(p);
 for(let i=0;i<8;i++){const s=p.locator('#r880 button',{hasText:'건너뛰기'});if(await s.isVisible().catch(()=>false))await s.click().catch(()=>{});await p.waitForTimeout(400);await skip(p);}
 await p.evaluate(()=>{player.hp=player.maxHp=1e9;player.invincible=1e9;const seen=new Map();for(const e of room.enemies)if(e.hp>0&&!seen.has(e.name))seen.set(e.name,e);
  window.__R=[...seen.values()].slice(0,5);__R.forEach((e,i)=>{e.spawnState='active';e.hidden=false;e.hp=e.maxHp=1e8;e.engaged=true;e.__a=i/__R.length*Math.PI*2;});
  (function ctl(){for(const e of __R){e.speed=0;e.attackCooldown=e.cooldown=99;e.attack=null;e.x=player.x+Math.cos(e.__a)*2.6;e.y=player.y+Math.sin(e.__a)*2.6;}requestAnimationFrame(ctl);})();});
 const n3d=()=>p.evaluate(()=>{const s=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.scene;return s?s.children.filter(g=>g.visible!==false&&/^r\d+[a-z]?-mob3d:/.test(g.name||'')).length:-1;});
 const until=async(f,ms)=>{const t=Date.now();let v;do{v=await n3d();if(f(v))return [v,Date.now()-t];await p.waitForTimeout(150);}while(Date.now()-t<ms);return [v,-1];};
 const B=p.locator('#mob3dSwitchR1780');await p.waitForTimeout(1500);
 ck(await B.isVisible(),'버튼 보임');const pos0=await p.evaluate(()=>[player.x,player.y]);
 const over=await p.evaluate(()=>{const b=document.getElementById('mob3dSwitchR1780').getBoundingClientRect();const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
  const o=[...document.querySelectorAll('header button,header #regionName,#r313Bgm,#bossbar,#stage button,#navCompassR100,#touchActionsR100,#heroCard,#minipanel,#mobileMapR74,#r1141Narr')].filter(e=>{if(e.id==='mob3dSwitchR1780')return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&s.visibility!=='hidden'&&r.left<b.right-1&&r.right>b.left+1&&r.top<b.bottom-1&&r.bottom>b.top+1;}).map(e=>e.id||e.textContent);
  return {hit:!!hit?.closest('#mob3dSwitchR1780'),o,box:[b.left,b.top,b.right,b.bottom].map(Math.round)};});
 ck(over.hit,'버튼 가운데가 눌림 '+over.box);ck(!over.o.length,'다른 요소와 안 겹침 '+over.o);
 ck(await n3d()===0,'처음 3D 몹 0');if(!phone)await p.mouse.move(400,300);await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/${KIND}-1-2d.png`});
 const press=()=>phone?B.tap():B.click();
 const tip=()=>p.evaluate(()=>{const e=document.getElementById('mob3dTipR1780');return e&&!e.hidden?e.textContent:'';}),busy=()=>B.getAttribute('aria-busy');
 // 느린 연결 흉내: 모델 파일을 3초 늦게 보낸다
 await p.route(/\.glb/,async r=>{await new Promise(f=>setTimeout(f,3000));await r.continue();});
 await press();if(!phone)await p.mouse.move(400,300);await p.waitForTimeout(1200);ck((await busy())==='true'&&/불러오는 중/.test(await tip()),'받는 동안 표시: '+await tip());await p.screenshot({path:`${OUT}/${KIND}-2a-loading.png`});
 if(process.env.EXPECT==='none'){await p.waitForFunction(()=>document.getElementById('mob3dSwitchR1780').getAttribute('aria-busy')==='false',null,{timeout:20000});ck(await n3d()===0&&/모델이 없어요/.test(await tip()),'근처에 3D 모델이 없는 방 안내: '+await tip());await p.screenshot({path:`${OUT}/${KIND}-none.png`});await b.close();console.log(bad?'R1780 BROWSER none FAIL':'R1780 BROWSER none OK');process.exit(bad?1:0);}
 let [v,ms]=await until(x=>x>0,60000);ck(ms>=0,`한 번 → 3D 몹 ${v} (${ms}ms, 첫 내려받기 포함)`);await p.waitForFunction(()=>document.getElementById('mob3dSwitchR1780').getAttribute('aria-busy')==='false',null,{timeout:70000});ck(/3D로 바꿨/.test(await tip()),'다 뜬 뒤 안내: '+await tip());await p.screenshot({path:`${OUT}/${KIND}-2-3d.png`});await p.waitForTimeout(2500);const full=await n3d();
 await press();[v,ms]=await until(x=>x===0,8000);ck(ms>=0,`두 번 → 2D (${ms}ms)`);await p.waitForTimeout(800);await p.screenshot({path:`${OUT}/${KIND}-3-2d.png`});
 await press();[v,ms]=await until(x=>x>=full,8000);ck(ms>=0,`세 번 → 다시 3D ${v}/${full} (${ms}ms)`);
 for(let i=0;i<6;i++)await press();ck((await B.getAttribute('aria-pressed'))==='true','연타 6번 뒤 표시 3D');[v,ms]=await until(x=>x>=full,8000);ck(ms>=0,'연타 뒤 화면도 3D');
 const auto0=await p.evaluate(()=>auto);await p.keyboard.press('Space');ck((await B.getAttribute('aria-pressed'))==='true','스페이스가 버튼을 다시 누르지 않음');
 const pos1=await p.evaluate(()=>[player.x,player.y]);console.log('info',KIND,'영웅 이동',Math.hypot(pos1[0]-pos0[0],pos1[1]-pos0[1]).toFixed(2),'auto',auto0);
 await p.evaluate(()=>showSettings());await p.waitForTimeout(900);ck(await p.evaluate(()=>document.getElementById('mob3dMasterR1396Toggle')?.checked)===true,'설정 칸도 3D');
 await p.evaluate(()=>{const e=document.getElementById('mob3dMasterR1396Toggle');e.click();});await p.waitForTimeout(400);ck((await B.getAttribute('aria-pressed'))==='false','설정 칸을 끄면 버튼도 2D');
 ck(!errs.length,'오류 0 '+errs.slice(0,2));
}catch(e){bad++;console.log('ERR',String(e).slice(0,300));}finally{await b.close();}
console.log(bad?`R1780 BROWSER ${KIND} FAIL ${bad}`:`R1780 BROWSER ${KIND} OK`);process.exit(bad?1:0);
