/* R4513 8부 보스 여덟과 다시 꿰매진 교주의 고유 특성. 틀은 R4448(boss-trait-r4448.js), 작은 손은 R4504(boss-trait-d-r4504.js), 부르는 곳은 R4093(boss-duel-r4093.js).
 *  overheat 과부하 · 칩 제단 방화벽(cult01): 칩 셋이 지킨다. 쉬지 않고 베면 달아올라 하나씩 터지고, 다 터지면 크게 빈다. 손을 멈추면 처음으로 되돌아온다.
 *  choir 합창 · 네트워크 합창체(cult02): 노래로 이름 하나를 빨아들인다. 그동안 베면 돌아오고, 못 막으면 목소리가 늘어 이어 치는 수가 길어진다.
 *  before 뒤바뀐 차례 · ID 생체조 관리자(cult05): 영웅이 섰던 두 자리에 부서지는 소리가 먼저 나고, 그 자리를 거꾸로 된 차례로 친다.
 *  scale 저울 · 기계재판 집행핵(cult06): 몰아치면 탐욕, 손을 놓으면 방관으로 기운다. 끝까지 기울면 판결이 내려오고, 한동안 수평이면 멎는다.
 *  flinch 겁 · 한리안(cult03 앞): 잇달아 베이면 물러나 황금 판을 쏟는다. 바로 따라붙으면 궁지에 몰려 빈다.
 *  bulwark 방벽 · 백이온(cult03): 치기 직전에만 방벽이 내려간다. 그때 베면 깊고, 세게 베면 끊긴다.
 *  womb 배양막 · 적그리스도 배양좌(cult04 앞): 막 셋을 다 찢으면 덜 자란 채 깨어나 빠르지만 무르다. 얼마 뒤 다시 자란다.
 *  throne 하나의 뜻 · 교만의 사이보그 교주(cult04): 깨운 힘을 하나씩 쥐고 친다. 받아치거나 빈틈에 베면 그 뜻의 줄이 끊긴다. 정본 "수문장들의 힘들이 그의 의지 하나에".
 *  reborn 실밥 · 다시 꿰매진 교주: 신경선이 붙들어 두는 동안에는 얕다. 한 가닥씩 끊기고, 다 끊기면 무너졌다가 코어가 다시 꿰맨다.
 * 그림은 그 장면의 시트(R2964·R2965)에서만 가져온다. 끄기는 R4448 과 함께. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__,H=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_D_R4504__?.hand;if(!B?.add||!H||window.__STORYWORLD_BOSS_TRAIT_F_R4513__)return;
const{kit,T,G,hyp,pose,stats,still}=B.kit,{lay,gone,mix,near,glint,up,clock,burst,sweepUp,flag,halo,calling}=H,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 영웅 쪽 앞자리 */const front=(S,r)=>{const a=S.atk&&S.e.attack===S.atk.a?S.atk.a.angle:Math.atan2(player.y-S.e.y,player.x-S.e.x);return[S.e.x+Math.cos(a)*r,S.e.y+Math.sin(a)*r];},orbit=(S,i,n,r,sp)=>{const a=T()*sp+i*6.283/n;return[S.e.x+Math.cos(a)*r,S.e.y+Math.sin(a)*r,a];};
/* 튕겨 나가 떨어진다 */const fling=(kind,cell)=>(q,Q)=>{const a=Math.atan2(q.y-Q.S.e.y,q.x-Q.S.e.x);q.kind=kind;q.move=null;q.g=7;q.vh=3.2;q.vx=Math.cos(a)*2.6;q.vy=Math.sin(a)*2.6;q.spin=7;gone(q,.9);q.out=.4;G(()=>glint(q.x,q.h,q.y,5,.22));if(cell)G(()=>Q.spray(q.x,q.h,q.y,Q.S.D.C[cell],4,3.4,{s:.2}));};
const R=Object.freeze({
 /* n 칩 · thin 하나마다 얕아지는 몫 · full 이만큼 달아오르면(최대 체력의 몫) 하나 터진다, cool 초마다 식는 몫 · wait 손을 멈춘 때 · open 다 터진 뒤 */
 overheat:Object.freeze({name:'처음으로 되돌아오는 고리',n:3,thin:.93,full:.02,cool:.3,wait:5,open:2.4}),
 /* every 몇 번 치면 노래하나(국면마다) · sing 노래하는 때, cut 끊는 피해(최대 체력의 몫), open 끊긴 때 · max 목소리 · quick 이어 치는 사이, link 그 빈틈 · tired 목소리마다 더 비는 때 */
 choir:Object.freeze({every:Object.freeze([3,3,2]),sing:1.7,cut:.012,open:1.5,max:3,quick:.12,link:.4,tired:.45}),
 /* every 몇 번 치면 자리를 남기나 · gap 두 자리 사이, lead 그 뒤 칠 때까지 · quick 두 번째까지, link 첫 번째 뒤의 빈틈 · open 다 친 뒤 */
 before:Object.freeze({every:Object.freeze([3,3,2]),gap:.75,lead:.5,quick:.12,link:.45,open:1.3}),
 /* full 탐욕이 차는 피해(최대 체력의 몫), idle 방관이 차는 때(초) · band 이 안이 수평, calm 이만큼 이어지면 멎는다, open 그때 */
 scale:Object.freeze({greed:'거꾸로 그은 작전선',idle:'탑에서 내리꽂는 회로',full:.25,time:18,band:.23,calm:4.4,open:2.1}),
 /* hits 이만큼을 window 안에 베이면 물러난다 · far 물러나는 거리 · wait 그 안에 near 로 따라붙으면 궁지, open 그때 · cd 다시 겁먹기까지 */
 flinch:Object.freeze({name:'쏟아지는 황금 판',hits:3,window:2.4,far:3,wait:1.25,near:1.75,open:1.9,cd:6}),
 /* drop 치기 이만큼 앞서 내려간다 · thin 막은 동안, deep 내려간 동안 · cut 그때 이만큼 베면(최대 체력의 몫) 끊긴다, open 그때 */
 bulwark:Object.freeze({drop:.45,thin:.82,deep:1.5,cut:.01,open:1.8}),
 /* n 막 · thin 하나마다 · knock 빈틈에 이만큼이면 하나 · hatch 덜 자란 채 깨어 있는 때, pace 그동안 쉬는 몫, deep 베이는 몫 · grow 다시 자라는 때 */
 womb:Object.freeze({n:3,thin:.94,knock:.014,hatch:9,pace:.15,deep:1.4,grow:1}),
 /* wake 국면마다 깨운 힘 · every 몇 번에 한 번 쥐나 · hold 멈칫하는 때, at 예고의 어디서 · again 되풀이까지, half 그 세기 · heavy 무거운 세기, slow 더 비는 때 · knock 빈틈에 이만큼이면 줄 하나 · open 다 끊긴 때 */
 throne:Object.freeze({wake:Object.freeze([2,4,6]),names:Object.freeze(['coin','mask','skull','knife','mirror','sword']),how:Object.freeze(['halt','echo','heavy','heavy','halt','echo']),every:2,hold:.5,at:.68,again:.55,half:.62,heavy:1.25,slow:.6,thin:.975,knock:.018,open:2.5}),
 /* seams 국면마다 꿰맨 가닥 · knock 빈틈에 이만큼이면 하나, parry 받아치면 몇 · mend 몇 번 칠 때마다 하나 다시 · open 무너진 때 */
 reborn:Object.freeze({seams:Object.freeze([6,4,3]),thin:.965,knock:.016,parry:2,mend:4,open:2.7})});

