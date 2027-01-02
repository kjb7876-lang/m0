/* R3050 연출을 이용한 공격: 등장 장면에서 보스 곁에 서 있던 것이 실제로 때린다.
 *  잔인한 구원: 거대한 강철 손 둘이 영웅을 양옆에서 감싸 쥐거나, 하늘에서 뒤집혀 내리누른다
 *  눈보라 속의 소년: 등 뒤의 그림자가 채찍처럼 휘어 내리치고, 여우 가면이 몸을 뒤로 뺐다가 물어뜯는다
 *  불을 지른 남자: '분노의 변신'(R1263)의 곰·늑대·용을 장면의 불짐승이 직접 한다. 맞는 때와 피해는 옛것과 똑같다
 * 고유 스킬(R1346)의 한 차례를 대신 쓰므로 횟수·재사용 시간·피해 상한(공격력의 1.4배)이 그대로다. 바닥 예고 대신 .9초 넘는 몸짓이 예고다.
 * 장면이 쉬는 때(무한생존·탑·움직임 줄이기·국면 전환)와 벽 너머에서는 옛 고유 스킬이 나온다. 끄기: localStorage 'storyworld.r3050.attacks'='off'. */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit;if(!F?.kit||!U||window.__STORYWORLD_SCENE_ATTACKS_R3050__)return;
