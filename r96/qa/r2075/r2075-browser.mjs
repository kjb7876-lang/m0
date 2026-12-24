// R2075 헤드리스 브라우저 확인: 둘째 묶음 심사(8.39)가 권한 다섯 가지 — 이름 카드와 알림, 불러오는 그림의 위쪽, 명조, 휴대폰 단추, 서사 창 밑 안내.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=process.env.SHOT||'';let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c||d===undefined?'':JSON.stringify(d).slice(0,420));};
const b=await chromium.launch(),SER=/^"?Nanum Myeongjo/;
const only=(process.argv[2]||'pc,land').split(',');await Promise.all([['pc',960,540,0],['land',844,390,1]].filter(x=>only.includes(x[0])).map(async([k,W,H,touch])=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!touch,isMobile:!!touch}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 const shot=n=>SHOT?p.screenshot({path:`${SHOT}/${k}-${n}.jpg`,type:'jpeg',quality:88}):0;
 await p.goto(URL,{waitUntil:'commit'});await p.locator('#campaignNew54').waitFor({state:'attached',timeout:120000});await p.waitForFunction(()=>document.readyState==='complete');
 await p.evaluate(()=>{window.__op=e=>{let v=e&&e.getClientRects().length?1:0;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.visibility==='hidden'&&x===e||s.display==='none')return 0;v*=+s.opacity;}return v;};
  document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});await p.waitForFunction(()=>started&&!loading&&room?.id==='hub',null,{timeout:120000});
 await p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);progress.STORY.hub=progress.STORY.dist00=true;
  // 불러오는 화면 그림의 윗변이 화면 위로 밀려나 있나(장면마다 기록) · 문 이름표를 어떤 글꼴로 쓰나
  window.__art=[];(function f(){const e=document.querySelector('#panel .x-bg>.x-art'),q=document.getElementById('panel');if(e&&loading){const r=e.getBoundingClientRect(),g=e.parentElement.getBoundingClientRect(),m=getComputedStyle(e).backgroundPositionY;if(r.width)__art.push([Math.round(r.top-g.top),m,Math.round(r.width/g.width*100)/100]);}requestAnimationFrame(f);})();
  window.__lab=[];const base=drawExits;drawExits=function(...a){const f=ctx.fillText,own=Object.prototype.hasOwnProperty.call(ctx,'fillText');ctx.fillText=function(s){if(/ · /.test(s))__lab.push([String(s),ctx.font]);return f.apply(this,arguments);};try{return base.apply(this,a);}finally{if(own)ctx.fillText=f;else delete ctx.fillText;}};
  enterRegion('dist01','dist00');window.__c=setInterval(()=>{document.getElementById('r71DifficultyConfirm')?.click();if(room.id==='hub'&&!loading&&!modal)enterRegion('dist01','dist00');},400);});
 // ① 이름 카드가 떠 있는 동안 온 알림은 카드가 진 뒤에 읽힌다
 await p.waitForFunction(()=>!loading&&!modal&&room.id==='dist01'&&document.querySelector('#banner.x-on'),null,{timeout:45000}).catch(async()=>console.log(k,'카드 못 봄',await p.evaluate(()=>JSON.stringify({loading,modal,z:room?.id,q:document.getElementById('panel').className,h:window.__STORYWORLD_FIRST_HUD_R2069__?.inspect()}))));
 const r1=await p.evaluate(async()=>{clearInterval(__c);for(const e of room.enemies)if(!e.boss)e.hp=0;toast('자동 스킬레벨업 · 시험',2.5);const t0=time,B=document.getElementById('banner'),T=document.getElementById('toast');let both=0,after=0,seen='',f=0;
  await new Promise(res=>{const lim=performance.now()+60000;(function g(){f++;const card=+getComputedStyle(B).opacity,o=__op(T)*(T.textContent.trim()?1:0);if(card>.3&&o>.3)both++;if(!B.classList.contains('x-on')&&card<.3&&o>.6){if(!seen)seen=T.textContent,after=time;}if(seen&&!T.textContent.trim()||performance.now()>lim)return res();requestAnimationFrame(g);})();});return {both,seen,stay:Math.round((time-after)*10)/10,f,t:time-t0};});
 ok(r1.both===0,k+' 이름 카드와 알림 글이 함께 보이는 때가 없음',r1);ok(/시험/.test(r1.seen)&&r1.stay>=1.5,k+' 카드가 진 뒤 알림을 1.5초 넘게 읽을 수 있음',r1);
 // ② 불러오는 그림
 const art=await p.evaluate(()=>__art);ok(art.length>0&&art.every(a=>a[0]>=-2&&a[0]<=2&&/^0(%|px)?$/.test(a[1])),k+' 불러오는 그림의 맨 위가 잘리지 않음',[art.length,art[0],art.at(-1)]);ok(art.length>0&&art.every(a=>a[2]>=1),k+' 그림이 화면을 비우지 않고 채움',art[0]);
 // ③ 명조
 await p.evaluate(()=>{window.__o=[player.x,player.y];player.x=__o[0]+7;});await p.waitForTimeout(700);await p.evaluate(()=>{player.x=__o[0];player.y=__o[1];__lab.length=0;});await p.waitForFunction(()=>__lab.length>0,null,{timeout:30000}).catch(()=>{});
 const lab=await p.evaluate(()=>__lab.slice(0,4));ok(lab.length>0&&lab.every(x=>/Nanum Myeongjo/.test(x[1])&&/(1[1-9])px/.test(x[1])),k+' 문 이름표가 명조(11px 이상)',lab);
 const nar=await p.evaluate(()=>{const e=document.getElementById('r1141Narr');if(!e)return null;return ['.n','.t'].map(s=>getComputedStyle(e.querySelector(s)).fontFamily);});ok(nar&&nar.every(x=>SER.test(x)),k+' 음악 쪽지가 명조',nar);const hf=await p.evaluate(()=>['hint','toast'].map(i=>getComputedStyle(document.getElementById(i)).fontFamily));ok(hf.every(x=>SER.test(x)),k+' 안내 줄과 알림이 명조',hf);
 await shot('field');
 if(touch){// ④ 휴대폰 오른쪽 위 단추 둘
  /* 자동 검사 브라우저에서는 R1396 이 단추를 안 만든다 → 고른 적 있는 사람처럼 켠다 */await p.evaluate(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__?.set(false));await p.waitForFunction(()=>document.getElementById('mob3dSwitchR1780'),null,{timeout:20000}).catch(()=>{});const g=await p.evaluate(()=>['mobileSettingsR63','mob3dSwitchR1780'].map(i=>{const e=document.getElementById(i),s=getComputedStyle(e),r=e.getBoundingClientRect();return {i,bg:s.backgroundColor,bc:s.borderColor,w:r.width,h:r.height};}));
  const warm=s=>{const [r,,b]=s.match(/[\d.]+/g).map(Number);return r>=b;};ok(g.every(x=>warm(x.bg)&&warm(x.bc)),k+' 톱니·2D/3D 단추가 푸른 상자가 아님',g);ok(g[0].w>=44&&g[0].h>=44,k+' 톱니 단추 누르는 크기 44px 그대로',g[0]);
  await p.waitForFunction(()=>document.querySelector('#navCompassR100 .guideR101'),null,{timeout:20000}).catch(()=>{});const nav=await p.evaluate(()=>!document.querySelector('#navCompassR100 .guideR101')?'없음':getComputedStyle(document.querySelector('#navCompassR100 .guideR101'),'::after').fontFamily+'|'+getComputedStyle(document.querySelector('#navCompassR100 .dist')).fontFamily);ok(nav.split('|').every(x=>SER.test(x)),k+' 나침반 글이 모두 명조',nav);}
 // ⑤ 서사 창이 떠 있으면 밑의 안내 줄이 비치지 않고, 닫으면 돌아온다
 await p.evaluate(()=>{let e=document.getElementById('mob3dTipR1780');if(!e){e=document.createElement('div');e.id='mob3dTipR1780';e.textContent='시험';document.getElementById('stage').appendChild(e);}e.hidden=false;window.__tip=e;});const tip=()=>p.evaluate(async()=>{__tip.hidden=false;await new Promise(r=>setTimeout(r,500));__tip.hidden=false;return [__op(__tip),getComputedStyle(__tip).fontFamily,getComputedStyle(__tip).backgroundColor];});let q=await tip();ok(q[0]>.9&&SER.test(q[1]),k+' 2D/3D 말풍선은 평소에 보이고 명조',q);
 await p.evaluate(()=>document.body.classList.add('x2069name'));q=await tip();await p.evaluate(()=>document.body.classList.remove('x2069name'));ok(q[0]<.05,k+' 이름 카드가 떠 있는 동안 말풍선은 물러남',q);
 await p.evaluate(()=>{toast('첫 기억은 악마화 나무의 정원입니다. 지도에서 출구의 연결을 확인하세요.',6);playScenes(nextScenes(regionById.dist00,'pre'),()=>{});});await p.waitForTimeout(1500);
 const u=await p.evaluate(()=>({doc:document.getElementById('panel').className,h:__op(document.getElementById('hint')),t:__op(document.getElementById('toast'))}));await shot('note');ok(/r255-doc/.test(u.doc)&&u.h<.05&&u.t<.05,k+' 서사 창 밑에 안내 글이 비치지 않음',u);
 q=await tip();ok(q[0]<.05,k+' 서사 창 뒤로 말풍선이 삐져나오지 않음',q);
 await p.evaluate(()=>{for(let i=0;i<9&&storyScene;i++)advanceScene();if(modal)closePanel(true);toast('돌아온 글',4);});await p.waitForTimeout(900);const v=await p.evaluate(()=>__op(document.getElementById('toast')));ok(v>.6,k+' 창을 닫으면 알림이 다시 보임',v);
 ok(!errs.length,k+' 오류 없음',errs);await c.close();}));
await b.close();console.log(`R2075 browser ${n-bad}/${n}`);process.exit(bad?1:0);
