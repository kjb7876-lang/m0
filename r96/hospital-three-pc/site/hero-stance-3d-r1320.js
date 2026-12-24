// R1320 3D 영웅 무기 쥔 자세 — 환도·EGO 검 세워 들기, 기억사수 견착, 미카엘라 봉 쥐기.
//  · 사용자 11-26: "검을 이런 파란색 처럼 들어야지 자연스럽게"(환도 영웅: 손에서 앞·위로 비스듬히 세운 검),
//    "기억사수 총 쏠 때 개머리판 부분 어깨에 견착하고 진짜 군인처럼",
//    "미카엘라도 옆에서 봤을 때는 봉을 잡고 있는 게 아니라 봉이 그냥 손에 붙어있는 느낌이라 부자연스러워".
//  · 원인(실측): R1318 은 무기 손잡이를 손 뼈(Weapon_Socket) 원점에 붙였는데, 이 리그의 손 뼈는 손목 끝이고 주먹 살은 거기서
//    미카엘라 13cm·기억사수 10cm·환도 13cm 떨어져 있다 → 무기가 주먹 옆을 스쳐 '붙어 있는' 것처럼 보였다. 팔은 늘어뜨린 채라 검이 땅으로 처졌다.
//  · 고침: 렌더 직전(scene.onBeforeRender)에 ① 무기 손잡이를 주먹 살 무게중심으로 옮기고 ② 영웅별 자세 표대로 무기 자리·방향을 몸 기준으로 정한 뒤
//    ③ 팔 두 뼈 IK 로 주먹을 그 손잡이에 가져간다(기억사수는 왼손도 총열 덮개로, 가슴을 틀어 어깨를 내준다). 렌더가 끝나면 뼈·무기 값을 되돌린다
//    — 정령·판정·다른 검사가 보는 값(R1313 표·애니메이션)은 그대로다. 손·손가락 뼈가 없어 손가락 모양은 바꾸지 못한다.
//  · 환도·EGO: 대기·걷기에만(공격은 원래 베기 모션, 가중치로 부드럽게 넘어감). EGO 는 환도 틀이라 같은 자세로 맞춘다.
//    기억사수: 대기·걷기 = 총구를 내린 두 손 대기, 공격 = 어깨 견착 조준. 미카엘라: 대기·걷기 = 팔꿈치를 굽혀 봉을 세워 쥠, 공격 = 봉을 앞으로 내밈.
//  · R1320b(심사 지적 'EGO 정면 공격이 빈손처럼 보임'): 칼날이 카메라 축과 거의 나란하면(실측 10°) 화면에서 점으로 줄어 사라진다
//    → 환도·EGO 는 대기·공격 내내 칼날을 카메라 축에서 view(°) 넘게 벌려 준다(손잡이는 주먹에 둔 채 칼만 돌림).
//  · R1348(사용자 11-26 14:13Z "환도 손에 잘 쥐어서 모션 동작 자연스러워야한다"): 실측 ① 원래 베기 모션에서 칼날과 아래팔이 3~25°로 거의 일직선
//    — 손목이 꺾이지 않은 채 팔 끝에 막대를 붙인 모양(사람 손목은 칼을 쥐면 칼날이 아래팔과 45° 넘게 벌어진다). ② 대기↔공격이 섞이는 순간 주먹이 칼자루에서 9cm 떨어졌다.
//    → ① 칼날이 아래팔과 wrist[0]° 보다 가까우면 손목을 꺾듯 칼을 손잡이(주먹) 둘레로 돌려 그 각까지 벌린다. 벌리는 쪽은 칼날이 이미 벗어난 쪽,
//      거의 일직선이면 R1313 표 자세의 칼날 쪽(손목이 꺾이는 쪽)으로 이어지게 섞어 프레임 사이에 뛰지 않는다. 각이 충분하면 원래 모션 그대로.
//      (팔꿈치를 어깨→주먹 축으로 돌리는 방법도 재 봤지만 팔을 뻗은 끝 동작에서는 각이 13°→17° 밖에 안 벌어지고 팔꿈치가 크게 흔들려 버렸다.)
//    ② 대기↔공격을 섞는 동안에도 칼자루를 늘 주먹에 둔다.
//  · hwando-3d-r1302.js(해시 고정)·R1313 표는 건드리지 않는다. 끄기: localStorage storyworld.r1320.stance=off.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_STANCE_R1320__)return;
const REV='R1351-hero-stance-5+R1360',KEY='storyworld.r1320.stance',NAME=/^r1305-([a-z]+)-3d-shared$/,DEG=Math.PI/180;
// 좌표: 영웅 모델(+Z 앞, +Y 위, 오른손 −X, 키 약 1.75). at = 오른 어깨 뼈에서 잰 자리, dir = 무기 길이 방향(칼끝·총구·하트 쪽),
// side = 무기 +X 축이 향할 쪽(칼등·총 아래·하트 넓은 쪽), anchor = at 에 놓을 무기 자리(grip 손잡이, butt 개머리판 끝),
// pole = 팔꿈치가 향할 쪽, twist = 가슴을 위 축으로 튼 각(°), head = 머리 되돌림·숙임(°), left = 왼손도 무기를 받침.
const STANCES={
 hwando:{socket:'Weapon_Socket',view:34,wrist:[32],rest:{anchor:'grip',at:[.06,-.35,.29],dir:[.22,.78,.60],side:[0,1,0],pole:[-.5,-.6,-.6]}},
 ego:{socket:'Weapon_Socket_R',view:34,wrist:[32],rest:{anchor:'grip',at:[.06,-.35,.29],dir:[.22,.78,.60],side:[0,1,0],pole:[-.5,-.6,-.6]}},
 gunner:{socket:'Weapon_Socket_R',left:'Weapon_Socket_L',
  rest:{anchor:'butt',at:[.05,-.10,.08],dir:[.05,-.50,.86],side:[0,-1,0],pole:[-.5,-1,-.3],poleL:[.5,-1,0],twist:-14,head:[10,0]},
  attack:{anchor:'butt',at:[.05,-.03,.07],dir:[0,0,1],side:[0,-1,0],pole:[-.5,-1,-.3],poleL:[.5,-1,0],twist:-28,head:[22,8]}},
 michaela:{socket:'Weapon_Socket_R',
  rest:{anchor:'grip',at:[-.10,-.31,.19],dir:[-.16,1,.10],side:[1,0,0],pole:[-.6,-.4,-.7]},
  attack:{anchor:'grip',at:[.02,-.14,.38],dir:[0,.82,.57],side:[1,0,0],pole:[-.6,-.6,-.4]}},
 // R1378 네온·라우렌 창: 미카엘라 틀(대기 = 팔꿈치 굽혀 세워 쥠, 공격 = 앞으로 내밈). 창이라 공격 때 창끝을 조금 더 앞으로 눕혀 찌른다.
 //  view 30: 화면 정면(카메라 쪽)으로 찌르면 창이 카메라 축과 7°로 겹쳐 점이 된다(헤드리스 실측) → 환도·EGO 처럼 창만 손잡이 둘레로 30° 넘게 벌린다.
 neon:{socket:'Weapon_Socket_R',view:30,
  rest:{anchor:'grip',at:[-.10,-.31,.19],dir:[-.16,1,.10],side:[1,0,0],pole:[-.6,-.4,-.7]},
  attack:{anchor:'grip',at:[.02,-.14,.38],dir:[0,.6,.8],side:[1,0,0],pole:[-.6,-.6,-.4]}},
 lauren:{socket:'Weapon_Socket_R',view:30,
  rest:{anchor:'grip',at:[-.10,-.31,.19],dir:[-.16,1,.10],side:[1,0,0],pole:[-.6,-.4,-.7]},
  attack:{anchor:'grip',at:[.02,-.14,.38],dir:[0,.6,.8],side:[1,0,0],pole:[-.6,-.6,-.4]}}
};
const CUT_FADE=.03;// R1360: 빠른 베기 동안 들고 가는 화면 보정 몫이 원래 칼 쪽으로 줄어드는 시상수(게임초)
const VIEW_RATE=720;// 칼날 화면 보정 결과가 움직일 수 있는 최대 속도(°/게임초) — R1351
const stats={revision:REV,hooks:0,builds:0,frames:0,errors:0,last:{}};
let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,240);};
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}

