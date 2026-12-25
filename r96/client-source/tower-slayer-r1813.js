// R1813 무한의 탑 완전 3D 의 슬레이어 R '사방 검기 3연속'·W '7초 피의 검기'
//  사용자 2026-12-24(손그림) "슬레이어가 q스킬처럼 검을회전하면서 휘두르면 저렇게 모든방향으로 q스킬이 시전+피의검기가 3번연속 모든방향으로 광범위하게",
//  "슬레이어 w스킬사용시 7초간 슬레이어 공격모션에 맞게 피의검기가 나가게해줘". 본편(R1812)과 같은 기술을 탑(3인칭)에도 넣는다.
//  개선 전 탑 R: '지면 파동' 몸짓 + 피 십자가 한 장, 누르자마자 정면 100° 에 한 번.
//  R: 세 바퀴 도는 동안 칼끝이 정면을 지나는 .32·.66·1.02초에 피의 검기 여덟과 굵은 적혈 회오리 넷이 둘레로 퍼진다(회오리는 파동마다 자리를 돌려 세 번에 열두 방향, 본편과 같다). 사거리 6m·재사용 12초·총피해는 탑 표 그대로이고 셋으로 나눈다
//   (탑은 초당 6% 상한이 있어 옛 한 방도 6% 였다 → 2%씩 세 번). 맞는 순간은 검기 앞날이 보스 몸에 닿는 순간.
//  W: 돌진 베기는 그대로, 그 뒤 7초 동안 벨 때마다 보던 쪽으로 검기 하나(6.5m 관통, 그 획 피해의 .45배, 상한 안).
//  시간은 탑의 게임 시간(타격 멈춤 포함)만 쓴다. 피해는 탑이 넘겨준 함수로만 준다. 그림은 본편 시트(R1812·R1814·R585)를 그대로 쓴다.
//  R1814(R1813 심사 권고): W 검기는 R 의 호와 같은 식구의 Dots 시트(scripts/r1814-dots-sheets.py), 발밑 고리는 켤 때만 진하고 끝나기 1초 전부터 깜빡여 끝을 알린다.
//  3인칭에서는 바닥에 눕힌 판이 멀수록 실처럼 납작해진다 → 내려다보는 각이 얕은 먼 판만 시점 쪽으로 세우고(leanAt) 발아래로 지나가는 가까운 판은 눕혀 둔다. 자리·앞날 거리는 바닥 위 진짜 자리 그대로다.
//  탑 파일(tower-full3d-r1487.js)이 슬레이어일 때만 mount 한다. 끄기: localStorage['storyworld.r1813.towerSlayer']='{"on":false}' → 옛 R. 점검: inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_SLAYER_R1813__)return;
const REV='R1813-tower-slayer-1',KEY='storyworld.r1813.towerSlayer',TAU=Math.PI*2,fz=Object.freeze,{hypot,sin,cos,min,max,abs,floor}=Math;
const RULE=fz({
 r:fz({at:fz([.32,.66,1.02]),reach:6,over:.45,grow:fz([1,1,1.16]),dirs:8,whirls:4,life:.6,band:.8,start:.55,tail:.22,busy:1.12,tornadoLife:.84,tornadoReach:5.6,shake:fz([.09,.11,.2])}),
 w:fz({time:7,reach:6.5,life:.4,tail:.12,mult:.45,half:.75,cap:8})});
