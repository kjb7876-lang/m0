// R1720 연출 끄기·움직임 줄이기·협동 전환이 바로 먹는가, 낮은 화면 속도에서 공격 시각이 밀리지 않는가 (CPU)
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const D=path.join(__dirname,'../../client-source');const read=f=>{try{return fs.readFileSync(path.join(D,f),'utf8');}catch(_){return '';}};
const out=[],ok=(n,f)=>{let p=false,d='';try{const r=f();p=r===true;d=p?'':JSON.stringify(r);}catch(e){d=String(e.message||e).slice(0,200);}out.push(p);console.log((p?'ok   ':'FAIL ')+n+(p?'':'  '+d));};
const near=(a,b,e=1e-3)=>Math.abs(a-b)<=e;
function W(files,o={}){const store={},w={Math,Number,JSON,Object,String,Array,Map,WeakMap,WeakSet,Set,Reflect,Proxy,console,parseFloat};w.window=w;w.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}};w.co=!!o.coop;w.cine=!!o.cinema;w.els={};
 Object.assign(w,{time:0,started:true,modal:false,loading:false,booted:true,zoom:1,TILE:34,W:960,H:540,shake:0,effects:[],settings:{reducedMotion:!!o.reduced},cam:{x:0,y:0},base:'hit',
  player:{hero:'hwando',x:10,y:10,hp:100,maxHp:100,invincible:0,invReason:'',attackAnim:0,skillAnim:0,ultimateAnim:0,dashAnim:0,hurtAnim:0,moving:false},room:{id:'r',engaged:true,enemies:[]},
  __STORYWORLD_COOP_SIM_R62__:{mode:()=>w.co?'host':'off'},__STORYWORLD_CINEMA_MODE_R370__:{prefs:()=>({on:w.cine})}});
 w.document={readyState:'complete',createElement:()=>({style:{}}),getElementById:i=>w.els[i]??=({style:{},appendChild(){}})};
 w.tick=dt=>{w.time+=dt;const p=w.player;for(const k of ['invincible','attackAnim','skillAnim'])p[k]=Math.max(0,p[k]-dt);w.inTick?.();};
 w.hurt=()=>w.base;w.cameraTick=()=>{};w.draw=()=>{};w.drawEffect=()=>{};w.drawHero=()=>{};
 vm.createContext(w);for(const f of files){const s=read(f);if(!s)throw Error(f+' 없음');vm.runInContext(s,w);}
 w.go=sec=>{const t=w.time;for(let i=0;i<Math.round(sec*60);i++)w.tick(1/60);return w.time-t;};return w;}
