// 숨이 끊긴 전령의 그림자(R4174)의 네 공격: atk2 두루마리 내려치기 · atk1 채어 올리기 · sweep 두루마리 가로 채찍 · crush 뼈팔 뻗기. poseclip.mjs 로 짓는다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1],SA=[3,8],SA0=[3],SW=[1,8],FW=[5,8],SG=[4],F=[5],FA=[5,8],B=[6],BA=[6,9];
const M={snap:.74,hit:.86},G9=v=>[[0,1],[1.54,1],[1.7,v],[2.25,v],[3.0,1],[3.4667,1]],MC={...M,hit:1.7,snap:1.52,grow:{ex1:G9(1.22),foreN:G9(1.28)}}/* 뻗는 순간 팔뼈와 손을 굵게: 전투 시야에서 가늘어 안 보이지 않게 */;
export const grow=['chest','ex1','foreN','head'];
export const rig={R:['armF','foreF','wpn'],L:['armN','sleN','handN'],tip:-105,ext:['ex2','ex3','ex4','foreN']};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export default {
/* 내려치기: 두루마리를 머리 위로 치켜들었다가 내려친다. 종이가 채찍처럼 풀린다. 가장 높은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.3,['atk2S',.6],{hand:[.34,.90],blade:96}),k(.6,['atk2S',.72],{hand:[.22,.97],blade:112}),k(.7333,['atk2S',.72],{hand:[.19,.98],blade:118}),k(.7667,['atk2S',.72],{hand:[.36,.94],blade:84,e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk2S',.8667],{hand:[.74,.66],blade:38,mv:[-.04,.10],e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.84,.16],blade:-26,mv:[.04,-.04],e:'lin'}),k(.9667,['atk2S',1.1],{hand:[.80,.0],blade:-38,mv:[.04,-.08],e:'out'}),k(1.4333,['atk2S',1.1],{hand:[.78,-.02],blade:-42,mv:[.03,-.06]})]},
 {set:S,v:'S',keys:[k(1.4667,[I,0],{hand:[.50,-.16],blade:-88,mv:[0,-.10]}),k(1.9333,[I,0])]}]},
/* 채어 올리기: 선 채 두루마리를 뒤쪽 아래로 늘어뜨렸다가 위로 챈다 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.3,[I,0],{hand:[.20,-.22],off:[-.16,.20],blade:-134,rot:{chest:4}}),k(.6,[I,0],{hand:[.12,-.22],off:[-.20,.22],blade:-150,mv:[-.08,-.04],rot:{chest:8}}),k(.7333,[I,0],{hand:[.10,-.21],off:[-.21,.22],blade:-154,mv:[-.10,-.05],rot:{chest:9}}),k(.7667,[I,0],{hand:[.34,-.24],off:[-.24,.18],blade:-118,mv:[-.02,-.06],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{hand:[.70,-.10],blade:-62,mv:[-.05,0],e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.86,.36],blade:4,e:'lin'}),k(.9333,['atk2S',.8667],{hand:[.70,.70],blade:52,mv:[0,.06],e:'out'}),k(1.1,['atk2S',.8667],{hand:[.62,.76],blade:66,mv:[0,.06]}),k(1.4,['atk1S',1.1],{hand:[.72,.16],blade:-40})]},
 {set:S,v:'S',keys:[k(1.4333,[I,0],{hand:[.52,-.10],blade:-80,mv:[0,-.06]}),k(1.9333,[I,0])]}]},
/* 가로 채찍: 몸을 틀어 두루마리를 반대쪽 옆구리 뒤로 감았다가 풀린 종이로 앞을 넓게 훑는다 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2667,['atk2S',.8667],{hand:[.18,.18],off:[.0,.08],blade:140,rot:{chest:14},mv:[-.08,.12]})]},
 {set:SW,v:'S',keys:[k(.3,['atk2S',.8667],{hand:[.12,.20],off:[.02,.06],blade:150,rot:{chest:16},mv:[-.10,.12]}),k(.6,['atk2S',.8667],{hand:[-.02,.22],off:[-.10,.02],blade:176,rot:{chest:22},mv:[-.16,.11]}),k(.7333,['atk2S',.8667],{hand:[-.05,.22],off:[-.12,.01],blade:180,rot:{chest:23},mv:[-.17,.10]}),k(.7667,['atk2S',.8667],{hand:[.20,.08],off:[-.18,.04],blade:216,rot:{chest:14},mv:[-.10,.06],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{hand:[.62,-.06],blade:274,mv:[-.04,.02],e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.88,.14],blade:340,e:'lin'}),k(.9333,['atk2S',.8667],{hand:[.86,.38],blade:372,mv:[0,.04],e:'out'}),k(1.1,['atk2S',.8667],{hand:[.80,.42],blade:380,mv:[0,.04]}),k(1.4,['atk1S',1.1],{hand:[.72,.06],blade:312})]},
 {set:S,v:'S',keys:[k(1.4333,[I,0],{hand:[.52,-.14],blade:280,mv:[0,-.06]}),k(1.9333,[I,0],{blade:246})]}]},
/* 뼈팔 뻗기: 두루마리를 품에 안고 깊이 웅크려 뼈팔을 늘어뜨렸다가, 그 뼈팔이 길게 늘어나 앞을 곧게 꿰뚫는다. 박힌 손을 끌어당기는 동안이 빈틈 */
crushS:{like:'atk1S',meta:MC,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2667,[I,0],{hand:[.24,.0],off:[-.12,-.10],blade:-60,mv:[-.02,-.14]})]},
 {set:SG,v:'SG',keys:[k(.3,['form1S',1],{off:[-.16,-.56],mv:[-.02,.02]}),k(.6,['form1S',1],{off:[-.30,-.52],mv:[-.08,-.06]}),k(1.2,['form1S',1],{off:[-.38,-.48],mv:[-.12,-.09]}),k(1.5,['form1S',1],{off:[-.44,-.44],mv:[-.15,-.11]}),k(1.5333,['form1S',1],{off:[-.40,-.46],mv:[-.12,-.10],e:'in'})]},
 {set:SA0,v:'SA',keys:[k(1.5667,['form2S',2.0667],{off:[.10,-.30],mv:[-.10,.02],ext:0.45,e:'lin'}),k(1.6333,['form2S',2.0667],{off:[1.0,-.02],mv:[0,-.02],ext:1,e:'lin'}),k(1.7,['form2S',2.0667],{off:[2.1,-.06],mv:[.10,-.08],ext:1.93,e:'lin'}),k(1.7667,['form2S',2.0667],{off:[2.1,-.44],mv:[.12,-.12],ext:1.99,e:'out'}),k(2.2,['form2S',2.5],{off:[2.06,-.56],mv:[.12,-.14],ext:1.99}),k(2.4,['form2S',2.5],{off:[1.80,-.52],mv:[.0,-.06],ext:1.46}),k(2.5333,['form2S',2.5],{off:[1.84,-.58],mv:[.05,-.12],ext:1.46}),k(2.7333,['form2S',2.5],{off:[1.10,-.62],mv:[-.02,-.06]}),k(2.8667,['form2S',2.5],{off:[1.12,-.68],mv:[.02,-.10]}),k(3.0333,['form2S',2.5],{off:[.60,-.80],mv:[0,-.04]})]},
 {set:S,v:'S',keys:[k(3.0667,[I,0],{off:[.02,-.10],mv:[0,-.12]}),k(3.4667,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.3,['atk2F',.6],{hand:[.34,.78],blade:92}),k(.6,['atk2F',.72],{hand:[.26,.86],blade:106}),k(.7333,['atk2F',.72],{hand:[.24,.87],blade:110}),k(.7667,['atk2F',.72],{hand:[.38,.80],blade:80,e:'in'})]},
 {set:FA,v:'F',keys:[k(.8,['atk2F',.8667],{hand:[.68,.60],blade:30,mv:[0,.06],e:'lin'}),k(.8667,['atk2F',.8667],{hand:[.52,-.04],blade:-50,mv:[0,-.04],e:'lin'}),k(.9667,['atk2F',1.1],{hand:[.44,-.20],blade:-84,mv:[0,-.10],e:'out'}),k(1.4333,['atk2F',1.1],{hand:[.42,-.21],blade:-90,mv:[0,-.08]})]},
 {set:F,v:'F',keys:[k(1.4667,['atk2F',1.1],{hand:[.42,-.20],blade:-92,mv:[0,-.08]}),k(1.9333,['idleF',0])]}]},
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.3,['idleF',0],{hand:[.28,-.26],off:[.20,-.02],blade:-134,mv:[0,-.04],rot:{chest:3}}),k(.6,['idleF',0],{hand:[.18,-.28],off:[.10,.02],blade:-152,mv:[-.02,-.08],rot:{chest:6}}),k(.7333,['idleF',0],{hand:[.16,-.28],off:[.08,.03],blade:-156,mv:[-.03,-.09],rot:{chest:7}}),k(.7667,['idleF',0],{hand:[.32,-.26],off:[.10,.0],blade:-122,mv:[0,-.07],e:'in'})]},
 {set:FA,v:'F',keys:[k(.8,['atk2F',.8667],{hand:[.52,-.16],off:[.0,-.18],blade:-78,mv:[0,-.02],e:'lin'}),k(.8667,['atk2F',.8667],{hand:[.62,.24],blade:-12,mv:[0,.02],e:'lin'}),k(.9333,['atk2F',.8667],{hand:[.58,.70],blade:46,mv:[0,.06],e:'out'}),k(1.1,['atk2F',.8667],{hand:[.52,.76],blade:60,mv:[0,.06]}),k(1.4,['atk2F',1.1],{hand:[.52,.04],blade:-56})]},
 {set:F,v:'F',keys:[k(1.4333,['idleF',0],{hand:[.44,-.12],blade:-86,mv:[0,-.05]}),k(1.9333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2667,['atk2F',.8667],{hand:[.20,.22],off:[.06,.08],blade:132,rot:{chest:5}})]},
 {set:FW,v:'F',keys:[k(.3,['atk2F',.8667],{hand:[.16,.24],off:[.02,.10],blade:140,rot:{chest:6}}),k(.6,['atk2F',.8667],{hand:[.04,.24],off:[-.06,.12],blade:160,mv:[-.04,-.02],rot:{chest:9}}),k(.7333,['atk2F',.8667],{hand:[.01,.24],off:[-.08,.12],blade:167,mv:[-.05,-.03],rot:{chest:10}}),k(.7667,['atk2F',.8667],{hand:[.18,.10],off:[-.10,.04],blade:206,mv:[-.02,-.04],rot:{chest:6},e:'in'}),k(.8,['atk2F',.8667],{hand:[.36,-.18],off:[-.14,-.18],blade:262,e:'lin'}),k(.8667,['atk2F',.8667],{hand:[.58,-.04],blade:322,e:'lin'}),k(.9333,['atk2F',.8667],{hand:[.66,.22],blade:360,mv:[0,.03],e:'out'}),k(1.1,['atk2F',.8667],{hand:[.64,.28],blade:372,mv:[0,.03]}),k(1.4,['atk2F',1.1],{hand:[.52,-.02],blade:300})]},
 {set:F,v:'F',keys:[k(1.4333,['idleF',0],{hand:[.44,-.12],blade:274,mv:[0,-.05]}),k(1.9333,['idleF',0],{blade:248})]}]},
