// R2821 굴곡 그늘: 새 모델 넷에 점마다 그늘(COLOR_0)이 적혀 있고, 게임이 스스로 비추는 빛에도 그 그늘을 곱하는지.
//  경계: 그늘 표시(paint-ao)가 없는 모델(보스·소환수의 점 빛깔)과 점 빛깔이 없는 옛 모델의 셰이더는 그대로여야 한다.
const fs=require('fs'),path=require('path'),assert=require('assert'),{pathToFileURL}=require('url');
const RT=path.join(__dirname,'../../runtime-text/'),src=fs.readFileSync(process.env.SRC||RT+'mob-3d-hf-r1410.js','utf8');
const a=src.indexOf('function tone(source,id)'),b=src.indexOf('m.needsUpdate=true;return m;}',a);assert(a>0&&b>a,'tone 을 찾지 못함');
const tone=new Function('DIM_WHITE','isCard','SELF_LIT','T','cardMap',src.slice(a,b)+'m.needsUpdate=true;return m;}\nreturn tone;')({},id=>id==='card',.62,{DoubleSide:2,ShaderChunk:{}},s=>s);
const mat=o=>({name:'paint',map:{},emissive:{r:0,g:0,b:0,setRGB(r,g,b){Object.assign(this,{r,g,b});}},metalness:0,roughness:.8,...o,clone(){return mat({...o});}});
const run=(o,id='x')=>{const m=tone(mat(o),id),s={fragmentShader:'#include <map_fragment>\n#include <emissivemap_fragment>\n#include <colorspace_fragment>'};m.onBeforeCompile(s);return{s:s.fragmentShader,k:m.customProgramCacheKey()};};
let n=0;const ok=(v,t)=>{assert(v,t);n++;},hit=r=>(r.s.match(/totalEmissiveRadiance\s*\*=\s*vColor\.rgb/g)||[]).length;
const on=run({name:'paint-ao',vertexColors:true}),off=run({}),boss=run({name:'body',vertexColors:true}),bare=run({name:'paint-ao',vertexColors:false});
ok(hit(on)===1,'그늘 모델의 스스로 비추는 빛에 그늘을 한 번 곱함');ok(on.s.indexOf('vColor')>on.s.indexOf('<emissivemap_fragment>'),'곱하는 자리가 빛을 더한 뒤');
ok(hit(off)===0,'점 빛깔 없는 옛 모델은 그대로');ok(hit(boss)===0,'다른 모델의 점 빛깔은 건드리지 않음');ok(hit(bare)===0,'이름만 있고 점 빛깔이 없으면 그대로(셰이더가 깨지지 않음)');ok(on.k!==off.k,'셰이더를 따로 만듦');ok(off.k===boss.k,'옛 모델의 셰이더 열쇠는 그대로');ok(run({name:'paint-ao',vertexColors:true},'card').s.includes('vColor'),'카드 몹 길에서도 곱함');
(async()=>{const {MeshoptDecoder:D}=await import(pathToFileURL(RT+'vendor/three/examples/jsm/libs/meshopt_decoder.module.js').href);await D.ready;
 for(const f of ['wall-clockhand-wreck','next-seat-shot','vacancy-mark-remnant','black-loop-sparrer']){const B=fs.readFileSync(RT+'assets/mob3d/r2821-'+f+'.glb'),k=B.readUInt32LE(12),g=JSON.parse(B.subarray(20,20+k)),bin=B.subarray(28+k),p=g.meshes[0].primitives[0],A=g.accessors[p.attributes.COLOR_0];
  ok(g.materials[p.material].name==='paint-ao',f+' 그늘 표시');ok(A&&A.normalized&&A.count===g.accessors[p.attributes.POSITION].count,f+' 점마다 그늘');
  const v=g.bufferViews[A.bufferView],x=v.extensions?.EXT_meshopt_compression;let o;if(x){o=new Uint8Array(x.count*x.byteStride);D.decodeGltfBuffer(o,x.count,x.byteStride,bin.subarray(x.byteOffset||0,(x.byteOffset||0)+x.byteLength),x.mode,x.filter);}else o=bin.subarray(v.byteOffset||0);
  const st=x?.byteStride||v.byteStride||4,c=[];for(let i=0;i<A.count;i++)c.push(o[i*st+(A.byteOffset||0)]/255);c.sort((a,b)=>a-b);const q=u=>c[Math.floor((c.length-1)*u)];
  ok(q(.05)>.03&&q(.05)<.5,f+' 깊은 데가 어두움(새까맣지는 않음) '+q(.05).toFixed(2));ok(q(.97)>.75,f+' 드러난 데는 밝음 '+q(.97).toFixed(2));}
 console.log('R2821 굴곡 그늘 PASS',n);})().catch(e=>{console.log('FAIL',e.message);process.exit(1);});
