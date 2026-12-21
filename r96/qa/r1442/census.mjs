// R1442 사몽 에피소드·역행 2D 몹 그림 전수(헤드리스, 그래픽 검증 아님). 실행: OUT=c.jsonl [FROM=0 STEP=3 ZONES=a,b] SW_URL=http://127.0.0.1:4410/m0/ node r96/qa/r1442/census.mjs — 몹마다 실제 그린 몸 그림 경로·썸네일(th)을 jsonl 로. [R1522: ZRE=정규식 으로 장(ep) 거르기, 예 ZRE="^(R[A-G]|M)$"]
// R1442 사몽 에피소드·역행 전수(헤드리스): 구역마다 몹이 자연스럽게 쫓고 때리게 두고 실제 그린 몸 그림(가장 큰 enemy image 명령)을 이름별로 적는다.
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'c.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,STEP=+process.env.STEP||1,URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/';
const b=await chromium.launch();let p,ctx;
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
 await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
 await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
 await p.evaluate(()=>{window.__C={seen:{}};
  const PEND=new WeakMap();const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;const prev=e&&PEND.get(e);const r=bd.call(this,e,...a);try{if(C&&e)PEND.set(e,{a:C,l:C.slice(n0)});if(prev&&e&&e.hp>0){let best=null,ba=0;
   /* 바깥 post 가 나중에 뺀 명령은 빼고 */for(const q of prev.l)if(q&&prev.a.includes(q)&&q.kind==='image'&&q.points&&q.owner?.kind==='enemy'){const P=q.points;const ar=Math.abs((P[1][0]-P[0][0])*(P[3][1]-P[0][1])-(P[1][1]-P[0][1])*(P[3][0]-P[0][0]));if(ar>ba){ba=ar;best=q;}}
   const k=e.name+'|'+e.nativeId+'|'+String(e.id).split(':')[0];const o=__C.seen[k]||(__C.seen[k]={name:e.name,nid:e.nativeId,id:e.id,boss:!!e.boss,mid:!!e.midboss,wants:false,n:0,none:0,src:{},rect:{},alpha:{}});
   o.n++;try{o.wants=o.wants||!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}
   if(!__C.keys&&best)__C.keys=Object.keys(best).join(',')+' owner:'+Object.keys(best.owner||{}).join(',');
   if(best){const s=String(best.sourcePath||best.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'');o.src[s]=(o.src[s]||0)+1;
     if(!o.rect[s]){const R=best.sourceRect||best.source||best.crop||(best.sx!=null?[best.sx,best.sy,best.sw,best.sh]:null);o.rect[s]=R?JSON.parse(JSON.stringify(R)):null;}
     const tk=/^r409:outline:enemy:u:/.test(s)?s.replace(/^r409:outline:enemy:u:https?:\/\/[^/]+\/(m0\/)?/,'').replace(/:\d+,\d+,\d+,\d+:.*$/,''):s.replace(/:\d+,\d+,\d+,\d+.*$/,'');o.th=o.th||{};
     if(!o.th[tk]&&Object.keys(o.th).length<8){try{const R=best.sourceRect||[0,0,best.image.width,best.image.height];const sc=Math.min(1,128/Math.max(R[2],R[3]));const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(R[2]*sc));cv.height=Math.max(1,Math.round(R[3]*sc));const g=cv.getContext('2d');g.drawImage(best.image,R[0],R[1],R[2],R[3],0,0,cv.width,cv.height);o.th[tk]=cv.toDataURL('image/webp',.8);}catch(err){o.th[tk]='ERR '+String(err).slice(0,80);}}
     const al=best.alpha??best.opacity;if(al!=null){const b2=Math.round(al*10)/10;o.alpha[b2]=(o.alpha[b2]||0)+1;}}
   else o.none++;}}catch(err){__C.err=String(err);}return r;};});}
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const waitGame=s=>p.evaluate(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>12000)?r():setTimeout(f,40);f();}),s);
await boot();
const jobs=await p.evaluate(()=>{const J=[];const CH=window.__STORYWORLD_SAMONG_ZONES_R115__.chapters;for(const [k,l] of Object.entries(CH))for(const z of l)J.push({ep:k,id:z.id,title:z.title,mobName:z.mobName||null});return J;});
if(process.env.ZRE){const R=new RegExp(process.env.ZRE);jobs.splice(0,jobs.length,...jobs.filter(j=>R.test(j.ep)));}
if(process.env.ZONES){const Zs=process.env.ZONES.split(',');jobs.splice(0,jobs.length,...jobs.filter(j=>Zs.includes(j.id)));}
if(process.env.JOBS)fs.writeFileSync(process.env.JOBS,JSON.stringify(jobs));
console.error('jobs',jobs.length);
for(let i=FROM;i<Math.min(TO,jobs.length);i+=STEP){const j=jobs[i];const t0=Date.now();
 try{
 await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},j.id);
 await p.waitForFunction(()=>!loading,null,{timeout:150000});await skip();await waitGame(.3);await skip();
 await p.evaluate(()=>{__C.seen={};player.invincible=1e9;});
 for(let w=0;w<10;w++){const n=await p.evaluate(()=>(room.enemies||[]).filter(e=>e.hp>0).length);if(n)break;await waitGame(3);await skip();}
 let total=0;for(let k=0;k<7;k++){const left=await p.evaluate(()=>{player.invincible=1e9;const L=(room.enemies||[]).filter(e=>e.hp>0&&!e.__c1442);(room.enemies||[]).forEach(e=>{if(e.__c1442&&!e.__done){e.__done=1;e.hp=0;}});const B=L.slice(0,9);B.forEach((e,n)=>{e.__c1442=true;if(e.spawnState==='hidden')e.spawnState='active';const a=n/9*6.283;e.x=player.x+Math.cos(a)*3;e.y=player.y+Math.sin(a)*2;});return L.length-B.length;});
  await waitGame(1.6);await skip();if(left<=0&&k>=2)break;}
 const r=await p.evaluate(()=>({room:room?.id,seen:__C.seen,keys:__C.keys,err:__C.err||null}));
 fs.appendFileSync(OUT,JSON.stringify({...j,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,j.id,Object.keys(r.seen).length,Date.now()-t0);
 }catch(e){console.error(i,j.id,'FAIL',String(e).slice(0,200));fs.appendFileSync(OUT,JSON.stringify({...j,fail:String(e).slice(0,200)})+'\n');await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
