// R2530 자아 회복도 전용 성장 화면 — 실제 브라우저(헤드리스 크로미움). GPU·실기기 확인은 아니다.
//  사용: SW_URL=http://127.0.0.1:4530/m0/ PHASE=pc|big|land|fight node r2530-browser.mjs [그림폴더]   (PHASE 넷은 나란히 돌려도 된다)
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const URL_=process.env.SW_URL||'http://127.0.0.1:4530/m0/',PH=process.env.PHASE||'pc',OUT=process.argv[2]||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const ok=(n,c,d)=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+PH+' '+n+(c||d===undefined?'':' :: '+JSON.stringify(d).slice(0,420)));};const wait=ms=>new Promise(r=>setTimeout(r,ms));
const VP={pc:{width:1280,height:720},big:{width:1920,height:1080},land:{width:844,height:390},fight:{width:1280,height:720}}[PH],touch=PH==='land';
const SELF=v=>JSON.stringify({v:1,story:v[0],survival:v[1],claims:{},miss:{}});
const b=await chromium.launch({args:['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']}),c=await b.newContext({viewport:VP,hasTouch:touch,isMobile:touch}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(ls=>{for(const k in ls)if(localStorage.getItem(k)===null)localStorage.setItem(k,ls[k]);},{'storyworld.r183.scene3d':'{"on":false}','storyworld.r2100.self':SELF([12,4.5]),'storyworld.r2530.growth':JSON.stringify({seen:14,log:[{name:'뿌리의 문지기',where:'악마화 나무의 정원',gain:1,to:16.5}]})});
const shot=n=>OUT?p.screenshot({path:`${OUT}/${PH}-${n}.jpg`,type:'jpeg',quality:88}):0,ev=(f,a)=>p.evaluate(f,a);
const settle=async()=>{const end=Date.now()+90000;while(Date.now()<end){if(await ev(()=>{const d=document.getElementById('r71DifficultyConfirm');if(d&&d.offsetParent)d.click();if(typeof storyScene!=='undefined'&&storyScene)for(let i=0;i<200&&storyScene;i++)advanceScene();else if(started&&!loading&&modal)closePanel(true);return started&&!loading&&!modal&&!document.getElementById('r1138Curtain');}))return;await wait(300);}throw Error('이야기 시작이 안 됨');};
const put=v=>ev(v=>{localStorage.setItem('storyworld.r2100.self',v);},SELF(v));// 회복도는 게임이 저장을 불러올 때 합친다 → 큰 값만 의미가 있다
await p.goto(URL_,{waitUntil:'commit'});await p.locator('#campaignNew54').waitFor({state:'attached',timeout:90000});
await ev(()=>{document.getElementById('campaignNew54').click();document.getElementById('slotConfirmR73').click();});await settle();await wait(2500);await settle();
const G=()=>ev(()=>window.__STORYWORLD_SELF_GROWTH_R2530__?.inspect?.()||null),has=await ev(()=>!!window.__STORYWORLD_SELF_GROWTH_R2530__);ok('새 화면이 올라와 있음',has);
const num=()=>ev(()=>({n:document.getElementById('r2530Num')?.textContent,m:document.getElementById('r2530Mult')?.textContent,s:document.getElementById('r2530Stage')?.textContent}));
const done=()=>p.waitForFunction(()=>window.__STORYWORLD_SELF_GROWTH_R2530__?.inspect().busy===false,null,{timeout:15000}).then(()=>true,()=>false);
// 화면 한 장을 잰다: 화면 밖·겹침·작은 글·흐린 글·잘림
const measure=()=>ev(()=>{const q=document.querySelector('#panel .r2530Self');if(!q)return null;const vis=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getClientRects().length>0,o={out:[],small:[],low:[],cut:[],over:[],tap:[]};
 const lin=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4;},L=s=>{const m=(/rgba?\(([^)]+)\)/.exec(s)||[])[1];if(!m)return null;const v=m.split(/[,\s/]+/).filter(Boolean).map(Number);return {l:.2126*lin(v[0])+.7152*lin(v[1])+.0722*lin(v[2]),a:v[3]??1};};
 const texts=[];for(const e of q.querySelectorAll('*')){if(!vis(e)||e.closest('[aria-hidden=true]'))continue;const own=[...e.childNodes].filter(n=>n.nodeType===3&&/\S/.test(n.nodeValue));if(!own.length)continue;const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect(),cs=getComputedStyle(e),t=e.textContent.trim().slice(0,18);
  if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)o.out.push([t,Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]);if(parseFloat(cs.fontSize)<12)o.small.push([t,cs.fontSize]);
  let bk=null;for(let x=e;x&&!bk;x=x.parentElement){const d=x.dataset.bg||x.closest?.('[data-bg]')===x&&x.dataset.bg;if(d)bk=L(d);const k=L(getComputedStyle(x).backgroundColor);if(!bk&&k&&k.a>.6)bk=k;}const f=L(cs.color);if(bk&&f){const k=(Math.max(bk.l,f.l)+.05)/(Math.min(bk.l,f.l)+.05);if(k<4.5)o.low.push([t,+k.toFixed(2)]);}
  if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')o.cut.push(t);for(let x=e.parentElement;x&&x!==q;x=x.parentElement){const X=x.getBoundingClientRect();if(getComputedStyle(x).overflow!=='visible'&&(r.top<X.top-2||r.bottom>X.bottom+2||r.left<X.left-2||r.right>X.right+2)){o.cut.push('부모에 잘림 '+t);break;}}texts.push([t,r,e]);}
 for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const [a,A,x]=texts[i],[b,B,y]=texts[j];if(x.contains(y)||y.contains(x))continue;const w=Math.min(A.right,B.right)-Math.max(A.left,B.left),h=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(w>3&&h>5)o.over.push([a,b,Math.round(w),Math.round(h)]);}
 for(const e of q.querySelectorAll('button')){const r=e.getBoundingClientRect();if(vis(e)&&(r.width<40||r.height<40))o.tap.push([e.textContent.trim().slice(0,12),Math.round(r.width),Math.round(r.height)]);}
 const p=document.getElementById('panel');o.scroll=[p.scrollWidth-p.clientWidth,p.scrollHeight-p.clientHeight];const r=p.getBoundingClientRect();o.full=[r.left,r.top,innerWidth-r.right,innerHeight-r.bottom].map(Math.round);return o;});
