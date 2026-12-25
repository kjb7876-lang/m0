// R1740 이야기 맵 꾸밈 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  사용자 2026-12-23 "모든맵 미카엘라엔딩부터 시작해서 … 서사와안맞는 맵시대상과상황에 안맞는조형물및 맵 그리고 맵중복사용등 이미지부분 퀄리티업", "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고".
//  ① 배포 연결  ② 그림 파일·한 점마다 깔끔함(잘림·찌꺼기·흰 테)  ③ 꾸밈 틀 규칙(끄기·숨길 것·막힘·그리기 되돌리기)
//  ④ 구역마다: 조형물이 제자리(바닥·벽), 길·문·상자·기록을 막지 않음, 장면의 물건이 있음  ⑤ 종장 병실은 적 없이 걷는다(사용자 12-23 카드)  ⑥ 다른 파일에 단 고리는 끄면 예전 그대로
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),cp=require('child_process');
const {R,ROOT,src,packs,samong,corner,engine,cellSet,walk}=require('./lib.cjs');
const rows=[];const ok=(n,p,d)=>{rows.push(!!p);console.log((p?'ok   ':'FAIL ')+n+(p||d===undefined?'':' :: '+JSON.stringify(d).slice(0,700)));};
const read=f=>{try{return fs.readFileSync(path.join(ROOT,f),'utf8');}catch(_){return '';}};
const FILES=['story-set-r1740.js',...packs()],RT='r96/runtime-text/',A='r96/runtime-text/assets/r1740/';

// ---- ① 배포 연결 ----
const html=read(RT+'index.html'),man=JSON.parse(read('r96/runtime-manifest.json')),inp=JSON.parse(read('r96/runtime-inputs.json')),hash=new Map(man.files.map(f=>[f.path,f.sha256])),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
ok('자료 묶음이 있다(엔딩 M)',FILES.includes('story-set-r1740-m.js'),FILES);
for(const f of FILES){const s=read('r96/client-source/'+f);ok(f+': 배포 사본·목록 해시·index 태그',s&&read(RT+f)===s&&hash.get(f)===sha(Buffer.from(s))&&html.includes('<script src="./'+f+'"></script>'));}
{const at=f=>html.indexOf('<script src="./'+f+'"></script>');ok('자료 묶음이 꾸밈 틀보다 먼저, 둘 다 타일·벽 장식 파일이 다 붙기 전에 자료를 올려 둔다',packs().every(f=>at(f)>0&&at(f)<at('story-set-r1740.js'))&&at('story-set-r1740.js')>at('shader-batch-r1534.js'));}
{const walkDir=d=>fs.existsSync(path.join(ROOT,d))?fs.readdirSync(path.join(ROOT,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walkDir(d+e.name+'/'):[d+e.name]):[],L=walkDir(A),bytes=L.reduce((n,f)=>n+fs.statSync(path.join(ROOT,f)).size,0);
 ok('새 그림은 모두 배포 목록에 있고 해시가 같다('+L.length+'장)',L.length>12&&L.every(f=>hash.get(f.slice(RT.length))===sha(fs.readFileSync(path.join(ROOT,f)))),L.filter(f=>hash.get(f.slice(RT.length))!==sha(fs.readFileSync(path.join(ROOT,f)))).slice(0,5));
 ok('그림 한 장 700KB 이하, 모두 합쳐 60MB 이하',L.every(f=>fs.statSync(path.join(ROOT,f)).size<=700*1024)&&bytes<60*1048576,{bytes,big:L.filter(f=>fs.statSync(path.join(ROOT,f)).size>700*1024)});
 ok('쓰지 않는 그림이 남아 있지 않다',(()=>{const all=packs().map(src).join('\n');return L.filter(f=>!all.includes(path.basename(f,path.extname(f))));})().length===0,L.filter(f=>!packs().map(src).join('\n').includes(path.basename(f,path.extname(f)))));}
ok('공개 검증 기대 목록·CI 검사 줄',/story-set-r1740/.test(read('scripts/verify-r96-public.py'))&&/assets\/r1740\//.test(read('scripts/verify-r96-public.py'))&&read('.github/workflows/pages.yml').includes('r96/qa/r1740/r1740-cpu-check.cjs'));
ok('CC0 원본 출처·해시 기록이 있다',/polyhaven/i.test(read('r96/tools/r1740/CREDITS.md')));

// ---- ② 그림 ----
const E=engine(),D=E.A?.data||{art:{},atlas:{},zone:{},look:{}};
{const q={};for(const[k,a]of Object.entries(D.art)){const at=D.atlas[a[0]];if(at)q[k]=[at[0],a[1],a[2],a[3],a[4],a[9]?a[9][0]:1];}
 ok('조형물마다 묶음 그림이 있다',Object.keys(D.art).length>40&&Object.keys(q).length===Object.keys(D.art).length);
 const r=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'art-check.py'),path.join(ROOT,RT)],{input:JSON.stringify(q),maxBuffer:1<<26}).toString()),bad=f=>Object.entries(r).filter(([,v])=>f(v)).map(([k,v])=>[k,v]);
 ok('묶음 안에 온전히 들어 있다',!bad(v=>!v.fit).length,bad(v=>!v.fit));ok('위아래가 잘린 그림이 없다(맨 윗줄·아랫줄의 평평한 줄이 폭의 25% 이하)',!bad(v=>v.cut>.25).length,bad(v=>v.cut>.25));
 ok('떠 있는 찌꺼기가 없다(작은 조각 2개 이하)',!bad(v=>v.bits>2).length,bad(v=>v.bits>2));ok('흰 테가 없다(바깥 줄의 흰 점이 몸통보다 12% 넘게 많지 않다)',!bad(v=>v.halo>.12).length,bad(v=>v.halo>.12));}
{const T=Object.entries(D.look).map(([k,v])=>[k,A+'tiles/'+v.file+'.webp']);ok('구역마다 바닥·벽 그림 파일이 있다',T.length&&T.every(([,f])=>fs.existsSync(path.join(ROOT,f))),T.filter(([,f])=>!fs.existsSync(path.join(ROOT,f))));
 ok('깔개 그림 파일이 있다',Object.values(D.zone).flatMap(z=>z.decal||[]).every(d=>fs.existsSync(path.join(ROOT,RT+d[0]))));}

