// R1431 무한의 탑 완전 3D 보스방 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  빌드한 사이트를 정적 서버로 띄우고(SW_URL, 기본 http://127.0.0.1:4410/m0/) 실제 게임에서 탑에 들어가 본다.
//  ① WebGL 문맥 수가 늘지 않음 ② 탑 방 표시·무한생존 표시 없음 ③ 방 메시가 같은 장면에 있고 모두 r1055Skip·r451 ④ 엔진 2D 바닥·벽 숨김
//  ⑤ 충돌(결투 공간 비어 있음·벽 막힘) ⑥ 보스 3D(설정 꺼짐에서도) ⑦ 이펙트 판(공중·바닥·투사체)이 만들어짐 ⑧ 층 넘기기: 비석 숫자·이전 보스 GPU 자원 풀림
//  ⑫ 7분야 심사 2차(2026-12-07): 화면 밝기 실측(A·B 밝게·C 낮게)·보스 시작 자리·봉인문 강조(열림/닫힘)·벽 꾸밈(결투 공간 밖)·확대 10~15%(나가면 되돌림)·층 넘김 전환
//  ⑬ 아스트라 방 그림(2026-12-07): R2~R6(11·21·31·41·51층)이 각자 바닥·벽·기둥·결투단·북벽 그림을 씀·방마다 바닥이 다름·밝기 55 이상/검은 화소 40% 이하·그림 실패 시 임시 색조판·R1 은 Dots 그림 그대로
//  ⑭ 3차 손질(7분야 재심사 2026-12-07): 방마다 구조가 다름(기둥 수·자리·결투단 모양 = 구조 표, 충돌 같음)·빛 가장자리 구조물이 화면에서 실제로 보임(끄고 켠 밝기 차)·임시판이 흰 막대가 아님·큰 보스(발록) 머리가 보스 체력 막대 아래
//  ⑮ Dots 탑 보스 3D(SW-TOWER02 7종): 탑 결투에서 3D 로 붙음(r1055Skip·r451·새 WebGL 문맥 없음)·크기 = 2D 보이는 키·발이 바닥·영웅 쪽을 봄·공격할 때 attack 자세, 탑 밖은 2D
//  ⑯ R1431c 가중치 손질본 14종(B01·B04·B06~B08·B10·B13~B15·B17~B21): ⑮ 와 같은 검사(3D 붙음·크기·바닥·방향·공격 자세), 스크린샷 v5
//  ⑰ 방 변주(아스트라 SW-ASTRA4 ③): 61~120층 V2·121~180층 V3·181층부터 V2·V3 번갈아 — 12종이 각자 그림(바닥·벽·기둥·결투단, 북벽 판은 벽 칸)·구조 표·밝기 55 이상/검은 화소 40% 이하, 변주 그림 실패 시 R1 계열은 Dots 아틀라스 B·C. 스크린샷 v6
//  ⑱ 전투 이펙트 시트(아스트라 SW-ASTRA4 ④ E01~E18): 시트 판 재생·엔진 비행 그림 숨김·알파 규칙(R1369)·표식·E05 어두운 바닥에서 읽힘·클리어 판·시트 실패 시 엔진 그림 그대로, 스크린샷 v6/fx-*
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
const lumOf=async(clip=CLIP)=>{const buf=await p.screenshot({clip});return lp.evaluate(async b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const bm=await createImageBitmap(new Blob([u],{type:'image/png'}));
  const c=document.createElement('canvas');c.width=290;c.height=145;const g=c.getContext('2d');g.drawImage(bm,0,0,290,145);const d=g.getImageData(0,0,290,145).data,n=d.length/4;let s=0,dark=0,sat=0,white=0;
  for(let i=0;i<d.length;i+=4){const r=d[i],gg=d[i+1],b=d[i+2],L=.2126*r+.7152*gg+.0722*b,mx=Math.max(r,gg,b);s+=L;if(L<40)dark++;const sa=(mx-Math.min(r,gg,b))/Math.max(1,mx);sat+=sa;if(L>=185&&sa<.12)white++;}
  return {mean:+(s/n).toFixed(1),dark:+(dark/n).toFixed(3),sat:+(sat/n).toFixed(3),white:+(white/n).toFixed(4)};},buf.toString('base64'));};
// 탑이 더한 것(빛·바닥 겹무늬·벽 꾸밈·문 강조) 실측: 실제 장면의 메시를 방 기준 좌표 상자로
const extras=()=>p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,c=room.exploration.towerR1431.centre,B=new r.T.Box3(),out={decor:[],light:[],floor:[],door:[],flags:true,lights:0};
 const shown=o=>{for(let q=o;q;q=q.parent)if(q.visible===false)return false;return o.layers.mask!==0;};
 r.scene.traverse(o=>{if(o.isLight&&o.userData&&o.userData.r1431)out.lights++;if(!o.isMesh||!o.userData||!o.userData.r1431||o.userData.r1431==='fx')return;if(!(o.userData.r1055Skip===true&&o.userData.r451===true))out.flags=false;
  const role=o.userData.r1431;if(!['decor','light','floorlayer','doorfx'].includes(role))return;B.setFromObject(o);const q={kind:o.userData.decorKind||o.name,x0:B.min.x-c.x,x1:B.max.x-c.x,z0:B.min.z-c.y,z1:B.max.z-c.y,y0:B.min.y,y1:B.max.y,shown:shown(o),opacity:o.material.opacity,blend:o.material.blending,temp:o.userData.tempR1431===true,basic:!!o.material.isMeshBasicMaterial};
  (role==='decor'?out.decor:role==='light'?out.light:role==='floorlayer'?out.floor:out.door).push(q);});
 out.ins=T.inspect().room;return out;});
// 방 그림(아스트라 R2~R6)이 붙을 때까지(또는 실패 기록까지) 기다린다. R1 은 바로 지나간다
const skinWait=()=>p.waitForFunction(()=>{const T=window.__STORYWORLD_TOWER_R1431__,st=T.state(),k=T.inspect().room.skin;if(!T.rooms().find(r=>r.id===st.room).skin)return true;return k&&(k.id===st.room||k.failed===st.room);},null,{timeout:120000}).catch(()=>{});
// 방 조각이 지금 쓰는 그림 파일 이름(조각 이름 → 파일)
const mapsOf=names=>p.evaluate(names=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three,out={};r.scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.r1431==='room'&&names.includes(o.name)){const m=o.material.map;out[o.name]={file:String(m&&m.image&&(m.image.currentSrc||m.image.src)||'embedded').split('/').pop().split('?')[0],basic:!!o.material.isMeshBasicMaterial,skip:o.userData.r1055Skip===true&&o.userData.r451===true,col:o.material.color.toArray().map(v=>+v.toFixed(3)),wrap:m?m.wrapS:null};}});return out;},names);
// 3D 보스 모델을 잠깐 가리고 방만 잰다(보스가 화면의 큰 부분을 덮는 층이 있다)
const lumRoom=async()=>{const hid=await p.evaluate(async()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;let n=0;for(const g of r.scene.children)if(/-mob3d:/.test(g.name||''))g.traverse(o=>{if(o.userData.qaMask==null){o.userData.qaMask=o.layers.mask;o.layers.mask=0;n++;}});await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));return n;});
 const L=await lumOf();await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;r.scene.traverse(o=>{if(o.userData&&o.userData.qaMask!=null){o.layers.mask=o.userData.qaMask;delete o.userData.qaMask;}});});return {...L,hid};};
