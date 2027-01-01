/* R4591~R4598 사몽 앞 여덟 보스의 고유 특성. 틀은 R4448(boss-trait-r4448.js), 부르는 곳은 R4093(boss-duel-r4093.js), 이름표는 보스의 이름이 아니라 대면 구역(sz115-…).
 * 사몽의 대면은 체력으로 끝나지 않고 진술과 매듭으로 끝난다. 그래서 보상은 피해가 아니라 '진술을 풀 수 있는 조용한 틈'이다: 방법대로 하면 그가 서 있기만 한다.
 *  sew 꿰맴 · 봉합부인(S01-5): 친 자리마다 실을 꿰매 둔다. 셋이 모이면 한꺼번에 잡아당겨 가위가 온다. 꿰맨 자리를 밟으면 끊기고, 셋을 끊으면 바늘이 빈다.
 *  lamps 꺼지는 등 · 순찰자(S02-8): 칠 때마다 등이 하나씩 꺼진다. 꺼진 등 곁에 서 있으면 다시 켜지고, 셋을 켜면 그가 눈이 부시다. 다 꺼지면 어둠 속에서 열쇠가 온다.
 *  restand 다시 섬 · 검은 고리(S03-7): 빈틈에 세게 베면 쓰러지고, 줄이 다시 세운다. 설 때마다 빨라지지만 줄도 하나씩 끊긴다. 셋째는 오래 눕는다.
 *  drain 빨아들임 · 강재헌 13층(S04-11): 주먹으로 영웅을 끌어당긴다. 끌려가면 힘을 빼앗고, 멀리서 버티면 삼킬 것이 없어 목이 막힌다.
 *  chairs 의자 셈 · 강재헌 16층(S04-14): 의자 셋 가운데 하나에 불이 켜진다. 셈이 끝날 때 거기 있으면 그가 빈손이 되고, 아니면 의자가 날아온다.
 *  palin 되감김 · 교주의 인장(S05-6): 셋을 치고, 그 셋을 거꾸로 되감아 다시 친다. 본 것을 거꾸로 떠올려 모두 피하면 인장이 깨진다.
 *  halves 두 절반 · 상대 초인(S06-5): 방의 오른쪽은 그의 것, 왼쪽은 우리 것이다. 우리 절반으로 꾀어 오면 깊이 베이고 포구가 하나씩 꺼진다.
 *  queue 명령 차례 · 검은 명령선(S06-23): 다음 세 명령이 머리 위에 그대로 보인다. 둘 넘게 헛되면 명령이 꼬인다.
 * 그림은 그 장면의 시트(R2966·R2967)에서만. 체력·진술·예고·소리 음량은 그대로. 끄기는 R4448 과 함께. 빛의 뜻: 붉음 = 위험, 금 = 안전과 기회. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__,H=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_D_R4504__?.hand;if(!B?.add||!H||window.__STORYWORLD_BOSS_TRAIT_G_R4591__)return;
const{kit,T,G,hyp,pose,stats,still}=B.kit,{lay,gone,mix,near,glint,up,clock,burst,sweepUp,halo,calling}=H,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const GOLD=[1.75,1.4,.62],RED=[1.7,.55,.42],DIM=[.6,.6,.7];
const R=Object.freeze({
 /* n 이만큼 모이면 당긴다 · step 밟는 거리 · cut 이만큼 끊으면 open 동안 빈다 · reach 꿰매는 자리, aside 영웅에게서 비켜난 각(서 있기만 해서는 안 밟힌다) */
 sew:Object.freeze({name:'재단 가위',n:3,step:.8,cut:3,open:2.3,reach:2.3,aside:1.25}),
 /* r 등의 자리 · near 곁, hold 서 있는 때 · n 다시 켜면 · open 눈부신 때 */
 lamps:Object.freeze({name:'열쇠 꾸러미',at:Object.freeze([-1.25,0,1.25]),r:3,near:1.05,hold:.75,n:3,open:2.3}),
 /* knock 빈틈에 이만큼(최대 체력의 몫) · open 쓰러진 때(차례로) · pace 설 때마다 짧아지는 쉼 */
 restand:Object.freeze({knock:.012,open:Object.freeze([1.7,1.7,3.3]),pace:.72}),
 /* every 몇 번 치면 · sec 빨아들이는 때, pull 초당 끌리는 칸 · far 이보다 멀면 막힌다, close 이보다 가까우면 빼앗긴다 · max 빼앗은 힘, pace 하나마다 빨라짐 · open */
 drain:Object.freeze({name:'바닥에서 뻗은 손',every:Object.freeze([3,3,2]),sec:2.1,pull:1.35,far:2.7,close:2.15,max:2,pace:.82,open:2.1}),
 /* sec 셈 · near 앉은 것으로 보는 거리 */
 chairs:Object.freeze({name:'한 사람만 남는 의자',every:Object.freeze([3,3,2]),at:Object.freeze([-1.6,0,1.6]),r:2.7,sec:2.3,near:1.05,open:2.3}),
 /* n 한 벌 · quick 되감는 사이, link 그 빈틈 · open 모두 피한 때, tired 아니면 */
 palin:Object.freeze({n:3,hush:.7,quick:.15,link:.5,open:2.4,tired:.8}),
 /* band 가운데 금 · full 우리 절반에 이만큼 있으면 멎는다, leak 제 절반에서 새는 몫 · deep/thin 절반마다 베이는 몫 · every 몇 번 치면 제 절반으로 물러난다 */
 halves:Object.freeze({name:'내리꽂는 부유 포구',band:.25,full:5,leak:.3,deep:1.25,thin:.8,every:4,back:.9,open:2.5}),
 /* n 보이는 명령 · quick·link 이어 치는 사이 · jam 이만큼 헛되면 · tired 아니면 */
 queue:Object.freeze({name:'목덜미를 죄는 선',n:3,quick:.3,link:.7,jam:2,open:2.2,tired:1})});