const sheet=(p,cw,ch,cols,frames,px,py,o={})=>fz({p,cw,ch,cols,frames,px,py,ink:1,cut:1,fps:24,...o});
// ink = 판 세로에서 칠해진 날 길이의 몫, cut = 칸 세로에서 판에 붙이는 가운데 몫(위아래 빈 자리를 잘라 판이 바닥에 잠기지 않게). 그림은 본편(slayer-waves-r1812.js)과 같은 Dots 시트: a·b = W 와 R 첫째·둘째 파동, c = 셋째 파동
const SHEETS=fz({
 a:sheet('assets/r1814/slayer-bloodwave-a.webp',192,288,6,24,.74,.5,{cut:.88}),b:sheet('assets/r1814/slayer-bloodwave-b.webp',192,288,6,24,.74,.5,{cut:.88}),
 c:sheet('assets/r1814/slayer-bloodwave-c.webp',256,384,6,24,.74,.5,{cut:.88}),
 ib:sheet('assets/r1814/slayer-w-ignite-back.webp',224,256,6,24,.5,.82,{fps:30}),if:sheet('assets/r1814/slayer-w-ignite-front.webp',224,256,6,24,.5,.82,{fps:30}),
 pool:sheet('assets/r1814/slayer-w-pool.webp',256,128,4,16,.5,.5,{fps:12}),
 wh:sheet('assets/r1814/slayer-r-whirl.webp',192,150,5,20,.5,.9,{fps:30,cut:.89}),/* 굵은 회오리: 뒤·앞 띠와 속살이 한 장(scripts/r1814-whirl.py) */
 sb:sheet('assets/r585/slayer-q-spin-back.webp',192,192,6,20,.5,224/256,{fps:40}),sf:sheet('assets/r585/slayer-q-spin-front.webp',192,192,6,20,.5,224/256,{fps:40}),
 glow:sheet('assets/r1813/slayer-r-bloodwave-glow.webp',64,96,6,24,.74,.5)});
const MAX=.66,DEG=Math.PI/180,HERO=1.75,BLOOD=fz([.62,.4,.46]),WHITE=fz([1,1,1]);/* BLOOD = 바닥에 고인 피는 어둡게 */
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.on===false)on=false;}catch(_){}
const fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);

// ── 셈 ──
const TOP=RULE.r.reach+RULE.r.over;
const reachAt=t=>{const u=clamp(t/RULE.r.life,0,1);return RULE.r.start+(TOP-RULE.r.start)*(1-(1-u)*(1-u)*(1-u*.35));},spinAt=t=>.5+(RULE.r.tornadoReach-.5)*clamp(t/RULE.r.tornadoLife,0,1);
const dirOf=a=>[-sin(a),-cos(a)];/* 각 0 = 북(-z), 탑의 yaw 와 같은 눈금 */
const TURN=[TAU/16,0,TAU*3/16];/* 파동마다 회오리의 첫 방향(검기 사이 한가운데) */
function shotsOf(i,yaw){const out=[];for(let k=0;k<RULE.r.dirs;k++)out.push({kind:'wave',angle:yaw+k*TAU/RULE.r.dirs+i%2*TAU/16,n:k,v:(k+i)%2,flip:!!((k>>1)+i&1)});for(let k=0;k<RULE.r.whirls;k++)out.push({kind:'tornado',angle:yaw+k*TAU/RULE.r.whirls+TURN[i],n:k,v:k});return out;}
// 옛 R 한 방이 실제로 깎던 양(난이도·쉽게 배율·초당 상한 뒤)을 셋으로. 돌려주는 값은 배율을 곱하기 전
// 화면에서 잰 칼끝 길의 각도(반시계 +, 왼쪽으로 쓸면 ±180° 쪽) → 판의 기울기와 쓸린 쪽
function strokeOf(t){let k=fin(t)?Math.atan2(sin(t),cos(t)):0,flip=false;if(abs(k)>Math.PI/2){k-=Math.sign(k)*Math.PI;flip=true;}return{tilt:k,flip};}
const share=(dmg,scale,cap)=>fin(dmg)&&dmg>0&&fin(scale)&&scale>0?min(dmg,(fin(cap)?cap:Infinity)/scale)/3:0;

