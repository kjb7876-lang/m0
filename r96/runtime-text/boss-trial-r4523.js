/* R4523·R4524 보스의 시험 — 사용자 2027-01-01 "검토해서 보스별로 고유성있게 개선적용구현"(3×3 안전 칸 · 조여 오는 링). 재미의 틀만 가져오고 모양은 그 보스의 물건으로.
 *  eyes 감긴 눈 하나 · 불면귀(last303): 바닥에서 커다란 눈 아홉이 뜬다. 뜬 눈이 보는 자리는 모두 찢기고, 하나만 감겨 있다. 감긴 눈 위에서 버티면 공명(2초 동안 깊이 베임).
 *       마지막 국면과 하드에서는 감긴 눈이 바로 옆으로 한 번 옮겨 간다. 둘 다 버티면 그가 비틀거린다. 정본의 "감기지 않는 눈". 눈 밖으로 달아나도 맞는다.
 *  pack 조여 오는 늑대 떼 · 고블린 추장(last305): 피리 소리에 늑대들이 둘레를 돌며 원을 좁힌다. 안에서 추장을 벨 때마다 한 마리씩 물러나고, 모두 물러나면 소리가 끊겨 그가 오래 빈다. 원 밖이나 늑대의 줄에 닿으면 물린다.
 * 빛의 뜻: 붉은빛 = 위험, 금빛 = 안전과 기회. 색만이 아니라 모양(뜬 눈·감긴 눈, 달려드는 늑대·달아나는 늑대)과 소리(낮은 울림·맑은 종)도 다르다.
 * 고유 특성(R4448)을 감싸서 얹는다: 특성이 비거나 이어 치는 동안, 장면 공격이 나온 동안에는 시작하지 않고, 빈틈은 더하지 않고 더 긴 쪽만 쓴다. 첫 국면과 무대가 없는 모드(무한생존·함께하기)에서는 쉰다.
 * 물건은 시작할 때 한 번만 만들고 그 뒤로는 자리만 바꾼다(그리기 횟수 그대로). 끄기: localStorage 'storyworld.r4523.trial'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRIAL_R4523__)return;
const B=window.__STORYWORLD_BOSS_TRAIT_R4448__,H=window.__STORYWORLD_BOSS_TRAIT_D_R4504__?.hand;if(!B?.kit||!H)return;
const KEY='storyworld.r4523.trial',{T,G,hyp,pose,still}=B.kit,{gone,mix,near}=H,TAU=Math.PI*2;let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const stats={eyes:0,safe:0,struck:0,chains:0,packs:0,fled:0,breaks:0,expired:0,bites:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const RULE=Object.freeze({
 /* first 국면이 오른 뒤 처음까지, every 그다음부터(초) */first:4,every:[0,26,20],/* 부술 것(R1640)이 이만큼 그대로면 기다리지 않는다 */patience:14,
 /* cell 한 칸 · tell 첫째·둘째 예고 · k 맞았을 때의 세기 · ring 공명하는 때, deep 그동안의 몫 · open 둘 다 버텼을 때 비는 때 · far 이보다 멀면 시작하지 않는다 */
 eyes:Object.freeze({cell:1.9,tell:[1.3,1],k:1.5,ring:2,deep:1.6,open:1.8,far:3.6}),
 /* from·to 원의 반지름 · close 조이는 때 · long 모두 · need 국면마다 늑대 수 · gap 한 마리로 치는 사이 · open 깨졌을 때, breath 끝까지 못 깼을 때 · bite 무는 사이, k 세기 */
 pack:Object.freeze({from:4.9,to:2.9,close:4,long:10.5,need:[6,6,8],gap:.22,open:2.2,breath:1.2,bite:.6,k:.35})});
const Q0=()=>window.__STORYWORLD_BOSS_SCENES_R2951__?.kit,N0=()=>window.__STORYWORLD_SCENE_ATTACKS_R3050__?.kit,hard=()=>/hard|hell/.test(G(()=>room.difficultyR63,'')||'');
/* 이 보스가 선 무대가 있을 때만 */const stage=S=>{const Q=Q0();return Q?.S&&Q.S.e===S.e&&Q.S.mode==='fight'?Q:null;};
const wound=(S,k,id)=>G(()=>hurt(Math.max(1,+S.e.damage||20)*k,{r4523:id,source:S.e,enemy:S.e,kind:'r4523-trial'}),false);
const halt=ms=>G(()=>Q0().slowmo(.04,ms/1000));
const free=(x,y)=>!G(()=>blocked(x,y,.34),false);

