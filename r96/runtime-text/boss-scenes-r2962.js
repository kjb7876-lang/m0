/* R2962 6부 두 사람의 성 세 보스의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956·R2961 것을 쓰고 방만 더한다.
 *  의존 신호 포식자: 두 주인이 빈손으로 서서 지시만 기다린다. 그 시선이 신호가 되어 보스에게 빨려 간다. 끝에는 신호가 끊기지만 성문이 무너지고 코어를 빼앗긴다
 *  코어 운반 집행자: 두 주인이 봉인된 성문 양쪽에서 저마다의 빛으로 사슬을 푼다. 국면마다 둘씩 풀리는 동안 적은 더 몰려든다. 끝에는 마지막 두 줄이 풀리고 문이 열린다
 *  EGO 강탈 악몽왕: 사슬에 묶인 코어. 국면마다 주인이 한 사람씩 스스로 뛰어들어 사슬을 끊는다. 끝에는 둘이 함께 끊고 코어를 나란히 받는다. 세 번 울리고, 세 번째 빛은 빈자리에 든다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2962/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit;if(!F?.add||!F.kit||!U||!M)return;const Q=F.kit,{row,leave}=U,{lay,hoop,near,wares,glint,gone,warm,fade,slack}=M,{V,clamp,mix,ease,TAU,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const WEST=[1.02,1.06,1.2],EAST=[1.2,1.04,1];
/* 두 주인: 0 = 서쪽(잔혹동화의 창기사), 1 = 동쪽(무속 몽세의 창술사) */
const lord=(i,cell,a,r,o={})=>{const[x,y]=free(i?a:-a,r);return thing({x,y,cell,s:1.95,base:true,rise:1,flip:!!i,tint:[...(i?EAST:WEST)],kind:'lord',i,...o});};

