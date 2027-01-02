// 병원 심부의 집도의(R4179)의 네 공격: atk2 머리 위에서 내려찍기 · atk1 겨눴다 찌르기(두 번 치기의 첫 칼) · sweep 뒤로 끌었다 크게 긋기 · crush 네 팔을 부채처럼 펴고 웅크렸다 다섯 날로 덮치기. poseclip.mjs 로 짓는다
//  등의 네 팔(baA~bhD)은 wing 으로 다른 순간에서 빌리고, 칼 든 손보다 한두 장면 늦게 따라온다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1,14],SR=[2,14],SA=[3],ST=[4],SH=[5,14],H=[6,14],F=[7,14],FR=[8,14],FO=[9,14],FA=[10],B=[11,15],BR=[12,15],BA=[13,15];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.52};
export const wings=/^b[afh][A-D]/,nat={};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
// 메스 날의 자국: v = 그림마다 날이 그려진 기울기의 차이(라디안, 옆모습 -21도 기준)
export const extras={blade:{b:'wpn',solo:1,p:[.150,-.058,.30],q:[.430,-.165,.30],v:{SR:-.21,F:.14,FR:-.07,FO:-.68,FA:.105,B:-.07,BR:-.576,BA:-.19},window:.075,cap:.56,only:1,soft:{atk1:.001,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.12,1.18,1.16],tail:[.52,.80,.78],strands:[{uv:[.8000,.8560,.8240,.8680],v:[.10,1],w:[.90,1],tp:.72,len:1,a:1},{uv:[.8000,.8560,.8240,.8680],v:[.0,.30],w:[.78,.92],tp:.62,len:.74,a:.40}]}};
export default {
/* 내려찍기: 칼을 머리 위로 높이 들고 등의 팔도 함께 곧추세웠다가 바닥까지 내려찍는다. 가장 높은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk2S',.2])]},
 {set:SH,v:'SH',keys:[k(.2667,['atk2S',.4],{hand:[-.34,.34],blade:112,wing:['castS',.4]}),k(.4,['atk2S',.6],{hand:[-.32,.56],blade:120,wing:['castS',.6]}),k(.6,['atk2S',.6],{hand:[-.36,.60],blade:132,wing:['castS',.7],mv:[-.02,.02]}),k(.7333,['atk2S',.6],{hand:[-.38,.60],blade:138,wing:['castS',.7],mv:[-.04,.03]}),k(.7667,['atk2S',.6],{hand:[-.18,.64],blade:104,wing:['castS',.7],e:'in'})]},
 {set:ST,v:'ST',keys:[k(.8,['atk2S',.8667],{hand:[.44,.42],blade:40,wing:['castS',.98],mv:[-.06,.06],e:'lin'}),k(.8333,['atk2S',.8667],{hand:[.58,.12],blade:-8,wing:['castS',.98],mv:[-.03,.03],e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.46,-.22],blade:-58,wing:['castS',.98],e:'lin'}),k(.9667,['atk2S',1.0],{wing:['atk2S',.8667],e:'out'}),k(1.3,['atk2S',1.2])]},
 {set:S,v:'S',keys:[k(1.3333,['atk2S',1.53]),k(1.8333,[I,0])]}]},
/* 찌르기: 앞발을 디디고 칼을 옆구리에 붙여 겨눴다가 팔을 끝까지 뻗는다 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,[I,0],{hand:[-.18,-.16],blade:-20}),k(.3333,[I,0],{hand:[-.38,-.06],blade:-6,wing:['atk1S',.5],mv:[-.04,.0]}),k(.6,[I,0],{hand:[-.48,.0],blade:-3,wing:['atk1S',.6],mv:[-.12,-.02],plant:1,rot:{chest:5}}),k(.7333,[I,0],{hand:[-.50,.01],blade:-2,wing:['atk1S',.6],mv:[-.14,-.03],plant:1,rot:{chest:6}})]},
 {set:SA,v:'SA',keys:[k(.7667,['form1S',.6],{hand:[-.14,-.14],blade:-4,wing:['castS',.98],mv:[-.02,.04],rot:{thL:14,shL:-32},e:'in'}),k(.8667,['atk1S',.8667],{hand:[.80,-.02],blade:-5,wing:['castS',.98],mv:[.10,-.03],plant:1,e:'lin'}),k(1.0,['atk1S',.9333],{hand:[.80,-.06],blade:-8,mv:[.10,-.03],plant:1,e:'out'}),k(1.3,['atk1S',1.2],{hand:[.60,-.14],blade:-16,mv:[-.02,.0],plant:1})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.46]),k(1.8333,[I,0])]}]},
/* 크게 긋기: 칼과 등의 팔을 모두 뒤로 길게 끌었다가 앞을 넓게 긋는다. 등의 팔이 반 박자 늦게 따라 긋는다. 가장 넓은 예고 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk1S',.2])]},
 {set:SR,v:'SR',keys:[k(.2667,['atk1S',.4],{hand:[-.46,-.10],blade:-140}),k(.4,['atk1S',.5],{hand:[-.58,.03],blade:-166,wing:['atk2S',.5]}),k(.6,['atk1S',.6],{hand:[-.64,.10],blade:-178,wing:['atk2S',.6]}),k(.7333,['atk1S',.6],{hand:[-.65,.12],blade:-182,wing:['atk2S',.6],mv:[-.03,-.01]}),k(.7667,['atk1S',.7],{hand:[-.44,-.18],blade:-140,wing:['atk2S',.6],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{hand:[.14,-.34],blade:-84,wing:['atk1S',.8667],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.70,-.02],blade:-4,wing:['castS',.98],e:'lin'}),k(.9333,['atk1S',.9333],{hand:[.62,.24],blade:46,wing:['atk1S',1.0],e:'out'}),k(1.1,['atk1S',1.0],{hand:[.54,.34],blade:64,wing:['atk1S',1.2]}),k(1.3,['atk1S',1.2],{hand:[.52,.0],blade:4})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.46]),k(1.8333,[I,0])]}]},
/* 덮치기: 낮게 웅크린 채 등의 네 팔을 거미처럼 높이 편다. 팔이 한 번 떨리면 온몸을 던져 다섯 날로 찍고, 바닥에 박힌 칼을 뽑느라 오래 못 일어난다 */
crushS:{like:'atk1S',meta:MC,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,['form1S',.3])]},
 {set:SA,v:'SA',keys:[k(.2333,['form1S',.45],{hand:[-.22,-.26],blade:-60}),k(.5,['form1S',.6],{hand:[-.42,-.12],blade:-150,wing:['castS',.98],mv:[-.05,-.18],plant:1,rot:{spine:2,baA:10,baC:-12}}),k(1.0,['form1S',.6],{hand:[-.48,.0],blade:-186,wing:['castS',.98],mv:[-.10,-.22],plant:1,rot:{spine:8,baA:12,baC:-14}}),k(1.5,['form1S',.6],{hand:[-.52,.04],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}}),k(1.5333,['form1S',.6],{hand:[-.52,.04],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}}),k(1.5667,['form2S',1.98],{hand:[-.34,.38],blade:-240,wing:['castS',.98],mv:[-.12,.0],e:'lin'}),k(1.6333,['form2S',1.98],{hand:[.20,.46],blade:-310,wing:['castS',.98],mv:[-.06,.10],e:'lin'}),k(1.6667,['atk2S',.8667],{hand:[.54,.12],el:1,blade:-364,wing:['castS',.98],mv:[-.03,.05],e:'lin'}),k(1.7,['atk2S',.8667],{hand:[.52,-.24],el:1,blade:-410,e:'lin'}),k(1.8,['atk2S',1.0],{hand:[.51,-.36],blade:-418,e:'out'}),k(2.2667,['atk2S',1.2],{hand:[.49,-.34],blade:-418})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.4]),k(2.7,['kneelS',2.4]),k(3.0,['kneelS',3.12]),k(3.2,['kneelS',3.5]),k(3.5,[I,0])]}]},