// ── 순수 계산(검사용으로 내놓음) ──
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(a,fb=[0,1,0])=>{const l=len(a);return l>1e-9&&isFinite(l)?[a[0]/l,a[1]/l,a[2]/l]:fb.slice();};
const num=(v,d)=>Number.isFinite(+v)?+v:d;
// 두 뼈 IK: 어깨 a, 목표 t, 뼈 길이 l1·l2, 팔꿈치 쪽 pole → 팔꿈치 자리와 실제 손 자리(닿지 않으면 뻗은 채 목표 쪽).
function elbow(a,t,l1,l2,pole){
 l1=Math.max(1e-6,num(l1,0));l2=Math.max(1e-6,num(l2,0));let d=sub(t,a);const raw=len(d);const dn=unit(d,[0,-1,0]);
 const D=Math.max(Math.abs(l1-l2)+1e-5,Math.min(isFinite(raw)?raw:0,(l1+l2)*.999));
 let p=add(pole||[0,-1,0],dn,-dot(pole||[0,-1,0],dn));if(len(p)<1e-6){p=cross(dn,[1,0,0]);if(len(p)<1e-6)p=cross(dn,[0,0,1]);}p=unit(p);
 const c=Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))),s=Math.sqrt(1-c*c);
 const e=add(add(a,dn,l1*c),p,l1*s);return {elbow:e,hand:add(a,dn,D),reach:raw/(l1+l2)};
}
// 무기 축(+Y = dir, +X ≈ side) → 회전 행렬 열(X,Y,Z). side 가 dir 과 나란하면 다른 축으로 대신한다.
function basis(dir,side){const Y=unit(dir);let X=add(side,Y,-dot(side,Y));if(len(X)<1e-5){X=cross(Y,[0,0,1]);if(len(X)<1e-5)X=cross(Y,[1,0,0]);}X=unit(X);return {X,Y,Z:unit(cross(X,Y))};}
// 칼날 방향 d 가 보는 축 c 와 min(라디안)보다 가까우면 그만큼 벌린 방향을 준다(축 반대쪽을 향해도 같게). 이미 벌어져 있으면 그대로.
function deflect(d,c,min){d=unit(d);c=unit(c,[0,0,-1]);min=Math.max(0,Math.min(Math.PI/2,num(min,0)));let k=dot(d,c);const sg=k<0?-1:1;k=Math.min(1,Math.abs(k));if(Math.acos(k)>=min)return d;
 let p=add(d,c,-dot(d,c));if(len(p)<1e-6){p=cross(c,[0,1,0]);if(len(p)<1e-6)p=cross(c,[1,0,0]);}p=unit(p);return unit(add([c[0]*sg*Math.cos(min),c[1]*sg*Math.cos(min),c[2]*sg*Math.cos(min)],p,Math.sin(min)));}
