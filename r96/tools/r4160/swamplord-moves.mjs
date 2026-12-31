// 늪의 뿔악마 군주(R4171)의 네 공격: atk2 내려찍기 · atk1 크게 훑기 · rise 올려베기(두 번 치기의 첫 칼) · crush 가라앉았다 솟구쳐 찍기. poseclip.mjs 로 짓는다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S1=[1],S2=[2],S3=[3],S4=[4],K=[11],F1=[5],F2=[6],F3=[7],B1=[8],B2=[9],B3=[10];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.56};
export const grip={1:['idleS',0],2:['atk2S',.5],3:['atk1S',.8667],4:['atk2S',.8667],5:['idleF',0],6:['atk1F',.5],7:['atk1F',.8667],8:['idleB',0],9:['atk1B',.5],10:['atk1B',.8667],11:['kneelS',2]};
/* 뿔칼이 지나간 자국. 그림마다 날이 뼈에서 기운 각도가 달라 v(라디안)로 맞춘다 */
export const extras={blade:{b:'wpn',p:[.27,-.07,.30],q:[.80,-.15,.30],v:{S:-.255,SR:-.134,SA:0,SG:0,F:-.112,FR:.086,FA:.278,B:-.30,BR:-.455,BA:-.047,K:-.24},window:.09,cap:.55,only:1,soft:{atk2:.8,crush:.7,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.35,1.25,.95],tail:[.62,.66,.42],strands:[{uv:[.6436,.4577,.6641,.4788],v:[.2,1],w:[.84,1],tp:.72,len:1,a:1}]}};
export const ends=['greetS','form1S','form2S','kneelS'];
/* 내려찍기도 함께 이어 담는다: 뼈마다 드는 이름표가 줄어 크기 한도 안에 든다 */export const join={duelS:['atk2S','riseS','crushS'],duelF:['atk2F','riseF','crushF'],duelB:['atk2B','riseB','crushB']};
export default {
/* 내려찍기: 뿔칼을 머리 위로 곧장 치켜들었다가 땅에 찍는다. 가장 높은 예고 */
atk2S:{like:'atk2S',gnd:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk2S',.2],{hand:[-.98,.16],blade:-112,el:-1})]},
 {set:S2,v:'SR',keys:[k(.3,['atk2S',.5],{hand:[-.80,.80],blade:-155}),k(.6,['atk2S',.7],{hand:[-.40,1.10],blade:-186,mv:[-.05,.02]}),k(.7333,['atk2S',.7],{hand:[-.36,1.12],blade:-192,mv:[-.08,.03],rot:{chest:3}}),k(.7667,['atk2S',.7],{hand:[-.05,1.12],blade:-222,e:'in'})]},
 {set:S4,v:'SG',keys:[k(.8,['atk2S',.8],{off:[.50,-.46],hand:[.95,.80],blade:-272,e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.78,-.50],blade:-373,e:'lin'}),k(.9667,['atk2S',.9667],{blade:-384,e:'out'}),k(1.3,['atk2S',1.1],{blade:-384})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 크게 훑기: 칼 든 팔을 등 뒤로 곧게 뻗었다가 앞을 크게 훑는다. 가장 넓은 예고 */
atk1S:{like:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2333,['atk1S',.3],{hand:[-.95,.05],blade:-95}),k(.6,['atk1S',.7],{hand:[-1.08,.52],blade:-150}),k(.7333,['atk1S',.7],{hand:[-1.10,.55],blade:-156,mv:[-.05,-.03]}),k(.7667,['atk1S',.7],{hand:[-1.0,.15],blade:-118,e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[-.10,-.52],blade:-58,e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.92,-.12],blade:12,e:'lin'}),k(.9333,['atk1S',.9333],{hand:[.98,.42],blade:62,e:'out'}),k(1.1,['atk1S',1],{hand:[.86,.70],blade:92}),k(1.3333,['atk1S',1.2],{hand:[.90,.05],blade:60})]},
 {set:S1,v:'S',keys:[k(1.3667,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 올려베기: 몸을 낮추고 칼을 뒤쪽 땅에 끌다가 앞으로 긁어 올린다. 끝난 자리가 곧 다음 내려찍기의 치켜든 자리 */
riseS:{like:'atk2S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.3,['atk1S',.3],{hand:[-.82,-.42],blade:-138,mv:[-.02,-.12],rot:{chest:-8}}),k(.6,['atk1S',.3],{hand:[-.90,-.40],blade:-152,mv:[-.05,-.18],rot:{chest:-14}}),k(.7333,['atk1S',.3],{hand:[-.92,-.39],blade:-156,mv:[-.07,-.20],rot:{chest:-16}}),k(.7667,['atk1S',.3],{hand:[-.72,-.55],blade:-112,mv:[0,-.16],rot:{chest:-12},e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.20,-.62],blade:-40,e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.94,-.10],blade:24,e:'lin'}),k(.9333,['atk1S',.95],{hand:[.92,.55],blade:86,e:'out'}),k(1.1,['atk1S',1],{hand:[.70,.95],blade:128}),k(1.3333,['atk1S',1.2],{hand:[.80,.3],blade:90})]},
 {set:S1,v:'S',keys:[k(1.3667,['atk2S',1.47]),k(1.8667,[I,0])]}]},
/* 솟구쳐 찍기: 늪에 무릎을 꿇고 가라앉았다가 솟구쳐 온몸으로 찍는다. 칼이 진흙에 박혀 애써 뽑는다 */
crushS:{like:'atk2S',gnd:'atk2S',meta:MC,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2,['form1S',.3],{mv:[0,-.10]})]},
 {set:K,v:'K',keys:[k(.2333,['form1S',.8],{mv:[0,.06],rot:{chest:8,head:22}}),k(.5,['form1S',.8],{hand:[-.32,-.62],mv:[0,-.08],rot:{chest:10,head:24}}),k(.9333,['form1S',.8],{hand:[-.36,-.60],mv:[0,-.10],rot:{chest:6,head:30}}),k(1.0,['form1S',.8],{hand:[-.38,-.59],mv:[0,-.10],rot:{chest:4,head:32}})]},
 {set:S2,v:'SR',keys:[k(1.0333,['atk2S',.5],{hand:[-.72,.55],blade:-150,mv:[0,-.20]}),k(1.4,['atk2S',.7],{hand:[-.40,1.10],blade:-186,mv:[-.02,.42],rot:{thR:14,shR:-26,thL:16,shL:-20}}),k(1.5667,['atk2S',.7],{hand:[-.34,1.13],blade:-194,mv:[-.03,.50],rot:{chest:4,thR:18,shR:-32,thL:20,shL:-26}}),k(1.6,['atk2S',.7],{hand:[.05,1.10],blade:-228,mv:[.06,.36],rot:{thR:12,shR:-20,thL:14,shL:-16},e:'in'})]},
 {set:S4,v:'SG',keys:[k(1.6333,['atk2S',.8],{off:[.50,-.46],hand:[.95,.80],blade:-272,mv:[.03,.14],e:'lin'}),k(1.7,['atk2S',.8667],{hand:[.80,-.48],blade:-375,mv:[0,-.03],e:'lin'}),k(1.8,['atk2S',1.1],{hand:[.76,-.46],blade:-386,mv:[0,-.08]}),k(2.15,['atk2S',1.1],{hand:[.74,-.44],blade:-384,mv:[-.05,.0],rot:{chest:7}}),k(2.3,['atk2S',1.1],{hand:[.76,-.46],blade:-386,mv:[0,-.07]}),k(2.6,['atk2S',1.1],{hand:[.73,-.42],blade:-383,mv:[-.06,.02],rot:{chest:9}}),k(3.0,['atk2S',1.3])]},
 {set:S1,v:'S',keys:[k(3.0333,['atk2S',1.47]),k(3.4,[I,0])]}]},