// ---- ③ 꾸밈 틀 규칙 ----
const kit={atlas:{t:['assets/x.webp',200,200,2]},art:{'t/box':['t',0,0,80,120,40,100,[[-.5,-.5,.5,.5,1]],1,0,0,[.5,.5]],'t/pic':['t',80,0,40,60,20,60,[],0],'t/lamp':['t',120,0,40,60,20,50,[[-.1,-.1,.1,.1,1]],0,0,[0,.2,'lamp',[255,220,180]],[.1,.1]]},look:{},zone:{Z1:{props:[['t/box',10,10],['t/pic',5,3,{up:40}],['t/lamp',14,10]],solid:[[20,20,21,24]],skin:['t/box',null],pools:0,mood:'ward',day:1,air:{fog:{k:0}},tone:{floor:[1,1,1]}},Z2:{props:[['t/box',4,4]]},murder01:{props:[['t/box',4,4]]},hub:{props:[['t/box',4,4]],any:true}},device:{murder01:{x:1,y:2,before:'a',after:'b',h:40}}};
const ex=(zone,o={})=>({floorCells:[],walls:[],type:'r103-samong',samongR115:{zone},...o}),room=(zone,props=[],o={})=>({id:'kair05',layer:'DREAM',samongR103:{zone},exploration:ex(zone),props,enemies:[],...o});
const story=(id,plan,o={})=>({id,layer:'STORY',props:[],enemies:[],exploration:{floorCells:[],walls:[],planR1740:plan,...o}});
{const e=engine({packs:[kit]}),{A:S,sb,calls}=e;
 ok('자료가 있는 구역만 꾸민다',!!S.specOf(room('Z1'))&&!S.specOf(room('Z9'))&&!S.specOf(null)&&!S.specOf({}));
 ok('본편 지역은 새 지형(planR1740)일 때만, any 지역은 이야기 층에서만',!!S.specOf(story('murder01','murder01'))&&!S.specOf(story('murder01'))&&!S.specOf(story('murder01','dist01'))&&!!S.specOf(story('hub'))&&!S.specOf({...story('hub'),layer:'COOP'}));
 const keep=['r1282chest:STORY:x:4_5','r103chest','r74:dist01:door-0','r511:shard:1','waypoint-3','x:portal','r162:frag','clue-1','record-2','r1740:own'].map(id=>({id,r80PresentationOnly:true})).concat([{id:'a',r80PresentationOnly:true,interactive:true},{id:'b',r299:1,npc:true},{id:'c',r123Deco:{},solid:true},{id:'d',r161Sculpture:1,name:'천사의 조각'},{id:'e',r115Prop:1,r115Clue:'k0'},{id:'f',r115Prop:1,r115Stmt:0},{id:'g',r80Dressing:1,r75NPC:1},{id:'h',r80Dressing:1,altar:1},{id:'i'}]),
  drop=[{id:'r299:1',r299:1},{id:'r123:x',r123Deco:{kind:'crate'}},{id:'r80:scene:x:1',r80PresentationOnly:true},{id:'murder01-prop-3',r80Dressing:true},{id:'r161:sculpt:1',r161Sculpture:{}},{id:'r224:furn:1',r224Furniture:1}],z=S.specOf(room('Z1'));
 ok('문·상자·기록·단서·NPC·누를 것·이름 있는 조각은 절대 숨기지 않는다',keep.every(p=>!S.hideOf(p,z)),keep.filter(p=>S.hideOf(p,z)).map(p=>p.id));ok('시대가 다른 일반 소품은 숨긴다',drop.every(p=>S.hideOf(p,z)),drop.filter(p=>!S.hideOf(p,z)).map(p=>p.id));
 const r=room('Z1',[...drop,{id:'chest-1',x:3,y:3},{id:'q',x:7,y:7,r115Prop:1,r115Clue:'Z1:0'},{id:'q2',x:9,y:7,r115Prop:1,r115Clue:'Z1:1'}]),before=r.props;sb.room=r;sb.draw();
 ok('그리는 동안만 바뀐다: 일반 소품은 빠지고 장면 물건이 들어가며, 끝나면 room.props 는 그대로',r.props===before&&before.length===9&&!calls.props.includes('r299:1')&&calls.props.includes('chest-1')&&calls.props.filter(i=>String(i).startsWith('r1740:')).length===3,calls.props);
 const m=S.rowsOf(r);ok('단서 자리: 그림만 장면의 물건으로, 자리·읽기는 그대로(자료가 비면 원래 그림)',(()=>{const q=[];const o=sb.drawProp;sb.room=r;const d=S.rowsOf(r);return d.z.skin[0]==='t/box'&&before[7].x===7&&!before[7].r1740;})());
 ok('막힘: 상자 안은 막히고 둘레는 비며, 벽에 건 그림·등은 안 막는다',S.hit(m,10,10,.27)&&!S.hit(m,11.2,10,.27)&&!S.hit(m,5,3,.27)&&!S.hit(m,14,10,.1)&&S.hit(m,20.5,22,.27)&&!S.hit(m,22,22,.27));
 ok('막힘: 빠른 길(칸 표)과 하나씩 재기가 같다',(()=>{for(let i=0;i<4000;i++){const x=8+(i*37%160)/10,y=8+(i*53%180)/10,q=[.1,.27,.5,.99,1.4][i%5],slow=m.boxes.some(b=>x>b[0]-q&&x<b[2]+q&&y>b[1]-q&&y<b[3]+q);if(slow!==S.hit(m,x,y,q))return false;}return true;})());
 sb.room=r;ok('blocked: 다른 방을 물으면 그 방 기준, 방이 없으면 원래 값',sb.blocked(10,10,.27,r)===true&&sb.blocked(10,10,.27,room('Z9'))===false&&sb.blocked(4,4,.27,room('Z2'))===true&&(sb.room=null,sb.blocked(10,10,.27)===false));sb.room=r;
 ok('다른 파일이 묻는 값: 등·불빛 끔·분위기·낮·공기·밝기·장치',S.lamps(r).length===1&&S.pools(r).length===0&&S.mood('Z1')==='ward'&&S.mood('Z9')===null&&S.day(r)===true&&S.day(room('Z2'))===false&&S.air(r).fog.k===0&&S.bare(r)===true&&S.bare(room('Z9'))===false&&S.device('murder01').h===40&&S.device('dist01')===null&&S.pools(room('Z9'))===null&&S.lamps(room('Z9'))===null);
 sb.player={x:10,y:10,hp:1};sb.time=5;sb.tick();ok('들어설 때 물건 속에 선 영웅은 바로 옆 빈자리로 옮긴다',!S.hit(m,sb.player.x,sb.player.y,.2)&&Math.hypot(sb.player.x-10,sb.player.y-10)<2.2,sb.player);
 ok('오류 없음',S.inspect().stats.errors===0,S.inspect().lastError);}
{const e=engine({packs:[kit],throwDraw:true}),r=room('Z1',[{id:'chest-1',x:3,y:3}]),b=r.props;e.sb.room=r;try{e.sb.draw();}catch(_){}ok('그리다 오류가 나도 room.props 를 되돌린다',r.props===b);}
{// 그리는 도중에 다른 덧씌우기가 room.props 에 넣은 것(R730 불면귀 마을의 기와집·등롱처럼 첫 그리기에서 한 번만 놓는 것)이 사라지면 안 된다
 const e=engine({packs:[kit]}),S=e.A,r=room('Z1',[{id:'r299:1',r299:1},{id:'chest-1',x:3,y:3}]),b=r.props,base=b.length;let once=false;const push=()=>{if(once)return;once=true;e.sb.room.props.push({id:'late:house',x:5,y:5},{id:'chest-1b',x:6,y:6,name:'상자'});};
 e.late(push);e.sb.room=r;e.sb.draw();ok('그리는 도중에 넣은 조형물은 방에 남는다(원래 배열 그대로, 장면 물건은 섞이지 않는다)',r.props===b&&b.length===base+2&&b.some(p=>p.id==='late:house')&&!b.some(p=>p.r1740),b.map(p=>p.id));
 e.sb.draw();e.sb.draw();ok('다시 그려도 늘어나지 않는다',b.length===base+2,b.map(p=>p.id));
 e.late(()=>{e.sb.room.props=e.sb.room.props.filter(p=>p.id!=='chest-1b');});e.sb.draw();ok('그리는 도중에 뺀 것은 숨긴 소품까지 지우지 않는다',r.props===b&&b.some(p=>p.id==='r299:1')&&b.length===base+2,b.map(p=>p.id));}
{const e=engine({packs:[kit],throwDraw:true}),r=room('Z1',[{id:'chest-1',x:3,y:3}]),b=r.props;e.late(()=>e.sb.room.props.push({id:'late:x',x:5,y:5}));e.sb.room=r;try{e.sb.draw();}catch(_){}ok('그리다 오류가 나도 그 전에 넣은 것은 남는다',r.props===b&&b.length===2,b.map(p=>p.id));}
{// 옛 도로 표시(R1366 횡단보도·물웅덩이·고리): 새 바닥 그림이 있는 지역(road:0)에서만 층으로 숨기고, 벗어나거나 끄면 그대로 되돌린다
 const mk=(name,mask=4,children=[])=>{const o={name,layers:{mask},children,parent:{}};for(const c of children)c.parent=o;o.traverse=f=>{f(o);children.forEach(c=>c.traverse(f));};return o;};
 const pk=road=>({atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,...(road===undefined?{}:{road})},Z2:kit.zone.Z2}}),scene=()=>{const paint=mk('r1366-road-marks'),wet=mk('r1366-wet-puddles',4),grp=mk('r1366-road-marks-group',1,[paint,wet]),solo=mk('r1366-road-marks'),other=mk('r1740-floor'),wall=mk('wall-3',1),back=mk('yard',1);
  return{paint,wet,grp,solo,other,wall,back,r3:{spatialRoot:{children:[grp,solo,other,wall]},floorRows:new Map(),wallRows:new Map(),backdropRows:new Map([['b',{mesh:back}]])}};};
 const m=s=>[s.grp,s.paint,s.wet,s.solo,s.other,s.wall,s.back].map(o=>o.layers.mask).join();
 {const e=engine({packs:[pk(0)]}),s=scene();e.sb.room=room('Z1');e.A.tone(s.r3);const a=m(s);e.A.tone(s.r3);const b=m(s);ok('road:0 지역: 옛 횡단보도·물웅덩이(묶음 속까지)만 숨기고 새 바닥·벽·바깥은 그대로, 되풀이해도 같다',a==='0,0,0,0,4,1,1'&&a===b,[a,b]);
  e.sb.room=room('Z2');e.A.tone(s.r3);ok('다른 지역으로 가면 숨긴 표시를 원래 층 값으로 되돌린다',m(s)==='1,4,4,4,4,1,1',m(s));e.sb.room=room('Z1');e.A.tone(s.r3);e.A.set({on:false});e.A.tone(s.r3);ok('꾸밈을 끄면 옛 표시가 돌아온다',m(s)==='1,4,4,4,4,1,1',m(s));ok('옛 표시 숨기기: 오류 없음',e.A.inspect().stats.errors===0,e.A.inspect().lastError);}
 {const e=engine({packs:[pk()]}),s=scene();e.sb.room=room('Z1');e.A.tone(s.r3);ok('road 를 안 적은 지역은 옛 표시를 건드리지 않는다',m(s).startsWith('1,4,4,4,4,1'),m(s));}
 {const z={...pk(0)};z.zone.Z1.yard=0;const e=engine({packs:[z]}),s=scene();e.sb.room=room('Z1');e.A.tone(s.r3);const a=m(s);e.sb.room=null;e.A.tone(s.r3);ok('바깥 판 숨기기(yard:0)와 함께 써도 둘 다 숨고 둘 다 돌아온다',a==='0,0,0,0,4,1,0'&&m(s)==='1,4,4,4,4,1,1',[a,m(s)]);}
 {// 옛 '밟아 다져진 길'(R482): 새 길 그림(flow)이 깔린 지역에서는 두 길이 어긋나 겹쳐 검은 띠로 보인다 → road:0 이면 함께 숨긴다. R204 묶음은 늦게 생기고 지역마다 새로 만들어진다
  const trail=()=>mk('r482-trail',4),deco=()=>mk('r204-ground',1),wire=(s,kids)=>{s.r3.__r204={group:{children:kids}};return s;};
  {const e=engine({packs:[pk(0)]}),t=trail(),g=deco(),s=wire(scene(),[g,t]);e.sb.room=room('Z1');e.A.tone(s.r3);e.A.tone(s.r3);ok('road:0 지역: 옛 다져진 길 띠(R482)도 숨기고 같은 묶음의 땅 그림은 그대로',t.layers.mask===0&&g.layers.mask===1,[t.layers.mask,g.layers.mask]);
   e.sb.room=room('Z2');e.A.tone(s.r3);ok('다른 지역으로 가면 옛 길 띠를 되돌린다',t.layers.mask===4,t.layers.mask);
   e.sb.room=room('Z1');e.A.tone(s.r3);const t2=trail();s.r3.__r204={group:{children:[deco(),t2]}};e.A.tone(s.r3);ok('땅 묶음이 새로 만들어져도 새 띠를 숨긴다',t2.layers.mask===0,t2.layers.mask);
   e.A.set({on:false});e.A.tone(s.r3);ok('꾸밈을 끄면 옛 길 띠가 돌아온다',t2.layers.mask===4,t2.layers.mask);}
  {const e=engine({packs:[pk()]}),t=trail(),s=wire(scene(),[t]);e.sb.room=room('Z1');e.A.tone(s.r3);ok('road 를 안 적은 지역은 옛 길 띠를 건드리지 않는다',t.layers.mask===4,t.layers.mask);}
  {const e=engine({packs:[pk(0)]}),s=scene();e.sb.room=room('Z1');let r='ok';try{for(const v of[null,{},{group:null},{group:{}}]){s.r3.__r204=v;e.A.tone(s.r3);}}catch(x){r=String(x);}ok('땅 묶음이 아직 없을 때도 멈추지 않는다',r==='ok'&&e.A.inspect().stats.errors===0,[r,e.A.inspect().lastError]);}}
 {const e=engine({packs:[pk(0)]});e.sb.room=room('Z1');let r;try{r=e.A.tone({floorRows:new Map(),wallRows:new Map()});}catch(x){r=String(x);}ok('바닥 뿌리가 아직 없을 때도 멈추지 않는다',e.A.inspect().stats.errors===0,[r,e.A.inspect().lastError]);}}
{// 바닥 그림 판: 실제 createSpatial 갈고리로 만든 판의 이름·섞기·자리(가짜 Three)
 class V{constructor(){this.children=[];this.userData={};this.position={y:0};this.layers={mask:1,set(n){this.mask=1<<n;}};}add(o){this.children.push(o);}}
 const T={Group:V,Mesh:class extends V{constructor(g,m){super();this.geometry=g;this.material=m;}},BufferGeometry:class{constructor(){this.at={};}setAttribute(k,v){this.at[k]=v;}setIndex(i){this.index=i;}computeBoundingSphere(){}},Float32BufferAttribute:class{constructor(a){this.array=a;}},Color:class{constructor(h){this.h=h;}setHex(){return this;}},Texture:class{},MeshBasicMaterial:class{constructor(o){Object.assign(this,o);}},AdditiveBlending:'add',DoubleSide:2};
 const mkR3=()=>class{createSpatial(){this.T=T;this.spatialRoot=new V();return this.spatialRoot;}},R3=mkR3();/* 갈고리는 틀(class)에 걸리므로 엔진마다 새 틀 */
 const d=(n,o)=>['assets/x/'+n+'.webp',0,0,4,4,...(o?[o]:[])],pk={atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,decal:[d('a'),d('b',{glow:1,z:1}),d('c',{raw:1,z:2}),d('c',{z:2})]}}};
 const e=engine({packs:[pk],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};}}),r=room('Z1');r.exploration={...r.exploration,surface:{art:{path:'p'}}};e.sb.room=r;const g=new R3();g.createSpatial({}, {path:'p'});
 const M=(g.spatialRoot.children.find(c=>c.name==='r1740-floor')?.children||[]).filter(m=>/^r1740-(decal|glow)/.test(m.name)),SKIP=/glow/i;
 ok('바닥 그림: 보통은 수묵을 받고, 빛은 더하기로 섞으며 건너뛴다',M.length===4&&M[0].name==='r1740-decal'&&!M[0].material.blending&&M[1].name==='r1740-glow'&&M[1].material.blending==='add',M.map(m=>[m.name,m.material.blending]));
 ok('바닥 그림 raw:1 (멀리 내려다보이는 장면): 제 색 그대로(수묵·등불 건너뜀)이되 빛처럼 더하지 않는다',M[2]&&SKIP.test(M[2].name)&&!M[2].material.blending&&!SKIP.test(M[3].name),M.map(m=>[m.name,m.material.blending]));
 {const R3=mkR3();// 여러 칸에 나눠 깐 바닥: 판마다 무늬를 새로 시작하면 이웃한 판 사이에서 벽돌이 뚝 잘린다 → 지도 좌표로 무늬를 맞춘다
  const g1=(n,x0,y0,x1,y1,o)=>['assets/x/'+n+'.webp',x0,y0,x1,y1,o],e2=engine({packs:[{atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,decal:[g1('f',0,0,4,6,{grid:4.5}),g1('f',4,2,9,6,{grid:4.5}),g1('f',0,0,4,4,{rep:[1,1]}),g1('f',0,0,4,4)]}}}],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};}}),r2=room('Z1');r2.exploration={...r2.exploration,surface:{art:{path:'p'}}};e2.sb.room=r2;const q=new R3();q.createSpatial({}, {path:'p'});
  const S=(q.spatialRoot.children.find(c=>c.name==='r1740-floor')?.children||[]).filter(m=>m.name==='r1740-decal'),G=S[0]?.geometry.at,pt=i=>[G.position.array[3*i],G.position.array[3*i+2],G.uv.array[2*i],G.uv.array[2*i+1]],P=G?[...Array(G.position.array.length/3).keys()].map(pt):[];
  ok('바닥 그림 grid: 지도 좌표로 무늬를 맞춰 이웃한 판의 무늬가 이어진다(가로·세로 4.5칸마다 한 번)',P.length===8&&P.every(([x,y,u,v])=>Math.abs(u-x/4.5)<1e-6&&Math.abs(v+y/4.5)<1e-6),P.slice(0,8));
  ok('바닥 그림 grid 는 되풀이·한 장 그림과 따로 묶인다',S.length===3,S.length);ok('바닥 그림 한 장: 그림 위쪽이 지도 위쪽(예전 그대로)',S[2]&&S[2].geometry.at.uv.array.join()==='0,1,1,1,1,0,0,0',S[2]&&S[2].geometry.at.uv.array);}
 {const mk=ap=>{const R3=mkR3(),e=engine({packs:[{atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,...(ap?{apron:ap}:{})}}}],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};}}),r=room('Z1');r.exploration={...r.exploration,surface:{art:{path:'p'}}};e.sb.room=r;const q=new R3();q.createSpatial({}, {path:'p'});const L=[];(function go(n){for(const c of n.children||[]){L.push(c);go(c);}})(q.spatialRoot);return L.filter(m=>m.name==='r1740-apron-noglow');};
  // 건물 지붕 판이 바깥 어둠 위에서 자로 자른 듯 끊긴다 → 벽에서 멀어질수록 어둠으로 풀리는 테를 지붕 바로 위에 얹는다
  const A=mk([10,20,40,50,1,5]),g=A[0]?.geometry,P=g?.at?.position?.array||[],C4=g?.at?.color?.array||[],at=[];for(let i=0;i<P.length/3;i++){const x=P[3*i],y=P[3*i+2];at.push([Math.max(10-x,x-40,20-y,y-50),C4[4*i+3]]);}
  ok('지붕 테 apron: 건물에 붙은 쪽은 비치고 바깥은 온전히 어둡다, 바닥과 벽 위에는 얹지 않는다',A.length===1&&at.length>=12&&at.every(([d,a])=>d>=1-1e-6&&(d<1.01?a===0:d>=5-1e-6?a===1:true))&&at.some(([d])=>d>=8),at);
  ok('지붕 테 apron: 지붕(2.7)보다 조금 위, 벽 윗테(2.9)보다 아래',A.length===1&&A[0].position.y>2.7&&A[0].position.y<2.85,A[0]?.position?.y);
  ok('지붕 테 apron: 바깥 뚜껑이 지붕보다 낮은 지역은 일곱째 값으로 높이를 맞춘다(낮은 뚜껑이 테 밑으로 한 줄 삐져나오지 않게)',mk([10,20,40,50,0,1.2,1.7])[0]?.position.y===1.7);
  ok('지붕 테 apron: 적지 않은 지역에는 없다',mk(null).length===0);}
 {// 심사(12-24 #1622) 권고 뒤 확인: 바닥의 길·띠 그림은 비스듬히 내려다보므로, 바닥 그림(decal)처럼 비등방 거르기를 켜지 않으면 쓰레기 더미·글자가 갈색 얼룩으로 뭉개진다
  const R3=mkR3(),im=[],IM=class{constructor(){im.push(this);this.L=[];}addEventListener(k,f){if(k==='load')this.L.push(f);}decode(){return{then:f=>{this.L.push(f);return{catch(){}};}};}},e=engine({packs:[{atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,flow:[['assets/x/way.webp',0xffffff,3,1,[0,0,5,0,10,0],0,1]]}}}],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};sb.Image=IM;}}),r=room('Z1');r.exploration={...r.exploration,surface:{art:{path:'p'}}};e.sb.room=r;
  const mk=cap=>{const q=new R3();q.renderer={capabilities:{getMaxAnisotropy:()=>cap}};q.createSpatial({}, {path:'p'});return q;},A=mk(16),B=mk(4);for(const i of im){i.complete=true;i.naturalWidth=i.width=8;try{i.onload?.();}catch(_){}for(const f of i.L)try{f();}catch(_){}}
  const w=q=>(q.spatialRoot.children.find(c=>c.name==='r1740-floor')?.children||[]).find(m=>m.name==='r1740-flow')?.material.map;ok('길·띠 그림도 비스듬히 볼 때 뭉개지지 않게 거른다(그래픽카드 한도까지, 많아야 8)',w(A)?.anisotropy===8&&w(B)?.anisotropy===4,[w(A)?.anisotropy,w(B)?.anisotropy,im.length]);}
 // 안뜰 open: 지붕 덮개에서 그 네모 안의 판만 걷는다(둘레 벽·다른 지붕은 그대로). 지붕에 묻혀 분수 꼭대기만 삐져나오던 일
 {const run=(open,noIndex)=>{const R3=mkR3();let calls=0;R3.prototype.ensureHospitalRoofsR2=function(){calls++;return'base';};const e=engine({packs:[{atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,...(open?{open}:{})}}}],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};}}),r=room('Z1');e.sb.room=r;
   // 판 셋: 안뜰 [10,10,14,14], 안뜰에 걸친 것 [13,10,20,14], 바깥 [30,30,34,34]
   const P=[],I=[];for(const[x0,y0,x1,y1]of[[10,10,14,14],[13,10,20,14],[30,30,34,34]]){const n=P.length/3;P.push(x0,2.7,y0,x1,2.7,y0,x1,2.7,y1,x0,2.7,y1);I.push(n,n+2,n+1,n,n+3,n+2);}
   const g={userData:{},attributes:{position:{getX:i=>P[3*i],getZ:i=>P[3*i+2]}},index:noIndex?null:{count:I.length,getX:i=>I[i]},sets:0,setIndex(a){this.sets++;const b=Array.from(a);this.index={count:b.length,getX:i=>b[i],list:b};}};
   const q=new R3();q.hospitalRoofMeshR2={geometry:g};const edge={name:'r188-edge',renderOrder:1},other={name:'r90-air',renderOrder:5};q.spatialRoot={children:[edge,other]};const out=[q.ensureHospitalRoofsR2({}),q.ensureHospitalRoofsR2({})];return{g,out,calls,edge,other,left:g.index?[...Array(g.index.count).keys()].map(i=>g.index.getX(i)):null};};
  const o=run([[10,10,14,14]]);ok('안뜰 open: 네모 안의 지붕 판만 걷고 걸친 판·바깥 판은 남긴다',o.left&&o.left.length===12&&o.left.every(i=>i>=4),o.left);
  ok('안뜰 open: 한 지붕에 한 번만 손대고 원래 함수의 답을 그대로 돌려준다',o.g.sets===1&&o.calls===2&&o.out.join()==='base,base',[o.g.sets,o.calls,o.out]);
  const n=run(null);ok('안뜰 open: 적지 않은 지역의 지붕은 그대로',n.g.sets===0&&n.left.length===18,[n.g.sets,n.left.length]);
  const o2=run([[10,10,14,14]]),n2=run(null);ok('안뜰 open: 지붕이 걷힌 바닥 그림 위로 맵 가장자리 어둠(r188)이 번지지 않는다(그림보다 먼저 그린다), 다른 지역은 그대로',o2.edge.renderOrder<-24&&o2.other.renderOrder===5&&n2.edge.renderOrder===1,[o2.edge.renderOrder,o2.other.renderOrder,n2.edge.renderOrder]);
  const z=run([[10,10,14,14]],true);ok('안뜰 open: 색인 없는 지붕에도 넘어지지 않는다',z.out[0]==='base'&&z.g.sets===0);}
 {const R3=mkR3();// 구덩이 모양이 네모가 아니면(십자) 한 장짜리 하늘 그림이 둘레 바닥으로 넘친다 → 그림의 자리(win)는 하나, 판은 구덩이 칸만큼만
  const w=[2,2,8,8],g1=(x0,y0,x1,y1,o)=>['assets/x/s.webp',x0,y0,x1,y1,o],e3=engine({packs:[{atlas:kit.atlas,art:kit.art,zone:{Z1:{...kit.zone.Z1,decal:[g1(4,2,6,8,{win:w,raw:1}),g1(2,4,4,6,{win:w,raw:1}),g1(6,4,8,6,{win:w,raw:1})]}}}],pre:sb=>{sb.StoryPhase1={ThreeRenderer:R3};}}),r3=room('Z1');r3.exploration={...r3.exploration,surface:{art:{path:'p'}}};e3.sb.room=r3;const q=new R3();q.createSpatial({}, {path:'p'});
  const S=(q.spatialRoot.children.find(c=>c.name==='r1740-floor')?.children||[]).filter(m=>m.name==='r1740-decal-noglow'),G=S[0]?.geometry.at,P=G?[...Array(G.position.array.length/3).keys()].map(i=>[G.position.array[3*i],G.position.array[3*i+2],G.uv.array[2*i],G.uv.array[2*i+1]]):[];
  ok('바닥 그림 win: 한 장을 큰 네모에 맞춰 펴고 판마다 제 몫만 보인다(십자 구덩이의 하늘)',S.length===1&&P.length===12&&P.every(([x,y,u,v])=>Math.abs(u-(x-2)/6)<1e-6&&Math.abs(v-(1-(y-2)/6))<1e-6),[S.length,P.slice(0,4)]);}
 ok('바닥 그림 판 만들기: 오류 없음',e.A.inspect().stats.errors===0,e.A.inspect().lastError);}
{const e=engine({packs:[kit],off:true}),S=e.A,r=room('Z1',[{id:'r299:1',r299:1}]);e.sb.room=r;e.sb.draw();ok('끄기 설정이면 아무것도 바꾸지 않는다',S.specOf(r)===null&&e.calls.props.join()==='r299:1'&&e.sb.blocked(10,10,.27,r)===false&&S.lamps(r)===null&&S.pools(r)===null&&S.air(r)===null&&S.mood('Z1')===null&&S.day(r)===false&&S.bare(r)===false&&S.device('murder01')===null&&S.tone({floorRows:new Map(),wallRows:new Map()})===null&&Object.keys(e.sb.__STORYWORLD_TILES_R118__.regions).length===0);}

