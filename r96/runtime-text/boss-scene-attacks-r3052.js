/* R3052 2부·3부 보스 열셋의 연출을 이용한 공격. 틀은 R3050, 때리는 방법 열 가지는 R3051 것을 쓰고, 여기서 여섯 가지를 더한다(물어뜯기·움켜쥐기·갈퀴·찌르기·올가미·덮치기).
 *  물기둥과 해일을 부르는 형상들 · 무너져 밀려오는 쓰레기 산 · 목을 감은 뱀과 유리 조각 · 부엌칼과 위장 · 인형을 부리는 손과 웃는 가면 · 지폐와 금화
 *  일곱 갈래 신호와 웃는 화면 · 등에서 뻗은 여덟 다리 · 행진과 포탄 · 지워지는 필름과 얼굴 · 거대한 그림자 · 되감기는 테이프와 그릇 · 맞물리는 철판과 사슬
 * 제 고유 스킬 파일을 따로 가진 보스 일곱은 이름 줄(R1641 cue)이 차례를 물을 때 셋 가운데 둘을 이 공격이 대신한다. 차례의 간격은 옛것과 같다.
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,U=window.__STORYWORLD_BOSS_SCENES_R2956__?.kit,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit;if(!F?.kit||!U||!N?.kit||!W||window.__STORYWORLD_SCENE_ATTACKS_R3052__)return;
const Q=F.kit,{row}=U,{V,clamp,mix,ease,rnd,TAU,strands,things,strand,pluck,thing,spray,of,chime,clank,thump,noise,rumble,whoosh,low}=Q,{now,hits,impact,own,lay,blend,near,cube,span,side,K,C,P,T,G}=N.kit,{snare,plunge,wave,volley,wheel,arc,march,shut,aimer,borrow,crash,roots,face}=W;
const SX=Math.SQRT1_2,HIT=1.1,BLOW=.35,boss=()=>now().e,dirTo=(x,y)=>{const e=boss(),a=x-e.x,b=y-e.y,l=Math.hypot(a,b)||1;return[a/l,b/l];},inside=(m,r)=>h=>Math.hypot(h.x-m.x,h.y-m.y)<r,flat=n=>[0,0,0,0].map(()=>V(...n));

// ── 때리는 방법 ──
/* 물어뜯기: 어깨 너머에서 목이 감아 올라 머리를 뒤로 뺐다가 두 번 문다 */
function fang(o){const A=now(),e=boss(),n=o.n??2,gap=o.gap??.56,m=[];for(let i=0;i<n;i++)m.push(aimer(HIT+i*gap-.3,i===1?.2:0));let d=dirTo(m[0].x,m[0].y);const shutAt=[];
 const neck=[0,1].map(i=>own(strand({p:flat([e.x,1.2,e.y]),row:K()[o.row],w:i?.5:.66,w1:i?.4:.5,grow:1,rep:.42,sway:0,kind:'r3052-neck',i,front:null}))),head=own(thing({x:e.x,y:e.y,h:2,cell:C()[o.cell],s:o.s??1.7,in:.12,out:.12,kind:'r3052-head',front:1}));if(!head)return null;
 for(let i=0;i<n;i++)hits(HIT+i*gap,BLOW,inside(m[i],o.r??.76));
 return{len:HIT+(n-1)*gap+.75,sound:[[0,()=>o.pull?.()],[.5,()=>o.pull?.()]],tick(dt){const t=A.t,cur=t<HIT+.2?0:Math.min(n-1,Math.floor((t-HIT-.2)/gap)+1),q=m[cur],at=HIT+cur*gap;for(const v of m)v.tick(dt);const g=dirTo(q.x,q.y),w=near(dt,10);d=[mix(d[0],g[0],w),mix(d[1],g[1],w)];
  const up=ease(span(t,0,.6)),end=ease(span(t,HIT+(n-1)*gap+.3,HIT+(n-1)*gap+.72)),coil=ease(span(t,at-.42,at-.2)),go=cube(span(t,at-.18,at)),back=cur<n-1?ease(span(t,at+.08,at+.2)):0,k=go*(1-back)*(t>=HIT+(n-1)*gap?1-ease(span(t,at+.22,at+.6)):1),s=Math.sin(t*5)*.16*(1-go);
  const rear=[e.x-d[0]*(.5+.7*coil)-d[1]*s,3+.5*coil,e.y-d[1]*(.5+.7*coil)+d[0]*s],bite=[q.x-d[0]*.35,.85,q.y-d[1]*.35],H=rear.map((v,j)=>mix(mix([e.x-d[0]*.6,1,e.y-d[1]*.6][j],v,up*(1-end)),bite[j],k));
  const L=Math.hypot(H[0]-e.x,H[2]-e.y),b=[e.x-d[0]*.55,.7,e.y-d[1]*.55],mid=[mix(b[0],H[0],.45)-d[1]*(.7-.5*k)*up,mix(2.6,2.3,k)*up+.6*(1-up)+L*.05,mix(b[2],H[2],.45)+d[0]*(.7-.5*k)*up],t1=[(H[0]-b[0])*.22+d[1]*.2*(1-k),(H[1]-b[1])*.2,(H[2]-b[2])*.22-d[0]*.2*(1-k)];
  if(neck[0])lay(neck[0],[b,[b[0]-d[0]*.5-d[1]*.5,b[1]+1,b[2]-d[1]*.5+d[0]*.5],mid.map((v,j)=>v-t1[j]),mid]);if(neck[1])lay(neck[1],[mid,mid.map((v,j)=>v+t1[j]),[H[0]-d[0]*.8,H[1]+.35+.3*k,H[2]-d[1]*.8],[H[0]-d[0]*.25,H[1],H[2]-d[1]*.25]]);
  const down=mix(.1-.5*coil,1,go*(1-back)),a=face(d[0],d[1],-down*.7),left=Math.cos(a)<0;head.x=H[0];head.h=H[1];head.y=H[2];head.flip=left?-1:1;head.rot=Math.atan2(Math.sin(left?a-Math.PI:a),Math.cos(left?a-Math.PI:a))+Math.sin(t*38)*.03*coil*(1-go);head.s=(o.s??1.7)*(1+.12*go);const fade=ease(span(t,0,.2))*(1-end);head.a=fade;for(const v of neck)if(v)v.a=fade;
  m.forEach((v,i)=>{if(!shutAt[i]&&t>=HIT+i*gap-.12&&!v.hiss){v.hiss=true;whoosh(1.1);}if(!shutAt[i]&&t>=HIT+i*gap){shutAt[i]=true;crash(v.x,v.y,{h:.7,v:.9,shake:.34,...o.hit});}});}};}
