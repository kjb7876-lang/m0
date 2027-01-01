// R4582 기억의 기록 창 — 브라우저 검사(헤드리스). SW_URL=… PHASE=p12|p19|ml|mp [SHOT=폴더] node r4582-browser.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const PH=process.env.PHASE||'p12',DEV={p12:[1280,720,0],p19:[1920,1080,0],ml:[844,390,1],mp:[375,629,1]},[W,H,T]=DEV[PH],SHOT=process.env.SHOT;
if(SHOT)fs.mkdirSync(SHOT,{recursive:true});let bad=0,n=0;const ok=(k,v,d)=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+PH+' '+k+(d===undefined?'':' — '+JSON.stringify(d).slice(0,420)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']}),c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!T,isMobile:!!T,deviceScaleFactor:T?2:1,locale:'ko-KR'}),p=await c.newPage();p.setDefaultTimeout(90000);
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await p.addInitScript(()=>localStorage.setItem('storyworld.r183.scene3d','{"on":false}'));
const wait=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a),shot=async k=>{if(SHOT)await p.screenshot({path:`${SHOT}/${PH}-${k}.png`});};
await p.goto(process.env.SW_URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').waitFor({state:'visible'});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await wait(1200);
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
// 이야기 1부를 마친 상태(지역 열다섯, 레벨 34)를 만든다. 창을 여닫는 길은 모두 실제 함수다
await ev(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);__STORYWORLD_AUTOLEVEL_R237__.set(false);
 for(const r of regions.slice(0,16)){visited.add(layerKey(r.id));if(r.id!==zone)progress.STORY[r.id]=true;}player.level=34;
 window.T81={up(pts){if(modal)closePanel(true);player.points=pts;showUpgrades();},open(f){if(modal)closePanel(true);f();},
  vis:s=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().height>0),
  // 눈에 보이는 글: 글자 크기 0 이면 ::after 로 바꿔 쓴 글을 읽는다
  say(e){const a=getComputedStyle(e,'::after').content;return parseFloat(getComputedStyle(e).fontSize)<1&&a&&a!=='none'?a.replace(/^"|"$/g,''):e.innerText.trim();}};});
const TO={timeout:20000},tap=async sel=>{const l=p.locator(sel).first();try{await l.scrollIntoViewIfNeeded(TO);T?await l.tap(TO):await l.click(TO);}catch(e){ok('눌림: '+sel,false,String(e).split('\n')[0]);}await wait(300);};
const text=(where)=>ev(where=>{const q=document.querySelector(where),o=[];if(!q)return [];const w=document.createTreeWalker(q,4);while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.data.trim()||!e.checkVisibility()||e.closest('.r1269Veil'))continue;const cs=getComputedStyle(e);if(parseFloat(cs.fontSize)<1)continue;const g=document.createRange();g.selectNodeContents(t);const r=[...g.getClientRects()],z=e.currentCSSZoom||1;o.push({t:t.data.trim(),fs:parseFloat(cs.fontSize),w:Math.max(...r.map(x=>x.width))/z,L:new Set(r.map(x=>Math.round(x.top))).size});}
 for(const e of q.querySelectorAll('*'))if(e.checkVisibility()&&parseFloat(getComputedStyle(e).fontSize)<1){const a=getComputedStyle(e,'::after');if(a.content!=='none')o.push({t:a.content,fs:parseFloat(a.fontSize),w:0,L:1});}return o;},where);
