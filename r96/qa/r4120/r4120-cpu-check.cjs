'use strict';
// R4120~R4126 소리 완성도 — CPU 검사(브라우저 없이, 가짜 오디오 마디). 귀로 듣는 검증이 아니다.
//  A 들이기 두 번 버그(R4120)  B 몹 고유 죽는 소리 우선  C 자리(좌우·거리)  D 이음(마디 연결·정리)  E 방 울림  F 음악·음성과의 균형  G 발소리  H 보스 국면·처치·발걸음  I 새 소리 파일  J 빌드 연결
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0,A2=null;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(d===undefined?'':' '+JSON.stringify(d)));};
const T=(name,f)=>{try{f();}catch(e){ok(false,name+' 실행 오류: '+String(e.message).slice(0,160));}};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},src=f=>rd(path.join(R,'client-source',f));
const NAME='sound-space-r4120.js',html=rd(path.join(R,'runtime-text/index.html'));
// ---- 가짜 오디오
function node(ac,type){const N={type,context:ac,out:[],gone:false,connect(d){this.out.push(d);return d;},disconnect(){this.out=[];this.gone=true;}};return N;}
const param=v=>({value:v,log:[],setValueAtTime(x,t){this.value=x;this.log.push(['set',x,t]);},linearRampToValueAtTime(x,t){this.log.push(['lin',x,t]);},setTargetAtTime(x,t,k){this.target=x;this.log.push(['tgt',x,t,k]);},cancelScheduledValues(){}});
function audio(extra={}){const ac={currentTime:0,sampleRate:48000,state:'running',made:{},destination:null};const mk=t=>{ac.made[t]=(ac.made[t]||0)+1;return node(ac,t);};
 ac.destination=mk('dest');ac.createGain=()=>Object.assign(mk('gain'),{gain:param(1)});ac.createStereoPanner=()=>Object.assign(mk('pan'),{pan:param(0)});ac.createConvolver=()=>Object.assign(mk('conv'),{buffer:null,normalize:true});
 ac.createBiquadFilter=()=>Object.assign(mk('bq'),{frequency:param(350),gain:param(0),Q:param(1)});ac.createDelay=()=>Object.assign(mk('delay'),{delayTime:param(0)});
 ac.createBuffer=(c,len,sr)=>{const d=Array.from({length:c},()=>new Float32Array(len));return{numberOfChannels:c,length:len,sampleRate:sr,duration:len/sr,getChannelData:i=>d[i],copyToChannel(a,i){d[i].set(a);}};};
 return Object.assign(ac,extra);}
function world(files,opt={}){const ls=opt.ls||{},listeners={},timers=[];const W={console,Math,Number,JSON,Object,Array,Map,Set,WeakMap,WeakSet,Float32Array,Float64Array,Promise,String,Boolean,Error,Date,isFinite,parseFloat,Infinity,NaN,queueMicrotask,
  performance:{now:()=>W.__t*1000},localStorage:{getItem:k=>k in ls?ls[k]:null,setItem(k,v){ls[k]=String(v);}},document:{readyState:'loading',hidden:false,addEventListener(){},getElementById:()=>null},
  setTimeout:(f,ms)=>{timers.push([f,ms||0]);return timers.length;},clearTimeout(){},setInterval:(f,ms)=>{(W.__iv||=[]).push(f);return 1;},addEventListener:(k,f)=>{(listeners[k]||=[]).push(f);},
  __t:100,time:100,started:true,modal:null,loading:false,zone:'dist00',room:{id:'dist00',enemies:[],engaged:true},player:{x:0,y:0,hp:100,hero:'hwando',level:3,moving:true},settings:{sound:true,volume:.7,music:true,bgm:.5,lowFx:false},cam:{x:0,y:0},TILE:32,zoom:1,W:1280,H:720,
  soundProfiles:{},sfxLive:[],soundSerial:{},audioUnlocked:true,voiceElement:null,register(){},liveEnemies:()=>W.room.enemies.filter(e=>e.hp>0),maxHP:()=>100,setupAudio(){},tick(dt){W.time+=dt;},tickEnemies(){},musicTick(){},
  hitEnemy(e){e.hp-=1;return true;},killEnemy(e){if(e.deadRecorded)return;e.deadRecorded=true;e.hp=0;},bossVolley(){},makeShot(){return null;},heard:[],...opt.g};
 W.project=(x,y)=>({x:(x-y-W.cam.x+W.cam.y)*W.TILE*W.zoom+W.W/2,y:(x+y-W.cam.x-W.cam.y)*W.TILE*.5*W.zoom+W.H*.52});
 W.sound=function(kind){W.heard.push(kind);return Promise.resolve();};W.window=W;W.globalThis=W;vm.createContext(W);for(const f of files){const s=src(f);if(!s)throw Error(f+' 없음');vm.runInContext(s,W,{filename:f});}
 W.__load=()=>{W.document.readyState='complete';for(const f of listeners.load||[])f();};W.__timers=()=>{for(const [f] of timers.splice(0).sort((a,b)=>a[1]-b[1]))f();}/* 브라우저처럼 짧은 것부터 */;return W;}
