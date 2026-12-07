// R1432 브라우저 검사(헤드리스 소프트웨어 렌더링 — 그래픽·실제 GPU·실기기 검증 아님).
//  3D 몹 설정을 켜고 3D 보스 4종을 차례로 불러내 본 뒤 쉼터(hub)로 돌아와 ① 3D 몹 모델 자원이 풀려 WebGL 텍스처·버퍼가 처음 쉼터 수준 가까이 내려오는지
//  ② 그 보스를 다시 만나면 3D 로 다시 보이고(자원 다시 올림) ③ 오류 0 인지 본다.
//  SW_URL(기본 http://127.0.0.1:4410/m0/), WAIT_MS(쉼터에서 기다리는 실제 시간, 기본 135000 — R287 90초·R89 60초 2D 그림 잡아 두기가 풀린 뒤), BEFORE=1(새 오버레이를 빈 파일로 바꿔 수정 전 동작 확인), SHOT=폴더.
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',WAIT=+(process.env.WAIT_MS||135000),BEFORE=!!process.env.BEFORE;
const CASES=[['dist01','보라검천사','violetAngel'],['kair07','대수문장 04','greatGatekeeper04'],['kair08','대수문장 05','greatGatekeeper05'],['murder03','파란불','blueExecutor']];
const API='__STORYWORLD_MOB3D_R1410__',GC='__STORYWORLD_MOB3D_GPU_RELEASE_R1432__';
let fail=0;const ok=(m,c,x)=>{console.log(c?'PASS':'FAIL',m,x!==undefined?JSON.stringify(x).slice(0,500):'');if(!c)fail++;};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:960,height:540},deviceScaleFactor:1});
if(BEFORE)await ctx.route('**/mob3d-gpu-release-r1432.js*',r=>r.fulfill({contentType:'text/javascript',body:'/* BEFORE: R1432 없음 */'}));
// WebGL 텍스처·버퍼 바이트 추적(만들기·크기 정하기·지우기)
await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r1396.mob3d','on');
 const T=window.__r1432={ctxs:[],stat(){let b=0,n=0,bb=0;for(const c of T.ctxs){for(const m of c.live.values()){b+=m.bytes;n++;}for(const v of c.bufs.values())bb+=v;}return{n,texMB:Math.round(b/1048576),bufMB:Math.round(bb/1048576)};}};
 const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){const gl=g.call(this,t,...a);if(gl&&/^webgl/.test(t)&&!gl.__r1432){const c={live:new Map(),bound:new Map(),unit:0,bufs:new Map(),bb:new Map()};gl.__r1432=c;T.ctxs.push(c);
  const cb=gl.createBuffer.bind(gl),db=gl.deleteBuffer.bind(gl),bbf=gl.bindBuffer.bind(gl),bd=gl.bufferData.bind(gl);gl.createBuffer=()=>{const x=cb();c.bufs.set(x,0);return x;};gl.deleteBuffer=x=>{c.bufs.delete(x);return db(x);};gl.bindBuffer=(t,x)=>{c.bb.set(t,x);return bbf(t,x);};
  gl.bufferData=function(t,d,...r){try{const x=c.bb.get(t);if(x)c.bufs.set(x,typeof d==='number'?d:(d?.byteLength||0));}catch(_){}return bd(t,d,...r);};
  const ct=gl.createTexture.bind(gl),dt=gl.deleteTexture.bind(gl),bt=gl.bindTexture.bind(gl),at=gl.activeTexture.bind(gl);
  gl.createTexture=()=>{const x=ct();c.live.set(x,{bytes:0});return x;};gl.deleteTexture=x=>{c.live.delete(x);return dt(x);};gl.activeTexture=u=>{c.unit=u;return at(u);};gl.bindTexture=(tg,x)=>{c.bound.set(c.unit+':'+tg,x);return bt(tg,x);};
  const cur=tg=>c.live.get(c.bound.get(c.unit+':'+(tg>=0x8515&&tg<=0x851A?0x8513:tg)));const set=(tg,w,h,d=1,mip=false)=>{const m=cur(tg);if(m&&w*h*d*4*(mip?1.34:1)>m.bytes)m.bytes=w*h*d*4*(mip?1.34:1);};
  const ti=gl.texImage2D.bind(gl);gl.texImage2D=function(tg,lv,ifmt,...r){try{if(lv===0){if(r.length>=5)set(tg,r[0],r[1]);else{const s=r[r.length-1];set(tg,s?.naturalWidth||s?.videoWidth||s?.width||0,s?.naturalHeight||s?.videoHeight||s?.height||0);}}}catch(_){}return ti(tg,lv,ifmt,...r);};
  if(gl.texStorage2D){const ts=gl.texStorage2D.bind(gl);gl.texStorage2D=function(tg,lv,f,w,h){try{set(tg,w,h,1,lv>1);}catch(_){}return ts(tg,lv,f,w,h);};}
  if(gl.texStorage3D){const ts=gl.texStorage3D.bind(gl);gl.texStorage3D=function(tg,lv,f,w,h,d){try{set(tg,w,h,d,lv>1);}catch(_){}return ts(tg,lv,f,w,h,d);};}
  const gm=gl.generateMipmap.bind(gl);gl.generateMipmap=tg=>{try{const m=cur(tg);if(m&&!m.mip){m.mip=1;m.bytes*=1.34;}}catch(_){}return gm(tg);};}
  return gl;};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:60000});
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const go=async z=>{await p.evaluate(z=>{if(room?.id!==z)enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip();};
const gameWait=async s=>{const t0=await p.evaluate(()=>time);await p.waitForFunction(([t0,s])=>time-t0>=s,[t0,s],{timeout:240000}).catch(()=>{});};
const stat=()=>p.evaluate(()=>window.__r1432.stat());
const summon=async(zone,name)=>{await go(zone);await gameWait(2);
 const id=await p.evaluate(name=>{player.hp=player.maxHp=1e6;for(const e of room.enemies)e.damage=0;const s=room.enemies.find(e=>e.hp>0&&String(e.name).replace(/^중간보스 · /,'')===name);if(!s)return null;
  s.hp=s.maxHp=1e7;s.speed=0;if('spawnState'in s)s.spawnState='active';s.visible=true;s.x=player.x-1.4;s.y=player.y-1.0;s.homeX=s.x;s.homeY=s.y;s.nav=[];for(const o of room.enemies)if(o!==s&&Math.hypot(o.x-player.x,o.y-player.y)<5){o.x+=25;o.homeX=o.x;}return String(s.id);},name);
 if(!id)return false;const seen=await p.waitForFunction(([api,id])=>window[api]?.inspect().instances.some(x=>x.id===id&&x.visible),[API,id],{timeout:240000}).then(()=>true).catch(()=>false);await gameWait(2);return seen;};
await go('hub');await gameWait(3);const hub0=await stat();console.log('처음 쉼터',JSON.stringify(hub0));
ok('3D 몹 설정 켜짐',await p.evaluate(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__?.on?.()===true));
let peak=hub0;
for(const [zone,name,kind] of CASES){const seen=await summon(zone,name);const s=await stat();if(s.texMB>peak.texMB)peak=s;ok('3D 로 보임: '+name+' ('+zone+')',seen,s);}
await go('hub');await gameWait(3);const hub1=await stat();console.log('보스 4종 뒤 쉼터(바로)',JSON.stringify(hub1));
await p.waitForTimeout(WAIT);await gameWait(1);const hub2=await stat();console.log('쉼터에서 '+Math.round(WAIT/1000)+'초 뒤',JSON.stringify(hub2));
const gc=await p.evaluate(k=>window[k]?.inspect?.()||null,GC);console.log('R1432',JSON.stringify(gc));
ok('① 쉼터로 돌아와 기다리면 텍스처가 처음 쉼터 + 60MB 안으로 내려옴(수정 전: 3D 모델이 남아 수백 MB)',hub2.texMB<=hub0.texMB+60,{hub0:hub0.texMB,peak:peak.texMB,hub1:hub1.texMB,hub2:hub2.texMB});
ok('① 버퍼(형상)도 처음 쉼터 + 6MB 안',hub2.bufMB<=hub0.bufMB+6,{hub0:hub0.bufMB,hub2:hub2.bufMB});
ok('① R1432 가 자원을 놓았고 오류 없음',!!gc&&gc.stats.released>0&&gc.stats.errors===0&&!gc.lastError,gc?.stats);
// ② 다시 만나면 3D 로 다시 보인다(자원 다시 올림)
const [z,nm]=CASES[CASES.length-1];const again=await summon(z,nm);const s2=await stat();
ok('② 놓은 뒤 다시 만나면 3D 로 다시 보임: '+nm,again,s2);
ok('② 자원이 다시 올라옴(쉼터 때보다 텍스처 늘어남)',s2.texMB>hub2.texMB+20,{hub2:hub2.texMB,again:s2.texMB});
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/r1432-again-'+(BEFORE?'before':'after')+'.png'});
const st=await p.evaluate(api=>window[api]?.inspect(),API);ok('③ 3D 몹 오버레이 오류 없음',st&&!st.lastError,st?.lastError);
ok('③ 게임 오류 기록 0',await p.evaluate(()=>(window.__STORYWORLD_ERROR_LOG_R1288__?.list?.()||[]).length)===0);
ok('③ 페이지 오류 0',errs.length===0,errs.slice(0,3));
await b.close();console.log(fail?`R1432 browser FAIL ${fail}`:'R1432 browser PASS');process.exit(fail?1:0);
