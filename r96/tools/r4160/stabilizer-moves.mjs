// 백의 안정화 감독(R4178)의 네 공격: atk2 주사기 내려꽂기 · atk1 찌르기(두 번 치기의 첫 번) · sweep 크게 휘두르기 · crush 웅크렸다 온몸으로 꿰뚫기. syringe.mjs 로 주사기를 뗀 모델에 poseclip.mjs 로 짓는다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1],SW=[11],SA=[3],F=[5],FW=[15],B=[8],BW=[10];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.52};
export const nat={11:-57,15:-57,10:153};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export const extras={blade:{b:'wpn',solo:1,p:[.300,-.462,.19],q:[.697,-1.073,.19],window:.075,cap:.56,only:1,soft:{atk1:.001,crush:.001,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.18,1.10,1.0],tail:[.98,.72,.42],strands:[{uv:[.9400,.7380,.9560,.7860],v:[.30,1],w:[.92,1],tp:.72,len:1,a:1},{uv:[.9420,.7400,.9540,.7800],v:[.0,.34],w:[.80,.93],tp:.62,len:.74,a:.40}]}};
export default {
/* 내려꽂기: 주사기를 머리 뒤로 넘겼다가 바늘이 바닥에 박히도록 내려친다. 가장 높은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.1,['atk2S',.2],{rot:{thR:14,shR:-32}}),k(.2,['atk2S',.4])]},
 {set:SW,v:'S',keys:[k(.2333,['atk2S',.4],{hand:[-.30,.55],blade:60}),k(.3333,['atk2S',.6],{hand:[-.24,.80],blade:108}),k(.6,['atk2S',.72],{hand:[-.30,.86],blade:140}),k(.7333,['atk2S',.72],{hand:[-.32,.86],blade:146}),k(.7667,['atk2S',.72],{hand:[-.10,.90],blade:112,e:'in'}),k(.8,['atk2S',.8],{hand:[.20,.72],sh:[.10,.02],blade:60,mv:[-.08,.02],plant:1,e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.53,.10],sh:[.20,-.04],blade:-28,mv:[-.15,.03],plant:1,e:'lin'}),k(.9667,['atk2S',.95],{hand:[.43,.0],sh:[.20,-.06],blade:-43,mv:[-.14,.01],plant:1,e:'out'}),k(1.3,['atk2S',1.2],{hand:[.42,-.02],sh:[.20,-.06],blade:-45,mv:[-.13,.01],plant:1}),k(1.4,['atk2S',1.37],{hand:[.12,-.10],sh:[.10,-.03],blade:-56,mv:[-.07,-.01],plant:1,rot:{thR:16,shR:-40}}),k(1.5,[I,0],{hand:[-.16,-.16],el:1,blade:-66})]},
 {set:S,v:'S',keys:[k(1.5333,[I,0]),k(1.9333,[I,0])]}]},
/* 찌르기: 옆구리로 당겼다가 두 손으로 곧게 찌른다 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,['atk1S',.2])]},
 {set:SW,v:'S',keys:[k(.2333,['atk1S',.2],{hand:[-.44,-.16],off:[.20,-.12],blade:-20}),k(.6,['atk1S',.25],{hand:[-.56,-.12],off:[.12,-.10],blade:6}),k(.7333,['atk1S',.25],{hand:[-.58,-.12],off:[.10,-.10],blade:8})]},
 {set:SA,v:'SA',keys:[k(.7667,['atk1S',.72],{e:'in'}),k(.8667,['greetS',3.3],{e:'lin'}),k(1.0,['greetS',3.3]),k(1.3,['atk1S',1.2])]},
 {set:S,v:'S',keys:[k(1.3333,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 크게 휘두르기: 주사기를 등 뒤로 길게 끌었다가 앞을 넓게 쓴다 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,[I,0],{hand:[-.44,-.05],rot:{chest:4}})]},
 {set:SW,v:'S',keys:[k(.2333,[I,0],{hand:[-.50,.0],blade:-100}),k(.3333,[I,0],{hand:[-.68,.20],blade:-156}),k(.6,['atk1S',.3],{hand:[-.72,.26],off:[.40,.06],blade:-174,mv:[-.09,-.03],rot:{chest:8,head:-6}}),k(.7333,['atk1S',.3],{hand:[-.73,.28],off:[.42,.08],blade:-178,mv:[-.11,-.04],rot:{chest:9,head:-7}}),k(.7667,['atk1S',.3],{hand:[-.58,.02],off:[.34,.0],blade:-140,mv:[-.04,-.04],e:'in'}),k(.8,['atk2S',.8667],{hand:[.0,-.13],sh:[.10,-.03],blade:-72,e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.50,.10],sh:[.20,-.03],blade:-8,e:'lin'}),k(.9333,['atk2S',.8667],{hand:[.52,.36],sh:[.18,.0],blade:34,e:'out'}),k(1.1,['atk2S',.8667],{hand:[.48,.44],sh:[.16,.0],blade:46}),k(1.4,[I,0],{hand:[-.16,-.16],el:1,blade:-56,mv:[0,-.05]})]},
 {set:S,v:'S',keys:[k(1.4333,[I,0]),k(1.8333,[I,0])]}]},
/* 꿰뚫기: 깊이 웅크려 바늘을 겨누고 압력을 올렸다가 온몸을 던져 찌른다. 바닥에 박힌 바늘을 뽑는 동안이 빈틈 */
crushS:{like:'atk1S',meta:MC,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,[I,0],{mv:[0,-.05],plant:1})]},
 {set:SW,v:'S',keys:[k(.2333,[I,0],{hand:[-.38,-.14],off:[.26,-.12],blade:-46,mv:[0,-.06],plant:1}),k(.5,['kneelS',.75],{hand:[-.46,-.04],off:[.26,-.10],blade:-14,rot:{chest:2,head:3}}),k(.8,['kneelS',2],{hand:[-.52,.0],off:[.27,-.09],blade:-3,mv:[-.02,0],rot:{chest:5,head:7}}),k(1.2,['kneelS',2],{hand:[-.55,.0],off:[.27,-.08],blade:0,mv:[-.04,.0],rot:{chest:6,head:8}}),k(1.5,['kneelS',2],{hand:[-.64,.01],off:[.26,-.07],blade:2,mv:[-.08,-.02],rot:{chest:7,head:8}}),k(1.5333,['kneelS',2],{hand:[-.64,.01],off:[.26,-.07],blade:2,mv:[-.08,-.02],rot:{chest:7,head:8}})]},
 {set:SA,v:'SA',keys:[k(1.5667,['atk1S',.72],{mv:[-.10,0],e:'lin'}),k(1.6333,['form2S',3.24],{mv:[-.10,0],e:'lin'}),k(1.7,['form2S',3.24],{mv:[-.03,-.03],e:'lin'}),k(1.8,['atk1S',.95],{mv:[-.03,-.02],e:'out'}),k(2.3,['atk1S',1.2],{mv:[-.05,0]})]},
 {set:SW,v:'S',keys:[k(2.3333,['kneelS',2],{hand:[.36,.16],sh:[.16,-.04],blade:-56}),k(2.7,['kneelS',2],{hand:[.32,.22],sh:[.15,-.02],blade:-58}),k(3.0,[I,0],{hand:[-.30,-.16],el:1,blade:-66,mv:[0,-.08],plant:1})]},
 {set:S,v:'S',keys:[k(3.0333,[I,0],{mv:[0,-.07],plant:1}),k(3.4,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['atk1F',.3])]},
 {set:FW,v:'F',keys:[k(.2,['atk1F',.3],{hand:[-.42,.30],blade:40}),k(.3333,['idleF',0],{hand:[-.24,.76],blade:84}),k(.6,['idleF',0],{hand:[-.12,.86],blade:106,mv:[0,.03]}),k(.7333,['idleF',0],{hand:[-.09,.87],blade:112,mv:[0,.04]}),k(.7667,['idleF',0],{hand:[-.16,.84],blade:88,mv:[0,.03],e:'in'}),k(.8,['idleF',0],{hand:[-.10,.62],sh:[.04,0],blade:24,mv:[.03,-.02],e:'lin',el:1}),k(.8333,['idleF',0],{hand:[-.02,.30],sh:[.05,-.02],el:1,blade:-32,mv:[.055,-.04],e:'lin'}),k(.8667,['atk2F',.86],{hand:[-.12,-.10],sh:[.03,-.04],el:1,blade:-70,mv:[.08,-.06],e:'lin'}),k(.9667,['atk2F',.95],{hand:[-.13,-.21],sh:[.03,-.05],el:1,blade:-81,mv:[.09,-.08],e:'out'}),k(1.3,['atk2F',.95],{hand:[-.14,-.21],sh:[.03,-.05],el:1,blade:-82,mv:[.08,-.08]}),k(1.5,['idleF',0],{hand:[-.26,-.18],el:1,blade:-74,mv:[0,-.05]})]},
 {set:F,v:'F',keys:[k(1.5333,['idleF',0]),k(1.9333,['idleF',0])]}]},
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0])]},
 {set:FW,v:'F',keys:[k(.2,['idleF',0],{hand:[-.42,.02],blade:-76,el:1}),k(.4,['idleF',0],{hand:[-.42,.34],blade:-66,el:1}),k(.6,['idleF',0],{hand:[-.40,.46],blade:-62,mv:[-.02,.02],el:1}),k(.7333,['idleF',0],{hand:[-.40,.48],blade:-62,mv:[-.03,.02],el:1}),k(.7667,['idleF',0],{hand:[-.36,.42],blade:-66,mv:[-.02,.0],e:'in',el:1}),k(.8,['idleF',0],{hand:[-.26,.26],sh:[.02,-.02],el:1,blade:-64,mv:[.02,-.02],e:'lin'}),k(.8667,['atk2F',.86],{hand:[-.12,-.20],sh:[.03,-.04],el:1,blade:-85,mv:[.08,-.06],e:'lin'}),k(1.0,['atk2F',.95],{hand:[-.12,-.22],sh:[.03,-.05],el:1,blade:-86,mv:[.09,-.07],e:'out'}),k(1.3,['atk2F',.95],{hand:[-.14,-.18],sh:[.03,-.04],el:1,blade:-84,mv:[.07,-.05]}),k(1.5,['idleF',0],{hand:[-.26,-.18],el:1,blade:-76,mv:[0,-.04]})]},
 {set:F,v:'F',keys:[k(1.5333,['idleF',0]),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0],{hand:[-.44,.0]})]},
 {set:FW,v:'F',keys:[k(.2,['idleF',0],{hand:[-.48,.0],blade:-90}),k(.3333,['idleF',0],{hand:[-.62,.12],blade:-150}),k(.6,['idleF',0],{hand:[-.66,.26],blade:-176,mv:[-.06,-.05],rot:{chest:6,head:-4}}),k(.7333,['idleF',0],{hand:[-.67,.28],blade:-180,mv:[-.07,-.06],rot:{chest:7,head:-5}}),k(.7667,['idleF',0],{hand:[-.52,.06],blade:-146,mv:[-.03,-.06],e:'in'}),k(.8,['idleF',0],{hand:[-.26,-.20],el:1,blade:-104,mv:[0,-.07],e:'lin'}),k(.8667,['atk2F',.86],{hand:[.24,-.04],sh:[.18,-.05],el:1,blade:-34,mv:[.02,-.07],e:'lin'}),k(.9333,['atk2F',.86],{hand:[.44,.16],sh:[.18,-.03],blade:4,mv:[.02,-.06],e:'out'}),k(1.1,['atk2F',.86],{hand:[.44,.24],sh:[.17,-.03],blade:16,mv:[.02,-.05]}),k(1.4,['idleF',0],{hand:[-.22,-.18],el:1,blade:-62,mv:[0,-.05]})]},
 {set:F,v:'F',keys:[k(1.4333,['idleF',0]),k(1.8333,['idleF',0])]}]},
