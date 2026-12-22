// R1537 맵 그림 결함 4건 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  ① 정사각 바위 그림에 '오른쪽 절반'을 달라고 하면 그림 밖을 읽어 절벽 절반이 새까맣게 나오던 것(추락 dist06)
//  ② 영웅 옆·뒤쪽 벽까지 투시로 지워 벽에 검은 구멍이 나던 것(실내 벽 R89, 바위 지형 R204)
//  ③ 조형물 밑동 접촉 그림자가 깊이 검사 없이 벽·조형물 몸 위에 덧그려지던 것(R1366)
//  ⑤ 맵 가장자리에 서면 앞벽을 지운 자리에 빈 공간이 드러나 영웅 둘레가 검은 원이 되던 것(R89)
//  ⑥ 실내 외벽 바깥의 톱니 모양 검은 띠(R188 가림판이 끝에서 한 번에 끊김)
//  ⑦ 벽 안쪽 바닥의 주인 없는 검은 얼룩(R188 가림판 잡음)
//  ⑫ 벽 그림이 바뀐 뒤 가림 복제 재질만 옛 그림으로 남던 것(R54 occlusion54)
//  ⑪ 사몽에서 앞 모서리 영웅은 벽에 묻히고 뒷벽은 통째로 사라지던 것(R54 벽 흐림의 깊이 판정)
//  ⑩ 쉼터 복도에 비스듬히 선 빈 사각 문틀(R55)
//  ⑨ 야외 둔덕 뚜껑이 맵 앞 가장자리에 선 영웅 하반신을 덮던 것(R89 투시가 R100·R1332 뚜껑에는 안 붙음)
//  ⑧ 초침의 숲 모래길이 맨바닥 위에 자로 자른 보라 띠로 끊기던 것(R204)
//  ⑬ 탑 완전 3D 보스의 빛 메시(fx-*)가 불투명한 공·쐐기로 보이던 것(R1487 이 R1410 의 빛 처리를 빠뜨림)
//  ⑭ 탑 3인칭 영웅의 먹 테두리가 옷 위까지 붉은 얼룩으로 번지던 것(R1509 가 멀리서 보는 쿼터뷰 굵기를 그대로 씀)
//  ⑮ 떨어진 포인트 구슬 위 +N 표지판의 검은 바탕이 그림자로 오해돼 테두리 밖으로 끌려 내려가던 것(R113 접지)
//  ⑯ '하늘에 서려는 자' 보스방만 그림 없는 회색 네모 가구였던 것(R 7대죄 방 — 이미 있는 그림 가구로 바꿈, 충돌은 그대로)
//  ④ 보스방 가운데 외딴 1칸 바위 조각(dist03·dist05·ep1b01·ep1b08 의 (10,9))
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..','..'),RT=path.join(R,'runtime-text'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const FILES=['cave-r204.js','world-retro-r89.js','props-declutter-r1366.js','edges-r188.js','tower-full3d-r1487.js','tower-hero-model-r1509.js','play-r113.js','seven-sins-bossrooms.js','world-tiles-r118.js','world-doors-r83.js','doors-fit-r413.js','samong-shades-r200.js','outdoor-edges-r1335.js','local-light-r451.js'];
const man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
for(const f of FILES){const s=fs.readFileSync(path.join(RT,f));ok(f+' 배포 사본·목록 해시가 원본과 같다',s.toString('utf8')===C(f)&&man.get(f)===crypto.createHash('sha256').update(s).digest('hex'));}
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1537/r1537-cpu-check.cjs'));
const cave=C('cave-r204.js'),retro=C('world-retro-r89.js'),decl=C('props-declutter-r1366.js');

// ---- ① ----
{const src=cave.match(/function tileTex\([\s\S]*?return t;\}/)[0];let call=null;
 const document={createElement:()=>({getContext:()=>({drawImage:(...a)=>{call=a;}})})},T={CanvasTexture:function(){}};
 const tileTex=vm.runInNewContext('('+src+')',{document,Math});
 const read=(w,h,half)=>{tileTex(T,{spatialResources:new Set()},{naturalWidth:w,naturalHeight:h},half);const [,sx,sy,sw,sh]=call;return [sx,sy,sw,sh];};
 for(const [w,h,half,want] of [[1024,1024,1,[0,0,1024,1024]],[1024,1024,0,[0,0,1024,1024]],[1024,1024,undefined,[0,0,1024,1024]],[2048,1024,1,[1024,0,1024,1024]],[2048,1024,0,[0,0,1024,1024]],[2048,1024,undefined,[0,0,2048,1024]],[512,1024,1,[0,0,512,1024]]]){
  const g=read(w,h,half);ok(`질감 읽는 자리 ${w}x${h} half=${half}`,JSON.stringify(g)===JSON.stringify(want),g);}
}

