// node line.cjs <outdir> hero,hero "yaw,yaw" el H cy w h [ref]
const L=require('/tmp/w/view/lib.cjs'),fs=require('fs');const [,,out,hs,ys,el,H,cy,w,h]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const port=5400+Math.floor(Math.random()*300),s=await L.serve(__dirname,port),{b,p}=await L.open(`http://127.0.0.1:${port}/stage.html`);
for(const hero of hs.split(',')){await p.evaluate(async h=>{await api.load(h,{});api.scenario([]);api.adv(.6);},hero);
 for(const y of ys.split(',')){const d=await p.evaluate(([y,el,H,cy,w,h])=>{const q=y*Math.PI/180,e=el*Math.PI/180;A.view=[Math.sin(q)*Math.cos(e),Math.sin(e),Math.cos(q)*Math.cos(e)];api.shot(w,h,{yaw:y,el,H,cy});api.scenario([]);api.adv(.6);return api.shot(w,h,{yaw:y,el,H,cy,bg:'#8a8d86',floor:false});},[+y,+el,+H,+cy,+w,+h]);L.save(d,`${out}/${hero}_${y}.jpg`);}}
await b.close();s.close();})().catch(e=>{console.error(e);process.exit(1)});
