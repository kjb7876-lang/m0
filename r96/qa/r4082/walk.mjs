// R4082 걸어가는 동안: 벽 윗테두리를 다시 만드는 때와 그 값(ms), 그 장면의 전체 계산(ms). N= 
const E=process.env,N=+(E.N||220);const {open}=await import('../r1700/lib.mjs?walk');
for(const scn of process.argv.slice(2)){const S=await open({HERO:'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:+(E.STEP||7),held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;try{
 await S.boot();await S.go(scn);await S.pilot();
 console.log(scn,await A(async([N])=>{clearInterval(window.__hold);const V=__vt,pn=V.R.pn,T=__STORYWORLD_PHASE1__.controller.state.three,R=__STORYWORLD_SPATIAL_R90__;await V.run(40,null,[],1);
  const gl=T.renderer;let spent=0;const before=gl.render;let depth=0;// R90 이 쓰는 시간만: 벽 목록을 읽는 순간부터 테두리가 붙는 순간까지
  const C=[],all=[];let b0=R.inspect().stats.wallBuilds,w0=b0,x=player.x,y=player.y,dist=0;const BG=T.T.BufferGeometry.prototype;
  for(let i=0;i<N;i++){player.hp=maxHP();player.invincible=1e9;room.enemies=room.enemies.filter(e=>e.boss||e.midboss||Math.hypot(e.x-player.x,e.y-player.y)>9);guide=true;const r=await V.step(1000/30);await V.settle(8000,1);const ms=r[0]+r[1],b=R.inspect().stats.wallBuilds;dist+=Math.hypot(player.x-x,player.y-y);x=player.x;y=player.y;all.push(ms);if(b!==b0){C.push([i,+ms.toFixed(1)]);b0=b;}}
  const med=a=>a.slice().sort((p,q)=>p-q)[a.length>>1];return JSON.stringify({장면:N,걸은칸:+dist.toFixed(1),다시만듦:b0-w0,그때한장면:+med(C.map(q=>q[1])||[0])?.toFixed?.(1),보통장면:+med(all).toFixed(1),벽:T.r90WallList?.length,언제:C.slice(0,30)});},[N]));
}catch(e){console.log(scn,'실패',String(e).slice(0,400));}finally{await S.b.close();}}
