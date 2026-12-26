// R2864 브라우저 검사(CI 밖): 배치한 영웅들이 기술을 모두 쓰는 동안, 화면에 넘기는 목록에 2D 영웅 몸·분신·잔상이 하나도 남지 않는다.
//   심사 1차(#1835)의 두 흠 — 2D EGO 가 3D EGO 위에 겹침, 배치 영웅의 수묵 분신이 회색 망토처럼 남음 — 을 표지(r2740)와 상관없이 그림의 주인으로 센다.
//   SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r2860/r2864-leftover-browser.mjs hwando,ego,slayer,gunner   (영웅 넷까지, 약 1분. 화소는 안 그려 빠르다)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const ids=(process.argv[2]||'hwando,ego').split(','),STEPS=+(process.env.STEPS||150);let n=0,bad=0;const ok=(v,l,i)=>{n++;if(!v)bad++;console.log(v?'PASS':'FAIL',l,i===undefined?'':JSON.stringify(i).slice(0,1500));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await (await b.newContext({viewport:{width:640,height:360}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.addInitScript(()=>{const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);});
await p.goto(process.env.SW_URL||'http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),['hunter','gunner','michaela','neon','lauren'].find(h=>!ids.includes(h)));await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
await p.evaluate(async ids=>{window.close0=()=>{for(let i=0;i<4&&modal;i++){document.getElementById('r600Pick0')?.click();try{if(modal)closePanel(true);}catch(_){}}};const Z=__STORYWORLD_SURVIVAL_R600__,D=__STORYWORLD_HERO_DEFENSE_R720__;try{Z.skipNarration();}catch(_){}close0();auto=false;
 for(let i=0;i<14;i++)__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__.eastClear(Z.wings.S(),i);D.qaGive(1e8);window.__STORYWORLD_SKILL_UNLOCK_R1275__?.set(false);for(const k of ['__STORYWORLD_EGO_SOVEREIGN_R1046__','__STORYWORLD_PERSONA_HERO_R1113__'])if(window[k]&&!Object.isFrozen(window))try{window[k]={...window[k],unlocked:()=>true};}catch(_){}window.__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);
  const c=room.survivalR600.centre,at=[[2.2,.4],[-2.1,.3],[.2,-2.2],[.1,2.3]];let h=[c.x-3,c.y+.6];for(const [x,y] of [[-3,.6],[3,.6],[.6,3],[.6,-3]])if(!blocked(c.x+x,c.y+y,.5)){h=[c.x+x,c.y+y];break;}
 for(const [i,id] of ids.entries()){await ensureImages(heroPaths(({ego:'hwando',persona:'lauren'})[id]||id));player.x=h[0]+at[i][0];player.y=h[1]+at[i][1];const k=D.allies().length;D.buy(id);if(D.allies().length===k)D.placeHere(id,{x:player.x,y:player.y});}
 player.x=h[0];player.y=h[1];const base=tick;tick=function(){const r=base.apply(this,arguments);player.hp=maxHP();player.x=h[0];player.y=h[1];return r;};
 const S=[[2.9,-1.2],[-3.4,.2],[.2,-3.2],[-1.6,3.8],[-3,-2.6],[2.4,-3.6]];window.foes0=()=>{const L=room.enemies.filter(e=>e.hp>0&&!e.boss).slice(0,6);room.enemies=L;L.forEach((e,i)=>{e.maxHp=e.hp=1e12;e.x=h[0]+S[i][0];e.y=h[1]+S[i][1];e.speed=0;e.cd=1e9;});};
 window.step0=n=>{for(let i=0;i<n;i++){close0();foes0();__Q.run(__Q.at+50);}};},ids);
await p.waitForFunction(ids=>{close0();return window.__STORYWORLD_HWANDO3D_R1302__.inspect().ready&&ids.every(id=>window.__STORYWORLD_ALLY_HERO3D_R2740__.ready(id));},ids,{timeout:60000,polling:300}).catch(async()=>{ok(false,'준비: 3D 모델이 모두 옴',await p.evaluate(()=>({main:window.__STORYWORLD_HWANDO3D_R1302__.inspect().ready,modal:!!modal,loading:!!loading,...window.__STORYWORLD_ALLY_HERO3D_R2740__.inspect()})));process.exit(1);});
await p.evaluate(()=>{__Q.man=true;step0(12);});
// 배치한 헌터·윤서하가 부를 영웅도 부르기 전에 와 있어야 한다(안 그러면 처음 몇 초는 2D 로 나온다)
const calls=await p.evaluate(ids=>{const L=[];if(ids.includes('hunter'))L.push('slayer');if(ids.includes('seoha'))L.push(...__STORYWORLD_PASSIVE_UNLOCK_R1025__.summonList('seoha',['seoha']));return [...new Set(L)];},ids);
if(calls.length){await p.evaluate(()=>{__Q.man=false;});const came=await p.waitForFunction(L=>{close0();foes0();return L.every(id=>window.__STORYWORLD_ALLY_HERO3D_R2740__.ready(id));},calls,{timeout:45000,polling:300}).then(()=>true,()=>false);
 ok(came,'배치한 영웅이 부를 영웅을 미리 받음 '+calls.join('·'),await p.evaluate(()=>window.__STORYWORLD_ALLY_HERO3D_R2740__.inspect().models));await p.evaluate(()=>{__Q.man=true;});}
