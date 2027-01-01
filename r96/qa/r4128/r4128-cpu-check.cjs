'use strict';
// R4128 칼이 몸에 닿는 무게 · R4129 적의 예고 소리 · R4130 회복음 몰림 — CPU 검사. 귀로 듣는 검증이 아니다.
//  F 파일  M 재질과 무게(타격음에 몸통을 섞기)  T 예고와 휘두름  H 회복음  X 믹스 자리  J 빌드 연결
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),NAME='strike-weight-r4128.js';let n=0,bad=0;const jobs=[];
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(d===undefined?'':' '+JSON.stringify(d)));};
const T=(name,f)=>jobs.push(async()=>{try{await f();}catch(e){ok(false,name+' 실행 오류: '+String(e.stack).slice(0,260));}});
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},src=f=>rd(path.join(R,'client-source',f)),html=rd(path.join(R,'runtime-text/index.html'));
const D=path.join(R,'runtime-text/assets/r4128/sfx');let F={};try{F=JSON.parse(rd(path.join(D,'index.json'))).files;}catch(_){}
const MATS=['flesh','metal','stone','wood','glass','shade'],TYPES=['blade','beast','shade','doom','shot'],RISES=[.4,.7,1.1,1.6];
const buf=(sec,f,sr=8000,ch=1)=>{const len=Math.round(sec*sr),d=Array.from({length:ch},()=>Float32Array.from({length:len},(_,i)=>f(i/sr)));return{numberOfChannels:ch,length:len,sampleRate:sr,duration:len/sr,getChannelData:c=>d[c]};};
const band=(b,lo,hi)=>{const x=b.getChannelData(0),sr=b.sampleRate,N=Math.min(x.length,1200);let s=0;for(let f=lo;f<hi;f+=20){let re=0,im=0;for(let i=0;i<N;i++){re+=x[i]*Math.cos(6.283185*f*i/sr);im+=x[i]*Math.sin(6.283185*f*i/sr);}s+=re*re+im*im;}return s;};

function world(ls={},o={}){const load=[];const W={console,Math,Number,JSON,Object,Array,Map,Set,WeakMap,WeakSet,Float32Array,Promise,String,Boolean,Error,Date,isFinite,queueMicrotask,performance:{now:()=>W.time*1000},localStorage:{getItem:k=>k in ls?ls[k]:null,setItem(){}},document:{readyState:'loading',hidden:false,addEventListener(){}},
  setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,addEventListener:(k,f)=>{if(k==='load')load.push(f);},time:100,started:true,modal:null,loading:false,room:{id:'dist00',enemies:[],engaged:true},player:{x:0,y:0,hp:50,maxHp:100,hero:'hwando',combo:1},maxHP:()=>100,settings:{sound:true,volume:.7},audioUnlocked:true,soundProfiles:{},register(){},setupAudio(){},heard:[],asked:[]};
 W.audioContext={createBuffer:(c,l,sr)=>buf(l/sr,()=>0,sr,c)};
 W.HIT=buf(.3,t=>.4*Math.sin(6.283*1500*t)*Math.exp(-t*20));
 W.audioBuffer=async p=>{W.asked.push(p);if(o.lost&&/r4128/.test(p))return null;if(/r4128\/sfx\/body-(\w+)-([lh])/.test(p))return buf(o.tiny?.004:.25,t=>.5*Math.sin(6.283*(RegExp.$1==='metal'?320:240)*t)*Math.exp(-t*12),o.sr||8000,o.ch||1);return W.HIT;};
 W.sound=(k)=>{W.heard.push([+(W.time-100).toFixed(3),k]);return Promise.resolve();};
 W.hitEnemy=(e,v)=>{if(!(e?.hp>0))return false;e.hp-=v;const p='assets/r785/sfx/'+(e.hp<=0?'kill-1':W.big?'hitbig-hwando-1':'hit-hwando-1')+'.ogg';if(!W.held)W.got=W.audioBuffer(p);if(W.inHit)W.out=W.inHit();return true;};
 W.tick=dt=>{W.time+=dt;for(const e of W.room.enemies){if(!e)continue;if(e.attack){e.attack.elapsed+=dt;if(e.attack.elapsed>=e.attack.castWindup150+.5)e.attack=null;}if(e.rangedWindup>0)e.rangedWindup=Math.max(0,e.rangedWindup-dt);}W.inTick?.();};
 W.window=W;vm.createContext(W);const s=src(NAME);if(s)vm.runInContext(s,W,{filename:NAME});W.document.readyState='complete';load.forEach(f=>f());W.setupAudio();
 W.go=(s,dt=1/60)=>{for(let i=0;i<Math.round(s/dt);i++)W.tick(dt);};W.tells=()=>W.heard.filter(h=>/^r4128Tell/.test(h[1]));W.swings=()=>W.heard.filter(h=>/^r4128Swing/.test(h[1]));W.A=W.__STORYWORLD_STRIKE_WEIGHT_R4128__;return W;}
