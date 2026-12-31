// R4015 남은 2D 소품 정리(기억 석상 안 나오게 · 불꽃 · 줄에 매인 미카엘라 · 오르골) — CPU 검사(화면 검증 아님, GPU·실기기·자연 플레이 미검증).
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const{ROOT,SRC,RT,rd,engine,world,webp}=require('../r1620/lib.cjs'),FILE='left2d-r4015.js',KEY='storyworld.r4015.left2d',G='__STORYWORLD_LEFT2D_R4015__';
let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||d===undefined?'':' :: '+String(JSON.stringify(d)).slice(0,600)));};
const J=JSON.stringify,sha=b=>crypto.createHash('sha256').update(b).digest('hex'),html=rd(path.join(RT,'index.html')),tag=f=>html.indexOf('<script src="./'+f+'"></script>'),src=f=>rd(path.join(SRC,f));
const store=(pref,more={})=>({getItem:k=>k===KEY?pref:(more[k]??null),setItem(){}});
function mod(pref=null){const sb={console,localStorage:store(pref)};sb.window=sb;vm.createContext(sb);try{const s=src(FILE);if(s)vm.runInContext(s,sb,{filename:FILE});}catch(e){console.log('  load error',String(e));}return sb[G]||null;}
const M=mod(),FILES=M?.files||[],man=new Map(JSON.parse(rd(path.join(ROOT,'r96/runtime-manifest.json'))).files.map(f=>[f.path,f.sha256]));

