// R4180 전투 화면 정보·창·글씨. 실제 게임을 띄워 잰다(헤드리스).
//   BASE=http://127.0.0.1:4501/m0/ PHASE=pc|size|win|phone|names node r4180-browser.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire('/tmp/x.js')('playwright');
const BASE=process.env.BASE||'http://127.0.0.1:4501/m0/',PHASE=process.env.PHASE||'pc',SHOT=process.env.SHOT||'';
const PHONE=PHASE==='phone',view=PHONE?{width:844,height:390}:PHASE==='size'?{width:1280,height:720}:PHASE==='names'?{width:960,height:540}:{width:1920,height:1080};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:view,hasTouch:PHONE,isMobile:PHONE,deviceScaleFactor:1,locale:'ko-KR'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
let good=0,bad=0;const ok=(n,v,x)=>{if(v)good++;else bad++;console.log((v?'ok   ':'FAIL ')+n+(v||x===undefined?'':' :: '+JSON.stringify(x).slice(0,900)));};
const ev=(f,a)=>p.evaluate(f,a),wait=t=>p.waitForTimeout(t),shot=async n=>{if(SHOT)await p.screenshot({path:`${SHOT}/${PHASE}-${n}.jpg`,type:'jpeg',quality:92});};
const until=(f,a,t=90000)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false);
const clear=()=>ev(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await p.goto(BASE,{waitUntil:'commit'});await until(()=>typeof started!=='undefined'&&document.querySelector('#campaignNew54'));await wait(800);
await ev(()=>{const s=document.createElement('style');s.textContent='#eyelidR1091{display:none!important}';document.head.appendChild(s);document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});await until(()=>started&&!loading);await clear();
// 이야기 앞쪽 보스방(시체들이 되살아난 밤)
const Z=PHASE==='names'?'dist00':'dist04';await ev(Z=>{for(const k of Object.keys(regionById))progress.STORY[k]=true;serializeSave();delete progress.STORY[Z];delete world['STORY:'+Z];enterRegion(Z,null,{layer:'STORY',restore:true,difficultyR63:'normal'});},Z);
ok('보스방에 들어간다',await until(Z=>room?.id===Z&&!loading&&room.enemies.some(e=>e?.midboss||e?.boss),Z));await wait(1200);await clear();
await ev(()=>{const e=room.enemies.find(e=>e.boss)||room.enemies.find(e=>e.midboss&&e.spawnState==='hidden')||room.enemies.find(e=>e.midboss);window.__e=e;window.__mobs=room.enemies.filter(m=>m&&m.hp>0&&!m.boss&&!m.midboss);room.enemies=[e];e.spawnState='active';e.speed=0;e.hp=e.maxHp*.62;e.x=player.x+2.4;e.y=player.y-.6;});
// 컷신·이름 카드가 지나갈 때까지. 컷신은 건너뛰기 단추로
for(let i=0;i<14;i++){await ev(()=>{const k=[...document.querySelectorAll('button')].find(x=>/건너뛰기/.test(x.textContent)&&x.checkVisibility());k?.click();for(let i=0;i<200&&storyScene;i++)advanceScene();});await wait(1000);if(await ev(()=>!document.getElementById('bossbar').classList.contains('hidden')&&!document.querySelector('#r880.on,#r1641Cut.on')&&!document.querySelector('.r2066fade,#r1138Curtain')&&!document.body.classList.contains('x2069card')&&!document.body.classList.contains('x2069name')&&!document.body.classList.contains('r2951Cine')&&!document.body.classList.contains('r2460Cine')&&getComputedStyle(document.querySelector('header')).opacity==='1'))break;}
const hold=()=>ev(()=>{const e=window.__e;e.speed=0;e.hp=Math.max(e.hp,e.maxHp*.6);e.attackCD=99;player.hp=560;player.ego=6.2;player.resonance=400;player.storyStatus150={key:'slow',until:time+7.4};toast('기억의 조각이 가까이에 있습니다.');});
const V=`(()=>{window.__box=s=>{const e=typeof s==='string'?document.querySelector(s):s;if(!e||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return null;const r=e.getBoundingClientRect();return r.width>1&&r.height>1?[r.left,r.top,r.right,r.bottom].map(v=>+v.toFixed(1)):null;};
window.__texts=(roots,skip)=>{const out=[];for(const root of roots){const R=document.querySelector(root);if(!R)continue;const w=document.createTreeWalker(R,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode,t=n.textContent.trim(),e=n.parentElement;if(!t||e.closest(skip)||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();if(q.width<2||q.height<2||q.bottom<0||q.top>innerHeight)continue;const c=getComputedStyle(e);if(c.webkitTextFillColor==='rgba(0, 0, 0, 0)'||/^rgba\\(\\d+, \\d+, \\d+, 0\\)$/.test(c.color))continue;const k=e.offsetWidth?e.getBoundingClientRect().width/e.offsetWidth:1;out.push([t.slice(0,24),+(parseFloat(c.fontSize)*(e.currentCSSZoom||1)*(k>0&&Math.abs(k-(e.currentCSSZoom||1))>.02&&k<(e.currentCSSZoom||1)?k/(e.currentCSSZoom||1):1)).toFixed(1),(e.id?'#'+e.id:'.'+String(e.className).split(' ')[0])]);}}return out;};})()`;
await ev(V);
// 화면에 실제로 보이는 가상 글(::before/::after)까지: 기술 이름·체력 숫자
const pseudo=()=>ev(()=>[['.hotbar #attackBtn>.label',null],['.hotbar #story-wer-w>.label','::after'],['.r93-hp>b','::before'],['.r93-hp>b','::after'],['.r93-res>b','::before'],['.hotbar #attackBtn>kbd','::before'],['#navCompassR100 .guideR101','::after'],['#navCompassR100 .guideR101','::before']].map(([s,q])=>{const e=document.querySelector(s);if(!e||!e.checkVisibility())return null;const c=getComputedStyle(e,q);if(q&&(c.content==='none'||c.content==='normal'))return null;return [s+(q||''),+(parseFloat(c.fontSize)*(e.currentCSSZoom||1)).toFixed(1)];}).filter(Boolean));
const HUD=['header','footer','#navCompassR100','#noticeShelfR63R2','#x2071','#r450Beat','#r1141Narr'],SKIP='#minipanel,.cd,script,style,#fatal';
const PARTS={boss:'#bossbar',region:'header .region',menu:'#menuBtn',hero:'#heroCard #heroStats',face:'#r376Pf',slots:'.hotbar',states:'#cv80States',toast:'#toast',hint:'#hint',compass:'#navCompassR100',note:'#r1141Narr .w',guide:'#r2510Must'};
const boxes=()=>ev(P=>{const o={};for(const k in P){let s=P[k],e=document.querySelector(s);if(e&&(k==='toast'||k==='hint')&&!e.textContent.trim())e=null;o[k]=e?__box(e):null;}return o;},PARTS);
const hit=(a,b)=>a&&b&&a[2]-b[0]>2&&b[2]-a[0]>2&&a[3]-b[1]>2&&b[3]-a[1]>2;
async function combat(tag,W,H){const u=Math.min(W/1920,H/1080);await hold();await wait(900);await hold();await wait(350);
 const t=[...await ev(([r,s])=>__texts(r,s),[HUD,SKIP]),...await pseudo()],small=t.filter(x=>x[1]<16*Math.max(u,2/3)-.35);
 ok(`${tag}: 싸움 화면 글씨는 1080 기준 16픽셀 이상(${t.length}곳)`,t.length>8&&!small.length,small);
 const B=await boxes();const bar=await ev(()=>{const t=document.querySelector('#bossTitle'),z=t.currentCSSZoom||1;return {title:parseFloat(getComputedStyle(t).fontSize)*z,bar:__box('#bossbar .bar'),pct:document.querySelector('#bossbar').dataset.pct||''};});
 ok(`${tag}: 보스 체력띠가 화면 가운데(±1%)`,B.boss&&Math.abs((B.boss[0]+B.boss[2])/2-W/2)<W*.01,B.boss);
 ok(`${tag}: 보스 이름 24픽셀·띠 두께 14픽셀·폭 화면의 3할 이상(1080 기준)`,bar.title>=24*u-.5&&bar.bar&&bar.bar[3]-bar.bar[1]>=14*u-.5&&bar.bar[2]-bar.bar[0]>=W*.3,bar);
 ok(`${tag}: 보스 남은 체력이 숫자로 보인다`,/^\d+%$/.test(bar.pct),bar.pct);
 const ks=Object.keys(B).filter(k=>B[k]),over=[];for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++)if(!(ks[i]==='boss'&&ks[j]==='guide')&&hit(B[ks[i]],B[ks[j]]))over.push([ks[i],ks[j],B[ks[i]],B[ks[j]]]);
 ok(`${tag}: 화면 정보끼리 겹치지 않는다(${ks.length}개)`,ks.length>=7&&!over.length,over);
 ok(`${tag}: 화면 밖으로 나가지 않는다`,!ks.some(k=>B[k][0]<-1||B[k][1]<-1||B[k][2]>W+1||B[k][3]>H+1),ks.filter(k=>B[k][0]<-1||B[k][1]<-1||B[k][2]>W+1||B[k][3]>H+1).map(k=>[k,B[k]]));return B;}
