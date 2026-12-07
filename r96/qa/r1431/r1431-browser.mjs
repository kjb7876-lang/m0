// R1431 무한의 탑 완전 3D 보스방 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  빌드한 사이트를 정적 서버로 띄우고(SW_URL, 기본 http://127.0.0.1:4410/m0/) 실제 게임에서 탑에 들어가 본다.
//  ① WebGL 문맥 수가 늘지 않음 ② 탑 방 표시·무한생존 표시 없음 ③ 방 메시가 같은 장면에 있고 모두 r1055Skip·r451 ④ 엔진 2D 바닥·벽 숨김
//  ⑤ 충돌(결투 공간 비어 있음·벽 막힘) ⑥ 보스 3D(설정 꺼짐에서도) ⑦ 이펙트 판(공중·바닥·투사체)이 만들어짐 ⑧ 층 넘기기: 비석 숫자·이전 보스 GPU 자원 풀림
//  ⑫ 7분야 심사 2차(2026-12-07): 화면 밝기 실측(A·B 밝게·C 낮게)·보스 시작 자리·봉인문 강조(열림/닫힘)·벽 꾸밈(결투 공간 밖)·확대 10~15%(나가면 되돌림)·층 넘김 전환
//  ⑨ 나가기: 원래 지역·엔진 지형 되살림·탑 메시 없음 ⑩ 저사양 대체: 2D + 알림 ⑪ 오류 0. 스크린샷은 OUT(기본 /mnt/project-files/r1431/).
import {createRequire} from 'node:module';import fs from 'node:fs';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'/mnt/project-files/r1431/',BOSS=process.env.BOSS||'타락천사 기사',GS=+(process.env.GS||6);
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,600):'');if(!c)fail++;};
try{fs.mkdirSync(OUT,{recursive:true});}catch(_){}
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:+(process.env.DSF||2)});/* 스크린샷은 2배 밀도 */
// WebGL 문맥 세기(새 문맥을 만들면 늘어난다)
await ctx.addInitScript(()=>{const seen=new WeakSet();window.__r1431gl={n:0};
 const hook=C=>{if(!C)return;const g=C.prototype.getContext;C.prototype.getContext=function(t,...a){const gl=g.call(this,t,...a);try{if(gl&&/^(webgl|webgl2|experimental-webgl)$/.test(String(t))&&!seen.has(gl)){seen.add(gl);window.__r1431gl.n++;}}catch(_){}return gl;};};
 hook(window.HTMLCanvasElement);hook(window.OffscreenCanvas);
 // 무한생존 북쪽 포탈(R1430) 대역: 그 오버레이가 아직 없어 등록 훅만 흉내 낸다(실제 왕복은 미검증)
 window.__r1431wing={calls:[],sus:0,res:0,def:null};window.__STORYWORLD_SURVIVAL_WINGS_R1430__={registerWing:(k,o)=>{window.__r1431wing.calls.push({k,title:o.title});window.__r1431wing.def=o;return true;}};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:30000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
// 게임 시간으로 기다리기(헤드리스는 게임 시간이 느리다) — 영웅은 죽지 않게
const play=(gs,opt={})=>p.evaluate(async([gs,opt])=>{const t0=time,w0=Date.now();const iv=setInterval(()=>{try{player.hp=maxHP();player.invincible=99;if(opt.auto!==false)auto=true;if(storyScene)advanceScene();else if(modal&&!opt.keepModal)closePanel(true);}catch(_){}},150);
 await new Promise(r=>{const g=()=>{if(time-t0>gs||Date.now()-w0>(opt.wall||120000))return r();setTimeout(g,120);};g();});clearInterval(iv);return time-t0;},[gs,opt]);
const shot=async name=>{try{await p.screenshot({path:OUT+name});return true;}catch(e){console.log('스크린샷 실패',name,String(e).slice(0,120));return false;}};
// 화면 밝기 실측: 방이 보이는 구역(HUD·알림 밖, CSS 100,105 – 680,395)을 찍어 평균 밝기(0~255)·거의 검은 화소(밝기 40 미만) 비율·평균 채도를 잰다
const lp=await ctx.newPage();const CLIP={x:100,y:105,width:580,height:290};
const lumOf=async()=>{const buf=await p.screenshot({clip:CLIP});return lp.evaluate(async b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const bm=await createImageBitmap(new Blob([u],{type:'image/png'}));
  const c=document.createElement('canvas');c.width=290;c.height=145;const g=c.getContext('2d');g.drawImage(bm,0,0,290,145);const d=g.getImageData(0,0,290,145).data,n=d.length/4;let s=0,dark=0,sat=0;
  for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],L=.2126*r+.7152*gg+.0722*b,mx=Math.max(r,gg,b);s+=L;if(L<40)dark++;sat+=(mx-Math.min(r,gg,b))/Math.max(1,mx);}
  return {mean:+(s/n).toFixed(1),dark:+(dark/n).toFixed(3),sat:+(sat/n).toFixed(3)};},buf.toString('base64'));};
