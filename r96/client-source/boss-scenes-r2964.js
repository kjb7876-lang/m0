/* R2964 8부 앞 다섯 보스의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956·R2961 것을 쓰고 방만 더한다.
 *  하나로 묶인 악몽: 잠든 신도 넷의 칩에서 신경이 뻗어 큰 매듭으로 모인다. 한 사람의 악몽이 옆 사람에게 이어지다가 끝내 맨 처음으로 되돌아온다. 끝에는 바깥 회로부터 끊기고 칩이 떨어진다
 *  교주가 기다리는 전쟁: 배양된 거대한 몸으로 이름들이 빨려 들고, 닿은 이름표부터 지워진다. 끝에는 관이 끊기고 빈 이름표만 가지런히 내려앉는다. 지워진 이름은 돌아오지 않는다
 *  돌아오는 현실의 기억: 서로 다른 하늘의 두 창문과 이음새 난 벽. 기억 조각이 뒤바뀐 차례로 이어져 돈다. 끝에는 제 차례로 늘어서고, 찾지 못한 한 자리는 비워 둔다
 *  처음 세웠던 목표: 작전판 앞, 붙잡힌 넷에게서 합일 회로가 뻗는다. 끝에는 세운 순서대로 먼저 회로가 끊기고, 다음으로 푸른 줄이 한 사람씩 찾아간다
 *  사몽의 문턱: 겹겹의 질서의 방벽이 회로를 지킨다. 끝에는 앞에서부터 정면으로 뚫리고, 회로가 끊기고, 마지막 코어로 가는 문에 빛이 든다
 * 15세에 맞춰 잠든 사람은 다치지 않는다. 칩만 떨어진다.
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2964/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit;if(!F?.add||!F.kit||!U||!M)return;const Q=F.kit,{row,leave,drop}=U,{lay,near,wares,glint,gone,warm,fade,slack}=M,{V,clamp,mix,ease,TAU,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const find=(k,i)=>of(things,k).find(q=>q.i===i),live=k=>of(strands,k).filter(s=>!gone(s)).length;
/* 불빛이 드는 물건: on 이면 밝고 아니면 어둡다 */const lamp=(on,off,k=4)=>(q,dt)=>{if(Q.S)warm(q,q.on?on:off,near(dt,k));};