console.log('① 배포 연결');
ok('배포 사본·목록 해시·태그(꾸밈 틀보다 앞)',!!src(FILE)&&rd(path.join(RT,FILE))===src(FILE)&&man.get(FILE)===sha(Buffer.from(src(FILE)))&&tag(FILE)>0&&tag(FILE)<tag('samong-set-r1620.js'));
ok('새 그림이 모두 있고 목록 해시와 같다',FILES.length>=27&&FILES.every(f=>{const p=path.join(RT,f);return /^assets\/r4015\//.test(f)&&fs.existsSync(p)&&man.get(f)===sha(fs.readFileSync(p));}),FILES.length);
ok('새 그림은 모두 합쳐 2.5MB 이하',FILES.length>0&&FILES.reduce((a,f)=>a+(webp(path.join(RT,f))?.[2]||9e9),0)<=2.5*1048576,FILES.reduce((a,f)=>a+(webp(path.join(RT,f))?.[2]||0),0));
ok('공개 검증 목록·CI 검사 줄',rd(path.join(ROOT,'scripts/verify-r96-public.py')).includes("'"+FILE+"'")&&rd(path.join(ROOT,'.github/workflows/pages.yml')).includes('node r96/qa/r4015/r4015-cpu-check.cjs'));
ok('옛 그림 파일은 하나도 지우지 않는다(사용자: 지우기 전에 드라이브에)',['assets/r161/sculpture/memory-fragment.webp',...[0,1,2,3,4,5,6,7].flatMap(i=>['assets/r378/orgel-'+i+'.webp','assets/r378/table-orgel-'+i+'.webp'])].every(f=>fs.existsSync(path.join(RT,f))&&man.has(f)));
ok('흐림·그림자 필터를 쓰지 않는다',!!src(FILE)&&!/drop-shadow|blur\(|shadowBlur/.test(src(FILE)));

console.log('② 기억 석상');
// 실제 r161·r170 을 최소 전역으로 돌린다: 방에 석상 소품이 놓이는지, F 구역에 조각 적이 서는지
const cells=[];for(let x=0;x<40;x++)for(let y=0;y<40;y++)cells.push([x,y]);
function samong({pref=null,mode='F',on=true,things=true,enemies=null,x={}}={}){
 const mk=i=>({id:'m'+i,name:'무명실 인형',nativeId:'n1',path:'a.webp',x:20+i%5,y:20+(i/5|0),hp:100,maxHp:100,damage:10,spawnState:'active',samongSurvival:true});
 const sb={console,Math,JSON,Date,Set,Map,WeakMap,WeakSet,Object,Array,Number,String,Boolean,Symbol,Error,Promise,isFinite,performance:{now:()=>0},setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:false}),
  document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{},getContext:()=>null}),head:{appendChild(){}},body:{appendChild(){}},addEventListener(){}},localStorage:store(pref),addEventListener(){},Image:class{},
  time:10,started:true,layer:'DREAM',W:1280,H:720,zoom:1,loading:false,modal:null,storyScene:null,uid:0,effects:[],hazards:[],projectiles:[],cam:{x:20,y:20},player:{x:4,y:4,hp:100,maxHp:100},
  project:(x,y)=>({x:x*34,y:y*17}),actorHeight:()=>60,attackPower:()=>40,blocked:()=>false,readyImage:p=>({image:{src:p,naturalWidth:100,naturalHeight:100}}),ensureImages:()=>Promise.resolve(),
  ctx:new Proxy({},{get:(o,k)=>k in o?o[k]:()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)}),
  tick(){sb.time+=.5;return'tick';},drawProp(p){(sb.drawn||(sb.drawn=[])).push(p.id);},drawEnemy(){},drawEffect(){},enterRegion:async()=>true,
  __STORYWORLD_MOB_RULES_R2680__:{noThings:()=>things,kept:()=>null},__STORYWORLD_SAMONG_ZONES_R115__:{zone:()=>({id:'z',kind:mode==='explore'?'explore':'combat',mode:mode.length===1?mode:undefined})}};
 sb.room={id:'last302',layer:'DREAM',props:[],enemies:enemies||Array.from({length:12},(_,i)=>mk(i)),samongR103:{key:'S-01',zone:'sz115-S01-5',...x},exploration:{entry:{x:4,y:4},floorCells:cells}};
 sb.window=sb;vm.createContext(sb);const run=f=>vm.runInContext(src(f),sb,{filename:f});if(on&&src(FILE))run(FILE);run('samong-r161.js');run('combat-r170.js');
 for(let i=0;i<8;i++)sb.tick();return{sb,room:sb.room,sculpt:sb.room.props.filter(p=>p.r161Sculpture),tower:sb.room.enemies.filter(e=>e.r170Tower),fill:sb.room.enemies.filter(e=>e.r1206Fill)};}
{const old=samong({on:false});ok('검사 전제: 옛 판에서는 F 구역에 석상 적 하나와 채움 몹 다섯이 선다',old.tower.length===1&&old.fill.length===5&&old.room.samongR103.r173Need===1,[old.tower.length,old.fill.length,old.room.samongR103.r173Need]);
 const oldE=samong({on:false,mode:'explore'});ok('검사 전제: 옛 판에서는 탐색 방에 장식 석상이 하나 놓인다',oldE.sculpt.length===1,oldE.sculpt.length);
 for(const mode of['F','B','D','G','H','C','explore'])for(const things of[true,false]){const s=samong({mode,things});ok(mode+(things?'':'(조형물 적 켬)')+': 석상이 소품으로도 적으로도 나오지 않는다',s.sculpt.length===0&&s.tower.length===0,[s.sculpt.length,s.tower.length]);}
 const f=samong();ok('F: 석상 자리까지 그 방 몹 여섯이 대신 서고, 문은 석상을 기다리지 않는다',f.fill.length===6&&f.room.samongR103.r173Need===0&&f.fill.every(e=>e.hp>0&&e.path==='a.webp'),[f.fill.length,f.room.samongR103.r173Need]);
 for(let i=0;i<20;i++)f.sb.tick();ok('F: 시간이 지나도 채움은 한 번뿐',f.sb.room.enemies.filter(e=>e.r1206Fill).length===6);
 const keep=samong({enemies:[{id:'r170:tower:last302:0',name:'세뇌당한 기억의 조각',x:9,y:9,hp:50,maxHp:50,damage:1,r170Tower:{art:'assets/r161/sculpture/memory-fragment.webp',h:170,next:99,casts:0,summoned:0,snap:'{}'}},{id:'m1',name:'무명실 인형',nativeId:'n1',path:'a.webp',x:20,y:20,hp:9,maxHp:9,damage:1,spawnState:'active'}],x:{r173Need:1,r173Towers:1,r173PlacedKey:'last302:sz115-S01-5'}});
 ok('이미 석상이 선 방을 이어도 석상은 사라지고 몹은 남는다',keep.tower.length===0&&keep.room.enemies.some(e=>e.id==='m1'),keep.room.enemies.map(e=>e.id));
 const off=samong({pref:'{"statue":false}'});ok('끄면({"statue":false}) 옛 석상으로 돌아간다',off.tower.length===1&&off.fill.length===5,[off.tower.length,off.fill.length]);}
