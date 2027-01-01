// R4580 황금실·은색실 창 — 브라우저 검사(헤드리스). SW_URL=… PHASE=p12|p19|ml|mp [SHOT=폴더] node r4580-browser.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const PH=process.env.PHASE||'p12',DEV={p12:[1280,720,0],p19:[1920,1080,0],ml:[844,390,1],mp:[375,629,1]},[W,H,T]=DEV[PH],SHOT=process.env.SHOT;
if(SHOT)fs.mkdirSync(SHOT,{recursive:true});let bad=0,n=0;const ok=(k,v,d)=>{n++;if(!v)bad++;console.log((v?'PASS ':'FAIL ')+PH+' '+k+(d===undefined?'':' — '+JSON.stringify(d).slice(0,420)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']}),c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!T,isMobile:!!T,deviceScaleFactor:T?2:1,locale:'ko-KR'}),p=await c.newPage();p.setDefaultTimeout(90000);
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));await p.addInitScript(()=>localStorage.setItem('storyworld.r183.scene3d','{"on":false}'));
const wait=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a),shot=async k=>{if(SHOT)await p.screenshot({path:`${SHOT}/${PH}-${k}.png`});};
await p.goto(process.env.SW_URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').waitFor({state:'visible'});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();await wait(1200);
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await ev(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
// 도안 셋을 실제 저장 명령으로 만드는 도구
await ev(()=>{const star=m=>{const a=[];for(let i=0;i<=m*2;i++){const r=i%2?.38:.95,t=i*Math.PI/m-Math.PI/2;a.push({x:Math.cos(t)*r,y:Math.sin(t)*r});}return [a];},ring=()=>{const a=[];for(let i=0;i<=40;i++){const t=i*Math.PI/20;a.push({x:Math.cos(t)*.9,y:Math.sin(t)*.9});}return [a,[{x:-.9,y:0},{x:.9,y:0}],[{x:0,y:-.9},{x:0,y:.9}]];},wave=()=>[0,1,2].map(k=>Array.from({length:20},(_,i)=>({x:-.9+i*.095,y:(k-1)*.5+Math.sin(i*.7)*.18})));
 window.T4580={D:()=>__STORYWORLD_DANCES_R74__,G:()=>__STORYWORLD_GOLDEN_R72__,S:k=>__STORYWORLD_DANCES_R74__.state(k||'gold',player),reset(pts=0){for(const f of ['goldenR72','silverR74','goldenCooldownsR74','silverCooldownsR74'])delete player[f];player.points=pts;},
  save(name,i=0,k='gold'){return __STORYWORLD_DANCES_R74__.command(k,player,{op:'save',name,strokes:[star(5),ring(),wave()][i]});},open(k='gold'){if(modal)closePanel(true);k==='gold'?__STORYWORLD_GOLDEN_R72__.manage():__STORYWORLD_GOLDEN_R72__.manageSilver();},
  rank(v){const P=__STORYWORLD_PROGRESSION_R62__;window.__rk=v;if(!window.__rkW){window.__rkW=1;const b=P.ranks;window.__STORYWORLD_PROGRESSION_R62__=Object.freeze({...P,ranks:(k,...a)=>k==='threadDanceR63'&&window.__rk!=null?window.__rk:b(k,...a)});}}};});
const open=async(k='gold')=>{await ev(k=>T4580.open(k),k);await wait(350);};
const vis=sel=>ev(s=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().height>0).length,sel);
// 1080 크기는 소프트웨어 렌더링이 한 장에 반 초쯤이라(창 새 모양과 무관, 예전 창도 같음) 누를 자리가 멎기를 넉넉히 기다린다
const tap=async sel=>{const l=p.locator(sel).first();try{await l.scrollIntoViewIfNeeded({timeout:20000});const force=await l.getAttribute('aria-disabled',{timeout:20000})==='true';/* 흐린 단추도 사람은 누를 수 있다: 같은 자리를 그냥 누름 */T?await l.tap({timeout:20000,force}):await l.click({timeout:20000,force});}catch(e){ok('눌림: '+sel,false,String(e).split('\n')[0]);}await wait(250);};
const prim=()=>ev(()=>[...document.querySelectorAll('#panel button')].filter(e=>e.checkVisibility()&&(getComputedStyle(e).backgroundImage.includes('stroke.webp'))).map(e=>e.id||e.dataset.goldOp||e.textContent));
const inView=sel=>ev(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),q=document.getElementById('panel').getBoundingClientRect(),x=document.elementFromPoint(r.left+Math.min(r.width/2,20),r.top+r.height/2);return {txt:e.textContent.trim(),in:r.height>0&&r.top>=q.top-1&&r.bottom<=q.bottom+1&&r.left>=0&&r.right<=innerWidth+1,hit:!!x&&(x===e||e.contains(x))};},sel);

