/* R2956 2부 앞쪽 보스 다섯의 등장·국면 전환·처치 장면. 틀(띠·조각·바닥·카메라)은 R2951 것을 그대로 쓰고 방만 더한다.
 *  솔로몬의 봉인식: 갈라진 검은 바다에서 형상이 차례로 솟고, 하나씩 마주하면 하나씩 가라앉아 바다가 본래 크기로 줄어든다
 *  나태의 집: 등줄기에 달라붙은 쓰레기 산이 솟는다. 산이 갈라지면 창문의 검은 비닐이 한 장씩 뜯기고 아침빛이 든다
 *  금이 간 안경: 목을 감은 뱀의 몸이 바닥까지 흘러내려 똬리를 튼다. 끝에는 사진 위의 칼자국이 하나씩 지워진다
 *  탐식의 주방: 바닥이 살점처럼 부풀고 칼과 팬이 떠돈다. 끝에는 버려졌던 접시 하나가 깨끗한 바닥에 놓인다
 *  붉은 하이힐: 막이 오르고 거대한 손이 실을 드리운다. 실을 하나씩 끊으면 붉은 무대가 흰 불빛 하나로 바뀐다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2956/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__;if(!F?.add||!F.kit)return;const Q=F.kit,{V,clamp,mix,ease,rnd,TAU,strands,things,strand,kick,pluck,cut,thing,spray,fall,free,around,back,seat,of,on1,beam,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const row=(L,k)=>of(L,k).sort((a,b)=>a.i-b.i),leave=(q,t=.4)=>{if(q&&q.life===Infinity){q.life=q.age+t;q.out=Math.min(q.out,t);}},glide=(q,f,r)=>{q.move=(o,dt)=>f(o,1-Math.exp(-dt*r),dt);return q;};
/* 바닥으로 내려앉은 뒤 깨지는 것 */
const drop=(q,cell,n,o={})=>{if(!q)return;q.move=null;q.hang=null;q.base=false;q.g=10;q.vh=o.up??1;q.spin=rnd(4,-4);q.kind='drop';const T=(q.vh+Math.sqrt(q.vh*q.vh+20*Math.max(.05,q.h)))/10;q.life=q.age+T+.05;q.out=.05;on1(Q.S.t+T*(Q.S.pace||1),()=>{spray(q.x,.2,q.y,cell,n,4,{s:.24});chime(o.note??7,.8);clank(.5);});};
/* 위에서 떨어져 바닥에 앉는 살림살이. 닿는 순간 먼지와 종이가 튄다 */
const land=(o,hit)=>{let v=0,down=false;const q=thing({...o,h:o.h??7,base:true});if(q)q.move=(s,dt)=>{if(down)return;v+=22*dt;s.h-=v*dt;if(s.h<=0){s.h=0;down=true;s.move=null;hit?.(s);thump(.9);shake(.28);}};return q;};

