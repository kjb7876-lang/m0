/* R4126·R4127 찌그러진 효과음 바꿔 끼우기와 몬스터 울음 (사용자 2026-12-31 "효과음 뒷부분이 좀 깨지는 느낌나고 듣기 거슬리는데",
 * "몬스터소리 하울링등 여러 몹소리 넣지않았나 그건 왜 사용안하냐", "늑대으르렁이 하울링임").
 *  파일: 옛 다듬기에서 꼭대기가 잘린 33개를 같은 원본으로 다시 다듬은 것(assets/r4127/sfx, scripts/build-sfx-r4127.py)으로 부른다. 옛 파일은 그대로 둔다.
 *  발견: 몹이 영웅을 알아채면 무리에서 한 마리가 먼저 울고, 여럿이면 조금 뒤 다른 한 마리가 받아 운다. 늑대·사냥개는 사용자가 준 늑대 소리 전체(하울링).
 *  공격 준비: 몹 고유 공격 소리를 싸움이 붐벼도 들리는 등급으로. 늑대·고블린은 으르렁과 무는 소리가 한 줄에서 번갈아 난다. 맞을 때·죽을 때는 R955 그대로.
 *  수: 울음은 0.6초 넘게 띄우고 8초에 넷까지, 같은 종류는 8초에 한 번(받아 울기 하나 더), 같은 몹은 20초에 한 번.
 * 목소리가 없는 몹(물건·종이·결정·기계)은 울지 않는다. 판정·행동·서사 음성은 그대로. 끄기: localStorage storyworld.r4127.cry='off'. 귀로 듣는 검증은 하지 못했다.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_CRY_R4127__)return;
let on=true;try{on=localStorage.getItem('storyworld.r4127.cry')!=='off';}catch(_){}
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},stats={cries:0,answers:0,dropped:0,swapped:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const DIR='assets/r4127/sfx/',R955=()=>window.__STORYWORLD_SFX_R955__;

// ── 파일 ──
const FIXED={r542:'crush-1 roar-1',r543:'growl-1 growl-2 growl-3 goblin-1 thunder-1 thunder-2',r544:'hit-body hit-beast hit-spirit death-body death-beast death-slime hurt-hwando hurt-hunter',
 r546:'atk-hwando-1 atk-slayer-1 atk-slayer-2 atk-seoha-1 atk-seoha-2 sp-hwando-1 sp-hwando-2 sp-lauren-2 sp-slayer-1 sp-gunner-1 sp-gunner-2 sp-hunter-2 sp-neon-1 sp-seoha-1 parry-1 parry-2 ego-1'};
const REMAP=Object.freeze(Object.fromEntries(Object.entries(FIXED).flatMap(([r,l])=>l.split(' ').map(n=>[`assets/${r}/sfx/${n}.ogg`,`${DIR}${r}-${n}.ogg`]))));
const reg=p=>G(()=>register(p,'audio','sfx r4127 '+p)),row=(k,gain)=>(path,i)=>({key:`r4127-${k}-${i+1}`,path,gain,r541:true}),mine=(...n)=>n.map(x=>DIR+x+'.ogg');
const OWN={howl:mine('howl-1','howl-3','howl-2'),fox:mine('fox-1','fox-2'),goblin:mine('goblin-1','goblin-2'),demon:mine('demon-1','demon-2')};
const BORROW={ghoul:'ghoul',shriek:'screamecho',spider:'spider',dragon:'firedragon',serpent:'serpent'};/* 제 공격 목소리로 운다 */
const GROWL={wolf:'r543Growl',firebeast:'r543Growl',cyborghound:'r543Growl',goblin:'r543Goblin'};
const kindOf=v=>v==='howl'?'r4127Howl':'r4127Call_'+v;
function mix(a,b){const o=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(i<b.length)o.push(b[i]);if(i<a.length)o.push(a[i]);}return o;}
function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;try{
  for(const rows of Object.values(soundProfiles))if(Array.isArray(rows))for(let i=0;i<rows.length;i++){const r=rows[i],to=r&&REMAP[r.path];if(to){rows[i]={...r,path:to,key:(r.key||'')+'-r4127',r4127From:r.path};stats.swapped++;reg(to);}}
  for(const[v,l]of Object.entries(OWN)){const k=kindOf(v);if(!soundProfiles[k]?.length){soundProfiles[k]=l.map(row(k,.6));l.forEach(reg);}}
  const paths=k=>(soundProfiles[k]||[]).map(r=>r.path);
  for(const[v,s]of Object.entries(BORROW)){const k=kindOf(v),l=paths('r955Atk_'+s);if(!soundProfiles[k]?.length&&l.length)soundProfiles[k]=l.map(row(k,.5));}
  for(const s of R955()?.all||[]){const k='r4127Atk_'+s,l=paths('r955Atk_'+s);if(!soundProfiles[k]?.length&&l.length)soundProfiles[k]=mix(l,GROWL[s]?paths(GROWL[s]):[]).map(row(k,.45));}
  if(!soundProfiles.r4127Atk_fox?.length&&paths('r543GrowlHigh').length)soundProfiles.r4127Atk_fox=[...paths('r543GrowlHigh'),...mine('fox-2')].map(row('r4127Atk_fox',.45));
 }catch(e){fail(e);}}

