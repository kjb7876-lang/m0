// R4160: 힘을 모으는 손과 치는 손이 같은지 모든 보스의 모든 근접·시전 공격을 잰다(Node, GPU 없음).
//  사용자 2026-12-31 05:22Z "보스랑 몹들 공격할때 집중하는손이랑 다른손으로 공격하는 그런 사소한 부자연스러운 버그는 꼭개선해줘"
//  ① 고친 동작(FIX): 닿을 때 앞에 나온 손이 준비 끝에 가장 멀리 당겨져 있어야 한다(당김 = 닿을 때 자리에서 떨어진 거리, 가슴 기준, 머리 높이로 나눔)
//  ② 칼(SWORD): 닿는 순간 칼끝이 다리 뒤로 숨지 않고 앞을 가리킨다
//  ③ 새로 생기는 어긋남: 자로 재어 의심되는 동작은 눈으로 보고 적은 목록(hands-reviewed.json)에 있어야 한다. 모델을 바꿔 새 의심이 생기면 그림으로 보고 고치거나, 까닭을 확인한 뒤 적는다
//  node hands-cpu-check.cjs     ONLY=이름표,…     DIR=폴더(그 안의 이름표.glb 로 잰다)     LIST=1 이면 의심 목록을 모두 적는다
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {modules,RT,ROOT}=require('../r1590/stage.cjs');
/** 이름표: {동작:{hand: 그림으로 확인한 치는 손, cock·fwd: 그 동작만의 예외}} */
const FIX={upper56:{atk2S:{hand:'R'}},sealedCore:{atk1S:{hand:'L',cock:-.1/* 땅 가까이 낮게 웅크려 모은다 */}},rian:{atk1S:{hand:'R',fwd:.1/* 책 든 손은 앞에 들고 있다 */},atk1F:{hand:'L'}},spiritJangMinjae:{atk2S:{hand:'R'}},spiritGoSeojin:{atk2S:{hand:'R'}},spiritSera:{atk2S:{hand:'R'}},spiritOfficer:{atk2S:{hand:'R'}},spiritDoctorPastor:{atk1S:{hand:'R'}},mammonBoy:{atk1S:{hand:'L'}},hierarch:{atk1F:{hand:'L'}},spiritJiyeon:{atk1S:{hand:'R',fwd:.1},atk2S:{hand:'R',fwd:.15/* 접시 든 손은 늘 앞에 내밀고, 국자 든 손을 위에서 아래로 내리친다 */}}};
const SWORD={warmanager:['atk1S'],restharvest:['atk2S']};
const CS=path.join(ROOT,'r96/client-source'),W0={};W0.window=W0;for(const p of 'abcde')vm.runInNewContext(fs.readFileSync(path.join(CS,`boss3d-kinds-${p}.js`),'utf8'),W0);
const K=Object.assign({},...W0.__STORYWORLD_BOSS3D_KINDS__),src=fs.readFileSync(path.join(CS,'boss3d-atelier-r1590.js'),'utf8');
for(const m of src.matchAll(/^(?: |const KINDS=\{)(\w+):\{name:'([^']*)'.*?glb:'([^']*)'.*$/gm))if(!K[m[1]])K[m[1]]={name:m[2],glb:m[3]};
const r2=v=>+v.toFixed(2);
/** 칼날이 가리키는 쪽(도, 0 = 앞, -90 = 바로 아래): 지금 보이는 그림에서 칼 뼈에 붙은 점 가운데 가장 먼 점 */
function blade(T,root,vis,wpn){let far=null,d=0;const o=new T.Vector3().setFromMatrixPosition(wpn.matrixWorld),v=new T.Vector3();root.traverse(q=>{if(!q.isSkinnedMesh)return;const U=q.geometry.attributes.uv1;const i=q.skeleton.bones.indexOf(wpn),S=q.geometry.attributes.skinIndex,W=q.geometry.attributes.skinWeight;
 for(let k=0;k<S.count;k++){if(U&&!vis[1].includes(Math.round(U.getX(k)*32)))continue;let w=0;for(let j=0;j<4;j++)if(S.getComponent(k,j)===i)w+=W.getComponent(k,j);if(w<.5)continue;q.getVertexPosition(k,v).applyMatrix4(q.matrixWorld);const L=v.distanceTo(o);if(L>d){d=L;far=v.clone();}}});return far&&r2(Math.atan2(far.y-o.y,far.x-o.x)*180/Math.PI);}
async function measure(id){const {T,GLTFLoader,MeshoptDecoder}=await modules(),b=fs.readFileSync(process.env.DIR&&fs.existsSync(path.join(process.env.DIR,id+'.glb'))?path.join(process.env.DIR,id+'.glb'):path.join(RT,K[id].glb)),L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);const g=await L.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const B={};let X=null;g.scene.traverse(o=>{if(o.isBone)B[o.name]=o;if(o.userData?.clips)X=o.userData;});if(!X||!B.handR||!B.handL)return null;
 const mx=new T.AnimationMixer(g.scene);let now='';const at=(c,t)=>{if(now!==c){mx.stopAllAction();mx.clipAction(g.animations.find(a=>a.name===c)).play();now=c;}mx.setTime(t);g.scene.updateMatrixWorld(true);},pos=n=>new T.Vector3().setFromMatrixPosition(B[n].matrixWorld),base=B.chest?'chest':B.spine?'spine':'hips';
 const out={};at(g.animations[0].name,0);const H=Math.max(.5,B.head?pos('head').y+1:2);
 for(const a of g.animations){const m=X.clips[a.name];if(!m||m.hit==null||!/^(atk|cast|skill)/.test(a.name))continue;const sn=(m.snap??m.hit-.14)-.03,F=/F$/.test(a.name),rel=n=>pos(n).sub(pos(base));
  const o={};at(a.name,sn);const s={R:rel('handR'),L:rel('handL')};at(a.name,m.hit);const h={R:rel('handR'),L:rel('handL')};for(const n of 'RL')o[n]={pull:r2(s[n].distanceTo(h[n])/H),fwd:r2((F?h[n].z:h[n].x)/H),up:r2(h[n].y/H)};
  for(const n of 'RL'){const dx=h[n].x-s[n].x,drop=Math.max(0,s[n].y-h[n].y);/* 힘을 실어 나간 거리: 옆모습은 앞으로 나간 만큼에 내리친 만큼을 더하고, 앞모습은 움직인 거리 */o[n].wind=r2((F?s[n].distanceTo(h[n]):dx+drop*.5)/H);o[n].cock=r2((s[n].y*.5-(F?0:s[n].x))/H);}
  if(B.wpn&&SWORD[id]?.includes(a.name))o.blade=blade(T,g.scene,m.vis.filter(v=>v[0]<=m.hit).pop(),B.wpn);out[a.name]=o;}
 return out;}
/** 의심: 옆모습에서 닿을 때 앞에 나온 손은 준비 때 거의 움직이지 않았는데, 다른 손이 훨씬 높이·뒤로 당겨져 있다가 앞으로 나가지도 않는다 */
const suspect=(c,o)=>{if(!/^atk\dS$/.test(c)/* 시전은 한 손을 든 채 머무는 자세라 빼고, 근접만 */)return false;const a=o.R.fwd>=o.L.fwd?'R':'L',b=a==='R'?'L':'R';return o[a].fwd>.05&&o[b].cock-o[a].cock>.2&&o[a].wind<.3;};
module.exports={measure,K,FIX,SWORD,suspect};
if(require.main===module)(async()=>{let bad=0,seen=0,n=0;const no=m=>{bad++;console.log('✗',m);},only=process.env.ONLY?.split(','),ids=Object.keys(K).filter(k=>!only||only.includes(k)),REV=JSON.parse(fs.readFileSync(path.join(__dirname,'hands-reviewed.json'),'utf8')).clips;
 for(const id of Object.keys({...FIX,...SWORD}))if(!K[id])no(id+' 이 보스 표에 없음');
 for(const id of ids){const m=await measure(id);if(!m){if(FIX[id]||SWORD[id])no(id+' 손 뼈가 없음');continue;}n++;
  for(const [c,o] of Object.entries(m)){const f=FIX[id]?.[c],t=`${K[id].name} ${c}`;
   if(f){const a=o[f.hand],b=o[f.hand==='R'?'L':'R'];if(a.wind<.19)no(`${t}: 치는 손이 힘을 싣고 나간 거리 ${a.wind} (.19 이상)`);if(a.wind-b.wind<.07)no(`${t}: 치는 손 ${a.wind} 과 다른 손 ${b.wind} 의 차이가 작음(.07 이상)`);
    if(a.cock<(f.cock??.02))no(`${t}: 준비 끝에 치는 손이 뒤나 위로 당겨지지 않음 ${a.cock}`);if(/S$/.test(c)&&a.fwd<b.fwd-(f.fwd??.05))no(`${t}: 닿을 때 다른 손이 더 앞에 있음 ${a.fwd} / ${b.fwd}`);}
   if(SWORD[id]?.includes(c)&&!(o.blade>-62&&o.blade<40))no(`${t}: 닿을 때 칼이 다리 뒤로 내려감 ${o.blade}도 (-62도보다 앞)`);
   if(suspect(c,o)){seen++;if(process.env.LIST)console.log('의심',id,c,JSON.stringify(o));else if(!f&&!REV[id]?.includes(c))no(`${t}: 모으는 손과 치는 손이 다를 수 있음, 그림으로 확인할 것 ${JSON.stringify(o)}`);}
   if(process.env.PROBE&&(f||SWORD[id]?.includes(c)))console.log(id,c,JSON.stringify(o));}
  if(f0(id,m))no(f0(id,m));}
 console.log(`${bad?'✗ 실패 '+bad:'✓ 통과'}: 보스 ${n}, 고친 동작 ${Object.values(FIX).flatMap(Object.keys).length}, 칼 ${Object.keys(SWORD).length}, 확인을 마친 의심 ${seen}`);process.exit(bad?1:0);})();
function f0(id,m){const miss=[...Object.keys(FIX[id]||{}),...(SWORD[id]||[])].filter(c=>!m[c]);return miss.length?`${id} 동작 없음 ${miss}`:'';}