const common=(n,m)=>{ok(n+': 화면을 가득 채운 전용 창',m&&m.full.every(v=>Math.abs(v)<=1),m?.full);if(!m)return;ok(n+': 화면 밖으로 나간 글 없음',!m.out.length,m.out);ok(n+': 12px 보다 작은 글 없음',!m.small.length,m.small);ok(n+': 글이 읽히는 대비 4.5 이상',!m.low.length,m.low);ok(n+': 서로 겹친 글 없음',!m.over.length,m.over);ok(n+': 잘린 글 없음',!m.cut.length,m.cut);ok(n+': 단추가 손가락으로 누를 만함(40px 이상)',!m.tap.length,m.tap);ok(n+': 굴릴 필요 없음',m.scroll.every(v=>v<=1),m.scroll);};
// 초상의 밝기: 한 자리(비율)의 평균 밝기
const lum=(x,y,r)=>ev(([x,y,r])=>{const c=document.getElementById('r2530Face');if(!c)return null;const k=document.createElement('canvas');k.width=k.height=24;const g=k.getContext('2d',{willReadFrequently:true}),B=window.__STORYWORLD_SELF_GROWTH_R2530__.pure.BOX;g.drawImage(c,(x-r)*c.width,(y-r)*c.width,2*r*c.width,2*r*c.width,0,0,24,24);const d=g.getImageData(0,0,24,24).data;let s=0;for(let i=0;i<d.length;i+=4)s+=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)*d[i+3]/255;return s/576;},[x,y,r]);

