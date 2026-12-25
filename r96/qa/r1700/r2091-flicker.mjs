// R2091 두 화면이 번갈아 깜빡이지 않는지: 둘째 화면(render)과 같은 순간을 showR2091 로만 다시 그린 것을 픽셀로 견준다(차이 0 이어야 함).
//  쓰기: SW_URL=http://127.0.0.1:4411/m0/ SCN=survival:8 node r2091-flicker.mjs     환경: AGE=놀이 초, HERO, M3=1(3D 몹)
import fs from 'node:fs';import {open} from './lib.mjs';
const E=process.env,S=await open({NULLGL:'0',VIEW:'960x540',LS:JSON.stringify({'storyworld.r2091.split':'on'}),...(E.M3?{MOB3D:'on'}:{})}),{A}=S;try{if(!E.SCN.startsWith('survival'))await S.boot(false);await S.go(E.SCN);await S.pilot();
 if(E.HERO)await A(h=>{typeof switchHero==='function'&&switchHero(h);},E.HERO);
 await A(async n=>{for(let i=0;i<n;i++){__vt.step(250);if(i%8===7)await __vt.run(1,null,[],1);}},(+E.AGE||20)*4);await A(n=>__vt.run(n,null,[],1),12);
 for(let k=0;k<3;k++){const r=await A(async()=>{const X=__STORYWORLD_SPLIT_DRAW_R2091__,C=__STORYWORLD_PHASE1__.controller,T=C.state.three,gl=T.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,grab=()=>{const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);return a;};
   for(let i=0;i<60;i++){const b=X.inspect();__vt.step(13.33);const z=X.inspect();if(z.second>b.second){const a=grab(),calls=T.renderer.info.render.calls,sh=C.splitR2091.shown;const v={...sh.view,camX:T.liveProjectionR2091.camX,camY:T.liveProjectionR2091.camY,zoom:T.liveProjectionR2091.zoom};
     T.showR2091({marks:sh.marks,view:v});const c=grab();T.showR2091({marks:sh.marks,view:v});const d=grab();let n=0,m=0,ctl=0,x0=W,x1=0,y0=H,y1=0;for(let p=0;p<a.length;p+=4){const q=Math.max(Math.abs(a[p]-c[p]),Math.abs(a[p+1]-c[p+1]),Math.abs(a[p+2]-c[p+2]));if(q>6){n++;m=Math.max(m,q);const X1=p/4%W,Y1=H-1-(p/4/W|0);x0=Math.min(x0,X1);x1=Math.max(x1,X1);y0=Math.min(y0,Y1);y1=Math.max(y1,Y1);}if(Math.abs(c[p]-d[p])>6)ctl++;}
     return{t:+time.toFixed(2),pct:+(n/(W*H)*100).toFixed(3),max:m,box:n?[x0,y0,x1,y1]:0,control:ctl,size:[W,H]};}if(i%6===5)await __vt.settle(8000,1);}return null;});console.log(E.SCN,E.HERO||'',E.M3||'',JSON.stringify(r));await A(n=>__vt.run(n,null,[],1),25);}
 console.log('오류',(await S.errs()).length);
}catch(e){console.log('실패',e.stack.slice(0,400));}finally{await S.b.close();}