// 탑이 더한 것(빛·바닥 겹무늬·벽 꾸밈·문 강조) 실측: 실제 장면의 메시를 방 기준 좌표 상자로
const extras=()=>p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,c=room.exploration.towerR1431.centre,B=new r.T.Box3(),out={decor:[],light:[],floor:[],door:[],flags:true,lights:0};
 const shown=o=>{for(let q=o;q;q=q.parent)if(q.visible===false)return false;return o.layers.mask!==0;};
 r.scene.traverse(o=>{if(o.isLight&&o.userData&&o.userData.r1431)out.lights++;if(!o.isMesh||!o.userData||!o.userData.r1431||o.userData.r1431==='fx')return;if(!(o.userData.r1055Skip===true&&o.userData.r451===true))out.flags=false;
  const role=o.userData.r1431;if(!['decor','light','floorlayer','doorfx'].includes(role))return;B.setFromObject(o);const q={kind:o.userData.decorKind||o.name,x0:B.min.x-c.x,x1:B.max.x-c.x,z0:B.min.z-c.y,z1:B.max.z-c.y,y0:B.min.y,y1:B.max.y,shown:shown(o),opacity:o.material.opacity,blend:o.material.blending,temp:o.userData.tempR1431===true,basic:!!o.material.isMeshBasicMaterial};
  (role==='decor'?out.decor:role==='light'?out.light:role==='floorlayer'?out.floor:out.door).push(q);});
 out.ins=T.inspect().room;return out;});
const inDuel=q=>q.x0<8&&q.x1>-8&&q.z0<8&&q.z1>-8;
const A=()=>p.evaluate(()=>!!window.__STORYWORLD_TOWER_R1431__);
ok('API 있음',await A());
const before=await p.evaluate(()=>({gl:window.__r1431gl.n,zone,layer,zoom,quat:window.__STORYWORLD_PHASE1__.controller.state.three.camera.quaternion.toArray(),mode:window.__STORYWORLD_MOB3D_MASTER_R1396__.mode(),three:!!window.__STORYWORLD_PHASE1__?.controller?.state?.three,
 roster:window.__STORYWORLD_TOWER_R1431__.roster().map(r=>r.name)}));
ok('3D 렌더러로 플레이 중(들어가기 전 WebGL 문맥 수 '+before.gl+')',before.three&&before.gl>=1,before.gl);
ok('탑 명단(3D 보스) 20명 이상',before.roster.length>=20,before.roster.length);
const floor=before.roster.indexOf(BOSS)+1;ok('명단에 '+BOSS,floor>=1,before.roster);
{const w=await p.evaluate(()=>({calls:window.__r1431wing.calls,reg:window.__STORYWORLD_TOWER_R1431__.wing(),ready:window.__r1431wing.def?window.__r1431wing.def.ready():null,rooms:window.__STORYWORLD_TOWER_R1431__.rooms()}));
 ok('북쪽 포탈 등록 훅(N·무한의 탑) 한 번, 해금 전 ready=false',w.calls.length===1&&w.calls[0].k==='N'&&w.calls[0].title==='무한의 탑'&&w.reg.registered===true&&w.ready===false,w);
 ok('방 표 6종(R1 만 그림, R2~R6 임시)',w.rooms.length===6&&w.rooms[0].temp===false&&w.rooms.slice(1).every(r=>r.temp===true),w.rooms.map(r=>r.id+':'+r.temp));}
await shot('00-before-'+before.zone+'.png');

// ── 들어가기 ──
const entered=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),floor);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
ok('enter({floor}) 성공',entered===true,entered);
await play(1.2,{auto:false});
const s1=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,st=T.state(),ins=T.inspect();
 const mine=[];r.scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.r1431)mine.push(o);});
 const roomMeshes=mine.filter(o=>o.userData.r1431==='room');
 let native=0,nativeShown=0;r.spatialRoot.traverse(o=>{if(o.isMesh&&!(o.userData&&o.userData.r1431)){native++;if(o.layers.mask!==0)nativeShown++;}});
 const rows=[...r.commands.rows.values()];const ground=rows.filter(x=>['ground','exits','objective'].includes(x.mesh?.userData?.owner?.kind)&&x.mesh.parent).length;
 const c=room.exploration.towerR1431.centre;let free=0,tot=0;for(let x=-8;x<=8;x+=1)for(let y=-8;y<=8;y+=1){tot++;if(!blocked(c.x+x,c.y+y,.3,room))free++;}
 return {st,gl:window.__r1431gl.n,tower:room.towerR1431,surv:room.survivalR600,layer:room.layer,id:room.id,meshes:roomMeshes.length,skip:roomMeshes.every(o=>o.userData.r1055Skip===true&&o.userData.r451===true),
  inScene:roomMeshes.every(o=>{let q=o;while(q.parent)q=q.parent;return q===r.scene;}),temp:ins.room.source,native,nativeShown,ground,free,tot,
  wallN:blocked(c.x,c.y-11.9,.3,room),wallW:blocked(c.x-11.9,c.y,.3,room),wallE:blocked(c.x+11.9,c.y,.3,room),wallS:blocked(c.x,c.y+11.9,.3,room),out:blocked(c.x,c.y-14,.3,room),pillar:ins.assets&&ins.assets.layout?blocked(c.x+9.45,c.y+8.85,.3,room)&&blocked(c.x-9.3,c.y+6.38,.3,room):blocked(c.x+10,c.y+10,.3,room),
  propRows:rows.filter(x=>x.mesh?.userData?.owner?.kind==='prop'&&x.mesh.parent).length,atmos:r.scene.children.filter(o=>/^(r450-|r300-|r98-sky|r89-retro)/.test(o.name||'')&&o.layers.mask!==0).length,hero:{x:player.x-c.x,y:player.y-c.y},boss:room.enemies.filter(e=>e.hp>0).map(e=>({name:e.name,boss:!!e.boss,x:e.x-c.x,y:e.y-c.y,hx:e.homeX-c.x,hy:e.homeY-c.y,hp:e.hp,maxHp:e.maxHp})),start:{x:room.exploration.towerR1431.boss.x-c.x,y:room.exploration.towerR1431.boss.y-c.y},cam:{zoom,pz:r.projection.zoom,quat:r.camera.quaternion.toArray(),r63:window.__STORYWORLD_CAMERA_R63__?.plan?.()?.targetZoom??null},props:room.props.length,stele:ins.room.steleText,canvases:document.querySelectorAll('canvas').length,ins};});