// R1351(Codex #1039 P2): 칼날이 축 바로 옆을 스치면 deflect 의 벌리는 쪽이 한 프레임에 원뿔 반대편으로 넘어가 칼이 튀었다(실측 46~55°).
// 축을 지나는 칼을 원뿔 가장자리로 옮기는 일은 어떤 공식으로도 끊김 없이 할 수 없다 → 시간으로 잇는다: 앞 프레임 결과 prev 에서
// deflect 목표 쪽으로, 축 둘레 구면 좌표(축과의 각 θ·방위 φ)로 한 번에 maxTurn(라디안)까지만 옮긴다. θ 는 늘 [min, π−min] 안 → 칼은 축을 지나지 않고 돌아간다.
// arm({ax,ref,min}, R1351 main 합친 뒤): 손목 조건도 함께 — 목표와 길 위 모든 점을 손목 꺾기 → 화면 벌리기 순으로 맞춘다(마지막은 화면).
// 그러면 늦게 따라가는 동안에도 칼날~아래팔·칼날~카메라 두 조건이 이어진 채로 지켜진다.
function joint(v,c,min,arm){if(!arm)return deflect(v,c,min);for(let i=0;i<6;i++){v=cock(v,arm.ax,arm.ref,arm.min);const w=deflect(v,c,min);if(dot(w,v)>1-1e-12){v=w;break;}v=w;}
 const good=w=>Math.acos(Math.min(1,Math.abs(dot(w,c))))>=min-1e-4&&Math.acos(Math.max(-1,Math.min(1,dot(w,arm.ax))))>=arm.min-1e-4;if(good(v))return v;
 // 두 원뿔이 가까워 번갈아 맞추기가 안 모이면: 두 원뿔 가장자리 위에서 두 조건을 다 지키는 가장 가까운 방향(96칸)을 고른다.
 let best=null,bd=-2;for(const [A,a] of [[arm.ax,arm.min],[c,min],[[-c[0],-c[1],-c[2]],min]]){let e1=cross(A,[0,1,0]);if(len(e1)<1e-6)e1=cross(A,[1,0,0]);e1=unit(e1);const e2=cross(A,e1);
  for(let k=0;k<96;k++){const f=k*Math.PI/48,w=unit(add(add([A[0]*Math.cos(a),A[1]*Math.cos(a),A[2]*Math.cos(a)],e1,Math.sin(a)*Math.cos(f)),e2,Math.sin(a)*Math.sin(f)));const q=dot(w,v);if(q>bd&&good(w)){bd=q;best=w;}}}
 return best||v;}
function follow(d,c,min,prev,maxTurn,arm){c=unit(c,[0,0,-1]);min=Math.max(0,Math.min(Math.PI/2,num(min,0)));const t=joint(unit(d),c,min,arm);if(!prev||!(len(prev)>1e-6))return t;
 const p=unit(prev),ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)))),mt=Math.max(0,num(maxTurn,Math.PI));if(ang(p,t)<=mt)return t;
 let e1=cross(c,[0,1,0]);if(len(e1)<1e-6)e1=cross(c,[1,0,0]);e1=unit(e1);const e2=cross(c,e1);
 const sp=v=>[Math.acos(Math.max(-1,Math.min(1,dot(v,c)))),Math.atan2(dot(v,e2),dot(v,e1))],[tp,fp]=sp(p),[tt,ft]=sp(t);let df=ft-fp;df-=2*Math.PI*Math.round(df/(2*Math.PI));
 const at=f=>{const th=Math.max(min,Math.min(Math.PI-min,tp+(tt-tp)*f)),ph=fp+df*f,st=Math.sin(th);return joint(unit(add(add([c[0]*Math.cos(th),c[1]*Math.cos(th),c[2]*Math.cos(th)],e1,st*Math.cos(ph)),e2,st*Math.sin(ph))),c,min,arm);};
 let lo=0,hi=1;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(ang(p,at(m))<=mt)lo=m;else hi=m;}return at(lo);}
// 손목 꺾기(순수): 칼날 D 가 아래팔 축 ax 와 min(라디안)보다 가까우면(칼이 팔 끝에 일직선으로 붙은 모양) 칼날을 ax 에서 min 만큼 벌린다.
// 벌리는 쪽은 칼날이 이미 벗어난 쪽, 거의 일직선이면 ref(손목이 꺾이는 쪽 = 표 자세의 칼날 방향)로 이어지게 섞는다 — 경계에서 값이 이어진다.
function cock(D,ax,ref,min){D=unit(D);ax=unit(ax,[0,1,0]);min=Math.max(0,Math.min(Math.PI/2,num(min,0)));const ca=dot(D,ax);if(Math.acos(Math.max(-1,Math.min(1,ca)))>=min)return D;
 let p=add(D,ax,-ca);const pl=len(p),sm=Math.sin(min);if(pl<sm){let r=add(ref||[0,0,1],ax,-dot(ref||[0,0,1],ax));if(len(r)<1e-6){r=cross(ax,[1,0,0]);if(len(r)<1e-6)r=cross(ax,[0,0,1]);}p=add(p,unit(r),sm-pl);}
 if(len(p)<1e-9)p=cross(ax,[1,0,0]);return unit(add([ax[0]*Math.cos(min),ax[1]*Math.cos(min),ax[2]*Math.cos(min)],unit(p),sm));}
