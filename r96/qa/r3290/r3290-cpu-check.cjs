'use strict';
// R3290 — 제미나이 663번 제안 가운데 지금 판에서 확인된 것만: ① 넘길 때 녹음 음성이 뚝 끊김 ② 소리 없던 재해(화산·회오리·번개 폭풍)
// ③ 늪에서 물 밟는 소리 없음. (보스가 무너지는 소리는 다듬어도 쇳소리만 남아 쓰지 않음) (브라우저 없이. 귀로 들은 검증이 아님)
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},CS=f=>rd(path.join(R,'client-source',f));
const NAME='sfx-r3290.js',src=CS(NAME);

// ── ① 음성: 짧게 줄이며 멈추기 ──
function voice(hidden=false){let clock=0;const timers=[],audios=[],on={};
 const setT=(f,ms)=>{const t={at:clock+Math.max(0,ms||0),f,dead:false};timers.push(t);return t;};
 const run=ms=>{const end=clock+ms;for(;;){timers.sort((a,b)=>a.at-b.at);const t=timers.find(q=>!q.dead&&q.at<=end);if(!t)break;clock=Math.max(clock,t.at);t.dead=true;t.f();}clock=end;};
 function Audio(){this.src='';this.currentTime=0;this.paused=true;this.volume=1;this.vols=[];audios.push(this);}
 Audio.prototype={play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},load(){},removeAttribute(k){if(k==='src')this.src='';}};
 const sb={Audio,TextEncoder,Map,Set,Math,JSON,Promise,Object,Number,String,Array,Int32Array,Uint8Array,RegExp,isFinite,setTimeout:setT,clearTimeout:t=>{if(t)t.dead=true;},addEventListener:(k,f)=>{on[k]=f;},document:{hidden}};
 sb.window=sb;vm.createContext(sb);vm.runInContext(CS('voice-r381-data.js'),sb);const D=sb.__STORYWORLD_VOICE_R381_DATA__;vm.runInContext(CS('voice-r381.js'),sb);
 const V=sb.__STORYWORLD_VOICE_R381__,start=(o={})=>{const h=V.play(D.sample,{volume:.8,...o}),a=audios[audios.length-1];a.currentTime=1;a.onplaying?.();return{h,a};};
 return{V,run,audios,start,sb,on};}
{const w=voice(),{a}=w.start();w.V.stop();ok(!a.paused&&a.src!=='','넘기는 순간 뚝 끊지 않는다');ok(w.V.inspect().playing===null,'멈추라고 한 순간부터 재생 중이 아니다');
 const v=[a.volume];for(let i=0;i<20;i++){w.run(10);v.push(a.volume);}
 ok(v.every((x,i)=>!i||x<=v[i-1]+1e-9)&&new Set(v.map(x=>x.toFixed(3))).size>=4,'소리가 여러 걸음으로 계속 줄어든다',v);
 ok(a.paused&&a.src==='','0.2초 안에 완전히 멈추고 받은 파일을 놓는다');}
{const w=voice(),{a}=w.start();w.V.stop();w.run(60);const mid=!a.paused;w.run(100);ok(mid&&a.paused,'줄어드는 시간은 0.06초보다 길고 0.16초보다 짧다');}
{const w=voice(),{a}=w.start(),b=w.start().a;w.run(300);ok(a.paused&&a.src===''&&!b.paused&&b.volume===.8,'다음 문장은 바로 제 음량으로 시작하고 앞 문장만 사라진다',[b.volume]);}
{const w=voice(),{a}=w.start();w.V.stop();w.V.stop();w.V.stop();w.run(300);ok(a.paused&&a.src==='','거듭 멈춰도 안전하다');}
{const w=voice(),{h,a}=w.start();h.stop();ok(!a.paused,'문장 손잡이로 멈춰도 부드럽다');w.run(300);ok(a.paused,'문장 손잡이로 멈추면 끝내 멎는다');}
{const w=voice();let ended=0,err=0,st=0;const {a}=w.start({onend:()=>ended++,onerror:()=>err++,onstart:()=>st++});const was=st;w.V.stop();a.onended?.();a.onerror?.();a.onplaying?.();w.run(9000);ok(ended===0&&err===0&&st===was,'멈춘 문장은 끝·오류·시작을 더 알리지 않는다',[ended,err,st]);}
{const w=voice(true),{a}=w.start();w.V.stop();ok(a.paused&&a.src==='','화면이 숨겨져 있으면 바로 멈춘다');}
{const w=voice(),{a}=w.start();w.V.stop();w.sb.document.hidden=true;w.on.visibilitychange();ok(a.paused&&a.src==='','줄어드는 동안 화면이 숨으면 바로 멈춘다');}
{const w=voice();w.start();const a=w.audios[0];w.V.stop({now:true});ok(a.paused&&a.src==='','바로 멈추라고 하면 바로 멈춘다(영화 모드 끄기)');}
{const w=voice();w.V.play(w.sb.__STORYWORLD_VOICE_R381_DATA__.sample,{volume:.8});const a=w.audios[0];w.V.stop();ok(a.paused&&a.src==='','아직 소리가 나지 않은 문장은 바로 치운다');}
{const w=voice(),{a}=w.start({volume:0});w.V.stop();ok(a.paused,'음량 0 은 줄일 것이 없으니 바로 멈춘다');}

