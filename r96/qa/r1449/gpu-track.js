// R1449 GPU 자원 추적기(검사 전용 — 게임에 싣지 않는다). addInitScript 로 게임보다 먼저 넣는다.
//  WebGL 문맥마다 텍스처·버퍼·렌더버퍼·프레임버퍼·프로그램을 만들기/크기 정하기/지우기로 추적해 추정 바이트를 낸다.
//  2D 캔버스(화면 밖 포함)는 약한 참조로 모아 살아 있는 것의 화소 합을 낸다(크롬은 가속 2D 캔버스도 GPU 메모리를 쓴다).
//  window.__gpu1449.snap() → {gl:{ctx,lost,tex:{n,mb},buf:{n,mb},rb:{n,mb},fbo,prog},c2d:{n,mb,big},total,top:[…큰 텍스처·출처…]}
(()=>{'use strict';
if(window.__gpu1449)return;
const MB=1048576,T=window.__gpu1449={ctxs:[],made:{webgl:0,c2d:0},lost:0,restored:0,canv:[]};
// 내부 형식별 화소당 바이트(모르는 것은 4)
const BPP={0x8229:1,0x822B:2,0x8051:3,0x8058:4,0x8C43:4,0x881A:8,0x8814:16,0x881B:6,0x8815:12,0x81A5:2,0x81A6:3,0x8CAC:4,0x88F0:4,0x8CAD:5,0x8D62:2,0x8056:2,0x8057:2,0x1907:3,0x1908:4,0x1909:1,0x190A:2,0x1906:1,0x1902:4};
const bpp=f=>BPP[f]||4;
const srcOf=s=>{try{if(!s)return 'data';if(typeof s.src==='string'&&s.src)return 'img:'+s.src.replace(/^https?:\/\/[^/]+\//,'').split('?')[0].slice(-90);if(s.tagName==='CANVAS'||(typeof OffscreenCanvas!=='undefined'&&s instanceof OffscreenCanvas))return 'canvas:'+(s.id||s.__gpuTag||'')+':'+s.width+'x'+s.height;if(s.tagName==='VIDEO')return 'video';if(typeof ImageBitmap!=='undefined'&&s instanceof ImageBitmap)return 'bitmap';if(s.data)return 'imagedata';return 'data';}catch(_){return '?';}};
function track(gl,canvas){const c={gl,canvas,tex:new Map(),bound:new Map(),unit:0x84C0,buf:new Map(),bb:new Map(),rb:new Map(),rbb:null,fbo:new Set(),prog:new Set(),lost:false};T.ctxs.push(c);T.made.webgl++;
 try{canvas.addEventListener&&canvas.addEventListener('webglcontextlost',()=>{c.lost=true;T.lost++;});canvas.addEventListener&&canvas.addEventListener('webglcontextrestored',()=>{c.lost=false;T.restored++;});}catch(_){}
 const w=(name,f)=>{const o=gl[name];if(typeof o!=='function')return;const b=o.bind(gl);gl[name]=function(...a){return f(b,a);};};
 w('createTexture',(b)=>{const x=b();if(x)c.tex.set(x,{bytes:0,w:0,h:0,src:''});return x;});
 w('deleteTexture',(b,a)=>{c.tex.delete(a[0]);return b(...a);});
 w('activeTexture',(b,a)=>{c.unit=a[0];return b(...a);});
 w('bindTexture',(b,a)=>{c.bound.set(c.unit+':'+a[0],a[1]);return b(...a);});
 const cur=tg=>c.tex.get(c.bound.get(c.unit+':'+(tg>=0x8515&&tg<=0x851A?0x8513:tg)));
 const set=(tg,wd,ht,d,f,mip,src)=>{const m=cur(tg);if(!m)return;const cube=tg>=0x8515&&tg<=0x851A||tg===0x8513?6:1;const by=wd*ht*(d||1)*bpp(f)*cube*(mip?4/3:1);if(by>=m.bytes){m.bytes=by;m.w=wd;m.h=ht;m.f=f;if(src)m.src=src;}};
 w('texImage2D',(b,a)=>{try{if(a[1]===0){if(a.length>=9)set(a[0],a[3],a[4],1,a[2],false,srcOf(a[8]));else{const s=a[a.length-1];set(a[0],s?.naturalWidth||s?.videoWidth||s?.width||0,s?.naturalHeight||s?.videoHeight||s?.height||0,1,a[2],false,srcOf(s));}}}catch(_){}return b(...a);});
 w('texSubImage2D',(b,a)=>{try{const m=cur(a[0]);if(m&&!m.src)m.src=srcOf(a[a.length-1]);}catch(_){}return b(...a);});
 w('texStorage2D',(b,a)=>{try{set(a[0],a[3],a[4],1,a[2],a[1]>1);}catch(_){}return b(...a);});
 w('texImage3D',(b,a)=>{try{if(a[1]===0)set(a[0],a[3],a[4],a[5],a[2],false);}catch(_){}return b(...a);});
 w('texStorage3D',(b,a)=>{try{set(a[0],a[3],a[4],a[5],a[2],a[1]>1);}catch(_){}return b(...a);});
 w('compressedTexImage2D',(b,a)=>{try{if(a[1]===0){const m=cur(a[0]);if(m){m.bytes=Math.max(m.bytes,a[3]*a[4]);m.w=a[3];m.h=a[4];}}}catch(_){}return b(...a);});
 w('generateMipmap',(b,a)=>{try{const m=cur(a[0]);if(m&&!m.mip){m.mip=1;m.bytes*=4/3;}}catch(_){}return b(...a);});
 w('createBuffer',(b)=>{const x=b();if(x)c.buf.set(x,0);return x;});
 w('deleteBuffer',(b,a)=>{c.buf.delete(a[0]);return b(...a);});
 w('bindBuffer',(b,a)=>{c.bb.set(a[0],a[1]);return b(...a);});
 w('bufferData',(b,a)=>{try{const x=c.bb.get(a[0]);if(x)c.buf.set(x,typeof a[1]==='number'?a[1]:(a[1]?.byteLength||0));}catch(_){}return b(...a);});
 w('createRenderbuffer',(b)=>{const x=b();if(x)c.rb.set(x,0);return x;});
 w('deleteRenderbuffer',(b,a)=>{c.rb.delete(a[0]);return b(...a);});
 w('bindRenderbuffer',(b,a)=>{c.rbb=a[1];return b(...a);});
 w('renderbufferStorage',(b,a)=>{try{if(c.rbb)c.rb.set(c.rbb,a[2]*a[3]*bpp(a[1]));}catch(_){}return b(...a);});
 w('renderbufferStorageMultisample',(b,a)=>{try{if(c.rbb)c.rb.set(c.rbb,a[3]*a[4]*bpp(a[2])*Math.max(1,a[1]));}catch(_){}return b(...a);});
 w('createFramebuffer',(b)=>{const x=b();if(x)c.fbo.add(x);return x;});
 w('deleteFramebuffer',(b,a)=>{c.fbo.delete(a[0]);return b(...a);});
 w('createProgram',(b)=>{const x=b();if(x)c.prog.add(x);return x;});
 w('deleteProgram',(b,a)=>{c.prog.delete(a[0]);return b(...a);});
}
// 캔버스를 처음 2D 로 쓴 스크립트(호출 스택에서 이 추적기 다음 줄의 파일 이름)
const owner=()=>{const L=String(new Error().stack||'').split('\n').slice(2);for(const l of L){const m=/\/([\w.-]+\.(?:js|html))(?:\?[^:]*)?:(\d+)/.exec(l);if(m&&m[1]!=='gpu-track.js')return m[1];}return location.pathname.endsWith('/')?'index.html':'?';};
const seenGl=new WeakSet(),seen2d=new WeakSet();
const hook=C=>{if(!C)return;const g=C.prototype.getContext;C.prototype.getContext=function(t,...a){const x=g.call(this,t,...a);
 try{const k=String(t);if(x&&/^(webgl2?|experimental-webgl)$/.test(k)){if(!seenGl.has(x)){seenGl.add(x);track(x,this);}}
  else if(x&&k==='2d'&&!seen2d.has(this)){seen2d.add(this);T.made.c2d++;T.canv.push(new WeakRef(this));try{this.__gpuTag=owner();}catch(_){}}}catch(_){}
 return x;};};
hook(window.HTMLCanvasElement);hook(window.OffscreenCanvas);
T.snap=(topN=0)=>{const sum=(it)=>{let b=0,n=0;for(const v of it){b+=typeof v==='number'?v:v.bytes;n++;}return {n,mb:+(b/MB).toFixed(1)};};
 const gl={ctx:0,lost:T.lost,restored:T.restored,made:T.made.webgl,tex:{n:0,mb:0},buf:{n:0,mb:0},rb:{n:0,mb:0},fbo:0,prog:0};const all=[];
 for(const c of T.ctxs){let dead=false;try{dead=c.gl.isContextLost();}catch(_){dead=true;}if(dead)continue;gl.ctx++;
  for(const [k,o] of [['tex',c.tex.values()],['buf',c.buf.values()],['rb',c.rb.values()]]){const s=sum(o);gl[k].n+=s.n;gl[k].mb=+(gl[k].mb+s.mb).toFixed(1);}
  gl.fbo+=c.fbo.size;gl.prog+=c.prog.size;if(topN)for(const m of c.tex.values())all.push(m);}
 let n=0,px=0,big=0;const keep=[];for(const r of T.canv){const cv=r.deref();if(!cv)continue;keep.push(r);const p=(cv.width|0)*(cv.height|0);if(p>0){n++;px+=p;if(p>big)big=p;}}T.canv=keep;
 const c2d={n,made:T.made.c2d,mb:+(px*4/MB).toFixed(1),bigMB:+(big*4/MB).toFixed(1)};
 if(topN){const by=new Map();for(const r of keep){const cv=r.deref();if(!cv)continue;const k=cv.__gpuTag||'?';const o=by.get(k)||{src:k,n:0,mb:0,dom:0};o.n++;o.mb+=cv.width*cv.height*4/MB;if(cv.isConnected)o.dom++;by.set(k,o);}c2d.byOwner=[...by.values()].sort((a,b)=>b.mb-a.mb).slice(0,topN).map(o=>({...o,mb:+o.mb.toFixed(1)}));}
 const out={gl,c2d,glMB:+(gl.tex.mb+gl.buf.mb+gl.rb.mb).toFixed(1),totalMB:+(gl.tex.mb+gl.buf.mb+gl.rb.mb+c2d.mb).toFixed(1)};
 if(topN){const by=new Map();for(const m of all){const k=(m.src||'?').replace(/:\d+x\d+$/,'');const o=by.get(k)||{src:k,n:0,mb:0};o.n++;o.mb+=m.bytes/MB;by.set(k,o);}
  out.top=[...all].sort((a,b)=>b.bytes-a.bytes).slice(0,topN).map(m=>({mb:+(m.bytes/MB).toFixed(1),w:m.w,h:m.h,src:m.src}));
  out.bySrc=[...by.values()].sort((a,b)=>b.mb-a.mb).slice(0,topN).map(o=>({...o,mb:+o.mb.toFixed(1)}));
  const kinds={};for(const m of all){const k=(m.src||'?').split(':')[0];kinds[k]=+((kinds[k]||0)+m.bytes/MB).toFixed(1);}out.kinds=kinds;}
 return out;};
})();
