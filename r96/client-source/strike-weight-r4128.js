/* R4128 칼이 몸에 닿는 무게 · R4129 적의 예고 소리 · R4130 회복음 몰림 (사용자 2026-12-31 소리 70점 목표, 비교 영상 뒤 "응 개선판이 낫긴함" → 다음 단계).
 *  재 보니(qa/r4128, 적 두세 마리와 싸우는 장면): 타격음에서 무게를 만드는 150~400Hz 가 전체보다 13~16dB 작았고, 적이 공격을 준비할 때 나는 소리는 영웅 소리에 묻혀 0dB 도 보태지 못했다.
 *  무게: 영웅의 적중음(R785)을 낼 때 맞은 몸의 재질(살·쇠·돌·나무·유리·그림자)에 맞는 몸통을 한 소리로 섞는다. 소리 자리·간격은 그대로. 기술·세 번째 이어 베기·쓰러뜨리는 한 방은 센 몸통.
 *  예고: 준비가 .4초 넘는 공격은 차오르는 소리가 때리는 순간에 꼭대기가 되게 거꾸로 맞춰 낸다. 그 순간 휘두르는 바람 소리. 쇠·짐승·그림자·보스·쏘는 공격이 다르다.
 *  수: 예고는 .45초 넘게 띄우고 3초에 넷까지. 가까운 적이 넷을 넘으면 큰 공격(.7초 이상)만.
 *  회복: 틱마다 조금씩 차오를 때 1초 남짓마다 울리던 회복음을 최대 체력의 8% 가 모이거나(2초에 한 번까지) 6초가 지날 때만. 한 번에 크게 회복하면 바로.
 *  R4131(타격 순간을 재던 작업의 부탁): 싸우는 동안에는 한 번에 크게 찰 때만 회복음. 간격에 걸려 소리가 없던 둘째 칼에 짧은 소리 r4131Tap. 보스 팔이 닿는 둔한 소리 r4131Blow_<wood|flesh|metal|stone> 는 부르는 쪽이 쓴다.
 *  R4132: 보스 고유 기술(R1346)·장면 공격(R3050)은 e.attack 을 쓰지 않아 예고음이 없었다 → 그쪽이 시전하는 순간 cast(보스, 닿기까지 남은 초들, {scene}) 를 부른다. 예고음의 꼭대기가 첫 번째로 닿는 때에 오고, 제 소리가 없는 고유 기술은 닿는 소리(셋까지)도 낸다.
 * 판정·속도·체력·서사 음성은 그대로. 끄기: localStorage storyworld.r4128.weight='off'. 귀로 듣는 검증은 하지 못했다.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_STRIKE_WEIGHT_R4128__)return;
let on=true;try{on=localStorage.getItem('storyworld.r4128.weight')!=='off';}catch(_){}
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},stats={layered:0,taps:0,lands:0,plain:0,tells:0,swings:0,crowded:0,heals:0,healsHeld:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const fin=Number.isFinite,DIR='assets/r4128/sfx/',MATS=['flesh','metal','stone','wood','glass','shade'],TYPES=['blade','beast','shade','doom','shot'],RISES=Object.freeze([.4,.7,1.1,1.6]);
const RULE=Object.freeze({near:9,shot:14,few:4,heavy:.7,gap:.45,window:3,most:4,late:.035,body:Object.freeze({l:1.1,h:1.7}),cache:40,heal:.08,healGap:2,healWait:6,fight:3,tap:.07,tapGap:.16,land:.3,lands:3});

// ── 재질 ── 보스는 타격 그림(R2950)과 같은 표
const BOSS={ember:'stone',bark:'wood'},RE=[['glass',/유리|거울|결정|약병|립스틱|웃는 가면/],['stone',/가고일|석상|조각상|기둥(?!\s?(주문사|화염술사))|돌(?!격)/],
 ['metal',/기계|로봇|사이보그|드론|보행기|프레임|코어|집행핵|연산핵|전극|방화벽|수호병|수호기사|근위|갑옷|기사|호위병|강철|수문장|태엽|칼날|포탑/],['wood',/나무|뿌리|덩굴|가시/],['shade',/망령|잔영|잔향|혼령|유령|안개|그림자|환각|환영|공허|악몽|공포|한탄|비명|파동|신호|잔류|잔재/]];
const mats=new Map();
function materialOf(e){const name=e&&typeof e.name==='string'?e.name:'';if(!name)return'flesh';if(e.boss||e.midboss){const P=G(()=>window.__STORYWORLD_BOSS_IMPACT_R2950__.pure,null);if(P&&G(()=>P.known(name),false)){const m=P.matOf(name);return BOSS[m]||(MATS.includes(m)?m:'flesh');}}
 let m=mats.get(name);if(!m){m=(RE.find(r=>r[1].test(name))||['flesh'])[0];if(mats.size>600)mats.clear();mats.set(name,m);}return m;}

// ── 타격음에 몸통 섞기 ──
/* 몸통을 섞는 적중음: 몹 소리(r955)·처치음(r785)·칼 영웅의 적중음(r1476, 이름에 영웅이 없다). RANG 은 그 밖에 사용자가 고른 빗방울·화살 적중음까지 '소리가 난 칼'로 친다 */
const HIT=/\/(hit|hitbig)(-[a-z]+)?-\d+\.ogg$|\/kill-\d+\.ogg$/,RANG=/\/(rain-|bow)?(hit|hitbig)(-[a-z]+)?-\d+\.ogg$|\/kill-\d+\.ogg$/,mixed=new Map();let cur=null,bodied=false,rangAt=-1e9,landAt=-1e9,tapAt=-1e9;
const chan=b=>{const a=b.getChannelData(0);if(b.numberOfChannels<2)return a;const c=b.getChannelData(1),o=new Float32Array(a.length);for(let i=0;i<o.length;i++)o[i]=(a[i]+c[i])/2;return o;};
const power=(a,n)=>{let s=0;n=Math.min(n,a.length);for(let i=0;i<n;i++)s+=fin(a[i])?a[i]*a[i]:0;return Math.sqrt(s/Math.max(1,n));};
function layer(hit,body,weight){const ac=audioContext,sr=hit.sampleRate,h=chan(hit),b0=chan(body),k=body.sampleRate/sr,bn=Math.floor(b0.length/k),n=Math.max(h.length,bn);/* 처음 한 번만 섞고 기억한다 */if(!(h.length>8&&bn>8))return hit;
 const w=Math.round(.12*sr),ph=power(h,w),pb=power(b0,Math.round(w*k));if(!(ph>1e-6&&pb>1e-6))return hit;const g=RULE.body[weight]*ph/pb,out=ac.createBuffer(1,n,sr),o=out.getChannelData(0);let top=0;
 const bl=b0.length-1;o.set(h);if(k===1)for(let i=0;i<bn;i++)o[i]+=b0[i]*g;else for(let i=0;i<bn;i++){const p=i*k,j=p|0,f=p-j;o[i]+=(b0[j]*(1-f)+(j<bl?b0[j+1]:0)*f)*g;}
 for(let i=0;i<n;i++){let a=o[i];if(a<0)a=-a;if(a>top)top=a;else if(a!==a)o[i]=0;}
 if(top>.8)for(let i=0;i<n;i++)o[i]*=.8/top;return out;}