// ① 느린 화면
const parry=o=>{const w=W(['clutch-r1564b.js'],o);w.C=w.__STORYWORLD_CLUTCH_R1564B__;w.base='parried';w.hurt(1,{});return w;};
ok('느린 화면은 그대로 0.15초 동안 1/4 속도(회귀)',()=>near(parry().go(.15),.0375,.005));
ok('느린 화면 도중 협동으로 바뀌면 바로 보통 속도',()=>{const w=parry();w.go(1/60);w.co=true;return near(w.go(.1),.1);});
ok('느린 화면 도중 전체 끄기·부분 끄기를 하면 바로 보통 속도',()=>{for(const v of [{on:false},{slow:false}]){const w=parry();w.go(1/60);w.C.set(v);if(!near(w.go(.1),.1))return v;}return true;});
ok('협동으로 바뀌었다 혼자로 돌아와도 옛 느린 화면이 되살아나지 않는다',()=>{const w=parry();w.go(1/60);w.co=true;w.go(1/60);w.co=false;return near(w.go(.1),.1);});
ok('당김·강타 당김도 협동으로 바뀌면 바로 0',()=>{const w=parry({cinema:true});w.C.hit(true,false);w.go(2/60);const a=w.C.kick();w.co=true;return a>0&&w.C.kick()===0||[a,w.C.kick()];});
// ② 흔들림
const juice=o=>{const w=W(['hit-juice-r1560.js'],o);w.J=w.__STORYWORLD_HIT_JUICE_R1560__;w.inTick=()=>{if(w.bump){w.shake=1.2;w.player.hp-=30;w.bump=false;}else w.shake=Math.max(0,w.shake-.05);};return w;};
const moved=w=>{w.draw();return parseFloat(w.els.game?.style.translate||'0')!==0||/[1-9]/.test(w.els.game?.style.translate||'');};
ok('혼자일 때 맞으면 화면이 흔들린다(회귀)',()=>{const w=juice();w.bump=true;w.go(3/60);return moved(w);});
ok('협동에서는 화면 흔들림이 쉰다(머리말의 약속)',()=>{const w=juice({coop:true});w.bump=true;w.go(3/60);return !moved(w)||w.els.game.style.translate;});
ok('흔들리던 중 협동·움직임 줄이기·끄기로 바뀌면 다음 그림에서 제자리',()=>{for(const f of [w=>w.co=true,w=>w.settings.reducedMotion=true,w=>w.J.set({camera:false})]){const w=juice();w.bump=true;w.go(3/60);if(!moved(w))return 'no shake';f(w);if(moved(w))return String(f);}return true;});
// ③ 낮은 화면 속도에서 공격 시작 시각
const M=w=>w.__STORYWORLD_HERO_MOTION_R895__.sample();
ok('초당 60·15·10장 모두 공격 시작 시각이 실제 누른 때와 한 틱 안',()=>{for(const sub of [1,4,6]){const w=W(['hero-motion-r895.js']);for(let i=0;i<30;i++){w.tick(1/60);if(i%sub===0)w.drawHero();}
  const at=w.time;w.player.attackAnim=.24;for(let i=0;i<sub;i++)w.tick(1/60);w.drawHero();const lag=M(w).atkT0-at;if(!(lag>=-1e-9&&lag<=1/60+1e-6))return [sub,lag];}return true;});
ok('두 그림 사이에 끝났다 다시 시작한 공격도 새 공격으로 읽는다',()=>{const w=W(['hero-motion-r895.js']);w.player.attackAnim=.24;w.tick(1/60);w.drawHero();const a=M(w).atkT0;w.player.attackAnim=.05;w.tick(1/60);w.tick(1/60);w.tick(1/60);w.tick(1/60);w.player.attackAnim=.04;w.tick(1/60);w.tick(1/60);w.drawHero();return M(w).atkT0>a||[a,M(w).atkT0];});
// 실제 타격 맞춤(R1552)과 함께: 적중 순간 자세 값이 다시 오르면 공격 시작도 그 순간이어야 R1302 잔상이 적중과 짝지어진다(PR 1522 첫 CI 의 SW-0027 실패)
const swing=(dt,sub)=>{const w=W([]);Object.assign(w,{HEROES:{hwando:{type:'blade',interval:.48,range:3}},target:null,storyAim22:()=>0,facing:()=>'right',distance:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clearLine:()=>true,hitAt:null});Object.assign(w.player,{combo:0,attackCD:0});
 const e={id:'e',x:11.5,y:10,hp:1e4};w.room.enemies=[e];w.liveEnemies=()=>[e];w.nearestEnemy=()=>e;w.__STORYWORLD_HWANDO3D_R1302__={inspect:()=>({shown:true,hero:'hwando'})};
 w.hitEnemy=()=>{w.hitAt=w.time;};w.basicAttack=()=>{w.player.combo++;w.player.attackCD=.48;w.player.attackAnim=.24;w.hitEnemy(e,10);};w.inTick=()=>{w.player.attackCD=Math.max(0,w.player.attackCD-w.dt);};w.dt=dt;
 for(const f of ['hero-motion-r895.js','hit-sync-r1552.js'])vm.runInContext(read(f),w);for(let i=0;i<4;i++){w.tick(dt);w.drawHero();}w.basicAttack(true);const seen=[];
 for(let i=1;i<=Math.ceil(.45/dt);i++){w.tick(dt);if(i%sub===0){w.drawHero();if(w.hitAt!=null)seen.push(M(w).atkT0-w.hitAt);}}return {hit:w.hitAt,seen};};