const SFX=['sfx-r541.js','combat-sfx-r785.js','combat-sfx-r788.js','combat-sfx-r789.js','combat-sfx-r954.js','combat-sfx-r955.js','combat-sfx-r967.js','sfx-mix-r993.js','sfx-punch-r1026.js','sfx-rules-r1049.js','sfx-r3290.js','hero-sfx-r1476.js'];
const mob=(name,o={})=>({name,hp:3,maxHp:3,x:2,y:0,spawnState:'active',...o});

// ── A. 게임이 실제로 읽는 순서대로 겹쳐 싣고, 다른 오버레이가 바깥을 감싼 뒤 다시 걸어도 한 번만 들인다
T('A',()=>{const w=world(SFX);w.__load();w.__timers();w.__timers();
 w.__t=200;w.heard.length=0;w.sound('r955Die_ghoul',true);ok(w.heard.includes('r955Die_ghoul'),'A1 몹 고유 죽는 소리가 안쪽까지 닿는다',w.heard);
 w.__t=201;w.heard.length=0;w.sound('r955Hit_ghoul');ok(w.heard.includes('r955Hit_ghoul'),'A2 몹 고유 맞는 소리가 안쪽까지 닿는다',w.heard);
 w.__t=202;w.heard.length=0;for(let i=0;i<20;i++){w.__t+=.005;w.sound('r955Die_ghoul',true);}ok(w.heard.length>=1&&w.heard.length<=2,'A3 0.1초에 20번 몰려도 죽는 소리는 1~2번만(간격 .07초 그대로)',w.heard.length);
 w.__t=204;w.heard.length=0;for(let i=0;i<6;i++){w.__t+=.01;w.sound('r785Kill');}ok(w.heard.length===3,'A4 적중음은 .12초에 3번까지(두 번 세면 1~2번)',w.heard.length);
 w.__t=206;w.heard.length=0;w.sound('r546Atk_hwando');ok(w.heard.length===1,'A5 영웅 타격음은 한 번 부르면 한 번');
 const w2=world(SFX);w2.__load();w2.__timers();const b=w2.sound;w2.sound=function(...a){if(a[0]==='boom')throw Error('x');return b.apply(this,a);};w2.document.readyState='complete';w2.__timers();w2.__t=300;w2.heard.length=0;try{w2.sound('boom');}catch(_){}w2.sound('r955Die_ghoul',true);ok(w2.heard.length===1,'A6 안쪽에서 오류가 난 뒤에도 다음 소리는 정상');});

