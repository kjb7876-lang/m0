/* R2967 사몽 뒤 네 대면의 등장·국면 전환·끝 장면. 사몽 틀(진술로 오르는 국면, 마지막 진술 뒤에 서는 끝 장면)은 R2966, 자잘한 손은 R2956·R2961·R2966 것을 쓴다.
 *  교주의 인장: "모두 태우면 처음으로 돌아갈 수 있다". 관사가 타서 무너졌다가 몇 번이고 처음으로 되감긴다. 끝에는 인장이 하나씩 깨지고, 불이 꺼지고, 집은 탄 채로 남고, 식은 잔 위로 재와 호외가 내린다
 *  상대 초인: 통제실의 왼쪽 절반은 내 것, 오른쪽 절반은 적의 것이다. 등 뒤에 부유 포구 열여섯이 후광처럼 선다. 끝에는 터지는 것 없이 붉은 코어가 멈추고 포구들이 내려앉는다
 *  검은 명령선: 멈춘 기록 장치의 뒤끝에 들러붙은 선이 기계를 하나씩 문다. 끝에는 선만 끊기고 기록은 다시 흐르고, 마지막 방의 문은 어두운 채로 남는다
 *  페르소나: 손님 자리가 하나뿐인 식탁과 여섯 물건. 벨수록 더 깨끗한 가면이 드러난다. 끝에는 처치하지 않는다: 가면이 하나씩 탁자에 놓이고 그림자가 영웅의 발밑으로 돌아온다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·진술·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2967/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit,B=window.__STORYWORLD_BOSS_SCENES_R2966__?.kit;if(!F?.add||!F.kit||!U||!M||!B)return;const Q=F.kit,{row,leave}=U,{lay,near,wares,glint,gone,warm,fade,slack}=M,{glide,find,live,page}=B,{V,clamp,mix,ease,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,chime,clank,thump,noise,rumble,shake,low}=Q,SX=Math.SQRT1_2;
const G=(f,d)=>{try{return f();}catch{return d;}};
/* 둥근 벽을 따라 걸린 글줄. 언제나 왼쪽에서 오른쪽으로 읽히고 눕지 않는다 */const banner=(a,b,h,r,wave)=>{const P=k=>{const[x,y]=around(mix(a,b,k),r);return V(x,h+.4*r*(Math.cos(Math.abs(a)<Math.abs(b)?a:b)-Math.cos(mix(a,b,k)))+wave(k),y);},p=P(0),q=P(1/3),s=P(2/3),e=P(1);return[p,q.map((v,j)=>(-5*p[j]+18*v-9*s[j]+2*e[j])/6),s.map((v,j)=>(2*p[j]-9*q[j]+18*v-5*e[j])/6),e];};

