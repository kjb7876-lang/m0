'use strict';
// R1488 CPU 검사(12-17, 보스 뼈대 규격 + 역할별 보조 움직임):
//  1) classify: 옛 뼈 이름 → 규격 사람형 이름, 확장 뼈 역할·이름(X_<부위>_<L|R|C><번호>), 소켓(무기·왕관·뿔 등)은 안 움직임.
//  2) R1484 apply 감싸기: 원래 몸짓 + 탑 안에서만 뼈 움직임, 끄기 스위치, R1325 멈춤 프레임엔 안 바꿈, 죽으면 바탕 자세로 돌아감,
//     믹서가 덮어쓰는 뼈·안 덮어쓰는 뼈 모두 600프레임 뒤에도 쌓이지 않음.
//  3) docs/boss-rig-r1488-table.json: 51종 GLB 해시·관절이 지금 파일과 같고 확장 뼈 표가 classify 결과와 같다.
//  5) 12-18 회귀: Fringe 는 옷, R1325 fps 끊기에서 hold 두 번 묻지 않음.
//  4) 스크립트 순서(boss-life-r1484 바로 뒤)·실행본 복사.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));const ROOT=path.dirname(R);
const read=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++;};const eq=(a,b,m)=>{assert.equal(a,b,m);n++;};
function load(o={}){const store=Object.assign({},o.store||{});
 const g={console,performance:{now:()=>g.__pt},__pt:0,room:o.room===undefined?{towerR1431:true}:o.room,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);}}};
 g.window=g;vm.createContext(g);
 if(o.r1325){g.requestAnimationFrame=()=>0;g.location={search:''};vm.runInContext(read('mob-3d-style-r1325.js'),g,{filename:'mob-3d-style-r1325.js'});}
 if(o.r1484!==false)vm.runInContext(read('boss-life-r1484.js'),g,{filename:'boss-life-r1484.js'});
 vm.runInContext(read('boss-rig-r1488.js'),g,{filename:'boss-rig-r1488.js'});
 return {g,A:g.__STORYWORLD_BOSS_RIG_R1488__,L:g.__STORYWORLD_BOSS_LIFE_R1484__,store};}
// 1) 이름 규칙
{const {A}=load();ok(A&&A.revision==='R1488-boss-rig-2','전역·판');
 const std={Pelvis:'Hips',Hip:'Hips',Hips:'Hips',Torso:'Spine',Chest:'Spine1',Spine_Chest:'Spine1',UpperArm_R:'RightArm',Arm_L:'LeftArm',ArmR:'RightArm','Upper.L':'LeftArm',Bicep_R:'RightArm',
  Fore_R:'RightForeArm',ForearmL:'LeftForeArm',LowerArm_L:'LeftForeArm',Hand_R:'RightHand','Thigh.L':'LeftUpLeg',ShinR:'RightLeg','Boot.L':'LeftFoot',Foot_L:'LeftFoot',Toe_R:'RightToeBase',Neck:'Neck',Head:'Head'};
 for(const [k,v] of Object.entries(std))eq(A.classify(k).std,v,'사람형 이름 '+k);
 const role={Wing_L2:'wing',WingTipR:'wing',WingUpper_L:'wing',Pinion_R:'wing',CapeL1:'cloth',Hem_C:'cloth',Robe3:'cloth',Veil_Trail:'cloth',Torn_Tabard:'cloth',Hair:'hair',Plume:'hair',Tail_L:'tail',Dorsal:'tail',
  Lantern1_R:'chain',Ledger_Chain:'chain',Cable_L:'chain',Pendulum_R:'chain',Halo:'orbit',Timing_Ring:'orbit',Core_OuterBand:'orbit',Ash_2:'drift',Wisp07:'drift',Rubble3:'drift',Spine_Float:'float',Float:'float',Hover:'float',
  Jaw:'jaw',Mouth_Inner_L:'jaw',Arachnid_R3:'limb',ArmA_2:'limb',Mech_Upper_L_Fore:'limb',DigitL3:'limb',Spine:'spine',Spine_Organ:'spine'};
 for(const [k,v] of Object.entries(role))eq(A.classify(k).role,v,'역할 '+k);
 for(const k of ['Weapon_Socket','Staff','Sceptre','Gavel','Shield_Socket','Book','Crown','Antlers_L','Thorn_R','Pipe_3','Prop_L','Gem','Mask','Visor','Root','HammerSocket','Glasses_Socket','Torch_Socket']){const c=A.classify(k);ok(c.prop&&!c.role,'소켓·단단한 것 '+k);}
 for(const k of ['UpperArm_R','Thigh_L','Hand_L','Foot_R','Hips'])eq(A.classify(k).role,null,'팔다리 뼈는 안 움직임 '+k);
 eq(A.classify('Wing_L2').ext,'X_Wing_L2','확장 이름');eq(A.classify('CapeR0').ext,'X_Cape_R0','확장 이름 R');eq(A.classify('Hem_C').ext,'X_Hem_C0','확장 이름 C');
 eq(A.classify('WingTipR').index,1,'Tip 은 한 마디 뒤');eq(A.classify('Robe5').index,5,'번호');
 eq(A.archetype(['Hips','Spine','Head','Arm_L','Arm_R','Thigh_L','Thigh_R','Shin_L','Shin_R','Wing_L1','Wing_R1','CapeL0']),'Humanoid+Wings+Cloth','몸 꼴 사람+날개+옷');
 eq(A.archetype(['Root','Spine_Float','Head','Veil']),'Floating+Cloth','몸 꼴 떠 있음');
 eq(A.archetype(['Root','Core','Lid']),'Construct','몸 꼴 물체');}
