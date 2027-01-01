// R4037 영웅 둘레 비우기: 환도의 먹 휩쓸기·흰 타격 그림처럼 영웅 자신이 낸 그림이 제 몸을 덮지 않게 하는지 계산만으로 확인한다(그래픽 확인이 아님).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.join(__dirname,'..','..'),SRC=path.join(ROOT,'client-source','hero-clear-r4037.js');
let n=0,bad=0;const ok=(v,m,x)=>{n++;if(!v)bad++;console.log((v?'ok   ':'FAIL ')+m+(x===undefined?'':' '+JSON.stringify(x)));},near=(a,b,e)=>Math.abs(a-b)<=e;
const src=fs.existsSync(SRC)?fs.readFileSync(SRC,'utf8'):'';
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}project(c){const k=c.zoom;const X=(this.x-this.z)*.7071-c.at[0],Y=this.y*.866-(this.x+this.z)*.3536-c.at[1];this.x=X*k/6.4;this.y=Y*k/3.6;this.z=0;return this;}}
class V4{constructor(x=0,y=0,z=0,w=0){Object.assign(this,{x,y,z,w});}set(x,y,z,w){Object.assign(this,{x,y,z,w});return this;}}
const BASIC={vertexShader:'void main(){\n#include <project_vertex>\n}',fragmentShader:'void main(){\nvec4 diffuseColor=vec4(1.0);\n#include <opaque_fragment>\n#include <colorspace_fragment>\n#include <premultiplied_alpha_fragment>\n}'},GASH={vertexShader:'void main(){gl_Position=vec4(1.0);}',fragmentShader:'void main(){gl_FragColor=vec4(1.0);}'};
function game(o={}){const store=o.store||{},rows=new Map(),mat=(kind='basic')=>{let key=kind==='basic'?'original-css-color-filter-v1':'gash',born=0;const m={kind,transparent:true,opacity:1,version:0,isShaderMaterial:kind!=='basic',uniforms:kind==='basic'?undefined:{},onBeforeCompile(s){born++;s.fragmentShader='uniform mat3 sourceFilterMatrix;\n'+s.fragmentShader;},customProgramCacheKey:()=>key,set needsUpdate(v){this.version++;},born:()=>born};return m;};
 const camera={zoom:1,at:[0,0]},base=function(L){W.calls++;W.got=L;for(const c of L)if(c.kind!=='text'&&!rows.has(c.key))rows.set(c.key,{mesh:{material:mat()}});for(const k of [...rows.keys()])if(!L.some(c=>c.key===k))rows.delete(k);return 7;};
 const commands={rows,render:base},scene={kids:[],traverse(f){this.kids.forEach(f);},getObjectByName(s){return this.kids.find(k=>k.name===s);}};
 const W={calls:0,console,Math,Number,Object,Array,String,JSON,Map,Set,WeakMap,WeakSet,Infinity,NaN,Error,RegExp,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}},player:{x:0,y:0,hero:'hwando'},room:{id:'dist06'},TILE:64,zoom:1,time:1,actorHeight:()=>66,document:{readyState:'complete'},addEventListener(){},tick(){W.time+=1/60;},draw(){},project:(x,y)=>({x:640+(x-y)*45,y:374+(x+y)*22})};
 W.window=W;W.__STORYWORLD_PHASE1__={controller:{state:{three:{T:{Vector3:V3,Vector4:V4},commands,scene,camera}}}};vm.createContext(W);if(src)vm.runInContext(src,W);W.rows=rows;W.camera=camera;W.scene=scene;W.mat=mat;W.commands=commands;W.store=store;W.show=L=>{W.tick(1/60);W.draw();return commands.render(L);};W.api=()=>W.__STORYWORLD_HERO_CLEAR_R4037__;return W;}
