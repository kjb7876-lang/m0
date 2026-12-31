/* R4201 1대1과 작은 싸움에서 일반 몹의 공격과 피격이 또렷하게 읽히게(12-31 사용자 "근대 1대 1 등 소규모 전투로 플레이하려면 확실하게 모델링 개선쪽으로 … 특히 공격모션등 모션")
   닿는 순간은 이미 또렷한데, 예고 자세가 서 있는 모습과 비슷하고 맞아도 몸이 거의 안 움직였다(1부 몹 42종 전수조사).
   모델을 읽을 때 한 번, 표에 적은 몹의 공격·피격 동작에 자세를 더해 굽는다: 골반을 뒤로 빼고 무릎을 굽혀 몸을 당기고, 치는 팔을 크게 들거나 뒤로 젖히고, 닿을 때 앞으로 싣고, 친 뒤 끝까지 휘두르고 되돌아온다.
   맞으면 골반이 밀리고 윗몸이 젖혀지고 머리가 늦게 따라오며 팔이 벌어진다. 발은 땅에 붙인다(다리는 두 마디 셈).
   하지 않는 것: 닿는 순간의 시각·판정·피해, 늘이기·찌그러뜨리기, 새 파일(모델 크기 그대로), 매 장면 셈(읽을 때 한 번뿐). 끄기 localStorage storyworld.r4201.bold='off' */
