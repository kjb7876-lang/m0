/* R1742 닫힌 보스 문을 돌아 들어가는 옆길이 없다(CPU, 진짜 게임을 Node 안에서 켬. 그림·GPU·손맛 검증은 아니다).
   특별 진행 지역 일곱 곳(교주의 사몽, 한도의 성 셋, 카이로 둘, 타락천사의 성)은 병원 본편과 같은 틀을 쓴다. 병원은 서쪽 복도 아래가 막혀 있어 보스 문으로만 들어가는데,
   지형을 새로 깔면서(R1740) 그 벽이 빠져 아래 복도 → 서쪽 복도 → 보스방으로 문을 열지 않고 걸어 들어갈 수 있었다. */
const{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
(async()=>{const h=createHarness({timeoutMs:600000});await h.boot();await h.start();
 const o=JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const O={},P=__STORYWORLD_STORY_PLANS_R1740__;
  for(const id of ['ep1a08',...P.wardIds]){const r=getRoom(id,'STORY'),L=r.exploration,D=L.worldR74?.doors||[],k=(a,b)=>a+':'+b,C=new Set(L.floorCells.map(c=>k(c[0],c[1]))),B=L.walls.map(w=>w.analyticBounds12||[w.x-w.width/2,w.y-w.depth/2,w.x+w.width/2,w.y+w.depth/2]);
   // 바닥 칸과 벽판으로 재는 부딪힘(엔진 explorationBlocked 와 같은 뜻)
   const hit=(x,y,r=.3)=>[[-r,-r],[r,-r],[-r,r],[r,r]].some(([a,b])=>!C.has(k(Math.floor(x+a),Math.floor(y+b))))||B.some(b=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r);
   // 닫힌 문은 막힌 것으로, 연 문은 지나가는 것으로 보고 반 칸씩 걷는다(몸 반지름 .3)
   const flood=(from,open)=>{const cut=(x0,y0,x1,y1)=>D.some(d=>d.axis==='y'&&!open.includes(d.id)&&Math.min(y0,y1)<d.y&&Math.max(y0,y1)>=d.y&&Math.abs(x0-d.x)<=d.width/2);
     const s=new Set([k(...from)]),q=[from];for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[a,b]of[[.5,0],[-.5,0],[0,.5],[0,-.5]]){const X=x+a,Y=y+b;if(Y>112||s.has(k(X,Y))||cut(x,y,X,Y)||hit(X,Y)||hit(x+a/2,y+b/2))continue;s.add(k(X,Y));q.push([X,Y]);}}return s;};
   const boss=L.bossDoorId||'door-0',all=D.map(d=>d.id),shut=flood([20.5,36.5],all.filter(i=>i!==boss)),open=flood([20.5,36.5],all),near=[];for(const c of shut){const[x,y]=c.split(':').map(Number);if(x>1&&x<9&&y>6&&y<22||x>10&&x<28&&y>6&&y<18)near.push(c);}
   const e=L.entry||{};O[id]={boss,shutBoss:shut.has('20.5:12.5'),shutHall:shut.has('4.5:15.5'),leak:near.length,openBoss:open.has('20.5:12.5'),openHall:open.has('4.5:15.5'),next:open.has('4.5:3.5'),lower:shut.has('4.5:25.5'),start:open.has(k(Math.floor(e.x)+.5,Math.floor(e.y)+.5)),
    floor:L.floorCells.length,odd:L.walls.filter(w=>![w.x,w.y,w.width,w.depth].every(Number.isFinite)).length};}
  return JSON.stringify(O);})()`));
 ok('일곱 지역과 병원 본편을 모두 읽었다',Object.keys(o).length===8,Object.keys(o));
 for(const[id,q]of Object.entries(o)){
  ok(`${id}: 보스 문을 닫으면 준비실에서 보스방에 못 들어간다`,!q.shutBoss,q);ok(`${id}: 보스 문을 닫으면 서쪽 복도에도 못 들어간다`,!q.shutHall,q);
  if(id!=='ep1a08'){/* 병원 본편은 문 자체가 벽판이라(제 문 처리기가 연다) 연 상태는 제 검사가 본다 */ok(`${id}: 막힌 자리에 들어설 틈이 남지 않는다`,!q.leak,q);
  ok(`${id}: 문을 열면 보스방·서쪽 복도·다음 구역 앞까지 걸어간다`,q.openBoss&&q.openHall&&q.next,q);}ok(`${id}: 아래 복도 서쪽 끝은 그대로 걸어 다닌다`,q.lower,q);ok(`${id}: 지도 입구에서도 이어진다`,q.start,q);ok(`${id}: 벽 값이 모두 수`,!q.odd,q.odd);}
 console.log(`R1742 ward gate cpu: ${pass}/${pass+fail} passed`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