// ── ②③ 소리 겹 ──
function layer(store={},family='swamp'){const sb={localStorage:{getItem:k=>k in store?store[k]:null},Math,JSON,Object,Number,String,Array,soundProfiles:{r1049Step:[{path:'x'}]},register(){},setTimeout(){},addEventListener(){},document:{readyState:'complete'},room:{id:'z',exploration:{surface:{art:{r81Environment:family}}}}};
 sb.window=sb;sb.__STORYWORLD_SFX_COMFORT__={aliases:{}};vm.createContext(sb);try{vm.runInContext(src,sb);}catch(e){console.log('load',e.message);}return{sb,A:sb.__STORYWORLD_SFX_R3290__||{}};}
const KINDS=['r3290Volcano','r3290Tornado','r3290Storm','r3290StepWater'];
{const{sb,A}=layer();ok(!!A.revision,'소리 겹이 올라온다');ok(KINDS.every(k=>sb.soundProfiles[k]?.length>=2),'네 소리 모두 두 가지 이상');
 ok(A.step?.()==='r3290StepWater','늪에서는 물 밟는 소리');for(const f of ['cave','stone','snow','coast','regional'])ok(layer({},f).A.step?.()==='r1049Step',f+' 바닥은 예전 발소리 그대로');
 sb.room=null;let t=0;try{A.step();}catch(_){t=1;}ok(A.step&&!t&&A.step()==='r1049Step','방이 없어도 던지지 않고 예전 발소리');}
{const{sb,A}=layer({'storyworld.r3290.sfx':'0'});ok(A.step?.()==='r1049Step'&&A.cues?.('volcano').length===0&&!sb.soundProfiles.r3290Volcano,'끄면 모두 예전 그대로');}
{const{sb,A}=layer();sb.soundProfiles={};A.apply?.();ok(KINDS.every(k=>sb.soundProfiles[k]?.length),'소리 표가 새로 만들어져도 다시 넣는다');}

{const{sb,A}=layer();for(const k of KINDS)sb.soundProfiles[k]=[];A.apply?.();ok(KINDS.every(k=>sb.soundProfiles[k].length===2),'엔진이 소리 표를 걸러 비워도 다시 채운다(브라우저에서 찾은 버그)');}

// 재해: 진짜 재해 파일을 가짜 엔진에 올려 소리 나는 때를 잰다
function disaster(store={}){const calls=[],W={},boss={id:'b',name:'보스',boss:true,hp:100,maxHp:100,x:8,y:5,damage:20,spawnState:'active',r330Next:1e9},rm={id:'z',enemies:[boss]};
 const env={window:W,localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},hazards:[],effects:[],player:{x:5,y:5,hp:1e6,invincible:0},started:true,ctx:{scope:(o,f)=>f()},project:(x,y)=>({x:x*32,y:y*16}),actorHeight:()=>60,toast(){},hurt(){},blocked:()=>false,uid:0,register(){},soundProfiles:{},addEventListener(){},document:{readyState:'complete'}};
 const G=new Function(...Object.keys(env),'log','let time=0,room=null,tick=function(){},drawEffect=function(){},drawHazard=function(){},moveActor=function(){},sound=function(k){log.push([k,+time.toFixed(2)]);};'+src+'\n;'+CS('disaster-r330.js')+';return{setT:v=>{time=v;},setRoom:r=>{room=r;},tick:()=>tick()};')(...Object.values(env),calls);
 G.setRoom(rm);const D=W.__STORYWORLD_DISASTER_R330__;const go=(k,sec=9,at)=>{calls.length=0;G.setT(10);G.tick();D.cast(boss,k);for(let i=1;i<=sec*20;i++){at?.(i/20,boss,G);G.setT(10+i/20);G.tick();}return calls.map(c=>[c[0],+(c[1]-10).toFixed(2)]);};return{go,boss,hz:env.hazards,D};}
{const c=disaster().go('volcano');ok(c.length===3&&c.every(q=>q[0]==='r3290Volcano'),'화산은 세 번 터질 때마다 한 번씩',c);ok([2.55,3.85,5.15].every((t,i)=>c[i]&&Math.abs(c[i][1]-t)<=.11),'소리가 터지는 순간과 맞는다',c);}
{const c=disaster().go('tornado');ok(c.length>=2&&c.length<=4&&c.every(q=>q[0]==='r3290Tornado'&&q[1]>=1&&q[1]<=6),'회오리는 도는 동안 두세 번 휘몰아친다',c);}
{const c=disaster().go('storm');ok(c.length>=3&&c.length<=5&&c.every(q=>q[0]==='r3290Storm'),'번개 폭풍은 열세 번 가운데 몇 번만 친다',c);ok(c.every((q,i)=>!i||q[1]-c[i-1][1]>=.6),'번개 소리끼리 뭉치지 않는다',c);
 ok(c.every(q=>Array.from({length:13},(_,i)=>1+.3+i*.24+.7).some(t=>Math.abs(t-q[1])<=.11)),'번개 소리는 실제로 내리치는 때에 난다',c);}