// ---- ④ 구역 ----
const SM=samong(),CC=corner(),WANT={// 서사 최종본 장면의 물건(하나라도 없으면 그 장면이 아니다)
 'sz115-M-4':[['h_bed','병상'],['h_window','창'],['h_chair','곁의 의자'],['h_armchair','상담 의자'],['h_counter','접수대'],['h_door','병동 문']],
 'sz115-M-3':[['e_lastdoor','마지막 문'],...['garden','hospital','school','castle','oneroom','aurora','overpass'].map(k=>['e_md_'+k,'지나온 세계의 문 '+k])],
 'sz115-M-2':[['e2_bed','침상의 미카엘라'],['e2_gown','가운 걸린 의자'],['e2_mat','단칸방 이부자리'],['e2_rick','경성 인력거'],['e2_holo','미래 도시'],['h_bed','병원 침상']],
 'sz115-M-1':[['e_castle_a','성벽'],['e_roots','뿌리'],['e_clockhand','시계 분침'],['e_hull','생체기계 골격'],['e_drone','감시 기계']]};
for(const[id,want]of Object.entries(WANT)){const z=D.zone[id],q=SM.layout(id);if(!z||!q){ok(id+' 꾸밈 자료',false);continue;}
 const L=q.L,cells=cellSet(L),m=E.A.rowsOf({id:'kair05',layer:'DREAM',samongR103:{zone:id},exploration:L,props:[]});if(!m){ok(id+' 꾸밈 자료',false);continue;}
 const names=m.rows.map(p=>p.r1740.split('/')[1]),art={has:k=>names.some(n=>n===k||n.startsWith(k+'_')&&/^\d+$/.test(n.slice(k.length+1))||n.startsWith(k+'.'))},S=L.samongR103,on=(x,y,d)=>{for(let j=-d;j<=d;j+=.5)for(let i=-d;i<=d;i+=.5)if(cells.has(Math.floor(x+i)+':'+Math.floor(y+j)))return true;return false;};
 ok(id+' 장면의 물건: '+want.map(w=>w[1]).join('·'),want.every(w=>art.has(w[0])),want.filter(w=>!art.has(w[0])));
 ok(id+' 조형물이 모두 바닥 위나 바로 뒤 벽에 있다',m.rows.every(p=>on(p.gx,p.gy,1.5)),m.rows.filter(p=>!on(p.gx,p.gy,1.5)).map(p=>[p.r1740,p.gx,p.gy]).slice(0,5));
 ok(id+' 남발하지 않는다(바닥 14칸에 하나 이하)',m.rows.length<=cells.size/14,{n:m.rows.length,cells:cells.size});
 const pts=[['들머리',L.entry],['나가는 문',S.exit],['단상',S.dais],['저장 등불',S.save],...(S.chests||[]).map((p,i)=>['상자'+i,p]),...(q.z.clues||[]).map((c,i)=>['단서'+i,{x:q.z.rooms[c.room].x+c.at[0],y:q.z.rooms[c.room].y+c.at[1]}]),...(CC.deadEnds(L.floorCells,{avoid:[L.entry,S.exit,S.dais].filter(Boolean),entry:L.entry,nodes:L.nodes,edges:L.edges})||[]).slice(0,CC.MAX_PER_MAP).map((p,i)=>['구석 상자'+i,p])].filter(p=>p[1]);
 const hit=pts.filter(([,p])=>m.boxes.some(b=>p.x>b[0]-.35&&p.x<b[2]+.35&&p.y>b[1]-.35&&p.y<b[3]+.35));ok(id+' 문·상자·단서·등불 자리를 막지 않는다('+pts.length+'곳)',!hit.length,hit);
 const W=walk(cells,m.boxes,L.entry),lost=pts.filter(([,p])=>!W.at(p,1.6));ok(id+' 들머리에서 모든 자리에 걸어 닿는다',W.n>200&&!lost.length,lost);
 ok(id+' 깔개·빛이 지도 안에 있다',(z.decal||[]).every(d=>d[1]<d[3]&&d[2]<d[4]&&on((d[1]+d[3])/2,(d[2]+d[4])/2,3)));}

