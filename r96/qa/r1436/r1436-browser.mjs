// R1436 무한생존 배치 창 개선 + 장 끝 한 번 고르기 — 헤드리스 브라우저 검사(소프트웨어 렌더링. 그래픽·GPU·실기기 손맛은 미검증).
//  SW_URL(기본 http://127.0.0.1:4410/m0/) · SHOT(스크린샷 폴더) · ONLY=A,B,C,D
//  A 배치 영웅이 화면에 보임(3D 영웅 기본 설정에서 몸 그림·이름표)   B 배치 창: 정화 구슬 강화를 정화 결정으로
//  C 배치 창이 움직이지 않음(3화면, 실제 마우스 누름)                  D 장이 끝나면 강화 창 한 번, 쌓인 만큼 몰아 줌
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=E.SHOT||'',ONLY=(E.ONLY||'A,B,C,D').split(',');if(SHOT)fs.mkdirSync(SHOT,{recursive:true});
let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
async function open(vw=1280,vh=720){const ctx=await b.newContext({viewport:{width:vw,height:vh}});/* 3D 영웅 설정은 건드리지 않는다(공개판 기본 = 조종 영웅 3D, 배치 영웅 2D) */
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));
 await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
 await p.locator('#survivalStartR600').click();await p.locator('[data-r600diff="easy"]').click();await p.locator('[data-r600hero="hwando"]').click();await p.locator('#r600Go').click();
 await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
 await p.evaluate(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;window.__q={Z,D:window.__STORYWORLD_HERO_DEFENSE_R720__,W:window.__STORYWORLD_SURVIVAL_WINGS_R1430__,live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',
  run:async(secs,each,keepModal)=>{const t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<90000){if(modal&&!keepModal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();continue;}}if(modal&&keepModal)break;
    if(Z.narr().playing)Z.skipNarration();if(each)each();player.hp=maxHP();tick(1/30);if(++k%8===0)await new Promise(r=>setTimeout(r,0));}return time-t0;},
  clear:()=>{for(const e of room.enemies)if(window.__q.live(e)&&!e.r1430Nest&&!e.r1430Hunt){try{killEnemy(e);}catch(_){e.hp=0;}}}};});
 return {ctx,p,errs,A:(f,a)=>p.evaluate(f,a)};}
const errsOf=o=>o.A(()=>({d:window.__q.D.inspect().stats.errors,z:window.__q.Z.inspect().stats.errors,w:window.__q.W.inspect().stats.errors,last:window.__q.D.inspect().lastError||window.__q.Z.inspect().lastError}));
// 두 PNG(같은 크기)에서 값이 thr 넘게 다른 화소 수 — 빈 쪽에서 그림으로 풀어 센다(외부 모듈 없이)
const PNG=true,cmpPage=await (await b.newContext()).newPage();
async function diffCount(a,b2,thr=28){return cmpPage.evaluate(async([x,y,thr])=>{const px=async s=>{const im=await createImageBitmap(await (await fetch('data:image/png;base64,'+s)).blob()),c=new OffscreenCanvas(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,im.width,im.height).data;};
 const A=await px(x),B=await px(y);let c=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>thr)c++;return c;},[a.toString('base64'),b2.toString('base64'),thr]);}