// ── 감긴 눈 하나 ──
function eyes(S){const P=RULE.eyes,v={on:false,n:0,at:0,t0:0,cx:0,cy:0,safe:-1,streak:0,list:[],ring:0,open:0},C=i=>[v.cx+(i%3-1)*P.cell,v.cy+((i/3|0)-1)*P.cell],
  cellOf=(x,y)=>{const gx=Math.floor((x-v.cx)/P.cell+1.5),gy=Math.floor((y-v.cy)/P.cell+1.5);return gx<0||gx>2||gy<0||gy>2?-1:gy*3+gx;},
  nearest=()=>{let b=-1,d=1e9;for(let i=0;i<9;i++){if(i===4)continue;const[x,y]=C(i),w=Math.hypot(x-player.x,y-player.y);if(w<d){d=w;b=i;}}return b;},
  /* 다음 안전한 자리는 늘 바로 옆 칸(같은 칸도, 먼 칸도, 보스가 선 가운데도, 막힌 칸도 아니다) */next=from=>{const L=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=from%3+dx,y=(from/3|0)+dy,i=y*3+x;if(x<0||x>2||y<0||y>2||i===4)continue;const c=C(i);if(free(...c))L.push(i);}return L.length?L[Math.floor(S.rnd()*L.length)%L.length]:-1;};
 const look=(i,was)=>{const q=v.list[i];if(!q)return;q.calm=i===v.safe;if(was!==undefined&&i!==v.safe&&i!==was)return;q.turn=T();};
 const begin=Q=>{v.cx=S.e.x;v.cy=S.e.y;let s=next(nearest());if(s<0)return false;v.safe=s;v.n=0;v.streak=0;v.on=true;v.at=T()+P.tell[0];v.t0=T();stats.eyes++;
  const{C:K}=Q.S.D;v.list=[];for(let i=0;i<9;i++){const[x,y]=C(i),q=Q.thing({x,y,h:.16,cell:K.shut,s:1.75,flat:.1,in:.22,out:.25,front:0,kind:'r4523-eye',i,a:.95,add:.1,tint:[1,1,1],move:o=>{if(S.e.hp<=0){if(v.on)end();return;}
    /* 누운 눈: 뜬 눈은 점점 크게 떠지고 닿기 직전 부르르 떤다. 감긴 눈은 고요히 금빛으로 숨 쉰다 */const t=T(),w=Math.max(0,Math.min(1,(t-v.t0)/Math.max(.1,v.at-v.t0))),k=Math.min(1,(t-(o.turn||v.t0))/.25);
    if(o.calm){o.cell=K.shut;o.flat=mix(o.flat,.5,.25);o.h=.14;const g=.5+.5*Math.sin(t*5);o.tint[0]=1.9+.3*g;o.tint[1]=1.5+.25*g;o.tint[2]=.55;o.s=1.95+.1*g;o.rot=0;}
    else{o.cell=w<.16&&k<1&&!v.n?K.shut:K.open;o.flat=mix(o.flat,.3+.34*w,.3);o.h=.16+.1*w;o.tint[0]=1.5+.9*w;o.tint[1]=.62-.3*w;o.tint[2]=.55-.25*w;o.s=1.6+.3*w;o.rot=w>.72?Math.sin(t*58+o.i)*.07:0;}}});if(q){q.calm=i===v.safe;q.tint=[1,1,1];}v.list.push(q);}
  /* 감긴 눈은 얇은 금빛 줄이라 눈에 덜 띈다 → 금빛 불씨 일곱이 그 둘레를 천천히 돈다. 안에 서면 밝아진다 */for(let i=0;i<7;i++){const[x,y]=C(s),q=Q.thing({x,y,h:.1,cell:K.spark,s:.4,flat:.55,add:.75,a:0,in:.2,out:.15,front:0,tint:[1.9,1.45,.5],kind:'r4523-gold',i,move:(o,dt)=>{if(v.safe<0)return;const[X,Y]=C(v.safe),a=i/7*Math.PI*2+T()*.9,In=v.on&&cellOf(player.x,player.y)===v.safe,w=near(dt,11),R=P.cell*.42;o.x=mix(o.x,X+Math.cos(a)*R,w);o.y=mix(o.y,Y+Math.sin(a)*R,w);o.a=mix(o.a,In?1:.8,w);o.s=mix(o.s,(In?.62:.46)+.08*Math.sin(T()*6+i),w);}});if(q)v.list.push(q);}
  for(const s of Q.of(Q.strands,'fog'))Q.pluck(s,.16);Q.noise(.14,P.tell[0],190,70);Q.chime(2,.45);pose(S.e,'call',P.tell[0],.14,.6);return true;};
 /* 아홉 자리 한복판에서 바깥까지 한꺼번에 찢긴다 */const burst=Q=>{for(let i=0;i<9;i++){if(i===v.safe)continue;const[x,y]=C(i);Q.spray(x,.3,y,Q.S.D.C.ash,Q.low()?1:3,4.2,{leaf:true,s:.3});Q.spray(x,.5,y,Q.S.D.C.spark,Q.low()?1:2,4.6,{s:.22,add:.6,flat:.6});}
   for(let j=0;j<4;j++){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(v.cx,.3,v.cy)),row:Q.S.D.K.fog,w:.9,w1:.9,grow:1,life:.5,rep:.22,flow:1.6,sway:0,a:.9,kind:'r4523-wave',i:j});if(s)s.move4523={j,t:T(),x:v.cx,y:v.cy};}Q.jolt(v.cx,v.cy,1.3);Q.shake(.5);Q.thump(1.4);Q.noise(.24,.6,700,90);};
 const waves=Q=>{for(const s of Q.strands){const m=s.move4523;if(!m)continue;const u=Math.min(1,(T()-m.t)/.5),r=2+5.2*(1-(1-u)*(1-u)),b=m.j*TAU/4,d=TAU/4,h=.25+.5*Math.sin(u*Math.PI),q=4/3*Math.tan(d/4)*r,p=s.p,c0=Math.cos(b),s0=Math.sin(b),c1=Math.cos(b+d),s1=Math.sin(b+d);
   p[0][0]=m.x+c0*r;p[0][1]=h;p[0][2]=m.y+s0*r;p[3][0]=m.x+c1*r;p[3][1]=h;p[3][2]=m.y+s1*r;p[1][0]=p[0][0]-s0*q;p[1][1]=h;p[1][2]=p[0][2]+c0*q;p[2][0]=p[3][0]+s1*q;p[2][1]=h;p[2][2]=p[3][2]-c1*q;s.a=.9*(1-u);}};
 const end=()=>{for(const q of v.list)if(q){q.move=null;gone(q,.22);}v.list=[];v.on=false;v.safe=-1;};
 const land=Q=>{const here=cellOf(player.x,player.y),safe=here===v.safe,was=v.safe;burst(Q);
  if(safe){v.streak++;stats.safe++;v.ring=T()+P.ring;halt(45);Q.chime(v.streak>1?9:6,1);const[x,y]=C(was);Q.spray(x,.5,y,Q.S.D.C.spark,Q.low()?4:9,3.2,{s:.24,add:.7,flat:.6,tint:[1.5,1.25,.5]});}
  else{stats.struck++;wound(S,P.k,'eyes');}
  v.n++;if(v.n<(S.stage>1||hard()?2:1)){const s=next(was);if(s>=0){v.safe=s;v.t0=T();v.at=T()+P.tell[1];for(let i=0;i<9;i++)look(i,was);Q.noise(.12,P.tell[1],230,80);Q.chime(4,.5);return;}}
  if(v.streak>1){stats.chains++;v.open=T()+P.open;S.atk=null;S.e.attack=null;S.rest=T()+P.open+.25;pose(S.e,'gap',.2,.06,P.open);Q.clank(1);}else S.rest=Math.max(S.rest,T()+.5);end();};
 return{v,name:'eyes',ready:Q=>hyp(S.e,player)<=P.far&&Q.things.length<100,begin,every(Q){waves(Q);if(v.on&&T()>=v.at)land(Q);},holds:()=>v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>v.on||v.open>T(),busy:()=>v.on||v.open>T(),deep:()=>v.ring>T()?P.deep:0,hit(){},end(){end();v.ring=v.open=0;},
  /* 점검용 */look:()=>({on:v.on,n:v.n,at:v.at,safe:v.safe>=0?C(v.safe):null,cell:v.safe,here:v.on?cellOf(player.x,player.y):-1,streak:v.streak,ring:v.ring>T(),open:v.open>T()})};}