(()=>{'use strict';
const REV='r4201',D2R=Math.PI/180,LEGS=['th#,si#,ft#','thigh#,shin#,foot#','fem1#,tib1#,toe1#','fem2#,tib2#,toe2#','fem3#,tib3#,toe3#','fem4#,tib4#,toe4#','a#1,b#1,c#1','a#2,b#2,c#2','a#3,b#3,c#3','a#4,b#4,c#4','thf#,sif#,ftf#','thh#,sih#,fth#'];
let on=true,lastError=null;try{on=localStorage.getItem('storyworld.r4201.bold')!=='off';}catch(_){}
const stats={tuned:0,errors:0,ms:0};
/* 자세 하나: back·down 골반을 뒤로·아래로(키의 비율), lean 윗몸 젖힘(도, 뒤 +), twist 치는 쪽 어깨를 뒤로(도), head 머리 젖힘, tip 온몸 기울기(뒤 +), arm 치는 팔 방향, off 다른 팔 방향 [바깥, 위, 앞, 얼마나]
   still 팔을 들어도 손에 쥔 것은 세운 그대로(지팡이·창), blade 날끝이 향할 곳 [바깥, 위, 앞, 얼마나] */
/* 1부 몹은 대부분 앞으로 찌르거나 뻗는다. 예고에서 팔을 머리 위로 들면 내려 벨 것처럼 보이다 찔러 어긋난다(12-31 사용자) → 팔과 날은 원래 당긴 자세를 지키고 몸으로 더 크게 당긴다 */
const COCK=[.80,.30,-.62];
const AIM={back:.09,down:.07,lean:13,twist:20,head:-6,tip:0,arm:null,off:null};
/* 맞기: 한 팔은 뒤로 튕기고 다른 팔은 배 쪽으로 움츠린다(두 팔이 함께 옆으로 뻗으면 허수아비처럼 보임) */const HITP={back:.12,down:.05,lean:17,twist:26,head:16,tip:3,arm:[.62,-.10,-.78,.75],off:[.12,-.62,.78,.7]};
const LAND={back:-.05,down:.02,lean:-8,twist:-8,head:4,tip:0,arm:null,off:null};
const END={back:-.04,down:.03,lean:-10,twist:-18,head:0,tip:0,arm:[-.35,-.55,.55,.55],off:null};
const fly={aim:{back:.18,down:-.09,lean:12,twist:10,head:-4,tip:20,plant:false},hit:{back:.20,down:-.10,lean:12,twist:22,head:14,tip:12,plant:false},land:{back:-.10,down:-.01,lean:-6,twist:-6,tip:-8,plant:false},end:{back:-.10,down:-.02,lean:-6,twist:-16,tip:-6,plant:false}};
/* 몹마다: aim·land·end·hit 를 덮어쓴다. false 면 그 자리는 원래 동작 그대로 */
const TABLE={};
const each=(names,q)=>names.split(',').forEach(n=>TABLE[n]=q);
const /* 칼을 쥔 손은 몸 바깥 옆으로 빼고 날은 허리 옆으로 지나 적을 향한다(몸을 뚫지 않게) */SWORD={aim:{back:.12,twist:26,lean:9,arm:[.80,-.45,-.40,.9],blade:[.12,.03,1,.95]},end:{back:-.11,down:.05,lean:-13,twist:-26,arm:[-.12,.06,1,.6],blade:[-.10,.02,1,.7]},hit:{arm:[.8,.1,.5,.4],blade:[.6,.55,.6,.5]}},STAFF={aim:{arm:[.35,.80,.25,.8],still:true},hit:{arm:[.6,.1,.75,.35],still:true},end:{arm:[-.1,-.3,.9,.3],still:true}};
each('erosionSentry,webBoundGuard,homeSexton,bucklerComrade,stitchedHerald,pilgrimDemon,pillarCaster,coatRestrainer,corridorScream,lampAngel,vialCarrier,fallenGuard',{});
each('pursuerAngel,namelessComrade,marketSuspect',SWORD);each('homeBrazier,bogMage',STAFF);
const low=(k,q)=>{const t={...TABLE[k]};for(const n in q)t[n]=t[n]===false?false:{...(t[n]||{}),...q[n]};TABLE[k]=t;};
/* 옷자락·날이 땅에 닿아 있는 몹은 덜 낮춘다 */low('homeBrazier',{aim:{down:-.01},hit:{down:-.01,arm:null,lean:12,head:4},end:{down:0},land:{down:0}});low('coatRestrainer',{aim:{back:.03,down:0},hit:{back:.08,down:.01}});low('homeSexton',{aim:{down:-.02},hit:{down:0}});low('pillarCaster',{aim:{back:.13,down:.05,lean:20,tip:6,twist:6,arm:[.85,.62,-.30,.9]}});low('bogMage',{aim:{down:-.04},hit:{down:-.10},end:{down:-.02}});
each('sentryAngel',{aim:{arm:[.95,-.10,-.28,.85],blade:[.10,.05,1,.95],back:.13,twist:14},land:{arm:[.9,-.1,.5,.8],blade:[-.1,0,1,1]},end:{arm:[.8,-.05,.7,.8],blade:[-.1,-.05,1,1],back:-.10,lean:-8},hit:STAFF.hit});
each('rootTracker,swampTracker,ramDemon',{aim:false,end:{arm:null,twist:-26,lean:0,down:0,back:-.07}});low('swampTracker',{end:{twist:-14,back:-.04},land:{lean:-5,down:0}});each('rootRetainer,pillarGargoyle,infectedMedic,drugCraver,memoryCarrier',{aim:false});
each('ashMoth,swampSpirit,circleAngel,clothWatcher,prideMask,glassWraith2,denialRemnant,ruinCore,refusalMask,superegoEroded',{fly:true});
/* 얼굴이 곧 몸인 가면은 하늘을 보지 않게 조금만 젖힌다 */TABLE.refusalMask={fly:true,aim:{tip:4,lean:0,head:0,twist:14,back:.22,down:-.10},hit:{tip:6,lean:4,head:4,twist:24,back:.24,down:-.12},land:{tip:-3,lean:0},end:{tip:-2,lean:0}};
TABLE.eggKeeper={aim:false,hit:{back:.15,down:.07,lean:14,tip:8},end:{back:-.10,down:.05,twist:-14}};TABLE.mudSpider={aim:false,hit:{back:.14,twist:16,tip:8},end:{back:-.10,down:-.06,lean:0,tip:12,twist:-44}};/* 목을 더 쳐들면 목 붙은 자리로 등딱지 속이 보인다 → 몸으로만 웅크린다 */TABLE.scentTracker={aim:{back:.06,down:.11,lean:0,head:2,twist:0,tip:5,arm:null},hit:{lean:0,head:0,tip:0},end:{back:-.12,down:.01,lean:0,twist:-24}};
for(const k of ['hellgateSentry','stabilizer'])TABLE[k]={aim:false,end:{back:-.08,twist:-34,lean:-16}};TABLE.glassWraith2={fly:true,aim:{tip:12,lean:8}};TABLE.wardenKnight={aim:false,end:{twist:-30,arm:[-.6,-.35,.6,.7]}};low('pilgrimDemon',{hit:{back:.14,lean:28,twist:8,arm:[.45,.65,-.5,.8],off:[.15,-.5,.8,.9]}});/* 팔이 굵어 옆으로 뜬 몹은 움츠리는 팔을 끝까지 당긴다 */for(const k of ['hellgateSentry','stabilizer','infectedMedic','wardenKnight','coatRestrainer','namelessComrade','homeSexton'])low(k,{hit:{off:[.12,-.62,.78,.95]}});low('bucklerComrade',{aim:{arm:null},hit:{arm:[.85,.05,.30,.35]}});
/* 서 있을 때 팔이 몸통에 붙어 기둥처럼 보이던 몹의 싸움 자세: 팔을 벌리고 윗몸을 조금 숙인다. 서기·걷기에 굽고, 공격·피격의 처음과 끝도 같은 자세로 잇는다 */
const OPEN=[.80,-.58,.18],STANCE={},stand=(names,q)=>names.split(',').forEach(n=>STANCE[n]={back:0,down:.012,lean:-5,twist:0,head:4,tip:0,arm:[...OPEN,.62],off:[...OPEN,.62],...q});
stand('coatRestrainer,homeSexton,wardenKnight,infectedMedic,namelessComrade,hellgateSentry,stabilizer,bucklerComrade',{});const WIDE=[.95,-.22,.22,.85];stand('infectedMedic,hellgateSentry,stabilizer',{arm:WIDE,off:WIDE});/* 붙잡으려는 두 팔 */stand('coatRestrainer',{arm:[.62,-.50,.60,.85],off:[.70,-.42,.45,.85]});
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const mix=(base,q)=>q===false?null:{...base,...(q||{})};
function rig(scene,T){const by={};scene.traverse(o=>{by[o.name]??=o;});const hips=by.hips||by.body,spine=[by.spine,by.hips&&by.body,by.chest].filter((b,i,a)=>b&&b!==hips&&a.indexOf(b)===i),legs=[];
 for(const l of LEGS)for(const s of 'LR'){const q=l.replaceAll('#',s).split(',').map(n=>by[n]);if(q.every(Boolean)&&q[1].parent===q[0]&&q[2].parent===q[1])legs.push(q);}
 const arm=s=>[by['arm'+s]||by['ua'+s],by['hand'+s]||by['ha'+s]];return {by,hips,spine,head:by.neck||by.head,legs,arm:{L:arm('L'),R:arm('R')}};}
/* 자세 한 벌을 지금 뼈에 더한다. w = 세기, H = 키 */
function add(R,T,P,w,H,side,both,lag=w){if(!P||!(Math.abs(w)>1e-4))return;const q=new T.Quaternion(),p=new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const at=o=>a.setFromMatrixPosition(o.matrixWorld).clone(),turn=(o,r)=>{o.parent.getWorldQuaternion(p);o.quaternion.premultiply(q.copy(p).invert().multiply(r).multiply(p));o.updateWorldMatrix(false,true);},rot=(o,ax,deg)=>{if(o&&deg)turn(o,new T.Quaternion().setFromAxisAngle(ax,deg*D2R));},aim=(o,from,to,k)=>{const r=new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize());turn(o,new T.Quaternion().slerp(r,k));};
 const feet=R.legs.map(l=>({l,p:at(l[2]),q:l[2].getWorldQuaternion(new T.Quaternion()),k:at(l[1]),a:at(l[0])})),sx=s=>{const u=R.arm[s][0];return u?Math.sign(at(u).x-at(R.spine.at(-1)||R.hips).x)||1:1;},S=side||'R',ts=both?0:sx(S);
 if(R.hips){const o=R.hips;rot(o,X,-(P.tip||0)*w);if(P.back||P.down){c.set(0,-(P.down||0)*H*w,-(P.back||0)*H*w);
  /* 다리가 닿는 데까지만 옮긴다(더 가면 발이 끌려온다) */
  let k=1;if(P.plant!==false&&feet.length){const L=feet.map(f=>{const A=at(f.l[0]),len=f.k.distanceTo(f.a)+f.p.distanceTo(f.k);return {v:A.sub(f.p),len:Math.max(len*.998,A.length())};}),fits=s=>L.every(q=>b.copy(q.v).addScaledVector(c,s).length()<=q.len);if(!fits(1)){let lo=0,hi=1;for(let n=0;n<7;n++){const m=(lo+hi)/2;if(fits(m))lo=m;else hi=m;}k=lo;}}
  b.copy(at(o)).addScaledVector(c,k).applyMatrix4(o.parent.matrixWorld.clone().invert());o.position.copy(b);o.updateWorldMatrix(false,true);}}
 const n=R.spine.length||1;for(const o of R.spine){rot(o,Y,ts*(P.twist||0)*w/n);rot(o,X,-(P.lean||0)*w/n);}
 if(!R.spine.length&&R.hips){rot(R.hips,Y,ts*(P.twist||0)*w*.5);rot(R.hips,X,-(P.lean||0)*w*.5);}
 rot(R.head,X,-(P.head||0)*lag);if(R.arm.R[0])rot(R.head,Y,-ts*(P.twist||0)*w*.5);/* 사람 몸: 몸을 비틀어도 얼굴은 적을 본다(네발·거미는 몸을 트는 것이 곧 공격) */
 const swing=(s,v)=>{const [u,h]=R.arm[s];if(!v||!u||!h)return;const k=sx(s),was=P.still&&h.getWorldQuaternion(new T.Quaternion());aim(u,at(h).sub(at(u)),new T.Vector3(v[0]*k,v[1],v[2]),v[3]*w);if(was){h.parent.getWorldQuaternion(p);h.quaternion.copy(p.invert()).multiply(was);h.updateWorldMatrix(false,true);}};
 const point=()=>{const B=P.blade,h=R.arm[S][1],g=R.tip;if(!B||!h||!g)return;const e=a.fromArray(g.local).applyMatrix4(R.by[g.bone].matrixWorld).clone().sub(at(h));if(e.length()<H*.12)return;aim(h,e,new T.Vector3(B[0]*sx(S),B[1],B[2]),B[3]*w);};
 if(both){swing('L',P.arm);swing('R',P.arm);}else{swing(S,P.arm);swing(S==='L'?'R':'L',P.off);point();}
 /* 발은 제자리: 허벅지와 정강이 두 마디로 발목을 원래 자리에 다시 댄다 */
 if(P.plant!==false)for(const f of feet){const [u,k,e]=f.l,A=at(u),l1=at(k).distanceTo(A),l2=at(e).distanceTo(at(k));if(!(l1>1e-5&&l2>1e-5))continue;const to=f.p.clone().sub(A),d=Math.min((l1+l2)*.9995,Math.max(Math.abs(l1-l2)*1.001,to.length()));to.normalize();
  const pole=f.k.clone().sub(A);pole.addScaledVector(to,-pole.dot(to));if(pole.lengthSq()<1e-10)pole.set(0,0,1).addScaledVector(to,-to.z);pole.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x)),K=to.clone().multiplyScalar(x).addScaledVector(pole,y);
  aim(u,at(k).sub(A),K.clone(),1);aim(k,at(e).sub(at(k)),A.clone().addScaledVector(to,d).sub(at(k)),1);e.parent.getWorldQuaternion(p);e.quaternion.copy(p.invert()).multiply(f.q);e.updateWorldMatrix(false,true);}
}
/* 동작 하나를 다시 굽는다 */
function bake(clip,scene,T,R,times,fn){const mixer=new T.AnimationMixer(scene),act=mixer.clipAction(clip),set=[R.hips,...R.spine,R.head,R.arm.L[0],R.arm.R[0],R.arm.L[1],R.arm.R[1],...R.legs.flat()].filter((b,i,a)=>b&&a.indexOf(b)===i),out=set.map(()=>[]),pos=[];act.reset().play();
 try{for(const t of times){act.time=Math.min(clip.duration*.9999,t);mixer.update(0);scene.updateMatrixWorld(true);const was=set.map(b=>b.quaternion.clone()),wp=R.hips?.position.clone();fn(t);set.forEach((b,i)=>{const v=out[i],q=b.quaternion,n=v.length,g=n&&q.x*v[n-4]+q.y*v[n-3]+q.z*v[n-2]+q.w*v[n-1]<0?-1:1;v.push(q.x*g,q.y*g,q.z*g,q.w*g);});if(R.hips)pos.push(...R.hips.position.toArray());/* 믹서는 바뀐 값만 뼈에 쓰므로 더한 자세를 걷어 낸다 */set.forEach((b,i)=>b.quaternion.copy(was[i]));if(wp)R.hips.position.copy(wp);}}
 finally{mixer.stopAllAction();mixer.uncacheRoot(scene);}
 const put=(name,K,v)=>{const tr=new K(name,Float32Array.from(times),Float32Array.from(v)),i=clip.tracks.findIndex(q=>q.name===name);if(i<0)clip.tracks.push(tr);else clip.tracks[i]=tr;};
 set.forEach((b,i)=>put(b.name+'.quaternion',T.QuaternionKeyframeTrack,out[i]));if(R.hips)put(R.hips.name+'.position',T.VectorKeyframeTrack,pos);clip.resetDuration();}
