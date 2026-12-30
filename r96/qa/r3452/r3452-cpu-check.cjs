// R3452 화형식당 앞치마 식객: 새 원화(Dots SW-2D-R2276, 종이 봉투·군복·큰 접시)에 맞춘 새 3D 와 전용 2D 시트. 앞 판(R2799)은 식칼을 휘두르는 민짜 모델이었다.
//  ① 3D: ../mob3d/hull.cjs(판정·표·파일·동작) ② 접시: 두 손이 치는 내내 접시 테에 붙어 있고(거리 변화 3cm 아래), 머리 위로 들었다가 아래로 내리친다
//  ③ 2D: 사몽 식객만 새 시트를 받고(이름 같은 이야기 몹·다른 사몽 몹은 제 그림), 시트 칸 수·발 줄·걷는 발 차례 ④ 앞 판 모델은 지우지 않는다
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'../..')+'/',RT=R+'runtime-text/';
const N='화형식당 앞치마 식객',L=[{kind:'apronDiner',name:N,zone:'u204',samong:'sz115-S04-3',glb:'assets/mob3d/r3452-apron-guest.glb',oldGlb:'assets/mob3d/r2799-apron-diner.glb',art:'assets/r3452/apron-guest/',artFile:'idle_side4.webp',src:['assets/r200/shades/diner-ghoul.webp'],sit:true,arm:true,turn:40,eye:[24,28],/* 원화의 접시 타원 350×155 = 눈높이 약 26도 */H:[1.5,2.0],tri:[8000,14000],others:['박수치는 객석의 잔영','불면병동 무안 환자']}];
module.exports=L;if(require.main===module&&process.argv[2])require('../mob3d/hull.cjs')('R3452',__filename,L);else if(require.main===module){
let n=0,bad=0;const ok=(c,m)=>{if(c)n++;else{bad++;process.exitCode=1;console.log('FAIL '+m);}};
const world=f=>{const c={Math,String,Number,Array,Object,JSON,Map,WeakMap,WeakSet,Set,isFinite,RegExp,Uint8ClampedArray,performance:{now:()=>0},setTimeout:f=>{f();return 1;},localStorage:{getItem:()=>null,setItem:()=>{}}};c.window=c;vm.createContext(c);vm.runInContext("var time=0,room={id:'samong',enemies:[]},player={x:3,y:3},ctx={commands:[]};function drawEnemy(e){}function project(x,y){return {x,y};}function readyImage(){return null;}function addImage(){}",c);
 for(const q of ['mob-dir-art-r1377-data.js','mob-dir-art-r1377.js','samong-art-r1394-data.js','mob-2d-r1395-data.js','mob-2d-r1392-data.js','mob-2d-r1452-data.js','mob-2d-r3452-data.js'])if(fs.existsSync(R+'client-source/'+q))vm.runInContext(fs.readFileSync(R+'client-source/'+q,'utf8'),c);return c;};
(async()=>{
 const W=world(),A=W.__STORYWORLD_MOB_DIR_ART_R1377__,D=W.__STORYWORLD_MOB_DIR_ART_R1377_DATA__.enemies,E=(name,id)=>A.entryOf({id,nativeId:'x',name,x:3,y:3,hp:100,maxHp:100,hitTimer:0}),g=E(N,'sm103:s04:1');
 ok(g&&g.r3452===1,'③ 사몽 식객 = 새 시트');ok(!E('박수치는 객석의 잔영','sm103:s04:2')?.r3452,'③ 옆 몹은 제 그림');ok(!E(N,'z:1')?.r3452,'③ 사몽 밖 같은 이름은 그대로');
 for(const [k,c] of Object.entries({idle_side:4,walk_side:6,walk_down:4,walk_up:4,atk_side:6,atk_down:6,atk_up:6,hit_side:3,death_side:6})){const S=g?.sheets?.[k];ok(S&&S.n===c&&S.feet.length===c&&S.feet.every(v=>Math.abs(v-488)<=3)&&fs.existsSync(RT+S.path)&&fs.statSync(RT+S.path).size>2e4,'③ 시트 '+k);}
 ok(g&&g.vis>=320&&g.vis<=360,'③ 몸 키 '+(g&&g.vis));
 for(const f of ['client-source/mob-2d-r3452-data.js','runtime-text/mob-2d-r3452-data.js'])ok(fs.existsSync(R+f),'③ 파일 '+f);
 {const h=fs.readFileSync(RT+'index.html','utf8'),a=h.indexOf('mob-dir-art-r1377-data.js'),b=h.indexOf('mob-2d-r3452-data.js');ok(a>0&&b>a,'③ 스크립트 태그 차례');}
 const px=+(fs.readFileSync(R+'client-source/mob-3d-hf-r1410.js','utf8').match(/^ apronDiner:.*px:(\d+)/m)||[])[1];
 ok(fs.existsSync(RT+'assets/mob3d/r2799-apron-diner.glb'),'④ 앞 판 보존');
 const G=RT+L[0].glb;ok(fs.existsSync(G),'② 새 모델 파일');
 if(fs.existsSync(G)){const {MeshoptDecoder:M}=await import(require('url').pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await M.ready;const S=await require('../r1792/skin.cjs').open(fs.readFileSync(G),M),r=S.pose('Idle',0),H=Math.max(...r.map(p=>p[1]));ok(Math.abs(px*H/g?.vis-1)<.06,'② 2D 와 같은 키: 표의 px(1m 의 원화 화소) '+px+'×'+H.toFixed(2)+' ≠ '+g?.vis);
  // 접시 = 손 높이에서 가장 앞에 나온 띠. 두 손 = 접시 좌우 끝 바로 곁의 점
  const z=Math.max(...r.map(p=>p[2])),pl=r.map((p,i)=>i).filter(i=>r[i][2]>z-.02&&Math.abs(r[i][0])<.08),hand=s=>r.map((p,i)=>i).filter(i=>s*r[i][0]>.215&&s*r[i][0]<.26&&r[i][2]>z-.30&&r[i][2]<z-.16&&Math.abs(r[i][1]-r[pl[0]][1])<.09),mid=(P,I)=>[0,1,2].map(k=>I.reduce((t,i)=>t+P[i][k],0)/I.length),ds=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),HL=hand(1),HR=hand(-1);
  ok(pl.length>0&&HL.length>0&&HR.length>0,'② 접시와 두 손을 찾음 '+[pl.length,HL.length,HR.length]);
  if(pl.length&&HL.length&&HR.length){for(const I of [HL,HR]){const d0=ds(mid(r,I),mid(r,pl));for(const c of ['Idle','Walk','Attack','Hit'])for(let t=0;t<=.42;t+=.06){const P=S.pose(c,t),d=ds(mid(P,I),mid(P,pl));ok(Math.abs(d-d0)<.03,'② '+c+' '+t.toFixed(2)+'초 접시가 손에서 '+(d-d0).toFixed(3));}for(let t=.42;t<=1;t+=.04){const P=S.pose('Attack',t),d=ds(mid(P,I),mid(P,pl));ok(Math.abs(d-d0)<.03,'② 치기 '+t.toFixed(2)+'초 접시가 손에서 '+(d-d0).toFixed(3));}}
   const y=t=>mid(S.pose('Attack',t),pl)[1]/H;ok(y(.40)>1.02,'② 머리 위로 듦 '+y(.40).toFixed(2));ok(y(.62)<.55,'② 아래로 내리침 '+y(.62).toFixed(2));}}
 console.log(bad?'R3452 접시·시트 FAIL '+bad:'R3452 접시·시트 PASS '+n);
 require('../mob3d/hull.cjs')('R3452',__filename,L);
 require('../r2801/fold.cjs')(L.map(m=>m.glb)).then(b=>{if(b)process.exitCode=1;console.log(b?'옆자락 FAIL':'옆자락 PASS');return require('../r2805/reach.cjs')(L.map(m=>m.glb));}).then(b=>{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL':'뻗기 PASS');});
})();}