B.add('overheat',R.overheat,S=>{const P=R.overheat,C=calling(S,P.name),dt=clock(),v={left:P.n,heat:0,last:T(),open:0};
 const show=()=>halo(S,'r4513-chip',v.left,(i,Q)=>({x:S.e.x,y:S.e.y,h:1.7,cell:Q.S.D.C.chip,s:.66,in:.25,add:.15,tint:[1.1,1.05,1],move:q=>{if(!kit())return;const on=q.i===v.left-1?v.heat:0,w=orbit(S,q.i,3,.95,.8),k=near(1/30,10);q.x+=(w[0]-q.x)*k;q.y+=(w[1]-q.y)*k;q.h=1.7+.14*Math.sin(w[2]*1.7)+.05*on*Math.sin(T()*47);q.rot=.1*Math.sin(T()*2+q.i)+.2*on*Math.sin(T()*39);q.s=.66*(1+.3*on);q.tint=[1.1+1.6*on,1.05-.35*on,1-.6*on];}}),fling('r4513-pop','spark'));
 return{v,every(){const d=dt();v.heat=Math.max(0,v.heat-P.cool*d);if(v.open&&v.open<=T()){v.open=0;v.left=P.n;v.last=T();G(()=>{kit().chime(2,.7);kit().clank(.8);});}show();},
  tick(){const t=T();if(v.open>t){still(S);return true;}if(C.up()){still(S);C.done();return true;}if(v.left<P.n&&t-v.last>P.wait&&!C.on())C.ask();return false;},spewed(){if(C.spewed()){v.left=Math.min(P.n,v.left+1);v.heat=0;v.last=T();up('restored');G(()=>kit().chime(1,1));}},
  shape:(k,m)=>m,after:r=>r,taken(d,open){v.last=T();if(v.open>T())return null;v.heat+=d/(S.e.maxHp*P.full);if(v.heat>=1){v.heat=0;v.left--;show();G(()=>{kit().clank(1);kit().noise(.14,.3,2600,400);});if(v.left<=0){v.open=T()+P.open;up('overheats');burst(S,P.open,'spark',{add:.5});}}return open?null:P.thin**v.left;},
  lazy:()=>v.open>T(),hollow:()=>v.open>T()||C.up(),busy:()=>v.open>T()||C.up(),parried(){v.heat=Math.min(.95,v.heat+.5);v.last=T();},leave(){v.left=P.n;v.heat=v.open=0;v.last=T();C.drop();sweepUp('r4513-chip');},inspect:()=>({left:v.left,heat:v.heat,open:v.open>T(),restored:stats.restored||0})};});

