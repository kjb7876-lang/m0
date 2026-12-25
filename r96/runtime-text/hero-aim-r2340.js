// R2340 겨눌 적이 없을 때의 공격 방향, 그리고 화살·기술 탄이 나가 보이는 자리
//  (사용자 2026-12-25 "헌터가 기본공격시 적이없는경우에는 화살이 윗쪽에서 나가는 버그수정 항상활은 활시위쪽에서 나가도록,영웅들 공격과 공격이펙트관련 각종버그 전수조사 디버깅개선")
//  헤드리스 전수 측정(qa/r2340, 영웅 열 명 × 여덟 방향)에서 나온 두 갈래:
//  ① 빈 공격의 방향: 엔진 storyAim22 는 키가 떨어져 있으면 p.currentVisualSector(여덟 방향)를 읽는데, 그 값은 그림을 고를 때만 적힌다.
//     칼 영웅(환도·슬레이어·EGO)은 아예 적히지 않고, 누구든 적을 친 뒤에는 그 적 쪽으로 고쳐 적히지 않는다
//     → 대각선으로 걷다 치면 옆으로 63도 틀어지고, 적을 잡은 뒤의 다음 한 방이 다른 쪽으로 나갔다.
//     고침: 몸마다 '마지막으로 향한 정확한 각'(걷던 이동 벡터, 마지막으로 친 적)을 기억해 storyAim22 가 그 값을 쓴다.
//     다른 규칙이 몸을 돌려 두었으면(기억과 player.direction 이 어긋남) 엔진 규칙 그대로. 키·조이스틱을 누르고 있으면 그 방향이 먼저(엔진 그대로).
//     3D 몸은 누른 뒤 닿는 순간에 때리므로(R1552) 그 사이 겨눈 각이 바뀌지 않게 누른 순간의 각을 돌려준다.
//  ② 기술 탄의 시작 자리: 엔진은 기술 탄을 옛 2D 그림의 총구 자리나 발밑에서 낸다 → 3D 몸에서는 헌터 Q 가 머리 위, W·R 가 허리,
//     네온 Q(빈 공격)·윤서하 Q 가 머리 위에서 나갔다. 고침: 판정(자리·속도·수명·피해)은 그대로 두고 그리는 자리만
//     헌터는 활시위, 나머지는 겨눈 쪽 손에서 시작해 짧은 거리 안에 제 길로 이어지게 옮긴다.
//  ③ 두 칸 안의 적에게 쏜 기본 화살이 거꾸로·옆으로 그려지던 것: 그리는 길만 활시위에서 겨눈 쪽으로 곧게(close).
//  기본 공격 화살은 활 순환(R1364)·2D 조준(R1102)이 맡고, 둘 다 적이 없을 때도 겨눈 쪽에 가상의 표적을 세우도록 고쳤다.
//  끄기: localStorage['storyworld.r2340.heroAim']='{"on":false}'. 점검: window.__STORYWORLD_HERO_AIM_R2340__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_AIM_R2340__)return;
const REV='R2340-hero-aim-1',KEY='storyworld.r2340.heroAim';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={kept:0,locked:0,turned:0,shots:0,drawn:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e&&e.message||e).slice(0,200);};
const fin=Number.isFinite,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const hero=()=>G(()=>player,null);

// ── ① 마지막으로 향한 각(몸마다) ──
const memory=new WeakMap();/* 몸 → {a: 땅 각, at: 마지막으로 읽은 공격 기록의 때} */
const remember=(p,a)=>{if(!fin(a))return;const m=memory.get(p);if(m)m.a=a;else memory.set(p,{a,at:-1});};
const HERO=()=>window.__STORYWORLD_CURRENT_HERO__,CENTER=Object.freeze({e:0,se:1,s:2,sw:3,w:4,nw:5,n:6,ne:7});/* 화면 여덟 방향(45도씩) */
function learn(p){if(!p||typeof p!=='object')return;
 // 엔진이 남긴 공격·기술 기록: 표적이 있으면 그쪽
 const list=G(()=>HERO().actions(p),null),r=list&&list[list.length-1],m=memory.get(p);
 if(r&&r.at!==(m?m.at:-1)){if(r.target&&fin(r.target.x+r.target.y)&&r.origin){const dx=r.target.x-r.origin.x,dy=r.target.y-r.origin.y;if(Math.hypot(dx,dy)>.05)remember(p,Math.atan2(dy,dx));}
  else if(CENTER[r.sector]!==undefined&&(!m||G(()=>HERO().sector(Math.cos(m.a),Math.sin(m.a)),null)!==r.sector)){/* 선 채 방향키로 겨눠 친 빈 공격: 여덟 방향으로만 남아 있다 */const c=CENTER[r.sector]*Math.PI/4;remember(p,Math.atan2(2*Math.sin(c)-Math.cos(c),Math.cos(c)+2*Math.sin(c)));}
  const n=memory.get(p);if(n)n.at=r.at;}
 // 걷는 중이면 걷는 쪽
 const vx=+p.moveVX150||0,vy=+p.moveVY150||0;if(p.moving&&Math.hypot(vx,vy)>1e-3)remember(p,Math.atan2(vy,vx));}
