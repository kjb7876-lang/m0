// R1821 새 3D 보스 표 — 사몽에서 엔딩까지(84~98번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/e.cjs 에 검사 줄도 하나 더한다.
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
});
// R1950~R1953 사몽역행 보스 넷. 위와 같은 표에 이어 적는다(줄을 더하는 자리를 갈라 두어, 사몽 보스를 함께 만드는 다른 갈래와 부딪히지 않게).
//  한 장의 방은 모두 같은 지역 id 를 빌려 쓰므로(RC 여섯 방 = ep1b03) 지역만 보면 보스가 없는 방에서도, 한 장의 두 보스를 한꺼번에 받는다 → 보스가 나오는 방과 바로 앞 방(미리 받기)만 고른다.
//  무한생존도 같은 지역 id 를 빌려 쓴다. 서쪽 「역행의 문」과 본진 물결에 그 장의 보스가 나오므로 명단의 장 열쇠(samongKey)로 고른다. 2D·3D 는 설정 키를 따르고, 동쪽 「이야기의 문」은 늘 2D(R1781).
//  첫 번째 나팔은 이야기의 꿈에 몸으로 나오지 않는다(samong-r103 의 spare) → 무한생존에서만, 3D 를 켠 사람에게(opt).
Object.assign(window.__STORYWORLD_BOSS3D_KINDS__.at(-1),(()=>{
 /** 꿈의 방은 구역 번호로 고른다(구역 이름이 없는 예전 진행의 방은 참). survival=false 면 무한생존에는 안 나오는 보스 */
 const at=(ep,rooms,survival=true)=>r=>r.samongR103?r.samongR103.zone==null||rooms.some(n=>r.samongR103.zone==='sz115-'+ep+'-'+n):survival&&r.survivalR600?.roster?.samongKey===ep;
 return {
  /* R1950 빈 두루마리 얼굴과 의사봉 */judge:{name:'재판관',zone:'ep1b03',room:at('RC',[2,3]),glb:'assets/r1590/samong-rc-boss-judge.glb',fit:2.47,pace:.86,size:/reverse-m089-v4/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1951 원고지 갑옷과 종이 관 */paperking:{name:'종이 왕',zone:'ep1b03',room:at('RC',[5,6],false),glb:'assets/r1590/samong-rc-boss-paper-king.glb',fit:2.32,pace:.86,size:/09-paper-king/,melee:['atk1','atk2'],cast:'cast',box:4.8,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1952 빈 두건과 금 간 큰 나팔 */firsttrumpet:{name:'첫 번째 나팔',zone:'cult02',room:at('RD',[]),opt:true,glb:'assets/r1590/samong-rd-boss-first-trumpet.glb',fit:2.37,pace:.9,size:/23-first-trumpet/,melee:['atk1','atk2'],cast:'cast',box:5,mid:1.55,tight:3.6,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1953 흰 외투와 긴 총 */whiteshooter:{name:'백색 사수',zone:'u202',room:at('RE',[2,3]),glb:'assets/r1590/samong-re-boss-white-shooter.glb',fit:2.14,pace:.85,size:/reverse-m093-v1/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.15,tight:3.8,max:1536,ash:[2.5,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'}
 };
})());
