import {arms} from './arms.mjs';
// 비가 멈춘 방의 그룹 회장(R4471)의 네 공격. 성격은 '거의 안 움직임, 손가락만': 왼손은 늘 뒷짐을 지고 오른손 하나로 모든 것을 시킨다. 예고는 느리고 곧으며, 치는 순간만 번개 같다. 치고 나면 제 심장을 움켜쥔다
//  atk2 손가락을 하늘로 세웠다가 딱 내려 가리킨다 · sweep 손을 어깨 너머로 감았다가 손등으로 털어 낸다 · atk1 손바닥을 허리로 거두었다가 밀어 세우고, 이어 손가락을 내린다 · crush 두 손으로 바닥을 떠서 들어 올리고, 떠오른 채 멈췄다가 온 방을 내리누른다
const k=(t,p,o={})=>({t,p,...o});
const E=[14],S=[1],SP=[2],SA=[3],F=[5],FP=[6],FA=[7],D=[13],B=[8],BA=[10];
const M={snap:.74,hit:.8667},MC={...M,hit:1.7,snap:1.56},IS=['idleS',0],IF=['idleF',0],IB=['idleB',0],HEART=['kneelS',.5];
export const nat={},reach=1,grow=['handR'],join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']},ends=[];
const G=(w,h=.8667,e=1.4)=>({handR:[[0,1],[h-.3,1.08],[h,w],[h+.15,w],[e-.05,1]]});
const sh=(K,x,y=0)=>K.map(q=>({...q,mv:[(q.mv?.[0]||0)+x,(q.mv?.[1]||0)+y]}));
const BK=[-.26,-.14];/* 뒷짐 */
const POINT=[k(.8,['atk2S',.8],{hand:[.36,.58],off:BK,mv:[.04,.02],e:'lin'}),k(.8333,['atk2S',.84],{hand:[.60,.26],off:BK,mv:[.16,-.02],e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.60,-.10],off:BK,mv:[.16,-.05],e:'lin'}),k(.9667,['atk2S',.8667],{hand:[.57,-.22],off:BK,mv:[.20,-.07],rot:{hips:-3},e:'out'}),k(1.1,['atk2S',.8667],{hand:[.56,-.19],off:BK,mv:[.19,-.05],rot:{hips:-1}})];
const FLICK=[k(.8333,['atk1S',.84],{hand:[.34,.24],off:BK,mv:[-.04,-.02],rot:{hips:3},e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.68,.10],off:BK,mv:[.22,-.04],e:'lin'}),k(.9333,['atk1S',.9],{hand:[.68,-.06],off:BK,mv:[.27,-.05],rot:{hips:-3},e:'out'}),k(1.1,['atk1S',.95],{hand:[.62,-.14],off:BK,mv:[.26,-.04],rot:{hips:-4}})];
const PALM=[k(.8,['atk1S',.8],{hand:[.40,-.02],off:BK,mv:[-.10,-.02],rot:{hips:3},e:'lin'}),k(.8333,['atk1S',.84],{hand:[.58,.03],off:BK,mv:[.04,-.04],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.66,.02],off:BK,mv:[.13,-.05],rot:{hips:-2},e:'lin'}),k(.9667,['atk1S',.9],{hand:[.65,.0],off:BK,mv:[.18,-.06],rot:{hips:-4},e:'out'}),k(1.0667,['atk1S',.95],{hand:[.58,-.02],off:BK,mv:[.14,-.05]})];
const PRESS=[k(1.6667,['atk2S',.84],{hand:[.56,.20],off:[.44,.16],mv:[.06,.06],e:'lin'}),k(1.7,['atk2S',.8667],{hand:[.60,-.28],off:[.46,-.30],mv:[.16,-.06],e:'lin'}),k(1.8333,['atk2S',.95],{hand:[.52,-.38],off:[.40,-.38],mv:[.16,-.14],rot:{hips:-7,head:-6},e:'out'}),k(1.9667,['atk2S',1.0],{hand:[.52,-.36],off:[.40,-.36],mv:[.15,-.10],rot:{hips:-5,head:-6}})];
/* 심장을 움켜쥔 채 버틴다 */
const ACHE=(t,x=0)=>k(t,HEART,{hand:[.13,.02+x],off:[.10,-.30],mv:[.05,-.13+x],rot:{hips:-9+x*40,head:-16}});
/* 앞으로 뻗은 손은 몸과 한 장이라 따로 움직이지 않는다: 닿는 순간의 그림은 몸째로 내딛는다 */
const SQ={plant:1,kn:{R:1,L:-1},ft:{R:[-.01,-.05],L:[.015,.01]}};/* 앞모습 내딛기: 오른발을 영웅 쪽(화면 아래)으로 */
const PF=(t,mv,r={},o={})=>k(t,['atk1F',.8667],{mv,rot:r,...o});
export default arms({
atk2S:{like:'atk2S',meta:{...M,grow:G(1.5)},seg:[
 {set:E,v:'E',keys:[k(0,IS),k(.1,IS,{hand:[.17,.18]}),k(.2,IS,{hand:[.19,.38],mv:[-.01,.0]}),k(.4,IS,{hand:[.16,.68],mv:[-.03,.01],rot:{hips:2}}),k(.5,IS,{hand:[.13,.73],mv:[-.05,.015],rot:{hips:4}}),k(.6,IS,{hand:[.12,.74],mv:[-.055,.018],rot:{hips:5}}),k(.7333,IS,{hand:[.12,.74],mv:[-.056,.018],rot:{hips:5}}),k(.7667,IS,{hand:[.17,.72],mv:[-.02,.015],rot:{hips:2},e:'in'})]},
 {set:S,v:'S',keys:[...POINT,ACHE(1.3667),ACHE(1.48,.015),k(1.5667,HEART,{hand:[.13,.03],mv:[.02,-.03],rot:{head:-5}})]},
 {set:E,v:'E',keys:[k(1.6,IS,{mv:[.01,-.01]}),k(1.8333,IS)]}]},
sweepS:{like:'atk1S',meta:{...M,grow:G(1.5)},seg:[
 {set:E,v:'E',keys:[k(0,IS),k(.1,IS,{hand:[.14,.10],mv:[-.01,-.01]}),k(.2,IS,{hand:[.08,.18],mv:[-.04,-.02],rot:{hips:3}}),k(.4,IS,{hand:[-.12,.26],mv:[-.14,-.04],rot:{hips:11,head:-6}}),k(.5,IS,{hand:[-.18,.27],mv:[-.18,-.05],rot:{hips:15,head:-9}}),k(.6,IS,{hand:[-.19,.27],mv:[-.19,-.052],rot:{hips:16,head:-10}}),k(.7333,IS,{hand:[-.19,.27],mv:[-.191,-.052],rot:{hips:16,head:-10}}),k(.7667,IS,{hand:[-.06,.28],mv:[-.13,-.04],rot:{hips:10,head:-5},e:'in'}),k(.8,IS,{hand:[.16,.28],mv:[-.07,-.03],rot:{hips:5},e:'lin'})]},
 {set:SA,v:'SA',keys:[...FLICK]},
 {set:S,v:'S',keys:[k(1.1333,['atk2S',1.3],{hand:[.44,-.16],off:BK,mv:[.10,-.05]}),ACHE(1.35),ACHE(1.48,.015),k(1.5667,HEART,{hand:[.13,.03],mv:[.02,-.05],rot:{head:-6}})]},
 {set:E,v:'E',keys:[k(1.6,IS,{mv:[.01,-.01]}),k(1.8333,IS)]}]},
atk1S:{like:'atk1S',meta:{...M,grow:G(1.5,.8667,1.2)},seg:[
 {set:E,v:'E',keys:[k(0,IS),k(.1,IS,{hand:[.15,-.04],mv:[.0,-.01]}),k(.2,IS,{hand:[.14,-.12],mv:[-.01,-.03],plant:1})]},
 {set:SP,v:'SP',keys:[k(.2333,['atk1S',.26],{hand:[.04,-.20],off:BK,mv:[.10,.0]}),k(.4,['atk1S',.35],{hand:[-.14,-.14],off:BK,mv:[.16,-.03]}),k(.5,['atk1S',.35],{hand:[-.20,-.11],off:BK,mv:[.14,-.05],rot:{hips:2}}),k(.6,['atk1S',.35],{hand:[-.21,-.105],off:BK,mv:[.135,-.053],rot:{hips:3}}),k(.7333,['atk1S',.35],{hand:[-.21,-.105],off:BK,mv:[.134,-.053],rot:{hips:3}}),k(.7667,['atk1S',.35],{hand:[-.04,-.10],off:BK,mv:[.20,-.03],rot:{hips:0},e:'in'})]},
 {set:SA,v:'SA',keys:[...PALM]},
 {set:S,v:'S',keys:[k(1.1,['atk2S',.2],{hand:[.44,.12],off:BK,mv:[.16,-.02]})]},
 {set:E,v:'E',keys:[k(1.1333,IS,{hand:[.24,.20],mv:[.04,-.02]}),k(1.28,IS,{hand:[.20,.52],mv:[.0,.0]}),k(1.4,IS,{hand:[.14,.72],mv:[-.04,.014],rot:{hips:3}}),k(1.5,IS,{hand:[.12,.74],mv:[-.055,.018],rot:{hips:5}}),k(1.5667,IS,{hand:[.13,.72],mv:[-.04,.014],rot:{hips:4}}),k(1.8333,IS)]}]},
crushS:{like:'kneelS',meta:{...MC,grow:G(1.5,1.7,2.1)},seg:[
 {set:E,v:'E',keys:[k(0,IS),k(.1,IS,{hand:[.18,-.06],mv:[.01,-.02],plant:1}),k(.2,IS,{hand:[.22,-.16],mv:[.02,-.05],plant:1})]},
 {set:S,v:'S',keys:[k(.2333,['castS',.3],{hand:[.34,-.24],off:[.22,-.28],mv:[-.02,-.04],plant:1}),k(.45,['castS',.5],{hand:[.44,-.42],off:[.32,-.42],mv:[.0,-.20],rot:{hips:-9,head:6},plant:1}),k(.6,['castS',.5],{hand:[.44,-.43],off:[.32,-.43],mv:[.0,-.23],rot:{hips:-11,head:10},plant:1}),k(.8,['castS',.5],{hand:[.45,-.36],off:[.33,-.36],mv:[.0,-.20],rot:{hips:-9,head:12},plant:1}),k(1.0333,['castS',.8],{hand:[.44,.0],off:[.34,-.02],mv:[-.01,-.04],rot:{hips:-2,head:8},plant:1,e:'lin'}),k(1.2333,['form1S',2.0],{hand:[.20,.60],off:[.08,.58],mv:[-.02,.14],rot:{hips:3,head:2},e:'lin'}),k(1.3333,['form1S',2.0],{hand:[-.02,.77],off:[-.14,.74],mv:[-.03,.24],rot:{hips:5},e:'lin'}),k(1.5,['form1S',2.0],{mv:[-.05,.32],rot:{hips:7},e:'out'}),k(1.6333,['form1S',2.0],{hand:[.20,.76],off:[.08,.74],mv:[.0,.24],rot:{hips:1},e:'in'}),...PRESS,ACHE(2.3),ACHE(2.5,.03),ACHE(2.7),ACHE(2.9,.02),k(3.1667,HEART,{hand:[.13,.03],mv:[.02,-.03],rot:{head:-5}})]},
 {set:E,v:'E',keys:[k(3.2,IS,{mv:[.01,-.01]}),k(3.5,IS)]}]},
/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:{...M,grow:G(1.5)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.34,-.06]}),k(.2,IF,{hand:[-.38,.20]}),k(.4,IF,{hand:[-.30,.68],mv:[0,0.01],rot:{hips:0.5}}),k(.5,IF,{hand:[-.25,.77],mv:[0.005,0.015],rot:{hips:1.5}}),k(.6,IF,{hand:[-.24,.78],mv:[0.006,0.018],rot:{hips:1.5}}),k(.7333,IF,{hand:[-.24,.78],mv:[0.006,0.018],rot:{hips:1.5}}),k(.7667,IF,{hand:[-.28,.70],mv:[0,0.01],rot:{hips:0.5},e:'in'}),k(.8,IF,{hand:[-.34,.40],mv:[0,-.03],plant:1,e:'lin'})]},
 {set:FA,v:'FA',keys:[PF(.8333,[.0,-.02],{hips:2},{e:'lin'}),PF(.8667,[.0,-.11],{hips:-3},{e:'lin'}),PF(.9667,[.0,-.17],{hips:-4,head:-4},{e:'out'}),PF(1.1,[.0,-.155],{hips:-4,head:-5}),PF(1.2667,[.0,-.10],{hips:-2,head:-8})]},
 {set:D,v:'D',keys:[k(1.3,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.05],rot:{head:-10}}),k(1.5,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.035],rot:{head:-9}})]},
 {set:F,v:'F',keys:[k(1.5333,IF,{hand:[-.10,.02],mv:[0,-.01]}),k(1.8333,IF)]}]},
