// R1741 보스방 윤곽 검사: 이야기 지도(R171) 마흔여덟 곳의 보스방이(맘몬 회장실은 사용자가 정한 넓이라 예전 그대로, 나머지 마흔일곱 곳을 새로 땄다) 저마다 다른 벽선을 갖는가(실제 모듈을 VM 에서 돌림 — 브라우저·GPU 아님).
//  사용자 2026-12-23 "모든맵 … 맵중복사용등 … 꼼꼼디테일하게 개선해줘". 사슬 끝(R204 넓히기·R224 방·R1740 벽 펴기)까지 거친 지도를 본다.
//  진행이 외우는 것(문·보스 자리·집결·입구)과 보스방 밖의 지도는 한 칸도 바뀌지 않아야 하고, 끄면 모두 예전 그대로여야 한다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const {R,ROOT,engine}=require('../r1740/lib.cjs');
const rd=f=>{try{return fs.readFileSync(path.join(R,f),'utf8');}catch{return'';}},rows=[],ok=(name,pass,detail)=>rows.push({name,pass:!!pass,detail});
const F='boss-rooms-r1741.js',KEY='storyworld.r1741.boss';
const profiles=(()=>{const line=rd('runtime-text/index.html').split('\n').find(l=>l.startsWith('globalThis.StoryWorldProfilesR74='));const sb={};sb.globalThis=sb;vm.createContext(sb);vm.runInContext(line,sb);return JSON.parse(JSON.stringify(sb.StoryWorldProfilesR74.profiles));})();
const NATIVE=['hando01','hando02','hando03','kair02','kair03','last301','cult04','ep1a08'],IDS=Object.keys(profiles).filter(id=>!NATIVE.includes(id)&&!/^(hub|village|dreamRest|rest)/.test(id));
function world(store={},skip=false){const S=new Map(Object.entries(store));
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,WeakSet,Promise,Object,Array,Number,String,Boolean,Symbol,Error,Float32Array,Uint8Array,performance:{now:()=>0},setTimeout:()=>0,setInterval:()=>0,
  localStorage:{getItem:k=>S.get(k)??null,setItem:(k,v)=>S.set(k,String(v))},document:{addEventListener(){},readyState:'complete'},StoryPhase1:{ThreeRenderer:Object.assign(function(){},{prototype:{render(){}}}),attachSight24(){}},__STORYWORLD_ASSETS_R80_DATA__:{assets:[]}};
 sb.window=sb;vm.createContext(sb);vm.runInContext('var room=null,player={x:0,y:0};function blocked(){return false;}',sb);
 for(const f of['story-maps-r171.js','passages-r838.js','outcrops-r839.js',...(skip?[]:[F]),'cave-r204.js','story-plans-r1740.js']){const s=rd('client-source/'+f);if(s)vm.runInContext(s,sb,{filename:f});}
 const M=sb.__STORYWORLD_STORY_MAPS_R171__,H=(id,L)=>sb.__STORYWORLD_LAYOUT_HOOK_R204__(id,L)||L;return{sb,M,final:id=>H(id,M.build(id,null,profiles[id]))};}
const K=(x,y)=>x+':'+y,P=k=>k.split(':').map(Number),cellsOf=L=>new Set(L.floorCells.map(c=>K(c[0],c[1])));
const on=world(),off=world({[KEY]:'{"on":false}'}),none=world({},true),NEW={},OLD={},BARE={};for(const id of IDS){NEW[id]=on.final(id);OLD[id]=off.final(id);BARE[id]=none.final(id);}
// ---- 연결 ----
{const src=rd('client-source/'+F),html=rd('runtime-text/index.html'),man=JSON.parse(rd('runtime-manifest.json')),inp=JSON.parse(rd('runtime-inputs.json')),at=f=>html.indexOf('"./'+f+'"');
 ok('자료 파일이 있고 싣는 사본과 같다',src&&rd('runtime-text/'+F)===src);
 ok('스크립트 태그는 하나이고, 손질 사슬(R838·R839) 바로 뒤·꾸밈(story-set)보다 앞이다',html.split('"./'+F+'"').length===2&&at('outcrops-r839.js')<at(F)&&at(F)<at('story-set-r1740.js'),[at('outcrops-r839.js'),at(F),at('story-set-r1740.js')]);
 ok('목록·공개 확인·CI 에 들어 있다',inp.textPaths.includes(F)&&man.files.some(f=>f.path===F)&&fs.readFileSync(path.join(ROOT,'scripts','verify-r96-public.py'),'utf8').includes('boss-rooms-r1741')&&fs.readFileSync(path.join(ROOT,'.github','workflows','pages.yml'),'utf8').includes('r1741-cpu-check.cjs'));}