const ACTS={
 /* 의존 신호 포식자: 내 입만 바라보는 두 사람 */
 hando01:{
  on:[2,4,6],
  gate(){return around(0,5);},
  line(i){const q=of(things,'lord').find(v=>v.i===i%2),e=Q.S.e;if(!q)return null;const n=i>>1,w=(i%2?1:-1)*(.25+.5*n),t=.14*Math.sin(this.beat*2.2+i*1.3),h=1.55;return[V(q.x,h,q.y),V(mix(q.x,e.x,.3)+w,h+.75*(n+1)+t,mix(q.y,e.y,.3)-w),V(mix(q.x,e.x,.72)+w*.7,2.2+.55*n-t,mix(q.y,e.y,.72)-w*.7),V(e.x,1.75,e.y)];},
  feed(i,o={}){const p=this.line(i);return p&&strand({p,row:Q.S.D.K.signal,w:.15,w1:.3,rep:.3,flow:1.3,sway:0,speed:2.6,a:.92,kind:'signal',i,...o});},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=this.gate();thing({x,y,cell:C.gate,s:5,base:true,rise:1,front:0,tint:[.8,.8,.88],kind:'gate'});lord(0,C.west,1.15,3.9);lord(1,C.east,1.15,3.9);for(let i=0;i<6;i++){const a=(i<3?-1:1)*(.62+.24*(i%3)),[u,v]=free(a,4.9);thing({x:u,y:v,cell:i<3?C.lance:C.spear,s:2.5,base:true,rise:.97,rot:(i%3-1)*.07,front:0,tint:[.86,.86,.92],kind:'spear',i});}
   const[u,v]=around(0,3.7);thing({x:u,y:v,h:3,cell:C.core,s:1.15,front:0,tint:[.8,.76,.72],kind:'core',move:(q,dt)=>{if(!Q.S||q.taken)return;q.h=3+.09*Math.sin(this.beat*1.5);q.rot=.06*Math.sin(this.beat*.9);warm(q,Q.S.mode==='sleep'?[.8,.76,.72]:[1.12,1.05,.95],near(dt,3));}});wares([[-1.95,C.seats,2.9,4.9],[1.9,C.drum,2.2,4.8],[-2.6,C.haetae,1.7,4.7],[2.5,C.haetae,1.7,4.7]],[.82,.8,.86]);Q.S.want=2.4;Q.S.open=2.4;},
  /* R4504 의존: 대신 맞아 준 만큼 신호가 굵어지고, 다 끊기면 꺼진다 */fed(dt){const n=Q.S.fed4504;if(Q.S.mode!=='fight'||n===undefined)return;for(const s of of(strands,'signal'))if(!s.loose){const k=near(dt,n<0?16:5);s.w+=((n<0?.04:.1+.09*n)-s.w)*k;s.w1+=((n<0?.04:.22+.15*n)-s.w1)*k;s.a+=((n<0?.06:.92)-s.a)*k;s.flow=.9+.5*Math.max(0,n);}},
  tick(dt){this.beat+=dt;this.fed(dt);for(const s of of(strands,'signal'))if(!s.loose){const p=this.line(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(of(strands,'signal').filter(s=>!gone(s)).length/6+.1);},
  ready(){for(let i=0;i<this.on[Q.S.stage];i++)this.feed(i,{grow:1});Q.S.want=6.8;},
  intro(sn){const e=Q.S.e;Q.S.want=6.8;rumble(.8,1.8);/* 두 사람의 고개가 차례로 이쪽으로 돌아온다 */for(let i=0;i<2;i++)on1(.5+i*.55,()=>{const q=row(things,'lord').find(v=>v.i===i);if(q)glint(q.x,1.6,q.y,4);this.feed(i);chime(3+2*i,.6);});on1(sn-.4,()=>{noise(.1,.6,1800,240,'bandpass');spray(e.x,1.7,e.y,Q.S.D.C.spark,6,2.4,{s:.2,add:.6,flat:.6});});},
  snap(){const e=Q.S.e;for(const s of of(strands,'signal'))pluck(s,.2);glint(e.x,1.8,e.y,12,.24);spray(e.x,.3,e.y,Q.S.D.C.brick,low()?3:7,4.6,{s:.24});spray(e.x,.3,e.y,Q.S.D.C.slab,low()?3:7,4.6,{s:.24});thump(1);},
  turn(n){const e=Q.S.e;for(let i=this.on[n-1];i<this.on[n];i++)on1(.3+(i-this.on[n-1])*.3,()=>{this.feed(i);const q=of(things,'lord').find(v=>v.i===i%2);if(q)glint(q.x,1.6,q.y,4);chime(4+i,.6);});for(const s of of(strands,'signal'))pluck(s,.14);spray(e.x,.3,e.y,n>1?Q.S.D.C.slab:Q.S.D.C.brick,9,4.6,{s:.24});rumble(1,1.2);},
  dead(){const{C,K}=Q.S.D;
   /* 줄곧 물고 있던 시선이 하나씩 놓인다 */row(strands,'signal').forEach((s,n)=>on1(.35+n*.2,()=>{const m=Q.bez(s.p,.6);glint(m[0],m[1],m[2],3);s.loose=true;cut(s,.6,.5);chime(7-n,.6);}));on1(1.4,()=>{Q.S.dieTo=1;});
   /* 그사이 성문이 무너졌다 */on1(1.9,()=>{const[x,y]=this.gate(),q=of(things,'gate')[0];if(q){q.riseTo=.24;q.speed=1.7;}for(let i=0;i<5;i++)spray(x+(i-2)*.35,1.6,y-(i-2)*.35,i%2?C.brick:C.slab,low()?1:3,3.4,{s:.34});clank(1.6);thump(1.4);rumble(1.3,1.6);shake(.5);Q.S.goTo=1;});
   /* 두 사람은 서로를 돌아볼 뿐이다 */on1(2.5,()=>{for(const q of of(things,'lord'))q.flip*=-1;});
   /* 코어를 빼앗긴다: 어둠이 감아 위로 끌고 간다 */on1(2.7,()=>{const q=of(things,'core')[0];if(!q)return;q.taken=true;const t0=Q.S.t,h0=q.h;for(let i=0;i<3;i++)strand({p:[0,1,2,3].map(k=>V(q.x+Math.cos(i*2.1+k*1.3)*.5,h0-.5+k*1.9,q.y+Math.sin(i*2.1+k*1.3)*.5)),row:K.dark,w:.5,w1:.9,speed:2.4,rep:.25,flow:1.6,kind:'theft',i});q.move=(v,dt)=>{if(!Q.S)return;const k=clamp((Q.S.t-t0)/1.25);v.h=h0+ease(k)*k*5.2;v.rot+=dt*2.4*k;warm(v,[.34,.28,.4],near(dt,1.6));if(k>=1&&v.life===Infinity){leave(v,.3);for(const s of of(strands,'theft'))fade(s,.6);}};noise(.14,1.5,900,120,'bandpass');chime(0,.8);});}},

 /* 코어 운반 집행자: 두 주인이 여는 성문 */
 hando02:{
  left:[6,4,2],foes:[2,4,6],
  gate(){return around(0,5);},
  /* 사슬: 성문 위에서 앞마당 양쪽 말뚝으로. 짝수는 서쪽, 홀수는 동쪽 주인의 몫 */
  bar(i){const[x,y]=this.gate(),s=i%2?1:-1,n=i>>1,[u,v]=around(s*(.95-.24*n),3.75),h=3.3-.75*n,k=s*.35*Math.SQRT1_2;return slack(V(x-k,h,y+k),V(u,.15,v),.35+.12*n,.06*Math.sin(this.beat*1.7+i));},
  seal(i,o={}){const s=strand({p:this.bar(i),row:Q.S.D.K.chain,w:.34,rep:.32,flow:0,sway:0,speed:3,kind:'seal',i,...o});const m=Q.bez(s?.p||this.bar(i),.5);thing({x:m[0],h:m[1],y:m[2],cell:Q.S.D.C.charm,s:.82,rot:i%2?-.12:.12,in:.3,kind:'charm',i,move:v=>{const c=of(strands,'seal').find(q=>q.i===i);if(!c||v.off)return;const w=Q.bez(c.p,.5);v.x=w[0]+.04;v.h=w[1]-.12;v.y=w[2]+.04;v.rot=(i%2?-.12:.12)+.09*Math.sin(this.beat*2.1+i);}});return s;},
  /* 권한의 빛: 풀고 있는 부적을 향해 손끝에서 뻗는다 */
  ray(i){const q=of(things,'lord').find(v=>v.i===i),/* R4505 지킴: 싸우는 동안 두 주인은 그가 두른 부적을 푼다 */k=Q.S.mode==='fight'?row(things,'r4505-charm').pop():null,c=(k&&k.i%2===i?k:null)||row(things,'charm').filter(v=>v.i%2===i).pop();if(!q)return null;const a=[q.x-(i?-.62:.62)*Math.SQRT1_2,1.5,q.y+(i?-.62:.62)*Math.SQRT1_2],b=c?[c.x,c.h,c.y]:[this.gate()[0],1.7,this.gate()[1]],w=.1*Math.sin(this.beat*3+i*2);return[V(...a),V(mix(a[0],b[0],.33),mix(a[1],b[1],.33)+.25+w,mix(a[2],b[2],.33)),V(mix(a[0],b[0],.67),mix(a[1],b[1],.67)+.2-w,mix(a[2],b[2],.67)),V(...b)];},
  foe(i,o={}){const a=(i%2?1:-1)*(1.62+.42*(i>>1)),[x,y]=free(a,4.7),q=thing({x,y,cell:Q.S.D.C.raider,s:1.75,in:.5,h:.86,flip:i%2===1,kind:'raider',i,tint:[1.5,1.3,1.35],...o});if(q)q.move=v=>{if(!Q.S)return;const t=this.beat*1.6+i*1.9,k=.3*Math.sin(t);v.x=x+(Q.S.e.x-x)*.06*(1+k);v.y=y+(Q.S.e.y-y)*.06*(1+k);v.h=.86+.07*Math.abs(Math.sin(t*2));v.rot=.05*Math.sin(t*2);};return q;},
  undo(i){const s=of(strands,'seal').find(v=>v.i===i),q=of(things,'charm').find(v=>v.i===i);if(!s)return;const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],8,.26);cut(s,.5,.55);clank(1.1);chime(i%2?6:3,.7);if(q){q.off=true;q.move=null;q.g=2.4;q.vh=1.6;q.spin=i%2?3:-3;leave(q,1);q.out=.6;}},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=this.gate();thing({x,y,cell:C.gate,s:5.2,base:true,rise:1,front:0,tint:[.82,.8,.86],kind:'gate'});for(let i=0;i<6;i++)this.seal(i,{grow:1});lord(0,C.west,.92,4.3);lord(1,C.east,.92,4.3,{flip:true});wares([[-1.5,C.tower,3.3,5.4],[1.55,C.roof,2.1,5],[2.75,C.stakes,2.3,4.9],[-2.8,C.wall,2.1,4.9]],[.8,.79,.85]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'seal'))if(!gone(s))lay(s,this.bar(s.i));for(const s of of(strands,'will'))if(!gone(s)){const p=this.ray(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(1-of(strands,'seal').filter(s=>!gone(s)).length/6+.15);},
  rays(o={}){for(let i=0;i<2;i++){const p=this.ray(i);if(p)strand({p,row:i?Q.S.D.K.east:Q.S.D.K.west,w:.13,w1:.2,rep:.35,flow:1.6,sway:0,speed:2.4,a:.85,add:.35,kind:'will',i,...o});}},
  ready(){const n=this.left[Q.S.stage];for(const s of row(strands,'seal'))if(s.i<6-n)leave(s,.1);for(const q of of(things,'charm'))if(q.i<6-n)leave(q,.1);this.rays({grow:1});for(let i=0;i<this.foes[Q.S.stage];i++)this.foe(i);Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.9,2);on1(.45,()=>{this.rays();chime(3,.7);});on1(.75,()=>chime(6,.7));for(let i=0;i<2;i++)on1(sn-.9+i*.35,()=>{this.foe(i);thump(.5);});},
  snap(){const e=Q.S.e;for(const s of of(strands,'seal'))pluck(s,.14);glint(e.x,1.7,e.y,9,.24);spray(e.x,.3,e.y,Q.S.D.C.slab,low()?4:9,4.8,{s:.24});clank(1.5);thump(1);},
  turn(n){const e=Q.S.e;/* 두 주인이 하나씩 푼다 */on1(.35,()=>this.undo(2*n-2));on1(.75,()=>this.undo(2*n-1));for(let i=this.foes[n-1];i<this.foes[n];i++)on1(.6+(i-this.foes[n-1])*.3,()=>{this.foe(i);thump(.5);});spray(e.x,.3,e.y,n>1?Q.S.D.C.brick:Q.S.D.C.slab,9,4.6,{s:.24});rumble(1,1.2);},
  dead(){const{C,K}=Q.S.D;
   /* 막아 내던 적들이 하나씩 재로 흩어진다 */row(things,'raider').forEach((q,n)=>on1(.3+n*.2,()=>{spray(q.x,1,q.y,C.slab,low()?1:3,2.6,{s:.2});q.move=null;leave(q,.35);noise(.05,.2,600,160);}));on1(1.4,()=>{Q.S.dieTo=1;});
   /* 마지막 봉인: 서쪽이 하나, 동쪽이 하나 */on1(1.7,()=>this.undo(4));on1(2.2,()=>this.undo(5));
   on1(2.75,()=>{for(const s of of(strands,'will'))fade(s,.6);rumble(1.1,1.4);Q.S.goTo=1;const[x,y]=this.gate();for(let i=0;i<3;i++){const s=(i-1)*.3;strand({p:[.4,1.1,1.9,2.7].map(h=>V(x-.38+s,h,y+.38-s)),row:K.beam,w:.4,rep:.0001,sway:0,speed:2.2,a:.42,add:.6,front:0,kind:'beam',i});}foot(x+.4,y+.4,{w:.9});chime(8,.9);});}},

 /* EGO 강탈 악몽왕: 사슬에 묶인 코어 */
 hando03:{
  left:[6,4,2],
  ped(){return around(0,4.6);},
  /* R4506: 악몽의 똬리와 발톱, 사슬을 베러 뛰어드는 것은 악몽왕의 것. 앞서 같은 자리를 지키는 환수검 모조체 때는 사슬에 묶인 코어와 두 주인뿐 */early(){return Q.S.e?.nativeId===Q.S.D.also;},
  heart(){const q=of(things,'core')[0],[x,y]=this.ped();return q?[q.x,q.h,q.y]:[x,2.7,y];},
  /* 사슬: 앞의 둘은 악몽왕의 손에, 나머지는 바닥의 말뚝에 물려 있다 */
  bind(i){const m=this.heart(),e=Q.S.e,t=.05*Math.sin(this.beat*1.9+i);if(i>3){const s=i%2?1:-1;return slack(V(m[0],m[1],m[2]),V(e.x+s*.3,1.5,e.y-s*.3),.55,t);}const[u,v]=around([-.95,.95,-.45,.45][i],[3.7,3.7,5.6,5.6][i]);return slack(V(m[0],m[1],m[2]),V(u,.12,v),.4,t);},
  chain(i,o={}){return strand({p:this.bind(i),row:Q.S.D.K.chain,w:.32,rep:.32,flow:i>3?-.5:0,sway:0,speed:3,kind:'bind',i,...o});},
  coil(i){const e=Q.S.e;return hoop(e.x,e.y,1.5+.38*i,(i%2?-1:1)*this.beat*(.8+.1*i)+i*1.9,TAU/2.7,.25+.35*i,1.2+.45*i);},
  mare(i,o={}){return strand({p:this.coil(i),row:Q.S.D.K.mare,w:.42,rep:.22,flow:1.2,sway:0,speed:2.4,a:.8,kind:'mare',i,...o});},
  seat_(i){return free(i?1.3:-1.3,4);},
  /* 스스로 고른 길목으로 뛰어들어 사슬을 베고 제자리로 돌아온다 */
  leap(i,cuts){const q=of(things,'lord').find(v=>v.i===i);if(!q)return;const{C}=Q.S.D,home=this.seat_(i),far=this.seat_(1-i),t0=Q.S.t,D=.62,m=this.heart(),hit=[m[0]+.7,m[2]+.7];let done=false;q.base=false;whoosh(1.1);q.move=v=>{if(!Q.S)return;const t=Q.S.t-t0,k=clamp(t/D);if(t<D){v.cell=i?C.lungeE:C.lungeW;v.flip=i?-1:1;const a=1-k;v.x=a*a*home[0]+2*a*k*hit[0]+k*k*far[0];v.y=a*a*home[1]+2*a*k*hit[1]+k*k*far[1];v.h=1+Math.sin(k*Math.PI)*1.5;v.rot=(i?-1:1)*(.25-.6*k);if(k>.5&&!done){done=true;for(const c of cuts){const s=of(strands,'bind').find(z=>z.i===c);if(!s)continue;const w=Q.bez(s.p,.4);glint(w[0],w[1],w[2],8,.28);cut(s,.4,.8);}clank(1.5);chime(i?6:3,.8);shake(.25);}return;}
    v.cell=i?C.east:C.west;v.base=true;v.h=0;v.rot=0;v.rise=v.riseTo=1;const r=ease(clamp((t-D-.15)/.7));v.flip=i?-1:1;v.x=mix(far[0],home[0],r);v.y=mix(far[1],home[1],r);if(r>=1)v.move=null;};},
  set(){this.beat=0;this.held=false;const{C}=Q.S.D,[x,y]=this.ped();thing({x,y,cell:C.ped,s:2.6,base:true,rise:1,front:0,tint:[.8,.8,.88],kind:'ped'});thing({x:x+.05,y:y+.05,h:2.7,cell:C.core,s:1.45,front:0,tint:[.62,.58,.62],kind:'core',move:(q,dt)=>{if(!Q.S)return;if(this.held)return this.give(q,dt);q.h=2.7+.08*Math.sin(this.beat*1.4);q.rot=.05*Math.sin(this.beat*.8);const n=of(strands,'bind').filter(s=>!gone(s)).length;warm(q,Q.S.mode==='sleep'?[.62,.58,.62]:[1.3-.09*n,1.24-.1*n,1.12-.09*n],near(dt,3));}});for(let i=0;i<6;i++)this.chain(i,{grow:1});for(let i=0;i<3;i++){const[u,v]=around((i-1)*.36,3.85);thing({x:u,y:v,cell:C.claw,s:[1.5,1.15,1.5][i],base:true,rise:.8,flip:i>1,front:0,tint:[1.5,1.35,1.6],kind:'claw',i});}lord(0,C.west,1.3,4);lord(1,C.east,1.3,4);wares([[-.72,C.twin,3,5.3],[.72,C.twin,3,5.3],[-2.1,C.armor,2.4,4.9],[2.1,C.armor,2.4,4.9],[2.9,C.seats,2.6,4.9]],[.82,.8,.88]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;/* R4507 강탈: 빈손이 되면 두 주인이 함께 뛰어든다 */if(Q.S.leap4507){Q.S.leap4507=0;if(Q.S.mode==='fight')for(let i=0;i<2;i++)on1(Q.S.t+.1+i*.16,()=>{const q=of(things,'lord').find(v=>v.i===i);if(q?.base)this.leap(i,[]);});}for(const s of of(strands,'bind'))if(!gone(s))lay(s,this.bind(s.i));for(const s of of(strands,'mare'))lay(s,this.coil(s.i));Q.S.litTo=Q.S.mode==='sleep'?.2:clamp(of(strands,'mare').filter(s=>!gone(s)).length/4);},
  ready(){const n=this.left[Q.S.stage];for(const s of row(strands,'bind'))if(s.i<6-n)leave(s,.1);if(!this.early())for(let i=0;i<2+Q.S.stage;i++)this.mare(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(1,2);on1(.3,()=>{const m=this.heart();glint(m[0],m[1],m[2],10,.26);chime(8,.9);for(const s of of(strands,'bind'))pluck(s,.16);});if(this.early())return;for(let i=0;i<2;i++)on1(.8+i*.4,()=>{this.mare(i);noise(.08,.5,500,140);});on1(sn-.6,()=>{for(const q of of(things,'claw')){q.riseTo=1;q.speed=5;}});},
  snap(){const e=Q.S.e;for(const s of of(strands,'bind'))pluck(s,.18);glint(e.x,1.8,e.y,10,.24);spray(e.x,.3,e.y,Q.S.D.C.slab,low()?4:10,5,{s:.24});clank(1.5);thump(1.1);},
  turn(n){const e=Q.S.e;if(!this.early()){on1(.4,()=>this.leap(n-1,[2*n-2,2*n-1]));on1(.7,()=>this.mare(1+n));}spray(e.x,.3,e.y,Q.S.D.C.slab,9,4.6,{s:.24});rumble(1.1,1.3);},
  /* 코어가 내려와 두 사람 사이에 멈춘다 */
  give(q,dt){const k=near(dt,1.9),[u,v]=around(0,2.7);q.x+=(u-q.x)*k;q.y+=(v-q.y)*k;q.h+=(1.5-q.h)*k;q.rot*=1-k;q.front=null;warm(q,[1.4,1.32,1.2],k);},
  dead(){const{C}=Q.S.D;if(this.early()){on1(.6,()=>{Q.S.dieTo=1;glint(Q.S.e.x,1.2,Q.S.e.y,9,.26);spray(Q.S.e.x,.8,Q.S.e.y,C.slab,low()?4:9,4,{s:.24});clank(1.2);chime(1,.7);});for(const s of of(strands,'bind'))pluck(s,.1);return;}
   /* 둘이 함께 뛰어들어 마지막 두 줄을 끊는다 */on1(.35,()=>this.leap(0,[4]));on1(.5,()=>this.leap(1,[5]));row(strands,'mare').forEach((s,n)=>on1(1.1+n*.16,()=>fade(s,.5)));on1(1.3,()=>{Q.S.dieTo=1;for(const q of of(things,'claw')){q.riseTo=0;q.speed=1.6;spray(q.x,.3,q.y,C.slab,low()?1:3,2.4,{s:.2});}});
   on1(1.6,()=>{this.held=true;chime(5,.8);/* 두 사람이 코어 쪽으로 다가선다 */for(const q of of(things,'lord')){const s=q.i?1:-1,[u,v]=around(s*.42,2.9);q.move=(o,dt)=>{if(!Q.S||!o.base)return;const k=near(dt,2.4);o.x+=(u-o.x)*k;o.y+=(v-o.y)*k;};}});
   on1(2.5,()=>{Q.S.goTo=1;});
   /* 환도가 세 번 운다. 두 번은 두 사람에게, 세 번째는 아무도 없는 자리에 */[-.42,.42,0].forEach((a,i)=>on1(2.9+i*.55,()=>{const[x,y]=around(a,i<2?2.9:1.2);Q.S.wave=[0,.8];chime(3+i*2,1);glint(x,i<2?1.4:.3,y,i<2?5:9,.22);foot(x,y,{w:i<2?.45:.62,i});thing({x,y,h:.02,cell:C.spark,s:.5,add:.8,in:.1,life:1.6,out:.6,tint:[1.2,1.1,.9],kind:'toll',i});}));}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 셋. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 서로 다른 벽돌이 맞물린 바닥: 왼쪽은 청회색 마름돌, 오른쪽은 붉은 전돌. 이음새에 신호가 흐른다(uLit). uGo = 이음새가 벌어진다 */
 twocastle:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4),sm=.32*sin(q.y*1.7)+.18*sin(q.y*4.1+1.)+(floor(fract(q.y*1.1)*2.)-.5)*.22,x=q.x-sm,w=step(0.,x);vec2 gA=q*vec2(.85,1.35);gA.x+=mod(floor(gA.y),2.)*.5;vec2 gB=vec2(q.x+q.y,q.x-q.y)*.92;vec2 g=mix(gA,gB,w),id=floor(g)+w*40.,f=.5-abs(fract(g)-.5);float h=h1(id),e=min(f.x,f.y)+(n-.5)*.06;vec3 c=mix(mix(vec3(.1,.115,.15),vec3(.26,.29,.36),h*.5+n*.5),mix(vec3(.17,.085,.065),vec3(.38,.2,.14),h*.55+n*.45),w);vec4 o=vec4(c,in1*.86);o=over(o,mix(vec3(.02,.022,.032),vec3(.055,.03,.022),w),smoothstep(.07,.02,e)*in1*.9);
 vec2 cb=fract(gB)-.5;o=over(o,vec3(.62,.36,.2),w*step(.62,h)*smoothstep(.035,.0,abs(length(cb)-.24))*in1*.7);o=over(o,vec3(.42,.48,.6),(1.-w)*step(.7,h)*smoothstep(.03,.0,abs(max(abs(fract(gA.x)-.5),abs(fract(gA.y)-.5))-.3))*in1*.6);
 float cr=abs(x),op=uGo*(.2+.3*smoothstep(5.5,1.,d));o=over(o,vec3(.016,.012,.02),smoothstep(.09+op,.04+op,cr)*in1*.95);float fl=.5+.5*sin(q.y*3.+uT*4.);o=over(o,vec3(.96,.5,.68),smoothstep(.1,.0,abs(cr-.09-op))*uLit*(1.-uDie)*in1*(.35+.5*fl)*(1.+.2*uStage));o=over(o,vec3(.96,.56,.72),smoothstep(.05,.0,abs(d-1.9-.06*sin(a*7.+uT*2.)))*uLit*(1.-uDie)*in1*.5);return o;}`,
 /* 부서진 성문 앞마당: 자갈길. 왼쪽 반원은 서쪽 주인의 푸른빛, 오른쪽은 동쪽 주인의 붉은빛이 봉인이 풀리는 만큼 차오른다(uLit). uGo = 문에서 뻗는 길 */
 gateyard:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a)),g=p*1.55,b=floor(g),f=fract(g);float m=9.,m2=9.;vec2 id=b;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 k=vec2(float(i),float(j)),c=k+.18+.64*vec2(h1(b+k),h1(b+k+7.3))-f;float r=dot(c,c);if(r<m){m2=m;m=r;id=b+k;}else if(r<m2)m2=r;}float e=sqrt(m2)-sqrt(m),h=h1(id+3.),n=fb(p*1.4),in1=smoothstep(uOpen,uOpen-1.2,d+(h-.5)*1.2);vec3 c=mix(vec3(.1,.1,.115),vec3(.3,.29,.31),h*.55+n*.45);c=mix(c,vec3(.31,.2,.16),step(.78,h)*.7);vec4 o=vec4(c*(.72+.5*smoothstep(.0,.35,e)),in1*.86);o=over(o,vec3(.03,.028,.036),smoothstep(.1,.02,e)*in1*.92);
 float s=step(0.,q.x),fill=clamp(uLit,0.,1.),an=abs(a)/3.14159,arc=smoothstep(.07,.02,abs(d-3.2))+smoothstep(.04,.0,abs(d-3.5))*.7+smoothstep(.05,.0,abs(abs(fract(an*9.)-.5)-.5)*d*.35)*step(3.2,d)*step(d,3.5)*.6;vec3 col=mix(vec3(.45,.62,1.),vec3(1.,.42,.32),s);o=over(o,vec3(.1,.09,.1),clamp(arc,0.,1.)*in1*.5);o=over(o,col,clamp(arc,0.,1.)*smoothstep(fill+.03,fill-.03,an)*in1*(1.-uDie*.6)*.9);o=over(o,col,smoothstep(3.4,1.2,d)*fill*.12*in1*(1.-uDie));
 if(uGo>0.){float w=.5+.2*max(0.,q.y),L=smoothstep(w,w-.35,abs(q.x))*smoothstep(4.8-7.*uGo,6.3-7.*uGo,q.y);o=over(o,vec3(1.,.86,.6),L*(.34+.3*smoothstep(.1,.3,e))*in1);}return o;}`,
 /* 두 반달이 갈라져 있는 바닥. 악몽이 사이로 스며 있다(uLit). uGo = 두 반달이 맞물려 하나의 둥근 문양이 된다 */
 oneheart:`vec4 scene(vec2 p,float d,float a){float gap=(1.-uGo),off=.34*gap;vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3),R=4.4;vec2 g=p*.95,fr=.5-abs(fract(g)-.5);vec4 o=vec4(mix(vec3(.085,.08,.1),vec3(.2,.19,.225),n*.7+h1(floor(g))*.3),in1*.86);o=over(o,vec3(.025,.022,.032),smoothstep(.05,.0,min(fr.x,fr.y))*in1*.85);
 float y=q.y/R,c1=length(q-vec2(0.,R*.5)),c2=length(q+vec2(0.,R*.5)),sd=q.y>0.?(R*.5-c1):(c2-R*.5);sd=abs(q.y)<R?sd:-q.x;float L=smoothstep(off-.03,off+.03,abs(sd)),W=step(0.,sd),disc=smoothstep(R,R-.08,d);vec3 cw=mix(vec3(.2,.26,.42),vec3(.42,.5,.7),n),ce=mix(vec3(.36,.1,.09),vec3(.62,.24,.18),n);o=over(o,mix(ce,cw,W),disc*L*in1*(.5+.22*uGo));o=over(o,vec3(.02,.014,.03),disc*(1.-L)*in1*.92);
 float v=smoothstep(.12,.0,abs(fb(q*1.8+vec2(uT*.2,-uT*.14))-.5));o=over(o,vec3(.58,.34,.9),disc*(1.-L)*(.25+v)*uLit*(1.-uDie)*in1);o=over(o,vec3(.44,.26,.7),v*uLit*(1.-uDie)*in1*.2*(1.+.4*uStage)*smoothstep(5.,2.,d));
 o=over(o,vec3(.86,.76,.56),(smoothstep(.06,.015,abs(d-R))+smoothstep(.04,.0,abs(d-R-.28))*.6)*in1*.8);o=over(o,vec3(1.,.86,.52),smoothstep(.06,.0,abs(abs(sd)-off-.03))*disc*in1*(.25+.7*uGo));o=over(o,mix(cw,ce,step(0.,q.y))*1.35,smoothstep(.36,.3,q.y>0.?c1:c2)*in1*(.4+.5*uGo));if(uGo>0.)o=over(o,vec3(1.,.9,.64),smoothstep(3.,.2,length(q-vec2(0.,2.2)))*uGo*.3*in1);return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 hando01:[{id:'mb-hando01',name:'기다리는 두 주인',K:{signal:0,dark:1,beam:2,chain:3},C:{gate:0,seats:1,haetae:2,drum:3,west:4,east:5,lance:6,spear:7,core:8,spark:9,brick:10,slab:11},tint:[.052,.034,.046],ground:'twocastle',seat:SEAT,dead:5.6,tall:.9,far:.9},[1,.6,.76]],
 hando02:[{id:'mb-hando02',name:'봉인된 성문',K:{chain:0,west:1,beam:2,east:3},C:{gate:0,tower:1,stakes:2,roof:3,wall:4,west:5,east:6,raider:7,charm:8,spark:9,brick:10,slab:11},tint:[.044,.04,.046],ground:'gateyard',seat:SEAT,dead:5.4,tall:.9,far:.9},[1,.86,.6]],
 hando03:[{id:'h103-boss',also:'mb-hando03',name:'빼앗긴 코어',K:{chain:0,mare:1,beam:2,gold:3},C:{ped:0,twin:1,seats:2,armor:3,lungeW:4,lungeE:5,west:6,east:7,core:8,spark:9,slab:10,claw:11},tint:[.042,.03,.058],ground:'oneheart',seat:SEAT,dead:5.9,tall:1.1,far:.88},[1,.84,.5]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2962/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2962__=Object.freeze({revision:'R2962',zones:Object.keys(SCENES)});
})();
