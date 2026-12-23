// R1620 사몽·사몽역행 방 꾸밈 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  사용자 2026-12-23 "사몽에피소드랑 사몽역행쪽맵및 조형물도 고품질화해줘 서사에맞게", "자산들마다 각 객체는 깔끔해야함", "시대상과상황에 안맞는조형물및 맵 그리고 맵중복사용등".
//  ① 연결(태그 순서·배포 사본·목록 해시·CI)  ② 자료(그림 자리·타일·구역 id)  ③ 배치(실제 구역 지형과 실제 엔진 벽 판정으로 길·단서·출입구·기억 조각·상자가 막히지 않음)
//  ④ 동작(숨김·보존·되돌림·막힘·등불·벽 그림 크기·끄기·본편 영향 없음)  ⑤ 함께 고친 덧씌우기(R113 접지·R300/R123 빛 웅덩이)
//  node r1620-cpu-check.cjs --dump → 놓인 자리를 JSON 으로(그림 검사 r1620-art-check.py 가 읽는다)
'use strict';
const crypto=require('crypto'),{fs,path,vm,R96,ROOT,SRC,RT,rd,NAMES,world,engine,webp}=require('./lib.cjs');
const DUMP=process.argv.includes('--dump');let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!DUMP&&(!c||process.env.VERBOSE))console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,400)));};
const src=rd(path.join(SRC,NAMES.engine)),dataSrc=rd(path.join(SRC,NAMES.data));
if(!src||!dataSrc){console.log('FAIL client-source 에 '+NAMES.engine+'·'+NAMES.data+' 가 없다');console.log('R1620 CPU 0/1 통과');process.exit(1);}

