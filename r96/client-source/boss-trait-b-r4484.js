/* R4484 3부 보스의 고유 특성. 틀은 R4448(boss-trait-r4448.js)이고 여기서는 특성만 더한다. 부르는 곳은 R4093(boss-duel-r4093.js).
 *  loop 되감김 · 전쟁관리자(u201): 늘 같은 세 번이 한 벌. 끝나면 시작한 자리로 되감기고, 잠깐 멍하니 빈다. 정본 "같은 자국 위로 같은 발이 거듭".
 *  wall 성벽 · 자비 교정관(u202): 쉬지 않고 베면 성벽이 높아져 얕아지다가 거대한 손이 쥔다. 손을 멈추면 내려가 길이 열린다. 정본 "화를 낼 때마다 성벽이 높아졌다".
 *  mask 가면 · 기억 검열기(u204): 머리 위의 얼굴이 다음 공격을 알려 준다(무서운 얼굴 = 내려침, 우는 얼굴 = 휘두름). 셋에 하나는 지워져 몸을 읽어야 한다.
 *  absorb 흡수 · 역전 관리자(u205): 기술은 먹어서 그림자로 되쏘고, 기본 공격은 그대로 통한다. 정본 "더 강한 힘마저".
 *  rewind 되돌리기 · 중앙이주 코어(u206): 붉은 선으로 방금 잃은 몸을 되감는다. 그동안 베면 선이 끊긴다. 정본 "되감는 선 하나만 끊으면".
 *  doors 문짝 · 기억의 문 수호 프레임(u203 앞 보스): 문짝 둘이 번갈아 여닫힌다. 열린 쪽에서 베면 깊다.
 *  links 연결 고리 · 컨트롤러(u203): 고리 셋이 갑옷을 묶는다. 받아치거나 빈틈에 깊이 베면 하나씩 끊기고, 다 끊으면 갑옷이 떨어진다.
 * 4부(R4491~R4494)
 *  piper 피리 박자 · 고블린 추장(last305): 물러나 피리를 불면 세 소리에 늑대가 한 마리씩 뛰어들고 넷째 박에 추장이 친다. 부는 동안은 빈틈, 넉넉히 베면 가락이 끊긴다. 정본 "피리로 늑대를 조종하는".
 *  read 읽기 · 타락천사 기사(last301): 같은 방법으로 두 번 넘기면 읽힌다. 읽힌 방법을 또 쓰면 따라 치거나 칼을 거두었다 다시 벤다. 다른 방법으로 넘기면 오래 빈다. 정본 "한 번 쓴 움직임으로는".
 *  strings 실 · 꼭두각시 실안개(last302): 칠 때마다 그 공격을 쥔 실이 팽팽해진다. 그 순간 베면 실이 끊겨 공격이 무너지고 못 쓰게 된다. 넷 다 끊으면 주저앉는다. 정본 "몸을 움직이는 힘은 달랐다".
 *  sleepless 잔상과 눈 · 불면귀(last303): 잔상이 같은 자리를 한 번 더 친다. 안 맞고 넘길 때마다 눈이 감기고, 다 감기면 핵이 드러난다. 정본 "겹겹의 잔상 … 마침내 핵이 드러났고".
 * 그림은 그 장면의 시트(R2958·R2959)에서만 가져온다. 체력·피해·예고·소리 음량은 그대로. 끄기는 R4448 과 함께. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__;if(!B?.add||window.__STORYWORLD_BOSS_TRAIT_B_R4484__)return;
const{kit,T,G,hyp,pose,stats,still,call,mine,sensor}=B.kit,lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];},leave=(q,t)=>{q.life=Math.min(q.life,q.age+t);},glint=(x,h,y,n,s=.2)=>{const Q=kit();Q.spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6});},ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
const R=Object.freeze({
 /* order 늘 같은 차례 · cut·quick 첫째·둘째 뒤의 빈틈과 사이(국면마다 pace 배) · back 되감기는 때, open 멍하니 비는 때 */
 loop:Object.freeze({order:['chop','sweep','twin'],cut:.5,quick:.3,pace:[1,.8,.65],back:.55,open:1.6}),
 /* rise 한 번 베일 때 높아지는 몫, wait 이만큼 손을 멈추면 cool 초마다 낮아진다 · thin 다 높을 때, deep 다 낮을 때 · keep 쥔 뒤 남는 높이 · open 길이 열린 때 */
 wall:Object.freeze({name:'감싸 쥐는 손',rise:.07,wait:.8,cool:.32,thin:.5,deep:1.35,keep:.55,open:1.8}),
 /* hide 몇 번에 한 번 지우나 · torn 지워진 얼굴을 받아치면 더 무너지는 때 */
 mask:Object.freeze({hide:3,torn:1.2,w:Object.freeze({chop:3,sweep:2.6,twin:2.6,crush:1.3})}),
 /* thin 먹힌 기술의 몫 · full 이만큼 먹으면(최대 체력의 몫) 되쏜다 · open 되쏘고 비는 때 */
 absorb:Object.freeze({name:'덮쳐 오는 그림자',thin:.45,full:.03,open:1.7}),
 /* every 몇 번 치면 되감나(국면마다) · hold 되감는 때 · span 몇 초 앞까지, back 되찾는 몫, cap 많아야 이만큼 · cut 그동안 이만큼 베면 끊긴다 · open 끊긴 뒤 비는 때 */
 rewind:Object.freeze({every:[4,4,3],hold:2.2,span:5,back:.6,cap:.06,cut:.025,open:1.9}),
 /* every 몇 번 치면 바꿔 여나 · thin 닫힌 쪽, deep 열린 쪽 · mid 이보다 가운데면 어느 쪽도 아니다 */
 doors:Object.freeze({every:2,thin:.8,deep:2.4,mid:.3}),
 /* n 고리 수 · thin 고리 하나마다 얕아지는 몫 · cut 빈틈에 이만큼 베면 하나 · bare 갑옷이 떨어져 있는 때, deep 그동안의 몫, open 떨어진 직후 비는 때 */
 links:Object.freeze({n:3,thin:.93,cut:.04,bare:7,deep:1.35,open:2.6}),
 /* every 몇 번 치면 부나(국면마다) · back 물러나는 때, far 물러나는 거리 · blow 부는 때 · cut 그동안 이만큼 베이면 끊긴다, open 끊긴 뒤 비는 때 · beat 늑대가 뛰어드는 박 */
 piper:Object.freeze({name:'피리 박자',every:[4,3,3],back:.35,far:1.7,blow:1.6,cut:.022,open:1.7,beat:.6}),
 /* need 같은 방법 몇 번이면 읽히나 · chase 읽힌 뒤 쉬는 때 · open 읽은 것이 빗나가 비는 때 · left 칼을 거둘 수 있는 마지막 순간 */
 read:Object.freeze({need:2,chase:.05,open:1.9,left:.08}),
 /* taut 예고의 이만큼부터 팽팽하다 · knock 그때 이만큼 베이면(최대 체력의 몫) 끊긴다 · limp 하나가 끊겨 비는 때, down 넷 다 끊겨 주저앉은 때 */
 strings:Object.freeze({taut:.55,knock:.004,limp:1.3,down:3}),
 /* n 안 맞고 몇 번 넘기면 다 감기나(국면마다) · open 핵이 드러난 때, deep 그동안의 몫 */
 sleepless:Object.freeze({n:[3,4,4],open:2.5,deep:1.2})});

