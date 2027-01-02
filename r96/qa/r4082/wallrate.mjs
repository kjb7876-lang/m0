// R4082 벽 윗테두리를 몇 장면마다 다시 만드나, 까닭(목록이 바뀜·무엇이 바뀜). FOES= N= 
const E=process.env,N=+(E.N||160),FO=+(E.FOES??2);const {open}=await import('../r1700/lib.mjs?wall');
for(const scn of process.argv.slice(2)){const S=await open({HERO:'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:+(E.STEP||7),held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;try{
 await S.boot();await S.go(scn);await S.pilot();
 console.log(scn,await A(async([N,FO])=>{clearInterval(window.__hold);const V=__vt,T=__STORYWORLD_PHASE1__.controller.state.three,R=__STORYWORLD_SPATIAL_R90__;await V.run(60,null,[],1);
  const L=room.enemies.filter(e=>!e.boss&&!e.midboss&&e.hp>0).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)).slice(0,FO),X=player.x,Y=player.y;
  L.forEach((e,i)=>{const a=i/FO*6.283+.4;e.x=X+Math.cos(a)*1.7;e.y=Y+Math.sin(a)*1.7;});guide=false;auto=FO>0;
  const w={},rows=[];let last=null,builds=R.inspect().stats.wallBuilds,b0=builds,moved=0,px=player.x,py=player.y,cost=0;
  for(let i=0;i<N;i++){player.hp=maxHP();player.invincible=1e9;for(const e of L){e.hp=e.maxHp=Math.max(e.maxHp,1e7);}
   await V.step(1000/30);await V.settle(8000,1);moved+=Math.hypot(player.x-px,player.y-py);px=player.x;py=player.y;
   const now=T.r90WallList||[],b=R.inspect().stats.wallBuilds;
   if(b!==builds){const why=!last?'처음':now.length!==last.length||now.some((m,k)=>m!==last[k])?(now.filter(m=>!last.includes(m)).length+'개 들어옴 '+last.filter(m=>!now.includes(m)).length+'개 나감'+(last.some(m=>!now.includes(m)&&m.parent)?' (부모 그대로, 안 보임)':'')):'같은 목록';w[why]=(w[why]||0)+b-builds;builds=b;rows.push(i);}
   last=now.slice();}
  const kinds={};for(const m of last||[])kinds[m.name||'이름 없음']=(kinds[m.name||'이름 없음']||0)+1;
  return JSON.stringify({장면:N,다시만듦:builds-b0,까닭:w,언제:rows.slice(0,40),걸은칸:+moved.toFixed(1),벽:last?.length,kinds,윗면:T.r90WallTrim?.userData.counts},null,1);},[N,FO]));
}catch(e){console.log(scn,'실패',String(e).slice(0,400));}finally{await S.b.close();}}