const inDuel=q=>q.x0<8&&q.x1>-8&&q.z0<8&&q.z1>-8;
// ⑭ 방 구조 실측: 장면에 실제로 보이는 기둥·결투단·구조물과 구조 표·충돌을 견준다
const structNow=()=>p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,c=room.exploration.towerR1431.centre,st=T.state(),S=T.pure.structOf(st.room),ins=T.inspect(),v=new r.T.Vector3(),cr=r.renderer.domElement.getBoundingClientRect();
 const shown=o=>{for(let q=o;q;q=q.parent)if(q.visible===false)return false;return o.layers.mask!==0;},pos=o=>{o.getWorldPosition(v);return [+(v.x-c.x).toFixed(2),+(v.z-c.y).toFixed(2)];};
 const pillars=[],feats=[],dais={poly:0,rim:0,round:false};let flags=true,temp=true;
 r.scene.traverse(o=>{if(!o.isMesh||!o.userData||!o.userData.r1431)return;const nm=String(o.name||'').replace(/^r1431:/,'');
  if(o.userData.r1431==='room'&&shown(o)){if(/^P01s_\d+$/.test(nm)||/^P01_-?\d+_-?\d+$/.test(nm)||/^P01_\d+$/.test(nm))pillars.push(pos(o));else if(nm==='F02')dais.round=true;else if(nm==='F02_poly')dais.poly++;else if(/^F02_(rim|rim2|tooth|step)/.test(nm))dais.rim++;}
  if(o.userData.r1431==='feature'||o.userData.r1431==='featurelight'){if(!(o.userData.r1055Skip===true&&o.userData.r451===true&&o.material.isMeshBasicMaterial))flags=false;if(o.userData.tempR1431!==true)temp=false;}});
 r.scene.traverse(o=>{if(!/^r1431-feature:/.test(o.name||''))return;o.getWorldPosition(v);const x=v.x-c.x,z=v.z-c.y;v.y=2;v.project(r.camera);feats.push({kind:o.name.split(':')[1],x:+x.toFixed(2),z:+z.toFixed(2),sx:cr.left+(v.x+1)/2*cr.width,sy:cr.top+(1-v.y)/2*cr.height,blocked:blocked(c.x+x,c.y+z,.3,room)});});
 return {room:st.room,src:ins.room.source,want:{pillars:S.pillars.map(q=>[q.x,q.z]),sides:S.dais.sides,rim:S.dais.rim,features:S.features.map(f=>[f.x,f.z])},pillars,feats,dais,flags,temp,blockedAll:S.pillars.every(q=>blocked(c.x+q.x,c.y+q.z,.3,room)),old:blocked(c.x+9.45,c.y+8.85,.3,room),ins:ins.room.struct};});
const featShow=on=>p.evaluate(async on=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;r.scene.traverse(o=>{if(/^r1431-features$/.test(o.name||''))o.visible=on;});await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));},on);
const STRUCTS={};
async function structCheck(tag,store=STRUCTS){const s=await structNow(),key=a=>a.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).sort().join(';');store[s.room]={pillars:s.pillars.length,dais:s.want.sides+'/'+s.want.rim,features:s.feats.map(f=>f.kind).join('+'),key:key(s.pillars)};
 ok('⑭ '+tag+' 방 '+s.room+'('+s.src+'): 보이는 기둥 수·자리 = 구조 표('+s.want.pillars.length+'개)·기둥 자리 모두 막힘',s.pillars.length===s.want.pillars.length&&key(s.pillars)===key(s.want.pillars)&&s.blockedAll,{got:s.pillars,want:s.want.pillars,blocked:s.blockedAll});
 ok('⑭ '+tag+' 방 '+s.room+': 결투단 모양('+s.want.sides+'각·'+s.want.rim+') — 각형이면 둥근 단을 숨기고 각형 단, 테두리 조각',s.want.sides>=32?(s.dais.round&&s.dais.poly===0):(!s.dais.round&&s.dais.poly===1)&&(s.want.rim==='none'?s.dais.rim===0:s.dais.rim>=s.want.sides*.5),s.dais);
 ok('⑭ '+tag+' 방 '+s.room+': 빛 가장자리 구조물 '+s.want.features.length+'점 — 자리 = 구조 표·충돌 있음·임시 표식·r1055Skip·r451·조명 없는 재질',s.feats.length===s.want.features.length&&s.feats.every((f,i)=>s.want.features.some(w=>Math.abs(w[0]-f.x)<.05&&Math.abs(w[1]-f.z)<.05)&&f.blocked)&&s.flags&&s.temp&&s.ins.features===s.feats.length,{feats:s.feats.map(f=>[f.kind,f.x,f.z,f.blocked]),ins:s.ins});
 return s;}
// 구조물이 화면에서 실제로 보이는가: 구조물 둘레(120×120 CSS px, HUD 밖)를 구조물을 켜고·끄고 찍어 밝기 차를 잰다
async function featVisible(tag,s){await p.evaluate(()=>{auto=false;const c=room.exploration.towerR1431.centre;player.x=c.x-4;player.y=c.y-6;try{route=[];command=null;target=null;}catch(_){}});await play(.3,{auto:false});s=await structNow();const on=s.feats.filter(f=>f.sx>70&&f.sx<890&&f.sy>130&&f.sy<400),out=[];
 for(const f of on){const clip={x:Math.round(f.sx-60),y:Math.round(Math.max(104,f.sy-60)),width:120,height:120};const a=await lumOf(clip);await featShow(false);const b=await lumOf(clip);await featShow(true);out.push({kind:f.kind,on:a.mean,off:b.mean,d:+(a.mean-b.mean).toFixed(1)});}
 console.log('구조물 밝기 실측',tag,JSON.stringify(out));
 ok('⑭ '+tag+': 구조물 1점 이상이 화면 안에 있고, 켰을 때 그 둘레가 평균 6 이상 밝아짐(가장자리 어둠에 묻히지 않음)·둘레 평균 밝기 45 이상',out.length>=1&&out.some(q=>q.d>=6&&q.on>=45),out);return out;}
const A=()=>p.evaluate(()=>!!window.__STORYWORLD_TOWER_R1431__);
ok('API 있음',await A());
const before=await p.evaluate(()=>({gl:window.__r1431gl.n,zone,layer,zoom,quat:window.__STORYWORLD_PHASE1__.controller.state.three.camera.quaternion.toArray(),mode:window.__STORYWORLD_MOB3D_MASTER_R1396__.mode(),three:!!window.__STORYWORLD_PHASE1__?.controller?.state?.three,
 roster:window.__STORYWORLD_TOWER_R1431__.roster().map(r=>r.name)}));
