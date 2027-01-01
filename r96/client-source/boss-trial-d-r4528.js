/* R4528·R4529 보스의 시험 셋 — 사용자 2027-01-01 "이것도 검토개선구현적용"(밀착 안전 뒤 십자 · 되돌아오는 칼날), 돌 뒤에 숨기. 재미의 틀만 쓰고 그 보스의 물건으로 바꿨다.
 *  close 거두어 가는 모래 · 수확관(kair04): 모래가 그를 둘러싸고 돌다가 바깥을 모두 쓸어 간다. 금빛 시간의 실이 그리는 그의 품 안만 고요하다. 곧 네 갈래 모래 낫이 그어지니 비스듬히 비켜선다. 둘 다 넘기면 빈다.
 *       그려진 낫과 맞는 자리는 같은 각도 하나로 정한다. 밖으로 달아나도 맞는다.
 *  blades 되돌아오는 검 · 보라검천사(dist01): 보랏빛 검 다섯이 영웅 너머에 꽂혔다가 돌아서 붉게 타며 되돌아온다. 그와 검 사이에 섰다가 굳은 뒤 비키면 제 검에 맞는다. 맞을 줄에 들면 검이 아니라 그의 몸에 금빛 표시가 켜진다(검은 늘 붉다).
 *       타이밍 맞춰 막으면 그 검은 그에게 되돌아간다. 한꺼번에 여러 번 맞지 않는다.
 *  hide 무너진 돌 뒤 · 발록(dist06): 불길이 그에게 모이는 동안 떨어진 바위 뒤에 금빛 불씨가 고요한 자리를 그린다. 들어가면 더 밝아진다. 터지면 바위가 대신 부서지고 그가 빈다. 그는 모으는 동안 제자리에 서고, 바위는 지나갈 수 없다.
 * 얹는 틀과 빛의 뜻은 boss-trial-r4523.js */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_TRIAL_D_R4528__)return;
const Z=window.__STORYWORLD_BOSS_TRIAL_R4523__;if(!Z?.add)return;const{T,G,hyp,pose,stats,wound,halt,free,gone,mix,near}=Z.kit,TAU=Math.PI*2;
Object.assign(stats,{closes:0,hugged:0,slipped:0,volleys:0,selfHit:0,cutDown:0,hides:0,hidden:0,burnt:0});
const RULE=Object.freeze({
 /* ring·arms 예고 · safe 품 안, wide 낫의 반폭, long 낫의 길이 · k 세기 · open 둘 다 넘겼을 때 */
 close:Object.freeze({ring:1.3,arms:.95,safe:1.8,wide:.5,long:5.6,k:[1.1,1.2],open:2,far:4.4}),
 /* out 날아가는 때 · aim 돌아서 노리는 때, lock 마지막에 길이 굳는 때 · gap 검 사이 · speed 초당 칸 · hit 영웅, body 보스에 닿는 폭 · rest 한 번 맞으면 이만큼은 다시 안 맞음 · need 이만큼 제 검에 맞으면 open, 아니면 part */
 blades:Object.freeze({n:5,/* past 영웅 너머 꽂히는 거리, aside 옆 검의 줄이 그를 비껴가는 폭 */past:2.3,aside:.52,out:.5,aim:1.1,lock:.34,gap:.09,speed:11.5,hit:.46,body:.78,rest:.5,k:.85,need:3,open:2.2,part:.9,far:4}),
 /* charge 모으는 때 · w 숨는 자리의 반폭, l 길이 · solid 바위의 몸 · open 숨었을 때 */
 hide:Object.freeze({charge:2.15,w:.8,l:2.4,solid:.58,k:1.6,open:2.3,far:4.6})});