/* 속임 동전(R4453 맘몬): 왼쪽과 오른쪽에 동전 길을 띄운다. 돌던 동전이 모두 같은 뒷면을 보이고, 어느 쪽을 골라도 한꺼번에 쏟아진다. 비는 곳은 그의 바로 앞뿐 */
function bait(o){const A=now(),e=boss(),at=1.6,L=[],n=low()?7:11;
 for(const s of[-1,1])for(let i=0;i<n;i++){const u=i/(n-1),d=o.safe+.4+u*4.3,w=(i%2?1:-1)*(.5+.3*u)+((i*7)%5-2)*.07/* 두 줄로 벌어지며 멀어지는 길 */,x=e.x+s*SX*d+SX*w,y=e.y-s*SX*d+SX*w,h=2.7+u*.7+((i*3)%4)*.1,z=.74+((i*5)%4)*.07,q=own(thing({x:e.x,y:e.y,h:1.3,cell:C().coin,s:z,in:.08,kind:'r4453-bait',i,front:null}));if(q)L.push({q,x,y,h,i,u,z,at:.05+u*.45});}
 hits(at,.9,h=>{const d=Math.hypot(h.x-e.x,h.y-e.y);return d>o.safe&&d<o.r;});let down=false;
 return{len:at+.7,sound:[[0,()=>chime(4,.8)],[.3,()=>chime(7,.8)],[1.05,()=>clank(.7)],[1.3,()=>whoosh(1.2)]],tick(){const t=A.t;for(const v of L){const up=ease(span(t,v.at,v.at+.4)),fall=cube(span(t,1.24+.1*v.u,at-.08+.1*v.u)),lie=span(t,at-.02+.1*v.u,at+.08+.1*v.u)/* 바닥에 눕는다 */,q=v.q;q.x=mix(e.x,v.x,up);q.y=mix(e.y,v.y,up);q.h=mix(mix(1.3,v.h,up)+Math.sin(Math.PI*up)*.7+Math.sin(t*5+v.i)*.06,.36,fall);
   /* 1초에 일제히 멎으며 같은 뒷면 */const stop=span(t,.95,1.1),c=Math.cos(t*9+v.i*1.7);q.cell=stop>=1||c<0?C().back:C().coin;q.flat=mix(mix(Math.max(.16,Math.abs(c)),1,stop),.46,lie);q.rot=((v.i*3)%5-2)*.16*stop;q.s=v.z*(1+.2*stop*(1-fall));if(t>at+.15)q.a=1-span(t,at+.25,at+.65);}
  if(!down&&t>=at){down=true;for(const v of L)spray(v.x,.15,v.y,C().spark,low()?1:2,3,{s:.18,add:.6,flat:.6});/* 길 사이사이로도 쏟아진다 */for(let i=0;i<(low()?6:14);i++){const a=rnd(TAU),d=rnd(6,o.safe+.5);spray(e.x+Math.cos(a)*d,.2,e.y+Math.sin(a)*d,i%2?C().back:C().coin,1,3.4,{s:.3,flat:.7});}clank(1.5);thump(1);impact(.5);}}};}
/* 늑대 떼(R4455 분노의 귀): 둘레를 달리던 늑대가 하나씩 방향을 틀어 몸을 낮췄다가 뛰어들고, 다시 제 달리던 길로 돌아간다. 가만히 서 있으면 물린다 */
function pack(o){const A=now(),L=row(things,o.lend).filter(q=>q.cell===C()[o.cell]).slice(0,o.n??4),gap=o.gap??.44;if(!L.length)return null;const m=[],END=HIT+(L.length-1)*gap;let bit=0;
 L.forEach((q,i)=>{const at=HIT+i*gap,a=aimer(at-.34,i%2?.25:0);m.push(a);hits(at,BLOW*(o.soft??.8),inside(a,.78));let from=null,done=false;
  borrow(q,(v,dt,w)=>{const t=A.t;w.move?.(v,dt);/* 제 달리던 길 */const home=[v.x,v.y,v.h,v.flip];if(t<at-.62)return;if(!from)from=[v.x,v.y];const d=Math.hypot(a.x-from[0],a.y-from[1])||1,ux=(a.x-from[0])/d,uy=(a.y-from[1])/d,low9=ease(span(t,at-.62,at-.4))*(1-span(t,at-.34,at-.26)),fly=span(t,at-.34,at),out=ease(span(t,at,at+.2)),off=ease(span(t,at+.22,at+.66)),tx=a.x-ux*.3+ux*.7*out,ty=a.y-uy*.3+uy*.7*out,x=mix(from[0]-ux*.35*low9,tx,fly),y=mix(from[1]-uy*.35*low9,ty,fly);
   v.x=mix(x,home[0],off);v.y=mix(y,home[1],off);v.h=mix(Math.sin(Math.PI*fly)*1.25,home[2],off);v.flip=off>.5?home[3]:side(ux,uy)<0?-1:1;const tl=side(ux,uy)<0?-1:1;v.rot=(1-off)*tl*(.1*low9+(fly>0&&fly<1?-.28*Math.cos(Math.PI*fly):0));v.s=w.s*(1+.1*Math.sin(Math.PI*fly)-.06*low9);if(!done&&t>=at-.3){done=true;noise(.12,.3,1200,260);}},[1.18,1.1,1.05]);});
 return{len:END+.85,sound:[[0,()=>o.pull?.()]],tick(dt){m.forEach(v=>v.tick(dt));while(bit<L.length&&A.t>=HIT+bit*gap){const v=m[bit++];crash(v.x,v.y,{h:.6,v:.8,shake:.3,...o.hit});}}};}
