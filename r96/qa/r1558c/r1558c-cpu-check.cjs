'use strict';
// R1558c CPU 검사 — 무한생존 전수조사에서 넘어온 이펙트 흠 두 가지.
//  ① EGO 협주 탄 '욕망의 씨앗'(small-orb)이 약 3배로 커져 몸을 다 가림: R1119 가 256칸 시트를 원래 그림(47px) 배율로 놓은 탓. 원래 그림과 같은 크기로.
//  ② 조종 영웅이 환도·EGO 일 때 배치 영웅의 이펙트까지 먹빛(R1095)·환도 색(R302)이 됨: 배치 몸이 만든 이펙트에 주인 표시(r720Hero)를 붙여 가른다.
//  수학·가짜 엔진 검사다(실제 화면은 헤드리스 전후 촬영으로 따로 봄).
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),rd=f=>fs.readFileSync(path.join(R,f),'utf8'),src=n=>rd('client-source/'+n);
let n=0,bad=0;const ok=(name,c,d)=>{n++;if(!c)bad++;console.log((c?'PASS ':'FAIL ')+name+(c||d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));};
const base=()=>{const C={console,Math,Number,Object,Array,Set,Map,WeakMap,WeakSet,JSON,String,Date,Error,Promise,Symbol,RegExp,URL,parseFloat,Uint8ClampedArray,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},performance:{now:()=>0},setInterval:()=>0,clearTimeout(){},setTimeout:()=>0,addEventListener(){},time:0};C.window=C;C.globalThis=C;return C;};
const run=(C,name)=>{vm.runInContext(src(name),C,{filename:name});return C;};

// ── ① 탄 시트 크기 ──
{const images=[],timers=[];const C=base();C.setTimeout=f=>{timers.push(f);return 1;};C.room={id:'x',enemies:[]};
 C.document={baseURI:'http://x/',createElement:()=>({getContext:()=>({drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},clearRect(){}})})};
 C.Image=class{constructor(){images.push(this);}set src(v){this._s=v;}get src(){return this._s;}};vm.createContext(C);run(C,'persona-skill-fx-r1119.js');
 const load=()=>{for(let k=0;k<200;k++){let d=false;for(const i of images)if(i._s&&!i._d&&i.onload){i._d=true;i.naturalWidth=i.width=2048;i.naturalHeight=i.height=256;i.onload();d=true;}while(timers.length){timers.shift()();d=true;}if(!d)break;}};
 // 원래 그림 크기·그 안 몸통 크기, 시트 칸 안 몸통 크기(가장 긴 변, 알파 60 넘는 화소 — 2026-12-23 실측)
 const ART={'small-orb':{sz:[47,49],raw:43,sheet:143,cell:256},diamond:{sz:[53,88],raw:61,sheet:119,cell:256},eye:{sz:[158,77],raw:140,sheet:189,cell:256},clock:{sz:[98,164],raw:157,sheet:156,cell:256},star:{sz:[91,123],raw:123,sheet:128,cell:256},
  eclipse:{sz:[207,184],raw:207,sheet:169,cell:256},lance:{sz:[180,69],raw:175,sheet:167,cell:384},shield:{sz:[166,153],raw:158,sheet:191,cell:256},vortex:{sz:[176,131],raw:166,sheet:167,cell:256}};
 const shoot=(key,w,pad=0,rot=0)=>{const [sw,sh]=ART[key].sz,h=w*sh/sw,sr=[0,0,sw+2*pad,sh+2*pad],k=w/sw,W=(sw+2*pad)*k,H=(sh+2*pad)*k,c=Math.cos(rot),s=Math.sin(rot),P=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]].map(([x,y])=>[300+x*c-y*s,200+x*s+y*c]);
  let out;for(let i=0;i<4;i++){C.time+=1/30;const cs=[{kind:'image',key:'proj:1',owner:{kind:'projectile',id:'proj:1'},sourcePath:(pad?'r409:outline:effect:u:http://x/':'')+'assets/rc134/persona-skills/'+key+'.png',image:{},sourceRect:sr,imageSize:[sw,sh],points:P,style:{globalAlpha:1}}];C.__STORYWORLD_PERSONA_SKILL_FX_R1119__.process(cs);out=cs.find(c=>c.key==='proj:1');load();}
  const wd=Math.hypot(out.points[1][0]-out.points[0][0],out.points[1][1]-out.points[0][1]),A=ART[key];return {swapped:/^r1119:/.test(out.sourcePath),cell:wd,art:wd*A.sheet/A.cell,want:A.raw*k,mid:[(out.points[0][0]+out.points[2][0])/2,(out.points[0][1]+out.points[2][1])/2]};};
 for(const key of Object.keys(ART)){const v=shoot(key,26);ok(`① ${key}: 시트로 바뀐 뒤 그림이 원래 그림의 1.4배를 넘지 않음`,v.swapped&&v.art<=v.want*1.4,v);ok(`① ${key}: 회귀 — 원래 그림의 .75배보다 작아지지 않음`,v.art>=v.want*.75,v);}
 for(const [nm,v] of [['외곽선 여백 6px(R409)',shoot('small-orb',26,6)],['45도 돌린 탄',shoot('small-orb',26,0,Math.PI/4)],['아주 큰 탄(화면 확대)',shoot('small-orb',260)]])ok('① small-orb 경계: '+nm+' 에서도 같은 크기·가운데',v.swapped&&v.art<=v.want*1.4&&v.art>=v.want*.75&&Math.hypot(v.mid[0]-300,v.mid[1]-200)<3,v);}

