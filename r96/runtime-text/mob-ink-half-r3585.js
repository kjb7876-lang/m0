// R3585 입체 몹의 수묵을 절반으로 옅게.
//  (사용자 2026-12-29 "지금 수묵풍이 몹에도 들어가서 뭔가 이질적인거아니야?" → 0·현재·1 비교 그림 → 카드 "절반으로 옅게")
//  까닭: 새로 칠한 맵은 수묵을 4할로 옅게 했는데(R2079) 몹의 검은 먹선·흰 테·센 명암은 그대로라 맵 위에 오려 붙인 듯 보였다.
//  · 먹선과 흰 테: 진하기만 절반(굵기·색 그대로).
//  · 몸: 명암을 올리는 식과 올리지 않는 식의 한가운데. 원화·그늘·스스로 비추는 빛은 그대로.
//  끝 보스의 몸 명암과 영웅, 2D 그림은 건드리지 않는다. 재질은 처음 설 때 한 번만 손대므로 그리는 일은 늘지 않는다.
//  · R4350(사용자 2026-12-31 비교 그림 → 카드 "몹·보스 모두 빼기"): 먹선과 흰 테는 끝 보스까지 아예 안 그린다. 엔진이 메시 visible 을 다시 켜므로(R1393) 재질을 끈다. 새 3D 보스의 둘레선은 R1590 이 outline() 을 묻는다.
//    되돌리기: localStorage storyworld.r4350.outline='on'(영웅과 같은 키).
//  끄기: localStorage storyworld.r3585.ink='off' 뒤 새로 고침. 미검증: 실제 그래픽카드·휴대폰·자연 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_INK_R3585__)return;
const REV='R3585-mob-ink-half-1',KEY='storyworld.r3585.ink',LIFE='__STORYWORLD_BOSS_LIFE_R1484__',HALF=.5;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
let outline=false;try{outline=localStorage.getItem('storyworld.r4350.outline')==='on';}catch(_){}
const stats={bodies:0,shells:0,errors:0};let lastError=null;
const TONE=/clamp\(\(mix\(vec3\(r\w+Luma\),gl_FragColor\.rgb,\.9\)\*1\.2-\.5\)\*1\.22\+\.5,0\.0,1\.0\)/,seen=new WeakSet(),bare=new WeakSet(),list=m=>Array.isArray(m)?m:[m];
function shell(m){m.userData.r3585=true;if(outline)m.opacity*=HALF;else m.visible=false;stats.shells++;}
function skin(m){m.userData.r3585=true;const hook=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,base=own?'':String(hook);
 m.onBeforeCompile=function(s,...a){hook?.call(this,s,...a);s.fragmentShader=s.fragmentShader.replace(TONE,q=>'mix(clamp(gl_FragColor.rgb*1.2,0.0,1.0),'+q+','+HALF+')');};
 m.customProgramCacheKey=function(){return (own?own.call(m):base)+'|r3585';};m.needsUpdate=true;stats.bodies++;}
function first(i,boss){const L=[];i.g?.traverse?.(o=>{if(o.isMesh)L.push(o);});if(!L.length)L.push(...(i.meshes||[]));
 for(const o of L){if(!o?.material)continue;const ink=/-ink-shell$/.test(String(o.name||''));for(const m of list(o.material))if(m?.userData&&!m.userData.r3585&&(ink?!outline||on&&!boss:on&&!boss))(ink?shell:skin)(m);}}
// 몹 덧씌우기 열둘이 몸을 세운 뒤, 그리기 전에 함께 부르는 자리(R3580 과 같은 길)
const L0=window[LIFE];
if((on||!outline)&&typeof L0?.apply==='function')window[LIFE]=Object.freeze({...L0,apply(i,e,...a){if(i?.g&&i.actions&&e&&(!outline&&!seen.has(i)||!e.boss&&!bare.has(i)))try{seen.add(i);if(!e.boss)bare.add(i);first(i,e.boss);}catch(q){stats.errors++;lastError=String(q?.stack||q).slice(0,300);}return L0.apply(i,e,...a);}});
window.__STORYWORLD_MOB_INK_R3585__=Object.freeze({revision:REV,HALF,on:()=>on,outline:()=>outline,inspect:()=>({on,stats:{...stats},lastError})});
})();
