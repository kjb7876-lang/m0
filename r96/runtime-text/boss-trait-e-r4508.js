/* R4508 7부 보스 다섯의 고유 특성. 틀은 R4448(boss-trait-r4448.js), 작은 손은 R4504(boss-trait-d-r4504.js), 부르는 곳은 R4093(boss-duel-r4093.js).
 *  traffic 신호등 · 역주행 목격자(murder01): 파란불 동안 쉬지 않고 몰아치고, 깜빡인 뒤 붉은불에 얼어붙는다. 다시 파란불이 켜지면 차가 거슬러 온다(한 번 걸러).
 *  vacant 공실 · 공실장부 당직감사(murder02): 몇 번 치면 제 모습을 영상에서 지운다. 켜진 화면 하나가 돌아올 쪽을 비춘다. 그 빈자리에 먼저 서 있으면 들킨다.
 *  shirk 미룸 · 진술 봉쇄 인과핵(murder04): 앞에서 벤 것은 검은 종이로 쌓아 미루고, 다 쌓이면 먹줄로 떠넘긴다. 옆과 뒤에서 베면 벗겨지고, 거듭 베면 먹줄이 끊긴다.
 *  imprint 쌓임 · 옥상 인과보관인(murder03 앞): 칠 때마다 영웅이 섰던 순간을 붉은 신호로 그 자리에 보관하고, 다 쌓이면 한꺼번에 울린다. 그 뒤 빈다.
 *  ring 고리 · 파란불 집행체(murder03): 정해진 네 동작을 끝없이 되풀이한다. 끝과 처음을 잇는 이음매를 받아치거나 깨끗이 피하면 연결선이 하나씩 끊기고, 셋이 끊기면 고리가 열린다.
 * 그림은 그 장면의 시트(R2963)에서만 가져온다. 사람이 다치는 모습은 그리지 않는다. 끄기는 R4448 과 함께. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__,H=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_D_R4504__?.hand;if(!B?.add||!H||window.__STORYWORLD_BOSS_TRAIT_E_R4508__)return;
const{kit,T,G,hyp,pose,stats,still}=B.kit,{lay,gone,mix,arc,near,glint,up,clock,burst,sweepUp,flag,halo,calling}=H;
const R=Object.freeze({
 /* blue 파란불(국면마다), blink 그 끝의 깜빡임 · red 얼어붙는 때 · pace 파란불 동안 쉬는 몫 */
 traffic:Object.freeze({name:'파란불 역주행',blue:Object.freeze([10.5,10.5,11]),blink:1,red:1.9,pace:.15}),
 /* every 몇 번 치면 지우나 · fade 지워지는 때, dark 안 보이는 때, back 돌아오는 때 · lead 이만큼 앞서 자리가 정해진다 · r 영웅에게서 나타나는 거리 · caught 이 안에 먼저 서 있으면 들킨다, open 들킨 때 · thin 안 보이는 동안의 몫, pace 지우기까지 쉬는 몫 */
 vacant:Object.freeze({every:Object.freeze([4,3,2]),fade:.35,dark:1.3,back:.22,lead:.55,r:1.5,caught:.85,open:1.8,thin:.22,pace:.7}),
 /* max 몇 장까지 미루나 · page 한 장이 되는 피해(최대 체력의 몫) · side 이보다 비켜난 쪽은 deep · peel 옆에서 이만큼이면 한 장 · slit 거듭 이만큼이면 끊긴다, open 그때 · idle 쉴 때, wind 예고 동안 도는 빠르기 · see 이 안에 들어와야 친다 */
 shirk:Object.freeze({name:'말을 묶는 먹줄',max:4,thin:.85,deep:1.55,page:.01,side:1.2,peel:.006,slit:.04,open:1.7,idle:1.15,wind:.6,see:.9}),
 /* max 몇 개까지 남기나(국면마다) · tell 울리기 전, step 하나씩 번지는 사이 · r 번지는 반지름 · k 세기(한 번만) · open 그 뒤 */
 imprint:Object.freeze({max:Object.freeze([5,5,4]),tell:.9,step:.2,r:.95,k:.3,open:1.7,pace:.7}),
 /* n 연결선 · rest 이음매 뒤의 빈틈, quick 첫 동작까지 · ease 하나 끊긴 때 · open 다 끊긴 때 */
 ring:Object.freeze({n:3,rest:.3,quick:.1,ease:1,open:2.5})});

