// R3550 — 게임 속 영상 끄기. 사용자 2026-12-28 "모든 영상들 꺼줘" · "배신장면만 켜줘" · "보스 등장이나 기술처럼 게임 화면에서 바로 나오는 연출은 남겨".
//  · 끈 것: 첫 화면 배경 루프(R667·R2066, 같은 장면의 정지 그림으로) · 오프닝 책(R309) · 뿌리의 문지기 문(R372) · 중독의 도시(R369) · 환도의 기억 세 편(R617). 꺼진 영상은 내려받지도 않는다.
//  · 켠 것: 결전의 날 배신 장면(R368). 파일·모듈·저장된 설정은 그대로다.
//  · 다시 켜기: localStorage['storyworld.r3550.videos']='{"opening":true}' 처럼 이름별로(새로 고친 뒤 적용), 오프닝은 설정 창의 '오프닝 영상' 칸으로도. 점검용 주소 표시 ?videos3550=1 은 모두 켠다.
//  · 영상 모듈들이 읽힐 때 off(이름) 을 물으므로 이 파일을 가장 먼저 읽는다.
(()=>{'use strict';
if(window.__STORYWORLD_VIDEO_SWITCH_R3550__)return;
const KEY='storyworld.r3550.videos',on={title:false,opening:false,rootgate:false,poison:false,hwando:false,betrayal:true};
const take=p=>{for(const k in on)if(typeof p?.[k]==='boolean')on[k]=p[k];};
try{take(JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(_){}
let all=false;try{all=/[?&]videos3550=1\b/.test(location.search);}catch(_){}
window.__STORYWORLD_VIDEO_SWITCH_R3550__=Object.freeze({KEY,off:k=>!all&&on[k]===false,
 set(p){take(p);try{localStorage.setItem(KEY,JSON.stringify(on));}catch(_){}return{...on};},inspect:()=>({all,on:{...on}})});
})();
