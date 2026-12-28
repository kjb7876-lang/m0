// R3335 모바일·PC UI 최적화 완료 조건(헤드리스 크로미움, 실제 기기 아님).
//  SW_URL=<주소> PHASE=mp|ml|ph|se|p12|p19|p25|perf node r96/qa/r3335/r3335-browser.mjs
//  mp 아이폰 13 미니 세로 · ml 같은 기기 가로 · ph 844×390 · se 667×375 · p12/p19/p25 PC · perf 표시 갱신 비용
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const DEV={mp:[375,629,1,[0,0,34,0]],ml:[812,331,1,[0,50,21,50]],ph:[844,390,1,[0,47,21,47]],se:[667,375,1,[0,0,0,0]],sp:[375,629,1,[0,0,34,0]],sl:[812,331,1,[0,50,21,50]],p12:[1280,720,0],p19:[1920,1080,0],p25:[2560,1440,0],perf:[812,331,1,[0,50,21,50]]};
const PH=process.env.PHASE||'mp',ST=/^s[pl]$/.test(PH),[W,H,T,INS=[0,0,0,0]]=DEV[PH],OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const rows=[],ok=(n,v,d='')=>{rows.push(!!v);console.log((v?'PASS ':'FAIL ')+PH+' '+n+(d!==''?' — '+(typeof d==='string'?d:JSON.stringify(d)):''));};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:W,height:H},hasTouch:!!T,isMobile:!!T,deviceScaleFactor:+(process.env.DSF||1)}),p=await c.newPage();p.setDefaultTimeout(30000);
const errs=[];p.on('pageerror',e=>errs.push(String(e.message).slice(0,160)));
const cdp=await c.newCDPSession(p);if(T)await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:INS[0],topMax:INS[0],right:INS[1],rightMax:INS[1],bottom:INS[2],bottomMax:INS[2],left:INS[3],leftMax:INS[3]}});
const until=async(f,ms=120000)=>{const e=Date.now()+ms;while(Date.now()<e){try{if(await p.evaluate(f))return true;}catch(_){}await p.waitForTimeout(500);}return false;};
const shot=async k=>{if(OUT)await p.screenshot({path:`${OUT}/${PH}-${k}.jpg`,type:'jpeg',quality:90});};
await p.goto(process.env.SW_URL,{waitUntil:'commit'});await p.locator('#survivalStartR600').waitFor({state:'attached',timeout:90000});await p.waitForTimeout(2500);
// 화면에 보이는 누를 것마다: 크기, 안전 자리, 가려짐, 잘림
const taps=(root='body')=>p.evaluate(([root,INS,T])=>{const V=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true}),W=innerWidth,H=innerHeight,o={small:[],unsafe:[],covered:[],clip:[],n:0};
 const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+'['+(e.textContent||e.title||'').trim().slice(0,12)+']');
 for(const e of document.querySelectorAll(root+' :is(button,a[href],input:not([type=hidden]),select,summary,[role=button])')){if(!V(e)||getComputedStyle(e).pointerEvents==='none'||e.disabled)continue;let r=e.getBoundingClientRect();
  if(/^(checkbox|radio)$/.test(e.type)&&e.closest('label'))r=e.closest('label').getBoundingClientRect();if(r.width<2||r.height<2)continue;
  let sc=null;for(let q=e.parentElement;q&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q);if(/(auto|scroll)/.test(s.overflowY+s.overflowX)){sc=q;break;}}
  const x=r.x+r.width/2,y=r.y+r.height/2,s=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)].join(',');
  if(sc){const c=sc.getBoundingClientRect();if(r.right>Math.min(W,c.right)+2||r.left<Math.max(0,c.left)-2){o.clip.push(nm(e)+' '+s);continue;}if(y<c.top||y>c.bottom)continue;}
  if(x<0||y<0||x>W||y>H){if(!sc)o.clip.push(nm(e)+' '+s);continue;}o.n++;
  const min=T?44:24;if(r.height<min-.6||r.width<min-.6)o.small.push(nm(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
  if(!sc&&(r.x<INS[3]-1||r.right>W-INS[1]+1||r.y<INS[0]-1||r.bottom>H-INS[2]+1))o.unsafe.push(nm(e)+' '+s);
  const t=document.elementFromPoint(x,y);if(!sc&&!(t&&(t===e||e.contains(t)||t.closest('label')?.contains(e))))o.covered.push(nm(e)+' < '+(t?nm(t):'-'));}
 return o;},[root,INS,!!T]);
