// 고블린 추장(R4533)의 네 공격. 성격은 '작고 날쌤': 치기 전에 늘 깡충 물러나고, 두 손으로 쥔 망치에 온몸이 딸려 간다
//  atk2 깡충 물러나며 망치를 머리 뒤로 메었다가 내려찍는다 · sweep 망치를 등 뒤 바닥으로 눕히고 납작 웅크렸다가 쓸어 올린다 · atk1 망치를 허리에 끼고 멀리 물러났다가 달려들어 망치 머리로 받고, 이어 내려찍는다 · crush 웅크려 망치를 끌어안고 고개를 젖혀 늑대를 부르고, 높이 뛰어 내려찍는다
const k=(t,p,o={})=>({t,p,...o});
const S=[1],SP=[2],SA=[3],F=[5],FP=[6],FA=[7],B=[8],BP=[9];
const M={snap:.74,hit:.8667},MC={...M,hit:1.7,snap:1.56},IS=['idleS',0],IF=['idleF',0],IB=['idleB',0],P=['atk2S',.3],A=['atk2S',.8667],PF=['atk1F',.3],AF=['atk1F',.8667],PB=['atk1B',.3];
export const own=1,flex=104,reach=1;
export const grow=['wpn'],join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']},ends=[];
const G=(w,h=.8667,e=1.4)=>({wpn:[[0,1],[h-.12,1.05],[h,w],[h+.15,w],[e-.05,1]]});
const sh=(K,x,y=0)=>K.map(q=>({...q,mv:[(q.mv?.[0]||0)+x,(q.mv?.[1]||0)+y]}));
/* 두 손: 왼손은 자루를 따라 오른손에서 d 만큼 떨어진 곳을 쥔다 */
const T=(h,b,d=-.14)=>({hand:h,blade:b,off:[h[0]+d*Math.cos(b*Math.PI/180),h[1]+d*Math.sin(b*Math.PI/180)]});
const SMASH=[k(.8,A,{...T([.34,.44],72),mv:[-.20,.12],rot:{hips:6},e:'lin'}),k(.8333,A,{...T([.54,.16],20),mv:[-.17,.05],rot:{hips:1},e:'lin'}),k(.8667,A,{...T([.57,-.20],-34),mv:[-.15,.0],rot:{hips:-3},e:'lin'}),k(.9667,A,{...T([.50,-.34],-54),mv:[-.11,-.05],rot:{hips:-7,head:5},e:'out'}),k(1.1,A,{...T([.51,-.32],-51),mv:[-.11,-.04],rot:{hips:-6,head:7}})];
const MOW=[k(.8333,A,{hand:[.10,-.36],blade:270,off:[.02,-.30],mv:[.06,.0],e:'lin'}),k(.8667,A,{...T([.54,-.18],338),mv:[.22,.0],e:'lin'}),k(.9333,A,{...T([.56,.08],380),mv:[.24,.05],rot:{hips:6},e:'out'}),k(1.1,A,{...T([.42,.36],424),mv:[.20,.07],rot:{hips:11,head:-4}})];
const RAM=[k(.8,A,{...T([.16,-.20],6),mv:[-.26,.04],e:'lin'}),k(.8333,A,{...T([.40,-.12],3),mv:[-.16,.02],e:'lin'}),k(.8667,A,{...T([.57,-.04],0),mv:[-.12,.0],e:'lin'}),k(.9667,A,{...T([.57,-.07],-4),mv:[-.08,-.03],rot:{hips:-4,head:4},e:'out'}),k(1.0667,A,{...T([.50,-.05],2),mv:[-.07,.0],rot:{hips:-2,head:4}})];
const STAMP=[k(1.6667,A,{...T([.38,.40],62),mv:[-.02,.26],rot:{hips:4},e:'lin'}),k(1.7,A,{...T([.57,-.20],-36),mv:[.10,.0],rot:{hips:-4},e:'lin'}),k(1.8333,A,{...T([.48,-.36],-58),mv:[.14,-.07],rot:{hips:-9,head:6},e:'out'}),k(1.9667,A,{...T([.49,-.34],-56),mv:[.13,-.06],rot:{hips:-8,head:6}})];
/* 늑대가 오지 않아 망치에 기대어 두리번거린다 */
const LEAN=[k(2.16,A,{...T([.48,-.36],-58),mv:[.13,-.07],rot:{hips:-9,head:-4}}),k(2.35,A,{...T([.48,-.32],-60),mv:[.10,-.05],rot:{hips:-6,head:10}}),k(2.5,A,{...T([.48,-.35],-58),mv:[.12,-.06],rot:{hips:-8,head:-6}}),k(2.7,A,{...T([.48,-.28],-54),mv:[.06,-.03],rot:{hips:-4,head:0}})];
const SHLD=(t,d=0)=>k(t,P,{hand:[-.50-d*.2,.47],blade:150+d*40,off:[-.36-d*.2,.36],mv:[-.16-d,-.02],rot:{hips:5,head:-4}});
const TUCK=(t,d=0)=>k(t,IS,{...T([-.26-d,-.18],8,.27),mv:[-.28-d,-.07],rot:{hips:-7,head:5},plant:1});
/* 망치를 다리 밑 뒤로 끌어 눕힌다 */
const DRAG=(t,h,b,o,x,e)=>k(t,A,{hand:h,blade:b,off:o,mv:[x,-.05],rot:{hips:2,head:6},...(e?{e}:{})});
const SW=(t,h,b,o,x,r,e)=>k(t,AF,{hand:h,blade:b,off:o,mv:[x-.14,-.05],rot:{hips:r,head:-r*.5},...(e?{e}:{})});
const HF=(t,mv,r={},o={})=>k(t,AF,{mv,rot:r,...o});
export default {
atk2S:{like:'atk2S',meta:{...M,grow:G(1.15)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{...T([.10,.12],96,.24),mv:[-.05,.05],rot:{hips:2}}),k(.1667,IS,{...T([-.08,.34],118,.16),mv:[-.10,.08],rot:{hips:4}})]},
 {set:SP,v:'SP',keys:[k(.2,P,{hand:[-.42,.48],blade:138,off:[-.28,.37],mv:[-.10,.07],rot:{hips:2}}),k(.4,P,{hand:[-.49,.47],blade:147,off:[-.35,.36],mv:[-.15,.0],rot:{hips:4,head:-3}}),SHLD(.5),SHLD(.6,.01),SHLD(.7333,.012),k(.7667,P,{hand:[-.34,.52],blade:126,off:[-.20,.42],mv:[-.10,.03],rot:{hips:1},e:'in'})]},
 {set:SA,v:'SA',keys:[...SMASH,k(1.35,A,{...T([.50,-.24],-44),mv:[-.09,.02]})]},
 {set:S,v:'S',keys:[k(1.3833,IS,{...T([.24,-.24],-10,.26),mv:[.05,-.05],rot:{hips:-6},plant:1}),k(1.6,IS,{...T([.21,-.21],38,.27),mv:[.01,-.01],plant:1}),k(1.8333,IS)]}]},