function heavy(path,e){return/\/(hitbig|kill)-/.test(path)||!(e.hp>0)||G(()=>player.combo>0&&player.combo%3===0,false);}
function strike(base,path,e){const w=heavy(path,e)?'h':'l',m=materialOf(e),bp=`${DIR}body-${m}-${w}${+(/(\d+)\.ogg$/.exec(path)?.[1]||1)%2?1:2}.ogg`,key=path+'|'+bp;const had=mixed.get(key);if(had&&had.ac===audioContext){mixed.delete(key);mixed.set(key,had);stats.layered++;return had.p;}
 const p=Promise.all([base(path),Promise.resolve(base(bp)).catch(()=>null)]).then(([h,b])=>{if(!h||!b){mixed.delete(key);stats.plain++;return h;}try{return layer(h,b,w);}catch(err){fail(err);return h;}});
 mixed.set(key,{ac:audioContext,p});while(mixed.size>RULE.cache)mixed.delete(mixed.keys().next().value);stats.layered++;return p;}

/* 피해가 들어갔는데 적중음이 간격에 걸려 나지 않았으면 짧은 몸통만 낸다. 한순간의 여러 피해·떼로 몰린 싸움에는 내지 않는다 */
function land(e){const t=G(()=>time,0),since=t-landAt;landAt=t;if(t<rangAt||t<tapAt)rangAt=tapAt=-1e9;
 if(!(since>=RULE.tap)||t-rangAt<RULE.tap||t-tapAt<RULE.tapGap||t-rangAt>.6||crowd()>RULE.few)return;tapAt=t;stats.taps++;G(()=>window.__STORYWORLD_SOUND_SPACE_R4120__.at(e));G(()=>sound('r4131Tap')?.catch?.(()=>{}));}
