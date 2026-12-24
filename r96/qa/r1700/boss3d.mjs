// 보스 곁에서 한 장면 계산: SCN=story:dist00 NAME=뿌리의 MOB3D=on|off node boss3d.mjs
import {open,quant,mean} from './lib.mjs';
const E=process.env,S=await open(),{A}=S,N=+(E.N||240);
try{await S.boot();await S.go(E.SCN);await S.pilot();
 const r=await A(async([name,N])=>{const V=__vt,L=[],near=[];const b=()=>room.enemies.find(e=>String(e.name).includes(name));
  if(!b())return {none:room.enemies.map(e=>e.name).slice(0,60)};
  guide=false;auto=true;const e0=b();const hold=()=>{const e=b();if(!e)return;e.hp=e.maxHp||e.hp;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>3){player.x=e.x+1.6;player.y=e.y+1.2;player.path=[];}player.hp=maxHP();player.invincible=1e9;};
  hold();for(let i=0;i<60;i++){hold();await V.run(1,null,near,1);}
  await V.settle(8000,50);for(let i=0;i<60;i++){hold();await V.run(1,null,near,1);}
  const B=window.__STORYWORLD_BOSS3D_R1590__,s0=B?{...B.inspect?.()}:null;for(let i=0;i<N;i++){hold();await V.run(1,null,L,1);}const s1=B?{...B.inspect?.()}:null;
  const inf=__STORYWORLD_PHASE1__.controller.state.three.renderer.info;
  return {L:L.map(x=>x[0]+x[1]+x[2]),near:near.map(x=>x[0]+x[1]+x[2]),en:room.enemies.filter(e=>e.hp>0).length,s0,s1,tex:inf.memory.textures,geo:inf.memory.geometries,prog:inf.programs.length,name:b()?.name};
 },[E.NAME,N]);
 if(r.none)console.log(E.SCN,'없음',JSON.stringify(r.none));else console.log(E.SCN,E.MOB3D,JSON.stringify({보스:r.name,몹:r.en,평균:mean(r.L),p50:quant(r.L,.5),p95:quant(r.L,.95),최대:quant(r.L,1),들어설때최대:r.near.slice().sort((a,b)=>b-a).slice(0,5).map(v=>+v.toFixed(0)),tex:r.tex,geo:r.geo,prog:r.prog,b3:r.s1&&{f:(r.s1.frames||0)-(r.s0.frames||0),cpu:r.s1.cpu,err:r.s1.errors,last:r.s1.lastError}}),JSON.stringify((await S.errs()).slice(0,2)));
}catch(e){console.log(E.SCN,'실패',e.message.slice(0,300));}finally{await S.b.close();}
