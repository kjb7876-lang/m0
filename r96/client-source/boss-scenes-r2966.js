/* R2966 사몽 앞 다섯 대면의 등장·국면 전환·끝 장면. 틀은 R2951, 자잘한 손은 R2956·R2961 것을 쓴다.
 * 사몽의 대면은 체력으로 끝나지 않는다. 그래서 국면은 진술·매듭·버틴 시간이 풀린 만큼 오르고(__STORYWORLD_DREAM_BOSS_R2966__), 끝 장면은 마지막 진술 뒤에 선다.
 *  봉합부인: 얼굴을 빼앗긴 주민들의 허리가 찻주전자 매듭에 실로 묶여 있다. 끝에는 매듭만 풀리고, 실은 느슨해지고, 얼굴이 제 주인에게 돌아간다
 *  순찰자: 칠판의 거짓 문장이 저절로 길어지고 형광등이 하나씩 꺼진다. 끝에는 시계가 자정을 치고, 글씨가 지워지고, 불이 차례로 돌아온다
 *  검은 고리: 쓰러진 도복이 줄에 매여 몇 번이고 다시 선다. 끝에는 고리가 갈라지고 관람석이 하나씩 비고, 도복은 그대로 눕는다
 *  강재헌 13층: 능력 통이 하나씩 빨려 빈다. 버텨도 이기는 자리가 아니다. 끝에는 바닥이 열려 우리가 떨어진다
 *  강재헌 16층: 거울에서 「한 사람만 남는다」는 문장이 뻗는다. 배달이 이어질수록 원이 자라고, 끝에는 원이 닫히고 그릇이 한가운데 놓인다
 * 15세에 맞춰 사람 곁에서는 아무것도 자르지 않는다.
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·진술·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2966/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit;if(!F?.add||!F.kit||!U||!M)return;const Q=F.kit,{row,leave,drop}=U,{lay,near,wares,glint,gone,warm,fade,slack}=M,{V,clamp,mix,ease,TAU,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,chime,clank,thump,noise,rumble,shake,low}=Q;
const G=(f,d)=>{try{return f();}catch{return d;}};
// ── 사몽의 대면 구역 ──
const HELD=22,/* 66초 버티기는 세 토막 */ROOM=()=>G(()=>room,null),ZONE=r=>G(()=>{const x=r.samongR103,z=x.stage==='ascent'&&window.__STORYWORLD_SAMONG_ZONES_R115__.zone(x.zone);return z?.kind==='confront'&&z.solve&&r.exploration.samongR103.dais?z:null;},null);
window.__STORYWORLD_DREAM_BOSS_R2966__=Object.freeze({revision:'R2966',HELD,
 key(){const r=ROOM();return r?.layer==='DREAM'?ZONE(r)?.id||null:null;},seat(){return ROOM()?.exploration?.samongR103?.dais||null;},boss(r){const x=r?.samongR103;return x?.bossUp&&(r.enemies||[]).find(e=>e&&e.id===x.boss)||null;},
 stage(f){const z=ZONE(ROOM());if(!z)return 0;const s=window.__STORYWORLD_SAMONG_ZONES_R115__.solveOf(z),N=(z.solve.statements||[]).length;if(!N)return Math.min(2,Math.floor((s.holdT||0)/HELD));if(N===1)return f<=z.solve.floor+.005?2:f<=.65+z.solve.floor*.2?1:0;return Math.max(f<=.65?1:0,Math.min(2,Math.floor((s.stmt||0)*2/(N-1))));}});

const find=(k,i)=>of(things,k).find(q=>q.i===i),live=k=>of(strands,k).filter(s=>!gone(s)).length;
/* 옮겨 앉기: 제자리에서 새 자리로 부드럽게 */const glide=(q,sec,wait,at,done)=>{const t0=Q.S.t+wait,x=q.x,y=q.y,h=q.h,r=q.rot;let hit=false;q.move=(o,dt)=>{if(!Q.S)return;const k=ease(clamp((Q.S.t-t0)/sec)),p=at();o.x=mix(x,p[0],k);o.y=mix(y,p[2],k);o.h=mix(h,p[1],k)+Math.sin(k*Math.PI)*(p[3]??.5);o.rot=mix(r,p[4]??0,k);if(k>=1&&!hit){hit=true;done?.(o);}};};

/* 글줄 한 장: 띠에 n 번 되풀이해 적은 문장 가운데 하나가 처음부터 끝까지 한 번만 보인다 */const page=(s,n=2)=>{if(!s)return s;let L=0;for(let i=0;i<3;i++)L+=Math.hypot(s.p[i+1][0]-s.p[i][0],s.p[i+1][1]-s.p[i][1],s.p[i+1][2]-s.p[i][2]);s.seed=0;s.flow=0;s.rep=1/(n*(L||1));return s;};