ok('3D 렌더러로 플레이 중(들어가기 전 WebGL 문맥 수 '+before.gl+')',before.three&&before.gl>=1,before.gl);
ok('탑 명단(3D 보스) 20명 이상',before.roster.length>=20,before.roster.length);
const floor=before.roster.indexOf(BOSS)+1;ok('명단에 '+BOSS,floor>=1,before.roster);
{const w=await p.evaluate(()=>({calls:window.__r1431wing.calls,reg:window.__STORYWORLD_TOWER_R1431__.wing(),ready:window.__r1431wing.def?window.__r1431wing.def.ready():null,rooms:window.__STORYWORLD_TOWER_R1431__.rooms()}));
 ok('북쪽 포탈 등록 훅(N·무한의 탑) 한 번, 해금 전 ready=false',w.calls.length===1&&w.calls[0].k==='N'&&w.calls[0].title==='무한의 탑'&&w.reg.registered===true&&w.ready===false,w);
 ok('방 표 18종 = 기본 6(R1 만 그림, R2~R6 임시) + 변주 12(임시·family·variant 2·3)',w.rooms.length===18&&w.rooms[0].temp===false&&w.rooms.slice(1).every(r=>r.temp===true)&&w.rooms.slice(0,6).every(r=>r.variant===1&&r.family===r.id)&&w.rooms.slice(6).every(r=>(r.variant===2||r.variant===3)&&r.id===r.family+'V'+r.variant),w.rooms.map(r=>r.id+':'+r.temp));}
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
  wallN:blocked(c.x,c.y-11.9,.3,room),wallW:blocked(c.x-11.9,c.y,.3,room),wallE:blocked(c.x+11.9,c.y,.3,room),wallS:blocked(c.x,c.y+11.9,.3,room),out:blocked(c.x,c.y-14,.3,room),pillar:T.pure.structOf(T.state().room).pillars.every(q=>blocked(c.x+q.x,c.y+q.z,.3,room))&&(!(ins.assets&&ins.assets.layout)||blocked(c.x-9.3,c.y+6.38,.3,room)),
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
 ok('⑫ 탑 보스방 확대 10~15%(화면 투영 확대값 ÷ 엔진 카메라 값) — 큰 보스 층이면 1.0배',!!z&&z.applied===true&&(z.big?Math.abs(ratio-1)<1e-6:ratio>=1.10&&ratio<=1.15)&&Math.abs(s1.cam.pz-s1.cam.zoom)<1e-9&&(s1.cam.r63==null||Math.abs(z.raw-s1.cam.r63)<.02),{z,ratio,cam:{zoom:s1.cam.zoom,pz:s1.cam.pz,r63:s1.cam.r63},before:before.zoom});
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
const LUM={};let SK1=null;const OUT4=process.env.OUT4||OUT+'v4/';try{fs.mkdirSync(OUT4,{recursive:true});}catch(_){}
// 층: 1·18·26·55(심사 때 본 층, 기본판 = 아틀라스 A). 아틀라스 글자는 이제 변주 번호(60층 한 바퀴마다)다 — B·C 는 변주 그림을 못 읽은 R1 계열의 대체판(Dots 아틀라스)이라
//  61층(R1V2 → B)·121층(R1V3 → C)에서 변주 그림 요청을 막고 본다
const FB={61:'B',121:'C'};
for(const [f,tag] of [[1,'A'],[18,'A'],[26,'A'],[55,'A'],[61,'B'],[121,'C']]){if(FB[f])await p.route('**/SW-ASTRA4_R1V*_wall.webp*',r=>r.abort());const want=f<=60?'R'+(((Math.ceil(f/10)-1)%6)+1):'R1V'+(f===61?2:3);const okE=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();await play(1.5,{auto:false});await new Promise(r=>setTimeout(r,1500));
 const v=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=T.inspect();let map=null;r.scene.traverse(o=>{if(o.isMesh&&o.name==='F02'&&o.userData.r1431)map=o.material.map&&(o.material.map.image?.src||o.material.map.name||'embedded');});return {st:T.state(),room:ins.room,map:String(map||'').split('/').pop().slice(0,60)};});
 ok('층 '+f+': 방 '+v.st.room+'·아틀라스 '+v.st.atlas+' glb',okE===true&&v.room.source==='glb'&&v.st.atlas===tag&&v.st.room===want&&(!FB[f]||v.room.skin.failed===want)&&(v.st.family==='R1'?(v.st.skin===null&&!/SW-TOWER-GPT|SW-ASTRA4/.test(v.map)&&(v.st.atlas==='A'||new RegExp('atlas_'+v.st.atlas).test(v.map))):(v.st.skin===v.st.room&&v.map==='SW-TOWER-GPT_'+v.st.room+'_dais.webp')),v);
 {const L=LUM[f]=await lumOf(),at=v.st.atlas;console.log('밝기 실측 층',f,'아틀라스',at,JSON.stringify(L));
  if(at==='C'){ok('⑫ 층 '+f+'(아틀라스 C): 뜬 흰빛을 낮춤 - 평균 밝기 45~75(전 95.9)·채도 .19 이상(전 .163)',L.mean>=45&&L.mean<=75&&L.sat>=.19,L);}
  else ok('⑫ 층 '+f+'(아틀라스 '+at+'): 방이 읽힘 - 평균 밝기 50 이상(전 '+(at==='A'?'35.7':'31.4')+')·거의 검은 화소 45% 이하(전 '+(at==='A'?'65':'78')+'%)',L.mean>=50&&L.dark<=.45,L);
  const xs=await extras();ok('⑫ 층 '+f+' 방 '+v.st.room+': 벽 꾸밈 3종 이상·결투 공간 밖',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q))&&!!xs.ins.decor&&xs.ins.decor.theme===v.st.room,{theme:xs.ins.decor,n:xs.decor.length});LUM[f].kinds=[...new Set(xs.decor.map(q=>q.kind))].sort().join('+');}
 await shot('07-floor'+f+'-'+v.st.room+'-atlas'+v.st.atlas+'.png');if(FB[f])await p.unroute('**/SW-ASTRA4_R1V*_wall.webp*');
 if(f===1){const s=await structCheck('1층');ok('⑭ R1 은 Dots 원래 기둥 4개·둥근 단 그대로(새로 세운 조각 0)',s.ins.meshes===0&&s.ins.hidden===0&&s.pillars.length===4,s.ins);
  await p.evaluate(()=>{auto=false;const c=room.exploration.towerR1431.centre;player.x=c.x-4;player.y=c.y-6;try{route=[];command=null;target=null;}catch(_){}});await play(1,{auto:false});await featVisible('R1',await structNow());
  const L=await lumOf(),Lr=await lumRoom();console.log('밝기 실측 3차 R1 1층 보스 포함',JSON.stringify(L),'방만',JSON.stringify(Lr));ok('⑭ R1: 평균 밝기 55 이상·거의 검은 화소 40% 이하(방만)',Lr.mean>=55&&Lr.dark<=.40,{withBoss:L,room:Lr});SK1=Lr;try{await p.screenshot({path:OUT4+'R1-floor1.png'});}catch(e){console.log('스크린샷 실패 R1',String(e).slice(0,120));}}
 if(f===1){// 포탈 대역으로 들어왔다 나가기: suspend → (탑) → resume
  await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  const w=await p.evaluate(async()=>{const W=window.__r1431wing;const okW=await W.def.enter({suspend:async()=>{W.sus++;},resume:async()=>{W.res++;}});return {okW,sus:W.sus,res:W.res,st:window.__STORYWORLD_TOWER_R1431__.state(),wing:window.__STORYWORLD_TOWER_R1431__.wing()};});await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  ok('포탈 대역 enter(api): suspend 한 번 뒤 탑 1층',w.okW===true&&w.sus===1&&w.res===0&&w.st.active&&w.st.floor===1&&w.wing.inside===true,w);
  await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  const w2=await p.evaluate(()=>({res:window.__r1431wing.res,st:window.__STORYWORLD_TOWER_R1431__.state(),zone,tower:!!room.towerR1431}));
  ok('포탈 대역 exit(): resume 한 번, 대역이 방을 안 바꾸면 들어오기 전 자리로',w2.res===1&&w2.st.active===false&&w2.zone===before.zone&&!w2.tower,w2);}}
{const rooms=new Set(Object.keys(LUM).map(f=>(Math.ceil(+f/10)-1)%6));ok('⑫ 방마다 꾸밈 구성이 다름(찍은 층의 방 '+rooms.size+'종 = 구성 '+rooms.size+'종, 4종 이상)',rooms.size>=4&&new Set(Object.values(LUM).map(v=>v.kinds)).size===rooms.size,Object.entries(LUM).map(([f,v])=>f+':'+v.kinds));}
ok('⑫ C(121층 대체판)는 A·B 의 두 배를 넘지 않음(같은 탑으로 읽힘)',LUM[121].mean<=2*Math.max(LUM[1].mean,LUM[61].mean),LUM);
// ── ⑬ 아스트라 방 그림: R2(11층)·R3(21층)·R4(31층)·R5(41층)·R6(51층) — 바닥·벽·기둥/문틀·결투단·북벽 부조가 각자 그림, 밝기 기준, 기존 동작 그대로 ──
const OUT3=process.env.OUT3||OUT+'v3/';try{fs.mkdirSync(OUT3,{recursive:true});}catch(_){}
/* 조각 이름은 three GLTFLoader 가 다듬은 이름(점이 빠짐: N_fill-2.5 → N_fill-25) */const PIECES=['F01a_11','F03_00','F02','N_-10','N_6','N_fill-25','NorthLintel','W_2','E_-2','S_-10','P01_-9_-8','D02','D02_leaf_L','P02'],SLOT={F01a_11:'floor',F03_00:'floor',F02:'dais','N_-10':'north',N_6:'north','N_fill-25':'wall',NorthLintel:'wall',W_2:'wall','E_-2':'wall','S_-10':'wall','P01_-9_-8':'pillar',D02:'pillar',D02_leaf_L:'pillar',P02:'pillar'};
const SK={},floorFiles=[];
for(const f of [11,21,31,41,51]){const id='R'+(Math.ceil(f/10));const okE=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();await play(1.5,{auto:false});await new Promise(r=>setTimeout(r,1500));
 const st=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre,r=window.__STORYWORLD_PHASE1__.controller.state.three;let free=0;for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)if(!blocked(c.x+x,c.y+y,.3,room))free++;
  let lights=0,flags=true,n=0;r.scene.traverse(o=>{if(o.isLight&&o.userData&&o.userData.r1431)lights++;if(o.isMesh&&o.userData&&o.userData.r1431==='room'){n++;if(!(o.userData.r1055Skip===true&&o.userData.r451===true&&o.material.isMeshBasicMaterial))flags=false;}});
  return {st:T.state(),ins:T.inspect(),free,lights,flags,n,gl:window.__r1431gl.n,wallN:blocked(c.x,c.y-11.9,.3,room),wallW:blocked(c.x-11.9,c.y,.3,room),pillar:T.pure.structOf(T.state().room).pillars.every(q=>blocked(c.x+q.x,c.y+q.z,.3,room)),zoom:r.projection.zoom,quat:r.camera.quaternion.toArray()};});
 const maps=await mapsOf(PIECES);
 ok('⑬ '+f+'층 = 방 '+id+': 아스트라 방 그림이 붙음(glb 모양 그대로)',okE===true&&st.st.room===id&&st.st.skin===id&&st.ins.room.source==='glb'&&st.ins.room.skin.id===id&&st.ins.room.skin.failed===null,{st:st.st,skin:st.ins.room.skin});
 {const bad=PIECES.filter(n=>!maps[n]||maps[n].file!=='SW-TOWER-GPT_'+id+'_'+SLOT[n]+'.webp');ok('⑬ '+id+': 바닥·결투단·북벽 부조·벽·난간·기둥·문틀·문짝·비석이 각자 그 방 그림을 씀',bad.length===0,bad.map(n=>n+':'+(maps[n]&&maps[n].file)));}
 ok('⑬ '+id+': 방 메시 모두 r1055Skip·r451·조명 없는 재질·장면 조명 0·WebGL 문맥 그대로',st.flags&&st.n>=75&&st.lights===0&&st.gl===before.gl&&PIECES.every(n=>maps[n]&&maps[n].basic&&maps[n].skip),{n:st.n,lights:st.lights,gl:st.gl});
 ok('⑬ '+id+': 결투 공간 289/289·벽·기둥(구조 표) 막힘·확대 1.12(큰 보스 층이면 1.0)·쿼터뷰 그대로',st.free===289&&st.wallN&&st.wallW&&st.pillar&&st.ins.cam.zoom.applied===true&&Math.abs(st.zoom/st.ins.cam.zoom.raw-(st.ins.cam.zoom.big?1:1.12))<1e-6&&Math.abs(st.quat.reduce((a,v,i)=>a+v*before.quat[i],0))>0.999999,{free:st.free,zoom:st.zoom,raw:st.ins.cam.zoom.raw});
 const L=await lumOf(),Lr=await lumRoom();SK[id]={withBoss:L,room:Lr,cycle:st.st.atlas};console.log('밝기 실측 방 그림',id,f+'층','보스 포함',JSON.stringify(L),'방만',JSON.stringify(Lr));
 ok('⑬ '+id+': 방이 읽힘 - 평균 밝기 55 이상·거의 검은 화소 40% 이하(보스 포함 화면과 방만 둘 다)',L.mean>=55&&L.dark<=.40&&Lr.mean>=55&&Lr.dark<=.40,{withBoss:L,room:Lr});
 ok('⑬ '+id+': 하얗게 날아가지 않음 - 평균 밝기 150 이하',L.mean<=150&&Lr.mean<=150,{withBoss:L,room:Lr});
 {const xs=await extras();ok('⑬ '+id+': 벽 꾸밈·가운데 빛·바닥 겹무늬·문 강조(닫힘) 그대로',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q)&&q.shown)&&xs.light.length===1&&xs.floor.length>=1&&xs.flags&&xs.door.every(q=>!q.shown)&&xs.ins.decor.theme===id,{decor:xs.decor.length,light:xs.light.length});}
 floorFiles.push(maps.F01a_11&&maps.F01a_11.file);
 await shot('10-'+id+'-floor'+f+'-entry.png');
 // 방 그림이 한눈에 보이게 영웅을 결투단 북서쪽으로 옮겨 한 장(북벽 부조·서벽·기둥·바닥·결투단)
 await p.evaluate(()=>{auto=false;const c=room.exploration.towerR1431.centre;player.x=c.x-4;player.y=c.y-6;try{route=[];command=null;target=null;}catch(_){}});await play(1,{auto:false});
 try{await p.screenshot({path:OUT3+id+'-floor'+f+'.png'});}catch(e){console.log('스크린샷 실패',id,String(e).slice(0,120));}
 {const s=await structCheck(f+'층');ok('⑭ '+id+': 새 기둥·결투단 조각도 그 방 그림(아스트라)을 씀',await p.evaluate(id=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;let n=0,bad=0;r.scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.structR1431){n++;const src=String(o.material.map&&o.material.map.image&&(o.material.map.image.currentSrc||o.material.map.image.src)||'');if(!new RegExp('SW-TOWER-GPT_'+id+'_(pillar|dais)\\.webp').test(src))bad++;}});return n>0&&bad===0;},id));
  await featVisible(id,s);try{await p.screenshot({path:OUT4+id+'-floor'+f+'.png'});}catch(e){console.log('스크린샷 실패',id,String(e).slice(0,120));}}
 if(f===11){// 문 연출도 그대로: 보스를 잡으면 문짝이 열리고 강조가 켜진다
  await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());await play(2.5,{auto:false});const d=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre,i=T.inspect();return {open:T.state().doorOpen,pass:!blocked(c.x,c.y-11.5,.3,room),leaf:i.room.doorAngle,fx:i.room.doorFx,skin:T.state().skin};});
  ok('⑬ R2: 방 그림을 입혀도 봉인문이 열리고 문 강조가 켜짐',d.open===true&&d.pass===true&&d.leaf>0&&d.fx.visible===true&&d.skin==='R2',d);}}