ok('① WebGL 문맥 수 그대로(새 문맥 없음)',s1.gl===before.gl,{before:before.gl,after:s1.gl});
ok('② 탑 방 표시 towerR1431===true·survivalR600 없음·이야기 층',s1.tower===true&&!s1.surv&&s1.layer==='STORY',{tower:s1.tower,surv:s1.surv,layer:s1.layer,id:s1.id});
ok('② 상태: 켜짐·층·주기 0·싸움 중',s1.st.active===true&&s1.st.floor===floor&&s1.st.cycle===0&&s1.st.phase==='fight'&&s1.st.boss===BOSS,s1.st);
ok('③ 방 메시가 같은 장면에 있고 모두 r1055Skip·r451',s1.meshes>=40&&s1.skip&&s1.inScene,{meshes:s1.meshes,skip:s1.skip,inScene:s1.inScene});
ok('③ 방은 임시판(읽는 중) 또는 glb',['placeholder','glb'].includes(s1.temp),s1.temp);
// Dots 조립본(후보)이 같은 장면에 올라옴: 메시 모두 r1055Skip, 동쪽 벽 6장 → 난간·남동 기둥 → 그루터기, 문짝 2장, 비석 글자판
await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});
const g1=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=T.inspect();const ms=[];let root=null,leaves=0,face=0,eastTall=0,basic=0;
 r.scene.traverse(o=>{if(o.userData&&o.userData.r1431==='room-glb')root=o;});if(root)root.traverse(o=>{if(!o.isMesh)return;ms.push(o);if(/^D02_leaf_[LR]$/.test(o.name))leaves++;if(o.userData.face)face++;if(o.material&&o.material.isMeshBasicMaterial)basic++;
  if(/^E_-?\d+$/.test(o.name)){o.geometry.computeBoundingBox();if(o.geometry.boundingBox.max.y>1.5)eastTall++;}});
 let rooms=0;for(const o of r.scene.children)if(o.userData&&o.userData.r1431==='room-root')rooms++;
 return {src:ins.room.source,meshes:ms.length,skip:ms.every(o=>o.userData.r1055Skip===true&&o.userData.r451===true),basic,leaves,face,eastTall,swapped:ins.room.swapped,rooms,gl:window.__r1431gl.n,st:T.state(),temp:ins.room.temp,assets:ins.assets,
  lights:r.scene.children.filter(o=>o.isLight&&o.userData&&o.userData.r1431).length};});