const states=()=>ev(()=>{const r=document.getElementById('cv80States');if(!r||!r.checkVisibility())return null;return [...r.querySelectorAll('.c')].filter(e=>e.checkVisibility()).map(e=>({name:e.getAttribute('aria-label')||'',num:e.querySelector('b')?.textContent||'',art:/url\(/.test(getComputedStyle(e.querySelector('i')).backgroundImage),bad:e.classList.contains('bad'),h:e.getBoundingClientRect().height}));});
if(PHASE==='pc'){
 const B=await combat('1920',1920,1080);await shot('fight');
 const S=await states()||[];const has=re=>S.find(s=>re.test(s.name));
 ok('상태가 작은 그림 한 줄로 모인다: EGO·느린 걸음이 그림과 남은 초로',!!(has(/EGO/)?.art&&/^\d+$/.test(has(/EGO/).num)&&has(/느린 걸음/)?.art&&/^\d+$/.test(has(/느린 걸음/).num)),S);
 ok('나쁜 상태와 좋은 상태가 달리 보인다',has(/느린 걸음/)?.bad===true&&has(/EGO/)?.bad===false,S);
 const src=await ev(()=>({hp:document.getElementById('hpBandR1440')?.textContent||'',man:document.getElementById('manualBonusR274')?.textContent||'',vis:['#manualBonusR274','.footRight #awakeText'].filter(s=>document.querySelector(s)?.textContent&&__box(s))}));
 ok('흩어져 있던 두 줄(손전투·EGO 초)이 따로 떠 있지 않다',src.vis.length===0,src.vis);
 ok('그 두 줄의 뜻은 그림 줄에 남아 있다',(!src.man||S.some(s=>s.name.includes(src.man))),{src,S});
 // '받는 피해 ×…' 는 뜻을 글로 읽어야 한다(R2170 의 약속) → 구슬 옆에 그대로, 16픽셀 이상
 const hb=await ev(()=>{const e=document.getElementById('hpBandR1440');return {t:e?.textContent||'',b:e&&__box(e),fs:e?parseFloat(getComputedStyle(e).fontSize)*(e.currentCSSZoom||1):0};});ok('받는 피해 글은 구슬 옆에 읽히는 크기로 남는다',/×/.test(hb.t)&&!!hb.b&&hb.fs>=16,hb);
 ok('영웅 발밑에는 글자를 그리지 않는다(체력 줄만)',await ev(()=>{const P=CanvasRenderingContext2D.prototype,b=P.fillText,z=P.clearRect,o=[];P.clearRect=function(...a){if(this.canvas.id==='combat-hud-r51')o.length=0;/* 지우고 다시 그린 것은 화면에 남지 않는다 */return z.apply(this,a);};P.fillText=function(t,...a){if(this.canvas.id==='combat-hud-r51')o.push(String(t));return b.call(this,t,...a);};draw();P.fillText=b;P.clearRect=z;window.__feet=o;return o.filter(t=>/초$|\d+ \/ \d+/.test(t)).length===0;}),await ev(()=>window.__feet));
 // 상태가 끝나면 칸도 사라진다
 ok('손전투는 기본 공격 칸과 다른 그림이다',await ev(()=>{const c=[...document.querySelectorAll('#cv80States .c')].find(e=>/손전투/.test(e.getAttribute('aria-label')||'')),g=document.querySelector('#attackBtn img');const u=c&&getComputedStyle(c.querySelector('i')).getPropertyValue('--a');return !!u&&u!=='none'&&!!g&&!u.includes(g.src.split('/').pop());}));
 ok('받는 피해 글과 영웅 이름 줄의 글자 상자가 3픽셀 넘게 떨어진다',await ev(()=>{const a=document.getElementById('hpBandR1440'),t=[...document.querySelectorAll('#heroCard *')].find(e=>!e.children.length&&/Lv\.\d/.test(e.textContent)&&!/받는/.test(e.textContent));if(!a||!t)return false;const g=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect();},x=g(a),y=g(t);window.__gap=[x.top,x.bottom,y.top,y.bottom].map(Math.round);return y.top-x.bottom>=3;}),await ev(()=>window.__gap));console.log('INFO 간격',JSON.stringify(await ev(()=>window.__gap)));
 ok('보스와 싸우는 동안 음악 쪽지는 쉰다(곡 이름은 위 줄에 남는다)',await ev(async()=>{let n=document.getElementById('r1141Narr');if(!n)return false;n.querySelector('.w')||0;const c=n.className;n.classList.add('pc','music','on');const o=n.style.opacity;n.style.opacity='1';await new Promise(r=>setTimeout(r,900));const v=getComputedStyle(n);const r=v.visibility==='hidden'||+v.opacity<.6;window.__mus=[v.visibility,v.opacity,v.display,c,document.documentElement.className];n.className=c;n.style.opacity=o;return r&&/♪/.test(document.querySelector('header').innerText);}));
 console.log('INFO 음악',JSON.stringify(await ev(()=>window.__mus)));
 // EGO 단추 위에 뜨는 '피해 ×2.7'(R4230, 아직 없으면 같은 모양으로 세워 본다)과 상태 줄이 겹치지 않고, 걷히면 제자리로 온다
 {const G=await ev(async()=>{const b=document.getElementById('egoBtn');let e=document.getElementById('r4230Ego'),made=!e;if(!e){e=document.createElement('span');e.id='r4230Ego';e.style.cssText='position:absolute;left:-14px;right:-14px;top:-17px;text-align:center;font:700 12px/1 serif;white-space:nowrap';e.textContent='피해 ×2.7';b.appendChild(e);}
   const w=t=>new Promise(r=>setTimeout(r,t)),q=n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round);},row=document.getElementById('cv80States');e.style.display='';await w(500);const on={e:q(e),r:q(row)};e.style.display='none';await w(500);const off=q(row);if(made)e.remove();return {on,off};});
  ok('EGO 단추 위의 피해 배율과 상태 줄이 겹치지 않고, 걷히면 내려온다',G.on.r[3]<=G.on.e[1]+1&&G.off[3]>G.on.r[3]+10,G);}
 await ev(()=>{player.ego=0;player.storyStatus150=null;});await wait(900);let S2=await states()||[];for(let i=0;i<8&&S2.some(s=>/느린 걸음|EGO(?!×)/.test(s.name));i++){await wait(500);S2=await states()||[];}ok('끝난 상태는 줄에서 사라진다',!S2.some(s=>/느린 걸음|EGO(?!×)/.test(s.name)),S2);
 // 피해 숫자: 보스 얼굴·가슴(몸 가운데)을 덮지 않는다
 const N=await ev(async()=>{const e=__e,out=[];const body=()=>{const q=project(e.x,e.y),a=G4(e);return {x:q.x,h:a};};const G4=e=>{try{const c=__STORYWORLD_HIT_CENTER_R259__.centreOf(e);return project(e.x,e.y).y-c.top;}catch(_){return 0;}};
  for(let k=0;k<4;k++){fx('text',e.x,e.y,{text:k%2?'치명 984':'2320',color:k%2?'#ffd38a':'#eddfbf',life:1});const t=time;for(let i=0;i<400&&time-t<.3;i++)await new Promise(r=>requestAnimationFrame(r));const st=document.getElementById('phase1-labels').getBoundingClientRect(),q=project(e.x,e.y);for(const n of document.querySelectorAll('#phase1-labels>.n93:is(.n93b,.n93c),#phase1-labels>.n93'))if(/984|2320/.test(n.textContent)&&n.checkVisibility()&&+getComputedStyle(n).opacity>.3){const r=n.getBoundingClientRect();out.push({t:n.textContent,dx:Math.round((r.left+r.right)/2-st.left-q.x),near:Math.round(Math.min(Math.abs(r.left-st.left-q.x),Math.abs(r.right-st.left-q.x))),inside:r.left-st.left<q.x&&r.right-st.left>q.x,low:Math.round(q.y-(r.bottom-st.top)),tall:Math.round(body().h)});}
   for(let i=0;i<400&&time-t<1.1;i++)await new Promise(r=>requestAnimationFrame(r));}return out;});
 await ev(async()=>{const e=__e;fx('text',e.x,e.y,{text:'치명 984',color:'#ffd38a',life:1});const t=time;for(let i=0;i<400&&time-t<.25;i++)await new Promise(r=>requestAnimationFrame(r));});await shot('damage');
 ok('보스에게 뜬 피해 숫자는 몸 한가운데를 비킨다',N.length>=2&&N.every(n=>!n.inside),N);
 // 창을 열면 싸움 자막이 창 위로 비치지 않는다
 await ev(()=>{const e=document.getElementById('r450Beat')||(()=>{const d=document.createElement('div');d.id='r450Beat';document.body.appendChild(d);return d;})();e.textContent='그렇게 다시 죽었던 몸들이 하나씩 다시 일어나고 있었다.';e.style.opacity='1';});await wait(200);await p.keyboard.press('i');await wait(1300);
 ok('창이 열려 있는 동안 싸움 자막이 비치지 않는다',await ev(()=>modal&&(()=>{const c=getComputedStyle(document.getElementById('r450Beat'));return +c.opacity<.02||c.visibility==='hidden'||c.display==='none';})()));await shot('gear');
 const gear=await ev(()=>document.getElementById('panel').innerText);ok('장비 창에 개발용 표시·수식이 없다',/장비/.test(gear)&&!/정본|ep1a|last30|n²|n단계|×\s*n/.test(gear),gear.match(/.{0,20}(정본|ep1a|last30|n²|n단계).{0,20}/g));
}
if(PHASE==='size'){for(const [W,H] of [[1280,720],[1366,768],[1920,937],[2560,1440],[3840,2160]]){await p.setViewportSize({width:W,height:H});await wait(1100);await combat(W+'×'+H,W,H);await shot(W+'x'+H);}
 await ev(()=>localStorage.setItem('storyworld.r4180.view','off'));ok('끄기: 예전 화면으로 돌아간다',await ev(()=>{const A=window.__STORYWORLD_COMBAT_VIEW_R4180__;if(!A)return false;A.set(false);const r=!document.documentElement.classList.contains('r4180')&&!__box('#cv80States')&&!!document.getElementById('hpBandR1440');A.set(true);return r&&document.documentElement.classList.contains('r4180');}));}
