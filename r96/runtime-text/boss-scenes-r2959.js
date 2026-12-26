/* R2959 4부 보스 넷의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956 것을 쓰고 방만 더한다.
 *  고블린 두목: 피리 소리가 고리로 번지면 천막 뒤에서 늑대가 걸어 나온다. 소리를 끊으면 늑대는 등을 돌려 숲으로 가고, 난민들 앞에서 장미 인장이 울려 공간이 갈라진다
 *  타락천사 기사: 성벽 위에서 겨루다 형상이 여섯으로 갈라진다. 여섯 줄기의 검격이 한 번에 지나가고 검은 바다가 차오른다
 *  꼭두각시 실안개: 젖은 한지 같은 주민이 보이지 않는 손의 실에 끌려온다. 실만 끊으면 주민은 베이지 않고 주저앉고, 창호문에 불이 든다
 *  불면귀: 앉은 주민들에게서 검은 안개가 모이고 눈이 하나씩 뜬다. 핵이 깨지면 눈이 감기고 모든 시계가 한순간에 멎고 검은 모래와 명령문이 쏟아진다
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2959/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit;if(!F?.add||!F.kit||!U)return;const Q=F.kit,{row,leave}=U,{V,clamp,mix,rnd,TAU,strands,things,strand,kick,pluck,cut,thing,spray,fall,free,around,seat,of,on1,foot,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];};
/* 앞은 낮고 뒤는 높게 기운 고리의 한 토막 */
const hoop=(x,y,r,b,d,lo,hi)=>{const q=4/3*Math.tan(d/4)*r,P=u=>{const c=.5-.5*Math.cos(u-Math.PI*.25);return[x+Math.cos(u)*r,mix(lo,hi,c*c),y+Math.sin(u)*r];},a=P(b),z=P(b+d),m=P(b+d*.34),n=P(b+d*.66);return[a,[a[0]-Math.sin(b)*q,m[1],a[2]+Math.cos(b)*q],[z[0]+Math.sin(b+d)*q,n[1],z[2]-Math.cos(b+d)*q],z];};
const near=(k,r)=>1-Math.exp(-k*r),wares=(L,tint)=>L.forEach(([a,cell,s,r=5,flip=a>0],i)=>{const[x,y]=free(a,r);thing({x,y,cell,s,base:true,rise:1,flip,tint,front:0,kind:'ware',i});});
const glint=(x,h,y,n,s=.2)=>spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6});
/* 화면에서 본 오른쪽: 시트의 짐승과 사람은 모두 오른쪽을 본다 */
const right=(x,y)=>x-y>0?1:-1;