// ① 저장한 도안이 사라지는 버그: 강화 창(모음 보기)을 한 번 열면 그 뒤로 도안이 안 보였다
await ev(()=>{T4580.reset(23);T4580.save('별무리',0);T4580.save('둥근 달',1);T4580.save('세 갈래 물결',2);});await open();
ok('처음 연 창에 도안 셋이 보임',await vis('#panel .gold-design')===3);
await ev(()=>{closePanel(true);showUpgrades();});await wait(900);
const bk=await ev(()=>({book:!!document.querySelector('#r115Book .r115groups section'),raw:[...document.querySelectorAll('#panel .cards button.card.upgrade')].filter(e=>e.checkVisibility()).length}));
ok('강화 창의 모음 보기는 예전처럼 낱장 카드를 감춤',bk.book&&bk.raw===0,bk);
await open();ok('강화 창을 다녀온 뒤에도 도안 셋이 보임',await vis('#panel .gold-design')===3,await vis('#panel .gold-design'));
await ev(()=>{closePanel(true);showUpgrades();});await wait(600);await ev(()=>document.querySelector('#r115Book [data-r115view=cards]').click());await wait(200);ok('강화 창 자세히 보기는 낱장 카드가 보임',await vis('#panel .cards button.card.upgrade')>0);await ev(()=>document.querySelector('#r115Book [data-r115view=book]').click());

// ② 지금 할 일이 하나만 도드라짐
await ev(()=>{T4580.reset(23);T4580.rank(1);});await open();await shot('a-empty');ok('도안이 없을 때: 그리기 하나만 도드라짐',JSON.stringify(await prim())==='["goldNew"]',await prim());
await ev(()=>T4580.save('별무리',0));await open();await shot('b-learn');ok('그린 뒤 습득 전: 습득 하나만 도드라짐',JSON.stringify(await prim())==='["goldLearn"]',await prim());
await tap('#goldLearn');ok('습득이 실제로 됨(포인트 1 씀)',await ev(()=>T4580.S().learned===true&&player.points===22),await ev(()=>player.points));
ok('습득 뒤 장착 전: 장착 하나만 도드라짐',JSON.stringify(await prim())==='["equip"]',await prim());
await ev(()=>{T4580.save('둥근 달',1);T4580.save('세 갈래 물결',2);});await open();await tap('[data-gold-op=equip]');ok('장착이 실제로 됨',await ev(()=>T4580.S().equipped.length===1));
await shot('c-ready');ok('장착 뒤: 발동 하나만 도드라짐',JSON.stringify(await prim())==='["goldTest"]',await prim());
await ev(()=>{T4580.rank(0);T4580.reset(3);T4580.save('별무리',0);});await open();ok('실검무를 안 배웠으면 그 까닭을 바로 알려 줌',await ev(()=>/실검무/.test(document.querySelector('#r4580 .say')?.textContent||'')));
await ev(()=>{T4580.rank(1);T4580.reset(23);T4580.save('별무리',0);T4580.save('둥근 달',1);T4580.save('세 갈래 물결',2);const s=T4580.S();s.learned=true;s.ranks.cooldown=3;s.ranks.damage=5;T4580.D().command('gold',player,{op:'equip',id:s.designs[0].id});});await open();await shot('full');