// 2) 적용
function Q(x=0,y=0,z=0,w=1){return {x,y,z,w,set(a,b,c,d){this.x=a;this.y=b;this.z=c;this.w=d;return this;}};}
function bone(name,q){return {isBone:true,name,quaternion:q||Q()};}
const qang=(a,b)=>{const d=Math.abs(a.x*b[0]+a.y*b[1]+a.z*b[2]+a.w*b[3]);return 2*Math.acos(Math.min(1,d));};
function inst(names){const bs=names.map(nm=>bone(nm,Q(.1,.2,.05,Math.sqrt(1-.01-.04-.0025))));
 return {bs,i:{g:{rotation:{x:0,y:1,z:0},scale:{x:2,y:2,z:2,set(a,b,c){this.x=a;this.y=b;this.z=c;}}},model:{traverse(f){bs.forEach(f);}},actions:{death:{clip:{duration:1.9}}},pose:'idle',poseT:0,hitAt:NaN}};}
const NAMES=['Hips','Spine','Head','Arm_L','Weapon_Socket','Crown','Wing_L1','Wing_R1','Wing_L2','CapeL0','CapeL2','Tail_0','Lantern1_R','Halo','Ash_1','Spine_Float','Jaw'];
const BIND=[.1,.2,.05,Math.sqrt(1-.01-.04-.0025)];
{const {g,A,L}=load();ok(L.r1488==='R1488-boss-rig-2'&&L.revision==='R1484-boss-life-1','R1484 전역을 감싸되 판 이름 유지');
 ok(typeof L.retrigger==='function'&&typeof L.walk==='function'&&typeof L.deathHold==='function','R1484 나머지 갈고리 유지');
 const {bs,i}=inst(NAMES);const by=Object.fromEntries(bs.map(b=>[b.name,b]));
 let maxDev={};for(let f=0;f<600;f++){const t=f/60;g.__pt=t*1000;i.pose=f<200?'idle':f<400?'walk':'attack';
  // 믹서 흉내: Spine·Wing_L1·CapeL0 은 클립이 매 프레임 덮어씀(바탕 자세 값), 나머지는 안 덮음
  for(const nm of ['Spine','Wing_L1','CapeL0'])by[nm].quaternion.set(...BIND);
  L.apply(i,{},false,t);for(const b of bs){const d=qang(b.quaternion,BIND);maxDev[b.name]=Math.max(maxDev[b.name]||0,d);}}
 if(process.env.R1488_PRINT)console.log(JSON.stringify(Object.fromEntries(Object.entries(maxDev).map(([k,v])=>[k,+(v*57.3).toFixed(1)]))));
 ok(i.g.rotation.x!==0||i.g.rotation.z!==0||i.g.scale.y!==2,'R1484 몸 전체 몸짓은 그대로 돈다');
 for(const nm of ['Hips','Arm_L','Weapon_Socket','Crown'])ok(maxDev[nm]<1e-6,'안 움직이는 뼈 '+nm);
 for(const nm of ['Spine','Wing_L1','Wing_L2','CapeL0','CapeL2','Tail_0','Lantern1_R','Ash_1','Spine_Float','Jaw','Head'])ok(maxDev[nm]>.004&&maxDev[nm]<.45,'움직임 있고 작다 '+nm+' '+maxDev[nm].toFixed(3));
 ok(maxDev.CapeL2>maxDev.CapeL0,'옷자락 끝이 뿌리보다 크게');ok(maxDev.Halo>.5,'고리는 돈다');
 const st=A.stats();ok(st.rigs===1&&st.bones===13&&st.applied===600&&st.errors===0,'한 번만 뼈 분류, 600프레임 적용 '+JSON.stringify(st));
 // 쌓임 없음: 덮어쓰지 않는 뼈도 3000프레임 더 돌린 뒤 같은 시각 각과 같다(바탕에서 다시 계산)
 for(let f=0;f<3000;f++){const t=10+f/60;g.__pt=t*1000;i.pose=f%400<200?'idle':'walk';L.apply(i,{},false,t);}
 for(const b of bs){if(b.name==='Halo')continue;const d=qang(b.quaternion,BIND);ok(d<.45,'오래 돌려도 바탕 근처 '+b.name+' '+d.toFixed(3));}
 // 죽음: .6초 넘으면 바탕 자세(고리 포함)
 for(let f=0;f<60;f++){g.__pt=(40+f/60)*1000;L.apply(i,{},true,40+f/60);}
 for(const b of bs){if(b.name==='Halo')continue;ok(qang(b.quaternion,BIND)<1e-6,'죽은 뒤 바탕 자세 '+b.name);}
 const h=bs.find(b=>b.name==='Halo').quaternion,h0=[h.x,h.y,h.z,h.w];g.__pt=41.5e3;L.apply(i,{},true,41.5);ok(qang(h,h0)<1e-6,'죽은 뒤 고리는 그 자리에 멈춤(되감기 없음)');}
{// 탑 밖·끄기·멈춤 프레임
 for(const [o,m] of [[{room:{towerR1431:false}},'탑 밖'],[{store:{'storyworld.r1488.bossRig':'0'}},'끄기']]){const {g,L,A}=load(o);const {bs,i}=inst(NAMES);
  for(let f=0;f<30;f++){g.__pt=f*16;L.apply(i,{},false,f/60);}for(const b of bs)ok(qang(b.quaternion,BIND)<1e-6,m+' 안 움직임 '+b.name);eq(A.stats().applied,0,m+' 적용 0');}
 const {g,L,A}=load();g.__STORYWORLD_MOB3D_STYLE_R1325__={hold:()=>true};const {bs,i}=inst(NAMES);for(let f=0;f<30;f++){g.__pt=f*16;L.apply(i,{},false,f/60);}
 for(const b of bs)ok(qang(b.quaternion,BIND)<1e-6,'R1325 멈춤 프레임엔 안 바꿈 '+b.name);eq(A.stats().skipped,30,'멈춤 30번');
 const z=load({r1484:false});eq(z.L,undefined,'R1484 없으면 감싸지 않음');ok(z.A.revision,'전역은 있음');}
{// 제미나이 16번 리뷰 반영: 도중에 끄면 바탕 자세로 복귀, 결과 사원수 단위 길이, 소문자 left/right, Inner_/Outer_ 는 좌우 접미만 턱
 const {g,L,A,store}=load();const {bs,i}=inst(NAMES);for(let f=0;f<60;f++){const t=f/60;g.__pt=t*1000;L.apply(i,{},false,t);}
 ok(bs.some(b=>qang(b.quaternion,BIND)>1e-3),'켜져 있을 땐 움직임');for(const b of bs){const q=b.quaternion;ok(Math.abs(Math.hypot(q.x,q.y,q.z,q.w)-1)<1e-9,'단위 사원수 '+b.name);}
 store['storyworld.r1488.bossRig']='0';g.__pt=5000;L.apply(i,{},false,5);for(const b of bs)ok(qang(b.quaternion,BIND)<1e-6,'끄면 바탕 자세로 '+b.name);
 const a0=A.stats().applied;g.__pt=5016;L.apply(i,{},false,5.016);eq(A.stats().applied,a0,'끈 뒤 적용 없음');
 eq(A.classify('left_wing').side,'L','소문자 left');eq(A.classify('wing_right2').side,'R','소문자 right');eq(A.classify('Cleft').side,'C','단어 속 left 는 아님');
 eq(A.classify('Inner_L').role,'jaw','합창 입 Inner_L');eq(A.classify('Outer_R').role,'jaw','합창 입 Outer_R');ok(A.classify('Inner_01').role!=='jaw','Inner_01 은 턱 아님');ok(A.classify('Outer_Shell').role!=='jaw','Outer_Shell 은 턱 아님');}