// ── A2. 자리가 꽉 찼을 때: 엔진 재생 겹을 진짜로 돌려 본다
T('A2',()=>{const i=html.indexOf('/* SFX-only conditioning/mix.'),a=html.indexOf('(()=>{',i),b=html.indexOf('\n})();',a)+6,code=html.slice(a,b);const w=world([]);const ac=audio();ac.createBufferSource=()=>Object.assign(node(ac,'src'),{buffer:null,playbackRate:param(1),start(){},stop(){},addEventListener(){}});
 Object.assign(w,{audioContext:ac,masterGain:ac.createGain(),audioResumePending:null,layerKey:()=>'k',sfxCooldown:new Map(),audioStats:{played:0,throttled:0},HEROES:{hwando:{interval:.4}},finite:(v,d=0)=>Number.isFinite(v)?v:d,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),stopEffects(){},audioBuffer:async()=>w.__buf});w.__buf=ac.createBuffer(1,48000,48000);w.__buf.getChannelData(0).fill(.1);
 for(const k of ['r546Atk_hwando','r785Hit_hwando','r546Sp_hwando','swHeal','r788BDie_root','r544Hurt_hwando','r955Hit_ghoul'])w.soundProfiles[k]=[{path:k,gain:.5}];
 vm.runInContext(src('sfx-mix-r993.js'),w);vm.runInContext(code,w);const live=(k,p,stop)=>w.sfxLive.push({kind:k,priority:p,stopping:!!stop,source:ac.createBufferSource(),gain:ac.createGain()});
 A2=(async()=>{const go=async(k,fill)=>{w.__t+=5;w.time+=5;w.sfxLive.length=0;w.sfxCooldown.clear();fill();await w.sound(k,true);return w.sfxLive.some(v=>v.kind===k);};
  const busy=()=>{live('r546Sp_hwando',6);live('r546Atk_hwando',5);live('r546Atk_hwando',5);live('swHeal',5);};
  ok(await go('r788BDie_root',busy),'A7 영웅 소리로 꽉 찬 순간에도 보스가 쓰러지는 소리는 난다');ok(await go('r788BDie_root',()=>{busy();live('swHeal',5,true);}),'A8 걷히는 소리가 남아 있어도 난다');ok(await go('r544Hurt_hwando',()=>{busy();live('swHeal',5,true);}),'A9 영웅이 맞는 소리도 난다');
  ok(!(await go('r955Hit_ghoul',busy)),'A10 몹 소리는 영웅 소리를 밀어내지 못한다');await go('r788BDie_root',()=>{busy();live('swHeal',5,true);});ok(w.sfxLive.filter(v=>!v.stopping).length<=4,'A11 동시에 울리는 소리는 넷 그대로',w.sfxLive.filter(v=>!v.stopping).length);
  vm.runInContext(src(NAME),w);const none=()=>{};const pair=async(a,b)=>{await go(a,none);await w.sound(b,true);return w.sfxLive.some(v=>v.kind===a)&&w.sfxLive.some(v=>v.kind===b);};
  ok(await pair('r4124BossHeart','r4124BossSlam'),'A12 심장 소리와 땅울림이 같은 순간에 둘 다 난다');ok(await pair('r4124BossHeart','r4124BossFall'),'A13 심장 소리가 무너지는 소리를 막지 않는다');ok(await pair('r4123Step_stone','r4124BossStep'),'A14 영웅 발소리와 보스 발소리가 서로 막지 않는다');
  await go('r4124BossStep',busy);ok(!w.sfxLive.some(v=>v.kind==='r4124BossStep')&&!w.sfxLive.some(v=>v.stopping),'A15 자리가 꽉 차면 보스 발소리가 양보한다(기술·공격을 끊지 않음)');await go('r4123Step_stone',busy);ok(!w.sfxLive.some(v=>v.stopping),'A16 영웅 발소리도 양보한다');
  await go('r4124BossSlam',none);await w.sound('r4124BossSlam',true);ok(w.sfxLive.filter(v=>v.kind==='r4124BossSlam').length===1,'A17 같은 소리의 간격은 그대로 지킨다');})();});

// ── B. 처치 한 번에 뭉뚱그린 죽는 소리와 고유 소리가 자리를 다투지 않는다
T('B',()=>{const go=(e,ls)=>{const w=world(SFX,{ls});w.__load();w.__timers();w.__t=400;w.heard.length=0;w.killEnemy(e);return w.heard;};
 let h=go(mob('뿌리 추적자'));ok(h.includes('r955Die_ghoul')&&!h.includes('r541Death'),'B1 고유 소리가 있는 몹은 고유 소리만',h);
 h=go(mob('뿌리 추적자 우두머리'));ok(h.includes('r955Die_ghoul'),'B2 우두머리도 같은 계열',h);
 h=go(mob('이름 모를 무언가'));ok(h.includes('r541Death'),'B3 고유 소리가 없는 몹은 예전 죽는 소리',h);
 h=go(mob('뿌리 추적자'),{'storyworld.r955.sfx':'0'});ok(h.includes('r541Death'),'B4 고유 소리를 끄면 예전 죽는 소리로 돌아간다',h);
 h=go(mob('뿌리의 문지기',{boss:true}));ok(h.some(k=>/^r788BDie_/.test(k))&&!h.includes('r541Death'),'B5 보스는 보스 죽는 소리',h);});

