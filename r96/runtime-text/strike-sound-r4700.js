/* R4700 공격 소리를 몸이 실제로 움직이는 때에 (사용자 2027-01-02 "스토리월드 효과음 실제 유닛들 움직임에 맞게 특히 공격효과음").
 *  재 보니(qa/r4700): ① 3D 영웅은 칼이 닿는 순간에 피해와 휘두름 소리가 함께 나, 바람 소리가 칼보다 늦었다. 윤서하·라우렌은 소리 파일 앞이 조용해 탄이 떠난 뒤 .1~.2초에야 들렸다.
 *   ② 헌터의 시위 소리는 누르는 순간 났는데 화살은 .05~.12초 뒤에 떠난다.
 *   ③ 적이 때리는 순간에는 누구든 영웅의 쇳소리(swMetal)가 났다. 짐승도 그림자도, 빗나가도. 게다가 영웅 공격음과 간격(.2초)을 나눠 써 영웅의 소리를 지웠다.
 *   ④ 적이 휘두르는 바람 소리(R4128)는 이미 닿은 뒤에 차올랐다.
 *  고침
 *   · 때는 정한 지연이 아니라 그 공격이 스스로 말하는 닿는 때에서 거꾸로 센다: 영웅은 R1552 의 due, 헌터는 R1364 의 rel, 적은 준비 시간(castWindup150). 공격 속도나 동작이 바뀌어도 따라간다.
 *   · 소리 파일마다 소리가 서는 때(가장 센 크기의 60%)를 처음 한 번 재어 그만큼 일찍 부른다.
 *   · 칼은 닿기 바로 앞에 바람이 서고 닿을 때 적중음. 쏘는 영웅은 떠나는 때에 소리가 선다. 적은 닿기 전에 휘두르고, 영웅이 정말 맞았을 때만 그 몸의 재질로 닿는 소리가 난다.
 *  바꾸지 않는 것: 피해·공격 때·동작·소리 파일(사용자가 준 환도·슬레이어 적중음, 비, 하울링 포함)·서사 음성·장면 공격 소리.
 * 끄기: localStorage storyworld.r4700.strike='off'. 귀로 듣는 검증은 하지 못했다. Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STRIKE_SOUND_R4700__)return;
const REV='R4700-strike-sound-1',KEY='storyworld.r4700.strike';let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite;
const stats={early:0,muted:0,bow:0,swings:0,crowded:0,lands:0,misses:0,metal:0,thrown:0,trimmed:0,learned:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const RULE=Object.freeze({blade:.03/* 칼바람은 닿기 이만큼 앞에 선다 */,swing:.035,near:9,far:14,gap:.09,crowd:3,window:.5,heavy:.7,same:.09/* 닿는 때로 볼 폭 */,land:.1,head:.03/* 이보다 길게 조용한 머리만 건너뛴다 */,least:.12/* 이보다 짧은 준비는 바람 소리를 낼 틈이 없다 */});
const BLADE=new Set(['hwando','ego','slayer']),ATK=/^(attack$|r546Atk_|r787Atk_|r542Bow$|rc141TreeWeapon5$)/,METAL=/^sw(Metal|Heavy)$/;
const T=()=>G(()=>fin(time)?time:0,0),SYNC=()=>window.__STORYWORLD_HIT_SYNC_R1552__,BOW=()=>window.__STORYWORLD_HUNTER_CYCLE_R1364__,WEIGHT=()=>window.__STORYWORLD_STRIKE_WEIGHT_R4128__;

// ── 소리가 서는 때 ── 파일마다 한 번만 잰다
const stand=new Map();
function rise(b){const fs=b.sampleRate,w=Math.max(8,Math.round(fs*.005)),n=Math.min(Math.floor(b.length/w),Math.round(.6/.005));if(!(n>2&&fs>1000))return 0;const e=new Float32Array(n);let m=0;
 for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<n;i++){let s=0;for(let j=i*w;j<(i+1)*w;j++){const v=a[j];if(v===v)s+=v*v;}e[i]+=s;}}
 for(let i=0;i<n;i++)if(e[i]>m)m=e[i];if(!(m>0))return 0;let i=0;while(e[i]<m*.36)i++;return i*w/fs;}