// ---- ② ----
const sandbox=()=>{class Probe{render(){this.camera.layers.set(2);this.renderer.render(this.scene,this.camera);}clearScene(){}dispose(){}}
 const w={StoryPhase1:{ThreeRenderer:Probe,explorationBlocked:()=>false}},c=vm.createContext({window:w,document:{querySelector:()=>null},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},console});vm.runInContext(retro,c);return w;};
{const api=sandbox().__STORYWORLD_WORLD_RETRO_R89__,B=api.backBounds;ok('뒤쪽 벽 경계 함수가 있다',typeof B==='function');
 if(typeof B==='function'){const cells=[];for(let y=0;y<12;y++)for(let x=0;x<12;x++)cells.push([x,y]);const wall=(x0,y0,x1,y1,id='w')=>({id,endpoints:[[x0,y0],[x1,y1]],depth:.24}),L=(walls=[],fc=cells)=>({floorCells:fc,walls}),near=(a,b)=>Math.abs(a-b)<1e-6,eq=(g,x,y)=>g&&(x===null?g.x<-1e3:near(g.x,x))&&(y===null?g.y<-1e3:near(g.y,y));
  let g=B(L(),6.5,6.5);ok('경계: 6칸 안에 아무 벽도 없으면 제한 없음',eq(g,null,null),g);
  g=B(L(),2.5,6.5);ok('바닥이 끝나는 자리도 뒤쪽 벽으로 본다',eq(g,0,null),g);
  g=B(L([wall(5,4,5,9)]),5.5,6.5);ok('서쪽(-x) 벽판의 방 쪽 면',eq(g,5.12,null),g);
  g=B(L([wall(4,5,9,5)]),6.5,5.4);ok('북쪽(-y) 벽판의 방 쪽 면',eq(g,null,5.12),g);
  g=B(L([{id:'v',x:1,y:6,width:.24,depth:10,endpoints:[[1,1],[1,11]]}],cells.filter(c=>c[0]>0&&c[1]>0)),1.5,1.5);ok('세로로 선 실제 벽(depth 에 길이가 들어 있음)도 두께로 센다 — 영웅 옆 가는 검은 조각',eq(g,1.12,1),g);
  g=B(L([wall(8,4,8,9),wall(4,8,9,8)]),6.5,6.5);ok('회귀: 카메라 쪽(+x·+y) 벽은 뒤쪽으로 세지 않는다(투시 유지)',eq(g,null,null),g);
  g=B(L([wall(6,8,6,11)]),6.5,6.5);ok('영웅 줄에 닿지 않는 벽은 세지 않는다',eq(g,null,null),g);
  g=B(L([wall(3,4,3,9),wall(5,4,5,9)]),5.5,6.5);ok('겹치면 가장 가까운 벽',eq(g,5.12,null),g);
  g=B(L([wall(5,4,5,9)]),5.13,6.5);ok('경계: 벽에 딱 붙어 서도 영웅보다 앞으로 나오지 않는다',g&&g.x<=5.13&&near(g.x,5.12),g);
  for(const bad of [null,{},{floorCells:[],walls:null}])ok('빈 지도 안전 '+JSON.stringify(bad),eq(B(bad,3,3),null,null));}
}
{// 실제 셰이더 글의 버리기 조건을 자바스크립트로 옮겨 점마다 확인한다
 const m=retro.match(/const DITHER=`([\s\S]*?)`;/)[1];ok('R89 투시 셰이더가 뒤쪽 벽 경계를 뺀다',/r89Back\[i\]/.test(m)&&/uniform vec2 r89Back\[/.test(retro));
 const cond=m.match(/if\((r89d>f\.z\+\.04[^{&]*&&[^{&]*&&[^{&]*)\)\{/);const f=cond&&new Function('r89WorldPos','f','b','r89d','return '+cond[1].replace(/r89Back\[i\]/g,'b'));
 const cut=(x,z,b)=>f({x,z},{z:(5.5+6.5)/2},b,(x+z)/2);const b={x:5.12,y:-1e4};
 ok('왼쪽 뒷벽은 지우지 않고, 앞벽은 계속 지운다',f&&!cut(5.12,9,b)&&!cut(4.9,8,b)&&cut(7,8,b)&&cut(5.6,8,b)&&cut(9,7.5,b)&&!cut(6,5,b));}
{const m=cave.match(/function cutaway\([\s\S]*?discard;\}\}'\);\}/)?.[0]||'';ok('R204 바위 투시도 뒤쪽 경계를 뺀다',/uniform vec2 r204Back/.test(m)&&/r204CutP\.x>r204Back\.x/.test(m)&&/r204CutP\.z>r204Back\.y/.test(m)&&(cave.match(/r204Back:\{value:/g)||[]).length===(cave.match(/r204Hero:\{value:/g)||[]).length);}

// ---- ③ ----
{const log=[];let scope=null;const ctx={globalAlpha:1,save(){},restore(){},beginPath(){},ellipse(...a){log.push({kind:'ellipse',scope,a});},fill(){},scope(o,fn){const keep=scope;scope=o;try{return fn();}finally{scope=keep;}}};
 class OffscreenCanvas{constructor(w,h){this.width=w;this.height=h;}getContext(){return{drawImage(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)})};}}
 const run=(withScope)=>{log.length=0;const c={...ctx};if(!withScope)delete c.scope;const sb={console,Math,JSON,Set,Map,WeakMap,Array,Object,Number,String,RegExp,OffscreenCanvas,ctx:c,performance:{now:()=>0},setInterval(){},localStorage:{getItem:()=>null,setItem(){}},window:{},room:null,
   readyImage:()=>({image:{naturalWidth:100,naturalHeight:100},crop:{x:0,y:0,w:100,h:100}}),project:(x,y)=>({x:(x-y)*32,y:(x+y)*16})};vm.createContext(sb);
  vm.runInContext(`function shadow(){}function sprite(){}function drawAssetFrame3(){}function drawProp(p){shadow(10,20,8,{});sprite(p.path,10,20,60,{});}`,sb);vm.runInContext(decl,sb);vm.runInContext(`drawProp({id:'regional-detail:hub:2',path:'a.webp',x:9.21,y:3.32});`,sb);return log.slice();};
 const a=run(true);ok('접촉 그림자 타원 셋을 그린다',a.length===3,a.length);
 ok('접촉 그림자는 바닥에 눕힌 범위로 기록된다(벽·조형물 뒤로 가려짐)',a.length&&a.every(q=>q.scope?.groundAligned===true&&q.scope.kind==='effect'&&q.scope.x===9.21&&q.scope.y===3.32&&/regional-detail:hub:2/.test(q.scope.id)),a[0]?.scope);
 ok('회귀: 범위 기능이 없는 2D 그리기에서도 그대로 그린다',run(false).length===3);
}

// ---- ④ ----
{const mk=()=>{const sb={console,Math,JSON,Set,Map,WeakMap,Promise,Float32Array,Uint8Array,Int32Array,Array,Object,Number,String,Error,performance:{now:()=>0},setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},window:{StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}}}};vm.createContext(sb);vm.runInContext(`var room=null,player={x:4.5,y:4.5};function blocked(){return false;}function makeRoom(id){return {id};}async function enterRegion(){}`,sb);vm.runInContext(cave,sb);return sb.window;};
 const lay=(holes,walls,doors=[])=>{const H=new Set(holes.map(String)),fc=[];for(let y=1;y<=30;y++)for(let x=1;x<=30;x++)if(!H.has(String([x,y])))fc.push([x,y]);return{bounds:[0,0,32,32],floorCells:fc,walls:walls.map((e,i)=>({id:'w'+i,endpoints:e,depth:.24})),worldR74:{doors}};};
 const box=(x,y)=>[[[x,y],[x+1,y]],[[x,y+1],[x+1,y+1]],[[x,y],[x,y+1]],[[x+1,y],[x+1,y+1]]],hook=L=>mk().__STORYWORLD_LAYOUT_HOOK_R204__('dist05',L)||L,has=(L,x,y)=>L.floorCells.some(c=>c[0]===x&&c[1]===y),touch=(L,x,y)=>L.walls.filter(w=>w.endpoints.every(p=>p[0]>=x&&p[0]<=x+1&&p[1]>=y&&p[1]<=y+1)).length;
 const door=[{id:'door-2',x:16,y:14,width:30,depth:.4}];/* 문 폭이 넓어 넓히기(widen)가 손대지 않는 자리 = 실제 보스방과 같은 조건 */
 let o=hook(lay([[10,9]],[box(10,9)[0],box(10,9)[2]],door));ok('벽판이 두 장만 남은 외딴 1칸(문에서 7칸)도 바닥이 된다',has(o,10,9)&&touch(o,10,9)===0,{floor:has(o,10,9),walls:touch(o,10,9)});
 o=hook(lay([[20,20]],box(20,20),door));ok('문에서 먼 외딴 1칸도 바닥이 된다',has(o,20,20)&&touch(o,20,20)===0);
 o=hook(lay([[20,20],[21,20],[20,21],[21,21]],[],door));ok('회귀: 2×2 바위는 그대로',!has(o,20,20)&&!has(o,21,21));
 o=hook(lay([[20,20],[21,21]],[...box(20,20),...box(21,21)],door));ok('회귀: 모서리로 이어진 바위는 그대로',!has(o,20,20)&&!has(o,21,21));
 o=hook(lay([[20,20]],[[[14,20],[26,20]]],door));ok('회귀: 긴 벽이 지나가는 칸은 벽이 남고 칸도 그대로',!has(o,20,20)&&o.walls.some(w=>Math.abs(w.endpoints[0][0]-w.endpoints[1][0])===12));
 const o2=hook(lay([[10,9]],[box(10,9)[0]],door));ok('칸이 겹쳐 들어가지 않는다',new Set(o2.floorCells.map(String)).size===o2.floorCells.length);
}
// ---- ⑤ ----
{const api=sandbox().__STORYWORLD_WORLD_RETRO_R89__;
 const m=retro.match(/const DITHER=`([\s\S]*?)`;/)[1],g=m.match(/vec2 r89g=r89WorldPos\.xz-vec2\(r89WorldPos\.y\*([\d.]+)\)/);ok('지운 자리 뒤로 보일 바닥 점을 카메라 기울기(√1.5)로 구한다',g&&Math.abs(+g[1]-Math.sqrt(1.5))<.002,g&&g[1]);
 ok('뒤에 바닥이 없으면 영웅 몸 둘레만 지운다',/!r89OnFloor\(r89g\)/.test(m)&&/uniform int r89Rows\[24\]/.test(retro)&&/r89RowsAt\.value\.set/.test(retro));
 const G=api.floorRows;ok('영웅 둘레 24×24칸 바닥표',typeof G==='function');
 if(typeof G==='function'){const bit=(t,x,y)=>{const i=x-t.x,j=y-t.y;return i<0||j<0||i>=24||j>=24?0:t.rows[j]>>i&1;};const cells=[[5,5],[6,5],[5,6],[20,5]],t=G({floorCells:cells},5.5,5.5);
  ok('바닥 칸만 1',[[5,5],[6,5],[5,6]].every(c=>bit(t,...c)===1)&&[[6,6],[4,5],[5,4],[7,5]].every(c=>bit(t,...c)===0));
  ok('경계: 음수 칸·표 밖 칸·빈 지도',bit(G({floorCells:[[-3,-2]]},-2.5,-1.5),-3,-2)===1&&bit(t,40,40)===0&&G({},1,1).rows.every(v=>v===0)&&G(null,1,1).rows.length===24);
  ok('카메라 쪽보다 뒤쪽 바닥을 더 담는다(드러날 자리는 영웅 뒤)',5.5-t.x>=12&&t.x+24-5.5>=8);}}
// ---- ⑥ ----
{const src=C('edges-r188.js'),w={},c=vm.createContext({window:w,localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},setInterval(){},console});vm.runInContext(src,c);const f=w.__STORYWORLD_EDGES_R188__.outerFade;
 ok('가림판 바깥쪽 옅어짐 함수',typeof f==='function');if(typeof f==='function'){let step=0,mono=true,p=f(0);for(let k=1;k<=255;k++){const v=f(k/255);step=Math.max(step,Math.abs(v-p));if(v<p)mono=false;p=v;}
  ok('끝(s=.01)에서 0, 바닥 곁(s≥.35)에서 1, 사이는 끊김 없이',f(0)===0&&f(.01)<.01&&f(.35)===1&&f(.5)===1&&mono&&step<.03,{step,mono});}
 // ⑦ 벽으로 막힌 가장자리 안쪽 바닥에 잡음 문턱만으로 생기던 주인 없는 검은 얼룩(u202·ep1b04·ep1b07 등)
 const F=w.__STORYWORLD_EDGES_R188__.settlePixels;ok('가림판 다듬기 함수',typeof F==='function');
 if(typeof F==='function'){const one=(a,inside,soft,wide)=>{const p=v=>new Uint8ClampedArray([v,v,v,255]),O=p(a);const n=F(O,p(inside?255:0),p(soft),p(wide));return [O[0],O[1],O[2],O[3],n];};
  ok('벽에서 약 3칸 안쪽 바닥의 얼룩은 사라진다',one(255,true,200,32)[0]<=8,one(255,true,200,32));
  ok('회귀: 벽이 없는 가장자리의 곡선 깎임은 그대로',one(200,true,200,0).slice(0,4).join()==='200,200,200,255');
  ok('바깥: 멀리는 0, 바닥 곁은 그대로',one(255,false,2,0)[0]===0&&one(255,false,120,0)[0]===255);
  ok('남은 칠한 화소 수를 센다',one(255,true,200,0)[4]===1&&one(255,true,200,255)[4]===0);
  ok('지역 가림판을 만들 때 다듬기를 거친다',/settle\(buildMask\(L\)\)/.test(src));}
}
// ---- ⑧ 초침의 숲(kair05) 검은 모래길 가장자리 ----
{const sb={console,Math,JSON,Set,Map,WeakMap,Promise,performance:{now:()=>0},setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},window:{StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}}}};vm.createContext(sb);
 vm.runInContext(cave.replace('C.render=wrapFn(C.render);','globalThis.sandCells=timeSandCells;C.render=wrapFn(C.render);'),sb);
 const fc=[];for(let x=1;x<=35;x++)for(let y=2;y<=10;y++)fc.push([x,y]);for(let x=36;x<=50;x++)for(let y=1;y<=25;y++)fc.push([x,y]);
 const cells=sb.sandCells({entry:{x:1.5,y:6.5},worldWardR81:{gatherAnchor:{x:44.5,y:12.5}},floorCells:fc}),K=(x,y)=>x+','+y,sand=new Set(cells.map(c=>K(c.x,c.y))),fl=new Set(fc.map(c=>K(...c)));let open=0,hard=0,wall=0;
 for(const c of cells)c.corners.forEach(([,a],i)=>{const [dx,dy]=[[0,0],[1,0],[1,1],[0,1]][i],n=[[-1,-1],[-1,0],[0,-1],[0,0]].map(([u,v])=>K(c.x+dx+u,c.y+dy+v));if(n.some(k=>fl.has(k)&&!sand.has(k))){open++;if(a>0)hard++;}else if(n.some(k=>!fl.has(k)))wall+=a>0?1:0;});
 ok('모래가 맨바닥과 만나는 모서리는 완전히 투명해진다(자로 자른 띠 없음)',open>0&&hard===0,{cells:cells.length,open,hard});ok('회귀: 벽과 만나는 쪽은 벽까지 모래가 남는다',wall>0,wall);}
