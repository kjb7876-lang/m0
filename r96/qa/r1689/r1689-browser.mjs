// R1689 브라우저 검사(CI 밖): 실제 화면 픽셀로, 영웅 뒤에 선 몹이 영웅 몸을 덮지 않는지 잰다. 같은 장면을 끄고(예전) 켜서(고침) 견준다.
//  보이는 영웅 픽셀 = 같은 장면에서 영웅의 3D 몸만 감췄을 때와 달라지는 픽셀. 보임 = (몹이 있을 때의 수) ÷ (몹이 없을 때의 수). 영웅의 숨쉬기·테 빛이 달라져도 흔들리지 않는다.
//  SW_URL=http://127.0.0.1:4396/ OUT=/tmp/shots node r96/qa/r1689/r1689-browser.mjs [dist00,cult05,...]
import {createRequire} from 'node:module';import fs from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const BASE=process.env.SW_URL||'http://127.0.0.1:4396/',OUT=process.env.OUT||'';if(OUT)fs.mkdirSync(OUT,{recursive:true});
const ZONES=(process.argv[2]||'dist00,cult05,dist03').split(',');
let n=0,bad=0;const ok=(name,p,d)=>{n++;if(!p)bad++;console.log((p?'PASS ':'FAIL ')+name+(d===undefined?'':' :: '+JSON.stringify(d).slice(0,400)));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),cx=await b.newContext({viewport:{width:640,height:430},deviceScaleFactor:1});
await cx.addInitScript(()=>{for(const [k,v] of [['storyworld.r790.npc','{"on":false}'],['storyworld.r183.scene3d','{"on":false}'],['storyworld.r1396.mob3d','off']])localStorage.setItem(k,v);});
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,240)));
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.activate('777'));await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
await p.evaluate(()=>{window.__F=0;const t=tick;tick=function(dt,...a){if(window.__F)return;return t.call(this,dt,...a);};window.__raf=k=>new Promise(r=>{const f=()=>k--?requestAnimationFrame(f):r();f();});hitEnemy=()=>false;
 // 3D 몸만 감춘다(player.visible 을 끄면 몹의 옅어짐까지 달라져 견줄 수 없다)
 window.__hide=v=>{const g=window.__STORYWORLD_PHASE1__.controller.state.three.scene.children.find(o=>/^r1305-.*-3d-shared$/.test(o.name||''));if(!g)throw Error('no 3D hero');for(const c of g.children)if(/-3d-model$/.test(c.name||''))c.visible=!v;return __raf(4);};
 window.__px=async u=>{const im=await createImageBitmap(await (await fetch(u)).blob()),c=new OffscreenCanvas(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,im.width,im.height);};
 window.__pose=async(dx,dy,on)=>{const e=window.__e;window.__STORYWORLD_MOB_DEPTH_R1689__?.set(on);if(dx===null){e.x=1;e.y=1;}else{e.x=player.x+dx;e.y=player.y+dy;}e.attack=null;player.ego=0;player.invincible=0;await __raf(5);};});
const snap=async name=>{const u=await p.screenshot({type:'png'});if(OUT&&name)fs.writeFileSync(`${OUT}/${name}.png`,u);return 'data:image/png;base64,'+u.toString('base64');};
const seen=(a,b)=>p.evaluate(async U=>{const [A,N]=await Promise.all(U.map(__px)),q=project(player.x,player.y),h=actorHeight(),r=document.querySelector('canvas').getBoundingClientRect();let k=0;
 for(let y=Math.max(0,Math.round(r.top+q.y-h*1.05));y<Math.min(A.height,r.top+q.y-2);y++)for(let x=Math.round(r.left+q.x-h*.4);x<r.left+q.x+h*.4;x++){const i=(y*A.width+x)*4;if(Math.abs(A.data[i]-N.data[i])+Math.abs(A.data[i+1]-N.data[i+1])+Math.abs(A.data[i+2]-N.data[i+2])>=50)k++;}return k;},[a,b]);
const pair=async name=>{const a=await snap(name);await p.evaluate(()=>__hide(true));const c=await snap();await p.evaluate(()=>__hide(false));return seen(a,c);};
for(const z of ZONES){await p.evaluate(z=>{window.__F=0;enterRegion(z,null,{layer:'STORY',restore:true});},z);await p.waitForFunction(z=>!loading&&room?.id===z,z,{timeout:150000});await skip();
 await p.evaluate(()=>{for(let i=0;i<30;i++){for(let k=0;k<160&&storyScene;k++)advanceScene();if(modal)closePanel(true);tick(1/30);}window.__F=1;
  // 둘레 두 칸이 비고 조형물이 겹치지 않는 자리
  const free=(x,y)=>{for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)if(blocked(x+a,y+c,.3,room))return false;return !(room.props||[]).some(q=>Math.hypot(q.x-x,q.y-y)<2.6);};let at=null;for(let r=0;r<34&&!at;r+=.7)for(let k=0;k<20;k++){const x=player.x+Math.cos(k*.314)*r,y=player.y+Math.sin(k*.314)*r;if(free(x,y)){at=[x,y];break;}}
  if(at){player.x=at[0];player.y=at[1];player.nav=[];}for(let i=0;i<90;i++)cameraTick(1/15);
  window.__e=room.enemies.filter(q=>q.hp>0&&!q.boss&&!q.midboss).sort((a,b)=>(b.spriteRect?.height||0)-(a.spriteRect?.height||0))[0];for(const q of room.enemies)if(q!==__e){q.x=1;q.y=1;}__e.spawnState='active';__e.visible=true;});
 await p.waitForTimeout(6000);
 await p.evaluate(()=>__pose(null,null,true));const full=await pair(z+'-빈 자리');ok(`${z}: (준비) 영웅이 화면에 있다`,full>300,full);
 const at=async(dx,dy,on,name)=>{await p.evaluate(([a,b,c])=>__pose(a,b,c),[dx,dy,on]);return +(await pair(`${z}-${name}`)/full).toFixed(2);};
 for(const [k,dx,dy] of [['바로 뒤',-.42,-.36],['조금 뒤',-.24,-.02],['뒤 멀리',-.8,-.7]]){const off=await at(dx,dy,false,k+'-전'),on=await at(dx,dy,true,k+'-후');
  ok(`${z}: ${k}에 선 몹이 영웅을 덮지 않는다`,on>=.85,{'예전 보임':off,'고친 뒤 보임':on});if(k==='바로 뒤')ok(`${z}: (대조) 끄면 예전처럼 덮는다`,off<=.7,off);}
 const f0=await at(.36,.4,false,'앞-전'),f1=await at(.36,.4,true,'앞-후');ok(`${z}: 앞에 선 몹은 예전 그대로다`,Math.abs(f0-f1)<.1,{off:f0,on:f1});}
const st=await p.evaluate(()=>window.__STORYWORLD_MOB_DEPTH_R1689__?.inspect()||null);ok('안에서 난 오류 0',st?.stats.errors===0,st);ok('페이지 오류 0',!errs.length,errs.slice(0,3));
await b.close();console.log(`R1689 browser: ${n-bad}/${n}`);process.exit(bad?1:0);
