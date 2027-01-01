/* R2960 5부 앞 다섯 보스의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956 것을 쓰고 방만 더한다.
 *  과로의 수문장: 사람들에게서 빠져나온 시간이 검은 모래가 되어 관문으로 빨려 든다. 끝에는 흐름이 하나씩 멎고, 거둔 모래가 어디로 흘러갔는지 그 통로가 드러난다
 *  대수문장 01: 네 석상을 잇는 일곱 줄의 동력에 명령판이 하나씩 켜진다. 동력을 하나씩 끊을 때마다 빨려 들던 모래가 가늘어진다
 *  대수문장 02: 큰 진자 셋이 어긋나게 흔들리고, 한 명령이 꺼지기 전에 다음 명령이 켜진다. 끝에는 진자가 차례로 멎고 숲 너머로 길이 난다
 *  대수문장 04: 쓰다 만 편지와 덜 마른 그림이 차가운 용광로로 빨려 든다. 배관은 그대로 두고 화로에 맞닿은 이음매만 끊으면 불이 꺼지고 편지가 돌아 나온다
 *  대수문장 05: 거대한 신경이 보스와 영웅을 한데 잇고 신호가 달린다. 다음 신호가 오기 전의 짧은 공백에 연결이 하나씩 풀린다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2960/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit;if(!F?.add||!F.kit||!U)return;const Q=F.kit,{row,leave,drop}=U,{V,clamp,mix,rnd,TAU,strands,things,strand,kick,pluck,cut,thing,spray,fall,free,around,seat,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const SX=Math.SQRT1_2,lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];};
/* 앞은 낮고 뒤는 높게 기운 고리의 한 토막 */
const hoop=(x,y,r,b,d,lo,hi)=>{const q=4/3*Math.tan(d/4)*r,P=u=>{const c=.5-.5*Math.cos(u-Math.PI*.25);return[x+Math.cos(u)*r,mix(lo,hi,c*c),y+Math.sin(u)*r];},a=P(b),z=P(b+d),m=P(b+d*.34),n=P(b+d*.66);return[a,[a[0]-Math.sin(b)*q,m[1],a[2]+Math.cos(b)*q],[z[0]+Math.sin(b+d)*q,n[1],z[2]-Math.cos(b+d)*q],z];};
const near=(k,r)=>1-Math.exp(-k*r),wares=(L,tint)=>L.forEach(([a,cell,s,r=5,flip=a>0],i)=>{const[x,y]=free(a,r);thing({x,y,cell,s,base:true,rise:1,flip,tint,front:0,kind:'ware',i});});
const glint=(x,h,y,n,s=.2)=>spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6}),gone=q=>q.life<Infinity;
/* 끊기 전에 잠깐 가늘어지며 멎는다 */const fade=(s,t=.7)=>{s.to=0;s.speed=1/t;leave(s,t+.1);};