const ACTS={
 /* 고블린 두목: 피리 소리와 늑대 */
 last305:{
  posts:[-.72,.72,-1.28,1.28,-1.84,1.84,-.26,.26],
  /* 소리는 두목에게서 번져 나가며 엷어진다 */
  ripple(k){const e=Q.S.e,t=(this.beat*.42+k/3)%1,r=1.15+t*2.1;return[hoop(e.x,e.y,r,this.beat*.35+k*2.1,TAU/2.7,.35+t*.2,2.3+t*.5),t];},
  tune(k,o={}){return strand({p:this.ripple(k)[0],row:Q.S.D.K.tune,w:.34,rep:.24,flow:.9,sway:0,speed:4,add:.35,kind:'tune',i:k,...o});},
  wolf(i,o={}){const b=this.posts[i],r=o.r??7.2,[x,y]=around(b,r),q=thing({x,y,cell:Q.S.D.C.walkA,s:2,base:true,rise:1,in:.35,front:Math.abs(b)<1.5?0:null,kind:'wolf',i,...o});if(!q)return q;q.R=r;q.at=b;
   q.move=(v,dt)=>{if(!Q.S)return;const w=this.beat*.55+i*1.9,a=b+Math.sin(w)*.2,g=v.gone?8.4:this.ring+(i%3)*.22;v.R+=clamp(g-v.R,-dt*2.6,dt*(v.gone?2.5:1.6));const p=around(v.gone?v.at:a,v.R),dx=(p[0]-v.x)-(p[1]-v.y),far=Math.hypot(p[0]-v.x,p[1]-v.y);if(!v.gone)v.at=a;if(Math.abs(dx)>1e-4&&far>dt*.12)v.flip=dx<0?-1:1;v.x=p[0];v.y=p[1];v.step=(v.step||i*.5)+Math.max(far*2.6,dt*.9);v.cell=v.step%1<.5?Q.S.D.C.walkA:Q.S.D.C.walkB;v.h=Math.abs(Math.sin(v.step*TAU))*.05;};return q;},
  fence(i,o={}){const[x,y]=around([-.5,.5,0][i],5.6);return thing({x,y,cell:Q.S.D.C.palisade,s:2.5,base:true,rise:0,riseTo:1,speed:2.6,front:0,flip:i===1,tint:[.8,.76,.66],kind:'fence',i,...o});},
  set(){this.beat=0;this.ring=4.9;const{C}=Q.S.D;wares([[-1.02,C.tent,3.1,5.6],[1.02,C.tent,2.8,5.6],[-1.62,C.banner,2.4,5.3],[1.62,C.banner,2.2,5.3],[2.35,C.throne,1.9,5]],[.84,.82,.74]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'tune')){const[p,t]=this.ripple(s.i);lay(s,p);s.a=.85*clamp(t*6)*clamp((1-t)*2.6);}Q.S.litTo=Q.S.mode==='dead'&&Q.S.t>.5?0:1;},
  ready(){this.ring=4.9-.5*Q.S.stage;for(let i=0;i<4+2*Q.S.stage;i++)this.wolf(i,{r:this.ring});for(let k=0;k<3;k++)this.tune(k,{grow:1});for(let i=0;i<Math.min(3,Q.S.stage*2);i++)this.fence(i,{rise:1});Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;Q.S.litTo=1;/* 소리가 먼저, 짐승은 그다음 */[0,3,5,2].forEach((n,k)=>on1(.15+k*.3,()=>{chime(n,.9);noise(.04,.45,1500,900,'bandpass');}));for(let k=0;k<3;k++)on1(.3+k*.3,()=>this.tune(k));for(let i=0;i<4;i++)on1(.6+i*.2,()=>{const q=this.wolf(i);if(q)spray(q.x,.25,q.y,Q.S.D.C.leaf,4,2,{leaf:true,s:.26});});on1(sn-.4,()=>rumble(.7,.8));},
  howl(){for(const s of of(strands,'tune')){s.w=.46;kick(s,0,3,0);}[4,7,5].forEach((n,k)=>on1(Q.S.t+k*.13,()=>chime(n,1)));noise(.12,.7,500,1100,'bandpass');},
  snap(){const e=Q.S.e;this.howl();glint(e.x,1.5,e.y,12,.24);spray(e.x,.3,e.y,Q.S.D.C.leaf,10,4.4,{leaf:true,s:.3});for(const s of of(strands,'tune'))s.w=.34;},
  turn(n){const e=Q.S.e;this.howl();this.ring=4.9-.5*n;/* 소리가 달라지면 늑대가 늘고 원이 좁아진다 */for(let i=2+2*n;i<4+2*n;i++)on1(.35+(i-2-2*n)*.25,()=>{const q=this.wolf(i);if(q)spray(q.x,.25,q.y,Q.S.D.C.leaf,5,2.4,{leaf:true,s:.28});});(n===1?[0,1]:[2]).forEach((i,k)=>on1(.4+k*.16,()=>{const q=this.fence(i);if(q)spray(q.x,.2,q.y,Q.S.D.C.leaf,5,3,{leaf:true,s:.26});clank(.6);thump(.6);}));for(const s of of(strands,'tune'))s.flow=.9+n*.35;glint(e.x,1.5,e.y,8);rumble(.8,1);},
  dead(){const{C,K}=Q.S.D,c=seat();
   /* 입술에서 피리가 떨어지면 소리부터 끊긴다 */row(strands,'tune').forEach((s,n)=>on1(.35+n*.16,()=>{cut(s,.5,.3);chime(6-n*2,.8);}));
   /* 부르는 소리가 없으니 짐승은 돌아간다 */[7,6,0,1,2,3,4,5].forEach((k,n)=>on1(.95+n*.17,()=>{const q=row(things,'wolf').find(v=>v.i===k);if(!q)return;q.gone=true;leave(q,1.35);q.out=.55;spray(q.x,.2,q.y,C.leaf,2,1.6,{leaf:true,s:.24});}));
   on1(1.2,()=>{Q.S.dieTo=1;});row(things,'fence').forEach((q,n)=>on1(1.3+n*.2,()=>{q.riseTo=0;q.speed=1.3;leave(q,1);q.out=.4;clank(.4);}));
   /* 울타리 뒤에 숨어 있던 두 부족의 난민 */[-.62,.62,.05].forEach((a,i)=>on1(1.9+i*.28,()=>{const[x,y]=around(a,5.3),to=around(a*1.1,3.6);const q=thing({x,y,cell:C.kin,s:1.5+(i%2)*.16,base:true,rise:1,in:.5,front:0,flip:a>0,tint:[1.05,1,.92],kind:'kin',i,move:(v,dt)=>{const d=Math.hypot(to[0]-v.x,to[1]-v.y);if(d<.06){v.h=0;return;}const k=Math.min(1,1.5*dt/d);v.x+=(to[0]-v.x)*k;v.y+=(to[1]-v.y)*k;v.h=Math.abs(Math.sin(v.age*7+i))*.06;}});if(q)foot(to[0],to[1],{w:.4,a:.4,wait:.7});}));
   /* 장미 인장이 울리고, 그 소리에 공간이 갈라진다 */on1(2.35,()=>{Q.S.goTo=1;thing({x:c.x,y:c.y,h:.35,cell:C.rose,s:1.15,in:.4,add:.15,kind:'rose',move:(v,dt)=>{v.h+=(1.75-v.h)*near(dt,2.2);v.rot=Math.sin(v.age*1.6)*.12;v.s=1.15+Math.sin(v.age*9)*.05*clamp(v.age);}});chime(8);rumble(.9,2);});
   for(let k=0;k<3;k++)on1(2.95+k*.22,()=>{const s=k-1,x=c.x+s*.42,y=c.y-s*.42;strand({p:[V(x,.05,y),V(x-s*.2-.35,1.4,y+s*.2+.35),V(x+s*.3+.35,2.9,y-s*.3-.35),V(c.x-.1*s,4.5-Math.abs(s)*.5,c.y+.1*s)],row:K.rift,w:.2,w1:.05,rep:.4,flow:1.2,speed:2.4,sway:.02,add:.4,kind:'rift',i:k});chime(3+k*2,.9);shake(.16);glint(x,1.4,y,4);});}},

 /* 타락천사 기사: 여섯으로 갈라지는 형상과 검은 바다. 이야기에서는 열두 초를 넘기지 못한다(R75) */
 last301:{
  SPLIT:2,
  /* 여섯이 에워싸는 가운데: 겨룰 때는 기사, 이야기대로 질 때는 영웅 */lost(){return Q.S.room?.r75Falling===true&&!window.__STORYWORLD_BOSS_ROOMS_R3080__?.kind();},mid(){return this.lost()&&Q.hero()||Q.S.e;},
  /* 질 때는 화면 안쪽 반원에서 다가서고, 벤 뒤에는 영웅을 지나쳐 선다 */
  place(i){if(this.lost()){const e=this.mid(),b=-Math.PI*.75+(i-2.5)*.62,r=this.past?.has(i)?-1.25:2.7;return[e.x+Math.cos(b)*r,e.y+Math.sin(b)*r,b];}const e=this.mid(),b=i/6*TAU+Math.PI*.25+.52+this.beat*.1;return[e.x+Math.cos(b)*this.wide,e.y+Math.sin(b)*this.wide,b];},
  form(i,o={}){const e=Q.S.e,{C}=Q.S.D,q=thing({x:e.x,y:e.y,cell:[C.form,C.lunge,C.raise][i%3],s:2.75,base:true,rise:1,in:.3,a:.6,tint:[.86,.82,1.12],kind:'form',i,...o});if(q)q.move=(v,dt)=>{if(!Q.S)return;const p=this.place(i),k=near(dt,this.past?.has(i)?20:4.5);v.x+=(p[0]-v.x)*k;v.y+=(p[1]-v.y)*k;const c=this.mid();v.flip=-right(p[0]-c.x,p[1]-c.y);/* 앞을 가리는 형상은 옅게 */const f=clamp((p[0]+p[1]-c.x-c.y)/3);v.a+=((this.lost()?.92:mix(.62,.26,f))-v.a)*near(dt,5);v.h=.05+Math.sin(this.beat*1.7+i*1.1)*.05;};return q;},
  split(){if(this.six)return;this.six=true;const e=Q.S.e;for(let i=0;i<6;i++)on1(Q.S.t+i*.07,()=>{this.form(i);whoosh(1);});for(let i=0;i<6;i++)spray(e.x,1.4,e.y,Q.S.D.C.feather,2,4.4,{leaf:true,s:.42});clank(1);noise(.16,.7,1800,260);shake(.3);},
  /* 성벽 너머에서 넘실거리는 바다 */
  swell(k){const L=[-1.35,1.35].map(a=>around(a,5.9+k*.3)),m=[-.5,.5].map((a,j)=>[...around(a,6.6+k*.3),Math.sin(this.beat*1.1+k*2+j*1.7)*.22]),h=this.tide+.45*k;return[V(L[0][0],h*.6,L[0][1]),V(m[0][0],h+m[0][2],m[0][1]),V(m[1][0],h+m[1][2],m[1][1]),V(L[1][0],h*.6,L[1][1])];},
  sea(k,o={}){return strand({p:this.swell(k),row:Q.S.D.K.brine,w:.75,rep:.13,flow:.22+k*.1,sway:0,speed:1.6,front:0,kind:'sea',i:k,...o});},
  slash(i,o={}){const c=this.mid(),[x,y]=this.place(i),big=this.lost()?{w:.62,add:.55,speed:6}:{},X=c.x-(x-c.x)*.7,Y=c.y-(y-c.y)*.7;return strand({p:[V(x,1.2,y),V(mix(x,X,.33),1.5,mix(y,Y,.33)),V(mix(x,X,.67),1.2,mix(y,Y,.67)),V(X,.7,Y)],row:Q.S.D.K.slash,w:.34,rep:.0001,sway:0,speed:7,life:.55,kind:'slash',i,...big,...o});},
  set(){this.beat=0;this.six=false;this.past=new Set();this.wide=3.1;this.tide=.35;const{C}=Q.S.D;wares([[-.78,C.statue,3],[.78,C.gargoyle,2.5,5,false],[-1.4,C.ballista,2.5,5.2,true],[1.45,C.merlon,2.3,5.2,false],[-1.95,C.banner,2.7,5.2],[2.05,C.banner,2.6,5.2]],[.8,.82,.94]);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'sea'))lay(s,this.swell(s.i));if(Q.S.mode==='fight'&&!this.six&&Q.S.t>this.SPLIT)this.split();if(Q.S.mode!=='dead'&&Q.S.mode!=='sleep'&&(this.shed=(this.shed||0)-dt)<0){this.shed=low()?1.6:.7;fall(Q.S.D.C.feather,1,{s:.4,over:.2});}},
  ready(){this.tide=.35+.4*Q.S.stage;for(let k=0;k<3;k++)this.sea(k,{grow:1});if(Q.S.stage>0){this.six=true;for(let i=0;i<6;i++)this.form(i);}Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;rumble(1.1,2.6);for(let k=0;k<3;k++)on1(.1+k*.25,()=>{this.sea(k);noise(.1,1.2,900,200);});fall(Q.S.D.C.feather,9,{s:.5,over:sn*.6});for(let k=0;k<3;k++)on1(.9+k*.3,()=>{const[x,y]=around(rnd(.8,-.8),4);spray(x,.3,y,Q.S.D.C.stone,3,3.4,{s:.3});thump(.5);});},
  snap(){const e=Q.S.e;spray(e.x,.3,e.y,Q.S.D.C.stone,12,5.6,{s:.32});spray(e.x,1.6,e.y,Q.S.D.C.feather,low()?5:11,5,{leaf:true,s:.46});glint(e.x,1.4,e.y,10,.24);clank(1.3);},
  turn(n){const e=Q.S.e;if(!this.six)this.split();this.tide=.35+.4*n;this.wide=3.1-n*.15;for(let i=0;i<6;i++)on1(.7+i*.05,()=>{this.slash(i,{kind:'cutline'});clank(.6);});for(const s of of(strands,'sea'))kick(s,0,4,0);glint(e.x,1.5,e.y,8);rumble(1.2,1.2);},
  dead(){const{C}=Q.S.D;/* 사용자가 만든 추락 영상을 아직 안 봤으면 검격 뒤 바로 그 영상으로 넘긴다 */const film=window.__STORYWORLD_HWANDO_FALL_VIDEO_R617__?.inspect?.()?.prefs;if(this.lost()&&film?.on&&!film.seen?.includes('fall'))Q.S.cut=2.3;if(!of(things,'form').length)for(let i=0;i<6;i++)this.form(i);
   /* 한쪽을 흘려내는 사이 나머지 다섯이 함께 지나간다 */for(let i=0;i<6;i++)on1(.75+i*(this.lost()?.12:.07),()=>{this.slash(i);if(this.lost()){this.past.add(i);const q=row(things,'form').find(v=>v.i===i);if(q){q.cell=C.lunge;q.tint=[1.2,1.15,1.4];}const h=this.mid();spray(h.x,1.2,h.y,C.spark,low()?2:4,4,{s:.24,add:.6});}clank(.9);whoosh(1);shake(.22);});on1(1.1,()=>{Q.S.flash=.6;});
   [0,3,1,4,2,5].forEach((k,n)=>on1(1.5+n*.24,()=>{const q=row(things,'form').find(v=>v.i===k);if(!q)return;q.move=null;q.vh=.35;leave(q,.75);q.out=.7;spray(q.x,1.3,q.y,C.feather,low()?2:4,2.4,{leaf:true,s:.4});chime(6-n,.6);}));
   on1(1.6,()=>{Q.S.dieTo=1;this.tide=1.5;});/* 발밑이 무너지고 바다가 받는다 */on1(2.4,()=>{Q.S.goTo=1;rumble(1.5,2.2);noise(.25,1.8,1400,160);for(const s of of(strands,'sea')){s.w=1;kick(s,0,5,0);}const c=seat();for(let k=0;k<4;k++)spray(c.x+rnd(2,-2),.2,c.y+rnd(2,-2),C.drop,low()?3:6,5,{s:.26});});}},

 /* 꼭두각시 실안개: 끌려오는 주민과 끊어지는 실 */
 last302:{
  posts:[-.6,.6,-1.2,1.2,-1.8,1.8],
  /* 뚝뚝 끊기는 움직임: 실이 당길 때만 움직인다 */
  jerk(i){const t=this.beat*1.35+i*.37,f=t%1;return[Math.floor(t),clamp(f*7)];},
  at(i){const[n,k]=this.jerk(i),h=j=>Math.sin((j+i*5.3)*2.17)*.5,o=mix(h(n-1),h(n),k),[x,y]=around(this.posts[i]+o*.16,this.reach+o*.35);return[x,y,this.slack?0:.12+.2*Math.abs(o),n];},
  puppet(i,o={}){const p=this.at(i),q=thing({x:p[0],y:p[1],cell:Q.S.D.C.limp,s:2.3,base:true,rise:0,riseTo:1,speed:3,front:Math.abs(this.posts[i])<1.5?0:null,kind:'puppet',i,...o});if(!q)return q;q.sag=0;
   q.move=(v,dt)=>{if(!Q.S)return;if(!v.loose){const w=this.at(i),k=near(dt,16);v.x+=(w[0]-v.x)*k;v.y+=(w[1]-v.y)*k;v.h+=(w[2]-v.h)*k;v.cell=[Q.S.D.C.limp,Q.S.D.C.elbow,Q.S.D.C.reach][(w[3]+i)%3];v.flip=-right(v.x-Q.S.e.x,v.y-Q.S.e.y);v.rot=Math.sin((w[3]+i)*2.6)*.1;/* 종잇장처럼 납작해지는 순간 */v.flat=1-.06*Math.abs(Math.sin(w[3]*1.7+i));}
    else{v.sag+=(1-v.sag)*near(dt,4);v.cell=Q.S.D.C.limp;v.flat=1-.26*v.sag;v.rot*=1-near(dt,5);v.h=-(1-v.flat)*.5*v.s;}};return q;},
  /* 두목의 머리 위 한 점에서 주민의 두 어깨로 */
  cord(i){const e=Q.S.e,q=row(things,'puppet').find(v=>v.i===i>>1),s=i%2?1:-1;if(!q)return null;const hx=q.x+s*.2,hy=q.y-s*.2,hh=q.h+1.45+(q.cell===Q.S.D.C.elbow&&s>0?.25:0),t=[e.x+s*.25,5.6,e.y-s*.25];return[V(t[0],t[1],t[2]),V(mix(t[0],hx,.35),5.3,mix(t[2],hy,.35)),V(mix(t[0],hx,.8),4.1,mix(t[2],hy,.8)),V(hx,hh,hy)];},
  tie(i,o={}){const p=this.cord(i);return p&&strand({p,row:Q.S.D.K.thread,w:.055,rep:1.1,sway:0,speed:3.4,kind:'string',i,...o});},
  mist(k){const a=k*1.5-1.5+Math.sin(this.beat*.3+k)*.12;return[...[-.5,-.15,.2,.5].map((d,j)=>{const[x,y]=around(a+d,4.7-(j%3?0:.3));return V(x,.35+Math.sin(this.beat*.8+k+j)*.12,y);})];},
  charm(k){return[[-1.55,2.1],[-.55,1.7],[.55,1.7],[1.55,2.1]].map(([a,h],j)=>{const[x,y]=around(a,5.2+k*.4);return V(x,h+k*.55-(j%3?.35:0)+Math.sin(this.beat*1.4+j)*.04,y);});},
  set(){this.beat=0;this.reach=4.5;this.slack=false;const{C}=Q.S.D,[x,y]=around(0,5.2);thing({x,y,cell:C.door,s:3.1,base:true,rise:1,front:0,tint:[.6,.58,.64],kind:'door'});wares([[-.95,C.totem,2.7,5.5],[.98,C.lantern,2.5,5.5],[-2.3,C.well,2,5],[2.3,C.totem,2.3,5.2]],[.74,.76,.84]);for(let k=0;k<3;k++)strand({p:this.mist(k),row:Q.S.D.K.fog,w:.9,rep:.14,flow:.12,grow:1,a:.5,sway:.03,kind:'mist',i:k});Q.S.want=2.4;Q.S.open=2.4;Q.S.lit=Q.S.litTo=.35;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'mist'))lay(s,this.mist(s.i));for(const s of of(strands,'charm'))lay(s,this.charm(s.i));for(const s of of(strands,'string')){const p=this.cord(s.i);if(p)lay(s,p);}},
  ready(){this.reach=4.5-.35*Q.S.stage;for(let i=0;i<4+Q.S.stage;i++){this.puppet(i,{rise:1});this.tie(i*2,{grow:1});this.tie(i*2+1,{grow:1});}for(let k=0;k<Q.S.stage;k++)this.charmed(k,{grow:1});Q.S.want=6.8;},
  charmed(k,o={}){return strand({p:this.charm(k),row:Q.S.D.K.charm,w:.42,rep:.2,sway:.01,speed:1.8,front:0,kind:'charm',i:k,...o});},
  call(i,t){on1(t,()=>{const q=this.puppet(i);if(q)spray(q.x,.3,q.y,Q.S.D.C.scrap,3,2.2,{leaf:true,s:.24});this.tie(i*2);this.tie(i*2+1);pluck(strands[strands.length-1],.1);chime(8-i%4,.5);});},
  intro(sn){Q.S.want=6.8;/* 문살 너머에서 실 켕기는 소리 */for(let k=0;k<5;k++)on1(.1+k*.27,()=>{noise(.05,.12,3800,2600,'highpass');chime(7+k%2,.3);});for(let i=0;i<4;i++)this.call(i,.5+i*.24);on1(sn-.3,()=>rumble(.7,.9));},
  yank(){for(const s of of(strands,'string'))pluck(s,.13);this.beat+=.5;for(const q of of(things,'puppet'))spray(q.x,1,q.y,Q.S.D.C.scrap,1,2,{leaf:true,s:.2});noise(.1,.2,4200,2400,'highpass');},
  snap(){const e=Q.S.e;this.yank();glint(e.x,2,e.y,10,.22);spray(e.x,1.2,e.y,Q.S.D.C.scrap,low()?5:10,4.6,{leaf:true,s:.32});clank(.6);},
  turn(n){const e=Q.S.e;this.yank();this.reach=4.5-.35*n;this.call(3+n,.4);on1(.6,()=>{this.charmed(n-1);noise(.08,.5,900,2200,'bandpass');});for(const q of of(things,'door'))q.rot=.02;on1(1,()=>{for(const q of of(things,'door'))q.rot=0;});glint(e.x,1.8,e.y,8);rumble(.9,1.1);},
  dead(){const{C}=Q.S.D,[dx,dy]=around(0,4.9);
   /* 살아 있는 사람은 베지 않는다. 실만 하나씩 끊는다 */[0,7,1,6,2,9,3,8,4,11,5,10].forEach((k,n)=>on1(.4+n*.18,()=>{const s=row(strands,'string').find(v=>v.i===k);if(!s)return;const m=Q.bez(s.p,.72);glint(m[0],m[1],m[2],low()?1:3);cut(s,.72,.35).forEach(g=>{g.life=.8;});chime(1+n%8,.9);const w=k%2?k-1:k+1;if(!of(strands,'string').some(v=>v.i===w))for(const q of of(things,'puppet'))if(q.i===k>>1){q.loose=true;spray(q.x,.2,q.y,C.ash,2,1.4,{leaf:true,s:.2});thump(.25);}}));
   on1(1.5,()=>{Q.S.dieTo=1;for(const s of of(strands,'charm'))s.to=0;for(const s of of(strands,'mist')){s.to=0;s.speed=1;}});
   /* 창호문에 불이 들고, 신발은 모두 바깥을 향해 있다 */on1(2.7,()=>{Q.S.goTo=1;Q.S.litTo=1;for(const q of of(things,'door'))q.tint=[1.12,1.02,.86];for(const q of of(things,'ware'))if(q.cell===C.lantern)q.tint=[1.15,1.05,.95];foot(dx,dy,{w:1});chime(4);const[x,y]=around(.02,3.5);thing({x,y,h:.02,cell:C.shoes,s:1.5,base:true,rise:1,in:.6,front:0,kind:'shoes'});on1(Q.S.t+.45,()=>chime(6,.7));});}},

 /* 불면귀: 검은 안개가 모이고 눈이 뜬다 */
 last303:{
  spots:[[-.34,3.5],[.34,3.5],[-.86,3],[.86,3],[-1.36,2.35],[1.36,2.35],[-.62,4.5],[.62,4.5]],
  awake(){return[3,5,8][Q.S.stage];},
  /* 앉은 사람들에게서 흘러나와 보스에게 모인다 */
  drift(k){const e=Q.S.e,a=[-1.5,1.5,-.45,.45][k],[x,y]=around(a,4.7),w=Math.sin(this.beat*.9+k*1.8)*.5;return[V(x,.8,y),V(mix(x,e.x,.35)+w,1.7+.4*Math.sin(this.beat*.7+k),mix(y,e.y,.35)-w),V(mix(x,e.x,.72)-w*.8,1.3+.3*w,mix(y,e.y,.72)+w*.8),V(e.x+(k%2?.25:-.25),1.35,e.y-(k%2?.25:-.25))];},
  fog(k,o={}){return strand({p:this.drift(k),row:Q.S.D.K.fog,w:.5,w1:.8,rep:.2,flow:.7,sway:.02,speed:1.6,a:.85,kind:'fog',i:k,...o});},
  eye(i,o={}){const[a,h]=this.spots[i],[x,y]=around(a,4.4);const q=thing({x,y,h,cell:Q.S.D.C.shut,s:.95+(i%3)*.16,in:.4,front:0,kind:'eye',i,...o});if(!q)return q;q.lid=1;q.move=(v,dt)=>{if(!Q.S)return;const e=Q.S.e,on=!this.sleep&&i<this.awake(),p=around(a+Math.sin(this.beat*.4+i*1.3)*.05,4.4);v.x=p[0]+(e.x-seat().x)*.25;v.y=p[1]+(e.y-seat().y)*.25;v.h=h+Math.sin(this.beat*1.1+i)*.07;/* 깜빡이려다 끝내 감지 못한다 */const b=(this.beat*.37+i*.29)%1;v.lid+=((on?b<.07?.35:1:.55)-v.lid)*near(dt,18);v.flat=v.lid;v.cell=on||v.cell===Q.S.D.C.open&&v.lid>.6?Q.S.D.C.open:Q.S.D.C.shut;v.a=v.cell===Q.S.D.C.open?.95:.6;};return q;},
  ghost(i,o={}){const e=Q.S.e,q=thing({x:e.x,y:e.y,cell:Q.S.D.C.ghost,s:2.5,base:true,rise:1,in:.3,a:.3,tint:[.9,.86,1.1],kind:'ghost',i,...o});if(q)q.move=(v,dt)=>{if(!Q.S)return;const n=3+Math.ceil(Q.S.stage*1.5),t=this.beat*1.6+i*1.9,b=i/n*TAU+this.beat*.5,r=1.5+.5*Math.sin(t),x=Q.S.e.x+Math.cos(b)*r,y=Q.S.e.y+Math.sin(b)*r,k=near(dt,3.2),f=clamp((x+y-Q.S.e.x-Q.S.e.y)/2);v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.flip=right(x-v.x,y-v.y);v.cell=Math.sin(t)>.3?Q.S.D.C.reach:Q.S.D.C.ghost;v.a=mix(.46,.2,f)*(.7+.3*Math.sin(t*1.7));v.h=.08+.06*Math.sin(t);};return q;},
  clock(i,o={}){const[x,y]=around([-1.02,.02,1.02][i],5.3);return thing({x,y,cell:Q.S.D.C.clock,s:i===1?2.5:2.1,base:true,rise:1,front:0,flip:i===2,tint:[.82,.8,.94],kind:'clock',i,move:v=>{if(!this.still)v.rot=Math.sin(this.beat*2.4+i*.5)*.035;},...o});},
  core(o={}){const e=Q.S.e;return thing({x:e.x+.3,y:e.y+.3,h:1.35,cell:Q.S.D.C.core,s:.85,in:.5,add:.12,kind:'core',move:(v,dt)=>{if(!Q.S)return;const k=near(dt,9);v.x+=(Q.S.e.x+.3-v.x)*k;v.y+=(Q.S.e.y+.3-v.y)*k;v.s=.85+.08*Math.sin(this.beat*5);v.rot+=dt*.8;},...o});},
  set(){this.beat=0;this.sleep=this.still=false;const{C}=Q.S.D;[-1.5,1.5].forEach((a,i)=>{const[x,y]=free(a,4.9);thing({x,y,cell:C.sleepers,s:2.1,base:true,rise:1,flip:!!i,front:0,tint:[.62,.6,.72],kind:'sleeper',i});});wares([[-.52,C.medchest,2.3,5.6],[.55,C.tree,2.9,5.7],[-2.2,C.tree,2.3,5.2]],[.7,.68,.8]);for(let i=0;i<3;i++)this.clock(i);Q.S.want=2.4;Q.S.open=2.4;},
  tick(dt){this.beat+=dt;for(const s of of(strands,'fog'))lay(s,this.drift(s.i));Q.S.litTo=this.sleep?0:1;},
  ready(){for(let k=0;k<4;k++)this.fog(k,{grow:1});for(let i=0;i<8;i++)this.eye(i,{cell:i<this.awake()?Q.S.D.C.open:Q.S.D.C.shut});for(let i=0;i<3+Math.ceil(Q.S.stage*1.5);i++)this.ghost(i);if(Q.S.stage>1)this.core();Q.S.want=6.8;},
  intro(sn){Q.S.want=6.8;/* 한 박자 어긋난 시계 소리 */for(let k=0;k<5;k++)on1(.08+k*.31,()=>{clank(.22);on1(Q.S.t+.11,()=>clank(.14));});for(let k=0;k<4;k++)on1(.35+k*.2,()=>{this.fog(k);noise(.06,.9,420,160);});for(let i=0;i<8;i++)on1(.7+i*.09,()=>this.eye(i));for(let i=0;i<3;i++)on1(sn-.35+i*.1,()=>this.ghost(i));on1(sn-.5,()=>rumble(1,1.2));},
  snap(){const e=Q.S.e;spray(e.x,1.2,e.y,Q.S.D.C.ash,low()?6:14,4.8,{leaf:true,s:.34});glint(e.x,1.5,e.y,10,.22);for(const s of of(strands,'fog'))kick(s,0,5,0);noise(.2,.9,240,60);},
  turn(n){const e=Q.S.e;for(const q of of(things,'eye'))on1(.2+q.i*.05,()=>{if(q.i<this.awake()){glint(q.x,q.h,q.y,2);chime(8-q.i,.4);}});for(let i=3+Math.ceil((n-1)*1.5);i<3+Math.ceil(n*1.5);i++)on1(.4+i*.05,()=>this.ghost(i));for(const s of of(strands,'fog'))s.flow=.7+n*.45;/* 깊은 안개 속의 핵이 드러난다 */if(n>1)on1(.6,()=>{this.core();clank(1);});spray(e.x,1.2,e.y,Q.S.D.C.ash,8,4.4,{leaf:true,s:.3});rumble(1.1,1.2);},
  dead(){const{C,K}=Q.S.D,c=seat(),top=[c.x-1.6,c.y-1.6];
   on1(.35,()=>{for(const q of of(things,'core')){spray(q.x,q.h,q.y,C.sand,low()?5:10,4.6,{s:.26});glint(q.x,q.h,q.y,8,.26);leave(q,.12);}clank(1.4);Q.S.flash=.5;});
   /* 눈이 하나씩 감긴다 */[6,7,4,5,2,3,0,1].forEach((k,n)=>on1(.7+n*.16,()=>{const q=row(things,'eye').find(v=>v.i===k);if(!q)return;q.move=(v,dt)=>{v.lid+=(.7-v.lid)*near(dt,10);v.flat=v.lid;v.h-=dt*.12;};q.cell=C.shut;q.lid=.3;leave(q,.9);q.out=.5;chime(7-n,.7);}));
   row(strands,'fog').forEach((s,n)=>on1(.9+n*.3,()=>{cut(s,.55,.2);noise(.05,.5,500,140);}));[5,4,3,2,1,0].forEach((k,n)=>on1(.8+n*.2,()=>{for(const q of of(things,'ghost'))if(q.i===k){q.move=null;q.vh=.4;leave(q,.7);q.out=.65;}}));on1(1.2,()=>{Q.S.dieTo=1;});
   on1(1.9,()=>{for(const q of of(things,'sleeper'))q.tint=[1.02,.98,.96];});/* 모든 시계가 동시에 멈춘다. 그 고요가 먼저다 */on1(2.35,()=>{this.sleep=this.still=true;clank(.9);thump(.5);});
   /* 찢어진 자리에서 검은 모래와 알 수 없는 명령문 */on1(2.85,()=>{Q.S.goTo=1;rumble(1.3,1.8);noise(.2,2,2600,700,'bandpass');for(let k=0;k<3;k++){const s=(k-1)*.75,x=top[0]+s,y=top[1]-s;strand({p:[V(x,6.4,y),V(x-.15,4.6,y+.15),V(x+.35+s*.3,2.4,y+.35-s*.3),V(x+.9+s*.6,.12,y+.9-s*.6)],row:K.command,w:.42,rep:.16,flow:1.5,speed:1.5+k*.2,wait:k*.16,sway:.01,front:0,kind:'command',i:k});}const n=low()?12:26;for(let i=0;i<n;i++){const s=rnd(1.3,-1.3);thing({x:top[0]+s,y:top[1]-s,h:6.2,cell:C.sand,s:rnd(.34,.16),rot:rnd(TAU),spin:rnd(4,-4),vh:-2,g:7,vx:rnd(.5,0),vy:rnd(.5,0),wait:rnd(1),life:1.15,out:.2,front:0,kind:'pour'});}});}}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