crushF:{like:'atk1F',meta:MC,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0],{mv:[0,-.06],plant:1})]},
 {set:SW,v:'S',keys:[k(.2,['kneelS',.6],{hand:[-.40,-.06],blade:-70}),k(.5,['kneelS',.75],{hand:[-.42,.0],off:[.22,-.10],blade:-52,rot:{chest:2,head:2}}),k(.8,['kneelS',2],{hand:[-.46,.10],off:[.20,-.10],blade:-46,rot:{chest:4,head:4}}),k(1.2,['kneelS',2],{hand:[-.50,.14],off:[.13,-.08],blade:-42,mv:[-.04,.0],rot:{chest:6,head:5}}),k(1.5,['kneelS',2],{hand:[-.53,.20],off:[.10,-.06],blade:-41,mv:[-.07,-.02],rot:{chest:7,head:5}}),k(1.5333,['kneelS',2],{hand:[-.53,.20],off:[.10,-.06],blade:-41,mv:[-.07,-.02],rot:{chest:7,head:5}})]},
 {set:FW,v:'F',keys:[k(1.5667,['idleF',0],{hand:[-.42,.26],blade:-62,mv:[-.02,-.10],plant:1,e:'lin',el:1}),k(1.6333,['idleF',0],{hand:[-.26,-.02],el:1,off:[.28,-.14],sh:[.03,-.02],blade:-76,mv:[.02,-.06],plant:1,e:'lin'}),k(1.7,['idleF',0],{hand:[-.11,-.21],off:[.28,-.17],sh:[.05,-.05],el:1,blade:-85,mv:[.09,-.07],plant:1,rot:{chest:4},e:'lin'}),k(1.8,['idleF',0],{hand:[-.11,-.24],off:[.30,-.18],sh:[.05,-.06],el:1,blade:-87,mv:[.10,-.09],plant:1,rot:{chest:5},e:'out'}),k(2.3,['idleF',0],{hand:[-.12,-.22],off:[.30,-.18],sh:[.05,-.06],el:1,blade:-86,mv:[.09,-.08],plant:1,rot:{chest:4}})]},
 {set:SW,v:'S',keys:[k(2.3333,['kneelS',2],{hand:[.30,.12],sh:[.16,-.04],blade:-66}),k(2.7,['kneelS',2],{hand:[.26,.18],sh:[.15,-.02],blade:-68}),k(3.0,[I,0],{hand:[-.30,-.16],el:1,blade:-68,mv:[0,-.08],plant:1})]},
 {set:F,v:'F',keys:[k(3.0333,['idleF',0],{mv:[0,-.06],plant:1}),k(3.4,['idleF',0])]}]},

