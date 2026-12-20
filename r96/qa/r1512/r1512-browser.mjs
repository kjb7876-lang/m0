// R1512 브라우저 검사(헤드리스·소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증 아님):
//  무한생존 I 창에서 랜덤 소환 → 중복 자동 강화 → Lv10 초월(소환·직접), 성유물 새 조합 → 신화 → R1510 외관 단계,
//  좁은 폰 화면 가로 넘침, 배치 영웅 2D 몸이 3D 명령 목록에서 지워지지 않는지(드라이브 155).
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',SHOTS=process.env.SHOTS||'';let fail=0;
const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,400):'');if(!c)fail++;};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:960,height:540}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const A=(f,a)=>p.evaluate(f,a);const shot=async n=>{if(SHOTS)await p.screenshot({path:SHOTS+'/'+n+'.png'});};
await p.goto(URL);await p.locator('#survivalStartR600').waitFor({timeout:180000});
await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="normal"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
await p.waitForFunction(()=>window.__STORYWORLD_SURVIVAL_R600__.here()&&!loading&&window.__STORYWORLD_SURVIVAL_R600__.state().ready,null,{timeout:240000});
await A(()=>window.__STORYWORLD_SURVIVAL_R600__.skipNarration());
const D=()=>A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.state());
await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.give(20000));
const closeP=async()=>{await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.close());await p.waitForFunction(()=>!window.__STORYWORLD_HERO_DEFENSE_R720__.inspect().mine,null,{timeout:20000});await p.waitForTimeout(300);};
const openP=async()=>{for(let k=0;k<6&&!(await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.inspect().mine&&!!document.getElementById('r720Panel')));k++){await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.open());await p.waitForTimeout(500);}};
await openP();const st0=await A(()=>({ins:window.__STORYWORLD_HERO_DEFENSE_R720__.inspect(),panel:!!document.getElementById('r720Panel')}));ok('I panel opens',st0.panel,st0);
const rb=await A(()=>{const b=document.getElementById('r1477Random');return b?{text:b.parentElement.textContent,dis:b.disabled}:null;});
ok('random summon button with duplicate/ascension note',!!rb&&!rb.dis&&/중복은 자동 강화/.test(rb.text)&&/레벨 10부터는? 초월|레벨 10부터 초월/.test(rb.text),rb);
// 버튼으로 첫 소환(배치) 한 번
let c0=(await D()).crystals;await p.locator('#r1477Random').click();await p.waitForFunction(()=>/배치 완료|레벨|초월/.test(document.getElementById('r720Msg')?.textContent||''),null,{timeout:60000});
let s=await D();ok('button draw debits 45 and places one hero',s.crystals===c0-45&&s.slots.length===1,{c0,c:s.crystals,slots:s.slots.length});
// 나머지는 API 로(같은 함수) — 자리 4개 채우고 중복으로 Lv10·초월까지
let kinds={place:0,upgrade:0,asc:0,fail:0,why:{}},guard=0;const home=await A(()=>({x:player.x,y:player.y}));let k=0;
while(guard++<500){s=await D();if(s.slots.some(x=>(x.asc|0)>=2))break;const r=await A(()=>window.__STORYWORLD_HERO_DEFENSE_R720__.towerRandomSummon());if(!r.ok){kinds.fail++;kinds.why[r.why]=(kinds.why[r.why]||0)+1;k++;await A(([h,k])=>{player.x=h.x+1.6*Math.cos(k*1.3);player.y=h.y+1.6*Math.sin(k*1.3);},[home,k]);if(kinds.fail>120)break;continue;}if(r.kind==='place')kinds.place++;else if(r.asc)kinds.asc++;else kinds.upgrade++;}
s=await D();const hi=s.slots.find(x=>(x.asc|0)>=2);
ok('draws place new heroes, duplicates upgrade then ascend, never more than 4 slots',!!hi&&s.slots.length<=4&&s.slots.length>=2&&hi.lv===10&&kinds.asc>=2&&kinds.place>=1,{kinds,slots:s.slots.map(x=>[x.hero,x.lv,x.asc|0])});
await closeP();await openP();
const idx=s.slots.indexOf(hi);const card=await A(i=>{const b=document.querySelector('[data-r720up="'+i+':level"]');return b?{text:b.textContent,dis:b.disabled,em:b.closest('.r720Slot').querySelector('em').textContent}:null;},idx);
ok('slot card shows 초월 +N and 초월 price',!!card&&/초월 \+\d+/.test(card.em)&&/^초월 ↑ \d+$/.test(card.text)&&!card.dis,card);
c0=s.crystals;const asc0=hi.asc;await p.locator('[data-r720up="'+idx+':level"]').click();s=await D();
ok('manual 초월 click: asc+1, pays shown price',s.slots[idx].asc===asc0+1&&c0-s.crystals===+card.text.replace(/\D/g,''),{asc:s.slots[idx].asc,paid:c0-s.crystals});
await shot('r1512-1-panel-ascend');
// 성유물: 새 조합 → 신화
const pickRelic=async id=>A(id=>{const P=window.__STORYWORLD_SURVIVAL_RELIC_R1482__.pure,i=P.T1.indexOf(id),o=Math.random;Math.random=()=>(i+.3)/P.T1.length;try{document.querySelector('[data-r1482draw]').click();}finally{Math.random=o;}},id);
const relic=()=>A(()=>window.__STORYWORLD_SURVIVAL_RELIC_R1482__.state());
const combineBtn=async out=>A(out=>{for(const b of document.querySelectorAll('[data-r1482combine]'))if(b.textContent.includes(out)){b.click();return true;}return false;},out);
for(const id of['edge4','shade2'])await pickRelic(id);ok('combine 균열 추적검 button appears',await combineBtn('균열 추적검'));
for(const id of['shade4','shade3'])await pickRelic(id);ok('combine 달실 매듭 button appears',await combineBtn('달실 매듭'));
ok('mythic 월영 파수검 combine',await combineBtn('월영 파수검'));let rs=await relic();ok('bag holds edgeN only',JSON.stringify(rs.ids)==='["edgeN"]',rs.ids);
await shot('r1512-2-panel-relic');
// R1510 외관 단계(점수 3 → 외관 3)
const asc=await A(()=>{const a=window.__STORYWORLD_HERO_ASCEND_R1510__;return a?{stage:a.inspect?.().stage??a.stage?.(),ins:a.inspect?.()}:null;});
ok('R1510 appearance reads new mythic (stage ≥3)',!!asc&&(asc.stage>=3||asc.ins?.stage>=3),asc);
// 폰 좁은 화면 가로 넘침
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);
const ov=await A(()=>{const el=document.getElementById('r720Panel');const over=[...el.querySelectorAll('button,select')].filter(x=>{const r=x.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1;}).map(x=>x.textContent.slice(0,20));return {sw:el.scrollWidth,cw:el.clientWidth,over};});
ok('390px phone: no button runs off screen, no horizontal scroll',ov.sw<=ov.cw+1&&!ov.over.length,ov);
await shot('r1512-3-phone');await p.setViewportSize({width:960,height:540});
await closeP();
// 드라이브 155: 3D 명령 목록에서 배치 영웅 2D 몸이 남는다
await A(()=>{window.__r1512={frames:0,ally:0,allyAfter:0,marked:0};const sc=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;if(!sc)return;const cur=sc.render;const w=function(commands){const before=(commands||[]).filter(c=>c?.kind==='image'&&c.owner?.r720Ally).length;const r=cur.apply(this,arguments);const after=(commands||[]).filter(c=>c?.kind==='image'&&c.owner?.r720Ally).length;const R=window.__r1512;R.frames++;R.ally+=before;R.allyAfter+=after;return r;};w.__r1304=true;w.__r1336fx=true;sc.render=w;});
const t0=await A(()=>time);await p.waitForFunction(a=>time>=a&&window.__r1512.frames>=20,t0+2,{timeout:240000}).catch(()=>{});
const vis=await A(()=>({...window.__r1512,marked:window.__STORYWORLD_HERO_DEFENSE_R720__.inspect().stats.marked|0,r1336:window.__STORYWORLD_HERO_FX3D_R1336__.inspect(),r1302:(()=>{try{return window.__STORYWORLD_HWANDO3D_R1302__.inspect();}catch(_){return null;}})()}));
ok('deployed hero 2D bodies marked and kept through R1336/R1302 every frame',vis.frames>=10&&vis.marked>0&&vis.ally>0&&vis.allyAfter===vis.ally,{frames:vis.frames,ally:vis.ally,after:vis.allyAfter,marked:vis.marked,r1302ready:vis.r1302?.ready,removed:vis.r1336?.removed});
await shot('r1512-4-field');
const e=await A(()=>({r720:window.__STORYWORLD_HERO_DEFENSE_R720__.inspect().lastError,r1482:window.__STORYWORLD_SURVIVAL_RELIC_R1482__.inspect().lastError}));
ok('no page/module errors',!errs.length&&!e.r720&&!e.r1482,{errs,e});
await b.close();console.log(fail?`R1512 browser: ${fail} FAIL`:'R1512 browser: ALL PASS');process.exit(fail?1:0);
