// R4037 영웅 둘레 비우기 (사용자 2026-12-31 "너가 추천한방향으로 개선작업", 발록 싸움에서 회색 연기와 흰 가지가 영웅을 덮던 것)
//  재 보니(qa/r4037, 헤드리스): 발록과 싸우는 91장면 모두에서 환도 자신의 먹 휩쓸기(R945)와 흰 타격 그림(R2400)이 영웅 앞에 그려졌다.
//   둘은 주인 종류가 'scene'·'projectile' 이라 투명도 규칙(R1369)과 몸 위 합계 한도(R1676)가 모두 건너뛰었다.
//  · 영웅이 3D 가 된 뒤로 '몸 뒤' 기운(R101·R111·R62)도 모두 몸 앞에 그려진다(3D 영웅은 2D 그림보다 먼저 그리는 층). 분신이 있으면 한 장면에 열다섯 벌이 겹쳐 몸이 뿌옇게 묻혔다.
//  · 그림 전체를 옅게 하면 먹 획의 맛이 죽는다 → 영웅 몸 둘레에서만 옅어지고 한 칸 밖은 그대로 둔다. 셰이더가 화면 자리로 재므로 그리는 장수는 늘지 않는다.
//  · 고르는 것은 영웅이 낸 먹·타격·핏자국 그림, 영웅의 기운, 그리고 보스 몸에 남는 칼자국(R2950)뿐이다. 위험 예고, 상태 표시, 몸, 보호막, 난초는 손대지 않는다.
//  판정·피해·그림의 자리와 차례는 그대로. 끄기: localStorage['storyworld.r4037.clear']='off'. 미검증: 실제 PC·휴대폰 GPU, 자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_CLEAR_R4037__)return;
const REV='R4037-hero-clear-1',KEY='storyworld.r4037.clear';
// rx·ry: 비우는 타원의 반지름(영웅 키의 배수). full: 다 비우는 안쪽. k: 가운데에서 덜어 내는 몫. tall: 영웅 키(화면 쪽 길이, 칸)
const CFG=Object.freeze({rx:.62,ry:.78,full:.6,k:.8,tall:1.373,lift:1.585});
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite;
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lastError=null;const stats={patched:0,restored:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};

function keep(x,y){const d=Math.hypot(x/CFG.rx,y/CFG.ry),s=Math.max(0,Math.min(1,(d-CFG.full)/(1-CFG.full)));return 1-CFG.k*(1-s*s*(3-2*s));}
const SOFT=/(?:^|\/)r945(?::(?:cloud|ink|white|blot)|\/hwando-ink-(?:sweep|vapor|burst|moon))|\/r2400\/hit-|\/r2586\/blood-ink|\/r100\/sig-slash|\/hwando\/basic\.|\/r1027\/slash-|\/r1034\//,KIND=new Set(['scene','effect','projectile']),known=new Map(),AURA=/^r101:aura-(?:back|front):hero|^r111:ego-(?:back|front)|^r62:passive-aura:hero/;
function pick(c){if(!c||c.kind!=='image'||!KIND.has(c.owner?.kind))return false;const id=c.owner.id;if(typeof id==='string'&&id.charCodeAt(0)===114/* r */&&AURA.test(id))return true;const p=c.sourcePath||'';let v=known.get(p);if(v===undefined){if(known.size>2000)known.clear();known.set(p,v=SOFT.test('/'+p));}return v;}

// ── 셰이더: 화면 자리에서 영웅까지의 거리로 투명도를 곱한다. 값은 모든 재질이 함께 쓴다 ──
let U=null;const uniforms=T=>U||(U={r4037H:{value:new T.Vector4(0,0,1,1)},r4037K:{value:on?CFG.k:0},r4037F:{value:new T.Vector4(0,0,1,1)},r4037L:{value:0}});
const END='#include <premultiplied_alpha_fragment>',before=(s,mark,add)=>{const i=s.lastIndexOf(mark);return i<0?s:s.slice(0,i)+add+s.slice(i);};
function inject(s,T,whole){/* whole: 보스 몸에 남는 자국은 몸 밖으로 삐져나온 자리까지 통째로 옅어진다 */if(s.fragmentShader.includes('r4037H'))return;s.uniforms=s.uniforms||{};Object.assign(s.uniforms,uniforms(T));
 s.vertexShader='varying vec2 r4037P;\n'+before(s.vertexShader,'}','\nr4037P=gl_Position.xy/gl_Position.w;\n');
 s.fragmentShader='varying vec2 r4037P;uniform vec4 r4037H,r4037F;uniform float r4037K,r4037L;\n'+before(s.fragmentShader,s.fragmentShader.includes(END)?END:'}',`\ngl_FragColor.a*=(1.-r4037K*(1.-smoothstep(${CFG.full},1.,length((r4037P-r4037H.xy)*r4037H.zw))))*${whole?'(1.-r4037L)':`(1.-r4037L*(1.-smoothstep(${CFG.full},1.,length((r4037P-r4037F.xy)*r4037F.zw))))`};\n`);}