B.add('choir',R.choir,S=>{const P=R.choir,v={n:0,voices:0,sing:0,dealt:0,cut:0,chain:0,tired:false};
 const show=()=>halo(S,'r4514-voice',v.voices,(i,Q)=>({x:S.e.x,y:S.e.y,h:2,cell:Q.S.D.C.blank,s:.58,in:.3,tint:[1.15,1.02,1],move:q=>{if(!kit())return;const w=orbit(S,q.i,3,1.02,-.9),k=near(1/30,9);q.x+=(w[0]-q.x)*k;q.y+=(w[1]-q.y)*k;q.h=2+.16*Math.sin(T()*(v.chain?8:2.4)+q.i*2);q.rot=.14*Math.sin(T()*2.6+q.i);}}),fling('r4514-lost','spark'));
 /* 가장 가까운 이름표 하나가 그의 가슴으로 끌려온다 */const name=()=>G(()=>{const Q=kit(),L=Q.things.filter(q=>q.kind==='plate').sort((a,b)=>hyp(a,S.e)-hyp(b,S.e)),p=L[v.voices%Math.max(1,L.length)]||{x:player.x,y:player.y,h:1.6},x=p.x,y=p.y,h=p.h,t0=T();Q.thing({x,y,h,cell:Q.S.D.C.plate,s:1,in:.1,tint:[1.5,1.35,1.15],kind:'r4514-name',move:q=>{const k=clamp((T()-t0)/P.sing,0,1),s=k*k*(3-2*k);q.x=mix(x,S.e.x,s);q.y=mix(y,S.e.y,s);q.h=mix(h,1.7,s)+.5*Math.sin(k*3.14);q.rot=.3*Math.sin(T()*9)*k;q.s=1-.45*s;q.tint=[1.5-.5*k,1.35-.5*k,1.15-.2*k];}});}),drop=back=>G(()=>{for(const q of kit().things)if(q.kind==='r4514-name'&&q.life===Infinity){if(back){q.move=null;q.g=4;q.vh=2.4;q.vx=(player.x-S.e.x)*.8;q.vy=(player.y-S.e.y)*.8;q.spin=3;q.tint=[1.6,1.5,1.3];gone(q,.9);q.out=.4;}else gone(q,.15);}});
 return{chains:true,v,every:show,tick(){const t=T();if(v.cut>t){still(S);return true;}if(v.sing){still(S);if(t-v.sing<P.sing)return true;v.sing=0;drop(false);v.voices=Math.min(P.max,v.voices+1);v.chain=v.voices;up('sung');S.rest=t+.15;G(()=>{const Q=kit();Q.rumble(.8,.6);glint(S.e.x,1.8,S.e.y,6,.24);for(let i=0;i<v.voices;i++)Q.chime(1+2*i,.7);});return true;}return false;},
  shape:(k,m)=>v.chain>0?{...m,recovery:Math.min(m.recovery,P.link)}:m,
  after(r){if(v.chain>0){if(--v.chain===0)v.tired=true;return T()+P.quick;}if(v.tired){v.tired=false;v.n=0;return r+P.tired*v.voices;}if(++v.n<(P.every[S.stage]??P.every[0]))return r;v.n=0;v.sing=T();v.dealt=0;pose(S.e,'call',P.sing*.8,.14,.5);name();G(()=>{kit().noise(.08,P.sing,500,2200,'bandpass');kit().chime(3,.8);});return T()+P.sing+.2;},
  taken(d){if(v.sing){v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut){v.sing=0;drop(true);v.voices=Math.max(0,v.voices-1);v.cut=T()+P.open;up('saved');burst(S,P.open,'drop');G(()=>kit().chime(8,1));show();}}return null;},
  lazy:()=>v.cut>T()||!!v.sing,hollow:()=>v.cut>T()||!!v.sing,busy:()=>v.cut>T()||!!v.sing||v.chain>0,parried(){v.chain=0;v.tired=false;v.voices=Math.max(0,v.voices-1);},leave(){v.n=v.voices=v.sing=v.cut=v.chain=0;drop(false);sweepUp('r4514-voice');},inspect:()=>({voices:v.voices,sing:!!v.sing,cut:v.cut>T(),saved:stats.saved||0})};});