const ACTS={
 /* 교주의 인장 */
 'sz115-S05-6':{
  WHO:[0,2,1],at:[-.92,0,.92],SEAL:[[-.6,3.3,4],[0,3.8,5.1],[.6,3.3,4]],WORD:[[-1.24,-.36,2.75],[-.42,.42,4.35],[.36,1.24,2.75]],
  path(i){const[a,b,h]=this.WORD[i];return banner(a,b,h,4.35,k=>.09*Math.sin(this.beat*1.2+i*2+k*4));},
  /* 불을 놓는다. 집마다 제 시계로 타고 되감긴다 */light(i,o={}){const q=find('house',i);if(!q||q.lit)return;q.lit=true;q.clock=o.at??0;noise(.12,.9,700,180);glint(q.x,.6,q.y,6,.26);return page(strand({p:this.path(i),row:Q.S.D.K.word,w:.62,flow:0,sway:0,speed:1.3,front:1,a:.95,add:.2,kind:'word',i,...o}));},
  set(){this.beat=0;this.cold=false;const{C}=Q.S.D;
   this.at.forEach((a,i)=>{const[x,y]=around(a,i===1?5.6:4.9),q=thing({x,y,cell:C.house,s:i===1?4.4:3.9,base:true,rise:1,flip:a>0,front:0,tint:[.8,.76,.8],kind:'house',i,move:(q,dt)=>{if(!Q.S)return;if(q.lit&&!this.cold)this.burn(q,dt);const h=q.heat||0;warm(q,this.cold?[.62,.66,.78]:[.86+.5*h,.8+.16*h,.82-.1*h],near(dt,3));}});
    for(let k=0;q&&k<2;k++){const s=k?.62:-.62;thing({x:x+s*SX+.35,y:y-s*SX+.35,cell:C.fire,s:k?2.3:2.7,base:true,rise:0,riseTo:0,speed:1.5,flip:k===1,front:0,add:.35,tint:[1.25,1.15,1.05],kind:'fire',i:i*2+k,move:f=>{if(!Q.S)return;f.riseTo=this.cold?0:q.heat||0;f.s=(k?2.3:2.7)*(1+.07*Math.sin(this.beat*(9+k*2)+i*2));f.flat=1+.06*Math.sin(this.beat*13+k*2+i);}});}});
   this.SEAL.forEach(([a,r,h],i)=>{const[x,y]=around(a,r);thing({x,y,h,cell:C.seal,s:1.5,front:0,tint:[1.05,1,1],kind:'seal',i,move:(q,dt)=>{if(!Q.S)return;q.x=x;q.y=y;q.h=h+.09*Math.sin(this.beat*1.3+i*2);q.rot=.06*Math.sin(this.beat*.8+i);const l=find('house',i)?.lit;warm(q,l?[1.32+.16*Math.sin(this.beat*3+i),1.05,1.02]:[.78,.74,.78],near(dt,3));}});});
   /* 찢긴 호외 다섯은 떨어지지 않고 떠 있다 */for(let i=0;i<5;i++){const a=[-1.62,1.62,-1.2,1.2,-2.05][i],r=3.5+.2*(i%2),h=1.9+.42*i%1.2;const[x,y]=around(a,r);thing({x,y,h,cell:C.paper,s:1.05,front:0,tint:[1.05,1,.92],kind:'paper',i,move:q=>{if(!Q.S)return;q.x=x;q.y=y;q.h=h+.16*Math.sin(this.beat*.9+i*1.7);q.rot=.24*Math.sin(this.beat*.7+i*2.3);q.flat=.86+.14*Math.sin(this.beat*1.3+i);}});}
   {const[x,y]=free(2.12,4.4);thing({x,y,cell:C.glass,s:1.7,base:true,rise:1,front:0,tint:[.8,.8,.86],kind:'glass',move:(q,dt)=>{if(Q.S)warm(q,q.on?[1.4,1.3,1.14]:[.8,.8,.86],near(dt,2));}});}
   wares([[-1.95,C.board,2.6,4.9],[1.62,C.post,3,4.7],[-1.5,C.post,2.8,5]],[.82,.8,.86]);Q.S.want=2.4;Q.S.open=2.4;},
  /* 아홉 초에 한 바퀴: 타오르고, 무너지고, 불이 거꾸로 잦아들면 집이 처음처럼 서 있다 */
  burn(q,dt){const{C}=Q.S.D;q.clock+=dt;const k=q.clock%9/9;q.heat=k<.5?ease(k/.42):k<.7?1-.35*(k-.5)/.2:.65*(1-ease((k-.7)/.22));if(k>=.5&&k<.84){if(q.cell===C.house){q.cell=C.ruin;spray(q.x,1.6,q.y,C.ash,low()?2:5,3,{s:.24});thump(.45);}}else if(q.cell===C.ruin){q.cell=C.house;glint(q.x,1.8,q.y,5,.24);chime(3+q.i,.5);}},
  tick(dt){this.beat+=dt;for(const s of of(strands,'word'))if(!gone(s))page(lay(s,this.path(s.i))||s);Q.S.litTo=this.cold?0:clamp(live('word')/3+.05);},
  ready(){for(let i=0;i<=Q.S.stage;i++)this.light(this.WHO[i],{grow:1,at:1.5+i*3});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;on1(.5,()=>this.light(this.WHO[0],{at:.6}));/* 인장 셋이 차례로 허공에 찍힌다 */this.SEAL.forEach((_,i)=>on1(sn-.9+i*.3,()=>{const q=find('seal',i);if(q){glint(q.x,q.h,q.y,5,.24);thump(.5+.2*i);}}));rumble(.8,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'word'))pluck(s,.12);glint(e.x,1.8,e.y,10,.26);spray(e.x,.3,e.y,Q.S.D.C.ash,low()?4:10,4.6,{s:.22});thump(1.5);shake(.35);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.light(this.WHO[n]);thump(.8);});spray(e.x,.3,e.y,Q.S.D.C.ash,9,4.4,{s:.22});rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 인장이 하나씩 금이 가 떨어진다. 찍혀 있던 약속도 그때 지워진다 */[0,2,1].forEach((i,n)=>on1(.35+n*.42,()=>{const q=find('seal',i);if(q){q.cell=C.crack;q.tint=[.95,.85,.85];const h=q.h;let t=0,down=false;q.move=(o,dt)=>{t+=dt;if(t<.4)o.rot=.05*Math.sin(t*60);else if(!down){o.h=h-5*(t-.4)**2;if(o.h<.3){o.h=.3;down=true;o.flat=.5;spray(o.x,.2,o.y,C.ash,low()?2:6,3.8,{s:.22});thump(.8);}}};glint(q.x,q.h,q.y,7,.24);clank(1.2);}const s=of(strands,'word').find(v=>v.i===i);if(s)fade(s,.6);}));
   /* 불이 꺼진다. 집은 다시 서지 않는다: 그 밤은 되돌아오지 않는다 */on1(1.7,()=>{Q.S.dieTo=1;this.cold=true;for(const q of of(things,'house')){q.cell=C.ruin;q.heat=0;}noise(.16,1.1,1800,200);});
   /* 재와 호외가 눈처럼 내린다 */on1(2.05,()=>row(things,'paper').forEach((q,n)=>{const x=q.x,y=q.y,h=q.h,r=q.rot;let t=0;q.move=(o,dt)=>{t+=dt;const k=clamp((t-n*.16)/1.9);o.h=mix(h,.12,k*k*(1.4-.4*k));o.x=x+.35*Math.sin(t*2+n)*(1-k);o.y=y-.35*Math.sin(t*2+n)*(1-k);o.rot=mix(r+.4*Math.sin(t*2.4+n),(n-2)*.4,k);o.flat=mix(1,.55,k);};}));for(let k=0;k<6;k++)on1(2+k*.3,()=>{const[x,y]=around(k*2.4,1.2+k*.5);spray(x,4.4,y,k%2?C.ash:C.paper,low()?1:3,1.1,{leaf:true,s:k%2?.18:.4,up:-.2,g:1.4});});
   on1(2.9,()=>{Q.S.goTo=1;const q=of(things,'glass')[0];if(q){q.on=true;glint(q.x,1.6,q.y,4);}chime(6,.8);});}},

 /* 상대 초인 */
 'sz115-S06-5':{
  GUN:[8,12,16],at:[-1.12,-1.72,1.12,1.72],
  /* 후광: 어깨 뒤로 두 겹의 반원. 총구는 모두 우리 쪽을 본다 */halo(i){const e=Q.S.e,o=i>7,t=(12+(i%8)*156/7)/180*Math.PI+(o?.16:0),R=(o?3.75:2.85)+.06*Math.sin(this.beat*2+i),c=Math.cos(t)*R*1.12;return[e.x-.7+c*SX,2.05+Math.sin(t)*R*.72,e.y-.7-c*SX,Math.PI/2-Math.cos(t)*.45];},
  arm(i,o={}){const p=this.halo(i);noise(.04,.2,3200,1500);return thing({x:p[0],h:p[1],y:p[2],rot:p[3],cell:Q.S.D.C.gun,s:.98,front:0,in:o.now?0:.35,tint:[.95,.95,1.02],kind:'gun',i,move:(q,dt)=>{if(!Q.S)return;const v=this.halo(i);q.x=v[0];q.h=v[1];q.y=v[2];q.rot=v[3]+.04*Math.sin(this.beat*2.4+i);const on=Math.sin(this.beat*2.2-i*.8)>.6;warm(q,on?[1.4,1.02,1]:[1,.98,1.04],near(dt,7));}});},
  /* 큰 화면의 왼쪽 절반에서 내 포탑으로, 오른쪽 절반에서 적의 기계로 */wire(k,i){const w=of(things,'screen')[0],q=k==='mine'?find('turret',i):i<2?find('turret',i+2):of(things,'core')[0],s=k==='mine'?-1:1;if(!w||!q)return null;return slack(V(w.x+s*1.1*SX,2.7,w.y-s*1.1*SX),V(q.x,i===2&&k==='theirs'?2.1:1.55,q.y),-.55-.3*(i%2),.08*Math.sin(this.beat*2+i*2));},
  link(k,i,o={}){const p=this.wire(k,i);if(!p)return;glint(p[3][0],p[3][1],p[3][2],4);chime(k==='mine'?8+i:1+i,.5);return strand({p,row:Q.S.D.K[k==='mine'?'blue':'red'],w:.3,rep:.28,flow:1.8,sway:0,speed:2.4,front:1,a:.9,add:.3,kind:k,i,...o});},
  cord(q){const t=q.top;return[.72,.5,.28,.06].map(k=>V(mix(q.x,t[0],k),mix(q.h,t[1],k)+.45,mix(q.y,t[2],k)));},
  set(){this.beat=0;this.quiet=false;const{C,K}=Q.S.D,[x,y]=around(0,5.5);thing({x,y,cell:C.screen,s:4.7,base:true,rise:1,front:0,tint:[1.02,1.02,1.06],kind:'screen',move:(q,dt)=>{if(Q.S)warm(q,this.quiet?[.8,1,1.16]:[1.02+.08*Math.sin(this.beat*4),1.02,1.06],near(dt,2));}});
   this.at.forEach((a,i)=>{const[u,v]=free(a,i%2?4.5:4.2);thing({x:u,y:v,cell:i<2?C.blue:C.red,s:2.5,base:true,rise:1,flip:i>1,front:0,tint:[.95,.97,1.02],kind:'turret',i,move:(q,dt)=>{if(Q.S)warm(q,i<2?[1.02,1.14,1.24]:q.off?[.6,.62,.68]:[1.18,1,1],near(dt,3));}});});
   {const[u,v]=free(.58,5);thing({x:u,y:v,cell:C.core,s:2.7,base:true,rise:1,front:0,tint:[1,1,1],kind:'core',move:(q,dt)=>{if(Q.S)warm(q,q.cell===C.core?[1.2+.22*Math.sin(this.beat*3.4),.98,.98]:[.82,.82,.88],near(dt,6));}});}
   for(let i=0;i<2;i++){const s=i?1:-1,[a,b]=free(s*.95,3.9),q=thing({x:a,y:b,h:2.9,cell:C.crane,s:1.75,front:0,tint:[1.1,1.1,1.14],kind:'crane',i,move:o=>{if(!Q.S)return;/* 줄 길이 5.2 (R3054 진자와 같다) */const t=(this.quiet?.02:.07)*Math.sin(this.beat*1.6+i*2);o.top=[a,8.1,b];o.th=t;o.rot=t;o.x=a+Math.sin(t)*5.2*SX;o.y=b-Math.sin(t)*5.2*SX;o.h=8.1-Math.cos(t)*5.2;}});if(q){q.top=[a,8.1,b];q.rod=strand({p:this.cord(q),row:K.smoke,w:.14,grow:1,rep:.3,sway:0,front:0,kind:'rod',i});}}
   wares([[-2.3,C.cover,2.4,4.8],[2.3,C.cover,2.4,4.8]],[.9,.92,1]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const k of['mine','theirs'])for(const s of of(strands,k))if(!gone(s)){const p=this.wire(k,s.i);if(p)lay(s,p);}for(const q of of(things,'crane'))if(q.rod&&!gone(q.rod))lay(q.rod,this.cord(q));Q.S.litTo=this.quiet?0:clamp(live('theirs')/3);},
  ready(){for(let i=0;i<2;i++)this.link('mine',i,{grow:1});for(let i=0;i<this.GUN[Q.S.stage];i++)this.arm(i,{now:1});for(let i=0;i<=Q.S.stage;i++)this.link('theirs',i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;for(let i=0;i<2;i++)on1(.35+i*.3,()=>this.link('mine',i));on1(1.15,()=>{this.link('theirs',0);clank(.9);});for(let i=0;i<8;i++)on1(Math.max(.5,sn-1.3)+i*.12,()=>this.arm([3,4,2,5,1,6,0,7][i]));rumble(1,2.2);},
  snap(){const e=Q.S.e;for(const s of[...of(strands,'mine'),...of(strands,'theirs')])pluck(s,.13);glint(e.x,1.9,e.y,11,.26);spray(e.x,.3,e.y,Q.S.D.C.steel,low()?3:8,4.8,{s:.24});clank(1.7);thump(1.2);},
  turn(n){const e=Q.S.e;for(let i=this.GUN[n-1];i<this.GUN[n];i++)on1(.3+(i-this.GUN[n-1])*.16,()=>this.arm(i));on1(.75,()=>{this.link('theirs',n);clank(1);});spray(e.x,.3,e.y,Q.S.D.C.steel,8,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 붉은 코어가 한순간에 멈춘다. 터지지 않는다 */row(strands,'theirs').reverse().forEach((s,n)=>on1(.35+n*.24,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],5,.22);cut(s,.5,.7);clank(.9-n*.15);}));on1(1.2,()=>{Q.S.dieTo=1;this.quiet=true;const q=of(things,'core')[0];if(q){q.cell=C.coreOff;glint(q.x,2,q.y,8,.24);}chime(2,1);noise(.14,1.2,1200,90);for(const o of of(things,'turret'))if(o.i>1){o.cell=C.grey;o.off=true;}});
   /* 힘을 잃은 포구가 바깥부터 하나씩 내려앉는다 */row(things,'gun').forEach((q,n)=>on1(1.45+n*.09,()=>{const i=q.i,[x,y]=around((i%8-3.5)*(i>7?.46:.4)+(i>7?.1:0),i>7?3.4:2.45);q.cell=C.gun;glide(q,.85,0,()=>[x,.28,y,.35,(i%2?-1:1)*.22],o=>{spray(o.x,.15,o.y,C.steel,low()?0:1,2,{s:.16});if(n%3===0)clank(.35);});const w=q.move;q.move=(o,dt)=>{w(o,dt);warm(o,[.66,.68,.76],near(dt,3));};}));
   on1(3.5,()=>{Q.S.goTo=1;for(const s of of(strands,'mine'))pluck(s,.06);chime(9,.8);});}},

 /* 검은 명령선 */
 'sz115-S06-23':{
  ON:[2,3,4],SAY:[1,2,2],at:[-1.05,1.05,-1.7,1.7],
  root(){const q=of(things,'record')[0];return q?V(q.x,3.35,q.y):V(...[around(0,4.8)[0],3.35,around(0,4.8)[1]]);},
  path(i){const q=find('host',i),k=this.root();if(!q)return null;const w=.16*Math.sin(this.beat*1.5+i*1.9),s=i%2?1:-1;return[k,V(k[0]+s*.7*SX,k[1]+1.5+w,k[2]-s*.7*SX),V(mix(k[0],q.x,.72),3.6+.3*(i>>1)-w,mix(k[2],q.y,.72)),V(q.x,1.55,q.y)];},
  say(i){const s=i?1:-1;return banner(s<0?-1.24:.34,s<0?-.34:1.24,3.6,4.9,k=>.08*Math.sin(this.beat*1.3+i*2+k*3));},
  bite(i,o={}){const p=this.path(i);if(!p)return;const q=find('host',i);q.held=true;glint(p[3][0],p[3][1],p[3][2],5,.22);noise(.1,.5,900,160);clank(.7);return strand({p,row:Q.S.D.K.cord,w:.5,w1:.3,rep:.14,flow:1.1,sway:0,speed:2.2,front:1,kind:'cord',i,...o});},
  order(i,o={}){noise(.07,.6,1800,900,'bandpass');return page(strand({p:this.say(i),row:Q.S.D.K.word,w:.62,flow:0,sway:0,speed:1.2,front:1,a:.92,add:.1,kind:'order',i,...o}));},
  set(){this.beat=0;this.free=false;const{C}=Q.S.D,[x,y]=around(0,4.9);thing({x,y,cell:C.stopped,s:4.1,base:true,rise:1,front:0,tint:[.9,.92,1],kind:'record',move:(q,dt)=>{if(Q.S)warm(q,this.free?[1.16,1.26,1.34]:[.88,.88,.96],near(dt,2));}});
   [C.rack,C.console,C.pillar,C.desk].forEach((cell,i)=>{const a=this.at[i],[u,v]=free(a,i>1?4.4:4.2);thing({x:u,y:v,cell,s:[2.9,2.6,3,2.4][i],base:true,rise:1,flip:a>0&&i===1,front:0,tint:[1,1.02,1.08],kind:'host',i,move:(q,dt)=>{if(Q.S)warm(q,q.held?[.86+.12*Math.sin(this.beat*5+i),.6,.64]:this.free?[1.24,1.26,1.3]:[1,1.03,1.1],near(dt,3));}});});
   for(let i=0;i<2;i++){const[u,v]=around(i?.5:-.5,5.2);thing({x:u,y:v,h:5.1,cell:C.duct,s:2.6,flip:i===1,front:0,tint:[.92,.9,1],kind:'duct',i,move:q=>{if(Q.S)q.rot=.02*Math.sin(this.beat+i*2);}});}
   {const[u,v]=free(-2.35,5);thing({x:u,y:v,cell:C.door,s:3,base:true,rise:1,front:0,tint:[.56,.57,.64],kind:'door'});}/* 빈 약병 */{const[u,v]=around(2.3,2.1);thing({x:u,y:v,h:.3,cell:C.vial,s:.62,rot:1.45,front:0,tint:[.84,.86,.9],kind:'vial',move:(q,dt)=>{if(Q.S)warm(q,this.free?[1.35,1.32,1.24]:[.84,.86,.9],near(dt,1.6));}});}
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'cord'))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}for(const s of of(strands,'order'))if(!gone(s))page(lay(s,this.say(s.i))||s);Q.S.litTo=this.free?0:clamp(live('cord')/4);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.bite(i,{grow:1});for(let i=0;i<this.SAY[Q.S.stage];i++)this.order(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;for(let i=0;i<2;i++)on1(.5+i*.55,()=>this.bite(i));on1(sn-.85,()=>this.order(0));rumble(.9,2);},
  snap(){const e=Q.S.e,k=this.root();for(const s of of(strands,'cord'))pluck(s,.18);glint(k[0],k[1],k[2],8,.24);spray(e.x,.3,e.y,Q.S.D.C.ink,low()?4:11,4.8,{s:.24});clank(1.5);thump(1.2);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.bite(n+1);shake(.2);});if(n===1)on1(.9,()=>this.order(1));spray(e.x,.3,e.y,Q.S.D.C.ink,9,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   for(const s of of(strands,'order'))on1(.25+s.i*.25,()=>fade(s,.6));
   /* 뒤끝에 들러붙은 선만 하나씩 끊는다. 기계는 끊길 때마다 풀려난다 */row(strands,'cord').forEach((s,n)=>on1(.45+n*.3,()=>{const m=Q.bez(s.p,.12);glint(m[0],m[1],m[2],6,.24);spray(m[0],m[1],m[2],C.ink,low()?1:4,3,{s:.2});cut(s,.12,.9);clank(1.1);const q=find('host',s.i);if(q)q.held=false;}));
   /* 멈춰 있던 기록이 다시 흐른다 */on1(1.95,()=>{Q.S.dieTo=1;this.free=true;const q=of(things,'record')[0];if(q){q.cell=C.record;glint(q.x,2.4,q.y,9,.24);}for(let i=0;i<4;i++)on1(Q.S.t+i*.24,()=>chime(4+i*2,.7));});
   on1(2.9,()=>{Q.S.goTo=1;const q=of(things,'vial')[0];if(q)glint(q.x,.5,q.y,3,.18);chime(9,.7);});}},

 /* 페르소나 */
 'sz115-S07-3':{
  ON:[2,4,6],PURE:[1,3,5],at:[-.72,.72,-1.24,1.24,-1.78,1.78],WHO:[2,3,1,4,0,5],/* 그림자의 처음 자리는 상대의 발밑 */
  foot(i){const e=Q.S.e,q=find('keep',i);if(!q)return null;const w=.28*Math.sin(this.beat*1.2+i*1.6),dx=q.x-e.x,dy=q.y-e.y,l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l];return[V(e.x,.06,e.y),V(e.x+dx*.33+n[0]*w,.1,e.y+dy*.33+n[1]*w),V(e.x+dx*.68-n[0]*w,.12,e.y+dy*.68-n[1]*w),V(q.x-dx/l*.2,.5,q.y-dy/l*.2)];},
  reach(i,o={}){const p=this.foot(i);if(!p)return;const q=find('keep',i);q.on=false;noise(.09,.7,420,120);return strand({p,row:Q.S.D.K.shadow,w:.75,w1:.42,rep:.1,flow:-.7,sway:0,speed:2,front:0,a:.95,kind:'shade',i,...o});},
  clean(n){const{C}=Q.S.D;for(let k=0;k<n;k++){const q=find('mask',this.WHO[k]);if(q&&q.cell===C.mask){q.cell=C.pure;glint(q.x,q.h,q.y,6,.24);chime(5+k,.6);}}},
  set(){this.beat=0;this.home=false;const{C}=Q.S.D,[x,y]=around(0,4.9);{const[u,v]=around(.5,5.3);thing({x:u,y:v,cell:C.seat,s:3,base:true,rise:1,front:0,tint:[1,.94,.98],kind:'seat'});}
   thing({x,y,cell:C.table,s:4.1,base:true,rise:1,front:0,tint:[.94,.9,.94],kind:'table',move:(q,dt)=>{if(Q.S)warm(q,this.home?[1.2,1.1,.98]:[.94,.9,.94],near(dt,2));}});
   [C.doll,C.ledger,C.dobok,C.bill,C.wine,C.shell].forEach((cell,i)=>{const[u,v]=free(this.at[i],i<2?4:4.3);thing({x:u,y:v,cell,s:[2.1,2,2.2,2.1,1.9,1.5][i],base:true,rise:1,front:0,tint:[1.05,1.02,1],kind:'keep',i,move:(q,dt)=>{if(Q.S)warm(q,q.on?[1.34,1.22,1.05]:strands.some(s=>s.kind==='shade'&&s.i===i&&!s.home)?[.74,.7,.82]:[1.08,1.04,1.02],near(dt,2.6));}});});
   for(let i=0;i<6;i++){const s=(i-2.5)*.33,[u,v]=around(s,4.1),h=4.2+.55*Math.cos(s*1.6);thing({x:u,y:v,h,cell:C.mask,s:1.25,front:0,tint:[.95,.93,.98],kind:'mask',i,move:(q,dt)=>{if(!Q.S)return;q.x=u;q.y=v;q.h=h+.09*Math.sin(this.beat*1.2+i*1.5);q.rot=.08*Math.sin(this.beat*.9+i*2);warm(q,q.cell===C.mask?[.9,.88,.94]:[1.16,1.14,1.12],near(dt,3));}});}
   Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'shade')){if(s.home){const p=G(()=>player,null);if(!p)continue;s.back=Math.min(1,(s.back||0)+dt/1.1);const k=ease(s.back),q=find('keep',s.i),a=q?[q.x,q.y]:[p.x,p.y],w=.3*Math.sin(this.beat*2+s.i*2)*(1-k);/* 물건에서 떨어진 그림자가 바닥을 타고 영웅의 발밑으로 모인다 */const T=[0,.33,.67,1].map(j=>{const u=clamp(k*1.6-(1-j)*.6);return V(mix(a[0],p.x,u)+w*(j%1?1:0),.07,mix(a[1],p.y,u)-w*(j%1?1:0));});for(let n=0;n<4;n++)for(let j=0;j<3;j++)s.p[n][j]+=(T[n][j]-s.p[n][j])*near(dt,9);}else if(!gone(s)){const p=this.foot(s.i);if(p)lay(s,p);}}Q.S.litTo=this.home?0:clamp(of(strands,'shade').filter(s=>!s.home&&!gone(s)).length/6);},
  ready(){this.clean(this.PURE[Q.S.stage]);for(let i=0;i<this.ON[Q.S.stage];i++)this.reach(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;for(let i=0;i<2;i++)on1(.6+i*.5,()=>this.reach(i));on1(sn-.6,()=>this.clean(1));rumble(.7,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'shade'))pluck(s,.1);glint(e.x,1.9,e.y,12,.26);chime(9,1);chime(2,.8);thump(1.1);},
  turn(n){const e=Q.S.e;/* 벨수록 더 깨끗하다 */on1(.3,()=>this.clean(this.PURE[n]));for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.6+(i-this.ON[n-1])*.35,()=>this.reach(i));glint(e.x,1.9,e.y,12,.24);rumble(1,1.3);},
  dead(){const t=of(things,'table')[0];
   /* 칼을 거둔다. 가면이 하나씩 탁자에 놓인다 */this.WHO.forEach((i,n)=>on1(.35+n*.3,()=>{const q=find('mask',i);if(!q||!t)return;const u=(n%3-1)*.62,v=n>2?.32:-.3;q.laid=true;glide(q,.8,0,()=>[t.x+u*SX+v*SX+.1,1.72-.1*(n>2?1:0),t.y-u*SX+v*SX+.1,.4,(n%3-1)*-.16],o=>{glint(o.x,o.h,o.y,2,.16);clank(.35);});const w=q.move,s0=q.s;let k=0;q.move=(o,dt)=>{w(o,dt);k=Math.min(1,k+dt/.8);o.s=mix(s0,.82,k);o.flat=mix(1,.62,k);};}));
   /* 여섯 물건을 물고 있던 그림자가 놓아주고, 내 발밑으로 돌아온다 */on1(2,()=>{Q.S.dieTo=1;this.home=true;});for(let i=0;i<6;i++)if(!of(strands,'shade').some(s=>s.i===i))this.reach(i);row(strands,'shade').forEach((s,n)=>on1(2.05+n*.15,()=>{s.home=true;s.back=0;s.flow=1.6;const q=find('keep',s.i);if(q){q.on=true;glint(q.x,1.3,q.y,3,.18);}chime(3+n,.45);on1(Q.S.t+1.75,()=>fade(s,.5));}));
   on1(3.6,()=>{Q.S.goTo=1;chime(8,.9);});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 불을 놓은 거리: 눈 덮인 돌길이 타들어 가고, 불길의 고리가 밖에서 안으로 되감긴다(uLit). 가운데 인장이 찍혀 있다. uGo = 재 섞인 눈이 덮는다 */
 ember:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.5);vec2 g=q*vec2(.95,1.35);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=.5-abs(fract(g)-.5);float e=min(f.x,f.y),h=h1(id);vec3 c=mix(vec3(.14,.125,.14),vec3(.27,.245,.25),h*.6+n*.4);c*=.8+.35*smoothstep(.02,.2,e);vec4 o=vec4(c,in1*.88);float sn=smoothstep(.5,.66,fb(p*.9+3.))*(1.-uLit*.7);o=over(o,vec3(.62,.66,.76),sn*in1*.5);o=over(o,vec3(.03,.02,.03),smoothstep(.07,.02,e)*in1*.85);
 float fl=fb(vec2(p*2.2)+vec2(0.,uT*.6)),bk=pow(fract(d*.24+uT*.17),3.);o=over(o,vec3(.04,.02,.02),smoothstep(.42,.62,fb(p*.8+8.))*uLit*in1*.6);o=over(o,mix(vec3(.9,.2,.05),vec3(1.,.72,.26),fl),smoothstep(.09,.015,e)*(.25+.75*bk)*uLit*(.4+fl)*in1*(1.-uDie)*.95);
 float R=2.55+.05*sin(a*24.),ro=abs(d-(1.25+.36*abs(sin(a*2.5+d*1.1)))),st=max(smoothstep(.09,.04,abs(d-R)),max(smoothstep(.05,.02,abs(d-2.2)),max(smoothstep(.06,.02,ro),smoothstep(.05,.02,abs(d-(.6+.2*abs(sin(a*1.5+.6)))))))),th=smoothstep(.05,.02,abs(fract(a*12./6.2832)-.5)*d*.52-.02*(2.2-d))*step(1.75,d)*step(d,2.2);o=over(o,vec3(.78,.09,.12),max(st,th*.8)*in1*(.35+.5*uLit)*(1.-uDie)*(.75+.25*n));
 if(uGo>0.){o=over(o,vec3(.72,.76,.86),smoothstep(.72-.5*uGo,.95-.5*uGo,fb(p*1.6+2.)+.12)*uGo*in1*.72);o=over(o,vec3(.7,.8,1.),smoothstep(5.6,.6,d)*uGo*in1*.09);}return o;}`,
 /* 두 편의 통제실: 왼쪽 철판은 푸르고 오른쪽은 붉다. 붉은 쪽이 경계를 밀고 온다(uLit). uGo = 붉은 빛이 꺼지고 푸른 줄만 고르게 흐른다 */
 halves:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.1,d+(n-.5)*.9);vec2 g=q*.58,id=floor(g),f=.5-abs(fract(g)-.5);float e=min(f.x,f.y),bx=.35-1.25*uLit*(1.-uGo)+.28*sin(q.y*2.3)+.14*sign(sin(q.y*7.)),L=smoothstep(.02,-.02,q.x-bx);vec3 c=mix(vec3(.13,.145,.17),vec3(.225,.24,.27),h1(id)*.6+n*.4);c*=.86+.3*smoothstep(.02,.14,e);vec4 o=vec4(c,in1*.9);o=over(o,vec3(.02,.025,.035),smoothstep(.03,.01,e)*in1*.9);o=over(o,vec3(.05,.055,.07),step(.72,h1(id+3.))*step(.16,abs(fract(q.y*3.)-.5))*smoothstep(.1,.12,e)*in1*.6);
 vec3 B=vec3(.3,.86,1.),K=vec3(1.,.27,.22),col=mix(K,B,max(L,uGo));float lit=mix(1.-uDie,1.,max(L,uGo)),ln=smoothstep(.05,.02,abs(e-.085)),run=pow(fract((q.x+q.y)*.22-uT*.45*mix(-1.,1.,L)),5.);o=over(o,col,ln*(.2+.8*run)*lit*in1*.85);o=over(o,col,smoothstep(5.4,.8,d)*lit*in1*.1);o=over(o,mix(K,vec3(1.,.9,.86),.6),smoothstep(.075,.02,abs(q.x-bx))*in1*(1.-uDie)*(.55+.45*sin(q.y*14.-uT*9.)));o=over(o,vec3(.72,.78,.86),(smoothstep(.05,.02,abs(d-4.5))+smoothstep(.045,.02,abs(d-1.5)))*in1*.45);if(uGo>0.)o=over(o,vec3(.75,.92,1.),smoothstep(5.4,.6,d)*uGo*in1*.12);return o;}`,
 /* 멈춘 기록: 검은 바닥에 기록의 물결이 멎어 있고, 검은 선이 뿌리처럼 번진다(uLit). uGo = 물결이 다시 흐른다 */
 stopped:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec2 g=q*vec2(.5,.5),f=.5-abs(fract(g)-.5);vec3 c=mix(vec3(.085,.095,.12),vec3(.165,.18,.215),n*.7+h1(floor(g))*.3);vec4 o=vec4(c,in1*.9);o=over(o,vec3(.015,.018,.026),smoothstep(.022,.006,min(f.x,f.y))*in1*.8);
 float t=uGo*uT*1.6,y=q.y*1.5,k=floor(y),u=q.x*2.+h1(vec2(k,1.))*20.+t,amp=.32*smoothstep(4.6,1.2,abs(q.x))*(.3+h1(vec2(k,7.))),w=(fract(y)-.5)-amp*sin(u*2.3)*sin(u*.7+k)*step(.25,fb(vec2(u*.6,k)));o=over(o,mix(vec3(.4,.56,.66),vec3(.62,.94,1.),uGo),smoothstep(.06,.015,abs(w))*in1*(.34+.5*uGo));
 float v=abs(fb(vec2(a*2.4+d*.18,d*.75-uT*.12))-.5),rt=smoothstep(.075*uLit,.0,v)*smoothstep(uLit*7.+.4,uLit*7.-1.6,d)*(1.-uDie);o=over(o,vec3(.006,.006,.012),smoothstep(.15*uLit,.03*uLit,v)*smoothstep(uLit*7.+.4,uLit*7.-1.6,d)*(1.-uDie)*in1*.92);o=over(o,vec3(.86,.14,.17),smoothstep(.022,.0,v)*rt*in1*(.35+.65*pow(fract(d*.3-uT*.5),4.)));o=over(o,vec3(.55,.66,.78),smoothstep(.04,.015,abs(d-4.6))*in1*.5);if(uGo>0.)o=over(o,vec3(.62,.88,1.),smoothstep(5.6,.6,d)*uGo*in1*.13);return o;}`,
 /* 손님을 기다리는 방: 짙은 마루에 금테를 두른 둥근 깔개. 여섯 갈래 그림자가 뻗는다(uLit). uGo = 촛불 같은 빛이 고인다 */
 banquet:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec2 r=vec2(q.x+q.y,q.x-q.y)*.72,id=floor(r);float z=mod(id.x+id.y,2.);vec2 f=fract(r),g=z>.5?f:f.yx;float pl=abs(fract(g.x*3.)-.5),gr=fb(vec2(g.x*3.+id.x*5.,g.y*14.+id.y*3.));vec3 c=mix(vec3(.13,.075,.075),vec3(.265,.165,.14),gr*.7+h1(id+floor(g.x*3.))*.3);vec4 o=vec4(c,in1*.9);o=over(o,vec3(.03,.015,.02),smoothstep(.43,.49,pl)*in1*.8);
 float rug=smoothstep(4.35,4.25,d),da=sin(a*12.)*sin(d*5.2),pt=smoothstep(.42,.6,da);vec3 rc=mix(vec3(.23,.05,.085),vec3(.33,.09,.12),pt)*(.72+.5*n);o=over(o,rc,rug*in1*.96);o=over(o,vec3(.86,.68,.4),(smoothstep(.06,.02,abs(d-4.12))+smoothstep(.04,.015,abs(d-3.86))+smoothstep(.05,.015,abs(d-1.55)))*in1*.75);o=over(o,vec3(.8,.6,.36),smoothstep(.09,.03,abs(d-3.99-.05*sin(a*36.)))*in1*.4);
 float s=abs(fract(a*6./6.2832+.05*sin(d*1.6-uT*.9))-.5)*6.2832/6.*d,wd=(.12+.5*smoothstep(4.8,.4,d))*uLit,ar=smoothstep(wd+.12,wd-.12,s)*smoothstep(5.2,4.2,d)*step(.01,uLit);o=over(o,vec3(.012,.008,.02),max(ar,smoothstep(1.5,.5,d)*uLit)*in1*(1.-uDie)*.86);if(uGo>0.)o=over(o,vec3(1.,.8,.5),smoothstep(5.4,.4,d)*uGo*in1*(.26+.03*sin(uT*7.)));return o;}`};
