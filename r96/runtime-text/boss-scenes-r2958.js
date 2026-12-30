/* R2958 3부 보스 여섯의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956 것을 쓰고 방만 더한다.
 *  방어의 군단: 강철 군단이 행진하지만 늘 같은 자리로 되감긴다. 베면 두 배로 일어난다. 검을 거두면 폭격이 허공에 멎고, 대열 뒤의 아이가 보인다
 *  잔인한 구원: 거대한 강철 손이 감싸 쥐고, 화를 낼 때마다 성벽이 높아진다. 끝에는 성벽이 하나씩 내려가고 숨은 자리에 불빛이 남는다
 *  시스템의 거부권: 총구가 일제히 돌아오고, 군단의 얼굴에서 표정이 지워지고, 기억의 필름이 검게 덧칠된다. 끝에는 검은 칠만 벗겨진다
 *  관리자 권한: 보낸 힘이 거꾸로 통제자에게 흘러들고 그림자가 길어진다. 줄기를 하나씩 끊으면 힘이 돌아오고, 조용한 방이 남는다
 *  중앙 코어 이주실: 기억의 테이프가 흐르다가 되감긴다. 되감는 선 하나만 끊으면 테이프는 앞으로만 흐르고 빈 몸들이 내려앉는다
 *  기억의 문: 상처가 갑옷이 되어 한 겹씩 덧대어진다. 문은 두고 연결 고리만 끊으면 갑옷이 떨어지고 아이가 걸어 나온다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2958/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit;if(!F?.add||!F.kit||!U)return;const Q=F.kit,{row,leave,glide,drop,land}=U,{V,clamp,mix,ease,rnd,TAU,strands,things,strand,kick,pluck,cut,thing,spray,fall,free,around,back,seat,of,on1,foot,beam,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
/* 옮겨 그린 네 점을 띠에 넣는다 */
const lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];};
/* 앞은 낮고 뒤는 높게 기운 고리의 한 토막 */
const hoop=(x,y,r,b,d,lo,hi)=>{const q=4/3*Math.tan(d/4)*r,P=u=>{const c=.5-.5*Math.cos(u-Math.PI*.25);return[x+Math.cos(u)*r,mix(lo,hi,c*c),y+Math.sin(u)*r];},a=P(b),z=P(b+d),m=P(b+d*.34),n=P(b+d*.66);return[a,[a[0]-Math.sin(b)*q,m[1],a[2]+Math.cos(b)*q],[z[0]+Math.sin(b+d)*q,n[1],z[2]-Math.cos(b+d)*q],z];};
const near=(k,r)=>1-Math.exp(-k*r),wares=(L,tint)=>L.forEach(([a,cell,s,r=5,flip=a>0],i)=>{const[x,y]=free(a,r);thing({x,y,cell,s,base:true,rise:1,flip,tint,kind:'ware',i});});
const glint=(x,h,y,n,s=.2)=>spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6});