// ---- ⑨ 야외 둔덕 뚜껑(R100·R1332)이 앞 가장자리에 선 영웅 하반신을 덮던 것(kair03) ----
{const grab=(a,b)=>retro.slice(retro.indexOf(a),retro.indexOf(b,retro.indexOf(a)));const c=vm.createContext({console,WeakMap,Object,stats:{patched:0},uniforms:()=>({})});
 vm.runInContext('const MAX_FOCUS=6;'+grab(' const HEAD=`',' const materialsOf')+grab(' function roleByName',' function patchScene')+'globalThis.P=patch;globalThis.N=roleByName;',c);
 const frag=name=>{const role=c.N(name);if(!role)return null;const m={isMeshBasicMaterial:true,onBeforeCompile(){},customProgramCacheKey:()=>'k'};c.P(m,role,{});const sh={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'void main() {\n#include <dithering_fragment>\n}'};m.onBeforeCompile(sh);return{f:sh.fragmentShader,key:m.customProgramCacheKey(),u:sh.uniforms};};
 for(const n of['r100-hedge-top','r1332-outer-cap']){const a=frag(n);ok(n+' 은 영웅 앞에서 지워진다',!!a&&/discard/.test(a.f)&&/r89OnFloor\(r89g\)/.test(a.f));ok(n+' 의 색은 그대로(옛 화면 색 보정 없음)',!!a&&!/r89Compress\)?\*|c\*r89VoidGain|mix\(gl_FragColor\.rgb,c,r89Grade\)/.test(a.f));}
 const w=frag('masonry-wall'),rf=frag('hospital-r2-solid-roof-caps'),fl=frag('annex-ground:a'),cap=frag('r100-hedge-top');
 ok('회귀: 벽·지붕은 투시와 색 보정 둘 다, 바닥은 색 보정만',[w,rf].every(a=>/discard/.test(a.f)&&/,c,r89Grade/.test(a.f))&&!/discard/.test(fl.f)&&/,c,r89Grade/.test(fl.f));
 ok('뚜껑 셰이더는 벽·지붕과 따로 저장된다',!!cap&&new Set([w.key,rf.key,fl.key,cap.key]).size===4);ok('경계: 길잡이·표시 그림에는 붙지 않는다',[ 'r89-cap','guidance-cap','r1510-hero','capsule'].every(n=>c.N(n)===null));}
// ---- ⑩ 쉼터 복도에 비스듬히 서서 톱니 벽을 뚫는 빈 사각 문틀(R55 arch) ----
{const w={},c=vm.createContext({window:w,localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>0},setInterval(){},console});vm.runInContext(C('edges-r188.js'),c);const f=w.__STORYWORLD_EDGES_R188__.tidyArches;ok('비스듬한 문틀 정리 함수',typeof f==='function');
 if(typeof f==='function'){const row=a=>({arch:{angle:a},mesh:{visible:true,layers:{mask:4}}}),bad=[-Math.PI/4,Math.PI/4,.11065722117389565,2.0344439357957027].map(row),good=[0,Math.PI/2,Math.PI,-Math.PI/2,.01].map(row),r={regionalDetails55:[...bad,...good]};f(r);
  ok('벽과 어긋난 각도(실제 restLast3 네 개)는 안 그린다',bad.every(x=>x.mesh.layers.mask===0));ok('회귀: 벽과 나란한 문틀(보스 문)은 그대로',good.every(x=>x.mesh.layers.mask===4));
  bad[0].mesh.visible=true;f(r);ok('엔진이 다시 켜도 숨은 채',bad[0].mesh.layers.mask===0);let e=null;try{f({});f(null);f({regionalDetails55:[{arch:{angle:NaN},mesh:null},{}]});}catch(x){e=String(x);}ok('경계: 빈 목록·깨진 각도에도 안 터진다',e===null,e);}}
// ---- ⑪ 사몽(DREAM)은 벽 전체를 '중심 깊이'로만 흐리게 해서 앞 모서리 영웅은 가려지고 뒷벽은 통째로 사라지던 것 ----
{const w={},c=vm.createContext({window:w});const grab=(a,b)=>{const i=retro.indexOf(a);return i<0?'':retro.slice(i,retro.indexOf(b,i));};
 vm.runInContext(grab(' const solo=','\n')+'\n'+grab(' function active(frame)','\n')+'\n'+grab(' function seesThrough(frame)','\n')+'\nglobalThis.A=active;globalThis.S=typeof seesThrough==="function"?seesThrough:null;',c);
 ok('투시를 켤 장면 판정이 따로 있다',typeof c.S==='function');
 if(c.S){ok('사몽·본편 모두 화소 단위 투시',c.S({layer:'DREAM'})&&c.S({layer:'STORY'}));ok('경계: 빈 장면·다른 층은 아님',!c.S(null)&&!c.S({})&&!c.S({layer:'TITLE'}));
  ok('회귀: 색 보정·조명·문틀은 본편만',c.A({layer:'STORY'})&&!c.A({layer:'DREAM'}));w.__STORYWORLD_COOP_SIM_R62__={mode:()=>'host'};ok('회귀: 함께하기에서는 둘 다 꺼짐',!c.S({layer:'DREAM'})&&!c.S({layer:'STORY'}));}
 const body=retro.slice(retro.indexOf(' C.render=function(frame){'),retro.indexOf(' const clearBase=C.clearScene'));
 ok('사몽에서는 색 보정 0',/r89Grade\.value=prefs\.grade&&active\(frame\)\?1:0/.test(body));ok('사몽에서는 벽 밑 띠·문틀·조명을 만들지 않는다',/if\(active\(frameRef\)\)\{[^}]*lightState[^}]*ensureSkirt[^}]*ensureDoors/.test(body));
 ok('영웅 초점 목록도 같은 판정을 쓴다',/function focusList\(r,frame\)\{const list=\[\];if\(!prefs\.dither\|\|!seesThrough\(frame\)\)/.test(retro));}