B.add('loop',R.loop,S=>{const P=R.loop,v={i:0,round:0,home:null,from:null,back:0,open:0,mark:0},pace=()=>P.pace[S.stage]??1,sign=k=>{const Q=kit();if(Q)Q.S.loop4484=k;};
 const echo=(x,y,i)=>{const Q=kit();if(!Q)return;Q.thing({x,y,cell:i%2?Q.S.D.C.left:Q.S.D.C.right,s:2.05,base:true,rise:1,in:.05,out:.45,life:.85,a:.8,front:0,tint:[1.35,1.05,.66],kind:'r4484-echo',i});};
 return{chains:true,v,tick(){const t=T(),e=S.e;if(v.back){const k=(t-v.back)/P.back,w=ease(k),x=v.from[0]+(v.home[0]-v.from[0])*w,y=v.from[1]+(v.home[1]-v.from[1])*w,dx=x-e.x,dy=y-e.y,l=Math.hypot(dx,dy),r=l>.34?.34/l:1;
   if(l>1e-4&&!G(()=>blocked(e.x+dx*r,e.y+dy*r,.3),false)){e.x+=dx*r;e.y+=dy*r;}if(w>=v.mark/4&&v.mark<4){/* 겹쳐 가리지 않게 부채처럼 벌어진 제 걸음들 */const a=Math.atan2(y-player.y,x-player.x)+(v.mark-1.5)*.95;echo(e.x+Math.cos(a)*1.05,e.y+Math.sin(a)*1.05,v.mark++);};still(S);if(k<1||k<1.5&&l>.2)return true;v.back=0;v.open=t+P.open;S.rest=v.open+.2;sign(0);pose(e,'gap',.2,.06,P.open);G(()=>{const Q=kit();Q.thump(.8);Q.spray(e.x,.2,e.y,Q.S.D.C.mud,6,3,{s:.24});});return true;}
   if(v.open>t){still(S);return true;}return false;},
  /* 두 벌마다 온몸으로 짓밟는다 */pick(d){if(v.i===0&&v.round>=2)return 'crush';const k=P.order[v.i];return d<=S.D.moves[k].to?k:null;},bound:()=>P.order[v.i],
  shape(k,m){if(k!==P.order[v.i])return m;if(v.i===0)v.home=[S.e.x,S.e.y];G(()=>kit().clank(.3+.2*v.i));return{...m,recovery:P.cut*pace()};},
  after(r){if(S.last[0]==='crush')v.round=0;if(S.last[0]!==P.order[v.i])return r;v.i=(v.i+1)%3;if(v.i)return T()+P.quick*pace();v.round++;v.back=T();v.from=[S.e.x,S.e.y];v.mark=0;stats.loops=(stats.loops||0)+1;sign(1);G(()=>kit().noise(.1,P.back+.2,700,3200,'bandpass'));return T()+P.back+P.open+.3;},
  taken:()=>null,lazy:()=>v.open>T(),hollow:()=>!!v.back||v.open>T(),busy:()=>v.i>0||!!v.back||v.open>T(),parried(){v.i=0;v.back=0;sign(0);},leave(){v.i=v.round=0;v.back=v.open=0;sign(0);},inspect:()=>({loops:stats.loops||0,beat:v.i,back:!!v.back,home:v.home,open:v.open>T()})};});