sweepS:{like:'atk1S',meta:{...M,grow:G(1.15)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{hand:[-.14,-.26],blade:120,mv:[-.03,-.05],plant:1}),k(.2,IS,{hand:[-.38,-.20],blade:170,mv:[-.06,-.11],rot:{hips:-7,head:5},plant:1}),k(.4,IS,{hand:[-.52,-.06],blade:198,mv:[-.10,-.19],rot:{hips:-15,head:12},plant:1}),k(.5,IS,{hand:[-.53,-.03],blade:203,mv:[-.12,-.215],rot:{hips:-18,head:14},plant:1}),k(.6,IS,{hand:[-.531,-.029],blade:203.5,mv:[-.122,-.217],rot:{hips:-18,head:14},plant:1}),k(.7333,IS,{hand:[-.532,-.028],blade:204,mv:[-.123,-.218],rot:{hips:-18,head:14},plant:1}),k(.7667,IS,{hand:[-.40,-.24],blade:226,mv:[-.06,-.20],rot:{hips:-15,head:11},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[DRAG(.8,[.0,-.37],-120,[.08,-.27],-.08,'lin'),...MOW.map(q=>({...q,blade:q.blade-360})),k(1.35,A,{...T([.50,.22],44),mv:[.08,.05],rot:{hips:6}})]},
 {set:S,v:'S',keys:[k(1.3833,IS,{...T([.18,.04],424,.24),mv:[.05,-.03],plant:1}),k(1.58,IS,{...T([.18,-.14],424,.27),mv:[.01,-.01],plant:1}),k(1.8333,IS)]}]},
