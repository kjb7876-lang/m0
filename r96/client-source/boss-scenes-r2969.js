/* R2969 마지막 세 대면의 등장·국면 전환·끝 장면. 사몽 틀은 R2966, 글줄은 R2967, 떨어뜨리는 손은 R2968 것을 쓴다.
 *  스토리텔러(빈 얼굴): 핏빛 선이 여섯 거장의 서명을 한 손에 묶고, 천장 도면 아래로 낚싯바늘이 내려온다. 끝에는 바늘과 의자의 함정을 먼저 풀고 나서 선을 끊는다. 이젤은 다치지 않는다
 *  스토리텔러(마지막 선): 나팔이 불고 붉은 획이 허공을 가른다. 끝에는 가장 굵은 획 하나만 베고, 나팔이 멎고, 유리는 우리 쪽으로 떨어지지 않고, 변명의 종이와 책등이 바닥에 닿는다
 *  미카엘라: 문 다섯이 그의 손끝에 매달려 있고 성벽이 밀려온다. 매듭을 풀 때마다 문이 하나씩 제 주인에게 돌아간다. 남은 문을 모두 돌려준 뒤에야 손목의 매듭을 끊는다. 처치가 아니다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·진술·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2969/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit,B=window.__STORYWORLD_BOSS_SCENES_R2966__?.kit,T=window.__STORYWORLD_BOSS_SCENES_R2967__?.kit,E=window.__STORYWORLD_BOSS_SCENES_R2968__?.kit;if(!F?.add||!F.kit||!U||!M||!B||!T||!E)return;const Q=F.kit,{row,leave}=U,{lay,near,glint,gone,warm,fade}=M,{glide,find,live,page}=B,{banner}=T,{fall}=E,{V,clamp,mix,ease,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,chime,clank,thump,noise,rumble,shake,low}=Q,SX=Math.SQRT1_2,LEN=5.2,TOP=8.4;
/* 천장에 매달린 것: 길이 5.2 의 줄에 걸려 흔들린다 (R3054 진자와 같다). 줄은 rod 띠가 그린다 */
const cordOf=q=>{const t=q.top;return[1,.72,.44,.16].map((k,j)=>V(mix(t[0],q.x,j/3*.8),mix(t[1],q.h,j/3*.8),mix(t[2],q.y,j/3*.8)));},
 dangle=(o,beat,pace,amp)=>{const[a,b]=[o.x,o.y],q=thing({...o,h:TOP-LEN,move:v=>{if(!Q.S)return;const t=amp*Math.sin(beat()*pace+(o.i||0)*1.7);v.top=[a,TOP,b];v.th=t;v.rot=t;v.x=a+Math.sin(t)*LEN*SX;v.y=b-Math.sin(t)*LEN*SX;v.h=TOP-Math.cos(t)*LEN;}});if(q){q.top=[a,TOP,b];q.th=0;q.rod=strand({p:cordOf(q),row:Q.S.D.K.smoke,w:.1,grow:1,rep:.3,sway:0,front:0,kind:'rod',i:o.i||0});}return q;},
 rods=kind=>{for(const q of of(things,kind))if(q.rod&&!gone(q.rod))lay(q.rod,cordOf(q));};
/* 보스 몸 둘레에 갑옷처럼 떠 있는 위인전 표지 */const armor=(n,beat,C)=>{for(let i=0;i<n;i++)thing({x:15.5,y:15.5,h:1.4,cell:C.tome,s:.92,front:null,tint:[1.12,1.04,1],kind:'tome',i,move:q=>{const e=Q.S?.e;if(!e)return;const a=i/n*Math.PI*2+beat()*.5;q.x=e.x+Math.cos(a)*1.25;q.y=e.y+Math.sin(a)*1.25;q.h=1.55+.55*Math.sin(a*2+i)+.08*Math.sin(beat()*1.6+i*2);q.rot=.18*Math.sin(beat()*.9+i*2);}});};
/* 종이 한 장이 팔랑이며 내려앉는다 */const flutter=(q,x1,y1,sec=1.35,done)=>{const x=q.x,y=q.y,h=q.h;let t=0,hit=false;q.move=(o,dt)=>{t+=dt;const k=clamp(t/sec),w=.34*Math.sin(t*4.2)*(1-k);o.h=mix(h,.16,k*k*(1.35-.35*k));o.x=mix(x,x1,k)+w;o.y=mix(y,y1,k)-w;o.rot=mix(.45*Math.sin(t*4.2),-.16,k);o.flat=mix(1,.6,k);if(k>=1&&!hit){hit=true;done?.(o);}};};