// ---- ⑫ 벽 그림이 바뀐 뒤에도 가림 복제 재질만 옛 그림으로 남아 벽 한 장만 다른 색이던 것(사몽 S-03) ----
{const c=vm.createContext({WeakMap,Set,Map,WeakSet}),i=retro.indexOf(' const wallMaps=');if(i>=0)vm.runInContext(retro.slice(i,retro.indexOf('\n }\n',i)+3)+'\nglobalThis.F=freshWalls;',c);ok('가림 재질을 지금 벽 그림으로 맞추는 함수',typeof c.F==='function');
 if(c.F){const col=v=>({v,copy(o){this.v=o.v;}}),A={n:'old'},B={n:'new'},X={n:'art'},mk=(map,v,ud={})=>({map,color:col(v),userData:ud,needsUpdate:false}),W=mk(A,1),wall=mk(A,1),cap=mk(A,2,{r61WallFinish:true}),art=mk(X,3),st=m=>({mesh:{userData:{occlusion54:{materials:m}}}});
  const r={wallMaterial:W,wallRows:new Map([[1,st([wall,wall,cap])],[2,st([art])],[3,{mesh:{userData:{}}}]])};c.F(r);ok('회귀: 바뀐 것이 없으면 손대지 않는다',wall.map===A&&wall.color.v===1);
  W.map=B;W.color.v=9;c.F(r);ok('벽 그림이 바뀌면 복제 재질도 따라간다',wall.map===B&&wall.color.v===9);ok('회귀: 덮개·전용 그림 벽은 그대로',cap.map===A&&cap.color.v===2&&art.map===X&&art.color.v===3);
  let e=null;try{c.F({});c.F({wallMaterial:null,wallRows:new Map()});}catch(x){e=String(x);}ok('경계: 벽이 없는 렌더러',e===null,e);}
 ok('장면마다 부른다',/freshWalls\(this\)/.test(retro));}
// ---- ⑬ ----
{const src=C('tower-full3d-r1487.js'),m=src.match(/const BOSS_FX=[^\n]*\nfunction applyBossFx\([\s\S]*?\n\}/),rim=src.match(/const RIM=fz[\s\S]*?\nconst wrapAng/)[0].replace(/\nconst wrapAng$/,'');
 ok('탑 보스 빛 재질 처리 함수가 있다',!!m);
 if(m){const T={AdditiveBlending:2,Color:function(){this.multiplyScalar=()=>this;}},ctx=vm.createContext({fz:Object.freeze,Object,Array});vm.runInContext(m[0]+'\n'+rim+'\nthis.fx=applyBossFx;this.rim=applyRim;',ctx);
  const mat=name=>({name,isMeshStandardMaterial:true,opacity:1,transparent:false,blending:1,depthWrite:true,alphaTest:0,userData:{}}),mesh=x=>({isMesh:true,userData:{},material:x,castShadow:true}),tree=(...L)=>({traverse(f){f({isMesh:false});L.forEach(f);}});
  const body=mat('baked'),halo=mat('fx-GlowHalo'),core=mat('glow-core'),wedge=mat('fx-FXThrust'),none=mat(undefined),A=[mesh(body),mesh(halo),mesh(core),mesh([wedge,none])],o=tree(...A);
  ok('빛 메시만 센다(fx-* 2장)',ctx.fx(T,o)===2);ctx.rim(T,o);
  for(const x of [halo,wedge])ok(x.name+' 는 옅은 더하기 빛',x.transparent===true&&x.opacity<=.35&&x.opacity>0&&x.blending===2&&x.depthWrite===false,x);
  ok('빛 메시에는 테두리광을 더하지 않는다(하얗게 타지 않게)',!halo.onBeforeCompile&&!wedge.onBeforeCompile);
  ok('빛 메시는 그림자를 드리우지 않는다',A[1].castShadow===false&&A[3].castShadow===false&&A[0].castShadow===true);
  for(const x of [body,core,none])ok((x.name||'이름 없는')+' 재질은 불투명한 몸 그대로·테두리광 유지',x.transparent===false&&x.opacity===1&&x.blending===1&&x.depthWrite===true&&!!x.onBeforeCompile);
  ok('두 번 불러도 같다',ctx.fx(T,o)===2&&halo.opacity<=.35);ok('빈 입력',ctx.fx(null,o)===0&&ctx.fx(T,null)===0);
  const q=C('mob-3d-hf-r1410.js').match(/const FX_ALPHA=([.\d]+)/);ok('쿼터뷰(R1410)와 같은 진하기',Math.abs(halo.opacity-Number(q[1]))<1e-9);}
 const build=src.slice(src.indexOf('const boss=actor(T,bossG'));ok('보스를 세울 때 테두리광보다 먼저 부른다',/^[^\n]*applyBossFx\(T,boss\.obj\)[^\n]*applyRim\(T,boss\.obj\)/.test(build));}
// ---- ⑭ ----
{const src=C('tower-hero-model-r1509.js'),INK=vm.runInNewContext('('+src.match(/const INK=Object\.freeze\((\{[^}]*\})\)/)[1]+')'),fn=src.match(/function inkShell\([\s\S]*?return s;\}/)[0];
 ok('탑 영웅 테두리는 가까운 시점에 맞게 얇다(0 은 아님)',INK.width>0&&INK.width<=.008,INK);ok('테두리 색은 먹색에 가깝다(붉은 얼룩으로 안 읽힘)',[16,8,0].every(k=>(INK.color>>k&255)<=0x1c)&&(INK.color>>16&255)-(INK.color&255)<=8,INK.color.toString(16));
 const added=[],T={BackSide:1,MeshBasicMaterial:function(o){Object.assign(this,o);this.userData={};},SkinnedMesh:function(g,m){Object.assign(this,{geometry:g,material:m,userData:{},bind(){},position:{copy(){}},quaternion:{copy(){}},scale:{copy(){}}});}};
 const mk=(sx)=>({geometry:{},scale:{x:sx},position:{},quaternion:{},renderOrder:2,parent:{add:x=>added.push(x)}}),ink=vm.runInNewContext('('+fn+')',{INK,stats:{inks:0},Math});
 for(const sx of [1,.001,0]){const s=ink(T,mk(sx)),sh={vertexShader:'#include <begin_vertex>'};s.material.onBeforeCompile(sh);const w=+sh.vertexShader.match(/objectNormal \) \* ([\d.]+)/)[1];ok('굵기는 메시 배율과 상관없이 같다 scale='+sx,sx?Math.abs(w*sx-INK.width)<1e-6:Number.isFinite(w),w);}
 ok('회귀: 쿼터뷰(R1302) 테두리 값은 그대로',/const INK=\{color:0x3a1612,width:\.024\}/.test(C('hwando-3d-r1302.js')));}
// ---- ⑮ ----
{const src=C('play-r113.js'),run=(id,room)=>{const sb={console,Math,JSON,setTimeout:()=>0,localStorage:{getItem:()=>null,setItem(){}},started:true,time:10,zoom:1,TILE:34,modal:null,loading:false,auto:false,keys:new Set(),joystickVector:{x:0,y:0},effects:[],projectiles:[],
  player:{hero:'hwando',x:10,y:10,hp:100},cam:{x:0,y:0},room:{enemies:[],props:room||[]},blocked:(x,y,r)=>x+r>=20,project:(x,y)=>({x:(x-y)*17,y:(x+y)*8.5}),facing:()=>'left',moveActor(){},blink(){},tick(){},draw(){},drawHero(){},drawEnemy(){},drawEffect(){}};
  sb.window=sb;sb.document={createElement:()=>({getContext:()=>null}),addEventListener(){},querySelector:()=>null,getElementById:()=>null};sb.addEventListener=()=>{};
  sb.StoryPhase1={DrawCommands:class{constructor(){this.commands=[];this.dpr=1;}point(x,y){return[x,y];}scope(o,fn){return fn();}}};vm.createContext(sb);vm.runInContext(src,sb);
  const owner={id,kind:'prop',x:12,y:10},q=sb.project(12,10),img={src:'orb.webp'},box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];sb.__STORYWORLD_PLAY_R113__.sinkPlan(img,[0,0,10,10],0);const rec=new sb.StoryPhase1.DrawCommands();
  rec.scope(owner,()=>{rec.commands.push({kind:'image',owner:{...owner},image:img,sourceRect:[0,0,10,10],points:box(q.x-10,q.y-41,q.x+10,q.y-21)},{kind:'fill',owner:{...owner},paths:[{points:box(q.x-15,q.y-61,q.x+15,q.y-46)}]},{kind:'stroke',owner:{...owner},paths:[{points:box(q.x-15,q.y-61,q.x+15,q.y-46)}]});});
  return {img:rec.commands[0].points,fill:rec.commands[1].paths[0].points,line:rec.commands[2].paths[0].points,want:box(q.x-10,q.y-41,q.x+10,q.y-21)};};
 const J=JSON.stringify;for(const id of ['r71:point-drop:a','r71:point-drop:u202:7']){const r=run(id);ok('+N 바탕과 테두리가 같은 자리 '+id,J(r.fill)===J(r.line),r);ok('표지판 구슬은 제 높이에 그대로 '+id,J(r.img)===J(r.want),r.img);}
 const g=run('prop:crate-1');ok('회귀: 보통 조형물의 그림자는 여전히 밑동으로 모인다',J(g.fill)!==J(g.line));}
