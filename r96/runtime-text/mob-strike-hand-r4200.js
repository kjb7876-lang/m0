/* R4200 힘을 모으는 손과 치는 손 맞추기 — 일반 몹(12-31 사용자 "공격할때 집중하는손이랑 다른손으로 공격하는 … 부자연스러운 버그는 꼭개선해줘")
   원인 둘: (1) 공격 동작이 준비 때 치지 않을 빈손을 앞으로 내밀었다가 반대 손으로 쳤다.
            (2) 던질 물건·빛줄기가 3D 손이 아니라 몸 앞 정해진 자리에서 맺히고 나갔다.
   고침: 모델을 읽을 때 한 번, 닿는 순간 앞으로 나간 팔을 치는 팔로 정하고 (1) 준비하는 동안 다른 팔은 쉬는 자세로 가라앉힌다(닿은 뒤는 그대로)
         (2) 치는 손끝(무기 끝)을 기억해 두고 이펙트가 그 자리에서 맺혀 나가게 한다. 판정·피해·속도·닿는 순간은 건드리지 않는다.
   표가 없다: 새 몹도 뼈 이름(uaL·armL 계열)만 맞으면 저절로 맞는다. 팔이 없는 몸은 닿는 순간 가장 앞에 나온 곳이 손끝이다. 다른 3D 줄기는 provide(fn) 로 제 손끝을 넣는다. */
