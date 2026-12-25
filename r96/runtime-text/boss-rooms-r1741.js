/* R1741: 보스방 윤곽을 지역 이야기마다 다르게.
 * 사용자(2026-12-23): "모든맵 … 서사와안맞는 맵 … 맵중복사용등 … 꼼꼼디테일하게 개선해줘".
 * 이야기 지도(R171) 마흔일곱 곳의 보스방은 그림만 다르고 벽선은 같은 네모(20×14)였다. 진행 코드가 외우는 자리는 그대로 두고 벽선만 다시 긋는다.
 *  그대로 두는 것: 보스 구역 문(20,20)·다음 구역 문(5,6)과 그 앞뜰, 보스 자리(16,13) 둘레 싸움터, 보스 탄막이 닿는 틀(x 3~27).
 * 적는 법: 지역: [[x0,y0,x1,y1]…] 바닥 네모(끝 칸은 빼고 셈), 다섯째 값이 0 이면 깎기(기둥·부벽). 가운데 싸움터·문 앞은 늘 바닥이다.
 *  위쪽(y<6)은 x≥12, 왼쪽(x<6)은 y≥13, 아래쪽(y≥20)은 x≤14 에서만 넓힌다 — 두 문의 문설주와 집결실·오른쪽 띠의 벽 두께를 지키는 선.
 * 지도 손질 사슬의 맨 끝(passages-r838 의 extend)에서 보스방 칸만 갈아 끼운다: 앞 손질이 통로를 넓히고 방을 키운 뒤라, 보스방 밖은 한 칸도 달라지지 않는다. 끄기: localStorage['storyworld.r1741.boss']='{"on":false}' → 예전 네모.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
 if(window.__STORYWORLD_BOSS_ROOMS_R1741__)return;
 const REV='R1741-boss-rooms-1',PREF='storyworld.r1741.boss';
 const on=(()=>{try{return JSON.parse(localStorage.getItem(PREF)||'{}')?.on!==false;}catch(_){return true;}})();
 const ROOMS={
  // ---- 8부 ----
  cult01:[[9,6,23,20],[23,7,26,10],[23,12,26,15],[23,17,26,20],[6,13,9,16],[6,17,9,20]],// 잠든 신도들의 신경을 짜는 회당: 양옆으로 늘어선 잠자리 칸
  cult02:[[9,6,21,20],[21,8,25,18],[25,10,27,16],[12,4,16,6]],// 합창실: 지휘자를 보고 둥글게 선 합창단
  cult05:[[6,6,16,20],[6,20,13,23],[16,3,25,17]],// 서로 다른 두 현실의 방이 어긋나게 맞붙었다
  cult06:[[9,6,23,20],[12,2,16,6],[21,2,27,11],[5,13,9,20]],// 목표는 둘이었다: 나란한 두 길
  cult03:[[14,3,20,6],[9,6,24,20],[6,13,27,20]],// 세 층의 자아: 층마다 넓어지는 세 단
  // ---- 7부 ----
  murder03:[[9,6,23,20],[14,2,23,6],[23,10,27,16],[5,15,9,20]],// 옥상을 한 바퀴 도는 고리
  murder04:[[6,6,19,20],[19,6,22,20],[22,12,27,20],[17,3,22,6]],// 낡은 다세대: 거실에 붙은 부엌과 베란다
  murder02:[[6,6,26,17],[6,17,16,20],[6,20,10,24],[23,2,26,6]],// 불탄 호텔: 로비에서 갈라지는 객실 복도
  murder01:[[5,13,10,18],[10,6,22,20],[22,9,27,17],[12,2,20,6]],// 윤하람의 네거리
  // ---- 5부 ----
  kair01:[[9,6,25,20],[12,3,15,6],[16,3,21,6],[22,3,25,6],[25,10,28,17]],// 세 시간의 홀: 세 아치, 가운데가 넓다
  kair04:[[6,6,27,11],[7,11,25,15],[9,15,23,20]],// 층층이 내려앉은 폐허
  kair05:[[6,6,10,20],[10,8,22,18],[22,6,27,20]],// 모래시계
  kair06:[[9,6,23,20],[3,13,9,18],[23,13,27,18]],// 방을 가로지르는 수로
  kair07:[[6,6,26,17],[9,17,24,20],[14,2,21,6]],// 모든 배관이 모이는 용광로 자리
  kair08:[[14,3,17,8],[19,4,22,8],[22,10,27,13],[22,15,26,18],[4,13,10,16],[8,18,12,23]],// 세포체와 신경 가지
  kair09:[[7,6,26,20],[12,4,15,6],[16,4,19,6],[20,4,23,6],[4,13,7,16],[4,17,7,20]],// 벽을 따라 파인 무덤 자리
  kair10:[[13,3,19,6],[10,6,22,20],[7,13,25,18],[4,13,7,18],...[[13,8],[18,8],[9,15],[21,13],[13,17],[18,17]].map(([x,y])=>[x,y,x+1,y+1,0])],// 모래 기둥이 솟는 마름모. 한 칸 돌기둥 여섯(R1300)은 남기고, 왼쪽 하나만 보스 둘레를 비우고 앞 기둥과 겹쳐 보이지 않게 두 칸 비켜 섰다
  // ---- 4부 ----
  last305:[[8,6,21,20],[21,9,27,17],[3,13,8,18],[9,20,14,24]],// 숲을 비우고 친 천막 마당
  last304:[[8,6,24,12],[10,12,27,20],[3,14,10,20],[12,3,16,6]],// 한쪽이 무너진 고성: 어긋난 두 채
  last303:[[7,6,23,20],[23,6,27,11],[3,12,7,17],[9,20,14,24]],// 약초 마을의 뒤엉킨 마당
  last302:[[6,6,27,13],[10,13,27,20],[16,4,25,6]],// 물가를 따라 비스듬히 물러난 마을
  // ---- 3부 ----
  u203:[[12,2,20,6],[10,6,23,20],[8,20,14,24]],// 문 하나를 향해 곧게 뻗은 길
  u206:[[10,6,23,20],[8,9,25,17],[14,3,18,6],[25,11,27,15],[5,13,8,16],[8,20,12,23]],// 빈 기계 몸으로 모이는 네 갈래 케이블
  u205:[[9,6,23,20],[11,3,16,6],[18,3,23,6],[23,8,28,12],[23,14,28,18],[6,13,9,20]],// 감시탑이 들여다보는 감방들
  u204:[[7,6,11,20],[11,3,16,20],[16,6,24,20],[24,12,28,18]],// 문턱마다 물러서는 총구 줄
  u202:[[8,6,24,20],[22,3,27,8],[3,15,8,20],[24,16,27,20]],// 칠수록 두꺼워지는 요새: 모서리마다 능보
  u201:[[6,6,27,10],[9,10,23,16],[5,15,27,20]],// 앞뒤로 나란한 두 행진로
  // ---- 2부 (칠죄 방 가구는 위·왼쪽 벽에 붙어 있어 그 벽은 그대로) ----
  ep1b09:[[9,6,19,20],[19,6,23,17],[23,8,27,14],[16,3,21,6],[5,15,9,20],[7,20,11,23]],// 갈라진 얼음판
  ep1b08:[[6,6,27,11],[6,11,24,18],[24,14,27,17],[6,18,9,22],[11,18,14,24]],// 여섯 뿔 별: 기록 벽 앞에서 동쪽 두 뿔, 남쪽 두 뿔이 뻗는다
  ep1b07:[[6,6,27,11],[6,11,24,20],[16,2,19,6]],// 불탄 식당과 잿더미가 쌓인 뒷문
  ep1b06b:[[6,6,25,20],[12,2,19,6],[25,8,27,14],[3,15,6,20]],// 지붕이 무너진 산장: 벽난로와 헛간(넓이는 예전과 같다)
  ep1b05:[[6,6,28,18],[6,18,25,20],[16,3,21,6],[3,17,6,20]],// 고급 바: 벽 안쪽으로 들어간 작은 무대(극장 의자·소파·조명은 사용자가 정한 자리 그대로)
  ep1b04:[[6,6,27,15],[6,15,23,20],[3,17,6,20],[11,20,14,23]],// 위장처럼 배가 부른 주방, 아래로 빠지는 폐기구
  ep1b03:[[6,6,27,20]],// 줄 하나 어긋나지 않는 집 → 하나뿐인 반듯한 네모
  ep1b02:[[6,6,27,14],[6,14,23,20],[3,18,6,20],[3,20,11,24]],// 쓰레기가 밀려난 구석방
  ep1b01:[[10,6,23,20],[19,2,23,6],[23,8,27,11],[3,17,10,20],[11,20,14,24]],// 검은 바다 위의 인장과 네 잔교
  // ---- 1부 ----
  ep1a11:[[7,6,21,20],[21,6,24,18],[24,8,26,15],[11,9,12,10,0],[11,15,12,16,0],[16,7,17,8,0],[16,18,17,19,0],[20,8,21,9,0],[20,16,21,17,0]],// 둥근 제단부와 기둥 여섯이 선 예배당
  ep1a10:[[6,6,27,12],[9,12,24,20],[3,14,9,18],[20,2,25,6]],// 격리구역의 꺾인 골목
  ep1a09b:[[8,6,24,20],[12,2,22,6],[24,11,27,20]],// 봉인문 앞: 깊은 문턱과 뒤로 넓어지는 홀
  ep1a09:[[9,6,23,20],[12,3,21,6],[23,6,27,11],[3,13,9,16]],// 끌어안는 두 날개
  dist06:[[8,6,23,20],[12,2,18,6],[23,6,27,13],[3,14,8,20],[9,20,14,24]],// 소용돌이: 바람개비로 뻗은 네 귀
  dist05:[[6,6,27,20],[9,20,14,22],[13,6,15,8,0],[18,6,20,8,0],[25,9,27,11,0],[25,14,27,16,0],[6,12,8,14,0],[6,17,8,20,0]],// 벽을 받친 일곱 기둥
  dist04:[[9,6,20,20],[20,6,24,17],[24,9,27,16],[3,14,9,22],[13,3,17,6]],// 시체가 쌓여 밀려난 들판
  dist03:[[7,6,22,20],[20,2,27,10],[22,14,25,20]],// 귀퉁이 탑만 남은 성
  dist02:[[9,6,21,20],[21,4,27,12],[4,13,9,22],[21,15,25,20]],// 물웅덩이마다 갈라진 늪
  dist01:[[9,6,24,20],[12,3,15,6],[20,2,23,6],[24,14,27,18],[4,13,9,17],[10,20,13,24]],// 거미줄이 뻗은 동굴
  dist00:[[8,6,20,20],[20,8,26,17],[3,15,8,20],[16,3,20,6],[5,20,9,23]]// 뿌리가 담을 밀어낸 정원
 };
 // 늘 바닥: 다음 구역 문 앞뜰(1~9 × 6~11)에서 들어오는 목, 가운데 싸움터, 보스 구역 문 앞
 const KEEP=[[9,6,12,11],[10,8,22,18],[16,17,23,20]];
 // R1743: 특별 진행 지역 일곱 곳(병동 틀, 보스방 10~28 × 6~18)도 같은 네모를 함께 썼다. 서쪽 복도(x 9, y 10~14)·보스 문(20,20)·진행 코드가 외우는 가운데(20,12)는 그대로 두고
 //  위(y 2~6)·오른쪽(x 28~33)·아래 양옆(y 18~20)으로만 넓히고 귀퉁이만 깎는다. ep1a08(병원 본편)은 벽·문·지붕을 제 파일이 따로 지으므로 손대지 않는다.
 const WARDS={
  cult04:[[10,6,28,18],[17,2,23,6],[11,3,14,6],[28,6,33,12],[24,18,28,20]],// 뒤집힌 제단의 깊은 뒷벽과, 코어에서 갈라져 나온 신경 가지
  hando03:[[10,6,26,18],[10,8,28,16],[15,2,24,6],[28,6,33,15]],// 돌아온 세 봉인: 세 잎
  hando02:[[10,6,28,18],[11,2,16,6],[23,2,28,6],[10,18,15,20],[25,18,30,20],[28,13,30,18]],// 두 주인: 나란한 두 옹성과 무너진 귀
  hando01:[[10,6,28,16],[10,16,25,18],[11,3,20,6],[22,4,27,6],[28,8,31,14]],// 네모난 성과 둥근 성이 맞붙었다
  kair03:[[12,6,26,18],[10,8,28,16],[13,3,25,6],[28,9,31,15],[24,18,28,20]],// 모래 위의 시계판
  kair02:[[10,6,28,18],[11,3,27,6],[28,12,32,18]],// 오후 볕이 드는 긴 창가와 편지를 쓰는 곁방
  last301:[[10,8,28,18],[12,6,26,8],[12,3,20,6],[28,11,33,20],[24,18,28,20]]// 둥근 망루와 바다 쪽으로 내민 포대
 };
 const CORE={seed:[16,13],c:[16,12],keep:KEEP,vest:(x,y)=>x<9&&y<11/* 다음 구역 문 앞뜰 */,top:6,span:[3,2,27.5,24.5]},WARD={seed:[20,12],c:[20,12],keep:[[9,10,13,14],[12,8,26,16],[17,14,23,20]],vest:x=>x<9/* 서쪽 복도 */,top:1,span:[10,2,33,20]};
 const frame=id=>WARDS[id]?WARD:CORE,maskOf=id=>ROOMS[id]||WARDS[id];
 const cells=id=>{const R=maskOf(id),S=new Set();if(!R)return null;const put=(q,add)=>{for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++)if(add)S.add(x+':'+y);else S.delete(x+':'+y);};
  for(const q of R)if(q[4]!==0)put(q,true);for(const q of frame(id).keep)put(q,true);for(const q of R)if(q[4]===0)put(q,false);return S;};
 const K=(x,y)=>x+':'+y,P=k=>k.split(':').map(Number),stats={shaped:0,errors:0};let lastError=null;
 const solo=()=>(window.__STORYWORLD_COOP_SIM_R62__?.mode?.()||'off')==='off';
 // 두 문을 닫고 보스 자리에서 닿는 칸 = 그 지도의 보스방(앞 손질이 방을 키웠어도 그대로 잡힌다)
 function old(L,C,{seed}=CORE){const D=L.worldR74?.doors||[],shut=(x,a,b)=>D.some(d=>d.axis==='y'&&Math.max(a,b)===d.y&&x>=d.x-d.width/2&&x<d.x+d.width/2),S=new Set([K(...seed)]),q=[[...seed]];
  for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(C.has(k)&&!S.has(k)&&!(b&&shut(x,y,y+b))){S.add(k);q.push([x+a,y+b]);}}}return S;}
 // 바닥 네모: 가로 줄을 같은 폭끼리 세로로 잇는다(이야기 지도의 geometry 와 같은 방식)
 function slabs(C,[X0,Y0,X1,Y1]){const out=[];let open=new Map();for(let y=Y0;y<Y1;y++){const row=new Map();for(let x=X0;x<X1;x++){if(!C.has(K(x,y)))continue;const s=x;while(C.has(K(x,y)))x++;const k=s+':'+x,o=open.get(k);if(o)o.depth++;const r=o||{x:s,y,width:x-s,depth:1};if(!o)out.push(r);row.set(k,r);}open=row;}return out;}
 // 벽: 바뀐 칸에 닿는 벽판에서 필요 없어진 토막을 빼고, 새 가장자리에 그 방의 벽판을 세운다. 가구 판정(높이 .01)과 바뀐 칸에 닿지 않는 벽은 손대지 않는다.
 function rewall(L,C,changed){const has=(x,y)=>C.has(K(x,y)),edge=(h,x,y)=>h?has(x,y-1)!==has(x,y):has(x-1,y)!==has(x,y),touch=(h,x,y)=>changed.has(K(x,y))||changed.has(h?K(x,y-1):K(x-1,y)),done=new Set(),walls=[];let tpl=null,n=0;
  const mk=(src,h,at,a,b)=>{const t=src.analyticBounds12?Math.min(src.width,src.depth):.24;return{...src,id:'r1741-wall:'+(n++),x:h?(a+b)/2:at,y:h?at:(a+b)/2,width:h?b-a:t,depth:h?t:b-a,angle:0,endpoints:h?[[a,at],[b,at]]:[[at,a],[at,b]],analyticBounds12:h?[a,at-t/2,b,at+t/2]:[at-t/2,a,at+t/2,b],r1741:true};};
  const runs=(l,f)=>{for(let i=0;i<l.length;){const a=l[i];let b=a+1;i++;while(l[i]===b){b++;i++;}f(a,b);}};
  for(const w of L.walls||[]){const e=w.endpoints;if(!e||w.sinFurniture||w.mammonFurniture||w.angle||![0,1].every(i=>e[i].every(Number.isInteger))||e[0][0]!==e[1][0]&&e[0][1]!==e[1][1]){walls.push(w);continue;}
   const h=e[0][1]===e[1][1],at=h?e[0][1]:e[0][0],i=h?0:1,a=Math.min(e[0][i],e[1][i]),b=Math.max(e[0][i],e[1][i]),keep=[];let hit=false;
   for(let k=a;k<b;k++){const x=h?k:at,y=h?at:k,t=touch(h,x,y);if(t)hit=true;if(!t||edge(h,x,y)){keep.push(k);done.add((h?'h':'v')+x+':'+y);}}
   if(!hit){walls.push(w);continue;}if(!tpl||tpl.width+tpl.depth<w.width+w.depth)tpl=w;if(keep.length===b-a)walls.push(w);else runs(keep,(p,q)=>walls.push(mk(w,h,at,p,q)));}
  if(!tpl)return null;const need=new Map();for(const k of changed){const[x,y]=P(k);for(const[h,i,j]of[[1,x,y],[1,x,y+1],[0,x,y],[0,x+1,y]]){const id=(h?'h':'v')+i+':'+j;if(done.has(id)||!edge(h,i,j))continue;done.add(id);const g=(h?'h':'v')+(h?j:i);(need.get(g)||need.set(g,[]).get(g)).push(h?i:j);}}
  for(const[g,l]of need)runs(l.sort((a,b)=>a-b),(a,b)=>walls.push(mk(tpl,g[0]==='h',Number(g.slice(1)),a,b)));return walls;}
 // 가장 큰 네모(방 바닥 무늬를 까는 자리). 방의 일부일 뿐이면 plain
 function widest(S,VEST=CORE.vest){let best=null,area=0;const h={};for(let y=1;y<27;y++)for(let x=1;x<35;x++){h[x]=S.has(K(x,y))&&!VEST(x,y)?(h[x]||0)+1:0;let m=h[x];for(let l=x;l>0&&m;l--){m=Math.min(m,h[l]);if(m*(x-l+1)>area){area=m*(x-l+1);best={x0:l,y0:y-m+1,x1:x+1,y1:y+1};}}}return{...best,...(area<S.size*.8?{plain:true}:{})};}
 const memo=new WeakMap();
 // 지도 손질 사슬의 맨 끝에서 부른다. 보스방 칸만 갈아 끼운 새 지도를 돌려준다(보스방 밖의 바닥·벽·문·적 자리는 그대로).
 function shape(id,L){if(!on||!maskOf(id)||!solo()||window.__STORYWORLD_PASSAGES_R838__?.testing||!(L?.storyMapR171&&ROOMS[id]||L?.wardR1740===id&&WARDS[id])||L.samongR103||L.samongR115||L.bossRoomR1741)return L;if(memo.has(L))return memo.get(L);let out=L;
  try{const C=new Set(L.floorCells.map(c=>K(c[0],c[1]))),F=frame(id),VEST=F.vest,was=old(L,C,F),now=cells(id),changed=new Set();for(const k of was){const[x,y]=P(k);if(!VEST(x,y)&&!now.has(k)){C.delete(k);changed.add(k);}}const fresh=[];for(const k of now)if(!C.has(k)){C.add(k);changed.add(k);fresh.push(P(k));}
   const walls=changed.size?rewall(L,C,changed):null;if(walls){const floorCells=[...C].map(P).sort((a,b)=>a[1]-b[1]||a[0]-b[0]),W=L.worldWardR81,solid=(x,y)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(!now.has(K(x+i,y+j)))return false;return true;};
    // 보스가 옮겨 서는 자리는 사방 한 칸이 바닥인 가장 가까운 칸으로
    const stand=p=>{const x0=Math.floor(p.x),y0=Math.floor(p.y);if(solid(x0,y0))return p;let b=null,d0=99;for(let j=-5;j<6;j++)for(let i=-5;i<6;i++){const x=x0+i,y=y0+j,d=Math.hypot(x+.5-p.x,y+.5-p.y);if(d<d0&&solid(x,y)){d0=d;b={x:x+.5,y:y+.5};}}return b||p;};
    const room=l=>l?.map(r=>r.id===0?{...r,plain:undefined,...widest(now,VEST)}:r);
    out={...L,floorCells,floorRects:slabs(C,L.bounds||[0,0,100,104]),walls,bossRoomR1741:id,r1741Was:[...was],teethR1740:[...(L.teethR1740||[]).filter(c=>C.has(K(c[0],c[1]))),...fresh],
     ...(L.r224Rooms&&ROOMS[id]?{r224Rooms:room(L.r224Rooms)}:{}),...(L.r1740Rooms&&ROOMS[id]?{r1740Rooms:room(L.r1740Rooms)}:{}),
     worldR74:{...L.worldR74,wallCount:walls.length,floorCount:floorCells.length},worldWardR81:{...W,...(W.bossPoints?{bossPoints:W.bossPoints.map(stand)}:{})}};
    
    for(const k of['r219Source','r204Source','r838Source','r839Source'])if(L[k])Object.defineProperty(out,k,{value:L[k]});stats.shaped++;}}
  catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,400);out=L;}
  memo.set(L,out);return out;}
 // ---- 물건 자리(story-set-r1740.js 의 rowsOf 가 부른다) ----
 //  뒷벽(위·왼쪽)에 붙어 있던 것은 가장 가까운 새 뒷벽에, 가운데 둔 것은 발밑이 바닥인 가장 가까운 자리에 다시 놓는다. 손으로 정한 자리(SEAT)가 있으면 그것을 쓴다.
 // SEAT = 손으로 정한 자리 {자료 순번: [x, y]}
 const SEAT={
  cult02:{1:[18,6.4]},
  cult05:{1:[13.15,6.4],2:[12.45,6.4],3:[14.55,6.6],5:[9.85,6.36],9:[9.75,15.25],121:[20.4,3.42],122:[6.4,16.6]},
  cult06:{0:[16.05,6.46],1:[8.85,13.46],2:[7.4,13.6],3:[21.4,2.5],4:[22.1,2.5],5:[10.6,6.5],9:[8.25,15.25],138:[22.8,2.5],139:[12.45,2.38],140:[20.6,6.5]},
  cult03:{0:[11.3,6.4],1:[14.5,3.6],2:[15.4,3.6]},
  murder03:{2:[17,2.45],3:[18.5,2.45],4:[10.25,6.14],6:[5.36,15.65]},
  murder04:{45:[13.6,6.25],119:[23,12.55]},
  murder01:{3:[15.85,2.56],4:[22.45,9.26],5:[10.75,6.5],6:[22.4,10.5],7:[22.25,12.75],9:[10.42,12.85],121:[7.6,13.5]},
  kair01:{7:[9.65,6.14],9:[17,3.42],10:[15.5,6.32],61:[22.75,12.25]},
  kair05:{13:[23.2,6.68],24:[6.26,13.85],25:[22.14,7.25],60:[8.9,13.4]},
  kair07:{9:[21.45,6.46],10:[17.2,2.63],11:[15.25,2.48],12:[6.76,12.4],13:[14.24,4.85],173:[21.75,9.25],174:[21.3,10.6],185:[9.35,6.3]},
  kair09:{37:[12.96,5.05],118:[21.75,14.75]},
  kair10:{56:[8.95,13.45],57:[4.8,13.35]},
  last305:{2:[14.2,6.24],3:[17.4,6.6],4:[18.5,6.6],6:[10.25,15.75]},
  last303:{44:[18.75,7.25],45:[20.65,6.4]},
  last302:{44:[22.2,4.55],48:[10.4,13.35],45:[22.25,7.25]},
  u205:{16:[17,6.5],17:[13.25,3.75],18:[18.85,3.3],19:[6.25,13.24],20:[11.75,3.45],21:[10.2,6.45]},
  u204:{12:[24.4,12.3],13:[17.1,6.4],14:[18.5,6.4],15:[10.1,6.6],16:[19.8,6.4],17:[11.25,3.3],19:[7.32,12.1],20:[7.5,15.85]},
  ep1b05:{71:[17.2,3.4]},
  ep1b01:{29:[13.45,6.46]},
  cult04:{52:[10.85,7.18],53:[9.85,10.4],54:[15.4,7.28],55:[25.4,6.46]},
  hando03:{85:[19.53,14.03],92:[15.6,2.5]},
  hando02:{96:[18.53,14.03],102:[16.4,6.24]},
  hando01:{93:[10.85,6.23],94:[16.1,3.4],95:[12.35,3.58],96:[14.4,3.36],97:[20.9,6.5]},
  kair03:{53:[14.3,3.96],54:[16.9,3.78],61:[26.25,8.86]},
  kair02:{13:[23.6,10.6]},
  last301:{0:[15.5,8.1],2:[15.75,15.25],3:[25.75,15.25],82:[14.45,3.28],83:[12.28,7.45]},
  murder02:{3:[18.9,6.5],4:[15.45,6.52]},
  kair04:{18:[20.75,7.25],21:[9.4,15.25]},
  last304:{23:[19.45,6.36],24:[16.25,6.75],25:[20.75,9.75],69:[22.25,15.75]},
  u202:{16:[18.45,6.24],17:[22.85,3.24],20:[8.24,11.45]},
  ep1b06b:{24:[6.75,15.75],45:[22.75,7.75],46:[22.65,6.24]},
  ep1a09b:{139:[22.75,12.25]},
  dist04:{74:[3.3,16],75:[8.25,15.75]},
  dist02:{20:[7.25,15.75],21:[9.25,15.75]},
  dist01:{55:[19.32,6.4],56:[15.25,6.75]},
  dist00:{13:[14.45,6.38],41:[8.27,12.5],79:[8.25,15.75]},
  u201:{19:[10.65,6.66],22:[9.4,11.05]}
 };
 // EXTRA = 새로 생긴 벽감·칸에 그 지역 그림으로 놓는 이야기 물건 [그림, x, y, 놓기 설정]
 const EXTRA={
  cult01:[['cult01/p_loom',11.65,6.34],['cult01/p_sleeper',10.14,12.85,{flip:1,l:.6}],['cult01/p_sleeper',10.14,11.05,{flip:1,dark:1}],['cult01/p_egorack',6.99,13.33]],
  cult02:[['cult02/p_tank',22,8.7],['cult02/p_names',11.85,6.3],['cult02/p_names',9.32,15,{flip:1}]],
  cult05:[['cult05/h_bed',17.3,4.18],['cult05/h_iv',18.3,3.28],['cult05/h_window',20.6,3.1,{up:42.5}]],
  cult06:[['cult06/p_opsboard',18.5,6.34]],
  cult03:[['cult03/p_triad',17,4.03],['cult03/p_tiers',6.35,14.09,{flip:1}]],
  murder03:[['murder03/r_tank',14.9,2.8],['murder03/r_vent',13.85,6.4]],
  murder04:[['murder04/v_sink',18,3.42]],
  murder02:[['murder02/n_sign',23.14,4,{flip:1,up:47.9}],['murder02/n_sofa',6.54,14.4,{flip:1}],['murder02/n_debris',6.64,12.05,{flip:1}]],
  murder01:[['murder01/w_vend',12.9,2.46],['murder01/w_lamp',13.9,2.23]],
  kair01:[['kair01/k_banner',18.45,3.14,{up:13}]],
  kair04:[['kair04/y_kneel',18.85,6.46],['kair04/y_kneel',15.45,6.46]],
  kair05:[['kair05/t_glass',6.66,11.85,{flip:1}]],
  kair06:[['kair06/y_lamp',4.4,13.32],['kair06/n_ctrl',16.65,6.26]],
  kair08:[['kair08/n_node',8.05,13.26],['kair08/n_ctrl',10.26,12.85,{flip:1}],['kair08/n_node',10.26,11.85,{flip:1}]],
  kair10:[['kair10/c_obel',13.9,3.54],['kair10/c_altar',15.3,3.7],['kair10/c_obel',12.85,6.52]],
  last305:[['last305/o_tent',22.25,10.06],['last305/o_log',4.9,13.36],['last305/o_fire',6.7,13.5]],
  last304:[['last304/l_col',11.85,6.44],['last304/l_mark',4.5,14.38]],
  last303:[['last303/i_cab',22.45,6.34],['last303/i_pot',4.2,12.42]],
  last302:[['last302/j_skiff',18,4.54],['last302/j_maru',13,6.54]],
  u203:[['u203/x_mem',13.35,2.34],['u203/x_memb',14.95,2.34],['u203/x_memc',11.85,6.32],['u203/x_loop',10.38,15.4,{flip:1}]],
  u206:[['u206/x_core',14.6,3.7],['u206/x_parts',19.3,6.34],['u206/x_pod',8.48,12.85,{flip:1}],['u206/x_parts',5.97,13.33]],
  u205:[['u205/x_bed',7.9,13.58]],
  u204:[['u204/x_turret',12.7,3.58]],
  u202:[['u202/x_shield',10.25,6.3],['u202/x_shield',7.85,15.3],['u202/x_jack',23.47,3.45]],
  u201:[['u201/x_boots',6.9,15.42]],
  ep1b09:[['ep1b09/d_legs',12.6,6.8],['ep1b09/d_hotel',17.1,3.5],['ep1b09/d_beacon',15.85,6.3],['ep1b09/d_church',5.38,17.2,{flip:1}]],
  ep1b08:[['ep1b08/a_sig',19.85,6.4],['ep1b08/a_sig',17.25,6.4],['ep1b08/a_sig',6.4,13.85,{flip:1}],['ep1b08/a_sig',6.4,11.05,{flip:1}]],
  ep1b07:[['ep1b07/a_mop',15.85,6.4]],
  ep1b06b:[['ep1b06b/mc_wood',13.2,2.36],['ep1b06b/mc_stove',14.8,2.44],['ep1b06b/mc_sled',4.2,15.34]],
  ep1b04:[['ep1b04/d_bin',6.42,15.85,{flip:1}]],
  ep1b02:[['ep1b02/d_heap',6.64,17.85,{flip:1}],['ep1b02/d_mail',4.3,18.44]],
  ep1b01:[['ep1b01/d_buoy',14.65,6.34],['ep1b01/d_buoy',10.34,11.65,{flip:1}],['ep1b01/d_buoy',10.34,15.65,{flip:1}]],
  ep1a11:[['ep1a11/va_win',13.5,6.1,{up:24}],['ep1a11/va_win',19.85,6.14,{up:24}],['ep1a11/va_halo',21.6,6.48],['ep1a11/va_pew',7.4,14.6,{flip:1}],['ep1a11/va_pew',7.38,11.85,{flip:1}]],
  ep1a10:[['ep1a10/vb_booth',21.2,2.52],['ep1a10/vb_lamp',16,6.28],['ep1a10/vb_cart',9.46,13.85,{flip:1}]],
  ep1a09b:[['ep1a09b/vc_col',13.6,2.44],['ep1a09b/vc_col',17.45,2.42]],
  ep1a09:[['ep1a09/vd_screen',13.7,3.32],['ep1a09/vd_font',16.2,3.44],['ep1a09/vd_cab',22.65,6.32],['ep1a09/vd_cart',9.38,12.85,{flip:1}]],
  dist06:[['dist06/vf_mem',13.5,2.42],['dist06/vf_sword',19.85,6.56],['dist06/vf_rock',3.56,15.65,{flip:1}],['dist06/vf_arms',8.46,13.85,{flip:1}]],
  dist05:[['dist05/vg_braz',15.9,6.38],['dist05/vg_horn',10.25,6.42],['dist05/vg_braz',6.38,14.9,{flip:1}]],
  dist04:[['dist04/vh_flag',14,3.28],['dist04/vh_sword',13.3,3.36],['dist04/vh_armor',20.65,6.46]],
  dist03:[['dist03/vi_win',22.4,2.42],['dist03/vi_lamp',20.85,2.26],['dist03/vi_beam',12.8,6.48]],
  dist02:[['dist02/vj_tree',22.4,4.68],['dist02/vj_arms',4.42,14.6,{flip:1}]],
  dist01:[['dist01/vk_cocoon',10.25,6.42],['dist01/vk_web',17.25,6.22],['dist01/vk_cocoon',9.42,12.85,{flip:1}]],
  dist00:[['dist00/vl_saint',15.85,6.48],['dist00/vl_bench',3.36,17.4,{flip:1}]],
  // 병동 틀 일곱 곳(성의 서쪽 물건은 v_, 동쪽 물건은 k_ — 그 지역이 이미 나눠 쓰는 두 세계)
  cult04:[['cult04/p_altarflip',18.3,2.7],['cult04/p_nervespire',16.85,6.4],['cult04/p_chart',23.6,6.4]],
  hando03:[['hando03/k_byeong',18.5,2.3],['hando03/k_altar',18.5,3.15],['hando03/k_lant',16.65,2.24],['hando03/c_winw',16.65,2.14,{up:-5.8}],['hando03/v_tap',29.2,6.14,{up:-2.1}],['hando03/k_tal',27.25,8.14,{up:-2.1}]],
  hando02:[['hando02/v_rack',10.85,6.26],['hando02/v_tap',12.25,2.14,{up:-2.1}],['hando02/k_spear',22.85,6.26],['hando02/k_tal',25.05,2.14,{up:-2.1}],['hando02/k_lant',23.85,2.24],['hando02/c_seal',17.7,6.4],['hando02/c_ped',19.5,6.72],['hando02/c_seal',21.3,6.4]],
  hando01:[['hando01/k_byeong',23.4,4.3],['hando01/k_altar',23.4,5.15],['hando01/k_lant',21.85,6.24],['hando01/k_jar',9.85,10.48]],
  kair03:[['kair03/q_hand',11.85,8.28],['kair03/q_lamp',19.2,3.36],['kair03/q_lamp',21.85,3.26],['kair03/q_record',20.85,3.36,{dark:1}]],
  kair02:[['kair02/v_window',12.9,3.14],['kair02/v_plant',14.6,3.35],['kair02/v_window',16.3,3.14],['kair02/v_bench',18,3.42],['kair02/v_window',19.7,3.14],['kair02/v_clock',21.4,3.32],['kair02/v_window',23.1,3.14],['kair02/v_plant',28.05,12.3],['kair02/v_lamp',10.85,6.24]],
  last301:[['last301/b_banner',12.6,3.34],['last301/b_banner',16.4,3.34],['last301/b_merlon',28.45,11.42],['last301/b_sword',13.45,3.28]]
 };
 // 방 전체에 까는 바닥 그림이 예전 네모에 맞춰져 있던 곳: drop 에 걸리는 판(왼쪽 위 모서리)을 빼고 add 를 깐다
 const FLOOR={
  cult05:{drop:[[6.15,6.15]],add:[['assets/r1740/decal/p8-wood.webp',5,3,27,24,{z:1,a:.97,grid:4.45}]]},
  murder01:{drop:[[9,6],[6,11],[7.8,12.65]],
   add:[[9,6,12,7.6],[20,6,22,7.6],[5,13,10,18],[22,15.4,27,17],[12,2,13.2,6],[18.8,2,20,6]].map(q=>['assets/r1740/decal/p7-walk.webp',...q,{z:1,a:1,rep:[(q[2]-q[0])/4.5,(q[3]-q[1])/4.5]}]),
   line:[[12172472,.15,.85,[9,7.6,12,7.6]],[12172472,.15,.85,[20,7.6,22,7.6]],[12172472,.15,.85,[10,13,10,18]],[12172472,.15,.85,[22,15.4,27,15.4]],[12172472,.15,.85,[13.2,2,13.2,6]],[12172472,.15,.85,[18.8,2,18.8,6]]]}};
 // 벽을 따라 두르던 양탄자 테: [색, 폭, 짙기, 벽에서 떨어진 칸]
 const RIM={murder02:[[2887440,.62,.72,.46],[11041350,.085,.62,.92],[9062964,.085,.55,1.16]]};
 const far=(x,y,q)=>Math.hypot(Math.max(q[0]-x,0,x-q[2]),Math.max(q[1]-y,0,y-q[3])),lap=(a,b,g=0)=>a[0]<b[2]+g&&b[0]<a[2]+g&&a[1]<b[3]+g&&b[1]<a[3]+g;
 // 바닥 칸 둘레를 안쪽으로 d 칸 들여 두른 선(벽감까지 따라 돈다). 다음 문 앞뜰로 이어지는 곳은 비운다
 function rim(S,d){const E=new Map(),on=(x,y)=>S.has(K(x,y)),add=(a,b)=>{const k=a.join();(E.get(k)||E.set(k,[]).get(k)).push(b);},out=[];
  for(const k of S){const[x,y]=P(k);if(!on(x,y-1))add([x,y],[x+1,y]);if(!on(x+1,y))add([x+1,y],[x+1,y+1]);if(!on(x,y+1))add([x+1,y+1],[x,y+1]);if(!on(x-1,y))add([x,y+1],[x,y]);}
  while(E.size){const k0=E.keys().next().value,V=[];let k=k0,a=k0.split(',').map(Number),u=null;do{const l=E.get(k),b=l.pop();if(!l.length)E.delete(k);const e=[b[0]-a[0],b[1]-a[1]];if(!u||u[0]!==e[0]||u[1]!==e[1])V.push([a,e]);u=e;a=b;k=b.join();}while(k!==k0&&E.get(k));
   if(V.length>1&&V[0][1].join()===V[V.length-1][1].join())V.shift();const n=V.length,Q=V.map(([p,e],i)=>{const f=V[(i+n-1)%n][1];return[p[0]-(e[1]+f[1])*d,p[1]+(e[0]+f[0])*d];});for(let i=0;i<n;i++)out.push([...Q[i],...Q[(i+1)%n]]);}return out;}
 // 꾸밈 자료에서 보스방 바닥 그림을 새 윤곽에 맞춘다: 벽 물건의 불빛은 물건을 따라 옮기고, 네모에 맞춘 판·선은 새로 깐다. 원래 자료는 고치지 않는다.
 // 성벽(last301)의 바다 그림은 새 윤곽을 비켜 깔려 있다 → 껐을 때는 벽감 자리에도 바다를 채운다
 const SEA=[[12,3,20,6],[28,11,33,20],[24,18,28,20]].map(q=>['assets/r1740/storm/p4-sea.webp',...q,{z:0,a:1,grid:18,raw:1}]);
 const BEND={cult01:21,cult02:14,cult03:14};
 function dress(L,z,moves){const id=L?.bossRoomR1741;if(!id)return L?.wardR1740==='last301'&&!on?{...z,decal:(z.decal||[]).concat(SEA)}:z;const F=FLOOR[id],R=RIM[id],now=cells(id);
  const decal=(z.decal||[]).filter(d=>!F?.drop.some(q=>q[0]===d[1]&&q[1]===d[2])).map(d=>{const glow=/white-glow/.test(d[0]);if(!glow&&(d[3]-d[1]>4.6||d[4]-d[2]>4.6||d[5]?.raw))return d;/* 물건 밑에 깔린 작은 바닥 그림(모래·얼룩)도 물건을 따라간다 */const x=(d[1]+d[3])/2,y=(d[2]+d[4])/2,m=moves.filter(m=>Math.hypot(m[0]-x,m[1]-y)<(glow?1.7:.8)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))[0];return m?[d[0],d[1]+m[2],d[2]+m[3],d[3]+m[2],d[4]+m[3],glow?{...d[5],moved:1}:d[5]]:d;}).concat(F?.add||[]);
  // 옮긴 불빛이 다른 불빛과 겹치면(2.4칸 안) 바닥이 하얗게 타지 않게 옅게
  const lit=decal.filter(d=>/white-glow/.test(d[0])),mid=d=>[(d[1]+d[3])/2,(d[2]+d[4])/2];for(const d of lit.filter(d=>d[5]?.moved)){const[x,y]=mid(d);if(lit.some(q=>q!==d&&Math.hypot(mid(q)[0]-x,mid(q)[1]-y)<2.4))d[5].a=+((d[5].a??1)*.6).toFixed(3);delete d[5].moved;}
  // 문 앞뜰 모서리(9,11) 뒤로 숨어 두 토막으로 보이던 신경선은 한 칸 오른쪽으로 돌려 지나가게 한다
  const bent=(z.line||[]).map((l,i)=>i===BEND[id]?[...l.slice(0,3),l[3].map((v,j,q)=>j%2?v:+(v+Math.max(0,Math.min(1,(17-q[j+1])/3))).toFixed(2)),...l.slice(4)]:l),line=bent.concat(F?.line||[],(R||[]).flatMap(([c,w,a,d])=>rim(now,d).map(q=>[c,w,a,q])));return{...z,decal,line};}
 function seats(L,rows){const id=L?.bossRoomR1741,moves=[];if(!id||!L.r1741Was)return moves;const F=frame(id),VEST=F.vest,was=new Set(L.r1741Was);const now=cells(id),has=(x,y)=>now.has(K(Math.floor(x),Math.floor(y))),had=(x,y)=>was.has(K(Math.floor(x),Math.floor(y))),floor=(x,y)=>has(x,y)||VEST(Math.floor(x),Math.floor(y))&&x>=1&&y>=F.top;
  const mine=rows.filter(p=>{if(p.fixed)return true;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const x=Math.floor(p.gx+i),y=Math.floor(p.gy+j);if(was.has(K(x,y))&&!VEST(x,y))return true;}return false;}),doors=L.worldR74?.doors||[];
  const feet=(p,x,y)=>p.foot.length?[Math.min(...p.foot.map(f=>f[0]))+x,Math.min(...p.foot.map(f=>f[1]))+y,Math.max(...p.foot.map(f=>f[2]))+x,Math.max(...p.foot.map(f=>f[3]))+y]:[x-.3,y-.3,x+.3,y+.3];
  // 뒷벽 줄: 위쪽 벽(N)은 바닥 칸의 윗변, 왼쪽 벽(W)은 왼변
  const runs={N:[],W:[]};{const g={N:new Map(),W:new Map()};for(const k of now){const[x,y]=P(k);if(!floor(x,y-1))(g.N.get(y)||g.N.set(y,[]).get(y)).push(x);if(!floor(x-1,y))(g.W.get(x)||g.W.set(x,[]).get(x)).push(y);}
   for(const d of['N','W'])for(const[at,l]of g[d]){l.sort((a,b)=>a-b);for(let i=0;i<l.length;){const a=l[i];let b=a+1;i++;while(l[i]===b){b++;i++;}runs[d].push([at,a,b]);}}}
  const at0=new Map(mine.map(p=>[p,[p.gx,p.gy]])),put=[],hung=[],same=(p,x,y)=>Math.abs(p.gx-x)<.01&&Math.abs(p.gy-y)<.01,set=(p,x,y)=>{if(!same(p,x,y)){p.bx+=x-p.gx;p.by+=y-p.gy;p.gx=p.x=+x.toFixed(2);p.gy=p.y=+y.toFixed(2);p.parts=null;}};
  // 발밑 네모가 모두 바닥이고, 문·보스 둘레와 먼저 놓은 물건을 비켜 가는가
  const free=(q,p,wall)=>{for(let y=q[1]+.05;;y=Math.min(y+.3,q[3]-.05)){for(let x=q[0]+.05;;x=Math.min(x+.3,q[2]-.05)){if(!has(x,y))return false;if(x>=q[2]-.05)break;}if(y>=q[3]-.05)break;}
   if(p.src?.[8]||p.foot.length){if(doors.some(d=>far(d.x,d.y,q)<4.05)||far(...F.c,q)<4.6)return false;}return!put.some(o=>lap(q,o,wall?.05:.25));};
  // 벽에 가리는 몫(0~1): 카메라 쪽(x+d, y+d)으로 처음 만나는 벽이 물건을 얼마나 덮는가. 벽 높이 2.8칸, 비스듬히 한 칸 앞설 때마다 .83칸씩 낮게 덮는다
  //  키 2.4칸이 넘는 것은 발밑에서 카메라 쪽으로 세 칸이 바닥이어야 한다(윗동만 솟아 보이는 자리는 크게 깎는다)
  const veil=(p,q)=>{let n=0;const L=p.up?(p.flip?[[q[0]+.1,q[1]],[q[0]+.1,(q[1]+q[3])/2],[q[0]+.1,q[3]]]:[[q[0],q[1]+.1],[(q[0]+q[2])/2,q[1]+.1],[q[2],q[1]+.1]]):[[q[0]+.05,q[3]-.05],[q[2]-.05,q[3]-.05],[q[2]-.05,q[1]+.05]],x0=(q[0]+q[2])/2,y0=(q[1]+q[3])/2;
   for(const[x,y]of L){let d=.1;while(d<3.4&&floor(x+d,y+d))d+=.1;n+=Math.min(1,Math.max(0,2.8-.83*d-p.up/41.64)/(p.height/41.64));}return n/L.length+(!p.up&&p.height>=2.4*41.64&&[0,1,2,3].some(d=>!floor(x0+d,y0+d))?2:0);};
  const side=p=>{if(p.up)return p.flip?'W':'N';const q=feet(p,p.gx,p.gy),x=(q[0]+q[2])/2,y=(q[1]+q[3])/2;let n=9,w=9;for(let d=0;d<=.9;d+=.05){if(n===9&&!had(x,q[1]-d))n=d;if(w===9&&!had(q[0]-d,y))w=d;}return n<9&&n<=w?'N':w<9?'W':null;};
  const oldAt=(p,d)=>{const q=p.up?[p.gx-.3,p.gy,p.gx+.3,p.gy+.3]:feet(p,p.gx,p.gy);let v=Math.floor(d==='N'?q[1]+.3:q[0]+.3);for(let i=0;i<4;i++){if(d==='N'?had((q[0]+q[2])/2,v-1):had(v-1,(q[1]+q[3])/2))v--;else break;}return v;};
  const spots=(p,d)=>{const N=d==='N',q0=feet(p,0,0),half=p.up?(p.left+p.right)/68*.8:0,gap=(N?p.gy:p.gx)-oldAt(p,d),out=[];
   for(const[at,a,b]of runs[d]){const lo=p.up?half:-(N?q0[0]:q0[1])+.08,hi=p.up?half:(N?q0[2]:q0[3])+.08,c=N?p.gx:p.gy;if(b-a<lo+hi)continue;for(let t=a+lo;;t=Math.min(t+.25,b-hi)){for(const u of c>a+lo&&c<b-hi&&Math.abs(c-t)<.25?[t,c]:[t]){const x=N?u:at+gap,y=N?at+gap:u;out.push([x,y,Math.abs(x-p.gx)+Math.abs(y-p.gy)*1]);}if(t>=b-hi)break;}}return out;};
  const order=mine.map(p=>[p,side(p)]).sort((a,b)=>(b[0].up?1:0)-(a[0].up?1:0)||(b[1]?1:0)-(a[1]?1:0)||(b[0].left+b[0].right)-(a[0].left+a[0].right)),given=SEAT[id]||{},name=p=>p.id.split(':').pop();
  for(const[p]of order){const g=p.fixed?[p.gx,p.gy]:given[name(p)];if(g){set(p,g[0],g[1]);if(p.up)hung.push([p,p.flip?'W':'N']);else if(p.foot.length)put.push(feet(p,p.gx,p.gy));}}
  for(const[p,d]of order){if(p.fixed||given[name(p)])continue;let best=null;
   if(p.up){const h=(p.left+p.right)/68;for(const[x,y,c]of spots(p,d)){let k=c+4*veil(p,d==='N'?[x-h,y,x+h,y]:[x,y-h,x,y+h]);for(const[o,e]of hung)if(e===d&&Math.abs(d==='N'?o.gy-y:o.gx-x)<.6&&Math.abs(d==='N'?o.gx-x:o.gy-y)<h+(o.left+o.right)/68)k+=6;if(!best||k<best[2])best=[x,y,k];}if(best)set(p,best[0],best[1]);hung.push([p,d]);continue;}
   const here=feet(p,p.gx,p.gy);
   if(d)for(const[x,y,c]of spots(p,d)){const q=feet(p,x,y);if(!free(q,p,true))continue;const k=c+4*veil(p,q);if(!best||k<best[2])best=[x,y,k];}
   else if(!p.foot.length?has(p.gx,p.gy):free(here,p))best=[p.gx,p.gy,0];
   if(!best)for(let y=F.span[1];y<F.span[3];y+=.25)for(let x=F.span[0];x<F.span[2];x+=.25){const c=Math.hypot(x-p.gx,y-p.gy);if(best&&c>=best[2])continue;const q=feet(p,x,y);if(!free(q,p))continue;const k=c+4*veil(p,q);if(!best||k<best[2])best=[x,y,k];}
   if(best)set(p,best[0],best[1]);if(p.foot.length)put.push(feet(p,p.gx,p.gy));}
  for(const[p,[x,y]]of at0)moves.push([x,y,p.gx-x,p.gy-y]);return moves;}
 window.__STORYWORLD_PASSAGES_R838__?.extend?.(shape);
 // 예전 저장: 영웅이 이제 벽이 된 칸에 서 있으면 엔진 복원이 어느 자리였든 보스방 아래 문 곁(15,19)으로 옮긴다 → 복원이 끝난 바로 뒤 서 있던 곳에서 가장 가까운 트인 칸에 세운다(R838 과 같은 약속). 저장 객체는 고치지 않는다.
 function nudge(raw,L){const id=raw?.zone,p=raw?.player;if(!on||raw?.layer!=='STORY'||!maskOf(id)||!p||!Number.isFinite(p.x+p.y)||!solo())return null;L=L||window.__STORYWORLD_EXPLORATION__?.layout?.(id,'STORY');if(!L?.r1741Was)return null;
  const now=new Set(L.floorCells.map(c=>K(c[0]??c.x,c[1]??c.y))),was=new Set(L.r1741Was),R=.3;if(![[0,0],[R,0],[-R,0],[0,R],[0,-R]].some(([a,b])=>{const k=K(Math.floor(p.x+a),Math.floor(p.y+b));return was.has(k)&&!now.has(k);}))return null;
  let best=null;const cx=Math.floor(p.x),cy=Math.floor(p.y);for(let j=-9;j<10;j++)for(let i=-9;i<10;i++){const x=cx+i,y=cy+j,d=Math.hypot(x+.5-p.x,y+.5-p.y);if(best&&d>=best[0])continue;let ok=true;for(let b=-1;b<2&&ok;b++)for(let a=-1;a<2&&ok;a++)ok=now.has(K(x+a,y+b));if(ok)best=[d,x+.5,y+.5];}
  return best?{zone:id,x:best[1],y:best[2]}:null;}
 if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(raw,...a){let to=null;try{to=nudge(raw);}catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,400);}const out=await base.call(this,raw,...a);
  try{if(to&&out!==false&&typeof player!=='undefined'&&player&&zone===to.zone&&room?.exploration?.bossRoomR1741){let q=to;/* 그 자리에 가구가 있으면 둘레의 빈 자리로 */if(blocked(q.x,q.y,.3,room)){q=null;for(let r=.5;r<4&&!q;r+=.5)for(let k=0;k<12&&!q;k++){const x=to.x+Math.cos(k*Math.PI/6)*r,y=to.y+Math.sin(k*Math.PI/6)*r;if(!blocked(x,y,.3,room))q={x,y};}}
   if(q){player.x=q.x;player.y=q.y;cam={x:q.x,y:q.y};route=[];command=null;target=null;stats.nudged=(stats.nudged||0)+1;}}}catch(e){stats.errors++;lastError=String(e?.stack||e).slice(0,400);}return out;};}
 window.__STORYWORLD_BOSS_ROOMS_R1741__=Object.freeze({revision:REV,ROOMS,WARDS,KEEP,SEAT,EXTRA,on,cells,shape,seats,dress,rim,nudge,inspect:()=>({revision:REV,on,stats:{...stats},lastError})});
})();
