// R3480: 한 화면 3D 몹 상한(16·60)이 휴대폰 크기에서 메모리를 얼마나 더 쓰는지 잰다(튕김 걱정). 상한마다 새 창으로: CAP=60 node mem.mjs <장면…>
//  GPU 에 올린 양은 WebGL 호출(텍스처·버퍼·렌더버퍼)의 크기를 더해 센다. 실제 휴대폰의 메모리는 아니다.
import {open} from '../r1700/lib.mjs';
const E=process.env,CAP=+(E.CAP||60),S=await open({MOB3D:'on',VIEW:E.VIEW||'844x390',TOUCH:'1'}),{A}=S;
const hook=()=>{const P=WebGL2RenderingContext.prototype,G=window.__gm={tex:0,buf:0,rb:0,peak:0},T=new WeakMap(),B=new WeakMap(),U=new WeakMap(),bt=new Map(),bb=new Map();let unit=0,rb=null;const top=()=>{G.peak=Math.max(G.peak,G.tex+G.buf+G.rb);};
 const bpp=f=>({0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x1908:4,0x1907:3,0x8229:1,0x8051:3,0x81A6:4,0x88F0:4,0x8CAC:4,0x822D:2,0x822F:4,0x822E:4,0x8230:8}[f]||4),w=(n,f)=>{const o=P[n];if(o)P[n]=function(...a){const r=o.apply(this,a);try{f.call(this,a);}catch(e){G.err=String(e);}return r;};};
 const setT=(t,n)=>{G.tex+=n-(T.get(t)||0);T.set(t,n);top();};
 w('activeTexture',a=>{unit=a[0];});w('bindTexture',a=>{bt.set(unit+':'+a[0],a[1]);});const cur=t=>bt.get(unit+':'+(t>=0x8515&&t<=0x851A?0x8513:t));
 w('texStorage2D',a=>{const t=cur(a[0]);if(t){let n=0,W=a[3],H=a[4];for(let i=0;i<a[1];i++){n+=W*H*bpp(a[2]);W=Math.max(1,W>>1);H=Math.max(1,H>>1);}setT(t,n*(a[0]===0x8513?6:1));}});
 w('texImage2D',a=>{const t=cur(a[0]);if(!t||a[1]!==0)return;const s=a.length>=9?[a[3],a[4]]:[a[5]?.width||a[5]?.videoWidth||0,a[5]?.height||a[5]?.videoHeight||0];setT(t,s[0]*s[1]*bpp(a[2]));});
 w('deleteTexture',a=>{if(a[0]&&T.has(a[0])){G.tex-=T.get(a[0]);T.delete(a[0]);}});
 w('bindBuffer',a=>{bb.set(a[0],a[1]);});w('bufferData',a=>{const b=bb.get(a[0]),n=typeof a[1]==='number'?a[1]:a[1]?.byteLength||0;if(b){G.buf+=n-(B.get(b)||0);B.set(b,n);top();}});w('deleteBuffer',a=>{if(a[0]&&B.has(a[0])){G.buf-=B.get(a[0]);B.delete(a[0]);}});
 w('bindRenderbuffer',a=>{rb=a[1];});const sr=(n)=>{if(rb){G.rb+=n-(U.get(rb)||0);U.set(rb,n);top();}};w('renderbufferStorage',a=>sr(a[2]*a[3]*bpp(a[1])));w('renderbufferStorageMultisample',a=>sr(a[1]*a[3]*a[4]*bpp(a[2])));w('deleteRenderbuffer',a=>{if(a[0]&&U.has(a[0])){G.rb-=U.get(a[0]);U.delete(a[0]);}});};
try{await S.p.init(hook);await S.p.goto(E.SW_URL||'http://127.0.0.1:4410/m0/');await S.until("typeof booted!=='undefined'&&booted&&!!document.querySelector('#campaignNew54')&&document.querySelector('#campaignNew54').offsetParent!==null");await S.boot();
 await A(c=>{const B=window.__STORYWORLD_MOB_DIM_R1385__;window.__STORYWORLD_MOB_DIM_R1385__=Object.assign({},B,{liveCap:n=>Math.min(c,B.liveCap(n))});},CAP);
 for(const z of process.argv.slice(2)){await S.go(z);await S.pilot();const r=await A(async N=>{const V=__vt,mb=n=>+(n/1048576).toFixed(1);for(let i=0;i<120;i++)await V.run(1);
  let L=room.enemies.filter(e=>e.hp>0&&!e.boss&&!e.midboss);const src=L.slice();for(let q=0;src.length&&L.length<N;q++){const e=Object.assign({},src[q%src.length],{id:'cap'+(window.__cq=(window.__cq||0)+1)+':'+src[q%src.length].id});room.enemies.push(e);L.push(e);}
  const gather=()=>{let i=0;for(const e of L)e.hp=e.maxHp=1e7;for(let R=1.6;R<14&&i<L.length;R+=1)for(let a=0;a<R*5&&i<L.length;a++){const x=player.x+Math.cos(a/R*1.2566)*R,y=player.y+Math.sin(a/R*1.2566)*R;if(!blocked(x,y,.4)){Object.assign(L[i++],{x,y,homeX:x,homeY:y,spawnState:'active',visible:true});}}};
  gather();await V.settle(8000,50);let most=0;for(let i=0;i<150;i++){if(i%30===0)gather();await V.run(1);most=Math.max(most,__STORYWORLD_MOB3D_R1410__.inspect().shown);}await V.settle(8000,50);const G=__gm,R=__STORYWORLD_PHASE1__.controller.state.three.renderer.info.memory;
  return {'3D몹':most,몹:L.length,텍스처MB:mb(G.tex),버퍼MB:mb(G.buf),렌더버퍼MB:mb(G.rb),최고MB:mb(G.peak),텍스처수:R.textures,모양수:R.geometries,JS:mb(performance.memory?.usedJSHeapSize||0),err:G.err};},+(E.N||44));await S.cdp.send('HeapProfiler.collectGarbage');r.JS=await A(()=>+(performance.memory.usedJSHeapSize/1048576).toFixed(1));console.log('상한',CAP,z,JSON.stringify(r));}
}catch(e){console.log('실패',e.stack?.slice(0,500));process.exitCode=1;}finally{await S.b.close();}
