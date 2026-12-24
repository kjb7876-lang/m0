// film the real game with a stepped clock. node film.mjs new|old outdir "W,H" zoom scenario.json [every]
import {chromium,go,skip,URL as BASE} from '/home/user/m0/r96/qa/r444/lib.mjs';import fs from 'node:fs';
const DPR=+(process.env.DPR||2);
async function boot(b,{init=null,vp}={}){const ctx=await b.newContext({viewport:vp,deviceScaleFactor:DPR});
 await ctx.addInitScript(([init])=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));if(init)for(const [k,v] of Object.entries(init))localStorage.setItem(k,v);},[init]);
 const p=await ctx.newPage();await p.goto(BASE);await p.locator('#campaignNew54').click({timeout:100000,force:true});await p.locator('#slotConfirmR73').click({force:true});
 await p.waitForFunction(()=>started&&!loading,null,{timeout:100000});await skip(p);await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip(p);return {ctx,p};}
const [,,mode,out,size,zm,scf,every='2',hero='slayer',region='dist00']=process.argv,[W,H]=size.split(',').map(Number);fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const S=JSON.parse(fs.readFileSync(scf,'utf8')),t0=Date.now(),lg=m=>console.log(((Date.now()-t0)/1000).toFixed(1),m);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const init={'storyworld.r663.skillgrowth':'{"on":false}','storyworld.r1275.unlock':'0'};if(mode==='old')init['storyworld.r1600.heroes']='off';
const {p}=await boot(b,{vp:{width:W,height:H},init});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await go(p,region);lg('booted');
await p.evaluate(async h=>{player.hp=player.maxHp=99999;player.mp=player.maxMp=9999;window.__STORYWORLD_HWANDO3D_R1302__.set(true);try{await ensureImages(heroPaths(h));}catch(_){}player.hero=h;player.direction='right';},hero);
await p.waitForFunction(h=>{if(modal)closePanel(true);const i=window.__STORYWORLD_HWANDO3D_R1302__.inspect();return i.hero===h&&i.shown;},hero,{timeout:60000});await p.waitForTimeout(1200);lg('shown '+await p.evaluate(()=>[devicePixelRatio,typeof dpr!=='undefined'?dpr:0,innerWidth,innerHeight].join()));
await p.evaluate(({zm,start})=>{const raf0=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;let clk=performance.now();const d0=Date.now();const c0=clk;performance.now=()=>clk;Date.now=()=>d0+clk-c0;
 if(start){player.x=start[0];player.y=start[1];cam.x=start[0];cam.y=start[1];}
 const e=window.__e=room.enemies.find(x=>x.hp>0&&!x.boss&&!x.midboss);for(const o of room.enemies){o.speed=0;o.damage=0;o.attack=null;if(o!==e){o.x+=9999;}}e.x+=9999;e.home=null;
 const c=document.querySelector('canvas');const R=window.__STORYWORLD_PHASE1__.controller.state.three;
 window.__F={holdA:false,face:null,ox:player.x,oy:player.y,step(n){for(let i=0;i<n;i++){clk+=1000/60;if(modal)closePanel(true);for(const o of room.enemies){o.speed=0;o.attack=null;if(o!==e&&o.x<5000)o.x+=9999;}player.mp=player.maxMp;if(e.hp<e.maxHp*.5)e.hp=e.maxHp=1e8;e.damage=0;player.hp=player.maxHp;auto=false;guide=false;
   if(this.holdA&&player.attackCD<=0&&!player.moving)basicAttack(true);zoom=zm;tick(1/60);if(start){cam.x+=(player.x-cam.x)*.2;cam.y+=(player.y-cam.y)*.2;}}zoom=zm;},
  shot(cw,ch,dy){draw();const cv=R.renderer.domElement,g=R.scene.children.find(o=>/^r1305-.*-3d-shared$/.test(o.name)&&o.visible);const v=new R.T.Vector3();g.getWorldPosition(v);v.project(R.camera);const k=cv.width/innerWidth,x=(v.x+1)/2*cv.width,y=(1-v.y)/2*cv.height;
   const o=this.o??=document.createElement('canvas');o.width=cw;o.height=ch;const q=o.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,cw,ch);if(this.cx===undefined||!this.lock){this.cx=x;this.cy=y;}q.drawImage(cv,Math.round(this.cx-cw/2),Math.round(this.cy-ch*dy),cw,ch,0,0,cw,ch);return o.toDataURL('image/jpeg',.92);}};
 },{zm:+zm,start:S.start||null});
const act=a=>p.evaluate(a=>{const F=window.__F,e=window.__e;switch(a[0]){
 case 'run':route=[{x:player.x+a[1],y:player.y+a[2]}];break;case 'stop':route=[];player.moving=false;break;
 case 'foe':e.x=player.x+a[1];e.y=player.y+a[2];e.hp=e.maxHp=1e8;e.visible=a[3]!==false;target=e.id;break;case 'nofoe':e.x=9999;break;
 case 'hold':F.holdA=!!a[1];break;case 'face':player.direction=a[1];break;
 case 'q':player.specialCD=0;special();break;case 'w':case 'e':case 'r':(player.storyWER??={ready:{},buffs:{}}).ready[player.hero+':'+a[0]]=0;return window.__STORYWORLD_WER__.cast(a[0],true)||window.__STORYWORLD_WER__.cast(a[0],false);
 case 'blink':player.blinkCD=0;blink();break;case 'hurt':player.hurtAnim=.34;break;case 'guard':player.guard=!!a[1];break;case 'lock':F.lock=!!a[1];break;}return null;},a);
if(S.pre)await p.evaluate(n=>__F.step(n),Math.round(S.pre*60));let i=0,n=0;const dt=+every,T=Math.round(S.T*60),ev=S.ev.slice().sort((x,y)=>x[0]-y[0]);let f=0;const st=[];
while(f<T){while(i<ev.length&&ev[i][0]*60<=f+1e-6){const r=await act(ev[i][1]);if(r!==null)console.log('cast',ev[i],r);i++;}const d=await p.evaluate(([dt,c])=>{__F.step(dt);return [__F.shot(c[0],c[1],c[2]),(()=>{const a=window.__STORYWORLD_HERO_R1600__?.inspect?.().actor;return a?a.kind+':'+a.clip+':'+a.stroke:'';})()];},[dt,S.crop]);fs.writeFileSync(`${out}/${String(n).padStart(4,'0')}.jpg`,Buffer.from(d[0].split(',')[1],'base64'));st.push(d[1]);n++;f+=dt;if(n%60===0)lg(n+' frames');}
fs.writeFileSync(out+'/states.json',JSON.stringify(st));lg('done '+n+' frames, errors '+JSON.stringify(errs)+' '+JSON.stringify(await p.evaluate(()=>{const i=window.__STORYWORLD_HERO_R1600__.inspect();return [i.on,i.errors,i.lastError,i.events,i.frames];})));await b.close();
