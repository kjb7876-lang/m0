// R1581 환도 온몸 동작 — 대기·달리기·출발·멈춤·방향 전환·이어 베기·맞은 반응을 끊기지 않는 한 몸으로 잇는다.
//  · 사용자 12-23 00:57Z "맵은퀄이괜찮은데 몹과 영웅들모션이 주로문제인거같은데" → 01:01Z "얼굴보다는 주로 몸동작과 모션퀄이높아야함" → 01:05Z "영웅들도맥스로개선".
//  · 고치기 전 실측(qa/r1581/fail-first-cpu.txt): 이어 베기마다 칼 쥔 손이 한 장면에 47cm 튀고, 달릴 때 디딘 발이 초당 1.3~2.5m 미끄러지고, 맞아도 몸이 2mm 도 안 움직였다.
//  · 방식: 지금 덧씌우기(R1302 클립 → R1310 걷기 → R1320 쥔 자세 → R1347 검술)가 다 끝난 뒤 그 위에 몸 전체를 다시 쓴다.
//    ① 발: 디딘 발은 세계 자리에 박아 두고(발볼을 축으로 뒤꿈치가 들림) 옮길 때만 들어 옮긴다. ② 몸: 영웅 자리는 게임이 한 번에 움직이고 세우므로 골반이 관성으로 뒤따른다.
//    ③ 이음: 동작이 바뀌는 순간의 실제 자세·빠르기를 기억해 새 동작과의 차이만 부드럽게 지운다 → 대기 자세를 거치지 않고 바로 다음 베기로 간다.
//    ④ 베기: 동작 여덟 개의 순서·시각(피해 .25초)·칼길·멈춤(히트스톱)은 R1347 것 그대로, 골반·가슴·발·왼손·움츠림은 표(CUTS)로 온몸이 함께 벤다. 칼날은 가는 쪽을 앞세운다.
//    ⑤ 맞으면 때린 쪽 반대로 밀렸다 돌아온다. ⑥ 옷자락은 몸을 늦게 따라온다.
//  · R1587 동작과 동작 사이(사용자 12-24 14:45Z "1,2 번은 너가 충분이 aaa급으로 해줄수 있는거 아닌가"): 뜬 발은 세계 자리로 이어받고, 첫걸음은 다음에 디딜 자리를 미리 셈해 한 걸음에 딛고, 멈출 때는 앞발로 버틴 뒤 물리고,
//    거두는 칼과 받치는 왼손은 관절 각으로 섞고, 막는 도중에 누른 베기는 막기가 비켜 주어 화면에 보인다. 재는 법과 고치기 전 값은 qa/r1587(이음 표 + 씨앗을 둔 자동 플레이).
//  · 달리기 한 걸음은 실제 사람 기록에서 뽑았다: CMU Graphics Lab Motion Capture Database 127_07(연구·상업 자유 사용).
//    The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
//  · 그리기 직전에만 쓰고 그린 뒤 되돌린다 — 판정·피해·속도·저장·다른 영웅·2D·EGO·탑은 그대로. R1302·R1310·R1320·R1347·R1353·R1580 파일은 고치지 않는다.
//  · 끄기: localStorage storyworld.r1581.motion=off 또는 주소 ?motion81=0. 점검: window.__STORYWORLD_HWANDO_MOTION_R1581__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_MOTION_R1581__)return;
const REV='R1581-hwando-motion-1',KEY='storyworld.r1581.motion',PI=Math.PI,D=PI/180;
const fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,frac=x=>x-Math.floor(x),wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a;};
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// 고른 흐름 0→1: 앞 p 만큼 빨라지고 뒤 q 만큼 느려지며 가운데는 한 빠르기(가장 빠를 때 = 1/(1−p/2−q/2) 배)
const flow=(x,p=.3,q=.25)=>{x=clamp(x,0,1);const v=1/(1-(p+q)/2);return x<p?v*x*x/(2*p):x>1-q?1-v*(1-x)*(1-x)/(2*q):v*(x-p/2);};
// ── 벡터 [x,y,z] · 사원수 [x,y,z,w] ── 모델 좌표: +z 앞, +x 왼쪽, +y 위. 길이는 모델 m(키 약 1.75).
const ZERO=[0,0,0],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=(a,d=[0,1,0])=>{const l=len(a);return l>1e-9?mul(a,1/l):d;};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qi=a=>[-a[0],-a[1],-a[2],a[3]],qn=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const qv=(q,v)=>{const x=2*(q[1]*v[2]-q[2]*v[1]),y=2*(q[2]*v[0]-q[0]*v[2]),z=2*(q[0]*v[1]-q[1]*v[0]);return [v[0]+q[3]*x+q[1]*z-q[2]*y,v[1]+q[3]*y+q[2]*x-q[0]*z,v[2]+q[3]*z+q[0]*y-q[1]*x];};
// 돌림 벡터(축×각) ↔ 사원수
const qe=r=>{const a=len(r);if(a<1e-9)return [0,0,0,1];const s=Math.sin(a/2)/a;return [r[0]*s,r[1]*s,r[2]*s,Math.cos(a/2)];};
const ql=q=>{const g=q[3]<0?-1:1,s=Math.hypot(q[0],q[1],q[2]);if(s<1e-9)return [0,0,0];const k=g*2*Math.atan2(s,g*q[3])/s;return [q[0]*k,q[1]*k,q[2]*k];};
// 두 방향 사이 가장 짧은 돌림(최대 max 라디안)
const qto=(a,b,max=PI)=>{const c=clamp(dot(a,b),-1,1),n=cross(a,b);return qe(mul(unit(n,[0,0,0]),Math.min(max,Math.acos(c))));};
const slerpV=(a,b,t)=>{const w=Math.acos(clamp(dot(a,b),-1,1)),s=Math.sin(w);return s<1e-4?unit(lerp(a,b,t)):add(mul(a,Math.sin((1-t)*w)/s),mul(b,Math.sin(t*w)/s));};
// 왼쪽으로 돌기 y°, 앞으로 숙이기 p°, 왼쪽으로 기울기 s°
const turn=(y,p,s)=>qm(qe([0,y*D,0]),qm(qe([p*D,0,0]),qe([0,0,-s*D]))),turnA=a=>turn(a[0],a[1],a[2]);
// 서로 직각인 세 축(열) → 사원수
function basis(x,y,z){const m=[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t=m[0]+m[4]+m[8];let s;
 if(t>0){s=.5/Math.sqrt(t+1);return [(m[7]-m[5])*s,(m[2]-m[6])*s,(m[3]-m[1])*s,.25/s];}
 if(m[0]>m[4]&&m[0]>m[8]){s=2*Math.sqrt(1+m[0]-m[4]-m[8]);return [.25*s,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s];}
 if(m[4]>m[8]){s=2*Math.sqrt(1+m[4]-m[0]-m[8]);return [(m[1]+m[3])/s,.25*s,(m[5]+m[7])/s,(m[2]-m[6])/s];}
 s=2*Math.sqrt(1+m[8]-m[0]-m[4]);return [(m[2]+m[6])/s,(m[5]+m[7])/s,.25*s,(m[3]-m[1])/s];}
// ── 용수철 ── o={x,v}. fade: 되튀지 않고 0 으로(임계 감쇠, 정확한 풀이라 장면 수와 무관), ring: 되튀며 가라앉음(감쇠비 z)
const spring=()=>({x:[0,0,0],v:[0,0,0]}),calm=o=>{o.x=[0,0,0];o.v=[0,0,0];};
function fade(o,w,dt){const e=Math.exp(-w*dt);for(let i=0;i<3;i++){const y=(o.v[i]+w*o.x[i])*dt;o.v[i]=(o.v[i]-w*y)*e;o.x[i]=(o.x[i]+y)*e;}}
// 자리 x(빠르기 v)가 to 를 늦게, 되튀지 않고 따라간다 → [자리, 빠르기]
function follow(x,v,to,w,dt){const e=Math.exp(-w*dt),y=x-to,n=(v+w*y)*dt;return [to+(y+n)*e,(v-w*n)*e];}
function ring(o,w,z,dt){const wd=w*Math.sqrt(1-z*z),e=Math.exp(-z*w*dt),c=Math.cos(wd*dt),s=Math.sin(wd*dt);for(let i=0;i<3;i++){const a=o.x[i],b=(o.v[i]+z*w*a)/wd;o.x[i]=e*(a*c+b*s);o.v[i]=e*((b*wd-z*w*a)*c-(a*wd+z*w*b)*s);}}
// ── 두 뼈 ── a 에서 t 로, 굽는 쪽 pole. e 굽는 자리, h 끝, n 굽힘축. 끝에서 뚝 펴지지 않게 마지막 soft m 는 천천히 닿는다.
function reach(a,t,l1,l2,pole,soft){const d=sub(t,a),raw=len(d),dn=raw>1e-6?mul(d,1/raw):[0,-1,0],top=(l1+l2)*.9995-soft,L=raw>top?top+soft*(1-Math.exp(-(raw-top)/soft)):Math.max(raw,Math.abs(l1-l2)+.01);
 let p=sub(pole,mul(dn,dot(pole,dn)));if(len(p)<1e-6)p=cross(dn,[1,0,0]);p=unit(p);const c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1);
 return {e:add(a,add(mul(dn,l1*c),mul(p,l1*Math.sqrt(1-c*c)))),h:add(a,mul(dn,L)),n:mul(cross(dn,p),-1)};}
// 뼈 회전: 쉬는 자세의 (굽힘축 n, 뼈 방향 d) 를 지금 것으로 옮긴다 → 팔다리가 제 축으로 뒤틀리지 않는다
function hinge(b,n,d){n=unit(sub(n,mul(d,dot(n,d))),b.n);return qm(qm(basis(n,d,cross(n,d)),qi(basis(b.n,b.d,cross(b.n,b.d)))),b.q);}
// 칼: 손잡이→칼끝 방향 d, 칼등이 볼 쪽 s(무기 +Y 칼날 축, +X 칼등). 환도는 칼등 쪽으로 휘어 칼끝이 축에서 CURVE 만큼 벗어나 있다
const CURVE=Math.atan2(.1078,1.1352);
function blade(d,s){let x=sub(s,mul(d,dot(s,d)));if(len(x)<1e-4)x=cross(d,[0,0,1]);x=unit(x,[1,0,0]);const c=Math.cos(CURVE),q=Math.sin(CURVE),X=add(mul(x,c),mul(d,q)),Y=sub(mul(d,c),mul(x,q));return basis(X,Y,cross(X,Y));}

// ── 달리기 한 걸음 ── 오른발이 닿는 때 = 0. 32칸 × 천분의 일(길이는 다리 길이, 각은 라디안). 왼쪽은 반 걸음 뒤의 거울.
//  py·pz·px 골반, pyaw·proll 골반 돌기·기울기, cyaw·croll 어깨, pitch·side 몸통 숙임·기울기, el*·ha* 오른 위팔 방향·손 자리, toe* 오른 발볼, pit 발등 각(발볼이 뒤꿈치보다 낮은 정도).
const CYC={py:[1081,1074,1068,1065,1065,1070,1081,1093,1105,1113,1118,1119,1115,1108,1099,1090,1081,1074,1068,1065,1065,1070,1081,1093,1105,1113,1118,1119,1115,1108,1099,1090],
 pz:[-26,-36,-48,-57,-63,-64,-59,-51,-41,-31,-25,-21,-20,-20,-20,-21,-26,-36,-48,-57,-63,-64,-59,-51,-41,-31,-25,-21,-20,-20,-20,-21],
 px:[11,8,6,3,1,-1,-2,-2,-2,-2,-3,-5,-7,-9,-10,-11,-11,-8,-6,-3,-1,1,2,2,2,2,3,5,7,9,10,11],
 pyaw:[-79,-79,-74,-67,-61,-57,-53,-43,-26,-7,11,27,41,52,61,71,79,79,74,67,61,57,53,43,26,7,-11,-27,-41,-52,-61,-71],
 proll:[0,-51,-87,-108,-120,-125,-128,-130,-131,-132,-137,-146,-154,-146,-115,-62,0,51,87,108,120,125,128,130,131,132,137,146,154,146,115,62],
 cyaw:[-139,-128,-118,-104,-80,-46,-3,41,79,110,132,146,151,153,153,149,139,128,118,104,80,46,3,-41,-79,-110,-132,-146,-151,-153,-153,-149],
 croll:[31,35,36,35,33,30,28,25,22,18,13,5,-3,-11,-18,-24,-31,-35,-36,-35,-33,-30,-28,-25,-22,-18,-13,-5,3,11,18,24],
 pitch:[555,567,576,580,579,571,558,540,520,503,497,499,505,513,524,539,555,567,576,580,579,571,558,540,520,503,497,499,505,513,524,539],
 side:[-78,-82,-80,-75,-68,-62,-56,-49,-39,-26,-14,-1,12,28,46,64,78,82,80,75,68,62,56,49,39,26,14,1,-12,-28,-46,-64],
 elx:[109,86,63,43,25,-2,-44,-97,-154,-206,-244,-264,-266,-254,-232,-201,-166,-136,-123,-124,-132,-133,-120,-90,-47,-3,38,74,102,120,126,122],
 ely:[-614,-720,-811,-878,-923,-952,-969,-977,-977,-970,-959,-947,-931,-911,-888,-866,-843,-812,-771,-709,-628,-534,-442,-361,-297,-254,-235,-242,-276,-336,-417,-512],
 elz:[-777,-692,-597,-505,-425,-358,-301,-254,-217,-192,-186,-206,-255,-322,-390,-450,-503,-554,-608,-674,-746,-814,-869,-911,-940,-958,-967,-967,-959,-938,-904,-851],
 hax:[30,37,45,54,63,68,66,58,45,33,23,19,17,14,8,0,-11,-27,-45,-61,-71,-74,-72,-64,-54,-43,-31,-19,-7,4,14,23],
 hay:[-553,-581,-588,-565,-517,-454,-392,-341,-302,-279,-273,-286,-315,-358,-410,-469,-527,-576,-604,-606,-583,-547,-508,-473,-446,-428,-419,-420,-433,-456,-485,-519],
 haz:[-188,-113,-28,53,117,156,171,170,160,151,146,144,141,131,113,87,46,-12,-84,-157,-221,-271,-308,-337,-358,-372,-375,-369,-352,-326,-291,-246],
 toex:[-19,-18,-18,-19,-18,-16,-13,-14,-26,-43,-54,-66,-81,-92,-96,-95,-93,-94,-97,-100,-101,-100,-96,-88,-79,-72,-69,-68,-65,-56,-41,-27],
 toey:[51,38,29,23,21,22,25,31,51,92,150,217,288,353,400,421,415,397,364,320,271,225,186,159,147,148,158,165,158,134,101,71],
 toez:[285,187,88,-13,-116,-220,-327,-440,-558,-656,-726,-772,-797,-794,-762,-706,-631,-545,-445,-334,-215,-92,34,160,280,388,473,525,539,516,461,381],
 pit:[353,392,418,450,506,604,769,1038,1371,1637,1800,1941,2110,2268,2367,2390,2344,2254,2113,1922,1691,1432,1161,890,629,390,196,72,34,73,164,270]};
const CAP_DUTY=.27,FLAT=.44;// 기록에서 발이 땅에 붙어 있는 몫, 발이 평평할 때의 pit
function cyc(k,p){const a=CYC[k],x=frac(p)*32,i=Math.floor(x),u=x-i,g=n=>a[(i+n+32)&31],p0=g(-1),p1=g(0),p2=g(1),p3=g(2);return .0005*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u);}
// 빠르기 v(m/초) → 초당 걸음 주기 f, 디딘 동안 지나가는 거리 c, 디딘 몫 d, 크기 k
function gait(v){v=clamp(fin(v)?v:0,0,14);const f=.97+.157*v,c=.34+.5*(1-Math.exp(-v/3.4));return {f,c,d:clamp(c*f/Math.max(v,.3),.14,.5),k:smooth(.5,4.5,v)};}
// 우리 걸음의 때 p → 기록의 때(디딘 몫을 맞춤)
function capture(p,d){p=frac(p);const h=p<.5?0:.5,q=p-h;return h+(q<d?CAP_DUTY*q/d:CAP_DUTY+(q-d)*(.5-CAP_DUTY)/(.5-d));}
const CATCH=14,TRAILING=.5,SPLIT=.56,LEG=.75,HIPS=1.092;
// 발볼이 몸에 대해 가는 길(오른발, 때 p): 앞뒤 z, 높이 y, 옆 x, 뒤꿈치 들림 r(라디안)
function footPath(p,g){const m=capture(p,g.d),A=g.c/.93;return {x:-.082+LEG*.45*(cyc('toex',m)+.03),y:LEG*1.3*mix(.45,1,g.k)*Math.max(0,cyc('toey',m)-.05),z:.43*g.c+.01+(cyc('toez',m)-.29)*A,r:(cyc('pit',m)-FLAT)*mix(.5,1,g.k)};}