/* 뒷모습: 상대는 오른쪽 위. 주사기 쥔 손은 화면 오른쪽 */
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['atk2B',.3])]},
 {set:BW,v:'B',keys:[k(.2,['atk2B',.3],{hand:[.40,.40],blade:60}),k(.3333,['idleB',0],{hand:[.36,.78],blade:104}),k(.6,['idleB',0],{hand:[.26,.86],blade:128,mv:[-.02,.02]}),k(.7333,['idleB',0],{hand:[.24,.87],blade:133,mv:[-.03,.03]}),k(.7667,['idleB',0],{hand:[.34,.82],blade:108,mv:[0,.02],e:'in'}),k(.8,['idleB',0],{hand:[.42,.58],blade:84,mv:[.03,.0],e:'lin'}),k(.8667,['idleB',0],{hand:[.36,.12],blade:46,mv:[.07,-.06],rot:{chest:-5},e:'lin'}),k(.9667,['idleB',0],{hand:[.34,.02],blade:36,mv:[.07,-.09],rot:{chest:-7},e:'out'}),k(1.3,['idleB',0],{hand:[.34,-.02],blade:32,mv:[.06,-.09],rot:{chest:-7}}),k(1.5,['idleB',0],{hand:[.40,-.12],blade:-70,mv:[.02,-.04]})]},
 {set:B,v:'B',keys:[k(1.5333,['idleB',0]),k(1.9333,['idleB',0])]}]},
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0])]},
 {set:BW,v:'B',keys:[k(.2,['idleB',0],{hand:[.44,.0],blade:-40}),k(.4,['idleB',0],{hand:[.36,.44],blade:18}),k(.6,['idleB',0],{hand:[.28,.53],blade:24,mv:[-.04,.0],rot:{chest:3}}),k(.7333,['idleB',0],{hand:[.26,.54],blade:25,mv:[-.05,.0],rot:{chest:4}}),k(.7667,['idleB',0],{hand:[.32,.42],blade:30,mv:[-.03,.0],e:'in'}),k(.8667,['idleB',0],{hand:[.46,.14],blade:52,mv:[.08,-.03],rot:{chest:-6},e:'lin'}),k(1.0,['idleB',0],{hand:[.47,.14],blade:52,mv:[.09,-.04],rot:{chest:-7},e:'out'}),k(1.3,['idleB',0],{hand:[.44,.06],blade:42,mv:[.07,-.06],rot:{chest:-6}}),k(1.5,['idleB',0],{hand:[.46,-.10],blade:-50,mv:[.02,-.04]})]},
 {set:B,v:'B',keys:[k(1.5333,['idleB',0]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0])]},
 {set:BW,v:'B',keys:[k(.2,['idleB',0],{hand:[.48,-.04],blade:-60}),k(.3333,['idleB',0],{hand:[.60,.0],blade:-34}),k(.6,['idleB',0],{hand:[.70,.04],blade:-22,mv:[.02,-.06],rot:{chest:-7}}),k(.7333,['idleB',0],{hand:[.71,.03],blade:-24,mv:[.02,-.07],rot:{chest:-8}}),k(.7667,['idleB',0],{hand:[.70,.10],blade:-6,mv:[.03,-.05],e:'in'}),k(.8,['idleB',0],{hand:[.66,.24],blade:24,mv:[.04,-.04],e:'lin'}),k(.8667,['idleB',0],{hand:[.38,.30],blade:62,mv:[.05,-.03],rot:{chest:4},e:'lin'}),k(.9333,['idleB',0],{hand:[.26,.36],blade:98,mv:[.04,-.04],rot:{chest:7},e:'out'}),k(1.1,['idleB',0],{hand:[.24,.40],blade:114,mv:[.04,-.05],rot:{chest:7}}),k(1.4,['idleB',0],{hand:[.44,.0],blade:-20,mv:[.02,-.05]})]},
 {set:B,v:'B',keys:[k(1.4333,['idleB',0]),k(1.8333,['idleB',0])]}]},