// 두 자세 섞기(k: 0 = a, 1 = b). 한쪽이 없으면 있는 쪽.
function mix(a,b,k){if(!a||!b)return a||b||null;k=Math.max(0,Math.min(1,num(k,0)));const L=(x,y)=>x.map((v,i)=>v+(y[i]-v)*k);
 return {anchor:k<.5?a.anchor:b.anchor,at:L(a.at,b.at),dir:unit(L(unit(a.dir),unit(b.dir))),side:unit(L(unit(a.side),unit(b.side)),a.side),pole:L(a.pole,b.pole),poleL:a.poleL&&b.poleL?L(a.poleL,b.poleL):a.poleL||b.poleL,
  twist:num(a.twist,0)+(num(b.twist,0)-num(a.twist,0))*k,head:L(a.head||[0,0],b.head||[0,0])};}
// 자세 가중치: 공격 자세가 있으면 대기↔공격을 섞어 언제나 1, 없으면 공격 동안 원래 모션으로 돌아간다.
function weightOf(cfg,w){const i=Math.max(0,num(w?.idle,0)),k=Math.max(0,num(w?.walk,0)),a=Math.max(0,num(w?.attack,0)),t=i+k+a;if(!(t>1e-6))return {w:cfg.attack?1:1,atk:0};
 const atk=a/t;return cfg.attack?{w:1,atk}:{w:1-atk,atk:0};}

// ── 장면 ──
let T=null,hookedScene=null,scan=0;const cur={};
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T?r:null;};
const arr=v=>[v.x,v.y,v.z];
// 주먹 = 아래팔 뼈에 붙은 꼭짓점 가운데 손끝 쪽 7cm 의 무게중심(아래팔 뼈 좌표, 한 번만 계산).
function fist(body,fore){
 const sk=body.skeleton,fb=sk.bones.indexOf(fore);if(fb<0)return null;const kids=sk.bones.map((x,i)=>x.parent===fore&&/^Weapon_Socket/.test(x.name)?i:-1).filter(i=>i>=0);
 const G=body.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight;if(!P||!SI||!SW)return null;
 const M=new T.Matrix4().multiplyMatrices(sk.boneInverses[fb],body.bindMatrix),v=new T.Vector3(),pts=[];
 for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++){const bi=SI.getComponent(i,k);if(bi===fb||kids.includes(bi))w+=SW.getComponent(i,k);}if(w<.5)continue;v.fromBufferAttribute(P,i).applyMatrix4(M);pts.push(v.x,v.y,v.z);}
 if(pts.length<9)return null;const ys=[];for(let i=1;i<pts.length;i+=3)ys.push(pts[i]);ys.sort((a,b)=>a-b);const top=ys[Math.floor(ys.length*.98)];
 const c=new T.Vector3();let n=0;for(let i=0;i<pts.length;i+=3)if(pts[i+1]>=top-.07&&pts[i+1]<=top+.02){c.x+=pts[i];c.y+=pts[i+1];c.z+=pts[i+2];n++;}
 return n?c.multiplyScalar(1/n):null;
}
// 뼈의 기준(바인드) 회전: 애니메이션 순간값이 아니라 늘 같은 데서 풀어 팔 비틀림이 흔들리지 않게 한다.
function bindQuat(body,bone){const sk=body.skeleton,i=sk.bones.indexOf(bone),pi=sk.bones.indexOf(bone.parent);if(i<0||pi<0)return bone.quaternion.clone();
 const m=new T.Matrix4().multiplyMatrices(sk.boneInverses[pi],new T.Matrix4().copy(sk.boneInverses[i]).invert());return new T.Quaternion().setFromRotationMatrix(m);}