ok('③ Dots 조립본 glb(후보)가 같은 장면에 올라옴',g1.src==='glb'&&g1.meshes>=75&&g1.rooms===1&&g1.assets&&g1.assets.glb===true&&g1.assets.layout===true,g1);
ok('③ glb 메시 모두 r1055Skip·r451·조명 없는 재질(탑이 조명을 더하지 않음)',g1.skip&&g1.basic===g1.meshes&&g1.lights===0,{skip:g1.skip,basic:g1.basic,meshes:g1.meshes});
ok('③ 동쪽 벽 6장은 난간으로·남동 기둥은 그루터기(영웅을 가리지 않음), 문짝 2장·비석 글자판',g1.swapped===7&&g1.eastTall===0&&g1.leaves===2&&g1.face===1,g1);
ok('③ 층 구간 방: '+floor+'층 = R'+Math.ceil(floor/10)+(floor>10?'(임시 색조)':''),g1.st.room==='R'+(((Math.ceil(floor/10)-1)%6)+1)&&g1.st.roomTemp===(floor>10),g1.st);
ok('① glb 를 올려도 WebGL 문맥 수 그대로',g1.gl===before.gl,g1.gl);
const x1=await extras();
{const kinds=[...new Set(x1.decor.map(q=>q.kind))];
 ok('⑫ 벽 꾸밈 3종 이상·6점 이상, 모두 보임·임시판 표시·조명 없는 재질',kinds.length>=3&&!!x1.ins.decor&&x1.ins.decor.count>=6&&x1.decor.length>=x1.ins.decor.count&&x1.decor.every(q=>q.shown&&q.temp&&q.basic),{kinds,count:x1.ins.decor,meshes:x1.decor.length});
 ok('⑫ 벽 꾸밈은 결투 공간 16×16 m 밖·벽에서 1.2 m 안·방 안',x1.decor.length>0&&x1.decor.every(q=>!inDuel(q)&&Math.max(Math.min(Math.abs(q.x0),Math.abs(q.x1)),Math.min(Math.abs(q.z0),Math.abs(q.z1)))>=10.8&&Math.max(Math.abs(q.x0),Math.abs(q.x1),Math.abs(q.z0),Math.abs(q.z1))<=12.01),x1.decor.filter(q=>inDuel(q)||Math.max(Math.abs(q.x0),Math.abs(q.x1),Math.abs(q.z0),Math.abs(q.z1))>12.01).slice(0,3));
 ok('⑫ 가운데 따뜻한 빛(곱하기 밝힘 판) 1장: 결투단 중심·바닥 위·장면 조명 0',x1.light.length===1&&x1.light[0].shown&&Math.abs(x1.light[0].x0+x1.light[0].x1)<.01&&Math.abs(x1.light[0].z0+x1.light[0].z1)<.01&&x1.light[0].y1<.5&&x1.light[0].blend===5&&x1.lights===0,x1.light);
 ok('⑫ 바닥 겹무늬(금·먹 번짐·옅은 진) 1겹 이상·옅게(.45 이하)',x1.floor.length>=1&&x1.floor.every(q=>q.shown&&q.opacity>0&&q.opacity<=.45&&q.y1<.5),x1.floor);
 ok('⑫ 봉인문 강조: 닫혀 있으면 안 보임',x1.door.every(q=>!q.shown)&&!!x1.ins.doorFx&&x1.ins.doorFx.visible===false,{door:x1.door.length,fx:x1.ins.doorFx});
 ok('⑫ 탑이 더한 메시 모두 r1055Skip·r451',x1.flags===true,x1.flags);}
ok('④ 엔진 지형 메시 모두 숨김(layers.mask=0)',s1.nativeShown===0,{native:s1.native,shown:s1.nativeShown});
ok('④ 2D 바닥·출구·표식 그림 없음',s1.ground===0,s1.ground);
ok('⑤ 결투 공간 16×16 m 전부 걸을 수 있음',s1.free===s1.tot&&s1.tot===289,{free:s1.free,tot:s1.tot});
ok('⑤ 네 벽·방 밖·기둥 막힘',s1.wallN&&s1.wallW&&s1.wallE&&s1.wallS&&s1.out&&s1.pillar,s1);
ok('⑤ 영웅은 남쪽·보스 1명은 결투단 위',s1.hero.y>3&&Math.abs(s1.hero.x)<2&&s1.boss.length===1&&Math.hypot(s1.boss[0].x,s1.boss[0].y)<6,{hero:s1.hero,boss:s1.boss});
ok('⑫ 보스 시작 자리: 결투단 가운데에서 1 m 안(전에는 북쪽 3 m)',Math.hypot(s1.start.x,s1.start.y)<=1.0001&&s1.boss.length===1&&Math.hypot(s1.boss[0].hx,s1.boss[0].hy)<=1.0001,{start:s1.start,boss:s1.boss});
{const z=s1.ins.cam.zoom,ratio=z&&z.raw>0?s1.cam.pz/z.raw:0,dot=Math.abs(s1.cam.quat.reduce((a,v,i)=>a+v*before.quat[i],0));
 ok('⑫ 탑 보스방 확대 10~15%(화면 투영 확대값 ÷ 엔진 카메라 값)',!!z&&z.applied===true&&ratio>=1.10&&ratio<=1.15&&Math.abs(s1.cam.pz-s1.cam.zoom)<1e-9&&(s1.cam.r63==null||Math.abs(z.raw-s1.cam.r63)<.02),{z,ratio,cam:{zoom:s1.cam.zoom,pz:s1.cam.pz,r63:s1.cam.r63},before:before.zoom});
 ok('⑫ 카메라를 기울이거나 돌리지 않음(쿼터뷰 그대로)',dot>0.999999,dot);}
ok('② 주인 지역 꾸밈 소품·보물상자 없음',s1.props===0&&s1.propRows===0,{props:s1.props,rows:s1.propRows});
ok('② 지역 분위기(비·안개·어둠) 메시 꺼짐',s1.atmos===0,s1.atmos);
ok('비석에 층 번호',String(s1.stele)===String(floor),s1.stele);
await shot('01-enter-floor'+floor+'.png');

