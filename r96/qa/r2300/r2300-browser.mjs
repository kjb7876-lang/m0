// R2300 전투 화면 표시(헤드리스 크로미움). 사용: PHASE=surv|off|phone|story|tower SW_URL=http://127.0.0.1:4502/m0/ node r2300-browser.mjs [그림폴더]
// 글자 크기·대비·돌아가는 막·그림이 비치는 정도·자리·눌림·쉬는 동안의 일감을 실제 화면에서 잰다.
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const PH=process.env.PHASE||'',on=x=>!PH||PH===x,URL_=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c||x===''?'':' :: '+String(typeof x==='string'?x:JSON.stringify(x)).slice(0,400)));};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const boot=async(W,H,touch=false,ls={})=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:touch,isMobile:touch}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e).slice(0,160)));
 await p.addInitScript(ls=>{localStorage.setItem('storyworld.r183.scene3d','{"on":false}');for(const k in ls)localStorage.setItem(k,ls[k]);},ls);await p.goto(URL_,{waitUntil:'commit'});await p.locator('#survivalStartR600').waitFor({state:'attached',timeout:90000});return p;};
const until=async(p,f,ms=90000,a)=>{const e=Date.now()+ms;while(Date.now()<e){try{if(await p.evaluate(f,a))return true;}catch(_){}await wait(700);}return false;};
const unlock=p=>p.evaluate(()=>{__STORYWORLD_SKILL_UNLOCK_R1275__.set(false);const st=player.progressionR62;if(st)for(const s of 'QWER')st.ranks['skill'+s+'R663']=1;});
const surv=async p=>{await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));const r=await until(p,()=>started&&!loading&&room.id!=='hub'&&!!document.querySelector('#r600Hud.on .s')?.textContent&&!document.getElementById('r1138Curtain'));await unlock(p);await until(p,()=>!/x2069(card|name)/.test(document.body.className),30000);await wait(900);return r;};
// 게임 시간을 멈춘 채(값이 저절로 줄지 않게) 재사용 값을 넣고 화면이 따라오게 한다
const hold=(p,v)=>p.evaluate(async v=>{if(!window.__t0){window.__t0=tick;tick=function(){};}Object.assign(player,v);if(v.wer)for(const k in v.wer)player.storyWER.ready[player.hero+':'+k]=time+v.wer[k];delete player.wer;updateHUD();await new Promise(r=>setTimeout(r,340));updateHUD();await new Promise(r=>setTimeout(r,340));},v);
const free=p=>p.evaluate(()=>{if(window.__t0){tick=window.__t0;delete window.__t0;}});
const BTN={A:'attackBtn',S:'blinkBtn',D:'guardBtn',Q:'specialBtn',W:'story-wer-w',E:'story-wer-e',R:'story-wer-r',F:'egoBtn',SPACE:'autoBtn'};
// 숫자가 앉는 가운데를 뺀 둘레에서 그림이 얼마나 또렷한지(밝기 흩어짐)
const vivid=async(p,id)=>{const r=await p.evaluate(id=>{const i=document.querySelector('#'+id+' img').getBoundingClientRect();return {x:i.x,y:i.y,width:i.width,height:i.height};},id);const buf=await p.screenshot({clip:r});
 return p.evaluate(async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const n=im.width,h=im.height,c=document.createElement('canvas');c.width=n;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,n,h).data,v=[];for(let y=0;y<h;y++)for(let X=0;X<n;X++){const dx=(X/n-.5)*2,dy=(y/h-.5)*2,q=Math.hypot(dx,dy);if(q<.42||q>.86)continue;const o=(y*n+X)*4;v.push(.2126*d[o]+.7152*d[o+1]+.0722*d[o+2]);}const m=v.reduce((a,b)=>a+b,0)/v.length;return [Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length),m];},buf.toString('base64'));};
