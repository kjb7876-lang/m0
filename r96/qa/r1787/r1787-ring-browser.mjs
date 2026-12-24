// R1787 브라우저 검사(CI 밖) 원인 4: 검사가 그림을 미리 받아 주지 않고, 보통처럼 싸우다가 부른다 → 고리마다 영웅이 서 있어야 한다.
//  전에는 얼굴 그림만 보고 '몸 그림이 왔다'고 읽어 윤서하가 부른 일곱 명이 7초 내내 빈 시계 고리였다(몸 0/7). EGO R 은 이름표만 먼저 섰다.
//  SW_URL=http://127.0.0.1:4396/ OUT=/tmp/shots node r96/qa/r1787/r1787-ring-browser.mjs [seoha,ego]
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire('/home/user/m0/r96/qa/r1787/x.mjs')('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});const LIST=(process.argv[2]||'seoha,ego').split(',');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
for(const h of LIST){const cx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:Number(process.env.DPR||1)});
 await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r663.skillgrowth','{"on":false}']])localStorage.setItem(k,v);
  let s=7;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
  const real=requestAnimationFrame.bind(window),Q=window.__Q={cb:new Map(),id:1,man:false,at:0};window.requestAnimationFrame=f=>{const i=Q.id++;Q.cb.set(i,f);return i;};window.cancelAnimationFrame=i=>{Q.cb.delete(i);};
  Q.run=s=>{Q.at=s;const L=[...Q.cb.values()];Q.cb.clear();for(const f of L)try{f(s);}catch(e){console.error(e);}};const pump=()=>{if(!Q.man)Q.run(Math.max(Q.at+1,performance.now()));real(pump);};real(pump);Q.step=ms=>Q.run(Q.at+ms);});
 const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
 await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await p.evaluate(h=>window.__STORYWORLD_SURVIVAL_R600__.start(h==='ego'?'hwando':h,'normal'),h);await p.waitForFunction(()=>!loading&&player&&room,null,{timeout:150000});
 const calm=()=>p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const c=document.getElementById('r600Pick0');if(c&&modal)c.click();}catch(_){}try{if(modal)closePanel(true);}catch(_){}player.hp=maxHP();try{Z.qaCoreHp?.(1e9);}catch(_){}});
 await calm();if(h==='ego'){await p.evaluate(()=>{window.__STORYWORLD_CHEAT777__?.activate?.('777');});await p.waitForFunction(()=>!loading,null,{timeout:100000});await calm();await p.evaluate(()=>{player.egoSovereignR1046=true;});}
 await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown===true,null,{timeout:120000});
 // 정화 구슬에서 떨어진 빈 바닥, 진짜 몹은 멀리 둔다. 그리기 목록에서 '부른 자리의 몸'과 '부른 자리의 다른 표시'를 센다.
 await p.evaluate(ringId=>{/* EGO 가 부른 윤서하는 자기 패시브로 아르벨리아 고리(r949:foot, 영웅 몸 없음)도 세우므로 재는 영웅의 고리만 본다 */auto=false;for(const [dx,dy] of [[-6,2],[-6,0],[-5,4],[-7,3],[0,7],[6,5]]){const x=player.x+dx,y=player.y+dy;if(!(typeof wallAt==='function'&&wallAt(x,y,.6))){player.x=x;player.y=y;break;}}
  const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,cur=sc.render,K=window.__K={bodies:[],rings:[]},w=function(cmds){const r=cur.apply(this,arguments),ah=actorHeight();
   K.rings=[...new Map(cmds.filter(c=>String(c?.owner?.id||'').startsWith(ringId)).map(c=>[c.owner.id,[c.owner.x,c.owner.y]])).values()];
   K.bodies=cmds.filter(c=>c?.kind==='image'&&c.owner?.kind==='hero'&&!c.owner.r350&&Math.hypot(c.owner.x-player.x,c.owner.y-player.y)>.3&&!/barrier|sig-|aura|glow|shield|\/fx/.test(String(c.sourcePath))&&Math.abs(c.points[3][1]-c.points[0][1])>ah*.55).map(c=>[c.owner.x,c.owner.y]);return r;};
  for(const k of Object.keys(cur))w[k]=cur[k];w.__r1304=true;sc.render=w;
  const base=tick;tick=function(){const r=base.apply(this,arguments);for(const e of room.enemies)if(e.hp>0){e.x=player.x+300;e.y=player.y+300;e.visible=false;e.speed=0;}return r;};window.__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);window.__Q.man=true;},h==='ego'?'r1157:ring:':'r949:foot:');
 const step=async(ms=66)=>{await p.evaluate(ms=>{player.hp=maxHP();window.__Q.step(ms);},ms);await p.waitForTimeout(20);};
 const look=()=>p.evaluate(h=>{const L=h==='ego'?window.__STORYWORLD_EGO_SUMMON_R1157__.bodies():window.__STORYWORLD_SEOHA_EPOCH_R949__.inspect().summons||[],B=window.__K.bodies,R=window.__K.rings,gap=q=>Math.min(9,...B.map(b=>Math.hypot(b[0]-q[0],b[1]-q[1])));
  /* 화면에 그려진 고리와 그려진 몸을 맞대어 본다(판정 자리는 걷는 동안 그림보다 앞서간다, R1374) */
  return {rings:L.length,drawn:R.length,heroes:L.map(s=>s.hero),stood:R.filter(q=>gap(q)<.1).length,gap:R.length?+Math.max(...R.map(gap)).toFixed(2):null};},h);
 const shot=async name=>{if(!OUT)return;const c=await p.evaluate(()=>{const q=project(player.x,player.y),r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+q.x*r.width/W,y:r.top+q.y*r.height/H};});await p.screenshot({path:`${OUT}/${h}-${name}.png`,clip:{x:Math.max(0,Math.min(960-420,c.x-210)),y:Math.max(0,Math.min(540-300,c.y-190)),width:420,height:300}});};
 // 15초쯤 보통 싸움: 0.4초마다 한 대(패시브는 안 터지게)
 const hit=()=>p.evaluate(()=>{const e=room.enemies.find(v=>v.hp>0);if(e){e.maxHp=e.hp=1e8;hitEnemy(e,1,{});}});
 if(h==='seoha')await p.evaluate(()=>window.__STORYWORLD_SEOHA_EPOCH_R949__.qaRandom(()=>.99));
 for(let i=0;i<220;i++){if(i%6===0&&h==='seoha')await hit();await step();}
 await shot('0-before');
 if(h==='seoha'){await p.evaluate(()=>{const S=window.__STORYWORLD_SEOHA_EPOCH_R949__;S.qaReset();S.qaForce('heroes');});await hit();}else await p.evaluate(()=>window.__STORYWORLD_EGO_SUMMON_R1157__.qaSummon());
 const L=[];for(let i=0;i<90;i++){await step();L.push(await look());if(i===5)await shot('1-after');if(i===30)await shot('2-two-seconds');}
 const live=L.filter(v=>v.rings>0),want=h==='seoha'?7:1;
 ok(`${h}: ${want}명을 불렀다`,live.length>=80&&live[0].rings===want,live[0]);
 ok(`${h}: 부른 동안 내내 고리마다 영웅이 서 있다`,live.length>0&&live.slice(3).every(v=>v.stood===v.rings&&v.drawn===v.rings),{t:[0,5,15,30,60,80].map(i=>live[i]&&live[i].stood+'/'+live[i].rings),heroes:live[0]?.heroes,gap:Math.max(...live.slice(3).map(v=>v.gap??9))});
 if(h==='ego'){/* 부를 수 있는 일곱 영웅을 하나씩, 주인이 걷는 동안에도 */const bad=[],seen=new Set();for(let g=0;g<7;g++){await p.evaluate(g=>{const S=window.__STORYWORLD_EGO_SUMMON_R1157__;S.set(false);window.__Q.step(66);S.set(true);S.qaRandom(()=>(g+.5)/7);S.qaSummon();},g);
   let gap=0,miss=0;for(let i=0;i<45;i++){if(i>8&&i<34)await p.evaluate(g=>{const nx=player.x+(g%2?.1:-.1);if(!(typeof blocked==='function'&&blocked(nx,player.y,.3)))player.x=nx;},g);await step();const v=await look();if(v.heroes[0])seen.add(v.heroes[0]);if(i>3){gap=Math.max(gap,v.gap??9);if(v.stood!==1||v.drawn!==1)miss++;}}if(miss)bad.push([[...seen].at(-1),miss,gap]);}
  ok('ego: 일곱 영웅 모두 걷는 동안에도 고리가 몸 발밑에 붙어 있다',seen.size===7&&!bad.length,{seen:[...seen],bad});}
 const a=await p.evaluate(()=>{const q=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return [q.shown,q.opacity,q.lastBodyAlpha];});ok(`${h}: 조종 영웅 3D 는 또렷하다`,a[0]===true&&Math.min(a[1]??1,a[2]??1)>.9,a);
 ok(`${h}: 페이지 오류 없음`,errs.length===0,errs);await cx.close();}
await b.close();console.log(`${n-bad}/${n}`);process.exit(bad?1:0);