const arena=S=>G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(S.e),null),inside=(S,x,y,r)=>{const c=arena(S);return !c||Math.hypot(x-c.x,y-c.y)<=r;};
/* 네 조각 띠로 둥근 고리 */const round=(s,j,cx,cy,r,h,turn)=>{const d=TAU/4,b=j*d+turn,q=4/3*Math.tan(d/4)*r,p=s.p,c0=Math.cos(b),s0=Math.sin(b),c1=Math.cos(b+d),s1=Math.sin(b+d);p[0][0]=cx+c0*r;p[0][1]=h;p[0][2]=cy+s0*r;p[3][0]=cx+c1*r;p[3][1]=h;p[3][2]=cy+s1*r;p[1][0]=p[0][0]-s0*q;p[1][1]=h;p[1][2]=p[0][2]+c0*q;p[2][0]=p[3][0]+s1*q;p[2][1]=h;p[2][2]=p[3][2]-c1*q;};
/* 바닥 위 방향을 화면 기울기로: 길쭉한 불티를 흐르는 쪽으로 눕힌다 */const along=(x,y)=>Math.atan2(-(x+y)*.36,(x-y)*.707);
const band=(Q,o)=>Q.strand({p:[0,1,2,3].map(()=>Q.V(o.x,o.h??.2,o.y)),sway:0,grow:1,speed:4,...o});
const openFor=(S,v,t)=>{v.open=T()+t;S.atk=null;S.e.attack=null;S.rest=T()+t+.25;pose(S.e,'gap',.2,.06,t);};

