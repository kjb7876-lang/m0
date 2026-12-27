/* R2968 사몽역행 네 대면의 등장·국면 전환·끝 장면. 사몽 틀은 R2966, 글줄을 거는 손은 R2967, 자잘한 손은 R2956·R2961 것을 쓴다.
 *  백색 손님: 붉은 줄로 의자에 묶인 사람들 곁에서 손님들이 박수를 친다. 박수마다 빈 접시 위로 계급장이 튀고 천장에서 중식도가 돈다. 끝에는 공실 장부로 짠 식탁보만 찢겨 내리고, 식탁은 자르지 않는다
 *  재판관: 거꾸로 매달린 관람석에서 시선의 줄이 등으로 이어진다. 끝에는 의사봉이 떨어져도 낙인은 찍히지 않고, 관람석이 무너지며 금박 의자 열여섯이 쏟아진다. 단상에는 아무도 오르지 않는다
 *  종이 왕: 금박에 갇힌 사람들의 가슴에서 유리관이 왕의 가슴으로 모인다. 끝에는 관이 깨지지 않고 늘어지고, 껍질이 벗겨지고, 왕관이 팔랑 떨어지고, 빈 서명란만 남는다
 *  백색 사수: 군악대가 승전가를 연주하고 바닥에 자동 조준 명령선이 깔린다. 끝에는 위쪽의 빛을 먼저 끊고 그다음 명령선을 자른다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·진술·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2968/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit,B=window.__STORYWORLD_BOSS_SCENES_R2966__?.kit,T=window.__STORYWORLD_BOSS_SCENES_R2967__?.kit;if(!F?.add||!F.kit||!U||!M||!B||!T)return;const Q=F.kit,{row,leave}=U,{lay,near,wares,glint,gone,warm,fade,slack}=M,{glide,find,live,page}=B,{banner}=T,{V,clamp,mix,ease,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,chime,clank,thump,noise,rumble,shake,low}=Q,SX=Math.SQRT1_2;
/* 매달려 있던 것이 떨어져 튀고 눕는다 */const fall=(q,o={})=>{const h0=q.h,land=o.h??.3,r0=q.rot,x0=q.x,y0=q.y;let t=0,hit=0;q.move=(v,dt)=>{t+=dt;const T1=Math.sqrt((h0-land)/6.5),u=t-T1;if(u<0){v.h=h0-6.5*t*t;v.rot=r0+(o.turn??0)*t/T1;}else{if(!hit){hit=1;o.done?.(v);}const b=o.bounce??.35,w=clamp(u/.34);v.h=land+Math.sin(Math.PI*w)*b;v.rot=mix(r0+(o.turn??0),o.rot??r0,ease(w));v.flat=mix(1,o.flat??1,ease(w));}v.x=mix(x0,o.x??x0,clamp(t/(T1+.3)));v.y=mix(y0,o.y??y0,clamp(t/(T1+.3)));};return q;};

