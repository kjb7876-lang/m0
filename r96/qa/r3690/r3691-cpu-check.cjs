// R3691: 3D 몹 화면 키 재기(projH)가 뼈마다 한 번만 곱하고도 three 의 getVertexPosition 과 비트까지 같은 값을 내는지. 진짜 three 로 잰다(빌드한 site 필요).
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),R=path.resolve(__dirname,'../..');let n=0;const bad=[];const ok=(c,m)=>{n++;if(!c)bad.push(m);};
(async()=>{const T=await import(pathToFileURL(path.join(R,'hospital-three-pc/site/vendor/three/build/three.module.js')).href);
const src=fs.readFileSync(path.join(R,'client-source/mob-3d-hf-r1410.js'),'utf8');ok(src===fs.readFileSync(path.join(R,'runtime-text/mob-3d-hf-r1410.js'),'utf8'),'사본 같음');
const cut=name=>{const a=src.indexOf('function '+name+'(');if(a<0)return '';const b=src.slice(a).search(/\n(?=function |const |let |\/\/)/);return src.slice(a,a+b);};
const projSrc=cut('projH'),skinSrc=cut('skinAt');ok(!!projSrc,'projH 있음');ok(!!skinSrc,'skinAt 있음');
const mk=code=>new Function('T',code+';return {projH,skinAt:typeof skinAt==="function"?skinAt:null};');const now=mk(skinSrc+'\n'+projSrc)(T);
// 옛 방식(three 그대로)
const oldH=(i,r,m)=>{const cam=r.camera,H=r.projection.height,v=new T.Vector3();let top=Infinity,bottom=-Infinity;i.g.updateMatrixWorld(true);i.g.traverse(o=>{const pos=o.isMesh&&!o.userData.r1410Ink&&o.geometry?.attributes?.position;if(!pos)return;const step=Math.max(1,Math.floor(pos.count/m));for(let k=0;k<pos.count;k+=step){o.getVertexPosition(k,v);v.applyMatrix4(o.matrixWorld).project(cam);const y=(1-v.y)*H/2;if(Number.isFinite(y)){top=Math.min(top,y);bottom=Math.max(bottom,y);}}});return bottom-top;};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rs=()=>rnd()*2-1;
function body(o={}){const N=o.n||600,g=new T.BufferGeometry(),B=12;
 if(o.quant){const q=new Int16Array(N*3).map(()=>Math.round(rs()*32767));g.setAttribute('position',new T.BufferAttribute(q,3,true));}else g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3).map(()=>rs()*2),3));
 const si=new (o.u16?Uint16Array:Uint8Array)(N*4).map(()=>Math.floor(rnd()*B)),W=[];for(let k=0;k<N;k++){const w=[rnd(),rnd()<.5?0:rnd(),rnd()<.7?0:rnd(),0];if(o.none&&k%5===0)w.fill(0);W.push(...w);}
 g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',o.quant?new T.BufferAttribute(new Uint8Array(W.map(x=>Math.round(x*255))),4,true):new T.BufferAttribute(new Float32Array(W),4));
 if(o.morph){g.morphAttributes.position=[new T.BufferAttribute(new Float32Array(N*3).map(()=>rs()),3)];}
 const bones=[...Array(B)].map(()=>new T.Bone());bones.forEach((b,k)=>{b.position.set(rs(),rs(),rs());b.quaternion.setFromEuler(new T.Euler(rs(),rs(),rs()));if(k)bones[Math.floor(rnd()*k)].add(b);});
 const m=new T.SkinnedMesh(g,new T.MeshBasicMaterial()),grp=new T.Group();m.position.set(rs(),rs(),rs());m.scale.setScalar(.5+rnd());m.add(bones[0]);grp.add(m);m.bind(new T.Skeleton(bones));if(o.morph)m.morphTargetInfluences=[.4];
 bones.forEach(b=>{b.rotation.x+=rs();b.position.y+=rs()*.3;b.scale.setScalar(.8+rnd()*.4);});grp.position.set(rs()*5,rs(),rs()*5);grp.rotation.y=rs()*3;return {g:grp,m,bones};}
const cam=new T.OrthographicCamera(-6,6,4,-4,.1,100);cam.position.set(9,11,9);cam.lookAt(0,0,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();const r={camera:cam,projection:{height:504}};
for(const o of [{},{quant:true},{u16:true},{none:true},{quant:true,none:true},{n:1},{n:241},{n:5000}])for(let k=0;k<4;k++){const b=body(o),name=JSON.stringify(o)+k;ok(Object.is(now.projH(b,r,240),oldH(b,r,240)),'키 같음 '+name);
 if(now.skinAt){const at=now.skinAt(b.m),u=new T.Vector3(),v=new T.Vector3();let d=0;for(let j=0;j<b.m.geometry.attributes.position.count;j++){at(j,u);b.m.getVertexPosition(j,v);if(!(Object.is(u.x,v.x)&&Object.is(u.y,v.y)&&Object.is(u.z,v.z)))d++;}ok(d===0,'꼭짓점 비트까지 같음 '+name+' 다른 수 '+d);}else ok(false,'꼭짓점 '+name);}
{const b=body({morph:true});ok(now.skinAt?.(b.m)===null,'모프는 예전 길');ok(Object.is(now.projH(b,r,240),oldH(b,r,240)),'모프 키 같음');}
{const g=new T.Group();g.add(new T.Mesh(new T.BoxGeometry(1,2,1),new T.MeshBasicMaterial()));ok(now.skinAt?.(g.children[0])===null,'뼈 없는 몸은 예전 길');ok(Object.is(now.projH({g},r,240),oldH({g},r,240)),'뼈 없는 몸 키 같음');}
{const b=body({n:40}),q=body({n:40});b.g.add(q.g);ok(Object.is(now.projH(b,r,240),oldH(b,r,240)),'몸 둘 겹친 것');q.m.userData.r1410Ink=true;ok(Object.is(now.projH(b,r,240),oldH(b,r,240)),'먹선 껍질 뺌');}
// 다음 장면에 뼈가 움직이면 새 값을 낸다(옛 행렬을 붙들지 않음)
{const b=body();const a=now.projH(b,r,240);b.bones.forEach(x=>{x.position.y+=1.3;x.rotation.z+=.7;});const c=now.projH(b,r,240);ok(a!==c,'움직이면 바뀜');ok(Object.is(c,oldH(b,r,240)),'움직인 뒤도 같음');}
// 곱하기 횟수: 뼈 12개면 한 번 재는 데 12번 안팎(예전에는 꼭짓점 240개 × 뼈 1~3)
{const b=body();b.g.updateMatrixWorld(true);const P=T.Matrix4.prototype,o=P.multiplyMatrices;let c=0;P.multiplyMatrices=function(...a){c++;return o.apply(this,a);};const base=(()=>{b.g.updateMatrixWorld(true);const k=c;c=0;return k;})();now.projH(b,r,240);P.multiplyMatrices=o;ok(c-base<=12,'뼈 행렬 곱하기 '+(c-base)+'번(12 이하)');}
console.log(bad.length?'R3691 FAIL '+bad.length+'/'+n+'\n'+bad.slice(0,20).join('\n'):'R3691 cpu-check PASS '+n);process.exit(bad.length?1:0);})().catch(e=>{console.error(e);process.exit(1);});