let id=0;const mob=(name,x=2,y=0,q={})=>({id:'m'+(++id),name,hp:99,maxHp:99,x,y,spawnState:'active',...q}),atk=(W=.8)=>({id:++id,elapsed:0,committed:false,castWindup150:W});

T('F',()=>{const k=Object.keys(F);ok(k.length>=44,'F1 파일 목록',k.length);
 ok(k.length>0&&k.every(x=>{const f=path.join(D,x+'.ogg');return fs.existsSync(f)&&crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')===F[x].sha256&&fs.statSync(f).size<40000;}),'F2 파일과 해시가 맞는다');
 ok(k.length>0&&k.every(x=>F[x].clipped===0&&F[x].source&&F[x].origin),'F3 잘린 표본이 없고 출처가 모두 적혀 있다');
 ok(k.length>0&&k.every(x=>F[x].lowShare150<=.08),'F4 스피커가 울리는 낮은 데(150Hz 아래)는 8% 이하',k.filter(x=>F[x].lowShare150>.08));
 ok(k.length>0&&k.every(x=>F[x].harshShare2to5k<=.35),'F5 귀를 찌르는 데(2~5kHz)는 35% 이하',k.filter(x=>F[x].harshShare2to5k>.35));
 for(const m of MATS){const h=['h1','h2'].map(v=>F[`body-${m}-${v}`]?.body150to400??0);ok(Math.min(...h)>=(m==='glass'?.35:.5),'F6 무거운 몸통은 150~400Hz 가 주인공: '+m,h);const l=F[`body-${m}-l1`]?.duration,g=F[`body-${m}-h1`]?.duration;ok(l>0&&g>l,'F7 센 한 방이 더 길다: '+m,[l,g]);}
 for(const t of TYPES)for(let i=0;i<4;i++){const f=F[`tell-${t}-${i+1}`];ok(!!f&&Math.abs(f.peakAt-RISES[i])<=.09&&f.firstThirdDb<=-9,'F8 예고음은 차오르다가 때리는 순간에 꼭대기: '+t+' '+RISES[i],f&&[f.peakAt,f.firstThirdDb]);ok(!!f&&f.firstThirdDb>=-17,'F9 그래도 앞 3분의 1부터 들려서 피할 틈이 있다: '+t+' '+RISES[i],f&&f.firstThirdDb);}});

T('M',async()=>{let w=world();const A=w.A;ok(!!A,'M0 겹이 있다');const mt=A.pure.materialOf;
 for(const[name,m]of[['피냄새 추적자','flesh'],['분노의 사냥개','flesh'],['거미줄에 묶인 수호병','metal'],['전극기계수호기사','metal'],['검은기둥 가고일 수호자','stone'],['유리 망령','glass'],['빗속 횡단보도의 기억 잔향','shade'],['뿌리 추적자','wood']])ok(mt({name})===m,'M1 몸의 재질: '+name,mt({name}));
 ok(mt({})==='flesh'&&mt(null)==='flesh'&&mt({name:7})==='flesh','M2 이름이 없어도 멈추지 않는다');
 w.__STORYWORLD_BOSS_IMPACT_R2950__={pure:{matOf:n=>/문지기/.test(n)?'bark':'ember',known:()=>true}};ok(mt({name:'뿌리의 문지기',boss:true})==='wood'&&mt({name:'발록',boss:true})==='stone','M3 보스는 타격 그림과 같은 재질표를 쓴다');
 const ratio=b=>band(b,160,400)/band(b,1200,1800);const plain=ratio(w.HIT);w=world();const e=mob('피냄새 추적자');w.hitEnemy(e,1);let b=await w.got;ok(ratio(b)>plain*20,'M4 맞은 순간의 소리에 묵직한 몸통이 섞인다',[+plain.toFixed(4),+ratio(b).toFixed(2)]);
 ok(band(b,1200,1800)>band(w.HIT,1200,1800)*.1,'M5 무기 고유의 소리도 남는다');ok(b.getChannelData(0).every(v=>Number.isFinite(v)&&Math.abs(v)<=.9),'M6 넘치거나 깨진 값이 없다');
 const light=ratio(b);w.big=true;w.hitEnemy(e,1);ok(w.asked.some(p=>/body-flesh-h/.test(p)),'M7 기술로 때리면 센 몸통');w.big=false;w.player.combo=3;w.asked.length=0;w.hitEnemy(e,1);ok(w.asked.some(p=>/body-flesh-h/.test(p)),'M8 세 번째 이어 베기도 센 몸통');w.player.combo=1;w.asked.length=0;w.hitEnemy(mob('피냄새 추적자',2,0,{hp:1}),5);ok(w.asked.some(p=>/body-flesh-h/.test(p)),'M9 쓰러뜨리는 한 방도 센 몸통');
 w.asked.length=0;w.hitEnemy(mob('거미줄에 묶인 수호병'),1);ok(w.asked.some(p=>/body-metal-l/.test(p)),'M10 갑옷은 쇠 몸통');const heard=w.heard.length;ok(heard===0,'M11 소리 자리를 더 쓰지 않는다(따로 내지 않고 섞는다)',heard);
 w.asked.length=0;const raw=await w.audioBuffer('assets/r785/sfx/hit-hwando-1.ogg');ok(raw===w.HIT&&w.asked.length===1,'M12 때린 몹이 없으면(미리 받기) 원래 소리 그대로');const other=(w.hitEnemy(e,1),await w.audioBuffer('assets/r546/sfx/atk-hwando-1.ogg'));ok(other===w.HIT,'M13 다른 소리에는 섞지 않는다');
 w=world({}, {lost:true});w.hitEnemy(mob('피냄새 추적자'),1);ok(await w.got===w.HIT,'M14 몸통 파일을 못 받으면 원래 소리로 난다');
 w=world({}, {sr:4000,ch:2});w.hitEnemy(mob('피냄새 추적자'),1);b=await w.got;ok(b.numberOfChannels>=1&&ratio(b)>plain*5&&b.sampleRate===8000,'M15 표본률과 채널이 달라도 섞인다');
 w=world({}, {tiny:true});w.hitEnemy(mob('피냄새 추적자'),1);b=await w.got;ok(b.getChannelData(0).every(Number.isFinite),'M16 아주 짧은 파일도 괜찮다');
 w=world();for(let i=0;i<200;i++){w.big=i%2;w.hitEnemy(mob(['피냄새 추적자','유리 망령','뿌리 추적자','거미줄에 묶인 수호병'][i%4]),1);await w.got;}ok(w.A.inspect().cached<=40,'M17 섞어 둔 소리는 40개까지만 기억한다',w.A.inspect().cached);
 w=world({'storyworld.r4128.weight':'off'});w.hitEnemy(mob('피냄새 추적자'),1);ok(await w.got===w.HIT,'M18 끄면 예전 소리');});

T('T',()=>{const one=(name,W,q={},ls)=>{const w=world(ls),e=mob(name,2,0,q);w.room.enemies=[e];w.go(.1);const t0=w.time-100;e.attack=atk(W);w.go(W+.4);return{w,e,t0,hit:t0+W};};
 for(const W of[.5,.82,1.3,1.944]){const r=one('피냄새 추적자',W),t=r.w.tells();ok(t.length===1,'T1 준비 '+W+'초 공격에 예고가 한 번 난다',t);const rise=t[0]&&RISES[+t[0][1].slice(-1)-1];ok(rise>0&&Math.abs(t[0][0]+rise-r.hit)<=.035,'T2 꼭대기가 때리는 순간과 맞는다(차이 0.035초 안): '+W,t[0]&&+(t[0][0]+rise-r.hit).toFixed(3));
  const s=r.w.swings();ok(s.length===1&&Math.abs(s[0][0]-r.hit)<=.035,'T3 때리는 순간에 휘두르는 소리: '+W,s);}
 ok(one('피냄새 추적자',.25).w.tells().length===0,'T4 준비가 너무 짧은 공격은 예고하지 않는다');
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e];e.attack=atk(.8);w.go(.5);e.attack=null;w.go(1);ok(w.tells().length===1&&w.swings().length===0,'T5 끊긴 공격은 휘두르는 소리를 내지 않는다');}
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e];e.attack=atk(.8);w.go(.6);e.hp=0;w.go(1);ok(w.swings().length===0,'T6 준비하다 쓰러진 적도 마찬가지');}
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e];e.attack={...atk(1.1),r286Fake:true};w.go(1.5);const g=mob('피냄새 추적자');g.attack={...atk(1.1),storyWorldPose5:true};w.room.enemies=[g];w.go(1.5);ok(w.tells().length===0,'T7 시늉과 이야기 자세는 예고하지 않는다');}
 {const w=world();w.room.enemies=Array.from({length:24},(_,i)=>mob('피냄새 추적자',1+i%5,i%4));for(const e of w.room.enemies)e.attack=atk(.5);w.go(1);ok(w.tells().length===0,'T8 떼로 몰릴 때 가벼운 공격은 예고하지 않는다',w.tells().length);
  for(let k=0;k<6;k++){w.room.enemies.forEach((e,i)=>{e.attack=atk(.7+.05*i);});w.go(1.5);}const t=w.tells().map(x=>x[0]);let most=0;for(const a of t)most=Math.max(most,t.filter(b=>b>=a&&b<a+3).length);ok(t.length>0&&most<=4,'T9 큰 공격이 몰려도 3초에 네 번까지',most);ok(t.every((a,i)=>!i||a-t[i-1]>=.4),'T10 예고끼리 겹치지 않게 띄운다');}
 ok(one('피냄새 추적자',1.1,{x:20}).w.tells().length===0,'T11 멀리 있는 적은 예고하지 않는다');
 {const r=one('뿌리의 문지기',1.944,{boss:true});ok(/^r4128Tell_doom_/.test(r.w.tells()[0]?.[1]||''),'T12 보스는 보스 예고음',r.w.tells());}
 ok(/_blade_/.test(one('거미줄에 묶인 수호병',.8).w.tells()[0]?.[1]||'')&&/_beast_/.test(one('분노의 사냥개',.8).w.tells()[0]?.[1]||'')&&/_shade_/.test(one('유리 망령',.8).w.tells()[0]?.[1]||''),'T13 쇠와 짐승과 그림자의 예고가 다르다');
 {const w=world(),e=mob('검은기둥 주문사',6);w.room.enemies=[e];e.rangedWindup=.9;w.go(1.2);const t=w.tells();ok(t.length===1&&/_shot_/.test(t[0][1])&&w.swings().length===0,'T14 멀리서 쏘는 공격은 모으는 소리',t);}
 {const w=world(),e=mob('피냄새 추적자');e.attack={...atk(1.6),elapsed:1.0};w.room.enemies=[e];w.go(1);const t=w.tells(),rise=t[0]&&RISES[+t[0][1].slice(-1)-1];ok(t.length===1&&Math.abs(t[0][0]+rise-.6)<=.035,'T15 도중에 눈에 띈 공격도 때리는 순간에 맞춘다',t);}
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e];w.modal='x';e.attack=atk(.8);w.go(1.2);ok(w.heard.length===0,'T16 창이 열려 있으면 조용하다');w.modal=null;w.settings.sound=false;e.attack=atk(.8);w.go(1.2);ok(w.heard.length===0,'T17 소리를 껐으면 조용하다');}
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e,null,{},mob('피냄새 추적자',NaN)];e.attack={id:1,elapsed:NaN};w.go(.3);e.attack={id:2,elapsed:0};w.go(.3);ok(w.A.inspect().stats.errors===0,'T18 값이 빠진 적이 섞여도 멈추지 않는다',w.A.inspect().lastError);}
 {const w=world(),e=mob('소환수',2,0,{summon:true});w.room.enemies=[e];e.attack=atk(1.1);w.go(1.5);ok(w.tells().length===0,'T19 내 편은 예고하지 않는다');}
 ok(one('피냄새 추적자',.8,{},{'storyworld.r4128.weight':'off'}).w.heard.length===0,'T20 끄면 예고도 없다');
 {const w=world(),e=mob('피냄새 추적자');w.room.enemies=[e];for(let i=0;i<5;i++){e.attack=atk(.8);w.go(1.4);}ok(w.tells().length===5&&w.swings().length===5,'T21 이어지는 공격마다 다시 난다',[w.tells().length,w.swings().length]);}});