crushF:{like:'atk1F',meta:MC,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2667,['idleF',0],{hand:[.26,.0],off:[.10,-.22],blade:-60,mv:[0,-.14]})]},
 {set:SG,v:'SG',keys:[k(.3,['form1S',1],{off:[-.14,-.56],mv:[0,.02]}),k(.6,['form1S',1],{off:[-.28,-.52],mv:[-.05,-.06]}),k(1.2,['form1S',1],{off:[-.36,-.48],mv:[-.08,-.09]}),k(1.5,['form1S',1],{off:[-.42,-.44],mv:[-.10,-.11]}),k(1.5333,['form1S',1],{off:[-.38,-.46],mv:[-.08,-.10],e:'in'})]},
 {set:SA0,v:'SA',keys:[k(1.5667,['form2S',2.0667],{off:[.0,-.44],mv:[-.08,.04],e:'lin'}),k(1.6333,['form2S',2.0667],{off:[.44,-.86],mv:[-.04,0],ext:1.16,e:'lin'}),k(1.7,['form2S',2.0667],{off:[.62,-1.56],mv:[0,-.04],ext:1.56,e:'lin'}),k(1.7667,['form2S',2.0667],{off:[.60,-1.66],mv:[.02,-.06],ext:1.61,e:'out'}),k(2.2,['form2S',2.5],{off:[.60,-1.66],mv:[.02,-.07],ext:1.61}),k(2.4,['form2S',2.5],{off:[.56,-1.42],mv:[0,.0],ext:1.24}),k(2.5333,['form2S',2.5],{off:[.57,-1.46],mv:[0,-.05],ext:1.24}),k(2.7333,['form2S',2.5],{off:[.62,-.98],mv:[-.02,-.02]}),k(2.8667,['form2S',2.5],{off:[.62,-1.02],mv:[0,-.05]}),k(3.0333,['form2S',2.5],{off:[.44,-.84],mv:[0,-.04]})]},
 {set:F,v:'F',keys:[k(3.0667,['idleF',0],{off:[.16,-.30],mv:[0,-.12]}),k(3.4667,['idleF',0])]}]},

