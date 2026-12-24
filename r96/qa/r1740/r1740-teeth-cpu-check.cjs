// R1740 톱니 벽 펴기: 한 칸짜리 꺾임이 줄줄이 이어진 벽을 세 칸 안팎의 큰 꺾임으로 바꾼다(바닥은 더하기만, 새 지름길·얇은 벽·문 둘레 손질 없음). 가짜 기하 + 실제 엔진 데이터(브라우저·GPU 아님).
'use strict';
const fs=require('fs'),path=require('path'),{teeth,ROOT}=require('./lib.cjs'),{createHarness}=require('../harness.cjs');
const IDS=['kair01','kair04','kair05','kair10','last301','ep1b01','ep1b08','dist03','dist05','dist06'];
const rows=[],ok=(n,p,d)=>{rows.push(!!p);if(!p||process.env.V)console.log((p?'PASS ':'FAIL ')+n+(p||d==null?'':' -> '+JSON.stringify(d).slice(0,600)));};
const box=(x0,y0,x1,y1)=>{const o=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)o.push([x,y]);return o;},uniq=L=>[...new Map(L.map(c=>[c.join(),c])).values()];
(async()=>{const h=createHarness({timeoutMs:90000});await h.boot();h.run("newGame('hwando')");
 const plan=(c,o={})=>JSON.parse(h.run(`JSON.stringify(__STORYWORLD_CAVE_R204__.teeth?.(${JSON.stringify({floorCells:c,bounds:[0,0,60,60],...o})})??null)`));
 // 귀퉁이를 비스듬히 깎은 방: 여덟 칸짜리 톱니
 const cut=uniq(box(10,10,40,40)).filter(([x,y])=>(x-10)+(y-10)>=8);
 ok('시험 자료: 비스듬히 깎은 귀퉁이는 톱니로 읽힌다',teeth(cut).length===1,teeth(cut));
 const a=plan(cut);ok('귀퉁이 톱니가 큰 꺾임으로 바뀐다',a&&a.length&&!teeth([...cut,...a]).length,a&&teeth([...cut,...a]));
 ok('더한 칸은 방의 본디 네모 안에만 있다',a&&a.every(([x,y])=>x>=10&&y>=10&&x+y-20<8),a);
 ok('곧은 방은 그대로',JSON.stringify(plan(box(10,10,40,40)))==='[]');
 ok('크게 꺾인 벽(세 칸씩)은 그대로',JSON.stringify(plan(box(10,10,40,40).filter(([x,y])=>Math.floor((x-10)/3)+Math.floor((y-10)/3)>=3)))==='[]');
 ok('한두 번 꺾인 귀퉁이는 그대로',JSON.stringify(plan(box(10,10,40,40).filter(([x,y])=>!(x===10&&y===10))))==='[]');
 ok('빈 지도·모자란 자료에도 멈추지 않는다',JSON.stringify(plan([]))==='[]');
 {const two=uniq([...cut,...box(6,2,16,9)]),b=plan(two)||[[0,0]],S=new Set(two.map(c=>c.join()));ok('맞은편 방과의 벽이 두 칸보다 얇아지는 자리는 펴지 않는다',b.every(([x,y])=>{for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(x+dx<16&&y+dy<9&&S.has((x+dx)+','+(y+dy)))return false;return true;}),b);}
 {const b=plan(cut,{worldR74:{doors:[{x:14,y:14,width:4,depth:.4}]}});ok('문 둘레는 펴지 않는다',JSON.stringify(b)==='[]',b);}
 const Q=JSON.parse(h.run(`(()=>{const o={};for(const id of ${JSON.stringify(IDS)}){const L=getRoom(id,'STORY').exploration;o[id]={c:L.floorCells,t:L.teethR1740||[],doors:(L.worldR74?.doors||[]).map(d=>[d.x,d.y,d.width||0]),e:[L.entry?.x,L.entry?.y],b:L.bounds,rects:L.floorRects.reduce((a,r)=>a+r.width*r.depth,0),w:L.walls.map(w=>w.endpoints),nodes:(L.nodes||[]).map(n=>[n.x,n.y])};}return JSON.stringify(o);})()`));
 for(const id of IDS){const q=Q[id],S=new Set(q.c.map(c=>c.join())),near=([x,y])=>q.doors.some(d=>Math.hypot(d[0]-x,d[1]-y)<d[2]/2+7)||Math.hypot(q.e[0]-x,q.e[1]-y)<7;
  const left=teeth(q.c).filter(t=>!near(t[0]));ok(id+': 문 둘레 밖에 톱니 벽이 남지 않았다',!left.length,left);
  ok(id+': 더한 칸이 바닥의 4%를 넘지 않는다('+q.t.length+'/'+q.c.length+')',q.t.length<=q.c.length*.04);
  ok(id+': 바닥 판의 넓이가 칸 수와 같다',q.rects===q.c.length,[q.rects,q.c.length]);
  const T=new Set(q.t.map(c=>c.join())),old=new Set(q.c.filter(c=>!T.has(c.join())).map(c=>c.join()));
  // 새 지름길 없음: 더한 칸을 빼도 넣어도 방 사이 걸음 수가 거의 같다
  const walk=(F,s)=>{const D=new Map([[s,0]]),Z=[s];for(let i=0;i<Z.length;i++){const[x,y]=Z[i].split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(F.has(k)&&!D.has(k)){D.set(k,D.get(Z[i])+1);Z.push(k);}}}return D;},s=Math.floor(q.e[0])+','+Math.floor(q.e[1]),A=walk(old,s),B=walk(S,s);
  const short=[...A].filter(([k,d])=>d-(B.get(k)??0)>6).slice(0,3);ok(id+': 새 지름길이 생기지 않는다',A.size>100&&!short.length,short);
  const bad=q.w.filter(e=>{if(e?.length!==2)return false;const[[ax,ay],[bx,by]]=e,v=ax===bx;for(let i=Math.min(v?ay:ax,v?by:bx);i<Math.max(v?ay:ax,v?by:bx);i++){const p=v?[ax-1,i]:[i,ay-1],r=v?[ax,i]:[i,ay];if((T.has(p.join())||T.has(r.join()))&&S.has(p.join())&&S.has(r.join()))return true;}return false;});ok(id+': 새로 난 바닥을 가르는 벽이 남지 않았다',!bad.length,bad.slice(0,3));}
 // 7분야 심사 12-24(#1706): 안뜰 그림이 새로 더한 칸 위에 얹혀 바닥이 검은 구덩이로 보였다 → 새 칸에서는 멀리 보이는 그림(raw)을 도려내 바닥 타일이 맨 위에 보인다
 const R=JSON.parse(h.run(`(()=>{const A=window.__STORYWORLD_STORY_SET_R1740__,o={};for(const id of Object.keys(A.data.zone)){let r=null;try{r=getRoom(id,'STORY');}catch(_){}const t=r?.exploration?.teethR1740||[];if(t.length)o[id]={t,all:A.data.zone[id].decal||[],d:A.decalsOf?.(r)||A.data.zone[id].decal||[]};}return JSON.stringify(o);})()`));
 const over=(d,[x,y])=>d[1]<x+1&&d[3]>x&&d[2]<y+1&&d[4]>y,area=d=>(d[3]-d[1])*(d[4]-d[2]),raw=d=>!!d[5]?.raw;
 ok('새 칸이 있는 지역을 모두 본다('+Object.keys(R).join('·')+')',Object.keys(R).length>=5&&R.kair05);
 for(const[id,q]of Object.entries(R)){const hit=[];for(const d of q.d)if(raw(d))for(const c of q.t)if(over(d,c))hit.push([d[0].split('/').pop(),c]);ok(id+': 새로 더한 칸은 바닥 타일이 맨 위에 보인다('+q.t.length+'칸)',!hit.length,hit.slice(0,3));
  const lost=q.all.filter(raw).reduce((n,d)=>n+q.t.filter(c=>over(d,c)).length,0);ok(id+': 도려낸 넓이가 새 칸 몫뿐이고, 다른 깔개는 그대로다',Math.abs(q.all.filter(raw).reduce((n,d)=>n+area(d),0)-lost-q.d.filter(raw).reduce((n,d)=>n+area(d),0))<.01&&JSON.stringify(q.all.filter(d=>!raw(d)))===JSON.stringify(q.d.filter(d=>!raw(d))),lost);}
 {const A=JSON.parse(h.run(`JSON.stringify((f=>f?[f([['a',0,0,4,4,{raw:1}]],[[1,1]]),f([['a',0,0,4,4,{raw:1,win:[0,0,8,8]}]],[[9,9]]),f([['a',0,0,4,4,{raw:1}]],[])]:null)(window.__STORYWORLD_STORY_SET_R1740__.cutOut))`));
  ok('도려내기: 한 장짜리 그림도 무늬 자리를 지키고, 겹치지 않으면 그대로다',!!A&&A[0].length>1&&A[0].every(d=>String(d[5].win)==='0,0,4,4')&&A[0].reduce((n,d)=>n+area(d),0)===15&&A[1].length===1&&String(A[1][0].slice(1,5))==='0,0,4,4'&&!A[2][0][5].win,A);}
 ok('어느 한 지역이라도 실제로 벽을 폈다',IDS.filter(i=>Q[i].t.length).length>=4,IDS.map(i=>[i,Q[i].t.length]));
 ok('배포 연결: CI 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1740/r1740-teeth-cpu-check.cjs'));
 const f=rows.filter(x=>!x).length;console.log(`R1740 teeth cpu: ${rows.length-f}/${rows.length} passed`);process.exit(f?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
