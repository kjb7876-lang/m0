// R1510d 브라우저 검사(헤드리스 소프트웨어 렌더링 — 실기기·GPU 아님): 무한생존 → 탑 → 완전 3D 들어가기·나오기를 CYCLES 번(기본 4) 되풀이하고,
//  쿼터뷰로 나올 때마다 수가 같은지 본다(완전 3D 장면 영웅·보스 2개는 다시 쓰려고 남겨 두고, 탑 보스 3D 몹 4개는 바깥 장면 것 — 둘 다 정상). 고치기 전: 한 번 드나들 때마다 2개씩 쌓임(6·8·10·12).
//  안에 있을 때 수(inn)는 바깥 장면에서 앞 보스 3D 몹이 잠깐 겹쳐 남는 때가 있어 단언하지 않고 info 로만 적는다.
import {createRequire} from 'node:module';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const URL=process.env.SW_URL||'http://127.0.0.1:4410/m0/',CYC=+process.env.CYCLES||4;
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch({args:['--disable-dev-shm-usage']});const ctx=await b.newContext({viewport:{width:640,height:360}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto(URL+'?tower3d87=1',{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
await p.evaluate(async()=>{await window.__STORYWORLD_SURVIVAL_R600__.start('hwando','normal');});await p.waitForFunction(()=>!loading,null,{timeout:150000});
await p.evaluate(()=>{player.invincible=1e9;});await p.waitForTimeout(800);
// 뼈 텍스처 추적: Texture.prototype.needsUpdate 를 감싸 computeBoneTexture 에서 만든 것만 표시, gl 텍스처 생성·삭제로 살아 있는 것만 센다.
const hooked=await p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,gl=r.getContext();const live=new Set();window.__R1510D={live,bones:new Set()};
 const c=gl.createTexture.bind(gl),d=gl.deleteTexture.bind(gl);gl.createTexture=function(){const t=c();live.add(t);return t;};gl.deleteTexture=function(t){live.delete(t);return d(t);};
 const P=r.properties,g0=P.get.bind(P);let proto=null;P.get=function(o){if(o&&o.isTexture&&!proto){proto=o;}return g0(o);};
 return new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>{let pr=proto;while(pr&&!Object.getOwnPropertyDescriptor(pr,'needsUpdate'))pr=Object.getPrototypeOf(pr);if(!pr)return res(false);
  const D=Object.getOwnPropertyDescriptor(pr,'needsUpdate');Object.defineProperty(pr,'needsUpdate',{configurable:true,get:D.get,set(v){if(v&&this.isDataTexture&&/computeBoneTexture/.test(new Error().stack||''))__R1510D.bones.add(this);D.set.call(this,v);}});res(true);})));});
ok(hooked,'뼈 텍스처 추적 준비');
const count=()=>p.evaluate(()=>{const r=window.__STORYWORLD_PHASE1__.controller.state.three.renderer;let n=0;for(const t of __R1510D.bones){const q=r.properties.get(t);if(q&&q.__webglTexture&&__R1510D.live.has(q.__webglTexture))n++;}return {bones:n,tex:r.info.memory.textures};});
const seq=[];
for(let i=0;i<CYC;i++){
 await p.evaluate(async()=>{try{await window.__STORYWORLD_TOWER_R1431__.enter({floor:1});}catch(e){}});await p.waitForFunction(()=>!loading,null,{timeout:150000}).catch(()=>{});
 await p.evaluate(async()=>{try{await window.__STORYWORLD_TOWER_FULL3D_R1487__.enter3d();}catch(e){}});
 await p.waitForFunction(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active===true,null,{timeout:180000}).catch(()=>{});
 await p.waitForTimeout(2500);const inn=await count();
 await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.leave3d('quarter'));await p.waitForTimeout(2500);const out=await count();seq.push({inn,out});console.log('info',i,JSON.stringify({inn,out}));}
ok(seq[0].inn.bones>0,'완전 3D 안에서 뼈 텍스처가 잡힘(추적이 동작) '+seq[0].inn.bones);
ok(seq.every(s=>s.out.bones===seq[0].out.bones),'쿼터뷰로 나올 때마다 뼈 텍스처 수 같음(탑 안에서는 장면을 다시 쓰려고 남겨 둠) '+JSON.stringify(seq.map(s=>s.out.bones)));
ok(seq[CYC-1].out.bones<=seq[0].out.bones,'여러 번 드나든 뒤에도 처음보다 늘지 않음 '+JSON.stringify([seq[0].out.bones,seq[CYC-1].out.bones]));
ok(errs.length===0,'페이지 오류 0 '+errs.join(' | '));
console.log(JSON.stringify({pass,fail}));await b.close();process.exit(fail?1:0);
