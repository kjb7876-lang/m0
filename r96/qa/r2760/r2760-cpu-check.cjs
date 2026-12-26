// R2760 완료 조건(CPU): 벽 윗선·이음새·속 빈 벽. 실제 구역 정의와 지형 만들기 코드를 그대로 돌려 전 사몽 구역을 센다.
//  모듈이 없거나 꺼져 있으면 옛 지형을 그대로 재므로, 고치기 전에는 실제 증상 수가 그대로 실패로 나온다.
'use strict';
const lib=require('../r1620/lib.cjs'),{fs,path,vm,SRC,RT,ROOT,rd}=lib,FILE='wall-seams-r2760.js',code=rd(path.join(SRC,FILE));
let ok=0,bad=0;const T=(n,c,m='')=>{if(c)ok++;else{bad++;console.log('  ✗ '+n+(m?' — '+m:''));}},near=(a,b,e=1e-6)=>Math.abs(a-b)<=e;
function load({pref=null,rooms=null}={}){const calls=[],P=class{ensureHospitalRoofsR2(){calls.push('roof');return'roof';}clearScene(){return'clear';}};
 const sb={console,Math,JSON,Map,Set,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Symbol,Error,isFinite,localStorage:{v:pref,getItem(k){return k==='storyworld.r2760.walls'?this.v:null;},setItem(k,v){this.v=v;}},room:rooms,draw(){calls.push('draw');return'drawn';},StoryPhase1:{ThreeRenderer:P}};
 sb.__STORYWORLD_PHASE1__={controller:{state:{three:null}}};sb.window=sb;vm.createContext(sb);if(code)vm.runInContext(code,sb,{filename:FILE});return{sb,calls,P,A:sb.__STORYWORLD_WALL_SEAMS_R2760__||{level:()=>0,lid:()=>null,missing:true}};}
const box=w=>[w.x-w.width/2,w.y-w.depth/2,w.x+w.width/2,w.y+w.depth/2],solid=w=>w&&!w.decorative&&Number.isFinite(w.height)&&w.height>.6;
function steps(W){W=W.filter(solid);const B=W.map(box);let n=0,max=0;for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length;j++){const a=B[i],b=B[j];if(a[0]>b[2]+.06||b[0]>a[2]+.06||a[1]>b[3]+.06||b[1]>a[3]+.06)continue;const d=Math.abs(W[i].height-W[j].height);if(d>.02){n++;max=Math.max(max,d);}}return{n,max};}

console.log('[1] 진짜 병원(ep1a08): 벽 윗선 한 높이, 지붕 덮개가 벽 바로 아래');
{const {A,P,sb,calls}=load();const mk=()=>({hospitalCoreB2:{},walls:[2.85,2.94,3.06,3.19].flatMap((h,i)=>[{id:'a'+i,x:i*2,y:0,width:2.24,depth:.24,height:h,r115Wall:2.7},{id:'b'+i,x:i*2+1,y:1,width:.24,depth:2.24,height:h}]).concat([{id:'curb',x:30,y:0,width:1,depth:1,height:.4},{id:'deco',x:33,y:0,width:1,depth:1,height:3.3,decorative:true}])});
 const L=mk(),was=JSON.parse(JSON.stringify(L.walls));T('벽 높이가 한 가지',(A.level(L),new Set(L.walls.filter(solid).map(w=>w.height)).size===1),[...new Set(L.walls.filter(solid).map(w=>w.height))].join('·'));T('그 높이가 다른 지역과 같은 2.85',L.walls.filter(solid).every(w=>w.height===2.85));
 T('낮은 턱(.4)·장식 벽은 그대로',L.walls.find(w=>w.id==='curb').height===.4&&L.walls.find(w=>w.id==='deco').height===3.3);T('자리·두께 그대로',L.walls.every((w,i)=>['x','y','width','depth','id'].every(k=>w[k]===was[i][k])));T('두 번 맞춰도 같다',A.level(L)===0||A.missing!==true&&L.walls.filter(solid).every(w=>w.height===2.85));
 T('R115 가 다시 흔들지 않게 표시를 남긴다',L.walls.filter(solid).every(w=>w.r115Wall));
 const mesh=u=>({scale:{y:1},userData:u||{},updateMatrix(){}}),mount=r=>{sb.__STORYWORLD_PHASE1__.controller.state.three=r;sb.draw();sb.draw();return r;},r=mount(new P());r.hospitalRoofMeshR2=mesh();r.perimeterMeshR83=mesh();const out=r.ensureHospitalRoofsR2({zone:'ep1a08',exploration:L});T('원래 지붕 함수가 한 번만 불리고 값이 그대로',out==='roof'&&calls.filter(c=>c==='roof').length===1,out+' '+calls.join());
 T('지붕 덮개가 벽 윗면 .01 아래',near(2.705*r.hospitalRoofMeshR2.scale.y,2.84,.002),(2.705*r.hospitalRoofMeshR2.scale.y).toFixed(3));T('둘레 테도 같은 높이',near(2.705*r.perimeterMeshR83.scale.y,2.84,.002));
 const r2=mount(new P());r2.hospitalRoofMeshR2=mesh({r80WorldRoof:true});r2.perimeterMeshR83=mesh();r2.ensureHospitalRoofsR2({zone:'ep1a08',exploration:L});T('다른 지역 지붕(R80·R267 이 맞춤)은 손대지 않는다',r2.hospitalRoofMeshR2.scale.y===1);
 const r3=mount(new P());r3.hospitalRoofMeshR2=mesh();r3.perimeterMeshR83=mesh();r3.ensureHospitalRoofsR2({zone:'ep1b02',exploration:{walls:[]}});T('병원이 아닌 지역의 지붕은 손대지 않는다',r3.hospitalRoofMeshR2.scale.y===1);
 T('오류 없음',!sb.__STORYWORLD_WALL_SEAMS_R2760__||sb.__STORYWORLD_WALL_SEAMS_R2760__.inspect().stats.errors===0);}