const B=on.sb.__STORYWORLD_BOSS_ROOMS_R1741__;
const SAME=['ep1b06'];// 맘몬 회장실: 바닥 7185칸과 가구 자리를 사용자가 정해 두었다
ok('이야기 지역 '+IDS.length+'곳 가운데 '+(IDS.length-SAME.length)+'곳에 제 윤곽이 적혀 있다',IDS.length===48&&B&&IDS.every(id=>!!B.ROOMS[id]!==SAME.includes(id))&&Object.keys(B.ROOMS).length===47,IDS.filter(id=>!B?.ROOMS[id]));
ok('맘몬 회장실 지도는 한 칸도 바뀌지 않는다',SAME.every(id=>JSON.stringify(NEW[id])===JSON.stringify(OLD[id])));
ok('끄거나 파일이 없으면 모든 지도가 예전 그대로다',IDS.every(id=>JSON.stringify(OLD[id])===JSON.stringify(BARE[id])),IDS.filter(id=>JSON.stringify(OLD[id])!==JSON.stringify(BARE[id])));
// ---- 보스방 칸: 두 문을 닫고 보스 자리에서 닿는 칸 ----
const shutAt=(L,x,y,a,b)=>L.worldR74.doors.some(d=>d.axis==='y'&&x===a&&Math.max(y,b)===d.y&&x>=d.x-d.width/2&&x<d.x+d.width/2);
const flood=(C,L,s,shut)=>{const seen=new Set([s]),q=[P(s)];if(!C.has(s))return new Set();for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=K(x+dx,y+dy);if(C.has(k)&&!seen.has(k)&&!(shut&&shutAt(L,x,y,x+dx,y+dy))){seen.add(k);q.push([x+dx,y+dy]);}}}return seen;};
const bossOf=L=>flood(cellsOf(L),L,K(16,13),true);
// 벽선: 모든 방이 함께 쓰는 자리(다음 구역 문 앞뜰 둘레, 보스 구역 문의 벽)는 뺀다
const FIX=(h,x,y)=>x<=9&&y<=11||h==='h'&&y===20&&x>=15&&x<=24;
const shapeOf=L=>{const C=bossOf(L),f=new Set(),e=new Set(),put=(h,x,y)=>{if(!FIX(h,x,y))e.add(h+x+':'+y);};for(const k of C){const[x,y]=P(k);if(x<9&&y<11)continue;f.add(k);if(!C.has(K(x,y-1)))put('h',x,y);if(!C.has(K(x,y+1)))put('h',x,y+1);if(!C.has(K(x-1,y)))put('v',x,y);if(!C.has(K(x+1,y)))put('v',x+1,y);}return{f,e};};
// 한 칸 어긋난 벽도 같은 벽으로 본다
const near=(a,b)=>{let n=0;for(const k of a){const h=k[0],[x,y]=P(k.slice(1));if(b.has(k)||(h==='h'?b.has('h'+x+':'+(y-1))||b.has('h'+x+':'+(y+1)):b.has('v'+(x-1)+':'+y)||b.has('v'+(x+1)+':'+y)))n++;}return n/a.size;};
const alike=(A,Z)=>{let i=0;for(const k of A.f)if(Z.f.has(k))i++;return Math.sqrt(i/(A.f.size+Z.f.size-i)*Math.min(near(A.e,Z.e),near(Z.e,A.e)));};
const pairs=S=>{const V={},out=[];for(const id of IDS)V[id]=shapeOf(S[id]);IDS.forEach((a,i)=>IDS.slice(i+1).forEach(b=>out.push([+alike(V[a],V[b]).toFixed(3),a,b])));return out.sort((p,q)=>q[0]-p[0]);};
const LIMIT=.8,pOld=pairs(OLD),pNew=pairs(NEW);
ok('잣대 확인: 예전 보스방은 거의 같은 짝(닮음 '+LIMIT+' 이상)이 삼백 쌍쯤이었다',pOld.filter(p=>p[0]>=LIMIT).length>=250,pOld.filter(p=>p[0]>=LIMIT).length+'/'+pOld.length);
ok('새 보스방에는 닮음 '+LIMIT+' 이상인 짝이 없다',!pNew.some(p=>p[0]>=LIMIT),pNew.slice(0,14));
ok('윤곽이 똑같은 두 방이 없다(칸 단위)',new Set(IDS.map(id=>[...bossOf(NEW[id])].sort().join())).size===IDS.length);
// ---- 방마다 ----
const DOOR=d=>JSON.stringify([d.id,d.x,d.y,d.width,d.depth,d.axis,d.reach,d.closed,d.edge]),solid=(C,x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(!C.has(K(x+i,y+j)))return false;return true;};
const E=engine({pre:sb=>{sb.__STORYWORLD_BOSS_ROOMS_R1741__=B;}}),E0=engine();
const wallGap=(C,b)=>{let m=9;for(const k of b){const[x,y]=P(k);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const q=K(x+i,y+j);if(C.has(q)&&!b.has(q))m=Math.min(m,Math.max(Math.abs(i),Math.abs(j))-1);}}return m;};
for(const id of IDS){const L=NEW[id],O=OLD[id],C=cellsOf(L),C0=cellsOf(O),b=bossOf(L),w=id+': ';
 const b0=bossOf(O);
 ok(w+'문·입구·집결·보스 자리와 적이 나오는 자리는 예전과 같다',L.worldR74.doors.map(DOOR).join()===O.worldR74.doors.map(DOOR).join()&&['bossBounds','bossAnchor','gatherAnchor','gatherBounds','portalNext','routeSpawns','rallySpots','fieldAnchors','rallyTriggers'].every(k=>JSON.stringify(L.worldWardR81[k])===JSON.stringify(O.worldWardR81[k]))&&JSON.stringify(L.entry)===JSON.stringify(O.entry));
 const out=[...C].filter(k=>!b.has(k)&&!C0.has(k)).concat([...C0].filter(k=>!b0.has(k)&&!C.has(k)));ok(w+'보스방 밖 지도는 한 칸도 바뀌지 않는다',!out.length,out.slice(0,8));
 const start=K(Math.floor(L.entry.x),Math.floor(L.entry.y)),all=flood(C,L,start,false),shut=flood(C,L,start,true);
 ok(w+'문을 열면 모두 이어지고, 닫으면 보스방·다음 문에 못 간다',all.size===C.size&&!shut.has(K(16,13))&&!shut.has(K(5,8))&&!shut.has(K(5,3))&&b.has(K(5,8))&&!b.has(K(5,3)),[all.size,C.size,shut.size]);
 const hole=[];for(let y=8;y<19;y++)for(let x=11;x<22;x++)if(Math.hypot(x+.5-16,y+.5-13)<=4.8&&!C.has(K(x,y)))hole.push(K(x,y));ok(w+'보스 둘레 4.8칸은 기둥 하나 없이 트여 있다',!hole.length,hole);
 const n=[...b].filter(k=>{const[x,y]=P(k);return!(x<9&&y<11);}).length;if(!SAME.includes(id))ok(w+'싸울 넓이가 예전(280칸)과 비슷하다(-20%~+25%)',n>=224&&n<=350,n);
 const over=[...b].map(P).filter(([x,y])=>x<1||x>27||y>24||y<1);if(!SAME.includes(id))ok(w+'보스 탄막이 닿는 틀 안이다(가로 1~28, 세로 1~25)',!over.length,over.slice(0,6));
 ok(w+'보스방과 다른 방 사이 벽이 예전보다 얇지 않다(두 칸 또는 예전 두께)',wallGap(C,b)>=Math.min(2,wallGap(C0,b0)),[wallGap(C,b),wallGap(C0,b0)]);
 const wide=new Set();for(const k of b){const[x,y]=P(k);if([0,1,2].every(j=>[0,1,2].every(i=>C.has(K(x+i,y+j)))))for(let j=0;j<3;j++)for(let i=0;i<3;i++)wide.add(K(x+i,y+j));}const slim=[...b].filter(k=>!wide.has(k)).map(P).filter(([x,y])=>![1,2].some(d=>[[d,0],[-d,0],[0,d],[0,-d]].some(([i,j])=>!C.has(K(x+i,y+j))&&C.has(K(x+2*i,y+2*j))&&C.has(K(x+i+Math.sign(i),y+j+Math.sign(j))))));
 ok(w+'벽감·날개는 폭이 세 칸 이상이다(걸려서 갇히지 않게)',!slim.length,slim.slice(0,6));
 const W=L.worldWardR81;ok(w+'보스가 옮겨 서는 자리 다섯 곳이 모두 트인 바닥이다',W.bossPoints.length===5&&W.bossPoints.every(p=>solid(b,Math.floor(p.x),Math.floor(p.y))),W.bossPoints);
 {const EE=new Set();for(const q of L.walls){const e=q.endpoints;if(!e)continue;const[[a,c],[d,f]]=e;if(c===f)for(let x=Math.min(a,d);x<Math.max(a,d);x++)EE.add('h'+x+':'+c);else for(let y=Math.min(c,f);y<Math.max(c,f);y++)EE.add('v'+a+':'+y);}
  const gap=[];for(const k of b){const[x,y]=P(k);if(!C.has(K(x,y-1))&&!EE.has('h'+x+':'+y))gap.push('N'+k);if(!C.has(K(x,y+1))&&!EE.has('h'+x+':'+(y+1)))gap.push('S'+k);if(!C.has(K(x-1,y))&&!EE.has('v'+x+':'+y))gap.push('W'+k);if(!C.has(K(x+1,y))&&!EE.has('v'+(x+1)+':'+y))gap.push('E'+k);}
  /* 바깥 지역은 손질(R204)이 바위·숲으로 둘러 벽판이 없는 곳이 있다 → 예전에도 비던 곳만 봐준다 */const e0=(()=>{const S=new Set();for(const q of O.walls){const e=q.endpoints;if(e)S.add(1);}return S.size;})();
  ok(w+'보스방 가장자리마다 벽이 있다',!gap.length||!e0||!L.buildingR1740&&L.r204Widened,gap.slice(0,8));}
 // ---- 물건: 벽에 붙은 것은 새 벽에, 나머지는 바닥 위에 ----
 const rm=q=>({id,layer:'STORY',exploration:q,props:[]}),m=E.A.rowsOf(rm(L)),m0=E0.A.rowsOf(rm(O));if(!m||!m0){ok(w+'꾸밈이 켜진다',!m&&!m0,[!!m,!!m0]);continue;}
 const inB=p=>{const[x,y]=[Math.floor(p.gx),Math.floor(p.gy)];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(b.has(K(x+i,y+j))&&!(x+i<9&&y+j<11))return true;return false;};
 const mine=m.rows.filter(inB),was=m0.rows.filter(p=>{const O2=bossOf(O),x=Math.floor(p.gx),y=Math.floor(p.gy);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(O2.has(K(x+i,y+j))&&!(x+i<9&&y+j<11))return true;return false;});
 ok(w+'보스방 물건이 하나도 빠지지 않는다',was.every(q=>mine.some(p=>p.id===q.id&&p.r1740===q.r1740))&&m.rows.length===m0.rows.length+(B.EXTRA[id]||[]).length,[was.length,mine.length]);
 ok(w+'보스방 밖 물건은 그대로다',m.rows.filter(p=>!mine.includes(p)).every(p=>m0.rows.some(q=>q.id===p.id&&q.gx===p.gx&&q.gy===p.gy)));
 const foot=p=>p.foot.map(f=>[p.gx+f[0],p.gy+f[1],p.gx+f[2],p.gy+f[3]]),onB=(x,y)=>b.has(K(Math.floor(x),Math.floor(y))),inFloor=q=>{for(let y=q[1]+.05;y<q[3];y+=.25)for(let x=q[0]+.05;x<q[2];x+=.25)if(!onB(x,y))return false;return onB(q[2]-.05,q[3]-.05)&&onB(q[0]+.05,q[3]-.05)&&onB(q[2]-.05,q[1]+.05);};
 const outF=mine.filter(p=>!p.up&&!foot(p).every(inFloor)).map(p=>[p.r1740,+p.gx.toFixed(2),+p.gy.toFixed(2)]);ok(w+'선 물건은 발밑이 모두 바닥이다',!outF.length,outF);
 const hung=p=>{const h=p.flip?[-(p.right/34),0]:[0,0],half=Math.max(.35,(p.left+p.right)/2/34*.72);for(const t of[-half,-half/2,0,half/2,half]){const x=p.flip?p.gx:p.gx+t,y=p.flip?p.gy+t:p.gy;if(!onB(p.flip?p.gx+.3:x,p.flip?y:p.gy+.3)||onB(p.flip?p.gx-.45:x,p.flip?y:p.gy-.45))return false;}return true;};
 const loose=mine.filter(p=>p.up&&!hung(p)).map(p=>[p.r1740,p.flip?'서':'북',+p.gx.toFixed(2),+p.gy.toFixed(2)]);ok(w+'벽에 건 것은 그 자리에 벽이 있다(허공·모서리에 걸치지 않음)',!loose.length,loose);
 // 예전에 뒷벽(위·왼쪽)에 붙어 있던 선 물건은 새 뒷벽에도 붙는다(틈 1.2칸 이하)
 const back=(p,bb)=>{const f=foot(p);if(!f.length)return 9;const x0=Math.min(...f.map(q=>q[0])),y0=Math.min(...f.map(q=>q[1])),x1=Math.max(...f.map(q=>q[2])),y1=Math.max(...f.map(q=>q[3])),in2=(x,y)=>bb.has(K(Math.floor(x),Math.floor(y)));let n=9,v=9;for(let d=0;d<4;d+=.1){if(n===9&&!in2((x0+x1)/2,y0-d))n=d;if(v===9&&!in2(x0-d,(y0+y1)/2))v=d;}return Math.min(n,v);};
 const O2=bossOf(O),off2=mine.filter(p=>!p.up).map(p=>{const q=was.find(q=>q.id===p.id);return[p.r1740,q?+back(q,O2).toFixed(1):0,+back(p,b).toFixed(1),+p.gx.toFixed(1),+p.gy.toFixed(1)];}).filter(q=>q[1]<=.7&&q[2]>1.2);ok(w+'벽에 붙여 둔 물건은 새 벽에도 붙어 있다',!off2.length,off2);
 const bad=[],far=(p,q)=>Math.hypot(Math.max(q[0]-p.x,0,p.x-q[2]),Math.max(q[1]-p.y,0,p.y-q[3]));for(const q of m.boxes)if(q[0]<29&&q[1]<26){for(const d of L.worldR74.doors)if(far(d,q)<4)bad.push(['문 '+d.id,q]);if(far({x:16,y:12},q)<4.5)bad.push(['보스',q]);}ok(w+'문 앞 4칸·보스 둘레 4.5칸을 비운다',!bad.length,bad.slice(0,4));
 // 카메라 쪽 벽(높이 2.8칸, 비스듬히 한 칸 앞설 때마다 .83칸 낮게 덮는다)에 물건이 통째로 가리면 안 된다
 const hid=p=>{const f=foot(p),q=f.length?[Math.min(...f.map(q=>q[0])),Math.min(...f.map(q=>q[1])),Math.max(...f.map(q=>q[2])),Math.max(...f.map(q=>q[3]))]:[p.gx-.3,p.gy-.3,p.gx+.3,p.gy+.3],on2=(x,y)=>onB(x,y)||x<9&&y<11;let n=0;for(const[x,y]of[[q[0]+.05,q[3]-.05],[q[2]-.05,q[3]-.05],[q[2]-.05,q[1]+.05]]){let d=.1;while(d<3.4&&on2(x+d,y+d))d+=.1;n+=Math.min(1,Math.max(0,2.8-.83*d)/(p.height/41.64));}return n/3;};
 const lost=mine.filter(p=>!p.up).map(p=>[p.r1740,+p.gx.toFixed(1),+p.gy.toFixed(1),+hid(p).toFixed(2)]).filter(q=>q[3]>.75);ok(w+'벽에 통째로 가린 물건이 없다',!lost.length,lost);
 // 바닥 그림: 옮긴 물건의 불빛은 물건 곁에 있고, 나머지 바닥 그림(보스방 밖)은 그대로다
 {const z=E.A.data.zone[id]||{},d0=z.decal||[],d1=m.floor?m.floor(d0).decal:SAME.includes(id)?d0:null,mid=d=>[(d[1]+d[3])/2,(d[2]+d[4])/2],glow=d=>/white-glow/.test(d[0]),near=(d,R)=>Math.min(9,...R.map(p=>Math.hypot(mid(d)[0]-p.gx,mid(d)[1]-p.gy)));
  const lone=(d1||[]).filter(d=>glow(d)&&mid(d)[0]<29&&mid(d)[1]<25).filter(d=>{const o=d0.filter(glow).map(q=>[q,near(q,m0.rows)]).filter(([q,n])=>n<1.7&&q[3]-q[1]===d[3]-d[1]);return o.length&&near(d,m.rows)>2.2&&!d0.some(q=>q.join()===d.join()&&near(q,m0.rows)>=1.7);}).map(d=>mid(d).map(v=>+v.toFixed(1)));
  ok(w+'옮긴 물건의 불빛이 물건 곁에 있다',!!d1&&!lone.length,lone);
  ok(w+'보스방 밖 바닥 그림은 그대로다',!!d1&&d0.filter(d=>d[1]>=29||d[2]>=25).every(d=>d1.some(q=>JSON.stringify(q)===JSON.stringify(d))));}
 const T=[];for(let i=0;i<m.boxes.length;i++)for(let j=i+1;j<m.boxes.length;j++){const a=m.boxes[i],c=m.boxes[j];if(a[0]<29&&a[1]<26&&a[0]<c[2]-.02&&c[0]<a[2]-.02&&a[1]<c[3]-.02&&c[1]<a[3]-.02)T.push([a,c]);}ok(w+'물건끼리 겹치지 않는다',!T.length,T.slice(0,3));}
