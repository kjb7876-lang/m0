'use strict';
// R4133 — 소리가 없던 재해 16종(보스 77명 가운데 34명은 모든 재해가 무음이었다. 첫 보스 뿌리의 문지기도 그중 하나)에 소리와 예고음.
// 브라우저 없이 잰다. 귀로 들은 검증이 아니다.
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'../../..'),R=path.join(ROOT,'r96'),NAME='disaster-sound-r4133.js',DIR='assets/r4133/sfx/';let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(c)console.log('ok  ',m);else{bad++;console.log('FAIL',m,d===undefined?'':JSON.stringify(d));}};
const rd=f=>{try{return fs.readFileSync(f,'utf8');}catch(_){return'';}},CS=f=>rd(path.join(R,'client-source',f)),src=CS(NAME);
const QUIET=['blizzard','poison','bomb','flood','wisp','nuke','bloodrain','eclipse','filth','plague','confuse','mirage','dread','timeslip','overload','brand'],HAD=['volcano','tornado','storm','meteor','rockfall','quake'],ALL=[...QUIET,...HAD];
let idx={files:[]};try{idx=JSON.parse(rd(path.join(R,'runtime-text',DIR,'index.json')));}catch(_){}
const KIND=k=>'r4133'+k[0].toUpperCase()+k.slice(1),filesOf=k=>idx.files.filter(f=>f.kind===KIND(k));

// ── 진짜 재해 파일을 가짜 엔진에 올려, 위험지대가 실제로 닿는 때와 소리 나는 때를 견준다 ──
function world(store={}){const calls=[],casts=[],got=[],W={},boss={id:'b',name:'보스',boss:true,hp:100,maxHp:100,x:8,y:5,damage:20,spawnState:'active',r330Next:1e9},rm={id:'z',enemies:[boss]},profiles={};
 W.__STORYWORLD_STRIKE_WEIGHT_R4128__={cast:(e,l,o)=>casts.push({e,l:[...l],o})};
 const env={window:W,localStorage:{getItem:k=>k in store?store[k]:null,setItem(){}},hazards:[],effects:[],player:{x:5,y:5,hp:1e6,invincible:0},started:true,ctx:{scope:(o,f)=>f()},project:(x,y)=>({x:x*32,y:y*16}),actorHeight:()=>60,toast(){},hurt(){},blocked:()=>false,uid:0,register(){},soundProfiles:profiles,setupAudio(){},audioUnlocked:true,audioBuffer:p=>{got.push(p);return Promise.resolve({});},addEventListener(){},document:{readyState:'complete'}};
 const G=new Function(...Object.keys(env),'log','let time=0,room=null,tick=function(){},drawEffect=function(){},drawHazard=function(){},moveActor=function(){},sound=function(k){log.push([k,+time.toFixed(2)]);};'+CS('sfx-r3290.js')+'\n;'+CS('sfx-organic-r3295.js')+'\n;'+src+'\n;'+CS('disaster-r330.js')+';return{setT:v=>{time=v;},setRoom:r=>{room=r;},tick:()=>tick(.02)};')(...Object.values(env),calls);
 G.setRoom(rm);const D=W.__STORYWORLD_DISASTER_R330__;
 const go=(k,sec=11,at)=>{calls.length=casts.length=got.length=env.hazards.length=0;const seen=new Set(),hits=[],spans=[];G.setT(10);G.tick();D.cast(boss,k);
  for(let i=1;i<=sec*50;i++){const t=i/50;at?.(t,boss,G);G.setT(10+t);G.tick();for(const h of env.hazards)if(!seen.has(h)){seen.add(h);if(!h.r330Zone&&h.damage>0){hits.push(+(t+h.warning).toFixed(2));if(h.life-h.warning>1)spans.push([t+h.warning,t+h.life]);}}}
  return{s:calls.map(c=>[c[0],+(c[1]-10).toFixed(2)]),hits:hits.sort((a,b)=>a-b),spans,casts:casts.slice(),got:got.slice()};};return{go,boss,W,D,profiles,A:W.__STORYWORLD_DISASTER_SOUND_R4133__};}