// ── 베기마다의 온몸 자리 ── (R1347 여덟 동작) W 움츠림 → S 타격. 길이 m, 각 [왼쪽으로 돌기, 숙이기, 왼쪽 기울기]°.
//  pel 골반 [왼쪽, 낮춤, 앞], p 골반, c 가슴, h 머리(모두 몸 기준), hand 왼 어깨에서 본 빈 왼손, grab 1 = 왼손이 칼집을 쥠, pair 1 = 두 손으로 칼자루를 쥠(새 몸). R·L 디딜 발볼 [왼쪽, 앞, 바깥 돌기], lead 내딛는 발. dir 은 움츠림 칼날 방향(없으면 R1347 표).
const CUTS={
 down:{lead:'R',R:[-.12,.46,2],L:[.17,-.13,34],W:{dir:[-.33,.8,-.51],pel:[.01,.06,-.07],p:[-14,-1,-2],c:[-34,-7,-5],h:[-5,2,-2],hand:[.04,-.40,.06],grab:1},S:{pel:[-.01,.115,.13],p:[16,9,3],c:[30,24,8],h:[5,12,2],hand:[.14,-.42,-.14],grab:1}},
 rise:{lead:'L',R:[-.17,-.13,-34],L:[.12,.45,-2],W:{dir:[.4,-.72,.57],pel:[.03,.12,-.05],p:[20,6,4],c:[46,18,8],h:[7,8,3],hand:[.16,-.40,-.12],grab:1},S:{pel:[0,.08,.14],p:[-18,2,-3],c:[-42,2,-8],h:[-6,0,-2],hand:[.24,-.36,-.16],grab:1}},
 thrust:{early:.014,lead:'L',R:[-.15,-.17,-40],L:[.11,.52,0],W:{dir:[-.12,.84,.54],pel:[-.01,.075,-.09],p:[-20,1,0],c:[-35,3,-2],h:[-5,3,0],hand:[.10,-.40,.04],grab:1},S:{pel:[0,.125,.15],p:[16,9,0],c:[25,20,3],h:[5,9,0],hand:[.22,-.38,-.26]}},
 sweep:{early:.014,lead:'R',R:[-.13,.43,-4],L:[.18,-.12,42],W:{dir:[-.97,.16,-.18],pel:[-.03,.075,-.06],p:[-22,3,-3],c:[-43,7,-5],h:[-7,4,-1],hand:[.06,-.40,.06],grab:1},S:{pel:[.02,.105,.135],p:[18,7,3],c:[36,15,7],h:[6,8,2],hand:[.20,-.40,-.16],grab:1}},
 chop:{early:.008,pace:15,lead:'R',R:[-.11,.50,0],L:[.16,-.17,30],W:{dir:[.05,.92,-.39],pel:[0,.04,-.06],p:[-4,-3,0],c:[-8,-12,-3],h:[-1,-2,0],hand:[.06,-.40,.06],grab:1},S:{pel:[0,.145,.14],p:[4,12,0],c:[8,31,3],h:[1,15,0],hand:[.14,-.42,-.12],grab:1}},
 backsweep:{lead:'R',R:[-.16,.44,10],L:[.15,-.13,38],W:{dir:[1,-.06,.04],pel:[.03,.09,-.05],p:[24,4,3],c:[54,10,7],h:[8,5,2],hand:[.08,-.44,.04],grab:1},S:{pel:[-.02,.11,.17],p:[-15,8,-3],c:[-22,22,-8],h:[-6,7,-2],hand:[.24,-.40,-.14],grab:1}},
 lunge:{early:.02,lead:'R',R:[-.11,.57,0],L:[.17,-.22,44],W:{dir:[.22,.22,.95],pel:[0,.065,-.07],p:[-15,0,-2],c:[-27,-1,-4],h:[-5,2,-1],hand:[.08,-.40,.04],grab:1},S:{pel:[0,.17,.155],p:[16,13,2],c:[21,25,5],h:[5,14,1],hand:[.22,-.37,-.27]}},
 wrap:{pace:15.5,lead:'L',R:[-.18,-.06,-38],L:[.13,.43,-6],W:{dir:[-.30,.80,-.52],pel:[.02,.055,-.04],p:[8,-1,2],c:[14,-5,6],h:[2,1,1],hand:[.10,-.42,.04],grab:1},S:{pel:[-.02,.115,.18],p:[-14,9,-3],c:[-25,25,-9],h:[-5,11,-2],hand:[.16,-.43,-.12],grab:1}}
};
// 새 몸(R1583)에서 다른 것: 내려찍기는 두 손으로 몸 한가운데를 내려친다(가슴이 정면을 봐야 왼손이 칼자루에 닿는다). 낮게 찌르기는 칼을 천천히 물린다(이 몸의 손목으로는 앞 동작에서 칼날이 멀리 돌아온다)
const FREE_POLE=[.5,0,-.9];// 찌를 때 뒤로 빠지는 빈 왼팔의 팔꿈치 쪽: 바깥으로만 들면 위팔이 제 축으로 101도 돌아간다
const CUTS83={...CUTS,chop:{...CUTS.chop,W:{...CUTS.chop.W,hand:[-.06,.16,.30],grab:0,pair:1},S:{...CUTS.chop.S,p:[1,12,0],c:[-3,31,2],hand:[-.06,-.36,.30],grab:0,pair:1}},lunge:{...CUTS.lunge,pace:12.4,S:{...CUTS.lunge.S,pole:FREE_POLE}},thrust:{...CUTS.thrust,S:{...CUTS.thrust.S,pole:FREE_POLE}}};
// 타격~멈춤에 칼날이 설 쪽(몸 기준 [왼쪽, 위, 앞]). R1347 은 칼날이 팔이나 보는 축에 가까우면 30도 벌리는데, 이 몸에서는 그 쪽이 달라져 내려베기가 제 무릎을, 찌르기가 적의 머리 위 옆을 가리킨다 → 공개된 게임(R1580 몸)에서 잰 칼날 쪽으로 못 박는다
const HOLD83={down:[.65,-.74,.17],rise:[-.48,.81,.33],thrust:[-.10,-.10,.99],sweep:[.94,-.05,.33],chop:[-.08,-.79,.61],backsweep:[-.92,-.09,.39],lunge:[.06,-.10,.99],wrap:[-.70,-.68,.20]};
for(const k in HOLD83)CUTS83[k]={...CUTS83[k],S:{...CUTS83[k].S,dir:HOLD83[k]}};
// 온몸으로 베기(R4143): 전투 화면(1m = 39픽셀)에서 골반이 5~6픽셀뿐이라 팔만 휘두르는 것 같았다 → 움츠림은 더 뒤로(back), 타격은 더 낮고 앞으로(low·fwd), 골반은 손보다 early 초 먼저 떠난다.
//  타격 멈춤(E+after)이 끝나면 굳어 서 있지 않고 몸무게가 한 번 더 실린다(sink·push m, 골반·가슴 숙임 lean °, len 초에 걸쳐). 몸이 벌써 빠른 베기는 덜(soft, 새 베기로 넘어갈 때 칼 쥔 손이 튄다)
// 힘의 차례(R4150): 골반 → 가슴 → 팔 → 칼끝. 실제 사람의 칼 휘두르기 15번(CMU 02_07~02_09)에서 손이 가장 빠른 때보다 골반은 133ms, 가슴은 33ms 먼저 가장 빨랐고, 우리 베기는 그보다 세 배 짧다 → 때만 그 비율로 나눈다(자세·칼길·닿는 때는 그대로).
//  [떠나는 때(칼이 떠나기 전 초), 끝나는 때(닿기 전 초), 빨라지는 몫, 느려지는 몫]. 예전에는 셋이 한꺼번에 돌고 한꺼번에 섰다
const FORCE={hip:[.100,.030,.45,.45],chest:[.070,.004,.4,.4],arm:[.07,.002,.45,.14],down:{chest:[.080,.002,.4,.4]}/* 첫 베기는 어깨가 가장 많이 돌아 머리가 한 장면에 13cm 넘게 갔다(r1581 K) → 조금 일찍 떠나 천천히 */,rise:{hip:[.108,.036,.45,.45],chest:[.080,.016,.4,.4]},backsweep:{hip:[.108,.036,.45,.45],chest:[.080,.016,.4,.4]},sweep:{hip:[.112,.040,.45,.45],chest:[.080,.022,.4,.4]}};
// R4157 묵직한 마무리(R1552 의 swing().heavy, 시험판 R4096): 들 때 가슴을 젖히고 무게를 뒷발로 물렸다가, 닿으면 곧바로 온몸으로 눌러 그대로 버틴다. 신호가 없으면 아무것도 안 바뀐다
const HEAVY={W:{pel:[0,-.035,-.06],p:[0,-7,0],c:[0,-15,0],h:[0,-3,0]},S:{pel:[0,.035,.03],p:[0,3,0],c:[0,5,0],h:[0,-4,0]},after:-.004,len:.085,rise:.17,hold:1.2};
const DRIVE={up:.015,back:.03,low:.03,fwd:.02,early:.016,after:.035,len:.14,sink:.11,push:.10,lean:[7,11],soft:{lunge:.1,down:.4},calm:{wrap:.2}};
for(const k in CUTS83){const h=DRIVE.soft[k]??1,g=DRIVE.calm[k]??1;CUTS83[k]={...CUTS83[k],drive:h,back:[0,-DRIVE.up*g,-DRIVE.back*g],deep:[0,DRIVE.low*h,DRIVE.fwd*h]};}// 기술 안에서 쓰는 베기는 제 빠르기로 도니 예전 그대로다(slash 의 own)
// 칼 든 팔의 길: 손 자리(R1347 의 손 길에서 옮긴 양, 5mm 단위 다섯 매듭), 팔꿈치 방향(% 다섯 매듭), 칼날을 기울인 각(.1° 움츠림·타격). 손목 굽힘·비틀기가 사람 범위에 들도록 찾은 값
const ARM={
 down:[[7,-6,29,2,-2,1,-7,6,-22,-10,2,-9,-27,-11,21],[-8,-101,6,-31,-89,-16,-63,-68,-14,-78,-51,41,37,-59,71],[-114,50,-22,9,41,60]],
 rise:[[23,24,9,28,24,10,11,8,3,-25,2,-2,-15,-5,19],[17,-8,-102,51,14,-81,65,69,21,12,83,52,-69,48,54],[91,-69,-131,-58,17,-37]],
 thrust:[[6,0,25,11,-12,17,24,-16,6,24,-14,7,30,6,6],[-51,83,12,-81,15,52,-82,-34,53,-45,-60,67,45,-42,79],[-26,72,-117,7,-70,-15]],
 sweep:[[5,-6,25,-1,-8,3,0,-28,-9,4,-37,7,-1,-29,9],[86,-48,-25,91,-44,-30,55,-79,-21,-3,-102,16,53,-33,75],[-89,-42,-20,-49,10,54]],
 chop:[[-5,-11,23,-11,2,-5,-14,9,-21,-23,10,-13,-30,13,9],[-88,-32,37,-84,-43,10,-85,-58,-23,-94,-33,-38,21,57,-79],[-128,34,-72,24,48,51]],
 backsweep:[[-12,-14,9,-5,-13,2,1,-17,-4,3,-27,0,5,-24,10],[-84,53,14,-79,58,-10,-82,57,-31,-94,37,-32,-59,-76,26],[-67,49,66,-37,-28,-55]],
 lunge:[[5,-29,-5,2,-26,-15,9,-7,-30,15,-9,-28,-14,-4,-5],[-75,24,66,-74,24,66,-81,-7,56,-85,-47,17,-76,-64,7],[81,113,-62,-64,30,-2]],
 wrap:[[-1,-8,24,9,-7,4,-10,-5,-10,-20,13,-10,-11,32,5],[-48,-3,89,-22,-94,6,22,-47,-91,-1,-36,-99,66,51,-55],[-139,15,10,29,26,62]]
};
// 새 몸(R1583)은 주먹 구멍의 각이 달라(엄지 쪽이 더 눕는다) 손목이 편한 팔 길도 다르다. 이 몸에서 다시 찾은 값
//  손목만 보고 찾으면 위팔이 제 축으로 반 바퀴까지 돌아 어깨 천이 끈처럼 졸아든다 → 두 어깨가 도는 각(90도 안쪽)·한 장면에 도는 각·손목·칼길·이어지는 손의 빠르기를 게임이 그리는 순서(qa/r1580/stage.cjs passes)로 한꺼번에 재면서 고른다. 값 하나만 고쳐도 다른 한도를 넘기 쉬우니 qa/r1581 H·A·K·N 을 꼭 함께 볼 것
//  두 손으로 쥐는 베기(chop)의 넷째 줄 = 왼팔꿈치 쪽 [치켜듦, 타격](가슴 기준, ×.01), 왼아래팔이 도는 각 [치켜듦, 타격](도)
const ARM83={
 down:[[-27,-15,29,-33,-5,9,-26,5,-15,-23,-10,-14,-20,-20,8],[68,-63,41,72,-68,18,66,-69,-21,74,-64,-43,24,-89,44],[-28,-68,-160,-49,41,92]],
 rise:[[15,42,37,14,27,28,-2,4,17,-44,-16,3,-29,-24,1],[-37,7,96,-86,9,44,-99,-5,18,-76,-73,-7,77,-46,-47],[196,-10,-56,-24,52,-45]],
 thrust:[[-28,29,19,-29,20,11,-25,4,7,-13,-14,11,4,-15,13],[89,-43,20,53,-81,28,36,-80,48,2,-48,88,9,-31,81],[-38,-32,82,20,-40,-40]],
 sweep:[[-3,-13,23,-5,-15,14,-14,-20,-11,-4,-37,-12,-3,-43,-3],[97,-13,-26,88,-13,-36,84,-39,-50,29,-96,-11,45,-56,53],[-70,26,-92,-122,33,16]],
 chop:[[13,-9,42,23,3,14,27,14,-5,34,12,-2,59,8,11],[-35,-80,50,-49,-77,29,-51,-91,4,21,-95,-4,60,-55,57],[-136,43,48,-20,-34,-41],[102,-5,31,1,-11,4,-81,-89]],
 backsweep:[[-2,-34,15,3,-23,5,1,-24,-5,-10,-36,-4,0,-33,12],[-74,40,-45,-92,33,-35,-92,31,-43,-51,-9,-79,69,38,-62],[-69,-72,182,-39,-20,-59]],
 lunge:[[-9,-23,14,-21,-22,12,-28,-8,-4,-26,-9,-3,-4,-17,-2],[-91,36,-20,-78,-55,2,-20,-92,-21,-12,-103,8,-33,-95,-5],[-59,126,-8,-61,-18,10]],
 wrap:[[1,6,38,7,9,4,-7,11,-10,-20,18,-9,-45,44,14],[-2,-94,22,33,-93,16,50,-93,5,23,-93,-6,-97,-28,39],[-136,0,-13,62,28,29]]
};
const knot=(K,k,f)=>{const x=clamp(f,0,1)*4,i=Math.min(3,Math.floor(x)),u=x-i,at=n=>{const m=clamp(i+n,0,4)*3;return [K[m]*k,K[m+1]*k,K[m+2]*k];},a=at(-1),b=at(0),c=at(1),d=at(2);return b.map((v,j)=>.5*(2*v+(c[j]-a[j])*u+(2*a[j]-5*v+4*c[j]-d[j])*u*u+(3*v-a[j]-3*c[j]+d[j])*u*u*u));};
const POLE_L=[.7,-.5,-.6];
const ATK=.5;// 공격 한 번의 길이(초, R1302·R1347 과 같은 규칙)
// 발 옮기는 때(초): 앞발이 바뀌면 앞에 있던 발이 먼저 물러나고(BACK) 다른 발이 내디딘다(STEP). 안 바뀌면 앞발만 들었다 구른다(STAMP). 모두 타격(.25초) 전에 끝난다.
const BACK=[0,.135],STEP=[.095,.235],STAMP=[.045,.235];
// 적 쪽으로 온몸이 나아가며 베는 첫 칼(내딛기): 뒷발이 먼저 몸 밑으로 따라붙고(GATHER) 그 발로 밀며 앞발이 내디딘다. 뒷발은 TRAIL 만큼 더 뒤에 남아 깊은 자세가 된다
const GATHER=[0,.10],PASS=[.045,.235],LUNGE=[.075,.235],TRAIL=.10;
// 겨눔 자세(발볼 [왼쪽, 앞, 바깥 돌기]). 앞발이 왼발이면 거울.
const GUARD={front:[.12,.28,3],back:[.20,-.11,38]};
const guard=(k,lead)=>{const s=k==='L'?1:-1,g=k===lead?GUARD.front:GUARD.back;return [s*g[0],g[1],s*g[2]];};
// 겨눔·달리기에서 칼을 드는 자리(R1320 표와 같다 — 사용자 11-26 결정: 앞으로 비스듬히 세워 든다)
const CARRY={at:[.06,-.35,.29],dir:unit([.22,.78,.60]),pole:[-.5,-.6,-.6],spine:[0,1,0]};
const GIVE=.07;// 칼 든 팔이 다 펴지기 전부터 버티는 길이(팔꿈치를 잠그지 않는다)
const SHEATH_POLE=[.55,-.1,-1];
// 몸마다 재어 둔 자리(모델 m, 꼭짓점으로 잰 값). B80 = R1580 몸(장화), B83 = R1583 몸(짚신·행전·새 칼집)
//  hole 오른주먹이 감싼 구멍(손목 기준 자리 at·축 ax). 칼자루는 이 축을 지난다. arm 은 팔꿈치 → 구멍(아래팔 기준)
//  foot 발목 → 발볼 바닥 ball(왼발, 평평할 때)과 발볼에서 코끝 toe·뒤축 heel 까지. 바닥은 납작하고 딱딱하다 → 뒤꿈치를 들면 코끝으로, 코를 들면 뒤축으로 선다
//  arm 팔꿈치 → 주먹 살 가운데(칼날이 팔과 벌어진 각은 이 줄에서 잰다)
//  sheath 왼손목이 갈 자리(골반 기준). scab 칼집을 쥐는 자리와 칼집 축(골반 기준, 축은 입구 쪽), mouth 칼집 입구 가운데·축·안에서 굽는 쪽(칼등이 볼 쪽)과 다 꽂았을 때 입구에서 손잡이까지 seat, palm 왼손이 감싼 빈 자리(손목 기준, 축은 새끼 → 집게손가락)
const B80={hole:{at:[0,.065,.009],ax:unit([.019,.347,-.938]),arm:unit([.024,.306,-.026])},foot:{ball:[.03,-.096,.125],toe:.083,heel:.197},sheath:[.285,.115,.045]};// 장화는 목 천이 바닥에 묻히지 않게 6mm 띄운다
const B83={arm:unit([0,.264,.014]),foot:{ball:[.014,-.1,.095],toe:.07,heel:.186},sheath:[.249,.19,.022],scab:{at:[.2165,.098,.05],ax:unit([-.073,.45,.89])},palm:{at:[-.0205,.1,-.0095],ax:unit([-.29,-.44,-.85])},mouth:{at:[.2114,.1295,.1123],ax:unit([-.066,.482,.873]),back:unit([-.1,-.845,.525]),seat:.074}};
const CLASP=52*D,WRING=88*D,PAIR=.102;// 왼손목이 칼집·칼자루에 맞춰 굽는 한도, 칼자루를 쥘 때 왼아래팔이 제 축으로 도는 한도, 두 손으로 쥘 때 두 주먹 사이(m)
const WRIST={twist:96*D,share:.66,slack:12*D,rate:2400*D,keep:14*D};// 아래팔까지 합친 비틀기 한도, 그 가운데 아래팔이 맡는 몫, 손목이 많이 굽을 때 칼자루가 주먹 안에서 비스듬히 눕는 각, 비틀기 빠르기 한도(초)
// 옷자락: l 추의 길이 m, w 흔들림 빠르기, z 감쇠비, drag 맞바람에 밀리는 몫(초), rise 위아래로 부푸는 몫, flap 빠르기 1m/초마다 펄럭이는 각, gain 관절 각으로 옮기는 배수(천 무게가 .15~.29 라 크게), max 각 한도, move 관절 자리째 옮기는 몫(각만으로는 60° 를 넘으면 더 안 휘날린다), in 안쪽(다리 쪽)으로 받는 몫, top 추의 빠르기 한도 m/초
// 칼날이 벌어져 있어야 하는 각: 보는 축(가까우면 화면에서 점이 된다)·아래팔(가까우면 팔 끝에 붙은 막대로 보인다), 칼끝이 땅에서 뜨는 높이 m, 칼 길이 m, 벌리는 쪽으로 돌아가는 빠르기 한도(초), wrist 벌리느라 손목이 꺾여도 되는 각 [굽힘, 비틀림]
const VIEW={cam:30.4*D,arm:30.4*D,tip:.06,len:.998,rate:480*D,top:1140*D,whirl:[4,10],wrist:[62*D,52*D]},TIPWAY=[Math.sin(CURVE),Math.cos(CURVE),0];
const HOIST={soft:.04,max:26*D,rate:900*D};// 칼끝이 땅 가까이(soft m) 오면 팔째 드는 각의 한도와 빠르기(초)
const HEM={l:.42,w:12.5,z:.52,drag:.045,rise:1.4,flap:.02,gain:2.4,max:1.15,move:.6,in:.1,top:4};
// 매달린 것(소맷부리·칼 술): l 추의 길이 m, max 붙은 쪽이 뻗은 방향에서 벌어지는 한도, air 공기에 느려지는 빠르기(1/초)
// 달리다 멈출 때: 몸은 가던 쪽으로 조금 더 가며 앞으로 숙고(lean, 골반이 나간 1m 에 몇 라디안) 앞무릎이 굽어 내려앉았다가(dip m/초) 일어선다. w = 되돌아오는 빠르기. 예전에는 한 장면 만에 꼿꼿이 뒤로 젖혀 머리가 벽에 부딪힌 듯 섰다
const HALT={w:13.5,lean:1.0,dip:1.2,stride:[.18,.28],rest:.24,sway:.03};
const CUFF={l:.17,max:40*D,air:14,top:4/* 팔 위로 넘어간 소매는 제 무게로 얼른 내려온다 */},TASSEL={l:.13,max:118*D,air:9};

