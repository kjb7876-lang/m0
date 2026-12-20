// R1510 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기·GPU 아님). 정적 서버에 빌드를 올리고 SW_URL(기본 http://127.0.0.1:4410/m0/).
//  A 무한생존 본진 3D 영웅: 단계 0 은 장식·몸 빛 없음, 1~5 단계는 층이 차곡차곡(빛 → 오라 → 빛가루 → 문양 → 후광), 단계별 화면 저장(SHOTS 폴더).
//  B 실제 성유물 길: 결정으로 뽑기 → 2단계 조합 → 외관 단계 1(시험 덮어쓰기 없이).
//  C 끄기 스위치 → 단계 0, 몸 빛 원래 값으로.
//  D 렉: 단계 0 과 5 의 rAF 간격(같은 페이지, 소프트웨어 렌더링이라 참고값) · 페이지 오류 0.
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOTS=E.SHOTS||'';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__?.inspect().shown===true,null,{timeout:120000}).catch(()=>{});
ok(await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown),'3D 영웅 보임');
// 몹을 비켜 두어 화면이 조용하게(검사용): 무적
await p.evaluate(()=>{player.invincible=9999;});
const A=()=>p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.inspect());
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time;(function w(){if(time-t0>=s)r();else requestAnimationFrame(w);})();}),s);
await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(0));await waitGame(.3);
let a=await A();ok(a.stage===0&&(!a.host||!a.host.visible)&&a.tinted===0,'A 단계 0: 장식·몸 빛 없음 '+JSON.stringify({host:a.host,t:a.tinted}));
const want={1:[],2:['r1510-aura'],3:['r1510-aura','r1510-motes'],4:['r1510-aura','r1510-sigil','r1510-motes'],5:['r1510-aura','r1510-sigil','r1510-motes','r1510-halo']};
for(let s=1;s<=5;s++){await p.evaluate(s=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(s),s);await waitGame(.8);a=await A();/* 단계 오를 때 .6초 번쩍이 끝난 뒤 층을 센다 */
 const kids=(a.host&&a.host.kids||[]).slice().sort();ok(a.host&&a.host.visible&&JSON.stringify(kids)===JSON.stringify(want[s].slice().sort())&&a.tinted>0,'A 단계 '+s+' 층 '+JSON.stringify(kids)+' 몸 빛 재질 '+a.tinted);
 const em=await p.evaluate(()=>{const sc=window.__STORYWORLD_PHASE1__.controller.state.three.scene;let g=null;for(const o of sc.children)if(/^r1305-.*-3d-shared$/.test(o.name)&&o.visible)g=o;let mx=0;g&&g.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m&&m.emissive)mx=Math.max(mx,m.emissiveIntensity);});return mx;});
 ok(em>0&&em<=.3+1e-6,'A 단계 '+s+' 몸 빛 세기 '+em.toFixed(3)+' ≤ .3');
 if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});const bx=await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.measure());const cx=bx&&bx.cx||480,cy=bx?(bx.top+bx.bottom)/2:270;
  await p.screenshot({path:SHOTS+'/stage'+s+'.png',clip:{x:Math.max(0,cx-160),y:Math.max(0,cy-170),width:320,height:300}});}}
if(SHOTS){await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(0));await waitGame(.3);const bx=await p.evaluate(()=>window.__STORYWORLD_HWANDO3D_R1302__.measure());const cx=bx&&bx.cx||480,cy=bx?(bx.top+bx.bottom)/2:270;await p.screenshot({path:SHOTS+'/stage0.png',clip:{x:Math.max(0,cx-160),y:Math.max(0,cy-170),width:320,height:300}});}
// D 렉 참고값
const gap=()=>p.evaluate(()=>new Promise(r=>{const d=[];let l=performance.now();(function f(n){const t=performance.now();d.push(t-l);l=t;if(n>0)requestAnimationFrame(()=>f(n-1));else r(d.slice(2).reduce((a,b)=>a+b,0)/(d.length-2));})(60);}));
await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(0));const g0=await gap();await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(5));const g5=await gap();
console.log('info D rAF 평균 간격 단계0 '+g0.toFixed(1)+'ms · 단계5 '+g5.toFixed(1)+'ms (헤드리스 소프트웨어 렌더링 참고값)');ok(g5<g0*1.35+8,'D 단계 5 가 단계 0 보다 크게 느리지 않음');
// E 단계가 오를 때만 .6초 번쩍(R1510b 심사)
{await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(2));await waitGame(.8);const f0=(await A()).stats.flashes||0;
 await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(4));await waitGame(.05);const e1=await A();
 await waitGame(.9);const e2=await A();await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(3));await waitGame(.3);const e3=await A();
 ok((e1.stats.flashes||0)===f0+1&&e1.host.kids.includes('r1510-flash')&&!e2.host.kids.includes('r1510-flash')&&(e3.stats.flashes||0)===f0+1,'E 2→4 번쩍 1번·.6초 뒤 사라짐·4→3 은 번쩍 없음 '+JSON.stringify([f0,e1.stats.flashes,e2.host.kids,e3.stats.flashes]));}
// B 실제 성유물 길
await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.qaStage(null));
const rb=await p.evaluate(()=>{const R=window.__STORYWORLD_SURVIVAL_RELIC_R1482__,HD=window.__STORYWORLD_HERO_DEFENSE_R720__;HD.give(2000);const log=[];
 for(let i=0;i<12;i++){const st=R.state();const f=R.pure.recipesFor(st.ids).find(x=>R.pure.BY[x.out].tier===2);if(f){log.push(R.combine(f.k));break;}if(st.ids.length>=R.pure.SLOTS){R.sell(0);}log.push(R.draw());}
 return {log,st:R.state()};});
await waitGame(.3);await p.waitForTimeout(700);a=await A();
const stg=await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.stage());
ok(rb.st&&rb.st.ids.some(id=>/[A-Z]$/.test(id))&&stg===1&&a.host&&a.host.visible,'B 실제 뽑기·조합 → 2단계 성유물 '+JSON.stringify(rb.st&&rb.st.ids)+' → 외관 단계 '+stg);
// C 끄기
await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.set(false));await waitGame(.3);await p.waitForTimeout(700);a=await A();
const em0=await p.evaluate(()=>{const sc=window.__STORYWORLD_PHASE1__.controller.state.three.scene;let mx=0;for(const o of sc.children)if(/^r1305-.*-3d-shared$/.test(o.name))o.traverse(q=>{if(q.isMesh)for(const m of [].concat(q.material))if(m&&m.emissive)mx=Math.max(mx,m.emissiveIntensity);});return mx;});
ok(a.stage===0&&(!a.host||!a.host.visible)&&a.tinted===0,'C 끄기 → 단계 0·장식 숨김·몸 빛 되돌림(남은 최대 세기 '+em0+')');
await p.evaluate(()=>window.__STORYWORLD_HERO_ASCEND_R1510__.set(true));
ok(a.stats.errors===0,'오류 0 '+a.lastError);ok(errs.length===0,'페이지 오류 0 '+errs.join(' | '));
console.log(JSON.stringify({pass,fail}));await b.close();process.exit(fail?1:0);
