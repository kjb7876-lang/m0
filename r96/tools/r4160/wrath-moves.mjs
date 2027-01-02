// 분노의 귀(R4469)의 네 공격. 성격은 '참다가 터지는 청소부': 꾹 눌러 참으며 걸레 자루를 비틀어 쥐다가, 한꺼번에 터뜨린다. 두 손은 늘 자루를 쥔다
//  atk2 자루를 머리 뒤로 넘겨 들었다가 바닥에 내려친다 · sweep 걸레를 등 뒤로 끌고 낮게 숨었다가 바닥을 훑어 올린다 · atk1 자루를 허리에 끼고 당겼다가 곧게 밀어 찌르고, 이어 내려친다 · crush 귀를 막고 웅크려 떨다가 뛰어올라 두 손으로 내리박는다
const k=(t,p,o={})=>({t,p,...o});
const S=[1],SP=[2],SA=[3],SR=[4],F=[5],FP=[6],FA=[7],B=[8],BP=[9],BA=[10],D=[13];
const M={snap:.74,hit:.8667},MC={...M,hit:1.7,snap:1.56},IS=['idleS',0],IF=['idleF',0],IB=['idleB',0];
/* 두 손으로 쥔 자루: 오른손 자리, 걸레 쪽 방향(도), 왼손이 오른손보다 얼마나 위에 있는가 */
const H=(x,y,b,d=.34)=>({hand:[x,y],blade:b,off:[x-d*Math.cos(b*Math.PI/180),y-d*Math.sin(b*Math.PI/180)]});
const sh=(K,x,y=0)=>K.map(q=>({...q,mv:[(q.mv?.[0]||0)+x,(q.mv?.[1]||0)+y]}));
export const nat={},reach=1,grow=['wpn'],join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']},ends=[];
const G=(w,h=.8667,e=1.4)=>({wpn:[[0,1],[h-.12,1.02],[h,w],[h+.15,w],[e-.05,1]]});
const SLAM=[k(.8,['atk2S',.8],{mv:[.05,.03],e:'lin'}),k(.8333,['atk2S',.84],{mv:[.14,.0],e:'lin'}),k(.8667,['atk2S',.8667],{mv:[.18,-.03],e:'lin'}),k(.9667,['atk2S',.95],{mv:[.22,-.07],rot:{hips:-4},e:'out'}),k(1.1,['atk2S',1.0],{mv:[.23,-.04],rot:{hips:-2}})];
const SCRUB=[k(.8333,['atk1S',.84],{...H(.40,-.42,-70,.14),mv:[-.02,-.05],rot:{hips:3},e:'lin'}),k(.8667,['atk1S',.8667],{...H(.56,-.30,-44,.14),mv:[.06,-.06],e:'lin'}),k(.9333,['atk1S',.9],{...H(.60,-.14,-16,.14),mv:[.11,-.04],rot:{hips:-4},e:'out'}),k(1.1,['atk1S',.95],{...H(.58,-.06,-4,.14),mv:[.11,-.02],rot:{hips:-6}})];
const SHOVE=[k(.8,['atk2S',.8],{...H(.40,-.04,-14,.40),mv:[-.02,-.06],rot:{hips:3},e:'lin'}),k(.8333,['atk2S',.8],{...H(.58,-.04,-14,.42),mv:[.10,-.08],e:'lin'}),k(.8667,['atk2S',.8],{...H(.66,-.06,-16,.44),mv:[.18,-.09],rot:{hips:-4},e:'lin'}),k(.9667,['atk2S',.8],{...H(.66,-.08,-18,.44),mv:[.23,-.10],rot:{hips:-7},e:'out'}),k(1.0667,['atk2S',.8],{...H(.60,-.06,-16,.42),mv:[.18,-.08],rot:{hips:-4}})];
const LAND=[k(1.6667,['atk2S',.8],{mv:[.06,.12],e:'lin'}),k(1.7,['atk2S',.8667],{...H(.56,-.36,-50,.44),mv:[.18,-.09],rot:{hips:-4},e:'lin'}),k(1.8333,['atk2S',.95],{...H(.50,-.44,-60,.44),mv:[.18,-.17],rot:{hips:-9},e:'out'}),k(1.9667,['atk2S',1.0],{...H(.51,-.42,-57,.44),mv:[.17,-.13],rot:{hips:-6}})];
/* 걸레를 눌러 짚고 어깨로 숨을 몰아쉰다 */
const PANT=[k(2.16,['atk2S',1.0],{...H(.50,-.44,-59,.44),mv:[.15,-.16],rot:{hips:-8}}),k(2.4,['atk2S',1.0],{...H(.51,-.40,-55,.44),mv:[.12,-.10],rot:{hips:-2}}),k(2.65,['atk2S',1.0],{...H(.50,-.43,-58,.44),mv:[.12,-.15],rot:{hips:-7}}),k(2.9,['atk2S',1.15],{mv:[.06,-.05]})];
const LEGS={thL:26,shL:-44,thR:12,shR:-36};
export default {
atk2S:{like:'atk2S',meta:{...M,grow:G(1.06)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,['atk2S',.12]),k(.2,['atk2S',.28]),k(.4,['atk2S',.52],{mv:[-.03,.01],rot:{hips:3}}),k(.5,['atk2S',.6],{mv:[-.07,.02],rot:{hips:7}}),k(.6,['atk2S',.6],{mv:[-.09,.025],rot:{hips:9}}),k(.7333,['atk2S',.6],{mv:[-.093,.025],rot:{hips:9}}),k(.7667,['atk2S',.6],{mv:[-.02,.02],rot:{hips:3},e:'in'})]},
 {set:SR,v:'SR',keys:[...SLAM,k(1.4,['atk2S',1.3],{mv:[.06,-.02]})]},
 {set:S,v:'S',keys:[k(1.4333,['atk2S',1.5]),k(1.8333,IS)]}]},