for(const k of Object.keys(ACTS)){const d=ACTS[k].dead;ACTS[k].dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 바닥 넷. uLit·uGo·uDie·uStage 의 뜻은 장면마다 다르다 */
const GROUND={
 /* 낙엽 덮인 숲 바닥 위로 피리 소리가 물결처럼 번진다(uLit). uGo = 장미 인장이 깨어나고 푸른 틈이 벌어진다 */
 grove:`vec4 scene(vec2 p,float d,float a){float n=fb(p*.8),in1=smoothstep(uOpen,uOpen-1.6,d+(n-.5)*2.4);vec4 o=vec4(mix(vec3(.045,.05,.028),vec3(.15,.14,.07),n),in1*.8);
 for(int k=0;k<2;k++){vec2 g=p*(k==0?1.9:2.7)+float(k)*7.3,i=floor(g),f=fract(g)-.5;float h=h1(i),t=h*6.283;f-=(vec2(h1(i+3.),h1(i+9.))-.5)*.5;f=vec2(f.x*cos(t)-f.y*sin(t),f.x*sin(t)+f.y*cos(t));float w=.2*(1.-pow(min(1.,abs(f.x)/.34),2.)),lf=smoothstep(.02,-.01,abs(f.y)-w)*step(abs(f.x),.34)*step(.28,h);vec3 c=mix(vec3(.3,.19,.07),vec3(.34,.36,.14),h1(i+5.));c*=.62+.6*step(0.,f.y);c=mix(c,c*.35,smoothstep(.02,.0,abs(f.y)));o=over(o,c,lf*in1*.8);}
 float b=length(p-uWho.xy),an=atan(p.y-uWho.y,p.x-uWho.x),rn=fract(b*.42-uT*.55+.04*sin(an*3.+uT)),rp=smoothstep(.1,.0,abs(rn-.5))*smoothstep(6.,1.2,b)*(.55+.45*sin(an*5.+floor(b*.42-uT*.55)*2.));o=over(o,vec3(.62,.9,.4),clamp(rp,0.,1.)*uLit*(1.-uDie)*in1*(.4+.14*uStage+.4*uFlash));
 if(uGo>0.){float r5=0.,ed=0.;for(int k=0;k<3;k++){float f=float(k),R=(2.5-f*.75)*uGo,w=R*(.82+.18*abs(cos(a*2.5+f*.63)));r5=max(r5,smoothstep(w,w-.06,d)*(.45+f*.18));ed=max(ed,smoothstep(.07,.015,abs(d-w)));}float th=smoothstep(.05,.0,abs(fract(a/6.2832*10.)-.5)*d*.6283-.12*(3.1*uGo-d))*step(2.5*uGo,d)*step(d,3.1*uGo);o=over(o,vec3(.5,.04,.09),r5*.85);o=over(o,vec3(1.,.5,.42),ed*.9);o=over(o,vec3(.8,.12,.16),th*.9);
  float wv=abs(p.x-p.y+.4*sin((p.x+p.y)*1.3+uT*2.)+.2*(fb(p*3.)-.5))*.7071,gap=.34*uGo*smoothstep(4.6,.5,abs(p.x+p.y)*.7071);o=over(o,vec3(.25,.6,1.),smoothstep(gap+.35,gap,wv)*step(.01,gap)*.5);o=over(o,vec3(.02,.04,.14),smoothstep(gap,gap-.08,wv));o=over(o,vec3(.7,.92,1.),smoothstep(.06,.0,abs(wv-gap))*step(.02,gap)*.95);}return o;}`,
 /* 성벽 위의 둥근 석판. 국면마다 가장자리부터 바다로 떨어진다. uGo = 검은 바다가 덮는다 */
 rampart:`vec4 scene(vec2 p,float d,float a){float rg=floor(d/1.05),nb=5.+rg*5.,u=a/6.2832*nb+mod(rg,2.)*.5,id=h1(vec2(floor(u),rg)),hold=5.9-uStage*.75-uFlash*.3;float gone=smoothstep(hold-.4,hold+1.1,d+(id-.5)*1.9);gone=max(gone,smoothstep(.0,1.,uGo*1.6-(1.-d/7.)*.7-id*.2));vec2 f=vec2((.5-abs(fract(u)-.5))*d*6.2832/nb,.525-abs(fract(d/1.05)-.5)*1.05);float ed=min(f.x,f.y),in1=smoothstep(uOpen,uOpen-.7,d);
 vec2 s=p*1.1+vec2(uT*.35,-uT*.22);float w1=fb(s),w2=fb(s*1.7-uT*.3),cr=smoothstep(.04,.0,abs(w1-.5))+smoothstep(.025,.0,abs(w2-.58))*.6;vec4 o=vec4(mix(vec3(.004,.008,.018),vec3(.03,.05,.09),w1),in1*.92);o=over(o,vec3(.5,.62,.78),clamp(cr,0.,1.)*in1*(.35+.35*uGo));
 float n=fb(p*2.3),st=(1.-gone)*smoothstep(.0,.05,ed);vec3 c=mix(vec3(.13,.135,.17),vec3(.3,.31,.37),id*.55+n*.45);c*=1.-.45*smoothstep(.2,.02,ed);c=mix(c,vec3(.44,.46,.55),smoothstep(.12,.06,ed)*smoothstep(.02,.06,ed)*.6);float ck=smoothstep(.02,.0,abs(fb(p*1.5+3.)-.5));c=mix(c,vec3(.02,.02,.035),ck*.8);o=over(o,c,st*in1);o=over(o,vec3(.62,.6,.95),ck*st*in1*(.12*uStage+.5*uFlash)*(1.-uDie));
 float six=1.;for(int i=0;i<3;i++){float b=float(i)*1.0472+uT*.1;six=min(six,abs(p.x*sin(b)-p.y*cos(b)));}o=over(o,vec3(.72,.7,1.),smoothstep(.05,.0,six)*smoothstep(5.,1.,d)*in1*clamp(uFlash*1.2+.16*uStage,0.,.8)*(1.-uDie));return o;}`,
 /* 창호 문살이 바닥에 드리운 그림자. uLit = 문 안쪽의 불빛, uGo = 불이 온전히 든다 */
 lattice:`vec4 scene(vec2 p,float d,float a){vec2 q=vec2(d*sin(a),d*cos(a));float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.2);vec4 o=vec4(mix(vec3(.05,.045,.05),vec3(.12,.105,.1),n),in1*.8);float t=(5.2-q.y)/10.4,sp=mix(1.35,4.6,clamp(t,0.,1.)),X=(q.x+.25*sin(uT*.23)*t)/sp;float pane=smoothstep(1.02,.98,abs(X))*smoothstep(5.2,4.9,q.y)*smoothstep(1.05,.35,t);float mid=smoothstep(.05,.03,abs(X)),gx=abs(fract(X*5.)-.5),gy=abs(fract(t*9.)-.5);float bar=max(smoothstep(.39,.43,gx),smoothstep(.36,.42,gy));bar=max(bar,mid);
 float k=.22+.5*uLit+.35*uGo,fl=.93+.07*sin(uT*7.+sin(uT*3.1));vec3 L=mix(vec3(.55,.48,.5),vec3(1.,.72,.4),clamp(uLit*.7+uGo,0.,1.));o=over(o,L,pane*(1.-bar)*k*fl*in1*(.75+.25*n));o=over(o,vec3(.012,.01,.016),pane*bar*in1*.6);
 float hd=length((q-vec2(sin(uT*.31)*.9,.6))*vec2(1.,.72)),arm=0.;for(int i=0;i<4;i++){float f=float(i)-1.5,x=q.x-sin(uT*.31)*.9-f*.34-f*.2*(.6-q.y)*.5;arm=max(arm,smoothstep(.13,.05,abs(x))*smoothstep(-1.9-.2*sin(uT+f),-1.5,q.y)*step(q.y,.2));}float hand=max(smoothstep(.95,.8,hd),arm);o=over(o,vec3(.01,.008,.016),hand*in1*(.5+.12*uStage)*(1.-uDie));
 float th=1.;for(int i=0;i<6;i++){float b=float(i)*1.0472+.3;vec2 e=vec2(cos(b),sin(b)),g=p-uWho.xy;float s=dot(g,e);th=min(th,abs(dot(g,vec2(-e.y,e.x))+.05*sin(s*3.+uT*6.))+step(s,0.)*9.);}o=over(o,vec3(.9,.86,.84),smoothstep(.04,.012,th)*in1*(.24+.1*uStage+.4*uFlash)*(1.-uDie));if(uGo>0.)o=over(o,vec3(1.,.78,.46),smoothstep(4.4,.4,length(q-vec2(0.,4.6)))*.55*uGo);return o;}`,
 /* 감기지 못하는 눈들. 국면마다 더 많이 뜬다. uDie = 감긴다, uGo = 검은 모래와 명령의 글자 */
 vigil:`vec4 scene(vec2 p,float d,float a){float n=fb(p*.9+vec2(uT*.05,0.)),in1=smoothstep(uOpen,uOpen-1.5,d+(n-.5)*2.);vec4 o=vec4(mix(vec3(.018,.014,.03),vec3(.085,.07,.12),n),in1*.86);vec2 q=vec2(d*sin(a),d*cos(a));float fg=smoothstep(.06,.0,abs(fb(p*1.1+vec2(-uT*.12,uT*.08))-.5));o=over(o,vec3(.2,.17,.3),fg*in1*.45);
 vec2 g=q*vec2(.62,.95);g.x+=mod(floor(g.y),2.)*.5;vec2 id=floor(g),f=(fract(g)-.5)/vec2(.62,.95);float h=h1(id+4.),on=step(h,.34+.24*uStage+.3*uFlash)*uLit*(1.-smoothstep(h*.8,h*.8+.2,uDie)),bl=1.-.9*smoothstep(.05,.0,abs(fract(uT*.17+h*7.)-.5));float L=.5+.18*h,lid=max(0.,1.-pow(abs(f.x)/L,2.))*L*.5*on*bl,e=abs(f.y)-lid,ins=smoothstep(.03,-.03,e)*step(abs(f.x),L)*step(.01,lid);
 vec2 w=vec2(uWho.z-uWho.w,-(uWho.z+uWho.w))*.7071-q;vec2 c=f-normalize(w+.001)*.13;float r=length(c);vec3 col=mix(vec3(.66,.6,.6),vec3(.4,.2,.2),smoothstep(.2,.6,length(f)));col=mix(col,mix(vec3(1.,.66,.2),vec3(.5,.2,.04),smoothstep(.07,.2,r)),smoothstep(.22,.19,r));col=mix(col,vec3(.01,.005,.015),smoothstep(.1,.08,r));o=over(o,col,ins*in1*.8);o=over(o,vec3(.0,.0,.008),smoothstep(.07,.02,abs(e))*step(abs(f.x),L)*step(h,.9)*in1*.8);o=over(o,vec3(.46,.4,.6),smoothstep(.03,.0,abs(e-.07))*step(abs(f.x),L)*step(h,.9)*in1*.4);
 if(uGo>0.){float R=5.8*uGo,sd=smoothstep(R,R-1.4,d+(n-.5)*2.4),gr=h1(floor(p*26.));vec3 s=mix(vec3(.012,.01,.022),vec3(.1,.085,.16),gr*gr+.35*smoothstep(.1,.0,abs(fract(d*1.2+fb(p*1.6)*1.5)-.5)));o=over(o,s,sd*.94);vec2 t=vec2(q.x*3.4,q.y*2.6-floor(uT*4.)*.0),ti=floor(t),tf=fract(t);float row=step(h1(vec2(ti.y,2.)),.5),ch=step(.45,h1(floor(t*vec2(3.,4.))+ti*3.))*step(.12,tf.x)*step(tf.x,.86)*step(.2,tf.y)*step(tf.y,.8);float ru=step(fract(h1(vec2(ti.y,7.))+uT*.22)*14.-7.,ti.x*.55)*step(ti.x*.55,fract(h1(vec2(ti.y,7.))+uT*.22)*14.-3.);o=over(o,mix(vec3(.35,.95,.85),vec3(1.,.72,.3),step(.86,h1(ti+1.))),row*ch*ru*sd*.75);}return o;}`};
const SEAT={x:16.2,y:13.2};
const SCENES={
 last305:[{id:'l305-boss',name:'피리와 늑대',K:{tune:0,mist:1,beam:2,rift:3},C:{walkA:0,walkB:1,leap:2,stake:3,tent:4,banner:5,palisade:6,throne:7,kin:8,rose:9,spark:10,leaf:11},tint:[.03,.045,.022],ground:'grove',seat:SEAT,dead:5.4,tall:.8,far:.94},[.74,.95,.5]],
 last301:[{id:'l301-boss',name:'여섯 형상',K:{brine:0,shade:1,beam:2,slash:3},C:{form:0,raise:1,lunge:2,feather:3,statue:4,ballista:5,banner:6,merlon:7,stone:8,spark:9,drop:10,gargoyle:11},tint:[.028,.03,.055],ground:'rampart',seat:SEAT,dead:5,tall:1,far:.9},[.74,.76,1]],
 last302:[{id:'mb-last302-v31231',name:'끊어지는 실',K:{thread:0,fog:1,beam:2,charm:3},C:{limp:0,elbow:1,reach:2,door:3,totem:4,lantern:5,well:6,shoes:7,scrap:8,spark:9,red:10,ash:11},tint:[.036,.034,.05],ground:'lattice',seat:SEAT,dead:5.6,tall:1,far:.92},[1,.86,.62]],
 last303:[{id:'l303-boss',name:'감기지 않는 눈',K:{fog:0,cable:1,beam:2,command:3},C:{ghost:0,reach:1,open:2,shut:3,clock:4,sleepers:5,medchest:6,tree:7,core:8,spark:9,sand:10,ash:11},tint:[.03,.024,.052],ground:'vigil',seat:SEAT,dead:5.6,tall:1,far:.92},[.8,.68,1]]};
for(const z of Object.keys(SCENES)){const[D,wave]=SCENES[z];D.src='assets/r2959/'+z+'.webp';F.add(z,D,ACTS[z],GROUND[D.ground],wave);}
window.__STORYWORLD_BOSS_SCENES_R2959__=Object.freeze({revision:'R2959',zones:Object.keys(SCENES)});
})();
