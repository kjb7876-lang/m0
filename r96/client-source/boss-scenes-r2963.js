/* R2963 7부 파란불 네 보스의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956·R2961 것을 쓰고 방만 더한다.
 *  역주행 목격자: 젖은 횡단보도에 파란불이 켜지고, 전조등을 켠 은회색 차가 국면마다 한 발씩 다가온다. 끝에는 차가 코앞에서 멎고 흩날리던 교정지가 눈송이처럼 내려앉아 번진다
 *  공실장부 당직감사: 같은 영상을 되감는 필름과 하나씩 켜지는 감시 화면. 절반의 화면에는 떨어지던 자리만 비어 있다. 끝에는 필름이 끊기고 지워졌던 출입 기록이 돌아온다
 *  진술 봉쇄 인과핵: 네 사람의 진술서가 한 장씩 검은 줄로 덮인다. 끝에는 줄이 벗겨지고 네 장이 책상 위에 한데 모인다
 *  파란불 집행체: 옥상을 두른 도로의 고리가 세 단계로 조여 온다. 네 사람의 이름은 하나도 베지 않는다. 되감는 연결선 셋만 끊으면 고리가 열리고 안개가 걷힌다
 * 15세에 맞춰 떨어지는 사람도 쓰러진 사람도 그리지 않는다. 비어 있는 자리만 보인다.
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2963/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit;if(!F?.add||!F.kit||!U||!M)return;const Q=F.kit,{row,leave}=U,{lay,hoop,near,wares,glint,gone,warm,fade,slack}=M,{V,clamp,mix,ease,TAU,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const DIM=[.5,.52,.6],LIT=[1.25,1.25,1.25],/* R4508 싸우는 동안의 신호 */BLUE=[.95,1.28,1.36],RED=[1.7,.42,.36];
/* 종잇장: 제자리에서 천천히 떠돈다 */
const drift=(me,q,x,y,h,i,k=1)=>{const t=me.beat*(.7+.09*(i%3))+i*1.9;q.x=x+.28*k*Math.sin(t);q.y=y+.28*k*Math.cos(t*.8);q.h=h+.16*k*Math.sin(t*1.3);q.rot=.22*k*Math.sin(t*.9+i);};