// ── A. 배치 영웅이 보인다 ──
if(ONLY.includes('A')){const o=await open(1280,720);
 const place=await o.A(async()=>{const q=window.__q,c=room.survivalR600.centre;await q.run(1);q.D.qaGive(5000);const out=[];
  for(const [id,dx,dy] of [['hunter',3,0],['seoha',-3,1],['slayer',0,3],['gunner',1.5,-3]]){player.x=c.x+dx;player.y=c.y+dy;out.push(q.D.buy(id).placed===true);}
  const hold=()=>{player.x=c.x-6;player.y=c.y-3;q.clear();};await q.run(2,hold);window.__hold=hold;return out;});
 check(place.every(Boolean),'A 영웅 4명 영입·배치 '+JSON.stringify(place));
 for(let i=0;i<3;i++){await o.p.waitForTimeout(1500);await o.A(()=>window.__q.run(.3,window.__hold));}
 // 몸통 자리(발밑 고리 위 상자)를 배치 영웅이 있을 때/치운 뒤 찍어 비교한다 — 고리·이름표는 상자 밖
 const boxes=await o.A(()=>window.__q.D.allyBoxes().map(b=>b&&{x:Math.round(b[0]+b[2]*.3),y:Math.round(b[1]+b[3]*.25),width:Math.max(4,Math.round(b[2]*.4)),height:Math.max(4,Math.round(b[3]*.5))}));/* 몸 그림 상자의 가운데(가로 40%·세로 50%) — 고리·이름표 밖 */
 check(boxes.length===4&&boxes.every(Boolean),'A 배치 영웅 몸 그림 4장이 그리기 목록에 있음 '+JSON.stringify(boxes));
 // 그리기 직전 목록(CommandScene.render 가 끝난 뒤의 같은 배열)에 배치 영웅 몸 그림이 남아 있는가 — 고치기 전에는 R1336 이 여기서 지웠다
 const kept=await o.A(async()=>{const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,base=sc.render;let left=null;sc.render=function(cmds){const r=base.apply(this,arguments);try{if(Array.isArray(cmds)&&left===null)left=cmds.filter(c=>c&&c.kind==='image'&&c.owner&&c.owner.kind==='hero'&&/\/(hunter|seoha|slayer|gunner)\//.test(String(c.sourcePath||c.image?.src||''))).length;}catch(_){}return r;};
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));sc.render=base;return left;});
 check(kept>=4,'A 그리기 직전까지 배치 영웅 몸 그림이 남아 있음(남은 장수 '+kept+')');
 const st0=await o.A(()=>({...window.__q.D.inspect().stats}));
 await o.A(()=>{window.__q.clear();});await o.p.waitForTimeout(700);
 const withAlly=[];for(const c of boxes)withAlly.push(await o.p.screenshot({clip:c}));if(SHOT)await o.p.screenshot({path:SHOT+'/a-allies.png'});
 const st1=await o.A(()=>({...window.__q.D.inspect().stats}));
 await o.A(()=>{const D=window.__q.D;for(let i=3;i>=0;i--)D.remove(i);});await o.p.waitForTimeout(700);
 const without=[];for(const c of boxes)without.push(await o.p.screenshot({clip:c}));
 const diffs=[];for(let i=0;i<boxes.length;i++)diffs.push(Math.round(100*(await diffCount(withAlly[i],without[i],14))/(boxes[i].width*boxes[i].height)));
 check(!!PNG&&diffs.every(d=>d>=20),'A 배치 영웅 몸 그림이 화면에 나온다(몸통 상자에서 달라진 화소 % — 치운 화면과 비교): '+JSON.stringify(diffs));
 check((st1.tags||0)>(st0.tags||0)&&(st1.marked||0)>0,'A 이름표·주인 표시가 프레임마다 그려짐 '+JSON.stringify([st0.tags||0,st1.tags||0,st1.marked||0]));
 const e=await errsOf(o);check(e.d===0&&e.z===0&&o.errs.length===0,'A 오류 0 '+(e.last||'')+o.errs.join('|'));await o.ctx.close();}

// ── B. 정화 구슬 강화를 정화 결정으로 ──
if(ONLY.includes('B')){const o=await open(1280,720);
 let r=await o.A(async()=>{const q=window.__q;await q.run(1);const P=q.Z.pure,sh=q.Z.coreShop.list(),cost0=P.coreCost('coreDmg',0);q.D.qaGive(-1e9);q.D.qaGive(cost0-1);q.D.open();
  const btn=()=>document.querySelector('[data-r720core="coreDmg"]'),poorDis=btn()?.disabled===true,rPoor=q.D.coreUp('coreDmg'),lv0=q.Z.state().core.stats.dmg;
  q.D.qaGive(1);q.D.close();q.D.open();const okEn=btn()?.disabled===false,label=btn()?.textContent||'';btn()?.click();const st=q.Z.state(),after=document.querySelector('.r720Cry')?.textContent||'',label2=btn()?.textContent||'';
  return {n:sh.length,rows:document.querySelectorAll('[data-r720core]').length,cost0,poorDis,rPoor,okEn,label,label2,lv:st.core.lv.coreDmg|0,dmgUp:st.core.stats.dmg>lv0,after,msg:document.getElementById('r720Msg')?.textContent||'',heroLv:q.Z.pure.coreCost('coreDmg',1)};});
 check(r.n===7&&r.rows===7,'B 배치 창에 정화 구슬 강화 7종 '+JSON.stringify([r.n,r.rows]));
 check(r.poorDis&&r.rPoor.ok===false&&r.rPoor.why==='poor','B 경계: 결정이 1 모자라면 단추 잠김·거절 '+JSON.stringify(r.rPoor));
 check(r.okEn&&r.label.includes(String(r.cost0))&&r.lv===1&&r.dmgUp,'B 딱 맞는 결정으로 구슬 강화(짙은 정화 1단계, 구슬 공격 위력 오름): '+r.label);
 check(/정화 결정 0$/.test(r.after.trim())&&r.label2.includes(String(r.heroLv)),'B 결정이 값만큼 줄고 다음 값이 더 비쌈: '+r.after+' / '+r.label2);
 r=await o.A(async()=>{const q=window.__q;q.D.qaGive(1e6);q.D.close();q.D.open();/* 결정을 채운 뒤 창을 다시 열어 단추 상태를 새로 그린다 */let guard=0;while(guard++<20){const b=document.querySelector('[data-r720core="coreShots"]');if(!b||b.disabled)break;b.click();}
  const b=document.querySelector('[data-r720core="coreShots"]');const c0=+(document.querySelector('.r720Cry')?.textContent.replace(/\D/g,'')||0);const rr=q.D.coreUp('coreShots');const c1=+(document.querySelector('.r720Cry')?.textContent.replace(/\D/g,'')||0);
  return {lv:q.Z.state().core.lv.coreShots,max:q.Z.pure.CORE_UPS.find(u=>u.id==='coreShots').max,dis:b?.disabled,tx:b?.textContent,rr,same:c0===c1,shots:q.Z.state().core.stats.shots};});
 check(r.lv===r.max&&r.dis===true&&/최대/.test(r.tx||'')&&r.rr.ok===false&&r.same,'B 경계: 최대 단계에서 잠기고 결정이 안 줄어듦 '+JSON.stringify([r.lv,r.max,r.tx,r.rr.why,r.shots]));
 if(SHOT){await o.A(()=>{document.getElementById('panel').scrollTop=0;});await o.p.screenshot({path:SHOT+'/b-panel.png'});}
 const e=await errsOf(o);check(e.d===0&&e.z===0&&o.errs.length===0,'B 오류 0 '+(e.last||'')+o.errs.join('|'));await o.ctx.close();}

// ── C. 배치 창이 움직이지 않는다(3화면) ──
if(ONLY.includes('C'))for(const [vw,vh] of [[1280,720],[844,390],[640,360]]){const o=await open(vw,vh),tag='C '+vw+'×'+vh+' ';
 await o.A(async()=>{const q=window.__q,c=room.survivalR600.centre;await q.run(1);q.D.qaGive(20000);for(const [id,dx,dy] of [['hunter',3,0],['seoha',-3,1],['slayer',0,3]]){player.x=c.x+dx;player.y=c.y+dy;q.D.buy(id);}q.D.open();});
 await o.p.waitForTimeout(400);
 const snapFn=()=>{const pn=document.getElementById('panel'),R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];};
  return {panel:R(pn),st:pn.scrollTop,sh:pn.scrollHeight,btns:[...pn.querySelectorAll('[data-r720up],[data-r720core],[data-r720move],[data-r720remove],.r720Hero,.r720Slot,h3')].map(R),focus:(a=>a&&a.getAttribute?(a.getAttribute('data-r720up')||a.getAttribute('data-r720core')||a.id||a.tagName):'')(document.activeElement)};};
 for(const sel of ['[data-r720up="1:level"]','[data-r720up="0:range"]','[data-r720core="coreRegen"]','[data-r720up="2:level"]']){
  // 단추가 창 가운데쯤 오게 굴린 뒤(스크롤이 0 이 아닌 상태) 진짜 마우스로 누른다
  await o.A(sel=>{const pn=document.getElementById('panel'),bt=pn.querySelector(sel);const r=bt.getBoundingClientRect(),pr=pn.getBoundingClientRect();pn.scrollTop+=r.top-(pr.top+pr.height/2);},sel);await o.p.waitForTimeout(150);
  const before=await o.A(snapFn);const box=await o.p.locator(sel).boundingBox();await o.p.mouse.click(box.x+box.width/2,box.y+box.height/2);
  const now=await o.A(snapFn);await o.p.waitForTimeout(450);const later=await o.A(snapFn);
  const same=(x,y)=>JSON.stringify([x.panel,x.st,x.sh,x.btns])===JSON.stringify([y.panel,y.st,y.sh,y.btns]);
  const want=sel.match(/="([^"]+)"/)[1];
  check(same(before,now)&&same(before,later),tag+sel+' 누른 뒤 창·단추 자리 그대로(스크롤 '+before.st+'→'+now.st+'→'+later.st+', 전체 높이 '+before.sh+'→'+later.sh+')');
  check(now.focus===want&&later.focus===want,tag+sel+' 누른 단추에 초점 유지: '+now.focus+' / '+later.focus);
  const again=await o.p.locator(sel).boundingBox();check(!!again&&Math.abs(again.y-box.y)<1&&Math.abs(again.x-box.x)<1,tag+sel+' 같은 자리를 다시 누를 수 있음');}
 const up=await o.A(()=>({s:window.__q.D.inspect().stats.upgrades,c:window.__q.Z.state().core.lv.coreRegen|0,kept:window.__q.D.inspect().stats.kept||0}));check(up.s===3&&up.c===1&&up.kept>=4,tag+'누른 강화가 실제로 들어감 '+JSON.stringify(up));
 if(SHOT&&vw!==1280)await o.p.screenshot({path:SHOT+'/c-panel-'+vw+'.png'});
 const e=await errsOf(o);check(e.d===0&&e.z===0&&o.errs.length===0,tag+'오류 0 '+(e.last||'')+o.errs.join('|'));await o.ctx.close();}