const P='sz115-',SCENES={
 'S05-6':['s05',{name:'처음으로 돌아가지 않는 밤',K:{fire:0,word:1,beam:2,smoke:3},C:{house:0,ruin:1,seal:2,crack:3,paper:4,fire:5,gate:6,glass:7,board:8,spark:9,ash:10,post:11},tint:[.056,.036,.034],ground:'ember',dead:5.8,tall:1.1,far:.87},[1,.55,.3]],
 'S06-5':['s06a',{name:'절반의 통제실',K:{blue:0,red:1,beam:2,smoke:3},C:{screen:0,blue:1,red:2,grey:3,gun:4,gun2:5,crane:6,core:7,coreOff:8,spark:9,steel:10,cover:11},tint:[.034,.04,.052],ground:'halves',dead:5.8,tall:1.1,far:.86},[1,.5,.44]],
 'S06-23':['s06b',{name:'멈춘 기록의 뒤끝',K:{cord:0,word:1,beam:2,smoke:3},C:{record:0,desk:1,rack:2,console:3,duct:4,door:5,vial:6,pillar:7,stopped:8,spark:9,ink:10,glass:11},tint:[.032,.036,.05],ground:'stopped',dead:5.6,tall:1.1,far:.87},[.6,.86,1]],
 'S07-3':['s07',{name:'손님 자리가 하나뿐인 식탁',K:{gold:0,shadow:1,beam:2,smoke:3},C:{table:0,seat:1,doll:2,ledger:3,dobok:4,bill:5,wine:6,shell:7,mask:8,pure:9,open:10,spark:11},tint:[.05,.036,.042],ground:'banquet',dead:5.9,tall:1.1,far:.87},[1,.88,.6]]};
for(const k of Object.keys(SCENES)){const[f,D,wave]=SCENES[k];Object.assign(D,{id:'',seat:{x:15.5,y:15.5},src:'assets/r2967/'+f+'.webp'});F.add(P+k,D,ACTS[P+k],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2967__=Object.freeze({revision:'R2967',zones:Object.keys(SCENES).map(k=>P+k),kit:Object.freeze({banner})});
})();
