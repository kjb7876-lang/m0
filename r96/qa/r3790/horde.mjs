// R3790 떼 싸움(무한생존)에서 이펙트가 몸과 화면을 덮는 정도와 맞는 순간 반응 재기. 재는 법은 cover.mjs 와 같다(같은 순간을 이펙트가 있는 채로 / 빼고).
//  node horde.mjs <영웅> <출력 폴더> [순간 수=8] · 환경값 SW_URL LIVE SIZE WARM(초) ACT(a,q,e,r 돌려 누르기) INIT PRE NOPIC. 헤드리스 소프트웨어 렌더링이다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'..','..');
const [,,HERO='hwando',OUT='/tmp/play/h',SHOTS='8']=process.argv,E=process.env,BASE=E.SW_URL||'http://127.0.0.1:4410/m0/',[W,H]=(E.SIZE||'640,400').split(',').map(Number);
const t0=Date.now(),lg=(...m)=>console.log(HERO,((Date.now()-t0)/1000).toFixed(0),...m);fs.mkdirSync(OUT,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1});
await cx.addInitScript(o=>{for(const [k,v] of Object.entries({'storyworld.r183.scene3d':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r790.npc':'{"on":false}',...o}))localStorage.setItem(k,v);},JSON.parse(E.INIT||'{}'));
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
if(E.LIVE)await p.route(u=>/\.js$|\/m0\/$|index\.html$|\/assets\//.test(u.pathname),r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/m0\//,'')),c=[path.join(ROOT,'client-source',path.basename(u)),path.join(ROOT,'runtime-text',u||'index.html'),path.join(ROOT,u)].find((f,i)=>(i!==0||!u.includes('/'))&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!c)return r.continue();const t=/\.js$/.test(c)?'text/javascript; charset=utf-8':/html$/.test(c)?'text/html; charset=utf-8':/webp$/.test(c)?'image/webp':/png$/.test(c)?'image/png':/json$/.test(c)?'application/json':'application/octet-stream';return r.fulfill({contentType:t,body:fs.readFileSync(c)});});

await p.goto(BASE,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(h=>{window.__STORYWORLD_SURVIVAL_R600__.start(h,'easy');},HERO);await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:240000,polling:200});
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown;},HERO,{timeout:60000}).catch(()=>lg('3D 몸이 안 보임'));
await p.waitForFunction(()=>{const c=document.getElementById('r1138Curtain');if(modal)closePanel(true);return !c||getComputedStyle(c).display==='none'||+getComputedStyle(c).opacity<.02;},null,{timeout:60000,polling:300}).catch(()=>{});
await p.evaluate(()=>{try{window.__STORYWORLD_PERF_R97__.setAdaptive(false);}catch(_){}try{window.__STORYWORLD_PERF7_R1043__.setStep(6);}catch(_){}
 window.requestAnimationFrame=()=>0;let clk=performance.now();const c0=clk,d0=Date.now();performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 const C=window.__STORYWORLD_PHASE1__.controller.state.three.commands,rb=C.render;
 const ART=/(?:^|\/)(?:actors?(?:-[\w-]*)?|mobs?|enemies|monsters|heroes|bosses|episode\d\w*|cult-v\d+|kair-[\w-]+)\/|r1(?:28\/gunner|30\/[a-z]+)\//;
 const isFx=c=>{if(!c?.owner||c.kind==='text')return false;const k=c.owner.kind,sp=String(c.sourcePath||'');if(['prop','exits','objective','wall','contact'].includes(k))return false;if(k==='ground'&&!/^r2130|^r1682|^r945|fx/.test(String(c.owner.id||'')))return false;if((k==='hero'||k==='enemy')&&(c.kind!=='image'||ART.test(sp)||c.spatialRole==='body'))return false;if(k==='enemy')return false;if(ART.test(sp))return false;if(k==='scene'&&!c.r1369fx)return false;return true;};
 C.render=Object.assign(function(l,...a){if(F.strip&&Array.isArray(l))l=l.filter(c=>!isFx(c));else if(F.want)F.want(l);return rb.call(this,l,...a);},rb);
 const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),Z=()=>window.__STORYWORLD_SURVIVAL_R600__;let kills=0;{const k=killEnemy;killEnemy=function(e,...a){const f=e&&!e.deadRecorded,r=k.call(this,e,...a);if(f&&e.deadRecorded)kills++;return r;};}
 const F=window.__F={L:[],strip:false,want:null,kills:()=>kills,step(n,calm){for(let i=0;i<n;i++){clk+=1000/60;if(modal){const c=document.getElementById('r600Pick0');if(c)c.click();else closePanel(true);}if(Z()?.narr?.().playing)Z().skipNarration();player.hp=maxHP();player.mp=9999;if(calm)keys.delete('attack');else keys.add('attack');tick(1/60);}cameraTick(n/60);},
  near(){F.L=room.enemies.filter(e=>e.hp>0&&!e.boss&&e.visible!==false).map(e=>[Math.hypot(e.x-player.x,e.y-player.y),e]).filter(v=>v[0]<5).sort((a,b)=>a[0]-b[0]).slice(0,12).map(v=>v[1]);return F.L.length;},
  shot(){const d=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement;const w=480,h=Math.round(480*d.height/d.width);cv.width=w;cv.height=h;g.drawImage(d,0,0,w,h);return g.getImageData(0,0,w,h);},
  probe(){let list=null;F.want=l=>{list=l.filter(isFx).map(c=>({id:String(c.owner.id||'').replace(/[\d.]{2,}/g,'#'),t:c.r1369fx?.type||'',s:String(c.sourcePath||c.kind).split('/').slice(-2).join('/'),a:c.style?.globalAlpha??1,P:c.points||(c.paths||[]).flatMap(q=>q.points||[]),k:window.__STORYWORLD_FX_ALPHA_R1369__.classify(c)||'-'}));};draw();F.want=null;const A=F.shot();F.strip=true;draw();const B=F.shot();F.strip=false;
   const w=A.width,h=A.height,s=w/innerWidth,ah=actorHeight(),D=new Float32Array(w*h);let big=0;for(let i=0;i<w*h;i++){const j=i*4;const v=Math.max(Math.abs(A.data[j]-B.data[j]),Math.abs(A.data[j+1]-B.data[j+1]),Math.abs(A.data[j+2]-B.data[j+2]))/255;D[i]=v;if(v>.15)big++;}
   const box=o=>{const q=project(o.x,o.y);let n=0,t=0;for(let y=Math.round((q.y-ah*.95)*s);y<(q.y-ah*.05)*s;y++)for(let x=Math.round((q.x-ah*.22)*s);x<(q.x+ah*.22)*s;x++){if(x<0||y<0||x>=w||y>=h)continue;n++;t+=D[y*w+x];}return n?t/n:0;};
   const by={};for(const c of list||[]){if(c.a<.02||!c.P.length)continue;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of c.P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}const k=(c.k+'|'+(c.t||c.id)+'|'+c.s),r=by[k]??=[0,0];r[0]++;r[1]+=(x1-x0)*(y1-y0)*c.a/1e4;}
   return {screen:+(big/(w*h)).toFixed(4),hero:+box(player).toFixed(3),mobs:F.L.map(o=>+box(o).toFixed(3)),n:(list||[]).filter(c=>c.a>=.02).length,by:Object.fromEntries(Object.entries(by).sort((a,b)=>b[1][1]-a[1][1]).slice(0,14).map(([k,v])=>[k,[v[0],+v[1].toFixed(1)]]))};}};
});
if(E.PRE)await p.evaluate(E.PRE);lg('들어옴');
const KEY={q:'KeyQ',w:'KeyW',e:'KeyE',r:'KeyR'},acts=(E.ACT||'a').split(',');
for(let i=0;i<(+E.WARM||20)*2;i++){await p.evaluate(i=>{__F.step(30,true);if(i%4===0)draw();},i);await p.waitForTimeout(5);}await p.waitForTimeout(500);
/* 몹이 바로 죽어 떼가 안 생기므로, 나온 몹을 영웅 둘레에 모으고 체력을 크게 해 촘촘한 떼를 만든다 */
if(!E.WILD)lg('모은 몹',await p.evaluate(()=>{const L=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss).slice(0,28);const F=window.__F,s0=F.step;F.step=n=>{for(let k=0;k<n;k++){L.forEach((e,i)=>{const a=i*2.399,r=1.3+.62*Math.sqrt(i);e.x=player.x+Math.cos(a)*r;e.y=player.y+Math.sin(a)*r;e.hp=e.maxHp=1e8;e.speed=0;e.spawnState='active';e.visible=true;});s0.call(F,1);}};return L.length;}));
for(let i=0;i<6;i++){await p.evaluate(()=>{__F.step(6);draw();});await p.waitForTimeout(150);}
const rows=[];for(let i=0;i<+SHOTS;i++){const act=acts[i%acts.length];
 if(KEY[act]){await p.evaluate(()=>{player.specialCD=0;player.blinkCD=0;if(player.storyWER)player.storyWER.ready={};player.ego=0;});await p.keyboard.down(KEY[act]);await p.evaluate(()=>__F.step(3));await p.keyboard.up(KEY[act]);}
 await p.evaluate(()=>{__F.step(14);draw();});await p.waitForTimeout(60);
 const r=await p.evaluate(pic=>{__F.step(4);__F.near();const r=__F.probe();r.near=__F.L.length;if(pic){draw();r.pic=window.__STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL('image/jpeg',.85);}return r;},!E.NOPIC);
 if(r.pic){fs.writeFileSync(path.join(OUT,`${HERO}-${String(i).padStart(2,'0')}-${act}.jpg`),Buffer.from(r.pic.split(',')[1],'base64'));delete r.pic;}rows.push({act,...r});}
const av=f=>+(rows.reduce((a,r)=>a+f(r),0)/rows.length).toFixed(3),mob=r=>r.mobs.length?r.mobs.reduce((a,b)=>a+b,0)/r.mobs.length:0;
lg(JSON.stringify({kills:await p.evaluate(()=>__F.kills()),near:av(r=>r.near),screen:av(r=>r.screen),screenMax:Math.max(...rows.map(r=>r.screen)),mob:av(mob),mobMax:+Math.max(...rows.map(mob)).toFixed(3),hero:av(r=>r.hero),n:av(r=>r.n)}));
fs.writeFileSync(path.join(OUT,HERO+'.json'),JSON.stringify({errs,rows}));if(E.POST)lg('POST',JSON.stringify(await p.evaluate(E.POST)));lg('끝',JSON.stringify(errs.slice(0,3)));await b.close();
