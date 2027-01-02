/* R2961 5부 뒤 네 보스의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956 것을 쓰고 방만 더한다.
 *  망각 묘지기: 봉인에서 풀린 기억이 시계 파편으로 떠돌고, 저마다 명령선에 묶여 있다. 끝에는 파편을 깨지 않고 줄만 끊는다. 파편은 제 비석으로 돌아간다
 *  대수문장 06: 검은 모래가 기둥으로 솟구치고, 닫힌 문 앞에 명령 고리 여섯이 쇠사슬로 걸려 있다. 끝에는 고리가 하나씩 떨어지고 문이 열린다
 *  아르벨리아: 내딛던 그림자가 움직임 중간에 멈춰 있고 기록이 한 장씩 지워진다. 끝에는 지시의 실만 베인다. 한순간 모든 것이 멎었다가, 아르벨리아가 최초명령을 다시 적는다
 *  세이렌: 모래와 시곗바늘과 케이블이 한 명령에 맞물려 돈다. 끝에는 바늘이 하나씩 멎고 케이블이 풀리고, 가운데로만 돌아오던 길이 밖으로 갈라진다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2961/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit;if(!F?.add||!F.kit||!U)return;const Q=F.kit,{row,leave,drop}=U,{V,clamp,mix,ease,rnd,TAU,strands,things,strand,kick,pluck,cut,thing,spray,fall,free,around,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q,SX=Math.SQRT1_2;
const lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];};
const hoop=(x,y,r,b,d,lo,hi)=>{const q=4/3*Math.tan(d/4)*r,P=u=>{const c=.5-.5*Math.cos(u-Math.PI*.25);return[x+Math.cos(u)*r,mix(lo,hi,c*c),y+Math.sin(u)*r];},a=P(b),z=P(b+d),m=P(b+d*.34),n=P(b+d*.66);return[a,[a[0]-Math.sin(b)*q,m[1],a[2]+Math.cos(b)*q],[z[0]+Math.sin(b+d)*q,n[1],z[2]-Math.cos(b+d)*q],z];};
const near=(k,r)=>1-Math.exp(-k*r),wares=(L,tint)=>L.forEach(([a,cell,s,r=5,flip=a>0],i)=>{const[x,y]=free(a,r);thing({x,y,cell,s,base:true,rise:1,flip,tint,front:0,kind:'ware',i});});
const glint=(x,h,y,n,s=.2)=>spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6}),gone=q=>q.life<Infinity,warm=(q,t,k)=>t.forEach((v,j)=>{q.tint[j]+=(v-q.tint[j])*k;}),fade=(s,t=.7)=>{s.to=0;s.speed=1/t;leave(s,t+.1);};
/* 늘어진 줄: 두 점 사이를 아래로 처지게 잇는다 */const slack=(a,b,sag,w=0)=>[a,V(mix(a[0],b[0],.33)+w,mix(a[1],b[1],.33)-sag,mix(a[2],b[2],.33)-w),V(mix(a[0],b[0],.67)-w,mix(a[1],b[1],.67)-sag,mix(a[2],b[2],.67)+w),b];