await p.evaluate(()=>{__STORYWORLD_HERO_DEFENSE_R720__.qaSkills(true);});
const placed=await p.evaluate(()=>__STORYWORLD_HERO_DEFENSE_R720__.bodies().length);ok(placed===ids.length,'준비: 배치한 영웅이 모두 서 있음',placed);
await p.evaluate(()=>{const r=__STORYWORLD_PHASE1__.controller.state.three,I=__STORYWORLD_HWANDO_INK_R945__,B=__STORYWORLD_HERO_DEFENSE_R720__.bodies();window.R0=r.renderer.render;r.renderer.render=()=>{};
 // 영웅 그림 경로 모두(정면·공격·기술·걷기 …)와 방향 그림 묶음
 const art=new Set(),dig=v=>{if(typeof v==='string')art.add(v.replace(/^.*\/m0\//,''));else if(v&&typeof v==='object')for(const k in v)dig(v[k]);};dig(heroArt);window.left0={};window.seen0={ink:0,frames:0,came:0};/* 맨 바깥에서 들어온 목록을 붙잡아, 다 그린 뒤 그 목록에 남은 것을 센다 */const base=r.commands.render,w=function(list){window.list0=list;for(const c of list||[])if((c?.kind==='r1785'?c.r1785:c)?.r2740)seen0.came++;return base.apply(this,arguments);};for(const k of Object.keys(base))w[k]=base[k];r.commands.render=w;
 window.scan0=()=>{seen0.frames++;for(const x of B)if(I.echoSlots(x).length)seen0.ink++;const A=__STORYWORLD_ALLY_HERO3D_R2740__;for(const c0 of window.list0||[]){const c=c0?.kind==='r1785'?c0.r1785:c0;if(c?.kind!=='image')continue;const s=String(c.sourcePath||'').replace(/^.*\/m0\//,'');if(!(A.pure.isBody(c)||art.has(s)||/hero_direction\d+\//.test(s)))continue;const o=c.owner||{};if(o.kind==='effect'&&o.r953||/\/trail-/.test(s))continue;/* 기억사수의 땅 고리와 칼이 지나간 자국은 이펙트지 몸이 아니다 */const k=[s,o.kind||'-',o.r945Clone?'수묵 분신':o.r767Clone?'실검무 분신':c.r2862?'잔상':o.r720Ally?'배치 몸':'몸'].join(' | ');(left0[k]??={n:0,at:[o.x,o.y].map(v=>+(+v).toFixed(1)),a:+(c.style?.globalAlpha??1).toFixed(2),key:String(c.key).slice(0,60),own:Object.keys(o).join(),id:o.id}).n++;}};
 for(const x of B)if(x.hero==='hwando')I.force('clones',x);});
for(let i=0;i<STEPS;i+=10)await p.evaluate(()=>{for(let i=0;i<10;i++){step0(1);scan0();}});
const out=await p.evaluate(()=>({left:left0,seen:seen0})),L=Object.entries(out.left).sort((a,b)=>b[1].n-a[1].n);
if(ids.some(i=>i==='hwando'||i==='ego'))ok(out.seen.ink>0,'준비: 배치한 환도·EGO 가 수묵 분신을 부름',out.seen);
ok(out.seen.came>0,'준비: 화면 목록에 배치 몸이 실제로 들어옴',out.seen.came);
ok(!L.length,ids.join('·')+' 이 기술을 쓰는 동안 2D 영웅 몸·분신·잔상이 안 남음('+out.seen.frames+'장면)',L.length?L.slice(0,14):undefined);
ok(!errs.length,'게임 오류 없음',errs.length?errs.slice(0,3):undefined);console.log(JSON.stringify({ids,total:n,failed:bad,method:'헤드리스 크로뮴, 화면 목록만 읽음(화소·GPU 검증 아님)'}));await b.close();process.exit(bad?1:0);
