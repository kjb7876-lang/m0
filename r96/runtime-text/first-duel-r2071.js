// R2071 — 처음 배우는 흐름. 사용자 2026-12-24 "첫30분초고품질작업까지", "스토리모드이런곳에서는 순수 몹과의 일기토와 디테일에도 집중".
//  새 플레이어는 거점에서 아무 말 없이 시작해, 첫 지역에 들어서면 적 여섯을 한꺼번에 만났다. 조작은 메뉴 안 '조작과 진행' 글에만 있었다.
//  ① 첫 상대: 정원 들머리에서 가장 가까운 무리의 근위 한 명(우두머리 아님)을 길 위로 데려와 따로 세운다. 체력·피해·속도·수는 그대로이고 자리와 무리만 바뀐다.
//  ② 때맞춘 안내: 걷기, 건너가기, 베기, 막기, 비키기를 그 일이 필요한 순간에 하나씩. 해내면 사라지고 다시 나오지 않는다. 못 해도 네 번 지나가면 물러난다.
//     새 영웅은 다섯 번이면 근위를 쓰러뜨린다. 그래서 순서를 고집하지 않는다: 누가 칼을 들면 막기(배웠으면 비키기)가 먼저, 아니면 베기. 다 못 배웠으면 다음 상대, 다음 지역(dist02 까지)에서 이어 배운다.
//  ③ 막기·비키기를 처음 할 때만(각 두 번) 상대의 공격이 닿기 직전을 늦춘다. 늦춘 동안 누르면 받아치기 판정(.25초) 안이다. 판정·피해 값은 바꾸지 않는다.
//  이미 깬 지역이 있는 저장이 하나라도 있으면(다시 하는 사람) 아무것도 하지 않는다. 길잡이·협동·영화 모드에서도 쉰다. 새 키는 없다.
//  끄기: localStorage 'storyworld.r2071.duel'='off'. 배운 것: 'storyworld.r2071.learned'. 점검: __STORYWORLD_FIRST_DUEL_R2071__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_FIRST_DUEL_R2071__)return;
const REV='R2071-first-duel-1',KEY='storyworld.r2071.duel',MEM='storyworld.r2071.learned',D=document,W=window;
const RULE=Object.freeze({walk:2.5,ahead:7.7,near:3.6,meet:7.2,hits:3,tries:4,cue:.22,slow:.18,slowMax:1.5,slowUses:2,praise:950,told:2700,crowd:2,boss:7.77});
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},$=id=>D.getElementById(id),fin=Number.isFinite,hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const stats={placed:0,slows:0,shown:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,160);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
// ── 배운 것 ──
let mem=G(()=>JSON.parse(localStorage.getItem(MEM)||'null'),null)||{};
const keep=()=>G(()=>localStorage.setItem(MEM,JSON.stringify(mem)));
const PLAYED=/"progress":\{"STORY":\{[^{}]*true/;/* 저장 글 안에 깬 지역이 있는가. 저장이 커서 통째로 풀지 않는다 */
const veteran=()=>G(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/save/.test(k)&&PLAYED.test(localStorage.getItem(k)||''))return true;}return false;},false);
const touch=()=>D.body.classList.contains('mobile-live-r63');/* 휴대폰은 스스로 베고 막기 단추가 없다 */
const steps=()=>touch()?['walk','gate','dodge']:['walk','gate','hit','guard','dodge'];
const solo=()=>{const m=G(()=>W.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';},cinema=()=>G(()=>W.__STORYWORLD_CINEMA_MODE_R370__.prefs().on===true,false);
const story=()=>G(()=>layer,'')==='STORY'&&!G(()=>room.survivalR600||room.towerR193,false);
const active=()=>on&&mem.on===1&&!mem.done&&solo()&&!cinema()&&story();
/* R4099: 이야기 자막(R450)과 같은 자리에 겹쳐 둘 다 읽을 수 없었다 → 자막이 걷힐 때까지 안내도 늦추기도 쉰다 */
const reading=()=>$('r450Beat')?.style?.opacity==='1';
function learn(k){if(mem[k])return;mem[k]=1;if(steps().every(s=>mem[s]))mem.done=1;keep();run.tries=0;run.uses=0;run.slow=0;if(k==='hit')run.foeHp.clear();}
function finish(){if(mem.done)return;mem.done=1;keep();}
const run={hits:0,tries:0,uses:0,slow:0,last:null,foeHp:new Map(),attack:null,now:false,told:0,praise:null,until:0,room:null};
// ── 첫 상대 ──
const plain=e=>!!e&&e.hp>0&&e.spawnState==='active'&&!e.boss&&!e.midboss&&!e.wardChampionR81&&!e.squadLeaderR373&&!e.r61Summoned&&e.ai==='melee';
const seen=new WeakSet();let duelist=null,spot=null;
function along(path,from,len){let a=from,left=len;for(const b of path){const d=hyp(a,b);if(d>=left)return{x:a.x+(b.x-a.x)*left/d,y:a.y+(b.y-a.y)*left/d};left-=d;a=b;}return null;}
function stage(r){if(seen.has(r))return;seen.add(r);duelist=null;spot=null;if(r.cleared||!Array.isArray(r.enemies)||r.kills>0||r.minionKills>0)return;
 const h={x:player.x,y:player.y},home=e=>e.r373Anchor||{x:e.homeX,y:e.homeY},rows=r.enemies.filter(e=>plain(e)&&e.squadR373).sort((a,b)=>hyp(home(a),h)-hyp(home(b),h));if(!rows.length)return;
 const squad=rows.filter(e=>e.squadR373===rows[0].squadR373),e=squad[squad.length-1],c=home(e);if(hyp(c,h)<RULE.ahead+3)return;/* 무리가 이미 코앞이면 떼어 놓을 자리가 없다 */
 const raw=findPath(h,c,r,.31),path=(Array.isArray(raw)?raw:[]).filter(p=>p&&fin(p.x+p.y));path.push(c);
 for(const len of [RULE.ahead,RULE.ahead+.5,RULE.ahead-.4,RULE.ahead+1]){const p=along(path,h,len);if(!p||blocked(p.x,p.y,.45,r)||hyp(p,c)<4)continue;
  e.x=e.homeX=p.x;e.y=e.homeY=p.y;e.nav=[];e.stuck=0;spot={};e.squadR373=null;e.spawnState='hidden';e.explorationGroup=(e.explorationGroup||r.id)+':r2071';e.direction=facing(h.x-e.x,h.y-e.y);duelist=e;stats.placed++;return;}}
/* R170 은 지역에 다 들어선 뒤 무리 없는 몹을 맵 먼 곳으로 다시 흩는다(room.r170Spread). 그 일이 끝날 때까지(몇 장면, 가림막 뒤) 첫 상대를 숨겨 두면
   첫 상대도, 나머지 몹들의 자리도 바뀌지 않는다. 흩기를 끈 설정이면 1.2초 뒤에 나온다 */
function release(){const s=spot;if(s.at===undefined)s.at=time;if(room.r170Spread!==room.id&&time-s.at<1.2)return;spot=null;if(duelist.spawnState==='hidden')duelist.spawnState='active';}
// ── 지금 무엇을 알려 줄까 ──
const near=()=>{const l=G(()=>liveEnemies(),[]).filter(e=>e.spawnState==='active'&&hyp(e,player)<RULE.near+.6);return l;};
const CLASS=new Set(['dist00','dist01','dist02']),waits=e=>G(()=>W.__STORYWORLD_DUEL_R1685__.state(e)==='wait',false);/* 차례를 기다리는 적(R1685)은 세지 않는다 */
const wind=e=>e.attack&&!e.attack.committed?(e.attack.castWindup150??(e.attack.shape154||e.combatProfile?.attackShape)?.windup)-e.attack.elapsed:null;
function gateNear(){const R=W.__STORYWORLD_ROUTES_R72__;return G(()=>(R.visibleDirections()||[]).some(d=>{const s=R.status(d);return s.open&&s.point&&hyp(s.point,player)<2.1;}),false);}
function want(){if(!active()||reading()||G(()=>guide,false))return null;const z=G(()=>room.id,null);
 if(z==='hub'){if(!mem.gate&&gateNear())return'gate';return mem.walk?null:'walk';}
 if(!CLASS.has(z))return null;
 const m=steps(),live=G(()=>liveEnemies(),[]).filter(e=>e.spawnState==='active'),close=near().filter(e=>!waits(e)),few=close.length>0&&close.length<=RULE.crowd,
  def=run.told>=RULE.boss?null:m.find(k=>(k==='guard'||k==='dodge')&&!mem[k])||null,/* 보스전 내내 화면 아래를 차지하던 것 → 이만큼 보이고 물러나 다음 지역에서 잇는다 */can=!!def&&few&&!(def==='dodge'&&player.blinkCD>.3),hit=m.includes('hit')&&!mem.hit&&!G(()=>auto,false)&&live.some(e=>hyp(e,player)<RULE.meet);
 if(can&&(!hit||close.some(e=>wind(e)!==null)))return def;
 if(hit)return'hit';
 return null;}
// ── 매 순간 ── 돌려주는 값은 이번에 흐를 게임 시간
function step(dt){if(!active()||!G(()=>started&&!modal&&!loading&&player.hp>0,false)){run.now=false;return dt;}
 if(run.room!==room){if(run.room&&run.room.id==='hub'&&room.id!=='hub'&&!mem.gate)learn('gate');run.room=room;run.told=0;run.last=null;run.foeHp.clear();if(room.id==='dist00')stage(room);else if(room.id!=='hub'&&!CLASS.has(room.id)){finish();return dt;}}
 if(!mem.walk){const p={x:player.x,y:player.y};if(run.last&&!G(()=>guide,false)){const d=hyp(p,run.last);if(d<1){run.walked=(run.walked||0)+d;if(run.walked>=RULE.walk)learn('walk');}}run.last=p;}
 if(!CLASS.has(room.id)){run.now=false;return dt;}
 if(spot)release();
 if(reading()){run.now=false;return dt;}
 let foe=null,left=null;for(const e of near()){const w=wind(e);if(w!==null&&(left===null||w<left)){foe=e;left=w;}}
 const t=want();if((t==='guard'||t==='dodge')&&near().some(e=>e.boss))run.told+=dt;
 if(!mem.hit){const F=run.foeHp;for(const e of room.enemies)if(!F.has(e)&&e.hp>0&&e.spawnState==='active')F.set(e,e.hp);/* 쓰러진 적은 그 자리에서 목록에서 빠지므로 따로 들고 센다. 쓰러뜨려도 배운 것 */
  for(const [e,h] of F){if(e.hp<h-1&&hyp(e,player)<RULE.meet&&(e.hp<=0||++run.hits>=RULE.hits)){learn('hit');break;}if(e.hp<=0)F.delete(e);else F.set(e,e.hp);}}
 // 공격 한 번이 그냥 지나가면 한 번으로 센다
 if(foe&&foe.attack!==run.attack){run.attack=foe.attack;if((t==='guard'||t==='dodge')&&++run.tries>RULE.tries){learn(t);run.now=false;return dt;}}
 const ready=t==='guard'&&!player.guard||t==='dodge'&&!(player.blinkCD>0);run.now=!!foe&&ready&&left<=RULE.cue&&left>0;
 if(!run.now){if(run.slow>0){run.slow=0;run.uses++;}return dt;}
 if(run.uses>=RULE.slowUses||run.slow>=RULE.slowMax||G(()=>settings.reducedMotion,false))return dt;/* 움직임 줄이기면 늦추지 않는다(R1564b 와 같게) */
 if(!run.slow)stats.slows++;run.slow+=dt;return dt*RULE.slow;}
function praise(b,s){run.praise={b,s};run.until=performance.now()+(s?RULE.told:RULE.praise);run.since=performance.now();}
/* 설명이 붙은 한마디는 읽을 만큼 머물되, 다음 공격이 오면 1초 남짓 뒤 '지금' 에 자리를 내준다 */
function saying(n){return run.praise&&n<run.until&&!(run.now&&n>run.since+1200)?run.praise:null;}
// ── 화면 ──
const KR=()=>G(()=>W.__STORYWORLD_KEYS_R291__.table,null)||{attack:['a'],blink:['s'],guard:['d'],interact:['c']},cap=k=>String(KR()[k]?.[0]||'').toUpperCase();
const blade=()=>G(()=>{const h=HEROES[player.hero];return !!h.melee||h.type==='blade'||h.type==='heavy';},true);
function text(k){const m=touch();
 if(k==='walk')return m?{k:[],b:'걷기',s:'가고 싶은 곳을 누르면 걸어갑니다'}:{k:['↑','←','↓','→'],b:'걷기',s:'방향키 또는 가고 싶은 바닥 누르기'};
 if(k==='gate')return m?{k:[],b:'건너가기',s:'문을 누르면 다음 기억으로 건너갑니다'}:{k:[cap('interact')],b:'건너가기',s:'다음 기억으로 이어지는 문입니다'};
 if(k==='hit')return{k:[cap('attack')],b:blade()?'베기':'쏘기',s:blade()?'누르고 있으면 이어서 벱니다':'누르고 있으면 이어서 쏩니다'};
 if(k==='guard')return{k:[cap('guard')],b:'막기',s:'닿기 직전에 공명 방어를 쓰면 받아칩니다'};
 return{k:m?[]:[cap('blink')],b:'비키기',s:m?'휘두르는 순간 오른쪽 회피 단추를 누르세요':'휘두르는 순간 블링크로 비켜섭니다'};}
const SERIF='"Nanum Myeongjo","SWFace","Noto Serif KR",AppleMyungjo,Batang,serif',INK='"SWInk","Nanum Brush Script","Nanum Myeongjo",serif',B='html #x2071';
const css=[
 [B,`position:absolute;left:50%;bottom:calc(var(--x2071b,0px) + 10px);transform:translate(-50%,10px);z-index:19;display:grid;grid-template-columns:auto auto;align-items:center;justify-content:center;column-gap:16px;padding:16px 64px 15px;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .28s ease,transform .28s ease,visibility 0s .28s;background:radial-gradient(50% 50% at 50% 50%,rgba(6,7,9,.86),rgba(6,7,9,.6) 55%,rgba(6,7,9,0))`],
 [B+'.on','opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .28s ease,transform .28s ease'],
 [B+' .k','display:grid;grid-template-columns:repeat(3,30px);gap:4px;grid-row:1/3'],[B+' .k.one','display:block'],[B+' .k:empty','display:none'],
 [B+' .k i',`display:flex;align-items:center;justify-content:center;width:30px;height:28px;font:700 15px/1 ${SERIF};color:#f4e7cb;background:#14110fe6;border:1px solid #c0924c;border-bottom-width:3px;border-radius:3px`],
 [B+' .k i:first-child:not(:only-child)','grid-column:2'],[B+' .k i:nth-child(2)','grid-column:1'],
 [B+' .k.one i','width:52px;height:48px;font-size:25px;border-bottom-width:4px;border-radius:4px'],
 [B+' b',`font:400 40px/.95 ${INK};color:#fbf1dd;text-shadow:0 2px 12px #000;white-space:nowrap`],
 [B+' small',`grid-column:2;font:700 14px/1.4 ${SERIF};color:#d9c8a2;text-shadow:0 1px 6px #000;white-space:nowrap`],
 [B+'.now .k i','background:#d6ad67;color:#17120c;transform:translateY(3px);border-bottom-width:1px;margin-bottom:3px'],[B+'.now b','color:#ffd98a'],
 [B+'.ok .k','display:none'],[B+'.ok','grid-template-columns:auto;justify-items:center'],[B+'.ok b,'+B+'.ok small','grid-column:1'],
 ['html body.mobile-live-r63 #x2071','bottom:calc(var(--x2071b,0px) + 16px);padding:10px 44px'],['html body.mobile-live-r63 #x2071 b','font-size:32px;grid-column:1/3;justify-self:center'],['html body.mobile-live-r63 #x2071 small','font-size:13px;grid-column:1/3'],
 ['html body:not(.mobile-live-r63):has(#x2071.on) #noticeShelfR63R2>:is(#hint,#toast)','opacity:0!important;transition:opacity .25s ease'],/* R2077: 배우는 안내와 아래 한 줄이 겹치지 않게 한 번에 하나만 */
 ['html .x2071ring','outline:3px solid #ffd98a!important;outline-offset:3px;border-radius:50%']
].map(([s,d])=>s+'{'+d+'}').join('\n')+'\n@media (prefers-reduced-motion:reduce){'+B+'{transition-duration:.01s!important}}';
let box=null,sig='';
function ensure(){if(box&&box.isConnected)return box;const s=$('stage');if(!s)return null;if(!$('x2071Css')){const c=D.createElement('style');c.id='x2071Css';c.textContent=css;(D.head||D.documentElement).appendChild(c);}
 box=D.createElement('div');box.id='x2071';box.setAttribute('role','status');box.innerHTML='<span class="k"></span><b></b><small></small>';s.appendChild(box);sig='';return box;}
const busy=()=>G(()=>!!modal||!!loading||!!storyScene,false)||D.body.classList.contains('x2069card')||!!$('r1138Curtain')||D.getElementsByClassName('r2066fade').length>0||!!($('r309v')||$('r309')||$('r368v')||$('r369v')||$('r372v'))||D.body.classList.contains('r376cine');
const ringed=()=>[...D.querySelectorAll('button')].find(b=>b.textContent.trim()==='회피'&&b.getBoundingClientRect().width>0);
let cur=null;
function paint(){try{const n=performance.now(),pr=saying(n),k=busy()||reading()||!G(()=>started&&player.hp>0,false)?null:pr?'ok':want();if(!k&&!box)return;const e=ensure();if(!e)return;
 const ring=k==='dodge'&&touch()?ringed():null;for(const b of D.querySelectorAll('.x2071ring'))if(b!==ring)b.classList.remove('x2071ring');if(ring)ring.classList.add('x2071ring');
 e.classList.toggle('on',!!k);e.classList.toggle('now',!!k&&!pr&&run.now);if(k&&k!==cur)stats.shown++;cur=k;if(!k)return;
 const t=pr?{k:[],b:pr.b,s:pr.s||''}:text(k),b=run.now&&!pr?'지금':t.b,g=[t.k.join(),b,t.s,!!pr].join('|');if(g===sig)return;sig=g;e.classList.toggle('ok',!!pr);
 const kk=e.children[0];kk.className='k'+(t.k.length===1?' one':'');kk.textContent='';for(const c of t.k){const i=D.createElement('i');i.textContent=c;kk.appendChild(i);}e.children[1].textContent=b;e.children[2].textContent=t.s;
 const s=$('stage').getBoundingClientRect(),f=D.querySelector('body>footer')?.getBoundingClientRect();e.style.setProperty('--x2071b',Math.max(0,Math.round(s.bottom-Math.min(s.bottom,f&&f.height&&!touch()?f.top:s.bottom)))+'px');
 }catch(e){fail(e);}}
// ── 잇기 ──
let installed=false;
function install(){if(installed||typeof tick!=='function'||typeof hurt!=='function'||typeof newGame!=='function')return;installed=true;const old=veteran();
 const bt=tick,tw=function(dt,...a){let d=dt;if(on)try{d=step(dt);}catch(e){fail(e);}return bt.call(this,d,...a);};
 const bh=hurt,hw=function(damage,source,...a){const g=!!player?.guard,r=bh.call(this,damage,source,...a);if(on)try{if(active()&&CLASS.has(room.id)&&g&&r!=='ignored'&&r!=='invulnerable'){const first=!mem.guard;if(r==='parried'){learn('guard');if(first)praise('받아쳤다');}else if(first){run.blocks=(run.blocks||0)+1;praise('막았다','조금 더 늦게 누르면 받아칩니다');if(run.blocks>1)learn('guard');}}}catch(e){fail(e);}return r;};
 const bb=blink,bw=function(...a){const hot=on&&G(()=>active()&&CLASS.has(room.id)&&!mem.dodge&&near().some(e=>wind(e)!==null),false),cd=+player?.blinkCD||0,r=bb.apply(this,a);if(hot&&player.blinkCD>cd)try{learn('dodge');praise('비켰다');}catch(e){fail(e);}return r;};
 const bn=newGame,nw=function(...a){if(on&&!old&&!mem.done&&!mem.on){mem={on:1};keep();}run.room=null;run.walked=0;return bn.apply(this,a);};
 for(const [w,b] of [[tw,bt],[hw,bh],[bw,bb],[nw,bn]])for(const k of Object.keys(b))try{w[k]=b[k];}catch(_){}
 tick=tw;hurt=hw;blink=bw;newGame=nw;setInterval(paint,80);}
try{install();}catch(e){fail(e);}/* 다 받기 전에 '처음부터 시작'을 눌러도 배우는 흐름이 켜지게 바로 잇는다 */
if(!installed)addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
W.__STORYWORLD_FIRST_DUEL_R2071__=Object.freeze({revision:REV,KEY,MEM,RULE,PLAYED,along,set(v){on=!!v;G(()=>on?localStorage.removeItem(KEY):localStorage.setItem(KEY,'off'));if(!on&&box)box.classList.remove('on','now');return on;},
 inspect:()=>({revision:REV,on,installed,active:G(active,false),want:G(want,null),mem:{...mem},now:run.now,hits:run.hits,tries:run.tries,uses:run.uses,duelist:duelist&&{id:duelist.id,name:duelist.name,x:duelist.x,y:duelist.y,hp:duelist.hp},stats:{...stats},lastError})});
})();