const dais=()=>G(()=>window.__STORYWORLD_DREAM_BOSS_R2966__.seat(),null)||{x:15.5,y:15.5};
/* 걸어서 갈 수 있는 자리: 대면 자리 둘레에서 본디 방향·거리에 가장 가까운 곳 */const spot=(a,r)=>{const Q=kit();for(const o of[0,.25,-.25,.5,-.5])for(const q of[r,r-.4,r+.4,r-.8]){const[x,y]=Q.around(a+o,q);if(!G(()=>blocked(x,y,.32),true))return[x,y];}return Q.around(a,Math.max(1.4,r-1.2));};
/* 바닥에서 위로 선 빛기둥 하나: 먼 데서도 그 자리가 읽힌다 */const pillar=(x,y,kind,i,o={})=>G(()=>{const Q=kit();return Q.strand({p:[[x,.05,y],[x,1,y],[x,2,y],[x,3.1,y]].map(p=>Q.V(...p)),row:Q.S.D.K.beam,w:.7,w1:.3,grow:0,speed:4,sway:0,rep:.2,flow:.2,a:.55,add:.5,kind,i,...o});});
/* 이름이 같은 것들 */const all=(where,kind)=>{const Q=kit();return Q?Q[where].filter(q=>q.kind===kind&&q.life===Infinity):[];},one=(where,kind,i)=>all(where,kind).find(q=>q.i===i);
/* 특성 하나의 뼈대. v.open 까지는 서 있기만 한다. o 에는 그 보스만의 것만 적는다 */
const frame=(S,v,o)=>{v.open=0;const C=o.call?calling(S,o.call):null,open=()=>v.open>T(),held=()=>open()||!!C?.up()||!!o.held?.();
 v.win=(sec,cell,name)=>{v.open=T()+sec;up(name);burst(S,sec,cell);G(()=>{const Q=kit();Q.chime(5,.9);Q.chime(9,.7);});};v.C=C;
 return{chains:!!o.chains,v,every(){o.every?.();},tick(dt){if(open()){still(S);return true;}if(C?.up()){still(S);C.done();return true;}if(o.held?.()){still(S);return true;}return o.tick?.(dt)||false;},spewed(){if(C?.spewed())o.came?.();},shape:o.shape||((k,m)=>m),after:r=>o.after?o.after(r):r,
  taken:(d,k)=>open()?null:o.taken?.(d,k)??null,lazy:()=>open()||!!o.soft?.(),hollow:held,busy:()=>held()||!!o.linked?.()/* C.on() 은 넣지 않는다: 부른 장면 공격이 이 답을 보고 나온다 */,parried(){o.parried?.();},landed(){v.hit=true;o.landed?.();},struck(a){o.struck?.(a);},leave(){v.open=0;C?.drop();o.leave();},
  inspect:()=>({open:open(),...o.look()}),...o.more};};