if(PH!=='fight'){
 // ── 메뉴에서 열기 ──
 await ev(()=>showMenu());await wait(900);const e=await ev(()=>{const b=document.getElementById('r2530Open');if(!b)return null;const r=b.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),p=document.getElementById('panel');return {t:b.textContent.replace(/\s+/g,' ').trim(),hit:h===b||b.contains(h),w:r.width,h:r.height,scroll:p.scrollHeight-p.clientHeight,n:document.querySelectorAll('#r2530Open').length};});await shot('0-menu');
 ok('메뉴에 여는 단추 하나, 지금 회복도가 보임',e&&e.n===1&&/자아 회복도/.test(e.t)&&/16\.5%/.test(e.t),e);ok('메뉴 단추가 가려지지 않고 눌림',e&&e.hit&&e.h>=40,e);if(PH==='pc')ok('메뉴가 여전히 한 화면에 들어감',e&&e.scroll<=1,e);
 if(e)await p.locator('#r2530Open').click();await wait(350);const g1=await G();/* 그림 찍기가 장면보다 오래 걸릴 수 있어 먼저 잰다 */await shot('1-return');
 // ── 지난번 본 14% 에서 지금 16.5% 까지 조각이 돌아오는 장면 ──
 ok('열면 지난번 본 값에서부터 오르는 장면이 시작됨',g1?.busy===true,g1);ok('장면이 6초 안에 끝남',has&&await done());await wait(300);
 let n=await num();ok('숫자와 배율이 지금 값으로 멈춤',n.n==='16.5'&&n.m==='×1.165'&&n.s==='돌아온 윤곽',n);await shot('2-now');common('지금 화면',await measure());
 {const t=await ev(()=>document.querySelector('#panel')?.innerText||'');ok('어디서 되찾았는지와 최근 조각이 보임',/12%/.test(t)&&/4\.5%/.test(t)&&/뿌리의 문지기/.test(t),t.slice(0,300));ok('다른 모드를 권하는 글 없음',!/(하면 더|에서 더|해 ?보세요|추천)/.test(t));}
 {const s=await ev(()=>[...document.querySelectorAll('.r2530Steps [data-at]')].map(e=>({at:+e.dataset.at,on:e.classList.contains('on'),now:e.classList.contains('now'),dis:e.disabled,t:e.textContent.trim()})));ok('여섯 단계 줄: 지난 단계 둘은 켜지고 지금 단계 하나, 나머지는 잠김',s.length===6&&s.filter(x=>x.on).length===2&&s.filter(x=>x.now).length===1&&s[1].now&&s.slice(2).every(x=>x.dis),s);ok('아직 못 이른 단계의 이름은 미리 밝히지 않음',s.slice(2).every(x=>!/돌아온 얼굴|이어진 몸|뜬 눈|온전한/.test(x.t)),s);}
 // 지난 단계를 누르면 그때 모습
 const f1=await lum(.47,.75,.12);await ev(()=>document.querySelector('.r2530Steps [data-at="0"]')?.click());await wait(500);ok('지난 단계를 누르면 그때 모습(숫자는 0)',(await num()).n==='0',await num());const f0=await lum(.47,.75,.12);ok('그때 초상은 지금보다 어둡다',f0<f1-2,[f0,f1]);await shot('3-before');
 await ev(()=>document.querySelector('.r2530Steps .now')?.click());await wait(400);ok('지금 단계를 누르면 돌아옴',(await num()).n==='16.5');
 // 닫고 다시 열면 장면 없이 바로
 await ev(()=>document.getElementById('r2530Close')?.click());await wait(250);ok('닫기로 게임에 돌아가고 창 모습이 남지 않음',await ev(()=>!modal&&!document.getElementById('panel').classList.contains('r2530')));{const a=await G();await wait(600);const z=await G();ok('닫혀 있으면 그리기가 멈춤',a&&z&&a.frames===z.frames,[a?.frames,z?.frames]);}
 await ev(()=>window.__STORYWORLD_SELF_GROWTH_R2530__?.open());await wait(250);ok('이미 본 값이면 오르는 장면을 되풀이하지 않음',(await G())?.busy===false&&(await num()).n==='16.5',await G());
 {const a=await G();await wait(1000);const z=await G();ok('가만히 있을 때 1초에 26장 넘게 그리지 않음',a&&z&&z.frames-a.frames<=26,z&&z.frames-a.frames);const ms=z?.cost;ok('한 장 그리는 데 평균 16ms 이하(소프트웨어 그리기)',ms>0&&ms<=16,ms);}
 // 다른 창으로 넘어가면 모습이 남지 않는다 + Esc 로도 닫힌다
 await ev(()=>showSettings());await wait(500);ok('다른 창을 열면 전용 모습이 사라짐',await ev(()=>!document.getElementById('panel').classList.contains('r2530')));await ev(()=>{closePanel(true);window.__STORYWORLD_SELF_GROWTH_R2530__?.open();});await wait(300);
 await p.keyboard.press('Escape');await wait(500);ok('Esc 가 다른 창과 똑같이 듣는다',await ev(()=>!document.querySelector('#panel .r2530Self')||!modal));
 // ── 단계마다 다른 모습: 777 시험 값으로 여섯 단계를 본다(진짜 기록은 그대로) ──
 await ev(async()=>{closePanel(true);await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:60000});await settle();
 const seen0=await ev(()=>localStorage.getItem('storyworld.r2530.growth')),face=[],body=[],names=[];
 for(const v of [0,10,40,70,90,100]){await ev(v=>{window.__STORYWORLD_SELF_RECOVERY_R2100__.setTest(v);closePanel(true);window.__STORYWORLD_SELF_GROWTH_R2530__?.open({still:true});},v);await wait(450);await done();const n=await num();names.push(n.s);face.push(await lum(.47,.27,.035));body.push(await lum(.45,.7,.12));if(v===100||v===40||v===0||v===70||v===90)await shot('s'+v);if(v===0||v===100){common(v+'%',await measure());ok(v+'% 배율',n.m===(v?'×2':'×1'),n);}}
 ok('여섯 단계 이름이 모두 다름',new Set(names).size===6,names);ok('얼굴은 90% 전까지 어둡고 90% 에서 돌아옴',Math.max(...face.slice(0,4))<face[4]*.6&&face[5]>=face[4]*.9,face);ok('몸은 40% 까지 밝아짐',body[2]>body[0]*1.8&&body[1]<=body[2]+1,body);
 ok('777 시험 값은 진짜 기록에 남지 않음',seen0===await ev(()=>localStorage.getItem('storyworld.r2530.growth')));
}else{
 // ── 전투: 조각을 얻는 순간 ──
 await ev(()=>{enterRegion('dist00',null,{layer:'STORY',noStory:true});});await p.waitForFunction(()=>document.getElementById('r71DifficultyConfirm')||room?.id==='dist00',null,{timeout:30000});await ev(()=>{if(room?.id!=='dist00'){const P=window.__STORYWORLD_PROGRESSION_R71__;P.selectDifficulty('normal');P.confirmDifficulty();}});await p.waitForFunction(()=>!loading&&room?.id==='dist00'&&room.enemies.some(e=>e.boss),null,{timeout:90000});await settle();await wait(1500);await settle();
 const chip=await ev(()=>{const e=document.getElementById('r2100Chip');if(!e)return null;const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {hit:h===e||e.contains(h),t:e.textContent};});ok('전투 화면의 회복도 숫자가 눌리는 자리',chip?.hit,chip);
 if(chip){const r=await ev(()=>{const r=document.getElementById('r2100Chip').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});await p.mouse.click(...r);await wait(400);ok('누르면 전용 화면이 열림',await ev(()=>modal&&!!document.querySelector('#panel .r2530Self')));await done();await ev(()=>closePanel(true));}
 const boss=(n)=>ev(n=>{const list=room.enemies.filter(e=>e.boss),e=list[0];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';summon3([e],'boss');e.spawnState='active';e.x=player.x+3;e.y=player.y-2.4;e.hp=1;for(let i=0;i<4&&!e.deadRecorded;i++)hitEnemy(e,1e6);return e.deadRecorded;},n);
 const t0=Date.now();await boss();ok('이기는 순간 게임이 멈추지 않음(창이 아님)',await ev(()=>!modal||!!storyScene));
 const seen=await p.waitForFunction(()=>{if(typeof storyScene!=='undefined'&&storyScene)for(let i=0;i<200&&storyScene;i++)advanceScene();const e=document.getElementById('r2530Moment');return !!e&&e.classList.contains('on');},null,{timeout:20000,polling:100}).then(()=>true,()=>false);ok('조각이 스며든 뒤 초상에 조각이 맞춰지는 연출이 뜸',seen);await p.waitForFunction(()=>/17\.5%/.test(document.getElementById('r2530Moment')?.textContent||''),null,{timeout:6000,polling:50}).catch(()=>{});
 const m=await ev(()=>{const e=document.getElementById('r2530Moment');if(!e)return null;const r=e.getBoundingClientRect(),c=e.querySelector('canvas').getBoundingClientRect(),H=document.getElementById('bossbar')?.getBoundingClientRect(),hero=project(player.x,player.y);return {t:e.textContent.replace(/\s+/g,' '),pe:getComputedStyle(e).pointerEvents,box:[r.left,r.top,r.right,r.bottom].map(Math.round),part:r.width*r.height/innerWidth/innerHeight,hero:hero.x>r.left&&hero.x<r.right&&hero.y-40>r.top&&hero.y-40<r.bottom};});await shot('moment');/* 그림 찍기가 연출보다 오래 걸릴 수 있어 잰 뒤에 찍는다 */
 ok('연출에 새 회복도와 배율',m&&/17\.5%/.test(m.t)&&/×1\.175/.test(m.t),m);ok('연출이 누르기를 막지 않고, 영웅을 가리지 않고, 화면의 15% 이하',m&&m.pe==='none'&&!m.hero&&m.part<=.15,m);
 ok('연출이 스스로 사라짐',await p.waitForFunction(()=>!document.getElementById('r2530Moment'),null,{timeout:12000}).then(()=>true,()=>false));
 {const a=await G();await wait(500);ok('사라진 뒤 그리기가 멈춤',a&&a.frames===(await G()).frames);}
 // 잇달아 얻으면 하나로 이어서, 단계가 바뀌면 단계 이름과 함께
 await ev(()=>{const d=(from,to)=>dispatchEvent(new CustomEvent('r2100:self',{detail:{from,to,mode:'story',name:'검사',where:'검사'}}));d(38.5,39.5);d(39.5,40.5);});await p.waitForFunction(()=>document.getElementById('r2530Moment')?.classList.contains('on'),null,{timeout:10000}).catch(()=>{});await p.waitForFunction(()=>/40\.5%/.test(document.getElementById('r2530Moment')?.textContent||''),null,{timeout:6000,polling:50}).catch(()=>{});
 const s=await ev(()=>({n:document.querySelectorAll('#r2530Moment').length,t:document.getElementById('r2530Moment')?.textContent.replace(/\s+/g,' ')}));await shot('stage');ok('잇달아 얻은 조각은 한 번으로 모아 보이고, 새 단계 이름이 나옴',s.n===1&&/40\.5%/.test(s.t)&&/이어진 몸/.test(s.t),s);
 await p.waitForFunction(()=>!document.getElementById('r2530Moment'),null,{timeout:12000}).catch(()=>{});
 // 창이 열려 있으면 기다렸다가 닫힌 뒤에
 await ev(()=>{showSettings();dispatchEvent(new CustomEvent('r2100:self',{detail:{from:17.5,to:18.5,mode:'story',name:'검사',where:'검사'}}));});await wait(2600);ok('다른 창이 열려 있는 동안은 뜨지 않음',await ev(()=>!document.getElementById('r2530Moment')));await ev(()=>closePanel(true));ok('창을 닫으면 그때 뜸',await p.waitForFunction(()=>!!document.getElementById('r2530Moment'),null,{timeout:6000}).then(()=>true,()=>false));await p.waitForFunction(()=>!document.getElementById('r2530Moment'),null,{timeout:12000}).catch(()=>{});
 // 끄기
 await ev(()=>window.__STORYWORLD_SELF_GROWTH_R2530__?.set({on:false}));await ev(()=>dispatchEvent(new CustomEvent('r2100:self',{detail:{from:18.5,to:19.5,mode:'story'}})));await wait(2200);ok('끄면 연출이 뜨지 않음',await ev(()=>!document.getElementById('r2530Moment')));await ev(()=>showMenu());await wait(700);ok('끄면 메뉴 단추도 없음',has&&await ev(()=>!document.getElementById('r2530Open')));
}
{const g=await G();ok('오류 없음',!!g&&g.stats.errors===0&&!errs.length,[g?.lastError,errs]);}
console.log(JSON.stringify({phase:PH,pass,fail}));await b.close();process.exitCode=fail?1:0;
