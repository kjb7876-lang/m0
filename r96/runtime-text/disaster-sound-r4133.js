/* R4133 소리가 없던 재해 16종에 소리와 예고음 (사용자 2026-12-31 "3,4 70이상목표로 진행" 가운데 소리, 처음 1~2시간과 주요 보스전).
 *  재 보니 재해 22종 가운데 소리가 나는 것은 여섯(R3290·R3295)뿐이었고, 보스 77명 가운데 34명은 부르는 재해가 모두 무음이었다. 첫 보스 뿌리의 문지기(독안개·피의 비·오물·전염병)도 그랬다.
 *  · disaster-r330 의 voice 가 재해를 부를 때 cues 를 묻고 제 대기줄에 넣는다 → 보스가 쓰러지거나 방을 옮기면 남은 소리도 함께 취소된다.
 *  · 파일마다 가장 센 때(HIT_AT)가 재해가 실제로 닿는 때와 맞도록 그만큼 일찍 시작한다. 육망성이 떠 있는 1초 동안 파일을 미리 받는다.
 *  · 첫 한 방에는 R4128 의 예고음(때리는 순간 끝나는 차오르는 소리)을 한 번 부탁한다. 소리 자체가 차오르는 네 종(환각·일식·핵폭발·낙인)과 광폭의 둘째 물결은 빼고.
 *  파일은 scripts/build-sfx-r4133.py 가 이미 갖고 있던 녹음과 코드로 만든다. 규칙은 docs/sound-rules.md 16절. 귀로 듣는 검증은 하지 못했다.
 *  끄기: localStorage storyworld.r4133.sfx = '0'. Canonical source; copied by scripts/sync-r99.py. */
(()=>{'use strict';
if(window.__STORYWORLD_DISASTER_SOUND_R4133__)return;
let on=true;try{on=localStorage.getItem('storyworld.r4133.sfx')!=='0'&&localStorage.getItem('storyworld.r541.sfx')!=='0';}catch(_){}
const DIR='assets/r4133/sfx/',GAIN=.6;
// 파일 이름: [장수, 시작해서 가장 세질 때까지 초]
const FILES={blizzard:[2,.35],poison:[2,.22],bomb:[2,.05],flood:[2,.8],wisp:[3,.67],nukeRise:[1,1.02],nuke:[1,.06],bloodrain:[3,.44],eclipse:[1,.87],filth:[3,.16],plague:[3,.09],confuse:[2,.53],mirage:[2,.8],dread:[2,.05],dreadBig:[1,.05],timeslip:[2,.8],overload:[2,.06],brand:[2,.82]};
// 재해: 육망성이 끝난 뒤 몇 초에 닿는가(disaster-r330 의 위험지대가 실제로 아픈 때 가운데 .6초 넘게 떨어진 것만)
const HITS={blizzard:[1,2.12,3.24],poison:[.8,3.1],bomb:[1.35,1.95],flood:[1],wisp:[1.2,2.16,3.12],nuke:[[2.6,'nukeRise'],2.6],bloodrain:[.95,2.05,3.15,4.25],eclipse:[2.6],filth:[.9,1.58,2.26],plague:[.9,2.09,3.33],confuse:[1,1.6],mirage:[1.15],
 dread:[.6,1.55,2.4,3.15,[3.95,'dreadBig']],timeslip:[1.55,2.39,3.23],overload:[.95,2.2],brand:[2.7,4.4]};
// 첫 한 방의 때(예고음을 맞출 곳)
const FIRST={blizzard:1,poison:.8,bomb:1.35,flood:.55,wisp:1.2,bloodrain:.95,filth:.9,plague:.9,confuse:1,dread:.6,timeslip:1.55,overload:.95,volcano:1.5,tornado:.6,storm:1,meteor:.95,rockfall:.9,quake:.5};
const kindOf=n=>'r4133'+n[0].toUpperCase()+n.slice(1),paths=n=>Array.from({length:FILES[n][0]},(_,i)=>DIR+n+'-'+(i+1)+'.ogg');
const CUES=Object.fromEntries(Object.entries(HITS).map(([k,l])=>[k,l.map(h=>{const [t,n]=Array.isArray(h)?h:[h,k];return Object.freeze([Math.max(0,+(t-FILES[n][1]).toFixed(3)),kindOf(n),n]);})]));
const stats={cast:0,tells:0};let lastError=null;const known=new Set();
function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;
 for(const n of Object.keys(FILES)){const k=kindOf(n);if(soundProfiles[k]?.length)continue;soundProfiles[k]=paths(n).map((path,i)=>({key:k+'-'+(i+1),path,gain:GAIN,r541:true}));
  if(typeof register==='function')for(const r of soundProfiles[k])if(!known.has(r.path)){known.add(r.path);try{register(r.path,'audio','sfx r4133 '+n);}catch(_){}}}}
function warm(list){try{if(typeof audioUnlocked!=='undefined'&&audioUnlocked&&typeof audioBuffer==='function')for(const n of new Set(list.map(c=>c[2])))for(const p of paths(n))Promise.resolve(audioBuffer(p)).catch(()=>{});}catch(e){lastError=String(e?.message||e).slice(0,200);}}
/* lead = 지금부터 육망성이 끝날 때까지. 처음 부를 때는 1초, 광폭의 둘째 물결은 0 */
function cues(k,e,lead){if(!on||typeof k!=='string')return[];
 if(e&&lead>.5&&Object.hasOwn(FIRST,k))try{const w=window.__STORYWORLD_STRIKE_WEIGHT_R4128__;if(w?.cast){w.cast(e,[lead+FIRST[k]],{scene:true});stats.tells++;}}catch(err){lastError=String(err?.message||err).slice(0,200);}
 const list=Object.hasOwn(CUES,k)?CUES[k]:null;if(!list)return[];stats.cast++;warm(list);return list.map(c=>[c[0],c[1]]);}
if(on){apply();if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);apply();return r;};}window.addEventListener?.('load',apply,{once:true});}
window.__STORYWORLD_DISASTER_SOUND_R4133__=Object.freeze({revision:'R4133-disaster-sound-1',enabled:()=>on,apply,cues,inspect:()=>({on,stats:{...stats},lastError,directListeningVerified:false})});
})();