B.add('traffic',R.traffic,S=>{const P=R.traffic,C=calling(S,P.name),v={to:0,stop:0,ask:0,n:0,dash:false,bag:[]},blue=()=>P.blue[S.stage]??P.blue[0],blink=()=>!v.stop&&v.to>T()&&v.to-T()<P.blink,show=()=>flag('blue4508',v.stop>T()?0:blink()&&Math.floor(T()*6)%2?.5:1);
 return{v,every(){if(!v.to)v.to=T()+blue();show();},tick(){const t=T();if(v.stop>t){still(S);return true;}if(v.stop){/* 파란불: 차가 거슬러 온다 */v.stop=0;v.to=t+blue();if(v.n++%2===0){v.ask=t;C.ask();}else v.dash=true;G(()=>{kit().chime(6,1);kit().noise(.08,.5,300,900,'bandpass');});}
   if(C.up()){still(S);C.done();return true;}if(C.on()){if(t>v.ask+3)C.drop();}else if(t>=v.to){v.stop=t+P.red;up('stops');burst(S,P.red,'drop');G(()=>{kit().chime(1,1);kit().noise(.1,.5,3000,600);});return true;}return false;},
  spewed(){C.spewed();},/* 차가 오지 않는 파란불의 첫 수는 제가 내달려 덮치기. 나머지는 겹치지 않게 번갈아 */pick(d){const M=S.D.moves;if(v.dash&&d<=M.crush.to)return 'crush';if(!v.bag.length)v.bag=['chop','twin','chop','sweep'];const L=v.bag.filter(k=>d<=M[k].to);return L.length?L[Math.min(L.length-1,Math.floor(S.rnd()*L.length))]:null;},shape(k,m){if(k==='crush')v.dash=false;else {const i=v.bag.indexOf(k);if(i>=0)v.bag.splice(i,1);}return m;},after:r=>Math.min(r,T()+(r-T())*P.pace),taken:()=>null,lazy:()=>v.stop>T(),hollow:()=>v.stop>T()||C.up(),busy:()=>v.stop>T()||C.up(),parried(){},leave(){v.to=v.stop=v.n=0;C.drop();flag('blue4508',undefined);},inspect:()=>({blue:!v.stop&&!blink(),blink:blink(),stop:v.stop>T()})};});

