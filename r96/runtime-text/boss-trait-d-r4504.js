/* R4504 6부~8부 보스의 고유 특성. 틀은 R4448(boss-trait-r4448.js), 부르는 곳은 R4093(boss-duel-r4093.js).
 *  cling 의존 · 의존 신호 포식자(hando01): 대신 맞아 줄 때마다 신호가 굵어지고, 셋이 차면 목을 조른다. 스스로 피하거나 받아치면 가늘어지고, 다 끊기면 빈다. 정본 "내가 대신 움직일수록 그들이 직접 결정할 일은 줄어들었다".
 *  keepgate 지킴 · 코어 운반 집행자(hando02): 두 주인이 그의 부적을 하나씩 푼다. 영웅이 맞지 않고 곁에서 붙들어 두는 동안만. 셋을 풀면 맨몸. 정본 "그들이 봉인을 여는 동안 나는 성문을 지켰다".
 *  mimic 흉내 · 환수검 모조체(hando03 앞): 영웅이 방금 쓴 기술에 맞는 동작을 따라 하고, 그 뒤 오래 빈다. 정본 "내 손의 환도는 세 번 울리고 있었다"의 거짓 울림.
 *  grabbed 강탈 · EGO 강탈 악몽왕(hando03): 빼앗은 힘 셋을 둘렀다. 받아치거나 빈틈에 세게 베면 하나씩 되찾는다. 빈손이 되면 다시 움켜쥐러 오고, 피하면 하나만 되찾는다. 정본 "함께 우두머리를 쓰러뜨렸다".
 * 그림은 그 장면의 시트(R2962~R2965)에서만 가져온다. 체력·피해·예고·소리 음량은 그대로. 끄기는 R4448 과 함께. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__;if(!B?.add||window.__STORYWORLD_BOSS_TRAIT_D_R4504__)return;
const{kit,T,G,hyp,pose,stats,still,call,mine,sensor,within}=B.kit,lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];},gone=(q,t)=>{q.life=Math.min(q.life,q.age+t);},mix=(a,b,k)=>a+(b-a)*k,arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),near=(d,r)=>1-Math.exp(-d*r);
const glint=(x,h,y,n,s=.2)=>{const Q=kit();Q.spray(x,h,y,Q.S.D.C.spark,n,3,{s,add:.6,flat:.6});},up=k=>{stats[k]=(stats[k]||0)+1;},clock=()=>{let w=T();return()=>{const t=T(),d=Math.max(0,Math.min(.1,t-w));w=t;return d;};};
/* 크게 비는 때의 몸짓과 소리 */const burst=(S,sec,cell,o={})=>{S.atk=null;S.e.attack=null;S.rest=T()+sec+.25;pose(S.e,'gap',.2,.06,sec);G(()=>{const Q=kit();Q.clank(1);glint(S.e.x,1.5,S.e.y,8,.24);if(cell!==undefined)Q.spray(S.e.x,1.1,S.e.y,Q.S.D.C[cell],10,4.2,{s:.26,...o});});};
const sweepUp=kind=>{const Q=kit();if(Q){for(const q of Q.things)if(q.kind===kind)gone(q,.3);for(const s of Q.strands)if(s.kind===kind){s.to=0;gone(s,.35);}}},flag=(k,v)=>{const Q=kit();if(Q)Q.S[k]=v;},alive=(L,k)=>L.filter(q=>q.kind===k&&q.life===Infinity);
/* 몸을 도는 작은 것들을 n 개로 맞춘다 */const halo=(S,kind,n,make,lose)=>{const Q=kit();if(!Q)return;const L=alive(Q.things,kind).sort((a,b)=>a.i-b.i);while(L.length>n){const q=L.pop();lose?lose(q,Q):gone(q,.25);}for(let i=L.length;i<n;i++)Q.thing({kind,i,...make(i,Q)});};
/* 장면 공격을 이름으로 부르고 그 끝과 맞았는지를 안다 */const calling=(S,name)=>{const v={want:false,until:0,A:null};return{on:()=>v.want||v.until>0,up:()=>v.until>0,ask(){v.want=call(S,name);if(v.want)S.rest=Math.max(S.rest,T()+.5);return v.want;},spewed(){const A=v.want?mine(S,name):null;if(!A)return false;v.want=false;v.A=A;v.until=T()+Math.max(...A.hits.map(h=>h.until||h.t))+.12;S.rest=v.until+.2;pose(S.e,'call',Math.min(...A.hits.map(h=>h.t)),.14,.6);return true;},/* 끝났으면 {hit} */done(){if(!(v.until>0)||T()<v.until&&mine(S,name))return null;v.until=0;const r={hit:v.A.dealt>0};v.A=null;return r;},drop(){v.want=false;v.until=0;v.A=null;flag('call4453',null);}};};
const R=Object.freeze({
 /* start 처음 물린 신호 · max 차면 조른다 · open 다 끊긴 뒤 */
 cling:Object.freeze({name:'목을 조르는 의존',start:1,again:2,max:3,open:1.9}),
 /* n 부적 수 · hold 하나를 푸는 때, near 이 안에서 붙들어 둘 때만 · thin 하나마다 얕아지는 몫 · bare 맨몸인 때, deep 그동안의 몫, open 처음 비는 때 */
 keepgate:Object.freeze({n:3,hold:3.4,near:2.8,thin:.93,bare:8,deep:1.45,open:2.2}),
 /* as 기술마다 따라 하는 동작 · open 흉내가 끝난 뒤 */
 mimic:Object.freeze({as:Object.freeze({q:'chop',w:'sweep',e:'twin',r:'crush'}),open:1.5}),
 /* n 빼앗은 힘 · thin 하나마다 얕아지는 몫 · cut 빈틈에 이만큼 베면(최대 체력의 몫) 하나 · open 빈손이 된 때, bare 다시 오기까지, deep 그동안의 몫 · less 피했을 때 되찾는 수 */
 grabbed:Object.freeze({name:'코어를 움켜쥔 손',n:3,thin:.93,cut:.018,open:2.3,bare:6,deep:1.3,less:1})});