for(const k of ALL){const q=world().go(k);ok(q.hits.length>0&&q.s.length>=1,k+': 소리가 난다',q.s.length);}
for(const k of QUIET){const q=world().go(k),at=Math.max(...filesOf(k).map(f=>f.peakAt),0);
 ok(q.s.length>=1&&q.s.length<=5&&q.s.every(c=>c[0].startsWith(KIND(k))),k+': 한 번에서 다섯 번, 제 소리로',q.s);
 const off=q.s.map(([c,t])=>{const p=t+(idx.files.find(f=>f.kind===c)?.peakAt??9);return Math.min(...q.hits.map(h=>Math.abs(h-p)),...q.spans.map(([a,b])=>p>=a&&p<=b?0:9));});
 ok(off.length>0&&off.every(d=>d<=.12),k+': 소리의 가장 센 때가 실제로 닿는 때와 맞는다',[off,q.s,q.hits.slice(0,8)]);
 ok(q.s.length>0&&q.s.every((c,i)=>!i||c[1]-q.s[i-1][1]>=.6),k+': 소리끼리 .6초 넘게 떨어진다',q.s);
 {const w=world().go(k);const want=new Set(filesOf(k).map(f=>f.path));ok(want.size>=1&&[...want].every(p=>w.got.includes(p)),k+': 육망성이 뜨는 동안 파일을 미리 받는다',w.got);}
 {const w=world(),c=w.go(k,11,(t,b)=>{if(t>=1.01)b.hp=0;});ok(c.s.filter(q=>q[1]>1.1).length===0,k+': 보스가 쓰러지면 남은 소리가 나지 않는다',c.s);}}
{const c=world().go('poison',11,(t,b,G)=>{if(Math.abs(t-1.02)<.005)G.setRoom({id:'other',enemies:[]});});ok(c.s.filter(q=>q[1]>1.1).length===0,'방을 옮기면 남은 소리도 나지 않는다',c.s);}

// ── 예고음 ──
const OWN=['mirage','eclipse','nuke','brand'];// 소리 자체가 차오르다 터진다
for(const k of ALL){const q=world().go(k);if(OWN.includes(k)){ok(q.casts.length===0&&q.s.length>0,k+': 소리 자체가 차오르므로 예고음을 겹치지 않는다',q.casts);continue;}
 ok(q.casts.length===1&&q.casts[0].o?.scene===true&&q.casts[0].l.length===1&&Math.abs(q.casts[0].l[0]-q.hits[0])<=.06,k+': 첫 한 방에 맞춘 예고음을 한 번 부탁한다',[q.casts.map(c=>c.l),q.hits[0]]);}
{const w=world();w.boss.hp=40;const q=w.go('poison',12);ok(q.s.length>world().go('poison').s.length,'절반 아래 둘째 물결도 소리가 난다',q.s);ok(q.casts.length===1,'둘째 물결에는 예고음을 더하지 않는다',q.casts.length);}
for(const k of['poison','dread'])ok(world().go(k).casts[0]?.e?.id==='b',k+': 예고음은 재해를 부른 보스에게 붙는다');

// ── 예전 소리 그대로, 끄기, 다시 채우기 ──
{const a=world(),b=world({'storyworld.r4133.sfx':'0'});for(const k of HAD)ok(JSON.stringify(a.go(k).s)===JSON.stringify(b.go(k).s)&&a.go(k).s.length>0,k+': 이미 있던 소리는 그대로');
 for(const k of QUIET)ok(!!b.A&&b.go(k).s.length===0&&b.go(k).casts.length===0,k+': 끄면 예전처럼 조용하다');
 for(const k of QUIET){ok(a.profiles[KIND(k)]?.length>=1,k+': 소리 표에 있다');a.profiles[KIND(k)]=[];}a.A?.apply?.();ok(QUIET.every(k=>a.profiles[KIND(k)]?.length>=1),'엔진이 소리 표를 비워도 다시 채운다');
 ok(a.A&&a.A.cues('없는재해').length===0&&a.A.cues().length===0,'모르는 재해에도 던지지 않는다');}
{const w=world();w.W.__STORYWORLD_STRIKE_WEIGHT_R4128__=undefined;const q=w.go('poison');ok(q.s.length>0&&w.D.inspect().stats.errors===0,'예고음 겹이 없어도 소리는 난다',w.D.inspect().lastError);}

// ── 파일 ──
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
ok(QUIET.every(k=>filesOf(k).length>=(['nuke','eclipse'].includes(k)?1:2)),'거듭 나는 소리는 두 장 이상(똑같이 되풀이되지 않게)',QUIET.map(k=>filesOf(k).length));
for(const f of idx.files){let b=Buffer.alloc(0);try{b=fs.readFileSync(path.join(R,'runtime-text',f.path));}catch(_){}
 ok(b.length>0&&b.length===f.bytes&&sha(b)===f.sha256&&b.slice(0,4).toString()==='OggS',f.path+' 내용 일치');
 ok(f.low150<=.08&&f.harsh<=.35&&f.tone<=.45&&f.riseMs>=5&&f.clipped===0&&f.dur<=1.2&&f.endDb<=-40&&!f.violations.length,f.path+' 대규칙 안(낮은 쿵, 날카로움, 삑, 넘침, 뚝 끊김 없음)',f);
 ok(f.origin&&Object.keys(f.sources).length>=1,f.path+' 출처가 적혀 있다');}