// ── ② 배치 몸이 만든 것에 주인 표시 ──
const HEROES={hwando:{name:'환도',type:'blade',power:36,interval:.48,range:3.15},slayer:{name:'슬레이어',type:'heavy',power:48,interval:.69,range:3.3},seoha:{name:'윤서하',type:'precision',power:30,interval:.51,range:8.1},neon:{name:'네온',type:'chain',power:24,interval:.42,range:3.15},
 michaela:{name:'미카엘라',type:'light',power:27,interval:.49,range:7},lauren:{name:'라우렌',type:'spell',power:27,interval:.54,range:3.15},hunter:{name:'헌터',type:'burst',power:23,interval:.39,range:8.3},gunner:{name:'기억사수',type:'memory',power:30,interval:.5,range:8.2}};
{const C=base(),TAG='__STORYWORLD_ACTING_ALLY_R720__',el=()=>({style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},insertBefore(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){}}),load=[];
 Object.assign(C,{document:{getElementById:()=>null,head:el(),body:el(),createElement:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},addEventListener:(t,f)=>{if(t==='load')load.push(f);},HEROES,VFX:{},TILE:64,zoom:1,W:960,H:540,started:true,modal:false,loading:false,storyScene:null,time:10,layer:'STORY',zone:'dist00',settings:{},target:null,command:null,route:[],
  player:{hero:'hwando',x:50,y:52,hp:100,maxHp:100,level:1,upgrades:{},combo:0,direction:'front',attackCD:0,progressionR62:{ranks:{}}},structuredClone:v=>JSON.parse(JSON.stringify(v)),effects:[],projectiles:[],
  room:{id:'dist00',engaged:true,props:[{id:'r600:core',r600CoreProp:true,x:50,y:50}],enemies:[],survivalR600:{centre:{x:50,y:50},arena:{x0:1,y0:1,x1:99,y1:99}}},heroArt:Object.fromEntries(Object.keys(HEROES).map(id=>[id,{idle:{front:id},attack:{front:id}}])),
  project:(x,y)=>({x:x*10,y:y*10}),actorHeight:()=>66,shadow(){},sprite(){},texture(){},urlFor:p=>p,heroPaths:()=>[],ensureImages:async()=>0,readyImage:p=>({image:{},path:p}),toast(){},refreshIcons(){},clearControls(){},openPanel(){},closePanel(){},facing:()=>'front',killEnemy(){},delay(){},imageCache:new Map(),releaseImageMemory(){},attackPower:()=>10});
 const rec={commands:[],owner:{id:'scene'},globalAlpha:1};for(const k of ['save','restore','beginPath','ellipse','stroke','fill','fillRect','setLineDash'])rec[k]=()=>{};C.ctx=rec;
 const put=(id,kind='effect')=>rec.commands.push({kind:'image',owner:{id,kind},sourcePath:id,points:[[0,0],[1,0],[1,1],[0,1]],style:{}});
 const seen={acting:[],hitActing:[]};let boom=false;
 C.drawHero=()=>{put('aura:'+C.player.hero);};C.drawProp=()=>{put('prop','prop');};C.drawEffect=e=>{put('fx:'+e.type);};C.drawProjectile=s=>{put('proj');};
 C.StoryPhase1={DrawCommands:class{scope(o,f){const p=this.owner;this.owner=o;try{return f();}finally{this.owner=p;}}}};
 C.fx=o=>{C.effects.push({type:'slash',age:0,life:1,...o});};C.makeShot=()=>{const s={x:0,y:0};C.projectiles.push(s);return s;};C.hitEnemy=e=>{if(e?.onHit)e.onHit();if(e?.imp)C.effects.push({type:'e568HeroImpact',age:0,targetIdE568:String(e.id),...e.imp});if(e?.r101){r101.hits++;r101.list.push({id:'r101:'+(++r101.serial),x:e.imp?.x??e.x,y:e.imp?.y??e.y});}seen.hitActing.push(C[TAG]??null);return true;};
 // R101(polish-r101.js) 흉내: 적중 섬광을 제 목록에 r101:번호 로 쌓고, 밖에는 inspect().stats.hits 만 보인다. 이 파일은 바이트가 고정돼 있어 주인을 스스로 적지 못한다
 const r101={hits:0,serial:0,list:[]};C.__STORYWORLD_POLISH_R101__=Object.freeze({inspect:()=>({stats:{hits:r101.hits},effects:r101.list.length})});
 C.basicAttack=()=>{seen.acting.push([C.player.hero,C[TAG]??null]);C.player.attackCD=.5;C.fx({who:C.player.hero});C.makeShot();if(boom)throw Error('boom');};C.tick=dt=>{C.time+=dt;};
 C.__STORYWORLD_SURVIVAL_R600__=Object.freeze({here:()=>true,active:()=>true,state:()=>({ready:true,phase:'fight',i:0,loop:0,over:false,core:{hp:900,stats:{range:9,max:900}}}),inspect:()=>({stats:{starts:1}})});
 vm.createContext(C);run(C,'hero-defense-r720.js');for(const f of load)f();const A=C.__STORYWORLD_HERO_DEFENSE_R720__;A.qaGive(9999);const pl=A.buy('slayer');ok('② 준비: 슬레이어를 사서 배치함',pl.ok===true&&pl.placed===true,pl);
 const shared={type:'r1561Shards',life:1,r720Shared:true},endless={type:'x',life:Infinity};let once=true;const fx0=C.fx;C.fx=o=>{fx0(o);if(once){once=false;C.effects.push(shared,endless);}};
 C.effects.push({type:'slash',mine:true});C.room.enemies.push({id:'e',x:50.5,y:52.5,hp:1e6,maxHp:1e6});for(let i=0;i<40;i++)C.tick(.05);
 const mine=C.effects.filter(e=>e.who==='slayer');ok('② 배치 슬레이어가 만든 이펙트·탄에 주인 표시',mine.length>0&&mine.every(e=>e.r720Hero==='slayer')&&C.projectiles.length>0&&C.projectiles.every(s=>s.r720Hero==='slayer'),{n:mine.length,m:mine[0]});
 ok('② 경계 — 여러 영웅이 함께 쓰는 자리표에는 표시가 붙지 않음',!once&&shared.r720Hero===undefined&&endless.r720Hero===undefined);
 ok('② 회귀 — 원래 있던(조종 영웅) 이펙트에는 표시가 붙지 않음',C.effects.filter(e=>e.mine).every(e=>e.r720Hero===undefined));
 ok('② 배치 몸이 움직이는 동안만 지금 영웅 표시가 켜짐',seen.acting.some(a=>a[0]==='slayer'&&a[1]==='slayer')&&(C[TAG]??null)===null,seen.acting.slice(0,3));
 const from=(f)=>{const s=rec.commands.length;f();return rec.commands.slice(s);};
 const hero=from(()=>A.asHero('slayer',()=>C.drawHero())),fxs=from(()=>C.drawEffect(mine[0]||{})),plain=from(()=>C.drawEffect({type:'slash',mine:true})),shot=from(()=>C.drawProjectile(C.projectiles[0]||{})),own=from(()=>C.drawHero());
 ok('② 배치 몸으로 그린 명령·그 이펙트·그 탄의 명령에 주인 표시',[...hero,...fxs,...shot].length===3&&[...hero,...fxs,...shot].every(c=>c.r720Hero==='slayer'),[hero,fxs,shot].map(x=>x[0]?.r720Hero));
 ok('② 회귀 — 조종 영웅이 그린 명령에는 표시 없음',[...plain,...own].length===2&&[...plain,...own].every(c=>c.r720Hero===undefined));
 seen.hitActing.length=0;C.hitEnemy({hp:1},1,C.projectiles[0]);C.hitEnemy({hp:1},1,{});C.hitEnemy({hp:1},1);ok('② 배치 영웅의 탄이 나중에 맞을 때도 그 영웅 것, 조종 영웅의 타격은 아님',seen.hitActing.join()==='slayer,,',seen.hitActing);
 const dc=new C.StoryPhase1.DrawCommands(),me=C.player,at=o=>dc.scope(o,()=>[C.player.hero,C.player===me,C[TAG]??null]);
 ok('② 배치 슬레이어가 쌓아 둔 이펙트를 나중에 그릴 때는 슬레이어 차례(두 색을 고르는 R302 가 크림슨을 씀)',at({id:'r101:1',r720Hero:'slayer'}).join()==='slayer,false,slayer');
 ok('② 회귀 — 조종 영웅 이펙트는 조종 영웅 차례, 그린 뒤 조종 영웅으로 되돌아옴',at({id:'r101:2'}).join()==='hwando,true,'&&at(null).join()==='hwando,true,'&&C.player===me&&(C[TAG]??null)===null);
 ok('② 경계 — 이미 없는 배치 영웅 이름이면 표시만 남고 그대로 그림',at({id:'r101:3',r720Hero:'neon'}).join()==='hwando,true,neon');
 {const shot=C.projectiles[0],who=()=>r101.list.map(q=>{const o={id:q.id,kind:'effect',x:q.x,y:q.y,r101:true},v=at(o);return v[0]+':'+(o.r720Hero??'');}),foe=(id,x,y,o)=>({id,hp:1,x,y,r101:true,...o});
  C.hitEnemy(foe('a',50,52),1,shot);C.hitEnemy(foe('b',51,52),1,{});C.hitEnemy(foe('c',50,53,{imp:{x:50.4,y:52.6}}),1,shot);
  ok('② R101 적중 섬광: 배치 슬레이어 탄이면 슬레이어 것, 조종 영웅 탄이면 그대로',who().join()==='slayer:slayer,hwando:,slayer:slayer',who());
  ok('② R101: 다음 장면에 다시 그려도 같은 주인',who().join()==='slayer:slayer,hwando:,slayer:slayer');r101.list.length=0;
  C.hitEnemy(foe('d',60,60),1,{});C.hitEnemy(foe('e',60,60),1,shot);C.hitEnemy(foe('f',60,60),1,{});ok('② R101 경계: 같은 자리에서 번갈아 맞아도 섞이지 않음',who().join()==='hwando:,slayer:slayer,hwando:',who());r101.list.length=0;
  C.hitEnemy(foe('g',61,60,{onHit:()=>C.hitEnemy(foe('h',62,60),1,{})}),1,shot);ok('② R101 경계: 맞는 도중 다른 적이 함께 맞아도(퍼지는 피해) 둘 다 표시가 남음',who().length===2&&r101.list.length===2&&who()[1]==='slayer:slayer',who());r101.list.length=0;
  C.hitEnemy({id:'i',hp:1,x:63,y:60},1,shot);r101.list.push({id:'r101:'+(++r101.serial),x:63,y:60});ok('② R101 경계: 섬광이 안 쌓인 타격은 다른 연출에 주인을 붙이지 않음',who().join()==='hwando:',who());r101.list.length=0;
  const e=foe('j',64,60);C.hitEnemy(e,1,shot);C.time+=5;r101.list[0].id='r101:'+(++r101.serial);ok('② R101 경계: 오래 안 그려진 기록은 버림',who().join()==='hwando:',who());r101.list.length=0;
  const g=C.__STORYWORLD_POLISH_R101__;delete C.__STORYWORLD_POLISH_R101__;let er=null;try{C.hitEnemy(foe('k',65,60),1,shot);}catch(x){er=x;}C.__STORYWORLD_POLISH_R101__=g;r101.list.length=0;ok('② R101 경계: R101 이 없어도 오류 없음',!er&&A.inspect().stats.errors===0,[String(er),A.inspect().lastError]);}
 const hp=me.hp,cmd=C.command;at({id:'x',r720Hero:'slayer'});ok('② 경계 — 그리기만으로 체력·겨눔이 바뀌지 않음',me.hp===hp&&C.command===cmd);
 let err=null;boom=true;try{A.asHero('slayer',()=>{throw Error('x');});}catch(e){err=e;}ok('② 경계 — 그리다 오류가 나도 표시가 남지 않음',!!err&&(C[TAG]??null)===null);
 ok('② 경계 — 엔진 효과가 빈 값이어도 오류 없음',(()=>{try{C.drawEffect({type:'x',r720Hero:null});return rec.commands.at(-1).r720Hero===undefined;}catch(_){return false;}})());}

