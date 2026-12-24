// R1620 사몽·사몽역행 방 꾸밈 — CPU 검사(화면 검증 아님, GPU·실기기 미검증).
//  사용자 2026-12-23 "사몽에피소드랑 사몽역행쪽맵및 조형물도 고품질화해줘 서사에맞게", "자산들마다 각 객체는 깔끔해야함", "시대상과상황에 안맞는조형물및 맵 그리고 맵중복사용등".
//  ① 연결(태그 순서·배포 사본·목록 해시·CI)  ② 자료(그림 자리·타일·구역 id)  ③ 배치(실제 구역 지형과 실제 엔진 벽 판정으로 길·단서·출입구·기억 조각·상자가 막히지 않음)
//  ④ 동작(숨김·보존·되돌림·막힘·등불·벽 그림 크기·끄기·본편 영향 없음)  ⑤ 함께 고친 덧씌우기(R113 접지·R300/R123 빛 웅덩이)
//  node r1620-cpu-check.cjs --dump → 놓인 자리를 JSON 으로(그림 검사 r1620-art-check.py 가 읽는다)
'use strict';
const crypto=require('crypto'),{fs,path,vm,R96,ROOT,SRC,RT,rd,NAMES,PACKS,world,engine,webp}=require('./lib.cjs');
const DUMP=process.argv.includes('--dump');let bad=0,n=0;const ok=(m,c,d)=>{n++;if(!c)bad++;if(!DUMP&&(!c||process.env.VERBOSE))console.log((c?'PASS ':'FAIL ')+m+(c||d===undefined?'':' :: '+(typeof d==='string'?d:JSON.stringify(d)).slice(0,400)));};
const src=rd(path.join(SRC,NAMES.engine)),dataSrc=rd(path.join(SRC,NAMES.data));
if(!src||!dataSrc){console.log('FAIL client-source 에 '+NAMES.engine+'·'+NAMES.data+' 가 없다');console.log('R1620 CPU 0/1 통과');process.exit(1);}

