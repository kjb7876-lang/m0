// R1821 새 3D 보스 표 — 사몽에서 엔딩까지(84~98번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/e.cjs 에 검사 줄도 하나 더한다.
// 사몽 방의 지역 id(room.id)는 그 장이 빌린 이야기 지역(samong-r103.js 의 host)이다: P=dist05, S-01=ep1b05, S-02=ep1a09, S-03=dist04, RA=ep1a10 …
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
 /* R1941 앞뒤가 이어진 뿌리 열 가닥 */coreroot:{name:'코어 아래의 검은 뿌리',zone:'dist05',room:r=>!!r.samongR103,deep:.35,glb:'assets/r1590/samong-p-boss-core-root.glb',fit:1.6,pace:.9,size:/samong-p2-core-root/,melee:['atk1','atk2'],cast:'cast',box:7.8,mid:.9,tight:5.0,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 /* R1942 앞치마 여든 장 치마 */hostess:{name:'봉합부인',zone:'ep1b05',room:r=>!!r.samongR103,deep:.35,deepBack:0,glb:'assets/r1590/samong-s01-boss-suture-lady.glb',fit:3.12,pace:.9,size:/samong-hostess/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.25,tight:3.6,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 /* R1943 얼굴 없는 순찰자와 쇠열쇠 꾸러미(사몽 S-02 와 역행 RA) */patroller:{name:'순찰자',zone:['ep1a09','ep1a10'],room:r=>!!r.samongR103,glb:'assets/r1590/samong-s02-boss-patroller.glb',fit:2.18,pace:.9,deep:.35,deepBack:0,veil:.2,size:/samong-patroller/,melee:['atk1','atk2'],cast:'cast',box:6.0,mid:1.0,tight:3.4,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 /* R1944 여덟 조각 태엽 고리: 옆을 볼 때 비스듬히 돌려 톱니 속을 보여 준다(모델의 turn 칸). 왼쪽을 칠 때는 거울 동작(far) */blackloop:{name:'검은 고리',zone:'dist04',room:r=>!!r.samongR103,deep:.35,glb:'assets/r1590/samong-s03-boss-black-loop.glb',fit:2.62,pace:.9,size:/b4-black-loop-boss/,melee:['atk1','atk2'],far:['atk1m','atk2m'],cast:'cast',box:6.4,mid:1.1,tight:3.4,max:1536,edge:.12,hot:true,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 88 강재헌(사몽 S-04 창 없는 탑). 사몽 방은 이야기 방이 아니므로 room 으로 고른다
 kangjaeheon:{name:'강재헌',zone:'ep1b08',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b08-boss-kang-jaeheon.glb',fit:2.23,pace:.9,size:/samong-s04-kang-jaeheon/,melee:['atk1','atk2'],cast:'cast',box:5.2,mid:1.2,tight:3.0,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 89 교주의 인장(사몽 S-05 경성의 밤). 앞뒤가 이어진 입체 돌도장이 쓰러질 때 둘로 갈라진다
 cultseal:{name:'교주의 인장',zone:'last302',room:r=>!!r.samongR103,glb:'assets/r1590/last302-boss-cult-seal.glb',fit:2.56,pace:.9,size:/1394\/04-cult-seal/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.25,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 90 상대 초인(사몽 S-06 디스토피아). 머리 둘레를 도는 눈알 열두 개는 저마다 제 뼈를 가지고, 쓰러질 때 하나씩 떨어진다
 rivalsuper:{name:'상대 초인',zone:'u201',room:r=>!!r.samongR103,glb:'assets/r1590/u201-boss-rival-superhuman.glb',fit:2.5,pace:.9,size:/1464\/b1-rival-superhuman/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.2,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 92 총지배인(사몽역행 RB 맘몬의 만찬). 부채를 던지면 지폐 아홉 장이 저마다 제 뼈로 날고, 장부는 손을 떠나 바닥에 눕는다. 이야기 방의 '… 총지배인 · 맘몬' 과는 이름과 방으로 갈린다
 grandmanager:{name:'총지배인',zone:'ep1b06',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b06-boss-general-manager.glb',fit:2.28,pace:.9,size:/1395\/013-mammon-adult-general-manager/,melee:['atk1','atk2'],cast:'cast',box:5.8,mid:1.2,tight:3.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 whiteguest:{name:'백색 손님',zone:'ep1b06',room:r=>!!r.samongR103,glb:'assets/r1590/ep1b06-boss-white-guest.glb',fit:2.45,pace:.9,size:/r380\/mobs\/reverse-m086/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.25,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,ring:[.6,56,42,34,.62],gone:'saturate(.95) contrast(1.03)'},
 /* R1956 페르소나 '내 얼굴을 쓴 자': 지금 영웅이 환도일 때의 얼굴(환도 영웅 몸을 상아빛으로 다시 칠하고 웃는 가면을 씌움). 다른 영웅일 때는 그 영웅의 2D 얼굴이 그대로 나온다. 영웅 파일은 건드리지 않는다 */persona:{name:'페르소나',zone:'cult03',room:r=>!!r.samongR103&&typeof player==='object'&&!!player&&player.hero==='hwando',glb:'assets/r1590/samong-s07-boss-persona-hwando.glb',fit:2.02,pace:.9,deep:.35,deepBack:0,veil:.2,size:/persona-hwando/,melee:['atk1','atk2'],cast:'cast',box:5.8,mid:1.05,tight:3.3,max:1536,edge:.34,ash:[2.35,1.05],hold:4.0,gone:'saturate(.95) contrast(1.03)'},
 /* R1957 미카엘라: 두 손목이 묶여 등 뒤의 문들을 붙들고 선 마지막 사람(영웅 몸을 재투성이 상아빛으로 다시 칠함). 영웅 파일은 건드리지 않는다 */michaela:{name:'미카엘라',zone:'kair05',room:r=>!!r.samongR103,glb:'assets/r1590/samong-m-boss-michaela.glb',fit:1.94,pace:.9,deep:.35,deepBack:0,veil:.2,size:/persona-michaela/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.05,tight:3.2,max:1536,edge:.34,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
});
// R1950~R1955 사몽역행 보스 여섯. 위와 같은 표에 이어 적는다(줄을 더하는 자리를 갈라 두어, 사몽 보스를 함께 만드는 다른 갈래와 부딪히지 않게).
//  한 장의 방은 모두 같은 지역 id 를 빌려 쓰므로(RC 여섯 방 = ep1b03) 지역만 보면 보스가 없는 방에서도, 한 장의 두 보스를 한꺼번에 받는다 → 보스가 나오는 방과 바로 앞 방(미리 받기)만 고른다.
//  무한생존도 같은 지역 id 를 빌려 쓴다. 서쪽 「역행의 문」과 본진 물결에 그 장의 보스가 나오므로 명단의 장 열쇠(samongKey)로 고른다. 2D·3D 는 설정 키를 따르고, 동쪽 「이야기의 문」은 늘 2D(R1781).
//  첫 번째·일곱 번째 나팔은 이야기의 꿈에 몸으로 나오지 않는다(samong-r103 의 spare) → 무한생존에서만, 3D 를 켠 사람에게(opt).
Object.assign(window.__STORYWORLD_BOSS3D_KINDS__.at(-1),(()=>{
 /** 꿈의 방은 구역 번호로 고른다(구역 이름이 없는 예전 진행의 방은 참). survival=false 면 무한생존에는 안 나오는 보스 */
 const at=(ep,rooms,survival=true)=>r=>r.samongR103?r.samongR103.zone==null||rooms.some(n=>r.samongR103.zone==='sz115-'+ep+'-'+n):survival&&r.survivalR600?.roster?.samongKey===ep;
 const rf=at('RF',[1]);
 return {
  /* R1950 빈 두루마리 얼굴과 의사봉 */judge:{name:'재판관',zone:'ep1b03',room:at('RC',[2,3]),glb:'assets/r1590/samong-rc-boss-judge.glb',fit:2.47,pace:.86,size:/reverse-m089-v4/,melee:['atk1','atk2'],cast:'cast',box:5.6,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1951 원고지 갑옷과 종이 관 */paperking:{name:'종이 왕',zone:'ep1b03',room:at('RC',[5,6],false),glb:'assets/r1590/samong-rc-boss-paper-king.glb',fit:2.32,pace:.86,size:/09-paper-king/,melee:['atk1','atk2'],cast:'cast',box:4.8,mid:1.35,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1952 빈 두건과 금 간 큰 나팔 */firsttrumpet:{name:'첫 번째 나팔',zone:'cult02',room:at('RD',[]),opt:true,glb:'assets/r1590/samong-rd-boss-first-trumpet.glb',fit:2.37,pace:.9,size:/23-first-trumpet/,melee:['atk1','atk2'],cast:'cast',box:5,mid:1.55,tight:3.6,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1953 흰 외투와 긴 총 */whiteshooter:{name:'백색 사수',zone:'u202',room:at('RE',[2,3]),glb:'assets/r1590/samong-re-boss-white-shooter.glb',fit:2.14,pace:.85,size:/reverse-m093-v1/,melee:['atk1','atk2'],cast:'cast',box:5.4,mid:1.15,tight:3.8,max:1536,ash:[2.5,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1954 책을 쌓은 몸과 원고지 얼굴. 두 꿈의 대면방(RF-1 선생님의 빈 얼굴, RG-3 마지막 선)에 나온다 */storyteller:{name:'스토리텔러',zone:['cult05','cult06'],room:r=>r.id==='cult06'?/^sz115-RG-[23]$/.test(r.samongR103?.zone):rf(r),glb:'assets/r1590/samong-rf-boss-storyteller.glb',fit:2.8,pace:.84,size:/samong-rf-storyteller/,melee:['atk1','atk2'],cast:'cast',box:4.6,mid:1.32,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
  /* R1955 이름을 빠는 나팔. 첫 번째 나팔처럼 무한생존에서만 */seventhtrumpet:{name:'일곱 번째 나팔',zone:'cult06',room:at('RG',[]),opt:true,glb:'assets/r1590/samong-rg-boss-seventh-trumpet.glb',fit:2.58,pace:.9,size:/b3-seventh-trumpet/,melee:['atk1','atk2'],cast:'cast',box:6,mid:1.3,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'}
 };
})());