sweepS:{like:'atk1S',meta:{...M,grow:G(1.10)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{...H(.26,-.24,-98,.38),mv:[-.01,-.03],plant:1}),k(.2,IS,{...H(.16,-.22,-116,.38),mv:[-.04,-.06],rot:{hips:-4},plant:1})]},
 {set:SP,v:'SP',keys:[k(.2333,['form1S',.55],{mv:[.02,-.02]}),k(.4,['form1S',.6],{mv:[-.06,-.08],rot:{hips:-5,head:4},plant:1}),k(.5,['form1S',.6],{mv:[-.11,-.12],rot:{hips:-8,head:6},plant:1}),k(.6,['form1S',.6],{mv:[-.12,-.13],rot:{hips:-9,head:7},plant:1}),k(.7333,['form1S',.6],{mv:[-.122,-.131],rot:{hips:-9,head:7},plant:1}),k(.7667,['form1S',.6],{mv:[-.04,-.12],rot:{hips:-4},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8],{...H(.20,-.44,-96,.14),mv:[-.10,-.04],rot:{hips:5},e:'lin'}),...SCRUB,k(1.3333,['atk1S',1.2],{mv:[.02,-.01]})]},
 {set:S,v:'S',keys:[k(1.3667,['atk1S',1.4]),k(1.8333,IS)]}]},
atk1S:{like:'atk1S',meta:{...M,grow:G(1.08,.8667,1.2)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{...H(.27,-.18,-78,.37),mv:[-.01,-.02],plant:1}),k(.2,IS,{...H(.18,-.12,-56,.36),mv:[-.04,-.05],rot:{hips:2},plant:1}),k(.4,IS,{...H(.04,-.06,-26,.35),mv:[-.11,-.09],rot:{hips:5},plant:1}),k(.5,IS,{...H(-.03,-.05,-18,.34),mv:[-.15,-.11],rot:{hips:7,head:-4},plant:1}),k(.6,IS,{...H(-.045,-.05,-16,.34),mv:[-.16,-.115],rot:{hips:8,head:-5},plant:1}),k(.7333,IS,{...H(-.046,-.05,-16,.34),mv:[-.161,-.116],rot:{hips:8,head:-5},plant:1}),k(.7667,IS,{...H(.10,-.05,-15,.35),mv:[-.10,-.10],rot:{hips:5},plant:1,e:'in'})]},
 {set:SR,v:'SR',keys:[...SHOVE]},
 {set:S,v:'S',keys:[k(1.1,['atk2S',.3],{mv:[.05,-.05]}),k(1.28,['atk2S',.48],{mv:[.0,.0]}),k(1.4,['atk2S',.6],{mv:[-.06,.02],rot:{hips:6}}),k(1.5,['atk2S',.6],{mv:[-.09,.025],rot:{hips:9}}),k(1.5667,['atk2S',.55],{mv:[-.05,.02],rot:{hips:5}}),k(1.8333,IS)]}]},