ok('⑬ 방마다 바닥 그림이 다름(R2~R6 다섯 장)',new Set(floorFiles).size===5&&floorFiles.every(x=>/^SW-TOWER-GPT_R[2-6]_floor\.webp$/.test(x||'')),floorFiles);
console.log('방 그림 밝기 표',JSON.stringify(Object.assign({R1:{room:SK1}},SK)));
ok('⑭ 여섯 방의 구조가 모두 다름(기둥 배치 6종·기둥 수 4종 이상·결투단 모양 5종 이상)',Object.keys(STRUCTS).length===6&&new Set(Object.values(STRUCTS).map(v=>v.key)).size===6&&new Set(Object.values(STRUCTS).map(v=>v.pillars)).size>=4&&new Set(Object.values(STRUCTS).map(v=>v.dais)).size>=5,STRUCTS);
// 방 그림을 못 읽으면(한 장이라도) 지금 임시 색조판 그대로 — 오류 없이
{await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.route('**/SW-TOWER-GPT_R2_wall.webp*',r=>r.abort());
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:12}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();await play(1.2,{auto:false});
 const q=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,i=T.inspect(),c=room.exploration.towerR1431.centre;let free=0;for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)if(!blocked(c.x+x,c.y+y,.3,room))free++;return {st:T.state(),skin:i.room.skin,src:i.room.source,fail:i.stats.skinFail||0,free,temp:i.room.temp};});
 const maps=await mapsOf(PIECES),L=await lumRoom();console.log('밝기 실측 방 그림 실패(12층 임시 색조판) 방만',JSON.stringify(L));
 ok('⑬ 방 그림 읽기 실패 → 임시 색조판(R1 glb+색조) 그대로: 아스트라 그림 0장·glb 유지·결투 공간 그대로',q.st.skin===null&&q.skin.id===null&&q.skin.failed==='R2'&&q.fail>=1&&q.src==='glb'&&q.temp===true&&q.free===289&&q.st.active&&PIECES.every(n=>maps[n]&&!/SW-TOWER-GPT/.test(maps[n].file)),{q,files:[...new Set(PIECES.map(n=>maps[n]&&maps[n].file))]});
 ok('⑬ 실패한 임시 색조판은 R2 색조(초록 기운)를 그대로 받음',maps.W_2&&maps.W_2.col[1]>maps.W_2.col[0],maps.W_2);
 await shot('09-skin-fail-tint.png');await p.unroute('**/SW-TOWER-GPT_R2_wall.webp*');
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:12}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();await play(.6,{auto:false});
 ok('⑬ 다시 들어오면(그림이 읽히면) 방 그림이 붙음',await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state().skin)==='R2');
 // 방 그림 방 → R1 로 가면 원래 Dots 그림으로 돌아온다(같은 방 뿌리에서)
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:3}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await play(.8,{auto:false});
 const m1=await mapsOf(PIECES),s1b=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state());
 ok('⑬ R2 → R1(3층): Dots glb 그림으로 돌아옴(아스트라 그림 0장)',s1b.room==='R1'&&s1b.skin===null&&PIECES.every(n=>m1[n]&&!/SW-TOWER-GPT/.test(m1[n].file)),{st:s1b,files:[...new Set(PIECES.map(n=>m1[n]&&m1[n].file))]});}