// ── 몸 ── 게임·Three 와 무관한 계산. rig = 뼈 길이·쉬는 방향, step(입력) → 뼈마다 모델 기준 회전과 골반 자리.
const TORSO=['qp','qc','qh'],ARMS=['ar','fr','w','al','fl'],LEFT=['al','fl'],QUATS=[...TORSO,...ARMS],NECK=79*D;
function makeBody(rig){
 const {ball:BALL,toe:TOE,heel:HEEL}=rig.foot||B80.foot,HOLE=rig.fist?.hole||B80.hole,ARMS_OF=rig.arms||ARM,MOVES=rig.cuts||CUTS,HELD=rig.carry||CARRY;/* 칼을 드는 자리: 무한의 탑(R1586)은 등 뒤에서 보므로 따로 준다 */
 // 발볼 자리·발 방향·뒤꿈치 들림 → 발목 자리, 코끝 자리, 발볼이 뜨는 높이
 const ankleOf=(b,yaw,r,s)=>add(b,qv(qm(qe([0,yaw,0]),qe([r,0,0])),[-s*BALL[0],-BALL[1],-BALL[2]])),noseOf=(b,yaw,r)=>add(b,qv(qm(qe([0,yaw,0]),qe([r,0,0])),[0,0,TOE])),above=r=>r>0?TOE*Math.sin(r):HEEL*Math.sin(-r);
 const armAt=(mv,f)=>{const [o,e,b,l]=ARMS_OF[mv]||ARMS_OF.down;return {o:knot(o,.005,f),e:unit(knot(e,.01,f)),tilt:qe([0,1,2].map(i=>mix(b[i],b[i+3],f)*.1*D)),l:l?{pole:unit([0,1,2].map(i=>mix(l[i],l[i+3],f))),tw:mix(l[6],l[7],f)*D}:null};};
 let t=null,root=null,bite=0,stride=0,braked=false,resting=false,wide=1,letgo=false,palmed=null,yaw=0,spin=0,vel=[0,0],vf=[0,0],fleet=0,ran=0,was=[0,0],still=9,phi=0,mode='stand',since=0,lead='R',cut=null,last=null,prev=null,hits=0,look=0,delta=0,aim=0,wrist=null,roll=null,ease=null,held=null,after=false,shuffle=false,pushed=[0,0],later=null,weight={x:[0,0],v:[0,0]},gaze=[0,0],eye={x:0,v:0,k:0,yaw:0,on:false},rise={k:0,v:0,a:0},ail=0,pant=0,calmFor=0,brace=null,picked=null,seenB=null,hoisted=0,grabs=[1,0],pairs=[0,0],wrung=null,pairL=null,palmOn=-PAIR,palmV=0,sag=[0,0,0],acting=null,whirl=0,blow=null,landed=false,out=null;
 const off=spring(),lag=spring(),lagC=spring(),lagA=spring(),tilt=spring(),I={pel:spring()},W={pel:15},hit={pel:spring(),chest:spring(),head:spring(),arm:spring(),push:[]},limp=spring(),free=spring(),bend=spring(),hem=(rig.skirt||[]).map(()=>({x:[0,0,0],v:[0,0,0],p:null,u:null}));for(const k of QUATS){I[k]=spring();W[k]=15;}
 const feet={};for(const k of ['R','L'])feet[k]={k,s:k==='L'?1:-1,m:'plant',w:[0,0],wy:0,b:[0,0,0],y:0,r:0,yaw:0,d:spring()};
 const F=()=>[feet.R,feet.L],rot=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return [x*c+z*s,z*c-x*s];};
 // 앞으로 s 초 동안 내딛기가 몸을 더 옮길 거리(몸 기준 [왼쪽, 앞]) → 발은 몸이 가 있을 자리에 디딘다
 const ahead=s=>{const d=later?later(s):null;return d?rot(d[0],d[1],-yaw):[0,0];};
 const toModel=w=>rot(w[0]-root[0],w[1]-root[1],-yaw),toWorld=(x,z)=>{const q=rot(x,z,yaw);return [root[0]+q[0],root[1]+q[1]];},dirModel=(x,z)=>rot(x,z,-yaw);
 // 디딤: 코끝이 닿은 세계 자리(w)를 기억한다. 발볼(b)은 거기서 거꾸로 구한다
 const plant=(f,x,z,ya)=>{const n=noseOf([x,0,z],ya,Math.max(0,f.r));f.m='plant';f.w=toWorld(n[0],n[2]);f.wy=yaw+ya;},rest=(f,r)=>{const w=toModel(f.w),d=qv(qm(qe([0,f.yaw,0]),qe([r,0,0])),[0,0,TOE]);return [w[0]-d[0],f.y-d[1],w[1]-d[2]];};
 // 몸이 순간이동하거나 미끄러진 만큼 발이 기억하는 세계 자리(디딘 자리·뗀 자리·디딜 자리)를 함께 옮긴다
 const drag=d=>{for(const f of F())for(const k of ['w','o','end','to','sw'])if(f[k])f[k]=[f[k][0]+d[0],f[k][1]+d[1],...f[k].slice(2)];};
 // 떠 있는 발은 몸에 매달린 자리(b)로만 적혀 있다. 몸이 가거나 돌면 그만큼 어긋나므로, 앞 장면에 그린 세계 자리(sw)·방향(sa)에서 다시 읽는다 → 동작이 바뀌는 순간에도 발이 튀지 않는다
 const regain=f=>{if(f.m==='plant'||!f.sw)return;const m=toModel(f.sw);f.b=[m[0],f.b[1],m[1]];f.yaw=wrap(f.sa-yaw);};
 const mark=(f,dt)=>{const w=toWorld(f.b[0],f.b[2]),a=yaw+f.yaw;if(dt>0&&f.sw){f.sv=[(w[0]-f.sw[0])/dt,(f.b[1]-f.sy)/dt,(w[1]-f.sw[1])/dt];const l=len(f.sv);if(l>SWING)f.sv=mul(f.sv,SWING/l);}else f.sv=null;f.sw=w;f.sy=f.b[1];f.sa=a;};
 function reset(){for(const o of [off,lag,lagC,lagA,tilt,...Object.values(I),hit.pel,hit.chest,hit.head,hit.arm,limp,bend,...hem])calm(o);hit.push=[];for(const h of hem)h.p=h.u=null;
  spin=0;vel=[0,0];vf=[0,0];fleet=0;still=9;mode='stand';since=9;lead='R';cut=null;last=prev=wrist=roll=ease=held=brace=seenB=acting=null;hoisted=stride=0;braked=false;look=delta=calmFor=0;gaze=[0,0];eye={x:0,v:0,k:0,yaw:0,on:false};rise={k:0,v:0,a:0};ail=0;sag=[0,0,0];for(const f of F()){const g=guard(f.k,lead);calm(f.d);f.y=f.r=0;f.yaw=g[2]*D;plant(f,g[0],g[1],f.yaw);f.b=rest(f,0);f.sw=f.sv=f.v0=null;}}
 // 오른팔꿈치가 어깨에서 보아 어느 쪽에 있나 — 두 자세 사이는 이 방향을 가장 짧은 호로 잇는다(극을 바로 섞으면 팔꿈치가 한 번에 뒤집힌다)
 const elbow=x=>unit(reach(ZERO,x.at,rig.ur,rig.gr,x.pole,GIVE).e);
 // ── 겨눔: 숨결·무게 옮기기 ── 골반은 두 발 사이에 둔다(베고 난 넓은 발자리에서도)
 // 두 발 자리가 겨눔에서 벗어난 만큼(가운데). 들린 발을 바로 따라가지 않고 늦게 옮겨 싣는다
 function balance(dt,snap){const to=F().reduce((m,f)=>{const g=guard(f.k,lead);return [m[0]+(f.b[0]-g[0])/2,m[1]+(f.b[2]-g[1])/2];},[0,0]);if(braked)to[1]=Math.min(to[1],HALT.sway);/* 버틸 때 무게는 앞발 위로 넘어가지 않고 뒤에 남는다 */if(snap){weight.x=to;weight.v=[0,0];return;}for(let i=0;i<2;i++)[weight.x[i],weight.v[i]]=follow(weight.x[i],weight.v[i],to[i],13,dt);}
 // 주위가 조용하면 가끔 좌우를 살핀다(gaze[0] = 고개를 왼쪽으로 돌린 각°). 적이 다가오거나 움직이면 바로 앞을 본다
 function watch(dt,calm){calmFor=calm&&mode==='stand'&&since>1.2?calmFor+dt:0;const x=calmFor-1.6,p=x%7.6,to=x>0?(Math.floor(x/7.6)%2?-1:1)*27*smooth(0,.6,p)*(1-smooth(1.9,2.7,p)):0;gaze=follow(gaze[0],gaze[1],to,9,dt);}
 // 가까운 적을 고개로 바라본다(R2582, n.look = 세계 각). 칼 쥔 가슴은 그대로 둔다. 베고 기술 쓰는 동안은 만든 동작대로, 등 뒤는 보지 않는다. 몸이 도는 동안에도 눈은 그 적에 머문다
 const yawOf=q=>Math.atan2(2*(q[0]*q[2]+q[3]*q[1]),1-2*(q[0]*q[0]+q[1]*q[1]));
 function regard(dt,n,qc,qh){const see=fin(n.look),k=mode==='stand'?1:mode==='run'?.75:0;if(!see&&!eye.on)return qh;if(!eye.on)eye={x:0,v:0,k,yaw,on:true};eye.k+=(k-eye.k)*(1-Math.exp(-dt/(k<eye.k?.035:.09)));const h=yawOf(qh),c=yawOf(qc),lo=c-NECK-h,hi=c+NECK-h;let to=0,keep=0;
  if(see){const a=wrap(n.look-yaw);keep=1-smooth(115*D,150*D,Math.abs(a));to=clamp(wrap(clamp(a,-75*D,75*D)-h),lo,hi)*keep;}eye.x-=wrap(yaw-eye.yaw)*keep;eye.yaw=yaw;[eye.x,eye.v]=follow(eye.x,eye.v,to,16,dt);
  if(!see&&Math.abs(eye.x)<1e-4&&Math.abs(eye.v)<1e-3){eye.on=false;return qh;}return qm(qe([0,clamp(eye.x,Math.min(0,lo),Math.max(0,hi))*eye.k,0]),qh);}
 // 카메라를 보는 얼굴(R2916, n.face = 들려 있을 높이(도), n.view = 카메라가 내려다보는 쪽): 두건 쓴 머리는 35도 위에서 보면 두건 등만 보인다. 몸이 카메라를 보는 만큼만 고개를 든다(다른 영웅은 hero-rig 의 faceStep). 옆과 뒤, 안 알려 줄 때는 그대로
 function raise(dt,n,qh){const lv=(n.face||0)*D,V=n.view;if(!(lv&&V)&&!(rise.k>1e-4))return qh;const f=qv(qh,[0,0,1]),h=Math.hypot(f[0],f[2]),vh=V?Math.hypot(V[0],V[2]):0;let see=0,to=0;
  if(lv&&vh>.05&&h>.2&&!n.fell){see=smooth(.10,.80,-(V[0]*f[0]+V[2]*f[2])/(vh*h))*(busy()?.7:1);to=clamp(lv-Math.atan2(f[1],h),0,24*D);}[rise.k,rise.v]=follow(rise.k,rise.v,see,13,dt);if(see>0)rise.a+=(to-rise.a)*(1-Math.exp(-dt*30));const a=rise.a*Math.max(0,rise.k)/Math.max(h,.2);return a>1e-4?qm(qe([-f[2]*a,0,f[0]*a]),qh):qh;}
 // 다친 몸(n.wound 0~1): 허리와 가슴을 숙이고 무릎이 내려앉고 어깨로 숨 쉰다. 팔은 어깨에 매달린 채라 칼끝은 그 방향 그대로다
 function hurting(dt,n){const w=clamp(n.wound||0,0,1);if(!w&&!ail)return;ail+=(w-ail)*(1-Math.exp(-dt/.24));if(!w&&ail<1e-4)ail=0;pant=(pant+dt*2*Math.PI/1.25)%(2*Math.PI);}
 function stand(next){const s=lead==='R'?1:-1,br=Math.sin(t*1.9+.35*Math.sin(t*1.9)),late=Math.sin(t*1.9-.7),w1=Math.sin(t*1.43),w2=Math.sin(t*.91+1.1),w3=Math.sin(t*1.13+.6),q=qe([(1.3*late+.6*w2)*D,(1.6*w1+.15*gaze[0])*D,0]),hv=ail*Math.sin(pant+.5*Math.sin(pant));
  const mid=weight.x,far=clamp(Math.hypot(...mid)/.3,0,1),at=qv(q,HELD.at);at[1]+=.01*late;
  return {pel:[clamp(mid[0],-.15,.15)+.026*w1+.008*w2,.86-.06-.02*far+.009*Math.sin(t*1.9-.5)-.065*ail+.005*hv,clamp(mid[1],-.2,.2)+.008+.015*w3],qp:turn(s*13+2*w1,2+.5*w3+5*ail,1.4*w1),qc:turn(s*6-.8*w1+.6*w2+.2*gaze[0],6-2.8*br+20*ail-3*hv,-.7*w1),qh:turn(1.2*w3+.75*gaze[0],3+1.7*br+9*ail,-.4*w1),
   at,pole:HELD.pole,dir:qv(qm(qe([(1.2*w2-2.7*late)*D,2.1*w1*D,0]),q),HELD.dir),spine:HELD.spine,free:1,hand:[.1,-.3,.1],grab:1,poleL:SHEATH_POLE};}
 // 베고 난 자세에서 다음 베기의 움츠림 쪽으로 흘러가는 몫(다음 공격이 안 오면 겨눔으로 돌아온다) → 이어 칠 때 가운데 자세를 거치느라 되돌아가지 않는다
 // 다음 베기의 움츠림 칼날
 const nextUp=mv=>{const W=(MOVES[mv]||MOVES.down).W;return W.dir?qv(armAt(mv,0).tilt,unit(W.dir)):null;};
 function linger(G,next){const k=after&&next?(next.on?1:.5)*(1-smooth(.3,.62,since)):0;if(!(k>0))return G;const q=MOVES[next.move]||MOVES.down,A=q.back?{...q.W,pel:add(q.W.pel,q.back)}:q.W,R=next.ready,M=armAt(next.move,0),to=add(R.at,M.o),d=qv(M.tilt,A.dir?unit(A.dir):R.dir),m=(a,b)=>lerp(a,b,k),t=(a,b)=>qm(qe(mul(ql(qm(b,qi(a))),k)),a);
  const N={at:to,pole:M.e,dir:d,spine:unit(qv(M.tilt,R.spine)),free:1,hand:A.hand,grab:A.grab??0,pair:A.pair||0,pairL:M.l,poleL:A.grab?SHEATH_POLE:POLE_L};
  return {both:[G,N,k],pel:[G.pel[0],mix(G.pel[1],.86-A.pel[1],k),G.pel[2]-.03*k],qp:t(G.qp,turnA(A.p)),qc:t(G.qc,turnA(A.c)),qh:t(G.qh,turnA(A.h)),at:mul(slerpV(unit(G.at),unit(to),k),mix(len(G.at),len(to),k)),pole:slerpV(elbow(G),M.e,k),dir:slerpV(G.dir,d,k),spine:unit(m(G.spine,qv(M.tilt,R.spine)),G.spine),free:1,hand:m(G.hand,A.hand),grab:mix(1,A.grab??0,smooth(0,.7,k)),pair:(A.pair||0)*k,pairL:M.l,poleL:m(G.poleL,A.grab?SHEATH_POLE:POLE_L)};}
 // ── 달리기 ──
 // 빈 왼팔: 기록의 위팔·아래팔 각을 우리 몸통의 숙임(lean°)에 맞춰 옮긴다. 천천히 걸을수록 작게 흔들고 팔꿈치를 편다
 // 배운 달리기에서는 빈손이 가슴 앞까지 접혀 올라온다. 칼 든 사람의 반대손은 작은 화면에서 가슴에 달린 갈고리로 보이므로, 팔꿈치 굽힘이 TUCK[0] 을 넘으면 TUCK[1] 안으로 부드럽게 눌러 허리 높이에서 흔든다(도)
 const TUCK=[62,96],tuck=(a,[f,t])=>a<=f?a:t-(t-f)*Math.exp(-(a-f)/(t-f));
 function swing(m,lean,k){const e=['elx','ely','elz'].map(n=>cyc(n,m)),f=['hax','hay','haz'].map((n,i)=>cyc(n,m)-.35*e[i]),up=Math.atan2(-e[2],-e[1])/D,fold=Math.atan2(f[2],-f[1])/D+up,s=mix(.42,.84,k),back=(lean+mix(4,6,k)+(up-43.5)*s)*D,fore=tuck(fold*mix(.4,1,k),TUCK)*D-back,
   at=(x,a,z)=>{const c=Math.sqrt(1-x*x);return [x,-Math.cos(a)*c,z*Math.sin(a)*c];},u=at(.1-e[0]*s*.8,back,-1),w=at(clamp(-f[0]/len(f),-.4,.2)*s,fore,1);return {hand:add(mul(u,rig.ua),mul(w,rig.fa)),poleL:u};}
 function run(g,v){const m=capture(phi,g.d),ln=mix(5,mix(17,27,smooth(3,9.5,v)),smooth(.6,3.5,v)),k=g.k,o=n=>cyc(n,m)/D,ml=frac(m+.5),pitch=(o('pitch')-30.7)*.8*k,ch=o('cyaw')*1.15*k;
  const arm=qe([(-.40*o('cyaw')*k-ln*.12)*D,ch*.55*D,0]),drag=qe([(cyc('py',m-.06)-HIPS)*220*k*D,ch*.25*D,0]);
  return {pel:[LEG*cyc('px',m)*k,.86-.052-.012*k+LEG*.95*(cyc('py',m)-HIPS)*k,LEG*(cyc('pz',m)+.04)*k],qp:turn(1.5*o('pyaw')*k,ln*.45+pitch*.4,-.65*o('proll')*k),qc:turn(ch,ln+pitch,.8*o('side')*k-.5*o('croll')*k),qh:turn(0,ln*.22,.15*o('side')*k),
   at:qv(arm,HELD.at),pole:HELD.pole,dir:qv(qm(drag,arm),HELD.dir),spine:HELD.spine,free:1,...swing(ml,ln+pitch,k),grab:0};}
 // ── 베기 ── 움츠림 자세는 처음부터 목표(이음이 거기까지 데려간다) → 디딤·골반 → 허리 → 어깨 → 손 → 칼날 순서로 풀린다(뒤의 것이 앞의 것에 끌려온다)
 const heavyCut=(q,w)=>{const up=(a,b,m)=>({...a,...Object.fromEntries(Object.keys(b).map(k=>[k,add(a[k]||[0,0,0],mul(b[k],m))]))});return {...q,W:up(q.W,HEAVY.W,w),S:up(q.S,HEAVY.S,1)};};
 function slash(a,own=0){const q0=MOVES[a.move]||MOVES.down,q=a.heavy?heavyCut(q0,a.heavy):q0,H0=a.heavy?HEAVY:DRIVE,on=own&&q.drive!==undefined,A=on?{...q.W,pel:add(q.W.pel,q.back)}:q.W,B=on?{...q.S,pel:add(q.S.pel,q.deep)}:q.S,S0=a.start,E=a.strike,F0=Math.min(E,.262),ta=a.tau,go=(x0,x1,p,r)=>flow((ta-S0+x0+(q.early||0))/(F0-x1-S0+x0+(q.early||0)),p,r),eo=.045+(on?DRIVE.early:0),sg=(on?q.drive:0)*smooth(E+H0.after,E+H0.after+H0.len,ta),Z=on&&{...FORCE,...FORCE[a.move]},up=flow((ta-S0+eo)/(F0-.004-S0+eo)),uh=Z?go(...Z.hip):go(.07,.012),uc=Z?go(...Z.chest):go(.062,.005),ul=go(.075,.003);
  const f=Z?go(...Z.arm):go(.07,.002,.3,.14),T=a.path(f),M=armAt(a.move,f),W0=A.dir?unit(A.dir):a.at(S0).dir,B0=S0>.195?S0+.008:S0,k=a.blade?smooth(B0-.015,B0+.017,ta):0,aim=a.blade&&B.dir?slerpV(a.blade,unit(B.dir),smooth(E-.003,E-.0005,ta)):a.blade;
  return {pel:[mix(A.pel[0],B.pel[0],up),.86-mix(A.pel[1],B.pel[1],up)-DRIVE.sink*sg,mix(A.pel[2],B.pel[2],up)+DRIVE.push*sg],qp:turnA(add(lerp(A.p,B.p,uh),[0,DRIVE.lean[0]*sg,0])),qc:turnA(add(lerp(A.c,B.c,uc),[0,DRIVE.lean[1]*sg,0])),qh:turnA(lerp(A.h,B.h,uc)),
   at:add(T.at,M.o),pole:M.e,dir:qv(M.tilt,k>0?slerpV(slerpV(W0,a.at(Math.max(ta,S0)).dir,smooth(S0-.01,S0+.01,ta)),aim,k):W0),spine:qv(M.tilt,a.spine(clamp(ta,S0+.006,E-.004))),free:0,hand:lerp(A.hand,B.hand,ul),grab:mix(A.grab??0,B.grab??0,ul),pair:mix(A.pair||0,B.pair||0,ul),pairL:M.l,poleL:lerp(A.grab?SHEATH_POLE:POLE_L,B.grab?SHEATH_POLE:B.pole||POLE_L,ul)};}
 // ── 기술(hwando-acts-r1585.js) ── act = {id, tau, keys, feet, yawAt, pace}. keys 는 때(t)마다의 온몸 자세(CUTS 와 같은 꼴 + 팔: at 어깨에서 본 칼자루, dir 칼날, spine 칼등, pole 팔꿈치). 사이는 에르미트 곡선으로 잇고,
 //  via 가 아닌 때에서는 멈췄다 간다. stow 1 = 칼이 칼집 축에 놓임(out = 입구에서 뽑힌 길이 m), loose 1 = 칼날 지키기(open)를 쉼,
 //  pair 1 = 왼손이 칼을 받침(palm = 오른주먹에서 칼끝 쪽으로 m, −는 칼자루 뒤쪽), plant 1 = 칼자루가 몸을 따라가지 않고 fix(발밑에서 본 자리)에 머묾
 const CH=[['pel',3],['p',3],['c',3],['h',3],['at',3],['dir',3],['spine',3],['pole',3],['hand',3],['poleL',3],['grab',1],['pair',1],['stow',1],['out',1],['loose',1],['palm',1],['plant',1],['fix',3],['drop',1]];
 function actT(a){const K=a.keys,n=K.length,t=clamp(a.tau,K[0].t,K[n-1].t);let i=0;while(i<n-2&&t>=K[i+1].t)i++;const A=K[i],B=K[Math.min(i+1,n-1)],h=B.t-A.t||1,u=clamp((t-A.t)/h,0,1),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2,o={};
  const slope=(j,k,c)=>{const q=K[j];if(!q.via||j<=0||j>=n-1)return 0;const l=K[j-1],r=K[j+1],g=x=>c<0?x[k]:x[k][c],a=(g(q)-g(l))/(q.t-l.t||1),b=(g(r)-g(q))/(r.t-q.t||1),wl=r.t-q.t,wr=q.t-l.t;return (a*wl+b*wr)/(wl+wr||1);};
  for(const [k,d] of CH){if(d===1){o[k]=h0*A[k]+h1*h*slope(i,k,-1)+h2*B[k]+h3*h*slope(i+1,k,-1);continue;}o[k]=[0,1,2].map(c=>h0*A[k][c]+h1*h*slope(i,k,c)+h2*B[k][c]+h3*h*slope(i+1,k,c));}
  return {pel:[o.pel[0],.86-o.pel[1],o.pel[2]],qp:turnA(o.p),qc:turnA(o.c),qh:turnA(o.h),at:o.at,pole:unit(o.pole),dir:unit(o.dir),spine:unit(o.spine,[0,1,0]),free:0,hand:o.hand,grab:clamp(o.grab,0,1),pair:clamp(o.pair,0,1),pairL:(u<.5?A:B).pairL,poleL:o.poleL,stow:rig.mouth?clamp(o.stow,0,1):0,out:Math.max(0,o.out),loose:clamp(o.loose,0,1),palm:o.palm,plant:clamp(o.plant,0,1),fix:o.fix,drop:o.drop>.02};}
 // 칼집에 든 칼: 골반에 붙은 칼집의 축 위에 칼자루를 놓는다 → [어깨에서 본 칼자루 자리, 칼 회전]
 function stowed(pel,qp,sh,out){const m=rig.mouth,ax=qv(qp,m.ax),y=mul(ax,-1),b=qv(qp,m.back),x=unit(sub(b,mul(y,dot(b,y)))),g=add(add(pel,qv(qp,m.at)),mul(ax,m.seat+out));return [sub(g,sh),basis(x,y,cross(x,y))];}
 // ── 발 ──
 // 발끝이 몸 앞에 대해 틀어질 수 있는 각 [바깥, 안]. 몸이 더 돌면 디딘 발은 발볼로 따라 돌고 뜬 발은 몸에 끌려 돈다(안 그러면 반 바퀴 돌 때 다리가 꼬이고 무릎이 한 장면에 뒤집힌다)
 const PIVOT=[80*D,48*D],lean=(f,a)=>{const r=a*f.s;return r>PIVOT[0]?PIVOT[0]*f.s:r<-PIVOT[1]?-PIVOT[1]*f.s:a;};
 function air(f){f.land=f.goal=null;if(f.m==='plant'){f.yaw=wrap(f.wy-yaw);f.r=Math.max(f.r,f.shown||0);/* 다리가 모자라 뒤꿈치를 더 들고 있었으면 그 모습 그대로 뗀다 */f.b=rest(f,f.r);f.v0=null;}else f.v0=bite?null:f.sv||null;/* 몸이 내달리는 동안은 발도 몸에 실려 간다: 남은 힘이 없다 */f.r0=f.b.slice();f.p0=f.r;f.y0=f.yaw;f.o=toWorld(f.b[0],f.b[2]);f.oy=yaw+f.yaw;}
 // SPLIT = 뜬 발이 골반에서 이보다 멀어지면 부드럽게 붙든다(다리를 일자로 찢지 않게)
 // 허공에 뜬 발이 갈 길(모델 기준). 뗀 자리(r0)와 달리기 길의 차이는 걸음이 나아가며 지운다(gap = 다음 디딤까지의 몫). 발이 멀리 처져 있었으면(far) 떼자마자 무릎을 접어 초당 7m 쯤으로 끌어온다. 제때보다 일찍 뗀 발은 걸음에서 떼는 자리(g.d)부터 남은 길을 고르게 간다
 function flight(f,p,g,dl){const c=Math.cos(dl),s=Math.sin(dl),at=j=>[f.s*-j.x+j.z*s,j.y,j.z*c],u=((p-f.from+1)%1)/((1-f.from+1)%1||1),e=Math.max(f.from,g.d),q=footPath(f.from<g.d?mix(g.d,1,u):p,g),o=footPath(e,g),P=at(q),O=at(o),k=mix(1-smooth(0,f.gap,u),Math.pow(Math.max(0,1-u/f.gap),2),f.far);return {q,o,k,at:P,b:P.map((x,i)=>x+(f.r0[i]-O[i])*k),yaw:wrap(dl)*.6*(1-k)+f.y0*k};}
 // 돌아설 때: 몸은 한순간에 휙 돌지만 허공의 발은 세계에서 가던 길을 이어 간다. 몸이 돌고 뻗는 방향이 바뀐 만큼을 d(세계)에 담아 두고 지운다. 골반의 관성(off)도 함께 탄다 — 발만 앞서가 다리가 찢어지지 않게
 const trail=f=>{const b=rest(f,f.r),o=dirModel(off.x[0],off.x[2]);return Math.hypot(b[0]-o[0],b[2]-o[1]);};// 디딘 발이 골반에서 떨어진 거리(달리기 .40~.46m). 몸이 돌아서 달아나 다리가 안 닿을 만큼(TRAILING) 멀어지면 디딤을 일찍 끝낸다
 function runFoot(f,g,dt){const p=frac(phi+(f.s>0?.5:0));if((f.m==='run'||f.m==='lead')&&p<f.pp-1e-6)f.home=true;f.pp=p;/* home: 떼고 나서 한 바퀴가 돌아왔다. 뗀 자리(from)와 견주어서는 디딤 첫머리에서 바로 뗀 발(from≈0)이 돌아온 것을 놓친다: 초당 30장면에서 발이 81cm 건너뛰었다 */
  // 첫걸음: 서 있거나 베던 발은 달리기 길 한가운데에 얹지 않고, 있던 자리에서 들어 다음 디딜 자리까지 한 걸음에 옮긴다(얹으면 바닥을 끌며 미끄러져 나갔다)
  const first=()=>{const q=footPath(.999,g),c=Math.cos(delta),s=Math.sin(delta),o=dirModel(off.x[0],off.x[2]),left=(f.u<1?1-p:-p)/g.f,more=ahead(Math.max(0,left)),w=add(dirModel(vf[0]*left,vf[1]*left),more),to=[-f.s*q.x+q.z*s+o[0]+w[0],q.z*c+o[1]+w[1],wrap(delta)*.6/D],at=retarget(f,to,null,dt,AIMED[2]);carry(f,at,f.u,f.h);return at;};
  if(f.m==='lead'){f.u=f.home?1:(p-f.from)/(1-f.from);const to=first();if(f.u<1)return;f.r=0;plant(f,to[0],to[1],to[2]*D);}
  const down=p<g.d&&(f.m==='run'?f.home:f.m!=='plant'||trail(f)<TRAILING);// 뗀 자리(from)보다 앞으로 돌아왔으면 한 바퀴 돈 것. 돌아서느라 느려져 디딤 구간(g.d)이 길어져도 다음 디딤을 놓치지 않는다(놓치면 한 바퀴 더 돌다 뗀 자리로 튀었다)
  let q=null;if(f.m==='run'){if(dt>0){const a=flight(f,p,g,was[1]),b=flight(f,p,g,delta),u=rot(a.b[0],a.b[2],was[0]),v=rot(b.b[0],b.b[2],yaw);f.d.x[0]+=u[0]-v[0];f.d.x[1]=wrap(f.d.x[1]+was[0]+a.yaw-yaw-b.yaw);f.d.x[2]+=u[1]-v[1];fade(f.d,CATCH,dt);}}
  else if(!down&&f.first){f.first=false;air(f);f.m='lead';f.home=false;f.from=Math.max(0,p-g.f*dt);f.dur=(1-f.from)/g.f;f.u=(p-f.from)/(1-f.from);f.h=.12;first();return;}
  else if(!down){air(f);f.m='run';f.home=false;f.from=p;f.gap=.62;f.far=0;f.low=(rig.lift||0)*smooth(g.d+.02,g.d+.1,p);/* 서 있던 발이 걸음 한가운데서 떠나면 먼저 든다: 안 들면 바닥을 끌며 나간다(탑에서는 발이 크게 보인다) */f.d.x=[-off.x[0],0,-off.x[2]];f.d.v=[0,0,0];const O=flight(f,p,g,delta),e=Math.hypot(O.b[0]-O.at[0],O.b[2]-O.at[2]);f.far=smooth(.25,.5,e);f.gap=mix(.62,clamp((.03+.28*e)*g.f/((1-p)%1||1),.3,.97),f.far);}
  if(f.m==='run'){q=flight(f,p,g,delta);const e=dirModel(off.x[0]+f.d.x[0],off.x[2]+f.d.x[2]);q.b[0]+=e[0];q.b[2]+=e[1];const o=dirModel(off.x[0],off.x[2]),l=Math.hypot(q.b[0]-o[0],q.b[2]-o[1]);if(l>SPLIT){const m=(SPLIT+.08*Math.tanh((l-SPLIT)/.08))/l;q.b[0]=o[0]+(q.b[0]-o[0])*m;q.b[2]=o[1]+(q.b[2]-o[1])*m;}q.yaw=wrap(q.yaw+f.d.x[1]);}
  if(down){f.first=false;// 디딤: 닿은 자리에 박힌다
   if(f.m!=='plant'){f.r=Math.max(0,f.r*.4);f.yaw=wrap(delta)*.6;if(q){f.b=q.b;f.yaw=q.yaw;}plant(f,f.b[0],f.b[2],f.yaw);}
   f.y*=Math.exp(-45*dt);f.yaw=lean(f,wrap(f.wy-yaw));f.wy=yaw+f.yaw;f.r+=(Math.max(0,footPath(p,g).r)-f.r)*(1-Math.exp(-50*dt));f.b=rest(f,f.r);return;}
  f.b=q.b;f.b[1]+=.046*smooth(g.d,g.d+.14,p)*(1-smooth(.972,1,p))+.16*f.far*q.k*smooth(0,.12,(p-f.from+1)%1);if(f.low){const u=((p-f.from+1)%1)/((1-f.from+1)%1||1);f.b[1]+=f.low*smooth(0,.22,u)*(1-smooth(.5,1,u));}f.r=q.q.r+(f.p0-q.o.r)*q.k;f.b[1]=Math.max(above(f.r)+(rig.lift?.014:0),f.b[1]);f.y=f.b[1]-above(f.r);f.yaw=q.yaw;}
 // 들어서 옮기기: 뗀 세계 자리에서 디딜 자리까지, 0→1 진행 u, 높이 h. 들린 다음에 나아가고 다 간 다음에 내려딛는다 → 장화 바닥(가장 낮은 곳)이 땅을 끌지 않는다
 function carry(f,to,u,h,heel){f.land=[...toWorld(to[0],to[1]),yaw+to[2]*D];f.left=(1-u)*(f.dur||0);const e=flow((u-.06)/.86,.25,.22),o=toModel(f.o),m=Math.max(0,1-u/.9),n=f.v0?u*m*m*(f.dur||0):0/* 가던 힘은 내려딛기 전에 다 쓴다 */,v=n?dirModel(f.v0[0],f.v0[2]):ZERO,y0=lean(f,wrap(f.oy-yaw));f.oy=yaw+y0;f.r=f.p0*(1-smooth(0,.6,u))+20*D*Math.sin(2*PI*u)*Math.min(1,h/.06)+(heel?heel*D*smooth(.35,1,u):0)/* 발끝으로 딛을 발은 뜬 동안 미리 세운다: 딛고 나서 세우면 무릎이 한 장면에 9cm 내려앉았다 */;f.y=Math.max(0,Math.max(0,f.r0[1]-above(f.p0))*(1-smooth(0,.8,u))+h*smooth(0,.42,u)*(1-Math.pow(clamp((u-.6)/.4,0,1),2.2))+(n?Math.max(f.v0[1],-3.2*Math.max(0,f.r0[1]-above(f.p0))/(f.dur||1))*n:0));f.b=[mix(o[0],to[0],e)+v[0]*n,f.y+above(f.r),mix(o[1],to[1],e)+v[1]*n];f.yaw=y0+wrap(to[2]*D-y0)*e;}
 function hold(f,dt,heel){f.y*=Math.exp(-45*dt);f.yaw=lean(f,wrap(f.wy-yaw));f.wy=yaw+f.yaw;f.r+=((heel||0)-f.r)*(1-Math.exp(-(heel?60:22)*dt));f.b=rest(f,f.r);}
 // 버티는 자세(막기, wide): 두 발을 앞뒤로 더 벌린 자리를 겨누되 한 뼘(17cm) 안에서는 디딘 대로 둔다 → 베고 난 넓은 발로 그대로 버티고, 서서 막을 때도 발을 구르지 않는다. 앞발도 바꾸지 않는다
 const BRACED=[.085,1.45,.17],footing=(k,wide)=>{const g=guard(k,lead);return wide?[g[0],BRACED[0]+(g[1]-BRACED[0])*BRACED[1],g[2]]:g;};
 function standFeet(dt,wide){const slack=wide?BRACED[2]:.09,other=k=>feet[k==='L'?'R':'L'];if(brace&&(brace.t-=dt)<=0)brace=null;
  if(since>HALT.rest)stride=0;
  if(!wide&&lead==='L'&&since>(after?.24:1.1)&&feet.L.m==='plant'&&feet.R.m==='plant'){lead='R';shuffle=true;}
  for(const f of F()){const g=footing(f.k,wide),near=ahead(f.m==='step'?f.dur*(1-f.u)+.15:.35),hard=!!brace&&brace.k===f.k,b=hard?dirModel(brace.w[0],brace.w[1]):[0,0],to=[g[0]+near[0]+b[0],g[1]+near[1]+b[1]+(f.k===lead?stride:0),g[2]];
   // 베기가 끝나도록 못 디딘 발은 딛던 자리에 마저 디딘다
   if(f.m==='hop'){f.u=Math.min(1,f.u+dt/f.dur);const m=toModel(f.end),q=[m[0],m[1],wrap(f.end[2]-yaw)/D];carry(f,q,f.u,f.h);if(f.u>=1)plant(f,q[0],q[1],q[2]*D);continue;}
   if(f.m!=='plant'&&f.m!=='step'){air(f);f.m='step';f.u=0;f.dur=Math.max(.15,Math.hypot(f.b[0]-to[0],f.b[2]-to[1])/FOOT);f.h=Math.max(.02,.05-f.b[1]*.3);f.to=null;}
   if(f.m==='step'){f.u=Math.min(1,f.u+dt/f.dur);const w=toWorld(to[0],to[1]),k=1-Math.exp(-22*dt);f.to=f.to?[mix(f.to[0],w[0],k),mix(f.to[1],w[1],k)]:w;const m=toModel(f.to),q=[m[0],m[1],to[2]];carry(f,q,f.u,f.h);if(f.u>=1)plant(f,q[0],q[1],q[2]*D);continue;}
   hold(f,dt);if(after&&since<.24||stride||braked&&f.k!==lead&&since<1.1&&!hard&&!f.away)continue;/* 멈춘 뒤에는 앞발만 한 번 물리고, 뒷발은 가만히 서 있다가 나중에 고친다(맞아서 물러서는 발과 되돌아오는 발은 바로) */const e=Math.hypot(f.b[0]-to[0],f.b[2]-to[1]);if(hard)f.away=true;else if(e<=slack)f.away=false;const y=Math.abs(wrap(f.yaw-to[2]*D)),o=other(f.k),og=footing(o.k,wide),oe=o.m==='plant'?Math.hypot(o.b[0]-og[0]-near[0],o.b[2]-og[1]-near[1]):0;
   if((e>slack||y>32*D)&&o.m==='plant'&&(braked&&since<1.1||e+y*.2>=oe-1e-6)){air(f);f.m='step';f.to=null;f.u=0;f.dur=hard?.17:clamp(.15+.22*e,.16,.3)*(since>1?1.35:1);f.h=Math.min(.06,.03+.1*e);}}}
 // 옮기는 발의 평균 빠르기 한도(m/초). 베는 도중에 달리기를 멈추면 디딜 때가 이미 지났을 수 있다 → 순간이동하지 않고 이 빠르기로 마저 디딘다.
 const FOOT=6,SWING=7;// SWING = 날아가던 발이 새 걸음으로 이어 받는 빠르기 한도
 // 베기 발: 몸이 아직 도는 중이면 다 돌았을 때의 자리(aim)에 디딘다
 //  쳐드는 사이 벨 상대가 바뀌면 디딜 자리도 몸 둘레로 휙 옮겨 가 뜬 발이 한 장면에 30cm 튀었다 → 몸에서 본 디딜 자리는 초당 AIMED 까지만 옮기고, 못 옮긴 만큼 늦게 딛는다
 const AIMED=[8,900*D,12];// [m/초, 발끝 각/초, 달리기 첫걸음의 m/초]
 function retarget(f,to,ta,dt,top){const w=toWorld(to[0],to[1]),g=[w[0]-root[0],w[1]-root[1],yaw+to[2]*D],o=f.goal;if(o&&dt>0){const d=Math.hypot(g[0]-o[0],g[1]-o[1]),y=wrap(g[2]-o[2]),m=(top||AIMED[0])*dt,a=AIMED[1]*dt;if(d>m){const left=Math.max((d-m)/AIMED[0],(1-f.u)*f.dur);if(ta!==null&&f.u<1){f.dur=left/(1-f.u);f.t0=ta-f.u*f.dur;}g[0]=o[0]+(g[0]-o[0])*m/d;g[1]=o[1]+(g[1]-o[1])*m/d;}if(Math.abs(y)>a)g[2]=yaw+lean(f,wrap(o[2]+Math.sign(y)*a-yaw));/* 발끝은 몸이 도는 만큼은 끌려간다: 뒤에 남으면 무릎이 반대로 넘어간다 */}
  f.goal=g;const b=toModel([g[0]+root[0],g[1]+root[1]]);return [b[0],b[1],wrap(g[2]-yaw)/D];}
 function cutFeet(a,dt){const q=MOVES[a.move]||MOVES.down,da=clamp(wrap(aim-yaw),-60*D,60*D);for(const f of F()){const front=f.k===q.lead,win=f.win||(f.win=front?(cut.change?(cut.far?PASS:STEP):cut.far?LUNGE:STAMP):cut.far?GATHER:BACK),ta=a.tau,g=q[f.k],xz=rot(g[0],g[1]-(cut.far&&!front?TRAIL:0),da),go=ahead(Math.max(.03,.25-ta)),to=[xz[0]+go[0],xz[1]+go[1],g[2]+da/D];
   if(!f.go&&f.m==='plant'&&ta>=win[0]&&ta<win[1]&&(front||Math.hypot(f.b[0]-to[0],f.b[2]-to[1])>.06||Math.abs(wrap(f.yaw-to[2]*D))>20*D)||f.m!=='plant'&&f.m!=='hop'){air(f);f.m='hop';f.go=true;f.t0=ta-dt;f.dur=Math.max(.11,win[1]-f.t0,Math.hypot(f.b[0]-to[0],f.b[2]-to[1])/FOOT);f.h=front?(cut.change?.10:.13):.055;}
   if(f.m==='hop'){f.u=clamp((ta-f.t0)/f.dur,0,1);const at=retarget(f,to,ta,dt);f.end=[...toWorld(at[0],at[1]),yaw+at[2]*D];carry(f,at,f.u,f.h);if(f.u>=1)plant(f,at[0],at[1],at[2]*D);continue;}
   hold(f,dt,front||ta<.14?0:26*D*smooth(.16,.25,ta));}}
 const TWIST=[58*D,30*D];// 디딘 발이 몸에 대해 [바깥, 안]으로 틀어질 수 있는 각
 function actFeet(act,dt,fell,prone){const yawAt=act.yawAt||(()=>0),y0=yawAt(act.tau),base=k=>act.base?act.base[k]:guard(k,'R');for(const f of F()){
   let e=null;for(const x of act.feet||[])if(x.k===f.k&&act.tau>=x.t0)e=x;if(e===f.did)e=null;/* 가장 늦게 시작한 걸음만: 앞 걸음으로 되돌아가지 않는다 */let soon=false;if(fell&&!e&&f.m!=='plant'&&f.m!=='hop'&&f.y>.04/* 땅에 거의 닿은 발은 그대로 내려놓는다 */&&F().some(o=>o!==f&&o.m==='plant')){e=(act.feet||[]).find(x=>x.k===f.k&&x.t0>act.tau&&x.t0-act.tau<.3)||null;soon=!!e;}/* 베다가 뜬 발로 쓰러지면 기본 자리에 급히 내렸다가 다시 떼지 않고, 쓰러지며 디딜 자리로 곧장 간다 */
   if(!e&&f.m!=='plant'&&f.m!=='hop'){const g=base(f.k);e=f.loose||(f.loose={k:f.k,t0:act.tau-dt,t1:act.tau+(g[4]||.1),x:g[0],z:g[1],yaw:g[2],h:.04,heel:g[3]});}
   if(e&&f.go!==e){f.top=f.m==='plant'?0:f.y;air(f);f.m='hop';f.go=e;f.did=e;f.t0=soon?act.tau-dt:Math.max(e.t0,act.tau-dt);}
   if(f.m==='hop'){const x=f.go===true||!f.go?null:f.go;if(!x){f.u=Math.min(1,f.u+dt/f.dur);const m=toModel(f.end),q=[m[0],m[1],wrap(f.end[2]-yaw)/D];carry(f,q,f.u,f.h);if(f.u>=1)plant(f,q[0],q[1],q[2]*D);continue;}
    let to,end=x.t1;const o=toModel(f.o);for(let i=0;i<3;i++){const turn=yawAt(end)-y0,xz=rot(x.x,x.z,turn),go=ahead(Math.max(.03,end-act.tau));to=[xz[0]+go[0],xz[1]+go[1],x.yaw+turn/D+(x.lead?clamp((yawAt(end+.12)-yawAt(end))/D*x.lead,-50,50):0)/* 디딘 뒤에도 몸이 더 돌면 발끝이 먼저 가 있다 */];f.dur=Math.max(x.min||(fell&&f.top>.12?.17:x.t1-f.t0<.07&&!fell?.14/* 달리다 기술 도중에 멈춰 이미 지난 걸음을 뒤늦게 따라잡을 때 */:.07)/* 뛰어오른 채 쓰러지면(R4149) 높이 뜬 발은 한 장면에 내려꽂히지 않고 떨어진다 */,x.t1-f.t0,Math.hypot(o[0]-to[0],o[1]-to[1])/(x.v||FOOT+3));end=f.t0+f.dur;}/* 정한 때보다 늦게 닿는 걸음은 정말 닿을 때의 몸 방향에 맞춘다(아니면 디딘 뒤에도 몸을 따라 끌린다) */f.h=x.h??.07;f.u=clamp((act.tau-f.t0)/f.dur,0,1);f.end=[...toWorld(to[0],to[1]),yaw+to[2]*D];carry(f,to,f.u,f.h,prone&&x.heel);
   if(act.yawAt&&x!==f.loose){const e=flow((f.u-.06)/.86,.25,.22),l=smooth(.5,.92,f.u),k=smooth(0,.3,f.u)*(1-l);f.b[0]=mix(f.b[0],mix(f.r0[0],x.x,e),k);f.b[2]=mix(f.b[2],mix(f.r0[2],x.z,e),k);f.yaw=mix(f.y0+wrap(x.yaw*D-f.y0)*e,to[2]*D,l);}/* 도는 몸에서는 뜬 발이 골반에 매달려 함께 돌다가(세계에서 곧게 가면 디딘 다리를 가로지른다) 디딜 자리에 멎는다 */
   if(f.u>=1){plant(f,to[0],to[1],to[2]*D);f.go=null;f.loose=null;f.lift=x.heel||0;}continue;}
   const r=wrap(f.wy-yaw)*f.s,m=r>TWIST[0]?TWIST[0]:r<-TWIST[1]?-TWIST[1]:r;if(m!==r)f.wy=yaw+m*f.s;hold(f,dt,(f.lift||0)*D);}}
 // 뒤꿈치를 얼마나 들어야 다리가 닿나(코끝은 그대로). 몸 앞에 있는 발은 들어도 안 가까워지므로 그대로 둔다
 const LONG=()=>(rig.th+rig.sh)*.985,span=(f,hip,r)=>len(sub(ankleOf(rest(f,r),f.yaw,r,f.s),hip));
 function heel(f,hip,max){const L=LONG();if(span(f,hip,f.r)<=L)return f.r;let a=f.r,b=Math.max(f.r,max);for(let i=0;i<16;i++){const x=a+(b-a)/3,y=b-(b-a)/3;if(span(f,hip,x)<span(f,hip,y))b=y;else a=x;}const top=(a+b)/2;if(span(f,hip,top)>L)return top;let lo=f.r,hi=top;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(span(f,hip,m)>L)lo=m;else hi=m;}return hi;}
 // 그래도 안 닿으면 골반이 디딘 발 쪽으로 끌려간다
 //  곧 디딜 발(SOON 안)도 미리 셈한다: 디딜 때 몸이 와 있을 자리에서 재어, 모자란 만큼 디디기 전부터 조금씩 낮춘다. 닿은 뒤에야 당기면 골반이 한 장면에 8cm 튄다(달리다 멈춰 바로 벨 때)
 const SOON=.07;
 function settle(pel,qp){const p=pel.slice(),L=LONG(),Q=[];for(const f of F()){if(f.m==='plant')Q.push({f,w:1,z:f.b[2]});else if((f.m==='hop'||f.m==='step')&&f.land&&f.left<SOON){const go=ahead(f.left),m=toModel(f.land),b=[m[0]-go[0],0,m[1]-go[1]],ya=wrap(f.land[2]-yaw),q=noseOf(b,ya,0);Q.push({f:{s:f.s,k:f.k,yaw:ya,y:0,r:0,w:toWorld(q[0],q[2])},w:smooth(0,1,1-f.left/SOON),z:b[2]});}}
  for(let n=0;n<4;n++)for(const q of Q){const f=q.f,hip=add(p,qv(qp,rig['hip'+f.k])),r=heel(f,hip,mix(55*D,12*D,smooth(-.06,.16,q.z-p[2]))),d=sub(ankleOf(rest(f,r),f.yaw,r,f.s),hip),l=len(d);if(!n)q.far=Math.max(0,l-L);const e=l-L-(1-q.w)*q.far;if(e>0)for(let i=0;i<3;i++)p[i]+=d[i]/l*e;}return p;}
 // 다리가 짧아 끌려 내려간 골반은 그 발을 떼는 순간 툭 솟지 않고 천천히 올라온다
 function sink(want,held,dt){const c=sub(held,want),e=Math.exp(-22*dt);sag=c.map((v,i)=>v*sag[i]>=0&&Math.abs(v)>=Math.abs(sag[i])?v:v+(sag[i]-v)*e);return add(want,sag);}
 // 차이 = 지금까지 그리던 자세(빠르기 포함) − 새 목표
 // 칼(w)만은 손목의 값으로 잇는다(비틀기 tw, 굽힘 b, 주먹 안에서 돌기 s) — 양쪽 자세의 손목이 사람 범위 안이면 이어지는 동안에도 범위 안이다. 손목이 없는 예전 몸은 아래팔에서 본 각으로
 const seen=(o,k)=>k==='w'?qm(qi(o.fr),o.w):o[k],HOLD=qto([0,1,0],HOLE.ax),fistQ=(fr,tw)=>qm(qe(mul(qv(fr,rig.fist.arm),tw)),qm(fr,rig.fist.q));
 const wristOf=(fr,w,tw)=>{const h=fistQ(fr,tw),b=ql(qto(qv(h,HOLE.ax),qv(w,[0,1,0]))),S=qm(qm(qi(qm(qe(b),h)),w),qi(HOLD));return {tw,b:qv(qi(h),b),s:wrap(2*Math.atan2(dot(S,HOLE.ax),S[3]))};};
 const bladeOf=(fr,o)=>{const h=fistQ(fr,o.tw);return qm(qe(qv(h,o.b)),qm(h,qm(qe(mul(HOLE.ax,o.s)),HOLD)));};
 // 사람 손목의 한도에 부드럽게 눌리기: 비틂 42도부터 48도까지, 굽힘 40도부터 48도까지 점점 덜 간다
 const press=(v,a,b)=>{const m=Math.abs(v);return m<=a?v:Math.sign(v)*(a+b*Math.tanh((m-a)/b));},spare=(o,k,et,eb)=>{const n=len(o.b);return {tw:mix(o.tw,press(o.tw,42*D+et,6*D),k),b:n>1e-6?mul(o.b,mix(1,press(n,40*D+eb,8*D)/n,k)):o.b,s:o.s};};
 // 무릎 관절이 y 아래로 내려가면 엉덩이~발목 축으로 닿을 만큼만 돌려 땅 위에 둔다
 const SPLAY=.45;function kneel(q,a,y,f){if(!(q.e[1]<y)){f.kside=0;return q;}const d=unit(sub(q.h,a)),v=sub(q.e,a),c=add(a,mul(d,dot(v,d))),p=sub(q.e,c),s=cross(d,p),a0=Math.atan2(s[1],p[1]),b=Math.acos(clamp((y-c[1])/(Math.hypot(p[1],s[1])||1e-6),-1,1)),t1=wrap(a0+b),t2=wrap(a0-b),r=qe(mul(d,(f.kside||=Math.abs(t1)<Math.abs(t2)?1:-1)>0?t1:t2));/* 한번 기운 쪽을 지킨다 */return {...q,e:add(c,qv(r,p)),n:qv(r,q.n)};}
 function carryOver(keys,target,w){const h=prev&&!held&&!landed?1/Math.max(1e-3,last.t-prev.t):0;/* 타격 멈춤(held) 끝에서 시작하는 이음은 빠르기 0: 장면이 드문드문하면 멈추기 전의 휘두름이 빠르기로 잡혀 칼날이 튕겨 나갔다. 타격 순간이 두 장면 사이에 끼어 멈춘 장면 없이 지나간 때(landed)도 같다 */for(const k of keys){const o=I[k];W[k]=w;if(!(last.t<t)){o.x=[0,0,0];o.v=[0,0,0];if(k==='w')bend.x=bend.v=[0,0,0];continue;}/* 시각이 멈춘 채 고른 자세(점검·사진용)는 이음 없이 바로 그 자세 */if(k==='pel'){o.x=sub(last.pel,target.pel);o.v=prev?mul(sub(last.pel,prev.pel),h):[0,0,0];continue;}
   if(k==='w'&&rig.fist){const l=last.wr,t=target.wr,p=prev&&prev.wr||l;o.x=[l.tw-t.tw,wrap(l.s-t.s),0];o.v=[clamp((l.tw-p.tw)*h,-22,22),clamp(wrap(l.s-p.s)*h,-22,22),0];bend.x=sub(l.b,t.b);bend.v=mul(sub(l.b,p.b),h).map(x=>clamp(x,-22,22));continue;}
   const i=letgo?LEFT.indexOf(k):-1,l=i<0?seen(last,k):last.sl[i],p=prev&&(i<0?seen(prev,k):prev.sl&&prev.sl[i]);o.x=ql(qm(l,qi(seen(target,k))));o.v=p?ql(qm(l,qi(p))).map(x=>clamp(x*h,-22,22)):[0,0,0];}}
 // 주먹이 칼자루를 쥔다: 아래팔이 제 축으로 돌아(비틀기 tw) 주먹 구멍을 칼자루 쪽으로 향하게 하고, 남은 각은 손목이 굽는다. fr 아래팔, ax 칼자루 축
 //  칼자루가 아래팔과 한 줄에 가까우면 비틀 각이 정해지지 않는다 → 바로 앞 장면의 각(roll)을 지킨다. 한도를 넘어 반대로 도는 편이 가까워도 갑자기 넘어가지 않는다
 function rolled(fr,ax,dt){const m=WRIST.twist,fd=qv(fr,rig.fist.arm),a0=qv(qm(fr,rig.fist.q),HOLE.ax),flat=v=>sub(v,mul(fd,dot(v,fd))),p=flat(a0),q=flat(ax),raw=Math.atan2(dot(cross(p,q),fd),dot(p,q)),sure=smooth(.1,.4,len(q));
  if(roll===null)return clamp(raw*sure*(1-smooth(130*D,178*D,Math.abs(raw))),-m,m);const pick=r=>{const c=clamp(r,-m,m);return [c,Math.abs(r-c)+.35*Math.abs(c-roll)];},a=pick(raw),b=pick(raw>0?raw-2*PI:raw+2*PI);
  const d=((a[1]<=b[1]?a:b)[0]-roll)*sure,m1=WRIST.rate*dt;if(ease===null)return roll+clamp(d,-m1,m1);
  const e=clamp(d,-WRIST.rate*ease,WRIST.rate*ease),over=Math.max(0,Math.abs(d-e)-WRIST.keep);/* 타격을 넘는 장면: 남은 시간만큼만 돌고, 그래도 많이 어긋나면 어긋남이 keep 이 될 때까지만 더 */return roll+clamp(e+Math.sign(d-e)*over,-m1,m1);}
 function grasp(fr,ax,tw){const fd=qv(fr,rig.fist.arm),h=qm(qe(mul(fd,tw)),qm(fr,rig.fist.q)),b=ql(qto(qv(h,HOLE.ax),ax)),n=len(b);return {fr:qm(qe(mul(fd,tw*WRIST.share)),fr),hr:qm(qe(mul(b,n>1e-6?1-WRIST.slack*smooth(38*D,72*D,n)/n:1)),h)};}
 // 칼 든 팔: 칼자루가 at(어깨에서 본 자리)에 오게 푼다. 손목이 있는 새 몸은 주먹이 칼자루를 쥔 채로 손목 자리를 되짚는다(비틀기와 팔이 서로 물려 있어 반씩 다가간다)
 const armTo=(at,l,pole)=>{const r=reach(ZERO,at,rig.ur,l,pole,GIVE),fd=unit(sub(r.h,r.e));return {e:r.e,h:r.h,fd,ar:hinge(rig.bind.ar,r.n,unit(r.e)),fr:hinge(rig.bind.fr,r.n,fd)};};
 function swordArm(at,w,pole,dt){let o=armTo(at,rig.gr,pole);if(!rig.fist)return o;const ax=qv(w,[0,1,0]),to=tw=>{o=armTo(sub(at,qv(grasp(o.fr,ax,tw).hr,HOLE.at)),rig.fist.l,pole);};
  let tw=rolled(o.fr,ax,dt);for(let i=0;i<2;i++){to(tw);tw=mix(tw,rolled(o.fr,ax,dt),.5);}to(tw);to(tw);return {...o,tw};}
 // 손목을 굽혀 손바닥 빈 자리의 축을 쥐는 것의 축에 맞춘다(CLASP 까지). on = 쥔 몫
 const clasp=(fl,ax,on)=>{const h=qm(fl,rig.palm),b=ql(qto(qv(h,rig.palmAt.ax),ax)),n=len(b);return n>1e-6?qm(qe(mul(b,Math.min(n,CLASP)/n*on)),h):h;};
 // 팔·칼의 목표 회전: 오른손은 어깨에서 본 칼자루 자리, 왼손은 칼집 입구(골반에 붙음)나 어깨에서 본 자리
 function arms(T,pel,qp,qc,clear,dt){let w=blade(T.free&&clear?clear(T.dir,armTo(T.at,rig.gr,T.pole).fd,T.free==='soft'):T.dir,T.spine),at=T.at;if(T.stow>0){const [g,q]=stowed(pel,qp,add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),T.out),k=T.stow;w=qn(qm(qe(mul(ql(qm(q,qi(w))),k)),w));at=mul(slerpV(unit(at),unit(g),k),mix(len(at),len(g),k));}
  if(T.plant>0)at=lerp(at,sub(T.fix,add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR))),T.plant);/* 땅에 짚은 칼: 몸이 움직여도 칼자루는 제자리 */const o=swordArm(at,w,T.pole,dt),R={ar:o.ar,fr:o.fr,w};if(rig.fist){roll=o.tw;R.wr=wristOf(R.fr,w,roll);}
  const sh=add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shL)),on=T.grab,free=add(sh,T.hand),put=at=>{const l=reach(sh,on>0?lerp(free,at,on):free,rig.ua,rig.fa,T.poleL,.03);R.al=hinge(rig.bind.al,l.n,unit(sub(l.e,sh)));R.fl=hinge(rig.bind.fl,l.n,unit(sub(l.h,l.e)));};
  put(add(pel,qv(qp,rig.sheath)));
  // 손바닥 빈 자리가 칼집(두 손으로 쥘 때는 칼자루)에 오도록 손목 자리를 되짚는다(손의 방향이 아래팔을 따라가 서로 물려 있어 몇 번 다가간다)
  if(on>0&&rig.scab){const at=add(pel,qv(qp,rig.scab.at)),ax=qv(qp,rig.scab.ax);for(let i=0;i<4;i++)put(sub(at,qv(clasp(R.fl,ax,1),rig.palmAt.at)));}
  return R;}
 // 겨눔 G 와 다음 베기의 움츠림 N 사이 k 만큼의 팔. 칼날 방향을 곧장 섞으면 아래팔과 한 줄이 되는 자리를 지나며 손목이 90도 넘게 꺾였다 → 팔을 따로 풀어 관절 각(손목의 비틀기·굽힘·주먹 안에서 돌기)으로 섞는다. 두 자세가 사람 범위 안이면 사이도 범위 안이다