const ACTS={
 /* 백색 손님 */
 'sz115-RB-6':{
  ON:[2,4,6],HAND:[-1.16,1.16,-1.62,1.62,-2.06,2.06],SEAT:[-.62,.62,-.98,.98],WORD:[[-1.2,-.46,3.5],[-.4,.4,4.7],[.46,1.2,3.5]],
  path(i){const[a,b,h]=this.WORD[i];return banner(a,b,h,4.75,k=>.07*Math.sin(this.beat*1.1+i*2+k*5));},
  /* 식탁보를 만국기처럼 건다 */hang(i,o={}){noise(.08,.5,2600,900,'highpass');return page(strand({p:this.path(i),row:Q.S.D.K.cloth,w:.9,flow:0,sway:0,speed:1.5,front:0,kind:'cloth',i,...o}),2);},
  bind(q){const t=of(things,'table')[0];return slack(V(t.x+(q.x<t.x?-.5:.5),.75,t.y+(q.x<t.x?.5:-.5)),V(q.x,1.05,q.y),-.18,.02*Math.sin(this.beat*2+q.i));},
  clap(n){for(let i=0;i<n;i++){const q=find('clap',this.WHO[i]);if(q&&!q.on){q.on=true;q.at=this.beat;}}},WHO:[2,3,0,1,4,5],
  /* 박수 한 번의 세기: 여럿이 거의 한꺼번에 친다 */hit(i){return this.quiet?0:Math.pow(Math.max(0,Math.sin(this.beat*5.2-i*.22)),6);},
  set(){this.beat=0;this.quiet=false;this.tap=0;const{C,K}=Q.S.D,[x,y]=around(0,5);
   thing({x,y,cell:C.table,s:4.5,base:true,rise:1,front:0,tint:[.98,.96,.94],kind:'table',move:(q,dt)=>{if(Q.S)warm(q,this.quiet?[1.14,1.06,.94]:[.98,.96,.94],near(dt,2));}});
   for(let i=0;i<2;i++){const[u,v]=around(i?.8:-.8,5.9);thing({x:u,y:v,cell:i?C.mirrorB:C.mirrorA,s:4,base:true,rise:1,front:0,tint:[.96,.96,1.02],kind:'mirror',i,move:(q,dt)=>{if(Q.S)warm(q,this.quiet?[1.12,1.1,1.06]:[.92+.1*this.hit(0),.92+.08*this.hit(0),1],near(dt,6));}});}
   this.SEAT.forEach((a,i)=>{const[u,v]=around(a,3.7),q=thing({x:u,y:v,cell:i%2?C.guestB:C.guestA,s:2.05,base:true,rise:1,flip:a>0,front:0,tint:[.86,.84,.88],kind:'guest',i,move:(o,dt)=>{if(Q.S)warm(o,o.free?[1.24,1.16,1.04]:[.86,.84,.88],near(dt,2.4));}});if(q)strand({p:this.bind(q),row:K.cord,w:.17,grow:1,rep:.42,sway:0,front:0,kind:'cord',i});});
   this.HAND.forEach((a,i)=>{const[u,v]=free(a,i<2?4.5:4.3);thing({x:u,y:v,cell:i%3===2||i===1?C.clapB:C.clapA,s:2.35,base:true,rise:1,flip:a>0,front:0,tint:[.72,.72,.78],kind:'clap',i,move:(q,dt)=>{if(!Q.S)return;const k=q.on&&!this.quiet?this.hit(i):0;q.flat=1-.045*k;q.h=.07*k;q.rot=.03*k*(a>0?1:-1);warm(q,q.on&&!this.quiet?[1.08+.16*k,1.05+.12*k,1.04]:[.7,.7,.76],near(dt,8));}});});
   /* 계급장: 식탁 위 빈 접시에서 박수마다 튀어 오른다 */for(let i=0;i<5;i++){const s=(i-2)*.62;thing({x:x+s*SX+.2,y:y-s*SX+.2,h:1.75,cell:C.medal,s:.62,front:0,tint:[1.1,1.06,1],kind:'medal',i,move:(q,dt)=>{if(!Q.S)return;q.x=x+s*SX+.2;q.y=y-s*SX+.2;const k=this.quiet?0:Math.abs(Math.sin(this.beat*2.6-i*.5));q.h=mix(q.h,1.72+(.35+.16*(i%3))*k,near(dt,18));q.rot=this.quiet?q.rot*(1-near(dt,4)):Math.sin(this.beat*5.2+i*2)*.5*k;q.flat=mix(.55,1,k);}});}
   /* 중식도: 천장 아래에서 원을 그리며 돈다 */for(let i=0;i<6;i++){const at=()=>{const a=i/6*Math.PI*2+this.beat*.55*this.spin;return[15.5+Math.cos(a)*3.1-.6,4.75+.14*Math.sin(this.beat*1.6+i),15.5+Math.sin(a)*3.1-.6];},p=(this.spin=1,at());thing({x:p[0],h:p[1],y:p[2],cell:C.blade,s:1.35,front:0,tint:[1.04,1.04,1.1],kind:'blade',i,move:q=>{if(!Q.S)return;const v=at();q.x=v[0];q.h=v[1];q.y=v[2];q.rot=.22*Math.sin(this.beat*2+i*1.4);q.flat=1;}});}
   for(let i=0;i<4;i++){const a=[-1.32,1.32,-.3,.3][i],[u,v]=around(a,i<2?3.7:4.3),h=i<2?2.7:3.3;thing({x:u,y:v,h,cell:C.paper,s:.95,front:0,tint:[1.02,1,.96],kind:'paper',i,move:q=>{if(!Q.S)return;q.x=u;q.y=v;q.h=h+.12*Math.sin(this.beat*.9+i*1.7);q.rot=.14*Math.sin(this.beat*.8+i*2.1);}});}
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'cloth'))if(!gone(s)){lay(s,this.path(s.i));page(s,2);}for(const s of of(strands,'cord')){const q=find('guest',s.i);if(q&&!gone(s)&&!q.free)lay(s,this.bind(q));}
   if(!this.quiet&&Q.S.mode==='fight'){const k=Math.floor((this.beat*5.2+4.7)/(Math.PI*2));if(k!==this.tap){this.tap=k;noise(.035,.05,2600,1500,'bandpass');}}Q.S.litTo=this.quiet?0:clamp(live('cloth')/3);},
  ready(){this.clap(this.ON[Q.S.stage]);for(let i=0;i<=Q.S.stage;i++)this.hang([1,0,2][i],{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;on1(.45,()=>this.clap(1));on1(.95,()=>this.clap(2));on1(sn-.9,()=>this.hang(1));for(let i=0;i<5;i++)on1(.6+i*.22,()=>clank(.35));rumble(.7,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'cloth'))pluck(s,.12);for(const s of of(strands,'cord'))pluck(s,.08);glint(e.x,1.9,e.y,11,.26);spray(e.x,.3,e.y,Q.S.D.C.glass,low()?4:10,4.6,{s:.22});clank(1.5);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.clap(this.ON[n]);noise(.16,.4,2600,1300,'bandpass');});on1(.8,()=>this.hang([1,0,2][n]));spray(e.x,.3,e.y,Q.S.D.C.glass,8,4.4,{s:.22});rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 식탁 다리는 두고 식탁보만 찢어 내린다 */[1,0,2].forEach((i,n)=>on1(.4+n*.45,()=>{const s=of(strands,'cloth').find(v=>v.i===i&&!gone(v));if(!s)return;const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],6,.24);spray(m[0],m[1],m[2],C.paper,low()?1:3,2.2,{leaf:true,s:.34});noise(.16,.3,4200,1300,'highpass');cut(s,.45+.1*n,.9);}));
   /* 박수가 멎고 중식도가 내려와 식탁 둘레에 놓인다 */on1(1.7,()=>{this.quiet=true;Q.S.dieTo=1;this.spin=0;for(const q of of(things,'clap'))q.on=false;chime(2,.8);row(things,'blade').forEach((q,n)=>{const[x,y]=around((n-2.5)*.36,3);fall(q,{x,y,h:.2,rot:1.35*(n%2?-1:1),flat:.6,bounce:.22,done:v=>{clank(.55);glint(v.x,.4,v.y,2,.16);}});});});
   row(things,'guest').forEach((q,n)=>on1(1.95+n*.28,()=>{const s=of(strands,'cord').find(v=>v.i===q.i&&!gone(v));if(s){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],4,.2);cut(s,.5,.6);}q.free=true;chime(4+n,.5);}));
   /* 신문 사진의 웃음이 멎고 접혀 내린다 */on1(2.3,()=>row(things,'paper').forEach((q,n)=>{const x=q.x,y=q.y,h=q.h;let t=0;q.move=(o,dt)=>{t+=dt;const k=clamp((t-n*.12)/1.5);o.h=mix(h,.12,k*k*(1.4-.4*k));o.x=x+.3*Math.sin(t*2.2+n)*(1-k);o.y=y-.3*Math.sin(t*2.2+n)*(1-k);o.rot=mix(.3*Math.sin(t*2.4+n),(n-1.5)*.4,k);o.flat=mix(1,.5,k);};}));
   on1(3.5,()=>{Q.S.goTo=1;chime(8,.8);});}},

 /* 재판관 */
 'sz115-RC-3':{
  ON:[2,4,6],TIER:[[-.9,4.9,4.7],[0,5.4,6],[.9,4.9,4.7]],WHO:[0,2,1,0,2,1],
  path(){return banner(-.64,.64,3.75,5.1,k=>.06*Math.sin(this.beat*1.1+k*5));},
  /* 관람석의 눈에서 재판관의 등으로. 인형 줄처럼 팽팽하다 */line(i){const e=Q.S.e,q=find('gallery',this.WHO[i]),s=((i*5)%6-2.5)*.17,w=.05*Math.sin(this.beat*3+i*2);if(!q)return null;const a=V(q.x+s*1.6*SX,q.h-.2,q.y-s*1.6*SX),b=V(e.x-.35+s*SX,2.05-.12*(i%3),e.y-.35-s*SX);return[a,V(mix(a[0],b[0],.33)+w,mix(a[1],b[1],.33)-.12,mix(a[2],b[2],.33)-w),V(mix(a[0],b[0],.67)-w,mix(a[1],b[1],.67)-.1,mix(a[2],b[2],.67)+w),b];},
  tie(i,o={}){const p=this.line(i);if(!p)return;glint(p[3][0],p[3][1],p[3][2],4,.18);chime(1+i,.45);return strand({p,row:Q.S.D.K.gaze,w:.26,rep:.3,flow:.35,sway:0,speed:2.6,front:0,add:.12,kind:'gaze',i,...o});},
  cord(q){const t=q.top;return[1,.72,.44,.16].map((k,j)=>V(mix(t[0],q.x,j/3*.68),mix(t[1],q.h,j/3*.68),mix(t[2],q.y,j/3*.68)));},
  set(){this.beat=0;this.still=false;const{C,K}=Q.S.D,[x,y]=around(0,5.7);
   thing({x,y,cell:C.bench,s:5,base:true,rise:1,front:0,tint:[.92,.94,1.04],kind:'bench',move:(q,dt)=>{if(Q.S)warm(q,this.still?[.74,.78,.9]:[.92,.94,1.04],near(dt,1.6));}});
   this.TIER.forEach(([a,r,h],i)=>{const[u,v]=around(a,r);thing({x:u,y:v,h,cell:C.gallery,s:3.1,flip:a>0,front:0,tint:[1.04,1,1.06],kind:'gallery',i,move:(q,dt)=>{if(!Q.S)return;q.rot=.018*Math.sin(this.beat*1.1+i*2);q.h=h+.04*Math.sin(this.beat*1.3+i);const n=of(strands,'gaze').some(s=>!gone(s)&&this.WHO[s.i]===i);warm(q,n?[1.2,1.14,1.2]:[.9,.88,.96],near(dt,3));}});});
   /* 책장처럼 접혀 올라온 바닥 넷 */[-1.3,1.3,-1.78,1.78].forEach((a,i)=>{const[u,v]=free(a,i<2?4.9:4.7);thing({x:u,y:v,cell:i%2?C.slabB:C.slabA,s:[3.3,3.3,2.7,2.7][i],base:true,rise:1,flip:a>0,front:0,tint:[.9,.92,1.04],kind:'slab',i,move:q=>{if(Q.S)q.rot=.015*Math.sin(this.beat*.8+i*2);}});});
   {const[a,b]=free(1.12,4.3),q=thing({x:a,y:b,h:2.9,cell:C.gavel,s:3,front:0,tint:[1.14,1.12,1.16],kind:'gavel',move:o=>{if(!Q.S)return;/* 매달린 길이 5.2 (R3054 진자와 같다) */const t=.1*Math.sin(this.beat*1.4);o.top=[a,8.4,b];o.th=t;o.rot=t;o.x=a+Math.sin(t)*5.2*SX;o.y=b-Math.sin(t)*5.2*SX;o.h=8.4-Math.cos(t)*5.2;}});if(q){q.top=[a,8.4,b];q.rod=strand({p:this.cord(q),row:K.smoke,w:.12,grow:1,rep:.3,sway:0,front:0,kind:'rod'});}}
   /* 종이칼 여덟은 떨어지지 못하고 허공에 걸려 있다 */for(let i=0;i<8;i++){const a=(i-3.5)*.42,[u,v]=around(a,3.5+.5*(i%2)),h=4.5+.5*((i*3)%4)/2;thing({x:u,y:v,h,cell:C.knife,s:.8,front:0,tint:[1.05,1.05,1.12],kind:'knife',i,move:q=>{if(!Q.S)return;q.x=u;q.y=v;q.h=h+.1*Math.sin(this.beat*1.7+i*1.3);q.rot=.1*Math.sin(this.beat*1.1+i*2);}});}
   wares([[2.25,C.jar,1.15,3.6],[-2.2,C.nail,.9,3.7]],[.92,.96,1.06]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'gaze'))if(!gone(s)){const p=this.line(s.i);if(p)lay(s,p);}for(const s of of(strands,'word'))if(!gone(s)){lay(s,this.path());page(s,1);}for(const q of of(things,'gavel'))if(q.rod&&!gone(q.rod))lay(q.rod,this.cord(q));Q.S.litTo=this.still?0:clamp(live('gaze')/6);},
  judge(o={}){return page(strand({p:this.path(),row:Q.S.D.K.word,w:.62,flow:0,sway:0,speed:1.1,front:1,a:.95,add:.12,kind:'word',...o}),1);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.tie(i,{grow:1});this.judge({grow:1});Q.S.want=6.9;},
  intro(sn){Q.S.want=6.9;for(let i=0;i<2;i++)on1(.5+i*.45,()=>this.tie(i));on1(sn-1,()=>{this.judge();clank(1.1);});rumble(.9,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'gaze'))pluck(s,.14);glint(e.x,1.9,e.y,11,.26);spray(e.x,.3,e.y,Q.S.D.C.page,low()?4:10,4.6,{s:.24,leaf:true});clank(1.8);thump(1.4);shake(.3);},
  turn(n){const e=Q.S.e;for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.35+(i-this.ON[n-1])*.4,()=>this.tie(i));spray(e.x,.3,e.y,Q.S.D.C.page,9,4.4,{s:.24,leaf:true});clank(1.4);rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 못이 뽑히듯 시선의 줄이 하나씩 끊긴다 */row(strands,'gaze').forEach((s,n)=>on1(.3+n*.17,()=>{const m=Q.bez(s.p,.1);glint(m[0],m[1],m[2],4,.2);cut(s,.1,.7);clank(.7);}));on1(.9,()=>{for(const s of of(strands,'word'))fade(s,.6);});
   /* 의사봉이 떨어진다. 바닥에는 아무 자국도 남지 않는다 */on1(1.35,()=>{const q=of(things,'gavel')[0];if(!q)return;if(q.rod)fade(q.rod,.25);const[x,y]=around(.62,2.7);fall(q,{x,y,h:.75,rot:-1.05,turn:-.5,bounce:.3,done:v=>{thump(1.7);shake(.45);clank(1.3);spray(v.x,.2,v.y,C.page,low()?3:8,4,{s:.24,leaf:true});}});});
   on1(1.75,()=>{Q.S.dieTo=1;this.still=true;});
   /* 관람석이 무너지고 금박 의자 열여섯이 우박처럼 쏟아진다 */row(things,'gallery').forEach((q,n)=>on1(1.85+n*.2,()=>fall(q,{h:1.05,rot:(n-1)*.34,flat:.72,bounce:.16,done:v=>{thump(1.1);noise(.16,.4,900,160);spray(v.x,.4,v.y,C.page,low()?2:5,3.4,{s:.24,leaf:true});v.tint=[.7,.7,.8];}})));
   for(let i=0;i<16;i++)on1(2.05+i*.055,()=>{const a=(i-7.5)*.25,[x,y]=around(a+.08*(i%3-1),2.6+.85*((i*7)%5)/4),q=thing({x:x-.5*SX,y:y+.4,h:6.6+.3*(i%4),cell:i%3?C.tumble:C.chair,s:1.15,flip:i%2===1,front:0,in:.12,tint:[1.14,1.08,.96],kind:'chair',i});if(q)fall(q,{x,y,h:i%3?.34:.42,turn:(i%2?1:-1)*(1.2+.3*(i%3)),rot:i%3?(i%2?.3:-.3):.12*(i%2?1:-1),bounce:.4,done:()=>{if(i%2===0)clank(.5);if(i%4===0)chime(1,.5);}});});
   on1(3.6,()=>{Q.S.goTo=1;chime(4,.8);});}},

 /* 종이 왕 */
 'sz115-RC-6':{
  ON:[2,3,5],at:[-1.62,-1.14,.7,1.18,1.66],WHO:[1,3,0,4,2],WORD:[[-1.2,-.4,3.6],[.4,1.2,3.6]],
  path(i){const e=Q.S.e,q=find('gild',i);if(!q)return null;const a=V(e.x-.05+.1*(i-2)*SX,1.55+.07*(i%3),e.y-.05-.1*(i-2)*SX),b=V(q.x,1.45,q.y),w=.1*Math.sin(this.beat*1.6+i*1.7),n=(i%2?1:-1)*.35;return[a,V(mix(a[0],b[0],.33)+n*SX,2.2+w,mix(a[2],b[2],.33)-n*SX),V(mix(a[0],b[0],.7)-n*SX*.6,1.95-w,mix(a[2],b[2],.7)+n*SX*.6),b];},
  suck(i,o={}){const p=this.path(i);if(!p)return;const q=find('gild',i);q.held=true;glint(p[3][0],p[3][1],p[3][2],5,.22);noise(.08,.5,500,1500,'bandpass');return strand({p,row:Q.S.D.K.tube,w:.34,rep:.3,flow:-.9,sway:0,speed:2,front:0,kind:'tube',i,...o});},
  say(i){const[a,b,h]=this.WORD[i];return banner(a,b,h,5,k=>.07*Math.sin(this.beat*1.2+i*2+k*4));},
  order(i,o={}){clank(.8);return page(strand({p:this.say(i),row:Q.S.D.K.word,w:.78,flow:0,sway:0,speed:1.6,front:1,a:.95,add:.15,kind:'order',i,...o}),2);},
  set(){this.beat=0;this.free=false;const{C}=Q.S.D,[x,y]=around(0,5.3);
   thing({x,y,cell:C.throne,s:4,base:true,rise:1,front:0,tint:[1,.96,.9],kind:'throne',move:(q,dt)=>{if(Q.S)warm(q,this.free?[.84,.86,.92]:[1.04+.05*Math.sin(this.beat*2),.99,.9],near(dt,2));}});
   for(let i=0;i<2;i++){const[u,v]=around(i?.72:-.72,6);thing({x:u,y:v,cell:i?C.doorB:C.doorA,s:3.8,base:true,rise:1,front:0,tint:[.96,.92,.88],kind:'vault',i,move:(q,dt)=>{if(Q.S)warm(q,this.free?[1.1,1.06,1]:[.92,.88,.84],near(dt,2));}});}
   this.at.forEach((a,i)=>{const[u,v]=free(a,i===2?4.4:4.2);thing({x:u,y:v,cell:[C.gildA,C.gildB,C.gildC,C.gildA,C.gildB][i],s:[2.4,2.5,2.4,2.4,2.5][i],base:true,rise:1,flip:a>0,front:0,tint:[.98,.94,.9],kind:'gild',i,move:(q,dt)=>{if(!Q.S)return;q.rot=q.held?.02*Math.sin(this.beat*9+i*2):0;warm(q,q.cell===C.shell?[1.04,1.02,1]:q.held?[1.16+.14*Math.sin(this.beat*4+i),1.02,.88]:[.92,.88,.84],near(dt,5));}});});
   for(let i=0;i<2;i++){const[u,v]=around(i?.4:-.4,4.6),h=4.75;thing({x:u,y:v,h,cell:C.stamp,s:1.5,front:0,tint:[1.16,1.12,1.12],kind:'stamp',i,move:q=>{if(!Q.S)return;q.x=u;q.y=v;q.rot=.05*Math.sin(this.beat*1.2+i*2);/* 허공을 자꾸 찍는다 */q.h=h-(this.free?0:.42*Math.pow(Math.max(0,Math.sin(this.beat*2+i*Math.PI)),10));}});}
   {const e=Q.S.e;thing({x:e.x-.2,y:e.y-.2,h:3.75,cell:C.crown,s:1.35,front:null,tint:[1.18,1.12,1],kind:'crown',move:(q,dt)=>{const o=Q.S?.e;if(!o||this.free)return;q.x=o.x-.2;q.y=o.y-.2;q.h=3.75+.07*Math.sin(this.beat*1.8);q.rot=.05*Math.sin(this.beat*1.1);q.s=1.35;}});}
   for(let i=0;i<4;i++){const a=[-2.1,2.1,-2.5,2.5][i],[u,v]=around(a,3.9);thing({x:u,y:v,h:.12,cell:C.leaf,s:.4,rot:i,front:0,flat:.6,tint:[1.1,1.05,1],kind:'ware',i:90+i});}Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'tube'))if(!gone(s)&&!s.sag){const p=this.path(s.i);if(p)lay(s,p);}for(const s of of(strands,'order'))if(!gone(s)){lay(s,this.say(s.i));page(s,2);}Q.S.litTo=this.free?0:clamp(live('tube')/5);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.suck(this.WHO[i],{grow:1});for(let i=0;i<Math.min(2,Q.S.stage+1);i++)this.order(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;for(let i=0;i<2;i++)on1(.5+i*.45,()=>this.suck(this.WHO[i]));on1(sn-.9,()=>this.order(0));rumble(.8,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'tube'))pluck(s,.14);glint(e.x,1.9,e.y,11,.26);spray(e.x,.3,e.y,Q.S.D.C.leaf,low()?4:11,4.8,{s:.24});clank(1.5);thump(1.2);},
  turn(n){const e=Q.S.e;for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.35+(i-this.ON[n-1])*.4,()=>this.suck(this.WHO[i]));if(n===1)on1(1,()=>this.order(1));spray(e.x,.3,e.y,Q.S.D.C.leaf,9,4.6,{s:.24});rumble(1,1.3);},
  dead(){const{C}=Q.S.D;for(const s of of(strands,'order'))on1(.25+s.i*.2,()=>fade(s,.6));
   /* 관은 깨지지 않는다. 왕의 가슴에서 빠져 축 늘어진다 */row(strands,'tube').forEach((s,n)=>on1(.4+n*.26,()=>{s.sag=true;s.flow=0;const m=s.p[0];glint(m[0],m[1],m[2],5,.22);noise(.1,.4,900,220);const from=s.p.map(v=>[...v]);const q=find('gild',s.i),to=[.12,.4,.7,1].map((k,j)=>{const x=mix(15.7,q.x,k),y=mix(15.7,q.y,k),b=(j%2?.3:-.25)*(j===3?0:1);return V(x+b,.08+.02*j,y-b);}),t0=Q.S.t;
     /* 껍질이 벗겨지고 사람이 있던 자리가 빈다 */const w=q.move;q.move=(o,dt)=>{w(o,dt);if(!Q.S)return;const k=clamp((Q.S.t-t0)/.75),z=k*k*(1.6-.6*k);for(let a=0;a<4;a++)for(let b=0;b<3;b++)s.p[a][b]=mix(from[a][b],to[a][b],z);if(k>=1&&o.cell!==C.shell){q.held=false;o.cell=C.shell;o.s*=.9;glint(o.x,1.5,o.y,7,.24);spray(o.x,1.2,o.y,C.leaf,low()?2:5,2.6,{leaf:true,s:.2});chime(4+n,.6);}};}));
   on1(1.9,()=>{Q.S.dieTo=1;this.free=true;
    /* 왕관이 팔랑 떨어진다 */const q=of(things,'crown')[0];if(q){const x=q.x,y=q.y,h=q.h,[u,v]=around(-.5,1.2);let t=0;q.move=(o,dt)=>{t+=dt;const k=clamp(t/1.35);o.h=mix(h,.28,k*k*(1.3-.3*k));o.x=mix(x,u,k)+.35*Math.sin(t*4.4)*(1-k);o.y=mix(y,v,k)-.35*Math.sin(t*4.4)*(1-k);o.rot=mix(.5*Math.sin(t*4.4),-.2,k);o.flat=mix(1,.7,k);if(k>=1&&!o.down){o.down=true;noise(.05,.2,2400,800);glint(o.x,.4,o.y,3,.18);}};}});
   /* 이름을 적지 않는다: 서명란이 빈 종이 한 장 */on1(2.3,()=>{const[x,y]=around(.62,1.35),q=thing({x,y,h:2.6,cell:C.blank,s:1.15,front:0,in:.3,tint:[1.1,1.08,1.04],kind:'sheet'});if(q){let t=0;q.move=(o,dt)=>{t+=dt;const k=clamp(t/1.3);o.h=mix(2.6,.14,k*k*(1.4-.4*k));o.rot=mix(.3*Math.sin(t*3),.12,k);o.flat=mix(1,.55,k);};}});
   for(let k=0;k<6;k++)on1(2+k*.24,()=>{const[x,y]=around(k*2.4,1.2+k*.45);spray(x,4.2,y,C.leaf,low()?1:3,1,{leaf:true,s:.2,up:-.2,g:1.1});});on1(3.4,()=>{Q.S.goTo=1;chime(7,.8);});}},

 /* 백색 사수 */
 'sz115-RE-3':{
  ON:[2,4,6],LINE:[2,3,5],at:[-.92,.92,-1.36,1.36,-1.78,1.78],LAMP:[[-.62,4.2,5],[.62,4.2,5],[0,4.6,5.9]],
  path(){return banner(-.8,.8,3.4,5.2,k=>.06*Math.sin(this.beat*1.2+k*5));},
  play(n){for(let i=0;i<n;i++){const q=find('band',i);if(q)q.on=true;}},
  cone(i){const q=find('rig',i),e=Q.S.e,k=.5+.5*Math.sin(this.beat*.7+i*2.1),x=mix(e.x,15.5+[-1.6,1.6,0][i]*SX,k*.8),y=mix(e.y,15.5-[-1.6,1.6,0][i]*SX,k*.8),a=V(q.x,q.h-.45,q.y),b=V(x,.05,y);return[a,V(mix(a[0],b[0],.33),mix(a[1],b[1],.33),mix(a[2],b[2],.33)),V(mix(a[0],b[0],.67),mix(a[1],b[1],.67),mix(a[2],b[2],.67)),b];},
  shine(i,o={}){const q=find('rig',i);if(!q)return;q.lit=true;clank(.7);glint(q.x,q.h-.4,q.y,5,.24);return strand({p:this.cone(i),row:Q.S.D.K.beam,w:.3,w1:1.5,rep:.0001,flow:0,sway:0,speed:5,add:.75,a:.34,front:0,kind:'light',i,...o});},
  /* 포탑과 조명 밑에서 나온 선이 바닥을 기어 선로 위를 겨눈다 */aim(i){const a=[-1.9,1.9,-1.05,1.05,0][i],[x,y]=around(a,5),b=a*.32+.1*Math.sin(this.beat*.9+i*1.8),[u,v]=around(Math.PI-b*.9,1.9+.25*(i%2)),w=.35*(i%2?1:-1);return[V(x,.05,y),V(mix(x,u,.34)+w*SX,.06,mix(y,v,.34)-w*SX),V(mix(x,u,.68)-w*SX*.6,.06,mix(y,v,.68)+w*SX*.6),V(u,.06,v)];},
  draw(i,o={}){noise(.06,.4,1600,3200,'bandpass');return strand({p:this.aim(i),row:Q.S.D.K.line,w:.3,rep:.26,flow:2.2,sway:0,speed:2.6,front:0,add:.35,kind:'aim',i,...o});},
  set(){this.beat=0;this.dark=false;const{C}=Q.S.D;{const[x,y]=around(-.42,6);thing({x,y,cell:C.car,s:4.3,base:true,rise:1,front:0,tint:[.86,.88,.96],kind:'car'});}
   /* 원룸 책상은 환영이라 비친다 */{const[x,y]=around(.42,5.4);thing({x,y,cell:C.desk,s:3.2,base:true,rise:1,front:0,a:.82,tint:[1.02,.98,1.02],kind:'desk',move:q=>{if(Q.S&&!this.dark)q.a=.74+.1*Math.sin(this.beat*7)*Math.sin(this.beat*1.3);}});}
   this.LAMP.forEach(([a,r,h],i)=>{const[x,y]=around(a,r);thing({x,y,h,cell:C.rig,s:2.4,flip:i===1,front:0,tint:[.92,.94,1.02],kind:'rig',i,move:(q,dt)=>{if(!Q.S)return;q.x=x;q.y=y;q.h=h+.04*Math.sin(this.beat*1.2+i*2);q.rot=.03*Math.sin(this.beat*1.1+i*2);warm(q,q.lit?[1.34,1.3,1.2]:[.86,.88,.96],near(dt,4));}});});
   this.at.forEach((a,i)=>{const[x,y]=free(a,i<2?4.3:4.4);thing({x,y,cell:[C.horn,C.drum,C.drum,C.horn,C.tray,C.brass][i],s:2.3,base:true,rise:1,flip:a<0,front:0,tint:[.72,.73,.8],kind:'band',i,move:(q,dt)=>{if(!Q.S)return;/* 넷에 한 번 발을 구른다. 모두 같은 박자다 */const k=q.on&&!this.dark?Math.pow(Math.max(0,Math.sin(this.beat*4.4+(i%2?Math.PI:0))),4):0;q.h=.09*k;q.flat=1-.03*k;q.rot=q.on&&!this.dark?.045*Math.sin(this.beat*2.2)*(i%2?-1:1):q.rot*(1-near(dt,5));warm(q,q.on&&!this.dark?[1.12+.1*k,1.1+.1*k,1.12]:[.68,.69,.77],near(dt,5));}});});
   for(let i=0;i<2;i++){const a=i?2.18:-2.18,[x,y]=free(a,4.6);thing({x,y,cell:C.turret,s:1.9,base:true,rise:1,flip:i===1,front:0,tint:[.96,.96,1.02],kind:'turret',i,move:(q,dt)=>{if(Q.S)warm(q,this.dark?[.66,.68,.76]:[1.04+.14*Math.max(0,Math.sin(this.beat*5+i*3)),.98,1.02],near(dt,6));}});}
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'light'))if(!gone(s)){const q=find('rig',s.i);if(q)lay(s,this.cone(s.i));}for(const s of of(strands,'aim'))if(!gone(s))lay(s,this.aim(s.i));for(const s of of(strands,'word'))if(!gone(s)){lay(s,this.path());page(s,1);}Q.S.litTo=this.dark?0:clamp(live('light')/3);},
  title(o={}){return page(strand({p:this.path(),row:Q.S.D.K.word,w:.74,flow:0,sway:0,speed:1.1,front:1,a:.95,add:.16,kind:'word',...o}),1);},
  ready(){const n=Q.S.stage;this.play(this.ON[n]);for(let i=0;i<=n;i++)this.shine(i,{grow:1});for(let i=0;i<this.LINE[n];i++)this.draw(i,{grow:1});this.title({grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;on1(.4,()=>this.shine(0));on1(.75,()=>{this.play(2);chime(5,.8);chime(7,.6);});for(let i=0;i<2;i++)on1(1.1+i*.35,()=>this.draw(i));on1(sn-.95,()=>this.title());rumble(.7,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'aim'))pluck(s,.12);glint(e.x,1.9,e.y,12,.26);spray(e.x,.3,e.y,Q.S.D.C.steel,low()?4:10,4.8,{s:.22});chime(5,1);chime(9,1);thump(1.3);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.shine(n);this.play(this.ON[n]);chime(5+n,.9);});for(let i=this.LINE[n-1];i<this.LINE[n];i++)on1(.7+(i-this.LINE[n-1])*.3,()=>this.draw(i));spray(e.x,.3,e.y,Q.S.D.C.steel,9,4.6,{s:.22});rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 위쪽의 빛을 먼저 끊는다 */row(strands,'light').reverse().forEach((s,n)=>on1(.35+n*.32,()=>{const q=find('rig',s.i);fade(s,.14);if(q){q.lit=false;glint(q.x,q.h-.3,q.y,8,.26);spray(q.x,q.h-.4,q.y,C.steel,low()?1:4,2.4,{s:.16});}clank(1.3);noise(.1,.12,5200,2400,'highpass');}));
   on1(1.35,()=>{Q.S.dieTo=1;this.dark=true;for(const q of of(things,'band'))q.on=false;for(const s of of(strands,'word'))fade(s,.5);const q=of(things,'desk')[0];if(q){q.to=0;const a=q.a;let t=0;q.move=(o,dt)=>{t+=dt;o.a=a*(1-clamp(t/.8));};}chime(1,.9);});
   /* 그다음 바닥의 명령선 */row(strands,'aim').forEach((s,n)=>on1(1.75+n*.22,()=>{const m=Q.bez(s.p,.5);glint(m[0],.2,m[2],5,.22);cut(s,.5,.5);clank(.8);}));
   on1(3.3,()=>{Q.S.goTo=1;chime(6,.8);});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 만찬장: 흑백 마름모 타일 위에 흰 식탁보가 흘러내려 번진다(uLit). 박수의 물결이 퍼진다. uGo = 따뜻한 등불 */
 feast:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec2 g=vec2(q.x+q.y,q.x-q.y)*.78,id=floor(g),f=.5-abs(fract(g)-.5);float e=min(f.x,f.y),z=mod(id.x+id.y,2.);vec3 c=mix(vec3(.075,.07,.085),vec3(.36,.345,.34),z);c*=.62+.45*n+.1*h1(id);c+=.05*smoothstep(.05,.3,e);vec4 o=vec4(c,in1*.92);o=over(o,vec3(.03,.025,.035),smoothstep(.035,.01,e)*in1*.85);
 float R=2.2+uLit*2.1+.34*sin(a*5.+1.)+.2*sin(a*11.+uT*.4),cl=smoothstep(R+.03,R-.03,d)*step(.02,uLit)*(1.-uDie),fo=.5+.5*sin(a*22.+d*1.4+n*4.);o=over(o,mix(vec3(.46,.43,.4),vec3(.74,.71,.65),fo),cl*in1*.62);o=over(o,vec3(.1,.07,.08),smoothstep(.09,.02,abs(d-R))*step(.02,uLit)*(1.-uDie)*in1*.8);float ln=smoothstep(.08,.03,abs(fract(d*2.2)-.5))*cl;o=over(o,vec3(.3,.12,.13),ln*in1*.28);
 float w=fract(uT*.83),rg=smoothstep(.16,.02,abs(d-w*5.4))*(1.-w)*(1.-uDie);o=over(o,vec3(1.,.95,.85),rg*in1*(.12+.3*uLit));o=over(o,vec3(.8,.64,.36),(smoothstep(.05,.02,abs(d-4.7))+smoothstep(.035,.012,abs(d-4.5)))*in1*.6);if(uGo>0.)o=over(o,vec3(1.,.82,.54),smoothstep(5.6,.5,d)*uGo*in1*.2);return o;}`,
 /* 접힌 법정: 도장 마루와 재판정 바닥이 책장처럼 갈라져 접힌다(uLit 만큼 틈이 벌어진다). 푸른 물감이 번져 있다. uGo = 네 갈래 시선이 넓게 펴진다 */
 folded:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.1);float s=q.x*.92+q.y*.38,gp=.05+.2*uLit*(1.-uGo),fd=abs(s+.12*sin(q.y*1.7));vec2 r=s>0.?q*mat2(.92,.38,-.38,.92):q*mat2(.55,-.83,.83,.55);vec2 g=vec2(r.x*1.5,r.y*.34+h1(vec2(floor(r.x*1.5),s>0.?1.:2.))*3.),id=floor(g),f=.5-abs(fract(g)-.5);vec3 c=(s>0.?mix(vec3(.12,.075,.075),vec3(.25,.15,.13),fb(vec2(r.x*6.,r.y*.9))*.8+h1(id)*.3):mix(vec3(.12,.14,.19),vec3(.23,.27,.35),h1(id)*.5+n*.5));c*=.75+.5*smoothstep(.0,1.7,fd);vec4 o=vec4(c,in1*.92);o=over(o,vec3(.02,.02,.04),smoothstep(.05,.012,f.x)*in1*.8);
 o=over(o,vec3(.1,.24,.6),smoothstep(.56,.72,fb(p*.8+vec2(4.,uT*.02)))*in1*.55);o=over(o,vec3(.005,.006,.02),smoothstep(gp+.05,gp-.03,fd)*in1);o=over(o,vec3(.62,.78,1.),(smoothstep(.05,.0,abs(fd-gp-.05)))*in1*(.45+.4*uLit)*(1.-uDie*.6));vec2 t=abs(q)-vec2(3.3,2.4);o=over(o,vec3(.85,.88,.94),smoothstep(.055,.02,abs(max(t.x,t.y)))*in1*.42);
 float ey=pow(.5+.5*sin(a*6.+uT*.25),14.)*smoothstep(5.2,1.,d);o=over(o,vec3(.75,.86,1.),ey*uLit*(1.-uDie)*in1*.34);if(uGo>0.)o=over(o,vec3(.6,.78,1.),smoothstep(5.6,.5,d)*uGo*in1*.16);return o;}`,
 /* 금고: 검은 물 위에 금박이 떠 있고, 붉은 관의 맥이 가운데로 모인다(uLit). uGo = 바닥에 작은 탈출구 열여섯이 열린다 */
 goldleaf:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.1+uT*.03),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec3 c=mix(vec3(.05,.045,.05),vec3(.16,.125,.085),n);vec4 o=vec4(c,in1*.93);float rp=sin(d*7.-uT*1.1+n*5.);o=over(o,vec3(.42,.32,.16),smoothstep(.75,1.,rp)*in1*.22);
 vec2 g=p*1.35,id=floor(g),u=fract(g)-.5-.26*(vec2(h1(id),h1(id+7.))-.5);float th=h1(id+3.)*6.28+uT*.1,r=length(u),an=atan(u.y,u.x)+th,sz=(.2+.16*h1(id+5.))*(.8+.2*cos(an*5.)),lf=smoothstep(sz,sz-.04,r)*step(.36,h1(id+11.))*step(.08,abs(an-3.14));o=over(o,mix(vec3(.62,.42,.12),vec3(1.,.84,.42),smoothstep(-.3,.4,u.x+u.y)+.2*sin(uT*1.6+h1(id)*9.)),lf*in1*(.62-.2*uLit));
 float v=abs(fb(vec2(a*2.6,d*.7+uT*.35))-.5),rt=smoothstep(.06*uLit,.0,v)*(1.-uDie)*smoothstep(5.4,4.2,d);o=over(o,vec3(.05,.0,.01),smoothstep(.12*uLit,.03*uLit,v)*(1.-uDie)*in1*.75);o=over(o,vec3(.86,.12,.16),rt*in1*(.35+.6*pow(fract(d*.35+uT*.6),4.)));o=over(o,vec3(.95,.74,.32),(smoothstep(.06,.02,abs(d-4.7))+smoothstep(.04,.015,abs(d-1.6)))*in1*.6);
 if(uGo>0.){float k=a*16./6.2832,s=(fract(k)-.5)*6.2832/16.*3.55,w=max(abs(s)-.24,abs(d-3.55)-.36);o=over(o,vec3(1.,.93,.74),smoothstep(.03,-.03,w)*uGo*in1*.9);o=over(o,vec3(1.,.8,.42),smoothstep(.5,.0,w)*uGo*in1*.3);}return o;}`,
 /* 승전식의 선로: 자갈과 침목 위로 레일이 지나가고, 붉은 조준점이 떠다닌다(uLit). uGo = 새벽빛 */
 railway:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.3),gr=fb(p*7.),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec2 r=vec2(q.x*.82+q.y*.57,q.y*.82-q.x*.57);vec3 c=mix(vec3(.1,.1,.115),vec3(.27,.265,.28),gr*.75+n*.25);vec4 o=vec4(c,in1*.92);float bed=smoothstep(1.55,1.35,abs(abs(r.y)-1.85)*1.6),sl=smoothstep(.2,.14,abs(fract(r.x*1.25)-.5))*bed;o=over(o,mix(vec3(.13,.085,.06),vec3(.24,.165,.12),fb(vec2(r.x*3.,r.y*9.))),sl*in1*.95);
 float ra=abs(abs(abs(r.y)-1.85)-.5);o=over(o,vec3(.02,.02,.03),smoothstep(.13,.08,ra)*in1*.9);o=over(o,vec3(.56,.6,.68),smoothstep(.055,.025,ra)*in1);o=over(o,vec3(.9,.94,1.),smoothstep(.02,.0,abs(ra-.012))*in1*(.4+.3*sin(r.x*1.3+uT)));
 for(int i=0;i<3;i++){float k=float(i);vec2 m=vec2(sin(uT*.37+k*2.1)*2.7,cos(uT*.29+k*1.7)*2.1),z=q-m;float l=length(z),x=max(smoothstep(.045,.015,abs(l-.52)),smoothstep(.035,.012,min(abs(z.x),abs(z.y)))*step(.3,l)*step(l,.74));o=over(o,vec3(1.,.24,.2),x*step(k*.33,uLit-.01)*(1.-uDie)*in1*.8);}
 o=over(o,vec3(1.,.92,.72),smoothstep(3.4,.4,d)*uLit*(1.-uDie)*in1*.13);o=over(o,vec3(.8,.72,.5),smoothstep(.05,.02,abs(d-4.8))*in1*.5);if(uGo>0.)o=over(o,vec3(.72,.8,1.),smoothstep(5.8,.6,d)*uGo*in1*.17);return o;}`};
