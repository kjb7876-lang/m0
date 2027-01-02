// 초천사의 웃는 가면(R4422)의 네 공격: atk2 칼을 머리 위로 세우고 날개를 곧추세웠다 내리꽂기 · atk1 날개를 뒤로 접고 겨눴다 날아 찌르기(두 번 치기의 첫 칼) · sweep 칼을 등 뒤로 감았다 크게 베기 · crush 여섯 날개로 몸을 감싸고 웅크렸다 펼치며 솟구쳐 내리꽂기
//  발 없이 떠다니므로 몸은 mv 로 날린다. 팔이 짧아(어깨에서 .4) 공격은 몸과 날개가 끌고 간다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1],SA=[2],F=[3],FA=[4],W=[5],B=[6],BA=[7],K=[8,11];
const M={snap:.74,hit:.86},WRAP=[[0,1],[.265,1],[.267,.001],[1.565,.001],[1.567,1],[3.5,1]],MC={...M,hit:1.7,snap:1.62,grow:{cape0:WRAP,stR0:WRAP}}/* 감싼 그림에는 망토와 띠가 없다 */;
export const rig={R:['armR','handR','wpn'],L:['armL','handL','ce20']},wings=/^(u[NF]|d[NF]|uH)/,nat={};
export const extras={blade:{b:'wpn',p:[.17,.44,.11],q:[.38,.97,.11],window:.085,cap:.60,only:1,since:1,soft:{cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.06,1.0,.84],tail:[.84,.67,.38],strands:[{uv:[.6836,.3380,.7031,.3495],v:[.42,1],w:[.94,1],tp:.72,len:1,a:.95},{uv:[.6836,.3380,.7031,.3495],v:[.12,.42],w:[.84,.94],tp:.62,len:.62,a:.4}]}};
const UP=['uNb','uFb','uNc','uFc'],ALL=[...UP,'dNb','dFb'];
export const shed={sweep:[[.84,6,['uNb','uFb','dNb'],1,1,[0,1]]],crush:[[1.57,12,ALL,0,1.5,[0,1]],[1.71,8,UP,1,1.1,[0,1]],[2.16,5,UP,0,.7,[2]]]}/* 날개를 펼 때 흰 깃, 가면이 깨질 때 검은 깃 */;
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export default {
/* 내리꽂기: 칼을 머리 위로 똑바로 세우고 날개 여섯을 곧추세운다. 가장 높은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk2S',.42]),k(.4,['atk2S',.6],{hand:[.46,.60],blade:80,mv:[-.03,.06],rot:{hips:5}}),k(.6,['atk2S',.6],{hand:[.44,.64],blade:88,mv:[-.06,.12],rot:{hips:10}}),k(.7333,['atk2S',.6],{hand:[.43,.65],blade:91,mv:[-.08,.15],rot:{hips:12}}),k(.7667,['atk2S',.6],{hand:[.48,.60],blade:78,mv:[-.02,.16],rot:{hips:4},e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk2S',.8],{hand:[.58,.44],blade:44,mv:[.04,.14],rot:{hips:-4},e:'lin'}),k(.8333,['atk2S',.84],{hand:[.62,.18],blade:-14,mv:[.10,.02],rot:{hips:-12},e:'lin'}),k(.8667,['atk2S',.8667],{blade:-60,mv:[.12,-.10],rot:{hips:-18},e:'lin'}),k(.9667,['atk2S',.95],{blade:-66,mv:[.12,-.15],rot:{hips:-20},e:'out'}),k(1.3,['atk2S',1.2],{blade:-62,mv:[.06,-.10],rot:{hips:-10}})]},
 {set:S,v:'S',keys:[k(1.3333,['atk2S',1.5]),k(1.8333,[I,0])]}]},
/* 찌르기: 칼을 옆구리에 붙여 수평으로 겨누고 날개를 뒤로 모아 접었다가 온몸으로 날아 찌른다 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk1S',.3],{off:[-.34,.24],hand:[.34,.10],blade:26}),k(.4,['atk1S',.5],{off:[-.40,.40],hand:[.16,.06],blade:8,mv:[-.10,.0],wing:['atk1S',.6]}),k(.6,['atk1S',.6],{off:[-.42,.43],hand:[.10,.05],blade:3,mv:[-.18,-.03],rot:{hips:12},wing:['atk1S',.7]}),k(.7333,['atk1S',.6],{off:[-.42,.44],hand:[.08,.05],blade:2,mv:[-.21,-.04],rot:{hips:14},wing:['atk1S',.7]}),k(.7667,['atk1S',.7],{off:[-.42,.40],hand:[.22,.08],blade:1,mv:[-.10,-.03],rot:{hips:2},wing:['atk1S',.7],e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8],{off:[-.46,.26],hand:[.50,.20],blade:0,mv:[.04,-.02],rot:{hips:-10},e:'lin'}),k(.8667,['atk1S',.8],{off:[-.50,.12],hand:[.64,.20],blade:-6,mv:[.24,-.03],rot:{hips:-24},e:'lin'}),k(1.0,['atk1S',.8],{off:[-.50,.08],hand:[.64,.18],blade:-8,mv:[.27,-.04],rot:{hips:-25},e:'out'}),k(1.3,['atk1S',1.1],{hand:[.56,.10],blade:-20,mv:[.12,-.03],rot:{hips:-10}})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.4]),k(1.8333,[I,0])]}]},
/* 크게 베기: 칼을 몸 앞으로 돌려 등 뒤까지 감고 날개를 가로로 활짝 편 뒤, 바닥을 스쳐 위로 넓게 벤다. 가장 넓은 예고 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.1333,[I,0],{hand:[.50,.34],blade:100,mv:[-.02,.02]}),k(.2,[I,0],{hand:[.42,.44],blade:128,mv:[-.04,.02]})]},
 {set:SA,v:'SA',keys:[k(.2333,['atk1S',1.2],{hand:[.36,.46],blade:140,mv:[-.10,.02],rot:{hips:8}}),k(.4,['atk1S',1.1],{hand:[.10,.20],blade:184,mv:[-.18,-.01],rot:{hips:4},wing:['atk1S',.8667]}),k(.6,['atk1S',1.1],{hand:[.04,.15],blade:196,mv:[-.24,-.06],rot:{hips:0},wing:['atk1S',.8667]}),k(.7333,['atk1S',1.1],{hand:[.03,.14],blade:200,mv:[-.26,-.07],rot:{hips:-1},wing:['atk1S',.8667]}),k(.7667,['atk1S',1.0],{hand:[.08,.02],blade:230,mv:[-.12,-.08],rot:{hips:-5},e:'in'}),k(.8,['atk1S',.8],{hand:[.24,-.10],blade:268,mv:[.02,-.08],rot:{hips:-8},e:'lin'}),k(.8333,['atk1S',.8],{hand:[.50,-.02],blade:318,mv:[.10,-.06],e:'lin'}),k(.8667,['atk1S',.8],{hand:[.64,.20],blade:358,mv:[.16,-.03],rot:{hips:-2},e:'lin'}),k(.9333,['atk1S',.8],{hand:[.58,.46],blade:402,mv:[.18,.02],rot:{hips:8},e:'out'}),k(1.1,['atk1S',.95],{hand:[.50,.56],blade:420,mv:[.16,.02],rot:{hips:11}}),k(1.3,['atk1S',1.2],{hand:[.56,.30],blade:404,mv:[.08,-.02]})]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.4],{blade:400}),k(1.8333,[I,0],{blade:422})]}]},
/* 감쌌다 덮치기: 여섯 날개로 몸을 감싸 고치처럼 웅크린다. 떨림이 멎으면 날개를 활짝 펴며 솟구쳐 거꾸로 내리꽂고, 웃음이 깨진 가면으로 무릎 꿇는다. 가장 작고 둥근 예고 */
crushS:{like:'castS',meta:MC,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['castS',.25])]},
 {set:W,v:'FW',keys:[k(.2667,['castS',.32],{mv:[0,-.12]}),k(.5,['castS',.6],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.26],e:'out'}),k(1.0,['castS',.7],{hand:[.05,.16],off:[-.07,.13],mv:[-.02,-.30]}),k(1.5,['castS',.7],{hand:[.05,.16],off:[-.07,.13],mv:[-.04,-.33]}),k(1.5333,['castS',.85],{mv:[-.02,-.10],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(1.5667,['castS',.98],{hand:[.42,.60],blade:92,mv:[.0,.20],e:'lin'}),k(1.6,['castS',1.05],{hand:[.34,.66],blade:98,mv:[.0,.46],e:'lin'})]},
 {set:SA,v:'SA',keys:[k(1.6333,['atk2S',.8],{hand:[.56,.46],blade:50,mv:[.04,.46],e:'lin'}),k(1.6667,['atk2S',.84],{hand:[.62,.16],blade:-16,mv:[.10,.18],e:'lin'}),k(1.7,['atk2S',.8667],{blade:-62,mv:[.13,-.16],rot:{hips:-22},e:'lin'}),k(1.8,['atk2S',.95],{blade:-68,mv:[.13,-.22],rot:{hips:-24},e:'out'}),k(2.1,['atk2S',1.1],{blade:-66,mv:[.10,-.20],rot:{hips:-18}})]},
 {set:K,v:'K',keys:[k(2.1333,['kneelS',.7]),k(2.4,['kneelS',1.3]),k(2.9,['kneelS',2.6])]},
 {set:S,v:'S',keys:[k(2.9333,[I,0],{mv:[0,-.20],rot:{chest:-8}}),k(3.5,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['atk2F',.27])]},
 {set:FA,v:'FA',keys:[k(.2667,['atk2F',.4]),k(.4,['atk2F',.6],{mv:[0,.04]}),k(.6,['atk2F',.7],{hand:[.44,.66],blade:100,mv:[0,.10]}),k(.7333,['atk2F',.7],{hand:[.42,.68],blade:104,mv:[0,.12]}),k(.7667,['atk2F',.7],{hand:[.44,.60],blade:92,mv:[0,.14],e:'in'})]},
 {set:F,v:'F',keys:[k(.8,['atk2F',.8],{hand:[.58,.30],blade:20,mv:[0,.10],e:'lin'}),k(.8333,['atk2F',.84],{hand:[.44,.0],blade:-50,mv:[-.04,-.02],e:'lin'}),k(.8667,['atk2F',.8667],{hand:[.26,-.10],blade:-88,mv:[-.10,-.16],e:'lin'}),k(.9667,['atk2F',.95],{hand:[.24,-.11],blade:-92,mv:[-.12,-.20],e:'out'}),k(1.3,['atk2F',1.2],{mv:[-.06,-.10]}),k(1.8333,['idleF',0])]}]},
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['idleF',0],{hand:[.58,.22],blade:20})]},
 {set:FA,v:'FA',keys:[k(.2667,['atk1F',.4],{hand:[.59,.25],blade:12,wing:['atk1F',.8667]}),k(.4,['atk1F',.6],{wing:['atk1F',.8667],hand:[.60,.36],blade:-12,mv:[.02,.02]}),k(.6,['atk1F',.6],{wing:['atk1F',.8667],hand:[.60,.42],blade:-30,mv:[.04,.04],rot:{chest:-4}}),k(.7333,['atk1F',.6],{wing:['atk1F',.8667],hand:[.60,.43],blade:-33,mv:[.05,.05],rot:{chest:-5}}),k(.7667,['atk1F',.6],{wing:['atk1F',.8667],hand:[.56,.32],blade:-46,mv:[.02,.02],e:'in'})]},
 {set:F,v:'F',keys:[k(.8,['atk1F',.8],{hand:[.46,.12],blade:-66,mv:[-.04,-.04],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.30,-.06],blade:-84,mv:[-.14,-.18],e:'lin'}),k(1.0,['atk1F',.95],{hand:[.29,-.07],blade:-86,mv:[-.15,-.20],e:'out'}),k(1.3,['atk1F',1.2],{mv:[-.06,-.08]}),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['atk1F',.25],{hand:[.60,.20],blade:30})]},
 {set:FA,v:'FA',keys:[k(.2667,['atk1F',.4],{hand:[.62,.26],blade:20}),k(.4,['atk1F',.6],{hand:[.66,.24],blade:4,mv:[.03,.0]}),k(.6,['atk1F',.6],{off:[-.30,-.11],hand:[.66,.18],blade:-8,mv:[.05,-.02],rot:{chest:-4}}),k(.7333,['atk1F',.6],{off:[-.30,-.12],hand:[.66,.16],blade:-12,mv:[.06,-.03],rot:{chest:-5}}),k(.7667,['atk1F',.6],{off:[-.30,-.08],hand:[.62,.06],blade:-32,mv:[.03,-.05],e:'in'})]},
 {set:F,v:'F',keys:[k(.8,['atk1F',.8667],{off:[-.28,.02],hand:[.40,-.10],blade:-68,mv:[.03,.02],e:'lin'}),k(.8333,['atk1F',.8667],{off:[-.26,.08],hand:[.14,-.10],blade:-112,mv:[.02,.05],e:'lin'}),k(.8667,['atk1F',.8667],{off:[-.24,.12],hand:[-.06,.02],blade:-150,mv:[.01,.07],e:'lin'}),k(.9333,['atk1F',.9],{off:[-.24,.12],hand:[-.10,.12],blade:-176,mv:[.0,.03],rot:{chest:4},e:'out'}),k(1.1,['atk1F',1.0],{off:[-.24,.10],hand:[-.10,.15],blade:-186,mv:[.0,.03],rot:{chest:4}}),k(1.3,['atk1F',1.2],{hand:[.20,.0],blade:-110}),k(1.8333,['idleF',0])]}]},
