// R2293 창 완성도(헤드리스 크로미움). 사용: SW_URL=http://127.0.0.1:4502/m0/ node r2293-browser.mjs [그림폴더]
// 스토리 창 10개 + 무한생존 창 3개를 PC 1280×720 · 1920×1080 · 휴대폰 가로 844×390 에서 연다.
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
// PHASE=story|size|surv 로 나눠 나란히 돌릴 수 있다(안 주면 모두)
const PH=process.env.PHASE||'',on=x=>!PH||PH===x;
const URL_=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c||x===''?'':' :: '+String(typeof x==='string'?x:JSON.stringify(x)).slice(0,300)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
const boot=async(ls={})=>{const c=await b.newContext({viewport:{width:1280,height:720}}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e).slice(0,160)));
 await p.addInitScript(ls=>{localStorage.setItem('storyworld.r183.scene3d','{"on":false}');for(const k in ls)localStorage.setItem(k,ls[k]);},ls);await p.goto(URL_,{waitUntil:'commit'});await p.locator('#survivalStartR600').waitFor({state:'attached',timeout:90000});return p;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const story=async p=>{await p.evaluate(()=>{document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});
 const end=Date.now()+90000;while(Date.now()<end){const s=await p.evaluate(()=>{const d=document.getElementById('r71DifficultyConfirm');if(d&&d.offsetParent)d.click();if(typeof storyScene!=='undefined'&&storyScene)for(let i=0;i<200&&storyScene;i++)advanceScene();else if(started&&!loading&&modal)closePanel(true);return started&&!loading&&!modal;});if(s)return;await wait(400);}throw Error('이야기에 못 들어감');};
