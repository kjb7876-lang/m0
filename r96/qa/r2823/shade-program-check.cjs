// R2823 굴곡 그늘이 몹마다 셰이더를 새로 만들지 않게: 밝기 되돌림(r2822Gain·DIM_WHITE)이 달라도 셰이더는 하나, 밝기는 값으로 넘기는지.
//  몹마다 셰이더가 따로면 그 몹이 처음 나올 때 만드느라 화면이 멈칫한다. 그늘 파일을 기다리는 일도 꼭 필요한 모델에만.
const fs=require('fs'),path=require('path'),assert=require('assert'),RT=path.join(__dirname,'../../runtime-text/'),src=fs.readFileSync(process.env.SRC||RT+'mob-3d-hf-r1410.js','utf8');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
(async()=>{
 const a=src.indexOf('function tone(source,id)'),b=src.indexOf('m.needsUpdate=true;return m;}',a);assert(a>0&&b>a,'tone 을 찾지 못함');
 const tone=new Function('DIM_WHITE','isCard','SELF_LIT','T','cardMap',src.slice(a,b)+'m.needsUpdate=true;return m;}\nreturn tone;')({dark:.6,lit:1.3},id=>id==='card',.62,{DoubleSide:2,ShaderChunk:{}},s=>s);
 const mat=o=>({name:'paint-ao',vertexColors:true,map:{},userData:{},emissive:{r:0,g:0,b:0,setRGB(r,g,b){Object.assign(this,{r,g,b});}},metalness:0,roughness:.8,...o,clone(){return mat({...o});}});
 const run=(gain,id='x',o={})=>{const m=tone(mat({userData:gain?{r2822Gain:gain}:{},...o}),id),s={uniforms:{},fragmentShader:'#include <map_fragment>\n#include <emissivemap_fragment>\n#include <colorspace_fragment>'};m.onBeforeCompile(s);return{s:s.fragmentShader,k:m.customProgramCacheKey(),v:Object.values(s.uniforms)[0]?.value,u:Object.keys(s.uniforms)[0]};};
 // 파일에 실제로 담긴 밝기 값 모두가 한 셰이더
 const B=fs.readFileSync(RT+'assets/r2822/mob-shade.bin'),ix=JSON.parse(B.subarray(4,4+B.readUInt32LE(0))),G=[...new Set(Object.values(ix).map(r=>r[2]).filter(g=>g!==1))];ok(G.length>5,'밝기 값이 여럿 '+G.length);
 const R=G.map(g=>run(g));ok(new Set(R.map(r=>r.k)).size===1,'밝기가 달라도 셰이더 열쇠는 하나: '+new Set(R.map(r=>r.k)).size);ok(new Set(R.map(r=>r.s)).size===1,'셰이더 글도 하나');
 ok(R.every((r,i)=>Math.abs(r.v-G[i])<1e-6),'밝기는 값으로 넘김');ok(new RegExp('uniform float '+R[0].u+';').test(R[0].s)&&new RegExp('gl_FragColor\\.rgb\\*='+R[0].u+';').test(R[0].s),'셰이더가 그 값을 곱함');
 const d=run(1.1,'dark'),l=run(0,'lit');ok(Math.abs(d.v-.66)<1e-6,'몹 밝기와 되돌림을 함께 곱함');ok(d.k===l.k&&d.s===l.s&&Math.abs(l.v-1.3)<1e-6,'원래 밝기표가 있는 몹도 같은 셰이더');
 // 경계: 밝기 1 은 예전 그대로, 글이 다르면 열쇠도 다름
 const one=run(0);ok(one.u===undefined&&!/uniform float/.test(one.s),'밝기를 안 바꾸는 몹은 그대로');const V=[one,R[0],run(0,'card'),run(1.1,'card'),run(0,'x',{name:'paint',vertexColors:false}),run(1.1,'x',{name:'paint',vertexColors:false})];
 for(let i=0;i<V.length;i++)for(let j=0;j<i;j++)ok(V[i].s===V[j].s||V[i].k!==V[j].k,'셰이더 글이 다르면 열쇠도 다름 '+i+'·'+j);
 // 그늘 파일 기다리기
 const p=src.indexOf('/*r2822:begin*/'),q=src.indexOf('/*r2822:end*/'),make=f=>new Function('fetch','T','localStorage',src.slice(p,q)+'\nreturn shadeModel;')(f,{BufferAttribute:class{constructor(a){this.array=a;}}},{getItem:()=>null});
 const [f0,[,c0]]=Object.entries(ix)[3],scene=(c,color)=>{const m={isMesh:true,geometry:{attributes:{position:{count:c},...(color&&{color:{}})},setAttribute(k,v){this.attributes[k]=v;}},material:{name:'paint',userData:{},clone(){return{...this};}}};return{m,traverse(f){f(m);}};},soon=(pr,ms)=>Promise.race([pr.then(()=>true),new Promise(r=>setTimeout(r,ms,false))]);
 ok(await soon(make(()=>new Promise(()=>{}))(scene(c0,true),'assets/mob3d/x.glb'),100),'제 그늘이 이미 있는 새 모델은 파일을 기다리지 않음');
 const cut=B.buffer.slice(B.byteOffset,B.byteOffset+4+B.readUInt32LE(0)+10),s=scene(c0);await make(async()=>({ok:true,arrayBuffer:async()=>cut}))(s,f0);ok(!s.m.geometry.attributes.color&&s.m.material.name==='paint','파일이 잘려 오면 모델은 그대로(검게 나오지 않음)');
 const L=src.slice(src.indexOf('function load(id){'),src.indexOf('await shadeModel(gltf.scene'));ok(/shadeEarly\(\);[^\n]*\n Promise\.all\(\[modules\(\),fetch\(KINDS\[id\]\.glb/.test(L),'그늘 파일은 모델과 함께 받기 시작함');
 let hits=0;const early=new Function('fetch','T','localStorage',src.slice(p,q)+'\nreturn shadeEarly;');early(async()=>{hits++;return{ok:false};},{},{getItem:()=>'off'})();ok(hits===0,'꺼 두면 받지 않음');early(async()=>{hits++;return{ok:false};},{},{getItem:()=>null})();ok(hits===1,'켜 있으면 받음');
 console.log('R2823 그늘 셰이더 하나로 PASS',n);process.exit(0);})().catch(e=>{console.log('FAIL',e.message);process.exit(1);});