// ── C~H 새 겹
const S=(o)=>{const w=world([...SFX,NAME],o);w.__load();w.__timers();return[w,w.__STORYWORLD_SOUND_SPACE_R4120__];};
const voice=(w,A,kind,spot,ac)=>{const g=ac.createGain(),bus=ac.createGain(),master=ac.master||=ac.createGain();/* 게임처럼 장치 하나에 마지막 마디 하나 */const to=A.join(g,bus,kind,spot,master);g.connect(to);return{g,bus,master,to};};
const reach=(from,to,seen=new Set())=>{if(from===to)return true;if(seen.has(from))return false;seen.add(from);return(from.out||[]).some(x=>reach(x,to,seen));};
const pans=(from,seen=new Set())=>{if(seen.has(from))return[];seen.add(from);return[...(from.type==='pan'?[from]:[]),...(from.out||[]).flatMap(x=>pans(x,seen))];};
T('C',()=>{const [w,A]=S();const P=A.pure;
 ok(P.pan(0)===0&&P.pan(5)>0&&P.pan(-5)<0&&Math.abs(P.pan(5)+P.pan(-5))<1e-9,'C1 가운데 0, 오른쪽 +, 왼쪽 −, 대칭');
 ok(P.pan(1e6)<=.75&&P.pan(1e6)>=.4&&P.pan(NaN)===0&&P.pan(Infinity)<=.75,'C2 한쪽 귀로 완전히 쏠리지 않고 이상한 값은 가운데',[P.pan(1e6),P.pan(NaN)]);
 let mono=true;for(let d=0;d<40;d+=.5)if(P.far(d+.5)>P.far(d)+1e-9)mono=false;ok(mono&&P.far(0)===0&&P.far(4)===0&&P.far(14)<=-6&&P.far(1e9)>=-16&&P.far(NaN)===0,'C3 멀수록 작아지고 가까우면 그대로, 바닥 있음',[P.far(4),P.far(8),P.far(14),P.far(1e9)]);
 const r=mob('뿌리 추적자',{x:6,y:0});w.at=null;A.at(r);let s=A.take('r955Atk_ghoul');ok(s&&s.pan>0,'C4 화면 오른쪽 몹의 소리는 오른쪽',s);ok(A.take('r955Atk_ghoul')===null,'C5 한 번 쓴 자리는 다음 소리에 새지 않는다');
 A.at(mob('뿌리 추적자',{x:0,y:6}));s=A.take('r955Atk_ghoul');ok(s&&s.pan<0,'C6 화면 왼쪽(세로축) 몹의 소리는 왼쪽',s);
 A.at(r);ok(A.take('r546Atk_hwando')===null&&A.take('r544Hurt_hwando')===null,'C7 영웅의 타격·피격음은 늘 가운데');
 w.at=null;let got=[];const base=w.sound;w.sound=function(k){got.push([k,A.take(k)]);return base.apply(this,arguments);};w.__t=500;w.killEnemy(mob('뿌리 추적자',{x:7,y:0}));ok(got.some(([k,s])=>/^r955Die_/.test(k)&&s&&s.pan>0),'C8 처치 소리는 쓰러진 자리에서',got);
 A.at({x:NaN,y:1});ok(A.take('r955Atk_ghoul')===null,'C9 자리가 이상하면 가운데');
 return Promise.resolve();});
T('D',()=>{const [w,A]=S();const ac=audio();w.audioContext=ac;
 const v=voice(w,A,'r955Atk_ghoul',{pan:.4,db:-3},ac);ok(reach(v.g,v.master)&&!reach(v.g,v.bus),'D1 새 길로 마지막까지 이어진다(두 번 나지 않음)');ok(pans(v.g).some(p=>Math.abs(p.pan.value-.4)<1e-6),'D2 좌우 자리가 걸린다');
 const h=voice(w,A,'r546Atk_hwando',null,ac);ok(reach(h.g,h.master)&&pans(h.g).length===0,'D3 영웅 소리는 좌우 마디 없이');
 const before=ac.made.conv||0;for(let i=0;i<30;i++)voice(w,A,'r955Hit_ghoul',{pan:.1,db:0},ac);ok((ac.made.conv||0)===before&&before<=1,'D4 울림 마디는 몇 번을 울려도 하나(렉 방지)',ac.made.conv);
 const a2=audio();delete a2.createStereoPanner;w.audioContext=a2;const o=voice(w,A,'r955Atk_ghoul',{pan:.4,db:-3},a2);ok(reach(o.g,o.master)||reach(o.g,o.bus),'D5 좌우 마디가 없는 브라우저에서도 소리는 난다');
 const [w3,A3]=S({ls:{'storyworld.r4120.space':'off'}});const a3=audio(),q=voice(w3,A3,'r955Atk_ghoul',{pan:.4,db:-3},a3);ok(q.to===q.bus&&A3.musicGain()===1,'D6 끄면 예전 길 그대로');
 const a4=audio();w.settings.lowFx=true;w.audioContext=a4;const l=voice(w,A,'r955Atk_ghoul',{pan:.4,db:-3},a4);ok(reach(l.g,l.master)&&!a4.made.conv,'D7 저사양에서는 울림을 만들지 않는다');w.settings.lowFx=false;
 const g=audio();g.createConvolver=()=>{throw Error('x');};w.audioContext=g;const e=voice(w,A,'r955Atk_ghoul',{pan:.4,db:-3},g);ok(reach(e.g,e.master),'D8 울림을 못 만들어도 소리는 난다');});