/* 용의 숨(R4455): 머리를 뒤로 젖혀 빛을 모았다가 불줄기를 부챗살로 쓸어 간다. 목 밑(보스 바로 곁)은 안 닿는다 */
function breath(o){const A=now(),e=boss(),maw=of(things,o.lend).find(q=>q.cell===C()[o.cell]);if(!maw)return null;const n=9,step=.115,wide=o.wide??1.15,near9=o.near??1.9,far=o.far??6.2,turn9=A.n%2?-1:1,m=aimer(.8),burnt=new WeakSet();let base=null,lit=-1;const H=()=>{if(base===null){const p=dirTo(m.x,m.y);base=Math.atan2(p[1],p[0]);}return base;},ray=i=>H()+turn9*(i/(n-1)*2-1)*wide,END=HIT+(n-1)*step;
 for(let i=0;i<n;i++)hits(HIT+i*step,BLOW*1.25,h=>{const x=h.x-e.x,y=h.y-e.y,d=Math.hypot(x,y);if(d<near9||d>far||burnt.has(h))return false;const g=Math.abs(Math.atan2(Math.sin(Math.atan2(y,x)-ray(i)),Math.cos(Math.atan2(y,x)-ray(i))));if(g>.15+.22/d)return false;burnt.add(h);return true;});
 const S3=[0,1,2].map(i=>own(strand({p:flat([e.x,3,e.y]),row:K()[o.row],w:.5,w1:2.2-i*.45,speed:9,wait:HIT-.06+i*.03,flow:3.6,rep:.24,add:.42,a:.9-i*.16,sway:.05,kind:'r4455-breath',i,front:null})));if(!S3[0])return null;
 borrow(maw,(v,dt,w)=>{const t=A.t;w.move?.(v,dt);const d=dirTo(m.x,m.y),rear=ease(span(t,.15,.7))*(1-ease(span(t,HIT-.22,HIT))),push=ease(span(t,HIT-.2,HIT))*(1-ease(span(t,END+.1,END+.5))),s=side(d[0],d[1])<0?-1:1,shake9=Math.sin(t*40)*.03*span(t,.5,.8)*(1-span(t,END,END+.2));v.x+=-d[0]*.5*rear+d[0]*.55*push;v.y+=-d[1]*.5*rear+d[1]*.55*push;v.h+=.45*rear-.3*push;v.flip=s>0?false:true;v.rot=s*(.42*rear-.3*push)*-1+shake9;v.s=w.s*(1+.06*rear+.08*push);const g=1+.55*span(t,.2,HIT)*(1-span(t,END,END+.4));v.tint=w.tint.map((c,i)=>c*(1+(g-1)*[1,.7,.35][i]));v.a=w.a;});
 return{len:END+.75,sound:[[0,()=>o.pull?.()],[.35,()=>noise(.2,.7,240,900)],[HIT-.04,()=>{noise(.34,1.2,620,90);rumble(.9,.8);}]],tick(dt){m.tick(dt);const t=A.t,k=clamp((t-HIT)/(END-HIT)),a=H1(t),c=Math.cos(a),z=Math.sin(a),d=dirTo(m.x,m.y),s=side(d[0],d[1])<0?-1:1,f=[maw.x+SX*s*1.05,Math.max(.9,maw.h-.55),maw.y-SX*s*1.05],to=[e.x+c*(far-.9),.2,e.y+z*(far-.9)],mid=[e.x+c*(near9+.5),.45,e.y+z*(near9+.5)];
   S3.forEach((q,i)=>{if(!q)return;const b=(i-1)*.4;lay(q,[f,[mix(f[0],mid[0],.55)-z*b*.3,mix(f[1],mid[1],.6)+.2,mix(f[2],mid[2],.55)+c*b*.3],[mid[0]-z*b*.7,.55+i*.12,mid[2]+c*b*.7],[to[0]-z*b,to[1],to[2]+c*b]]);q.a=(.9-i*.16)*(1-ease(span(t,END+.02,END+.35)));});
   /* 지나간 자리에 잠깐 불이 남는다 */const at=Math.floor((t-HIT)/step);while(t>=HIT&&lit<Math.min(n-1,at)){lit++;const q=ray(lit);for(const r of low()?[3.2]:[2.5,3.9,5.2])own(strand({p:[0,.35,.7,1].map(u=>V(e.x+Math.cos(q)*r,-.05+u*(1.15+.25*(lit%2)),e.y+Math.sin(q)*r)),row:K()[o.row],w:.66,w1:.18,speed:8,flow:1.9,rep:.3,add:.35,a:.85,sway:.06,life:.7,kind:'r4455-burn',i:lit}));if(lit%3===0){spray(e.x+Math.cos(q)*3.4,.4,e.y+Math.sin(q)*3.4,C().spark,3,3.6,{s:.2,add:.6,flat:.6});impact(.28);thump(.7);}}function H1(t){return H()+turn9*(clamp((t-HIT)/(END-HIT))*2-1)*wide;}}};}
