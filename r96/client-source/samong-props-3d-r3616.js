// R3616 사몽·사몽역행 새 3D 소품 — 사용자 2026-12-30 "소품들도 품질업 3d화하고 맵정도만투디로".
//  방의 바닥·벽은 그대로 두고, 그 위에 선 소품 묶음 그림만 같은 입체 모형을 새 재질(돌·나무·쇠·천의 결, 닳은 모서리)과 한쪽 빛으로 다시 구운 것으로 바꾼다.
//  · 새 묶음은 옛 묶음과 크기도 칸 자리도 같다 → 놓는 자리·발밑 그늘·막힘·등불·뒤집기 자료는 손대지 않고 그림 주소만 바꾼다.
//  · 꾸밈 틀(samong-set-r1620.js)이 읽기 전에 돈다. 자료의 묶음 크기가 여기 적힌 크기와 다르면 그 묶음은 옛 그림을 쓴다. 옛 그림 파일은 지우지 않는다.
//  끄기: localStorage['storyworld.r3615.props3d']='{"on":false}' 뒤 새로고침(이야기 소품과 같은 스위치).
(()=>{'use strict';
if(window.__STORYWORLD_SAMONG_PROPS3D_R3616__)return;
// 묶음 이름: [가로, 세로] (r96/tools/r3615/mksam.py 가 적는다)
const LIST={/*LIST*/"gset":[256,260],"reset85":[704,736],"reset86":[640,732],"reset87":[640,704],"reset88":[512,588],"reset89":[576,500],"reset90":[704,864],"reset91":[704,752],"reset92":[1088,1056],"reset93":[896,992],"reset94":[832,832],"s01":[896,1036]/*END*/};
let on=true;try{on=JSON.parse(localStorage.getItem('storyworld.r3615.props3d')||'{}').on!==false;}catch(_){}
let swapped=0;
if(on)for(const k of[window.__STORYWORLD_SAMONG_SET_DATA_R1620__,...(window.__STORYWORLD_SET_PACKS_R1620__||[])])for(const[id,a]of Object.entries(k?.atlas||{})){const s=LIST[id];if(!s||a?.[0]!=='assets/r1620/atlas/'+id+'.webp'||a[1]!==s[0]||a[2]!==s[1])continue;k.atlas[id]=['assets/r3616/'+id+'.webp',...a.slice(1)];swapped++;}
window.__STORYWORLD_SAMONG_PROPS3D_R3616__=Object.freeze({revision:'R3616-1',list:Object.freeze(Object.keys(LIST)),inspect:()=>({on,swapped})});
})();