T('E',()=>{const [w,A]=S(),P=A.pure,sr=48000,ids=Object.keys(P.SPACES);ok(ids.length>=8,'E1 방 종류 여덟 이상',ids);
 const len={},hf={};for(const id of ids){const [L,Rr]=P.ir(sr,P.SPACES[id]);const sec=L.length/sr;let e=0,x=0,fin=true,head=0,tail=0;for(let i=0;i<L.length;i++){if(!Number.isFinite(L[i])||!Number.isFinite(Rr[i]))fin=false;const p=L[i]*L[i]+Rr[i]*Rr[i];e+=p;x+=L[i]*Rr[i];if(i<L.length/4)head+=p;if(i>L.length*.75)tail+=p;}
  len[id]=sec;ok(fin&&sec>.2&&sec<=1.8&&e>.05&&e<8&&tail<head*.05&&Math.abs(x)/e<.45,'E2 '+id+': 값 정상, 1.8초 이하, 사그라듦, 양쪽 귀가 다름',{sec:+sec.toFixed(2),e:+e.toFixed(2)});}
 ok(new Set(Object.values(len).map(v=>v.toFixed(2))).size>=5,'E3 방마다 울리는 길이가 다르다');
 const parts=['guard','ward','sins','control','moon','sand','castle','blue','cult','mirror','rest'];ok(parts.every(p=>P.SPACES[P.spaceOf(p,'in')]&&P.SPACES[P.spaceOf(p,'out')]),'E4 모든 부에 방 울림이 정해져 있다');
 ok(P.spaceOf('없는부','in')in P.SPACES&&P.spaceOf(null,null)in P.SPACES,'E5 모르는 곳도 기본 울림');
 ok(P.SPACES[P.spaceOf('guard','out')].wet<P.SPACES[P.spaceOf('guard','in')].wet,'E6 바깥은 안보다 덜 울린다');});
T('F',()=>{const [w,A]=S();const run=(s)=>{for(let i=0;i<s*10;i++){w.__t+=.1;w.time+=.1;A.step(.1);}};
 run(3);const calm=A.musicGain();ok(calm===1,'F1 조용할 때 음악은 그대로',calm);
 for(let i=0;i<30;i++){A.noteHit();run(.1);}const fight=A.musicGain();ok(fight<.86&&fight>=.6,'F2 싸우는 동안 음악이 조금 비켜선다',fight);
 run(8);ok(A.musicGain()>.98,'F3 싸움이 끝나면 돌아온다',A.musicGain());
 A.bossFell();run(.6);const dip=A.musicGain();ok(dip<=.45&&dip>=.2,'F4 보스가 쓰러지는 순간 음악이 가라앉는다',dip);run(9);ok(A.musicGain()>.98,'F5 다시 돌아온다',A.musicGain());
 ok(A.fxDb()>=4&&A.fxDb()<=9,'F6 효과음을 올린 폭 4~9dB',A.fxDb());w.voiceElement={paused:false,ended:false};run(1);ok(A.fxDb()<=A.pure.FX_DB-3,'F7 녹음 음성이 나오면 효과음이 비켜선다',A.fxDb());w.voiceElement=null;run(2);ok(Math.abs(A.fxDb()-A.pure.FX_DB)<.2,'F8 음성이 끝나면 돌아온다');
 run(9);let rec='x1';w.__STORYWORLD_VOICE_R381__={inspect:()=>({playing:rec})};run(1);ok(A.fxDb()<=A.pure.FX_DB-3,'F11 낭독 녹음(R381)이 나올 때도 효과음이 비켜선다',A.fxDb());const mg=A.musicGain();ok(mg<=.6&&mg>=.35,'F12 낭독 녹음이 나올 때 음악도 비켜선다(예전에는 그대로였다)',mg);rec=null;run(4);ok(Math.abs(A.fxDb()-A.pure.FX_DB)<.2&&A.musicGain()>.98,'F13 낭독이 끝나면 둘 다 돌아온다',[A.fxDb(),A.musicGain()]);
 const Q=w.__STORYWORLD_SFX_PUNCH_R1026__,V=(pk)=>{const ac=audio(),src=Object.assign(node(ac,'src'),{addEventListener(){},playbackRate:param(1)}),trim=ac.createGain(),v={kind:'r955Die_ghoul',priority:1,r993:{trim,lin:8}};Q.onVoice(v,src,M9.category('r955Die_ghoul'),0,{row:.45,role:.3,peakDb:pk,master:null});return Math.pow(10,pk/20)*.45*.3*trim.gain.value;},M9=w.__STORYWORLD_SFX_MIX_R993__;ok(V(-6)<=.28&&V(-6)>.15,'F10 처치 소리의 꼭대기가 균형을 올린 만큼 낮게 막힌다(튀는 소리 방지)',+V(-6).toFixed(2));
 ok(/__STORYWORLD_SOUND_SPACE_R4120__\?\.musicGain/.test(src('bgm-map-r308.js')),'F9 배경음악이 이 값을 읽는다');});
