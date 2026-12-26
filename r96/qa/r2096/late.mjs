// R2096 재는 도구(CI 밖). SW_URL=…/m0/ HS=hwando,slayer OUT=기록.jsonl LS='{"storyworld.r663.skillgrowth":"{\"on\":false}"}'(기술 잠금 풀기) node late.mjs
// 기술을 처음 쓰는 동안 주 스레드에서 바로 풀려 올라간 <img>(=미리 못 푼 그림), 큰 캔버스, 셰이더
import {open} from '../r1700/lib.mjs';import fs from 'node:fs';
for(const h of process.env.HS.split(',')){const S=await open({HERO:h}),{A}=S;
try{await S.boot();await S.go(process.env.SCN||'story:dist00');
 await A(()=>{Error.stackTraceLimit=40;const D=CanvasRenderingContext2D.prototype,od=D.drawImage;window.__src=new WeakMap();D.drawImage=function(im,...a){if(this.canvas.width*this.canvas.height>9e4)__src.set(this.canvas,(im.src||im.tagName||im.constructor.name).split('/m0/').pop()+' '+(im.naturalWidth||im.width)+' f='+this.filter+' '+a.map(v=>Math.round(v*10)/10).join(',')+' '+String(new Error().stack).split('\n').slice(2,12).map(l=>(/([\w.-]+\.js):(\d+)/.exec(l)||/(:)(\d+):\d+\)?$/.exec(l)||['?'])[0]).join('<'));return od.call(this,im,...a);};window.__late=[];window.__n=0;const G=WebGL2RenderingContext.prototype;
  for(const n of ['texImage2D','texSubImage2D']){const o=G[n];G[n]=function(...a){const s=a[a.length-1],t=__vt.R.pn();const r=o.apply(this,a),d=__vt.R.pn()-t;if(s&&(s.naturalWidth||s.getContext||s.close)){const w=s.naturalWidth||s.width,hh=s.naturalHeight||s.height;if(w*hh>4e4||d>3)__late.push([__n,s.naturalWidth?'img':s.getContext?'cv':'bmp',s.naturalWidth?s.src.split('/m0/')[1]:(d>=6&&__src.get(s)||''),w+'x'+hh,Math.round(d)]);}return r;};}
  const o=G.shaderSource;G.shaderSource=function(s,src){__late.push([__n,'sh','',String(src).length+'',0,src.slice(-160).replace(/\s+/g,' ')]);return o.call(this,s,src);};
  setInterval(()=>{player.hp=maxHP();player.mp=1e4;player.invincible=1e9;try{for(const e of room.enemies)if(e.hp>0)e.hp=e.maxHp||e.hp;}catch(_){}},50);guide=false;auto=false;
  const e=room.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];if(e){player.x=e.x+2;player.y=e.y+1;player.path=[];}});
 await A(()=>window.__vt.run(240,null,null));
 for(const i of [3,1,2,0]){const r=await A(async i=>{__late.length=0;let ok,mx=0;for(let k=0;k<100;k++){__n=k;if(k===2){const K='qwer'[i];if(i)ok=__STORYWORLD_WER__.cast(K);else{window.dispatchEvent(new KeyboardEvent('keydown',{key:K,code:'KeyQ',bubbles:true,cancelable:true}));ok='key';}}const rec=[];await __vt.run(1,null,rec,1);if(k)mx=Math.max(mx,rec[0][0]+rec[0][1]+rec[0][2]);}return {ok,mx:Math.round(mx),L:__late.slice()};},i);
  fs.appendFileSync(process.env.OUT,JSON.stringify({h,s:'QWER'[i],...r})+'\n');console.log(h,'QWER'[i],r.ok,r.mx,r.L.map(x=>x.slice(0,5).join(' ')).join(' | '));}
}catch(e){console.log(h,'X',String(e).slice(0,300));}finally{await S.b.close();}}