/* 앞모습: 오른손이 화면 왼쪽 */
atk2F:{like:'atk2F',gnd:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['atk1F',.2],{hand:[-1.02,.10],blade:-128,el:-1})]},
 {set:F2,v:'FR',keys:[k(.3,['atk1F',.5],{hand:[-.72,.62],blade:75}),k(.6,['atk1F',.7],{hand:[-.50,.80],blade:30}),k(.7333,['atk1F',.7],{hand:[-.47,.81],blade:24,mv:[0,.02]}),k(.7667,['atk1F',.7],{hand:[-.50,.70],blade:40,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-.62,-.34],blade:-72,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[-.14,-.46],blade:-60,e:'lin'}),k(.9667,['atk1F',.95],{hand:[-.12,-.48],blade:-62,mv:[0,-.03],e:'out'}),k(1.3,['atk1F',1.2],{hand:[-.14,-.48],blade:-58})]},
 {set:F1,v:'F',keys:[k(1.3333,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
atk1F:{like:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['castF',.3],{hand:[-1.05,-.05],blade:-120}),k(.6,['castF',.3],{hand:[-1.18,.30],blade:-168,mv:[-.04,-.03]}),k(.7333,['castF',.3],{hand:[-1.18,.32],blade:-172,mv:[-.05,-.04]}),k(.7667,['castF',.3],{hand:[-1.05,.05],blade:-140,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-.68,-.35],blade:-105,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[-.12,-.46],blade:-46,e:'lin'}),k(.9333,['atk1F',.8667],{hand:[.16,-.42],blade:-8,e:'out'}),k(1.1,['atk1F',.95],{hand:[.24,-.38],blade:6}),k(1.3333,['atk1F',1.2],{hand:[-.1,-.46],blade:-24})]},
 {set:F1,v:'F',keys:[k(1.3667,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
riseF:{like:'atk2F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2333,['atk1F',.2],{hand:[-.78,-.42],blade:-100,mv:[0,-.08]})]},
 {set:F3,v:'FA',keys:[k(.2667,['atk1F',.8667],{hand:[-.66,-.52],blade:-118,mv:[0,.02]}),k(.6,['atk1F',.8667],{hand:[-.80,-.46],blade:-150,mv:[0,-.04]}),k(.7333,['atk1F',.8667],{hand:[-.82,-.45],blade:-156,mv:[0,-.05]}),k(.7667,['atk1F',.8667],{hand:[-.66,-.52],blade:-118,mv:[0,-.03],e:'in'}),k(.8,['atk1F',.8667],{hand:[-.42,-.52],blade:-72,mv:[0,.0],e:'lin'}),k(.8667,['atk1F',.8],{hand:[-.10,-.28],blade:-12,mv:[0,-.04],e:'lin'}),k(.9333,['atk1F',.8],{hand:[.02,.16],blade:42,e:'out'}),k(1.1,['atk1F',.8],{hand:[-.06,.42],blade:70}),k(1.3333,['atk1F',1.2],{hand:[-.2,-.2],blade:20})]},
 {set:F1,v:'F',keys:[k(1.3667,['atk1F',1.34]),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk2F',gnd:'atk2F',meta:MC,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2,['atk1F',.2],{mv:[0,-.10]})]},
 {set:F3,v:'FA',keys:[k(.2333,['atk1F',.8667],{hand:[-.40,-.50],blade:-40}),k(.5,['atk1F',.8667],{hand:[-.34,-.52],blade:-46,mv:[0,-.12],rot:{head:-6}}),k(1.0,['atk1F',.8667],{hand:[-.34,-.52],blade:-46,mv:[0,-.16],rot:{head:-8}})]},
 {set:F2,v:'FR',keys:[k(1.0333,['atk1F',.5],{hand:[-.72,.45],blade:80,mv:[0,-.14]}),k(1.4,['atk1F',.7],{hand:[-.50,.80],blade:30,mv:[0,.42],rot:{thR:-8,shR:14,thL:8,shL:-14}}),k(1.5667,['atk1F',.7],{hand:[-.46,.82],blade:22,mv:[0,.50],rot:{thR:-10,shR:18,thL:10,shL:-18}}),k(1.6,['atk1F',.7],{hand:[-.50,.70],blade:40,mv:[0,.34],e:'in'})]},
 {set:F3,v:'FA',keys:[k(1.6333,['atk1F',.8],{hand:[-.62,-.34],blade:-72,mv:[0,.14],e:'lin'}),k(1.7,['atk1F',.8667],{hand:[-.14,-.46],blade:-60,mv:[0,-.06],e:'lin'}),k(1.8,['atk1F',.95],{hand:[-.12,-.48],blade:-62,mv:[0,-.11]}),k(2.15,['atk1F',.95],{hand:[-.16,-.44],blade:-58,mv:[.02,-.03],rot:{chest:3}}),k(2.3,['atk1F',.95],{hand:[-.12,-.48],blade:-62,mv:[0,-.10]}),k(2.6,['atk1F',.95],{hand:[-.17,-.43],blade:-57,mv:[.03,-.02],rot:{chest:4}}),k(3.0,['atk1F',1.2])]},
 {set:F1,v:'F',keys:[k(3.0333,['atk1F',1.34]),k(3.4,['idleF',0])]}]},

/* 뒷모습: 오른손이 화면 오른쪽, 상대는 위쪽 */
atk2B:{like:'atk2B',gnd:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2667,['atk1B',.2],{hand:[1.02,.10],blade:-58,el:1})]},
 {set:B2,v:'BR',keys:[k(.3,['atk1B',.5],{hand:[.78,.42],blade:100}),k(.6,['atk1B',.7],{hand:[.60,.62],blade:146}),k(.7333,['atk1B',.7],{hand:[.58,.63],blade:152,mv:[0,.02]}),k(.7667,['atk1B',.7],{hand:[.68,.52],blade:128,e:'in'})]},
 {set:B3,v:'BA',keys:[k(.8,['atk1B',.8667],{hand:[.76,-.10],blade:64,e:'lin'}),k(.8667,['atk1B',.8667],{hand:[.76,-.33],blade:8,e:'lin'}),k(.9667,['atk1B',.95],{hand:[.76,-.38],blade:0,mv:[0,-.03],e:'out'}),k(1.3,['atk1B',1.2],{hand:[.74,-.38],blade:-2})]},
 {set:B1,v:'B',keys:[k(1.3333,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
atk1B:{like:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2667,['castB',.3],{hand:[1.02,-.08],blade:-62}),k(.6,['castB',.3],{hand:[1.11,-.08],blade:-32,mv:[.03,-.03]}),k(.7333,['castB',.3],{hand:[1.12,-.10],blade:-34,mv:[.04,-.05]}),k(.7667,['castB',.3],{hand:[1.08,.05],blade:-8,e:'in'})]},
 {set:B2,v:'BR',keys:[k(.8,['atk1B',.5],{off:[-.78,-.40],hand:[.92,.28],blade:38,mv:[0,-.04],e:'lin'}),k(.8667,['atk1B',.5],{off:[-.78,-.40],hand:[.76,.56],blade:86,mv:[0,-.10],e:'lin'}),k(.9333,['atk1B',.5],{off:[-.80,-.36],hand:[.64,.60],blade:118,mv:[0,-.13],e:'out'}),k(1.1,['atk1B',.7],{off:[-.80,-.36],hand:[.58,.60],blade:132,mv:[0,-.13]}),k(1.3333,['atk1B',.5],{off:[-.80,-.36],hand:[.85,.18],blade:60,mv:[0,-.06]})]},
 {set:B1,v:'B',keys:[k(1.3667,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
riseB:{like:'atk2B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2333,['atk1B',.2],{hand:[.80,-.42],blade:-100,mv:[0,-.08]})]},
 {set:B3,v:'BA',keys:[k(.2667,['atk1B',.8667],{hand:[.72,-.42],blade:-86}),k(.6,['atk1B',.8667],{hand:[.82,-.40],blade:-70,mv:[0,-.05]}),k(.7333,['atk1B',.8667],{hand:[.83,-.40],blade:-68,mv:[0,-.06]}),k(.7667,['atk1B',.8667],{hand:[.92,-.30],blade:-40,mv:[0,-.03],e:'in'})]},
 {set:B2,v:'BR',keys:[k(.8,['atk1B',.5],{off:[-.80,-.36],hand:[.93,.06],blade:10,mv:[0,-.12],e:'lin'}),k(.8667,['atk1B',.5],{off:[-.80,-.36],hand:[.87,.40],blade:56,mv:[0,-.07],e:'lin'}),k(.9333,['atk1B',.5],{off:[-.80,-.36],hand:[.76,.60],blade:96,mv:[0,-.05],e:'out'}),k(1.1,['atk1B',.7],{off:[-.80,-.36],hand:[.64,.66],blade:120,mv:[0,-.05]}),k(1.3333,['atk1B',.5],{off:[-.80,-.36],hand:[.85,.18],blade:60,mv:[0,-.05]})]},
 {set:B1,v:'B',keys:[k(1.3667,['atk1B',1.34]),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk2B',gnd:'atk2B',meta:MC,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2,['atk1B',.2],{mv:[0,-.10]})]},
 {set:B3,v:'BA',keys:[k(.2333,['atk1B',.8667],{hand:[.50,-.44],blade:-60,mv:[0,-.04]}),k(.5,['atk1B',.8667],{hand:[.44,-.46],blade:-70,mv:[0,-.20]}),k(1.0,['atk1B',.8667],{hand:[.44,-.46],blade:-72,mv:[0,-.24]})]},
 {set:B2,v:'BR',keys:[k(1.0333,['atk1B',.5],{hand:[.78,.35],blade:95,mv:[0,-.16]}),k(1.4,['atk1B',.7],{hand:[.60,.62],blade:146,mv:[0,.40],rot:{thR:8,shR:-14,thL:-8,shL:14}}),k(1.5667,['atk1B',.7],{hand:[.57,.64],blade:153,mv:[0,.48],rot:{thR:10,shR:-18,thL:-10,shL:18}}),k(1.6,['atk1B',.7],{hand:[.68,.52],blade:128,mv:[0,.32],e:'in'})]},
 {set:B3,v:'BA',keys:[k(1.6333,['atk1B',.8667],{hand:[.76,-.10],blade:64,mv:[0,.10],e:'lin'}),k(1.7,['atk1B',.8667],{hand:[.76,-.33],blade:8,mv:[0,-.06],e:'lin'}),k(1.8,['atk1B',.95],{hand:[.76,-.38],blade:0,mv:[0,-.12]}),k(2.15,['atk1B',.95],{hand:[.77,-.32],blade:5,mv:[-.02,-.04],rot:{chest:-3}}),k(2.3,['atk1B',.95],{hand:[.76,-.38],blade:0,mv:[0,-.11]}),k(2.6,['atk1B',.95],{hand:[.77,-.31],blade:6,mv:[-.03,-.03],rot:{chest:-4}}),k(3.0,['atk1B',1.2])]},
 {set:B1,v:'B',keys:[k(3.0333,['atk1B',1.34]),k(3.4,['idleB',0])]}]},
};