const turn=(P,S)=>P.every[S.stage]??P.every[0];

B.add('sew',R.sew,S=>{const P=R.sew,v={L:[],cut:0,id:0,hit:false};
 const path=q=>{const Q=kit(),e=S.e,w=.05*Math.sin(T()*3+q.i);return[Q.V(q.x,.12,q.y),Q.V(mix(q.x,e.x,.3),.9+w,mix(q.y,e.y,.3)),Q.V(mix(q.x,e.x,.7),1.5-w,mix(q.y,e.y,.7)),Q.V(e.x,1.35,e.y)];};
 const sew=a=>G(()=>{const Q=kit();let x=S.e.x,y=S.e.y;a+=(v.id%2?-1:1)*P.aside;for(const[r,o]of[[P.reach,0],[1.8,0],[P.reach,.5],[P.reach,-.5],[1.8,2.4],[1.8,-2.4],[1.4,3.1]]){x=S.e.x+Math.cos(a+o)*r;y=S.e.y+Math.sin(a+o)*r;if(!blocked(x,y,.3))break;}const q={x,y,i:++v.id,at:T()};v.L.push(q);Q.strand({p:path(q),row:Q.S.D.K.thread,w:.3,w1:.16,grow:0,speed:5,sway:0,rep:.3,flow:.4,front:1,kind:'r4591-seam',i:q.i});
  Q.thing({x,y,h:.4,cell:Q.S.D.C.apron,s:.85,in:.15,front:0,tint:GOLD,kind:'r4591-patch',i:q.i,move:t=>{t.h=.4+.05*Math.sin(T()*3+t.i);t.rot=.1*Math.sin(T()*2+t.i);}});Q.noise(.07,.22,3200,1200);});
 const drop=(q,snap)=>G(()=>{const Q=kit(),s=one('strands','r4591-seam',q.i),t=one('things','r4591-patch',q.i);if(s){s.kind='r4591-cut';if(snap)for(const g of Q.cut(s,.35,.9)||[])g.life=.7;gone(s,.5);}if(t){t.kind='r4591-off';t.move=null;t.g=5;t.vh=2.2;t.spin=4;gone(t,.6);}});
 return frame(S,v,{call:P.name,struck(a){if(v.L.length<P.n)sew(a);},every(){for(const q of v.L){const s=one('strands','r4591-seam',q.i);if(s)lay(s,path(q));}if(v.open>T())return;
   for(const q of[...v.L])if(T()-q.at>.35&&hyp(q,player)<P.step){v.L.splice(v.L.indexOf(q),1);drop(q,true);v.cut++;up('torn');G(()=>{kit().chime(1+v.cut,.9);glint(q.x,.5,q.y,5,.22);});if(v.cut>=P.cut){v.cut=0;for(const w of v.L)drop(w,true);v.L=[];v.win(P.open,'petal','unsewed');break;}}},
  tick(){if(v.L.length>=P.n&&!v.C.on()&&T()-v.L.at(-1).at>1.6)v.C.ask();return false;},came(){for(const q of v.L)drop(q,false);v.L=[];v.cut=0;up('pulled');},
  leave(){v.L=[];v.cut=0;sweepUp('r4591-seam');sweepUp('r4591-patch');},look:()=>({seams:v.L.length,at:v.L.map(q=>[q.x,q.y]),torn:stats.torn||0})});});