B.add('before',R.before,S=>{const P=R.before,v={n:0,at:0,plan:[],now:null,open:0},ang=p=>Math.atan2(p[1]-S.e.y,p[0]-S.e.x),spent=i=>G(()=>{for(const q of kit().things)if(q.kind==='r4515-fate'&&q.i===i&&q.life===Infinity){q.move=null;q.g=5;q.vh=2;q.spin=5;gone(q,.5);}});
 /* 결과가 먼저: 아무도 치지 않았는데 깨지고 울린다 */const mark=()=>{const i=v.plan.length,x=player.x,y=player.y;v.plan.push([x,y]);G(()=>{const Q=kit(),C=Q.S.D.C;Q.thing({x,y,h:.55,cell:i?C.glass:C.brick,s:.95,in:.06,front:0,tint:[1.35,1.4,1.6],kind:'r4515-fate',i,move:q=>{q.h=.55+.07*Math.sin(T()*3+i);q.rot=.12*Math.sin(T()*2.2+i*2);}});Q.spray(x,.4,y,C.glass,Q.low()?5:10,4.4,{s:.24});Q.spray(x,.3,y,C.brick,4,3.6,{s:.26});Q.thump(1);Q.chime(i?4:8,1);Q.shake(.16);});};
 return{chains:true,v,tick(){const t=T();if(v.open>t){still(S);return true;}if(!v.at)return false;still(S);if(v.plan.length<1)mark();if(v.plan.length<2&&t-v.at>=P.gap)mark();if(t-v.at<P.gap+P.lead)return true;v.at=0;S.rest=t;return false;},
  pick(){const p=!v.at&&v.plan.at(-1);return p?Math.hypot(p[0]-S.e.x,p[1]-S.e.y)>2.05?'crush':'chop':null;},bound(){return this.pick();},aim:()=>v.now?ang(v.now):undefined,seek:()=>v.now?ang(v.now):undefined,
  shape(k,m){if(v.at||!v.plan.length)return m;v.now=v.plan.pop();return v.plan.length?{...m,recovery:Math.min(m.recovery,P.link)}:m;},
  after(r){if(v.now){const i=v.plan.length;v.now=null;spent(i);if(i)return T()+P.quick;v.open=T()+P.open;up('undone');burst(S,P.open,'glass');return v.open+.25;}if(++v.n<(P.every[S.stage]??P.every[0]))return r;v.n=0;v.at=T();v.plan=[];up('foretold');pose(S.e,'call',P.gap,.14,.4);return T()+P.gap+P.lead+.05;},
  taken:()=>null,lazy:()=>v.open>T(),hollow:()=>!!v.at||v.open>T(),busy:()=>!!v.at||v.open>T()||v.plan.length>0,parried(){v.now=null;v.plan=[];spent(0);spent(1);},leave(){v.n=v.at=v.open=0;v.now=null;v.plan=[];sweepUp('r4515-fate');},inspect:()=>({plan:v.plan,marking:!!v.at,open:v.open>T()})};});