/* 얼굴을 가리던 원고지는 보스 모델이 이미 붙이고 있다. 끝에서만 그 자리에서 떨어진다 */const unmask=(kind,a,r)=>{const e=Q.S.e,[x,y]=around(a,r),q=thing({x:e.x+.25,y:e.y+.25,h:2.1,cell:Q.S.D.C.torn,s:1.05,in:.12,front:null,tint:[1.14,1.1,1.04],kind});if(q)flutter(q,x,y,1.3);};

const ACTS={
 /* 스토리텔러: 선생님의 빈 얼굴 */
 'sz115-RF-1':{
  ON:[2,4,6],WHO:[1,2,0,3,4,5],AT:[-1.62,-1.2,-.72,.72,1.2,1.62],HOOK:[[-1.08,4.1],[-.66,3.5],[.66,3.5],[1.08,4.1]],
  path(){return banner(-.86,.86,4.3,5.1,k=>.06*Math.sin(this.beat*1.1+k*5));},
  /* 핏빛 선은 괴물의 한 손에서 솟아 덮인 이젤의 매듭으로 간다 */line(i){const e=Q.S.e,q=find('easel',i);if(!q)return null;const a=V(e.x+.3*SX-.1,1.75+.05*(i%3),e.y-.3*SX-.1),b=V(q.x,1.35,q.y),w=.09*Math.sin(this.beat*2.2+i*1.9);return[a,V(mix(a[0],b[0],.33)-.2,2.75+w,mix(a[2],b[2],.33)-.2),V(mix(a[0],b[0],.7),2.35-w,mix(a[2],b[2],.7)),b];},
  bind(i,o={}){const p=this.line(i);if(!p)return;glint(p[3][0],p[3][1],p[3][2],5,.2);chime(1+i,.4);noise(.06,.3,700,1500,'bandpass');return strand({p,row:Q.S.D.K.line,w:.26,rep:.34,flow:-.5,sway:0,speed:2.4,front:0,kind:'sign',i,...o});},
  whisper(o={}){return page(strand({p:this.path(),row:Q.S.D.K.word,w:.78,flow:0,sway:0,speed:1.2,front:1,a:.95,add:.12,kind:'word',...o}),1);},
  set(){this.beat=0;this.calm=false;const{C}=Q.S.D;{const[x,y]=around(0,6.2);thing({x,y,h:3.5,cell:C.plan,s:3.9,front:0,tint:[.92,.96,1.08],kind:'plan',move:(q,dt)=>{if(!Q.S)return;q.rot=.025*Math.sin(this.beat*.8);warm(q,this.calm?[.66,.7,.82]:[.92,.96,1.08],near(dt,2));}});}
   this.AT.forEach((a,i)=>{const[x,y]=free(a,i===2||i===3?5:4.5);thing({x,y,cell:[C.easelA,C.easelB,C.easelC][i%3],s:2.3,base:true,rise:1,flip:a>0,front:0,tint:[.86,.86,.9],kind:'easel',i,move:(q,dt)=>{if(Q.S)warm(q,this.calm?[1.16,1.12,1.02]:of(strands,'sign').some(s=>s.i===i&&!gone(s))?[1.12,.9,.9]:[.86,.86,.92],near(dt,3));}});});
   this.HOOK.forEach(([a,r],i)=>{const[x,y]=around(a,r);dangle({x,y,cell:i===2?C.catch:C.hook,s:1.75,flip:a>0,front:0,tint:[1.14,1.14,1.2],kind:'hook',i},()=>this.beat,1.3,.09);});
   {const[x,y]=free(-2.15,4.5);thing({x,y,cell:C.scale,s:2.2,base:true,rise:1,front:0,tint:[1.05,1,.92],kind:'scale',move:(q,dt)=>{if(!Q.S)return;q.rot=this.calm?q.rot*(1-near(dt,4)):-.09+.035*Math.sin(this.beat*1.6);}});}
   {const[x,y]=free(2.15,4.3);thing({x,y,cell:C.seat,s:1.8,base:true,rise:1,flip:true,front:0,tint:[1.16,1.04,.92],kind:'seat',move:q=>{if(Q.S)q.tint[0]=1.16+.05*Math.sin(this.beat*2);}});}
   armor(5,()=>this.beat,C);
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;rods('hook');for(const s of of(strands,'sign'))if(!gone(s)){const p=this.line(s.i);if(p)lay(s,p);}for(const s of of(strands,'word'))if(!gone(s)){lay(s,this.path());page(s,1);}Q.S.litTo=this.calm?0:clamp(live('sign')/6);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.bind(this.WHO[i],{grow:1});this.whisper({grow:1});Q.S.want=6.9;},
  intro(sn){Q.S.want=6.9;for(let i=0;i<2;i++)on1(.5+i*.45,()=>this.bind(this.WHO[i]));on1(1,()=>clank(.6));on1(sn-1,()=>this.whisper());rumble(.8,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'sign'))pluck(s,.14);glint(e.x,1.9,e.y,11,.26);spray(e.x,.3,e.y,Q.S.D.C.torn,low()?3:8,4.4,{s:.3,leaf:true});spray(e.x,.3,e.y,Q.S.D.C.ink,5,4.6,{s:.2});clank(1.4);thump(1.2);},
  turn(n){const e=Q.S.e;for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.35+(i-this.ON[n-1])*.4,()=>this.bind(this.WHO[i]));for(const s of of(strands,'rod'))pluck(s,.12);spray(e.x,.3,e.y,Q.S.D.C.torn,7,4.2,{s:.3,leaf:true});clank(1);rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 바늘의 함정부터 푼다 */row(things,'hook').forEach((q,n)=>on1(.3+n*.16,()=>{if(q.rod){const m=Q.bez(q.rod.p,.6);glint(m[0],m[1],m[2],4,.2);fade(q.rod,.2);}clank(.8);const[x,y]=around(this.HOOK[q.i][0]*1.1,3.1+.4*(n%2));fall(q,{x,y,h:.3,rot:q.i%2?1.35:-1.35,flat:.7,bounce:.3,done:v=>{clank(.9);spray(v.x,.2,v.y,C.ink,low()?1:3,2.6,{s:.18});}});}));
   /* 그다음 의자. 옆으로 넘어진다 */on1(1.05,()=>{const q=of(things,'seat')[0];if(!q)return;let t=0;q.move=(o,dt)=>{t+=dt;const k=clamp(t/.4);o.rot=-1.32*k*k;o.h=.5*k*k;if(k>=1&&!o.down){o.down=true;thump(.9);clank(.5);}};});
   on1(1.45,()=>{Q.S.dieTo=1;for(const s of of(strands,'word'))fade(s,.6);});
   row(strands,'sign').forEach((s,n)=>on1(1.6+n*.24,()=>{const m=Q.bez(s.p,.12);glint(m[0],m[1],m[2],6,.24);cut(s,.12,.8);noise(.12,.18,5200,1700,'highpass');chime(3+n,.5);}));
   on1(2.2,()=>row(things,'tome').forEach((q,n)=>{const[x,y]=around(n*1.25+.5,1.9);fall(q,{x,y,h:.2,rot:(n%2?1:-1)*.5,flat:.6,turn:(n%2?1:-1)*1.2,bounce:.25,done:()=>thump(.4)});}));
   on1(3.1,()=>{this.calm=true;Q.S.goTo=1;chime(8,.8);unmask('page',.6,1.3);});}},

 /* 스토리텔러의 마지막 선 */
 'sz115-RG-3':{
  ON:[2,4,6],AT:[-1.2,1.2,-1.62,1.62,-2.05,2.05],
  /* 붉은 획 셋. 첫째가 가장 굵고, 나머지는 거기서 갈라진 잔획이다 */STROKE:[[-1.12,3.9,4.3,1.3,3.3,.7,.95],[-.5,4.3,4.7,-1.7,3.2,.5,.3],[.62,4.3,4.6,-.1,4.6,1.2,.24]],
  path(){return banner(-1.1,1.1,4.95,5.2,k=>.07*Math.sin(this.beat*1.1+k*6));},
  sweepOf(i){const[a,r,h,b,q,g]=this.STROKE[i],[x,y]=around(a,r),[u,v]=around(b,q),w=.08*Math.sin(this.beat*1.4+i*2);return[V(x,h+w,y),V(mix(x,u,.3)-.35,mix(h,g,.12),mix(y,v,.3)-.35),V(mix(x,u,.7)-.3,mix(h,g,.72)+w,mix(y,v,.7)-.3),V(u,g,v)];},
  draw(i,o={}){const p=this.sweepOf(i);noise(.2,.5,700,2400,'bandpass');return strand({p,row:Q.S.D.K.stroke,w:this.STROKE[i][6],w1:this.STROKE[i][6]*.1,rep:i?.2:.075,flow:0,sway:0,speed:i?2.6:1.8,front:0,add:.1,kind:'stroke',i,...o});},
  blow(n){for(let i=0;i<n;i++){const q=find('horn',i);if(q&&!q.on){q.on=true;chime(1+i,.6);}}},
  praise(o={}){return page(strand({p:this.path(),row:Q.S.D.K.word,w:.7,flow:0,sway:0,speed:1,front:1,a:.95,add:.14,kind:'word',...o}),1);},
  set(){this.beat=0;this.calm=false;const{C}=Q.S.D;
   for(let i=0;i<2;i++){const[x,y]=around(i?.42:-.42,6.1);thing({x,y,h:1,cell:C.stained,s:4,base:true,rise:1,flip:!!i,front:0,tint:[1.06,1.04,1.12],kind:'glass',i,move:(q,dt)=>{if(!Q.S)return;const k=.1*Math.sin(this.beat*1.3+i*2);warm(q,q.cell===C.broken?[1.1,1.12,1.2]:[1.06+k,1.04+k,1.14+k],near(dt,5));}});}
   for(let i=0;i<2;i++){const[x,y]=around(i?.98:-.98,5.5);thing({x,y,cell:i?C.shelfB:C.shelfA,s:3.6,base:true,rise:1,front:0,tint:[.92,.88,.88],kind:'shelf',i});}
   /* 어른의 크기로 바뀐 의자. 아무도 앉지 않는다 */{const[x,y]=around(0,4.9);thing({x,y,cell:C.seat,s:2.7,base:true,rise:1,front:0,tint:[1.12,1,.94],kind:'seat',move:(q,dt)=>{if(Q.S)warm(q,this.calm?[.7,.68,.74]:[1.12+.06*Math.sin(this.beat*2),1,.92],near(dt,2));}});}
   this.AT.forEach((a,i)=>{const[x,y]=free(a,i<2?4.3:4.5);thing({x,y,cell:a<0?C.hornA:C.hornB,s:2.2,base:true,rise:1,front:0,tint:[.74,.72,.76],kind:'horn',i,move:(q,dt)=>{if(!Q.S)return;const k=q.on?.5+.5*Math.sin(this.beat*3.4+i*.6):0;q.rot=(a<0?1:-1)*(.03+.09*k)*(q.on?1:0);q.h=.06*k;warm(q,q.on?[1.14+.16*k,1.1+.12*k,1.04]:[.72,.7,.76],near(dt,6));}});});
   /* 책장이 낙엽처럼 떠돈다 */for(let i=0;i<5;i++){const a=[-1.45,-.75,.2,.85,1.5][i];thing({x:15.5,y:15.5,h:3,cell:C.torn,s:.78,front:0,tint:[1.04,1,.94],kind:'page',i,move:q=>{if(!Q.S)return;const[x,y]=around(a+.2*Math.sin(this.beat*.5+i*2),3.7+.4*Math.sin(this.beat*.37+i));q.x=x;q.y=y;q.h=2.7+.7*Math.sin(this.beat*.7+i*1.6);q.rot=.7*Math.sin(this.beat*.9+i*2.2);q.flat=.75+.25*Math.sin(this.beat*1.1+i);}});}
   armor(4,()=>this.beat,C);
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'stroke'))if(!gone(s))lay(s,this.sweepOf(s.i));for(const s of of(strands,'word'))if(!gone(s)){lay(s,this.path());page(s,1);}Q.S.litTo=this.calm?0:clamp(live('stroke')/3);},
  ready(){this.blow(this.ON[Q.S.stage]);for(let i=0;i<=Q.S.stage;i++)this.draw(i,{grow:1});this.praise({grow:1});Q.S.want=7;},
  intro(sn){Q.S.want=7;on1(.45,()=>this.blow(1));on1(.95,()=>this.blow(2));on1(1.3,()=>this.praise());on1(sn-.7,()=>this.draw(0));rumble(.9,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'stroke'))pluck(s,.16);glint(e.x,1.9,e.y,12,.28);spray(e.x,.3,e.y,Q.S.D.C.torn,low()?4:11,4.8,{s:.32,leaf:true});thump(1.6);clank(1);shake(.35);},
  turn(n){const e=Q.S.e;on1(.35,()=>this.blow(this.ON[n]));on1(.75,()=>this.draw(n));spray(e.x,.3,e.y,Q.S.D.C.torn,9,4.6,{s:.32,leaf:true});rumble(1.1,1.4);},
  dead(){const{C}=Q.S.D;
   /* 일곱 번째 서명을 권하던 글이 먼저 흩어진다 */on1(.2,()=>{for(const s of of(strands,'word'))fade(s,.5);});
   /* 가장 굵은 붉은 획 하나만 벤다. 잔획은 저절로 마른다 */on1(.8,()=>{const s=of(strands,'stroke').find(v=>v.i===0);if(s){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],12,.34);cut(s,.5,1.1);}noise(.24,.24,6000,1400,'highpass');clank(1.6);shake(.4);Q.S.dieTo=1;});on1(1.1,()=>{for(const s of of(strands,'stroke'))fade(s,.7);});
   /* 나팔 소리가 절정 직전에 막힌다 */on1(1.15,()=>{for(const q of of(things,'horn'))q.on=false;thump(.9);});
   /* 스테인드글라스가 박살 난다. 파편은 방 바깥쪽으로만 떨어진다 */on1(1.6,()=>{this.calm=true;for(const q of of(things,'glass')){q.cell=C.broken;q.flip=1;glint(q.x,3.2,q.y,9,.3);for(let i=0;i<5;i++){const a=(q.i?.42:-.42)+(i-2)*.13,[x,y]=around(a,5.9),[u,v]=around(a*1.15,7.1+.3*(i%3));const p=thing({x,y,h:2.2+.45*i,cell:C.chip,s:.34+.08*(i%3),rot:i,front:0,tint:[1.2,1.14,1.24],kind:'chip',i:q.i*5+i});if(p)fall(p,{x:u,y:v,h:.14,turn:(i%2?1:-1)*3,rot:i*1.3,flat:.7,bounce:.2});}}for(let i=0;i<3;i++)on1(Q.S.t+i*.09,()=>noise(.16,.3,6400-900*i,2200,'highpass'));clank(1.2);});
   on1(2,()=>row(things,'page').forEach((q,n)=>{const[x,y]=around((n-2)*.55,2.7+.4*(n%2));flutter(q,x,y,1.3+.1*n);}));
   on1(2.2,()=>row(things,'tome').forEach((q,n)=>{const[x,y]=around(n*1.55+.7,2);fall(q,{x,y,h:.2,rot:(n%2?1:-1)*.5,flat:.6,turn:(n%2?1:-1)*1.2,bounce:.25,done:()=>thump(.4)});}));
   /* 마지막 변명의 종이, 그다음 등뼈였던 책등 */on1(2.45,()=>unmask('mask',.75,1.25));
   on1(3,()=>{const e=Q.S.e,[x,y]=around(-.6,1.15),q=thing({x:e.x-.1,y:e.y-.1,h:2.4,cell:C.spine,s:1.7,rot:.4,in:.15,front:0,tint:[1.1,1.06,1],kind:'spine'});if(q)fall(q,{x,y,h:.42,rot:0,bounce:.12,done:v=>{thump(1.5);spray(v.x,.2,v.y,C.torn,low()?2:4,2.6,{s:.26,leaf:true});}});});
   on1(3.7,()=>{Q.S.goTo=1;chime(6,.8);chime(9,.5);});}},

 /* 미카엘라: 상담실로 밀려온 성벽 */
 'sz115-M-1':{
  BACK:[1,0,4,3,2]/* 돌려주는 차례 */,HANG:[[-1.42,4.3,1.35],[-.78,4.5,2.15],[0,4.7,2.75],[.78,4.5,2.15],[1.42,4.3,1.35]],HOME:[[-1.62,4.6],[-.8,4.9],[0,5],[.8,4.9],[1.62,4.6]],WALL:[-1.12,1.12,-.42,.42],
  grip(i){const e=Q.S.e,k=(i-2)*.13;return V(e.x+(i<2.5?-.34:.34)*SX+k*SX,1.72+.05*(i%2),e.y-(i<2.5?-.34:.34)*SX-k*SX);},
  line(i){const q=find('door',i);if(!q)return null;const a=this.grip(i),b=V(q.x,q.h+.75,q.y),w=.05*Math.sin(this.beat*3+i*2);return[a,V(mix(a[0],b[0],.33)+w,mix(a[1],b[1],.33)-.1,mix(a[2],b[2],.33)-w),V(mix(a[0],b[0],.67)-w,mix(a[1],b[1],.67)-.12,mix(a[2],b[2],.67)+w),b];},
  /* 줄 하나를 끊어 문을 주인에게 돌려준다. 문은 부서지지 않고 바닥에 선다 */give(i){const q=find('door',i),s=of(strands,'link').find(v=>v.i===i&&!gone(v));if(s){const m=Q.bez(s.p,.2);glint(m[0],m[1],m[2],6,.24);cut(s,.2,.7);noise(.1,.18,5200,1700,'highpass');}if(!q||q.back)return;q.back=true;const[x,y]=free(...this.HOME[i]);glide(q,.7,0,()=>[x,0,y,.12,0],o=>{o.home=true;thump(.8);chime(4+i,.7);glint(o.x,.5,o.y,4,.2);});const w=q.move;q.move=(o,dt)=>{w(o,dt);if(Q.S)warm(o,o.home?[1.2,1.14,1.02]:[1,.98,1],near(dt,3));};},
  surge(i,now){const a=this.WALL[i],[x,y]=around(a,now?6.3:8),[u,v]=around(a,6.3),q=thing({x,y,cell:i%2?Q.S.D.C.wallB:Q.S.D.C.wallA,s:i%2?3:3.7,base:true,rise:now?1:.2,riseTo:1,speed:1.8,flip:a>0,front:0,tint:[1,1,1.06],kind:'wall',i});if(!q)return;let t=now?9:0;q.move=(o,dt)=>{t+=dt;const k=ease(clamp(t/.8));o.x=mix(x,u,k);o.y=mix(y,v,k);if(k<1)o.rot=.03*Math.sin(t*34);else{o.rot=0;if(!o.set){o.set=true;if(!now){thump(1.5);shake(.35);spray(u,.4,v,Q.S.D.C.stone,low()?2:7,3.8,{s:.28});}}}};if(!now)rumble(1.1,.9);},
  root(i){const e=Q.S.e,[x,y]=around(i/6*Math.PI*2+.5,1.75),[u,v]=around(i/6*Math.PI*2+1.5,.62),w=.05*Math.sin(this.beat*1.5+i);return[V(x,.02,y),V(mix(x,u,.35),.5+w,mix(y,v,.35)),V(u,.85,v),V(e.x+(u-15.5)*.35,1.35+w,e.y+(v-15.5)*.35)];},
  tieKnot(){const e=Q.S.e,b=.03*Math.sin(this.beat*3);return[V(e.x+.42*SX+.12,1.62+b,e.y-.42*SX+.12),V(e.x+.16*SX+.3,1.46+b,e.y-.16*SX+.3),V(e.x-.16*SX+.3,1.46-b,e.y+.16*SX+.3),V(e.x-.42*SX+.12,1.62-b,e.y+.42*SX+.12)];},
  set(){this.beat=0;this.freed=false;const{C,K}=Q.S.D;
   this.HANG.forEach(([a,r,h],i)=>{const[x,y]=around(a,r);thing({x,y,h,cell:[C.gate,C.snow,C.paint,C.museum,C.studio][i],s:[2.3,2.2,2.4,2.2,2.2][i],base:true,rise:1,front:0,tint:[1,.98,1.02],kind:'door',i,move:q=>{if(!Q.S)return;q.x=x;q.y=y;q.h=h+.1*Math.sin(this.beat*1.1+i*1.7);q.rot=(i-2)*-.05+.07*Math.sin(this.beat*.9+i*2);}});});
   {const[x,y]=free(-2.12,4.5);thing({x,y,cell:C.desk,s:2.4,base:true,rise:1,front:0,tint:[1,.98,.96],kind:'desk'});}{const[x,y]=free(2.12,4.4);thing({x,y,cell:C.sofa,s:1.75,base:true,rise:1,flip:true,front:0,tint:[1.02,1.02,1],kind:'sofa'});}
   {const[x,y]=free(.42,3.6);dangle({x,y,cell:C.hand,s:2.5,front:0,tint:[1.2,1.18,1.22],kind:'hand',i:0},()=>this.beat,1.5,.11);}
   for(let i=0;i<6;i++)strand({p:this.root(i),row:K.root,w:.3,w1:.16,rep:.4,grow:1,sway:0,front:i>1&&i<5?null:0,kind:'root',i});strand({p:this.tieKnot(),row:K.link,w:.2,rep:.8,grow:1,sway:0,front:1,kind:'knot'});
   for(let i=0;i<2;i++)this.surge(i,true);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;rods('hand');for(const s of of(strands,'link'))if(!gone(s)){const p=this.line(s.i);if(p)lay(s,p);}for(const s of of(strands,'root'))if(!gone(s))lay(s,this.root(s.i));for(const s of of(strands,'knot'))if(!gone(s))lay(s,this.tieKnot());Q.S.litTo=this.freed?0:clamp(live('wall')/4);},
  hold(i,o={}){const p=this.line(i);if(!p)return;glint(p[3][0],p[3][1],p[3][2],4,.18);clank(.4);return strand({p,row:Q.S.D.K.link,w:.2,rep:.4,flow:.25,sway:0,speed:2.6,front:0,kind:'link',i,...o});},
  ready(){const n=Q.S.stage;for(let i=0;i<5;i++)if(!this.BACK.slice(0,n).includes(i))this.hold(i,{grow:1});for(const i of this.BACK.slice(0,n))this.give(i);for(let i=2;i<2+n;i++)this.surge(i,true);Q.S.want=6.9;},
  intro(sn){Q.S.want=6.9;for(let i=0;i<5;i++)on1(.4+i*.24,()=>this.hold([2,1,3,0,4][i]));rumble(1.1,2.2);on1(sn-.8,()=>noise(.18,.7,700,140));},
  snap(){const e=Q.S.e;for(const s of of(strands,'link'))pluck(s,.14);glint(e.x,1.9,e.y,10,.26);for(const q of of(things,'wall'))spray(q.x,.4,q.y,Q.S.D.C.stone,low()?2:6,3.8,{s:.28});thump(1.8);shake(.4);},
  turn(n){on1(.35,()=>this.give(this.BACK[n-1]));on1(.9,()=>this.surge(n+1));rumble(1,1.4);},
  dead(){const{C,K}=Q.S.D,left=this.BACK.filter(i=>!find('door',i)?.back),T0=.4+left.length*.48+.55;
   /* 남은 문을 하나씩 돌려준다 */left.forEach((i,n)=>on1(.4+n*.48,()=>this.give(i)));
   /* 마지막으로 손목의 매듭만 끊는다 */on1(T0,()=>{const s=of(strands,'knot')[0];if(s){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],10,.3);cut(s,.5,.35);}chime(9,1);noise(.1,.2,5600,2200,'highpass');Q.S.dieTo=1;this.freed=true;});
   /* 빛이 폭포처럼 쏟아지고 뿌리가 풀리고 성벽이 물러난다 */on1(T0+.12,()=>{for(let i=0;i<3;i++){const[x,y]=around((i-1)*1.3,i===1?1.1:1.7);strand({p:[V(x,7.6,y),V(x,5,y),V(x,2.5,y),V(x,0,y)],row:K.beam,w:i===1?1.5:.9,w1:i===1?2:1.2,rep:.0001,flow:0,sway:0,speed:2.4,add:.75,a:i===1?.4:.3,front:0,kind:'pour',i});}row(strands,'root').forEach((s,n)=>on1(Q.S.t+.08*n,()=>cut(s,.6,.4)));Q.S.goTo=1;chime(5,.8);
    for(const q of of(things,'wall')){const[x,y]=around(this.WALL[q.i],8.6);q.riseTo=0;q.speed=1.1;const x0=q.x,y0=q.y;let t=0;q.move=(o,dt)=>{t+=dt;const k=ease(clamp(t/1.4));o.x=mix(x0,x,k);o.y=mix(y0,y,k);};}noise(.12,.9,160,600);const q=of(things,'hand')[0];if(q){if(q.rod)fade(q.rod,.3);const[x,y]=free(.62,3.3);fall(q,{x,y,h:.3,rot:1.4,flat:.65,bounce:.2,done:()=>clank(1)});}});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 셋. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 도면의 교실: 교실 마루 위에 청사진 눈금과 여섯 갈래 핏빛 선이 번진다(uLit). uGo = 밥상의 따뜻한 빛 대신 창으로 드는 아침빛 */
 blueprint:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec2 r=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34),g=vec2(r.x*1.7,r.y*.42+h1(vec2(floor(r.x*1.7),3.))*4.),id=floor(g),f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.1,.08,.075),vec3(.24,.185,.15),fb(vec2(r.x*7.,r.y*1.1))*.8+h1(id)*.25);vec4 o=vec4(c,in1*.92);o=over(o,vec3(.02,.016,.022),smoothstep(.05,.012,f.x)*in1*.85);
 float bl=smoothstep(3.75,3.6,d);o=over(o,vec3(.055,.11,.24),bl*in1*(.72-.4*uGo));vec2 m=.5-abs(fract(q*1.6)-.5);o=over(o,vec3(.46,.66,.96),smoothstep(.035,.01,min(m.x,m.y))*bl*in1*.3*(1.-uDie*.7));o=over(o,vec3(.72,.86,1.),(smoothstep(.045,.015,abs(d-3.6))+smoothstep(.035,.012,abs(d-1.9))+smoothstep(.03,.01,abs(max(abs(q.x),abs(q.y))-1.34)))*in1*.55);
 float k=a*6./6.2832+.5,s=(fract(k)-.5)*6.2832/6.*d+.12*sin(d*3.2+floor(k)*2.+uT*.6),v=smoothstep(.13,.05,abs(s))*smoothstep(4.9,3.9,d)*smoothstep(.45,.9,d);o=over(o,vec3(.08,.0,.01),smoothstep(.2,.09,abs(s))*smoothstep(4.9,3.9,d)*uLit*(1.-uDie)*in1*.7);o=over(o,vec3(.85,.09,.13),v*uLit*(1.-uDie)*in1*(.6+.35*sin(d*4.-uT*3.)));if(uGo>0.)o=over(o,vec3(1.,.9,.7),smoothstep(5.8,.6,d)*uGo*in1*.2);return o;}`,
 /* 펼쳐진 마지막 장: 거대한 원고지 위로 붉은 획이 그어진다(uLit). uGo = 겹쳐 있던 여섯 밤이 제자리로 갈라진다 */
 lastpage:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.1),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec3 c=mix(vec3(.21,.185,.16),vec3(.4,.36,.31),fb(p*2.6)*.5+n*.5);c*=.62+.42*smoothstep(5.4,1.,d);vec4 o=vec4(c,in1*.92);vec2 r=vec2(q.x*.97+q.y*.24,q.y*.97-q.x*.24),g=vec2(r.x*1.55,r.y*1.25),m=.5-abs(fract(g)-.5);o=over(o,vec3(.42,.12,.11),smoothstep(.05,.018,min(m.x,m.y))*in1*.62);
 vec2 id=floor(g),u=fract(g)-.5;float ch=step(.42,h1(id+2.))*step(abs(u.x),.3)*step(abs(u.y),.3)*smoothstep(.1,.04,min(abs(u.x-.2*sin(h1(id)*20.)),min(abs(u.y-.18*cos(h1(id)*31.)),abs(u.x+u.y*(h1(id+5.)-.5)*2.))));o=over(o,vec3(.055,.045,.06),ch*in1*(.72-.5*uGo));
 float s=r.y*.8+r.x*.42+.16*sin(r.x*1.9),w=.46*uLit*(1.-.35*smoothstep(0.,3.6,r.x)),br=fb(vec2(r.x*.9,s*16.));o=over(o,vec3(.09,.0,.01),smoothstep(w+.09,w,abs(s))*step(.02,uLit)*(1.-uDie)*in1*.8);o=over(o,mix(vec3(.5,.03,.05),vec3(.9,.13,.12),br),smoothstep(w,w-.09,abs(s))*step(.02,uLit)*step(.3,br+.5-abs(r.x)*.1)*(1.-uDie)*in1*.88);
 if(uGo>0.){float k=a*6./6.2832,i=floor(k),e=abs(fract(k)-.5);vec3 h=.5+.5*cos(vec3(0.,2.1,4.2)+i*1.05);o=over(o,mix(vec3(.05,.05,.12),h*.55,.55),smoothstep(1.7,4.6,d)*uGo*in1*.55);o=over(o,vec3(1.,.97,.9),smoothstep(.5-.05*uGo,.5,e)*smoothstep(1.1,2.4,d)*uGo*in1*.85);}return o;}`,
 /* 상담실: 옅은 장판 위로 성채의 돌바닥이 바깥에서부터 밀려든다(uLit). uGo = 쏟아지는 흰빛 */
 breach:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec2 g=q*1.15,id=floor(g),f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.24,.25,.255),vec3(.37,.375,.37),n*.6+.4*h1(id));c+=.03*smoothstep(.06,.3,min(f.x,f.y));vec4 o=vec4(c,in1*.92);o=over(o,vec3(.1,.11,.125),smoothstep(.035,.012,min(f.x,f.y))*in1*.7);
 vec2 k=vec2(p.x*1.25,p.y*1.6);k.x+=mod(floor(k.y),2.)*.5;vec2 z=floor(k),t=.5-abs(fract(k)-.5);float R=5.2-3.1*uLit*(1.-uDie)+.55*sin(a*3.+1.)+.9*(h1(z)-.5),st=smoothstep(R-.02,R+.05,d);vec3 s=mix(vec3(.12,.115,.13),vec3(.29,.275,.28),h1(z+4.)*.6+fb(p*4.)*.5);s*=.55+.6*smoothstep(.02,.16,min(t.x,t.y));o=over(o,s,st*in1*.96);o=over(o,vec3(.015,.013,.025),smoothstep(.17,.02,abs(d-R))*in1*.75);
 float cr=smoothstep(.035,.005,abs(fb(vec2(a*2.2,d*.55)+3.)-.5))*smoothstep(1.,2.4,d);o=over(o,vec3(.03,.025,.035),cr*uLit*(1.-uDie)*in1*.7);o=over(o,vec3(.84,.8,.7),smoothstep(.05,.02,abs(d-1.45))*in1*.5);if(uGo>0.)o=over(o,vec3(1.,.98,.9),smoothstep(5.8,.2,d)*uGo*in1*.42);return o;}`};
const P='sz115-',SCENES={
 'RF-1':['f1',{name:'여섯 서명을 묶은 손',K:{line:0,word:1,beam:2,smoke:3},C:{plan:0,hook:1,catch:2,easelA:3,easelB:4,easelC:5,scale:6,seat:7,tome:8,torn:9,spark:10,ink:11},tint:[.036,.042,.06],ground:'blueprint',dead:5.8,tall:1.1,far:.86},[.8,.9,1]],
 'RG-3':['g3',{name:'베어야 할 획 하나',K:{stroke:0,word:1,beam:2,smoke:3},C:{shelfA:0,shelfB:1,stained:2,broken:3,hornA:4,hornB:5,seat:6,spine:7,tome:8,torn:9,spark:10,chip:11},tint:[.055,.036,.05],ground:'lastpage',dead:6,tall:1.1,far:.86},[1,.86,.7]],
 'M-1':['m1',{name:'손끝에 매달린 문',K:{link:0,root:1,beam:2,smoke:3},C:{wallA:0,wallB:1,hand:2,gate:3,snow:4,studio:5,museum:6,desk:7,sofa:8,paint:9,spark:10,stone:11},tint:[.045,.045,.055],ground:'breach',dead:6,tall:1.1,far:.86},[1,.96,.84]]};
for(const k of Object.keys(SCENES)){const[f,D,wave]=SCENES[k];Object.assign(D,{id:'',seat:{x:15.5,y:15.5},src:'assets/r2969/'+f+'.webp'});F.add(P+k,D,ACTS[P+k],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2969__=Object.freeze({revision:'R2969',zones:Object.keys(SCENES).map(k=>P+k)});
})();