B.add('lamps',R.lamps,S=>{const P=R.lamps,dt=clock(),v={lit:null,warm:0,relit:0,at:null,hit:false};
 const show=()=>{const Q=kit();if(!Q)return;if(!v.lit){v.lit=[true,true,true];v.at=P.at.map(a=>spot(a,P.r));}const C=Q.S.D.C;
  v.at.forEach(([x,y],i)=>{let q=one('things','r4592-lamp',i);if(!q)q=Q.thing({x,y,h:1.5,cell:C.tube,s:1.25,in:.3,front:0,kind:'r4592-lamp',i,move:()=>{}});if(!q)return;const on=v.lit[i],k=on?1:i===v.who?v.warm:0,f=on?1:.5+.5*Math.sin(T()*(9+30*k)+i);q.cell=on||k*f>.55?C.tube:C.dim;q.tint=on?[1.15,1.3,1.2]:k>0?[.8+.95*k,.75+.65*k,.7-.1*k]:[1.05,.5,.46];q.h=1.5+.03*Math.sin(T()*2+i);
   const s=one('strands','r4592-beam',i);if(on&&!s)pillar(x,y,'r4592-beam',i,{a:.3});else if(!on&&s){s.kind='r4592-out';gone(s,.25);}});};
 return frame(S,v,{call:P.name,every(){const d=dt();show();if(!v.lit||v.open>T())return;let who=-1;v.at.forEach((p,i)=>{if(!v.lit[i]&&Math.hypot(p[0]-player.x,p[1]-player.y)<P.near)who=i;});if(who!==v.who){v.who=who;v.warm=0;}if(who<0)return;v.warm+=d/P.hold;
   if(v.warm>=1){v.lit[who]=true;v.warm=0;v.who=-1;v.relit++;up('relit');G(()=>{kit().chime(2+v.relit*2,1);glint(v.at[who][0],1.5,v.at[who][1],7,.24);});if(v.relit>=P.n){v.relit=0;v.lit=[true,true,true];v.win(P.open,'spark','dazzled');}}},
  struck(){if(!v.lit)return;let far=-1,best=-1;v.at.forEach((p,i)=>{const d=Math.hypot(p[0]-player.x,p[1]-player.y);if(v.lit[i]&&d>best){best=d;far=i;}});if(far<0)return;v.lit[far]=false;G(()=>{const Q=kit();Q.noise(.06,.2,2600,500);Q.spray(v.at[far][0],1.4,v.at[far][1],Q.S.D.C.grit,4,2.4,{s:.16});});},
  tick(){if(v.lit&&!v.lit.some(Boolean)&&!v.C.on())v.C.ask();return false;},came(){v.lit=[true,true,true];v.relit=0;up('darkness');},
  leave(){v.lit=null;v.relit=v.warm=0;sweepUp('r4592-lamp');sweepUp('r4592-beam');},look:()=>({lit:v.lit?v.lit.filter(Boolean).length:3,dark:v.lit?v.at.filter((p,i)=>!v.lit[i]):[],relit:v.relit})});});