crushS:{like:'kneelS',meta:{...MC,grow:G(1.08,1.7,2.1)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,['kneelS',.2]),k(.2,['kneelS',.4],{mv:[0,-.02]}),k(.45,['kneelS',1.5],{mv:[-.02,.04],rot:{hips:-2}}),k(.6,['kneelS',1.5],{mv:[-.03,.0],rot:{hips:-5,head:-8}}),k(.8,['kneelS',1.5],{mv:[-.035,-.015],rot:{hips:-6,head:-11}}),k(.8667,['kneelS',1.5],{mv:[-.035,-.02],rot:{hips:-6,head:-11}}),k(1.0333,['atk2S',.18],{mv:[-.01,-.06],plant:1,e:'lin'}),k(1.1333,['atk2S',.36],{mv:[-.03,.0],e:'lin'}),k(1.2333,['atk2S',.55],{mv:[-.05,.14],rot:{hips:3,thL:13,shL:-22,thR:6,shR:-18},e:'lin'}),k(1.3333,['atk2S',.6],{mv:[-.07,.34],rot:{hips:8,...LEGS},e:'lin'}),k(1.5,['atk2S',.6],{mv:[-.09,.44],rot:{hips:12,...LEGS},e:'out'}),k(1.6333,['atk2S',.6],{mv:[.0,.30],rot:{hips:2,...LEGS},e:'in'})]},
 {set:SR,v:'SR',keys:[...LAND,...PANT]},
 {set:S,v:'S',keys:[k(2.9333,IS,{mv:[.02,-.06],plant:1}),k(3.5,IS)]}]},
/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:{...M,grow:G(1.10)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{mv:[0,-.03],plant:1})]},
 {set:S,v:'S',keys:[k(.1333,['atk2F',.16]),k(.2,['atk2F',.28]),k(.4,['atk2F',.52],{mv:[0,.01],rot:{hips:3}}),k(.5,['atk2F',.6],{mv:[-.02,.02],rot:{hips:6}}),k(.6,['atk2F',.6],{mv:[-.03,.025],rot:{hips:7}}),k(.7333,['atk2F',.6],{mv:[-.031,.025],rot:{hips:7}}),k(.7667,['atk2F',.6],{mv:[0,.02],rot:{hips:2},e:'in'})]},
 {set:D,v:'D',keys:[k(.8,['atk2F',.8],{mv:[-.04,.04],e:'lin'}),k(.8333,['atk2F',.84],{mv:[-.08,-.02],e:'lin'}),k(.8667,['atk2F',.8667],{mv:[-.12,-.09],plant:1,e:'lin'}),k(.9667,['atk2F',.95],{mv:[-.13,-.15],rot:{head:-4},plant:1,e:'out'}),k(1.1,['atk2F',1.0],{mv:[-.13,-.12],plant:1}),k(1.4,['atk2F',1.3],{mv:[-.05,-.03]})]},
 {set:F,v:'F',keys:[k(1.4333,IF,{mv:[0,-.05],plant:1}),k(1.8333,IF)]}]},
