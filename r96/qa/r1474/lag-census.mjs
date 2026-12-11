// R1474 렉 원인 재기(헤드리스 크로미움, 그래픽 검증 아님) — 사용자 2026-12-11 "둘다개선"(렉·최적화 쪽).
//  지역마다 ① 들어갈 때(불러오기 시간, 들어온 뒤 4초의 긴 장면·GPU 텍스처 올림·셰이더 링크)
//           ② 머무는 동안(실제 초 W 동안 장면 간격 중앙값·상위 5%, 장면당 GL 그리기 호출, 초당 텍스처 올림)
//           ③ 메모리(GC 뒤 JS 힙, GPU 텍스처 추정 바이트 = 올린 크기×4(+밉맵 1/3), 엔진 그림 기억 해독 바이트)
//           ④ 그림 밀도(화면에 그린 크기 대비 원본 칸 크기 — 2배 넘게 큰 그림은 밉맵만 쓰이므로 절반 사본이어도 같은 모습)
//  를 잰다. 텍스처 바이트는 texStorage2D/texImage2D 크기로 센 추정이며 드라이버 실제 할당은 아니다.
//  사용: SW_URL=http://127.0.0.1:4396/site/ ZONES=ep1a08,ep1b03,dist00 W=15 TAG=off node r96/qa/r1474/lag-census.mjs
//   INIT='{"storyworld.r1474.tex":"0"}' 처럼 localStorage 초기값을 줄 수 있다(끈 판과 켠 판 비교용). OUT=파일 이면 JSON 을 쓴다.
import {createRequire} from 'node:module';import {writeFileSync} from 'node:fs';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4396/site/';const ZONES=(process.env.ZONES||'ep1a08,ep1b03,dist00').split(',');
const W=+(process.env.W||15),ENTRY=+(process.env.ENTRY||4),TAG=process.env.TAG||'run';const INIT=JSON.parse(process.env.INIT||'{}');
const VP={width:+(process.env.VW||1280),height:+(process.env.VH||720)};
const b=await chromium.launch({headless:true,args:['--enable-precise-memory-info','--js-flags=--expose-gc']});
const ctx=await b.newContext({viewport:VP,deviceScaleFactor:1});
await ctx.addInitScript(([init])=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));for(const [k,v] of Object.entries(init))localStorage.setItem(k,v);
 const S=window.__R1474P={draws:0,frames:[],tex:[],links:0,linkLog:[],live:new Map(),bound:new Map(),unit:0};
 const nameOf=x=>{try{if(!x||typeof x!=='object')return 'raw';if(x.tagName==='IMG'||x.constructor?.name==='HTMLImageElement')return 'img:'+String(x.currentSrc||x.src||'').replace(/^.*?\/(assets\/|chunks\/)/,'$1').slice(0,110);if(typeof x.getContext==='function')return 'canvas:'+(x.width+'x'+x.height);return (x.constructor?.name||'?').slice(0,12);}catch(_){return '?';}};
 for(const C of [window.WebGL2RenderingContext,window.WebGLRenderingContext])if(C){const P=C.prototype;
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=P[k];if(o)P[k]=function(...a){S.draws++;return o.apply(this,a);};}
  {const o=P.activeTexture;P.activeTexture=function(u){S.unit=u;return o.call(this,u);};}
  {const o=P.bindTexture;P.bindTexture=function(t,x){if(t===this.TEXTURE_2D)S.bound.set(S.unit,x);return o.call(this,t,x);};}
  {const o=P.deleteTexture;P.deleteTexture=function(x){S.live.delete(x);return o.call(this,x);};}
  {const o=P.generateMipmap;P.generateMipmap=function(t){const x=S.bound.get(S.unit);const r=x&&S.live.get(x);if(r)r.mip=true;return o.call(this,t);};}
  {const o=P.texStorage2D;if(o)P.texStorage2D=function(t,levels,fmt,w,h){const x=S.bound.get(S.unit);if(t===this.TEXTURE_2D&&x)S.live.set(x,{bytes:w*h*4,mip:levels>1,src:S.live.get(x)?.src||'',w,h});return o.apply(this,arguments);};}
  for(const k of ['texImage2D','texSubImage2D']){const o=P[k];if(o)P[k]=function(...a){const t0=performance.now();const v=o.apply(this,a);const d=performance.now()-t0;
   let w=0,h=0,src='raw';const el=a.find(q=>q&&typeof q==='object'&&('width' in q)&&!ArrayBuffer.isView(q));
   if(el){w=el.naturalWidth||el.videoWidth||el.width||0;h=el.naturalHeight||el.videoHeight||el.height||0;src=nameOf(el);}else if(k==='texImage2D'&&typeof a[3]==='number'){w=a[3];h=a[4];}else if(k==='texSubImage2D'&&typeof a[4]==='number'){w=a[4];h=a[5];}
   S.tex.push({k,t:t0,d,px:w*h,src});
   if(a[0]===this.TEXTURE_2D&&a[1]===0){const x=S.bound.get(S.unit);if(x){const r=S.live.get(x);if(k==='texImage2D')S.live.set(x,{bytes:w*h*4,mip:r?.mip||false,src,w,h});else if(r&&src!=='raw')r.src=src;}}
   return v;};}
  {const o=P.linkProgram;P.linkProgram=function(p){S.links++;let nm='?';try{for(const sh of this.getAttachedShaders(p)||[]){const src=this.getShaderSource(sh)||'';const m=src.match(/#define SHADER_(?:NAME|TYPE) (\S+)/);if(m){nm=m[1];break;}}}catch(_){}const t0=performance.now();const v=o.call(this,p);S.linkLog.push({t:t0,name:nm,p});return v;};const g=P.getProgramParameter;P.getProgramParameter=function(p,k){const t0=performance.now();const v=g.call(this,p,k);const d=performance.now()-t0;const r=S.linkLog.find(x=>x.p===p&&!x.done);if(r){r.done=1;r.ms=d;}return v;};}
 }
 const raf=window.requestAnimationFrame.bind(window);S.lastT=-1;S.fjs=[];S.cb=new Map();const key=f=>{let k=S.keyOf.get(f);if(!k){k=(f.name||'')+'|'+String(f).slice(0,70).replace(/\s+/g,' ');S.keyOf.set(f,k);}return k;};S.keyOf=new WeakMap();window.requestAnimationFrame=f=>raf(t=>{if(t!==S.lastT){S.lastT=t;S.frames.push(performance.now());S.fjs.push(0);if(S.frames.length>20000){S.frames.splice(0,10000);S.fjs.splice(0,10000);}}const t0=performance.now();try{return f(t);}finally{const d=performance.now()-t0;S.fjs[S.fjs.length-1]+=d;if(S.track){const k=key(f);const r=S.cb.get(k)||{n:0,ms:0,max:0};r.n++;r.ms+=d;if(d>r.max)r.max=d;S.cb.set(k,r);}}});
 S.used=new Set();{const C2=window.CanvasRenderingContext2D?.prototype;const o=C2?.drawImage;if(o)C2.drawImage=function(im){if(S.track&&im)S.used.add(im);return o.apply(this,arguments);};}
},[INIT]);
const p=await ctx.newPage();p.on('pageerror',e=>console.error('PAGEERR',String(e).slice(0,200)));
const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');
const met=async()=>{const o={};for(const x of (await cdp.send('Performance.getMetrics')).metrics)o[x.name]=x.value;return o;};
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);}).catch(()=>{});
const tBoot=Date.now();await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
const bootMs=Date.now()-tBoot;
const q=(a,f)=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(f*(s.length-1)))];};
// 그림 밀도: CommandScene.render 를 한 번 들여다본다(그리는 일은 원래대로)
async function density(){return p.evaluate(()=>{const S=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;if(!S)return null;
 return new Promise(res=>{const base=S.render;let done=false;S.render=function(cmds){if(!done){done=true;S.render=base;try{const per=new Map();for(const c of cmds){if(c.kind!=='image'||!c.points||!c.sourceRect)continue;
   const P=c.points;let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];}A=Math.abs(A)/2;if(!(A>1))continue;
   const src=c.sourceRect[2]*c.sourceRect[3],r=Math.sqrt(src/A),key=c.mutable?'(canvas)':String(c.sourcePath||'').replace(/^.*?\/(assets\/|chunks\/)/,'$1').slice(0,110);
   const row=per.get(key)||{key,minRatio:1e9,img:c.imageSize,n:0};row.minRatio=Math.min(row.minRatio,r);row.n++;per.set(key,row);}
   res([...per.values()]);}catch(e){res({error:String(e)});}}return base.apply(this,arguments);};setTimeout(()=>{if(!done){S.render=base;res(null);}},20000);});});}