function build(id,group){
 const cfg=STANCES[id],model=group.getObjectByName('r1305-'+id+'-3d-model');if(!model)return null;
 const mount=group.getObjectByName('r1313-'+id+'-weapon');if(!mount)return null;const sock=mount.parent;if(!sock||sock.name!==cfg.socket)return null;
 let body=null;model.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink&&!/^r1320/.test(o.name||''))body=o;});if(!body)return null;
 const bone=n=>model.getObjectByName(n),B=sock.parent,A=B?.parent;if(!A?.isBone||!B?.isBone)return null;const palm=fist(body,B);if(!palm)return null;
 const s={id,cfg,group,model,mount,sock,body,A,B,palm,bindA:bindQuat(body,A),bindB:bindQuat(body,B),chest:bone('Spine_Chest'),head:bone('Head')||bone('Head_Hood'),applied:false,saved:[]};
 if(cfg.left){const C=bone(cfg.left),LB=C?.parent,LA=LB?.parent;if(C&&LB?.isBone&&LA?.isBone){const p=fist(body,LB);if(p)s.L={A:LA,B:LB,C,palm:p,bindA:bindQuat(body,LA),bindB:bindQuat(body,LB)};}}
 // 무기 치수(무기 묶음 좌표): 개머리판 끝·받침 자리
 model.updateMatrixWorld(true);const inv=new T.Matrix4().copy(mount.matrixWorld).invert(),bb=new T.Box3(),v=new T.Vector3();let fx=null,sup=null;
 mount.traverse(o=>{if(o.isMesh&&!/^r1320/.test(o.name||'')){const P=o.geometry.attributes.position,M=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i+=2)bb.expandByPoint(v.fromBufferAttribute(P,i).applyMatrix4(M));}
  else if(/^BladeTip/.test(o.name||''))s.tip=o;else if(/^EmissionFX/.test(o.name||''))fx=o.getWorldPosition(new T.Vector3()).applyMatrix4(inv);else if(/^SupportSocket/.test(o.name||''))sup=o.getWorldPosition(new T.Vector3()).applyMatrix4(inv);});
 s.butt=new T.Vector3(fx?fx.x:0,bb.isEmpty()?0:bb.min.y,0);s.support=sup||new T.Vector3(0,bb.isEmpty()?0:bb.max.y*.35,0);
 s.bones=[s.chest,s.head,A,B,s.L?.A,s.L?.B].filter(Boolean);s.saved=s.bones.map(()=>new T.Quaternion());s.mq=new T.Quaternion();s.mp=new T.Vector3();
 stats.builds++;return s;
}
function find(scene){
 for(const id of Object.keys(cur)){const s=cur[id];if(s.group.parent!==scene||!s.mount.parent||!s.model.parent||s.mount.parent!==s.sock){restore(s);delete cur[id];}}
 if(scan-->0)return;scan=20;
 for(const c of scene.children){const m=NAME.exec(c.name||''),id=m&&m[1];if(!id||!STANCES[id]||cur[id]?.group===c||!c.visible||globalThis.__STORYWORLD_HERO_R1600__?.own?.(c)/* 새 몸(R1600)은 제 동작이 있다 */)continue;const s=build(id,c);if(s)cur[id]=s;else scan=2;}
}
const _v=[],_q=[];const V=i=>_v[i]||(_v[i]=new T.Vector3()),Q=i=>_q[i]||(_q[i]=new T.Quaternion());
// 뼈를 세계 좌표 회전 q 만큼 더 돌린다.
function turn(bone,q){bone.parent.getWorldQuaternion(Q(10));bone.getWorldQuaternion(Q(11));bone.quaternion.copy(Q(10).invert().multiply(q).multiply(Q(11)));bone.updateMatrixWorld(true);}
function aim(bone,from,to){if(!(from.lengthSq()>1e-12&&to.lengthSq()>1e-12))return;turn(bone,Q(12).setFromUnitVectors(V(20).copy(from).normalize(),V(21).copy(to).normalize()));}
// 팔 풀기: 주먹(아래팔 뼈 좌표 palm)이 target(세계)에 오게. 주먹이 뼈 축에서 벗어나 있어 몇 번 되풀이한다.
function reachArm(arm,target,poleW){
 const {A,B,palm}=arm,C=arm.C||arm.sock;A.quaternion.copy(arm.bindA);B.quaternion.copy(arm.bindB);A.updateMatrixWorld(true);
 const a=A.getWorldPosition(V(0)).clone(),t=target.clone();let err=1;
 for(let it=0;it<4;it++){
  const b=B.getWorldPosition(V(1)),c=C.getWorldPosition(V(2)),pw=B.localToWorld(V(3).copy(palm));if(it>0){err=pw.distanceTo(target);if(err<.004)break;}
  t.add(V(4).copy(target).sub(pw).multiplyScalar(it?1:0));if(it===0)t.copy(target).sub(pw).add(c);
  const l1=a.distanceTo(b),l2=b.distanceTo(c),r=elbow(arr(a),arr(t),l1,l2,arr(poleW));
  aim(A,V(5).copy(b).sub(a),V(6).fromArray(r.elbow).sub(a));B.getWorldPosition(b);C.getWorldPosition(c);aim(B,V(5).copy(c).sub(b),V(6).copy(t).sub(b));
 }
 return B.localToWorld(V(3).copy(palm)).distanceTo(target);
}
// 칼날을 카메라 축에서 벌리기(손잡이 자리 그대로, 무기 묶음만 세계 회전)
function clearView(s){const deg=num(s.cfg.view,0),cam=host()?.camera;if(!(deg>0)||!cam||!s.tip)return 0;
 const c=cam.getWorldDirection(V(30)),g=s.mount.getWorldPosition(V(31)),d=s.tip.getWorldPosition(V(32)).sub(g);if(!(d.lengthSq()>1e-12))return 0;d.normalize();
 const now=typeof time==='number'?time:performance.now()/1000,gap=now-num(s.vT,-1e9),gq=s.group.getWorldQuaternion(Q(16));
 // 게임 시각이 나아간 프레임에서만 기준(앞 결과 vA, 몸 좌표)·한도(vB)를 새로 잡는다 → 같은 시각에 여러 번 그려도 같은 답(번갈아 튀지 않음).
 // 시각이 오래 멈추면(미리보기·일시정지, 8번 넘게 그림) 기억 없이 바로 맞춘다. 몸 좌표로 기억 → 몸이 도는 만큼은 늦추지 않음.
 // R1360(사용자 11-27 "절도 있게 확실하게 칼날로 베는"): 보정 결과가 원래 칼날 움직임은 그대로 따라가게 한다.
 // 예전엔 칼날 전체가 720°/s 로 묶여 빠른 베기(70ms 에 150° 넘게)가 늘어졌다. 보정 결과가 원래 칼날 움직임만큼은 따라가고, 보정 자체가 만드는 움직임만 720°/s 로 묶는다(R1351 튐 방지 유지).
 //  → 앞 결과(vPrev)를 원래 칼날이 이번 프레임에 돈 만큼(vRaw→dB 회전) 함께 돌린 뒤, 거기서 720°/s 만큼만 보정이 움직이게 한다(보정이 원래 칼 움직임에 더하는 것만 묶음).
 const dB=arr(V(37).copy(d).applyQuaternion(Q(19).copy(gq).invert())),raw0=s.vRaw;
 if(gap>1e-6){s.vA=gap<.25?s.vPrev:null;s.vB=VIEW_RATE*DEG*Math.min(.1,gap);s.vT=now;s.vN=0;}else s.vN=(s.vN|0)+1;s.vGap=gap>1e-6&&gap<.25?gap:(gap>1e-6?0:s.vGap);
 if(gap>1e-6){if(s.vA&&raw0&&cutNow(s))s.vA=arr(V(38).fromArray(s.vA).applyQuaternion(Q(20).setFromUnitVectors(V(39).fromArray(raw0),V(40).fromArray(dB))));s.vRaw=dB;}
 const anchor=s.vN>8?null:s.vA,prev=anchor?arr(V(34).fromArray(anchor).applyQuaternion(gq)):null;
 let n=follow(arr(d),arr(c),deg*DEG,prev,s.vB||Math.PI,armOf(s));
 // R1360(사용자 결정 카드 추천안): 빠른 베기·멈춤 동안(무게 k)은 보정 몫을 그대로 들고 간다 — 결과 = (원래 칼이 돈 만큼 함께 돈) 앞 결과. 벌리기 원뿔이 한 번에 반대편으로 넘어가는 튐이 없고,
 //  칼은 잠깐 카메라·팔 축 가까이 지날 수 있다. 앞뒤는 k 로 서서히 섞는다.
 //  벤 뒤 멈춤(holding)은 원래 칼에 이 보정(카메라·아래팔 원뿔)을 얹은 자리 그대로 — 멈춘 자세라 보정도 멈춰 있고 등 뒤 시점에서도 칼날이 보인다.
 //  멈춤 뒤 거두기의 섞임은 CUT_FADE 로 따라가, 원뿔이 반대쪽으로 넘어가도 한 프레임에 튀지 않는다(헤드리스 r1356 yaw 200° 거두기 62°).
 //  들고 가는 보정 몫은 원래 칼 쪽으로 시간에 따라 줄인다(CUT_FADE 초 시상수, 원뿔 없이 곧게 → 튐 없음) — 칼끝이 땅·정면 자리에서 원래 칼(R1347 표·땅 들기)을 따른다.
 {const k=prev?cutK(s):0;if(k>0){const cn=cutNow2(s),b=V(42).fromArray(prev),r=V(43).fromArray(cn?arr(d):follow(arr(d),arr(c),deg*DEG,null,0,armOf(s)));
  // 거두기에서 보정 목표가 한 프레임에 15° 넘게 넘어갈 때만 천천히(CUT_FADE) 따라감, 아니면 보정 얹은 자리 그대로
  const rM=arr(V(44).copy(r).applyQuaternion(Q(21).copy(gq).invert())),jt=!cn&&s.vJ?V(45).fromArray(s.vJ).angleTo(V(46).fromArray(rM)):0;if(gap>1e-6||!s.vJ)s.vJ=cn?null:rM;
  const ef=1-Math.exp(-Math.max(0,s.vGap||0)/CUT_FADE),fade=!cn&&(holdNow(s)||jt<15*DEG)?1:ef;b.lerp(r,fade).normalize();n=arr(V(41).fromArray(n).lerp(b,k).normalize());}}
 const to=V(33).fromArray(n),turned=d.angleTo(to);s.vPrev=arr(V(35).copy(to).applyQuaternion(Q(17).copy(gq).invert()));if(turned<1e-5)return 0;
 const q=Q(13).setFromUnitVectors(d,to);s.mount.parent.getWorldQuaternion(Q(14));s.mount.getWorldQuaternion(Q(15));s.mount.quaternion.copy(Q(14).invert().multiply(q).multiply(Q(15)));s.mount.updateMatrixWorld(true);return turned/DEG;}