/* 낫의 휨(옆으로 벗어난 몫) */const HOOK=[0,1.3,1.4,-1.05],hook=k=>{const u=1-k;return 3*u*u*k*HOOK[1]+3*u*k*k*HOOK[2]+k*k*k*HOOK[3];};
// ── 거두어 가는 모래 ──
function close(S){const P=RULE.close,v={on:'',t0:0,at:0,dir:0,cx:0,cy:0,ok:0,open:0,wall:[],calm:[],arm:[],bits:[]};
 const all=()=>[v.wall,v.calm,v.arm,v.bits],end=()=>{for(const L of all()){for(const q of L){q.move=null;gone(q,.2);}L.length=0;}v.on='';};
 const begin=Q=>{const{C,K}=Q.S.D;v.on='ring';v.t0=T();v.at=T()+P.ring;v.cx=S.e.x;v.cy=S.e.y;v.ok=0;stats.closes++;
  for(const[r,w]of[[2.5,.9],[3.7,1.15]])for(let j=0;j<4;j++){const s=band(Q,{x:v.cx,y:v.cy,row:K.sand,w,w1:w,rep:.24,flow:1.8,a:0,kind:'r4528-sand',i:j});if(s){s.r=r;v.wall.push(s);}}
  /* 품 안의 고요한 금빛 실 */for(let j=0;j<4;j++){const s=band(Q,{x:v.cx,y:v.cy,row:K.hour,w:.2,w1:.2,rep:.5,flow:.3,a:0,add:.5,front:0,kind:'r4528-calm',i:j});if(s)v.calm.push(s);}
  for(let i=0;i<4;i++){const q=Q.thing({x:v.cx,y:v.cy,h:.12,cell:C.spark,s:.4,flat:.55,add:.7,a:.95,in:.2,out:.15,front:0,tint:[1.9,1.5,.5],kind:'r4528-gold',i,move:o=>{const b=i/4*TAU+T()*.5;o.x=v.cx+Math.cos(b)*(P.safe-.12);o.y=v.cy+Math.sin(b)*(P.safe-.12);o.s=.42+.1*Math.sin(T()*6+i);}});if(q)v.bits.push(q);}
  /* 두 고리의 달궈진 날: 낱알을 흩지 않고 고리마다 낫 셋으로 잇는다. 뒤에 오는 네 갈래 낫과 같은 휨, 같은 붉은빛이라 한 공격으로 읽힌다 */const pc=Q.low()?4:6,len=Q.low()?1.2:1.05;for(let i=0;i<pc*6;i++){const q=Q.thing({x:v.cx,y:v.cy,h:.2,cell:C.spark,s:.1,flat:.3,add:.75,a:.95,in:.25,out:.15,tint:[2.4,.5,.3],kind:'r4528-ember',i,move:o=>{if(S.e.hp<=0&&v.on){end();return;}const t=T()-v.t0,grow=Math.min(1,t/P.ring),far=i%2,w=far?-1:1,k=((i>>1)%pc+.5)/pc,turn=Math.floor((i>>1)/pc)/3*TAU+w*t*(1+.8*t),R=far?3.75:2.55,span=(far?1.5:1.62)*(.55+.45*grow),at=u=>{const b=turn+w*u*span,r=R-.25*grow-.62*u*u;return[v.cx+Math.cos(b)*r,v.cy+Math.sin(b)*r];},p=at(k),n=at(k+.05),m=at(k-.05);o.x=p[0];o.y=p[1];o.h=.16+.1*Math.sin(k*Math.PI);/* 자루 쪽은 굵고 끝은 뾰족하다 */o.s=(R*span/pc*1.7)*len*(.42+.58*Math.sin(Math.PI*Math.min(1,.18+.8*k)));o.flat=.16+.2*Math.sin(Math.PI*k);o.rot=along(n[0]-m[0],n[1]-m[1]);}});if(q)v.bits.push(q);}
  Q.noise(.14,P.ring,500,2600,'bandpass');Q.chime(7,.5);for(const s of Q.of(Q.strands,'flow'))Q.pluck(s,.14);pose(S.e,'call',P.ring,.14,.3);return true;};
 const lay=()=>{const k=Math.min(1,(T()-v.t0)/P.ring);if(v.on==='ring'){for(const s of v.wall){round(s,s.i,v.cx,v.cy,s.r-.25*k,.25+.4*k,(T()-v.t0)*(1.2+1.6*k)*(s.r>3?-1:1));s.a=.25+.65*k;}for(const s of v.calm){round(s,s.i,v.cx,v.cy,P.safe-.1,.05,0);s.a=.5+.35*k;}}
  for(const s of v.arm){const a=v.dir+s.i*TAU/4,u=v.on==='arms'?Math.min(1,(T()-v.t0)/P.arms):1,c=Math.cos(a),d=Math.sin(a);/* 낫: 자루에서 바깥으로 갈수록 휘고 끝이 뾰족하다. 휨은 맞는 폭(wide) 안에 든다 */const edge=s.kind==='r4528-edge';for(let j=0;j<4;j++){const l=.25+j/3*(P.long-.25)*Math.min(1,.35+u),z=(HOOK[j]+(edge?[.02,.3,.3,.05][j]:0))*P.wide*u;s.p[j][0]=v.cx+c*l-d*z;s.p[j][1]=.06+.22*u*Math.sin(j/3*Math.PI)+(edge?.03:0);s.p[j][2]=v.cy+d*l+c*z;}if(edge){s.a=.75*u;s.w=.05;s.w1=.15;}else{s.a=.4+.6*u;s.add=.3*u;s.w=.5+1.15*P.wide*2*u;s.w1=.3;}}};
 const sweep=Q=>{/* 바깥을 쓸어 간다 */const d=Math.hypot(player.x-v.cx,player.y-v.cy),C=Q.S.D.C;halt(35);Q.shake(.4);Q.noise(.24,.5,2600,300);Q.jolt(v.cx,v.cy,1.1);for(let i=0;i<(Q.low()?4:9);i++){const a=i/9*TAU;Q.spray(v.cx+Math.cos(a)*3,.4,v.cy+Math.sin(a)*3,C.grain,3,5.2,{s:.24});}
  if(d<P.safe){v.ok++;stats.hugged++;Q.chime(6,1);Q.spray(player.x,.6,player.y,C.spark,Q.low()?3:7,2.8,{s:.22,add:.7,flat:.6,tint:[1.7,1.4,.5]});}else wound(S,P.k[0],'ring');
  for(const L of[v.wall,v.calm,v.bits]){for(const q of L){q.move=null;gone(q,.25);}L.length=0;}
  /* 네 갈래 낫: 하나는 늘 지금 영웅이 선 쪽을 겨눈다 */v.on='arms';v.t0=T();v.at=T()+P.arms;v.dir=d>.1?Math.atan2(player.y-v.cy,player.x-v.cx):S.rnd()*TAU;
  for(let j=0;j<4;j++){const s=band(Q,{x:v.cx,y:v.cy,row:Q.S.D.K.sand,w:.45,w1:.14,rep:.16,flow:3.2,a:.3,kind:'r4528-arm',i:j});if(s)v.arm.push(s);const b=band(Q,{x:v.cx,y:v.cy,row:Q.S.D.K.beam,w:.03,w1:.1,rep:.0001,flow:0,a:0,add:.85,kind:'r4528-edge',i:j});if(b)v.arm.push(b);const m=Q.low()?5:13;for(let i=0;i<m;i++){const q=Q.thing({x:v.cx,y:v.cy,h:.2,/* 달궈진 모래알이 날을 따라 흐른다 */cell:i%3===1?C.grain:C.spark,s:i%3===1?.34:.86,flat:i%3===1?1:.3,add:i%3===1?0:.75,a:.95,in:.1,out:.1,tint:i%3===1?[1.1,.95,.9]:[2.4,.5,.3],glow:i%3===1?1.95:0,kind:'r4528-stud',i,move:o=>{const k=((T()-v.t0)*1.5+i/m)%1,l=.5+k*(P.long-1),a=v.dir+j*TAU/4,z=(hook(k)+.3)*P.wide;o.x=v.cx+Math.cos(a)*l-Math.sin(a)*z;o.y=v.cy+Math.sin(a)*l+Math.cos(a)*z;o.h=.2+(i%3===1?.12*Math.sin(k*9+i):0);/* 날의 휨을 따라 눕는다 */const dz=(hook(Math.min(1,k+.04))-hook(Math.max(0,k-.04)))*P.wide/(.08*P.long);o.rot=i%3===1?T()*6+i:along(Math.cos(a)-Math.sin(a)*dz,Math.sin(a)+Math.cos(a)*dz);}});if(q)v.bits.push(q);}}
  Q.noise(.1,P.arms,900,3200,'bandpass');Q.clank(.6);};
 const cross=Q=>{const dx=player.x-v.cx,dy=player.y-v.cy,C=Q.S.D.C;let hit=false;for(let j=0;j<4;j++){const a=v.dir+j*TAU/4,u=dx*Math.cos(a)+dy*Math.sin(a),w=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(u>-.2&&u<P.long&&w<P.wide)hit=true;for(const l of[1.1,2.3,3.6])Q.spray(v.cx+Math.cos(a)*l,.3,v.cy+Math.sin(a)*l,C.grain,Q.low()?1:3,4.6,{s:.24});}
  Q.shake(.5);Q.thump(1.2);Q.noise(.26,.4,3200,260);if(hit)wound(S,P.k[1],'arms');else{v.ok++;stats.slipped++;Q.chime(8,.9);}const both=v.ok>=2;end();if(both){halt(55);Q.chime(10,1);openFor(S,v,P.open);}else S.rest=Math.max(S.rest,T()+.5);};
 return{v,name:'close',ready:Q=>hyp(S.e,player)<=P.far&&Q.things.length<96&&Q.strands.length<56,begin,every(Q){if(!v.on)return;lay();if(T()>=v.at){if(v.on==='ring')sweep(Q);else cross(Q);}},
  holds:()=>!!v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>!!v.on||v.open>T(),busy:()=>!!v.on||v.open>T(),deep:()=>0,hit(){},end(){end();v.open=0;},
  look:()=>({on:!!v.on,phase:v.on,at:v.at,safe:P.safe,dir:v.dir,ok:v.ok,open:v.open>T()})};}

