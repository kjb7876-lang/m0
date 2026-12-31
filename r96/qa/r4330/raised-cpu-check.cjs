// R4330: 영웅이 화면 위쪽(등 모습)일 때 보스가 무기나 손을 머리 위로 치켜든 채 닿지 않는지 잰다(Node, GPU 없음).
//  사용자 2026-12-31 08:15Z "이런류 버그가 너무많아" — 전투 시야로 찍어 눈으로 보니 앞모습(F)은 내려치는데 등 모습(B)만 치켜든 채 멈추는 보스가 많았다.
//  의심 = 닿는 순간 가장 높은 손·무기가 머리보다 키의 .1 넘게 높고, 당길 때보다 내려오지 않았으며, 같은 공격의 앞모습은 머리 아래로 내려온다.
//  새 의심은 그림으로 보고 고친다. 찌르기처럼 위로 뻗는 것이 맞으면 raised-reviewed.json 의 ok 에, 고치는 중이면 pending 에 까닭과 함께 적는다.
//  node raised-cpu-check.cjs     ONLY=이름표,…     LIST=1 의심을 모두 적는다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
const CS=path.join(ROOT,'r96/client-source'),W={};W.window=W;for(const p of 'abcde')vm.runInNewContext(fs.readFileSync(path.join(CS,`boss3d-kinds-${p}.js`),'utf8'),W);
const K=Object.assign({},...W.__STORYWORLD_BOSS3D_KINDS__),src=fs.readFileSync(path.join(CS,'boss3d-atelier-r1590.js'),'utf8');
for(const m of src.matchAll(/^(?: |const KINDS=\{)(\w+):\{name:'([^']*)'.*?glb:'([^']*)'.*$/gm))if(!K[m[1]])K[m[1]]={name:m[2],glb:m[3]};
/** 한 공격의 두 순간(당김 끝, 닿음)에 가장 높은 손·무기와 머리의 높이 */
async function measure(id){const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(path.join(RT,K[id].glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});const tips=['wpn','wpnR','weapon','handR','handL'].filter(n=>B[n]);if(!X||!B.head||!tips.length)return null;
 const mx=new T.AnimationMixer(g.scene),v=new T.Vector3(),y=n=>v.setFromMatrixPosition(B[n].matrixWorld).y,out={};
 for(const a of g.animations){const m=X.clips[a.name];if(!m||m.hit==null||!/^atk\d[FB]$/.test(a.name))continue;mx.stopAllAction();mx.clipAction(a).play();
  const at=t=>{mx.setTime(t);g.scene.updateMatrixWorld(true);return {top:Math.max(...tips.map(y)),head:y('head')};};out[a.name]={aim:at((m.snap??m.hit-.14)-.03),hit:at(m.hit)};}
 return out;}
const over=s=>(s.top-s.head)/Math.max(.5,s.head);
/** 등 공격 하나가 의심인가(앞모습이 없으면 등만으로 판단) */
const suspect=(m,c)=>{const b=m[c],f=m[c.replace(/B$/,'F')];return over(b.hit)>.1&&b.hit.top>b.aim.top-.05*b.hit.head&&(!f||over(f.hit)<0);};
module.exports={measure,suspect,over,K};
if(require.main===module)(async()=>{
 // 자가 시험: 자 자체가 치켜듦을 잡고, 내려친 것·앞도 드는 것·경계는 놓아 주는지 먼저 본다
 const S=(top,head=1.6)=>({top,head}),M=(bA,bH,fH)=>({atk1B:{aim:S(bA),hit:S(bH)},atk1F:{aim:S(2),hit:S(fH)}});let bad=0;const no=t=>{bad++;console.log('✗',t);};
 for(const [t,m,w] of [['치켜든 채 멈춤',M(1.8,2.2,.8),true],['내려침',M(2.2,1,.8),false],['앞모습도 위로 뻗음',M(1.8,2.2,2.1),false],['머리와 같은 높이',M(1.5,1.6,.8),false],['높지만 당김보다 많이 내려옴',M(2.4,1.9,.8),false]])if(suspect(m,'atk1B')!==w)no(`자 시험: ${t} 을 ${w?'놓침':'잘못 잡음'}`);
 const only=process.env.ONLY?.split(','),R=JSON.parse(fs.readFileSync(path.join(__dirname,'raised-reviewed.json'),'utf8')),ids=Object.keys(K).filter(k=>!only||only.includes(k));let n=0,at=0,ok=0,wait=0;const gone=[];
 for(const id of new Set([...Object.keys(R.ok),...Object.keys(R.pending)]))if(!K[id])no(`${id} 이 보스 표에 없음`);
 for(const id of ids){const m=await measure(id);if(!m)continue;n++;for(const c of Object.keys(m).filter(c=>/B$/.test(c))){at++;const s=suspect(m,c),p=R.pending[id]?.includes(c);if(!s){if(p)gone.push(`${id} ${c}`);continue;}
  if(process.env.LIST)console.log('의심',id,c,over(m[c].hit).toFixed(2));if(R.ok[id]?.includes(c))ok++;else if(p)wait++;else no(`${K[id].name} (${id}) ${c}: 등 모습에서 손·무기를 머리 위로 든 채 닿음(머리 위 ${over(m[c].hit).toFixed(2)}). 전투 시야 그림으로 확인할 것`);}}
 if(gone.length)console.log('고쳐진 듯(pending 에서 빼도 됨):',gone.join(', '));
 console.log(`${bad?'✗ 실패 '+bad:'✓ 통과'}: 보스 ${n}, 등 공격 ${at}, 눈으로 보고 괜찮은 것 ${ok}, 고치는 중 ${wait}`);process.exit(bad?1:0);})();