/* 앞 휩쓸기(R4469 고침): 걸레를 화면 왼쪽 바닥으로 길게 끌고 숨었다가, 눈앞을 가로질러 오른쪽으로 훑어 낸다. 크게 그린 앞 그림은 몸이 한 장면에 커져 보여 쓰지 않는다 */
sweepF:{like:'atk1F',meta:{...M,grow:G(1.10)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{...H(.16,-.06,-88),mv:[.0,-.03],plant:1}),k(.2,IF,{...H(.06,-.08,-118),mv:[.02,-.06],rot:{hips:-4},plant:1}),k(.4,IF,{...H(-.10,-.10,-140),mv:[.06,-.11],rot:{hips:-9,head:6},plant:1}),k(.5,IF,{...H(-.14,-.10,-146),mv:[.085,-.135],rot:{hips:-12,head:8},plant:1}),k(.6,IF,{...H(-.147,-.10,-147),mv:[.09,-.14],rot:{hips:-13,head:9},plant:1}),k(.7333,IF,{...H(-.148,-.10,-147.5),mv:[.091,-.141],rot:{hips:-13,head:9},plant:1}),k(.7667,IF,{...H(-.12,-.12,-141),mv:[.07,-.135],rot:{hips:-10,head:5},plant:1,e:'in'})]},
 {set:D,v:'D',keys:[k(.8,['atk2F',.9],{...H(-.06,-.20,-126,.30),mv:[.02,-.10],rot:{hips:-4},plant:1,e:'lin'}),k(.8333,['atk2F',.9],{...H(.10,-.28,-92,.30),mv:[-.02,-.13],plant:1,e:'lin'}),k(.8667,['atk2F',.9],{...H(.26,-.26,-58,.30),mv:[-.06,-.15],rot:{hips:3},plant:1,e:'lin'}),k(.9333,['atk2F',.9],{...H(.38,-.18,-30,.30),mv:[-.10,-.15],rot:{hips:6,head:-4},plant:1,e:'out'}),k(1.1,['atk2F',.9],{...H(.42,-.13,-18,.30),mv:[-.11,-.13],rot:{hips:7,head:-5},plant:1}),k(1.3,['atk2F',.9],{...H(.32,-.22,-40,.30),mv:[-.05,-.07],rot:{hips:2},plant:1})]},
 {set:F,v:'F',keys:[k(1.3333,IF,{mv:[0,-.05],plant:1}),k(1.8333,IF)]}]},
atk1F:{like:'atk1F',meta:{...M,grow:G(1.10,.8667,1.2)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{mv:[0,-.03],rot:{head:-2},plant:1}),k(0.2,IF,{hand:[0.218,-0.003],off:[0.275,0.396],blade:-64,mv:[-0.021,-0.044],rot:{hips:2.8,head:-2.8},plant:1}),k(0.4,IF,{hand:[0.254,0.11],off:[0.306,0.468],blade:-64,mv:[-0.048,-0.1],rot:{hips:6.4,head:-6.4},plant:1}),k(0.5,IF,{hand:[0.268,0.152],off:[0.318,0.495],blade:-64,mv:[-0.058,-0.121],rot:{hips:7.8,head:-7.8},plant:1}),k(0.6,IF,{hand:[0.27,0.16],off:[0.32,0.5],blade:-64,mv:[-0.06,-0.125],rot:{hips:8,head:-8},plant:1}),k(0.7333,IF,{hand:[0.27,0.161],off:[0.32,0.501],blade:-64,mv:[-0.06,-0.126],rot:{hips:8.0,head:-8.0},plant:1}),k(.7667,IF,{hand:[0.23,0.035],off:[0.285,0.42],blade:-64,mv:[-.03,-.09],rot:{hips:3.2,head:0},plant:1,e:'in'})]},
 {set:D,v:'D',keys:[k(.8,['atk2F',.9],{hand:[.36,-.20],off:[.24,.08],mv:[-.08,.0],e:'lin'}),k(.8333,['atk2F',.9],{hand:[.40,-.32],off:[.26,-.02],mv:[-.11,-.05],plant:1,e:'lin'}),k(.8667,['atk2F',.9],{mv:[-.13,-.10],plant:1,e:'lin'}),k(.9667,['atk2F',.95],{mv:[-.14,-.14],rot:{head:-4},plant:1,e:'out'}),k(1.0667,['atk2F',1.0],{mv:[-.10,-.08],plant:1})]},
 {set:S,v:'S',keys:[k(1.1,['atk2F',.3],{mv:[0,-.02]}),k(1.28,['atk2F',.48]),k(1.4,['atk2F',.6],{mv:[-.02,.02],rot:{hips:6}}),k(1.5,['atk2F',.6],{mv:[-.03,.025],rot:{hips:7}}),k(1.5667,['atk2F',.5])]},
 {set:F,v:'F',keys:[k(1.6,IF,{mv:[0,-.03],plant:1}),k(1.8333,IF)]}]},