atk1S:{like:'atk1S',meta:{...M,grow:G(1.2,.8667,1.2)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{...T([.06,-.20],40,.27),mv:[-.08,.05]}),k(.2,IS,{...T([-.10,-.20],16,.27),mv:[-.20,.07],rot:{hips:-3}}),k(.3,IS,{...T([-.20,-.19],10,.27),mv:[-.25,.01],rot:{hips:-5,head:3}}),k(.4,IS,{...T([-.24,-.18],8,.27),mv:[-.27,-.06],rot:{hips:-6,head:4},plant:1}),TUCK(.5),TUCK(.6,.008),TUCK(.7333,.009),k(.7667,IS,{...T([-.14,-.18],8,.27),mv:[-.26,-.07],rot:{hips:-9,head:6},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[...RAM]},
 {set:S,v:'S',keys:[k(1.1,IS,{...T([.24,-.12],14,.26),mv:[.03,-.04],rot:{hips:-4},plant:1}),k(1.2,IS,{...T([.10,.22],88,.2),mv:[-.02,.03]})]},
 {set:SP,v:'SP',keys:[k(1.2333,P,{hand:[-.40,.49],blade:134,off:[-.26,.38],mv:[-.05,.05],rot:{hips:1}}),k(1.4,P,{hand:[-.49,.47],blade:147,off:[-.35,.36],mv:[-.14,.0],rot:{hips:4,head:-3}}),SHLD(1.5),k(1.5667,P,{hand:[-.48,.47],blade:146,off:[-.34,.36],mv:[-.14,-.01],rot:{hips:4,head:-3}})]},
 {set:S,v:'S',keys:[k(1.6,IS,{...T([.04,.18],100,.2),mv:[-.05,.0]}),k(1.8333,IS)]}]},
crushS:{like:'kneelS',meta:{...MC,grow:G(1.15,1.7,2.1)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{...T([.18,-.22],50,.27),mv:[.0,-.05],rot:{head:-6},plant:1}),k(.2,IS,{...T([.16,-.25],34,.27),mv:[-.02,-.11],rot:{hips:-4,head:-10},plant:1}),k(.3667,IS,{...T([.10,-.24],30,.27),mv:[-.05,-.13],rot:{hips:4,head:14},plant:1}),k(.5,IS,{...T([.06,-.23],30,.27),mv:[-.07,-.13],rot:{hips:10,head:30},plant:1}),k(.6,IS,{...T([.055,-.23],30,.27),mv:[-.073,-.133],rot:{hips:10.4,head:31},plant:1}),k(.9,IS,{...T([.05,-.23],30,.27),mv:[-.075,-.137],rot:{hips:10.7,head:32},plant:1}),k(1.0333,IS,{hand:[.30,-.16],blade:-30,off:[.46,.10],mv:[.0,-.16],rot:{hips:-8,head:4},plant:1,e:'lin'}),k(1.2333,IS,{...T([.14,.46],76),mv:[.0,.26],rot:{hips:2,thL:26,shL:-44,thR:10,shR:-26},e:'lin'}),k(1.3333,IS,{...T([-.04,.60],108),mv:[.0,.46],rot:{hips:5,thL:36,shL:-64,thR:16,shR:-44},e:'lin'}),k(1.5,IS,{...T([-.14,.62],132),mv:[.02,.60],rot:{hips:8,head:-3,thL:42,shL:-74,thR:18,shR:-52},e:'out'}),k(1.6333,IS,{...T([.06,.60],98),mv:[.0,.42],rot:{hips:0,head:0,thL:28,shL:-50,thR:12,shR:-40},e:'in'})]},
 {set:SA,v:'SA',keys:[...STAMP,...LEAN]},
 {set:S,v:'S',keys:[k(2.7333,IS,{...T([.24,-.25],-30,.25),mv:[.05,-.07],rot:{hips:-7},plant:1}),k(3.05,IS,{...T([.21,-.22],30,.27),mv:[.02,-.02],rot:{hips:-2},plant:1}),k(3.5,IS)]}]},