const ACTS={
 /* 솔로몬의 봉인식: 검은 바다 */
 ep1b01:{
  at:[-1.95,-1.42,-.9,-.36,.36,.9,1.42,1.95],
  spout(x,y,k=1){const{K,C}=Q.S.D;strand({p:[V(x,-.1,y),V(x+rnd(.12,-.12),1*k,y),V(x+rnd(.2,-.2),2*k,y),V(x+rnd(.3,-.3),2.7*k,y)],row:K.water,w:1.25*k,w1:.8*k,speed:4.4,life:.85,rep:.3,flow:-1.5,sway:.02,a:.95,kind:'spout'});for(const s of of(strands,'spout'))s.veil=true;spray(x,1.6*k,y,C.drop,low()?3:6,3.6*k,{s:.24});},
  demon(i,o={}){const a=this.at[i],[x,y]=free(a,4.5+(i%2)*.75),{C}=Q.S.D;return thing({x,y,cell:i%2?C.other:C.one,s:1.75+back(a)*.55,base:true,rise:0,riseTo:1,speed:2.1,flip:a>0,tint:[.74,1.02,1.1],kind:'demon',i,...o});},
  /* 보스를 도는 검은 물결 두 줄 */
  swell(k){const e=Q.S.e,c=k%3,d=TAU/4.6,b=(k>2?-1:1)*this.turnA+c*TAU/3,r=this.wide*(k>2?1.34:1),q=.48*r,h=.24+.1*Math.sin(this.turnA*2+k),P=u=>[e.x+Math.cos(u)*r,e.y+Math.sin(u)*r],[x0,y0]=P(b),[x3,y3]=P(b+d);return[V(x0,h,y0),V(x0-Math.sin(b)*q,h+.16,y0+Math.cos(b)*q),V(x3+Math.sin(b+d)*q,h+.05,y3-Math.cos(b+d)*q),V(x3,h,y3)];},
  tide(k,o={}){return strand({p:this.swell(k),row:Q.S.D.K.water,w:k>2?.34:.46,rep:.24,flow:.7,sway:0,speed:2.6,a:.5,add:.55,kind:'tide',i:k,...o});},
  set(){this.turnA=0;this.wide=2.6;this.wideTo=2.6;const{C}=Q.S.D;[-2.35,2.35].forEach((a,i)=>{const[x,y]=free(a,4.7);thing({x,y,cell:i?C.sealB:C.sealA,s:1.6,base:true,rise:1,tint:[.86,.88,.9],kind:'stone',i});});Q.S.want=1.6;Q.S.open=1.6;},
  tick(dt){this.turnA=(this.turnA+dt*.6)%TAU;this.wide+=(this.wideTo-this.wide)*(1-Math.exp(-dt*4));for(const s of of(strands,'tide')){const w=this.swell(s.i);for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];}},
  ready(){for(let i=0;i<8;i++)this.demon(i,{rise:1});for(let k=0;k<6;k++)this.tide(k,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.9,2.4);for(let k=0;k<6;k++)on1(.15+k*.1,()=>this.tide(k));/* 갈라진 수면 아래에서 악마의 형상이 차례로 */[3,4,2,5,1,6,0,7].forEach((i,n)=>on1(.25+n*(sn-.65)/8,()=>{const q=this.demon(i);if(q)this.spout(q.x,q.y,.8);noise(.09,.5,900,240);chime(6-(n>>1),.5);}));},
  snap(){const e=Q.S.e,{C}=Q.S.D;this.wide=1.2;this.wideTo=2.8;for(let i=0;i<(low()?3:6);i++){const a=i/6*TAU;this.spout(e.x+Math.cos(a)*1.7,e.y+Math.sin(a)*1.7,1.05);}spray(e.x,1.2,e.y,C.drop,14,5.6,{s:.28});for(const q of of(things,'demon')){q.riseTo=1.12;on1(Q.S.t+.3,()=>{q.riseTo=1;});}noise(.2,.9,2400,260);},
  turn(n){this.wide=1.3;this.wideTo=2.8+n*.25;/* 고개를 돌려도 사라지지 않고 한 걸음씩 다가온다 */for(const q of of(things,'demon'))on1(.08+q.i*.07,()=>{const[x,y]=free(this.at[q.i],4.5+(q.i%2)*.75-n*.62);glide(q,(o,k)=>{o.x+=(x-o.x)*k;o.y+=(y-o.y)*k;},3.4);this.spout(q.x,q.y,.62);q.riseTo=1+n*.08;});rumble(1,1.4);},
  dead(){const{K,C}=Q.S.D,e=Q.S.e;spray(e.x,1.4,e.y,C.drop,18,5,{s:.3});this.wideTo=1.1;
   /* 하나씩 마주하였다. 마주한 것은 하나씩 가라앉는다 */[3,4,2,5,1,6,0,7].forEach((i,n)=>on1(.55+n*.24,()=>{const q=row(things,'demon').find(v=>v.i===i);if(!q)return;q.move=null;q.riseTo=0;q.speed=2.4;leave(q,.7);q.out=.25;spray(q.x,1.5,q.y,C.spark,3,2.4,{s:.22,add:.6,flat:.6});this.spout(q.x,q.y,.5);chime(1+n,.8);}));
   /* 바다가 본래 크기로 줄어들고, 봉인이 닫힌다 */on1(2.1,()=>{Q.S.dieTo=1;whoosh(1);for(const s of of(strands,'tide')){s.to=0;}});on1(2.7,()=>{Q.S.goTo=1;chime(8);const c=seat();for(let k=0;k<4;k++){const b=k/4*TAU,d=TAU/4,r=2.75,q=.5523*r,P=u=>[c.x+Math.cos(u)*r,c.y+Math.sin(u)*r],[x0,y0]=P(b),[x3,y3]=P(b+d);strand({p:[V(x0,.4,y0),V(x0-Math.sin(b)*q,.4,y0+Math.cos(b)*q),V(x3+Math.sin(b+d)*q,.4,y3-Math.cos(b+d)*q),V(x3,.4,y3)],row:K.seal,w:.3,speed:1.6,rep:.2,sway:0,add:.25,life:RULE_END-Q.S.t,kind:'seal',i:k,wait:k*.12});}beam(c.x,c.y,{life:2,w:1.8,w1:2.8});});on1(3,()=>{for(let i=0;i<10;i++){const[x,y]=around(rnd(TAU),rnd(3,.8));thing({x,y,h:.2,cell:C.gold,s:rnd(.26,.14),vh:rnd(1.7,.8),flat:.6,add:.5,in:.2,life:rnd(1.8,1.1),kind:'bit'});}for(const q of of(things,'stone'))leave(q,1.6);});}},

 /* 나태의 집: 쓰레기 산과 검은 비닐 */
 ep1b02:{
  heap:[[-.5,2.3,0,1.9],[.5,2.3,0,1.9],[0,2.7,.55,1.8],[-1,2.5,0,1.35],[1,2.5,0,1.35],[-.34,2.5,1.45,1.25],[.38,2.5,1.55,1.2],[.02,2.4,2.3,1.15],[-.12,2.2,3.05,.95]],
  spot(i){const[a,r]=this.heap[i],e=Q.S.e,b=a*1.25-Math.PI*.75;return[e.x+Math.cos(b)*r*.72,e.y+Math.sin(b)*r*.72];},
  bag(i,o={}){const[,,h,s]=this.heap[i],[x,y]=this.spot(i),{C}=Q.S.D,q=thing({x,y,h,cell:i<5&&i!==2?C.pile:C.bag,s,base:true,rise:0,riseTo:1,speed:3.6,flip:i%2,rot:i>4?rnd(.2,-.2):0,tint:i<5&&i!==2?[.66,.63,.6]:[.44,.44,.5],kind:'bag',i,...o});if(q)glide(q,(v,k)=>{if(!Q.S)return;const[X,Y]=this.spot(i);v.x+=(X-v.x)*k;v.y+=(Y-v.y)*k;},5);return q;},
  /* 창문을 가린 검은 비닐: 뒤쪽에 다섯 장 */
  sheet(i,o={}){const a=(i-2)*.36,[x,y]=around(a,5.2+(i%2)*.12),n=(i%2?.14:-.12);return strand({p:[V(x,4.5,y),V(x+n,3.2,y-n),V(x-n,1.8,y+n),V(x+n*2,.35,y-n*2)],row:Q.S.D.K.vinyl,w:1.95,w1:1.7,speed:2.4,rep:.13,sway:.035,a:1,kind:'vinyl',i,front:0,...o});},
  litter(x,y,n){spray(x,.5,y,Q.S.D.C.note,n,3.4,{leaf:true,s:.36});spray(x,.3,y,Q.S.D.C.dust,n+2,3,{leaf:true,s:.24});},
  set(){const{C}=Q.S.D;for(let i=0;i<5;i++)this.sheet(i,{grow:1});const[x,y]=free(1.75,4.9);thing({x,y,cell:C.tv,s:1.7,base:true,rise:1,tint:[.86,.84,.82],kind:'tv',i:0});for(let i=0;i<3;i++)this.bag(i,{rise:.55,riseTo:.55});Q.S.want=2.4;Q.S.open=2.4;Q.S.lit=Q.S.litTo=.35;},
  ready(){for(const q of of(things,'bag'))q.life=0;for(let i=0;i<9;i++)this.bag(i,{rise:1});this.big(0,0);this.big(1,0);Q.S.want=6.6;},
  big(k,h=7){const{C}=Q.S.D,a=[-1.3,1.3,-1.95][k],[x,y]=free(a,4.4);return land({x,y,h,cell:[C.sofa,C.bed,C.fridge][k],s:[2,2,1.9][k],flip:k===1,tint:[.88,.85,.82],kind:'junk',i:k},q=>{if(h)this.litter(q.x,q.y,4);});},
  intro(sn){Q.S.want=6.6;rumble(.8,2.2);/* 등줄기를 따라 쓰레기 산이 솟는다 */for(const q of of(things,'bag'))on1(.1+q.i*.1,()=>{q.riseTo=1;});for(let i=3;i<9;i++)on1(.35+(i-3)*(sn-.75)/6,()=>{const q=this.bag(i);if(q)this.litter(q.x,q.y,2);noise(.08,.35,1500,300);thump(.35);});for(const s of of(strands,'vinyl'))on1(.3+s.i*.16,()=>{kick(s,rnd(2,-2),0,rnd(2,-2));});},
  snap(){const e=Q.S.e,{C}=Q.S.D;this.big(0);on1(Q.S.t+.14,()=>this.big(1));spray(e.x,2.4,e.y,C.note,10,4.8,{leaf:true,s:.42});spray(e.x,1,e.y,C.splinter,8,5,{s:.24});for(const s of of(strands,'vinyl'))kick(s,rnd(5,-5),1,rnd(5,-5));for(const q of of(things,'bag')){q.riseTo=1.1;on1(Q.S.t+.25,()=>{q.riseTo=1;});}},
  turn(n){const e=Q.S.e,{C}=Q.S.D;for(const q of of(things,'bag')){q.riseTo=.82;on1(.3+q.i*.03,()=>{q.riseTo=1+n*.07;});}if(n===1)on1(.25,()=>this.big(2));else{const t=of(things,'tv')[0];if(t){spray(t.x,1,t.y,C.spark,8,3.4,{s:.2,add:.6,flat:.6});spray(t.x,.8,t.y,C.splinter,6,3.6,{s:.24});leave(t,.1);noise(.12,.5,5200,600);}}
   for(const s of of(strands,'vinyl'))kick(s,rnd(4,-4),0,rnd(4,-4));this.litter(e.x,e.y,7);rumble(.8,.9);},
  dead(){const{C}=Q.S.D,e=Q.S.e,c=seat();
   /* 약병을 밟아 부순 자리에서 인장의 빛이 솟아 쓰레기 산을 가른다 */spray(e.x,.3,e.y,C.splinter,9,3.6,{s:.2});on1(.35,()=>{beam(e.x-.3,e.y-.3,{life:1.5,w:.9,w1:1.5});whoosh(1.1);chime(6);});
   row(things,'bag').reverse().forEach((q,i)=>on1(.55+i*.06,()=>{q.move=null;q.base=false;q.h+=q.s*.42;const s=q.i===2||q.i===7?(i%2?1:-1):(this.heap[q.i][0]>0?1:-1);q.vx=s*rnd(3.4,2.2)*.7;q.vy=-s*rnd(3.4,2.2)*.7;q.vh=rnd(2.6,1.2);q.g=11;q.spin=s*rnd(3.4,1.4);q.life=q.age+rnd(1.3,1);q.out=.45;this.litter(q.x,q.y,1);if(i%2)thump(.4);}));
   /* 창문 앞에 서서 검은 비닐을 같이 뜯기 시작했다 */[2,1,3,0,4].forEach((k,i)=>on1(1.5+i*.36,()=>{const s=row(strands,'vinyl').find(v=>v.i===k);if(s){const got=cut(s,.08,.7);for(const g of got){g.rest=[rnd(.6,-.6),-4.6,rnd(.6,-.6)];g.life=1.2;kick(g,rnd(3,-3),-3,rnd(3,-3));}}Q.S.litTo=i+1;noise(.1,.35,4200,900,'highpass');chime(3+i);}));
   for(const k of ['junk','tv'])for(const q of of(things,k))on1(2.2+q.i*.2,()=>leave(q,1));on1(1.2,()=>{Q.S.dieTo=1;});on1(3.2,()=>{fall(C.dust,8,{r:4,s:.2,over:.6});for(let i=0;i<9;i++){const[x,y]=around(rnd(1,-1),rnd(4,1.4));thing({x,y,h:rnd(2.4,.8),cell:C.spark,s:rnd(.16,.09),vh:.25,flat:.8,add:.6,in:.4,life:rnd(1.7,1.1),kind:'bit'});}beam(c.x,c.y,{life:1.8,w:2,w1:3});});}},

 /* 금이 간 안경: 목을 감은 뱀 */
 ep1b03:{
  N:7,grip:1,gripTo:1,sway:0,
  /* 목을 감은 뱀의 몸이 바닥까지 흘러내려 한 바퀴 반 똬리를 튼다. 머리는 보스의 목에 있다 */
  path(u){const e=Q.S.e,b=-Math.PI*.75+u*TAU*1.42+this.sway*.16,r=mix(.75,2.75,Math.pow(u,.8))*this.grip+Math.sin(u*19-this.sway*2)*.07;return[e.x+Math.cos(b)*r,.26+.42*Math.pow(1-u,3),e.y+Math.sin(b)*r];},
  part(i){const n=this.N,a=i/n,b=(i+1)/n,d=.0001,P=u=>this.path(clamp(u)),L=(p,q,k)=>p.map((v,j)=>v+q[j]*k),D=u=>{const x=P(u+d),y=P(u-d),w=clamp(u+d)-clamp(u-d);return x.map((v,j)=>(v-y[j])/w);},k=(b-a)/3,p0=P(a),p3=P(b);return[p0,L(p0,D(a),k),L(p3,D(b),-k),p3];},
  girth(u){return .07+.45*Math.pow(1-u,.62)*(u<.08?.75:1);},
  body(i,o={}){return strand({p:this.part(i),row:Q.S.D.K.snake,w:this.girth(i/this.N),w1:this.girth((i+1)/this.N),rep:.42,sway:0,speed:5.4,kind:'snake',i,...o});},
  pane(i,o={}){const a=(i-3.5)*.44+.02,[x,y]=around(a,4.2+(i%2)*.5);return thing({x,y,h:1.1+back(a)*.8+(i%3)*.34,cell:i%4===1?Q.S.D.C.knife:Q.S.D.C.glass,s:.62+(i%3)*.16,rot:a>0?2.6-a*.5:.5+a*.5,bob:.09,in:.25,kind:'pane',i,...o});},
  mirror(i){const[x,y]=free([-1.75,1.75][i],4.8);return thing({x,y,cell:Q.S.D.C.mirror,s:2.15,base:true,rise:0,riseTo:1,speed:2.6,flip:i,tint:[.9,.94,.95],kind:'mirror',i});},
  /* 사진 속 여자의 얼굴에는 칼자국이 겹쳐 있었다 */
  photo(){const[x,y]=around(0,4.7);thing({x,y,h:2.35,cell:Q.S.D.C.photo,s:1.75,in:.4,bob:.04,front:0,tint:[.9,.9,.9],kind:'photo'});},
  scar(i,o={}){const[x,y]=around(0,4.6),a=[.5,-.7,1.2,-.2,.95][i],l=.62-.07*(i%3),c=[[0,.1],[.05,.2],[-.12,.05],[.02,-.12],[.14,.22]][i],u=Math.cos(a)*l*.7071,h=Math.sin(a)*l,X=x+c[0]*.7071+.14,Y=y-c[0]*.7071+.14,H=2.35+c[1];return strand({p:[V(X-u,H-h,Y+u),V(X-u*.33,H-h*.33+.03,Y+u*.33),V(X+u*.33,H+h*.33-.03,Y-u*.33),V(X+u,H+h,Y-u)],row:Q.S.D.K.crack,w:.13,w1:.05,rep:.5,sway:0,speed:9,add:.2,kind:'scar',i,...o});},
  set(){this.grip=this.gripTo=1;this.sway=0;this.photo();for(let i=0;i<2;i++)this.scar(i,{grow:1});Q.S.want=2;Q.S.open=2;},
  tick(dt){this.sway+=dt*1.3;this.grip+=(this.gripTo-this.grip)*(1-Math.exp(-dt*6));for(const s of of(strands,'snake')){const w=this.part(s.i);for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];}},
  ready(){for(let i=2;i<5;i++)this.scar(i,{grow:1});for(let i=0;i<this.N;i++)this.body(i,{grow:1});for(let i=0;i<8;i++)this.pane(i);for(let i=0;i<2;i++)this.mirror(i);Q.S.want=6.4;},
  intro(sn){Q.S.want=6.4;for(let i=2;i<5;i++)on1(.15+(i-2)*.2,()=>{this.scar(i);noise(.07,.12,7200,3000,'highpass');});for(let i=0;i<2;i++)on1(.35+i*.18,()=>this.mirror(i));for(let i=0;i<8;i++)on1(.3+i*.1,()=>{const q=this.pane(i,{rise:1});if(q)chime(5+(i%3),.4);});for(let i=0;i<this.N;i++)on1(.5+i*(sn-.85)/this.N,()=>{this.body(i);noise(.05,.3,2600,900,'highpass');});},
  snap(){const{C}=Q.S.D,e=Q.S.e;this.grip=1.2;for(const q of of(things,'mirror')){spray(q.x,1.3,q.y,C.glass,8,4.4,{s:.26});}for(const q of of(things,'pane')){q.spin=rnd(1.4,-1.4);on1(Q.S.t+.5,()=>{q.spin=0;});}spray(e.x,1.4,e.y,C.glass,12,5,{s:.24});spray(e.x,.4,e.y,C.spark,12,5,{s:.2,add:.6,flat:.6});noise(.16,.6,7400,1500,'highpass');},
  turn(n){const{C}=Q.S.D;this.gripTo=.72;on1(.8,()=>{this.gripTo=1-n*.06;});row(things,'pane').forEach((q,i)=>on1(.1+i*.05,()=>drop(q,C.glass,3,{up:1.2,note:4+i%4})));on1(1.35,()=>{for(let i=0;i<8;i++)this.pane(i);});const m=row(things,'mirror')[n-1];if(m)on1(.2,()=>{spray(m.x,1.2,m.y,C.glass,14,4.6,{s:.32});m.riseTo=0;m.speed=5;leave(m,.3);clank(1);});},
  dead(){const{K,C}=Q.S.D,e=Q.S.e;this.gripTo=1.12;spray(e.x,1.5,e.y,C.glass,8,4,{s:.22});on1(.3,()=>{beam(e.x-.2,e.y-.2,{life:1.7,w:.8,w1:1.3});chime(7);});
   /* 질투를 인정하자 뱀이 꼬리부터 재가 된다 */row(strands,'snake').reverse().forEach((s,i)=>on1(.55+i*.17,()=>{const m=Q.bez(s.p,.5);spray(m[0],m[1],m[2],C.ash,5,2.2,{leaf:true,s:.34});spray(m[0],m[1],m[2],C.spark,2,2,{s:.18,add:.6,flat:.6});s.life=s.age+.16;noise(.05,.3,2200,500);}));on1(.6+this.N*.17,()=>{spray(e.x,1.9,e.y,C.ash,10,2.8,{leaf:true,s:.36});whoosh(.8);});
   row(things,'pane').forEach((q,i)=>on1(.7+i*.13,()=>drop(q,C.glass,3,{up:.3,note:8-i})));
   /* 사진 위의 칼자국이 하나씩 지워진다 */on1(1.7,()=>{Q.S.dieTo=1;});row(strands,'scar').forEach((s,i)=>on1(2.15+i*.28,()=>{const m=Q.bez(s.p,.5);s.life=s.age+.3;spray(m[0],m[1],m[2],C.spark,2,1.2,{leaf:true,s:.16,add:.6});chime(2+i);}));
   on1(2.4,()=>{Q.S.goTo=1;for(const q of of(things,'mirror'))leave(q,1);});on1(3.1,()=>{const c=seat();beam(c.x,c.y,{life:1.8,w:1.7,w1:2.6});/* 금 간 안경만 바닥에 남는다 */const g=thing({x:c.x,y:c.y,h:.32,cell:C.glasses,s:.95,in:.4,life:RULE_END-Q.S.t,out:.5,front:0,kind:'glasses'});void g;fall(C.note,4,{r:3.6,s:.3,over:.5});for(const q of of(things,'photo'))leave(q,1.5);});}},

 /* 탐식의 주방: 위장이 된 바닥 */
 ep1b04:{
  at:[-1.75,-1.12,-.48,.48,1.12,1.75],beat:0,
  loop(i,o={}){const a=this.at[i],d=a>0?-1:1,[x0,y0]=around(a-d*.17,4.7),[x3,y3]=around(a+d*.33,4.1),h=1.4+back(a)*1.7;return strand({p:[V(x0,-.3,y0),V(x0,h*1.12,y0),V(mix(x0,x3,.8),h*1.3,mix(y0,y3,.8)),V(x3,-.25,y3)],row:Q.S.D.K.gut,w:.62,w1:.42,rep:.2,sway:.012,flow:.05,speed:1.5,kind:'gut',i,...o});},
  mound(i,o={}){const a=[-1.42,-.02,1.42][i],[x,y]=free(a,i===1?4.6:4.3);return thing({x,y,cell:Q.S.D.C.meat,s:i===1?2.7:2.1,base:true,rise:0,riseTo:1,speed:1.5,flip:i===2,tint:[.92,.82,.8],kind:'meat',i,...o});},
  /* 마구 던져진 식칼과 프라이팬이 머리 위를 돈다 */
  tool(i,o={}){const{C}=Q.S.D,q=thing({x:0,y:0,h:.6,cell:i%2?C.pan:C.knife,s:i%2?1.05:.95,rot:i*1.1,spin:(i%2?1:-1)*(1.1+i*.12),in:.2,kind:'tool',i,...o});if(!q)return null;const p=this.orbit(i);q.x=p[0];q.y=p[2];q.move=(v,dt)=>{if(!Q.S)return;const w=this.orbit(v.i),k=1-Math.exp(-dt*3.2);v.x+=(w[0]-v.x)*k;v.h+=(w[1]-v.h)*k;v.y+=(w[2]-v.y)*k;};return q;},
  orbit(i){const e=Q.S.e,b=this.beat*.55+i/6*TAU,r=2.35;return[e.x+Math.cos(b)*r-.35,3.55+Math.sin(this.beat*.8+i*2)*.22,e.y+Math.sin(b)*r-.35];},
  dish(i){const[x,y]=around(rnd(TAU),rnd(1.8,.9));return thing({x,y,h:.8,cell:i%3?Q.S.D.C.plate:Q.S.D.C.food,s:.62,rot:rnd(.6,-.6),vh:rnd(5.4,3.6),vx:rnd(1.8,-1.8),vy:rnd(1.8,-1.8),g:10,spin:rnd(5,-5),life:9,kind:'dish',i});},
  set(){this.beat=0;const{C}=Q.S.D;[[-2.3,C.bin,1.35],[2.3,C.cart,1.7]].forEach(([a,cell,s],i)=>{const[x,y]=free(a,4.8);thing({x,y,cell,s,base:true,rise:1,tint:[.88,.86,.84],kind:'ware',i});});this.mound(1,{rise:.5,riseTo:.5});Q.S.want=1.9;Q.S.open=1.9;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'gut')){const k=1+.13*Math.sin(this.beat*2.6-s.i*1.1);s.w0??=s.w;s.w10??=s.w1;s.w=s.w0*k;s.w1=s.w10*(2-k);}for(const q of of(things,'meat'))if(q.rise>=.98&&q.riseTo>=1)q.rise=1+.03*Math.sin(this.beat*2.6+q.i);},
  ready(){for(const q of of(things,'meat'))q.life=0;for(let i=0;i<3;i++)this.mound(i,{rise:1});for(let i=0;i<6;i++){this.loop(i,{grow:1});this.tool(i,{h:3.5});}Q.S.want=6.6;},
  intro(sn){Q.S.want=6.6;rumble(1,2.4);for(const q of of(things,'meat')){q.riseTo=1;}[0,2].forEach((i,k)=>on1(.25+k*.2,()=>this.mound(i)));[2,3,1,4,0,5].forEach((i,n)=>on1(.3+n*(sn-.9)/6,()=>{this.loop(i);thump(.5);noise(.09,.5,520,120);}));for(let i=0;i<6;i++)on1(.75+i*.13,()=>{this.tool(i);clank(.35);});},
  smash(q){spray(q.x,Math.max(.2,q.h),q.y,Q.S.D.C.chip,5,3.4,{s:.24});q.life=0;chime(7,.5);},
  snap(){const e=Q.S.e,{C}=Q.S.D;for(let i=0;i<(low()?4:8);i++){const q=this.dish(i);on1(Q.S.t+rnd(1,.75),()=>{if(q&&things.includes(q))this.smash(q);});}spray(e.x,1.2,e.y,C.bit,12,4.6,{leaf:true,s:.34});spray(e.x,.4,e.y,C.spark,10,5,{s:.2,add:.6,flat:.6});for(const s of of(strands,'gut'))kick(s,rnd(3,-3),3,rnd(3,-3));clank(1.3);},
  turn(n){const e=Q.S.e,{C}=Q.S.D;row(things,'tool').forEach((q,i)=>on1(.08+i*.06,()=>{q.move=null;q.kind='thrown';const b=Math.atan2(q.y-e.y,q.x-e.x);q.vx=Math.cos(b)*5;q.vy=Math.sin(b)*5;q.vh=1.4;q.g=11;q.spin=rnd(14,-14);q.life=q.age+1.1;on1(.08+i*.06+.75,()=>{clank(.8);spray(q.x,.2,q.y,C.spark,3,2.6,{s:.18,add:.6,flat:.6});});}));on1(1.35,()=>{for(let i=0;i<6;i++)this.tool(i);});for(const s of of(strands,'gut')){kick(s,0,4,0);s.w0=(s.w0??s.w)+.08;}for(const q of of(things,'meat'))q.riseTo=1.05+n*.1;
   /* 오래된 고백 쪽지와 졸업 사진이 뒤섞인다 */spray(e.x,1.6,e.y,C.love,5+n*2,4,{leaf:true,s:.44});if(n>1)spray(e.x,1.6,e.y,C.photo,5,4,{leaf:true,s:.5});thump(.9);},
  dead(){const{C}=Q.S.D,e=Q.S.e;spray(e.x,1.4,e.y,C.love,6,3.6,{leaf:true,s:.44});
   /* 치부를 인정하자 가루가 되며 */for(let i=0;i<5;i++)on1(.25+i*.22,()=>spray(e.x+rnd(.6,-.6),.5+i*.5,e.y+rnd(.6,-.6),C.ash,6,2.2,{leaf:true,s:.34}));
   row(things,'tool').forEach((q,i)=>on1(.45+i*.22,()=>{q.move=null;q.g=12;q.vh=.6;q.spin*=.4;q.kind='fallen';q.life=q.age+2.6;q.out=.6;on1(.45+i*.22+.72,()=>{clank(.9);spray(q.x,.15,q.y,C.spark,2,2,{s:.16,add:.6,flat:.6});});}));
   [0,5,1,4,2,3].forEach((k,i)=>on1(.9+i*.18,()=>{const s=row(strands,'gut').find(v=>v.i===k);if(s){s.to=0;s.speed=2.4;}noise(.06,.4,480,140);}));for(const q of of(things,'meat'))on1(1.1+q.i*.22,()=>{q.riseTo=0;q.speed=1.1;leave(q,1.1);});on1(1.6,()=>{Q.S.dieTo=1;whoosh(.7);});
   /* 최고급이 아닐 뿐이었다. 버려졌던 접시 하나 */on1(2.4,()=>{Q.S.goTo=1;const c=seat();beam(c.x,c.y,{life:2.3,w:1.5,w1:2.4});thing({x:c.x,y:c.y,h:.42,cell:C.food,s:1.15,in:.5,out:.5,life:RULE_END-Q.S.t,front:0,kind:'served'});chime(5);for(const q of of(things,'ware'))leave(q,1.4);});on1(2.9,()=>{fall(C.photo,2,{r:2.4,s:.42,over:.2});fall(C.love,5,{r:3.6,s:.36,over:.6});chime(8);});}},

 /* 붉은 하이힐: 등에서 이어진 실 */
 ep1b05:{
  N:9,lift:0,liftTo:0,
  hand(){const e=Q.S.e;return[e.x-1.15,3.75+this.lift+Math.sin(this.beat*1.1)*.07,e.y-1.15];},
  line(i){const e=Q.S.e,[x,h,y]=this.hand(),t=i/(this.N-1)-.5,f=Math.round((t+.5)*3)/3-.5,ux=.7071;return[V(x+f*1.15*ux+.05,h-1.15+Math.abs(f)*.2,y-f*1.15*ux+.05),V(x+(f*.7+t*.5)*ux+.2,mix(h,2.2,.62),y-(f*.7+t*.5)*ux+.2),V(e.x-.36+t*1.15*ux,2.35-Math.abs(t)*.3,e.y-.36-t*1.15*ux),V(e.x-.2+t*.72*ux,1.75-Math.abs(t)*.7,e.y-.2-t*.72*ux)];},
  thread(i,o={}){return strand({p:this.line(i),row:Q.S.D.K.thread,w:.13,rep:.7,sway:0,speed:4.6,add:.12,kind:'thread',i,front:0,...o});},
  mask(i,o={}){const a=(i-3.5)*.42,[x,y]=around(a,4.9+(i%2)*.5);return thing({x,y,h:1.2+back(a)*.55+(i%2)*.7,cell:(i+this.sad)%4===1||this.sad>1&&i%2?Q.S.D.C.tear:Q.S.D.C.smile,s:.94,rot:(i%2?1:-1)*.07,bob:.07,in:.3,tint:[.86,.76,.78],kind:'mask',i,...o});},
  /* 막: 가운데서 양옆으로 열린다 */
  drape(i){const a=i?1.62:-1.62,[x1,y1]=free(a,5.4),[x0,y0]=around(i?.32:-.32,5.2),q=thing({x:x0,y:y0,cell:i?Q.S.D.C.right:Q.S.D.C.left,s:4.1,base:true,rise:1,tint:[.86,.8,.8],kind:'drape',i});if(q)glide(q,(v,k)=>{if(!this.openIt)return;v.x+=(x1-v.x)*k;v.y+=(y1-v.y)*k;},3);return q;},
  set(){this.beat=0;this.sad=0;this.openIt=false;this.lift=this.liftTo=5.5;for(let i=0;i<2;i++)this.drape(i);Q.S.want=2.1;Q.S.open=2.1;},
  tick(dt){this.beat+=dt;this.lift+=(this.liftTo-this.lift)*(1-Math.exp(-dt*3.4));for(const q of of(things,'hand')){const p=this.hand();q.x=p[0];q.h=p[1];q.y=p[2];}for(const s of of(strands,'thread')){const w=this.line(s.i);for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];}},
  grab(){const p=this.hand();return thing({x:p[0],y:p[2],h:p[1],cell:Q.S.D.C.hand,s:3.1,in:.2,front:0,tint:[.92,.84,.84],move:()=>{},kind:'hand'});},
  ready(){this.openIt=true;this.lift=this.liftTo=0;this.grab();for(let i=0;i<this.N;i++)this.thread(i,{grow:1});for(let i=0;i<8;i++)this.mask(i);Q.S.want=6.6;Q.S.lit=Q.S.litTo=1;},
  intro(sn){Q.S.want=6.6;on1(.1,()=>{this.openIt=true;whoosh(.9);Q.S.litTo=1;clank(.7);});[3,4,2,5,1,6,0,7].forEach((i,n)=>on1(.35+n*.1,()=>{this.mask(i);chime(1+(n>>1),.4);}));on1(.55,()=>{this.grab();this.liftTo=0;rumble(.7,1);});[4,3,5,2,6,1,7,0,8].forEach((i,n)=>on1(1.05+n*(sn-1.15)/this.N,()=>{this.thread(i);noise(.03,.15,5200,2400,'highpass');}));},
  snap(){const e=Q.S.e,{C}=Q.S.D;this.lift=.7;for(const s of of(strands,'thread'))pluck(s,.05);spray(e.x,1.4,e.y,C.petal,16,4.6,{leaf:true,s:.36});spray(e.x,.4,e.y,C.spark,14,5.2,{s:.22,add:.6,flat:.6});for(const q of of(things,'mask')){q.spin=rnd(2,-2);on1(Q.S.t+.35,()=>{q.spin=0;q.rot=(q.i%2?1:-1)*.12;});}},
  turn(n){const e=Q.S.e,{C}=Q.S.D;this.liftTo=.95;on1(.45,()=>{this.liftTo=-.12*n;});for(const s of of(strands,'thread')){pluck(s,.07);s.w+=.02;}this.sad=n;/* 누구도 먼저 웃음을 거두지 못한다 */row(things,'mask').forEach((q,i)=>on1(.25+i*.06,()=>{const w=this.mask(q.i,{in:.12});if(w)w.age=0;q.life=q.age+.12;q.out=.12;chime(6-(i>>1),.5);}));spray(e.x,1.5,e.y,C.petal,10,4,{leaf:true,s:.34});clank(1);},
  dead(){const{C}=Q.S.D,e=Q.S.e;spray(e.x,1.4,e.y,C.petal,14,3.8,{leaf:true,s:.36});
   /* 방향을 되찾은 무기로 실을 하나씩 끊어 내었다 */[4,3,5,2,6,1,7,0,8].forEach((k,i)=>on1(.5+i*.19,()=>{const s=row(strands,'thread').find(v=>v.i===k);if(!s)return;const m=Q.bez(s.p,.6);cut(s,.6,.8);spray(m[0],m[1],m[2],C.spark,2,2.4,{s:.18,add:.6,flat:.6});this.lift+=.16;chime(i,.9);}));
   on1(2.3,()=>{this.liftTo=6.5;whoosh(1);for(const q of of(things,'hand'))leave(q,1.1);});row(things,'mask').forEach((q,i)=>on1(1.5+i*.15,()=>drop(q,C.china,4,{up:.3,note:7-(i>>1)})));on1(1.9,()=>{Q.S.litTo=0;Q.S.dieTo=1;for(const q of of(things,'drape'))leave(q,1.6);});
   /* 붉은 불이 꺼지고 흰 불빛 하나, 벗어 둔 구두 */on1(2.7,()=>{Q.S.goTo=1;clank(1);const c=seat();beam(c.x,c.y,{life:2.2,w:1.5,w1:1});thing({x:c.x,y:c.y,cell:C.heel,s:1.15,base:true,rise:1,in:.35,out:.5,life:RULE_END-Q.S.t,front:0,kind:'heel'});fall(C.petal,9,{r:3.4,s:.26,over:.7});});}}};