// ── 싸움: 보스 3D·이펙트 판 ──
await play(GS);
const s2=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=T.inspect();
 const g=[];for(const o of r.scene.children)if(/-mob3d:/.test(o.name||'')&&o.visible)g.push(o.name);
 const fx=[];r.scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.r1431==='fx')fx.push({cls:o.userData.r1431Class,skip:o.userData.r1055Skip===true,layer:o.layers.mask,depth:o.material.depthTest});});
 const e=room.enemies.find(e=>e.hp>0);const body2d=[...r.commands.rows.values()].filter(x=>x.mesh?.userData?.owner?.kind==='enemy'&&x.mesh.userData.spatialRole==='body').length;
 const engineFx=[...r.commands.rows.values()].filter(x=>{const o=x.mesh?.userData?.owner;return o&&['effect','projectile','hazard'].includes(o.kind)&&x.image&&!(x.geometryState?.clips?.length);}).length;
 return {gl:window.__r1431gl.n,ins,groups:g,fxLive:fx,body2d,engineFx,mode:window.__STORYWORLD_MOB3D_MASTER_R1396__.mode(),boss:e?{name:e.name,hp:e.hp,maxHp:e.maxHp}:null};});
ok('⑥ 3D 설정은 그대로(legacy/꺼짐)인데 보스가 3D 모델로 나옴',s2.groups.length===1&&s2.ins.boss3d===true&&s2.body2d===0,{mode:s2.mode,groups:s2.groups,boss3d:s2.ins.boss3d,body2d:s2.body2d});
ok('⑦ 이펙트 판이 만들어짐',s2.ins.fx.created>0,s2.ins.fx);
ok('⑦ 공중 이펙트(빌보드) 판',s2.ins.fx.air>0,s2.ins.fx);
ok('⑦ 판은 r1055Skip·세계 층·깊이 판정',s2.fxLive.every(f=>f.skip&&f.layer===4&&f.depth===true),s2.fxLive.slice(0,4));
ok('⑦ 바꾼 이펙트 그림이 엔진 2D 길로 다시 그려지지 않음',s2.engineFx===0,s2.engineFx);
ok('① 싸움 중에도 WebGL 문맥 수 그대로',s2.gl===before.gl,s2.gl);
await shot('02-fight-floor'+floor+'.png');
// 검사용 판: 세 종류를 정해진 자리에 넣어 방향·바닥 판·가까운 거리 흐리기를 실제 장면에서 잰다
const s3=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.qaProbe());
ok('⑦ 투사체 판: 실제 3D 자리·화면 방향 = 속도',s3&&s3.projectile&&s3.projectile.rollErr<1e-6&&s3.projectile.posErr<1e-6&&s3.projectile.trail>=1,s3&&s3.projectile);
ok('⑦ 바닥 판: 바닥에 눕힘(법선 위쪽)',s3&&s3.ground&&s3.ground.flat===true&&s3.ground.y<.2,s3&&s3.ground);
ok('⑦ 공중 판: 카메라를 향함·쿼터뷰 화면 크기 = 2D 크기',s3&&s3.air&&s3.air.facing>0.999&&Math.abs(s3.air.screenW-s3.air.wantW)<.5&&Math.abs(s3.air.screenH-s3.air.wantH)<.5&&s3.air.centreErr<.5,s3&&s3.air);
ok('가까운 거리 흐리기: 쿼터뷰는 영향 없음(1)·가까운 카메라 값',s3&&s3.fade.quarter===1&&s3.fade.at0===0&&s3.fade.at15===0&&Math.abs(s3.fade.at25-.5)<1e-9&&s3.fade.at35===1,s3&&s3.fade);