B.add('scale',R.scale,S=>{const P=R.scale,g=calling(S,P.greed),z=calling(S,P.idle),dt=clock(),v={t:0,calm:0,open:0,hit:0},busy=()=>v.open>T()||g.up()||z.up();
 const show=()=>halo(S,'r4516-pan',2,(i,Q)=>({x:S.e.x,y:S.e.y,h:1.8,cell:Q.S.D.C.chip,s:.7,in:.3,add:.1,tint:[1.1,1.1,1.2],move:q=>{if(!kit())return;const s=q.i?1:-1,k=near(1/30,9),c=clamp(v.calm/P.calm,0,1);q.x+=(S.e.x+s*.78-q.x)*k;q.y+=(S.e.y-s*.78-q.y)*k;q.h+=(1.85-s*.62*v.t-q.h)*k;q.rot=.06*Math.sin(T()*2+q.i);const hot=Math.max(0,s*v.t);q.tint=[1.1+1.3*hot+.5*c,1.1-.5*hot+.6*c,1.2-.7*hot+.4*c];}}));
 return{v,every(){const d=dt();if(!busy()&&!g.on()&&!z.on()&&G(()=>kit().S.mode,null)==='fight'){v.t=Math.max(-1,v.t-d/P.time);if(Math.abs(v.t)<P.band&&v.hit)v.calm+=d;else v.calm=0;}show();},
  tick(){const t=T();if(v.open>t||g.up()||z.up()){still(S);g.done();z.done();return true;}if(g.on()||z.on())return false;
   if(v.calm>=P.calm){v.calm=0;v.t=0;v.hit=0;v.open=t+P.open;up('evened');burst(S,P.open,'spark');G(()=>{kit().chime(4,1);kit().chime(8,.8);});return true;}if(v.t>=1)g.ask();else if(v.t<=-1)z.ask();return false;},
  spewed(){if(g.spewed()){v.t=v.calm=v.hit=0;up('greed');}else if(z.spewed()){v.t=v.calm=v.hit=0;up('sloth');}},shape:(k,m)=>m,after:r=>r,taken(d){if(!busy()){v.t=Math.min(1,v.t+d/(S.e.maxHp*P.full));v.hit=1;}return null;},
  lazy:()=>v.open>T(),hollow:busy,busy,parried(){v.t*=.5;},leave(){v.t=v.calm=v.open=v.hit=0;g.drop();z.drop();sweepUp('r4516-pan');},inspect:()=>({tilt:v.t,calm:v.calm,greed:stats.greed||0,idle:stats.sloth||0,open:v.open>T()})};});

