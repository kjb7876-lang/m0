// R1740 지형 검사: 서로 거의 같던 이야기 지역이 저마다 다른 지도를 갖는가(실제 모듈을 VM 에서 돌림 — 브라우저·GPU 아님).
//  사용자 2026-12-23 "맵중복사용등 … 꼼꼼디테일하게 개선해줘". 사슬 끝(R204 넓히기·R224 방·R838 문간)까지 거친 지도를 본다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'..','..'),ROOT=path.resolve(R,'..'),rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch{return'';}};
const rows=[];const ok=(name,pass,detail)=>rows.push({name,pass:!!pass,detail});
// 다시 그릴 지역. b: 건물(방이 벽 하나를 사이에 두고 붙는 평면도), o: 바깥(빈 곳은 바위·숲이 채움)
const TARGET={dist02:'o',dist03:'o',dist04:'o',dist05:'o',last304:'o',last305:'o',kair04:'o',kair05:'o',
 ep1a11:'b',ep1b04:'b',ep1b09:'b',u201:'b',u202:'b',u203:'b',u204:'b',u205:'b',u206:'b',kair06:'b',kair07:'b',kair08:'o',murder03:'b',murder04:'b',cult01:'b',cult02:'b',cult03:'b',cult05:'b',cult06:'b'};
const T=Object.keys(TARGET);
const profiles=(()=>{const line=rd('runtime-text/index.html').split('\n').find(l=>l.startsWith('globalThis.StoryWorldProfilesR74='));const sb={};sb.globalThis=sb;vm.createContext(sb);vm.runInContext(line,sb);return JSON.parse(JSON.stringify(sb.StoryWorldProfilesR74.profiles));})();
const NATIVE=['hando01','hando02','hando03','kair02','kair03','last301','cult04','ep1a08'];
function world(store={}){const S=new Map(Object.entries(store));
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,WeakSet,Promise,Object,Array,Number,String,Boolean,Symbol,Error,Float32Array,Uint8Array,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,
  localStorage:{getItem:k=>S.get(k)??null,setItem:(k,v)=>S.set(k,String(v))},document:{addEventListener(){},readyState:'complete'},StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}},__STORYWORLD_ASSETS_R80_DATA__:{assets:{}}};
 sb.window=sb;vm.createContext(sb);vm.runInContext('var room=null,player={x:0,y:0};function blocked(){return false;}',sb);
 for(const f of['story-maps-r171.js','passages-r838.js','outcrops-r839.js','cave-r204.js','story-plans-r1740.js']){const s=rd('client-source/'+f);if(s)vm.runInContext(s,sb,{filename:f});}
 const M=sb.__STORYWORLD_STORY_MAPS_R171__,H=(id,L)=>sb.__STORYWORLD_LAYOUT_HOOK_R204__(id,L)||L;
 return{sb,M,raw:id=>M.build(id,null,profiles[id]),final:id=>H(id,M.build(id,null,profiles[id]))};}