const img=(key,sourcePath,kind='scene',id='scene')=>({key,kind:'image',sourcePath,owner:{kind,id},style:{globalAlpha:.33},points:[[0,0],[400,0],[400,100],[0,100]],order:9});
const compile=m=>{const s={uniforms:{},...(m.kind==='basic'?BASIC:GASH)};m.onBeforeCompile(s);return s;},hit=m=>/r4037/i.test(m.customProgramCacheKey());
const A=game(),P=A.api()?.pure;ok(!!P,'파일이 돌고 계산 함수를 내놓는다');const f=P?.keep||(()=>NaN);
// 1. 얼마나 남기나(1 = 그대로). x·y 는 영웅 몸 가운데에서 잰 거리(영웅 키의 배수)
ok(f(0,0)>=.15&&f(0,0)<=.35,'몸 한가운데에서는 원래의 15~35%만 남는다(아주 없애지는 않음)',f(0,0));
ok([[0,.4],[0,-.45],[.2,.2],[-.2,-.3]].every(([x,y])=>f(x,y)<=.55),'머리·발·어깨 자리도 55% 아래',[f(0,.4),f(0,-.45),f(.2,.2)].map(v=>+v?.toFixed(2)));
ok([[1.1,0],[-1.1,0],[0,1.2],[0,-1.2],[2,2]].every(([x,y])=>f(x,y)===1),'한 칸 밖은 그대로다(먼 쪽 먹 획·적 위의 타격은 안 바뀜)',[f(1.1,0),f(0,1.2)]);
{let worst=0,down=0;for(let k=0;k<16;k++){const a=k/16*6.2832;let p=f(0,0);for(let r=.01;r<1.6;r+=.01){const v=f(Math.cos(a)*r,Math.sin(a)*r);worst=Math.max(worst,Math.abs(v-p));if(v<p-1e-9)down++;p=v;}}ok(worst<.05&&down===0,'가장자리가 잘린 자국 없이 이어지고, 멀어질수록 되살아난다',+worst.toFixed(3));}
// 2. 무엇을 옅게 하나
const pick=P?.pick||(()=>null),yes=['assets/r945/hwando-ink-sweep.webp','assets/r945/hwando-ink-vapor.webp','r945:cloud','r945:ink','r945:white','assets/r2400/hit-hwando.webp','assets/r2400/hit-slayer.webp','assets/r2586/blood-ink.webp','assets/r100/sig-slash-pale.webp','assets/vfx/hwando/basic.webp','assets/r1027/slash-hwando.webp'];
const no=[['boss-vfx/balrog_chain_whip_wave.webp','hazard','hazard:1'],['fx/boss-fire-wall.webp','effect','r1:boss:pattern:2'],['ailments-r61/fire.webp','hazard','r1:hazard:3'],['assets/r1153/status-overlay.webp','effect','r1:st:actor:curse'],['hwando/attack-e.webp','hero','hero:1'],['r1027/barrier.webp','hero','hero:1'],['actors/balrog/attack.webp','enemy','enemy:4'],['assets/r945/hwando-orchid-slash.webp','scene','scene'],['assets/r2400/hit-hwando.webp','hero','hero:1'],['','ground','ground']];
ok(yes.every(s=>pick(img('a',s))===true),'영웅이 낸 먹·타격·핏자국 그림을 고른다',yes.filter(s=>pick(img('a',s))!==true));
ok(!!P&&no.every(([s,k,i])=>!pick(img('a',s,k,i))),'위험 표시·상태 표시·영웅과 적의 몸·보호막·난초는 고르지 않는다',no.filter(([s,k,i])=>pick(img('a',s,k,i))));
ok(!!P&&!pick({kind:'text',owner:{kind:'scene',id:'scene'},text:'r945:cloud'})&&!pick(null)&&!pick({kind:'fill'}),'글자·빈 값은 건너뛴다');
// 화면에서 재어 고친 조건: 영웅이 3D 가 된 뒤로 '몸 뒤' 기운이 모두 몸 앞에 그려진다(3D 영웅은 2D 보다 먼저 그리는 층). 처음에는 기운을 '고르지 않을 것'에 넣었으나, 재 보니 몸을 가장 많이 덮는 것이 기운이었다
{const A=[['r106fx:glow:214.222.234:255.198.72','r101:aura-back:hero'],['r106fx:flame:255.198.72:214.222.234','r101:aura-back:hero'],['r106fx:orb:214.222.234:255.198.72','r101:aura-front:hero'],['assets/r1041/fx-c4-ground-ring.webp','r101:aura-back:hero'],['r1286:cloud:loop:hwando:9','r111:ego-back'],['auras-r62/ego-halo.webp','r62:passive-aura:hero:ego'],['auras-r62/resonance-petals.webp','r62:passive-aura:hero:resonance']];
 ok(!!P&&A.every(([s,i])=>pick(img('a',s,'effect',i))),'영웅의 기운(뒤·앞·EGO 구름·상시 기운)도 고른다',A.filter(([s,i])=>!pick(img('a',s,'effect',i))).map(v=>v[1]));
 ok(!!P&&!pick(img('a','r106fx:ring:100.27.37:160.40.52','effect','r101:rank:dist06:dist06-boss'))&&!pick(img('a','r106fx:glow:1.1.1:2.2.2','effect','r101:aura-back:enemy:7')),'보스의 표식과 적의 기운은 그대로');}