// ── 판정(그림과 따로 돈다) ── env: hero() boss() hurt(kind,i,last,arg) ray(x,z,angle,len) shake(v) ground(x,z)
function sim(env){const casts=[],vols=[],blades=[],st={casts:0,volleys:0,hits:0,dashes:0,blades:0,bladeHits:0};let clock=0,until=-1,since=0,serial=0;
 const alive=()=>{const h=env.hero();return !!h&&!h.dead;};
 function cast(){if(!alive())return false;casts.push({t:0,fired:0,yaw:env.hero().yaw});st.casts++;return true;}
 function dash(){if(!alive())return false;if(clock>=until)since=clock;until=clock+RULE.w.time;st.dashes++;return true;}
 function volley(c,late){const h=env.hero(),i=c.fired++,v={i,x:h.x,z:h.z,y:h.gy||0,t:late,r0:0,r:0,hit:false,shots:shotsOf(i,c.yaw)};for(const s of v.shots)s.wall=env.ray(v.x,v.z,s.angle,TOP+.2);vols.push(v);st.volleys++;env.shake(RULE.r.shake[i]);}
 function swing(o){if(!alive()||clock>=until)return false;const h=env.hero(),a=fin(o&&o.yaw)?o.yaw:h.yaw;if(blades.length>=RULE.w.cap)blades.shift();const k=strokeOf(o&&o.tilt);
  blades.push({id:++serial,x:h.x,z:h.z,y:h.gy||0,angle:a,tilt:k.tilt,flip:k.flip!==!!(o&&o.flip),arg:o&&o.arg,v:serial%2,t:0,d:.35,hit:false,wall:env.ray(h.x,h.z,a,RULE.w.reach+.3),stop:null});st.blades++;return true;}
 function runVolley(v,dt){v.t+=dt;v.r0=v.r;v.r=reachAt(v.t);const b=env.boss();if(v.hit||!b||b.dead||v.t>RULE.r.life+dt)return;
  const d=hypot(b.x-v.x,b.z-v.z),near=d-b.r;if(near<=min(v.r,RULE.r.reach)&&d+b.r>=v.r0-RULE.r.band){v.hit=true;st.hits++;env.hurt('r',v.i,v.i===2);}}
 function runBlade(s,dt){s.t+=dt;const d0=s.d,d=.35+(RULE.w.reach-.35)*clamp(s.t/RULE.w.life,0,1);if(s.stop===null&&d>=s.wall)s.stop=s.t;s.d=min(d,s.wall);
  const b=env.boss();if(s.hit||!b||b.dead||s.stop!==null&&s.stop!==s.t)return;const [fx,fz]=dirOf(s.angle),dx=b.x-s.x,dz=b.z-s.z,f=dx*fx+dz*fz,w=abs(dx*fz-dz*fx);if(f<0||f-b.r>s.d||f+b.r<d0-.5||w>RULE.w.half+b.r)return;
  s.hit=true;st.bladeHits++;env.hurt('w',s.id,false,s.arg);}
 function step(dt){if(!(dt>0))return;clock+=dt;if(!alive())casts.length=0;
  for(let i=vols.length-1;i>=0;i--){const v=vols[i];runVolley(v,dt);if(v.t>RULE.r.tornadoLife)vols.splice(i,1);}
  for(let i=blades.length-1;i>=0;i--){const s=blades[i];runBlade(s,dt);if(s.t>RULE.w.life+RULE.w.tail)blades.splice(i,1);}
  for(let i=casts.length-1;i>=0;i--){const c=casts[i];c.t+=dt;while(c.fired<3&&c.t>=RULE.r.at[c.fired]-1e-9){volley(c,0);runVolley(vols[vols.length-1],max(1e-6,c.t-RULE.r.at[c.fired-1]));}if(c.fired>=3&&c.t>RULE.r.at[2]+.18)casts.splice(i,1);}}
 function clear(){casts.length=vols.length=blades.length=0;until=-1;}
 return fz({cast,dash,swing,step,clear,clock:()=>clock,left:()=>max(0,until-clock),volleys:()=>vols,blades:()=>blades,casts:()=>casts,stats:()=>({...st}),quads:c=>quads({clock,casts,vols,blades,left:max(0,until-clock),since,calm:!!env.calm?.()},env.hero(),c)});}