const api=p=>p.evaluate(()=>{try{return window.__STORYWORLD_HUD_CRAFT_R2300__.inspect();}catch(_){return null;}});
const box=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round);},sel);
const slot=(p,id)=>p.evaluate(id=>{const e=document.getElementById(id),cd=e.querySelector('.cd'),c=cd&&getComputedStyle(cd),r=e.getBoundingClientRect();return {cls:e.className,p:parseFloat(getComputedStyle(e).getPropertyValue('--p'))||0,text:cd?cd.textContent:'',size:c?parseFloat(c.fontSize):0,k:e.dataset.k||'',n:e.dataset.n||'',need:e.dataset.need||'',real:{specialBtn:player.specialCD,blinkBtn:player.blinkCD,egoBtn:player.egoCD}[id]??(player.storyWER.ready[player.hero+':'+id.slice(-1)]-time),x:r.x,w:r.width};},id);

if(on('surv')){const p=await boot(1280,720);ok('무한생존에 들어갔다',await surv(p));
 const f0=await p.evaluate(()=>({kbd:[...document.querySelectorAll('.skill kbd')].map(k=>k.textContent).join('|'),foot:document.querySelector('footer').getBoundingClientRect().height,head:document.querySelector('header').getBoundingClientRect().height}));
 ok('키 글은 그대로',f0.kbd==='A / J / 1|S / 2|D / 3|Q / 4|F / 5|SPACE|W|E|R',f0.kbd);
 ok('아래 띠·위 띠가 높아지지 않았다(120·44)',f0.foot<=120&&f0.head<=44,[f0.foot,f0.head]);
 await hold(p,{hp:777,resonance:70,blinkCD:0,specialCD:0,egoCD:0,attackCD:0,ego:0,wer:{w:0,e:0,r:0}});
 const ready={};for(const k of ['S','Q','W','E','R','F'])ready[k]=await vivid(p,BTN[k]);
 const order=await p.evaluate(B=>Object.entries(B).map(([k,id])=>[k,document.getElementById(id).getBoundingClientRect().x]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]).join(' '),BTN);
 ok('Q·W·E·R 이 나란히 가운데 모여 있다',order==='A S D Q W E R F SPACE',order);
 const S=await Promise.all(Object.entries(BTN).map(async([k,id])=>[k,await slot(p,id)]));
 ok('칸마다 가장 먼저 쓰는 키 하나가 크게 보인다',S.every(([k,s])=>s.k===k),S.map(([k,s])=>k+':'+s.k).join());
 const kf=await p.evaluate(()=>[...document.querySelectorAll('.skill kbd')].map(k=>{const c=getComputedStyle(k,'::before');return [parseFloat(c.fontSize),c.content,k.getBoundingClientRect().width|0];}));ok('키 글자 12px 이상',kf.every(x=>x[0]>=12&&x[1]!=='none'),kf);
 const nm=await p.evaluate(()=>['w','e','r'].map(s=>{const e=document.getElementById('story-wer-'+s);return [e.title,e.dataset.n];}));ok('W·E·R 에 "본편 W" 대신 진짜 기술 이름',nm.every(x=>x[0]&&x[0]===x[1]&&!/본편/.test(x[1])),nm);
 const cut=await p.evaluate(()=>[...document.querySelectorAll('.skill .label')].map(l=>[l.textContent,l.scrollWidth-l.clientWidth]).filter(x=>x[1]>1));ok('기술 이름이 잘리지 않는다',!cut.length,cut);
 // 재사용: 밸런스 PR(R2360, +30%)로 길어진 값도 그대로 따라온다
 await hold(p,{blinkCD:4,specialCD:13,egoCD:6,wer:{w:9.1,e:10.4,r:26}});let q=await slot(p,BTN.Q),w=await slot(p,BTN.W),r=await slot(p,BTN.R),s=await slot(p,BTN.S);
 ok('걸린 순간 막이 가득(1.3배로 길어진 값 포함)',[q,w,r,s].every(x=>x.p>.97&&x.p<=1),[q.p,w.p,r.p,s.p]);ok('숫자가 게임의 남은 시간과 같다',q.text==='13'&&s.text==='4'&&[q,w,r,s].every(x=>+x.text===Math.ceil(x.real-1e-6)),[q,w,r,s].map(x=>[x.text,x.real]));const M=[q,w,r].map(x=>x.real);
 ok('남은 시간 숫자 22px 이상',q.size>=22&&w.size>=22,[q.size,w.size]);
 const dim={};for(const k of ['S','Q','W','E','R','F'])dim[k]=await vivid(p,BTN[k]);const keep=Object.fromEntries(Object.keys(dim).map(k=>[k,+(dim[k][0]/ready[k][0]).toFixed(2)])),dark=Object.fromEntries(Object.keys(dim).map(k=>[k,+(dim[k][1]/ready[k][1]).toFixed(2)]));
 ok('도는 동안에도 어느 기술인지 그림이 보인다(또렷함 .3 이상 남음)',Object.values(keep).every(v=>v>=.3),keep);ok('준비된 때와 도는 때가 확실히 다르다(그림 밝기 .8 이하)',Object.values(dark).every(v=>v<=.8),dark);
 if(OUT)await p.screenshot({path:OUT+'/pc-cd.jpg',type:'jpeg',quality:92});
 await hold(p,{blinkCD:1,specialCD:6.5,wer:{w:4.55,e:10.4,r:6.5}});q=await slot(p,BTN.Q);w=await slot(p,BTN.W);r=await slot(p,BTN.R);
 ok('반이 지나면 막도 반, 4분의 1 남으면 4분의 1',Math.abs(q.p-.5)<.02&&[q,w,r].every((x,i)=>Math.abs(x.p-x.real/M[i])<.02)&&r.p<.27,[q,w,r].map((x,i)=>[x.p,x.real/M[i]]));
 await hold(p,{specialCD:8});q=await slot(p,BTN.Q);ok('도는 중에 다시 걸리면 막도 다시 가득',q.p>.97,q.p);
 await hold(p,{blinkCD:.04,specialCD:0,wer:{w:0,e:0,r:0}});q=await slot(p,BTN.Q);s=await slot(p,BTN.S);ok('끝나면 막·숫자·도는 표시가 모두 사라진다',q.p<.02&&!q.text&&!/x-cd/.test(q.cls)&&!s.text&&!/x-cd/.test(s.cls),[q,s]);
 // 자원 부족
 await hold(p,{egoCD:0,resonance:29.9});let f=await slot(p,BTN.F);ok('공명 29 에서는 F 칸이 "공명 30" 으로 못 쓴다고 알린다',/x-no/.test(f.cls)&&/30/.test(f.need),f);
 await hold(p,{resonance:30});f=await slot(p,BTN.F);ok('공명 30 이면 바로 풀린다',!/x-no/.test(f.cls),f);
 // 체력·자원·레벨
 const hp=async v=>{await hold(p,v);return p.evaluate(()=>{const o=document.querySelector('.r93-orb.r93-hp'),b=o.querySelector('b'),r=document.querySelector('.r93-orb.r93-res'),lv=document.querySelector('#r2300Lv');return {cur:b.dataset.c,max:b.dataset.m,px:parseFloat(getComputedStyle(b,'::before').fontSize),w:o.getBoundingClientRect().width,rpx:parseFloat(getComputedStyle(r.querySelector('b'),'::before').fontSize),low:o.classList.contains('low'),lv:lv?.textContent,lvpx:lv?parseFloat(getComputedStyle(lv).fontSize):0,xp:lv?parseFloat(getComputedStyle(lv).getPropertyValue('--x')):-1,raw:b.textContent,player:[player.hp,maxHP(),player.level]};});};
 const mx=await p.evaluate(()=>maxHP());let h=await hp({hp:mx});ok('체력 숫자가 크다(20px 이상)·자원 14px 이상',h.px>=20&&h.rpx>=14,h);ok('체력 구슬이 커졌다(76px 이상)',h.w>=76,h.w);
 ok('지금 체력과 최대 체력이 게임 값과 같다',+h.cur===Math.ceil(h.player[0])&&+h.max===Math.round(h.player[1]),h);
 h=await hp({hp:mx*.31});ok('31% 는 아직 위험 표시가 아니다',!h.low,h);h=await hp({hp:mx*.29});ok('29% 는 위험 표시',h.low,h);h=await hp({hp:1});ok('체력 1 도 1 로 보인다',h.cur==='1',h);
 ok('레벨이 따로 크게 보이고 게임 값과 같다(13px 이상)',+h.lv===h.player[2]&&h.lvpx>=13,h);ok('경험치가 레벨 둘레에 0~1 로',h.xp>=0&&h.xp<=1,h.xp);
 await hold(p,{hp:mx*.6});
 // 자리: 겹침·넘침 없음, 모두 눌림
 for(const [W,H] of [[1280,720],[1366,768],[1920,1080],[1100,700]]){await p.setViewportSize({width:W,height:H});await wait(900);const g=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom];};
   const over=(a,b)=>a&&b?Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])):0;const sk=[...document.querySelectorAll('.skill')].filter(e=>e.getClientRects().length),hits=sk.filter(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !(t===e||e.contains(t));}).map(e=>e.id);
   const items=['#r376Pf','.r93-hp','.r93-res','#heroName','#r2100Chip','#r2300Lv'].map(s=>[s,R(s)]).concat(sk.map(e=>['#'+e.id,R('#'+e.id)]));const bad=[];for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if([a[0],b[0]].includes('#r2300Lv')&&[a[0],b[0]].includes('#r376Pf'))continue;const o=over(a[1],b[1]);if(o>12)bad.push(a[0]+'×'+b[0]+' '+Math.round(o));}
   return {bad,hits,out:items.filter(x=>x[1]&&(x[1][0]<0||x[1][2]>innerWidth+.5||x[1][3]>innerHeight+.5)).map(x=>x[0]),bar:sk.length?Math.max(...sk.map(e=>e.getBoundingClientRect().right))-Math.min(...sk.map(e=>e.getBoundingClientRect().left)):0};});
  ok(`${W}×${H} 서로 겹치지 않고 화면 안에 있다`,!g.bad.length&&!g.out.length,[g.bad,g.out]);ok(`${W}×${H} 기술 칸이 모두 눌린다`,!g.hits.length,g.hits);if(W===1280)ok('기술 줄이 예전(688px)보다 넓지 않다',g.bar<=688,g.bar);if(OUT)await p.screenshot({path:`${OUT}/pc-${W}.jpg`,type:'jpeg',quality:90});}
 await p.setViewportSize({width:1280,height:720});await wait(700);
 // 쉬는 동안 일감: 값이 안 바뀌면 화면 요소를 하나도 건드리지 않는다
 const idle=await p.evaluate(async()=>{let n=0;const seen=[];const ob=new MutationObserver(l=>{for(const m of l){const e=m.target.nodeType===1?m.target:m.target.parentElement;if(e&&(e.closest('.skill')||e.closest('.r93-orbs')||e.id==='r2300Lv')){n++;if(seen.length<5)seen.push((e.id||e.className)+' '+(m.attributeName||m.type));}}});ob.observe(document.querySelector('footer'),{subtree:true,attributes:true,childList:true,characterData:true,attributeFilter:['class','style','data-k','data-n','data-c','data-m','data-need']});for(let i=0;i<40;i++){window.__STORYWORLD_HUD_CRAFT_R2300__?.paint();}ob.takeRecords().forEach(()=>n++);ob.disconnect();return {n,seen};});
 ok('바뀐 것이 없으면 화면 요소를 건드리지 않는다',!!(await api(p))&&idle.n===0,idle);
 const cost=await p.evaluate(()=>{const X=window.__STORYWORLD_HUD_CRAFT_R2300__;if(!X)return 99;player.specialCD=9;const t=performance.now();for(let i=0;i<300;i++){player.specialCD=9-i*.02;X.paint();}return (performance.now()-t)/300;});ok('한 번 그리는 데 0.25ms 이하',cost<=.25,cost);
 await free(p);
 // 단추가 그대로 일한다
 const used=await p.evaluate(async()=>{player.blinkCD=0;player.specialCD=0;document.getElementById('blinkBtn').click();const a=player.blinkCD;return a>0;});ok('눌러서 블링크가 나간다',used);
 ok('오류 없음',!p.errs.length&&!(await api(p))?.stats.errors,[p.errs,(await api(p))?.lastError]);
 await p.context().close();}
