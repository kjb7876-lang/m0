// R2982 보스 등장 컷신의 EGO 뒷모습: 게임이 쓰는 새 3D 모델(assets/r1600/ego-3d.glb)의 뒤를 투명 배경으로 크게 찍는다.
// 준비: 작업 폴더에 stage.html(tools/r1600/stage), site(빌드 결과), rt(runtime-text), out/ego-3d.glb·ego-motion.bin
// 쓰기: node ego-back.cjs <작업 폴더> <나온 png> [몸 돌림 각도=205: 오른쪽 보스를 본다]
const L=require('../r1600/stage/lib.cjs');
(async()=>{const [,,root,out,yaw='205']=process.argv,s=await L.serve(root,5078),{b,p}=await L.open('http://127.0.0.1:5078/stage.html',600,800);
 await p.evaluate(()=>api.load('ego',{}));
 const d=await p.evaluate(y=>{const q=y*Math.PI/180,e=4*Math.PI/180,{T,S}=api.dbg();api.look().view=[Math.sin(q)*Math.cos(e),Math.sin(e),Math.cos(q)*Math.cos(e)];api.scenario([],{});api.adv(1.5);
  if(api.look().shade)api.look().shade.mesh.visible=false;S.traverse(o=>{if(o.geometry instanceof T.CircleGeometry)o.visible=false;});// 발밑 그림자는 뺀다
  return api.shot(2200,2400,{bg:'none',floor:false,follow:true,yaw:y,el:4,H:2.4,cy:1.0});},+yaw);
 L.save(d,out);await b.close();s.close();})().catch(e=>{console.error(e);process.exit(1);});