// ── 그림 자리 ── 카메라 {x,y,z,yaw} 에서 칠할 판들. u·v = 판의 온 너비·온 높이 벡터(그림의 오른쪽·위쪽), c = 가운데
function basis(cam,lean=42*DEG){const f=dirOf(cam.yaw),r=[cos(cam.yaw),-sin(cam.yaw)];return{f,r,e:[f[0]*cos(lean),sin(lean),f[1]*cos(lean)]};}
/* 판과 눈길 사이가 늘 54° 안팎이 되게: 멀어서 얕게 내려다보면 42° 까지 세우고, 발아래면 거의 눕힌다 */
function leanAt(cam,x,y,z){const f=dirOf(cam.yaw),k=max(.3,(x-cam.x)*f[0]+(z-cam.z)*f[1]);return clamp(54*DEG-Math.atan2(cam.y-y,k),6*DEG,42*DEG);}
const near=d=>d<1.6?0:d<3.5?(d-1.6)/1.9:1;
/* 막 태어난 1.8m 안에서는 옅게 두어 도는 몸과 칼이 보이고, 2.7m 부터 다 진해진다 */
const birth=d=>d<1.8?.36*clamp((d-.4)/.5,0,1):lerp(.36,1,clamp((d-1.8)/.9,0,1));
// 바닥 위 방향 a(와 가로축 기울기 k)를 시점 쪽으로 세운 판의 두 축으로
function axes(B,a,k){const d=dirOf(a),cf=d[0]*B.f[0]+d[1]*B.f[1],cr=d[0]*B.r[0]+d[1]*B.r[1],U=[cf*B.e[0]+cr*B.r[0],cf*B.e[1],cf*B.e[2]+cr*B.r[1]],V=[-cr*B.e[0]+cf*B.r[0],-cr*B.e[1],-cr*B.e[2]+cf*B.r[1]];/* V = 진행 방향의 오른쪽(판 안) */
 if(!k)return{U,V};const N=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],c=cos(k),s=-sin(k);/* 양수 = 오른쪽 끝이 올라감 */return{U,V:[V[0]*c+N[0]*s,V[1]*c+N[1]*s,V[2]*c+N[2]*s],N};}
const scale=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
/* 앞 5칸은 모이고 15칸부터 흩어진다 → 날아가는 동안은 가득 펼친 칸을 쓴다(본편과 같은 배분, end = 닿는 거리 끝의 시각) */
const phase=(u,end)=>u<.09?u/.09*5:u<end?5+(u-.09)/(end-.09)*10:15+(u-end)/(1-end)*9;
const ebb=left=>left<1?.65+.35*cos(TAU*3*(1-left)):1;/* W 가 끝나기 1초 전부터 세 번 깜빡임(.3~1) */
// 영웅 몸(머리~발 세로 띠)을 앞에서 가리는 몫 0~1. 시점에서 본 각도로 잰다
function covers(q,h,cam){const see=p=>{const dx=p[0]-cam.x,dy=p[1]-cam.y,dz=p[2]-cam.z,f=dirOf(cam.yaw),z=dx*f[0]+dz*f[1];return[(dx*cos(cam.yaw)-dz*sin(cam.yaw))/max(.2,z),dy/max(.2,z),z];};
 const g=h.gy||0,m=see([h.x,g+HERO*.5,h.z]),c=see(q.c);if(c[2]>=m[2]-.05||c[2]<.2)return 0;const hw=.34/m[2],hh=HERO*.52/m[2],w=(abs(q.u[0]*cos(cam.yaw)-q.u[2]*sin(cam.yaw))+abs(q.v[0]*cos(cam.yaw)-q.v[2]*sin(cam.yaw)))*.42/c[2],t=(abs(q.u[1])+abs(q.v[1]))*.42/c[2];
 const ox=min(c[0]+w,m[0]+hw)-max(c[0]-w,m[0]-hw),oy=min(c[1]+t,m[1]+hh)-max(c[1]-t,m[1]-hh);return ox<=0||oy<=0?0:min(1,ox*oy/(4*hw*hh));}