if(on('off')){const o=await boot(1280,720,false,{'storyworld.r2300.hud':'off'});await surv(o);const z=await o.evaluate(()=>[document.documentElement.classList.contains('r2300'),!!document.getElementById('r2300Lv'),document.querySelector('#specialBtn')?.dataset.k||'']);ok('끄면 예전 모습 그대로',!z[0]&&!z[1]&&!z[2],z);await o.context().close();}

// 작은 휴대폰 가로: 아직 게임 전이라 숨어 있는 아래 띠가 쪽을 옆으로 넓혀 시작 단추를 화면 밖으로 밀지 않는다
if(on('small'))for(const [W,H] of [[667,375],[640,360],[812,375]]){const p=await boot(W,H,true);await until(p,()=>!!document.getElementById('campaignNew54')?.getClientRects().length,60000);await p.evaluate(()=>document.getElementById('campaignNew54').click());await wait(2500);
 const g=await p.evaluate(()=>{const e=document.getElementById('slotConfirmR73'),r=e.getBoundingClientRect(),t=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);return {page:document.documentElement.scrollWidth,l:r.left,t:r.top,r:r.right,b:r.bottom,hit:!!t&&(t===e||e.contains(t))};});
 ok(`${W}×${H} 첫 화면이 화면보다 넓어지지 않는다`,g.page<=W,g);ok(`${W}×${H} 새 게임 시작 단추가 화면 안에 있고 눌린다`,g.l>=0&&g.t>=0&&g.r<=W&&g.b<=H&&g.hit,g);await p.context().close();}