// ── 조여 오는 늑대 떼 ──
function pack(S){const P=RULE.pack,v={on:false,t0:0,cx:0,cy:0,r:P.from,left:0,need:0,hitAt:-9,bite:0,open:0,list:[],cord:[]};
 const begin=Q=>{const c=G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(S.e),null);v.cx=S.e.x;v.cy=S.e.y;if(c){/* 벽에 묻히지 않게 방 가운데로 조금 당긴다 */const dx=v.cx-c.x,dy=v.cy-c.y,d=Math.hypot(dx,dy);if(d>1.6){v.cx=c.x+dx/d*1.6;v.cy=c.y+dy/d*1.6;}}
  v.on=true;v.t0=T();v.r=P.from;v.need=v.left=P.need[S.stage]||6;v.bite=0;v.hitAt=-9;stats.packs++;const{C,K}=Q.S.D;v.list=[];
  const own=Q.of(Q.things,'wolf');for(let i=0;i<v.need;i++){const from=own[i%Math.max(1,own.length)],a=i/v.need*TAU,q=Q.thing({x:from?.x??v.cx+Math.cos(a)*6,y:from?.y??v.cy+Math.sin(a)*6,cell:C.walkA,s:2.05,base:true,rise:1,in:.2,out:.4,kind:'r4524-wolf',i,tint:[1.14,1.04,.94],glow:1.5,front:null});
   if(!q)continue;/* 늑대의 털빛은 그대로, 윤곽에만 붉은 빛 */q.tint=[1.14,1.04,.94];q.ang=a;q.step=i*.3;q.flee=0;q.move=(o,dt)=>{const t=T();let X,Y;if(S.e.hp<=0&&v.on)end();if(o.flee){o.glow=0;/* 꼬리를 말고 바깥으로 달아난다 */const u=t-o.flee;X=o.fx+Math.cos(o.ang)*u*7;Y=o.fy+Math.sin(o.ang)*u*7;o.tint[0]=1.2;o.tint[1]=1.1;o.tint[2]=.9;}else{o.ang+=dt*(.5+.35*(P.from-v.r));const pop=o.leap>t?-.55*Math.sin(Math.PI*(1-(o.leap-t)/.3)):0,rr=v.r+.25+pop;X=v.cx+Math.cos(o.ang)*rr;Y=v.cy+Math.sin(o.ang)*rr;const w=near(dt,t-v.t0<.8?5:14);X=mix(o.x,X,w);Y=mix(o.y,Y,w);}
    const d=(X-o.x)-(Y-o.y),far=Math.hypot(X-o.x,Y-o.y);if(Math.abs(d)>1e-4)o.flip=d<0?-1:1;o.x=X;o.y=Y;o.step+=Math.max(far*2.2,dt*.8);o.cell=o.leap>t?C.leap:o.step%1<.5?C.walkA:C.walkB;o.h=Math.abs(Math.sin(o.step*TAU))*.06+(o.leap>t?.35:0);};v.list.push(q);}
  /* 소리의 울타리: 늑대가 도는 길을 잇는 안개 띠 넷 */v.cord=[];for(let j=0;j<4;j++){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(v.cx,.1,v.cy)),row:K.mist,w:.62,w1:.62,grow:0,speed:2,rep:.2,flow:1.3,sway:.02,a:.8,kind:'r4524-cord',i:j});if(s)v.cord.push(s);}
  for(const s of Q.of(Q.strands,'tune')){Q.kick(s,0,3,0);s.w=.5;}[0,3,5,2].forEach((n,k)=>Q.on1(Q.S.t+.02+k*.12,()=>Q.chime(n,.9)));Q.noise(.14,1,420,160);pose(S.e,'call',.9,.14,.6);S.rest=Math.max(S.rest,T()+1.1);return true;};
 const lay=()=>{const r=v.r+.25,d=TAU/4,q=4/3*Math.tan(d/4)*r,t=T()*.35;v.cord.forEach((s,j)=>{const b=t+j*d,c0=Math.cos(b),s0=Math.sin(b),c1=Math.cos(b+d),s1=Math.sin(b+d),h=.22,p=s.p;p[0][0]=v.cx+c0*r;p[0][1]=h;p[0][2]=v.cy+s0*r;p[3][0]=v.cx+c1*r;p[3][1]=h;p[3][2]=v.cy+s1*r;p[1][0]=p[0][0]-s0*q;p[1][1]=h;p[1][2]=p[0][2]+c0*q;p[2][0]=p[3][0]+s1*q;p[2][1]=h;p[2][2]=p[3][2]-c1*q;});};
 const flee=q=>{if(!q||q.flee)return;q.flee=T();q.fx=q.x;q.fy=q.y;gone(q,.9);G(()=>{const Q=Q0();Q.spray(q.x,.25,q.y,Q.S.D.C.leaf,5,2.6,{leaf:true,s:.28});});};
 const end=()=>{for(const q of v.list)flee(q);for(const s of v.cord){s.to=0;gone(s,.4);}v.list=[];v.cord=[];v.on=false;};
 const shatter=Q=>{stats.breaks++;halt(65);Q.shake(.6);Q.jolt(v.cx,v.cy,1.2);[9,7,8].forEach((n,k)=>Q.on1(Q.S.t+.02+k*.06,()=>Q.chime(n,1)));Q.noise(.1,.5,1800,300);for(const s of Q.of(Q.strands,'tune'))Q.pluck(s,.5);Q.spray(S.e.x,1.5,S.e.y,Q.S.D.C.spark,Q.low()?5:12,4.2,{s:.26,add:.7,flat:.6});v.open=T()+P.open;S.atk=null;S.e.attack=null;S.rest=T()+P.open+.25;pose(S.e,'gap',.2,.06,P.open);end();};
 return{v,name:'pack',ready:Q=>hyp(S.e,player)<=4&&Q.things.length<100&&Q.strands.length<64,begin,
  every(Q){if(!v.on)return;const t=T()-v.t0,k=Math.min(1,t/P.close);v.r=mix(P.from,P.to,1-(1-k)*(1-k));lay();const d=Math.hypot(player.x-v.cx,player.y-v.cy);
   if(t>.9&&d>v.r){v.bite-=Math.min(.1,Math.max(0,T()-(v.was||T())));if(v.bite<=0){v.bite=P.bite;let b=null,m=1e9;for(const q of v.list){if(q.flee)continue;const w=Math.hypot(q.x-player.x,q.y-player.y);if(w<m){m=w;b=q;}}if(b){b.leap=T()+.3;Q.noise(.1,.25,700,180);if(wound(S,P.k,'pack')!==false)stats.bites++;}}}else v.bite=.12;v.was=T();
   if(t>=P.long){stats.expired++;end();S.rest=Math.max(S.rest,T()+P.breath);v.open=T()+P.breath;S.atk=null;S.e.attack=null;pose(S.e,'gap',.2,.06,P.breath);}},
  holds:()=>v.open>T(),lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.on||v.open>T(),deep:()=>0,
  /* 안에서 벤 것만, 한 번에 하나 */hit(n=1){if(!v.on||T()-v.hitAt<P.gap||Math.hypot(player.x-v.cx,player.y-v.cy)>v.r)return;v.hitAt=T();const Q=stage(S);if(!Q)return;for(let i=0;i<n&&v.left>0;i++){let b=null,m=1e9;for(const q of v.list){if(q.flee)continue;const w=Math.hypot(q.x-player.x,q.y-player.y);if(w<m){m=w;b=q;}}flee(b);v.left--;stats.fled++;Q.chime(5+(v.need-v.left)%5,.7);}if(v.left<=0)shatter(Q);},
  end(){end();v.open=0;},look:()=>({on:v.on,t:v.on?T()-v.t0:0,left:v.left,need:v.need,r:v.r,x:v.cx,y:v.cy,open:v.open>T()})};}

