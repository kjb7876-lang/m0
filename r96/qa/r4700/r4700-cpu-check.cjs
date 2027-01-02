'use strict';
// R4700 공격 소리의 때 — CPU 검사. 귀로 듣는 검증이 아니다.
//  H 영웅의 바람  B 헌터의 시위  E 적의 휘두름과 닿음  J 빌드 연결
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),NAME='strike-sound-r4700.js';let n=0,bad=0;const jobs=[];
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(d===undefined?'':' '+JSON.stringify(d)));};
const T=(name,f)=>jobs.push(async()=>{try{await f();}catch(e){ok(false,name+' 실행 오류: '+String(e.stack).slice(0,300));}});
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},src=f=>rd(path.join(R,'client-source',f)),DT=1/60;
/* 서는 때가 rise 초인 소리 */
const buf=(rise,sr=8000,len=.5)=>{const d=Float32Array.from({length:Math.round(len*sr)},(_,i)=>{const t=i/sr;return Math.sin(6.283*900*t)*(t<rise?.05:Math.exp(-(t-rise)*18));});return{numberOfChannels:1,length:d.length,sampleRate:sr,duration:len,getChannelData:()=>d};};
const RISES={'hw.ogg':.03,'seoha.ogg':.13,'swing-l1.ogg':.075,'swing-h1.ogg':.13,'bow.ogg':.005};
function world(o={}){const load=[],timers=[];const W={console,Math,Number,JSON,Object,Array,Map,Set,WeakMap,WeakSet,Float32Array,Promise,String,Boolean,Error,isFinite,queueMicrotask,localStorage:{getItem:k=>k==='storyworld.r4700.strike'&&o.off?'off':null,setItem(){}},document:{readyState:'loading',hidden:false},
  setTimeout:f=>{timers.push(f);return 1;},addEventListener:(k,f)=>{if(k==='load')load.push(f);},time:100,started:true,modal:null,loading:false,room:{enemies:[]},projectiles:[],player:{x:0,y:0,hp:100,hero:o.hero||'hwando'},settings:{sound:true},soundSerial:{},setupAudio(){},heard:[],
  soundProfiles:{attack:[{path:'hw.ogg'}],r546Atk_hwando:[{path:'hw.ogg'}],r546Atk_seoha:[{path:'seoha.ogg'}],r542Bow:[{path:'bow.ogg'}],r4128Swing_l:[{path:'swing-l1.ogg'}],r4128Swing_h:[{path:'swing-h1.ogg'}],...Object.fromEntries(['flesh','metal','wood','stone'].map(m=>['r4131Blow_'+m,[{path:'b.ogg'}]])),swMetal:[{path:'m.ogg'}]}};
 W.audioBuffer=async p=>buf(RISES[p]??.01);W.sound=k=>{W.heard.push([+(W.time-100).toFixed(3),k]);return Promise.resolve();};
 W.hurt=(v,s)=>W.result??'hit';
 const S=W.S={pend:null,last:null,rel:false};W.__STORYWORLD_HIT_SYNC_R1552__={pending:()=>!!S.pend,releasing:()=>S.rel,swing:()=>S.last&&{...S.last}};
 W.release=()=>{S.pend=null;S.rel=true;try{W.sound('attack');W.sound('enemyHit');}finally{S.rel=false;}};
 W.press=(lead,key=W.player.hero)=>{S.pend=S.last={hero:key,at:W.time,lead};};
 W.__STORYWORLD_STRIKE_WEIGHT_R4128__={pure:{materialOf:e=>e.mat||'flesh'}};W.__STORYWORLD_SOUND_SPACE_R4120__={at:e=>{W.spot=e;}};
 W.tick=dt=>{W.time+=dt;if(S.pend&&W.time>=S.pend.at+S.pend.lead-1e-6)W.release();W.inTick?.();for(const e of W.room.enemies){const a=e&&e.attack;if(!a)continue;a.elapsed+=dt;for(const[i,w]of(a.at||[a.castWindup150]).entries())if(a.elapsed>=w-1e-6&&!(a.done>i)){a.done=i+1;W.sound('swMetal');if(!e.far)W.hurt(5,e);}if(a.elapsed>a.castWindup150+1)e.attack=null;}};
 W.window=W;vm.createContext(W);const s=src(NAME);if(s)vm.runInContext(s,W,{filename:NAME});W.document.readyState='complete';load.forEach(f=>f());timers.splice(0).forEach(f=>f());W.A=W.__STORYWORLD_STRIKE_SOUND_R4700__;
 W.go=async s=>{for(let i=0;i<Math.round(s/DT);i++){W.tick(DT);await null;await null;}};W.of=re=>W.heard.filter(h=>re.test(h[1]));return W;}