function crowd(){const p=player;let n=0;for(const o of G(()=>room.enemies,[])||[])if(plain(o)&&Math.hypot(o.x-p.x,o.y-p.y)<=RULE.near)n++;return n;}

// ── 예고 ──
const seen=new WeakMap();let last=-1e9,recent=[];
const plain=e=>!!e&&e.hp>0&&!e.deadRecorded&&!e.summon&&!e.ally&&!e.hero&&!e.r763Ally&&!e.r61Clone&&e.spawnState!=='hidden'&&e.spawnState!=='dead'&&fin(e.x)&&fin(e.y);
const quiet=()=>G(()=>!started||!!modal||!!loading||document.hidden||!settings.sound||!(player.hp>0),true),major=e=>!!(e.boss||e.midboss);
function typeOf(e,ranged){if(major(e))return'doom';if(ranged)return'shot';const m=materialOf(e);return m==='metal'||m==='stone'?'blade':m==='shade'||m==='glass'?'shade':'beast';}
/* 남은 시간에 들어가는 가장 긴 것 */
const rise=left=>{for(let i=RISES.length-1;i>=0;i--)if(RISES[i]<=left+RULE.late)return i;return-1;};
function say(kind,e){if(!G(()=>soundProfiles[kind].length,0))return;G(()=>window.__STORYWORLD_SOUND_SPACE_R4120__.at(e));G(()=>sound(kind)?.catch?.(()=>{}));}
function room4(t){while(recent.length&&t-recent[0]>=RULE.window)recent.shift();return t-last>=RULE.gap&&recent.length<RULE.most;}
function tell(e,s,left,ranged,near,t){if(s.told)return;if(s.pick===undefined){s.pick=rise(left);s.ok=s.pick>=0&&(major(e)||near<=RULE.few||left>=RULE.heavy);if(s.pick>=0&&!s.ok)stats.crowded++;}
 if(!s.ok||left>RISES[s.pick]+.004)return;if(left<RISES[s.pick]-RULE.late){s.pick=rise(left);if(s.pick<0){s.ok=false;return;}if(left>RISES[s.pick]+.004)return;}
 if(!room4(t))return;s.told=true;last=t;recent.push(t);stats.tells++;say('r4128Tell_'+typeOf(e,ranged)+'_'+(s.pick+1),e);}