// 문 조건·안내 글
{const atlas={path:'a.webp',width:8,height:8,sha256:'0',styles:Object.fromEntries(['garden','domestic','clinical','forge'].map(k=>[k,{floorRect:[0,0,1,1],wallRect:[0,0,1,1]}]))};
 const zones=(pref,on=true)=>{const sb={console,Math,JSON,Date,Set,Map,Object,Array,Number,String,Boolean,Symbol,Error,performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout,StoryArtR74:{atlases:{materials:atlas}},document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},localStorage:store(pref)};
  sb.window=sb;vm.createContext(sb);for(const f of[...(on&&src(FILE)?[FILE]:[]),'samong-text-r103.js','samong-zones-r115-data.js','samong-zones-r115.js'])vm.runInContext(src(f),sb,{filename:f});return sb.__STORYWORLD_SAMONG_ZONES_R115__;};
 const Z=zones(null),Z0=zones(null,false),Zf=zones('{"statue":false}'),all=Object.values(Z.chapters).flat().filter(z=>z.mode==='F'),r=x=>({samongR103:x,enemies:[]});
 ok('F 구역이 그대로 있다(개수·처치 66)',all.length>=10&&all.length===Object.values(Z0.chapters).flat().filter(z=>z.mode==='F').length&&all.every(z=>z.goal.kills===66),all.length);
 ok('F: 석상이 선 채 저장된 방이라도 석상 때문에 문이 막히지 않는다',all.every(z=>[{},{r173Need:1},{r173Need:6,r173Broken:2}].every(x=>Z.done(r(x),{...z,goal:{},lead:null,clues:[]}))));
 ok('F: 처치 수를 채우기 전에는 여전히 닫혀 있다',all.every(z=>!Z.done(r({}),{...z,lead:null,clues:[]})));
 ok('F: 살아 있는 보스가 있으면 닫혀 있다',!Z.done({samongR103:{},enemies:[{hp:5,boss:true}]},{...all[0],goal:{},lead:null,clues:[]}));
 const T=[{},{r173Need:1},{r173Need:0}].map(x=>Z.hudText(r(x),all[0]));ok('F: 안내 글에 석상·조각 깨기가 없고 처치 수가 있다',T.every(t=>!/기억의 조각|조각 깨기|조각 \d+개/.test(J(t))&&/처치 \d+ \/ 66/.test(t.text)&&/66마리/.test(t.unlock)&&!!t.sub),T);
 ok('끄면 옛 문 조건과 글',!Zf.done(r({r173Need:1}),{...all[0],goal:{},lead:null,clues:[]})&&/기억의 조각/.test(Zf.hudText(r({r173Need:1}),all[0]).text)&&/조각 깨기/.test(Zf.hudText(r({}),all[0]).sub));
 const o=Object.values(Z.chapters).flat().filter(z=>z.mode!=='F'),o0=new Map(Object.values(Z0.chapters).flat().map(z=>[z.id,z]));ok('다른 구역의 글은 그대로',o.every(z=>J(Z.hudText(r({}),z))===J(Z0.hudText(r({}),o0.get(z.id)))));}