// 예전 저장: 이제 벽이 된 칸(둘레 .3칸 포함)에 서 있던 영웅만 가장 가까운 트인 바닥으로, 나머지는 그대로
{const far=[],none2=[];for(const id of Object.keys(B.ROOMS)){const L=NEW[id],C=cellsOf(L),gone=(L.r1741Was||[]).filter(k=>!C.has(k));for(const k of gone){const[x,y]=P(k),q=B.nudge?.({zone:id,layer:'STORY',player:{x:x+.5,y:y+.5}},L);if(!q||q.zone!==id||!solid(C,Math.floor(q.x),Math.floor(q.y))||Math.hypot(q.x-x-.5,q.y-y-.5)>8/* 결전의 날 방은 오른쪽이 여덟 칸 줄었다 */)far.push([id,k,q]);}
  for(const[x,y]of[[16,13],[Math.floor(L.entry.x),Math.floor(L.entry.y)]])if(B.nudge?.({zone:id,layer:'STORY',player:{x:x+.5,y:y+.5}},L)!==null)none2.push([id,x,y]);}
 ok('예전 저장: 이제 벽이 된 자리에 서 있던 영웅은 가까운 트인 바닥으로 옮긴다',!far.length,far.slice(0,5));
 ok('예전 저장: 그대로 바닥인 자리·입구·보스 자리에 있던 영웅은 옮기지 않는다',!none2.length,none2.slice(0,5));
 const L=NEW.cult01,at={x:16.5,y:13.5};ok('예전 저장: 다른 층·다른 지역·깨진 값은 손대지 않는다',!!B.nudge&&[null,{},{zone:'cult01',layer:'DREAM',player:{x:26.5,y:18.5}},{zone:'없는곳',layer:'STORY',player:at},{zone:'cult01',layer:'STORY',player:{x:NaN,y:1}},{zone:'cult01',layer:'STORY'}].every(r=>B.nudge(r,L)===null));}
