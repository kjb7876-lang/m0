/* R2953 1부 뒤쪽 보스 넷의 등장·국면 전환·처치 장면. 틀(띠·조각·바닥·카메라)은 R2951 것을 그대로 쓰고 방만 더한다.
 *  병원: 같은 복도가 두 얼굴로 번갈아 보인다. 묶인 띠를 끊고, 쓰러뜨리면 풍경이 제 모습을 되찾는다
 *  주사실: 작은 약병 하나만 남고 모든 것이 멀어진다. 천사가 끌어안은 줄 알았던 금빛 날개는 줄이었다
 *  중독의 도시: 스스로를 속이던 말이 띠가 되어 휘감고, 쓰러져 있던 내가 하나씩 빛으로 돌아간다
 *  천사의 가면: 흰 깃이 검게 물들고 가면이 갈라져 수많은 얼굴이 된다. 끝에는 창문에 하나씩 불이 켜진다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2953/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__;if(!F?.add||!F.kit)return;const Q=F.kit,{V,clamp,mix,ease,rnd,TAU,strands,things,strand,kick,pluck,endOf,cut,thing,spray,fall,free,around,back,seat,of,on1,beam,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const row=(L,k)=>of(L,k).sort((a,b)=>a.i-b.i),leave=(q,t=.4)=>{if(q&&q.life===Infinity){q.life=q.age+t;q.out=Math.min(q.out,t);}};
/* 바닥으로 내려앉은 뒤 깨지는 것 */
const drop=(q,cell,n,o={})=>{if(!q)return;q.move=null;q.hang=null;q.base=false;q.g=10;q.vh=o.up??1;q.spin=rnd(4,-4);q.kind='drop';const T=(q.vh+Math.sqrt(q.vh*q.vh+20*Math.max(.05,q.h)))/10;q.life=q.age+T+.05;q.out=.05;on1(Q.S.t+T*(Q.S.pace||1),()=>{spray(q.x,.2,q.y,cell,n,4,{s:.24});chime(o.note??7,.8);clank(.5);});};