B.add('wall',R.wall,S=>{const P=R.wall,v={h:0,last:-9,t:T(),built:false,open:0,want:false},show=()=>{const Q=kit();if(Q)Q.S.wall4485=v.open>T()?-.3:v.h;};
 return{v,every(){const t=T(),dt=Math.max(0,Math.min(.1,t-v.t));v.t=t;if(t-v.last>P.wait)v.h=Math.max(0,v.h-P.cool*dt);if(v.h>=.5)v.built=true;
   if(v.built&&v.h<=.05&&!(S.atk?.n>0)){/* 손을 거둔 사람 앞에서는 들었던 손도 내린다 */if(S.atk){S.atk=null;S.e.attack=null;}v.built=false;v.open=t+P.open;S.rest=v.open+.2;stats.paths=(stats.paths||0)+1;pose(S.e,'gap',.2,.06,P.open);G(()=>{kit().chime(4,.7);kit().clank(.5);});}show();},
  tick(){const t=T();if(v.open>t){still(S);return true;}if(v.h>=1&&!v.want){v.want=call(S,P.name);if(v.want){stats.grips=(stats.grips||0)+1;v.h=P.keep;S.rest=Math.max(S.rest,t+.5);G(()=>kit().rumble(.9,.8));}}return false;},
  spewed(){v.want=false;},shape:(k,m)=>m,after:r=>r,taken(d,open){const t=T(),h=v.h;if(t-v.last>.08)v.h=Math.min(1,v.h+(open?P.rise*.4:P.rise));v.last=t;return P.deep+(P.thin-P.deep)*h;},
  lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){v.h=Math.max(0,v.h-.4);},leave(){v.h=0;v.built=v.want=false;v.open=0;show();const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({wall:v.h,path:v.open>T(),grip:v.want,grips:stats.grips||0})};});

B.add('mask',R.mask,S=>{const P=R.mask,v={n:0,next:null,hidden:false,torn:0,last:null};
 const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,cell=v.hidden?C.blank:v.next==='chop'||v.next==='crush'?C.fear:C.weep;let q=Q.things.find(q=>q.kind==='r4486-face'&&q.life===Infinity);
  if(!q)q=Q.thing({x:S.e.x,y:S.e.y,h:3.3,cell,s:1.05,in:.12,front:1,kind:'r4486-face',move:(q,dt)=>{if(!kit())return;const k=1-Math.exp(-dt*9);q.x+=(S.e.x-q.x)*k;q.y+=(S.e.y-q.y)*k;q.h+=(3.65+Math.sin(T()*2)*.05-q.h)*k;}});if(!q)return;
  if(q.cell!==cell){q.cell=cell;q.age=Math.min(q.age,.04);if(v.hidden)G(()=>{Q.spray(q.x,q.h,q.y,C.chip,5,2.4,{s:.16});Q.noise(.06,.2,5200,2200,'highpass');});else G(()=>Q.chime(v.next==='crush'?2:5,.4));}q.s=v.next==='crush'&&!v.hidden?1.3:1.05;q.tint=v.hidden?[1,1,1]:v.next==='crush'?[1.5,.8,.66]:[1.15,1.08,1];};
 const roll=()=>{v.n++;v.hidden=v.n%P.hide===0;const L=Object.keys(S.D.moves).filter(k=>k!==v.last),W=L.map(k=>P.w[k]||1);let r=S.rnd()*W.reduce((a,b)=>a+b,0),i=0;while(i<L.length-1&&(r-=W[i])>0)i++;v.last=v.next=L[i];show();};
 return{v,every(){if(!v.next)roll();else show();},tick(){if(v.torn>T()){still(S);return true;}return false;},pick:d=>v.next&&d<=S.D.moves[v.next].to?v.next:null,bound:()=>v.next,shape:(k,m)=>m,after(r){roll();return r;},taken:()=>null,
  /* 지워진 얼굴의 공격을 몸만 보고 받아치면 얼굴이 찢어진다 */lazy:()=>v.torn>T(),hollow:()=>v.torn>T()||!v.next,busy:()=>v.torn>T(),parried(){if(v.hidden){/* 무너진 때(1.3초)에 더해 */v.torn=T()+1.3+P.torn;S.rest=v.torn+.3;stats.torn=(stats.torn||0)+1;G(()=>{const Q=kit();Q.spray(S.e.x,3.1,S.e.y,Q.S.D.C.shard,10,4.4,{s:.24});Q.clank(1);});pose(S.e,'gap',.2,.06,P.torn+1);}roll();},
  leave(){v.torn=0;const Q=kit();if(Q)for(const q of Q.things)if(q.kind==='r4486-face')q.life=q.age+.2;},inspect:()=>({next:v.hidden?null:v.next,hidden:v.hidden,ripped:v.torn>T()})};});