T('G',()=>{const [w,A]=S(),P=A.pure;w.__STORYWORLD_ENVIRONMENT_R81__={specs:{dist00:{family:'garden'},dist02:{family:'swamp'},ep1a08:{family:'clinical'},x1:{family:'domestic'},x2:{family:'cave'}}};
 ok(A.stepKind('ep1a08')==='r4123Step_stone'&&A.stepKind('dist02')==='r4123Step_mud'&&A.stepKind('x1')==='r4123Step_wood'&&A.stepKind('x2')==='r4123Step_gravel','G1 바닥마다 다른 발소리',['ep1a08','dist02','x1','x2'].map(z=>A.stepKind(z)));
 ok(/^r4123Step_/.test(A.stepKind('없는곳')),'G2 모르는 바닥도 발소리는 난다');const rows=k=>w.soundProfiles[k]||[];ok(['stone','mud','wood','gravel'].every(s=>rows('r4123Step_'+s).length===4),'G3 바닥마다 변주 넷');
 const M=w.__STORYWORLD_SFX_MIX_R993__;ok(['stone','mud','wood','gravel'].every(s=>M.category('r4123Step_'+s)?.sub==='step'),'G4 믹스 표에 발소리로 들어 있다');
 const walk=(near,on=true)=>{const [w,A]=S(on?{}:{ls:{'storyworld.r4120.space':'off'}});const R9=w.__STORYWORLD_SFX_RULES_R1049__;w.room.enemies=near?[mob('뿌리 추적자',{x:1,y:0})]:[];w.heard.length=0;let x=0;for(let i=0;i<60;i++){w.__t+=.1;x+=.4;w.player.x=x;if(near)w.room.enemies[0].x=x+1;R9.observe(w.__t);}return w.heard.filter(k=>/Step/.test(k));};
 const calm=walk(false),fight=walk(true);ok(calm.length>=10&&calm.length<=15,'G5 여섯 초 24칸에 발소리 열에서 열다섯',calm.length);ok(fight.length>=5&&fight.length<=calm.length,'G6 적이 가까워도 발소리가 끊기지 않는다',fight.length);ok(calm.every(k=>/^r4123Step_/.test(k)),'G9 실제로 나는 발소리가 바닥별 소리다(예전 한 가지 소리가 아님)',calm[0]);ok(walk(true,false).length===0,'G7 끄면 예전처럼 적 가까이에서는 없다');
 {const [,B]=S({ls:{'storyworld.r1049.sfx':'0'}}),[,C]=S();ok(!B.ownsSteps()&&C.ownsSteps(),'G10 발소리를 내 줄 겹(R1049)이 꺼져 있으면 옛 발소리에 맡긴다');}
 ok(/__STORYWORLD_SOUND_SPACE_R4120__\?\.ownsSteps/.test(src('visual-r93-ui.js')),'G8 옛 발소리와 겹쳐 두 번 나지 않는다');});
