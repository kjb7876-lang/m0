// quick looks: node shots.cjs hero out.jpg "name|yaw|el|H|cy|w|h|scenarioJSON|t1,t2.." ...
const L=require('/tmp/w/view/lib.cjs'),fs=require('fs'),{execFileSync}=require('child_process');
(async()=>{const [,,hero,out,cols,...rows]=process.argv;const port=5300+Math.floor(Math.random()*300),s=await L.serve('/tmp/w/stage',port),{b,p}=await L.open(`http://127.0.0.1:${port}/stage.html`);await p.evaluate(h=>api.load(h,{}),hero);const files=[];let n=0;
 for(const r of rows){const [nm,yaw,el,H,cy,w,h,sc,ts]=r.split('|');const v={yaw:+yaw,el:+el,H:+H,cy:+cy,q:.9};
  await p.evaluate(([a,v])=>{const q=v.yaw*Math.PI/180,e=v.el*Math.PI/180;api.look().view=[Math.sin(q)*Math.cos(e),Math.sin(e),Math.cos(q)*Math.cos(e)];api.scenario(a,{})},[JSON.parse(sc),v]);
  for(const t of ts.split(',')){const d=await p.evaluate(([t,w,h,v])=>{api.adv(t);return api.shot(w,h,v)},[+t,+w,+h,v]);const f=`/tmp/w/s/_s${n++}.jpg`;L.save(d,f);files.push(f);}}
 await b.close();s.close();execFileSync('python3',['-c',`
import sys
from PIL import Image
fs=sys.argv[3:];c=int(sys.argv[2]);ims=[Image.open(f) for f in fs];w=max(i.width for i in ims);h=max(i.height for i in ims);r=-(-len(ims)//c)
o=Image.new('RGB',(w*c,h*r),(60,60,60))
for k,i in enumerate(ims):o.paste(i,((k%c)*w,(k//c)*h))
o.save(sys.argv[1],quality=88)`,out,cols,...files]);})().catch(e=>{console.error(e);process.exit(1)});
