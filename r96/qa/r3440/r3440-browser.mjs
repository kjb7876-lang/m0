// R3440 보스 스킬 화면에서 겹치고 잘리던 글의 완료 조건(헤드리스 크로미움·소프트웨어 렌더링. 실제 휴대폰·GPU·자연 플레이 아님).
//  SW_URL=<주소> PHASE=mp|ml|ph|se|p12|p19 [ONLY=menu,book,roll,card,hud,name,cast,hell] [OUT=그림 폴더] node r96/qa/r3440/r3440-browser.mjs
//  mp 아이폰 13 미니 세로 · ml 같은 기기 가로 · ph 844×390 · se 667×375 · p12 1280×720 · p19 1920×1080
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const DEV={mp:[375,629,1,[0,0,34,0]],ml:[812,331,1,[0,50,21,50]],ph:[844,390,1,[0,47,21,47]],se:[667,375,1,[0,0,0,0]],p12:[1280,720,0],p19:[1920,1080,0]};
const PH=process.env.PHASE||'mp',[W,H,T,INS=[0,0,0,0]]=DEV[PH],OUT=process.env.OUT||'',ONLY=(process.env.ONLY||'').split(',').filter(Boolean),want=k=>!ONLY.length||ONLY.includes(k);if(OUT)fs.mkdirSync(OUT,{recursive:true});
const rows=[],ok=(n,v,d='')=>{rows.push(!!v);console.log((v?'PASS ':'FAIL ')+PH+' '+n+(d!==''?' — '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,700):''));};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!T,isMobile:!!T,deviceScaleFactor:+(process.env.DSF||1),locale:'ko-KR',timezoneId:'Asia/Seoul'}),p=await c.newPage();p.setDefaultTimeout(120000);
const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,160)));
if(T){const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:INS[0],topMax:INS[0],right:INS[1],rightMax:INS[1],bottom:INS[2],bottomMax:INS[2],left:INS[3],leftMax:INS[3]}});}
const wait=ms=>p.waitForTimeout(ms),shot=async(k,o={})=>{if(OUT)await p.screenshot({path:`${OUT}/${PH}-${k}.jpg`,type:'jpeg',quality:90,...o});};
const until=async(f,ms=120000,a)=>{const e=Date.now()+ms;while(Date.now()<e){try{if(await p.evaluate(f,a))return true;}catch(_){}await wait(300);}return false;};
// ── 헬 난이도의 이야기 셋째 맵까지 ──
await p.goto(process.env.SW_URL,{timeout:180000,waitUntil:'domcontentloaded'});await p.locator('#campaignNew54').click();await p.locator('#slotConfirmR73').click();
const idle=()=>p.waitForFunction(()=>started&&!loading&&!window.__STORYWORLD_SAVE_SLOTS_R73__.inspect().busy,null,{timeout:240000}),clear=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await idle();await clear();await p.evaluate(()=>{for(const z of ['hub','dist00','dist01','dist02']){progress.STORY[z]=true;visited.add('STORY:'+z);for(const k of ['pre','post','body'])for(let i=0;i<4;i++)readScenes.add('STORY:'+z+':'+k+':'+i);}visited.add('STORY:dist03');player.level=62;});
for(let i=0;i<10&&await p.evaluate(()=>zone!=='dist03');i++){await idle();await clear();await p.evaluate(()=>{for(const z of ['dist00','dist01','dist02']){progress.STORY[z]=true;player.progressionR62.clears['STORY:'+z]=true;}serializeSave();/* 저장을 한 번 만들어야 열린 지역 장부가 새로 짜인다 */return enterRegion('dist03',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'hell'});});await wait(1000);}await idle();await wait(1500);await clear();
ok('헬 난이도 맵에 섰다',await p.evaluate(()=>zone==='dist03'&&room.difficultyR63==='hell'));
// 영웅이 쓰러지지 않게(보는 동안만)
await p.evaluate(()=>{window.__inv=setInterval(()=>{player.hp=Math.max(player.hp,maxHP()*(window.__band??1));},60);});
const put=n=>p.evaluate(n=>{const B=__STORYWORLD_BOSS_SKILLS_R3420__,P=B.pure,S=P.blank(),R=B.data.rows;for(let i=0;i<n;i++)P.add(S,R[(i*37+3)%R.length].id,[0,1,0,2,1,0,3,0,1,2,0,1,4,0,1,0][i%16]);const ids=new Set();for(const it of [...S.items].sort((a,b)=>b.g-a.g)){if(ids.size>=7)break;if(!ids.has(it.id)&&P.equip(S,B.uid(it)).ok)ids.add(it.id);}P.award(S);localStorage.setItem('storyworld.r3420.bossSkills',JSON.stringify(P.pack(S)));const e=new Event('storage');e.key='storyworld.r3420.bossSkills';dispatchEvent(e);},n);
await put(777);await wait(700);
// 도우미: 글이 실제로 차지한 자리(칸이 아니라 글 줄)
await p.evaluate(()=>{window.__V=e=>!!e&&e.checkVisibility({visibilityProperty:true,opacityProperty:true});
 window.__ink=e=>{if(!__V(e))return null;const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return r.width>1?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null;};
 window.__hit=(a,b,x=1)=>!!(a&&b&&a.l<b.r-x&&b.l<a.r-x&&a.t<b.b-x&&b.t<a.b-x);
 // 글 한 줄마다의 줄 수(같은 높이로 묶음)
 window.__lines=e=>{const g=document.createRange();g.selectNodeContents(e);return new Set([...g.getClientRects()].filter(r=>r.width>1).map(r=>Math.round(r.bottom/6))).size;};
 window.__r=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)};};});

