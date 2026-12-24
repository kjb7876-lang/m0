// R1583 환도 새 몸 — 무한의 탑 완전 3D 를 진짜로 띄워 본다(헤드리스 소프트웨어 그리기, 실제 GPU·휴대폰 아님). CI 밖, 약 2분.
//  SW_URL=http://127.0.0.1:4410/m0/ node r1583-tower-browser.mjs [그림을 남길 폴더]   SW_BODY=<파일> 이면 덧씌우기를 그 파일로 바꿔 끼운다(고치기 전후 견주기)
//  ① 칼이 지나간 붓자국은 비쳐 보임(뒤 바닥을 까맣게 덮는 화소 0)  ② 벽과 모서리 여섯 곳에 등을 대도 그려지는 몸·칼·먹선의 투명도가 탑이 정한 값(heroA) 그대로
//  (이 자리들에서는 탑이 카메라를 위로 올려 heroA 가 1 아래로 내려가지 않는다 → 옅어지는 쪽은 r1583-cpu-check T 가 탑 코드의 그 줄을 떼어 와 본다)  ③ 오류 0
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.argv[2]||'';let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,600));if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:960,height:540}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
if(process.env.SW_BODY)await p.route('**/hwando-body-r1583.js*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(process.env.SW_BODY)}));
await p.addInitScript(()=>{localStorage.setItem('storyworld.r1210.dys','{"on":false}');});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await p.goto(URL0+'?tower3d87=1');await p.locator('#campaignNew54').click({timeout:180000});await p.locator('#slotConfirmR73').click();await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{player.hero='hwando';player.egoSovereignR1046=false;player.hp=player.maxHp=99999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);});
for(let i=0;i<30;i++){try{await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.enter({floor:9}));break;}catch(_){await p.waitForTimeout(1000);}}
await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight'&&window.__STORYWORLD_HWANDO_BODY_R1583__.look()?.smear;},null,{timeout:240000});
await p.evaluate(()=>{const Q=[],V={ms:performance.now()};performance.now=()=>V.ms;window.requestAnimationFrame=cb=>{Q.push(cb);return Q.length;};window.__q=Q;const A=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;
 window.__step=(n=1)=>{for(let i=0;i<n;i++){V.ms+=1000/60;A.heroHp(1);const q=Q.splice(0);for(const cb of q)cb(V.ms);}};A.freezeBoss(true);A.heroInvuln(true);
 const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,was=r.render,gl=r.getContext(),px=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d;};
 // 붓자국이 있는 장면을 같은 순간에 붓자국만 뺀 채 한 번 더 그려 견준다. 까만 점 = 뒤가 밝은데(40 위) 까맣게(12 아래) 덮인 화소
 window.__blot=null;r.render=function(s,c){const o=was.apply(this,arguments),k=window.__STORYWORLD_HWANDO_BODY_R1583__.look();if(!window.__blot||!c.isPerspectiveCamera||!k?.smear?.geometry.drawRange.count||r.getRenderTarget())return o;const a=px();k.smear.layers.mask=0;was.apply(this,arguments);const z=px();k.smear.layers.mask=k.body.layers.mask;was.apply(this,arguments);
  let n=0,dots=0;const L=(d,i)=>.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];for(let i=0;i<a.length;i+=4){const x=L(a,i),y=L(z,i);if(Math.abs(x-y)>4)n++;if(x<=12&&y>=40)dots++;}window.__blot.push([n,dots]);return o;};});
await p.waitForFunction(()=>window.__q.length>0,null,{timeout:60000,polling:50});const step=n=>p.evaluate(n=>__step(n),n),Q=(f,...a)=>p.evaluate(([f,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[f](...a),[f,a]);
const shot=async n=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await p.screenshot({path:`${OUT}/${n}.png`});}};
const see=()=>p.evaluate(()=>{const k=window.__STORYWORLD_HWANDO_BODY_R1583__.look();return {body:k.mats.map(({m})=>+m.opacity.toFixed(2)),line:k.lines.map(l=>l.visible?+l.material.uniforms.uA.value.toFixed(2):0)};});
await Q('look',.35,-.08);await step(30);
{const all=[];for(let c=0;c<3;c++){await p.keyboard.down('a');await step(1);await p.keyboard.up('a');await p.evaluate(()=>{window.__blot=[];});for(let i=0;i<14;i++){await step(1);if(c===0&&i===3)await shot('raise');if(c===1&&i===9)await shot('cut');}all.push(await p.evaluate(()=>{const q=window.__blot;window.__blot=null;return q;}));await step(34);}
 const f=all.flat();ok('① 붓자국이 세 번 벨 때마다 보이고, 뒤 바닥을 까맣게 덮는 화소가 없음',all.every(q=>q.some(v=>v[0]>60))&&f.every(v=>v[1]===0),{장면:f.length,보임:all.map(q=>Math.max(0,...q.map(v=>v[0]))),까만점:f.reduce((s,v)=>s+v[1],0)});}
{const R=[];for(const [x,z,yaw] of [[0,11,0],[11,0,Math.PI/2],[-11,0,-Math.PI/2],[0,-11,Math.PI],[11,11,Math.PI/4],[-11,-11,Math.PI*1.25]]){await Q('heroAt',x,z);await Q('look',yaw,-.25);await step(24);const q=await see(),want=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().heroA);R.push([want,Math.min(...q.body),Math.max(...q.body),Math.max(...q.line)]);if(R.length===1)await shot('wall');}
 ok('② 벽·모서리 여섯 곳에서 그려지는 투명도가 탑이 정한 값 그대로',R.every(([w,lo,hi,l])=>lo===+w.toFixed(2)&&hi===lo&&(l===lo||l===0&&w<.5)),R);}
{const i=await p.evaluate(()=>[window.__STORYWORLD_HWANDO_BODY_R1583__,window.__STORYWORLD_HWANDO_MOTION_R1581__].map(x=>x.inspect()).map(i=>[i.errors,i.lastError]));ok('③ 오류 0',!errs.length&&i.every(e=>!e[0]),[errs,i]);}
await b.close();console.log(fail?'R1583 TOWER BROWSER FAIL '+fail:'R1583 TOWER BROWSER PASS');process.exit(fail?1:0);