B.add('cling',R.cling,S=>{const P=R.cling,C=calling(S,P.name),v={fed:P.start,hit:false,cut:0},show=()=>flag('fed4504',v.cut>T()?-1:v.fed),less=n=>{for(let i=0;i<n;i++){if(v.fed>0)v.fed--;else{v.cut=T()+P.open;v.fed=P.again;up('unclung');G(()=>{const Q=kit();for(const s of Q.strands)if(s.kind==='signal'){Q.pluck(s,.3);const m=Q.bez(s.p,.6);glint(m[0],m[1],m[2],4,.24);}Q.chime(7,.9);});burst(S,P.open,'slab');break;}}};
 return{v,every:show,tick(){if(v.cut>T()){still(S);return true;}if(C.up()){still(S);if(C.done())v.fed=P.start;return true;}if(v.fed>=P.max&&!C.on()&&!C.ask())v.fed=P.max-1;return false;},spewed(){if(C.spewed())up('chokes');},shape(k,m){v.hit=false;return m;},
  landed(){if(!v.hit){v.hit=true;v.fed=Math.min(P.max,v.fed+1);G(()=>kit().noise(.06,.3,900,300));}},after(r){if(v.hit)return r;less(1);return v.cut>T()?v.cut+.25:r;},parried(){less(2);},taken:()=>null,lazy:()=>v.cut>T(),hollow:()=>v.cut>T()||C.up(),busy:()=>v.cut>T()||C.up(),
  leave(){v.fed=P.start;v.cut=0;C.drop();show();},inspect:()=>({fed:v.fed,cut:v.cut>T(),chokes:stats.chokes||0})};});