const settle=()=>new Promise(r=>setImmediate(r));let id=0;const foe=(q={})=>({id:'e'+(++id),name:'몹',hp:9,x:1.2,y:0,spawnState:'active',...q}),atk=(W,q={})=>({id:++id,elapsed:0,castWindup150:W,...q});

T('H',async()=>{for(const lead of[.25,.216,.15]){const w=world();await w.go(.1);await settle();const t0=w.time-100;w.press(lead);await w.go(.5);const a=w.of(/^attack$/),h=w.of(/^enemyHit$/);
  ok(a.length===1,'H1 한 번 베면 바람 소리도 한 번: 준비 '+lead,w.heard);const gap=a[0]&&h[0]&&h[0][0]-(a[0][0]+.03);ok(gap>=.01&&gap<=.06,'H2 바람이 서고 나서 .01~.06초 뒤에 닿는다: 준비 '+lead,+(gap||0).toFixed(3));void t0;}
 {const w=world({hero:'seoha'});await w.go(.1);await settle();w.press(.16);await w.go(.4);const a=w.of(/^attack$/),h=w.of(/^enemyHit$/);ok(a.length===1&&Math.abs(a[0][0]+.13-h[0][0])<=.03,'H3 앞이 조용한 소리(윤서하)는 그만큼 일찍 불러 떠나는 때에 선다',[a,h]);}
 {const w=world();await w.go(.1);await settle();w.press(.25);await w.go(.05);w.release();await w.go(.3);ok(w.of(/^attack$/).length===1,'H4 걷거나 피해서 일찍 벤 칼에도 바람 소리가 난다',w.heard);}
 {const w=world();await w.go(.1);await settle();for(let i=0;i<6;i++){w.press(.216);await w.go(.36);}ok(w.of(/^attack$/).length===6,'H5 이어 베면 칼마다 한 번',w.of(/^attack$/).length);}
 {const w=world();await w.go(.1);await settle();w.sound('attack');ok(w.of(/^attack$/).length===1,'H6 맞춤이 없는 공격(2D·기억사수)은 부르는 때 그대로');}
 {const w=world();await w.go(.1);await settle();w.press(.25);await w.go(.22);w.S.pend=null;await w.go(.3);w.press(.25);await w.go(.4);ok(w.of(/^attack$/).length===2&&w.of(/^enemyHit$/).length===1,'H7 버려진 칼 다음의 칼도 제 소리가 난다',w.heard);}
 {const w=world({off:true});await w.go(.1);w.press(.25);await w.go(.4);const a=w.of(/^attack$/),h=w.of(/^enemyHit$/);ok(a.length===1&&a[0][0]===h[0][0],'H8 끄면 예전 그대로');}});

/* 앞이 조용한 소리의 머리 건너뛰기: 만든 소리로 잰다 */
T('C',async()=>{const head=(on,user)=>{const w=world({hero:'lauren'}),sr=8000;w.AudioBuffer=class{constructor(o){Object.assign(this,o);this.c=Array.from({length:o.numberOfChannels},()=>new Float32Array(o.length));}getChannelData(i){return this.c[i];}};
  const d=Float32Array.from({length:sr*.4},(_,i)=>{const t=i/sr;return t<on?0:Math.sin(6.283*700*t)*Math.exp(-(t-on)*9);}),raw={numberOfChannels:1,length:d.length,sampleRate:sr,getChannelData:()=>d};w.soundProfiles.r546Atk_lauren=[{path:'lauren.ogg',...(user?{r1476:true}:{})}];const was=w.audioBuffer;return{w,raw,d,sr};};
 {const {w,raw,d,sr}=head(.12);const keep=Float32Array.from(d);const cut=w.A.pure.trim(raw);ok(Math.abs((d.length-cut.length)/sr-.11)<=.006,'C1 .12초 조용한 머리에서 .01초만 남긴다',(d.length-cut.length)/sr);ok(w.A.pure.trim(raw)===cut&&w.A.pure.trim(cut)===cut,'C2 한 번만 자르고 같은 것을 돌려준다');ok(d.every((v,i)=>v===keep[i]),'C3 원본은 그대로');ok(w.A.pure.rise(cut)<=.02,'C4 자른 소리는 바로 선다',w.A.pure.rise(cut));ok(Math.abs(cut.getChannelData(0)[0])<1e-6,'C5 잘린 자리가 튀지 않는다');}
 {const {w,raw}=head(.01);ok(w.A.pure.trim(raw)===raw,'C6 바로 들리는 소리는 그대로');}
 for(const user of[false,true]){const {w}=head(.12,user);await w.go(.1);await settle();const b=await w.audioBuffer('lauren.ogg');ok(w.A.inspect().heads.includes('lauren.ogg')===!user,user?'C7 사용자가 준 소리는 건드리지 않는다':'C8 영웅 공격 소리에만 쓴다',w.A.inspect().heads);}});

