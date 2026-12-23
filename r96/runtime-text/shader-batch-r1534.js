// R1534 새 지역 첫 장면의 멈춤 줄이기 — 셰이더를 하나씩 만들고 기다리던 것을, 그리기 직전에 한꺼번에 만들기 시작한다.
//  (사용자 2026-12-21 "특히 시각적으로 퀄이 높아야 해 렉 없고 이미지 어색함·버그 없고")
//  원인: three 는 재질을 처음 그릴 때 셰이더를 만들고 곧바로 결과를 물어본다(getProgramInfoLog) → 드라이버가 끝낼 때까지 화면이 선다.
//   지역에 처음 들어가면 새 셰이더가 44~54개고 그중 33개가 첫 장면에 몰려, 만들기·기다리기를 33번 차례로 했다.
//  고침: three 가 장면을 그리기 직전 부르는 scene.onBeforeRender 에서, 이번에 그릴 물체의 새 재질을 모아 renderer.compile 로 먼저 모두 시작한다.
//   크롬·엣지는 시작해 둔 셰이더를 여러 줄로 나란히 만들므로(KHR_parallel_shader_compile) 기다림이 '합'이 아니라 '가장 긴 것'에 가까워진다.
//   render 감싸기가 아니라 onBeforeRender 인 까닭: 색·수묵·조명 오버레이가 render 감싸기 안에서 재질의 셰이더를 고친다 → 그보다 먼저 만들면 버릴 셰이더가 생긴다.
//  그림·순서·판정·저장은 바꾸지 않는다(만드는 셰이더는 같고 시작하는 때만 앞당김). 끄기: localStorage['storyworld.r1534.shaderBatch']='off'
(()=>{'use strict';
if(window.__STORYWORLD_SHADER_BATCH_R1534__)return;
const REV='R1534-shader-batch-1',KEY='storyworld.r1534.shaderBatch';
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={batches:0,materials:0,ms:0,maxBatch:0};let attached=0,errors=0,lastError=null;
const hooked=new WeakSet(),none=()=>{};
const fail=e=>{errors++;lastError=String(e?.message||e).slice(0,160);};
function batch(renderer,scene,camera,seen){
 const fresh=new Set(),objects=[];
 scene.traverseVisible(o=>{
  if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material||!o.layers.test(camera.layers))return;
  let add=false;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;const known=seen.has(m);
   // R1713: 그려 본 재질도 덧칠이 바뀌면(onBeforeCompile 이 새 함수) 새 셰이더가 필요하다. version 으로 보면 안 된다 — 양면 반투명 재질은 three 가 그릴 때마다 올린다.
   if(known?seen.get(m)===m.onBeforeCompile:renderer.properties.get(m).currentProgram){if(!known)seen.set(m,m.onBeforeCompile);continue;}
   fresh.add(m);add=true;
  }
  if(add)objects.push(o);
 });
 if(!fresh.size)return;
 for(const m of fresh)seen.set(m,m.onBeforeCompile);/* 실패해도 같은 재질로 되풀이하지 않는다 — 그때는 three 의 원래 길이 만든다 */
 if(fresh.size<2)return;
 const t=performance.now();
 // 조명은 셋째 인자(진짜 장면)에서만 센다 → 모은 목록의 traverseVisible 은 비워 둔다.
 renderer.compile({traverse:f=>objects.forEach(f),traverseVisible:none},camera,scene);
 stats.batches++;stats.materials+=fresh.size;stats.maxBatch=Math.max(stats.maxBatch,fresh.size);stats.ms+=performance.now()-t;
}
function attach(scene){
 if(!scene||hooked.has(scene))return;hooked.add(scene);attached++;
 const prev=scene.onBeforeRender,seen=new WeakMap();
 scene.onBeforeRender=function(renderer,sc,camera,...rest){
  if(typeof prev==='function')prev.call(this,renderer,sc,camera,...rest);
  if(!on)return;
  // R1713: 세계 층(4)을 그리기 직전에 수묵 덧칠을 마저 붙인다 — 다음 장면에 붙이면 지금 만드는 셰이더를 곧바로 버린다.
  if(camera?.layers?.mask&4)try{const r=three();if(r?.scene===sc)window.__STORYWORLD_INK_WASH_R1055__?.patchNow?.(r);}catch(e){fail(e);}
  if(renderer?.properties&&typeof renderer.compile==='function')try{batch(renderer,sc,camera,seen);}catch(e){fail(e);}
 };
}
const three=()=>window.__STORYWORLD_PHASE1__?.controller?.state?.three;
function tick(){try{attach(three()?.scene);}catch(e){fail(e);}}
setInterval(tick,250);tick();
function set(v){on=!!v;try{if(on)localStorage.removeItem(KEY);else localStorage.setItem(KEY,'off');}catch(_){}return on;}
window.__STORYWORLD_SHADER_BATCH_R1534__=Object.freeze({revision:REV,tick,set,inspect:()=>({revision:REV,on,attached,...stats,errors,lastError})});
})();