crushF:{like:'kneelS',meta:{...MC,grow:G(1.10,1.7,2.1)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{off:[.28,.40],mv:[0,-.03],plant:1}),k(.2,IF,{off:[.26,.42],mv:[0,-.07],rot:{head:-4},plant:1}),k(.45,IF,{hand:[0.3,-.10],blade:-72,off:[0.13,0.38],mv:[0,-.15],rot:{head:-10},plant:1}),k(.6,IF,{hand:[0.3,-.10],blade:-72,off:[0.13,0.38],mv:[0,-.20],rot:{head:-14},plant:1}),k(.8,IF,{hand:[0.3,-.10],blade:-72,off:[0.13,0.38],mv:[0,-.215],rot:{head:-16},plant:1}),k(.8667,IF,{hand:[0.3,-.10],blade:-72,off:[0.13,0.38],mv:[0,-.22],rot:{head:-16},plant:1}),k(1.0667,IF,{off:[.24,.38],mv:[0,-.06],rot:{head:-4},plant:1,e:'lin'})]},
 {set:S,v:'S',keys:[k(1.1,['atk2F',.35],{mv:[0,-.03],e:'lin'}),k(1.2333,['atk2F',.55],{mv:[0,.16],rot:{hips:3},e:'lin'}),k(1.3333,['atk2F',.6],{mv:[-.01,.34],rot:{hips:5,...LEGS},e:'lin'}),k(1.5,['atk2F',.6],{mv:[-.02,.44],rot:{hips:7,...LEGS},e:'out'}),k(1.6333,['atk2F',.6],{mv:[0,.30],rot:{hips:2,...LEGS},e:'in'})]},
 {set:FA,v:'FA',keys:[k(1.6667,['atk1F',.8],{mv:[.0,.12],e:'lin'}),k(1.7,['atk1F',.8667],{mv:[.02,-.12],plant:1,e:'lin'}),k(1.8333,['atk1F',.9],{mv:[.02,-.20],rot:{head:-6},plant:1,e:'out'}),k(2.1,['atk1F',.95],{mv:[.02,-.16],plant:1}),k(2.4,['atk1F',.95],{mv:[.02,-.20],rot:{head:-5},plant:1}),k(2.65,['atk1F',.95],{mv:[.02,-.15],rot:{head:-2},plant:1}),k(2.9,['atk1F',1.25],{mv:[0,-.08],plant:1})]},
 {set:F,v:'F',keys:[k(2.9333,IF,{mv:[0,-.08],plant:1}),k(3.5,IF)]}]},
/* 등모습: 상대는 몸 너머 오른쪽 위. 당길 때만 등 그림을 쓰고 치는 순간은 옆 그림을 빌린다 */
atk2B:{like:'atk2B',meta:{...M,grow:G(1.06)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,['atk2B',.12]),k(.2,['atk2B',.28]),k(.4,['atk2B',.52]),k(.5,['atk2B',.6],{mv:[-.03,.0],rot:{hips:5}}),k(.6,['atk2B',.6],{mv:[-.04,.0],rot:{hips:6}}),k(.7333,['atk2B',.6],{mv:[-.041,.0],rot:{hips:6}}),k(.7667,['atk2B',.6],{mv:[.0,.0],rot:{hips:0},e:'in'})]},
 {set:SR,v:'SR',keys:[...sh(SLAM,-.20,.08),k(1.3333,['atk2S',1.3],{mv:[-.14,.05]})]},
 {set:B,v:'B',keys:[k(1.3667,IB,{mv:[0,-.05],plant:1}),k(1.8333,IB)]}]},
