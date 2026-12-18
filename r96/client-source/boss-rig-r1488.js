// R1488 보스 뼈대 규격 적용 — 사용자 2026-12-17 07:01Z "뼈대를 각각 특성에 맞게 고유성있게 한다음 모델을 제작하던지 개선적용해주고".
//  규격 문서: docs/boss-rig-standard-r1488.md, 보스별 표: docs/boss-rig-r1488-table.json(이 파일의 classify 로 만든다).
//  · 하는 일: 무한의 탑 보스 3D(R1312~R1410 오버레이 12종)의 뼈를 이름으로 '역할'(척추·머리·턱·날개·망토/옷자락·머리카락·꼬리·사슬/매단 것·
//    도는 고리·떠도는 조각·떠 있는 몸)로 나누고, Dots 클립 위에 역할별 보조 움직임(숨쉬기, 날개 퍼덕임, 옷자락·꼬리·사슬이 몸을 늦게 따라오는 물결,
//    고리 천천히 돌기, 조각 떠돌기)을 얹는다. 손에 든 무기·소켓 뼈는 건드리지 않는다(손을 따라가야 하므로).
//  · 클립이 매 프레임 덮어쓰는 뼈든 아니든 쌓이지 않게: 지난 프레임에 내가 쓴 값과 지금 값이 같으면(믹서가 안 덮음) 저장한 바탕 자세로, 다르면 지금 값을 바탕으로 삼는다.
//    R1325 스타일 멈춤(hold)이 켜진 프레임에는 아무것도 바꾸지 않는다(끊어 그리는 맛 유지).
//  · R1484 apply 를 감싼다(R1484 몸 전체 숨쉬기·기울기 → 이어서 뼈 단위). 탑 보스방 안에서만. 죽으면 .6초에 걸쳐 0 으로 줄인다(도는 고리는 그 자리에서 서서히 멈춤).
//  · 끄기: localStorage storyworld.r1488.bossRig = '0'.
(function(){'use strict';
const REV='R1488-boss-rig-2',KEY='storyworld.r1488.bossRig';
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(e){return d;}};const fin=Number.isFinite;
// ── 규격: 사람형 바탕 뼈 이름(Mixamo/Unity Humanoid 와 같은 이름, 'mixamorig:' 앞붙임 없이)
const STD=Object.freeze(['Hips','Spine','Spine1','Spine2','Neck','Head','Jaw',
 'LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand',
 'LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']);
// 역할별 확장 뼈 이름 앞붙임: X_<부위>_<L|R|C><번호 0부터, 뿌리→끝>
const EXT=Object.freeze({spine:'X',jaw:'X',wing:'X',cloth:'X',hair:'X',tail:'X',chain:'X',orbit:'X',drift:'X',float:'X',limb:'X',prop:'Socket'});
// 역할별 움직임(라디안·Hz). amp 는 끝으로 갈수록 (1+idx*grow) 배, lag 는 마디마다 늦어지는 위상.
const ROLE=Object.freeze({
 spine:{amp:.014,hz:.32,ax:[1,0,.25]},
 neck:{amp:-.006,hz:.32,ax:[1,0,0]},
 head:{amp:-.008,hz:.32,ax:[1,.35,0]},
 jaw:{amp:.035,hz:.9,ax:[1,0,0]},
 wing:{amp:.07,hz:.75,ax:[0,.35,1],lag:.55,grow:.35,mirror:true,floor:.8},
 cloth:{amp:.045,hz:.6,ax:[1,0,.4],lag:.5,grow:.45},
 hair:{amp:.04,hz:.7,ax:[1,0,.5],lag:.5,grow:.4},
 tail:{amp:.08,hz:.55,ax:[0,1,.3],lag:.6,grow:.4},
 chain:{amp:.06,hz:.8,ax:[1,0,1],lag:.45,grow:.3,floor:.55},
 orbit:{spin:.35,ax:[0,1,0]},
 drift:{amp:.09,hz:.27,ax:[1,1,1],lag:.9,floor:1},
 float:{amp:.025,hz:.4,ax:[1,0,1],floor:1},
 limb:{amp:.03,hz:.5,ax:[1,0,.3],lag:.7,grow:.2}});
// 이름 → 역할. 위에서부터 처음 맞는 것. prop 은 건드리지 않음.
const RULES=[
 ['prop',/socket|weapon|blade|staff|sceptre|gavel|shield|book|ledger_?grip|ledgergrip|bellgrip|grip\b|grip\.|hammer|tool|torch|glasses|signal|seal\d|fx_seal|tank|pack|backrack|plinth|spire|root|crown|antler|thorn|pipe_|^prop_|lid$|trailingroot|contactsettle|coalbase|fissure|dial|visor|helm|mask|gem|harness|^body$|body_dissolve/i],
 ['float',/float|hover/i],
 ['orbit',/halo|(^|[_.\s])ring(?![a-z])|outerband/i],// ring 은 낱말로만: Fringe_L/R 는 아래 cloth(#1413 Codex P2)
 ['drift',/^ash|wisp|rubble|^coin$|^orb$|^eye$|eyeglow|eye_iris|^circular$|^triangle$|^seal$|^acolyte_/i],
 ['wing',/wing|pinion|flap_/i],
 ['tail',/tail|dorsal|vine|tentacle/i],
 ['hair',/hair|plume|hoodtip|pennon|ribbon/i],
 ['chain',/chain|cable|hose|pendulum|lantern|bellobject|^bell$|censer|scroll|shutter|accessory|secondary_/i],
 ['cloth',/cape|cloth|hem|robe|coat|skirt|tasset|tabard|rags|mantle|train|fringe|veil|shroud|torn|^paul_|pauldron/i],
 ['jaw',/jaw|mouth|cantor$|^(inner|outer)_[LRC]\d*$/i],
 ['limb',/arachnid|^arm[ab]_|^aux[lr][ab]_|mech_|claw|^digit|effigy/i],
 ['head',/^head$/i],['neck',/^neck$/i],
 ['spine',/^(spine|spine1|spine2|chest|upperchest|torso|spine_chest|spine_organ)$/i]];
function side(n){if(/(^|[_.\s])(L|Left)(\d*|_?Tip)?$|[_.]L[_.\d]|Left|(^|[_.\s])left(?=$|[_.\s\d])|^Up_L|_L\d|(?<=[a-z])L\d*$|(?<=[a-z])L(?=\d)/.test(n))return 'L';
 if(/(^|[_.\s])(R|Right)(\d*|_?Tip)?$|[_.]R[_.\d]|Right|(^|[_.\s])right(?=$|[_.\s\d])|^Up_R|_R\d|(?<=[a-z])R\d*$|(?<=[a-z])R(?=\d)/.test(n))return 'R';return 'C';}
function index(n){let k=0;const d=n.match(/(\d+)(?!.*\d)/);if(d)k=Math.min(12,+d[1]);
 if(/base|upper(?!arm)/i.test(n))k=Math.max(k,0);if(/mid|middle|bend/i.test(n))k=Math.max(k,1);if(/lower(?!arm)/i.test(n))k=Math.max(k,2);if(/tip|end$|tail$/i.test(n))k+=1;return k;}
// 사람형 바탕 이름 대응(지금 Dots GLB 의 여러 이름 → 규격 이름). 못 맞추면 null.
function stdName(n){const s=side(n),S=s==='L'?'Left':s==='R'?'Right':'';const t=n.replace(/[_.\s]?(L|R|Left|Right)$/,'').replace(/^(L|R)_/,'').replace(/^(Left|Right)/,'');
 if(/^(hips|hip|pelvis)$/i.test(n))return 'Hips';if(/^(spine|torso)$/i.test(n))return 'Spine';if(/^(chest|spine_chest|spine1)$/i.test(n))return 'Spine1';if(/^(upperchest|spine2)$/i.test(n))return 'Spine2';
 if(/^neck$/i.test(n))return 'Neck';if(/^head$/i.test(n))return 'Head';if(/^jaw$/i.test(n))return 'Jaw';
 if(!S)return null;
 if(/^(shoulder|clavicle)$/i.test(t))return S+'Shoulder';if(/^(upperarm|arm|upper|bicep|up)$/i.test(t))return S+'Arm';
 if(/^(forearm|lowerarm|fore)$/i.test(t))return S+'ForeArm';if(/^(hand|palm)$/i.test(t))return S+'Hand';
 if(/^(thigh|upleg)$/i.test(t))return S+'UpLeg';if(/^(shin|calf|leg|lowerleg|greave)$/i.test(t))return S+'Leg';if(/^(foot|boot)$/i.test(t))return S+'Foot';if(/^(toe|toebase)$/i.test(t))return S+'ToeBase';return null;}
function classify(n){n=String(n||'');const std=stdName(n);let role=null;for(const [r,re] of RULES)if(re.test(n)){role=r;break;}
 if(std&&!['Spine','Spine1','Spine2','Neck','Head','Jaw'].includes(std))role=null;
 const sd=side(n),ix=index(n);const part=n.replace(/(^|[_.])(L|R|C|Left|Right)(?=$|[_.\d])/g,'$1').replace(/(?<=[a-z])(L|R)(?=$|\d)/g,'').replace(/\d+/g,'').replace(/[^A-Za-z]/g,'')||'Bone';
 const ext=role&&EXT[role]?EXT[role]+'_'+part+'_'+sd+ix:null;
 return {name:n,role:role==='prop'?null:role,prop:role==='prop',std,side:sd,index:ix,ext:std?null:ext};}
// 몸 꼴(아키타입) — 뼈 목록 전체로 정한다.
function archetype(names){const c=names.map(classify),has=r=>c.some(x=>x.role===r),legs=c.some(x=>/UpLeg|Leg$/.test(x.std||''));
 const many=c.filter(x=>x.role==='limb').length;const tags=[];
 if(many>=8)tags.push('Arachnid');if(has('wing'))tags.push('Wings');if(has('tail'))tags.push('Tail');if(has('cloth'))tags.push('Cloth');if(has('orbit')||has('drift'))tags.push('Orbit');
 const base=!legs&&has('float')?'Floating':!legs&&c.length<=6?'Construct':legs?'Humanoid':'Floating';return [base,...tags].join('+');}

let modeAt=-1e9,modeCache=true;function on(){const t=G(()=>performance.now(),0);if(t-modeAt>1000){modeAt=t;modeCache=G(()=>localStorage.getItem(KEY),null)!=='0';}return modeCache;}
const stats={rigs:0,bones:0,applied:0,skipped:0,errors:0};
function bonesOf(i){const out=[];const m=i&&i.model;if(!m)return out;const visit=o=>{if(o.isBone)out.push(o);};if(typeof m.traverse==='function')m.traverse(visit);return out;}
function rig(i){let r=i.r1488;if(r)return r;const list=[];for(const b of bonesOf(i)){const c=classify(b.name);if(!c.role)continue;const q=b.quaternion;
  list.push({b,c,P:ROLE[c.role],base:[q.x,q.y,q.z,q.w],last:null});}
 r=i.r1488={list,arch:archetype(bonesOf(i).map(b=>b.name)),ph:Math.random()*Math.PI*2,lt:NaN,energy:.35,fade:1};stats.rigs++;stats.bones+=list.length;return r;}
function qmul(a,b){return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function qnorm(v){const l=Math.hypot(v[0],v[1],v[2],v[3])||1;return [v[0]/l,v[1]/l,v[2]/l,v[3]/l];}
function qaxis(ax,ang){const l=Math.hypot(ax[0],ax[1],ax[2])||1,s=Math.sin(ang/2)/l;return [ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(ang/2)];}
const same=(q,v)=>v&&Math.abs(q.x-v[0])<1e-7&&Math.abs(q.y-v[1])<1e-7&&Math.abs(q.z-v[2])<1e-7&&Math.abs(q.w-v[3])<1e-7;
function write(q,v){if(typeof q.set==='function')q.set(v[0],v[1],v[2],v[3]);else{q.x=v[0];q.y=v[1];q.z=v[2];q.w=v[3];}}
// 한 뼈의 이번 프레임 보조 회전 각(라디안)
function angle(P,c,t,ph,energy,kick){const k=c.index||0,amp=P.amp*(1+k*(P.grow||0))*energy,lag=(P.lag||0)*k;
 return amp*Math.sin((t*P.hz*Math.PI*2)+ph-lag)+(P.lag?kick*(P.amp*1.6)*Math.sin(Math.max(0,kick)*9-lag):0);}
function bones(i,e,dead,t){const r=rig(i);if(!r.list.length)return;
 const dt=fin(r.lt)&&fin(t)?Math.max(0,Math.min(.1,t-r.lt)):0;r.lt=t;
 const pose=i.pose||'idle',goal=dead?0:pose==='walk'||pose==='move'?1:/attack|cast|skill|special/.test(pose)?1.25:pose==='hit'?.9:.4;
 r.energy+=(goal-r.energy)*Math.min(1,dt*4);r.fade=dead?Math.max(0,r.fade-dt/.6):Math.min(1,r.fade+dt/.4);
 const kick=fin(i.hitAt)&&t-i.hitAt<.6?1-(t-i.hitAt)/.6:0;
 for(const x of r.list){const q=x.b.quaternion;if(!same(q,x.last))x.base=[q.x,q.y,q.z,q.w];
  const P=x.P;if(P.spin)x.sa=((x.sa||0)+dt*P.spin*r.fade)%(Math.PI*2);const a=P.spin?x.sa:angle(P,x.c,t,r.ph,r.fade*(P.floor?Math.max(P.floor,r.energy):r.energy),kick*r.fade);const ax=P.mirror&&x.c.side==='R'?[-P.ax[0],P.ax[1],-P.ax[2]]:P.ax;
  const v=qnorm(qmul(x.base,qaxis(ax,a)));write(q,v);x.last=v;}
 stats.applied++;}
// 꺼지거나 탑 밖으로 나가면 클립이 다시 쓰지 않는 뼈를 원래 자세로 되돌림
function rest(i){const r=i&&i.r1488;if(!r)return;for(const x of r.list){const q=x.b.quaternion;if(x.last&&same(q,x.last))write(q,x.base);x.last=null;x.sa=0;}}
// R1325 모션 끊기(fps) 켜짐: 오버레이가 이번 프레임 이미 hold(i,t)를 물었음. hold 는 새 자세를 허락할 때 i.r1325At=t 로 바꾸므로
// 여기서 또 부르면 늘 멈춤이 된다(#1413 Codex P2). 그래서 다시 묻지 않고 오버레이의 결정(r1325At===t 면 새 자세)을 읽는다.
function held(i,t){const S=window.__STORYWORLD_MOB3D_STYLE_R1325__;if(!S||!i)return false;
 if(typeof S.on==='function'&&typeof S.parts==='function'){if(!S.on()||!S.parts().fps||(S.raw&&S.raw(i.kind)))return false;return fin(i.r1325At)&&i.r1325At!==t;}
 return !!(S.hold&&S.hold(i,t));}
function inTower(L){return G(()=>L&&L.inTower?L.inTower():room&&room.towerR1431===true,false);}
function wrap(L){const orig=L&&L.apply;const apply=function(i,e,dead,t){if(orig)orig(i,e,dead,t);
  try{if(!i||!fin(t))return;if(!on()||!inTower(L)){rest(i);return;}if(G(()=>held(i,t),false)){stats.skipped++;return;}bones(i,e,dead,t);}catch(err){stats.errors++;}};
 return Object.freeze(Object.assign({},L||{},{apply,r1488:REV}));}
const API=Object.freeze({revision:REV,STD,EXT,ROLE,classify,stdName,archetype,on,stats:()=>({...stats})});
window.__STORYWORLD_BOSS_RIG_R1488__=API;
const L=window.__STORYWORLD_BOSS_LIFE_R1484__;if(L&&!L.r1488)window.__STORYWORLD_BOSS_LIFE_R1484__=wrap(L);
})();