T('G',async()=>{const P=w=>w.soundProfiles;{const w=world({hero:'slayer'});const L=()=>[1,2].map(v=>({path:`assets/r1476/sfx/light-${v}.ogg`,r1476:true}));P(w).r546Atk_slayer=L();w.A.apply();await w.go(.1);await settle();w.press(.25);await w.go(.1);P(w).r546Atk_slayer=L();/* R1476 이 다시 써 넣어도 */await w.go(.4);w.sound('attack');ok(w.of(/^r4700Heavy$/).length===2&&w.of(/^attack$/).length===0&&P(w).r4700Heavy.every(r=>/heavy-/.test(r.path)),'G1 두 손 대검은 센 베기 소리(칼마다 한 번, 맞춤이 없을 때도)',w.heard);}
 {const w=world();await w.go(.1);await settle();w.press(.35);w.S.last.heavy={lead:.1};await w.go(.5);ok(w.of(/^r4700Heavy$/).length===1&&w.of(/^attack$/).length===0,'G2 환도의 마무리 내려치기는 센 베기 소리',w.heard);}});

T('B',async()=>{const bow=(L)=>{const w=world({hero:'hunter'});w.__STORYWORLD_HUNTER_CYCLE_R1364__={on:()=>true,inspect:()=>({lead:w.L||null})};w.inTick=()=>{if(w.L&&w.time>=w.L.rel)w.L=null;};w.shoot=()=>{w.sound('attack');if(L)w.L={req:w.time,rel:w.time+L};};return w;};
 {const w=bow(.12);await w.go(.1);await settle();const t=w.time-100;w.shoot();await w.go(.4);const a=w.of(/^(attack|r542Bow)$/);ok(a.length===1&&Math.abs(a[0][0]-t-.12)<=.025,'B1 시위 소리는 화살이 떠나는 때에 난다',[a,+(t+.12).toFixed(3)]);}
 {const w=bow(0);await w.go(.1);await settle();const t=w.time-100;w.shoot();await w.go(.2);const a=w.of(/^(attack|r542Bow)$/);ok(a.length===1&&a[0][0]-t<=.02,'B2 바로 나는 화살(2D)은 바로 난다',a);}
 {const w=bow(.12);await w.go(.1);await settle();for(let i=0;i<5;i++){w.shoot();await w.go(.39);}ok(w.of(/^(attack|r542Bow)$/).length===5,'B3 이어 쏘면 발마다 한 번',w.of(/^(attack|r542Bow)$/).length);}
 {const w=bow(.12);await w.go(.1);await settle();w.shoot();await w.go(.03);w.room={enemies:[]};await w.go(.4);ok(w.of(/^(attack|r542Bow)$/).length===0,'B4 방이 바뀌면 버린다');}
 {const w=bow(.12);w.soundProfiles.r542Bow=[{path:'bow.ogg',r1476:true}];w.soundProfiles.r787Atk_hunter=[{path:'seoha.ogg'}];await w.go(.1);await settle();const t=w.time-100;w.shoot();await w.go(.4);const a=w.of(/^r542Bow$/);ok(a.length===1&&w.of(/^attack$/).length===0&&Math.abs(a[0][0]-t-.12)<=.025,'B5 사용자가 준 활 소리(R1476)가 평타에 난다',w.heard);}});

