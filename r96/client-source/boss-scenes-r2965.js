/* R2965 8부 마지막, 교주의 사몽(cult04)의 등장·국면 전환·처치 장면. 틀은 R2951, 자잘한 손은 R2956·R2961 것을 쓰고 방만 더한다.
 *  첫 모습: 합일 코어 앞에서 바닥의 방향이 통째로 뒤집히고, 대죄와 수문장들의 힘 여섯이 그의 뜻 하나에 맞춰 함께 움직인다(국면마다 둘·넷·여섯).
 *    쓰러지면 힘들이 멎어 떨어지고, 코어에서 검은 신경선이 쏟아져 나와 그를 꿰매 다시 세운다.
 *  다시 꿰매진 모습: 바닥은 본래 방향으로 돌아와 있고, 그를 붙든 것은 신경선뿐이다. 국면마다 두 가닥씩 끊긴다.
 *    끝에는 신경선이 다시 뻗지만 닿지 못하고 끊어진다. 코어는 부서지지 않고 고요해진다.
 * 여섯 지배 연결의 싸움과 R950(꿰매기·실밥)은 그대로 두고 그 앞뒤에만 선다.
 * 규칙은 R2951 과 같다: 그림과 카메라뿐, 피해·체력·판정·기믹·키를 바꾸지 않는다. 끄기도 함께(storyworld.r2951.scenes). 그림은 qa/r2965/stage-sheets.py. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,M=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit;if(!F?.add||!F.kit||!U||!M)return;const Q=F.kit,{row,leave}=U,{lay,near,wares,glint,gone,warm,fade}=M,{V,clamp,mix,ease,strands,things,strand,pluck,cut,thing,spray,around,free,of,on1,chime,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const FINAL='cult04:final-boss',sewn=()=>Q.S.e.id===FINAL,find=(k,i)=>of(things,k).find(q=>q.i===i),live=k=>of(strands,k).filter(s=>!gone(s)).length;
const ACT={
 ON:[2,4,6],SEW:[6,4,2],
 heart(){const q=of(things,'core')[0];return q?V(q.x+.05,2.35,q.y+.05):V(...[around(0,5)[0],2.35,around(0,5)[1]]);},
 /* 여섯 힘은 한 박자로 숨 쉰다: 저마다의 흔들림이 없다 */
 spot(i){const a=(i-2.5)*.4,[x,y]=around(a,2.85+.14*Math.cos(a*2));return[x,2.5+.62*Math.cos(a*.9)+.13*Math.sin(this.beat*2.1),y];},
 power(i){const C=Q.S.D.C,[x,h,y]=this.spot(i);return thing({x,y,h,cell:C[['coin','mask','skull','knife','mirror','sword'][i]],s:[1,1.08,1,1.25,1.45,1.6][i],front:0,tint:[.34,.32,.4],kind:'power',i,move:(q,dt)=>{if(!Q.S||q.held)return;const p=this.spot(i),k=near(dt,6);q.x+=(p[0]-q.x)*k;q.h+=(p[1]-q.h)*k;q.y+=(p[2]-q.y)*k;q.rot=i===3?-1.1:.05*Math.sin(this.beat*2.1);warm(q,q.on?[.88+.13*Math.sin(this.beat*2.1),.8,.86]:[.34,.32,.4],near(dt,4));}});},
 /* 한 사람의 뜻: 그의 손끝에서 힘 하나하나로 이어진 푸른 줄 */
 will(i){const q=find('power',i),e=Q.S.e;return q?[V(e.x,2.1,e.y),V(mix(e.x,q.x,.3),2.9,mix(e.y,q.y,.3)),V(mix(e.x,q.x,.7),q.h+.35,mix(e.y,q.y,.7)),V(q.x,q.h,q.y)]:null;},
 wake(i,o={}){if(of(strands,'will').some(s=>s.i===i&&!gone(s)))return;const q=find('power',i),p=this.will(i);if(!q||!p)return;q.on=true;glint(q.x,q.h,q.y,4,.2);chime(1+i,.6);return strand({p,row:Q.S.D.K.will,w:.13,w1:.09,rep:.34,flow:1.6,sway:0,speed:3,a:.85,add:.3,kind:'will',i,...o});},
 /* 신경선: 코어에서 그의 등으로. 여섯이 부챗살로 벌어진다 */
 seam(i){const h=this.heart(),e=Q.S.e,s=(i%2?1:-1)*(.35+.42*(i>>1)),t=.1*Math.sin(this.beat*2+i*1.3),k=.7071;return[h,V(mix(h[0],e.x,.32)+s*k*1.5,3.1+.22*(i>>1)+t,mix(h[2],e.y,.32)-s*k*1.5),V(mix(h[0],e.x,.72)+s*k,2.7+.12*(i>>1)-t,mix(h[2],e.y,.72)-s*k),V(e.x+.16*s*k,1.35+.28*(i>>1),e.y-.16*s*k)];},
 sew(i,o={}){const p=this.seam(i);/* 검은 신경이 검은 방에 묻히지 않게 붉은 심지를 함께 */strand({p:p.map(v=>[...v]),row:Q.S.D.K.nerve,w:.5,w1:.34,rep:.16,add:.42,flow:1,sway:0,speed:3.4,kind:'nerve',i,...o});},
 set(){this.beat=0;const{C}=Q.S.D,[x,y]=around(0,5),fin=sewn();
  thing({x,y,cell:C.core,s:5.4,base:true,rise:1,front:0,tint:[.8,.7,.76],kind:'core',move:(q,dt)=>{if(!Q.S)return;const b=.94+.12*Math.sin(this.beat*(q.calm?1.1:2.1));warm(q,q.calm?[1.02,.98,1.02]:q.hot?[1.5,1,1.04]:[b,b*.86,b*.92],near(dt,3));}});
  for(const s of[-1,1]){const[u,v]=free(s*.62,4.7);thing({x:u,y:v,cell:C.spire,s:3.7,base:true,rise:1,flip:s>0,front:0,tint:[.76,.7,.78],kind:'spire'});}
  /* 떠오른 바닥 판: 첫 모습에서는 거꾸로 매달려 있고, 꿰매진 모습에서는 제자리에 서 있다 */[-1.36,-.98,.98,1.36].forEach((a,i)=>{const[u,v]=around(a,3.9+.4*(i%3?0:1)),hang=2.1+.4*(i%2);thing({x:u,y:v,h:fin?.75:hang,cell:C.slab,s:1.75+.25*(i%2),flip:i>1,rot:fin?0:Math.PI,front:0,tint:[.5,.45,.58],kind:'slab',i,move:(q,dt)=>{if(!Q.S||q.held)return;q.h=(fin||q.down?.75:hang)+(fin||q.down?0:.12*Math.sin(this.beat*1.1+i));if(!fin&&!q.down)q.rot=Math.PI+.1*Math.sin(this.beat*.8+i*2);}});});
  wares([[-1.86,C.altar,2.6,4.8],[1.86,C.altar,2.6,4.8]],[.72,.68,.76]);if(!fin)for(let i=0;i<6;i++)this.power(i);Q.S.lit=Q.S.litTo=0;Q.S.want=2.4;Q.S.open=2.4;},
 tick(dt){this.beat+=dt;this.keep(dt);for(const s of of(strands,'will'))if(!gone(s)){const p=this.will(s.i);if(p)lay(s,p);}for(const s of of(strands,'nerve'))if(!gone(s)&&!s.loose)lay(s,this.seam(s.i));},
 /* R4519: 여섯 힘과 뜻의 줄은 교주의 것. 앞서 같은 자리의 배양좌 때는 코어와 뒤집힌 바닥뿐 */early(){return Q.S.e?.nativeId===Q.S.D.also;},
 /* R4520·R4521: 싸우는 동안 남은 줄과 가닥만큼, 쥔 힘은 밝게 */keep(dt){if(Q.S.mode!=='fight'||this.early())return;const g=Q.S.grip4520,n=Q.S.will4520,m=Q.S.seam4521;if(!sewn()&&n!==undefined&&n!==null){for(let i=0;i<6;i++){const s=of(strands,'will').find(s=>s.i===i&&!gone(s)),q=find('power',i);if(i<n){if(!s&&q)this.wake(i);}else if(s){s.kind='r4520-cut';cut(s,.4,.5);if(q){q.on=false;glint(q.x,q.h,q.y,4);}}if(q){q.s0??=q.s;q.s+=(q.s0*(i===g?1.45:1)-q.s)*near(dt,10);if(i===g)q.tint=[1.9,1.7,1.9];}}}
  if(sewn()&&m!==undefined&&m!==null)for(let i=0;i<6;i++){const s=of(strands,'nerve').find(s=>s.i===i&&!gone(s)&&!s.loose);if(i<m){if(!s)this.sew(i);}else if(s){const w=Q.bez(s.p,.55);glint(w[0],w[1],w[2],6,.24);s.kind='r4521-cut';s.loose=true;cut(s,.55,.7);}}},
 ready(){const n=Q.S.stage;if(this.early()){for(let i=0;i<2;i++)this.sew(i,{grow:1});Q.S.litTo=.34;}else if(sewn()){for(let i=0;i<this.SEW[n];i++)this.sew(i,{grow:1});}else{for(let i=0;i<2;i++)this.sew(i,{grow:1});for(let i=0;i<this.ON[n];i++)this.wake(i,{grow:1});Q.S.litTo=[.34,.67,1][n];}Q.S.want=6.8;},
 intro(sn){Q.S.want=6.8;rumble(1,2.2);if(sewn()){for(let i=0;i<6;i++)on1(.35+i*.17,()=>{this.sew(i);noise(.07,.3,500,1700,'bandpass');});on1(sn-.4,()=>{const q=of(things,'core')[0];if(q)q.hot=true;});return;}
  for(let i=0;i<2;i++){on1(.35+i*.3,()=>this.sew(i));if(!this.early())on1(.95+i*.32,()=>this.wake(i));}/* 바닥의 방향이 통째로 돌아간다 */on1(sn-.75,()=>{Q.S.litTo=.34;whoosh(1.2);for(const q of of(things,'slab'))q.rot+=.5;});},
 snap(){const e=Q.S.e,q=of(things,'core')[0];if(q)q.hot=false;for(const s of[...of(strands,'nerve'),...of(strands,'will')])pluck(s,.16);for(const p of of(things,'power'))if(p.on)glint(p.x,p.h,p.y,low()?1:3);glint(e.x,1.9,e.y,9,.26);spray(e.x,.3,e.y,Q.S.D.C.bit,low()?4:10,5,{s:.24});clank(1.3);thump(1.4);},
 turn(n){const e=Q.S.e;spray(e.x,.3,e.y,Q.S.D.C.bit,9,4.6,{s:.24});rumble(1.2,1.3);if(sewn()){/* 꿰맨 자리가 두 가닥씩 터진다 */for(let k=0;k<2;k++)on1(.35+k*.35,()=>{const s=of(strands,'nerve').find(v=>!gone(v)&&v.i===this.SEW[n-1]-1-k);if(!s)return;const m=Q.bez(s.p,.55);glint(m[0],m[1],m[2],7,.24);s.loose=true;cut(s,.55,.8);clank(1.1);shake(.18);});return;}
  on1(.25,()=>{Q.S.litTo=[.34,.67,1][n];whoosh(1.3);shake(.3);});if(!this.early())for(let i=this.ON[n-1];i<this.ON[n];i++)on1(.5+(i-this.ON[n-1])*.35,()=>this.wake(i));},
 dead(){if(this.early()){const e=Q.S.e;on1(.6,()=>{Q.S.dieTo=.55;glint(e.x,1.2,e.y,9,.26);spray(e.x,.8,e.y,Q.S.D.C.bit,low()?4:9,4,{s:.24});clank(1.2);chime(1,.7);});for(const s of of(strands,'nerve'))pluck(s,.1);return;}const{C,K}=Q.S.D,h=this.heart(),e=Q.S.e,core=of(things,'core')[0],falls=(L,at,gap)=>L.forEach((q,n)=>on1(at+n*gap,()=>{q.held=true;q.on=false;let v=.6,rest=false;const rs=(n%2?1:-1)*2.4;q.move=(o,dt)=>{if(!Q.S||rest)return;v-=11*dt;o.h+=v*dt;o.rot+=rs*dt;warm(o,[.5,.48,.56],near(dt,5));if(o.h<.34){o.h=.34;rest=true;spray(o.x,.15,o.y,C.bit,low()?1:3,3,{s:.2});clank(.7);chime(6-n*.6,.4);}};}));
  if(!sewn()){/* 뜻이 끊기자 힘들이 멎고, 차례로 떨어진다 */row(strands,'will').forEach((s,n)=>on1(.25+n*.1,()=>cut(s,.5,.5)));falls(row(things,'power'),.65,.13);on1(1.2,()=>{Q.S.dieTo=.55;});
   /* 코어에서 신경선이 쏟아져 나와 쓰러진 몸을 꿰맨다 */on1(1.75,()=>{if(core)core.hot=true;rumble(1.3,1.8);noise(.2,1.2,300,1500,'bandpass');});for(let i=0;i<10;i++)on1(1.9+i*.11,()=>{const a=(i-4.5)*.3,s=Math.sin(a)*2.1,k=.7071;strand({p:[h,V(mix(h[0],e.x,.35)+s*k,3.5-.2*(i%3),mix(h[2],e.y,.35)-s*k),V(e.x+s*k*.9+.5,1.7-.3*(i%3),e.y-s*k*.9+.5),V(e.x-s*k*.22,.35+.16*(i%4),e.y+s*k*.22)],row:K.nerve,w:.46,w1:.26,rep:.17,add:.42,flow:1.4,sway:.02,speed:5.5,kind:'stitch',i});});
   on1(3.35,()=>{for(const s of of(strands,'stitch'))pluck(s,.2);glint(e.x,1,e.y,14,.3);thump(1.6);shake(.4);if(core)core.hot=false;});return;}
  /* 마지막: 남은 실밥이 터지고, 다시 뻗은 신경선은 닿기 전에 끊어진다 */row(strands,'nerve').forEach((s,n)=>on1(.25+n*.2,()=>{s.loose=true;const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],5,.22);cut(s,.5,.7);clank(1);}));on1(1,()=>{Q.S.dieTo=1;if(core)core.hot=true;});
  for(let i=0;i<7;i++)on1(1.25+i*.1,()=>{const a=(i-3)*.4,s=Math.sin(a)*1.9,k=.7071,x=mix(h[0],e.x,.62)+s*k,y=mix(h[2],e.y,.62)-s*k,q=strand({p:[h,V(mix(h[0],x,.35)+s*k*.4,3.3,mix(h[2],y,.35)-s*k*.4),V(mix(h[0],x,.8),2.4,mix(h[2],y,.8)),V(x,1.2,y)],row:K.nerve,w:.46,w1:.2,rep:.17,add:.42,flow:1.2,sway:.02,speed:4.5,kind:'reach',i});if(q)on1(Q.S.t+.95+i*.06,()=>{glint(x,1.3,y,3);cut(q,.62,.7);noise(.06,.18,2600,600);});});
  /* 코어는 부서지지 않는다: 숨이 잦아들고, 방에 고른 빛이 든다 */on1(3.05,()=>{if(core){core.hot=false;core.calm=true;glint(h[0],h[1],h[2],12,.28);}Q.S.goTo=1;chime(8,1);rumble(.5,1.4);});on1(3.5,()=>chime(5,.7));}};