// ---- ⑯ ----
{const mk=(ready=true)=>{const layers=()=>({mask:1,set(n){this.mask=1<<n;}});class G{constructor(){this.children=[];}add(o){this.children.push(o);}removeFromParent(){}}class M{constructor(g,m){Object.assign(this,{geometry:g,material:m,position:{set(){}},rotation:{},layers:layers(),userData:{}});}}class Res{constructor(){this.color={multiplyScalar(){}};}dispose(){}}
  class R3{render(){}}const three=Object.assign(new R3(),{T:{Group:G,Mesh:M,MeshStandardMaterial:Res,BoxGeometry:Res,CylinderGeometry:Res,CanvasTexture:Res},spatialRoot:new G(),spatialResources:new Set(),spatialBuilt:true,sceneGeneration:1});
  const asked=[],drawn=[],scopes=[];let painter=null;const ctx={globalAlpha:1,commands:[],save(){},restore(){},translate(){},scale(){},scope(o,f){scopes.push(o);this.o={...o};f();},drawImage(...a){drawn.push(a);this.commands.push({kind:'image',owner:this.o,points:[[0,0],[1,0],[1,1],[0,1]],sourceRect:a.slice(1,5)});},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){this.faces=(this.faces||0)+1;}};
  const timers=[],s={console,setInterval:f=>(timers.push(f),0),Image:function(){},document:{createElement:()=>({getContext:()=>({drawImage(){}})})},StoryPhase1:{ThreeRenderer:R3},project:(x,y)=>({x:(x-y)*17,y:(x+y)*8.5}),zoom:1,TILE:34,ctx,player:{x:16,y:16},loading:false,state:{ready},addImage:p=>asked.push(p),drawObjective(){},drawProp(){},__STORYWORLD_PERF_GROUPS_R266__:{registerPropRenderer:f=>{painter=f;}},__STORYWORLD_PHASE1__:{controller:{state:{three}}}};
  s.window=s;s.readyImage=p=>s.state.ready?{image:{src:p}}:null;vm.createContext(s);vm.runInContext(C('seven-sins-bossrooms.js'),s);const A=s.__STORYWORLD_SIN_BOSSROOMS__,L=A.layout('ep1b08',{storyMapR171:true,walls:[]});s.room={id:'ep1b08',layer:'STORY',exploration:L,props:[{id:'keep',x:1,y:1}]};return {s,A,L,three,timers,drawn,scopes,asked,paint:p=>painter(p),masks:()=>three.__sinBossroom.group.children.map(o=>o.layers.mask)};};
 const a=mk(),art=a.A.ART;ok('보스방 그림 가구 표가 있다',Array.isArray(art)&&art.length>=5);
 if(art){for(const q of art){const f=a.A.themes.ep1b08.props.find(p=>p.id===q.of);ok('그림 가구가 충돌 칸 안에 선다 '+q.id,!!f&&Math.abs(q.x-f.x)<=f.width/2&&Math.abs(q.y-f.y)<=f.depth/2,q);const file=path.join(RT,q.path);ok('이미 있는 그림이고 배포 목록에도 있다 '+q.id,fs.existsSync(file)&&man.has(q.path));}
  ok('세 가구 모두 그림이 있다',new Set(art.map(q=>q.of)).size===3);a.s.drawObjective();const mine=()=>a.s.room.props.filter(p=>p.sinPrideArt);ok('방에 그림 가구를 세우고 원래 조형물은 둔다',mine().length===art.length&&a.s.room.props.some(p=>p.id==='keep'));a.s.drawObjective();ok('두 번 불러도 겹치지 않는다',mine().length===art.length);
  ok('그림 가구는 막거나 조사되지 않는다(충돌은 원래 가구 벽)',mine().every(p=>p.solid===false&&!p.interactive));for(const p of mine())ok('제 그림으로 그린다 '+p.id,a.paint(p)===true&&a.drawn.at(-1)[0].src===p.path);ok('깊이 판·원래 자리 기억',a.scopes.length===art.length&&a.scopes.every(o=>o.r83DoorPlane&&o.sinArt)&&a.s.ctx.commands.every(c=>c.sinRoomArtAuthored?.id===c.owner.id));
  a.s.room.props=[{id:'keep',x:1,y:1}];a.timers.forEach(f=>f());ok('다른 코드가 그리는 동안 목록을 바꿔 끼워도 방에 남는다',mine().length===art.length);const tile=(id,x={})=>({mesh:{layers:{mask:4},userData:{originalWall:{id,...x}}}}),own=tile('sin:ep1b08:signal-consoles',{sinFurniture:true}),wall=tile('wall-1'),other=tile('mammon:desk',{sinFurniture:true});a.three.wallRows=new Map([[1,own],[2,wall],[3,other]]);
  const frame={zone:'ep1b08',layer:'STORY',exploration:a.L};a.three.render(frame);ok('가구 밑 검은 바닥 네모도 감춘다(다른 벽은 그대로)',own.mesh.layers.mask===0&&wall.mesh.layers.mask===4&&other.mesh.layers.mask===4);ok('그림이 준비되면 회색 네모는 감춘다',a.masks().every(m=>m===0));a.s.state.ready=false;a.three.render(frame);ok('경계: 그림이 없으면 네모 가구를 되살린다(빈 방 금지)',a.masks().every(m=>m===4)&&own.mesh.layers.mask===4);const n=a.drawn.length;ok('경계: 그림이 없을 때 그리지 않고 요청만 한다',a.paint(mine()[0])===true&&a.drawn.length===n&&a.asked.length>0);
  a.s.room.layer='DREAM';a.s.drawObjective();ok('회귀: 사몽에는 세우지 않는다',mine().length===0&&a.s.room.props.length===1);a.s.room=Object.assign({},a.s.room,{id:'ep1b06',layer:'STORY'});a.s.drawObjective();ok('회귀: 다른 방에는 세우지 않는다',mine().length===0);ok('회귀: 보통 조형물은 그대로 넘긴다',a.paint({id:'x',x:1,y:1})===false);}
}
// ---- ⑰ ----
// 카메라는 +x+y 쪽 위 30° 에서 내려다본다 → 바위 윗면이 뒤(-x-y)로 30° 보다 가파르게 내려가면 뒷면이라 안 그려지고, 앞면만 얇은 판처럼 서 보인다.
{const sb={console,Math,JSON,Set,Map,WeakMap,Promise,Float32Array,Uint8Array,Int32Array,Array,Object,Number,String,Error,performance:{now:()=>0},setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},window:{StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}}}};vm.createContext(sb);vm.runInContext(`var room=null,player={x:4.5,y:4.5};function blocked(){return false;}function makeRoom(id){return {id};}async function enterRegion(){}`,sb);vm.runInContext(cave,sb);const A=sb.window.__STORYWORLD_CAVE_R204__;
 const mkF=(rock,doors=[])=>{const H=new Set(rock.map(String)),fc=[];for(let y=1;y<=40;y++)for(let x=1;x<=40;x++)if(!H.has(String([x,y])))fc.push([x,y]);const F=A.field({bounds:[0,0,42,42],floorCells:fc,walls:[]},{seed:0x5d1080,bulge:.8},[]);F.doors=doors;return F;};
 const rect=(x0,y0,w,h)=>{const o=[];for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)o.push([x,y]);return o;};
 // 메시 격자(1칸)의 이웃 대각 점끼리: 앞 점에서 뒤 점으로 내려가는 기울기. 앞 점이 바위 안일 때만.
 const worst=(F,z)=>{let w=0,n=0;for(let y=2;y<40;y++)for(let x=2;x<40;x++){if(A.at(F,F.f,x,y)>-.1||A.at(F,F.f,x+.5,y+.5)>-.05)continue;n++;w=Math.max(w,(A.topHeight(F,z,x+.5,y+.5)-A.topHeight(F,z,x,y))/(.5*Math.SQRT2));}return {n,w:+w.toFixed(3)};};
 const T30=Math.tan(Math.PI/6);
 for(const [name,rock,doors] of [['문 옆 2×2 바위(실제 보스방)',rect(20,15,2,2),[[20,20,3]]],['문에서 먼 2×2 바위',rect(20,15,2,2),[]],['3×3 바위',rect(18,18,3,3),[]],['얇고 긴 바위',rect(10,20,14,2),[]],['넓은 바위',rect(10,10,14,14),[]]])for(const z of ['ep1b08','dist01','kair04']){const r=worst(mkF(rock,doors),z);ok('윗면이 카메라 반대로 꺼지지 않는다: '+name+' '+z,r.n>0&&r.w<T30,r);}
 const F=mkF(rect(10,10,14,14));const front=A.topHeight(F,'ep1b08',10.6,17),back=A.topHeight(F,'ep1b08',23.4,17);ok('회귀: 영웅을 가리는 쪽(뒤 통로와 맞닿은 쪽)은 여전히 더 낮다',front<back&&front<1.2,{front,back});
 let fin=true;for(let y=-8;y<50;y+=3)for(let x=-8;x<50;x+=3)if(!Number.isFinite(A.topHeight(F,'ep1b08',x,y)))fin=false;ok('경계: 맵 밖에서도 높이가 유한하다',fin);}
