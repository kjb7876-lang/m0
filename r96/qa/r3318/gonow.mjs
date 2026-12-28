// R3320: 첫 화면이 뜨자마자 바로 시작하면 로딩 화면이 언제 뜨고 언제 첫 맵에 들어가나. SW_URL=… [LAT=40] [KBPS=2500] node gonow.mjs
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,b=await chromium.launch(),c=await b.newContext({viewport:{width:1280,height:720},ignoreHTTPSErrors:/^https:\/\/(localhost|127\.0\.0\.1)[:/]/.test(E.SW_URL)/* 내 기계의 시험 서버만 */}),p=await c.newPage(),s=await c.newCDPSession(p);
await p.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));
await s.send('Network.emulateNetworkConditions',{offline:false,latency:+(E.LAT||40),downloadThroughput:(+(E.KBPS||2500))*1024,uploadThroughput:1e6});
const t=Date.now(),T=()=>Date.now()-t;await p.goto(E.SW_URL,{waitUntil:'commit',timeout:300000});
await p.waitForFunction(()=>typeof booted!=='undefined'&&booted,null,{timeout:300000,polling:30});const title=T();
await p.evaluate(()=>{window.__r='';enterRegion('dist00',null,{layer:'STORY',restore:true,noStory:true}).then(v=>{__r=String(v);},e=>{__r='오류 '+e.message;});});
await p.waitForFunction(()=>loading||__r,null,{timeout:300000,polling:30});const load=T();
await p.waitForFunction(()=>__r,null,{timeout:300000,polling:30});const inn=T();
console.log(JSON.stringify({첫화면:title,로딩화면까지:load-title,첫맵까지:inn,결과:await p.evaluate(()=>[__r,room?.id,heroPaths(player.hero).every(q=>!!readyImage(q))])}));await b.close();
