/* R4495 5부 보스의 고유 특성. 틀은 R4448(boss-trait-r4448.js), 부르는 곳은 R4093(boss-duel-r4093.js).
 *  reap 거둠 · 휴식 수확관(kair04): 베지 않고 쉬는 만큼 자루가 차고, 가득 차면 낫으로 거둔다. 쉬지 않고 베면 자루가 비어 찢어진다.
 *  relay 이음줄 · 대수문장 01(kair05): 석상 둘이 힘을 보탠다. 그 줄 위에 서서 버티면 끊긴다. 둘 다 끊으면 한동안 맨몸이다. 정본 "잇는 동력 연결부터".
 *  blank 명령 공백 · 대수문장 02(kair06): 겹친 명령의 띠가 모두 꺼진 틈에 벤 것만 깊다. 셋을 모으면 명령이 풀린다.
 *  letters 편지 · 대수문장 04(kair07): 화로로 날아가는 편지를 몸으로 받아 낸다. 셋을 구하면 불이 꺼지고, 넷이 타면 찬 불길이 온다.
 *  ahead 앞서 옴 · 대수문장 05(kair08): 영웅이 갈 자리를 먼저 친다. 가던 길을 꺾으면 빗나가 빈다. 정본 "생각보다 먼저 행동이".
 *  orderline 명령선 · 망각 묘지기(kair09): 둘레를 도는 줄 쪽에서 베어야 깊고 줄이 끊긴다. 정본 "묘지기의 명령만 찾아 베었다".
 *  rings 여섯 고리 · 대수문장 06(kair10): 칠 때마다 고리가 하나씩 잠기고, 여섯이 차면 조인다. 받아치면 둘이 풀린다.
 *  suspend 유예 · 아르벨리아(kair02): 내려오던 칼이 허공에 멈춘다. 그때 베면 지시의 실이 끊긴다.
 *  obey 명령 · 세이렌 모르(kair03): 종이 치면 멈춰야 한다. 어기면 바늘이 오고, 따르면 안전하지만 더 묶인다. 바늘이 멎는 틈에 베면 깨진다.
 * 그림은 그 장면의 시트(R2960·R2961)에서만 가져온다. 체력·피해·예고·소리 음량은 그대로. 끄기는 R4448 과 함께. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__;if(!B?.add||window.__STORYWORLD_BOSS_TRAIT_C_R4495__)return;
const{kit,T,G,hyp,pose,stats,still,call,mine}=B.kit,lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];},gone=(q,t)=>{q.life=Math.min(q.life,q.age+t);},mix=(a,b,k)=>a+(b-a)*k,arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const glint=(x,h,y,n,s=.2)=>{const Q=kit();Q.spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6});},up=k=>{stats[k]=(stats[k]||0)+1;},clock=()=>{let w=T();return()=>{const t=T(),d=Math.max(0,Math.min(.1,t-w));w=t;return d;};};
/* 크게 비는 때의 몸짓과 소리 */const burst=(S,sec,cell,o={})=>{S.atk=null;S.e.attack=null;S.rest=T()+sec+.25;pose(S.e,'gap',.2,.06,sec);G(()=>{const Q=kit();Q.clank(1);glint(S.e.x,1.5,S.e.y,8,.24);if(cell!==undefined)Q.spray(S.e.x,1.1,S.e.y,Q.S.D.C[cell],10,4.2,{s:.26,...o});});};
const sweepUp=kind=>{const Q=kit();if(Q){for(const q of Q.things)if(q.kind===kind)gone(q,.3);for(const s of Q.strands)if(s.kind===kind){s.to=0;gone(s,.35);}}};
const R=Object.freeze({
 /* fill 초마다 차는 몫(국면마다) · drop 벤 만큼(최대 체력의 몫) 비는 몫 · had 이만큼 찼던 자루만 찢어진다 · heal 거둔 몫, open 찢어진 뒤 */
 reap:Object.freeze({name:'모래 낫',fill:[.085,.1,.115],drop:28,had:.4,heal:.02,open:1.8}),
 /* hold 줄 위에서 버티는 때 · w 줄에서 이만큼까지 · thin 줄 하나마다 얕아지는 몫 · weak 맨몸인 때, deep 그동안의 몫, open 처음 비는 때 */
 relay:Object.freeze({hold:1.1,w:.55,thin:.92,weak:8,deep:1.35,open:2.2}),
 /* lit 이보다 어두우면 공백 · deep 공백에 벤 몫 · n 몇 번의 공백이면 풀리나 · open 풀린 때 */
 blank:Object.freeze({lit:.12,deep:2.6,n:3,open:2}),
 /* every 편지 사이(국면마다) · speed 나는 빠르기 · r 받는 거리 · save 구하면, burn 타면 · open 꺼진 때 */
 letters:Object.freeze({name:'차가운 불길',every:[3.4,2.9,2.5],speed:1.15,r:.72,save:3,burn:4,open:2.3}),
 /* ahead 몇 초 앞을 보나 · slow 이보다 느리면 앞을 안 본다 · open 빗나간 뒤 비는 때 */
 ahead:Object.freeze({ahead:.75,slow:.9,far:1.9,open:1.5}),
 /* n 줄의 수 · spin 도는 빠르기(초당 라디안, 국면마다) · see 이 안이면 그쪽 · deep 그쪽, thin 다른 쪽 · cut 그쪽에서 이만큼 베면 끊긴다 · open 셋을 끊은 뒤 */
 orderline:Object.freeze({n:3,spin:[.42,.55,.7],see:.62,deep:2.1,thin:.88,cut:.012,open:2.3}),
 /* n 고리 수 · free 받아치면 풀리는 수 · quick 고리 하나마다 짧아지는 빈틈의 몫 · open 조인 뒤 비는 때 */
 rings:Object.freeze({name:'조여드는 여섯 고리',n:6,free:2,quick:.05,open:2.1}),
 /* every 몇 번에 한 번 멈추나(국면마다) · at 예고의 어디에서 · hold 멈춘 때[짧게,길게] · cut 그동안 이만큼 베이면 끊긴다 · open 끊긴 뒤 */
 suspend:Object.freeze({every:[2,2,1],at:.68,hold:[.5,.85],cut:.008,open:1.7}),
 /* every 몇 번 치면 종이 치나 · ready 알아차릴 사이 · hold 멈춰야 하는 때, gap 바늘이 멎는 틈 · move 이만큼 움직이면 어긴 것 · thin 따를 때마다 얕아지는 몫, max 많아야 · open 깨진 뒤 */
 obey:Object.freeze({name:'시간을 거두는 바늘',every:[4,3,3],ready:.45,hold:1.5,gap:.75,move:.5,thin:.92,max:3,open:2.2})});
