/* R4120~R4126 소리의 자리와 방 (사용자 2026-12-31 "응 1,3,4 70이상목표로 진행/처음 1~2시간 + 주요 보스전, 전투 시야 기준").
 * 실제 싸움을 돌려 받아 적은 값(r96/qa/r4120/README.md): 가장 큰 효과음도 배경음악보다 4dB 작았고, 모든 효과음이 한가운데서 났고,
 * 울림은 몹이 쓰러질 때만 있었고, 몹 고유의 맞는 소리·죽는 소리는 믹스가 두 번 겹쳐 걸려 하나도 나지 않았다.
 *  R4120 균형: 효과음을 +6.5dB, 싸우는 동안 음악 −2.5dB. 녹음 음성이 나오면 효과음이 4dB 비켜선다. (두 번 걸리는 버그는 sfx-mix-r993.js 에서 고침)
 *  R4121 자리: 몹·보스·탄환 소리는 화면에서 난 쪽 귀로 기울고(최대 .65) 멀수록 작아진다. 영웅 소리는 늘 가운데.
 *  R4122 방 울림: 지역의 부(R1670)와 실내·동굴·바깥(R450)에 따라 울림 하나를 함께 쓴다. 저사양·휴대폰 설정에서는 만들지 않는다.
 *  R4123 발소리: 바닥(돌·진흙·나무·자갈)마다 다르게, 싸우는 동안에도 끊기지 않게. 두 겹으로 나던 옛 발소리를 하나로.
 *  R4124 보스: 무너지는 소리·국면 소리·무거운 발걸음(OpenGameArt CC0 녹음, scripts/build-sfx-r4120.py). 쓰러지는 순간 음악이 가라앉는다. 첫 보스 무대의 코드로 만든 저음도 녹음으로.
 * 판정·체력·서사 음성·녹음·곡 배정은 건드리지 않는다. 끄기: localStorage storyworld.r4120.space='off'. 귀로 듣는 검증은 하지 못했다.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SOUND_SPACE_R4120__)return;
const REV='R4120-sound-space-1',KEY='storyworld.r4120.space';let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const fin=Number.isFinite,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},db=v=>Math.pow(10,v/20);
const stats={spots:0,joined:0,panned:0,wet:0,rooms:0,steps:0,falls:0,turns:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const FX_DB=6.5,BUS=.78,WET=.8/* R4126: 뒷부분이 거슬린다는 말에 울림을 한 걸음 줄였다 */,VOICE_DB=-4,FIGHT=.75,DIP=.3,PAN=.65,WIDE=9;

// ── 자리(순수) ── 화면 가로로 몇 칸 떨어졌나 → 좌우, 바닥 거리 → 크기(dB)
const pan=x=>x===Infinity?PAN:x===-Infinity?-PAN:fin(x)?PAN*Math.tanh(1.2*x/WIDE):0;
const far=d=>!fin(d)||d<=5?0:-Math.min(14,(d-5)*.95);
const cat=k=>G(()=>window.__STORYWORLD_SFX_MIX_R993__.category(k),null);
const PLACED=new Set(['일반몹','적피격','보스','투사체']),DRY=new Set(['UI·보상','경고','패시브·회복']);
let cur=null,pending=null,turn=0;
/* 이제 날 소리 하나의 자리. 소리가 들이기에서 빠지면 같은 순간이 끝날 때 잊는다 */
function at(e){if(!on||!e)return;pending=e;const t=++turn;queueMicrotask(()=>{if(turn===t)pending=null;});}
function take(kind){if(!on)return null;try{const c=cat(kind);if(!c||!PLACED.has(c.cat))return null;const e=pending||cur;pending=null;if(!e||!fin(e.x)||!fin(e.y))return null;
 const p=player,x=(e.x-e.y)-(p.x-p.y),d=Math.hypot(e.x-p.x,e.y-p.y);if(!fin(x)||!fin(d))return null;stats.spots++;return{pan:pan(x),db:far(d)};}catch(e){fail(e);return null;}}

// ── 방(순수) ── sec 사그라드는 시간, lp 밝기(Hz), wet 섞는 양, pre 첫 되울림까지(초), slap 가까운 벽의 되울림
const SPACES=Object.freeze({
 stone:{sec:1.1,lp:2300,wet:.27,pre:.018,slap:.5},tile:{sec:.85,lp:3400,wet:.26,pre:.01,slap:.7},hall:{sec:1.45,lp:1900,wet:.27,pre:.026,slap:.4},steel:{sec:.7,lp:3800,wet:.24,pre:.009,slap:.9},
 dome:{sec:1.65,lp:1500,wet:.25,pre:.035,slap:.25},dry:{sec:.4,lp:1800,wet:.16,pre:.012,slap:.35},nave:{sec:1.6,lp:2100,wet:.28,pre:.03,slap:.45},water:{sec:1.2,lp:1300,wet:.26,pre:.02,slap:.4},
 crypt:{sec:1.35,lp:1600,wet:.29,pre:.022,slap:.55},glass:{sec:.95,lp:4200,wet:.25,pre:.012,slap:.8},cave:{sec:1.5,lp:1400,wet:.31,pre:.03,slap:.6},room:{sec:.45,lp:2400,wet:.18,pre:.008,slap:.5},
 open:{sec:.55,lp:1500,wet:.13,pre:.045,slap:.2},court:{sec:.9,lp:1700,wet:.17,pre:.05,slap:.45}});