const steering=()=>G(()=>{const x=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0)+joystickVector.x,y=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0)+joystickVector.y;return Math.hypot(x,y)>.001;},false);
const sync=()=>window.__STORYWORLD_HIT_SYNC_R1552__;
function aim(){const p=hero();if(!prefs.on||!p)return NaN;
 if(G(()=>sync().releasing(),false)){const a=G(()=>sync().swing().angle,NaN);if(fin(a)){stats.locked++;return a;}}
 if(steering())return NaN;learn(p);const m=memory.get(p);if(!m)return NaN;
 if(G(()=>facing(Math.cos(m.a),Math.sin(m.a)),null)!==p.direction){stats.turned++;return NaN;}
 stats.kept++;return m.a;}
if(typeof storyAim22==='function'){const base=storyAim22,w=function(...a){try{const v=aim();if(fin(v))return v;}catch(e){fail(e);}return base.apply(this,a);};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}storyAim22=w;}
if(typeof tick==='function'){const base=tick,w=function(...a){const r=base.apply(this,a);if(prefs.on)try{learn(hero());}catch(e){fail(e);}return r;};
 for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tick=w;}

// ── ② 기술 탄이 나가 보이는 자리(그리기만) ──
const LIFT=18,RISE=.16/* 총구 보정 탄은 처음 이만큼(초) 동안 띄움이 0 에서 18 로 오른다(play-r111 shotDraw) */,NEAR=.6,LATE=.25,JOIN=3,CLOSE=2/* 칸 */,HAND=Object.freeze(['neon','seoha']),HALF=Object.freeze({storm:.98,bolt:.74,lance:1.365});/* 그려지는 화살의 반 길이: storm·bolt 는 엔진 탄 크기(18·scale)의, lance 는 한 칸의 배수(실측) */
// 순수: 화면 어긋남(px, zoom 1) → 땅 좌표. 엔진 project(x,y)=((x−y)·TILE·zoom,(x+y)·TILE·.5·zoom) 의 역
const toGround=(ox,oy,tile)=>{const a=ox/tile,b=oy/(tile*.5);return{x:(a+b)/2,y:(b-a)/2};};
// 순수: 시작 자리(발밑에서 px)·탄의 처음 땅 자리(발밑에서 칸)·탄 가운데가 앞서는 길이 → 처음 장면에 더할 땅 어긋남
function lead(anchor,from,dir,half,tile,zoom,lift=LIFT){if(![anchor?.x,anchor?.y,from?.x,from?.y,dir,half,tile,zoom].every(fin)||!(tile>0)||!(zoom>0))return null;
 const px=(from.x-from.y)*tile,py=(from.x+from.y)*tile*.5-lift,sx=Math.cos(dir)-Math.sin(dir),sy=(Math.cos(dir)+Math.sin(dir))*.5,l=Math.hypot(sx,sy)||1;
 return toGround(anchor.x/zoom+sx/l*half/zoom-px,anchor.y/zoom+sy/l*half/zoom-py,tile);}