// ── ② 색 고르기(R1095) ──
{const world=(hero,ego)=>{const C=base();const proto={render(){}};C.StoryPhase1={ThreeRenderer:{prototype:proto}};C.player={hero};C.room={enemies:[]};C.document={getElementById:()=>null,createElement:()=>({getContext:()=>null})};
  C.__STORYWORLD_INK_WASH_R1055__={inspect:()=>({prefs:{mode:'on'},k:1})};C.__STORYWORLD_EGO_SOVEREIGN_R1046__={active:()=>ego};vm.createContext(C);run(C,'fx-ink-r1095.js');return {C,draw(list){const cs=list.map((o,i)=>({kind:'image',key:'k'+i,owner:{id:'r101:'+i,kind:'effect',...(o.owner||{})},...(o.tag?{r720Hero:o.tag}:{}),sourcePath:'r106fx:glow:255.198.72:214.222.234',style:{filter:'none',globalCompositeOperation:'lighter'}}));C.StoryPhase1.ThreeRenderer.prototype.render.call({}, {commands:cs});return cs.map(c=>c.r1095===true);}};};
 for(const [nm,h,e] of [['환도','hwando',false],['EGO','hwando',true]]){const W=world(h,e);
  ok(`② ${nm} 조종: 배치 영웅(슬레이어·네온·라우렌…) 이펙트는 색 그대로`,W.draw(['slayer','neon','lauren','hunter','gunner','seoha','michaela'].flatMap(t=>[{tag:t},{owner:{r720Hero:t}}])).every(v=>!v));
  ok(`② ${nm} 조종: 회귀 — 자기 이펙트는 여전히 먹빛`,W.draw([{},{owner:{r720Hero:null}},{owner:{r720Hero:undefined}}]).every(Boolean));
  ok(`② ${nm} 조종: 적 기술 연출(R98)은 색 그대로`,W.draw([{owner:{r98:true}}]).every(v=>!v));
  ok(`② ${nm} 조종: 영웅 띠(R292)는 띠 주인 이름으로 가름`,W.draw([{owner:{id:'r292:slayer:basic:1.2'}},{owner:{id:'r292:hwando:basic:1.2'}}]).join()==='false,true');}
 ok('② EGO 조종 중 배치 환도 이펙트는 먹빛 대상',world('hwando',true).draw([{tag:'hwando'}])[0]===true);
 ok('② 회귀 — 슬레이어를 조종하면 아무 이펙트도 안 바뀜',world('slayer',false).draw([{},{tag:'slayer'}]).every(v=>!v));}

// ── 연결 ──
{const m=JSON.parse(rd('runtime-manifest.json')).files,sha=f=>require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,'runtime-text',f))).digest('hex');
 for(const f of ['persona-skill-fx-r1119.js','hero-defense-r720.js','fx-ink-r1095.js'])ok('연결: '+f+' 배포 사본·목록 해시 같음',src(f)===rd('runtime-text/'+f)&&m.find(r=>r.path===f)?.sha256===sha(f));
 {const want=fs.readFileSync(path.join(R,'qa/hero-summon-v1/browser.mjs'),'utf8').match(/polish-r101\.js[\s\S]{0,200}?'([0-9a-f]{64})'/)[1];ok('연결: polish-r101.js 는 SW-0027 이 정한 바이트 그대로',sha('polish-r101.js')===want&&src('polish-r101.js')===rd('runtime-text/polish-r101.js'),sha('polish-r101.js'));}
 ok('연결: pages.yml 에 이 검사 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('node r96/qa/r1558c/r1558c-cpu-check.cjs'));}
console.log(`R1558c CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