B.add('vacant',R.vacant,S=>{const P=R.vacant,v={n:0,at:0,side:-1,spot:null,set:false,back:0,caught:0,force:null},arena=()=>G(()=>window.__STORYWORLD_BOSS_ARENA_R431__.arena(S.e),null);
 /* 켜진 화면 쪽으로 영웅 곁의 빈자리 */const spot=i=>{const Q=kit(),q=Q?.things.find(q=>q.kind==='screen'&&q.i===i);if(!q)return null;const d=Math.hypot(q.x-player.x,q.y-player.y)||1,x=player.x+(q.x-player.x)/d*P.r,y=player.y+(q.y-player.y)/d*P.r,c=arena();return G(()=>blocked(x,y,.3),true)||G(()=>!clearLine({x,y},player),false)||c&&Math.hypot(x-c.x,y-c.y)>4.7?null:[x,y,(q.x-player.x)/d,(q.y-player.y)/d];};
 const choose=()=>{const Q=kit(),L=Q?Q.things.filter(q=>q.kind==='screen').map(q=>q.i).filter(i=>spot(i)):[];return L.length?L[Math.min(L.length-1,Math.floor(S.rnd()*L.length))]:-1;};
 /* 안 보이는 동안 그 자리로 */const glide=()=>{const e=S.e,s=v.spot;if(!s)return;const o=hyp(player,{x:s[0],y:s[1]})<.8?.85:0,dx=s[0]+s[2]*o-e.x,dy=s[1]+s[3]*o-e.y,l=Math.hypot(dx,dy),r=l>.5?.5/l:1;if(l<.02)return;const x=e.x+dx*r,y=e.y+dy*r;if(!G(()=>blocked(x,y,.25),false)||l>.5){e.x=x;e.y=y;}};
 return{v,veil(){const t=T();if(v.at){const k=(t-v.at)/P.fade;return k>=1?0:1-k;}return v.back?Math.min(1,(t-v.back)/P.back):1;},
  tick(){const t=T();if(v.caught>t){still(S);return true;}if(!v.at)return false;still(S);const el=t-v.at;if(el<P.fade)return true;if(el<P.fade+P.dark-P.lead||!v.set){const s=spot(v.side);if(s)v.spot=s;v.set=el>=P.fade+P.dark-P.lead;if(v.set)G(()=>kit().chime(4,.8));}glide();if(el<P.fade+P.dark)return true;
   /* 돌아온다 */const s=v.spot;v.at=0;v.back=t;flag('blot4509',undefined);G(()=>{const Q=kit();Q.noise(.1,.25,3200,900,'bandpass');Q.spray(S.e.x,.8,S.e.y,Q.S.D.C.grit,8,4,{s:.24});});if(s&&hyp(player,{x:s[0],y:s[1]})<=P.caught){v.caught=t+P.open;up('caught');burst(S,P.open,'screen');return true;}v.force='chop';S.rest=t;return false;},
  pick:d=>v.force&&d<=S.D.moves[v.force].to?v.force:null,bound:()=>v.force,shape(k,m){v.force=null;return m;},
  after(r){if(++v.n<(P.every[S.stage]??P.every[0]))return T()+(r-T())*P.pace;const i=choose();if(i<0){v.n--;return r;}v.n=0;v.at=T();v.side=i;v.spot=null;v.set=false;v.back=0;up('vacates');flag('blot4509',i);G(()=>{const Q=kit();Q.noise(.1,.5,900,3600,'bandpass');Q.spray(S.e.x,1.1,S.e.y,Q.S.D.C.grit,9,3,{s:.22,leaf:true});});return v.at+P.fade+P.dark+.02;},
  taken:()=>v.at?P.thin:null,lazy:()=>v.caught>T(),hollow:()=>!!v.at||v.caught>T(),busy:()=>!!v.at||v.caught>T(),parried(){v.force=null;},leave(){v.n=v.at=v.caught=v.back=0;v.force=v.spot=null;flag('blot4509',undefined);},inspect:()=>({gone:!!v.at,side:v.side,spot:v.at&&v.set?v.spot:null,caught:v.caught>T()})};});