const ACTS={
 /* 망각 묘지기: 명령선에 묶인 기억의 파편 */
 kair09:{
  on:[6,9,12],posts:[-2.05,-1.42,-.86,.86,1.42,2.05],
  /* 두 겹으로 천천히 돈다. 끝은 늘 아래를 향한다 */
  orbit(i){const e=Q.S.e,g=i%2,a=i/12*TAU*(1)+(i%3)*.12+this.beat*(g?-.22:.3),r=(g?3.55:2.75)+.14*Math.sin(this.beat*1.3+i);return[e.x+Math.cos(a)*r,1.75+g*.95+.22*Math.sin(this.beat*1.7+i*1.9),e.y+Math.sin(a)*r];},
  shard(i,o={}){const[x,h,y]=this.orbit(i),q=thing({x,y,h,cell:Q.S.D.C[['dial','thin','slab'][i%3]],flip:i>2,s:.95+.12*(i%3),in:.25,tint:[.84,.8,1],kind:'shard',i,...o});if(!q)return q;q.move=(v,dt)=>{if(!Q.S)return;const[a,b,c]=this.orbit(i),k=near(dt,5);v.x+=(a-v.x)*k;v.h+=(b-v.h)*k;v.y+=(c-v.y)*k;v.rot=.28*Math.sin(this.beat*1.5+i*2.3);v.flat=.7+.3*Math.abs(Math.cos(this.beat*.9+i));};return q;},
  /* 묘지기의 손에서 파편으로 이어진 명령선 */
  tie(q){const e=Q.S.e,b=V(q.x,q.h+q.s*.34,q.y);return slack(V(e.x-.1,1.95,e.y-.1),b,-.3,.12*Math.sin(this.beat*2+q.i));},
  bind(i,o={}){const q=of(things,'shard').find(v=>v.i===i);return q&&strand({p:this.tie(q),row:Q.S.D.K.order,w:.09,rep:.42,flow:.7,sway:0,speed:3.4,a:.85,kind:'order',i,...o});},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5.1);thing({x,y,cell:C.crypt,s:4.6,base:true,rise:1,front:0,tint:[.8,.8,.9],kind:'crypt'});this.posts.forEach((a,i)=>{const[u,v]=free(a,i%3===1?4.3:4.75);thing({x:u,y:v,cell:C[['plain','stone','music'][i%3]],s:2,base:true,rise:1,flip:a>0,front:0,tint:[.78,.78,.88],kind:'grave',i});});wares([[-.5,C.cypress,3.9,5.7],[.5,C.cypress,3.7,5.7],[-1.15,C.seal,2.7,5.4],[1.15,C.seal,2.7,5.4],[2.6,C.lamp,2.3,4.6]],[.76,.77,.86]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'order')){const q=of(things,'shard').find(v=>v.i===s.i);if(q&&!s.loose){lay(s,this.tie(q));s.a=.85*(q.a??1);}}Q.S.litTo=clamp(of(strands,'order').filter(s=>!gone(s)).length/6);},
  ready(){const n=this.on[Q.S.stage];for(let i=0;i<n;i++){this.shard(i);this.bind(i,{grow:1});}Q.S.want=6.8;},
  wake(i,d){on1(d,()=>{const g=row(things,'grave')[i%6],q=this.shard(i);if(q&&g){q.x=g.x;q.y=g.y;q.h=.4;glint(g.x,.9,g.y,3);}noise(.04,.3,5200,2600,'highpass');});on1(d+.35,()=>{this.bind(i);});},
  intro(sn){Q.S.want=6.8;/* 봉인이 풀리고 비석 아래에서 하나씩 떠오른다 */on1(.1,()=>{clank(1);const L=of(things,'ware').filter(q=>q.cell===Q.S.D.C.seal);for(const q of L)glint(q.x,1.3,q.y,5);});for(let i=0;i<6;i++)this.wake(i,.3+i*(sn-1)/6);on1(.2,()=>rumble(.7,2));},
  snap(){const e=Q.S.e;for(const s of of(strands,'order'))pluck(s,.14);glint(e.x,1.9,e.y,11,.22);spray(e.x,.3,e.y,Q.S.D.C.slab,low()?4:9,4.6,{s:.22});chime(2);noise(.14,.6,6800,1500,'highpass');},
  turn(n){const e=Q.S.e;for(let i=this.on[n-1];i<this.on[n];i++)this.wake(i,.25+(i-this.on[n-1])*.24);for(const s of of(strands,'order'))pluck(s,.12);spray(e.x,.3,e.y,Q.S.D.C.slab,8,4.4,{s:.22});rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   /* 파편은 깨지지 않는다. 끊기는 것은 줄뿐이다 */row(strands,'order').forEach((s,n)=>on1(.4+n*.17,()=>{const m=Q.bez(s.p,.7);glint(m[0],m[1],m[2],3);s.loose=true;cut(s,.7,.4);chime(n%8,.6);const q=of(things,'shard').find(v=>v.i===s.i),g=row(things,'grave')[s.i%6];if(!q||!g)return;const a=[q.x,q.h,q.y],t0=Q.S.t+.12;q.move=(v,dt)=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/1.15));v.x=mix(a[0],g.x+.1,k);v.y=mix(a[2],g.y+.1,k);v.h=mix(a[1],.8,k)+Math.sin(k*Math.PI)*.8;v.rot*=1-near(dt,4);v.s*=1-near(dt,k>.5?.9:.1);warm(v,[1.25,1.1,.86],near(dt,3));if(k>=1&&!v.home){v.home=true;v.riseTo=0;leave(v,.35);g.lit=true;}};}));
   on1(1.5,()=>{Q.S.dieTo=1;});on1(2.7,()=>{Q.S.goTo=1;chime(7,.8);for(const g of of(things,'grave'))g.move=(v,dt)=>warm(v,[1.12,1.02,.86],near(dt,2));const[x,y]=around(0,4.6);foot(x,y,{w:.8});});}},

 /* 대수문장 06: 여섯 고리로 잠긴 문 */
 kair10:{
  spots:[[-.98,2.75],[0,2.95],[.98,2.75],[.98,1.25],[0,1.05],[-.98,1.25]],
  gate(){return around(-.03,4.5);},/* 문 그림 위의 한 점(가운데에서 오른쪽으로 u, 바닥에서 위로 v). 그림이 오른쪽으로 갈수록 내려가므로 따라 내려간다 */on(u,v,e=.04){const[x,y]=this.gate();return[x+u*SX+e,(v-.42*u)/.866,y-u*SX+e];},
  eye(i){return this.on(this.spots[i][0],this.spots[i][1]+.04*Math.sin(this.beat*1.6+i),.08);},
  link(i){const a=this.eye(i),b=this.eye((i+1)%6);return slack(V(...a),V(...b),.22,0);},
  /* 하늘로 솟구치는 모래: 네 가닥이 꼬이며 오른다 */
  well(){return around(-.82,5);},
  col(i){const[x,y]=this.well(),r=.95*this.force,P=(h,k)=>{const a=this.beat*2.1+i/4*TAU+h*.42;return V(x+Math.cos(a)*r*k,h,y+Math.sin(a)*r*k);};return[P(0,1.5),P(3,.75),P(6.2,.95),P(9.6,1.7)];},
  storm(i){const e=Q.S.e;return hoop(e.x,e.y,3.1+.42*(i%3),(i%2?-1:1)*this.beat*(.75+.12*Q.S.stage)+i*TAU/5,TAU/3.4,.25+.2*(i%3),1.5+.6*(i%3));},
  set(){this.beat=0;this.force=.45;this.forceTo=.45;this.shutN=6;const{C}=Q.S.D,[x,y]=this.gate(),[u,v]=this.well();thing({x,y,cell:C.frame,s:5.2,base:true,rise:1,front:0,tint:[.84,.84,.92],kind:'gate'});for(const s of[-1,1]){const p=this.on(s*.38,.44);thing({x:p[0],h:p[1],y:p[2],cell:s>0?C.right:C.door,s:3.4,base:true,rise:1,front:0,tint:[.86,.86,.94],kind:'door',i:s});}thing({x:u,y:v,cell:C.pillar,s:3.6,base:true,rise:1,front:0,tint:[.8,.8,.88],kind:'well'});for(let i=0;i<4;i++)strand({p:this.col(i),row:Q.S.D.K.sand,w:1,w1:1.9,grow:1,rep:.2,flow:3,sway:0,front:0,a:.95,kind:'column',i});for(let i=0;i<6;i++){const p=this.eye(i);thing({x:p[0],h:p[1],y:p[2],cell:C.ring,s:.98,front:0,tint:[.6,.58,.62],kind:'ring',i,move:(q,dt)=>{if(!Q.S)return;const r=this.eye(i);q.x=r[0];q.h=r[1];q.y=r[2];q.rot=.05*Math.sin(this.beat*1.6+i);const on=Q.S.mode!=='sleep'&&i<(Q.S.mode==='fight'&&Q.S.rings4501!==undefined?Q.S.rings4501/* R4501 칠 때마다 하나씩 잠긴다 */:2+2*Q.S.stage);warm(q,on?[1.3,1.12,.95]:[.6,.58,.62],near(dt,5));}});strand({p:this.link(i),row:Q.S.D.K.chain,w:.3,grow:1,rep:.36,flow:0,sway:0,front:0,kind:'chain',i});}wares([[1.05,C.obelisk,3,5.2],[-1.65,C.altar,2.3,5],[1.75,C.arc,2.2,4.8],[-2.4,C.arc,1.9,4.6],[2.4,C.orb,1.9,4.6]],[.8,.79,.86]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;this.force+=(this.forceTo-this.force)*near(dt,2.4);for(const s of of(strands,'column')){lay(s,this.col(s.i));s.w=.9*this.force+.12;s.w1=1.9*this.force+.12;}for(const s of of(strands,'storm'))lay(s,this.storm(s.i));for(const s of of(strands,'chain'))if(!gone(s))lay(s,this.link(s.i));Q.S.litTo=clamp(this.force);},
  gust(i,o={}){return strand({p:this.storm(i),row:Q.S.D.K.sand,w:.34,rep:.24,flow:1.8,sway:0,speed:2.6,a:.8,kind:'storm',i,...o});},
  ready(){this.force=this.forceTo=1;for(let i=0;i<3+Q.S.stage;i++)this.gust(i,{grow:1});Q.S.want=6.8;},
  light(i,d){on1(d,()=>{const p=this.eye(i);glint(p[0],p[1],p[2],5,.24);clank(1);chime(1+i,.6);const s=row(strands,'chain')[i];if(s)pluck(s,.1);});},
  intro(sn){Q.S.want=6.8;rumble(1,2.4);on1(.15,()=>{this.forceTo=1;noise(.2,1.8,300,900,'bandpass');});for(let i=0;i<3;i++)on1(.5+i*.25,()=>this.gust(i));this.light(0,sn-.95);this.light(1,sn-.6);},
  snap(){const e=Q.S.e;this.force=1.35;glint(e.x,1.7,e.y,10,.24);spray(e.x,.3,e.y,Q.S.D.C.grain,low()?6:15,5.2,{s:.24});for(const s of of(strands,'chain'))pluck(s,.12);clank(1.4);},
  turn(n){const e=Q.S.e;this.force=1.3;this.light(2*n,.3);this.light(2*n+1,.62);on1(.5,()=>this.gust(2+n));spray(e.x,.3,e.y,Q.S.D.C.grain,10,4.8,{s:.24});rumble(1.1,1.4);},
  dead(){const{C,K}=Q.S.D;
   /* 여섯 고리를 하나씩, 아래 것부터 */[3,4,5,2,1,0].forEach((i,n)=>on1(.4+n*.33,()=>{const q=row(things,'ring').find(v=>v.i===i),s=row(strands,'chain').find(v=>v.i===i);this.forceTo=1-(n+1)/6*.94;if(s)cut(s,.5,.45);if(!q)return;glint(q.x,q.h,q.y,6,.26);clank(1.1);chime(6-n,.7);const h0=q.h,t0=Q.S.t,sp=(i%2?-1:1)*(.8+.2*(i%3));let hit=false;q.move=v=>{if(!Q.S)return;const t=Q.S.t-t0,fall=h0-6*t*t,rest=.3;if(fall>rest)v.h=fall;else{if(!hit){hit=true;clank(.8);thump(.6);spray(v.x,.15,v.y,C.grain,low()?2:4,2.6,{s:.18});}v.h=rest;v.flat=.42;v.a=1;}v.rot=hit?v.rot:sp*t;warm(v,[.5,.48,.52],.06);};const g=row(strands,'storm')[n];if(g)fade(g,.5);}));
   on1(1.6,()=>{Q.S.dieTo=1;});/* 마지막 고리가 바닥에 닿자 무거운 문이 열린다 */on1(2.9,()=>{rumble(1.1,1.5);for(const q of of(things,'door')){q.riseTo=0;q.speed=.95;}});on1(3.2,()=>{Q.S.goTo=1;const[x,y]=this.gate();for(let i=0;i<3;i++){const s=(i-1)*.46;strand({p:[.62,1.5,2.4,3.3].map(h=>V(...this.on(s,h))),row:K.beam,w:.5,rep:.0001,sway:0,speed:2,a:.3,add:.6,front:0,kind:'beam',i});}foot(x+.5,y+.5,{w:.9});chime(8,.8);});}},

 /* 아르벨리아: 멈춘 시간과 지시의 실 */
 kair02:{
  on:[5,7,9],T:3.4,HOLD:.6,
  frozen(){return this.stop||(Q.S.mode==='fight'&&(Q.S.halt4502!==undefined?!!Q.S.halt4502/* R4502 칼이 멈춘 동안 */:this.clock%this.T>this.T-this.HOLD));},
  /* 위에서 내려와 아르벨리아를 움직이는 지시의 실 */
  thread(){const e=Q.S.e,[x,y]=around(-.1,3.6);return[V(x,9.4,y),V(mix(x,e.x,.3)+.3*Math.sin(this.beat*.9),7.2,mix(y,e.y,.3)),V(mix(x,e.x,.75)-.24*Math.sin(this.beat*.9),4.6,mix(y,e.y,.75)),V(e.x-.05,2.45,e.y-.05)];},
  page(i,o={}){const P=()=>{const e=Q.S.e,a=i/9*TAU+this.beat*.2+.4,r=3+.3*(i%3);return[e.x+Math.cos(a)*r,2.1+.45*(i%3)+.16*Math.sin(this.beat*1.4+i*1.7),e.y+Math.sin(a)*r];},p=P(),q=thing({x:p[0],h:p[1],y:p[2],cell:Q.S.D.C.kept,s:.98,in:.3,tint:[1,.97,.96],kind:'record',i,...o});if(!q)return q;q.move=(v,dt)=>{if(!Q.S||this.frozen())return;const u=P(),k=near(dt,6);v.x+=(u[0]-v.x)*k;v.h+=(u[1]-v.h)*k;v.y+=(u[2]-v.y)*k;v.rot=.16*Math.sin(this.beat*1.1+i*2);/* 한 장씩 차례로 지워졌다가, 다음 것이 지워질 때 되돌아온다 */const off=Q.S.mode==='fight'&&Math.floor(this.beat/1.1)%this.on[Q.S.stage]===i;if((v.cell===Q.S.D.C.lost)!==off){v.cell=off?Q.S.D.C.lost:Q.S.D.C.kept;if(off)glint(v.x,v.h,v.y,3,.18);}v.a=off?.62:1;};return q;},
  /* 내딛던 걸음이 한 장씩 멈춰 선다 */
  step(i,o={}){const a=[-1.55,-1.02,1.02,1.55,2.1][i],[x,y]=free(a,3.9),q=thing({x,y,cell:Q.S.D.C.shade,s:2.75,base:true,rise:1,in:.5,flip:a>0?-1:1,tint:[1,1,1],a:.92,kind:'shade',i,...o});if(q)q.move=v=>{v.rot=(a>0?1:-1)*(.05+.04*Math.sin(this.beat*2.2+i));};return q;},
  set(){this.beat=0;this.clock=0;this.stop=false;const{C}=Q.S.D;[[-.34,C.window,4.1,5.2,'window'],[.36,C.shelf,4.3,5.3,'shelf']].forEach(([a,cell,s,r,kind])=>{const[x,y]=around(a,r);thing({x,y,cell,s,base:true,rise:1,front:0,tint:[.86,.82,.86],kind});});wares([[-1.02,C.tall,3.1,5.3],[1.05,C.desk,2.1,5],[-1.75,C.fountain,2.6,5.1],[1.75,C.stand,2.4,4.9],[2.5,C.tall,2.7,4.7]],[.84,.8,.84]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.clock+=dt;const f=this.frozen();if(f!==this.was){this.was=f;if(Q.S.mode==='fight')noise(f?.03:.02,.1,f?3200:1800,f?900:3000,'bandpass');}if(!f)this.beat+=dt;for(const s of of(strands,'order')){if(!s.loose)lay(s,this.thread());const w=.2+.08*Q.S.stage;if(!gone(s)&&!this.flare)s.w=s.w1=w;s.flow=f?0:1.2;}Q.S.litTo=Q.S.lit=f?0:1;},
  thread_(o={}){return strand({p:this.thread(),row:Q.S.D.K.order,w:.2,rep:.36,flow:1.2,sway:0,speed:1.4,kind:'order',...o});},
  ready(){for(let i=0;i<this.on[Q.S.stage];i++)this.page(i);for(let i=0;i<3+Q.S.stage;i++)this.step(i);this.thread_({grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 한 발씩. 그리고 멈춘다 */for(let i=0;i<3;i++)on1(.2+i*.34,()=>{const q=this.step([1,2,0][i]);if(q)chime(3+i,.5);thump(.4);});for(let i=0;i<5;i++)on1(.5+i*.16,()=>this.page(i,{h:.6}));on1(sn-.75,()=>{this.thread_();whoosh(.7);chime(8,.7);});},
  snap(){const e=Q.S.e;for(const s of of(strands,'order'))pluck(s,.16);glint(e.x,2.1,e.y,11,.22);spray(e.x,.4,e.y,Q.S.D.C.chip,low()?4:9,4.2,{s:.22,leaf:true});clank(.9);},
  turn(n){const e=Q.S.e;for(let i=this.on[n-1];i<this.on[n];i++)on1(.3+(i-this.on[n-1])*.25,()=>{const q=this.page(i);if(q)glint(q.x,q.h,q.y,3);});on1(.55,()=>{this.step(2+n);thump(.5);});for(const s of of(strands,'order'))pluck(s,.18);glint(e.x,2.1,e.y,8);spray(e.x,.4,e.y,Q.S.D.C.chip,7,4,{s:.22,leaf:true});rumble(.9,1.1);},
  dead(){const{C,K}=Q.S.D;this.stop=false;this.flare=true;
   /* 아르벨리아 자신까지 지우라는 지시가 흘러든다 */on1(.15,()=>{for(const s of row(strands,'order')){s.w=s.w1=.5;s.flow=3;pluck(s,.2);}noise(.08,.7,900,3600,'bandpass');});
   /* 칼끝을 돌려 실만 벤다. 모든 것이 딱 멎는다 */on1(.95,()=>{this.stop=true;for(const s of row(strands,'order')){const m=Q.bez(s.p,.72);glint(m[0],m[1],m[2],10,.28);s.loose=true;cut(s,.72,.6);}clank(.9);chime(8);});
   /* 정해지지 않은 짧은 사이. 아무것도 밀어 넣지 않고 기다린다 */on1(2,()=>{this.stop=false;Q.S.goTo=1;chime(4,.7);row(things,'shade').forEach((q,i)=>{q.move=null;q.vx=0;leave(q,.5+i*.12);q.out=.5;});for(const q of of(things,'record'))q.move=(v,dt)=>{if(!Q.S)return;this.dt=dt;const g=of(things,'shelf')[0],k=near(dt,.9);v.cell=C.kept;v.a=1;if(g){v.x+=(g.x-v.x)*k;v.y+=(g.y-v.y)*k;v.h+=(2.2+.2*(v.i%3)-v.h)*k;}v.rot*=1-near(dt,3);warm(v,[1.14,1.04,.9],near(dt,3));};});
   /* 최초명령을 스스로 다시 적는다: 한 줄씩 */for(let i=0;i<4;i++)on1(2.3+i*.42,()=>{const a=around(-.44,3.7),b=around(.44-(i===3?.3:0),3.7),h=4.5-i*.52;strand({p:[0,.33,.67,1].map(k=>V(mix(a[0],b[0],k),h,mix(a[1],b[1],k))),row:K.script,w:.46,rep:.3,flow:0,sway:0,speed:2.5,add:.25,front:0,kind:'line',i});noise(.03,.3,2600,1900,'highpass');chime(3+i,.5);});}},

 /* 세이렌: 하나의 명령에 맞물린 작업장 */
 kair03:{
  runs:[-1.32,1.32,-2.15,2.15,-.8,.8,2.8],
  core(){const[x,y]=around(0,4.7);return[x,1.6,y];},
  /* 바늘: 초침은 한 칸씩 뛰고, 분침과 시침은 느리게 민다 */
  angle(i){const s=Math.floor(this.beat),f=ease(clamp((this.beat-s)*5));return i===0?(s+f)*TAU/12+.4:i===1?this.beat*.17+2.4:-this.beat*.09+4.2;},
  hand(i){const e=Q.S.e,a=this.angle(i),r=[4.7,4,3.1][i],c=Math.cos(a),s=Math.sin(a),h=[.75,.5,.3][i];return[V(e.x-c*.7,h,e.y-s*.7),V(e.x+c*r*.3,h,e.y+s*r*.3),V(e.x+c*r*.65,h*.9,e.y+s*r*.65),V(e.x+c*r,h*.7,e.y+s*r)];},
  needle(i,o={}){const s=strand({p:this.hand(i),row:Q.S.D.K.needle,w:[.26,.38,.5][i],w1:[.05,.08,.12][i],rep:.0001,flow:0,sway:0,speed:3.2,front:i?0:null,kind:'hand',i,...o});const q=thing({x:0,y:0,h:.6,cell:Q.S.D.C.spade,s:[.8,1,1.15][i],in:.3,front:i?0:null,kind:'spade',i});if(q)q.move=v=>{if(!Q.S)return;const p=this.hand(i),k=[.74,.7,.66][i],x=mix(p[0][0],p[3][0],k),y=mix(p[0][2],p[3][2],k),dx=p[3][0]-p[0][0],dy=p[3][2]-p[0][2];v.x=x;v.y=y;v.h=p[2][1];v.rot=Math.atan2(-.5*(dx+dy)*SX,(dx-dy)*SX)-Math.PI/2;};return s;},
  /* 노이론 케이블: 코어에서 기어 나와 길목을 막는다 */
  cable(i,o={}){return strand({p:this.run(i),row:Q.S.D.K.cable,w:.4,w1:.26,rep:.3,flow:.6,sway:0,speed:2,front:0,kind:'cable',i,...o});},
  run(i){const m=this.core(),a=this.runs[i],[x,y]=around(a,4.6),[u,v]=around(a*.62,3.9),s=a>0?1:-1,w=.22*Math.sin(this.beat*1.3+i*1.7);return[V(m[0]+s*.4,m[1],m[2]-s*.4),V(mix(m[0],u,.5)+s*.3+w,1.9,mix(m[2],v,.5)-s*.3-w),V(u+w,.12,v-w),V(x-w*.6,.14,y+w*.6)];},
  set(){this.beat=0;this.pace=1;const{C}=Q.S.D,m=this.core();thing({x:m[0]-.3,y:m[2]-.3,cell:C.core,s:5.2,base:true,rise:1,front:0,tint:[.62,.62,.7],kind:'core',move:(q,dt)=>{if(!Q.S)return;const on=Q.S.mode==='sleep'||this.off?0:1;warm(q,on?[1.05,1,1.08]:this.off?[.5,.5,.56]:[.62,.62,.7],near(dt,3));}});[[-.98,4.1],[.98,4.1],[-1.7,3.2]].forEach(([a,h],i)=>{const[x,y]=around(a,5.4);thing({x,y,h,cell:C.dial,s:1.25,front:0,rot:[.3,-.2,.5][i],tint:[.8,.8,.86],kind:'dial',i});});wares([[.6,C.machine,3.7,5.5],[-.62,C.heap,2.9,5.4],[-1.5,C.signal,2.5,5],[1.6,C.signal,2.5,5],[2.2,C.book,1.8,4.7],[-2.3,C.coil,1.7,4.7]],[.82,.82,.9]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){const was=Math.floor(this.beat);/* R4503 명령하는 동안 바늘이 내달리고, 바뀌는 틈에 멎는다 */this.beat+=dt*this.pace*(Q.S.order4503>0?3.2:Q.S.order4503<0?0:1);if(Math.floor(this.beat)!==was&&Q.S.mode!=='sleep'&&!this.off)clank(.16);for(const s of of(strands,'hand'))if(!s.held)lay(s,this.hand(s.i));for(const s of of(strands,'cable'))if(!gone(s))lay(s,this.run(s.i));Q.S.litTo=this.off?0:1;},
  ready(){this.off=false;this.pace=1;for(let i=0;i<=Q.S.stage;i++)this.needle(i,{grow:1});for(let i=0;i<3+2*Q.S.stage;i++)this.cable(i,{grow:1});Q.S.want=6.8;},
  intro(sn){this.off=false;Q.S.want=6.8;/* 오염된 코어가 열린다. 옆으로 비키면 케이블이, 반대로 돌면 바늘이 먼저 와 있다 */const m=this.core();rumble(1,2.4);on1(.2,()=>{glint(m[0],m[1]+1,m[2],10,.24);noise(.16,1.4,240,700,'bandpass');});for(let i=0;i<3;i++)on1(.7+i*.26,()=>{this.cable(i);clank(.7);});on1(sn-.5,()=>{this.needle(0);whoosh(1.3);});},
  snap(){const e=Q.S.e;clank(1.6);glint(e.x,1.7,e.y,11,.24);spray(e.x,.3,e.y,Q.S.D.C.grain,low()?6:15,5.2,{s:.24});for(const s of of(strands,'cable'))pluck(s,.1);},
  turn(n){const e=Q.S.e;this.pace=1+.18*n;for(let i=1+2*n;i<3+2*n;i++)on1(.3+(i%2)*.24,()=>{this.cable(i);clank(.7);});on1(.75,()=>{this.needle(n);whoosh(1);clank(1);});spray(e.x,.3,e.y,Q.S.D.C.grain,10,4.8,{s:.24});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 줄곧 앞서 오던 명령이 뒤처진다: 초침이 느려지다 하나씩 멎는다 */on1(.1,()=>{this.pace=.55;});row(strands,'hand').reverse().forEach((s,n)=>on1(.5+n*.4,()=>{s.held=true;const p=s.p[3];glint(p[0],p[1],p[2],6,.24);clank(1-.2*n);const q=of(things,'spade').find(v=>v.i===s.i);if(q)q.move=null;}));
   row(strands,'cable').reverse().forEach((s,n)=>on1(.95+n*.17,()=>{const m=Q.bez(s.p,.18);glint(m[0],m[1],m[2],3);spray(m[0],m[1],m[2],C.ash,low()?1:3,2.2,{s:.2});cut(s,.18,.6);noise(.05,.25,520,150);}));on1(1.9,()=>{this.off=true;Q.S.dieTo=1;rumble(1,1.6);const m=this.core();spray(m[0],m[1]+.8,m[2],C.ash,low()?4:9,3,{s:.26});});
   /* 바늘이 내려앉고, 가운데로만 돌아오던 길이 밖으로 열린다 */on1(2.7,()=>{for(const s of row(strands,'hand')){fade(s,.8);}for(const q of of(things,'spade'))drop(q,C.gold,low()?1:3,{up:.2,note:3+q.i});Q.S.goTo=1;[-1.2,0,1.2].forEach((a,i)=>{const[x,y]=around(a,4.4);foot(x,y,{w:.7,wait:i*.2});});chime(6,.8);});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 망각의 묘지: 이끼 낀 판석마다 글줄이 새겨져 있고, 명령이 살아 있는 동안(uLit) 한 줄씩 지워진다. uGo = 글줄이 되살아난다 */
 graves:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a)),g=q*vec2(.8,1.15);g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),f=fract(g),b=(.5-abs(f-.5))/vec2(.8,1.15);float h=h1(id),n=fb(p*1.6),ed=min(b.x,b.y)+(n-.5)*.12,in1=smoothstep(uOpen,uOpen-1.3,d+(h-.5)*1.4+(n-.5));vec3 c=mix(vec3(.08,.085,.105),vec3(.24,.245,.29),h*.45+n*.55);vec4 o=vec4(c,in1*.84);o=over(o,vec3(.025,.026,.035),smoothstep(.1,.03,ed)*in1*.9);o=over(o,mix(vec3(.05,.09,.07),vec3(.15,.22,.16),n),smoothstep(.5,.72,fb(p*1.3+5.)+.25*smoothstep(.2,.02,ed))*in1*.75);
 float ln=floor(f.y*7.),u=f.x*9.+ln*3.1,w=step(.18,f.x)*step(f.x,.84)*step(1.,ln)*step(ln,5.)*step(.3,h1(vec2(floor(u),ln)+id*9.))*smoothstep(.34,.2,abs(fract(f.y*7.)-.5))*smoothstep(.5,.36,abs(fract(u)-.5)),t=fract(uT*.11+h),wipe=uLit*smoothstep(.0,.1,t*7.-ln)*(1.-smoothstep(.82,.98,t));o=over(o,vec3(.03,.03,.045),w*in1*.85*(1.-wipe)*(1.-uGo));o=over(o,vec3(.68,.52,.92),w*in1*smoothstep(.35,.0,abs(t*7.-ln-.3))*uLit*(1.-uDie));o=over(o,vec3(1.,.86,.58),w*in1*uGo*smoothstep(6.5*uGo,6.5*uGo-1.5,d));
 float m=fb(p*.7+vec2(uT*.13,-uT*.08));o=over(o,vec3(.42,.43,.54),smoothstep(.46,.78,m)*in1*.42*(1.-.6*uGo));o=over(o,vec3(.72,.56,.98),smoothstep(.07,.0,abs(d-2.05-.05*sin(a*8.)))*uLit*(1.-uDie)*in1*(.35+.12*uStage));return o;}`,
 /* 붕괴 의식장: 검은 모래가 여섯 갈래로 감겨 든다(uLit = 폭풍의 세기). 여섯 고리의 자국이 둘러 있다. uGo = 열린 문에서 드는 빛 */
 collapse:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.7);vec4 o=vec4(mix(vec3(.065,.058,.062),vec3(.21,.19,.19),n),in1*.84);float cr=smoothstep(.028,.0,abs(fb(p*2.2+3.)-.5))*smoothstep(.8,3.,d);o=over(o,vec3(.02,.017,.02),cr*in1*.9);
 float s=a*6./6.2832*1.+log(d+.35)*2.3+uT*(.32+.1*uStage),arm=abs(fract(s)-.5)*2.,sw=smoothstep(.52+.3*(1.-uLit),.98,arm+(fb(vec2(s*2.,d*2.-uT*1.4))-.5)*.5),gr=h1(floor(vec2(s*40.,d*18.-uT*4.)));o=over(o,mix(vec3(.012,.011,.016),vec3(.13,.12,.15),gr*gr),sw*in1*uLit*(1.-uDie)*.92);o=over(o,vec3(1.,.78,.42),step(.985,gr)*sw*in1*uLit*(1.-uDie));
 float k=floor(a/6.2832*6.),c=(k+.5)*6.2832/6.;vec2 q=vec2(d*sin(a),d*cos(a)),m=vec2(sin(c),cos(c))*3.55;float r=length(q-m),on=step(k+.5,2.+2.*uStage)*(1.-uDie)*step(.02,uLit),rg=smoothstep(.09,.03,abs(r-.62))+smoothstep(.05,.0,abs(r-.42));o=over(o,vec3(.03,.024,.024),smoothstep(.78,.7,r)*in1*.75);o=over(o,mix(vec3(.3,.26,.24),vec3(1.,.66,.26),on),clamp(rg,0.,1.)*in1*.85);o=over(o,mix(vec3(.24,.21,.2),vec3(.95,.6,.24),on),smoothstep(.05,.01,abs(d-4.55))*in1*.8);
 if(uGo>0.){float w=.55+.34*max(0.,q.y*-.35+1.6),L=smoothstep(w,w-.5,abs(q.x-.35+.06*q.y))*smoothstep(4.4-7.4*uGo,8.4-7.4*uGo,q.y-.55*(q.x-.35)*(q.x-.35));o=over(o,vec3(1.,.88,.62),L*.52*in1);}return o;}`,
 /* 유예의 회랑: 연한 대리석 바닥에 멈춘 시계판. 시간이 흐를 때만(uLit) 빛이 돈다. uGo = 창에서 드는 오후의 빛 */
 respite:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a)),g=p*.62;vec2 id=floor(g),f=.5-abs(fract(g)-.5);float n=fb(p*1.2),v=fb(p*vec2(.7,1.3)+n*2.),ck=mod(id.x+id.y,2.),in1=smoothstep(uOpen,uOpen-1.1,d+(n-.5)*1.2);vec3 c=mix(vec3(.12,.1,.12),vec3(.34,.3,.32),ck*.55+n*.3);c=mix(c,vec3(.52,.46,.48),smoothstep(.04,.0,abs(v-.5))*.6);vec4 o=vec4(c,in1*.82);o=over(o,vec3(.06,.045,.055),smoothstep(.03,.0,min(f.x,f.y))*in1*.8);
 float R=smoothstep(.05,.01,abs(d-3.9))+smoothstep(.04,.0,abs(d-4.25)),t12=abs(fract(a/6.2832*12.+.5)-.5)*d*.5236,t60=abs(fract(a/6.2832*60.+.5)-.5)*d*.1047;R+=smoothstep(.07,.03,t12)*step(3.3,d)*step(d,3.9)+smoothstep(.028,.0,t60)*step(3.66,d)*step(d,3.9);o=over(o,mix(vec3(.4,.35,.36),vec3(.96,.72,.8),uLit*(1.-uDie)*.8),clamp(R,0.,1.)*in1*.85);
 for(int i=0;i<2;i++){float b=i==0?.9:-2.2,l=i==0?3.1:2.1;vec2 e=vec2(sin(b),cos(b));float u=dot(q,e),w=abs(q.x*e.y-q.y*e.x);o=over(o,vec3(.05,.035,.05),smoothstep(.11,.06,w+.03*u)*step(-.3,u)*step(u,l)*in1*.9);}float rp=smoothstep(.14,.0,abs(fract(d*.55-uT*.5)-.5)-.0)*uLit*(1.-uDie);o=over(o,vec3(.98,.62,.76),rp*.2*in1*smoothstep(4.6,1.5,d)*(1.+.3*uStage));
 float ink=smoothstep(.55,.7,fb(q*1.1+vec2(0.,uT*.15)))*smoothstep(4.8,2.6,abs(d-4.6)+2.);o=over(o,vec3(.7,.67,.7),ink*uLit*(1.-uDie)*in1*.28);
 if(uGo>0.){vec2 w=vec2(q.x+1.4+.42*(q.y-3.),q.y);vec2 pn=vec2(w.x/1.15,(w.y-.6)/1.35);vec2 fr=.5-abs(fract(pn)-.5);float pane=step(abs(pn.x),1.5)*step(abs(pn.y),2.)*smoothstep(.05,.11,min(fr.x,fr.y));o=over(o,vec3(1.,.84,.56),pane*uGo*.62*in1);o=over(o,vec3(1.,.93,.78),smoothstep(2.4,.0,length(q-vec2(-.6,1.6)))*uGo*.25*in1);}return o;}`,
 /* 영원한 작업장: 어느 갈림길로 들어서도 가운데로 되돌아온다(uLit). uGo = 길이 밖으로 갈라져 나간다 */
 workshop48:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.5),in1=smoothstep(uOpen,uOpen-1.,d+(n-.5)*1.3);vec2 q=vec2(d*sin(a),d*cos(a));vec4 o=vec4(mix(vec3(.05,.055,.068),vec3(.17,.175,.21),n),in1*.86);float rg=floor(d/1.12),f=fract(d/1.12),sg=mod(rg,2.)*2.-1.,tt=a/6.2832*(8.+rg*8.)+sg*uT*(.12+.05*uStage)*uLit*(1.-uDie),tk=abs(fract(tt)-.5);float th=smoothstep(.06,.02,abs(f-.5-.22*step(.25,tk)*1.));o=over(o,vec3(.42,.34,.2),th*in1*.62*step(d,5.3));o=over(o,vec3(.02,.02,.028),smoothstep(.07,.0,min(f,1.-f))*in1*.9);
 float k=a/6.2832*7.,s=k+.62*sin(d*1.05-.6)+.0*uT,lane=abs(fract(s)-.5),ln=smoothstep(.16,.1,lane*d*.55),gr=h1(floor(vec2(s*30.,d*20.+uT*7.*uLit*(1.-uDie))));o=over(o,mix(vec3(.012,.012,.018),vec3(.14,.13,.16),gr*gr),ln*in1*(1.-uGo)*.94);o=over(o,vec3(1.,.8,.44),step(.975,gr)*ln*in1*(1.-uDie));o=over(o,vec3(.25,.82,.86),smoothstep(.05,.0,abs(lane*d*.55-.17))*uLit*(1.-uDie)*in1*(.5+.5*sin(d*3.+uT*5.))*(.6+.2*uStage));
 float t12=abs(fract(a/6.2832*12.+.5)-.5)*d*.5236;o=over(o,vec3(.86,.72,.44),smoothstep(.08,.03,t12)*step(4.35,d)*step(d,4.85)*in1*.8+smoothstep(.05,.01,abs(d-4.95))*in1*.8);
 if(uGo>0.){float r=a/6.2832*7.,j=abs(fract(r+.35*(d*.2)*(fract(floor(r)*.5)*4.-1.))-.5)*d*.9,L=smoothstep(6.6*uGo,6.6*uGo-1.4,d)*smoothstep(.5,1.3,d);o=over(o,vec3(.05,.042,.04),smoothstep(.42,.36,j)*L*in1*.9);o=over(o,vec3(1.,.82,.46),(smoothstep(.06,.0,abs(j-.38))+smoothstep(.3,.0,j)*.28)*L*in1);}return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 kair09:[{id:'mb-kair09-v31231',name:'묶인 기억',K:{order:0,mist:1,beam:2,hour:3},C:{crypt:0,cypress:1,seal:2,plain:3,stone:4,music:5,lamp:6,dial:7,thin:8,spark:9,slab:10,ash:11},tint:[.034,.03,.055],ground:'graves',seat:SEAT,dead:5.6,tall:.8,far:.92},[.8,.7,1]],
 kair10:[{id:'kair-great-06',name:'여섯 고리의 문',K:{sand:0,chain:1,beam:2,glyph:3},C:{frame:0,door:1,ring:2,pillar:3,obelisk:4,arc:5,altar:6,orb:7,grain:8,spark:9,ash:10,right:11},tint:[.048,.038,.03],ground:'collapse',seat:SEAT,dead:5.6,tall:1.1,far:.88},[1,.8,.48]],
 kair02:[{id:'kair-great-03',name:'유예된 걸음',K:{order:0,hour:1,beam:2,script:3},C:{shelf:0,window:1,tall:2,desk:3,shade:4,lunge:5,kept:6,lost:7,fountain:8,spark:9,chip:10,stand:11},tint:[.055,.03,.042],ground:'respite',seat:SEAT,dead:5.8,tall:1.1,far:.9},[1,.74,.84]],
 kair03:[{id:'k103-boss',name:'영원한 작업장',K:{sand:0,cable:1,beam:2,needle:3},C:{core:0,machine:1,signal:2,heap:3,spade:4,book:5,dial:6,coil:7,grain:8,spark:9,ash:10,gold:11},tint:[.022,.036,.046],ground:'workshop48',seat:SEAT,dead:5.8,tall:1.1,far:.88},[.56,.92,.94]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2961/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2961__=Object.freeze({revision:'R2961',zones:Object.keys(SCENES),kit:Object.freeze({lay,hoop,near,wares,glint,gone,warm,fade,slack})});
})();