// R1692: 화면 옆으로 벗어나는 회오리는 가장자리에 닿기 전에 옅어진다(시야각 70도·가로 16:9 의 가장자리 = 1.24)
const aside=(x,z,cam)=>{const f=dirOf(cam.yaw),dx=x-cam.x,dz=z-cam.z,ahead=max(.2,dx*f[0]+dz*f[1]),k=clamp((abs(dx*cos(cam.yaw)-dz*sin(cam.yaw))/ahead-.75)/.45,0,1);return 1-.65*k*k*(3-2*k);};
function quads(S,hero,cam){const B=basis(cam),out=[];if(!hero)return out;
 const add=(k,s,f,c,u,v,a,o)=>{if((c[0]-cam.x)*B.f[0]+(c[2]-cam.z)*B.f[1]<.3)return;/* 카메라 뒤로 지나간 판 */const d=hypot(c[0]-cam.x,c[1]-cam.y,c[2]-cam.z);a=min(MAX,a)*near(d);const q={k,s,f:clamp(f|0,0,SHEETS[s].frames-1),c,u,v,a,d,over:0,...o};if(k==='wave'||k==='tornado'||k==='blade'){q.over=covers(q,hero,cam);if(q.over>0)q.a=min(q.a,lerp(MAX,.3,clamp(q.over/.4,0,1)));}if(q.a>.004||o&&o.keep)out.push(q);};
 // 눕혀 세운 검기: 앞날(그림의 px)이 정확히 (x,z)+방향×거리에 온다. 낮은 귀가 바닥에 닿지 않게 올린다
 const slash=(k,s,x,z,y,a,d,tilt,flip,long,wide,f,al,lift,o)=>{const D=dirOf(a),A=axes(basis(cam,leanAt(cam,x+D[0]*d,y+lift,z+D[1]*d)),a,tilt),U=scale(A.U,long),V=scale(A.V,flip?-wide:wide),sh=SHEETS[s],p=[x+D[0]*d,0,z+D[1]*d],off=.5-sh.px;/* 판을 세우면 앞날에서 판 가운데까지의 바닥 거리가 줄어든다: 앞날의 바닥 자리를 지키고 나머지를 맞춘다 */
  const c=[p[0]+U[0]*off,0,p[2]+U[2]*off],low=(abs(U[1])+abs(V[1]))*.5;c[1]=max(y+lift,y+low+.05);add(k,s,f,c,U,V,al,{angle:a,ox:x,oz:z,r:d,front:[c[0]-U[0]*off,c[1]-U[1]*off,c[2]-U[2]*off],...o});};
 // 바닥에 번지는 핏빛: 흐린 초승달을 바로 아래 바닥에 눕혀 가산으로 옅게(떠 있는 높이가 읽힌다)
 const flat=(x,z,y,a,d,flip,long,wide,f,al)=>{const D=dirOf(a),U=[D[0]*long,0,D[1]*long],V=scale([-D[1],0,D[0]],flip?-wide:wide),o=.5-SHEETS.glow.px;add('floor','glow',f,[x+D[0]*d+U[0]*o,y+.04,z+D[1]*d+U[2]*o],U,V,al,{angle:a,ox:x,oz:z,r:d});};
 for(const v of S.vols)for(const q of v.shots){const wave=q.kind==='wave',D=wave?v.r+.7*smooth((v.t-RULE.r.life)/RULE.r.tail):spinAt(v.t),d=min(D,q.wall);if(D>=q.wall&&q.stop===undefined)q.stop=v.t;const gone=q.stop===undefined?1:clamp(1-(v.t-q.stop)/.15,0,1);
  /* 다 퍼진 뒤 tail 동안 조금 더 밀려 나가며 토막 난다(이때는 피해 없음) → 셋째가 태어날 때 첫째가 아직 바깥에 있어 고리 셋이 함께 보인다 */
  if(wave){const u=v.t/(RULE.r.life+RULE.r.tail),g=RULE.r.grow[v.i],w=min((.9+d*.36)*g,d*.6),al=MAX*birth(d)*gone*clamp((1-u)/.16,0,1),s=v.i===2?'c':q.v?'b':'a',f=phase(u,RULE.r.life/(RULE.r.life+RULE.r.tail));if(u<1){slash('wave',s,v.x,v.z,v.y,q.angle,d,0,q.flip,w*.84,w,f,al,.75,{i:v.i,gloss:.05});flat(v.x,v.z,v.y,q.angle,d,q.flip,w*.84,w,f,al*.22*clamp((d-1.5)/1.2,0,1));}}
  else{const sh=SHEETS.wh,z=(q.v*.618034+v.i*.37)%1,w=(.88+.24*z)*(1+.05*v.i)*HERO*1.55*min(1,.45+v.t*4),h=w*sh.ch*sh.cut/sh.cw,D2=dirOf(q.angle),x=v.x+D2[0]*d,y=v.z+D2[1]*d,a=MAX*min(birth(d-.2),.85)*gone*clamp((RULE.r.tornadoLife-(v.i<2?.1:0)-v.t)*4,0,1)*aside(x,y,cam)*clamp((hypot(x-cam.x,y-cam.z)-2.8)/1.8,0,1);/* 서 있는 판이라 카메라 가까이에서는 화면을 덮는다 → 4.6m 부터 옅어진다 */
   add('tornado','wh',floor(v.t*sh.fps+z*sh.frames)%sh.frames,[x,v.y+.02+h*.5,y],[B.r[0]*w,0,B.r[1]*w],[0,h,0],a,{angle:q.angle,ox:v.x,oz:v.z,r:d,i:v.i});}}
 for(const s of S.blades){const u=s.t/(RULE.w.life+RULE.w.tail),gone=s.stop===null?1:clamp(1-(s.t-s.stop)/.14,0,1),w=2.9+s.d*.16;/* 멀어질수록 커져 원근에 묻히지 않는다 */if(u<1)slash('blade',s.v?'b':'a',s.x,s.z,s.y,s.angle,s.d,s.tilt,s.flip,w*.8,w,phase(u,RULE.w.life/(RULE.w.life+RULE.w.tail)),MAX*gone*clamp((1-u)/.2,0,1),1.05,{id:s.id,gloss:.22});}
 // 몸 둘레: R 의 회전 고리(뒤·앞), W 의 시전 그림과 발밑 웅덩이
 const face=(k,s,f,h,al,front,o)=>{const sh=SHEETS[s],w=h*sh.cw/sh.ch,g=hero.gy||0,z=front?-.32:.3;h*=o&&o.flat||1;/* 본편보다 낮은 눈높이라 고리를 그만큼 납작하게 */const up=h*(sh.py-.5);add(k,s,f,[hero.x+B.f[0]*z,g+.04+up+(o&&o.y||0),hero.z+B.f[1]*z],[B.r[0]*w,0,B.r[1]*w],[0,h,0],al,o);};
 const c=S.casts[S.casts.length-1];if(c){const a=c.t,end=RULE.r.at[2]+.18,h=HERO*1.9*(1.1+.14*min(c.fired,2))*(.75+.25*min(1,a/.12)),al=clamp((end-a)/.16,0,1);for(const s of ['sb','sf'])face('spin',s,a*40%20,h,(s==='sb'?.6:.3)*al,s==='sf',{flat:.62,y:.1});}
 if(S.left>0){const w=S.clock-S.since,g=hero.gy||0,p=SHEETS.pool,k=HERO*1.6*min(1,.5+w*2);add('pool','pool',w*p.fps%p.frames,[hero.x,g+.045,hero.z],[B.r[0]*k,0,B.r[1]*k],[B.f[0]*k,0,B.f[1]*k],lerp(.5,.3,clamp((w-.5)*2,0,1))*min(1,w*4,S.left*3+.02)*(S.calm?1:ebb(S.left)),{tint:BLOOD});
  for(const s of ['ib','if']){const sh=SHEETS[s];if(w*sh.fps<sh.frames)face('ignite',s,w*sh.fps,HERO*2.1,s==='if'?.42:MAX,s==='if',{gloss:.1});}}
 return out.sort((a,b)=>b.d-a.d);}