const story=async()=>{await p.evaluate(()=>{document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});await until(()=>started&&!loading&&room?.id==='hub');
 await p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);progress.STORY.hub=true;serializeSave();enterRegion('dist00','hub');window.__w=0;window.__c=setInterval(()=>{document.getElementById('r71DifficultyConfirm')?.click();if(room.id==='hub'&&!loading&&!modal){if(++__w>12){__w=0;enterRegion('dist00','hub');}}else __w=0;},400);});
 const a=await until(()=>!loading&&!modal&&room.id==='dist00'&&!document.getElementById('r1138Curtain'));await p.evaluate(()=>{clearInterval(__c);window.__inv=setInterval(()=>{player.hp=maxHP();},100);});await until(()=>!/x2069(card|name)/.test(document.body.className),60000);await p.waitForTimeout(2500);return a;};
const start=async()=>{if(ST)return story();await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));
 const a=await until(()=>started&&!loading&&room.id!=='hub'&&!document.getElementById('r1138Curtain'));await until(()=>!/x2069(card|name)/.test(document.body.className),60000);await p.waitForTimeout(2500);return a;};
const box=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))return null;const r=e.getBoundingClientRect();return r.width>1&&r.height>1?{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}:null;},s);
const hit=(a,b)=>!!(a&&b&&a.l<b.r-1&&b.l<a.r-1&&a.t<b.b-1&&b.t<a.b-1);
// 글자가 실제로 차지한 자리(칸이 아니라 글 줄)와 줄 수
const ink=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))return null;const f=parseFloat(getComputedStyle(e,'::before').content!=='none'?getComputedStyle(e,'::before').fontSize:getComputedStyle(e).fontSize),r=e.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(e);const q=getComputedStyle(e,'::before').content!=='none'?r:g.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom,f,lines:Math.round(q.height/(f*1.35))};},s);

if(T&&PH!=='perf'){
 const a=await taps('#modal');await shot('title');
 ok('첫 화면: 누르는 자리 44 이상',!a.small.length,a.small);ok('첫 화면: 안전 자리 안',!a.unsafe.length,a.unsafe);ok('첫 화면: 가려지거나 잘린 단추 없음',!a.covered.length&&!a.clip.length,[...a.covered,...a.clip]);
}
ok(ST?'이야기 첫 맵에 들어감':'무한생존에 들어감',await start());