// 3. 그리는 길
{const W=game(),L=[img('s','assets/r945/hwando-ink-sweep.webp'),img('b','fx/boss-fire-wall.webp','hazard','hazard:1'),{key:'t',kind:'text',text:'가',owner:{kind:'scene',id:'scene'},style:{}}],copy=JSON.stringify(L),r=W.show(L);
 ok(r===7&&W.calls===1&&W.got===L&&JSON.stringify(L)===copy,'원래 그리기를 한 번 부르고, 명령 목록(투명도·자리·차례)은 건드리지 않는다');
 const a=W.rows.get('s')?.mesh.material,b=W.rows.get('b')?.mesh.material;ok(!!a&&hit(a)&&!hit(b),'고른 그림의 재질에만 비우기가 붙는다');
 const s=compile(a),u=Object.keys(s.uniforms).filter(k=>/4037/.test(k));ok(a.born()===1&&s.fragmentShader.includes('sourceFilterMatrix'),'원래 재질의 색 거르개가 그대로 산다');
 ok(u.length>0&&/4037/.test(s.vertexShader)&&/gl_FragColor\.a\s*\*=/.test(s.fragmentShader),'화면 자리로 투명도를 곱한다');
 ok(s.fragmentShader.indexOf('gl_FragColor.a')<s.fragmentShader.indexOf('#include <premultiplied_alpha_fragment>'),'투명도를 미리 곱하는 단계보다 먼저 곱한다');
 const v=a.version,k=a.customProgramCacheKey();for(let i=0;i<30;i++)W.show(L);ok(a.version===v&&a.customProgramCacheKey()===k&&hit(a),'같은 그림을 이어 그려도 재질을 다시 짓지 않는다');
 W.show([...L,img('s2','assets/r2400/hit-hwando.webp','projectile','r2400:mark:hwando')]);const c=W.rows.get('s2').mesh.material,z=compile(c);ok(hit(c)&&c.customProgramCacheKey()===k&&u.length>0&&u.every(q=>z.uniforms[q]===s.uniforms[q]),'그림이 늘어도 셰이더는 하나, 자리 값은 함께 쓴다');
 const at=()=>{const w=s.uniforms[u.find(q=>s.uniforms[q].value instanceof V4)]?.value;return w?[w.x,w.y,w.z,w.w]:[NaN,NaN,NaN,NaN];};W.show(L);const p0=at();W.player.x+=2;W.show(L);const p1=at();ok(near(p1[0]-p0[0],2*.7071/6.4,.002)&&near(p1[1]-p0[1],-2*.3536/3.6,.002),'비우는 자리가 영웅을 따라 움직인다',[p0,p1].map(v=>v.map(x=>+(+x).toFixed(3))));
 W.camera.zoom=2;W.show(L);const p2=at();ok(near(p2[2],p1[2]/2,1e-3)&&near(p2[3],p1[3]/2,1e-3)&&p1[2]>0,'확대하면 비우는 넓이도 함께 커진다');
 W.player.x=NaN;let threw=false;try{W.show(L);}catch(_){threw=true;}ok(!threw&&at().every(Number.isFinite)&&W.api()?.inspect().errors===0,'영웅 자리가 잠깐 이상해도 그리기는 멈추지 않는다');}