// ③ 갈래(황금실/은색실): 고른 쪽이 꺼진 단추처럼 보이지 않고 제목 아래
const tabs=await ev(()=>{const a=[...document.querySelectorAll('#panel button')].filter(e=>/^(황금실|은색실)$/.test(e.textContent.trim())&&e.checkVisibility()),h=document.querySelector('#panel h2').getBoundingClientRect();return a.map(e=>({t:e.textContent.trim(),op:+getComputedStyle(e).opacity,cur:e.getAttribute('aria-current'),y:e.getBoundingClientRect().top-h.top}));});
ok('갈래: 지금 보는 쪽이 또렷함',tabs.length===2&&tabs.every(t=>t.op===1)&&tabs[0].cur==='page'&&tabs[1].cur===null,tabs);ok('갈래: 제목보다 위에 있지 않음',tabs.every(t=>t.y>=0),tabs.map(t=>t.y));
// ④ 읽는 글
const txt=await ev(()=>{const q=document.getElementById('panel'),o=[];const w=document.createTreeWalker(q,4);while(w.nextNode()){const t=w.currentNode,e=t.parentElement;if(!t.data.trim()||!e.checkVisibility()||e.closest('.r1269Veil'))continue;const g=document.createRange();g.selectNodeContents(t);const L=[...new Set([...g.getClientRects()].map(r=>Math.round(r.top)))].length;o.push({t:t.data.trim(),fs:parseFloat(getComputedStyle(e).fontSize),L,w:g.getBoundingClientRect().width});}return o;});
ok('보이는 글은 모두 13.5픽셀 이상',txt.every(t=>t.fs>=13.5),txt.filter(t=>t.fs<13.5).map(t=>[t.t.slice(0,16),t.fs]));
ok('펼치지 않은 창에 세 줄 넘는 글 덩이가 없음',txt.every(t=>t.L<=(T?3:2)),txt.filter(t=>t.L>2).map(t=>[t.t.slice(0,20),t.L]));
ok('한 줄이 46글자를 넘지 않음',txt.every(t=>t.w/t.fs<=46),txt.filter(t=>t.w/t.fs>46).map(t=>[t.t.slice(0,20),Math.round(t.w/t.fs)]));
ok('영어 머리말이 보이지 않음',!txt.some(t=>/GOLDEN|THREAD/.test(t.t)));
// ⑤ 강화: 지금 값과 다음 값, 그리고 올리면 정말 그 값
const KEYS=['cooldown','damage','size','speed','slots','equip'],row=k=>ev(k=>{const r=document.querySelector(`[data-gold-upgrade=${k}]`)?.closest('.up');return r&&{now:r.querySelector('.now')?.textContent,next:r.querySelector('.next')?.textContent||'',t:r.textContent};},k);
await ev(()=>{player.points=40;T4580.open();});await wait(300);
for(const k of KEYS){const a=await row(k);if(!a){ok('강화 '+k+': 지금 값과 다음 값',false,'줄이 없음');continue;}await tap(`[data-gold-upgrade=${k}]`);const z=await row(k),s=await ev(k=>T4580.D().stats('gold',player)[k],k);ok('강화 '+k+': 다음 값이라 한 그대로 오름',!!a.next&&a.next!==a.now&&z.now===a.next&&Math.abs(parseFloat(z.now)-s)<.051,[a.now,a.next,z.now,s]);
 const m=await inView('#goldMessage');ok('강화 '+k+': 결과 글이 누른 자리에서 보임',!!m&&m.in&&m.hit&&/강화했습니다/.test(m.txt),m);ok('강화 '+k+': 누른 단추를 그대로 쥐고 있음',await ev(k=>document.activeElement?.dataset?.goldUpgrade===k,k));}
