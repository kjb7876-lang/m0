// R1564b 저스트 회피·패링 느린 화면, 영화 모드 보스전 카메라, 보스 몸 예고빛 CPU 검사
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const D=path.join(__dirname,'../../client-source');const read=f=>{try{return fs.readFileSync(path.join(D,f),'utf8');}catch(_){return '';}};
const out=[],ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.message||e).slice(0,180);}out.push(p);console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+d));};
function W(o={}){const store=o.store||{},w={Math,Number,JSON,Object,String,Array,Map,WeakMap,Set,console};w.window=w;w.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}};
 Object.assign(w,{time:0,started:true,modal:false,loading:false,booted:true,zoom:1,TILE:34,W:960,H:540,layer:'STORY',settings:{reducedMotion:!!o.reduced},cam:{x:0,y:0},ticks:[],camAt:[],shards:[],base:'hit',
  player:{hero:'hwando',x:10,y:10,hp:100,invincible:0,invReason:''},room:{id:'r',engaged:true,enemies:[]},
  __STORYWORLD_COOP_SIM_R62__:{mode:()=>o.coop?'host':'off'},__STORYWORLD_CINEMA_MODE_R370__:{prefs:()=>({on:!!o.cinema})},__STORYWORLD_HIT_JUICE_R1560__:{onHit:(e,h)=>w.shards.push([e.id,h])}});
 w.tick=dt=>{w.time+=dt;w.ticks.push(dt);w.player.invincible=Math.max(0,w.player.invincible-dt);};w.hurt=()=>w.base;w.cameraTick=dt=>{w.camAt.push([w.player.x,w.player.y]);w.cam.x=w.player.x;w.cam.y=w.player.y;};
 vm.createContext(w);const s=read('clutch-r1564b.js');if(!s)throw Error('clutch-r1564b.js 없음');vm.runInContext(s,w);w.C=w.__STORYWORLD_CLUTCH_R1564B__;w.go=(sec)=>{const t0=w.time;for(let i=0;i<Math.round(sec*60);i++)w.tick(1/60);return w.time-t0;};return w;}