/* 움켜쥐기: 실을 부리던 손이 머리 위로 건너와 벌렸다가 내려 쥐고 흔든다. 이어진 실도 따라온다 */
function pinch(o){const A=now(),q=of(things,o.lend)[0];if(!q)return null;const m=aimer(.84),lines=of(strands,o.line),old={front:q.front,s:q.s,rot:q.rot};let shut_=false;A.back.push(()=>Object.assign(q,old));
 hits(HIT,BLOW,inside(m,.95));hits(HIT+.42,BLOW,inside(m,.8));
 return{len:HIT+1.3,sound:[[0,()=>o.pull?.()],[.86,()=>whoosh(1.2)]],tick(dt){m.tick(dt);const t=A.t,home=[q.x,q.h,q.y]/* 장면이 막 놓은 자리 */,go=ease(span(t,0,.62)),lift=ease(span(t,.55,.88)),dn=cube(span(t,.92,HIT)),off=ease(span(t,HIT+.62,HIT+1.25)),g=go*(1-off),grip=span(t,HIT,HIT+.1)*(1-span(t,HIT+.4,HIT+.6)),h=mix(5+.45*lift,1.75,dn)+.12*Math.sin(t*30)*grip;
  q.x=mix(home[0],m.x,g)+Math.sin(t*41)*.05*grip;q.y=mix(home[2],m.y,g);q.h=mix(home[1],h,g);q.s=mix(old.s,o.s??3.5,g)*(1-.08*grip);q.rot=Math.sin(t*34)*.03*span(t,.6,.88)*(1-dn);q.front=g>.4?1:old.front;const dx=[q.x-home[0],q.h-home[1],q.y-home[2]];for(const s of lines)if(strands.includes(s))for(const[k,w]of[[0,1],[1,.8],[2,.3]])for(let j=0;j<3;j++)s.p[k][j]+=dx[j]*w;
  if(!shut_&&t>=HIT){shut_=true;for(const s of lines)pluck(s,.2);crash(m.x,m.y,{h:.9,...o.hit});}}};}
/* 갈퀴: 일곱 갈래가 부챗살로 일어섰다가 한꺼번에 내려친다. 곧바로 그 사이를 한 번 더 친다 */
function rake(o){
 const A=now(),e=boss(),n=o.n??7,m=aimer(.84),R=o.r??6.4,GAP=o.gap??.52,two=.66,L=[],done=[];
 const sparse=low(),width=o.w??.44;
 let a=0;
 for(let i=0;i<n;i++){
  const s=own(strand({p:flat([e.x,2,e.y]),row:K()[o.row],w:width,w1:.16,grow:1,rep:.3,flow:-1.4,sway:.02,kind:'r3052-rake',i}));
  if(!s)return null; // 보이는 갈래 수와 판정 수는 항상 같다.
  L.push(s);
 }
 const ray=(i,k)=>a+(i-(n-1)/2)*GAP+(k?GAP/2:0);
 const on=k=>h=>{
  const x=h.x-e.x,y=h.y-e.y;
  if(Math.hypot(x,y)>R)return false;
  for(let i=0;i<n;i++){
   const b=ray(i,k),c=Math.cos(b),z=Math.sin(b);
   if(x*c+y*z>0&&Math.abs(x*z-y*c)<.4)return true;
  }
  return false;
 };
 hits(HIT,BLOW,on(0));hits(HIT+two,BLOW,on(1));
 // 첫 타 직후 손을 거두며 다음 틈으로 비튼다. 여분의 선을 그리지 않는다.
 const returnAt=HIT+.06;
 return{len:HIT+two+.75,sound:[[0,()=>o.pull?.()],[.9,()=>whoosh(1.4)],[HIT+two-.18,()=>whoosh(1.4)]],tick(dt){
  m.tick(dt);
  const t=A.t;
  if(t<.84)a=Math.atan2(m.y-e.y,m.x-e.x);
  const k=t>returnAt?1:0,aim=k&&o.signal,at=HIT+k*two,up=ease(span(t,.02,.62)),again=ease(span(t,returnAt,HIT+.29)),
   dn=cube(span(t,at-.16,at)),off=ease(span(t,HIT+two+.2,HIT+two+.64)),
   charge=ease(span(t,at-.37,at-.12))*(1-ease(span(t,at,at+.12)));
  for(let i=0;i<n;i++){
   const s=L[i],b=mix(ray(i,0),ray(i,1),again),c=Math.cos(b),z=Math.sin(b);
   const j=Math.sin(t*9+i*1.7)*.11,raised=k?again:up,tilt=span(t,at-.32,at-.16);
   function point(index,restR,restH,upR,upH,downR,downH){
    const r=mix(mix(mix(k?downR:restR,upR,raised),downR,dn),restR,off);
    const h=mix(mix(mix(k?downH:restH,upH,raised),downH,dn),restH,off);
    const v=s.p[index];v[0]=e.x+c*r;v[1]=h;v[2]=e.y+z*r;
   }
   point(0,-.2,1.9,-.2,1.9,-.2,1.7);
   // 신호의 둘째 타는 머리 위로 되감지 않는다. 가슴 높이에서 뻗은 채 다음 방향을 가리켜야 빈틈이 읽힌다.
   point(1,-.3,2.3,aim?R*.27:-.7,aim?2:3.3,R*.3,1.9);
   point(2,-.4,2.7,aim?R*.52:.3+j,aim?1.75+j*.4:4.8,R*.68,.8);
   point(3,-.5,3,aim?R*.78:1.9+j,aim?1.35+j*.5+.3*tilt:5.2+.3*tilt,R,.1);
   s.a=ease(span(t,.025*i,.19+.025*i))*(1-off)*Math.max(aim?.84*(1-span(t,at+.1,at+.3)):0,.65+.31*charge);
   s.w=width*(.75+.25*charge);s.w1=.13+.12*charge;
   s.add=o.signal?(.22+.035*A.S.stage)*charge:0;
   if(!done[k]&&t>=at)spray(e.x+c*R*.78,.15,e.y+z*R*.78,C()[o.bit],1,3.4,{s:sparse?.16:.2,add:o.glow??0});
  }
  if(!done[k]&&t>=at){
   done[k]=true;for(const s of L)pluck(s,.08);
   thump(.92);impact(.42);if(!o.signal)clank(.8);o.crack?.();
  }
 }};
}
/* 찌르기: 장면의 가닥(다리·흐름·사슬)이 제 뿌리를 둔 채 끝을 들어 하나씩 내리꽂고, 도로 제자리를 짚는다. tip = 끝이 되는 쪽 */
/* edge = R3051 arc 와 같은 빛의 심지(띠 이름을 번갈아). 빌린 줄이 보스 몸과 어두운 바닥에 묻히지 않게 한다 */function stab(o){const A=now(),n=o.n??3,gap=o.gap??.3,p=P(),/* 함수면 가닥마다 어느 끝이 서는지 묻는다(글줄은 읽는 방향이 정해져 있다) */tipOf=s=>typeof o.tip==='function'?o.tip(s):o.tip??3,at_=s=>s.p[tipOf(s)],list=row(strands,o.lend).filter(s=>s.life===Infinity).sort((a,b)=>Math.hypot(at_(a)[0]-p.x,at_(a)[2]-p.y)-Math.hypot(at_(b)[0]-p.x,at_(b)[2]-p.y)).slice(0,n);if(list.length<n)return null;const turn=(w,tip)=>tip?w:[...w].reverse(),J=[];
 list.forEach((s,i)=>{const at=HIT+i*gap,m=aimer(at-.24,i===1?.26:0),j={s,tip:tipOf(s),at,m,snap:s.p.map(v=>[...v]),mark:null,w:s.w,w1:s.w1,a:s.a,front:s.front,home:s.home,done:false,lit:o.edge?own(strand({p:s.p.map(v=>[...v]),row:K()[o.edge[i%o.edge.length]],w:.001,w1:.001,a:0,add:.45,grow:1,rep:.4,sway:0,flow:1.4,kind:'r3052-edge',i})):null};J.push(j);hits(at,BLOW,inside(m,o.r??.78));A.back.push(()=>{if(!strands.includes(s))return;lay(s,j.snap);s.w=j.w;s.w1=j.w1;s.a=j.a;s.front=j.front;s.home=j.home;});});
 return{len:HIT+(n-1)*gap+.95,sound:[[0,()=>o.pull?.()],[.3,()=>o.pull?.()],[.88,()=>whoosh(1)]],tick(dt){const t=A.t;J.forEach((j,i)=>{const{s,m,at}=j;if(!strands.includes(s))return;m.tick(dt);/* 장면이 이번 순간에 다시 놓은 자리가 돌아갈 자리다. 놓지 않는 가닥은 처음 자리 */if(!j.mark||s.p.some((v,k)=>v.some((u,q)=>u!==j.mark[k][q])))j.snap=s.p.map(v=>[...v]);
   const z=turn(j.snap,j.tip),r=z[0],d=[m.x-r[0],m.y-r[2]],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],up=ease(span(t,i*.07,.62+i*.07)),coil=ease(span(t,at-.4,at-.18)),go=span(t,at-.17,at),hit=go*go,off=ease(span(t,at+.26,at+.85)),H=o.tall??3.8,w=Math.sin(t*10+i*2)*.12;
   const raise=[r,V(r[0]-u[0]*.5,mix(r[1],H,.55),r[2]-u[1]*.5),V(r[0]+u[0]*l*.25+w,H+.3*coil,r[2]+u[1]*l*.25),V(r[0]+u[0]*(l*.62-coil*1.1),H*.82+.8*coil,r[2]+u[1]*(l*.62-coil*1.1))],down=[r,V(r[0]+d[0]*.2,mix(r[1],H*.9,.7),r[2]+d[1]*.2),V(r[0]+d[0]*.82,H*.66,r[2]+d[1]*.82),V(m.x,.06,m.y)],B=(i%2?-1:1)*(side(m.x-boss().x,m.y-boss().y)<0?-1:1)*(o.bow??0)*.7071/* 보스 등 뒤에서 나오는 줄은 옆으로 휘어 몸을 비켜 온다 */;if(B)for(const[q,ks]of[[raise,[0,1,1.1,.9]],[down,[0,1,.8,0]]])q.forEach((v,k)=>{const f=k===1||k===2?1.1:0;v[0]+=B*ks[k]+f;v[2]+=f-B*ks[k];});const P4=turn(blend(blend(blend(z,raise,up),down,hit),z,off),j.tip);lay(s,P4);j.mark=P4.map(v=>[...v]);
   const fat=up*(1-off);s.w=mix(j.w,o.w??j.w,fat);s.w1=mix(j.w1,o.w1??j.w1,fat);s.a=mix(j.a,1,fat);s.front=fat>.5?(o.under&&hit>.5?0:o.edge?1:null):j.front;if(j.lit){lay(j.lit,P4);j.lit.w=s.w*(o.edgeW??.42)*fat+.001;j.lit.w1=s.w1*(o.edgeW??.42)*fat+.001;j.lit.a=.85*fat;j.lit.front=o.under&&hit>.5?0:1;}if(!j.done&&t>=at){j.done=true;crash(m.x,m.y,{v:.7,shake:.28,...o.hit});o.hit?.each?.();}});}};}