B.add('flinch',R.flinch,S=>{const P=R.flinch,C=calling(S,P.name),v={at:0,to:null,hits:[],open:0,cd:0},arena=()=>G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(S.e),null);
 /* 영웅에게서 가장 멀어지는 자리 */const away=()=>{const e=S.e,a=Math.atan2(e.y-player.y,e.x-player.x),c=arena();let best=null,score=-1;for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1,1.5,-1.5])for(const r of[P.far,P.far*.75,P.far*.5]){const x=e.x+Math.cos(a+o)*r,y=e.y+Math.sin(a+o)*r;if([.35,.7,1].some(k=>G(()=>blocked(e.x+Math.cos(a+o)*r*k,e.y+Math.sin(a+o)*r*k,.3),true))||c&&Math.hypot(x-c.x,y-c.y)>4.8)continue;const s=Math.hypot(x-player.x,y-player.y);if(s>score){score=s;best=[x,y];}}return best;};
 return{v,tick(){const t=T(),e=S.e;if(v.open>t){still(S);return true;}if(C.up()){still(S);if(C.done())v.cd=t+P.cd;return true;}if(!v.at)return false;still(S);const el=t-v.at;if(v.to){const dx=v.to[0]-e.x,dy=v.to[1]-e.y,l=Math.hypot(dx,dy),r=l>.3?.3/l:1;if(l>.02&&!G(()=>blocked(e.x+dx*r,e.y+dy*r,.28),false)){e.x+=dx*r;e.y+=dy*r;}}
   if(el<.5)return true;if(hyp(e,player)<=P.near){/* 궁지에 몰렸다 */v.at=0;v.cd=t+P.cd;v.open=t+P.open;up('cornered');burst(S,P.open,'gold');return true;}if(el>=P.wait){v.at=0;v.cd=t+P.cd;C.ask();}return true;},
  spewed(){C.spewed();},shape:(k,m)=>m,after:r=>r,taken(d){const t=T();if(v.at||v.open>t||C.on()||C.up()||t<v.cd||d<S.e.maxHp*.001)return null;v.hits=v.hits.filter(q=>t-q<P.window);if(!v.hits.length||t-v.hits.at(-1)>.08)v.hits.push(t);if(v.hits.length<P.hits)return null;
   v.hits=[];v.at=t;v.to=away();S.atk=null;S.e.attack=null;S.rest=t+P.wait+.3;up('fled');G(()=>{const Q=kit();Q.noise(.1,.35,3200,900,'bandpass');Q.spray(S.e.x,.3,S.e.y,Q.S.D.C.gold,6,3.4,{s:.22});});return null;},
  lazy:()=>v.open>T(),hollow:()=>!!v.at||v.open>T()||C.up()||C.on(),busy:()=>!!v.at||v.open>T()||C.up(),parried(){v.hits=[];},leave(){v.at=v.open=v.cd=0;v.hits=[];C.drop();},inspect:()=>({fled:!!v.at||v.open>T()&&v.cd>T(),open:v.open>T()})};});

B.add('bulwark',R.bulwark,S=>{const P=R.bulwark,v={id:null,dealt:0,open:0},down=()=>{const q=S.atk;if(!q||S.e.attack!==q.a||q.n)return false;const l=q.b.hits[0]-q.a.elapsed;return l<=P.drop&&l>-.05;};
 const show=()=>{const Q=kit();if(!Q)return;const low=v.open>T()||down()||!!(S.atk&&S.e.attack===S.atk.a&&S.atk.a.elapsed>S.atk.b.hits[0]-.05);let q=Q.things.find(q=>q.kind==='r4518-wall'&&q.life===Infinity);if(!q){const p=front(S,.95);q=Q.thing({x:p[0],y:p[1],cell:Q.S.D.C.barrier,s:1.9,base:true,rise:0,riseTo:1,speed:9,in:.15,a:.8,front:0,add:.1,tint:[1.15,1.05,.9],kind:'r4518-wall',move:q=>{if(!kit())return;const w=front(S,.95),k=near(1/30,14);q.x+=(w[0]-q.x)*k;q.y+=(w[1]-q.y)*k;}});}if(!q)return;const to=low?0:1;if(q.riseTo!==to){q.riseTo=to;G(()=>to?kit().clank(.6):kit().noise(.06,.25,1800,500,'bandpass'));}};
 return{v,every(){if(v.id!==(S.atk?.a.id||null)){v.id=S.atk?.a.id||null;v.dealt=0;}show();},tick(){if(v.open>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(down()){v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut){v.dealt=0;v.open=T()+P.open;up('breached');burst(S,P.open,'gold');G(()=>{kit().clank(1.4);kit().shake(.2);});}return P.deep;}return open?null:P.thin;},
  lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){},leave(){v.open=0;v.id=null;const Q=kit();if(Q)for(const q of Q.things)if(q.kind==='r4518-wall'){q.riseTo=0;gone(q,.4);}},inspect:()=>({down:down(),open:v.open>T()})};});

