// R4460: 문지기식 네 공격과 무너짐에서 팔이 헛돌지 않는지 잰다(Node, GPU 없음).
//  ① 굽은 팔꿈치가 반대쪽으로 뒤집히지 않음(1/30초에 50도 넘게 쪽이 바뀌면 실패) ② 느린 동안 팔·손이 1/60초에 40도 넘게 돌지 않음
//  휘두르는 순간(snap-.04 ~ hit+.04)과 그림을 갈아 끼우는 앞뒤 .05초는 빼고 잰다. GLB=길 이면 그 모델을 잰다.
const path=require('path'),fs=require('fs'),{modules}=require('../r1590/stage.cjs');
const WHO={bulmyeongwi:'last303-bulmyeongwi',kitchenOverseer:'ep1b04-boss-kitchen-overseer',beelzebub:'ep1b04-boss-beelzebub'},C=['atk1','atk2','duel'].flatMap(c=>['S','F','B'].map(v=>c+v)).concat('kneelS'),ARM=['armR','foreR','handR','armL','foreL','handL'];
(async()=>{const {T,GLTFLoader,MeshoptDecoder}=await modules();let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('FAIL',m,x);}},w9=d=>((d+180)%360+360)%360-180;
for(const k of process.env.KID?[process.env.KID]:Object.keys(WHO)){const b=fs.readFileSync(process.env.GLB||path.join(__dirname,'../../runtime-text/assets/r1590',WHO[k]+'.glb')),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');let X=null;g.scene.traverse(o=>{if(o.userData?.clips)X=o.userData;});const mx=new T.AnimationMixer(g.scene),N=n=>g.scene.getObjectByName(n),q=new T.Quaternion(),v=new T.Vector3(),P=n=>new T.Vector3().setFromMatrixPosition(N(n).matrixWorld);
 for(const c of C){const a=g.animations.find(x=>x.name===c);if(!a){ok(false,`${k} ${c}: 동작이 있음`,'');continue;}mx.stopAllAction();mx.clipAction(a).play();
  /* duel* 은 크게 베기와 덮치기를 이어 붙인 길: 덮치기(3.5초)는 크게 베기가 끝난 자리에서 시작한다 */const m=X.clips[c],cut=m.vis.slice(1).map(x=>x[0]),off=a.duration-3.5,hot=c==='kneelS'?[]:c.startsWith('duel')?[[.70,.98],[off+1.58,off+1.74]]:[[m.snap-.04,m.hit+.04]],skip=t=>hot.some(([a,b])=>t>a&&t<b+.02)||cut.some(s=>Math.abs(t-s)<.05);
  const flip=[],spin=[];let p=null,e0=null;for(let i=0;i/60<a.duration;i++){const t=i/60;mx.setTime(t+1e-5);g.scene.updateMatrixWorld(true);const A=ARM.map(n=>{N(n).getWorldQuaternion(q);v.set(1,0,0).applyQuaternion(q);return Math.atan2(v.y,v.x)*57.2958;});
   if(p&&!skip(t))A.forEach((d,j)=>{const w=w9(d-p[j]);if(Math.abs(w)>40)spin.push(t.toFixed(2)+ARM[j]+Math.round(w));});p=A;
   if(i%2===0){const E=['R','L'].map(s=>{const a=P('arm'+s),f=P('fore'+s),h=P('hand'+s);return w9((Math.atan2(h.y-f.y,h.x-f.x)-Math.atan2(f.y-a.y,f.x-a.x))*57.2958);});if(e0&&!skip(t))E.forEach((d,j)=>{if(d*e0[j]<0&&Math.abs(w9(d-e0[j]))>50)flip.push(t.toFixed(2)+'RL'[j]+Math.round(e0[j])+'→'+Math.round(d));});e0=E;}}
  ok(!flip.length,`${k} ${c}: 굽은 팔꿈치가 뒤집히지 않음`,flip.slice(0,4).join(' '));ok(!spin.length,`${k} ${c}: 느린 동안 팔과 손이 헛돌지 않음`,spin.slice(0,4).join(' '));}}
console.log(`R4460 팔의 휘두름: ${n-bad}/${n} ${bad?'실패 '+bad:'모두 통과'}`);process.exit(bad?1:0);})();