/* 올가미: 몸을 감고 돌던 고리가 영웅에게 옮겨 와 돌면서 조여든다 */
function noose(o){const A=now(),e=boss(),m=aimer(.82),n=o.rings??2,L=[];let shut_=false;for(let k=0;k<n*3;k++)L.push(own(strand({p:flat([e.x,1.5,e.y]),row:K()[o.row],w:o.w??.5,w1:o.w??.5,grow:1,rep:o.rep??.18,flow:(k%6>2?-1:1)*1.1,sway:0,kind:'r3052-noose',i:k})));
 hits(HIT,BLOW,inside(m,.92));
 return{len:HIT+.75,sound:[[0,()=>o.pull?.()],[.45,()=>o.pull?.()],[.86,()=>whoosh(1.1)]],tick(dt){m.tick(dt);const t=A.t,W=A.mate?A.u||t:t,go=ease(span(t,.02,.6)),k=cube(span(t,.9,HIT)),off=span(t,HIT+.36,HIT+.7),x=mix(e.x,m.x,go),y=mix(e.y,m.y,go);L.forEach((s,i)=>{if(!s)return;const ring=Math.floor(i/3),g=ring%2?-1:1,r=mix(mix(1.5,2.5+ring*.22,go)+Math.sin(W*8+ring)*.07,.52,k)+off*.5,b=g*(W*2.6+k*2.4)+i%3*TAU/3,d=TAU/3*1.02,q=4/3*Math.tan(d/4)*r,h=mix(mix(1.6,.5+ring*1.35,go),.55+ring*.5,k),tilt=(.55-.4*k)*(ring%2?-1:1),X=u=>V(x+Math.cos(u)*r,Math.max(.1,h+Math.sin(u-.6)*tilt),y+Math.sin(u)*r),a=X(b),z=X(b+d);
   lay(s,[a,[a[0]-Math.sin(b)*q,a[1]+(z[1]-a[1])*.33,a[2]+Math.cos(b)*q],[z[0]+Math.sin(b+d)*q,z[1]-(z[1]-a[1])*.33,z[2]-Math.cos(b+d)*q],z]);s.a=ease(span(t,0,.25))*(1-off);});if(!shut_&&t>=HIT){shut_=true;for(const s of L)pluck(s,.12);crash(m.x,m.y,{h:.9,...o.hit});}}};}