// ---- ⑱ ----
// 길을 도로 파낸 뒤 통로 한가운데 남은 바위 부스러기(실제 바위 칸과 떨어진 .3칸짜리)가 사람 키만 한 막대로 서 있었다.
{const sb={console,Math,JSON,Set,Map,WeakMap,Promise,Float32Array,Uint8Array,Int32Array,Array,Object,Number,String,Error,performance:{now:()=>0},setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},window:{StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}}}};vm.createContext(sb);vm.runInContext(`var room=null,player={x:4.5,y:4.5};function blocked(){return false;}function makeRoom(id){return {id};}async function enterRegion(){}`,sb);vm.runInContext(cave,sb);const A=sb.window.__STORYWORLD_CAVE_R204__;
 const crumbs=F=>{const N=F.f.length,seen=new Uint8Array(N);let bad=0,real=0;for(let k0=0;k0<N;k0++){if(F.f[k0]>=0||seen[k0])continue;const q=[k0];seen[k0]=1;let has=false;for(let h=0;h<q.length;h++){const k=q[h],i=k%F.GW,j=(k-i)/F.GW;if(F.raw[k]<=0)has=true;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=F.GW||y>=F.GH)continue;const n=y*F.GW+x;if(!seen[n]&&F.f[n]<0){seen[n]=1;q.push(n);}}}has?real++:bad++;}return {bad,real};};
 let bad=0,real=0,open=true,shape=true;for(let seed=1;seed<=24;seed++){const H=new Set(),rock=(x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)H.add(x+','+y);};rock(1,13,9,5);rock(16,13,14,5);rock(13,7,2,2);rock(20,6,1,3);const fc=[];for(let y=1;y<30;y++)for(let x=1;x<30;x++)if(!H.has(x+','+y))fc.push([x,y]);
  const F=A.field({bounds:[0,0,31,31],floorCells:fc,walls:[],entry:{x:5.5,y:25.5}},{seed:seed*7919,bulge:1.35},[]);const c=crumbs(F);bad+=c.bad;real+=c.real;for(let k=0;k<F.f.length;k++)if(F.raw[k]<=0&&F.f[k]>.0801)open=false;if(!(A.at(F,F.f,14,8)<0))shape=false;}
 ok('실제 바위와 떨어진 부스러기가 남지 않는다(24가지 지형)',bad===0,{bad,real});ok('회귀: 진짜 바위는 그대로 남고 벽 칸이 바닥으로 열리지 않는다',open&&shape&&real>0,{open,shape,real});}
// ---- ⑲⑳㉑ ----
{const sbx=()=>{const sb={console,Math,JSON,Set,Map,WeakMap,Promise,Float32Array,Uint8Array,Int32Array,Array,Object,Number,String,Error,performance:{now:()=>0},setInterval:()=>0,localStorage:{getItem:()=>null,setItem(){}},window:{StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}}}};vm.createContext(sb);vm.runInContext(`var room=null,player={x:4.5,y:4.5};function blocked(){return false;}function makeRoom(id){return {id};}async function enterRegion(){}`,sb);vm.runInContext(cave,sb);return sb;};
 // ⑲ 절벽 앞면 윗선과 윗면 판이 같은 높이로 만난다(문 옆 검은 틈)
 const A=sbx().window.__STORYWORLD_CAVE_R204__,fc=[];for(let y=1;y<=20;y++)for(let x=1;x<=30;x++)if(!(y>=9&&y<=12&&(x<13||x>17)))fc.push([x,y]);const F=A.field({bounds:[0,0,32,32],floorCells:fc,walls:[]},{seed:77,bulge:.8},[]);F.doors=[[15.5,10,3]];
 const lin=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,h=(a,b)=>A.topHeight(F,'last303',a,b),a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);};
 let gap=0,old=0;for(let k=0;k<400;k++){const x=11+(k%20)*.45+.03,y=8+Math.floor(k/20)*.27;gap=Math.max(gap,Math.abs((A.rimTop?A.rimTop(F,'last303',x,y):A.topHeight(F,'last303',x,y))-lin(x,y)));old=Math.max(old,Math.abs(A.topHeight(F,'last303',x,y)-lin(x,y)));}
 ok('절벽 윗선이 윗면 판과 빈틈 없이 만난다',gap<1e-6,{gap,old});ok('앞면 메시가 그 높이를 쓴다',/h0=rimTop\(F,cfg,p\[0\],p\[1\]\),h1=rimTop\(F,cfg,q\[0\],q\[1\]\)/.test(cave));
 // ⑳ 실내 바닥의 검은 타원 → 옅은 물 자국
 const src=cave.match(/function decalAtlas\([\s\S]*?return t;\}/)[0];const run=cfg=>{const puts=[];const mk=()=>{const g={globalAlpha:1,stack:[],save(){this.stack.push(this.globalAlpha);},restore(){this.globalAlpha=this.stack.pop();},createRadialGradient:(x,y)=>({x,y,s:[],addColorStop(o,c){this.s.push(c);}}),beginPath(){},ellipse(x,y){this.p=[x,y];},arc(x,y){this.p=[x,y];},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},stroke(){},translate(){},fillRect(){},fill(){const m=this.fillStyle?.s?Math.max(...this.fillStyle.s.map(c=>+(c.match(/,([\d.]+)\)$/)?.[1]??1))):1;if(this.main&&this.p&&this.p[0]>512&&this.p[0]<768&&this.p[1]>512)puts.push(m*this.globalAlpha);this.sub=1;},drawImage(im,x,y){if(this.main&&im.sub10&&x>=512&&x<768&&y>=512)puts.push(this.globalAlpha);},getImageData:(a,b,w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}};return g;};
   let first=true;const document={createElement:()=>{const g=mk();g.main=first;first=false;const c={getContext:()=>g};if(!g.main)c.sub10=true;return c;}};const im={naturalWidth:4,naturalHeight:4};const T={CanvasTexture:function(){}};const rng=s=>{let q=s>>>0;return()=>((q=(q*1664525+1013904223)>>>0)/4294967296);};
   vm.runInNewContext('('+src+')',{document,Math,rng})(T,{spatialResources:new Set()},{crack:im,bones:im,root:im},cfg);return puts;};
 const home=run({seed:5,decorOnly:true,kind:'home'}),swamp=run({seed:5});ok('실내·현대 지역 물 자국은 옅다(가장 짙은 곳 .45 이하, 겹쳐 짙어지지 않게 한 번에)',home.length===1&&home[0]>.2&&home[0]<=.45,home);ok('회귀: 늪 웅덩이는 그대로 다섯 겹',swamp.length===5&&swamp[0]>=.85,swamp);
 // ㉑ 문틀이 벽과 같은 그림
 const tiles=C('world-tiles-r118.js'),imgs=[];const rm=(id,x={})=>({id,layer:'STORY',exploration:{surface:{art:{r55PhysicalUV:true,path:'assets/r74/outdoor.png'}}},...x});
 const ws={console,Math,JSON,Set,Map,WeakMap,Promise,Object,Array,Number,String,Error,localStorage:{getItem:()=>null,setItem(){}},Image:function(){imgs.push(this);},setInterval:()=>0,setTimeout:()=>0,document:{createElement:()=>{const c={getContext:()=>({drawImage(...q){c.src=q;},getImageData:(x,y,w,h)=>({data:Uint8ClampedArray.from({length:w*h*4},(_,i)=>[75,26,27,255][i%4])}),putImageData(d){c.out=d.data;}})};return c;}}};ws.window=ws;const R3=function(){};R3.prototype={render(){},syncSpatial(){},paintMaterial(){}};ws.StoryPhase1={ThreeRenderer:R3};let asked=[];
 vm.createContext(ws);vm.runInContext(`var room=null,world={};function makeRoom(id){return {id};}async function enterRegion(){}var __asked=[];function readyImage(){return null;}function addImage(p){__asked.push(p);}`,ws);let err=null;try{vm.runInContext(tiles,ws);}catch(e){err=String(e);}
 const H=ws.__STORYWORLD_DOOR_FRAME_R1298__,ask=r=>{let a=H?.art?.(r)||null;if(!a){imgs.forEach(i=>i.onload?.());a=H?.art?.(r)||null;}return a;};
 for(const [id,f] of [['murder02','hotel'],['murder03','rooftop'],['murder04','villastair'],['ep1b04','kitchen'],['ep1b02','slothhouse'],['cult04','cultaltar']]){const a=ask(rm(id));const im=a?.image,d=im?.out;ok('문틀이 그 지역 벽 그림을 쓴다 '+id,a&&a.path.includes('/'+f+'.')&&im.src?.[1]===1024&&im.src[2]+im.src[4]<=512&&a.rect[2]===im.width&&a.rect[3]===im.height&&Number.isInteger(a.tint),err||a&&{path:a.path,rect:a.rect,src:im.src?.slice(1)});
  ok('문틀 색은 화면에 보이는 벽처럼 무채색이고 새까맣지 않다 '+id,d&&d[0]===d[1]&&d[1]===d[2]&&d[0]>90&&d[0]<215,d&&[...d.slice(0,4)]);ok('한 번만 굽고 고정 그림으로 알린다 '+id,im&&ask(rm(id)).image===im&&im.__storyworldStaticSource?.immutable===true);}
 ok('문 위 띠도 같은 문틀 그림을 쓴다',/__STORYWORLD_DOOR_FRAME_R1298__\?\.art\?\.\(r\)/.test(C('doors-fit-r413.js')));
 ok('회귀: 벽 그림이 따로 없는 지역은 원래대로',ask(rm('murder01'))===null&&ask(rm('u201'))===null);
 ws.__STORYWORLD_PHASE1__={controller:{state:{three:{__r204:{zone:'last302'}}}}};ok('회귀: 바위 지형 지역은 어두운 바위 문틀 그대로',ask(rm('last302'))===null);
 const doors=C('world-doors-r83.js');ok('벽 그림이 아직 없으면 불러온다(윤하람의 밝은 회색 민무늬 문틀)',/!wall&&art\?\.path[^\n]{0,160}addImage\(art\.path/.test(doors));ok('민무늬 대체색이 밝은 회색이 아니다',!/ctx\.fillStyle='#687874'/.test(doors));}