function learn(kind){for(const r of G(()=>soundProfiles[kind],null)||[]){const p=r&&r.path;if(!p||stand.has(p))continue;stand.set(p,null);if(QUIET.test(kind)&&!r.r1476/* 사용자가 준 소리는 건드리지 않는다 */)heads.add(p);G(()=>Promise.resolve(audioBuffer(p)).then(b=>{if(b){stand.set(p,rise(b));stats.learned++;}else stand.delete(p);},()=>stand.delete(p)));}}
/* 앞이 거의 들리지 않는 영웅 공격 소리(라우렌 .11~.13초, 윤서하 .10~.14초)는 들리기 .01초 앞에서 시작한다. 누르자마자 불러도 닿는 때를 넘기던 것. 파일은 그대로 두고 받은 소리의 머리만 건너뛴다 */
const QUIET=/^(attack$|r546Atk_|r787Atk_)/,heads=new Set(),cuts=new WeakMap();
function trim(b){if(!b||typeof b.getChannelData!=='function')return b;if(cuts.has(b))return cuts.get(b);let out=b;try{const fs=b.sampleRate,w=Math.max(8,Math.round(fs*.005)),n=Math.min(Math.floor(b.length/w),80);let m=0;const e=new Float32Array(n);
 for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c);for(let i=0;i<n;i++)for(let j=i*w;j<(i+1)*w;j++)e[i]+=a[j]*a[j];}for(const v of e)if(v>m)m=v;let i=0;while(i<n&&e[i]<m*.01)i++;
 const cut=i*w-Math.round(fs*.01);if(m>0&&cut>fs*RULE.head&&typeof AudioBuffer==='function'){out=new AudioBuffer({length:b.length-cut,numberOfChannels:b.numberOfChannels,sampleRate:fs});const f=Math.round(fs*.004);for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),d=out.getChannelData(c);d.set(a.subarray(cut));for(let j=0;j<f;j++)d[j]*=j/f;}cuts.set(out,out);stats.trimmed++;}}catch(x){fail(x);out=b;}
 cuts.set(b,out);return out;}
/* 다음에 울릴 줄이 서는 때(초). 아직 못 쟀으면 fall */
function riseOf(kind,fall){const rows=G(()=>soundProfiles[kind],null);if(!rows||!rows.length)return fall;const base=window.__STORYWORLD_SFX_COMFORT__?.aliases?.[kind]||kind,n=G(()=>soundSerial[base],0)||0,v=stand.get(rows[n%rows.length]?.path);return fin(v)?v:fall;}

// ── 게임 시간의 흐름 ── 막기 연습(R2071)·맞는 순간의 늦춤은 게임 시간을 .18배까지 늦추지만 소리는 제 속도로 난다. 소리 장치의 시계와 견줘, 두 장면 이어 느릴 때만 늦춰진 것으로 본다(한 번 멈칫한 장면은 세지 않는다)
let flow=1,slowN=0,pt=NaN,pc=NaN;
function pace(t){const c=G(()=>audioContext.currentTime,NaN);if(!fin(c))return;const d=c-pc,g=t-pt;if(d>=.004||!(d>=0)){if(d>0&&d<.5&&g>=0){const q=g/d;slowN=q<.6?slowN+1:0;flow=slowN>=2?Math.max(.05,q):1;}else{slowN=0;flow=1;}pt=t;pc=c;}}