// ── 되돌아오는 검 ──
function blades(S){const P=RULE.blades,v={on:'',t0:0,at:0,list:[],mark:null,self:0,was:0,hurtAt:-9,gold:0,open:0};
 const end=()=>{for(const b of v.list){b.q.move=null;gone(b.q,.25);}v.list=[];if(v.mark){v.mark.move=null;gone(v.mark,.15);v.mark=null;}v.on='';};
 const begin=Q=>{const e=S.e,d=hyp(e,player),base=Math.atan2(player.y-e.y,player.x-e.x),spots=[];for(let i=0;i<P.n;i++){/* 영웅 너머에 부채꼴로: 가운데 셋은 그와 영웅을 꿰는 줄에 든다 */const a=base+(i-(P.n-1)/2)*Math.min(.3,P.aside/Math.max(1,d));let hit=null;for(let r=P.past;r>=.9&&!hit;r-=.2){const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;if(free(x,y)&&inside(S,x,y,5.6))hit=[x,y];}if(!hit)return false;spots.push(hit);}
  const C=Q.S.D.C;v.on='out';v.t0=T();v.at=T()+P.out+P.aim;v.self=0;v.gold=0;v.hurtAt=-9;stats.volleys++;v.list=spots.map((p,i)=>{const b={i,x:e.x,y:e.y,dx:0,dy:0,fx:e.x,fy:e.y,px:p[0],py:p[1],gold:false,state:'out',gone:0,go:v.at+i*P.gap};
   b.q=Q.thing({x:e.x,y:e.y,h:1.5,cell:C.blade,s:1.7,in:.08,out:.25,a:1,kind:'r4528-blade',i,tint:[1.15,.9,1.5],move:(o,dt)=>{if(S.e.hp<=0&&v.on){end();return;}const t=T();
     if(b.state==='out'){/* 머리 위로 날아가 꽂힌다: 이때는 맞지 않는다 */const k=Math.min(1,(t-v.t0)/P.out);o.x=mix(b.fx,b.px,k);o.y=mix(b.fy,b.py,k);o.h=mix(1.5,.75,k)+Math.sin(k*Math.PI)*1.9;o.rot=k*TAU*1.5;if(k>=1){b.state='aim';b.x=b.px;b.y=b.py;G(()=>{const K=Q;K.clank(.5);K.spray(b.px,.2,b.py,C.shard,K.low()?2:4,3,{s:.22});});}}
     else if(b.state==='aim'){const u=Math.max(0,Math.min(1,(t-v.t0-P.out)/P.aim));o.x=b.x;o.y=b.y;o.h=.75+.35*u+.03*Math.sin(t*40)*u;/* 끝이 영웅을 겨누도록 돌아선다 */const s=(b.dx-b.dy)*.707,w=(b.dx+b.dy)*.36,a=Math.atan2(s,w);const r=Math.atan2(Math.sin(a-o.rot),Math.cos(a-o.rot));o.rot+=r*near(dt,9);o.tint[0]=mix(1.15,2.4,u);o.tint[1]=mix(.9,.4,u);o.tint[2]=mix(1.5,.42,u);}
     else{o.x=b.x;o.y=b.y;o.h=.95;if(b.state==='home'){o.tint[0]=2.3;o.tint[1]=1.85;o.tint[2]=.6;}}}});if(b.q)b.q.tint=[1.15,.9,1.5];return b;}).filter(b=>b.q);
  /* 제 검에 맞을 줄이면 그의 가슴에 금빛이 켜진다 */v.mark=Q.thing({x:e.x,y:e.y,h:1.5,cell:C.spark,s:.2,flat:.2/* 마름모가 아니라 번득이는 빛줄기로 */,add:.9,a:0,in:.05,out:.15,front:1,tint:[2.4,1.9,.6],kind:'r4528-mark',move:(o,dt)=>{o.x=S.e.x+.15;o.y=S.e.y+.15;const g=v.gold,w=near(dt,14);o.a=mix(o.a,g?.95:0,w);o.s=mix(o.s,g?.8+.24*g+.14*Math.sin(T()*16):.2,w);o.rot=.5+.18*Math.sin(T()*9);}});
  Q.noise(.14,.5,3200,900);Q.chime(4,.6);pose(S.e,'call',P.out+P.aim,.14,.5);return v.list.length>0;};
 const aim=b=>{const x=player.x-b.x,y=player.y-b.y,l=Math.hypot(x,y)||1;b.dx=x/l;b.dy=y/l;const e=S.e,ex=e.x-b.x,ey=e.y-b.y;b.gold=ex*b.dx+ey*b.dy>0&&Math.abs(ex*b.dy-ey*b.dx)<P.body;};
 const strike=(Q,b)=>{b.state='done';b.q.move=null;gone(b.q,.12);v.self++;stats.selfHit++;if(v.self===1)halt(60);Q.clank(1.1);Q.chime(5+v.self,1);Q.shake(.25);Q.spray(S.e.x,1.3,S.e.y,Q.S.D.C.feather,Q.low()?2:5,3.6,{leaf:true,s:.32});Q.spray(S.e.x,1.4,S.e.y,Q.S.D.C.spark,Q.low()?3:6,4.2,{s:.24,add:.7,flat:.6,tint:[1.7,1.4,.6]});};
 const fly=(Q,b,dt)=>{const l=P.speed*dt,n=Math.max(1,Math.ceil(l/.15));for(let i=0;i<n;i++){b.x+=b.dx*l/n;b.y+=b.dy*l/n;b.gone+=l/n;
   if(Math.hypot(b.x-S.e.x,b.y-S.e.y)<P.body){strike(Q,b);return;}
   if(b.state==='back'&&!b.met&&Math.hypot(b.x-player.x,b.y-player.y)<P.hit){b.met=true;if(T()-v.hurtAt<P.rest)continue;const r=wound(S,P.k,'blade');if(r==='parried'){/* 막아 낸 검은 그에게 되돌아간다. 멈칫은 첫 검에만 */b.state='home';const x=S.e.x-b.x,y=S.e.y-b.y,w=Math.hypot(x,y)||1;b.dx=x/w;b.dy=y/w;b.gone=0;if(!v.back){v.back=true;halt(45);}Q.chime(9,1);}else if(r!==false&&r!=='ignored'&&r!=='invulnerable'){v.hurtAt=T();stats.cutDown++;b.state='done';b.q.move=null;gone(b.q,.12);return;}}
   if(b.gone>9||G(()=>blocked(b.x,b.y,.05),false)&&b.gone>1){b.state='done';b.q.move=null;gone(b.q,.15);Q.spray(b.x,.5,b.y,Q.S.D.C.shard,Q.low()?1:3,3,{s:.2});return;}}};
 const finish=()=>{const n=v.self;end();if(n)openFor(S,v,n>=P.need?P.open:P.part);else S.rest=Math.max(S.rest,T()+.5);};
 return{v,name:'blades',ready:Q=>{const d=hyp(S.e,player);return d>1&&d<=P.far&&Q.things.length<104;},begin(Q){v.back=false;return begin(Q);},
  every(Q){if(!v.on)return;const t=T(),dt=Math.max(0,Math.min(.06,t-v.was));v.was=t;if(v.on==='out'&&t-v.t0>=P.out){v.on='aim';Q.noise(.08,P.aim,600,2400,'bandpass');}
   if(v.on==='aim'){if(t<v.at-P.lock)for(const b of v.list)aim(b);const g=v.list.filter(b=>b.gold).length;if(g>=P.need&&v.gold<P.need)Q.chime(8,.9);v.gold=g;if(t>=v.at){v.on='back';Q.noise(.2,.5,3600,700);Q.chime(3,.7);}}
   if(v.on==='back'){for(const b of v.list){if(b.state==='aim'&&t>=b.go)b.state='back';if(b.state==='back'||b.state==='home')fly(Q,b,dt);}v.gold=v.list.filter(b=>b.gold&&b.state!=='done').length;if(v.list.every(b=>b.state==='done'))finish();}},
  holds:()=>!!v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>!!v.on||v.open>T(),busy:()=>!!v.on||v.open>T(),deep:()=>0,hit(){},end(){end();v.open=0;},
  look:()=>({on:!!v.on,phase:v.on,at:v.at,lock:P.lock,list:v.list.map(b=>[b.x,b.y,b.gold]),gold:v.gold,self:v.self,open:v.open>T()})};}

