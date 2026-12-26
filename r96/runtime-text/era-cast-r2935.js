// R2935 시대에 맞춘 인물 그림. 사용자 2026-12-26 "나태보스 현대한국인청년으로 연출하라니까 왜 중세중국버전으로 되어있냐 시대상에 안맞는 것들은 다시생성해".
//  · 나태에 잠식된 남자(ep1b02): 옛 2D(승려풍 좌상 R104·R380·R1163·R1377, 긴 옷 도사풍 R1395) 대신 새 3D 인형에서 뽑은 시트(민소매와 고무줄 바지, 등에 제 방의 쓰레기 더미)를 쓴다.
//  · 옛 그림은 지우지 않는다. R1377 그림 표의 그 보스 한 줄을 바꾸고, 다른 길(무한생존·이름 카드·옛 단계 그림)이 옛 파일을 부르면 같은 크기의 새 그림을 건넨다(<img> 의 주소만 바꿈).
//  · 새 인물을 넣을 때: CAST 에 한 덩어리를 더한다. 옛 파일과 새 파일의 가로·세로가 같아야 칸이 어긋나지 않는다(검사 r96/qa/r2935).
(function(){'use strict';
if(window.__STORYWORLD_ERA_CAST_R2935__)return;
const DIR='assets/r2935/sloth-man/',LEV='assets/r2935/leviathan/',COOK='assets/r2935/kitchen-overseer/',GUARD='assets/r2935/corpse-bodyguard/',BOY='assets/r2935/mammon-boy/',DOC='assets/r2935/stabilizer/',NIGHT='assets/r2935/night-auditor/',WIT='assets/r2935/wrong-way-witness/',BLUE='assets/r2935/blue-executor/',PASTOR='assets/r2935/heretic-pastor-baekion/',MAN='assets/generated-v31224/actors-normalized/',
 sheet=(f,n,foot,more)=>({path:DIR+f+n+'.webp',n,feet:Array(n).fill(foot),...more}),lev=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:LEV+f+n+'.webp'}),cook=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:COOK+f+n+'.webp'}),guard=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:GUARD+f+n+'.webp'}),boy=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:BOY+f+n+'.webp'}),
 /** 자세 아홉 장 한 벌: 땅줄 g 하나에 몸 가운데만 다른 장(공격·쓰러짐)을 따로 적는다 */
 set=(d,g,cx={})=>Object.fromEntries([['idle_side',6],['walk_side',6],['atk_side',6],['hit_side',3],['death_side',6],['walk_up',4],['atk_up',6],['walk_down',4],['atk_down',6]].map(([f,n])=>[f,{path:d+f+n+'.webp',n,feet:Array(n).fill(g),...(cx[f]?{cx:cx[f]}:{})}])),
 six=(d,o,fs=['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6'])=>Object.fromEntries(fs.map(f=>[d+f+'.webp',o+f+'.webp']));
