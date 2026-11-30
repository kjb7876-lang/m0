import {chromium,boot,go,skip} from './lib.mjs';
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:800,height:450},init:{'storyworld.r619.videopause':'{"on":false}','storyworld.r1036.entryvideo':'{"on":false}','storyworld.r309.opening':'{"on":false}','storyworld.r372.rootgate':'{"on":false}'}});
await go(p,'hando02');await skip(p);
const r=await p.evaluate(()=>new Promise(res=>{
 const all=room.enemies.filter(e=>e.hp>0);const t=all.find(e=>e.id==='hando02:h102-t1');for(const e of all)if(e!==t)e.hp=0;
 t.hp=t.maxHp=1e8;t.engaged=true;t.spawnState='active';player.hp=player.maxHp=1e9;player.invincible=1e9;
 const hold=()=>{t.speed=0;t.cd=99;t.x=player.x;t.y=player.y+.05;};hold();
 const D=window.__STORYWORLD_DYS_RANGED_R1210__;let shots=0;const gt0=time;
 const S=window.__STORYWORLD_PHASE1__.controller.state.three.commands;const fn=S.render;const rows=[];const dbg={b:0,h:0,r12:0};
 S.render=function(cmds){hold();if(time-gt0>.3*shots&&shots<12){D.demo('shadow',0,0);shots++;}
  const ret=fn.apply(this,arguments);
  const body=cmds.filter(c=>c.kind==='image'&&c.owner?.kind==='enemy'&&/h102-t1(?![-\w])/.test(String(c.key)));
  const hands=cmds.filter(c=>c.kind==='image'&&/shadow-rise12|shadow-hand-warning8/.test(String(c.sourcePath)));
  dbg.b+=body.length?1:0;dbg.h+=hands.length?1:0;dbg.r12+=cmds.some(c=>/r1210/.test(String(c.owner?.id)))?1:0;
  if(hands.length){const B=(q)=>{const xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];};const P=project(t.x,t.y),hh=(typeof actorHeight==='function'?actorHeight():60);const bb=body.length?B(body[0].points):[P.x-hh*.25,P.y-hh,P.x+hh*.25,P.y];
   for(const h of hands){const hb=B(h.points);const ix=Math.max(0,Math.min(bb[2],hb[2])-Math.max(bb[0],hb[0])),iy=Math.max(0,Math.min(bb[3],hb[3])-Math.max(bb[1],hb[1]));
    rows.push({sheet:String(h.sourcePath).match(/shadow-[a-z-]+\d+/)[0],a:+(h.style?.globalAlpha??1).toFixed(3),cov:+(ix*iy/((bb[2]-bb[0])*(bb[3]-bb[1]))).toFixed(2),cls:window.__STORYWORLD_FX_ALPHA_R1369__.classify(h),owner:h.owner?.id});}}
  if(time-gt0>5||rows.length>400){S.render=fn;
   const agg={};for(const r of rows){const k=r.sheet+' '+r.cls+' '+r.owner;const s=agg[k]||(agg[k]={n:0,maxA:0,maxCovWithA:[0,0],covered:0});s.n++;s.maxA=Math.max(s.maxA,r.a);if(r.cov>=.4){s.covered++;if(r.a>s.maxCovWithA[1])s.maxCovWithA=[r.cov,r.a];}}
   res({dbg,live:D.inspect?D.inspect():null,shots,gt:+(time-gt0).toFixed(2),rows:rows.length,agg});}
  return ret;};
}));
console.log(JSON.stringify(r,null,1));await b.close();
