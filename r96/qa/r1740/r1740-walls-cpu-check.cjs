/* R1740 벽 모양 검사(CPU): 새 지형의 둥근 방·모깎은 방이 한 칸짜리 톱니로 깎이지 않고 넓은 계단꼴로 꺾이는지 본다.
   (게임 화면에서 한 칸씩 꺾인 벽은 지그재그 톱니로 보인다.) 바닥 테두리를 곧은 변으로 나눠 길이 1·2 인 변을 센다.
   두 방 사이 한 칸 벽을 튼 문설주(양옆이 모두 바닥인 벽 끝)는 톱니가 아니라 벽 두께라서 세지 않는다. */
const fs=require('fs'),path=require('path');const{createHarness}=require('../harness.cjs');
let pass=0,fail=0;const ok=(name,good,info)=>{if(good){pass++;console.log('ok '+name);}else{fail++;console.log('FAIL '+name+(info===undefined?'':' :: '+JSON.stringify(info).slice(0,600)));}};
function edges(cells){const S=new Set(cells.map(c=>c[0]+':'+c[1])),on=(x,y)=>S.has(x+':'+y),L=[];let X=0,Y=0;for(const[x,y]of cells){X=Math.max(X,x+2);Y=Math.max(Y,y+2);}
 for(let y=0;y<=Y;y++)for(const s of[1,-1]){let n=0;for(let x=0;x<=X+1;x++){if(on(x,y)&&!on(x,y-s))n++;else{if(n)L.push([x-n,y,n,'h',on(x-n-1,y-s)&&on(x,y-s)]);n=0;}}}
 for(let x=0;x<=X;x++)for(const s of[1,-1]){let n=0;for(let y=0;y<=Y+1;y++){if(on(x,y)&&!on(x-s,y))n++;else{if(n)L.push([x,y-n,n,'v',on(x-s,y-n-1)&&on(x-s,y)]);n=0;}}}return L;}
// 끝이 맞닿은 한 칸 변끼리(가로·세로가 번갈아 이어지는 톱니)
function chain(one){const at=new Map(),ends=e=>e[3]==='h'?[[e[0],e[1]],[e[0]+1,e[1]]]:[[e[0],e[1]],[e[0],e[1]+1]];for(const e of one)for(const[x,y]of ends(e)){const k=x+':'+y;at.set(k,[...(at.get(k)||[]),e]);}
 return one.filter(e=>ends(e).some(([x,y])=>at.get(x+':'+y).some(q=>q!==e&&q[3]!==e[3])));}
(async()=>{const rock=[];
 // 자 확인: 톱니가 있는 도형과 없는 도형
 const box=[],tri=[];for(let y=5;y<15;y++)for(let x=5;x<15;x++){box.push([x,y]);if(x-5>=y-5)tri.push([x,y]);}
 ok('자: 네모는 한 칸 변이 없다',edges(box).filter(e=>e[2]===1).length===0);ok('자: 한 칸씩 깎은 세모는 톱니가 열 개를 넘는다',chain(edges(tri).filter(e=>e[2]===1)).length>10);
 const two=[];for(let y=5;y<15;y++)for(let x=5;x<20;x++)if(x!==12||y>8&&y<12)two.push([x,y]);
 ok('자: 한 칸 벽을 튼 문설주는 벽 끝으로 가린다',edges(two).filter(e=>e[2]===1).length===2&&edges(two).filter(e=>e[2]===1&&!e[4]).length===0);
 const h=createHarness({timeoutMs:600000});await h.boot();await h.start();
 const o=JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();const O={},P=__STORYWORLD_STORY_PLANS_R1740__;for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;
  for(const id of [...P.ids,...P.restIds,...P.wardIds]){const L=getRoom(id,'STORY')?.exploration;O[id]={plan:L?.planR1740||L?.restR1740||null,rock:!!L.r204Widened,cells:L.floorCells.map(c=>[c[0],c[1]])};}return JSON.stringify(O);})()`));
 const ids=Object.keys(o);ok('새 지형 지역을 모두 본다(마흔한 곳 이상)',ids.length>=41&&ids.every(i=>o[i].plan===i),ids.filter(i=>o[i].plan!==i));
 for(const id of ids){const E=edges(o[id].cells).filter(e=>!e[4]),one=E.filter(e=>e[2]===1),two=E.filter(e=>e[2]===2);
  // 바위 언덕으로 그리는 들판 지역(R204)은 칸 모양이 거리장으로 매끈하게 녹아 벽 톱니가 보이지 않는다
  if(o[id].rock){rock.push(id);continue;}
  const saw=chain(one);ok(id+' 한 칸씩 잇달아 꺾이는 톱니 벽이 없다(잇달아 꺾인 한 칸 변 4개 이하)',saw.length<=4,{saw:saw.length,at:saw.slice(0,8)});
  ok(id+' 홀로 어긋난 한 칸 꺾임도 드물다(변의 14% 이하)',one.length<=E.length*.14,{one:one.length,all:E.length,at:one.slice(0,8)});
  ok(id+' 두 칸짜리 잔꺾임도 적다(변의 36% 이하)',two.length<=E.length*.36,{two:two.length,all:E.length});}
 ok('들판 지역(바위 언덕)은 따로 센다: 여덟 곳 이하',rock.length<=8,rock);
 console.log('R1740 walls cpu: '+pass+'/'+(pass+fail)+(fail?' FAILED':' passed'));process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL 검사 오류 :: '+(e.stack||e));process.exit(1);});