const CAST={'b02-boss@ep1b02':{
 row:{name:'나태에 잠식된 남자',r2935:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:{
  idle_side:sheet('idle_side',6,481),walk_side:sheet('walk_side',6,481),atk_side:sheet('atk_side',6,482),hit_side:sheet('hit_side',3,481),death_side:sheet('death_side',6,439,{cx:327}),
  walk_up:sheet('walk_up',4,482),atk_up:sheet('atk_up',6,482),walk_down:sheet('walk_down',4,485),atk_down:sheet('atk_down',6,482)}},
 swap:{
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b02-boss-p${i}.webp`,DIR+`pose${i}.webp`])),
  'assets/r1163/bosses/b02-idle6.webp':DIR+'idle6-256.webp','assets/r1163/bosses/b02-hit4.webp':DIR+'hit4-256.webp','assets/r380/mobs/sloth-burden-man-v1.webp':DIR+'burden8-256.webp','assets/sw0014/b02-boss-gait.webp':DIR+'gait6.webp',
  ...Object.fromEntries(['walk_side6','atk_side6','idle_side6','walk_up4','atk_up6','walk_down4','atk_down6'].flatMap(f=>['assets/r1377/b02-boss-ep1b02/','assets/r1395/005-man-consumed-by-sloth/'].map(d=>[d+f+'.webp',DIR+f+'.webp']))),
  ...Object.fromEntries(['3aeb0a8a10c3_boss_sloth_human','62f51ebe2d08_boss_sloth_demon','8aaae586168d_sloth-idle'].map(f=>[MAN+f+'.webp',MAN+'4d4341de35e5_ep1b02_sloth_man_phase0.webp'])),
  ...Object.fromEntries(['6718d030af34_sloth-rain','adbd7642c323_sloth-attack','f1962e5893b4_sloth-hit'].map(f=>[MAN+f+'.webp',MAN+'756dc911bd4f_sloth-human-attack.webp']))}},
'b03-boss@ep1b03':{/* R2937: 초록 뱀을 두른 양복 남자(R1395) → 정본의 누나. 금 간 안경, 올려 묶은 머리, 검은 정장, 목에 감긴 시꺼먼 뱀. 뱀으로 바뀐 옛 모습(envy-*)은 그대로 둔다 */
 row:{name:'호텔 부매니저 · 레비아탄',r2937:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:390,sheets:{
  idle_side:lev('idle_side',6,482),walk_side:lev('walk_side',6,484),atk_side:lev('atk_side',6,484),hit_side:lev('hit_side',3,482),death_side:lev('death_side',6,488,{cx:235}),
  walk_up:lev('walk_up',4,485),atk_up:lev('atk_up',6,486),walk_down:lev('walk_down',4,488),atk_down:lev('atk_down',6,484)}},
 swap:{
  ...Object.fromEntries(['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6'].map(f=>['assets/r1395/007-leviathan-hotel-assistant-manager/'+f+'.webp',LEV+f+'.webp'])),
  'assets/r620/bosses/b03-idle6.webp':LEV+'idle6-672.webp','assets/r620/bosses/b03-hit4.webp':LEV+'hit4-672.webp','assets/r1029/float/1a8ca2c5759b-ep1b03-envy-sister-phase0.webp':LEV+'float8-502.webp',[MAN+'1a8ca2c5759b_ep1b03_envy_sister_phase0.webp']:LEV+'phase0-672.webp',
  ...Object.fromEntries(['','assets/r99/clean/','assets/r425/clean/','assets/r700/clean/'].map(d=>[d+MAN+'9f845f4d58bf_envy-human-attack.webp',LEV+'attack-672.webp']))}},
'mb-ep1b04@ep1b04':{/* R2938: 갈색 누더기를 걸친 중세 푸줏간 주인(R1395) → 요즘 호텔 조리사. 흰 조리모, 얼룩진 흰 조리복, 검은 앞치마. 무쇠 솥과 배 속의 불은 그대로 */
 row:{name:'폐기주방 감독',r2938:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:314,sheets:{
  idle_side:cook('idle_side',6,483),walk_side:cook('walk_side',6,484),atk_side:cook('atk_side',6,483),hit_side:cook('hit_side',3,483),death_side:cook('death_side',6,457,{cx:253}),
  walk_up:cook('walk_up',4,482),atk_up:cook('atk_up',6,482),walk_down:cook('walk_down',4,484),atk_down:cook('atk_down',6,452)}},
 swap:{
  ...Object.fromEntries(['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6'].map(f=>['assets/r1395/010-waste-kitchen-overseer/'+f+'.webp',COOK+f+'.webp'])),
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1b04-p${i}.webp`,COOK+`p${i}-457.webp`])),...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1b04-${v}.webp`,COOK+`move-${v}-384.webp`])),
  [MAN+'947dfea12b7e_discarded_kitchen_overseer.webp']:COOK+'idle-672.webp','assets/episode1b/generated-v393/discarded_kitchen_overseer.webp':COOK+'idle-418.webp','assets/rc140/story-cycle-motions/mb-ep1b04-atlas.png':COOK+'atlas3-512.webp'}},
'mb-ep1b08@ep1b08':{/* R2939: 실크해트와 금 자수, 청록 누더기의 유럽 무덤지기(R1395) → 요즘 경호원의 시체. 검은 선글라스, 귀 무전기, 검은 정장에 넥타이. 자세와 손톱은 그대로 */
 row:{name:'흑마법사의 시체경호체',r2939:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:352,sheets:{
  idle_side:guard('idle_side',6,490),walk_side:guard('walk_side',6,488),atk_side:guard('atk_side',6,489),hit_side:guard('hit_side',3,489),death_side:guard('death_side',6,476,{cx:218}),
  walk_up:guard('walk_up',4,492),atk_up:guard('atk_up',6,490),walk_down:guard('walk_down',4,490),atk_down:guard('atk_down',6,480)}},
 swap:{
  ...Object.fromEntries(['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6'].map(f=>['assets/r1395/020-black-mage-corpse-warden/'+f+'.webp',GUARD+f+'.webp'])),
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1b08-p${i}.webp`,GUARD+`p${i}-435.webp`])),...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1b08-${v}.webp`,GUARD+`move-${v}-384.webp`])),
  'assets/rc140/story-cycle-motions/mb-ep1b08.png':GUARD+'trio-724.webp'}},
'b06b-boss@ep1b06b':{/* R2940: 검은 누더기 망토(R1395) → 산장에서 앓는 어머니를 흔들던 가난한 소년. 누빈 솜 점퍼, 빨간 목도리, 골덴 바지, 털 장화. 황금 깃털과 동전 주머니는 그대로 */
 row:{name:'소년이 된 총지배인 · 맘몬',r2940:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:380,sheets:{
  idle_side:boy('idle_side',6,476),walk_side:boy('walk_side',6,475),atk_side:boy('atk_side',6,477),hit_side:boy('hit_side',3,475),death_side:boy('death_side',6,467,{cx:207}),
  walk_up:boy('walk_up',4,477),atk_up:boy('atk_up',6,477),walk_down:boy('walk_down',4,480),atk_down:boy('atk_down',6,459)}},
 swap:{
  ...Object.fromEntries(['walk_side6','atk_side6','hit_side3','walk_up4','atk_up6','walk_down4','atk_down6'].map(f=>['assets/r1395/015-mammon-boy-general-manager/'+f+'.webp',BOY+f+'.webp'])),'assets/r1395/015-mammon-boy-general-manager/idle_side4.webp':BOY+'idle4-512.webp',
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b06b-boss-p${i}.webp`,BOY+`p${i}-296.webp`])),'assets/sw0014/b06b-boss-gait.webp':BOY+'gait6-227.webp'}},
'mb-ep1a08@ep1a08':{/* R2941: 피에 전 갈색 누더기(R1395) → 1408호 병원의 안정화 감독. 흰 의사 가운, 청록 수술복과 모자·긴 장갑, 흰 병원 신발. 가면과 형광등 막대는 그대로 */
 row:{name:'백의 안정화 감독',game:'백의 안정화 감독',r2941:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:396,sheets:set(DOC,479,{atk_side:181})},
 swap:{...six('assets/r1395/215-stabilization-supervisor/',DOC,['walk_side6','atk_side6','hit_side3','walk_up4','atk_up6','walk_down4','atk_down6']),'assets/r1395/215-stabilization-supervisor/idle_side4.webp':DOC+'idle4-512.webp',
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-ep1a08-p${i}.webp`,DOC+`p${i}-359.webp`])),...Object.fromEntries(['side','up','down'].map(v=>[`assets/r974/move/mb-ep1a08-${v}.webp`,DOC+`move-${v}-384.webp`])),'assets/rc140/story-cycle-motions/mb-ep1a08-atlas.png':DOC+'atlas3-512.webp'}},
'mb-murder02@murder02':{/* R2942: 청동 등짐의 갈색 누더기(R1395) → 빈 방의 장부를 지키는 밤 당직 직원. 진홍 제복 외투와 금줄, 흰 셔츠에 검은 넥타이, 명찰, 흰 장갑, 검은 구두. 새장 머리와 종과 장부는 그대로 */
 row:{name:'공실장부 당직감사',r2942:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:395,sheets:set(NIGHT,478,{death_side:196})},
 swap:{...six('assets/r1395/042-vacancy-ledger-night-auditor/',NIGHT),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-murder02-p${i}.webp`,NIGHT+`p${i}-305.webp`])),
  'assets/r1029/float/mb-murder02-p4.webp':NIGHT+'float8-212.webp','assets/r1367/mb-murder02-walk8.webp':NIGHT+'walk8-231.webp','assets/rc140/story-cycle-motions/mb-murder02.png':NIGHT+'trio-724.webp'}},