const OPEN={menu:'showMenu()',settings:'showSettings()',world:'showWorld()',upgrades:'showUpgrades()',journal:'showJournal()',help:'showHelp()',gear:'__STORYWORLD_GEAR_R1032__.openGear()',passive:'__STORYWORLD_GEAR_R1032__.openPassive()',region:"showRegionInfo('dist00')",slots:"showMenu();document.getElementById('slotsOpenR73').click()"};
const go=async(p,js,ms=650)=>{await p.evaluate(js=>{try{closePanel(true);}catch(_){}(0,eval)(js);},js);await wait(ms);};
const shot=async(p,n)=>{if(OUT)await p.screenshot({path:`${OUT}/${n}.jpg`,type:'jpeg',quality:88});};
// 창 하나를 잰다: 재질·글꼴·대비·넘침·머리 고정
const measure=p=>p.evaluate(async()=>{const q=document.getElementById('panel'),cs=getComputedStyle(q),o={};
 const lin=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;},rgb=s=>{const m=/rgba?\(([^)]+)\)/.exec(s||'');if(!m)return null;const v=m[1].split(/[,\s/]+/).filter(Boolean).map(Number);return {l:.2126*lin(v[0])+.7152*lin(v[1])+.0722*lin(v[2]),a:v[3]===undefined?1:v[3]};};
 const vis=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true})&&e.getClientRects().length>0;
 // 뒤 바탕: 붓 자국은 먹, 사진은 재지 않음
 const back=e=>{for(let x=e;x;x=x===q?null:x.parentElement){const c=getComputedStyle(x),bg=rgb(c.backgroundColor),im=c.backgroundImage;if(/r2293\/(stroke|wash)/.test(im))return .011;if(bg&&bg.a>=.5)return bg.l;if(/url\(/.test(im.replace(/url\("data:image\/svg[^"]*"\)/g,'')))return null;if(/gradient\(/.test(im)){const g=(im.match(/rgba?\([^)]+\)/g)||[]).map(rgb).filter(v=>v.a>=.5);if(g.length)return g.reduce((a,v)=>a+v.l,0)/g.length;}}return null;};
 const low=[],off=[],small=[];for(const e of q.querySelectorAll('*')){if(!vis(e)||e.closest('[aria-hidden=true],option,svg,canvas,.r1269Veil'))continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&/\S/.test(n.nodeValue));if(!own)continue;const c=getComputedStyle(e),fs=parseFloat(c.fontSize);if(!fs)continue;
  if(fs<11.5)small.push(e.textContent.trim().slice(0,20)+' '+fs);if(!/Nanum Myeongjo|SWCraft|SWInk|SWGate/.test(c.fontFamily.split(',')[0]))off.push((e.id||e.className||e.tagName)+' '+c.fontFamily.slice(0,20));
  const dis=e.closest(':disabled,.locked,.r1269Locked');const bk=back(e),fg=rgb(c.color);if(bk===null||!fg||dis)continue;const k=(Math.max(bk,fg.l)+.05)/(Math.min(bk,fg.l)+.05);if(k<4.5)low.push(e.textContent.trim().slice(0,24)+' '+k.toFixed(2));}
 o.edge=/r2293\/edge/.test(cs.borderImageSource);o.paper=/r2293\/hanji/.test(cs.backgroundImage);o.low=low;o.off=off;o.small=small;o.wide=q.scrollWidth-q.clientWidth;
 const r=q.getBoundingClientRect();o.box=[r.left,r.top,innerWidth-r.right,innerHeight-r.bottom].map(Math.round);
 o.cut=[...q.querySelectorAll('button,summary')].filter(e=>vis(e)&&parseFloat(getComputedStyle(e).fontSize)&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)).map(e=>(e.id||e.textContent.trim()).slice(0,24)+' '+e.scrollWidth+'/'+e.clientWidth+' '+e.scrollHeight+'/'+e.clientHeight);
 const h=q.querySelector('h2');o.h2=h?getComputedStyle(h).fontFamily.split(',')[0].replace(/["']/g,''):'';o.h2px=h?parseFloat(getComputedStyle(h).fontSize):0;
 // 끝까지 내려도 제목과 닫기가 보이고 눌린다
 q.scrollTop=1e6;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const hr=h?.getBoundingClientRect(),c=q.querySelector('.close'),cr=c?.getBoundingClientRect();o.scrolled=q.scrollTop;o.head=!h||(hr.top>=r.top-2&&hr.bottom<=r.top+130);o.close=!c||(x=>x===c||c.contains(x))(document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2));o.foot=Math.round(r.bottom-Math.max(...[...q.querySelectorAll('*')].filter(e=>!e.children.length&&vis(e)&&!e.closest('.r2293Rail')).map(e=>e.getBoundingClientRect().bottom)));o.fade=q.scrollHeight-q.clientHeight<40||getComputedStyle(q,'::after').display!=='none';q.scrollTop=0;return o;});
const common=(n,m,phone)=>{ok(n+' 뜯긴 한지 가장자리와 닥종이 바탕',m.edge&&m.paper,[m.edge,m.paper]);ok(n+' 제목이 붓글씨',m.h2==='SWCraft'&&m.h2px>=(phone?24:32),m.h2+' '+m.h2px);ok(n+' 본문이 명조(고딕 섞임 없음)',!m.off.length,m.off.slice(0,5));ok(n+' 읽히는 대비(4.5 이상)',!m.low.length,m.low.slice(0,6));
 ok(n+' 옆으로 넘치지 않음',m.wide<=1,m.wide);ok(n+' 잘린 단추 글 없음',!m.cut.length,m.cut.slice(0,4));ok(n+' 화면 안에 들어옴',m.box.every(v=>v>=0),m.box);ok(n+' 끝까지 내려도 제목·닫기가 남음',m.head&&m.close,[m.head,m.close,m.scrolled]);ok(n+' 맨 아래 줄이 뜯긴 가장자리에 붙지 않음(10px 이상)',m.foot>=10,m.foot);ok(n+' 아래로 더 있으면 끝이 스민다',m.fade);if(!phone)ok(n+' 너무 작은 글씨 없음(12px 안팎)',!m.small.length,m.small.slice(0,5));};
const ctl=p=>p.evaluate(()=>[...document.querySelectorAll('#panel button,#panel input,#panel select,#panel summary')].filter(e=>e.checkVisibility({visibilityProperty:true,contentVisibilityAuto:true})&&e.getClientRects().length&&!e.closest('.r2293Rail')).map(e=>e.id||e.name||e.textContent.trim().slice(0,14)).sort());

const p=await boot(),s=PH&&PH!=='surv'?p:await boot();
try{ok('첫 화면은 고른 붓글씨 모습 그대로(새 가장자리를 씌우지 않음)',await p.evaluate(()=>!/r2293/.test(getComputedStyle(document.getElementById('panel')).borderImageSource)));
await Promise.all([PH==='surv'?0:story(p),(async()=>{if(!on('surv'))return;await s.evaluate(()=>document.getElementById('survivalStartR600').click());await wait(900);})()]);
// ---- 무한생존: 영웅 선택은 그대로, 난이도는 어두운 붓글씨, 강화·배치·결과 ----
const sv=async()=>{await s.evaluate(()=>{const c=[...document.querySelectorAll('#panel [data-r600hero],#panel .r600Hero')][0];c&&c.click();});await wait(900);
 ok('무한생존 난이도 창이 열린다',await s.evaluate(()=>!!document.querySelector('#panel .r600Diffs')));
 const d=await s.evaluate(()=>{const q=document.getElementById('panel'),c=getComputedStyle(q),v=(/rgba?\(([^)]+)/.exec(c.backgroundColor)||[,'255,255,255'])[1].split(',').map(Number),det=[...q.querySelectorAll('summary')].map(e=>parseFloat(getComputedStyle(e).paddingLeft));return {dark:v[0]+v[1]+v[2]<120,font:getComputedStyle(q.querySelector('.r600Diff b')||q).fontFamily.split(',')[0],n:q.querySelectorAll('.r600Diff').length,det};});
 ok('무한생존 난이도: 앞뒤 화면과 같은 어두운 붓글씨',d.dark&&/SWCraft/.test(d.font)&&d.n===4,d);ok('접는 줄에 여백이 있다',d.det.length&&d.det.every(v=>v>=10),d.det);await shot(s,'pc-s-diff');
 await s.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal'));for(let i=0;i<150;i++){if(await s.evaluate(()=>started&&!loading&&!!document.querySelector('#r600Hud.on .s')?.textContent))break;await wait(400);}await wait(800);
 await s.evaluate(()=>__STORYWORLD_HERO_DEFENSE_R720__.open());await wait(700);ok('창이 열리면 무한생존 윗줄이 비치지 않음',await s.evaluate(()=>{const e=document.getElementById('r600Hud');return !e||getComputedStyle(e).opacity==='0'||getComputedStyle(e).visibility==='hidden';}));
 await shot(s,'pc-s-place');common('영웅 배치',await measure(s));
 await s.evaluate(()=>{closePanel(true);window.__STORYWORLD_SURVIVAL_R600__.start;});ok('닫으면 윗줄이 돌아온다',await s.evaluate(()=>getComputedStyle(document.getElementById('r600Hud')).opacity!=='0'));};
const st=async()=>{if(on('story')){/* 막 들어선 순간에는 게임이 창을 한 번 닫는다(들어서는 막) → 막이 걷힌 뒤부터 잰다 */await p.waitForFunction(()=>!document.getElementById('r1138Curtain'),null,{timeout:60000}).catch(()=>{});await wait(6000);for(const n in OPEN){await go(p,OPEN[n]);await shot(p,'pc-'+n);common(n,await measure(p));}
 // 함께 하기 대기실: 게임이 그리는 것과 같은 짜임(방 코드·명단·단추)을 열어 잰다(중계 서버 없이)
 await go(p,`openPanel('<button id="coopLobbyClose62" class="close">메뉴</button><div class="eyebrow">STORYWORLD / 최대 4인</div><h2>함께 걷는 기억</h2><div class="coopRoom62"><span>방 코드</span><strong>E3464M</strong><button id="coopCopy62">코드 복사</button></div><ul class="coopRoster62"><li><span class="coopDot62 ready"></span><strong>동행자 (나)</strong><span>환도</span><small>방장</small></li></ul><p class="coopNotice62">방을 만들었습니다.</p><div class="actions"><button id="coopStart62" class="primary">함께 시작</button><button>협동 저장</button><button>방 종료</button></div><p class="small">최대 4명</p>')`,1200);await shot(p,'pc-lobby');common('함께 하기 대기실',await measure(p));
 // 창별
 await go(p,OPEN.menu);const m=await p.evaluate(()=>{const q=document.getElementById('panel'),a=q.querySelector('.r2293Art'),r=a?.getBoundingClientRect(),b=[...q.querySelectorAll('.r1015Quick button')];return {art:r?[r.width,r.height]:0,fs:Math.min(...b.map(e=>parseFloat(getComputedStyle(e).fontSize))),n:b.length,fits:q.scrollHeight<=q.clientHeight+1};});
 ok('메뉴: 지금 영웅 그림과 큰 붓글씨 목록이 한 화면에',m.art&&m.art[0]>=220&&m.art[1]>=360&&m.fs>=22&&m.n>=6&&m.fits,m);
 const f=await p.evaluate(()=>{const d=[...document.querySelectorAll('#panel details.r1015Fold')].filter(e=>e.querySelector('button'));d[0].querySelector('summary').click();const b=[...d[0].querySelectorAll('button')].filter(e=>e.getClientRects().length);return d[0].open&&b.length;});ok('메뉴: 접힌 묶음이 펼쳐지고 단추가 보인다',f>=1,f);
 await go(p,OPEN.settings,1100);const g=await p.evaluate(async()=>{const q=document.getElementById('panel'),r=[...q.querySelectorAll('.r2293Rail [data-to]')],c=[...q.querySelectorAll('input[type=checkbox]')].filter(e=>e.getClientRects().length),o={n:r.length,sw:Math.min(...c.map(e=>e.getBoundingClientRect().width)),cn:c.length};const last=r[r.length-1];if(last){last.click();await new Promise(r=>setTimeout(r,700));const t=document.getElementById(last.dataset.to);const a=t.getBoundingClientRect(),b=q.getBoundingClientRect();o.top=Math.round(a.top-b.top);o.end=q.scrollTop+q.clientHeight>=q.scrollHeight-2;}return o;});
 ok('설정: 왼쪽 갈래로 바로 간다',g.n>=5&&(g.end||g.top>=40&&g.top<=190),g);ok('설정: 켜고 끄기가 스위치 모양',g.cn>=5&&g.sw>=34,g);
 const t=await p.evaluate(()=>{const c=document.getElementById('autoMoveR1022Toggle')||document.querySelector('#panel input[type=checkbox]'),a=c.checked;c.click();const b=c.checked;c.click();return a!==b&&c.checked===a;});ok('설정: 스위치가 실제로 켜지고 꺼진다',t);
 await go(p,OPEN.world);const w=await p.evaluate(()=>{const q=document.getElementById('panel'),h=q.querySelector('h2').getBoundingClientRect().top,ch=[...q.querySelectorAll('section')].map(e=>e.getBoundingClientRect().top),im=[...q.querySelectorAll('.worldnode img')].slice(0,3).map(e=>e.getBoundingClientRect().height);return {h,ch:Math.min(...ch),im};});ok('지도: 제목이 맨 위, 지역 그림이 또렷한 크기',w.h<w.ch&&w.im.every(v=>v>=70),w);
 await go(p,OPEN.region);ok('지역 정보: 개발용 글(지역 ID·그림 경로)이 보이지 않음',await p.evaluate(()=>!/지역 ID|\.\/assets|배경:/.test(document.getElementById('panel').innerText)));ok('지역 정보: 해금·길 안내는 남음',await p.evaluate(()=>/열림/.test(document.getElementById('panel').innerText)&&!!document.getElementById('regionTravel')));
 await go(p,OPEN.upgrades);ok('강화: 기술 그림이 먹 원판 위에 또렷',await p.evaluate(()=>{const i=[...document.querySelectorAll('#panel .r115row img')].filter(e=>e.getClientRects().length);return i.length>5&&i.every(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>=34&&(/gradient/.test(c.backgroundImage)||/rgb\((1|2|3|4)?\d, /.test(c.backgroundColor));});}));
 // 회귀: 여러 번 열어도 덧붙인 것이 쌓이지 않음, 다른 창에 남지 않음
 await p.evaluate(()=>{for(let i=0;i<12;i++){showMenu();showSettings();}showMenu();});await wait(500);ok('열두 번 열어도 덧붙인 것이 하나씩',await p.evaluate(()=>document.querySelectorAll('.r2293Art').length===1&&document.querySelectorAll('.r2293Rail').length===0));
 // 끄면 예전 모습, 단추 목록은 끔·켬이 같다
 const same={};for(const n of ['menu','settings','world','gear']){await go(p,OPEN[n],900);/* 늦게 붙는 설정 줄(R1331 등)이 끝나 목록이 세 번 이어 같을 때 잰다(최대 8초) */let on=await ctl(p);for(let i=0,k=0;i<20&&k<2;i++){await wait(400);const x=await ctl(p);k=x.join()===on.join()?k+1:0;on=x;}await p.evaluate(()=>window.__STORYWORLD_UI_CRAFT_R2293__?.set(false));await wait(250);const off=await ctl(p),plain=await p.evaluate(()=>!/r2293/.test(getComputedStyle(document.getElementById('panel')).borderImageSource)&&!document.querySelector('.r2293Art,.r2293Rail'));await p.evaluate(()=>window.__STORYWORLD_UI_CRAFT_R2293__?.set(true));await wait(250);same[n]=JSON.stringify(on)===JSON.stringify(off)&&plain&&on.length>0;if(!same[n])console.log(n,'켬에만',on.filter(x=>!off.includes(x)),'끔에만',off.filter(x=>!on.includes(x)),plain);}
 ok('끄기·켜기에서 단추가 하나도 사라지지 않고, 끄면 예전 모습',await p.evaluate(()=>!!window.__STORYWORLD_UI_CRAFT_R2293__)&&Object.values(same).every(Boolean),same);
 }
 // 크기 경계: 휴대폰 가로, 큰 화면
 if(on('size'))for(const [W,H,t,ph] of [[844,390,'land',true],[1920,1080,'fhd',false]]){await p.setViewportSize({width:W,height:H});await wait(500);for(const n of ['menu','settings','world','upgrades','gear']){await go(p,OPEN[n]);await shot(p,t+'-'+n);common(t+' '+n,await measure(p),ph);}}};
await Promise.all([st(),on('surv')?sv():0]);
const er=await p.evaluate(()=>window.__STORYWORLD_UI_CRAFT_R2293__?.inspect().errors??-1);ok('꾸미는 코드 오류 0',er===0,er);ok('페이지 오류 0',!p.errs.length&&!s.errs.length,[...p.errs,...s.errs]);
}catch(e){ok('끝까지 실행',false,String(e));}
console.log(`\nR2293 browser ${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0);
