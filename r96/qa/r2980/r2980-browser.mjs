// R2980 숨은 영웅(EGO 2D·3D, 페르소나)을 고르면 어느 정보창에도 바탕 영웅(환도·라우렌) 그림이 안 나오는지 — 브라우저 검사.
// 쓰는 법: SW_URL=http://127.0.0.1:4410/ [OUT=폴더] [DPR=2] node r2980-browser.mjs [ego|ego3d|persona|hwando|lauren …]
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright'),URL_=process.env.SW_URL||'http://127.0.0.1:4410/',OUT=process.env.OUT;
let n=0,bad=0;const T={
 ego:{base:'hwando',sel:'[data-ego-r1046]:not([data-r1176="3d"])',nm:/^EGO/,hud:/EGO/,color:'#c8323f',alien:/환도/},
 ego3d:{base:'hwando',sel:'[data-r1176="3d"]',nm:/^EGO/,hud:/EGO/,color:'#c8323f',alien:/환도/},
 persona:{base:'lauren',sel:'[data-persona-r1113]',nm:/^페르소나/,hud:/페르소나/,color:'#cc3428',alien:/라우렌/},
 hwando:{base:'hwando',sel:'[data-hero="hwando"]',nm:/^환도/,hud:/환도/},lauren:{base:'lauren',sel:'[data-hero="lauren"]',nm:/^라우렌/,hud:/라우렌/}};
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(T);
async function run(id){const t=T[id],ok=(c,m,d)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',id,m,!c&&d!==undefined?JSON.stringify(d).slice(0,500):'');};
 const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:+process.env.DPR||1})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 const shot=k=>OUT?p.screenshot({path:`${OUT}/${id}-${k}.png`}):null,form=()=>p.evaluate(()=>[player.hero,player.egoSovereignR1046===true,player.personaHeroR1113===true]),want=[t.base,/^ego/.test(id),id==='persona'];
 // 그려지는 프레임마다 무대·하단 초상을 적는다(잠깐 비치는 바탕 영웅까지 잡는다). 가려진 창은 안 적는다
 const rec=()=>p.evaluate(()=>{window.__r=[];if(window.__rOn)return;window.__rOn=true;const s=x=>(x||'').split('/').pop(),f=()=>{const M=document.getElementById('modal'),st=!M.classList.contains('hidden')&&document.querySelector('#panel #r263Stage,#panel #r600Stage');if(st)__r.push(['stage',s(st.querySelector('.pt img')?.getAttribute('src')),st.querySelector('.nm')?.textContent]);
   if(typeof started!=='undefined'&&started&&!loading&&!modal)__r.push(['hud',s(document.getElementById('portrait')?.getAttribute('src')),document.getElementById('heroName')?.textContent,document.getElementById('r376Pf')?.style.getPropertyValue('--hc')]);requestAnimationFrame(f);};f();});
 const got=k=>p.evaluate(k=>[...new Set(__r.filter(x=>x[0]===k).map(x=>x.slice(1).join('|')))],k);
 const isBase=x=>new RegExp('^(art-)?'+t.base+'[.-]').test(x)||(t.alien&&t.alien.test(x));
 try{await p.goto(URL_,{timeout:120000});await p.locator('#campaignNew54').waitFor({timeout:120000});await p.evaluate(()=>{__STORYWORLD_EGO_SOVEREIGN_R1046__.unlock('x');__STORYWORLD_PERSONA_HERO_R1113__.unlock('x');document.getElementById('campaignNew54').click();});
  await p.locator('#heroRowR101 '+t.sel).waitFor();await p.waitForTimeout(400);await p.locator('#heroRowR101 '+t.sel).click();await p.waitForTimeout(700);
  const g0=await p.evaluate(()=>document.querySelector('#r263Stage .x-ghost')?.textContent);ok(t.nm.test(g0||''),'시작창 뒤 큰 붓글씨도 고른 영웅 이름',g0);
  await p.locator('#slotConfirmR73').click();await rec();await p.waitForFunction(()=>started&&!loading,null,{timeout:90000});await p.evaluate(()=>{try{__STORYWORLD_INTRO_VIDEO_R309__?.skip?.()}catch(_){}storyQueue=[];storyScene=null;storyDone=null;closePanel(true);});await p.waitForTimeout(1800);
  ok(String(await form())===String(want),'고른 영웅으로 시작',await form());let h=await got('hud');
  if(t.alien)ok(h.length>0&&!h.some(isBase),'시작한 뒤 하단 초상·이름에 바탕 영웅이 한 순간도 없음',h);else ok(h.length>0&&h.at(-1).startsWith(t.base+'.webp'),'하단 초상 그대로',h);
  await rec();for(let i=0;i<3;i++){await p.evaluate(()=>refreshIcons());await p.waitForTimeout(350);}h=await got('hud');
  if(t.alien)ok(h.length===1&&!isBase(h[0])&&h[0].endsWith(t.color),'그림을 다시 읽어도 하단 초상·테 색이 안 깜빡임',h);else ok(h.length===1&&h[0].startsWith(t.base+'.webp'),'그림을 다시 읽어도 하단 초상 그대로',h);
  // 메뉴(영웅 그림·이름·레벨)
  await p.evaluate(()=>showMenu());await p.waitForTimeout(700);const m=await p.evaluate(()=>[document.querySelector('.r2293Art .g')?.style.backgroundImage,document.querySelector('.r2293Art .t')?.textContent]);
  ok(String(m[0]).includes('/art-'+id+'.webp')&&t.hud.test(m[1]||''),'메뉴의 영웅 그림·이름',m);await shot('menu');
  // 영웅 변경창: 다시 열면 지금 영웅, 그대로 확정해도 그대로
  await p.evaluate(()=>closePanel(true));await rec();await p.evaluate(()=>showHeroes(false));await p.waitForTimeout(1200);let s=await got('stage');
  ok(s.length>0&&s.every(x=>x.startsWith('art-'+id+'.webp|')&&t.nm.test(x.split('|')[1])),'영웅 변경창을 열면 처음부터 지금 영웅',s);await shot('change');
  const gh=await p.evaluate(()=>document.querySelector('#r263Stage .x-ghost')?.textContent);ok(t.nm.test(gh||''),'무대 뒤 큰 붓글씨도 지금 영웅 이름',gh);
  const lit=await p.evaluate(()=>[...document.querySelectorAll('#panel .cards>*')].filter(c=>c.classList.contains('x-on')).length);ok(lit===1,'밝은 칸은 하나',lit);
  await p.evaluate(()=>document.getElementById('chooseHero').click());await p.waitForFunction(()=>!loading&&!modal,null,{timeout:30000});await p.waitForTimeout(900);ok(String(await form())===String(want),'열어 본 뒤 그대로 확정 → 같은 영웅',await form());
  // 닫기만 해도 그대로, 다른 영웅으로 바꾸면 흔적 없음, 다시 돌아오면 제 그림
  await p.evaluate(()=>{showHeroes(false);closePanel(true);});await p.waitForTimeout(700);ok(String(await form())===String(want),'열고 닫기만 → 그대로',await form());
  await p.evaluate(()=>showHeroes(false));await p.waitForTimeout(500);const other=t.alien?t.base:'seoha';await p.locator('#panel .cards [data-hero="'+other+'"]').click();await p.waitForTimeout(700);s=await p.evaluate(()=>document.querySelector('#r263Stage .pt img').getAttribute('src'));ok(s.endsWith('art-'+other+'.webp'),'창에서 '+other+' 칸을 누르면 그 영웅',s);
  await p.evaluate(()=>document.getElementById('chooseHero').click());await p.waitForFunction(()=>!loading&&!modal,null,{timeout:30000});await p.waitForTimeout(900);const f=await form(),o=await p.evaluate(()=>[document.getElementById('portrait').getAttribute('src'),document.getElementById('heroName').textContent]);ok(f[0]===other&&!f[1]&&!f[2]&&o[0].endsWith(other+'.webp'),other+' 로 바꾸면 숨은 영웅 표식·초상이 안 남음',[f,o]);
  await p.evaluate(()=>showMenu());await p.waitForTimeout(500);const m2=await p.evaluate(()=>document.querySelector('.r2293Art .g')?.style.backgroundImage);ok(String(m2).includes('/art-'+other+'.webp'),'바꾼 뒤 메뉴 그림도 '+other,m2);
  await p.evaluate(()=>{closePanel(true);showHeroes(false);});await p.waitForTimeout(600);await p.locator('#panel .cards '+t.sel).click();await p.waitForTimeout(600);await rec();await p.evaluate(()=>document.getElementById('chooseHero').click());await p.waitForFunction(()=>!loading&&!modal,null,{timeout:30000});await p.waitForTimeout(1200);
  h=[...await got('hud'),...await got('stage')];ok(String(await form())===String(want)&&(!t.alien||(h.length>0&&!h.some(isBase))),'변경창에서 다시 고르면 창·하단 모두 제 그림(잠깐도 안 비침)',h);
  // 무한 생존 영웅 고르기: 그림·이름·패시브
  if(t.alien){await p.evaluate(()=>{closePanel(true);showTitle();});await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('survivalStartR600').click());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-r600diff]')?.click());const q=id==='persona'?'persona':'ego',c=id==='ego3d'?'[data-r1176="3d"]':'[data-r600hero="'+q+'"]:not([data-r1176="3d"])';await p.locator('.r600Heroes '+c).first().click();await p.waitForTimeout(700);
   const v=await p.evaluate(b=>{const st=document.getElementById('r600Stage'),k=HEROES[b];return {src:st.querySelector('.pt img').getAttribute('src'),nm:st.querySelector('.nm').textContent,basePassive:st.textContent.includes(k.passive)};},t.base);ok(v.src.endsWith('art-'+id+'.webp')&&t.nm.test(v.nm)&&!v.basePassive,'무한 생존 고르기: 제 그림·이름·패시브',v);}
  ok(!errs.length,'화면 오류 0',errs);}catch(e){ok(false,'예외',String(e).slice(0,300));}finally{await b.close();}}
let i=0;await Promise.all([0,1,2].map(async()=>{while(i<ids.length)await run(ids[i++]);}));
console.log(`\nR2980 browser: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
