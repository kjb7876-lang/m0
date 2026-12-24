// R1787 브라우저 검사(CI 밖) 원인 2: 다른 영웅을 소환해 둔 동안 보호막이 켜져 있어도 조종 영웅의 3D 가 옅어지지 않고, 3D 위에 2D 몸이 남지 않으며, 소환된 영웅은 2D 로 계속 보인다.
//  소환은 원래 확률이라 가끔만 났다 → 저마다 있는 검사용 손잡이로 바로 부른다(윤서하 R949, EGO R1157, 헌터 R952). 페르소나는 EGO 가 부른 라우렌이 남은 채 바꾼 경우.
//  SW_URL=http://127.0.0.1:4396/ OUT=/tmp/shots node r96/qa/r1787/r1787-summon-browser.mjs [seoha,ego,hunter,persona]
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const LIST=(process.argv[2]||'seoha,ego,hunter,persona').split(','),baseOf=h=>({ego:'hwando',persona:'lauren'}[h]||h);
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,600)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:Number(process.env.DPR||1)});
await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
 const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
 Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal'),baseOf(LIST[0]));await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const c=document.getElementById('r600Pick0');if(c&&modal)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}player.hp=maxHP();player.invincible=0;try{Z.qaCoreHp?.(1e9);}catch(_){}});
await calm();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__?.activate?.('777'));await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();
await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown===true,null,{timeout:90000});
await p.evaluate(()=>{auto=false;const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,cur=sc.render,K=window.__K={};
 const w=function(cmds){const r=cur.apply(this,arguments),h=actorHeight(),L=cmds.filter(c=>c?.kind==='image'&&c.owner?.kind==='hero'&&!c.owner.r350&&!/barrier|sig-|sigil|aura|glow|shield|\/fx/.test(String(c.sourcePath))&&!(c.r1113tint&&c.r409Outlined)&&Math.abs(c.points[3][1]-c.points[0][1])>h*.55),d=c=>Math.hypot(c.owner.x-player.x,c.owner.y-player.y);
  K.mine=L.filter(c=>d(c)<.002).map(c=>String(c.sourcePath).slice(-60));K.guests=new Set(L.filter(c=>d(c)>.3).map(c=>c.owner.x.toFixed(2)+','+c.owner.y.toFixed(2))).size;return r;};
 for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
 const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies)if(e.hp>0){e.x=player.x+300;e.y=player.y+300;e.visible=false;e.speed=0;}return r;};window.__Q.man=true;});
const look=()=>p.evaluate(()=>{const R=window.__STORYWORLD_HWANDO3D_R1302__.inspect(),G=f=>{try{return f()||[];}catch(_){return [];}};return {shown:R.shown,hero:R.hero,a:+Math.min(R.lastBodyAlpha,R.opacity??1).toFixed(2),mine:window.__K.mine,guests:window.__K.guests,
 want:G(()=>window.__STORYWORLD_EGO_SUMMON_R1157__.bodies()).length+G(()=>window.__STORYWORLD_HUNTER_SQUAD_R952__.bodies()).length+(window.__STORYWORLD_SEOHA_EPOCH_R949__.inspect().active?.kind==='heroes'?1:0)};});
const step=async(ms,shot)=>{await p.evaluate(ms=>{player.hp=maxHP();window.__Q.step(ms);},ms);await p.waitForTimeout(15);if(OUT&&shot)await p.screenshot({path:`${OUT}/${shot}.jpg`,type:'jpeg',quality:92});return look();};
const become=async h=>{await p.evaluate(async([h,base])=>{for(const v of [base,'lauren','slayer','neon'])try{await ensureImages(heroPaths(v));}catch(_){}player.personaHeroR1113=h==='persona';player.egoSovereignR1046=h==='ego';player.hero=base;player.moving=false;player.attackAnim=0;for(let i=0;i<8;i++){window.__Q.step(66);await new Promise(r=>setTimeout(r,60));}},[h,baseOf(h)]);
 let v;for(let i=0;i<80;i++){v=await step(66);if(v.shown&&v.hero===h)break;await p.waitForTimeout(250);}return v;};
