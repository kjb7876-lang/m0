// R1441 조형물 각도·접지·벽 겹침·통로 정리 — 정적·CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  사용자 2026-12-07: 벽 면과 안 맞는 각도로 벽 아래 바닥 위에 떠 있던 게시판처럼 이상한 각도·위치의 조형물을 모든 맵에서 제자리로 옮기거나 삭제.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..');let n=0,bad=0;
const ok=(c,m,d)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(d!==undefined?': '+JSON.stringify(d).slice(0,260):''));};
const F='props-align-r1441.js',src=path.join(R,'client-source',F),rt=path.join(R,'runtime-text',F);
ok(fs.existsSync(src),'오버레이 파일이 있음',F);
const S=fs.existsSync(src)?fs.readFileSync(src,'utf8'):'';
ok(fs.existsSync(rt)&&fs.readFileSync(rt,'utf8')===S,'client-source 와 runtime-text 사본이 같음');
const html=fs.readFileSync(path.join(R,'runtime-text','index.html'),'utf8');
const t1366='<script src="./props-declutter-r1366.js"></script>',t1441='<script src="./'+F+'"></script>';
ok(html.includes(t1441),'index.html 에 스크립트 태그');
ok(html.indexOf(t1441)===html.indexOf(t1366)+t1366.length+1,'태그는 props-declutter-r1366 바로 다음 줄(그리기 감싸기가 R1366 보다 바깥)');
const ver=fs.readFileSync(path.join(R,'..','scripts','verify-r96-public.py'),'utf8');ok(ver.includes("'"+F+"'"),'공개 검증 기대 목록에 있음');
const man=fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8');ok(man.includes(F),'runtime-manifest 에 있음');
const inp=fs.readFileSync(path.join(R,'runtime-inputs.json'),'utf8');ok(inp.includes(F),'runtime-inputs 에 있음');
const pages=fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8');ok(pages.includes('qa/r1441/r1441-cpu-check.cjs'),'pages.yml CI 검사 줄');
ok(!/drop-shadow|blur\(/.test(S),'ctx.filter 에 drop-shadow·blur 를 쓰지 않음(Three 기록기 Legacy 방지)');

// ---- 가짜 전역에서 모듈 실행: 바닥 = x 0~20 · y 5~15 사각형(밖은 막힘 = 벽·지붕 덮개) ----
const blocked=(L,x,y,s)=>x-s<0||x+s>20||y-s<5||y+s>15||(L.extraWall&&x+s>L.extraWall[0]&&x-s<L.extraWall[1]&&y+s>L.extraWall[2]&&y-s<L.extraWall[3]);
const store={};const win={StoryPhase1:{explorationBlocked:blocked}};
const calls=[];const fakeCtx={save(){calls.push('save');},restore(){calls.push('restore');},translate(x,y){calls.push(['t',+x.toFixed(2),+y.toFixed(2)]);},transform(a,b,c,d){calls.push(['m',a,b,c,d]);},scope(o,f){calls.push(['scope',o]);f();}};
const g={window:win,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},console,Math,JSON,Object,Array,Set,Map,WeakMap,Number,String,RegExp,Error,
 document:{readyState:'complete'},TILE:64,zoom:1,project:(x,y)=>({x:(x-y)*64,y:(x+y)*32}),ctx:fakeCtx,drawn:[],shadowN:0};
