// R1528 브라우저 검사(헤드리스 배치 측정): 기억 조각·쪽지 창에서 제목이 여러 줄이어도 닫기·넘기기 단추가 창 안에 다 보이고, 글 칸과 겹치지 않는다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/)
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,c?'':JSON.stringify(x));if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await (await b.newContext({viewport:{width:960,height:540}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto(process.env.SW_URL||'http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
await p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);tick=()=>{};});// 배치만 잰다: 게임은 세운다
const S='육중한 문 안쪽의 암흑 한가운데에는 기괴할 정도로 긴 식탁 하나가 놓여 있었다. ';
for(const [w,h] of [[960,540],[844,390],[1280,720],[390,844]])for(const [name,title,text] of [['긴 제목·긴 글','S-07. 페르소나 — 내 얼굴을 쓴 자 · 손님 자리 하나뿐인 식탁',S.repeat(12)],['짧은 글','쪽지','짧은 글이다.']]){
 await p.setViewportSize({width:w,height:h});await p.waitForTimeout(700);
 const r=await p.evaluate(({title,text})=>{const A=window.__STORYWORLD_STORY_COLLECT_R177__;const el0=document.getElementById('r177Doc');if(el0&&!el0.hidden){for(let i=0;i<30&&!el0.hidden;i++)(el0.querySelector('[data-r182="close"]')||el0).click();}
  A.show({form:'shard',title,narr:'환도의 기억',text,id:'t'+Math.random()},{force:true});const el=document.getElementById('r177Doc');if(!el||el.hidden)return null;const R=q=>{const r=q.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round);};
  return {doc:R(el),foot:R(el.querySelector('.foot')),btn:[...el.querySelectorAll('.foot button')].filter(x=>!x.hidden).map(R),pg:R(el.querySelector('.pg')),pgScroll:el.querySelector('.pg').scrollHeight,pgH:el.querySelector('.pg').clientHeight};},{title,text});
 const t=`${w}×${h} ${name}`;if(!r){ok(t+' 창이 뜸',false,r);continue;}
 ok(t+' 단추가 창 안에 보임',r.btn.length>0&&r.btn.every(q=>q[3]<=r.doc[3]&&q[1]>=r.doc[1])&&r.doc[3]<=h,r);ok(t+' 글 칸이 단추를 덮지 않고 읽을 높이가 있음',r.pg[3]<=r.foot[1]+1&&r.pgH>=Math.min(48,r.pgScroll),r);}
ok('페이지 오류 0',errs.length===0,errs);console.log(fail?'RESULT FAIL '+fail:'RESULT PASS');await b.close();process.exitCode=fail?1:0;