// R1360: R1347 검술이 빠른 베기 구간이면 true(그때만 보정 결과가 원래 칼 움직임을 함께 따라감). R1347 이 없거나 접기가 꺼져 있으면 false(예전 그대로).
function cutNow(s){try{const c=window.__STORYWORLD_SWORD_COMBO_R1347__;return !!(c&&typeof c.cutting==='function'&&c.cutting(s.id))||cutK(s)>0;}catch(_){return false;}}
// R1360(사용자 결정 카드 추천안 '베기 70ms 동안만 허용'): 빠른 베기 구간 무게(0~1, 앞뒤 서서히) — 화면 벌리기 최소 각을 그만큼 줄이고 보정 몫을 들고 간다(손목 꺾기는 원래 이어지므로 그대로).
//  빠른 베기에서 칼이 팔·카메라 축을 곧장 지나갈 때 '가장 적게 돌려 벌리기'가 한 프레임에 반대편으로 넘어가 70° 넘게 튀었다(헤드리스 실측).
// R1360: 벤 뒤 멈춤(빠른 구간 밖, cutWeight>0)은 들고 가던 보정 없이 원래 칼(R1347 벌림 포함) 그대로 — 멈춘 자세에서 보정이 움직이지 않게
function holdNow(s){try{const c=window.__STORYWORLD_SWORD_COMBO_R1347__;return !!(c&&typeof c.holding==='function'&&c.holding(s.id));}catch(_){return false;}}
function cutNow2(s){try{const c=window.__STORYWORLD_SWORD_COMBO_R1347__;return !!(c&&typeof c.cutting==='function'&&c.cutting(s.id));}catch(_){return false;}}
function cutK(s){try{const c=window.__STORYWORLD_SWORD_COMBO_R1347__,k=c&&typeof c.cutWeight==='function'?+c.cutWeight(s.id):0;return Number.isFinite(k)?Math.max(0,Math.min(1,k)):0;}catch(_){return 0;}}
// 손목 조건(아래팔 축·꺾이는 쪽·최소 각), 없으면 null.
function armOf(s){const band=s.cfg.wrist;if(!band)return null;const bq=s.B.getWorldQuaternion(Q(18));
 return {ax:arr(s.palm.clone().normalize().applyQuaternion(bq)),ref:arr(new T.Vector3(0,1,0).applyQuaternion(s.mq).applyQuaternion(s.sock.quaternion).applyQuaternion(bq)),min:band[0]*DEG};}