function scan(){const list=G(()=>room.enemies,null);if(!Array.isArray(list)||quiet())return;const p=player,t=G(()=>time,0);if(t<last){last=-1e9;recent=[];}let near=-1;
 for(const e of list){if(!e)continue;const a=e.attack,r=e.rangedWindup>0?e.rangedWindup:0;if(!a&&!r){if(seen.has(e))seen.delete(e);continue;}if(!plain(e))continue;
  const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>(r||e.boss?RULE.shot:RULE.near))continue;
  if(near<0){near=0;for(const o of list)if(plain(o)&&Math.hypot(o.x-p.x,o.y-p.y)<=RULE.near)near++;}
  const id=a&&a.id!==undefined?a.id:'r';let s=seen.get(e);if(!s||s.id!==id||id==='r'&&r>s.left+.05)seen.set(e,s={id,left:0});
  if(a&&!a.r286Fake&&!a.storyWorldPose5&&fin(a.elapsed)){const W=a.castWindup150??(a.shape154||e.combatProfile?.attackShape)?.windup;if(!fin(W))continue;const left=W-a.elapsed;if(left>0)tell(e,s,left,false,near,t);
   else if(s.told&&!s.swung){s.swung=true;if(left>-.1&&!window.__STORYWORLD_STRIKE_SOUND_R4700__?.owns()/* R4700 이 닿기 전에 미리 낸다 */){stats.swings++;say('r4128Swing_'+(major(e)||W>=RULE.heavy?'h':'l'),e);}}}
  else if(r&&!a){tell(e,s,r,true,near,t);s.left=r;}}}

const casts=[];
function cast(e,leads,o){if(!on||!e||typeof e!=='object'||!Array.isArray(leads))return;const t=G(()=>time,0),at=[];for(const v of leads.filter(v=>fin(v)&&v>=0&&v<30).sort((a,b)=>a-b))if(!at.length||t+v-at[at.length-1]>=RULE.land)at.push(t+v);
 if(!at.length)return;const i=casts.findIndex(c=>c.e===e);if(i>=0)casts.splice(i,1);casts.push({e,at:at.slice(0,o?.scene?1:RULE.lands),first:at[0],scene:!!o?.scene,s:{left:0},from:t});if(casts.length>6)casts.shift();}
const THUD={flesh:'flesh',metal:'metal',wood:'wood'};
function castStep(){if(!casts.length)return;const t=G(()=>time,0),list=G(()=>room.enemies,null);if(quiet())return;
 for(let i=casts.length-1;i>=0;i--){const c=casts[i];if(t<c.from-.01||!Array.isArray(list)||!list.includes(c.e)||!plain(c.e)){casts.splice(i,1);continue;}
  const left=c.first-t;if(left>0)tell(c.e,c.s,left,false,0,t);while(c.at.length&&t>=c.at[0]-.001){const late=t-c.at.shift();if(!c.scene&&late<.1){stats.lands++;say('r4131Blow_'+(THUD[materialOf(c.e)]||'stone'),c.e);}}
  if(!c.at.length&&left<=0)casts.splice(i,1);}}

// ── 회복음 ── 지난번 울린 뒤로 차오른 양을 모은다
let hpSeen=null,healed=0,jump=0,healAt=-1e9;
function track(){const h=G(()=>player.hp,null);if(fin(h)){if(hpSeen!==null&&h>hpSeen)healed+=jump=h-hpSeen;hpSeen=h;}}
function healOk(){jump=0;track();const t=G(()=>time,0),full=G(()=>maxHP(),0)||G(()=>player.maxHp,0);if(t<healAt)healAt=-1e9;const fight=t>=landAt&&t-landAt<RULE.fight;if(!(full>0)||jump>=full*RULE.heal||!fight&&(healed>=full*RULE.heal&&t-healAt>=RULE.healGap||t-healAt>=RULE.healWait)){healed=0;healAt=t;stats.heals++;return true;}stats.healsHeld++;return false;}