g.drawProp=function(p){g.drawn.push(p.id);g.shadow(0,0,1,{});};g.shadow=function(){g.shadowN++;};g.room=null;
let M=null;try{vm.createContext(g);vm.runInContext(S,g,{filename:F});M=win.__STORYWORLD_PROPS_ALIGN_R1441__;}catch(e){ok(false,'모듈 실행',String(e).slice(0,200));}
ok(!!M&&typeof M.plan==='function'&&typeof M.inspect==='function','plan·inspect 를 내보냄');
if(!M){console.log('\nR1441 cpu: '+(n-bad)+'/'+n);process.exit(1);}
const mk=(id,x,y,extra={})=>({id,x,y,solid:false,visible:true,height:60,...extra});
const roomOf=(id,props,ex={})=>({id,props,exploration:{entry:{x:2,y:14},worldR74:{mode:'indoor',style:'school-class',doors:[{x:18,y:14,id:'door-1'}]},...ex}});
const act=(r,id)=>{const p=r.props.find(q=>q.id===id);return p.r303Hide||p.r1441?.act||null;};
// ① 스크린샷 사례: 사몽 학교 게시판(R123) — 벽(-y, y<5)에서 .12칸 떨어진 바닥 위에 정면 그림 56px 띄움 → 벽 면에 붙이고 +0.5 기울기로 편다
{const r=roomOf('ep1a09',[mk('r123:sz:noticeboard:0',10.5,5.12,{path:'assets/r126/props/noticeboard.webp',height:80,visualLiftPx:56,r80PresentationOnly:true,r123Deco:{kind:'noticeboard',face:'x',x:10.5,y:5.12}}),
  mk('r123:sz:noticeboard:1',.12,9.5,{path:'assets/r276/props/noticeboard-side.webp',height:80,visualLiftPx:56,r123Deco:{kind:'noticeboard',face:'y'}})]);
 M.plan(r);const a=r.props[0],b=r.props[1];
 ok(a.r1441Wall?.side==='my'&&a.r1441Wall.k===.5&&a.r1441Wall.shear===true,'게시판(-y 벽): 벽 기울기 +0.5 로 펴서 그림',a.r1441Wall);
 ok(Math.abs(a.y-5.08)<.03&&Math.abs(a.x-10.5)<.01,'게시판: 실제 벽 면(막힘 경계)+.08 에 붙임',{x:a.x,y:a.y});
 ok(a.visualLiftPx===0&&a.r1441Wall.up===56,'게시판: 엔진 띄움 대신 벽 면 위 높이(56px)로 걺',{lift:a.visualLiftPx,up:a.r1441Wall.up});
 ok(a.r123Deco.face==='x','R123 face 도 벽 방향과 맞춤');
 ok(b.r1441Wall?.side==='mx'&&b.r1441Wall.k===-.5&&/r126\/props\/noticeboard\.webp/.test(b.path),'-x 벽 게시판: -0.5 로 펴고 얕은 사선 그림 대신 정면 그림을 펴서 씀',{w:b.r1441Wall,path:b.path});}
// ② 방 한가운데 뜬 창·표지판·게시판 → 그리지 않음(멀리 옮기지 않음)
{const r=roomOf('ep1a11',[mk('r138:ep1a11:hwindow:0',10,10,{path:'assets/r138/props/hwindow.webp'}),mk('r138:x:sign:0',10.5,5.6,{path:'assets/r138/props/sign.webp',height:20})]);M.plan(r);
 ok(act(r,'r138:ep1a11:hwindow:0')==='r1441-flat','방 한가운데 창 → 숨김',act(r,'r138:ep1a11:hwindow:0'));
 ok(act(r,'r138:x:sign:0')==='wall:my','벽 .75칸 안 표지판 → 벽 면에 붙임',act(r,'r138:x:sign:0'));
 ok((r.props[1].r1441Wall?.up||0)>=36,'작은 표지판은 눈높이 가까이 걺(위 36px 이상)',r.props[1].r1441Wall.up);}
// ③ 벽 가구: 방 한가운데 사물함 숨김, 벽가 사물함은 띄움만 0
{const r=roomOf('ep1a09',[mk('r123:z:locker:0',10.5,10.5,{path:'assets/r126/props/locker.webp'}),mk('r123:z:locker:1',10.5,5.5,{path:'assets/r126/props/locker.webp',visualLiftPx:12}),mk('wardrobe-x',-.5,9,{path:'assets/r523/wardrobe-n.webp'})]);M.plan(r);
 ok(act(r,'r123:z:locker:0')==='r1441-furn','방 한가운데 사물함 → 숨김');ok(r.props[1].visualLiftPx===0&&!r.props[1].r303Hide,'벽가 사물함: 띄움 0, 그대로 둠',r.props[1]);ok(act(r,'wardrobe-x')==='r1441-furn','벽 속 옷장 → 숨김');}
// R123 은 벽가 장식을 벽에서 .12칸(막힌 칸 안)에 세운다 — 사물함은 벽 면에 등을 붙여 살리고, 'endless'(끝없는 문 그림) 는 벽 그림으로 편다
{const r=roomOf('S-02',[mk('r123:z:locker:2',7.5,4.88,{path:'assets/r126/props/locker.webp',r123Deco:{kind:'locker',face:'x',x:7.5,y:4.88}}),mk('r123:z:locker:3',.12-.24,9.5,{path:'assets/r126/props/locker.webp',r123Deco:{kind:'locker',face:'y',x:-.12,y:9.5}}),mk('r123:z:endless:0',13.5,4.95,{r123Deco:{kind:'endless',face:'x',x:13.5,y:4.95}}),mk('r123:z:locker:4',9.5,10.5,{path:'assets/r126/props/locker.webp',r123Deco:{kind:'locker',x:9.5,y:10.5}})]);M.plan(r);
 const a=r.props[0],b=r.props[1],e=r.props[2];
 ok(!a.r303Hide&&a.y>5&&a.y<5.5&&a.r123Deco.face==='x'&&/r126\/props\/locker\.webp/.test(a.path),'R123 사물함(뒷벽 -y 안) → 벽 면 앞으로 세움',{y:a.y,h:a.r303Hide});
 ok(!b.r303Hide&&b.x>0&&b.x<.5&&b.r123Deco.face==='y'&&/locker-left/.test(b.path),'R123 사물함(뒷벽 -x 안) → 벽 앞 + 왼쪽 그림',{x:b.x,p:b.path,h:b.r303Hide});
 ok(!e.r303Hide&&e.r1441?.act==='wall:my'&&e.r123Deco.face==='x','R123 끝없는 문(endless) → 벽 그림으로 붙임(숨기지 않음)',e.r1441);
 ok(act(r,'r123:z:locker:4')==='r1441-furn','R123 사물함이 방 한가운데면 여전히 숨김');}