const P='sz115-',SCENES={
 'RB-6':['b6',{name:'박수가 멎지 않는 만찬',K:{cloth:0,cord:1,beam:2,smoke:3},C:{table:0,mirrorA:1,mirrorB:2,guestA:3,guestB:4,clapA:5,clapB:6,spark:7,blade:8,medal:9,paper:10,glass:11},tint:[.05,.044,.05],ground:'feast',dead:5.8,tall:1.1,far:.86},[1,.92,.8]],
 'RC-3':['c3',{name:'거꾸로 매달린 관람석',K:{gaze:0,word:1,beam:2,smoke:3},C:{bench:0,gavel:1,gallery:2,knife:3,slabA:4,slabB:5,chair:6,tumble:7,page:8,spark:9,nail:10,jar:11},tint:[.032,.04,.062],ground:'folded',dead:5.9,tall:1.1,far:.86},[.66,.8,1]],
 'RC-6':['c6',{name:'서명란이 빈 금고',K:{tube:0,word:1,beam:2,smoke:3},C:{throne:0,doorA:1,doorB:2,gildA:3,gildB:4,gildC:5,stamp:6,crown:7,shell:8,blank:9,spark:10,leaf:11},tint:[.052,.042,.028],ground:'goldleaf',dead:5.8,tall:1.1,far:.86},[1,.82,.4]],
 'RE-3':['e3',{name:'빛을 먼저 끊는 승전식',K:{line:0,word:1,beam:2,smoke:3},C:{desk:0,horn:1,drum:2,tray:3,brass:4,turret:5,rig:6,flag:7,car:8,spark:9,steel:10,spot:11},tint:[.04,.04,.05],ground:'railway',dead:5.6,tall:1.1,far:.86},[1,.9,.66]]};
for(const k of Object.keys(SCENES)){const[f,D,wave]=SCENES[k];Object.assign(D,{id:'',seat:{x:15.5,y:15.5},src:'assets/r2968/'+f+'.webp'});F.add(P+k,D,ACTS[P+k],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2968__=Object.freeze({revision:'R2968',zones:Object.keys(SCENES).map(k=>P+k),kit:Object.freeze({fall})});
})();
