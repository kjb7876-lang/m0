// R4250 한 장면 시간: 자연스럽게 싸우는 동안(몹을 붙잡지 않음) 시험판 끔/켬. FEW=0|1 WAVE=3 CHUNKS=14 VIEW=1280x720. 헤드리스 값이라 실제 PC 와 다르다
import {open,mean,quant} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:'on',VIEW:E.VIEW||'1280x720'}),{A}=S;await A(v=>{window.__STORYWORLD_SURVIVAL_FEW_R4250__.set(v);},E.FEW==='1');await S.go('survival:'+(E.WAVE||3));await S.pilot();await A(async()=>{await __vt.run(500,null,[],1);});
const R=[];for(let k=0;k<+(E.CHUNKS||14);k++)R.push(...await A(async()=>{await __vt.run(75,null,[],1);const out=[];const gl=__STORYWORLD_PHASE1__.controller.state.three.renderer.getContext(),px=new Uint8Array(4);
 for(let i=0;i<4;i++){const L=[],pn=__vt.R.pn;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=pn();await __vt.run(1,null,L,1);out.push({ms:L[0][0]+L[0][1]+L[0][2],live:room.enemies.filter(e=>e.hp>0&&e.r1430Wave).length,on:window.__STORYWORLD_SURVIVAL_FEW_R4250__.on()});}return out;}));
const m=R.map(x=>x.ms),n=R.map(x=>x.live);console.log(JSON.stringify({few:R[0].on,ms:+mean(m),p50:+quant(m,.5),p90:+quant(m,.9),live:+mean(n),max:Math.max(...n)}),(await S.errs()).slice(0,2));await S.b.close();