// ── D. 장이 끝나면 강화 창 한 번 ──
if(ONLY.includes('D')){const o=await open(1280,720);
 let r=await o.A(async()=>{const q=window.__q;await q.run(1);let opened=0;const seen=()=>{if(document.getElementById('r600Pick0'))opened++;};
  // 77초 창이 더는 안 뜬다: 강화 12개를 쌓고 전투 시간을 80초 넘겨도 창이 없다
  const lv0=q.Z.state().lv;let guard=0;while(q.Z.state().choiceQ<12&&guard++<400)q.Z.qaCredit(60);const queued=q.Z.state().choiceQ;q.Z.qaPlayT(160);
  await q.run(3,()=>{q.clear();seen();},true);const mid={modal:!!modal,opened,q:q.Z.state().choiceQ,hud:document.querySelector('#r600Hud .s')?.textContent||''};
  // 7번째 물결을 끝내 장을 정화한다 → 창이 한 번 뜬다
  q.W.qa.done(6);q.W.qa.rest(0);let t0=time;while(time-t0<60&&!document.getElementById('r600Pick0')){await q.run(.5,()=>{q.clear();},true);if(q.Z.state().phase==='clear'&&!document.getElementById('r600Pick0')&&modal)break;}
  const cards=[...document.querySelectorAll('.r600Card')].map(c=>({t:c.querySelector('b')?.textContent||'',em:c.querySelector('em')?.textContent||'',g:+c.getAttribute('data-r1436gain')}));
  return {lv0,queued,mid,phase:q.Z.state().phase,cards,eyebrow:document.querySelector('#panel .eyebrow')?.textContent||'',stageI:q.Z.state().i,q:q.Z.state().choiceQ,pickRem:q.Z.state().pickRem};});
 check(r.queued>=12&&r.mid.opened===0&&!r.mid.modal&&r.mid.q===r.queued,'D 전투 중에는(77초가 지나도) 강화 창이 안 뜨고 쌓이기만 함 '+JSON.stringify([r.queued,r.mid.q,r.mid.opened]));
 check(/강화 \d+ 대기\(장 정화 뒤 고름\)/.test(r.mid.hud),'D 안내 줄에 쌓인 강화와 "장 정화 뒤 고름": '+r.mid.hud);
 check(r.phase==='clear'&&r.cards.length===3,'D 장 정화가 끝나면 강화 창이 뜸(카드 3장) '+r.phase+' '+r.eyebrow);
 const total=r.pickRem;check(total>=12&&r.cards.every(c=>c.g>=1&&c.g<=total)&&r.cards.some(c=>/×\d+/.test(c.t)),'D 카드에 몰아 주는 배수 표시 '+JSON.stringify(r.cards.map(c=>[c.t,c.em])));
 if(SHOT)await o.p.screenshot({path:SHOT+'/d-choice.png'});
 r=await o.A(async(total)=>{const q=window.__q,sum=()=>{let s=0;const st=q.Z.state();for(const k in st.core.lv)s+=st.core.lv[k]|0;for(const k in (player.upgrades||{}))s+=player.upgrades[k]|0;return s;};
  const s0=sum(),i0=q.Z.state().i,g=+document.getElementById('r600Pick0').getAttribute('data-r1436gain'),w0=q.Z.inspect().stats.windows;document.getElementById('r600Pick0').click();
  const s1=sum(),again=!!document.getElementById('r600Pick0'),m=!!modal;
  // 고른 뒤 다음 장으로 넘어가고, 같은 장에서 창이 다시 뜨지 않는다
  let t0=performance.now();while(performance.now()-t0<120000&&!(q.Z.state().i!==i0&&q.Z.state().ready&&!loading)){await q.run(.5,()=>{},true);await new Promise(r=>setTimeout(r,50));}
  await q.run(2,()=>{q.clear();},true);
  return {gain:s1-s0,g,again,m,i0,i1:q.Z.state().i,w:q.Z.inspect().stats.windows-w0,q:q.Z.state().choiceQ,modal2:!!modal,choices:q.Z.inspect().stats.choices};},total);
 check(r.gain===Math.min(total,90)&&!r.again&&!r.m,'D 한 번 고르면 쌓인 '+total+'개가 모두 들어가고(오른 단계 '+r.gain+', 고른 갈래 +'+r.g+') 창이 닫힘');
 check(r.i1!==r.i0&&r.w===0&&!r.modal2&&r.q===0,'D 다음 장으로 넘어가고 창이 다시 뜨지 않음 '+JSON.stringify([r.i0,r.i1,r.w,r.q]));
 // 경계: 쌓인 강화가 0 이면 장이 끝나도 창 없이 넘어간다
 r=await o.A(async()=>{const q=window.__q,i0=q.Z.state().i,w0=q.Z.inspect().stats.windows||0;q.W.qa.done(6);q.W.qa.rest(0);let t0=performance.now(),saw=false;
  while(performance.now()-t0<150000&&!(q.Z.state().i!==i0&&q.Z.state().ready&&!loading)){await q.run(.5,()=>{q.clear();if(q.Z.state().choiceQ>0){/* 이 장에서 새로 오른 강화는 그대로 고른다 */}},false);await new Promise(r=>setTimeout(r,30));}
  return {i0,i1:q.Z.state().i,w:(q.Z.inspect().stats.windows||0)-w0,lvl:q.Z.inspect().stats.levels};});
 check(r.i1!==r.i0&&r.w<=1,'D 다음 장도 끝나면 넘어감(창은 많아야 한 번) '+JSON.stringify(r));
 const e=await errsOf(o);check(e.d===0&&e.z===0&&e.w===0&&o.errs.length===0,'D 오류 0 '+(e.last||'')+o.errs.join('|'));await o.ctx.close();}
await b.close();console.log(fails?'R1436 browser: '+fails+' FAILED of '+n:'R1436 browser: all '+n+' passed');process.exit(fails?1:0);