(()=>{'use strict';
const REV='r4200',ARM=[/^(?:ua|fa|ha)([LR])$/,/^(?:arm|fore|hand)([LR])$/],ROOT=/^(?:ua|arm)([LR])$/,END=['ha','hand','fa','fore'],CORE=['chest','spine','body','hips','root'];
const CALM=.96,HOLD=.86,LEAD=.12,PUSH=.05,TOUCH=.07,FLY=.24,SMALL=.70;let on=true,lastError=null;
const stats={tuned:0,calmed:0,errors:0},givers=[],seen=new WeakMap();
const fail=e=>{stats.errors++;lastError=String(e?.message||e);};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
/* 한 종류에 한 번. scene=모델, attack·idle=클립, T=three, at=닿는 순간(초) */
function tune({scene,attack,idle,T,at}){if(!on||!scene||!attack||!idle||!T)return null;let mixer=null;try{
 const hit=at>0?at:attack.duration*.5,by={},meshes=[];scene.traverse(o=>{if(o.isBone||o.type==='Object3D')by[o.name]??=o;if(o.isSkinnedMesh&&o.visible!==false)meshes.push(o);});if(!meshes.length)return null;
 mixer=new T.AnimationMixer(scene);const A=mixer.clipAction(attack),I=mixer.clipAction(idle),v=new T.Vector3();
 const pose=(a,t)=>{mixer.stopAllAction();a.reset();a.play();a.time=Math.min(a.getClip().duration*.999,t);mixer.update(0);scene.updateMatrixWorld(true);};
 /* 꼭짓점마다 가장 세게 묶인 뼈 */
 const pts=[];for(const m of meshes){const p=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex,sw=m.geometry.attributes.skinWeight;if(!p||!si||!sw)continue;const step=Math.max(1,Math.floor(p.count/2200));
  for(let j=0;j<p.count;j+=step){let b=0,w=-1;for(let q=0;q<4;q++){const x=sw.getComponent(j,q);if(x>w){w=x;b=si.getComponent(j,q);}}pts.push({m,j,b:m.skeleton.bones[b]});}}
 if(!pts.length)return null;const spot=q=>{q.m.getVertexPosition(q.j,v);v.applyMatrix4(q.m.matrixWorld);return [v.x,v.y,v.z];};
 pose(I,0);let lo=Infinity,hi=-Infinity;for(const q of pts){const y=spot(q)[1];lo=Math.min(lo,y);hi=Math.max(hi,y);}const H=Math.max(.2,hi-lo);
 const arm={};for(const n in by){const m=ROOT.exec(n);if(m)arm[m[1]]??=by[n];}const two=!!(arm.L&&arm.R),core=CORE.map(n=>by[n]).find(Boolean);
 const under=new Map(),sideOf=b=>{if(under.has(b))return under.get(b);let s='';for(let o=b;o;o=o.parent){if(o===arm.L){s='L';break;}if(o===arm.R){s='R';break;}}under.set(b,s);return s;};
 const end=s=>END.map(n=>by[n+s]).find(Boolean)||arm[s],where=b=>{v.setFromMatrixPosition(b.matrixWorld);return [v.x,v.y,v.z];};
 const front=s=>{const c=core?where(core)[2]:0;return (where(end(s))[2]-c)/H;};
 /* 얼굴 한가운데와 정수리(머리뼈에 붙은 자리) */
 const skull=pts.filter(q=>q.b?.name==='head').map(spot);let head=null;if(skull.length){const c=[0,1,2].map(n=>skull.reduce((s,p)=>s+p[n],0)/skull.length),up=Math.min(H*.16,Math.max(H*.04,skull.map(p=>Math.abs(p[1]-c[1])).sort((a,b)=>a-b)[Math.floor(skull.length*.8)])),b=by.head;head={local:b.worldToLocal(new T.Vector3(...c)).toArray(),top:b.worldToLocal(new T.Vector3(c[0],c[1]+up,c[2])).toArray()};}
 pose(A,hit);const tips={L:null,R:null,'':null},world=pts.map(q=>{const p=spot(q);return p[1]<lo+H*.06?null:p;});
 const top=want=>{let z=-Infinity;pts.forEach((q,n)=>{if(world[n]&&(want===''||sideOf(q.b)===want))z=Math.max(z,world[n][2]);});if(!(z>-Infinity))return null;const g=new Map();
  pts.forEach((q,n)=>{const p=world[n];if(!p||want!==''&&sideOf(q.b)!==want||p[2]<z-H*.04)return;let r=g.get(q.b);if(!r)g.set(q.b,r=[0,0,0,0]);r[0]++;r[1]+=p[0];r[2]+=p[1];r[3]+=p[2];});
  const [b,r]=[...g].sort((a,c)=>c[1][0]-a[1][0])[0];return {z,bone:b.name,local:b.worldToLocal(new T.Vector3(r[1]/r[0],r[2]/r[0],r[3]/r[0])).toArray()};};
 let side='',calmed=0,both=false,held=false,off='',far=null;
 const all=top('');
 if(two){tips.L=top('L');tips.R=top('R');const reach={L:front('L'),R:front('R')},gap=reach.L-reach.R;
  if(tips.L&&tips.R){if(Math.abs(gap)<=LEAD)both=true;else side=gap>0?'L':'R';}else side=tips.L?'L':tips.R?'R':'';
  /* 총·피리처럼 팔이 아닌 뼈에 달린 것이 훨씬 앞에 있으면 그 끝이 치는 자리다 */
  if(all.z-(side?tips[side].z:Math.max(tips.L?.z??-Infinity,tips.R?.z??-Infinity))>H*.12)far=all;
  if(side){off=side==='L'?'R':'L';
   /* 두 손으로 한 무기를 쥔 몹은 건드리지 않는다(손이 무기에서 떨어진다) */
   const near=()=>{const h=where(end(off));let d=Infinity;pts.forEach(q=>{if(sideOf(q.b)!==side&&q.b.name!==far?.bone)return;const p=spot(q);d=Math.min(d,Math.hypot(p[0]-h[0],p[1]-h[1],p[2]-h[2]));});return d/H;};
   held=near()<TOUCH;if(held){pose(A,hit*.8);held=near()<TOUCH;}
   const out=()=>where(end(off))[2]/H-where(arm[off])[2]/H;pose(I,0);const rest=front(off),bent=out();let push=-Infinity;for(const f of [.3,.45,.6,.7,.8,.86]){pose(A,hit*f);push=Math.max(push,front(off)-rest,out()-bent);}
   if(!held&&push>PUSH)calmed=calm(attack,idle,off,hit,T,arm[off],pose,A,I);}}
 const list=far?[far]:both?[tips.L,tips.R]:[side?tips[side]:all];stats.tuned++;if(calmed)stats.calmed++;
 return {side:side||(both?'both':''),off,held,calmed,height:H,head,grip:list.filter(Boolean).map(q=>({bone:q.bone,local:q.local}))};
}catch(e){fail(e);return null;}finally{try{mixer?.stopAllAction();mixer?.uncacheRoot(scene);scene.updateMatrixWorld(true);}catch(_){}}}
/* 쉬는 팔: 닿기 직전(HOLD)까지 쉬는 자세에 머물고, 닿는 순간에는 원래 동작으로 돌아온다.
   몸통을 틀면 어깨에 매달린 팔도 앞으로 딸려 나오므로 위팔은 몸통이 튼 만큼 되돌려 늘어뜨린다. 닿은 뒤의 값은 손대지 않는다. */
function calm(attack,idle,off,hit,T,bone,pose,A,I){const Q=()=>new T.Quaternion(),jobs=[];
 pose(I,0);const base=bone.parent.getWorldQuaternion(Q()).clone();
 for(const tr of attack.tracks){const m=/^(.*)\.quaternion$/.exec(tr.name);if(!m||!ARM.some(r=>r.exec(m[1])?.[1]===off))continue;const it=idle.tracks.find(q=>q.name===tr.name);if(it)jobs.push({tr,up:m[1]===bone.name,rest:Q().fromArray(it.values,0),at:tr.createInterpolant()});}
 for(const g of jobs){const {tr}=g,late=[...tr.times].filter(t=>t>hit+1e-4),early=[...new Set([...[...tr.times].filter(t=>t<hit-1e-4),...Array.from({length:14},(_,n)=>hit*n/14),hit*HOLD,hit].map(t=>+t.toFixed(5)))].sort((a,b)=>a-b),V=[];let last=Q().fromArray(tr.values,0);
  for(const t of early){const q=Q().fromArray(g.at.evaluate(t)),w=t>=hit-1e-4?0:CALM*(1-smooth((t/hit-HOLD)/(1-HOLD)));if(w>0){const to=g.rest.clone();if(g.up){pose(A,t);to.premultiply(base).premultiply(bone.parent.getWorldQuaternion(Q()).invert());}q.slerp(to,w);}if(q.dot(last)<0)q.set(-q.x,-q.y,-q.z,-q.w);last=q;V.push(q.x,q.y,q.z,q.w);}
  for(const t of late){const q=Q().fromArray(g.at.evaluate(t));if(q.dot(last)<0)q.set(-q.x,-q.y,-q.z,-q.w);last=q;V.push(q.x,q.y,q.z,q.w);}
  g.times=Float32Array.from([...early,...late]);g.values=Float32Array.from(V);}
 for(const g of jobs){g.tr.times=g.times;g.tr.values=g.values;}return jobs.length;}
/* 지금 화면에서 손끝이 발밑 자리에서 얼마나 떨어져 있나(화소). i = R1410 의 몸, hand = tune 의 결과 */
function screen(i,hand,r){try{const P=r?.projection;if(!on||!i?.visible||i.off||!hand?.grip?.length||!r.camera||typeof P?.worldToScreen!=='function')return null;if(!i.r4200){i.r4200=hand.grip.map(g=>({b:i.model.getObjectByName(g.bone),l:g.local}));i.r4200v=i.g.position.clone();i.r4200h=hand.head&&i.model.getObjectByName('head')||null;}
 const v=i.r4200v,W=P.width,H=P.height,o=P.worldToScreen(i.x,i.y);let x=0,y=0,n=0;i.g.updateMatrixWorld(true);
 for(const g of i.r4200){if(!g.b)continue;v.fromArray(g.l).applyMatrix4(g.b.matrixWorld).project(r.camera);x+=(v.x+1)*W/2;y+=(1-v.y)*H/2;n++;}
 x=x/n-o.x;y=y/n-o.y;if(!n||!Number.isFinite(x+y))return null;const out={x,y};
 if(i.r4200h){const on2=l=>{v.fromArray(l).applyMatrix4(i.r4200h.matrixWorld).project(r.camera);return [(v.x+1)*W/2-o.x,(1-v.y)*H/2-o.y];},c=on2(hand.head.local),t=on2(hand.head.top);out.head={x:c[0],y:c[1],r:Math.hypot(t[0]-c[0],t[1]-c[1])};}
 return out;}catch(e){fail(e);return null;}}
/* 몹의 손끝(발밑 기준 화소). 3D 가 아니면 null → 예전 자리 */
function of(e){if(!on||e==null)return null;const id=typeof e==='object'?e.id:e;for(const f of [...givers,q=>window.__STORYWORLD_MOB3D_R1410__?.grip?.(q)]){try{const g=f(id);if(g&&Number.isFinite(g.x+g.y))return g;}catch(err){fail(err);}}return null;}
/* 손끝의 물건(반지름 r 화소)이 제 얼굴을 덮는 만큼 작게 그린다(덮으면 SMALL 배, 안 닿으면 그대로). 날아갈 때 이어지도록 몹마다 기억한다 */
const small=new Map();
function fit(e,g,r){const h=g?.head;let s=1;if(on&&h&&r>0&&h.r>0){const all=r+h.r;s=1-(1-SMALL)*smooth((1-Math.hypot(g.x-h.x,g.y-h.y)/all)*2.5);}if(small.size>300)small.clear();small.set(String(e?.id),s);return s;}
/* 모델을 한꺼번에 읽어도 한 장면에 하나씩만 재게 줄을 세운다 */
let line=Promise.resolve(),last=-1e9;
const turn=()=>line=line.then(()=>{const wait=last+18-performance.now();return wait>0?new Promise(f=>setTimeout(f,wait)):0;}).then(()=>{last=performance.now();});
/* 날아가는 것: 처음엔 손끝에서 나와 FLY 초 안에 제 길로 들어선다. base = 원래 그리던 높이. 판정 자리는 그대로 */
function lead(x,owner,age,base,stay=false){if(!on||!x||!(age>=0)||!stay&&age>=FLY)return {x:0,y:0,s:1};const old=seen.get(x),g=of(owner)||old;if(!g)return {x:0,y:0,s:1};const s=old?.s??small.get(String(owner))??1;if(age<FLY||stay)seen.set(x,{x:g.x,y:g.y,s});const k=1-smooth(age/FLY),f=stay?1:k;return {x:g.x*f,y:(g.y-base)*f,s:1-(1-s)*k};}
window.__STORYWORLD_STRIKE_HAND_R4200__=Object.freeze({revision:REV,tune,screen,of,lead,fit,turn,provide:f=>{if(typeof f==='function')givers.push(f);},set:v=>on=!!v,on:()=>on,inspect:()=>({on,stats:{...stats},lastError})});
})();