// ---- ① 연결 ----------------------------------------------------------------------------------
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),man=new Map(JSON.parse(rd(path.join(R96,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),inputs=new Set(JSON.parse(rd(path.join(R96,'runtime-inputs.json'))).textPaths);
for(const f of[NAMES.engine,NAMES.data,'play-r113.js','light-atmos-r300.js','dark-r123.js']){const a=rd(path.join(SRC,f)),b=rd(path.join(RT,f));ok(f+' 배포 사본·목록 해시가 원본과 같다',a&&a===b&&man.get(f)===sha(b)&&inputs.has(f));}
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('태그: 자료 바로 다음 줄에 엔진, 한 번씩',html.split(tag(NAMES.data)+'\n'+tag(NAMES.engine)).length===2&&html.split(NAMES.engine+'"').length===2&&html.split(NAMES.data+'"').length===2);
{const hooks=[],timers=[],e=engine({base:{document:{readyState:'loading',addEventListener:(k,f)=>hooks.push([k,f])},setTimeout:f=>timers.push(f)}}),b0=e.sb.drawProp,late=[];ok('읽는 동안에는 아무것도 감싸지 않는다(다른 덧씌우기가 나중에 읽혀도 순서가 뒤집히지 않게)',hooks.length===1&&hooks[0][0]==='DOMContentLoaded'&&Object.keys(e.sb.__STORYWORLD_TILES_R118__.regions).length===0);
 e.sb.drawProp=function(p){late.push(p.id);return b0.call(this,p);};hooks[0][1]();ok('화면 준비 뒤 다음 순서까지 미룬다',timers.length===1&&Object.keys(e.sb.__STORYWORLD_TILES_R118__.regions).length===0);timers[0]();
 e.sb.drawProp({id:'r1620:x',r1620:'none'});e.sb.drawProp({id:'plain'});ok('맨 바깥에서 감싼다: 나중에 읽힌 덧씌우기(그림자·뒤집기)가 이 조형물에는 붙지 않고, 다른 조형물에는 그대로 붙는다',late.join()==='plain'&&Object.keys(e.sb.__STORYWORLD_TILES_R118__.regions).length>0,late);}
const ver=rd(path.join(ROOT,'scripts/verify-r96-public.py'));ok('공개판 확인 목록에 두 파일',[NAMES.engine,NAMES.data].every(f=>ver.includes("'"+f+"'")));
const yml=rd(path.join(ROOT,'.github/workflows/pages.yml'));ok('CI 가 두 검사를 돌린다',yml.includes('node r96/qa/r1620/r1620-cpu-check.cjs')&&yml.includes('python3 r96/qa/r1620/r1620-art-check.py'));

// ---- ② 자료 ----------------------------------------------------------------------------------
const W=world(),E0=engine(),D=E0.sb.__STORYWORLD_SAMONG_SET_DATA_R1620__,A=E0.A,ids=Object.keys(D.zone);
ok('구역 id 는 모두 실제 사몽 구역',ids.length>0&&ids.every(id=>W.zones.has(id)),ids.filter(id=>!W.zones.has(id)));
ok('맘몬 지역(RB, ep1b06 그림)은 건드리지 않는다',!ids.some(id=>/-RB-/.test(id)));
const size={};for(const[k,a]of Object.entries(D.atlas)){const s=webp(path.join(RT,a[0]));size[k]=s;ok('묶음 그림 '+k+': 파일·크기·목록 해시',s&&s[0]===a[1]&&s[1]===a[2]&&a[3]>=1&&s[0]<=2048&&s[1]<=2048&&man.get(a[0])===sha(fs.readFileSync(path.join(RT,a[0]))),{a,s});}
{const w=[];for(const[k,a]of Object.entries(D.art)){const s=size[a[0]];if(!s||a[1]<0||a[2]<0||a[1]+a[3]>s[0]||a[2]+a[4]>s[1]||a[3]<4||a[4]<4)w.push(k+' 자리');else if(!(a[5]>=-a[3]&&a[5]<=2*a[3]&&a[6]>0&&a[6]<=a[4]+1))w.push(k+' 기준점');}
 ok('조형물 그림 자리가 묶음 안, 기준점이 그림 바닥 근처',!w.length,w);
 const used=new Set(ids.flatMap(id=>(D.zone[id].props||[]).map(p=>p[0]))),miss=[...used].filter(k=>!D.art[k]);ok('놓는 조형물은 모두 그림이 있다',!miss.length,miss);
 const idle=Object.keys(D.art).filter(k=>!used.has(k));ok('쓰지 않는 그림이 묶음에 남아 있지 않다(군더더기 없음)',!idle.length,idle);}
{const w=[];for(const[id,l]of Object.entries(D.look)){const s=webp(path.join(RT,l.dir+l.file+'.webp'));if(!s||s[0]!==2048||s[1]!==1024||!man.has(l.dir+l.file+'.webp')||!Number.isInteger(l.floor)||!Number.isInteger(l.wall)||!W.zones.has(id))w.push([id,l.file,s]);}ok('바닥·벽 그림: 2048×1024, 목록에 있음, 구역 id 맞음',!w.length,w);
 ok('꾸민 구역은 저마다 바닥·벽 그림이 있다',ids.every(id=>D.look[id]),ids.filter(id=>!D.look[id]));}
{const want=new Set([...Object.values(D.atlas).map(a=>a[0]),...Object.values(D.look).map(l=>l.dir+l.file+'.webp'),...ids.flatMap(id=>(D.zone[id].decal||[]).map(d=>d[0]))]),have=[];const walk=d=>{for(const f of fs.existsSync(path.join(RT,d))?fs.readdirSync(path.join(RT,d),{withFileTypes:true}):[])f.isDirectory()?walk(d+'/'+f.name):have.push(d+'/'+f.name);};walk('assets/r1620');
 ok('assets/r1620 의 파일은 모두 쓰이고, 쓰는 파일은 모두 있다',have.every(f=>want.has(f))&&[...want].every(f=>man.has(f)&&fs.existsSync(path.join(RT,f))),{안쓰임:have.filter(f=>!want.has(f)),없음:[...want].filter(f=>!man.has(f))});}
//  같은 맵 되풀이: 꾸민 두 구역이 바닥·벽도 같고 조형물 구성까지 거의 같으면 안 된다
{const bag=id=>{const m=new Map();for(const p of D.zone[id].props||[]){const k=p[0].replace(/_(n|s|w|e)$/,'');m.set(k,(m.get(k)||0)+1);}return m;},same=(a,b)=>{let i=0,u=0;for(const k of new Set([...a.keys(),...b.keys()])){i+=Math.min(a.get(k)||0,b.get(k)||0);u+=Math.max(a.get(k)||0,b.get(k)||0);}return u?i/u:1;},w=[];
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(D.look[ids[i]]?.file===D.look[ids[j]]?.file){const s=same(bag(ids[i]),bag(ids[j]));if(s>.7)w.push([ids[i],ids[j],+s.toFixed(2)]);}ok('같은 꾸밈을 두 구역에 되풀이하지 않는다(바닥·벽이 같으면 조형물 구성은 70% 넘게 겹치지 않음)',!w.length,w);}

// ---- ③ 배치 ----------------------------------------------------------------------------------
const dump={};
for(const id of ids){const L=W.layoutOf(id),z=D.zone[id],box=z.solid||[],wall=(x,y,r)=>W.wall(L,x,y,r),hit=(x,y,r)=>wall(x,y,r)||box.some(b=>x>b[0]-r&&x<b[2]+r&&y>b[1]-r&&y<b[3]+r);
 const floor=new Set(L.floorCells.map(c=>c[0]+','+c[1])),on=(x,y)=>floor.has(Math.floor(x)+','+Math.floor(y)),M=[...W.marks(id,L),...W.chests(id,L,hit)],rows=A.rowsOf({id,layer:'DREAM',props:[],exploration:L,samongR103:L.samongR103,samongR115:{zone:id}}).rows,t=W.zones.get(id).z.title,N=id.replace('sz115-','')+' '+t+': ';
 let w=M.filter(m=>box.some(b=>m.x>b[0]-m.r&&m.x<b[2]+m.r&&m.y>b[1]-m.r&&m.y<b[3]+m.r)).map(m=>m.k);ok(N+'막는 자리가 입구·출구·단서·상자·기억 조각을 덮지 않는다',!w.length,w);
 {const S=.25,key=(x,y)=>Math.round(x/S)+','+Math.round(y/S),q=[[L.entry.x,L.entry.y]],seen=new Set([key(...q[0])]);for(let i=0;i<q.length;i++){const[x,y]=q[i];for(const[a,b]of[[S,0],[-S,0],[0,S],[0,-S]]){const k=key(x+a,y+b);if(!seen.has(k)&&!hit(x+a,y+b,.29)){seen.add(k);q.push([x+a,y+b]);}}}
  const reach=m=>{for(let dx=-.75;dx<=.75;dx+=S)for(let dy=-.75;dy<=.75;dy+=S)if(seen.has(key(m.x+dx,m.y+dy)))return true;return false;};w=M.filter(m=>!reach(m)).map(m=>m.k);ok(N+'입구에서 모든 쓰는 자리까지 걸어갈 수 있다',!w.length,w);
  const loose=[...floor].filter(c=>{const[x,y]=c.split(',').map(v=>+v+.5);return!hit(x,y,.29)&&!reach({x,y});});ok(N+'꾸밈 때문에 갇힌 바닥이 없다',loose.length===0||loose.every(c=>{const[x,y]=c.split(',').map(v=>+v+.5);return wall(x,y,.6);}),loose.slice(0,8));}
 w=rows.filter(p=>p.r1620!=='wire'&&!p.wall&&!p.up&&!on(p.gx,p.gy)).map(p=>[p.r1620,p.gx,p.gy]);ok(N+'바닥에 놓는 조형물은 바닥 위에 있다',!w.length,w);
 w=[];for(const p of rows){if(p.r1620==='wire'||p.wall||p.up)continue;for(const f of D.art[p.r1620][7]||[]){const g=p.flip?[f[1],f[0],f[3],f[2]]:f;for(const[x,y]of[[g[0],g[1]],[g[2],g[1]],[g[0],g[3]],[g[2],g[3]]])if(!on(p.gx+x*.92,p.gy+y*.92)){w.push([p.r1620,p.gx,p.gy]);break;}}}ok(N+'발밑이 벽 속으로 들어가지 않는다',!w.length,w.slice(0,6));
 w=rows.filter(p=>p.wall).filter(p=>{const[dx,dy]=p.wall==='n'?[0,-1]:[-1,0];return!(on(p.gx-dx*.3,p.gy-dy*.3)&&wall(p.gx+dx*.14,p.gy+dy*.14,.01)&&!wall(p.gx-dx*.2,p.gy-dy*.2,.01));}).map(p=>[p.r1620,p.gx,p.gy]);ok(N+'벽걸이는 실제 벽 앞면에 붙어 있다',!w.length,w);
 //  쓰는 자리 위에 키 큰 조형물이 서 있지 않다(글·상자·출구가 가려지지 않게)
 w=[];for(const m of M)for(const p of rows)if(p.r1620!=='wire'&&!p.wall&&!p.up&&Math.hypot(p.gx-m.x,p.gy-m.y)<Math.min(.8,m.r))w.push([m.k,p.r1620]);ok(N+'쓰는 자리에 조형물이 겹쳐 서지 않는다',!w.length,w);
 w=(z.lamp||[]).filter(l=>!on(l[0],l[1])||!(l[2]>0&&l[2]<=8)||(l[3]&&!(l[3].length===3&&l[3].every(v=>v>=0&&v<=1.2))));ok(N+'빛 웅덩이는 바닥 위, 반지름 8 이하',!w.length,w);
 w=(z.decal||[]).filter(d=>!(d[3]>d[1]&&d[4]>d[2])||!on((d[1]+d[3])/2,(d[2]+d[4])/2));ok(N+'깔개는 바닥 위',!w.length,w);
 dump[id]={title:t,rows:rows.filter(p=>p.r1620!=='wire').map(p=>({k:p.r1620,x:p.gx,y:p.gy,bx:p.bx,by:p.by,up:p.up,flip:p.flip,wall:p.wall})),walls:L.walls.filter(q=>!q.decorative).map(q=>[q.x,q.y,q.width,q.depth,q.height]),cells:L.floorCells};}
if(DUMP){fs.writeSync(1,JSON.stringify({atlas:D.atlas,art:D.art,look:D.look,zone:dump}));process.exit(0);}

// ---- ④ 동작 ----------------------------------------------------------------------------------
const T1=ids[0],mk=(id,extra={})=>({id:'dist04',layer:'DREAM',samongR103:{zone:id},samongR115:{zone:id},enemies:[],exploration:{...W.layoutOf(id),surface:{art:{path:'a.png',wallRect:[0,0,85,291]}}},props:[],...extra});
const generic=[{id:'r115:x:s:crate:0',r115Prop:true},{id:'r123:x:tree:0',r123Deco:true},{id:'r299:x:doll',r299:true},{id:'r161:s:0',r161Sculpture:true},{id:'r80:1',r80Dressing:true}],kept=[{id:'r115:c1',r115Clue:'c1',r115Prop:true},{id:'r115:st',r115Stmt:0},{id:'r103:back:1:2',samongR103:'back',r115Prop:true},{id:'r1282chest:D:1',r80Dressing:true},{id:'chest',chestR103:true},{id:'g',growthR103:true},{id:'shard',r511Shard:'a'},{id:'frag',r162Frag:true},{id:'note',r169Note:true},{id:'door',r74Door:true},{id:'npc',npc:true},{id:'use',interactive:true},{id:'wall',solid:true,r115Prop:true}];
{const e=engine(),r=mk(T1,{props:[...generic,...kept].map(p=>({x:16,y:21,...p})),r299Decals:[1,2,3]});e.sb.room=r;const before=r.props,out=e.sb.draw();
 ok('그리는 동안: 아무 데나 놓이던 장식은 빠지고 단서·상자·문·NPC·막힘 물건은 남는다',out==='drawn'&&generic.every(p=>!e.log.seen.includes(p.id))&&kept.every(p=>e.log.seen.includes(p.id)),e.log.seen.filter(x=>!String(x).startsWith('r1620')));
 ok('그리는 동안: 자료의 조형물이 모두 더해진다',e.log.seen.filter(x=>String(x).startsWith('r1620:')).length===(D.zone[T1].props||[]).length+(D.zone[T1].wire||[]).length);
 ok('그린 뒤: room.props·핏자국 목록이 원래대로(저장·다른 덧씌우기 영향 없음)',r.props===before&&r.props.length===generic.length+kept.length&&r.r299Decals.length===3);
 ok('장면에 피가 없는 구역은 R299 핏자국을 그리지 않는다',e.log.stains===(D.zone[T1].stain?3:0));
 ok('그림을 미리 부른다',Object.values(D.atlas).some(a=>e.log.asked.includes(a[0])));
 for(let i=0;i<4;i++)e.sb.tick();ok('숨긴 장식은 r303Hide 로 표시(다른 덧씌우기가 다시 그리지 않게), 남길 것은 표시 없음',r.props.filter(p=>p.r303Hide==='r1620').length===generic.length&&!r.props.some(p=>p.r303Hide&&kept.some(k=>k.id===p.id)));
 ok('조형물 id 는 r1620: 로 시작(R113 접지 제외 약속)',e.A.rowsOf(r).rows.every(p=>p.id.startsWith('r1620:'+T1+':')));}
{const e=engine(),r=mk(T1);e.sb.room=r;const ex={r523Room:true,id:'r523:a',x:1,y:1},rg={regionalDecoration:true,id:'regional-detail:0',x:1,y:1},pl={id:'plain',x:1,y:1};for(const p of[ex,rg,pl])e.sb.drawProp(p);ok('꾸민 구역: 방 이름만 보고 붙은 일반 가구(R523)와 빌려 온 지역 장식은 그리지 않는다',JSON.stringify(e.log.props)==='["plain"]',e.log.props);
 e.log.props.length=0;e.sb.room={id:'dist04',layer:'STORY',exploration:{floorCells:[]},props:[]};for(const p of[ex,rg,pl])e.sb.drawProp(p);ok('회귀: 본편 지역은 그대로 그린다',e.log.props.length===3,e.log.props);}
{const e=engine();const story={id:'dist04',layer:'STORY',exploration:{floorCells:[[0,0]]},props:[...generic],enemies:[]};e.sb.room=story;e.sb.draw();ok('회귀: 본편 지역은 조형물을 숨기거나 더하지 않는다',e.log.seen.length===generic.length&&e.A.lamps(story)===null&&e.A.rowsOf(story)===null);
 const other=[...W.zones.keys()].find(id=>!D.zone[id]&&!/-RB-/.test(id)),r=mk(other,{props:[...generic]});e.sb.room=r;e.sb.draw();ok('회귀: 아직 꾸미지 않은 사몽 구역도 그대로',e.log.seen.length===generic.length&&e.sb.blocked(5,5)===false);
 for(const r2 of[null,{},{props:[]},{id:'x',props:[],exploration:null}])ok('빈 방에서도 죽지 않는다 '+JSON.stringify(r2),(()=>{try{return e.A.rowsOf(r2)===null&&e.A.lamps(r2)===null;}catch(_){return false;}})());}
{const e=engine({pref:'{"on":false}'}),r=mk(T1,{props:[...generic]});e.sb.room=r;e.sb.draw();ok('끄기(storyworld.r1620.set): 조형물·숨김·바닥 그림·막힘·등불 모두 원래대로',e.log.seen.length===generic.length&&Object.keys(e.sb.__STORYWORLD_TILES_R118__.regions).length===0&&e.A.lamps(r)===null&&!e.sb.blocked(...(()=>{const b=(D.zone[T1].solid||[[1,1,2,2]])[0];return[(b[0]+b[2])/2,(b[1]+b[3])/2];})(),.27,r));}
{const id=ids.find(k=>(D.zone[k].solid||[]).length);if(id){const e=engine(),r=mk(id),b=D.zone[id].solid[0];e.sb.room=r;const mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2;
 ok('막힘: 큰 물건 안은 막히고, 반지름만큼 밖은 안 막힌다(경계)',e.sb.blocked(mx,my,.27,r)&&e.sb.blocked(b[0]-.26,my,.27,r)&&!e.sb.blocked(b[0]-.28,my,.27,r)&&e.sb.blocked(-1,3,.27,r)&&!e.sb.blocked(mx,my,.27,{id:'dist04',layer:'STORY',exploration:{}}));
 r.enemies.push({x:mx,y:my,hp:5,homeX:mx,homeY:my},{x:mx,y:my,hp:0});e.sb.player.x=mx;e.sb.player.y=my;for(let i=0;i<3;i++)e.sb.tick();ok('큰 물건 속에서 깨어난 영웅·몹은 밖으로 나온다(죽은 몹은 그대로)',!e.sb.blocked(e.sb.player.x,e.sb.player.y,.3,r)&&!e.sb.blocked(r.enemies[0].x,r.enemies[0].y,.3,r)&&r.enemies[0].homeX===r.enemies[0].x&&r.enemies[1].x===mx);}
 else ok('막힘을 쓰는 구역이 하나는 있다',false);}
{const e=engine(),f=(q)=>{const t={repeat:{y:1},userData:{r118Tile:true}},b={userData:{r118Tile:true}},R={wallMaterial:{map:t},backgroundMaterial:{map:b,color:{setHex(h){this.h=h;}}}};e.sb.__STORYWORLD_PHASE1__={controller:{state:{three:R}}};const r=mk(T1);r.exploration.surface.art.wallRect=q;e.sb.room=r;e.sb.draw();e.sb.draw();return[t.repeat.y,R.backgroundMaterial.color.h];};
 const a=f([0,0,85,291]),b=f([0,0,128,128]);ok('벽 그림 높이: 길쭉한 벽 조각(85×291)에서만 3.42배 되돌리고, 한 번만 한다',Math.abs(a[0]-291/85)<1e-6&&b[0]===1,[a,b]);ok('방 밖 바닥은 어둡게 가라앉힌다',a[1]===(D.zone[T1].outside??0x3a383c));}
{const id=ids.find(k=>(D.zone[k].lamp||[]).length),e=engine(),l=id&&e.A.lamps(mk(id));ok('등불: 자료의 등 자리·반지름·색을 돌려준다',l&&l.length===D.zone[id].lamp.length&&l.every((q,i)=>q.x===D.zone[id].lamp[i][0]&&q.r===D.zone[id].lamp[i][2]));}
{const id=ids.find(k=>(D.zone[k].props||[]).some(p=>p[3]?.w)),e=engine();if(id){const r=mk(id);e.sb.room=r;e.sb.cam={x:20,y:12};e.sb.zoom=.4;e.sb.draw();const w=e.log.frames.filter(f=>f.owner?.r83DoorPlane);ok('벽걸이는 세로 벽면(r83DoorPlane)에 실린다(벽 속에 묻히지 않음)',w.length>0&&w.every(f=>{const q=f.owner.r83DoorPlane;return(q.ay===q.by&&q.bx-q.ax===2)||(q.ax===q.bx&&q.by-q.ay===2);}),w.length);}else ok('벽걸이를 쓰는 구역이 있다',false);}
{const e=engine(),pack={atlas:{t:['assets/x.webp',64,64,2]},art:{t_a:['t',0,0,32,32,16,28,[]]},look:{last302:{file:'f',dir:'d/',floor:1,wall:1}},zone:{last302:{props:[['t_a',5,5]],solid:[[4,4,6,6]],lamp:[[5,7,3]]}}};e.A.register(pack);const r={id:'last302',layer:'STORY',exploration:{floorCells:[]},props:[],enemies:[]};e.sb.room=r;e.sb.draw();
 ok('다른 묶음(본편 지역 id)도 같은 길로 놓인다 — 나머지 스토리 맵 스레드가 자료만 더해 쓴다',e.log.seen.length===1&&e.sb.blocked(5,5,.27,r)&&e.sb.__STORYWORLD_TILES_R118__.regions.last302?.file==='f'&&e.A.lamps(r).length===1);
 e.A.register({zone:{[T1]:{props:[]}}});ok('다른 묶음이 이미 있는 구역을 덮어쓰지 못한다',e.A.data.zone[T1].props?.length===(D.zone[T1].props||[]).length);}
{const code=src.replace(/\/\/.*$/mg,'').replace(/\/\*[\s\S]*?\*\//g,'');ok('무작위 없음(같은 구역은 늘 같은 모습), 저장·체력·지형 쓰기 없음',!/Math\.random|saveGame|\.hp\s*=[^=]|floorCells\s*=[^=]|\.walls\s*=[^=]/.test(code));ok('둥근 그림자 없음(사용자 규칙)',!/ellipse|createRadialGradient|CircleGeometry/.test(code));}

// ---- ⑤ 함께 고친 덧씌우기 ------------------------------------------------------------------------
{const m=rd(path.join(SRC,'play-r113.js')).match(/const FIXED_ID=(\/.*?\/);/),re=m&&vm.runInNewContext(m[1]);ok('R113 접지: r1620: 은 옮기지 않고, 원래 목록·일반 조형물 판정은 그대로',re&&re.test('r1620:sz115-RG-11:3')&&['ward-1','r83x','door-1','gate','portal','exit','r92:light','r103:back','chest','r71:point-drop'].every(s=>re.test(s))&&!re.test('r115:x')&&!re.test('xr1620:1'));}
for(const f of['light-atmos-r300.js','dark-r123.js']){const s=rd(path.join(SRC,f)),i=s.indexOf('function lightsOf(r){');let d=0,j=i;for(;j<s.length;j++){if(s[j]==='{')d++;if(s[j]==='}'&&--d===0)break;}const fn=s.slice(i,j+1),own=[{x:1,y:2,r:3,c:[1,1,1]}],run=set=>{const c={window:set?{__STORYWORLD_SAMONG_SET_R1620__:{lamps:r=>r.dressed?own:null}}:{},lightCache:new WeakMap(),cache:new WeakMap(),isLight:p=>p.light,Math,Number,Object,Array,rowsOf:()=>[],LIGHT:/x/,MAX:9};vm.createContext(c);return vm.runInContext('('+fn+')',c);};
 let a,b,c;try{a=run(true)({dressed:true,props:[{light:true,x:9,y:9}]});}catch(e){a=String(e);}ok(f+' 꾸민 구역은 실제로 선 등만 빛난다',a===own,a);ok(f+' 등 색을 받는다',/l\.c\|\|warm|p\.c\?/.test(s));}
console.log('R1620 CPU '+(n-bad)+'/'+n+' 통과');process.exit(bad?1:0);