/* 뒷모습: 두루마리는 화면 왼쪽 손, 상대는 화면 오른쪽 위. 팔 그림이 몸 뒤 층이라 몸 앞(먼 쪽)을 지나 상대 쪽으로 감아 친다 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['atk2B',.6],{hand:[-.52,1.16],blade:100}),k(.6,['atk2B',.72],{hand:[-.52,1.18],blade:116}),k(.7333,['atk2B',.72],{hand:[-.54,1.17],blade:122}),k(.7667,['atk2B',.72],{hand:[-.36,1.22],blade:84,e:'in'})]},
 {set:BA,v:'B',keys:[k(.8,['atk2B',.8667],{hand:[.02,1.26],blade:46,mv:[.02,.04],el:1,e:'lin'}),k(.8333,['atk2B',.8667],{hand:[.26,.42],blade:12,mv:[.05,.0],el:1,e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.32,.04],blade:-10,mv:[.06,-.03],el:1,e:'lin'}),k(.9667,['atk2B',1.1],{hand:[.32,.0],blade:-20,mv:[.06,-.06],el:1,e:'out'}),k(1.4333,['atk2B',1.1],{hand:[.30,-.02],blade:-24,mv:[.05,-.05],el:1})]},
 {set:B,v:'B',keys:[k(1.4667,['idleB',0],{hand:[-.56,-.10],blade:250,mv:[0,-.06]}),k(1.9333,['idleB',0],{blade:277})]}]},
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['idleB',0],{hand:[-.52,-.22],blade:-108}),k(.6,['idleB',0],{hand:[-.60,-.20],blade:-138,mv:[-.03,-.06],rot:{chest:4}}),k(.7333,['idleB',0],{hand:[-.62,-.19],blade:-144,mv:[-.04,-.07],rot:{chest:5}}),k(.7667,['idleB',0],{hand:[-.42,-.24],blade:-96,mv:[0,-.05],e:'in'})]},
 {set:BA,v:'B',keys:[k(.8,['atk2B',.8667],{hand:[.06,-.14],blade:-44,mv:[.04,-.03],el:1,e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.30,.13],blade:-4,mv:[.06,.02],el:1,e:'lin'}),k(.9333,['atk2B',.8667],{hand:[.12,1.18],blade:52,mv:[.05,.05],el:1,e:'out'}),k(1.1,['atk2B',.8667],{hand:[.04,1.26],blade:62,mv:[.04,.05],el:1}),k(1.4,['atk2B',1.1],{hand:[-.20,.0],blade:-50,el:1})]},
 {set:B,v:'B',keys:[k(1.4333,['idleB',0],{hand:[-.58,-.08],blade:-70,mv:[0,-.04]}),k(1.9333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2667,['atk2B',.8667],{hand:[-.72,.26],blade:200,rot:{chest:3}})]},
 {set:BA,v:'B',keys:[k(.3,['atk2B',.8667],{hand:[-.76,.30],blade:192,rot:{chest:4}}),k(.6,['atk2B',.8667],{hand:[-.92,.38],blade:176,mv:[-.04,0],rot:{chest:7}}),k(.7333,['atk2B',.8667],{hand:[-.94,.39],blade:172,mv:[-.05,0],rot:{chest:8}}),k(.7667,['atk2B',.8667],{hand:[-.66,.80],blade:112,mv:[-.01,.01],rot:{chest:3},e:'in'}),k(.8,['atk2B',.8667],{hand:[-.10,.90],blade:46,mv:[.03,.02],el:1,e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.26,.50],blade:6,mv:[.06,0],el:1,e:'lin'}),k(.9333,['atk2B',.8667],{hand:[.32,.40],blade:-6,mv:[.07,0],el:1,e:'out'}),k(1.1,['atk2B',.8667],{hand:[.32,.36],blade:-10,mv:[.06,-.02],el:1}),k(1.4,['atk2B',1.1],{hand:[-.20,.0],blade:-50,el:1})]},
 {set:B,v:'B',keys:[k(1.4333,['idleB',0],{hand:[-.50,-.14],blade:-72,mv:[0,-.04]}),k(1.9333,['idleB',0])]}]},
crushB:{like:'atk1B',meta:MC,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['idleB',0],{hand:[-.26,.02],off:[.44,-.52],blade:-40,mv:[0,-.20]}),k(.6,['idleB',0],{hand:[-.22,.06],off:[.52,-.46],blade:-30,mv:[-.03,-.30],rot:{chest:4}}),k(1.2,['idleB',0],{hand:[-.21,.07],off:[.58,-.42],blade:-28,mv:[-.05,-.33],rot:{chest:6}}),k(1.5,['idleB',0],{hand:[-.20,.07],off:[.62,-.38],blade:-28,mv:[-.06,-.36],rot:{chest:7}}),k(1.5333,['idleB',0],{hand:[-.21,.06],off:[.58,-.30],blade:-30,mv:[-.05,-.32],rot:{chest:5},e:'in'}),k(1.5667,['idleB',0],{hand:[-.24,.0],off:[.56,.10],blade:-40,mv:[-.02,-.26],e:'lin'}),k(1.6333,['atk2B',.8667],{hand:[-.30,-.06],off:[.86,.46],blade:-50,mv:[0,-.16],ext:1.84,e:'lin'}),k(1.7,['atk2B',.8667],{hand:[-.34,-.10],off:[1.20,.86],blade:-60,mv:[.03,-.10],ext:2.26,e:'lin'}),k(1.7667,['atk2B',.8667],{hand:[-.36,-.12],off:[1.26,.90],blade:-62,mv:[.04,-.12],ext:2.4,e:'out'}),k(2.2,['atk2B',.8667],{hand:[-.36,-.12],off:[1.24,.88],blade:-62,mv:[.04,-.14],ext:2.4}),k(2.4,['atk2B',.8667],{hand:[-.34,-.10],off:[1.08,.76],blade:-60,mv:[.0,-.10],ext:2.12}),k(2.5333,['atk2B',.8667],{hand:[-.35,-.11],off:[1.10,.76],blade:-60,mv:[.02,-.13],ext:2.12}),k(2.7333,['atk2B',.8667],{hand:[-.36,-.12],off:[.92,.50],blade:-66,mv:[0,-.10],ext:1.84}),k(3.0333,['idleB',0],{off:[.66,-.20],mv:[0,-.10]}),k(3.4667,['idleB',0])]}]},
};
