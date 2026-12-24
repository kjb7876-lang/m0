// R1821 새 3D 보스 표 — 3~5부(35~67번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/c.cjs 에 검사 줄도 하나 더한다.
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
warmanager:{name:'제4단계 전쟁관리자',zone:'u201',glb:'assets/r1590/u201-boss-war-manager.glb',fit:2.00,pace:.9,size:/023-stage4-war-manager|u201-mid/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
mercy:{name:'제8단계 자비 교정관',zone:'u202',glb:'assets/r1590/u202-boss-mercy-corrector.glb',fit:2.16,pace:.9,size:/024-stage8-mercy-corrector|u202-mid/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
memcensor:{name:'기계화 제12단계 기억 검열기',zone:'u204',old:'r1322:censor',glb:'assets/r1590/u204-boss-memory-censor.glb',fit:2.32,pace:.9,size:/r1377\/u204-mid|u204-mid/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
reversal:{name:'제14단계 역전 관리자',zone:'u205',old:'r1322:reversal',glb:'assets/r1590/u205-boss-reversal-admin.glb',fit:2.35,pace:.9,size:/217-stage14-reversal-admin|u205-mid/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
core:{name:'제17단계 중앙이주 코어',zone:'u206',old:'r1322:core',glb:'assets/r1590/u206-boss-migration-core.glb',fit:2.00,pace:.9,size:/025-stage17-central-migration-core|u206-mid/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
});
