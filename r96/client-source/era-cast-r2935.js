// R2935 시대에 맞춘 인물 그림. 사용자 2026-12-26 "나태보스 현대한국인청년으로 연출하라니까 왜 중세중국버전으로 되어있냐 시대상에 안맞는 것들은 다시생성해".
//  · 나태에 잠식된 남자(ep1b02): 옛 2D(승려풍 좌상 R104·R380·R1163·R1377, 긴 옷 도사풍 R1395) 대신 새 3D 인형에서 뽑은 시트(민소매와 고무줄 바지, 등에 제 방의 쓰레기 더미)를 쓴다.
//  · 옛 그림은 지우지 않는다. R1377 그림 표의 그 보스 한 줄을 바꾸고, 다른 길(무한생존·이름 카드·옛 단계 그림)이 옛 파일을 부르면 같은 크기의 새 그림을 건넨다(<img> 의 주소만 바꿈).
//  · 새 인물을 넣을 때: CAST 에 한 덩어리를 더한다. 옛 파일과 새 파일의 가로·세로가 같아야 칸이 어긋나지 않는다(검사 r96/qa/r2935).
(function(){'use strict';
if(window.__STORYWORLD_ERA_CAST_R2935__)return;
const DIR='assets/r2935/sloth-man/',MAN='assets/generated-v31224/actors-normalized/',
 sheet=(f,n,foot,more)=>({path:DIR+f+n+'.webp',n,feet:Array(n).fill(foot),...more});
const CAST={'b02-boss@ep1b02':{
 row:{name:'나태에 잠식된 남자',r2935:1,full:1,anyRef:1,idle:[],block:[],cell:512,foot:488,cx:256,vis:340,sheets:{
  idle_side:sheet('idle_side',6,481),walk_side:sheet('walk_side',6,481),atk_side:sheet('atk_side',6,482),hit_side:sheet('hit_side',3,481),death_side:sheet('death_side',6,439,{cx:327}),
  walk_up:sheet('walk_up',4,482),atk_up:sheet('atk_up',6,482),walk_down:sheet('walk_down',4,485),atk_down:sheet('atk_down',6,482)}},
 swap:{
  ...Object.fromEntries([1,2,3,4].map(i=>[`assets/r104/bosses/b02-boss-p${i}.webp`,DIR+`pose${i}.webp`])),
  'assets/r1163/bosses/b02-idle6.webp':DIR+'idle6-256.webp','assets/r1163/bosses/b02-hit4.webp':DIR+'hit4-256.webp','assets/r380/mobs/sloth-burden-man-v1.webp':DIR+'burden8-256.webp','assets/sw0014/b02-boss-gait.webp':DIR+'gait6.webp',
  ...Object.fromEntries(['walk_side6','atk_side6','idle_side6','walk_up4','atk_up6','walk_down4','atk_down6'].flatMap(f=>['assets/r1377/b02-boss-ep1b02/','assets/r1395/005-man-consumed-by-sloth/'].map(d=>[d+f+'.webp',DIR+f+'.webp']))),
  ...Object.fromEntries(['3aeb0a8a10c3_boss_sloth_human','62f51ebe2d08_boss_sloth_demon','8aaae586168d_sloth-idle'].map(f=>[MAN+f+'.webp',MAN+'4d4341de35e5_ep1b02_sloth_man_phase0.webp'])),
  ...Object.fromEntries(['6718d030af34_sloth-rain','adbd7642c323_sloth-attack','f1962e5893b4_sloth-hit'].map(f=>[MAN+f+'.webp',MAN+'756dc911bd4f_sloth-human-attack.webp']))}}};
const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__,MAP=new Map(),stats={swapped:0};
for(const [key,c] of Object.entries(CAST)){if(T&&T.enemies)T.enemies[key]=c.row;for(const [a,b] of Object.entries(c.swap))MAP.set(a,b);}
/** 옛 그림의 주소면 새 그림의 주소를, 아니면 받은 그대로 */
function swap(v){const s=typeof v==='string'?v:v&&typeof v==='object'&&typeof v.href==='string'?v.href:'';if(s.length<20||s.length>600||s.startsWith('data:'))return v;
 const i=s.lastIndexOf('assets/');if(i<0||(i>0&&s[i-1]!=='/'))return v;const cut=s.slice(i).search(/[?#]/),e=cut<0?s.length:i+cut,to=MAP.get(s.slice(i,e));if(!to)return v;stats.swapped++;return s.slice(0,i)+to+s.slice(e);}
try{const P=window.HTMLImageElement&&window.HTMLImageElement.prototype,d=P&&Object.getOwnPropertyDescriptor(P,'src');
 if(d&&d.set&&d.configurable)Object.defineProperty(P,'src',{...d,set(v){return d.set.call(this,swap(v));}});
 if(P&&P.setAttribute){const f=P.setAttribute;P.setAttribute=function(k,v){return f.call(this,k,String(k).toLowerCase()==='src'?swap(v):v);};}}catch(_){}
window.__STORYWORLD_ERA_CAST_R2935__=Object.freeze({revision:'R2935',names:Object.freeze(Object.values(CAST).map(c=>c.row.name)),swap,stats});
})();
