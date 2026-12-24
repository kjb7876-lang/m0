// R2074 헤드리스 브라우저 확인: 둘째 지역에 들어선 순간과 떠났다 돌아왔을 때, 문 이름표와 아래 안내 줄.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=process.env.SHOT||'';let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,400));};
const b=await chromium.launch();await Promise.all([['pc',960,540,0],['land',844,390,1]].map(async([k,W,H,touch])=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!touch,isMobile:!!touch}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL,{waitUntil:'commit'});await p.locator('#campaignNew54').waitFor({state:'attached',timeout:120000});await p.waitForFunction(()=>document.readyState==='complete');
 await p.evaluate(()=>{document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});await p.waitForFunction(()=>started&&!loading&&room?.id==='hub',null,{timeout:120000});
 await p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);progress.STORY.hub=progress.STORY.dist00=true;
  // 실제로 캔버스에 쓴 글(한 번 그릴 때마다)
  const base=drawExits;drawExits=function(...a){const f=ctx.fillText,own=Object.prototype.hasOwnProperty.call(ctx,'fillText'),t=[];ctx.fillText=function(s){t.push(String(s));return f.apply(this,arguments);};try{return base.apply(this,a);}finally{if(own)ctx.fillText=f;else delete ctx.fillText;window.__t=t;window.__n=(window.__n||0)+1;}};
  enterRegion('dist01','dist00');window.__c=setInterval(()=>document.getElementById('r71DifficultyConfirm')?.click(),300);});
 await p.waitForFunction(()=>!loading&&!modal&&room.id==='dist01'&&!document.getElementById('r1138Curtain'),null,{timeout:120000});await p.evaluate(()=>{clearInterval(window.__c);for(const e of room.enemies)if(!e.boss)e.hp=0;});
 /* 이름 카드가 떠 있는 동안에는 아래 띠가 통째로 물러나 있다(R2069) → 걷힌 뒤부터 잰다 */await p.waitForFunction(()=>time>3.4&&!document.body.classList.contains('x2069card'),null,{timeout:90000});
 const see=async()=>{const m=await p.evaluate(()=>window.__n);await p.waitForFunction(m=>window.__n>m+3,m,{timeout:60000});return p.evaluate(()=>{updateHUD();const h=document.getElementById('hint');return new Promise(r=>setTimeout(()=>r({t:window.__t,hint:h.textContent,vis:getComputedStyle(h).visibility!=='hidden'&&!!h.getBoundingClientRect().width,at:[player.x,player.y]}),200));});};
 let s=await see();const pre=t=>t.some(x=>/^이전 시작점/.test(x));if(SHOT)await p.screenshot({path:`${SHOT}/${k}-step.jpg`,type:'jpeg',quality:88});
 ok(!pre(s.t)&&!s.t.some(x=>/이동$/.test(x)),k+' 막 들어서면 되돌아가는 문 이름표가 없음',s);ok(!(s.vis&&/^포탈/.test(s.hint)),k+' 아래 안내 줄도 되돌아가라고 하지 않음',s);
 await p.evaluate(()=>{window.__o=[player.x,player.y];for(let r=6;r<9;r+=.5)for(let a=0;a<6.28;a+=.3){const x=__o[0]+Math.cos(a)*r,y=__o[1]+Math.sin(a)*r;if(!blocked(x,y)){player.x=x;player.y=y;return;}}});s=await see();
 if(k==='pc')ok(!(s.vis&&/^방향키/.test(s.hint)),k+' 단추에 적힌 키를 되풀이하는 줄이 없음',s);else ok(s.vis&&/탭해 이동/.test(s.hint),k+' 휴대폰 조작 안내는 그대로',s);
 await p.evaluate(()=>{player.x=__o[0];player.y=__o[1];});s=await see();ok(pre(s.t)&&s.t.some(x=>/이동$/.test(x)),k+' 떠났다 돌아오면 이름표와 누르기 글이 보임',s);ok(s.vis&&/^포탈|이동/.test(s.hint),k+' 안내 줄도 보임',s);ok(!errs.length,k+' 화면 오류 0',errs);await c.close();}));
await b.close();console.log(`R2074 browser ${n-bad}/${n}`);process.exit(bad?1:0);