if(want('menu')){ // 1) 메뉴의 정화도 단추
 await p.evaluate(()=>showMenu());await wait(1400);await shot('menu');
 const m=await p.evaluate(()=>{const o=document.getElementById('r3422Open'),s=document.getElementById('r2530Open'),t=[...document.querySelectorAll('#panel .r2293Art .t b,#panel .r2293Art .t span')].filter(__V),bad=[],B=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom};};
  for(const b of [o,s])for(const e of t)if(__hit(B(b),__ink(e),2))bad.push([b.id,e.textContent.slice(0,12),__r(b),__ink(e)]);
  if(__hit(B(o),B(s),1))bad.push(['단추끼리',__r(o),__r(s)]);for(const e of document.querySelectorAll('#panel :is(button,summary)'))if(e!==o&&e!==s&&__V(e)&&!e.contains(o)&&(__hit(B(o),B(e),2)))bad.push(['단추',e.textContent.trim().slice(0,10),__r(e)]);
  const cut=t.filter(e=>{const r=__ink(e),a=e.closest('.r2293Art').getBoundingClientRect();return !r||r.t<a.top||r.b>a.bottom||r.l<a.left||r.r>a.right;}).map(e=>e.textContent),q=B(o),h=document.elementFromPoint((q.l+q.r)/2,(q.t+q.b)/2);
  return {names:t.length,art:__V(document.querySelector('#panel .r2293Art')),bad,cut,hitOk:h===o||o.contains(h),tall:Math.round(q.b-q.t),inside:q.t>=0&&q.b<=innerHeight&&q.l>=0&&q.r<=innerWidth,btn:__r(o)};});
 ok('메뉴: 정화도 단추가 영웅 이름·레벨 줄·다른 단추를 덮지 않는다',(!m.art||m.names===2)&&!m.bad.length&&!m.cut.length,m);
 { // R3441 이름과 레벨 줄은 그림의 가장 밝은 자리 위에서도 읽힌다: 글을 지우고 찍어 그 자리 바탕의 밝기를 잰다
  const box=await p.evaluate(()=>[...document.querySelectorAll('#panel .r2293Art .t b,#panel .r2293Art .t span')].filter(__V).map(e=>({q:__ink(e),c:getComputedStyle(e).color.match(/[\d.]+/g).map(Number).slice(0,3),s:e.textContent})));
  await p.evaluate(()=>{for(const e of document.querySelectorAll('#panel .r2293Art .t b,#panel .r2293Art .t span'))e.style.setProperty('-webkit-text-fill-color','transparent','important');});const z=(await p.screenshot({type:'png'})).toString('base64');await p.evaluate(()=>{for(const e of document.querySelectorAll('#panel .r2293Art .t b,#panel .r2293Art .t span'))e.style.removeProperty('-webkit-text-fill-color');});
  const low=await p.evaluate(async([z,box])=>{const im=new Image();im.src='data:image/png;base64,'+z;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const k=im.width/innerWidth,Y=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(r)+.7152*f(g)+.0722*f(b);};
   return box.map(({q,c:o,s})=>{const d=g.getImageData(q.l*k|0,q.t*k|0,Math.max(1,(q.r-q.l)*k|0),Math.max(1,(q.b-q.t)*k|0)).data,L=[];for(let i=0;i<d.length;i+=4)L.push(Y(d[i],d[i+1],d[i+2]));L.sort((a,b)=>a-b);return [s,+((Y(...o)+.05)/(L[L.length*.95|0]+.05)).toFixed(2)];});},[z,box]);
  ok('메뉴: 이름과 레벨 글이 가장 밝은 바탕 위에서도 대비 4.5 이상',!m.art||low.length===2&&low.every(x=>x[1]>=4.5),low);if(process.env.C)console.log('대비',JSON.stringify(low));}
 ok('메뉴: 정화도 단추가 화면 안에 있고 눌리며 높이 '+(T?44:30)+' 이상',m.inside&&m.hitOk&&m.tall>=(T?44:30),m);await clear();await wait(300);}