const INSIDE={guard:'stone',ward:'tile',sins:'hall',control:'steel',moon:'dome',sand:'dry',castle:'nave',blue:'water',cult:'crypt',mirror:'glass',rest:'room'},OUTSIDE={castle:'court',cult:'court',moon:'court',sins:'court'};
const spaceOf=(part,place)=>place==='cave'?'cave':place==='out'?(Object.hasOwn(OUTSIDE,part)?OUTSIDE[part]:'open'):(Object.hasOwn(INSIDE,part)?INSIDE[part]:'stone');
/* 울림 한 벌: 양쪽 귀가 다른 잡음을 사그라뜨리고, 뒤로 갈수록 어둡게. 크기는 늘 1 로 맞춘다 */
function ir(sr,s){const n=Math.max(2,Math.round((s.sec+s.pre)*sr)),p=Math.round(s.pre*sr),out=[];let sd=9127;const rnd=()=>{sd=Math.imul(sd,48271)%2147483647;return sd/1073741823.5-1;};
 for(let c=0;c<2;c++){const a=new Float32Array(n);let l1=0,l2=0,h=0,q=0;for(let i=p;i<n;i++){const t=(i-p)/sr,u=t/s.sec,k=1-Math.exp(-2*Math.PI*s.lp*(1-.6*u)/sr);const x=rnd()*Math.exp(-6.9*u)*Math.min(1,t/.004);l1+=k*(x-l1);l2+=k*(l1-l2);h=.974*(h+l2-q);q=l2;/* 약 200Hz 아래는 뺀다: 웅웅거림 막기 */a[i]=h*Math.min(1,(n-i)/(.02*sr));}
  for(const[t,g]of[[.011+.006*c,1],[.023-.005*c,-.7],[.037+.009*c,.5]]){const i=p+Math.round(t*sr);for(let j=0;j<24&&i+j<n;j++)a[i+j]+=.035*s.slap*g*Math.sin(Math.PI*j/24);}
  let e=0;for(let i=0;i<n;i++)e+=a[i]*a[i];const g=1/Math.sqrt(e||1);for(let i=0;i<n;i++)a[i]*=g;out.push(a);}return out;}
const low=()=>G(()=>!!settings.lowFx,false);
function here(){const r=G(()=>room,null);if(!r)return'stone';const part=r.samongR103?'moon':G(()=>{const p=window.__STORYWORLD_REGION_SCORE_R1670__.partOf(r.id);return p&&(p.space||p.id);},null);return spaceOf(part,G(()=>window.__STORYWORLD_WEATHER_R450__.placeOf(r).kind,'in'));}

// ── 이음 ── 소리마다 거리·좌우 마디만 만들고, 균형·울림 마디는 장치마다 하나를 함께 쓴다
const rigs=new WeakMap();let rig=null,fx=FX_DB,fight=0,dip=0,dipAt=-9,hitAt=-99,sent=FX_DB;
function rigOf(ac,master){let r=rigs.get(ac);if(r&&r.master===master)return rig=r;r={ac,master,dry:ac.createGain(),send:null,conv:null,wet:null,id:null,dead:false};r.dry.gain.value=BUS*db(fx);r.dry.connect(master);rigs.set(ac,r);return rig=r;}
function dress(r){if(r.dead||low())return null;try{if(!r.conv){const send=r.ac.createGain(),conv=r.ac.createConvolver(),wet=r.ac.createGain();conv.normalize=false;send.connect(conv);conv.connect(wet);wet.connect(r.dry);r.send=send;r.conv=conv;r.wet=wet;}
  const id=here();if(id!==r.id){const s=SPACES[id],[L,R]=ir(r.ac.sampleRate,s),b=r.ac.createBuffer(2,L.length,r.ac.sampleRate);b.getChannelData(0).set(L);b.getChannelData(1).set(R);r.conv.buffer=b;r.wet.gain.value=s.wet*WET;r.id=id;stats.rooms++;}
  return r.send;}catch(e){r.dead=true;fail(e);return null;}}
