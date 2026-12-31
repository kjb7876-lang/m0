import {chromium} from '/tmp/w/lib.mjs';import fs from 'fs';
const N=+process.argv[2]||24,out='/tmp/mk';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:4410/m0/_mk.html');await p.waitForFunction(()=>window.ok);
const meta=await p.evaluate(async()=>{const g=await load('assets/r1600/michaela-3d.glb');window.g=g;g.scene.updateMatrixWorld(true);const B={};let body;g.scene.traverse(n=>{if(n.isBone){B[n.name]=n;n.userData.q=n.quaternion.clone();n.userData.p=n.position.clone();}if(n.isSkinnedMesh)body=n;});window.B=B;window.body=body;
 const ge=body.geometry,uv=[],ix=[...ge.index.array];for(let i=0;i<ge.attributes.uv.count;i++)uv.push(+ge.attributes.uv.getX(i).toFixed(5),+ge.attributes.uv.getY(i).toFixed(5));
 const im=body.material.map.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);const T=body.material.map;
 return{uv,ix,tex:c.toDataURL('image/png'),off:[T.offset.x,T.offset.y,T.repeat.x,T.repeat.y,T.flipY,T.wrapS]};});
fs.writeFileSync(out+'/tex.png',Buffer.from(meta.tex.split(',')[1],'base64'));fs.writeFileSync(out+'/mesh.json',JSON.stringify({uv:meta.uv,ix:meta.ix}));console.log(meta.off,meta.ix.length/3);
for(let f=0;f<N;f++){const r=await p.evaluate(([f,N])=>{const V=(a)=>new THREE.Vector3(...a),w=2*Math.PI*f/N,s=(o=0,k=1)=>Math.sin(k*w-o),br=.5-.5*Math.cos(w);
 for(const k in B){B[k].quaternion.copy(B[k].userData.q);B[k].position.copy(B[k].userData.p);}g.scene.updateMatrixWorld(true);
 const turn=(n,ax,deg)=>{const o=B[n];o.updateWorldMatrix(true,false);const q=new THREE.Quaternion().setFromAxisAngle(V(ax).normalize(),deg*Math.PI/180),pw=new THREE.Quaternion();o.parent.getWorldQuaternion(pw);const wq=new THREE.Quaternion();o.getWorldQuaternion(wq);wq.premultiply(q);o.quaternion.copy(pw.invert().multiply(wq));o.updateMatrixWorld(true);};
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 B.Pelvis.position.y-=.006*br;turn('Spine_Low',X,3+1.2*br);turn('Spine_Chest',X,2+1.4*br);turn('Spine_Chest',Y,1.6*s(.3));turn('Neck',X,1);turn('Head',X,4+2*s(.6));turn('Head',Y,7*s(.2));turn('Head',Z,3*s(1.1));
 for(const[S,d]of[['L',1],['R',-1]]){const lift=3.2*s(d>0?0:2.4);turn('Clavicle_'+S,Z,d*(5+.8*br));turn('Arm_'+S,Z,d*(51+lift));turn('Arm_'+S,Y,-d*12);turn('Forearm_'+S,Z,d*(1+lift*.9));turn('Forearm_'+S,Y,-d*8);turn('Weapon_Socket_'+S,Z,d*(-6+4*s(d>0?.9:3.2)));
  ['Index','Middle','Ring','Pinky'].forEach((F,i)=>{const pl=9*Math.max(0,s(i*1.3+(d>0?0:1.7),2));turn(F+'1_'+S,Y,-d*(18-i*13));turn(F+'1_'+S,Z,d*(26-pl));turn(F+'2_'+S,Z,d*(16-pl*.6));});}
 for(const k in B){let m;if((m=/^Skirt_([LR])(\d)_(\d)$/.exec(k))){const d=m[1]==='L'?1:-1;turn(k,Z,d*(+m[3]===0?3:1)+.9*s(.7*+m[3]+(+m[2])*.5));turn(k,X,(+m[2]>=2?1.6:.5)*(1+s(.8*+m[3]+1)));}
  if((m=/^Tail_(\d)$/.exec(k))&&+m[1]>0){turn(k,Z,1.8*s(.5*+m[1]));turn(k,X,1.4*s(.5*+m[1]+.8));}if(k==='Vial_L'||k==='Vial_R')turn(k,Z,2*s(.8));}
 g.scene.updateMatrixWorld(true);body.skeleton.update();const P=body.geometry.attributes.position,o=new Array(P.count*3),v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);body.applyBoneTransform(i,v);v.applyMatrix4(body.matrixWorld);o[i*3]=+v.x.toFixed(4);o[i*3+1]=+v.y.toFixed(4);o[i*3+2]=+v.z.toFixed(4);}
 const tips={};for(const S of'LR')for(const F of['Thumb','Index','Middle','Ring','Pinky']){const a=new THREE.Vector3().setFromMatrixPosition(B[F+'1_'+S].matrixWorld),c=new THREE.Vector3().setFromMatrixPosition(B[F+'2_'+S].matrixWorld);tips[F+S]=c.clone().add(c.clone().sub(a).multiplyScalar(.7)).toArray().map(x=>+x.toFixed(4));}
 return{o,tips};},[f,N]);
 fs.writeFileSync(`${out}/f${f}.bin`,Buffer.from(new Float32Array(r.o).buffer));fs.writeFileSync(`${out}/t${f}.json`,JSON.stringify(r.tips));}
await b.close();console.log('done');