let rollG=null,rollN=null;
function armsOf(T,pel,qp,qc,clear,dt){if(!T.both||!rig.fist||T.stow>0||T.plant>0){rollG=rollN=null;return arms(T,pel,qp,qc,clear,dt);}
 const [G,N,k]=T.both;roll=rollG;const a=arms(G,pel,qp,qc,clear,dt);rollG=roll;roll=rollN;const b=arms({...N,stow:0,plant:0,free:N.free&&'soft'/* 화면 축에 바싹 붙은 움츠림은 덜 비켜 둔다: 몸이 돌아서며 축이 칼날을 훑고 지나가면 비키는 쪽이 뒤집혀, 칼날이 아래팔 앞으로 반 바퀴 돌고 손목이 105도까지 꺾였다. 모자란 만큼은 마지막에 open 이 이어서 비킨다 */},pel,qp,qc,clear,dt);rollN=roll;
 const m=(p,q)=>qn(qm(qe(mul(ql(qm(q,qi(p))),k)),p)),R={ar:m(a.ar,b.ar),fr:m(a.fr,b.fr),al:m(a.al,b.al),fl:m(a.fl,b.fl),wr:{tw:mix(a.wr.tw,b.wr.tw,k),b:lerp(a.wr.b,b.wr.b,k),s:a.wr.s+wrap(b.wr.s-a.wr.s)*k}};R.w=qn(bladeOf(R.fr,R.wr));roll=R.wr.tw;return R;}
