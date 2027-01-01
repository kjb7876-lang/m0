/* R3053 4부 보스 넷의 연출을 이용한 공격. 틀은 R3050, 때리는 방법은 R3051·R3052 것을 쓰고, 여기서 하나를 더한다(달려들기).
 *  고블린 두목: 피리 소리에 곁을 돌던 늑대가 몸을 낮췄다가 하나씩 뛰어든다. 말뚝이 줄지어 솟으며 달려온다
 *  타락천사 기사: 여섯 형상이 영웅을 둘러싸고 셋씩 엇갈려 베며 지나간다. 성벽 너머의 검은 바다가 밀려온다
 *  꼭두각시 실안개: 실이 손목을 감아 조인다. 실에 끌린 주민이 뚝뚝 끊기는 걸음으로 덮쳐 온다(주민은 다치지 않는다)
 *  불면귀: 감기지 않는 눈들이 둘러싸고 좁혀 온다. 겹겹의 잔상이 같은 길을 세 번 되풀이해 덮친다
 * 바닥 예고는 없다. 끄기는 R3050 과 함께(storyworld.r3050.attacks). */
(()=>{'use strict';
const F=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__?.kit;if(!F?.kit||!N?.kit||!W||window.__STORYWORLD_SCENE_ATTACKS_R3053__)return;
const Q=F.kit,{V,clamp,mix,ease,TAU,strand,thing,spray,of,things,chime,clank,noise,rumble,thump,whoosh,low}=Q,{now,hits,own,cube,span,side,K,C,P}=N.kit,{snare,wave,wheel,march,aimer,borrow,crash}=W;
const HIT=1.1,BLOW=.35;

/* 달려들기: 곁에 서 있던 것들이 자리를 잡고 몸을 낮췄다가, 영웅이 서 있던 자리를 꿰뚫고 지나간다. 다 지나가면 제 볼일을 보러 간다
 * per = 한 번에 함께 달려드는 수, leap = 뛰어오르는 높이, line = 보스 쪽에서 한 줄로, jerk = 뚝뚝 끊기는 걸음 */
/* R4483 둘째 국면(분노 R4480)의 병사·소환수: 하나씩 덤비던 것이 둘을 더 불러 사방에서 한꺼번에 덮친다 — 사용자 2027-01-01 "병사들이나 소환수같은것들은 그거에맞는 일시공격을".
   맞는 때는 한 번뿐이므로 나뉘어 있던 힘을 한 번에 싣는다(한 번 시전의 상한은 그대로) */
const raged=e=>{try{const F=window.__STORYWORLD_BOSS_FURY_R4480__;return !!F?.inspect().on&&F.stage(e)>=1;}catch(_){return false;}};
const horde=o=>{const n0=o.n??3,n=Math.max(4,Math.min(low()?4:6,n0+2));return{...o,n,per:n,horde:true,R:(o.R??3)+.25,line:false,blow:BLOW*Math.min(2,Math.ceil(n0/(o.per??1))*.75)};};
function rush(o){const A=now(),e=A.e,p=P();if(raged(e)&&!o.beat)o=horde(o);const n=o.n??3,per=o.per??1,gap=o.gap??.36,R0=o.R??3,DASH=o.dash??.2,PASS=o.pass??1.7,waves=Math.ceil(n/per),END=HIT+(waves-1)*gap,here=of(things,o.lend).filter(q=>q.life===Infinity),L=[],M=[];
 for(let w=0;w<waves;w++){const at=HIT+w*gap,m=aimer(at-DASH-.06,w===1?.2:0);m.at=at;M.push(m);hits(at,o.blow??BLOW,h=>Math.hypot(h.x-m.x,h.y-m.y)<(o.r??.84));}
 here.sort(per>1?(a,b)=>a.i-b.i:(a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
 for(let i=0;i<n;i++)L.push(here.length>=n||o.horde&&here[i]?here[i]:own(thing({x:e.x,y:e.y,cell:o.cells==='own'?here[i%Math.max(1,here.length)]?.cell:C()[o.cells[0]],s:o.s??2.4,base:true,rise:1,in:.2,out:.2,tint:o.tint,kind:'r3053-run',i})));if(L.some(q=>!q))return null;
 const toBoss=Math.atan2(e.y-p.y,e.x-p.x);/* spread = 한 덩어리로 겹치지 않게 벌려 서는 각도. 서 있던 차례는 지킨다 */const mid=Math.atan2(L.reduce((v,q)=>v+q.y,0)/n-p.y,L.reduce((v,q)=>v+q.x,0)/n-p.x),turnOf=q=>{const a=Math.atan2(q.y-p.y,q.x-p.x)-mid;return Math.atan2(Math.sin(a),Math.cos(a));},order=L.map((_,i)=>i).sort((a,b)=>turnOf(L[a])-turnOf(L[b])),rank=L.map((_,i)=>order.indexOf(i));
 L.forEach((q,i)=>{const w=per>1?i%waves:i,m=M[w],at=m.at,go=at-DASH,b=o.line?toBoss+(i-(n-1)/2)*.1:per>1?i/n*TAU+.35:o.spread?mid+(rank[i]-(n-1)/2)*o.spread:Math.atan2(q.y-p.y,q.x-p.x),D=R0+.5,c=Math.cos(b),s=Math.sin(b),bite=o.bite??0,face=side(-c,-s)<0?-1:1,late=o.line?i*.42:0;let cut=false,step=i*.4,px=q.x,py=q.y;
  /* 빌려 간 사이에도 제 자리는 계속 움직인다: 본을 하나 떠 두었다가 그 자리로 돌아간다 */const home={...q};A.back.push(()=>{if(q.move===home.move)Object.assign(q,{...home,tint:q.tint});});
  borrow(q,(v,dt,was)=>{const t=A.t;home.move?.(home,dt);let u=t;if(o.jerk&&t<go){const f=t*6.5+i*.3,b0=Math.floor(f);u=(b0+clamp((f-b0)*3)-i*.3)/6.5;}
   const in_=ease(span(u,.03+i*.04,.62+i*.05)),coil=ease(span(t,go-.34,go-.02)),k=span(t,go,at),/* 문 채로 잠깐 머문 다음 지나간다 */after=span(t,at+bite,at+bite+.24),off=ease(span(t,at+.42,at+1.12)),r=mix(R0+late+.5*coil,0,k*k)-PASS*(1-(1-after)*(1-after)),sway=o.jerk?0:Math.sin(t*3+i*2)*.16*in_*(1-coil);
   const X=m.x+c*r-s*sway,Y=m.y+s*r+c*sway;v.x=mix(mix(home.x,X,in_),home.x,off);v.y=mix(mix(home.y,Y,in_),home.y,off);v.s=mix(was.s,o.s??was.s,in_*(1-off));v.base=true;v.rise=v.riseTo=1;
   const air=Math.sin(Math.PI*span(t,go,at+.2))*(o.leap??0),mx=(v.x-px)-(v.y-py),mv=Math.hypot(v.x-px,v.y-py);px=v.x;py=v.y;step+=mv*1.6;v.h=mix(home.h,air+(t<go?Math.abs(Math.sin(step*Math.PI))*.05:0),in_*(1-off));
   v.flip=t<go-.3&&Math.abs(mx)>.004&&in_<.95?(mx<0?-1:1):t<at+.42?face:mx<0?-1:1;/* cells 'own' = 저마다 제 모습 그대로(악기를 든 군악대) */v.cell=o.cells==='own'?home.cell:t>=go-.05&&t<at+.34?C()[o.cells[2]]:t>=go-.36&&t<go?C()[o.cells[1]]:o.walk?C()[o.walk[Math.floor(step)%2]]:C()[o.cells[0]];
   v.flat=1-.13*coil*(1-k)+(k>0&&k<1?.05:0);v.h-=(1-v.flat)*.5*v.s;v.rot=(o.leap?-face*.3*Math.cos(Math.PI*span(t,go,at+.2))*(k>0&&t<at+.2?1:0):face*-.12*k*(1-after))+Math.sin(t*46+i)*.02*coil*(1-k);v.a=mix(home.a,1,ease(span(t,.2,go))*(1-off));/* solo = 제 차례에만 보이고 지나간 다음에는 사라진다: 거듭 달려드는 것이 한 덩어리로 겹치지 않고, 뒷걸음으로 돌아가지도 않는다. 빌려 온 것은 제자리에서 다시 나타난다 */if(o.solo)v.a*=(i?span(t,go-.5,go-.3):1)*(1-span(t,at+bite+.12,at+bite+.34))+(v.kind==='r3053-run'?0:span(t,at+.95,at+1.12));v.front=null;
   if(!cut&&t>=go){cut=true;whoosh(.9);if(o.trail){const z=[m.x-c*PASS,m.y-s*PASS],a=[m.x+c*D*.8,m.y+s*D*.8];own(strand({p:[V(a[0],1.35,a[1]),V(mix(a[0],z[0],.35),1.55,mix(a[1],z[1],.35)),V(mix(a[0],z[0],.7),1.15,mix(a[1],z[1],.7)),V(z[0],.6,z[1])],row:K()[o.trail],w:o.wide??.3,add:o.glow??0,rep:.0001,sway:0,speed:5.5,life:.5,kind:'r3053-trail',i}));}if(o.puff)spray(v.x,.2,v.y,C()[o.puff],low()?1:3,2.6,{leaf:true,s:.26});}},o.lit);});
 return{len:END+1.16,sound:[[0,()=>o.pull?.()],[.45,()=>o.pull?.()]],tick(dt){for(const m of M){m.tick(dt);if(!m.done&&A.t>=m.at){m.done=true;crash(m.x,m.y,{v:.8,shake:.3,...o.hit});}}}};}

/* 감기지 않는 눈: 둘러싸는 동안 모두 뜬다 */
function stare(o){const A=now(),r=wheel(o);if(!r)return null;const L=of(things,o.lend),c=L.map(q=>[q.cell,q.a,q.flat,q.on,[...q.tint]]);A.back.push(()=>L.forEach((q,i)=>{[q.cell,q.a,q.flat]=c[i];if(o.lit){q.on=c[i][3];q.tint=[...c[i][4]];}}));const base=r.tick;return{...r,tick(dt){base(dt);const t=A.t;L.forEach((q,i)=>{const wake=t>.15+i*.07&&t<2.5;q.cell=wake?C()[o.open??'open']:c[i][0];q.a=wake?1:c[i][1];if(o.lit){q.on=wake||c[i][3];const k=wake?clamp((t-.15-i*.07)/.2):0;q.tint=c[i][4].map(v=>v+(1.2-v)*k);}/* lit = 꺼져 있던 것도 켜진다 */q.flat=wake?clamp((t-.15-i*.07)/.12,.3,1)*(1-.25*clamp(1-Math.abs(t-.92)*9)):c[i][2];});}};}

// ── 장면마다 두 가지 ── k = 한 대의 세기, brand:false = 낙인(R1358)을 남기지 않는다. 옛 고유 스킬이 걸던 부담에 맞춘 값(qa/r3053)
const flute=(...L)=>()=>L.forEach(v=>chime(v,.8));
const TABLE={
 last305:[{name:'늑대 몰이',run:()=>rush({lend:'wolf',cells:['walkA','leap','leap'],walk:['walkA','walkB'],n:4,gap:.3,R:3.1,s:2.55,leap:1.25,puff:'leaf',lit:[1.06,1.06,.94],spread:.62,bite:.13,pull:flute(5,8),hit:{fire:2,bits:[['leaf',7,3.6,.28,1]],sound:()=>noise(.16,.22,700,180)}})},
  {name:'솟구치는 말뚝',brand:false,run:()=>march({row:'mist',cell:'stake',group:true,stand:1.25,n:7,tall:3.1,tint:[1.12,1.02,.92],bit:'leaf',pull:flute(1,3),hit:{fire:0,bits:[['leaf',12,4.6,.42,1]],sound:()=>clank(.7)}})},
  /* R4491 피리 세 소리에 한 마리씩, 같은 박으로 */{name:'피리 박자',called:true,share:true,k:.8,brand:false,run:()=>rush({beat:true,lend:'wolf',cells:['walkA','leap','leap'],walk:['walkA','walkB'],n:3,gap:.6,R:3.1,s:2.65,leap:1.25,puff:'leaf',lit:[1.2,1.2,1.02],spread:.8,bite:.12,hit:{fire:2,bits:[['leaf',7,3.6,.28,1]],sound:()=>{chime(6,.8);noise(.16,.22,700,180);}}})}],
 last301:[{name:'여섯 줄기의 검격',k:.9,run:()=>rush({lend:'form',cells:['form','raise','lunge'],n:6,per:3,gap:.52,R:2.9,s:2.9,dash:.16,pass:2,trail:'slash',wide:.58,glow:.5,lit:[1.6,1.6,1.65],tint:[1.35,1.3,1.7],pull:()=>clank(.7),hit:{fire:9,bits:[['feather',5,3.6,.42,1],['stone',4,4.6,.24]],sound:()=>clank(1.7)}})},
  {name:'성벽을 넘는 바다',k:.9,brand:false,run:()=>wave({row:'brine',lip:['brine','beam'],lipW:[2.1,.16],h:2.5,thick:1.9,rows:4,w:1.9,foam:'drop',pull:()=>noise(.18,1,800,140)})}],
 last302:[{name:'손목을 감는 실',k:.8,run:()=>snare({row:'thread',n:7,w:.075,w1:.075,rep:.9,fan:.44,high:5.8,pull:()=>chime(7,.6),hit:{fire:4,bits:[['scrap',8,3.8,.26,1]],sound:()=>noise(.12,.16,5200,2400,'highpass')}})},
  {name:'끌려온 주민',k:.7,brand:2,run:()=>rush({lend:'puppet',cells:['limp','elbow','reach'],n:3,gap:.42,R:2.9,s:2.45,jerk:true,pass:.9,dash:.18,pull:()=>noise(.06,.14,3800,2600,'highpass'),hit:{fire:0,bits:[['scrap',8,3.6,.3,1],['ash',4,3,.24,1]],sound:()=>noise(.12,.3,1600,300)}})}],
 last303:[{name:'잠을 빼앗는 시선',run:()=>stare({lend:'eye',n:8,s:1.35,h:1.3,arm:'cable',over:'command',aw:.52,aw1:.2,bit:'ash',leaf:true,pull:()=>rumble(.6,.7),hit:{fire:6,bits:[['ash',9,3.6,.3,1]],sound:()=>noise(.2,.5,420,80)}})},
  {name:'겹겹의 잔상',brand:false,run:()=>rush({lend:'ghost',cells:['ghost','ghost','reach'],n:3,gap:.4,R:2.5,s:2.7,line:true,pass:2.1,tint:[.9,.86,1.1],pull:()=>noise(.12,.6,360,110),hit:{fire:3,bits:[['ash',7,3.6,.32,1]],sound:()=>thump(.8)}})}]};
for(const z of Object.keys(TABLE))N.add(z,TABLE[z]);
window.__STORYWORLD_SCENE_ATTACKS_R3053__=Object.freeze({revision:'R3053',pure:Object.freeze({TABLE}),kit:Object.freeze({rush,stare})});
})();