if(want('book')){ // 2) 칭호 책과 창의 윗줄 단추
 const cut=()=>p.evaluate(()=>{const o={bar:[],card:[],n:0},P=document.querySelector('#panel .x3').getBoundingClientRect(),bar=document.querySelector('#panel .bar');
  for(const e of bar.children){const r=e.getBoundingClientRect(),q=__ink(e);if(r.right>P.right-4||r.left<P.left||e.scrollWidth>e.clientWidth+1||q&&(q.b>r.bottom-1||q.t<r.top+1||Math.abs((q.t+q.b)/2-(r.top+r.bottom)/2)>5))o.bar.push([e.textContent.slice(0,16),__r(e)]);}
  for(const e of document.querySelectorAll('#panel .t1')){o.n++;const r=e.getBoundingClientRect();for(const s of e.children){const q=__ink(s),y=s.getBoundingClientRect();if(!q||q.b>r.bottom-2||y.bottom>r.bottom-2||q.t<r.top+1||s.scrollWidth>s.clientWidth+1||s.scrollHeight>s.clientHeight+3)o.card.push([s.textContent.slice(0,24),Math.round((y.bottom-r.bottom)*10)/10,s.scrollWidth-s.clientWidth]);}}
  o.bad=o.card.length;o.card=o.card.slice(0,5);return o;});
 await p.evaluate(()=>__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.open('title'));await wait(900);await shot('book');const k=await cut();
 ok('칭호 책: 이름과 얻는 조건이 칸 안에 다 보인다',k.n>=36&&!k.bad,k);ok('칭호 책: 윗줄 단추가 잘리지 않는다',!k.bar.length,k.bar);
 await p.evaluate(()=>{const e=document.querySelector('#panel .book');e.scrollTop=1e6;});await wait(200);ok('칭호 책: 끝까지 굴리면 마지막 칸이 온전히 보인다',await p.evaluate(()=>{const e=document.querySelector('#panel .book'),l=e.lastElementChild.getBoundingClientRect(),r=e.getBoundingClientRect();return l.bottom<=r.bottom+.5&&r.bottom<=innerHeight;}));
 // 아직 못 얻은 칭호(진행 수가 붙어 글이 더 길다)
 await clear();await put(5);await p.evaluate(()=>__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.open('title'));await wait(700);await shot('book-new');const k2=await cut();ok('칭호 책(처음): 진행 수가 붙은 긴 글도 다 보인다',k2.n>=36&&!k2.bad,k2);
 await clear();await put(777);await p.evaluate(()=>{const P=__STORYWORLD_BOSS_SKILLS_R3420__,e=room.enemies.find(e=>e.boss)||room.enemies[0];if(e){room.bossRunR3420='zzzzzzzz1';P.defeated({...e,id:'x',nativeId:'dist03-boss',hp:0,deadRecorded:false});}__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.open();});await wait(700);
 const k3=await cut();await shot('bag-wait');ok('보관함(대기 있음): 윗줄 단추가 잘리지 않는다',!k3.bar.length,k3.bar);
 await p.evaluate(()=>document.querySelector('#panel [data-do=mark]').click());await wait(200);await p.evaluate(()=>document.querySelector('#panel [data-do=dup]').click());await wait(300);const k4=await cut();await shot('bag-mark');ok('여럿 지우기: 윗줄 단추가 잘리지 않는다',!k4.bar.length,k4.bar);
 const g=await p.evaluate(()=>{const g=document.querySelector('#panel .grid').getBoundingClientRect(),c=document.querySelector('#panel .cell').getBoundingClientRect();return {rows:g.height/(c.height+6),bottom:g.bottom};});ok('여럿 지우기: 칸이 두 줄 이상 보인다',g.rows>=1.9&&g.bottom<=H,g);
 await clear();await wait(1500);await p.evaluate(()=>document.getElementById('r3422Card')?.remove());}