// ── ⑰ 방 변주(아스트라 SW-ASTRA4 ③ — 후보): 61~120층 = V2, 121~180층 = V3, 181층부터 V2·V3 60층씩 번갈아. 12종이 각자 그림·구조, 밝기 기준 그대로 ──
{const OUT6=process.env.OUT6||OUT+'v6/';try{fs.mkdirSync(OUT6,{recursive:true});}catch(_){}
 const VSLOT={...SLOT,'N_-10':'wall',N_6:'wall'},VAR={},VST={},vFloors=[];/* 북벽 부조 그림은 납품에 없다 → 북벽 판도 벽 칸 */
 for(const f of [61,71,81,91,101,111,121,131,141,151,161,171]){const fam='R'+(((Math.ceil(f/10)-1)%6)+1),vn=f>120?3:2,id=fam+'V'+vn;const okE=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
  await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();await play(1.5,{auto:false});await new Promise(r=>setTimeout(r,1500));
  const st=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre,r=window.__STORYWORLD_PHASE1__.controller.state.three;let free=0;for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)if(!blocked(c.x+x,c.y+y,.3,room))free++;
   let lights=0,flags=true,n=0,dais=null,flo=null;r.scene.traverse(o=>{if(o.isLight&&o.userData&&o.userData.r1431)lights++;if(o.isMesh&&o.userData&&o.userData.r1431==='room'){n++;if(!(o.userData.r1055Skip===true&&o.userData.r451===true&&o.material.isMeshBasicMaterial))flags=false;const m=o.material.map;if(m&&o.name==='F02')dais=[m.repeat.x,m.repeat.y,m.offset.x,m.offset.y];if(m&&o.name==='F01a_11')flo=[m.repeat.x,m.repeat.y];}});
   return {st:T.state(),ins:T.inspect(),free,lights,flags,n,dais,flo,gl:window.__r1431gl.n,wallN:blocked(c.x,c.y-11.9,.3,room),wallW:blocked(c.x-11.9,c.y,.3,room),pillar:T.pure.structOf(T.state().room).pillars.every(q=>blocked(c.x+q.x,c.y+q.z,.3,room)),floorM:T.pure.roomOf(T.state().floor).floorM};},);
  const maps=await mapsOf(PIECES);
  ok('⑰ '+f+'층 = 변주 방 '+id+'('+fam+' 계열 V'+vn+'): 변주 그림이 붙음(glb 모양 그대로)',okE===true&&st.st.room===id&&st.st.family===fam&&st.st.variant===vn&&st.st.skin===id&&st.ins.room.source==='glb'&&st.ins.room.skin.id===id&&st.ins.room.skin.failed===null,{st:st.st,skin:st.ins.room.skin});
  {const bad=PIECES.filter(n=>!maps[n]||maps[n].file!=='SW-ASTRA4_'+id+'_'+VSLOT[n]+'.webp');ok('⑰ '+id+': 바닥·결투단·벽·북벽 판(벽 칸)·난간·기둥·문틀·문짝·비석이 각자 그 변주 그림을 씀',bad.length===0,bad.map(n=>n+':'+(maps[n]&&maps[n].file)));}
  ok('⑰ '+id+': 결투단 그림은 단 전체에 한 번(반복 .5·옮김 .5), 바닥은 '+st.floorM+' m 에 한 장',!!st.dais&&st.dais.every(v=>Math.abs(v-.5)<1e-6)&&!!st.flo&&Math.abs(st.flo[0]-4/st.floorM)<1e-6&&Math.abs(st.flo[1]-4/st.floorM)<1e-6,{dais:st.dais,floor:st.flo});
  ok('⑰ '+id+': 방 메시 모두 r1055Skip·r451·조명 없는 재질·장면 조명 0·WebGL 문맥 그대로',st.flags&&st.n>=75&&st.lights===0&&st.gl===before.gl&&PIECES.every(n=>maps[n]&&maps[n].basic&&maps[n].skip),{n:st.n,lights:st.lights,gl:st.gl});
  ok('⑰ '+id+': 결투 공간 289/289·벽·기둥(구조 표) 막힘',st.free===289&&st.wallN&&st.wallW&&st.pillar,{free:st.free});
  const L=await lumOf(),Lr=await lumRoom();VAR[id]={floor:f,withBoss:L,room:Lr};console.log('밝기 실측 변주 방',id,f+'층','보스 포함',JSON.stringify(L),'방만',JSON.stringify(Lr));
  ok('⑰ '+id+': 방이 읽힘 - 평균 밝기 55 이상·거의 검은 화소 40% 이하(보스 포함 화면과 방만 둘 다)',L.mean>=55&&L.dark<=.40&&Lr.mean>=55&&Lr.dark<=.40,{withBoss:L,room:Lr});
  ok('⑰ '+id+': 하얗게 날아가지 않음 - 평균 밝기 150 이하',L.mean<=150&&Lr.mean<=150,{withBoss:L,room:Lr});
  {const xs=await extras();ok('⑰ '+id+': 벽 꾸밈·가운데 빛·바닥 겹무늬·문 강조(닫힘) 그대로(계열 구성)',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q)&&q.shown)&&xs.light.length===1&&xs.floor.length>=1&&xs.flags&&xs.door.every(q=>!q.shown)&&xs.ins.decor.theme===id,{decor:xs.decor.length,light:xs.light.length});}
  vFloors.push(maps.F01a_11&&maps.F01a_11.file);
  {const s=await structCheck(f+'층 변주',VST);ok('⑰ '+id+': 새 기둥·결투단 조각도 그 변주 그림을 씀',await p.evaluate(id=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;let n=0,bad=0;r.scene.traverse(o=>{if(o.isMesh&&o.userData&&o.userData.structR1431){n++;const src=String(o.material.map&&o.material.map.image&&(o.material.map.image.currentSrc||o.material.map.image.src)||'');if(!new RegExp('SW-ASTRA4_'+id+'_(pillar|dais)\\.webp').test(src))bad++;}});return n>0&&bad===0;},id),s.ins);}
  await p.evaluate(()=>{auto=false;const c=room.exploration.towerR1431.centre;player.x=c.x-4;player.y=c.y-6;try{route=[];command=null;target=null;}catch(_){}});await play(1,{auto:false});
  try{await p.screenshot({path:OUT6+'room-'+id+'-floor'+f+'.png'});}catch(e){console.log('스크린샷 실패',id,String(e).slice(0,120));}}
 console.log('변주 방 밝기 표',JSON.stringify(VAR));
 ok('⑰ 12종 바닥 그림이 모두 다름',new Set(vFloors).size===12&&vFloors.every(x=>/^SW-ASTRA4_R[1-6]V[23]_floor\.webp$/.test(x||'')),vFloors);
 ok('⑰ 변주 방 구조: 12종 모두 구조 표대로 섰고, 같은 계열의 기본판과 기둥 배치나 결투단 모양이 다른 방이 8종 이상',Object.keys(VST).length===12&&Object.entries(VST).filter(([id,v])=>{const b=STRUCTS[id.slice(0,2)];return b&&(b.key!==v.key||b.dais!==v.dais);}).length>=8,{VST,base:STRUCTS});
 // 181층: 안내문에 없는 층대 — V2·V3 60층씩 번갈아(181~240 = V2) → R1V2
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:181}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await play(.8,{auto:false});
 {const m1=await mapsOf(PIECES),q=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state());ok('⑰ 181층: V2 로 다시(R1V2·변주 2·아틀라스 B·아스트라 R1V2 그림)',q.room==='R1V2'&&q.variant===2&&q.atlas==='B'&&q.skin==='R1V2'&&PIECES.some(n=>m1[n]&&/SW-ASTRA4_R1V2_/.test(m1[n].file)),{st:q,files:[...new Set(PIECES.map(n=>m1[n]&&m1[n].file))]});}}