/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:{...M,grow:G(1.15)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{mv:[.0,.05],rot:{hips:-2}}),k(.1667,IF,{mv:[.0,.09],rot:{hips:-3}})]},
 {set:FP,v:'FP',keys:[k(.2,PF,{mv:[-.10,.06]}),k(.4,PF,{hand:[.30,.50],off:[.31,.38],mv:[-.10,.07],rot:{hips:-2}}),k(.5,PF,{hand:[.28,.53],off:[.30,.40],mv:[-.10,.06],rot:{hips:-4,head:3}}),k(.6,PF,{hand:[.279,.531],off:[.30,.401],mv:[-.10,.061],rot:{hips:-4,head:3}}),k(.7333,PF,{hand:[.278,.532],off:[.30,.402],mv:[-.10,.061],rot:{hips:-4,head:3}}),k(.7667,PF,{hand:[.30,.48],off:[.32,.36],mv:[-.10,.02],rot:{hips:-1},e:'in'}),k(.8,PF,{hand:[.28,.28],off:[.32,.16],mv:[-.10,-.06],rot:{hips:3},e:'lin'})]},
 {set:FA,v:'FA',keys:[HF(.8333,[-.12,-.02],{hips:-2},{e:'lin'}),HF(.8667,[-.12,-.12],{hips:-2},{e:'lin'}),HF(.9667,[-.12,-.19],{hips:-3,head:-4},{e:'out'}),HF(1.1,[-.12,-.175],{hips:-3,head:-3}),HF(1.35,[-.12,-.08],{hips:-1})]},
 {set:F,v:'F',keys:[k(1.3833,IF,{...T([-.10,-.20],20,.27),mv:[.01,-.05],plant:1}),k(1.58,IF,{...T([.0,-.18],50,.28),mv:[0,-.02],plant:1}),k(1.8333,IF)]}]},
sweepF:{like:'atk1F',meta:{...M,grow:G(1.15)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{...T([.05,-.16],50,.28),mv:[-.02,-.04],plant:1}),k(.1333,IF,{...T([.07,-.16],46,.28),mv:[-.03,-.06],plant:1})]},
 {set:FA,v:'FA',keys:[SW(.1667,[-.10,-.28],-108,[-.05,-.20],-.02,4),SW(.3,[-.17,-.27],-128,[-.09,-.19],.05,11),SW(.4,[-.20,-.26],-146,[-.10,-.185],.08,15),SW(.5,[-.21,-.25],-152,[-.105,-.18],.09,17),SW(.6,[-.211,-.25],-152.4,[-.105,-.18],.091,17),SW(.7333,[-.212,-.25],-152.8,[-.105,-.18],.092,17),SW(.7667,[-.18,-.27],-138,[-.09,-.19],.05,11,'in'),SW(.8,[-.12,-.28],-112,[-.06,-.20],-.03,2,'lin'),HF(.8333,[-.12,-.11],{hips:-5},{e:'lin'}),HF(.8667,[-.18,-.15],{hips:-8},{e:'lin'}),HF(.9333,[-.24,-.14],{hips:-14},{e:'out'}),HF(1.1,[-.26,-.11],{hips:-17,head:6}),HF(1.35,[-.16,-.06],{hips:-4})]},
 {set:F,v:'F',keys:[k(1.3833,IF,{...T([.0,-.16],58,.28),mv:[0,-.04],plant:1}),k(1.58,IF,{...T([.02,-.16],62,.28),mv:[0,-.02],plant:1}),k(1.8333,IF)]}]},
