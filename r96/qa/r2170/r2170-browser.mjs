// R2170 체력 구슬 옆 글자 겹침: '받는 피해 ×…' 와 '자아 회복도' 가 창 크기마다 서로, 그리고 이웃 글자와 겹치지 않는지 화면에서 잰다.
//  node r96/qa/r2170/r2170-browser.mjs   (SW_URL=…/m0/, SHOT=그림 폴더)
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/',SHOT=process.env.SHOT||'';let bad=0;const ok=(n,p,d)=>{if(!p)bad++;console.log(p?'ok  ':'FAIL',n,p?'':JSON.stringify(d));};
const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const MO=!!process.env.MOBILE;/* 휴대폰 가로 */const p=await (await b.newContext({viewport:MO?{width:844,height:390}:{width:960,height:540},...(MO?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{})})).newPage();p.setDefaultTimeout(120000);const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').click({timeout:180000});await p.waitForTimeout(800);await p.evaluate(()=>document.querySelector('#slotConfirmR73')?.click());
await p.waitForFunction(()=>started&&!loading);const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(()=>__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading);await skip();
await p.evaluate(()=>enterRegion('kair07',null,{layer:'STORY',restore:true}));await p.waitForFunction(()=>!loading&&zone==='kair07');await skip();
const read=()=>p.evaluate(()=>{
 const ink=el=>{const r=document.createRange();r.selectNodeContents(el);const a=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1);if(!a.length)return null;return{l:Math.min(...a.map(q=>q.left)),t:Math.min(...a.map(q=>q.top)),r:Math.max(...a.map(q=>q.right)),b:Math.max(...a.map(q=>q.bottom))};};
 const o={},band=document.getElementById('hpBandR1440');band.classList.remove('x2069off');band.style.setProperty('transition','none','important');
 const vis=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden';};
 o.band=vis(band)?ink(band):null;o.text=band.textContent;for(const id of ['r2100Chip','heroName','xpText'])o[id]=document.getElementById(id)?ink(document.getElementById(id)):null;
 document.querySelectorAll('#heroStats .r93-orb').forEach((e,i)=>{const r=e.getBoundingClientRect();o['orb'+i]={l:r.left,t:r.top,r:r.right,b:r.bottom};});
 document.querySelectorAll('.hotbar .skill,#r1141Narr,#noticeShelfR63R2>*,#mobileMapR74').forEach((e,i)=>{const r=e.getBoundingClientRect();if(vis(e)&&r.width>1)o['near:'+(e.id||e.className)+i]={l:r.left,t:r.top,r:r.right,b:r.bottom};});
 o.vw=innerWidth;o.vh=innerHeight;return o;});
const hit=(a,c)=>a&&c&&Math.min(a.r,c.r)-Math.max(a.l,c.l)>1&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>1;
// 이름이 가장 긴 영웅과 가장 넓은 배율 글자까지
for(const [w,h] of MO?[[844,390],[740,360]]:[[960,540],[1280,720],[1920,1080],[1100,600],[2560,1080]]){await p.setViewportSize({width:w,height:h});
 for(const [hero,ratio] of [['hwando',1],['gunner',.05],['hunter',.5]]){await p.evaluate(({hero,ratio})=>{player.hero=hero;player.personaHeroR1113=false;player.egoSovereignR1046=false;updateHUD();clearInterval(window.__k);window.__k=setInterval(()=>{player.hp=maxHP()*ratio;player.invincible=9;},30);},{hero,ratio}).catch(e=>errs.push(String(e)));await p.waitForTimeout(900);
  const o=await read(),n=`${w}x${h} ${hero} '${o.text}'`;ok(n+' 두 글자가 다 보인다',o.band&&o.r2100Chip,o);
  const over=Object.keys(o).filter(k=>k!=='band'&&o[k]&&typeof o[k]==='object'&&hit(o.band,o[k]));ok(n+' 받는 피해가 아무것과도 안 겹친다',!over.length,{over,band:o.band,...Object.fromEntries(over.map(k=>[k,o[k]]))});
  ok(n+' 화면 안에 있다',o.band&&o.band.l>=0&&o.band.r<=o.vw&&o.band.b<=o.vh&&o.band.t>=0,o.band);
  if(SHOT)await p.screenshot({path:`${SHOT}/${w}-${hero}.png`,...(MO?{}:{clip:{x:0,y:h-190,width:Math.min(w,560),height:190}})});}}
ok('페이지 오류 없음',!errs.length,errs.slice(0,3));await b.close();console.log(bad?`FAIL ${bad}`:'PASS');process.exit(bad?1:0);