T('H',()=>{const w=world();w.inTick=()=>{w.player.hp=Math.min(100,w.player.hp+.12);w.sound('swHeal');};w.player.hp=20;w.go(4);const few=w.heard.filter(h=>h[1]==='swHeal').length;ok(few<=2,'H1 조금씩 차오르는 회복은 4초에 두 번까지만 울린다(전에는 틱마다 불렀다)',few);ok(few>=1,'H2 그래도 아예 조용하지는 않다',few);
 const v=world();v.player.hp=30;v.go(.1);v.inTick=()=>{};v.player.hp+=20;v.sound('swHeal');ok(v.heard.some(h=>h[1]==='swHeal'),'H3 한 번에 크게 회복하면 바로 울린다');v.go(.1);v.player.hp+=20;v.sound('swHeal');ok(v.heard.filter(h=>h[1]==='swHeal').length===2,'H4 큰 회복은 잇달아도 울린다');
 v.sound('hurt');ok(v.heard.some(h=>h[1]==='hurt'),'H5 다른 소리는 그대로 지나간다');});

// R4131 싸움 중 회복음 · 문지기의 둔한 팔 · 잇달아 벤 둘째 칼
T('R',()=>{const w=world(),e=mob('뿌리의 문지기',2,0,{hp:9e9});w.room.enemies=[e];w.player.hp=20;for(let i=0;i<30;i++){w.hitEnemy(e,5);w.player.hp+=.9;w.sound('swHeal');w.go(.35);}const h=()=>w.heard.filter(x=>x[1]==='swHeal').length;ok(h()===0,'R1 벨 때마다 조금씩 차는 체력에는 울리지 않는다',h());
 w.hitEnemy(e,5);w.player.hp+=15;w.sound('swHeal');ok(h()===1,'R2 싸우는 중이라도 한 번에 크게 차면 울린다',h());w.go(4);w.player.hp-=30;w.go(.1);for(let i=0;i<60;i++){w.player.hp+=.3;w.sound('swHeal');w.go(.05);}ok(h()>=2,'R3 싸움이 끝난 뒤 차오르면 다시 울린다',h());
 const tap=(gap,o={})=>{const v=world({},{});const m=mob('피냄새 추적자',2,0,{hp:9e9});v.room.enemies=o.many?Array.from({length:12},()=>mob('피냄새 추적자',2,1)):[m];return{v,m};};/* held = 쾌적 계층의 간격(.18초)에 걸려 적중음이 나지 않은 칼 */
 {const {v,m}=tap(.1);v.hitEnemy(m,1);v.go(.1);v.held=true;v.hitEnemy(m,1);const t=v.heard.filter(x=>x[1]==='r4131Tap');ok(t.length===1,'R4 .1초 뒤 둘째 칼도 짧은 소리가 난다(적중음은 간격에 걸림)',t);v.go(.1);v.held=false;v.hitEnemy(m,1);ok(v.heard.filter(x=>x[1]==='r4131Tap').length===1,'R5 적중음이 난 칼에는 겹치지 않는다');}
 {const {v,m}=tap(.1);v.hitEnemy(m,1);v.held=true;v.hitEnemy(m,1);v.go(.02);v.hitEnemy(m,1);ok(v.heard.filter(x=>x[1]==='r4131Tap').length===0,'R6 한 번에 여러 번 셈하는 피해에는 나지 않는다');}
 {const {v,m}=tap(.1);v.hitEnemy(m,1);v.go(.4);/* 한 칼이 덤 피해를 안에서 다시 부르는 경우 */const inner=v.audioBuffer;let once=true;v.audioBuffer=function(p){const r=inner.call(this,p);if(once){once=false;v.held=true;v.hitEnemy(m,1);v.held=false;}return r;};v.hitEnemy(m,1);ok(v.heard.filter(x=>x[1]==='r4131Tap').length===0,'R13 적중음이 난 칼에 딸린 덤 피해에는 나지 않는다');}
 {const {v}=tap(.1,{many:true});const m=v.room.enemies[0];v.hitEnemy(m,1);v.held=true;v.go(.1);v.hitEnemy(m,1);ok(v.heard.filter(x=>x[1]==='r4131Tap').length===0,'R7 떼로 몰린 싸움에는 더하지 않는다');}
 {const v=world(),m=mob('피냄새 추적자',2,0,{hp:0});v.held=true;v.go(1);v.hitEnemy(m,1);v.hitEnemy(null,1);ok(v.heard.length===0,'R8 쓰러진 적이나 빈 값에는 나지 않는다');}
 const M=world();vm.runInContext(src('sfx-mix-r993.js'),M);const c=k=>M.__STORYWORLD_SFX_MIX_R993__.category(k);for(const m of['wood','flesh','metal','stone']){const k='r4131Blow_'+m;ok(M.soundProfiles[k]?.length===2&&c(k)?.prio>=7&&c(k)?.cat==='보스','R9 보스가 치는 둔한 소리: '+k,c(k)?.target);for(const i of[1,2]){const f=F[`blow-${m}-${i}`];ok(!!f&&f.lowShare150<=.08&&f.body150to400>=.5&&f.harshShare2to5k<=.05,'R10 칼 소리와 헷갈리지 않게 낮고 둔하다: '+m+i,f&&[f.lowShare150,f.body150to400,f.harshShare2to5k]);}}
 ok(c('r4131Tap')?.target<c('r785Hit_hwando').target&&M.soundProfiles.r4131Tap?.length>=2,'R11 둘째 칼 소리는 첫 칼보다 작다',c('r4131Tap')?.target);ok(/\^r4131/.test(html),'R12 둘째 칼 소리는 첫 칼의 간격에 막히지 않는다');});