T('H',()=>{const [w,A]=S(),M=w.__STORYWORLD_SFX_MIX_R993__;ok(['r4124BossFall','r4124BossTurn','r4124BossStep'].every(k=>M.category(k)?.cat==='보스'&&w.soundProfiles[k]?.length>=2),'H1 새 보스 소리 셋이 믹스 표와 목록에 있다');
 const b=mob('뿌리의 문지기',{boss:true,x:5,y:0});w.room.enemies=[b];w.__t=600;w.heard.length=0;w.killEnemy(b);w.__timers();ok(w.heard.filter(k=>k==='r4124BossFall').length===1&&w.heard.some(k=>/^r788BDie_/.test(k)),'H2 보스 처치 = 고유 소리 + 무너지는 소리 한 번',w.heard);
 w.killEnemy(b);w.__timers();ok(w.heard.filter(k=>k==='r4124BossFall').length===1,'H3 같은 보스에 두 번 나지 않는다');
 const steps=(name,o={})=>{const [w,A]=S(),e=mob(name,{boss:true,x:3,y:0,...o});w.room.enemies=[e];w.heard.length=0;for(let i=0;i<60;i++){w.__t+=.1;w.time+=.1;e.x+=.25;if(o.jump&&i%10===0)e.x+=6;w.player.x=e.x-3;A.step(.1);}return w.heard.filter(k=>k==='r4124BossStep').length;};
 const g=steps('뿌리의 문지기');ok(g>=4&&g<=12,'H4 걷는 보스는 무거운 발소리(열다섯 칸에 넷에서 열둘)',g);ok(steps('뿌리의 문지기',{hp:0})===0,'H5 쓰러진 보스는 발소리 없음');ok(steps('뿌리의 문지기',{spawnState:'hidden'})===0,'H6 아직 안 나온 보스는 발소리 없음');
 ok(steps('뿌리의 문지기',{r61Clone:true})===0,'H7 분신은 발소리 없음');
 const c=mob('뿌리의 문지기',{boss:true,r61Clone:true});w.room.enemies=[c];w.__t=700;w.heard.length=0;w.killEnemy(c);w.__timers();ok(!w.heard.includes('r4124BossFall'),'H8 분신이 사라질 때는 무너지는 소리 없음',w.heard);
 {const [w]=S(),m=mob('첫 동료의 악마잔영',{midboss:true,x:4,y:0});w.room.enemies=[m];w.__t=800;w.heard.length=0;w.killEnemy(m);w.__timers();ok(w.heard.filter(k=>k==='r4124BossFall').length===1&&w.heard.includes('r789MDie_comradeecho')&&!w.heard.includes('r541Death'),'H10 중간보스도 고유 소리 + 무너지는 소리 한 번, 몹 소리는 없음',w.heard);
  const a=mob('첫 동료의 악마잔영',{midboss:true,x:4,y:0});w.room.enemies=[a];w.__t+=.4;w.heard.length=0;w.killEnemy(a);w.__timers();ok(!w.heard.includes('r4124BossFall'),'H11 중간보스 둘이 잇달아 쓰러져도 무너지는 소리는 겹치지 않는다',w.heard);
  const q=mob('첫 동료의 악마잔영',{midboss:true,r61Clone:true});w.room.enemies=[q];w.__t+=9;w.heard.length=0;w.killEnemy(q);w.__timers();ok(!w.heard.includes('r4124BossFall'),'H12 중간보스 분신도 조용하다',w.heard);}
 ok(/__STORYWORLD_SOUND_SPACE_R4120__\?\.phase/.test(src('boss-stage-r1641.js')),'H9 보스 국면이 바뀔 때 새 소리를 부른다');});
