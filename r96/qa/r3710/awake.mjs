// R3710 사몽 각성 렉 재기: 같은 싸움에서 각성 전 / 켜는 순간(20장면) / 이어지는 동안 / 끝나는 순간. 두 번 켜서 첫 번째와 두 번째를 견준다.
//  SCN=samong:sz115-P-2 HERO=hwando VIEW=1280x720 CPU=4(느리게) PROF=파일(이어지는 동안 표본) PROF0=파일(켜는 순간 표본). 나머지는 ../r1700/lib.mjs
import fs from 'node:fs';import {open,quant,mean} from '../r1700/lib.mjs';
const E=process.env,S=await open({MOB3D:E.MOB3D||'on'}),{A,cdp}=S,scn=E.SCN||'samong:sz115-P-2';
await S.go(scn);await S.pilot();if(+E.CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+E.CPU});
await A(async()=>{player.samongCD=999;player.pending=false;await __vt.run(120,null,[],1);});
const run=n=>A(async n=>{const L=[];await __vt.run(n,null,L,1);return L.map(e=>+(e[0]+e[1]+e[2]).toFixed(2));},n);
const prof=async(f,n)=>{await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');const L=await run(n);const {profile}=await cdp.send('Profiler.stop');fs.writeFileSync(f,JSON.stringify(profile));return L;};
// 그리기 명령을 종류별로 센다: three.render(frame) 이 받은 commands 와 렌더러의 draw call·삼각형·올린 텍스처
const census=async n=>A(async n=>{const T=__STORYWORLD_PHASE1__.controller.state.three,own=Object.getOwnPropertyDescriptor(T,'render'),base=T.render,m={},gl=T.renderer,ctx=gl.getContext();let calls=0,up=0,N=0;
 const U={};for(const k of['texImage2D','texSubImage2D','drawElements','drawArrays','drawElementsInstanced']){U[k]=ctx[k];ctx[k]=function(...a){if(k[0]==='t')up++;else calls++;return U[k].apply(this,a);};}
 T.render=function(f,...q){N++;for(const c of f?.commands||[]){const src=c.kind==='image'?(String(c.sourcePath||c.immutableTint?.path||'?').split(/[?#]/)[0].split('/').slice(-2).join('/').replace(/[0-9]+/g,'#').slice(0,42)):'';const k=(c.owner?.kind||'-')+'|'+String(c.owner?.id||'').split(':').slice(0,2).join(':').replace(/[0-9]+/g,'#').slice(0,24)+'|'+c.kind+'|'+src;m[k]=(m[k]||0)+1;}return base.call(this,f,...q);};
 try{await __vt.run(n,null,[],1);}finally{if(own)Object.defineProperty(T,'render',own);else delete T.render;for(const k in U)delete ctx[k];}
 for(const k in m)m[k]=+(m[k]/N).toFixed(1);return{명령:+Object.values(m).reduce((a,b)=>a+b,0).toFixed(1),부르기:+(calls/n).toFixed(1),올리기:+(up/n).toFixed(1),m};},n);
const st=L=>({평균:mean(L),p90:quant(L,.9),최대:quant(L,1),'33ms넘음':L.filter(x=>x>33.4).length});
const out={scn,hero:E.HERO||'',view:S.view.join('x'),cpu:E.CPU||1};
for(const k of ['첫','둘째']){
 const pre=k==='첫'&&E.PROFP?await prof(E.PROFP,240):await run(90);const c0=E.CENSUS?await census(30):null;/* 실제처럼 대기가 끝나 가는 3초를 거친다(R111 samongSoon 미리 굽기가 돌 틈) */await A(async()=>{player.samong=0;player.samongCD=2.8;player.pending=false;for(let i=0;i<30&&player.samongCD>0;i++)await __vt.run(10,null,[],1);await __vt.run(20,null,[],1);});
 await A(()=>{player.samong=0;player.samongCD=0;player.pending=false;layer==='DREAM'?awaken('seven'):awaken('story');});
 const on=k==='첫'&&E.PROF0?await prof(E.PROF0,+E.N0||20):await run(20),live=await A(()=>player.samong);const c1=E.CENSUS?await census(20):null;const mid=k==='첫'&&E.PROF?await prof(E.PROF,240):await run(240);
 if(c0&&k==='첫'){const d={};for(const q of new Set([...Object.keys(c0.m),...Object.keys(c1.m)]))d[q]=[c0.m[q]||0,c1.m[q]||0];console.log('명령',c0.명령,c1.명령,'부르기',c0.부르기,c1.부르기,'올리기',c0.올리기,c1.올리기);for(const [q,v] of Object.entries(d).sort((a,b)=>Math.abs(b[1][1]-b[1][0])-Math.abs(a[1][1]-a[1][0])).slice(0,28))console.log('  ',v.join(' → '),q);}
 await A(()=>{player.samong=Math.min(player.samong,.05);});const off=await run(30),post=await run(90);
 out[k]={적:await A(()=>room.enemies.filter(e=>e.hp>0).length),남은각성:live,전:st(pre),켜는순간:{...st(on),장면:on},동안:st(mid),끝:{...st(off),장면:off.slice(0,8)},뒤:st(post)};await A(()=>{player.samongCD=999;});}
console.log(JSON.stringify(out,null,0).replace(/"(첫|둘째)"/g,'\n $1'),(await S.errs()).slice(0,3));if(E.OUT)fs.appendFileSync(E.OUT,JSON.stringify(out)+'\n');await S.b.close();