// 손목: 칼자루는 주먹에 둔 채, 칼날이 아래팔과 일직선에 가까우면 손목을 꺾듯 칼을 손잡이 둘레로 돌린다.
function wrist(s){const band=s.cfg.wrist;if(!band||!s.tip)return null;
 const g=s.mount.getWorldPosition(new T.Vector3()),D=s.tip.getWorldPosition(new T.Vector3()).sub(g);if(!(D.lengthSq()>1e-12))return null;D.normalize();
 const bq=s.B.getWorldQuaternion(new T.Quaternion()),ax=s.palm.clone().normalize().applyQuaternion(bq);
 const ref=new T.Vector3(0,1,0).applyQuaternion(s.mq).applyQuaternion(s.sock.quaternion).applyQuaternion(bq);// 표(R1313) 자세의 칼날 방향
 const before=D.angleTo(ax)/DEG,n=cock(arr(D),arr(ax),arr(ref),band[0]*DEG),to=new T.Vector3().fromArray(n),t=D.angleTo(to);
 if(t<1e-5)return {before:+before.toFixed(1),after:+before.toFixed(1),turn:0};
 const q=new T.Quaternion().setFromUnitVectors(D,to);s.mount.parent.getWorldQuaternion(Q(14));s.mount.getWorldQuaternion(Q(15));s.mount.quaternion.copy(Q(14).invert().multiply(q).multiply(Q(15)));s.mount.updateMatrixWorld(true);
 return {before:+before.toFixed(1),after:+(to.angleTo(ax)/DEG).toFixed(1),turn:+(t/DEG).toFixed(1)};}