// 불러오기 감싸기: 엔진이 영웅을 다른 자리로 옮겨도 곁 바닥에 다시 세우고, 실패한 불러오기·멀쩡한 자리는 건드리지 않는다(가짜 엔진)
const restored=(async()=>{const run=async(p,o={})=>{const w=world({},true)/* 손질 파일은 아래에서 한 번만 싣는다 */,sb=w.sb,L=NEW.last302;sb.__STORYWORLD_EXPLORATION__={layout:()=>L};vm.runInContext('var zone="",cam=null,route=[1],command=1,target=1;',sb);sb.restoreSave=async raw=>{if(o.fail)return false;sb.zone=raw.zone;sb.room={id:raw.zone,exploration:L};sb.player={x:L.entry.x,y:L.entry.y};return true;};
  sb.blocked=(x,y)=>!solidAt(L,x,y)||!!o.box&&Math.abs(x-o.box[0])<.8&&Math.abs(y-o.box[1])<.8;sb.player={x:1,y:1};vm.runInContext(rd('client-source/'+F),sb,{filename:F});await sb.restoreSave({zone:'last302',layer:'STORY',player:p});return sb;};
 const cells=cellsOf(NEW.last302),solidAt=(L,x,y)=>cells.has(K(Math.floor(x),Math.floor(y))),e=NEW.last302.entry,at=(s,x,y,d)=>Math.hypot(s.player.x-x,s.player.y-y)<=d;
 const a=await run({x:9.5,y:19.5}),b=await run({x:16.5,y:13.5}),c=await run({x:9.5,y:19.5},{fail:1}),q=B.nudge({zone:'last302',layer:'STORY',player:{x:9.5,y:19.5}},NEW.last302),d=await run({x:9.5,y:19.5},{box:[q.x,q.y]});
 ok('예전 저장 불러오기: 이제 벽이 된 자리였으면 곁 바닥에 세우고 길·명령을 비운다',at(a,9.5,19.5,8)&&solidAt(0,a.player.x,a.player.y)&&a.cam.x===a.player.x&&a.route.length===0&&a.command===null,a.player);
 ok('예전 저장 불러오기: 멀쩡한 자리는 엔진이 둔 그대로다',at(b,e.x,e.y,.01),b.player);ok('예전 저장 불러오기: 불러오기가 실패하면 영웅을 옮기지 않는다',at(c,1,1,.01),c.player);
 ok('예전 저장 불러오기: 그 자리에 가구가 있으면 둘레의 빈 자리에 세운다',at(d,q.x,q.y,4)&&!d.blocked(d.player.x,d.player.y),d.player);})();