B.add('restand',R.restand,S=>{const P=R.restand,v={falls:0,dealt:0,hit:false,last:0};
 const at=i=>{const Q=kit(),e=S.e,s=i-1,low=v.open>T()?.7:0,w=.06*Math.sin(T()*2.3+i*2);return[Q.V(e.x+s*.9,6.6,e.y-s*.9-.4),Q.V(e.x+s*.7+w,4.9,e.y-s*.7),Q.V(e.x+s*.45,3.3-low,e.y-s*.45+w),Q.V(e.x+s*.26,2.05-low,e.y-s*.26)];};
 const show=()=>{const Q=kit();if(!Q)return;const n=3-(v.falls%3||(v.open>T()&&v.falls?3:0));for(const s of all('strands','r4593-wire')){if(s.i>=n){s.kind='r4593-cut';for(const g of G(()=>Q.cut(s,.7,.8),[])||[])g.life=.9;gone(s,.5);}else lay(s,at(s.i));}for(let i=0;i<n;i++)if(!one('strands','r4593-wire',i))Q.strand({p:at(i),row:Q.S.D.K.wire,w:.17,w1:.13,grow:0,speed:3,sway:0,rep:.3,front:0,kind:'r4593-wire',i});};
 return frame(S,v,{every(){show();if(!(v.open>T()))v.dealt=Math.max(0,v.dealt);},after:r=>{v.dealt=0;const n=v.falls%3;return n?T()+(r-T())*P.pace**n:r;},
  taken(d,open){if(!open)return null;v.dealt+=d;if(v.dealt<S.e.maxHp*P.knock)return null;v.dealt=0;v.falls++;const i=(v.falls-1)%3;v.win(P.open[i],'plaster','fell');show();G(()=>{const Q=kit();Q.thump(1.2);Q.shake(.2);Q.low()||Q.spray(S.e.x,.3,S.e.y,Q.S.D.C.bit,6,3,{s:.22});});return null;},
  leave(){v.falls=v.dealt=0;sweepUp('r4593-wire');},look:()=>({falls:v.falls})});});

B.add('drain',R.drain,S=>{const P=R.drain,dt=clock(),v={n:0,at:0,power:0,hit:false};
 const path=i=>{const Q=kit(),e=S.e,p=player,w=.22*Math.sin(T()*6+i*2.1),c=i?-1:1;return[Q.V(p.x,1.1,p.y),Q.V(mix(p.x,e.x,.33)+w*c,1.5,mix(p.y,e.y,.33)-w*c),Q.V(mix(p.x,e.x,.67)-w*c,1.75,mix(p.y,e.y,.67)+w*c),Q.V(e.x,1.7,e.y)];};
 const show=()=>{halo(S,'r4594-can',v.power,(i,Q)=>({x:S.e.x,y:S.e.y,h:1.9,cell:Q.S.D.C.full,s:.62,in:.3,add:.15,tint:[1.3,1.5,1.7],move:q=>{if(!kit())return;const a=T()*1.1+q.i*3.14,k=near(1/30,9);q.x+=(S.e.x+Math.cos(a)*.95-q.x)*k;q.y+=(S.e.y+Math.sin(a)*.95-q.y)*k;q.h=1.85+.12*Math.sin(a*1.6);q.rot=.14*Math.sin(T()*2+q.i);}}));
  for(let i=0;i<2;i++){let s=one('strands','r4594-pull',i);if(v.at&&!s)s=G(()=>kit().strand({p:path(i),row:kit().S.D.K.red,w:.36,w1:.6,grow:0,speed:5,sway:0,rep:.3,flow:2.4,front:1,kind:'r4594-pull',i}));if(s&&v.at)lay(s,path(i));else if(s){s.kind='r4594-off';gone(s,.25);}}};
 const stop=()=>{v.at=0;v.n=0;};
 return frame(S,v,{call:P.name,held:()=>!!v.at,every(){const d=dt();if(v.at&&!(v.open>T())){const l=hyp(S.e,player)||1;if(l>1.2){const s=P.pull*d,x=player.x+(S.e.x-player.x)/l*s,y=player.y+(S.e.y-player.y)/l*s;if(!G(()=>blocked(x,y,.28),true)){player.x=x;player.y=y;}}
    if(T()-v.at>=P.sec){const far=l>=P.far,close=l<=P.close;stop();if(far){v.power=0;v.win(P.open,'glass','choked');G(()=>kit().noise(.12,.4,500,160));}else if(close){v.power=Math.min(P.max,v.power+1);up('drained');v.C.ask();}else S.rest=T()+.5;}}show();},
  after(r){r=T()+(r-T())*P.pace**v.power;if(++v.n<turn(P,S))return r;v.at=T();pose(S.e,'call',P.sec*.85,.14,.5);G(()=>{const Q=kit();Q.noise(.1,P.sec,300,1500,'bandpass');Q.rumble(.7,P.sec*.6);});return T()+P.sec+.3;},
  parried(){stop();},leave(){stop();v.power=0;sweepUp('r4594-can');sweepUp('r4594-pull');},look:()=>({pull:!!v.at,power:v.power})});});

