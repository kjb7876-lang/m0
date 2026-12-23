// where can the inside of the skin be seen? node holeview.cjs hero out.jpg
const L=require('/tmp/w/view/lib.cjs'),{execFileSync}=require('child_process');
(async()=>{const [,,hero,out,el='30']=process.argv;const port=5300+Math.floor(Math.random()*300),s=await L.serve('/tmp/w/stage',port),{b,p}=await L.open(`http://127.0.0.1:${port}/stage.html`);await p.evaluate(h=>api.load(h,{}),hero);
 await p.evaluate(()=>{const {T,G}=api.dbg();let m=null;G.traverse(o=>{if(o.isSkinnedMesh&&/-body-r1600$/.test(o.name)&&!m)m=o;});const mk=(c,side)=>{const q=new T.SkinnedMesh(m.geometry,new T.MeshBasicMaterial({color:c,side}));q.frustumCulled=false;q.bind(m.skeleton,m.bindMatrix);q.renderOrder=50;m.parent.add(q);q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale);return q;};window.HB=mk('#ff00ff',T.BackSide);window.HF=mk('#223322',T.FrontSide);G.traverse(o=>{if(o.isMesh&&o!==HB&&o!==HF)o.layers.disableAll();});});
 const files=[];let n=0,rep=[];for(const [nm,sc,t] of [['idle',[],1.2],['run',[[.1,{moving:true,vel:[0,6.74]}]],1.15],['lunge',[[.3,{attack:{id:1,lead:.16,cd:.42}}]],.46],['R',[[.3,{skill:{id:1,name:'R'}}]],.75]])for(const yaw of [0,45,90,135,180,225,270,315]){await p.evaluate(sc=>api.scenario(sc,{}),sc);const d=await p.evaluate(([t,v])=>{api.adv(t);return api.shot(420,560,v);},[t,{yaw,el:+el,H:2.3,cy:.95,q:.95,floor:false}]);
  const r=await p.evaluate(async d=>{const i=new Image;i.src=d;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const a=x.getImageData(0,0,c.width,c.height).data;let m=0,g=0;for(let k=0;k<a.length;k+=4){if(a[k]>200&&a[k+1]<90&&a[k+2]>200)m++;else if(a[k]<60&&a[k+1]<75&&a[k+2]<60)g++;}return[m,g];},d);rep.push([nm,yaw,+(100*r[0]/(r[0]+r[1])).toFixed(1)]);const f=`/tmp/w/s/_h${n++}.jpg`;L.save(d,f);files.push(f);}
 console.log(rep.map(x=>x.join(' ')).join(' | '));await b.close();s.close();execFileSync('python3',['-c',`
import sys
from PIL import Image
fs=sys.argv[2:];c=8;ims=[Image.open(f).resize((250,333)) for f in fs];r=-(-len(ims)//c);o=Image.new('RGB',(250*c,333*r))
for k,i in enumerate(ims):o.paste(i,((k%c)*250,(k//c)*333))
o.save(sys.argv[1],quality=88)`,out,...files]);})().catch(e=>{console.error(e);process.exit(1)});
