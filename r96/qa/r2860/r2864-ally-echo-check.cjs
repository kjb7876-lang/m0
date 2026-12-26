'use strict';
// R2864 — 배치·소환 영웅(환도·EGO)이 부른 수묵 분신도 3D 로. 본체는 3D 하나만, 분신은 본체로 읽히지 않는다.
//  심사 1차(#1835 8.17)의 두 흠: 배치한 환도의 분신 일곱 중 여섯이 본체로 표시돼 사라지고 하나만 2D 회색 망토로 남음, EGO 의 2D 분신이 본체 자리에 겹침.
// 빌드된 site 의 실제 게임 코드를 Node 안에서 돌린다(화면 픽셀·GPU 검증 아님). node r96/qa/r2860/r2864-ally-echo-check.cjs
const {createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
const wait=async k=>{for(let i=0;i<k;i++)await new Promise(r=>setImmediate(r));};
(async()=>{
 const h=createHarness({timeoutMs:120000}),run=s=>h.run(s);
 await h.boot();await h.start();run('for(let i=0;i<70&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;modal=loading=false;');await wait(6);
 run(`__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);__STORYWORLD_SKILL_UNLOCK_R1275__.set(false);window.qA=__STORYWORLD_HWANDO_INK_R945__;window.qL=__STORYWORLD_ALLY_HERO3D_R2740__;
  window.qFoes=()=>{const L=room.enemies.filter(e=>!e.boss).slice(0,3);room.enemies=L;L.forEach((e,i)=>{e.x=player.x+1.5;e.y=player.y+i*.4-.4;e.hp=e.maxHp=1e9;e.speed=0;e.damage=0;});return L.length;};
  window.qAs=(b,f)=>{const k=player;player=b;try{return f();}finally{player=k;}};
  window.qDraw=fn=>{const old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;try{fn();}finally{ctx=old;}return rec.finish();};
  /* 그림이 없는 Node 에서는 몸 한 장을 대신 놓는다. 바깥 덧씌우기가 앞의 명령 하나를 거두는 일(게임에서 실제로 있던 일)도 흉내 낸다 → 명령의 차례가 하나씩 밀린다 */
  {const im=Object.assign(new Image(),{src:'assets/r130/hero/body.webp'}),b=drawHero;let lv=0;drawHero=function(...a){const p=player,q=project(p.x,p.y),s=ctx.commands.length;lv++;try{if(lv===1){ctx.fillStyle='#fff';ctx.fillRect(0,0,2,2);}
   ctx.scope({id:'hero:'+p.hero,kind:'hero',x:p.x,y:p.y,...(p.r720Ally?{r720Ally:true}:{})},()=>ctx.drawImage(im,q.x-14,q.y-66,28,66));return b.apply(this,a);}finally{lv--;if(!lv)ctx.commands.splice(s,1);}};}qL.hook();qL.qaReady(['hwando','ego','slayer']);`);
 await wait(20);
 const E=h.context.__STORYWORLD_HERO_ECHO3D_R2862__,bare=c=>c?.kind==='r1785'?c.r1785:c,img=c=>c?.kind==='image',near=(a,b,d=.03)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
 for(const [id,ego] of [['환도',false],['EGO',true]]){
  run(`player.hero='slayer';window.qB=Object.assign(Object.create(Object.getPrototypeOf(player)),player,{hero:'hwando',egoSovereignR1046:${ego},r720Ally:true,id:'ally-${ego}',x:player.x+1,y:player.y+1,attackCD:0});qFoes();qAs(qB,()=>{qA.force('clones',qB);target=room.enemies[0].id;basicAttack(true);});for(let i=0;i<12;i++){qFoes();player.hp=maxHP();tick(.05);}`);
  const slots=run('qA.echoSlots(qB)'),at=run('({x:qB.x,y:qB.y})'),L=run('qAs(qB,()=>qDraw(()=>drawHero()))'),C=L.map(bare).filter(c=>img(c)&&qBody(c)),body=C.filter(c=>c.r2740),echo=C.filter(c=>c.owner.r945Clone);
  function qBody(c){return run('qL.pure').isBody(c);}
  ok(slots.length===7&&echo.length>=7,id+' 준비: 배치한 몸의 분신 일곱이 2D 로 그려짐',{slots:slots.length,echo:echo.length});
  ok(body.length>=1&&body.every(c=>near(c.owner,at)&&!c.owner.r945Clone),id+': 본체로 표시된 그림은 본체 자리의 제 그림뿐',body.map(c=>[c.owner.x,c.owner.y,!!c.owner.r945Clone]));
  ok(echo.every(c=>!c.r2740&&c.r2862A&&c.r2862A===body[0]?.r2740),id+': 분신 그림마다 이 몸의 분신이라는 표지',echo.map(c=>[!!c.r2740,!!c.r2862A]));
  const P=E.pure,e=body[0]?.r2740,L1=L.slice(),g=P.pick(L1,{ink:true,trail:true,ally:new Map([[e,{}]])});
  ok(!L1.some(c=>bare(c)?.owner?.r945Clone&&img(bare(c))),id+': 3D 분신이 준비되면 2D 분신 그림이 하나도 안 남음',L1.filter(c=>bare(c)?.owner?.r945Clone).length);
  ok(g.ally?.length===1&&g.ally[0].e===e&&g.ally[0].ink===true,id+': 이 몸의 수묵 분신으로 넘겨짐');ok(g.ink.length===0&&g.trail.length===0,id+': 조종 영웅의 분신으로 읽지 않음',g.ink.length);
  ok(L1.some(c=>bare(c)?.r2740===e),id+': 본체 그림은 그대로 두어 R2740 이 3D 본체를 세움');
  const L2=L.slice(),k=P.pick(L2,{ink:true,trail:true,ally:new Map()});ok(L2.length===L.length&&!k.ink.length&&!(k.ally||[]).length,id+' 경계: 3D 분신 몸이 아직이면 일곱 모두 예전 2D 그대로',[L.length,L2.length]);
  run('qA.set(false);qA.set(true)');
 }
 // 회귀: 분신이 없는 배치 영웅, 3D 가 꺼진 배치 영웅, 조종 환도
 {run("window.qB=Object.assign(Object.create(Object.getPrototypeOf(player)),player,{hero:'slayer',egoSovereignR1046:false,r720Ally:true,id:'ally-s',x:player.x-1})");const C=run('qAs(qB,()=>qDraw(()=>drawHero()))').map(bare);ok(C.some(c=>c?.r2740)&&!C.some(c=>c?.r2862A),'회귀: 분신이 없으면 본체 표지만');
  run('qL.qaReady([])');const D=run('qAs(qB,()=>qDraw(()=>drawHero()))').map(bare);ok(D.length&&!D.some(c=>c?.r2740||c?.r2862A),'회귀: 3D 몸이 아직이면 아무 표지도 없음(예전 2D)');run("qL.qaReady(['hwando','ego','slayer'])");
  run("player.hero='hwando';player.egoSovereignR1046=false;qFoes();player.attackCD=0;qA.force('clones');basicAttack(true);for(let i=0;i<12;i++){qFoes();player.hp=maxHP();tick(.05);}");const M=run('qDraw(()=>drawHero())'),g=E.pure.pick(M,{ink:true,trail:true,ally:new Map()});ok(g.ink.length===7&&!(g.ally||[]).length,'회귀: 조종 환도의 분신 일곱은 그대로 조종 영웅의 3D 분신',g.ink.length);}
 ok(run('__STORYWORLD_HERO_ECHO3D_R2862__.inspect().errors+qL.inspect().errors')===0,'오류 없음',run('[__STORYWORLD_HERO_ECHO3D_R2862__.inspect().lastError,qL.inspect().lastError]'));
 console.log(JSON.stringify({total:n,passed:n-bad,failed:bad,method:'빌드된 site 를 Node 에서 실행 — 화소·GPU 검증 아님'}));process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