/* 앞모습 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['atk1F',.2])]},
 {set:FR,v:'FR',keys:[k(.2,['atk1F',.4]),k(.4,['atk1F',.6],{hand:[-.22,.56],blade:96,wing:['castF',.6]}),k(.6,['atk1F',.6],{hand:[-.18,.62],blade:108,wing:['castF',.6]}),k(.7333,['atk1F',.6],{hand:[-.17,.63],blade:112,wing:['castF',.6]}),k(.7667,['atk1F',.6],{hand:[-.20,.56],blade:84,wing:['castF',.6],e:'in'}),k(.8,['atk1F',.6],{hand:[-.28,.34],blade:40,wing:['castF',.6],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(.8333,['atk2F',.84],{wing:['atk2F',.8667],e:'lin'}),k(.8667,['atk2F',.8667],{e:'lin'}),k(.9667,['atk2F',1.0],{e:'out'}),k(1.3,['atk2F',1.2])]},
 {set:F,v:'F',keys:[k(1.3333,['atk2F',1.5]),k(1.8333,['idleF',0])]}]},
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.3333,['idleF',0],{hand:[-.36,-.10],blade:-58}),k(.6,['idleF',0],{hand:[-.40,-.02],blade:-52,mv:[-.02,-.03],plant:1}),k(.7333,['idleF',0],{hand:[-.41,.0],blade:-50,mv:[-.03,-.03],plant:1}),k(.7667,['idleF',0],{hand:[-.34,-.06],blade:-60,e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['castF',.98],{blade:-50,wing:['atk1F',.8667],e:'lin'}),k(.8667,['atk1F',.8667],{e:'lin'}),k(1.0,['atk1F',.95],{e:'out'}),k(1.3,['atk1F',1.2])]},
 {set:F,v:'F',keys:[k(1.3333,['atk1F',1.45]),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['atk2F',.2])]},
 {set:FO,v:'FO',keys:[k(.2,['atk2F',.4],{hand:[-.52,-.06],blade:-160}),k(.4,['atk2F',.6],{hand:[-.62,.04],blade:-176}),k(.6,['atk2F',.6],{hand:[-.64,.08],blade:-184}),k(.7333,['atk2F',.6],{hand:[-.65,.10],blade:-188,mv:[-.03,0]}),k(.7667,['atk2F',.6],{hand:[-.56,-.12],blade:-150,e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk2F',.8667],{blade:-112,wing:['atk2F',.6],e:'lin'}),k(.8667,['atk1F',.8667],{wing:['atk1F',.8667],e:'lin'}),k(.9333,['castF',.98],{wing:['castF',.98],e:'out'}),k(1.1,['castF',.98],{blade:-2,wing:['atk1F',1.2],mv:[.02,-.01]}),k(1.3,['atk1F',1.2])]},
 {set:F,v:'F',keys:[k(1.3333,['atk1F',1.45]),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk1F',meta:MC,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0],{mv:[0,-.06],plant:1})]},
 {set:SA,v:'SA',keys:[k(.2,['form1S',.45],{hand:[-.22,-.26],blade:-60}),k(.5,['form1S',.6],{hand:[-.42,-.12],blade:-150,wing:['castS',.98],mv:[-.05,-.18],plant:1,rot:{spine:2,baA:10,baC:-12}}),k(1.0,['form1S',.6],{hand:[-.48,.0],blade:-186,wing:['castS',.98],mv:[-.10,-.22],plant:1,rot:{spine:8,baA:12,baC:-14}}),k(1.5,['form1S',.6],{hand:[-.52,.04],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}}),k(1.5333,['form1S',.6],{hand:[-.52,.04],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}})]},
 {set:FR,v:'FR',keys:[k(1.5667,['atk1F',.6],{hand:[-.24,.40],blade:70,wing:['castF',.6],e:'lin'}),k(1.6333,['atk1F',.6],{hand:[-.28,.36],blade:40,wing:['castF',.6],e:'lin'})]},
 {set:FA,v:'FA',keys:[/* 첫 장면부터 윗몸을 내려앉힌다: 편 채로 바뀌면 초당 30장에서 가슴받이와 앞치마 사이가 벌어진다 */k(1.64,['atk2F',1.0],{mv:[0,-.05],plant:1,e:'lin'}),k(1.6667,['atk2F',1.0],{mv:[0,-.06],plant:1,e:'lin'}),k(1.7,['atk2F',1.0],{mv:[0,-.07],plant:1,e:'lin'}),k(1.8,['atk2F',1.0],{mv:[0,-.08],plant:1,e:'out'}),k(2.2667,['atk2F',1.2],{mv:[0,-.08],plant:1})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.4]),k(2.7,['kneelS',2.4]),k(3.0,['kneelS',3.12]),k(3.1667,['kneelS',3.4])]},
 {set:F,v:'F',keys:[k(3.2,['idleF',0],{mv:[0,-.08],plant:1}),k(3.5,['idleF',0])]}]},