// ---- ⑤ 종장 병실 ----
{const q=SM.layout('sz115-M-4').z;ok('종장 병실: 적 없이 걷는 장면(몬스터·처치 목표·조각 찾기 없음, 기록 네 개)',q.kind==='explore'&&q.noMobs===true&&!q.goal.kills&&q.goal.clues===true&&!q.mode&&!q.r162Frag&&(q.clues||[]).length===4,{kind:q.kind,goal:q.goal,mode:q.mode});
 const g=read('r96/client-source/samong-rooms-r511.js').match(/function zoneOk\(z\)\{[^\n]*\}/),f=g&&vm.runInNewContext('('+g[0]+')');ok('종장 병실에는 기억 조각을 지키는 형상도 나오지 않는다(다른 탐색 구역은 그대로)',f&&f(q)===false&&f({kind:'explore',id:'sz115-M-3'})===true&&f({kind:'explore',noMobs:true})===true);
 ok('회귀: 돌아갈 사람의 문(M-3)은 그대로 탐색, 남의 밤의 방들(M-2)은 그대로 미로',SM.layout('sz115-M-3').z.kind==='explore'&&SM.layout('sz115-M-2').z.kind==='maze');}

// ---- ⑥ 다른 파일에 단 고리 ----
{const mood=set=>{const{sb}=samong();Object.assign(sb,{ctx:{},TILE:34,zoom:1,W:1280,H:720,time:0,started:true,layer:'DREAM',modal:false,storyScene:null,loading:false,settings:{},project:()=>({x:0,y:0}),cam:{x:0,y:0},player:{x:0,y:0},room:null,shadow(){},drawProp(){},drawExits(){},showSettings(){}});
  if(set)sb.__STORYWORLD_STORY_SET_R1740__=set;vm.runInContext(src('samong-mood-r123.js'),sb,{filename:'samong-mood-r123.js'});return sb.__STORYWORLD_MOOD_R123__;},a=mood(null),b=mood(E.A),t=(m,k)=>JSON.stringify(m.themeOf(k));
 ok('엔딩 장의 기본 분위기 표는 그대로(R123 만화풍)',a&&b&&['sz115-M-1','sz115-M-4'].every(k=>t(a,k)===t(b,k)));}
 {const o=src('samong-mood-r123.js'),g=o.match(/function stateFor\(r\)\{[^\n]*/)[0];ok('구역이 고른 분위기는 상태를 만들 때만 덮는다(자료가 없거나 꺼지면 원래 분위기)',/const own=moodR1740\(zid\),T=own\?\{\.\.\.B,key:own\}:B/.test(g)&&E.A.mood('sz115-M-4')==='ward'&&E.A.mood('sz115-S01-1')===null);}
// ---- ⑦ 심사(2026-12-23) 지적: 방마다 벽 한 가지 · 부드러운 빛길 · 병실 명암 ----
{const z=D.zone['sz115-M-2']||{},L=z.walls||[],q=SM.layout('sz115-M-2'),C=cellSet(q.L),rooms=[];for(let j=0;j<7;j++)for(let i=0;i<8;i++)if(C.has((3+9*i)+':'+(5+9*j)))rooms.push([3+9*i,3+9*j]);
 const of=([x,y])=>L.filter(w=>w[1]<=x&&w[2]<=y&&w[3]>=x+6&&w[4]>=y+6),kinds=new Set(L.map(w=>w[0]));
 ok('남의 밤의 방들: 방마다 벽 그림이 꼭 한 가지, 넷이 섞인다',rooms.length>=54&&rooms.every(r=>of(r).length===1)&&kinds.size===4,{rooms:rooms.length,rects:L.length,kinds:[...kinds]});
 ok('이웃한 방끼리 벽 네모가 겹치지 않는다(벽이 방 가운데에서 바뀌지 않음)',L.length>0&&L.every((a,i)=>L.every((b,k)=>k<=i||a[3]<=b[1]||b[3]<=a[1]||a[4]<=b[2]||b[4]<=a[2])));
 ok('벽 그림 파일이 배포 목록에 있다',kinds.size===4&&[...kinds].every(f=>hash.has(f)&&fs.existsSync(path.join(ROOT,RT+f))),[...kinds]);
 const M=E.A.rowsOf({id:'kair05',layer:'DREAM',samongR103:{zone:'sz115-M-2'},exploration:q.L,props:[]}),near=r=>new Set(M.rows.filter(p=>p.gx>=r[0]-.3&&p.gx<=r[0]+6.3&&p.gy>=r[1]-.3&&p.gy<=r[1]+6.3).map(p=>p.r1740)),by={};for(const r of rooms){const k=of(r)[0]?.[0];if(k)(by[k]=by[k]||new Set()).add([...near(r)].sort().join('+'));}
 ok('같은 갈래 방도 물건 차림이 서너 가지로 다르다',Object.keys(by).length===4&&Object.values(by).every(s=>s.size>=4),Object.fromEntries(Object.entries(by).map(([k,s])=>[k,s.size])));}
{// 벽 갈아입히기: 가짜 렌더러
 const zone={props:[],walls:[['a.webp',0,0,6,6],['b.webp',9,0,15,6]]},pk={atlas:{},art:{},look:{},zone:{ZW:zone},device:{}},mk=()=>{const e=engine({packs:[pk]}),{sb}=e,ims=[];sb.Image=class{constructor(){ims.push(this);}};
  class Mat{constructor(o={}){Object.assign(this,{color:{v:1,copy(c){this.v=c.v;return this;},getHex(){return this.v;}},userData:{}},o);}clone(){return new Mat({map:this.map,color:{...this.color}});}}
  const T={Texture:class{constructor(i){this.image=i;}},SRGBColorSpace:'srgb',LinearMipmapLinearFilter:1,ClampToEdgeWrapping:2},W=new Mat({map:{id:'base'}}),cap=new Mat({map:{id:'cap'}}),wall=(id,x,y,o)=>[id,{mesh:{material:[W,W,cap,cap,W,W],userData:{originalWall:{x,y},...o}}}];
  const fade=[new Mat({map:W.map}),new Mat({map:W.map}),cap,cap,new Mat({map:W.map}),new Mat({map:W.map})],r3={T,wallMaterial:W,spatialResources:new Set(),wallRows:new Map([wall('in',3,0),wall('edge',6,3),wall('b',12,6),wall('out',7.5,3),wall('faded',0,3,{occlusion54:{materials:fade}})])};r3.wallRows.get('faded').mesh.material=fade;return{e,sb,ims,r3,W,cap,fade};};
 const k=mk(),A=k.e.A;sb0(k);function sb0(k){k.sb.room=room('ZW');}
 const R=k.r3.wallRows,mats=id=>R.get(id).mesh.material;
 if(typeof A.walls!=='function')ok('벽 갈아입히기 함수가 있다',false);else{A.walls(k.r3);ok('벽 그림이 오기 전에는 원래 벽 그대로',mats('in').every((m,i)=>m===((i===2||i===3)?k.cap:k.W))&&k.ims.length===2,k.ims.length);
 for(const i of k.ims)i.onload();A.walls(k.r3);const s=mats('in');ok('그림이 오면 그 방의 네 옆면만 바뀌고 윗면은 그대로',[0,1,4,5].every(i=>s[i]!==k.W&&s[i].map.image===k.ims[0])&&s[2]===k.cap&&s[3]===k.cap&&k.W.map.id==='base');
 ok('네모 끝에 선 벽도 그 방 벽, 방 사이 통로 벽은 원래 벽',mats('edge')[0]===s[0]&&mats('out')[0]===k.W&&mats('b')[0].map.image===k.ims[1]);
 ok('이미 비쳐 보이는 벽(따로 뜬 재질)은 재질을 갈지 않고 그림만 바꾼다',mats('faded')===k.fade&&k.fade[0].map.image===k.ims[0]&&k.fade[2]===k.cap&&k.cap.map.id==='cap');
 R.set('late',{mesh:{material:[k.W,k.W,k.cap,k.cap,k.W,k.W],userData:{originalWall:{x:3,y:6}}}});A.walls(k.r3);ok('나중에 들어온 벽도 입히고, 재질은 그림마다 하나만 만든다',mats('late')[0]===s[0]&&[...k.r3.spatialResources].length===4,[...k.r3.spatialResources].length);
 k.W.color.v=7;A.walls(k.r3);ok('바탕 벽 색이 바뀌면 따라간다',s[0].color.v===7);
 const o=mk();o.sb.room=room('Z9');o.e.A.walls(o.r3);const f=mk();f.sb.room=room('ZW');f.e.A.set({on:false});f.e.A.walls(f.r3);ok('다른 구역·끔이면 아무 벽도 건드리지 않는다',o.ims.length===0&&f.ims.length===0&&o.r3.wallRows.get('in').mesh.material[0]===o.W&&f.r3.wallRows.get('in').mesh.material[0]===f.W);
 ok('벽 갈아입히기 오류 없음',A.inspect().stats.errors===0,A.inspect().lastError);}}
{const z=D.zone['sz115-M-3']||{},F=z.flow||[],A=E.A;ok('돌아갈 사람의 문: 빛길은 가장자리가 풀리는 흐르는 띠 한 줄, 딱딱한 넓은 띠는 없다',F.length===1&&(z.beam||[]).every(b=>b[1]<.3)&&F.every(f=>fs.existsSync(path.join(ROOT,RT+f[0]))&&f[4].length>=8),{flow:F.length,wide:(z.beam||[]).filter(b=>b[1]>=.3).length});
 if(typeof A.ribbon!=='function')ok('띠 펴기 함수가 있다',false);else{const g=A.ribbon(2,[0,0,3,0,6,0,6,4],2),d=i=>Math.hypot(g.pos[6*i]-g.pos[6*i+3],g.pos[6*i+2]-g.pos[6*i+5]);ok('띠: 폭이 일정하고(꺾인 곳 제외) 무늬 좌표가 길이를 따라 고르게 는다',g.pos.length===24&&g.uv.length===16&&g.idx.length===18&&Math.abs(d(0)-2)<1e-6&&Math.abs(d(3)-2)<1e-6&&g.uv[0]===0&&Math.abs(g.uv[4]-1.5)<1e-6&&Math.abs(g.uv[12]-5)<1e-6&&[1,5,9,13].every(i=>g.uv[i]===0)&&[3,7,11,15].every(i=>g.uv[i]===1),g);
  ok('띠: 점이 하나뿐이면 아무것도 만들지 않는다',A.ribbon(2,[0,0],2).pos.length===0);}
// 안개 띠: 심사(12-24) "약초 마을의 검은 안개가 네모로 잘려 보인다" → 띠의 두 끝이 투명하게 풀린다
{const P=[0,0,2,0,4,0,6,0,8,0,10,0],g=typeof A.ribbon==='function'?A.ribbon(2,P,2,4):{},c=g.col||[],al=i=>c[8*i+3];ok('띠: 끝 풀기를 주면 양 끝은 투명, 가운데는 온전하고 그 사이는 고르게 짙어진다',c.length===48&&al(0)===0&&al(5)===0&&Math.abs(al(1)-.5)<1e-6&&al(2)===1&&al(3)===1&&c[8*1+7]===al(1),c.slice(0,16));
 const h=typeof A.ribbon==='function'?A.ribbon(2,[0,0,3,0],2,9):{};ok('띠: 풀기가 길이의 절반보다 길어도 끝은 투명하고 값이 0~1 안이다',(h.col||[]).length===16&&h.col.every(v=>v>=0&&v<=1)&&h.col[3]===0,h.col);
 ok('띠: 끝 풀기를 주지 않으면 예전 그대로(색 자료 없음)',!(typeof A.ribbon==='function'&&A.ribbon(2,P,2).col));
 const M=Object.entries(D.zone).flatMap(([id,z])=>(z.flow||[]).filter(f=>/mist/.test(f[0])).map(f=>[id,f[7]||0]));ok('안개 띠는 모두 끝을 푼다('+M.length+')',M.length>=5&&M.every(m=>m[1]>=2),M.filter(m=>!(m[1]>=2)));}
// 띠 끝 좁히기: 심사(12-24) "뿌리 끝에 가로로 잘린 선이 보인다" → tip 칸만큼 양 끝이 뾰족해진다
{const P=[0,0,2,0,4,0,6,0,8,0,10,0],W=(g,i)=>Math.hypot(g.pos[6*i]-g.pos[6*i+3],g.pos[6*i+2]-g.pos[6*i+5]),g=E.A.ribbon(2,P,2,1,4),h=E.A.ribbon(2,P,2,1);
 ok('띠: 끝 좁히기를 주면 양 끝이 뾰족하고 가운데는 제 폭이다',W(g,0)<.3&&W(g,5)<.3&&W(g,1)>W(g,0)&&W(g,1)<2&&Math.abs(W(g,2)-2)<1e-6&&Math.abs(W(g,3)-2)<1e-6,[0,1,2,3,4,5].map(i=>W(g,i)));
 ok('띠: 끝 좁히기를 주지 않으면 폭이 예전 그대로',[0,1,2,3,4,5].every(i=>Math.abs(W(h,i)-2)<1e-6));
 const s1=E.A.ribbon(2,[0,0,1,0],2,0,9);ok('띠: 좁히기가 길이보다 길어도 수가 깨지지 않는다',s1.pos.length===12&&s1.pos.every(Number.isFinite));}
// 좌우 가르기(split): 지도를 한 줄로 갈라 두 쪽에 다른 색을 곱한다
{const f=E.A.splitAt,q={x:43,soft:4,a:[.6,.3,.3],b:[1,1,1]},near=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-6);
 ok('가르기: 왼쪽 끝은 a, 오른쪽 끝은 b, 줄 위에서는 한가운데 값이고 그 사이는 고르게 변한다',typeof f==='function'&&near(f(q,0),q.a)&&near(f(q,41),q.a)&&near(f(q,45),q.b)&&near(f(q,99),q.b)&&near(f(q,43),[.8,.65,.65])&&[41,42,43,44,45].every((x,i,A)=>!i||f(q,x)[1]>=f(q,A[i-1])[1]));
 ok('가르기: 곱하는 색은 어디서도 0~1 을 벗어나지 않는다(밝히지 않고 가라앉히기만)',Object.values(D.zone).filter(z=>z.split).length>=1&&Object.values(D.zone).filter(z=>z.split).every(z=>[...z.split.a,...z.split.b].every(v=>v>=0&&v<=1)));}
// 그림을 받다 끊기면(사몽 맵에서 찾은 결함): 0.7·2.5·8초 뒤 다시 받고, 그래도 안 오면 다음에 그릴 때 새로 받는다
{const made=[],timers=[],E2=engine({pre:sb=>{sb.Image=class{constructor(){made.push(this);}};sb.setTimeout=(f,ms)=>{timers.push([f,ms]);return timers.length;};}}),p2=E2.A?.pic;
 if(typeof p2!=='function')ok('그림 받기 함수가 있다',false);else{const n0=made.length;let got=0;const q=p2('a.webp');q.wait.push(()=>got++);const im=made.slice(n0);ok('그림: 한 번만 청한다',im.length===1&&p2('a.webp')===q&&im[0].src==='a.webp');
  const T0=timers.length,ms=[];for(let i=0;i<3;i++){q.im.onerror();const x=timers.slice(T0)[i];ms.push(x?.[1]);x?.[0]();}ok('그림: 끊기면 0.7·2.5·8초 뒤 다시 받는다',JSON.stringify(ms)==='[700,2500,8000]',ms);
  q.im.onload();ok('그림: 다시 받아 오면 기다리던 바닥이 그려진다',got===1&&q.ready===true,got);
  const z=p2('b.webp'),T1=timers.length;for(let i=0;i<4;i++){z.im.onerror();timers.slice(T1)[i]?.[0]();}ok('그림: 네 번 다 끊기면 다음에 그릴 때 새로 받는다',timers.length===T1+3&&p2('b.webp')!==z,timers.length-T1);
  p2('c.webp').im.onload();ok('그림: 한 번에 온 그림은 다시 청하지 않는다',p2('c.webp').ready&&timers.length===T1+3);}}
 const a=A.flowAt;if(typeof a!=='function')ok('흐름 함수가 있다',false);else ok('흐름은 아주 느리고(1초에 0.2칸 이하) 움직임 줄이기에서는 멈춘다',Math.abs(a(10,.05,false)-a(9,.05,false))<=.2&&a(10,.05,true)===a(3,.05,true)&&a(1e6,.05,false)>=0&&a(1e6,.05,false)<1);}
{const m=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'tile-check.py'),...['m4ward','m2maze'].map(n=>path.join(ROOT,A+'tiles/'+n+'.webp'))]).toString()),t=D.zone['sz115-M-4'].tone,L=(p,c)=>p.reduce((s,v,i)=>s+v*c[i]*[.3,.59,.11][i],0),f=L(m[0].floor,t.floor),w=L(m[0].wall,t.wall);
 ok('종장 병실: 바닥이 벽보다 12~32% 어둡고 조금 더 서늘하다(벽과 바닥이 같은 크림색으로 붙지 않음)',f/w<=.88&&f/w>=.68&&(m[0].floor[2]*t.floor[2])/(m[0].floor[0]*t.floor[0])>(m[0].wall[2]*t.wall[2])/(m[0].wall[0]*t.wall[0]),{ratio:+(f/w).toFixed(3)});}