// 순수: 옮겨 그리는 화살은 제 길로 이어지느라 조금 기울어 날아간다 → 그 기운 각으로 꼬리가 시작 자리에 닿게 몇 번 되풀이해 맞춘다
function settle(anchor,from,dir,half,tile,zoom,lift,join){let d=dir,g=null;for(let i=0;i<20;i++){g=lead(anchor,from,d,half,tile,zoom,lift);if(!g)return null;join=Math.max(join,Math.hypot(g.x,g.y)*1.8);const e=Math.atan2(Math.sin(dir)-g.y/join,Math.cos(dir)-g.x/join)-d;d+=Math.atan2(Math.sin(e),Math.cos(e))*.5;}return{g,join};}
// 순수: 처음 자리에서 간 만큼(칸) 제 길로 이어지는 비율. 1 = 시작 자리, 0 = 제 길
const blend=(gone,join)=>{const u=Math.min(1,Math.max(0,gone/join));return 1-u;};
function px(v,T,cam){const q=new T.Vector3().fromArray(v).project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H];}
function bowString(){const n=window.__STORYWORLD_HERO_R1600__?.nock?.()||window.__STORYWORLD_HUNTER_DRAW_R1336__?.anchor?.(),cam=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.camera;if(!n||!cam)return null;
 const A=px(n.anchor,n.T,cam),O=px(n.origin,n.T,cam);return{x:A[0]-O[0],y:A[1]-O[1]};}
// 겨눈 쪽으로 더 나가 있는 손. 던지는 자세가 막 시작되는 순간이라 늘어뜨린 손이면 가슴 높이로 올려 잡는다
function castingHand(dir,tall){const R=window.__STORYWORLD_HERO_R1600__,A=R?.actor?.(),q=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.projection,p=hero();if(!A||A.dead||!A.g.visible||!q)return null;
 const o=q.worldToScreen(p.x,p.y),ix=A.look.rig.ix,sx=Math.cos(dir)-Math.sin(dir);let best=null;
 for(const k of ['Weapon_Socket_R','Weapon_Socket_L']){const e=A.look.bones[ix[k]]?.matrixWorld?.elements;if(!e)continue;const s=q.worldToScreen(e[12],e[14],e[13]),x=s.x-o.x,y=s.y-o.y;if(fin(x+y)&&(!best||x*sx>best.x*sx))best={x,y};}
 return best&&{x:best.x,y:Math.max(-.72*tall,Math.min(-.5*tall,best.y))};}
const shown=id=>G(()=>{const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.shown===true&&i.hero===id;},false);
const solo=()=>{const m=G(()=>window.__STORYWORLD_COOP_SIM_R62__?.mode?.(),null);return !m||m==='off';};
const plain=p=>p.r720Ally!==true&&!(+p.samong>0)&&!p.personaHeroR1113&&!p.egoSovereignR1046&&solo();
let mainBody=null;/* 틱 들머리의 player = 조종 영웅 몸(소환·배치 영웅은 틱 안에서만 잠깐 player 자리에 선다) */
const starts=new WeakMap(),lances=new WeakSet();
// 엔진이 옛 그림의 총구로 옮긴 기술 탄(currentPublicMuzzle)과, 헌터가 발밑에서 내는 W·R 화살만 고른다. 적이 선 자리에서 갈라지는 가시·꽃잎은 그대로
function mark(s){const p=hero();if(!prefs.on||!s||!s.friendly||s.owner!=='hero'||s.r160Basic||s.r535==='shard'||s.r535==='petal'||s.r564Clone||!p||mainBody&&p!==mainBody||!plain(p))return;
 const bow=p.hero==='hunter',muzzle=!!s.currentPublicMuzzle?.applied;if(!bow&&!(muzzle&&HAND.includes(p.hero))||!shown(p.hero))return;
 if(!muzzle&&!(Math.hypot(s.x-p.x,s.y-p.y)<NEAR)||!(Math.hypot(s.vx,s.vy)>0))return;starts.set(s,{p,bow,muzzle,set:false});}