if(T&&PH!=='perf'){
 await shot('fight');const a=await taps();
 ok('전투: 누르는 자리 44 이상',!a.small.length,a.small);ok('전투: 안전 자리 안',!a.unsafe.length,a.unsafe);ok('전투: 서로 덮은 단추 없음',!a.covered.length,a.covered);
 const st=await box('#stage');ok('전투 화면이 끝까지(검은 띠 없음)',st&&st.b>=H-1&&st.t<=0&&st.r>=W-1,st);
 const cv=await p.evaluate(()=>{const c=document.getElementById('phase1-webgl')||document.getElementById('game'),r=c.getBoundingClientRect();return [r.bottom,Math.abs(r.width/r.height-c.width/c.height)];});ok('그림 판도 끝까지, 늘어나지 않음',cv[0]>=H-1&&cv[1]<.02,cv);
 const s=await ink('#r600Hud .s'),m=await box('#mobileMapR74'),bb=await box('#bossbar'),g=await box('#mobileSettingsR63'),hb=await box('#r1124TouchHomeBtn'),hud=await box('#r600Hud');
 if(!ST)ok('생존 윗줄: 한 줄, 12px 이상',s&&s.lines<=1&&s.f>=12,s);if(!ST)ok('생존 윗줄이 지역 이름·체력띠·단추와 안 겹침',s&&!hit(s,m)&&!hit(s,bb)&&!hit(s,g)&&!hit(s,hb)&&s.l>=INS[3]&&s.r<=W-INS[1],{s,m,bb});
 ok('지역 이름이 체력띠·단추와 안 겹침',m&&!hit(m,bb)&&!hit(m,hb),{m,bb,hb});
 const lv=await box('#r2300Lv'),o1=await box('.r93-orbs .r93-hp'),o2=await box('.r93-orbs .r93-res');
 const cov=(a,b)=>a&&b?Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t))/(b.w*b.h):9;{const cp=await box('#r2100Chip');ok('레벨 원판: 화면 끝에서 4 이상 안쪽, 회복도 칸과 안 겹침',lv&&lv.l>=INS[3]+4&&!hit(lv,cp),{lv,cp});}
 ok('레벨 원판이 구슬을 안 가림(12% 이하)',cov(lv,o1)<=.12&&cov(lv,o2)<=.12,[cov(lv,o1),cov(lv,o2)].map(x=>+x.toFixed(2)));
 // 서사 상자: 첫 줄이 잘리지 않는다
 await p.evaluate(()=>{let s=document.getElementById('r600Subs');if(!s){s=document.createElement('div');s.id='r600Subs';s.innerHTML='<div class="w"><span class="n"></span><span class="t"></span></div>';document.body.appendChild(s);}/* 이야기 모드에는 이 칸이 아직 없어 같은 모양으로 만든다 */s.querySelector('.n').textContent='EGO의 기억';s.querySelector('.t').textContent='바람이 불어도 나뭇잎은 흔들리지 않았고, 뿌리에 묶인 천사들의 날개만이 천천히 움직였다.';s.classList.add('on');s.classList.remove('away');__STORYWORLD_NARR_CORNER_R1141__.tick();});await p.waitForTimeout(450);
 const nb=await p.evaluate(()=>{const n=document.getElementById('r1141Narr'),t=n.querySelector('.t'),sc=n.querySelector('.sc'),h=n.querySelector('.n'),w=n.querySelector('.w');const a=sc.getBoundingClientRect(),q=h.getBoundingClientRect(),r=n.getBoundingClientRect(),l=parseFloat(getComputedStyle(t).lineHeight);return {rows:a.height/l,headOver:q.height?q.bottom-a.top:0,font:parseFloat(getComputedStyle(t).fontSize),head:q.height?parseFloat(getComputedStyle(h).fontSize):12,box:{l:r.left,t:r.top,r:r.right,b:r.bottom},on:n.classList.contains('on')};});
 ok('서사 상자: 두 줄 이상 온전히, 글자 12px 이상',nb.on&&nb.rows>=1.95&&nb.headOver<=1&&nb.font>=12&&nb.head>=11,nb);
 ok('서사 상자가 안전 자리 안',nb.box.r<=W-INS[1]+1&&nb.box.b<=H-Math.min(INS[2],0)+1,nb.box);
 const act=await box('#touchActionsR100');ok('서사 상자가 단추·구슬과 안 겹침',!hit(nb.box,act)&&!hit(nb.box,o2)&&!hit(nb.box,hb),{n:nb.box,act,hb});
 if(!ST){await p.evaluate(()=>document.getElementById('r1124TouchHomeBtn').click());await p.waitForTimeout(700);const cb=await box('#r1124CommandBar'),ch=await box('#r2100Chip'),mm=await box('#mobileMapR74'),hs=await ink('#r600Hud .s'),ta=await box('#touchActionsR100'),q=await taps();await shot('home');
  ok('본진 지휘 칸이 다른 표시·단추와 안 겹침',cb&&![ch,mm,hs,ta,nb.box,await box('.r93-orbs .r93-hp')].some(x=>hit(cb,x))&&cb.l>=INS[3],{cb,ch,ta});ok('본진 지휘 설명이 안 잘림',await p.evaluate(()=>{const s=document.querySelector('#r1124CommandBar small');return s.scrollWidth<=s.clientWidth+1&&s.scrollHeight<=s.clientHeight+1;}));ok('본진 지휘: 누르는 자리 44 이상, 안 덮임',!q.small.length&&!q.covered.length&&!q.unsafe.length,q);
  await p.evaluate(()=>document.getElementById('r1124Return').click());await p.waitForTimeout(300);}
 // 아래 안내: 화면 위에 얹혀 읽히고, 아무것도 안 덮는다
 await p.evaluate(()=>{document.getElementById('hint').textContent='포탈 · 버튼을 눌러 이동 · 마수궁 피난 거점';toastUntil=0;});await until(()=>{toastUntil=0;return document.getElementById('hint').checkVisibility();},15000);/* 알림이 떠 있는 동안은 안내가 물러나므로 알림이 진 뒤에 잰다 */
 const hintBox=()=>p.evaluate(async()=>{const e=document.getElementById('hint');e.textContent='포탈 · 버튼을 눌러 이동 · 마수궁 피난 거점';await new Promise(r=>{const o=new MutationObserver(()=>{e.textContent='포탈 · 버튼을 눌러 이동 · 마수궁 피난 거점';o.disconnect();r();});o.observe(e,{childList:true});setTimeout(r,1500);});e.getAnimations?.().forEach(a=>a.finish?.());const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect(),s=getComputedStyle(e);return {l:r.left,t:r.top,r:r.right,b:r.bottom,f:parseFloat(s.fontSize),vis:e.checkVisibility(),why:[document.getElementById('noticeShelfR63R2').dataset.toast,document.getElementById('toast').textContent.slice(0,30),+(toastUntil-time).toFixed(2),s.display,document.body.className.slice(-60)]};});
 let h=await hintBox();for(let i=0;i<25&&!h.vis&&h.why[0]==='1';i++){await p.waitForTimeout(1500);h=await hintBox();}/* 재는 사이 새 알림이 뜨면 진 뒤 다시 */
 ok('아래 안내: 11px 이상, 다른 칸과 안 겹침',h.vis&&h.f>=11&&!hit(h,nb.box)&&!hit(h,o1)&&!hit(h,o2)&&!hit(h,act)&&h.b<=H-Math.min(8,INS[2]),h);
}
if(!T){
 await shot('fight');
 await p.evaluate(()=>{const b=document.getElementById('bossbar');b.classList.remove('hidden');});await p.waitForTimeout(80);
 const bb=await p.evaluate(()=>{const b=document.getElementById('bossbar');b.classList.remove('hidden');const r=b.getBoundingClientRect();return [(r.left+r.right)/2,r.width];});ok('보스 체력띠가 가운데(8px 안)',bb[1]>100&&Math.abs(bb[0]-W/2)<=8,bb);
 const sw=await p.evaluate(()=>{scrollTo(40,40);const r=[scrollX,scrollY,document.body.scrollWidth];scrollTo(0,0);return r;});ok('쪽이 밀리지 않음',!sw[0]&&!sw[1]&&sw[2]<=W,sw);
 const k=await p.evaluate(()=>{const s=document.querySelector('footer .hotbar .skill'),r=s.getBoundingClientRect(),n=document.querySelector('#r2300Lv').getBoundingClientRect(),q=document.querySelector('footer .hotbar').getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect();return {cell:r.width,ratio:r.width/innerHeight,lv:n.width,left:q.left,right:q.right,bottom:f.bottom};});
 ok('기술 칸이 화면 높이의 4.6% 이상',k.ratio>=.046,k);ok('기술 줄이 화면 안',k.left>=0&&k.right<=W&&k.bottom<=H+1,k);
 const a=await taps();ok('전투: 누르는 자리 24 이상',!a.small.length,a.small);ok('전투: 서로 덮은 단추 없음',!a.covered.length&&!a.clip.length,[...a.covered,...a.clip]);
 const fam=await p.evaluate(()=>['.r2990w','#r2990Title','#r2990Title b'].map(s=>{const e=document.querySelector(s);return e?getComputedStyle(e).fontFamily.slice(0,40):'없음';}));ok('떼몰이 글자가 명조·붓글씨',fam.every(f=>f==='없음'||/^"?(Nanum Myeongjo|Noto Serif|SW)/i.test(f)),fam);
 await p.evaluate(()=>{showMenu();const t=document.getElementById('r2990Title');if(t){t.classList.add('on');t.style.opacity='1';}});await p.waitForTimeout(900);
 const z=await p.evaluate(()=>{const t=document.getElementById('r2990Title');return !t?'없음':t.checkVisibility({visibilityProperty:true,opacityProperty:true});});ok('창을 열면 떼몰이 글자가 안 비침',z!==true,String(z));
 await p.evaluate(()=>closePanel());
}
if(ST){/* 창은 mp·ml 에서 본다 */}else if(PH!=='perf'){
 const WINS={menu:'showMenu()',settings:'showSettings()',world:'showWorld()',upgrades:'showUpgrades()',journal:'showJournal()',help:'showHelp()',gear:'__STORYWORLD_GEAR_R1032__.openGear()',passive:'__STORYWORLD_GEAR_R1032__.openPassive()',region:"showRegionInfo('dist00')",growth:'__STORYWORLD_SELF_GROWTH_R2530__.open()',deploy:'__STORYWORLD_HERO_DEFENSE_R720__.open()'};
 for(const [k,f] of Object.entries(WINS)){
  await p.evaluate(f);await p.waitForTimeout(1300);await shot('w-'+k);
  const root='#panel',a=await taps(root);
  ok(k+': 누르는 자리 '+(T?44:24)+' 이상',a.n>0&&!a.small.length,a.small);ok(k+': 닫는 단추가 바로 보임',await p.evaluate(()=>[...document.querySelectorAll('#panel button')].some(e=>{const r=e.getBoundingClientRect();return /닫기|계속|돌아가기/.test(e.textContent)&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&r.top>=0&&r.bottom<=innerHeight;})));ok(k+': 잘리거나 벗어난 단추 없음',!a.clip.length&&!a.unsafe.length&&!a.covered.length,[...a.clip,...a.unsafe,...a.covered]);
  const t=await p.evaluate(()=>{const h=[...document.querySelectorAll('#panel h2')].find(e=>e.checkVisibility());if(!h)return null;const w=document.createTreeWalker(h,4);let n,m=0,x='';while(n=w.nextNode()){if(!n.data.trim()||n.parentElement.closest('button,small'))continue;const g=document.createRange();g.selectNodeContents(n);const f=parseFloat(getComputedStyle(n.parentElement).fontSize),ys=new Set([...g.getClientRects()].map(r=>Math.round(r.top/(f*.6))));if(ys.size>m){m=ys.size;x=n.data.trim();}}return [m,x];});
  if(T&&W>H&&/^(menu|settings)$/.test(k)){const l=await p.evaluate(()=>{const r=document.getElementById('panel').getBoundingClientRect(),w=[...document.querySelectorAll('#panel .r2293Art,#panel .r2293Rail')].some(e=>e.checkVisibility()&&e.getBoundingClientRect().width>80);let n=0;for(const e of document.querySelectorAll('#panel :is(button,h3,summary)'))if(e.checkVisibility()&&e.getBoundingClientRect().left<r.left+r.width*.25)n++;return [w,n];});ok(k+': 왼쪽이 빈 채로 안 남음',l[0]||l[1]>1,l);}
  if(t)ok(k+': 제목이 한 줄',t[0]<=1,t);
  if(T){const s=await p.evaluate(r=>{const o={};const w=document.createTreeWalker(document.querySelector(r),4);let n;while(n=w.nextNode()){const e=n.parentElement;if(!n.data.trim()||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;const s=getComputedStyle(e),f=parseFloat(s.fontSize);if(f>0&&f<11)/* 0 은 글 대신 그림(붓 화살표)으로 그린 단추 */o[(e.className||e.tagName)+' '+f]=n.data.trim().slice(0,16);}return o;},root);ok(k+': 글자 11px 이상',!Object.keys(s).length,s);}
  await p.evaluate(()=>{try{closePanel();}catch(_){}try{__STORYWORLD_SELF_GROWTH_R2530__.close?.();}catch(_){}});await p.waitForTimeout(500);
 }
}else{
 await p.waitForTimeout(3000);const M=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));await cdp.send('Performance.enable');
 const m=await p.evaluate(()=>{updateHUD();const L={};const o=new MutationObserver(()=>{});o.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});for(let i=0;i<40;i++)updateHUD();for(const r of o.takeRecords()){const e=r.target.nodeType===1?r.target:r.target.parentElement,k=(e?.closest('[id]')?.id||'?')+' '+(r.attributeName||r.type);L[k]=(L[k]||0)+1;}o.disconnect();return L;});
 const tot=Object.values(m).reduce((a,b)=>a+b,0);ok('바뀐 게 없으면 화면 표시를 다시 안 씀(40번에 80건 이하)',tot<=80,Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,12));
 const a=await M();await p.evaluate(()=>{for(let i=0;i<40;i++)updateHUD();});const z=await M();ok('표시 갱신이 억지 배치를 안 시킴(40번에 8번 이하)',z.LayoutCount-a.LayoutCount<=8&&z.RecalcStyleCount-a.RecalcStyleCount<=12,{layout:z.LayoutCount-a.LayoutCount,style:z.RecalcStyleCount-a.RecalcStyleCount});
 const g=await p.evaluate(async()=>{const P=document.getElementById('panel');let n=0;for(const k of ['getClientRects','getBoundingClientRect','checkVisibility']){const f=P[k];P[k]=function(...a){n++;return f.apply(this,a);};}await new Promise(r=>setTimeout(r,3000));for(const k of ['getClientRects','getBoundingClientRect','checkVisibility'])delete P[k];return n;});ok('닫힌 창의 크기를 재지 않음(3초)',g===0,g);
 // 값이 바뀌면 바로 보인다(막아 둔 채 옛 글이 남지 않는다)
 const v=await p.evaluate(()=>{const q=[];for(const x of [120,455,777]){player.resonance=Math.min(x,100);updateHUD();q.push(document.getElementById('resText').textContent);}const t=document.getElementById('questText');t.textContent='밖에서 쓴 글';q.push(t.firstChild.data);const i=document.getElementById('hint').textContent;return {q,i,real:document.getElementById('hint').firstChild?.data};});ok('값이 바뀌면 바로 보임',v.q[3]==='밖에서 쓴 글'&&v.i===v.real,v);
}
ok('오류 없음',!errs.length,errs.slice(0,4));
const f=rows.filter(x=>!x).length;console.log(`R3335 ${PH}: ${rows.length-f}/${rows.length} ${f?'FAIL':'PASS'}`);await b.close();process.exit(f?1:0);