// ── 영웅 ──
let plan=null,bow=null,inner=false;
const say=(k,e)=>{const was=inner;inner=true;try{if(e)G(()=>window.__STORYWORLD_SOUND_SPACE_R4120__.at(e));return G(()=>sound(k)?.catch?.(()=>{}));}finally{inner=was;}};
/* 사용자가 준 활 소리(R1476)는 평타에 쓰라고 올린 것인데, 먼저 있던 R787 이 평타를 제 소리로 바꿔 가로채 한 번도 나지 않았다 */
const bowKind=()=>G(()=>soundProfiles.r542Bow[0].r1476,false)?'r542Bow':G(()=>soundProfiles.r787Atk_hunter.length,0)?'r787Atk_hunter':G(()=>soundProfiles.r542Bow.length,0)?'r542Bow':'attack';
/* 슬레이어의 줄은 R1476 이 수시로 다시 써 넣으므로 줄을 바꾸지 않고 부를 때 이름을 바꾼다 */
const big=()=>G(()=>soundProfiles.r4700Heavy.length,0)>0,great=()=>big()&&G(()=>soundProfiles.r546Atk_slayer.every(q=>/r1476\/sfx\/light-/.test(q.path)),false);
const atkKind=key=>{if(key==='slayer'&&great())return 'r4700Heavy';const k='r546Atk_'+key;return G(()=>soundProfiles[k].length,0)?k:'attack';};
function hero(t){const S=SYNC(),w=G(()=>S?.swing?.(),null),k=G(()=>String(player.hero),'');
 if(w&&G(()=>S?.pending?.(),false)){if(!plan||plan.at!==w.at)plan={at:w.at,due:w.at+w.lead,key:w.hero,kind:w.heavy&&w.hero==='hwando'&&big()?'r4700Heavy':atkKind(w.hero),done:false,muted:false};
  if(!plan.done){const r=riseOf(plan.kind,.03),at=plan.due-(r+(BLADE.has(plan.key)?RULE.blade:0))*flow;if(t>=at-.008){plan.done=true;stats.early++;say(plan.kind==='r4700Heavy'?plan.kind:'attack');}}}
 if(bow){const L=G(()=>BOW().inspect().lead,null);/* 부른 공격이 다 끝난 지금은 화살을 들고 있는지 알 수 있다 */if(bow.due===null)bow.due=L&&!L.skill&&L.rel>bow.from?L.rel:-1e9;if(bow.room!==G(()=>room,null)||t<bow.from-.01)bow=null;else if(t>=bow.due-riseOf(bow.kind,0)*flow-.008||!L){const q=bow.kind;bow=null;stats.bow++;say(q==='r542Bow'?q:'attack');}}
 if(k!==hero.was){hero.was=k;learn(atkKind(k));learn('r546Atk_ego');learn('r546Atk_persona');learn('r787Atk_hunter');learn('r542Bow');learn('r4700Heavy');}}
/* 엔진이 닿는 순간에 부르는 공격 소리: 벌써 냈으면 한 번만 거른다 */
const spent=()=>plan&&plan.done&&!plan.muted&&G(()=>SYNC().releasing(),false)===true&&G(()=>SYNC().swing().at,null)===plan.at;