if(PHASE==='win'){
 const WIN={i:'장비',k:'패시브',p:'성장',m:'지도',Escape:'메뉴'};for(const k in WIN){await clear();await wait(200);await p.keyboard.press(k);await wait(1500);const t=await ev(([s])=>__texts(['#panel'],s),[SKIP]),small=t.filter(x=>x[1]<17-.35);ok(`${WIN[k]} 창 글씨 17픽셀 이상(1080 기준, ${t.length}곳)`,t.length>5&&!small.length,small.slice(0,14));
  const fit=await ev(()=>{const r=document.getElementById('panel').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round);});{const q=await ev(()=>{const p=document.getElementById('panel');return {more:p.scrollHeight-p.clientHeight-p.scrollTop>6,mark:/svg/.test(getComputedStyle(p,'::after').backgroundImage)};});ok(`${WIN[k]} 창: 아래로 더 있으면 표시가 있고, 없으면 없다`,q.more===q.mark,q);}ok(`${WIN[k]} 창이 화면 안에 있다`,fit[0]>=0&&fit[1]>=0&&fit[2]<=1920&&fit[3]<=1080,fit);await shot('w-'+k);
  if(k==='m'){const m=await ev(async()=>{const I=[...document.querySelectorAll('#panel [data-zone] img')];for(const i of I){i.loading='eager';}await Promise.all(I.map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,8000);})));return I.map(i=>[i.closest('[data-zone]').dataset.zone,i.getAttribute('src'),i.naturalWidth]);});ok(`지도 창 그림은 지금 맵을 찍은 작은 그림이다(${m.length}곳)`,m.length>=10&&m.every(([z,s,w])=>s.endsWith('assets/r4180/map/'+z+'.webp')&&w>=320&&w<=640),m.filter(([z,s,w])=>!(s.endsWith('assets/r4180/map/'+z+'.webp')&&w>=320&&w<=640)).slice(0,6));}}
}
if(PHASE==='phone'){for(const [W,H,n] of [[844,390,'가로'],[375,629,'세로']]){await p.setViewportSize({width:W,height:H});await wait(1200);await hold();await wait(700);
  const r=await ev(()=>({on:document.documentElement.classList.contains('r4180'),row:__box('#cv80States'),boss:__box('#bossbar'),hero:__box('#heroCard')}));ok(`휴대폰 ${n}: PC 배치가 섞이지 않는다`,!r.row&&r.boss&&r.hero&&r.boss[0]>=-1&&r.boss[2]<=W+1&&r.hero[3]<=H+1,r);await shot(n);
  await ev(()=>{const e=document.getElementById('r450Beat')||(()=>{const d=document.createElement('div');d.id='r450Beat';document.body.appendChild(d);return d;})();e.textContent='그렇게 다시 죽었던 몸들이 하나씩 다시 일어나고 있었다.';e.style.opacity='1';document.getElementById('mobileSettingsR63')?.click();});await wait(1500);
  ok(`휴대폰 ${n}: 창이 열려 있는 동안 싸움 자막이 비치지 않는다`,await ev(()=>modal&&+getComputedStyle(document.getElementById('r450Beat')).opacity<.02));await clear();await wait(300);}}