const ovStats=()=>p.evaluate(()=>{const o={};for(const k of Object.getOwnPropertyNames(window)){if(!/^__STORYWORLD_.*__$/.test(k))continue;let v;try{const x=window[k];v=typeof x?.inspect==='function'?x.inspect():null;}catch(_){continue;}
 const walk=(obj,pre,d)=>{if(!obj||typeof obj!=='object'||d>2)return;for(const [a,b] of Object.entries(obj)){if(typeof b==='number'&&isFinite(b))o[pre+a]=b;else if(b&&typeof b==='object'&&!Array.isArray(b))walk(b,pre+a+'.',d+1);}};walk(v,k.replace(/^__STORYWORLD_|__$/g,'')+':',0);}return o;}).catch(()=>({}));
async function trackOn(){await p.evaluate(()=>{const S=window.__R1474P;S.used.clear();S.track=true;const CS=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.commands;if(CS&&!CS.__r1474t){CS.__r1474t=true;const base=CS.render;CS.render=function(cmds){if(S.track)for(const c of cmds)if(c.kind==='image'&&c.image){S.used.add(c.image);if(c.image.r1000Full||c.image.__storyworldStaticSource)S.usedSrc=(S.usedSrc||new Set()).add(String(c.sourcePath||''));}return base.apply(this,arguments);};}});}
async function snap(){await cdp.send('HeapProfiler.collectGarbage').catch(()=>{});const m=await met();
 const s=await p.evaluate(()=>{const S=window.__R1474P;let gpu=0,n=0;const by=[];for(const r of S.live.values()){const b=r.bytes*(r.mip?4/3:1);gpu+=b;n++;by.push([r.src,b,r.w+'x'+r.h]);}by.sort((a,b)=>b[1]-a[1]);
  let dec=0,decN=0,idle=0,idleN=0;const idleTop=[];const us=S.usedSrc||new Set();try{for(const r of imageCache.values())if(r.ready&&r.image){const b=(r.image.naturalWidth||0)*(r.image.naturalHeight||0)*4;dec+=b;decN++;const src=String(r.image.currentSrc||r.image.src||'');if(!S.used.has(r.image)&&![...us].some(u=>u&&src.endsWith(u.replace(/^.*?(assets\/)/,'$1').split(':')[0]))){idle+=b;idleN++;idleTop.push([r.path,b]);}}}catch(_){}idleTop.sort((a,b)=>b[1]-a[1]);
  const T=window.__STORYWORLD_PHASE1__?.controller?.state?.three;const info=T?.renderer?.info;const cs=T?.commands;
  return {gpuMB:+(gpu/1048576).toFixed(1),liveTex:n,top:by.slice(0,14).map(([s,b,d])=>s+' '+d+' '+(b/1048576).toFixed(1)+'MB'),
   canvasMB:+(by.filter(x=>String(x[0]).startsWith('canvas')).reduce((q,x)=>q+x[1],0)/1048576).toFixed(1),
   imageCacheN:decN,imageCacheDecodedMB:+(dec/1048576).toFixed(1),notDrawnN:idleN,notDrawnDecodedMB:+(idle/1048576).toFixed(1),notDrawnTop:idleTop.slice(0,12).map(([k,b])=>String(k).slice(0,100)+' '+(b/1048576).toFixed(1)+'MB'),three:{calls:info?.render?.calls,textures:info?.memory?.textures,geometries:info?.memory?.geometries,programs:info?.programs?.length},
   commandRows:cs?.rows?.size,commandTextures:cs?.textures?.size,r89Idle:cs?.r89Idle?.size??null,enemies:(room?.enemies||[]).filter(e=>e.hp>0).length,zone:room?.id};});
 return {...s,heapMB:+(m.JSHeapUsedSize/1048576).toFixed(1)};}
