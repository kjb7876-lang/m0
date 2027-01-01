/* R4525·R4526 보스의 시험 둘 — 사용자 2027-01-01 "이것도 검토개선구현적용"(돌진을 기둥으로 꾀기 · 파동 쳐내 되돌리기), "응 너 추천대로 개선조화롭게적용"(날아온 것 되돌리기는 타이밍 맞춘 막기로만).
 *  ram 역주행 · 역주행 목격자(murder01): 곁에 신호등 하나가 솟고, 그가 전조등을 켜고 똑바로 달려올 길을 노린다. 신호등 뒤에 서면 신호가 금빛으로 켜지고, 그가 신호등을 들이받아 오래 빈다.
 *       영웅이 신호등 앞에 서 있으면 켜지지 않는다(먼저 치이므로). 빗나가면 잠깐 숨을 고른다. 한 번 달릴 때 한 번만 다친다.
 *  song 소리 물결 · 네트워크 합창체(cult02): 지워진 이름표들이 푸른 고리로 퍼져 나온다. 닿기 직전 하얗게 번쩍일 때 막으면 이름이 금빛으로 그에게 돌아간다. 모두 돌려보내면 노래가 끊겨 오래 빈다.
 *       바로 곁에 붙어 있어도 맞는다. 순간 이동으로 지나칠 수는 있지만 되돌아가지는 않는다.
 * 얹는 틀과 빛의 뜻은 boss-trial-r4523.js */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRIAL_B_R4525__)return;
const Z=window.__STORYWORLD_BOSS_TRIAL_R4523__;if(!Z?.add)return;const{T,G,hyp,pose,stats,wound,halt,free,gone,mix,near}=Z.kit,TAU=Math.PI*2;
Object.assign(stats,{rams:0,crashed:0,ran:0,past:0,songs:0,back:0,sung:0,silenced:0});
const RULE=Object.freeze({
 /* aim 노리는 때 · lock 마지막에 길이 굳는 때 · speed 초당 칸, long 가장 멀리 · post 신호등에 닿는 폭, body 영웅에 닿는 폭 · open 들이받았을 때, breath 빗나갔을 때 · k 세기 */
 ram:Object.freeze({aim:1.55,lock:.34,speed:13,long:7.2,post:.62,body:.72,open:2.4,breath:.7,k:1.5,far:5}),
 /* lead 모으는 때 · gap 물결 사이 · waves 국면마다 수 · speed 퍼지는 빠르기 · white 닿기 전 하얗게 번쩍이는 때 · home 되돌아가는 때 · open 모두 돌려보냈을 때, part 하나라도 */
 song:Object.freeze({lead:1.1,gap:1.25,pull:.42,waves:[0,2,3],speed:4.6,from:.35,to:6.4,n:10,white:.22,home:.26,k:.9,open:2.2,part:1.1})});
const arena=S=>G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(S.e),null);

