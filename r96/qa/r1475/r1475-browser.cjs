// R1475 헤드리스 확인: 빌드 결과(정적 서버 4396)에서 기본값·간이설정 단추·세부 슬라이더·저장값 이관. GPU·실기기 미검증.
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const MOB=process.argv[2]==='mobile';const p=await (await b.newContext(MOB?{...devices['Pixel 7']}:{viewport:{width:1280,height:720},deviceScaleFactor:1})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e)));const U=process.env.SW_URL||'http://127.0.0.1:4396/';
await p.goto(U,{waitUntil:'load',timeout:120000});await p.waitForTimeout(8000);
const st=()=>p.evaluate(()=>{const A=window.__STORYWORLD_HIT_TRANSLUCENT_R1271__,i=document.getElementById('hitAlphaR1271'),row=document.getElementById('hitAlphaQuickR1475');
 return {level:A&&A.level(),slider:i&&i.value,quick:row&&[...row.querySelectorAll('button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')),host:row&&row.parentNode&&row.parentNode.id,stored:localStorage.getItem('storyworld.r1271.hitAlpha'),r1369:window.__STORYWORLD_FX_ALPHA_R1369__&&window.__STORYWORLD_FX_ALPHA_R1369__.active()};});
await p.evaluate(()=>showSettings());await p.waitForTimeout(800);console.log(MOB?'휴대폰':'PC','기본',JSON.stringify(await st()));
await p.evaluate(()=>document.getElementById('hitAlphaQuickR1475').scrollIntoView({block:'center'}));await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/settings-quick'+(MOB?'-mobile':'')+'.png'});
await p.evaluate(()=>document.querySelector('#hitAlphaQuickR1475 button[data-level="0.333"]').click());console.log('33.3 누름',JSON.stringify(await st()));
await p.evaluate(()=>document.querySelector('#hitAlphaQuickR1475 button[data-level="0.777"]').click());console.log('77.7 누름',JSON.stringify(await st()));
await p.evaluate(()=>localStorage.setItem('storyworld.r1271.hitAlpha',JSON.stringify({level:.4,cut1297:true})));await p.reload({waitUntil:'load'});await p.waitForTimeout(6000);
console.log('예전 기본 .4 저장 뒤',JSON.stringify(await st()));
await p.evaluate(()=>localStorage.setItem('storyworld.r1271.hitAlpha',JSON.stringify({level:.5,cut1297:true})));await p.reload({waitUntil:'load'});await p.waitForTimeout(6000);
console.log('사용자 .5 저장 뒤',JSON.stringify(await st()));console.log('pageerror',errs.slice(0,3));await b.close();})();