// ── 층 넘기기 ──
const mem0=await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.info.memory;return {g:r.geometries,t:r.textures};});
// 초당 6% 체력 상한(최소 17초)은 그대로: 한 번에 0 으로 깎아도 6% 까지만
const capd=await p.evaluate(()=>{const e=room.enemies.find(e=>e.hp>0),h0=e.hp;e.hp=0;const h1=e.hp;return {h0,h1,max:e.maxHp,lost:(h0-h1)/e.maxHp};});
ok('⑧ 보스 체력은 초당 6% 까지만 깎임(상한 유지)',capd.h1>0&&capd.lost<=.0601,capd);
const cleared=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());ok('⑧ 보스 처치(엔진 처치 길)',cleared===true,cleared);
await play(2.5,{auto:false});
const s4=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre;return {st:T.state(),door:!blocked(c.x,c.y-11.5,.3,room),side:blocked(c.x+3,c.y-11.8,.3,room),leaf:T.inspect().room.doorAngle};});
ok('⑧ 보스를 잡으면 봉인문이 열림',s4.st.phase==='cleared'&&s4.st.doorOpen===true&&s4.door===true&&s4.side===true&&s4.leaf>0,s4);
// 문이 화면에 들어오게 영웅을 결투단 북쪽으로 옮겨 찍는다(자동 전투 끔. 문 판정 자리(문 앞 1 m)에는 들어가지 않음)
await p.evaluate(()=>{auto=false;const c=room.exploration.towerR1431.centre;player.x=c.x+1.5;player.y=c.y-5;try{route=[];command=null;target=null;}catch(_){}});await play(1.2,{auto:false});
const x4=await extras();
{const vis=x4.door.filter(q=>q.shown),top=Math.max(0,...vis.map(q=>q.y1)),nearDoor=vis.every(q=>Math.abs((q.x0+q.x1)/2)<2&&(q.z0+q.z1)/2<-9.5),fx=x4.ins.doorFx||{};
 ok('⑫ 봉인문 강조: 열리면 문틀 금테+빛기둥이 보임(문 자리·문 높이 이상, 바닥 예고 아님)',vis.length>=3&&nearDoor&&top>=2.3&&vis.every(q=>q.opacity>.25&&q.y1>.6)&&fx.visible===true&&fx.glow>=.6,{n:vis.length,top,nearDoor,fx,sample:vis.slice(0,2)});
 ok('⑫ 문이 열려도 결투 공간 289/289·꾸밈 그대로',await p.evaluate(()=>{const c=room.exploration.towerR1431.centre;let f=0;for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)if(!blocked(c.x+x,c.y+y,.3,room))f++;return f;})===289&&x4.decor.length===x1.decor.length,x4.decor.length);}
await shot('03-cleared-door-open.png');
const adv=await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.advance());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await play(GS);
const s5=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=T.inspect();const g=[];for(const o of r.scene.children)if(/-mob3d:/.test(o.name||'')&&o.visible)g.push(o.name);
 let rooms=0;for(const o of r.scene.children)if(o.userData&&o.userData.r1431==='room-root')rooms++;const m=r.renderer.info.memory;
 return {st:T.state(),ins,groups:g,rooms,gl:window.__r1431gl.n,tower:room.towerR1431,mem:{g:m.geometries,t:m.textures},bossN:room.enemies.filter(e=>e.hp>0).length};});
ok('⑧ advance(): 다음 층',adv===true&&s5.st.floor===floor+1&&s5.st.phase==='fight'&&s5.tower===true&&s5.st.boss!==BOSS,s5.st);
ok('⑫ 층 넘김 전환(짧은 먹 번짐)이 걸리고 끝나면 사라짐',s5.ins.stats.transitions>=2&&await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,1500));return !document.getElementById('towerFadeR1431');}),s5.ins.stats.transitions);
ok('⑧ 비석 숫자가 바뀜',String(s5.ins.room.steleText)===String(floor+1),s5.ins.room.steleText);
ok('⑧ 한 층에 보스 1명·3D 모델 1개·방 뿌리 1개',s5.bossN===1&&s5.groups.length===1&&s5.rooms===1,{boss:s5.bossN,groups:s5.groups,rooms:s5.rooms});
ok('⑧ 이전 층 보스 GLB 의 GPU 자원을 풀었음',s5.ins.released.floors>=1&&s5.ins.released.geometries>0&&s5.ins.released.textures>0,s5.ins.released);
ok('① 층을 넘겨도 WebGL 문맥 수 그대로',s5.gl===before.gl,s5.gl);
await shot('04-floor'+(floor+1)+'.png');
// 층을 두 번 더 오가도 GPU 자원이 계속 쌓이지 않음(이전 보스 풀기)
const mems=[s5.mem];for(let k=0;k<2;k++){await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());await play(1.5,{auto:false});await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.advance());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await play(3);
 mems.push(await p.evaluate(()=>{const m=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.info.memory;return {g:m.geometries,t:m.textures};}));}
ok('⑧ 층 3번 넘긴 뒤 살아 있는 3D 보스 모델은 1개',await p.evaluate(()=>{let n=0;for(const o of window.__STORYWORLD_PHASE1__.controller.state.three.scene.children)if(/-mob3d:/.test(o.name||''))n++;return n;})<=1);
console.log('GPU 자원 수(지오메트리·텍스처) 층별',JSON.stringify({mem0,mems}));
await shot('05-floor'+(floor+3)+'.png');

// ── 저사양·문맥 잃음 대체: 2D + 알림 ──
const fb=await p.evaluate(async()=>{const T=window.__STORYWORLD_TOWER_R1431__;T.qaForce2d(true);await new Promise(r=>setTimeout(r,600));const r=window.__STORYWORLD_PHASE1__.controller.state.three;
 const out={flag:room.tower2dR1431===true,mode:T.state().mode,use:window.__STORYWORLD_MOB_DIM_R1385__.use('r1410','fallenKnight',true),notice:!!document.getElementById('towerNoticeR1431'),text:document.getElementById('towerNoticeR1431')?.textContent||''};
 T.qaForce2d(false);await new Promise(r=>setTimeout(r,300));out.back=room.tower2dR1431!==true&&T.state().mode==='3d';return out;});