ok('맞춘 타격이 들어간 틱에 공격 시작 시각 = 적중 시각(초당 60·20·15·10장)',()=>{for(const [dt,sub] of [[1/60,1],[.05,1],[1/60,4],[.05,2]]){const r=swing(dt,sub);if(r.hit==null||!r.seen.length||r.seen.some(d=>Math.abs(d)>1e-6))return [dt,sub,r];}return true;});
ok('그리는 동안만 바꿔 보이는 공격 값은 새 공격이 아니다(R440, 회귀)',()=>{const w=W(['hero-motion-r895.js']);w.tick(1/60);w.drawHero();const a=M(w).atkT0;w.player.attackAnim=.2;M(w);w.player.attackAnim=0;w.tick(1/60);w.drawHero();return M(w).atkT0===a;});
// ④ 게임 설정 '움직임 줄이기'와 CSS·matchMedia
const RM='(prefers-reduced-motion: reduce)';
function R(os,setting){const mk=t=>({media:{mediaText:t},cssRules:[]}),sheets=[{cssRules:[mk('(prefers-reduced-motion:reduce)'),mk('(max-width: 600px)')]}];const w={Math,Object,String,Array,WeakMap,WeakSet,Set,JSON,console,setInterval:()=>1,settings:{reducedMotion:setting},document:{styleSheets:sheets,readyState:'complete',documentElement:{dataset:{}}}};w.window=w;w.matchMedia=q=>({matches:/reduced-motion/.test(q)&&os,media:q,addEventListener(){}});w.addEventListener=()=>{};
 vm.createContext(w);const s=read('reduced-motion-r1720.js');if(!s)throw Error('reduced-motion-r1720.js 없음');vm.runInContext(s,w);w.sheets=sheets;w.mk=mk;w.X=w.__STORYWORLD_REDUCED_MOTION_R1720__;w.X.sync();return w;}
ok('게임 설정을 켜면 움직임 줄이기 CSS 규칙이 살아나고 matchMedia 도 참',()=>{const w=R(false,true),r=w.sheets[0].cssRules;return r[0].media.mediaText==='all'&&r[1].media.mediaText==='(max-width: 600px)'&&w.matchMedia(RM).matches===true||r[0].media.mediaText;});
ok('설정이 꺼져 있으면 기기 설정이 켜져 있어도 게임 설정을 따른다(처음 값은 엔진이 기기에서 가져옴)',()=>{const w=R(true,false);return w.sheets[0].cssRules[0].media.mediaText==='not all'&&w.matchMedia(RM).matches===false;});
ok('도중에 켰다 끄면 바로 따라가고, 이미 받아 둔 matchMedia 도 바뀐다',()=>{const w=R(false,false),q=w.matchMedia(RM),r=w.sheets[0].cssRules[0];const a=q.matches;w.settings.reducedMotion=true;w.X.sync();const b=q.matches&&r.media.mediaText==='all';w.settings.reducedMotion=false;w.X.sync();return a===false&&b&&!q.matches&&r.media.mediaText==='not all';});
ok('나중에 붙은 스타일시트도 맞춘다',()=>{const w=R(false,true);w.sheets.push({cssRules:[w.mk('(prefers-reduced-motion: reduce)')]});w.X.sync();return w.sheets[1].cssRules[0].media.mediaText==='all';});
ok('읽을 수 없는 스타일시트가 있어도 나머지를 맞춘다',()=>{const w=R(false,false);w.sheets.unshift({get cssRules(){throw Error('SecurityError');}});w.settings.reducedMotion=true;w.X.sync();return w.sheets[1].cssRules[0].media.mediaText==='all';});
ok('다른 matchMedia 질문은 그대로',()=>{const w=R(true,true);return w.matchMedia('(max-width: 600px)').matches===false&&w.matchMedia('(max-width: 600px)').media==='(max-width: 600px)';});
ok('체력이 낮을 때 깜빡이는 구슬에도 움직임 줄이기 규칙이 있다',()=>/@media\s*\(prefers-reduced-motion:\s*reduce\)\{\.r93-orb\.low \.fill i\{animation:none\}\}/.test(read('visual-r93-ui.js')));
ok('게임 페이지가 불러온다',()=>read('../runtime-text/index.html').includes('./reduced-motion-r1720.js'));
const k=out.filter(Boolean).length;console.log(`R1720 CPU ${k}/${out.length}`);process.exit(k===out.length?0:1);