// ── 역주행 ──
function ram(S){const P=RULE.ram,v={on:'',t0:0,dir:[1,0],px:0,py:0,lit:false,sx:0,sy:0,gone:0,hit:false,open:0,post:null,lane:[]};
 const inside=(x,y,r)=>{const c=arena(S);return !c||Math.hypot(x-c.x,y-c.y)<=r;};
 /* 신호등이 설 자리: 영웅 곁 한두 걸음, 그 뒤에 영웅이 설 자리가 있고, 지금은 길에서 비켜 있는 곳 */
 const plant=()=>{const e=S.e,L=[];for(let i=0;i<16;i++)for(const r of[1.1,1.5,1.9]){const a=i/16*TAU,x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r,d=Math.hypot(x-e.x,y-e.y);if(d<1.9||d>4.2||!free(x,y)||!inside(x,y,4.1))continue;const u=[(x-e.x)/d,(y-e.y)/d],hx=player.x-e.x,hy=player.y-e.y,hd=Math.hypot(hx,hy)||1;if(Math.abs((x-e.x)*hy-(y-e.y)*hx)/hd<P.post+.3)continue;const bx=x+u[0]*1.05,by=y+u[1]*1.05,walk=Math.hypot(bx-player.x,by-player.y);if(!free(bx,by)||walk>2.5||walk<.8||!G(()=>clearLine({x:bx,y:by},player),true))continue;L.push([x,y,walk]);}
  if(!L.length)return false;L.sort((a,b)=>a[2]-b[2]);const q=L[Math.floor(S.rnd()*Math.min(4,L.length))];v.px=q[0];v.py=q[1];return true;};
 const meets=()=>{const e=S.e,dx=v.px-e.x,dy=v.py-e.y,u=dx*v.dir[0]+dy*v.dir[1],w=Math.abs(dx*v.dir[1]-dy*v.dir[0]);if(u<.3||u>P.long||w>P.post)return false;const hx=player.x-e.x,hy=player.y-e.y,hu=hx*v.dir[0]+hy*v.dir[1],hw=Math.abs(hx*v.dir[1]-hy*v.dir[0]);/* 영웅이 길 위에서 신호등보다 앞에 있으면 먼저 치인다 */return !(hu>0&&hu<u+.2&&hw<P.body);};
 const begin=Q=>{if(!plant())return false;const{C,K}=Q.S.D;v.on='aim';v.t0=T();v.lit=false;v.hit=false;stats.rams++;
  v.post=Q.thing({x:v.px,y:v.py,cell:C.signal,s:2.7,base:true,rise:0,riseTo:1,speed:7,tint:[.8,.82,.9],kind:'r4525-post',front:null,a:1,out:.5,move:(q,dt)=>{if(S.e.hp<=0&&v.on)end();const g=near(dt,16),c=v.lit?[1.24,1.16,1]:[.8,.82,.9];for(let i=0;i<3;i++)q.tint[i]+=(c[i]-q.tint[i])*g;/* 기둥은 제 빛깔 그대로, 막아 줄 때 윤곽에 금빛 */q.glow=v.lit?3.5:0;q.s=mix(q.s,v.lit?2.95:2.7,g);q.rot=T()-v.t0<.35?Math.sin(T()*46)*.03:0;}});if(v.post)v.post.tint=[.8,.82,.9];
  /* 달려올 길: 전조등 둘과 바퀴 자국, 그 위를 영웅 쪽으로 달리는 붉은 반사등 */v.lane=[];for(const i of[0,1]){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(S.e.x,.4,S.e.y)),row:K.beam,w:.2,w1:.85,rep:.0001,sway:0,speed:5,a:.2,add:.65,front:0,grow:1,kind:'r4525-beam',i});if(s)v.lane.push(s);}
  {const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(S.e.x,.03,S.e.y)),row:K.skid,w:.95,w1:.95,rep:.35,sway:0,speed:3,a:.95,front:0,grow:1,kind:'r4525-skid'});if(s)v.lane.push(s);}
  for(let i=0;i<7;i++){const q=Q.thing({x:S.e.x,y:S.e.y,h:.08,cell:C.spark,s:.5,flat:.55,add:.55,a:.9,in:.2,out:.15,front:0,tint:[2.3,.45,.35],kind:'r4525-stud',i,move:o=>{const k=((T()-v.t0)*.9+i/7)%1,l=.9+k*(P.long-1.6);o.x=S.e.x+v.dir[0]*l;o.y=S.e.y+v.dir[1]*l;o.a=Math.sin(k*Math.PI)*.95;o.s=.42+.3*Math.min(1,(T()-v.t0)/P.aim);}});if(q)v.lane.push(q);}
  Q.rumble(1,P.aim);Q.noise(.12,P.aim,220,1100,'bandpass');Q.chime(6,.6);pose(S.e,'call',P.aim,.14,.3);return true;};
 const lay=()=>{const e=S.e,[x,y]=v.dir;for(const s of v.lane){if(!s.p)continue;const w=s.kind==='r4525-beam'?(s.i?1:-1)*.3:0;for(let j=0;j<4;j++){const k=j/3,l=.5+k*(P.long-1.2),f=w*(1+k*1.4);s.p[j][0]=e.x+x*l-y*f;s.p[j][1]=s.kind==='r4525-beam'?mix(.8,.1,k):.03;s.p[j][2]=e.y+y*l+x*f;}if(s.kind==='r4525-beam')s.a=.2+.45*Math.min(1,(T()-v.t0)/P.aim);}};
 const clear=()=>{for(const s of v.lane){s.move=null;gone(s,.2);}v.lane=[];},end=()=>{clear();if(v.post){v.post.move=null;gone(v.post,.4);v.post=null;}v.on='';};
 const aim=()=>{const dx=player.x-S.e.x,dy=player.y-S.e.y,l=Math.hypot(dx,dy)||1;v.dir=[dx/l,dy/l];};
 const crash=Q=>{const{C}=Q.S.D;stats.crashed++;halt(75);Q.shake(.75);Q.jolt(v.px,v.py,1.4);Q.thump(1.8);Q.clank(1.8);Q.noise(.26,.7,2600,300);Q.spray(v.px,1.2,v.py,C.glass,Q.low()?6:14,5.4,{s:.26});Q.spray(v.px,1.7,v.py,C.spark,Q.low()?5:12,4.6,{s:.26,add:.7,flat:.6,tint:[1.7,1.35,.6]});
  const q=v.post;if(q){const t0=T(),s=v.dir[0]-v.dir[1]>=0?1:-1;q.move=(o,dt)=>{o.glow=0;const t=T()-t0,k=Math.min(1,t/.42);o.rot=s*(1.42*k*k+(t>.42?.05*Math.exp(-(t-.42)*6)*Math.sin((t-.42)*30):0));for(let i=0;i<3;i++)o.tint[i]=mix(o.tint[i],[.7,.66,.6][i],near(dt,3));};gone(q,1.5);q.out=.6;v.post=null;}
  v.on='';clear();v.open=T()+P.open;S.atk=null;S.e.attack=null;S.rest=T()+P.open+.25;pose(S.e,'gap',.2,.06,P.open);};
 const run=Q=>{const e=S.e,dt=Math.max(0,Math.min(.05,T()-v.was)),n=Math.max(1,Math.ceil(P.speed*dt/.12));for(let i=0;i<n;i++){const l=P.speed*dt/n,x=e.x+v.dir[0]*l,y=e.y+v.dir[1]*l;
   if(v.post&&Math.hypot(x-v.px,y-v.py)<P.post+.2&&(v.px-e.x)*v.dir[0]+(v.py-e.y)*v.dir[1]>0){crash(Q);return;}
   if(!v.hit&&Math.hypot(x-player.x,y-player.y)<P.body){v.hit=true;stats.ran++;wound(S,P.k,'ram');}
   if(G(()=>blocked(x,y,.3),false)||!inside(x,y,4.75)||(v.gone+=l)>P.long){if(!v.hit)stats.past++;Q.noise(.18,.5,3000,800);Q.shake(.3);Q.spray(e.x,.2,e.y,Q.S.D.C.drop,Q.low()?4:9,4.2,{s:.24});end();v.open=T()+P.breath;S.atk=null;e.attack=null;S.rest=T()+P.breath+.2;return;}
   e.x=x;e.y=y;}};
 return{v,name:'ram',ready:Q=>{const d=hyp(S.e,player);return d>1.2&&d<=P.far&&Q.things.length<100;},begin:Q=>{aim();return begin(Q);},
  every(Q){const t=T();if(v.on==='aim'){if(t-v.t0<P.aim-P.lock)aim();lay();const now=meets();if(now!==v.lit){v.lit=now;if(now){Q.chime(8,1);Q.spray(v.px,1.9,v.py,Q.S.D.C.spark,Q.low()?3:7,2.6,{s:.2,add:.7,flat:.6,tint:[1.7,1.35,.6]});}}
    if(t-v.t0>=P.aim){v.on='run';v.gone=0;v.was=t;clear();Q.noise(.24,.5,400,2400);Q.thump(1.2);Q.shake(.2);}}
   else if(v.on==='run'){run(Q);v.was=t;}},
  /* 달리는 동안에는 그 길을 보고 걸음을 떼게 */held(){const e=S.e;if(!v.on)return;e.direction=G(()=>facing(v.dir[0],v.dir[1]),e.direction);if(v.on==='run')e.moving=true;},
  holds:()=>!!v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>!!v.on||v.open>T(),busy:()=>!!v.on||v.open>T(),deep:()=>0,hit(){},end(){end();v.open=0;},
  look:()=>({on:!!v.on,phase:v.on,at:v.t0+P.aim,lit:v.lit,post:[v.px,v.py],dir:[...v.dir],open:v.open>T()})};}