/* 처치 장면의 끝(초). 끝까지 남는 것의 수명을 맞춘다 */
let RULE_END=5;for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){RULE_END=Q.S.D.dead;return d.call(this);};}

/* 바닥 다섯. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 검은 바다: 가운데서 갈라지고 물결이 바깥으로 번진다. uDie = 본래 크기로 줄어든 바다, uGo = 일흔두 눈금의 봉인 */
 sea:`vec4 scene(vec2 p,float d,float a){float R=mix(uOpen,.4,smoothstep(0.,1.,uDie)),n=fb(p*1.1+vec2(uT*.1,-uT*.07)),in1=smoothstep(R+.1,R-.8,d+(n-.5)*1.8);float w=fb(vec2(p.x*.9+n*.9,p.y*1.5+uT*.16)),c1=smoothstep(.09,.0,abs(fract(w*5.-uT*.12)-.5)),c2=smoothstep(.05,.0,abs(fract(w*9.+uT*.2+d*.3)-.5));
 float rg=d*1.15+(n-.5)*2.6-uT*.55,cr=fract(rg),cs=smoothstep(.55,.97,cr)*smoothstep(1.,.97,cr);vec4 o=vec4(.012,.05,.066,in1*.88);o=over(o,vec3(.03,.17,.2),smoothstep(.3,.75,w)*in1*.75);o=over(o,vec3(.1,.42,.46),cs*in1*(.35+.4*n));o=over(o,vec3(.7,.95,.95),smoothstep(.9,.96,cr)*smoothstep(1.,.975,cr)*smoothstep(.42,.66,ns(p*2.7+uT*.2))*in1*.8);o=over(o,vec3(.2,.6,.62),c1*in1*.4*smoothstep(.4,.62,n));o=over(o,vec3(.7,.95,.95),c2*in1*.3*smoothstep(.5,.7,n));
 for(int i=0;i<3;i++){float b=float(i)*2.0944+.5;vec2 u=vec2(cos(b),sin(b)),v=vec2(-u.y,u.x),q=vec2(d*cos(a),d*sin(a));float X=dot(q,u),Y=dot(q,v)+(fb(vec2(X*1.3,float(i)*7.))-.5)*1.3,wd=(.1+.1*uStage+.2*uFlash)*smoothstep(-.2,1.4,X)*smoothstep(6.4,3.,X)*(1.-uDie);o=over(o,vec3(.36,.72,.74),smoothstep(wd+.16,wd,abs(Y))*step(.01,wd)*in1*.5);o=over(o,vec3(0.,.004,.008),smoothstep(wd,wd-.05,abs(Y))*step(.03,wd)*in1);}
 float foam=smoothstep(.34,.0,abs(d+(n-.5)*1.8-R+.4))*smoothstep(.35,.6,ns(p*5.+uT*.6));o=over(o,vec3(.76,.92,.92),foam*in1*(.3+.4*smoothstep(0.,.3,uDie)*(1.-uDie)));
 if(uGo>0.){float g=uGo,rg=smoothstep(.07,.02,abs(d-2.35))+smoothstep(.05,.015,abs(d-1.72)),tk=step(.34,abs(fract(a/6.2832*72.)-.5))*smoothstep(.02,.0,abs(d-2.03)-.2)*smoothstep(-3.1416,3.1416,a*0.+g*9.-3.1416);vec2 q=vec2(d*cos(a),d*sin(a));float tri=9.;for(int i=0;i<6;i++){float b=float(i)*1.0472,c=b+2.0944;tri=min(tri,seg(q,vec2(cos(b),sin(b))*1.7,vec2(cos(c),sin(c))*1.7));}float m=clamp(rg+tk+smoothstep(.05,.015,tri),0.,1.)*smoothstep(g*4.,g*4.-1.2,d);o=over(o,vec3(.9,.62,.22),smoothstep(3.4,.4,d)*.24*g);o=over(o,mix(vec3(.86,.62,.26),vec3(1.,.94,.72),.5+.5*sin(uT*2.-d*2.)),m*.92);}return o;}`,
 /* 얼룩진 마루와 흩어진 이력서. uLit 0..5 = 비닐이 뜯긴 창에서 드는 아침빛 */
 squalor:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.6,d+fb(p*1.3)*1.6)*(1.-uDie*.9);float n=fb(p*1.2),st=smoothstep(.46,.7,n),wet=smoothstep(.6,.72,fb(p*.9+9.));vec4 o=vec4(.05,.036,.026,open*.66);o=over(o,vec3(.17,.12,.075),st*open*.6);o=over(o,vec3(.02,.016,.014),wet*open*.7);o=over(o,vec3(.42,.36,.26),smoothstep(.05,.0,abs(n-.5))*open*.2);
 float pp=0.,ln=0.,ed=0.;for(int k=0;k<2;k++){float z=k==0?.95:1.5;vec2 q=p*z+float(k)*5.3,id=floor(q),f=fract(q)-.5;f-=(vec2(h1(id),h1(id+5.))-.5)*.5;float b=h1(id+11.)*6.28,c=cos(b),s=sin(b);f=vec2(f.x*c-f.y*s,f.x*s+f.y*c);float on=step(.56,h1(id+3.)),m=max(abs(f.x)/.15,abs(f.y)/.2);float in1=smoothstep(1.,.92,m)*on;pp=max(pp,in1);ed=max(ed,smoothstep(1.16,1.,m)*on);ln=max(ln,in1*step(.5,fract(f.y*22.))*step(abs(f.x),.1));}o=over(o,vec3(.02,.015,.012),ed*open*.6);o=over(o,vec3(.62,.57,.47),pp*open*.72);o=over(o,vec3(.2,.16,.14),ln*open*.5);
 vec2 q=vec2(d*cos(a),d*sin(a));float lt=0.;for(int i=0;i<5;i++){float on=clamp(uLit-float(i),0.,1.);if(on<=0.)continue;float k=i==0?0.:i==1?-1.:i==2?1.:i==3?-2.:2.,Y=q.y-k*1.75-(q.x-5.)*k*-.05,L=smoothstep(5.8,4.6,q.x)*smoothstep(-5.4,-1.,q.x+on*1.4-1.4);float bx=smoothstep(.84,.5,abs(Y)+(1.-L)*.2)*L;float mt=smoothstep(.07,.03,abs(fract(q.x*.42+.2)-.5));lt=max(lt,bx*(1.-mt*.75)*on);}
 o=over(o,vec3(1.,.8,.5),lt*.34);o=over(o,vec3(1.,.93,.74),lt*lt*(.26+.1*ns(p*3.+uT*.2)));return o;}`,
 /* 먼지 한 톨 없는 흰 바닥에 안경알처럼 번진 금. uStage = 금의 깊이, uGo = 다시 이어진 바닥 */
 lens:`float ray(vec2 q,float a,float d,float n,float s){float u=a*n/6.2832,i=floor(u),b=(h1(vec2(mod(i,n),s))-.5)*.62;float f=(fract(u)-.5-b-(ns(vec2(d*1.7,i*3.+s))-.5)*.42)*d*6.2832/n;return abs(f);}
vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.2,d+fb(p*1.5)*.9)*(1.-uDie);vec4 o=vec4(.6,.7,.73,open*.17);vec2 g=abs(fract(p*.5)-.5);o=over(o,vec3(.86,.94,.96),smoothstep(.485,.497,max(g.x,g.y))*open*.35);float w=.022+.012*uStage+.03*uFlash,r1=ray(p,a,d,11.,1.),c1=smoothstep(w,w*.3,r1)*smoothstep(.35,.9,d);float cr=0.;for(int i=0;i<4;i++){float rr=1.1+float(i)*1.35,seg1=ns(vec2(a*2.2+float(i)*5.,float(i)));float R=rr+(seg1-.5)*.8;cr=max(cr,smoothstep(w,w*.3,abs(d-R))*step(.42-.12*uStage,h1(vec2(floor(a*11./6.2832),float(i)))));}
 float r2=ray(p,a,d,23.,7.),c2=smoothstep(w*.7,w*.2,r2)*smoothstep(2.3,3.2,d)*step(.5,uStage+uFlash);float c=max(max(c1,cr),c2)*(1.-uGo);float pane=h1(vec2(floor(a*11./6.2832),floor((d-1.1)/1.35)));o=over(o,mix(vec3(.12,.22,.26),vec3(.82,.94,.97),pane),smoothstep(.55,1.,abs(pane-.5)*2.)*.3*open*(1.-uGo));o=over(o,vec3(.03,.07,.08),smoothstep(w*3.,w,min(r1,9.))*smoothstep(.35,.9,d)*.4*open*(1.-uGo));o=over(o,mix(vec3(.66,.88,.9),vec3(1.),uFlash),c*open*.92);
 float ven=smoothstep(.56,.74,fb(p*1.4+vec2(0.,uT*.16)))*smoothstep(5.6,2.,d);o=over(o,vec3(.1,.34,.2),ven*.34*open);if(uGo>0.){float in1=smoothstep(uGo*5.8,uGo*5.8-3.4,d+(fb(p*1.3)-.5)*1.2);o=over(o,vec3(.93,.96,.95),in1*.26);o=over(o,vec3(1.,1.,.97),smoothstep(.6,.0,abs(d-uGo*5.8+1.2))*(1.-uGo)*.6);}return o;}`,
 /* 살점처럼 부풀어 접히는 바닥. 가장자리 타일은 들려 있다. uGo = 깨끗한 타일과 따뜻한 불빛 */
 gut:`vec4 scene(vec2 p,float d,float a){float R=uOpen*(1.-uDie),n=fb(p*.8+vec2(uT*.05,0.)),e=d+(fb(p*1.4)-.5)*1.7,in1=smoothstep(R,R-.5,e);float f=sin(d*2.5+n*6.5-uT*1.5+sin(a*3.)*1.2),h=.5+.5*f,rid=smoothstep(.05,.95,h),cre=smoothstep(.2,.0,h);vec4 o=vec4(.0);if(in1>0.){vec3 c=mix(vec3(.17,.045,.045),vec3(.5,.2,.17),rid);c=mix(c,vec3(.66,.36,.29),smoothstep(.8,1.,h)*.5);c*=.72+.5*ns(p*3.);o=vec4(c,in1*.84);o=over(o,vec3(.05,.004,.012),cre*in1*.85);o=over(o,vec3(1.,.86,.8),smoothstep(.95,1.,h)*smoothstep(.62,.85,ns(p*5.+uT*.3))*in1*.45);float v=smoothstep(.035,.0,abs(fb(p*1.9+4.)-.5));o=over(o,vec3(.32,.03,.09),v*in1*.55);o=over(o,vec3(.5,.52,.16),smoothstep(.64,.78,fb(p*1.6+20.))*in1*.3);}
 float rim=smoothstep(R+1.5,R+.2,e)*(1.-in1);vec2 id=floor(p*1.25),t=fract(p*1.25)-.5;float up=step(.5,h1(id)),b=(h1(id+2.)-.5)*.9*up,c0=cos(b),s0=sin(b);t=vec2(t.x*c0-t.y*s0,t.x*s0+t.y*c0);float tl=smoothstep(.46,.42,max(abs(t.x),abs(t.y)));o=over(o,vec3(.02,.01,.012),rim*(1.-uDie)*.75);o=over(o,mix(vec3(.38,.34,.3),vec3(.62,.57,.5),h1(id+4.)),tl*up*rim*(1.-uDie)*.8);
 if(uGo>0.){float in2=smoothstep(uGo*4.2,uGo*4.2-3.,d);vec2 g=abs(fract(p*1.25)-.5);float ln=smoothstep(.465,.49,max(g.x,g.y)),ck=mod(floor(p.x*1.25)+floor(p.y*1.25),2.);o=over(o,mix(vec3(.8,.76,.68),vec3(.95,.92,.85),ck),in2*.4);o=over(o,vec3(.4,.36,.32),ln*in2*.35);o=over(o,vec3(1.,.84,.52),smoothstep(3.2,.2,d)*.34*uGo);}return o;}`,
 /* 붉은 조명이 켜진 무대 마루. uLit = 붉은 불, uGo = 흰 불빛 하나 */
 stage:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-.9,d)*(1.-uDie);vec2 q=vec2(d*cos(a),d*sin(a));float pl=q.y*1.5,id=floor(pl),f=fract(pl),off=h1(vec2(id,3.))*4.,jn=smoothstep(.03,.0,abs(fract((q.x+off)*.28)-.5)-.0),gp=smoothstep(.06,.0,min(f,1.-f)),gr=ns(vec2(q.x*1.2+id*9.,pl*7.));vec4 o=vec4(.075,.014,.02,open*.72);o=over(o,mix(vec3(.2,.035,.045),vec3(.38,.08,.08),h1(vec2(id,floor((q.x+off)*.28+.5)))),open*.5);o=over(o,vec3(.5,.13,.11),smoothstep(.6,.85,gr)*open*.24);o=over(o,vec3(.015,.0,.005),max(gp,jn)*open*.8);
 float sp=smoothstep(3.1,2.6,d+(ns(vec2(a*4.,1.))-.5)*.05),so=smoothstep(4.6,2.4,d);o=over(o,vec3(.95,.14,.2),so*.2*uLit*open);o=over(o,vec3(1.,.4,.38),sp*(.24+.05*sin(uT*1.7)+.2*uFlash)*uLit*open);o=over(o,vec3(1.,.72,.66),smoothstep(.1,.02,abs(d-2.86))*.45*uLit*open);
 for(int i=0;i<9;i++){float b=3.1416+(float(i)-4.)*.2;vec2 c=vec2(cos(b),sin(b))*5.1;float k=length(q-c);o=over(o,vec3(1.,.62,.42),smoothstep(.13,.06,k)*uLit*open);o=over(o,vec3(1.,.3,.22),smoothstep(1.,.05,k)*.26*uLit*open);}
 if(uGo>0.){float w=smoothstep(2.1,1.75,d),h=smoothstep(3.6,1.4,d);o=over(o,vec3(.03,.026,.034),smoothstep(6.,2.,d)*.4*uGo);o=over(o,vec3(.8,.84,.92),h*.12*uGo);o=over(o,vec3(.96,.96,.93),w*.44*uGo);o=over(o,vec3(.2,.19,.2),w*gp*.4*uGo);}return o;}`};
