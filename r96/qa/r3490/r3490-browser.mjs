// R3490 헤드리스 화면 확인: 사람 브라우저처럼(webdriver=false) 띄워 2D 를 골라 둔 사람에게 3D 몹이 나오고 버튼·설정 줄이 안 보이는지. 되돌리기 열쇠를 넣으면 예전 화면(대조).
//  쓰기: SW_URL=http://127.0.0.1:4425/m0/ NODE_PATH=$(npm root -g) node r3490-browser.mjs [찍을 폴더]   GPU·실기기·사람 플레이 검증은 아니다.
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4425/m0/',OUT=process.argv[2]||'';let bad=0;const ok=(c,m,d)=>{if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(d===undefined?'':' '+JSON.stringify(d)));};
async function run(tag,extra,vp,phone){const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});try{
 const ctx=await b.newContext({viewport:vp,hasTouch:phone,isMobile:phone});await ctx.addInitScript(x=>{setInterval(()=>{for(const q of document.querySelectorAll('button'))if(/^\s*건너뛰기/.test(q.textContent)&&q.offsetParent)q.click();},300);Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});localStorage.setItem('storyworld.r1396.mob3d','off');localStorage.setItem('storyworld.r790.npc','{"on":false}');for(const [k,v] of Object.entries(x))localStorage.setItem(k,v);},extra);
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await p.goto(URL,{timeout:200000});await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{enterRegion('dist06',null,{layer:'STORY',restore:true});});await p.waitForFunction(()=>!loading&&room?.id==='dist06',null,{timeout:150000});await skip();
 await p.evaluate(()=>{const P=room.enemies.filter(e=>!e.boss&&!/^중간보스/.test(e.name)).slice(0,3);P.forEach((e,i)=>{for(let k=0;k<24;k++){const a=(i*8+k)*Math.PI/12,x=player.x+Math.cos(a)*2.4,y=player.y+Math.sin(a)*2.4;if(!blocked(x,y,.5)){Object.assign(e,{x,y,homeX:x,homeY:y});break;}}Object.assign(e,{spawnState:'active',visible:true,hp:1e7,maxHp:1e7,speed:0,cd:1e9});});player.hp=9e8;player.invincible=1e9;});
 let q={};for(let i=0;i<14;i++){await p.waitForTimeout(1500);q=await p.evaluate(()=>{const seen=id=>{const e=document.getElementById(id);return !!e&&e.getClientRects().length>0;};return {on:__STORYWORLD_MOB3D_MASTER_R1396__.on(),shown:__STORYWORLD_MOB3D_R1410__.inspect().shown,button:seen('mob3dSwitchR1780'),tip:seen('mob3dTipR1780')};});if(q.shown>2&&i>4||!q.on&&i>4)break;}
 if(OUT)await p.screenshot({path:`${OUT}/${tag}.png`});
 await p.evaluate(()=>showSettings());await p.waitForTimeout(700);q.row=await p.evaluate(()=>{const e=document.getElementById('mob3dMasterR1396Row');return {made:!!e,seen:!!e&&e.getClientRects().length>0};});q.errs=errs;return q;}finally{await b.close();}}
const PC={width:1280,height:720},PH={width:844,height:390};
// 소프트웨어 렌더링은 셋을 같이 띄우면 느려서 하나씩
const a=await run('pc',{},PC,false),c=await run('phone',{},PH,true),d=await run('back',{'storyworld.r3490.pick2d':'on'},PC,false);
for(const [t,q] of [['PC',a],['휴대폰 크기',c]]){ok(q.on&&q.shown>0,t+' 2D 를 골라 둔 사람도 3D 몹',q);ok(!q.button&&!q.tip,t+' 버튼·말풍선 안 보임');ok(!q.row.seen,t+' 설정 줄 안 보임');ok(!q.errs.length,t+' 오류 없음');}
ok(!d.on&&d.button&&d.row.made&&d.row.seen,'대조: 되돌리기 열쇠를 넣으면 버튼·설정 줄·2D 선택이 돌아옴',d);process.exit(bad?1:0);
