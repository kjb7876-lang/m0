// R2935 시대에 맞춘 인물 그림. 사용자 2026-12-26 "나태보스 현대한국인청년으로 연출하라니까 왜 중세중국버전으로 되어있냐 시대상에 안맞는 것들은 다시생성해".
//  · 나태에 잠식된 남자(ep1b02): 옛 2D(승려풍 좌상 R104·R380·R1163·R1377, 긴 옷 도사풍 R1395) 대신 새 3D 인형에서 뽑은 시트(민소매와 고무줄 바지, 등에 제 방의 쓰레기 더미)를 쓴다.
//  · 옛 그림은 지우지 않는다. R1377 그림 표의 그 보스 한 줄을 바꾸고, 다른 길(무한생존·이름 카드·옛 단계 그림)이 옛 파일을 부르면 같은 크기의 새 그림을 건넨다(<img> 의 주소만 바꿈).
//  · 새 인물을 넣을 때: CAST 에 한 덩어리를 더한다. 옛 파일과 새 파일의 가로·세로가 같아야 칸이 어긋나지 않는다(검사 r96/qa/r2935).
(function(){'use strict';
if(window.__STORYWORLD_ERA_CAST_R2935__)return;
const DIR='assets/r2935/sloth-man/',LEV='assets/r2935/leviathan/',COOK='assets/r2935/kitchen-overseer/',GUARD='assets/r2935/corpse-bodyguard/',BOY='assets/r2935/mammon-boy/',MAN='assets/generated-v31224/actors-normalized/',
 sheet=(f,n,foot,more)=>({path:DIR+f+n+'.webp',n,feet:Array(n).fill(foot),...more}),lev=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:LEV+f+n+'.webp'}),cook=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:COOK+f+n+'.webp'}),guard=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:GUARD+f+n+'.webp'}),boy=(f,n,foot,more)=>({...sheet(f,n,foot,more),path:BOY+f+n+'.webp'});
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
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b06b-boss-p${i}.webp`,BOY+`p${i}-296.webp`])),'assets/sw0014/b06b-boss-gait.webp':BOY+'gait6-227.webp'}}};
const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,MAP=new Map(),stats={swapped:0};
for(const [key,c] of Object.entries(CAST)){if(T&&T.enemies)T.enemies[key]=c.row;for(const [a,b] of Object.entries(c.swap))MAP.set(a,b);}
/** 옛 그림의 주소면 새 그림의 주소를, 아니면 받은 그대로 */
function swap(v){const s=typeof v==='string'?v:v&&typeof v==='object'&&typeof v.href==='string'?v.href:'';if(s.length<20||s.length>600||s.startsWith('data:'))return v;
 const cut=s.search(/[?#]/),e=cut<0?s.length:cut;
 for(let i=s.indexOf('assets/');i>=0&&i<e;i=s.indexOf('assets/',i+7)){if(i>0&&(s[i-1]!=='/'||s.endsWith('/clean/',i)))continue;/* 다듬은 사본(r99/clean/assets/…)은 통째로 적어 둔 것만 */const to=MAP.get(s.slice(i,e));if(to){stats.swapped++;return s.slice(0,i)+to+s.slice(e);}}return v;}
try{const P=window.HTMLImageElement&&window.HTMLImageElement.prototype,d=P&&Object.getOwnPropertyDescriptor(P,'src');
 if(d&&d.set&&d.configurable)Object.defineProperty(P,'src',{...d,set(v){return d.set.call(this,swap(v));}});
 if(P&&P.setAttribute){const f=P.setAttribute;P.setAttribute=function(k,v){return f.call(this,k,String(k).toLowerCase()==='src'?swap(v):v);};}}catch(_){}
window.__STORYWORLD_ERA_CAST_R2935__=Object.freeze({revision:'R2935',names:Object.freeze(Object.values(CAST).map(c=>c.row.name)),swap,stats});
})();