const ACTS={
 /* 과로의 수문장: 관문으로 빨려 드는 검은 모래 */
 kair04:{
  posts:[-1.02,1.02,-1.5,1.5,-2.02,2.02],
  mouth(){const[x,y]=around(0,3.75);return[x,1.5,y];},
  /* 사람에게서 빠져나온 시간이 바닥을 쓸고 보스 곁을 지나 관문으로 든다 */
  drain(i){const a=this.posts[i],[x,y]=this.spot(i),m=this.mouth(),w=Math.sin(this.beat*1.1+i*1.7)*.22,s=a>0?1:-1,[u,v]=around(a*.55,2.7+w);return[V(x,.75,y),V(mix(x,u,.55)+w,.2,mix(y,v,.55)-w),V(u-s*.2,.25+.2*w,v+s*.2),V(m[0]+s*.12,m[1],m[2]-s*.12)];},
  spot(i){return this.at[i]||=free(this.posts[i],4.5);},
  flow(i,o={}){return strand({p:this.drain(i),row:Q.S.D.K.sand,w:.3,w1:.46,rep:.24,flow:1.1+.35*Q.S.stage,sway:0,speed:1.9,tone:[1.5,1.42,1.5],kind:'flow',i,...o});},
  person(i,o={}){const[x,y]=this.spot(i),q=thing({x,y,cell:Q.S.D.C.mourner,s:1.75,base:true,rise:1,in:.35,flip:this.posts[i]>0,tint:[.92,.9,.96],kind:'person',i,...o});if(q)q.move=v=>{v.rot=(this.posts[i]>0?-1:1)*(.05+.02*Math.sin(this.beat*2.3+i));};return q;},
  set(){this.beat=0;this.at=[];const{C}=Q.S.D,[x,y]=around(0,5);thing({x,y,cell:C.gate,s:5.2,base:true,rise:1,front:0,tint:[.86,.84,.9],kind:'gate'});/* 활짝 열린 문짝 둘. 관문이 놓인 벽을 따라 비스듬히 선다 */for(const k of[0,1])thing({x:x+(k?2.05:-2.05),y:y+.25,cell:k?C.right:C.leaf,s:3.3,base:true,rise:1,front:0,tint:[.9,.88,.94],kind:'leaf',i:k});wares([[-2.5,C.clock,2.2,4.8],[2.5,C.glass,1.9,4.8],[-1.26,C.clock,2.3,5.6],[1.26,C.lamp,2.1,5.6]],[.84,.82,.88]);for(let i=0;i<4;i++)this.person(i);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'flow'))lay(s,this.drain(s.i));Q.S.litTo=Q.S.mode==='dead'&&Q.S.t>2.2?0:1;},
  ready(){const n=4+Q.S.stage;for(let i=0;i<n;i++){if(!row(things,'person').some(q=>q.i===i))this.person(i);this.flow(i,{grow:1});}Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.8,2.2);/* 시계 소리가 한 번, 그다음은 모래 흐르는 소리뿐 */on1(.1,()=>clank(.5));for(let i=0;i<4;i++)on1(.35+i*.26,()=>{this.flow(i);noise(.07,1,2400,700);const q=row(things,'person')[i];if(q)spray(q.x,.8,q.y,Q.S.D.C.grain,3,2,{s:.16});});on1(sn-.5,()=>{const m=this.mouth();spray(m[0],m[1],m[2],Q.S.D.C.grain,low()?4:9,3.4,{s:.22});rumble(1,1);});},
  snap(){const e=Q.S.e;spray(e.x,.3,e.y,Q.S.D.C.grain,low()?6:14,5,{s:.26});glint(e.x,1.4,e.y,9,.22);for(const s of of(strands,'flow')){s.w=.42;s.w1=.6;kick(s,0,3,0);}noise(.22,1,1800,220);},
  turn(n){const e=Q.S.e,i=3+n;/* 한 사람이 더 관문 앞으로 끌려온다 */on1(.25,()=>{const q=this.person(i);if(q)glint(q.x,1,q.y,4);});on1(.6,()=>{this.flow(i);clank(.9);});for(const s of of(strands,'flow')){s.flow=1.1+n*.35;s.w=.3+n*.06;s.w1=.46+n*.08;}spray(e.x,.3,e.y,Q.S.D.C.grain,10,4.6,{s:.26});rumble(1.1,1.3);},
  dead(){const{C,K}=Q.S.D;
   /* 멎는 것은 흐름이다. 관문은 부수지 않는다 */row(strands,'flow').forEach((s,n)=>on1(.45+n*.28,()=>{const m=Q.bez(s.p,.35);spray(m[0],m[1]+.1,m[2],C.grain,low()?2:5,1.8,{s:.2});glint(m[0],m[1],m[2],3);fade(s,.5);noise(.06,.6,900,200);const q=row(things,'person').find(v=>v.i===s.i);if(q){q.move=null;q.rot=0;q.tint=[1.16,1.08,.98];chime(2+n,.7);}}));on1(1.4,()=>{Q.S.dieTo=1;});
   /* 거둔 모래가 흘러간 통로 */on1(2.5,()=>{Q.S.goTo=1;const m=this.mouth();for(let k=0;k<3;k++){const s=(k-1)*.42,[x,y]=around(1.02+k*.13,5.9);strand({p:[V(m[0]+s*.4,m[1]*.5,m[2]-s*.4),V(m[0]+1.2,.25,m[2]-.3+s),V(x-1.2+s,.18,y+.6),V(x,.12,y)],row:k===1?K.hour:K.sand,w:k===1?.12:.3,rep:k===1?.6:.24,flow:1.2,sway:0,speed:1.5,wait:k*.18,front:0,kind:'channel',i:k});}foot(m[0],m[2],{w:.9});rumble(1,1.6);chime(6);});}},

 /* 대수문장 01: 석상을 잇는 동력과 일곱 명령 */
 kair05:{
  posts:[-1.42,-.52,.52,1.42],on:[3,5,7],pairs:[[1,2],[0,1],[2,3],[0,-1],[3,-1],[1,-1],[2,-1]],
  knee(k){const[x,y]=k<0?[Q.S.e.x-.2,Q.S.e.y-.2]:this.at[k];return V(x,k<0?1.7:2.55,y);},
  span(i){const[a,b]=this.pairs[i],p=this.knee(a),q=this.knee(b),d=Math.sin(this.beat*1.4+i)*.07,sag=b<0?.35:-.75;return[p,V(mix(p[0],q[0],.33),mix(p[1],q[1],.33)-sag+d,mix(p[2],q[2],.33)),V(mix(p[0],q[0],.67),mix(p[1],q[1],.67)-sag-d,mix(p[2],q[2],.67)),q];},
  link(i,o={}){return strand({p:this.span(i),row:Q.S.D.K.link,w:.2,rep:.36,flow:.8,sway:0,speed:3.2,kind:'link',i,...o});},
  /* 명령판은 줄마다 하나. 켜지면 떠올라 흔들린다 */
  edict(i,o={}){const a=(i-3)*.36,[x,y]=around(a,3.7),q=thing({x,y,h:7.5,cell:Q.S.D.C.edict,s:1.05,in:.2,front:0,kind:'edict',i,...o});if(!q)return q;q.to_=2.75+.75*Math.cos(a);q.move=(v,dt)=>{const w=near(dt,3.4);v.h+=(v.to_+Math.sin(this.beat*1.2+i*1.3)*.09-v.h)*w;v.rot=Math.sin(this.beat*.9+i)*.05;};return q;},
  vein(){const e=Q.S.e,[x,y]=around(0,5.4);return[V(e.x,.25,e.y),V(mix(e.x,x,.3)+.5,.2,mix(e.y,y,.3)-.5),V(mix(e.x,x,.7)-.5,.22,mix(e.y,y,.7)+.5),V(x,.3,y)];},
  set(){this.beat=0;this.cuts=0;this.at=this.posts.map(a=>free(a,4.75));const{C}=Q.S.D;this.at.forEach(([x,y],i)=>thing({x,y,cell:C.knight,s:3,base:true,rise:1,flip:i>1,front:0,tint:[.72,.7,.74],kind:'knight',i}));wares([[-2,C.throne,2.1,4.8],[2,C.jackpot,1.9,4.8],[-2.5,C.scale,2,4.6],[2.5,C.mourner,1.7,4.6]],[.82,.8,.8]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'link'))lay(s,this.span(s.i));for(const s of of(strands,'vein')){lay(s,this.vein());const w=.16+.075*Math.max(0,this.on[Q.S.stage]-this.cuts);s.w+=(w-s.w)*near(dt,5);s.w1=s.w;}const n=of(strands,'link').filter(s=>!gone(s)).length;Q.S.litTo=n/7;for(const q of of(things,'knight')){const live=of(strands,'link').some(s=>!gone(s)&&this.pairs[s.i].includes(q.i)),k=near(dt,5);[1.12,1,.84].forEach((v,j)=>{q.tint[j]+=((live?v:.5+j*.03)-q.tint[j])*k;});}},
  feed(o={}){return strand({p:this.vein(),row:Q.S.D.K.sand,w:.4,rep:.24,flow:1.2,sway:0,speed:1.8,front:0,kind:'vein',...o});},
  ready(){const n=this.on[Q.S.stage];for(let i=0;i<n;i++){this.link(i,{grow:1});this.edict(i,{h:3});}this.feed({grow:1});Q.S.want=6.8;},
  wake(i,d){on1(d,()=>{const a=this.link(i),q=this.edict(i);if(a){const m=Q.bez(a.p,.5);glint(m[0],m[1],m[2],4);}if(q)chime(1+i,.6);clank(.7);});},
  intro(sn){Q.S.want=6.8;rumble(.8,2);on1(.15,()=>this.feed());/* 한 관문이 켜질 때마다 다음 관문이 이어 켜진다 */for(let i=0;i<3;i++)this.wake(i,.4+i*(sn-.9)/3);},
  snap(){const e=Q.S.e;for(const s of of(strands,'link'))pluck(s,.12);glint(e.x,1.7,e.y,12,.24);spray(e.x,.3,e.y,Q.S.D.C.grain,10,5,{s:.26});clank(1.3);},
  turn(n){const e=Q.S.e;for(let i=this.on[n-1];i<this.on[n];i++)this.wake(i,.3+(i-this.on[n-1])*.4);for(const s of of(strands,'link')){pluck(s,.1);s.flow=.8+n*.3;}spray(e.x,.3,e.y,Q.S.D.C.grain,8,4.4,{s:.24});rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   /* 동력 연결부터 하나씩. 끊을 때마다 모래가 준다 */row(strands,'link').sort((a,b)=>b.i-a.i).forEach((s,n)=>on1(.4+n*.3,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],5,.24);cut(s,.5,.5);this.cuts++;clank(.8);chime(7-n,.6);const q=row(things,'edict').find(v=>v.i===s.i);if(q)on1(Q.S.t+.1,()=>drop(q,C.ash,low()?1:3,{up:.3,note:6-n}));}));on1(1.5,()=>{Q.S.dieTo=1;});
   /* 그래도 새어 나가는 모래가 다음 관문을 가리킨다 */on1(3,()=>{Q.S.goTo=1;const[x,y]=around(0,5.4);foot(x,y,{w:.9});chime(8,.7);});}},

 /* 대수문장 02: 어긋난 진자와 겹친 명령 */
 kair06:{
  LEN:5.2,TOP:6.7,posts:[-2.1,-1.5,-.92,.92,1.5,2.1],
  root(i){const[x,y]=around((i-1)*.62,3.1);return[x,this.TOP+(i===1?.5:0),y];},
  /* 셋이 1/3 박자씩 어긋난다. 멎을 때는 아래로 모인다 */
  bob(i,o={}){const r=this.root(i),q=thing({x:r[0],y:r[2],h:9,cell:Q.S.D.C.bob,s:1.75,in:.2,front:0,tint:[.96,.93,.92],kind:'bob',i,...o});if(!q)return q;q.sw=1;q.move=(v,dt)=>{if(!Q.S)return;const r=this.root(i);v.top=r;v.sw+=((v.still?0:1)-v.sw)*near(dt,v.still?2.6:4);v.th=Math.sin(this.beat*(1.7+.12*Q.S.stage)+i*TAU/3)*.62*v.sw;const d=Math.sin(v.th)*this.LEN*.7071;const x=r[0]+d,y=r[2]-d,h=r[1]-Math.cos(v.th)*this.LEN,k=near(dt,14);v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.h+=(h-v.h)*k;v.rot=v.th;};q.rod=strand({p:this.line(q),row:Q.S.D.K.vine,w:.16,grow:1,rep:.3,sway:0,front:0,kind:'rod',i});return q;},
  line(q){const t=q.top||this.root(q.i),x=q.x-Math.sin(q.rot)*.46*q.s*.7071,y=q.y+Math.sin(q.rot)*.46*q.s*.7071,h=q.h+Math.cos(q.rot)*.46*q.s;return[0,.33,.67,1].map(k=>V(mix(t[0],x,k),mix(t[1],h,k),mix(t[2],y,k)));},
  /* 명령의 띠: 꺼지기 전에 다음 것이 켜진다. 겹치는 순간이 있고, 셋 다 꺼진 짧은 공백이 있다 */
  lit(k){if(Q.S.free4497)return 0;/* R4497 풀린 동안은 모두 꺼진다. 공백은 조금 길게 */const T=3.85,t=((this.beat-k*.95)%T+T)%T;return clamp(t*6)*clamp((1.35-t)*6);},
  ring(k){const e=Q.S.e,g=Math.floor(k/3);return hoop(e.x,e.y,1.75+g*.5,(g%2?-1:1)*this.beat*.35+(k%3)*TAU/3+g*.5,TAU/3.15,[.4,.8,.25][g],[2.3,1.6,3.1][g]);},
  band(k,o={}){return strand({p:this.ring(k),row:Q.S.D.K.rule,w:.4,rep:.2,flow:.3,sway:0,speed:4,kind:'rule',i:k,...o});},
  lamp(i){const[x,y]=free(this.posts[i],4.7);thing({x,y,cell:Q.S.D.C.lamp,s:1.9,base:true,rise:1,front:0,tint:[.5,.5,.58],kind:'lamp',i});},
  set(){this.beat=0;const{C}=Q.S.D;wares([[-.62,C.tree,4.4,5.6],[.62,C.tree,4,5.7],[-1.2,C.bare,3.6,5.6],[1.2,C.bare,3.5,5.6],[-2.6,C.stump,1.7,4.6],[2.6,C.steps,1.9,4.6]],[.74,.74,.78]);for(let i=0;i<6;i++)this.lamp(i);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const q of of(things,'bob'))if(q.rod)lay(q.rod,this.line(q));for(const s of of(strands,'rule')){lay(s,this.ring(s.i));const g=Math.floor(s.i/3);s.a=this.off?s.a*(1-near(dt,5)):mix(.16,.95,this.lit(g));}for(const q of of(things,'lamp')){const v=this.off?0:this.lit(q.i%3);q.tint=[.5+.75*v,.5+.7*v,.58+.72*v];}Q.S.litTo=Q.S.lit=this.off?0:Math.max(this.lit(0),this.lit(1),this.lit(2));},
  ready(){this.off=false;for(let i=0;i<3;i++)this.bob(i,{h:2});for(let k=0;k<3+3*Q.S.stage;k++)this.band(k,{grow:1});Q.S.want=6.8;},
  intro(sn){this.off=false;Q.S.want=6.8;/* 째깍임이 셋으로 갈라져 어긋난다 */for(let i=0;i<3;i++){on1(.15+i*.34,()=>{this.bob(i);whoosh(.6);clank(.4);});}for(let k=0;k<3;k++)on1(sn-.7+k*.14,()=>{this.band(k);chime(5+k,.5);});on1(.2,()=>rumble(.7,2));},
  snap(){const e=Q.S.e;glint(e.x,1.5,e.y,12,.22);for(const q of of(things,'bob'))if(q.rod)pluck(q.rod,.1);spray(e.x,.4,e.y,Q.S.D.C.leaf,low()?5:11,4.8,{leaf:true,s:.24});clank(1.2);},
  turn(n){const e=Q.S.e;for(let k=3*n;k<3+3*n;k++)on1(.3+(k%3)*.14,()=>{this.band(k);clank(.6);});for(const q of of(things,'bob'))if(q.rod)pluck(q.rod,.12);spray(e.x,.4,e.y,Q.S.D.C.leaf,8,4.4,{leaf:true,s:.24});rumble(1,1.2);},
  dead(){const{C}=Q.S.D;this.off=false;
   /* 명령이 하나 꺼진다. 다음 틈까지 기다린다. 또 하나가 꺼진다 */[0,1,2].forEach(g=>on1(.45+g*.62,()=>{for(const s of row(strands,'rule'))if(Math.floor(s.i/3)===g||g===2){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],2);fade(s,.4);}const q=row(things,'bob')[g];if(q)q.still=true;clank(.7-g*.15);chime(4-g,.7);}));on1(1.9,()=>{this.off=true;Q.S.dieTo=1;});
   row(things,'bob').forEach((q,i)=>on1(2.6+i*.18,()=>{q.move=null;if(q.rod)fade(q.rod,.4);q.riseTo=1;q.vh=1.2;leave(q,.6);q.out=.5;}));
   /* 숲 너머 길 끝 */on1(2.8,()=>{Q.S.goTo=1;const[x,y]=around(0,4.7);thing({x,y,cell:C.arch,s:4,base:true,rise:0,riseTo:1,speed:1.4,front:0,tint:[.9,.88,.9],kind:'arch'});foot(x,y,{w:.9,wait:.4});fall(C.leaf,6,{r:4,s:.2,over:.8});rumble(.9,1.4);chime(6);});}},

 /* 대수문장 04: 온기 없는 용광로 */
 kair07:{
  ends:[[-1.75,4.9],[-1.02,5.6],[1.02,5.6],[1.75,4.9]],
  door(){const[x,y]=around(-.2,3.95);return[x,.95,y];},
  tube(k){const[a,r]=this.ends[k],[x,y]=around(a,r),d=this.door(),s=k<2?-1:1,[f,g]=around(0,5),w=k%3?.95:1.35,u=f+s*w*SX+.1,v=g-s*w*SX+.1,h=k%3?3.9:2.9;/* 바닥에서 올라와 화로 몸통에 물린다 */return[V(x,0,y),V(mix(x,u,.12),h+.5,mix(y,v,.12)),V(mix(x,u,.6),h+.3,mix(y,v,.6)),V(u,h-.6,v)];},
  pipe(k,o={}){return strand({p:this.tube(k),row:Q.S.D.K.pipe,w:.34,rep:.3,flow:0,sway:0,speed:2.4,front:0,tone:[.95,.95,1],kind:'pipe',i:k,...o});},
  /* 문틈으로 솟는 불. 세 갈래가 서로 다른 숨을 쉰다 */
  tongue(k){const d=this.door(),s=(k-1)*.42,b=.5+.5*Math.sin(this.beat*(3.1+k)+k*2),h=(2.1+1.1*b)*(.7+.3*Q.S.stage)*this.heat,x=d[0]+s,y=d[2]-s,w=Math.sin(this.beat*2.3+k)*.16;return[V(x,.05,y),V(x+w*.4,h*.34,y-w*.4),V(x-w,h*.7,y+w),V(x+w*1.6,h,y-w*1.6)];},
  fire(k,o={}){const s=strand({p:this.tongue(k),row:Q.S.D.K.cold,w:.62,w1:.26,rep:.34,flow:-1.5,sway:.01,speed:3,add:.3,front:0,kind:'blaze',i:k,...o});if(s)s.veil=2;return s;},
  /* 방 어딘가에서 떠올라 화로로 빨려 든다. 다 타지 못한 것이 다시 나타나기를 되풀이한다 */
  page(i,o={}){const q=thing({x:0,y:0,h:1,cell:i%2?Q.S.D.C.paint:Q.S.D.C.letter,s:.72,in:.3,kind:'page',i,...o});if(!q)return q;q.ph=o.ph??i*.37%1;q.a0=((i*1.9)%4.4)-2.2;q.move=(v,dt)=>{if(!Q.S)return;const was=v.ph;v.ph=v.back?Math.max(0,v.ph-dt*.42):(v.ph+dt*(.2+.05*Q.S.stage))%1;if(v.ph<was&&!v.back){v.a0=rnd(2.4,-2.4);const d=this.door();if(Q.S.mode==='fight')glint(d[0],1.2,d[2],1,.16);}const t=v.ph,[x,y]=around(v.a0,4.1),d=this.door(),e=t*t*(3-2*t),j=v.a0>0?1:-1,b=Math.sin(e*Math.PI);v.x=mix(x,d[0],e)+b*.7*j;v.y=mix(y,d[2],e)+b*.7;v.h=mix(.35,d[1],e)+b*1.7;v.s=mix(.78,.34,e*e);v.rot=Math.sin(this.beat*1.6+i)*.5+t*4*j;v.flat=.55+.45*Math.abs(Math.cos(this.beat*1.9+i));v.a=clamp(t*8)*clamp((1-t)*9);};return q;},
  /* 명령선: 벽에서 보스에게로 팽팽하게 당겨진다 */
  cord(i){const a=[-1.95,1.95,-1.3,1.3,-2.5,2.5][i],[x,y]=around(a,5),e=Q.S.e,d=Math.sin(this.beat*2+i)*.05;return[V(x,2.7+(i%3)*.4,y),V(mix(x,e.x,.33),2.4+d,mix(y,e.y,.33)),V(mix(x,e.x,.67),1.9-d,mix(y,e.y,.67)),V(e.x+(a>0?.2:-.2),1.5,e.y-(a>0?.2:-.2))];},
  wire(i,o={}){return strand({p:this.cord(i),row:Q.S.D.K.wire,w:.1,rep:.5,flow:.5,sway:0,speed:3.6,kind:'wire',i,...o});},
  set(){this.beat=0;this.heat=.3;this.heatTo=.3;const{C}=Q.S.D,[x,y]=around(0,5);thing({x,y,cell:C.furnace,s:5,base:true,rise:1,front:0,tint:[.86,.88,.96],kind:'furnace'});wares([[-1.4,C.vat,1.9,5.2],[1.4,C.easel,2,5.2],[-2.2,C.crate,1.5,4.7],[2.2,C.arm,1.9,4.7],[2.62,C.panel,1.8,4.7]],[.82,.84,.92]);for(let k=0;k<4;k++)this.pipe(k,{grow:1});Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;/* R4498 편지가 탈수록 불이 커지고, 셋을 구하면 꺼진다 */if(Q.S.mode==='fight'&&Q.S.fuel4498!==undefined)this.heatTo=Q.S.fuel4498<0?.12:1+.5*Q.S.fuel4498;this.heat+=(this.heatTo-this.heat)*near(dt,3);for(const s of of(strands,'blaze'))lay(s,this.tongue(s.i));for(const s of of(strands,'wire'))lay(s,this.cord(s.i));Q.S.litTo=this.heatTo>0?1:0;},
  ready(){this.heat=this.heatTo=1;for(let k=0;k<3;k++)this.fire(k,{grow:1});for(let i=0;i<5+2*Q.S.stage;i++)this.page(i);for(let i=0;i<2+2*Q.S.stage;i++)this.wire(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 편지 한 통이 먼저 빨려 들어간다 */on1(.1,()=>{this.page(0,{ph:.12});noise(.05,1.2,2600,500);});on1(.95,()=>{this.heatTo=1;for(let k=0;k<3;k++)this.fire(k);noise(.2,1,500,1600,'bandpass');rumble(.9,1.6);});for(let i=1;i<5;i++)on1(1+i*.13,()=>this.page(i,{ph:.02}));for(let i=0;i<2;i++)on1(sn-.45+i*.14,()=>{this.wire(i);clank(.7);});},
  snap(){const d=this.door(),e=Q.S.e;this.heat=1.7;spray(d[0],1.1,d[2],Q.S.D.C.spark,low()?6:14,5,{s:.26,add:.6,flat:.6});glint(e.x,1.5,e.y,8);noise(.22,.9,1600,240);clank(1);},
  turn(n){const e=Q.S.e;this.heat=1.6;for(let i=2*n;i<2+2*n;i++)on1(.3+(i%2)*.18,()=>{this.wire(i);clank(.8);});for(let i=3+2*n;i<5+2*n;i++)on1(.5+(i%2)*.2,()=>this.page(i,{ph:.02}));for(const s of of(strands,'wire'))pluck(s,.12);const d=this.door();spray(d[0],1.1,d[2],Q.S.D.C.ash,8,4.4,{leaf:true,s:.26});glint(e.x,1.5,e.y,6);rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   /* 조여 오던 명령선이 먼저 느슨해진다 */row(strands,'wire').forEach((s,n)=>on1(.35+n*.1,()=>{cut(s,.7,.4);clank(.4);}));
   /* 배관은 그대로 둔다. 화로에 맞닿은 이음매만 */[0,3,1,2].forEach((k,n)=>on1(1+n*.3,()=>{const s=row(strands,'pipe').find(v=>v.i===k);if(!s)return;const m=s.p[3];glint(m[0],m[1],m[2],6,.26);spray(m[0],m[1],m[2],C.grain,low()?2:5,2.4,{s:.2});thing({x:m[0]+.1,y:m[2]+.1,h:m[1],cell:C.spark,s:.8,flat:.7,add:.7,in:.03,out:.3,life:.5,kind:'joint',i:k});const f=n>0&&of(strands,'blaze').find(v=>v.i===n-1);if(f)fade(f,.5);this.heatTo=n<3?1-.25*n:0;clank(1);chime(3+n,.8);}));on1(2,()=>{Q.S.dieTo=1;});
   /* 불이 꺼지자 태워지던 것이 돌아 나온다 */on1(2.5,()=>{Q.S.goTo=1;noise(.05,1.4,300,120);for(const q of of(things,'page')){q.back=true;q.tint=[1.1,1.04,.96];}const d=this.door();foot(d[0],d[2],{w:.8});chime(7,.8);});}},

 /* 대수문장 05: 한 발 앞서 움직이게 하는 신경 */
 kair08:{
  T:2.2,GAP:.42,
  /* 신호가 달리는 동안 1, 다음 신호가 들어오기 직전의 공백에는 0 */
  live(){return this.off?0:this.beat%this.T<this.T-this.GAP?1:0;},
  soma(){const[x,y]=around(0,4.3);return[x,3.1+Math.sin(this.beat*.8)*.08,y];},
  lead(i){const m=this.soma(),e=Q.S.e,d=Math.sin(this.beat*1.2+i*1.9)*.3;if(i<3){const s=(i-1)*.5;return[V(m[0]+s,m[1]-.3,m[2]-s),V(mix(m[0],e.x,.3)+s*1.8+d,3.9-Math.abs(s),mix(m[2],e.y,.3)-s*1.8-d),V(mix(m[0],e.x,.72)+s*1.7,3.1,mix(m[2],e.y,.72)-s*1.7),V(e.x+s*.4,1.75,e.y-s*.4)];}const a=[-1.2,1.2,-1.72,1.72,-2.25,2.25][i-3],[x,y]=around(a,4.4),s=a>0?1:-1;return[V(m[0]+s*.7,m[1]-.5,m[2]-s*.7),V(mix(m[0],x,.35)+s*.3,3.1+d*.6,mix(m[2],y,.35)-s*.3),V(mix(m[0],x,.8)+s*.5,1.5+d,mix(m[2],y,.8)-s*.5),V(x,.05,y)];},
  nerve(i,o={}){return strand({p:this.lead(i),row:Q.S.D.K.nerve,w:i<3?.34:.4,w1:i<3?.24:.16,rep:.22,flow:.5,sway:0,speed:2.6,kind:'nerve',i,front:i<3?null:0,...o});},
  /* 영웅에게 이어진 가는 줄 하나 */
  tie(){const m=this.soma(),p=Q.hero()||seat();return[V(m[0],m[1]+.3,m[2]),V(mix(m[0],p.x,.35),4.7,mix(m[2],p.y,.35)),V(mix(m[0],p.x,.82),3.5,mix(m[2],p.y,.82)),V(p.x-.1,1.45,p.y-.1)];},
  tap(o={}){return strand({p:this.tie(),row:Q.S.D.K.pulse,w:.13,w1:.09,rep:.34,flow:1.8,sway:0,speed:2.6,a:.6,add:.25,kind:'tap',...o});},
  set(){this.beat=0;this.off=false;const{C}=Q.S.D,m=this.soma();thing({x:m[0],y:m[2],h:.35,cell:C.soma,s:3.9,base:true,rise:1,front:0,tint:[.6,.56,.66],kind:'soma',move:(q,dt)=>{q.h=.35+Math.sin(this.beat*.8)*.08;q.rot=Math.sin(this.beat*.5)*.02;const v=Q.S?.mode==='sleep'?0:this.live(),k=near(dt,14);[.6,.56,.66].forEach((b,j)=>{q.tint[j]+=(b+v*[.45,.5,.5][j]-q.tint[j])*k;});}});wares([[-1.5,C.jar,2.2,5.2],[1.5,C.chair,2,5.2],[-2.2,C.board,1.9,4.7],[2.2,C.jar,2,4.7],[-2.62,C.synapse,1.7,4.5],[2.62,C.synapse,1.7,4.5]],[.86,.84,.92]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){const was=this.live();this.beat+=dt;const v=this.live();if(Q.S.mode!=='sleep'&&was!==v&&!this.off){if(v){noise(.04,.16,1800,3600,'bandpass');}else noise(.03,.12,900,300);}for(const s of of(strands,'nerve')){lay(s,this.lead(s.i));if(gone(s))continue;s.row=v&&s.i%2===Math.floor(this.beat/this.T)%2?Q.S.D.K.pulse:Q.S.D.K.nerve;s.flow=v?1.6:0;s.tone=v?null:[.42,.4,.5];}for(const s of of(strands,'tap')){lay(s,this.tie());if(!gone(s))s.a=v?.6:.12;}Q.S.litTo=v;},
  ready(){for(let i=0;i<5+2*Q.S.stage;i++)this.nerve(i,{grow:1});this.tap({grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.7,2);[1,3,4,0,2].forEach((i,n)=>on1(.2+n*.24,()=>{this.nerve(i);noise(.05,.4,700,2200,'bandpass');}));/* 생각하기도 전에 이어진다 */on1(sn-.55,()=>{this.tap();chime(8,.7);const p=Q.hero();if(p)glint(p.x,1.3,p.y,4,.2);});},
  snap(){const e=Q.S.e,m=this.soma();glint(m[0],m[1],m[2],10,.26);glint(e.x,1.6,e.y,8);for(const s of of(strands,'nerve'))pluck(s,.14);spray(e.x,.5,e.y,Q.S.D.C.chip,9,4.8,{s:.24});noise(.2,.8,2800,400);},
  turn(n){const m=this.soma();for(let i=3+2*n;i<5+2*n;i++)on1(.3+(i%2)*.22,()=>{const s=this.nerve(i);if(s)glint(s.p[3][0],.3,s.p[3][2],3);clank(.6);});/* 신호가 촘촘해진다. 그래도 틈은 남는다 */for(const s of of(strands,'nerve'))pluck(s,.12);glint(m[0],m[1],m[2],8);rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   /* 다음 명령이 들어오기 전의 공백. 모든 빛이 한 번에 꺼지고 */on1(.4,()=>{this.off=true;for(const s of row(strands,'nerve')){s.row=Q.S.D.K.nerve;s.flow=0;s.tone=[.42,.4,.5];}noise(.04,.3,600,120);});
   /* 그 틈에 연결이 풀린다. 내 몸에 이어진 것이 먼저다 */on1(.85,()=>{for(const s of row(strands,'tap')){const p=s.p[3];glint(p[0],p[1],p[2],8,.26);cut(s,.85,.5);}chime(8);clank(.7);});
   row(strands,'nerve').reverse().forEach((s,n)=>on1(1.15+n*.17,()=>{const m=Q.bez(s.p,.8);spray(m[0],m[1],m[2],C.chip,low()?1:3,2.2,{s:.18});cut(s,.8,.35);noise(.05,.25,420,140);chime(6-n%6,.4);}));on1(1.6,()=>{Q.S.dieTo=1;});
   on1(2.6,()=>{for(const q of of(things,'soma')){q.move=null;q.tint=[.46,.42,.5];q.riseTo=.55;q.speed=.9;}/* 연결이 닿지 않는 사각지대 */Q.S.goTo=1;const p=Q.hero();if(p)foot(p.x-.1,p.y-.1,{w:.7});chime(4,.8);});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 다섯. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 닳아 가는 시계 바닥. 글자판의 눈금이 모래로 풀려 뒤쪽 관문으로 쓸려 간다(uLit). uGo = 거둔 모래가 흘러간 물길 */
 harvest:`vec4 scene(vec2 p,float d,float a){float n=fb(p*.9),in1=smoothstep(uOpen,uOpen-1.5,d+(n-.5)*2.);vec2 q=vec2(d*sin(a),d*cos(a));vec4 o=vec4(mix(vec3(.06,.056,.07),vec3(.2,.185,.2),n),in1*.8);
 float tk=abs(fract(a/6.2832*60.)-.5)*d*.1047,big=abs(fract(a/6.2832*12.)-.5)*d*.5236,wear=smoothstep(.25,.7,fb(p*1.4+3.)+.18*uStage);float m=smoothstep(.03,.0,.05236*d-tk)*step(4.5,d)*step(d,4.8)+smoothstep(.07,.03,.2618*d-big)*step(4.1,d)*step(d,4.8);m=max(m,smoothstep(.04,.0,abs(d-4.95)));o=over(o,vec3(.66,.6,.52),clamp(m,0.,1.)*(1.-wear*.85)*in1*.75);
 float sp=uT*(.7+.35*uStage),w=fb(vec2(q.x*1.5+.35*sin(q.y*1.1),q.y*.5-sp)),st=smoothstep(.42,.6,w)*smoothstep(5.8,1.4,abs(q.x)+max(0.,-q.y)*.5),gr=h1(floor((q+vec2(0.,-sp*1.4))*24.));o=over(o,mix(vec3(.015,.013,.02),vec3(.12,.11,.14),gr*gr),st*in1*uLit*(1.-uDie)*.9);o=over(o,vec3(1.,.78,.4),step(.985,gr)*st*in1*uLit*(1.-uDie)*.85);
 if(uGo>0.){float c=q.x-.5*sin(q.y*.9)-max(0.,q.y-1.)*.55,b=smoothstep(.8,.55,abs(c))*step(-.5,q.y);float L=smoothstep(6.*uGo,6.*uGo-1.2,q.y+.5);o=over(o,vec3(.02,.017,.026),b*L*in1);o=over(o,vec3(.95,.7,.34),smoothstep(.09,.0,abs(abs(c)-.68))*L*step(-.5,q.y)*in1*.8);o=over(o,vec3(1.,.82,.48),step(.97,h1(floor(vec2(c*22.,(q.y-uT*1.8)*16.))))*b*L*in1);}return o;}`,
 /* 마흔여덟 관문의 표: 두 겹의 돌 고리에 칸이 마흔여덟. 켜진 동력(uLit)만큼 불이 들어오고, 끊길 때마다 꺼진다 */
 circuit48:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.7),in1=smoothstep(uOpen,uOpen-.9,d);vec4 o=vec4(mix(vec3(.075,.06,.045),vec3(.23,.19,.14),n),in1*.82);float u=a/6.2832*24.,id=floor(u),f=fract(u)-.5,r=step(3.35,d);float R=r>.5?4.15:2.75,w=.2618*R*.5,hx=f*.2618*R,hy=d-R;float bx=max(abs(hx)-w*.74,abs(hy)-.42);float k=(r>.5?id+24.:id)/48.,h=h1(vec2(id,r)),on=smoothstep(h-.02,h+.02,uLit*1.02);
 o=over(o,vec3(.03,.022,.018),smoothstep(.08,.0,bx)*in1*.9);o=over(o,mix(vec3(.16,.13,.1),vec3(1.,.62,.22)*(.72+.28*sin(uT*2.+h*20.)),on),smoothstep(.0,-.05,bx)*in1*(.5+.4*on));float gl=step(.4,h1(vec2(floor(hx*13.),floor(hy*13.)+id*7.)))*step(abs(hx),w*.5)*step(abs(hy),.27);o=over(o,mix(vec3(.34,.28,.2),vec3(.2,.07,.0),on),gl*in1*.85);
 float sp=smoothstep(.05,.015,abs(fract(a/6.2832*4.+.125)-.5)*d*1.5708)*step(d,2.2)*step(.6,d)+smoothstep(.05,.0,abs(d-2.2))+smoothstep(.05,.0,abs(d-4.72));o=over(o,mix(vec3(.4,.31,.19),vec3(1.,.7,.3),uLit),clamp(sp,0.,1.)*in1*.75);vec2 q=vec2(d*sin(a),d*cos(a));float wd=.22+.55*uLit,s=smoothstep(wd,wd*.35,abs(q.x+.3*sin(q.y*1.4)))*smoothstep(-.2,.9,q.y)*clamp(uLit*3.+uGo*.7,0.,1.),gr=h1(floor((q-vec2(0.,uT*1.3))*22.));o=over(o,mix(vec3(.014,.012,.02),vec3(.11,.1,.13),gr*gr),s*in1*.9);o=over(o,vec3(1.,.8,.44),step(.975,gr)*s*in1);
 if(uGo>0.)o=over(o,vec3(1.,.76,.4),smoothstep(.9,.0,abs(q.x+.3*sin(q.y*1.4)))*smoothstep(1.,4.8,q.y)*uGo*in1*.5);return o;}`,
 /* 시간의 숲: 잘린 나무의 나이테가 바닥이 된다. 명령이 켜질 때만(uLit) 결이 밝아지고, 셋 다 꺼진 틈에는 어둡다. uGo = 결 사이로 난 길 */
 growth:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.1),wob=d+.34*sin(a*3.+.7)+.2*sin(a*5.+2.)+(n-.5)*.5,in1=smoothstep(uOpen,uOpen-1.3,d+(n-.5)*1.6);float rg=wob*2.5,id=floor(rg),f=abs(fract(rg)-.5),t=h1(vec2(id,4.));vec3 c=mix(vec3(.075,.062,.052),vec3(.27,.225,.18),t*.6+n*.4);vec4 o=vec4(c,in1*.84);o=over(o,vec3(.03,.024,.02),smoothstep(.2,.06,.5-f)*in1*.8);
 float ck=smoothstep(.06,.0,abs(sin(a*4.5+n*2.4))*d*.25)*smoothstep(1.2,4.6,d);o=over(o,vec3(.018,.015,.016),ck*in1*.85);float ms=smoothstep(.56,.72,fb(p*2.1+7.));o=over(o,mix(vec3(.1,.14,.08),vec3(.27,.35,.18),n),ms*in1*.7);
 float k=mod(id,3.),ph=smoothstep(.5,.0,abs(fract(a/6.2832+uT*.1+k/3.)-.5)*2.);o=over(o,vec3(.74,.66,1.),smoothstep(.16,.03,abs(f-.22))*ph*uLit*in1*(.4+.14*uStage+.4*uFlash)*(1.-uDie));
 if(uGo>0.){vec2 q=vec2(d*sin(a),d*cos(a));float c1=q.x+.5*sin(q.y*.8+.5),L=smoothstep(6.4*uGo,6.4*uGo-1.6,q.y+1.);o=over(o,vec3(.42,.38,.35),smoothstep(.75,.55,abs(c1))*L*step(-1.,q.y)*in1*.8);float sl=abs(fract(q.y*1.7+.2*sin(c1*4.))-.5);o=over(o,vec3(.12,.1,.1),smoothstep(.1,.02,.5-sl)*smoothstep(.7,.5,abs(c1))*L*step(-1.,q.y)*in1*.8);o=over(o,vec3(1.,.9,.72),smoothstep(1.6,.0,length(q-vec2(0.,4.4)))*uGo*.5);}return o;}`,
 /* 공방의 쇠판 바닥. 이음새 아래로 푸른 불빛이 비치고(uLit), 화로가 꺼지면 서리처럼 식는다(uDie). uGo = 편지지의 결 */
 workshop:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a)),g=p*vec2(.78,1.3);g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),f=(.5-abs(fract(g)-.5))/vec2(.78,1.3);float h=h1(id),n=fb(p*2.4),ed=min(f.x,f.y),in1=smoothstep(uOpen,uOpen-1.,d+(h-.5)*1.2);vec3 c=mix(vec3(.07,.075,.09),vec3(.2,.21,.25),h*.5+n*.5);c*=1.-.35*smoothstep(.12,.0,ed);vec2 rv=abs(f-.12);c=mix(c,vec3(.36,.38,.44),smoothstep(.05,.03,length(rv)));vec4 o=vec4(c,in1*.84);
 vec2 m=q-vec2(-.55,4.);float md=length(m*vec2(1.,.8)),pu=.8+.2*sin(uT*2.6)+.1*sin(uT*6.1);vec3 cold=vec3(.3,.7,1.);o=over(o,cold*.9,smoothstep(.05,.0,ed)*in1*uLit*(.75+.25*uStage)*smoothstep(7.,1.,md)*pu*(1.-uDie));o=over(o,vec3(.75,.93,1.),smoothstep(3.4,.2,md)*uLit*(1.-uDie)*pu*.42*in1);
 float gr=h1(floor((q+normalize(m+.001)*uT*.9)*20.));o=over(o,vec3(.012,.012,.02),step(.955,gr)*smoothstep(4.4,1.2,md)*uLit*(1.-uDie)*in1*.8);float ch=abs(d-3.75);o=over(o,vec3(.012,.012,.018),smoothstep(.34,.28,ch)*in1*.9);float fl=h1(floor(vec2(d*20.,(a*3.75-uT*1.2*(1.-uDie))*12.)));o=over(o,mix(vec3(.05,.047,.062),vec3(1.,.8,.46),step(.96,fl)),step(.62,fl)*smoothstep(.28,.22,ch)*in1);o=over(o,vec3(.6,.47,.27),smoothstep(.05,.0,abs(ch-.34))*in1*.8);
 if(uGo>0.){float w=smoothstep(5.*uGo,5.*uGo-1.6,d+(n-.5)*2.);o=over(o,vec3(.93,.87,.76),w*.34*in1);float ln=smoothstep(.06,.0,abs(fract(q.y*1.9)-.5)-.0)*step(.3,h1(vec2(floor(q.y*1.9),2.)+floor(q.x*.6)));o=over(o,vec3(.26,.21,.28),ln*w*step(abs(q.x),3.6)*in1*.55);}return o;}`,
 /* 신경 바닥: 돌기마다 신호가 달린다(uLit). 공백에는 한꺼번에 어두워진다. uGo = 아무 줄도 닿지 않는 영웅의 자리 */
 synapse:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.1),in1=smoothstep(uOpen,uOpen-1.4,d+(n-.5)*1.8);vec4 o=vec4(mix(vec3(.05,.036,.075),vec3(.17,.125,.22),n),in1*.82);vec2 g=p*.62,i=floor(g),f=fract(g);float m1=9.,m2=9.;vec2 c1=vec2(0.),mr=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y)),k=i+b;vec2 r=b+.5+.36*sin(uT*.25+6.283*vec2(h1(k),h1(k+7.)))-f;float l=dot(r,r);if(l<m1){m2=m1;m1=l;c1=k;mr=r;}else m2=min(m2,l);}
 float e=sqrt(m2)-sqrt(m1),tw=e+(fb(p*3.)-.5)*.14,ax=smoothstep(.17,.04,tw),ln=smoothstep(.05,.0,tw);o=over(o,vec3(.27,.2,.36),ax*in1*.85);o=over(o,vec3(.62,.52,.76),smoothstep(.035,.0,abs(tw-.06))*in1*.5);float s=sin((p.x*1.7-p.y*1.3)*1.3+sin(p.x+p.y)*2.-uT*6.),pl=smoothstep(.55,.95,s)*uLit*(1.-uDie);o=over(o,vec3(.35,.78,1.),ln*pl*in1*(.8+.1*uStage));o=over(o,vec3(.92,.98,1.),smoothstep(.02,.0,tw)*pl*in1);
 float nu=length(mr),R=.15+.05*h1(c1);o=over(o,vec3(.4,.3,.5),smoothstep(R,R-.04,nu)*in1);o=over(o,mix(vec3(.2,.16,.28),vec3(.65,.9,1.),uLit*(1.-uDie)),smoothstep(R*.55,R*.4,nu)*in1);
 if(uGo>0.){float b=length(p-uWho.zw),R2=2.*uGo;o=over(o,vec3(.075,.07,.085),smoothstep(R2,R2-.5,b)*.96);o=over(o,vec3(1.,.93,.8),smoothstep(.09,.0,abs(b-R2))*.6*uGo);o=over(o,vec3(1.,.9,.72),smoothstep(1.5,.0,b)*.36*uGo);}return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 kair04:[{id:'mb-kair04-v31231',name:'거두어 가는 모래',K:{sand:0,shade:1,beam:2,hour:3},C:{gate:0,mourner:1,clock:2,glass:3,fallen:4,sluice:5,lamp:6,leaf:7,grain:8,spark:9,ash:10,right:11},tint:[.045,.038,.03],ground:'harvest',seat:SEAT,dead:5.2,tall:.8,far:.92},[1,.84,.56]],
 kair05:[{id:'kair-great-01',name:'이어진 관문들',K:{link:0,sand:1,beam:2,hour:3},C:{knight:0,edict:1,glass:2,scale:3,throne:4,mourner:5,jackpot:6,board:7,grain:8,spark:9,ash:10,heap:11},tint:[.055,.036,.018],ground:'circuit48',seat:SEAT,dead:5.2,tall:1.1,far:.9},[1,.7,.34]],
 kair06:[{id:'kair-great-02',name:'겹친 명령',K:{vine:0,moss:1,beam:2,rule:3},C:{tree:0,bare:1,bob:2,knight:3,board:4,lamp:5,arch:6,stump:7,steps:8,spark:9,leaf:10,ash:11},tint:[.036,.032,.05],ground:'growth',seat:SEAT,dead:5.4,tall:1.1,far:.88},[.82,.72,1]],
 kair07:[{id:'kair-great-04',name:'온기 없는 불',K:{pipe:0,cold:1,beam:2,wire:3},C:{furnace:0,press:1,easel:2,vat:3,panel:4,letter:5,paint:6,crate:7,arm:8,spark:9,grain:10,ash:11},tint:[.018,.032,.055],ground:'workshop',seat:SEAT,dead:5.4,tall:1,far:.9},[.5,.82,1]],
 kair08:[{id:'kair-great-05',name:'앞서 온 명령',K:{nerve:0,shade:1,beam:2,pulse:3},C:{soma:0,jar:1,chair:2,board:3,synapse:4,bulb:5,arch:6,lamp:7,spark:8,chip:9,ash:10,pale:11},tint:[.03,.022,.055],ground:'synapse',seat:SEAT,dead:5.2,tall:.8,far:.92},[.6,.82,1]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2960/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2960__=Object.freeze({revision:'R2960',zones:Object.keys(SCENES)});
})();