B.add('chairs',R.chairs,S=>{const P=R.chairs,v={n:0,at:0,k:0,turn:0,L:null,beat:0,hit:false};
 const clear=()=>{sweepUp('r4595-chair');sweepUp('r4595-beam');v.at=0;v.n=0;};
 const start=()=>G(()=>{const Q=kit(),C=Q.S.D.C;v.at=T();v.beat=0;v.L=P.at.map(a=>spot(a,P.r));v.k=(v.turn=(v.turn+2)%3);/* 난수 없이 돌아가며: 바로 앞의 것과 늘 다르다 */v.L.forEach(([x,y],i)=>{const on=i===v.k;Q.thing({x,y,cell:[C.chairA,C.chairB,C.chairC][i],s:1.5,base:true,rise:0,riseTo:1,speed:7,in:.1,front:0,tint:on?GOLD:RED,kind:'r4595-chair',i,move:q=>{const u=clamp((T()-v.at)/P.sec),b=.5+.5*Math.sin(T()*(6+14*u));q.tint=on?GOLD.map(c=>c*(.85+.35*b)):RED.map(c=>c*(.55+.2*b));}});if(on)pillar(x,y,'r4595-beam',0,{a:.6});});Q.clank(.7);});
 return frame(S,v,{call:P.name,held:()=>!!v.at,every(){if(!v.at||v.open>T())return;const u=(T()-v.at)/P.sec,b=Math.floor(u*u*3+u*3);if(b>v.beat){v.beat=b;G(()=>kit().chime(Math.min(8,b+1),.8));}if(u<1)return;const[x,y]=v.L[v.k],ok=Math.hypot(x-player.x,y-player.y)<=P.near;clear();if(ok)v.win(P.open,'drop','seated');else{up('unseated');v.C.ask();}},
  after(r){if(++v.n<turn(P,S))return r;start();pose(S.e,'call',P.sec*.85,.14,.5);return T()+P.sec+.3;},parried(){clear();},leave(){clear();},look:()=>({count:!!v.at,seat:v.at?v.L[v.k]:null})});});

