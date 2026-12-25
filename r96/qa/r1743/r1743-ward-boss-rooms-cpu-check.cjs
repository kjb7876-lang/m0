/* R1743 특별 진행 지역 일곱 곳의 보스방 윤곽(CPU, 진짜 게임을 Node 안에서 켬. 그림·GPU·손맛 검증은 아니다).
   일곱 곳이 18×12 네모 하나를 함께 썼다 → 저마다 다른 윤곽. 진행 코드가 외우는 자리·문·보스방 밖은 한 칸도 바뀌지 않는다. */
const vm=require('vm'),{createHarness}=require('../harness.cjs');let pass=0,fail=0;const ok=(n,p,d)=>{p?pass++:fail++;console.log((p?'ok ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
// 끔 값은 게임 코드가 실리는 순간 읽으므로, 코드가 실리기 전에 저장소에 넣는다
const made=off=>{const cc=vm.createContext;if(off)vm.createContext=s=>{s.localStorage.setItem('storyworld.r1741.boss','{"on":false}');return cc(s);};try{return createHarness({timeoutMs:600000});}finally{vm.createContext=cc;}};
const read=async off=>{const h=made(off);await h.boot();await h.start();
 return JSON.parse(await h.run(`(async()=>{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;const O={},P=__STORYWORLD_STORY_PLANS_R1740__,B=__STORYWORLD_BOSS_ROOMS_R1741__,S=__STORYWORLD_STORY_SET_R1740__,k=(a,b)=>a+':'+b;
  for(const id of ['ep1a08',...P.wardIds]){const r=getRoom(id,'STORY'),L=r.exploration,m=S.rowsOf(r),D=L.worldR74?.doors||[];
   const seen=new Set(),q=[[20.5,12.5]],free=(x,y)=>!blocked(x,y,.3,r),shut=(x0,y0,x1,y1)=>D.some(d=>d.axis==='y'&&Math.min(y0,y1)<d.y&&Math.max(y0,y1)>=d.y&&Math.abs(x0-d.x)<=d.width/2);
   if(free(20.5,12.5)){seen.add(k(20.5,12.5));for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[a,b]of[[.5,0],[-.5,0],[0,.5],[0,-.5]]){const X=x+a,Y=y+b;if(seen.has(k(X,Y))||shut(x,y,X,Y)||!free(X,Y)||!free(x+a/2,y+b/2))continue;seen.add(k(X,Y));q.push([X,Y]);}}}
   O[id]={on:B.on,shaped:L.bossRoomR1741||null,was:L.r1741Was||null,now:B.cells(id)?[...B.cells(id)]:null,cells:L.floorCells.map(c=>c[0]+':'+c[1]),walls:L.walls.filter(w=>w.y>23||w.x>35||w.x<8.5).length,bad:L.walls.filter(w=>![w.x,w.y,w.width,w.depth].every(Number.isFinite)).length,
    ward:L.worldWardR81?[L.worldWardR81.bossBounds,L.worldWardR81.bossAnchor,L.worldWardR81.gatherAnchor,L.worldWardR81.portalNext]:null,doors:D.map(d=>[d.id,d.x,d.y,d.width]),reach:[...seen].filter(c=>{const[x,y]=c.split(':').map(Number);return x>9&&y<20;}),
    rows:(m?.rows||[]).map(p=>[p.r1740,p.gx,p.gy,p.up,p.flip?1:0,+(p.height/41.64).toFixed(2),p.foot.map(f=>f.slice(0,4))])};}
  O.stats=B.inspect();return JSON.stringify(O);})()`));};
(async()=>{const[N,W]=await Promise.all([read(false),read(true)]),ids=Object.keys(N).filter(k=>k!=='ep1a08'&&k!=='stats');ok('일곱 지역',ids.length===7,ids);ok('손질 중 오류가 없다',!N.stats.lastError&&!N.stats.stats.errors,N.stats);
 ok('병원 본편은 한 칸도 바뀌지 않는다',N.ep1a08.cells.join()===W.ep1a08.cells.join()&&!N.ep1a08.shaped);
 for(const id of ids){const n=N[id],w=W[id],C=new Set(n.cells),O=new Set(w.cells),R=new Set(n.now),was=new Set(n.was),P=k=>k.split(':').map(Number),inside=k=>was.has(k)||R.has(k);
  ok(`${id}: 새 윤곽이 들어갔고, 끄면 예전 네모다`,n.shaped===id&&!w.shaped&&!w.was);
  ok(`${id}: 보스방 밖은 한 칸도 바뀌지 않는다`,[...C].every(k=>O.has(k)||inside(k))&&[...O].every(k=>C.has(k)||was.has(k)));
  ok(`${id}: 문·보스 자리·집결 자리·포탈은 그대로`,JSON.stringify([n.ward,n.doors])===JSON.stringify([w.ward,w.doors]));
  ok(`${id}: 가운데 싸움터(12~26 × 8~16)와 문 앞은 모두 바닥`,(()=>{for(let y=8;y<16;y++)for(let x=12;x<26;x++)if(!C.has(x+':'+y))return false;for(let y=16;y<22;y++)for(let x=17;x<23;x++)if(!C.has(x+':'+y))return false;return true;})());
  ok(`${id}: 바뀐 칸이 40칸을 넘는다(네모가 아니다)`,[...R].filter(k=>!was.has(k)).length+[...was].filter(k=>P(k)[0]>8&&!R.has(k)).length>40);
  // 새로 넓힌 자리는 옆방·바깥과 두 칸 넘게 떨어져 있다(얇은 벽 금지)
  const thin=[];for(const k of R){if(was.has(k))continue;const[x,y]=P(k);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let d=1;d<3;d++){const q=(x+a*d)+':'+(y+b*d);if(C.has(q)&&!R.has(q)&&![...Array(d-1)].some((_,i)=>C.has((x+a*(i+1))+':'+(y+b*(i+1)))&&false))if(!R.has((x+a)+':'+(y+b)))thin.push([k,q]);}}
  ok(`${id}: 새 벽은 두 칸보다 얇지 않다`,!thin.length,thin.slice(0,4));ok(`${id}: 지도 가장자리 한 칸은 비운다`,[...R].every(k=>P(k)[1]>=2&&P(k)[0]>=9&&P(k)[0]<34));
  // 가구를 세운 채로 방 구석까지 걸어 닿는다
  const seen=new Set(n.reach.map(c=>c.split(':').map(v=>Math.floor(+v)).join(':'))),lost=[...R].filter(k=>P(k)[0]>9&&P(k)[1]<19&&!seen.has(k)&&!n.rows.some(r=>r[6].some(f=>P(k)[0]+1>r[1]+f[0]-.5&&P(k)[0]<r[1]+f[2]+.5&&P(k)[1]+1>r[2]+f[1]-.5&&P(k)[1]<r[2]+f[3]+.5)));
  ok(`${id}: 방 안 모든 칸에 걸어 닿는다(가구 자리 빼고)`,lost.length===0,lost.slice(0,8));
  const mine=n.rows.filter(r=>r[1]>9&&r[1]<34&&r[2]<20),off=mine.filter(r=>r[3]?!(r[4]?C.has(Math.floor(r[1]+.2)+':'+Math.floor(r[2]))&&!C.has(Math.floor(r[1]-.5)+':'+Math.floor(r[2])):C.has(Math.floor(r[1])+':'+Math.floor(r[2]+.2))&&!C.has(Math.floor(r[1])+':'+Math.floor(r[2]-.5))):r[6].some(f=>[[0,1],[2,1],[0,3],[2,3]].some(([a,b])=>!C.has(Math.floor(r[1]+f[a]*.98)+':'+Math.floor(r[2]+f[b]*.98)))));
  ok(`${id}: 보스방 물건 ${mine.length}개가 바닥 위에, 벽걸이는 벽에 붙어 있다`,mine.length>=2&&!off.length,off);
  const tall=mine.filter(r=>!r[3]&&r[5]>=2.4&&[0,1,2,3].some(d=>!C.has(Math.floor(r[1]+d)+':'+Math.floor(r[2]+d))));ok(`${id}: 키 큰 물건 앞 세 칸이 트여 있다(앞벽에 가리지 않는다)`,!tall.length,tall);
  const box=mine.filter(r=>!r[3]).flatMap(r=>r[6].map(f=>[r[0],r[1]+f[0],r[2]+f[1],r[1]+f[2],r[2]+f[3]])),hit=[];box.forEach((a,i)=>box.forEach((b,j)=>{if(j>i&&a[0]!==b[0]&&a[1]<b[3]-.05&&b[1]<a[3]-.05&&a[2]<b[4]-.05&&b[2]<a[4]-.05)hit.push([a[0],b[0]]);}));ok(`${id}: 물건끼리 겹치지 않는다`,!hit.length,hit);
  ok(`${id}: 벽 값이 모두 수, 보스방 밖 벽 수는 그대로`,!n.bad&&n.walls===w.walls,[n.walls,w.walls]);}
 const like=(a,b)=>{const A=new Set(N[a].now),B=new Set(N[b].now);let i=0;for(const k of A)if(B.has(k))i++;return i/(A.size+B.size-i);},pairs=[];ids.forEach((a,i)=>ids.forEach((b,j)=>{if(j>i)pairs.push([a,b,+like(a,b).toFixed(3)]);}));
 ok('일곱 곳의 윤곽이 서로 다르다(가장 닮은 짝도 겹침 .88 아래)',pairs.every(p=>p[2]<.88),pairs.sort((a,b)=>b[2]-a[2]).slice(0,4));
 console.log('가장 닮은 짝 '+JSON.stringify(pairs.sort((a,b)=>b[2]-a[2])[0]));console.log(`R1743 ward boss rooms cpu: ${pass}/${pass+fail} passed`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