const Q=F.kit,{row}=U,{V,clamp,mix,ease,rnd,strands,things,strand,pluck,thing,spray,of,clank,thump,noise,rumble,whoosh,shake,low}=Q;
const KEY='storyworld.r3050.attacks',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>time,0),P=()=>G(()=>player,null);
let on=G(()=>localStorage.getItem(KEY),null)!=='off',installed=false,lastError=null;const stats={casts:0,mates:0,sins:0,hits:0,dealt:0,breaks:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const RULE=Object.freeze({tell:.9,reach:9,cap:1.4}),SX=Math.SQRT1_2,REJECT=['ignored','invulnerable','parried'];
const calm=()=>G(()=>settings.reducedMotion===true,false)||G(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,false);
const near=(k,r)=>1-Math.exp(-k*r),cube=k=>k*k*k,span=(t,a,b)=>clamp((t-a)/(b-a)),side=(x,y)=>(x-y)*SX/* 화면 오른쪽 */,deep=(x,y)=>(x+y)*SX;
const blend=(a,b,k)=>a.map((p,i)=>p.map((v,j)=>mix(v,b[i][j],k)));
const lay=(s,w)=>{for(let k=0;k<4;k++)for(let j=0;j<3;j++)s.p[k][j]=w[k][j];};
const K=()=>Q.S.D.K,C=()=>Q.S.D.C;

/* 지금 하는 공격 하나. t = 시작부터의 초 */
/* R4522 여럿이 함께: crew = 지금 함께 움직이는 공격들(맨 앞이 주인), A = 지금 말하고 있는 하나. 주인이 먼저 끝나면 다음이 주인이 된다 */let A=null,serial=0;const crew=[],turns=new WeakMap(),live=a=>crew.includes(a);
/* 빌린 물건은 저를 빌린 공격의 시계로 움직인다 */const as=(a,f,v,dt,was)=>{if(!live(a))return;const keep=A;A=a;try{f(v,dt,was);}finally{A=keep;}};
/* 이미 다른 공격이 쥔 물건은 또 빌리지 않는다(짝이 서지 않을 뿐, 주인은 그대로 간다) */const claim=(q,a=A)=>{if(q.lent&&q.lent!==a&&live(q.lent))throw Error('busy');q.lent=a;a.back.push(()=>{if(q.lent===a)q.lent=null;});};
const ready=e=>!!(on&&installed&&Q.S&&Q.S.e===e&&Q.S.mode==='fight'&&!(Q.S.r3050BreakTo>T())&&e.hp>0&&F.owns(e)&&!calm());
const hits=(t,k,test)=>A.hits.push({t,k,test,done:false});
/* t 부터 until 까지 훑고 지나가는 것: 닿는 순간 한 번만 때린다 */const touch=(t,until,k,test)=>A.hits.push({t,until,k,test,done:false});
/* 장면의 물건을 잠시 빌린다. 돌려주면 그 물건은 제 움직임으로 돌아간다 */
const lend=(q,move)=>{
 const a=A;claim(q);const old={move:q.move,s:q.s,a:q.a,front:q.front,h:q.h,base:q.base,x:q.x,y:q.y,rot:q.rot,cell:q.cell};
 const mine=(v,dt)=>as(a,move,v,dt);
 q.move=mine;
 a.back.push(()=>{if(q.move===mine)Object.assign(q,old);});
 return q;
};
const own=q=>{if(q)A.mine.push(q);return q;};
// 충격의 크기만 미리 적고, 진동은 실제 피해가 확인된 한 프레임에만 준다.
function impact(strength){if(A){A.impact=strength;A.impactAt=A.t;}}
function deflect(a){
 const {S,e}=a,until=T()+.48;
 // R2951의 기존 전환 정지 처리로 공격을 거둔다. 영웅의 무적 시간과는 무관하다.
 S.r3050BreakTo=until;
 if(!(S.holdTo>until)){S.hx=e.x;S.hy=e.y;S.holdTo=until;}
 e.r1640Quiet=Math.max(+e.r1640Quiet||0,until);
 stats.breaks++;
 finish();
 // 기존 장면의 파편이 양옆으로 벌어져 반격할 자리를 남긴다.
 const cell=S.D.C.spark;
 if(cell!==undefined)for(const side of [-1,1]){
  thing({x:e.x,y:e.y,h:1.2,cell,s:.44,vx:side*2.4,vy:-side*2.4,vh:1.3,g:9,drag:2,
   tint:[1.1,.98,.72],a:.84,life:.36,out:.24,spin:side*3,kind:'r3050-deflect'});
 }
}
function strike(h){
 const a=A,p=P(),e=a.e;
 if(!p||!(p.hp>0)||p.invincible>0||!h.test(p))return;
 const d=a.power*h.k*a.k,hp=p.hp;
 if(a.dealt+d>a.power*RULE.cap+1e-9)return;
 const r=G(()=>hurt(d,{r1346:a.key,r3050:a.id,source:e,enemy:e,kind:a.brand?'r1346-signature':'r3050-scene'}),false);
 if(!live(a)||Q.S!==a.S||a.S.mode!=='fight'||!(e.hp>0))return;
 if(r==='parried'){deflect(a);return;}
 if(r===false||REJECT.includes(r))return;
 a.dealt+=d;stats.hits++;stats.dealt+=d;
 if(r==='hit'||r==='revived'||p.hp<hp)shake(a.t-a.impactAt<=.1?a.impact:.32);
}
const dust=(x,y,n=8)=>{spray(x,.15,y,C().dust,Math.ceil(n/2),2.6,{leaf:true,s:.34});spray(x,.2,y,C().metal,n,5,{s:.26});};

// ── 잔인한 구원 ── 두 손은 사슬에 묶여 있어서 사슬이 팽팽하게 따라온다
const ropes=(hand,k)=>{for(const s of of(strands,'haul'))if(s.i%2===k){const y=hand.h+(Math.cos(hand.rot)>0?1.1:.1);s.p[0][0]=hand.x;s.p[0][1]=y;s.p[0][2]=hand.y;for(let j=0;j<3;j++){s.p[1][j]=mix(s.p[0][j],s.p[3][j],.33);s.p[2][j]=mix(s.p[0][j],s.p[3][j],.68);}s.p[1][1]-=.25;s.p[2][1]-=.2;}};
function clap(){const H=row(things,'hand').slice(0,2);if(H.length<2)return null;const p=P(),aim={x:p.x,y:p.y},HIT=1.12,LOCK=.76,home=H.map(q=>[q.x,q.y,q.s,q.rot]);let shut=false;
 H.forEach((q,k)=>lend(q,(v,dt)=>{const t=A.t,s=k?1:-1,out=mix(2.7,3.3,ease(span(t,.45,.95))),d=mix(out,.72,cube(span(t,.95,HIT))),go=ease(t/.46);
  if(t<LOCK&&!k){/* 걷던 쪽을 읽고 앞질러 쥔다: 방향을 바꾸면 빗나간다 */const w=near(dt,7),h=P();aim.x+=(h.x+A.v[0]*.3-aim.x)*w;aim.y+=(h.y+A.v[1]*.3-aim.y)*w;}
  v.x=mix(home[k][0],aim.x+s*SX*d,go);v.y=mix(home[k][1],aim.y-s*SX*d,go);v.s=mix(home[k][2],3.5,go);v.h=Math.sin(Math.PI*clamp(t/.46))*.9;
  /* 벌렸다가 안쪽으로 덮치고, 쥔 채로 부르르 떤다 */v.rot=t<.95?mix(home[k][3],-s*.34,ease(span(t,.2,.8))):mix(-s*.34,s*.42,ease(span(t,.95,HIT)))+(t>HIT?Math.sin(t*60)*.02*(1-span(t,HIT,HIT+.4)):0);v.cell=t>HIT-.03?C().grip:C().open;}));
 hits(HIT,.35,h=>Math.abs(side(h.x-aim.x,h.y-aim.y))<1.1&&Math.abs(deep(h.x-aim.x,h.y-aim.y))<.7);
 return{len:HIT+.42,sound:[[0,()=>{clank(.8);noise(.12,.5,260,120);}],[.5,()=>clank(.5)]],tick(){H.forEach((q,k)=>ropes(q,k));if(!shut&&A.t>=HIT){shut=true;dust(aim.x,aim.y,14);spray(aim.x,1.4,aim.y,C().spark,low()?4:10,5,{s:.24,add:.6,flat:.6});for(const s of of(strands,'haul'))pluck(s,.16);clank(1.5);thump(1.1);impact(.5);}}};}
function press(){const H=row(things,'hand').slice(0,2);if(H.length<2)return null;const two=Q.S.stage>0,first=A.n%4===1?0:1,list=two?[first,1-first]:[first],p=P(),end=[];
 list.forEach((k,n)=>{const q=H[k],o=n*.55,LOCK=.78+o,HIT=1.1+o,home=[q.x,q.y,q.s,q.rot],aim={x:p.x,y:p.y},turn=(k?-1:1)*Math.PI;let shut=false;end.push(HIT);
  lend(q,(v,dt)=>{const t=A.t,go=ease(span(t,o*.4,o*.4+.55)),drop=cube(span(t,LOCK+.06,HIT)),off=ease(span(t,HIT+.36,HIT+.86));if(t<LOCK){const w=near(dt,8),h=P();aim.x+=(h.x-aim.x)*w;aim.y+=(h.y-aim.y)*w;}
   /* 손목을 축으로 뒤집혀 손가락이 아래를 본다. 떨어지기 직전 한 번 더 치켜든다 */const high=mix(5.3,3.25,drop)+.45*Math.sin(Math.PI*span(t,LOCK-.2,LOCK+.14));
   v.x=mix(mix(home[0],aim.x,go),home[0],off);v.y=mix(mix(home[1],aim.y,go),home[1],off);v.h=high*go*(1-off);v.rot=mix(home[3],turn,go)*(1-off)+home[3]*off;v.s=mix(mix(home[2],3.6,go),home[2],off);v.cell=t>HIT-.02&&off<.5?C().grip:C().open;v.front=go>.5&&off<.5?1:null;
   ropes(v,k);if(!shut&&t>=HIT){shut=true;dust(aim.x,aim.y,12);spray(aim.x,.2,aim.y,C().spark,low()?3:7,4.6,{s:.2,add:.6,flat:.6});clank(1.1);thump(1.2);impact(n?.35:.55);}});
  hits(HIT,.35,h=>Math.hypot(h.x-aim.x,h.y-aim.y)<.95);});
 return{len:Math.max(...end)+.9,sound:[[0,()=>{clank(.8);whoosh(.7);}],[.86,()=>whoosh(1.1)]],tick(){for(let k=0;k<2;k++)if(!list.includes(k))ropes(H[k],k);}};}

// ── 눈보라 속의 소년 ──
function lash(){const L=row(strands,'shade');if(L.length<6)return null;const e=A.e,list=[[L[1],-1,.86,.35],[L[4],1,1.02,.35],[L[2],0,1.32,.35]],aim=[null,null,null],w=L.map(s=>[s.w1,s.w]);A.back.push(()=>L.forEach((s,i)=>{s.w1=w[i][0];s.w=w[i][1];}));const done=[],glow=[0,1,2].map(i=>own(strand({p:[0,1,2,3].map(()=>V(e.x,1,e.y)),row:K().gale,w:.5,w1:.62,grow:1,rep:.34,flow:2.6,sway:0,a:0,add:.55,front:null,kind:'r3050-lash',i}))),wide=A.n%4===0?.34:.5/* 좁은 부채와 넓은 부채를 번갈아 쓴다 */;
 const spot=(n,o)=>{const p=P(),dx=p.x-e.x,dy=p.y-e.y,d=Math.max(2,Math.hypot(dx,dy)),a=Math.atan2(dy,dx)-o*wide,r=d+1.1;return{x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r,c:Math.cos(a),s:Math.sin(a),r};};
 list.forEach(([s,o,at,k],n)=>hits(at+.16,k,h=>{const m=aim[n];if(!m)return false;const x=h.x-e.x,y=h.y-e.y,u=x*m.c+y*m.s;return u>0&&u<m.r+.3&&Math.abs(x*m.s-y*m.c)<.5;}));
 return{len:2.1,sound:[[.05,()=>noise(.14,.8,300,90)]],tick(){const t=A.t;list.forEach(([s,o,at],n)=>{if(!strands.includes(s))return;/* 세 가닥이 위로 곧추서 뒤로 휘었다가 하나씩 내리꽂힌다 */if(!aim[n]&&t>=at-.1)aim[n]=spot(n,o);
   const m=aim[n]||spot(n,o),b=[s.p[0][0],s.p[0][1],s.p[0][2]],X=(r,h)=>V(b[0]+m.c*r,h,b[2]+m.s*r),up=ease(span(t,.02+n*.06,.62+n*.06)),cr=Math.sin(t*9+n*2)*.12,fan=o*1.5*SX,W=(r,h,k)=>{const q=X(r,h);q[0]+=fan*k;q[2]-=fan*k;return q;},raise=[V(...b),W(-.35,1.9,.5),W(-.8+cr,3.7,1.1),W(-1.5-.6*span(t,at-.24,at),4.2+cr,1.5)],R=Math.hypot(m.x-b[0],m.y-b[2]),down=[V(...b),X(R*.2,2.5),X(R*.62,1.5),V(m.x,.12,m.y)],hit=span(t,at,at+.16),off=ease(span(t,at+.4,at+.85));
   const rest=s.p.map(q=>[...q]);lay(s,blend(blend(blend(rest,raise,up),down,hit*hit),rest,off));/* 밑동은 굵고 끝은 뾰족하게 */s.w1=mix(mix(.34,.3,up),.34,off);s.w=mix(1.25,3.2,up*(1-off));/* 닿는 0.1초에 가장 굵고 뚜렷하다: 눈보라가 채찍을 타고 번쩍인다 */const snap=span(t,at+.06,at+.15)*(1-ease(span(t,at+.24,at+.46)));s.w*=1+.12*snap;s.w1*=1+1.6*snap;/* 뒤에서 앞으로 넘어오는 한순간 화면에서 짧게 접히면 넓은 띠가 네모로 보인다: 화면 길이만큼만 굵다 */{let len=0;for(let i=1;i<s.p.length;i++){const u=s.p[i],v=s.p[i-1],x=u[0]-v[0],y=u[1]-v[1],z=u[2]-v[2];len+=Math.hypot((x-z)*.71,y*.82+(x+z)*.41);}const thin=Math.min(1,len/(s.w*1.5));s.w*=thin;s.w1*=thin;}const q=glow[n];if(q){lay(q,s.p);q.w=.5;q.w1=.62;q.a=.9*snap;}
   if(!done[n]&&t>=at+.15){done[n]=true;for(let i=1;i<5;i++){const u=i/4;spray(mix(e.x,m.x,u),.15,mix(e.y,m.y,u),C().ice,low()?1:3,3.4,{s:.2});}spray(m.x,.2,m.y,C().flake,low()?4:9,4,{s:.24,leaf:true});thump(o?.6:1);noise(.16,.3,900,120);impact(o?.18:.4);}});}};}
function bite(){const q=of(things,'fox')[0];if(!q)return null;const e=A.e,p=P(),aim={x:p.x,y:p.y},HIT=1.12,LOCK=.86,home=[q.x,q.h,q.y],far=3.5;let out=null,shut=false,dir=[1,0];
 const tail=own(strand({p:[0,1,2,3].map(()=>V(...home)),row:K().shade,w:.9,w1:.7,rep:.3,flow:.8,sway:0,grow:1,a:0,kind:'r3050-tail',front:null}));
 lend(q,(v,dt)=>{const t=A.t;if(t<LOCK){const w=near(dt,8),h=P();aim.x+=(h.x-aim.x)*w;aim.y+=(h.y-aim.y)*w;const x=aim.x-e.x,y=aim.y-e.y,l=Math.hypot(x,y)||1;dir=[x/l,y/l];}
  const up=ease(span(t,0,.6)),back=ease(span(t,.5,.96)),go=cube(span(t,.96,HIT)),past=span(t,HIT,HIT+.2),hx=e.x-dir[0]*(1.1+back*1.1),hy=e.y-dir[1]*(1.1+back*1.1),hh=4+back*.35;
  const X=aim.x+dir[0]*1.25*ease(past),Y=aim.y+dir[1]*1.25*ease(past),tl=(dir[0]-dir[1])*SX;
  v.x=mix(mix(home[0],hx,up),X,go);v.y=mix(mix(home[2],hy,up),Y,go);/* 턱 끝이 바닥에 묻히지 않는 높이 */v.h=mix(mix(home[1],hh,up),1.86,go)+past*.4;v.s=mix(mix(2.2,3.2,up),3.6,go);v.front=go>.3?1:null;/* 뒤로 뺄 때 턱을 벌리고 닿는 순간 다문다 */v.cell=t>.44&&t<HIT+.08?C().maw:C().fox;
  /* 몸을 뒤로 뺐다가 턱을 앞세워 물어뜯는다 */v.rot=-tl*.35*back*(1-go)+tl*.55*go+Math.sin(t*34)*.035*back*(1-go);const off=span(t,HIT+.2,HIT+.42);v.a=t<HIT+.5?mix(.95,0,off):mix(0,.88,span(t,HIT+.55,HIT+.95));if(t>=HIT+.46){v.x=home[0];v.y=home[2];v.h=home[1];v.s=2.2;v.rot=0;v.front=0;v.cell=C().fox;}out=v;});
 hits(HIT,.35,h=>Math.hypot(h.x-aim.x,h.y-aim.y)<1);
 return{len:HIT+.98,sound:[[0,()=>noise(.14,.9,420,90)],[.9,()=>whoosh(1.3)]],tick(){const t=A.t;if(tail&&out){const b=[e.x-dir[0]*.7,.4,e.y-dir[1]*.7],m=[out.x,out.h,out.y];lay(tail,[b,[b[0]-dir[0]*.6,2.4,b[2]-dir[1]*.6],[mix(b[0],m[0],.6),Math.max(m[1],2.6)+.5,mix(b[2],m[2],.6)],m]);tail.a=.92*ease(span(t,.05,.4))*(1-span(t,HIT+.18,HIT+.42));}
  if(!shut&&t>=HIT){shut=true;spray(aim.x,.8,aim.y,C().spark,low()?4:10,4.6,{s:.2,add:.6,flat:.6});spray(aim.x,.2,aim.y,C().flake,low()?5:12,4.6,{s:.26,leaf:true});spray(aim.x,1.2,aim.y,C().fan,3,3.4,{leaf:true,s:.5});thump(1.2);clank(.6);noise(.2,.4,700,90);impact(.5);}}};}

const MOVES={u202:[{name:'감싸 쥐는 손',run:clap},{name:'내리누르는 손',run:press}],ep1b06b:[{name:'그림자 채찍',main:true,run:lash},{name:'맘몬의 입',main:true,run:bite}]};
/* 다른 장면의 공격을 더한다(R3051~). 이미 있는 자리는 덮지 않는다 */const add=(z,list)=>{if(MOVES[z]||!list?.length)return false;MOVES[z]=list;return true;};
/* R4443: main = 그 무대의 주인만 쓰는 공격. 앞서 무대를 빌려 쓰는 보스(also)는 나머지로 */const guest=e=>!!Q.S.D.also&&e.nativeId===Q.S.D.also;
const prior=new WeakMap();/* R4481: 둘째 국면부터 둘레의 줄이 날아와 묶는 공격이 끼어든다 */const next=e=>{/* R4453: 고유 특성이 이름으로 부른 공격이 먼저 */const c=Q.S?.call4453,w=c&&ready(e)?MOVES[Q.S.z]?.find(q=>q.name===c):null;if(w&&!(w.share&&Q.S.stage>0/* 여럿이 함께 오는 둘째 국면부터만. 첫 국면에서 끼우면 보스가 직접 치는 수가 준다 */&&!A&&prior.get(e)===w.name))return w;/* share = 부른 것도 두 번 잇지 않고 사이에 다른 장식이 한 번 나온다 */const x=!w&&ready(e)/* 부른 것 사이에는 묶는 줄 말고 함께 덮치는 장식이 온다 */&&window.__STORYWORLD_BOSS_LASH_R4481__?.move?.(e,Q.S,turns.get(e)||0);if(x)return x;const L=ready(e)&&MOVES[Q.S.z]?.filter(q=>(!q.main||!guest(e))&&(!q.guest||guest(e))/* 무대를 빌려 쓰는 보스만(R4454) */&&!q.called/* 부를 때만 나오는 공격 */&&(!q.more||band));return L?.length?L[(turns.get(e)||0)%L.length]:null;};
const seen=e=>{const p=P();return!!p&&Math.hypot(p.x-e.x,p.y-e.y)<=RULE.reach&&G(()=>clearLine(e,p),true)!==false;};
function begin(e,m,key,soft=1,mate=false){if(!mate&&Q.S.call4453===m.name)Q.S.call4453=null;const n=turns.get(e)||0,a=A={mate,first:0,rise:0,rate:1,id:++serial,name:m.name,e,S:Q.S,key,n,t:0,last:T(),power:Math.max(1,+e.damage||20),k:(m.k??1)*soft,brand:m.brand>1?Math.floor(n/2)%m.brand===0:m.brand!==false,dealt:0,hits:[],back:[],mine:[],run:null,v:[0,0],p0:null};crew.push(a);
 let run=null;try{run=m.run();}catch(x){if(x?.message!=='busy')fail(x);}/* 조용히 삼키면 공격이 안 나오는 까닭을 모른다 */
 if(!run){end(a);return false;}
 A.run=run;if(mate)return true;turns.set(e,n+1);G(()=>window.__STORYWORLD_STRIKE_WEIGHT_R4128__?.cast?.(e,A.hits.map(h=>h.t),{scene:true}));/* R4132: 첫 타격에 맞춘 예고음 */
 // 무거운 화면 전체 효과 대신, R2951이 영웅과 보스 주변을 보존하는 기존 조명만 쓴다.
 if(A.hits.length&&!low())A.tell=clamp(Math.min(...A.hits.map(h=>h.t)),.8,1.2);
 /* 몸의 시전 동작(보스 3D 는 이 시각부터 .55초 뒤에 내지른다)을 첫 타격에 맞춘다 */if(A.hits.length)e.r1346CastT=T()+Math.max(0,Math.min(...A.hits.map(h=>h.t))-.55);return true;}
/* 고유 스킬 차례가 오면 R1346 이 묻는다. 참이면 이 공격이 그 차례를 대신한다 */
/* soft = 부르는 쪽이 세기를 낮춘다(R4480: 자주 나오는 만큼 한 대는 가볍게) */function take(e,key,soft=1){if(A||!MOVES[Q.S?.z]||!ready(e)||!seen(e))return false;try{const m=next(e),free=!m?.called&&Q.S.call4453!==m?.name;if(!begin(e,m,key,soft))return false;prior.set(e,m.name);if(free)G(()=>gather(e,m,key,soft));}catch(x){fail(x);finish();return false;}stats.casts++;return true;}
/* 한 공격의 첫 타격 전까지는 짝의 시계를 늦춘다. 닿기 직전(TAIL)부터는 제 빠르기라 내리치는 맛과 피할 틈은 혼자 나올 때와 같다 */const BAND=Object.freeze({gap:.62,tail:.36,rise:.55,k:.7,slim:.62,arm:1/* 물건을 쥔 줄은 옆에서 오므로 덜 가늘게 */,most:[0,1,2]});
/* 끄기: 옛날처럼 하나씩만 */let band=G(()=>localStorage.getItem('storyworld.r4522.band'),null)!=='off';
const left=(a,t)=>{if(a.t>=a.first)return Math.max(0,t-a.t);return Math.max(0,a.rise-a.t)+(a.first-Math.max(a.t,a.rise))/a.rate+(t-a.first);},last=()=>{let v=0;for(const a of crew)for(const h of a.hits)if(!h.done)v=Math.max(v,left(a,h.until||h.t));return v;};
/* 여럿이 겹치면 줄은 가늘게: 영웅과 보스가 줄에 묻히지 않는다 */const slim=a=>{a.slim=BAND.slim;for(const q of a.mine)if(q.p){const k=q.kind==='r3051-arm'?BAND.arm:BAND.slim;q.w*=k;q.w1*=k;}};
/* 둘째 국면부터 그 무대의 다른 장식도 함께 일어난다. 앞의 것이 닿고 난 뒤에 닿도록 늦춰, 겹쳐 보여도 하나씩 피할 수 있다 */
function gather(e,m,key,soft){const L=MOVES[Q.S.z]||[],i=L.indexOf(m),n=band?BAND.most[Q.S.stage]||0:0;if(!n||i<0||m.called||m.solo)return;const main=A;let got=0;
 /* with = 먼저 부를 짝(함께 움직일 때 가장 잘 어울리는 것), 없으면 다음 차례 */const order=[...(m.with||[]).map(w=>L.find(q=>q.name===w)),...L.slice(i+1),...L.slice(0,i)];for(let j=0;j<order.length&&got<n;j++){const q=order[j];if(!q||order.indexOf(q)<j||q.called||q.solo||q.main&&guest(e)||q.guest&&!guest(e)||m.apart?.includes(q.name)||q.apart?.includes(m.name))continue;const at=last()+BAND.gap;
  if(!begin(e,q,key,soft*BAND.k,true)){A=main;continue;}const a=A,f=a.hits.length?Math.min(...a.hits.map(h=>h.t)):0;A=main;if(!f){end(a);A=main;continue;}
  const lead=Math.max(.1,f-BAND.tail),room=Math.max(lead,at-BAND.tail);/* 먼저 제 빠르기로 떠올라(rise) 함께 움직이는 것이 보이고, 든 채로 아주 천천히 제 차례를 기다린다 */a.first=lead;a.rise=lead*BAND.rise;a.rate=Math.min(1,(lead-a.rise)/Math.max(.01,room-a.rise));slim(a);got++;stats.mates++;stats.casts++;}if(got)slim(main);}
const title=e=>A?null:seen(e)?next(e)?.name||null:null;
/* 이미 제 판정을 가진 고유 스킬(R1239 같은 것)에 장면의 물건만 함께 움직인다. 여기서는 때리지 않는다 */
function join(e,name,run){if(!ready(e))return false;if(A)finish();try{const ok=begin(e,{name,run},String(e.nativeId||''));if(ok)stats.sins++;return ok;}catch(x){fail(x);finish();return false;}}
function finish(){while(crew.length)end(crew[0]);A=null;}
function end(a){const i=crew.indexOf(a);if(i<0)return;A=a;for(const f of a.back.reverse())G(f);crew.splice(crew.indexOf(a),1);for(const q of a.mine){for(const L of[strands,things]){const i=L.indexOf(q);if(i>=0)L.splice(i,1);}}A=crew[0]||null;}

// ── 불을 지른 남자 ── R1263 의 시전(자리와 시각)을 읽어 불짐승을 그 자리에 놓는다
const FIRE=(x,y,h,o={})=>own(strand({p:[V(x,-.05,y),V(x,h*.35,y),V(x,h*.7,y),V(x,h,y)],row:K().flame,w:.8,w1:.2,speed:7,flow:1.9,rep:.3,add:.35,a:.9,sway:.06,kind:'r3050-fire',...o}));
const burst=(x,h,y,n)=>{spray(x,h,y,C().spark,low()?Math.ceil(n/2):n,4.4,{s:.24,add:.6,flat:.6});spray(x,h,y,C().char,Math.ceil(n/3),3.6,{s:.24});};
function sinRun(c){const e=A.e,f=c.flags,hid=[...of(things,'beast'),...of(strands,'coil')].map(q=>[q,q.a]),lead=of(things,'beast').find(q=>q.i===0),from=lead?[lead.x,lead.y]:[e.x-1,e.y-1];A.back.push(()=>hid.forEach(([q,a])=>{q.a=a;}));
 for(const[q]of hid)if(q!==lead&&q.cell!==undefined)burst(q.x,q.base?q.s*.4:q.h,q.y,5);
 const bear=own(thing({x:from[0],y:from[1],cell:C().bear,s:4.5,base:true,rise:lead?1:.3,riseTo:1,speed:4,tint:[1.05,.95,.9],kind:'r3050-bear',in:lead?0:.1}));let trail=0,wolves=null,necks=null,maw=null,breath=null,fires=null,dir=[1,0],age=0,bye=0;
 const drop=q=>{for(const L of[strands,things]){const i=L.indexOf(q);if(i>=0)L.splice(i,1);}};
 const curve=(u,rear)=>{/* 보스의 등 뒤에서 감아 올라 머리 위로 넘어오는 목 *//* 끝이 영웅 쪽으로 넘어오게 휜다: 반대로 감기면 머리 뒤로 목의 단면이 드러난다 */const s=1-u,w=Math.sin(u*Math.PI*1.7)*1.05*((dir[0]+dir[1])*(dir[0]-dir[1])<0?1:-1);return[e.x-dir[0]*(2.1*s+rear*.9*u)+dir[1]*w,.1+4.1*Math.sin(Math.min(1,u*1.18)*Math.PI*.5)+rear*.7*u,e.y-dir[1]*(2.1*s+rear*.9*u)-dir[0]*w];};
 const part=(i,n,rear)=>{const a=i/n,b=(i+1)/n,P0=curve(a,rear),P3=curve(b,rear),P1=curve(mix(a,b,.33),rear),P2=curve(mix(a,b,.67),rear);return[P0,P1.map((v,j)=>(-5*P0[j]+18*v-9*P2[j]+2*P3[j])/6),P2.map((v,j)=>(2*P0[j]-9*P1[j]+18*v-5*P3[j])/6),P3];};
 return{len:9.5,tick(dt){age+=dt;const now=T(),b=f.bear;for(const[q,a]of hid)q.a=a*(1-span(age,0,q===lead?.02:.18));
  if(b&&bear&&c.phase==='bear'){const t=now-b.t0,jump=ease(t/.42);if(!b.charging){/* 앞발을 치켜들고 몸을 부풀린다 */bear.x=mix(from[0],b.x,jump);bear.y=mix(from[1],b.y,jump);bear.h=Math.sin(Math.PI*clamp(t/.42))*.8;bear.s=mix(4.5,5.1,ease(t/.55));bear.rot=Math.sin(t*38)*.025*span(t,.3,.55);if(t<dt*1.5){noise(.24,.8,300,80);rumble(.8,.7);}}
   else{const tl=(b.vx-b.vy)*SX;bear.x=b.x;bear.y=b.y;bear.h=Math.abs(Math.sin(now*13))*.34;bear.s=4.7;bear.rot+=(-tl*.42-bear.rot)*near(dt,14);trail-=dt;if(trail<=0){trail=.09;FIRE(b.x,b.y,1.25,{life:.55,w:.6});thump(.45);spray(b.x,.2,b.y,C().ash,2,2.4,{leaf:true,s:.3});}}}
  if(c.phase!=='bear'&&!wolves){/* 곰이 터져 늑대 다섯으로 흩어진다 */const x=b?.x??e.x,y=b?.y??e.y;burst(x,1.6,y,18);drop(bear);noise(.24,.7,900,140);wolves=c.wolves.map((w,i)=>own(thing({x:w.x,y:w.y,cell:C().wolf,s:2.7,base:true,rise:1,flip:(w.vx-w.vy)<0,tint:[1.5,1.36,1.24],kind:'r3050-wolf',i})));}
  if(wolves)c.wolves.forEach((w,i)=>{const q=wolves[i];if(!q)return;if(!w.live){/* 흩어졌던 늑대는 보스에게 되달려가 용으로 엉긴다(때리지 않는다) */if(!q.home){q.home=[q.x,q.y,0];burst(q.x,.5,q.y,4);}const g=q.home,k=ease((g[2]+=dt)/.5);q.x=mix(g[0],e.x-dir[0]*.6,k);q.y=mix(g[1],e.y-dir[1]*.6,k);q.flip=(e.x-g[0]-e.y+g[1])<0?-1:1;q.h=Math.abs(Math.sin(now*15+i))*.3;q.a=1-.5*k;if(g[2]>=.5){burst(q.x,.8,q.y,4);drop(q);wolves[i]=null;}return;}q.x=w.x;q.y=w.y;q.h=Math.abs(Math.sin(now*15+i*1.3))*.3;q.rot=Math.sin(now*15+i*1.3)*.1;});
  if(c.phase==='dragon'){const t=now-f.d0,p=P(),x=p.x-e.x,y=p.y-e.y,l=Math.hypot(x,y)||1;if(!f.breath)dir=[x/l,y/l];const N=5,rear=ease(span(t,.25,.62))*(1-ease(span(t,.68,.82))),gone=ease(span(t,2.15,2.6));
   if(!necks){necks=[];for(let i=0;i<N;i++)necks.push(own(strand({p:part(i,N,0),row:K().hide,w:mix(1.15,.72,i/N),w1:mix(1.15,.72,(i+1)/N),rep:.2,sway:0,speed:11,wait:i*.08,kind:'r3050-neck',i})));maw=own(thing({x:e.x,y:e.y,h:3,cell:C().dragon,s:3.9,in:.12,wait:N*.08+.02,tint:[1.3,1.18,1.1],kind:'r3050-maw'}));noise(.26,1.1,340,90);rumble(1,1);}
   const tip=curve(1,rear),tl=(dir[0]-dir[1])*SX,fl=tl<0?-1:1;necks.forEach((s,i)=>{if(!s)return;lay(s,part(i,N,rear));if(gone>0)s.a=1-gone;});if(maw){maw.flip=fl;/* 목의 마지막 마디가 머리 안쪽까지 들어온다 */maw.x=tip[0]+SX*fl*.42;maw.y=tip[2]-SX*fl*.42;maw.h=tip[1]+.34;maw.rot=fl*(.5*rear-.42*ease(span(t,.68,.8))*(1-ease(span(t,1.7,2.1))));maw.a=1-gone;maw.front=1;}
   if(f.breath&&!fires){fires=c.fires.map((q,i)=>FIRE(q.x,q.y,2+(i%2)*.5,{wait:Math.max(0,q.t0-now),life:1.35,w:1.05,w1:.25,i}));const z=c.fires[c.fires.length-1];if(z){const m=[maw?maw.x+SX*fl*1.25:e.x,maw?maw.h-.85:3,maw?maw.y-SX*fl*1.25:e.y],to=[z.x,.25,z.y];breath=[0,1,2].map(i=>own(strand({p:[m,[mix(m[0],to[0],.3),m[1]-.25+i*.3,mix(m[2],to[2],.3)],[mix(m[0],to[0],.68),1.25+i*.3,mix(m[2],to[2],.68)],[to[0]+(i-1)*.55*SX,to[1],to[2]-(i-1)*.55*SX]],row:K().flame,w:.55,w1:2.7-i*.5,speed:6.5,flow:3.4,rep:.24,add:.4,a:.85-i*.15,sway:.05,life:1.15,wait:i*.06,kind:'r3050-fire',i:9+i})));}
    noise(.34,1.2,620,90);thump(1);}
   if(breath&&t>.8&&t<1.7&&rnd(1)<dt*14){const q=c.fires[Math.floor(rnd(c.fires.length))];if(q)spray(q.x,.5,q.y,C().spark,2,3.2,{s:.18,add:.6,flat:.6});}}
  if(c.done){bye+=dt;for(const q of A.mine)q.a*=1-span(bye,0,.2);for(const[q,a]of hid)q.a=a*span(bye,.1,.4);}},over:()=>c.done&&bye>=.42};}
/* R1263 이 '분노의 변신'을 시작할 때 묻는다. 참이면 그쪽은 판정만 하고 그리지 않는다 */
function sin(c){if(c?.k!=='wrath'||Q.S?.z!=='ep1b07'||!ready(c.boss))return false;if(A)finish();try{const ok=begin(c.boss,{name:'분노의 변신',run:()=>sinRun(c)},'b07-boss');if(ok){c.boss.r1346CastT=T();stats.sins++;}return ok;}catch(x){fail(x);finish();return false;}}

function step(){for(let i=0;i<crew.length;){const a=crew[i];A=a;act(a);if(crew[i]===a)i++;}A=crew[0]||null;}
function act(a){
 const S=Q.S,now=T(),p=P();
 if(!on||S!==a.S||S.mode!=='fight'||!(a.e.hp>0)||!p||!(p.hp>0)||!F.owns(a.e)||now<a.last){finish();return;}
 const dt=clamp(now-a.last,0,.1),was=a.t;
 if(!dt)return;
 a.last=now;/* u = 늦추지 않은 시계: 기다리는 동안에도 맴돌고 떤다 */a.u=(a.u||0)+dt;a.t+=a.t<a.rise?Math.min(dt,a.rise-a.t+1e-6):a.t<a.first?Math.min(dt*a.rate,a.first-a.t+1e-6):dt;
 if(a.tell&&a.t<a.tell) {
  const weight=ease(a.t/.22)*(1-ease(span(a.t,a.tell-.2,a.tell)));
  S.dark=Math.min(S.dark,1-(.15+.025*S.stage)*weight);
 }
 // 순간이동은 방향 예측에서 뺀다.
 if(a.p0){
  const x=(p.x-a.p0[0])/dt,y=(p.y-a.p0[1])/dt,k=near(dt,8),fast=Math.hypot(x,y)>7;
  a.v[0]+=((fast?0:x)-a.v[0])*k;a.v[1]+=((fast?0:y)-a.v[1])*k;
  a.p0[0]=p.x;a.p0[1]=p.y;
 }else a.p0=[p.x,p.y];
 for(const[t,f]of a.run.sound||[])if(t>=was&&t<a.t)G(f);
 a.run.tick?.(dt);
 for(const h of a.hits){
  if(h.done||a.t<h.t)continue;
  if(h.until){
   if(a.t>h.until){h.done=true;continue;}
   if(!h.test(p))continue;
  }
  h.done=true;strike(h);
  if(!live(a))return; // 패링·장면 교체로 거둔 공격의 다음 타격은 실행하지 않는다.
 }
 if(a.t>=a.run.len||a.run.over?.())end(a);
}
function install(){if(installed||typeof tick!=='function')return installed;installed=true;const b=tick;tick=Object.assign(function(...a){const r=b.apply(this,a);try{step();}catch(e){fail(e);finish();}return r;},b);return true;}
const set=v=>{on=typeof v==='object'?v?.on!==false:!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)finish();return on;};
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_SCENE_ATTACKS_R3050__=Object.freeze({revision:'R3050',pure:Object.freeze({RULE,MOVES}),take,title,sin,install,set,add,join,
 kit:Object.freeze({now:()=>A,crew:()=>crew,last,as,claim,hits,touch,impact,lend,own,lay,blend,near,cube,span,side,deep,K,C,P,T,G}),
 /* 점검용: 혼자 나올 때와 견준다 */band:v=>band=!!v,inspect:()=>({revision:'R3050',on,installed,mates:crew.length,now:A?{id:A.id,name:A.name,t:A.t,hits:A.hits.map(h=>h.t)}:null,stats:{...stats},lastError}),
 /* 점검용: 이름으로 바로 쓰게 한다 */cast:name=>{const e=Q.S?.e,m=(MOVES[Q.S?.z]||[]).find(v=>v.name===name);if(!m||A||!ready(e))return false;const ok=begin(e,m,String(e.nativeId||''));if(ok)stats.casts++;return ok;}});
})();