// 왼아래팔이 제 축으로 돌아 손바닥을 칼자루 쪽으로 돌리고, 남은 각은 손목이 굽는다(CLASP 까지). 반 바퀴 근처에서는 앞 장면에서 돌던 쪽(wrung)을 지킨다
 function wring(fl,ax,set){const fd=qv(fl,rig.palmArm),r=qm(fl,rig.palm),a0=qv(r,rig.palmAt.ax),flat=v=>sub(v,mul(fd,dot(v,fd))),p=flat(a0),q=flat(ax),raw=Math.atan2(dot(cross(p,q),fd),dot(p,q)),near=x=>{const c=clamp(x,-WRING,WRING);return [c,Math.abs(x-c)+(wrung===null?0:.35*Math.abs(c-wrung))];},a=near(raw),b=near(raw>0?raw-2*PI:raw+2*PI),
   tw=set===undefined?(a[1]<=b[1]?a:b)[0]*smooth(.05,.3,len(q)):set,h=qm(qe(mul(fd,tw)),r),z=ql(qto(qv(h,rig.palmAt.ax),ax)),n=len(z);return {tw,raw,n,h:n>1e-6?qm(qe(mul(z,Math.min(n,CLASP)/n)),h):h};}
 // 두 손으로 쥐기: 다 정해진 칼자루(오른주먹에서 PAIR 아래)에 왼손을 k 만큼 옮겨 쥔다. 왼팔꿈치는 그 베기의 팔 길에 적힌 쪽(pairL, 가슴 기준) — 머리 위로 쳐들 때 뒤에 두면 어깨가 반 바퀴 돌아 천이 졸아든다
 // 칼자루 끝(-PAIR)과 칼등(막기 .46) 사이를 옮겨 쥐는 왼손: 첫 장면에 40%를 가 버리던 것(17cm)을 천천히 떼어 옮기고, 오른손과 코등이는 어깨 쪽으로 비켜 지나간다
 const SLIDE=26,ROUND=.06;
 function pairUp(R,sh,grip,k,on){const y=qv(R.w,[0,1,0]),out=ROUND*smooth(-PAIR,-PAIR+.07,on)*(1-smooth(.2,.36,on)),rim=sub(sh,grip),at=add(add(grip,mul(y,on)),out>0?mul(unit(sub(rim,mul(y,dot(rim,y)))),out):ZERO);const pole=pairL?qv(R.qc,pairL.pole):POLE_L,set=pairL?pairL.tw:undefined;let al=R.al,fl=R.fl;for(let i=0;i<8;i++){const l=reach(sh,sub(at,qv(wring(fl,y,set).h,rig.palmAt.at)),rig.ua,rig.fa,pole,.03);al=hinge(rig.bind.al,l.n,unit(sub(l.e,sh)));fl=hinge(rig.bind.fl,l.n,unit(sub(l.h,l.e)));}
  wrung=wring(fl,y,set).tw;if(k>.999){R.al=al;R.fl=fl;return;}
  // 다가가는 동안: 관절을 바로 섞으면 두 자세가 반 바퀴 넘게 벌어지는 순간 팔이 반대로 휙 넘어간다(베다가 막을 때 왼손이 한 장면에 44cm). 손이 갈 길을 정하고 팔은 그 손을 따라 푼다. 놓인 팔이 제 축으로 돌아 있던 몫은 쥐어 갈수록 푼다
  const A=[rig.bind.al,rig.bind.fl],aim2=(q,b)=>qv(qm(q,qi(b.q)),b.d),pose=(p,q)=>{const e=mul(aim2(p,A[0]),rig.ua),h=add(e,mul(aim2(q,A[1]),rig.fa)),x=unit(h);return {h,o:unit(sub(e,mul(x,dot(e,x))),pole)};},arm=(h,o)=>{const l=reach(ZERO,h,rig.ua,rig.fa,o,.004+.026*k);return [hinge(A[0],l.n,unit(l.e)),hinge(A[1],l.n,unit(sub(l.h,l.e)))];},a=pose(R.al,R.fl),b=pose(al,fl),free=arm(a.h,a.o),m=arm(lerp(a.h,b.h,k),slerpV(a.o,unit(pole),k));
  [R.al,R.fl]=[R.al,R.fl].map((q,i)=>{const own=dot(ql(qm(q,qi(free[i]))),aim2(free[i],A[i]));return qn(qm(qe(mul(aim2(m[i],A[i]),own*(1-k))),m[i]));});}
 // ── 칼날이 늘 보이게 ── 이음·기울기가 다 얹힌 마지막 칼날에 건다(목표 자세에만 걸면 지나가는 길에서 보는 축을 가로지른다). C = [축, 최소 각] 들
 const arc=(a,b)=>Math.acos(clamp(dot(a,b),-1,1)),apart=(v,a,m)=>{let p=sub(v,mul(a,dot(v,a)));if(len(p)<1e-4)p=cross(a,Math.abs(a[1])<.9?[0,1,0]:[1,0,0]);return add(mul(a,Math.cos(m)),mul(unit(p),Math.sin(m)));},fits=(v,C)=>C.every(([a,m])=>dot(v,a)<=Math.cos(m)+1e-5);
 // 원뿔 밖에서 v 에 가장 가까운 방향: 원뿔 하나의 가장자리로 밀어낸 자리나 두 가장자리가 만나는 자리 가운데 하나다. toward 가 있으면 비슷하게 가까운 둘 가운데 그쪽을 고른다
 function edges(v,C){const Q=C.map(([a,m])=>apart(v,a,m));for(let i=0;i<C.length;i++)for(let j=0;j<i;j++){const [a,m]=C[i],[b,n]=C[j],q=dot(a,b),w=1-q*q;if(w<1e-6)continue;const x=(Math.cos(m)-Math.cos(n)*q)/w,y=(Math.cos(n)-Math.cos(m)*q)/w,z=(1-x*x-y*y-2*x*y*q)/w;if(z<0)continue;
   const p=add(mul(a,x),mul(b,y)),c=mul(cross(a,b),Math.sqrt(z));Q.push(unit(add(p,c)),unit(sub(p,c)));}return Q.filter(q=>fits(q,C));}
 function solve(v,C,toward){if(fits(v,C))return v;let best=v,cost=99;for(const q of edges(v,C)){const k=arc(v,q)+(toward?.5*arc(q,toward):0);if(k<cost){cost=k;best=q;}}return best;}
 // 앞 장면 칼날에서 목표까지 구면 위를 max 까지 걷는다. 곧장 가다가 원뿔에 닿으면 벽을 한 손으로 짚듯 가장자리를 따라 돌아 넘어간다. side = 도는 쪽(+1, −1, 0 = 가까운 쪽을 고름), way = 돌아간 쪽(0 = 안 닿음), d = 걸은 길이, stuck = 틈이 막혀 그쪽으로는 못 간다
 function walk(from,to,C,max,side){let v=solve(from,C,to),d=0,way=0;for(let n=0;n<150&&max-d>1e-4;n++){const g=arc(v,to);if(g<.002)return {v:to,way,d};const st=Math.min(3*D,max-d,g),w=slerpV(v,to,st/g);let k=C.findIndex(([a,m])=>dot(w,a)>Math.cos(m)+1e-5);if(k<0){v=w;d+=st;continue;}
   if(!side){const p=walk(v,to,C,9,1),q=walk(v,to,C,9,-1);if(p.stuck&&q.stuck)return {v,way:0,d,stuck:true};side=q.stuck||!p.stuck&&p.d<=q.d?1:-1;}way=side;
   let u=null;for(let i=0;i<C.length+1;i++){const [a,m]=C[k],t=unit(cross(a,v));u=apart(add(mul(v,Math.cos(st)),mul(t,side*Math.sin(st))),a,m);const j=C.findIndex(([b,q],i2)=>i2!==k&&dot(u,b)>Math.cos(q)+1e-5);if(j<0)break;k=j;}
   u=solve(u,C);const m=arc(u,v);if(m<1e-4||m>2*st+.002)return {v,way:0,d,stuck:true};v=u;d+=st;}return {v,way,d,stuck:max>8};}
 // 자세 사이를 잇는 동안 칼끝이 땅을 스칠 것 같으면 손목을 꺾어 피하지 않고 팔째 든다: 어깨를 축으로 팔과 칼을 함께 돌린다 → 손목 각은 그대로다
 function hoist(R,sh,tw,on,dt){const e=add(sh,mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur)),h=grasp(R.fr,qv(R.w,[0,1,0]),tw),p=sub(add(add(add(e,mul(qv(R.fr,rig.fist.arm),rig.fist.l)),qv(h.hr,HOLE.at)),mul(qv(R.w,TIPWAY),VIEW.len)),sh),flat=Math.hypot(p[0],p[2]),r=len(p),low=(VIEW.tip-sh[1]-p[1])/HOIST.soft;
  const to=on&&flat>.05&&low>-6?Math.min(HOIST.max,Math.asin(Math.min(1,(p[1]+HOIST.soft*Math.log(1+Math.exp(low)))/r))-Math.asin(p[1]/r)):0;hoisted=dt>0?hoisted+clamp(to-hoisted,-HOIST.rate*dt,HOIST.rate*dt):to;if(hoisted<1e-4)return;
  const q=qe([-p[2]/flat*hoisted,0,p[0]/flat*hoisted]);for(const k of ['ar','fr','w'])R[k]=qn(qm(q,R[k]));}
 //  빠르게 베는 70ms 동안만 풀어 준다(R1347 과 같은 규칙 — 사용자 결정 11-27). 타격 순간에는 다시 벌어져 있다
 function open(R,a,c,dt,sh,tw,goal,after){const v=qv(R.w,TIPWAY),e=add(sh,mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur)),h=rig.fist?grasp(R.fr,qv(R.w,[0,1,0]),tw):null,fd=h?qv(h.fr,HOLE.arm):qv(qm(R.fr,qi(rig.bind.fr.q)),rig.bind.fr.d),g=h?add(add(e,mul(qv(R.fr,rig.fist.arm),rig.fist.l)),qv(h.hr,HOLE.at)):add(e,mul(fd,rig.gr));
  const C=[[fd,VIEW.arm*wide]],y=(g[1]-VIEW.tip)/VIEW.len;if(c)C.push([c,VIEW.cam*wide*(1-whirl)],[mul(c,-1),VIEW.cam*wide*(1-whirl)]);if(y<1)C.push([[0,-1,0],Math.acos(clamp(y,-1,1))]);
  const s=!a||a.tau<a.start||a.tau>=a.strike-.003?1:Math.max(1-smooth(a.start-.0025,a.start+.012,a.tau),smooth(a.strike-.009,a.strike-.003,a.tau)),into=x=>C.reduce((k,[b,m])=>Math.max(k,m-arc(x,b)),0),P=seenB;
  // 어느 쪽으로 돌까: 짧은 길과 손목이 편한 길을 함께 본다. 원뿔 사이의 틈이 닫히면 어느 쪽으로 빠져나올지도 함께 고른다
  const plan=(from,to)=>{let best=walk(from,to,C,9,0),cost=1e9;if(rig.fist)for(const v0 of fits(from,C)?[from]:edges(from,C))if(arc(from,v0)<40*D)for(const q of [1,-1]){const l=walk(v0,to,C,9,q);if(l.stuck)continue;let z=0;for(const k of [.35,.7])z+=Math.max(0,strainOf(R.fr,qv(qm(qto(v,walk(v0,to,C,l.d*k,q).v),R.w),[0,1,0]),tw)-.8);const c=(arc(from,v0)+l.d)/(60*D)+2.5*z;if(c<cost){cost=c;best={...l,from:v0,way:l.way};}}return best;};
  let o=null,side=0;if(s<1||!P||P.s<1||dt<=0)o=slerpV(v,solve(v,C,after),s);else{
   // 이음의 칼날이 원뿔을 깊이 지나갈 길이면, 날것이 목표(goal)까지 나아간 몫만큼 돌아가는 길을 간다 → 기다렸다 뒤늦게 휙 넘어가거나 앞질렀다 되돌아오지 않는다. 스치기만 하면 가장자리를 따라 미끄러진다
   const raw=arc(P.v,v),near=Math.max(raw,Math.min(raw+VIEW.rate*dt,VIEW.top*dt)),to=solve(v,C,after);o=walk(P.o,to,C,near,0).v;
   if(into(v)>0){const g=solve(goal,C);let deep=0;for(let i=0;i<8;i++)deep=Math.max(deep,into(slerpV(v,g,i/8)));/* 날것이 정말 목표 쪽으로 가고 있거나 원뿔에 깊이 들었을 때만(가장자리만 스치며 다른 쪽으로 넘어가는 길이면 돌아갈 까닭이 없다) */const tan=(p,q)=>unit(sub(q,mul(p,dot(p,q))),[0,0,0]),k=smooth(0,12*D,deep)*(raw>2e-3?Math.max(smooth(-.05,.45,dot(tan(P.v,v),tan(P.v,g))),smooth(2*D,9*D,into(v))):1),part=clamp(1-arc(v,g)/Math.max(1e-4,arc(P.v,g)),0,1);
    let r=P.side?walk(P.o,g,C,9,P.side):{stuck:true};if(r.stuck)r=plan(P.o,g);if(k>0&&!r.stuck){const w=walk(r.from||P.o,g,C,Math.min(Math.max(r.d*part,/* 날것은 다 갔는데 돌아가는 길이 남았으면 그만큼 서두른다 */(r.d-arc(v,g)-15*D)*(1-Math.exp(-10*dt))),Math.max(0,VIEW.top*dt-(r.from?arc(P.o,r.from):0))),side=r.way);o=solve(slerpV(o,w.v,k),C);}}}
  // 돌아가던 쪽을 바꿀 때는 한 장면 늦췄다가 되돌아선다(손은 한순간에 거꾸로 가지 못한다)
  if(P&&P.go&&dt>0&&s>=1&&P.s>=1){const m=arc(P.o,o),d=unit(sub(o,mul(P.o,dot(P.o,o))),[0,0,0]),slow=Math.max(4*D*60*dt,arc(P.v,v))/* 날것도 그렇게 가고 있으면(몸이 휙 돌아설 때) 늦추지 않는다: 늦추면 칼날이 뒤처져 반대쪽으로 돌아간다 */;if(m>slow&&dot(d,P.go)<-.2)o=solve(slerpV(P.o,o,slow/m),C);}
  // 돌아가는 길에서 손목이 사람 한도를 넘으면 넘는 만큼은 돌아가지 않고 날것 쪽으로 간다(R4150: 찌른 뒤 바로 달리면 칼날이 아래로 돌아 손목이 91도 꺾였다)
  if(rig.fist&&!a&&dt>0&&mode==='run'){const load=x=>strainOf(R.fr,qv(qm(qto(v,x),R.w),[0,1,0]),tw);if(load(o)>1&&load(v)<1){let lo=0,hi=1;for(let i=0;i<7;i++){const m=(lo+hi)/2;if(load(slerpV(o,v,m))>1)lo=m;else hi=m;}o=slerpV(o,v,hi);}}
  // 칼을 돌리면 주먹도 손목을 축으로 함께 돌아 칼자루가 내려간다(45도에 5cm) → 돌린 뒤의 손 높이로 칼끝을 다시 잰다
  if(h)for(let i=0;i<3;i++){const y1=add(add(e,mul(qv(R.fr,rig.fist.arm),rig.fist.l)),qv(grasp(R.fr,qv(qm(qto(v,o),R.w),[0,1,0]),tw).hr,HOLE.at))[1];if(y1+o[1]*VIEW.len>VIEW.tip-1e-3)break;const down=[[0,-1,0],Math.acos(clamp((y1-VIEW.tip)/VIEW.len,-1,1))];o=slerpV(o,solve(o,[...C.filter(x=>x[0][1]!==-1||x[0][0]),down]),s);}
  seenB={v,o,s,side,go:P&&arc(P.o,o)>.5*D?unit(sub(o,mul(P.o,dot(P.o,o))),[0,0,0]):null};return qn(qm(qto(v,o),R.w));}
 // 힘을 뺀 자세(loose)는 보는 축과 팔에서 덜 비켜도 되지만 땅은 뚫지 않는다: 벤 끝에서 바로 유영보로 넘어갈 때 칼끝이 땅속으로 7cm 들어갔다
 function clearGround(R,sh,tw){const e=add(sh,mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur));for(let i=0;i<3;i++){const v=qv(R.w,TIPWAY),y=add(add(e,mul(qv(R.fr,rig.fist.arm),rig.fist.l)),qv(grasp(R.fr,qv(R.w,[0,1,0]),tw).hr,HOLE.at))[1];if(y+v[1]*VIEW.len>VIEW.tip-1e-3)return;R.w=qn(qm(qto(v,apart(v,[0,-1,0],Math.acos(clamp((y-VIEW.tip)/VIEW.len,-1,1)))),R.w));}}
 // 손목이 사람 한도(VIEW.wrist: 굽힘, 비틀기)에 얼마나 찼나(1 = 한도)
 const strainOf=(fr,ax,tw)=>{const q=grasp(fr,ax,tw),z=qm(q.hr,qi(qm(q.fr,rig.fist.q))),u=qv(q.fr,rig.fist.arm),d=Math.abs(2*Math.atan2(z[0]*u[0]+z[1]*u[1]+z[2]*u[2],z[3])),turn=d>PI?2*PI-d:d,fold=2*Math.acos(clamp(Math.abs(z[3])/Math.max(1e-6,Math.cos(turn/2)),0,1));return Math.max(fold/VIEW.wrist[0],turn/VIEW.wrist[1]);};