// ── ⑱ 전투 이펙트 시트(아스트라 SW-ASTRA4 ④ E01~E18 — 후보): 탑 결투에서 시트 판이 실제로 재생되고(엔진 비행 그림은 숨김), 알파 규칙(R1369)·표식·새 WebGL 문맥 없음, E05 가 어두운 바닥에서 읽힘, 시트를 못 읽으면 엔진 그림 그대로 ──
{const OUTF=process.env.OUT6||OUT+'v6/';try{fs.mkdirSync(OUTF,{recursive:true});}catch(_){}
 const gl0=await p.evaluate(()=>window.__r1431gl.n);
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:16}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_R1431__.inspect().sfx;return s&&s.ready.length>=13;},null,{timeout:120000}).catch(()=>{});
 const s0=await p.evaluate(()=>{const s=window.__STORYWORLD_TOWER_R1431__.inspect().sfx;return {ready:s.ready,failed:s.failed,theme:s.theme,hidden:s.hidden,sp:{...s.spawned}};});
 ok('⑱ 16층(R2): 이펙트 시트 13장(E01~E12 + 방 계열 비행체 E14) 읽음·실패 0',s0.ready.join()==='E01,E02,E03,E04,E05,E06,E07,E08,E09,E10,E11,E12,E14'&&s0.failed.length===0&&s0.theme==='E14',s0);
 // 자연 결투(무적·자동 끔): 보스 패턴 예고(E03)·비행(E14 또는 E04, 엔진 그림 숨김)·판 표식·알파 규칙을 매 순간 잰다
 const nat=await p.evaluate(async()=>{const A=window.__STORYWORLD_TOWER_R1431__,t0=time,w0=Date.now(),seen={},bad=[];let samples=0,flight=0;
  await new Promise(q=>{const g=()=>{try{player.hp=maxHP();player.invincible=99;auto=false;const s=A.inspect().sfx;for(const x of s.sprites){seen[x.id]=1;samples++;if(/^f:/.test(x.key))flight++;
     const lim=x.role==='hazard'?.7:x.role==='hit'?.6:x.role==='bg'?.35:1;if(x.alpha>lim+1e-6||(x.role==='air'&&x.overlap>.4&&x.alpha>.3+1e-6)||!x.skip||!x.r451||x.layer!==4)bad.push(x);}}catch(e){bad.push(String(e));}
   if(time-t0>9&&flight>0||time-t0>18||Date.now()-w0>300000)return q();setTimeout(g,80);};g();});
  const s=A.inspect().sfx;return {gs:time-t0,seen:Object.keys(seen).sort(),samples,flight,bad:bad.slice(0,4),nbad:bad.length,hidden:s.hidden,impacts:s.impacts,errors:A.inspect().errors};});
 ok('⑱ 자연 결투: 보스 패턴 비행체가 시트 판(진행 판)으로 나오고 엔진 비행 그림은 숨겨짐',nat.flight>0&&nat.hidden>s0.hidden&&(nat.seen.includes('E14')||nat.seen.includes('E04')),nat);
 ok('⑱ 자연 결투: 보스 예고 = 보스 발밑 E03 (보스 예고만 바닥 예고)',nat.seen.includes('E03'),nat.seen);
 ok('⑱ 모든 판: 알파 규칙(위험 0.7·적중 0.6·배경 0.35 이하·캐릭터 40% 넘게 가리면 0.3)·r1055Skip·r451·탑 판 층',nat.samples>0&&nat.nbad===0,nat);
 // 18종 모두: 정해 놓은 자리에 놓아 재생되는지(방 계열 비행체는 그 방 것만 읽으므로 다른 계열은 층을 옮겨 본다 → 여기서는 13장)
 const qa=await p.evaluate(()=>{const A=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.towerR1431);if(b){b.x=c.x-1.2;b.y=c.y-1.8;b.speed=0;b.cd=99;}player.x=c.x+2.2;player.y=c.y+3.2;const out={};
  for(const id of A.inspect().sfx.ready){const r=A.qaSfx(id,{x:c.x-3,y:c.y+2,h:1,age:.15,tag:'b18',hold:2});out[id]=r&&r.ready&&r.mesh&&r.alpha>0;}return out;});
 ok('⑱ 읽은 시트 13장 모두 판으로 재생됨(qaSfx)',Object.keys(qa).length===13&&Object.values(qa).every(Boolean),qa);
 // 결투 장면 스크린샷(보스와 영웅 사이 비행체·보스 발밑 예고·휘두름·파열)
 await p.evaluate(()=>{const A=window.__STORYWORLD_TOWER_R1431__,b=room.enemies.find(e=>e.towerR1431),P=window.__STORYWORLD_PHASE1__.controller.state.three.projection,mx=(b.x+player.x)/2,my=(b.y+player.y)/2,s0=P.worldToScreen(b.x,b.y,0),s1=P.worldToScreen(player.x,player.y,0),roll=Math.atan2(s1.y-s0.y,s1.x-s0.x);
  A.qaSfx('E14',{x:mx-(player.x-mx)*.1,y:my-(player.y-my)*.1,h:1,roll,tag:'d',hold:30});A.qaSfx('E03',{x:b.x,y:b.y,p:.55,size:3.6,tag:'d',hold:30});A.qaSfx('E01',{x:b.x+(player.x-b.x)*.3,y:b.y+(player.y-b.y)*.3,h:1.1,roll,age:.2,tag:'d',hold:30,freeze:true});A.qaSfx('E05',{x:mx+(player.x-mx)*.45,y:my+(player.y-my)*.45,h:1.2,age:.05,tag:'d',hold:30,freeze:true});});
 await play(.05,{auto:false});await shot('v6/fx-duel-R2-floor16.png');
 // 처치·클리어: E08 재·E10 빛기둥·E12 정화·E09 봉인문 안개
 await p.evaluate(()=>{const c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.towerR1431);b.x=c.x-1;b.y=c.y-2.5;player.x=c.x+2.6;player.y=c.y+3;});await play(.1,{auto:false});
 await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.qaClear());await play(.45,{auto:false});
 const cl=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.inspect().sfx.sprites.filter(x=>/^[dkum]:/.test(x.key)).map(x=>x.id).sort());await shot('v6/fx-clear-R2-floor16.png');
 ok('⑱ 보스 처치·봉인문 열림: E08·E09·E10·E12 판',['E08','E09','E10','E12'].every(k=>cl.includes(k)),cl);
 ok('⑱ 이펙트 시트가 새 WebGL 문맥을 만들지 않음',await p.evaluate(()=>window.__r1431gl.n)===gl0);
 // E05 먹색 파열: R1(8층) 결투단 밖 남쪽 어두운 바닥에서 놓기 전·뒤 화면 밝기(첫 0.1초 알파 0.6 판 / 0.2초 0.25 판 각각)
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:8}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_R1431__.inspect().sfx;return s&&s.ready.includes('E05');},null,{timeout:120000}).catch(()=>{});
 await p.evaluate(()=>{const c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.towerR1431);if(b){b.x=c.x+4;b.y=c.y-5;b.speed=0;b.cd=99;}player.x=c.x-2;player.y=c.y+9.2;});await play(1.2,{auto:false});
 const E5AT=[[-3.4,-1.4,.05,'e1'],[2.6,-1.2,.2,'e2']],raf=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))),top=await p.evaluate(()=>window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.getBoundingClientRect().top);
 const place=()=>p.evaluate(at=>{const A=window.__STORYWORLD_TOWER_R1431__,c=room.exploration.towerR1431.centre;return at.map(([dx,dy,age,tag])=>A.qaSfx('E05',{x:c.x-2+dx,y:c.y+9.2+dy,h:1.4,age,tag,hold:30,freeze:true}));},E5AT);
 const rectsOf=()=>p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.inspect().sfx.sprites.filter(x=>/^qa:E05:e/.test(x.key)).sort((a,b)=>a.key<b.key?-1:1).map(x=>x.rect));
 await place();await raf();const rects=await rectsOf();
 await p.evaluate(()=>{for(const k of ['e1','e2'])window.__STORYWORLD_TOWER_R1431__.qaSfx('E05',{x:0,y:0,tag:k,hold:-1});});await play(.02,{auto:false});await raf();
 const clipOf=r=>{const x0=Math.max(0,r.x0),y0=Math.max(0,r.y0+top),x1=Math.min(960,r.x1),y1=Math.min(540,r.y1+top);/* 판 상자는 캔버스 기준 → 화면(CSS) 기준으로 */return {x:x0,y:y0,width:Math.max(8,x1-x0),height:Math.max(8,y1-y0)};};
 const L0=[];for(const r of rects)L0.push(await lumOf(clipOf(r)));
 const e5=await place();await raf();const L1=[];for(const r of rects)L1.push(await lumOf(clipOf(r)));await shot('v6/fx-E05-dark-floor-R1-floor8.png');
 ok('⑱ E05 먹색 파열(어두운 바닥): 밝은 테두리·가산 판이 붙고, 판 자리 평균 밝기가 놓기 전보다 오름(0.6 판 +4 이상·0.25 판 +0.5 이상)·0.6 판 자리는 어두운 바닥(놓기 전 평균 80 미만)',e5.every(x=>x&&x.ready&&x.rim&&x.glow)&&e5[0].alpha===.6&&e5[1].alpha===.25&&L0[0].mean<80&&L1[0].mean-L0[0].mean>=4&&L1[1].mean-L0[1].mean>=.5,{e5:e5.map(x=>x&&{a:x.alpha,f:x.frame}),rects,L0,L1});
 // 시트를 못 읽을 때(R3 비행체 E15 막음): 그 이펙트만 빠지고 엔진 비행 그림은 숨기지 않음, 오류 없음
 await p.route('**/SW-ASTRA4_E15.webp',r=>r.abort());
 await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:26}));await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_R1431__.inspect().sfx;return s&&s.failed.includes('E15');},null,{timeout:120000}).catch(()=>{});
 const fb=await p.evaluate(async()=>{const A=window.__STORYWORLD_TOWER_R1431__,t0=time,w0=Date.now();let fl=0,eng=0;const sc=window.__STORYWORLD_PHASE1__.controller.state.three.commands,base=sc.render;
  sc.render=function(cmds){try{for(const c of cmds||[])if(c&&c.kind==='image'&&c.owner&&c.owner.kind==='hazard'&&!c.owner.groundAligned)eng++;}catch(_){}return base.apply(this,arguments);};
  await new Promise(q=>{const g=()=>{try{player.hp=maxHP();player.invincible=99;auto=false;fl+=A.inspect().sfx.sprites.filter(x=>/^f:/.test(x.key)&&x.id==='E15').length;}catch(_){}if(time-t0>8||Date.now()-w0>240000)return q();setTimeout(g,100);};g();});
  sc.render=base;const s=A.inspect().sfx;return {failed:s.failed,ready:s.ready,flightSheets:fl,engineHazardImages:eng,errors:A.inspect().errors};});
 await p.unroute('**/SW-ASTRA4_E15.webp');
 ok('⑱ E15 를 못 읽으면: 실패로 적히고 E15 판이 없으며(그 비행 그림은 엔진 것 그대로) 다른 시트는 그대로',fb.failed.includes('E15')&&fb.flightSheets===0&&fb.ready.length===12&&!fb.ready.includes('E15'),fb);}
