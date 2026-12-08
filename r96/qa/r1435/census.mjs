// R1435 전수(헤드리스, 그래픽 검증 아님): 지역마다 몹 대표를 영웅 둘레에 세우고 대기·걷기·공격·피격 × 화면 위·아래·왼·오른쪽으로 몰아,
//  렌더러로 넘어가는 마지막 그리기 명령에서 몹 몸 그림의 화면 몸 키·발 줄·먹선 굵기(원본 칸 알파·어두운 선 × 화면 배율)를 화면 한 칸 길이로 나눠 모은다.
//  실행: OUT=x.jsonl [MODE=STORY|SAMONG] [FROM= TO=] [ZONES=a,b] SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1435/census.mjs → 분석 node r96/qa/r1435/census-report.cjs x.jsonl
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'census.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,MODE=process.env.MODE||'STORY',URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',PER=+process.env.PER||2,MAXREP=+process.env.MAXREP||10;
const INIT={'storyworld.r790.npc':'{"on":false}','storyworld.r183.scene3d':'{"on":false}','storyworld.r619.videopause':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r372.rootgate':'{"on":false}'};
if(process.env.OFF1435)INIT['storyworld.r1435.mobUniform']='{"on":false}';
let b,p,ctx;
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>60000)?r():setTimeout(f,30);f();}),s);
async function boot(){if(b)await b.close().catch(()=>{});b=await chromium.launch();ctx=await b.newContext({viewport:{width:640,height:360}});ctx.setDefaultNavigationTimeout(240000);
 await ctx.addInitScript(I=>{for(const [k,v] of Object.entries(I))localStorage.setItem(k,v);},INIT);
 p=await ctx.newPage();p.on('pageerror',e=>{console.error('PAGEERR',String(e).slice(0,160));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{
  // 원본 칸 측정(한 번만): 몸 키(가장 넓은 줄의 12% 넘는 줄 범위)·몸 아래 끝·얇은 어두운 선 굵기(어두운 칸 − 반지름 7 열기 = 얇은 선, 2×넓이÷둘레)
  const MC=new Map();window.__meas=(c)=>{const r=Array.isArray(c.sourceRect)&&c.sourceRect.length>=4?c.sourceRect.map(Math.round):null,im=c.image;if(!im||im.complete===false)return null;
   const sp=String(c.sourcePath||im.currentSrc||im.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0],R=r||[0,0,im.naturalWidth||im.width,im.naturalHeight||im.height],k=sp+'|'+R.join(',');
   if(MC.has(k))return MC.get(k);let v=null;try{const W=Math.max(1,Math.min(768,R[2])),H=Math.max(1,Math.min(768,R[3])),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});
    g.drawImage(im,R[0],R[1],R[2],R[3],0,0,W,H);const d=g.getImageData(0,0,W,H).data,N=W*H,al=new Uint8Array(N),dk=new Uint8Array(N);let m=0;const rows=new Int32Array(H);
    for(let i=0;i<N;i++){const a=d[i*4+3];if(a>24){al[i]=1;rows[(i/W)|0]++;}if(a>128&&d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114<64)dk[i]=1;}
    for(let y=0;y<H;y++)if(rows[y]>m)m=rows[y];if(m>0){let t=-1,bt=-1;for(let y=0;y<H;y++)if(rows[y]>=m*.12){if(t<0)t=y;bt=y;}
     const er=s=>{const o=new Uint8Array(N);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;o[i]=s[i]&s[i-1]&s[i+1]&s[i-W]&s[i+W];}return o;},di=s=>{const o=new Uint8Array(N);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;o[i]=s[i]|s[i-1]|s[i+1]|s[i-W]|s[i+W];}return o;};
     let o=dk;for(let i=0;i<7;i++)o=er(o);for(let i=0;i<7;i++)o=di(o);const th=new Uint8Array(N);let ar=0;for(let i=0;i<N;i++)if(dk[i]&&!o[i]){th[i]=1;ar++;}const e1=er(th);let per=0;for(let i=0;i<N;i++)if(th[i]&&!e1[i])per++;
     v={k,h:(bt-t+1)/H,b:(bt+1)/H,sw:per>50?2*ar/per*(R[3]/H):0,rh:R[3]};}}catch(err){v=null;}
   MC.set(k,v);return v;};
  window.__C={reps:[],R:{},mode:'idle',k:0,t0:0};
  const seen=new WeakSet();
  const grab=cm=>{const C=window.__C;if(!C.reps.length||C.settle)return;const best=new Map();
   for(const q of cm){if(q?.kind!=='image'||!Array.isArray(q.points)||q.points.length<4||q.r620Ghost||q.r760Ghost)continue;const oid=String(q.owner?.id||'');const e=C.by.get(oid)||(oid.startsWith('r248:mob:')?C.by.get('enemy:'+oid.slice(9)):null);if(!e)continue;
    const s=String(q.sourcePath||'');if(/shadow|aura|ring(?!e)|\/fx|effect|sigil|hexagram|r251\/atlas|pixelfx|blood|flame|r92\/boss|death|dissol|burn/i.test(s)&&!/assets\/r(974|1377|139\d)\/|\/r380\/mobs\//.test(s))continue;
    const P=q.points,h=Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1]);const o=best.get(e);if(!o||h>o.h)best.set(e,{q,h});}
   for(const e of C.reps){const RR=C.R[e.__key];RR.frames++;const B=best.get(e);if(!B){RR.no2d++;continue;}const q=B.q,M=window.__meas(q);if(!M)continue;
    let G,u;try{G=project(e.x,e.y);const G2=project(e.x+1,e.y);u=Math.hypot(G2.x-G.x,G2.y-G.y);}catch(_){continue;}if(!(u>0))continue;
    const P=q.points,top=Math.min(P[0][1],P[1][1]),H=B.h,bodyH=M.h*H/u,foot=(top+M.b*H-G.y)/u,sw=M.sw*H/M.rh/u,mir=P[1][0]<P[0][0];
    const gk=C.mode+'|'+e.__dir;const L=RR.g[gk]||(RR.g[gk]=[]);let ki=RR.keys.indexOf(M.k);if(ki<0){ki=RR.keys.length;RR.keys.push(M.k);}
    if(L.length<90)L.push([ki,+bodyH.toFixed(4),+foot.toFixed(4),+sw.toFixed(5),+(H/u).toFixed(4),mir?1:0,(q.r1377?1:0)|(q.r1377Fit?2:0)|(q.r1377Hold?4:0)|(q.r1435?8:0),+(C.el||0).toFixed(2)]);}};
  const wrapEV=o=>{if(!o||typeof o.ensureHospitalVisual!=='function'||o.ensureHospitalVisual.__r1435)return;const base=o.ensureHospitalVisual;const w=function(frame){try{const c=frame?.commands;if(Array.isArray(c)&&!seen.has(c)){seen.add(c);grab(c);}}catch(err){window.__C.err=String(err);}return base.apply(this,arguments);};w.__r1435=1;o.ensureHospitalVisual=w;};
  const hook=()=>{try{const h=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(h){wrapEV(Object.getPrototypeOf(h));if(Object.prototype.hasOwnProperty.call(h,'ensureHospitalVisual'))wrapEV(h);}}catch(_){}requestAnimationFrame(hook);};hook();
  const DIRS=[[0,-1,'up'],[1,0,'right'],[0,1,'down'],[-1,0,'left']];
  const off=(hx,hy,sx,sy,len)=>{const P0=project(hx,hy),PX=project(hx+1,hy),PY=project(hx,hy+1),ax=PX.x-P0.x,ay=PX.y-P0.y,bx=PY.x-P0.x,by=PY.y-P0.y,det=ax*by-ay*bx;const wx=(by*sx-bx*sy)/det,wy=(-ay*sx+ax*sy)/det,m=Math.hypot(wx,wy)||1;return [wx/m*len,wy/m*len];};
  const ctl=()=>{const C=window.__C;try{if(C.reps.length){player.hp=player.maxHp;player.invincible=1e9;player.x=C.hx;player.y=C.hy;player.vx=player.vy=0;const el=time-C.t0;C.el=el;
    C.reps.forEach((e,i)=>{if(!(e.hp>0))e.hp=e.maxHp;const d=DIRS[(i+C.k)%4],rr=2.3+.55*Math.floor(i/4)+(e.boss||e.midboss?.9:0),o=off(C.hx,C.hy,d[0],d[1],rr);let x=C.hx+o[0],y=C.hy+o[1];
     e.speed=0;e.attackCooldown=99;e.cooldown=99;e.cd=99;e.stunned=0;e.frozen=0;for(const k of ['patternTimer','skillTimer','specialTimer','castTimer'])if(k in e)e[k]=99;
     /* 몹은 영웅의 화면 d 쪽에 선다 → 공격 때 영웅은 몹의 반대쪽. 걷기는 화면 d 쪽으로 간다(영웅에게서 멀어지는 쪽) */
     const hd=DIRS[((i+C.k)%4+2)%4][2];
     if(C.mode==='walk'){const w=(el*1.3)%1.6,o2=off(C.hx,C.hy,d[0],d[1],1);x+=o2[0]*w;y+=o2[1]*w;e.__dir=d[2];e.attack=null;e.hitTimer=0;}
     else if(C.mode==='atk'){e.__dir=hd;const ee=(el%1.4);if(!e.__att||e.attack!==e.__att||ee<e.__att.elapsed)e.__att=e.attack={elapsed:0,shape154:{windup:.6,active:.25,recovery:.4},angle:Math.atan2(C.hy-y,C.hx-x)};e.attack.elapsed=Math.min(1.25,ee);e.hitTimer=0;}
     else if(C.mode==='hit'){e.__dir=hd;e.attack=null;e.hitTimer=.02+.13*(1-(el%.5)/.5);}
     else{e.__dir=hd;e.attack=null;e.hitTimer=0;}
     if(C.mode!=='atk'){e.__att=null;e.storyAttackState5=null;e.storyAttackUntil5=0;e.rangedWindup=0;}
     e.x=x;e.y=y;});
    try{projectiles.length=0;}catch(_){}}}catch(err){C.err2=String(err);}requestAnimationFrame(ctl);};ctl();});}
