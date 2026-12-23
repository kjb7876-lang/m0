(()=>{'use strict';
if(window.__pf)return;
const Q=window.__pfCfg||{};const now=window.__vt?window.__vt.R.pn:performance.now.bind(performance);// 가상 시계 아래서도 걸린 시간은 진짜 시계로
const P=window.__pf={c:{},t:{},frames:[],lt:[],raf:{},net:[],cv:{},on:true,maxFrames:20000};
const inc=(k,n=1)=>{P.c[k]=(P.c[k]||0)+n;};const tm=(k,d)=>{P.t[k]=(P.t[k]||0)+d;};
try{new PerformanceObserver(l=>{for(const e of l.getEntries())P.lt.push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({type:'longtask',buffered:true});}catch(_){}
// rAF: 장면 묶음별 총 시간
const raf0=window.requestAnimationFrame.bind(window);let curStamp=-1,cur=null;
const label=new WeakMap();
window.requestAnimationFrame=function(cb){if(typeof cb!=='function')return raf0(cb);
 return raf0(function(t){const s=now();if(t!==curStamp){if(cur)done(cur);curStamp=t;cur={t,main:0,all:0,start:s,end:s,n:0,c0:snapC()};}
  try{return cb(t);}finally{const e=now(),d=e-s;cur.all+=d;cur.n++;cur.end=e;if(cb.name==='frame')cur.main+=d;}});};
const KEYS=['draw','inst','texImg','texSub','texPx','compile','link','gid','gidPx','mkcv','bufData','bufSub','readPx','imgNew','lsSet','err'];
function snapC(){const o={};for(const k of KEYS)o[k]=P.c[k]||0;return o;}
function done(f){const c1=snapC(),d={};for(const k of KEYS){const v=c1[k]-f.c0[k];if(v)d[k]=v;}if(P.frames.length<P.maxFrames)P.frames.push([+f.t.toFixed(1),+f.main.toFixed(2),+f.all.toFixed(2),f.n,d]);}
// WebGL
const G=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;
if(G){const wrap=(n,f)=>{const o=G[n];if(typeof o==='function')G[n]=f(o);};
 for(const n of ['drawArrays','drawElements','drawRangeElements'])wrap(n,o=>function(...a){inc('draw');if(Q.nullgl)return;return o.apply(this,a);});
 for(const n of ['drawArraysInstanced','drawElementsInstanced'])wrap(n,o=>function(...a){inc('draw');inc('inst');if(Q.nullgl)return;return o.apply(this,a);});
 for(const n of ['clear','blitFramebuffer'])wrap(n,o=>function(...a){inc(n);if(Q.nullgl)return;return o.apply(this,a);});
 const area=a=>{const s=a[a.length-1];if(a.length>=9&&!(s&&(s.width||s.naturalWidth)))return a[4]*a[5]||0;const w=s?.naturalWidth||s?.videoWidth||s?.width||0,h=s?.naturalHeight||s?.videoHeight||s?.height||0;return w*h;};
 wrap('texImage2D',o=>function(...a){const s=now();try{return o.apply(this,a);}finally{inc('texImg');let px=0;try{px=a.length>=9?(a[3]*a[4]||0):area(a);}catch(_){}inc('texPx',px);tm('tex',now()-s);}});
 wrap('texSubImage2D',o=>function(...a){const s=now();try{return o.apply(this,a);}finally{inc('texSub');let px=0;try{px=area(a);}catch(_){}inc('texPx',px);tm('tex',now()-s);}});
 wrap('texStorage2D',o=>function(...a){inc('texStorage');return o.apply(this,a);});
 wrap('generateMipmap',o=>function(...a){inc('mip');return o.apply(this,a);});
 wrap('compileShader',o=>function(...a){inc('compile');const s=now();try{return o.apply(this,a);}finally{tm('compile',now()-s);}});
 wrap('linkProgram',o=>function(...a){inc('link');const s=now();try{return o.apply(this,a);}finally{tm('link',now()-s);}});
 for(const n of ['getProgramParameter','getProgramInfoLog','getShaderInfoLog','getShaderParameter','getActiveUniform','getError'])wrap(n,o=>function(...a){inc(n);const s=now();try{return o.apply(this,a);}finally{tm('glsync',now()-s);}});
 wrap('bufferData',o=>function(...a){inc('bufData');return o.apply(this,a);});wrap('bufferSubData',o=>function(...a){inc('bufSub');return o.apply(this,a);});
 wrap('readPixels',o=>function(...a){inc('readPx');const s=now();try{return o.apply(this,a);}finally{tm('readPx',now()-s);}});
 wrap('createVertexArray',o=>function(...a){inc('vao');return o.apply(this,a);});wrap('deleteTexture',o=>function(...a){inc('texDel');return o.apply(this,a);});wrap('createTexture',o=>function(...a){inc('texNew');return o.apply(this,a);});
}
// 2D
const src=()=>{const L=String(new Error().stack||'').split('\n').slice(3);for(const l of L){const m=/\/([\w.-]+\.(?:js|html))(?:\?[^:]*)?:(\d+)/.exec(l);if(m&&m[1]!=='probe.js')return m[1]+':'+m[2];const n=/\/m0\/:(\d+)/.exec(l);if(n)return 'index:'+n[1];}return '?';};
P.gidBy={};P.cvBy={};
for(const C of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D]){if(!C)continue;const g=C.prototype.getImageData;C.prototype.getImageData=function(...a){const s=now();try{return g.apply(this,a);}finally{const d=now()-s;inc('gid');inc('gidPx',(a[2]*a[3])|0);tm('gid',d);if(Q.src){const k=src();const o=P.gidBy[k]||(P.gidBy[k]={n:0,px:0,ms:0});o.n++;o.px+=a[2]*a[3];o.ms+=d;}}};}
const ce=Document.prototype.createElement;Document.prototype.createElement=function(n,...r){const e=ce.call(this,n,...r);if(/^canvas$/i.test(n)){inc('mkcv');if(Q.src){const k=src();P.cvBy[k]=(P.cvBy[k]||0)+1;}}else if(/^img$/i.test(n))inc('imgNew');else inc('mkel');return e;};
// 이미지·요청
const ds=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');P.img={};Object.defineProperty(HTMLImageElement.prototype,'src',{...ds,set(v){try{const s=String(v);if(!/^(data|blob):/.test(s)){inc('imgSrc');P.img[s]=(P.img[s]||0)+1;}else inc('imgData');}catch(_){}return ds.set.call(this,v);}});
const f0=window.fetch;P.fetch={};if(f0)window.fetch=function(u,...r){try{const s=String(u?.url||u);inc('fetch');P.fetch[s]=(P.fetch[s]||0)+1;}catch(_){}return f0.call(this,u,...r);};
const ls=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const s=now();try{return ls.call(this,k,v);}finally{const d=now()-s;inc('lsSet');inc('lsBytes',String(v).length);tm('ls',d);}};
P.reset=()=>{P.frames.length=0;P.c={};P.t={};P.lt.length=0;P.gidBy={};P.cvBy={};P.img={};P.fetch={};P.t0=now();P.g0=typeof time==='number'?time:0;cur=null;curStamp=-1;};
const q=(a,p)=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor((s.length-1)*p))];};
P.sum=()=>{const F=P.frames,m=F.map(f=>f[1]),al=F.map(f=>f[2]),gap=[];for(let i=1;i<F.length;i++)gap.push(F[i][0]-F[i-1][0]);const n=F.length||1,per={};for(const k in P.c)per[k]=+(P.c[k]/n).toFixed(2);
 return {n:F.length,sec:+((now()-(P.t0||0))/1000).toFixed(1),game:+((typeof time==='number'?time:0)-(P.g0||0)).toFixed(1),main:{p50:q(m,.5),p90:q(m,.9),p99:q(m,.99),max:q(m,1),mean:+(m.reduce((a,b)=>a+b,0)/n).toFixed(2)},all:{p50:q(al,.5),p90:q(al,.9),p99:q(al,.99),max:q(al,1)},gap:{p50:+q(gap,.5).toFixed(1),p90:+q(gap,.9).toFixed(1),p99:+q(gap,.99).toFixed(1),max:+q(gap,1).toFixed(1)},over50:m.filter(v=>v>50).length,over100:m.filter(v=>v>100).length,lt:P.lt.length,ltSum:P.lt.reduce((a,x)=>a+x[1],0),ltMax:P.lt.reduce((a,x)=>Math.max(a,x[1]),0),per,ms:Object.fromEntries(Object.entries(P.t).map(([k,v])=>[k,+v.toFixed(1)])),c:{...P.c}};};
})();