B.add('womb',R.womb,S=>{const P=R.womb,v={n:P.n,dealt:0,hatch:0,open:0,grow:0},raw=()=>!!v.hatch&&!v.grow,hoop=window.__STORYWORLD_BOSS_SCENES_R2961__?.kit?.hoop,
 /* 몸을 감싼 막: 저마다 기운 고리 셋, 숨 쉬듯 부푼다 */at=i=>{const k=i>>1,e=S.e,b=1+.06*Math.sin(T()*2.2+k);return hoop(e.x,e.y,(.78+.1*k)*b,T()*(k%2?-.5:.45)+(i&1)*3.1416+k*1.1,3.3,.55+.5*k,1.05+.5*k);};
 const show=()=>{const Q=kit();if(!Q||!hoop)return;const L=Q.strands.filter(s=>s.kind==='r4519-skin'&&s.life===Infinity);for(const s of L)if(s.i>=v.n*2){s.kind='r4519-torn';const m=Q.bez(s.p,.5);glint(m[0],m[1],m[2],4,.22);for(const g of Q.cut(s,.5,.6)||[])g.life=.8;}for(let i=0;i<v.n*2;i++){const s=L.find(s=>s.i===i);if(s)lay(s,at(i));else Q.strand({p:at(i),row:Q.S.D.K.nerve,w:.36,w1:.3,rep:.3,grow:1,flow:.6,sway:0,speed:5,add:.25,a:.9,kind:'r4519-skin',i,front:i&1?1:0});}},
  tear=()=>{if(v.hatch||v.n<=0)return;v.n--;v.dealt=0;up('torn');G(()=>{kit().noise(.12,.3,1400,300);kit().clank(.5);});show();if(v.n===0){v.hatch=T()+1.1+P.hatch;v.open=T()+1.1;up('hatched');burst(S,1.1,'bit');G(()=>kit().rumble(1,.9));}};
 return{v,every(){const t=T();if(v.hatch&&v.hatch<=t&&!v.grow&&!S.atk){v.grow=t+P.grow;pose(S.e,'call',P.grow*.7,.14,.3);G(()=>kit().noise(.1,P.grow,300,1200,'bandpass'));}if(v.grow&&v.grow<=t){v.grow=v.hatch=0;v.n=P.n;}show();},tick(){if(v.open>T()||v.grow){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>raw()?T()+(r-T())*P.pace:r,
  taken(d,open){if(raw())return P.deep;if(!open)return P.thin**v.n;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock)tear();return null;},lazy:()=>v.open>T()||!!v.grow,hollow:()=>v.open>T()||!!v.grow,busy:()=>v.open>T()||!!v.grow,parried:tear,leave(){v.n=P.n;v.dealt=v.hatch=v.open=v.grow=0;sweepUp('r4519-skin');},inspect:()=>({skins:v.n,hatched:raw()})};});

/* 다시 꿰매진 모습 */const reborn=S=>{const P=R.reborn,max=()=>P.seams[S.stage]??P.seams[0],v={n:null,dealt:0,open:0,hit:0},show=()=>flag('seam4521',v.open>T()?0:v.n),snap=k=>{if(v.open>T())return;v.n=Math.max(0,v.n-k);v.dealt=0;up('unsewn');show();if(!v.n){v.open=T()+P.open;up('collapses');burst(S,P.open,'bit');G(()=>{kit().thump(1.3);kit().shake(.3);});}};
 return{v,every(){if(v.n===null)v.n=max();v.n=Math.min(v.n,max());if(v.open&&v.open<=T()){v.open=0;v.n=max();v.hit=0;G(()=>{kit().rumble(1,.9);kit().noise(.1,.8,500,1700,'bandpass');});}show();},tick(){if(v.open>T()){still(S);return true;}return false;},shape:(k,m)=>m,
  after(r){if(++v.hit%P.mend===0&&v.n<max()){v.n++;G(()=>kit().noise(.07,.3,500,1700,'bandpass'));}return r;},taken(d,open){if(v.open>T())return null;if(!open)return P.thin**(v.n||0);v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock)snap(1);return null;},
  lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){snap(P.parry);},leave(){v.n=null;v.open=v.dealt=0;flag('seam4521',undefined);},inspect:()=>({form:'reborn',seams:v.n??max(),open:v.open>T()})};};