// ---- ① 연결 ----------------------------------------------------------------------------------
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),man=new Map(JSON.parse(rd(path.join(R96,'runtime-manifest.json'))).files.map(f=>[f.path,f.sha256])),inputs=new Set(JSON.parse(rd(path.join(R96,'runtime-inputs.json'))).textPaths);
for(const f of[NAMES.engine,NAMES.data,'play-r113.js','light-atmos-r300.js','dark-r123.js']){const a=rd(path.join(SRC,f)),b=rd(path.join(RT,f));ok(f+' 배포 사본·목록 해시가 원본과 같다',a&&a===b&&man.get(f)===sha(b)&&inputs.has(f));}
const html=rd(path.join(RT,'index.html')),tag=f=>'<script src="./'+f+'"></script>';
ok('태그: 바탕 자료, 장마다의 자료 묶음, 엔진이 이어진 줄에 한 번씩',html.split([NAMES.data,...PACKS,NAMES.engine].map(tag).join('\n')).length===2&&PACKS.every(f=>html.split(f+'"').length===2)&&html.split(NAMES.engine+'"').length===2&&html.split(NAMES.data+'"').length===2);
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
 for(const id of ids)for(const p of D.zone[id].props||[]){if(p[3]?.alt)used.add(p[3].alt);for(const k of p[3]?.seq||[])used.add(k);}const idle=Object.keys(D.art).filter(k=>!used.has(k));ok('쓰지 않는 그림이 묶음에 남아 있지 않다(군더더기 없음)',!idle.length,idle);}
{const w=[];for(const[id,l]of Object.entries(D.look)){const s=webp(path.join(RT,l.dir+l.file+'.webp'));if(!s||s[0]!==2048||s[1]!==1024||!man.has(l.dir+l.file+'.webp')||!Number.isInteger(l.floor)||!Number.isInteger(l.wall)||!W.zones.has(id))w.push([id,l.file,s]);}ok('바닥·벽 그림: 2048×1024, 목록에 있음, 구역 id 맞음',!w.length,w);
 ok('꾸민 구역은 저마다 바닥·벽 그림이 있다',ids.every(id=>D.look[id]),ids.filter(id=>!D.look[id]));}
{const want=new Set([...Object.values(D.atlas).map(a=>a[0]),...Object.values(D.look).map(l=>l.dir+l.file+'.webp'),...ids.flatMap(id=>(D.zone[id].decal||[]).map(d=>d[0])),...ids.flatMap(id=>(D.zone[id].block||[]).flatMap(b=>b.slice(0,2))),...Object.values(D.chest||{}).map(c=>c[0]),...Object.values(D.clue||{}).map(c=>c[0])]),have=[];const walk=d=>{for(const f of fs.existsSync(path.join(RT,d))?fs.readdirSync(path.join(RT,d),{withFileTypes:true}):[])f.isDirectory()?walk(d+'/'+f.name):have.push(d+'/'+f.name);};walk('assets/r1620');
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
if(DUMP){fs.writeSync(1,JSON.stringify({atlas:D.atlas,art:D.art,look:D.look,chest:D.chest,zone:dump,raw:D.zone}));process.exit(0);}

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
{const code=src.replace(/\/\/.*$/mg,'').replace(/\/\*[\s\S]*?\*\//g,'');ok('무작위 없음(같은 구역은 늘 같은 모습), 저장·체력·지형 쓰기 없음',!/Math\.random|saveGame|\.hp\s*=[^=]|floorCells\s*=[^=]|\.walls\s*=[^=]/.test(code));const i=code.indexOf('function chestGlow('),j=code.indexOf('const bare=',i),glow=i<0?'':code.slice(i,j),rest=i<0?code:code.slice(0,i)+code.slice(j);ok('둥근 그림자 없음(사용자 규칙): 둥근 그림은 상자 밑의 더하는 빛 하나뿐',!/ellipse|createRadialGradient|CircleGeometry/.test(rest)&&(!glow||/globalCompositeOperation='lighter'/.test(glow)&&!/rgba\(0,/.test(glow)));}

// ---- ⑥ 7분야 심사 1차(2026-12-23, 평균 8.24)에서 지적된 것 ------------------------------------------
//  ③ 보물상자: 뭉개진 도트 그림(R712) → 같은 그림체로 새로 그린 상자. 사몽 모든 구역에서, 그리는 동안만 바뀌고 원래 물건·저장·여는 판정은 그대로다.
{const OLD=o=>({path:'assets/r712/chest-'+(o?'open.png':'closed.png'),height:o?74:54}),run=(room,pref)=>{const e=engine(pref?{pref}:{});e.sb.room=room;const got=[];const b=e.sb.drawProp;e.sb.draw();return{e,seen:e.log.drawn.filter(p=>/chest/.test(p.id))};};
 const box=(o,k)=>k==='corner'?{id:'r1282chest:D:1',cornerChestR1282:{id:'1',open:o},...OLD(o),x:15,y:21}:{id:'r103chest:a',chestR103:'a',growthR103:'chest',...OLD(o),x:15,y:21},C=D.chest||{},plain=[...W.zones.keys()].find(id=>!D.zone[id]&&!/-RB-/.test(id));
 for(const[name,id]of[['꾸민 구역',T1],['아직 꾸미지 않은 사몽 구역',plain]])for(const k of['growth','corner'])for(const o of[false,true]){const p=box(o,k),r=mk(id,{props:[p]}),q=run(r).seen[0],w=C[o?'open':'closed'];
  ok(`상자(${name}·${k}·${o?'열림':'닫힘'}): 새 그림, 크기는 원래와 비슷, 원래 물건은 그대로`,!!w&&q?.path===w[0]&&q.height===w[1]&&Math.abs(w[1]/(o?74:54)-1)<=.35&&p.path===OLD(o).path&&p.height===OLD(o).height&&r.props[0]===p,{q,w});}
 {const p=box(false),r=mk(plain,{props:[p]}),e=engine();e.sb.room=r;e.sb.draw();Object.assign(p,OLD(true));e.sb.draw();const l=e.log.drawn.filter(q=>/chest/.test(q.id));ok('상자를 열면 바로 다음 그림부터 열린 상자',!!C.open&&l.length===2&&l[0].path===C.closed[0]&&l[1].path===C.open[0],l);}
 {const p={...box(false),path:'assets/other/box.png',height:40},r=mk(plain,{props:[p]});ok('경계: 다른 그림을 쓰는 상자는 바꾸지 않는다',run(r).seen[0]?.path==='assets/other/box.png');}
 {const p=box(false),r=mk(plain,{props:[p]}),e=engine({ready:()=>false});e.sb.room=r;e.sb.draw();ok('경계: 새 상자 그림을 아직 못 읽었으면 원래 상자를 그린다(빈자리 없음), 그림은 미리 부른다',e.log.drawn[0]?.path===OLD(false).path&&!!C.closed&&e.log.asked.includes(C.closed[0]),e.log.drawn);}
 {const p=box(false),r={id:'dist04',layer:'STORY',exploration:{floorCells:[[0,0]]},props:[p],enemies:[]};ok('회귀: 본편 지역의 상자는 그대로',run(r).seen[0]?.path===OLD(false).path);const r2=mk(T1,{props:[box(false)]});ok('회귀: 끄면 원래 상자',run(r2,'{"on":false}').seen[0]?.path===OLD(false).path);}
 for(const k of['closed','open']){const f=C[k]?.[0],s=f&&webp(path.join(RT,f));ok('상자 그림 '+k+': 파일·목록 해시, 화면 크기의 3배 이상으로 또렷함',!!s&&s[1]>=C[k][1]*3&&man.get(f)===sha(fs.readFileSync(path.join(RT,f))),{f,s});}}
//  ② S-01 검은 리본: 바닥에 그은 줄(금·오류로 읽힘)이 아니라 의자 등받이에서 벽 속으로 팽팽히 당겨진 비단 끈
{const id='sz115-S01-3',z=D.zone[id],R=z.ribbon||[],long=(z.line||[]).filter(l=>{let s=0;for(let i=2;i<l[3].length;i+=2)s+=Math.hypot(l[3][i]-l[3][i-2],l[3][i+1]-l[3][i-1]);return s>3;});ok('S-01 바닥을 가로지르는 긴 검은 줄이 없다',!long.length,long.length);
 const seat=(z.props||[]).filter(p=>/^s01_(chair|[mw]\d)_[ns]$|^s01_host$/.test(p[0])).map(p=>({k:p[0],x:p[1],y:p[2],side:p[0]==='s01_host'?'w':p[0].slice(-1)})),back=q=>q.side==='n'?[q.x,q.y-.55]:q.side==='s'?[q.x,q.y+.55]:[q.x-.55,q.y],rm=W.zones.get(id).z.rooms[0],wall={n:rm.y+.12,w:rm.x+.12,s:rm.y+rm.h-.12};
 const own=seat.map(q=>{const b=back(q);return R.filter(l=>Math.hypot(l[0]-b[0],l[1]-b[1])<.45&&l[2]>.5&&l[2]<1.15);});ok('자리마다 리본 한 가닥이 등받이 매듭에서 시작한다(사람·빈 의자·주인 모두)',seat.length>=20&&own.every(l=>l.length===1)&&R.length===seat.length,own.map((l,i)=>l.length===1?'':seat[i].k+'@'+seat[i].x).filter(Boolean));
 const end=seat.map((q,i)=>{const l=own[i][0];if(!l)return false;const f=wall[q.side],v=q.side==='w'?l[3]:l[4];return Math.abs(v-f)<=.12&&l[5]>.3&&l[5]<1.6;});ok('리본은 뒤쪽 벽면 속으로 들어간다',seat.length>0&&end.every(Boolean),end.map((v,i)=>v?'':seat[i].k).filter(Boolean));
 const slit=(z.props||[]).filter(p=>/^s01_wall_slit_/.test(p[0]));ok('벽에 들어가는 자리마다 꿰맨 벽지의 틈이 있다(보이는 북·서쪽 벽)',slit.length>=4&&seat.every((q,i)=>q.side==='s'||(own[i][0]&&slit.some(s=>Math.hypot(s[1]-own[i][0][3],s[2]-own[i][0][4])<.35))),slit.length);
 ok('제 두께의 끈(폭 .06~.16칸)이고 살짝만 처진다',R.length>0&&R.every(l=>l[6]>=.06&&l[6]<=.16&&Math.abs(l[8]||0)<=.25),R[0]);}
//  ⑧ 움직임: 게임 시간으로만 움직이고(멈추면 멈춤), 끝은 매인 채 가운데만 떨리고, '움직임 줄이기'면 선다. 시계는 한 초에 한 칸, 여자가 떨 때 다 같이 멎는다
{const none=()=>[[NaN,NaN,NaN],[NaN,NaN,NaN]],e=engine(),M={ribbon:none,wire:none,hand:()=>NaN,...(e.A.motion||{})},z1=D.zone['sz115-S01-3'],z2=D.zone['sz115-RG-11'],far=(a,b)=>Math.max(...a.map((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1],p[2]-b[i][2]))),ends=(a,b)=>Math.max(far([a[0]],[b[0]]),far([a.at(-1)],[b.at(-1)]));
 const T=[...Array(60)].map((_,i)=>i*.37);
 {let mx=0,ed=0,same=true,mv=0;for(const q of z1.ribbon||[]){const at=t=>M.ribbon(q,t),r0=M.ribbon(q,null);for(const t of T){const a=at(t),b=at(t+.11);mx=Math.max(mx,far(a,r0));ed=Math.max(ed,ends(a,r0));mv=Math.max(mv,far(a,b));same=same&&far(a,at(t))===0;}}ok('S-01 리본이 떨린다: 가운데 .02~.18칸(2차 심사: 떨림이 안 보였다), 양 끝은 그대로, 같은 시각이면 같은 모양',mv>.02&&mx<=.18&&ed<1e-6&&same,{mx,ed,mv});}
 {let mx=0,ed=0,mv=0;for(const w of z2.wire||[])for(let i=0;i<w[5].length;i++){const r0=M.wire(w,i,null);for(const t of T){const a=M.wire(w,i,t),b=M.wire(w,i,t+.11);mx=Math.max(mx,far(a,r0));mv=Math.max(mv,far(a,b));ed=Math.max(ed,ends(a,r0));}}ok('R-07 손가락의 실이 떨린다: 가운데 .02~.18칸, 양 끝은 그대로',mv>.02&&mx<=.18&&ed<1e-6,{mx,ed,mv});}
 {const h=z1.hand||[],clocks=z1.props.filter(p=>/^s01_clock/.test(p[0]));ok('천장에서 내려온 시계마다 초침이 있다',clocks.length>=4&&h.length===clocks.length&&clocks.every(c=>h.some(q=>Math.abs(q[0]-c[1])<.05)),h.length);
  let step=[],stop=0,all=true;const a=(q,t)=>M.hand(q,t);for(let t=0;t<60;t+=.25){const d=h.map(q=>((a(q,t+1)-a(q,t))*180/Math.PI+720)%360);all=all&&d.every(v=>Math.abs(v-d[0])<1e-6);if(d.length)step.push(+d[0].toFixed(3));}stop=step.filter(v=>v===0).length;
  ok('초침은 한 초에 6도씩 뛰고, 다 같이 멎었다가 다시 간다(여자가 떨 때)',h.length>0&&all&&step.every(v=>v===6||v===0)&&stop>=4&&stop<=step.length*.3,{stop,n:step.length});
  let q=h[0],hold=0;for(let i=0;i<20;i++)hold+=q&&a(q,3+i/20*.9)===a(q,3)?1:0;ok('한 초 동안은 가만히 있다가 뛴다(미끄러지지 않음)',hold>=17,hold);}
 {const s={ribbon:none,wire:none,...(engine({base:{settings:{reducedMotion:true}}}).A.motion||{})},q=(z1.ribbon||[])[0],w=(z2.wire||[])[0];ok("'움직임 줄이기'를 켜면 리본·실이 서 있다",!!q&&!!w&&far(s.ribbon(q,1.3),s.ribbon(q,4.9))===0&&far(s.wire(w,0,1.3),s.wire(w,0,4.9))===0);}}
//  ① 바닥: 벽 가까이는 어둡게, 빛은 장면의 가운데(식탁·미카엘라)로 모은다
//    (둥근 마당·미로·여러 방이 이어진 구역은 방 네모(vig) 대신 바닥 모양대로 어두워지는 edge 를 쓴다)
for(const id of ids){const z=D.zone[id],w=[];if(z.edge&&!(z.edge[0]>=1.2&&z.edge[1]>=.25&&z.edge[1]<=.8))w.push(['edge',z.edge]);for(const R of z.edge?[]:W.zones.get(id).z.rooms){const v=(z.vig||[]).find(v=>Math.abs(v[0]-R.x)<=.5&&Math.abs(v[1]-R.y)<=.5&&Math.abs(v[2]-R.x-R.w)<=.5&&Math.abs(v[3]-R.y-R.h)<=.5);if(!v)w.push(R.name+' 없음');else if(!(v[5]>=.3&&v[5]<=.8&&v[4]>=1.5&&v[4]<=Math.min(R.w,R.h)*.48))w.push([R.name,v]);}
 ok(id.replace('sz115-','')+' 방마다 벽 쪽 바닥이 어두워지고 가운데는 남는다',!w.length,w);
 const g=z.glow||[];ok(id.replace('sz115-','')+' 장면의 가운데에 빛이 모인다(바닥 위, 세기 .5 이하)',g.length>=1&&g.length<=16&&g.every(q=>q[2]>0&&q[2]<=8&&q[3]>0&&q[3]<=8&&q[5]>0&&q[5]<=.5),g.slice(0,3));}
{const on=(id,x,y)=>(D.zone[id].glow||[]).some(q=>((x-q[0])/q[2])**2+((y-q[1])/q[3])**2<.5),t=D.zone['sz115-S01-3'].props.filter(p=>/^s01_table/.test(p[0])),m=D.zone['sz115-RG-11'].props.find(p=>p[0]==='rg_michaela');ok('빛은 식탁 위와 미카엘라 자리에 모인다',t.length>5&&t.every(p=>on('sz115-S01-3',p[1],p[2]))&&on('sz115-RG-11',m[1],m[2]));}
//  ⑤ 문: 같은 문을 두 번 쓰지 않는다
{const l=D.zone['sz115-RG-11'].props.filter(p=>/^g_door_/.test(p[0])).map(p=>p[0].replace(/^g_door_|_[nw]$/g,''));ok('R-07 상담실의 세계의 문은 모두 다르다(10가지 이상)',l.length>=10&&new Set(l).size===l.length,l);const w=D.zone['sz115-RG-11'].wire.flatMap(q=>q[5]).length;ok('문마다 손가락에서 이어진 실이 있다',w===l.length,[w,l.length]);}
//  ⑤ 솟는 손 네 개가 같은 순간 같은 모습이 아니다(크기·때·방향)
{const s=rd(path.join(SRC,'samong-r103.js')),m=s.match(/play\?\.\('hands-blood',px,py,(\{[^}]*\})\)/),o=m?[0,1,2,3].map(i=>vm.runInNewContext('('+m[1]+')',{i})):[];ok('물결 때 솟는 손: 넷의 크기·때가 서로 다르고 좌우도 섞인다',o.length===4&&new Set(o.map(q=>q.k)).size===4&&Math.max(...o.map(q=>q.k))-Math.min(...o.map(q=>q.k))>=.2&&Math.max(...o.map(q=>q.k))<=1&&new Set(o.map(q=>q.delay)).size===4&&Math.max(...o.map(q=>q.delay))<=.6&&new Set(o.map(q=>!!q.flip)).size===2,o);}

// ---- 2차 심사(8.51) 지적 -------------------------------------------------------------------------
{const id='sz115-S01-3',z=D.zone[id],R=z.ribbon||[],e=engine(),M=e.A.motion||{},far0={x:-90,y:-90},sash=(q,h=far0,t=null)=>{try{return M.sash(q,h,t);}catch(_){return[];}},hex=h=>{const v=parseInt(String(h||'#ffffff').slice(1),16);return(.3*(v>>16)+.59*(v>>8&255)+.11*(v&255))/255;},mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
 //  ① 쇠막대가 아니라 검은 비단: 어둡고, 납작한 띠가 한두 번 꼬이고, 조금 처진다
 ok('끈은 검은 비단(밝은 쪽도 어둡다)',hex(z.satin?.[0])<=.06&&hex(z.satin?.[1])<=.42,z.satin);
 {const bad=R.map((q,i)=>{const w=sash(q).map(s=>s.w),mx=Math.max(...w),mn=Math.min(...w);let dips=0;for(let k=1;k<w.length-1;k++)if(w[k]<w[k-1]&&w[k]<=w[k+1]&&w[k]<mx*.5)dips++;return w.length>=17&&mx<=.085&&mn<=mx*.4&&dips>=1&&dips<=3&&q[8]>=.06&&q[8]<=.25?null:[i,mx,mn,dips,q[8]];}).filter(Boolean);ok('끈마다 폭 .085칸 이하의 띠가 한두 번 꼬여 좁아졌다 넓어지고 가운데가 처진다',R.length>=20&&!bad.length,bad[0]||bad.length);}
 //  ② 또렷한 끈은 6~8개, 나머지는 물러난다 / 영웅 앞을 지나는 끈은 옅어진다
 {const a=R.map(q=>mean(sash(q).map(s=>s.a))),clear=a.filter(v=>v>=.8).length;ok('또렷한 끈은 6~8개이고 나머지는 어둠으로 물러난다(평균 진하기 .65 이하)',a.length>=20&&clear>=6&&clear<=8&&a.every(v=>v>=.8||(v<=.65&&v>=.12)),a.map(v=>+v.toFixed(2)));}
 {const q=R.find(q=>q[4]>20)||R[0],c=q&&{x:(q[0]+q[3])/2,y:(q[1]+q[4])/2},f=q?sash(q):[],n=q?sash(q,{x:c.x-.35,y:c.y-.35}):[],r=f.map((s,i)=>s.a>.05?n[i].a/s.a:1);ok('영웅 몸 앞을 지나는 끈은 그 둘레만 옅어진다(.4 이하), 먼 쪽은 그대로',r.length>0&&Math.min(...r)<=.4&&r[0]===1,r.map(v=>+v.toFixed(2)));}
 //  ③ 끝: 뒤쪽 끈은 시종 인형과 시계 사이의 벽지로, 앞쪽 끈은 벽에 닿기 전에 어둠 속으로 사라진다
 {const wy=W.zones.get(id).z.rooms[0].y+.05,cover=(z.props||[]).filter(p=>/^s01_(doll_n|clock)/.test(p[0])).map(p=>[p[0],p[1]-(p[2]-wy)]),slit=(z.props||[]).filter(p=>p[0]==='s01_wall_slit_n').map(p=>p[1]),near=slit.map(x=>Math.min(...cover.map(c=>Math.abs(c[1]-x))));ok('벽지의 틈은 화면에서 시종 인형·시계에 가리지 않는다(.55칸 넘게 떨어짐)',slit.length>=4&&near.every(v=>v>=.55),near);}
 {const S=R.filter(q=>q[4]>20);ok('앞쪽 끈은 벽에 닿기 전에 사라진다(벽 윗선에서 끊기지 않음)',S.length>=9&&S.every(q=>{const a=sash(q).map(s=>s.a);return a[0]>=.55&&a.at(-1)<=.02&&a.every((v,i)=>!i||v<=a[i-1]+1e-9);}),S[0]&&sash(S[0]).map(s=>+s.a.toFixed(2)));}
 //  ⑦ 여자가 떠는 2초: 등불이 함께 한 단계 어두워지고, 시종 인형이 고개를 꺾는다
 {const k=t=>{try{return M.dim(t);}catch(_){return NaN;}};let jump=0;for(let t=0;t<40;t+=1/30)jump=Math.max(jump,Math.abs(k(t+1/30)-k(t)));ok('시계가 멎는 동안 등불도 어두워졌다가 돌아온다(갑자기 번쩍이지 않음)',k(5)===1&&k(18)<=.6&&k(18)>=.25&&k(25)===1&&jump<=.15,[k(5),k(18),jump]);const s=engine({base:{settings:{reducedMotion:true}}}).A.motion||{};ok("'움직임 줄이기'면 등불도 그대로",s.dim?.(18)===1,s.dim?.(18));}
 {const pend=t=>{const q=engine({ready:()=>true});q.sb.time=t;q.sb.room=mk(id);q.sb.draw();const a=D.art.s01_hang_pendant,l=q.log.frames.filter(f=>f.path===D.atlas[a[0]][0]&&f.rect[0]===a[1]&&f.rect[1]===a[2]),table=q.log.frames.find(f=>{const b=D.art['s01_table_1']||D.art[Object.keys(D.art).find(k=>/^s01_table/.test(k))];return f.path===D.atlas[b[0]][0]&&f.rect[0]===b[1]&&f.rect[1]===b[2];});return[l.map(f=>f.o.filter),table?.o.filter];},x=pend(5),y=pend(18);ok('떠는 동안 갓등의 갓도 함께 어두워지고, 식탁은 그대로',x[0].length===3&&y[0].length===3&&x[0].every(f=>!/brightness\(\.?0?\.[1-7]/.test(f.replace('brightness(.92)','')))&&y[0].every(f=>/ brightness\(0?\.\d+\)$/.test(f)&&Number(/([\d.]+)\)$/.exec(f)[1])<=.7)&&x[1]===y[1],[x[0][0],y[0][0]]);}
 {const dolls=(z.props||[]).filter(p=>/^s01_doll_/.test(p[0]));ok('벽가의 시종 인형마다 앞을 보는 그림이 따로 있다',dolls.length>=9&&dolls.every(p=>p[3]?.alt&&D.art[p[3].alt]&&p[3].alt!==p[0]),dolls[0]);
  const shot=(t,o={})=>{const q=engine({ready:()=>true,...o});q.sb.time=t;q.sb.room=mk(id);q.sb.draw();const A=D.art,find=k=>{const a=A[k];return a?q.log.frames.filter(f=>f.path===D.atlas[a[0]][0]&&f.rect[0]===a[1]&&f.rect[1]===a[2]).length:0;};return[dolls.reduce((n,p)=>n+find(p[0]),0),dolls.reduce((n,p)=>n+(p[3]?.alt?find(p[3].alt):0),0)];},a=shot(5),b=shot(18),c=shot(5,{base:{settings:{reducedMotion:true}}});
  const each=new Set(dolls.map(p=>p[0])).size;ok('보통 때는 앞을 보다가, 여자가 떨면 다 같이 여자를 돌아본다',dolls.length>0&&a[0]===0&&a[1]>=each&&b[1]===0&&b[0]>=each,[a,b]);ok("'움직임 줄이기'면 돌아본 채로 서 있다",c[0]>=each&&c[1]===0,c);}}
//  ④ 상자: 앞면 위에 겹치던 또렷한 노란 타원 두 겹 대신, 바닥에 눕는 부드러운 빛
{const mkc=o=>({id:'r103:chest:1',samongR103:'chest',growthR103:'chest',chestR103:'k',path:'assets/r712/chest-closed.png',height:54,x:15,y:21,...o}),run=(p,o={})=>{const e=engine({ready:()=>true,...o}),got=[];const b=e.sb.drawProp;e.sb.room=mk([...W.zones.keys()].find(i=>!D.zone[i]&&!/-RB-/.test(i)),{props:[p]});e.sb.draw();return e.log;};
 const own=mkc(),before=JSON.stringify(own),l=run(own),k=l.ground||[],c={id:'r1282chest:1',cornerChestR1282:{open:false,k:'a'},path:'assets/r712/chest-closed.png',height:54,x:15,y:21},lc=run(c);
 ok('새 상자를 그릴 때 옛 타원 빛을 부르는 표식이 넘어가지 않는다(원래 물건은 그대로)',l.raw?.length===1&&!l.raw[0].growthR103&&lc.raw?.length===1&&!lc.raw[0].cornerChestR1282&&JSON.stringify(own)===before&&own.growthR103==='chest',l.raw?.[0]);
 ok('닫힌 상자 밑에 가장자리가 흐린 빛 하나를 바닥에 눕혀, 상자보다 먼저 그린다',k.length===1&&k[0].owner?.groundAligned===true&&k[0].stops>=3&&k[0].last===0&&k[0].drawnBefore===0&&k[0].placed&&(lc.ground||[]).length===1,k[0]);
 {const e=engine({ready:()=>true});e.sb.room=mk([...W.zones.keys()].find(i=>!D.zone[i]&&!/-RB-/.test(i)),{props:[mkc()]});const b=e.sb.draw;const d0=e.sb.drawProp;e.sb.draw();const n1=e.log.ground.length;e.sb.drawProp(e.log.raw[0]);e.sb.draw();ok('한 그림에 상자를 두 번 그려도 빛은 한 번, 다음 그림에서는 다시 한 번',n1===1&&e.log.ground.length===2,[n1,e.log.ground.length]);}
 ok('경계: 연 상자 밑에는 빛이 없다',!(run(mkc({path:'assets/r712/chest-open.png'})).ground||[]).length&&!(run({...c,cornerChestR1282:{open:true},path:'assets/r712/chest-open.png'}).ground||[]).length);}
//  ⑤ 바닥에서 솟는 손은 앞벽에 겹치지 않는 바닥에서만
{const s=rd(path.join(SRC,'samong-r103.js')),m=s.match(/const handSpotR1620=(\(.*?\)=>.*?);\n/),f=m?vm.runInNewContext('('+m[1]+')'):null,room=(x,y)=>x<3||y<3||x>30||y>26;ok('솟는 손의 자리: 방 안은 되고, 앞벽(남·동) 세 칸 안과 방 밖은 안 된다',!!f&&f(15,15,room)&&!f(15,24.2,room)&&!f(28.5,15,room)&&!f(15,40,room)&&f(15,22,room)&&f(4,4,room));ok('물결의 손이 그 자리만 쓴다',/handSpotR1620\(px,py/.test(s));}

// ---- ⑤ 함께 고친 덧씌우기 ------------------------------------------------------------------------
{const m=rd(path.join(SRC,'play-r113.js')).match(/const FIXED_ID=(\/.*?\/);/),re=m&&vm.runInNewContext(m[1]);ok('R113 접지: r1620: 은 옮기지 않고, 원래 목록·일반 조형물 판정은 그대로',re&&re.test('r1620:sz115-RG-11:3')&&['ward-1','r83x','door-1','gate','portal','exit','r92:light','r103:back','chest','r71:point-drop'].every(s=>re.test(s))&&!re.test('r115:x')&&!re.test('xr1620:1'));}
for(const f of['light-atmos-r300.js','dark-r123.js']){const s=rd(path.join(SRC,f)),i=s.indexOf('function lightsOf(r){');let d=0,j=i;for(;j<s.length;j++){if(s[j]==='{')d++;if(s[j]==='}'&&--d===0)break;}const fn=s.slice(i,j+1),own=[{x:1,y:2,r:3,c:[1,1,1]}],run=set=>{const c={window:set?{__STORYWORLD_SAMONG_SET_R1620__:{lamps:r=>r.dressed?own:null}}:{},lightCache:new WeakMap(),cache:new WeakMap(),isLight:p=>p.light,Math,Number,Object,Array,rowsOf:()=>[],LIGHT:/x/,MAX:9};vm.createContext(c);return vm.runInContext('('+fn+')',c);};
 let a,b,c;try{a=run(true)({dressed:true,props:[{light:true,x:9,y:9}]});}catch(e){a=String(e);}ok(f+' 꾸민 구역은 실제로 선 등만 빛난다',a===own,a);ok(f+' 등 색을 받는다',/l\.c\|\|warm|p\.c\?/.test(s));}
//  3차 심사: 옛 바닥 무늬(R123 의 바늘땀·꽃잎·체커)는 화면 위 이펙트라 새로 꾸민 구역의 의자·손님 위에 겹쳤다 → 꾸민 구역에서는 그리지 않는다. 문 너머 그림자는 그대로
{const s=rd(path.join(SRC,'samong-mood-r123.js')),i=s.indexOf('function ground(){');let d=0,j=i;for(;j<s.length;j++){if(s[j]==='{')d++;if(s[j]==='}'&&--d===0)break;}const fn=s.slice(i,j+1);
 const run=(own,floor=true,api=true)=>{const room={},st={decals:[1],ghosts:[1]},log=[],c={prefs:{mood:true,floor},live:()=>true,dream:()=>true,cur:st,rooms:new Map([[room,st]]),room,ctx:{commands:[],save(){},restore(){}},player:{x:0,y:0},stats:{cmdsMax:0},scope:(o,f)=>f(),drawDecals:()=>log.push('무늬'),drawGhosts:()=>log.push('그림자'),window:{}};
  if(api)c.window.__STORYWORLD_SAMONG_SET_R1620__={lamps:r=>{if(own==='오류')throw new Error('x');return r===room&&own?[]:null;}};vm.createContext(c);try{vm.runInContext('('+fn+')()',c);}catch(e){return String(e);}return log.join('·');};
 ok('꾸민 구역: 옛 바닥 무늬를 그리지 않는다',run(true)==='그림자',run(true));ok('다른 구역: 옛 바닥 무늬 그대로',run(false)==='무늬·그림자',run(false));
 ok('꾸밈 자료가 없거나 오류여도 옛 바닥 무늬 그대로',run(false,true,false)==='무늬·그림자'&&run('오류')==='무늬·그림자',[run(false,true,false),run('오류')]);ok('바닥 무늬 설정을 끄면 어디서나 없다',run(false,false)==='그림자',run(false,false));}
console.log('R1620 CPU '+(n-bad)+'/'+n+' 통과');process.exit(bad?1:0);