// 처음 그리는 순간의 활시위·손에 맞춘다(만든 순간에는 몸이 아직 활을 들기 전이라 낮다)
function anchorShot(s,b){const p=s.p,age=Number(b.age)||0,tall=G(()=>actorHeight(),0),z=G(()=>zoom,1),tile=G(()=>TILE,64),dir=Math.atan2(b.vy,b.vx);if(p!==hero()||age>LATE||!(tall>0))return false;
 const anchor=s.bow?bowString():castingHand(dir,tall),half=s.bow?z*(b.r535==='lance'?tile*HALF.lance:18*(fin(b.scale)?b.scale:1)*(HALF[b.r535]||HALF.bolt)):0,t=b.aimPoint27,d=t&&fin(t.x+t.y)?Math.hypot(t.x-b.x,t.y-b.y):JOIN;
 const f=anchor&&settle(anchor,{x:b.x-p.x,y:b.y-p.y},dir,half,tile,z,s.muzzle?LIFT*Math.min(1,age/RISE):LIFT,Math.max(1,Math.min(JOIN,d)));if(!f)return false;
 s.set=true;s.x=b.x;s.y=b.y;s.gx=f.g.x;s.gy=f.g.y;s.join=f.join;stats.shots++;return true;}
// 가까운 적에게 쏜 기본 화살(R1102·R1364 가 놓은 뒤 부른다): 활시위는 키 높이라 땅 자리로는 영웅 뒤 한 칸쯤이고 화살 길이도 있어,
//  표적이 두 칸보다 가까우면 표적을 향한 그리기 길이 옆이나 뒤로 꺾여 화살이 거꾸로 보인다 → 판정은 그대로 두고, 놓은 자리에서 겨눈 쪽으로 곧게 그린다
function close(s,foot,target,spread=0){if(!s)return false;s.r2340Near=null;const dx=target?.x-foot?.x,dy=target?.y-foot?.y,d=Math.hypot(dx,dy);if(!prefs.on||!(d>1e-6&&d<CLOSE))return false;
 const a=Math.atan2(dy,dx)+(fin(spread)?spread:0);s.r2340Near={x:s.x,y:s.y,cx:Math.cos(a),cy:Math.sin(a)};return true;}
// 이 탄을 지금 얼마나 옮겨 그리나(칸): {x,y,vx,vy} 또는 null
function shift(b){const n=b.r2340Near;if(n){const go=Math.hypot(b.x-n.x,b.y-n.y),sp=Math.hypot(b.vx,b.vy);return{x:n.x+n.cx*go-b.x,y:n.y+n.cy*go-b.y,vx:n.cx*sp-b.vx,vy:n.cy*sp-b.vy};}
 let s=starts.get(b);
 if(!s&&b.r535==='lance'&&!lances.has(b)){lances.add(b);mark(b);s=starts.get(b);}/* R 가시살은 R535 가 안에서 만들고 null 을 돌려줘 makeShot 덧댐이 못 본다 → 처음 그릴 때 고른다 */
 if(!s)return null;if(!s.set&&!anchorShot(s,b)){starts.delete(b);return null;}
 const k=blend(Math.hypot(b.x-s.x,b.y-s.y),s.join);if(!(k>0)){starts.delete(b);return null;}
 const rate=Math.hypot(b.vx,b.vy)/s.join;return{x:s.gx*k,y:s.gy*k,vx:-s.gx*rate,vy:-s.gy*rate};}
function install(){
 if(typeof makeShot==='function'&&!makeShot.r2340){const base=makeShot,w=function(...a){const s=base.apply(this,a);try{mark(s);}catch(e){fail(e);}return s;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.r2340=true;makeShot=w;}
 if(typeof drawProjectile==='function'&&!drawProjectile.r2340){const base=drawProjectile,w=function(b,...a){const d=b&&prefs.on?shift(b):null;if(!d)return base.call(this,b,...a);
   const {x,y,vx,vy}=b;b.x=x+d.x;b.y=y+d.y;b.vx=vx+d.vx;b.vy=vy+d.vy;stats.drawn++;try{return base.call(this,b,...a);}finally{b.x=x;b.y=y;b.vx=vx;b.vy=vy;}};
  for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.r2340=true;drawProjectile=w;}
 if(typeof tick==='function'&&!tick.r2340){const base=tick,w=function(...a){mainBody=hero()||mainBody;return base.apply(this,a);};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}w.r2340=true;tick=w;}}
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_HERO_AIM_R2340__=Object.freeze({revision:REV,HAND,on:()=>prefs.on,shift,close,install,
 set:v=>{prefs.on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};},
 angle:()=>{const p=hero(),m=p&&memory.get(p);return m?m.a:null;},pure:Object.freeze({toGround,lead,blend}),
 inspect:()=>({revision:REV,prefs:{...prefs},stats:{...stats},lastError})});
})();