if(want('roll')){ // R3442 보관함 굴리기: 줄을 새로 만들지 않고 돌려 쓴다. 기계 빠르기에 흔들리지 않게 '모두 다시 만들 때'와의 비로 잰다
 await clear();await put(777);await p.evaluate(()=>__STORYWORLD_BOSS_SKILL_WINDOW_R3422__.open());await wait(900);
 const same=()=>p.evaluate(()=>{const g=document.querySelector('#panel .grid'),W=__STORYWORLD_BOSS_SKILL_WINDOW_R3422__,m=g.scrollHeight-g.clientHeight,bad=[],snap=()=>[...g.querySelectorAll('.cell')].map(e=>{const q=e.getBoundingClientRect(),n=e.cloneNode(true),st=e.style;n.removeAttribute('style');return [Math.round(q.top),Math.round(q.left),Math.round(q.width),st.getPropertyValue('--c'),e.firstElementChild.style.backgroundPosition,n.className.trim(),n.dataset.u,n.getAttribute('aria-label'),n.textContent].join('|');}).sort();
  for(const k of [0,.02,.3,.31,.33,.9,1,.98,.5,.52,.48,.45,0,.01,.03,1,.99,.97]){W.page(m*k);const a=snap();W.page(m*k,true);const b=snap();if(!a.length||a.join()!==b.join())bad.push([k,a.length,b.length,a.find((x,i)=>x!==b[i])]);/* 다음 걸음이 돌려 쓰기를 하도록 조금씩 간다 */W.page(m*k+90);W.page(m*k+180);const c=snap();W.page(m*k+180,true);const d=snap();if(c.join()!==d.join())bad.push([k,'걸음',c.length,d.length,c.find((x,i)=>x!==d[i])]);}return bad;});
 const r1=await same();ok('보관함: 굴려서 본 칸이 새로 만든 칸과 그림·등급·이름·자리까지 같다',!r1.length,r1);
 await p.evaluate(()=>document.querySelector('#panel [data-do=mark]').click());await wait(200);await p.evaluate(()=>document.querySelector('#panel [data-do=dup]').click());await wait(300);const r2=await same();ok('보관함(여럿 지우기): 지울 표시도 굴려서 본 칸과 새로 만든 칸이 같다',!r2.length,r2);
 const hit=await p.evaluate(()=>{const g=document.querySelector('#panel .grid'),W=__STORYWORLD_BOSS_SKILL_WINDOW_R3422__;W.page(0);W.page(170);W.page(340);const q=g.getBoundingClientRect(),e=[.5,.4,.6,.3,.7].map(k=>document.elementFromPoint(q.left+q.width*.3,q.top+q.height*k)?.closest('.cell')).find(Boolean),u=e?.dataset.u,was=e?.classList.contains('mark');e?.click();const n=g.querySelector('.cell[data-u="'+u+'"]');return {u,was,now:n?.classList.contains('mark')};});ok('보관함: 굴린 뒤 누른 칸이 바로 그 스킬이다',!!hit.u&&hit.was!==hit.now,hit);
 const sp=await p.evaluate(()=>{const g=document.querySelector('#panel .grid'),W=__STORYWORLD_BOSS_SKILL_WINDOW_R3422__,m=g.scrollHeight-g.clientHeight,L=[],A=[],step=Math.min(160,m/41),mid=a=>a.sort((x,y)=>x-y)[a.length>>1];for(let r=0;r<3;r++){W.page(0,true);for(let i=1;i<=40;i++)L.push(W.page(step*i));for(let i=0;i<14;i++)A.push(W.page(m*((i*7)%20)/20,true));}const a=mid(L),b=mid(A);return {step:+a.toFixed(2),all:+b.toFixed(2),ratio:+(a/b).toFixed(2)};});ok('보관함: 160픽셀 굴리는 값이 모두 다시 만드는 값의 45% 이하',sp.ratio<=.45,sp);if(process.env.C)console.log('굴리기',JSON.stringify(sp));await clear();}