// 맞음: from = 때린 쪽(모델 기준), k = 세기. 넷째 값(탑 R1589, 쿼터뷰 R2571): 온몸이 받는 몫(reel), 뒤로 젖혀지는 몫(back), 어깨가 돌아가는 몫(turn), 맞은 어깨 쪽으로 기우는 몫(roll, 늘 더하는 몫 bias), 칼 든 팔이 휘둘리는 몫(arm), 한 걸음 물러서기 시작하는 세기(step)와 그 발로 버티는 시간(stay). 돌아가는 쪽은 맞을 때마다 번갈아 바뀐다
 const busy=()=>mode==='attack'||mode==='act';let flung=false;/* 쿼터뷰에서 휘둘린 팔 */
 function struck(from,k,{reel=1,back=1,turn=.35,roll=0,bias=0,arm=0,step=1.14,stay=.4,side=false}={}){const d=unit([-from[0],0,-from[2]],[0,0,-1]),cur=Math.min(1,len(hit.pel.x)/.09),a=k*reel*(1-.55*cur)*(mode==='attack'?.45:mode==='run'?.6:1),to=side&&Math.abs(d[0])>.6?Math.sign(d[0])/* 옆에서 맞으면 맞은 어깨가 밀린다 */:hits++%2?1:-1,tw=to*turn,w=[d[2],0,-d[0]],lean=add(mul(w,back),mul(d,to*roll+bias));
  // 때린 힘은 골반·가슴에 먼저(.04초 동안), 고개는 반대로 꺾였다가 늦게 따라 젖혀진다
  hit.push.push({t:0,len:.04,on:['pel',[d[0]*3.6*a,-.75*a,d[2]*3.6*a]]},{t:0,len:.04,on:['chest',add(mul(lean,7*a),[0,tw*7*a,0])]},{t:0,len:.04,on:['head',mul(w,-3.2*a)]},{t:0,len:.05,on:['arm',add(mul(w,4.6*a),[0,side&&busy()?0/* 베거나 기술을 쓰는 중엔 칼 든 팔이 제 길을 간다(손목이 90도 꺾였다) */:to*arm*a,0])]},{t:-.045,len:.03,on:['head',mul(lean,11.5*a)]});
  // 큰 한 방(탑은 최대 체력의 15%, 쿼터뷰는 10%)에 서 있으면: 밀리는 쪽에 있는 발이 한 걸음 물러 디뎌 버티고, 곧 겨눔 자리로 돌아온다
  flung=side;if(k<step||mode!=='stand')return;if(brace)brace.t=stay;else if(F().every(f=>f.m==='plant')){const al=f=>f.b[0]*d[0]+f.b[2]*d[2];brace={k:al(feet.R)>=al(feet.L)?'R':'L',w:rot(d[0]*.17,d[2]*.17,yaw),t:stay};}}
 function shove(dt){for(const p of hit.push){const a=clamp(p.t,0,p.len),b=clamp(p.t+dt,0,p.len);p.t+=dt;if(b>a)hit[p.on[0]].v=add(hit[p.on[0]].v,mul(p.on[1],(b-a)/p.len));}hit.push=hit.push.filter(p=>p.t<p.len);}
 // 옷자락: 허리 둘레 관절 여덟 개를 저마다 무게 달린 추로 본다 — 붙은 자리(골반과 함께 돌고 기운 자락 끝)의 빠르기가 바뀐 만큼 뒤처지고, 맞바람에 밀리고, 되돌아 흔들리며 가라앉는다.
 //  몸이 떨어지면 부풀고 내려앉으면 붙는다. 다리 쪽으로는 덜 밀린다. 몸이 멈춘 순간(히트스톱)에도 이어서 흐른다.
 // 놓은 칼: 손이 떠나도 땅에 꽂힌 채 그 자리에 선다. 되살아나 다시 쥐면 .16초에 걸쳐 손으로 돌아온다
 let stuck=null;function leave(R,T,bare,pel,qp,qc,dt){if(!T.drop&&!stuck)return;const e=add(add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur)),turnBy=qe([0,yaw,0]),to=(a,b,k)=>qn(qm(qe(mul(ql(qm(b,qi(a))),k)),a));
  if(T.drop&&!stuck){const g=add(e,R.grip),w=toWorld(g[0],g[2]);stuck={at:[w[0],g[1],w[1]],w:qm(turnBy,R.w),k:1,l:0};}
  if(!T.drop&&(stuck.k-=dt/.16)<=0){stuck=null;return;}stuck.l=T.drop?Math.min(1,stuck.l+dt/.18):Math.min(stuck.l,stuck.k);const k=smooth(0,1,stuck.k),l=smooth(0,1,stuck.l),b=toModel([stuck.at[0],stuck.at[2]]),w=qm(qi(turnBy),stuck.w);R.grip=lerp(R.grip,sub([b[0],stuck.at[1],b[1]],e),k);R.w=k<1?to(R.w,w,k):w;
  /* 빈손은 손목의 힘이 풀린다 */R.fr=to(R.fr,bare,l);R.hr=to(R.hr,qm(bare,rig.fist.q),l);}
 function sway(dt,pel,qp,jump){return hem.map((h,i)=>{const s=rig.skirt[i],m=add(pel,qv(qp,s.tip)),o=qv(qp,s.out),w=toWorld(m[0],m[2]),p=[w[0],m[1],w[1]],wave=f=>Math.sin(t*f+i*2.1);
   if(dt>0){const u=h.p&&!jump?mul(sub(p,h.p),1/dt):h.u||[0,0,0];if(h.u)h.v=sub(h.v,mul(sub(u,h.u),.92));const q=len(h.v);if(q>HEM.top)h.v=mul(h.v,HEM.top/q);h.u=u;h.p=p;const to=[-u[0]*HEM.drag,0,-u[2]*HEM.drag];h.x=sub(h.x,to);ring(h,HEM.w,HEM.z,dt);h.x=add(h.x,to);const l=len(h.x);if(l>.4){h.x=mul(h.x,.4/l);h.v=mul(h.v,.6);}h.go=mix(h.go||0,Math.min(9,Math.hypot(u[0],u[2])),1-Math.exp(-9*dt));}
   const d=dirModel(h.x[0],h.x[2]),n=unit([o[0],0,o[2]],[0,0,1]),k=HEM.gain/HEM.l,go=h.go||0,f=(h.x[1]*HEM.rise+.0067*(wave(1.7+.23*i)+.4*wave(3.9+.5*i)))*k+HEM.flap*go*(wave(21+1.7*i)+.5*wave(33-1.3*i));let x=d[0]*k+n[0]*f,z=d[1]*k+n[2]*f;
   const r=x*n[0]+z*n[2];if(r<0){x-=n[0]*r*(1-HEM.in);z-=n[2]*r*(1-HEM.in);}const l=Math.hypot(x,z),g=l>1e-6?HEM.max*Math.tanh(l/HEM.max)/l:0,c=HEM.move/k;return {q:qe([-z*g,0,x*g]),at:[x*c,h.x[1]*HEM.move,z*c]};});}
 // 매달린 것(소맷부리·칼 술): 붙은 자리 p 에서 길이 l 로 늘어진 추. 제 무게로 처지고, 붙은 자리가 움직이면 뒤처졌다가 흔들리며 가라앉는다. d = 붙은 쪽이 뻗은 방향, 거기서 max 넘게는 안 벌어진다
 const bobs={cl:{},cr:{},ts:{}},within=(v,d,m)=>arc(v,d)>m?slerpV(d,v,m/arc(v,d)):v;
 function bob(h,o,p,d,dt,jump){const w=toWorld(p[0],p[2]),P=[w[0],p[1],w[1]],a=rot(d[0],d[2],yaw),W=[a[0],d[1],a[1]];
  if(!h.e||jump||!(dt>0)){h.e=add(P,mul(within([0,-1,0],W,o.max),o.l));h.v=[0,0,0];h.m=[0,0,0];}
  else{const n=Math.ceil(dt/.0085),s=dt/n,q=h.p,b=h.d,m1=sub(P,q),m0=mul(h.m,dt);h.m=mul(m1,1/dt);/* 붙은 자리는 앞 장면의 빠르기에서 부드럽게 이어 간다 → 장면 수가 적어도 덜컥 채이지 않는다 */for(let i=1;i<=n;i++){const u=i/n,z=u*(1-u),pi=add(lerp(q,P,u*u*(3-2*u)),add(mul(m0,z*(1-u)),mul(m1,-z*u))),di=slerpV(b,W,u);h.v[1]-=9.8*s*(1+(o.top||0)*Math.max(0,(h.e[1]-pi[1])/o.l));h.v=mul(h.v,Math.exp(-o.air*s));const e=add(h.e,mul(h.v,s)),c=add(pi,mul(within(unit(sub(e,pi),di),di,o.max),o.l));h.v=mul(sub(c,h.e),1/s);h.e=c;}}
  h.p=P;h.d=W;const v=unit(sub(h.e,P),W),m=rot(v[0],v[2],-yaw);return [m[0],v[1],m[1]];}
 function dangle(R,pel,qp,qc,dt,jump){if(rig.cuffs){for(const [k,f,s,a,c] of [['cl','fl','L','al',rig.shL],['cr','fr','R','ar',rig.shR]]){const u=rig.cuffs[s],sh=add(add(pel,qv(qp,rig.chest)),qv(qc,c)),b=rig.bind[a],el=add(sh,mul(qv(qm(R[a],qi(b.q)),b.d),s==='L'?rig.ua:rig.ur)),q=qm(R[f],u.q),y=qv(q,[0,1,0]);R[k]=qm(qto(y,bob(bobs[k],CUFF,add(el,qv(R[f],u.at)),y,dt,jump)),q);}}
  if(rig.tassel&&R.grip){const sh=add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),b=rig.bind.ar,el=add(sh,mul(qv(qm(R.ar,qi(b.q)),b.d),rig.ur)),y=qv(R.w,[0,-1,0]);R.ts=qm(qto(y,bob(bobs.ts,TASSEL,add(add(el,R.grip),qv(R.w,rig.tassel)),y,dt,jump)),R.w);}}
 function step(n){const first=t===null,raw=n.now-(first?n.now:t);if(!first&&raw===0&&out&&!n.still)return out;
  if(first||raw<0||raw>.3||!root||n.still){t=n.now;root=n.root.slice();yaw=n.yaw;reset();if(n.still&&n.cut)for(const f of F()){const g=(MOVES[n.cut.move]||MOVES.down)[f.k];f.yaw=g[2]*D;plant(f,g[0],g[1],f.yaw);f.b=rest(f,0);f.go=true;f.win=[9,9];cut={id:n.cut.id,change:false};}}
  const dt=first||raw<0||raw>.3||n.still?0:raw;t=n.now;const dr=[n.root[0]-root[0],n.root[1]-root[1]],far=Math.hypot(...dr)>Math.max(.9,15*dt),dy=wrap(n.yaw-yaw);
  if(dt>0)whirl=rig.carry||acting!==null||n.act?smooth(...VIEW.whirl,Math.abs(dy)/dt):0;/* 몸이 휙 도는 동안은 보는 축이 몸을 가로질러 쓸고 간다 → 칼날이 쓸려 손목이 꺾이지 않게 그동안만 카메라 원뿔을 좁힌다 */
  {const to=n.act&&n.act.gap||1;wide=to<wide?to:mix(to,wide,Math.exp(-14*dt));}/* 짧고 빠른 기술(점멸)에서는 원뿔을 좁혀 손목이 덜 꺾이게 한다. 끝나면 천천히 되돌린다 */
  const sk=dt>0&&n.skid&&!far?n.skid:[0,0];bite=smooth(.45,1.1,Math.hypot(sk[0],sk[1])/(dt||1));/* 다 멎어 갈 때는 발이 땅을 문다 */if(far)drag([dr[0]-vel[0]*dt,dr[1]-vel[1]*dt]);/* 달리다 점멸해도 디딘 발은 그 장면에 걸은 만큼 뒤에 남는다 */else if(bite>0)drag([sk[0]*bite,sk[1]*bite]);
  root=n.root.slice();yaw=n.yaw;for(const f of F())regain(f);aim=n.aim===null?yaw:n.aim;later=n.later||null;const go=n.push||[0,0],dg=dt>0?[go[0]-pushed[0],go[1]-pushed[1]]:[0,0];pushed=[go[0],go[1]];
  // 빠르기와 관성: 영웅 자리·방향의 빠르기가 바뀐 만큼 골반은 처음에 뒤처졌다가 따라붙는다
  if(dt>0){const v=far?vel:[(dr[0]-dg[0]-sk[0])/dt,(dr[1]-dg[1]-sk[1])/dt];off.v[0]-=(v[0]-vel[0])*.94;off.v[2]-=(v[1]-vel[1])*.94;vel=v;if(n.kick){off.v[0]+=n.kick[0];off.v[2]+=n.kick[1];}const e=1-Math.exp(-38*dt);vf=[vf[0]+(v[0]-vf[0])*e,vf[1]+(v[1]-vf[1])*e];fleet+=(Math.hypot(...v)-fleet)*e;still=Math.hypot(...v)>.6?0:still+dt;if(still===0)ran=fleet;
   resting=still>0&&!n.cut&&!n.act;fade(off,resting?HALT.w:15,dt);const ol=Math.hypot(off.x[0],off.x[2]);if(ol>.24)off.x=mul(off.x,.24/ol);
   const sp=clamp(wrap(dy-(n.turned||0))/dt,-30,30),heed=n.act?.5:1,quick=n.act?Math.max(1,(n.act.pace||22)/14):1/* 기술은 비트는 몫이 자세에 이미 들어 있어 절반만, 그리고 빠른 기술(점멸)일수록 빨리 따라붙는다 */;for(const [o,w,k] of [[lag,20,.9],[lagC,25,.92],[lagA,18,.92]]){o.v[1]-=(sp-spin)*k*heed;fade(o,w*quick,dt);o.x[1]=clamp(o.x[1],-.7,.7);}spin=sp;}
  const speed=resting&&mode==='run'?ran:fleet/* 막 멈춘 한두 장면은 달리던 빠르기의 자세를 지킨다: 느려진 척하면 숙인 몸이 한순간에 펴졌다가 다시 숙는다 */,moving=still<=Math.max(.03,dt+1e-6)&&(still===0||mode==='run'),g=gait(Math.max(speed,moving?1:0)),act=n.act||null,nc=act?act.cut||null:n.cut,a=nc&&nc.tau<=nc.strike+nc.stay+1e-4?nc:null,began=!!act&&acting!==act.id,fresh=!!a&&(!cut||cut.id!==a.id),want=moving?'run':act?'act':a?'attack':'stand';
  const dirW=Math.atan2(vf[0],vf[1]);if(moving){const d=wrap(dirW-yaw);delta=wrap(delta+wrap(d-delta)*(mode==='run'?1-Math.exp(-25*dt):1));}
  landed=(rig.carry||acting===null)&&!!blow&&(!a||a.id!==blow.id)&&blow.tau+t-blow.t>=blow.strike-1e-4;blow=a?{id:a.id,tau:a.tau,strike:a.strike,t}:null;
  // 동작이 바뀌는 순간
  const from=mode,since0=since,changed=want!==mode||fresh||began||(acting!==null)!==!!act||!!cut!==!!a||shuffle;shuffle=false;if(began)for(const f of F()){f.go=f.did=f.loose=null;f.lift=0;if(f.m==='hop'||f.m==='step')f.m='free';/* 뜬 발은 새 동작이 새로 띄운다. 'step' 으로 두면 예전에 디디려던 자리(f.to)로 순간이동한다 */}acting=act?act.id:null;
  if(want!==mode||fresh&&want==='attack'||began&&want!=='run'){since=0;if(want==='run'){const v=Math.hypot(...vel)||1,d=dirModel(vel[0]/v,vel[1]/v),al=f=>f.b[0]*d[0]+f.b[2]*d[1],up=f=>f.m==='plant'?0:Math.max(.004,f.y),hi=up(feet.R)-up(feet.L),st=Math.abs(hi)>.008?hi>0?'L':'R':al(feet.R)>=al(feet.L)?'R':'L',G0=gait(v),ps=clamp((.43*G0.c+.01-al(feet[st]))/G0.c*G0.d,.02,Math.max(.03,Math.min(.75*G0.d,.5-.13*G0.f)));for(const f of F())f.first=true;phi=st==='R'?ps:ps+.5;for(const f of F())if(f.k===st&&f.m!=='plant')plant(f,f.b[0],f.b[2],f.yaw);}
   if(want==='stand'){if(from==='run'&&dt>0&&!far)hit.push.push({t:0,len:.05,on:['pel',[0,-HALT.dip*Math.min(1,ran/4.6)*smooth(.04,.3,since0),0]]});after=from==='attack'&&!n.rest;if(from==='act')lead=feet.L.b[2]>feet.R.b[2]+.05?'L':'R';if(from==='run'){const st=frac(phi)<.5?'R':'L',f=feet[st];lead=f.m==='plant'&&f.b[2]>.14?st:st==='R'?'L':'R';}
    /* 멈추는 발은 겨눔 자리보다 앞에, 날아가던 힘이 닿는 데에 디딘다(앞으로 찼다가 허공에서 되돌아오지 않게). 버틴 뒤에(rest) 겨눔 자리로 물린다 */stride=0;braked=from==='run'&&dt>0&&!far;if(braked){const f=feet[lead],v=f.sv?dirModel(f.sv[0],f.sv[2])[1]:0;stride=clamp(f.b[2]+.022*v-guard(lead,lead)[1],...HALT.stride)*Math.min(1,ran/4.6)*smooth(.04,.3,since0)*Math.max(0,Math.cos(delta));}}// 다음에 디딜 발이 앞발(멈추는 발)이 된다
   mode=want;}
  if(fresh){const q=MOVES[a.move]||MOVES.down;cut={id:a.id,change:feet[q.lead].b[2]<feet[q.lead==='R'?'L':'R'].b[2]-.05,far:Math.hypot(...ahead(.3))>.12};if(mode==='attack'){lead=q.lead;for(const f of F()){f.win=null;f.go=false;if(f.m==='hop')f.m='free';}}}
  if(!a)cut=null;since+=dt;if(moving)phi=frac(phi+g.f*dt);
  if(mode==='stand')balance(dt,from!=='stand'||first||dt===0&&n.still);else brace=null;if(dt>0){watch(dt,n.calm);hurting(dt,n);}
  const posed=()=>{const S=a?slash(a,!act):actT(act);if(act&&act.pel)S.pel=[S.pel[0]+act.pel[0],S.pel[1]-act.pel[1],S.pel[2]+act.pel[2]];return S;};let T=mode==='run'?run(g,speed):a||act?posed():linger(stand(),n.next);
  if(mode==='run'&&(a||act)){const S=posed();T={...T,stow:S.stow,out:S.out,loose:S.loose,qc:qm(T.qp,qm(qi(S.qp),S.qc)),at:S.at,pole:S.pole,dir:S.dir,spine:S.spine,free:S.free,hand:S.hand,grab:S.grab,pair:S.pair,poleL:S.poleL};if(act&&act.low){T.palm=S.palm;T.pairL=S.pairL;T.pel=[T.pel[0],T.pel[1]-act.low,T.pel[2]];}if(act&&act.hurt){T.qc=qm(T.qp,S.qc);T.qh=S.qh;T.pel=[T.pel[0],T.pel[1]-.11,T.pel[2]];}/* 달리다 크게 맞음(R4145): 가슴과 고개가 통째로 꺾인 채 다리만 달린다 *//* 자세를 지키며 걷기(탑의 막기) */}
  // 이음: 차이를 지우며 새 동작으로(멈춤 동안은 차이도 멈춘다)
  const freeze=!!a&&a.tau>=a.strike-1e-4,di=freeze?0:dt,flowing=after&&(from==='attack'||since0<.4),chase=(MOVES[a?a.move:n.next?.move]||0).pace||16,fast=act?act.pace||22:from==='act'&&mode==='stand'?10:a?a.pace||(flowing?chase:22):mode==='run'?20:from==='attack'?chase:mode==='stand'&&since>.2?7:13;
  if(!last)last={t,...T};if(changed)carryOver(['pel',...TORSO],T,fast);
  const N={t};fade(I.pel,W.pel,di);N.pel=add(T.pel,I.pel.x);for(const k of TORSO){fade(I[k],W[k]*(k==='qh'?.85:1),di);N[k]=qn(qm(qe(I[k].x),T[k]));}
  // 얹는 몸짓: 관성 기울기, 맞은 반응, 고개가 먼저 돌고 골반이 늦게 도는 것
  if(dt>0){const o=dirModel(off.x[0],off.x[2]),lean1=resting?-HALT.lean:1.75,to=[-o[1]*lean1,0,o[0]*lean1];for(let i=0;i<3;i++)tilt.x[i]+=(to[i]-tilt.x[i])*(1-Math.exp(-26*dt));
   if(!freeze){shove(dt);ring(hit.pel,13,.72,dt);ring(hit.chest,12.5,.5,dt);ring(hit.head,11.5,.5,dt);ring(hit.arm,flung&&busy()?20:10,flung&&busy()?.9:.5,dt);}
   const see=clamp(wrap((moving?dirW:aim)-yaw)*.7,-48*D,48*D);look+=(see-look)*(1-Math.exp(-24*dt));}
  // 발을 먼저 놓고 몸을 그 위에 얹는다
  const prone=n.fell||!!act&&/^u\d/.test(act.id);/* 쓰러지거나 일어나는 동안: 아래 발끝·무릎 규칙은 이때만 쓴다(기술과 탑의 구르기는 그대로) */
  if(mode==='run')for(const f of F())runFoot(f,g,dt);else if(mode==='act'&&!act.stand)actFeet(act,dt,n.fell,prone);else if(mode==='attack')cutFeet(a,dt);else standFeet(dt,mode==='act');was=[yaw,delta];
  const o=dirModel(off.x[0],off.x[2]),lt=tilt.x,H=hit,ly=lag.x[1],want0=add(add(N.pel,[o[0],0,o[1]]),H.pel.x),qp=qm(qe(add(mul(lt,.4),mul(H.chest.x,.35))),qm(qe([0,ly,0]),N.qp)),qc=qm(qe(add(lt,H.chest.x)),qm(qe([0,lagC.x[1]+look*.3,0]),N.qc)),qh=raise(Math.max(0,dt),n,regard(Math.max(0,dt),n,qc,qm(qe(add(mul(lt,.45),H.head.x)),qm(qe([0,look,0]),N.qh)))),pel=mode==='run'?sink(want0,want0,dt):sink(want0,settle(want0,qp),dt);
  // 팔·칼: 다 정해진 몸통 위에서 풀고, 이음의 차이를 얹는다
  if(changed)roll=rollG=rollN=null;
  // 시각이 멈춘 채 고른 자세(점검·사진용): 움츠림부터 그때까지 훑어 아래팔이 실제로 돌아온 만큼 비튼다
  if(dt===0&&a&&a.tau!==picked){roll=null;const t0=Math.min(a.tau,a.start-.07);for(let i=0;i<15;i++){const u=Math.min(1,i/12),tau=mix(t0,a.tau,u);arms(slash(u<1?{...a,tau,blade:a.blade&&a.at(Math.max(tau,a.start)).dir}:a),pel,qp,qc,n.clear,1/60);}}
  const left=freeze&&!fresh&&picked!==null?a.strike-picked:dt;ease=dt<.025&&left>1e-4&&left<dt*.3?left:null;/* 타격이 장면 앞쪽에 있으면 손목은 타격까지 남은 시간만큼만 돈다: 멈춰 선 몸에서 손만 마저 돌지 않게. 장면이 드문드문하면(초당 40장 아래) 한 장면에 다 돌아 둔다 */picked=a?a.tau:null;const armLag=(1-(T.stow||0))*(1-(T.plant||0))*(a?1-smooth(a.start-.05,a.strike-.02,a.tau):1),sw=qm(qe(add(mul(lt,.5),H.arm.x)),qe([0,lagA.x[1]*armLag,0])),A=armsOf(T,pel,qp,qc,n.clear,dt);if(!last.ar){for(const k of ARMS)last[k]=A[k];last.wr=A.wr;}letgo=changed&&pairs[0]>.02&&!(T.pair>0)&&!!(last&&last.sl);/* 칼을 받치던 왼손은 바로 놓고, 보이던 팔 자세에서 새 자세로 잇는다(움직이는 칼을 조금씩 덜 쥐게 하면 팔이 칼에 끌려 등 뒤로 휙 넘어간다) */if(changed){carryOver(ARMS,A,act||from==='act'?fast:a?a.pace||(flowing?chase:22):mode==='run'?20:from==='attack'?chase:13);if(a)W.w=act?fast:a.pace||(flowing?chase:22);}
  // 베는 동안 이음의 남은 차이를 마저 지운다 → 몇 바퀴째든 타격 자세의 팔이 같다
  const over=a?1-smooth(Math.max(a.start-.05,a.from??-9),a.strike-.02,a.tau):1;/* from: 기술 마디가 움츠림 도중이나 칼집에서 바로 시작한 때 */
  for(const k of ARMS){fade(I[k],W[k]*(k==='al'||k==='fl'?.85:1),di);if(k!=='w')N[k]=qn(qm(qe(mul(I[k].x,k==='ar'||k==='fr'?over:1)),A[k]));else if(!rig.fist)N.w=qn(qm(N.fr,qm(qe(I.w.x),seen(A,k))));else{fade(bend,W.w,di);const x=mul(I.w.x,over);N.wr={tw:A.wr.tw+x[0],b:add(A.wr.b,mul(bend.x,over)),s:A.wr.s+x[1]};N.w=qn(bladeOf(N.fr,N.wr));}}
  if(a){const b0=Math.max(a.start-.03,a.from??-9),c=smooth(b0,Math.min(b0+.06,a.strike-.004),a.tau);if(c>0){N.w=qn(qm(qe(mul(ql(qm(N.w,qi(A.w))),1-c)),A.w));if(rig.fist)N.wr=wristOf(N.fr,N.w,N.wr.tw);}}
  let easy=null;if(n.fell&&act&&rig.fist&&!T.drop){const k=1-smooth(.7,1,T.plant||0);if(k>0){/* 쓰러지는 순간 벌써 한도를 넘어 있던 만큼은 .06초에 걸쳐 풀린다 */const o=act.wr0||(act.wr0=last.wr),z=1-smooth(0,.06,act.tau);easy=[k,Math.max(0,Math.abs(o.tw)-42*D)*z,Math.max(0,len(o.b)-40*D)*z];N.wr=spare(N.wr,...easy);N.w=qn(bladeOf(N.fr,N.wr));}}
  if(freeze){if(held&&held.id===a.id)for(const k of [...ARMS,'wr'])N[k]=held[k];else{held={id:a.id};for(const k of [...ARMS,'wr'])held[k]=N[k];}}else held=null;
  prev=last;last=N;
  if(letgo){pairs=[0,0];wrung=null;}
  // 왼손이 칼집(held)·칼자루(two)를 쥔 몫은 동작이 바뀌어도 이어서 옮겨 간다
  if(T.pairL)pairL=T.pairL;if(dt>0){grabs=follow(grabs[0],grabs[1],T.grab,18,dt);pairs=follow(pairs[0],pairs[1],T.pair||0,24,di);}else if(first||n.still){grabs=[T.grab,0];pairs=[T.pair||0,0];}
  const held1=clamp(grabs[0],0,1),two=rig.palmAt?smooth(0,1,pairs[0]):0,R={pel,qp,qc,qh,legs:{}},swl=qe(mul(ql(sw),1-held1));for(const k of ARMS)R[k]=qm(k==='al'||k==='fl'?swl:sw,N[k]);
  const lo=T.loose||0,tw=rig.fist?N.wr.tw:0;
  if(rig.fist)hoist(R,add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),tw,!a&&!act,dt);
  {const w0=R.w;if(lo<1)R.w=open(R,a,n.view,dt,add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),tw,qv(qm(sw,A.w),TIPWAY),n.next&&a&&a.tau>=a.start?nextUp(n.next.move):null);else seenB=null;if(lo>0&&lo<1){R.w=qn(qm(qe(mul(ql(qm(R.w,qi(w0))),1-lo)),w0));if(rig.fist&&!(T.plant>0))clearGround(R,add(add(pel,qv(qp,rig.chest)),qv(qc,rig.shR)),tw);}}
  if(easy){const o=wristOf(R.fr,R.w,tw);R.w=qn(bladeOf(R.fr,{...spare(o,...easy),tw}));}
  const bare=R.fr;if(rig.fist){const g=grasp(R.fr,qv(R.w,[0,1,0]),tw);R.fr=g.fr;R.hr=g.hr;R.grip=add(mul(qv(g.fr,rig.fist.arm),rig.fist.l),qv(g.hr,HOLE.at));}
  if(R.grip)leave(R,T,bare,pel,qp,qc,dt);
  R.cut=null;if(rig.mouth&&R.grip){const c=add(pel,qv(qp,rig.chest)),g=add(add(add(c,qv(qc,rig.shR)),mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur)),R.grip),ax=qv(qp,rig.mouth.ax),d=sub(g,add(pel,qv(qp,rig.mouth.at))),o=dot(d,ax);if(o>0&&o<.96&&len(sub(d,mul(ax,o)))<.05&&-dot(qv(R.w,[0,1,0]),ax)>Math.cos(14*D))R.cut=o;}
  {const to=T.palm??-PAIR;if(!(two>1e-3)){palmOn=to;palmV=0;}else if(T.pair>0&&dt>0)[palmOn,palmV]=follow(palmOn,palmV,to,SLIDE,dt);}
  if(two>1e-3&&R.grip){const c=add(pel,qv(qp,rig.chest)),el=add(add(c,qv(qc,rig.shR)),mul(qv(qm(R.ar,qi(rig.bind.ar.q)),rig.bind.ar.d),rig.ur));pairUp(R,add(c,qv(qc,rig.shL)),add(el,R.grip),two,palmOn);}
  // 어깨는 가슴 뒤로 60도쯤까지만 펴진다: 이음이 얹힌 마지막 자세에서 넘는 만큼 왼팔 전체를 부드럽게 앞으로 되돌린다(칼집·칼자루를 쥔 만큼은 그대로)
  {const u=qv(qm(R.al,qi(rig.bind.al.q)),rig.bind.al.d),c=qv(qi(qc),u),b=-c[2];if(b>.66){const z=.66+.19*Math.tanh((b-.66)/.19),h=Math.hypot(c[0],c[1]),r=Math.sqrt(1-z*z),q=qe(mul(ql(qto(u,qv(qc,h>1e-3?[c[0]/h*r,c[1]/h*r,-z]:[0,-r,-z]))),rig.scab?(1-held1)*(1-two):1));R.al=qm(q,R.al);R.fl=qm(q,R.fl);}}
  // 왼손목은 힘을 빼고 아래팔을 늦게 따라온다(칼집을 쥐면 굳는다)
  if(rig.palm){if(dt>0){if(wrist)limp.x=add(limp.x,mul(ql(qm(wrist,qi(R.fl))),.8));fade(limp,17,dt);const l=len(limp.x);if(l>.55)limp.x=mul(limp.x,.55/l);}wrist=R.fl;const tight=Math.max(held1,two),lp=qe(mul(limp.x,rig.scab?1-tight:1-.8*T.grab));if(rig.scab&&tight>0){const c=clasp(R.fl,qv(qp,rig.scab.ax),two>0?Math.min(tight,1-two):tight);R.hl=qm(lp,c);
   if(two>1e-3){const g=wring(R.fl,qv(R.w,[0,1,0]),pairL?pairL.tw:undefined);R.hl=qn(qm(qe(mul(ql(qm(g.h,qi(R.hl))),two)),R.hl));R.fl=qm(qe(mul(qv(R.fl,rig.palmArm),g.tw*WRIST.share*two)),R.fl);}}else R.hl=qm(lp,qm(R.fl,rig.palm));}else wrung=null;if(!(two>1e-3))wrung=null;
  if(R.hl){if(letgo&&palmed)free.x=ql(qm(palmed,qi(R.hl))),free.v=[0,0,0];else fade(free,20,dt);R.hl=qn(qm(qe(free.x),R.hl));palmed=R.hl;}N.sl=[qm(qi(swl),R.al),qm(qi(swl),R.fl)];
  dangle(R,pel,qp,qc,dt,far);
  R.hem=sway(dt,pel,qp,far);
  for(const f of F()){const hip=add(pel,qv(qp,rig['hip'+f.k])),planted=f.m==='plant',r=f.shown=planted?heel(f,hip,f.b[2]<pel[2]?62*D:14*D):f.r,ank=ankleOf(planted?rest(f,r):f.b,f.yaw,r,f.s),fw=qv(qp,[0,0,1]),ty=f.yaw*.6+Math.atan2(fw[0],fw[2])*.4,lie=prone?smooth(.2,.6,1-qv(qp,[0,1,0])[1]):0,pole=[Math.sin(ty)+f.s*.12,0,Math.cos(ty)],q=kneel(reach(hip,ank,rig.th,rig.sh,lie>0?lerp(pole,qv(qp,[f.s*SPLAY,0,1]),lie):pole/* 엎드리면 무릎은 골반의 앞과 바깥을 본다(발끝이 보는 쪽으로는 다리와 나란해져 뒤집힌다) */,f.give=mix(planted?.004:.035,f.give??.004,Math.exp(-32*dt))),hip,prone?.03:NaN,f);
   R.legs[f.k]={th:hinge(rig.bind['th'+f.k],q.n,unit(sub(q.e,hip))),sh:hinge(rig.bind['sh'+f.k],q.n,unit(sub(q.h,q.e))),so:qm(qm(qe([0,f.yaw,0]),qe([r,0,0])),rig.bind['so'+f.k].q)};mark(f,dt);}
  return out=R;}
 // 땅에 닿을 발바닥 가운데의 세계 자리·낮은 곳 높이·방향·반길이(m). 뒤꿈치를 들수록 앞코 쪽, 코를 들수록 뒤축 쪽으로 모인다
 const soles=()=>['L','R'].map(k=>{const f=feet[k],r=f.shown||0,b=f.m==='plant'?rest(f,r):f.b,u=1-Math.exp(-Math.abs(r)/(5*D)),d=mix((TOE-HEEL)/2,r<0?.06-HEEL:TOE*.7,u),w=toWorld(b[0]+d*Math.sin(f.yaw),b[2]+d*Math.cos(f.yaw));return {x:w[0],y:w[1],h:Math.max(0,b[1]-above(r)),yaw:wrap(yaw+f.yaw),l:mix(.15,.08,u)};});
 return {step,struck,soles,state:()=>({mode,phi,lead,since,off:off.x.slice(),speed:Math.hypot(...vf),feet:Object.fromEntries(F().map(f=>[f.k,{m:f.m,b:f.b.slice(),r:f.r,yaw:f.yaw}]))}),forget:()=>{t=null;out=null;}};
}

