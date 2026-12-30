// 같은 가상 시계·같은 씨앗으로 고치기 전(SWAP)·후 장면을 돌려 한 장면 계산과 그리기 횟수를 견주고, 같은 순간 화면 픽셀을 저장한다.  node cost.mjs <장면…>   OUT=<폴더> N=<장면 수> NULLGL=0 이면 화면도 찍음
import {open,mean,quant} from '../r1700/lib.mjs';import fs from 'fs';
const E=process.env,S=await open({MOB3D:'on',VIEW:'1280x720'}),{A}=S,N=+(E.N||240);
try{await S.boot();for(const z of process.argv.slice(2)){await S.go(z);await S.pilot();
 const r=await A(async N=>{const V=__vt,L=[];guide=false;for(let i=0;i<120;i++)await V.run(1);await V.settle(8000,50);const R=__STORYWORLD_PHASE1__.controller.state.three.renderer,I=()=>window.__STORYWORLD_MOB3D_R1410__.inspect(),p=R.render;let calls=0;R.render=function(...a){const q=p.apply(this,a);calls+=R.info.render.calls;return q;};
  const s0=I().stats.resting||0;let shown=0;for(let i=0;i<N;i++){await V.run(1,null,L,1);shown+=I().shown;}delete R.render;if(R.render!==p&&!Object.prototype.hasOwnProperty.call(R,'render'))R.render=p;const s=I();
  return {L:L.map(x=>x[0]+x[1]+x[2]),calls:calls/N,shown:shown/N,rest:((s.stats.resting||0)-s0)/N,err:s.stats.errors,le:s.lastError,sig:room.enemies.map(e=>[e.id,+e.x.toFixed(3),+e.y.toFixed(3),Math.round(e.hp),!!e.attack]).join('|')};},N);
 console.log(z,E.TAG||'',JSON.stringify({평균:mean(r.L),p50:quant(r.L,.5),p95:quant(r.L,.95),그리기:+r.calls.toFixed(1),몸:+r.shown.toFixed(1),쉰몸:+r.rest.toFixed(1),오류:r.err,마지막:r.le}));
 if(E.OUT){fs.mkdirSync(E.OUT,{recursive:true});fs.writeFileSync(`${E.OUT}/${z.replace(':','-')}-${E.TAG}.txt`,r.sig);if(E.NULLGL==='0'){const u=await A(()=>{draw();return __STORYWORLD_PHASE1__.controller.state.three.renderer.domElement.toDataURL();});fs.writeFileSync(`${E.OUT}/${z.replace(':','-')}-${E.TAG}.png`,Buffer.from(u.split(',')[1],'base64'));}}}
}catch(e){console.log('실패',e.stack?.slice(0,400));process.exitCode=1;}finally{await S.b.close();}