atk1F:{like:'atk1F',meta:{...M,grow:G(1.15,.8667,1.2)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{mv:[0,.07]}),k(.1667,IF,{mv:[0,.14],rot:{hips:2}})]},
 {set:FP,v:'FP',keys:[k(.2,PF,{hand:[.34,.28],blade:78,off:[.35,.15],mv:[-.10,.19]}),k(.3,PF,{hand:[.37,.25],blade:70,off:[.37,.12],mv:[-.10,.18],rot:{hips:3}}),k(.4,PF,{hand:[.39,.23],blade:64,off:[.38,.10],mv:[-.10,.13],rot:{hips:5,head:-3}}),k(.5,PF,{hand:[.40,.22],blade:61,off:[.38,.09],mv:[-.10,.12],rot:{hips:6,head:-4}}),k(.6,PF,{hand:[.401,.22],blade:60.6,off:[.38,.09],mv:[-.10,.121],rot:{hips:6,head:-4}}),k(.7333,PF,{hand:[.402,.22],blade:60.3,off:[.38,.09],mv:[-.10,.122],rot:{hips:6,head:-4}}),k(.7667,PF,{hand:[.37,.26],blade:70,off:[.37,.13],mv:[-.10,.05],rot:{hips:3},e:'in'})]},
 {set:FA,v:'FA',keys:[HF(.8,[-.16,.0],{},{e:'lin'}),HF(.8333,[-.16,-.08],{},{e:'lin'}),HF(.8667,[-.16,-.18],{},{e:'lin'}),HF(.9667,[-.16,-.23],{head:-3},{e:'out'}),HF(1.0667,[-.14,-.14])]},
 {set:F,v:'F',keys:[k(1.1,IF,{mv:[-.02,-.04],plant:1}),k(1.2,IF,{mv:[.0,.03]})]},
 {set:FP,v:'FP',keys:[k(1.2333,PF,{mv:[-.10,.02]}),k(1.4,PF,{hand:[.30,.50],off:[.31,.38],mv:[-.10,.06],rot:{hips:-2}}),k(1.5,PF,{hand:[.28,.53],off:[.30,.40],mv:[-.10,.06],rot:{hips:-4,head:3}}),k(1.5667,PF,{hand:[.285,.525],off:[.305,.395],mv:[-.10,.06],rot:{hips:-4,head:3}})]},
 {set:F,v:'F',keys:[k(1.6,IF,{mv:[.0,.02]}),k(1.8333,IF)]}]},
crushF:{like:'kneelS',meta:{...MC,grow:G(1.15,1.7,2.1)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{...T([.03,-.18],50,.28),mv:[0,-.05],rot:{head:-3},plant:1}),k(.2,IF,{...T([.03,-.20],46,.28),mv:[0,-.11],rot:{head:-5},plant:1}),k(.3667,IF,{...T([.02,-.20],46,.28),mv:[0,-.135],rot:{hips:-3,head:8},plant:1}),k(.5,IF,{...T([.02,-.20],46,.28),mv:[0,-.14],rot:{hips:-4,head:13},plant:1}),k(.6,IF,{...T([.02,-.20],46,.28),mv:[0,-.142],rot:{hips:-4,head:14},plant:1}),k(.9,IF,{...T([.02,-.20],46,.28),mv:[0,-.146],rot:{hips:-4,head:14},plant:1}),k(1.0333,IF,{...T([.05,-.16],56,.28),mv:[0,-.13],rot:{head:2},plant:1,e:'lin'})]},
 {set:FP,v:'FP',keys:[k(1.0667,PF,{hand:[.34,.30],off:[.35,.18],mv:[-.10,-.06],e:'lin'}),k(1.2,PF,{hand:[.32,.46],off:[.33,.34],mv:[-.10,.20],e:'lin'}),k(1.3333,PF,{hand:[.30,.51],off:[.31,.39],mv:[-.10,.44],e:'lin'}),k(1.5,PF,{hand:[.26,.55],off:[.29,.42],mv:[-.10,.57],rot:{hips:-4,head:3},e:'out'}),k(1.6333,PF,{hand:[.30,.48],off:[.32,.36],mv:[-.10,.36],rot:{hips:1},e:'in'})]},
 {set:FA,v:'FA',keys:[HF(1.6667,[-.12,.14],{},{e:'lin'}),HF(1.7,[-.12,-.14],{},{e:'lin'}),HF(1.8333,[-.12,-.24],{head:-4},{e:'out'}),HF(2.16,[-.12,-.24],{head:-9}),HF(2.35,[-.10,-.18],{hips:2,head:8}),HF(2.5,[-.13,-.22],{hips:-2,head:-8}),HF(2.7,[-.12,-.12],{head:-2})]},
 {set:F,v:'F',keys:[k(2.7333,IF,{...T([-.08,-.20],20,.27),mv:[0,-.07],plant:1}),k(3.05,IF,{...T([.0,-.18],48,.28),mv:[0,-.03],plant:1}),k(3.5,IF)]}]},