// ── 칠하기 ── 시트마다 판 묶음 하나(그리기 한 번), 겹쳐 빛나는 판은 가산 묶음 하나 더
const ORDER=fz({glow:0,pool:1,sb:2,ib:2,tb:2,a:3,b:3,c:3,tf:3,sf:4,if:4}),CAP=48;
function batch(T,tex,key,add){const g=new T.BufferGeometry(),pos=new Float32Array(CAP*12),uv=new Float32Array(CAP*8),col=new Float32Array(CAP*16),ix=new Uint16Array(CAP*6);for(let i=0;i<CAP;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);
 const A=(n,a,k)=>{const b=new T.BufferAttribute(a,k);b.setUsage&&b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b;},P=A('position',pos,3),U=A('uv',uv,2),C=A('color',col,4);g.setIndex(new T.BufferAttribute(ix,1));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,vertexColors:true,blending:add?T.AdditiveBlending:T.NormalBlending}));m.frustumCulled=false;m.renderOrder=ORDER[key]+(add?.1:0);m.userData.r1487=true;m.userData.r1055Skip=true;m.name='r1813-'+key+(add?'-glow':'');m.visible=false;
 const s=SHEETS[key],rows=Math.ceil(s.frames/s.cols),eu=.5/(s.cw*s.cols),ev=.5/(s.ch*rows)+(1-s.cut)/2/rows;let n=0;
 return{m,begin(){n=0;},put(q,a){if(n>=CAP)return;const c=q.f%s.cols,r=floor(q.f/s.cols),u0=c/s.cols+eu,u1=(c+1)/s.cols-eu,v1=1-r/rows-ev,v0=1-(r+1)/rows+ev,o=n*12,t=q.tint||WHITE,c4=[t[0],t[1],t[2],a];let j=0;for(const [x,y,uu,vv] of [[-.5,-.5,u0,v0],[.5,-.5,u1,v0],[.5,.5,u1,v1],[-.5,.5,u0,v1]]){for(let k=0;k<3;k++)pos[o+j*3+k]=q.c[k]+q.u[k]*x+q.v[k]*y;uv[n*8+j*2]=uu;uv[n*8+j*2+1]=vv;col.set(c4,n*16+j*4);j++;}n++;},
  end(){m.visible=n>0;g.setDrawRange(0,n*6);if(n){P.needsUpdate=U.needsUpdate=C.needsUpdate=true;}return n;},dispose(){m.parent&&m.parent.remove(m);g.dispose();m.material.dispose();}};}
