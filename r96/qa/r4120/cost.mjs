import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch();const p=await b.newPage();await p.goto('http://127.0.0.1:4410/m0/assets/r308/bgm/index.json');
await p.evaluate(()=>{window.document.readyState;});await p.addScriptTag({content:fs.readFileSync(new URL('../../client-source/',import.meta.url).pathname+'sound-space-r4120.js','utf8')});
console.log(await p.evaluate(async()=>{const X=window.__STORYWORLD_SOUND_SPACE_R4120__,P=X.pure,out={};
 let t=performance.now();for(const s of Object.values(P.SPACES))P.ir(48000,s);out.irMsEach=((performance.now()-t)/14).toFixed(1);
 const run=async mode=>{const sec=30,ac=new OfflineAudioContext(2,48000*sec,48000),m=ac.createGain(),c=ac.createDynamicsCompressor();m.connect(c);c.connect(ac.destination);const nb=ac.createBuffer(1,24000,48000),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/6000)*.3;
  let send=null;if(mode==='wet'){const cv=ac.createConvolver(),[L,R]=P.ir(48000,P.SPACES.dome),q=ac.createBuffer(2,L.length,48000);q.getChannelData(0).set(L);q.getChannelData(1).set(R);cv.normalize=false;cv.buffer=q;send=ac.createGain();const w=ac.createGain();w.gain.value=.25;send.connect(cv);cv.connect(w);w.connect(m);}
  for(let i=0;i<sec*8;i++){ac.suspend(Math.max(.003,i/8)).then(()=>{const s=ac.createBufferSource(),tr=ac.createGain(),g=ac.createGain();s.buffer=nb;s.connect(tr);tr.connect(g);if(mode==='old')g.connect(m);else{const h=ac.createGain(),pn=ac.createStereoPanner();pn.pan.value=.3;g.connect(h);h.connect(pn);pn.connect(m);if(send)h.connect(send);}s.start();s.onended=()=>{s.disconnect();tr.disconnect();g.disconnect();};ac.resume();});}
  const t=performance.now();await ac.startRendering();return (performance.now()-t)/sec/10;/* 실시간 1초에 드는 % */};
 for(const m of ['old','pan','wet','old','pan','wet'])(out[m]||=[]).push((await run(m)).toFixed(2)+'%');return out;}));await b.close();
