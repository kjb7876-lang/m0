'use strict';
// R2480 — 무한생존에서 영웅을 배치하면 적중 자리에 검은 네모가 뜨던 버그.
// 배치·소환 영웅은 제 차례마다 엔진의 player 자리에 잠깐 들어간다(r720Ally 표식). final42 이펙트 세 파일이 그것을 '영웅이 바뀌었다'로 읽고
// 이번 프레임에 이미 그려 둔 이펙트 그림까지 비워(src='') 검은 네모가 남았다. 실제 게임 코드를 Node 안에서 돌려 확인한다(화면 픽셀·GPU 검증 아님).
const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');
let n=0,bad=0;const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d)));};
const settle=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const h=createHarness({timeoutMs:120000}),run=s=>h.run(s),api=h.context.__STORYWORLD_FINAL42_R88__,hooks=h.context.__STORYWORLD_FINAL42_HOOKS_R88__,data=h.context.__STORYWORLD_FINAL42_DATA_R88__;
 const dims=JSON.parse(fs.readFileSync(path.join(__dirname,'../r87/image-dimensions.json')));for(const e of [...Object.values(data.effects),...Object.values(h.context.__STORYWORLD_ASSETS_R96__||{})])for(const a of e.atlases)dims[a.path]=[a.width,a.height];h.context.r2480Dims=dims;
 // 진짜 브라우저처럼 src 를 비우면 크기가 0 이 된다
 run(`(()=>{const Base=Image;window.Image=class extends Base{set src(v){super.src=v;const d=v?r2480Dims[new URL(v,document.baseURI).pathname.slice(1)]:[0,0];if(d){this.width=this.naturalWidth=d[0];this.height=this.naturalHeight=d[1];}}get src(){return super.src;}};})()`);
 await h.boot();await h.start();run('for(let i=0;i<70&&storyScene;i++)advanceScene();if(modal)closePanel(true);auto=false;guide=false;settings.autoSkill=false;modal=loading=false;');await hooks.ready();await settle();
 run(`window.r2480Ally=(hero,extra={})=>{const b={...player,hero,...extra};Object.defineProperty(b,'r720Ally',{value:true,enumerable:false});return b;};
  window.r2480As=(b,fn)=>{const real=player;player=b;try{return fn();}finally{player=real;}};
  window.r2480Draw=(id,key)=>{const old=ctx,rec=new StoryPhase1.DrawCommands();ctx=rec;try{__STORYWORLD_FINAL42_R88__.render(id,{x:player.x,y:player.y,age:.1,sourceKey:key});return rec.finish().filter(c=>c.owner?.r88Final42);}finally{ctx=old;}};`);
 const m=()=>({...api.inspect().metrics}),blank=rows=>rows.filter(c=>!(c.image?.naturalWidth>0)).length;
 const reset=async()=>{run('groundImage()');await api.ensure(246);await settle();};
 await reset();
 // 정상: 조종 영웅만 있을 때
 {const a=m(),rows=run("r2480Draw(246,'solo')");run('tick(.016)');ok(rows.length===1&&blank(rows)===0,'배치 없음: 적중 이펙트 한 장이 그려지고 그림이 살아 있음',rows.length);ok(m().sceneClears===a.sceneClears,'배치 없음: 비우기 0번');}
 // 핵심: 그린 뒤 같은 프레임에 배치 영웅 차례가 온다
 for(const hero of ['slayer','gunner','neon','michaela','lauren','seoha','hwando','hunter']){await reset();run(`window.r2480B=r2480Ally('${hero}')`);const a=m();
  const rows=run(`(()=>{const rows=r2480Draw(246,'${hero}');r2480As(r2480B,()=>r2480Draw(246,'ally-${hero}'));return rows;})()`);
  ok(rows.length===1&&blank(rows)===0,hero+' 배치: 이미 그린 이펙트 그림이 비워지지 않음',{rows:rows.length,blank:blank(rows)});
  ok(m().sceneClears===a.sceneClears&&m().releases===a.releases,hero+' 배치: 비우기 0번',{clears:m().sceneClears-a.sceneClears,releases:m().releases-a.releases});}
 // 배치 영웅 차례에 그린 것도 조종 영웅 차례로 돌아온 뒤 살아 있다
 {await reset();const rows=run(`(()=>{const rows=r2480As(r2480B,()=>r2480Draw(246,'from-ally'));r2480Draw(246,'main-after');return rows;})()`);ok(rows.length===1&&blank(rows)===0,'배치 영웅 차례에 그린 이펙트도 살아 있음',{rows:rows.length,blank:blank(rows)});}
 // 재생 중인 이펙트(자리)가 배치 영웅 차례를 여러 번 지나도 끊기지 않는다
 {await reset();const id=run('__STORYWORLD_FINAL42_R88__.play(246,{x:player.x,y:player.y,key:"r2480-slot"})');run('for(let i=0;i<5;i++)for(const b of [r2480Ally("slayer"),r2480Ally("neon")])r2480As(b,()=>__STORYWORLD_FINAL42_R88__.isReady(246))');ok(!!id&&api.inspect().active.some(r=>r.handle===id),'배치 둘·다섯 바퀴 뒤에도 재생 중인 이펙트가 남음');api.remove(id);}
 // hooks: 배치 영웅이 적을 쓰러뜨리는 길(killEnemy → one)
 {await reset();await api.ensure(217);const a=m(),e0=hooks.inspect().events.filter(e=>e.kind==='clear').length;
  const r=run(`(()=>{const rows=r2480Draw(246,'kill');const e=room.enemies.find(e=>e.hp>0&&!e.boss);r2480As(r2480Ally('slayer'),()=>{e.x=player.x;e.y=player.y;e.hp=0;killEnemy(e);});return rows;})()`);
  ok(blank(r)===0&&r.length===1,'배치 영웅이 적을 쓰러뜨려도 그린 그림이 살아 있음',{blank:blank(r)});ok(hooks.inspect().events.filter(e=>e.kind==='clear').length===e0&&m().sceneClears===a.sceneClears,'hooks: 배치 영웅 차례를 영웅 교체로 읽지 않음');
  run('groundImage()');ok(api.inspect().active.some(r=>r.sourceIndex===217),'배치 영웅이 쓰러뜨린 적의 이펙트(217)가 조종 영웅 차례에도 이어짐');}
 // 아직 못 받은 그림을 배치 영웅 차례에 부탁하면, 받아진 뒤(조종 영웅 차례) 재생된다
 {api.clear();run('groundImage()');run(`(()=>{const e=room.enemies.find(e=>e.hp>0&&!e.boss&&!e.deadRecorded);r2480As(r2480Ally('slayer'),()=>{e.x=player.x;e.y=player.y;e.hp=0;killEnemy(e);});})()`);for(let i=0;i<6;i++)await settle();ok(api.inspect().active.some(r=>r.sourceIndex===217),'배치 영웅 차례에 처음 부른 이펙트도 받아지면 나옴');}
 // r87: tickHazards 가 배치 영웅 차례에 불려도 비우지 않는다
 {await reset();const g=run('__STORYWORLD_PAINTED_VFX_R87__.inspect().generation');run('r2480As(r2480Ally("slayer"),()=>tickHazards(0));tickHazards(0)');ok(run('__STORYWORLD_PAINTED_VFX_R87__.inspect().generation')===g,'r87: 배치 영웅 차례를 영웅 교체로 읽지 않음');}
 // 경계: 쓰러진 배치 몸(hp 0) 차례에도 조종 영웅의 이펙트를 지우지 않는다
 {await reset();const a=m(),rows=run(`(()=>{const rows=r2480Draw(246,'dead-ally');r2480As(r2480Ally('slayer',{hp:0}),()=>__STORYWORLD_FINAL42_R88__.isReady(246));return rows;})()`);ok(blank(rows)===0&&m().sceneClears===a.sceneClears,'hp 0 인 배치 몸 차례에도 비우지 않음',{blank:blank(rows)});}
 // 회귀: 원래 비워야 하는 때에는 그대로 비운다
 {await reset();const a=m();run('window.r2480Real=player;player={...player};__STORYWORLD_FINAL42_R88__.isReady(246)');ok(m().sceneClears===a.sceneClears+1&&api.inspect().resident.length===0,'진짜 영웅 교체(표식 없는 새 몸)에는 전처럼 비움');run('player=r2480Real');}
 {await reset();const a=m();run('window.r2480Room=room;room={...room};__STORYWORLD_FINAL42_R88__.isReady(246)');ok(m().sceneClears===a.sceneClears+1,'지역이 바뀌면 전처럼 비움');run('room=r2480Room');}
 {await reset();const a=m();run('window.r2480Room=room;room={...room};r2480As(r2480Ally("slayer"),()=>__STORYWORLD_FINAL42_R88__.isReady(246))');ok(m().sceneClears===a.sceneClears+1,'배치 영웅 차례에 지역이 바뀐 것이 보여도 비움');run('__STORYWORLD_FINAL42_R88__.isReady(246)');ok(m().sceneClears===a.sceneClears+1,'그 뒤 조종 영웅 차례에 두 번 비우지 않음',m().sceneClears-a.sceneClears);run('room=r2480Room');}
 {await reset();const a=m();run('window.r2480Hp=player.hp;player.hp=0;__STORYWORLD_FINAL42_R88__.isReady(246)');ok(m().sceneClears===a.sceneClears+1&&api.inspect().resident.length===0,'조종 영웅이 쓰러지면 전처럼 비움');run('player.hp=r2480Hp');}
 console.log(JSON.stringify({total:n,failed:bad,method:'node vm + 실제 게임 코드(그리기 명령), 픽셀·GPU·실제 플레이 아님'}));process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
