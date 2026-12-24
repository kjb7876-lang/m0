// R1821 새 3D 보스 표 — 사몽에서 엔딩까지(84~98번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/e.cjs 에 검사 줄도 하나 더한다.
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
 // 88 강재헌(사몽 S-04 창 없는 탑). 사몽 방은 이야기 방이 아니므로 room 으로 고른다
 kangjaeheon:{name:'강재헌',zone:'ep1b08',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b08-boss-kang-jaeheon.glb',fit:2.23,pace:.9,size:/samong-s04-kang-jaeheon/,melee:['atk1','atk2'],cast:'cast',box:5.2,mid:1.2,tight:3.0,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 89 교주의 인장(사몽 S-05 경성의 밤). 앞뒤가 이어진 입체 돌도장이 쓰러질 때 둘로 갈라진다
 cultseal:{name:'교주의 인장',zone:'last302',room:r=>!!r.samongR103,glb:'assets/r1590/last302-boss-cult-seal.glb',fit:2.56,pace:.9,size:/1394\/04-cult-seal/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.25,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 90 상대 초인(사몽 S-06 디스토피아). 머리 둘레를 도는 눈알 열두 개는 저마다 제 뼈를 가지고, 쓰러질 때 하나씩 떨어진다
 rivalsuper:{name:'상대 초인',zone:'u201',room:r=>!!r.samongR103,glb:'assets/r1590/u201-boss-rival-superhuman.glb',fit:2.5,pace:.9,size:/1464\/b1-rival-superhuman/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.2,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 92 총지배인(사몽역행 RB 맘몬의 만찬). 부채를 던지면 지폐 아홉 장이 저마다 제 뼈로 날고, 장부는 손을 떠나 바닥에 눕는다. 이야기 방의 '… 총지배인 · 맘몬' 과는 이름과 방으로 갈린다
 grandmanager:{name:'총지배인',zone:'ep1b06',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b06-boss-general-manager.glb',fit:2.28,pace:.9,size:/1395\/013-mammon-adult-general-manager/,melee:['atk1','atk2'],cast:'cast',box:5.8,mid:1.2,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 whiteguest:{name:'백색 손님',zone:'ep1b06',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b06-boss-white-guest.glb',fit:2.45,pace:.9,size:/r380\/mobs\/reverse-m086/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.25,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,ring:[.6,56,42,34,.62],gone:'saturate(.95) contrast(1.03)'},
});