// ── 적 ──
const seen=new WeakMap();let recent=[],strikeNow=null;
const major=e=>!!(e.boss||e.midboss),plain=e=>!!e&&e.hp>0&&!e.deadRecorded&&!e.summon&&!e.ally&&!e.hero&&!e.r763Ally&&!e.r61Clone&&e.spawnState!=='hidden'&&e.spawnState!=='dead'&&fin(e.x)&&fin(e.y);
const quiet=()=>G(()=>!started||!!modal||!!loading||document.hidden||!settings.sound||!(player.hp>0),true);
const windup=(e,a)=>{const W=a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup;return fin(W)?W:null;};
const real=a=>!!a&&!a.r286Fake&&!a.storyWorldPose5&&fin(a.elapsed);
/* 이 공격이 닿는 때들(공격 시작부터, 초). 두 번 치는 보스 기술은 둘 */
function lands(e,a){const W=windup(e,a);if(W===null)return[];const again=a.r4093?.again;return again>0?[W,W+again]:[W];}
function swing(e,heavy,t){while(recent.length&&t-recent[0]>=RULE.window)recent.shift();if(recent.length&&t<recent[0])recent=[];if(!major(e)&&(recent.length>=RULE.crowd||recent.length&&t-recent[recent.length-1]<RULE.gap)){stats.crowded++;return;}recent.push(t);stats.swings++;say('r4128Swing_'+(heavy?'h':'l'),e);}
function foes(t){const list=G(()=>room.enemies,null);if(!Array.isArray(list)||quiet())return;const p=player;
 for(const e of list){const a=e&&e.attack;if(!a||!real(a)||!plain(e))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>(major(e)?RULE.far:RULE.near))continue;
  let s=seen.get(e);if(!s||s.a!==a)seen.set(e,s={a,n:0,at:lands(e,a),el:a.elapsed,t,rate:1});if(s.n>=s.at.length)continue;
  /* 첫 보스의 막기 연습(R2071)처럼 치기 바로 앞에서 적의 시간만 느려져도: 지금 흐르는 빠르기로 남은 때를 센다 */if(t>s.t){s.rate=Math.max(.05,Math.min(1.5,(a.elapsed-s.el)/(t-s.t)));s.el=a.elapsed;s.t=t;}
  const W=s.at[s.n],heavy=major(e)||s.at[0]>=RULE.heavy,left=(W-a.elapsed)/(W>a.elapsed?s.rate*flow:1);
  if(left>.7)continue;/* 아직 멀었다: 소리가 서는 때는 길어야 .6초 */if(left<-.02){s.n++;continue;}if(s.n===0&&W<RULE.least)continue;
  if(left<=riseOf('r4128Swing_'+(heavy?'h':'l'),heavy?.1:.07)+RULE.swing+.008){s.n++;swing(e,heavy,t);}}}
/* 지금 막 때린 적: 닿는 때를 지나는 공격을 가진 가장 가까운 적 */
function striker(){const list=G(()=>room.enemies,null);if(!Array.isArray(list))return null;const p=player;let best=null,bd=1e9;for(const e of list){const a=e&&e.attack;if(!real(a)||!plain(e)||!lands(e,a).some(W=>Math.abs(a.elapsed-W)<=RULE.same))continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;best=e;}}return best;}
const MISS=new Set(['ignored','invulnerable','parried','missed','blocked',false]);/* melee-hitfx-r1340 과 같은 셈 */
const ownerOf=s=>{if(!s||typeof s!=='object')return null;const list=G(()=>room.enemies,null)||[];if(list.includes(s))return s;const id=s.owner??s.ownerId;return id===undefined?null:list.find(e=>e&&e.id===id)||null;};
const body=k=>G(()=>soundProfiles[k].length,0)?k:'r4700Metal';/* 그 재질의 소리가 없는 판에서도 조용해지지 않게 */
let landAt=-1e9;
function landed(e){const t=T();if(t<landAt)landAt=-1e9;if(strikeNow&&strikeNow.e===e)strikeNow=null;if(t-landAt<RULE.land)return;landAt=t;stats.lands++;const m=G(()=>WEIGHT().pure.materialOf(e),'flesh');say(body(major(e)?'r4131Blow_'+(m==='flesh'||m==='metal'||m==='wood'?m:'stone'):'r4700Land_'+m),e);}

/* 보스가 내려찍은 것이 빗나가면 땅을 친다. 그 밖의 헛침은 바람 소리뿐 */
const SLAM=/^(crush|chop|slam|stomp)/;
function missed(){const s=strikeNow;if(!s)return;strikeNow=null;stats.misses++;const a=s.e.attack;if(major(s.e)&&s.e.hp>0&&SLAM.test(String(a?.r4093?.move||'')))say(body('r4131Blow_stone'),s.e);}

