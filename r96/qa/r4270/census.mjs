// R4270 브라우저 전수: node census.mjs 결과.json 지역,지역 semi|mix|kite|tap|stand 초 영웅 → node census-read.cjs 결과.json (SW_URL 로 다른 판을 잴 수 있다)
import fs from 'fs';import {chromium,boot,skip,go} from '../r444/lib.mjs';
const [,,OUT,ZONES='dist04',WAYS='semi',SEC='12',HERO='hwando']=process.argv,T0=Date.now(),lap=(...m)=>console.log(((Date.now()-T0)/1000).toFixed(0),...m);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':'on','storyworld.r790.npc':'{"on":false}','storyworld.r330.disaster':'0','storyworld.r369.poison':JSON.stringify({on:false,seen:true}),...JSON.parse(process.env.LS||'{}')},vp:{width:640,height:360}});lap('boot');
await p.evaluate(fs.readFileSync(new URL('./census-inpage.js',import.meta.url),'utf8'));
if(HERO!=='hwando'){lap('hero',await p.evaluate(h=>{window.__STORYWORLD_CHEAT777__;player.hero=h;player.attackCD=0;return player.hero;},HERO));}
const res=[];
for(const z of ZONES.split(','))for(const w of WAYS.split(',')){try{
 await p.evaluate(()=>FC.free());await p.evaluate(()=>{room.engaged=false;});await go(p,z);await p.waitForTimeout(500);await skip(p);
 const info=await p.evaluate(()=>{room.difficultyR63='hell';let best=null;const L=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss&&!e.r170Tower);let bn=-1;for(const e of L){const n=L.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<4).length;if(n>bn){bn=n;best=e;}}if(best){player.x=best.x-1.2;player.y=best.y-1.2;if(blocked(player.x,player.y,.3)){player.x=best.x;player.y=best.y;}player.nav=[];}return {z:zone,n:L.length,bn,names:[...new Set(L.map(e=>e.name))].slice(0,8),hero:player.hero,lv:player.level};});
 lap(z,w,JSON.stringify(info));
 await p.waitForFunction(()=>window.__STORYWORLD_HWANDO3D_R1302__.inspect().shown,null,{timeout:60000}).catch(()=>lap('3D 영웅 없음'));
 await p.waitForTimeout(4000);await p.evaluate(()=>FC.hold());
 const r=await p.evaluate(async([w,sec])=>{const seq={semi:t=>'',kite:t=>['L','U','R','D'][Math.floor(t/1.1)%4],mix:t=>{const u=t%2.4,k=Math.floor(t/2.4)%4;return u<.5?['L','R','U','D'][k]:u>1.2&&u<1.5?['R','L','D','U'][k]:'';},tap:t=>t%.5<.12?(Math.floor(t/.5)%2?'L':'R'):'',stand:t=>''}[w];
  if(typeof auto!=='undefined')auto=w!=='stand';if(typeof guide!=='undefined')guide=false;const base=time;const F=[];let err='';
  for(const e of room.enemies)if(!e.boss&&!e.midboss){e.__k=1;}const h=hitEnemy;window.__fcHit||=(()=>{const b=hitEnemy;hitEnemy=function(e,a,...r){return b.call(this,e,(+a||0)*(window.__fcScale??1),...r);};return 1;})();window.__fcScale=.02;
  for(let k=0;k<sec;k++){const o=FC.run({sec:1,way:t=>seq(t+k),seed:7+k});for(const f of o.F)f.t+=k;F.push(...o.F);err||=o.err;await new Promise(r=>setTimeout(r,0));}return {F,err,dt:time-base,auto,hero:player.hero,bone:FC.bone};},[w,+SEC]);
 res.push({z,w,hero:HERO,...r});lap(z,w,'장면',r.F.length,'게임초',r.dt.toFixed(1),'hero',r.hero,r.bone,'auto',r.auto,r.err);
}catch(e){lap(z,w,'ERR',String(e).slice(0,400));}}
fs.writeFileSync(OUT,JSON.stringify(res));await b.close();process.exit(0);
