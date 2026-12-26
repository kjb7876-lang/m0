/* R2586 조종 영웅이 맞을 때 튀는 먹피 (사용자 "특히 모션들 영웅 보스 몹들 최대한 aaa급에 가깝게", "각 객체는 깔끔해야함")
 *  예전(R350)은 R190 의 납작한 피 그림을 맞은 각으로 돌려 그려서 첫 장면마다 붉은 부채꼴 조각처럼 보였고, 위로 돌아가면 방울이 하늘로 떨어졌다.
 *  이제 무게를 받아 떨어지는 줄기와 방울을 열 장에 그려 두고(tools/r2586), 때린 적의 반대쪽으로 좌우만 뒤집어 조금 기울인다.
 *  언제 튀는지(체력이 깎였을 때만)와 얼마나 자주는 R350 이 그대로 정한다. 판정·피해·무적은 건드리지 않는다.
 *  끄기: localStorage 'storyworld.r2586.hurt' = 'off' (예전 그림으로) */
(()=>{'use strict';
const REV='R2586-hurt-ink-1',TYPE='r2586-blood'/* 'hurt' 라 적으면 R1369 가 몸을 덮는 피격 고리로 알고 두 배 더 옅게 한다 */,KEY='storyworld.r2586.hurt',SHEET='assets/r2586/blood-ink.webp',C=192,N=10,OX=.24,OY=.46/* 칸 안의 맞은 자리 */,HIT=.54/* 발밑에서 키의 몇 배 위 */,SIDE=.10/* 튀는 쪽 옆구리로 */,LEAN=.5/* 기울이는 한도(rad) */;
const G=(f,d)=>{try{return f();}catch(_){return d;}},now=()=>G(()=>Number.isFinite(time)?time:0,0),low=()=>!!G(()=>settings.lowFx,false),tall=()=>G(()=>actorHeight(),60)||60;
let on=G(()=>localStorage.getItem(KEY),null)!=='off',list=[],turn=0,error=null;
const asked={t:-1e9};function sheet(){const r=G(()=>readyImage(SHEET),null);if(r?.image)return r.image;const t=performance.now();if(t-asked.t>1500||asked.t<0){asked.t=t;G(()=>Promise.resolve(ensureImages([SHEET])).catch(()=>{}));}return null;}
// 칸마다 그림이 실제로 있는 네모(줄 셋 × 열 장, tools/r2586 가 그린 판에서 잰 값). 빈 자리까지 그리면 몸을 가리는 그림으로 세어져(R1369) 옅어진다
const BOX='40,73,70,102|40,68,86,110|40,64,100,118|41,63,112,128|43,61,123,138|49,63,133,150|63,66,141,162|65,69,148,174|67,74,154,187|69,82,160,186|40,75,68,100|40,69,80,104|40,64,92,110|41,61,103,117|42,60,113,126|45,61,121,137|47,62,129,148|48,66,135,159|48,73,141,171|49,80,146,184|41,75,78,101|41,64,97,105|41,54,113,111|41,48,127,120|41,45,140,129|44,45,150,140|44,47,160,152|44,50,168,164|45,54,176,176|45,61,182,188'.split('|').map(q=>q.split(',').map(Number));
// 장마다 시작하는 때(초): 터지는 네 장은 빠르게, 떨어지는 방울은 천천히
const AT=[0,.026,.052,.080,.112,.150,.194,.244,.300,.360],LIFE=.42,frameAt=a=>{let f=0;while(f<N-1&&a>=AT[f+1]-1e-6)f++;return f;};
// 맞을 때 다리 위에 함께 뜨던 옛 도형 불꽃(동그라미와 십자 도트, PXF 'melee-spark')은 먹피가 대신한다. 불·번개·어둠처럼 때린 것의 성질을 알리는 그림과 막아 낸 불꽃은 그대로
const plain=e=>e?.type==='pxfSprite'&&e.pxfStage==='hit'&&e.pxfSide==='enemy'&&(e.pxfKey==='melee-spark'||e.pxfKey==='extra-01')&&/^pxf-hurt:/.test(e.pxfEvent||'');
// R350 이 부른다: angle = 화면에서 튈 각(때린 적의 반대쪽), share = 0..1 다친 정도, big = 크게 다침. 그림을 맡았으면 true
// 한 번 맞을 때마다 제 나이를 가진 효과 하나를 넣는다(짙기 규칙 R1369 가 나이로 적중 첫 .1초를 알아본다)
function spawn({x,y,angle,share,big}){if(!on||!sheet())return false;const c=Math.cos(angle),s=Math.sin(angle),flip=Math.abs(c)<.12?(turn&1?-1:1):Math.sign(c);turn++;
 while(list.length>=(low()?1:3))drop(list.shift());
 const e={type:TYPE,x,y,age:0,life:LIFE,t:now(),row:big?2:turn&1,flip,lean:LEAN*Math.max(-1,Math.min(1,s*(s<0?.9:.7))),k:(big?1.22:.98)+.38*share+.06*Math.sin(turn*2.4),id:turn};list.push(e);G(()=>effects.push(e));return true;}
function drop(e){G(()=>{const i=effects.indexOf(e);if(i>=0)effects.splice(i,1);});}
function paint(e){const a=e.age=Math.max(0,now()-e.t);if(a>=LIFE){list=list.filter(q=>q!==e);drop(e);return;}const im=sheet();if(!im)return;const h=tall(),f=frameAt(a),q=project(e.x,e.y),w=h*e.k,b=BOX[e.row*N+f],z=w/C;if(b[2]<=b[0])return;
 const run=()=>{ctx.save();try{ctx.translate(q.x+e.flip*h*SIDE,q.y-h*HIT);ctx.scale(e.flip,1);ctx.rotate(e.lean);ctx.drawImage(im,f*C+b[0],e.row*C+b[1],b[2]-b[0],b[3]-b[1],b[0]*z-OX*w,b[1]*z-OY*w,(b[2]-b[0])*z,(b[3]-b[1])*z);}finally{ctx.restore();}};
 const o={id:'r350:blood:ink:'+e.id,kind:'effect',x:e.x,y:e.y,r350:true,r350blood:true,groundAligned:false,lightShadowApproved:true};if(typeof ctx.scope==='function')ctx.scope(o,run);else run();}
G(()=>{const base=drawEffect;drawEffect=function(e,...a){if(e?.type===TYPE){try{paint(e);}catch(x){error=String(x);}return;}if(plain(e)&&on&&sheet())return;return base.apply(this,[e,...a]);};});
G(()=>{const base=enterRegion;enterRegion=async function(...a){const r=await base.apply(this,a);list.splice(0).forEach(drop);return r;};});
window.__STORYWORLD_HURT_INK_R2586__=Object.freeze({revision:REV,spawn,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)list.splice(0).forEach(drop);return on;},inspect:()=>({on,active:list.length,ready:!!sheet(),error})});
})();