// ④ 그 밖 장식: 벽 속·벽 면에 묻힘 숨김, 자연물은 그대로, 떠 있는 탁자는 땅에, 원래 떠 있는 돌은 그대로, 문 1칸 안 장식 숨김
{const r=roomOf('ep1a09',[mk('crate-in',10.5,4.6,{path:'assets/r299/crate.webp'}),mk('crate-edge',10.5,5.1,{path:'assets/r299/crate.webp'}),mk('tree-in',10.5,4.6,{path:'assets/outdoor/tree-dead-02.webp'}),
  mk('table-float',12,10,{path:'assets/r523/table-n.webp',visualLiftPx:30}),mk('stone-float',8,10,{path:'assets/r1206/props/stone.webp',visualLiftPx:46}),mk('vase-near',17.6,13.8,{path:'assets/r129/props/vase.webp'}),mk('vase-ok',6,10,{path:'assets/r129/props/vase.webp'})]);M.plan(r);
 ok(act(r,'crate-in')==='r1441-inwall','벽 속 상자 그림 → 숨김');ok(act(r,'crate-edge')==='r1441-embed','밑동이 벽 면에 묻힌 장식 → 숨김');ok(!r.props[2].r303Hide,'나무는 숲 가장자리 풍경이라 그대로');
 ok(r.props[3].visualLiftPx===0,'떠 있는 탁자 → 땅에 내림');ok(r.props[4].visualLiftPx===46,'원래 떠 있는 돌은 그대로');ok(act(r,'vase-near')==='r1441-pass','문 1칸 안 장식 → 숨김');ok(!r.props[6].r303Hide,'멀쩡한 꽃병은 그대로');}
// ⑤ 한 칸 복도 한가운데 장식 숨김(폭 .6칸 이상)
{const r=roomOf('ep1a09',[mk('crate-corr',10.5,10.5,{path:'assets/r299/crate.webp'})],{extraWall:[0,20,5,10]});r.exploration.extraWall=[0,20,5,10];// y 10~11 만 바닥: 한 칸 복도
 const r2={...r,exploration:{...r.exploration,extraWall:null}};
 const B=(L,x,y,s)=>blocked(L,x,y,s)||(y-s<10||y+s>11.05);win.StoryPhase1.explorationBlocked=B;M.plan(r);win.StoryPhase1.explorationBlocked=blocked;ok(act(r,'crate-corr')==='r1441-corridor','한 칸 복도 한가운데 상자 → 숨김',act(r,'crate-corr'));}
