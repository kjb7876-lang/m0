// R1444 실패 먼저(R1442 후속, 7분야 QA 권고 12-07): 전용 그림이 아직 없는 사몽 몹(R248 이름 시트 = R410·R1233·R290 임시 그림, R1183 DU 그림)이
//  그 시트가 아직 안 읽힌 첫 순간 엔진 원본 틀(다른 몹) 그림으로 1~16칸 번쩍이던 것(마네킹→greed_fox_hound, 붉은 교정 표시→교주, 사격→드론, 누더기 골렘→꿰맨 아기 인형 그림).
// 고칠 것: 사몽 몹(samongR103)이고 살아 있으면 처음 기다린 때부터 2게임초 동안은 원본 몸을 칠하지 않는다(그림자·체력 줄 등 엔진 그리기는 그대로). 2초가 지나도 안 읽히면 예전대로(영영 안 보이는 일 없게).
// 경계: 사몽 아닌 몹·죽은 몹·그림이 읽힌 몹은 예전 그대로. R1206 복제 몹은 samongR103 를 그대로 가져가므로 같이.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const R=path.join(__dirname,'..','..');
const C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
let n=0,bad=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'ok ':'FAIL ')+m+(c||d===undefined?'':' '+JSON.stringify(d).slice(0,300)));};
// ---- R248 ----
const src=C('mob-unique-r248.js'),dsrc=C('mob-unique-r248-data.js');
const dsb={window:{}};vm.createContext(dsb);vm.runInContext(dsrc,dsb);const D=dsb.window.__STORYWORLD_MOB_UNIQUE_R248_DATA__;
function mk(ready){const drawn=[];const ctx={save(){},restore(){},translate(){},scale(){},drawImage(im){drawn.push(im.src);},scope(meta,f){f();},filter:'',globalAlpha:1};
 const sb={console,Math,JSON,Object,Array,Set,Map,WeakMap,Number,String,Promise,Date,localStorage:{getItem:()=>null,setItem(){}},window:{__STORYWORLD_MOB_UNIQUE_R248_DATA__:D},
  time:10,layer:'DREAM',ctx,project:(x,y)=>({x:x*10,y:y*10}),actorHeight:()=>60,effects:[],player:{x:10,y:10,hp:100},room:{enemies:[]},baseDrawn:[],
  readyImage:p=>ready(p)?{image:{src:p}}:null,ensureImages:()=>Promise.resolve(),tick(){},drawEffect(){},
  drawEnemy(e){e.rc146BodyFrame={path:'assets/story/body.webp'};sb.ctx.drawImage({src:'http://x/m0/assets/story/body.webp'});sb.ctx.drawImage({src:'http://x/m0/assets/fx/shadow.webp'});sb.baseDrawn.push('base');return 'base';}};
 vm.createContext(sb);vm.runInContext(src,sb);return {sb,drawn};}
const sheet=nm=>D.dir+D.sheets[D.byName[nm]].file;
const NM='규칙을 어기지 않는 마네킹';
{let rdy=false;const {sb,drawn}=mk(()=>rdy);const e={id:'sm103:sz115-S04-4:a:1',name:NM,samongR103:'S-04',x:3,y:4,hp:10};
 sb.drawEnemy(e);ok('R248 ① 사몽 몹: 시트가 아직 안 읽힌 첫 그리기에 원본 몸(엔진 그림)을 칠하지 않음',!drawn.some(p=>/story\/body/.test(p)),drawn);
 ok('R248 ① 그동안에도 엔진 그리기(그림자·체력 줄 등)는 돈다',sb.baseDrawn.length===1&&drawn.some(p=>/fx\/shadow/.test(p)),drawn);
 drawn.length=0;sb.time=11.9;sb.drawEnemy(e);ok('R248 ① 2게임초 안(1.9초)은 계속 원본 몸 안 칠함',!drawn.some(p=>/story\/body/.test(p)),drawn);
 drawn.length=0;sb.time=12.2;sb.drawEnemy(e);ok('R248 ② 경계: 2게임초가 지나도 안 읽히면 예전대로 원본 몸(영영 안 보이지 않게)',drawn.some(p=>/story\/body/.test(p)),drawn);
 rdy=true;drawn.length=0;sb.drawEnemy(e);ok('R248 ③ 회귀: 읽힌 뒤엔 제 이름 시트로 그리고 원본 몸 안 칠함',drawn.includes(sheet(NM))&&!drawn.some(p=>/story\/body/.test(p)),drawn);}
{const {sb,drawn}=mk(()=>false);const e={id:'r1206:fill:dist04:x',r1206Fill:true,name:NM,samongR103:'S-04',x:3,y:4,hp:10};sb.drawEnemy(e);
 ok('R248 ④ R1206 복제 몹(samongR103 그대로)도 같은 처리',!drawn.some(p=>/story\/body/.test(p)),drawn);}
{const {sb,drawn}=mk(()=>false);sb.layer='STORY';const e={id:'a',name:'안정화 집행체',x:3,y:4,hp:10};sb.drawEnemy(e);
 ok('R248 ⑤ 경계: 사몽 아닌 몹은 예전대로(안 읽히면 원본 몸)',drawn.some(p=>/story\/body/.test(p)),drawn);}
{const {sb,drawn}=mk(()=>false);const e={id:'sm103:z:d',name:NM,samongR103:'S-04',x:3,y:4,hp:0,spawnState:'dead',deadAt:9.9};sb.drawEnemy(e);
 ok('R248 ⑥ 경계: 죽은 몹은 예전대로',drawn.some(p=>/story\/body/.test(p)),drawn);}
