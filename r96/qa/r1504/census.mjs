// R1438 무한생존 그림 전수(헤드리스, 그래픽 검증 아님): 단계마다 ① 자연 물결 ② 명단(roster) 몹·중간보스·보스를 모두 직접 내어
//  영웅 둘레에서 자연스럽게 쫓게 두고, 실제 렌더러(three.render) 가 받은 frame.commands 의 그림 명령을 전부 적는다.
//  실행: OUT=x.jsonl [FROM= TO=] SW_URL=… node census.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const OUT=process.env.OUT||'cen.jsonl',FROM=+process.env.FROM||0,TO=+process.env.TO||1e9,URL=process.env.SW_URL||'http://127.0.0.1:4412/m0/',HERO=process.env.HERO||'hwando';
const b=await chromium.launch();let p,ctx;const A=(f,a)=>p.evaluate(f,a);
async function boot(){if(ctx)await ctx.close().catch(()=>{});ctx=await b.newContext({viewport:{width:640,height:360}});
 await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r790.npc','{"on":false}');localStorage.setItem('storyworld.r183.scene3d','{"on":false}');});
 p=await ctx.newPage();p.on('pageerror',e=>{p.__errs=(p.__errs||[]);p.__errs.push(String(e).slice(0,200));});
 await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
 await A(async h=>{await window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal');},HERO);await p.waitForFunction(()=>!loading,null,{timeout:150000});
 await A(()=>{window.__K={rows:{},en:{},dead:{},err:null,frames:0};
  const NEWD=/assets\/(r1377|r139[0-9]|r1392m|r1410|r1411|r1412|r1414|r1425|r1426|r1427|r1428|r1452|r1454|r1464|r1466|r1480|rc135|rc140)\//;
  const T=window.__STORYWORLD_PHASE1__.controller.state.three;const base=T.render;
  T.render=function(frame){try{if(window.__K.on){__K.frames++;const byId=new Map((room.enemies||[]).map(e=>[e.id,e]));
   for(const q of frame.commands||[]){if(!q)continue;const ow=q.owner||{};const kind=ow.kind||'-';
    if(q.kind==='stroke'||q.kind==='fill'){const st=q.style||{};const col=String(st.strokeStyle||st.fillStyle||st.color||'');if((kind==='enemy'||kind==='hero')&&/^(#f00|#ff0000|red|rgba?\(2[0-5][0-9],\s*0,\s*0)/i.test(col)){const k='RED|'+kind+'|'+ow.id;__K.rows[k]=(__K.rows[k]||0)+1;}continue;}
    if(q.kind!=='image')continue;if(kind==='ground'||kind==='scene'&&!/r1430|r1177|portal|nest/.test(String(q.sourcePath)))continue;
    const s=String(q.sourcePath||q.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];
    const im=q.image;const iw=im?(im.naturalWidth||im.width||0):-1,ih=im?(im.naturalHeight||im.height||0):-1;
    const R=q.sourceRect;let oob=0;if(R&&iw>0){const [x,y,w,h]=Array.isArray(R)?R:[R.x,R.y,R.width??R.w,R.height??R.h];if(x<-.5||y<-.5||x+w>iw+.5||y+h>ih+.5||w<=0||h<=0)oob=1;}
    const P=q.points;let flip=0,hpx=0;if(P&&P.length>=4){flip=(P[1][0]<P[0][0])?1:0;hpx=Math.round(Math.abs(P[3][1]-P[0][1]));}let off=false;if(P&&P.length>=4){const xs=P.map(a=>a[0]),ys=P.map(a=>a[1]);off=Math.max(...xs)<0||Math.min(...xs)>W||Math.max(...ys)<0||Math.min(...ys)>H;}if(off&&(kind==='enemy'||kind==='hero')){__K.off=(__K.off||0)+1;continue;}
    let lab=ow.id||'?';const e=kind==="enemy"?byId.get(String(ow.id).replace(/^enemy:/,"")):null;
    if(e){lab=e.name+'|'+(e.nativeId||'');const o=__K.en[lab]||(__K.en[lab]={boss:!!e.boss,mid:!!e.midboss,wants:false,n:0,newN:0,src:{},atkFace:[0,0],h:[1e9,0]});
     o.n++;if(e.__r1438t0==null)e.__r1438t0=time;const age=time-e.__r1438t0;if(!NEWD.test(s)){o.old=o.old||{};const b=age<.5?'<0.5':age<2?'<2':'>=2';const kk=b+' d'+Math.round(Math.hypot(e.x-player.x,e.y-player.y))+' hp'+(e.hp>0?'+':'0')+' '+(e.hitTimer>0?'hit':e.attack?'atk':e.hp<=0?'dead':Math.hypot(e.vx||0,e.vy||0)>.05?'mv':'st')+' '+s;o.old[kk]=(o.old[kk]||0)+1;}try{o.wants=o.wants||!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants(e);}catch(_){}if(NEWD.test(s))o.newN++;o.src[s]=(o.src[s]||0)+1;
     if(hpx){o.h[0]=Math.min(o.h[0],hpx);o.h[1]=Math.max(o.h[1],hpx);}
     if(e.hp>0&&(e.attack||e.rangedWindup>0)){/* 공격 중: 그려진 좌우와 영웅 쪽 — 같은 몸 칸끼리 비교는 보고 단계에서 */const toR=player.x>e.x?1:0;o.atkFace[(flip^toR)]++;}}
    else if(kind==="enemy"){lab="gone:"+String(ow.id).slice(0,40);if(!__K.ownS)__K.ownS=JSON.stringify(ow).slice(0,400)+" ids:"+(room.enemies||[]).slice(0,3).map(e=>e.id).join(",");}
    if(ow.pxf)lab='pxf:'+ow.pxfSide+':'+ow.pxfStage+':'+ow.pxfKey;const k=[kind,kind==='hero'||kind==='enemy'||ow.pxf?lab:'',s].join('|');const r=__K.rows[k]||(__K.rows[k]={n:0,blank:0,oob:0,flip:0});r.n++;if(iw===0)r.blank++;if(oob)r.oob++;if(flip)r.flip++;}
  }}catch(err){__K.err=String(err).slice(0,300);}return base.apply(this,arguments);};
  const sp=spawnBurnDeath3;const ws=function(e,...a){try{if(window.__K.on&&e&&!__K.dead[e.id]){let nl=null;try{nl=window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null;}catch(_){}let w=false;try{w=!!window.__STORYWORLD_MOB_DIR_ART_R1377__.wants({...e,hp:1});}catch(_){}
    __K.dead[e.id]={name:e.name,boss:!!e.boss,wants:w,dist:+Math.hypot(e.x-player.x,e.y-player.y).toFixed(1),alive:nl?nl.path:null,src:{}};}}catch(_){}return sp.apply(this,[e,...a]);};
  for(const k of Object.keys(sp))try{ws[k]=sp[k];}catch(_){}spawnBurnDeath3=ws;
  const bd=drawBurnDeath3;const wd=function(fx,...a){const C=ctx&&ctx.commands,n0=C?C.length:0;try{return bd.apply(this,[fx,...a]);}finally{try{const o=window.__K.on&&fx&&__K.dead[fx.sourceId];if(o&&C)for(let i=n0;i<C.length;i++){const q=C[i];if(!q||q.kind!=='image')continue;const s=String(q.sourcePath||q.image?.src||'?').replace(/^https?:\/\/[^/]+\/(m0\/)?/,'').split('?')[0];if(/^assets\/(vfx|r190|r411|r438|rc144|r1054|r777|r1059)\//.test(s))continue;o.src[s]=(o.src[s]||0)+1;}}catch(_){}}};
  for(const k of Object.keys(bd))try{wd[k]=bd[k];}catch(_){}wd.__r462=true;drawBurnDeath3=wd;});}
const waitGame=s=>A(s=>new Promise(r=>{const t0=time,w0=Date.now();const f=()=>(time>t0+s||Date.now()-w0>12000)?r():setTimeout(f,40);f();}),s);
const calm=()=>A(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}try{const b=document.getElementById('r600Pick0');if(b&&modal)b.click();}catch(_){}try{player.hp=maxHP();player.invincible=1e9;Z.qaCoreHp&&Z.qaCoreHp(1e9);}catch(_){}});
await boot();
const stages=await A(()=>window.__STORYWORLD_SURVIVAL_R600__.stageIds());console.error('stages',stages.length);
for(let i=FROM;i<Math.min(TO,stages.length);i++){const t0=Date.now();
 try{await A(async i=>{window.__K.on=false;await window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},i);await p.waitForFunction(()=>!loading,null,{timeout:150000});await calm();
  await A(()=>{Object.assign(__K,{rows:{},en:{},dead:{},err:null,frames:0,off:0,on:true});});
  await waitGame(2.5);await calm();
  /* 명단 몹 모두 직접 내기(spawnAt 와 같은 actor3 길) */
  const made=await A(()=>{const x=room.survivalR600,R=x?.roster;if(!R)return 'noRoster';const def=regionById[room.id];const L=[...(R.normal||[]).map(s=>[s,0,0]),...(R.mid?[[R.mid,1,1]]:[]),...(R.boss?[[R.boss,1,0]]:[])];let n=0;
   L.forEach(([src,major,mid],k)=>{try{const a=k/Math.max(1,L.length)*6.283,X=player.x+Math.cos(a)*3.2,Y=player.y+Math.sin(a)*2.2;const e=actor3(src.profile,'r1438:'+room.id+':'+k,X,Y,!!(major&&!mid),'STORY',def,!!mid);if(!e)return;if(!e.nativeId)e.nativeId=src.nativeId;
     e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'');e.r61PreserveHealth=true;e.spawnState='active';e.survivalR600=true;e.maxHp=e.hp=1e7;e.__r1438=1;if(major&&!mid)e.r600Boss=true;room.enemies.push(e);n++;}catch(err){__K.err=String(err).slice(0,200);}});return n;});
  for(let k=0;k<4;k++){await calm();await A(()=>{const L=(room.enemies||[]).filter(e=>e.hp>0);L.forEach((e,n)=>{if(Math.hypot(e.x-player.x,e.y-player.y)>5){const a=n/Math.max(1,L.length)*6.283;e.x=player.x+Math.cos(a)*3;e.y=player.y+Math.sin(a)*2;}});});await waitGame(1.6);}
  /* 죽음: 화면 안 몹 처치 */
  await A(()=>{for(const e of (room.enemies||[]))if(e.hp>0&&Math.hypot(e.x-player.x,e.y-player.y)<6){try{e.invulnerable=0;e.hp=1;hitEnemy(e,1e8,{type:'test'});}catch(_){}if(e.hp>0){try{e.hp=0;spawnBurnDeath3(e);}catch(_){}}}});
  await waitGame(1.6);
  const r=await A(()=>{__K.on=false;return {off:__K.off||0,ownS:__K.ownS,room:room?.id,frames:__K.frames,rows:__K.rows,en:__K.en,dead:__K.dead,err:__K.err};});
  fs.appendFileSync(OUT,JSON.stringify({i,stage:stages[i],made,...r,ms:Date.now()-t0,errs:(p.__errs||[]).splice(0)})+'\n');console.error(i,stages[i],r.room,'made',made,'en',Object.keys(r.en).length,'frames',r.frames,Date.now()-t0);
 }catch(e){console.error(i,'FAIL',String(e).slice(0,200));await boot().catch(x=>console.error('reboot fail',x));}
}
await b.close();