B.add('absorb',R.absorb,S=>{const P=R.absorb,key=sensor(),v={full:0,want:false,until:0,open:0},show=()=>{const Q=kit();if(Q)Q.S.drink4487=v.open>T()?-.6:Math.min(1,v.full);};
 return{v,every(){key.sense();show();},tick(){const t=T();if(v.open>t){still(S);return true;}if(v.until>0){still(S);if(t>=v.until||!mine(S,P.name)){v.until=0;v.full=0;v.open=t+P.open;S.rest=v.open+.3;stats.returns=(stats.returns||0)+1;pose(S.e,'gap',.2,.06,P.open);}return true;}
   if(v.full>=1&&!v.want){v.want=call(S,P.name);if(v.want){S.rest=Math.max(S.rest,t+.5);/* 덮치기 앞에는 방이 아주 조용해진다 */G(()=>kit().rumble(.4,.4));}else v.full=0;}return false;},
  spewed(){const A=v.want?mine(S,P.name):null;if(!A)return;v.want=false;v.until=T()+Math.max(...A.hits.map(h=>h.t))+.1;S.rest=v.until+.2;pose(S.e,'call',Math.min(...A.hits.map(h=>h.t)),.14,.6);},
  shape:(k,m)=>m,after:r=>r,taken(d,open){const k=key.key();if(open||k==='a'||v.until>0)return null;v.full=Math.min(1,v.full+d*P.thin/(S.e.maxHp*P.full));stats.drunk=(stats.drunk||0)+1;
   /* 먹힌 힘이 영웅에게서 그에게로 흘러든다 */G(()=>{const Q=kit(),e=S.e,p=player;Q.strand({p:[Q.V(p.x,1.1,p.y),Q.V(p.x+(e.x-p.x)*.3-.5,2,p.y+(e.y-p.y)*.3+.5),Q.V(p.x+(e.x-p.x)*.7-.3,2.2,p.y+(e.y-p.y)*.7+.3),Q.V(e.x,1.4,e.y)],row:Q.S.D.K.stream,w:.34,w1:.16,rep:.26,flow:2.4,sway:.03,speed:8,add:.35,life:.45,kind:'r4487-drink'});Q.noise(.08,.3,500,1800,'bandpass');});return P.thin;},
  lazy:()=>v.open>T(),hollow:()=>v.until>0||v.open>T(),busy:()=>v.until>0||v.open>T(),parried(){v.full=Math.max(0,v.full-.4);},leave(){v.full=0;v.want=false;v.until=v.open=0;show();const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({full:v.full,empty:v.open>T(),returns:stats.returns||0})};});

B.add('rewind',R.rewind,S=>{const P=R.rewind,v={n:0,log:[],until:0,from:0,dealt:0,cut:0},sign=()=>{const Q=kit();if(Q)Q.S.wind4488=v.until>0?1:v.cut>T()?-1:0;};
 return{v,every(){const t=T(),L=v.log;if(!L.length||t-L[L.length-1][0]>=.1)L.push([t,S.e.hp]);while(L.length&&t-L[0][0]>P.span)L.shift();sign();},
  tick(){const t=T(),e=S.e;if(v.cut>t){still(S);return true;}if(!(v.until>0))return false;still(S);if(t<v.until)return true;
   const heal=Math.max(0,Math.min((v.from-e.hp)*P.back,e.maxHp*P.cap,e.maxHp-e.hp));v.until=0;v.log=[];S.rest=t+.4;if(heal>0){e.hp+=heal;stats.rewound=(stats.rewound||0)+1;}G(()=>{const Q=kit();Q.clank(1);Q.spray(e.x,1.2,e.y,Q.S.D.C.glass,6,3,{s:.2});});sign();return true;},
  shape:(k,m)=>m,after(r){if(++v.n<(P.every[S.stage]??4))return r;v.n=0;v.until=T()+P.hold;v.dealt=0;v.from=v.log[0]?.[1]??S.e.hp;sign();pose(S.e,'call',P.hold-.1,.14,.4);G(()=>kit().noise(.1,P.hold,900,3200,'bandpass'));return v.until+.3;},
  taken(d){if(!(v.until>0))return null;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut){v.until=0;v.cut=T()+P.open;v.log=[];S.rest=v.cut+.3;stats.snapped=(stats.snapped||0)+1;sign();pose(S.e,'gap',.2,.06,P.open);G(()=>{const Q=kit();for(const s of Q.strands)if(s.kind==='rewind'){const m=Q.bez(s.p,.5);Q.spray(m[0],m[1],m[2],Q.S.D.C.red,10,3.6,{s:.24,add:.6,flat:.6});}Q.chime(8);Q.clank(.8);});}return null;},
  lazy:()=>v.until>0||v.cut>T(),hollow:()=>v.until>0||v.cut>T(),busy:()=>v.until>0||v.cut>T(),parried(){v.n=0;},leave(){v.n=0;v.until=v.cut=0;v.log=[];sign();},inspect:()=>({winding:v.until>0,cutoff:v.cut>T()})};});