if(on('phone')){const p=await boot(844,390,true);ok('휴대폰 가로 무한생존에 들어갔다',await surv(p));await hold(p,{hp:777*.25,resonance:66,blinkCD:4});await wait(500);
 const g=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>+v.toFixed(1));},hb=document.querySelector('.r93-hp b'),bl=document.querySelector('#touchActionsR100 button[data-r1021="blink"]');
  return {card:R('#heroCard'),hp:R('.r93-hp'),chip:R('#r2100Chip'),home:R('#r1124TouchHomeBtn'),blink:R('#touchActionsR100 button[data-r1021="blink"]'),hero:R('#r1021Hero'),boss:R('#bossbar'),hud:R('#r600Hud'),spell:R('#bossSpell'),px:hb?parseFloat(getComputedStyle(hb,'::before').fontSize):0,low:!!document.querySelector('.r93-hp.low'),p:bl?parseFloat(getComputedStyle(bl).getPropertyValue('--p'))||0:-1,cdpx:bl?parseFloat(getComputedStyle(bl.querySelector('i')).fontSize):0,lv:document.getElementById('r2300Lv')?.getClientRects().length?document.getElementById('r2300Lv').textContent:''};});
 ok('체력 숫자 18px 이상',g.px>=18,g.px);ok('체력 25% 위험 표시',g.low);ok('회피 단추에 도는 막과 20px 이상 숫자',g.p>.9&&g.cdpx>=20,[g.p,g.cdpx]);
 ok('단추가 손가락 크기(44px 이상)',[g.blink,g.hero,g.home,g.chip].every(r=>r&&r[2]-r[0]>=43.9)&&[g.blink,g.hero,g.home].every(r=>r[3]-r[1]>=43.9),[g.blink,g.hero,g.home,g.chip]);
 ok('보스 띠에 뜻 모를 작은 글(추적 / 거리 조절)이 없다',!g.spell,g.spell);const area=r=>r?(r[2]-r[0])*(r[3]-r[1]):0;ok('왼쪽 아래 표시가 예전(190×116)보다 넓게 가리지 않는다',!!g.card&&area([g.card[0],Math.min(g.card[1],g.chip?.[1]??999),g.card[2],g.card[3]])<=190.5*116.5,[g.card,g.chip]);
 ok('레벨이 휴대폰에도 보인다',+g.lv>0,g.lv);const T=['card','boss','hud','blink','hero','home'];const over=(a,b)=>a&&b?Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])):0;const bad=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)if(over(g[T[i]],g[T[j]])>8)bad.push(T[i]+'×'+T[j]);ok('표시끼리 겹치지 않는다',!bad.length,bad);
 if(OUT)await p.screenshot({path:OUT+'/phone.jpg',type:'jpeg',quality:92});await free(p);ok('오류 없음(휴대폰)',!p.errs.length&&!!(await api(p))&&!(await api(p)).stats.errors,p.errs);await p.context().close();}