// ── 누가 어떤 목소리인가 ──
const names=new Map();
function voiceOf(name){if(typeof name!=='string'||!name)return null;if(names.has(name))return names.get(name);let v=null;
 if(/여우/.test(name))v='fox';else if(/늑대|사냥개|추적견|사이보그 개/.test(name))v='howl';else if(/고블린/.test(name))v='goblin';else if(/(염소머리|순례|파수)\s?악마|도시짐승|가고일/.test(name))v='demon';
 else{const s=G(()=>R955().slugOf(name),null);v=Object.keys(BORROW).find(k=>BORROW[k]===s)||null;}
 if(names.size>600)names.clear();names.set(name,v);return v;}
const plain=e=>!!e&&!e.boss&&!e.midboss&&!e.summon&&!e.ally&&!e.hero&&!e.r763Ally&&!e.r61Clone,alive=e=>e.hp>0&&!e.deadRecorded&&e.spawnState!=='hidden'&&e.spawnState!=='dead';
/* R955 가 공격 소리를 고를 때 묻는다 */
function attackKind(slug,name){if(!on)return null;const k='r4127Atk_'+(slug==='foxcoin'&&/여우/.test(name)?'fox':slug);return G(()=>soundProfiles[k].length,0)?k:null;}
const owns=e=>on&&plain(e)&&G(()=>{const s=R955().enabled()&&R955().slugOf(e.name);return s in GROWL||s==='foxcoin'&&/여우/.test(e.name);},false)===true;

// ── 발견 ── 0.2초마다 훑는다
const RULE=Object.freeze({near:9,far:16,gap:.6,window:8,most:4,kind:8,again:20,answer:[.65,1.05],late:2});
const now=()=>G(()=>performance.now()/1000,0),seen=new WeakMap(),lastKind={};let queue=[],recent=[],where=null,warmed='';
const quiet=()=>G(()=>!started||!!modal||!!loading||document.hidden||!settings.sound||!(player.hp>0),true);
function aware(e,d){const m=G(()=>window.__STORYWORLD_MOB_RULES_R2680__.mode(e),null);if(m)return m==='notice'||m==='chase';/* 발견 규칙이 없는 곳(무한생존·탑)과 분대로 움직이는 몹 */return d<=RULE.near&&!G(()=>window.__STORYWORLD_MOB_RULES_R2680__.resting(e),false);}
function cry(q,t){G(()=>window.__STORYWORLD_SOUND_SPACE_R4120__.at(q.e));const k=kindOf(q.v);if(!G(()=>soundProfiles[k].length,0))return;recent.push(t);q.answer?stats.answers++:stats.cries++;G(()=>sound(k)?.catch?.(()=>{}));}
function warm(vs){const key=vs.join();if(!key||key===warmed||!G(()=>audioUnlocked,true)||typeof audioBuffer!=='function')return;warmed=key;for(const v of vs)for(const r of soundProfiles[kindOf(v)]||[])G(()=>Promise.resolve(audioBuffer(r.path)).catch(()=>{}));}
function scan(){if(!on)return;try{const r=G(()=>room,null),list=r?.enemies;if(r!==where){where=r;queue=[];}if(!Array.isArray(list)||quiet())return;
  const t=now(),p=player,fresh={},ready={},here=new Set();
  for(const e of list){if(!plain(e)||!alive(e))continue;const v=voiceOf(e.name);if(!v)continue;here.add(v);const d=Math.hypot(e.x-p.x,e.y-p.y);if(!(d<=RULE.far))continue;const s=seen.get(e);
   if(!aware(e,d)){if(s)s.on=false;continue;}(ready[v]||=[]).push(e);if(s?.on)continue;if(s&&t-s.at<RULE.again){s.on=true;continue;}seen.set(e,{on:true,at:t});const f=fresh[v];if(!f||d<f.d)fresh[v]={e,d};}
  warm([...here].sort());
  for(const[v,{e}]of Object.entries(fresh)){if(t-(lastKind[v]??-1e9)<RULE.kind)continue;lastKind[v]=t;queue.push({v,e,at:t});
   const mate=ready[v].find(o=>o!==e);if(mate)queue.push({v,e:mate,answer:true,at:t+RULE.answer[0]+(RULE.answer[1]-RULE.answer[0])*Math.random()});}
  while(recent.length&&t-recent[0]>=RULE.window)recent.shift();
  for(let i=0;i<queue.length;i++){const q=queue[i];if(q.at>t)continue;if(!alive(q.e)||t-q.at>RULE.late){queue.splice(i--,1);stats.dropped++;continue;}
   if(recent.length>=RULE.most||recent.length&&t-recent[recent.length-1]<RULE.gap)break;queue.splice(i,1);cry(q,t);break;}
 }catch(e){fail(e);}}

if(on){apply();if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);apply();return r;};}
 const go=()=>{apply();setInterval(scan,200);setTimeout(apply,1600);};if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});}
window.__STORYWORLD_MOB_CRY_R4127__=Object.freeze({enabled:()=>on,apply,attackKind,owns,remap:REMAP,pure:Object.freeze({voiceOf,RULE}),inspect:()=>({on,queue:queue.length,stats:{...stats},lastError,directListeningVerified:false})});
})();