sweepF:{like:'atk1F',meta:{...M,grow:G(1.5)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.38,-.12],mv:[0.005,-0.003],plant:1}),k(.2,IF,{hand:[-.58,.10],mv:[0.01,-0.006],rot:{hips:-1},plant:1}),k(.4,IF,{hand:[-.72,.38],mv:[0.03,-0.015],rot:{hips:-4,head:5},plant:1}),k(.5,IF,{hand:[-.75,.43],mv:[0.04,-0.018],rot:{hips:-5.5,head:7},plant:1}),k(.6,IF,{hand:[-.755,.435],mv:[0.0425,-0.0186],rot:{hips:-6,head:7},plant:1}),k(.7333,IF,{hand:[-.755,.435],mv:[0.043,-0.0186],rot:{hips:-6,head:7},plant:1}),k(.7667,IF,{hand:[-.70,.20],mv:[0.02,-0.015],rot:{hips:-3},plant:1,e:'in'}),k(.8,IF,{hand:[-.58,-.04],mv:[0,-0.015],rot:{hips:0},plant:1,e:'lin'})]},
 {set:FA,v:'FA',keys:[PF(.8333,[-.07,-.02],{hips:5},{e:'lin'}),PF(.8667,[.0,-.11],{hips:-1},{e:'lin'}),PF(.9333,[.07,-.16],{hips:-6,head:-3},{e:'out'}),PF(1.1,[.08,-.145],{hips:-7,head:-4}),PF(1.2667,[.04,-.09],{hips:-4,head:-8})]},
 {set:D,v:'D',keys:[k(1.3,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.05],rot:{head:-10}}),k(1.5,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.035],rot:{head:-9}})]},
 {set:F,v:'F',keys:[k(1.5333,IF,{hand:[-.10,.02],mv:[0,-.01]}),k(1.8333,IF)]}]},