if(want('card')){ // 3) 얻은 순간의 쪽지
 await until(()=>!document.getElementById('r3422Card'),20000);await clear();
 const long=await p.evaluate(()=>{const R=__STORYWORLD_BOSS_SKILLS_R3420__.data.rows,B=__STORYWORLD_BOSS_SKILLS_R3420__.data.bosses,L=r=>r.name.length*1.6+(B[r.boss]?.name||'').length;return [...R].sort((a,b)=>L(b)-L(a))[0].id;});
 // 보스를 이긴 순간처럼 회복도 쪽지·보스 스킬·칭호를 한꺼번에 띄우고, 떠 있는 동안 장면마다 지켜본다
 await p.evaluate(([id,INS])=>{const B=__STORYWORLD_BOSS_SKILLS_R3420__,row=B.data.rows.find(r=>r.id===id),boss=B.data.bosses[row.boss]?.name||'',o=window.__cards={list:[],over:[],both:0,moment:0,out:[],end:false},say=(n,d)=>dispatchEvent(new CustomEvent(n,{detail:d})),t0=performance.now();let cur=null;
  const A=e=>e&&+getComputedStyle(e).opacity>.15,/* 먹 번짐이 칸보다 넓다 */box=(e,x,y)=>{const r=e.getBoundingClientRect();return {l:r.left-x,t:r.top-y,r:r.right+x,b:r.bottom+y};};
  const look=()=>{const c=document.getElementById('r3422Card'),m=document.getElementById('r2530Moment');
   if(A(m)){o.moment++;for(const e of m.querySelectorAll('b,span')){const q=__ink(e);if(q&&(q.r>innerWidth-2||q.l<0||q.b>innerHeight)&&o.out.length<2)o.out.push([e.textContent,q]);}}
   if(A(c)&&A(m)&&__hit(box(c,8,4),box(m,8,4),2)){o.both++;if(o.over.length<2)o.over.push([__r(c),__r(m)]);}
   if(A(c)&&+getComputedStyle(c).opacity>.95&&c!==cur){cur=c;const r=c.getBoundingClientRect(),k=[...c.querySelectorAll('small,b,span:not(.ico)')].map(e=>({t:e.textContent,lines:__lines(e),font:parseFloat(getComputedStyle(e).fontSize),i:__ink(e)}));
    o.list.push({at:__r(c),rows:k.map(q=>[q.t,q.lines,q.font]),bad:k.filter(q=>q.i.l<Math.max(4,INS[3])||q.i.r>innerWidth-Math.max(4,INS[1])||q.i.b>r.bottom+1||q.font<12||q.lines>(q.font>19?1:2)).map(q=>q.t)});}
   if(o.list.length>=3&&!c||performance.now()-t0>90000){o.end=true;return;}requestAnimationFrame(look);};
  say('r2100:self',{from:0,to:.5,gain:.5,name:'보스'});say('r3420:gain',{id,g:2,at:'in',boss});say('r3420:title',{titles:[B.TITLES.reduce((a,t)=>t.how.length>a.how.length?t:a).id]});say('r3420:gain',{id,g:0,at:'full',boss});look();},[long,INS]);
 let n=0,mo=false;for(let i=0;i<500&&!await p.evaluate(()=>__cards.end);i++){const q=await p.evaluate(()=>[__cards.list.length,!!document.getElementById('r3422Card'),+getComputedStyle(document.getElementById('r2530Moment')||document.body).opacity>.9&&!!document.getElementById('r2530Moment')]);if(q[0]>n&&q[1]){n=q[0];await shot('card'+n);}if(q[2]&&!mo){mo=true;await shot('moment');}await wait(150);}
 const k=await p.evaluate(()=>__cards);
 ok('쪽지: 스킬·칭호·못 얻음 셋이 모두 떴고 회복도 쪽지도 떴다',k.list.length>=3&&k.moment>0,{n:k.list.length,moment:k.moment});
 ok('쪽지: 이름은 한 줄, 설명은 두 줄 안이고 화면 안에 다 보인다',k.list.length>=3&&k.list.every(q=>!q.bad.length),k.list);
 ok('쪽지: 회복도 쪽지와 한 번도 겹치지 않는다',k.both===0,[k.both,k.over]);ok('회복도 쪽지의 글이 화면 밖으로 나가지 않는다',!k.out.length,k.out);}

if(want('hud')){ // 4) 이름 위 칭호: 체력 구간마다 '받는 피해' 글이 달라진다
 await until(()=>!/x2069(card|name)/.test(document.body.className),60000);const bad=[];let seen=0;
 for(const v of [1,.75,.6,.45,.3,.1]){await p.evaluate(v=>{window.__band=v;player.hp=maxHP()*v;updateHUD();},v);await wait(650);
  const r=await p.evaluate(()=>{const h=document.getElementById('r3422Hud'),a=__ink(h),out=[];const L=[...document.querySelectorAll('#hpBandR1440,#heroCard *,#heroStats *,#regionName,#mobileMapR74,#r2100Chip *,#questTitle,#questText')].filter(e=>e!==h&&!e.contains(h)&&!h?.contains(e)&&![...e.children].some(c=>c.textContent.trim())&&e.textContent.trim()&&__V(e));for(const e of L)if(__hit(a,__ink(e),1))out.push([e.id||e.className,e.textContent.slice(0,16),a,__ink(e)]);return {a,out,band:__V(document.getElementById('hpBandR1440')),W:innerWidth};});
  if(r.band)seen++;if(!r.a||r.a.t<0||r.a.l<INS[3]||r.a.r>W-INS[1]||r.out.length)bad.push([v,r.a?r.out:'칭호 없음']);if(v===1||v===.45)await shot('hud-'+v);}
 await p.evaluate(()=>{window.__band=1;});ok('이름 위 칭호가 어느 체력 구간에서도 다른 글과 겹치지 않는다',!bad.length&&seen>0,{seen,bad:bad.slice(0,3)});}

const ready=async()=>{for(let i=0;i<6&&!await p.evaluate(()=>room.enemies.some(e=>e.hp>0&&(e.boss||e.midboss)));i++){await p.evaluate(()=>{delete world['STORY:dist03'];progress.STORY.dist03=false;return enterRegion('dist03',null,{layer:'STORY',restore:true,difficultyR63:'hell'});});await idle();await wait(1200);await clear();}
 await until(()=>!/x2069(card|name)/.test(document.body.className)&&!document.getElementById('r3422Card'),60000);
 await p.evaluate(()=>{const e=room.enemies.find(e=>e.boss||e.midboss);e.spawnState='active';e.hp=e.maxHp=1e9;e.speed=0;window.__boss=e;room.enemies=[e];});
 await until(()=>__STORYWORLD_BOSS_SKILL_FIGHT_R3421__.load().filter(s=>readyImage(s.row.sheet.path)).length>=7,60000);};