// ── 잇기 ──
const MATS=['flesh','metal','stone','wood','glass','shade'],DIR='assets/r4128/sfx/';
function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;try{for(const m of MATS)soundProfiles['r4700Land_'+m]=[1,2].map(v=>({key:`r4700-land-${m}-${v}`,path:`${DIR}body-${m}-l${v}.ogg`,gain:.6,r541:true}));
  /* 사용자가 준 센 베기 소리(R1476): 두 손 대검인 슬레이어의 평타와 환도의 마무리 내려치기(R4096)에. 예전에는 슬레이어도 가벼운 칼 소리를 냈다 */const big=[1,2].map(v=>({key:`r4700-heavy-${v}`,path:`assets/r1476/sfx/heavy-${v}.ogg`,gain:.72,r541:true,r1476:true}));soundProfiles.r4700Heavy=big;
  if(soundProfiles.swMetal?.length)soundProfiles.r4700Metal=soundProfiles.swMetal.map(r=>({...r}));
  const C=G(()=>window.__STORYWORLD_SFX_COMFORT__.aliases,null);if(C)for(const m of MATS)delete C['r4700Land_'+m];if(C){C.r4700Heavy='attack';C.r542Bow='attack';}}catch(e){fail(e);}}
function heard(kind){/* true = 이 소리는 내지 않는다 */
 if(ATK.test(kind)){if(spent()){plan.muted=true;stats.muted++;return true;}
  if(kind!=='r4700Heavy'&&G(()=>player.hero,'')==='slayer'&&great()){say('r4700Heavy');return true;}
  if(G(()=>player.hero,'')==='hunter'&&!bow&&G(()=>BOW().on(),false)){bow={from:T(),due:null,room:G(()=>room,null),kind:bowKind()};return true;}
  return false;}
 if(METAL.test(kind)){const e=striker();if(e){strikeNow={e,t:T()};stats.metal++;return true;}
  const list=G(()=>room.enemies,null)||[];if(list.some(e=>e&&(e.rangedWindup>0||e.lastAttackKind==='ranged')&&plain(e))){stats.thrown++;say('r4128Swing_l');return true;}
  if(G(()=>soundProfiles.r4700Metal.length,0)){say('r4700Metal');return true;}}
 return false;}
function install(){
 if(typeof audioBuffer==='function'){const b=audioBuffer;audioBuffer=function(path){const r=b.apply(this,arguments);return heads.has(path)&&r?Promise.resolve(r).then(trim):r;};}
 if(typeof sound==='function'){const b=sound;sound=function(kind,...a){if(!inner&&typeof kind==='string')try{if(heard(kind))return Promise.resolve();}catch(e){fail(e);}return b.call(this,kind,...a);};}
 if(typeof hurt==='function'){const b=hurt;hurt=function(v,src,...a){const r=b.call(this,v,src,...a);try{if(r!==undefined&&!MISS.has(r)||r===undefined&&v>0){const e=ownerOf(src),q=e&&e.attack;if(q&&real(q)&&plain(e)&&!src.r61Shot&&!G(()=>projectiles.includes(src),false)&&lands(e,q).some(W=>Math.abs(q.elapsed-W)<=.35))landed(e);}}catch(e){fail(e);}return r;};}
 if(typeof tick==='function'){const b=tick;tick=function(...a){const r=b.apply(this,a);try{const t=T();pace(t);hero(t);foes(t);missed();}catch(e){fail(e);}return r;};for(const k of Object.keys(b))try{tick[k]=b[k];}catch(_){}}
 apply();learn('r4128Swing_l');learn('r4128Swing_h');}
if(on){apply();if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);apply();stand.clear();hero.was=null;return r;};}
 const go=()=>{try{install();}catch(e){fail(e);}};if(document.readyState==='complete')go();else addEventListener('load',()=>setTimeout(go,0),{once:true});}
window.__STORYWORLD_STRIKE_SOUND_R4700__=Object.freeze({revision:REV,owns:()=>on,apply,pure:Object.freeze({rise,trim,RULE}),inspect:()=>({revision:REV,on,stats:{...stats},stand:Object.fromEntries(stand),heads:[...heads],lastError,directListeningVerified:false})});
})();