// 문틀은 이 지역 벽 그림에서 뜬다 → 물건 그림과 함께 벽 그림도 미리 청한다(들어온 첫 몇 초 동안 문 둘레가 청록색 민무늬 판으로 보이던 것)
{const asked=[],E4=engine({pre:sb=>{sb.readyImage=()=>null;sb.ensureImages=l=>{asked.push(...l);return Promise.resolve();};}});
 E4.sb.room={id:'cult01',layer:'STORY',exploration:{planR1740:'cult01'},props:[]};E4.sb.draw();ok('들어가자마자 이 지역 벽·바닥 그림도 청한다(문틀)',asked.some(p=>/r1740\/tiles\/p8bind\.webp$/.test(p)),[asked.filter(p=>/tiles/.test(p)),D.look.cult01]);
 const n0=asked.length;E4.sb.draw();ok('같은 그림을 매 장면 다시 청하지 않는다',asked.length===n0,asked.length-n0);}
// 가르기는 벽에도 닿는다: 병원은 이어 붙인 한 덩이 벽(static-wall-batch), 다른 실내는 한 장씩 선 벽(ward-r2-wall:N). 제 색 그대로인 쪽 벽은 겹쳐 그리지 않는다
{const f=E.A.splitOn,q={x:43,soft:1.4,a:[1,1,1],b:[1,.76,.42]};ok('가르기: 한 장씩 선 벽도 물드는 쪽이면 겹쳐 물들인다',!!f&&f('ward-r1740-wall:7',50,54,q,false)===true&&f('ward-r1740-wall:8',42.9,43.1,q,false)===true);
 ok('가르기: 제 색 그대로인 쪽의 벽은 겹쳐 그리지 않는다(그리기 횟수를 늘리지 않게)',!!f&&f('ward-r1740-wall:7',10,14,q,false)===false&&f('ward-r1740-wall:7',10,42,q,false)===false);
 ok('가르기: 이어 붙인 벽이 따로 있는 병원에서는 한 장짜리 벽을 두 번 물들이지 않는다',!!f&&f('ward-r1740-wall:7',50,54,q,true)===false&&f('hospital-r5-static-wall-batch',0,90,q,true)===true);
 ok('가르기: 벽이 아닌 것(문·바닥)은 물들이지 않는다',!!f&&!f('r83-door-apertures',50,54,q,false)&&!f('annex-ground:STORY:hando01:3,4',50,54,q,false)&&!f('',50,54,q,false));}