// ── ⑮ Dots 탑 보스 3D(SW-TOWER02): 늘어남 검사를 통과하고 이름이 맞는 7종 — 탑 결투에서만 3D ──
const OUT4b=process.env.OUT4||OUT+'v4/';try{fs.mkdirSync(OUT4b,{recursive:true});}catch(_){}
// 7분야 심사(12-07, 문턱 7.0): B09 소환진 검은기둥 6.5·B22 칩 제단 방화벽 6.3 미달 → 탑 전용 표 '2d'(명단에서 빠짐)
const TWB=[['B02','대수문장 01'],['B03','대수문장 06'],['B05','EGO 강탈 악몽왕'],['B11','초천사의 웃는 가면'],['B12','겨울숲 가시파수'],
 /* ⑯ R1431c 가중치 손질본 14종(*_wfix.glb) — 스크린샷은 OUT5(기본 OUT+'v5/') */ ['B01','고블린 추장',1],['B04','아르벨리아를 묶은 변조 명령',1],['B06','소년이 된 총지배인 · 맘몬',1],['B07','첫 동료의 악마잔영',1],['B08','숨이 끊긴 전령의 그림자',1],['B13','제4단계 전쟁관리자',1],['B14','제8단계 자비 교정관',1],['B15','최초명령 코어 오염체',1],['B17','코어 운반 집행자',1],['B19','파란불 역주행 목격자',1],['B20','진술 봉쇄 인과핵',1],['B21','옥상 인과보관인',1]],TWROWS=[];
const OUT5=process.env.OUT5||OUT+'v5/';try{fs.mkdirSync(OUT5,{recursive:true});}catch(_){}
ok('⑮⑯ 탑 명단에 Dots 탑 보스 '+TWB.length+'종(원본 5 + 손질본 12, 서사 순서 자리)',TWB.length===17&&TWB.every(([,n])=>before.roster.includes(n)),TWB.map(([b,n])=>b+':'+(before.roster.indexOf(n)+1)));
ok('⑮ 심사 미달 4종(B09·B22·B10·B18)은 탑 명단에 없음',['소환진 검은기둥','칩 제단 방화벽','오만의 폐허핵','환수검 모조체'].every(n=>!before.roster.includes(n)),before.roster.length);
for(const [bn,name,fixed] of TWB){const f=before.roster.indexOf(name)+1,kid='tw'+bn;if(!f)continue;
 const okE=await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),f);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.inspect().room.source==='glb',null,{timeout:120000}).catch(()=>{});await skinWait();
 await p.waitForFunction(k=>window.__STORYWORLD_MOB3D_R1410__.inspect().instances.some(i=>i.kind===k&&i.visible),kid,{timeout:120000}).catch(()=>{});
 await p.evaluate(()=>{window.__poses=new Set();clearInterval(window.__pi);window.__pi=setInterval(()=>{try{for(const i of window.__STORYWORLD_MOB3D_R1410__.inspect().instances)window.__poses.add(i.kind+':'+i.pose);}catch(_){}},60);});
 await play(1.2,{auto:false});
 const v=await p.evaluate(kid=>{const A=window.__STORYWORLD_MOB3D_R1410__,T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,ins=A.inspect(),i=ins.instances.find(q=>q.kind===kid),e=room.enemies.find(q=>q.hp>0),m=i?A.measure(i.id):null;
  let n=0,ink=0,flags=true,groups=0;for(const g of r.scene.children)if(/^r1410-mob3d:/.test(g.name||'')&&g.visible){groups++;g.traverse(o=>{if(!o.isMesh)return;if(o.userData.r1410Ink){ink++;return;}/* 먹선 껍데기는 기존 R1410 보스와 같은 방식(표식 없음) — 몸 메시만 본다 */n++;if(!(o.userData.r1055Skip===true&&o.userData.r451===true))flags=false;});}
  const want=e?Math.atan2(player.x-e.x,player.y-e.y):null;let d=i&&want!=null&&i.yaw!=null?i.yaw-want:null;if(d!=null){while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;}
  return {st:T.state(),inst:i||null,m:m&&{h:+m.h.toFixed(1),target:+m.target.toFixed(1),bottom:+m.bottom.toFixed(1),ay:+m.anchor.y.toFixed(1)},failed:ins.failed,n,ink,flags,groups,gl:window.__r1431gl.n,dyaw:d,lights:(()=>{let L=0;r.scene.traverse(o=>{if(o.isLight&&o.userData&&o.userData.r1431)L++;});return L;})(),err:T.inspect().errors};},kid);
 ok('⑮ '+bn+' '+name+'('+f+'층): 탑 결투에서 Dots 3D 모델이 붙음(종류 '+kid+'·읽기 실패 아님)',okE===true&&v.st.boss===name&&v.st.bossKey==='r1410:'+kid&&!!v.inst&&v.inst.visible===true&&!v.failed.includes(kid)&&v.groups===1,{st:v.st,inst:v.inst,failed:v.failed});
 ok('⑮ '+bn+': 모델 몸 메시 모두 r1055Skip·r451(먹선 껍데기는 기존 R1410 보스와 같음)·새 WebGL 문맥 없음',v.n>=1&&v.flags&&v.gl===before.gl,{n:v.n,ink:v.ink,gl:v.gl,before:before.gl});
 ok('⑮ '+bn+': 크기 = 2D 보이는 키(±25%)·발이 바닥(땅 기준점에서 키의 15% 또는 14px 안)',!!v.m&&v.m.target>8&&Math.abs(v.m.h/v.m.target-1)<=.25&&Math.abs(v.m.bottom-v.m.ay)<=Math.max(14,.15*v.m.h),v.m);
 ok('⑮ '+bn+': 앞(+Z)이 영웅 쪽(±0.6 rad)',v.dyaw!=null&&Math.abs(v.dyaw)<=.6,{dyaw:v.dyaw,pose:v.inst&&v.inst.pose});
 // 싸움: 영웅을 보스 옆(화면 왼쪽)에 세우고 공격 자세가 나올 때까지(게임 시간 최대 8초)
 await p.evaluate(()=>{const e=room.enemies.find(q=>q.hp>0);auto=false;if(e){player.x=e.x-1.5;player.y=e.y+1.5;}try{route=[];command=null;target=null;}catch(_){}});
 let got=false,shotOk=false;for(let k=0;k<16&&!got;k++){await play(.5,{auto:false});got=await p.evaluate(kid=>window.__STORYWORLD_MOB3D_R1410__.inspect().instances.some(i=>i.kind===kid&&i.pose==='attack'),kid);}
 try{await p.screenshot({path:(fixed?OUT5:OUT4b)+'boss-'+bn+'-floor'+f+'.png'});shotOk=true;}catch(e){console.log('스크린샷 실패',bn,String(e).slice(0,120));}
 const poses=await p.evaluate(()=>{clearInterval(window.__pi);return [...window.__poses];});
 ok('⑮ '+bn+': 공격할 때 attack 자세(대기·걷기 자세도 나옴)',poses.includes(kid+':attack')&&(poses.includes(kid+':idle')||poses.includes(kid+':walk')),poses);
 TWROWS.push({b:bn,name,floor:f,room:v.st.room,h:v.m&&v.m.h,target:v.m&&v.m.target,poses:poses.filter(s=>s.startsWith(kid)).map(s=>s.split(':')[1]).join('+'),shot:shotOk});}
