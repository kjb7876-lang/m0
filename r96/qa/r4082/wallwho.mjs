// R4082 어느 벽의 보임(visible)이 장면마다 뒤집히나, 누가 바꾸나
const E=process.env,N=+(E.N||24);const {open}=await import('../r1700/lib.mjs?wallwho');
for(const scn of process.argv.slice(2)){const S=await open({HERO:'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:+(E.STEP||7),held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;try{
 await S.boot();await S.go(scn);await S.pilot();
 console.log(scn,await A(async([N])=>{clearInterval(window.__hold);const V=__vt,T=__STORYWORLD_PHASE1__.controller.state.three,R=__STORYWORLD_SPATIAL_R90__;await V.run(60,null,[],1);
  const flips=new Map();let last=null;for(let i=0;i<N;i++){await V.step(1000/30);await V.settle(8000,1);const now=T.r90WallList||[];if(last)for(const m of [...now.filter(m=>!last.includes(m)),...last.filter(m=>!now.includes(m))])flips.set(m,(flips.get(m)||0)+1);last=now.slice();}
  const m=[...flips].sort((a,b)=>b[1]-a[1])[0]?.[0];if(!m)return'뒤집힘 없음';
  let v=m.visible,frame=0;const log=[];Object.defineProperty(m,'visible',{configurable:true,get(){return v;},set(x){if(x!==v||log.length<6)log.push(frame+' '+v+'→'+x+' '+(new Error().stack||'').split('\n').slice(2,5).map(s=>s.trim().replace(/^at /,'').replace(/https?:\/\/[^ )]*\//,'')).join(' | '));v=x;}});
  for(;frame<6;frame++){await V.step(1000/30);await V.settle(8000,1);}
  Object.defineProperty(m,'visible',{configurable:true,writable:true,enumerable:true,value:v});
  return JSON.stringify({뒤집힌벽:[...flips].map(([m,n])=>m.name+' '+n+'번'),이름:m.name,손댄곳:log.slice(0,26)},null,1);},[N]));
}catch(e){console.log(scn,'실패',String(e).slice(0,400));}finally{await S.b.close();}}
