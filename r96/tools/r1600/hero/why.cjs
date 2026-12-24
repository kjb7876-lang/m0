const L=require('/tmp/w/view/lib.cjs'),fs=require('fs');
(async()=>{const [,,hero,v]=process.argv;const port=5300+Math.floor(Math.random()*300),s=await L.serve('/tmp/w/stage',port),{b,p}=await L.open(`http://127.0.0.1:${port}/stage.html`);await p.evaluate(h=>api.load(h,{}),hero);
const V=JSON.parse(v);const M={base:'',noink:'for(const s of api.look().shells)s.visible=false',wire:'for(const m of api.look().mats){m.wireframe=true}',front:'for(const m of api.look().mats){m.wireframe=false;m.side=0;m.needsUpdate=true}'};let i=0;
for(const k in M){await p.evaluate(([c])=>{api.scenario([],{});eval(c);api.adv(.6);},[M[k]]);const d=await p.evaluate(v=>{return api.shot(500,500,v)},V);L.save(d,`/tmp/w/s/w${i++}.jpg`);}
await b.close();s.close();})();