B.add('doors',R.doors,S=>{const P=R.doors,v={s:1,n:0},side=()=>G(()=>((player.x-S.e.x)-(player.y-S.e.y))*.7071,0);
 /* 그의 화면 왼쪽과 오른쪽에 문짝이 하나씩. 닫힌 쪽은 앞을 막고, 열린 쪽은 모로 돌아가 있다 */const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,L=Q.things.filter(q=>q.kind==='r4489-door'&&q.life===Infinity);for(const k of[-1,1]){if(L.some(q=>q.i===k))continue;const at=()=>{const o=v.s===k?1.42:1.02,b=v.s===k?-.42:.1;return[S.e.x+k*o*.71+b*.71,S.e.y-k*o*.71+b*.71];},p=at();
   Q.thing({x:p[0],y:p[1],cell:k>0?C.doorA:C.doorB,s:2.35,base:true,rise:0,riseTo:1,speed:3,flip:k>0,in:.15,tint:[.9,.84,1],kind:'r4489-door',i:k,move:(q,dt)=>{if(!kit())return;const w=at(),e=1-Math.exp(-dt*10),on=v.s===k;q.x+=(w[0]-q.x)*e;q.y+=(w[1]-q.y)*e;q.flat=(q.flat??1)+((on?.3:1)-(q.flat??1))*e;q.tint=on?[1.35,1.2,1.05]:[.8,.74,.9];}});}};
 return{v,every:show,tick:()=>false,shape:(k,m)=>m,after(r){if(++v.n%P.every===0){v.s=-v.s;G(()=>{kit().clank(.9);kit().noise(.07,.35,420,240,'bandpass');});}return r;},taken(){const o=side();return Math.abs(o)<P.mid?null:Math.sign(o)===v.s?P.deep:P.thin;},busy:()=>false,parried(){},
  leave(){const Q=kit();if(Q)for(const q of Q.things)if(q.kind==='r4489-door'){q.riseTo=0;q.life=q.age+.5;q.out=.3;}},inspect:()=>({side:v.s})};});

B.add('links',R.links,S=>{const P=R.links,v={n:P.n,dealt:0,bare:0,open:0},show=()=>{const Q=kit();if(Q){Q.S.links4490=v.n;Q.S.bare4490=v.bare>T();}};
 const cut=()=>{if(v.bare>T()||v.n<1)return;v.n--;v.dealt=0;stats.unlinked=(stats.unlinked||0)+1;show();G(()=>{kit().clank(1.2);kit().chime(4+v.n,.7);});if(v.n)return;const t=T();v.bare=t+P.bare;v.open=t+P.open;S.rest=v.open+.2;show();G(()=>window.__STORYWORLD_BOSS3D_R1590__.act(S.e,'stagger',{hold:P.open}));G(()=>{const Q=kit();Q.thump(1.2);Q.rumble(.9,.8);Q.spray(S.e.x,1.2,S.e.y,Q.S.D.C.chip,12,4.6,{s:.28});});};
 return{v,every(){if(v.bare&&T()>=v.bare){v.bare=0;v.n=P.n;G(()=>{kit().clank(1);kit().thump(.5);});}show();},tick(){if(v.open>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(v.bare>T())return P.deep;if(open){v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut)cut();return null;}return P.thin**v.n;},lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried:cut,leave(){v.n=P.n;v.dealt=0;v.bare=v.open=0;show();},inspect:()=>({links:v.n,bare:v.bare>T()})};});