// ── 소리 물결 ──
function song(S){const P=RULE.song,v={on:false,t0:0,n:0,all:0,back:0,r:-1,sent:0,cx:0,cy:0,done:false,list:[],arc:[],home:null,open:0,hit:-1};
 const out=i=>v.t0+P.lead+i*P.gap;
 const begin=Q=>{const{C,K}=Q.S.D;v.on=true;v.t0=T();v.n=0;v.all=P.waves[S.stage]||2;v.back=0;v.r=-1;v.done=false;v.home=null;v.cx=S.e.x;v.cy=S.e.y;stats.songs++;v.list=[];
  for(let i=0;i<P.n;i++){const a=i/P.n*TAU,q=Q.thing({x:S.e.x,y:S.e.y,h:1.2,cell:i%3===2?C.grit:C.plate,s:i%3===2?.42:.8,in:.25,out:.25,a:.96,tint:[.86,.96,1.1],glow:2.9,kind:'r4526-name',i,move:(o,dt)=>{if(S.e.hp<=0&&v.on)end();if(o.sent)return;const t=T(),b=a+(t-v.t0)*.7;let r,h;
    if(v.r>=0){r=v.r;h=.95+.25*Math.sin(t*9+i*2);}else{/* 모았다가(pull) 터뜨린다 */const left=out(v.n)-t,k=1-Math.min(1,Math.max(0,left/P.pull));r=mix(1.25,.45,k*k);h=1.25+.18*Math.sin(t*4+i);}
    o.x=v.cx+Math.cos(b)*r;o.y=v.cy+Math.sin(b)*r;o.h=h;o.rot=.2*Math.sin(t*7+i);const d=hyp(player,{x:v.cx,y:v.cy}),w=v.r>=0&&!v.done&&d-v.r<P.white*P.speed&&d>=v.r;/* 닿기 직전 하얗게 *//* 찢긴 악보 조각과 소리 알갱이: 종이의 제 빛깔 위에 푸른 테, 쳐낼 순간 흰 테 */const c=w?[1.5,1.5,1.55]:[.86,.96,1.1];o.glow=w?4.97:2.9;const g=near(dt,w?40:12);for(let j=0;j<3;j++)o.tint[j]+=(c[j]-o.tint[j])*g;o.s=mix(o.s,(w?1.12:.82)*(i%3===2?.52:1),g);o.a=v.r>4.6?Math.max(0,1-(v.r-4.6)/1.8):.96;}});if(q){q.tint=[.86,.96,1.1];v.list.push(q);}}
  v.arc=[];for(let j=0;j<4;j++){const s=Q.strand({p:[0,1,2,3].map(()=>Q.V(v.cx,.3,v.cy)),row:K.beam,w:.5,w1:.5,rep:.0001,flow:0,sway:0,grow:0,speed:3,a:0,add:.7,kind:'r4526-wave',i:j});if(s)v.arc.push(s);}
  Q.noise(.1,P.lead,400,2400,'bandpass');for(let i=0;i<3;i++)Q.on1(Q.S.t+.1+i*.28,()=>Q.chime(2+i*2,.55));pose(S.e,'call',P.lead+(v.all-1)*P.gap,.14,.5);return true;};
 const lay=()=>{const r=Math.max(.2,v.r),d=TAU/4,q=4/3*Math.tan(d/4)*r;v.arc.forEach((s,j)=>{const b=j*d+.4,p=s.p,c0=Math.cos(b),s0=Math.sin(b),c1=Math.cos(b+d),s1=Math.sin(b+d),h=.45;p[0][0]=v.cx+c0*r;p[0][1]=h;p[0][2]=v.cy+s0*r;p[3][0]=v.cx+c1*r;p[3][1]=h;p[3][2]=v.cy+s1*r;p[1][0]=p[0][0]-s0*q;p[1][1]=h;p[1][2]=p[0][2]+c0*q;p[2][0]=p[3][0]+s1*q;p[2][1]=h;p[2][2]=p[3][2]-c1*q;s.a=v.r<0?0:.5*Math.max(0,1-v.r/P.to);});};
 const end=()=>{for(const q of v.list)if(!q.sent){q.move=null;gone(q,.25);}for(const s of v.arc)gone(s,.15);v.list=[];v.arc=[];v.on=false;v.r=-1;};
 /* 가장 가까운 이름 하나가 금빛으로 돌아간다 */const send=Q=>{stats.back++;halt(45);Q.chime(9,1);Q.spray(player.x,1,player.y,Q.S.D.C.spark,Q.low()?4:9,3.8,{s:.24,add:.7,flat:.6,tint:[1.7,1.4,.6]});const x=player.x,y=player.y,t0=T();v.sent++;v.home=t0+P.home;
   const q=Q.thing({x,y,h:1.1,cell:Q.S.D.C.plate,s:1.35,in:.02,tint:[1.25,1.16,1],glow:3.95,kind:'r4526-back',move:o=>{const k=Math.min(1,(T()-t0)/P.home);o.x=mix(x,S.e.x,k);o.y=mix(y,S.e.y,k);o.h=mix(1.1,1.6,k);o.rot=k*9;if(k>=1&&o.life===Infinity){o.move=null;gone(o,.12);}}});if(q)q.tint=[1.25,1.16,1];
   /* 지나간 물결은 거기서 흩어진다 */v.r=P.to;};
 const land=Q=>{v.home=null;halt(60);Q.shake(.45);Q.thump(1.3);Q.chime(7+v.back,1);Q.spray(S.e.x,1.6,S.e.y,Q.S.D.C.spark,Q.low()?5:12,4.8,{s:.26,add:.7,flat:.6,tint:[1.7,1.4,.6]});v.back++;};
 const finish=Q=>{const all=v.back>=v.all,t=all?P.open:v.back?P.part:0;end();if(all){stats.silenced++;Q.clank(1);for(const s of Q.of(Q.strands,'cable'))Q.pluck(s,.3);}if(t){v.open=T()+t;S.atk=null;S.e.attack=null;pose(S.e,'gap',.2,.06,t);}S.rest=Math.max(S.rest,T()+t+.35);};
 return{v,name:'song',ready:Q=>hyp(S.e,player)<=4.4&&Q.things.length<96&&Q.strands.length<66,begin,
  every(Q){if(!v.on)return;const t=T();if(v.home!==null&&t>=v.home)land(Q);if(v.n<v.all&&v.r<0&&t>=out(v.n)){v.r=P.from;v.done=false;v.hit=-1;v.was=t;Q.noise(.18,.5,700,2600,'bandpass');Q.thump(.9);Q.chime(3+v.n*2,.8);for(const s of Q.of(Q.strands,'cable'))Q.pluck(s,.16);}
   if(v.r>=0){v.r+=P.speed*Math.max(0,Math.min(.1,t-v.was));v.was=t;const d=hyp(player,{x:v.cx,y:v.cy});
    if(!v.done&&v.r>=d){v.done=true;const r=wound(S,P.k,'song');if(r==='parried')send(Q);else if(r!==false&&r!=='ignored'&&r!=='invulnerable')stats.sung++;}
    if(v.r>=P.to||t>=out(v.n+1)-P.pull){v.r=-1;v.n++;}}lay();
   if(v.n>=v.all&&v.home===null)finish(Q);},
  holds:()=>v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>v.on||v.open>T(),busy:()=>v.on||v.open>T(),deep:()=>0,hit(){},end(){end();v.home=null;v.open=0;},
  look:()=>({on:v.on,n:v.n,all:v.all,r:v.r,d:v.on?hyp(player,{x:v.cx,y:v.cy}):0,done:v.done,back:v.back,speed:P.speed,open:v.open>T()})};}
Z.add('mb-murder01',ram);Z.add('c102-boss',song);
window.__STORYWORLD_BOSS_TRIAL_B_R4525__=Object.freeze({revision:'R4525',pure:Object.freeze({RULE})});
})();
