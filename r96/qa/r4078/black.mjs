// R4078 진짜 브라우저(헤드리스, 소프트웨어 그리기)에서 나눠 그리는 도중 화질 단계를 바꾸고, 화면 한 장이 끝날 때마다 캔버스를 읽어 통째로 검은 장을 센다.
//  쓰기: SW_URL=… [N=60] node black.mjs <장면…>    (가상 시계에서는 어느 방식이 빠른지 못 고르므로 'early' 를 억지로 고정한다)
const E=process.env,N=+(E.N||60);const {open}=await import('../r1700/lib.mjs?r4078');
for(const scn of process.argv.slice(2)){const S=await open({NULLGL:'0',VIEW:'640x360',LS:JSON.stringify({'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;try{
 if(!scn.startsWith('survival'))await S.boot(false);await S.go(scn);await S.pilot();await A(()=>__vt.run(40,null,[],1));
 console.log(scn,JSON.stringify(await A(async N=>{const C=__STORYWORLD_PHASE1__.controller,T=C.state.three,X=C.splitR2091,gl=T.renderer.getContext();X.set({mode:'on'});X.pace.plan='early';X.pace.trial=-1;X.pace.rest=1e9;
  let scale=1;const base=T.render;T.render=function(f){if(scale!==1)f.viewport={...f.viewport,dpr:Math.min(f.viewport.dpr,f.settings.lowFx?1:1.5)*scale};return base.call(this,f);};
  const S=[1,.85,.72,.85],out={장:0,'검은 장':0,크기:[],'앞 그림':0,'둘째':0};const a=X.inspect();
  for(let i=0;i<N;i++){if(i%5===3){scale=S[(i/5|0)%4];}player.hp=maxHP();__vt.step(16.67);const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,p=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);let lit=0;for(let k=0;k<p.length;k+=4)if(p[k]+p[k+1]+p[k+2]>12)lit++;out.장++;if(lit<W*H*.002)out['검은 장']++;if(out.크기.at(-1)!==W)out.크기.push(W);if(i%6===5)await __vt.settle(4000,1);}
  const b=X.inspect();out['앞 그림']=b.first-a.first;out['둘째']=b.second-a.second;out.통째=b.whole-a.whole;out.방식=b.plan;T.render=base;return out;},N)),'오류',(await S.errs()).length);
 }catch(e){console.log(scn,'실패',String(e.stack||e).slice(0,300));}finally{await S.b.close();}}
