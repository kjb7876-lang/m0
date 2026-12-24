// 실제 PC 에서 되읽기(getImageData) 한 번이 왜 오래 걸리는지 가른다. 게임 페이지 안에서 pcprof.mjs 가 넣어 돌린다(켬: TRACE=1).
// ① 싸우는 동안 되읽기마다 '마지막에 그린 것의 종류·읽는 캔버스의 종류·부른 곳'별 횟수와 시간  ② 같은 그림을 여러 길로 읽는 시간 비교
(()=>{const P=CanvasRenderingContext2D.prototype,g0=P.getImageData,d0=P.drawImage,soft=c=>!!c.getContextAttributes?.()?.willReadFrequently,R=window.__readwho={on:false,by:{}};
 const kind=im=>!im?'그린 것 없음':im instanceof HTMLImageElement?'img':im instanceof ImageBitmap?'bitmap':im instanceof HTMLCanvasElement||typeof OffscreenCanvas!=='undefined'&&im instanceof OffscreenCanvas?'canvas('+(im.__soft===undefined?'?':im.__soft?'느린읽기 아님':'그래픽카드')+')':im.constructor?.name||'?';
 const c0=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){const c=c0.apply(this,arguments);if(t==='2d'&&c&&this.__soft===undefined)this.__soft=soft(c);else if(/webgl/.test(t))this.__soft=false;return c;};
 P.drawImage=function(im){if(R.on){(this.__from||=new Set()).add(kind(im));}return d0.apply(this,arguments);};
 const who=()=>{for(const l of new Error().stack.split('\n').slice(3)){const m=/at (?:new )?(\S+) .*?([^\/ (]+?):(\d+):\d+\)?$/.exec(l);if(m)return m[1]+':'+m[3];}return'?';};
 P.getImageData=function(){if(!R.on)return g0.apply(this,arguments);const t=performance.now(),r=g0.apply(this,arguments),ms=performance.now()-t,k=[...(this.__from||['그린 것 없음'])].join('+')+' → '+(soft(this)?'읽기용':'보통')+' '+this.canvas.width+'x'+this.canvas.height+' | '+who();this.__from=null;const a=R.by[k]||=[0,0,0];a[0]++;a[1]+=ms;a[2]=Math.max(a[2],ms);return r;};
 R.take=()=>{const o=Object.entries(R.by).sort((a,b)=>b[1][1]-a[1][1]).slice(0,60).map(([k,a])=>[k,a[0],+a[1].toFixed(1),+a[2].toFixed(1)]);R.by={};return o;};
 R.bench=async()=>{const out={},wait=()=>new Promise(k=>requestAnimationFrame(()=>setTimeout(k,30))),paths=[...imageCache].filter(([k,r])=>r?.ready&&r.image instanceof HTMLImageElement&&r.image.naturalWidth*r.image.naturalHeight>2e5).slice(0,24),mk=(w,h,o)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return c0.call(v,'2d',o);};
  const T=async(name,items,f)=>{const a=[];for(const x of items){await wait();const t=performance.now();await f(x);a.push(performance.now()-t);}a.sort((p,q)=>p-q);out[name]=a.length?{n:a.length,mid:+a[a.length>>1].toFixed(2),max:+a.at(-1).toFixed(2)}:null;};
  const S=mk(64,64,{willReadFrequently:true}),G=mk(64,64),read=(g,im,w,h)=>{g.clearRect(0,0,64,64);d0.call(g,im,0,0,w,h,0,0,64,64);return g0.call(g,0,0,64,64).data[3];};
  const rows=[];for(const [k,r] of paths){try{const im=new Image();im.crossOrigin='anonymous';/* 공개판 그림은 다른 주소(CDN)에서 온다. 이것이 없으면 캔버스가 막혀 읽지 못한다 */im.src=r.image.currentSrc||r.image.src;await im.decode();const blob=await(await fetch(im.src,{cache:'force-cache'})).blob();rows.push({im,blob,w:im.naturalWidth,h:im.naturalHeight,bm:await createImageBitmap(blob)});}catch(_){}}
  out['그림 크기']=rows.map(r=>r.w+'x'+r.h).slice(0,8);
  await T('아무것도 안 그리고 읽기(읽기용)',rows,()=>g0.call(S,0,0,64,64).data[3]);
  await T('img 처음 → 읽기용',rows,r=>read(S,r.im,r.w,r.h));await T('img 두 번째 → 읽기용',rows,r=>read(S,r.im,r.w,r.h));
  await T('bitmap → 읽기용',rows,r=>read(S,r.bm,r.w,r.h));await T('bitmap 두 번째 → 읽기용',rows,r=>read(S,r.bm,r.w,r.h));
  await T('bitmap → 보통 캔버스',rows,r=>read(G,r.bm,r.w,r.h));
  for(const r of rows){r.gc=mk(r.w,r.h);d0.call(r.gc,r.bm,0,0);}await T('그래픽카드 캔버스 → 읽기용',rows,r=>read(S,r.gc.canvas,r.w,r.h));await T('그래픽카드 캔버스 두 번째 → 읽기용',rows,r=>read(S,r.gc.canvas,r.w,r.h));
  const W=new Worker(URL.createObjectURL(new Blob(["onmessage=async e=>{const b=await createImageBitmap(e.data),c=new OffscreenCanvas(64,64),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,b.width,b.height,0,0,64,64);const d=g.getImageData(0,0,64,64);b.close();postMessage(d.data.buffer,[d.data.buffer]);};"])));
  await T('다른 일꾼에게 맡겨 돌려받기까지',rows,r=>new Promise(k=>{W.onmessage=k;W.postMessage(r.blob);}));W.terminate();for(const r of rows){r.bm.close();r.gc.canvas.width=0;}return out;};
})()