if(want('name')){ // 6) 스킬 이름과 머리 위 이름표
 await ready();
 // 화면에 실제로 그린 글(그림판)과 글 칸(DOM)에서 스킬 이름을 찾아, 떠 있는 내내 이름표와 견준다
 const r=await p.evaluate(async()=>{const F=__STORYWORLD_BOSS_SKILL_FIGHT_R3421__,o={n:0,seen:0,over:[],out:[],small:[]};let drawn=[];const names=new Set(F.load().map(s=>s.row.name)),base=drawEffect,cv=canvas.getBoundingClientRect(),kx=cv.width/W,ky=cv.height/H,pen=document.createElement('canvas').getContext('2d');
  // 전투 글은 기록기(ctx.commands)의 글 명령으로 쌓인다: 그린 뒤 새로 쌓인 것에서 자리·크기·진하기를 읽는다
  drawEffect=function(...a){const L=ctx.commands,n=Array.isArray(L)?L.length:0,r=base.apply(this,a);if(Array.isArray(L))for(let i=n;i<L.length;i++){const c=L[i];if(c?.kind!=='text'||!names.has(String(c.text)))continue;const m=c.matrix,P=c.point,g=k=>m[k],X=P[0],Y=P[1],/* point 는 이미 화면 자리 */f=c.style.font,s=(parseFloat((/(\d+(?:\.\d+)?)px/.exec(f)||[])[1])||12)*Math.abs(g(3));pen.font=f;const w=pen.measureText(c.text).width*Math.abs(g(0));drawn.push({l:cv.left+(X-w/2)*kx,r:cv.left+(X+w/2)*kx,t0:cv.top+(Y-s*.85)*ky,b:cv.top+(Y+s*.2)*ky,al:c.style?.globalAlpha??1,s});}return r;};
  try{for(let i=0,again=0;i<4;i++){const e=__boss,p0=player;e.x=p0.x+1.8;e.y=p0.y;F.clear();const name=F.load()[i].row.name;if(!F.cast(i))continue;o.n++;let saw=false;const t0=time;for(let k=0;k<400&&time-t0<.7;k++){drawn=[];await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>requestAnimationFrame(r));
     const head=document.getElementById('r3422Head'),tags=head?[...head.querySelectorAll('b,span')].filter(__V).map(e=>[e.textContent,__ink(e)]).filter(q=>q[1]&&q[0]!==name):[];
     const dom=[...document.querySelectorAll('#r3422Head *,#r3422Said')].filter(e=>!e.children.length&&e.textContent===name&&__V(e)&&+getComputedStyle(e).opacity>.2).map(e=>({...__ink(e),s:parseFloat(getComputedStyle(e).fontSize)})),all=[...dom,...drawn.filter(q=>q.al>.15).map(q=>({l:q.l,r:q.r,t:q.t0,b:q.b,s:q.s}))];
     if(all.length)saw=true;for(const q of all){for(const [t,a] of tags)if(__hit(q,a,1.5)&&o.over.length<4)o.over.push([name,t,q,a]);if((q.l<0||q.r>innerWidth||q.t<0)&&o.out.length<3)o.out.push([name,q]);if(q.s<11&&o.small.length<2)o.small.push([name,q.s]);}}
    /* 자동 전투의 진짜 발동이 그 사이 끼어들어 이름을 바꿨으면 다시 본다 */const now=document.querySelector('#r3422Head em')?.textContent;if(!saw&&now&&now!==name&&again++<4){o.n--;i--;continue;}if(saw)o.seen++;else (o.miss||=[]).push([name,document.getElementById('r3422Head')?.outerHTML.slice(0,420),storyScene?1:0,modal?1:0]);}}finally{drawEffect=base;}return o;});
 ok('스킬 이름이 뜨고, 떠 있는 내내 머리 위 이름표와 겹치지 않는다',r.n===4&&r.seen===4&&!r.over.length&&!r.out.length&&!r.small.length,r);
 await p.evaluate(()=>{const F=__STORYWORLD_BOSS_SKILL_FIGHT_R3421__;F.clear();F.cast(1);});await wait(350);await shot('name');
 // 칭호를 숨긴 사람·머리 위 이름표를 끈 사람도 스킬 이름은 본다
 const off=await p.evaluate(async()=>{const F=__STORYWORLD_BOSS_SKILL_FIGHT_R3421__,Wn=__STORYWORLD_BOSS_SKILL_WINDOW_R3422__;Wn.set({head:false});await new Promise(r=>setTimeout(r,900));F.clear();const name=F.load()[2].row.name,n0=effects.length;F.cast(2);await new Promise(r=>setTimeout(r,60));const said=effects.some(e=>e.type==='text'&&e.text===name)||[...document.querySelectorAll('#r3422Head *,#r3422Said')].some(e=>!e.children.length&&e.textContent===name&&__V(e));Wn.set({head:true});return said;});ok('머리 위 이름표를 꺼도 스킬 이름은 뜬다',off);}