B.add('shirk',R.shirk,S=>{const P=R.shirk,C=calling(S,P.name),to=()=>G(()=>Math.atan2(player.y-.15-S.e.y,player.x-S.e.x),0),v={f:to(),n:0,work:0,peel:0,slit:0,cut:0},cur=()=>{const q=S.atk?.a;return q&&S.e.attack===q?q.angle:v.f;},off=()=>Math.abs(arc(cur(),to()));
 const show=()=>halo(S,'r4510-sheet',v.n,(i,Q)=>({x:S.e.x,y:S.e.y,h:.7+.34*i,cell:Q.S.D.C.black,s:.84,in:.15,front:0,tint:[.95,.9,1.05],move:q=>{if(!kit())return;const a=cur(),k=near(1/30,16);q.x+=(S.e.x+Math.cos(a)*.82-q.x)*k;q.y+=(S.e.y+Math.sin(a)*.82-q.y)*k;q.h=.7+.34*q.i;q.rot=(q.i%2?-.12:.1)+.03*Math.sin(T()*2+q.i);}}),(q,Q)=>{/* 벗겨져 흩날린다 */q.kind='r4510-off';q.move=null;q.g=1.6;q.vh=2;q.vx=(q.i%2?1:-1)*1.6;q.vy=-(q.i%2?1:-1)*1.6;q.spin=3;gone(q,.9);q.out=.5;});
 return{v,every:show,tick(dt){if(v.cut>T()){still(S);return true;}if(C.up()){still(S);C.done();return true;}if(v.n>=P.max&&!C.on()&&!C.ask())v.n=P.max-1;const d=arc(v.f,to()),s=P.idle*dt;v.f+=Math.max(-s,Math.min(s,d));v.f=Math.atan2(Math.sin(v.f),Math.cos(v.f));if(Math.abs(arc(v.f,to()))<=P.see)return false;S.e.state='idle';S.e.moving=false;S.e.direction=G(()=>facing(Math.cos(v.f),Math.sin(v.f)),S.e.direction);return true;},
  spewed(){if(C.spewed()){v.n=0;v.work=0;up('binds');}},aim:()=>v.f,turn:P.wind,struck(a){v.f=a;},shape:(k,m)=>m,after:r=>r,
  taken(d,open){if(off()<=P.side){if(open)return null;if(v.n<P.max&&(v.work+=d)>=S.e.maxHp*P.page){v.work=0;v.n++;G(()=>kit().noise(.07,.25,700,240));}return P.thin;}
   v.peel+=d;v.slit+=d;if(v.peel>=S.e.maxHp*P.peel){v.peel=0;if(v.n>0){v.n--;G(()=>kit().noise(.07,.25,2400,900));}}if(v.slit>=S.e.maxHp*P.slit&&!(v.cut>T())){v.slit=0;v.n=0;v.cut=T()+P.open;up('slits');burst(S,P.open,'blot');G(()=>kit().chime(7,.9));}return P.deep;},
  lazy:()=>v.cut>T(),hollow:()=>v.cut>T()||C.up(),busy:()=>v.cut>T()||C.up(),parried(){if(v.n)v.n--;},leave(){v.n=v.work=v.peel=v.slit=v.cut=0;v.f=to();C.drop();sweepUp('r4510-sheet');},inspect:()=>({store:v.n,face:cur(),cut:v.cut>T(),binds:stats.binds||0})};});

B.add('imprint',R.imprint,S=>{const P=R.imprint,v={m:[],at:0,i:0,hurt:false,open:0},max=()=>P.max[S.stage]??P.max[0],wipe=()=>{v.m=[];v.at=v.i=0;sweepUp('r4511-mark');};
 const mark=(x,y)=>{v.m.push({x,y});G(()=>{const Q=kit(),i=v.m.length-1;Q.thing({x,y,h:.42,cell:Q.S.D.C.red,s:.66,in:.12,front:0,tint:[1.5,.7,.62],kind:'r4511-mark',i,move:q=>{const w=v.at?Math.min(1,(T()-v.at)/P.tell):0,b=.5+.5*Math.sin(T()*(3+16*w)+q.i);q.h=.42+.5*w+.05*b;q.s=.66*(1+.35*w);q.tint=[1.5+1.1*w*b,.7+.3*w*b,.62];}});Q.chime(2+i,.5);});};
 const boom=(m,i)=>{G(()=>{const Q=kit();for(const q of Q.things)if(q.kind==='r4511-mark'&&q.i===i)gone(q,.08);for(let j=0;j<3;j++){const a=j*2.094+i,p=u=>{const w=a+u*2.1;return Q.V(m.x+Math.cos(w)*P.r,.35+.25*Math.sin(u*3.1),m.y+Math.sin(w)*P.r);};Q.strand({p:[p(0),p(.33),p(.67),p(1)],row:Q.S.D.K.link,w:.34,w1:.1,rep:.4,flow:2.4,speed:9,sway:.03,add:.5,life:.42,kind:'r4511-ring',i:j});}Q.spray(m.x,.5,m.y,Q.S.D.C.spark,6,4,{s:.22,add:.6,flat:.6});Q.thump(.8);Q.chime(1+i,.7);});
  if(!v.hurt&&player.hp>0&&!(player.invincible>0)&&hyp(player,m)<=P.r){v.hurt=true;G(()=>hurt(S.e.damage*P.k,{kind:'r4511-ring',source:S.e,enemy:S.e}));}};
 return{v,tick(){const t=T();if(v.at){still(S);while(v.i<v.m.length&&t>=v.at+P.tell+v.i*P.step)boom(v.m[v.i],v.i++);if(v.i>=v.m.length){wipe();v.open=t+P.open;up('rings');burst(S,P.open,'grit');}return true;}if(v.open>t){still(S);return true;}return false;},
  shape(k,m){if(!v.at)mark(player.x,player.y);return m;},after(r){if(v.m.length<max())return T()+(r-T())*P.pace;v.at=T();v.i=0;v.hurt=false;pose(S.e,'call',P.tell,.14,.6);G(()=>{kit().rumble(.8,P.tell);});return v.at+P.tell+P.step*v.m.length+P.open+.3;},
  taken:()=>null,lazy:()=>v.open>T(),hollow:()=>!!v.at||v.open>T(),busy:()=>!!v.at||v.open>T(),/* 받아치면 마지막 자리 하나가 지워진다 */parried(){const m=v.m.pop();if(m)G(()=>{for(const q of kit().things)if(q.kind==='r4511-mark'&&q.i===v.m.length)gone(q,.2);});},leave(){wipe();v.open=0;},inspect:()=>({n:v.m.length,ringing:!!v.at,rings:stats.rings||0,open:v.open>T()})};});