const shut=S=>{S.atk=null;if(S.e.attack?.r4093)S.e.attack=null;};

B.add('reap',R.reap,S=>{const P=R.reap,dt=clock(),v={sack:0,had:0,torn:0,want:false};
 const show=()=>{const Q=kit();if(!Q)return;let q=Q.things.find(q=>q.kind==='r4495-sack'&&q.life===Infinity);if(!q)q=Q.thing({x:S.e.x,y:S.e.y,h:1.9,cell:Q.S.D.C.glass,s:.7,in:.2,front:0,tint:[1.05,.95,.75],kind:'r4495-sack',move:(q,d)=>{if(!kit())return;const k=1-Math.exp(-d*9),s=.7+1*v.sack;q.x+=(S.e.x+.62-q.x)*k;q.y+=(S.e.y-.62-q.y)*k;q.s+=(s-q.s)*k;q.h+=(1.5+.25*v.sack+Math.sin(T()*2)*.05-q.h)*k;q.rot=Math.sin(T()*(2+6*v.sack))*.05*(1+v.sack);q.tint=[1.05+.35*v.sack,.95,.75-.2*v.sack];}});for(const s of Q.strands)if(s.kind==='flow'&&s.life===Infinity)s.w=.26+.34*v.sack;};
 return{v,every(){const d=dt();if(v.torn<=T()&&!v.want)v.sack=Math.min(1,v.sack+P.fill[S.stage]*d);if(v.sack>=P.had)v.had=1;show();},
  tick(){if(v.torn>T()){still(S);return true;}if(v.sack>=1&&!v.want){v.want=call(S,P.name);if(v.want){S.rest=Math.max(S.rest,T()+.5);G(()=>kit().rumble(.6,.6));}else v.sack=.9;}return false;},
  spewed(){if(!v.want||!mine(S,P.name))return;v.want=false;v.sack=0;v.had=0;up('reaps');const e=S.e;e.hp=Math.min(e.maxHp,e.hp+e.maxHp*P.heal);pose(e,'call',1,.14,.6);},shape:(k,m)=>m,after:r=>r,
  taken(d){if(v.torn>T())return null;v.sack=Math.max(0,v.sack-d/S.e.maxHp*P.drop);if(v.sack<=0&&v.had&&!v.want){v.had=0;v.torn=T()+P.open;up('torn4495');burst(S,P.open,'grain');}return null;},
  lazy:()=>v.torn>T(),hollow:()=>v.torn>T(),busy:()=>v.torn>T(),parried(){v.sack=Math.max(0,v.sack-.25);},leave(){v.sack=v.had=v.torn=0;v.want=false;sweepUp('r4495-sack');const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({sack:v.sack,torn:v.torn>T(),reaps:stats.reaps||0})};});

B.add('relay',R.relay,S=>{const P=R.relay,dt=clock(),v={on:[true,true],t:[0,0],weak:0,open:0};
 const from=i=>{const q=kit()?.things.find(q=>q.kind==='knight'&&q.i===i+1);return q?[q.x,q.y]:null;},line=(i,Q)=>{const a=from(i),e=S.e,w=Math.sin(T()*(v.t[i]?26:2)+i*2)*(v.t[i]?.12:.05);return[Q.V(a[0],2.5,a[1]),Q.V(mix(a[0],e.x,.33)+w,2.6,mix(a[1],e.y,.33)-w),Q.V(mix(a[0],e.x,.67)-w,2.1,mix(a[1],e.y,.67)+w),Q.V(e.x,1.6,e.y)];};
 const show=()=>{const Q=kit();if(!Q)return;for(const i of[0,1]){if(!from(i))continue;let s=Q.strands.find(s=>s.kind==='r4496-relay'&&s.i===i&&s.life===Infinity);if(!v.on[i]){if(s)for(const g of Q.cut(s,.55,.5))g.life=.9;continue;}if(!s)s=Q.strand({p:line(i,Q),row:Q.S.D.K.link,w:.3,rep:.34,flow:1.6,sway:0,speed:2.6,add:.35,kind:'r4496-relay',i});if(!s)continue;lay(s,line(i,Q));s.w=s.w1=.3+.22*Math.min(1,v.t[i]/P.hold);s.add=.35+.5*Math.min(1,v.t[i]/P.hold);}};
 return{v,every(){const d=dt(),t=T(),e=S.e,p=player;if(v.weak&&t>=v.weak){v.weak=0;v.on=[true,true];v.t=[0,0];G(()=>{kit().clank(1);kit().rumble(.5,.5);});}
   for(const i of[0,1]){const a=v.on[i]&&!(v.open>t)?from(i):null;if(!a){v.t[i]=0;continue;}const x=a[0]-e.x,y=a[1]-e.y,L=x*x+y*y||1,k=((p.x-e.x)*x+(p.y-e.y)*y)/L,far=Math.hypot(p.x-e.x-x*k,p.y-e.y-y*k),on=k*Math.sqrt(L)>.5&&k<1&&far<P.w;v.t[i]=on?v.t[i]+d:Math.max(0,v.t[i]-d*1.5);if(on&&v.t[i]<d*1.5)G(()=>kit().chime(3,.5));
    if(v.t[i]>=P.hold){v.on[i]=false;v.t[i]=0;up('unplugged');G(()=>{kit().clank(1.1);glint(p.x,1.3,p.y,6);});if(!v.on[0]&&!v.on[1]){v.weak=t+P.weak;v.open=t+P.open;burst(S,P.open,'grain');}}}show();},
  tick(){if(v.open>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,taken:()=>v.weak>T()?P.deep:P.thin**(v.on[0]+v.on[1]),lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){},
  leave(){v.on=[true,true];v.t=[0,0];v.weak=v.open=0;sweepUp('r4496-relay');},inspect:()=>({on:[...v.on],weak:v.weak>T(),blocked:Math.max(...v.t)})};});

B.add('blank',R.blank,S=>{const P=R.blank,v={got:0,mark:false,was:false,free:0},dark=()=>{const Q=kit();return !!Q&&Q.S.mode==='fight'&&(Q.S.lit??1)<P.lit;};
 return{v,every(){const b=dark();if(b!==v.was){v.was=b;if(b){v.mark=false;G(()=>kit().noise(.03,.14,900,300));}}const Q=kit();if(Q)Q.S.free4497=v.free>T();},tick(){if(v.free>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(v.free>T()||!dark())return null;if(!v.mark){v.mark=true;v.got++;G(()=>{kit().chime(4+v.got,.9);glint(S.e.x,1.6,S.e.y,5,.24);});if(v.got>=P.n){v.got=0;v.free=T()+P.open;up('freed');burst(S,P.open,'leaf',{leaf:true});}}return P.deep;},
  lazy:()=>v.free>T(),hollow:()=>v.free>T(),busy:()=>v.free>T(),parried(){},leave(){v.got=0;v.free=0;const Q=kit();if(Q)Q.S.free4497=false;},inspect:()=>({blank:dark()&&!(v.free>T()),got:v.got,freed:v.free>T()})};});

B.add('letters',R.letters,S=>{const P=R.letters,v={at:0,n:0,saved:0,burnt:0,cold:0,want:false},heat=()=>{const Q=kit();if(Q)Q.S.fuel4498=v.cold>T()?-1:v.burnt/P.burn;};
 /* 영웅 뒤쪽 어둠에서 떠올라 그의 곁을 지나 화로로 간다. 영웅은 그 길에 끼어들 수 있다 */const send=()=>{const Q=kit();if(!Q)return;const e=S.e,a=Math.atan2(player.y-e.y,player.x-e.x)+(S.rnd()-.5)*2.4,i=v.n++,x0=e.x+Math.cos(a)*3.9,y0=e.y+Math.sin(a)*3.9;
  Q.thing({x:x0,y:y0,h:1.1,cell:i%2?Q.S.D.C.paint:Q.S.D.C.letter,s:1.05,in:.3,add:.2,tint:[1.35,1.25,1.05],kind:'r4498-letter',i,move:(q,d)=>{if(!kit()||q.got)return;const x=S.e.x-q.x,y=S.e.y-q.y,l=Math.hypot(x,y)||1;q.x+=x/l*P.speed*d;q.y+=y/l*P.speed*d;q.h=1.1+Math.sin(q.age*3+i)*.14;q.rot=Math.sin(q.age*2.2+i)*.3;q.flat=.75+.25*Math.abs(Math.cos(q.age*2.6));
   if(Math.hypot(q.x-player.x,q.y-player.y)<P.r&&q.age>.25){q.got=true;q.vh=1.4;gone(q,.55);v.saved++;up('saved');G(()=>{kit().chime(5+v.saved,1);glint(q.x,1.3,q.y,7,.24);});return;}
   if(l<.55){q.got=true;gone(q,.12);if(!(v.cold>T())){v.burnt++;heat();G(()=>{kit().noise(.14,.4,500,1500,'bandpass');kit().spray(S.e.x,1.2,S.e.y,kit().S.D.C.ash,5,3.4,{leaf:true,s:.24});});}}}});G(()=>kit().noise(.05,.5,2600,900));};
 return{v,every(){const t=T();if(!v.at)v.at=t+1.2;if(t>=v.at&&!(v.cold>t)&&!v.want){v.at=t+P.every[S.stage];send();}if(v.saved>=P.save){v.saved=0;v.burnt=0;v.cold=t+P.open;v.at=v.cold+1;up('colds');burst(S,P.open,'ash',{leaf:true});}heat();},
  tick(){if(v.cold>T()){still(S);return true;}if(v.burnt>=P.burn&&!v.want){v.want=call(S,P.name);if(v.want)S.rest=Math.max(S.rest,T()+.5);else v.burnt=P.burn-1;}return false;},spewed(){if(v.want&&mine(S,P.name)){v.want=false;v.burnt=0;v.saved=0;up('blasts');pose(S.e,'call',1,.14,.6);}},
  shape:(k,m)=>m,after:r=>r,taken:()=>null,lazy:()=>v.cold>T(),hollow:()=>v.cold>T(),busy:()=>v.cold>T(),parried(){v.burnt=Math.max(0,v.burnt-1);},leave(){v.at=v.saved=v.burnt=v.cold=0;v.want=false;sweepUp('r4498-letter');const Q=kit();if(Q){Q.S.call4453=null;Q.S.fuel4498=0;}},inspect:()=>({saved:v.cold>T()?P.save:v.saved,burnt:v.burnt,cold:v.cold>T(),blasts:stats.blasts||0})};});

B.add('ahead',R.ahead,S=>{const P=R.ahead,dt=clock(),v={x:null,y:0,vx:0,vy:0,led:false,at:null,hit:false,open:0};
 const spot=()=>{const s=Math.hypot(v.vx,v.vy),k=Math.min(1,P.far/Math.max(.01,s*P.ahead));return[player.x+v.vx*P.ahead*k,player.y-.15+v.vy*P.ahead*k];},to=p=>Math.atan2(p[1]-S.e.y,p[0]-S.e.x);
 const mark=()=>G(()=>{const Q=kit(),[x,y]=v.at;Q.thing({x,y,h:.55,cell:Q.S.D.C.synapse,s:.9,in:.08,out:.2,life:.85,add:.4,tint:[1.1,1.35,1.6],kind:'r4499-mark',move:q=>{q.rot+=.05;q.s=.9+.16*Math.sin(q.age*22);}});Q.chime(8,.7);Q.noise(.05,.3,700,2600,'bandpass');glint(x,.6,y,5,.18);});
 return{v,turn:7,every(){const d=dt(),p=player;if(v.x!==null&&d>0){const x=(p.x-v.x)/d,y=(p.y-v.y)/d,k=1-Math.exp(-d*7),s=Math.hypot(x,y),c=s>9?9/s:1;v.vx+=(x*c-v.vx)*k;v.vy+=(y*c-v.vy)*k;}v.x=p.x;v.y=p.y;if(S.atk?.n)v.ended=true;},
  tick(){if(v.open>T()){still(S);return true;}return false;},shape(k,m){v.hit=false;v.led=Math.hypot(v.vx,v.vy)>P.slow;v.at=v.led?spot():null;if(v.led){up('led');mark();}return m;},aim(){return v.at?to(v.at):Math.atan2(player.y-.15-S.e.y,player.x-S.e.x);},seek(){return v.at?to(v.at):Math.atan2(player.y-.15-S.e.y,player.x-S.e.x);},
  /* 앞을 보고 쳤는데 거기 없었다 */after(r){const miss=v.led&&!v.hit&&!(player.invincible>0&&player.invReason==='블링크 회피');v.led=false;v.at=null;if(!miss)return r;v.open=T()+P.open;up('fooled');burst(S,P.open,'chip');return v.open+.25;},landed(){v.hit=true;},
  taken:()=>null,lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){v.led=false;v.at=null;},leave(){v.open=0;v.led=false;v.at=null;},inspect:()=>({led:v.led,fooled:v.open>T()})};});

B.add('orderline',R.orderline,S=>{const P=R.orderline,dt=clock(),v={a:null,dir:1,left:P.n,dealt:0,free:0},end=()=>[S.e.x+Math.cos(v.a)*2.7,S.e.y+Math.sin(v.a)*2.7];
 const show=()=>{const Q=kit();if(!Q)return;let s=Q.strands.find(s=>s.kind==='r4500-line'&&s.life===Infinity);if(v.free>T()){if(s)for(const g of Q.cut(s,.7,.5))g.life=.9;return;}const e=S.e,[x,y]=end(),w=Math.sin(T()*2.6)*.12,p=()=>[Q.V(e.x,1.9,e.y),Q.V(mix(e.x,x,.33)+w,1.9,mix(e.y,y,.33)-w),Q.V(mix(e.x,x,.67)-w,1.7,mix(e.y,y,.67)+w),Q.V(x,1.5,y)];if(!s)s=Q.strand({p:p(),row:Q.S.D.K.order,w:.3,rep:.4,flow:1.5,sway:0,speed:4,add:.55,front:null,kind:'r4500-line'});if(s)lay(s,p());
  if(!Q.things.some(q=>q.kind==='r4500-end'&&q.life===Infinity))Q.thing({x,y,h:1.5,cell:Q.S.D.C.slab,s:1.5,in:.2,add:.15,tint:[1.35,1.2,1.6],kind:'r4500-end',move:(q,d)=>{if(!kit()||v.a===null)return;const b=end(),k=1-Math.exp(-d*12);q.x+=(b[0]-q.x)*k;q.y+=(b[1]-q.y)*k;q.h=1.5+Math.sin(T()*2)*.08;q.rot=Math.sin(T()*1.4)*.2;q.a=v.free>T()?0:1;}});};
 const near=()=>v.a!==null&&Math.abs(arc(v.a,Math.atan2(player.y-S.e.y,player.x-S.e.x)))<P.see;
 return{v,every(){const d=dt();if(v.a===null)v.a=Math.atan2(player.y-S.e.y,player.x-S.e.x)+2;if(v.free&&T()>=v.free){v.free=0;v.left=P.n;v.dealt=0;v.a+=2;}v.a+=v.dir*P.spin[S.stage]*d;show();},tick(){if(v.free>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,
  taken(d){if(v.free>T())return null;if(!near())return P.thin;v.dealt+=d*P.deep;if(v.dealt>=S.e.maxHp*P.cut){v.dealt=0;v.left--;up('lines');G(()=>{const Q=kit(),s=Q.strands.find(s=>s.kind==='r4500-line'&&s.life===Infinity);if(s){const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],9,.26);for(const g of Q.cut(s,.5,.5))g.life=.9;}Q.chime(8,.9);});/* 끊긴 줄 대신 다른 쪽에서 */v.a+=2+S.rnd()*1.6;v.dir=-v.dir;if(v.left<=0){v.free=T()+P.open;up('freed');burst(S,P.open,'slab');}}return P.deep;},
  lazy:()=>v.free>T(),hollow:()=>v.free>T(),busy:()=>v.free>T(),parried(){},leave(){v.a=null;v.left=P.n;v.dealt=v.free=0;sweepUp('r4500-line');sweepUp('r4500-end');},inspect:()=>({ang:v.a??0,left:v.left,freed:v.free>T()})};});

B.add('rings',R.rings,S=>{const P=R.rings,v={n:0,want:false,until:0,loose:0},show=()=>{const Q=kit();if(Q)Q.S.rings4501=v.n;},ping=i=>G(()=>{const Q=kit(),q=Q.things.find(q=>q.kind==='ring'&&q.i===i);Q.clank(.8);if(q)glint(q.x,q.h,q.y,5,.24);});
 return{v,every:show,tick(){const t=T();if(v.loose>t){still(S);return true;}if(v.until>0){still(S);if(t>=v.until||!mine(S,P.name)){v.until=0;v.n=0;v.loose=t+P.open;show();burst(S,P.open,'grain');}return true;}if(v.n>=P.n&&!v.want){v.want=call(S,P.name);if(v.want){S.rest=Math.max(S.rest,t+.5);G(()=>kit().rumble(.8,.7));}else v.n=P.n-1;}return false;},
  spewed(){const A=v.want?mine(S,P.name):null;if(!A)return;v.want=false;up('grips4501');v.until=T()+Math.max(...A.hits.map(h=>h.t))+.15;S.rest=v.until+.2;pose(S.e,'call',Math.min(...A.hits.map(h=>h.t)),.14,.6);},
  /* 잠긴 만큼 숨 돌릴 틈이 좁아진다 */shape:(k,m)=>({...m,recovery:m.recovery*(1-P.quick*v.n)}),after(r){if(v.n<P.n)ping(v.n++);return r;},taken:()=>null,lazy:()=>v.loose>T(),hollow:()=>v.loose>T()||v.until>0,busy:()=>v.loose>T()||v.until>0,
  parried(){for(let i=0;i<P.free&&v.n>0;i++)ping(--v.n);G(()=>kit().chime(7,.9));},leave(){v.n=v.until=v.loose=0;v.want=false;show();const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({closed:v.n,loose:v.loose>T(),grips:stats.grips4501||0})};});

B.add('suspend',R.suspend,S=>{const P=R.suspend,dt=clock(),v={n:0,id:null,to:0,hold:0,dealt:0,cut:0},show=k=>{const Q=kit();if(Q)Q.S.halt4502=k;};
 return{v,every(){const d=dt(),q=S.atk,t=T();if(!q||S.e.attack!==q.a){if(v.hold){v.hold=0;show(0);}return;}
   if(v.id!==q.a.id){v.id=q.a.id;v.stop=++v.n%P.every[S.stage]===0;v.dealt=0;v.was=q.a.elapsed;}
   if(v.stop&&!v.hold&&!q.n&&q.a.elapsed>=q.b.hits[0]*P.at){v.stop=false;v.hold=t+P.hold[0]+(P.hold[1]-P.hold[0])*S.rnd();v.mark=q.a.elapsed;v.held=true;show(1);up('halts');G(()=>{kit().noise(.04,.16,3200,900,'bandpass');kit().chime(6,.5);});}
   if(v.hold){if(t<v.hold)q.a.elapsed=v.mark;else{v.hold=0;show(0);G(()=>kit().noise(.05,.14,1200,3400,'bandpass'));}}},
  tick(){if(v.cut>T()){still(S);return true;}return false;},shape:(k,m)=>m,/* 멈춘 만큼 다음 수는 빨리 온다 */after:r=>v.held?(v.held=false,Math.max(T()+.15,r-.6)):r,
  taken(d){if(!v.hold)return null;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut){v.hold=0;show(0);v.cut=T()+P.open;up('unthreaded');burst(S,P.open,'chip',{leaf:true});G(()=>{const Q=kit();for(const s of Q.strands)if(s.kind==='order'){Q.pluck(s,.3);const m=Q.bez(s.p,.7);glint(m[0],m[1],m[2],8,.26);}});}return null;},
  lazy:()=>v.hold>0||v.cut>T(),hollow:()=>v.cut>T(),busy:()=>v.cut>T(),parried(){v.hold=0;show(0);},leave(){v.hold=v.cut=v.n=0;v.id=null;show(0);},inspect:()=>({halt:v.hold>T(),cut:v.cut>T()})};});

B.add('obey',R.obey,S=>{const P=R.obey,v={n:0,at:0,home:null,obeyed:0,broken:0,want:false,told:0},phase=()=>{if(!v.at)return null;const k=T()-v.at;return k<P.ready+P.hold?'hold':'gap';},show=()=>{const Q=kit();if(!Q)return;const p=phase();Q.S.order4503=p==='hold'?1:p==='gap'?-1:0;const has=Q.things.find(q=>q.kind==='r4503-bell'&&q.life===Infinity);if(!p){if(has)gone(has,.25);return;}
   if(!has)Q.thing({x:S.e.x,y:S.e.y,h:3.5,cell:Q.S.D.C.signal,s:1.5,in:.1,add:.2,front:1,tint:[1.7,.55,.45],kind:'r4503-bell',move:q=>{if(!kit())return;q.x=S.e.x;q.y=S.e.y;const g=phase()==='gap';q.tint=g?[1.1,1.6,1.7]:[1.7,.55,.45];q.s=1.5+(g?.25*Math.abs(Math.sin(T()*16)):.05*Math.sin(T()*6));}});};
 const end=()=>{v.at=0;show();};
 return{v,every(){const t=T();if(!v.at)return;show();const k=t-v.at;if(k<P.ready){v.home=[player.x,player.y];return;}if(k<P.ready+P.hold){if(v.home&&Math.hypot(player.x-v.home[0],player.y-v.home[1])>P.move){/* 어겼다: 바늘이 거두러 온다 */end();v.want=call(S,P.name);S.rest=t+.4;up('defied');G(()=>{kit().clank(1.3);kit().rumble(.6,.5);});}return;}
   if(!v.told){v.told=1;G(()=>{kit().chime(8,1);kit().noise(.05,.2,2400,700);});}if(k>=P.ready+P.hold+P.gap){end();v.obeyed=Math.min(P.max,v.obeyed+1);up('obeyed');S.rest=t+.35;G(()=>kit().clank(.5));}},
  tick(){if(v.broken>T()||v.at){still(S);return true;}return false;},spewed(){v.want=false;},shape:(k,m)=>m,after(r){if(++v.n<(P.every[S.stage]??3))return r;v.n=0;v.at=T();v.told=0;v.home=[player.x,player.y];show();pose(S.e,'call',P.ready+P.hold-.1,.14,P.gap);G(()=>{kit().clank(1.4);kit().chime(1,1);});return v.at+P.ready+P.hold+P.gap+.35;},
  taken(d,open){if(phase()==='gap'){v.at=0;v.obeyed=0;v.broken=T()+P.open;show();up('broken4503');burst(S,P.open,'gold');return null;}return v.broken>T()||open?null:P.thin**v.obeyed;},
  lazy:()=>v.broken>T()||phase()==='gap',hollow:()=>!!v.at||v.broken>T(),busy:()=>!!v.at||v.broken>T(),parried(){v.obeyed=Math.max(0,v.obeyed-1);},leave(){v.n=v.at=v.obeyed=v.broken=0;show();const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({order:phase(),obeyed:v.obeyed,broken:v.broken>T()})};});

B.who({'mb-kair04-v31231':'reap','kair-great-01':'relay','kair-great-02':'blank','kair-great-04':'letters','kair-great-05':'ahead','mb-kair09-v31231':'orderline','kair-great-06':'rings','kair-great-03':'suspend','k103-boss':'obey'});
window.__STORYWORLD_BOSS_TRAIT_C_R4495__=Object.freeze({revision:'R4495',RULE:R});
})();
