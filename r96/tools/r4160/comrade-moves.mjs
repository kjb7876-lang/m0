// 첫 동료의 악마잔영(R4173)의 네 공격: atk1 내려베기 · atk2 올려베기(올려베고 내려베기의 첫 칼) · sweep 어깨 뒤에서 가로 베기 · crush 발도. poseclip.mjs 로 짓는다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S1=[1,2,11],SR=[4,13],SA=[5,6],SP=[5,7],P=[8,9],K=[8,10],F1=[1,2,12],FR=[4,12],B=[14];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.52};
export const grip={1:['idleS',0],4:['atk1S',.78],5:['atk1S',.8667],8:['atk2S',.8667],14:['idleB',0]};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export const extras={blade:{b:'wpn',p:[.1065,-.1925,-.06],q:[.4791,-.8664,-.06],v:{S:.038,SW:.038,F:.038,SR:-.088,FR:-.088,SA:.005,SP:.01,P:-.039,K:-.005,B:0},window:.075,cap:.56,only:1,soft:{cast:.62,walk:.001,idle:.001,hit:.001,death:.001,greet:.5,form1:.001,kneel:.001},head:[1.16,1.08,1.2],tail:[.72,.52,1.02],strands:[{uv:[.0015,.002,.0679,.3665],v:[.36,1],w:[.93,1],tp:.72,len:1,a:1},{uv:[.0214,.0384,.0506,.3665],v:[.02,.4],w:[.8,.93],tp:.62,len:.74,a:.42}]}};
export default {
/* 내려베기: 두 손으로 머리 위에 곧게 치켜들었다가 내려친다. 가장 높은 예고 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk1S',.2],{hand:[.44,.30],blade:62})]},
 {set:SR,v:'SR',keys:[k(.3,['form2S',1.2],{hand:[.10,.70],off:[.00,.58],blade:98,mv:[0,-.34]}),k(.6,['form2S',1.2],{hand:[.03,.76],off:[-.04,.62],blade:112,mv:[-.05,-.32]}),k(.7333,['form2S',1.2],{hand:[.01,.77],off:[-.05,.63],blade:118,mv:[-.07,-.31]}),k(.7667,['form2S',1.2],{hand:[.12,.74],off:[.02,.62],blade:94,mv:[0,-.34],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['form2S',1.36],{hand:[.58,.48],blade:44,mv:[.05,-.12],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.62,-.08],blade:-14,e:'lin'}),k(.9667,['atk1S',.8667],{hand:[.62,-.22],blade:-37,e:'out'}),k(1.3,['atk1S',1.2],{hand:[.60,-.23],blade:-41})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 올려베기: 선 채 칼을 뒤쪽 아래로 늘어뜨렸다가 땅을 긁듯 올려 벤다. 끝은 머리 위라 그대로 내려칠 수 있다 */
atk2S:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk2S',.2],{hand:[.10,-.34],blade:-118})]},
 {set:SA,v:'SA',keys:[k(.3,['atk1S',1.2],{hand:[-.06,-.32],off:[.26,.00],blade:-140,mv:[-.10,.22]}),k(.6,['atk1S',1.2],{hand:[-.22,-.30],off:[.34,.05],blade:-148,mv:[-.22,.24],rot:{chest:6}}),k(.7333,['atk1S',1.2],{hand:[-.26,-.29],off:[.35,.06],blade:-152,mv:[-.25,.25],rot:{chest:8}}),k(.7667,['atk1S',1.2],{hand:[.02,-.36],off:[.33,.03],blade:-122,mv:[-.04,.18],e:'in'}),k(.8,['atk1S',.8667],{hand:[.46,-.30],blade:-62,mv:[-.10,.12],e:'lin'}),k(.8667,['form2S',1.36],{hand:[.64,.22],blade:22,mv:[.05,-.12],e:'lin'}),k(.9333,['form2S',1.36],{hand:[.50,.60],blade:72,mv:[.05,-.06],e:'out'}),k(1.0667,['form2S',1.36],{hand:[.40,.66],blade:86,mv:[.04,-.06]}),k(1.3,['atk1S',1.2],{hand:[.52,-.05],blade:-20,mv:[0,.08]})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 가로 베기: 두 손을 뒤쪽 어깨로 당겨 칼을 등 뒤로 길게 눕혔다가 앞을 넓게 훑는다. 가장 넓은 예고 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2667,['atk1S',.2],{hand:[.20,.14],blade:-240})]},
 {set:SR,v:'SR',keys:[k(.3,['atk1S',.5],{hand:[-.28,.44],off:[-.15,.37],blade:-206,mv:[.30,0]}),k(.6,['atk1S',.5],{hand:[-.46,.36],off:[-.32,.34],blade:-188,mv:[.24,-.02]}),k(.7333,['atk1S',.5],{hand:[-.49,.35],off:[-.35,.34],blade:-184,mv:[.22,-.03]}),k(.7667,['atk1S',.5],{hand:[-.38,.18],off:[-.27,.26],blade:-150,mv:[.28,-.03],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8667],{hand:[.22,-.22],blade:-88,mv:[-.10,.06],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.66,-.02],blade:-6,mv:[-.04,.08],e:'lin'}),k(.9333,['form2S',1.36],{hand:[.62,.30],blade:40,mv:[.06,-.14],e:'out'}),k(1.1,['form2S',1.36],{hand:[.54,.40],blade:62,mv:[.05,-.12]}),k(1.3,['atk1S',1.2],{hand:[.54,-.10],blade:-24,mv:[0,.04]})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 발도: 깊이 앉아 칼을 허리 뒤에 감추고 숨을 죽였다가 한 번에 가로로 벤다. 벤 자세로 굳었다가 칼을 짚고 무릎을 꿇는다 */
crushS:{like:'atk1S',meta:MC,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2,['atk2S',.2],{hand:[.06,-.30],blade:-130})]},
 {set:P,v:'P',keys:[k(.2333,['atk2S',.5],{hand:[-.04,-.20],blade:-150}),k(.5,['atk2S',.5],{hand:[-.20,-.16],blade:-172,mv:[-.04,-.05],plant:1}),k(1.0,['atk2S',.5],{hand:[-.22,-.15],blade:-175,mv:[-.05,-.05],plant:1}),k(1.3,['atk2S',.5],{hand:[-.28,-.13],blade:-181,mv:[-.10,-.12],rot:{chest:-4},plant:1}),k(1.5333,['atk2S',.5],{hand:[-.29,-.13],blade:-182,mv:[-.11,-.13],rot:{chest:-4},plant:1}),k(1.6,['atk2S',.78],{hand:[-.10,-.22],blade:-150,mv:[-.03,-.03],e:'in'}),k(1.6333,['atk2S',.78],{hand:[.26,-.18],blade:-88,e:'lin'}),k(1.7,['atk2S',.8667],{hand:[.62,.02],blade:-6,e:'lin'}),k(1.8,['atk2S',.8667],{hand:[.58,.14],blade:16,e:'out'}),k(2.2667,['atk2S',1.2],{hand:[.55,.14],blade:12})]},
 {set:K,v:'K',keys:[k(2.3,['kneelS',1.5],{mv:[.04,.10]}),k(2.5,['kneelS',1.5]),k(2.75,['kneelS',1.5],{mv:[0,-.02],rot:{chest:-3}}),k(3.0,['kneelS',1.5],{mv:[0,.04]})]},
 {set:S1,v:'S',keys:[k(3.0333,['atk2S',.2],{hand:[.24,-.24],blade:-80}),k(3.4,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['idleF',0],{hand:[.44,.26],blade:58})]},
 {set:FR,v:'FR',keys:[k(.3,['atk1F',.5],{hand:[.10,.68],off:[.0,.56],blade:94}),k(.6,['atk1F',.5],{hand:[.02,.75],off:[-.06,.61],blade:108,mv:[-.02,.03]}),k(.7333,['atk1F',.5],{hand:[.0,.76],off:[-.07,.62],blade:114,mv:[-.03,.04]}),k(.7667,['atk1F',.5],{hand:[.12,.73],off:[.02,.60],blade:92,e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1F',.8],{hand:[.52,.44],blade:36,mv:[.05,-.12],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.42,-.10],blade:-42,e:'lin'}),k(.9667,['atk1F',1.2],{hand:[.28,-.22],blade:-70,mv:[0,-.03],e:'out'}),k(1.3,['atk1F',1.2],{hand:[.26,-.22],blade:-72})]},
 {set:F1,v:'F',keys:[k(1.3333,['idleF',0],{hand:[.30,-.20],mv:[0,-.05]}),k(1.8333,['idleF',0])]}]},
atk2F:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['idleF',0],{hand:[.10,-.36],blade:-112,mv:[0,-.05]})]},
 {set:SA,v:'SA',keys:[k(.3,['atk1S',1.2],{hand:[-.06,-.32],off:[.26,.00],blade:-140,mv:[-.10,.22]}),k(.6,['atk1S',1.2],{hand:[-.22,-.30],off:[.34,.05],blade:-150,mv:[-.20,.24],rot:{chest:5}}),k(.7333,['atk1S',1.2],{hand:[-.26,-.29],off:[.35,.06],blade:-154,mv:[-.22,.24],rot:{chest:7}}),k(.7667,['atk1S',1.2],{hand:[-.04,-.36],off:[.33,.03],blade:-130,mv:[-.04,.18],e:'in'}),k(.8,['atk1F',.8667],{hand:[.26,-.28],blade:-84,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.52,.02],blade:-22,mv:[0,.05],e:'lin'}),k(.9333,['atk1F',.8],{hand:[.50,.56],blade:58,mv:[.04,-.10],e:'out'}),k(1.0667,['atk1F',.8],{hand:[.40,.66],blade:82,mv:[.03,-.08]}),k(1.3,['atk1F',1.2],{hand:[.36,-.05],blade:-40,mv:[0,.06]})]},
 {set:F1,v:'F',keys:[k(1.3333,['idleF',0],{hand:[.30,-.20],mv:[0,-.05]}),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['idleF',0],{hand:[.16,.14],blade:-236})]},
 {set:FR,v:'FR',keys:[k(.3,['atk1F',.5],{hand:[-.24,.42],off:[-.12,.36],blade:-206,mv:[0,-.03]}),k(.6,['atk1F',.5],{hand:[-.42,.36],off:[-.28,.35],blade:-188,mv:[-.04,-.05],rot:{chest:4}}),k(.7333,['atk1F',.5],{hand:[-.45,.35],off:[-.31,.35],blade:-184,mv:[-.05,-.06],rot:{chest:5}}),k(.7667,['atk1F',.5],{hand:[-.36,.16],off:[-.24,.24],blade:-155,mv:[-.02,-.05],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1F',.8667],{hand:[-.02,-.22],blade:-108,e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.44,-.14],blade:-38,e:'lin'}),k(.9333,['atk1F',.8667],{hand:[.60,.12],blade:10,mv:[0,.04],e:'out'}),k(1.1,['atk1F',.8667],{hand:[.58,.20],blade:24,mv:[0,.04]}),k(1.3,['atk1F',1.2],{hand:[.42,-.10],blade:-36})]},
 {set:F1,v:'F',keys:[k(1.3333,['idleF',0],{hand:[.30,-.20],mv:[0,-.05]}),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk1F',meta:MC,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2,['idleF',0],{hand:[.04,-.32],blade:-130,mv:[0,-.08]})]},
 {set:P,v:'P',keys:[k(.2333,['atk2F',.6],{hand:[-.06,-.20],blade:-152}),k(.5,['atk2F',.6],{hand:[-.22,-.14],blade:-174,mv:[-.03,-.05],plant:1}),k(1.0,['atk2F',.6],{hand:[-.24,-.13],blade:-176,mv:[-.03,-.05],plant:1}),k(1.3,['atk2F',.6],{hand:[-.29,-.11],blade:-182,mv:[-.05,-.12],plant:1}),k(1.5333,['atk2F',.6],{hand:[-.30,-.11],blade:-183,mv:[-.05,-.13],plant:1}),k(1.6,['atk2F',.6],{hand:[-.16,-.20],blade:-156,mv:[-.02,-.03],e:'in'}),k(1.6333,['atk2F',.6],{hand:[.12,-.22],blade:-104,e:'lin'}),k(1.7,['atk2F',.8667],{hand:[.52,-.10],blade:-32,e:'lin'}),k(1.8,['atk2F',.8667],{hand:[.60,.06],blade:4,e:'out'}),k(2.2667,['atk2F',1.2],{hand:[.56,.08],blade:2})]},
 {set:K,v:'K',keys:[k(2.3,['kneelS',1.5],{mv:[.04,.10]}),k(2.5,['kneelS',1.5]),k(2.75,['kneelS',1.5],{mv:[0,-.02],rot:{chest:-3}}),k(3.0,['kneelS',1.5],{mv:[0,.04]})]},
 {set:F1,v:'F',keys:[k(3.0333,['idleF',0],{hand:[.26,-.24],blade:-76,mv:[0,-.08]}),k(3.4,['idleF',0])]}]},

/* 뒷모습: 그림이 하나뿐이다. 상대는 오른쪽 위 */
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['atk1B',.5],{hand:[.20,.62],off:[.22,.40],blade:100}),k(.6,['atk1B',.78],{hand:[.12,.76],off:[.20,.44],blade:122}),k(.7333,['atk1B',.78],{hand:[.10,.78],off:[.19,.45],blade:128}),k(.7667,['atk1B',.78],{hand:[.22,.76],off:[.21,.44],blade:106,e:'in'}),k(.8,['atk1B',.78],{hand:[.50,.50],off:[.23,.36],blade:66,mv:[.04,-.10],e:'lin'}),k(.8667,['atk1B',.8667],{hand:[.60,.10],off:[.24,.26],blade:16,e:'lin'}),k(.9667,['atk1B',1],{hand:[.54,-.08],blade:-10,e:'out'}),k(1.3,['atk1B',1],{hand:[.50,-.12],blade:-18}),k(1.8333,['idleB',0])]}]},
atk2B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['idleB',0],{hand:[.46,-.32],off:[-.16,-.24],blade:-62}),k(.6,['idleB',0],{hand:[.50,-.26],off:[-.12,-.24],blade:-58,mv:[-.04,-.10],plant:1}),k(.7333,['idleB',0],{hand:[.49,-.27],off:[-.12,-.24],blade:-61,mv:[-.05,-.13],plant:1}),k(.7667,['idleB',0],{hand:[.50,-.26],off:[-.12,-.24],blade:-54,mv:[0,-.06],e:'in'}),k(.8,['atk1B',.8667],{hand:[.58,-.14],off:[-.08,-.26],blade:-34,mv:[-.02,.09],e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.64,.26],blade:34,e:'lin'}),k(.9333,['atk1B',.78],{hand:[.50,.58],off:[.02,-.10],blade:74,mv:[.02,-.10],e:'out'}),k(1.0667,['atk1B',.78],{hand:[.40,.66],off:[.12,.10],blade:88,mv:[.01,-.08]}),k(1.3,['atk1B',1],{hand:[.52,.0],blade:0,mv:[0,.08]}),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.3,['atk1B',.5],{hand:[-.04,.56],off:[.14,.36],blade:150}),k(.6,['atk1B',.5],{hand:[-.22,.52],off:[.10,.38],blade:166,rot:{chest:4}}),k(.7333,['atk1B',.5],{hand:[-.25,.51],off:[.08,.38],blade:169,rot:{chest:5}}),k(.7667,['atk1B',.5],{hand:[-.04,.52],off:[.14,.36],blade:142,e:'in'}),k(.8,['atk1B',.8667],{hand:[.34,.36],off:[.18,.30],blade:92,mv:[-.02,.14],e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.66,.18],off:[.20,.22],blade:34,e:'lin'}),k(.9333,['atk2B',.8667],{hand:[.66,.0],off:[.20,.18],blade:4,e:'out'}),k(1.1,['atk2B',1],{hand:[.62,-.06],blade:-8}),k(1.3,['atk1B',1],{hand:[.52,-.12],blade:-24}),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk1B',meta:MC,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.25,['idleB',0],{hand:[-.06,-.26],off:[.20,-.14],blade:206,mv:[0,-.24],plant:1}),k(.5,['atk1B',.5],{hand:[-.22,-.24],off:[.20,-.14],blade:200,mv:[-.02,-.40],plant:1}),k(1.0,['atk1B',.5],{hand:[-.26,-.24],off:[.20,-.14],blade:197,mv:[-.04,-.44],plant:1}),k(1.5333,['atk1B',.5],{hand:[-.29,-.23],off:[.20,-.14],blade:196,mv:[-.05,-.50],plant:1}),k(1.6,['atk1B',.5],{hand:[-.08,-.08],blade:154,mv:[0,-.36],plant:1,e:'in'}),k(1.6333,['atk1B',.8667],{hand:[.26,.08],blade:104,mv:[.02,-.28],plant:1,e:'lin'}),k(1.7,['atk2B',.8667],{hand:[.66,.14],blade:30,mv:[0,-.14],plant:1,e:'lin'}),k(1.8,['atk2B',.8667],{hand:[.66,-.02],blade:4,mv:[0,-.16],plant:1,e:'out'}),k(2.2667,['atk2B',1],{hand:[.62,-.04],blade:2,mv:[0,-.16],plant:1}),k(2.5,['atk1B',1],{hand:[.44,-.30],blade:-74,mv:[0,-.30],plant:1}),k(3.0,['atk1B',1],{hand:[.44,-.28],blade:-76,mv:[0,-.26],plant:1}),k(3.4,['idleB',0])]}]},
};