function texSum(a){const t=a;return {n:t.length,mpx:+(t.reduce((q,x)=>q+x.px,0)/1e6).toFixed(2),ms:+t.reduce((q,x)=>q+x.d,0).toFixed(1),
 canvasN:t.filter(x=>x.src.startsWith('canvas')).length,top:Object.entries(t.reduce((m,x)=>{const k=x.src;m[k]=(m[k]||0)+x.d;return m;},{})).sort((x,y)=>y[1]-x[1]).slice(0,6).map(([k,v])=>k+' '+v.toFixed(1)+'ms')};}
function profTop(P){try{const byId=new Map(P.nodes.map(n=>[n.id,n]));const cnt=new Map();for(const id of P.samples)cnt.set(id,(cnt.get(id)||0)+1);const dt=(P.endTime-P.startTime)/1000/Math.max(1,P.samples.length);const agg=new Map();let total=0;
 for(const [id,c] of cnt){const n=byId.get(id);const f=n.callFrame;const k=(f.functionName||'(anon)')+' '+String(f.url||'').replace(/^.*\//,'')+':'+f.lineNumber;if(/^\((idle|program|garbage collector)\)/.test(f.functionName)){agg.set(f.functionName,(agg.get(f.functionName)||0)+c*dt);continue;}total+=c*dt;agg.set(k,(agg.get(k)||0)+c*dt);}
 const byFile=new Map();for(const [id,c] of cnt){const f=byId.get(id).callFrame;if(/^\(/.test(f.functionName))continue;const u=String(f.url||'').replace(/^.*\//,'')||'(native)';byFile.set(u,(byFile.get(u)||0)+c*dt);}
 return {jsMs:Math.round(total),idleMs:Math.round(agg.get('(idle)')||0),programMs:Math.round(agg.get('(program)')||0),gcMs:Math.round(agg.get('(garbage collector)')||0),topSelf:[...agg].filter(([k])=>!/^\(/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+Math.round(v)+'ms'),topFiles:[...byFile].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>k+' '+Math.round(v)+'ms')};}catch(e){return {error:String(e)};}}
const out={tag:TAG,url:URL,viewport:VP,init:INIT,bootMs,zones:[]};
for(const z of ZONES){
 const t0=Date.now();const mark=await p.evaluate(()=>({tex:__R1474P.tex.length,links:__R1474P.links}));
 await p.evaluate(async z=>{await window.__STORYWORLD_CHEAT777__.go(z,'STORY');},z).catch(e=>console.log('go err',String(e).slice(0,200)));
 await p.evaluate(async()=>{const P=window.__STORYWORLD_PROGRESSION_R71__;if(P?.difficultyState?.().open){P.selectDifficulty('normal');await P.confirmDifficulty();}}).catch(()=>{});
 await p.waitForFunction(()=>!loading,null,{timeout:240000});await skip();const loadMs=Date.now()-t0;
 const live=()=>p.evaluate(()=>{try{player.invincible=1e9;auto=true;guide=true;}catch(_){}}).catch(()=>{});await live();
 // ① 들어온 직후
 await trackOn();
 const e0=await p.evaluate(()=>({f:__R1474P.frames.length,tex:__R1474P.tex.length,links:__R1474P.links,draws:__R1474P.draws,now:performance.now(),t:time}));
 await p.waitForTimeout(ENTRY*1000);await skip();
 const entry=await p.evaluate(e0=>{const S=__R1474P;const fr=S.frames.filter(t=>t>=e0.now);const iv=fr.slice(1).map((t,i)=>t-fr[i]);return {iv,tex:S.tex.slice(e0.tex),links:S.links-e0.links,gameSec:time-e0.t,linkNames:S.linkLog.filter(x=>x.t>=e0.now).map(x=>x.name+' '+(x.ms||0).toFixed(0)+'ms')};},e0);
 // ② 머무는 동안
 await live();const ov0=await ovStats();const a=await met();const s0=await p.evaluate(()=>{__R1474P.cb.clear();return 0;}).then(()=>p.evaluate(()=>({tex:__R1474P.tex.length,draws:__R1474P.draws,now:performance.now(),t:time,links:__R1474P.links})));
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:1000});await cdp.send('Profiler.start');
 await p.waitForTimeout(W*1000);
 const prof=(await cdp.send('Profiler.stop')).profile;
 const c=await met();
 const st=await p.evaluate(s0=>{__R1474P.track=false;const S=__R1474P;const fr=S.frames.filter(t=>t>=s0.now);const iv=fr.slice(1).map((t,i)=>t-fr[i]);return {iv,frames:fr.length,draws:S.draws-s0.draws,tex:S.tex.slice(s0.tex),links:S.links-s0.links,gameSec:time-s0.t,fjs:S.fjs.slice(S.frames.length-fr.length),cb:[...S.cb].sort((x,y)=>y[1].ms-x[1].ms).slice(0,8).map(([k,r])=>k.slice(0,90)+' n'+r.n+' '+Math.round(r.ms)+'ms max'+Math.round(r.max)),linkNames:S.linkLog.filter(x=>x.t>=s0.now).map(x=>x.name+' '+(x.ms||0).toFixed(0)+'ms')};},s0);
 const prof2=profTop(prof);
 const ov1=await ovStats();const ovDelta=Object.keys(ov1).filter(k=>typeof ov0[k]==='number'&&ov1[k]!==ov0[k]&&/bake|miss|made|remap|evict|built|build|create|drop|trim|decode|new|tint|outline|copy|render|ms$/i.test(k)).map(k=>[k,+(ov1[k]-ov0[k]).toFixed(1)]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,40).map(([k,v])=>k+' '+v);
 const texRepeat=(()=>{const m=new Map();for(const x of st.tex){const r=m.get(x.src)||{n:0,ms:0};r.n++;r.ms+=x.d;m.set(x.src,r);}return {distinct:m.size,repeated:[...m].filter(([,r])=>r.n>1).length,top:[...m].sort((x,y)=>y[1].ms-x[1].ms).slice(0,8).map(([k,r])=>String(k).slice(0,80)+' n'+r.n+' '+r.ms.toFixed(0)+'ms')};})();
 const dens=await density();const mem=await snap();
 let densOut=null;if(Array.isArray(dens)){const rows=dens.filter(r=>r.key!=='(canvas)');const big=rows.filter(r=>r.minRatio>=2);
  densOut={images:rows.length,over2x:big.length,over2xMB:+(big.reduce((q,r)=>q+(r.img?.[0]||0)*(r.img?.[1]||0)*4*4/3,0)/1048576).toFixed(1),
   allMB:+(rows.reduce((q,r)=>q+(r.img?.[0]||0)*(r.img?.[1]||0)*4*4/3,0)/1048576).toFixed(1),
   ratioP50:+q(rows.map(r=>r.minRatio),.5).toFixed(2),
   top:rows.sort((x,y)=>(y.img?.[0]*y.img?.[1]||0)-(x.img?.[0]*x.img?.[1]||0)).slice(0,10).map(r=>r.key+' '+(r.img||[]).join('x')+' x'+r.minRatio.toFixed(2))};}
 const fr=st.frames,secs=W;
 const row={zone:z,loadMs,entry:{frames:entry.iv.length+1,maxMs:+Math.max(0,...entry.iv).toFixed(0),over50:entry.iv.filter(x=>x>50).length,over100:entry.iv.filter(x=>x>100).length,tex:texSum(entry.tex),links:entry.links,linkNames:entry.linkNames,gameSec:+entry.gameSec.toFixed(2)},
  steady:{fps:+(fr/secs).toFixed(1),p50:+q(st.iv,.5).toFixed(1),p95:+q(st.iv,.95).toFixed(1),max:+Math.max(0,...st.iv).toFixed(0),over50:st.iv.filter(x=>x>50).length,drawsPerFrame:Math.round(st.draws/Math.max(1,fr)),
   scriptMsPerFrame:+((c.ScriptDuration-a.ScriptDuration)*1000/Math.max(1,fr)).toFixed(1),taskMsPerFrame:+((c.TaskDuration-a.TaskDuration)*1000/Math.max(1,fr)).toFixed(1),
   texPerSec:+(st.tex.length/secs).toFixed(1),texMpxPerSec:+(st.tex.reduce((q2,x)=>q2+x.px,0)/1e6/secs).toFixed(2),texMsPerSec:+(st.tex.reduce((q2,x)=>q2+x.d,0)/secs).toFixed(1),tex:texSum(st.tex),links:st.links,linkNames:st.linkNames,jsFrameP50:+q(st.fjs,.5).toFixed(1),jsFrameP95:+q(st.fjs,.95).toFixed(1),jsFrameMax:+Math.max(0,...st.fjs).toFixed(0),jsFrameOver16:st.fjs.filter(x=>x>16.7).length,rafTop:st.cb,gameSec:+st.gameSec.toFixed(2)},
  memory:mem,density:densOut,profile:prof2,ovDelta,texRepeat};
 out.zones.push(row);console.log(JSON.stringify(row));
}
const ex=await p.evaluate(()=>{const o={};for(const k of Object.keys(window).filter(k=>/^__STORYWORLD_.*R1474/.test(k)))try{o[k]=window[k].inspect?.();}catch(_){}return o;}).catch(()=>({}));out.overlay=ex;
if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(out,null,1));
console.log('SUMMARY '+TAG+' '+out.zones.map(r=>`${r.zone}: load ${r.loadMs}ms · entry max ${r.entry.maxMs}ms >50:${r.entry.over50} up ${r.entry.tex.n}/${r.entry.tex.mpx}Mpx/${r.entry.tex.ms}ms links ${r.entry.links} · steady p50 ${r.steady.p50} p95 ${r.steady.p95} draws ${r.steady.drawsPerFrame} up/s ${r.steady.texPerSec} ${r.steady.texMpxPerSec}Mpx · GPUtex ${r.memory.gpuMB}MB (${r.memory.liveTex}) heap ${r.memory.heapMB}MB decoded ${r.memory.imageCacheDecodedMB}MB · over2x ${r.density?.over2x}/${r.density?.images} ${r.density?.over2xMB}MB`).join(' | '));
await b.close();