ok(idx.files.length>=30&&idx.files.reduce((s,f)=>s+f.bytes,0)<=700000,'모두 합쳐 700KB 아래',idx.files.reduce((s,f)=>s+f.bytes,0));
{const K=new Set(idx.files.map(f=>f.sha256));ok(K.size===idx.files.length&&K.size>0,'같은 파일을 두 번 쓰지 않는다');}

// ── 음량 표 ──
{const sb={localStorage:{getItem:()=>null},addEventListener(){},document:{readyState:'complete'},setTimeout(){},setInterval(){}};sb.window=sb;vm.createContext(sb);try{vm.runInContext(CS('sfx-mix-r993.js'),sb);}catch(_){}const c=sb.__STORYWORLD_SFX_MIX_R993__?.category;
 for(const k of QUIET){const m=c?.(KIND(k));ok(m&&m.sub==='disaster'&&m.prio<7&&m.target<=-38&&m.target>=-42,k+': 재해 음량(보스 공격과 영웅 피격 아래)',m);}
 /* 브라우저에서 찾음: 첫 보스전에서 부른 14번 가운데 7번만 났다. 동시 네 소리가 꽉 차면 들어올 때의 순위가 4 라 영웅 타격(5)에 밀렸다 */
 for(const k of[...QUIET.map(KIND),'r4133NukeRise','r4133DreadBig','r3290Volcano','r3295Quake']){const m=c?.(k);ok(m&&m.inPrio===m.prio&&m.prio>c('r546Atk_slayer').prio&&m.prio<c('hurt').prio&&m.prio<c('r788BAtk_root').prio,k+': 붐벼도 들어온다(영웅 타격보다 위, 보스 공격과 영웅 피격보다 아래)',m);}
 /* 잇달아 베는 영웅의 적중음이 .12초에 세 번이면 중간 등급 자리가 다 차서 재해 소리가 버려졌다 */
 {const M=sb.__STORYWORLD_SFX_MIX_R993__;for(const k of['r4133Poison','r4133Nuke','r3290Volcano']){const st=M.admitState();for(const t of[10,10.03,10.06])M.admit(st,'r785Hit_slayer',t,[]);ok(M.admit(st,k,10.08,[])===true&&M.admit(st,'r785Hit_slayer',10.09,[])===false,k+': 적중음이 몰려도 들이고, 적중음의 제한은 그대로다');}}
 ok(c?.('r4133DreadBig')?.sub==='disaster','심장의 마지막 큰 박동도 같은 줄');}

// ── 자리 ── 진짜 소리 엔진(index.html 의 쾌적 계층)에 가짜 오디오를 물려, 꽉 찬 싸움에서 재해 소리가 영웅 타격음을 밀어내지 않는지 본다
// (브라우저에서 잰 것: 재해 소리를 넣자 첫 보스전 적중음이 39→31, 41→31 로 줄었다)
async function seats(files){const html0=rd(path.join(R,'runtime-text/index.html')),i=html0.indexOf('/* SFX-only conditioning/mix.'),a=html0.indexOf('(()=>{',i),b=html0.indexOf('\n})();',a)+6;
 const par=v=>({value:v,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}}),ac={currentTime:10,sampleRate:8000,state:'running'},mk=()=>({context:ac,connect(d){return d;},disconnect(){},addEventListener(){}});ac.destination=mk();
 for(const [k,f]of Object.entries({createGain:()=>({gain:par(1)}),createBiquadFilter:()=>({frequency:par(1),gain:par(0),Q:par(1)}),createStereoPanner:()=>({pan:par(0)}),createDelay:()=>({delayTime:par(0)}),createConvolver:()=>({buffer:null})}))ac[k]=()=>Object.assign(mk(),f());
 ac.createBuffer=(c,len,sr)=>{const d=new Float32Array(len).fill(.1);return{numberOfChannels:1,length:len,sampleRate:sr,duration:len/sr,getChannelData:()=>d};};ac.createBufferSource=()=>Object.assign(mk(),{buffer:null,playbackRate:par(1),start(){},stop(){}});
 const W={console,Math,Number,JSON,Object,Array,Map,Set,WeakMap,Float32Array,Float64Array,Promise,String,Error,isFinite,queueMicrotask,performance:{now:()=>W.__t*1000},localStorage:{getItem:()=>null,setItem(){}},document:{readyState:'complete',hidden:false,addEventListener(){}},setTimeout:()=>0,setInterval:()=>0,addEventListener(){},__t:100,time:100,modal:null,audioContext:ac,masterGain:ac.createGain(),audioUnlocked:true,audioResumePending:null,layerKey:()=>'k',sfxCooldown:new Map(),sfxLive:[],audioStats:{played:0,throttled:0},soundSerial:{},HEROES:{slayer:{interval:.4}},player:{hero:'slayer',x:0,y:0},settings:{sound:true,volume:.7},finite:(v,d=0)=>Number.isFinite(v)?v:d,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),soundProfiles:{},stopEffects(){},tick(){},room:{id:'dist00',enemies:[]},started:true,loading:false};
 W.audioBuffer=async()=>ac.createBuffer(1,8000,8000);W.sound=async()=>{};W.window=W;vm.createContext(W);vm.runInContext(html0.slice(a,b),W);for(const f of files||[])vm.runInContext(CS(f),W);return W;}
