// R1454 발록 보스 새 2D 시트(사용자 Gemini 시트 9장, 2026-12-09) CPU 검사.
//  ① 실제 표 순서(index.html 과 같게: R1377 표·R1394·R1395·R1392·R1452·R1435 배율표 다음 R1454)로 읽으면 문 앞(dist06)·결전의 날(ep1a09b) 발록 둘 다 R1454 시트 9장.
//  ② 옛 표의 이름·idle(엔진 그림 기준 배우기)은 그대로, R1435 칸 배율(fk·k)은 새 시트에 붙지 않는다(옛 발록 공격 준비 칸 전용 값).
//  ③ 끄기(storyworld.r1454.balrog {"on":false}) → 옛 R1377 시트 그대로. 다른 보스 표는 그대로.
//  ④ 죽음: R1377 deathSheet(e) 가 발록에는 죽음 6칸, 다른 몹에는 null. R462 deathOwn(look,age) 가 나이에 따라 0→5칸, 시트 밖으로 안 나감, 죽음 시트 없는 look 은 null.
//  ⑤ index.html 순서(R1435 배율표 뒤)·자산 파일.
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'../..');let n=0,fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}else n++;};const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const BASE=['client-source/mob-dir-art-r1377-data.js','client-source/mob-dir-art-r1377.js','client-source/samong-art-r1394-data.js','client-source/mob-2d-r1395-data.js','client-source/mob-2d-r1392-data.js','client-source/mob-2d-r1452-data.js','client-source/mob-uniform-r1435-data.js'];
const NEW='client-source/mob-2d-r1454-data.js',KEYS=['dist06-boss@dist06','dist06-boss@ep1a09b'];
const NEED={idle_side:4,walk_side:6,walk_up:4,walk_down:4,atk_side:6,atk_up:6,atk_down:6,hit_side:3,death_side:6};
function world(zone,store,extra){const st=store||{};const ctx={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:k=>st[k]??null,setItem:()=>{}}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(`var time=0,room={id:${JSON.stringify(zone)},enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}`,ctx);
 for(const f of BASE.concat(extra===false?[]:[NEW])){if(!fs.existsSync(path.join(R,f))){ok(false,'파일 없음 '+f);continue;}vm.runInContext(rd(f),ctx);}return ctx;}
const T=c=>c.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies;
const on=world('dist06'),off=world('dist06',{'storyworld.r1454.balrog':'{"on":false}'}),old=world('dist06',null,false);
// ①②
for(const k of KEYS){const D=T(on)[k],O=T(old)[k];ok(D&&D.r1454===1,'① '+k+' R1454 표시');if(!D)continue;
 for(const [sk,nn] of Object.entries(NEED)){const S=D.sheets[sk];ok(S&&S.path===`assets/r1454/balrog/${sk}${nn}.webp`&&S.n===nn,'① '+k+' '+sk+' 시트 '+JSON.stringify(S&&S.path));
  if(S){ok(Array.isArray(S.feet)&&S.feet.length===nn&&S.feet.every(v=>v>=470&&v<=500),'① '+k+' '+sk+' 발 줄');ok(!S.fk&&!S.k,'② '+k+' '+sk+' R1435 배율 안 붙음 '+JSON.stringify([S.fk,S.k]));
   ok(fs.existsSync(path.join(R,'runtime-text',S.path)),'⑤ 자산 '+S.path);}}
 ok(D.vis>=330&&D.vis<=430,'① vis '+D.vis);ok(D.name===O.name&&JSON.stringify(D.idle)===JSON.stringify(O.idle)&&D.cell===512&&D.foot===488&&D.cx===256,'② 이름·idle·칸 규격 그대로');}
// ③
for(const k of KEYS){ok(String(T(off)[k].sheets.atk_side.path).startsWith('assets/r1377/'),'③ 끄면 옛 시트 '+k);}
for(const k of ['dist00-boss@dist00','a11-boss@ep1a11','b07-boss@ep1b07'])ok(JSON.stringify(T(on)[k])===JSON.stringify(T(old)[k]),'③ 다른 보스 그대로 '+k);
// ④ 죽음 시트
const A=on.__STORYWORLD_MOB_DIR_ART_R1377__;ok(A&&typeof A.deathSheet==='function','④ R1377 deathSheet 있음');
if(A&&A.deathSheet){const bal={id:'b1',name:'발록 · 지옥의 문지기',nativeId:'dist06-boss',x:3,y:3,hp:100,maxHp:100,boss:true};const d=A.deathSheet(bal);
 ok(d&&d.path==='assets/r1454/balrog/death_side6.webp'&&d.n===6&&d.cell===512&&d.vis===T(on)['dist06-boss@dist06'].vis,'④ 발록 죽음 6칸 '+JSON.stringify(d));
 ok(!A.deathSheet({id:'m',name:'뿌리의 문지기',nativeId:'dist00-boss',x:3,y:3,hp:100}),'④ 죽음 시트 없는 보스는 null');
 const o2=off.__STORYWORLD_MOB_DIR_ART_R1377__;ok(!o2.deathSheet(bal),'④ 끄면 발록 죽음 시트 없음');}
const src=rd('client-source/mob-death-r462.js');
const m=src.match(/function deathOwn\([^]*?\n/);ok(!!m,'④ R462 deathOwn 함수');
if(m){const c={Math,Number,Array,isFinite};vm.createContext(c);vm.runInContext(m[0]+';this.f=deathOwn;',c);const f=c.f;
 const look={r1416:true,flip:true,death:{path:'assets/r1454/balrog/death_side6.webp',n:6,cell:512,cx:256,foot:488,feet:[488,488,488,488,488,488],vis:390}};
 const ks=[0,.1,.2,.4,.6,.8,.95,1.3,9].map(a=>{const r=f(look,a);return r?r.frame.assetFrame.sourceRect[0]/512:-1;});
 ok(ks[0]===0&&ks.every((v,i)=>i===0||v>=ks[i-1])&&Math.max(...ks)===5&&ks.every(v=>v>=0&&v<=5),'④ 나이 따라 0→5칸 '+ks);
 const r=f(look,.5);ok(r&&r.path===look.death.path&&r.frame.assetFrame.visibleHeight===390&&r.frame.assetFrame.pivot[0]===256&&r.frame.assetFrame.pivot[1]===488&&r.frame.flip===true&&r.id==='r1454','④ 칸 모양 '+JSON.stringify(r));
 ok(f({r1416:true},.5)===null&&f(null,.5)===null&&f(look,NaN)===null&&f(look,-1)===null,'④ 죽음 시트 없음·이상한 나이 → null');}
ok(/look\.r1416[^;]*look\.death[^;]*deathOwn|deathOwn\(look,age\)/.test(src),'④ drawDyingAsh 가 새 그림 몹 죽음 시트를 씀');
// ⑤ 순서
const html=rd('runtime-text/index.html'),i35=html.indexOf('mob-uniform-r1435-data.js'),i54=html.indexOf('mob-2d-r1454-data.js'),i462=html.indexOf('mob-death-r462.js');
ok(i54>0&&i54>i35,'⑤ index.html 에 R1454 표가 R1435 배율표 뒤');
console.log(fail?`R1454 CPU FAIL ${fail} (ok ${n})`:`R1454 CPU PASS ${n}`);process.exitCode=fail?1:0;