// ── 장면 연결 ──
const stats={frames:0,hooks:0,builds:0,hits:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]motion81=([01])\b/.exec(G(()=>location.search,'')||'');if(m)on=m[1]==='1';}
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T?r:null;},combo=()=>window.__STORYWORLD_SWORD_COMBO_R1347__||null;
let rig=null,hooked=null,mainP=null,hurtAt=null;const REEL={reel:.98,back:1.05,turn:1,roll:.45,arm:3.4,step:.95,stay:.27,side:true};// 쿼터뷰에서 맞을 때(R2571): 영웅이 70픽셀로 보여, 젖혀지는 것만으로는 안 읽힌다 → 어깨가 돌아가고 칼 든 팔이 휘둘리고 한 발 물러선다
const sub2=(a,b)=>[a[0]-b[0],a[1]-b[1]],arr=q=>[q.x,q.y,q.z,q.w],vec=v=>[v.x,v.y,v.z];
function bindOf(T,sk,b){const i=sk.bones.indexOf(b),j=sk.bones.indexOf(b.parent);if(i<0||j<0)return arr(b.quaternion);const q=new T.Quaternion();new T.Matrix4().multiplyMatrices(sk.boneInverses[j],new T.Matrix4().copy(sk.boneInverses[i]).invert()).decompose(new T.Vector3(),q,new T.Vector3());return qn(arr(q));}
function build(T,g,at3){const model=at3?at3.model:g.getObjectByName('r1305-hwando-3d-model'),mount=at3?at3.mount:g.getObjectByName('r1313-hwando-weapon');/* at3 = 다른 무대(무한의 탑, R1586)의 몸·칼·겨눔 자리 */if(!model||!mount||!mount.parent)return null;let body=null;model.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)body=o;});if(!body)return null;
 const B=n=>model.getObjectByName(n),N={pel:B('Pelvis'),chest:B('Spine_Chest'),head:B('Head_Hood'),armL:B('Arm_L'),foreL:B('Forearm_L'),armR:B('Arm_R'),foreR:B('Forearm_R'),thL:B('Thigh_L'),shL:B('Shin_L'),soL:B('Sole_L'),thR:B('Thigh_R'),shR:B('Shin_R'),soR:B('Sole_R')},so=mount.parent;
 if(Object.values(N).some(b=>!b)||so.parent!==N.foreR)return null;const sk=body.skeleton,loc=b=>bindOf(T,sk,b),handL=N.foreL.children.find(c=>/^Weapon_Socket/.test(c.name||''));
 // 골반 위 단(모델 → 골반 부모)은 안 움직인다
 let up=[0,0,0,1],at=[0,0,0];for(let o=N.pel.parent;o&&o!==model;o=o.parent){at=add(vec(o.position),qv(arr(o.quaternion),at));up=qm(arr(o.quaternion),up);}
 const q={pel:qm(up,loc(N.pel))};q.chest=qm(q.pel,loc(N.chest));q.head=qm(q.chest,loc(N.head));for(const s of ['L','R']){q['arm'+s]=qm(q.chest,loc(N['arm'+s]));q['fore'+s]=qm(q['arm'+s],loc(N['fore'+s]));q['th'+s]=qm(q.pel,loc(N['th'+s]));q['sh'+s]=qm(q['th'+s],loc(N['sh'+s]));q['so'+s]=qm(q['sh'+s],loc(N['so'+s]));}
 const lim=(b,p,n)=>{const d=unit(qv(q[b],p));return {q:q[b],d,n:unit(sub(n,mul(d,dot(n,d))))};},X=[1,0,0],NX=[-1,0,0],gp=add(vec(so.position),qv(arr(so.quaternion),vec(mount.position)));
 const M={T,g,model,mount,body,N,up,at,q,grip:gp,cut:null,step:0,posing:false,nodes:[...Object.values(N),model,mount],
  rig:{chest:qv(q.pel,vec(N.chest.position)),head:qv(q.chest,vec(N.head.position)),shL:qv(q.chest,vec(N.armL.position)),shR:qv(q.chest,vec(N.armR.position)),hipL:qv(q.pel,vec(N.thL.position)),hipR:qv(q.pel,vec(N.thR.position)),
   th:len(vec(N.shL.position)),sh:len(vec(N.soL.position)),ua:len(vec(N.foreL.position)),fa:handL?len(vec(handL.position)):.24,ur:len(vec(N.foreR.position)),gr:len(gp),sheath:[.285,.115,.045],
   bind:{al:lim('armL',vec(N.foreL.position),NX),fl:handL?lim('foreL',vec(handL.position),NX):{q:q.foreL,d:[0,-1,0],n:NX},ar:lim('armR',vec(N.foreR.position),NX),fr:lim('foreR',gp,NX),thL:lim('thL',vec(N.shL.position),X),thR:lim('thR',vec(N.shR.position),X),shL:lim('shL',vec(N.soL.position),X),shR:lim('shR',vec(N.soR.position),X),soL:{q:q.soL},soR:{q:q.soR}}}};
 // 새 몸(R1580)의 손목·자락 관절. 예전 몸에는 없다
 const own=n=>sk.bones.find(b=>b.name===n)||null,hr=own('Weapon_SocketHand_R'),hl=own('Weapon_SocketHand_L'),hems=[];for(let i=0;i<8;i++){const b=own('Cloak_'+i);if(b&&b.parent===N.pel)hems.push(b);}
 if(hr&&hr.parent===N.foreR){M.handR=hr;M.nodes.push(hr);M.rig.fist={q:loc(hr),arm:unit(vec(hr.position)),l:len(vec(hr.position))};M.rig.bind.fr=lim('foreR',vec(hr.position),NX);}
 if(hl&&hl.parent===N.foreL){M.handL=hl;M.nodes.push(hl);M.rig.palm=loc(hl);}
 // 새 몸(R1583): 주먹 구멍은 GLB 의 Grip_R 에서 읽고, 짚신·칼집·왼손 자리는 잰 표를 쓴다. 소맷부리 관절도 이 몸에만 있다
 const knob=hr&&hr.children.find(c=>c.name==='Grip_R');if(knob&&M.rig.fist){const at=vec(knob.position);Object.assign(M.rig,{arms:ARM83,cuts:CUTS83,foot:B83.foot,sheath:B83.sheath,scab:B83.scab,mouth:B83.mouth,palmAt:B83.palm,palmArm:unit(vec(hl.position))});M.rig.fist.hole={at,ax:qv(arr(knob.quaternion),[0,1,0]),arm:B83.arm};}
 const cl=own('Cuff_L'),cr=own('Cuff_R');if(cl&&cr&&cl.parent===N.foreL&&cr.parent===N.foreR){M.cuffs=[cl,cr];M.nodes.push(cl,cr);M.rig.cuffs={L:{q:loc(cl),at:vec(cl.position)},R:{q:loc(cr),at:vec(cr.position)}};}
 if(hems.length===8){M.hems=hems;M.nodes.push(...hems);M.hemq=hems.map(b=>qm(q.pel,loc(b)));M.hemp=hems.map(b=>vec(b.position));M.rig.skirt=hems.map(b=>{const p=qv(q.pel,vec(b.position)),o=unit([p[0],0,p[2]],[0,0,1]);return {out:o,tip:add(p,[o[0]*.1,-HEM.l,o[2]*.1])};});}
 if(at3){M.rig.carry=at3.carry;M.rig.cuts=at3.cuts(M.rig.cuts||CUTS);M.rig.lift=at3.lift;}M.save=M.nodes.map(()=>({q:new T.Quaternion(),p:new T.Vector3()}));M.core=makeBody(M.rig);M.v=new T.Vector3();stats.builds++;return M;}
function find(r){const g=r.scene.children.find(o=>o.visible&&o.name==='r1305-hwando-3d-shared');if(!g)return null;if(rig&&rig.g===g&&rig.model.parent&&rig.mount.parent&&g.getObjectByName('r1313-hwando-weapon')===rig.mount)return tassel(rig);return tassel(rig=build(r.T,g));}
// 칼 술(새 칼의 TasselPivot)은 칼 파일이 늦게 붙으므로 보일 때 잇는다. 칼 묶음 안에서 술까지는 돌림 없이 자리와 크기만 다르다
function tassel(M){if(!M||!M.cuffs||M.tassel?.parent)return M;const o=M.mount.getObjectByName('TasselPivot');if(!o)return M;let p=vec(o.position);for(let a=o.parent;a&&a!==M.mount;a=a.parent)p=add(vec(a.position),[p[0]*a.scale.x,p[1]*a.scale.y,p[2]*a.scale.z]);M.rig.tassel=mul(p,M.mount.scale.x);M.tassel=o;M.nodes.push(o);M.save.push({q:new M.T.Quaternion(),p:new M.T.Vector3()});return M;}
// 지금 공격(R1347 이 고른 동작·시각): 표의 손 자리·칼날 방향, 지금 칼날(R1347 이 다 섞인 뒤), 칼등이 볼 쪽(칼날이 가는 반대쪽)
// 칼등이 볼 쪽 = 칼날이 가는 반대쪽
const edgeBack=(at,s)=>{const e=.003;return mul(unit(sub(at(s+e).dir,at(s-e).dir),[0,-1,0]),-1);};
// R1347 의 베기 빠르기(움직인 양 = x²(1.6−.6x))를 거꾸로: 움직인 양의 몫 f → 그 자세가 나오는 때
const unease=f=>{let a=0,b=1;for(let i=0;i<18;i++){const x=(a+b)/2;if(x*x*(1.6-.6*x)<f)a=x;else b=x;}return f<=0?0:f>=1?1:(a+b)/2;};
const heavyOf=(k,b)=>{if(!k||!b)return null;const w=G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.swing(),null),h=w&&w.heavy;return h&&fin(h.rest)&&Math.abs(w.at-k.at)<.05?h:null;};
function attackInfo(M){const C=combo();if(!C||!C.on())return null;const L=C.inspect().last?.hwando;if(!L||!L.move||!fin(L.t))return null;const P=C.pure,k=C.current('hwando'),i=P.MOVES.findIndex(m=>m.id===L.move),mv=P.MOVES[i];if(!mv)return null;
 const E=mv.strike*ATK,at=s=>P.sample('hwando',i,s/ATK),N=M.N,Q=o=>arr(o.quaternion);let bl=null;
 if(L.w>.98){let q=qm(Q(M.model),M.up);for(const b of [N.pel,N.chest,N.armR,N.foreR,M.mount.parent,M.mount])q=qm(q,Q(b));bl=unit(qv(q,[Math.sin(CURVE),Math.cos(CURVE),0]));}
 const S0=(mv.strike-P.CUT)*ATK;const hv=heavyOf(k,L.beat);return {id:(k?k.at:'p')+':'+i,move:L.move,beat:L.beat||null,heavy:hv?Math.max(.001,smooth(0,HEAVY.rise,L.beat.age)):0,tau:L.t*ATK,start:S0,strike:E,stay:P.HOLD*ATK+(hv?hv.rest*HEAVY.hold:0),at,path:f=>at(S0+(E-S0)*unease(f)),blade:bl,
  spine:s=>edgeBack(at,s)};}
// 이어 치면 나올 다음 동작과 그 움츠림 자세(R1347 은 1.6초 안에 이어 치면 다음 동작을 낸다)
let ready=null;
const near=()=>G(()=>{const p=player,R=(HEROES.hwando.range||3)+.8;return room.enemies.some(e=>e&&e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<R);},false);
// 무엇을 바라보는가, 얼마나 다쳤는가: 다른 영웅과 같은 셈(hero-motion 의 gaze·wounded)
const FACE_UP=20;/* 카메라를 볼 때 얼굴이 들려 있을 높이(도, R2916) */
const seen={};function eyes(p,now,fell){const h=window.__STORYWORLD_HERO_R1600__,f=h?.pure;if(!f?.gaze||!p||fell||h.alive?.on()===false)return{look:NaN,wound:0,face:0};const w=go.w,e=f.gaze(seen,{x:+p.x,y:+p.y,calm:false,moving:!!p.moving},G(()=>room.enemies,null),now,w&&now-w.at<.9?w.target:null);return{look:e?e.at:NaN,wound:f.wounded({hp:+p.hp,maxHp:G(()=>maxHP(),0)||+p.maxHp}),face:FACE_UP};}
function nextInfo(now){const C=combo(),k=C&&C.on()?C.current('hwando'):null;if(!k||!(now-k.at>=0&&now-k.at<1.6))return null;const P=C.pure,i=(k.idx+1)%P.MOVES.length;if(ready&&ready.i===i){ready.on=near();return ready;}
 const mv=P.MOVES[i],S0=(mv.strike-P.CUT)*ATK,at=s=>P.sample('hwando',i,s/ATK),q=at(S0);return ready={i,on:near(),move:mv.id,ready:{at:q.at,dir:q.dir,pole:q.pole,spine:edgeBack(at,S0+.006)}};}
// 칼날이 보는 축과 나란해 점으로 보이거나 아래팔과 한 줄이 되지 않게(R1320 의 규칙을 그대로 쓴다)
function viewOf(M,cam){if(!cam)return null;const c=cam.getWorldDirection(M.v),a=-(M.g.rotation.y+(M.extra||0)),s=Math.sin(a),k=Math.cos(a);return unit([c.x*k+c.z*s,c.y,c.z*k-c.x*s]);}
// soft(다음 베기의 움츠림 쪽으로 흘러가는 자세): 화면 축에 바싹 붙은 칼날일수록 덜 비키고, 많아야 .75 까지만 비킨다. 다 비키면 다음 베기가 시작될 때(움츠림은 비키지 않는다) 칼날이 9도 되돌아가고, .65 아래면 손목이 48도 넘게 비틀린다
function clearer(ax){const S=window.__STORYWORLD_HERO_STANCE_R1320__,f=S&&S.pure&&S.pure.follow;if(!f||!ax)return null;return (d,fore,soft)=>{const z=f(d,ax,35*D,null,0,{ax:fore,ref:CARRY.dir,min:33*D});return soft?slerpV(d,z,.75*smooth(10*D,26*D,Math.acos(Math.min(1,Math.abs(dot(unit(d),unit(ax))))))):z;};}
function write(M,p){const N=M.N,set=(b,parent,q)=>{const v=qm(qi(parent),q);b.quaternion.set(v[0],v[1],v[2],v[3]);};{const e=(M.extra||0)/2;M.model.quaternion.set(0,Math.sin(e),0,Math.cos(e));}M.model.position.y=M.baseY;
 const qp=qm(p.qp,M.q.pel),qc=qm(p.qc,M.q.chest),pos=qv(qi(M.up),sub(p.pel,M.at));N.pel.position.set(pos[0],pos[1],pos[2]);set(N.pel,M.up,qp);set(N.chest,qp,qc);set(N.head,qc,qm(p.qh,M.q.head));set(N.armL,qc,p.al);set(N.foreL,p.al,p.fl);set(N.armR,qc,p.ar);set(N.foreR,p.ar,p.fr);
 for(const s of ['L','R']){const l=p.legs[s];set(N['th'+s],qp,l.th);set(N['sh'+s],l.th,l.sh);set(N['so'+s],l.sh,l.so);}
 if(M.handR&&p.hr)set(M.handR,p.fr,p.hr);if(M.handL&&p.hl)set(M.handL,p.fl,p.hl);if(M.hems&&p.hem)M.hems.forEach((b,i)=>{const h=p.hem[i],a=add(M.hemp[i],qv(qi(qp),h.at));set(b,qp,qm(h.q,qm(p.qp,M.hemq[i])));b.position.set(a[0],a[1],a[2]);});
 if(M.cuffs&&p.cl){set(M.cuffs[0],p.fl,p.cl);set(M.cuffs[1],p.fr,p.cr);}if(M.tassel&&p.ts)set(M.tassel,p.w,p.ts);
 M.mount.userData.r1585Cut=p.cut??null;const so=M.mount.parent,sq=qm(p.fr,arr(so.quaternion)),grip=p.grip?qv(qi(p.fr),p.grip):M.grip;set(M.mount,sq,p.w);const m=qv(qi(arr(so.quaternion)),sub(grip,vec(so.position)));M.mount.position.set(m[0],m[1],m[2]);M.model.updateMatrixWorld(true);}
