// 백그라운드 낭비로 지목된 것들이 전투 한 장면에서 실제로 차지하는 시간(ms/장면). 가상 시계 + CPU 프로필 + 메모리 표본 + 레이아웃 기록.  F=장면 수  node share.mjs <장면…>
import {open} from '../r1700/lib.mjs';import fs from 'fs';
const HOT=process.env.HOT?new RegExp(process.env.HOT):null,F=+(process.env.F||240),url=n=>n.callFrame.url.split('/').pop().split('?')[0]||'',nm=n=>n.callFrame.functionName||'(익명)',at=n=>nm(n)+'@'+(url(n)||'-')+':'+(n.callFrame.lineNumber+1),f2=v=>+v.toFixed(2);
for(const z of process.argv.slice(2)){const S=await open({MOB3D:'on'}),{A,cdp,p}=S;try{if(!z.startsWith('survival'))await S.boot();await S.go(z);await S.pilot();await A(async()=>{await __vt.run(150,null,null,1);});
 // 1) CPU 프로필
 await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:250});await cdp.send('Profiler.start');const ms=await A(async n=>{const r=[];await __vt.run(n,null,r,1);return r.map(x=>x[0]+x[1]+x[2]);},F);const {profile}=await cdp.send('Profiler.stop');
 const N=new Map(profile.nodes.map(n=>[n.id,n])),P=new Map(),self=new Map();for(const n of profile.nodes)for(const c of n.children||[])P.set(c,n.id);profile.samples.forEach((s,i)=>self.set(s,(self.get(s)||0)+profile.timeDeltas[i]/1000/F));
 const G={gc:0},T={},raf={},tim={},own={},hot=/^(updateMatrixWorld|updateWorldMatrix|traverse|traverseVisible|getBoundingClientRect|querySelector|querySelectorAll|set innerHTML|getImageData|set filter|set shadowBlur|getComputedStyle)$/;
 for(const [id,v] of self){const n=N.get(id);if(nm(n)==='(garbage collector)'){G.gc+=v;continue;}let j=id,seen=new Set(),chain=[];while(j!=null){const m=N.get(j);chain.push(m);const k=nm(m);if(hot.test(k)&&!seen.has(k)){seen.add(k);T[k]=(T[k]||0)+v;}j=P.get(j);}
  if(HOT){const q=chain.findIndex(m=>HOT.test(nm(m)));if(q>=0){const c=chain.slice(q).filter(m=>!/^three|^$/.test(url(m))).slice(0,3).map(at).join(' ← ');own[c]=(own[c]||0)+v;}}
  const i=chain.findIndex(m=>url(m)==='' &&nm(m)==='V.step'||nm(m)==='V.step');if(i<0)continue;const fi=chain.findIndex(m=>nm(m)==='fire'),c=chain[fi>0&&fi<i?fi-1:i-1];if(!c)continue;const B=fi>0&&fi<i?tim:raf;B[at(c)]=(B[at(c)]||0)+v;}
 // 2) 할당
 await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startSampling',{samplingInterval:8192,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});await A(async n=>{await __vt.run(n,null,null,1);},F);const h=(await cdp.send('HeapProfiler.stopSampling')).profile,al={};let tot=0,vec=0;
 (function w(n,par){const b=n.selfSize/F/1024;tot+=b;const lib=/^three|phase1/.test(url(n)),k=lib&&/^(Vector3|Quaternion|Matrix4|Vector2|Color|Euler|clone)$/.test(nm(n))?(vec+=b,'임시 벡터 ← '+at(par)):at(n);al[k]=(al[k]||0)+b;for(const c of n.children)w(c,n);})(h.head,h.head);
 // 3) 레이아웃
 const ev=[];p.on('Tracing.dataCollected',e=>ev.push(...e.value));await cdp.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{includedCategories:['devtools.timeline','disabled-by-default-devtools.timeline.stack','v8']}});await A(async n=>{await __vt.run(n,null,null,1);},F);const done=new Promise(r=>p.on('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;
 const L={},K={};for(const e of ev)if(e.ph==='X'&&/^(UpdateLayoutTree|Layout|MinorGC|MajorGC|V8\.GC.*)$/.test(e.name)){const s=e.args?.beginData?.stackTrace?.[0]||e.args?.data?.stackTrace?.[0],k=e.name+(s?' 강제 '+s.functionName+'@'+s.url.split('/').pop().split('?')[0]+':'+s.lineNumber:/GC/.test(e.name)?'':' 브라우저');(L[k]||=[0,0,0]);L[k][0]+=e.dur/1000/F;L[k][1]++;L[k][2]=Math.max(L[k][2],e.dur/1000);}
 const top=(o,n)=>Object.entries(o).sort((a,b)=>(b[1][0]??b[1])-(a[1][0]??a[1])).slice(0,n),sum=o=>f2(Object.values(o).reduce((a,b)=>a+b,0)),s=ms.slice().sort((a,b)=>a-b);
 const R={장면:z,'한장면ms 평균/중앙/99%':[f2(ms.reduce((a,b)=>a+b)/F),f2(s[F>>1]),f2(s[Math.floor(F*.99)])],rAF합:sum(raf),rAF수:Object.keys(raf).length,타이머합:sum(tim),GC:f2(G.gc),할당KB:f2(tot),임시벡터KB:f2(vec),오류:(await S.errs()).length};
 console.log(JSON.stringify(R));const pr=(t,o,n)=>{console.log(' ['+t+']');for(const [k,v] of top(o,n))console.log('   '+(Array.isArray(v)?v[0].toFixed(3)+'ms '+(v[1]/F).toFixed(2)+'회 최대'+v[2].toFixed(1):v.toFixed(3)),k);};
 pr('rAF',raf,8);pr('타이머',tim,8);pr('부르는 값(안쪽 포함)',T,12);if(HOT)pr('HOT 부른 곳',own,12);pr('할당 KB/장면',al,14);pr('레이아웃·GC',L,12);
}catch(e){console.log('실패',z,e.stack?.slice(0,300));process.exitCode=1;}finally{await S.b.close();}}