function join(gain,bus,kind,spot,master){if(!on||!master)return bus;try{const ac=gain.context,c=cat(kind),r=rigOf(ac,master);stats.joined++;if(c&&['타격','적피격','영웅피격','스킬','보스','일반몹'].includes(c.cat)&&c.sub!=='step')noteHit();
  if(!c||DRY.has(c.cat))return r.dry;let to=r.dry;const send=dress(r),head=ac.createGain();head.gain.value=spot?db(spot.db):1;
  if(spot&&Math.abs(spot.pan)>.02&&typeof ac.createStereoPanner==='function'){const p=ac.createStereoPanner();p.pan.value=clamp(spot.pan,-1,1);head.connect(p);p.connect(to);stats.panned++;}else head.connect(to);
  if(send){head.connect(send);stats.wet++;}return head;}catch(e){fail(e);return bus;}}

// ── 음악·음성과의 균형 ── 0.1초마다
const now=()=>G(()=>performance.now()/1000,0),toward=(a,b,dt,tau)=>{const v=a+(b-a)*(1-Math.exp(-dt/tau));return Math.abs(b-v)<.002?b:v;};
function noteHit(){hitAt=now();}
const reading=()=>!!G(()=>window.__STORYWORLD_VOICE_R381__.inspect().playing,null)/* 낭독 녹음은 voiceElement 를 쓰지 않는다 */,talking=()=>reading()||G(()=>!!voiceElement&&!voiceElement.paused&&!voiceElement.ended,false);let read=0;
function step(dt){if(!on)return;dt=clamp(fin(dt)?dt:0,0,.5);const t=now();fight=toward(fight,t-hitAt<1.8?1:0,dt,t-hitAt<1.8?.4:1.3);const d=t-dipAt;dip=toward(dip,d>=0&&d<1.7?1:0,dt,d<1.7?.13:1.7);const r=reading();read=toward(read,r?1:0,dt,r?.2:.8);
 fx=toward(fx,FX_DB+(talking()?VOICE_DB:0),dt,.2);if(rig&&Math.abs(fx-sent)>.05){sent=fx;try{rig.dry.gain.setTargetAtTime(BUS*db(fx),rig.ac.currentTime,.05);}catch(e){fail(e);}}
 if(rig&&G(()=>!loading,true)&&here()!==rig.id)dress(rig);/* 방이 바뀌면 싸움 전에 미리 갈아 끼운다 */
 try{walkers();}catch(e){fail(e);}}
const musicGain=()=>on?clamp((1-(1-FIGHT)*fight)*(1-(1-DIP)*dip)*(1-.5*read),.2,1):1;

// ── 발소리 ── 그림은 이미 있던 바닥별 발소리(R93)를 R1049 의 보폭에 맞춰 믹스를 거쳐 낸다
const FLOOR={clinical:'stone',stone:'stone',forge:'stone',ash:'stone',swamp:'mud',garden:'mud',cave:'gravel',regional:'gravel',snow:'gravel',coast:'gravel',domestic:'wood',memory:'wood',neural:'wood'},FILE={stone:'stone_tile',mud:'wet_mud',wood:'wood',gravel:'gravel'};
function family(z){const L=z===undefined?G(()=>room.exploration,null):null;return G(()=>L.surface.art.r81Environment,null)||G(()=>L.worldWardR81.environment.family,null)||G(()=>window.__STORYWORLD_ENVIRONMENT_R81__.specs[z===undefined?zone:z].family,null)||'regional';}
const stepKind=z=>on?'r4123Step_'+(FLOOR[family(z)]||'stone'):null,ownsSteps=()=>on&&G(()=>window.__STORYWORLD_SFX_RULES_R1049__.enabled(),false)/* 발걸음을 재는 쪽 */&&!!G(()=>soundProfiles.r4123Step_stone.length,0);
const SFX='assets/r4120/sfx/',row=(k,paths,gain)=>paths.map((path,i)=>({key:k+'-'+(i+1),path,gain,r541:true}));
const ROWS={...Object.fromEntries(Object.entries(FILE).map(([k,f])=>['r4123Step_'+k,row('r4123-'+k,[1,2,3,4].map(i=>'assets/r93/audio/footstep_'+f+'_0'+i+'.ogg'),.5)])),
 r4124BossFall:row('r4124-fall',[1,2].map(i=>SFX+'boss-fall-'+i+'.ogg'),.8),r4124BossTurn:row('r4124-turn',[1,2].map(i=>SFX+'boss-turn-'+i+'.ogg'),.8),r4124BossStep:row('r4124-step',[1,2,3,4].map(i=>SFX+'boss-step-'+i+'.ogg'),.6),
 r4124BossSlam:row('r4124-slam',[1,3,2,4].map(i=>SFX+'boss-step-'+i+'.ogg'),.8),r4124BossHeart:row('r4124-heart',[1,2].map(i=>'assets/r1049/sfx/heart-'+i+'.ogg'),.8)};
