'use strict';
// R2862 — 영웅의 분신(환도 수묵 분신 일곱·셋, 근접 영웅의 실검무 분신, 윤서하의 평행세계 분신, 달리기·점멸 잔상)을 2D 그림 대신 지금 조종하는 3D 몸으로.
//  사용자 2026-12-26 02:09Z "소환몹도 3d화해주고 모든 소환하는것들도 3d로 나오게해줘".
// 빌드된 site 의 실제 게임 코드를 Node 안에서 돌린다(화면 픽셀·GPU 검증 아님). node r96/qa/r2860/r2862-echo-check.cjs
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
const wait=async k=>{for(let i=0;i<k;i++)await new Promise(r=>setImmediate(r));};
(async()=>{
 const h=createHarness({timeoutMs:120000}),run=s=>h.run(s);
 await h.boot();await h.start();run('for(let i=0;i<70&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;modal=loading=false;');await wait(6);
 run(`__STORYWORLD_PASSIVE_UNLOCK_R1025__.set(false);__STORYWORLD_SKILL_UNLOCK_R1275__.set(false);window.qA=__STORYWORLD_HWANDO_INK_R945__;
  window.qFoes=()=>{const L=room.enemies.filter(e=>!e.boss).slice(0,3);room.enemies=L;L.forEach((e,i)=>{e.x=player.x+1.5;e.y=player.y+i*.4-.4;e.hp=e.maxHp=1e9;e.speed=0;e.damage=0;});return L.length;};
  window.qStep=n=>{for(let i=0;i<n;i++){qFoes();player.hp=maxHP();tick(.05);}};
  window.qDraw=(fn=drawHero)=>{const old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;try{fn();}finally{ctx=old;}return rec.finish();};
  /* Node 에는 그림이 없어 영웅 몸이 안 그려진다 → 몸 한 장을 대신 놓는다. 분신들은 이 drawHero 를 그대로 다시 부른다 */
  {const im=Object.assign(new Image(),{src:'assets/r130/hero/body.webp'}),b=drawHero;drawHero=function(...a){const p=player,q=project(p.x,p.y);ctx.scope({id:'hero:'+p.id,kind:'hero',x:p.x,y:p.y},()=>ctx.drawImage(im,q.x-14,q.y-66,28,66));return b.apply(this,a);};}`);
 await wait(20);
 const E=h.context.__STORYWORLD_HERO_ECHO3D_R2862__;ok(!!E,'새 파일 hero-echo-3d-r2862 가 게임에 있음');
 const img=c=>c?.kind==='image',ink=L=>L.filter(c=>img(c)&&c.owner?.r945Clone),old=L=>L.filter(c=>img(c)&&c.owner?.r767Clone),near=(a,b,d=.03)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
 const G=f=>{try{return f();}catch(e){return {error:String(e.message)};}};
 // ── 환도 수묵 분신 ──
 run("player.hero='hwando';player.egoSovereignR1046=false;qFoes();player.attackCD=0;qA.force('clones');basicAttack(true);qStep(12);");
 const clones=run('qA.inspect().clones'),L0=run('qDraw()');ok(clones.length===7&&ink(L0).length>=7,'준비: 분신 일곱이 2D 그림으로 그려짐',{n:clones.length,cmds:ink(L0).length});
 if(E){const P=E.pure,L=L0.slice(),body=L.filter(c=>img(c)&&c.owner?.kind==='hero'&&!c.owner.r945Clone&&!c.owner.r350),got=P.pick(L,{ink:true,trail:true});
  ok(ink(L).filter(c=>c.owner.groundAligned!==true).length===0,'분신의 2D 몸 그림은 화면에 넘길 목록에서 빠짐',ink(L).length);
  ok(got.ink.length===7&&clones.every(c=>got.ink.some(e=>near(e,c))),'분신마다 같은 자리에 3D 하나(먹 그림자 겹을 둘째 분신으로 세지 않음)',{ink:got.ink,clones});
  ok(body.length>0&&body.every(c=>L.includes(c)),'회귀: 조종 영웅의 몸 그림은 그대로',body.length);ok(got.ink.every(e=>e.a>.5&&e.a<=1),'진하기를 2D 에서 이어받음',got.ink.map(e=>e.a));ok(got.trail.length===0,'잔상으로 잘못 세지 않음');
  const K=L0.slice(),none=P.pick(K,{ink:false,trail:false});ok(K.length===L0.length&&!none.ink.length&&!none.trail.length,'경계: 3D 몸이 아직 없으면 예전 2D 그대로');
  const T=L0.slice();P.pick(T,{ink:false,trail:true});ok(ink(T).length===ink(L0).length,'경계: 조종 영웅이 환도가 아니면(배치 환도의 분신) 수묵 분신은 예전 그대로');
  ok(P.pick([],{ink:true,trail:true}).ink.length===0&&P.pick([null,{kind:'fill'},{kind:'image'}],{ink:true,trail:true}).ink.length===0,'경계: 빈 목록·모르는 명령');
  // 옅어진 분신(보스 앞 R1676)과 사라지는 분신
  const D=L0.map(c=>c.owner?.r945Clone&&img(c)?{...c,style:{...c.style,globalAlpha:c.style.globalAlpha*.3}}:c),dim=P.pick(D,{ink:true,trail:true});ok(dim.ink.length===7&&dim.ink.every((e,i)=>Math.abs(e.a-got.ink[i].a*.3)<.02),'보스 앞에서 옅어진 진하기도 그대로 따름');
 }
 // 판정은 그대로: 3D 를 켜든 끄든 분신이 주는 피해가 같다
 {const hits=on=>{run(`(()=>{const E=window.__STORYWORLD_HERO_ECHO3D_R2862__;E?.set(${on});player.attackCD=0;qFoes();qA.force('clones');basicAttack(true);})()`);const a=run('qA.inspect().stats.cloneHits');run('qStep(60)');return run('qA.inspect().stats.cloneHits')-a;},a=hits(true),b=hits(false);ok(a>0&&Math.abs(a-b)<=1,'회귀: 분신 적중 수는 3D 와 상관없음',{a,b});run('window.__STORYWORLD_HERO_ECHO3D_R2862__?.set(true)');}
 run('qStep(80)');ok(run('qA.inspect().clones.length')===0&&ink(run('qDraw()')).length===0,'시간이 지나면 분신이 없음');
 // ── 실검무 분신(R767) ──
 for(const id of ['slayer','neon','lauren']){run(`player.hero='${id}';qFoes();ensureImages(heroPaths('${id}'))`);await wait(30);run("__STORYWORLD_CLONE_R767__.spawn(player.x+2,player.y+1,{life:.3,alpha:.6,dir:'right'})");
  const L=run('qDraw()'),was=old(L).length,at=run('({x:player.x+2,y:player.y+1})');ok(was>0,id+' 준비: 분신이 2D 로 그려짐',was);
  if(E){const g=E.pure.pick(L,{ink:true,trail:true});ok(old(L).filter(c=>c.owner.groundAligned!==true&&E.pure.isBody(c)).length===0&&g.trail.length===1&&near(g.trail[0],at)&&g.trail[0].a>.2&&g.trail[0].a<=.62,id+' 분신이 3D 하나로',g.trail);}
  run('qStep(8)');ok(old(run('qDraw()')).length===0,id+' 분신은 제 시간에 사라짐');}
 // ── 엔진 잔상(ghost): 서하의 평행세계 분신, 달리기·점멸 잔상 ──
 {run("player.hero='seoha';ensureImages(heroPaths('seoha'))");await wait(30);
  run("{const b=readyImage;readyImage=p=>b(p)||(p?{path:p,image:Object.assign(new Image(),{src:p}),ready:true}:null);}");
  const g=run("(()=>{const a=heroArt.seoha.attack.right||heroArt.seoha.attack.front;window.qG={type:'ghost',asset:a,x:player.x+1.4,y:player.y-1,age:.05,life:.5,size:1,r564:true};window.qB={type:'burst',asset:VFX.flare,x:player.x+3,y:player.y,age:.05,life:.5,size:1,angle:0};return !!a;})()");ok(g,'준비: 서하 공격 그림');
  const L=run('qDraw(()=>{drawHero();drawEffect(qG);drawEffect(qB);})'),base=L.slice();if(E){const q=E.pure.pick(L,{ink:true,trail:true}),e=run('({x:qG.x,y:qG.y})');
   ok(q.trail.length===1&&near(q.trail[0],e)&&q.trail[0].a>0&&q.trail[0].a<.6,'서하 분신이 3D 하나로',q.trail);ok(base.length-L.length>=1&&L.some(c=>img(c)&&c.owner?.id!==undefined&&c.owner.kind==='effect'),'다른 이펙트는 그대로 남음',{was:base.length,now:L.length});
   const D=run("qDraw(()=>{drawHero();drawEffect({...qG,asset:'assets/hero_direction334/seoha/e.webp'});})"),u=E.pure.pick(D,{ink:true,trail:true});ok(u.trail.length===1,'회귀: 방향 그림 묶음으로 바뀐 서하 분신도 알아봄',u.trail);
   const F=run("(()=>{const a=heroArt.neon.attack.right||heroArt.neon.attack.front;window.qN={...qG,asset:a};return qDraw(()=>{drawHero();drawEffect(qN);});})()"),w=F.length,r=E.pure.pick(F,{ink:true,trail:true});ok(r.trail.length===0&&F.length===w,'경계: 다른 영웅(배치·소환)의 잔상은 조종 영웅 몸으로 바꾸지 않음',r.trail);}}
 // ── 수묵 분신이 벨 때 덧붙던 2D 그림(R1302 먹 맞섬) ──
 if(E){const row={kind:'image',summonerEcho:true,inkContact:'guard',owner:{kind:'hero',id:'summoner-ink-contact:1',x:3,y:4},style:{globalAlpha:.6}},L=[row],q=E.pure.pick(L,{ink:true,trail:true});ok(!L.length&&!q.trail.length,'벨 때 덧붙던 2D 환도 그림도 빠짐(분신 스스로 벰)');const M=[row];E.pure.pick(M,{ink:false,trail:false});ok(M.length===1,'경계: 3D 가 없으면 그 그림도 남음');}
 // ── 자세 이어 쓰기: 베는 자세 기록 ──
 if(E){const R=E.pure.reel(),add=(t,v)=>R.push(t,()=>v);R.start(10);for(let i=0;i<12;i++)add(10+i*.03,i);ok(R.at(0)===null,'기록하는 동안에는 쓰지 않음');add(10.6,99);ok(R.at(0)===0&&R.at(.1)===3&&R.at(9)===null,'끝난 기록은 시간대로 꺼내고, 길이를 넘으면 없음',[R.at(0),R.at(.1),R.at(9)]);
  R.start(20);add(20,50);add(20.03,51);ok(R.at(.1)===3,'새로 기록하는 동안에는 앞 기록을 씀');R.start(20.05);add(20.05,60);add(21,1);ok(R.at(.1)===3,'경계: 너무 짧은 기록은 버림');}
 // ── 끼어드는 자리 ── 몸 고르기(R1302)가 2D 분신까지 다 읽은 뒤, 그리기 바로 앞. 조종 영웅 3D 파일은 고정 해시 검사(SW-0027)가 지키므로 건드리지 않는다
 {const sha=require('crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../../client-source/hwando-3d-r1302.js'))).digest('hex');ok(fs.readFileSync(path.join(__dirname,'../hero-summon-v1/browser.mjs'),'utf8').includes(sha),'회귀: 조종 영웅 3D 파일은 그대로',sha);
  if(E){const order=run(`(()=>{const C=StoryPhase1.CommandScene.prototype,P=window.__STORYWORLD_PHASE1__,st=P?.controller?.state;if(!st)return null;const keep=st.three,log=[],s=Object.create(C);try{const f0=E0().frames;st.three={commands:s,scene:{children:[]},T:{}};const L=[{kind:'image',owner:{kind:'hero',id:'x',x:1,y:1,r945Clone:true},style:{globalAlpha:1}}];try{C.render.call(s,L);}catch(e){log.push('base');}return {n:L.length,log,e:E0().errors};}finally{st.three=keep;}function E0(){return __STORYWORLD_HERO_ECHO3D_R2862__.inspect();}})()`);ok(!order||order.n===1&&order.e===0,'경계: 3D 몸이 화면에 없으면 목록을 건드리지 않음',order);}}
 const html=fs.readFileSync(path.join(__dirname,'../../runtime-text/index.html'),'utf8');{const at=x=>html.indexOf('src="./'+x+'"');ok(at('dist/phase1.js?r88=1')>0&&at('hero-echo-3d-r2862.js')>at('dist/phase1.js?r88=1')&&at('hero-echo-3d-r2862.js')<at('hwando-3d-r1302.js'),'스크립트 차례: 그리는 원형(phase1) 다음, 몸 고르기(R1302) 앞(뒤에 두면 R1302 가 먼저 감싸 이 파일이 불리지 않음)');}
 if(E)ok(E.inspect().errors===0,'오류 0',E.inspect().lastError);
 console.log(JSON.stringify({total:n,failed:bad,method:'node vm + 실제 게임 코드, 픽셀·GPU·실제 플레이 아님'}));process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
