// R4082 흉내 시계 없이 실제 브라우저 시간으로: 그 지역에 서서 SEC 초 동안 벽 윗테두리를 몇 번 다시 만드나(실제 켜는 차례 그대로)
import {chromium,boot,go} from '../r444/lib.mjs';
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),{p}=await boot(b,{vp:{width:960,height:540},init:{'storyworld.r2091.split':process.env.SPLIT||'on'}});
for(const z of process.argv.slice(2)){await go(p,z);await p.evaluate(()=>new Promise(r=>setTimeout(r,6000)));
 console.log(z,JSON.stringify(await p.evaluate(async sec=>{const R=__STORYWORLD_SPATIAL_R90__,s=()=>({...R.inspect().stats}),a=s(),T=window.__STORYWORLD_PHASE1__.controller.splitR2091,f0=a.frames,t0={...T.stats},hold=setInterval(()=>{player.invincible=1e9;player.hp=maxHP();},50);await new Promise(r=>setTimeout(r,sec*1000));clearInterval(hold);const b=s();return{지은장면:b.frames-f0,다시보임:T.stats.first-t0.first,테두리다시:b.wallBuilds-a.wallBuilds,방법:T.mode+' '+T.plan()};},+(process.env.SEC||12))));}
await b.close();