console.log('③ 불꽃');
const E=engine({base:{[G]:M}}),E0=engine(),D=E.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,D0=E0.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,W=world();
const isFire=q=>/^s[45]_fire\d/.test(q?.[0]||'')&&q[3]?.seq,where=d=>Object.entries(d.zone).flatMap(([id,z])=>(z.props||[]).map((q,i)=>[id,i,q]).filter(a=>isFire(a[2])));
const F0=where(D0),F1=where(D);
const room=id=>{const L=W.layoutOf(id);return{id,layer:'DREAM',props:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}};};
ok('검사 전제: 타는 불꽃이 여러 방에 있다',F0.length>=15&&new Set(F0.map(a=>a[0])).size>=3,F0.length);
ok('불꽃의 수·차례·자리·높이는 그대로',F1.length===F0.length&&F0.every(([id,i,q],k)=>{const b=F1[k];return b[0]===id&&b[1]===i&&b[2][1]===q[1]&&b[2][2]===q[2]&&['up','s','w','flip'].every(o=>b[2][3][o]===q[3][o]);}));
ok('모든 불꽃이 새 그림 열여섯 칸으로 탄다(옛 칸이 섞이지 않는다)',F1.length>0&&F1.every(([,,q])=>q[3].seq.length===16&&new Set(q[3].seq).size===16&&q[3].seq.every(k=>/^assets\/r4015\//.test(D.atlas[D.art[k]?.[0]]?.[0]||''))),F1[0]);
ok('한 불꽃의 칸은 크기·원점·발밑이 모두 같다(타면서 자리가 흔들리지 않는다)',F1.every(([,,q])=>new Set(q[3].seq.map(k=>J((D.art[k]||[]).slice(3)))).size===1));
{const size=(d,k)=>{const a=d.art[k],s=d.atlas[a[0]][3];return[a[3]/s,a[4]/s,a[5]/s,a[6]/s];};const off=F1.map(([,,q],i)=>[q[0],size(D0,F0[i][2][3].seq[0]),size(D,q[3].seq[0])]).filter(([,a,b])=>Math.abs(b[3]/a[3]-1)>.3||b[0]>a[0]*1.7||b[0]<a[0]*.6||b[1]-b[3]>a[1]-a[3]+9);
 ok('불꽃의 키는 옛것의 0.7~1.3배, 폭은 1.7배 안, 발밑 아래로 더 처지지 않는다',F1.length>0&&!off.length,off.slice(0,4));}
ok('막는 네모·빛 자료는 그대로',Object.keys(D0.zone).every(id=>['solid','lamp','vig','glow','ribbon','clue'].every(k=>J(D.zone[id][k])===J(D0.zone[id][k]))));
ok('불꽃의 발밑 네모(막힘)도 그대로',F1.every(([,,q],i)=>J(D.art[q[0]][7])===J(D0.art[F0[i][2][0]][7])&&J(D.art[q[3].seq[0]][7])===J(D0.art[F0[i][2][0]][7])));
ok('보랏빛 방(S04)은 보랏빛 그림, 다른 방은 붉은 그림',F1.every(([,,q])=>/^s4/.test(q[0])===/violet/.test(D.atlas[D.art[q[3].seq[0]]?.[0]]?.[0]||'')));
{const deep=(E,id)=>E.A.rowsOf(room(id)).rows,bad=[];let n=0;for(const id of new Set(F1.map(a=>a[0]))){const a=deep(E0,id),b=deep(E,id);for(const p of b)if(/^r4015_s[45]_fire|^s[45]_fire/.test(p.r1620)&&p.seq){const q=a.find(v=>v.id===p.id);n++;if(!q||Math.abs(q.bx-p.bx)>1e-6||Math.abs(q.by-p.by)>1e-6||J(q.front)!==J(p.front))bad.push([p.id,q?.bx,p.bx,q?.front,p.front]);}}
 ok('불꽃의 앞뒤 차례(가림)는 옛것과 같다(앞의 액자·장작을 불이 덮지 않는다)',n>=15&&!bad.length,[n,bad.length,...bad.slice(0,2)]);}
{const id='sz115-S04-13',r=room(id),play=(o={})=>{const e=engine({ready:()=>true,...o,base:{[G]:M,...(o.base||{})}}),row=e.A.rowsOf(r).rows.filter(p=>p.seq);return{e,row,draw(p,t){e.sb.time=t;e.sb.room=r;e.sb.cam={x:p.gx,y:p.gy};e.sb.player.x=p.gx+3;e.sb.player.y=p.gy+3;e.log.frames.length=0;e.sb.drawProp(p);return e.log.frames;}};};
 const a=play(),p=a.row[0],ids=[];let one=true;for(let t=20;t<22.7;t+=1/60){const f=a.draw(p,t);one&&=f.length===1;ids.push(f[0]?.rect.join());}const ch=ids.filter((v,i)=>i&&v!==ids[i-1]).length;
 ok('불꽃 하나는 한 장면에 그림 한 번(옛것과 같은 값)',one);ok('두 바퀴(2.7초) 동안 1초에 12칸씩 열여섯 칸을 모두 지난다',new Set(ids).size===16&&Math.abs(ch/2.7-12)<=1,[new Set(ids).size,ch/2.7]);
 const st=a.row.map(p=>a.draw(p,33)[0]?.rect.join());ok('이웃한 불꽃은 같은 칸을 함께 밟지 않는다',a.row.length>=3&&new Set(st).size>=Math.min(a.row.length,3),st);
 const s=play({base:{settings:{reducedMotion:true}}});ok("'움직임 줄이기'면 멎는다",new Set([1,1.3,2,5].map(t=>s.draw(s.row[0],t)[0]?.rect.join())).size===1);
 const w=play({ready:()=>false});w.draw(w.row[0],5);ok('그림이 아직이어도 멈추지 않는다',w.e.A.inspect().stats.errors===0);}

console.log('④ 줄에 매인 미카엘라');
const RG='sz115-RG-11';{const z=D.zone[RG],z0=D0.zone[RG],i=z0.props.findIndex(q=>q[0]==='rg_michaela'),q=z.props[i];
 ok('같은 차례·같은 자리에 새 그림 스무 칸',i>=0&&q[1]===12.1&&q[2]===11.3&&q[3]?.seq?.length===20&&q[3].seq.every(k=>/^assets\/r4015\//.test(D.atlas[D.art[k]?.[0]]?.[0]||'')),q);
 ok('나머지 소품은 글자 하나까지 그대로',J(z.props.filter((_,k)=>k!==i))===J(z0.props.filter((_,k)=>k!==i)));
 const a=D.art[q[3]?.seq?.[0]]||[],a0=D0.art.rg_michaela,k=D.atlas[a[0]]?.[3],k0=D0.atlas[a0[0]][3];ok('키는 옛 그림의 0.85~1.2배, 발밑 네모는 그대로',a[6]/k/(a0[6]/k0)>.85&&a[6]/k/(a0[6]/k0)<1.2&&J(a[7])===J(a0[7]),[a[6]/k,a0[6]/k0]);
 const r=room(RG),e=engine({ready:()=>true,base:{[G]:M}}),R=e.A.rowsOf(r).rows,m=R.find(p=>p.seq&&/michaela/.test(p.r1620)),w=R.find(p=>p.r1620==='wire'),w0=E0.A.rowsOf(r).rows.find(p=>p.r1620==='wire');
 if(!m){ok('움직이는 미카엘라가 방에 놓인다',false);}else{
 ok('줄 열둘은 그대로 같은 문에 매여 있다',w.wire[5].length===12&&w.wire[5].every((v,i)=>J(v.slice(3))===J(w0.wire[5][i].slice(3))));
 // 줄의 손쪽 끝은 그 순간 그려지는 칸의 손끝(그림 안의 칠해진 자리)에 붙어 있어야 한다
 const at=t=>{e.sb.time=t;e.sb.room=r;e.sb.cam={x:m.gx,y:m.gy};e.sb.player.x=16;e.sb.player.y=16;e.log.frames.length=0;e.sb.drawProp(m);return m.seq.findIndex(c=>J([...c.frame.assetFrame.sourceRect])===J(e.log.frames[0]?.rect));};
 const T=[0,.13,.9,1.7,2.41,3.3,7.77,30.02],tip=(t,j)=>[...e.A.motion.wire(w.wire,j,t)[0]],out=[];for(const t of T){const f=at(t),A=D.art[q[3].seq[f]],K=D.atlas[A[0]][3];for(let j=0;j<12;j++){const[x,y,h]=tip(t,j),px=A[5]+((x-m.gx)-(y-m.gy))*34*K,py=A[6]+((x-m.gx)+(y-m.gy))*17*K-h*41.64*K;if(!(px>=-1&&py>=-1&&px<=A[3]+1&&py<=A[4]+1&&(px<A[3]*.2||px>A[3]*.8)&&py<A[4]*.45))out.push([t,j,Math.round(px),Math.round(py)]);}}
 ok('줄의 손쪽 끝은 어느 순간에나 그림 속 손끝 자리에 있다',!out.length,out.slice(0,5));
 ok('팔이 움직이면 줄도 따라 움직인다',new Set(T.map(t=>J(tip(t,0)))).size>=4);
 ok('서쪽 문 줄은 화면 왼손, 북쪽 문 줄은 화면 오른손에서 나온다',[0,1,2,3,4,5].every(j=>{const[x,y]=tip(1,j);return(x-m.gx)-(y-m.gy)<-.4;})&&[6,7,8,9,10,11].every(j=>{const[x,y]=tip(1,j);return(x-m.gx)-(y-m.gy)>.4;}));
 const s=engine({ready:()=>true,base:{[G]:M,settings:{reducedMotion:true}}}),sw=s.A.rowsOf(r).rows.find(p=>p.r1620==='wire');ok("'움직임 줄이기'면 첫 칸에 멎고 줄도 첫 칸 손끝",J([...s.A.motion.wire(sw.wire,3,5)[0]])===J([...s.A.motion.wire(sw.wire,3,0)[0]])&&J([...s.A.motion.wire(sw.wire,3,9)[0]])===J(tip(0,3)));}
 ok('다른 방의 줄은 그대로',Object.keys(D0.zone).every(id=>id===RG||J(D.zone[id].wire)===J(D0.zone[id].wire)));}
ok('불꽃·미카엘라 말고 다른 방 자료는 글자 하나까지 그대로',Object.keys(D0.zone).every(id=>id===RG||F0.some(a=>a[0]===id)||J(D.zone[id])===J(D0.zone[id])));
{const e=engine({base:{[G]:mod('{"flame":false,"michaela":false}')}});ok('끄면 옛 불꽃과 옛 미카엘라',J(e.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__.zone)===J(D0.zone));}

console.log('⑤ 오르골');
{const T=M?.tower?.(),B=M?.table?.(),dim=L=>new Set((L||[]).map(f=>(webp(path.join(RT,f))||[]).slice(0,2).join('x')));
 ok('오르골탑은 열여섯 칸, 탁자 오르골은 여덟 칸, 칸마다 크기가 같다',T?.frames.length===16&&B?.frames.length===8&&dim(T.frames).size===1&&dim(B.frames).size===1&&FILES.length>0&&[...T.frames,...B.frames].every(f=>FILES.includes(f)),[T?.frames.length,B?.frames.length]);
 const h=src('michaela-heart-r948.js'),b=src('music-box-r378.js');ok('오르골탑·쉼터 오르골이 이 표를 묻고, 없으면 옛 그림을 쓴다',/__STORYWORLD_LEFT2D_R4015__\?\.tower\?\.\(\)/.test(h)&&/assets\/r378\/orgel-/.test(h)&&/__STORYWORLD_LEFT2D_R4015__\?\.table\?\.\(\)/.test(b)&&/table-orgel-/.test(b));
 ok('끄면({"orgel":false}) 옛 그림',mod('{"orgel":false}')?.tower()===null&&mod('{"orgel":false}')?.table()===null);
 ok('탁자 오르골의 화면 크기는 옛것과 비슷하다(높이 55~72, 폭 60~100)',B?.height>=55&&B.height<=72&&(()=>{const[w,hh]=webp(path.join(RT,B.frames[0]))||[0,1];const v=B.height*w/hh;return v>=60&&v<=100;})(),B&&[B.height]);
 ok('한 바퀴는 1.2~3초',T&&T.step*T.frames.length>=1.2&&T.step*T.frames.length<=3&&B.step*B.frames.length>=1.2&&B.step*B.frames.length<=3);}
{const S=require('../r1740/lib.cjs').engine().A,z=S.data.zone.dreamRest,o={id:'r378:orgel:dreamRest',path:'x',x:19.5,y:13.5,visible:true,autoTargetEligible6:false,r80PresentationOnly:true,kind:'orgel',r378Orgel:true};
 ok('쉼터의 오르골 탁자는 방 꾸밈(R1740)이 숨기지 않는다(단추는 되는데 물건이 안 보이던 버그)',!!z&&S.hideOf(o,z)===false);ok('회귀: 쉼터의 다른 일반 장식은 그대로 숨긴다',S.hideOf({...o,id:'r80:x',r378Orgel:undefined},z)===true);}
console.log((bad?'실패 '+bad+' / ':'통과 ')+(n-bad)+'/'+n);process.exit(bad?1:0);