B.add('keepgate',R.keepgate,S=>{const P=R.keepgate,dt=clock(),v={seals:P.n,work:0,bare:0,open:0},show=()=>{flag('keep4505',v.bare>T()?0:v.work>0?v.work:.01);halo(S,'r4505-charm',v.seals,(i,Q)=>({x:S.e.x,y:S.e.y,h:1.5,cell:Q.S.D.C.charm,s:.72,in:.3,add:.1,tint:[1.35,1.2,1],move:(q,d)=>{if(!kit())return;const a=T()*.9+q.i*2.094,k=near(d,9),x=S.e.x+Math.cos(a)*.92,y=S.e.y+Math.sin(a)*.92;q.x+=(x-q.x)*k;q.y+=(y-q.y)*k;const on=q.i===v.seals-1?v.work:0;q.h=1.5+.12*Math.sin(T()*2+q.i)+.12*on;q.rot=Math.sin(T()*(3+22*on)+q.i)*(.1+.22*on);q.tint=[1.35+on,1.2+.7*on,1+.3*on];}}),(q,Q)=>{q.move=null;q.g=2.6;q.vh=1.8;q.spin=4;gone(q,.9);q.out=.5;});};
 return{v,every(){const d=dt(),t=T();if(v.bare&&t>=v.bare){v.bare=0;v.seals=P.n;v.work=0;G(()=>{kit().clank(1);kit().chime(2,.6);});}if(!(v.bare>t)&&hyp(S.e,player)<=P.near){v.work+=d/P.hold;if(v.work>=1){v.work=0;v.seals--;up('unsealed');G(()=>{kit().chime(v.seals%2?6:3,.9);kit().clank(.9);glint(S.e.x,1.6,S.e.y,6,.24);});if(v.seals<=0){v.bare=t+P.bare;v.open=t+P.open;burst(S,P.open,'slab');}}}show();},
  tick(){if(v.open>T()){still(S);return true;}return false;},shape:(k,m)=>m,after:r=>r,landed(){if(v.work>.05)G(()=>kit().noise(.07,.3,2600,500));v.work=0;},taken:(d,open)=>v.bare>T()?P.deep:open?null:P.thin**v.seals,lazy:()=>v.open>T(),hollow:()=>v.open>T(),busy:()=>v.open>T(),parried(){v.work=Math.min(.99,v.work+.3);},
  leave(){v.seals=P.n;v.work=v.bare=v.open=0;flag('keep4505',undefined);sweepUp('r4505-charm');},inspect:()=>({seals:v.seals,work:v.work,bare:v.bare>T()})};});

B.add('mimic',R.mimic,S=>{const P=R.mimic,key=sensor(),v={last:'a',want:null,copy:false,spent:0};
 /* 거짓 칼빛: 영웅의 칼자국을 본떠 그의 둘레를 한 바퀴 훑는다 */const ghost=m=>G(()=>{const Q=kit(),e=S.e,t0=T(),W=m.windup,path=()=>{const k=Math.min(1,(T()-t0)/W),a=Math.atan2(player.y-e.y,player.x-e.x)+2.6-2.6*k*k,r=.7+.55*k,p=u=>Q.V(e.x+Math.cos(a+u)*r,1.9-.7*k+.35*Math.sin(u*2),e.y+Math.sin(a+u)*r);return[p(0),p(.42),p(.84),p(1.26)];},s=Q.strand({p:path(),row:Q.S.D.K.gold,w:.12,w1:.42,rep:.3,flow:2.2,sway:0,speed:9,add:.6,life:W+.25,kind:'r4506-ghost'});if(s){v.ghost=s;v.path=path;}Q.chime(3,.9);Q.noise(.05,.3,2600,900);});
 return{v,every(){const k=key.key();if(k!==v.last){v.last=k;if(P.as[k])v.want=P.as[k];}if(v.ghost&&v.path)G(()=>{if(v.ghost.age<v.ghost.life)lay(v.ghost,v.path());else v.ghost=null;});},tick(){if(v.spent>T()){still(S);return true;}return false;},pick:d=>v.want&&d<=S.D.moves[v.want].to?v.want:null,bound:()=>v.want,
  shape(k,m){v.copy=v.want===k;if(v.copy){v.want=null;up('copies');ghost(m);}return m;},after(r){if(!v.copy)return r;v.copy=false;v.spent=T()+P.open;burst(S,P.open,'slab');return v.spent+.25;},taken:()=>null,lazy:()=>v.spent>T(),hollow:()=>v.spent>T(),busy:()=>v.spent>T(),parried(){v.copy=false;},leave(){v.want=null;v.copy=false;v.spent=0;sweepUp('r4506-ghost');},inspect:()=>({copy:v.copy,spent:v.spent>T()})};});