if(on('story')){const p=await boot(1280,720);await p.evaluate(()=>{document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});
 const step=()=>{const d=document.getElementById('r71DifficultyConfirm');if(d&&d.getClientRects().length){d.click();return false;}if(typeof storyScene!=='undefined'&&storyScene)for(let i=0;i<200&&storyScene;i++)advanceScene();else if(started&&!loading&&modal)closePanel(true);return started&&!loading&&!modal&&!document.getElementById('r1138Curtain');};
 await until(p,step);await p.evaluate(()=>{enterRegion('dist00',null,{layer:'STORY',restore:true});});
 ok('스토리 보스가 있는 지역(dist00)에 들어갔다',await until(p,()=>{const d=document.getElementById('r71DifficultyConfirm');if(d&&d.getClientRects().length){d.click();return false;}if(storyScene){for(let i=0;i<200&&storyScene;i++)advanceScene();return false;}if(started&&!loading&&modal&&room.id!=='hub')closePanel(true);return room.id==='dist00'&&room.enemies.some(e=>e.hp>0)&&!loading&&!modal&&!document.getElementById('r1138Curtain');}));await unlock(p);await wait(800);
 const st=await p.evaluate(()=>[getComputedStyle(document.querySelector('.hotbar')).opacity,document.body.className]);
 await hold(p,{specialCD:9});const s2=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,700));return +getComputedStyle(document.querySelector('.hotbar')).opacity;});ok('싸우지 않을 때도 기술이 도는 동안은 또렷하다(.9 이상)',s2>=.9,[s2,st]);
 // 보스 띠
 const bs=await p.evaluate(async()=>{const L=room.enemies,was=room.engaged,e=L.find(x=>x.hp>0&&x.spawnState!=='hidden');if(!e)return {none:L.length};const keep=[e.boss,e.hp];e.boss=true;e.hp=e.maxHp*.6;room.enemies=[e];room.engaged=true;updateHUD();await new Promise(r=>setTimeout(r,500));updateHUD();window.__STORYWORLD_HUD_CRAFT_R2300__?.paint();
  const bar=document.querySelector('#bossbar .bar'),r=bar.getBoundingClientRect(),t=document.getElementById('bossTitle'),pc=getComputedStyle(document.getElementById('bossbar'),'::after');const o={h:r.height,w:r.width,title:parseFloat(getComputedStyle(t).fontSize),pct:document.getElementById('bossbar').dataset.pct||'',lag:!!bar.querySelector('.r2300Lag'),fill:document.getElementById('bossHP').style.width,shown:document.getElementById('bossbar').getClientRects().length};
  e.hp=e.maxHp*.002;updateHUD();window.__STORYWORLD_HUD_CRAFT_R2300__?.paint();o.last=document.getElementById('bossbar').dataset.pct||'';[e.boss,e.hp]=keep;room.enemies=L;room.engaged=was;updateHUD();return o;});
 const bf=await p.evaluate(()=>{const o=[];for(const e of [document.getElementById('bossbar'),...document.querySelectorAll('#bossbar *')])for(const q of [null,'::before','::after']){const c=getComputedStyle(e,q),t=q?c.content:[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();if(t&&t!=='none'&&t!=='normal'&&t!=='""'&&!/Myeongjo|SWInk|Serif/.test(c.fontFamily))o.push([e.id||e.className,q,t,c.fontFamily]);}return o;});ok('보스 띠의 글과 숫자가 모두 명조',!bf.length,bf);
 ok('보스 띠가 또렷하다(높이 8px 이상·이름 14px 이상)',bs.h>=8&&bs.title>=14,bs);ok('남은 체력 60% 를 숫자로, 마지막 한 방울은 1%',bs.pct==='60%'&&bs.last==='1%',bs);ok('방금 깎인 만큼이 잠깐 남아 보인다',bs.lag,bs);
 if(OUT)await p.screenshot({path:OUT+'/story.jpg',type:'jpeg',quality:92});await free(p);ok('오류 없음(스토리)',!p.errs.length&&!!(await api(p))&&!(await api(p)).stats.errors,p.errs);await p.context().close();}

