// R3315 휴대폰 메모리: 아이폰 13 미니 화면(세로)으로 이야기를 시작해 첫 맵까지 들어가며 종류별로 센다.
//  SW_URL=… [HERO=persona|hwando|…] [LAND=1 가로] [SEC=25] [OUT=…json] node mem.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';import {execSync} from 'node:child_process';const {chromium,devices}=createRequire(import.meta.url)('playwright');
const E=process.env,HERO=E.HERO||'persona',D=devices[E.LAND?'iPhone 13 Mini landscape':'iPhone 13 Mini'],MARK='r3315-'+process.pid,HERE=new URL('.',import.meta.url).pathname;
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info','--js-flags=--expose-gc','--user-agent-tag='+MARK]});
const {defaultBrowserType,...dev}=D,c=await b.newContext(dev),errs=[],rows=[];
await c.addInitScript(fs.readFileSync(HERE+'probe.js','utf8'));
await c.addInitScript(ls=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});for(const k of ['deviceMemory','userAgentData'])try{delete Navigator.prototype[k];}catch(_){}/* 사파리에는 없는 값 */for(const[k,v]of Object.entries(ls))if(localStorage.getItem(k)==null)localStorage.setItem(k,v);},{'storyworld.r1113.personaHero':'{"on":true,"off":false}',...JSON.parse(E.LS||'{}')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,250)));p.on('crash',()=>errs.push('탭 꺼짐'));
const cdp=await c.newCDPSession(p),T0=Date.now();
const take=async(tag,d)=>{if(d)await cdp.send('HeapProfiler.collectGarbage');const o=await p.evaluate(d=>__mem.take(d),!!d);rows.push({tag,s:Math.round((Date.now()-T0)/1000),...o});const {topTex,topCv,topImg,cvBy,idBy,again,askTop,...q}=o;console.log(tag.padEnd(10),JSON.stringify(q));};
// 렌더러 안쪽 갈래(Chrome 메모리 기록). DUMP=1 일 때만
const bc=await b.newBrowserCDPSession();const dump=async tag=>{if(!E.DUMP)return;const ev=[];const h=e=>ev.push(...e.value);bc.on('Tracing.dataCollected',h);await bc.send('Tracing.start',{traceConfig:{includedCategories:['disabled-by-default-memory-infra'],excludedCategories:['*'],memoryDumpConfig:{triggers:[]}}});await bc.send('Tracing.requestMemoryDump',{levelOfDetail:'detailed'});const end=new Promise(r=>bc.once('Tracing.tracingComplete',r));await bc.send('Tracing.end');await end;bc.off('Tracing.dataCollected',h);
 const by={};for(const e of ev){const A=e.args?.dumps?.allocators;if(!A)continue;for(const[k,v]of Object.entries(A)){const s=v.attrs?.effective_size||v.attrs?.size;if(!s)continue;const n=parseInt(s.value,16);const q=k.split('/');if((q.length<=2||k.includes('partitions/')&&q.length<=3)&&n>5e6)by[e.pid+':'+k]=Math.round(n/1e6);}}console.log('갈래',tag,JSON.stringify(Object.fromEntries(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,26))));};
try{await p.goto(E.SW_URL,{timeout:120000});await p.locator('#campaignNew54').waitFor({timeout:180000});await take('첫 화면',1);await dump('첫 화면');
 await p.touchscreen.tap(20,20).catch(()=>{});await p.evaluate(()=>{try{unlockAudio();}catch(_){}});
 await p.locator('#campaignNew54').click();
 await p.waitForTimeout(1500);await p.evaluate(h=>{const L=[...document.querySelectorAll('#panel button,#panel [data-hero]')],b=h==='persona'?L.find(x=>/페르소나/.test(x.textContent)&&x.id!=='slotConfirmR73'):L.find(x=>x.dataset?.hero===h);console.log(b?'영웅 고름':'영웅 칸 없음');b?.click();},HERO);await p.waitForTimeout(1500);if(E.SHOT)await p.screenshot({path:E.SHOT+'-1.png'});await take('영웅 고르기');
 await p.locator('#slotConfirmR73').click({timeout:8000}).catch(()=>{});
 const t=Date.now();let done=false;while(Date.now()-t<200000){done=await p.evaluate(()=>typeof started!=='undefined'&&started&&!loading);await take(done?'들어감':'불러오는 중');if(done)break;await p.waitForTimeout(700);}
 console.log('영웅',await p.evaluate(()=>[player.hero,!!player.personaHeroR1113]));
 await take('본진',1);await dump('본진');for(const z of (E.ZONE||'dist00').split(',')){await p.evaluate(z=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);enterRegion(z,null,{layer:'STORY',restore:true});},z);const t=Date.now();while(Date.now()-t<150000){const ok=await p.evaluate(z=>!loading&&room?.id===z,z);await take(z+(ok?' 들어감':' 여는 중'));if(ok)break;await p.waitForTimeout(500);}}
 for(let k=0;k<(+E.SEC||25)/5;k++){await p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);for(const q of document.querySelectorAll('button'))if(/건너뛰기/.test(q.textContent)&&q.offsetParent!==null)q.click();guide=true;auto=true;player.hp=maxHP();player.invincible=1e9;});await p.waitForTimeout(5000);await take('놀이 '+(k+1)*5+'초');}
 await take('끝(청소 뒤)',1);await dump('끝');if(E.SHOT)await p.screenshot({path:E.SHOT+'-2.png'});
 if(E.EVAL)console.log('값',JSON.stringify(await p.evaluate(E.EVAL)));
 const rss=execSync('ps -eo pid,ppid,rss,args').toString().split('\n').filter(l=>/--type=(renderer|gpu)/.test(l)).map(l=>{const f=l.trim().split(/\s+/);return [(l.match(/--type=([\w-]+)/)||[])[1],Math.round(f[2]/1024)];});
 console.log('zone',await p.evaluate(()=>[room.id,player.hero,!!player.personaHeroR1113,time|0,room.enemies.length]),'peak',JSON.stringify(await p.evaluate(()=>__mem.peak)),'rss',JSON.stringify(rss),'errs',errs.slice(0,3));
}catch(e){console.log('실패',String(e).slice(0,300),errs);}finally{if(E.OUT)fs.writeFileSync(E.OUT,JSON.stringify(rows));await b.close();}