const K=(x,y)=>x+':'+y,cellsOf=L=>new Set(L.floorCells.map(c=>K(c[0],c[1])));
const on=world(),off=world({'storyworld.r1740.plans':'{"on":false}'}),IDS=Object.keys(profiles).filter(id=>!NATIVE.includes(id)&&!/^(hub|village|dreamRest|rest)/.test(id));
const NEW={},OLD={};for(const id of IDS){NEW[id]=on.final(id);OLD[id]=off.final(id);}
// ---- 연결 ----
{const F='story-plans-r1740.js',src=rd('client-source/'+F),html=rd('runtime-text/index.html'),man=JSON.parse(rd('runtime-manifest.json')),inp=JSON.parse(rd('runtime-inputs.json'));
 ok('자료 파일이 있고 싣는 사본과 같다',src&&rd('runtime-text/'+F)===src);
 ok('스크립트 태그는 하나',html.split('"./'+F+'"').length===2);
 ok('목록·공개 확인·CI 에 들어 있다',inp.textPaths.includes(F)&&man.files.some(f=>f.path===F)&&fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes('story-plans-r1740')&&fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1740/r1740-plans-cpu-check.cjs'));}
// ---- 대상 ----
ok('대상 '+T.length+'곳 모두 손으로 그린 지도를 쓴다',T.every(id=>NEW[id].planR1740===id),T.filter(id=>NEW[id].planR1740!==id));
ok('대상 밖 지역은 지도가 그대로다',IDS.filter(id=>!TARGET[id]).every(id=>JSON.stringify(NEW[id].floorCells)===JSON.stringify(OLD[id].floorCells)&&JSON.stringify(NEW[id].walls)===JSON.stringify(OLD[id].walls)));
ok('끄면 모든 지역이 예전 지도다(손으로 그린 지도 표시 없음)',IDS.every(id=>!OLD[id].planR1740));
ok('맘몬의 금고(ep1b06)는 건드리지 않는다',!NEW.ep1b06.planR1740);
// ---- 서로 다른가: 벽 줄(한 칸 어긋남까지 같은 줄로 봄)과 바닥 모양을 함께 견준다 ----
// 모든 지도가 함께 쓰는 고정 자리(보스방·집결실·입구·앞방)와 그 벽은 뺀다.
const FIX=[[1,1,27,40],[77,45,98,71]],fixed=(x,y)=>FIX.some(([a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d);
const shapeOf=L=>{const C=cellsOf(L),f=new Set(),e=new Set();for(const k of C){const[x,y]=k.split(':').map(Number);if(fixed(x,y))continue;f.add(k);if(!C.has(K(x,y-1)))e.add('h'+x+':'+y);if(!C.has(K(x,y+1)))e.add('h'+x+':'+(y+1));if(!C.has(K(x-1,y)))e.add('v'+x+':'+y);if(!C.has(K(x+1,y)))e.add('v'+(x+1)+':'+y);}return{f,e};};
const near=(a,b)=>{let n=0;for(const k of a){const h=k[0],[x,y]=k.slice(1).split(':').map(Number);if(b.has(k)||(h==='h'?b.has('h'+x+':'+(y-1))||b.has('h'+x+':'+(y+1)):b.has('v'+(x-1)+':'+y)||b.has('v'+(x+1)+':'+y)))n++;}return n/a.size;};
const alike=(A,B)=>{let i=0;for(const k of A.f)if(B.f.has(k))i++;const floor=i/(A.f.size+B.f.size-i),wall=Math.min(near(A.e,B.e),near(B.e,A.e));/* 서로의 벽이 서로에게 다 있어야 같은 지도다 */return{floor,wall,same:Math.sqrt(floor*wall)};};
const pairs=S=>{const V={};for(const id of IDS)V[id]=shapeOf(S[id]);const out=[];IDS.forEach((a,i)=>IDS.slice(i+1).forEach(b=>out.push({a,b,...alike(V[a],V[b])})));return out.sort((p,q)=>q.same-p.same);};
const LIMIT=.66,show=l=>l.slice(0,12).map(p=>p.a+'~'+p.b+' '+p.same.toFixed(2)+' (바닥 '+p.floor.toFixed(2)+' 벽 '+p.wall.toFixed(2)+')');
const pOld=pairs(OLD),pNew=pairs(NEW);
ok('잣대 확인: 예전 지도에는 거의 같은 짝(닮음 '+LIMIT+' 이상)이 많았다',pOld.filter(p=>p.same>=LIMIT).length>=20,pOld.filter(p=>p.same>=LIMIT).length+'쌍');
ok('새 지도에는 닮음 '+LIMIT+' 이상인 짝이 없다(대상 지역이 낀 짝)',pNew.filter(p=>(TARGET[p.a]||TARGET[p.b])&&p.same>=LIMIT).length===0,show(pNew.filter(p=>TARGET[p.a]||TARGET[p.b])));
// ---- 지역마다 ----
const FIXROOMS={보스:[6,6,20,14],다음문:[1,1,8,5],집결:[4,27,24,12],입구:[78,46,19,17],앞방:[82,65,8,5],앞뜰:[1,6,8,5],보스길:[17,20,6,10]};
const bfs=(C,s,pass=()=>true)=>{const seen=new Map([[s,0]]),q=[s];if(!C.has(s))return seen;for(let h=0;h<q.length;h++){const[x,y]=q[h].split(':').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+a,y+b);if(C.has(k)&&!seen.has(k)&&pass(x+a,y+b,x,y)){seen.set(k,seen.get(q[h])+1);q.push(k);}}}return seen;};
const solid=(C,x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(!C.has(K(x+i,y+j)))return false;return true;};
const CANON=fs.readFileSync(path.join(ROOT,'story-source','hapil-user-edit-20261210-v4.txt'),'utf8')+fs.readFileSync(path.join(ROOT,'story-source','hapil-canon-r114-merged.txt'),'utf8');
const NAMES=new Set(['작은 마당','보스 전투실','다음 구역 문','중앙 전투실','입구','앞방','길목','연결 회랑','전투 구역','외곽 전투 구역','복도']);
const doorShut=L=>(x,y,px,py)=>!L.worldR74.doors.some(d=>d.axis==='y'&&x===px&&Math.max(y,py)===d.y&&x>=d.x-d.width/2&&x<d.x+d.width/2);
const DOOR=d=>[d.id,d.x,d.y,d.width,d.depth,d.axis,d.reach,d.closed];// edge 는 방 번호라 지도마다 다르다
for(const id of T){const L=NEW[id],O=OLD[id],C=cellsOf(L),B=TARGET[id]==='b',w=id+': ';if(L.planR1740!==id){ok(w+'손으로 그린 지도',false);continue;}
 const all=bfs(C,K(Math.floor(L.entry.x),Math.floor(L.entry.y)));
 ok(w+'바닥이 한 덩어리이고 넓이가 틀 안이다',all.size===C.size&&C.size>=3000&&C.size<=9500,[all.size,C.size]);
 ok(w+'문 셋과 입구·집결·보스 자리는 예전과 같다',JSON.stringify(L.worldR74.doors.map(DOOR))===JSON.stringify(O.worldR74.doors.map(DOOR))&&['gatherAnchor','bossAnchor','portalNext','bossBounds','gatherBounds'].every(k=>JSON.stringify(L.worldWardR81[k])===JSON.stringify(O.worldWardR81[k]))&&L.entry.x===O.entry.x&&L.entry.y===O.entry.y);
 const shut=bfs(C,K(Math.floor(L.entry.x),Math.floor(L.entry.y)),doorShut(L));ok(w+'문이 닫혀 있으면 보스방·다음 문·앞방에 못 간다',shut.has(K(16,33))&&!shut.has(K(16,17))&&!shut.has(K(5,3))&&!shut.has(K(5,8))&&!shut.has(K(86,67)));
 // 두 갈래 길: 아래 길만, 오른쪽 길만으로도 세 칸 폭으로 집결실까지
 const len={};for(const[k,ban]of[['S',(x,y)=>!(x>=30&&y<41)],['E',(x,y)=>!(y>=42&&x<76)]]){const W=bfs(new Set([...C].filter(c=>{const[x,y]=c.split(':').map(Number);return solid(C,x,y);})),K(Math.floor(L.entry.x),Math.floor(L.entry.y)),ban);let d=W.get(K(16,33))??null;len[k]=d;}
 const WO=bfs(cellsOf(O),K(Math.floor(O.entry.x),Math.floor(O.entry.y))).get(K(16,33));
 ok(w+'아래 길과 오른쪽 길이 저마다 세 칸 폭으로 이어지고 길이가 알맞다',len.S&&len.E&&[len.S,len.E].every(d=>d>=WO*.7&&d<=WO*2.4),{...len,예전최단:WO});
 const S=L.worldWardR81.routeSpawns;ok(w+'두 길에 적 자리가 넉넉하고 모두 트인 바닥이다',['1','2'].every(k=>S[k].length>=6&&S[k].every(p=>solid(C,Math.floor(p.x),Math.floor(p.y))&&Math.hypot(p.x-L.entry.x,p.y-L.entry.y)>8)),{S:S['1'].length,E:S['2'].length});
 const own=(L.r1740Rooms||[]);ok(w+'방이 여섯 칸 넘고 이름은 정해 둔 말만 쓴다',own.length>=(B?10:8)&&own.every(r=>!r.name||NAMES.has(r.name)||(profiles[id].purposes||[]).includes(r.name)||CANON.includes(r.name)),{n:own.length,이름:[...new Set(own.map(r=>r.name))].filter(n=>!NAMES.has(n)&&!(profiles[id].purposes||[]).includes(n)&&!CANON.includes(n))});
 // 벽: 바닥 경계마다 벽판이 있다. 바깥 지역은 손질(R204)이 바위·숲으로 넓히므로 손질 전 지도에서 본다.
 const W0=B?L:on.raw(id),C0=cellsOf(W0);
 let gap=0;const E=new Set();for(const q of W0.walls){const e=q.endpoints;if(!e)continue;const[[a,b],[c,d]]=e;if(b===d)for(let x=Math.min(a,c);x<Math.max(a,c);x++)E.add('h'+x+':'+b);else for(let y=Math.min(b,d);y<Math.max(b,d);y++)E.add('v'+a+':'+y);}
 for(const k of C0){const[x,y]=k.split(':').map(Number);if(!C0.has(K(x,y-1))&&!E.has('h'+x+':'+y))gap++;if(!C0.has(K(x,y+1))&&!E.has('h'+x+':'+(y+1)))gap++;if(!C0.has(K(x-1,y))&&!E.has('v'+x+':'+y))gap++;if(!C0.has(K(x+1,y))&&!E.has('v'+(x+1)+':'+y))gap++;}
 ok(w+'바닥 가장자리마다 벽이 있다',gap===0,gap);
 if(B){ok(w+'건물 벽은 낮은 벽(1.3)이고 지붕 덩어리가 작다',L.walls.every(q=>q.height===1.3&&q.r224Room)&&(()=>{let v=0,n=0;for(let y=42;y<102;y++)for(let x=2;x<75;x++){n++;if(!C.has(K(x,y)))v++;}return v/n<.42;})(),(()=>{let v=0,n=0;for(let y=42;y<102;y++)for(let x=2;x<75;x++){n++;if(!C.has(K(x,y)))v++;}return +(v/n).toFixed(2);})());
  ok(w+'방 표(r224Rooms)는 모두 바닥 위이고 서로 겹치지 않는다',(L.r224Rooms||[]).length>=8&&L.r224Rooms.every(r=>{for(let y=r.y0;y<r.y1;y++)for(let x=r.x0;x<r.x1;x++)if(!C.has(K(x,y)))return false;return r.x1-r.x0>=3&&r.y1-r.y0>=3;})&&L.r224Rooms.every((a,i)=>L.r224Rooms.every((b,j)=>i>=j||a.x1<=b.x0||b.x1<=a.x0||a.y1<=b.y0||b.y1<=a.y0)),(L.r224Rooms||[]).length);
  ok(w+'방을 다시 부풀리거나 문간을 메우지 않는다',!L.passagesR838&&C.size===on.raw(id).floorCells.length);}
}
const maxOld=Math.max(...IDS.map(id=>OLD[id].walls.length));
ok('벽 조각 수가 예전 최대('+maxOld+')의 1.6배를 넘지 않는다(그리기 부담)',T.every(id=>NEW[id].walls.length<=maxOld*1.6),T.map(id=>id+':'+NEW[id].walls.length).join(' '));
// ---- 길 옆 바위턱(R839) ----
{const A=on.sb.__STORYWORLD_OUTCROPS_R839__,B=off.sb.__STORYWORLD_OUTCROPS_R839__,rows=Object.keys(A.TABLE).filter(id=>TARGET[id]).map(id=>{const L=NEW[id],O=L.outcropsR839,S0=cellsOf(A.source(id,L)||L),loose=(O?.blocks||[]).filter(b=>!b.rects.every(([x,y,w,d])=>{for(let j=0;j<d;j++)for(let i=0;i<w;i++)if([[i-1,j],[i+1,j],[i,j-1],[i,j+1]].some(([a,c])=>(a<0||a>=w||c<0||c>=d)&&!S0.has(K(x+a,y+c))))return true;return false;}));return{id,n:O?.blocks.length||0,want:A.TABLE[id].length,skipped:O?.skipped,loose:loose.length};});
 ok('바위턱이 있는 새 지도는 턱마다 길가에 붙고 빠진 턱이 없다',rows.length>=4&&rows.every(r=>r.n>0&&r.n===r.want&&!r.skipped&&!r.loose),rows);
 ok('끄면 바위턱 표도 예전 그대로다',JSON.stringify(B.TABLE.dist03)==='[[40,75,5,5],[54,12,5,5],[89,32,5,5]]'&&B.TABLE.dist04.length===5&&B.TABLE.kair04.length===6);
 const bad=T.filter(id=>{const L=NEW[id],C=cellsOf(L),W=L.worldWardR81;return![...W.fieldAnchors,...W.rallySpots,...W.routeSpawns['1'],...W.routeSpawns['2']].every(p=>solid(C,Math.floor(p.x),Math.floor(p.y)));});
 ok('바위턱까지 얹은 뒤에도 적이 설 자리는 모두 트인 바닥이다',!bad.length,bad);}
ok('같은 지역은 늘 같은 지도다',T.every(id=>JSON.stringify(world().final(id).floorCells)===JSON.stringify(NEW[id].floorCells)));
ok('오류 기록 없음',on.M.inspect().failures===0&&on.sb.__STORYWORLD_CAVE_R204__.inspect?.().stats?.errors!==1,on.M.inspect().lastError);
if(process.argv.includes('--pairs'))console.log(show(pOld.slice(0,40)).join('\n'),'\n--\n',pNew.slice(0,30).map(p=>p.a+'~'+p.b+' '+p.same.toFixed(2)).join('\n'));
const bad=rows.filter(r=>!r.pass);for(const r of rows)if(!r.pass||process.argv.includes('-v'))console.log((r.pass?'ok   ':'FAIL ')+r.name+(r.pass?'':'  '+String(JSON.stringify(r.detail)??'').slice(0,700)));
console.log('\nR1740 plans cpu: '+(rows.length-bad.length)+'/'+rows.length+' passed');process.exitCode=bad.length?1:0;