let live=null;
const WHO={'l303-boss':eyes,'l305-boss':pack};
/* 특성이 없으면 빈 특성 위에 얹는다 *//* 얼린 것을 본으로 삼으면 같은 이름의 함수를 얹을 수 없어 시험이 통째로 빠진다 */const bare=()=>({tick:()=>false,every(){},shape:(k,m)=>m,after:r=>r,taken:()=>null,parried(){},leave(){},inspect:()=>({})});
function wrap(S,key,base){const make=WHO[key]||WHO[String(key).split('|')[0]];if(!on||!make||S.D.stage==='bare')return base;const t=base||bare(),X=make(S),v={next:0,stage:0},ask=(k,d)=>{const r=typeof t[k]==='function'?t[k]():undefined;return r??d;};
 const safe=(f,d)=>{try{return f();}catch(e){fail(e);try{X.end();}catch(_){}return d;}};
 /* 부술 것을 부수는 동안에는 둘이 겹치지 않는다. 그래도 그것을 오래 내버려 두는 사람에게까지 시험이 안 나오지는 않게 */const crowd=()=>{const a=G(()=>window.__STORYWORLD_BOSS_GIMMICK_R1640__.peek(),null);if(!a){v.act=null;return false;}if(a!==v.act){v.act=a;v.actAt=T();}return T()-v.actAt<RULE.patience;};
 const W=Object.create(t);W.trial=X;live=X;
 W.every=()=>{t.every?.();const Q=stage(S);if(!Q){if(X.look().on)X.end();return;}safe(()=>X.every(Q));};
 W.tick=dt=>{if(X.holds()){still(S);safe(()=>X.held?.());return true;}if(t.tick(dt))return true;const Q=stage(S);if(!Q||!(S.stage>0))return false;if(v.stage!==S.stage){v.stage=S.stage;v.next=Math.max(v.next,T()+RULE.first);}
  if(X.look().on||T()<v.next||S.combo>0||ask('busy',false)||ask('hollow',false)||ask('lazy',false)||T()<S.stagger||N0()?.now?.()||G(()=>window.__STORYWORLD_BOSS_FURY_R4480__.bond(),null)||Q.S.call4453||crowd()||!X.ready(Q))return false;
  if(!safe(()=>X.begin(Q),false)){v.next=T()+2;return false;}v.next=T()+RULE.every[S.stage];/* 시험을 치르는 동안에는 둘레의 장식이 쉰다 */S.rootAt=Math.max(S.rootAt,2);S.propAt=T()+3;if(X.holds())still(S);return X.holds();};
 W.lazy=()=>X.lazy()||ask('lazy',false);W.hollow=()=>X.hollow()||ask('hollow',false);W.busy=()=>X.busy()||ask('busy',false);
 W.taken=(d,o)=>{const z=t.taken(d,o);safe(()=>X.hit(1));const k=X.deep();return k?Math.max(z||1,k):z;};
 W.parried=()=>{t.parried();safe(()=>X.hit(3));};W.leave=()=>{X.end();v.next=0;v.stage=0;t.leave();};W.inspect=()=>({...G(()=>t.inspect(),{}),trial:X.look()});
 return W;}
window.__STORYWORLD_BOSS_TRIAL_R4523__=Object.freeze({revision:'R4523',get on(){return on;},/* 점검용: 다음에 서는 보스부터 */set:v=>on=!!v,/* 기믹(R1640)이 기다릴지 묻는다 */busy:()=>!!live?.look().on,pure:Object.freeze({RULE,who:()=>Object.keys(WHO)}),wrap,/* 다른 보스의 시험을 더하는 곳(R4525~) */add:(id,make)=>{if(!WHO[id])WHO[id]=make;},kit:Object.freeze({T,G,hyp,pose,stats,hard,wound,halt,free,gone,mix,near}),inspect:()=>({on,trial:live?.look()||null,stats:{...stats},lastError})});
})();