B.add('piper',R.piper,S=>{const P=R.piper,v={n:0,at:0,dealt:0,cut:0,want:false,until:0,dir:null,fourth:0,note:0};
 const sign=k=>{const Q=kit();if(Q)Q.S.tune4491=k;},scatter=on=>{const Q=kit();if(Q)for(const q of Q.things)if(q.kind==='wolf'&&q.life===Infinity)q.gone=on;};
 const away=()=>{/* 영웅에게서 먼 쪽으로. 보스방 가운데에서 너무 멀거나 막힌 쪽은 옆으로 휜다 */const e=S.e,c=G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(e),null),a=Math.atan2(e.y-player.y,e.x-player.x);let best=a,low=1e9;for(let i=0;i<=7;i++)for(const s of i?[1,-1]:[1]){const q=a+s*i*Math.PI/10,x=e.x+Math.cos(q)*P.far,y=e.y+Math.sin(q)*P.far,w=(c?Math.max(0,Math.hypot(x-c.x,y-c.y)-4.2):0)*2+[.5,1].reduce((t,k)=>t+(G(()=>blocked(e.x+Math.cos(q)*P.far*k,e.y+Math.sin(q)*P.far*k,.45),false)?1.2:0),0)+i*.07;if(w<low){low=w;best=q;}}return[Math.cos(best),Math.sin(best)];};
 return{v,tick(dt){const t=T(),e=S.e;if(v.cut){if(v.cut>t){still(S);return true;}v.cut=0;scatter(false);}
   if(v.until>0){/* 늑대가 뛰어드는 동안 추장은 가락만 불다가 넷째 박에 친다 */still(S);if(t>=v.until||!mine(S,P.name)){v.until=0;v.fourth=1;S.rest=t;sign(0);return false;}return true;}
   if(!v.at)return false;const k=t-v.at;if(k<P.back){const q=1-k/P.back;G(()=>moveActor(e,v.dir[0]*P.far*2*q*dt/P.back,v.dir[1]*P.far*2*q*dt/P.back,e.combatProfile?.bodyBlock?.r||.52));}still(S);e.direction=G(()=>facing(player.x-e.x,player.y-e.y),e.direction);
   if(k>P.back+.1+v.note*.42&&v.note<3){const n=v.note++;G(()=>{const Q=kit();Q.chime([4,7,5][n],1);for(const s of Q.strands)if(s.kind==='tune')Q.kick?.(s,0,2.4,0);});}
   if(k>=P.back+P.blow){v.at=0;v.want=call(S,P.name);if(v.want)stats.tunes=(stats.tunes||0)+1;S.rest=Math.max(S.rest,t+.5);}return true;},
  spewed(){const A=v.want?mine(S,P.name):null;if(!A)return;v.want=false;v.until=A.hits[A.hits.length-1].t+T()+P.beat-S.D.moves.chop.windup-S.D.moves.chop.active/2;S.rest=v.until;},
  pick(){if(!v.fourth)return null;v.fourth=0;return 'chop';},bound:()=>v.fourth?'chop':null,shape:(k,m)=>m,
  after(r){if(++v.n<(P.every[S.stage]??3))return r;v.n=0;v.at=T();v.dealt=0;v.note=0;v.dir=away();sign(1);pose(S.e,'call',P.back+.1,.14,P.blow-.2);return v.at+P.back+P.blow+.3;},
  taken(d){if(!v.at)return null;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut){v.at=0;v.cut=T()+P.open;S.rest=v.cut+.3;stats.hushed=(stats.hushed||0)+1;sign(0);scatter(true);pose(S.e,'gap',.2,.06,P.open);G(()=>{const Q=kit();Q.noise(.12,.3,2600,500,'bandpass');Q.clank(.7);Q.spray(S.e.x,1.3,S.e.y,Q.S.D.C.leaf,9,3.8,{leaf:true,s:.3});});}return null;},
  lazy:()=>v.at>0||v.cut>T(),hollow:()=>v.at>0||v.cut>T()||v.until>0||v.want,busy:()=>v.at>0||v.cut>T()||v.until>0,parried(){v.n=0;},
  leave(){v.n=v.at=v.cut=v.until=v.fourth=0;v.want=false;sign(0);scatter(false);const Q=kit();if(Q)Q.S.call4453=null;},inspect:()=>({blowing:v.at>0,broken:v.cut>T(),tunes:stats.tunes||0})};});

B.add('read',R.read,S=>{const P=R.read,v={last:null,n:0,read:null,open:0,hit:false,seen:null,id:null,feint:null,chase:false},show=()=>{const Q=kit();if(Q)Q.S.read4492=v.open>T()?0:v.read?1:Math.min(1,v.n/P.need);};
 /* 영웅이 이 한 수를 무엇으로 넘겼나 */const answer=w=>{if(v.read){if(w===v.read)return;v.read=null;v.last=w;v.n=1;v.chase=false;v.open=T()+(w==='parry'?1.3:0)+P.open;S.rest=v.open+.2;stats.outread=(stats.outread||0)+1;pose(S.e,'gap',.2,.06,P.open);G(()=>{const Q=kit();Q.clank(1.1);Q.spray(S.e.x,1.5,S.e.y,Q.S.D.C.feather,8,4,{leaf:true,s:.4});});return;}
  v.n=w===v.last?v.n+1:1;v.last=w;if(v.n>=P.need){v.read=w;G(()=>{kit().chime(2,.7);kit().whoosh(.7);});}};
 return{v,every(){const a=S.atk,t=T();if(a){if(v.id!==a.a.id){v.id=a.a.id;v.hit=false;v.seen=null;}if(player.invincible>0&&player.invReason==='블링크 회피'&&!(a.n>=a.b.hits.length))v.seen='blink';
    /* 받아치기를 읽었으면 막으려 드는 순간 칼을 거둔다. 거둔 다음 수는 정말로 벤다 */if(v.read==='parry'&&player.guard&&!a.n&&v.feint!==a.a.id&&!v.feinted){const left=a.b.hits[0]-a.a.elapsed;if(left>P.left&&left<.42){v.feinted=true;v.want=a.k==='chop'?'sweep':'chop';S.atk=null;S.e.attack=null;S.rest=t;stats.feints=(stats.feints||0)+1;G(()=>{kit().noise(.07,.18,3600,1400,'highpass');});}}}show();},
  tick(){if(v.open>T()){still(S);return true;}return false;},pick(){const w=v.want;v.want=null;return w||null;},
  shape:(k,m)=>v.read==='blink'||v.read==='step'?{...m,step:m.step+.5}:m,turn:4.5,
  after(r){v.feinted=false;if(!v.hit){answer(v.seen||'step');if(v.open>T())return v.open+.2;}/* 피하는 법을 읽었으면 내려서는 자리로 쉬지 않고 따라간다: 두 번까지 */if((v.read==='blink'||v.read==='step')&&!(v.run>=2)){v.run=(v.run||0)+1;stats.chased=(stats.chased||0)+1;return T()+P.chase;}v.run=0;return r;},
  landed(){v.hit=true;},taken:()=>null,lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){v.feinted=false;v.hit=true;answer('parry');},
  leave(){v.last=v.read=v.want=null;v.n=0;v.open=0;show();},inspect:()=>({read:v.read,caught:v.open>T(),feints:stats.feints||0,chased:stats.chased||0})};});