const grid=(d,n,...more)=>[...new Set([...Array.from({length:n+1},(_,i)=>d*i/n),...more].map(t=>+Math.max(0,Math.min(d,t)).toFixed(5)))].sort((a,b)=>a-b);
/* 공격의 세 겹: 당김(닿기 전 74% 까지 버팀)·실음(닿는 순간)·끝까지 휘두름(닿고 .1초) */
const pull=u=>u<.5?smooth(u/.5):u<.74?1:u<1?1-smooth((u-.74)/.26):0,land=(t,hit)=>t<hit?smooth((t/hit-.74)/.26):1-smooth((t-hit-.05)/.22),over=(t,hit)=>t<=hit?0:t<hit+.1?smooth((t-hit)/.1):1-smooth((t-hit-.13)/.24),jolt=(t,d)=>t<.05?smooth(t/.05):t<.12?1:1-smooth((t-.12)/Math.max(.05,d-.12));
/* 모델을 읽자마자(손 맞추기 앞) 부른다 */
function stance(id,{scene,clips,T,height,at}){const P=on&&Object.hasOwn(STANCE,id)?STANCE[id]:null;if(!P||!scene||!T)return false;try{const R=rig(scene,T);if(!R.hips||!R.arm.L[0]||!R.arm.R[0])return false;scene.updateMatrixWorld(true);
 for(const c of [clips.idle,clips.walk])bake(c,scene,T,R,grid(c.duration,24),()=>add(R,T,P,1,height,'R',false));
 const d=clips.attack.duration,h=clips.hit.duration;bake(clips.attack,scene,T,R,grid(d,40,at),t=>add(R,T,P,t<at?1-smooth(t/at/.4):smooth((t-at-.22)/Math.max(.05,d-at-.24)),height,'R',false));bake(clips.hit,scene,T,R,grid(h,24,.03,.05,.08,.12),t=>add(R,T,P,1-jolt(t,h),height,'R',false));return true;}catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,300);return false;}}