/* 덮치기: 등 뒤에 선 거대한 것이 몸을 웅크렸다가 뛰어올라 내리덮는다. 국면이 깊어지면 두 번 */
function pounce(o){const A=now(),q=of(things,o.lend)[0];if(!q)return null;const n=Q.S.stage>0?2:1,gap=.8,m=[];for(let i=0;i<n;i++){const at=HIT+i*gap;m.push(aimer(at-.34,i?.2:0));hits(at,BLOW,inside(m[i],.95));}const END=HIT+(n-1)*gap,B=.42;let spikes=0;
 borrow(q,(v,dt,w)=>{const t=A.t,i=t<HIT+.3||n<2?0:1,at=HIT+i*gap,a=i?[m[0].x-B,m[0].y-B]:[w.x,w.y],z=[m[i].x-B,m[i].y-B],t0=i?HIT+.34:.12,bow=ease(span(t,t0,at-.42))*(1-span(t,at-.42,at-.34)),fly=span(t,at-.42,at),arcH=Math.sin(Math.PI*fly)*(i?1.7:2.5),hitK=Math.exp(-Math.max(0,t-at)*7)*(t>=at?1:0),off=ease(span(t,END+.42,END+1.05)),tl=side(z[0]-a[0],z[1]-a[1])<0?1:-1;
  v.x=mix(mix(a[0],z[0],ease(fly)),w.x,off);v.y=mix(mix(a[1],z[1],ease(fly)),w.y,off);v.h=(arcH*(1-off));v.base=true;v.rise=v.riseTo=1-.2*bow-.16*hitK;v.s=w.s*(1+.14*bow+.1*fly*(1-off));v.rot=(tl*(-.1*bow+.2*Math.sin(Math.PI*fly))+Math.sin(t*40)*.02*bow)*(1-off);v.front=0;v.a=w.a;});
 return{len:END+1.1,sound:[[0,()=>o.pull?.()],[.7,()=>whoosh(1.3)]],tick(dt){m.forEach(v=>v.tick(dt));while(spikes<n&&A.t>=HIT+spikes*gap){const v=m[spikes++];crash(v.x,v.y,{v:1.2,shake:.5,...o.hit});for(let k=0;k<(low()?4:7);k++){const a=k/7*TAU+.2,c=Math.cos(a),s=Math.sin(a);own(strand({p:[V(v.x+c*.3,-.05,v.y+s*.3),V(v.x+c*.7,.7,v.y+s*.7),V(v.x+c*1.1,1.2,v.y+s*1.1),V(v.x+c*1.45,.9+.5*(k%2),v.y+s*1.45)],row:K()[o.row],w:.42,w1:.06,speed:9,life:.5,rep:.4,sway:.05,kind:'r3052-spike',i:k}));}}}};}

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다, brand:2 = 두 번에 한 번만 남긴다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3052)
const glass=()=>noise(.14,.4,7000,1300,'highpass'),paper=()=>noise(.08,.6,2600,900),wet=()=>noise(.14,.6,700,160);
const TABLE={
 ep1b01:[{name:'솟구치는 물기둥',run:()=>march({row:'water',n:7,tall:3.4,bit:'drop',pull:()=>noise(.16,.9,900,200),hit:{fire:2,bits:[['drop',5,4.8,.24]],sound:()=>noise(.14,.35,1500,240)}})},
  {name:'형상들의 해일',brand:false,run:()=>wave({row:'water',riders:['one','other','one'],s:2,h:1.9,thick:1.35,rows:4,w:1.8,foam:'drop',tint:[.74,1.02,1.1],pull:()=>noise(.18,1,700,120)})}],
 ep1b02:[{name:'휘감는 비닐',with:['쏟아지는 살림'],run:()=>snare({row:'vinyl',n:3,w:.8,w1:.95,rep:.14,fan:.9,high:4.6,pull:paper,hit:{bits:[['note',4,3.4,.34,1],['dust',6,3.4,.26,1]],sound:()=>noise(.14,.4,3000,700)}})},
  {name:'무너지는 쓰레기 산',brand:false,run:()=>wave({row:'dust',arm:'vinyl',riders:['bag','pile','bag'],s:1.9,h:.9,thick:.7,rows:3,flow:.6,foam:'splinter',tint:[.62,.6,.6],pull:()=>rumble(.7,.9)})},
  /* R4522: 방에 쌓아 둔 살림이 하나씩 떠올랐다가 내리꽂힌다. 둘째 국면부터는 냉장고까지 */{name:'쏟아지는 살림',with:['무너지는 쓰레기 산'],more:true,k:.8,brand:false,run:()=>plunge({lend:'junk',arm:'vinyl',n:Math.min(3,of(things,'junk').length)||1,gap:.5,s:2.15,high:4.9,sink:.34,r:.95,pull:()=>{rumble(.5,.6);noise(.14,.4,420,120);},hit:{v:1.2,shake:.45,bits:[['splinter',7,4.6,.28],['note',4,3.6,.34,1],['dust',6,3,.28,1]],sound:()=>noise(.2,.5,900,140)}})}],
 ep1b03:[{name:'목을 노리는 뱀',main:true,k:.85,run:()=>fang({cell:'serpent',row:'snake',s:1.8,pull:()=>noise(.1,.7,5200,2400,'highpass'),hit:{bits:[['ash',5,3.4,.26,1],['glass',3,4,.2]],sound:()=>clank(.7)}})},
  {name:'깨져 나온 거울',k:.85,brand:false,run:()=>volley({lend:'pane',arm:'snake',n:5,gap:.2,s:1.05,axis:.5,pull:()=>chime(7,.7),hit:{bits:[['glass',6,4.6,.22]],sound:glass}})}],
 ep1b04:[{name:'날뛰는 부엌',brand:false,run:()=>volley({lend:'tool',n:5,gap:.22,s:1.35,axis:0,pull:()=>clank(.7),hit:{bits:[['chip',5,4.4,.22]],sound:()=>clank(1.2)}})},
  {name:'삼키려는 위장',main:true,run:()=>arc({row:'gut',from:roots('gut',v=>V(v[0],.1,v[2])),n:3,gap:.32,w:.86,w1:.5,rep:.16,flow:.5,tall:3.5,pull:wet,hit:{bits:[['bit',4,3.6,.28],['ash',4,3.4,.26,1]],sound:()=>noise(.2,.35,420,90)}})}],
 ep1b05:[{name:'인형을 부리는 손',main:true,run:()=>pinch({lend:'hand',line:'thread',s:3.6,pull:()=>chime(3,.6),hit:{bits:[['petal',8,3.8,.24,1],['china',4,4.4,.2]],sound:()=>clank(.7)}})},
  {name:'둘러선 웃는 가면',run:()=>wheel({lend:'mask',n:7,s:1.45,h:1.3,bit:'petal',leaf:true,pull:()=>chime(1,.7),hit:{bits:[['china',7,4.4,.22],['petal',6,3.2,.26,1]],sound:()=>chime(8)}})}],
 ep1b06:[{name:'지폐의 올가미',run:()=>noose({row:'bills',w:.62,rep:.2,pull:paper,hit:{bits:[['fan',5,3.4,.4,1]],sound:()=>noise(.14,.35,3400,800)}})},
  {name:'양쪽 모두 그의 것',main:true,called:true,share:true,k:.9,brand:false,run:()=>bait({safe:2.1,r:7.5})},
  {name:'떨어지는 금화',run:()=>plunge({lend:'coin',n:4,gap:.26,s:1.5,high:4.8,sink:.42,r:.82,pull:()=>chime(9,.7),hit:{v:.9,shake:.3,fire:8,sound:()=>{chime(6);clank(.8);}}})}],
 /* R4455: 곰·늑대·용은 분노의 귀가 국면마다 하나씩 부른다 */ep1b07:[{name:'무너지는 들보',run:()=>plunge({cell:'beams',arm:'flame',n:4,gap:.3,s:1.9,high:5,sink:.36,pull:()=>noise(.1,.7,900,240),hit:{v:1,shake:.36,fire:9,bits:[['char',7,4.4,.26],['ash',5,2.8,.28,1]],sound:()=>clank(.7)}})},
  {name:'번지는 불길',run:()=>march({row:'flame',n:7,tall:2.9,bit:'spark',pull:()=>noise(.14,.9,1500,320),hit:{fire:6,bits:[['char',4,4,.24]],sound:()=>noise(.16,.35,1100,200)}})},
  {name:'덮치는 곰',main:true,called:true,share:true,k:1.15,brand:false,run:()=>pounce({lend:'beast',row:'flame',pull:()=>{noise(.24,.8,300,80);rumble(.8,.7);},hit:{fire:14,bits:[['char',10,5,.3],['ash',6,3,.3,1]]}})},
  {name:'달려드는 늑대',main:true,called:true,share:true,k:.8,brand:false,run:()=>pack({lend:'beast',cell:'wolf',pull:()=>noise(.18,.7,900,180),hit:{fire:5,bits:[['char',3,3.8,.22]],sound:()=>clank(.5)}})},
  {name:'용의 숨',main:true,called:true,share:true,k:.95,brand:false,run:()=>breath({lend:'beast',cell:'dragon',row:'flame',pull:()=>{noise(.26,1,340,90);rumble(.8,.8);}})}],
 ep1b08:[{name:'일곱 갈래 신호',k:.5,brand:false,run:()=>rake({row:'signal',signal:true,n:7,bit:'spark',glow:.36,pull:()=>noise(.1,.7,1800,420),crack:()=>noise(.18,.3,2600,300)})},
  {name:'웃는 화면',main:true,k:.5,run:()=>plunge({lend:'pane',n:3,gap:.34,s:1.9,high:4.6,sink:.4,pull:()=>noise(.06,.4,4800,2200,'highpass'),hit:{fire:6,bits:[['glass',8,4.8,.24]],sound:glass}})}],
 ep1b09:[{name:'내리꽂는 다리',main:true,run:()=>stab({lend:'leg',n:4,gap:.27,w:.5,w1:.16,tall:4.4,pull:()=>clank(.7),hit:{fire:5,bits:[['ice',5,4.4,.26],['metal',2,4,.24]],sound:()=>clank(1.1)}})},
  {name:'솟구치는 전선',brand:false,run:()=>march({row:'wire',n:7,tall:2.9,bit:'ice',pull:()=>noise(.1,.8,2400,500),hit:{fire:4,bits:[['ice',3,4.4,.26]],sound:()=>noise(.1,.25,3600,700)}})}],
 u201:[{name:'멈추지 않는 행진',k:.75,run:()=>wave({row:'smoke',material:'boot',riders:['left','right','left','right'],s:1.84,h:.33,thick:.46,rows:1,w:2,foam:'mud',tint:[.86,.77,.62],pull:()=>{thump(.6);clank(.4);}})},
  {name:'쏟아지는 포탄',k:.75,brand:false,run:()=>plunge({cell:'shell',sky:true,n:4,gap:.3,s:1.35,high:5.6,tail:['beam','smoke'],tint:[1.5,1.32,1.1],sink:.3,rot:Math.PI,r:.9,pull:()=>noise(.08,.8,2600,900),hit:{v:1.3,shake:.46,ring:'smoke',fire:18,bits:[['mud',15,6.2,.4],['smoke',6,2.6,.85,1]]}})}],
 u204:[{name:'지워지는 필름',run:()=>noose({row:'film',w:.6,rep:.17,pull:()=>noise(.07,.5,3200,1400),hit:{bits:[['chip',7,4,.22]],sound:()=>noise(.14,.3,2600,500)}})},
  {name:'지워진 얼굴들',run:()=>volley({lend:'mask',n:5,gap:.21,s:1.35,stick:.42,lit:[1.2,1.2,1.24],axis:-Math.PI/2,pull:()=>noise(.1,.8,700,240),hit:{bits:[['chip',7,4.4,.24]],sound:()=>clank(.6)}})}],
 u205:[{name:'덮쳐 오는 그림자',k:.9,brand:false,run:()=>pounce({lend:'shadow',row:'shade',pull:()=>noise(.18,1,260,70),hit:{bits:[['dust',8,3.6,.3,1],['metal',5,4.6,.24]]}})},
  {name:'거꾸로 흐르는 힘',k:.8,run:()=>stab({lend:'stream',tip:0,n:4,gap:.27,w:.24,w1:.5,tall:3.6,pull:()=>chime(4,.7),hit:{fire:8,bits:[['dust',3,3,.28,1]],sound:()=>noise(.14,.3,2200,400)}})}],
 u206:[{name:'후려치는 테이프',k:.35,brand:2,run:()=>W.sweep({row:'tape',w:.66,w1:.74,rep:.2,flow:-1.2,bit:'glass',pull:()=>noise(.08,.6,3000,1200),crack:()=>noise(.16,.25,3600,600)})},
  {name:'떨어지는 그릇',k:.35,brand:false,run:()=>plunge({lend:'vessel',arm:'cable',n:3,gap:.36,s:2.4,high:4.6,sink:.42,r:.92,pull:()=>clank(.8),hit:{v:1.2,shake:.42,fire:8,bits:[['glass',8,4.8,.24]],sound:()=>clank(1.6)}})}],
 u203:[{name:'닫히는 철문',guest:true,run:()=>shut({lend:'r4489-door',s:2.5,solid:true,pull:()=>clank(.8),hit:{fire:7,bits:[['chip',7,4.4,.26]],sound:()=>clank(1.6)}})},
  {name:'맞물리는 철판',main:true,run:()=>shut({lend:'plate',s:2.4,solid:true,pull:()=>clank(.9),hit:{fire:9,bits:[['chip',9,4.8,.28]],sound:()=>clank(1.9)}})},
  {name:'갑옷을 묶던 사슬',main:true,brand:false,run:()=>stab({lend:'chain',n:4,gap:.27,w:.44,w1:.44,tall:4,pull:()=>clank(.7),hit:{fire:5,bits:[['chip',5,4.4,.24]],sound:()=>clank(1.2)}})}]};