/* 등모습: 상대는 몸 너머 오른쪽 위. 당길 때만 등 그림을 쓰고 치는 순간은 옆 그림을 빌린다 */
atk2B:{like:'atk2B',meta:{...M,grow:G(1.15)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.42,.28],blade:80,mv:[-.02,.05]}),k(.1667,IB,{hand:[.42,.42],blade:84,mv:[-.03,.08]})]},
 {set:BP,v:'BP',keys:[k(.2,PB,{mv:[-.14,.06]}),k(.4,PB,{hand:[.36,.62],off:[.28,.50],mv:[-.16,.06],rot:{hips:3}}),k(.5,PB,{hand:[.33,.64],off:[.26,.52],mv:[-.17,.05],rot:{hips:5,head:-3}}),k(.6,PB,{hand:[.329,.641],off:[.259,.521],mv:[-.171,.051],rot:{hips:5,head:-3}}),k(.7333,PB,{hand:[.328,.642],off:[.258,.522],mv:[-.172,.051],rot:{hips:5,head:-3}}),k(.7667,PB,{hand:[.38,.60],off:[.31,.47],mv:[-.12,.04],rot:{hips:1},e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(SMASH,-.20,.08),k(1.3333,A,{...T([.50,-.24],-44),mv:[-.27,.08]})]},
 {set:B,v:'B',keys:[k(1.3667,IB,{hand:[.46,-.04],blade:40,mv:[.02,-.04],plant:1}),k(1.8333,IB)]}]},
sweepB:{like:'atk1B',meta:{...M,grow:G(1.15)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.43,.02],blade:72,mv:[-.03,-.05],rot:{hips:3},plant:1}),k(.2,IB,{hand:[.45,-.02],blade:50,mv:[-.11,-.11],rot:{hips:11,head:-7},plant:1}),k(.4,IB,{hand:[.46,-.04],blade:34,mv:[-.20,-.16],rot:{hips:19,head:-13},plant:1}),k(.5,IB,{hand:[.46,-.045],blade:31,mv:[-.23,-.175],rot:{hips:22,head:-15},plant:1}),k(.6,IB,{hand:[.46,-.045],blade:30.6,mv:[-.232,-.176],rot:{hips:22,head:-15},plant:1}),k(.7333,IB,{hand:[.46,-.045],blade:30.3,mv:[-.234,-.177],rot:{hips:22,head:-15},plant:1}),k(.7667,IB,{hand:[.46,-.05],blade:26,mv:[-.15,-.16],rot:{hips:12,head:-8},plant:1,e:'in'}),k(.8,IB,{hand:[.45,-.06],blade:20,mv:[-.04,-.14],rot:{hips:3},plant:1,e:'lin'})]},
 {set:SA,v:'SA',keys:[...sh(MOW,-.20,.08),k(1.3333,A,{...T([.50,.22],404),mv:[-.12,.13],rot:{hips:6}})]},
 {set:B,v:'B',keys:[k(1.3667,IB,{hand:[.42,.16],blade:80,mv:[.02,-.03],plant:1}),k(1.8333,IB)]}]},