/* 한 종류에 한 번. hand = R4200 tune 의 결과(치는 팔) */
function tune(id,{scene,attack,hit,T,at,hand,height}){const Q=on&&Object.hasOwn(TABLE,id)?TABLE[id]:null;if(!Q||!scene||!T)return false;const t0=performance.now();try{
 const R=rig(scene,T);if(!R.hips)return false;R.tip=hand?.grip?.[0];scene.updateMatrixWorld(true);const tall=()=>{const b=new T.Box3().setFromObject(scene,true);return b.max.y-b.min.y;},H=Math.max(.2,height>0?height:tall()),both=hand?.side==='both'||Q.both===true,side=Q.side||(hand?.side==='L'||hand?.side==='R'?hand.side:R.arm.R[0]?'R':''),b=Q.fly?fly:{aim:AIM,land:LAND,end:END,hit:HITP},keep=hand?.held&&Q.free!==true?{arm:null,off:null}:{};
 if(attack&&at>0){const A=Q.aim===false?null:{...mix(b.aim,Q.aim),...keep},L=mix(b.land,Q.land),E=mix(b.end,Q.end);if(E&&hand?.held)E.arm=null;const d=attack.duration;
  bake(attack,scene,T,R,grid(d,40,at,at*.74,at*.87,at+.05,at+.1),t=>{add(R,T,A,pull(t/at),H,side,both);add(R,T,L,land(t,at),H,side,both);add(R,T,E,over(t,at),H,side,both);});}
 if(hit&&Q.hit!==false){const P={...mix(b.hit,Q.hit),...keep},d=hit.duration;bake(hit,scene,T,R,grid(d,24,.03,.05,.08,.12),t=>add(R,T,P,jolt(t,d),H,side||'R',false,jolt(Math.max(0,t-.03),d)));}
 stats.tuned++;stats.ms+=performance.now()-t0;return true;}catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,300);return false;}}
window.__STORYWORLD_MOB_BOLD_R4201__=Object.freeze({revision:REV,tune,stance,table:TABLE,set:v=>on=!!v,on:()=>on,inspect:()=>({on,stats:{...stats},lastError})});
})();