const common=async k=>{const t=await text('#panel');ok(k+': 보이는 글은 모두 13.5픽셀 이상',t.length>3&&t.every(x=>x.fs>=13.5),t.filter(x=>x.fs<13.5).slice(0,6).map(x=>[x.t.slice(0,16),x.fs]));
 ok(k+': 한 줄이 48글자를 넘지 않음',t.every(x=>x.w/x.fs<=48),t.filter(x=>x.w/x.fs>48).map(x=>[x.t.slice(0,20),Math.round(x.w/x.fs)]));
 const g=await ev(T=>{const q=document.getElementById('panel'),box=q.getBoundingClientRect(),bs=T81.vis('#panel button,#panel summary').filter(e=>!e.closest('#r176Nav'));return {over:q.scrollWidth>q.clientWidth+1,out:bs.filter(e=>{const r=e.getBoundingClientRect();return r.left<box.left-1||r.right>box.right+1;}).length,small:T?bs.filter(e=>e.getBoundingClientRect().height<43.5).map(e=>e.id||e.textContent.slice(0,12)).slice(0,5):[]};},T);ok(k+': 옆으로 넘치지 않고 손가락으로 누를 만함',!g.over&&!g.out&&!g.small.length,g);};
const prim=()=>ev(()=>T81.vis('#panel button').filter(e=>getComputedStyle(e).backgroundImage.includes('stroke.webp')&&!e.disabled).map(e=>e.id||e.textContent));
const closeAt=()=>ev(()=>{const q=document.getElementById('panel').getBoundingClientRect(),e=T81.vis('#panel .close')[0];if(!e)return null;const r=e.getBoundingClientRect();return {t:e.innerText.trim(),right:Math.round(q.right-r.right),top:Math.round(r.top-q.top)};});
await ev(()=>saveGame(false));
await ev(()=>{const norm=s=>s.replace(/\s+/g,' ').trim();T81.rec=z=>canonicalRecords.find(r=>r.zone===z);T81.full=z=>norm(T81.rec(z).paragraphs.join(' '));T81.norm=norm;
 T81.rows=()=>T81.vis('#panel [data-record]').map(e=>{const i=e.querySelector('img'),x=e.querySelector('.say');return {z:e.dataset.record,t:norm(e.innerText),say:x?norm(x.textContent):'',src:i?.getAttribute('src')||'',w:i?.naturalWidth||0,no:!!e.closest('.ahead')||e.classList.contains('ahead')};});
 T81.count=s=>document.getElementById('panel').innerText.split(s).length-1;});