/* 끝까지 서 있던 것도 장면과 함께 걷힌다 */
{const d=ACT.dead;ACT.dead=function(){const L=Q.S.D.dead;d.call(this);on1(L-1,()=>{for(const q of things)leave(q,.9);for(const q of strands)if(q.life===Infinity){q.to=0;leave(q,.9);}});};}

/* 뒤집히는 바닥: 돌판의 결과 그늘이 uLit 만큼 통째로 돌아간다(1 = 위아래가 뒤바뀜). 도는 동안 틈에서 푸른 빛이 샌다. uGo = 본래 방향으로 선 바닥에 고른 빛 */
const GROUND=`vec4 scene(vec2 p,float d,float a){vec2 q0=vec2(d*sin(a),d*cos(a));float ph=uLit*3.14159265,tw=sin(uLit*3.*3.14159265);tw=tw*tw;float A=ph+tw*.35*smoothstep(6.,1.,d);mat2 m=mat2(cos(A),-sin(A),sin(A),cos(A));vec2 q=m*q0;float n=fb(p*1.2),in1=smoothstep(uOpen,uOpen-1.2,d+(n-.5)*1.4);
 vec2 g=q*.62;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g)-.5;float h=h1(id),e=.5-max(abs(f.x),abs(f.y));vec3 c=mix(vec3(.115,.1,.13),vec3(.235,.21,.255),h*.5+fb(q*2.3)*.5);/* 위쪽 모서리는 밝고 아래쪽은 어둡다 → 돌면 그늘이 뒤집힌다 */c*=1.+.75*smoothstep(.13,.0,.5-f.y)-.55*smoothstep(.13,.0,.5+f.y);vec4 o=vec4(c,in1*.89);o=over(o,vec3(.015,.012,.022),smoothstep(.035,.008,e)*in1*.9);
 float mv=min(1.,tw*1.2)+uFlash*.5;o=over(o,vec3(.36,.6,1.),smoothstep(.06,.0,e)*in1*mv*.8);
 /* 여섯 갈래 새김: 한가운데로 모이는 붉은 결. 바닥과 함께 돈다 */float aa=atan(q.x,q.y),s=abs(fract(aa*6./6.2832)-.5)*6.2832/6.*d,ln=smoothstep(.085,.03,s)*smoothstep(1.2,1.7,d)*smoothstep(4.9,4.3,d),rg=smoothstep(.07,.025,abs(d-1.6))+smoothstep(.07,.025,abs(d-4.4)),run=pow(fract(d*.28+uT*.5),4.);o=over(o,vec3(.05,.01,.02),max(ln,min(rg,1.))*in1*.7);o=over(o,vec3(.96,.26,.3),max(ln*(.35+.65*run),min(rg,1.)*.55)*in1*(.4+.17*uStage)*(1.-uDie)*(1.-uGo));
 if(uGo>0.){o=over(o,vec3(.94,.86,.88),smoothstep(6.5*uGo,6.5*uGo-2.,d)*in1*.2);o=over(o,vec3(1.,.95,.92),max(ln,min(rg,1.))*uGo*in1*.6);}return o;}`;
F.add('cult04',{id:'c104-boss',also:'c104-mid',name:'하나의 뜻',K:{nerve:0,will:1,beam:2,smoke:3},C:{core:0,altar:1,slab:2,spire:3,coin:4,mask:5,skull:6,knife:7,mirror:8,sword:9,spark:10,bit:11},tint:[.045,.032,.048],ground:'upturn',seat:{x:16.2,y:13.2},dead:5.6,tall:1.1,far:.86,src:'assets/r2965/cult04.webp'},ACT,GROUND,[.98,.5,.56]);
window.__STORYWORLD_BOSS_SCENES_R2965__=Object.freeze({revision:'R2965',zones:['cult04'],final:FINAL});
})();