ok('동시장착은 더 올릴 수 없다고 적힘',/최대/.test((await row('equip'))?.t||''));
// R4581: 심사에서 받은 작은 흠 셋(손가락 기기의 글쇠 줄, 도안을 가리는 장착 표, 결과 글이 뜰 때 벌어지는 옆 칸)
ok('손가락으로 쓰는 기기에는 누르는 글쇠 줄이 없고 PC 에는 있음',await ev(T=>{const e=document.querySelector('#r4580 .keyrow');return !!e&&e.checkVisibility()===!T;},T));
ok('장착 표가 도안 그림 안쪽을 가리지 않음(모서리에 붙고 그림 높이의 1/4 아래)',await ev(()=>{const t=document.querySelector('#r4580 .gold-design .tag'),c=t?.parentElement.querySelector('canvas');if(!t)return false;const a=t.getBoundingClientRect(),b=c.getBoundingClientRect();return a.left-b.left<=3&&a.top-b.top<=3&&a.height<=b.height/4;}),await ev(()=>{const t=document.querySelector('#r4580 .gold-design .tag'),b=t?.parentElement.querySelector('canvas').getBoundingClientRect(),a=t?.getBoundingClientRect();return a&&[a.left-b.left,a.top-b.top,a.height,b.height];}));
ok('결과 글이 떠도 옆 칸의 이름과 단계 사이가 벌어지지 않음',await ev(()=>{const g=e=>{const k=e.querySelector('.k').getBoundingClientRect(),l=e.querySelector('.lv').getBoundingClientRect();return l.top>=k.bottom-2?l.top-k.bottom:0;};return [...document.querySelectorAll('#r4580 .up')].every(e=>g(e)<=6);}),await ev(()=>[...document.querySelectorAll('#r4580 .up')].map(e=>Math.round(e.querySelector('.lv').getBoundingClientRect().top-e.querySelector('.k').getBoundingClientRect().bottom))));
await ev(()=>{player.points=0;T4580.open();});await wait(300);ok('포인트가 없으면 흐리게, 누르면 까닭을 알려 줌',await ev(()=>document.querySelector('[data-gold-upgrade=size]')?.getAttribute('aria-disabled')==='true'));await tap('[data-gold-upgrade=size]');ok('포인트 부족 안내가 보임',/1점이 필요/.test((await inView('#goldMessage'))?.txt||'')&&(await inView('#goldMessage')).in,await inView('#goldMessage'));
await ev(()=>{T4580.S().ranks.damage='9'.repeat(40);T4580.open();});await wait(300);ok('아주 큰 피해 단계도 창을 넘기지 않음',await ev(()=>{const q=document.getElementById('panel');return q.scrollWidth<=q.clientWidth+1&&!!document.querySelector('.up')&&[...document.querySelectorAll('.up')].every(e=>e.scrollWidth<=e.clientWidth+1);}));await ev(()=>{T4580.S().ranks.damage=5;player.points=23;T4580.open();});await wait(300);
// ⑥ 켜고 끄기
const sw=await ev(()=>[...document.querySelectorAll('#dancePolicyR75 label')].map(e=>{const r=e.getBoundingClientRect(),x=e.querySelector('input').getBoundingClientRect();return {t:e.textContent,l:x.left,r:r.right,top:r.top,h:r.height};}));
ok('스위치: 글과 다음 스위치가 16픽셀 이상 떨어짐',sw.length===3&&sw.every((a,i)=>!i||a.top>sw[i-1].top+8||a.l-sw[i-1].r>=16),sw);
const pol=()=>ev(()=>JSON.stringify(__STORYWORLD_DANCE_POLICY_R75__.state?.(player)??__STORYWORLD_DANCE_POLICY_R75__.inspect?.()));const q0=await pol();await tap('#dancePolicyR75 label >> nth=1');const q1=await pol();await tap('#dancePolicyR75 label >> nth=1');ok('스위치: 글을 눌러도 켜지고 꺼짐',q0!==q1&&await pol()===q0,[q0,q1]);
const au=()=>ev(()=>[T4580.S().autoUse,document.getElementById('goldAuto').getAttribute('aria-checked')]);await tap('#goldAuto');const a1=await au();await tap('#goldAuto');ok('자동 사용 스위치가 실제 값과 같음',JSON.stringify([a1,await au()])==='[[true,"true"],[false,"false"]]',[a1,await au()]);
// ⑦ 크기·넘침·겹침
const fit=await ev(()=>{const q=document.getElementById('panel'),B=[...q.querySelectorAll('button,input,summary')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height>0);return {over:q.scrollWidth>q.clientWidth+1,small:B.filter(e=>{const r=(e.closest('label')||e).getBoundingClientRect();return r.height<43.5||r.width<43.5;}).map(e=>[e.textContent.slice(0,10)||e.getAttribute('aria-label'),Math.round(e.getBoundingClientRect().height)]),out:B.filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1;}).length};});
ok('옆으로 넘치지 않음',!fit.over&&!fit.out,fit);if(T)ok('손가락 크기 44 이상',!fit.small.filter(s=>!/닫기|앞으로/.test(s[0])).length,fit.small);
await ev(()=>{T4580.D().command('gold',player,{op:'rename',id:T4580.S().designs[1].id,name:'가나다라마바사아자차카타파하가나다라마바사아자차'});T4580.open();});await wait(300);ok('가장 긴 이름(24자)도 카드 안',await ev(()=>{const e=[...document.querySelectorAll('.gold-design')];return e.length>0&&e.every(x=>x.scrollWidth<=x.clientWidth+1);}));
// ⑧ 잃은 기능이 없음
await tap('[data-gold-op=clone]');ok('복제',await ev(()=>T4580.S().designs.length===4));await tap('.gold-design:nth-of-type(4) [data-gold-op=delete]');ok('삭제는 한 번 더 물음',!!await p.$('#goldDeleteConfirm'));await tap('#goldDeleteConfirm');ok('삭제',await ev(()=>T4580.S().designs.length===3));
await tap('[data-gold-op=edit]');ok('편집이 그 도안을 엶',await ev(()=>document.getElementById('goldName')?.value==='별무리'));await shot('editor');await tap('#goldBack');ok('편집 창에는 새 모양이 새지 않고, 돌아오면 다시 입힘',!!await p.$('#r4580 .up'));
await tap('#goldNew');ok('새 도안 그리기',await ev(()=>document.getElementById('goldName')?.value===''));await tap('#goldBack');
{const g=await ev(()=>{const e=document.querySelector('#r4580 summary');if(!e)return null;const r=e.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(e);const t=q.getBoundingClientRect(),x=getComputedStyle(e,'::after');return [Math.round(r.right-t.right),x.content!=='none'?parseFloat(x.width)+(parseFloat(x.right)||0):0];});ok('규칙 여는 표시가 글을 덮지 않음',!!g&&g[0]>=g[1]&&g[0]>=16,g);}
ok('규칙의 숫자가 모두 남아 있음',await ev(()=>{const t=document.querySelector('#r4580 details')?.textContent||'';return ['1단계','12','7점','3개','7단계','3초','무료','자동'].every(x=>t.includes(x));}));
await ev(()=>document.querySelector('#panel .actions, #r4580 nav') && [...document.querySelectorAll('#panel button')].find(e=>e.textContent.trim()==='은색실').click());await wait(350);await shot('silver');
ok('은색실: 저장칸 강화가 없고 기본 실검무로 돌아가는 단추가 있음',await ev(()=>!document.querySelector('[data-gold-upgrade=slots]')&&document.querySelectorAll('.up').length===5));
const dq=()=>ev(()=>[__STORYWORLD_THREADS_R243__.defaultOn(),document.getElementById('silverDefaultR243')?.getAttribute('aria-checked')]),d0=await dq();await tap('#silverDefaultR243');const d1=await dq();await tap('#silverDefaultR243');ok('은색실: 기본 실검무 함께 쓰기 스위치가 실제로 켜지고 꺼짐',JSON.stringify([d0,d1,await dq()])==='[[true,"true"],[false,"false"],[true,"true"]]',[d0,d1]);
// 예전 창에 있던 단추·칸이 새 창에도 하나도 빠짐없이 있음
for(const k of ['gold','silver']){const ids=v=>ev(([k,v])=>{__STORYWORLD_THREAD_WINDOW_R4580__?.set(v);if(k==='silver')T4580.save('초승달',0,'silver');else T4580.open();T4580.open(k);return new Promise(r=>setTimeout(()=>r([...document.querySelectorAll('#panel button,#panel input,#panel select')].map(e=>e.id||(e.dataset.goldOp?e.dataset.goldOp+':'+[...document.querySelectorAll('.gold-design')].indexOf(e.closest('.gold-design')):'')||e.dataset.goldUpgrade||e.dataset.r176||e.getAttribute('aria-label')||e.textContent.trim()).sort()),80));},[k,v]);if(k==='silver')await ev(()=>{delete player.silverR74;});const a=await ids(false);if(k==='silver')await ev(()=>{delete player.silverR74;});const z=await ids(true);ok((k==='gold'?'황금실':'은색실')+': 예전 단추가 빠짐없이 남음',a.length>10&&a.every(x=>z.includes(x)),a.filter(x=>!z.includes(x)));}
await ev(()=>{const s=T4580.S();s.archive.push({id:'old-1',name:'옛 도안',strokes:s.designs[0].strokes});T4580.open();});await wait(300);ok('이전 버전 보관 도안도 그대로 나옴',await ev(()=>/보관 도안/.test(document.getElementById('panel').textContent)&&[...document.querySelectorAll('#panel button')].some(e=>/맞바꾸기/.test(e.textContent)&&e.checkVisibility())));await ev(()=>{T4580.S().archive.length=0;T4580.open();});
// ⑨ 움직임: 강화를 눌러도 창이 다시 나타나는 움직임이 없고, 도는 것이 .3초를 넘지 않음
await wait(600);const mv=await ev(async()=>{document.querySelector('[data-gold-upgrade=damage]').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const q=document.getElementById('panel');return document.getAnimations().filter(a=>{const t=a.effect?.target;return t&&(t===q||q.contains(t)||t.contains(q));}).map(a=>[a.animationName||a.transitionProperty||a.id,a.effect.target.className||a.effect.target.id,a.effect.getTiming().duration,a.effect.getKeyframes().some(k=>k.transform&&k.transform!=='none')]);});
ok('강화를 눌러도 창이 다시 뜨지 않음',mv.every(m=>/now/.test(m[1])&&m[2]<=300&&!m[3]),mv);
// ⑩ 끄기
ok('끄면 예전 창, 켜면 새 창',await ev(()=>{const A=window.__STORYWORLD_THREAD_WINDOW_R4580__;if(!A)return null;A.set(false);T4580.open();return new Promise(r=>setTimeout(()=>{const x=!document.getElementById('r4580')&&!!document.getElementById('goldNew');A.set(true);T4580.open();setTimeout(()=>r(x&&!!document.getElementById('r4580')),80);},80));})===true);
await ev(()=>closePanel(true));ok('오류 없음',!errs.length,errs);console.log(`R4580 browser ${PH}: ${n-bad}/${n} ${bad?'FAIL':'PASS'}`);await b.close();process.exit(bad?1:0);