// ── 보스 고유 기술의 예고(R4132) ──
T('Z',()=>{const boss=()=>mob('지옥문 파수악마 우두머리',4,0,{boss:true,hp:9e9}),run=(leads,o,q={})=>{const w=world(),e=boss();w.room.enemies=[e,...(q.more||[])];w.go(.2);w.heard.length=0;const t0=w.time;w.A.cast?.(e,leads,o);if(q.after)q.after(w,e);w.go(q.s||4);return{w,e,H:w.heard.map(([t,k])=>[+(t-(t0-100)).toFixed(3),k])};},of=(H,re)=>H.filter(x=>re.test(x[1])),TL=/^r4128Tell_doom_(\d)/,LAND=/^r4131Blow_/,RS=[.4,.7,1.1,1.6];
 let {H}=run([.85]);const t=of(H,TL);ok(t.length===1,'Z1 고유 기술에 예고음이 한 번 난다',H);ok(t.length===1&&Math.abs(t[0][0]+RS[TL.exec(t[0][1])[1]-1]-.85)<=.04,'Z2 예고음의 꼭대기가 닿는 순간에 온다',t);
 const l=of(H,LAND);ok(l.length===1&&Math.abs(l[0][0]-.85)<=.04,'Z3 닿는 순간에 둔한 소리가 난다',l);
 H=run([.9,1.3],{scene:true}).H;ok(of(H,TL).length===1&&of(H,LAND).length===0,'Z4 제 소리가 있는 장면 공격에는 예고음만',H);
 H=run(Array.from({length:27},(_,i)=>.8+i*.05)).H;const m=of(H,LAND);ok(of(H,TL).length===1&&m.length>=2&&m.length<=3&&m.every((x,i)=>!i||x[0]-m[i-1][0]>=.29),'Z5 스물일곱 곳에 솟아도 닿는 소리는 셋까지, .3초 넘게 띄운다',m);
 H=run([.85],undefined,{after:(w,e)=>{w.go(.5);e.hp=0;}}).H;ok(of(H,LAND).length===0,'Z6 보스가 쓰러지면 닿는 소리는 나지 않는다',H);
 H=run([.85],undefined,{after:(w)=>{w.go(.05);w.room={id:'dist01',enemies:[]};}}).H;ok(H.length===0,'Z7 다른 방으로 넘어가면 나지 않는다',H);
 H=run([.05]).H;ok(of(H,TL).length===0&&of(H,LAND).length===1,'Z8 피할 틈이 없으면 예고 없이 닿는 소리만',H);
 let threw=null;try{for(const b of[[],null,undefined,[NaN],['x'],[-1],[Infinity]])run(b,undefined,{s:.5});const w=world();w.A.cast(null,[.8]);w.A.cast({},[.8]);w.go(1);}catch(e){threw=String(e);}ok(threw===null,'Z9 빈 값이나 이상한 값에도 멈추지 않는다',threw);
 H=run([NaN,.8,-2,.8]).H;ok(of(H,TL).length===1&&of(H,LAND).length===1,'Z10 이상한 값만 버리고 나머지는 낸다',H);
 {const w=world({'storyworld.r4128.weight':'off'}),e=boss();w.room.enemies=[e];w.A?.cast?.(e,[.85]);w.go(2);ok(w.heard.length===0,'Z11 끄면 나지 않는다',w.heard);}
 {const w=world(),e=boss();w.room.enemies=[e];w.go(.2);w.heard.length=0;for(let i=0;i<40;i++)w.A.cast?.(e,[.85]);w.go(3);ok(w.heard.filter(h=>TL.test(h[1])).length<=4,'Z12 잇달아 불러도 3초에 넷까지',w.heard.length);}
 for(const none of[undefined,[]]){const w=world(),e=boss();w.room.enemies=[e];w.go(.2);w.heard.length=0;for(const k of Object.keys(w.soundProfiles))if(/^r4131Blow_/.test(k))w.soundProfiles[k]=none;w.A.cast?.(e,[.85]);w.go(2);ok(of(w.heard,LAND).length===0&&of(w.heard,TL).length===1,'Z16 소리 줄이 없으면 부르지 않는다('+(none?'빈 줄':'없음')+')',w.heard);}
 ok(/STRIKE_WEIGHT_R4128__\?\.cast\?\./.test(src('boss-identity-r1346.js')),'Z13 고유 기술(R1346)이 부른다');ok(/STRIKE_WEIGHT_R4128__\?\.cast\?\./.test(src('boss-scene-attacks-r3050.js')),'Z14 장면 공격(R3050)이 부른다');
 {const w=world(),e=boss();w.room.enemies=[e];w.hazards=[];w.effects=[];const seenCast=[];const g=w.__STORYWORLD_STRIKE_WEIGHT_R4128__;w.__STORYWORLD_STRIKE_WEIGHT_R4128__={...g,cast:(...a)=>{seenCast.push(a);}};w.drawEffect=()=>{};w.hurt=()=>true;w.blocked=()=>false;try{vm.runInContext(src('boss-identity-r1346.js'),w,{filename:'r1346'});const I=w.__STORYWORLD_BOSS_IDENTITY_R1346__;e.damage=20;const bad=[],lead={};for(const k of['dist00-boss','l305-boss','kair-great-03','l303-boss']){e.nativeId=k;seenCast.length=0;I.cast(e);const a=seenCast[0];if(!I.spec(e)?.sig||seenCast.length!==1||a[0]!==e||!(a[1].length>0)||!a[1].every(v=>v>=.2&&v<4))bad.push(k);else lead[k]=[a[1].length,+Math.min(...a[1]).toFixed(2)];}ok(bad.length===0,'Z15 실제 고유 기술 코드가 닿는 때를 넘긴다(네 가지 모양)',[bad,lead]);}catch(err){ok(false,'Z15 '+String(err.stack).slice(0,200));}}});