sweepB:{like:'atk1B',meta:{...M,grow:G(1.10)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{mv:[-.01,-.03],plant:1}),k(.2,IB,{mv:[-.03,-.06],rot:{hips:3},plant:1})]},
 {set:BP,v:'BP',keys:[k(.2333,['atk1B',.4]),k(.4,['atk1B',.55],{mv:[-.05,-.07],rot:{hips:6},plant:1}),k(.5,['atk1B',.6],{mv:[-.09,-.10],rot:{hips:10},plant:1}),k(.6,['atk1B',.6],{mv:[-.095,-.105],rot:{hips:11},plant:1}),k(.7333,['atk1B',.6],{mv:[-.096,-.106],rot:{hips:11},plant:1}),k(.7667,['atk1B',.62],{mv:[-.03,-.08],rot:{hips:4},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[...sh([k(.8,['atk1S',.8],{...H(.20,-.44,-96,.14),mv:[-.10,-.04],rot:{hips:5},e:'lin'}),...SCRUB],-.20,.08),k(1.3,['atk1S',1.2],{mv:[-.16,.06]})]},
 {set:B,v:'B',keys:[k(1.3333,IB,{mv:[0,-.05],plant:1}),k(1.8333,IB)]}]},
atk1B:{like:'atk1B',meta:{...M,grow:G(1.08,.8667,1.2)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{mv:[.01,-.03],plant:1}),k(0.2,IB,{hand:[0.281,-0.015],off:[0.304,0.278],blade:-66,mv:[-0.021,-0.044],rot:{hips:2.8,head:2.1},plant:1}),k(0.4,IB,{hand:[0.308,0.106],off:[0.322,0.404],blade:-66,mv:[-0.048,-0.1],rot:{hips:6.4,head:4.8},plant:1}),k(0.5,IB,{hand:[0.318,0.152],off:[0.329,0.452],blade:-66,mv:[-0.058,-0.121],rot:{hips:7.8,head:5.8},plant:1}),k(0.6,IB,{hand:[0.32,0.16],off:[0.33,0.46],blade:-66,mv:[-0.06,-0.125],rot:{hips:8,head:6},plant:1}),k(0.7333,IB,{hand:[0.32,0.161],off:[0.33,0.461],blade:-66,mv:[-0.06,-0.126],rot:{hips:8.0,head:6.0},plant:1}),k(.7667,IB,{hand:[0.29,0.025],off:[0.31,0.32],blade:-66,mv:[-.03,-.09],rot:{hips:3.2,head:0},plant:1,e:'in'})]},
 {set:SR,v:'SR',keys:[...sh(SHOVE,-.20,.08)]},
 {set:B,v:'B',keys:[k(1.1,['atk2B',.3],{mv:[0,-.03]}),k(1.28,['atk2B',.48]),k(1.4,['atk2B',.6],{mv:[-.03,.0],rot:{hips:5}}),k(1.5,['atk2B',.6],{mv:[-.04,.0],rot:{hips:6}}),k(1.5667,['atk2B',.5]),k(1.8333,IB)]}]},
crushB:{like:'kneelS',meta:{...MC,grow:G(1.08,1.7,2.1)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{off:[.26,.28],mv:[0,-.03],plant:1}),k(.2,IB,{off:[.22,.34],mv:[0,-.07],rot:{head:3},plant:1}),k(.45,IB,{hand:[0.36,-.10],blade:-72,off:[-0.02,0.4],mv:[0,-.15],rot:{head:8},plant:1}),k(.6,IB,{hand:[0.36,-.10],blade:-72,off:[-0.02,0.4],mv:[0,-.20],rot:{head:12},plant:1}),k(.8,IB,{hand:[0.36,-.10],blade:-72,off:[-0.02,0.4],mv:[0,-.215],rot:{head:14},plant:1}),k(.8667,IB,{hand:[0.36,-.10],blade:-72,off:[-0.02,0.4],mv:[0,-.22],rot:{head:14},plant:1}),k(1.0333,['atk2B',.18],{mv:[0,-.06],plant:1,e:'lin'}),k(1.1333,['atk2B',.36],{mv:[0,.0],e:'lin'}),k(1.2333,['atk2B',.55],{mv:[0,.14],rot:{hips:2},e:'lin'}),k(1.3333,['atk2B',.6],{mv:[-.01,.34],rot:{hips:4},e:'lin'}),k(1.5,['atk2B',.6],{mv:[-.02,.44],rot:{hips:6},e:'out'}),k(1.6333,['atk2B',.6],{mv:[0,.30],rot:{hips:1},e:'in'})]},
 {set:SR,v:'SR',keys:[...sh(LAND,-.20,.08)]},
 {set:B,v:'B',keys:[k(2.0,IB,{mv:[0,-.16],rot:{head:4},plant:1}),k(2.2,IB,{mv:[0,-.20],rot:{head:8},plant:1}),k(2.4,IB,{mv:[0,-.15],rot:{head:3},plant:1}),k(2.65,IB,{mv:[0,-.20],rot:{head:8},plant:1}),k(2.9,IB,{mv:[0,-.12],plant:1}),k(3.1,IB,{mv:[0,-.05],plant:1}),k(3.5,IB)]}]},
};