/* 제 고유 스킬 파일을 따로 가진 보스: [이름 줄에 뜨는 옛 이름, 한 차례의 간격(옛 재사용 시간 + 옛 시전에 걸리던 시간)] */
const OWN={ep1b01:['제72문 그림자',18],ep1b02:['나태의 던지기',6.5],ep1b03:['질투의 유리 파편',14],ep1b04:['탐식의 만찬',17],ep1b05:['매혹의 빛',15.5],ep1b06:['탐욕의 장부',16],ep1b09:['현세·몽세 합치기',17]},turns=new WeakMap();
/* R1641 의 이름 줄이 부른다. next = 그 스킬이 다음에 나갈 때. 이번이 이 공격의 차례면 {name,next} 를, 아니면 null 을 준다 */
function turn(e,name,next){const o=e&&OWN[Q.S?.z];if(!o||o[0]!==name||Q.S.e!==e||!Number.isFinite(next))return null;let s=turns.get(e);if(!s)turns.set(e,s={n:0,last:null});
 if(s.last!==null&&next>s.last+1e-6)s.n++;/* 옛 스킬이 나가고 새 때가 잡혔다 */s.last=next;if(s.n%3===1)return null;const mine=N.title(e);if(!mine)return null;
 if(T()>=next&&!e.attack&&N.take(e,String(e.nativeId||''))){s.n++;s.last=T()+o[1]*(name==='나태의 던지기'&&e.hp<e.maxHp*.5?.77:1);G(()=>window.__STORYWORLD_BOSS_SKILL_MIX_R1465__?.note?.('unique',e,'r1346-signature',T()));return{name:null,next:s.last};}
 return{name:mine,next};}
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
/* R4522: 두 손이 다 제 손이라 짝이 없었다. 손을 끌던 성벽의 쇠사슬이 사방에서 날아와 죄어든다 */N.pure.MOVES.u202.push({name:'죄어드는 쇠사슬',more:true,k:.7,run:()=>snare({row:'chain',n:low()?2:4,w:.34,w1:.34,rep:.42,fan:1,high:3,pull:()=>clank(1),hit:{bits:[['spark',7,4.6,.24]],sound:()=>clank(1.7)}})});
/* R4454: 그림자와 여우 입은 소년 맘몬의 것이다. 앞서 같은 눈밭을 쓰는 겨울숲 파수는 얼음으로 친다 */N.pure.MOVES.ep1b06b.push({name:'얼음 가시의 행진',guest:true,k:.8,run:()=>march({row:'gale',cell:'ice',group:true,bit:'ice',n:6,tall:2.3,pull:()=>noise(.12,.8,2600,600),hit:{bits:[['ice',4,4.4,.24],['flake',3,3,.22,1]],sound:()=>noise(.12,.25,4200,900)}})},
 {name:'떨어지는 고드름',guest:true,k:.8,run:()=>plunge({cell:'ice',n:4,gap:.28,s:1.5,high:5,rot:Math.PI,tint:[1.1,1.2,1.3],r:.82,pull:()=>chime(9,.6),hit:{v:.9,shake:.3,bits:[['ice',6,4.6,.24],['flake',4,3,.22,1]],sound:()=>{chime(8);noise(.12,.25,4800,1400,'highpass');}}})});
window.__STORYWORLD_SCENE_ATTACKS_R3052__=Object.freeze({revision:'R3052',pure:Object.freeze({TABLE,OWN}),turn,kit:Object.freeze({fang,pinch,rake,stab,noose,pounce})});
})();