atk1F:{like:'atk1F',meta:{...M,grow:G(1.5,.8667,1.2)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.34,-.16],mv:[0,-0.006],plant:1}),k(.1667,IF,{hand:[-.38,-.02],mv:[0,-0.009],plant:1})]},
 {set:FP,v:'FP',keys:[k(.2,['atk1F',.3],{mv:[0,.0]}),k(.4,['atk1F',.5],{mv:[-.01,.01],rot:{hips:3}}),k(.5,['atk1F',.6],{mv:[-.02,.015],rot:{hips:4}}),k(.6,['atk1F',.6],{mv:[-.021,.016],rot:{hips:4.3}}),k(.7333,['atk1F',.6],{mv:[-.0215,.0165],rot:{hips:4.5}}),k(.7667,['atk1F',.6],{mv:[0,-.01],rot:{hips:1},e:'in'})]},
 {set:FA,v:'FA',keys:[PF(.8,[.01,.0],{hips:3},{e:'lin'}),PF(.8333,[.0,-.05],{hips:0},{e:'lin'}),PF(.8667,[.0,-.13],{hips:-3},{e:'lin'}),PF(.9667,[.0,-.175],{hips:-4,head:-3},{e:'out'}),PF(1.0667,[.0,-.15],{hips:-3,head:-3})]},
 {set:F,v:'F',keys:[k(1.1,IF,{hand:[-.36,.06],mv:[0,-0.009],plant:1}),k(1.28,IF,{hand:[-.34,.56],mv:[0,0]}),k(1.4,IF,{hand:[-.26,.76],mv:[0.005,0.014],rot:{hips:1}}),k(1.5,IF,{hand:[-.24,.78],mv:[0.006,0.018],rot:{hips:1.5}}),k(1.5667,IF,{hand:[-.26,.74],mv:[0.0025,0.012],rot:{hips:1}}),k(1.8333,IF)]}]},
