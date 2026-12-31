// R4290 손: 게임 안에서 도는 자동 플레이어. 사람처럼 키만 누르고(방향키·A·S·D·Q·W·E·R·F·Space), 누른 것을 장면 번호와 함께 적는다. 게임의 난수는 건드리지 않고 제 난수를 쓴다.
//  갈래: manual 직접 조작(반자동·길잡이 끔, 갈 길을 모를 때만 길잡이로 걸음) · semi 반자동(공격은 저절로, 걷기는 직접) · guide 길잡이에 맡김 · monkey 아무 키나 마구
//  BOT.start(spec) → BOT.step(dt) 를 되풀이 → BOT.report(). replay 를 주면 봇은 생각하지 않고 적힌 대로만 누른다.
(()=>{'use strict';if(window.BOT)return;const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},hyp=Math.hypot,ST=k=>window['__STORYWORLD_'+k+'__'];
const CODE={ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight',' ':'Space',Escape:'Escape',Enter:'Enter'};
function send(type,key){const code=CODE[key]||'Key'+key.toUpperCase();if(typeof KeyboardEvent==='function'){document.body.dispatchEvent(new KeyboardEvent(type,{key,code,bubbles:true,cancelable:true}));return;}
 let stop=false;const ev={type,key,code,repeat:false,target:document.body,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){stop=true;}};for(const o of [document,window])for(const f of [...(o._events?.[type]||[])]){if(stop)return;f.call(o,ev);}}
let S=null;
const DIRS=[['ArrowRight'],['ArrowRight','ArrowDown'],['ArrowDown'],['ArrowDown','ArrowLeft'],['ArrowLeft'],['ArrowLeft','ArrowUp'],['ArrowUp'],['ArrowUp','ArrowRight']];
const act={down(k){if(!S.held.has(k)){S.held.add(k);S.in.push([S.n,'d',k]);send('keydown',k);}},up(k){if(S.held.delete(k)){S.in.push([S.n,'u',k]);send('keyup',k);}},tap(k){act.down(k);act.up(k);},guide(v){if(guide!==v){S.in.push([S.n,'g',v?1:0]);setGuide(v);}}};
const setGuide=v=>{const a=auto;guide=v;auto=v?true:a;guideTimer=0;G(()=>ST('GUIDE_R77').syncGuide());};
function walk(d){const w=d===null?[]:DIRS[d];for(const k of ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'])if(!w.includes(k))act.up(k);for(const k of w)act.down(k);S.dir=d;}
// 세계 방향 → 화면에서 가장 가까운 여덟 방향
const toward=(dx,dy)=>{const sx=dx-dy,sy=(dx+dy)*.5;return (Math.round(Math.atan2(sy,sx)/(Math.PI/4))+8)%8;};
const live=()=>(room?.enemies||[]).filter(e=>e.hp>0&&!e.deadRecorded&&(e.spawnState===undefined||e.spawnState==='active'));
const winding=e=>!!(e.attack&&!e.attack.storyWorldPose5||e.rangedWindup>0||e.r1210?.mode==='windup');
function think(){const p=player,t=S.t,R=S.rnd,range=G(()=>HEROES[p.hero].range,2),melee=range<4;if(t<S.next)return;S.next=t+.1+R()*.14;
 if(S.mode==='monkey'){const r=R();if(r<.3)walk(R()<.2?null:Math.floor(R()*8));else if(r<.36)act.tap(' ');else if(r<.38)act.guide(!guide);else if(r<.42)act.tap('Escape');else if(r<.45)act.tap(['m','p','e'][Math.floor(R()*3)]);else if(r<.55){if(S.held.has('d'))act.up('d');else act.down('d');}else if(r<.75){if(S.held.has('a'))act.up('a');else act.down('a');}else act.tap('sqwerf'[Math.floor(R()*6)]);return;}
 if(S.mode==='guide'){act.guide(true);return;}
 // 사거리와 눈에 보이는 가까운 적
 const L=live().map(e=>({e,d:hyp(e.x-p.x,e.y-p.y)})).filter(o=>o.d<10&&(!o.e.boss||room.engaged||o.d<5)).sort((a,b)=>a.d-b.d),o=L.find(o=>G(()=>clearLine(p,o.e,room),true))||L[0],foe=o?.e;
 if(!foe||o.d>8.5){S.away??=t;if(t-S.away>.8){walk(null);act.up('a');act.guide(true);}return;}S.away=undefined;act.guide(false);
 if(auto!==(S.mode==='semi'))act.tap(' ');
 if(S.mode==='manual')act.down('a');
 if(S.held.has('d')&&t>=S.guardEnd)act.up('d');
 const hot=L.filter(o=>winding(o.e)&&o.d<(o.e.big||o.e.boss?5:3.2));
 if(hot.length&&t>S.dodgeAt){S.dodgeAt=t+.7+R()*1.2;const r=R();if(r<S.care*.6){const e=hot[0].e,s=R()<.5?1:-1;walk(toward(-(e.y-p.y)*s,(e.x-p.x)*s));if(p.blinkCD<=0)act.tap('s');S.keep=t+.3;return;}if(r<S.care*.85){act.down('d');S.guardEnd=t+.2+R()*.4;}}
 if(S.mode==='manual'&&R()<.25){const k='qwerf'[Math.floor(R()*5)];act.tap(k);}
 if(t<S.keep)return;const want=melee?range*.7:range*.65;
 if(o.d>want){let q=foe;if(!G(()=>clearLine(p,foe,room),true)){const P=G(()=>findPath({x:p.x,y:p.y},{x:foe.x,y:foe.y},room,.3),[]);if(P?.length)q=P.find(a=>hyp(a.x-p.x,a.y-p.y)>.4)||P[0];}walk(toward(q.x-p.x,q.y-p.y));}
 else if(!melee&&o.d<range*.35&&R()<.6)walk(toward(p.x-foe.x,p.y-foe.y));
 else if(R()<S.fidget){walk(Math.floor(R()*8));S.keep=t+.2+R()*.6;}
 else walk(null);
 // 같은 데서 못 나아가면 사람처럼 이리저리 비벼 본다
 if(S.dir!==null){if(hyp(p.x-S.mx,p.y-S.my)>.5){S.mx=p.x;S.my=p.y;S.mt=t;}else if(t-S.mt>1.2&&o.d>want){walk(Math.floor(R()*8));S.keep=t+.35;}}else{S.mx=p.x;S.my=p.y;S.mt=t;}}
function skip(){for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene&&player.hp>0&&!loading)closePanel(true);}
// 덧씌우기들이 스스로 센 오류도 본다. 처음 켰을 때의 값에서 늘어난 것만
const ERR=()=>{const m={};for(const k of S.keys){const o=window[k];let s=null;try{s=typeof o.stats==='function'?o.stats():null;if(!s||!('errors' in s)){const i=o.inspect();s={...i,...(i.stats||{}),lastError:i.lastError??i.stats?.lastError};}}catch(_){}const n=Array.isArray(s?.errors)?s.errors.length:s?.errors;if(n>0)m[k]=[n,s.lastError||(Array.isArray(s.errors)?s.errors.at(-1):'')];}return m;};
function errors(){const out=errors.q.splice(0);while(S.eN<window.__botErrors().length)out.push(window.__botErrors()[S.eN++]);if(S.n%30===0)for(const [k,[n,m]] of Object.entries(ERR()))if(n>(S.e0[k]||0)){S.e0[k]=n;out.push(k.replace(/^__STORYWORLD_|__$/g,'')+': '+(typeof m==='string'?m:JSON.stringify(m)||'오류 셈 늘어남'));}return typeof KeyboardEvent==='function'?out:out.filter(m=>!FAKE.test(m));}errors.q=[];
// Node 하네스에 없는 브라우저 기능 탓에 나는 오류는 게임 고장이 아니다(MANUAL_R274 의 style·FIRST_DUEL_R2071 의 className 은 innerHTML 로 만든 자식이 없어서. 브라우저에서는 안 남을 확인)
const FAKE=/NodeFilter|insertBefore|cloneNode|\.before is not|createElementNS|is not a constructor|\.(getClientRects|matches|go) is not a function|MANUAL_R274: .*reading 'style'|FIRST_DUEL_R2071: .*setting 'className'|WebGL|getContext/;
window.__botErrors=()=>errorsList();const errorsList=(0,eval)('(()=>errors)');
// 벽과 닫힌 문만 본다: 투사체는 원래 조형물 위로 지나가는데 clearLine 은 조형물도 막힘으로 세어 거짓 신고가 났다(#2176 blastShut 과 같은 기준, 가는 줄 .05)
function shut(a,b){const L=room?.exploration,A=window.StoryPhase1;if(!L||typeof A?.explorationBlocked!=='function')return !clearLine(a,b,room);const D=[...(L.worldR74?.doors||[]),...(L.hospitalDoorsB3||[])],n=Math.max(1,Math.ceil(hyp(b.x-a.x,b.y-a.y)/.1));
 for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(A.explorationBlocked(L,x,y,.05))return true;for(const d of D){const q=d.axis==='x';if(Math.abs(q?y-d.y:x-d.x)<=d.width/2+.05&&Math.abs(q?x-d.x:y-d.y)<=(+d.depth||.24)/2+.05&&blocked(x,y,.05,room))return true;}}return false;}
function frame(){const p=player,R=ST('MOB_RULES_R2680'),slow=S.n%6===0,dirs=[...S.held].filter(k=>k[0]==='A'),rows=[];
 for(const e of room.enemies){const o=S.mob.get(e)||{};S.mob.set(e,o);if(e.spawnState!==undefined&&e.spawnState!=='active'&&e.hp>0)continue;if(!(e.hp>0)&&o.gone)continue;o.gone=!(e.hp>0);const d=hyp(e.x-p.x,e.y-p.y),big=!!(e.boss||e.midboss||e.persona||e.wardChampionR81);
  if(slow&&d<12||o.los===undefined||e.hp<o.hp){o.los=G(()=>clearLine(e,p,room),true);o.shut=!o.los&&shut(p,e);o.wall=G(()=>blocked(e.x,e.y,.12,room),false)&&!G(()=>e.flying||e.fly,false);o.awake=big?room.engaged===true||!!e.midboss&&d<7:G(()=>!R.resting(e)&&(R.mode(e)??'chase')==='chase',true);}
  const row={id:String(e.id),name:e.name||'?',x:e.x,y:e.y,hp:e.hp,max:e.maxHp,big,plain:!big&&G(()=>R.ordinary(e),true)!==false,atk:winding(e)||big&&e.cd>(o.cd??1e9)+.05?1:0,com:e.attack?.committed||/* 원거리 준비는 0 까지 세면 쏜 것 */e.rangedWindup>0&&e.rangedWindup<=.07||e.r1210&&e.r1210.mode&&e.r1210.mode!=='windup'?1:0,knock:e.knockTimer>0||e.r3740Knock>0?1:0,hit:e.hitTimer>0||e.stunned>0?1:0,awake:o.awake,los:o.los,shut:o.shut,wall:o.wall};o.cd=e.cd;o.hp=e.hp;/* 다음 공격까지 시간이 다시 늘었으면 무언가를 한 것 */rows.push(row);}
 if(slow)S.early=G(()=>{const f=ST('WORLD_COMBAT_R78').state(room).phase;return f&&f!=='boss'&&f!=='clear'&&f!=='done'&&room.enemies.some(e=>e.boss&&e.hp>0&&e.spawnState==='hidden'&&hyp(e.x-p.x,e.y-p.y)<9&&clearLine(p,e,room));},false);
 return {t:S.t,clock:time,early:!!S.early,open:!!(modal||loading||storyScene),p:{x:p.x,y:p.y,hp:p.hp,max:maxHP(),want:dirs.length&&!modal&&!loading?dirs:null,busy:/* 보스 구역에 들어서면 문 안쪽 자리로 옮겨진다 */hyp(p.x-17.5,p.y-20.5)<.3||p.dashAnim>0||p.skillAnim>0||p.ultimateAnim>0||p.attackAnim>0||p.ego>0||p.samong>0||p.invincible>0||S.warp>S.t,bound:G(()=>p.swapBind>0||p.bind>0||ST('COMBAT_R137').state().bound===true,false),wall:G(()=>blocked(p.x,p.y,.2,room),false)},guide,kills:S.kills,phase:G(()=>ST('WORLD_COMBAT_R78').state(room)?.phase,'')+'/'+room.id+'/'+(room.objective?'':'-'),dealt:S.dealt,by:S.by,errors:errors(),foes:rows};}
const mix=(h,v)=>{h^=v|0;return Math.imul(h,16777619)>>>0;};
window.BOT={shut,
 // 그 지역까지 이야기로 온 셈 치기: 앞 지역은 깬 것으로, 레벨은 그 지역에 맞게, 점수는 게임이 스스로 찍게(R4230 hard.cjs 와 같음)
 past({zone:z}){world={};const o=ST('STORY_PROFILE_R54').campaignOrder.map(x=>x.id||x),n=o.indexOf(z);if(n<0)throw Error('없는 지역 '+z);o.forEach((id,i)=>{progress.STORY[id]=i<n;if(i<=n){visited.add('STORY:'+id);if(i<n){player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);}}else delete progress.STORY[id];});serializeSave();/* 진짜 브라우저는 화면을 계속 그리고 있어 방을 비우면 게임이 멈춘다 */if(typeof KeyboardEvent!=='function')room=null;},
 enter:s=>enterRegion(s.zone,null,{fastTravelR63:true,layer:'STORY',difficultyR63:s.tier}),
 grow({zone:z,lv}){if(zone!==z)throw Error('지역에 못 들어감 '+zone);const L=lv||ST('PROGRESSION_R62').mapLevel(z,'STORY');let pts=0;for(let i=1;i<L;i++)pts+=1+16*(1+Math.floor(i/7));player.level=L;player.points=pts;for(let k=0;k<400&&player.points>0;k++){const q=player.points;ST('AUTOLEVEL_R237').step(true);if(player.points===q)break;}player.hp=maxHP();player.ego=0;player.samong=0;auto=false;guide=false;},
 start(spec){let s=((spec.seed>>>0)*7919+13)>>>0;const keysE=Object.keys(window).filter(k=>/^__STORYWORLD_/.test(k)&&(typeof window[k]?.stats==='function'||typeof window[k]?.inspect==='function'));
  S={...spec,rnd:()=>{s=(Math.imul(s,1103515245)+12345)>>>0;return (s>>>8)/16777216;},n:0,t:0,t0:time,care:0,fidget:0,in:[],held:new Set(),dir:null,next:0,dodgeAt:0,guardEnd:0,keep:0,mx:player.x,my:player.y,mt:0,mob:new WeakMap(),kills:0,dealt:0,warp:0,by:'',hash:2166136261,lost:0,low:1,hits:0,lostBy:{},near:0,most:0,boss:null,deaths:0,keys:keysE,e0:{},eN:0};
  // 살피는 데 들지 않는 것만 고른다: inspect 가 느린 것(5ms 넘음)은 뺀다 → 시계 대신 늘 같은 목록이 되도록 errors 칸이 있는 것만
  /* 씨앗마다 솜씨가 다르다: 잘 피하는 사람, 그냥 때리는 사람 */S.care=.1+.8*S.rnd();S.fidget=.02+.1*S.rnd();
  S.keys=keysE.filter(k=>{try{const o=window[k];const st=typeof o.stats==='function'?o.stats():null;if(st&&'errors' in st)return true;const i=o.inspect?.();return !!i&&('errors' in i||i.stats&&'errors' in i.stats);}catch(_){return false;}});for(const [k,[n]] of Object.entries(ERR()))S.e0[k]=n;S.eN=errorsList().length;S.W=new BOT_WATCH.Watch();S.re=spec.replay?.slice()||null;
  if(!window.__botHook){window.__botHook=1;const h=hurt;hurt=function(v,src,...a){const b=player.hp,r=h.call(this,v,src,...a);if(S&&player.hp<b){const f=(b-player.hp)/maxHP();S.hits++;S.by=String(src?.name||src?.kind||src?.type||'?').slice(0,24);S.lostBy[S.by]=(S.lostBy[S.by]||0)+f;}return r;};
   const he=hitEnemy;hitEnemy=function(e,...a){const b=e?.hp,r=he.call(this,e,...a);if(S&&e){if((e.boss||e.midboss)&&b>0)S.dealt++;}return r;};
   const ke=killEnemy;killEnemy=function(...a){if(S)S.kills++;return ke.apply(this,a);};
   const mv=typeof enterRegion==='function'?enterRegion:null;if(mv)enterRegion=function(...a){if(S)S.moves=(S.moves||0)+1;return mv.apply(this,a);};}
  return S.keys.length;},
 step(dt){/* 보스 등장 컷신은 건너뛴다(화면 박자로 도는 것이라 이 판에서는 끝나지 않는다) */G(()=>{const C=ST('BOSS_CINEMATIC_R568');if(C.inspect().active)C.skip();});if(S.re){while(S.re.length&&S.re[0][0]<=S.n){const [,k,v]=S.re.shift();S.in.push([S.n,k,v]);if(k==='d'){S.held.add(v);send('keydown',v);}else if(k==='u'){S.held.delete(v);send('keyup',v);}else setGuide(!!v);}}
  else if(!loading&&player.hp>0)try{think();}catch(e){errors.q.push('봇 '+(e.stack||e));}
  const r=room,h0=player.hp;try{tick(dt);}catch(e){errors.q.push('tick '+(e?.stack||e));}
  skip();S.t+=dt;S.n++;const f=frame();if(room!==r)S.W.last=null;S.W.see(f);
  const p=player,m=f.p.max;if(p.hp<h0)S.lost+=(h0-Math.max(0,p.hp))/m;S.low=Math.min(S.low,Math.max(0,p.hp/m));let near=0;for(const e of f.foes)if(e.hp>0&&hyp(e.x-p.x,e.y-p.y)<8){near++;}S.near+=near;S.most=Math.max(S.most,near);
  const B=S.boss;if(!B){const b=room.id===S.zone&&G(()=>ST('WORLD_COMBAT_R78').state(room)?.phase,'boss')==='boss'&&room.enemies.find(e=>(e.boss||e.midboss)&&e.hp>0&&room.engaged&&e.spawnState==='active'&&hyp(e.x-p.x,e.y-p.y)<9);if(b)S.boss={e:b,t:S.t,lost0:S.lost,low:p.hp/m};}else if(!B.end){B.low=Math.min(B.low,p.hp/m);if(!(B.e.hp>0))B.end=S.t;}
  S.hash=mix(mix(mix(mix(S.hash,p.x*1e4),p.y*1e4),p.hp*100),f.foes.reduce((a,e)=>a+e.x*1e3+e.y*1e2+e.hp,0));
  return [p.hp,zone,progress.STORY?.[S.zone]?1:0,loading?1:0,S.t];},
 died(){S.deaths++;for(const k of [...S.held])act.up(k);},
 state:()=>S,
 report(){const B=S.boss,r=v=>+v.toFixed(2);return {frames:S.n,time:r(S.t),lost:r(S.lost),low:r(S.low),hits:S.hits,kills:S.kills,near:r(S.near/Math.max(1,S.n)),most:S.most,deaths:S.deaths,level:player.level,maxhp:Math.round(maxHP()),boss:B?{name:B.e.name,sec:r((B.end??S.t)-B.t),left:r(Math.max(0,B.e.hp)/B.e.maxHp),low:r(B.low),lost:r(S.lost-B.lost0)}:null,atk:{start:S.W.atkS,done:S.W.commit,cut:S.W.cut},by:Object.fromEntries(Object.entries(S.lostBy).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>[k,r(v)])),at:[r(player.x),r(player.y),zone],hash:S.hash.toString(16),found:S.W.found,inputs:S.in};}
};
})();