B.add('palin',R.palin,S=>{const P=R.palin,v={rec:[],back:[],on:false,clean:true,wait:0,hit:false};
 const show=()=>{halo(S,'r4596-seal',P.n,(i,Q)=>({x:S.e.x,y:S.e.y,h:2.5,cell:Q.S.D.C.seal,s:.6,in:.3,front:0,tint:DIM,move:q=>{const Q=kit();if(!Q)return;const k=near(1/30,10),s=(q.i-1)*.62,lit=v.on?q.i<v.back.length+(S.atk?1:0):q.i<v.rec.length;q.x+=(S.e.x+s*.707-q.x)*k;q.y+=(S.e.y-s*.707-q.y)*k;q.h=2.55+.05*Math.sin(T()*2+q.i);q.cell=v.open>T()?Q.S.D.C.crack:Q.S.D.C.seal;const w=lit?v.on?RED:[1.5,1.05,.8]:DIM;q.tint=q.tint.map((c,j)=>c+(w[j]-c)*k);q.rot=v.wait>T()?-(v.wait-T())/P.hush*6.28:0;}}));};
 const reset=()=>{v.rec=[];v.back=[];v.on=false;v.clean=true;};
 return frame(S,v,{chains:true,every:show,linked:()=>v.on,held:()=>v.wait>T(),landed(){if(v.on)v.clean=false;},shape(k,m){if(!v.on)v.rec.push(k);else v.back.pop();v.hit=false;return v.on&&v.back.length?{...m,recovery:Math.min(m.recovery,P.link)}:m;},
  after(r){if(v.on){if(v.back.length)return T()+P.quick;const ok=v.clean;reset();if(ok){up('cracked');v.win(P.open,'glass','rewound');G(()=>kit().clank(1.2));return v.open+.25;}return r+P.tired;}if(v.rec.length<P.n)return r;v.back=[...v.rec];v.rec=[];v.on=true;v.clean=true;v.wait=T()+P.hush;G(()=>{const Q=kit();Q.noise(.1,P.hush,2600,300,'bandpass');Q.chime(7,.7);Q.chime(4,.7);});return v.wait+.02;},
  parried(){reset();},leave(){reset();v.wait=0;sweepUp('r4596-seal');},look:()=>({back:v.on?v.back.length+(S.atk?1:0):0,cracked:stats.cracked||0}),more:{/* 셋째는 첫째와 다르게: 거꾸로 되감은 것이 그대로 친 것과 구별된다 */pick:()=>v.on?v.back.length?v.back.at(-1):null:v.rec.length===2?['chop','sweep','twin','crush'].find(k=>!v.rec.includes(k)):null,bound:()=>v.on&&v.back.length?v.back.at(-1):null}});});

B.add('halves',R.halves,S=>{const P=R.halves,dt=clock(),v={charge:0,n:0,go:0,hit:false},side=p=>{const d=dais(),s=((p.x-d.x)-(p.y-d.y))*.7071;return s>P.band?1:s<-P.band?-1:0;};
 const show=()=>{const left=v.open>T()?0:4-Math.floor(Math.min(.999,v.charge)*4);halo(S,'r4597-gun',4,(i,Q)=>({x:S.e.x,y:S.e.y,h:2.4,cell:Q.S.D.C.core,s:.46,in:.3,front:0,tint:RED,move:q=>{const Q=kit();if(!Q)return;const k=near(1/30,9),s=(q.i-1.5)*.5,on=q.i<left;q.x+=(S.e.x+s*.707-q.x)*k;q.y+=(S.e.y-s*.707-q.y)*k;q.h=2.35+.22*Math.cos(s*1.5)+.04*Math.sin(T()*2+q.i);q.cell=on?Q.S.D.C.core:Q.S.D.C.coreOff;q.tint=on?RED:DIM;}}));
  /* 가운데 금: 우리 절반은 푸르고 그의 절반은 붉다 */if(!one('strands','r4597-line',0))G(()=>{const Q=kit(),d=dais(),p=k=>Q.V(d.x+k*.7071,.06,d.y+k*.7071);Q.strand({p:[p(-3.4),p(-1.2),p(1.2),p(3.4)],row:Q.S.D.K.blue,w:.3,w1:.3,grow:0,speed:1.6,sway:0,rep:.3,flow:.3,a:.75,kind:'r4597-line',i:0});});};
 return frame(S,v,{call:P.name,held:()=>v.go>T(),every(){const d=dt(),s=side(S.e);if(!(v.open>T())&&G(()=>kit().S.mode,null)==='fight'){const was=Math.floor(v.charge*4);v.charge=clamp(v.charge+(s<0?d/P.full:s>0?-d*P.leak/P.full:0));if(Math.floor(v.charge*4)>was)G(()=>kit().chime(2+was*2,.8));if(v.charge>=1){v.charge=0;v.n=0;v.win(P.open,'steel','halted');G(()=>kit().noise(.14,.6,900,120));}}
   if(v.go>T()){const c=dais(),e=S.e,tx=c.x+1.2,ty=c.y-1.2,dx=tx-e.x,dy=ty-e.y,l=Math.hypot(dx,dy),r=Math.min(1,4.2*d/(l||1));if(l>.05&&!G(()=>blocked(e.x+dx*r,e.y+dy*r,.3),true)){e.x+=dx*r;e.y+=dy*r;}}show();},
  after(r){if(++v.n<P.every||side(S.e)>0)return r;v.n=0;v.go=T()+P.back;up('recalled');v.C.ask();return v.go+.3;},taken:()=>{const s=side(S.e);return s<0?P.deep:s>0?P.thin:null;},
  leave(){v.charge=v.n=v.go=0;sweepUp('r4597-gun');sweepUp('r4597-line');},look:()=>({side:side(S.e),charge:v.charge})});});