T('E',async()=>{const one=async(W,q={},a={},res)=>{const w=world();await w.go(.1);await settle();const e=foe(q);w.room.enemies=[e];w.result=res;const t0=w.time-100;e.attack=atk(W,a);await w.go(W+.8);return{w,hit:t0+W,e};};
 /* 적의 시간만 느려지는 막기 연습: 마지막 .2초가 .18배로 흐른다 */{const w=world();await w.go(.1);await settle();const e=foe({boss:true});w.room.enemies=[e];e.attack=atk(1.1);let hit=null;const b=w.inTick;w.inTick=()=>{b?.();const a=e.attack;if(!a||hit!==null)return;if(a.elapsed>.88&&a.elapsed<1.1)a.elapsed-=(1/60)*.82;if(a.elapsed+1/60>=1.1)hit=w.time-100;};await w.go(3.2);const q=w.of(/^r4128Swing_h$/);ok(hit!==null&&q.length===1&&hit-q[0][0]>=.08&&hit-q[0][0]<=.3,'E0 적의 시간이 느려져도 바람은 닿기 바로 앞에 난다',[q[0]?.[0],hit]);}
 /* 게임 시간이 통째로 .18배: 소리 장치의 시계는 그대로 간다 */{const w=world();w.audioContext={currentTime:0};await w.go(.1);await settle();const e=foe({boss:true});w.room.enemies=[e];e.attack=atk(1.1);let hit=null,at=null;for(let i=0;i<400&&hit===null;i++){const a=e.attack,slow=a&&a.elapsed>.88&&a.elapsed<1.1,n=w.heard.length;w.audioContext.currentTime+=1/60;w.tick((slow?.18:1)/60);await null;await null;if(at===null&&w.heard.slice(n).some(h=>/^r4128Swing_h$/.test(h[1])))at=w.audioContext.currentTime;if(!e.attack||e.attack.elapsed>=1.1)hit=w.audioContext.currentTime;}ok(at!==null&&hit-at>=.08&&hit-at<=.3,'E00 게임 시간이 늦춰져도 실제 시간으로 닿기 바로 앞에 난다',[at,hit]);}
 {const w=world();w.audioContext={currentTime:0};await w.go(.1);await settle();w.room.enemies=[foe()];w.room.enemies[0].attack=atk(.6);let n=0;for(let i=0;i<45;i++){w.audioContext.currentTime+=i===20?.25:1/60;w.tick(i===20?.05:1/60);await null;}ok(w.of(/^r4128Swing_l$/).length===1,'E01 한 번 멈칫해도 바람은 한 번 제때',w.of(/^r4128Swing_l$/));}
 for(const[W,q,r]of[[.56,{},.075],[1.1,{},.13],[.64,{boss:true},.13]]){const{w,hit}=await one(W,q),s=w.of(/^r4128Swing/);ok(s.length===1,'E1 휘두르는 바람이 한 번: '+W,w.heard);const d=s[0]&&hit-(s[0][0]+r);ok(d>=.005&&d<=.07,'E2 바람이 닿기 .005~.07초 앞에 선다: '+W,+(d||0).toFixed(3));
  ok(w.of(/^swMetal$/).length===0,'E3 영웅의 쇳소리를 빌려 쓰지 않는다: '+W);const l=w.of(/^r4700Land_|^r4131Blow_/);ok(l.length===1&&Math.abs(l[0][0]-hit)<=.02,'E4 맞으면 닿는 때에 몸의 소리가 난다: '+W,l);}
 {const{w}=await one(.6,{far:true});ok(w.of(/Land_|Blow_|swMetal/).length===0&&w.of(/^r4128Swing/).length===1,'E5 빗나가면 바람 소리만 난다',w.heard);}
 for(const r of['parried','invulnerable','missed','ignored','blocked']){const{w}=await one(.6,{},{},r);ok(w.of(/Land_|Blow_/).length===0,'E6 막거나 피하면 닿는 소리가 없다: '+r);}
 {const v=(await one(1.1,{boss:true,far:true},{r4093:{move:'crush'}})).w;ok(v.of(/^r4131Blow_stone$/).length===1,'E5b 보스의 내려찍기가 빗나가면 땅을 친다',v.heard);const u=(await one(1.1,{boss:true,far:true},{r4093:{move:'sweep'}})).w;ok(u.of(/Blow_|Land_/).length===0,'E5c 휘두른 것이 빗나가면 바람뿐',u.heard);}
 {const{w}=await one(.6,{mat:'stone'});ok(w.of(/^r4700Land_stone$/).length===1,'E7 몸의 재질을 따른다');const v=(await one(.6,{boss:true,mat:'wood'})).w;ok(v.of(/^r4131Blow_wood$/).length===1,'E8 보스는 둔한 타격');}
 {const{w,hit}=await one(.8,{boss:true},{r4093:{again:.5},at:[.8,1.3]}),s=w.of(/^r4128Swing/);ok(s.length===2&&Math.abs(s[1][0]-s[0][0]-.5)<=.02,'E9 두 번 치는 보스는 바람도 두 번',s);void hit;}
 {const w=world();await w.go(.1);await settle();const e=foe();w.room.enemies=[e];e.attack=atk(.6);await w.go(.3);e.attack=null;await w.go(1);ok(w.heard.length===0,'E10 끊긴 공격은 조용하다',w.heard);}
 {const w=world();await w.go(.1);await settle();w.room.enemies=Array.from({length:12},(_,i)=>foe({x:1+i*.2}));w.room.enemies.forEach((e,i)=>{e.attack=atk(.5+i*.01);});await w.go(1);const s=w.of(/^r4128Swing/);ok(s.length>=1&&s.length<=3,'E11 떼로 몰려도 .5초에 셋까지',s.length);}
 {const w=world();await w.go(.1);await settle();const e=foe();w.room.enemies=[e];e.attack={...atk(.6),r286Fake:true,done:9};await w.go(1);const g=foe({x:30});w.room.enemies=[g];g.attack=atk(.6,{done:9});await w.go(1);ok(w.heard.length===0,'E12 시늉과 먼 적은 조용하다',w.heard);}
 {const w=world();await w.go(.1);await settle();w.sound('swMetal');ok(w.of(/^r4700Metal$/).length===1&&w.of(/^swMetal$/).length===0,'E13 적이 아닌 쇳소리는 남되 영웅 소리와 간격을 나눠 쓰지 않는다',w.heard);}
 {const w=world();await w.go(.1);await settle();const e=foe();w.room.enemies=[e,null,{},foe({x:NaN})];e.attack={id:1,elapsed:NaN};await w.go(.2);e.attack={id:2,elapsed:0};await w.go(.2);ok(w.A.inspect().stats.errors===0,'E14 값이 빠진 적이 섞여도 멈추지 않는다',w.A.inspect().lastError);}
 {const w=world();await w.go(.1);await settle();w.room.enemies=[foe()];w.modal='x';w.room.enemies[0].attack=atk(.5,{done:9});await w.go(1);ok(w.heard.length===0,'E15 창이 열려 있으면 조용하다');}
 {const w=world();await w.go(.1);await settle();const e=foe();w.room.enemies=[e];e.attack=atk(.6);const shot={owner:e.id};w.projectiles=[shot];await w.go(.5);w.heard.length=0;w.hurt(3,shot);ok(w.of(/Land_/).length===0,'E16 탄환에 맞은 것은 몸이 닿은 소리가 아니다');}});