crushF:{like:'kneelS',meta:{...MC,grow:G(1.5,1.7,2.1)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.34,-.26],off:[.36,-.27],mv:[0,-0.009],plant:1}),k(.2,IF,{hand:[-.40,-.30],off:[.42,-.31],mv:[0,-0.021],plant:1}),k(.45,IF,{hand:[-.46,-.34],off:[.48,-.35],mv:[0,-0.048],rot:{head:-4},plant:1}),k(.6,IF,{hand:[-.46,-.35],off:[.48,-.36],mv:[0,-0.054],rot:{head:-5},plant:1}),k(.8,IF,{hand:[-.50,-.28],off:[.52,-.29],mv:[0,-0.048],rot:{head:-3},plant:1}),k(1.0333,IF,{hand:[-.62,.0],off:[.63,.0],mv:[0,-0.006],plant:1,e:'lin'}),k(1.2333,['castF',1],{hand:[-.68,.38],off:[.69,.38],mv:[0,0.1],e:'lin'}),k(1.3333,['castF',1],{hand:[-.60,.58],off:[.61,.58],mv:[0,0.2],e:'lin'}),k(1.5,['castF',1],{hand:[-.50,.68],off:[.51,.68],mv:[0,0.27],e:'out'}),k(1.6333,['castF',1],{hand:[-.42,.70],off:[.43,.70],mv:[0,0.18],e:'in'})]},
 {set:FA,v:'FA',keys:[PF(1.6667,[.0,.10],{hips:3},{oa:[-30,.50],elL:1,e:'lin'}),PF(1.7,[.0,-.12],{hips:-3},{oa:[-42,.50],elL:1,e:'lin'}),PF(1.8333,[.0,-.215],{hips:-7,head:-5},{oa:[-52,.50],elL:1,e:'out'}),PF(2.0667,[.0,-.195],{hips:-6,head:-6},{oa:[-56,.50],elL:1})]},
 {set:D,v:'D',keys:[k(2.1,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.06],rot:{head:-10}}),k(2.3,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.06],rot:{head:-13}}),k(2.5,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.035],rot:{head:-10}}),k(2.7,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.06],rot:{head:-13}}),k(2.9667,['atk2F',1.0],{hand:[-.18,.08],mv:[0,-.03],rot:{head:-7}})]},
 {set:F,v:'F',keys:[k(3.0,IF,{hand:[-.10,.02],mv:[0,-.01]}),k(3.5,IF)]}]},
