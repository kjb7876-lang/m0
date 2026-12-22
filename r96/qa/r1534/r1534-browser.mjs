// R1534 브라우저 검사(헤드리스): 켰을 때와 껐을 때 만들어진 셰이더 수가 같고(버리는 셰이더 없음) 오류가 없는지. 실제 GPU 속도는 여기서 재지 않는다.
//  실행: 빌드 결과를 정적 서버에 올리고 SW_URL=http://127.0.0.1:4396/ node r96/qa/r1534/r1534-browser.mjs [지역]
import {createRequire} from 'node:module';const {chromium}=createRequire('/opt/node-tools/node_modules/')('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4396/',zone=process.argv[2]||'last302';let pass=0,fail=0;const ok=(c,m,x)=>{c?pass++:fail++;console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x));};
async function run(on){const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await(await b.newContext({viewport:{width:640,height:360}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(URL,{waitUntil:'load',timeout:90000});await p.evaluate(v=>window.__STORYWORLD_SHADER_BATCH_R1534__.set(v),on);
 await p.locator('#campaignNew54').click({timeout:60000});await p.locator('#slotConfirmR73').click({timeout:20000}).catch(()=>{});await p.waitForFunction(()=>started&&!loading,null,{timeout:90000});
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading,null,{timeout:60000});
 const r=await p.evaluate(async z=>{enterRegion(z,null,{layer:'STORY',restore:true});const t=Date.now(),s=ms=>new Promise(r=>setTimeout(r,ms));await s(300);while((loading||room.id!==z)&&Date.now()-t<30000)await s(100);const g=time;while(time-g<.8&&Date.now()-t<30000)await s(100);
  return {zone:room.id,...window.__STORYWORLD_SHADER_BATCH_R1534__.inspect(),programs:window.__STORYWORLD_PHASE1__.controller.state.three.renderer.info.programs.length};},zone);await b.close();return {...r,errs};}
const [on,off]=await Promise.all([run(true),run(false)]);
ok(on.zone===zone&&off.zone===zone,'지역 진입',[on.zone,off.zone]);ok(on.batches>0&&on.maxBatch>5,'새 셰이더를 묶어서 시작',{batches:on.batches,materials:on.materials,max:on.maxBatch,ms:Math.round(on.ms)});
ok(off.batches===0,'끄면 묶지 않음');ok(Math.abs(on.programs-off.programs)<=3,'만들어진 셰이더 수가 같음(±3: 움직이는 몹 차이)',[on.programs,off.programs]);ok(on.errors===0,'묶기 오류 없음',on.lastError);ok(on.errs.length===0,'페이지 오류 없음',on.errs);
console.log(`r1534 browser: ${pass}/${pass+fail}`);process.exit(fail?1:0);