B.add('strings',R.strings,S=>{const P=R.strings,ORDER=['chop','sweep','twin','crush'],HOLD=[[.42,-.42,1.75],[-.42,.42,1.75],[.2,-.2,1.15],[0,0,2.15]],v={cut:new Set(),dealt:0,id:null,limp:0,down:0};
 const taut=()=>{const q=S.atk;return !!q&&!q.n&&S.e.attack===q.a&&q.a.elapsed>=q.b.hits[0]*P.taut;};
 /* 머리 위 어둠에서 두 팔과 허리와 머리로 내려온 실 넷 */const at=i=>{const e=S.e,h=HOLD[i],tight=taut()&&S.atk.k===ORDER[i],w=tight?0:.16+.05*Math.sin(T()*1.7+i*2),Q=kit(),x=e.x+h[0],y=e.y+h[1];return[Q.V(e.x+h[0]*.35,5.8,e.y+h[1]*.35),Q.V(e.x+h[0]*.6+w,4.6,e.y+h[1]*.6-w),Q.V(e.x+h[0]*.85-w,3.2,e.y+h[1]*.85+w),Q.V(x,h[2]*.92,y)];};
 const show=()=>{const Q=kit();if(!Q)return;ORDER.forEach((k,i)=>{let s=Q.strands.find(s=>s.kind==='r4493-string'&&s.i===i&&s.life===Infinity);if(v.cut.has(k)||v.down>T()){if(s){for(const g of Q.cut(s,.72,.5))g.life=.9;}return;}if(!s)s=Q.strand({p:at(i),row:Q.S.D.K.thread,w:.05,rep:1.1,sway:0,speed:3,front:null,add:.1,kind:'r4493-string',i});if(!s)return;lay(s,at(i));const t=taut()&&S.atk.k===k;s.w+=((t?.13:.05)-s.w)*.35;s.w1=s.w;s.add+=((t?.55:.1)-s.add)*.35;if(t&&!s.tight)G(()=>{Q.pluck?.(s,.12);Q.noise(.05,.12,4200,2600,'highpass');});s.tight=t;});};
 return{v,every(){if(v.id!==(S.atk?.a.id||null)){v.id=S.atk?.a.id||null;v.dealt=0;}show();},
  tick(){const t=T();if(v.down){if(v.down>t){still(S);return true;}v.down=0;v.cut.clear();G(()=>{kit().chime(7,.7);kit().noise(.06,.3,3800,2400,'highpass');});S.rest=t+.9;return true;}if(v.limp>t){still(S);return true;}return false;},
  /* 실이 끊긴 공격은 다시 이어질 때까지 못 쓴다 */pick(d){const M=S.D.moves,L=ORDER.filter(k=>!v.cut.has(k)&&d<=M[k].to);if(!L.length)return null;const W=L.map(k=>(k===S.last[0]?.3:1)*M[k].w);let r=S.rnd()*W.reduce((a,b)=>a+b,0),i=0;while(i<L.length-1&&(r-=W[i])>0)i++;return L[i];},
  bound:()=>ORDER.find(k=>!v.cut.has(k))||null,shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(open||!taut())return null;const k=S.atk.k;v.dealt+=d;if(v.dealt<S.e.maxHp*P.knock)return null;v.dealt=0;v.cut.add(k);S.atk=null;S.e.attack=null;const t=T(),all=v.cut.size>=4;stats.snips=(stats.snips||0)+1;if(all){v.down=t+P.down;S.rest=v.down+.9;G(()=>window.__STORYWORLD_BOSS3D_R1590__.act(S.e,'stagger',{hold:P.down}));}else{v.limp=t+P.limp;S.rest=v.limp+.2;pose(S.e,'gap',.12,.06,P.limp);}show();
   G(()=>{const Q=kit();Q.chime(8,1);Q.clank(.6);glint(S.e.x,2,S.e.y,8,.22);Q.spray(S.e.x,1.6,S.e.y,Q.S.D.C.scrap,all?14:7,4,{leaf:true,s:.28});if(all)Q.thump(1);});return null;},
  lazy:()=>v.limp>T()||v.down>T(),hollow:()=>v.limp>T()||v.down>T()||!ORDER.some(k=>!v.cut.has(k)&&hyp(S.e,player)<=S.D.moves[k].to),busy:()=>v.limp>T()||v.down>T(),parried(){},
  leave(){v.cut.clear();v.limp=v.down=0;const Q=kit();if(Q)for(const s of Q.strands)if(s.kind==='r4493-string'){s.to=0;s.life=s.age+.4;}},inspect:()=>({cut:[...v.cut],down:v.down>T(),limp:v.limp>T(),snips:stats.snips||0})};});