/* 등모습: 상대는 몸 너머 오른쪽 위. 당길 때만 등 그림을 쓰고 치는 순간은 옆 그림을 빌린다 */
atk2B:{like:'atk2B',meta:{...M,grow:G(1.5)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.34,-.06]}),k(.2,IB,{hand:[.38,.20]}),k(.4,IB,{hand:[.28,.70],mv:[0,0.01],rot:{hips:0.5}}),k(.5,IB,{hand:[.22,.79],mv:[-0.005,0.015],rot:{hips:1.5}}),k(.6,IB,{hand:[.21,.80],mv:[-0.006,0.018],rot:{hips:2}}),k(.7333,IB,{hand:[.21,.80],mv:[-0.006,0.018],rot:{hips:2}}),k(.7667,IB,{hand:[.28,.74],mv:[0,0.01],rot:{hips:0},e:'in'})]},
 {set:S,v:'S',keys:[...sh(POINT,-.20,.08),k(1.3667,HEART,{hand:[.13,.02],off:[.10,-.30],mv:[-.12,-.05],rot:{hips:-9,head:-16}}),k(1.5,HEART,{hand:[.13,.035],off:[.10,-.28],mv:[-.14,-.03],rot:{hips:-7,head:-14}})]},
 {set:B,v:'B',keys:[k(1.5333,IB,{hand:[.20,-.06],mv:[0,-.01]}),k(1.8333,IB)]}]},