crushB:{like:'atk1B',meta:MC,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{mv:[0,-.10],plant:1})]},
 {set:BW,v:'B',keys:[k(.2,['idleB',0],{hand:[.44,-.10],blade:-40,mv:[0,-.12],plant:1}),k(.5,['idleB',0],{hand:[.32,-.06],blade:26,mv:[-.02,-.27],plant:1}),k(1.2,['idleB',0],{hand:[.26,-.06],blade:32,mv:[-.05,-.30],plant:1,rot:{chest:3}}),k(1.5,['idleB',0],{hand:[.22,-.07],blade:33,mv:[-.07,-.32],plant:1,rot:{chest:4}}),k(1.5333,['idleB',0],{hand:[.22,-.07],blade:33,mv:[-.07,-.32],plant:1,rot:{chest:4}}),k(1.6333,['idleB',0],{hand:[.36,.10],blade:44,mv:[.04,-.10],plant:1,e:'lin'}),k(1.7,['idleB',0],{hand:[.48,.20],blade:54,mv:[.12,-.06],rot:{chest:-8},e:'lin'}),k(1.8,['idleB',0],{hand:[.48,.16],blade:52,mv:[.13,-.09],rot:{chest:-9},e:'out'}),k(2.3,['idleB',0],{hand:[.44,.04],blade:40,mv:[.10,-.16],plant:1,rot:{chest:-7}}),k(2.7,['idleB',0],{hand:[.52,-.10],blade:-34,mv:[.04,-.30],plant:1}),k(3.0,['idleB',0],{hand:[.48,-.12],blade:-50,mv:[.02,-.24],plant:1})]},
 {set:B,v:'B',keys:[k(3.0333,['idleB',0],{mv:[0,-.16],plant:1}),k(3.4,['idleB',0])]}]},
};
