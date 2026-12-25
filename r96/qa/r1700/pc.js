/* 실제 PC 의 브라우저에서 공개판을 띄워 재는 도구(README '실제 PC 에서 재기').
   같은 주소의 가벼운 파일(예: /m0/hit-center-r259.js)을 연 뒤 이 파일을 받아 (0,eval)(글)(설정) 으로 부른다.
   설정: ls = 저장소 처음 값, sha·files = 공개판에서 바꿔 끼울 덧씌우기(그 커밋의 r96/client-source), engine = index.html 글 바꾸기 [[옛 글, 새 글]], page = true 면 index.html 과 dist/phase1.js 도 그 커밋 것으로.
   사용자의 저장을 건드리지 않게 localStorage·sessionStorage 를 메모리로 바꿔 둔다. */
(async({ls={},sha='',files=[],engine=[],page=false,base='https://kjb7876-lang.github.io/m0/'}={})=>{
const BASE=base,LS=ls;
const RAW='https://raw.githubusercontent.com/kjb7876-lang/m0/'+sha+'/r96/',fresh=async u=>{const q=await fetch(u);if(!q.ok)throw Error(u+' '+q.status);return q.text();},blob=t=>URL.createObjectURL(new Blob([t],{type:'text/javascript'}));
let h=page?await fresh(RAW+'runtime-text/index.html'):await (await fetch(BASE+'index.html',{cache:'no-cache'})).text();
if(page){const tag='src="./dist/phase1.js?r88=1"';if(h.split(tag).length!==2)throw Error('태그 없음 phase1');const u=blob(await fresh(RAW+'runtime-text/dist/phase1.js'));h=h.replace(tag,()=>'src="'+u+'"');}
for(const n of files){const tag='src="./'+n+'"';if(h.split(tag).length!==2)throw Error('태그 없음 '+n);const u=blob(await fresh(RAW+'client-source/'+n));h=h.replace(tag,()=>'src="'+u+'"');}
for(const [a,b] of engine){if(h.split(a).length!==2)throw Error('엔진 글 없음 '+a.slice(0,60));h=h.replace(a,()=>b);}
const boot=function(LS){
 const m=new Map(Object.entries(LS)),api={getItem:k=>m.has(k+'')?m.get(k+''):null,setItem:(k,v)=>{m.set(k+'',v+'');},removeItem:k=>{m.delete(k+'');},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null};
 const mk=()=>new Proxy({},{get:(t,k)=>k==='length'?m.size:k in api?api[k]:typeof k==='string'&&m.has(k)?m.get(k):undefined,set:(t,k,v)=>{m.set(k+'',v+'');return true;},has:(t,k)=>k in api||m.has(k+''),deleteProperty:(t,k)=>{m.delete(k+'');return true;},ownKeys:()=>[...m.keys()],getOwnPropertyDescriptor:(t,k)=>m.has(k)?{value:m.get(k),writable:true,enumerable:true,configurable:true}:undefined});
 for(const n of ['localStorage','sessionStorage'])Object.defineProperty(window,n,{configurable:true,value:mk()});
 for(const n of ['setItem','removeItem','clear'])Storage.prototype[n]=()=>{};
 window.__wd=false;Object.defineProperty(Navigator.prototype,'webdriver',{configurable:true,get:()=>window.__wd});
 const P=window.__pc={errs:[],log:[],out:[],raf:[],cpu:[],gpu:[],long:[],curtain:[],read:{n:0,ms:0,max:0},up:{n:0,ms:0,max:0}};
 addEventListener('error',e=>P.errs.push(String(e.error?.stack||e.message).slice(0,200)));addEventListener('unhandledrejection',e=>P.errs.push('p '+String(e.reason?.message||e.reason).slice(0,200)));
 try{HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('muted','NotAllowedError'));};}catch(_){}
 const time=(o,k,row,want)=>{const f=o[k];o[k]=function(...a){if(!on||!want(a))return f.apply(this,a);const t=performance.now(),r=f.apply(this,a),d=performance.now()-t,q=P[row];q.n++;q.ms+=d;q.max=Math.max(q.max,d);return r;};};
 time(CanvasRenderingContext2D.prototype,'getImageData','read',()=>true);for(const k of ['texImage2D','texSubImage2D'])time(WebGL2RenderingContext.prototype,k,'up',a=>a.at(-1) instanceof HTMLImageElement);
 const R=window.requestAnimationFrame.bind(window);let q=[],sched=false,last=0,gl=null,ext=null,pend=[],on=false;P.on=v=>{on=v;};
 // 한 화면의 콜백을 모아 돌려 그 사이 걸린 시간(자바스크립트)과 그래픽 카드 시간을 함께 잰다
 let id=1;const live=new Map();const pump=t=>{sched=false;const now=performance.now();if(on&&last)P.raf.push(now-last);last=now;const run=[...live];live.clear();let Q=null;
  if(on&&!gl){const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;gl=r?.renderer?.getContext?.()||null;ext=gl&&gl.getExtension('EXT_disjoint_timer_query_webgl2');P.timer=!!ext;}
  if(on&&ext&&pend.length<8){try{Q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,Q);}catch(_){Q=null;}}
  for(const [,f] of run){try{f(t);}catch(e){P.errs.push(String(e.stack||e).slice(0,200));}}
  if(Q){try{gl.endQuery(ext.TIME_ELAPSED_EXT);pend.push(Q);}catch(_){}}
  if(on)P.cpu.push(performance.now()-now);
  while(pend.length&&gl.getQueryParameter(pend[0],gl.QUERY_RESULT_AVAILABLE)){const x=pend.shift();if(!gl.getParameter(ext.GPU_DISJOINT_EXT))P.gpu.push(gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6);gl.deleteQuery(x);}
 };
 window.requestAnimationFrame=f=>{const n=id++;live.set(n,f);if(!sched){sched=true;R(pump);}return n;};window.cancelAnimationFrame=n=>{live.delete(n);};
 new PerformanceObserver(l=>{for(const e of l.getEntries())if(on)P.long.push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({entryTypes:['longtask']});
 let up=false;new MutationObserver(()=>{const v=!!document.getElementById('r1138Curtain');if(v!==up){up=v;P.curtain.push([v,performance.now()]);}}).observe(document,{childList:true,subtree:true});
 const W=ms=>new Promise(k=>setTimeout(k,ms)),until=async(f,ms=120000)=>{const t=performance.now();while(performance.now()-t<ms){let v;try{v=f();}catch(_){}if(v)return v;await W(60);}throw Error('기다리다 못 봄 '+String(f).slice(0,80));},vis=s=>{const e=document.querySelector(s);return !!e&&!e.disabled&&e.offsetParent!==null;};
 const G=c=>(0,eval)(c),skip=()=>G("for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);0");
 const qn=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?+s[Math.floor((s.length-1)*p)].toFixed(1):null;},sum=a=>a.reduce((x,y)=>x+y,0);
 P.boot=async()=>{const t0=performance.now();await until(()=>G('booted')&&vis('#campaignNew54'),600000);/* 첫 접속은 덧씌우기 670여 개를 하나씩 받느라 2분을 넘긴다 */P.log.push(['title',Math.round(performance.now()-t0)]);await W(3000);window.__wd=true;document.querySelector('#campaignNew54').click();await until(()=>G('started')||vis('#slotConfirmR73'));if(!G('started'))document.querySelector('#slotConfirmR73').click();await until(()=>G('started&&!loading'));skip();await window.__STORYWORLD_CHEAT777__.activate('777');await until(()=>G('!loading'));skip();
  setInterval(()=>{try{G("if(storyScene){for(let i=0;i<200&&storyScene;i++)advanceScene();}else if(modal&&!loading)closePanel(true);guide=true;auto=true;player.hp=maxHP();player.invincible=1e9;0");}catch(_){}},150);P.ready=1;};
 P.info=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,i=r?.renderer?.info;let tex=0,texB=0;const seen=new Set();return{active:window.__STORYWORLD_PHASE1__?.controller?.state?.active,tex:i?.memory.textures,geo:i?.memory.geometries,prog:i?.programs?.length,calls:i?.render.calls,tri:i?.render.triangles,heap:Math.round(performance.memory.usedJSHeapSize/1e6),perf:(()=>{try{return G("JSON.stringify([window.__STORYWORLD_PERF7_R1043__?.inspect?.()?.tier??window.__STORYWORLD_PERF7_R1043__?.tier?.()])");}catch(e){return String(e).slice(0,40);}})(),px:r?.renderer?.getPixelRatio?.(),cv:[r?.renderer?.domElement?.width,r?.renderer?.domElement?.height]};};
 P.zone=async(z,ms=15000,tag='')=>{on=false;P.curtain.length=0;const t0=performance.now();let okv=false;for(let i=0;i<60&&G('room.id')!==z;i++){okv=await G('enterRegion')(z,null,{layer:'STORY',restore:true});if(G('room.id')!==z)await W(200);}const rdy=performance.now();await until(()=>!document.getElementById('r1138Curtain')&&G('!loading'));const c=P.curtain.filter(v=>!v[0]).at(-1),lift=c?c[1]:rdy;
  P.raf.length=P.cpu.length=P.gpu.length=P.long.length=0;P.read={n:0,ms:0,max:0};P.up={n:0,ms:0,max:0};last=0;on=true;await W(ms);on=false;const g=P.raf;const e={split:(()=>{try{return window.__STORYWORLD_SPLIT_DRAW_R2091__?.inspect()||null;}catch(_){return null;}})(),z,tag,ok:okv,zone:G('room.id'),wait:Math.round(lift-t0),n:g.length,fps:+(g.length/(sum(g)/1000)).toFixed(1),p50:qn(g,.5),p95:qn(g,.95),p99:qn(g,.99),max:qn(g,1),over50:g.filter(x=>x>50).length,stall:Math.round(sum(g.filter(x=>x>50))),cpu50:qn(P.cpu,.5),cpu95:qn(P.cpu,.95),cpu99:qn(P.cpu,.99),cpuMax:qn(P.cpu,1),cpuAvg:+(sum(P.cpu)/P.cpu.length).toFixed(1),read:P.read,up:P.up,gpu50:qn(P.gpu,.5),gpu95:qn(P.gpu,.95),long:P.long.map(v=>v[1]).sort((a,b)=>b-a).slice(0,6),en:G('room.enemies.filter(e=>e.hp>0).length'),boss:!!G('room.enemies.find(e=>e.hp>0&&(e.boss||e.midboss))'),i:P.info(),vis:document.visibilityState};P.out.push(e);return e;};
 P.run=async(zones,ms=12000,tag='')=>{for(const z of zones)try{await P.zone(z,ms,tag);}catch(e){P.errs.push(z+' '+e.message);}P.done=1;return P.out;};
 P.boot().catch(e=>P.errs.push('boot '+e.message));
};
h=h.replace(/<script src=/g,'<script charset="utf-8" src=');/* 글자표를 알려 주지 않는 로컬 서버에서도 한글이 깨지지 않게 */
h=h.replace('<head>','<head><base href="'+BASE+'"><script>('+boot+')('+JSON.stringify(LS)+')<\/script>');
document.open();document.write(h);document.close();return 'ok';})
