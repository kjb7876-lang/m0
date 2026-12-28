// 꺼짐 알림(R3316)이 첫 화면 단추를 가리지 않고 두 줄로 나오는지 잰다. SW_URL=…/m0/ [SHOT=폴더] node note-place.mjs
import {createRequire} from 'node:module';const {chromium,devices}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch(),{defaultBrowserType,...d}=devices['iPhone 13 Mini'];let bad=0;
const one=async([w,h])=>{const c=await b.newContext({...d,viewport:{width:w,height:h},screen:{width:w,height:h}}),p=await c.newPage();
 await p.addInitScript(()=>localStorage.setItem('storyworld.r3316.trail',JSON.stringify({step:'enter',where:'악마화 나무의 정원',hero:'기억사수'})));
 await p.goto(process.env.SW_URL);await p.locator('#campaignNew54').waitFor({timeout:120000});await p.locator('#crashNoteR3316').waitFor({timeout:60000});
 const r=await p.evaluate(()=>{const n=document.querySelector('#crashNoteR3316'),a=n.getBoundingClientRect(),hit=[];n.style.visibility='hidden';/* 첫 화면 뒤에 숨은 전투 단추는 빼고 실제로 눌리는 것만 */
  for(const e of document.querySelectorAll('button,a,[role=button]')){const q=e.getBoundingClientRect(),s=getComputedStyle(e);if(!q.width||!q.height||s.visibility==='hidden'||s.display==='none')continue;const top=document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2);if(!top||!(e===top||e.contains(top)))continue;
   if(q.left<a.right&&q.right>a.left&&q.top<a.bottom&&q.bottom>a.top){const t=document.createRange();t.selectNodeContents(e);const g=t.getBoundingClientRect();hit.push({id:e.id||e.textContent.trim().slice(0,12),글자겹침:g.left<a.right&&g.right>a.left&&g.top<a.bottom&&g.bottom>a.top});}}
  n.style.visibility='';const cs=getComputedStyle(n);return {box:[a.left,a.top,a.right,a.bottom].map(Math.round),lines:Math.round((a.height-parseFloat(cs.paddingTop)*2-2)/parseFloat(cs.lineHeight)),hit};});
 const ok=!r.hit.length&&r.lines===2;if(!ok)bad++;console.log(ok?'PASS':'FAIL',w+'x'+h,JSON.stringify(r));
 if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/note-${w}x${h}.png`});await c.close();};
for(const s of [[812,331],[800,360],[667,375],[375,629],[375,553],[360,640]])await one(s);
await b.close();console.log(bad?`꺼짐 알림 자리 FAIL ${bad}/6`:'꺼짐 알림 자리 ALL PASS 6');process.exit(bad?1:0);