const SEAT={sea:{x:16.4,y:13},house:{x:16.2,y:13.4},white:{x:16,y:12.8},stage:{x:16,y:13}};
const SCENES={
 ep1b01:[{id:'mb-ep1b01',name:'검은 바다',K:{water:0,dark:1,beam:2,seal:3},C:{one:0,other:1,sealA:2,sealB:3,rock:4,drop:5,spark:6,gold:7,shard:8,feather:9},tint:[.01,.035,.05],ground:'sea',seat:SEAT.sea,dead:5,far:.96},[.5,.86,.9]],
 ep1b02:[{id:'b02-boss',name:'쓰레기 산',K:{vinyl:0,dust:1,beam:2,string:3},C:{pile:0,bag:1,fridge:2,sofa:3,bed:4,tv:5,window:6,note:7,vial:8,splinter:9,spark:10,dust:11},tint:[.045,.035,.025],ground:'squalor',seat:SEAT.house,dead:5,tall:.6,far:.96,dim:.46},[1,.8,.5]],
 ep1b03:[{id:'b03-boss',name:'목을 감은 뱀',K:{snake:0,crack:1,beam:2,venom:3},C:{serpent:0,mirror:1,photo:2,glasses:3,shards:4,glass:5,spark:6,ash:7,note:8,knife:9,feather:10},tint:[.03,.05,.05],ground:'lens',seat:SEAT.white,dead:4.9,tall:.5},[.7,.96,.94]],
 ep1b04:[{id:'b04-boss',name:'위장이 된 주방',K:{gut:0,bile:1,beam:2,grease:3},C:{meat:0,knife:1,pan:2,food:3,plate:4,bin:5,love:6,photo:7,cart:8,chip:9,spark:10,ash:11,bit:9},tint:[.055,.02,.02],ground:'gut',seat:SEAT.white,dead:4.9,tall:.5,far:.98},[1,.62,.46]],
 ep1b05:[{id:'b05-boss',name:'등에 이어진 실',K:{thread:0,cloth:1,beam:2,glow:3},C:{hand:0,smile:1,tear:2,left:3,right:4,lamp:5,heel:6,seats:7,petal:8,china:9,spark:10,feather:11},tint:[.06,.012,.022],ground:'stage',seat:SEAT.stage,dead:5,tall:1.1,far:.94,dim:.4},[1,.36,.4]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2956/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2956__=Object.freeze({revision:'R2956',zones:Object.keys(SCENES)});
})();