const ACTS={
 /* 방어의 군단: 되감기는 행진과 허공에 멎는 폭격 */
 u201:{
  GAP:.36,hits:[-2.05,-1.2,-.42,.42,1.2,2.05],
  at(i,rank){return around((i-3.5+this.step*2-1)*this.GAP*.5+(i-3.5)*this.GAP*.5+(rank?.12:0),rank?5.35:4.35);},
  trooper(i,rank,o={}){const[x,y]=this.at(i,rank),q=thing({x,y,cell:Q.S.D.C.left,s:1.85,base:true,rise:0,riseTo:1,speed:4.5,tint:rank?[.66,.6,.48]:[.96,.87,.7],kind:'trooper',i:i+rank*8,...o});if(q)q.move=v=>{if(!Q.S)return;const p=this.at(i,rank),t=this.step*2;v.x=p[0];v.y=p[1];v.cell=(t%1<.5)===(i%2===0)?Q.S.D.C.left:Q.S.D.C.right;v.h=this.march?Math.abs(Math.sin(t*TAU))*.07:0;};return q;},
  drone(i,o={}){const[x0,y0]=around(Math.sin(this.beat*.42+i*2.1)*.5+(i-1)*1.15,3+Math.cos(this.beat*.3+i)*.4),q=thing({x:x0,y:y0,/* 첫 순간에 지도 구석(0,0)에 비치지 않게 */h:3.1,cell:Q.S.D.C.drone,s:1.5,in:.3,bob:.08,kind:'drone',i,...o});if(!q)return q;let h=q.h;q.move=(v,dt)=>{if(!Q.S)return;const a=Math.sin(this.beat*.42+i*2.1)*.5+(i-1)*1.15,[x,y]=around(a,3+Math.cos(this.beat*.3+i)*.4);h+=((o.to??3+i%2*.35)-h)*near(dt,2.4);v.x=x;v.y=y;v.h=h;v.rot=Math.cos(this.beat*.42+i*2.1)*.1;};const s=strand({p:[V(0,0,0),V(0,0,0),V(0,0,0),V(0,0,0)],row:Q.S.D.K.beam,w:.14,w1:1.15,grow:1,a:.12,add:.75,sway:0,rep:.1,kind:'cone',i});q.cone=s;return q;},
  /* 폭격은 늘 같은 자리에 떨어진다 */
  bomb(i,o={}){const[x,y]=around(this.hits[i],i%2?3.5:4.1),{C}=Q.S.D;let v=0;return thing({x,y,h:9,cell:C.shell,s:.95,rot:Math.PI,wait:o.wait??0,kind:'bomb',i,move:(q,dt)=>{if(q.gone)return;v+=30*dt;q.h-=v*dt;if(q.h<.4){q.gone=true;q.h=.4;q.life=q.age;spray(x,.2,y,C.mud,low()?4:9,5.4,{s:.3});glint(x,.5,y,5,.3);spray(x,.3,y,C.smoke,3,2.4,{leaf:true,s:.5});thump(.7);shake(.18);}}});},
  wall(i){const a=(i-2)*.52,[x,y]=around(a,6),q=thing({x,y,cell:Q.S.D.C.wall,s:3,base:true,rise:0,riseTo:1,speed:2.2,front:0,tint:[.62,.64,.72],kind:'wall',i});if(q){spray(x,.2,y,Q.S.D.C.mud,4,3.6,{s:.3});clank(.8);}return q;},
  set(){this.step=0;this.beat=0;this.march=1;const{C}=Q.S.D;wares([[-2.25,C.bunker,2.6,5.2],[1.72,C.lamp,2.2,5.2],[2.35,C.cross,1.7,5],[-1.72,C.cross,1.6,5.2]],[.82,.8,.78]);for(const[k,a,b]of[[0,-2.6,-1.5],[1,1.45,2.6]]){const[x0,y0]=around(a,4.9),[x3,y3]=around(b,5.1);strand({p:[V(x0,.4,y0),V(mix(x0,x3,.3)-.2,.62,mix(y0,y3,.3)+.2),V(mix(x0,x3,.7)+.2,.45,mix(y0,y3,.7)-.2),V(x3,.6,y3)],row:Q.S.D.K.barb,w:.24,grow:1,rep:.55,sway:.02,kind:'barb',i:k});}Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;const a=this.step;if(this.march){this.step+=dt/1.5;if(Math.floor(a*2)!==Math.floor(this.step*2)&&Q.S.mode!=='sleep'){thump(.16);clank(.12);}if(this.step>=1)this.step-=1;}Q.S.litTo=this.step;
   for(const q of of(things,'trooper')){const u=(q.i%8-3.5+this.step*2-1)*.5+(q.i%8-3.5)*.5,w=clamp((4.05-Math.abs(u))/.5);q.a=this.march?w:Math.max(q.a,w);}
   for(const q of of(things,'drone'))if(q.cone){const s=q.cone,[x,h,y]=[q.x,q.h-.12,q.y];lay(s,[V(x,h,y),V(x+.05,h*.66,y+.05),V(x+.1,h*.33,y+.1),V(x+.14,.05,y+.14)]);}},
  ready(){for(let i=0;i<8;i++)this.trooper(i,0,{rise:1});if(Q.S.stage>0)for(let i=0;i<8;i++)this.trooper(i,1,{rise:1});if(Q.S.stage>1)for(let i=0;i<5;i++)this.wall(i);for(let i=0;i<3;i++)this.drone(i);Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.8,2.2);/* 아직 풍경이 드러나기도 전에 군화 소리부터 */for(let k=0;k<4;k++)on1(.05+k*.3,()=>{thump(.6);shake(.1);});[3,4,2,5,1,6,0,7].forEach((i,n)=>on1(.35+n*(sn-.8)/8,()=>{const q=this.trooper(i,0);if(q)spray(q.x,.2,q.y,Q.S.D.C.mud,3,2.6,{s:.2});clank(.4);}));for(let i=0;i<3;i++)on1(.7+i*.22,()=>{this.drone(i,{h:8.5});noise(.05,.7,240,320,'bandpass');});},
  storm(d=.07){for(let i=0;i<6;i++)this.bomb(i,{wait:i*d});noise(.1,.6,2400,500);},
  snap(){this.storm();const e=Q.S.e;spray(e.x,.3,e.y,Q.S.D.C.mud,10,5,{s:.3});},
  turn(n){this.storm(.09);if(n===1)/* 부서진 자리에서 두 구가 새로 일어난다 */for(let i=0;i<8;i++)on1(.35+i*.07,()=>{const a=row(things,'trooper').find(q=>q.i===i),q=this.trooper(i,1);if(a)glint(a.x,1,a.y,4,.24);if(q)spray(q.x,.2,q.y,Q.S.D.C.mud,3,3,{s:.22});clank(.6);});else/* 성벽이 한층 더 두꺼워진다 */[2,1,3,0,4].forEach((i,k)=>on1(.4+k*.12,()=>this.wall(i)));rumble(1,1.1);},
  dead(){const{C}=Q.S.D,c=seat();
   /* 쏟아지던 것이 허공에 멎는다 */for(let i=0;i<6;i++){const f=this.hits[i],[x,y]=around(Math.sign(f)*(Math.abs(f)*.72+.6),i%2?3.1:3.7),to=1.9+(i%3)*.42;thing({x,y,h:9,cell:C.shell,s:.95,rot:Math.PI,wait:.25+i*.05,kind:'hung',i,move:(q,dt)=>{if(!Q.S)return;if(Q.S.t<2.9){q.h+=(to-q.h)*near(dt,Q.S.t<1.35?9:14);q.rot=Math.PI+Math.sin(q.age*1.2+i)*.03;}else{q.h+=(.3-q.h)*near(dt,3);q.rot+=(Math.PI*1.5-q.rot)*near(dt,3);}}});}
   on1(.5,()=>{this.march=0;noise(.05,1.2,900,90);});on1(.7,()=>{Q.S.dieTo=1;});
   /* 대열이 하나씩 멈춰 내려앉는다 */[0,15,7,8,1,14,6,9,2,13,5,10,3,12,4,11].forEach((k,n)=>on1(1+n*.115,()=>{const q=row(things,'trooper').find(v=>v.i===k);if(!q)return;q.riseTo=0;q.speed=1.7;leave(q,.8);q.out=.35;spray(q.x,.2,q.y,C.mud,2,1.6,{s:.18});clank(.22);}));
   row(things,'drone').forEach((q,i)=>on1(1.1+i*.35,()=>{if(q.cone)q.cone.life=q.cone.age+.25;const[x,y]=around([-1.35,1.05,1.75][q.i],3.5);/* 아이가 앉을 자리는 비워 둔다 */let v=0;q.move=(s,dt)=>{const k=near(dt,3);v+=5*dt;s.h=Math.max(.35,s.h-v*dt);s.x+=(x-s.x)*k;s.y+=(y-s.y)*k;s.rot*=.96;};chime(4-i,.5);}));
   for(const q of of(things,'wall'))on1(1.5+q.i*.1,()=>{q.riseTo=.34;q.speed=1.6;clank(.4);});
   /* 군단이 가려 주고 있던 아이 */on1(2.5,()=>{Q.S.goTo=1;const[x,y]=around(0,3.6);thing({x,y,cell:C.child,s:1.5,base:true,rise:1,in:.7,out:.5,life:Infinity,front:0,kind:'child'});foot(x,y,{w:.7,wait:.2});chime(5);});void c;}},

 /* 잔인한 구원: 감싸 쥐는 강철 손과 높아지는 성벽 */
 u202:{
  palm(k){const e=Q.S.e,s=k?1:-1,a=s*mix(1.5,.92,this.grip)-Math.PI*.75,r=mix(3.7,2.5,this.grip);return[e.x+Math.cos(a)*r,e.y+Math.sin(a)*r];},
  hand(k,o={}){const[x,y]=this.palm(k),q=thing({x,y,cell:Q.S.D.C.open,s:3.9,base:true,rise:0,riseTo:1,speed:2.2,flip:!!k,front:0,tint:[.8,.84,.94],kind:'hand',i:k,...o});return q&&glide(q,(v,j,dt)=>{if(!Q.S)return;const p=this.palm(k),w=near(dt,5);v.x+=(p[0]-v.x)*w;v.y+=(p[1]-v.y)*w;v.rot=(k?-1:1)*(mix(-.16,.15,this.grip)+Math.sin(this.beat*1.1+k)*.025);v.cell=this.grip>.42?Q.S.D.C.grip:Q.S.D.C.open;},1);},
  wall(i,o={}){const a=(i-3)*.42,[x,y]=around(a,4.75);return thing({x,y,cell:i%2?Q.S.D.C.shields:Q.S.D.C.wall,s:3.1,base:true,rise:0,riseTo:this.high,speed:2.4,front:0,tint:[.7,.74,.84],kind:'wall',i,...o});},
  loop(k){const e=Q.S.e,s=k>2?-1:1;return hoop(e.x,e.y,k>2?2.35:1.75,s*this.beat*.55+(k%3)*TAU/3,TAU/3.4,k>2?.3:.5,k>2?3.1:2.3);},
  bind(k,o={}){return strand({p:this.loop(k),row:k>2?Q.S.D.K.hot:Q.S.D.K.chain,w:k>2?.26:.3,rep:.36,flow:k>2?-.5:.35,sway:0,speed:3.4,kind:'bind',i:k,...o});},
  /* 손목에서 성벽 위로 걸린 사슬 */
  rope(k){const h=this.palm(k%2),s=k%2?1:-1,a=s*(k>1?1.28:.62),[x,y]=around(a,4.8);return[V(h[0],1.1,h[1]),V(mix(h[0],x,.35),.9,mix(h[1],y,.35)),V(mix(h[0],x,.7),1.3,mix(h[1],y,.7)),V(x,2.5*this.high+.2,y)];},
  haul(k,o={}){return strand({p:this.rope(k),row:Q.S.D.K.chain,w:.24,rep:.42,sway:.01,speed:3,kind:'haul',i:k,front:0,...o});},
  set(){this.beat=0;this.grip=this.gripTo=0;this.high=.4;const{C}=Q.S.D;wares([[-1.78,C.winch,1.8],[1.8,C.pump,1.9],[-2.3,C.lamp,2],[2.3,C.lamp,2]],[.78,.82,.9]);for(let i=0;i<7;i++)this.wall(i,{rise:.18,riseTo:.18});Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;this.grip+=(this.gripTo-this.grip)*near(dt,3.2);for(const s of of(strands,'bind'))lay(s,this.loop(s.i));for(const s of of(strands,'haul'))lay(s,this.rope(s.i));},
  lift(v){this.high=v;for(const q of of(things,'wall'))on1(Math.abs(q.i-3)*.07+.05,()=>{q.riseTo=v;spray(q.x,.2,q.y,Q.S.D.C.metal,2,2.6,{s:.2});clank(.5);});},
  ready(){this.high=.46+.27*Q.S.stage;for(const q of of(things,'wall'))q.rise=q.riseTo=this.high;this.grip=this.gripTo=.25+.35*Q.S.stage;for(let k=0;k<2;k++)this.hand(k,{rise:1});for(let k=0;k<4;k++)this.haul(k,{grow:1});for(let k=0;k<(Q.S.stage>1?6:3);k++)this.bind(k,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(1,2.4);on1(.2,()=>this.lift(.46));for(let k=0;k<2;k++)on1(.35+k*.28,()=>{const q=this.hand(k);if(q)spray(q.x,.3,q.y,Q.S.D.C.metal,6,4,{s:.26});thump(.9);shake(.2);});for(let k=0;k<4;k++)on1(.9+k*.12,()=>{this.haul(k);clank(.5);});for(let k=0;k<3;k++)on1(sn-.55+k*.12,()=>{this.bind(k);clank(.7);});},
  snap(){const e=Q.S.e;this.grip=1.15;this.gripTo=.25;glint(e.x,1.4,e.y,14,.24);spray(e.x,.3,e.y,Q.S.D.C.metal,10,5.4,{s:.28});for(const s of of(strands,'haul'))pluck(s,.12);clank(1.4);},
  turn(n){const e=Q.S.e;this.grip+=.35;this.gripTo=.25+.35*n;/* 화를 낼 때마다 성벽이 더 높이 솟는다 */this.lift(.46+.27*n);for(const s of of(strands,'haul'))pluck(s,.14);if(n>1)for(let k=3;k<6;k++)on1(.35+(k-3)*.12,()=>{this.bind(k);clank(.8);});glint(e.x,1.5,e.y,8);rumble(1.1,1.2);},
  dead(){const{C}=Q.S.D;on1(.35,()=>{this.gripTo=-.25;});row(strands,'bind').sort((a,b)=>b.i-a.i).forEach((s,n)=>on1(.4+n*.13,()=>{cut(s,.5,.6);clank(.6);}));
   /* 힘을 풀자 성벽이 하나씩 내려간다 */[3,2,4,1,5,0,6].forEach((k,n)=>on1(1+n*.21,()=>{const q=row(things,'wall').find(v=>v.i===k);if(!q)return;q.riseTo=0;q.speed=1.9;leave(q,.9);q.out=.4;spray(q.x,.2,q.y,C.dust,3,1.8,{leaf:true,s:.26});clank(.4);thump(.3);const s=row(strands,'haul').find(v=>[1.28,.62][v.i>1?0:1]&&v.i===[2,0,1,3][Math.min(3,n>>1)]);if(s&&n%2===0)cut(s,.7,.3);}));
   on1(1.3,()=>{Q.S.dieTo=1;});for(const q of of(things,'hand'))on1(1.9+q.i*.25,()=>{q.riseTo=0;q.speed=1.1;leave(q,1.2);q.out=.6;});
   /* 가리고 있던 자리 */on1(2.6,()=>{Q.S.goTo=1;const[x,y]=around(0,4.2);thing({x,y,cell:C.tent,s:2.9,base:true,rise:1,in:.7,front:0,tint:[1.1,1.02,.94],kind:'tent'});foot(x,y,{w:1});thing({x:x+.1,y:y+.1,h:.9,cell:C.warm,s:.3,flat:.6,add:.6,in:.4,bob:.05,kind:'ember'});chime(4);on1(Q.S.t+.4,()=>chime(6,.7));});}},

 /* 시스템의 거부권: 겨누는 총구, 지워지는 얼굴, 검게 칠한 기억 */
 u204:{
  posts:[-1.62,-1.08,-.56,.56,1.08,1.62],
  turret(i,o={}){const a=this.posts[i],[x,y]=free(a,4.9);return thing({x,y,cell:Q.S.D.C.turret,s:1.75,base:true,rise:0,riseTo:1,speed:3.4,flip:a<0,tint:[.8,.84,.92],kind:'turret',i,...o});},
  /* 겨눈 선은 잠깐만: 싸우는 동안에는 없다 */
  sight(i){const q=row(things,'turret').find(v=>v.i===i),p=Q.hero()||seat();if(!q)return null;const a=[q.x+(this.posts[i]<0?.45:-.3),1.25,q.y+(this.posts[i]<0?-.3:.45)],b=[p.x,.9,p.y];return[0,.33,.67,1].map(t=>V(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)));},
  aim(i,life){const p=this.sight(i);if(p)strand({p,row:Q.S.D.K.sight,w:.045,rep:.8,sway:0,speed:9,a:.62,add:.4,life,kind:'aim',i});},
  spot(i){const a=((i%4)-1.5)*.5,u=i>3;return[...around(a,u?4.5:3.9),(u?3.2:2.05)+back(a)*.3];},
  /* 군단의 얼굴: 한 치의 오차 없이 똑같이 움직인다 */
  mask(i,o={}){const p=this.spot(i),q=thing({x:p[0],y:p[1],h:p[2],cell:i%2?Q.S.D.C.weep:Q.S.D.C.fear,s:.98,in:.25,front:0,kind:'mask',i,...o});if(q)q.move=v=>{if(!Q.S)return;const w=this.spot(i),s=Math.sin(this.beat*.9)*.26;v.x=w[0]+s;v.y=w[1]-s;v.h=w[2]+Math.sin(this.beat*1.8)*.05;v.rot=Math.sin(this.beat*.9)*.05;};return q;},
  reel(k){const e=Q.S.e,s=k>2?-1:1;return hoop(e.x,e.y,this.wide*(k>2?1.42:1),s*this.beat*.5+(k%3)*TAU/3,TAU/3.6,k>2?.35:.5,k>2?3.3:2.3);},
  film(k,o={}){return strand({p:this.reel(k),row:this.dark(k)?Q.S.D.K.bar:Q.S.D.K.film,w:k>2?.46:.54,rep:.17,flow:k>2?-.45:.6,sway:0,speed:3,kind:'film',i:k,...o});},
  dark(k){return[0,3,1,4,2,5].indexOf(k)<2+2*Q.S.stage;},
  set(){this.beat=0;this.wide=this.wideTo=2;const{C}=Q.S.D,[x,y]=around(0,4.6);thing({x,y,cell:C.door,s:3.3,base:true,rise:1,front:0,tint:[.92,.88,.86],kind:'door'});wares([[-2.2,C.panel,2.2],[2.15,C.shield,2],[2.62,C.siren,1.9]],[.8,.82,.84]);Q.S.want=2.4;Q.S.open=2.4;Q.S.lit=Q.S.litTo=.5;},
  tick(dt){this.beat+=dt;this.wide+=(this.wideTo-this.wide)*near(dt,4);for(const s of of(strands,'film'))if(!s.home)lay(s,this.reel(s.i));for(const s of of(strands,'aim')){const p=this.sight(s.i);if(p)lay(s,p);}},
  blank(d=0){row(things,'mask').forEach((q,n)=>on1(Q.S.t+d+n*.06,()=>{if(q.cell===Q.S.D.C.blank)return;q.cell=Q.S.D.C.blank;q.age=Math.min(q.age,.08);spray(q.x,q.h,q.y,Q.S.D.C.chip,low()?2:4,2.2,{s:.16});noise(.05,.16,5200,2200,'highpass');}));},
  ready(){for(let i=0;i<6;i++)this.turret(i,{rise:1});for(let i=0;i<8;i++)this.mask(i,{cell:Q.S.D.C.blank});for(let k=0;k<6;k++)this.film(k,{grow:1});Q.S.want=6.8;Q.S.lit=Q.S.litTo=1;},
  intro(sn){Q.S.want=6.8;Q.S.litTo=1;for(let i=0;i<8;i++)on1(.15+i*.1,()=>{this.mask(i);chime(7-i%4,.35);});for(let k=0;k<6;k++)on1(.5+k*.12,()=>{this.film(k);noise(.04,.25,3600,1500,'bandpass');});/* 문턱에 발을 올리는 순간 총구가 일제히 돌아온다 */[2,3,1,4,0,5].forEach((i,n)=>on1(.75+n*.05,()=>{this.turret(i);clank(.6);}));on1(sn-.5,()=>{for(let i=0;i<6;i++)this.aim(i,1.1);chime(8,.7);});},
  snap(){const e=Q.S.e;this.blank(.05);this.wide=1.2;for(let i=0;i<6;i++){const q=row(things,'turret')[i];if(q)glint(q.x,1.2,q.y,2);}spray(e.x,1.4,e.y,Q.S.D.C.shard,12,5.4,{s:.28});glint(e.x,1.4,e.y,8);noise(.2,.6,300,80);},
  turn(n){const e=Q.S.e;this.wide=1.3;this.wideTo=2+n*.12;/* 고통으로 읽는 회로를 덧칠한다 */row(strands,'film').filter(s=>this.dark(s.i)&&s.row!==Q.S.D.K.bar).forEach((s,k)=>on1(.25+k*.22,()=>{s.row=Q.S.D.K.bar;const m=Q.bez(s.p,.5);spray(m[0],m[1],m[2],Q.S.D.C.shard,6,3,{s:.24});clank(.9);thump(.5);}));for(let i=0;i<6;i++)this.aim(i,1.3);for(const q of of(things,'mask'))q.age=Math.min(q.age,.12);glint(e.x,1.5,e.y,8);rumble(.9,1);},
  dead(){const{C,K}=Q.S.D,[dx,dy]=around(0,4.4);for(const s of of(strands,'aim'))s.life=s.age+.15;
   /* 발을 빼자 하나씩 잦아든다 */[0,5,1,4,2,3].forEach((k,n)=>on1(.45+n*.22,()=>{const q=row(things,'turret').find(v=>v.i===k);if(!q)return;q.riseTo=0;q.speed=1.7;leave(q,.9);q.out=.35;clank(.35);noise(.04,.4,700,140);}));
   /* 검은 칠만 벗겨진다. 기억은 지워지지 않는다 */row(strands,'film').forEach((s,n)=>on1(.7+n*.24,()=>{s.row=K.film;const m=Q.bez(s.p,.5);spray(m[0],m[1],m[2],C.shard,low()?3:7,2.8,{s:.24});chime(1+n,.8);}));
   [3,4,2,5,1,6,0,7].forEach((k,n)=>on1(.9+n*.17,()=>{const q=row(things,'mask').find(v=>v.i===k);if(q)drop(q,C.chip,3,{up:.4,note:7-n});}));on1(1.2,()=>{Q.S.dieTo=1;});
   on1(2.7,()=>{Q.S.goTo=1;for(const q of of(things,'door'))q.tint=[1.12,1.04,.98];foot(dx,dy,{w:.9});/* 필름은 열린 문 곁에서 천천히 돈다 */this.wideTo=2.5;chime(8);});}},

 /* 관리자 권한: 거꾸로 흘러드는 힘과 길어지는 그림자 */
 u205:{
  flow(i){const e=Q.S.e,c=seat(),b=i/7*TAU+.25,x=c.x+Math.cos(b)*5,y=c.y+Math.sin(b)*5,w=Math.sin(this.beat*1.3+i*1.7)*.35;return[V(x,.05,y),V(mix(x,e.x,.35)-Math.sin(b)*(.9+w),.35,mix(y,e.y,.35)+Math.cos(b)*(.9+w)),V(mix(x,e.x,.78)+Math.sin(b)*.7,.7+.25*w,mix(y,e.y,.78)-Math.cos(b)*.7),V(e.x,1.45,e.y)];},
  stream(i,o={}){return strand({p:this.flow(i),row:Q.S.D.K.stream,w:.34,w1:.16,rep:.26,flow:1.1,sway:0,speed:2.2,a:.82,add:.3,kind:'stream',i,...o});},
  shade(o={}){const e=Q.S.e,q=thing({x:e.x-1.25,y:e.y-1.25,cell:Q.S.D.C.shadow,s:this.tall,base:true,rise:0,riseTo:1,speed:1.8,front:0,a:.94,kind:'shadow',...o});return q&&glide(q,(v,j,dt)=>{if(!Q.S)return;const w=near(dt,4);v.x+=(Q.S.e.x-1.25-v.x)*w;v.y+=(Q.S.e.y-1.25-v.y)*w;v.s=this.size;v.rot=Math.sin(this.beat*.7)*.025;},1);},
  open(k){const q=row(things,'doorway').find(v=>v.i===k);if(!q||q.cell===Q.S.D.C.ajar)return;q.cell=Q.S.D.C.ajar;q.move=null;q.rot=0;const[x,y]=[q.x,q.y],c=seat();strand({p:[V(x,.08,y),V(mix(x,c.x,.15),.08,mix(y,c.y,.15)),V(mix(x,c.x,.3),.08,mix(y,c.y,.3)),V(mix(x,c.x,.46),.08,mix(y,c.y,.46))],row:Q.S.D.K.beam,w:.25,w1:.95,speed:2,rep:.1,sway:0,a:.2,add:.5,kind:'crack',i:k});clank(.5);noise(.06,.9,420,260,'bandpass');},
  set(){this.beat=0;this.tall=this.size=3.6;const{C}=Q.S.D;[-.98,.98].forEach((a,i)=>{const[x,y]=free(a,4.9);/* 문손잡이가 천천히 돈다 */thing({x,y,cell:C.shut,s:2.7,base:true,rise:1,flip:!!i,front:0,tint:[.84,.8,.76],kind:'doorway',i,move:v=>{const t=(this.beat+i*2.3)%4.6;v.rot=t<.5?Math.sin(t*44)*.012*(1-t*2):0;}});});wares([[-1.72,C.robe,2.5],[1.75,C.tower,2.7,5.2],[-2.35,C.cctv,2],[2.45,C.cctv,2]],[.82,.8,.76]);Q.S.want=2.2;Q.S.open=2.2;},
  tick(dt){this.beat+=dt;this.size+=(this.tall-this.size)*near(dt,2.4);for(const s of of(strands,'stream'))lay(s,this.flow(s.i));},
  ready(){this.tall=this.size=3.6+Q.S.stage*.7;for(let i=0;i<7;i++)this.stream(i,{grow:1});this.shade({rise:1});for(let k=0;k<Q.S.stage;k++)this.open(k);Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 조용한 방 */noise(.03,1.6,180,120);on1(.5,()=>{clank(.3);});on1(.75,()=>{this.shade();rumble(.9,1.8);});for(let i=0;i<7;i++)on1(.7+i*(sn-1)/7,()=>{this.stream((i*3)%7);chime(i%5,.4);});},
  snap(){const e=Q.S.e;this.size=4.6;for(const s of of(strands,'stream'))s.w=.42;glint(e.x,1.5,e.y,16,.24);noise(.22,.9,260,70);},
  turn(n){const e=Q.S.e;/* 출력을 높일수록 윤곽이 더 또렷해진다 */this.tall=3.6+n*.7;this.size=this.tall+.5;for(const s of of(strands,'stream')){s.w=.36+n*.05;s.flow=1.1+n*.35;}on1(.5,()=>this.open(n-1));glint(e.x,1.5,e.y,10);rumble(1.1,1.2);},
  dead(){const{C}=Q.S.D,home=()=>Q.hero()||seat();
   /* 어느 회로로 새고 있었는지 따라가 하나씩 끊는다. 힘은 돌아온다 */[0,4,1,5,2,6,3].forEach((k,n)=>on1(.4+n*.24,()=>{const s=row(strands,'stream').find(v=>v.i===k);if(!s)return;const m=Q.bez(s.p,.7);glint(m[0],m[1],m[2],4);cut(s,.7,.25).forEach(g=>{g.life=.7;});chime(1+n,.9);thing({x:m[0],y:m[2],h:m[1],cell:C.spark,s:.5,flat:.7,add:.6,in:.05,out:.3,life:1.7,kind:'mote',i:k,move:(q,dt)=>{const p=home(),w=near(dt,3.4);q.x+=(p.x-q.x)*w;q.y+=(p.y-q.y)*w;q.h+=(1.1-q.h)*w;}});}));
   on1(.5,()=>{this.tall=2.6;});on1(1.3,()=>{this.tall=1.2;Q.S.dieTo=1;});on1(2.3,()=>{for(const q of of(things,'shadow')){q.riseTo=0;q.speed=1.4;leave(q,.9);q.out=.6;}});
   /* 억지로 시선을 고정한다. 폭격이 끝난 뒤의 조용한 방 */on1(2.7,()=>{Q.S.goTo=1;const[x,y]=around(0,3.7),[X,Y]=around(.62,3.4);thing({x,y,cell:C.bed,s:2.3,base:true,rise:1,in:.8,front:0,kind:'bed'});thing({x:X,y:Y,cell:C.chair,s:1.35,base:true,rise:1,in:.8,front:0,tint:[.9,.86,.8],kind:'seat'});foot(x-.32,y-.32,{w:1,wait:.3});fall(C.dust,7,{r:3.6,s:.14,over:.8});chime(4,.7);});}},

 /* 중앙 코어 이주실: 흐르다가 되감기는 기억 */
 u206:{
  PLAY:2.3,BACK:.85,
  post(k){return[...around(k?1.12:-1.12,3.75),2.35];},
  web(k){const e=Q.S.e,L=this.post(0),R=this.post(1),h=this.sway;if(k<2){const s=k?R:L,n=k?-1:1;return[V(s[0],s[2]+.75,s[1]),V(mix(s[0],e.x,.35)-.3*n,3.9+h,mix(s[1],e.y,.35)+.3*n),V(mix(s[0],e.x,.8),3.2-h,mix(s[1],e.y,.8)),V(e.x-.35,1.9,e.y-.35)];}return hoop(e.x,e.y,2.05,this.wind*.55+(k-2)*TAU/2,TAU/2.6,.55,2.7);},
  tape(k,o={}){return strand({p:this.web(k),row:Q.S.D.K.tape,w:.42,rep:.2,flow:1,sway:0,speed:2.6,kind:'tape',i:k,...o});},
  line(){const e=Q.S.e,R=this.post(1);return[V(R[0],R[2]-.6,R[1]),V(mix(R[0],e.x,.3)+.5,.9,mix(R[1],e.y,.3)-.5),V(mix(R[0],e.x,.7)+.4,.6,mix(R[1],e.y,.7)+.2),V(e.x+.2,1.2,e.y-.2)];},
  reel(k,o={}){const p=this.post(k),q=thing({x:p[0],y:p[1],h:p[2],cell:Q.S.D.C.reel,s:2.1,in:.3,front:0,tint:[.9,.96,1.02],kind:'reel',i:k,...o});if(q)q.move=v=>{v.rot=-this.wind*(k?1.5:1.9);};return q;},
  slot(i){const a=(i-2)*.5;return[...around(a,this.step>i?4.5:5.1),1.75+back(a)*.5];},
  /* 아무도 들어 있지 않은 몸이 줄에 매달려 있다 */
  vessel(i,o={}){const p=this.slot(i),q=thing({x:p[0],y:p[1],h:7.5,cell:Q.S.D.C.vessel,s:2.35,in:.2,front:0,tint:[.72,.78,.86],kind:'vessel',i,...o});if(!q)return q;q.move=(v,dt)=>{if(!Q.S)return;const w=this.slot(i),k=near(dt,3);v.x+=(w[0]-v.x)*k;v.y+=(w[1]-v.y)*k;v.h+=(w[2]+Math.sin(this.beat*1.1+i)*.06-v.h)*k;v.rot=Math.sin(this.beat*.8+i*1.4)*.035;};q.cord=strand({p:this.cord(q),row:Q.S.D.K.cable,w:.13,grow:1,rep:.4,sway:0,kind:'cord',i,front:0});return q;},
  cord(q){return[V(q.x-.4,8.6,q.y-.4),V(q.x-.25,q.h+3.4,q.y-.25),V(q.x-.1,q.h+2.2,q.y-.1),V(q.x-.06,q.h+.75,q.y-.06)];},
  set(){this.beat=0;this.wind=0;this.sway=0;this.clock=0;this.step=0;this.only=false;const{C}=Q.S.D;wares([[-1.7,C.tankA,2.5],[1.72,C.tankB,2.2],[-2.3,C.rack,2],[2.3,C.box,1.7]],[.82,.88,.94]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;this.sway=Math.sin(this.beat*1.2)*.12;
   /* 기억이 떠오르는 순간과 처음으로 되감기는 순간 */const T=this.PLAY+this.BACK,was=this.clock;if(this.only){this.wind+=dt;this.clock=0;}else{this.clock=(this.clock+dt)%T;const p=this.clock<this.PLAY;this.wind+=p?dt:-dt*this.PLAY/this.BACK;if(was<this.PLAY&&!p){for(const s of of(strands,'tape'))s.flow=-2.6;for(const s of of(strands,'rewind'))s.w=.17;if(Q.S.mode!=='sleep')noise(.05,.7,900,3200,'bandpass');}else if(was>this.clock){for(const s of of(strands,'tape'))s.flow=1;for(const s of of(strands,'rewind'))s.w=.09;if(Q.S.mode!=='sleep')clank(.2);}}Q.S.litTo=(this.wind%60+60)%60;Q.S.lit=Q.S.litTo;
   for(const s of of(strands,'tape'))lay(s,this.web(s.i));for(const s of of(strands,'rewind'))lay(s,this.line());for(const q of of(things,'vessel'))if(q.cord&&!q.loose)lay(q.cord,this.cord(q));},
  rewind(o={}){return strand({p:this.line(),row:Q.S.D.K.thread,w:.09,rep:.7,flow:-2,sway:0,speed:3,add:.4,kind:'rewind',...o});},
  ready(){for(let k=0;k<2;k++)this.reel(k);for(let k=0;k<4;k++)this.tape(k,{grow:1});this.rewind({grow:1});this.step=Q.S.stage>1?5:0;for(let i=0;i<5;i++)this.vessel(i,{h:2});this.wake(Q.S.stage);Q.S.want=6.8;},
  wake(n){for(const q of of(things,'vessel'))q.tint=n?[.95+n*.1,1.04+n*.12,1.1+n*.14]:[.72,.78,.86];},
  intro(sn){Q.S.want=6.8;rumble(.8,2.2);[2,1,3,0,4].forEach((i,n)=>on1(.15+n*.16,()=>{this.vessel(i);noise(.05,.5,500,180);on1(Q.S.t+.5,()=>clank(.4));}));for(let k=0;k<2;k++)on1(.7+k*.18,()=>{this.reel(k);clank(.6);});for(let k=0;k<4;k++)on1(.95+k*.13,()=>this.tape(k));on1(sn-.35,()=>{this.rewind();chime(7,.6);});},
  snap(){const e=Q.S.e;this.clock=this.PLAY-.001;glint(e.x,1.3,e.y,16,.24);spray(e.x,.6,e.y,Q.S.D.C.glass,8,5,{s:.24});for(const q of of(things,'vessel'))q.rot=.2;noise(.2,.9,240,60);},
  turn(n){const e=Q.S.e;this.wake(n);this.clock=this.PLAY-.001;/* 새 그릇으로 옮기려고 몸들이 한 걸음 다가온다 */if(n>1)for(let i=0;i<5;i++)on1(.3+i*.12,()=>{this.step=i+1;clank(.6);});for(const q of of(things,'vessel'))on1(.15+q.i*.08,()=>{glint(q.x,q.h+.3,q.y,3);chime(2+q.i,.5);});spray(e.x,.6,e.y,Q.S.D.C.glass,8,4.4,{s:.22});rumble(1,1.1);},
  dead(){const{C}=Q.S.D;
   /* 되감는 연결 하나만 끊는다 */on1(.5,()=>{for(const s of row(strands,'rewind')){const m=Q.bez(s.p,.5);spray(m[0],m[1],m[2],C.red,10,3.6,{s:.24,add:.6,flat:.6});cut(s,.5,.8);}this.only=true;for(const s of of(strands,'tape'))s.flow=.7;chime(8);clank(.8);});on1(1,()=>{Q.S.dieTo=1;});
   [0,4,1,3,2].forEach((k,n)=>on1(1.1+n*.26,()=>{const q=row(things,'vessel').find(v=>v.i===k);if(!q)return;q.loose=true;if(q.cord){q.cord.to=0;q.cord.speed=2.2;q.cord.life=q.cord.age+.7;}let v=0;q.move=(s,dt)=>{v+=4*dt;s.h=Math.max(1.05,s.h-v*dt);s.rot*=.94;for(let j=0;j<3;j++)s.tint[j]+=(.5-s.tint[j])*near(dt,2.4);};leave(q,1.7);q.out=.8;chime(5-n,.6);clank(.3);}));
   /* 마지막 문 앞에 이르렀다 */on1(2.8,()=>{Q.S.goTo=1;const[x,y]=around(0,5);thing({x,y,cell:C.gate,s:3.6,base:true,rise:0,riseTo:1,speed:1.3,front:0,tint:[.9,.96,1.02],kind:'gate'});foot(x,y,{w:.9,wait:.5});rumble(1.1,1.6);});}},

 /* 기억의 문: 덧대어지는 갑옷과 연결 고리 */
 u203:{
  count(){return 6+3*Q.S.stage;},
  ring(i){const e=Q.S.e,n=this.many,b=i/n*TAU+this.beat*.42,r=1.72+(i%2)*.28;return[e.x+Math.cos(b)*r,.95+(i%3)*.62+(.5-.5*Math.cos(b-Math.PI*.25))*.55,e.y+Math.sin(b)*r,b];},
  plate(i,o={}){const g=around(0,4.3),q=thing({x:g[0],y:g[1],h:2.4,cell:i%2?Q.S.D.C.plateB:Q.S.D.C.plateA,s:1.5,in:.08,kind:'plate',i,...o});if(q)q.move=(v,dt)=>{if(!Q.S)return;const p=this.ring(i),k=near(dt,5);v.x+=(p[0]-v.x)*k;v.h+=(p[1]-v.h)*k;v.y+=(p[2]-v.y)*k;v.flat=.84+.16*Math.abs(Math.cos(p[3]-Math.PI*.25));v.rot=Math.sin(this.beat*.9+i)*.05;};return q;},
  link(k){const e=Q.S.e;return hoop(e.x,e.y,2.5,-this.beat*1.1+k*TAU/3,TAU/3.05,.35,2.9);},
  hold(i){const e=Q.S.e,t=(i-2)/2,g=around(t*.34,4.15);return[V(g[0],3.9-Math.abs(t)*.7,g[1]),V(mix(g[0],e.x,.3),3.4-Math.abs(t)*.4,mix(g[1],e.y,.3)),V(mix(g[0],e.x,.7)+t*.4,2.2,mix(g[1],e.y,.7)-t*.4),V(e.x-.35+t*.3,1.7,e.y-.35-t*.3)];},
  tie(k,o={}){return strand({p:this.link(k),row:Q.S.D.K.hot,w:.3,rep:.36,flow:-.7,sway:0,speed:4,kind:'link',i:k,...o});},
  chain(i,o={}){return strand({p:this.hold(i),row:Q.S.D.K.chain,w:.27,rep:.42,sway:.012,speed:3,kind:'chain',i,front:0,...o});},
  set(){this.beat=0;this.many=6;const{C}=Q.S.D,[x,y]=around(0,4.4);thing({x,y,cell:C.gate,s:4.7,base:true,rise:.5,riseTo:.5,speed:1.5,front:0,tint:[.74,.7,.8],kind:'gate'});wares([[-1.55,C.doorA,2.2],[1.55,C.doorB,2.2],[-2.2,C.clock,1.9],[2.2,C.doorC,2.2]],[.76,.74,.82]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'link'))lay(s,this.link(s.i));for(const s of of(strands,'chain'))lay(s,this.hold(s.i));},
  ready(){for(const q of of(things,'gate'))q.rise=q.riseTo=1;this.many=this.count();for(let i=0;i<this.many;i++){const q=this.plate(i),p=this.ring(i);if(q){q.x=p[0];q.h=p[1];q.y=p[2];}}for(let k=0;k<3;k++)this.tie(k,{grow:1});for(let i=0;i<5;i++)this.chain(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 거대한 문이 몸을 일으킨다 */rumble(1.4,2.6);for(const q of of(things,'gate'))on1(.2,()=>{q.riseTo=1;});for(let k=0;k<4;k++)on1(.3+k*.32,()=>{const[x,y]=around(rnd(.6,-.6),4);spray(x,.3,y,Q.S.D.C.chip,4,3.6,{s:.28});thump(.6);shake(.16);});for(let i=0;i<5;i++)on1(.8+i*.1,()=>{this.chain(i);clank(.5);});for(let i=0;i<6;i++)on1(sn-.75+i*.11,()=>{this.plate(i);clank(.8);});},
  snap(){const e=Q.S.e;for(let k=0;k<3;k++)on1(Q.S.t+k*.08,()=>{this.tie(k);clank(.9);});glint(e.x,1.4,e.y,14,.26);spray(e.x,.4,e.y,Q.S.D.C.chip,12,5.4,{s:.3});},
  turn(n){const e=Q.S.e,from=this.many;/* 갑옷이 한 겹 더 덧대어진다 */this.many=6+3*n;for(let i=from;i<this.many;i++)on1(.3+(i-from)*.2,()=>{this.plate(i);clank(1.1);thump(.6);shake(.2);});for(const s of of(strands,'chain'))pluck(s,.12);for(const s of of(strands,'link'))s.w=.3+n*.04;glint(e.x,1.4,e.y,10);rumble(1.1,1.2);},
  dead(){const{C}=Q.S.D,c=seat(),[gx,gy]=around(0,4);
   /* 되풀이하게 만드는 고리만 정확히 끊는다 */on1(.45,()=>{for(const s of row(strands,'link')){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],6,.26);cut(s,.5,.7);}chime(8);clank(1.2);Q.S.flash=.5;});
   row(things,'plate').forEach((q,n)=>on1(.85+n*.135,()=>drop(q,C.chip,low()?1:3,{up:.8,note:n})));row(strands,'chain').forEach((s,n)=>on1(1+n*.24,()=>{cut(s,.62,.35);clank(.5);}));on1(1.6,()=>{Q.S.dieTo=1;});
   /* 문은 그대로 두고, 안쪽에서 아이가 걸어 나온다 */on1(2.3,()=>{Q.S.goTo=1;for(const q of of(things,'gate'))q.tint=[1,.96,.98];foot(gx,gy,{w:1});const to=around(0,2.3);thing({x:gx,y:gy,cell:C.child,s:1.6,base:true,rise:1,in:.7,front:0,kind:'child',move:(q,dt)=>{const d=Math.hypot(to[0]-q.x,to[1]-q.y);if(d<.05){q.h=0;return;}const k=Math.min(1,.95*dt/d);q.x+=(to[0]-q.x)*k;q.y+=(to[1]-q.y)*k;q.h=Math.abs(Math.sin(q.age*6))*.05;}});chime(5);});
   /* 돌아갈 좌표가 안개처럼 흐려진다 */for(let i=0;i<5;i++)on1(2.7+i*.26,()=>{const[x,y]=around(-1.5+i*.75,2.9+(i%2)*.7);thing({x,y,h:1.6+(i%3)*.45,cell:C.digits,s:1.1,vh:.28,a:.85,in:.3,out:.9,life:1.5,front:0,kind:'digits',i});});
   /* 헤어진 동생들의 신발 */on1(3.3,()=>{const[x,y]=around(.55,2.7);thing({x,y,cell:C.shoes,s:1.05,base:true,rise:1,in:.6,front:0,kind:'shoes'});});void c;}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 여섯. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 밟을 때마다 처음처럼 갈라지는 땅. uLit = 걸음(0~1 에서 되감긴다), uGo = 대열 뒤에서 드는 빛 */
 rank:`vec4 scene(vec2 p,float d,float a){float n=fb(p*.9),in1=smoothstep(uOpen,uOpen-1.4,d+(n-.5)*2.);vec2 q=vec2(d*cos(a),d*sin(a));vec4 o=vec4(mix(vec3(.15,.12,.09),vec3(.42,.34,.25),n),in1*.86);float tr=0.;for(int i=0;i<2;i++){float r=i==0?4.35:5.35;tr=max(tr,smoothstep(.62,.4,abs(d-r))*step(-.2,q.x));}o=over(o,vec3(.05,.04,.035),tr*in1*.55);float pr=smoothstep(.3,.16,abs(fract(a/.18-uLit*2.)-.5))*smoothstep(.5,.3,min(abs(d-4.35),abs(d-5.35)));o=over(o,vec3(.36,.31,.24),pr*in1*step(.0,q.x)*.5*(1.-uDie));
 float cr=abs(fb(p*1.25+11.)-.5),k=fract(uLit*2.),w=(.012+.05*smoothstep(0.,.35,k)*smoothstep(1.02,.86,k)*(1.+.5*uStage))*(1.-uDie)+.006;w*=smoothstep(6.6,2.,d);o=over(o,vec3(.44,.37,.28),smoothstep(w+.03,w,cr)*in1*.6);o=over(o,vec3(.012,.01,.012),smoothstep(w,w-.012,cr)*in1);/* R3866: 갈라진 진창의 속은 용암이 아니라 탐조등을 받은 흙탕물 */o=over(o,vec3(.52,.47,.27),smoothstep(w*.8,.0,cr)*in1*(.26+.12*uStage+.22*uFlash)*(1.-uDie));
 if(uGo>0.){float g=smoothstep(2.6,.2,length((q-vec2(3.6,0.))*vec2(.9,1.)));o=over(o,vec3(1.,.78,.46),g*.72*uGo);float s=smoothstep(.5,.0,abs(q.y)-(3.6-q.x)*.34)*smoothstep(-1.5,3.,q.x)*step(q.x,3.7);o=over(o,vec3(1.,.8,.5),s*.3*uGo);}return o;}`,
 /* 겹겹이 닫힌 성벽의 도면. uStage 만큼 줄이 늘고 두꺼워진다. uGo = 가려 두었던 자리의 불빛 */
 keep:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*cos(a),d*sin(a)),s=abs(p);float m=max(s.x,s.y),in1=smoothstep(uOpen,uOpen-.9,max(m*.96,d*.86));vec4 o=vec4(.028,.034,.05,in1*.72);float n=ns(p*3.)*.5+ns(p*9.)*.25;float line=0.,glow=0.;for(int i=0;i<6;i++){float f=float(i),r=1.15+f*.82,on=f<3.5+uStage?1.:.25;float gate=step(.34,abs(mod(f,2.)<.5?p.x:p.y)),e=abs(m-r-.05*uStage*sin(uT*1.6-f));line=max(line,smoothstep(.085+.035*uStage,.05,e)*mix(.35,1.,gate)*on);glow=max(glow,smoothstep(.5,.0,e)*on);}float run=smoothstep(.8,1.,sin(m*3.4+uT*(1.6+.7*uStage))*.5+.5);
 o=over(o,vec3(.16,.22,.34),glow*in1*.4);o=over(o,mix(vec3(.3,.35,.44),vec3(.7,.82,.98),run),line*in1*(.8-.15*n)*(1.-uDie*.6));o=over(o,vec3(1.,.3,.18),line*run*in1*clamp(uStage*.42+.5*uFlash,0.,1.)*(1.-uDie));float dg=smoothstep(.06,.02,abs(s.x-s.y))*step(1.15,m);o=over(o,vec3(.3,.36,.46),dg*in1*.5);for(int i=0;i<4;i++){vec2 c=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)*2.79;float r=length(p-c);o=over(o,vec3(.5,.58,.7),smoothstep(.3,.26,r)*in1*.8);o=over(o,vec3(.03,.035,.05),smoothstep(.2,.16,r)*in1);}
 if(uGo>0.)o=over(o,vec3(1.,.76,.46),smoothstep(3.4,.2,length(q-vec2(4.1,0.)))*.8*uGo);return o;}`,
 /* 필름처럼 늘어선 칸. 하나씩 검게 지워진다. uDie = 칠이 벗겨짐, uGo = 열린 문에서 드는 빛 */
 erase:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*cos(a),d*sin(a));float in1=smoothstep(uOpen,uOpen-.9,d);float R=floor(q.x/1.25+.5),sp=mod(R,2.)<.5?1.:-1.,X=q.y+sp*uT*.22*(1.-uDie*.6);vec2 c=vec2(floor(X/1.5),R),f=vec2(fract(X/1.5)-.5,(q.x/1.25+.5-R)-.5);float fr=smoothstep(.47,.44,abs(f.x))*smoothstep(.36,.33,abs(f.y)),h=h1(c+3.);vec4 o=vec4(.03,.024,.026,in1*.82);vec3 im=mix(vec3(.14,.075,.045),vec3(.46,.26,.15),smoothstep(-.3,.34,f.y+.2*(h-.5)));float who=smoothstep(.07,.05,length((f-vec2((h-.5)*.4,.06))*vec2(1.2,1.)))+smoothstep(.12,.1,abs(f.x-(h-.5)*.4))*step(f.y,-.02);im=mix(im,vec3(.05,.03,.035),clamp(who,0.,1.)*.85);
 float ed=smoothstep(.02,.0,abs(abs(f.y)-.36))+smoothstep(.02,.0,abs(abs(f.x)-.47))*step(abs(f.y),.36);o=over(o,im,fr*in1*(.5+.3*uLit));float bl=step(h1(c+9.),.3+.26*uStage)*(1.-uDie),sw=smoothstep(-.02,.02,bl*1.1-.05-(f.x+.5)*step(.98,h));o=over(o,vec3(.006,.006,.01),fr*in1*sw*bl*.95);o=over(o,vec3(.5,.44,.4),clamp(ed,0.,1.)*in1*.42);float hole=smoothstep(.1,.07,abs(abs(f.y)-.43)*2.)*step(.22,abs(fract(X*4.)-.5));o=over(o,vec3(.6,.54,.5),hole*in1*.4);
 o=over(o,vec3(1.,.4,.24),fr*in1*uFlash*.35);float cone=smoothstep(.9,.0,abs(q.y)-(4.6-q.x)*.42)*smoothstep(-3.4,4.,q.x)*step(q.x,4.7);o=over(o,vec3(1.,.62,.32),cone*(.16+.5*uGo)*in1);return o;}`,
 /* 바닥에서 뜨는 거대한 눈. 눈동자가 영웅을 따라온다. uDie = 눈이 감긴다, uGo = 조용한 방의 등불 */
 gaze:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float L=min(uOpen,5.6),k=1.-uDie,bk=1.-.9*smoothstep(.06,.0,abs(fract(uT*.13)-.5)-.0)*step(.5,k);float lid=max(.0,(1.-pow(abs(q.x)/L,2.)))*L*.56*k*bk;float e=abs(q.y+uDie*.85*(1.-pow(min(1.,abs(q.x)/L),2.)))-lid,in1=smoothstep(.06,-.06,e)*step(abs(q.x),L);float disc=smoothstep(uOpen,uOpen-1.3,d+(fb(p)-.5)*1.4);vec4 o=vec4(.05,.036,.03,disc*.78);float ry=smoothstep(.05,.02,abs(fract(a/6.2832*36.)-.5)*d*.16)*smoothstep(.1,.9,e)*smoothstep(6.6,4.,d);o=over(o,vec3(.46,.32,.16),ry*disc*.55);
 vec2 w=uWho.zw,wu=vec2(w.x-w.y,-(w.x+w.y))*.7071;vec2 c=clamp(wu*.42,vec2(-1.7,-.9),vec2(1.7,.9))*k;vec2 g=q-c;float r=length(g),an=atan(g.y,g.x),ir=1.75,pu=.62+.16*uStage+.05*sin(uT*2.)+.25*uFlash;float vn=smoothstep(.035,.0,abs(fb(vec2(an*2.2,r*.8)+4.)-.5))*smoothstep(1.7,3.8,r);vec3 col=mix(vec3(.62,.54,.42),vec3(.36,.2,.14),smoothstep(1.2,4.6,length(q)));col=mix(col,vec3(.62,.1,.05),vn*(.6+.2*uStage));float fi=ns(vec2(an*14.,r*2.2))*.6+ns(vec2(an*34.,r*3.))*.4;vec3 iris=mix(vec3(.34,.15,.03),vec3(1.,.72,.24),fi*smoothstep(ir,pu,r)+.18);col=mix(col,iris,smoothstep(ir+.03,ir-.05,r));col=mix(col,vec3(.05,.02,.02),smoothstep(.12,.0,abs(r-ir))*.85);col=mix(col,vec3(.006,.004,.008),smoothstep(pu+.05,pu-.03,r));col=mix(col,vec3(1.,.96,.86),smoothstep(.2,.12,length(g-vec2(-.5,.5)))*.85);
 col*=mix(.42,1.,smoothstep(.0,.9,-e));o=over(o,col,in1*.86);o=over(o,vec3(.02,.012,.012),smoothstep(.17,.06,abs(e))*step(abs(q.x),L)*disc*.95);o=over(o,vec3(.86,.58,.26),smoothstep(.05,.0,abs(e-.17))*step(abs(q.x),L*.98)*disc*.6);if(uGo>0.)o=over(o,vec3(1.,.74,.42),smoothstep(3.6,.2,length(q-vec2(0.,3.4)))*.66*uGo);return o;}`,
 /* 두 릴과 그 사이를 도는 테이프. uLit = 감긴 만큼(앞으로 갔다가 되돌아온다) */
 spool:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float in1=smoothstep(uOpen,uOpen-1.,d);vec4 o=vec4(.02,.035,.05,in1*.76);float gd=smoothstep(.02,.0,min(abs(fract(p.x*.8)-.5),abs(fract(p.y*.8)-.5)));o=over(o,vec3(.1,.18,.23),gd*in1*.4);float t=uLit;for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 g=q-vec2(s*3.1,.0);float r=length(g),an=atan(g.y,g.x)+t*1.4,R=1.75;float ho=smoothstep(.34,.3,length(vec2(mod(an+.6283,1.2566)-.6283,1.)*vec2(r,0.)+vec2(0.,r-1.02)));float rim=smoothstep(.06,.02,abs(r-R))+smoothstep(.05,.02,abs(r-.32));o=over(o,vec3(.16,.24,.3),smoothstep(R,R-.05,r)*in1*.8);o=over(o,vec3(.01,.02,.03),ho*in1*.9);o=over(o,vec3(.55,.86,.92),clamp(rim,0.,1.)*in1*.9);o=over(o,vec3(.4,.95,1.),smoothstep(.2,.1,r)*in1);}
 float tp=9.,u=0.;if(abs(q.x)<3.1){tp=abs(abs(q.y)-1.95-.12*sin(q.x*1.4));u=q.x*sign(q.y);}else{vec2 g=q-vec2(sign(q.x)*3.1,0.);tp=abs(length(g)-1.95);u=(sign(q.x)*3.1+atan(g.x*sign(q.x),g.y*sign(q.x))*0.)+atan(g.y,abs(g.x))*-1.95*sign(q.x);}float band=smoothstep(.32,.24,tp),cl=fract((u-t*2.4)*.72),fr=smoothstep(.47,.4,abs(cl-.5))*smoothstep(.2,.14,tp);o=over(o,vec3(.01,.015,.02),band*in1*.95);o=over(o,mix(vec3(.12,.38,.44),vec3(.62,1.,1.),smoothstep(.2,.8,cl)),fr*in1*(.7+.1*uStage));o=over(o,vec3(.42,.72,.8),smoothstep(.05,.0,abs(tp-.27))*in1*.55);
 float ds=smoothstep(.05,.02,abs(d-5.6));o=over(o,vec3(.4,.76,.84),ds*in1*.6);o=over(o,vec3(1.,.26,.2),smoothstep(1.7,.2,d)*(.2+.12*uStage+.4*uFlash)*in1*(1.-uDie));if(uGo>0.)o=over(o,vec3(.72,.95,1.),smoothstep(3.6,.3,length(q-vec2(0.,4.8)))*.6*uGo);return o;}`,
 /* 거꾸로 도는 시계와 문지방의 돌. uGo = 문 안쪽에서 드는 빛과 안개 */
 hinge:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.1),in1=smoothstep(uOpen,uOpen-1.,d+(n-.5)*.9);float rg=floor(d/1.1),of=mod(rg,2.)*.5,nb=6.+rg*6.,u=a/6.2832*nb+of;vec2 f=vec2(abs(fract(u)-.5)*d*6.2832/nb,abs(fract(d/1.1)-.5)*1.1);float ed=min(d*3.1416/nb-f.x,.55-f.y),id=h1(vec2(floor(u),rg));vec4 o=vec4(mix(vec3(.09,.07,.12),vec3(.2,.165,.25),id*.6+n*.4),in1*.8);o=over(o,vec3(.018,.012,.026),smoothstep(.07,.03,ed)*in1);o=over(o,vec3(.42,.36,.5),smoothstep(.05,.0,abs(ed-.1))*in1*.35);
 float k=1.-uDie;for(int i=0;i<12;i++){float b=float(i)*.5236;vec2 g=q-vec2(sin(b),cos(b))*4.55;float t=abs(dot(g,vec2(cos(b),-sin(b)))),l=abs(dot(g,vec2(sin(b),cos(b))));o=over(o,vec3(.86,.74,.9),smoothstep(.09,.05,t)*smoothstep(mod(float(i),3.)<.5?.42:.24,.18,l)*in1*(.55+.35*k));}float ring=min(abs(d-5.1),abs(d-3.95));o=over(o,vec3(.66,.54,.72),smoothstep(.05,.02,ring)*in1*.8);
 for(int i=0;i<2;i++){float b=-uT*(i==0?.55:2.2)*(1.+.5*uStage)*k,L=i==0?2.7:3.8;vec2 e=vec2(sin(b),cos(b));float s=dot(q,e),t=abs(dot(q,vec2(e.y,-e.x)));o=over(o,mix(vec3(.5,.42,.56),vec3(1.,.34,.24),k),smoothstep(.09,.05,t-(1.-s/L)*.07)*step(0.,s)*step(s,L)*in1*.9);float tr=mod(a-b,6.2832)/6.2832;o=over(o,vec3(.9,.16,.14),smoothstep(.16,.0,tr)*step(d,L)*in1*.3*k);}float cr=abs(fb(p*1.6+5.)-.5);o=over(o,vec3(1.,.34,.2),smoothstep(.02,.0,cr)*in1*k*(.16*uStage+.5*uFlash));
 if(uGo>0.){float cone=smoothstep(.9,.0,abs(q.x)-(5.-q.y)*.4)*smoothstep(-3.,4.,q.y)*step(q.y,5.);o=over(o,vec3(1.,.86,.66),cone*.62*uGo);float fg=smoothstep(.45,.8,fb(p*.9+vec2(uT*.3,-uT*.2)));o=over(o,vec3(.8,.76,.9),fg*in1*.42*uGo);}return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 u201:[{id:'u201-mid',name:'되감기는 행진',K:{barb:0,smoke:1,beam:2,wire:3},C:{left:0,right:1,drone:2,shell:3,bunker:4,lamp:5,cross:6,wall:7,mud:8,spark:9,smoke:10,child:11},tint:[.045,.036,.026],ground:'rank',seat:SEAT,dead:5.4,tall:.9,far:.92},[1,.78,.46]],
 u202:[{id:'u202-mid',name:'감싸 쥐는 손',K:{chain:0,mist:1,beam:2,hot:3},C:{grip:0,open:1,wall:2,shields:3,tent:4,pump:5,winch:6,lamp:7,metal:8,spark:9,warm:10,dust:11},tint:[.026,.034,.055],ground:'keep',seat:SEAT,dead:5.2,tall:1.1,far:.92},[.72,.84,1]],
 u204:[{id:'u204-mid',name:'지워지는 얼굴',K:{film:0,bar:1,beam:2,sight:3},C:{door:0,turret:1,shield:2,siren:3,fear:4,weep:5,blank:6,panel:7,shard:8,spark:9,chip:10,ash:11},tint:[.04,.03,.03],ground:'erase',seat:SEAT,dead:5.2,tall:.9,far:.94},[1,.66,.42]],
 u205:[{id:'u205-mid',name:'거꾸로 흐르는 힘',K:{stream:0,shade:1,beam:2,thread:3},C:{shadow:0,shut:1,ajar:2,bed:3,robe:4,tower:5,cctv:6,chair:7,metal:8,spark:9,red:10,dust:11},tint:[.05,.036,.022],ground:'gaze',seat:SEAT,dead:5.4,tall:1.2,far:.92,dim:.4},[1,.76,.36]],
 u206:[{id:'u206-mid',name:'되감는 선',K:{tape:0,cable:1,beam:2,thread:3},C:{vessel:0,reel:1,tankA:2,tankB:3,rack:4,shields:5,box:6,gate:7,glass:8,spark:9,red:10,ash:11},tint:[.018,.04,.055],ground:'spool',seat:SEAT,dead:5.4,tall:1,far:.92},[.56,.96,1]],
 u203:[{id:'u203-boss',name:'연결 고리',K:{chain:0,hot:1,beam:2,mist:3},C:{gate:0,plateA:1,plateB:2,clock:3,doorA:4,doorB:5,doorC:6,child:7,digits:8,chip:9,spark:10,shoes:11},tint:[.045,.032,.065],ground:'hinge',seat:SEAT,dead:5.8,tall:1.2,far:.9},[.9,.72,1]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2958/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2958__=Object.freeze({revision:'R2958',zones:Object.keys(SCENES)});
})();
