(()=>{const raf=window.requestAnimationFrame.bind(window),Q=[];let held=false;window.requestAnimationFrame=f=>{if(held){Q.push(f);return 0;}return raf(f);};
const three=()=>window.__STORYWORLD_PHASE1__.controller.state.three,W=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=180/Math.PI,CAM=Math.PI/4;
// 화면은 그리지 않고, 그리기 직전 훅(영웅 몸·몹 몸 방향이 정해지는 곳)만 진짜 순서대로 부른다
function dry(){const R=three().renderer,o=R.render,own=Object.prototype.hasOwnProperty.call(R,'render');R.render=function(s,c){s.updateMatrixWorld?.();s.onBeforeRender?.(R,s,c,null);s.onAfterRender?.(R,s,c,null);};try{draw();}finally{if(own)R.render=o;else delete R.render;}}
const skip=()=>{if(modal&&!storyScene)closePanel(true);for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);};
let bone=null,off=0,bg=null;
function heroYaw(){const g=three().scene.children.find(o=>o.visible&&/^r1305-[a-z]+-3d-shared$/.test(o.name||''));if(!g)return null;if(bg!==g){bg=g;bone=null;g.traverse(o=>{if(!bone&&o.isBone&&/hip|pelvis/i.test(o.name))bone=o;});FC.bone=bone?.name;off=NaN;}
 g.updateMatrixWorld(true);const m=bone?bone.matrixWorld.elements:null,h=m?Math.atan2(m[8],m[10]):g.rotation.y;if(!Number.isFinite(off))off=W(h-g.rotation.y);return {g:g.rotation.y,shown:W(h-off)};}
function mobYaws(){const m=new Map(),A=window.__STORYWORLD_BOSS3D_R1590__;try{for(const i of window.__STORYWORLD_MOB3D_R1410__.inspect().instances)if(i.visible&&i.yaw!=null)m.set(String(i.id),{y:i.yaw,k:i.kind,p:i.pose});}catch(_){}
 try{for(const k in A.kinds)for(const x of ['','~1','~2']){const L=A.live(k+x);if(L?.quad?.visible&&L.eid)m.set(String(L.eid),{y:L.yaw,k:'r1590:'+k,p:L.big?'big':L.pose,c:!!L.card});}}catch(_){}return m;}
const KEYS={U:'ArrowUp',D:'ArrowDown',L:'ArrowLeft',R:'ArrowRight'};
window.FC={hold(){held=true;},free(){held=false;for(const f of Q.splice(0))raf(f);},skip,heroYaw,mobYaws,
 run({sec,way,pat=[2,2,3,2,2,6,2,3],seed=7,near=true}){let s=seed;const rnd=Math.random;Math.random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};const F=[],t0=time;let i=0,err='';
  try{while(time-t0<sec&&i<9999){const t=time-t0,want=way(t);for(const k of Object.values(KEYS))keys.delete(k);for(const c of want)keys.add(KEYS[c]);const n=pat[i++%pat.length],b=time;player.hp=typeof maxHP==='function'?maxHP():player.hp;
   for(let j=0;j<n;j++){try{tick(1/60);}catch(e){err=String(e).slice(0,200);}}skip();if(time===b){time+=0;}
   dry();const h=heroYaw(),M=mobYaws(),es=[];
   for(const e of room.enemies){if(!(e.hp>0)||e.spawnState!=='active')continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d>8)continue;const y=M.get(String(e.id));es.push([String(e.id),+e.x.toFixed(3),+e.y.toFixed(3),y?+y.y.toFixed(3):null,y?.p||'',e.hitTimer>0?1:0,(e.attack&&!e.attack.storyWorldPose5||e.rangedWindup>0)?1:0,window.__STORYWORLD_ENEMY_FACE_R444__?.side(e)||'',y?.k||e.name]);}
   let act=null;try{act=window.__STORYWORLD_HWANDO_ACTS_R1585__.inspect().act;}catch(_){}
   F.push({t:+(time-t0).toFixed(3),x:+player.x.toFixed(3),y:+player.y.toFixed(3),mv:!!player.moving,vx:+(+player.moveVX150||0).toFixed(2),vy:+(+player.moveVY150||0).toFixed(2),g:h?+h.g.toFixed(3):null,s:h?+h.shown.toFixed(3):null,an:+(+player.attackAnim||0).toFixed(3),sk:+(+player.skillAnim||0).toFixed(2),dir:player.direction,act:act?act.name:null,m:window.__STORYWORLD_FACE3D_R1314__.inspect().last?.mode||null,tg:window.__STORYWORLD_FACE3D_R1314__.inspect().last?.target,uw:window.__STORYWORLD_FACE3D_R1314__.inspect().unwound||0,e:es});}}finally{Math.random=rnd;for(const k of Object.values(KEYS))keys.delete(k);}
  return {F,err};}};
})();
