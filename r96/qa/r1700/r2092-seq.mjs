// R2092 같은 씨앗으로 두 방법(late·early)을 따로 돌려 화면 여덟 장의 픽셀을 OUT 폴더에 남긴다. 견주기: python3 r2092-seq-compare.py 가,나
//  쓰기: SW_URL=http://127.0.0.1:4411/m0/ OUT=/tmp/sq PLAN=early TAG=나 SCN=story:dist06 node r2092-seq.mjs     환경: N=미리 놀 화면 수, M3=1(3D 몹)
import fs from 'node:fs';import {open} from './lib.mjs';
const E=process.env,OUT=E.OUT||'/tmp/sq';fs.mkdirSync(OUT,{recursive:true});const S=await open({NULLGL:'0',VIEW:'960x540',LS:JSON.stringify({'storyworld.r2091.split':'on'}),...(E.M3?{MOB3D:'on'}:{})}),{A}=S;try{if(!E.SCN.startsWith('survival'))await S.boot(false);await S.go(E.SCN);await S.pilot();
 await A(p=>{const c=__STORYWORLD_PHASE1__.controller.splitR2091.pace;c.plan=p;c.trial=-1;c.rest=1e9;},E.PLAN);
 await A(n=>__vt.run(n,null,[],1),+E.N||150);
 const out=[];for(let k=0;k<8;k++){const r=await A(async()=>{const T=__STORYWORLD_PHASE1__.controller.state.three,gl=T.renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,b=__STORYWORLD_SPLIT_DRAW_R2091__.inspect();__vt.step(13.33);const a=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,a);const z=__STORYWORLD_SPLIT_DRAW_R2091__.inspect();let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));const r={mobs:room.enemies.map(e=>[e.name,+e.x.toFixed(4),+e.y.toFixed(4),e.hp,e.animTime??e.phase??0].join(' ')),W,H,t:time,x:player.x,part:z.first>b.first?'first':z.second>b.second?'second':'whole',px:btoa(s)};await __vt.settle(8000,1);return r;});
  fs.writeFileSync(`${OUT}/sq.${E.TAG}.${k}`,Buffer.from(r.px,'base64'));delete r.px;out.push(r);}fs.writeFileSync(`${OUT}/sq.${E.TAG}.json`,JSON.stringify(out));console.log(E.TAG,(await S.errs()).length);
}catch(e){console.log('실패',e.stack.slice(0,400));}finally{await S.b.close();}