if(want('cast')){ // 5) 발동 그림: 겨눈 적 자리에서 또렷하고, 그래도 영웅은 보인다
 await ready();
 // 한 순간을 붙들고(게임 시간을 거의 멈추고) 스킬이 있을 때와 없을 때의 화면을 견준다
 await p.evaluate(()=>{const base=tick;window.__slow=false;tick=function(dt,...a){return base.call(this,window.__slow?dt*1e-5:dt,...a);};});
 const lab=async(a,b,box,hero)=>p.evaluate(async([a,b,B,Hr])=>{const get=async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);return g.getImageData(0,0,c.width,c.height);},A=await get(a),C=await get(b),k=A.width/innerWidth;
   const f=(r,g,b)=>{const q=[r,g,b].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}),x=(q[0]*.4124+q[1]*.3576+q[2]*.1805)/.95047,y=q[0]*.2126+q[1]*.7152+q[2]*.0722,z=(q[0]*.0193+q[1]*.1192+q[2]*.9505)/1.08883,h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;return [116*h(y)-16,500*(h(x)-h(y)),200*(h(y)-h(z))];};
   const run=(R)=>{let n=0,big=0,sum=0;for(let y=Math.max(0,Math.round(R.t*k));y<Math.min(A.height,R.b*k);y+=2)for(let x=Math.max(0,Math.round(R.l*k));x<Math.min(A.width,R.r*k);x+=2){const i=(y*A.width+x)*4,p=f(A.data[i],A.data[i+1],A.data[i+2]),q=f(C.data[i],C.data[i+1],C.data[i+2]),d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);n++;sum+=d;if(d>=12)big++;}return {big:+(100*big/Math.max(1,n)).toFixed(1),mean:+(sum/Math.max(1,n)).toFixed(1)};};return {fx:run(B),hero:run(Hr)};},[a,b,box,hero]);
 const list=[],N=await p.evaluate(()=>__STORYWORLD_BOSS_SKILL_FIGHT_R3421__.load().length);
 for(let i=0;i<N;i++){const g=await p.evaluate(async i=>{const F=__STORYWORLD_BOSS_SKILL_FIGHT_R3421__,e=__boss;window.__slow=false;F.clear();effects.length=0;const D=[[1.5,0],[0,1.5],[1.1,1.1],[1.1,-1.1]].filter(d=>!blocked(player.x+d[0],player.y+d[1],.35,room)),d=D[i%D.length];e.x=player.x+d[0];e.y=player.y+d[1];await new Promise(r=>setTimeout(r,500));e.x=player.x+d[0];e.y=player.y+d[1];window.__slow=true;await new Promise(r=>setTimeout(r,250));if(!F.cast(i))return null;const C=F.casts().at(-1),sh=C.s.row.sheet,life=sh.n/sh.fps;for(const q of C.rows){q.t=time-.45*life+q.k*1e3;q.hit=true;}C.end=time+1e6;/* 겨눈 자리만 본다 */
   window.__C=C;const c=canvas.getBoundingClientRect(),kx=c.width/W,ky=c.height/H,a=project(0,0),b=project(1,0),U=Math.hypot(b.x-a.x,b.y-a.y)*1.25,WW=U*F.RULE.SIZE*(F.RULE.AIM||1)*sh.scale*(C.s.trait==='w'?1.12:1)*sh.w/256*(sh.h>sh.w?256/sh.h*1.1:1),HH=WW*sh.h/sh.w,s=project(e.x,e.y),h=project(player.x,player.y),ah=actorHeight();return {name:C.s.row.name,box:{l:c.left+(s.x-WW/2)*kx,r:c.left+(s.x+WW/2)*kx,t:c.top+(s.y-HH*sh.py/sh.h)*ky,b:c.top+(s.y-HH*sh.py/sh.h+HH)*ky},hero:{l:c.left+(h.x-ah*.16)*kx,r:c.left+(h.x+ah*.16)*kx,t:c.top+(h.y-ah*.92)*ky,b:c.top+(h.y-ah*.05)*ky}};},i);if(!g){list.push({name:i,fx:{big:0},hero:{mean:99}});continue;}
  await p.evaluate(()=>{for(const e of document.querySelectorAll('#r3422Head,#r3422Said'))e.style.visibility='hidden';effects=effects.filter(e=>e.type!=='text');});await wait(500);const a=(await p.screenshot({type:'png'})).toString('base64');await shot('cast'+i);await p.evaluate(()=>{__C.rows.forEach(q=>{q.t=time+1e6;});});await wait(500);const z=(await p.screenshot({type:'png'})).toString('base64');list.push({name:g.name,...await lab(a,z,g.box,g.hero)});await p.evaluate(()=>{window.__slow=false;__STORYWORLD_BOSS_SKILL_FIGHT_R3421__.clear();for(const e of document.querySelectorAll('#r3422Head,#r3422Said'))e.style.visibility='';});}
 ok('장착한 일곱 가지 모두 겨눈 적 자리의 6% 이상이 뚜렷이 달라 보인다',list.length===7&&list.every(q=>q.fx.big>=6),list.map(q=>[q.name,q.fx.big]));
 ok('발동 그림이 영웅 몸을 가리지 않는다(몸 자리의 달라짐 평균 14 이하)',list.length===7&&list.every(q=>q.hero.mean<=14),list.map(q=>[q.name,q.hero.mean]));}

