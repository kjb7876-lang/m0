// R2130 그리는 비용 재기: 같은 떼 장면을 끄고·켜고 번갈아 여러 번 쓸어 tick+draw 의 가운데값·느린 쪽 값을 잰다(헤드리스 소프트웨어 그래픽 — 실제 GPU 초당 장수가 아니라 앞뒤 견주기용).
//  SW_URL=http://127.0.0.1:4410/m0/ node cost.mjs [번갈아 도는 수=4]
import {chromium,URL as BASE} from '../r444/lib.mjs';const LAPS=Number(process.argv[2]||4);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),ctx=await b.newContext({viewport:{width:640,height:360},deviceScaleFactor:1});
await ctx.addInitScript(()=>localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false})));const p=await ctx.newPage();await p.goto(BASE,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
await p.evaluate(()=>{window.__STORYWORLD_SURVIVAL_R600__.start('hwando','easy');});await p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:240000,polling:200});
const r=await p.evaluate(async LAPS=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;const Z=window.__STORYWORLD_SURVIVAL_R600__,A=window.__STORYWORLD_ACTION_R2130__,pool=[];
 const clear=()=>{for(let k=0;k<9&&modal;k++){const c=document.getElementById('r600Pick0');if(c)c.click();else closePanel(true);}if(Z.narr?.().playing)Z.skipNarration();player.hp=maxHP();};
 for(let i=0;i<900&&pool.length<30;i++){clear();tick(1/30);for(const e of room.enemies)if(!e.boss&&!e.midboss&&!pool.includes(e))pool.push(e);if(i%30===0)await new Promise(q=>setTimeout(q,1));}
 const out={off:[],on:[],fx:{off:[],on:[]}};let warm=true;
 for(let lap=0;lap<LAPS*2+2;lap++){const on=lap%2===1;A.set(on);warm=lap<2;settings.lowFx=false;effects.length=0;projectiles.length=0;keys.clear();
  room.enemies=pool.slice(0,28).map((e,i)=>Object.assign(e,{x:player.x+Math.cos(i*2.4)*(1.4+i*.07),y:player.y+Math.sin(i*2.4)*(1.4+i*.07),hp:1,maxHp:100,spawnState:'active',visible:true,deadRecorded:false,deathBurnEmittedRC144:false,attack:null,cd:9,speed:0}));
  for(let i=0;i<34;i++){clear();if(i===4)for(const e of [...room.enemies])hitEnemy(e,50);const t=performance.now();tick(1/60);cameraTick(1/60);draw();const ms=performance.now()-t;if(!warm&&i>=4){out[on?'on':'off'].push(ms);out.fx[on?'on':'off'].push(effects.length);}if(i%6===5)await new Promise(q=>setTimeout(q,1));}}
 A.set(true);const st=a=>{a=[...a].sort((x,y)=>x-y);return{mid:+a[a.length>>1].toFixed(2),p90:+a[Math.floor(a.length*.9)].toFixed(2),avg:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2),n:a.length};};
 return{pool:pool.length,off:st(out.off),on:st(out.on),fxOff:st(out.fx.off),fxOn:st(out.fx.on),err:A.inspect().stats.errors};},LAPS);
console.log(JSON.stringify(r));await b.close();