const kept=new WeakMap();
function wear(m,T,whole=false){if(kept.has(m))return;const a=m.onBeforeCompile,b=m.customProgramCacheKey;kept.set(m,[a,b]);
 m.onBeforeCompile=function(s,...r){a?.call(this,s,...r);try{inject(s,T,whole);}catch(e){fail(e);}};m.customProgramCacheKey=function(){return(b?b.call(this):'')+(whole?'|r4037w':'|r4037');};m.needsUpdate=true;stats.patched++;}
function bare(m){const k=kept.get(m);if(!k)return;m.onBeforeCompile=k[0];m.customProgramCacheKey=k[1];m.needsUpdate=true;kept.delete(m);stats.restored++;}

// ── 영웅이 화면 어디에 있나 ──
let foot=null,side=null;
function aim(r){const T=r.T,p=window.player||G(()=>player,null),x=p?.x,y=p?.y;if(!fin(x)||!fin(y)||!r.camera)return;foot=foot||new T.Vector3();side=side||new T.Vector3();
 foot.set(x,0,y).project(r.camera);const fx=foot.x,fy=foot.y;side.set(x+Math.SQRT1_2,0,y-Math.SQRT1_2).project(r.camera);const w=Math.abs(side.x-fx)*CFG.tall;side.set(x,CFG.lift,y).project(r.camera);const h=side.y-fy;
 if(fin(fx+fy+w+h)&&w>1e-5&&h>1e-5)uniforms(T).r4037H.value.set(fx,fy+h*.5,1/(w*CFG.rx),1/(h*CFG.ry));}
// 두 번째 자리(R4038: 첫 보스의 기준 싸움에서 문지기의 몸). 평소에는 몫이 0 이라 아무 차이가 없다
let foe=null;const FOE=/\/r3791\/matter-shards|\/r190\/blood\//;
function aim2(r){const u=uniforms(r.T);if(!foe||!on){u.r4037L.value=0;return;}const{x,y,tall,wide,k}=foe;foot.set(x,0,y).project(r.camera);const fx=foot.x,fy=foot.y;side.set(x+Math.SQRT1_2,0,y-Math.SQRT1_2).project(r.camera);const w=Math.abs(side.x-fx)*wide;side.set(x,tall,y).project(r.camera);const h=side.y-fy;if(fin(fx+fy+w+h)&&w>1e-5&&h>1e-5){u.r4037F.value.set(fx,fy+h*.52,1/w,1/(h*.70));u.r4037L.value=k;}else u.r4037L.value=0;}
const MARK=Object.freeze(['r2950-gash-0','r2950-gash-1','r2460-gash-0','r2460-gash-1','r2460-cut']),marks=MARK.map(()=>null);let look=0;
function gashes(r){if(look-->0)return;look=foe&&!(marks[2]?.parent&&marks[4]?.parent)?2:60;for(let i=0;i<MARK.length;i++){if(marks[i]?.parent)continue;const m=r.scene?.getObjectByName?.(MARK[i]);if(m&&m!==marks[i]){marks[i]=m;wear(m.material,r.T,true);}}}
function after(cs,list){const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!r?.T||r.commands!==cs)return;
 for(let i=0;i<list.length;i++){const c=list[i];if(c?.kind!=='image')continue;const m=cs.rows.get(c.key)?.mesh?.material;if(!m)continue;const hit=pick(c)||!!foe&&KIND.has(c.owner?.kind)&&FOE.test('/'+(c.sourcePath||''));if(on&&hit)wear(m,r.T);else if(kept.has(m)&&!hit)bare(m);}
 if(on){aim(r);if(foot)aim2(r);gashes(r);}}
let worn=null;
function bind(){const cs=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.commands,null);if(!cs||cs===worn||typeof cs.render!=='function')return;const base=cs.render;
 const w=function(list,...a){if(foe&&Array.isArray(list))list=G(()=>window.__STORYWORLD_GATEKEEPER_FX_R4038__.sift(list),list);const out=base.call(this,list,...a);try{if(Array.isArray(list))after(this,list);}catch(e){fail(e);}return out;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}cs.render=w;worn=cs;marks.fill(null);look=0;}
let set1=false;
function install(){if(set1||typeof tick!=='function')return;set1=true;const base=tick,w=function(...a){const out=base.apply(this,a);if(on||worn)bind();return out;};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}tick=w;}
if(document.readyState==='complete')install();else addEventListener('load',install,{once:true});
function set(v){on=v!==false;if(U)U.r4037K.value=on?CFG.k:0;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;}
window.__STORYWORLD_HERO_CLEAR_R4037__=Object.freeze({revision:REV,CFG,pure:Object.freeze({keep,pick}),set,foe:v=>{if(v&&!foe)look=0;/* 싸움이 시작되면 자국 그림을 바로 찾는다 */if(U)U.r4037L.value=v&&foe&&on?v.k:0;foe=v||null;},live:v=>{if(U)U.r4037K.value=v?CFG.k:0;},inspect:()=>({revision:REV,on,bound:!!worn,at:U?{...U.r4037H.value}:null,...stats,lastError})});
})();