B.add('queue',R.queue,S=>{const P=R.queue,K=['chop','sweep','twin','crush'],v={L:[],i:0,bad:0,turn:0,hit:false,live:false};
 /* 한 벌 안에서는 같은 명령이 겹치지 않는다 */const fill=()=>{const a=v.turn++;v.L=[0,1,2].map(j=>K[(a*3+j*(a%2?3:1))%4]);v.i=0;v.bad=0;};
 const show=()=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,cell={chop:C.desk,sweep:C.console,twin:C.vial,crush:C.pillar};halo(S,'r4598-order',v.L.length-v.i,(i,Q)=>({x:S.e.x,y:S.e.y,h:2.6,cell:C.desk,s:.6,in:.2,front:0,tint:RED,move:q=>{if(!kit())return;const n=v.L.length-v.i,j=n-1-q.i,k=near(1/30,10),s=(j-(n-1)/2)*.66;q.x+=(S.e.x+s*.707-q.x)*k;q.y+=(S.e.y-s*.707-q.y)*k;q.h+=((j?2.5:2.72)-q.h)*k;q.cell=cell[v.L[v.i+j]]??q.cell;q.s=j?.5:.74;q.tint=j?[.95,1,1.15]:RED;}}));};
 fill();return frame(S,v,{call:P.name,chains:true,every:show,linked:()=>v.i>0&&v.i<v.L.length,shape(k,m){v.hit=false;v.live=k===v.L[v.i];return v.live&&v.i<v.L.length-1?{...m,recovery:Math.min(m.recovery,P.link)}:m;},
  after(r){if(!v.live)return r;v.live=false;if(!v.hit){v.bad++;up('jammed');}v.i++;if(v.i<v.L.length)return T()+P.quick;const jam=v.bad>=P.jam;fill();if(jam){v.win(P.open,'ink','tangled');return v.open+.25;}if(v.turn%2===0)v.C.ask();return r+P.tired;},
  parried(){if(v.live){v.live=false;v.bad++;v.i++;up('jammed');if(v.i>=v.L.length)fill();}},leave(){v.turn=0;fill();sweepUp('r4598-order');},look:()=>({next:v.L.slice(v.i),jammed:stats.jammed||0}),more:{pick:()=>v.L[v.i]||null,bound:()=>v.L[v.i]||null}});});

B.who({'sz115-S01-5':'sew','sz115-S02-8':'lamps','sz115-S03-7':'restand','sz115-S04-11':'drain','sz115-S04-14':'chairs','sz115-S05-6':'palin','sz115-S06-5':'halves','sz115-S06-23':'queue'});
window.__STORYWORLD_BOSS_TRAIT_G_R4591__=Object.freeze({revision:'R4591',RULE:R,hand:Object.freeze({frame,spot,pillar,all,one,turn,dais,clamp,GOLD,RED,DIM})});
})();