// ── 잇기 ──
const row=(n,gain)=>({key:'r4128-'+n,path:DIR+n+'.ogg',gain,r541:true});
function apply(){if(!on||typeof soundProfiles==='undefined'||!soundProfiles)return;try{
  for(const t of TYPES)RISES.forEach((_,i)=>{soundProfiles[`r4128Tell_${t}_${i+1}`]=[row(`tell-${t}-${i+1}`,.8)];});for(const w of['l','h'])soundProfiles['r4128Swing_'+w]=[row(`swing-${w}1`,.6),row(`swing-${w}2`,.6)];
  for(const m of['wood','flesh','metal','stone'])soundProfiles['r4131Blow_'+m]=[row(`blow-${m}-1`,.8),row(`blow-${m}-2`,.8)];soundProfiles.r4131Tap=['flesh-l1','flesh-l2'].map(n=>row('body-'+n,.5));
  for(const m of MATS)for(const v of['l1','l2','h1','h2'])G(()=>register(`${DIR}body-${m}-${v}.ogg`,'audio','sfx r4128 '+m));for(const k in soundProfiles)if(/^r41(28|31)/.test(k))for(const r of soundProfiles[k])G(()=>register(r.path,'audio','sfx r4128'));
  const C=G(()=>window.__STORYWORLD_SFX_COMFORT__.aliases,null);if(C)for(const t of TYPES)for(let i=1;i<=4;i++)C[`r4128Tell_${t}_${i}`]='boss';if(C)C.r4131Tap='enemyHit';/* 길이 상한 1.7초 */
 }catch(e){fail(e);}}
let warmed='',warmAt=-1e9;
function warm(){const t=G(()=>time,0);if(t-warmAt<1&&t>=warmAt)return;warmAt=t;if(!G(()=>audioUnlocked,false)||typeof audioBuffer!=='function')return;const list=G(()=>room.enemies,[])||[],M=new Set(),Y=new Set();for(const e of list)if(plain(e)){M.add(materialOf(e));Y.add(typeOf(e,false));}
 const key=[...M,...Y].sort().join();if(!key||key===warmed)return;warmed=key;const get=p=>G(()=>Promise.resolve(audioBuffer(p)).catch(()=>{}));for(const m of M)for(const v of['l1','l2','h1','h2'])get(`${DIR}body-${m}-${v}.ogg`);for(const y of Y)for(let i=1;i<4;i++)get(`${DIR}tell-${y}-${i}.ogg`);for(const w of['l1','l2','h1','h2'])get(`${DIR}swing-${w}.ogg`);}
if(on){apply();
 if(typeof setupAudio==='function'){const b=setupAudio;setupAudio=function(){const r=b.apply(this,arguments);apply();return r;};}
 if(typeof hitEnemy==='function'){const b=hitEnemy;hitEnemy=function(e){const was=cur,wasB=bodied,hp=e?.hp;bodied=false;cur=e&&typeof e==='object'?e:null;let r;try{r=b.apply(this,arguments);}finally{cur=was;bodied=wasB;}if(hp>0&&e.hp<hp)try{land(e);}catch(err){fail(err);}return r;};}
 const go=()=>{
  if(typeof audioBuffer==='function'){const b=audioBuffer;audioBuffer=function(path){if(cur&&typeof path==='string'&&RANG.test(path)){const e=cur;rangAt=G(()=>time,0);if(!bodied&&HIT.test(path))try{bodied=true;return strike(q=>b.call(this,q),path,e);}catch(err){fail(err);}}return b.apply(this,arguments);};}
  if(typeof sound==='function'){const b=sound;sound=function(kind){if(kind==='swHeal'){let ok=true;try{ok=healOk();}catch(err){fail(err);}if(!ok)return Promise.resolve();}return b.apply(this,arguments);};}
  if(typeof tick==='function'){const b=tick;tick=function(dt){const r=b.apply(this,arguments);try{track();scan();castStep();warm();}catch(err){fail(err);}return r;};}apply();};
 if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});}
window.__STORYWORLD_STRIKE_WEIGHT_R4128__=Object.freeze({enabled:()=>on,apply,cast,pure:Object.freeze({materialOf,typeOf,rise,layer,RULE,RISES}),inspect:()=>({on,cached:mixed.size,stats:{...stats},lastError,directListeningVerified:false})});
})();