// ---- ㉒ ----
// 사몽 '전차 지나는 술집' 모자이크 바닥은 한 조각이 화면 6px 라 밝은 꽃만 남아 글자가 늘어선 것처럼 보였다 → 무늬를 두 배로 키우고 밝은 조각 대비를 낮춘다.
{const src=C('world-tiles-r118.js').match(/function cell\([\s\S]*?return t;\}/)[0];const row=C('world-tiles-r118.js').match(/'sz115-S05-1':\{[^}]*\}/)[0];const spec=vm.runInNewContext('({'+row+'})')['sz115-S05-1'];
 const run=sp=>{const calls=[];const document={createElement:()=>({getContext:()=>({drawImage:(...a)=>calls.push(['img',a.slice(5)]),fillRect:(...a)=>calls.push(['fill',a]),getImageData:()=>({data:new Uint8ClampedArray([90,40,40,255])}),set globalAlpha(v){calls.push(['alpha',v]);}})})};
  const T={CanvasTexture:function(c){this.c=c;this.userData={};this.repeat={x:1,y:1,set(x,y){this.x=x;this.y=y;}};},SRGBColorSpace:1};const t=vm.runInNewContext('('+src+')',{document,Math})({T,renderer:null},{},0,sp);return {calls,t};};
 const a=run(spec),b=run({file:'garden',floor:0xffffff}),w=run(undefined);
 ok('술집 모자이크 무늬가 두 배 이상 크게 깔린다',a.t.repeat.x<=.5&&a.t.repeat.y===a.t.repeat.x,a.t.repeat);ok('키운 만큼 그림도 더 촘촘히 담아 흐려지지 않는다',a.t.c.width>=1024&&a.t.c.height===a.t.c.width,a.t.c.width);
 const al=a.calls.filter(c=>c[0]==='alpha').map(c=>c[1])[0];ok('밝은 조각 대비를 낮추되 무늬는 남긴다',a.calls.some(c=>c[0]==='fill')&&al>=.2&&al<=.6,al);
 ok('회귀: 다른 지역 바닥과 벽 그림은 크기·대비가 그대로',[b,w].every(q=>q.t.repeat.x===1&&q.t.c.width===512&&!q.calls.some(c=>c[0]==='fill')));ok('바닥을 칠할 때 지역 값을 넘긴다',/cell\(r,image,0,spec\)/.test(C('world-tiles-r118.js')));}
{const src=C('world-tiles-r118.js').match(/function bakeFrame\([\s\S]*?return c;\}/)[0];const bake=v=>{let out=null;const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:Uint8ClampedArray.from({length:512*220*4},(_,i)=>i%4===3?255:v)}),putImageData:id=>{out=id.data;}})})};vm.runInNewContext('('+src+')',{document,Math,Object})({},'x');return out[0];};
 const a=bake(170),b=bake(140),c=bake(57);ok('밝은 벽(옥상·호텔) 문틀이 벽보다 하얗게 뜨지 않는다',a<=165&&b<=150,[a,b,c]);ok('회귀: 어두운 벽 문틀은 여전히 새까맣지 않고, 밝은 벽일수록 밝다',c>=100&&a>b&&b>c,[a,b,c]);}