const ACTS={
 /* 피로 물든 병원 */
 ep1a08:{
  at:[-1.45,-.92,-.42,.42,.92,1.45],
  lamp(i){const a=this.at[i],[x,y]=around(a,3.7+(i%2)*.8),h=3.7+back(a)*.9,{K,C}=Q.S.D,s=strand({p:[V(x,9,y),V(x,7.4,y),V(x,5.8,y),V(x,h,y)],row:K.cable,w:.09,grow:1,sway:.03,rep:.3,kind:'hang',i});return thing({x,y,h,cell:C.dead,s:1.35,hang:s,flip:i>2,kind:'lamp',i});},
  shine(i,k=1){const q=row(things,'lamp').find(v=>v.i===i);if(!q)return;const{K,C}=Q.S.D;q.cell=C.tube;strand({p:[V(q.x,q.h-.1,q.y),V(q.x,q.h*.66,q.y),V(q.x,q.h*.33,q.y),V(q.x,-.05,q.y)],row:K.beam,w:.42,w1:1.5,grow:1,a:.4*k,add:.95,sway:0,rep:.1,kind:'glow',i,front:0});/* 빛기둥은 바닥에 닿으며 옅어지고, 바닥에는 납작한 빛이 고인다 */const pool=Q.foot(q.x,q.y,{w:.62,a:.42*k,kind:'glow',i,front:0});if(pool)pool.pool=true;for(const s of of(strands,'glow'))s.veil=!s.pool;noise(.05,.12,5200,1800,'highpass');},
  dark(i){const q=row(things,'lamp').find(v=>v.i===i);if(q)q.cell=Q.S.D.C.dead;for(const s of of(strands,'glow'))if(s.i===i){s.life=s.age+.08;}},
  curtain(i,red){const a=[-1.75,-.68,.68,1.75][i],[x,y]=free(a,5.7),{C}=Q.S.D;return thing({x,y,cell:red?C.red:C.gray,s:2.1+back(a)*.4,base:true,rise:0,riseTo:1,speed:3.4,flip:i>1,tint:[.8,.8,.82],in:.2,kind:'curtain',i});},
  staff(i){const a=[-1.15,1.15,0][i],[x,y]=free(a,5.2);return thing({x,y,cell:Q.S.D.C.masked,s:2.1,base:true,rise:0,riseTo:1,speed:4,flip:i===1,tint:[.86,.84,.84],kind:'staff',i});},
  /* 손목을 묶었던 침대의 띠. 터지는 순간 끊고 나온다 */
  bind(){const p=Q.hero(),K=Q.S.D.K;if(!p)return;for(let i=0;i<4;i++){const b=i/4*Math.PI+.3,c=Math.cos(b)*1.15,s=Math.sin(b)*1.15,h=1.15+i*.12;strand({p:[V(p.x-c,-.05,p.y-s),V(p.x-c*.75,h,p.y-s*.75),V(p.x+c*.75,h,p.y+s*.75),V(p.x+c,-.05,p.y+s)],row:K.strap,w:.17,speed:3.4,rep:.34,sway:0,kind:'strap',i,wait:i*.1});}},
  set(){const{C}=Q.S.D;for(let i=0;i<6;i++)this.lamp(i);[-1.95,2].forEach((a,i)=>{const[x,y]=free(a,4.9);thing({x,y,cell:i?C.monitor:C.iv,s:1.7,base:true,rise:1,tint:[.8,.84,.84],kind:'gear',i});});Q.S.want=1.4;Q.S.open=1.4;},
  ready(){for(let i=0;i<6;i++)this.shine(i);for(let i=0;i<4;i++)this.curtain(i,i%2);Q.S.litTo=Q.S.lit=3;Q.S.want=6.2;},
  intro(sn){Q.S.want=6.2;this.bind();clank(.8);[2,3,1,4,0,5].forEach((k,i)=>on1(.2+i*(sn-.6)/6,()=>{this.shine(k);on1(Q.S.t+.07,()=>this.dark(k));on1(Q.S.t+.13,()=>this.shine(k));Q.S.litTo=i%2?0:6;Q.S.lit=i%2?.4:5.6;chime(i%2?1:6,.5);if(i<4)this.curtain(i,i%2===0);}));},
  snap(){const{C}=Q.S.D,e=Q.S.e;Q.S.litTo=Q.S.lit=3;for(const s of of(strands,'strap'))cut(s,rnd(.62,.4),1.2);clank(1.5);for(const q of of(things,'lamp')){kick(q.hang,rnd(5,-5),0,rnd(5,-5));spray(q.x,q.h,q.y,C.spark,3,3.6,{s:.2,add:.6,flat:.6});}for(let i=0;i<2;i++)this.staff(i);spray(e.x,1.4,e.y,C.paper,9,4.4,{leaf:true,s:.42});spray(e.x,.5,e.y,C.glass,10,5,{s:.2});noise(.12,.5,6200,900,'highpass');},
  turn(n){const{C}=Q.S.D;Q.S.litTo=n===1?1.5:0;Q.S.want=6.2+n*.4;for(const q of of(things,'lamp'))kick(q.hang,rnd(7,-7),0,rnd(7,-7));
   for(const i of n===1?[0,5]:[1,4])on1(.1,()=>{const q=row(things,'lamp').find(v=>v.i===i);this.dark(i);if(q){spray(q.x,q.h,q.y,C.glass,8,3.4,{s:.22,up:.1});spray(q.x,q.h,q.y,C.spark,6,3.6,{s:.2,add:.6,flat:.6});}noise(.1,.4,6800,1200,'highpass');});
   for(const q of of(things,'curtain'))if(q.cell===C.gray&&(n>1||q.i%2===0)){q.riseTo=0;q.speed=6;leave(q,.4);on1(.25,()=>this.curtain(q.i,true));}if(n>1)this.staff(2);spray(Q.S.e.x,1.4,Q.S.e.y,C.paper,7,4,{leaf:true,s:.4});},
  dead(){const{C}=Q.S.D,e=Q.S.e;spray(e.x,1.4,e.y,C.paper,14,4,{leaf:true,s:.42});spray(e.x,.8,e.y,C.glass,8,4.4,{s:.2});for(const q of of(things,'lamp'))this.dark(q.i);
   /* 피처럼 보이던 것이 사라지고, 풍경이 제 모습을 되찾는다 */[0,5,1,4,2,3].forEach((k,i)=>on1(.7+i*.3,()=>{this.shine(k,1.15);Q.S.litTo=i+1;chime(2+i,.6);}));
   row(things,'curtain').forEach((q,i)=>on1(1+i*.3,()=>{if(q.cell===C.red){q.riseTo=0;q.speed=2.6;leave(q,.6);on1(Q.S.t+.35,()=>{const c=this.curtain(q.i,false);if(c)c.speed=1.6;});}}));
   /* 악마의 얼굴 위로 의료진의 얼굴이 겹친다 */row(things,'staff').forEach((q,i)=>on1(1.5+i*.45,()=>{const w=thing({x:q.x,y:q.y,cell:C.staff,s:q.s,base:true,rise:1,flip:q.flip<0,in:.5,out:.8,kind:'plain',i:q.i});leave(q,.55);if(w)spray(q.x,1.7,q.y,C.spark,5,1.8,{leaf:true,s:.2,add:.6,flat:.6});whoosh(.5);}));
   on1(2.2,()=>{Q.S.dieTo=1;const c=seat();beam(c.x,c.y,{life:2.2,w:1.6,w1:2.6});fall(C.paper,10,{s:.36,r:4.4});});on1(3.7,()=>{for(const k of ['plain','curtain','gear','lamp'])for(const q of of(things,k)){leave(q,.9);if(q.hang)q.hang.life=q.hang.age+.9;}for(const s of of(strands,'glow'))s.life=s.age+.9;});}},

 /* 주사실: 성수라고 믿은 작은 약병 */
 ep1a09:{
  N:7,hug:0,hugTo:0,sink:0,pale:0,/* R4436: 둘만의 싸움에서 몸을 따라 내려앉는 만큼, 옅어지는 만큼 */
  /* 천사의 날개: 보스 등에서 돋아 위에서 아래로 깃이 펼쳐진다. hug 가 클수록 앞으로 모여 영웅을 끌어안는다 */
  wire(side,i,h=0){const e=Q.S.e,p=Q.hero()||e,t=i/(this.N-1),ux=.7071*side,L=Math.hypot(p.x-e.x,p.y-e.y)||1,fx=(p.x-e.x)/L,fy=(p.y-e.y)/L,d=this.sink*.8,at=(o,H,f=0)=>V(e.x-.3+ux*o+fx*f,Math.max(.12,H-d),e.y-.3-ux*o+fy*f);
   if(i<0)return[at(.15,1.7),at(.7,2.7),at(1.2,3.5,.3*h),at(1.75,3.75,.8*h)];/* 날개의 팔 */
   const u=1-t*.86,ax=.15+1.6*u,ay=1.7+2.05*Math.sqrt(u),th=mix(1.12,-.95,Math.pow(t,.85)),l=mix(2.7,1.45,t),c=Math.cos(th)*(1-.62*h),q=Math.sin(th)-.75*h,f=1.9*h*(1-t*.3);
   return[at(ax,ay,.5*h*u),at(ax+c*l*.35,ay+q*l*.35+.24,f*.25),at(ax+c*l*.74,ay+q*l*.74+.2,f*.7),at(ax+c*l,Math.max(.12,ay+q*l),f)];},
  wing(side,i,o={}){return strand({p:this.wire(side,i,this.hug),row:Q.S.D.K.warm,w:i<0?.4:.5-i*.02,w1:i<0?.56:.1,speed:2.8,rep:i<0?.3:.24,sway:.012,kind:i<0?'arm':'wing',i:side>0?i:-i-1,side,n:i,...o});},
  both(i,o){for(const k of[-1,1]){const s=this.wing(k,i,o);if(s){s.side=k;s.n=i;}}},
  vial(){const c=seat(),q=thing({x:c.x-.5,y:c.y-.5,h:.4,cell:Q.S.D.C.vial,s:1,in:.4,kind:'vial',front:0});if(q)q.move=(o,dt)=>{const e=Q.S?.e;if(!e)return;const k=1-Math.exp(-dt*2.4);o.h+=(this.lift-this.sink*.8+Math.sin(o.age*1.6)*.09-o.h)*k;o.x+=(e.x-.35-o.x)*k;o.y+=(e.y-.35-o.y)*k;};return q;},
  chest(i,o={}){const a=[-1.95,-1.2,1.2,1.95][i],[x,y]=free(a,5.2);return thing({x,y,cell:Q.S.D.C.drawer,s:1.3,h:.45,tint:[.86,.88,.84],flip:i>1,kind:'drawer',i,...o});},
  set(){this.hug=this.hugTo=this.sink=this.pale=0;this.lift=1.1;this.vial();for(let i=0;i<4;i++)this.chest(i);Q.S.want=1.2;Q.S.open=1.2;},
  tick(dt){this.hug+=(this.hugTo-this.hug)*(1-Math.exp(-dt*2.6));
   /* R4436: 무릎 꿇은 빈틈에는 날개와 약병도 몸을 따라 내려앉고, 칠 때와 빈틈에는 옅어져 몸이 읽힌다 */let I=null;try{const D=window.__STORYWORLD_BOSS_DUEL_R4093__;I=D?.owns?.(Q.S.e)?D.inspect():null;}catch(_){}this.sink+=((I?.open?1:0)-this.sink)*(1-Math.exp(-dt*6));this.pale+=((I?.open||I?.move?1:0)-this.pale)*(1-Math.exp(-dt*5));if(!I&&this.pale<.01&&this.sink<.01)this.pale=this.sink=0;
   for(const s of[...of(strands,'arm'),...of(strands,'wing')]){s.a=1-.5*this.pale;const w=this.wire(s.side,s.n,this.hug);for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];}},
  ready(){this.lift=4;for(let i=this.N-1;i>=-1;i--)this.both(i,{grow:1});Q.S.lit=Q.S.litTo=.4;Q.S.want=6.2;},
  intro(sn){Q.S.want=6.2;Q.S.litTo=1;this.lift=1.9;whoosh(.6);on1(.2,()=>this.both(-1));for(let i=0;i<this.N;i++)on1(.35+i*(sn-1.05)/this.N,()=>{this.both(i);chime(i+1,.7);});on1(sn-.75,()=>{this.hugTo=.85;this.lift=4;whoosh(.9);});},
  snap(){const{C}=Q.S.D,e=Q.S.e;this.hugTo=0;Q.S.litTo=.4;for(const s of of(strands,'wing')){pluck(s,.08);kick(s,rnd(3,-3),3,rnd(3,-3));}spray(e.x,2,e.y,C.leaf,18,4.8,{leaf:true,s:.42});spray(e.x,1.2,e.y,C.spark,16,5,{s:.22,add:.6,flat:.6});for(const q of of(things,'drawer')){spray(q.x,.6,q.y,C.paper,2,3,{leaf:true,s:.34});spray(q.x,.5,q.y,C.glass,2,3.4,{s:.2});}chime(8);noise(.1,.5,6400,1000,'highpass');},
  turn(n){const{C}=Q.S.D;this.hugTo=.7;Q.S.litTo=.9;on1(.7,()=>{this.hugTo=n*.1;Q.S.litTo=.4;});for(const s of of(strands,'wing')){pluck(s,.1);s.w+=.04;}
   /* 서랍이 튀어 오르고 약병들이 쏟아진다 */for(const q of of(things,'drawer')){q.vh=5+rnd(1.5);q.g=11;q.spin=rnd(3,-3);q.life=q.age+1.1;for(let j=0;j<3;j++)thing({x:q.x,y:q.y,h:.6,cell:C.vial,s:.46,rot:rnd(TAU),spin:rnd(7,-7),vx:rnd(2,-2),vy:rnd(2,-2),vh:rnd(6.5,4),g:11,life:rnd(1.5,1.1),kind:'bit'});}on1(1.2,()=>{for(let i=0;i<4;i++)this.chest(i,{h:3.4,g:10,rot:rnd(.2,-.2)});});spray(Q.S.e.x,2,Q.S.e.y,C.leaf,10,4,{leaf:true,s:.4});chime(3+n*2);clank(1);},
  dead(){const{C}=Q.S.D,e=Q.S.e;spray(e.x,1.4,e.y,C.leaf,14,3.8,{leaf:true,s:.42});this.hugTo=0;
   /* 병이 떨어져 깨지고 따뜻하던 빛이 식는다 */const v=of(things,'vial')[0];on1(.35,()=>{if(v){drop(v,C.amber,12,{up:1.5,note:8});v.spin=2.2;}noise(.05,.8,900,200);});
   /* 날개라고 믿은 것은 줄이었다: 깃이 흩어지고 남은 수액 줄이 하나씩 끊어진다 */
   on1(.8,()=>{noise(.08,.5,2600,500);for(const s of[...of(strands,'arm'),...of(strands,'wing')]){const at=Q.bez(s.p,.65);s.row=Q.S.D.K.tube;s.w=s.w1=.075;s.rep=.3;s.sway=.05;spray(at[0],at[1],at[2],C.leaf,2,2.2,{leaf:true,s:.5});}});
   row(strands,'wing').sort((a,b)=>b.n-a.n).forEach((s,i)=>on1(1.3+i*.09,()=>{cut(s,rnd(.6,.35),.5);chime(8-(i>>1),.6);}));on1(2.6,()=>{for(const s of of(strands,'arm'))cut(s,.5,.6);});
   for(const q of of(things,'drawer'))on1(1.6,()=>leave(q,.8));on1(1.5,()=>{Q.S.dieTo=1;});
   /* 건져 올린 것은 궁전 정원의 짧은 장면뿐이었다 */on1(2.4,()=>{Q.S.goTo=1;whoosh(.9);chime(5);const c=seat();beam(c.x,c.y,{life:2.1,w:2,w1:3.2});fall(C.feather,14,{r:4.6,s:.34,over:.9});});}},

 /* 환자와 중독의 도시: 나를 속이던 말 */
 ep1a10:{
  turnA:0,wide:2.5,wideTo:2.5,fast:.5,lift:0,
  at:[-1.3,1.3,-.42],
  self(i,o={}){const a=this.at[i],[x,y]=free(a,5),{C}=Q.S.D;return thing({x,y,cell:[C.me,C.me2,C.me3][i],s:1.75,base:true,rise:0,riseTo:1,speed:1.6,tint:[[.78,.84,.95],[.82,.82,.95],[.9,.82,.86]][i],kind:'self',i,...o});},
  /* 보스를 도는 말의 고리: 발밑 하나, 머리 위 하나. 고리마다 네 토막 */
  arc(k){const e=Q.S.e,top=k>3,c=k%4,d=TAU/4,b=(top?-1:1)*this.turnA+c*d,l=this.lift,r=this.wide*(top?.72-.22*l:1),q=.5523*r,h=top?3.5+.85*l+.12*Math.sin(this.turnA+c):.42,P=(u)=>[e.x+Math.cos(u)*r,e.y+Math.sin(u)*r],[x0,y0]=P(b),[x3,y3]=P(b+d);const p=[V(x0,h,y0),V(x0-Math.sin(b)*q,h,y0+Math.cos(b)*q),V(x3+Math.sin(b+d)*q,h,y3-Math.cos(b+d)*q),V(x3,h,y3)];return p.reverse();},
  ring(k,o={}){return strand({p:this.arc(k),row:Q.S.D.K.lie,w:k>3?.3:.34,rep:.25,sway:0,speed:3,a:.92,kind:'ring',i:k,...o});},
  tell(i,o={}){const s=row(things,'self').find(q=>q.i===i),e=Q.S.e;if(!s)return null;return strand({p:[V(s.x,1.3,s.y),V(mix(s.x,e.x,.3),2.6+i*.3,mix(s.y,e.y,.3)),V(mix(s.x,e.x,.7),3.3,mix(s.y,e.y,.7)),V(e.x,2.3,e.y)],row:Q.S.D.K.lie,w:.27,w1:.12,rep:.3,flow:-.18,speed:2,sway:.12,kind:'lie',i,...o});},
  hung(i,o={}){const a=(i-3)*.52+.26,[x,y]=around(a,4.4+(i%2)*.7);return thing({x,y,h:1.6+back(a)*1.5+(i%3)*.3,cell:Q.S.D.C.shard,s:.5+(i%3)*.12,rot:i*1.3,spin:.25*(i%2?1:-1),bob:.1,in:.3,kind:'glass',i,...o});},
  set(){this.turnA=0;this.wide=this.wideTo=2.5;this.lift=0;this.fast=.5;const{C}=Q.S.D;[-1.85,1.8].forEach((a,i)=>{const[x,y]=free(a,4.6);thing({x,y,h:.35,cell:C.pile,s:1.1,flip:i,kind:'pile',i});});Q.S.want=2.2;Q.S.open=2.2;},
  tick(dt){this.turnA=(this.turnA+dt*this.fast)%TAU;/* R4434: 둘만의 싸움에서는 머리 위 고리가 보스의 가슴과 얼굴을 가로지르지 않게 작게 떠오른다 */let up=0;try{up=window.__STORYWORLD_BOSS_DUEL_R4093__?.owns?.(Q.S.e)?1:0;}catch(_){}this.lift+=(up-this.lift)*(1-Math.exp(-dt*3));this.wide+=(this.wideTo-this.wide)*(1-Math.exp(-dt*5));for(const s of of(strands,'ring')){const w=this.arc(s.i);for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];}
   /* 거짓말의 띠는 힘을 잃고 바닥으로 내려앉는다 */for(const s of of(strands,'shed')){s.fall=(s.fall||0)+dt*7;for(const q of s.p)q[1]=Math.max(.05,q[1]-s.fall*dt);}},
  shed(s,t=1){s.kind='shed';s.life=s.age+t;const q=Q.bez(s.p,.5);spray(q[0],q[1],q[2],Q.S.D.C.paper,2,2,{leaf:true,s:.32});},
  ready(){for(let i=0;i<3;i++){this.self(i,{rise:1});}for(let k=0;k<8;k++)this.ring(k,{grow:1});for(let i=0;i<7;i++)this.hung(i);Q.S.want=6;},
  intro(sn){Q.S.want=5.2;for(let i=0;i<3;i++)on1(.2+i*.42,()=>{this.self(i);chime(5-i*2,.7);noise(.06,.5,1400,400);on1(Q.S.t+.18,()=>this.tell(i,{life:sn+.5-Q.S.t}));});for(let k=0;k<8;k++)on1(.75+k*(sn-.95)/8,()=>this.ring(k));},
  snap(){const{C}=Q.S.D,e=Q.S.e;Q.S.want=6;this.wide=1.3;this.wideTo=2.7;this.fast=.8;for(const s of of(strands,'ring'))pluck(s,.05);for(const s of of(strands,'lie'))cut(s,.6,.8);for(const q of of(things,'pile')){spray(q.x,.3,q.y,C.shard,6,4.6,{s:.24});}for(let i=0;i<7;i++)this.hung(i,{wait:i*.03});spray(e.x,1.3,e.y,C.paper,12,4.6,{leaf:true,s:.36});spray(e.x,.4,e.y,C.spark,14,5.4,{s:.22,add:.6,flat:.6});noise(.14,.6,7000,1300,'highpass');},
  turn(n){const{C,K}=Q.S.D,e=Q.S.e;this.wide=1.5;this.wideTo=2.7+n*.2;this.fast=.8+n*.7;for(const s of of(strands,'ring')){pluck(s,.05);s.w+=.05;}
   /* 허공의 유리가 쏟아지고, 바닥에 금이 뻗는다 */row(things,'glass').forEach((q,i)=>on1(i*.05,()=>{drop(q,C.shard,3,{up:1.4,note:i+n});}));on1(1.1,()=>{for(let i=0;i<7;i++)this.hung(i);});for(let i=0;i<5;i++){const a=(i/4-.5)*3+n*.2,[x,y]=around(a,5.6);strand({p:[V(e.x,.05,e.y),V(mix(e.x,x,.33)+rnd(.4,-.4),.05,mix(e.y,y,.33)+rnd(.4,-.4)),V(mix(e.x,x,.66),.05,mix(e.y,y,.66)),V(x,.05,y)],row:K.crack,w:.34,w1:.1,speed:6,rep:.2,sway:0,life:1.8,add:.3,kind:'rift',i});}for(const q of of(things,'self')){q.riseTo=.86;on1(.5,()=>{q.riseTo=1;});this.tell(q.i,{speed:5,life:1.3});}},
  dead(){const{K,C}=Q.S.D,e=Q.S.e;this.fast=.25;spray(e.x,1.6,e.y,C.paper,16,4.2,{leaf:true,s:.38});row(strands,'ring').forEach((s,i)=>on1(.3+i*.12,()=>{this.shed(s,1.1);noise(.05,.25,2600,700);}));row(things,'glass').forEach((q,i)=>on1(.4+i*.12,()=>drop(q,C.shard,3,{up:.4,note:8-i})));
   /* 쓰러져 있던 내가 하나씩 빛으로 */row(things,'self').forEach((q,i)=>on1(1.15+i*.5,()=>{q.add=.0;leave(q,1.1);q.out=1.1;for(let j=0;j<3;j++)strand({p:[V(q.x+(j-1)*.25,.3,q.y),V(q.x+(j-1)*.4,1.6,q.y),V(q.x-(j-1)*.3,3.2,q.y),V(q.x+(j-1)*.1,5.4,q.y)],row:K.soul,w:.3,w1:.03,speed:1.5,a:.75,add:.75,life:2,wait:j*.1,rep:.2,flow:.45,kind:'rise'});spray(q.x,.9,q.y,C.feather,3,1.8,{leaf:true,s:.3});chime(3+i*2);}));
   /* 병원 복도에 빛이 드리우자 */on1(2.6,()=>{Q.S.goTo=1;Q.S.dieTo=1;whoosh(.9);const c=seat();beam(...around(0,3.4),{life:2,w:1.7,w1:2.6});void c;for(const q of of(things,'pile'))leave(q,1);});
   /* 흰 깃 사이로 검은 깃 하나 */on1(2.8,()=>fall(C.feather,9,{r:4,s:.34,over:.6}));on1(3.3,()=>{const c=seat();thing({x:c.x,y:c.y,h:4.4,cell:C.black,s:.7,rot:.4,spin:.7,vh:-.6,g:.5,drag:.9,in:.25,life:1.6,kind:'black'});thump(.6);});}},

 /* 천사의 가면: 루시퍼 */
 ep1a11:{
  at:i=>(i-3.5)*.43,
  face(i,o={}){const a=this.at(i),r=4.6+(i%2)*.8,[x,y]=around(a,r),h=2.1+back(a)*1.7+(i*5%3)*.42;return thing({x,y,h,cell:Q.S.D.C.face+(i*3+(i>3?1:0))%4,s:1.3+(i%3)*.18,rot:(i%2?1:-1)*.12,bob:.12,in:.3,kind:'face',i,...o});},
  /* 저마다 다른 얼굴이 하나의 입을 함께 쓴다 */tie(q,o={}){const e=Q.S.e;return strand({p:[V(q.x,q.h-.3,q.y),V(mix(q.x,e.x,.3),q.h-.9,mix(q.y,e.y,.3)),V(mix(q.x,e.x,.7),2.6,mix(q.y,e.y,.7)),V(e.x,2.4,e.y)],row:Q.S.D.K.dark,w:.24,w1:.1,speed:3.4,a:.85,rep:.2,flow:.5,sway:.1,kind:'tie',i:q.i,...o});},
  halo(o={}){const e=Q.S.e,[bx,by]=[e.x-.7,e.y-.7],q=thing({x:bx,y:by,h:5.2,cell:Q.S.D.C.halo,s:2.6,in:.4,front:0,kind:'halo',...o});if(q)q.move=(v,dt)=>{const b=Q.S?.e;if(!b)return;const k=1-Math.exp(-dt*3);v.x+=(b.x-.7-v.x)*k;v.y+=(b.y-.7-v.y)*k;v.h+=(3.5+Math.sin(v.age*1.3)*.08-v.h)*k;
   /* R4438: 둘만의 싸움이 시작되면 거둔다. 모델의 머리 고리와 둘로 보이고, 무릎 꿇으면 허공에 남았다 */if(!v.gone&&Q.S.mode!=='intro')try{v.gone=!!window.__STORYWORLD_BOSS_DUEL_R4093__?.owns?.(b);}catch(_){}if(v.gone)v.a=v.a<.01?0:v.a*Math.exp(-dt*6);};return q;},
  set(){Q.S.want=1.4;Q.S.open=1.4;fall(Q.S.D.C.white,6,{r:4.6});},
  ready(){for(let i=0;i<8;i++)this.face(i);this.halo();Q.S.want=6;},
  intro(sn){const{C}=Q.S.D;Q.S.want=5.4;/* 흰 깃이 내리다 검게 물든다 */fall(C.white,14,{over:.5,h:5});on1(.9,()=>{for(const q of of(things,'leaf'))if(q.cell===C.white&&Math.random()<.75)q.cell=C.black;noise(.07,.7,700,180);});this.halo();
   on1(.35,()=>{const e=Q.S.e,q=thing({x:e.x-.2,y:e.y-.2,h:4.7,cell:C.mask,s:2.5,in:.35,out:.06,bob:.05,front:0,kind:'mask'});if(q)q.move=(v,dt)=>{const k=clamp((Q.S.t-.8)/(sn-.8));v.rot=Math.sin(v.age*46)*.03*k;v.s=2.5+k*.35;void dt;};chime(0);});for(let i=0;i<4;i++)on1(.8+i*(sn-1)/4,()=>{const e=Q.S.e;strand({p:[V(e.x-.2,4.9+rnd(.5,-.3),e.y-.2),V(e.x+rnd(.6,-.6),4.6,e.y),V(e.x+rnd(1.2,-1.2),4.3,e.y),V(e.x+(i%2?1.5:-1.5),4+rnd(1.2),e.y+(i%2?-1.5:1.5))],row:Q.S.D.K.crack,w:.2,w1:.04,speed:7,rep:.3,sway:0,add:.3,life:sn-Q.S.t+.05,kind:'split'});clank(.6);chime(8-i,.7);shake(.12+i*.05);});},
  snap(){const{C}=Q.S.D,e=Q.S.e;Q.S.want=6;for(const q of of(things,'mask')){spray(q.x,q.h,q.y,C.shard,24,5.4,{s:.42});spray(q.x,q.h,q.y,C.spark,12,5,{s:.24,add:.5,flat:.6});q.life=q.age+.05;}
   for(let i=0;i<8;i++){const q=this.face(i,{in:.08});if(!q)continue;const X=q.x,Y=q.y,H=q.h,s=q.s;q.x=e.x;q.y=e.y;q.h=4.2;q.move=(v,dt)=>{const k=1-Math.exp(-dt*7);v.x+=(X-v.x)*k;v.y+=(Y-v.y)*k;v.h+=(H-v.h)*k;v.s=s;if(v.age>1.2)v.move=null;};on1(Q.S.t+.5,()=>this.tie(q,{life:1.4}));}
   spray(e.x,2,e.y,C.black,16,5,{leaf:true,s:.42});whoosh(1.4);noise(.14,.6,6200,900,'highpass');for(const a of[-1.7,1.7])this.sword(a);},
  sword(a,o={}){const[x,y]=free(a,4.8);return thing({x,y,cell:Q.S.D.C.sword,s:2.3,base:true,rise:0,riseTo:1,speed:8,flip:a>0,kind:'sword',i:a*10,...o});},
  turn(n){const{K,C}=Q.S.D,e=Q.S.e;Q.S.want=6+n*.4;/* 얼굴마다 다른 표정으로 */for(const q of of(things,'face')){q.cell=C.face+(q.cell-C.face+n)%4;q.rot=-q.rot;q.s*=1.1;this.tie(q,{speed:6,life:1.3,w:.3});chime(q.i,.4);}
   for(let i=0;i<4;i++){const a=(i/3-.5)*2.6+n*.15,[x,y]=around(a,5.8);strand({p:[V(e.x,.05,e.y),V(mix(e.x,x,.33)+rnd(.5,-.5),.05,mix(e.y,y,.33)+rnd(.5,-.5)),V(mix(e.x,x,.66),.05,mix(e.y,y,.66)),V(x,.05,y)],row:K.crack,w:.42,w1:.1,speed:6,rep:.2,sway:0,life:1.9,add:.3,kind:'rift',i});}
   for(const a of n===1?[-1.1,1.1]:[-.5,.5])this.sword(a);spray(e.x,2.2,e.y,C.black,12,4.6,{leaf:true,s:.42});if(n>1)for(const q of of(things,'halo'))if(!q.gone)on1(.4,()=>{drop(q,C.shard,8,{up:2.4,note:0});});whoosh(1);},
  dead(){const{K,C}=Q.S.D,e=Q.S.e;spray(e.x,2,e.y,C.black,18,4.4,{leaf:true,s:.44});spray(e.x,1.6,e.y,C.shard,10,4.6,{s:.3});for(const q of of(things,'halo'))if(!q.gone)drop(q,C.shard,8,{up:1.2,note:0});
   /* 가면이 하나씩 떨어져 깨진다 */row(things,'face').forEach((q,i)=>on1(.35+i*.2,()=>drop(q,C.shard,5,{up:.6,note:8-i})));for(const q of of(things,'sword'))on1(1.6,()=>{q.riseTo=0;q.speed=1.4;leave(q,1.2);});on1(1.3,()=>{Q.S.dieTo=1;});
   /* 병원의 창문에 하나씩 불이 켜졌다 */for(let i=0;i<5;i++)on1(2.1+i*.32,()=>{const k=[2,1,3,0,4][i],a=(k-2)*.5,[x,y]=around(a,5.3);thing({x,y,h:2.5+back(a)*.8,cell:C.window,s:1.8,flip:k>2,in:.3,out:.7,life:RULE_END-Q.S.t,front:0,kind:'window',i:k});strand({p:[V(x,2.4+back(a)*.6,y),V(mix(x,seat().x,.2),1.5,mix(y,seat().y,.2)),V(mix(x,seat().x,.4),.7,mix(y,seat().y,.4)),V(mix(x,seat().x,.56),.02,mix(y,seat().y,.56))],row:K.beam,w:.7,w1:1.5,grow:1,a:.42,add:.95,sway:0,rep:.1,life:RULE_END-Q.S.t,front:0,kind:'glow',i:k});Q.S.litTo=i+1;chime(2+i,1);});
   /* 손바닥에는 선을 향한 J 의 인장이 */on1(3.7,()=>{Q.S.goTo=1;thump(.6);chime(8);const c=seat();beam(c.x,c.y,{life:1.9,w:1.2,w1:2});fall(C.white,12,{r:4.2,s:.36,over:.5});});}}};