// 기술 동작(hwando-acts-r1585.js)은 칼집 자리를 잰 새 몸에서만. 그 베기 마디는 R1347 의 칼길을 때만 바꿔 쓴다
const acts=M=>{const X=M.rig.mouth&&window.__STORYWORLD_HWANDO_ACTS_R1585__;return X&&X.on()?X:null;};
function beat(c){const P=combo().pure,i=Math.max(0,P.MOVES.findIndex(m=>m.id===c.move)),mv=P.MOVES[i],E=mv.strike*ATK,S0=(mv.strike-P.CUT)*ATK,at=s=>P.sample('hwando',i,s/ATK);return {id:c.id,move:mv.id,tau:c.tau,from:c.from,start:S0,strike:E,stay:c.stay,at,path:f=>at(S0+(E-S0)*unease(f)),blade:c.tau>S0-.02?at(clamp(c.tau,S0,E)).dir:null,spine:s=>edgeBack(at,s)};}
// 이름으로 고른 베기의 움츠림 자세(nextInfo 와 같은 셈)
function poise(move){const P=combo().pure,i=Math.max(0,P.MOVES.findIndex(m=>m.id===move)),S0=(P.MOVES[i].strike-P.CUT)*ATK,at=s=>P.sample('hwando',i,s/ATK),q=at(S0);return {at:q.at,dir:q.dir,pole:q.pole,spine:edgeBack(at,S0+.006)};}
// ── 어깨 빛 ── 공용 3D 영웅(R1302)은 빛 네모를 '이 장면을 그리기 시작할 때'의 머리 자리와 몸 방향으로 적어 둔다. 그 뒤 몸이 적 쪽으로 돌고(R1314) 새 자세가 머리를 옮기면
//  네모가 몸에 붙어 같이 돌아 얼굴 앞을 지나가고 옆으로 선 실처럼 보였다 → 새 머리 자리로 옮기고, 적힌 뒤 더 돈 만큼 되돌린다(늘 화면 왼쪽 어깨 옆에서 카메라를 본다. EGO 의 R2061 과 같은 셈)
const HALO=y=>clamp(y,1.02,1.75);/* R1302 가 빛 높이를 자르는 한도와 같다 */
function haloOf(M){let o=M.halo;if(!o||o.parent!==M.g){o=M.halo=M.g.children.find(c=>c.name==='hero-spirit-light-batch')||null;M.haloV=null;}return o&&o.geometry?.attributes?.position?o:null;}
const headIn=(M,v)=>{M.N.head.getWorldPosition(v);return M.g.worldToLocal(v);};
// 새로 적힌 네모면 그때의 머리 자리를 적어 둔다(아직 아무도 자세를 바꾸기 전에 부른다)
function haloFrom(M){const o=haloOf(M);if(!o)return;const v=o.geometry.attributes.position.version;if(v!==M.haloV){M.haloV=v;headIn(M,M.haloAt||(M.haloAt=new M.T.Vector3()));}}
// 네모가 적힌 뒤 몸이 돈 만큼(되돌릴 각): 적힐 때의 몸 방향은 남아 있지 않아 네모에서 되읽는다. 네모의 앞은 그때 몸에서 본 카메라 쪽이다
function haloTurn(p,cam,yaw){if(!cam||Math.hypot(cam[8],cam[10])<1e-3)return 0;const f=cross([p[3]-p[0],p[4]-p[1],p[5]-p[2]],[p[9]-p[0],p[10]-p[1],p[11]-p[2]]);if(!(f[0]*f[0]+f[2]*f[2]>1e-12))return 0;const a=wrap(Math.atan2(cam[8],cam[10])-Math.atan2(f[0],f[2])-yaw);return fin(a)?a:0;}
function haloTo(M,cam){const o=haloOf(M),l=M.haloAt;if(!o||!l)return;const v=headIn(M,M.haloNow||(M.haloNow=new M.T.Vector3())),a=haloTurn(o.geometry.attributes.position.array,cam?.matrixWorld?.elements,M.g.rotation.y),c=Math.cos(a),n=Math.sin(a);
 o.quaternion.set(0,Math.sin(a/2),0,Math.cos(a/2));o.position.set(v.x-(l.x*c+l.z*n),HALO(v.y)-HALO(l.y),v.z-(l.z*c-l.x*n));o.updateMatrixWorld(true);window.__STORYWORLD_HERO_LOOK_R1600__?.soul?.(M.T,o,G(()=>time,NaN),cam);/* 납작한 점 대신 일렁이는 혼불(R1614) */}
function haloBack(M){const o=M.halo;if(!o||!M.haloAt)return;o.quaternion.set(0,0,0,1);o.position.set(0,0,0);o.updateMatrixWorld(true);}
let applied=null;
// ── 내딛기 ── 게임은 벨 때 영웅을 적 쪽으로 옮겨 그린다(R1553, 그리는 동안만 — 판정 자리는 그대로). 예전에는 벨 때마다 온몸이 .4m 밀려 나갔다가 한 장면에 되돌아왔다.
//  환도는 여기서 자리를 정해 R1553 에 돌려준다: 첫 칼에 한 걸음(STRIDE m) 나아가고, 이어 베는 동안 앞에 머물고, REST 초 동안 다음 칼이 없으면 뒷걸음으로 물러선다. 적의 몸·벽 앞에서는 그만큼 덜 간다.
const STRIDE=.38,REST=.54,go={id:null,now:NaN,room:null,out:false,w:null,x:[0,0],skid:[0,0],seg:null};
// 한 마디: 때 t 부터 T 초 동안 a(빠르기 v)에서 b 로. 시작 전에는 앞 마디를 따른다
function goAt(t,s=go.seg){if(!s)return [0,0];if(t<s.t)return s.old?goAt(t,s.old):s.a;const u=clamp((t-s.t)/s.T,0,1),e=flow(u,s.p,s.q),h=s.T*u*(1-u)*(1-u);return [0,1].map(i=>s.a[i]+(s.b[i]-s.a[i])*e+s.v[i]*h);}
function goTo(t,b,T,p,q){const a=goAt(t),z=goAt(t-1e-3),old=go.seg&&{...go.seg,old:null};go.seg={t,T,a,v:[0,1].map(i=>(a[i]-z[i])/1e-3),b,p,q,old};go.out=Math.hypot(...b)>1e-6;}
// ── 밀려남(R4145) ── 크게 맞거나 막으면 보이는 몸이 때린 쪽 반대로 끌려 나갔다가(두 발이 땅을 끈다) 걸어서 게임 자리로 돌아온다. 판정 자리는 그대로다. [거리(모델 m), 끌리는 시간, 돌아오기 시작하는 때, 돌아오는 시간]
const KNOCK={i:[.10,.12,.30,.24],j:[.46,.20,.60,.46],k:[.42,.20,.60,.46],b:[.08,.10,.22,.24],n:[.36,.18,.50,.42]},kn={x:[0,0],push:[0,0],skid:[0,0],t:NaN},add2=(a,b)=>[a[0]+b[0],a[1]+b[1]];let knock=null;
const knockAt=t=>{if(!knock||t<knock.at)return kn.x;const u=clamp((t-knock.at)/knock.T,0,1),o=1-(1-u)*(1-u),b=t>knock.back?flow(Math.min(1,(t-knock.back)/knock.B)):0;return [0,1].map(i=>(knock.a[i]+(knock.d[i]-knock.a[i])*o)*(1-b));};
function knockGo(kind,t,x,y,k){const q=KNOCK[kind],l=Math.hypot(x,y),p=player;if(!q||!(l>.01))return;let d=[0,0];for(const f of [1,.75,.5,.25]){const v=[-x/l*q[0]*k*f,-y/l*q[0]*k*f];if(typeof blocked==='function'&&blocked(p.x+v[0],p.y+v[1],.23))continue;d=[v[0]/k,v[1]/k];break;}
 knock={at:t,T:q[1],back:t+q[2],B:q[3],a:kn.x.slice(),d};}
// 이번 장면에 움직인 만큼을, 끌리는 동안은 발까지 함께 미는 몫(skid)으로, 돌아올 때는 걷는 몫(push)으로 나눈다. 걷거나 기술을 쓰면 곧바로 돌아오기 시작한다
function knockStep(t,free){if(!knock){kn.t=t;return;}if(free&&t<knock.back){const a=knockAt(t);knock={at:t-1,T:.01,back:t,B:.30,a,d:a};}const drag=kn.t<knock.at+knock.T,x=knockAt(t),to=drag?kn.skid:kn.push;for(const i of [0,1])to[i]+=x[i]-kn.x[i];kn.x=x;kn.t=t;if(t>=knock.back+knock.B){for(const i of [0,1])kn.push[i]-=kn.x[i];kn.x=[0,0];knock=null;}}
const goHome=()=>{knock=null;kn.x=[0,0];go.seg=null;go.out=false;go.x=[0,0];};
function goalOf(M,at,yaw){const p=player,k=M.g.scale.y||1,d=[Math.sin(yaw),Math.cos(yaw)],e=go.w&&Math.abs(go.w.at-at)<.1?go.w.target:null,x=goAt(at);let L=STRIDE*k;if(e&&e.hp>0)L=Math.min(L,Math.max(0,Math.hypot(e.x-p.x,e.y-p.y)-(+e.radius||.3)-.35));
 for(const q of [1,.75,.5,.25,0]){const v=[d[0]*L*q,d[1]*L*q];if(q&&typeof blocked==='function'&&blocked(p.x+v[0],p.y+v[1],.23))continue;const g=[v[0]/k-x[0],v[1]/k-x[1]],l=Math.hypot(...g),s=l>.5?.5/l:1;return [x[0]+g[0]*s,x[1]+g[1]*s];}}
// R1553 이 영웅을 그리기 직전에 부른다(w = R1552 의 마지막 휘두름). 돌려주는 값: 더할 자리(칸), null = 안 옮김, undefined = 이 몸은 맡지 않음
function advance(w){const p=G(()=>player,null),C=combo(),t=G(()=>time,NaN);if(!on||!rig||!p||p!==mainP||p.hero!=='hwando'||!C||!C.on()||!fin(t))return undefined;
 const here=G(()=>room,null);if(!(t>=go.now-1e-6&&t-go.now<.5)||here!==go.room)goHome();go.room=here;go.w=w||null;
 if(go.out){const c=C.current('hwando'),age=c?t-c.at:9;if(p.moving||p.skillAnim>0||p.dashAnim>0||!(p.hp>0))goTo(t,[0,0],.32,.4,.4);else if(age>=REST)goTo(c.at+REST,[0,0],.5,.4,.45);}
 go.now=t;go.x=goAt(t);const k=rig.g.scale.y||1,X=acts(rig),s=X&&X.drift();go.skid=s||[0,0];knockStep(t,p.moving||p.skillAnim>0||p.dashAnim>0||!(p.hp>0));const x=[go.x[0]+go.skid[0]+kn.x[0],go.x[1]+go.skid[1]+kn.x[1]];return Math.hypot(...x)>1e-4?[x[0]*k,x[1]*k]:null;}
function before(scene){applied=null;if(!on)return;const r=host();if(!r||r.scene!==scene)return;const M=find(r);if(!M)return;applied=M;M.nodes.forEach((o,i)=>{M.save[i].q.copy(o.quaternion);M.save[i].p.copy(o.position);});M.baseY=M.model.position.y;haloFrom(M);}
// 게임은 한 화면을 세 번에 나눠 그린다(바닥 → 영웅 → 맨 앞). R1347 의 칼 시계는 첫 번째에서 아직 앞 장면 값이라 거기서 자세를 재면 온몸이 한 장면 늦는다(초당 20장이면 50ms)
//  → 영웅이 안 보이는 그리기에는 앞 장면 자세를 그대로 두고, 영웅이 보이는 첫 그리기에서 새 자세를 잰다
function draw(cam){const M=applied;if(!M)return;const C=combo();if(!C||!C.on()){applied=null;M.core.forget();return;}
 if(cam?.layers&&!(cam.layers.mask&M.g.layers.mask)){if(M.pose)write(M,M.pose);else applied=null;return;}
 const X0=acts(M),game=G(()=>typeof time==='number'?time:undefined,performance.now()/1000),now=X0?X0.clock():game,k=M.g.scale.y||1,P=G(()=>player,null);mainP=P;/* now = 몸의 시계: 쓰러져 게임 시간이 멈춘 동안에는 실제 시간만큼 더 간다 */
 // 점검·사진용 자세 고르기(R1347 preview): 베기 때가 시간과 따로 움직이면 이음·관성 없이 고른 자세를 그대로 보여 준다(보통 때는 베기 때가 이번이나 앞 장면의 시간만큼 간다)
 const fell=!!P&&!(P.hp>0)&&!!X0,c0=attackInfo(M),c=fell?null:c0,dt=now-(M.drawn??now),was=M.cut,off=x=>Math.min(Math.abs(x-dt),Math.abs(x-M.step)),posing=!!c&&!c.beat/* 누름 표를 따르는 베기(R2579)는 간격이 짧으면 드는 동안 시간보다 빨리 간다 → 고른 자세가 아니다. 고른 자세로 보면 이음과 관성을 꺼서 몸과 발이 튀었다 */&&c.id!==M.spent/* 쓰러지느라 끊긴 베기는 되살아난 순간 도중부터 다시 보여도 고른 자세가 아니다: 누운 몸이 한 장면 서 있는 자세로 튀었다 */&&dt<.1&&(was&&was.id===c.id?(c.tau===was.tau&&dt===0?M.posing:off(c.tau-was.tau)>.006):c.tau>Math.max(dt,M.step)+.03),turn=posing!==M.posing||posing&&(!was||was.id!==c.id||was.tau!==c.tau);
 if(M.drawn!==now||!M.pose||turn){const f=G(()=>window.__STORYWORLD_FACE3D_R1314__.inspect().last?.target,null);
  if(hurtAt&&hurtAt.p===P){const h=hurtAt;hurtAt=null;const x=h.x-P.x,y=h.y-P.y,l=Math.hypot(x,y),ry=M.g.rotation.y+(M.extra||0),s=Math.sin(ry),cs=Math.cos(ry),m=l>.01?[x*cs-y*s,0,x*s+y*cs]:[0,0,1];
   /* R4145: 베거나 기술을 쓰는 중이 아니고 앞에서 온 것이면 온몸으로 답한다(맞기·막기·받아치기 동작). 그때 용수철은 떨림만 보탠다 */const swinging=c&&c.id!==M.spent&&c.tau<=c.strike+c.stay+.08,front=m[2]>-.35*l;if(h.kind==='j'&&!front)h.kind='k';const big=h.kind&&!swinging&&!fell&&X0&&X0.react&&(front||h.kind!=='i')&&(h.kind!=='i'||!P.moving)&&X0.react(P,h.kind,Math.atan2(x,y));
   if(big&&!P.moving)knockGo(h.kind,game,x,y,k);if(h.kind!=='p')M.core.struck(m,h.k*(big?.45:1),big?{...REEL,step:9}:REEL);stats.hits++;}
  // 기술(R1585): 지금 시전의 자세와, 게임이 정한 몸 방향에서 더 돌아설 각. 끝나면 더 돈 각을 부드럽게 거둔다
  const now0=X0&&!posing?X0.current({base:M.g.rotation.y,extra:M.extra||0,shown:M.shown,attack:c?game-c.tau:null,busy:!!c&&c.tau<=c.strike+c.stay+.06,dt:Math.max(0,dt)}):null,act=now0&&!now0.rest?now0:null,e0=M.extra||0;if(now0&&now0.rest)M.extra=now0.extra;/* 기술이 끝나고 서 있는 동안은 겨눴던 쪽을 그대로 본다 */else if(act){if(act.cut)act.cut=beat(act.cut);M.extra=act.extra;}else{M.extra=wrap(e0)*Math.exp(-11*Math.max(0,dt));if(Math.abs(M.extra)<1e-4)M.extra=0;}
  if(act&&c&&/^d\d/.test(act.id)||fell&&c0)M.spent=c0.id;/* 막느라 끊은 베기는 막기를 풀어도 이어 보여 주지 않는다: 남은 끝자락만 튀어나왔다 */
  /* 골반·가슴이 늦게 따라 도는 것은 화면에 보이는 몸이 돈 만큼만 본다(기술이 일부러 도는 yawAt 은 빼고). 게임이 정한 방향을 보면, 등 뒤로 기술이나 점멸을 쓰는 순간 몸은 아직 안 도는데 몸통만 한 장면에 16도 돌아 칼 쥔 손이 24cm 튀었다 */
  const spun=act&&act.yawAt&&M.spin&&M.spin.id===act.id?wrap(act.yawAt(act.tau)-act.yawAt(M.spin.tau)):0;M.spin=act?{id:act.id,tau:act.tau}:null;
  const ax=viewOf(M,host()?.camera),walk=go.now===game&&!posing&&!M.posing;if(walk&&c&&c.id!==go.id){go.id=c.id;const at=game-(c.beat?c.beat.age:c.tau);goTo(at+.02,goalOf(M,at,fin(f)?f:M.g.rotation.y),c.beat?clamp(c.beat.lead-.02,.08,.215):.215,.4,.4);}
  M.pose=M.core.step({now,fell,push:walk?add2(go.x,kn.push):kn.push.slice(),skid:walk&&(!P.moving||X0&&X0.gliding&&X0.gliding())?sub2(add2(go.skid,kn.skid),M.skid||kn.skid):null/* 미끄러지다 걷기 시작하면 남은 미끄러짐도 걸음으로 친다 → 두 다리가 몸의 진짜 빠르기로 걷는다 */,later:walk&&(go.seg||knock)&&!(go.out&&(P.moving||P.skillAnim>0||P.dashAnim>0))/* 달리며 벤 첫 장면에 잡힌 내딛기는 다음 장면에 거둔다: 그걸 믿고 디딜 자리를 옮기면 뜬 발이 한 장면에 30cm 앞으로 튀었다 되돌아온다 */?s=>add2(sub2(goAt(game+s),go.x),sub2(knockAt(game+s),kn.x)):null,still:posing||M.posing,root:[M.g.position.x/k,M.g.position.z/k],yaw:M.g.rotation.y+M.extra,turned:spun,act,rest:!!M.acted,cut:c&&c.id===M.spent&&!act?null:c,next:act?null:nextInfo(game),aim:act?null:fin(f)?f:null,calm:!near(),...eyes(P,game,fell),view:ax,clear:clearer(ax)});M.acted=!!act;M.sk=act&&act.cut?{at:now,id:act.cut.move,key:act.cut.id,hit:act.cut.tau-act.cut.strike}:null/* 지금 기술이 베는 중이면 그 칼(R4147, 먹 자국이 읽는다) */;M.shown=M.g.rotation.y+M.extra;M.skid=add2(walk?go.skid:[0,0],kn.skid);if(dt>0)M.step=dt;M.cut=c&&{id:c.id,tau:c.tau};M.posing=posing;M.drawn=now;stats.frames++;}
 write(M,M.pose);M.low=fell||M.spin&&/^u\d/.test(M.spin.id)?down(M):null;haloTo(M,host()?.camera);}
function undo(){const M=applied;if(!M)return;applied=null;M.nodes.forEach((o,i)=>{o.quaternion.copy(M.save[i].q);o.position.copy(M.save[i].p);});M.model.updateMatrixWorld(true);haloBack(M);}
// 맨 바깥에 붙는다: 검술(R1347)과 칼끝 기록(R1353)이 이 장면에 붙은 뒤
function hook(){const r=host();if(!r||r.scene===hooked)return;const C=combo(),A=window.__STORYWORLD_HWANDO_ARC_FOLLOW_R1353__;if(!C||!(C.inspect().hooks>0)||A&&!(A.inspect().hooks>0))return;
 const s=r.scene,pb=s.onBeforeRender,pa=s.onAfterRender;s.onBeforeRender=function(...a){try{before(s);}catch(e){applied=null;fail(e);}try{return pb?.apply(this,a);}finally{try{draw(a[2]);}catch(e){fail(e);try{undo();}catch(_){}}}};
 s.onAfterRender=function(...a){try{return pa?.apply(this,a);}finally{try{undo();}catch(e){fail(e);}}};hooked=s;stats.hooks++;}
// 맞은 순간: 때린 쪽 자리와 잃은 체력. 게임이 '맞음'이라고 답한 피해에만 움찔한다(무시·막음·빗나감은 체력이 맞춰지며 줄어도 제외)
function spot(s){if(!s||typeof s!=='object')return null;if(fin(s.x)&&fin(s.y))return s;const o=s.owner??s.enemy??s.attacker;if(o&&typeof o==='object'&&fin(o.x)&&fin(o.y))return o;const id=typeof o==='string'?o:null;return id?G(()=>room.enemies.find(e=>e.id===id),null)||null:null;}
try{if(typeof hurt==='function'){const base=hurt,w=function(damage,source,...a){const p=G(()=>player,null),h=p?.hp,r=base.call(this,damage,source,...a);try{if(on&&!source?.r87ThornDot/* 가시가 조금씩 깎는 피해: 몸이 움찔하면 진짜 맞은 순간이 묻힌다(R4151) */&&p&&p===mainP&&p.hero==='hwando'&&(r==='revived'||r==='parried'||r==='hit'&&p.hp<h)){const s=spot(source),max=Math.max(1,G(()=>maxHP(),0)||p.maxHp||100),q=r==='revived'?1:(Math.min(h,max)-p.hp)/max;const mv=source?.attack?.r4093?.move,big=mv==='sweep'||mv==='crush';hurtAt={p,x:s?s.x:p.x,y:s?s.y:p.y,k:clamp(.55+4*q,.55,1.35),kind:r==='parried'?'p':r==='revived'?null:p.guard?(big||q>=.08?'n':'b'):big||q>=.13?'j':q>=.035?'i':null/* 스친 피해는 용수철만 */};}}catch(e){fail(e);}return r;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hurt=w;}}catch(e){fail(e);}
(function loop(){try{hook();}catch(e){fail(e);}requestAnimationFrame(loop);})();
// 발밑 그늘(hero-feet-r1582.js)이 읽는 발바닥 자리(게임 좌표). 디딘 발은 땅에 박혀 있어 한 장면 늦게 읽어도 어긋나지 않는다
//  몸의 시계로 견준다: 쓰러져 있던 만큼 게임 시간보다 앞서 가므로, 게임 시간과 견주면 한 번 되살아난 뒤로는 늘 '지난 자리'로 보여 발 그늘이 사라졌다
const clockOf=M=>{const X=acts(M);return X?X.clock():G(()=>time,NaN);};
function soles(){const M=rig;if(!on||!M||!M.pose||!(Math.abs(clockOf(M)-M.drawn)<.1))return null;const k=M.g.scale.y||1;return M.core.soles().map(s=>({...s,x:s.x*k,y:s.y*k,l:s.l*k}));}
// 쓰러지거나 일어나는 동안 같은 파일이 읽는 몸 토막: 뼈 양 끝의 자리와 높이(모델 m), 굵기. lie = 누운 정도(골반 높이로 잰다), root = 몸이 서 있던 자리
const RODS=[['pel','chest',.15],['chest','head',.13],['thL','shL',.08],['thR','shR',.08],['shL','soL',.06],['shR','soR',.06],['armL','foreL',.055],['armR','foreR',.055],['foreL','handL',.05],['foreR','handR',.05]];
function down(M){const k=M.g.scale.y||1,v=M.v,y0=M.g.position.y,at=o=>{o.getWorldPosition(v);return [v.x/k,(v.y-y0)/k,v.z/k];},P={handL:M.handL&&at(M.handL),handR:M.handR&&at(M.handR)};for(const n in M.N)P[n]=at(M.N[n]);
 {/* 머리뼈는 목에 있다 → 정수리 쪽으로 늘린다 */const d=sub(P.head,P.chest);P.head=add(P.head,mul(d,.13/(len(d)||1)));}
 const q=M.mount.getWorldQuaternion(M.dq||(M.dq=new M.T.Quaternion())),grip=at(M.mount);return {k,root:[M.g.position.x/k,M.g.position.z/k],lie:clamp((.62-P.pel[1])/.42,0,1),rods:RODS.filter(r=>P[r[0]]&&P[r[1]]).map(([a,b,r])=>[...P[a],...P[b],r]),blade:[...grip,...add(grip,mul(qv(arr(q),TIPWAY),VIEW.len)),.03]};}
function lying(){const M=rig;return on&&M&&M.low&&Math.abs(clockOf(M)-M.drawn)<.1?M.low:null;}
window.__STORYWORLD_HWANDO_MOTION_R1581__=Object.freeze({revision:REV,soles,lying,advance,skillCut:()=>on&&rig&&rig.sk&&rig.sk.at===rig.drawn?rig.sk:null,on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(rig)rig.core.forget();return on;},
 pure:Object.freeze({gait,capture,footPath,cyc,CUTS,guard,makeBody}),
 /* 다른 무대가 같은 몸을 쓰기 위한 묶음(hwando-tower-r1586.js) */kit:Object.freeze({build,write,tassel,beat,poise,ready:()=>!!combo(),math:Object.freeze({qv,qm,qi,qe,ql,qn,unit,turn,flow,TIPWAY})}),inspect:()=>({revision:REV,on,...stats,state:rig?rig.core.state():null,lastError})});
})();