B.add('grabbed',R.grabbed,S=>{const P=R.grabbed,C=calling(S,P.name),v={held:P.n,dealt:0,empty:0,back:0},show=()=>halo(S,'r4507-power',v.held,(i,Q)=>({x:S.e.x,y:S.e.y,h:1.7,cell:Q.S.D.C.core,s:.62,in:.3,add:.2,tint:[1.3,1.1,1.35],move:(q,d)=>{if(!kit())return;const a=-T()*1.5+q.i*2.094,k=near(d,10);q.x+=(S.e.x+Math.cos(a)*.98-q.x)*k;q.y+=(S.e.y+Math.sin(a)*.98-q.y)*k;q.h=1.75+.3*Math.sin(a*1.3+q.i);q.rot=.2*Math.sin(T()*3+q.i);}}),
  /* 되찾은 힘은 영웅에게 날아간다 */(q,Q)=>{const x=q.x,y=q.y,h=q.h;q.kind='r4507-home';q.tint=[1.5,1.35,1];q.t0=q.age;gone(q,.6);q.move=q=>{const k=Math.min(1,(q.age-q.t0)/.5),s=k*k;q.x=mix(x,player.x,s);q.y=mix(y,player.y,s);q.h=mix(h,1.1,s)+.8*Math.sin(Math.PI*k);q.s=.62*(1-.5*k);if(k>=1&&!q.in2){q.in2=1;G(()=>glint(player.x,1.2,player.y,6,.22));}};});
 const lose=()=>{if(!v.held)return;v.held--;v.dealt=0;up('regained');show();G(()=>kit().chime(8-v.held,1));if(v.held===0){v.empty=T()+P.open;v.back=v.empty+P.bare;/* 두 사람이 함께 뛰어든다 */flag('leap4507',1);burst(S,P.open,'slab');}};
 return{v,every:show,tick(){const t=T();if(v.empty>t){still(S);return true;}if(C.up()){still(S);const r=C.done();if(r){v.held=r.hit?P.n:P.less;v.back=0;up('grabs');show();G(()=>{kit().clank(1.1);glint(S.e.x,1.8,S.e.y,7,.24);});}return true;}if(!v.held&&t>=v.back&&!C.on()&&!C.ask()){v.held=P.less;}return false;},spewed(){C.spewed();},shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(!v.held)return P.deep;if(!open)return P.thin**v.held;v.dealt+=d;if(v.dealt>=S.e.maxHp*P.cut)lose();return null;},lazy:()=>v.empty>T(),hollow:()=>v.empty>T()||C.up(),busy:()=>v.empty>T()||C.up(),parried:lose,leave(){v.held=P.n;v.dealt=v.empty=v.back=0;C.drop();sweepUp('r4507-power');},inspect:()=>({held:v.held,empty:v.empty>T(),grabs:stats.grabs||0})};});

B.who({'mb-hando01':'cling','mb-hando02':'keepgate','mb-hando03':'mimic','h103-boss':'grabbed'});
window.__STORYWORLD_BOSS_TRAIT_D_R4504__=Object.freeze({revision:'R4504',RULE:R,/* 7부·8부가 함께 쓰는 작은 손 */hand:Object.freeze({lay,gone,mix,arc,near,glint,up,clock,burst,sweepUp,flag,alive,halo,calling})});
})();