// ── 무너진 돌 뒤 ──
function hide(S){const P=RULE.hide,v={on:false,t0:0,at:0,rx:0,ry:0,dx:1,dy:0,cx:0,cy:0,lit:false,rock:null,fire:[],gold:[],open:0};
 const lit=()=>{const x=player.x-v.rx,y=player.y-v.ry,f=x*v.dx+y*v.dy,s=Math.abs(x*-v.dy+y*v.dx);return f>=.3&&f<=P.l&&s<=P.w;};
 const end=()=>{for(const L of[v.fire,v.gold]){for(const q of L){q.move=null;gone(q,.2);}L.length=0;}if(v.rock){v.rock.move=null;gone(v.rock,.3);v.rock=null;}v.on=false;};
 /* 바위가 설 자리: 걸어서 그 뒤까지 닿고, 뒤가 비어 있고, 보스와 영웅에게 겹치지 않는 곳 */const place=()=>{const e=S.e,L=[];for(let i=0;i<20;i++)for(const r of[2.1,2.6,3.05]){const a=i/20*TAU,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r,u=[Math.cos(a),Math.sin(a)],bx=x+u[0]*1.15,by=y+u[1]*1.15,w=Math.hypot(bx-player.x,by-player.y);if(!free(x,y)||!free(bx,by)||!free(x+u[0]*1.7,y+u[1]*1.7)||Math.hypot(x-player.x,y-player.y)<.85||w>3.4||w<1||!inside(S,bx,by,6))continue;L.push([x,y,u,w]);}if(!L.length)return false;/* 그의 다리와 겹치면 바위가 안 보인다: 되도록 2.5칸 넘게 떨어진 곳 */for(const ok of[q=>Math.hypot(q[0]-e.x,q[1]-e.y)>2.5,/* 화면 앞쪽(아래)으로 숨게: 그가 우리 쪽을 보고 힘을 모으고, 영웅이 그의 등 뒤에 가리지 않는다 */q=>q[2][0]+q[2][1]>.2]){const M=L.filter(ok);if(M.length)L.splice(0,L.length,...M);}L.sort((a,b)=>a[3]-b[3]);const q=L[Math.floor(S.rnd()*Math.min(6,L.length))];v.rx=q[0];v.ry=q[1];v.dx=q[2][0];v.dy=q[2][1];return true;};
 const begin=Q=>{if(!place())return false;const{C,K}=Q.S.D,e=S.e;v.on=true;v.t0=T();v.at=T()+P.charge;v.cx=e.x;v.cy=e.y;v.lit=false;stats.hides++;
  v.rock=Q.thing({x:v.rx,y:v.ry,h:0,cell:C.boulder,s:2.5,base:true,rise:1,in:.05,out:.4,a:1,tint:[1.15,1,.95],kind:'r4529-rock',move:o=>{const k=Math.min(1,(T()-v.t0)/.3);o.h=(1-k*k)*5.5;if(k>=1&&!v.down){v.down=true;Q.thump(1.5);Q.shake(.35);Q.jolt(v.rx,v.ry,1);Q.spray(v.rx,.2,v.ry,C.ash,Q.low()?4:9,3.6,{s:.3,leaf:true});}}});v.down=false;
  /* 그에게 빨려드는 불길 */for(let i=0;i<5;i++){const a=i/5*TAU+.3,s=Q.strand({p:[0,1,2,3].map(()=>Q.V(e.x,.2,e.y)),row:K.flame,w:.5,w1:.16,rep:.22,flow:-2.6,sway:.02,grow:0,speed:2.2,a:.2,add:.35,kind:'r4529-fire',i});if(s){s.ang=a;v.fire.push(s);}}
  for(let i=0;i<10;i++){const q=Q.thing({x:e.x,y:e.y,h:.2,cell:C.spark,s:.34,flat:.5,add:.6,a:.95,in:.15,out:.1,tint:[2.3,.55,.3],kind:'r4529-ember',i,move:o=>{if(S.e.hp<=0&&v.on){end();return;}const k=((T()-v.t0)*(.7+.5*(T()-v.t0)/P.charge)+i*.37)%1,r=mix(4.6,.5,k*k),a=i*2.4+k*1.6;o.x=v.cx+Math.cos(a)*r;o.y=v.cy+Math.sin(a)*r;o.h=.2+k*1.3;o.a=Math.sin(k*Math.PI);}});if(q)v.fire.push(q);}
  /* 바위가 가려 주는 고요한 자리: 금빛 불씨가 그 둘레를 그린다 */const rim=[[.45,-.78],[.45,.78],[1.15,-.84],[1.15,.84],[1.9,-.66],[1.9,.66],[2.35,0]];rim.forEach(([f,s],i)=>{const q=Q.thing({x:v.rx+v.dx*f-v.dy*s,y:v.ry+v.dy*f+v.dx*s,h:.14,cell:C.spark,s:.7,flat:.4,add:.7,a:0,in:.3,out:.12,front:0,tint:[1.7,1.3,.45],kind:'r4529-gold',i,move:(o,dt)=>{const w=near(dt,12);o.a=mix(o.a,v.lit?1:.7,w);o.s=mix(o.s,(v.lit?1:.72)+.06*Math.sin(T()*5+i),w);o.tint[0]=mix(o.tint[0],v.lit?2.5:1.6,w);o.tint[1]=mix(o.tint[1],v.lit?2:1.2,w);o.tint[2]=mix(o.tint[2],v.lit?.75:.4,w);}});if(q){q.tint=[1.7,1.3,.45];v.gold.push(q);}});
  for(const s of Q.of(Q.strands,'chain'))Q.pluck(s,.2);Q.rumble(1.1,P.charge);Q.noise(.14,P.charge,140,900,'bandpass');pose(e,'call',P.charge,.14,.5);return true;};
 const lay=()=>{const k=Math.min(1,(T()-v.t0)/P.charge);for(const s of v.fire){if(!s.p)continue;const a=s.ang+k*.9;for(let j=0;j<4;j++){const u=j/3,r=mix(4.2-1.4*k,.35,u);s.p[j][0]=v.cx+Math.cos(a+u*.8)*r;s.p[j][1]=.15+u*u*1.5;s.p[j][2]=v.cy+Math.sin(a+u*.8)*r;}s.a=.25+.65*k;s.w=.5+.35*k;}};
 const solid=()=>{/* 바위는 지나갈 수 없다 */const x=player.x-v.rx,y=player.y-v.ry,d=Math.hypot(x,y);if(!v.down||d>=P.solid)return;const a=d>.02?[x/d,y/d]:[v.dx,v.dy],X=v.rx+a[0]*P.solid,Y=v.ry+a[1]*P.solid;if(!G(()=>blocked(X,Y,.25),false)){player.x=X;player.y=Y;}};
 const waves=Q=>{for(const s of Q.strands){const m=s.wave4529;if(!m)continue;const u=Math.min(1,(T()-m.t)/.55);round(s,s.i,m.x,m.y,.6+6.4*(1-(1-u)*(1-u)),.3+.7*Math.sin(u*Math.PI),.4);s.a=.95*(1-u);}};
 const blast=Q=>{const ok=lit(),{C,K}=Q.S.D,x=v.rx,y=v.ry,t0=T();for(let j=0;j<4;j++){const s=band(Q,{x:v.cx,y:v.cy,row:K.flame,w:1.5,w1:1.5,rep:.16,flow:2,a:.9,add:.3,life:.55,kind:'r4529-wave',i:j});if(s)s.wave4529={t:t0,x:v.cx,y:v.cy};}
  halt(65);Q.shake(.9);Q.jolt(v.cx,v.cy,1.6);Q.thump(2);Q.rumble(1.5,1.2);Q.noise(.3,.9,1500,120);Q.spray(x,1,y,C.stone,Q.low()?7:15,5.6,{s:.42});Q.spray(x,.5,y,C.ash,Q.low()?4:8,3.6,{s:.32,leaf:true});Q.spray(v.cx,1.3,v.cy,C.spark,Q.low()?6:14,6,{s:.28,add:.6,flat:.6});
  if(ok){stats.hidden++;Q.chime(9,1);Q.spray(player.x,.7,player.y,C.spark,Q.low()?3:7,2.6,{s:.22,add:.7,flat:.6,tint:[1.7,1.4,.5]});}else{stats.burnt++;wound(S,P.k,'hide');}
  if(v.rock){v.rock.move=null;gone(v.rock,.05);v.rock=null;}end();if(ok)openFor(S,v,P.open);else S.rest=Math.max(S.rest,T()+.7);};
 return{v,name:'hide',ready:Q=>hyp(S.e,player)<=P.far&&Q.things.length<94&&Q.strands.length<60,begin,every(Q){waves(Q);if(!v.on)return;lay();solid();const n=lit();if(n!==v.lit){v.lit=n;if(n)Q.chime(7,.9);}if(T()>=v.at)blast(Q);},
  holds:()=>v.on||v.open>T(),lazy:()=>v.open>T(),hollow:()=>v.on||v.open>T(),busy:()=>v.on||v.open>T(),deep:()=>0,hit(){},end(){end();v.open=0;},
  look:()=>({on:v.on,at:v.at,rock:[v.rx,v.ry],shade:[v.rx+v.dx*1.15,v.ry+v.dy*1.15],lit:v.lit,open:v.open>T()})};}
Z.add('mb-kair04-v31231',close);Z.add('mb-dist01',blades);Z.add('dist06-boss',hide);
window.__STORYWORLD_BOSS_TRIAL_D_R4528__=Object.freeze({revision:'R4528',pure:Object.freeze({RULE})});
})();