// EGO 는 몸 그림이 온 영웅부터 부른다(원인 4) → 부르려는 영웅의 그림을 먼저 받고, 준비됐는지 다시 묻는 0.25초를 지나게 한다.
const egoCalls=hero=>p.evaluate(async hero=>{const E=window.__STORYWORLD_EGO_SUMMON_R1157__;let got=null;if(hero){await ensureImages(heroPaths(hero));for(let i=0;i<8;i++)window.__Q.step(66);}for(let i=0;i<40&&!got;i++){E.qaRandom(()=>i/40);if(E.qaSummon()){const s=E.inspect().summons.at(-1);if(s.hero===hero||!hero){got=s.hero;break;}E.set(false);E.set(true);}}E.qaRandom(null);return got;},hero);
for(const h of LIST){await calm();const v0=await become(h==='persona'?'ego':h);ok(h+': 3D 영웅이 보인다',v0?.shown,v0);
 let called;
 if(h==='seoha')called=await p.evaluate(()=>{const S=window.__STORYWORLD_SEOHA_EPOCH_R949__;S.qaReset();S.qaTrio(['lauren','slayer','neon']);/* 무한생존 1레벨이라 잠긴 소환을 검사 동안 연다 */window.__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);return true;});
 else if(h==='hunter')called=await p.evaluate(()=>['squad','call','slayer','one','two','three',...Object.keys(window.__STORYWORLD_HUNTER_SQUAD_R952__.names)].filter(k=>window.__STORYWORLD_HUNTER_SQUAD_R952__.names[k]).map(k=>window.__STORYWORLD_HUNTER_SQUAD_R952__.force(k)).some(Boolean));
 else called=await egoCalls(h==='persona'?'lauren':'');
 if(h==='seoha'||h==='hunter')await p.evaluate(()=>{const e=room.enemies.find(v=>v.hp>0);e.maxHp=e.hp=1e8;window.__E=e;});
 if(h==='persona')await become('persona');
 if(h==='seoha')for(let i=0;i<40;i++){await p.evaluate(()=>{const e=window.__E,S=window.__STORYWORLD_SEOHA_EPOCH_R949__;e.x=player.x+1.5;e.y=player.y-1.5;e.visible=true;if(S.inspect().active?.kind!=='heroes'){S.qaReset();S.qaForce('heroes');hitEnemy(e,1,{});}});const v=await step(66);if(v.want)break;await p.waitForTimeout(150);}
 const L=[];for(const act of ['서기','A','q','w','e']){await p.evaluate(a=>{player.shield=50;player.attackCD=player.specialCD=player.blinkCD=0;try{window.__STORYWORLD_SKILLS_R181__?.resetCooldowns?.();}catch(_){}
   if(window.__E&&a==='A'){const e=window.__E;e.x=player.x+1.5;e.y=player.y-1.5;e.visible=true;}
   if(a==='A')basicAttack(true);else if(a==='q')special();else if(a!=='서기')window.__STORYWORLD_WER__.cast(a,false);},act);
  for(let i=0;i<8;i++){await p.evaluate(()=>{player.shield=50;});L.push({act,i,...await step(66,i===4?h+'-'+act:'')});}}
 const G=L.filter(v=>v.guests>0);
 ok(`${h}: 소환된 영웅이 2D 로 보인다(${G.length}/${L.length}칸)`,G.length>=8,{called,want:L.map(v=>v.want).join('')});
 ok(`${h}: 소환 동안 3D 가 옅어지지 않는다`,L.every(v=>v.shown&&v.a>.9),L.filter(v=>!(v.shown&&v.a>.9)).map(v=>v.act+v.i+' '+v.a));
 ok(`${h}: 소환 동안 3D 위에 2D 몸이 남지 않는다`,L.every(v=>!v.mine.length),[...new Set(L.flatMap(v=>v.mine))]);
 await p.evaluate(()=>{window.__E=null;player.shield=0;try{window.__STORYWORLD_SEOHA_EPOCH_R949__.qaReset();}catch(_){}});for(let i=0;i<110;i++)await p.evaluate(()=>tick(.066));}
ok('페이지 오류 0',!errs.length,errs.slice(0,3));await b.close();console.log(`R1787 summon browser: ${n-bad}/${n}`);process.exit(bad?1:0);
