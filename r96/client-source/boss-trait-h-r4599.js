/* R4599~R4606 사몽 뒤 여덟 보스의 고유 특성. 뼈대와 손은 R4591(boss-trait-g-r4591.js), 이름표는 대면 구역.
 *  purer 더 깨끗한 얼굴 · 페르소나(S07-3): 가면마다 싸우는 법이 다르다. 사나운 얼굴은 빠르고, 우는 얼굴은 무겁고, 맨얼굴은 먼저 치지 않고 베인 만큼만 되받는다. 빈틈에 세게 베면 벗겨진다.
 *  medal 계급장 · 백색 손님(RB-6): 계급장을 발치에 던져 준다. 주우면 박수와 함께 칼이 온다. 셋을 거들떠보지 않으면 그가 멋쩍어 빈다.
 *  sides 증언석 · 재판관(RC-3): 의사봉을 치켜들 때 서 있던 쪽이 유죄다. 떨어지기 전에 건너편으로 넘어가면 판결이 깨진다.
 *  sign 서명 · 종이 왕(RC-6): 바닥의 빈 서명칸을 찾아가 서명한다. 쓰는 동안 베면 종이가 찢긴다. 둘을 먼저 모은 쪽이 이긴다.
 *  march 줄 맞춰 걷기 · 백색 사수(RE-3): 명령선 하나를 긋고 그 줄로만 세 걸음을 걸으며 친다. 비켜서면 지나쳐 등이 빈다.
 *  portrait 빈 얼굴 · 스토리텔러(RF-1): 가만히 선 영웅을 그린다. 다 그리면 바늘이 온다. 쉬지 않고 움직이면 그릴 것이 없어 빈다.
 *  strokes 마지막 선 · 스토리텔러(RG-3): 붉은 획 셋을 긋는다. 가장 굵은 하나만 끊으면 모두 무너지고, 가는 것을 건드리면 덮친다.
 *  minute 분침 · 미카엘라(M-1): 그의 둘레를 분침이 돈다. 바늘 뒤의 그늘을 따라 걸으면 문이 하나씩 제 주인에게 돌아간다. 처치가 아니다.
 * 그림은 그 장면의 시트(R2967~R2969)에서만. 체력·진술·예고·소리 음량은 그대로. 끄기는 R4448 과 함께. 빛의 뜻: 붉음 = 위험, 금 = 안전과 기회. */