if(on('tower')){const p=await boot(1280,720);await surv(p);await p.evaluate(()=>__STORYWORLD_TOWER_R1431__.enter({floor:3}));await until(p,()=>{const b=document.querySelector('#r1487Card button[data-c="full3d"]');if(b){b.click();return true;}return false;},40000);
 ok('무한의 탑 완전 3D 에 들어갔다',await until(p,()=>{const h=document.getElementById('r1487Hud');return h&&getComputedStyle(h).display!=='none'&&getComputedStyle(h.querySelector('.r87-load')).display==='none';},60000));await wait(1500);
 const g=await p.evaluate(()=>{const L=[...document.querySelectorAll('#r1487Hud .slots span')];return {n:L.length,img:L.map(s=>{const i=s.querySelector('img');return [s.dataset.s,!!(i&&i.naturalWidth),s.dataset.k||''];}),px:parseFloat(getComputedStyle(document.querySelector('#r1487Hud .r87-hero .nm')).fontSize),hp:document.querySelector('#r1487Hud .r87-hero')?.dataset.hp||'',text:L.map(s=>s.textContent).join('|')};});
 ok('기술 칸마다 그림이 있다(고정 칸은 글)',g.n===9&&g.img.filter(x=>x[0]!=='lock').every(x=>x[1]),g.img);ok('칸 글자(키·이름)는 그대로 남아 있다',/A공격\|S블링크\|D공명\|Q고유기\|W기술1\|E기술2\|R기술3\|FEGO\|5고정/.test(g.text.replace(/\d(?=\|S)/,'')),g.text);
 const seep=await p.evaluate(()=>[...document.querySelectorAll('footer *,#bossbar,#navCompassR100')].filter(e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&(e.children.length===0)&&e.getBoundingClientRect().width>1).map(e=>e.id||e.className||e.tagName));ok('완전 3D 에서는 쿼터뷰 아래 띠가 비쳐 나오지 않는다',!seep.length,seep);
 const cov=await p.evaluate(()=>[...document.querySelectorAll('#r1487Hud .slots span')].map(e=>{const k=getComputedStyle(e,'::before'),n=getComputedStyle(e,'::after'),h=e.clientHeight;return [e.dataset.k,parseFloat(k.top)+parseFloat(k.height),h-parseFloat(n.bottom)-parseFloat(n.height)];}).filter(x=>!(x[2]>=x[1]+1)));ok('탑: 키 쪽지가 이름을 덮지 않는다',!cov.length,cov);
 ok('체력을 숫자로도 보여 준다',/^\d{1,3}%$/.test(g.hp),g.hp);
 if(OUT)await p.screenshot({path:OUT+'/tower3.jpg',type:'jpeg',quality:92});
 await p.keyboard.down('q');await wait(250);await p.keyboard.up('q');const c=await until(p,()=>{const s=document.querySelector('#r1487Hud .slots [data-s="skill"]');return /x-cd/.test(s.className)&&parseFloat(s.style.getPropertyValue('--p'))>.05&&/^\d+$/.test(s.dataset.cd||'');},9000);ok('Q 를 쓰면 도는 막과 남은 초가 나온다',c);if(OUT)await p.screenshot({path:OUT+'/tower3-cd.jpg',type:'jpeg',quality:92});
 ok('오류 없음(탑)',!p.errs.length&&!!(await api(p))&&!(await api(p)).stats.errors,p.errs);await p.context().close();}
await b.close();console.log(`\nR2300 browser ${PH||'all'} ${pass}/${pass+fail}`);process.exit(fail?1:0);