// ---- R1183 ----
const S83=C('mob-dup-tint-r1183.js');
function w83(zone,loaded){const log=[];const proto={drawImage(img){log.push(img.src);},fillRect(){}};const ctx=Object.create(proto);ctx.filter='none';
 const X={Math,String,Number,Array,Object,JSON,RegExp,Map,Set,WeakMap,console,time:10,setInterval:()=>1,localStorage:{getItem:()=>null,setItem(){}},ctx,room:{id:'ep1b05',samongR103:{zone}},
  Image:function(){this.complete=!!loaded;this.naturalWidth=loaded?10:0;}};
 X.drawEnemy=function(e){ctx.drawImage({src:'https://x/'+e.path});ctx.drawImage({src:'https://x/assets/vfx/mark.webp'});};X.window=X;vm.createContext(X);vm.runInContext(S83,X);return {X,log};}
const GP='assets/r380/mobs/r200-stitched-golem-v2.webp';
{const w=w83('sz115-S01-2',false);const e={name:'기운 누더기 골렘',path:GP,hp:5,maxHp:5,samongR103:'S-01'};w.X.drawEnemy(e);
 ok('R1183 ① 누더기 골렘: DU-05 그림이 안 읽힌 첫 순간 다른 몹(꿰맨 아기 인형 R380) 몸을 칠하지 않음',!w.log.some(s=>s.endsWith(GP)),w.log);
 ok('R1183 ① 그동안에도 이펙트 등 다른 그림은 그대로',w.log.some(s=>/vfx\/mark/.test(s)),w.log);
 w.log.length=0;w.X.time=12.3;w.X.drawEnemy(e);ok('R1183 ② 경계: 2게임초가 지나면 예전대로(색조 입힌 원본)',w.log.some(s=>s.endsWith(GP)),w.log);}
{const w=w83('sz115-S01-2',true);const e={name:'기운 누더기 골렘',path:GP,hp:5,maxHp:5,samongR103:'S-01'};w.X.drawEnemy(e);
 ok('R1183 ③ 회귀: 읽혔으면 DU-05 그림으로 바꿔 그림',w.log.some(s=>/r1187\/mobs\/du05-rag-golem/.test(s))&&!w.log.some(s=>s.endsWith(GP)),w.log);}
{const w=w83('sz115-S01-2',false);const e={name:'꿰맨 아기 인형',path:GP,hp:5,maxHp:5,samongR103:'S-01'};w.X.drawEnemy(e);
 ok('R1183 ④ 경계: 규칙 대상 아닌 짝 몹(꿰맨 아기 인형)은 그대로 그림',w.log.some(s=>s.endsWith(GP)),w.log);}
{const w=w83('sz115-S01-2',false);const e={name:'기운 누더기 골렘',path:GP,hp:0,maxHp:5,samongR103:'S-01'};w.X.drawEnemy(e);
 ok('R1183 ⑤ 경계: 죽은 몹은 예전대로',w.log.some(s=>s.endsWith(GP)),w.log);}
ok('runtime-text 사본이 같음(R248·R1183)',RT('mob-unique-r248.js')===src&&RT('mob-dup-tint-r1183.js')===S83);
console.log(`R1444 CPU ${n-bad}/${n}`);if(bad)process.exit(1);