(()=>{'use strict';
const B=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_R4448__,H=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_D_R4504__?.hand,K=typeof window!=='undefined'&&window.__STORYWORLD_BOSS_TRAIT_G_R4591__?.hand;if(!B?.add||!H||!K||window.__STORYWORLD_BOSS_TRAIT_H_R4599__)return;
const{kit,T,G,hyp,pose,stats}=B.kit,{lay,gone,mix,arc,near,glint,up,clock,sweepUp,halo}=H,{frame,spot,pillar,all,one,turn,clamp,GOLD,RED,DIM}=K;
const R=Object.freeze({
 /* knock 빈틈에 이만큼(최대 체력의 몫) 베면 벗겨진다 · open 차례로 비는 때 · fast 사나운 얼굴의 쉼, slow·heavy 우는 얼굴 · calm 맨얼굴이 되받는 때, wait 그래도 이만큼 지나면 한 번 친다 · deep 맨얼굴이 베이는 몫 */
 purer:Object.freeze({knock:.016,open:Object.freeze([1.7,1.7,2.9]),fast:.6,light:.85,slow:.55,heavy:1.2,calm:1.6,wait:8,deep:1.25}),
 /* every 몇 번 치면 하나 · life 놓여 있는 때 · near 줍는 거리 · n 이만큼 거절하면 · max 한꺼번에 · heavy 주운 뒤 한 대 */
 medal:Object.freeze({name:'튀어 오른 계급장',every:2,life:3.4,near:.62,n:3,max:2,open:2.3}),
 /* sec 치켜든 때 · over 이만큼 건너가야 */
 sides:Object.freeze({name:'내리치는 의사봉',every:Object.freeze([3,3,2]),sec:1.9,over:.45,open:2.2}),
 /* at·r 서명칸 · every 몇 번 치면 쓰러 간다 · go 가는 때, sec 쓰는 때 · cut 그동안 이만큼(최대 체력의 몫) · win 먼저 둘 · torn 하나 찢길 때 비는 때, open 둘째 */
 sign:Object.freeze({name:'씌워지는 금박 왕관',at:Object.freeze([-1.35,0,1.35]),r:2.5,every:2,go:.7,sec:1.7,cut:.012,win:2,torn:.9,open:2.5}),
 /* every 몇 번 치면 · aim 줄을 긋는 때 · n 걸음 · quick·link 걸음 사이 · open 셋 다 빗나가면, tired 아니면 */
 march:Object.freeze({every:Object.freeze([2,2,1]),aim:.7,n:3,quick:.1,link:.35,open:2.1,tired:.9,len:5.2}),
 /* full 이만큼 가만히 있으면 다 그린다, fade 움직이면 지워지는 때 · still 이보다 느리면(초당 칸) 가만히 · blank 이만큼 비워 두면 */
 portrait:Object.freeze({name:'낚아채는 바늘',full:2.6,fade:1.1,still:.7,blank:8,low:.34,open:2.3}),
 /* every · life 획이 서 있는 때 · near 끊는 거리 */
 strokes:Object.freeze({name:'허공을 가르는 붉은 획',every:Object.freeze([3,3,2]),at:Object.freeze([-1.5,-.1,1.3]),r:2.8,life:5.5,near:.8,thick:.62,thin:.2,open:2.3}),
 /* spin 한 바퀴(초, 국면마다) · len 바늘 · from·to 그늘(바늘 뒤, 라디안) · far 이 안에서만 · hold 문 하나 · n 이만큼 돌려주면 · late 이만큼 못 돌려주면 분침이 훑는다 */
 /* quick 기술이 끝나고 이어 치기까지 · late 이만큼 지나면 잊는다 */
 grudge:Object.freeze({quick:.06,late:1.4}),
 minute:Object.freeze({name:'훑고 가는 시계 분침',spin:Object.freeze([11,10,9]),len:2.7,from:.12,to:1.35,far:3.1,hold:1.9,n:3,late:16,open:2.8})});

B.add('purer',R.purer,S=>{const P=R.purer,v={mask:0,dealt:0,wake:0,last:T(),hit:false},bare=()=>v.mask===2;
 const show=()=>halo(S,'r4599-mask',1,(i,Q)=>({x:S.e.x,y:S.e.y,h:2.6,cell:Q.S.D.C.shell,s:.8,in:.2,front:1,tint:[1.2,1.1,1],move:q=>{const Q=kit();if(!Q)return;const C=Q.S.D.C,k=near(1/30,12);q.x+=(S.e.x+.05-q.x)*k;q.y+=(S.e.y+.05-q.y)*k;q.h=2.62+.05*Math.sin(T()*(bare()?1.2:2.6));q.cell=[C.shell,C.mask,C.pure][v.mask];q.tint=v.mask?bare()?[1.35,1.28,1.1]:[1,1.05,1.3]:RED;q.rot=v.mask===0?.1*Math.sin(T()*9):.04*Math.sin(T()*1.7);}}));
 return frame(S,v,{every:show,tick(){return false;},shape(k,m){return v.mask===0?{...m,k:m.k*P.light}:v.mask===1?{...m,k:m.k*P.heavy,recovery:m.recovery+P.slow}:m;},after(r){v.dealt=0;v.last=T();v.wake=0;return v.mask===0?T()+(r-T())*P.fast:v.mask===1?r+P.slow:r;},
  held:()=>false,taken(d,open){if(bare()&&!S.atk)v.wake=T()+P.calm;if(!open)return bare()?P.deep:null;v.dealt+=d;if(v.dealt<S.e.maxHp*P.knock)return null;v.dealt=0;const i=v.mask;G(()=>{const Q=kit(),C=Q.S.D.C;Q.thing({x:S.e.x,y:S.e.y,h:2.6,cell:[C.shell,C.mask,C.pure][i],s:.8,vx:1.6,vy:-1.6,vh:2.4,g:6,spin:5,life:1.1,out:.4,kind:'r4599-off'});Q.clank(.9);});v.mask=(i+1)%3;v.wake=0;v.last=T()+P.open[i];v.win(P.open[i],'open','unmasked');return null;},
  leave(){v.mask=v.dealt=v.wake=0;v.last=T();sweepUp('r4599-mask');},look:()=>({mask:v.mask}),
  /* 맨얼굴: 베이거나 오래 기다리기 전에는 치지 않는다 */more:{hollow:()=>v.open>T()||bare()&&!(v.wake>T())&&T()-v.last<P.wait}});});

B.add('medal',R.medal,S=>{const P=R.medal,v={L:[],n:0,id:0,no:0,hit:false};
 const drop=(q,how)=>G(()=>{const t=one('things','r4600-medal',q.i),s=one('strands','r4600-beam',q.i);if(t){t.kind='r4600-off';t.move=null;if(how==='take'){t.vh=5;t.g=8;t.spin=9;gone(t,.7);}else{t.g=3;gone(t,.5);}}if(s){s.kind='r4600-out';gone(s,.25);}});
 const toss=()=>G(()=>{const Q=kit(),e=S.e,a=Math.atan2(player.y-e.y,player.x-e.x);let x=0,y=0,ok=false;/* 발치지만 저절로 밟히지는 않게 1.1칸 곁 */for(const o of[v.id%2?1.3:-1.3,v.id%2?-1.3:1.3,2.4,-2.4,0]){x=player.x+Math.cos(a+o)*1.15;y=player.y+Math.sin(a+o)*1.15;if(!blocked(x,y,.3)&&Math.hypot(x-e.x,y-e.y)>1){ok=true;break;}}if(!ok)return;const q={x,y,i:++v.id,at:T()};v.L.push(q);
  Q.thing({x:e.x,y:e.y,h:1.8,cell:Q.S.D.C.medal,s:.58,in:.05,front:0,tint:[.98,.94,.9],glow:1.7,kind:'r4600-medal',i:q.i,move:t=>{const k=clamp((T()-q.at)/.45),w=T()-q.at;t.x=mix(e.x,x,k);t.y=mix(e.y,y,k);t.h=mix(1.8,.45,k)+1.1*Math.sin(k*3.14);t.rot=k<1?k*9:.12*Math.sin(T()*3);/* 곧 사라질 때 깜빡인다 */const f=P.life-w<.9?.6+.4*Math.sin(T()*22):1;t.tint=[.98*f,.94*f,.9*f];}});pillar(x,y,'r4600-beam',q.i,{a:.3,wait:.4});Q.chime(6,.7);});
 return frame(S,v,{call:P.name,after(r){if(++v.n>=P.every&&v.L.length<P.max&&!v.C.on()){v.n=0;toss();}return r;},every(){if(v.open>T())return;for(const q of[...v.L]){const w=T()-q.at;if(w<.5)continue;if(Math.hypot(q.x-player.x,q.y-player.y)<P.near){for(const o of v.L)drop(o,o===q?'take':'');v.L=[];v.no=0;up('decorated');G(()=>{const Q=kit();for(let i=0;i<4;i++)Q.noise(.05,.08+.05*i,1800,900);Q.chime(1,1);});v.C.ask();break;}
    if(w>=P.life){v.L.splice(v.L.indexOf(q),1);drop(q,'');v.no++;up('refused4600');G(()=>kit().chime(3+v.no,.8));if(v.no>=P.n){v.no=0;for(const o of v.L)drop(o,'');v.L=[];v.win(P.open,'paper','snubbed');break;}}}},
  leave(){for(const q of v.L)drop(q,'');v.L=[];v.n=v.no=0;sweepUp('r4600-medal');sweepUp('r4600-beam');},look:()=>({medals:v.L.filter(q=>T()-q.at>.5).map(q=>[q.x,q.y]),refused:v.no})});});

B.add('sides',R.sides,S=>{const P=R.sides,v={n:0,at:0,line:0,guilty:1,hit:false},lat=p=>-Math.sin(v.line)*(p.x-S.e.x)+Math.cos(v.line)*(p.y-S.e.y);
 const clear=()=>{v.at=0;v.n=0;sweepUp('r4601-stand');sweepUp('r4601-beam');sweepUp('r4601-line');};
 const raise=()=>G(()=>{const Q=kit(),e=S.e,C=Q.S.D.C;v.at=T();const a=Math.atan2(player.y-e.y,player.x-e.x);/* 금은 그와 영웅 사이를 조금 비켜 지난다: 영웅은 늘 유죄 쪽에 선다 */v.guilty=(v.turn=-(v.turn||-1));v.line=a-v.guilty*.3;const P3=r=>Q.V(e.x+Math.cos(v.line)*r,.08,e.y+Math.sin(v.line)*r);Q.strand({p:[P3(.4),P3(1.5),P3(2.7),P3(3.9)],row:Q.S.D.K.gaze,w:.34,w1:.34,grow:0,speed:5,sway:0,rep:.3,flow:.8,a:.9,add:.3,kind:'r4601-line',i:0});
  for(const s of[0,1]){const sg=s?-v.guilty:v.guilty;let x=0,y=0;for(const d of[2.1,1.7,1.3]){x=e.x+Math.cos(v.line+sg*.85)*d;y=e.y+Math.sin(v.line+sg*.85)*d;if(!blocked(x,y,.25))break;}Q.thing({x,y,cell:s?C.chair:C.jar,s:1.1,base:true,rise:0,riseTo:1,speed:8,front:0,tint:s?GOLD:RED,kind:'r4601-stand',i:s,move:q=>{const b=.75+.3*Math.sin(T()*(s?5:13));q.tint=(s?GOLD:RED).map(c=>c*b);}});if(s)pillar(x,y,'r4601-beam',0,{a:.55});}Q.clank(.8);Q.chime(3,.9);});
 return frame(S,v,{call:P.name,held:()=>!!v.at,every(){if(!v.at||v.open>T())return;if(T()-v.at<P.sec)return;const ok=lat(player)*v.guilty<-P.over;clear();if(ok)v.win(P.open,'page','mistrial');else{up('guilty');v.C.ask();}},after(r){if(++v.n<turn(P,S))return r;raise();pose(S.e,'call',P.sec*.9,.14,.4);return T()+P.sec+.3;},
  parried(){clear();},leave(){clear();},look:()=>({gavel:!!v.at,line:v.line,guilty:v.guilty})});});

B.add('sign',R.sign,S=>{const P=R.sign,dt=clock(),v={L:null,n:0,i:-1,at:0,dealt:0,hit:false},done=()=>{v.L=null;v.n=0;v.i=-1;v.at=0;sweepUp('r4602-page');},count=k=>v.L?v.L.filter(q=>q.s===k).length:0;
 const show=()=>{const Q=kit();if(!Q)return;if(!v.L)v.L=P.at.map(a=>{const[x,y]=spot(a,P.r);return{x,y,s:0};});const C=Q.S.D.C;v.L.forEach((q,i)=>{if(q.s===2||one('things','r4602-page',i))return;Q.thing({x:q.x,y:q.y,h:.62,cell:C.blank,s:1,in:.25,front:0,tint:[1.15,1.1,1],kind:'r4602-page',i,move:t=>{const w=v.i===i?clamp((T()-v.at-P.go)/P.sec):0,f=v.L?.[i]?.s===1;t.h=.62+.06*Math.sin(T()*2+i);t.rot=.06*Math.sin(T()*1.6+i*2)+(w>0?.05*Math.sin(T()*40):0);t.cell=f?C.stamp:C.blank;t.tint=f?RED:w>0?GOLD:[1.15,1.1,1];}});});};
 const end=()=>{v.i=-1;v.at=0;v.n=0;v.dealt=0;};
 return frame(S,v,{call:P.name,held:()=>v.i>=0,soft:()=>v.i>=0&&T()-v.at>P.go,every(){const d=dt();show();if(v.i<0||v.open>T())return;const q=v.L[v.i],e=S.e,dx=q.x-e.x,dy=q.y-e.y,l=Math.hypot(dx,dy);if(l>.75){const s=Math.min(l-.7,5*d),x=e.x+dx/l*s,y=e.y+dy/l*s;if(!G(()=>blocked(x,y,.3),true)){e.x=x;e.y=y;}}
    if(T()-v.at<P.go+P.sec)return;q.s=1;end();up('signed');G(()=>{kit().thump(.9);kit().chime(1,1);});if(count(1)>=P.win){done();v.C.ask();}},
  after(r){if(v.C.on()||++v.n<P.every)return r;const i=v.L?v.L.findIndex(q=>!q.s):-1;if(i<0){done();return r;}v.i=i;v.at=T();v.dealt=0;pose(S.e,'call',P.go+P.sec*.9,.14,.4);G(()=>kit().noise(.06,P.sec,2400,1700,'bandpass'));return T()+P.go+P.sec+.3;},
  taken(d){if(v.i<0)return null;v.dealt+=d;if(v.dealt<S.e.maxHp*P.cut)return null;const q=v.L[v.i],t=one('things','r4602-page',v.i);q.s=2;end();up('torn4602');G(()=>{const Q=kit();if(t){t.kind='r4602-off';t.move=null;t.g=4;t.vh=3;t.spin=6;gone(t,.8);}Q.noise(.1,.25,4200,1500);Q.spray(q.x,.8,q.y,Q.S.D.C.leaf,8,3.4,{s:.24});});const win=count(2)>=P.win;if(win){v.won=count(2);done();}v.win(win?P.open:P.torn,'leaf',win?'dethroned4602':'smudged');return null;},
  leave(){done();},look:()=>({signing:v.i>=0&&T()-v.at>P.go,signed:count(1),torn:v.L?Math.max(count(2),v.open>T()?v.won||0:0):v.won||0})});});

B.add('march',R.march,S=>{const P=R.march,v={n:0,left:0,line:0,at:0,clean:true,hit:false},path=()=>{const Q=kit(),e=S.e,p=k=>Q.V(e.x+Math.cos(v.line)*k,.1,e.y+Math.sin(v.line)*k);return[p(.5),p(P.len*.35),p(P.len*.7),p(P.len)];};
 const clear=()=>{v.left=0;v.at=0;v.n=0;const s=one('strands','r4603-line',0);if(s){s.kind='r4603-out';gone(s,.3);}};
 return frame(S,v,{chains:true,linked:()=>v.left>0,held:()=>v.at>T(),every(){const s=one('strands','r4603-line',0);if(s&&v.left>0)lay(s,path());},shape(k,m){return v.left>0?{...m,step:Math.max(m.step,1),near:.7,recovery:v.left>1?Math.min(m.recovery,P.link):m.recovery}:m;},landed(){if(v.left>0)v.clean=false;},
  after(r){if(v.left>0){if(--v.left>0){G(()=>kit().thump(.5));return T()+P.quick;}const ok=v.clean;clear();if(ok){v.win(P.open,'steel','overmarched');return v.open+.25;}return r+P.tired;}if(++v.n<turn(P,S))return r;v.left=P.n;v.clean=true;v.line=Math.atan2(player.y-S.e.y,player.x-S.e.x);v.at=T()+P.aim;pose(S.e,'call',P.aim*.8,.12,.3);G(()=>{const Q=kit();Q.strand({p:path(),row:Q.S.D.K.line,w:.5,w1:.38,grow:0,speed:5,sway:0,rep:.3,flow:1.6,a:.95,add:.5,kind:'r4603-line',i:0});Q.chime(2,.9);Q.chime(5,.7);});return v.at+.02;},
  parried(){clear();},leave(){clear();},look:()=>({march:v.left,line:v.line}),more:{aim:()=>v.left>0?v.line:undefined,seek:()=>v.left>0?v.line:undefined,pick:()=>v.left>0?['chop','sweep','crush'][P.n-v.left]:null,bound:()=>v.left>0?['chop','sweep','crush'][P.n-v.left]:null}});});

B.add('portrait',R.portrait,S=>{const P=R.portrait,dt=clock(),v={ink:0,blank:0,x:null,y:null,sp:0,hit:false};
 const show=()=>halo(S,'r4604-sheet',1,(i,Q)=>({x:S.e.x,y:S.e.y,h:2.7,cell:Q.S.D.C.torn,s:.95,in:.25,front:0,tint:[1.3,1.28,1.2],move:q=>{const Q=kit();if(!Q)return;const k=near(1/30,10),b=v.blank/P.blank;q.x+=(S.e.x+.5-q.x)*k;q.y+=(S.e.y-.5-q.y)*k;q.h=2.65+.05*Math.sin(T()*2);q.rot=.05*Math.sin(T()*1.4)+(v.ink>.6?.05*Math.sin(T()*38):0);/* 그려질수록 붉고, 비어 있을수록 금빛 */q.tint=v.ink>.02?[1.35,mix(1.28,.4,v.ink),mix(1.2,.3,v.ink)]:[1.2+.55*b,1.18+.22*b,1.15-.5*b];}}));
 return frame(S,v,{call:P.name,every(){const d=dt(),p=player;if(v.x===null){v.x=p.x;v.y=p.y;}if(d>0){const s=Math.hypot(p.x-v.x,p.y-v.y)/d;v.sp+=(s-v.sp)*near(d,6);}v.x=p.x;v.y=p.y;show();if(v.open>T()||v.C.on()||v.C.up()||G(()=>kit().S.mode,null)!=='fight')return;const was=Math.floor(v.ink*4);v.ink=clamp(v.ink+(v.sp<P.still?d/P.full:-d/P.fade));if(Math.floor(v.ink*4)>was)G(()=>kit().noise(.05,.16,2600,1400,'bandpass'));
    if(v.ink>=1){v.ink=v.blank=0;up('drawn');v.C.ask();return;}v.blank=v.ink<P.low?v.blank+d:0;if(v.blank>=P.blank){v.blank=v.ink=0;v.win(P.open,'torn','blank4604');}},
  parried(){v.ink*=.5;},leave(){v.ink=v.blank=v.sp=0;v.x=null;sweepUp('r4604-sheet');},look:()=>({ink:v.ink,blank:v.blank})});});

B.add('strokes',R.strokes,S=>{const P=R.strokes,v={L:[],n:0,k:0,turn:0,at:0,hit:false};
 const clear=snap=>{for(const s of all('strands','r4605-stroke')){s.kind='r4605-off';if(snap)for(const g of G(()=>kit().cut(s,.5,.9),[])||[])g.life=.8;gone(s,.35);}sweepUp('r4605-beam');v.L=[];v.n=0;};
 const draw=()=>G(()=>{const Q=kit();v.at=T();v.k=v.turn++%3===0?1:v.turn%3?2:0;v.L=P.at.map(a=>spot(a,P.r));v.L.forEach(([x,y],i)=>{const on=i===v.k,t=(i-1)*.5;/* 허공에 비스듬히 그은 획: 사람 키에서 바닥까지 */Q.strand({p:[Q.V(x+.8,2.9,y-.8),Q.V(x+.35,2.3+t*.3,y-.3),Q.V(x-.1,1.2,y+.15),Q.V(x-.35,.1,y+.3)],row:Q.S.D.K.stroke,w:on?P.thick:P.thin,w1:on?P.thick*.8:P.thin*.8,grow:0,speed:3.4,sway:.02,rep:.3,flow:.5,a:1,add:on?.35:.1,front:0,kind:'r4605-stroke',i});if(on)pillar(x,y,'r4605-beam',0,{a:.5});});Q.noise(.1,.4,1800,500,'bandpass');});
 return frame(S,v,{call:P.name,every(){if(!v.L.length||v.open>T()||T()-v.at<.45)return;const i=v.L.findIndex(([x,y])=>Math.hypot(x-player.x,y-player.y)<P.near);if(i===v.k){clear(true);v.win(P.open,'chip','unwritten');G(()=>kit().clank(1.3));}else if(i>=0||T()-v.at>P.life){clear(false);up(i>=0?'wrongline':'lateline');v.C.ask();}},
  after(r){if(v.L.length||v.C.on()||++v.n<turn(P,S))return r;draw();pose(S.e,'call',.6,.12,.3);return r+.4;},leave(){clear(false);},look:()=>({lines:T()-v.at<.45?[]:v.L,thick:v.k})});});

B.add('minute',R.minute,S=>{const P=R.minute,dt=clock(),v={a:0,in:0,doors:0,last:T(),hit:false},lag=()=>{const d=arc(Math.atan2(player.y-S.e.y,player.x-S.e.x),v.a);return d;};
 const show=()=>{const Q=kit();if(!Q)return;const e=S.e,p=k=>Q.V(e.x+Math.cos(v.a)*k,.9-.1*k,e.y+Math.sin(v.a)*k),w=[p(.35),p(.65),p(.95),p(1.3)],s=one('strands','r4606-hand',0);if(s){lay(s,w);s.add=.1+.4*v.in;}else Q.strand({p:w,row:Q.S.D.K.link,w:.2,w1:.1,grow:0,speed:4,sway:0,rep:.3,flow:.6,a:.92,add:.1,front:0,kind:'r4606-hand',i:0});
  /* R4609 바늘: 줄만으로는 무대의 줄과 헷갈린다. 줄 끝에 시계 바늘을 달아 바깥을 가리키게 한다 */if(!one('things','r4606-point',0))Q.thing({x:e.x,y:e.y,h:.7,cell:Q.S.D.C.hand,s:1.6,in:.3,front:0,tint:[1.5,1.45,1.6],kind:'r4606-point',i:0,move:q=>{const c=Math.cos(v.a),d=Math.sin(v.a),X=(c-d)*.707,Y=-(c+d)*.36,f=Math.hypot(X,Y);q.s=1.6*f;q.x=S.e.x+c*(P.len-.8);q.y=S.e.y+d*(P.len-.8);q.h=.7;q.rot=Math.atan2(Y,X)+Math.PI/2;q.glow=v.in>.02?3.3+.6*v.in:0;}});
  /* 바늘 뒤의 그늘: 금빛 조각이 따라온다 */if(!one('things','r4606-shade',0))for(let i=0;i<3;i++)Q.thing({x:e.x,y:e.y,h:.3,cell:Q.S.D.C.paint,s:.5,in:.3,front:0,tint:GOLD,kind:'r4606-shade',i,move:q=>{const b=v.a-mix(P.from+.2,P.to-.15,q.i/2);q.x=S.e.x+Math.cos(b)*1.8;q.y=S.e.y+Math.sin(b)*1.8;q.h=.32+.05*Math.sin(T()*3+q.i);q.tint=GOLD.map(c=>c*(.6+.6*v.in));}});
  halo(S,'r4606-door',P.n-v.doors,(i,Q)=>({x:e.x,y:e.y,h:2.7,cell:Q.S.D.C.gate,s:.62,in:.3,front:0,tint:[1.05,1.05,1.15],move:q=>{if(!kit())return;const n=P.n-v.doors,k=near(1/30,9),s=(q.i-(n-1)/2)*.68;q.x+=(S.e.x+s*.707-q.x)*k;q.y+=(S.e.y-s*.707-q.y)*k;q.h=2.68+.05*Math.sin(T()*1.8+q.i);q.tint=q.i===n-1?[1.05+.8*v.in,1.05+.4*v.in,1.15-.5*v.in]:[1.05,1.05,1.15];}}),q=>{q.kind='r4606-home';q.move=t=>{t.h+=.05;t.rot+=.03;};gone(q,.9);q.out=.6;});};
 return frame(S,v,{call:P.name,every(){const d=dt();if(!(v.open>T())&&!v.C.up()){v.a+=d*6.283/(P.spin[S.stage]??P.spin[0]);if(v.a>3.1416)v.a-=6.2832;const g=lag(),inside=g>P.from&&g<P.to&&hyp(S.e,player)<P.far;v.in=clamp(v.in+(inside?d/P.hold:-d/(P.hold*1.6)));
    if(v.in>=1){v.in=0;v.doors++;v.last=T();up('returned');G(()=>{kit().chime(1+v.doors*2,1);glint(S.e.x,2.6,S.e.y,8,.24);});if(v.doors>=P.n){v.doors=0;v.win(P.open,'snow','letgo');v.last=v.open;}}else if(T()-v.last>P.late&&!v.C.on()){v.last=T();v.C.ask();}}show();},
  leave(){v.in=v.doors=0;v.last=T();for(const k of['r4606-hand','r4606-point','r4606-shade','r4606-door'])sweepUp(k);},look:()=>({hand:v.a,doors:v.doors,returned:stats.returned||0})});});

B.who({'sz115-S07-3':'purer','sz115-RB-6':'medal','sz115-RC-3':'sides','sz115-RC-6':'sign','sz115-RE-3':'march','sz115-RF-1':'portrait','sz115-RG-3':'strokes','sz115-M-1':'minute'});
/* 악성 사념체 서른여덟(R4619): 못다 한 말이 먼저 나오고 몸이 뒤따른다. 저마다의 고유 기술(R1462)을 펼치는 동안에는 서 있고, 그 끝에서 기술의 모양을 잇는 동작으로 곧장 친다.
 * 위에서 떨어지거나 겨누는 것 → 내려치기, 훑거나 끌어당기는 것 → 휩쓸기, 잇따라 오는 것 → 두 번 치기, 무너지고 터지는 것 → 덮치기. 무대가 없는 싸움이라 이 기술이 곧 그의 장식이다 */
const THEN=Object.freeze({'r1462-sn01':'chop','r1462-sn02':'chop','r1462-sn03':'sweep','r1462-sn04':'twin','r1462-sn05':'sweep','r1462-sn06':'crush','r1462-sn07':'crush','r1462-sn08':'crush',
 'r1462-sn09':'twin','r1462-sn10':'chop','r1462-sn11':'sweep','r1462-sn12':'chop','r1462-sn13':'twin','r1462-sn14':'crush','r1462-sn15':'twin','r1462-sn16':'crush',
 'r1462-sn17':'crush','r1462-sn18':'sweep','r1462-sn19':'twin','r1462-sn20':'chop','r1462-sn21':'sweep','r1462-sn22':'chop','r1462-sn23':'crush','r1462-sn24':'sweep',
 'r1463-ts01':'chop','r1463-ts02':'twin','r1463-ts03':'crush','r1463-ts04':'sweep','r1463-ts05':'chop','r1463-ts06':'sweep','r1463-ts07':'crush','r1463-ts08':'sweep',
 'r1463-ts09':'chop','r1463-ts10':'twin','r1463-ts11':'twin','r1463-ts12':'crush','r1463-ts13':'sweep','r1463-ts14':'twin'});
B.add('grudge',R.grudge,S=>{const P=R.grudge,k=THEN[S.key],v={on:false,until:0};
 return{kind:'grudge',v,tick(){if(S.e.r1462Cast){v.on=true;S.e.state='idle';S.e.moving=false;S.e.direction=facing(player.x-S.e.x,player.y-S.e.y);return true;}if(v.on){v.on=false;v.until=T()+P.late;S.rest=T()+P.quick;up('grudges');}return false;},
  /* 물러난 영웅에게는 닿는 거리까지 다가가 친다. 너무 멀어지면 잊는다 */pick(d){if(!(v.until>T()))return null;if(d>S.D.moves[k].to)return null;v.until=0;return k;},hollow:()=>v.until>T()&&hyp(S.e,player)>S.D.moves[k].to,
  shape:(n,m)=>m,after:r=>r,taken:()=>null,lazy:()=>false,busy:()=>false,parried(){v.until=0;},leave(){v.on=false;v.until=0;},inspect:()=>({grudge:v.until>T()})};});
B.who(Object.fromEntries(Object.keys(THEN).map(k=>[k,'grudge'])));
window.__STORYWORLD_BOSS_TRAIT_H_R4599__=Object.freeze({revision:'R4599',RULE:R});
})();