const jobs=(async()=>{const go=async(W,k)=>{W.soundProfiles[k]??=[{path:k,gain:.7}];const was=new Set(W.sfxLive);W.__t+=.5;await W.sound(k);return W.sfxLive.find(v=>!was.has(v))||null;},on=W=>W.sfxLive.filter(v=>!v.stopping).map(v=>v.kind);
 const four=['r546Sp_a','r546Sp_b','r546Sp_c','r546Sp_d'],mix=['sfx-mix-r993.js','sfx-punch-r1026.js'];
 {const W=await seats();for(const k of four)await go(W,k);const d1=await go(W,'r4133Poison');ok(!!d1&&four.every(k=>on(W).includes(k)),'네 자리가 꽉 차도 재해 소리가 나고 나머지 넷은 그대로 울린다',on(W));
  const d2=await go(W,'r4133Plague');ok(!!d2&&on(W).length===6,'재해 자리는 둘까지',on(W));const d3=await go(W,'r4133Filth');ok(!!d3&&on(W).length===6&&!on(W).includes('r4133Poison')&&four.every(k=>on(W).includes(k)),'셋째 재해 소리는 가장 먼저 난 재해 소리의 자리를 받는다',on(W));
  const h=await go(W,'hurt');ok(!!h&&on(W).filter(k=>k.startsWith('r4133')).length===2&&on(W).length===6,'중요한 소리가 들어와도 재해 소리는 밀려나지 않고, 모두 여섯을 넘지 않는다',on(W));}
 {const W=await seats();await go(W,'r4133Poison');await go(W,'r4133Plague');for(const k of four)await go(W,k);ok(four.every(k=>on(W).includes(k))&&on(W).length===6,'재해 소리 둘이 울려도 나머지 네 자리는 모두 쓸 수 있다',on(W));const e=await go(W,'r546Sp_e');ok(on(W).filter(k=>!k.startsWith('r4133')).length===4&&!!e,'나머지의 동시 네 소리 제한은 그대로다',on(W));}
 {const M=(await seats(mix)).__STORYWORLD_SFX_MIX_R993__,V=k=>({kind:k,stopping:false}),low='r955Atk_x';ok(M.admit(M.admitState(),low,10,[V('hurt'),V('r4133Poison'),V('r4133Plague')])===true&&M.admit(M.admitState(),low,10,[V('hurt'),V('r546Sp_a'),V('r546Sp_b')])===false,'몹 피격음의 붐빔 계산에 재해 소리를 넣지 않는다');}
 {const W=await seats();await go(W,'r4133Poison');W.stopEffects();ok(W.sfxLive.every(v=>v.stopping),'소리를 끄면 재해 소리도 멈춘다');}})();

// ── 연결 ──
const html=rd(path.join(R,'runtime-text/index.html')),tag=`<script src="./${NAME}"></script>`;
ok(html.split(tag).length===2&&html.indexOf(tag)>html.indexOf('"./strike-weight-r4128.js"'),'태그 한 번');
for(const f of[NAME,'disaster-r330.js','sfx-mix-r993.js'])ok(CS(f)&&CS(f)===rd(path.join(R,'runtime-text',f)),f+' 사본 같음');
ok(rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(`'${NAME}'`),'공개판 확인 목록');ok(rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r4133/r4133-cpu-check.cjs'),'CI 줄');
{const man=rd(path.join(R,'runtime-manifest.json')),inp=rd(path.join(R,'runtime-inputs.json'));ok(man.includes(`"${NAME}"`)&&idx.files.length>0&&idx.files.every(f=>man.includes(f.path)),'배포 목록에 새 파일');}
jobs.catch(e=>ok(false,'자리 검사가 끝까지 돈다',String(e.stack).slice(0,300))).then(()=>{console.log(`R4133 CPU: ${n-bad}/${n} 통과`);process.exit(bad?1:0);});