const near=(a,b,e=1e-3)=>Math.abs(a-b)<=e;
ok('패링하면 실제 0.15초 동안 게임이 1/4 속도',()=>{const w=W();w.base='parried';const r=w.hurt(10,{});const g=w.go(.15),n=w.go(.15);return r==='parried'&&near(g,.0375,.005)&&near(n,.15)||[r,g,n];});
ok('저스트 회피(블링크 직후)도 같다',()=>{const w=W();w.base='invulnerable';w.player.invincible=.33;w.player.invReason='블링크 회피';w.hurt(10,{});return near(w.go(.15),.0375,.005);});
ok('블링크 끝물에 스친 것은 저스트가 아니다',()=>{const w=W();w.base='invulnerable';w.player.invincible=.05;w.player.invReason='블링크 회피';w.hurt(10,{});return near(w.go(.15),.15);});
ok('피격 보호·진입 보호·맞음·막음은 느려지지 않는다',()=>{for(const [b,why] of [['invulnerable','피격 보호'],['invulnerable','진입 보호'],['hit',''],['blocked',''],['ignored','']]){const w=W();w.base=b;w.player.invincible=.35;w.player.invReason=why;w.hurt(10,{});if(!near(w.go(.15),.15))return [b,why];}return true;});
ok('한꺼번에 여러 발을 피해도 한 번만, 1초 안에는 다시 걸리지 않는다',()=>{const w=W();w.base='parried';let g=0;for(let i=0;i<60;i++){w.hurt(1,{});const t=w.time;w.tick(1/60);g+=w.time-t;}return near(g,1-.1125,.02)||g;});
ok('1초가 지나면 다시 걸린다',()=>{const w=W();w.base='parried';w.hurt(1,{});w.go(1.6);w.hurt(1,{});return near(w.go(.15),.0375,.005);});
ok('협동 중에는 느려지지 않는다(시간이 어긋남)',()=>{const w=W({coop:true});w.base='parried';w.hurt(1,{});return near(w.go(.15),.15);});
ok('방이 바뀌거나 창이 열리면 즉시 풀린다',()=>{let w=W();w.base='parried';w.hurt(1,{});w.room={id:'b',enemies:[]};const a=w.go(.1);w=W();w.base='parried';w.hurt(1,{});w.modal=true;const b=w.go(.1);return near(a,.1)&&near(b,.1)||[a,b];});
ok('죽은 뒤에는 걸리지 않는다',()=>{const w=W();w.player.hp=0;w.base='parried';w.hurt(1,{});return near(w.go(.1),.1);});
ok('화면 당김: 최대 6%, 0.35초 안에 정확히 0',()=>{const w=W();w.base='parried';w.hurt(1,{});let m=0;for(let i=0;i<30;i++){w.tick(1/60);m=Math.max(m,w.C.kick());}return m>.03&&m<=.06&&w.C.kick()===0||[m,w.C.kick()];});
ok('움직임 줄이기면 당김 없음, 느린 화면은 유지',()=>{const w=W({reduced:true});w.base='parried';w.hurt(1,{});const g=w.go(.05);return w.C.kick()===0&&g<.03;});
ok('패링한 적에게서 파편이 튄다(적이 없으면 조용히 넘어감)',()=>{const w=W(),e={id:'m',x:11,y:10,hp:5};w.room.enemies.push(e);w.base='parried';w.hurt(1,e);const a=w.shards.length;const v=W();v.base='parried';v.hurt(1,null);return a===1&&w.shards[0][1].heavy===true&&w.shards[0][1].dx>0&&v.shards.length===0||[a,v.shards];});
// 카메라
const boss=(o={})=>({id:'b',boss:true,x:15,y:10,hp:9,spawnState:'active',...o});
ok('영화 모드 보스전: 카메라가 영웅과 보스 사이로 부드럽게 간다',()=>{const w=W({cinema:true});w.room.enemies.push(boss());w.cameraTick(1/60);const first=w.camAt[0][0]-10;for(let i=0;i<240;i++)w.cameraTick(1/60);const o=w.cam.x-10;return first<.15&&o>1&&o<2.2&&near(w.player.x,10,0)||[first,o];});
ok('영웅은 화면 가운데에서 가로 18%·세로 16%를 넘게 밀리지 않는다',()=>{for(const [x,y] of [[21,10],[10,21],[18,18],[2,2],[18,2]]){const w=W({cinema:true});w.room.enemies.push(boss({x,y}));for(let i=0;i<400;i++)w.cameraTick(1/60);const dx=w.cam.x-10,dy=w.cam.y-10,u=Math.abs(dx-dy)*34,v=Math.abs(dx+dy)*17;if(u>960*.18+.1||v>540*.16+.1||Math.hypot(dx,dy)<.5)return [x,y,u,v];}return true;});
ok('보통 플레이·보스 없음·먼 보스·전투 전·협동이면 영웅만 따라간다',()=>{const T=[[{},boss()],[{cinema:true},{id:'m',x:12,y:10,hp:3}],[{cinema:true},boss({x:40})],[{cinema:true},boss({hp:0})],[{cinema:true,coop:true},boss()]];for(const [o,e] of T){const w=W(o);w.room.enemies.push(e);for(let i=0;i<60;i++)w.cameraTick(1/60);if(!near(w.cam.x,10,1e-9))return [o,e];}const w=W({cinema:true});w.room.engaged=false;w.room.enemies.push(boss());for(let i=0;i<60;i++)w.cameraTick(1/60);return near(w.cam.x,10,1e-9);});
ok('보스가 죽으면 부드럽게 영웅에게 돌아온다',()=>{const w=W({cinema:true}),b=boss();w.room.enemies.push(b);for(let i=0;i<240;i++)w.cameraTick(1/60);const a=w.cam.x;b.hp=0;w.cameraTick(1/60);const c=w.cam.x;for(let i=0;i<300;i++)w.cameraTick(1/60);return a-c<.1&&near(w.cam.x,10,1e-6)||[a,c,w.cam.x];});
ok('카메라 계산이 터져도 영웅 자리는 그대로',()=>{const w=W({cinema:true});w.room.enemies.push(boss({x:NaN}));for(let i=0;i<9;i++)w.cameraTick(1/60);return w.player.x===10&&Number.isFinite(w.cam.x);});
ok('영화 모드 줌 배수: 평소 1.12배, 보스전 1.16배가 되게(기준 1.1)',()=>{const w=W({cinema:true});const a=1.1*w.C.cineMul();w.room.enemies.push(boss());const b=1.1*w.C.cineMul();return near(a,1.12,.002)&&near(b,1.16,.002)||[a,b];});
ok('영화 모드: 강타·보스 처치 순간 1.15~1.2배로 당겼다 .25초 안에 푼다, 1초에 한 번',()=>{const w=W({cinema:true});w.C.hit(true,false);let m=0;for(let i=0;i<15;i++){w.tick(1/60);m=Math.max(m,1.12*(1+w.C.kick()));}const end=w.C.kick();w.C.hit(true,false);w.tick(1/60);w.tick(1/60);return m>=1.15&&m<=1.2&&end===0&&w.C.kick()===0||[m,end,w.C.kick()];});
ok('보통 플레이·약한 타격·움직임 줄이기에서는 타격 당김이 없다',()=>{for(const [o,h] of [[{},true],[{cinema:true},false],[{cinema:true,reduced:true},true]]){const w=W(o);w.C.hit(h,false);w.tick(1/60);w.tick(1/60);if(w.C.kick()!==0)return [o,h];}return true;});
ok('타격 당김은 게임을 느리게 하지 않는다',()=>{const w=W({cinema:true});w.C.hit(true,true);return near(w.go(.15),.15);});
// 보스 예고빛
ok('보스 근접 준비: 발동에 가까울수록 몸이 붉게 달아오르고 발동하면 꺼진다',()=>{const w=W(),e=boss({attack:{elapsed:0,castWindup150:.8}}),g=t=>{e.attack.elapsed=t;return w.C.glow(e);};const a=g(.1),b=g(.4),c=g(.78),d=g(1.1);return a<b&&b<c&&c<=.32&&c>.2&&d===0||[a,b,c,d];});
ok('원거리 준비(남은 시간)도 같다',()=>{const w=W(),e=boss({rangedWindup:.6});const a=w.C.glow(e);e.rangedWindup=.3;const b=w.C.glow(e);e.rangedWindup=.02;const c=w.C.glow(e);e.rangedWindup=0;return a<b&&b<c&&w.C.glow(e)===0||[a,b,c];});
ok('일반·정예 몹에는 예고빛이 없다',()=>{const w=W();return w.C.glow({id:'m',hp:3,attack:{elapsed:.4,castWindup150:.5}})===0&&w.C.glow({id:'m',hp:3,elite:true,rangedWindup:.1})===0;});
ok('죽은 보스·이상한 값은 0',()=>{const w=W();return [boss({hp:0,attack:{elapsed:.4,castWindup150:.5}}),boss({attack:{elapsed:NaN}}),boss({attack:{elapsed:.1,castWindup150:0}}),boss(),null].every(e=>w.C.glow(e)===0);});
ok('부분 끄기와 전체 끄기',()=>{const K='storyworld.r1564b.clutch';let w=W({store:{[K]:'{"slow":false}'}});w.base='parried';w.hurt(1,{});const a=near(w.go(.1),.1);w=W({cinema:true,store:{[K]:'{"camera":false}'}});w.room.enemies.push(boss());for(let i=0;i<60;i++)w.cameraTick(1/60);const b=near(w.cam.x,10,1e-9);w=W({cinema:true,store:{[K]:'{"on":false}'}});const c=w.C.glow(boss({attack:{elapsed:.4,castWindup150:.5}}))===0&&w.C.cineMul()===1;return a&&b&&c||[a,b,c];});
ok('R1553 이 당김·줌 배수·예고빛을 쓴다',()=>{const s=read('hit-impact-r1553.js');return /CLUTCH\(\)\?\.kick/.test(s)&&/CLUTCH\(\)\?\.cineMul/.test(s)&&/CLUTCH\(\)\?\.glow/.test(s);});
ok('게임 페이지가 불러온다',()=>read('../runtime-text/index.html').includes('./clutch-r1564b.js'));
const k=out.filter(Boolean).length;console.log(`R1564b CPU ${k}/${out.length}`);process.exit(k===out.length?0:1);