await boot();
const jobs=await p.evaluate(M=>{const J=[];if(M==='SAMONG'){const CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters;for(const [k,l] of Object.entries(CH))for(const z of l)J.push({mode:'SAMONG',ep:k,id:z.id});}else for(const id of Object.keys(regionById))if(id!=='hub')J.push({mode:M,id});return J;},MODE);
if(process.env.ZONES){const Zs=process.env.ZONES.split(',');jobs.splice(0,jobs.length,...jobs.filter(j=>Zs.includes(j.id)));}
console.error('jobs',jobs.length);let done=0;
for(let i=FROM;i<Math.min(TO,jobs.length);i++){const j=jobs[i];const t0=Date.now();
 try{if(done&&done%PER===0)await boot();done++;
 if(j.mode==='SAMONG')await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.id);
 else await p.evaluate(async([id,l])=>{await enterRegion(id,null,{layer:l,restore:true});},[j.id,j.mode]);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.4);await skip();
 const n=await p.evaluate(MAXREP=>{const C=window.__C,seenK=new Map();const stem=n=>String(n||'').replace(/^(?:보스격|보스|중간보스|준보스)\s*·\s*/,'').replace(/\s+\d+$/,'');
  for(const e of room.enemies){if(!(e.hp>0)||e.persona)continue;const k=String(e.nativeId||'')+'|'+stem(e.name);if(!seenK.has(k)&&seenK.size<MAXREP){e.__key=k;seenK.set(k,e);}}
  const R=[...seenK.values()];for(const e of room.enemies)if(!R.includes(e)){e.hp=0;}
  /* 빈 바닥 고르기 */let best=[player.x,player.y];try{const cands=[];for(let x=2;x<(room.width||40)-1;x+=.5)for(let y=2;y<(room.height||40)-1;y+=.5)cands.push([x,y]);cands.sort((a,b)=>Math.hypot(a[0]-player.x,a[1]-player.y)-Math.hypot(b[0]-player.x,b[1]-player.y));
   for(const [x,y] of cands){let ok=true;for(let a=0;a<8&&ok;a++)for(const r of [0,1.5,3,4.4])if(blocked(x+Math.cos(a*Math.PI/4)*r,y+Math.sin(a*Math.PI/4)*r,.5)){ok=false;break;}if(ok){best=[x,y];break;}}}catch(_){}
  C.hx=best[0];C.hy=best[1];C.R={};C.by=new Map(R.map(e=>['enemy:'+e.id,e]));for(const e of R){e.maxHp=e.hp=1e8;e.engaged=true;e.spawnState='active';e.hidden=false;C.R[e.__key]={name:e.name,nid:e.nativeId,boss:!!e.boss,mid:!!e.midboss,wants:false,full:false,frames:0,no2d:0,keys:[],g:{}};
   try{C.R[e.__key].wants=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);C.R[e.__key].full=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.full(e);}catch(_){}}
  try{room.engaged=true;}catch(_){}C.mode='idle';C.k=0;C.t0=time;C.settle=true;C.reps=R;return R.length;},MAXREP);
 if(n){await waitGame(1.2);
  for(const [mode,sec] of [['idle',.9],['walk',1.7],['atk',1.5],['hit',.6],['idle',.5]])for(let k=0;k<4;k++){await p.evaluate(([m,k])=>{const C=window.__C;C.settle=true;C.mode=m;C.k=k;C.t0=time;},[mode,k]);await waitGame(mode==='walk'?.35:.2);await p.evaluate(()=>{window.__C.settle=false;});await waitGame(sec);await skip();}}
 const R=await p.evaluate(()=>{const C=window.__C;C.reps=[];return {R:C.R,err:C.err,err2:C.err2,zoom:typeof zoom==='number'?zoom:null};});
 fs.appendFileSync(OUT,JSON.stringify({i,zone:j.id,mode:j.mode,ep:j.ep,ms:Date.now()-t0,...R})+'\n');console.error(i,j.id,n,Object.keys(R.R).length,'ms',Date.now()-t0,R.err||'',R.err2||'');
 }catch(err){console.error('ERR',i,j.id,String(err).slice(0,200));fs.appendFileSync(OUT,JSON.stringify({i,zone:j.id,mode:j.mode,error:String(err).slice(0,200)})+'\n');await boot().catch(()=>{});done=1;}}
await b.close();
