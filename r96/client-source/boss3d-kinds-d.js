// R1821 새 3D 보스 표 — 6~8부(68~83번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/d.cjs 에 검사 줄도 하나 더한다.
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
netchoir:{name:'네트워크 합창체',zone:'cult02',old:'r1410:networkChorus',glb:'assets/r1590/cult02-network-choir.glb',fit:2.31,pace:.9,size:/08-network-chorus|c102-boss/,back:128,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
nightAuditor:{name:'공실장부 당직감사',zone:'murder02',glb:'assets/r1590/murder02-boss-night-auditor.glb',fit:2.36,pace:.9,size:/042-vacancy-ledger-night-auditor|mb-murder02/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
sealedCore:{name:'진술 봉쇄 인과핵',zone:'murder04',glb:'assets/r1590/murder04-boss-sealed-core.glb',fit:2.32,pace:.9,size:/043-sealing-testimony-causality-core|murder04-mid@murder04/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
});