const open=async(a=false)=>{await ev(a=>T81.open(()=>showJournal(null,a)),a);await wait(900);},rows=()=>ev(()=>T81.rows());
await open();await wait(3500);await shot('j-1');let R=await rows();
ok('기억마다 한 줄이 빠짐없이 있음',R.length===15&&new Set(R.map(r=>r.z)).size===15,R.length);
ok('부 이름과 화자를 줄마다 되풀이하지 않음',await ev(()=>T81.count('마지막 수호자 EGO')===1&&T81.count('일곱 개의 귀와 하이테크 축귀')===1&&T81.count('EGO의 기억')<=1&&T81.count('의목사 A의 기억')<=1),await ev(()=>['마지막 수호자 EGO','일곱 개의 귀와 하이테크 축귀','EGO의 기억','의목사 A의 기억'].map(T81.count)));
ok('줄마다 그 기억의 원문 첫머리가 다르게 보임',R.every(r=>r.say.length>=14)&&new Set(R.map(r=>r.say)).size===R.length&&await ev(()=>T81.rows().every(r=>T81.full(r.z).includes(r.say))),R.slice(0,2).map(r=>r.say));
await ev(async()=>{for(const e of document.querySelectorAll('#panel [data-record] img')){e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,60));}document.getElementById('panel').scrollTop=0;});await wait(600);R=await rows();
ok('줄마다 그 지역 사진이 있음',R.length>0&&R.every(r=>r.src.includes('/'+r.z+'.webp')&&r.w>100),R.filter(r=>!(r.w>100)).slice(0,3));
ok('몇 곳을 지나왔는지 적음',await ev(()=>{const e=T81.vis('#r4582Lead')[0];return !!e&&/15\s*\/\s*62/.test(e.innerText);}));
{const P=await prim(),g=await ev(()=>{const e=T81.vis('#r4582Now')[0];return e?[T81.norm(e.innerText),e.querySelector('img')?.getAttribute('src')]:null;});ok('도드라진 단추는 하나, 가장 멀리 간 기억을 가리킴',P.length===1&&!!g&&/나태의 집/.test(g[0])&&/\/ep1b02/.test(g[1]),[P,g]);}
{const q=await closeAt();ok('닫기가 오른쪽 위에 있음',!!q&&q.t==='닫기'&&q.top<90&&q.right<90,q);}
ok('장부 말투가 없음(01 ·, 쪽지 모음 · 0)',await ev(()=>!/\d\d(-\d)? · |모음 · \d/.test(document.getElementById('panel').innerText)));
const top=await ev(()=>{const q=document.getElementById('panel').getBoundingClientRect(),r=T81.vis('#panel [data-record]')[0].getBoundingClientRect();return [Math.round(r.top-q.top),Math.round(q.height)];});ok('첫 기억 줄이 첫 화면에 보임',top[0]<top[1]-(T?0:60)||PH==='ml'&&top[0]<top[1]*1.6,top);
await common('지나온 기억');
const hole=()=>ev(()=>{const B=document.getElementById('r4582Book')?.getBoundingClientRect();if(!B)return 100;const rs=T81.vis('#r4582Book [data-record],#r4582Book h4').map(e=>e.getBoundingClientRect());let worst=0;for(let y=B.top;y<B.bottom-240;y+=20){const a=rs.filter(r=>r.bottom>y&&r.top<y+240).reduce((s,r)=>s+Math.max(0,Math.min(r.bottom,y+240)-Math.max(r.top,y))*r.width,0);worst=Math.max(worst,1-a/(240*B.width));}return Math.round(worst*100);});
{const h=await hole();ok('빈 종이가 크게 남는 곳이 없음(45% 이하)',h<=45,h);}
// 읽고 돌아오기
const scene=()=>ev(()=>storyScene?[storyScene.key,storyScene.id]:null),end=async()=>{await ev(()=>{for(let i=0;i<50&&storyScene;i++)advanceScene();});await wait(700);};
await ev(()=>{const e=document.querySelector('#panel [data-record=dist05]');e.scrollIntoView({block:'center'});});await wait(250);const a=await ev(()=>document.getElementById('panel').scrollTop);
await tap('#panel [data-record=dist05]');ok('줄을 누르면 그 기억의 원문이 열림',(await scene())?.[1]==='dist05'&&/^journal:/.test((await scene())[0]),await scene());await shot('j-read');await end();
const z=await ev(()=>[document.getElementById('panel').scrollTop,document.activeElement?.dataset?.record]);ok('다 읽고 돌아오면 보던 자리와 그 줄 그대로',a>0&&Math.abs(z[0]-a)<=6&&z[1]==='dist05',[a,...z]);await shot('j-2');
await open();ok('새로 열면 맨 위부터',await ev(()=>document.getElementById('panel').scrollTop)===0);
await tap('#r4582Now button');ok('도드라진 단추가 그 기억을 엶',(await scene())?.[1]==='ep1b02',await scene());await end();
// 모두 보기
await tap('#journalAll');await wait(700);R=await rows();await shot('j-all');ok('모두 보기: 예순두 기억이 모두 나옴',R.length===62,R.length);
ok('모두 보기: 안 겪은 기억은 따로 표시하고 글을 미리 보이지 않음',R.filter(r=>r.no).length===47&&R.filter(r=>r.no).every(r=>!r.say)&&R.filter(r=>!r.no).every(r=>r.say),R.filter(r=>r.no).length);
ok('모두 보기: 다른 화자의 기억은 그 줄에 적음',R.find(r=>r.z==='restEp1b').t.includes('미카엘라의 기억')&&R.find(r=>r.z==='murder02').t.includes('장민재의 기억')&&!R.find(r=>r.z==='ep1b02').t.includes('의목사 A'));
ok('모두 보기: 안 겪었다는 말은 부마다 한 번만',await ev(()=>{const n=T81.count('아직 겪지 않은');return n>=1&&n<=8;}),await ev(()=>T81.count('아직 겪지 않은')));await common('모두 보기');{const h=await hole();ok('모두 보기: 빈 종이가 크게 남지 않음(45% 이하)',h<=45,h);}
ok('모두 보기: 부로 바로 건너뜀',await ev(()=>T81.vis('#r4582Jump button').length===8));await tap('#r4582Jump button:nth-of-type(5)');
{const j=await ev(()=>{const q=document.getElementById('panel').getBoundingClientRect(),h=(T81.vis('#r4582Book h4')[4]||document.body).getBoundingClientRect(),e=document.elementFromPoint(h.left+20,h.top+h.height/2);return [Math.round(h.top-q.top),Math.round(q.height),!!e?.closest('h4')];});ok('모두 보기: 건너뛴 부의 제목이 가려지지 않고 위쪽에 보임',j[0]>0&&j[0]<j[1]*.55&&j[2],j);}await shot('j-jump');
await tap('#panel [data-record=kair04]');await end();ok('모두 보기에서 읽고 돌아와도 모두 보기 그대로',(await rows()).length===62);
await ev(()=>{document.getElementById('panel').scrollTop=0;});await tap('#journalAll');await wait(400);ok('지나온 기억만으로 되돌아감',(await rows()).length===15);
await tap('#r169BookBtn');ok('쪽지 모음이 열림',await ev(()=>!document.querySelector('#r4582Book')&&/쪽지/.test(document.getElementById('panel').innerText)));
// 경계: 하나도 없음, 하나뿐, 모두, 사몽
const keep=await ev(()=>[...visited]);
await ev(()=>visited.clear());await open();await shot('j-none');ok('지나온 기억이 없으면 어떻게 생기는지 알려 줌',(await rows()).length===0&&await ev(()=>/0\s*\/\s*62/.test(document.getElementById('panel').innerText)&&/남습니다/.test(document.getElementById('panel').innerText))&&(await prim()).length===0);
await ev(()=>visited.add(layerKey('dist00')));await open();ok('하나뿐이면 그 하나가 나옴',(await rows()).length===1&&(await prim()).length===1);
await ev(()=>{for(const r of canonicalRecords)visited.add(layerKey(r.zone));});await open();ok('모두 지나왔으면 표시 없이 예순둘',(await rows()).length===62&&(await rows()).every(r=>!r.no));
await ev(k=>{visited.clear();for(const x of k)visited.add(x);},keep);
await ev(()=>{const l=layer;layer='DREAM';visited.add(layerKey('dist01'));T81.open(()=>showJournal());layer=l;});await wait(500);ok('사몽의 기억은 따로 셈',(await rows()).length===1);
await ev(()=>{visited.delete('DREAM:dist01');});
await open();await tap('#journalClose');ok('닫기가 창을 닫음',await ev(()=>modal===false));
await ev(()=>T81.open(showHelp));await wait(200);ok('다른 창에는 새지 않음',await ev(()=>!document.querySelector('#r4582Book,#r4582Lead')));
ok('끄면 예전 창, 켜면 새 창',await ev(async()=>{const A=__STORYWORLD_WINDOWS_R4581__,s=()=>new Promise(r=>setTimeout(r,300));A.set(false);T81.open(()=>showJournal());await s();const x=!document.querySelector('#r4582Book')&&document.querySelectorAll('#panel .card[data-record]').length===15;A.set(true);T81.open(()=>showJournal());await s();return x&&!!document.querySelector('#r4582Book');}));
ok('오류 없음',!errs.length&&await ev(()=>__STORYWORLD_WINDOWS_R4581__.inspect().stats.errors===0),[errs,await ev(()=>__STORYWORLD_WINDOWS_R4581__.inspect())]);
console.log(`R4582 browser ${PH}: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);await b.close();process.exit(bad?1:0);
