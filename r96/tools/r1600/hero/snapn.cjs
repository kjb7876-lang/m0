const fs=require('fs'),vm=require('vm');const w={console,Math,Map,WeakMap,Float64Array,Float32Array,Int16Array,Int8Array,Uint8Array,Uint16Array,Uint32Array,DataView,ArrayBuffer,TextDecoder,JSON,Object,Array,Number,String,Set,WeakSet,Symbol,Error};w.window=w;
vm.runInNewContext(fs.readFileSync('/home/user/m0/r96/client-source/hero-rig-r1600.js','utf8'),w);const RIG=w.__STORYWORLD_HERO_RIG_R1600__;
const h=process.argv[2]||'neon',what=process.argv[3]||'chain',b=fs.readFileSync((process.argv[4]||'/tmp/w/out/')+h+'-motion.bin'),m=RIG.readMotion(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),r=RIG.create(m.def,m,{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]};
const bones=['Arm_L','Forearm_L','Arm_R','Forearm_R','Spine_Chest','Pelvis'],child={Arm_L:'Forearm_L',Forearm_L:'Weapon_Socket_L',Arm_R:'Forearm_R',Forearm_R:'Weapon_Socket_R',Spine_Chest:'Neck',Pelvis:'Spine_Low'};let pq=null;const D=180/Math.PI;let t=0;const pos=k=>[0,1,2].map(c=>r.GP[r.ix[k]*3+c]),chest=()=>pos('Spine_Chest');let pd=null;const out=[];
for(let i=0;i<30;i++)r.step(1/60,I);
const n=what==='chain'?m.strokes:1,T=what==='chain'?n*m.stroke+.4:m.clips[what].T+.3;let id=0;
for(let f=0;f<T*60;f++){if(what==='chain'){const k=Math.floor(f/60/m.stroke+1e-6);if(k<n&&k+1!==id){id=k+1;I.attack={id,lead:m.hit,cd:m.stroke};}}else if(f===0)I.skill={id:1,name:what};
 r.step(1/60,I);const q=Array.from(r.LQ),d={};for(const k of bones){const p=pos(k),c=pos(child[k]),v=c.map((x,j)=>x-p[j]),l=Math.hypot(...v);d[k]=v.map(x=>x/l);}
 if(pq){const row=[];for(const k of bones){const a=r.ix[k];let s=0;for(let c=0;c<4;c++)s+=pq[a*4+c]*q[a*4+c];const ang=2*Math.acos(Math.min(1,Math.abs(s)))*D,sw=Math.acos(Math.min(1,d[k].reduce((x,y,j)=>x+y*pd[k][j],0)))*D;if(ang>30||sw>40)row.push(k+' rot'+ang.toFixed(0)+' dir'+sw.toFixed(0));}if(row.length)out.push((f/60).toFixed(3)+' '+r.state.kind+':'+r.state.clip+' '+row.join(', '));}pq=q;pd=d;}
console.log(out.join('\n'));
