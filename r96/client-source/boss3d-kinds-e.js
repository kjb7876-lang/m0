// R1821 새 3D 보스 표 — 사몽에서 엔딩까지(84~98번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/e.cjs 에 검사 줄도 하나 더한다.
// 사몽 방의 지역 id(room.id)는 그 장이 빌린 이야기 지역(samong-r103.js 의 host)이다: P=dist05, S-01=ep1b05, S-02=ep1a09, S-03=dist04, RA=ep1a10 …
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
 /* R1941 앞뒤가 이어진 뿌리 열 가닥 */coreroot:{name:'코어 아래의 검은 뿌리',zone:'dist05',room:r=>!!r.samongR103,deep:.35,glb:'assets/r1590/samong-p-boss-core-root.glb',fit:1.5,pace:.9,size:/samong-p2-core-root/,melee:['atk1','atk2'],cast:'cast',box:6.2,mid:.9,tight:4.0,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 /* R1942 앞치마 여든 장 치마 */hostess:{name:'봉합부인',zone:'ep1b05',room:r=>!!r.samongR103,deep:.35,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',fit:3.12,pace:.9,size:/samong-hostess/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.25,tight:3.6,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 /* R1943 얼굴 없는 순찰자와 쇠열쇠 꾸러미(사몽 S-02 와 역행 RA) */patroller:{name:'순찰자',zone:['ep1a09','ep1a10'],room:r=>!!r.samongR103,glb:'assets/r1590/samong-s02-boss-patroller.glb',fit:2.18,pace:.9,size:/samong-patroller/,melee:['atk1','atk2'],cast:'cast',box:6.0,mid:1.0,tight:3.4,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
});