// 3) 보스별 표
{const {A}=load();const T=JSON.parse(fs.readFileSync(path.join(ROOT,'docs/boss-rig-r1488-table.json'),'utf8'));eq(T.count,T.bosses.length,'표 개수');ok(T.count>=50,'표 50종 이상');
 for(const b of T.bosses){const buf=fs.readFileSync(path.join(R,'runtime-text',b.glb));eq(crypto.createHash('sha256').update(buf).digest('hex'),b.sha256,'해시 '+b.key);eq(buf.length,b.bytes,'크기 '+b.key);
  const nj=buf.readUInt32LE(12),j=JSON.parse(buf.slice(20,20+nj).toString());const joints=[...new Set((j.skins||[]).flatMap(s=>s.joints))].map(k=>j.nodes[k].name);
  eq(joints.length,b.joints,'관절 수 '+b.key);eq(A.archetype(joints),b.archetype,'몸 꼴 '+b.key);
  const ext=joints.map(x=>A.classify(x)).filter(c=>c.role&&!c.std).map(c=>c.name+'|'+c.role+'|'+c.ext);eq(JSON.stringify(ext),JSON.stringify(b.extensions.map(e=>e.bone+'|'+e.role+'|'+e.standard)),'확장 뼈 '+b.key);}}
// 4) 순서·복사
{const html=read('index.html');const a=html.indexOf('<script src="./boss-life-r1484.js"></script>'),b=html.indexOf('<script src="./boss-rig-r1488.js"></script>');ok(a>0&&b>a,'boss-life-r1484 뒤에 실림');
 ok(!/boss-rig-r1488\.js/.test(html.slice(0,a)),'한 번만');
 eq(fs.readFileSync(path.join(R,'client-source/boss-rig-r1488.js'),'utf8'),read('boss-rig-r1488.js'),'실행본 복사');
 for(const f of ['mob-3d-r1312.js','mob-3d-r1338.js','mob-3d-hf-r1410.js'])ok(read(f).includes('__STORYWORLD_BOSS_LIFE_R1484__?.apply?.(i,e,dead,t)'),'오버레이가 매 프레임 전역 apply 를 부름 '+f);}
{// 12-18 회귀(#1413 Codex P2 두 건): ① Fringe_L/R 는 고리(orbit)가 아니라 옷(cloth) ② R1325 모션 끊기 켜면 오버레이가 이미 물은 hold 결정을 다시 묻지 않음
 const {A}=load();for(const k of ['Fringe_R','Fringe_L','Fringe'])eq(A.classify(k).role,'cloth','술 장식은 옷 '+k);
 for(const k of ['Ring','Timing_Ring','Ring_2','Halo_Ring','Core_OuterBand'])eq(A.classify(k).role,'orbit','고리 '+k);
 for(const k of ['Earring_L','Fringe_R','Springer'])ok(A.classify(k).role!=='orbit','낱말 속 ring 은 고리 아님 '+k);
 // 진짜 R1325 를 싣고 fps 끊기를 켠 채, 오버레이처럼 매 프레임 hold(i,t) 를 먼저 묻고 apply
 const {g,L,A:A2}=load({r1325:true,store:{'storyworld.r1325.mobstyle':'on','storyworld.r1325.mobstyle.parts':'f'}});const S=g.__STORYWORLD_MOB3D_STYLE_R1325__;
 ok(S&&S.on()&&S.parts().fps,'R1325 fps 끊기 켜짐');const {bs,i}=inst(NAMES);i.kind='twB08';let newPose=0,moved=0;const w=bs.find(b=>b.name==='Wing_L2');
 for(let f=0;f<120;f++){const t=f/60;g.__pt=t*1000;const h=S.hold(i,t);if(!h)newPose++;const q0=[w.quaternion.x,w.quaternion.y,w.quaternion.z,w.quaternion.w];L.apply(i,{},false,t);
  const same=w.quaternion.x===q0[0]&&w.quaternion.y===q0[1]&&w.quaternion.z===q0[2]&&w.quaternion.w===q0[3];if(!same)moved++;if(h)ok(same,'멈춤 프레임엔 안 바꿈 f'+f);}
 const st=A2.stats();ok(newPose>=15&&newPose<=25,'10장 끊기로 2초에 약 20번 새 자세 '+newPose);eq(st.applied,newPose,'새 자세 프레임마다 보조 움직임 적용(늘 멈춤 아님)');eq(st.skipped,120-newPose,'나머지는 멈춤');ok(moved>=newPose-1,'날개가 실제로 움직임 '+moved);
 // RAW 종류(hotelChairman)는 R1325 가 끊지 않으니 매 프레임 적용
 const z=load({r1325:true,store:{'storyworld.r1325.mobstyle':'on','storyworld.r1325.mobstyle.parts':'f'}});const zi=inst(NAMES).i;zi.kind='hotelChairman';
 for(let f=0;f<30;f++){const t=f/60;z.g.__pt=t*1000;z.g.__STORYWORLD_MOB3D_STYLE_R1325__.hold(zi,t);z.L.apply(zi,{},false,t);}eq(z.A.stats().applied,30,'끊지 않는 종류는 매 프레임');
 // fps 끄면(기본) 매 프레임 적용
 const y=load({r1325:true});const yi=inst(NAMES).i;for(let f=0;f<30;f++){const t=f/60;y.g.__pt=t*1000;y.g.__STORYWORLD_MOB3D_STYLE_R1325__.hold(yi,t);y.L.apply(yi,{},false,t);}eq(y.A.stats().applied,30,'기본(fps 끔)은 매 프레임');}
console.log('R1488 boss rig CPU check OK',n);