// 손목 → 화면. 화면 보정(follow)이 손목 조건까지 함께 맞추며 앞 프레임과 이어진다(R1351) — 한 프레임에 한 번씩만.
function fit(s){const wr=wrist(s);return [wr,clearView(s)];}
function restore(s){if(!s.applied)return;s.bones.forEach((b,i)=>b.quaternion.copy(s.saved[i]));s.mount.quaternion.copy(s.mq);s.mount.position.copy(s.mp);(s.chest||s.A).updateMatrixWorld(true);s.A.updateMatrixWorld(true);s.L?.A.updateMatrixWorld(true);s.applied=false;}
function pose(s,api){
 const cfg=s.cfg,k=weightOf(cfg,api.inspect().weights),spec=mix(cfg.rest,cfg.attack,k.atk);if(!spec)return;
 s.bones.forEach((b,i)=>s.saved[i].copy(b.quaternion));s.mq.copy(s.mount.quaternion);s.mp.copy(s.mount.position);s.applied=true;
 const model=s.model,mq=model.getWorldQuaternion(new T.Quaternion()),dirW=v=>new T.Vector3().fromArray(v).applyQuaternion(mq);
 const scale=model.getWorldScale(new T.Vector3()).x,w=k.w;
 // ① 손잡이를 주먹으로(자세 가중치와 상관없이 늘): 손 뼈 좌표의 주먹 자리
 const palmSock=s.sock.worldToLocal(s.B.localToWorld(s.palm.clone()));s.mount.position.copy(palmSock);s.mount.updateMatrixWorld(true);
 if(w<=.001){const [wr,v]=fit(s),view=+v.toFixed(1);stats.last[s.id]={w:0,view,wrist:wr};return;}
 // ② 가슴 틀기·머리 되돌림(기억사수)
 const up=dirW([0,1,0]).normalize();
 if(s.chest&&spec.twist){turn(s.chest,new T.Quaternion().setFromAxisAngle(up,spec.twist*DEG*w));
  if(s.head){turn(s.head,new T.Quaternion().setFromAxisAngle(up,num(spec.head?.[0],0)*DEG*w));const right=dirW([1,0,0]).normalize();turn(s.head,new T.Quaternion().setFromAxisAngle(right,num(spec.head?.[1],0)*DEG*w));}}
 // ③ 무기 자리·방향(세계): 오른 어깨에서 잰 자리에 anchor 를 놓는다
 const bx=basis(spec.dir,spec.side),wq=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().fromArray(bx.X),new T.Vector3().fromArray(bx.Y),new T.Vector3().fromArray(bx.Z))).premultiply(mq);
 const shoulder=s.A.getWorldPosition(new T.Vector3()),at=shoulder.clone().add(dirW(spec.at).multiplyScalar(scale));
 const ms=s.mount.getWorldScale(new T.Vector3()).x,grip=at.clone();if(spec.anchor==='butt')grip.sub(s.butt.clone().multiplyScalar(ms).applyQuaternion(wq));
 // ④ 오른팔: 주먹을 손잡이로. 섞을 때는 푼 값과 원래 값을 구면 보간.
 const qa=s.A.quaternion.clone(),qb=s.B.quaternion.clone();const err=reachArm(s,grip,dirW(spec.pole));
 if(w<.999){s.A.quaternion.copy(qa.slerp(s.A.quaternion,w));s.B.quaternion.copy(qb.slerp(s.B.quaternion,w));s.A.updateMatrixWorld(true);}
 // ⑤ 무기: 손 뼈 좌표로 옮겨 놓는다(가중치만큼 표 자세에서 옮김)
 const sq=s.sock.getWorldQuaternion(new T.Quaternion()),lq=sq.clone().invert().multiply(wq),lp=s.sock.worldToLocal(grip.clone()),p0=s.sock.worldToLocal(s.B.localToWorld(s.palm.clone()));
 s.mount.quaternion.copy(s.mq).slerp(lq,w);s.mount.position.copy(w<.999?p0:lp);s.mount.updateMatrixWorld(true);// 섞는 동안에도 칼자루는 주먹에(R1348)
 // ⑥ 왼손: 받침 자리로(닿지 않으면 손잡이 쪽으로 당겨 닿는 데까지)
 let errL=null,slide=1;if(s.L){const L=s.L,la=L.A.quaternion.clone(),lb=L.B.quaternion.clone(),pole=dirW(spec.poleL||[.5,-1,0]);
  for(slide=1;slide>=.39;slide-=.15){const t=s.mount.localToWorld(s.support.clone().multiplyScalar(slide));errL=reachArm(L,t,pole);if(errL<.02*scale)break;}
  if(w<.999){L.A.quaternion.copy(la.slerp(L.A.quaternion,w));L.B.quaternion.copy(lb.slerp(L.B.quaternion,w));L.A.updateMatrixWorld(true);}}
 const [wr,view]=fit(s);// 손목 먼저, 화면에서 칼날이 사라지지 않게 하는 clearView 가 마지막
 stats.last[s.id]={wrist:wr,view:+view.toFixed(1),w:+w.toFixed(3),atk:+k.atk.toFixed(3),err:+(err/scale).toFixed(4),errL:errL==null?null:+(errL/scale).toFixed(4),slide:+slide.toFixed(2)};
}
function before(scene){
 if(!on){for(const id in cur)restore(cur[id]);return;}
 const api=window.__STORYWORLD_HWANDO3D_R1302__;if(!api?.inspect)return;find(scene);
 for(const id in cur){const s=cur[id];if(!s.group.visible||s.applied)continue;try{pose(s,api);stats.frames++;}catch(e){restore(s);fail(e);}}
}
function after(){for(const id in cur)try{restore(cur[id]);}catch(e){fail(e);}}
function hook(){
 const r=host();if(!r||r.scene===hookedScene)return;T=r.T;const scene=r.scene,pb=scene.onBeforeRender,pa=scene.onAfterRender;
 scene.onBeforeRender=function(...a){try{pb?.apply(this,a);}finally{try{before(scene);}catch(e){fail(e);}}};
 scene.onAfterRender=function(...a){try{after();}finally{pa?.apply(this,a);}};
 hookedScene=scene;stats.hooks++;
}
setInterval(()=>{try{hook();}catch(e){fail(e);}},400);
window.__STORYWORLD_HERO_STANCE_R1320__=Object.freeze({revision:REV,on:()=>on,
 set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},heroes:()=>Object.keys(STANCES),
 // 검사·체험용: 표 값 확인·임시 조정(새로고침하면 원래 값)
 stance:id=>STANCES[id]?JSON.parse(JSON.stringify(STANCES[id])):null,
 tune:(id,which,patch)=>{const st=STANCES[id]?.[which];if(!st||!patch)return false;Object.assign(st,patch);return true;},
 pure:Object.freeze({elbow,basis,mix,weightOf,deflect,follow,cock}),
 inspect:()=>({...stats,on,lastError,active:Object.keys(cur)})});
})();
