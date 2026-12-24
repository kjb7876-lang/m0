// R2087 진짜 화면 견주기(헤드리스, 소프트웨어 WebGL). 게임을 멈춰 둔 같은 순간을 묶기 끔·켬으로 번갈아 그려 점마다 견주고, 그리기 수와 계산 시간을 잰다.
//  SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist00 [SHOTS=3] [WARM=240] [TIME=40] [OUT=폴더] node r2087-browser.mjs
import fs from 'node:fs';import {open} from './lib.mjs';
const E=process.env,S=await open(),{A}=S,scn=E.SCN||'story:dist00',SHOTS=+(E.SHOTS||3),WARM=+(E.WARM||240),TIME=+(E.TIME||40);let bad=0;
try{await S.boot(false);await S.go(scn);await S.pilot();
 await A(()=>{const M=__STORYWORLD_DRAW_MERGE_R2087__,T3=()=>__STORYWORLD_PHASE1__.controller.state.three,g=document.createElement('canvas'),rnd=Math.random,seeded=()=>{let s=12345;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;};
  window.__r2087={paint(on){M.set(on);__pfCfg.nullgl=false;const R=T3().renderer;let n=0;const base=R.info.reset;R.info.reset=function(){n+=R.info.render.calls;return base.call(this);};seeded();try{draw();}finally{R.info.reset=base;Math.random=rnd;}n+=R.info.render.calls;const cv=R.domElement;g.width=cv.width;g.height=cv.height;const c=g.getContext('2d',{willReadFrequently:true});c.drawImage(cv,0,0);return{d:c.getImageData(0,0,g.width,g.height),n};},
   cmp(p,q){let n=0,max=0,over=0;for(let i=0;i<p.data.length;i+=4){const m=Math.max(Math.abs(p.data[i]-q.data[i]),Math.abs(p.data[i+1]-q.data[i+1]),Math.abs(p.data[i+2]-q.data[i+2]));if(m){n++;if(m>2)over++;}if(m>max)max=m;}return{다른점:n,최대:max,'3이상':over};},png(d){g.getContext('2d').putImageData(d,0,0);return g.toDataURL('image/png');},
   time(n){__pfCfg.nullgl=true;const pn=__vt.R.pn?.bind(__vt.R)||(()=>performance.now()),L={켬:[],끔:[]};for(let i=0;i<n*2;i++){const on=i%2===0;M.set(on);seeded();const t=pn();draw();L[on?'켬':'끔'].push(pn()-t);}Math.random=rnd;M.set(true);const med=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(2);return{켬:med(L.켬),끔:med(L.끔)};}};});
 for(let k=0;k<SHOTS;k++){await A(n=>__vt.run(n,null,[],1),k?40:WARM);
  /* 뒤늦게 풀린 그림이 끼면 끈 화면끼리도 다르다 → 앞뒤로 그린 끈 화면이 같아질 때까지(최대 8번) 다시 그려 그 사이의 켠 화면과 견준다 */
  const r=await A(shot=>{const X=__r2087;for(let i=0;i<4;i++)X.paint(i%2===0);let o;for(let k=1;k<=8;k++){const a=X.paint(false),b=X.paint(true),c=X.paint(false);o={번째:k,그리기:[a.n,b.n],끈것끼리:X.cmp(a.d,c.d),끔과켬:X.cmp(c.d,b.d)};if(shot)o.png=[X.png(c.d),X.png(b.d)];if(!o.끈것끼리.다른점)break;}return o;},!!E.OUT);
  if(r.png)r.png.forEach((p,i)=>fs.writeFileSync(`${E.OUT}/r2087.${scn.replace(/\W+/g,'-')}.${k}.${i?'on':'off'}.png`,Buffer.from(p.split(',')[1],'base64')));delete r.png;
  if(r.끈것끼리.다른점||r.끔과켬.최대>1)bad++;console.log(scn,k,JSON.stringify(r));}
 console.log(scn,'draw() 계산 가운데값 ms',JSON.stringify(await A(n=>__r2087.time(n),TIME)),JSON.stringify(await A(()=>__STORYWORLD_DRAW_MERGE_R2087__.inspect())));const errs=await S.errs();if(errs.length)console.log('페이지 오류',JSON.stringify(errs.slice(0,4)));if(errs.length)bad++;
}catch(e){bad++;console.log(scn,'실패',e.stack.slice(0,600));}finally{await S.b.close();}process.exit(bad?1:0);