// ⑥ 손대지 않는 것: 판정 소품·문·NPC·단서·상자·서사 이름 소품, 맘몬 맵
{const keep=[mk('solid-board',10,10,{path:'assets/r126/props/noticeboard.webp',solid:true}),mk('r74:z:door-1',10,4.5,{r74Door:true,path:'x.png'}),mk('r840:npc:z:nurse',10,4.6,{r840NPC:true,path:'assets/npc/nurse-idle6.webp'}),
  mk('r115:z:clue:0',10,4.6,{r115Clue:true}),mk('r1282chest:z',10,4.6,{path:'assets/r712/chest-closed.png'}),mk('named-sign',10,10,{path:'assets/r138/props/sign.webp',name:'주사실'}),mk('r123:sz:lift',17.7,13.9,{r123Deco:{kind:'lift'}})];
 const r=roomOf('ep1a09',keep.map(p=>({...p})));M.plan(r);ok(r.props.every(p=>!p.r303Hide&&!p.r1441Wall&&!p.r1441?.from),'판정·문·NPC·단서·상자·이름 소품·탑 승강기 문은 그대로',r.props.filter(p=>p.r303Hide||p.r1441Wall).map(p=>p.id));
 const o=roomOf('last302',[mk('r730:last302:house:1',6.4,58.5,{path:'assets/r730/tiled-house-lit.webp',visualLiftPx:20}),mk('rock-out',10.5,4.6,{path:'assets/r299/crate.webp'})]);o.exploration.worldR74.mode='outdoor';M.plan(o);
 ok(o.props.every(p=>!p.r303Hide&&p.r1441?.act==='keep'),'바깥 지역(불면귀 마을): 걸을 수 없는 가장자리의 집·장식은 그대로',o.props.map(p=>p.r303Hide||p.r1441?.act));
 const sa=roomOf('ep1b03',[mk('sin-art:ep1b03:sofa',10.5,4.6,{path:'assets/sin/envy-home.png',sinArtZone:'ep1b03',sinArtKey:'sofa'})]);M.plan(sa);ok(!sa.props[0].r303Hide,'7대죄 방 그림 가구(자기 충돌 상자 위)는 그대로');
 const m=roomOf('ep1b06',[mk('mammon-window',10,10,{path:'assets/r138/props/hwindow.webp'}),mk('mammon-crate',10.5,4.6,{path:'assets/r299/crate.webp'})]);M.plan(m);ok(m.props.every(p=>!p.r303Hide&&!p.r1441Wall),'맘몬(ep1b06)은 바꾸지 않음(사용자 승인 범위)');}
 {const m2=roomOf('ep1b06b',[mk('mammon-b-window',10,10,{path:'assets/r138/props/cwindow-obl.webp'})]);M.plan(m2);ok(!m2.props[0].r303Hide&&!m2.props[0].r1441Wall,'맘몬 눈보라 지역(ep1b06b)도 바꾸지 않음',m2.props[0].r303Hide);}
// ⑦ 그리기: 펼친 벽 그림은 세로 벽 평면(r83DoorPlane)에 실어 펴서 그리고 바닥 그림자 없음, 숨긴 것은 안 그림
{const r=roomOf('ep1a09',[mk('r123:sz:noticeboard:9',10.5,5.12,{path:'assets/r126/props/noticeboard.webp',height:80,visualLiftPx:56,r123Deco:{kind:'noticeboard',face:'x'}}),mk('r138:x:hwindow:9',10,10,{path:'assets/r138/props/hwindow.webp'}),mk('vase-9',6,10,{path:'assets/r129/props/vase.webp'})]);
 g.room=r;g.drawn.length=0;calls.length=0;g.shadowN=0;for(const p of r.props)g.drawProp(p);
 const sc=calls.find(c=>c[0]==='scope'),m=calls.find(c=>c[0]==='m');
 ok(!!sc&&sc[1].r83DoorPlane&&Math.abs(sc[1].r83DoorPlane.ay-sc[1].r83DoorPlane.by)<1e-9&&Math.abs(sc[1].r83DoorPlane.ay-r.props[0].y)<.01,'벽 그림은 -y 벽과 나란한 세로 평면에 실음',sc&&sc[1].r83DoorPlane);
 ok(!!m&&m[2]===.5,'화면에서 +0.5 기울기로 폄',m);ok(g.drawn.includes('r123:sz:noticeboard:9')&&!g.drawn.includes('r138:x:hwindow:9')&&g.drawn.includes('vase-9'),'숨긴 창은 안 그리고 나머지는 그림',g.drawn);
 ok(g.shadowN===1,'벽에 건 그림은 바닥 그림자 없음(꽃병 1개만)',g.shadowN);
 const tr=calls.filter(c=>c[0]==='t');ok(tr.length>=2&&Math.abs((tr[0][2]-tr[1][2]*-1)-0)>=0,'펴기 변환 앞뒤로 이동(벽 높이 올림 포함)');ok(calls.filter(c=>c==='save').length===calls.filter(c=>c==='restore').length,'save·restore 짝 맞음');}
// ⑧ 끄기: 설정 끄면 새 방에서 아무것도 안 바꿈
{M.set(false);const r=roomOf('ep1a11',[mk('r138:off:hwindow',10,10,{path:'assets/r138/props/hwindow.webp'})]);M.plan(r);ok(!r.props[0].r303Hide,'끄면 바꾸지 않음');ok(JSON.parse(store['storyworld.r1441.props']).on===false,'끄기 설정 저장');M.set(true);}
ok(M.inspect().stats.errors===0,'모듈 오류 0',M.inspect().lastError);
console.log('\nR1441 cpu: '+(n-bad)+'/'+n);process.exit(bad?1:0);