const ACTS={
 /* 봉합부인 */
 'sz115-S01-5':{
  ON:[2,3,4],TONGUE:[1,2,3],WHO:[0,3,1,2],at:[-1.28,-.66,.66,1.28],
  knot(){const q=of(things,'pot')[0];return q?V(q.x-.1,3.25,q.y+.1):V(...[around(0,4.6)[0],3.2,around(0,4.6)[1]]);},
  /* 앉은 이의 목 위: 얼굴이 돌아갈 자리 */neck(i){const q=find('resident',i),s=q.flip>0?1:-1;return[q.x-.3*s,2.22,q.y+.3*s];},
  path(i){const q=find('resident',i),k=this.knot();return q?slack(V(q.x,1.02,q.y),k,this.free?1.05:-.18,.04*Math.sin(this.beat*2.1+i)):null;},
  bind(i,o={}){const p=this.path(i);if(!p)return;const q=find('resident',i);if(q)q.tied=true;glint(p[0][0],p[0][1],p[0][2],3);noise(.07,.25,3200,1200);return strand({p,row:Q.S.D.K.thread,w:.24,rep:.27,flow:.5,sway:0,speed:2.6,front:1,kind:'thread',i,...o});},
  /* 주전자의 검은 혀: 부리에서 나와 허공을 더듬는다 */
  lick(i){const k=this.knot(),s=[-1,1,0][i],w=Math.sin(this.beat*1.3+i*2.1),[x,y]=around(s*.62+w*.1,2.5+.2*Math.sin(this.beat*.9+i));return[V(k[0],k[1]-.35,k[2]),V(mix(k[0],x,.3),4.3+.25*w,mix(k[2],y,.3)),V(mix(k[0],x,.75),3.9+.3*w,mix(k[2],y,.75)),V(x,2.35+.35*Math.sin(this.beat*1.7+i),y)];},
  tongue(i,o={}){return strand({p:this.lick(i),row:Q.S.D.K.tongue,w:.5,w1:.16,rep:.13,flow:.5,sway:0,speed:2.2,front:1,kind:'tongue',i,...o});},
  set(){this.beat=0;this.free=false;const{C}=Q.S.D,[x,y]=around(0,4.6);thing({x,y,cell:C.pot,s:4.3,base:true,rise:1,front:0,tint:[.86,.8,.82],kind:'pot',move:(q,dt)=>{if(!Q.S)return;q.rot=this.free?0:.012*Math.sin(this.beat*9)*Q.S.litTo;warm(q,this.free?[1.1,1.06,1]:[.95+.12*Math.sin(this.beat*2.2),.82,.84],near(dt,3));}});
   this.at.forEach((a,i)=>{const[u,v]=free(a,i%3?4.3:4);thing({x:u,y:v,cell:C.lap,s:2.4,base:true,rise:1,flip:a>0,front:0,tint:[.78,.76,.82],kind:'resident',i,move:(q,dt)=>{if(Q.S)warm(q,q.on?[1.36,1.26,1.12]:q.tied?[1.16,.96,.98]:[.98,.95,1.02],near(dt,2.4));}});
    const s=(i-1.5)*.36,[f,g]=around(s,4.4);thing({x:f,y:g,h:4.15+.3*Math.cos(s*2),cell:[C.numb,C.cry,C.rage,C.numb][i],s:1.02,flip:i>1,front:0,tint:[.86,.84,.9],kind:'face',i,move:(q,dt)=>{if(!Q.S)return;q.h=4.15+.3*Math.cos(s*2)+.08*Math.sin(this.beat*1.5+i*1.7);q.rot=.09*Math.sin(this.beat*1.1+i);warm(q,find('resident',i)?.tied?[1.05,.9,.9]:[.8,.8,.88],near(dt,3));}});});
   {/* 재단 가위: 벌린 채 식탁 곁에 떠 있다 */const[u,v]=around(.62,2.9);thing({x:u,y:v,h:4.1,cell:C.open,s:1.75,front:0,tint:[1.1,1.06,1.08],kind:'shears',move:q=>{if(!Q.S)return;q.x=u;q.y=v;q.h=4.1+.1*Math.sin(this.beat*1.3);q.rot=.1*Math.sin(this.beat*.9);}});}
   wares([[-1.95,C.cab,2.7,4.9],[1.95,C.form,2.7,4.8]],[.96,.92,.98]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'thread')){const p=this.path(s.i);if(p)for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]+=(p[k][j]-s.p[k][j])*(this.free?near(dt,3.4):1);}for(const s of of(strands,'tongue'))if(!gone(s))lay(s,this.lick(s.i));Q.S.litTo=this.free?0:clamp(live('thread')/4+.06);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.bind(this.WHO[i],{grow:1});for(let i=0;i<this.TONGUE[Q.S.stage];i++)this.tongue(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;chime(6,.6);for(let i=0;i<2;i++)on1(.45+i*.5,()=>this.bind(this.WHO[i]));on1(sn-.8,()=>{this.tongue(0);noise(.12,.9,420,120);});rumble(.7,2);},
  snap(){const e=Q.S.e;for(const s of[...of(strands,'thread'),...of(strands,'tongue')])pluck(s,.14);glint(e.x,1.8,e.y,8,.24);spray(e.x,.4,e.y,Q.S.D.C.petal,low()?5:12,4.4,{leaf:true,s:.24});clank(1.4);thump(1);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.bind(this.WHO[n+1]);clank(.8);});on1(.75,()=>{this.tongue(n);noise(.12,.8,420,120);});spray(e.x,.4,e.y,Q.S.D.C.petal,9,4.2,{leaf:true,s:.24});rumble(1,1.3);},
  dead(){const{C}=Q.S.D,e=Q.S.e,ex=e.x,ey=e.y;
   /* 주전자 매듭이 풀리고 검은 혀가 거두어진다 */on1(.35,()=>{const k=this.knot();glint(k[0],k[1],k[2],12,.28);spray(k[0],k[1],k[2],C.petal,low()?4:9,3.4,{leaf:true,s:.24});clank(1.2);for(const s of of(strands,'tongue'))fade(s,.6);});
   on1(.95,()=>{Q.S.dieTo=1;this.free=true;thump(.8);});/* 실은 자르지 않는다: 느슨해져 내려앉는다 */
   for(let n=0;n<4;n++)on1(1.35+n*.42,()=>{const i=this.WHO[n],f=find('face',i),b=find('resident',i),s=of(strands,'thread').find(v=>v.i===i);if(s)on1(Q.S.t+.5,()=>fade(s,.7));if(!f||!b)return;f.flip=b.flip;f.home=true;glide(f,.85,0,()=>[...this.neck(i),.35],()=>{b.on=true;glint(f.x,f.h,f.y,4,.2);chime(3+n,.7);});const w=f.move;f.move=(o,dt)=>{w(o,dt);warm(o,[1.2,1.12,1.04],near(dt,2));};});
   /* 치마를 이루던 앞치마들이 흩어져 내려앉는다 */on1(1.1,()=>{for(let i=0;i<5;i++){const a=i/5*TAU+.4;thing({x:ex,y:ey,h:1.7,cell:C.apron,s:1.15,rot:(i-2)*.5,spin:(i%2?1:-1)*1.1,vx:Math.cos(a)*2.1,vy:Math.sin(a)*2.1,vh:2.6,g:2.5,drag:1.5,life:3.2,out:.8,tint:[1.05,1,.96],kind:'apron',i});}noise(.1,.7,1400,400);});
   on1(3.2,()=>{Q.S.goTo=1;chime(8,.8);});}},

 /* 순찰자 */
 'sz115-S02-8':{
  ON:[2,3,5],DARK:[1,2,3],/* 줄마다 [왼쪽 각, 오른쪽 각, 높이] */LINE:[[-1.5,-.42,2.65],[.42,1.5,2.65],[-1.28,-.4,1.9],[.4,1.28,1.9],[-1.2,-.4,3.4]],
  path(i){const[a,b,h]=this.LINE[i],r=4.5,P=k=>{const[x,y]=around(mix(a,b,k),r);return V(x,h+.4*r*(Math.cos(Math.abs(a)<Math.abs(b)?a:b)-Math.cos(mix(a,b,k)))+.1*Math.sin(this.beat*1.1+i*1.9+k*3),y);/* 둥근 벽을 따라가도 글줄은 눕지 않게 바깥 끝을 들어 올린다 */};const p0=P(0),q1=P(1/3),q2=P(2/3),p3=P(1);return[p0,q1.map((v,j)=>(-5*p0[j]+18*v-9*q2[j]+2*p3[j])/6),q2.map((v,j)=>(2*p0[j]-9*q1[j]+18*v-5*p3[j])/6),p3];},
  /* 열쇠에서 매단 자리까지. 화면 위로 벗어난 데까지만 긋는다 */cord(q){const t=q.top||[q.x,8.1,q.y];return[.62,.4,.2,.03].map(k=>V(mix(q.x,t[0],k),mix(q.h,t[1],k)+.35,mix(q.y,t[2],k)));},
  write(i,o={}){const p=this.path(i);noise(.06,.7,5200,3600,'highpass');return page(strand({p,row:Q.S.D.K.chalk,w:.62,rep:.105,flow:0,sway:0,speed:1.1,front:1,a:.95,add:.12,kind:'chalk',i,...o}));},
  out(i){const q=find('tube',i);if(!q||q.cell===Q.S.D.C.dim)return;q.cell=Q.S.D.C.dim;q.on=false;glint(q.x,q.h-.6,q.y,4);noise(.05,.3,4200,900);clank(.5);},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5.1),[u,v]=around(0,4.9);thing({x,y,cell:C.board,s:3.9,base:true,rise:1,front:0,tint:[.9,.92,.9],kind:'board',move:(q,dt)=>{if(Q.S)warm(q,this.wiped?[.62,.7,.7]:[1,1.02,1],near(dt,2));}});this.wiped=false;
   thing({x:u,y:v,h:4.2,cell:C.clock,s:1.25,front:0,tint:[1.05,1.05,1.05],kind:'clock'});
   for(let i=0;i<4;i++){const[a,b]=around([-1.35,-.72,.72,1.35][i],3.9);thing({x:a,y:b,h:4.4,cell:C.tube,s:2.2,front:0,tint:[1.2,1.22,1.2],kind:'tube',i,move:(q,dt)=>{if(!Q.S)return;q.rot=.02*Math.sin(this.beat*.9+i);const on=q.cell===C.tube;warm(q,on?[1.25,1.28,1.24]:[.5,.54,.58],near(dt,8));q.a=on&&!q.calm&&Math.sin(this.beat*23+i*9)>.97?.72:1;}});}
   [-1.72,-.98,.98,1.72].forEach((a,i)=>{const[c,d]=free(a,4.5);thing({x:c,y:d,cell:C.student,s:2.5,base:true,rise:1,flip:a>0,front:0,tint:[.72,.78,.8],kind:'student',i,move:(q,dt)=>{if(Q.S)warm(q,q.on?[1.3,1.28,1.18]:[.94,1,1.02],near(dt,2));}});});
   for(let i=0;i<2;i++){const s=i?1:-1,[a,b]=free(s*.72,3.9);const q=thing({x:a,y:b,h:2.9,cell:C.keys,s:1.15,front:0,tint:[1.15,1.12,1.05],kind:'keys',i,move:o=>{if(!Q.S)return;/* 줄 길이 5.2(R3054 진자와 같다)에 매달려 흔들린다 */const t=.05*Math.sin(this.beat*1.9+i*2);o.top=[a,8.1,b];o.th=t;o.rot=t*3;o.x=a+Math.sin(t)*5.2*Math.SQRT1_2;o.y=b-Math.sin(t)*5.2*Math.SQRT1_2;o.h=8.1-Math.cos(t)*5.2;}});if(q)q.rod=strand({p:this.cord(q),row:Q.S.D.K.smoke,w:.1,grow:1,rep:.3,sway:0,front:0,kind:'cord',i});}
   wares([[-2.4,C.speaker,2.5,5],[2.4,C.speaker,2.5,5]],[1,1.05,1.05]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'chalk'))if(!gone(s))page(lay(s,this.path(s.i))||s);for(const q of of(things,'keys'))if(q.rod&&!gone(q.rod))lay(q.rod,this.cord(q));Q.S.litTo=this.wiped?0:clamp(this.dark()/4);},
  dark(){return of(things,'tube').filter(q=>q.cell===Q.S.D.C.dim).length;},
  ready(){for(let i=0;i<this.DARK[Q.S.stage];i++)this.out([3,0,2][i]);for(let i=0;i<this.ON[Q.S.stage];i++)this.write(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 복도 끝에서 열쇠 소리가 다가온다 */for(let i=0;i<3;i++)on1(.2+i*.36,()=>clank(.35+.2*i));for(let i=0;i<2;i++)on1(.5+i*.5,()=>this.write(i));on1(sn-.5,()=>this.out(3));rumble(.7,2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'chalk'))pluck(s,.1);spray(e.x,.3,e.y,Q.S.D.C.dust,low()?4:10,4.6,{s:.22});clank(1.6);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.3,()=>this.out([3,0,2][n]));for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.6+(i-this.ON[n-1])*.4,()=>this.write(i));spray(e.x,.3,e.y,Q.S.D.C.dust,9,4.4,{s:.22});rumble(1,1.3);},
  dead(){const{C}=Q.S.D;
   /* 멈춰 있던 분침이 자정을 넘는다 */on1(.45,()=>{const q=of(things,'clock')[0];if(q){q.cell=C.midnight;glint(q.x,q.h,q.y,8,.26);const s=q.s;let t=0;q.move=(o,dt)=>{t+=dt;o.s=s*(1+.35*Math.exp(-t*5)*Math.cos(t*16));};}chime(1,1);thump(1);});on1(1,()=>chime(1,.8));
   /* 저절로 늘던 문장이 끝에서부터 지워진다 */row(strands,'chalk').forEach((s,n)=>on1(.95+n*.2,()=>{const m=Q.bez(s.p,.6);spray(m[0],m[1],m[2],C.dust,low()?2:4,2.6,{s:.18});fade(s,.55);noise(.05,.3,3600,1800,'highpass');}));on1(1.9,()=>{Q.S.dieTo=1;this.wiped=true;for(const q of of(things,'keys'))drop(q,C.grit,low()?2:4,{note:3});for(const s of of(strands,'cord'))fade(s,.3);});
   /* 꺼졌던 형광등이 차례로 돌아오고, 그 아래 학생들이 밝아진다 */on1(2.4,()=>{let n=0;for(const i of[2,0,3]){const q=find('tube',i);if(q?.cell!==C.dim)continue;on1(Q.S.t+n++*.42,()=>{q.cell=C.tube;q.calm=true;glint(q.x,q.h-.6,q.y,6);clank(.5);chime(4+n,.6);for(const b of of(things,'student'))if(b.i===i||n===1&&b.i===1)b.on=true;});}});on1(3.7,()=>{Q.S.goTo=1;for(const b of of(things,'student'))b.on=true;});}},

 /* 검은 고리 */
 'sz115-S03-7':{
  ON:[2,3,4],R:1.75,at:[-.86,.86,-1.42,1.42],
  hub(){const[x,y]=around(0,4.3);return[x,3.1,y];},
  /* 눈앞에 선 고리의 네 토막. 되감기듯 거꾸로 돈다 */
  arc(i){const[x,h,y]=this.hub(),a=i/4*TAU-this.beat*.32,b=a+TAU/4*.96,k=.5523*this.R,P=(t,u,s)=>{const c=Math.cos(t)*this.R-Math.sin(t)*k*s,v=Math.sin(t)*this.R+Math.cos(t)*k*s;return V(x+c*Math.SQRT1_2,h+v,y-c*Math.SQRT1_2);};return[P(a,0,0),P(a,0,1),P(b,0,-1),P(b,0,0)];},
  line(q){const s=.05*Math.sin(this.beat*2+q.i);return[V(q.x+s,6,q.y-s),V(q.x-s,4.6,q.y+s),V(q.x+s,3.4,q.y-s),V(q.x,1.1+1.25*q.rise,q.y)];},
  doll(i,o={}){const{C,K}=Q.S.D,[x,y]=free(this.at[i],i>1?3.9:3.6);const q=thing({x,y,cell:i%2?C.puppetA:C.puppetB,s:2.5,base:true,rise:.05,riseTo:1,speed:2.6,flip:this.at[i]>0,front:0,tint:[.95,.95,1],kind:'puppet',i,move:(v,dt)=>{if(!Q.S||v.still)return;const u=((this.beat*.27+i*.31)%1+1)%1,down=u>.7;/* 쓰러질 때마다 검은 편과 흰 편이 바뀐다 */if(down!==v.down){v.down=down;if(!down)v.cell=v.cell===C.puppetA?C.puppetB:C.puppetA;else if(v.rise>.6)spray(v.x,.2,v.y,C.plaster,low()?1:2,2.2,{s:.16});}v.riseTo=down?.18:1;v.rot=down?.3*(i%2?1:-1)*(1-v.rise):.05*Math.sin(this.beat*2.4+i);warm(v,v.cell===C.puppetA?[1.35,1.3,1.42]:[1.12,1.1,1.12],near(dt,4));},...o});if(q){q.down=false;q.wire=strand({p:this.line(q),row:K.wire,w:.12,rep:.36,grow:o.rise?1:0,flow:.8,sway:0,speed:3,front:1,kind:'wire',i});}return q;},
  set(){this.beat=0;const{C,K}=Q.S.D,[x,h,y]=this.hub();thing({x,y,h,cell:C.gear,s:2.7,front:0,tint:[.86,.84,.9],kind:'gear',move:(q,dt)=>{if(!Q.S||q.off)return;q.h=h+.05*Math.sin(this.beat*1.4);warm(q,[1.3+.15*Math.sin(this.beat*2.6),1.12,1.14],near(dt,3));}});for(let i=0;i<4;i++)strand({p:this.arc(i),row:K.coil,w:.44,rep:.15,grow:.02,to:.02,flow:-1.1,sway:0,speed:2.6,front:1,kind:'ring',i});
   [-.6,0,.6].forEach((a,i)=>{const[u,v]=around(a,5.6);thing({x:u,y:v,cell:C.crowd,s:2.9,base:true,rise:1,front:0,tint:[.66,.62,.72],kind:'crowd',i,move:(q,dt)=>{if(!Q.S)return;q.rot=q.cell===C.crowd?.012*Math.sin(this.beat*5+i):0;warm(q,q.cell===C.crowd?[1.1,.98,1.12]:[1.25,1.15,1.15],near(dt,3));}});});
   for(let i=0;i<2;i++){const s=i?1:-1,[a,b]=free(s*1.85,5.5);thing({x:a,y:b,cell:C.drape,s:3.1,base:true,rise:1,flip:s>0,front:0,tint:[1.05,.96,1],kind:'drape',i});}wares([[-2.35,C.screen,2.5,5.3],[2.35,C.screen,2.5,5.3]],[.92,.94,1]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'ring'))if(!gone(s))lay(s,this.arc(s.i));for(const q of of(things,'puppet'))if(q.wire&&!gone(q.wire))lay(q.wire,this.line(q));Q.S.litTo=clamp(of(things,'puppet').filter(q=>!q.still).length/4+.06);},
  ready(){for(const s of of(strands,'ring'))s.grow=s.to=1;for(let i=0;i<this.ON[Q.S.stage];i++)this.doll(i,{rise:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;row(strands,'ring').forEach((s,i)=>on1(.3+i*.22,()=>{s.to=1;clank(.5+.1*i);}));for(let i=0;i<2;i++)on1(1.2+i*.4,()=>{this.doll(i);noise(.08,.4,1800,500);});rumble(.9,2);},
  snap(){const e=Q.S.e;for(const s of[...of(strands,'ring'),...of(strands,'wire')])pluck(s,.12);glint(e.x,1.8,e.y,9,.24);spray(e.x,.3,e.y,Q.S.D.C.bit,low()?4:10,4.8,{s:.24});clank(1.6);thump(1.1);},
  turn(n){const e=Q.S.e;on1(.35,()=>{this.doll(n+1);noise(.1,.5,1800,400);clank(.9);});spray(e.x,.3,e.y,Q.S.D.C.bit,9,4.6,{s:.24});rumble(1.1,1.3);},
  dead(){const{C}=Q.S.D;
   row(strands,'ring').forEach((s,n)=>on1(.35+n*.17,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],6,.24);cut(s,.5,.9);clank(1.1-n*.12);}));on1(1.1,()=>{Q.S.dieTo=1;const q=of(things,'gear')[0];if(q){q.off=true;let v=.6;q.move=(o,dt)=>{if(o.set)return;v-=9*dt;o.h+=v*dt;o.rot+=2.2*dt;if(o.h<.55){o.h=.55;o.set=true;spray(o.x,.2,o.y,C.plaster,low()?3:7,4,{s:.24});thump(1.2);shake(.25);}};}});
   /* 줄이 끊긴 도복은 다시 일어서지 않고 그대로 눕는다 */row(things,'puppet').forEach((q,n)=>on1(1.35+n*.2,()=>{q.still=true;if(q.wire&&strands.includes(q.wire))cut(q.wire,.35,.6);q.cell=C.fallen;q.rot=0;q.rise=.6;q.riseTo=1;q.s=2.7;q.tint=[.76,.74,.78];spray(q.x,.2,q.y,C.plaster,low()?1:3,2.4,{s:.18});thump(.5);}));
   /* 관람석이 하나씩 비고 막이 내린다 */[1,0,2].forEach((k,n)=>on1(2.45+n*.4,()=>{const q=find('crowd',k);if(q){q.cell=C.seats;spray(q.x,1.6,q.y,C.bit,low()?2:5,2.6,{leaf:true,s:.24});}noise(.05,.4,900,300);chime(5-n,.5);}));on1(3.55,()=>{Q.S.goTo=1;for(const q of of(things,'drape')){q.cell=C.heap;q.rise=.5;q.riseTo=1;spray(q.x,.3,q.y,C.plaster,low()?1:4,2.6,{s:.2});}noise(.1,.6,500,160);});}},

 /* 강재헌 13층: 이길 수 없는 자리 */
 'sz115-S04-11':{
  ON:[1,2,3],WHO:[0,3,1,2],at:[-1.2,-.56,.56,1.2],
  path(i){const q=find('pod',i),e=Q.S.e,t=.1*Math.sin(this.beat*2.4+i);return q?[V(q.x,1.75,q.y),V(mix(q.x,e.x,.35)+t,3.2,mix(q.y,e.y,.35)-t),V(mix(q.x,e.x,.75)-t,2.9,mix(q.y,e.y,.75)+t),V(e.x,1.85,e.y)]:null;},
  /* 통에서 힘이 빨려 나간다: 가득 → 반 → 빔 */
  drain(i,o={}){const p=this.path(i);if(!p)return;const q=find('pod',i),{C}=Q.S.D;q.cell=C.half;q.age0=o.grow?9:0;glint(p[0][0],p[0][1],p[0][2],6);noise(.1,.9,2600,500,'bandpass');return strand({p,row:Q.S.D.K.power,w:.26,w1:.36,rep:.28,flow:2.4,sway:0,speed:2.4,a:.95,add:.25,front:1,kind:'drain',i,...o});},
  set(){this.beat=0;this.fell=false;const{C}=Q.S.D,[x,y]=around(0,5.1);thing({x,y,cell:C.wedding,s:4.1,base:true,rise:1,front:0,tint:[.82,.8,.84],kind:'picture',move:(q,dt)=>{if(!Q.S)return;if(this.fell)q.rot+=(-.09-q.rot)*near(dt,3);warm(q,[.95,.9,.92],near(dt,2));}});
   this.at.forEach((a,i)=>{const[u,v]=free(a,i%3?4:4.2);thing({x:u,y:v,cell:C.full,s:3,base:true,rise:1,front:0,tint:[1.05,1.1,1.15],kind:'pod',i,move:(q,dt)=>{if(!Q.S)return;if(q.cell===C.half&&(q.age0=(q.age0||0)+dt)>5&&Q.S.stage>0&&i!==this.last())q.cell=C.empty;const p=.1*Math.sin(this.beat*2.7+i);warm(q,q.cell===C.full?[1.15+p,1.22+p,1.28+p]:q.cell===C.half?[1.1+p,.92,.94]:[.62,.64,.72],near(dt,4));}});});
   for(let i=0;i<2;i++){const s=i?1:-1,[a,b]=free(s*1.85,4.5);thing({x:a,y:b,cell:C.desk,s:3,base:true,rise:1,flip:s>0,front:0,tint:[.86,.84,.9],kind:'desk',i});}wares([[-2.5,C.cabinet,3,4.8],[2.5,C.model,2.7,4.7]],[.76,.76,.85]);Q.S.want=2.4;Q.S.open=2.4;},
  last(){return this.WHO[this.ON[Q.S.stage]-1];},
  tick(dt){this.beat+=dt;for(const s of of(strands,'drain'))if(!gone(s)){const p=this.path(s.i);if(p)lay(s,p);}Q.S.litTo=clamp(live('drain')/4+.08);},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.drain(this.WHO[i],{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;for(let i=0;i<3;i++)on1(.35+i*.4,()=>{thump(.45+.15*i);});on1(sn-.75,()=>this.drain(this.WHO[0]));rumble(1,2.2);},
  snap(){const e=Q.S.e;for(const s of of(strands,'drain'))pluck(s,.16);glint(e.x,1.9,e.y,12,.26);spray(e.x,.3,e.y,Q.S.D.C.grit,low()?4:10,4.9,{s:.24});clank(1.3);thump(1.4);},
  turn(n){const e=Q.S.e;on1(.4,()=>{this.drain(this.WHO[n+1]);shake(.25);});spray(e.x,.3,e.y,Q.S.D.C.glass,9,4.6,{s:.22});rumble(1.2,1.4);},
  dead(){const{C}=Q.S.D;
   /* 마지막 통까지 빨린다 */on1(.25,()=>{for(let i=0;i<4;i++)if(!of(strands,'drain').some(s=>s.i===i))this.drain(i);});row(things,'pod').forEach((q,n)=>on1(.95+n*.16,()=>{q.cell=C.empty;glint(q.x,1.7,q.y,4);chime(6-n*1.5,.6);const s=of(strands,'drain').find(v=>v.i===q.i);if(s)fade(s,.45);}));
   /* 발밑이 갈라진다. 부서진 바닥이 가장자리로 솟고 가운데가 꺼진다 */on1(1.7,()=>{this.fell=true;Q.S.dieTo=1;thump(1.6);shake(.7);rumble(1.4,2.4);for(let i=0;i<7;i++)on1(Q.S.t+i*.11,()=>{const a=-1.65+i*.55,[x,y]=free(a,3.35+.25*(i%2));thing({x,y,cell:C.slab,s:1.9+.4*(i%3),base:true,rise:0,riseTo:1,speed:3.4,flip:i%2===1,rot:(i%2?1:-1)*.09,front:0,tint:[.86,.86,.94],kind:'slab',i});spray(x,.3,y,C.grit,low()?2:5,4.6,{s:.28});clank(.6);});});
   on1(2.6,()=>{Q.S.goTo=1;thump(1.3);noise(.3,1.8,300,60);});/* 유리와 돌가루가 아래로 빨려 떨어진다 */for(let k=0;k<4;k++)on1(2.7+k*.3,()=>{const[x,y]=around(k*1.7,1.6);spray(x,3.4,y,k%2?C.glass:C.grit,low()?2:5,1.6,{s:.26,up:-.6,g:9});});}},

 /* 강재헌 16층: 원 */
 'sz115-S04-14':{
  ON:[2,3,4],GROW:[.2,.46,.72],/* 문장이 닿는 자리 [각, 높이] */TO:[[-1.12,3.1],[1.12,3.1],[-1.5,3.2],[1.5,3.2]],
  glass(){const q=of(things,'mirror')[0];return q?[q.x,q.y]:around(0,5);},
  /* 거울에서 뻗은 문장: 언제나 왼쪽에서 오른쪽으로 읽히게 놓는다 */
  path(i){const[a,h]=this.TO[i],[mx,my]=this.glass(),[x,y]=around(a,3.9),s=i%2?1:-1,m=V(mx+.75*s*Math.SQRT1_2,3.1+.35*(i>>1),my-.75*s*Math.SQRT1_2),w=.1*Math.sin(this.beat*1.4+i*1.8),e=V(x,h+w,y),P=[m,V(mix(m[0],x,.35),m[1]+.35,mix(m[2],y,.35)),V(mix(m[0],x,.7),h+.45-w,mix(m[2],y,.7)),e];return s>0?P:P.reverse();},
  say(i,o={}){const p=this.path(i);noise(.08,.6,900,2600,'bandpass');return page(strand({p,row:Q.S.D.K.line,w:.66,rep:.1,flow:0,sway:0,speed:1.5,front:1,a:.96,add:.12,kind:'line',i,...o}));},
  set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5);thing({x,y,cell:C.mirror,s:4,base:true,rise:1,front:0,tint:[.92,.88,.92],kind:'mirror',move:(q,dt)=>{if(!Q.S)return;warm(q,q.off?[.42,.44,.52]:[1+.12*Math.sin(this.beat*2),.86,.88],near(dt,3));}});
   /* 등을 맞댄 의자들 */for(let i=0;i<7;i++){const a=(i-3)*.46,[u,v]=free(a||.02,i===3?3.3:4.05);thing({x:u,y:v,cell:[C.chairB,C.chairA,C.chairC][i%3],s:2.05,base:true,rise:1,flip:i>3,front:0,tint:[.8,.78,.84],kind:'chair',i,move:(q,dt)=>{if(Q.S)warm(q,q.on?[1.2,1.1,.96]:[.8,.76,.82],near(dt,2.4));}});}
   const[a,b]=free(-1.75,4.1),[c,d]=free(1.75,4.2);thing({x:a,y:b,cell:C.bag,s:1.7,base:true,rise:1,front:0,tint:[1.02,.98,.92],kind:'bag'});thing({x:a,y:b,h:1.15,cell:C.soup,s:.7,front:0,tint:[1.05,1.02,.98],kind:'soup'});thing({x:c,y:d,cell:C.coat,s:2.3,base:true,rise:1,front:0,tint:[1,.98,.9],kind:'coat'});
   for(let i=0;i<2;i++){const[u,v]=around(i?.95:-.95,3.1);thing({x:u,y:v,h:4.9,cell:C.lamp,s:2.4,front:0,tint:[.7,.68,.7],kind:'lamp',i,move:(q,dt)=>{if(!Q.S)return;q.rot=.035*Math.sin(this.beat*1.1+i);warm(q,this.lit?[1.4,1.25,1]:[.72,.7,.72],near(dt,3));}});}wares([[-2.35,C.lift,3,5.6]],[.86,.87,.96]);this.lit=false;Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'line'))if(!gone(s))page(lay(s,this.path(s.i))||s);if(Q.S.mode!=='dead')Q.S.litTo=this.GROW[Q.S.stage];const n=Math.round(Q.S.lit*7);for(const q of of(things,'chair'))q.on=q.i<n;},
  ready(){for(let i=0;i<this.ON[Q.S.stage];i++)this.say(i,{grow:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(.8,2.1);for(let i=0;i<2;i++)on1(.5+i*.55,()=>this.say(i));on1(sn-.4,()=>chime(5,.6));},
  snap(){const e=Q.S.e;for(const s of of(strands,'line'))pluck(s,.12);glint(e.x,1.8,e.y,8,.24);spray(e.x,.3,e.y,Q.S.D.C.drop,low()?4:11,4.8,{s:.2});clank(1.2);thump(1.2);},
  turn(n){const e=Q.S.e;on1(.3,()=>{chime(3+n,.9);chime(6+n,.6);});on1(.7,()=>this.say(n+1));spray(e.x,.3,e.y,Q.S.D.C.drop,10,4.6,{s:.2});rumble(1,1.2);},
  dead(){const{C}=Q.S.D;
   row(strands,'line').reverse().forEach((s,n)=>on1(.3+n*.22,()=>{const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],6,.24);cut(s,.5,.7);clank(.9);}));
   /* 거울에 금이 간다 */on1(1.3,()=>{Q.S.dieTo=1;const q=of(things,'mirror')[0];if(q){q.off=true;for(let k=0;k<3;k++)spray(q.x,1.6+k*.6,q.y,C.glass,low()?2:6,3.8,{s:.26});}clank(1.7);noise(.16,.5,5200,1400);shake(.3);});
   /* 원이 닫히고 배달이 끝난다: 그릇이 한가운데로 건네진다 */on1(1.75,()=>{Q.S.litTo=1;const q=of(things,'soup')[0];if(q)glide(q,1.15,0,()=>{const[a,b]=around(0,.7);return[a,.3,b,1.1];},o=>{glint(o.x,.5,o.y,7,.24);chime(8,1);thump(.5);o.s=.95;});});on1(2.5,()=>{this.lit=true;chime(6,.7);});on1(3.15,()=>{Q.S.goTo=1;});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 다섯. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 꿰맨 식탁보: 해진 천 조각을 실로 이어 붙였다. 붉은 땀이 가운데로 당겨진다(uLit). uGo = 땀이 풀리고 열린 문으로 따뜻한 빛이 든다 */
 patchwork:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4);vec2 w=q*.62+vec2(fb(p*.7)-.5,fb(p*.7+9.)-.5)*.5;w.x+=.5*mod(floor(w.y),2.);vec2 id=floor(w),f=fract(w)-.5;float h=h1(id),e=.5-max(abs(f.x),abs(f.y)),wv=.5+.25*(sin(q.x*46.)+sin(q.y*46.));vec3 c=h<.34?vec3(.33,.27,.27):h<.67?vec3(.25,.2,.235):vec3(.4,.35,.32);c*=.72+.3*n+.12*wv;c=mix(c,vec3(.3,.07,.09),smoothstep(.6,.7,fb(p*1.7+4.))*.5);vec4 o=vec4(c,in1*.88);o=over(o,vec3(.05,.035,.045),smoothstep(.05,.0,e)*in1*.9);
 float al=abs(f.x)>abs(f.y)?f.y:f.x,st=smoothstep(.2,.12,abs(fract(al*7.)-.5))*smoothstep(.13,.1,e)*smoothstep(.0,.03,e),pull=.5+.5*sin(d*2.4+uT*3.);o=over(o,mix(vec3(.72,.66,.62),vec3(.95,.22,.24),uLit*(.55+.45*pull)),st*in1*(1.-uGo*.75)*.9);o=over(o,vec3(.86,.8,.74),smoothstep(.05,.02,abs(d-2.5-.13*abs(sin(a*12.))))*in1*.5);if(uGo>0.){float b=smoothstep(1.3+.16*(5.-q.y),.2,abs(q.x));o=over(o,vec3(1.,.84,.6),(b*.3+smoothstep(5.6,.6,d)*.13)*uGo*in1);}return o;}`,
 /* 밤의 복도: 젖은 타일에 형광등이 비친다. 불이 꺼질수록 가장자리부터 어두워지고 분필 가루가 글씨처럼 번진다(uLit). uGo = 불빛이 고르게 돌아온다 */
 nightschool:`float wr0(vec2 s){return fb(vec2(s.x*.9,floor(s.y)*7.));}
vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3);vec2 g=q*.72,id=floor(g),f=.5-abs(fract(g)-.5);float ck=mod(id.x+id.y,2.);vec3 c=mix(vec3(.15,.2,.2),vec3(.235,.29,.275),ck*.6+h1(id)*.4);c*=.75+.4*n;vec4 o=vec4(c,in1*.88);o=over(o,vec3(.05,.07,.075),smoothstep(.03,.008,min(f.x,f.y))*in1*.85);
 float wet=smoothstep(.45,.62,fb(p*.75+3.)),L=0.;for(int i=0;i<4;i++){float x=-2.7+1.8*float(i),on=float(i)<3.5-uLit*4.+uGo*4.?1.:.08;L+=on*smoothstep(.34,.08,abs(q.x-x+.12*sin(q.y*5.+uT*1.3)*wet))*(.45+.55*wet)*smoothstep(4.6,1.,abs(q.y));}o=over(o,vec3(.82,1.,.93),L*in1*.34);o=over(o,vec3(.01,.016,.02),smoothstep(5.6-3.2*uLit,7.4-3.*uLit,d+n)*in1*.55*(1.-uGo));
 vec2 s=vec2(q.x*2.1,q.y*1.25);float ln=fract(s.y)-.5,wr=fb(vec2(s.x*3.4+floor(s.y)*17.,floor(s.y)*3.))-.5+.16*sin(s.x*11.+4.*wr0(s)),ch=smoothstep(.075,.02,abs(ln-wr*.9))*step(.36,h1(vec2(floor(s.x*.8),floor(s.y))))*step(.12,abs(fract(s.x*.8)-.5));o=over(o,vec3(.88,.95,.88),ch*in1*smoothstep(uLit*7.+.6,uLit*7.-1.2,d)*(1.-uDie)*.42);if(uGo>0.)o=over(o,vec3(.94,1.,.93),smoothstep(5.6,.6,d)*uGo*in1*.13);return o;}`,
 /* 되감기는 시험장: 흰 편과 검은 편으로 갈린 바닥이 거꾸로 돈다. 붉은 눈금이 시계처럼 되돌아간다(uLit). uGo = 고리에 금이 가고 두 편이 한 빛으로 섞인다 */
 rewind:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.4),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2),r=a-uT*.13*(1.-uDie),yy=sin(r+d*.5),W=smoothstep(-.03,.03,yy);vec3 k=vec3(.12,.11,.145)*(.7+.7*n),w=vec3(.56,.55,.57)*(.66+.42*n);vec3 c=mix(k,w,W);c=mix(c,vec3(.25,.245,.265)*(.7+.6*n),uGo*.8);vec4 o=vec4(c,in1*.88);o=over(o,vec3(.03,.03,.04),smoothstep(.07,.02,abs(yy)*d*.6)*in1*(1.-uGo)*.7);
 float tr=smoothstep(.34,.28,abs(d-3.5)),tk=smoothstep(.16,.1,abs(fract((a-uT*.42)*30./6.2832)-.5)),big=smoothstep(.07,.04,abs(fract((a-uT*.42)*6./6.2832)-.5));o=over(o,vec3(.035,.032,.045),tr*in1*.92);o=over(o,vec3(.62,.62,.7),smoothstep(.03,.01,abs(abs(d-3.5)-.31))*in1*.9);o=over(o,mix(vec3(.6,.6,.68),vec3(.98,.26,.24),uLit),max(tk*smoothstep(.2,.14,abs(d-3.5)),big*tr)*in1*(.4+.6*uLit)*(1.-uDie*.6));o=over(o,vec3(.95,.24,.22),smoothstep(.06,.02,abs(d-1.7))*in1*uLit*(1.-uDie)*.6);
 if(uGo>0.){float cr=abs(fb(vec2(a*2.2,d*1.6))-.5);o=over(o,vec3(1.,.95,.88),smoothstep(.05,.0,cr)*tr*uGo*in1*.8);o=over(o,vec3(1.,.95,.88),smoothstep(5.6,.6,d)*uGo*in1*.12);}return o;}`,
 /* 13층 회장실: 검은 대리석과 금줄. 빨린 힘이 가운데로 흘러든다(uLit). uGo = 가운데가 꺼져 층층의 어둠이 내려다보인다 */
 shaft:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.1),m=abs(fb(p*2.1+n*2.)-.5),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec3 c=mix(vec3(.06,.06,.08),vec3(.17,.165,.2),n);c=mix(c,vec3(.46,.44,.5),smoothstep(.028,.0,m)*.6);vec4 o=vec4(c,in1*.9);vec2 g=vec2(abs(q.x)+abs(q.y),abs(q.x)-abs(q.y));float dm=abs(fract(g.x*.42)-.5)/.42;o=over(o,vec3(.8,.62,.34),smoothstep(.035,.012,dm)*in1*.55);o=over(o,vec3(.8,.62,.34),smoothstep(.04,.015,abs(d-4.3))*in1*.8);
 float v=abs(fb(vec2(a*3.,d*.55+uT*.5))-.5);o=over(o,vec3(.42,.92,1.),smoothstep(.05,.0,v)*smoothstep(.6,1.6,d)*in1*uLit*(1.-uGo)*.8);o=over(o,vec3(.42,.92,1.),smoothstep(1.5,.2,d)*in1*uLit*(1.-uGo)*.22);
 if(uGo>0.){float R=uGo*3.5+(fb(vec2(a*2.,2.))-.5)*1.5*uGo+.14*sin(a*13.),h=smoothstep(R+.06,R-.06,d);float z=R/max(d,.12)+uT*.5,fl=smoothstep(.16,.02,abs(fract(z*1.2)-.5)*.6);vec3 s=mix(vec3(.012,.013,.022),vec3(.13,.16,.23),fl*smoothstep(.1,R,d));o=over(o,s,h*in1*.97);o=over(o,vec3(.72,.72,.8),smoothstep(.13,.02,abs(d-R-.05))*in1*.85);float ck=abs(fb(vec2(a*4.,d*.8+5.))-.5);o=over(o,vec3(.01,.01,.016),smoothstep(.05,.0,ck)*smoothstep(R+2.4,R,d)*in1*.9);}return o;}`,
 /* 16층의 빈 공간: 비에 젖은 콘크리트 위로 따뜻한 원이 배달이 이어진 만큼 자란다(uLit 1 이면 닫힌다). uGo = 원 안이 환해진다 */
 circle:`vec4 scene(vec2 p,float d,float a){float n=fb(p*1.3),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.3),wet=smoothstep(.46,.62,fb(p*.8+6.));vec3 c=mix(vec3(.13,.13,.15),vec3(.25,.245,.265),n*.7+fb(p*9.)*.3);c=mix(c,vec3(.09,.1,.13),wet*.7);vec4 o=vec4(c,in1*.88);vec2 g=floor(p*1.4);float t=fract(uT*.7+h1(g)),rr=length(fract(p*1.4)-.5)*1.5;o=over(o,vec3(.62,.72,.85),smoothstep(.05,.0,abs(rr-t*.7))*(1.-t)*wet*in1*.5);
 float rd=abs(fb(vec2(a*2.6,d*.7-uT*.1))-.5);o=over(o,vec3(.8,.12,.14),smoothstep(.035,.0,rd)*smoothstep(2.9,4.4,d)*in1*(1.-uDie)*.6);float s=abs(a)/3.14159,on=smoothstep(uLit+.01,uLit-.01,s),R=2.75,b=abs(d-R),hd=smoothstep(.05,.0,abs(s-uLit))*(1.-step(.99,uLit));o=over(o,vec3(.05,.035,.03),smoothstep(.3,.2,b)*in1*.5);o=over(o,vec3(.42,.33,.26),smoothstep(.05,.02,b)*in1*.6);o=over(o,vec3(1.,.72,.34),smoothstep(.75,.0,b)*on*in1*.34);o=over(o,vec3(1.,.9,.62),smoothstep(.12,.05,b)*on*in1*(.8+.2*sin(uT*3.+s*20.)));o=over(o,vec3(1.,.96,.84),smoothstep(.3,.0,b)*hd*in1);
 if(uGo>0.)o=over(o,vec3(1.,.82,.52),smoothstep(R+.2,.2,d)*uGo*in1*.3);return o;}`};
const P='sz115-',SCENES={
 'S01-5':['s01',{name:'얼굴을 돌려받는 식탁',K:{thread:0,tongue:1,beam:2,smoke:3},C:{pot:0,lap:1,numb:2,cry:3,rage:4,cab:5,form:6,open:7,shut:8,spark:9,petal:10,apron:11},tint:[.055,.036,.044],ground:'patchwork',dead:5.8,tall:1.1,far:.87},[1,.62,.5]],
 'S02-8':['s02',{name:'먼저 돌아갔다는 문장',K:{chalk:0,neon:1,beam:2,smoke:3},C:{board:0,speaker:1,tube:2,dim:3,clock:4,midnight:5,student:6,console:7,keys:8,spark:9,dust:10,grit:11},tint:[.034,.046,.05],ground:'nightschool',dead:5.8,tall:1,far:.87},[.8,1,.9]],
 'S03-7':['s03',{name:'되감기는 시험장',K:{wire:0,coil:1,beam:2,smoke:3},C:{puppetB:0,puppetA:1,fallen:2,crowd:3,seats:4,drape:5,heap:6,gear:7,screen:8,spark:9,plaster:10,bit:11},tint:[.044,.04,.05],ground:'rewind',dead:5.8,tall:1,far:.87},[1,.5,.44]],
 'S04-11':['s04a',{name:'열세 번째 층',K:{power:0,red:1,beam:2,smoke:3},C:{full:0,half:1,empty:2,wedding:3,model:4,cabinet:5,desk:6,slab:7,fist:8,spark:9,glass:10,grit:11},tint:[.032,.038,.055],ground:'shaft',dead:5.4,tall:1,far:.88},[.6,.92,1]],
 'S04-14':['s04b',{name:'아무도 앉지 않은 원',K:{line:0,warm:1,beam:2,smoke:3},C:{chairA:0,chairB:1,chairC:2,mirror:3,bag:4,soup:5,lamp:6,lift:7,coat:8,spark:9,drop:10,glass:11},tint:[.045,.036,.042],ground:'circle',dead:5.6,tall:1,far:.88},[1,.78,.46]]};
for(const k of Object.keys(SCENES)){const[f,D,wave]=SCENES[k];Object.assign(D,{id:'',seat:{x:15.5,y:15.5},src:'assets/r2966/'+f+'.webp'});F.add(P+k,D,ACTS[P+k],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2966__=Object.freeze({revision:'R2966',zones:Object.keys(SCENES).map(k=>P+k),kit:Object.freeze({glide,find,live,page})});
})();