const ACTS={
 /* 역주행 목격자: 파란불의 횡단보도 */
 murder01:{
  far:[5.7,5.1,4.5],pages:[2,4,6],
  car(){return of(things,'car')[0];},
  spot(){return around(1.32,this.dist);},
  /* 전조등 둘: 차 앞머리에서 횡단보도 한가운데로 */
  lamp(i){const q=this.car(),e=Q.S.e;if(!q)return null;const d=[e.x-q.x,e.y-q.y],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],s=(i?1:-1)*.34,a=[q.x+u[0]*.75-u[1]*s,q.y+u[1]*.75+u[0]*s],L=Math.min(l+.4,4.6),P=k=>V(a[0]+u[0]*L*k-u[1]*s*k*1.6,mix(.85,.12,k),a[1]+u[1]*L*k+u[0]*s*k*1.6);return[P(0),P(.33),P(.67),P(1)];},
  /* 바퀴 자국: 차가 밀려온 만큼 뒤로 길어진다 */
  mark(i){const[x,y]=around(1.32+.1*(i-1),this.dist+.5),[u,v]=around(1.32+.05*(i-1),7.6);return[V(x,.03,y),V(mix(x,u,.33)+.12*i,.03,mix(y,v,.33)),V(mix(x,u,.67)-.1*i,.03,mix(y,v,.67)),V(u,.03,v)];},
  sheet(i,o={}){const a=(i%2?1:-1)*(.38+.42*(i>>1)),[x,y]=around(a,3.2+.5*(i%3)),h=1.7+.55*(i%3);return thing({x,y,h,cell:i%3===1?Q.S.D.C.wet:Q.S.D.C.page,s:.8,in:.5,kind:'paper',i,move:q=>{if(Q.S)drift(this,q,x,y,h,i);},...o});},
  set(){this.beat=0;this.dist=this.want=6;this.on=false;const{C}=Q.S.D;for(const s of[-1,1]){const[x,y]=free(s*.72,4.9);thing({x,y,cell:C.signal,s:3.3,base:true,rise:1,flip:s<0,front:0,tint:[...DIM],kind:'signal',i:(s+1)/2,move:(q,dt)=>{if(!Q.S||q.off)return;const b=Q.S.mode==='fight'?Q.S.blue4508:undefined;warm(q,b===undefined?this.on?LIT:DIM:b===1?BLUE:b?DIM:RED,near(dt,b===undefined?5:9));}});}
   const[x,y]=this.spot();thing({x,y,cell:C.car,s:3.7,base:true,rise:1,flip:true,front:0,tint:[.8,.82,.9],kind:'car',move:(q,dt)=>{if(!Q.S||q.held)return;this.dist+=(this.want-this.dist)*near(dt,3.2);const[u,v]=this.spot();q.x=u;q.y=v;q.h=this.on?.02*Math.abs(Math.sin(this.beat*21)):0;}});wares([[-1.62,C.stop,3.4,5.2],[-2.35,C.fence,2.3,5],[2.35,C.fence,2.3,5.1],[2.9,C.cones,1.3,4.6],[-.12,C.pole,5,5.9]],[.74,.77,.86]);const[u,v]=free(-.95,3.6);thing({x:u,y:v,cell:C.umbrella,s:1.15,base:true,rise:1,front:0,tint:[.86,.88,.98],kind:'umbrella'});Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'lamp'))if(!gone(s)){const p=this.lamp(s.i);if(p)lay(s,p);}for(const s of of(strands,'skid'))if(!gone(s))lay(s,this.mark(s.i));Q.S.litTo=this.on?Q.S.blue4508===0&&Q.S.mode==='fight'?.2:1:.08;},
  light(o={}){for(let i=0;i<2;i++){const p=this.lamp(i);if(p)strand({p,row:Q.S.D.K.beam,w:.22,w1:.95,rep:.0001,sway:0,speed:4,a:.34,add:.6,front:0,kind:'lamp',i,...o});}},
  skid(i,o={}){return strand({p:this.mark(i),row:Q.S.D.K.skid,w:.62,rep:.35,sway:0,speed:3,a:.85,front:0,kind:'skid',i,...o});},
  blue(){this.on=true;for(const q of of(things,'signal'))glint(q.x,2.7,q.y,5);chime(6,.9);},
  ready(){const n=Q.S.stage;this.on=true;this.want=this.dist=this.far[n];this.light({grow:1});for(let i=0;i<=n;i++)this.skid(i,{grow:1});for(let i=0;i<this.pages[n];i++)this.sheet(i);Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 파란불이 켜지고, 뒤이어 왼편에서 전조등이 켜진다 */on1(.45,()=>this.blue());for(let i=0;i<2;i++)on1(.8+i*.3,()=>this.sheet(i));on1(sn-1.05,()=>{this.light();rumble(1,1.4);noise(.12,1.2,220,900,'bandpass');});on1(sn-.35,()=>{this.want=this.far[0];this.skid(0);});},
  snap(){const e=Q.S.e,q=this.car();if(q)glint(q.x,.9,q.y,10,.24);for(const s of of(strands,'lamp'))pluck(s,.1);spray(e.x,.2,e.y,Q.S.D.C.drop,low()?5:12,4.8,{s:.22});thump(1.1);noise(.16,.5,2600,700);},
  turn(n){const e=Q.S.e;/* 멈춰 설지 내달릴지 정하기도 전에 */on1(.3,()=>{this.want=this.far[n];this.skid(n);noise(.18,.7,3000,900);const[x,y]=this.spot();spray(x,.2,y,Q.S.D.C.drop,low()?4:9,4.2,{s:.24});});for(let i=this.pages[n-1];i<this.pages[n];i++)on1(.45+(i-this.pages[n-1])*.25,()=>this.sheet(i));spray(e.x,.2,e.y,Q.S.D.C.glass,8,4.6,{s:.2});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 차가 코앞에서 멎는다. 전조등이 하나씩 꺼진다 */on1(.25,()=>{noise(.2,.9,3400,700);for(const s of of(strands,'skid'))pluck(s,.08);const q=this.car();if(q){q.held=true;const t0=Q.S.t,x=q.x,y=q.y;q.move=v=>{if(!Q.S)return;const t=Q.S.t-t0;v.x=x;v.y=y;v.h=0;v.rot=.05*Math.exp(-t*3)*Math.sin(t*16);};}});row(strands,'lamp').forEach((s,n)=>on1(.9+n*.45,()=>{fade(s,.35);clank(.6);}));on1(1.5,()=>{Q.S.dieTo=1;});
   /* 교정지가 눈송이처럼 내려앉고, 닿은 자리마다 먹이 번진다 */row(things,'paper').forEach((q,n)=>on1(1.2+n*.17,()=>{const t0=Q.S.t,x=q.x,y=q.y,h=q.h,r=q.rot;q.move=v=>{if(!Q.S)return;const t=Q.S.t-t0,k=clamp(t/1.5),w=1-k;v.x=x+.4*Math.sin(t*3+n)*w;v.y=y-.4*Math.sin(t*3+n)*w;v.h=mix(h,.12,k);v.rot=r*w+.3*Math.sin(t*2.6)*w;v.flat=1-.5*ease(k);if(k>=1&&v.cell!==C.wet){v.cell=C.wet;spray(v.x,.1,v.y,C.drop,1,1.2,{s:.12});}};}));on1(2.5,()=>{Q.S.goTo=1;});
   /* 마지막으로 신호가 꺼진다 */on1(3.7,()=>{this.on=false;chime(1,.8);});}},

 /* 공실장부 당직감사: 되감기는 감시 영상 */
 murder02:{
  on:[2,4,6],dir:1,
  loop(i){const e=Q.S.e;return hoop(e.x,e.y,2.1+.5*i,this.dir*this.spin*(.6+.08*i)+i*2.1,TAU/2.6,.5+.5*i,2+.55*i);},
  tape(i,o={}){return strand({p:this.loop(i),row:Q.S.D.K.tape,w:.5,rep:.13,flow:.9*this.dir,sway:0,speed:2.4,a:.95,kind:'tape',i,...o});},
  place(i){const a=(i%2?1:-1)*(.3+.4*(i>>1));return[...around(a,4.5),2.5+.5*(i%3===2?1:i>>1&1)];},
  wake(i,o={}){const q=of(things,'screen').find(v=>v.i===i);if(!q)return;q.on=true;glint(q.x,q.h,q.y,4);chime(2+i,.5);},
  set(){this.beat=0;this.spin=0;this.dir=1;const{C}=Q.S.D;wares([[-1.02,C.desk,3.6,5.3],[1.02,C.watch,3.4,5.3],[-1.9,C.panel,2.9,4.9],[1.85,C.alarm,1.9,4.7],[2.55,C.debris,2,4.7],[-2.65,C.debris,2,4.8]],[.76,.8,.88]);const[u,v]=around(0,5);thing({x:u,y:v,cell:C.sign,s:2.2,base:true,rise:1,front:0,tint:[.6,.66,.7],kind:'sign'});for(let i=0;i<6;i++){const[x,y,h]=this.place(i);thing({x,y,h,cell:i%2?C.void:C.screen,s:1.15,front:0,flip:i%2===1,tint:[.2,.22,.27],kind:'screen',i,move:(q,dt)=>{if(!Q.S)return;q.h=h+.06*Math.sin(this.beat*1.2+i);/* R4509 모습을 지운 동안에는 돌아올 쪽 하나만 켜진다 */const b=Q.S.mode==='fight'?Q.S.blot4509:undefined;if(b!==undefined){warm(q,b===i?[2.1,2.15,2]:[.18,.2,.24],near(dt,8));q.s=(q.s0??=q.s)*(b===i?1.25:1);return;}if(q.s0)q.s=q.s0;warm(q,q.on?[1.12+.12*Math.sin(this.beat*3+i),1.18,1.2]:[.2,.22,.27],near(dt,5));}});}Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;this.spin+=dt*(Q.S.mode==='dead'?.25:1);for(const s of of(strands,'tape'))if(!gone(s)){lay(s,this.loop(s.i));s.flow=.9*this.dir;}Q.S.litTo=clamp(of(things,'screen').filter(q=>q.on).length/6+.08);},
  ready(){const n=Q.S.stage;for(let i=0;i<this.on[n];i++)this.wake(i);for(let i=0;i<=n;i++)this.tape(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.7,1.8);for(let i=0;i<2;i++)on1(.45+i*.5,()=>this.wake(i));on1(sn-1,()=>{this.tape(0);noise(.09,.9,1800,3200,'bandpass');});},
  snap(){const e=Q.S.e;for(const s of of(strands,'tape'))pluck(s,.12);glint(e.x,1.7,e.y,9,.24);spray(e.x,.3,e.y,Q.S.D.C.grit,low()?4:9,4.8,{s:.24});clank(1.3);thump(1);},
  /* 국면이 바뀔 때마다 영상이 거꾸로 감긴다 */
  turn(n){const e=Q.S.e;on1(.25,()=>{this.dir*=-1;noise(.12,.8,3400,900,'bandpass');});on1(.6,()=>this.tape(n));for(let i=this.on[n-1];i<this.on[n];i++)on1(.45+(i-this.on[n-1])*.35,()=>this.wake(i));spray(e.x,.3,e.y,Q.S.D.C.grit,9,4.6,{s:.24});rumble(1,1.2);},
  dead(){const{C,K}=Q.S.D;
   row(strands,'tape').forEach((s,n)=>on1(.35+n*.35,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],5);cut(s,.5,.7);clank(.9);}));on1(1.5,()=>{Q.S.dieTo=1;});
   /* 되풀이되던 화면이 하나씩 꺼진다. 빈자리를 비춘 화면이 맨 나중이다 */[0,2,4,1,3,5].forEach((i,n)=>on1(1.2+n*.18,()=>{const q=of(things,'screen').find(v=>v.i===i);if(q){q.on=false;chime(6-n,.4);}}));
   /* 지웠던 출입 기록이 프런트로 돌아온다 */on1(2.4,()=>{const e=Q.S.e,[u,v]=around(-.5,3.9),t0=Q.S.t,x=e.x,y=e.y;thing({x,y,h:.6,cell:C.record,s:1.15,in:.3,kind:'record',tint:[1.25,1.2,1.05],move:q=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/1.3));q.x=mix(x,u,k);q.y=mix(y,v,k);q.h=mix(.6,1.7,k)+Math.sin(k*Math.PI)*.7;q.rot=(1-k)*.5*Math.sin(k*9);}});chime(5,.9);});
   /* 7층으로 가는 비상등이 켜진다 */on1(3,()=>{Q.S.goTo=1;const q=of(things,'sign')[0];if(q){q.move=(v,dt)=>warm(v,[1.3,1.4,1.3],near(dt,3));glint(q.x,2,q.y,6);}for(let i=0;i<2;i++){const[x,y]=around(0,4.6),s=(i?1:-1)*.3;strand({p:[0,.33,.67,1].map(k=>{const[a,b]=around(0,mix(1.2,4.6,k));return V(a+s,.06,b-s);}),row:K.exit,w:.18,rep:.3,flow:1.6,sway:0,speed:1.8,a:.8,add:.3,front:0,kind:'exit',i});}chime(8,.8);});}},

 /* 진술 봉쇄 인과핵: 검은 줄로 덮이는 네 사람의 진술 */
 murder04:{
  shut:[2,3,4],
  spot(i){const a=[-.84,-.3,.3,.84][i];return[...around(a,3.9),2.55+(i%3?.35:0)];},
  /* 먹줄: 진술서를 비스듬히 두 번 감고 보스에게 물려 있다 */
  over(i){const q=row(things,'sheet').find(v=>v.i===i),e=Q.S.e;if(!q)return null;const s=Math.SQRT1_2*.62,t=.05*Math.sin(this.beat*2+i);return[V(q.x-s,q.h+.24+t,q.y+s+.05),V(q.x+s*.4,q.h+.1,q.y-s*.4+.1),V(mix(q.x,e.x,.45),q.h-.35+t,mix(q.y,e.y,.45)),V(e.x,1.55,e.y)];},
  seal(i,o={}){const p=this.over(i);if(!p)return null;const q=row(things,'sheet').find(v=>v.i===i);on1(o.grow?0:.35,()=>{q.cell=Q.S.D.C.black;});return strand({p,row:Q.S.D.K.bar,w:.3,w1:.42,rep:.3,flow:.4,sway:0,speed:2.8,kind:'bar',i,...o});},
  set(){this.beat=0;const{C}=Q.S.D;for(const s of[-1,1]){const[x,y]=free(s*1.32,4.7);thing({x,y,cell:C.door,s:3.1,base:true,rise:1,flip:s>0,front:0,tint:[.82,.86,.92],kind:'leaf',i:(s+1)/2});}const[u,v]=around(0,5.1);thing({x:u,y:v,cell:C.desk,s:2.9,base:true,rise:1,front:0,tint:[.72,.7,.72],kind:'desk'});for(let i=0;i<4;i++){const[x,y,h]=this.spot(i);thing({x,y,h,cell:C.sheet,s:1.25,front:0,tint:[.8,.78,.76],kind:'sheet',i,move:(q,dt)=>{if(!Q.S||q.held)return;drift(this,q,x,y,h,i,.45);warm(q,q.cell===C.black?[.74,.72,.78]:[1.1,1.06,.98],near(dt,3));}});}wares([[-2.05,C.mail,2.4,4.9],[2.05,C.sink,2.5,4.9],[-2.8,C.bike,2,4.8],[2.75,C.shelf,2.2,4.8]],[.78,.77,.84]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'bar'))if(!gone(s)&&!s.loose){const p=this.over(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(of(strands,'bar').filter(s=>!gone(s)).length/4+.06);},
  ready(){for(let i=0;i<this.shut[Q.S.stage];i++)this.seal(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.8,2);for(let i=0;i<2;i++)on1(.7+i*.6,()=>{this.seal(i);noise(.11,.45,500,180);});on1(sn-.5,()=>{for(const q of of(things,'leaf'))glint(q.x,1.4,q.y,4);clank(1.1);});},
  snap(){const e=Q.S.e;for(const s of of(strands,'bar'))pluck(s,.16);glint(e.x,1.7,e.y,8,.24);spray(e.x,.3,e.y,Q.S.D.C.blot,low()?4:10,4.8,{s:.24});clank(1.4);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.4,()=>{this.seal(n+1);noise(.13,.5,500,160);const q=row(things,'sheet').find(v=>v.i===n+1);if(q)glint(q.x,q.h,q.y,4);});spray(e.x,.3,e.y,Q.S.D.C.blot,10,4.6,{s:.24});rumble(1,1.2);},
  dead(){const{C,K}=Q.S.D;
   /* 덮은 줄이 하나씩 벗겨지고 글씨가 드러난다 */row(strands,'bar').forEach((s,n)=>on1(.35+n*.38,()=>{s.loose=true;const q=row(things,'sheet').find(v=>v.i===s.i);cut(s,.3,.7);if(q){q.cell=C.sheet;glint(q.x,q.h,q.y,6,.24);}chime(2+n*2,.7);}));on1(1.7,()=>{Q.S.dieTo=1;});
   /* 네 장이 책상 위에 한데 모인다 */on1(2.15,()=>{const[u,v]=around(0,4.7);row(things,'sheet').forEach((q,n)=>{q.held=true;const t0=Q.S.t+n*.16,x=q.x,y=q.y,h=q.h;q.move=(o,dt)=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/1));o.x=mix(x,u+.04*n,k);o.y=mix(y,v+.04*n,k);o.h=mix(h,1.95+.05*n,k)+Math.sin(k*Math.PI)*.5;o.rot=(1-k)*o.rot+k*(n-1.5)*.13;warm(o,[1.3,1.24,1.08],near(dt,2));};});whoosh(.7);});
   /* 책상 등이 켜진다 */on1(3.35,()=>{Q.S.goTo=1;const q=of(things,'desk')[0];if(q){q.move=(o,dt)=>warm(o,[1.2,1.12,.98],near(dt,3));const[x,y]=[q.x,q.y];strand({p:[2.9,2.2,1.4,.6].map(h=>V(x+.1,h,y+.1)),row:K.beam,w:.3,w1:1.6,rep:.0001,sway:0,speed:3,a:.34,add:.6,front:0,kind:'beam'});foot(x+.4,y+.4,{w:.9});}chime(8,.9);});}},

 /* 파란불 집행체: 세 단계로 조여 오는 순환의 고리 */
 murder03:{
  wide:[4.1,3.6,3.1],N:6,
  /* 도로 여섯 토막이 한 바퀴를 이룬다. 앞은 낮고 뒤는 높다 */
  seg(i){const e=Q.S.e;return hoop(e.x,e.y,this.r,this.turnA+i*TAU/this.N,TAU/this.N*1.02,this.low,this.high);},
  on_(a){const p=hoop(Q.S.e.x,Q.S.e.y,this.r,a,.02,this.low,this.high);return p[0];},
  node(i){return this.on_(this.turnA*.0+[2.36,.27,4.45][i]+.05*Math.sin(this.beat+i));},
  link(i){const q=row(things,'node').find(v=>v.i===i),e=Q.S.e;if(!q)return null;const t=.12*Math.sin(this.beat*2.4+i*2);return slack(V(q.x,q.h,q.y),V(e.x,1.9,e.y),.35,t);},
  /* R4511: 되감는 연결선은 집행체의 것. 앞서 같은 옥상을 쓰는 옥상 인과보관인 때는 도로의 고리와 신호뿐 */early(){return Q.S.e?.nativeId===Q.S.D.also;},
  tie(i,o={}){if(of(strands,'link').some(s=>s.i===i&&!gone(s)))return;const p=this.link(i),q=row(things,'node').find(v=>v.i===i);if(!p)return;q.on=true;q.cell=Q.S.D.C.blue;glint(q.x,q.h,q.y,5);chime(3+2*i,.7);return strand({p,row:Q.S.D.K.link,w:.2,rep:.3,flow:1.8,sway:0,speed:2.8,a:.95,add:.2,kind:'link',i,...o});},
  set(){this.beat=0;this.turnA=0;this.r=this.rTo=4.7;this.low=.25;this.high=3;this.speed=.12;const{C,K}=Q.S.D;for(let i=0;i<this.N;i++)strand({p:this.seg(i),row:K.road,w:.62,rep:.24,grow:1,sway:0,front:0,a:.95,kind:'road',i});for(let i=0;i<3;i++){const p=this.node(i);thing({x:p[0],h:p[1]+.5,y:p[2],cell:C.red,s:1.15,front:0,tint:[.9,.9,.95],kind:'node',i,move:q=>{if(!Q.S||q.off)return;const w=this.node(i);q.x=w[0];q.h=w[1]+.5;q.y=w[2];q.rot=.05*Math.sin(this.beat*1.4+i);}});}
   /* 고리를 끝없이 도는 차 한 대 */const c=this.on_(1.2);thing({x:c[0],h:c[1]+.35,y:c[2],cell:C.car,s:1.35,front:0,tint:[.95,.97,1.05],kind:'car',move:(q,dt)=>{if(!Q.S||q.held)return;this.ride=(this.ride??1.2)+dt*(Q.S.mode==='sleep'?.35:.75+.2*Q.S.stage);const a=this.ride,w=this.on_(a),z=this.on_(a+.06);q.x=w[0];q.h=w[1]+.35;q.y=w[2];q.flip=(z[0]-w[0])-(z[2]-w[2])<0?-1:1;}});this.ride=1.2;
   /* 네 사람의 기록. 끝까지 하나도 베지 않는다 */for(let i=0;i<4;i++){const a=[-.66,-.22,.22,.66][i],[x,y]=around(a,5.2),h=1.35+(i%3?.25:0);thing({x,y,h,cell:C.name,s:.95,front:0,tint:[.72,.76,.86],kind:'name',i,move:(q,dt)=>{if(!Q.S||q.held)return;drift(this,q,x,y,h,i,.35);}});}
   wares([[-1.35,C.shed,3.5,5.5],[1.4,C.tank,3.2,5.4],[-2.2,C.laundry,2.7,5],[2.2,C.vent,1.7,4.8],[2.85,C.umbrella,1.1,4.4]],[.72,.78,.86]);for(let i=0;i<3;i++){const[x,y]=around((i-1)*1.5,4.4);strand({p:[V(x-1.6,.35,y+1.6),V(x-.5,.55,y+.5),V(x+.5,.3,y-.5),V(x+1.6,.5,y-1.6)],row:K.mist,w:1.1,rep:.12,grow:1,flow:.12,sway:.05,a:.5,front:0,kind:'mist',i});}Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;this.turnA+=dt*this.speed;/* R4512 싸우는 동안 남은 연결선만큼, 이음매에서는 고리가 밝아진다 */if(Q.S.mode==='fight'&&!this.early()&&Q.S.ring4512!==undefined){for(let i=0;i<3;i++){const s=of(strands,'link').find(s=>s.i===i&&!gone(s));if(i<Q.S.ring4512){if(!s)this.tie(i);}else if(s){const m=Q.bez(s.p,.5),q=row(things,'node').find(v=>v.i===i);glint(m[0],m[1],m[2],7,.26);s.kind='r4512-cut';cut(s,.5,.7);if(q)q.cell=Q.S.D.C.red;}}for(const s of of(strands,'road'))if(!gone(s))s.add=(s.add||0)+((Q.S.seam4512?.75:0)-(s.add||0))*near(dt,12);}this.r+=(this.rTo-this.r)*near(dt,2.6);for(const s of of(strands,'road'))if(!gone(s)&&!s.loose)lay(s,this.seg(s.i));for(const s of of(strands,'link'))if(!gone(s)){const p=this.link(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(of(strands,'link').filter(s=>!gone(s)).length/3+.08);},
  ready(){const n=Q.S.stage;this.r=this.rTo=this.wide[n];this.speed=.35+.15*n;if(!this.early())for(let i=0;i<=n;i++)this.tie(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;this.speed=.35;rumble(1,2.2);on1(.5,()=>{for(const s of of(strands,'road'))pluck(s,.12);noise(.1,1.2,240,700,'bandpass');});on1(sn-1,()=>{this.rTo=this.wide[0];});if(!this.early())on1(sn-.45,()=>this.tie(0));},
  snap(){const e=Q.S.e;for(const s of of(strands,'road'))pluck(s,.14);glint(e.x,1.9,e.y,11,.25);spray(e.x,.3,e.y,Q.S.D.C.grit,low()?4:10,5,{s:.24});clank(1.4);thump(1.2);},
  turn(n){const e=Q.S.e;on1(.3,()=>{this.rTo=this.wide[n];this.speed=.35+.15*n;clank(1.5);shake(.3);for(const s of of(strands,'road'))pluck(s,.12);});if(!this.early())on1(.75,()=>this.tie(n));spray(e.x,.3,e.y,Q.S.D.C.grit,9,4.6,{s:.24});rumble(1.2,1.4);},
  dead(){const{C}=Q.S.D;if(this.early()){on1(.6,()=>{Q.S.dieTo=1;const e=Q.S.e;glint(e.x,1.2,e.y,9,.26);spray(e.x,.8,e.y,C.grit,low()?4:9,4,{s:.24});clank(1.2);chime(1,.7);});for(const s of of(strands,'road'))pluck(s,.1);return;}
   /* 되감는 연결선만 하나씩 끊는다. 신호가 붉은불로 돌아선다 */row(strands,'link').forEach((s,n)=>on1(.4+n*.45,()=>{const m=Q.bez(s.p,.5),q=row(things,'node').find(v=>v.i===s.i);glint(m[0],m[1],m[2],7,.26);cut(s,.5,.7);clank(1.2);chime(6-2*n,.8);this.speed*=.45;if(q)q.cell=C.red;}));
   /* 차가 멎고 고리가 앞쪽부터 열려 가라앉는다 */on1(1.75,()=>{Q.S.dieTo=1;this.speed=0;const q=of(things,'car')[0];if(q){q.held=true;q.move=null;leave(q,1);q.out=.9;}});row(strands,'road').forEach((s,n)=>on1(1.95+n*.16,()=>{s.loose=true;s.vib=.1;fade(s,.8);const m=Q.bez(s.p,.5);spray(m[0],m[1],m[2],C.grit,low()?1:2,2.2,{s:.2});thump(.35);}));row(things,'node').forEach((q,n)=>on1(2.3+n*.2,()=>{q.off=true;q.move=null;q.g=3;q.vh=.6;q.spin=n%2?1.6:-1.6;leave(q,.9);q.out=.5;}));
   /* 안개가 걷히고 옥상 바닥이 드러난다. 네 장의 기록은 그대로 남아 밝아진다 */on1(2.9,()=>{Q.S.goTo=1;for(const s of of(strands,'mist'))fade(s,1.2);row(things,'name').forEach((q,n)=>on1(n*.18,()=>{glint(q.x,q.h,q.y,3);chime(4+n,.6);q.held=true;q.move=(o,dt)=>{warm(o,[1.25,1.22,1.12],near(dt,2.5));o.rot*=1-near(dt,2);};}));});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 비 그친 횡단보도: 젖은 아스팔트와 흰 줄, 고인 물에 파란불이 비친다(uLit). uGo = 내려앉은 종이에서 먹이 번진다 */
 crosswalk:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.4),g=fb(p*9.),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.5);vec3 c=mix(vec3(.05,.056,.07),vec3(.15,.16,.19),g*.6+n*.35);vec4 o=vec4(c,in1*.87);float st=abs(fract(q.x*.62)-.5),band=smoothstep(2.5,2.42,abs(q.y+.2)),w=smoothstep(.27,.24,st)*band*(.55+.45*smoothstep(.32,.5,fb(p*4.+3.)));o=over(o,vec3(.7,.75,.8),w*in1*.82);float ln=smoothstep(.07,.04,abs(abs(q.y+.2)-3.05));o=over(o,vec3(.66,.7,.76),ln*in1*.6);
 float pd=smoothstep(.54,.62,fb(p*.9+vec2(4.,1.))),rp=.5+.5*sin(length(p-vec2(1.,.6))*9.-uT*2.4),ax=exp(-abs(abs(q.x)-2.4)*1.3)*smoothstep(-3.,4.,q.y);o=over(o,vec3(.07,.1,.15),pd*in1*.75);o=over(o,vec3(.36,.86,.9),pd*in1*uLit*(1.-uDie*.35)*(.16+.55*ax+.1*rp));o=over(o,vec3(.36,.86,.9),in1*uLit*ax*.16);o=over(o,vec3(1.,.9,.72),smoothstep(1.1,.0,abs(q.y-q.x*.24+.2))*smoothstep(-2.5,4.,q.x)*uLit*(1.-uDie)*in1*(.12+.05*uStage));
 if(uGo>0.){float k=0.;for(int i=0;i<6;i++){float t=float(i)*1.047+.4;vec2 z=q-vec2(cos(t),sin(t))*(1.5+1.1*h1(vec2(float(i),2.)));k=max(k,smoothstep(uGo*1.5,uGo*.5,length(z)+fb(z*2.4+uT*.05)*.9));}o=over(o,vec3(.02,.024,.045),k*in1*.8);}return o;}`,
 /* 불탄 호텔 로비: 마름모 무늬 융단이 가장자리부터 그을렸다. 화면 빛이 줄무늬로 훑는다(uLit). uGo = 비상등의 초록 길 */
 burntlobby:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.6),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec2 g=vec2(q.x+q.y,q.x-q.y)*.72,f=abs(fract(g)-.5),id=floor(g);float e=max(f.x,f.y),chk=mod(id.x+id.y,2.);vec3 c=mix(vec3(.2,.08,.09),vec3(.29,.12,.115),chk*.6+n*.4);c=mix(c,vec3(.56,.42,.22),smoothstep(.03,.015,abs(e-.38))*.75);c=mix(c,vec3(.5,.36,.2),smoothstep(.1,.08,f.x+f.y)*.7);float ch=smoothstep(.42,.62,fb(p*.8+vec2(7.,3.))+d*.045);c=mix(c,vec3(.035,.032,.038)*(1.+n),ch*.92);vec4 o=vec4(c,in1*.87);o=over(o,vec3(.62,.2,.06),smoothstep(.05,.0,abs(ch-.5))*in1*.22*(.6+.4*sin(uT*1.4+n*9.)));
 float sc=.5+.5*sin(q.y*26.-uT*5.),bar=smoothstep(.9,.0,abs(fract(q.y*.12-uT*.13)-.5)*8.);o=over(o,vec3(.36,.72,.8),in1*uLit*(1.-uDie)*(.05+.07*sc+.2*bar)*smoothstep(6.4,2.,d));o=over(o,vec3(.6,.9,.95),smoothstep(.05,.0,abs(d-3.3))*step(.35,fract(a*5.09+uT*.12))*in1*uLit*(1.-uDie)*.6);
 if(uGo>0.){float w=smoothstep(.62,.3,abs(q.x))*smoothstep(-1.4,-.2,q.y),fr=smoothstep(uGo*7.-1.4,uGo*7.-2.4,q.y);o=over(o,vec3(.3,.86,.56),w*fr*in1*(.34+.2*step(.5,fract(q.y*1.1-uT*.7))));}return o;}`,
 /* 장부의 바닥: 누런 장판에 글줄이 줄지어 있고, 검은 줄이 하나씩 덮는다(uLit). uGo = 줄이 걷히고 등불이 든다 */
 ledger:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4);vec2 g=q*vec2(.42,.42),f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.23,.19,.135),vec3(.36,.305,.215),n*.7+h1(floor(g))*.3);vec4 o=vec4(c,in1*.86);o=over(o,vec3(.1,.08,.06),smoothstep(.02,.0,min(f.x,f.y))*in1*.8);
 float v=q.y*1.55,ro=floor(v),fv=fract(v)-.5,L=3.9+1.1*h1(vec2(ro,3.)),x=q.x*3.1+h1(vec2(ro,8.))*5.,wd=step(.24,h1(vec2(floor(x),ro)));float ink=smoothstep(.16,.09,abs(fv+.13*sin(q.x*17.+ro*2.)*step(.2,fract(x))))*wd*step(abs(q.x),L);o=over(o,vec3(.075,.06,.07),ink*in1*.62);
 float on=step(h1(vec2(ro,5.)),uLit*.92)*(1.-uGo),ex=smoothstep(L+.2,L,abs(q.x+.25*sin(ro*3.)))*smoothstep(.4,.33,abs(fv+(fb(vec2(q.x*2.,ro))-.5)*.12));o=over(o,vec3(.022,.02,.03),ex*on*in1*.93);o=over(o,vec3(.34,.26,.44),smoothstep(.05,.0,abs(d-1.9-.1*sin(a*5.+uT)))*uLit*(1.-uDie)*in1*.5);
 if(uGo>0.){float l=smoothstep(5.2,.4,length(q-vec2(0.,3.4)))*uGo;o=over(o,vec3(1.,.82,.52),l*in1*(.3+.1*n));}return o;}`,
 /* 초록 방수 바닥의 옥상: 고리로 이어진 도로가 바닥에 겹쳐 비친다(uLit). 안개가 덮고 있다가 uGo 에 걷힌다 */
 rooftop:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4);vec2 g=vec2(q.x+q.y,q.x-q.y)*.3,f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.075,.16,.135),vec3(.15,.27,.215),n*.65+fb(p*6.)*.35);c=mix(c,vec3(.2,.215,.22),smoothstep(.6,.68,fb(p*1.1+9.))*.85);vec4 o=vec4(c,in1*.87);o=over(o,vec3(.03,.05,.05),smoothstep(.018,.0,min(f.x,f.y))*in1*.85);
 float R=4.2-.5*uStage,rd=smoothstep(.55,.5,abs(d-R)),k=(1.-uGo);o=over(o,vec3(.045,.05,.068),rd*in1*k*(.25+.6*uLit));o=over(o,vec3(.85,.9,.95),smoothstep(.05,.02,abs(abs(d-R)-.44))*in1*k*uLit*.75);o=over(o,vec3(.95,.78,.32),smoothstep(.045,.015,abs(d-R))*step(.5,fract(a*3.5-uT*.35))*in1*k*uLit*.85);
 for(int i=0;i<3;i++){float t=float(i)*2.094+.52,on=step(float(i),uStage+.5)*uLit;vec2 z=vec2(sin(t),cos(t))*R;o=over(o,mix(vec3(.9,.24,.2),vec3(.4,.95,.95),1.-uDie),smoothstep(.9,.1,length(q-z))*on*in1*k*.7);}
 float m=fb(p*.7+vec2(uT*.05,-uT*.03)),fg=smoothstep(.36,.7,m+.12*smoothstep(1.,5.,d))*(1.-uGo);o=over(o,vec3(.3,.36,.42),fg*in1*.6);if(uGo>0.)o=over(o,vec3(.75,.88,.95),smoothstep(5.,1.,length(q-vec2(0.,1.5)))*uGo*.16*in1);return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 murder01:[{id:'mb-murder01',name:'파란불',K:{blue:0,skid:1,beam:2,dusk:3},C:{car:0,signal:1,umbrella:2,page:3,stop:4,pole:5,fence:6,cones:7,wet:8,spark:9,drop:10,glass:11},tint:[.03,.042,.06],ground:'crosswalk',seat:SEAT,dead:5.8,tall:.9,far:.88},[.45,.92,.95]],
 murder02:[{id:'mb-murder02',name:'비어 있는 화면',K:{tape:0,smoke:1,beam:2,exit:3},C:{watch:0,desk:1,sign:2,screen:3,void:4,panel:5,alarm:6,key:7,record:8,spark:9,debris:10,grit:11},tint:[.032,.04,.05],ground:'burntlobby',seat:SEAT,dead:5.7,tall:.9,far:.88},[.5,.88,.95]],
 murder04:[{id:'murder04-mid',name:'덮인 진술',K:{bar:0,pen:1,beam:2,dark:3},C:{door:0,desk:1,sheet:2,black:3,sink:4,mail:5,shelf:6,bike:7,pole:8,spark:9,blot:10,grit:11},tint:[.045,.038,.05],ground:'ledger',seat:SEAT,dead:5.7,tall:.9,far:.88},[.72,.6,.85]],
 murder03:[{id:'blue-executor',also:'mb-murder03',name:'순환의 고리',K:{road:0,link:1,beam:2,mist:3},C:{car:0,red:1,blue:2,shed:3,tank:4,laundry:5,umbrella:6,name:7,vent:8,spark:9,drop:10,grit:11},tint:[.028,.042,.055],ground:'rooftop',seat:SEAT,dead:5.8,tall:1.1,far:.86},[.45,.92,.95]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2963/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2963__=Object.freeze({revision:'R2963',zones:Object.keys(SCENES)});
})();