atk1B:{like:'atk1B',meta:{...M,grow:G(1.2,.8667,1.2)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.41,.18],blade:92,mv:[-.06,.05]}),k(.2,IB,{hand:[.42,.24],blade:84,mv:[-.15,.07],rot:{hips:2}}),k(.3,IB,{hand:[.42,.34],blade:78,mv:[-.20,.01],rot:{hips:4}}),k(.4,IB,{hand:[.42,0.460],blade:74,mv:[-.22,-.04],rot:{hips:6,head:-3}}),k(.5,IB,{hand:[.42,0.465],blade:72,mv:[-.235,-.05],rot:{hips:7,head:-4}}),k(.6,IB,{hand:[.42,0.466],blade:72,mv:[-.237,-.051],rot:{hips:7,head:-4}}),k(.7333,IB,{hand:[.42,0.467],blade:72,mv:[-.238,-.051],rot:{hips:7,head:-4}}),k(.7667,IB,{hand:[.44,.22],blade:64,mv:[-.16,-.03],rot:{hips:2},e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(RAM,-.20,.08)]},
 {set:B,v:'B',keys:[k(1.1,IB,{hand:[.50,.02],blade:40,mv:[.0,-.04],plant:1}),k(1.2,IB,{hand:[.46,.34],blade:76,mv:[-.02,.03]})]},
 {set:BP,v:'BP',keys:[k(1.2333,PB,{mv:[-.12,.04]}),k(1.4,PB,{hand:[.36,.62],off:[.28,.50],mv:[-.16,.06],rot:{hips:3}}),k(1.5,PB,{hand:[.33,.64],off:[.26,.52],mv:[-.17,.05],rot:{hips:5,head:-3}}),k(1.5667,PB,{hand:[.335,.635],off:[.265,.515],mv:[-.165,.05],rot:{hips:5,head:-3}})]},
 {set:B,v:'B',keys:[k(1.6,IB,{hand:[.46,.34],blade:78,mv:[-.04,.02]}),k(1.8333,IB)]}]},
crushB:{like:'kneelS',meta:{...MC,grow:G(1.15,1.7,2.1)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.42,.08],blade:84,mv:[0,-.05],rot:{head:3},plant:1}),k(.2,IB,{hand:[.44,.02],blade:72,mv:[.02,-.13],rot:{hips:-3,head:5},plant:1}),k(.3667,IB,{hand:[.44,.0],blade:68,mv:[.02,-.18],rot:{hips:-3,head:-5},plant:1}),k(.5,IB,{hand:[.44,.0],blade:68,mv:[.02,-.19],rot:{hips:-3,head:-9},plant:1}),k(.6,IB,{hand:[.44,.0],blade:68,mv:[.02,-.192],rot:{hips:-3,head:-10},plant:1}),k(.9,IB,{hand:[.44,.0],blade:68,mv:[.02,-.196],rot:{hips:-3,head:-10},plant:1}),k(1.0333,IB,{hand:[.43,.14],blade:84,mv:[0,-.13],rot:{head:-2},plant:1,e:'lin'})]},
 {set:BP,v:'BP',keys:[k(1.0667,PB,{hand:[.46,.52],off:[.38,.38],mv:[-.10,.0],e:'lin'}),k(1.2,PB,{hand:[.44,.56],off:[.36,.42],mv:[-.10,.20],e:'lin'}),k(1.3333,PB,{hand:[.37,.62],off:[.29,.50],mv:[-.10,.44],e:'lin'}),k(1.5,PB,{hand:[.32,.65],off:[.25,.53],mv:[-.10,.56],rot:{hips:4,head:3},e:'out'}),k(1.6333,PB,{hand:[.38,.60],off:[.31,.47],mv:[-.10,.40],rot:{hips:0},e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(STAMP,-.20,.08),...sh(LEAN,-.19,.08)]},
 {set:B,v:'B',keys:[k(2.7333,IB,{hand:[.48,-.16],blade:-10,mv:[.01,-.07],plant:1}),k(3.05,IB,{hand:[.46,-.06],blade:40,mv:[0,-.03],plant:1}),k(3.5,IB)]}]},
};
