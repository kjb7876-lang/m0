// R1837 CPU 검사: 사몽 S-06 이끄는 적 셋(적 지휘 개체·적 지휘 기체·검은 명령선)의 2D 그림을 새 3D 모델에서 뽑은 시트로 바꾼다.
//  옛 2D 는 임시 도트 그림(R248)이라 3D 를 불러오기 전, 3D 를 끈 때, 무한생존에서 전혀 다른 몸이 보였다.
//  ① 이름마다 시트 여덟 장, 칸 수와 그림 크기가 맞고 칸 밖으로 잘린 곳이 없다. ② 사몽 몹만 이 그림을 쓰고, 틀을 빌려 준 이야기 몹은 그대로.
//  ③ 새 3D 몸의 크기 자리(kinds 의 size)가 새 시트 경로도 알아본다. ④ 태그 순서·공개 검증 목록·CI 줄·runtime-text 사본.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),R=path.join(__dirname,'../..'),rd=p=>fs.readFileSync(path.join(R,p),'utf8'),F='samong-art-r1837-data.js';
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;if(!c||process.env.V)console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));};
const NAMES={'적 지휘 개체':['cmdentity','c104-mid','cult04'],'적 지휘 기체':['cmdcraft','u206-mid','u206'],'검은 명령선':['cmdwire','mb-hando01','hando01']},NEED={idle_side:4,walk_side:6,atk_side:6,hit_side:3,walk_up:4,atk_up:6,walk_down:4,atk_down:6};
/** webp 의 가로·세로(VP8X·VP8L·VP8) */
function size(f){const b=fs.readFileSync(f),t=b.toString('latin1',12,16);if(t==='VP8X')return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3),(b[20]&16)>0];if(t==='VP8L'){const v=b.readUInt32LE(21);return [1+(v&0x3fff),1+(v>>14&0x3fff),(v>>28&1)>0];}return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff,false];}
const src=fs.existsSync(path.join(R,'client-source',F))?rd('client-source/'+F):'';ok(!!src,'표 파일이 있다');
const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,performance:{now:()=>0},setTimeout:()=>1,localStorage:{getItem:()=>null,setItem(){}},document:{createElement:()=>({getContext:()=>null})},console};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext("var time=0,room={id:'u201',enemies:[],samongR103:{}},player={x:3,y:3},ctx={commands:[]};function addImage(){}function readyImage(p){return {ready:true,image:{src:p,naturalWidth:3072,naturalHeight:512}};}function project(x,y){return {x,y};}function drawEnemy(){}",ctx);
for(const f of ['mob-dir-art-r1377-data.js','samong-art-r1394-data.js'])vm.runInContext(rd('client-source/'+f),ctx);
const before=JSON.stringify(ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies);if(src)vm.runInContext(src,ctx);vm.runInContext(rd('client-source/mob-dir-art-r1377.js'),ctx);
const D=ctx.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,API=ctx.__STORYWORLD_MOB_DIR_ART_R1377__;
{const old=JSON.parse(before);ok(Object.keys(old).every(k=>JSON.stringify(D[k])===JSON.stringify(old[k])),'다른 몹의 그림 줄은 그대로');ok(Object.keys(D).length===Object.keys(old).length+3,'세 줄만 더한다',Object.keys(D).length-Object.keys(old).length);}
const kinds=rd('client-source/boss3d-kinds-e.js');
for(const [nm,[kid,donor,zone]] of Object.entries(NAMES)){const E=D['@samong:'+nm];ok(!!E&&E.name===nm&&E.anyRef===1&&E.cell===512&&E.foot===488&&E.cx===256&&E.vis>=240&&E.vis<=470,nm+': 칸 규격',E&&E.vis);
 for(const [k,c] of Object.entries(NEED)){const S=E?.sheets?.[k],f=S&&path.join(R,'runtime-text',S.path);ok(!!S&&S.n===c&&S.path.startsWith('assets/r1837/')&&fs.existsSync(f),`${nm} ${k}: 그림이 있다`);if(!S||!fs.existsSync(f)){ok(false,`${nm} ${k}: 크기`);continue;}
  const [w,h,a]=size(f);ok(w===512*c&&h===512&&a,`${nm} ${k}: ${c}칸, 투명 바탕`,[w,h,a]);ok(fs.statSync(f).size<330000,`${nm} ${k}: 330 KB 안`,fs.statSync(f).size);
  ok(S.feet?.length===c&&S.feet.every(v=>v>=460&&v<=500&&v===S.feet[0]),`${nm} ${k}: 칸마다 같은 발 줄(제자리 걸음이 위아래로 떨지 않게)`,S.feet);}
 const e=(o={})=>({id:'sm103:sz115-S06-x:lead',nativeId:donor,name:'중간보스 · '+nm+' · 짙은 형상',hp:10,maxHp:10,x:3,y:3,...o});
 const pick=q=>{try{return API.entryOf(q)?.sheets?.walk_side?.path;}catch(x){return String(x);}};
 {ok(String(pick(e())).startsWith('assets/r1837/'),nm+': 사몽에서는 새 시트',pick(e()));ok(!String(pick(e({id:zone+':'+donor,name:'이야기 몹'}))||'').startsWith('assets/r1837/'),nm+': 틀을 빌려 준 이야기 몹은 그대로');}
 const m=kinds.match(new RegExp(kid+":\\{name:'[^}]*?size:(/(?:\\\\.|[^/])+/)"));ok(!!m&&new RegExp(m[1].slice(1,-1)).test(E?.sheets?.walk_side?.path||'없음'),nm+': 새 3D 가 새 시트의 몸 크기를 읽는다',m&&m[1]);}
{const html=rd('runtime-text/index.html'),at=x=>html.indexOf('<script src="./'+x+'"></script>');ok(at(F)>at('samong-art-r1394-data.js')&&at('samong-art-r1394-data.js')>0&&html.split(F).length===2,'태그는 한 번, 사몽 그림 표 뒤');
 ok(fs.existsSync(path.join(R,'runtime-text',F))&&rd('runtime-text/'+F)===src,'runtime-text 사본');const v=fs.readFileSync(path.join(R,'../scripts/verify-r96-public.py'),'utf8');ok(v.includes("'"+F+"'"),'공개 검증 목록');ok(fs.readFileSync(path.join(R,'../.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1837/sheet-cpu-check.cjs'),'CI 줄');
 const man=rd('runtime-manifest.json');ok(Object.keys(NAMES).every(nm=>Object.values(D['@samong:'+nm]?.sheets||{0:{path:'없음'}}).every(S=>man.includes(S.path))),'그림이 목록에 있다');}
console.log(`r1837 시트: ${fail?'FAIL '+fail:'ALL PASS'} ${n}`);process.exit(fail?1:0);