T('I',()=>{let ix={};try{ix=JSON.parse(rd(path.join(R,'runtime-text/assets/r4120/sfx/index.json')));}catch(_){}const F=ix.files||{},k=Object.keys(F);ok(k.length>=8,'I1 새 소리 파일 여덟 이상',k.length);let sum=0;
 for(const x of k){const f=F[x];let b=null;try{b=fs.readFileSync(path.join(R,'runtime-text',f.path));}catch(_){}sum+=b?.length||0;ok(!!b&&crypto.createHash('sha256').update(b).digest('hex')===f.sha256&&f.peakDb<=-6&&f.peakDb>=-14.5&&f.low150<=.08&&f.mid2k5k<=.35&&f.onsetMs>=5&&f.duration<=1.7,'I2 '+x+': 해시·피크·저음 8%·찌르는 대역 35%·길이',f&&{pk:f.peakDb,lo:f.low150,mid:f.mid2k5k,on:f.onsetMs,s:f.duration});
  ok(Array.isArray(f.sources)&&f.sources.length&&f.sources.every(s=>s.license==='CC0-1.0'&&/^https:\/\/opengameart\.org\//.test(s.page)),'I3 '+x+': 재료가 모두 CC0 이고 출처가 적혀 있다');}
 ok(k.length&&sum<400000,'I4 새 소리 합계 400KB 미만',sum);});
T('J',()=>{const s=src(NAME),tag='<script src="./'+NAME+'"></script>';ok(!!s&&rd(path.join(R,'runtime-text',NAME))===s,'J1 runtime-text 사본');ok(html.split('\n').filter(l=>l===tag).length===1&&html.indexOf(tag)>html.indexOf('sfx-organic-r3295.js"')&&html.indexOf(tag)<html.indexOf('<script src="./combat-r118.js">'),'J2 스크립트 줄(소리 겹 뒤, combat-r118 앞)');
 ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+NAME+"'"),'J3 공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r4120/r4120-cpu-check.cjs'),'J4 CI 줄');ok(rd(path.join(R,'runtime-manifest.json')).includes(NAME),'J5 runtime-manifest');
 ok(/__STORYWORLD_SOUND_SPACE_R4120__\?\.take/.test(html)&&/__STORYWORLD_SOUND_SPACE_R4120__\?\.join/.test(html),'J6 엔진 재생 겹이 자리와 이음을 묻는다');ok(rd(path.join(ROOT,'CREDITS.md')).includes('R4120'),'J7 크레딧');});
// ── K. 배경음악이 바뀔 때: 두 곡이 겹치는 동안 크기가 꺼지지 않는다(곧은 줄 겹치기는 한가운데서 3dB 꺼진다)
const K=(async()=>{const IX=JSON.parse(rd(path.join(R,'runtime-text/assets/r308/bgm/index.json')));const au=[];class Audio{constructor(){this.currentTime=0;this.duration=NaN;this.paused=true;this.volume=0;this.readyState=0;this.ls={};au.push(this);}set src(v){this._s=v;this.currentTime=0;this.readyState=4;this.duration=200;}get src(){return this._s;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
 const c={console,Audio,Math,JSON,performance:{now:()=>c.__t},__t:0,Date:{now:()=>c.__t},localStorage:{getItem:()=>null,setItem(){}},document:{hidden:false,addEventListener(){},getElementById:()=>null},fetch:()=>Promise.resolve({ok:true,json:()=>Promise.resolve(IX)}),addEventListener(){},toast(){}};c.window=c;vm.createContext(c);
 vm.runInContext("var started=true,loading=false,modal=null,voiceElement=null,zone='hub',room={engaged:false,enemies:[]},settings={music:true,bgm:.8};function musicTick(){}",c);vm.runInContext(src('bgm-map-r308.js'),c);await new Promise(r=>setTimeout(r,10));
 const run=n=>{const o=[];for(let i=0;i<n;i++){c.musicTick();c.__t+=100;const d=c.window.__STORYWORLD_BGM_MAP_R308__.inspect().decks.filter(x=>x.id);o.push(Math.sqrt(d.reduce((a,x)=>a+(x.volume/(IX.tracks[x.id].gain??.6)/.8)**2,0)));}return o;};
 const from='dist00',to=Object.keys(IX.maps).find(z=>IX.maps[z].track!==IX.maps[from].track);vm.runInContext(`zone='${from}'`,c);run(60);const calm=run(5);vm.runInContext(`zone='${to}'`,c);const lv=run(80),lo=Math.min(...lv),hi=Math.max(...lv);
 ok(Math.abs(calm[4]-1)<.02,'K1 겹치기 전 크기 1',calm[4]);ok(20*Math.log10(lo)>-1,'K2 곡이 바뀌는 동안 크기가 1dB 넘게 꺼지지 않는다',+(20*Math.log10(lo)).toFixed(2));ok(20*Math.log10(hi)<1,'K3 1dB 넘게 튀지도 않는다',+(20*Math.log10(hi)).toFixed(2));
 ok(au.filter(a=>!a.paused).length===1,'K4 다 바뀌면 한 곡만 남는다',au.filter(a=>!a.paused).length);})();
Promise.all([A2,K]).catch(e=>ok(false,'A2 실행 오류 '+e.message)).then(()=>{console.log(`R4120 cpu: ${n-bad}/${n}`);process.exit(bad?1:0);});
