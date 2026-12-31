// 중독을 부르는 주사기 환영체(R4420)의 네 공격: atk2 머리 위에서 내리꽂기 · atk1 옆구리에 붙였다 찌르기(두 번 치기의 첫 번) · sweep 뒤로 끌었다 크게 휘두르기 · crush 바늘을 바닥에 꽂고 독을 빨아올린 뒤 솟구쳐 덮치기
//  두 손으로 쥔 주사기(syr 뼈, 가슴에 매달림)라 poseclip.mjs 의 two 를 쓴다. 발이 없이 떠다니므로 plant 는 없다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1,7],SA=[2],F=[3,8],FA=[4],B=[5],BA=[6];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.62}/* 솟구치는 동안에는 자국을 세우지 않는다 */;
export const two='syr',wings=/^plg/;/* wing 으로 밀대(독을 빨아올린 만큼)만 다른 순간에서 빌린다 */
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
// 바늘이 남기는 독빛 자국: v = 그림마다 바늘이 그려진 기울기의 차이(라디안, 옆모습 -22도 기준)
export const extras={blade:{b:'syr',p:[.46,-.186,.24],q:[1.06,-.43,.24],v:{F:.035,FA:-.12,B:-.12,BA:-.14},window:.075,cap:.60,only:1,since:1,soft:{atk1:.001,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[.92,1.22,.56],tail:[.36,.74,.26],strands:[{uv:[.5780,.9000,.6000,.9110],v:[.48,1],w:[.94,1],tp:.72,len:1,a:.85},{uv:[.5720,.8960,.6180,.9140],v:[.36,.56],w:[.86,.94],tp:.62,len:.6,a:.26}]}};
export default {
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk2S',.42]),k(.4,['atk2S',.6]),k(.6,['atk2S',.75],{blade:-6,mv:[-.04,.06]}),k(.7333,['atk2S',.75],{blade:0,mv:[-.07,.09]}),k(.7667,['atk2S',.75],{blade:-14,mv:[.02,.06],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['form2S',1.72],{blade:-6,mv:[-.10,.40],e:'lin'}),k(.8333,['form2S',1.72],{blade:-30,mv:[-.02,.22],e:'lin'}),k(.8667,['atk2S',.8667],{blade:-56,mv:[.04,-.02],e:'lin'}),k(.9667,['atk2S',.95],{blade:-60,mv:[.05,-.08],e:'out'}),k(1.3,['form2S',2.4],{blade:-56})]},
 {set:S,v:'S',keys:[k(1.3333,['kneelS',.42]),k(1.8333,[I,0])]}]},
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.3,['atk1S',.5],{blade:-8}),k(.6,['atk1S',.7],{blade:-2,mv:[-.10,-.02]}),k(.7333,['atk1S',.7],{blade:-1,mv:[-.13,-.02]}),k(.7667,['atk1S',.7],{blade:-4,mv:[.0,-.06],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{mv:[-.20,.20],e:'lin'}),k(.8667,['atk1S',.8667],{mv:[.16,.10],e:'lin'}),k(1.0,['atk1S',.9333],{mv:[.18,.08],e:'out'}),k(1.3,['atk1S',1.2],{mv:[.06,.0]})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.4]),k(1.8333,[I,0])]}]},
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.1,[I,0],{hand:[-.10,-.02],blade:-46,gR:[.0,.10],gL:[.42,-.06]}),k(.2,[I,0],{hand:[.06,-.10],blade:-92,gR:[.20,.04],gL:[.0,.12],mv:[-.02,-.02]}),k(.3333,[I,0],{hand:[-.14,-.02],blade:-146,gL:[-.10,.15],gR:[.40,-.02],mv:[-.04,-.04],rot:{chest:-4}}),k(.6,[I,0],{hand:[-.26,.06],blade:-172,gL:[-.10,.15],gR:[.40,-.02],mv:[-.09,-.06],rot:{chest:-8,head:6}}),k(.7333,[I,0],{hand:[-.28,.08],blade:-178,gL:[-.10,.15],gR:[.40,-.02],mv:[-.11,-.07],rot:{chest:-9,head:7}}),k(.7667,[I,0],{hand:[-.18,-.02],blade:-140,gL:[-.10,.15],gR:[.40,-.02],mv:[-.02,-.04],rot:{chest:-2},e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{hand:[.24,.22],blade:-104,mv:[-.10,.28],rot:{chest:8},e:'lin'}),k(.8333,['atk1S',.8667],{hand:[.34,.12],blade:-56,mv:[.02,.20],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.38,.22],blade:-6,mv:[.10,.12],e:'lin'}),k(.9333,['atk1S',.8667],{hand:[.34,.34],blade:44,mv:[.12,.12],rot:{chest:6},e:'out'}),k(1.1,['atk1S',.95],{hand:[.30,.38],blade:58,mv:[.10,.08],rot:{chest:6}}),k(1.3,['atk1S',1.2],{blade:0,mv:[.04,0]})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.4]),k(1.8333,[I,0])]}]},
crushS:{like:'atk1S',meta:MC,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['kneelS',.42],{blade:-70}),k(.5,['kneelS',1.15],{blade:-80,mv:[-.02,-.04],wing:['form1S',.6]}),k(1.0,['kneelS',1.5],{blade:-82,mv:[-.03,-.08],wing:['form1S',1.0]}),k(1.5,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}}),k(1.5333,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}}),k(1.5667,['atk2S',.6],{blade:8,mv:[.0,.10],e:'lin'}),k(1.6,['atk2S',.7],{blade:4,mv:[.04,.24],e:'lin'})]},
 {set:SA,v:'SA',keys:[k(1.6333,['form2S',1.72],{blade:0,mv:[-.10,.62],e:'lin'}),k(1.6667,['form2S',1.72],{blade:-34,mv:[.0,.34],e:'lin'}),k(1.7,['form2S',1.72],{blade:-62,mv:[.05,-.06],e:'lin'}),k(1.8,['form2S',1.85],{blade:-68,mv:[.06,-.16],e:'out'}),k(2.2667,['form2S',2.4],{blade:-66,mv:[.04,-.10]})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.15]),k(2.7,['kneelS',2.1]),k(3.0,['kneelS',3.05]),k(3.5,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['atk2F',.42]),k(.4,['atk2F',.6]),k(.6,['atk2F',.7],{mv:[-.02,.06]}),k(.7333,['atk2F',.7],{mv:[-.03,.08]}),k(.7667,['atk2F',.7],{mv:[.0,.04],blade:-14,e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk2F',.8667],{hand:[-.20,.55],blade:-20,mv:[0,.40],e:'lin'}),k(.8333,['atk2F',.8667],{hand:[-.14,.58],blade:-46,mv:[-.10,.18],e:'lin'}),k(.8667,['atk2F',.8667],{hand:[-.09,.57],blade:-68,mv:[-.20,-.08],e:'lin'}),k(.9667,['atk2F',.95],{hand:[-.08,.57],blade:-70,mv:[-.21,-.16],e:'out'}),k(1.3,['atk2F',1.2],{hand:[-.09,.56],blade:-67,mv:[-.14,-.10]})]},
 {set:F,v:'F',keys:[k(1.3333,['atk2F',1.55]),k(1.8333,['idleF',0])]}]},
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.3,['atk1F',.45]),k(.6,['atk1F',.7],{hand:[-.40,.84],blade:-38,mv:[-.03,.0]}),k(.7333,['atk1F',.7],{hand:[-.42,.86],blade:-38,mv:[-.05,.02]}),k(.7667,['atk1F',.7],{hand:[-.36,.76],blade:-40,e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[-.18,.56],blade:-40,mv:[-.10,.16],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[-.12,.55],blade:-62,mv:[-.20,-.06],e:'lin'}),k(1.0,['atk1F',.95],{hand:[-.12,.54],blade:-62,mv:[-.20,-.10],e:'out'}),k(1.3,['atk1F',1.15],{hand:[-.14,.54],blade:-58,mv:[-.12,-.05]})]},
 {set:F,v:'F',keys:[k(1.3333,['atk1F',1.4]),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1,['idleF',0],{hand:[-.08,.10],blade:-50,gR:[.0,.10],gL:[.20,.04]}),k(.2,['idleF',0],{hand:[-.02,.02],blade:-96,gR:[.20,.04],gL:[.0,.10],mv:[.02,-.02]}),k(.3333,['idleF',0],{hand:[-.24,.04],blade:-150,gR:[.36,-.04],gL:[-.06,.13],mv:[.04,-.03]}),k(.6,['idleF',0],{hand:[-.42,.06],blade:-176,gR:[.36,-.04],gL:[-.06,.13],mv:[.06,-.04],rot:{chest:-6}}),k(.7333,['idleF',0],{hand:[-.45,.06],blade:-181,gR:[.36,-.04],gL:[-.06,.13],mv:[.07,-.05],rot:{chest:-7}}),k(.7667,['idleF',0],{hand:[-.24,.08],blade:-146,gR:[.36,-.04],gL:[-.06,.13],mv:[.02,-.03],e:'in'}),k(.8,['idleF',0],{hand:[-.08,.02],blade:-112,gR:[.36,-.04],gL:[-.06,.13],mv:[.0,-.06],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(.8333,['atk1F',.8667],{hand:[-.07,.58],blade:-74,mv:[-.12,.02],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[-.14,.52],blade:-42,mv:[.0,.0],e:'lin'}),k(.9333,['atk1F',.8667],{hand:[-.16,.46],blade:-6,mv:[.07,.02],e:'out'}),k(1.1,['atk1F',.95],{hand:[-.16,.48],blade:4,mv:[.06,.0]}),k(1.3,['atk1F',1.15],{hand:[-.14,.5],blade:-20})]},
 {set:F,v:'F',keys:[k(1.3333,['atk1F',1.4]),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk1F',meta:MC,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0],{mv:[0,-.06]})]},
 {set:S,v:'S',keys:[k(.2,['kneelS',.42],{blade:-70}),k(.5,['kneelS',1.15],{blade:-80,mv:[-.02,-.04],wing:['form1S',.6]}),k(1.0,['kneelS',1.5],{blade:-82,mv:[-.03,-.08],wing:['form1S',1.0]}),k(1.5,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}}),k(1.5333,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}})]},
 {set:F,v:'F',keys:[k(1.5667,['atk2F',.55],{mv:[0,.06],e:'lin'}),k(1.6,['atk2F',.7],{mv:[0,.24],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(1.6333,['atk2F',.8667],{hand:[-.20,.55],blade:-20,mv:[0,.58],e:'lin'}),k(1.6667,['atk2F',.8667],{hand:[-.13,.59],blade:-48,mv:[-.10,.26],e:'lin'}),k(1.7,['atk2F',.8667],{hand:[-.08,.57],blade:-69,mv:[-.20,-.12],e:'lin'}),k(1.8,['atk2F',.95],{hand:[-.07,.57],blade:-71,mv:[-.21,-.22],e:'out'}),k(2.2667,['atk2F',1.2],{hand:[-.08,.56],blade:-69,mv:[-.19,-.18]})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.15]),k(2.6,['kneelS',2.1]),k(2.8,['kneelS',3.05]),k(3.1667,['kneelS',3.85])]},
 {set:F,v:'F',keys:[k(3.2,['idleF',0],{mv:[0,-.08]}),k(3.5,['idleF',0])]}]},