// ── 실제 파일 이름으로(R4131): 앞의 검사는 옛 이름(r785/sfx/hit-hwando-1)만 써서, 지금 칼 영웅이 내는 r1476 소리에 몸통이 안 붙는 것을 못 잡았다 ──
T('V',async()=>{const L=d=>fs.readdirSync(path.join(ROOT,'r96/runtime-text/assets',d,'sfx')).filter(f=>/^(rain-)?(bow)?hit(big)?-/.test(f)).map(f=>`assets/${d}/sfx/${f}`);
 const table=world();for(const n of['combat-sfx-r785.js','rain-hit-r1276.js','hero-sfx-r1476.js'])try{vm.runInContext(src(n),table);}catch(_){}try{table.setupAudio();}catch(_){}
 const now=[];for(const h of['hwando','slayer'])for(const k of['r785Hit_','r785HitBig_'])for(const r of table.soundProfiles[k+h]||[])now.push(r.path);ok(now.length>=8&&now.every(p=>/r1476\/sfx\/hit/.test(p)),'V1 환도와 슬레이어의 지금 적중음 표를 그대로 읽었다',now.length);
 const play=async(...ps)=>{const w=world(),m=mob('피냄새 추적자',2,0,{hp:9e9});w.room.enemies=[m];w.go(1);w.hitEnemy(m,1);w.go(.2);w.asked.length=0;w.heard.length=0;w.held=true;w.inHit=()=>ps.map(p=>w.audioBuffer(p));w.hitEnemy(m,1);w.got=await Promise.all(w.out||[]);w.go(.1);return w;};
 const body=w=>w.asked.filter(p=>/r4128\/sfx\/body-/.test(p)).length,taps=w=>w.heard.filter(x=>x[1]==='r4131Tap').length;
 let bad=[];for(const p of new Set(now))if(body(await play(p))!==1)bad.push(p);ok(bad.length===0,'V2 칼 영웅이 실제로 내는 적중음마다 몸통이 섞인다',bad);
 const keep=[...L('r1276'),...L('r1476').filter(p=>/bowhit/.test(p))];bad=[];for(const p of keep){const w=await play(p);if(body(w)!==0||taps(w)!==0)bad.push(p);}ok(keep.length>50&&bad.length===0,'V3 사용자가 고른 빗방울·화살 적중음은 그대로 두고, 난 것으로 쳐서 짧은 소리를 겹치지 않는다',bad.slice(0,3));
 let w=await play('assets/r1476/sfx/hit-1.ogg','assets/r955/sfx/hit-spider-1.ogg');ok(body(w)===1,'V4 한 칼에 무기 소리와 몹 소리가 함께 나도 몸통은 한 번',body(w));
 w=await play('assets/r1276/sfx/rain-hit-neon-1.ogg','assets/r955/sfx/hit-spider-1.ogg');ok(body(w)===1,'V5 빗방울 영웅은 몹 소리에 몸통이 붙는다(지난 판 그대로)',body(w));
 w=await play('assets/r1476/sfx/hit-1.ogg');{const n0=w.A.inspect().stats.layered;w.hitEnemy(w.room.enemies[0],1);const d=w.A.inspect().stats.layered-n0;ok(d===1,'V6 다음 칼에는 다시 붙는다(섞어 둔 것을 다시 쓴다)',d);}
 w=await play('assets/r1476/sfx/heavy-1.ogg');ok(body(w)===0,'V7 휘두르는 소리에는 붙지 않는다');});