const RULE_END=5.5;

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 두 얼굴의 바닥: 붉은 악몽과 흰 타일이 갈라진 금을 사이에 두고 자리를 바꾼다(uLit 0..6 = 흰 쪽의 넓이) */
 ward:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.2,d+fb(p*1.6)*1.);float jag=(fb(p*1.1+3.)-.5)*2.2+(ns(p*4.)-.5)*.5,cut=(p.x-p.y)*.7071+jag-(uLit-3.)*2.5;cut-=uDie*9.;float real=smoothstep(.07,-.07,cut);
 vec2 g=abs(fract(p*.8)-.5);float ln=smoothstep(.47,.495,max(g.x,g.y));float n=fb(p*1.4),vein=smoothstep(.03,.0,abs(fb(p*2.1+vec2(0.,uT*.05))-.5));float smear=smoothstep(.5,.72,fb(vec2(p.x*2.6,p.y*.7)+5.));
 vec4 bad=vec4(.09,.012,.016,.62);bad=over(bad,vec3(.36,.035,.03),smear*.75);bad=over(bad,vec3(.62,.09,.06),vein*(.4+.25*sin(uT*2.4-d)));bad=over(bad,vec3(.02,.004,.006),ln*.6);
 vec4 ok=vec4(.62,.74,.7,.2);ok=over(ok,vec3(.88,.98,.94),ln*.42);ok=over(ok,vec3(.9,1.,.96),smoothstep(.75,.2,d*.16)*.08);vec4 o=vec4(mix(bad.rgb,ok.rgb,real),mix(bad.a,ok.a,real)*open);
 float edge=smoothstep(.16,.02,abs(cut)),glow=smoothstep(.9,0.,abs(cut));o=over(o,vec3(.8,.12,.08),glow*.22*open);o=over(o,vec3(1.,.93,.86),edge*(.75+.25*uFlash)*open);o.a*=1.-.92*smoothstep(.55,1.,uDie);return o;}`,
 /* 모든 것이 작은 약병 뒤로 멀어진다: 안으로 빨려 드는 금빛 결. uGo = 정원의 기억 */
 grace:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.,d);vec4 o=vec4(.03,.018,.006,open*(.2+.42*smoothstep(1.6,6.,d))*(1.-uDie));float w=a+.16*sin(d*1.3-uT*.5),ray=pow(abs(sin(w*9.)),14.),run=.5+.5*sin(d*3.2+uT*4.);float fade=smoothstep(.8,2.,d)*smoothstep(6.6,4.5,d);
 o=over(o,vec3(.8,.52,.16),smoothstep(.6,0.,abs(sin(w*9.))*-1.+1.)*.16*fade*open*(1.-uDie));o=over(o,mix(vec3(.92,.66,.26),vec3(1.,.95,.76),run),ray*(.3+.4*run+.3*uFlash)*(.35+.65*uLit)*fade*open*(1.-uDie));for(int i=0;i<3;i++){float r=fract(float(i)/3.-uT*.13)*6.;o=over(o,vec3(1.,.86,.5),smoothstep(.06,.0,abs(d-r))*smoothstep(6.,3.6,r)*smoothstep(.4,1.4,r)*.6*uLit*open*(1.-uDie));}
 if(uGo>0.){/* 궁전 정원: 달빛 아래 풀과 흰 꽃 */float R=6.*uGo,in1=smoothstep(R,R-1.1,d+fb(p*1.8)*.9),out1=1.;float clump=smoothstep(.36,.62,fb(p*.62+vec2(4.,1.))),pet=0.,mid=0.,leafd=0.;/* 크기가 다른 세 겹의 꽃: 모인 곳은 빽빽하고 빈 곳은 풀만 */for(int k=0;k<3;k++){float z=k==0?1.25:k==1?2.15:3.3;vec2 gp=p*z+float(k)*vec2(3.7,8.1);gp+=.35*vec2(sin(gp.y*1.7),cos(gp.x*1.3));vec2 id=floor(gp),f=fract(gp)-.5;f-=(vec2(h1(id),h1(id+9.))-.5)*.62;float s=.12+.1*h1(id+6.),fr=length(f),fa=atan(f.y,f.x)+h1(id+4.)*6.,on=step(mix(.93,.38,clump),h1(id+2.));pet=max(pet,smoothstep(.0,-.05,fr-(s+s*.42*cos(fa*(h1(id+7.)>.5?5.:6.))))*on*(k==2?.72:1.));mid=max(mid,smoothstep(s*.42,s*.2,fr)*on);leafd=max(leafd,smoothstep(s*2.6,s*1.2,fr)*on);}float bl=smoothstep(.55,.75,ns(vec2(p.x*9.+sin(p.y*3.+uT)*.2,p.y*2.6)));
  o=over(o,vec3(.05,.11,.1),in1*.78);o=over(o,vec3(.2,.36,.29),bl*in1*(.35+.4*clump));o=over(o,vec3(.02,.06,.055),leafd*in1*.45);o=over(o,vec3(.86,.93,1.),pet*in1*.92);o=over(o,vec3(1.,.84,.45),mid*in1);/* 길: 가장자리를 풀이 덮고 군데군데 끊긴다 */float pw=.5+(fb(p*1.3+7.)-.5)*1.1+(ns(p*7.)-.5)*.34,path=smoothstep(pw+.16,pw-.2,abs((p.x-p.y)*.7071+(fb(vec2((p.x+p.y)*.35,2.))-.5)*1.5))*(1.-pet)*(1.-.6*bl)*smoothstep(.22,.5,fb(p*1.9+3.));o=over(o,vec3(.55,.62,.66),path*in1*.34);o=over(o,vec3(.9,.96,1.),smoothstep(.25,0.,abs(d+fb(p*1.8)*.9-R+.4))*.6*(1.-uGo*.6));o.a*=out1;}return o;}`,
 /* 달빛을 되비추는 흩어진 유리. uGo = 병원 복도의 불빛 */
 moon:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.6,d+fb(p*1.2)*1.3)*(1.-uDie);vec4 o=vec4(.012,.02,.045,open*.42);float l=0.,g=0.;for(int k=0;k<2;k++){float z=k==0?2.1:3.7;vec2 q=p*z+float(k)*7.,id=floor(q),f=fract(q)-.5;f-=(vec2(h1(id),h1(id+5.))-.5)*.6;float b=h1(id+11.)*3.1416,c=cos(b),s=sin(b);f=vec2(f.x*c-f.y*s,f.x*s+f.y*c);float m=abs(f.x)*1.7+abs(f.y)*.85+.25*f.x*sign(f.y),on=step(.5,h1(id+3.));float tw=pow(.5+.5*sin(uT*(1.+h1(id+8.)*2.)+h1(id)*40.),6.);l=max(l,smoothstep(.23,.19,m)*on*(.25+.75*tw));g=max(g,smoothstep(.5,.1,m)*on*tw);}
 float shaft=smoothstep(2.6,.6,abs((p.x-p.y)*.7071+1.2+(p.x+p.y)*.12));o=over(o,vec3(.34,.46,.72),shaft*.22*open);o=over(o,vec3(.42,.56,.86),g*.3*open);o=over(o,mix(vec3(.46,.58,.8),vec3(.97,.99,1.),clamp(l+uFlash*.5,0.,1.)),l*(.55+.45*shaft)*open);
 if(uGo>0.){vec2 q=vec2(d*cos(a),d*sin(a));float al=q.x/7.6,on=smoothstep(uGo*1.1,uGo*1.1-.12,1.-al)*step(-.55,al)*smoothstep(1.02,.5,al),w=mix(2.5,1.05,clamp(al,0.,1.)),y=abs(q.y)/w+(fb(q*1.7)-.5)*.12,in1=exp(-y*y*2.6);vec2 t=abs(fract(vec2(q.x*.62,q.y*.62+.5))-.5);float tile=smoothstep(.46,.49,max(t.x,t.y));o=over(o,vec3(.9,.98,.95),in1*on*.52);o=over(o,vec3(.5,.62,.6),in1*on*tile*.6);/* 테두리 없이 빛만: 가운데가 가장 밝고 옆으로 번진다 */o=over(o,vec3(1.,1.,.97),exp(-y*y*7.)*on*.42);}return o;}`,
 /* 반은 희고 반은 검은 바닥에 깃의 결. uLit 0..5 = 창에서 들어온 빛, uGo = J 의 인장 */
 visage:`vec4 scene(vec2 p,float d,float a){float open=smoothstep(uOpen,uOpen-1.5,d+fb(p*1.4)*1.2)*(1.-uDie);float side=(p.x-p.y)*.7071+(fb(p*1.3)-.5)*1.4-uStage*.9;float blk=smoothstep(-.08,.08,side);float n=abs(a)*9./PI*2.,id=floor(n),s=fract(n)-.5,barb=smoothstep(.12,.02,abs(fract(d*2.3-abs(s)*2.4+id*.4)-.5)-.36),rib=smoothstep(.06,.015,abs(s)*d*.36);float fe=smoothstep(1.7,2.3,d)*smoothstep(6.2,5.,d);
 vec4 o=vec4(mix(vec3(.72,.7,.74),vec3(.02,.014,.03),blk),mix(.1,.62,blk)*open);o=over(o,mix(vec3(.95,.93,.92),vec3(.3,.26,.36),blk),max(barb*.4,rib)*fe*open*mix(.5,.8,blk));float e=smoothstep(.13,.02,abs(side)),gl=smoothstep(.8,0.,abs(side));o=over(o,vec3(.85,.16,.08),gl*.25*open);o=over(o,mix(vec3(1.,.4,.2),vec3(1.,.93,.82),uFlash),e*open*(.7+.3*sin(uT*3.-d*2.)));
 vec2 q=vec2(d*cos(a),d*sin(a));for(int i=0;i<5;i++){float on=clamp(uLit-float(i),0.,1.);if(on<=0.)continue;float k=i==0?2.:i==1?1.:i==2?3.:i==3?0.:4.,b=(k-2.)*.5;vec2 u=vec2(cos(b),sin(b)),v=vec2(-u.y,u.x);float X=dot(q,u)-2.5,Y=dot(q,v);vec2 w=vec2(X/1.15,Y/.72);float box=smoothstep(1.,.9,max(abs(w.x),abs(w.y))),bar=max(smoothstep(.1,.04,abs(w.x)),smoothstep(.1,.04,abs(w.y)));o=over(o,vec3(1.,.82,.5),box*(1.-bar*.85)*on*.62);o=over(o,vec3(1.,.7,.34),smoothstep(1.9,.5,length(w))*on*.16);}
 if(uGo>0.){float r=length(q),ring=smoothstep(.1,.03,abs(r-1.75*uGo))+smoothstep(.06,.02,abs(r-1.52*uGo));vec2 z=vec2(q.y,q.x);float st=seg(z,vec2(.28,.95),vec2(.28,-.42)),ho=abs(length(z-vec2(-.12,-.42))-.4)+step(-.42,z.y)*9.,tp=seg(z,vec2(-.22,.95),vec2(.62,.95));float J=smoothstep(.13,.06,min(st,min(ho,tp)))*smoothstep(.4,.9,uGo);o=over(o,vec3(1.,.8,.42),smoothstep(2.4,.2,r)*.3*uGo);o=over(o,vec3(1.,.95,.78),clamp(ring+J,0.,1.)*.95);}return o;}`};
const SEAT={ward:{x:18.2,y:13.8},room:{x:16,y:12.6},mask:{x:16.2,y:12.6}};
const SCENES={
 ep1a08:[{id:'mb-ep1a08',name:'두 얼굴의 복도',K:{cable:0,cloth:1,beam:2,strap:3},C:{tube:0,dead:1,red:2,gray:3,iv:4,masked:5,staff:6,monitor:7,paper:8,glass:9,spark:10},tint:[.03,.05,.05],ground:'ward',seat:SEAT.ward,dead:4.8},[.6,.95,.86]],
 ep1a09:[{id:'mb-ep1a10',name:'성수라 믿은 것',K:{tube:0,warm:1,beam:2,dark:3},C:{vial:0,drawer:1,leaf:2,paper:3,glass:4,spark:5,cabinet:6,feather:7,amber:8},tint:[.05,.035,.015],ground:'grace',seat:SEAT.room,dead:4.8,dim:.36,tall:.75,far:.96},[1,.78,.36]],
 ep1a10:[{id:'mb-ep1a10',name:'나를 속이던 말',K:{lie:0,soul:1,beam:2,crack:3},C:{me:0,me2:1,me3:2,pile:3,shard:4,paper:5,spark:6,feather:7,black:8},tint:[.02,.03,.06],ground:'moon',seat:SEAT.room,dead:4.9},[.55,.7,1]],
 ep1a11:[{id:'a11-boss',also:'mb-ep1a11',name:'갈라진 가면',K:{plume:0,crack:1,beam:2,dark:3},C:{mask:0,face:1,halo:5,sword:6,window:7,white:8,black:9,shard:10,spark:11},tint:[.045,.03,.05],ground:'visage',seat:SEAT.mask,dead:5.9,tall:1.1,far:.94,dim:.36},[1,.42,.26]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2953/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2953__=Object.freeze({revision:'R2953',zones:Object.keys(SCENES)});
})();