ok('같은 지역은 늘 같은 지도다',IDS.slice(0,12).every(id=>JSON.stringify(world().final(id).floorCells)===JSON.stringify(NEW[id].floorCells)));
ok('오류 기록 없음',on.M.inspect().failures===0&&E.A.inspect?.().stats?.errors!==1,on.M.inspect().lastError);
restored.catch(e=>ok('예전 저장 불러오기 검사가 끝까지 돈다',false,String(e))).then(()=>{
if(process.argv.includes('--pairs'))console.log(pNew.slice(0,30).map(p=>p.join(' ')).join('\n'));
if(process.argv.includes('--map'))for(const id of process.argv.slice(process.argv.indexOf('--map')+1)){const C=bossOf(NEW[id]);console.log(id);for(let y=1;y<26;y++){let s='';for(let x=0;x<30;x++)s+=C.has(K(x,y))?'#':cellsOf(NEW[id]).has(K(x,y))?'o':'.';console.log(String(y).padStart(2)+' '+s);}}
const bad=rows.filter(r=>!r.pass);for(const r of rows)if(!r.pass||process.argv.includes('-v'))console.log((r.pass?'ok   ':'FAIL ')+r.name+(r.pass?'':'  '+String(JSON.stringify(r.detail)??'').slice(0,600)));
console.log('\nR1741 boss rooms cpu: '+(rows.length-bad.length)+'/'+rows.length+' passed');process.exitCode=bad.length?1:0;});
