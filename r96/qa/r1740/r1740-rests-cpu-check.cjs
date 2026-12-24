// R1740 쉼터 검사: 쉼터 일곱 곳이 저마다 다른 작은 장소이고, 표식·미카엘라·다음 문까지 걸어갈 수 있는가(빌드한 게임을 CPU 하네스로 — 브라우저·GPU 아님).
//  예전에는 일곱 곳 모두 새까만 바탕에 바닥 그림 한 장과 같은 빈 미로였다.
'use strict';
const path=require('path'),fs=require('fs');const R=path.resolve(__dirname,'..','..');
const IDS=['village','restHando','restKairo','restLast3','restU2','restEp1b','dreamRest'],INDOOR=['restHando','restLast3','restU2','restEp1b','dreamRest'];
let bad=0,n=0;const ok=(m,c,x)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m,c&&!process.argv.includes('-v')?'':x===undefined?'':JSON.stringify(x).slice(0,700));};
const K=(x,y)=>x+':'+y;
(async()=>{const{createHarness}=require(path.join(R,'qa','harness.cjs'));
 const boot=async()=>{const h=createHarness({timeoutMs:300000});await h.boot();return h;};
 const h=await boot();
 const read=`(()=>{const out={};for(const l of['STORY','DREAM'])for(const id of ${JSON.stringify([...IDS,'hub'])}){try{const r=makeRoom(id,l),L=r.exploration||__STORYWORLD_EXPLORATION__.layout(id,l);if(!r.exploration)r.exploration=L;
   const fp=(a,b)=>{try{return findPath(a,b,r,.31).length;}catch(e){return -1;}},P=l==='STORY'?__STORYWORLD_ROUTES_R72__.points?.(r):null;
   out[l+':'+id]={type:L.type,rest:L.restR1740||null,floor:L.floorCells,bounds:L.bounds,walls:L.walls.map(w=>({id:w.id,e:w.endpoints,h:w.height,room:!!w.r224Room})),entry:L.entry,next:L.refugeR82?.portalNext||null,doors:(L.worldR74?.doors||[]).length,enemies:r.enemies.length,
    clear:[[15,13],[15,19],[17.4,14]].map(([x,y])=>!blocked(x,y,.43,r)),toMark:fp({x:15,y:19},{x:15,y:14.4}),toNext:L.refugeR82?.portalNext?fp({x:15,y:19},L.refugeR82.portalNext):0,portal:P?.next?[P.next.x,P.next.y]:null,back:P?.previous?[P.previous.x,P.previous.y]:null,
    props:r.props.filter(p=>!p.terrainWall&&Number.isFinite(p.x+p.y)).map(p=>[p.id,p.x,p.y]),rooms:(L.r224Rooms||[]).map(q=>[q.x0,q.y0,q.x1,q.y1]),names:(L.worldR74?.rooms||[]).map(q=>q.name)};}catch(e){out[l+':'+id]={error:String(e.stack||e).slice(0,300)};}}return out;})()`;
 const D=h.run(read);
 for(const id of IDS){const r=D['STORY:'+id],w=id+': ';if(!r||r.error||r.rest!==id){ok(w+'제 지도로 바뀌었다',false,r&&(r.error||r.type));continue;}
  const C=new Set(r.floor.map(c=>K(c[0],c[1])));ok(w+'제 지도로 바뀌었다(작은 장소 하나)',r.type==='r1740-rest'&&C.size>=450&&C.size<=1900&&r.bounds[2]<=64&&r.bounds[3]<=58,{n:C.size,b:r.bounds});
  const s=[...C][0],seen=new Set([s]),q=[s];for(let i=0;i<q.length;i++){const[x,y]=q[i].split(':').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(C.has(k)&&!seen.has(k)){seen.add(k);q.push(k);}}}
  ok(w+'바닥이 한 덩어리다',seen.size===C.size,[seen.size,C.size]);
  ok(w+'표식·영웅·미카엘라 자리가 트여 있다',r.clear.every(Boolean),r.clear);
  ok(w+'표식까지, 다음 문까지 걸어간다',r.toMark>0&&r.toNext>0,[r.toMark,r.toNext]);
  ok(w+'다음 구역 문은 적어 둔 자리에 서고 들어온 문과 떨어져 있다',id==='village'||(!!r.portal&&!!r.back&&Math.hypot(r.portal[0]-r.next.x,r.portal[1]-r.next.y)<1.6&&Math.hypot(r.portal[0]-r.back[0],r.portal[1]-r.back[1])>14),{portal:r.portal,next:r.next,back:r.back});
  const off=r.props.filter(p=>!C.has(K(Math.floor(p[1]),Math.floor(p[2]))));ok(w+'벽 속이나 허공에 뜬 조형물이 없다',!off.length,off.slice(0,6));
  ok(w+'적과 잠긴 문이 없다',r.enemies===0&&r.doors===0,[r.enemies,r.doors]);
  const E=new Set();for(const q of r.walls){if(!q.e)continue;const[[a,b],[c,d]]=q.e;if(b===d)for(let x=Math.min(a,c);x<Math.max(a,c);x++)E.add('h'+x+':'+b);else for(let y=Math.min(b,d);y<Math.max(b,d);y++)E.add('v'+a+':'+y);}
  let gap=0;for(const k of C){const[x,y]=k.split(':').map(Number);if(!C.has(K(x,y-1))&&!E.has('h'+x+':'+y))gap++;if(!C.has(K(x,y+1))&&!E.has('h'+x+':'+(y+1)))gap++;if(!C.has(K(x-1,y))&&!E.has('v'+x+':'+y))gap++;if(!C.has(K(x+1,y))&&!E.has('v'+(x+1)+':'+y))gap++;}
  ok(w+'바닥 가장자리마다 벽이 있다',gap===0,gap);
  if(INDOOR.includes(id))ok(w+'실내는 낮은 벽(1.3)과 방 표를 쓴다',r.walls.every(q=>q.h===1.3&&q.room)&&r.rooms.length>=5&&r.rooms.every(([a,b,c,d])=>{for(let y=b;y<d;y++)for(let x=a;x<c;x++)if(!C.has(K(x,y)))return false;return true;}),{h:[...new Set(r.walls.map(q=>q.h))],rooms:r.rooms.length});
  const d=D['DREAM:'+id];ok(w+'DREAM 층도 같은 장소다',d&&d.rest===id&&d.floor.length===r.floor.length,d&&(d.error||d.type));}
 // 서로 다른가: 바닥 겹침
 const sets=IDS.map(id=>[id,new Set((D['STORY:'+id].floor||[]).map(c=>K(c[0],c[1])))]),pairs=[];sets.forEach(([a,A],i)=>sets.slice(i+1).forEach(([b,B])=>{let m=0;for(const k of A)if(B.has(k))m++;pairs.push([a+'~'+b,+(m/(A.size+B.size-m)).toFixed(2)]);}));pairs.sort((p,q)=>q[1]-p[1]);
 ok('일곱 쉼터의 바닥 모양이 서로 다르다(겹침 .62 미만)',pairs[0][1]<.62,pairs.slice(0,5));
 ok('첫 거점(hub)은 그대로 R82 회랑이다',D['STORY:hub'].type==='r82-refuge-cloister'&&!D['STORY:hub'].rest,D['STORY:hub'].type);
 // 예전 저장: 이제 벽이나 허공인 자리에 서 있던 영웅은 걸을 수 있는 자리로 온다
 const h2=await boot();await h2.start();
 const old=await h2.run(`(async()=>{const out=[];for(const id of ${JSON.stringify(IDS)}){try{closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();const raw=JSON.parse(JSON.stringify(serializeSave()));raw.zone=id;raw.layer='STORY';for(const k of Object.keys(regionById))if(k!=='hub')raw.progress.STORY[k]=true;raw.player.x=70;raw.player.y=30;await restoreSave(raw);out.push([id,zone,+player.x.toFixed(1),+player.y.toFixed(1),blocked(player.x,player.y,.3,room)]);}catch(e){out.push([id,String(e).slice(0,160)]);}}return out;})()`);
 ok('예전 지도 자리(70,30)에서 저장한 기록을 불러도 바닥 위에 선다',old.every(o=>o[1]===o[0]&&o[4]===false),old);
 ok('오류 기록 없음',h.run('__STORYWORLD_STORY_MAPS_R171__.inspect().failures')===0,h.run('__STORYWORLD_STORY_MAPS_R171__.inspect().lastError'));
 const html=fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8');ok('CI 가 이 검사를 돌린다',html.includes('r96/qa/r1740/r1740-rests-cpu-check.cjs'));
 console.log(`\nR1740 rests cpu: ${n-bad}/${n} passed`);process.exit(bad?1:0);})().catch(e=>{console.log('FAIL boot',String(e.stack||e).slice(0,500));process.exit(1);});