ok('⑩ 저사양·문맥 잃음: 2D 로 바꾸고 화면에 알림',fb.flag&&fb.mode==='2d'&&fb.use===false&&fb.notice&&/2D/.test(fb.text),fb);
ok('⑩ 되돌리면 다시 3D',fb.back===true,fb);

// ── 나가기 ──
const left=await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await play(1,{auto:false});
const s6=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three;let mine=0,masked=0;r.scene.traverse(o=>{if(o.userData&&o.userData.r1431)mine++;});r.spatialRoot.traverse(o=>{if(o.userData&&o.userData.r1431Mask!=null)masked++;});
 let shown=0;r.spatialRoot.traverse(o=>{if(o.isMesh&&o.layers.mask!==0)shown++;});
 return {st:T.state(),zone,layer,zoom,pz:r.projection.zoom,tower:!!room.towerR1431,mine,masked,shown,gl:window.__r1431gl.n,ins:T.inspect(),dim:window.__STORYWORLD_MOB_DIM_R1385__.use('r1410','fallenKnight',false)};});
ok('⑨ exit(): 원래 지역으로',left===true&&s6.st.active===false&&s6.zone===before.zone&&s6.layer===before.layer&&!s6.tower,{zone:s6.zone,st:s6.st});
ok('⑨ 탑 메시·이펙트 판 모두 치움, 엔진 지형 되살림',s6.mine===0&&s6.masked===0&&s6.shown>0,{mine:s6.mine,masked:s6.masked,shown:s6.shown});
ok('⑫ 나가면 확대가 들어오기 전 값으로 돌아옴',Math.abs(s6.zoom-before.zoom)<1e-6&&Math.abs(s6.pz-before.zoom)<1e-6&&!!s6.ins.cam.zoom&&s6.ins.cam.zoom.applied===false,{zoom:s6.zoom,pz:s6.pz,before:before.zoom,cam:s6.ins.cam.zoom});
ok('⑨ 탑 밖에서는 3D 판정이 예전 그대로',s6.dim===false||before.mode==='on',s6.dim);
ok('① 나간 뒤에도 WebGL 문맥 수 그대로',s6.gl===before.gl,s6.gl);
await shot('06-after-exit.png');
ok('⑪ 페이지 오류 0·오버레이 오류 0',errs.length===0&&s6.ins.errors===0,{errs,last:s6.ins.lastError});