crushF:{like:'castF',meta:MC,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['castF',.25])]},
 {set:W,v:'FW',keys:[k(.2667,['castF',.32],{mv:[0,-.12]}),k(.5,['castF',.6],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.26],e:'out'}),k(1.0,['castF',.7],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.30]}),k(1.5,['castF',.7],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.33]}),k(1.5333,['castF',.85],{mv:[0,-.10],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(1.5667,['castF',.98],{hand:[.44,.60],blade:92,mv:[.0,.20],e:'lin'}),k(1.6333,['atk2F',.7],{hand:[.44,.64],blade:96,mv:[.0,.50],e:'lin'})]},
 {set:F,v:'F',keys:[k(1.6667,['atk2F',.84],{off:[-.07,.15],hand:[.64,.20],blade:-24,mv:[-.04,.16],e:'lin'}),k(1.7,['atk2F',.8667],{off:[-.07,.13],hand:[.38,-.12],blade:-88,mv:[-.06,-.26],e:'lin'}),k(1.8,['atk2F',.95],{off:[-.08,.11],hand:[.30,-.18],blade:-92,mv:[-.08,-.30],e:'out'}),k(2.1,['atk2F',1.1],{off:[-.09,.08],hand:[.28,-.18],blade:-90,mv:[-.07,-.28]})]},
 {set:K,v:'K',keys:[k(2.1333,['kneelS',.7]),k(2.4,['kneelS',1.3]),k(2.9,['kneelS',2.6])]},
 {set:F,v:'F',keys:[k(2.9333,['idleF',0],{mv:[0,-.20]}),k(3.5,['idleF',0])]}]},