B.add('sleepless',R.sleepless,S=>{const P=R.sleepless,v={shut:0,core:0,hit:false,ang:0,n:0,id:null},need=()=>P.n[S.stage]??4,show=()=>{const Q=kit();if(Q)Q.S.lids4494=v.core>T()?1:Math.min(1,v.shut/need());};
 /* 잔상: 그가 친 자리로 겹친 형상이 한 번 더 지나간다 */const echo=()=>{const Q=kit();if(!Q)return;const e=S.e,a=v.ang,c=Math.cos(a),s=Math.sin(a),x=e.x-c*.5,y=e.y-s*.5;for(let k=0;k<2;k++)Q.thing({x,y,cell:Q.S.D.C.ghost,s:2.6,base:true,rise:1,in:.12,out:.3,life:.78,a:k?.45:.8,tint:[1.15,1.05,1.45],flip:c-s<0,kind:'r4494-echo',i:k,move:q=>{const t=Math.max(0,Math.min(1,(q.age-.34-k*.05)/.2)),w=t*t;q.x=x+c*1.9*w;q.y=y+s*1.9*w;q.cell=q.age>.36?Q.S.D.C.reach:Q.S.D.C.ghost;}});Q.noise(.07,.5,300,900,'bandpass');};
 return{v,every(){const a=S.atk;if(a){if(v.id!==a.a.id){v.id=a.a.id;v.hit=false;v.n=0;}if(a.n===1&&v.n===0){v.n=1;v.ang=a.a.angle;if(a.k!=='twin')echo();}}show();},
  tick(){const t=T();if(v.core){if(v.core>t){still(S);return true;}v.core=0;v.shut=0;S.rest=t+.5;show();const Q=kit();if(Q){for(const q of Q.things)if(q.kind==='r4494-core')leave(q,.2);G(()=>Q.rumble(.8,.6));}}return false;},
  /* 잔상은 영웅을 따라 돌지 않는다 */seek(){const q=S.atk;return q&&q.n===1&&q.k!=='twin'?q.a.angle:Math.atan2(player.y-.15-S.e.y,player.x-S.e.x);},
  shape:(k,m)=>m,landed(){v.hit=true;if(v.shut>0){v.shut--;show();}},
  after(r){if(v.hit)return r;v.shut++;G(()=>kit().chime(7-v.shut,.6));return wake(r);},
  taken:(d,open)=>v.core>T()?P.deep:null,always:true,lazy:()=>v.core>T(),hollow:()=>v.core>T(),busy:()=>v.core>T(),parried(){v.shut+=1;v.hit=true;G(()=>kit().chime(7-v.shut,.6));if(v.shut>=need())wake(0,1.3);},
  leave(){v.shut=0;v.core=0;show();const Q=kit();if(Q)for(const q of Q.things)if(q.kind==='r4494-core')leave(q,.2);},inspect:()=>({shut:v.shut,core:v.core>T()})};
 function wake(r,more=0){if(v.shut<need())return r;v.core=T()+P.open+more;S.rest=v.core+.3;stats.cores=(stats.cores||0)+1;show();pose(S.e,'gap',.3,.08,P.open);G(()=>{const Q=kit(),e=S.e;Q.thing({x:e.x+.3,y:e.y+.3,h:1.35,cell:Q.S.D.C.core,s:1.05,in:.3,add:.35,kind:'r4494-core',move:(q,dt)=>{if(!kit())return;q.x=S.e.x+.3;q.y=S.e.y+.3;q.s=1.05+.12*Math.sin(T()*6);q.rot+=dt*1.2;}});Q.clank(1);glint(e.x,1.4,e.y,8,.24);});return S.rest;}});

B.who({'l305-boss':'piper','l301-boss':'read','mb-last302-v31231':'strings','l303-boss':'sleepless','u201-mid':'loop','u202-mid':'wall','u204-mid':'mask','u205-mid':'absorb','u206-mid':'rewind','u203-mid':'doors','u203-boss':'links'});
window.__STORYWORLD_BOSS_TRAIT_B_R4484__=Object.freeze({revision:'R4484',RULE:R});
})();