// 4. 보스 몸에 남는 칼자국(R2950, 저만의 셰이더)도 영웅 자리에서는 비운다
{const W=game(),g=[0,1].map(i=>({name:'r2950-gash-'+i,material:W.mat('gash')}));W.scene.kids.push(...g);for(let i=0;i<70;i++)W.show([]);ok(g.every(m=>hit(m.material)),'보스 몸의 칼자국 둘에도 붙는다');const s=compile(g[0].material);ok(/4037/.test(s.vertexShader)&&/gl_FragColor/.test(s.fragmentShader.split('4037').slice(1).join('4037')),'저만의 셰이더에도 글이 바르게 들어간다');}
// 5. 끄기와 되돌리기
{const W=game({store:{'storyworld.r4037.clear':'off'}});W.show([img('s','assets/r945/hwando-ink-sweep.webp')]);ok(!!W.api()&&!hit(W.rows.get('s').mesh.material),'설정으로 끄면 아무것도 붙지 않는다');}
{const W=game(),L=[img('s','assets/r945/hwando-ink-sweep.webp')];W.show(L);const m=W.rows.get('s').mesh.material,s=compile(m),k=Object.keys(s.uniforms).find(q=>typeof s.uniforms[q].value==='number');W.api()?.set(false);W.show(L);const z=s.uniforms[k]?.value;W.api()?.set(true);W.show(L);ok(z===0&&s.uniforms[k].value>.5,'켜 둔 채 끄면 바로 원래 그림으로, 켜면 다시',[z,s.uniforms[k]?.value]);}
// 첫 보스 싸움(R4038): 싸움이 시작되면 자국 그림을 바로 찾고, 자국은 몸 밖으로 삐져나온 자리까지 통째로 옅어진다
{const W=game();for(let i=0;i<5;i++)W.show([]);const g=['r2460-gash-0','r2460-cut'].map(name=>({name,parent:W.scene,material:W.mat('gash')}));W.scene.kids.push(...g);W.api()?.foe({x:0,y:0,tall:2.7,wide:1,k:.8});for(let i=0;i<3;i++)W.show([]);ok(g.every(m=>hit(m.material)),'싸움이 시작되면 세 장면 안에 자국 그림을 찾는다');
 const l=compile(g[0].material).fragmentShader.split('\n').find(q=>/gl_FragColor\.a\*=/.test(q))||'';ok(/\(1\.-r4037L\)/.test(l),'자국은 자리와 상관없이 같은 몫으로 옅어진다');
 const W2=game();W2.show([img('a','assets/r945/hwando-ink-sweep.webp')]);const l2=compile(W2.rows.get('a').mesh.material).fragmentShader;ok(/r4037L\*\(1\.-smoothstep/.test(l2),'다른 그림은 몸 둘레에서만 옅어진다');}
// 셰이더 글을 그대로 셈해 본다: 두 몫은 따로 곱해져야 한다(괄호가 빠져 보스 몫이 영웅 몫을 깎던 잘못)
{const ev=(m,o)=>{const l=(compile(m).fragmentShader.split('\n').find(q=>/gl_FragColor\.a\*=/.test(q))||'').replace(/^.*?a\*=/,'').replace(/;.*$/,'').replace(/\(r4037P-r4037H\.xy\)\*r4037H\.zw/g,'dH').replace(/\(r4037P-r4037F\.xy\)\*r4037F\.zw/g,'dF').replace(/(\d)\.(?!\d)/g,'$1.0');return new Function('dH','dF','r4037K','r4037L','length','smoothstep','return '+l)(o.h,o.f,o.K,o.L,x=>x,(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);});},near=(a,b)=>Math.abs(a-b)<1e-9;
 const W=game(),g={name:'r2460-gash-0',parent:W.scene,material:W.mat('gash')};W.scene.kids.push(g);W.api()?.foe({x:0,y:0,tall:2.7,wide:1,k:.8});for(let i=0;i<3;i++)W.show([img('a','assets/r945/hwando-ink-sweep.webp')]);const a=W.rows.get('a').mesh.material,b=g.material;
 ok(near(ev(a,{h:9,f:0,K:.8,L:.9}),.1)&&near(ev(a,{h:0,f:9,K:.8,L:.9}),.2)&&near(ev(a,{h:0,f:0,K:.8,L:.9}),.02)&&near(ev(a,{h:9,f:9,K:.8,L:.9}),1),'영웅 몫과 보스 몫이 따로 곱해진다');
 const u=compile(b).uniforms;W.api()?.foe({x:0,y:0,tall:2.7,wide:1,k:.3});ok(near(u.r4037L?.value,.3),'보스 몫은 같은 장면에 바로 바뀐다(한 장면 늦지 않는다)');
 ok(near(ev(b,{h:9,f:9,K:.8,L:.9}),.1)&&near(ev(b,{h:9,f:9,K:.8,L:0}),1),'자국은 어디서나 보스 몫만큼 옅어진다');}
{const W=game();W.__STORYWORLD_PHASE1__.controller.state.three=null;let threw=false;try{W.tick(1/60);W.draw();}catch(_){threw=true;}ok(!!W.api()&&!threw,'3D 그리기가 없는 화면에서도 조용하다');}
ok(!!src&&!/Math\.random|\.hp\s*[-+]?=[^=]|damage|player\.(?:x|y)\s*[-+]?=[^=]/.test(src.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'')),'난수·체력·피해·자리는 쓰지 않는다');
{const t=p=>{try{return fs.readFileSync(path.join(ROOT,p),'utf8');}catch(_){return '';}},h=t('runtime-text/index.html');ok(/hero-clear-r4037\.js/.test(t('../scripts/verify-r96-public.py'))&&/r4037-cpu-check/.test(t('../.github/workflows/pages.yml'))&&/hero-clear-r4037\.js/.test(t('runtime-manifest.json'))&&(h.match(/<script src="\.\/hero-clear-r4037\.js"><\/script>/g)||[]).length===1&&t('runtime-text/hero-clear-r4037.js')===src&&!!src,'공개 확인 목록·자동 검사·파일 목록에 있고 두 벌이 같다');}
// 촬영 도구가 부르는 옆 파일은 모두 저장소에 있어야 다시 돌려 볼 수 있다
{const miss=[];let seen=0;for(const d of ['r4035','r4036','r4037','r4038']){const D=path.join(ROOT,'qa',d);if(!fs.existsSync(D))continue;for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.mjs')))for(const m of fs.readFileSync(path.join(D,f),'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)){seen++;if(!fs.existsSync(path.join(D,m[1])))miss.push(d+'/'+f+' → '+m[1]);}}ok(seen>0&&!miss.length,'촬영 도구가 부르는 옆 파일이 모두 있다'+(miss.length?' (없음: '+miss.join(', ')+')':''));}
console.log(`R4037 CPU ${n-bad}/${n}`);process.exit(bad?1:0);