/* 등모습: 상대는 오른쪽 위 가까이 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['atk2B',.27])]},
 {set:BA,v:'BA',keys:[k(.2667,['atk2B',.4]),k(.4,['atk2B',.6],{mv:[-.02,.05]}),k(.6,['atk2B',.7],{hand:[.34,.62],blade:104,mv:[-.04,.10]}),k(.7333,['atk2B',.7],{hand:[.33,.63],blade:108,mv:[-.05,.12]}),k(.7667,['atk2B',.7],{hand:[.42,.60],blade:92,mv:[.0,.12],e:'in'}),k(.8,['atk2B',.8],{hand:[.58,.48],blade:62,mv:[.04,.10],e:'lin'}),k(.8333,['atk2B',.84],{hand:[.62,.36],blade:28,mv:[.06,.04],e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.62,.26],blade:6,mv:[.08,-.02],e:'lin'}),k(.9667,['atk2B',.95],{hand:[.60,.20],blade:-4,mv:[.08,-.05],e:'out'}),k(1.3,['atk2B',1.2],{hand:[.58,.14],blade:-10,mv:[.04,-.04]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk2B',1.5]),k(1.8333,['idleB',0])]}]},
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['idleB',0],{hand:[.50,.02],blade:52}),k(.4,['idleB',0],{off:[-.38,.30],hand:[.26,-.02],blade:46,mv:[-.10,-.08]}),k(.6,['idleB',0],{off:[-.42,.38],hand:[.14,.02],blade:44,mv:[-.17,-.14],rot:{chest:-4}}),k(.7333,['idleB',0],{off:[-.42,.39],hand:[.12,.03],blade:44,mv:[-.19,-.16],rot:{chest:-5}}),k(.7667,['idleB',0],{off:[-.44,.32],hand:[.32,.10],blade:44,mv:[-.08,-.06],e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk1B',.8],{hand:[.54,.26],blade:42,mv:[.02,.02],e:'lin'}),k(.8667,['atk1B',.8667],{hand:[.60,.44],blade:42,mv:[.12,.10],e:'lin'}),k(1.0,['atk1B',.95],{hand:[.60,.44],blade:42,mv:[.13,.11],e:'out'}),k(1.3,['atk1B',1.2],{hand:[.58,.30],blade:38,mv:[.06,.04]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk1B',1.4]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['atk1B',.27],{hand:[.58,.06],blade:20})]},
 {set:BA,v:'BA',keys:[k(.2667,['atk1B',.4],{hand:[.60,.10],blade:4,wing:['atk1B',.8667]}),k(.4,['atk1B',.6],{hand:[.60,.04],blade:-22,mv:[.0,-.02],wing:['atk1B',.8667]}),k(.6,['atk1B',.6],{hand:[.58,.0],blade:-38,mv:[-.02,-.05],rot:{chest:-4},wing:['atk1B',.8667]}),k(.7333,['atk1B',.6],{hand:[.58,-.01],blade:-42,mv:[-.03,-.06],rot:{chest:-5},wing:['atk1B',.8667]}),k(.7667,['atk1B',.7],{hand:[.61,.08],blade:-22,mv:[.0,-.04],wing:['atk1B',.8667],e:'in'}),k(.8,['atk1B',.8667],{hand:[.64,.26],blade:12,mv:[.03,.0],e:'lin'}),k(.8333,['atk1B',.8667],{hand:[.60,.44],blade:48,mv:[.05,.04],e:'lin'}),k(.8667,['atk1B',.8667],{hand:[.46,.60],blade:84,mv:[.05,.06],e:'lin'}),k(.9333,['atk1B',.9],{hand:[.26,.66],blade:122,mv:[.03,.02],rot:{chest:-4,head:-5},e:'out'}),k(1.1,['atk1B',1.0],{hand:[.22,.60],blade:134,mv:[.02,-.08],rot:{chest:-6,head:-8}}),k(1.3,['atk1B',1.2],{hand:[.46,.40],blade:90,mv:[.02,-.10],rot:{chest:-4,head:-6}})]},
 {set:B,v:'B',keys:[k(1.3333,['atk1B',1.4]),k(1.8333,['idleB',0])]}]},
crushB:{like:'castB',meta:MC,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['castB',.25])]},
 {set:W,v:'FW',keys:[k(.2667,['castF',.32],{mv:[0,-.12]}),k(.5,['castF',.6],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.26],e:'out'}),k(1.0,['castF',.7],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.30]}),k(1.5,['castF',.7],{hand:[.05,.16],off:[-.07,.13],mv:[0,-.33]}),k(1.5333,['castF',.85],{mv:[0,-.10],e:'lin'})]},
 {set:BA,v:'BA',keys:[k(1.5667,['castB',.98],{hand:[.42,.60],blade:92,mv:[.0,.20],e:'lin'}),k(1.6,['atk2B',.7],{hand:[.36,.62],blade:102,mv:[.0,.44],e:'lin'}),k(1.6333,['atk2B',.8],{hand:[.52,.52],blade:72,mv:[.03,.44],e:'lin'}),k(1.6667,['atk2B',.84],{hand:[.62,.36],blade:32,mv:[.06,.20],e:'lin'}),k(1.7,['atk2B',.8667],{hand:[.62,.24],blade:4,mv:[.09,-.06],e:'lin'}),k(1.8,['atk2B',.95],{hand:[.60,.18],blade:-6,mv:[.09,-.12],e:'out'}),k(2.1,['atk2B',1.1],{hand:[.58,.14],blade:-10,mv:[.07,-.12]})]},
 {set:K,v:'K',keys:[k(2.1333,['kneelS',.7]),k(2.4,['kneelS',1.3]),k(2.9,['kneelS',2.6])]},
 {set:B,v:'B',keys:[k(2.9333,['idleB',0],{mv:[0,-.20]}),k(3.5,['idleB',0])]}]},
};