B.add('ring',R.ring,S=>{const P=R.ring,ALL=['chop','sweep','twin','crush'],v={seq:null,i:0,left:P.n,hit:false,seam:false,ease:0,open:0},draw=()=>{const o=v.seq?.join();do{v.seq=[...ALL];for(let i=3;i>0;i--){const j=Math.floor(S.rnd()*(i+1));[v.seq[i],v.seq[j]]=[v.seq[j],v.seq[i]];}}while(v.seq.join()===o);};draw();
 const show=()=>{flag('ring4512',v.open>T()?0:v.left);flag('seam4512',v.seam?1:0);},cut=()=>{v.left--;up('unlinked');G(()=>{const Q=kit();Q.clank(1.1);Q.chime(3+2*(P.n-v.left),.9);});if(v.left>0){v.ease=T()+P.ease;burst(S,P.ease,'spark');}else{v.open=T()+P.open;up('opened');burst(S,P.open,'grit');}show();};
 return{chains:true,v,every(){if(v.open&&v.open<=T()){v.open=0;v.left=P.n;v.i=0;draw();G(()=>{kit().clank(1);kit().rumble(.7,.6);});}show();},tick(){if(v.open>T()||v.ease>T()){still(S);return true;}return false;},pick:d=>d<=S.D.moves[v.seq[v.i]].to?v.seq[v.i]:null,bound:()=>v.seq[v.i],
  shape(k,m){v.hit=false;v.seam=v.i===3;if(!v.seam)return m;/* 이음매: 고리가 밝아지고 곧바로 처음으로 이어진다 */G(()=>{kit().chime(8,.8);kit().noise(.07,m.windup,500,2200,'bandpass');});return{...m,recovery:P.rest};},landed(){v.hit=true;},
  after(r){const seam=v.seam;v.seam=false;v.i=(v.i+1)%4;if(!seam)return r;if(v.hit)return T()+P.quick;cut();return Math.max(v.open,v.ease)+.2;},parried(){const seam=v.seam;v.seam=false;v.i=(v.i+1)%4;if(seam)cut();},
  taken:()=>null,lazy:()=>v.open>T()||v.ease>T(),hollow:()=>v.open>T()||v.ease>T()||hyp(S.e,player)>S.D.moves[v.seq[v.i]].to,busy:()=>v.open>T()||v.ease>T()||v.i===0&&S.last[0]===v.seq[3],leave(){v.left=P.n;v.i=0;v.open=v.ease=0;v.seam=false;flag('ring4512',undefined);flag('seam4512',undefined);},inspect:()=>({seq:v.seq,i:v.i,left:v.left,seam:v.seam,open:v.open>T()})};});

B.who({'mb-murder01':'traffic','mb-murder02':'vacant','murder04-mid':'shirk','mb-murder03':'imprint','blue-executor':'ring'});
window.__STORYWORLD_BOSS_TRAIT_E_R4508__=Object.freeze({revision:'R4508',RULE:R});
})();