console.log('Dots 탑 보스 표',JSON.stringify(TWROWS));
// ── glb 를 못 읽을 때: 임시판 + 임시판 충돌로 되돌림 ──
await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
const e0=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.inspect().errors);
await p.route('**/SW-TOWER01_room_assembled.glb',r=>r.request().method()==='HEAD'?r.continue():r.abort());
const BAL=before.roster.indexOf('발록 · 지옥의 문지기')+1;ok('명단에 발록(임시판·큰 보스 확인용, R1 구간)',BAL>=1&&BAL<=10,BAL);
await p.evaluate(async f=>await window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),BAL);await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
await p.waitForFunction(()=>(window.__STORYWORLD_TOWER_R1431__.inspect().stats.glbFail||0)>=1,null,{timeout:120000}).catch(()=>{});await play(1,{auto:false});
const fbk=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,ins=T.inspect(),c=room.exploration.towerR1431.centre;let free=0,tot=0;for(let x=-8;x<=8;x+=1)for(let y=-8;y<=8;y+=1){tot++;if(!blocked(c.x+x,c.y+y,.3,room))free++;}
 return {src:ins.room.source,temp:ins.room.temp,meshes:ins.room.meshes,glbFail:ins.stats.glbFail,pillar:T.pure.structOf(T.state().room).pillars.every(q=>blocked(c.x+q.x,c.y+q.z,.3,room)),stele:blocked(c.x+3.2,c.y-10.4,.3,room),free,tot,st:T.state()};});
ok('glb 읽기 실패 → 임시판(상자 방)·임시판 충돌·결투 공간 그대로',fbk.src==='placeholder'&&fbk.temp===true&&fbk.meshes>=40&&fbk.glbFail>=1&&fbk.pillar&&fbk.stele&&fbk.free===fbk.tot&&fbk.st.active,fbk);
{const Lb=await lumOf(),xs=await extras();
 // 2층 보스(발록)는 화면의 큰 부분을 덮는 검은 3D 모델이다 → 방 자체의 밝기는 보스 모델을 잠깐 가리고 잰다(보스를 넣은 값도 함께 남긴다)
 const hid=await p.evaluate(async()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;let n=0;for(const g of r.scene.children)if(/-mob3d:/.test(g.name||''))g.traverse(o=>{if(o.userData.qaMask==null){o.userData.qaMask=o.layers.mask;o.layers.mask=0;n++;}});await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));return n;});
 const L=await lumOf();await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three;r.scene.traverse(o=>{if(o.userData&&o.userData.qaMask!=null){o.layers.mask=o.userData.qaMask;delete o.userData.qaMask;}});});
 console.log('밝기 실측 임시판(2층) 방만',JSON.stringify(L),'보스 포함',JSON.stringify(Lb),'가린 메시',hid);
 ok('⑫ 임시판(상자 방)도 읽힘 - 평균 밝기 48 이상(전 41.5)·거의 검은 화소 40% 이하(전 49%). 보스 포함 값도 평균 48 이상',L.mean>=48&&L.dark<=.40&&Lb.mean>=48&&hid>0,{room:L,withBoss:Lb});
 ok('⑫ 임시판에도 벽 꾸밈·가운데 빛·바닥 겹무늬',new Set(xs.decor.map(q=>q.kind)).size>=3&&xs.decor.every(q=>!inDuel(q))&&xs.light.length===1&&xs.floor.length>=1&&xs.flags,{n:xs.decor.length,light:xs.light.length,floor:xs.floor.length});}
// ⑭ 임시판: 같은 구조·같은 돌 계열(흰 막대 난간·문틀 아님), 큰 보스(발록) 머리가 보스 체력 막대 아래
{const s=await structCheck('임시판 '+BAL+'층');
 const tr=await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three,lin=c=>.2126*c.r+.7152*c.g+.0722*c.b;let wall=0,wn=0,trim=0,tn=0,nomap=0,n=0,wmax=0;
  r.scene.traverse(o=>{if(!o.isMesh||!o.userData||o.userData.r1431!=='room')return;const nm=String(o.name||'');n++;if(/_cap$|^r1431:D0\d_(L|R|top)$/.test(nm)){tn++;trim+=lin(o.material.color);if(!o.material.map)nomap++;}else if(/^r1431:(W0|N_|W_|E_|S_|N0|S0|E0)/.test(nm)&&!/_cap/.test(nm)){wn++;const w=lin(o.material.color);wall+=w;if(w>wmax)wmax=w;}});
  return {n,tn,wn,nomap,trim:tn?trim/tn:0,wall:wn?wall/wn:0,wmax};});
 const Lw=await lumRoom();console.log('임시판 흰 화소 실측',JSON.stringify(Lw),JSON.stringify(tr));
 ok('⑭ 임시판 난간 덮개·문틀: 돌결 그림이 있고 밝기가 벽 재질(가장 밝은 벽 판)의 1.35배 이하·벽·난간 평균의 1.6배 이하(흰 막대 아님, 전 흰색 단색)',tr.tn>=20&&tr.nomap===0&&tr.wn>=10&&tr.trim<=1.35*tr.wmax&&tr.trim<=1.6*tr.wall&&tr.trim>0,tr);
 ok('⑭ 임시판 화면: 흰 화소(밝기 185 이상·채도 .12 미만) 1% 이하',Lw.white<=.01,Lw);
 ok('⑭ 임시판(방만): 평균 밝기 55 이상·거의 검은 화소 40% 이하',Lw.mean>=55&&Lw.dark<=.40,Lw);
 // 큰 보스(발록): 재기가 끝날 때까지 기다린 뒤(1.0배 → 필요하면 시작 자리 이동) 실제 머리 꼭대기를 다시 잰다
 await p.waitForFunction(()=>{const z=window.__STORYWORLD_TOWER_R1431__.inspect().cam.zoom;return z.big&&z.top1!=null;},null,{timeout:120000}).catch(()=>{});await play(.4,{auto:false});
 const bg=await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_R1431__,r=window.__STORYWORLD_PHASE1__.controller.state.three,z=T.inspect().cam.zoom,c=room.exploration.towerR1431.centre,b=room.enemies.find(e=>e.hp>0);return {z,ratio:r.projection.zoom/z.raw,live:T.qaBossTop(),boss:b?{name:b.name,x:+(b.x-c.x).toFixed(2),y:+(b.y-c.y).toFixed(2)}:null};});
 ok('⑭ 큰 보스(발록) 층: 처음 잰 머리 꼭대기가 막대 아래쪽보다 위 → 확대 1.0배로 풀림',bg.z.big===true&&bg.z.top<bg.z.bar&&Math.abs(bg.ratio-1)<1e-6,bg);
 ok('⑭ 큰 보스(발록): 지금 머리 꼭대기가 보스 체력 막대 아래(잘리지 않음)·보스는 결투 공간 안',!!bg.live&&bg.live.top>=bg.live.bar&&!!bg.boss&&Math.abs(bg.boss.x)<=8&&Math.abs(bg.boss.y)<=8,bg);
 try{await p.screenshot({path:OUT4+'placeholder-balrog-floor'+BAL+'.png'});}catch(e){console.log('스크린샷 실패 임시판',String(e).slice(0,120));}}
await shot('08-fallback-placeholder.png');await p.unroute('**/SW-TOWER01_room_assembled.glb');
await p.evaluate(async()=>await window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();
ok('⑮ 탑을 나오면 Dots 탑 보스 3D 가 남지 않고, 기본 3D 표에는 없음(탑 전용 표에만)',await p.evaluate(ks=>!room.towerR1431&&!window.__STORYWORLD_MOB3D_R1410__.inspect().instances.some(i=>/^tw/.test(i.kind)&&i.visible)&&ks.every(k=>window.__STORYWORLD_MOB3D_MASTER_R1396__.table()['r1410:'+k]===undefined&&window.__STORYWORLD_MOB3D_MASTER_R1396__.towerTable()['r1410:'+k]==='3d')&&Object.values(window.__STORYWORLD_MOB3D_MASTER_R1396__.towerTable()).filter(v=>v==='3d').length===ks.length,TWB.map(t=>'tw'+t[0])));
ok('⑪ 끝까지 페이지 오류 0(읽기 실패 기록 '+e0+'→ 이후만 늘어남)',errs.length===0,errs);
console.log(fail?`FAIL ${fail}`:'ALL PASS');await b.close();process.exit(fail?1:0);