if(want('hell')){ // 헬 카드의 글
 await clear();await p.evaluate(()=>{visited.add('STORY:dist04');progress.STORY.dist03=true;__STORYWORLD_PROGRESSION_R71__.openDifficulty('dist04',null,{layer:'STORY'});});await until(()=>!!document.querySelector('.r71-difficulty-card[data-r71-tier="hell"] .x-card .r2100-rec'),30000);await p.evaluate(()=>document.querySelector('.r71-difficulty-card[data-r71-tier="hell"]').click());await wait(900);await shot('hell');
 const k=await p.evaluate(()=>{const c=document.querySelector('.r71-difficulty-card[data-r71-tier="hell"]'),x=c.querySelector('.x-card'),C=__STORYWORLD_CAMPAIGN_R63R1__,e=room.enemies[0]||{boss:true},f=C.incomingDamageFactor(e,'hell')/C.incomingDamageFactor(e,'normal'),A=__STORYWORLD_STORY_HELL_R3400__.pure,q=c.getBoundingClientRect(),bad=[];
  const kids=[...x.children].filter(__V);for(const e of [...x.querySelectorAll('*')]){if(!__V(e)||!e.textContent.trim())continue;const r=e.getBoundingClientRect();if(r.bottom>q.bottom+.5||r.right>q.right+.5||r.top<q.top-.5||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push(['넘침',e.textContent.slice(0,20)]);}
  for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++)if(__hit(__ink(kids[i]),__ink(kids[j]),1.5))bad.push(['겹침',kids[i].textContent.slice(0,16),kids[j].textContent.slice(0,16)]);
  const all=[...document.querySelectorAll('.r71-difficulty-card,.r71-difficulty-actions button')].map(e=>[e.dataset.r71Tier||e.textContent,(r=>({l:r.left,t:r.top,r:r.right,b:r.bottom}))(e.getBoundingClientRect())]);for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(__hit(all[i][1],all[j][1],.5))bad.push(['칸 겹침',all[i][0],all[j][0]]);
  if([...document.querySelectorAll('.r71-difficulty-card .x-card em')].filter(__V).length!==4)bad.push(['한마디가 안 보임']);
  return {text:x.innerText.replace(/\s+/g,' '),mob:f,boss:f*A.BITE*A.harm(90),cap:__STORYWORLD_HP_BAND_R1440__.HIT_CAP*100,bad,hit:c.getAttribute('aria-label')||''};});
 ok('헬 카드: 일반 몹과 보스의 피해 배수가 실제 값과 같다',k.text.includes(k.mob.toFixed(1)+'배')&&new RegExp('보스[^0-9]{0,6}'+Math.round(k.boss)+'배').test(k.text),k);ok('헬 카드: 한 대에 잃는 끝(최대 체력의 몫)이 적혀 있다',new RegExp('한 대에[^0-9]{0,10}'+Math.round(k.cap)+'%').test(k.text),k.text);ok('헬 카드: 넘치거나 겹치는 글이 없다',!k.bad.length,k.bad);}

ok('화면 오류 없음',!errs.length&&await p.evaluate(()=>![__STORYWORLD_BOSS_SKILL_WINDOW_R3422__,__STORYWORLD_BOSS_SKILL_FIGHT_R3421__].some(x=>x.inspect().lastError)),[errs,await p.evaluate(()=>[__STORYWORLD_BOSS_SKILL_WINDOW_R3422__,__STORYWORLD_BOSS_SKILL_FIGHT_R3421__].map(x=>x.inspect().lastError))]);
await b.close();const bad=rows.filter(x=>!x).length;console.log(`R3440 ${PH} ${rows.length-bad}/${rows.length} 통과`);process.exit(bad?1:0);