for(const k of ['blizzard','quake','flood','eclipse','bomb'])ok(disaster().go(k).length===0,k+' 재해는 건드리지 않는다');
{const c=disaster().go('volcano',9,(t,b)=>{if(t>=3)b.hp=0;});ok(c.length===1,'보스가 쓰러지면 남은 소리도 나지 않는다',c);}
{const c=disaster().go('volcano',9,(t,b,G)=>{if(Math.abs(t-2)<.01)G.setRoom({id:'other',enemies:[]});});ok(c.length===0,'방을 옮기면 남은 소리도 나지 않는다',c);}
{const w=disaster();w.boss.hp=40;const c=w.go('volcano',10);ok(c.length>3&&c.length<=6,'절반 아래 두 번째 물결도 소리가 난다',c);}
{const a=disaster({'storyworld.r3290.sfx':'0'});ok(a.go('volcano').length===0,'끄면 재해는 예전처럼 조용하다');}

// 발소리 연결
{const s=CS('sfx-rules-r1049.js');ok(/__STORYWORLD_SFX_R3290__\?\.step/.test(s)&&/'r1049Step'/.test(s),'발소리는 바닥을 묻는다(겹이 없으면 예전 소리)');}

// ── 소리 파일: 대규칙 안 ──
const idx=JSON.parse(rd(path.join(R,'runtime-text/assets/r3290/sfx/index.json'))||'{"files":[]}');
ok(KINDS.every(k=>idx.files.filter(f=>f.kind===k).length>=2),'소리마다 파일 둘 이상');
for(const f of idx.files){const p=path.join(R,'runtime-text',f.path),b=fs.existsSync(p)?fs.readFileSync(p):Buffer.alloc(0),sr=path.join(ROOT,f.source);
 ok(b.length===f.bytes&&crypto.createHash('sha256').update(b).digest('hex')===f.sha256,f.path+' 내용 일치');
 ok(fs.existsSync(sr)&&crypto.createHash('sha256').update(fs.readFileSync(sr)).digest('hex')===f.sourceSha256,f.path+' 원본 보존');
 ok(f.violations.length===0&&f.low150<=.10&&f.harsh<=.35&&f.riseMs>=10&&f.peakDb<=-9&&f.peakDb>=-14&&f.top8<=.35,f.path+' 대규칙 안(낮은 쿵·날카로움·삑 없음)',f);}
const mixed={};{const sb={localStorage:{getItem:()=>null},addEventListener(){},document:{readyState:'complete'},setTimeout(){},setInterval(){}};sb.window=sb;vm.createContext(sb);try{vm.runInContext(CS('sfx-mix-r993.js'),sb);}catch(_){}const c=sb.__STORYWORLD_SFX_MIX_R993__?.category;for(const k of KINDS)mixed[k]=c?.(k);}
ok(KINDS.every(k=>mixed[k]),'네 소리 모두 음량 표에 있다',mixed);ok(mixed.r3290StepWater?.cls==='low'&&mixed.r3290StepWater?.target<=-50,'물 발소리는 붐비면 먼저 빠지고 작다');ok(['r3290Volcano','r3290Tornado','r3290Storm'].every(k=>mixed[k]?.prio<9),'재해 소리는 영웅이 맞는 소리를 빼앗지 않는다');

// ── 빌드 연결 ──
const html=rd(path.join(R,'runtime-text/index.html')),tag='<script src="./'+NAME+'"></script>';
ok(html.split(tag).length===2&&html.indexOf(tag)>html.indexOf('sfx-rules-r1049.js')&&html.indexOf(tag)<html.indexOf('combat-r118.js"'),'태그 한 번(R1049 뒤, 마지막 묶음 앞)');
for(const f of [NAME,'voice-r381.js','cinema-mode-r370.js','disaster-r330.js','sfx-rules-r1049.js','sfx-mix-r993.js'])ok(CS(f)&&CS(f)===rd(path.join(R,'runtime-text',f)),f+' 사본 같음');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+NAME+"'"),'공개 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r3290/r3290-cpu-check.cjs'),'CI 줄');
const man=rd(path.join(R,'runtime-manifest.json'));ok(man.includes('"'+NAME+'"')&&idx.files.length>0&&idx.files.every(f=>man.includes(f.path)),'목록에 새 파일');
console.log(`\nR3290 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);