sweepB:{like:'atk1B',meta:{...M,grow:G(1.5)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.34,-.20],mv:[-0.005,-0.006],plant:1}),k(.2,IB,{hand:[.42,-.10],mv:[-0.015,-0.012],rot:{hips:1.5},plant:1}),k(.4,IB,{hand:[.60,.06],mv:[-0.045,-0.021],rot:{hips:5},plant:1}),k(.5,IB,{hand:[.64,.08],mv:[-0.06,-0.027],rot:{hips:7},plant:1}),k(.6,IB,{hand:[.645,.083],mv:[-0.0625,-0.0276],rot:{hips:7.5},plant:1}),k(.7333,IB,{hand:[.646,.083],mv:[-0.063,-0.0276],rot:{hips:7.5},plant:1}),k(.7667,IB,{hand:[.60,.10],mv:[-0.025,-0.021],rot:{hips:3},plant:1,e:'in'}),k(.8,IB,{hand:[.56,.16],mv:[0,-0.015],rot:{hips:0},plant:1,e:'lin'})]},
 {set:SA,v:'SA',keys:[...sh(FLICK,-.20,.08)]},
 {set:S,v:'S',keys:[k(1.1333,['atk2S',1.3],{hand:[.40,-.14],off:BK,mv:[-.10,.03]}),k(1.3667,HEART,{hand:[.13,.02],off:[.10,-.30],mv:[-.12,-.05],rot:{hips:-9,head:-16}}),k(1.5,HEART,{hand:[.13,.035],off:[.10,-.28],mv:[-.14,-.03],rot:{hips:-7,head:-14}})]},
 {set:B,v:'B',keys:[k(1.5333,IB,{hand:[.20,-.06],mv:[0,-.01]}),k(1.8333,IB)]}]},