T('J',()=>{const html=rd(path.join(R,'runtime-text/index.html')),at=x=>html.indexOf(`<script src="./${x}"></script>`);ok(at(NAME)>Math.max(at('hit-sync-r1552.js'),at('hero-sfx-r1476.js'),at('hidden-hero-sfx-r1155.js'),at('strike-weight-r4128.js'),at('oga-sfx-r4134.js')),'J1 다른 소리 겹보다 뒤에 온다');
 ok(src(NAME)!==''&&src(NAME)===rd(path.join(R,'runtime-text',NAME)),'J2 원본과 실행본이 같다');ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(`'${NAME}'`),'J3 공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('r96/qa/r4700/r4700-cpu-check.cjs'),'J4 CI 검사 줄');
 ok(rd(path.join(R,'runtime-inputs.json')).includes(NAME)&&rd(path.join(R,'runtime-manifest.json')).includes(NAME),'J5 목록');ok(/r4700Land_/.test(src('sfx-mix-r993.js'))&&/r4700Metal/.test(src('sfx-mix-r993.js')),'J6 믹스 자리');ok(/STRIKE_SOUND_R4700__\?\.owns\(\)/.test(src('strike-weight-r4128.js')),'J7 R4128 의 늦은 바람과 겹치지 않는다');
 for(const m of['flesh','metal','stone','wood','glass','shade'])for(const v of[1,2])if(!fs.existsSync(path.join(R,`runtime-text/assets/r4128/sfx/body-${m}-l${v}.ogg`)))ok(false,'J8 파일 없음 '+m+v);ok(/r4700Heavy/.test(src('sfx-mix-r993.js')),'J9 센 베기의 믹스 자리');});
(async()=>{for(const j of jobs)await j();console.log(`R4700 ${n-bad}/${n}`);process.exit(bad?1:0);})();