B.add('throne',R.throne,S=>{if(S.e.id==='cult04:final-boss')return reborn(S);const P=R.throne,max=()=>P.wake[S.stage]??P.wake[0],v={awake:null,stage:0,c:0,g:-1,turn:0,stall:0,held:false,dealt:0,open:0},show=()=>{flag('will4520',v.open>T()?0:v.awake);flag('grip4520',v.g);},snap=()=>{if(!(v.awake>0)||v.open>T())return;v.awake--;v.dealt=0;v.g=-1;up('unwilled');show();G(()=>{kit().clank(.8);kit().chime(1+v.awake,.8);});if(!v.awake){v.open=T()+P.open;up('dethroned');burst(S,P.open,'bit');G(()=>kit().thump(1.2));}};
 return{v,every(){const q=S.atk,t=T();if(v.awake===null||v.stage!==S.stage){v.stage=S.stage;v.awake=max();}if(v.open&&v.open<=t){v.open=0;v.awake=max();G(()=>{kit().chime(2,.9);kit().rumble(.8,.7);});}
   /* 멈칫 */if(q&&S.e.attack===q.a&&v.g>=0&&P.how[v.g]==='halt'&&!q.n){if(!v.held&&q.a.elapsed>=q.b.hits[0]*P.at){v.held=true;v.stall=t+P.hold;v.mark=q.a.elapsed;G(()=>kit().noise(.05,.18,3000,900,'bandpass'));}if(v.stall>t)q.a.elapsed=v.mark;}show();},
  tick(){if(v.open>T()){still(S);return true;}return false;},shape(k,m){v.g=-1;v.held=false;v.stall=0;if(++v.c%P.every||!(v.awake>0))return m;v.g=v.turn++%v.awake;const h=P.how[v.g];G(()=>kit().chime(1+v.g,.8));return h==='echo'?m.again?m:{...m,again:P.again,shape2:m.shape,k:m.k*P.half}:h==='heavy'?{...m,k:m.k*P.heavy,recovery:m.recovery+P.slow}:m;},
  after(r){v.g=-1;return r;},taken(d,open){if(v.open>T())return null;if(!open)return P.thin**(v.awake||0);v.dealt+=d;if(v.dealt>=S.e.maxHp*P.knock)snap();return null;},lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){if(v.g>=0)snap();v.g=-1;},
  leave(){v.awake=null;v.open=v.c=v.turn=0;v.g=-1;flag('will4520',undefined);flag('grip4520',undefined);},inspect:()=>({awake:v.awake??max(),grip:v.g>=0?P.names[v.g]:null,open:v.open>T()})};});

B.who({'c101-mid':'overheat','c102-boss':'choir','c105-mid':'before','c106-mid':'scale','c103-mid':'flinch','c103-boss':'bulwark','c104-mid':'womb','c104-boss':'throne'});
window.__STORYWORLD_BOSS_TRAIT_F_R4513__=Object.freeze({revision:'R4513',RULE:R});
})();