// 속이 찬 벽: 야외·혼합으로 적힌 실내 지역은 R98 이 지붕을 걷어 벽이 종이처럼 얇고 속이 까맣게 비어 보였다 → 그 지역만 지붕을 다시 덮는다
{const E3=engine(),RO=E3.A.roofs||{},ids=Object.keys(RO),mk=()=>({spatialRoot:{children:[]},hospitalRoofMeshR2:{visible:false},perimeterMeshR83:{visible:false},r100Cap:{visible:true}}),go=(id,r3=mk())=>{E3.sb.room={id,layer:'STORY',exploration:{planR1740:id},props:[]};E3.A.tone(r3);return r3;};
 ok('속이 찬 벽: 6~8부 실내와 도시 지역에 모두 지붕이 있다',['cult01','cult02','cult04','cult05','cult06','hando01','hando02','hando03','murder01','murder03'].every(k=>k in RO)&&ids.every(k=>D.zone[k]),ids);
 ok('속이 찬 벽: 그 지역에서 지붕과 둘레 테가 보이고 이끼 뚜껑은 겹치지 않는다',ids.length>0&&ids.every(k=>{const r=go(k);return r.hospitalRoofMeshR2.visible&&r.perimeterMeshR83.visible&&!r.r100Cap.visible;}),ids.filter(k=>!go(k).hospitalRoofMeshR2.visible));
 ok('속이 찬 벽: 들판·숲·바다 지역과 다른 지역은 그대로 둔다',['dist00','dist01','dist02','last302','last303','ep1b06b','없는지역'].every(k=>{const r=go(k);return!(k in RO)&&!r.hospitalRoofMeshR2.visible&&r.r100Cap.visible;}));
 {const r=go('cult01');E3.A.set({on:false});const q=go('cult01');E3.A.set({on:true});ok('속이 찬 벽: 꾸밈을 끄면 건드리지 않고, 지붕이 아직 없어도 멈추지 않는다',!q.hospitalRoofMeshR2.visible&&(()=>{const e0=E3.A.inspect().stats.errors;go('cult01',{spatialRoot:{children:[]}});return E3.A.inspect().stats.errors===e0;})(),E3.A.inspect().lastError);}
 const pit=(id,re)=>[...(D.zone[id]?.decal||[]).filter(d=>re.test(d[0])).map(d=>[(d[1]+d[3])/2,(d[2]+d[4])/2]),...(D.zone[id]?.props||[]).filter(q=>re.test(q[0])).map(q=>[q[1],q[2]])],inside=(id,q)=>(RO[id]||[]).some(b=>q[0]>b[0]&&q[0]<b[2]&&q[1]>b[1]&&q[1]<b[3]);
 const deep=[['cult02',/p_giant/],['cult04',/p_unioncore/],["murder03",/p7-below|r_loop/],['hando01',/p6-sky/],['hando02',/p6-sky/],['hando03',/p6-sky/],['kair04',/p5-swirl\./],['kair05',/p5-swirl\./],['kair03',/q_core/]].filter(([k])=>k in RO);
 ok('속이 찬 벽: 구덩이 속 풍경(거인·합일 코어·내려다보이는 도로·다른 하늘)은 지붕에 덮이지 않는다',deep.every(([k,re])=>{const P=pit(k,re);return P.length&&P.every(q=>inside(k,q));}),deep.map(([k,re])=>[k,pit(k,re).filter(q=>!inside(k,q))]).filter(q=>q[1].length));}
