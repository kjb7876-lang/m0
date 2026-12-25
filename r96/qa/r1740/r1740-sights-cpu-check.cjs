// R1740 큰 방의 볼거리·바닥 선·받침 그늘 — CPU 검사(화면 검증 아님).
//  8부 심사(8.31점)에서 짚은 것: ① 넓은 방이 텅 비었다 ② 바닥 선이 방 한가운데서 뚝 끊긴다 ③ 둥근 받침 밑에 네모난(화면에서 마름모) 검은 그늘 ④ 구덩이 속 거인·합일 코어가 작고 어둡다 ⑤ 옛 붉은 탑이 방 한가운데 서 있다.
'use strict';
const fs=require('fs'),path=require('path');
const {R,ROOT,src,engine,cellSet}=require('./lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,500)));};
const OLD={giant:242,core:235.5};// 심사받은 판의 게임 높이(px)
const IDS=['ep1a11','ep1a10','ep1a09b','ep1a09','ep1a08','dist06','dist05','dist04','dist03','dist02','dist01','dist00','ep1b09','ep1b08','ep1b07','ep1b06','ep1b06b','ep1b05','ep1b04','ep1b03','ep1b02','ep1b01','restEp1b','dreamRest','u203','u206','u205','u204','u202','u201','last304','last305','last301','last302','last303','restLast3','restU2','kair01','kair04','kair05','kair06','kair07','kair08','kair09','kair10','kair02','kair03','restKairo','hando01','hando02','hando03','restHando','murder01','murder02','murder04','murder03','cult01','cult02','cult05','cult06','cult03','cult04','village'],EMPTY=6.6;// 빈 둥근 자리의 반지름(칸) 한도: 화면 세로가 20칸쯤이라 이보다 크면 화면 하나가 통째로 빈다
(async()=>{const{createHarness}=require(path.join(R,'qa','harness.cjs')),h=createHarness({timeoutMs:300000});await h.boot();await h.start();
 const LAY=JSON.parse(await h.run(`(async()=>{const out={};closePanel(true);for(let i=0;i<80&&storyScene;i++)advanceScene();for(const k of Object.keys(regionById))if(k!=='hub')progress.STORY[k]=true;
  for(const id of ${JSON.stringify(IDS)}){const r=getRoom(id,'STORY'),L=r.exploration;out[id]={type:L.type,planR1740:L.planR1740||null,floorCells:L.floorCells,doors:(L.worldR74?.doors||[]).map(d=>({x:d.x,y:d.y})),old:(r.props||[]).filter(p=>!p.r1740).map(p=>({id:p.id,kind:p.kind,solid:p.solid,x:p.x,y:p.y}))};}return JSON.stringify(out);})()`));
 const E=engine(),D=E.A.data,box=(x,y,b)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-y,0,y-b[3]));
 for(const id of IDS){const z=D.zone[id],L=LAY[id],m=E.A.rowsOf({id,layer:'STORY',exploration:L,props:[]}),cells=cellSet(L);
  // ① 큰 방
  const pic=(z.decal||[]).filter(d=>!d[5]?.glow&&!/-(wood|vinyl)\.|\/p\d-(g-|sea\b)/.test(d[0])).map(d=>[d[1],d[2],d[3],d[4]]),things=[...m.rows.filter(p=>!p.up).map(p=>[p.gx-.4,p.gy-.4,p.gx+.4,p.gy+.4]),...pic];
  let worst=[0];const xs=[...cells].map(k=>k.split(':').map(Number)),edge=xs.filter(([x,y])=>!cells.has(x+1+':'+y)||!cells.has(x-1+':'+y)||!cells.has(x+':'+(y+1))||!cells.has(x+':'+(y-1)));
  for(const[x,y]of xs){if((x+y)%2)continue;let d=99;for(const b of things){d=Math.min(d,box(x+.5,y+.5,b));if(d<worst[0])break;}if(d<=worst[0])continue;for(const[a,b]of edge){d=Math.min(d,Math.hypot(a-x,b-y));if(d<worst[0])break;}if(d>worst[0])worst=[+d.toFixed(1),x,y];}
  ok(id+' 아무것도 없는 둥근 빈 자리가 반지름 '+EMPTY+'칸을 넘지 않는다',worst[0]<=EMPTY,worst);
  // ② 바닥 선: 두 끝이 물건·문·바닥 그림·다른 선에 닿거나, 끝으로 갈수록 가늘어져 사라진다
  const LN=(z.line||[]).map(l=>({t:l[4]||0,p:l[3].reduce((a,v,i)=>(i%2?a[a.length-1].push(v):a.push([v]),a),[])})),bad=[];
  LN.forEach((l,i)=>{const at=q=>things.some(b=>box(q[0],q[1],b)<1.1)||L.doors.some(d=>Math.hypot(d.x-q[0],d.y-q[1])<3)||LN.some((o,j)=>j!==i&&o.p.some(r=>Math.hypot(r[0]-q[0],r[1]-q[1])<.9));const a=l.p[0],b=l.p[l.p.length-1];if(!at(a))bad.push(['앞',...a]);if(!(l.t>=.85)&&!at(b))bad.push(['뒤',...b]);});
  ok(id+' 바닥 선이 허공에서 뚝 끊기지 않는다('+LN.length+'가닥)',!bad.length,bad.slice(0,6));}
 // ③ 둥근 받침: 그늘도 둥글다
 {const round=Object.keys(D.art).filter(k=>/^village\/p_(islet_|clearcore)/.test(k));ok('남겨진 몽세의 둥근 받침은 둥근 그늘을 쓴다('+round.length+')',round.length>=5&&round.every(k=>D.art[k][7].every(f=>f[5]===1)),round.map(k=>D.art[k][7]));
  const G=E.A.shadeOf?.([[0,0,2,2,1,1]],.4,.26);let far=0,dark=0;if(G)for(let i=0;i<G.pos.length/3;i++){const r=Math.hypot(G.pos[3*i]-1,G.pos[3*i+2]-1),a=G.col[4*i+3];if(r>1.05)far=Math.max(far,a);if(r<.9)dark=Math.max(dark,a);}ok('둥근 그늘: 가운데는 옅게 어둡고, 받침 바깥과 네 모서리에는 그늘이 없다',!!G&&dark>.1&&dark<=.42&&far<.12,{dark,far,has:!!G});
  const Q=E.A.shadeOf?.([[0,0,2,2]],.5,.26);ok('네모 물건의 그늘은 예전 그대로다(9칸 판, 점 16개)',!!Q&&Q.pos.length===48&&Math.max(...Q.col.filter((_,i)=>i%4===3))===.5,Q&&Q.pos.length);}
 // ④ 구덩이 속 큰 것: 옛 크기(그림 높이)보다 1.25배 이상
 for(const[k,h]of[['cult02/p_giant',OLD.giant],['cult04/p_unioncore',OLD.core]]){const a=D.art[k];ok(k+' 한 화면에서 압도할 만큼 크다(게임 높이 '+Math.round(h*1.25)+' 이상)',a&&a[4]/D.atlas[a[0]][3]>=h*1.25,a&&[a[4]/D.atlas[a[0]][3],h]);}
 // ⑤ 옛 구조물
 {const z=D.zone.cult03,left=LAY.cult03.old.filter(p=>/^cult03-union/.test(p.id)&&!E.A.hideOf(p,z));ok('사몽의 문턱: 방 한가운데 서 있던 옛 붉은 탑을 걷었다',LAY.cult03.old.some(p=>/^cult03-union/.test(p.id))&&!left.length,left);}
 ok('배포 연결: CI 줄',fs.readFileSync(path.join(ROOT,'.github/workflows/pages.yml'),'utf8').includes('r96/qa/r1740/r1740-sights-cpu-check.cjs'));
 const f=rows.filter(x=>!x).length;console.log(`R1740 sights cpu: ${rows.length-f}/${rows.length} passed`);process.exit(f?1:0);})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