// ── 이름이 한자리에 포개지지 않는다(첫 보스까지 해 본 사람이 알려 준 셋) ──
if(PHASE==='names'){
 const names=re=>ev(s=>{const re=new RegExp(s);return [...document.querySelectorAll('#phase1-labels>*')].filter(n=>re.test(n.textContent)&&n.checkVisibility({opacityProperty:true})&&+getComputedStyle(n).opacity>.1).map(n=>{const r=n.getBoundingClientRect();return [n.textContent,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];});},re);
 const piled=L=>{const o=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.min(a[3],b[3])-Math.max(a[1],b[1])>2&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>3)o.push([a,b]);}return o;};
 const put=gap=>ev(g=>{const L=__mobs.slice(0,3);room.enemies=L;L.forEach((m,i)=>{if(!m.squadLeaderR373){m.r373Name=String(m.name).replace(/ (우두머리|증원|\d+)$/,'');m.name=m.r373Name+' 우두머리';m.squadLeaderR373=true;}m.spawnState='active';m.speed=0;m.attackCD=99;m.cd=99;m.x=player.x+1.6+i*.28*g;m.y=player.y-.4-i*.28*g;/* 화면에서 같은 높이로 나란히 */});player.invincible=9;return L.length;},gap);
 ok('우두머리 셋을 세운다',await put(1)===3);await wait(2500);await put(1);await wait(600);let L=await names('우두머리');await shot('leaders');
 ok('붙어 선 우두머리 셋의 금빛 이름이 포개지지 않고 하나는 읽힌다',L.length>=1&&!piled(L).length,L);
 await put(9);await wait(900);L=await names('우두머리');ok('떨어져 서면 셋 다 이름이 보인다',L.length===3&&!piled(L).length,L);
 // 보스 분신: 이름은 본체 하나만
 await ev(()=>{const e=__e;room.enemies=[e];room.engaged=true;e.speed=0;e.hp=e.maxHp*.8;e.x=e.homeX;e.y=e.homeY;player.x=e.x+1.5;player.y=e.y+1.8;player.invincible=99;e.cd=e.attackCD=99;});
 const got=await until(()=>{player.invincible=9;player.hp=maxHP();__e.hp=__e.maxHp*.8;room.engaged=true;__e.cd=99;const S=window.__STORYWORLD_SUMMONS_R61__;S.state(__e).nextAt=0;if(!room.enemies.some(e=>e.r61Clone))window.__STORYWORLD_SUMMONS_R61__.request(__e);return room.enemies.filter(e=>e.r61Clone&&e.hp>0).length>=1;},null,100000);
 ok('보스가 분신을 낸다',got);await wait(1200);const C=await names('분신');await shot('clone');ok('분신 머리 위에는 이름을 적지 않는다',got&&C.length===0,{C,e:await ev(()=>room.enemies.map(e=>[e.name,!!e.boss,!!e.r61Clone]))});
 // 나란히 선 기믹 물건 둘의 같은 이름은 하나만
 {const T=await ev(()=>{const f=window.__STORYWORLD_BOSS_GIMMICK_R1640__?.twinOf;if(!f)return null;const at=o=>o,a={x:0,y:0},b={x:104,y:0},c={x:104,y:0,broke:1},d={x:260,y:0},e={x:104,y:60},n=(L,s)=>f(L,s,at,106,1);return {pair:[n([a,b],a),n([a,b],b)],broke:n([c,a],a),far:n([a,d],d),row:n([a,e],e),one:n([a],a),none:n(null,a)};});
  ok('나란히 겹친 기믹 이름은 하나만, 떨어졌거나 앞의 것이 부서졌으면 그대로',!!T&&!T.pair[0]&&T.pair[1]&&!T.broke&&!T.far&&!T.row&&!T.one&&!T.none,T);}
 // 처음 배우는 안내(베기·막기·비키기)와 싸움 자막이 함께 떠도 글이 포개지지 않는다
 {const tip=await until(()=>{player.invincible=9;__e.cd=__e.attackCD=99;return !!document.querySelector('#x2071.on');},null,20000);
  const V=await ev(()=>new Promise(r=>{let b=document.getElementById('r450Beat');if(!b){__STORYWORLD_BATTLE_BEATS_R450__;}b=document.getElementById('r450Beat');if(!b)return r(null);b.textContent='바람이 불어도 나뭇잎은 흔들리지 않았고, 뿌리에 묶인 천사들의 날개만이 천천히 움직였다.';b.style.opacity='1';setTimeout(()=>{const q=e=>{const a=e.getBoundingClientRect();return [a.left,a.top,a.right,a.bottom].map(Math.round);};r({t:q(document.getElementById('x2071')),b:q(b),h:innerHeight,on:!!document.querySelector('#x2071.on'),op:+getComputedStyle(b).opacity});},1200);}));await shot('tip');
  ok('배우는 안내가 떠 있다',tip&&!!V?.on,V);ok('싸움 자막이 배우는 안내 위로 비켜 선다',!!V&&V.op>.9&&V.b[3]<=V.t[1]+2&&V.b[1]>V.h*.3,V);ok('비켜 선 자막은 한 줄이라 싸움을 덮지 않는다',!!V&&V.b[3]-V.b[1]<=34,V);}
 // 재해 이름은 한 번만
 const D=await ev(()=>{const b=[],t=[];const A=__STORYWORLD_DISASTER_R330__;A.cast(__e);return new Promise(r=>setTimeout(()=>r({big:document.getElementById('r1468Banner')?.textContent||'',op:+(document.getElementById('r1468Banner')?.style.opacity||0),small:[...document.querySelectorAll('#toast,#hint')].map(e=>e.textContent)}),500));});
 ok('재해 이름은 가운데 큰 글자로 한 번만 나온다',/재해 · /.test(D.big)&&!D.small.some(s=>/재해 · /.test(s)),D);
 ok('재해가 아닌 안내는 그대로 나온다',await ev(()=>{toast('기억의 조각이 가까이에 있습니다.');return document.getElementById('toast').textContent.includes('기억의 조각');}));}
ok('쪽 오류 없음',!errs.length,errs);
console.log(`R4180 ${PHASE}: ${good}/${good+bad} 통과`);await b.close();process.exit(bad?1:0);