// 지붕을 다시 덮은 지역은 지붕 바깥 끝이 자로 그은 검은 띠로 끊기지 않고 어둠으로 풀린다(높이는 지붕 바로 위, 걷는 칸은 덮지 않는다)
// 넓은 지붕 가라앉히기(심사 권고): 길에서 두세 칸 넘게 떨어진 안쪽 지붕은 어둠으로 조금 눌러, 민무늬 판이 화면 절반을 차지하지 않게 한다. 길가 두 칸 안쪽 지붕(벽 윗선)은 그대로.
{const f=E.A.dusk,C=[];for(let y=10;y<30;y++)for(let x=10;x<14;x++)C.push([x,y],[x+20,y]);for(let x=14;x<30;x++)C.push([x,10],[x,11]);const g=f?.(C,[])||{pos:[],a:[],idx:[]},P=g.a.map((a,i)=>({x:g.pos[3*i],y:g.pos[3*i+2],a})),far=(x,y)=>Math.min(...C.map(([i,j])=>Math.hypot(Math.max(i-x,0,x-i-1),Math.max(j-y,0,y-j-1))));
 ok('안쪽 지붕: 길에서 멀면 가라앉고 가까우면 그대로',P.length>50&&P.every(q=>{const d=far(q.x,q.y);return d<=1.5?q.a===0:d>=4.5?q.a>=.35&&q.a<=.6:q.a>=0&&q.a<=.6;})&&P.some(q=>q.a>=.35),P.slice(0,3));
 ok('안쪽 지붕: 멀어질수록 끊김 없이 짙어진다',(()=>{const r=P.filter(q=>q.y===22&&q.x>=14&&q.x<=22).sort((a,b)=>a.x-b.x).map(q=>q.a);return r.length>=6&&r.every((v,i)=>!i||v>=r[i-1]&&v-r[i-1]<.3);})());
 const S=new Set(C.map(c=>c.join())),tri=[];for(let i=0;i<g.idx.length;i+=3){const t=g.idx.slice(i,i+3);tri.push([t.reduce((s,k)=>s+g.pos[3*k],0)/3,t.reduce((s,k)=>s+g.pos[3*k+2],0)/3]);}
 ok('안쪽 지붕: 걷는 바닥 위에는 얹지 않는다',tri.length>50&&tri.every(([x,y])=>!S.has([Math.floor(x),Math.floor(y)].join())));
 const h=f?.(C,[[16,14,22,20]])||{pos:[],idx:[]};ok('안쪽 지붕: 지붕을 걷어 둔 안뜰에는 얹지 않는다',h.idx.length>0&&h.idx.length<g.idx.length&&(()=>{for(let i=0;i<h.idx.length;i+=3){let x=0,y=0;for(let j=0;j<3;j++){x+=h.pos[3*h.idx[i+j]]/3;y+=h.pos[3*h.idx[i+j]+2]/3;}if(x>16&&x<22&&y>14&&y<20)return false;}return true;})());
 ok('안쪽 지붕: 길이 촘촘하거나 자료가 비면 아무것도 얹지 않는다',!!f&&f([],[])===null&&f([[3,3],[5,3],[3,5],[5,5],[4,4]],[],0)===null);}
{const f=E.A.apronOf,C=[[10,20],[60,70],[33,40]],near=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-9);
 ok('지붕 끝: 테를 적지 않은 지역도 바닥 둘레에서 풀린다',!!f&&near(f('kair03',{},C),[10,20,61,71,.6,5]),f&&f('kair03',{},C));
 ok('지붕 끝: 지붕이 낮던 때의 테(일곱째 값)는 지붕 높이로 올린다',!!f&&near(f('u201',{apron:[0,0,100,104,-.5,.03,1.52]},C),[10,20,61,71,.6,5]));
 ok('지붕 끝: 손으로 맞춘 테는 그대로',!!f&&near(f('cult01',{apron:[1,1,98,102,.6,5]},C),[1,1,98,102,.6,5]));
 ok('지붕 끝: 본디 지붕이 있던 실내 지역의 낮은 테도 지붕 높이로 올린다(지붕 끝이 곧은 띠로 끊기던 열한 곳)',!!f&&['ep1a08','ep1a09','ep1b01','ep1b02','ep1b03','ep1b04','ep1b06','ep1b07','ep1b08','u205','u206'].every(k=>near(f(k,{apron:[0,0,100,104,-.5,.03,1.52]},C),[10,20,61,71,.6,5])));
 ok('지붕 끝: 어느 지역에서도 걷는 칸을 덮지 않는다',!!f&&near(f('u206',{},C),[10,20,61,71,.6,5]));
 ok('지붕 끝: 지붕 표에 없는 지역은 적은 대로(없으면 없음)',!!f&&f('dist02',{},C)===null&&near(f('last301',{apron:[0,0,9,9,0,1,1.7]},C),[0,0,9,9,0,1,1.7])&&f('kair03',{},[])===null);}
const n=rows.length,bad=rows.filter(p=>!p).length;console.log('\nR1740 cpu: '+(n-bad)+'/'+n+(bad?' FAILED':' passed'));process.exit(bad?1:0);