function apply(){if(!on||typeof soundProfiles==='undefined')return;const al=G(()=>window.__STORYWORLD_SFX_COMFORT__.aliases,null);for(const[k,list]of Object.entries(ROWS)){if(!soundProfiles[k]?.length)soundProfiles[k]=list.map(r=>({...r}));if(al&&!al[k])G(()=>{al[k]=/Step_/.test(k)?'dodge':'boss';});for(const r of list)G(()=>register(r.path,'audio','sfx r4120 '+r.path));}}
const play=(kind,allow)=>{try{if(typeof sound!=='function'||!soundProfiles[kind]?.length)return false;const r=allow?sound(kind,true):sound(kind);r?.catch?.(()=>{});return true;}catch(e){fail(e);return false;}};

// ── 보스 ── 무게가 있는 몸만 발소리를 낸다(그림자·떠 있는 핵은 없음)
const clone=e=>!!(e.r61Clone||e.clone||e.summon),heavy=e=>{const P=G(()=>window.__STORYWORLD_BOSS_IMPACT_R2950__.pure,null);return !P||P.matOf(e.name)!=='shade'&&P.heft(e.name)===1;};
const walks=new WeakMap(),STRIDE=1.7;
function walkers(){if(!G(()=>started&&!modal&&!loading,false))return;for(const e of G(()=>room.enemies,[])||[]){if(!e?.boss||!(e.hp>0)||clone(e)||e.spawnState==='hidden'||e.spawnState==='dead')continue;const w=walks.get(e)||{x:e.x,y:e.y,d:0};const d=Math.hypot(e.x-w.x,e.y-w.y);w.x=e.x;w.y=e.y;walks.set(e,w);if(!(d>.01)||d>1.2)continue;
  w.d+=d;if(w.d<STRIDE)continue;w.d%=STRIDE;if(Math.hypot(e.x-player.x,e.y-player.y)>12||!heavy(e))continue;at(e);if(play('r4124BossStep'))stats.steps++;}}
function bossFell(){dipAt=now();}
let fellAt=-1e9;
function fell(e){const t=now();if(!e.boss&&t-fellAt<2)return;/* 중간보스가 잇달아 쓰러질 때는 하나만 */fellAt=t;bossFell();stats.falls++;const spot={x:e.x,y:e.y};setTimeout(()=>{at(spot);play('r4124BossFall',true);},220);}
/* 보스 국면(R1641 이 부른다). 못 내면 false 라 예전 소리가 난다 */
function phase(e){if(!on)return false;at(e);const ok=play('r4124BossTurn');if(ok)stats.turns++;return ok;}
/* 첫 보스 무대(R2460)의 심장·땅울림. 코드로 만든 34~68Hz 저음 대신 녹음으로 */
function stage(name,v,d){if(!on||!(v>0))return false;return play(name==='heart'?'r4124BossHeart':d>=1?'r4124BossFall':'r4124BossSlam');}

let installed=false;
function install(){if(installed||!on)return;installed=true;apply();const hold=(base,e,self,args)=>{const p=cur;cur=e||p;try{return base.apply(self,args);}finally{cur=p;}};
 if(typeof hitEnemy==='function'){const b=hitEnemy;hitEnemy=function(e){return hold(b,e,this,arguments);};}
 if(typeof killEnemy==='function'){const b=killEnemy;killEnemy=function(e){const fresh=!!e&&!e.deadRecorded&&(e.boss||e.midboss)&&!clone(e),r=hold(b,e,this,arguments);try{if(fresh&&e.deadRecorded)fell(e);}catch(x){fail(x);}return r;};}
 if(typeof makeShot==='function'){const b=makeShot;makeShot=function(x,y){return hold(b,{x,y},this,arguments);};}
 let last=now();setInterval(()=>{const t=now();step(t-last);last=t;},100);}
if(on){apply();if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);try{apply();}catch(e){fail(e);}return r;};}
 if(document.readyState==='complete')install();else addEventListener('load',()=>{try{apply();install();}catch(e){fail(e);}},{once:true});}
window.__STORYWORLD_SOUND_SPACE_R4120__=Object.freeze({revision:REV,enabled:()=>on,wetOn:()=>on&&!!rig?.conv&&!rig.dead&&!low(),at,take,join,step,noteHit,bossFell,phase,stage,musicGain,fxDb:()=>on?fx:0,stepKind,ownsSteps,apply,pure:Object.freeze({FX_DB,pan,far,SPACES,spaceOf,ir}),
 inspect:()=>({revision:REV,on,installed,space:rig?.id||null,wet:!!rig?.conv,fxDb:+fx.toFixed(2),music:+musicGain().toFixed(3),stats:{...stats},lastError,directListeningVerified:false})});
})();
