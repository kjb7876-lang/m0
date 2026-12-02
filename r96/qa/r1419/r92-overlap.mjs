// R1419: 새 2D 보스가 죽은 뒤 첫 프레임~잔광까지 R92 옛 소멸 몸(assets/r92/boss/)과 R462 새 그림 몸이 같은 프레임에 겹치는지(그래픽 검증 아님). SW_URL ZONE NAME.
// drawBurnDeath3(R462 경로)·drawHero(R92 drawPlays 경로) 두 길을 함께 기록한다 — drawBurnDeath3 만 보면 R92 몸을 못 잡는다(묶음57 검수 ①).
import {open} from './common.mjs';const {b,p,A,skip,waitGame,ok}=await open(process.env.SW_URL,process.env.ZONE,process.env.NAME);if(!ok){console.log('no target');process.exit(1);}
await A(()=>{window.__F=new Map();const NEW=/assets\/r(1377|1390|1391|1392|1394|1395)\//,R92=/assets\/r92\/boss\//;
 const rec=(C,n0)=>{const f=__F.get(time)||{n:0,r92:0,old:0,ex:[]};for(let i=n0;i<C.length;i++){const q=C[i];if(!q||q.kind!=='image')continue;const s=String(q.sourcePath||q.image?.src||'');if(NEW.test(s))f.n++;if(R92.test(s))f.r92++;else if(!NEW.test(s)&&/assets\/r(104|1147|1337|380|92)\/|boss/.test(s)&&!/fx|vfx|ash|smoke|ember|flame|lights|hero/.test(s)){f.old++;if(f.ex.length<2)f.ex.push(s.slice(-50));}}__F.set(time,f);};
 const wrap=name=>{const o=window[name];const w=function(...a){const C=ctx.commands,n0=C.length;try{return o.apply(this,a);}finally{if(window.__dead)rec(ctx.commands===C?C:ctx.commands,ctx.commands===C?n0:0);}};for(const k of Object.keys(o))try{w[k]=o[k];}catch(_){}window[name]=w;};
 wrap('drawBurnDeath3');wrap('drawHero');});
await waitGame(2.5);await skip();
await A(()=>{const e=__T;window.__dead=true;try{e.invulnerable=0;hitEnemy(e,(e.maxHp||1)*50+1e5,{type:'test'});}catch(_){}if(e.hp>0){e.hp=0;killEnemy(e);}});
for(let i=0;i<14;i++){await skip();await waitGame(.2);}
const r=await A(()=>{const F=[...__F.values()];return {frames:F.length,newFrames:F.filter(f=>f.n).length,r92Frames:F.filter(f=>f.r92).length,both:F.filter(f=>f.n&&f.r92).length,oldBodyFrames:F.filter(f=>f.old).length,oldEx:[...new Set(F.flatMap(f=>f.ex))].slice(0,4),r92:window.__STORYWORLD_VISUAL_R92_BOSS__?.inspect().stats};});
console.log(JSON.stringify({name:process.env.NAME,zone:process.env.ZONE,...r}));await b.close();
