// R1700 가상 시계(측정·전후 비교 전용, 게임에는 안 실림).
//  처음에는 진짜 시계로 그대로 흐른다(불러오기·지역 진입). __vt.enter(seed) 뒤로는 시계·타이머·화면 갱신·난수가 모두 여기서만 흘러서
//  __vt.step(ms) 를 부를 때마다 정확히 그만큼 진행한다 → 느린 기계에서도 '초당 60장면일 때 한 장면에 드는 계산'을 재고,
//  같은 씨앗이면 고치기 전과 후가 같은 장면을 그리므로 그림을 화소 단위로 견줄 수 있다.
(()=>{'use strict';if(window.__vt)return;
const R={raf:window.requestAnimationFrame.bind(window),caf:window.cancelAnimationFrame.bind(window),st:window.setTimeout.bind(window),ct:window.clearTimeout.bind(window),si:window.setInterval.bind(window),ci:window.clearInterval.bind(window),
 pn:performance.now.bind(performance),dn:Date.now.bind(Date),rnd:Math.random,ric:window.requestIdleCallback?window.requestIdleCallback.bind(window):null,cic:window.cancelIdleCallback?window.cancelIdleCallback.bind(window):null,Date:window.Date};
const V=window.__vt={on:false,R,now:0,stats:{timers:0,rafs:0,idles:0,errors:[]}};
let id=1e6,skew=0;// skew = 가상 시계가 진짜보다 뒤처진 만큼(다시 진짜로 돌아가도 시간이 거꾸로 가지 않게)
const timers=new Map(),rafs=new Map(),idles=new Map();
const vnow=()=>V.on?V.now:R.pn()-skew;let epoch=R.dn()-R.pn();
performance.now=()=>vnow();
const err=e=>{V.stats.errors.push(String(e&&e.stack||e).slice(0,300));if(V.stats.errors.length>50)V.stats.errors.shift();R.st(()=>{throw e;},0);};
// ---- 타이머: 진짜 시계일 때도 이 목록을 거쳐서, 불러오는 동안 걸어 둔 반복도 가상 시계로 넘어온다
const arm=t=>{t.h=R.st(()=>{t.h=0;if(V.on)return;fire(t);},Math.max(0,t.due-vnow()));};
function fire(t){if(!timers.has(t.id))return;if(t.every!=null){t.due=Math.max(t.due+t.every,vnow()+(V.on?0:0));if(!V.on)arm(t);}else timers.delete(t.id);V.stats.timers++;try{typeof t.f==='function'?t.f(...t.a):(0,eval)(String(t.f));}catch(e){err(e);}}
const add=(f,d,a,every)=>{const n=++id,delay=Math.max(every?1:0,+d||0),t={id:n,f,a,due:vnow()+delay,every:every?Math.max(4,delay):null,seq:n};timers.set(n,t);if(!V.on)arm(t);return n;};
const del=n=>{const t=timers.get(n);if(t){if(t.h)R.ct(t.h);timers.delete(n);}else if(n<1e6){R.ct(n);}};
window.setTimeout=(f,d,...a)=>add(f,d,a,false);window.setInterval=(f,d,...a)=>add(f,d,a,true);window.clearTimeout=del;window.clearInterval=del;
window.requestAnimationFrame=cb=>{const n=++id;if(V.on){rafs.set(n,cb);return n;}const h=R.raf(()=>{if(!rafs.has(n))return;rafs.delete(n);if(V.on){later.push(cb);return;}cb(vnow());});rafs.set(n,cb);rafH.set(n,h);return n;};
const rafH=new Map(),later=[];
window.cancelAnimationFrame=n=>{rafs.delete(n);const h=rafH.get(n);if(h!=null){R.caf(h);rafH.delete(n);}};
if(R.ric){window.requestIdleCallback=(cb,o)=>{const n=++id;if(V.on){idles.set(n,cb);return n;}const h=R.ric(d=>{if(!idles.has(n))return;idles.delete(n);if(V.on){idles.set(n,cb);return;}cb(d);},o);idles.set(n,cb);idleH.set(n,h);return n;};
 window.cancelIdleCallback=n=>{idles.delete(n);const h=idleH.get(n);if(h!=null){R.cic(h);idleH.delete(n);}};}
const idleH=new Map();
// ---- 날짜
class VDate extends R.Date{constructor(...a){if(a.length)super(...a);else super(VDate.now());}static now(){return Math.round(epoch+vnow());}}
window.Date=VDate;
// ---- 난수
const mul=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
V.calls=0;
// ---- 그림 불러오기 기다리기(두 판에서 같은 장면에 같은 그림이 준비되도록)
const pend=new Set();V.pending=pend;
const ds=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
Object.defineProperty(HTMLImageElement.prototype,'src',{...ds,set(v){const im=this;try{if(v&&!/^data:/.test(String(v))){pend.add(im);const d=()=>{pend.delete(im);im.removeEventListener('load',d);im.removeEventListener('error',d);};im.addEventListener('load',d);im.addEventListener('error',d);}}catch(_){}return ds.set.call(this,v);}});
const f0=window.fetch;let nets=0;V.nets=()=>nets;if(f0)window.fetch=function(...a){nets++;let p;try{p=f0.apply(this,a);}catch(e){nets--;throw e;}p.then(()=>{nets--;},()=>{nets--;});return p;};
// 그 밖의 비동기(응답 본문·그림 풀기·소리 풀기·글꼴)도 세어서, 다 끝난 뒤에만 다음 장면으로 간다
const track=q=>{nets++;const d=()=>{nets--;};try{q.then(d,d);}catch(_){nets--;}return q;};
const trk=(o,ks)=>{if(!o)return;for(const k of ks){const f=o[k];if(typeof f!=='function')continue;o[k]=function(...a){const r=f.apply(this,a);return r&&typeof r.then==='function'?track(r):r;};}};
trk(window.Response?.prototype,['json','text','arrayBuffer','blob','formData']);trk(window.Blob?.prototype,['text','arrayBuffer']);trk(window.HTMLImageElement?.prototype,['decode']);trk(window,['createImageBitmap']);
trk((window.BaseAudioContext||window.AudioContext)?.prototype,['decodeAudioData']);trk(window.FontFace?.prototype,['load']);trk(window.WebAssembly,['instantiate','compile','instantiateStreaming','compileStreaming']);trk(window.crypto?.subtle&&Object.getPrototypeOf(crypto.subtle),['digest']);
// 때가 된 타이머를 순서대로 돌리며 시계를 to 까지 보낸다
const flow=to=>{let guard=0;for(;;){let best=null;for(const t of timers.values())if(t.due<=to&&(!best||t.due<best.due||t.due===best.due&&t.seq<best.seq))best=t;if(!best||guard++>4000)break;if(best.due>V.now)V.now=best.due;fire(best);if(best.every!=null)best.seq=++id;}V.now=to;};
// 셰이더가 다 됐는지 묻는 값(COMPLETION_STATUS_KHR)은 기계 사정에 따라 달라진다 → 가상 시계 아래서는 늘 '다 됐음'(쓸 때 드라이버가 기다린다)
const G2=window.WebGL2RenderingContext?.prototype;if(G2){const g=G2.getProgramParameter;G2.getProgramParameter=function(p,n){return V.on&&n===0x91B1?true:g.call(this,p,n);};}
const macro=()=>new Promise(k=>R.st(k,0));
// V.live: 그림을 기다리는 동안 타이머가 진짜 시간만큼 흐른다(불러오는 화면에서 하는 일을 재려면 켠다). 끄면 기다림은 시간 0 이라 두 판의 싸움이 똑같다.
V.live=false;
V.settle=async(ms=4000,quiet=1)=>{const t0=R.pn();let last=t0;await macro();let q=0;for(;;){if(V.live){const n=R.pn();flow(V.now+n-last);last=n;}for(const im of [...pend])if(im.complete)pend.delete(im);const busy=pend.size||nets>0,need=typeof loading!=='undefined'&&loading?Math.max(quiet,20):quiet;if(busy)q=0;else if(++q>=need)break;if(R.pn()-t0>ms){V.stats.settleTimeouts=(V.stats.settleTimeouts||0)+1;break;}await new Promise(k=>R.st(k,2));}await macro();};
// fixed: 처음부터 가상 시계로 갈 때 — 시계와 날짜도 늘 같은 값에서 시작한다(판마다 달라지면 같은 장면이 안 된다)
V.enter=(seed=1,fixed=false)=>{if(V.on)return;if(fixed){V.now=1000;epoch=Date.UTC(2026,11,23);}else V.now=vnow();V.on=true;for(const t of timers.values())if(t.h){R.ct(t.h);t.h=0;}const rnd=mul(seed);Math.random=()=>{V.calls++;return rnd();};};
V.leave=()=>{if(!V.on)return;skew=R.pn()-V.now;V.on=false;Math.random=R.rnd;for(const t of timers.values())arm(t);for(const [n,cb] of [...rafs]){rafs.delete(n);window.requestAnimationFrame(cb);}for(const [n,cb] of [...idles]){idles.delete(n);window.requestIdleCallback(cb);}};
// 한 걸음: 시계를 ms 만큼 → 때가 된 타이머를 순서대로 → 화면 갱신 → 쉬는 틈. 돌려주는 값 = 진짜로 걸린 ms(타이머 / 화면 갱신 / 쉬는 틈)
V.step=(ms=1000/60)=>{const to=V.now+ms,t0=R.pn();flow(to);const t1=R.pn();const L=[...later.splice(0)];for(const [n,cb] of [...rafs]){if(!rafs.has(n))continue;rafs.delete(n);L.push(cb);}
 let main=0;for(const cb of L){const s=R.pn();V.stats.rafs++;try{cb(to);}catch(e){err(e);}if(cb.name==='frame')main+=R.pn()-s;}
 const t2=R.pn();for(const [n,cb] of [...idles]){idles.delete(n);let left=8;V.stats.idles++;try{cb({didTimeout:false,timeRemaining:()=>Math.max(0,left--)});}catch(e){err(e);}}
 const t3=R.pn();return [t1-t0,t2-t1,t3-t2,main];};
})();