console.log('[2] 사몽·사몽역행 전 구역: 붙은 벽끼리 턱 0, 벽 사이 속이 비지 않음');
{const W=lib.world(),{A}=load();let zones=0,stepZones=0,stepSum=0,worst=['',0],moved=0,odd=[],hollow=0,hollowZones=0,onFloor=0,wrongH=0,dup=0,alpha=0,cellsAll=0,low=[],rims=0;
 for(const[id,{z}]of W.zones){let L;try{L=W.layoutOf(id);}catch(e){T('지형 '+id,false,String(e).slice(0,80));continue;}if(!L)continue;zones++;
  const was=L.walls.map(w=>({...w})),cells=JSON.stringify(L.floorCells),bases=new Set(L.walls.filter(solid).map(w=>w.r115?.base??w.height));A.level(L);const s=steps(L.walls);if(s.n){stepZones++;stepSum+=s.n;if(s.n>worst[1])worst=[id,s.n];}
  if(JSON.stringify(L.floorCells)!==cells||L.walls.some((w,i)=>['x','y','width','depth','id','angle'].some(k=>w[k]!==was[i][k])))moved++;
  for(const w of L.walls.filter(solid))if(!A.missing&&![...bases].some(b=>near(b,w.height,.001))){odd.push(id+':'+w.height);break;}
  // 속이 빈 칸: 바닥이 아니고 맵 바깥과 이어지지 않았는데 벽에 붙은 칸
  const F=new Set(L.floorCells.map(([x,y])=>Math.floor(x)+':'+Math.floor(y))),X=L.floorCells.map(c=>c[0]),Y=L.floorCells.map(c=>c[1]),x0=Math.min(...X)-3,x1=Math.max(...X)+3,y0=Math.min(...Y)-3,y1=Math.max(...Y)+3,out=new Set(),q=[[x0|0,y0|0]];
  while(q.length){const[x,y]=q.pop(),k=x+':'+y;if(x<x0-1||y<y0-1||x>x1+1||y>y1+1||out.has(k)||F.has(k))continue;out.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  const lid=A.lid(L),S=new Map((lid?.solid||[]).map(c=>[c[0]+':'+c[1],c[2]]));cellsAll+=S.size;rims+=lid?.rim.length||0;if(S.size!==(lid?.solid.length||0))dup++;let h=0;
  const pocket=new Set();for(const w of L.walls.filter(solid)){if(w.angle||w.r115Jamb)continue;const hz=w.width>w.depth,a=(hz?w.x-w.width/2:w.y-w.depth/2)+.01,b=(hz?w.x+w.width/2:w.y+w.depth/2)-.01;for(let i=Math.floor(a);i<=Math.floor(b);i++)for(const o of[-.5,.5]){const k=(hz?i:Math.floor(w.x+o))+':'+(hz?Math.floor(w.y+o):i);if(!F.has(k)&&!out.has(k)){pocket.add(k);if(S.has(k)&&!near(S.get(k),w.height,.001))wrongH++;}}}
  for(const k of pocket)if(!S.has(k))h++;if(h){hollow+=h;hollowZones++;}
  for(const c of[...(lid?.solid||[]),...(lid?.rim||[])]){if(F.has(c[0]+':'+c[1]))onFloor++;if(c[3]&&c[3].some(v=>!(v>=0&&v<=1)))alpha++;}
  if(z.outdoor&&(lid?.rim||[]).some(c=>c[2]<2.3))low.push(id);}
 T('구역 수 163',zones===163,String(zones));T('붙은 벽끼리 높이 턱이 없다',stepSum===0,stepZones+'곳 '+stepSum+'턱, 가장 심한 곳 '+worst.join(' '));T('충돌·바닥·벽 자리는 그대로',moved===0,moved+'곳');T('새 높이는 원래 그 구역에 쓰던 바탕 높이뿐',odd.length===0,odd.slice(0,4).join(' '));
 T('벽 사이 칸이 비어 보이지 않는다',hollow===0,hollowZones+'곳 '+hollow+'칸');T('뚜껑이 바닥 위를 덮지 않는다',onFloor===0,String(onFloor));T('뚜껑 높이 = 닿은 벽 높이',wrongH===0,String(wrongH));T('겹친 뚜껑 칸 없음',dup===0,String(dup));T('번짐 값은 0~1',alpha===0);T('낮은 담 바깥은 덮지 않는다(골목 밖 어둠 그대로)',low.length===0,low.slice(0,4).join(' '));T('뚜껑이 실제로 있다',cellsAll>5000&&rims>500,cellsAll+'/'+rims);}

console.log('[3] 경계: 빈 값·끔·엉뚱한 지형');
{const {A}=load();if(!A.missing){for(const v of[null,undefined,{},{walls:[]},{walls:null},{samongR115:true,walls:[]},{samongR115:true,walls:[{x:0,y:0,width:1,depth:.24,height:NaN}]}]){let e=null;try{A.level(v);A.lid(v);}catch(x){e=x;}T('빈 값 '+JSON.stringify(v),!e,String(e));}}else T('모듈이 있다',false);
 const mk=()=>({walls:[{id:'a',x:0,y:0,width:2,depth:.24,height:2.9},{id:'b',x:1,y:1,width:.24,depth:2,height:3.1}],floorCells:[[0,0]]});const L=mk();A.level(L);T('본편(사몽·병원 아님) 벽은 손대지 않는다(R452 가 이미 맞춤)',L.walls[0].height===2.9&&L.walls[1].height===3.1);
 // 낮은 담과 높은 벽이 섞인 한 무리
 const G=(lo,hi)=>({samongR115:true,floorCells:[[0,0]],walls:[{id:'l',x:lo/2,y:0,width:lo,depth:.24,height:1.47,r115:{base:1.4}},{id:'h',x:lo+hi/2,y:0,width:hi,depth:.24,height:2.63,r115:{base:2.7}}]});
 const g1=G(4,4),g2=G(9,2);A.level(g1);A.level(g2);T('담 반 벽 반이면 높은 벽으로 이어진다',g1.walls.every(w=>w.height===2.7),g1.walls.map(w=>w.height).join());T('담이 대부분이면 담 높이로 이어진다',g2.walls.every(w=>w.height===1.4),g2.walls.map(w=>w.height).join());
 const far={samongR115:true,floorCells:[[0,0]],walls:[{id:'a',x:0,y:0,width:2,depth:.24,height:1.5,r115:{base:1.4}},{id:'b',x:9,y:0,width:2,depth:.24,height:3.2,r115:{base:3.1}}]};A.level(far);T('떨어진 벽은 제 높이를 지킨다',far.walls[0].height===1.4&&far.walls[1].height===3.1,far.walls.map(w=>w.height).join());
 const room={exploration:G(4,4)},on=load({rooms:room});on.sb.draw();T('그리기 앞에서 한 번 맞춘다',room.exploration.walls.every(w=>w.height===2.7)&&on.calls.join()==='draw',on.calls.join());
 const r2={exploration:G(4,4)},off=load({pref:'{"on":false}',rooms:r2});off.sb.draw();T('끄면 옛 높이 그대로',r2.exploration.walls[0].height===1.47&&off.calls.join()==='draw');
 if(!A.missing){const x=load();T('끔 값을 저장한다(값·객체 둘 다)',x.A.set({on:false})===false&&x.sb.localStorage.v==='{"on":false}'&&x.A.set(true)===true&&x.A.set(false)===false&&x.A.set({on:true})===true);}}

console.log('[4] 다섯 곳에 이어짐');
{const html=rd(path.join(RT,'index.html')),i=html.indexOf('client-source/'+FILE)>=0?html.indexOf('client-source/'+FILE):html.indexOf(FILE);T('index.html 태그',i>0);T('벽 높이를 정하는 R115 뒤에 읽는다(draw 를 바깥에서 감싼다)',i>html.indexOf('play-r115.js')&&html.indexOf('play-r115.js')>0);
 T('공개판 기대 목록',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes(FILE));T('CI 검사 줄',rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('r2760-cpu-check.cjs'));T('실행 묶음',rd(path.join(RT,FILE))===code&&code.length>0);T('묶음 목록',rd(path.join(lib.R96,'runtime-inputs.json')).includes(FILE)&&rd(path.join(lib.R96,'runtime-manifest.json')).includes(FILE));}
console.log(`\nR2760: 통과 ${ok}, 실패 ${bad}`);process.exit(bad?1:0);
