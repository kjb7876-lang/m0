// R4581 강화 창·경계의 제단·지역 창 — 브라우저 검사(헤드리스). SW_URL=… PHASE=p12|p19|ml|mp [SHOT=폴더] node r4581-browser.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const PH=process.env.PHASE||'p12',PART=(process.env.PART||'up,altar,reg').split(','),DEV={p12:[1280,720,0],p19:[1920,1080,0],ml:[844,390,1],mp:[375,629,1]},[W,H,T]=DEV[PH],SHOT=process.env.SHOT;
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

// 열린 지역 목록은 저장할 때 다시 센다(실제 게임도 지역을 마칠 때 저장한다)
await ev(()=>saveGame(false));
// ── 강화 창 ──
if(PART.includes('up')){
await ev(()=>T81.up(40));await wait(900);await shot('up-1');
ok('강화: 남은 포인트를 한 번만 적음',await ev(()=>{const t=document.getElementById('panel').innerText;return [...t.matchAll(/(?<!\d)40\s*(?:점|포인트)|포인트\s*40(?!\d)/g)].length===1;}),await ev(()=>[...document.getElementById('panel').innerText.matchAll(/.{0,8}(?<!\d)40(?!\d).{0,8}/g)].map(m=>m[0])));
const top=await ev(()=>{const q=document.getElementById('panel').getBoundingClientRect(),r=T81.vis('#r115Book .r115row')[0]?.getBoundingClientRect();return r&&Math.round((r.top-q.top)/(document.getElementById('panel').currentCSSZoom||1));});ok('강화: 첫 강화가 창 위쪽에서 바로 보임',top!=null&&top<=(T?250:225),top);
const rows=()=>ev(()=>T81.vis('#r115Book .r115row').map(r=>{const b=r.querySelector('button');return {nm:T81.say(r.querySelector('.nm')),lv:T81.say(r.querySelector('.lv')),b:T81.say(b),dis:b.disabled,bg:getComputedStyle(b).backgroundColor,all:r.innerText};}));
let R=await rows();ok('강화: 줄이 모두 있음',R.length>=30,R.length);
// 이름이 같은 줄이 있다(W 기술과 W 스킬강화) → 이름이 아니라 낱장 카드의 차례로 견준다
const cost=await ev(()=>[...document.querySelectorAll('#panel .cards button.card.upgrade')].map(e=>{const m=e.textContent.match(/강화 비용 (\d+)점/);return m?+m[1]:null;}));
const can=R.filter(r=>!r.dis);ok('강화: 올릴 수 있는 단추에는 드는 점수를 적음',can.length>5&&can.every(r=>/^\d+점$/.test(r.b)),can.filter(r=>!/^\d+점$/.test(r.b)).slice(0,4).map(r=>[r.nm,r.b]));
ok('강화: 적힌 점수가 진짜 비용과 같음',await ev(c=>T81.vis('#r115Book .r115row').every(r=>{const b=r.querySelector('button'),m=T81.say(b).match(/^(\d+)점$/);return !m||c[+b.dataset.r115up]===+m[1];}),cost));
ok('강화: 붉은 단추가 줄줄이 서지 않음(셋 이하)',R.filter(r=>/rgb\(168, 50, 36\)/.test(r.bg)).length<=3,R.filter(r=>/rgb\(168, 50, 36\)/.test(r.bg)).length);
const mute=R.filter(r=>r.dis);ok('강화: 올릴 수 없는 줄은 까닭을 적음(최대·보유·레벨·사몽·점수)',mute.length>5&&mute.every(r=>/^(최대|보유|레벨 \d+|사몽|보스 \d+|\d+점)$/.test(r.b)),mute.filter(r=>!/^(최대|보유|레벨 \d+|사몽|보스 \d+|\d+점)$/.test(r.b)).map(r=>[r.nm,r.b]));
ok('강화: 사몽 기술은 언제 열리는지 적음',R.some(r=>r.b==='사몽')&&await ev(()=>/사몽[^.]*열립니다/.test(document.querySelector('#r115Book').innerText)));
const hole=await ev(()=>{const q=document.getElementById('panel'),B=document.getElementById('r115Book').getBoundingClientRect(),rs=T81.vis('#r115Book .r115row,#r115Book h4').map(e=>e.getBoundingClientRect());let worst=0;for(let y=B.top;y<B.bottom-200;y+=20){const inn=rs.filter(r=>r.bottom>y&&r.top<y+200),a=inn.reduce((s,r)=>s+Math.max(0,Math.min(r.bottom,y+200)-Math.max(r.top,y))*r.width,0);worst=Math.max(worst,1-a/(200*B.width));}return Math.round(worst*100);});ok('강화: 빈 종이가 한 화면을 차지하는 곳이 없음(빈 자리 55% 이하)',hole<=55,hole);
await common('강화');
await ev(()=>{document.getElementById('panel').scrollTop=520;});await wait(200);await shot('up-2');
// 사 보기: 스크롤·쥔 자리·값
{const pick='깊어지는 생명',sel='끝없는 의지';const a=await ev(s=>{const r=T81.vis('#r115Book .r115row').find(r=>r.querySelector('.nm').textContent.trim()===s);r.scrollIntoView({block:'center'});r.querySelector('button').id='t81';return {lv:T81.say(r.querySelector('.lv')),c:+T81.say(r.querySelector('button')).replace(/\D/g,''),p:player.points,top:document.getElementById('panel').scrollTop};},sel);await wait(200);await tap('#t81');await wait(500);
 const z=await ev(s=>{const r=T81.vis('#r115Book .r115row').find(r=>r.querySelector('.nm').textContent.trim()===s);return {lv:T81.say(r.querySelector('.lv')),p:player.points,top:document.getElementById('panel').scrollTop,foc:r.contains(document.activeElement)};},sel);
 ok('강화: 누르면 그 점수만큼 쓰고 한 단계 오름',a.c>0&&z.p===a.p-a.c&&parseInt(z.lv)===(parseInt(a.lv)||0)+1,[a,z]);ok('강화: 누른 뒤에도 보던 자리 그대로',Math.abs(z.top-a.top)<=4,[a.top,z.top]);ok('강화: 누른 단추를 그대로 쥐고 있음',z.foc);}
// 자동
{const on=()=>ev(()=>__STORYWORLD_AUTOLEVEL_R237__.inspect().on),st=()=>ev(()=>{const e=document.getElementById('r237Auto');return [e.getAttribute('role'),e.getAttribute('aria-checked')];});await ev(()=>{document.getElementById('panel').scrollTop=0;});const a=[await on(),await st()];await tap('#r237Auto');const m=[await on(),await st()];await tap('#r237Auto');const z=[await on(),await st()];ok('강화: 자동 올리기가 스위치이고 실제 값과 같음',[a,m,z].every(x=>x[1][0]==='switch'&&x[1][1]===String(x[0]))&&a[0]!==m[0]&&a[0]===z[0],[a,m,z]);await ev(()=>__STORYWORLD_AUTOLEVEL_R237__.set(false));}
await ev(()=>T81.up(0));await wait(600);await shot('up-0');ok('강화: 포인트가 없으면 어디서 얻는지 알려 줌',await ev(()=>{const e=T81.vis('#r4581Lead')[0];return !!e&&/얻습니다/.test(e.innerText);}));
ok('강화: 포인트가 없으면 올릴 수 있는 단추가 없음',(await rows()).every(r=>r.dis));
await ev(()=>T81.up(40));await wait(500);ok('강화: 예전 단추가 빠짐없이 남음',await ev(()=>['r62PassiveClose','r237Auto','r62NativeTalents','r62AuraToggle','r62DreamGuide','goldPassiveOpen'].every(i=>T81.vis('#'+i).length===1)));
await tap('#r115Book [data-r115view=cards]');ok('강화: 자세히 보기는 낱장 카드가 보임',await ev(()=>T81.vis('#panel .cards button.card.upgrade').length>=30));await shot('up-cards');await tap('#r115Book [data-r115view=book]');
ok('강화: 규칙과 동물 동료 글을 펼쳐 볼 수 있음',await ev(()=>{const d=document.querySelector('#panel details.r222help');if(!d||d.open)return false;d.open=true;const t=d.innerText;const r=/동물 동료/.test(t)&&/단계/.test(t);d.open=false;return r;}));
// 다른 창에 새지 않음
await ev(()=>T81.open(showHelp));await wait(300);ok('다른 창에는 새 모양이 새지 않음',await ev(()=>!document.querySelector('#r4581Lead,.r4581')));

}
// ── 경계의 제단 ──
if(PART.includes('altar')){
await ev(()=>{player.points=14;T81.open(showSanctuary);});await wait(700);await shot('altar');
const al=()=>ev(()=>T81.vis('#panel .r4581 button.row').map(e=>({id:e.id,t:e.innerText.replace(/\s+/g,' ').trim(),dis:e.disabled,h:e.getBoundingClientRect().height})));let A=await al();
ok('제단: 고를 것마다 지금 상태를 함께 적음',A.length===5&&/14/.test(A.find(x=>x.id==='sanctuaryUpgrade')?.t)&&/환도/.test(A.find(x=>x.id==='sanctuaryHero')?.t)&&/15곳/.test(A.find(x=>x.id==='campaignMapButtonR63')?.t)&&/정화 연참/.test(A.find(x=>x.id==='skillFormsOpenSix')?.t),A);
ok('제단: 잠긴 사몽은 언제 열리는지 적고 눌리지 않음',(x=>!!x&&x.dis&&/열립니다/.test(x.t))(A.find(x=>x.id==='worldLayer')));
ok('제단: 지금 쉼터 그림이 있음',await ev(()=>{const i=T81.vis('#panel .r4581 img')[0];return !!i&&i.src.includes('/'+zone+'.webp')&&i.complete&&i.naturalWidth>300;}));
{const q=await closeAt();ok('제단: 닫기가 다른 창처럼 오른쪽 위에 있음',!!q&&q.t==='닫기'&&q.top<90&&q.right<90,q);}
ok('제단: 세 줄 넘는 글 덩이가 없음',(await text('#panel')).every(x=>x.L<=(T?3:2)));await common('제단');
for(const [id,f] of [['sanctuaryUpgrade',()=>!!document.querySelector('#r115Book')],['campaignMapButtonR63',()=>!!document.querySelector('.worldgrid')],['skillFormsOpenSix',()=>!!document.querySelector('[data-skill-form-six]')],['sanctuaryHero',()=>/영웅/.test(document.body.innerText)&&!document.querySelector('#sanctuaryHero')]]){await ev(()=>T81.open(showSanctuary));await wait(300);await tap('#'+id);await wait(300);ok('제단: '+id+' 가 제 창을 엶',await ev(f));}
await ev(()=>{document.querySelector('#heroBack')?.click();T81.open(showSanctuary);});await wait(400);await tap('#sanctuaryBack');ok('제단: 닫기가 창을 닫음',await ev(()=>modal===false));
await ev(()=>{const w=document.getElementById('worldLayer');ending.STORY=true;progress.STORY.cult04=true;T81.open(showSanctuary);});await wait(400);A=await al();ok('제단: 이야기를 마치면 사몽으로 들어갈 수 있음',(x=>!!x&&!x.dis&&/사몽/.test(x.t))(A.find(x=>x.id==='worldLayer')),A.find(x=>x.id==='worldLayer'));await shot('altar-dream');await ev(()=>{ending.STORY=false;delete progress.STORY.cult04;});

}
// ── 지역 창 ──
if(PART.includes('reg')){
const go=()=>ev(()=>T81.vis('#panel button').filter(e=>/이동|돌아가기|가기/.test(e.innerText)&&!e.closest('#r176Nav')).map(e=>({id:e.id,t:e.innerText,dis:e.disabled}))),pic=()=>ev(()=>{const i=T81.vis('#panel .storyArt img')[0];return i?[i.getAttribute('src'),i.naturalWidth]:null;});
const reg=async id=>{await ev(id=>T81.open(()=>showRegionInfo(id)),id);await wait(700);};
await reg('dist01');await shot('reg-open');ok('지역(다녀온 곳): 이동 단추는 하나, 그것만 도드라짐',(await go()).length===1&&(await prim()).length===1&&(await prim())[0]==='campaignFastTravelR63',[await go(),await prim()]);
ok('지역: 그림이 지금 맵 사진임',/\/dist01\.webp/.test((await pic())?.[0])&&!/maps\/rc53/.test((await pic())[0])&&(await pic())[1]>300,await pic());
{const q=await closeAt();ok('지역: 닫기가 오른쪽 위에 있음',!!q&&q.t==='닫기'&&q.top<90&&q.right<90,q);}
ok('지역: 기계 말투가 없음(해금:, ↔, 자유 왕복)',await ev(()=>!/해금:|↔|자유 왕복/.test(document.getElementById('panel').innerText)),await ev(()=>document.getElementById('panel').innerText.slice(0,200)));
ok('지역: 난이도·기록·지도 단추가 남음',await ev(()=>['r71OpenDifficulty','regionJournal','regionMap'].every(i=>T81.vis('#'+i).length===1)));await common('지역');
await reg('ep1b02');ok('지역: 보스 이름이 남음',await ev(()=>/나태에 잠식된 남자/.test(document.getElementById('panel').innerText)));
await reg('ep1b03');await shot('reg-new');ok('지역(열렸지만 안 가 본 곳): 이동 단추 하나가 도드라짐',(await go()).length===1&&(await prim()).join()==='regionTravel',[await go(),await prim()]);
await reg('hub');ok('지역(지금 있는 곳): 제 그림이 나옴(악마화 나무가 아님)',/\/hub\.webp/.test((await pic())?.[0]),await pic());ok('지역(지금 있는 곳): 돌아가기 하나',(await go()).length===1);await tap('#regionTravel');ok('지역(지금 있는 곳): 누르면 창이 닫힘',await ev(()=>modal===false));
await reg('cult01');await shot('reg-lock');ok('지역(잠긴 곳): 이동은 눌리지 않고 이름은 가려 둠',(await go()).every(x=>x.dis)&&(await prim()).length===0&&await ev(()=>document.querySelectorAll('#panel .r1269Veil').length>0&&!new RegExp(regionById.cult01.title).test(document.getElementById('panel').innerText)),await go());
{const o=await ev(()=>{const h=document.querySelector('#panel h2'),v=h.querySelector('.r1269Veil').getBoundingClientRect(),c=T81.vis('#panel .close')[0].getBoundingClientRect(),a=getComputedStyle(h,'::after'),z=h.currentCSSZoom||1,seal=a.content==='none'||a.display==='none'?0:(parseFloat(a.width)+parseFloat(a.marginLeft||0)+parseFloat(a.paddingLeft||0)+parseFloat(a.paddingRight||0))*z;return [Math.round(v.right),Math.round(seal),Math.round(c.left)];});ok('지역(잠긴 곳): 가린 제목과 낙관이 닫기에 겹치지 않음',o[0]+o[1]<=o[2],o);}
ok('지역(잠긴 곳): 여는 방법을 적음',await ev(()=>/이야기를 마치면 열립니다/.test(document.getElementById('panel').innerText)));
await reg('dist01');await ev(()=>{document.querySelector('#regionMap').click();});await wait(300);ok('지역: 지도 단추가 지도를 엶',await ev(()=>!!document.querySelector('.worldgrid')));
await reg('dist01');await tap('#campaignFastTravelR63');let went=false;for(let i=0;i<40&&!went;i++){await wait(1000);went=await ev(()=>zone==='dist01'&&!loading);}ok('지역: 이동이 실제로 그 지역에 데려감',went);
await ev(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();});

}
// ── 끄기 ──
ok('끄면 예전 창, 켜면 새 창',await ev(async()=>{const A=window.__STORYWORLD_WINDOWS_R4581__;if(!A)return false;A.set(false);T81.up(5);await new Promise(r=>setTimeout(r,300));const x=!document.querySelector('.r4581,#r4581Lead')&&!!document.querySelector('#r115Book');A.set(true);T81.up(5);await new Promise(r=>setTimeout(r,300));return x&&!!document.querySelector('#r4581Lead');}));
ok('오류 없음',!errs.length&&await ev(()=>window.__STORYWORLD_WINDOWS_R4581__?.inspect().stats.errors===0),[errs,await ev(()=>window.__STORYWORLD_WINDOWS_R4581__?.inspect())]);
console.log(`R4581 browser ${PH} ${PART}: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);await b.close();process.exit(bad?1:0);