// ── 층 구간·주기 변주 스크린샷: 1층(R1·아틀라스 A), 한 주기 뒤(B), 두 주기 뒤(C) ──
const N=before.roster.length;
const LUM={};
// 층: 1·18·26·55(심사 때 본 층) + 한 주기 뒤(B)·두 주기 뒤(C). 아틀라스는 주기(명단 길이 N)로 정해진다
for(const [f,tag] of [...new Set([1,18,26,55,N+1,2*N+5])].map(f=>[f,'ABC'[Math.floor((f-1)/N)%3]])){const okE=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await play(1.5,{auto:false});await new Promise(r=>setTimeout(r,1500));
 const v=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=T.inspect();let map=null;r.scene.traverse(o=>{if(o.isMesh&&o.name==='F02'&&o.userData.r1431)map=o.material.map&&(o.material.map.image?.src||o.material.map.name||'embedded');});return {st:T.state(),room:ins.room,map:String(map||'').split('/').pop().slice(0,60)};});
 ok('층 '+f+': 방 '+v.st.room+'·아틀라스 '+v.st.atlas+' glb',okE===true&&v.room.source==='glb'&&v.st.atlas===tag.slice(-1)&&v.st.room==='R'+(((Math.ceil(f/10)-1)%6)+1)&&(v.st.atlas==='A'||new RegExp('atlas_'+v.st.atlas).test(v.map)),v);
 {const L=LUM[f]=await lumOf(),at=v.st.atlas;console.log('밝기 실측 층',f,'아틀라스',at,JSON.stringify(L));
  if(at==='C'){ok('⑫ 층 '+f+'(아틀라스 C): 뜬 흰빛을 낮춤 - 평균 밝기 45~75(전 95.9)·채도 .19 이상(전 .163)',L.mean>=45&&L.mean<=75&&L.sat>=.19,L);}
  else ok('⑫ 층 '+f+'(아틀라스 '+at+'): 방이 읽힘 - 평균 밝기 50 이상(전 '+(at==='A'?'35.7':'31.4')+')·거의 검은 화소 45% 이하(전 '+(at==='A'?'65':'78')+'%)',L.mean>=50&&L.dark<=.45,L);
  const xs=await extras();ok('⑫ 층 '+f+' 방 '+v.st.room+': 벽 꾸밈 3종 이상·결투 공간 밖',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q))&&!!xs.ins.decor&&xs.ins.decor.theme===v.st.room,{theme:xs.ins.decor,n:xs.decor.length});LUM[f].kinds=[...new Set(xs.decor.map(q=>q.kind))].sort().join('+');}
 await shot('07-floor'+f+'-'+v.st.room+'-atlas'+v.st.atlas+'.png');
 if(f===1){// 포탈 대역으로 들어왔다 나가기: suspend → (탑) → resume
  await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  const w=await p.evaluate(async()=>{const W=window.__r1431wing;const okW=await W.def.enter({suspend:async()=>{W.sus++;},resume:async()=>{W.res++;}});return {okW,sus:W.sus,res:W.res,st:window.__STORYWORLD_TOWER_R1431__.state(),wing:window.__STORYWORLD_TOWER_R1431__.wing()};});await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  ok('포탈 대역 enter(api): suspend 한 번 뒤 탑 1층',w.okW===true&&w.sus===1&&w.res===0&&w.st.active&&w.st.floor===1&&w.wing.inside===true,w);
  await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  const w2=await p.evaluate(()=>({res:window.__r1431wing.res,st:window.__STORYWORLD_TOWER_R1431__.state(),zone,tower:!!room.towerR1431}));
  ok('포탈 대역 exit(): resume 한 번, 대역이 방을 안 바꾸면 들어오기 전 자리로',w2.res===1&&w2.st.active===false&&w2.zone===before.zone&&!w2.tower,w2);}}
{const rooms=new Set(Object.keys(LUM).map(f=>(Math.ceil(+f/10)-1)%6));ok('⑫ 방마다 꾸밈 구성이 다름(찍은 층의 방 '+rooms.size+'종 = 구성 '+rooms.size+'종, 4종 이상)',rooms.size>=4&&new Set(Object.values(LUM).map(v=>v.kinds)).size===rooms.size,Object.entries(LUM).map(([f,v])=>f+':'+v.kinds));}
ok('⑫ C(두 주기 뒤)는 A·B 의 두 배를 넘지 않음(같은 탑으로 읽힘)',LUM[2*N+5].mean<=2*Math.max(LUM[1].mean,LUM[N+1].mean),LUM);
// ── glb 를 못 읽을 때: 임시판 + 임시판 충돌로 되돌림 ──
await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
const e0=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.inspect().errors);
await p.route('**/SW-TOWER01_room_assembled.glb',r=>r.request().method()==='HEAD'?r.continue():r.abort());
await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:2}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
await p.waitForFunction(()=>(window.__STORYWORLD_TOWER_R1431__.inspect().stats.glbFail||0)>=1,null,{timeout:120000}).catch(()=>{});await play(1,{auto:false});
const fbk=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,ins=T.inspect(),c=room.exploration.towerR1431.centre;let free=0,tot=0;for(let x=-8;x<=8;x+=1)for(let y=-8;y<=8;y+=1){tot++;if(!blocked(c.x+x,c.y+y,.3,room))free++;}
 return {src:ins.room.source,temp:ins.room.temp,meshes:ins.room.meshes,glbFail:ins.stats.glbFail,pillar:blocked(c.x+10,c.y+10,.3,room),stele:blocked(c.x+3.2,c.y-10.4,.3,room),free,tot,st:T.state()};});
ok('glb 읽기 실패 → 임시판(상자 방)·임시판 충돌·결투 공간 그대로',fbk.src==='placeholder'&&fbk.temp===true&&fbk.meshes>=40&&fbk.glbFail>=1&&fbk.pillar&&fbk.stele&&fbk.free===fbk.tot&&fbk.st.active,fbk);
{const Lb=await lumOf(),xs=await extras();
 // 2층 보스(발록)는 화면의 큰 부분을 덮는 검은 3D 모델이다 → 방 자체의 밝기는 보스 모델을 잠깐 가리고 잰다(보스를 넣은 값도 함께 남긴다)
 const hid=await p.evaluate(async()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;let n=0;for(const g of r.scene.children)if(/-mob3d:/.test(g.name||''))g.traverse(o=>{if(o.userData.qaMask==null){o.userData.qaMask=o.layers.mask;o.layers.mask=0;n++;}});await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));return n;});
 const L=await lumOf();await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;r.scene.traverse(o=>{if(o.userData&&o.userData.qaMask!=null){o.layers.mask=o.userData.qaMask;delete o.userData.qaMask;}});});
 console.log('밝기 실측 임시판(2층) 방만',JSON.stringify(L),'보스 포함',JSON.stringify(Lb),'가린 메시',hid);
 ok('⑫ 임시판(상자 방)도 읽힘 - 평균 밝기 48 이상(전 41.5)·거의 검은 화소 40% 이하(전 49%). 보스 포함 값도 평균 48 이상',L.mean>=48&&L.dark<=.40&&Lb.mean>=48&&hid>0,{room:L,withBoss:Lb});
 ok('⑫ 임시판에도 벽 꾸밈·가운데 빛·바닥 겹무늬',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q))&&xs.light.length===1&&xs.floor.length>=1&&xs.flags,{n:xs.decor.length,light:xs.light.length,floor:xs.floor.length});}
await shot('08-fallback-placeholder.png');await p.unroute('**/SW-TOWER01_room_assembled.glb');
await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
ok('⑪ 끝까지 페이지 오류 0(읽기 실패 기록 '+e0+'→ 이후만 늘어남)',errs.length===0,errs);
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