T('X',()=>{const w=world();vm.runInContext(src('sfx-mix-r993.js'),w);const M=w.__STORYWORLD_SFX_MIX_R993__,c=k=>M.category(k);
 ok(TYPES.every(t=>[1,2,3,4].every(i=>{const x=c(`r4128Tell_${t}_${i}`);return x&&x.prio>=7&&x.inPrio>=7&&x.rateVar<=.012;})),'X1 예고음은 붐벼도 들어오고, 길이가 흔들리지 않는다',c('r4128Tell_doom_1'));
 ok(c('r4128Tell_blade_1')?.target>=-38&&c('r4128Tell_blade_1')?.target<=-34&&c('r4128Tell_blade_1').target>=c('r546Atk_hwando').target,'X2 예고음이 영웅의 휘두름에 묻히지 않는다');
 ok(c('r4128Tell_doom_1')?.target<=c('hurt').target+2,'X3 그래도 영웅이 맞는 소리보다 많이 크지는 않다');ok(c('r785HitBig_hwando')?.target>c('r785Hit_hwando').target&&c('r785Kill')?.target>c('r785Hit_hwando').target,'X4 센 한 방이 보통보다 크다',[c('r785Hit_hwando').target,c('r785HitBig_hwando')?.target]);
 {/* 예고가 나는 동안 영웅의 휘두름과 타격음은 물러난다 */const par=v=>{const E=[[0,v]];return{E,get value(){return v;},set value(x){v=x;E.push([-1,x]);},setValueAtTime(x,t){E.push([t,x]);},linearRampToValueAtTime(x,t){E.push([t,x]);},cancelScheduledValues(){}};};
  const w=world(),ac={currentTime:10};ac.createGain=()=>({gain:par(1),connect(){},disconnect(){}});w.sfxLive=[];w.Date=Date;function AudioBufferSourceNode(){}AudioBufferSourceNode.prototype.start=function(){};w.AudioBufferSourceNode=AudioBufferSourceNode;w.document.readyState='complete';vm.runInContext(src('sfx-mix-r993.js'),w);
  const go=(kind,sec)=>{const s=new AudioBufferSourceNode();Object.assign(s,{context:ac,buffer:buf(sec,t=>.3*Math.sin(6.283*700*t)),playbackRate:{value:1},connect(){},disconnect(){},addEventListener(){}});const v={kind,source:s,gain:ac.createGain(),priority:5};w.sfxLive.push(v);s.start();return v;},low=v=>{const E=v.r993.trim.gain.E,base=v.r993.lin;return 20*Math.log10(Math.min(...E.filter(e=>e[0]>=10).map(e=>e[1]),base)/base);};
  const a=go('r546Atk_hwando',.5),h=go('r785Hit_hwando',.3);ok(low(a)>-.1,'X8 예고가 없으면 휘두름은 그대로',low(a));go('r4128Tell_beast_2',.79);ok(low(a)<=-3&&low(h)<=-5,'X9 예고가 나면 울리던 소리가 물러난다',[+low(a).toFixed(1),+low(h).toFixed(1)]);ac.currentTime=10.5;const b=go('r546Atk_hwando',.5);ok(low(b)<=-3&&low(b)>=-7,'X10 예고 도중에 시작한 휘두름도 물러난다',+low(b).toFixed(1));ac.currentTime=11.2;const c2=go('r546Atk_hwando',.5);ok(Math.abs(low(c2))<.1,'X11 예고가 끝나면 제 크기로 돌아온다',+low(c2).toFixed(1));
  go('hurt',.5);const d=go('r546Atk_hwando',.5);ok(Math.abs(low(d))<.1,'X12 다른 큰 소리의 규칙은 예전 그대로(휘두름은 물러나지 않음)',+low(d).toFixed(1));}
 const P=w.soundProfiles;ok(TYPES.every(t=>[1,2,3,4].every(i=>P[`r4128Tell_${t}_${i}`]?.length))&&P.r4128Swing_l?.length===2&&P.r4128Swing_h?.length===2,'X5 소리 줄이 모두 등록된다');ok(Object.values(P).flat().filter(r=>/r4128/.test(r.path)).every(r=>fs.existsSync(path.join(R,'runtime-text',r.path))),'X6 부르는 파일이 모두 있다');
 ok(/\^r412\[348\]/.test(html),'X7 예고음의 간격이 보스 소리 간격과 섞이지 않는다');});

T('J',()=>{ok(html.includes(NAME),'J1 화면에 실린다');ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(NAME),'J2 공개판 검사 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('r4128-cpu-check.cjs'),'J3 자동 검사 목록');const m=rd(path.join(R,'runtime-manifest.json'))+rd(path.join(ROOT,'runtime-manifest.json'))+rd(path.join(ROOT,'runtime-inputs.json'))+rd(path.join(R,'runtime-inputs.json'));ok(m.includes(NAME)&&m.includes('r4128/sfx/tell-doom-4.ogg'),'J4 빌드 목록');ok(html.indexOf(NAME)>html.indexOf('mob-cry-r4127.js'),'J5 몹 울음 겹보다 뒤에 온다');});

(async()=>{for(const j of jobs)await j();console.log(`${bad?'FAIL':'PASS'} ${n-bad}/${n}`);process.exit(bad?1:0);})();
