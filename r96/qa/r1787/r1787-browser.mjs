// R1787 브라우저 검사(CI 밖): 라우렌 → 페르소나로 바꾼 뒤 분신·A·Q·W·E·R 동안 3D 몸 위에 2D 몸이 남지 않는다.
//  렌더러를 감싸는 차례(R409 테두리 ↔ R1113 몸 바꾸기)는 켤 때마다 달라 가끔만 나던 버그라, 두 차례를 하나씩 강제로 만들어 둘 다 본다.
//  SW_URL=http://127.0.0.1:4396/ OUT=/tmp/shots node r96/qa/r1787/r1787-browser.mjs [outline-last|outline-first]
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'/tmp/r1787-shots';fs.mkdirSync(OUT,{recursive:true});
const ORDERS=process.argv[2]?[process.argv[2]]:['outline-last','outline-first'];
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
// 인스턴스 render 를 먼저 감싼 쪽이 안쪽 = 나중에 돈다
const HOOK={'persona-hero-r1113.js':["typeof r.render==='function'&&!wrapped.has(r)){",'P'],'combat-read-r409.js':['!r.render.__r409&&!wrapped.has(r)){','O']};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
for(const order of ORDERS){const first=order==='outline-last'?'O':'P';
 const cx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:Number(process.env.DPR||1)});
 for(const [file,[key,me]] of Object.entries(HOOK))await cx.route('**/'+file+'*',async r=>{const res=await r.fetch(),t=await res.text();if(t.split(key).length!==2)throw new Error('감싸는 자리를 못 찾음: '+file);
  await r.fulfill({response:res,body:t.replace(key,key+(me===first?'':`if(!window.__ORD)return;`)+`window.__ORD=(window.__ORD||'')+'${me}';`)});});
 await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
  const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
  Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
 const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
 await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await p.evaluate(()=>window.__STORYWORLD_SURVIVAL_R600__.start('lauren','normal'));await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
 const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const c=document.getElementById('r600Pick0');if(c&&modal)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}player.hp=maxHP();player.invincible=0;try{Z.qaCoreHp?.(1e9);}catch(_){}});
 await calm();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__?.activate?.('777'));await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();
 await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown===true&&String(window.__ORD||'').length>=2,null,{timeout:90000});
 ok(order+': 감싸는 차례를 정한 대로 만들었다',(await p.evaluate(()=>window.__ORD)).startsWith(first==='O'?'OP':'PO'),await p.evaluate(()=>window.__ORD));
 await p.evaluate(()=>{auto=false;const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,cur=sc.render,K=window.__K={left:[]};
  // 3D 가 몸을 뺀 뒤 실제로 그려지는 명령에서, 조종 영웅 자리에 남은 바꿔 끼운 몸
  const w=function(cmds){const r=cur.apply(this,arguments);K.dome=cmds.filter(c=>c?.kind==='image'&&c.owner?.kind==='hero'&&c.r409Outlined==='hero'&&/:\d+,\d+,160,160:/.test(String(c.sourcePath))).length;K.left=cmds.filter(c=>c?.kind==='image'&&c.r1113===true&&c.r1113tint!==true&&/^hero:|^r(350|448):(ghost|over):hero/.test(String(c.owner?.id))&&Math.hypot(c.owner.x-player.x,c.owner.y-player.y)<.3).map(c=>String(c.owner.id)+' '+String(c.sourcePath).slice(-70));return r;};
  for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
  const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies){if(e===K.e){e.x=K.x;e.y=K.y;e.hp=e.maxHp=1e8;e.speed=0;e.attack=null;e.rangedWindup=0;}else if(e.hp>0){e.x=player.x+300;e.y=player.y+300;e.visible=false;e.speed=0;}}return r;};
  K.place=()=>{K.e=room.enemies.find(v=>v.hp>0&&!v.boss&&!/둥지/.test(v.name))||room.enemies.find(v=>v.hp>0);K.x=player.x+3;K.y=player.y-3;};
  K.look=()=>({shown:window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown,hero:window.__STORYWORLD_HWANDO3D_R1302__.inspect().hero,left:K.left,dome:K.dome,op:window.__STORYWORLD_HWANDO3D_R1302__.inspect().lastBodyAlpha});window.__Q.man=true;});
 const step=async(ms=66,shot='')=>{await p.evaluate(ms=>window.__Q.step(ms),ms);await p.waitForTimeout(20);if(shot)await p.screenshot({path:`${OUT}/${order}-${shot}.jpg`,type:'jpeg',quality:92});return p.evaluate(()=>window.__K.look());};
 await p.evaluate(async()=>{player.personaHeroR1113=true;for(let i=0;i<8;i++){window.__Q.step(66);await new Promise(r=>setTimeout(r,60));}});
 let v=null;for(let i=0;i<60;i++){v=await step();if(v.shown&&v.hero==='persona')break;await p.waitForTimeout(250);}ok(order+': 페르소나 3D 몸이 보인다',v?.shown&&v.hero==='persona',v);
 const judge=(name,L)=>ok(`${order}: ${name} — 3D 는 계속 보이고 2D 몸은 남지 않는다`,L.every(v=>v.shown&&!v.left.length),{shown:L.filter(v=>v.shown).length+'/'+L.length,left:[...new Set(L.flatMap(v=>v.left))]});
 let L=[];await p.evaluate(()=>{player.ego=2;});for(let i=0;i<14;i++)L.push(await step(66,i===7?'EGO':''));judge('EGO',L);
 ok(order+': EGO — 보호막 돔은 다른 영웅처럼 몸과 함께 빠지고, 3D 가 돔의 투명도를 따라가지 않는다',L.every(v=>!v.dome&&v.op>.9),L.map(v=>[v.dome,+v.op.toFixed(2)]));
 for(let i=0;i<30;i++)await step(80);
 await p.evaluate(()=>{window.__K.place();const C=window.__STORYWORLD_CLONE_R767__;for(const d of [1.2,2.1,3])C.spawn(player.x+d,player.y-d,{life:.6,alpha:.4,dir:'right'});});
 L=[];for(let i=0;i<5;i++)L.push(await step(66,i===1?'clones':''));judge('분신 셋',L);for(let i=0;i<8;i++)await step();
 for(const act of ['A','q','w','e','r']){await calm();await p.evaluate(()=>{for(let i=0;i<16;i++)tick(.066);window.__Q.step(66);window.__K.place();player.attackCD=player.specialCD=player.ultimateCD=player.blinkCD=0;try{window.__STORYWORLD_SKILLS_R181__?.resetCooldowns?.();}catch(_){}});
  await p.evaluate(a=>{if(a==='A')basicAttack(true);else if(a==='q')special();else window.__STORYWORLD_WER__.cast(a,false);},act);L=[];for(let i=0;i<(act==='r'?14:10);i++)L.push(await step(80,i%3===1?act+'-'+i:''));judge(act.toUpperCase(),L);}
 for(const act of ['A','q','e']){await calm();await p.evaluate(()=>{player.ego=0;for(let i=0;i<16;i++)tick(.066);window.__Q.step(66);window.__K.place();player.attackCD=player.specialCD=player.ultimateCD=player.blinkCD=0;try{window.__STORYWORLD_SKILLS_R181__?.resetCooldowns?.();}catch(_){}});
  await p.evaluate(a=>{player.ego=5;if(a==='A')basicAttack(true);else if(a==='q')special();else window.__STORYWORLD_WER__.cast(a,false);},act);L=[];for(let i=0;i<9;i++){await p.evaluate(()=>{player.ego=5;});L.push(await step(66,i===3?'EGO-'+act:''));}
  ok(`${order}: EGO 중 ${act.toUpperCase()} — 2D 몸·돔이 남지 않고 3D 가 옅어지지 않는다`,L.every(v=>v.shown&&!v.left.length&&!v.dome&&v.op>.9),L.map(v=>[v.left.length,v.dome,+v.op.toFixed(2)]));}
 ok(order+': 페이지 오류 0',!errs.length,errs.slice(0,3));await cx.close();}
await b.close();console.log(`R1787 browser: ${n-bad}/${n}`);process.exit(bad?1:0);