// ---- ㉓ ----
// 사몽역행 '일곱 나팔의 빈 소매 잔영': 원본 시트의 몸 다섯을 110px 칸 열하나로 잘라, 서 있을 땐 두건·소매가 반쪽, 공격할 땐 몸 없이 불길만 나왔다.
{const {execFileSync}=require('child_process'),src=C('samong-shades-r200.js');const tab=n=>{const m=src.match(new RegExp('const '+n+'=Object\\.freeze\\((\\{[\\s\\S]*?\\})\\);'));return m?vm.runInNewContext('('+m[1]+')',{Object}):{};};const U={...tab('UNCUT'),...tab('RECUT')},t=U['empty-sleeve-trumpet'];
 ok('나팔수 잔영이 다시 모은 시트를 쓴다',!!t&&/^assets\/r1545\//.test(t.path||''),t&&t.path);
 const py=`import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGBA');w,h=int(sys.argv[2]),int(sys.argv[3]);px,py=float(sys.argv[4]),float(sys.argv[5]);o=[]\nfor k in range(im.width//w):\n a=im.crop((k*w,0,k*w+w,h)).getchannel('A').point(lambda v:255 if v>60 else 0)\n g=lambda b:sum(1 for v in a.crop(b).tobytes() if v)\n core=(int(px)-22,int(py)-120,int(px)+22,int(py)-20)\n o.append(dict(edge=max(g((0,0,2,h)),g((w-2,0,w,h)),g((0,0,w,1)),g((0,h-1,w,h))),core=round(g(core)/4400,2),hood=g((int(px)-20,int(py)-150,int(px)+34,int(py)-95))))\nprint(json.dumps(o))`;
 const look=(p,c,v)=>JSON.parse(execFileSync('python3',['-c',py,path.join(R,'runtime-text',p),...c,...v].map(String)));
 const q=t||{path:'assets/r200/shades/empty-sleeve-trumpet.webp',cell:[110,190],pivot:[54.93,152.64],move:[0,1,2,3,4,5],attack:[6,7,8,9,10]};const o=look(q.path,q.cell,q.pivot),use=[...q.move,...q.attack];
 ok('새 시트를 받기 전에는 원래 시트로 그리고, 받으면 바꾼다',/if\(!readyImage\(r\.path\)\)\{[^\n]*return m;\}/.test(src)&&/recut\(live\(assign\(e\)\)\)/.test(src));
 ok('쓰는 칸이 모두 시트 안에 있다',use.every(k=>k>=0&&k<o.length),{use,n:o.length});
 ok('어느 칸도 가장자리에서 그림이 잘리지 않는다',use.every(k=>o[k]&&o[k].edge<=3),o.map(v=>v.edge));
 ok('모든 칸에 몸통과 두건이 온전히 있다(불길만 남는 칸 없음)',use.every(k=>o[k]&&o[k].core>.3&&o[k].hood>500),o.map(v=>[v.core,v.hood]));
 ok('회귀: 화면 크기와 발 자리는 원래와 같다',!!t&&t.visibleHeight===150&&Math.abs(t.cell[1]-t.pivot[1]-(190-152.64))<4,t&&[t.visibleHeight,t.pivot]);
 ok('회귀: 다른 잔영 9종의 새 시트 경로는 그대로',Object.values(U).filter(v=>/^assets\/r118[89]\//.test(v.path)).length===9);
 const base=JSON.parse(fs.readFileSync(path.join(R,'runtime-text/assets/r200/shades/index.json'),'utf8')).mobs;for(const id of ['mono-fighter','mirror-shade','extra-informant','paper-child']){const b=base.find(v=>v.id===id),v=U[id]||b,e=look(v.path,v.cell,v.pivot).map(x=>x.edge);ok('공격 잔상이 칸 끝에서 세로로 끊기지 않는다 '+id,Math.max(...e)<=12,e);ok('회귀: 칸·발 자리·크기는 원본과 같다 '+id,JSON.stringify([v.cell,v.pivot,v.visibleHeight])===JSON.stringify([b.cell,b.pivot,b.visibleHeight]));}}
// ---- ㉔ ----
// 옥상의 순환 등: 맵 밖은 R1335 어둠 판(빛 보정으로 조금 밝은 회색)인데 경계 안 외벽 둘레 1칸은 아무 판도 없어 새까만 띠로 갈라졌다.
{const add=[];class M{constructor(g,m){this.geometry=g;this.material=m;this.layers={set(){this.mask=4;},mask:1};this.children=[];this.visible=true;this.position={set:(x,y,z)=>{this.p=[x,y,z];}};}add(c){this.children.push(c);c.parent=this;}}
 class G{setAttribute(k,a){this.pos=a.a;}setIndex(i){this.idx=i;}computeVertexNormals(){}dispose(){this.gone=true;}}const T={MeshBasicMaterial:function(o){Object.assign(this,o);},DoubleSide:2,BufferGeometry:G,Float32BufferAttribute:function(a){this.a=a;},Mesh:M};
 class TR{ensureHospitalRoofsR2(){}clearScene(){}}const w={StoryPhase1:{ThreeRenderer:TR},__STORYWORLD_KAIRO_EDGES_R1332__:{ZONES:['kair01'],ring:([a,b,c,d])=>[{x:a-40,y:b-40,width:c-a+80,depth:40},{x:a-40,y:d,width:c-a+80,depth:40},{x:a-40,y:b,width:40,depth:d-b},{x:c,y:b,width:40,depth:d-b}]}};
 vm.runInNewContext(C('outdoor-edges-r1335.js'),{window:w,localStorage:{getItem:()=>null},console,Set,Object,String,Array,Number});
 const R=new TR();R.T=T;R.spatialRoot={add(m){add.push(m);m.parent=this;},remove(){},getObjectByName:()=>null};R.r100Cap={visible:true,parent:R.spatialRoot};const f=id=>({id,layer:'STORY',exploration:{bounds:[0,0,100,104]}});
 const fr=f('murder03');R.ensureHospitalRoofsR2(fr);const all=[];const walk=m=>{all.push(m);(m.children||[]).forEach(walk);};add.forEach(walk);
 const tri=(m,x,z)=>{const P=m.geometry.pos;for(let q=0;q+11<P.length;q+=12){const xs=[0,3,6,9].map(k=>P[q+k]),zs=[2,5,8,11].map(k=>P[q+k]);if(x>=Math.min(...xs)&&x<=Math.max(...xs)&&z>=Math.min(...zs)&&z<=Math.max(...zs))return P[q+1];}return null;};
 const at=(x,z)=>all.map(m=>tri(m,x,z)).filter(v=>v!=null);
 ok('경계 안 외벽 둘레에도 같은 어둠 판이 깔린다',[[.5,9],[50,.5],[99.6,60],[0,0]].every(([x,z])=>at(x,z).length>0)&&all.every(m=>m.material===all[0].material),at(.5,9));
 ok('그 판은 바닥과 땅 판보다 충분히 아래라 있는 그림을 덮지 않는다',at(50,50).length===1&&at(50,50)[0]<=-.3,at(50,50));
 ok('경계선에 틈이 보이지 않게 바깥 판 밑으로 겹친다',at(-1,50).some(v=>v<0)&&at(101,50).some(v=>v<0),at(-1,50));
 const n=add.length;R.ensureHospitalRoofsR2(fr);ok('회귀: 같은 지역에서는 다시 만들지 않는다',add.length===n&&n===1,add.length);
 R.clearScene();ok('회귀: 지역을 떠나면 판을 모두 버린다',all.length>1&&all.every(m=>m.geometry.gone));
 const R2=new TR();R2.T=T;const c0=add.length;R2.spatialRoot=R.spatialRoot;R2.r100Cap=R.r100Cap;R2.ensureHospitalRoofsR2(f('kair01'));ok('회귀: 카이로 지역은 그대로',add.length===c0);}
// ---- ㉕ ----
// 수묵(R1055)과 등불 빛(R451)이 같은 재질에 붙는 차례는 불러올 때마다 다르다(둘 다 0.5초 타이머). 수묵이 먼저 붙으면 색보정·등불보다 앞에서 계산돼
// 같은 방의 벽·바닥이 어떤 때는 회색, 어떤 때는 어둡고 갈색이었다. 어느 차례로 붙든 마지막 셰이더는 같아야 한다.
{const I=C('ink-wash-r1055.js'),L=C('local-light-r451.js'),cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('없음 '+a);return s.slice(i,j);};
 const ink=vm.runInNewContext(`(()=>{const stats={patched:0},fail=e=>{throw e;},GLSL='/*GLSL*/vec3 r1055Wash(vec3 c){return c;}\\n',uniforms=()=>({r1055K:{value:1}});${cut(I,"const CALL=",'let U=null;')}${cut(I,'function inject(shader)','// ---- 맵 재질')}const patched=new WeakMap();${cut(I,'function patch(m,T)','function patchScene')}return patch;})()`,{Object,WeakMap});
 const light=vm.runInNewContext(`(()=>{const stats={patched:0},HEAD='uniform float r451On;vec3 r451Light(){return vec3(1.);}\\n',uniforms=()=>({r451On:{value:1}});${cut(L,'const patched=new WeakMap();','const SKIP_NAME')}${(L.match(/^const INK=.*$/m)||[''])[0]}${cut(L,'function patch(m,T,board,grove)','function patchScene')}return patch;})()`,{Object,WeakMap});
 const D='#include <dithering_fragment>',CS='#include <colorspace_fragment>';
 const grade=m=>{const b=m.onBeforeCompile;m.onBeforeCompile=function(s){b?.call(this,s);s.fragmentShader=s.fragmentShader.replace(D,'GRADE;\n'+D);};};   // R89·R323: 디더링 앞
 const surf=m=>{const b=m.onBeforeCompile;m.onBeforeCompile=function(s){b?.call(this,s);s.fragmentShader=s.fragmentShader.replace(D,D+'\nSURFACE;');};};  // R435: 디더링 바로 뒤
 const run=(steps,sprite)=>{const m={isSpriteMaterial:!!sprite,onBeforeCompile(){},customProgramCacheKey:()=>''};for(const f of steps)f(m,{});
  const sh={uniforms:{},vertexShader:'#include <project_vertex>\n#include <uv_vertex>',fragmentShader:'void main(){\n'+CS+'\n'+(sprite?'':D+'\n')+'}'};m.onBeforeCompile(sh);const f=sh.fragmentShader;
  return{f,seq:(f.slice(f.indexOf('void main')).match(/GRADE|SURFACE|rgb\*=r451Light|rgb=r1055Ink|colorspace_fragment|dithering_fragment/g)||[]).join('>'),u:Object.keys(sh.uniforms).sort().join()};};
 const good='colorspace_fragment>GRADE>dithering_fragment>SURFACE>rgb*=r451Light>rgb=r1055Ink',a=run([light,ink,grade,surf]);
 ok('기준: 빛이 먼저 붙으면 색보정 → 등불 → 수묵 차례',a.seq===good,a.seq);
 // 두 오버레이의 차례만 바꾼 짝끼리 마지막 조각 셰이더 글자가 완전히 같아야 한다(다른 오버레이의 자리는 짝 안에서 고정).
 const dup=x=>m=>{const c={...m};for(const f of x)f(c,{});m.onBeforeCompile=c.onBeforeCompile;};const body=r=>r.f.slice(r.f.indexOf('void main'));
 for(const [n,st,ref] of [['맨 처음에',[ink,light,grade,surf],[light,ink,grade,surf]],['색보정·표면 뒤에',[grade,surf,ink,light],[grade,surf,light,ink]],['지붕처럼 색보정만 뒤에',[grade,ink,light],[grade,light,ink]],['두 번 감긴 재질에',[ink,light,grade,surf,dup([light,ink])],[light,ink,grade,surf,dup([light,ink])]]]){const r=run(st),q=run(ref);
  ok(n+' 붙을 때 수묵·등불의 차례를 바꿔도 셰이더가 글자까지 같다',body(r)===body(q),[r.seq,q.seq]);
  ok(n+' 붙어도 등불 → 수묵, 각각 한 번, 균일값 모두',/r451Light>rgb=r1055Ink/.test(r.seq)&&(r.seq.match(/r1055Ink/g)||[]).length===1&&(r.seq.match(/r451Light/g)||[]).length===1&&r.u===a.u,r.seq);}
 ok('회귀: 등불이 없는 지역(사몽 등)의 수묵 자리는 그대로',run([ink,grade,surf]).seq==='colorspace_fragment>rgb=r1055Ink>GRADE>dithering_fragment>SURFACE',run([ink,grade,surf]).seq);
 ok('회귀: 수묵을 끈 재질은 등불만',run([light,grade,surf]).seq==='colorspace_fragment>GRADE>dithering_fragment>SURFACE>rgb*=r451Light');
 ok('회귀: 판 그림(Sprite)은 두 차례 모두 등불 → 수묵',[[light,ink],[ink,light]].every(q=>run(q,1).seq==='colorspace_fragment>rgb*=r451Light>rgb=r1055Ink'));}
const bad=checks.filter(c=>!c.pass);for(const c of checks)console.log((c.pass?'ok   ':'FAIL ')+c.name+(c.pass||c.detail===undefined?'':' '+JSON.stringify(c.detail)));
console.log('R1537 CPU '+(checks.length-bad.length)+'/'+checks.length);process.exitCode=bad.length?1:0;