'mb-murder01@murder01':{/* R2943: 검은 누더기 망토(R1395) → 비 오는 밤 횡단보도의 목격자. 흙탕물 튄 투명 우비, 형광 안전 조끼, 붉은 고무 장갑, 남색 작업 바지. 등에 진 표지판과 신호등은 그대로 */
 row:{name:'파란불 역주행 목격자',r2943:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:395,sheets:set(WIT,479,{atk_side:270,death_side:182})},
 swap:{...six('assets/r1395/041-blue-signal-wrong-way-witness/',WIT),...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/mb-murder01-p${i}.webp`,WIT+`p${i}-367.webp`])),
  'assets/r1029/float/mb-murder01-p4.webp':WIT+'float8-252.webp','assets/r1367/mb-murder01-walk8.webp':WIT+'walk8-282.webp','assets/rc140/story-cycle-motions/mb-murder01.png':WIT+'trio-724.webp'}},
'blue-executor@murder03':{/* R2944: 검은 누더기와 나무 상자(R1395) → 옥상의 파란불 집행체. 파란 우비와 고무 장화, 등에 꺾인 가드레일, 손에 보행자 신호등 */
 row:{name:'파란불',r2944:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:393,sheets:set(BLUE,479,{atk_side:273,death_side:172})},
 swap:{...six('assets/r1395/044-blue-executor/',BLUE),...six('assets/r1377/blue-executor-murder03/',BLUE,['walk_side8','idle_side6','walk_up4','atk_up6','walk_down4','atk_down6']),'assets/episode1b/generated-v394/blue_executor.webp':BLUE+'pose-418.webp',
  ...Object.fromEntries(['attack','charge','idle'].flatMap(k=>[[`assets/generated-story10-cycle-20261005/cyclic-murder/blue_executor_${k}.png`,BLUE+k+'-1254.webp'],[`assets/r1349/mobs/blueexec-blue_executor_${k}.webp`,BLUE+k+'-1229.webp']])),
  'assets/r1029/float/blue-executor-charge.webp':BLUE+'float8-250.webp','assets/r1224/float/blue-executor-idle.webp':BLUE+'float8-194.webp','assets/r1367/blue-executor-charge-walk8.webp':BLUE+'walk8-300.webp','assets/r1367/blue-executor-idle-walk8.webp':BLUE+'walk8-233.webp'}},
'c103-boss@cult03':{/* R2945: 파란 갑옷의 기사와 날개(R1377·R1392) → 교단의 이단 목사. 흰 가운과 검은 목사복, 흰 목깃, 금줄 두른 진홍 스톨, 등에 부러진 예배당 의자 널. 옛 자세 한 장(boss-actions-20261011/c103-boss-poses)은 사몽의 다른 보스도 쓰므로 바꾸지 않는다 */
 row:{name:'이단의목사 백이온',game:'이단의목사 백이온',r2945:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:396,sheets:(o=>({...o,death_side:{...o.death_side,feet:Array(6).fill(474)}}))(set(PASTOR,480,{death_side:197}))},
 swap:{...six('assets/r1392/24-heretic-pastor-baekion/',PASTOR,['walk_side6','atk_side6','hit_side3','walk_up4','atk_up6','walk_down4','atk_down6']),'assets/r1392/24-heretic-pastor-baekion/idle_side4.webp':PASTOR+'idle4-512.webp',
  ...six('assets/r1377/c103-boss-cult03/',PASTOR,['idle_side6','walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6']),'assets/r1349/mobs/baekion-c103-boss-poses.webp':PASTOR+'poses4-600.webp','assets/r1349/mobs/baekion-c103-boss-poses-float.webp':PASTOR+'float8-600.webp'}}};
const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,MAP=new Map(),stats={swapped:0};
for(const [key,c] of Object.entries(CAST)){if(T&&T.enemies)T.enemies[key]=c.row;for(const [a,b] of Object.entries(c.swap))MAP.set(a,b);}
/* R2946 악성 사념체(사용자 2026-12-26 "응 사념체애들특히"): 상투·댕기·저고리 차림을 정본의 요즘 사람으로 다시 그렸다. 칸·발 줄·동작이 옛 시트와 같아 R1462·R1463 의 표는 그대로 두고 그림만 바꿔 건넨다.
   백태강·백재인 짧은 머리의 도복 / 한시우 짧은 머리의 흰 도복 / 도겸·아린 셔츠와 물감 묻은 앞치마 / 의목사 의사 가운과 청진기 / 서윤 저녁 원피스 / 서문철 금 간 안경 / 지연 블라우스와 식당 앞치마 / 지수 후드 집업 / 태경 셔츠와 넥타이.
   은서(TS-12)의 검은 한복은 요즘 장례의 상복이라 그대로 둔다. 고유 스킬 그림(skill_fx8)도 그대로 */
const SPIRIT=['r1462/sn08','r1462/sn09','r1462/sn13','r1462/sn14','r1462/sn15','r1462/sn19','r1462/sn20','r1463/ts02','r1463/ts05','r1463/ts07','r1463/ts09'];
for(const d of SPIRIT)for(const f of['idle_side4','walk_side6','walk_up4','walk_down4','atk_side6','atk_up6','atk_down6','hit_side3','death_side6','skill_cast_side8','body'])MAP.set(`assets/${d}/${f}.webp`,`assets/r2935/${d.slice(6)}/${f}.webp`);
/** 옛 그림의 주소면 새 그림의 주소를, 아니면 받은 그대로 */
function swap(v){const s=typeof v==='string'?v:v&&typeof v==='object'&&typeof v.href==='string'?v.href:'';if(s.length<20||s.length>600||s.startsWith('data:'))return v;
 const cut=s.search(/[?#]/),e=cut<0?s.length:cut;
 for(let i=s.indexOf('assets/');i>=0&&i<e;i=s.indexOf('assets/',i+7)){if(i>0&&(s[i-1]!=='/'||s.endsWith('/clean/',i)))continue;/* 다듬은 사본(r99/clean/assets/…)은 통째로 적어 둔 것만 */const to=MAP.get(s.slice(i,e));if(to){stats.swapped++;return s.slice(0,i)+to+s.slice(e);}}return v;}
try{const P=window.HTMLImageElement&&window.HTMLImageElement.prototype,d=P&&Object.getOwnPropertyDescriptor(P,'src');
 if(d&&d.set&&d.configurable)Object.defineProperty(P,'src',{...d,set(v){return d.set.call(this,swap(v));}});
 if(P&&P.setAttribute){const f=P.setAttribute;P.setAttribute=function(k,v){return f.call(this,k,String(k).toLowerCase()==='src'?swap(v):v);};}}catch(_){}
window.__STORYWORLD_ERA_CAST_R2935__=Object.freeze({revision:'R2935',names:Object.freeze(Object.values(CAST).map(c=>c.row.name)),swap,stats});
})();