const ACTS={
 /* 하나로 묶인 악몽 */
 cult01:{
  ON:[2,3,4],LOOP:[1,2,4],at:[-1.32,-.66,.66,1.32],
  knot(){const q=of(things,'knot')[0];return q?V(q.x+.05,2.5+.06*Math.sin(this.beat*1.6),q.y+.05):V(...[around(0,4.6)[0],2.5,around(0,4.6)[1]]);},
  head(i){const q=find('chip',i);return q?V(q.x,q.h,q.y):null;},
  /* 신경: 칩에서 매듭을 스쳐 보스에게 */
  path(i){const a=this.head(i),k=this.knot(),e=Q.S.e;if(!a)return null;const t=.1*Math.sin(this.beat*2+i*1.7);return[a,V(mix(a[0],k[0],.62),k[1]+.35+t,mix(a[2],k[2],.62)),V(mix(k[0],e.x,.35)+t,k[1]+.1,mix(k[2],e.y,.35)-t),V(e.x,1.85,e.y)];},
  nerve(i,o={}){const p=this.path(i);if(!p)return;const q=find('chip',i);if(q)q.on=true;glint(p[0][0],p[0][1],p[0][2],4);chime(2+i,.5);/* 검은 신경이 검은 방에 묻히지 않게 붉은 심지를 함께 뻗는다 */const s=strand({p,row:Q.S.D.K.nerve,w:.34,w1:.42,rep:.3,flow:.9,sway:0,speed:2.6,kind:'nerve',i,...o});strand({p:p.map(v=>[...v]),row:Q.S.D.K.circuit,w:.15,w1:.2,rep:.3,flow:1.6,sway:0,speed:2.6,a:.85,add:.35,kind:'core',i,...o});return s;},
  /* 악몽의 고리: 옆 사람에게로, 마지막은 맨 처음으로 */
  hop(i){const a=this.head(i),b=this.head((i+1)%4);if(!a||!b)return null;return i===3?[a,V(mix(a[0],b[0],.3),4.3,mix(a[2],b[2],.3)),V(mix(a[0],b[0],.7),4.3,mix(a[2],b[2],.7)),b]:slack(a,b,-1.05,.05*Math.sin(this.beat*2.2+i));},
  link(i,o={}){const p=this.hop(i);return p&&strand({p,row:Q.S.D.K.circuit,w:.17,rep:.32,flow:2.2,sway:0,speed:2.6,a:.95,add:.2,kind:'loop',i,...o});},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,4.9);thing({x,y,cell:C.knot,s:4.3,base:true,rise:1,front:0,tint:[.7,.62,.7],kind:'knot',move:(q,dt)=>{if(!Q.S)return;const p=.92+.12*Math.sin(this.beat*2.4);warm(q,q.off?[.42,.4,.48]:[p*(.8+.12*live('nerve')),p*.86,p*.9],near(dt,4));}});
   this.at.forEach((a,i)=>{const[u,v]=free(a,i%3?4.4:4.1);thing({x:u,y:v,cell:C.sleeper,s:2.5,base:true,rise:1,flip:a>0,front:0,tint:[.74,.74,.84],kind:'sleeper',i,move:lamp([1.2,1.14,1],[.74,.74,.84],2.4)});const s=a>0?-1:1;thing({x:u+.42*s*Math.SQRT1_2,y:v-.42*s*Math.SQRT1_2,h:1.95,cell:C.chip,s:.56,front:0,tint:[.5,.46,.52],kind:'chip',i,move:(q,dt)=>{if(!Q.S||q.off)return;warm(q,q.on?[1.25+.2*Math.sin(this.beat*3+i),1.05,1.05]:[.5,.46,.52],near(dt,5));q.h=1.95+.05*Math.sin(this.beat*1.7+i);}});});
   wares([[-.42,C.spire,3.5,5.6],[.42,C.spire,3.3,5.6],[-1.95,C.rack,2.8,4.9],[1.95,C.loom,2.7,4.9],[-2.6,C.bundle,1.7,4.7]],[.74,.72,.82]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const k of['nerve','core'])for(const s of of(strands,k))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}for(const s of of(strands,'loop'))if(!gone(s)){const p=this.hop(s.i);if(p)lay(s,p);}Q.S.litTo=clamp((live('nerve')+live('loop'))/8+.06);},
  ready(){const n=Q.S.stage;for(let i=0;i<this.ON[n];i++)this.nerve(i,{grow:1});for(let i=0;i<this.LOOP[n];i++)this.link(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.9,2.1);for(let i=0;i<2;i++)on1(.5+i*.55,()=>this.nerve(i));on1(sn-.75,()=>{this.link(0);noise(.09,.7,900,2400,'bandpass');});},
  snap(){const e=Q.S.e;for(const s of[...of(strands,'nerve'),...of(strands,'loop')])pluck(s,.14);glint(e.x,1.8,e.y,10,.24);spray(e.x,.3,e.y,Q.S.D.C.bit,low()?4:10,4.9,{s:.24});clank(1.3);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.nerve(n+1);noise(.12,.6,500,1600,'bandpass');});for(let i=this.LOOP[n-1];i<this.LOOP[n];i++)on1(.75+(i-this.LOOP[n-1])*.4,()=>{this.link(i);if(i===3){/* 고리가 닫힌다 */chime(1,1);shake(.3);}});spray(e.x,.3,e.y,Q.S.D.C.bit,9,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 가장 바깥쪽 회로부터 하나씩 끊는다 */row(strands,'loop').reverse().forEach((s,n)=>on1(.3+n*.24,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],6,.24);cut(s,.5,.7);clank(.9);}));
   /* 다음으로 신경이 끊기고 칩이 떨어진다. 잠든 사람은 그대로다 */row(strands,'nerve').forEach((s,n)=>on1(1.4+n*.3,()=>{const q=find('chip',s.i),b=find('sleeper',s.i);cut(s,.18,.7);for(const c of of(strands,'core'))if(c.i===s.i)fade(c,.3);if(q){q.off=true;let v=1.6,rest=false;q.move=(o,dt)=>{if(rest)return;v-=10*dt;o.h+=v*dt;o.rot+=5*dt*(n%2?1:-1);if(o.h<.12){o.h=.12;o.rot=n%2?1.2:-1.4;rest=true;o.tint=[.55,.5,.55];spray(o.x,.15,o.y,C.grit,low()?1:3,3,{s:.2});clank(.5);chime(2+n,.7);}};}if(b){b.on=true;glint(b.x,1.4,b.y,5);}}));on1(1.7,()=>{Q.S.dieTo=1;});
   /* 매듭이 빛을 잃고 풀려 내려앉는다 */on1(2.75,()=>{const q=of(things,'knot')[0];if(q){q.off=true;q.riseTo=.55;q.speed=.9;spray(q.x,1.8,q.y,C.bit,low()?4:9,3.4,{s:.24});}thump(1);});on1(3,()=>{Q.S.goTo=1;chime(8,.8);});}},

 /* 교주가 기다리는 전쟁 */
 cult02:{
  ON:[2,4,6],
  place(i){const a=(i%2?1:-1)*(.36+.44*(i>>1));return[...around(a,3.9+.25*(i>>1)),2.2+.42*(i%3===2?1:i>>1&1)];},
  path(i){const q=find('plate',i),e=Q.S.e;return q?slack(V(q.x,q.h-.1,q.y),V(e.x,1.95,e.y),.45,.1*Math.sin(this.beat*2.1+i)):null;},
  /* 관이 닿은 이름은 지워진다 */
  drain(i,o={}){const p=this.path(i);if(!p)return;const q=find('plate',i);on1(o.grow?0:Q.S.t+.4,()=>{if(q&&q.cell!==Q.S.D.C.blank){q.cell=Q.S.D.C.blank;spray(q.x,q.h,q.y,Q.S.D.C.spark,low()?2:5,2.6,{s:.2,add:.5,flat:.6});noise(.07,.35,4200,1200);}});return strand({p,row:Q.S.D.K.cable,w:.24,w1:.34,rep:.3,flow:1.5,sway:0,speed:2.8,kind:'cable',i,...o});},
  limb(i){const s=i?1:-1,[x,y]=around(s*.5,4.7),e=Q.S.e;return[V(x,.7,y),V(mix(x,e.x,.3),1.7+.1*Math.sin(this.beat*2.6+i),mix(y,e.y,.3)),V(mix(x,e.x,.7),1.9,mix(y,e.y,.7)),V(e.x,1.2,e.y)];},
  set(){this.beat=0;const{C,K}=Q.S.D,[x,y]=around(0,4.7);thing({x,y,cell:C.arm,s:4.6,base:true,rise:1,front:0,tint:[.86,.8,.84],kind:'arm',move:(q,dt)=>{if(!Q.S||q.off)return;q.rot=.035*Math.sin(this.beat*1.1);warm(q,[.95+.08*Math.sin(this.beat*2.6),.88,.9],near(dt,4));}});
   for(let i=0;i<6;i++){const[u,v,h]=this.place(i);thing({x:u,y:v,h,cell:C.plate,s:1.05,front:0,tint:[.95,.92,.9],kind:'plate',i,move:(q,dt)=>{if(!Q.S||q.held)return;q.h=h+.09*Math.sin(this.beat*1.3+i*1.4);q.rot=.07*Math.sin(this.beat*.9+i);warm(q,q.cell===C.blank?[.72,.7,.8]:[1.1,1.04,.96],near(dt,3));}});}
   wares([[-1.02,C.tank,3.1,5.3],[1.02,C.tank,3.1,5.3],[-1.72,C.pump,2.5,4.9],[1.72,C.flesh,2.2,4.8],[2.45,C.board,2.8,4.9],[-2.45,C.cart,1.6,4.6]],[.78,.75,.82]);for(let i=0;i<2;i++)strand({p:this.limb(i),row:K.vein,w:.3,rep:.24,grow:1,flow:1.1,sway:0,front:0,a:.92,kind:'vein',i});Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'cable'))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}for(const s of of(strands,'vein'))if(!gone(s))lay(s,this.limb(s.i));Q.S.litTo=clamp(live('cable')/6+.06);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.drain(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(1,2.2);on1(.45,()=>{for(const s of of(strands,'vein'))pluck(s,.14);thump(.8);});for(let i=0;i<2;i++)on1(1+i*.5,()=>this.drain(i));},
  snap(){const e=Q.S.e;for(const s of[...of(strands,'cable'),...of(strands,'vein')])pluck(s,.16);glint(e.x,1.8,e.y,8,.24);spray(e.x,.3,e.y,Q.S.D.C.drop,low()?4:10,4.8,{s:.24});thump(1.4);rumble(1.2,.9);},
  turn(n){const e=Q.S.e;for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.35+(i-this.ON[n-1])*.4,()=>this.drain(i));spray(e.x,.3,e.y,Q.S.D.C.drop,10,4.6,{s:.24});rumble(1.2,1.3);on1(.3,()=>thump(1.2));},
  dead(){const{C}=Q.S.D;
   row(strands,'cable').forEach((s,n)=>on1(.3+n*.22,()=>{const m=Q.bez(s.p,.6);glint(m[0],m[1],m[2],5,.22);cut(s,.6,.7);clank(.8);}));on1(1.5,()=>{Q.S.dieTo=1;for(const s of of(strands,'vein'))fade(s,.8);});
   /* 매달린 팔이 힘을 잃는다 */on1(1.75,()=>{const q=of(things,'arm')[0];if(q){q.off=true;const t0=Q.S.t;q.move=(v,dt)=>{if(!Q.S)return;const t=Q.S.t-t0;v.rot=.22*Math.exp(-t*1.5)*Math.sin(t*4.4);warm(v,[.5,.48,.55],near(dt,2));};}thump(1.1);noise(.12,.8,500,140);});
   /* 빈 이름표가 가지런히 내려앉는다. 다시 적히지 않는다 */on1(2.3,()=>{row(things,'plate').forEach((q,n)=>{q.held=true;const t0=Q.S.t+n*.13,x=q.x,y=q.y,h=q.h,[u,v]=around((n-2.5)*.3,2.75);q.move=(o,dt)=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/1.05));o.x=mix(x,u,k);o.y=mix(y,v,k);o.h=mix(h,.42,k)+Math.sin(k*Math.PI)*.3;o.rot*=1-near(dt,4);warm(o,[.95,.93,1.02],near(dt,2));if(k>=1&&!o.set){o.set=true;chime(1+n*.5,.35);spray(o.x,.1,o.y,C.grit,1,1.4,{s:.14});}};});});on1(3.5,()=>{Q.S.goTo=1;});}},

 /* 돌아오는 현실의 기억 */
 cult05:{
  ON:[5,6,7],/* 국면마다 다르게 뒤섞인 차례 */WRONG:[[3,0,4,1,2],[5,2,0,4,1,3],[2,6,4,0,3,5,1]],
  orbit(i){const e=Q.S.e,a=i/7*TAU+this.beat*.26,r=2.9+.35*(i%2)+.12*Math.sin(this.beat*1.2+i);return[e.x+Math.cos(a)*r,1.85+.75*(i%2)+.2*Math.sin(this.beat*1.5+i*1.7),e.y+Math.sin(a)*r];},
  shard(i,o={}){const[x,h,y]=this.orbit(i),C=Q.S.D.C;return thing({x,y,h,cell:C[['meet','dusk','night_','sword_'][i%4]],s:.98,in:.35,flip:i>3,tint:[.9,.9,1],kind:'shard',i,move:(q,dt)=>{if(!Q.S||q.held)return;const[a,b,c]=this.orbit(i),k=near(dt,5);q.x+=(a-q.x)*k;q.h+=(b-q.h)*k;q.y+=(c-q.y)*k;q.rot=.2*Math.sin(this.beat*1.3+i*2);warm(q,[1.05+.1*Math.sin(this.beat*2+i),1.05,1.12],near(dt,3));},...o});},
  /* 뒤바뀐 차례로 조각을 잇는 실 */
  order(){return this.WRONG[this.n-5]||[];},
  join(i){const L=this.order(),a=find('shard',L[i]),b=find('shard',L[i+1]);return a&&b?slack(V(a.x,a.h,a.y),V(b.x,b.h,b.y),-.35,.06*Math.sin(this.beat*2+i)):null;},
  sew(o={}){for(const s of of(strands,'thread'))if(!gone(s))fade(s,.35);for(let i=0;i<this.n-1;i++){const p=this.join(i);if(p)strand({p,row:Q.S.D.K.thread,w:.1,rep:.36,flow:1.2,sway:0,speed:2.6,a:.85,add:.25,kind:'thread',i,...o});}},
  set(){this.beat=0;this.n=0;const{C,K}=Q.S.D,[x,y]=around(0,5.2);thing({x,y,cell:C.wall,s:4.7,base:true,rise:1,front:0,tint:[.82,.8,.84],kind:'wall'});for(const s of[-1,1]){const[u,v]=free(s*.74,4.7);thing({x:u,y:v,cell:s<0?C.day:C.night,s:3.2,base:true,rise:1,front:0,tint:[.8,.8,.86],kind:'window',i:(s+1)/2,move:lamp([1.22,1.18,1.12],[.8,.8,.86],2.4)});}const[a,b]=free(-1.45,4.5);thing({x:a,y:b,cell:C.sword,s:2,base:true,rise:1,front:0,tint:[.76,.76,.86],kind:'rest',move:lamp([1.4,1.4,1.45],[.76,.76,.86],3)});wares([[1.45,C.council,2.7,4.8]],[.76,.76,.85]);
   strand({p:[-1.9,-.65,.65,1.9].map(k=>{const[u,v]=around(k*.62,3.6);return V(u,.05,v);}),row:K.seam,w:.5,rep:.2,grow:.01,to:.01,sway:0,speed:1.4,front:0,a:.9,kind:'seam'});Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'thread'))if(!gone(s)){const p=this.join(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(this.n/7);},
  ready(){this.n=this.ON[Q.S.stage];for(let i=0;i<this.n;i++)this.shard(i,{in:0});this.sew({grow:1});const s=of(strands,'seam')[0];if(s){s.grow=s.to=1;}Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;on1(.35,()=>{const s=of(strands,'seam')[0];if(s)s.to=1;rumble(.8,1.6);});for(let i=0;i<5;i++)on1(.4+i*.17,()=>{this.shard(i);chime(2+i,.45);});on1(sn-.6,()=>{this.n=5;this.sew();});},
  snap(){const e=Q.S.e;for(const s of of(strands,'thread'))pluck(s,.14);glint(e.x,1.8,e.y,9,.24);spray(e.x,.3,e.y,Q.S.D.C.glass,low()?4:10,4.8,{s:.22});clank(1.1);thump(1);},
  /* 국면이 바뀌면 조각이 하나 더 끼어들고 차례가 다시 뒤섞인다 */
  turn(n){const e=Q.S.e;on1(.3,()=>{this.shard(n+4);noise(.1,.5,5200,1500);});on1(.7,()=>{this.n=this.ON[n];this.sew();chime(3,.8);});spray(e.x,.3,e.y,Q.S.D.C.brick,9,4.6,{s:.24});rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   row(strands,'thread').forEach((s,n)=>on1(.25+n*.13,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],4);cut(s,.5,.6);chime(7-n*.6,.4);}));on1(1.3,()=>{Q.S.dieTo=1;});
   /* 조각이 제 차례로 늘어선다. 여덟 자리 가운데 다섯째는 비어 있고, 짐작으로 메우지 않는다 */on1(1.35,()=>{row(things,'shard').forEach((q,n)=>{q.held=true;const slot=n<4?n:n+1,t0=Q.S.t+n*.14,x=q.x,y=q.y,h=q.h,[u,v]=around((slot-3.5)*.27,3.5);q.move=(o,dt)=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/1.1));o.x=mix(x,u,k);o.y=mix(y,v,k);o.h=mix(h,1.75,k)+Math.sin(k*Math.PI)*.5;o.rot*=1-near(dt,3);warm(o,[1.25,1.22,1.2],near(dt,2));if(k>=1&&!o.set){o.set=true;glint(o.x,o.h,o.y,3);chime(2+n,.55);}};});});
   on1(3.1,()=>{Q.S.goTo=1;for(const q of of(things,'window'))q.on=true;});/* 손에 쥔 칼을 다시 본다 */on1(3.5,()=>{const q=of(things,'rest')[0];if(q){q.on=true;glint(q.x,1.5,q.y,8,.26);}chime(8,.9);});}},

 /* 처음 세웠던 목표 */
 cult06:{
  ON:[2,3,4],at:[-1.36,-.7,.7,1.36],
  head(i){const q=find('cocoon',i);return q?V(q.x,1.35,q.y):null;},
  path(i){const a=this.head(i),e=Q.S.e,t=.08*Math.sin(this.beat*2.3+i);if(!a)return null;const w=of(things,'tower').find(q=>q.i===(i>1?1:0)),m=w?[w.x,w.y]:[e.x,e.y];return[a,V(mix(a[0],m[0],.75),2.7+t,mix(a[2],m[1],.75)),V(mix(m[0],e.x,.5),2.7-t,mix(m[1],e.y,.5)),V(e.x,1.8,e.y)];},
  wire(i,o={}){const p=this.path(i);if(!p)return;const q=find('cocoon',i);if(q)q.red=true;glint(p[0][0],p[0][1],p[0][2],3);clank(.6);return strand({p,row:Q.S.D.K.circuit,w:.24,rep:.3,flow:2,sway:0,speed:2.6,a:.95,add:.2,kind:'circuit',i,...o});},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5.1);thing({x,y,cell:C.ops,s:4.1,base:true,rise:1,front:0,tint:[.8,.8,.86],kind:'ops',move:lamp([1.25,1.25,1.3],[.8,.8,.86],3)});for(const s of[-1,1]){const[u,v]=free(s*.42,4.5);thing({x:u,y:v,cell:C.tower,s:3,base:true,rise:1,flip:s>0,front:0,tint:[.8,.76,.82],kind:'tower',i:(s+1)/2,move:(q,dt)=>{if(!Q.S)return;warm(q,q.off?[.45,.45,.52]:[1+.16*Math.sin(this.beat*3+s),.82,.86],near(dt,4));}});}
   this.at.forEach((a,i)=>{const[u,v]=free(a,i%3?4.3:4.05);thing({x:u,y:v,cell:C.cocoon,s:2.4,base:true,rise:1,flip:a>0,front:0,tint:[.76,.78,.86],kind:'cocoon',i,move:(q,dt)=>{if(!Q.S)return;warm(q,q.on?[1.2,1.24,1.3]:q.red?[1.02,.7,.74]:[.76,.78,.86],near(dt,3));}});});
   wares([[-2.02,C.council,2.6,4.9],[2.02,C.board,2.4,4.8],[-2.7,C.shelf,2.7,4.9],[2.65,C.server,2.8,4.9]],[.76,.77,.85]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'circuit'))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(live('circuit')/4+.06);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.wire([0,3,1,2][i],{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 목표 둘을 다시 되뇐다: 작전판에 불이 두 번 든다 */const q=of(things,'ops')[0];for(let k=0;k<2;k++){on1(.35+k*.45,()=>{if(q)q.on=true;chime(5+2*k,.7);});on1(.55+k*.45,()=>{if(q)q.on=false;});}for(let i=0;i<2;i++)on1(.95+i*.45,()=>this.wire([0,3][i]));rumble(.8,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'circuit'))pluck(s,.14);spray(e.x,.3,e.y,Q.S.D.C.bit,low()?4:10,4.8,{s:.24});clank(1.4);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.4,()=>{this.wire([0,3,1,2][n+1]);noise(.11,.6,600,1900,'bandpass');});spray(e.x,.3,e.y,Q.S.D.C.bit,9,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C,K}=Q.S.D,L=row(strands,'circuit');
   /* 첫째 목표: 합일 회로를 끊는다 */L.forEach((s,n)=>on1(.35+n*.28,()=>{const m=Q.bez(s.p,.5),q=find('cocoon',s.i);glint(m[0],m[1],m[2],6,.24);cut(s,.5,.7);clank(1);if(q)q.red=false;}));on1(1.5,()=>{Q.S.dieTo=1;for(const q of of(things,'tower')){q.off=true;spray(q.x,1.6,q.y,C.grit,low()?2:5,3,{s:.22});}thump(.9);});
   /* 둘째 목표: 작전판의 푸른 줄이 한 사람씩 찾아가 제자리를 돌려준다 */on1(1.95,()=>{const q=of(things,'ops')[0];if(q)q.on=true;chime(5,.9);for(let i=0;i<4;i++)on1(Q.S.t+.2+i*.32,()=>{const b=this.head(i);if(!q||!b)return;strand({p:slack(V(q.x,2.3,q.y),b,-.7),row:K.line,w:.2,rep:.3,flow:1.8,sway:0,speed:2.6,a:.95,add:.3,kind:'line',i});on1(Q.S.t+.42,()=>{const c=find('cocoon',i);if(c)c.on=true;glint(b[0],b[1],b[2],5,.22);chime(6+i,.6);});});});on1(3.4,()=>{Q.S.goTo=1;});}},

 /* 사몽의 문턱 */
 cult03:{
  ON:[2,3,4],
  spot(i){const a=[-.5,.5,-1.02,1.02][i];return free(a,[3.6,3.6,4,4][i]);},
  /* 등에서 회로로 이어진 신경 다발 둘 */
  path(i){const q=of(things,'triad')[0],e=Q.S.e,s=i?1:-1,t=.1*Math.sin(this.beat*1.9+i*2);if(!q)return null;return[V(q.x+.3*s,1.5,q.y-.3*s),V(mix(q.x,e.x,.3)+.75*s,2.9+t,mix(q.y,e.y,.3)-.75*s),V(mix(q.x,e.x,.72)+.5*s,2.8-t,mix(q.y,e.y,.72)-.5*s),V(e.x+.12*s,1.9,e.y-.12*s)];},
  /* 허공에 늘어선 황금 판 여섯: 탄막이 되어 쏟아질 것들 */
  hang(i){const a=(i-2.5)*.42,[x,y]=around(a,2.6+.12*Math.cos(i));return[x,2.75+.42*Math.cos(a*1.3)+.08*Math.sin(this.beat*1.6+i),y];},
  wall(i,o={}){const[x,y]=this.spot(i),q=thing({x,y,cell:Q.S.D.C.barrier,s:3,base:true,rise:0,riseTo:1,speed:2.6,flip:i%2===1,front:0,tint:[1.05,1,.92],kind:'barrier',i,move:(v,dt)=>{if(Q.S&&!v.off)warm(v,[1.1+.08*Math.sin(this.beat*2+i),1.04,.94],near(dt,4));},...o});if(q&&!o.rise){glint(x,1.6,y,4);thump(.6);clank(.8);}return q;},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5.4),[u,v]=around(0,4.1);thing({x,y,cell:C.gate,s:4.7,base:true,rise:1,front:0,tint:[.6,.58,.66],kind:'gate',move:lamp([1.3,1.24,1.1],[.6,.58,.66],2)});thing({x:u,y:v,cell:C.triad,s:2.3,base:true,rise:1,front:0,tint:[.9,.8,.84],kind:'triad',move:(q,dt)=>{if(!Q.S)return;warm(q,q.off?[.4,.38,.46]:[1+.2*Math.sin(this.beat*2.8),.8,.82],near(dt,4));}});
   for(let i=0;i<6;i++){const[a,h,b]=this.hang(i);thing({x:a,y:b,h,cell:C.board,s:1.1,front:0,tint:[.5,.48,.5],kind:'board',i,move:(q,dt)=>{if(!Q.S||q.held)return;const p=this.hang(i);q.x=p[0];q.h=p[1];q.y=p[2];q.rot=(i-2.5)*.1+.03*Math.sin(this.beat*1.3+i);warm(q,this.lit?[1.2,1.14,1]:[.5,.48,.5],near(dt,4));}});}
   wares([[-1.55,C.tiers,2.8,5],[1.55,C.egocol,3,4.9],[-2.2,C.chair,2.2,4.7],[2.2,C.harvester,2.6,4.8],[2.8,C.bundle,1.7,4.6]],[.76,.74,.8]);this.lit=false;Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'nerve'))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(of(things,'barrier').filter(q=>!q.off).length/4+.06);},
  tie(o={}){for(let i=0;i<2;i++){const p=this.path(i);if(p)strand({p,row:Q.S.D.K.nerve,w:.32,w1:.4,rep:.3,flow:.9,sway:0,speed:2.6,kind:'nerve',i,...o});}},
  /* R4517: 질서의 방벽은 백이온의 것. 앞서 같은 방을 지키는 한리안 때는 황금 판과 회로뿐 */early(){return Q.S.e?.nativeId===Q.S.D.also;},
  ready(){this.lit=true;this.tie({grow:1});if(!this.early())for(let i=0;i<this.ON[Q.S.stage];i++)this.wall(i,{rise:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.8,2);on1(.4,()=>{this.tie();noise(.1,.8,300,900,'bandpass');});on1(1,()=>{this.lit=true;chime(6,.8);});if(!this.early())for(let i=0;i<2;i++)on1(sn-.75+i*.3,()=>this.wall(i));},
  snap(){const e=Q.S.e;for(const s of of(strands,'nerve'))pluck(s,.14);for(const q of of(things,'board'))glint(q.x,q.h,q.y,low()?1:2);spray(e.x,.3,e.y,Q.S.D.C.gold,low()?4:10,4.9,{s:.24});clank(1.5);thump(1.2);},
  turn(n){const e=Q.S.e;on1(.4,()=>{if(!this.early())this.wall(n+1);shake(.25);});spray(e.x,.3,e.y,Q.S.D.C.gold,9,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C,K}=Q.S.D;if(this.early()){on1(.6,()=>{Q.S.dieTo=1;const e=Q.S.e;glint(e.x,1.2,e.y,9,.26);spray(e.x,.8,e.y,C.gold,low()?4:9,4,{s:.24});clank(1.2);chime(1,.7);});for(const q of of(things,'board'))glint(q.x,q.h,q.y,2);return;}
   /* 겹겹의 방벽이 앞에서부터 뚫린다 */row(things,'barrier').forEach((q,n)=>on1(.3+n*.3,()=>{q.off=true;q.move=null;spray(q.x,1.3,q.y,C.gold,low()?4:9,4.8,{s:.3});glint(q.x,1.6,q.y,5,.26);q.riseTo=0;q.speed=4;leave(q,.5);clank(1.3);shake(.16);}));row(things,'board').forEach((q,n)=>on1(.9+n*.12,()=>{q.held=true;drop(q,C.gold,low()?1:2,{up:.8,note:6-n*.5});}));
   /* 지키던 회로를 단숨에 벤다 */on1(1.85,()=>{Q.S.dieTo=1;for(const s of of(strands,'nerve'))cut(s,.4,.8);const q=of(things,'triad')[0];if(q){q.off=true;glint(q.x,1.4,q.y,12,.28);spray(q.x,1.2,q.y,C.bit,low()?4:9,4.4,{s:.24});q.riseTo=.6;q.speed=1.2;}clank(1.6);thump(1.3);});
   /* 그 뒤에서 문이 열리고 빛이 든다 */on1(2.6,()=>{Q.S.goTo=1;const q=of(things,'gate')[0];if(q){q.on=true;const[a,b]=around(0,4.9),[c,d]=around(0,1.4);strand({p:[V(a,1.7,b),V(mix(a,c,.33),1.1,mix(b,d,.33)),V(mix(a,c,.67),.5,mix(b,d,.67)),V(c,.06,d)],row:K.beam,w:.8,w1:1.8,rep:.0001,sway:0,speed:1.6,a:.4,add:.6,front:0,kind:'way'});}rumble(1,1.6);chime(8,.9);});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 다섯. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 묶인 몽세: 검은 살결 바닥에 거미줄이 퍼지고, 줄 위로 신호가 돌아 처음으로 되돌아온다(uLit). uGo = 줄이 바깥부터 삭는다 */
 webbed:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.3),g=fb(p*6.),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4);vec3 c=mix(vec3(.05,.036,.055),vec3(.155,.1,.135),n*.7+g*.3);c=mix(c,vec3(.24,.1,.12),smoothstep(.62,.7,fb(p*2.+5.))*.6);vec4 o=vec4(c,in1*.88);float N=11.,s=fract(a*N/6.2832),k=min(s,1.-s)*6.2832/N*d,sag=d+.3*(.5-abs(s-.5))*(1.+.3*d),r=abs(fract(sag*.82)-.5)/.82,k2=smoothstep(uGo*7.-7.6,uGo*7.-6.6,-d);float web=max(smoothstep(.05,.02,k),smoothstep(.05,.02,.61-r));web*=k2;o=over(o,vec3(.62,.56,.66),web*in1*.55);
 float w=smoothstep(.12,.0,abs(fract(a/6.2832-uT*.16+.04*sin(d*3.))-.5)*d*1.4),ring=floor(sag*.82);o=over(o,vec3(.95,.24,.22),web*in1*uLit*(1.-uDie)*(.35+.65*w));o=over(o,vec3(.95,.3,.26),smoothstep(.16,.02,abs(d-3.35-.1*sin(a*4.+uT)))*in1*uLit*(1.-uDie)*(.22+.5*smoothstep(.2,.0,abs(fract(a/6.2832-uT*.13)-.5))));if(uGo>0.)o=over(o,vec3(1.,.84,.6),smoothstep(5.5,.5,d)*uGo*in1*.16);return o;}`,
 /* 배양액: 붉은 물이 얕게 고였고 밑에서 핏줄이 맥동한다(uLit). uGo = 물이 가라앉고 빈 칸들이 드러난다 */
 vat:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec2 g=q*.55,f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.1,.1,.12),vec3(.2,.19,.215),n*.6+h1(floor(g))*.3);vec4 o=vec4(c,in1*.88);o=over(o,vec3(.02,.02,.03),smoothstep(.03,.0,min(f.x,f.y))*in1*.9);
 float lv=smoothstep(.2,.5,fb(p*.8+2.)+.42-uGo*.9),rp=sin(length(q-vec2(.5,1.))*7.-uT*2.2)*.5+.5,hb=.6+.4*sin(uT*2.6);o=over(o,mix(vec3(.2,.045,.06),vec3(.5,.13,.12),rp*.35+n*.4),lv*in1*.72);float v=abs(fb(p*1.5+vec2(9.,uT*.02))-.5),v2=abs(fb(p*3.1+3.)-.5);o=over(o,vec3(.98,.46,.36),(smoothstep(.045,.0,v)+.5*smoothstep(.03,.0,v2))*in1*uLit*(1.-uDie)*hb*.62);o=over(o,vec3(1.,.86,.7),smoothstep(.86,1.,rp)*lv*in1*.12);
 if(uGo>0.){float e=smoothstep(.44,.42,abs(fract(q.x*.9)-.5))*smoothstep(.3,.28,abs(q.y-2.7));o=over(o,vec3(.62,.62,.7),e*uGo*in1*.34);}return o;}`,
 /* 이어 붙인 두 성: 왼쪽은 노을 든 누런 돌, 오른쪽은 눈 쌓인 회색 돌. 맞지 않는 이음새로 빛이 샌다(uLit). uGo = 두 쪽이 맞물리고 빛이 고르게 퍼진다 */
 twoskies:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4),j=(fb(vec2(q.y*1.7,3.))-.5)*1.5*(1.-uGo*.7),sd=q.x-j,L=smoothstep(.03,-.03,sd);vec2 g=vec2(q.x*.62,q.y*.62+mix(.31,0.,L)*(1.-uGo));g.x+=.5*mod(floor(g.y),2.);vec2 f=.5-abs(fract(g)-.5);float h=h1(floor(g)+L*7.);vec3 w=mix(vec3(.27,.17,.115),vec3(.42,.28,.18),h*.6+n*.4),s=mix(vec3(.13,.15,.2),vec3(.24,.27,.34),h*.6+n*.4);s=mix(s,vec3(.7,.76,.86),smoothstep(.52,.62,fb(p*1.3+8.))*.75);vec3 c=mix(s,w,L);vec4 o=vec4(c,in1*.87);o=over(o,vec3(.04,.035,.045),smoothstep(.035,.0,min(f.x,f.y))*in1*.85);
 o=over(o,vec3(1.,.62,.32),L*smoothstep(-5.,-1.,-abs(q.x+3.))*smoothstep(-2.,4.,q.y)*in1*.16);float e=smoothstep(.09,.02,abs(sd));o=over(o,vec3(.03,.03,.04),smoothstep(.2,.09,abs(sd))*in1*.8*(1.-uGo*.6));o=over(o,vec3(1.,.98,.9),e*in1*(.35+.65*uLit)*(.8+.2*sin(uT*2.+q.y*4.)));o=over(o,vec3(.8,.86,1.),smoothstep(1.3,.0,abs(sd))*in1*uLit*(1.-uDie)*(.12+.07*uStage));if(uGo>0.)o=over(o,vec3(1.,.95,.86),smoothstep(5.6,.5,d)*uGo*in1*.17);return o;}`,
 /* 작전도 바닥: 옅은 모눈 위에 붉은 회로가 번진다(uLit). uGo = 회로가 식고 푸른 줄이 바깥 네 자리로 뻗는다 */
 warmap:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.6),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec3 c=mix(vec3(.155,.175,.2),vec3(.27,.29,.32),n*.55+fb(p*7.)*.45);vec4 o=vec4(c,in1*.86);vec2 g=.5-abs(fract(q*.8)-.5),G=.5-abs(fract(q*.2)-.5);o=over(o,vec3(.46,.55,.64),smoothstep(.03,.012,min(g.x,g.y))*in1*.3);o=over(o,vec3(.62,.72,.8),smoothstep(.013,.005,min(G.x,G.y))*in1*.42);
 vec2 m=q*1.05,id=floor(m),f=fract(m)-.5;float r=h1(id),t=r<.5?min(abs(f.x),step(0.,f.x)*abs(f.y)+step(f.x,0.)*9.):min(abs(f.y),step(0.,f.y)*abs(f.x)+step(f.y,0.)*9.),tr=smoothstep(.09,.04,t),nd=smoothstep(.17,.12,length(f)),on=smoothstep(uLit*(4.2+.5*uStage)+.6,uLit*(4.2+.5*uStage)-.4,d)*(1.-uGo);o=over(o,vec3(.2,.03,.045),smoothstep(.17,.1,t)*on*in1*.75);o=over(o,vec3(.95,.27,.24),max(tr,nd)*on*in1*(.5+.4*smoothstep(.4,.0,abs(fract(d*.3-uT*.55)-.5)))*(1.-uDie*.6));
 if(uGo>0.)for(int i=0;i<4;i++){float s=i<2?-1.:1.,z=(i==0||i==3)?1.36:.7;vec2 b=vec2(sin(s*z),cos(z))*4.2,v=b-vec2(0.,4.8),u=normalize(v);vec2 w=q-vec2(0.,4.8);float l=clamp(dot(w,u),0.,length(v)*uGo),e=length(w-u*l);o=over(o,vec3(.42,.7,1.),smoothstep(.12,.04,e)*in1*.85);o=over(o,vec3(.42,.7,1.),smoothstep(1.3,.1,length(q-b))*uGo*in1*.3);}return o;}`,
 /* 수확실: 검은 대리석에 보라·노랑·붉음 세 겹의 고리와 금줄. 방벽이 설수록 금줄이 겹친다(uLit). uGo = 문에서 든 빛이 길을 낸다 */
 order:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.1),m=abs(fb(p*2.3+n*2.)-.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec3 c=mix(vec3(.06,.055,.075),vec3(.155,.14,.175),n);c=mix(c,vec3(.36,.33,.38),smoothstep(.03,.0,m)*.6);vec4 o=vec4(c,in1*.89);for(int i=0;i<3;i++){float R=1.7+1.35*float(i),b=smoothstep(.2,.14,abs(d-R));vec3 k=i==0?vec3(.9,.26,.28):i==1?vec3(.95,.76,.3):vec3(.5,.36,.86);float dash=smoothstep(.46,.4,abs(fract(a*(5.+2.*float(i))/6.2832*2.+uT*.05*(i==1?-1.:1.))-.5));o=over(o,k*.25,b*in1*.9);o=over(o,k,b*dash*in1*(.25+.5*uLit*(1.-uDie)));o=over(o,vec3(.86,.68,.36),smoothstep(.035,.012,abs(abs(d-R)-.27))*in1*.8);}
 float w=0.;for(int i=0;i<4;i++){float on=step(float(i)*.25,uLit-.05),y=2.2+.55*float(i);w=max(w,on*smoothstep(.05,.02,abs(q.y-y-.08*q.x*q.x*-.35))*smoothstep(3.6,3.2,abs(q.x)));}o=over(o,vec3(1.,.84,.46),w*in1*(1.-uGo)*(1.-uDie*.5)*.8);if(uGo>0.){float e=smoothstep(1.1+.12*(5.-q.y),.3,abs(q.x))*smoothstep(uGo*-8.+5.2,uGo*-8.+6.6,q.y);o=over(o,vec3(1.,.93,.76),e*in1*.42);}return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 cult01:[{id:'c101-mid',name:'묶인 악몽',K:{nerve:0,circuit:1,beam:2,smoke:3},C:{knot:0,sleeper:1,spire:2,egocol:3,rack:4,loom:5,chair:6,bundle:7,chip:8,spark:9,bit:10,grit:11},tint:[.05,.03,.045],ground:'webbed',seat:SEAT,dead:5.7,tall:1,far:.87},[.95,.35,.32]],
 cult02:[{id:'c102-boss',name:'지워지는 이름',K:{cable:0,vein:1,beam:2,smoke:3},C:{arm:0,tank:1,pump:2,flesh:3,board:4,plate:5,blank:6,bundle:7,cart:8,spark:9,drop:10,grit:11},tint:[.055,.034,.036],ground:'vat',seat:SEAT,dead:5.7,tall:1.1,far:.86},[.98,.62,.42]],
 cult05:[{id:'c105-mid',name:'두 하늘',K:{seam:0,thread:1,beam:2,mist:3},C:{day:0,night:1,wall:2,council:3,sword:4,meet:5,dusk:6,night_:7,sword_:8,spark:9,brick:10,glass:11},tint:[.04,.04,.055],ground:'twoskies',seat:SEAT,dead:5.8,tall:.9,far:.88},[.8,.88,1]],
 cult06:[{id:'c106-mid',name:'두 가지 목표',K:{circuit:0,line:1,beam:2,smoke:3},C:{ops:0,tower:1,cocoon:2,council:3,board:4,server:5,shelf:6,faces:7,chip:8,spark:9,bit:10,grit:11},tint:[.034,.04,.052],ground:'warmap',seat:SEAT,dead:5.7,tall:.9,far:.88},[.95,.4,.36]],
 cult03:[{id:'c103-boss',also:'c103-mid',name:'질서의 방벽',K:{nerve:0,order:1,beam:2,smoke:3},C:{barrier:0,gate:1,tiers:2,triad:3,egocol:4,harvester:5,chair:6,board:7,bundle:8,spark:9,gold:10,bit:11},tint:[.045,.038,.045],ground:'order',seat:SEAT,dead:5.8,tall:1,far:.87},[1,.82,.46]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2964/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2964__=Object.freeze({revision:'R2964',zones:Object.keys(SCENES)});
})();