/* 등모습: 상대는 오른쪽 위 가까이 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['atk1B',.2])]},
 {set:BR,v:'BR',keys:[k(.2,['atk1B',.4]),k(.4,['atk1B',.6],{hand:[.28,.52],blade:104,wing:['castB',.6]}),k(.6,['atk1B',.6],{hand:[.22,.58],blade:122,wing:['castB',.6]}),k(.7333,['atk1B',.6],{hand:[.20,.59],blade:128,wing:['castB',.6]}),k(.7667,['atk1B',.6],{hand:[.30,.54],blade:104,wing:['castB',.6],e:'in'}),k(.8,['atk1B',.6],{hand:[.40,.38],blade:78,wing:['castB',.6],e:'lin'}),k(.8667,['atk1B',.8],{legs:['atk2B',.6],hand:[.36,.02],blade:42,wing:['castB',.6],mv:[.03,-.05],e:'lin'}),k(.9667,['atk1B',.8],{legs:['atk2B',.6],hand:[.35,-.06],blade:30,wing:['atk2B',.8667],mv:[.03,-.07],e:'out'}),k(1.3,['atk1B',.8],{legs:['atk2B',.6],hand:[.35,-.08],blade:26,wing:['atk2B',.8667],mv:[.02,-.06]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk2B',1.5]),k(1.8333,['idleB',0])]}]},
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{hand:[.40,-.24]})]},
 {set:BR,v:'BR',keys:[k(.2,['atk1B',.4],{hand:[.42,-.10],blade:10,wing:['idleB',0]}),k(.4,['atk1B',.4],{hand:[.38,.22],blade:26,wing:['idleB',0]}),k(.6,['atk1B',.4],{hand:[.34,.28],blade:30,wing:['idleB',0],mv:[-.02,0]}),k(.7333,['atk1B',.4],{hand:[.33,.29],blade:31,wing:['idleB',0],mv:[-.03,0]}),k(.7667,['atk1B',.4],{hand:[.36,.24],blade:36,wing:['idleB',0],e:'in'}),k(.8667,['atk1B',.8],{legs:['atk2B',.6],hand:[.50,.02],blade:50,mv:[.05,-.03],e:'lin'}),k(1.0,['atk1B',.8],{legs:['atk2B',.6],hand:[.51,.01],blade:50,mv:[.05,-.04],e:'out'}),k(1.3,['atk1B',.8],{legs:['atk2B',.6],hand:[.46,-.04],blade:40,mv:[.03,-.04]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk1B',1.45]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{hand:[.44,-.24]})]},
 {set:BR,v:'BR',keys:[k(.2,['atk2B',.4],{off:[-.44,-.10],hand:[.50,-.10],blade:-40}),k(.4,['atk2B',.6],{off:[-.44,-.10],hand:[.60,.0],blade:-24}),k(.6,['atk2B',.6],{off:[-.44,-.10],hand:[.62,-.01],blade:-20,mv:[.01,-.01]}),k(.7333,['atk2B',.6],{off:[-.44,-.10],hand:[.63,-.01],blade:-22,mv:[.02,-.02]}),k(.7667,['atk2B',.6],{off:[-.44,-.10],hand:[.60,.08],blade:0,e:'in'}),k(.8,['atk2B',.6],{off:[-.44,-.10],hand:[.58,.20],blade:36,e:'lin'}),k(.8667,['atk1B',.8],{legs:['atk2B',.6],off:[-.44,-.10],hand:[.42,.47],blade:80,wing:['castB',.6],mv:[.06,-.02],e:'lin'}),k(.9333,['atk1B',.8],{legs:['atk2B',.6],off:[-.44,-.10],hand:[.36,.52],blade:104,wing:['castB',.6],mv:[.06,-.03],e:'out'}),k(1.1,['atk1B',.8],{legs:['atk2B',.6],off:[-.44,-.10],hand:[.36,.48],blade:110,mv:[.02,-.04]}),k(1.3,['atk1B',.8],{legs:['atk2B',.6],off:[-.44,-.10],hand:[.42,.06],blade:40,mv:[.01,-.03]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk1B',1.45]),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk1B',meta:MC,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{mv:[0,-.05],plant:1})]},
 {set:SA,v:'SA',keys:[k(.2,['form1S',.45],{hand:[-.22,-.26],blade:-60}),k(.5,['form1S',.6],{hand:[-.42,-.12],off:[.02,-.36],blade:-150,wing:['castS',.98],mv:[-.05,-.18],plant:1,rot:{spine:2,baA:10,baC:-12}}),k(1.0,['form1S',.6],{hand:[-.48,.0],off:[.0,-.36],blade:-186,wing:['castS',.98],mv:[-.10,-.22],plant:1,rot:{spine:8,baA:12,baC:-14}}),k(1.5,['form1S',.6],{hand:[-.52,.04],off:[-.02,-.36],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}}),k(1.5333,['form1S',.6],{hand:[-.52,.04],off:[-.02,-.36],blade:-194,wing:['castS',.98],mv:[-.16,-.24],plant:1,rot:{spine:12,baA:14,baB:8,baC:-16}}),k(1.5667,['form2S',1.98],{hand:[-.34,.38],blade:-240,wing:['castS',.98],mv:[-.12,.0],e:'lin'}),k(1.6333,['form2S',1.98],{hand:[.20,.46],blade:-310,wing:['castS',.98],mv:[-.06,.10],e:'lin'}),k(1.6667,['atk2S',.8667],{hand:[.54,.12],el:1,blade:-364,wing:['castS',.98],mv:[-.03,.05],e:'lin'}),k(1.7,['atk2S',.8667],{hand:[.52,-.24],el:1,blade:-410,e:'lin'}),k(1.8,['atk2S',1.0],{hand:[.51,-.36],blade:-418,e:'out'}),k(2.2667,['atk2S',1.2],{hand:[.49,-.34],blade:-418})]},
 {set:S,v:'S',keys:[k(2.3,['kneelS',1.4]),k(2.7,['kneelS',2.4]),k(3.0,['kneelS',3.12]),k(3.1667,['kneelS',3.4])]},
 {set:B,v:'B',keys:[k(3.2,['idleB',0],{mv:[0,-.05],plant:1}),k(3.5,['idleB',0])]}]},
};