const stats={mounts:0,frames:0,quads:0,calls:0,errors:0};let lastError=null,now=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// env 에 T·scene·tex(경로) 를 더한 것. 그림을 하나라도 못 받았으면 null(탑은 옛 R 로)
function mount(env){if(!on)return null;for(const k in SHEETS)if(!env.tex(SHEETS[k].p))return null;const S=sim(env),L=new Map();stats.mounts++;
 const get=(k,add)=>{const id=k+(add?'+':'');let b=L.get(id);if(!b){b=batch(env.T,env.tex(SHEETS[k].p),k,add);env.scene.add(b.m);L.set(id,b);}return b;};
 const api=fz({...S,busy:RULE.r.busy,mult:RULE.w.mult,cast:()=>on&&S.cast(),draw(cam){try{const Q=on?S.quads(cam):[];for(const b of L.values())b.begin();for(const q of Q){if(q.k==='floor'){if(!env.low?.())get(q.s,true).put(q,q.a);continue;}get(q.s,false).put(q,q.a);if(q.gloss&&!env.low?.())get(q.s,true).put(q,q.a*q.gloss);}let c=0;for(const b of L.values())c+=b.end()?1:0;stats.frames++;stats.quads=Q.length;stats.calls=c;}catch(e){fail(e);}},
  dispose(){S.clear();for(const b of L.values())b.dispose();L.clear();if(now===api)now=null;}});now=api;return api;}
window.__STORYWORLD_TOWER_SLAYER_R1813__=fz({revision:REV,rule:RULE,sheets:SHEETS,urls:fz([...new Set(Object.values(SHEETS).map(s=>s.p))]),on:()=>on,pure:fz({strokeOf,reachAt,spinAt,shotsOf,share,axes,basis,leanAt,quads,covers}),sim,mount,
 inspect:()=>({revision:REV,on,...stats,lastError,sim:now?now.stats():null,left:now?now.left():0}),
 set(v){on=v!==false;if(!on&&now)now.clear();try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;}});
})();