atk1B:{like:'atk1B',meta:{...M,grow:G(1.5,.8667,1.2)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.26,-.18],mv:[0,-0.006],plant:1}),k(.2,IB,{hand:[.22,-.12],mv:[0,-0.012],plant:1}),k(.4,IB,{hand:[.16,-.06],mv:[0,-0.024],rot:{hips:-2},plant:1}),k(.5,IB,{hand:[.14,-.05],mv:[0,-0.03],rot:{hips:-3},plant:1}),k(.6,IB,{hand:[.138,-.048],mv:[0,-0.0309],rot:{hips:-3.5},plant:1}),k(.7333,IB,{hand:[.137,-.049],mv:[0,-0.0309],rot:{hips:-3.5},plant:1}),k(.7667,IB,{hand:[.26,.0],mv:[0,-0.018],rot:{hips:-1},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(PALM,-.20,.08).map(q=>({...q,hand:[q.hand[0],q.hand[1]+.15]}))/* 상대가 위쪽이라 조금 위로 */]},
 {set:B,v:'B',keys:[k(1.1,IB,{hand:[.40,.12],mv:[0,-0.009],plant:1}),k(1.28,IB,{hand:[.34,.58],mv:[0,0]}),k(1.4,IB,{hand:[.24,.78],mv:[-0.005,0.014],rot:{hips:1.5}}),k(1.5,IB,{hand:[.21,.80],mv:[-0.006,0.018],rot:{hips:2}}),k(1.5667,IB,{hand:[.24,.76],mv:[-0.0025,0.012],rot:{hips:1}}),k(1.8333,IB)]}]},
crushB:{like:'kneelS',meta:{...MC,grow:G(1.5,1.7,2.1)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.34,-.26],off:[-.38,-.24],mv:[0,-0.009],plant:1}),k(.2,IB,{hand:[.40,-.30],off:[-.44,-.28],mv:[0,-0.021],plant:1}),k(.45,IB,{hand:[.46,-.34],off:[-.50,-.32],mv:[0,-0.048],rot:{head:5},plant:1}),k(.6,IB,{hand:[.46,-.35],off:[-.50,-.33],mv:[0,-0.054],rot:{head:6},plant:1}),k(.8,IB,{hand:[.50,-.28],off:[-.54,-.26],mv:[0,-0.048],rot:{head:4},plant:1}),k(1.0333,IB,{hand:[.62,.0],off:[-.65,.02],mv:[0,-0.006],plant:1,e:'lin'}),k(1.2333,IB,{hand:[.68,.40],off:[-.70,.40],mv:[0,0.1],e:'lin'}),k(1.3333,IB,{hand:[.60,.60],off:[-.62,.60],mv:[0,0.2],e:'lin'}),k(1.5,IB,{hand:[.48,.72],off:[-.50,.70],mv:[0,0.27],e:'out'}),k(1.6333,IB,{hand:[.42,.74],off:[-.44,.72],mv:[0,0.18],e:'in'})]},
 {set:S,v:'S',keys:[...sh(PRESS,-.20,.08),...sh([ACHE(2.3),ACHE(2.5,.03),ACHE(2.7),ACHE(2.9,.02)],-.17,.08),k(3.0667,HEART,{hand:[.13,.03],mv:[-.16,.04],rot:{head:-8}})]},
 {set:B,v:'B',keys:[k(3.1,IB,{hand:[.20,-.06],mv:[0,-.01]}),k(3.5,IB)]}]},
},{/* 오른팔(다 펴면 .566): 늘 사람 팔처럼 굽는다(R4532) */
atk2F:[[.1,235,.5],[.2,205,.53],[.4,125,.49],[.5,107,.51],[.6,104,.52],[.7333,104,.52],[.7667,112,.51],[.8,150,.53],[1.5333,282,.42]],
atk1F:[[.1,242,.5],[.1667,232,.47],[1.1,300,.53],[1.28,205,.53],[1.4,125,.51],[1.5,106,.52],[1.5667,110,.51]],
sweepF:[[.1,238,.5],[.2,210,.55],[1.5333,282,.42]],
atk2B:[[.1,-55,.48],[.2,-25,.51],[.4,55,.48],[.5,72,.5],[.6,75,.51],[.7333,75,.51],[.7667,66,.5],[1.5333,-98,.42]],
atk1B:[[1.1,-22,.51],[1.28,24,.51],[1.4,56,.49],[1.5,74,.51],[1.5667,70,.5]],
sweepB:[[.8,18,.53],[1.5333,-98,.42]],
sweepS:[[.2,2,.3],[.4,70,.32],[.5,108,.34],[.6,114,.345],[.7333,114,.345],[.7667,96,.40],[.8,56,.47]],
});
