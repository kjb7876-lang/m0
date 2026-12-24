// R1740 특별 진행 지역 검사: 병동 미로 하나를 함께 쓰던 일곱 지역이 저마다 다른 장소이고, 성문·봉인·보스 문·다음 문까지의 진행이 그대로인가(빌드한 게임을 CPU 하네스로 — 브라우저·GPU 아님).
'use strict';
const path=require('path'),fs=require('fs');const R=path.resolve(__dirname,'..','..');
const IDS=['last301','kair02','kair03','hando01','hando02','hando03','cult04'],CASTLE=['hando01','hando02','hando03'];
let bad=0,n=0;const ok=(m,c,x)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c&&!process.argv.includes('-v')?'':x===undefined?'':JSON.stringify(x).slice(0,700));};
const K=(x,y)=>x+':'+y;
(async()=>{const{createHarness}=require(path.join(R,'qa','harness.cjs'));
 const boot=async off=>{const h=createHarness({timeoutMs:300000,...(off?{storage:{'storyworld.r1740.plans':'{"on":false}'}}:{})});await h.boot();return h;};
 const h=await boot();await h.start();
 // 저장 하나로 그 지역에 들어가 본다(앞 지역은 깬 상태)
 const D=JSON.parse(await h.run(`(async()=>{const out={};closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();
  for(const id of ${JSON.stringify(IDS)}){try{const raw=JSON.parse(JSON.stringify(serializeSave()));raw.zone=id;raw.layer='STORY';for(const k of Object.keys(regionById))if(k!=='hub'&&k!==id)raw.progress.STORY[k]=true;raw.progress.STORY[id]=false;raw.rooms={};raw.player.x=60;raw.player.y=56;await restoreSave(raw);
   const r=room,L=r.exploration,W=L.worldWardR81||{},ds=L.worldR74?.doors||[],near=q=>{for(let k=0;k<=3;k+=.25)for(let a=0;a<16;a++){const x=q.x+Math.cos(a/16*6.283)*k,y=q.y+Math.sin(a/16*6.283)*k;if(!blocked(x,y,.31,r))return{x,y};}return null;},fp=(a,b)=>{try{const p=near(a),q=near(b);return p&&q?findPath(p,q,r,.31).length:-1;}catch(e){return -1;}},entry={x:L.entry.x,y:L.entry.y};
   out[id]={zone:r.id,type:L.type,own:L.planR1740||null,bounds:L.bounds,floor:L.floorCells,rects:L.floorRects.reduce((s,q)=>s+q.width*q.depth,0),walls:L.walls.map(w=>({id:w.id,e:w.endpoints,x:w.x,y:w.y,w:w.width,d:w.depth})),entry,doors:ds.map(d=>({id:d.id,x:d.x,y:d.y,w:d.width,axis:d.axis,edge:d.edge,boss:!!d.r78BossDoor})),ward:W,nodes:L.nodes.map(q=>({id:q.id,x:q.x,y:q.y})),edges:L.edges.map(e=>[e[0],e[1]]),boss:[L.bossRoomNodeId,L.bossDoorId,L.midbossRoomNodeId],
    hero:[player.x,player.y,blocked(player.x,player.y,.29,r)],toGather:fp(entry,W.gatherAnchor),fields:W.fieldAnchors.map(q=>fp(entry,q)),toDoor:ds.map(d=>fp(entry,{x:d.x,y:d.y+(d.y>100?1.4:1.6)})),
    npc:r.props.filter(p=>/^r75:|seal|throne|r103chest/.test(p.id||'')).map(p=>[p.id,p.x,p.y,fp(entry,p)]),props:r.props.filter(p=>!p.terrainWall&&!p.r74Door&&p.visible!==false&&Number.isFinite(p.x+p.y)).map(p=>[p.id,p.x,p.y]),enemies:r.enemies.filter(e=>!e.boss&&!e.midboss).map(e=>[e.id,e.x,e.y,e.spawnState])};}catch(e){out[id]={error:String(e.stack||e).slice(0,400)};}}
  for(const id of ${JSON.stringify(IDS)}){const L=__STORYWORLD_EXPLORATION__.layout(id,'DREAM');out['DREAM:'+id]={type:L.type,own:L.planR1740||null,n:L.floorCells.length};}out.hospital=__STORYWORLD_EXPLORATION__.layout('ep1a08','STORY').floorCells;return JSON.stringify(out);})()`));
 for(const id of IDS){const r=D[id],w=id+': ';if(!r||r.error||r.own!==id){ok(w+'제 지도로 바뀌었다',false,r&&(r.error||r.type));continue;}
  const C=new Set(r.floor.map(c=>K(c[0],c[1])));
  ok(w+'제 지도로 바뀌었고, 특별 진행이 읽는 틀(병동 진행 자료)은 그대로다',r.zone===id&&r.type==='r81-story-ward-maze'&&r.ward.version===1&&r.nodes.length===20&&r.nodes.every((q,i)=>q.id===i)&&r.boss[0]===17&&r.boss[1]===(CASTLE.includes(id)?'door-2':'door-0')&&r.boss[2]===4,[r.type,r.nodes.length,r.boss]);
  ok(w+'넓이가 알맞다(3,600~7,900칸)이고 바닥 판이 칸과 같다',C.size>=3600&&C.size<=7900&&r.rects===C.size,[C.size,r.rects]);
  const s=[...C][0],seen=new Set([s]),q=[s];for(let i=0;i<q.length;i++){const[x,y]=q[i].split(':').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(C.has(k)&&!seen.has(k)){seen.add(k);q.push(k);}}}
  ok(w+'바닥이 한 덩어리다',seen.size===C.size,[seen.size,C.size]);
  const at=k=>r.doors.find(d=>d.id===k),need=CASTLE.includes(id)?{'door-0':[17,105],'door-1':[70,105],'door-2':[20,20]}:{'door-0':[20,20],'door-2':[5,6]};
  ok(w+'성문·보스 문·다음 구역 문이 제자리다',r.doors.length===3&&Object.entries(need).every(([k,[x,y]])=>at(k)?.x===x&&at(k)?.y===y),r.doors);
  ok(w+'문마다 앞뒤가 바닥이고 양옆이 벽이다(문 폭과 틈이 맞다)',r.doors.every(d=>{const a=d.x-d.w/2,b=d.x+d.w/2;for(let x=a;x<b;x++)for(const y of[d.y-1,d.y])if(!C.has(K(x,y)))return false;return d.id==='door-2'&&d.w===8||(!C.has(K(a-1,d.y))||!C.has(K(a-1,d.y-1)))&&(!C.has(K(b,d.y))||!C.has(K(b,d.y-1)));}),r.doors);
  ok(w+'닫힌 문을 지나지 않고 입구에서 중앙 준비실·전투 자리·보스 문 앞까지 걸어간다',r.toGather>0&&r.fields.every(v=>v>0)&&r.toDoor[CASTLE.includes(id)?2:0]>0,[r.toGather,r.fields,r.toDoor]);
  ok(w+'방 자리와 길 자료가 모두 바닥 위에 있다',r.nodes.every(q=>C.has(K(Math.floor(q.x),Math.floor(q.y))))&&r.edges.length>=19,r.nodes.filter(q=>!C.has(K(Math.floor(q.x),Math.floor(q.y)))));
  ok(w+'동료·봉인·제단·상자까지 걸어간다',r.npc.length>0&&r.npc.every(p=>p[3]>=0),r.npc);
  const off=r.props.filter(p=>!C.has(K(Math.floor(p[1]),Math.floor(p[2]))));ok(w+'벽 속이나 허공에 뜬 조형물이 없다',!off.length,off.slice(0,8));
  const lost=r.enemies.filter(e=>!C.has(K(Math.floor(e[1]),Math.floor(e[2]))));ok(w+'벽 속에 선 적이 없다',!lost.length,lost.slice(0,6));
  ok(w+'예전 지도 자리에서 저장한 영웅도 걸을 수 있는 자리에 선다',r.hero[2]===false&&C.has(K(Math.floor(r.hero[0]),Math.floor(r.hero[1]))),r.hero);
  const E=new Set();let thin=0;for(const q of r.walls){if(!q.e)continue;const[[a,b],[c,d]]=q.e;if(b===d)for(let x=Math.min(a,c);x<Math.max(a,c);x++){E.add('h'+x+':'+b);if(C.has(K(x,b))&&C.has(K(x,b-1)))thin++;}else for(let y=Math.min(b,d);y<Math.max(b,d);y++){E.add('v'+a+':'+y);if(C.has(K(a,y))&&C.has(K(a-1,y)))thin++;}}
  let gap=0;for(const k of C){const[x,y]=k.split(':').map(Number);if(!C.has(K(x,y-1))&&!E.has('h'+x+':'+y))gap++;if(!C.has(K(x,y+1))&&!E.has('h'+x+':'+(y+1)))gap++;if(!C.has(K(x-1,y))&&!E.has('v'+x+':'+y))gap++;if(!C.has(K(x+1,y))&&!E.has('v'+(x+1)+':'+y))gap++;}
  ok(w+'바닥 가장자리마다 벽이 있고, 양쪽이 바닥인 얇은 칸막이가 없다',gap===0&&thin===0,{gap,thin});
  // 두 칸 넓이(반지름 .43 두 몸)로도 이어지는가: 3×3 이 모두 바닥인 칸끼리 한 덩어리
  const wide=[...C].filter(k=>{const[x,y]=k.split(':').map(Number);for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(!C.has(K(x+i,y+j)))return false;return true;}),S3=new Set(wide),s3=wide.find(k=>k.startsWith('42:10'))||wide[0],v=new Set([s3]),q3=[s3];for(let i=0;i<q3.length;i++){const[x,y]=q3[i].split(':').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(S3.has(k)&&!v.has(k)){v.add(k);q3.push(k);}}}
  ok(w+'폭 세 칸이 안 되는 병목으로만 이어진 방이 없다',v.size>=S3.size*.985,[v.size,S3.size]);
  const d=D['DREAM:'+id];ok(w+'DREAM 층은 예전 그대로 R171 서사 지도다',d.type==='r171-story-narrative-map'&&!d.own,d);}
 // 서로, 그리고 병원 본관과 다른가. 보스 전투실·입구 홀은 진행 자리라 함께 쓰므로 그 밖의 칸만 견준다.
 const free=c=>!(c[0]<34&&c[1]<43)&&c[1]<103,sets=[...IDS,'hospital'].map(id=>[id,new Set((id==='hospital'?D.hospital:D[id].floor||[]).filter(free).map(c=>K(c[0],c[1])))]),pairs=[];
 sets.forEach(([a,A],i)=>sets.slice(i+1).forEach(([b,B])=>{let m=0;for(const k of A)if(B.has(k))m++;pairs.push([a+'~'+b,+(m/Math.max(1,A.size+B.size-m)).toFixed(2)]);}));pairs.sort((p,q)=>q[1]-p[1]);
 ok('일곱 지역의 바닥이 서로, 그리고 병원 본관과 다르다(겹침 .72 미만)',pairs[0][1]<.72,pairs.slice(0,6));
 ok('오류 기록 없음',h.run('__STORYWORLD_STORY_MAPS_R171__.inspect().failures')===0,h.run('__STORYWORLD_STORY_MAPS_R171__.inspect().lastError'));
 const yml=fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8');ok('CI 가 이 검사를 돌린다',yml.includes('r96/qa/r1740/r1740-wards-cpu-check.cjs'));
 console.log(`\nR1740 wards cpu: ${n-bad}/${n} passed`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
