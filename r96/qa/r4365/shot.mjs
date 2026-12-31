// R4365 쪽지 전후 찍기: 실제 화면(헤드리스)에서 바닥의 쪽지 다섯 가지를 영웅 곁에 놓고 찍는다. 실제 GPU·자연 플레이 확인이 아니다.
//  node shot.mjs <출력 폴더> <지역,지역…>   PROP=1(단서 받침 곁으로) 환경값 SIZE=1600,900 ART=1,0(새 그림 켬/끔) FR=1(시간을 달리해 몇 장) SRC=저장소 덧씌우기 대신 쓸 r96 폴더
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');const E=process.env,ROOT=E.SRC||path.join(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const OUT=process.argv[2]||'/tmp/r4365',ZONES=(process.argv[3]||'sz115-S02-4').split(','),[W,H]=(E.SIZE||'1600,900').split(',').map(Number),t0=Date.now(),lg=(...m)=>console.log(((Date.now()-t0)/1000).toFixed(0),...m);fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),cx=await b.newContext({viewport:{width:W,height:H},...(E.MOBILE?{isMobile:true,hasTouch:true}:{})});
await cx.addInitScript(o=>{for(const[k,v]of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r790.npc':'{"on":false}',...o}))localStorage.setItem(k,v);},JSON.parse(E.INIT||'{}'));
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
await p.route(u=>/\.js$|\/m0\/$|index\.html$|r4365/.test(u.pathname),r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/m0\//,'')),c=[path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html')].find((f,i)=>(i||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());return c?r.fulfill({contentType:/js$/.test(c)?'text/javascript; charset=utf-8':/webp$/.test(c)?'image/webp':'text/html; charset=utf-8',body:fs.readFileSync(c)}):r.continue();});
await p.goto(E.SW_URL||'http://127.0.0.1:4410/m0/',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await skip();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();lg('시작');
const shot=async f=>{const u=await p.evaluate(()=>{draw();draw();return window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/png');});fs.writeFileSync(path.join(OUT,f),Buffer.from(u.split(',')[1],'base64'));};
let frozen=false;
for(const z of ZONES){
 if(frozen)await p.evaluate(()=>{window.requestAnimationFrame=window.__raf;performance.now=window.__pn;__loop&&requestAnimationFrame(__loop);});
 await p.evaluate(z=>{if(/^sz/.test(z))window.__STORYWORLD_SAMONG_R103__.goZone(z);else enterRegion(z,null,{layer:'STORY',restore:true});},z);
 await p.waitForFunction(z=>!loading&&(room?.id===z||room?.samongR103?.zone===z),z,{timeout:150000}).catch(()=>{});await skip();
 await p.waitForFunction(()=>{const c=document.getElementById('r1138Curtain');return !c||getComputedStyle(c).display==='none'||+getComputedStyle(c).opacity<.02;},null,{timeout:60000,polling:300}).catch(()=>{});await p.waitForTimeout(3500);await skip();
 const at=await p.evaluate(prop=>{window.__raf??=window.requestAnimationFrame;window.__pn??=performance.now;const q=[];window.__loop=null;window.requestAnimationFrame=f=>{window.__loop=f;return 0;};
  for(const e of room.enemies||[]){e.x+=9999;}
  // 발밑이 트인 자리: 입구에서 가장 가까운, 둘레 3칸이 모두 바닥인 칸
  const L=room.exploration,S=new Set(L.floorCells.map(([a,b])=>a+','+b)),P=(room.props||[]).filter(q=>Number.isFinite(q.x+q.y));let best=null,sc=1e9;for(const[a,b]of L.floorCells){let ok=true;for(let i=-3;i<=3&&ok;i++)for(let j=-3;j<=3;j++)if(!S.has((a+i)+','+(b+j))){ok=false;break;}if(!ok)continue;const x=a+.5,y=b+.5,near=P.filter(q=>Math.hypot(q.x-x,q.y-y)<3.2).length,d=Math.hypot(x-player.x,y-player.y)+near*6;if(d<sc){sc=d;best=[x,y];}}
  if(prop){const q=(room.props||[]).find(q=>q.r115Clue||q.r115Stmt!=null||q.r105Record);if(q)best=[q.x+1.6,q.y+.4];}
  if(best){player.x=best[0];player.y=best[1];}cam.x=player.x;cam.y=player.y;return{id:room.id,zone:room.samongR103?.zone,at:best,읽을거리:(room.props||[]).filter(q=>q.r115Clue||q.r115Stmt!=null||q.r105Record).map(q=>q.label)};},!!E.PROP);
 frozen=true;
 const put=await p.evaluate(()=>{const C=window.__STORYWORLD_STORY_COLLECT_R177__,K='r4365:'+Math.random().toString(36).slice(2);const rows={note:{narrator:'〈윤서하〉',title:'쪽지'},chart:{narrator:'〈진료기록〉',title:'진료기록'},shard:{narrator:'〈이름이 지워진 졸업생의 기억〉',title:'기억'},report:{narrator:'〈조사서〉',title:'보고'}};
  const seat={note:[1.7,-1.7],chart:[2.3,.1],shard:[-1.7,1.7],report:[-2.2,-.2]};
  for(const[k,r]of Object.entries(rows))playScenes([{...r,key:K+k,text:'시험 글',id:room.id}],null);
  // 자리만 화면에 고르게
  const E=window.__R177DOCS;const D=C.inspect().docs();
  room.props.push({id:'r162:frag:t',x:player.x+1.6,y:player.y+1.6,solid:false,visible:true,samongR103:'record',r115Clue:'x',r162Frag:true,label:'단서조각',t0:time});
  room.props.push({id:'r169:note:t',x:player.x-1.6,y:player.y-1.6,solid:false,visible:true,r169Note:true,noteKey:'x',label:'기억 쪽지',t0:time});
  const h=actorHeight();return{h,docs:D.map(d=>{const q=project(d.x,d.y);return[d.form,+d.x.toFixed(1),+d.y.toFixed(1),q.x|0,q.y|0];}),extra:[[1.6,1.6],[-1.6,-1.6]].map(([a,b])=>{const q=project(player.x+a,player.y+b);return[q.x|0,q.y|0];})};});
 lg(z,JSON.stringify(at),JSON.stringify(put));
 for(const on of(E.ART||'1').split(','))for(let k=0;k<+(E.FR||1);k++){await p.evaluate(([on,k])=>{window.__STORYWORLD_NOTE_ART_R4365__?.set({on:on==='1'});if(k)time+=.23;},[on,k]);for(let i=0;i<6;i++){await p.evaluate(()=>draw());await p.waitForTimeout(150);}await shot(z+'-'+on+(k?'-'+k:'')+'.png');}
}
const st=await p.evaluate(()=>({art:window.__STORYWORLD_NOTE_ART_R4365__?.inspect?.()||null,col:window.__STORYWORLD_STORY_COLLECT_R177__.inspect().lastError}));lg('상태',JSON.stringify(st),'오류',errs.length,errs[0]||'');await b.close();