/* 등모습: 상대는 오른쪽 위 가까이 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['atk2B',.42]),k(.4,['atk2B',.6]),k(.6,['atk2B',.7],{blade:14,mv:[-.04,.04]}),k(.7333,['atk2B',.7],{blade:18,mv:[-.06,.06]}),k(.7667,['atk2B',.7],{blade:20,mv:[.0,.06],e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk2B',.8667],{blade:104,mv:[-.06,.34],e:'lin'}),k(.8333,['atk2B',.8667],{blade:78,mv:[.0,.20],e:'lin'}),k(.8667,['atk2B',.8667],{blade:46,mv:[.06,.06],e:'lin'}),k(.9667,['atk2B',.95],{blade:38,mv:[.07,.0],e:'out'}),k(1.3,['atk2B',1.2],{blade:40})]},
 {set:B,v:'B',keys:[k(1.3333,['atk2B',1.55]),k(1.8333,['idleB',0])]}]},
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,one:1,v:'B',keys:[k(0,['idleB',0]),k(.3,['atk1B',.45],{hand:[.36,.0],blade:44}),k(.6,['atk1B',.7],{hand:[.26,-.06],blade:44,mv:[-.06,-.04]}),k(.7333,['atk1B',.7],{hand:[.24,-.07],blade:44,mv:[-.08,-.05]}),k(.7667,['atk1B',.7],{hand:[.40,.06],blade:46,mv:[-.02,.0],e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk1B',.8667],{blade:52,mv:[-.10,-.04],e:'lin'}),k(.8667,['atk1B',.8667],{blade:52,mv:[.12,.04],e:'lin'}),k(1.0,['atk1B',.95],{blade:52,mv:[.13,.03],e:'out'}),k(1.3,['atk1B',1.15],{blade:54,mv:[.05,.0]})]},
 {set:B,v:'B',one:1,keys:[k(1.3333,['atk1B',1.4]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,one:1,v:'B',keys:[k(0,['idleB',0]),k(.3333,['idleB',0],{hand:[.66,-.10],blade:10,mv:[-.02,-.02]}),k(.6,['idleB',0],{hand:[.74,.0],blade:-22,mv:[-.04,-.04],rot:{chest:-6}}),k(.7333,['idleB',0],{hand:[.76,.02],blade:-27,mv:[-.05,-.05],rot:{chest:-7}}),k(.7667,['idleB',0],{hand:[.72,.10],blade:-8,mv:[.0,-.03],e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk1B',.8667],{blade:4,mv:[.06,.0],e:'lin'}),k(.8333,['atk1B',.8667],{blade:34,mv:[.08,.04],e:'lin'}),k(.8667,['atk1B',.8667],{blade:68,mv:[.08,.08],e:'lin'}),k(.9333,['atk1B',.8667],{blade:112,mv:[.04,.10],e:'out'}),k(1.1,['atk1B',.95],{blade:126,mv:[.02,.06]}),k(1.3,['atk1B',1.15],{blade:80,mv:[.0,.0]})]},
 {set:B,v:'B',one:1,keys:[k(1.3333,['atk1B',1.4]),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk1B',meta:MC,seg:[
 {set:B,v:'B',one:1,keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{mv:[0,-.06]})]},
 {set:S,v:'S',keys:[k(.2,['kneelS',.42],{blade:-70}),k(.5,['kneelS',1.15],{blade:-80,mv:[-.02,-.04],wing:['form1S',.6]}),k(1.0,['kneelS',1.5],{blade:-82,mv:[-.03,-.08],wing:['form1S',1.0]}),k(1.5,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}}),k(1.5333,['kneelS',1.5],{blade:-82,mv:[-.05,-.12],wing:['form1S',1.42],rot:{chest:-4,head:8}})]},
 {set:B,v:'B',keys:[k(1.5667,['atk2B',.6],{mv:[0,.06],e:'lin'}),k(1.6,['atk2B',.7],{blade:20,mv:[.0,.24],e:'lin'})]},
 {set:BA,v:'BA',keys:[k(1.6333,['atk2B',.8667],{blade:106,mv:[-.06,.52],e:'lin'}),k(1.6667,['atk2B',.8667],{blade:76,mv:[.0,.28],e:'lin'}),k(1.7,['atk2B',.8667],{blade:42,mv:[.08,.0],e:'lin'}),k(1.8,['atk2B',.95],{blade:34,mv:[.09,-.08],e:'out'}),k(2.2667,['atk2B',1.2],{blade:34,mv:[.07,-.06]})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.15]),k(2.6,['kneelS',2.1]),k(2.8,['kneelS',3.05]),k(3.1667,['kneelS',3.85])]},
 {set:B,v:'B',one:1,keys:[k(3.2,['idleB',0],{mv:[0,-.08]}),k(3.5,['idleB',0])]}]},
};
