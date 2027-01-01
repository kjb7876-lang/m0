// 전쟁관리자(R4474)의 네 공격. 성격은 '행진하는 발, 기계 팔의 되감기': 발은 제자리에서 같은 자국을 밟고, 창이 달린 기계 팔은 태엽처럼 감겼다가 풀린다. 치고 나면 팔이 온 길을 되짚어 감긴다
//  atk2 창 팔을 머리 뒤로 감아 올렸다가 내리꽂듯 벤다 · sweep 팔을 등 뒤로 곧게 뻗고 낮게 웅크렸다가 바닥을 훑어 올린다 · atk1 창을 어깨에 메듯 겨누고 물러났다가 곧게 찌르고, 이어 내려벤다 · crush 창을 곧게 세워 들고 제자리를 두 번 밟은 뒤, 뛰어올라 창을 거꾸로 내리꽂는다
import {arms} from './arms.mjs';
const k=(t,p,o={})=>({t,p,...o});
const S=[1],SP=[2],SA=[3],SR=[4],F=[5],FP=[6],FA=[7],B=[8],BA=[10];
const M={snap:.74,hit:.8667},MC={...M,hit:1.7,snap:1.56},IS=['idleS',0],IF=['idleF',0],IB=['idleB',0];
export const reach=1;
export const grow=['wpn'],join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']},ends=[];
const G=(w,h=.8667,e=1.4)=>({wpn:[[0,1],[h-.12,1.02],[h,w],[h+.15,w],[e-.05,1]]});
const sh=(K,x,y=0)=>K.map(q=>({...q,mv:[(q.mv?.[0]||0)+x,(q.mv?.[1]||0)+y]}));
const SLASH=[k(.8,['atk1S',.8],{hand:[.30,.60],blade:62,mv:[0.030,.02],e:'lin'}),k(.8333,['atk1S',.84],{hand:[.58,.26],blade:12,mv:[0.070,.0],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.52,-.20],blade:-34,mv:[0.070,-.05],e:'lin'}),k(.9667,['atk1S',.9],{hand:[.46,-.40],blade:-47,mv:[0.090,-.09],rot:{head:5},e:'out'}),k(1.1,['atk1S',.9],{hand:[.48,-.38],blade:-45,mv:[0.080,-.08],rot:{head:7}})];
const MOW=[k(.8333,['atk1S',1.0],{hand:[.16,-.60],blade:300,mv:[0.090,-.08],e:'lin'}),k(.8667,['atk1S',1.0],{hand:[.66,-.34],blade:346,mv:[0.170,-.08],e:'lin'}),k(.9333,['atk1S',1.05],{hand:[.74,-.02],blade:372,mv:[0.190,-.05],rot:{hips:3},e:'out'}),k(1.1,['atk1S',1.05],{hand:[.66,.24],blade:396,mv:[0.180,-.04],rot:{hips:5,head:-4}})];
const LANCE=[k(.8,['atk1S',.8],{hand:[.20,.14],blade:6,mv:[-0.030,-.02],e:'lin'}),k(.8333,['atk1S',.84],{hand:[.52,.08],blade:1,mv:[-0.030,-.03],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.70,.03],blade:-3,mv:[-0.050,-.05],e:'lin'}),k(.9667,['atk1S',.9],{hand:[.70,.0],blade:-5,mv:[-0.030,-.07],rot:{head:4},e:'out'}),k(1.0667,['atk1S',.9],{hand:[.62,-.02],blade:-3,mv:[-0.030,-.05],rot:{head:4}})];
const STAB=[k(1.6667,['form2S',1.5],{hand:[.50,.42],blade:40,mv:[.20,.26],e:'lin'}),k(1.7,['form2S',1.5],{hand:[.66,-.16],blade:322,mv:[.34,-.02],e:'lin'}),k(1.8333,['form2S',1.5],{hand:[.64,-.27],blade:324,mv:[.34,-.10],rot:{hips:-3,head:4},e:'out'}),k(1.9667,['form2S',1.5],{hand:[.64,-.26],blade:323,mv:[.34,-.09],rot:{hips:-3,head:6}})];
/* 꽂힌 창을 태엽 감듯 한 눈금씩 뽑는다 */
const WIND=[k(2.16,['form2S',1.5],{hand:[.64,-.27],blade:324,mv:[.34,-.10],rot:{hips:-4,head:-2}}),k(2.3,['form2S',1.5],{hand:[.58,-.20],blade:317,mv:[.28,-.06],rot:{hips:-1,head:2}}),k(2.45,['form2S',1.5],{hand:[.60,-.24],blade:320,mv:[.30,-.09],rot:{hips:-3,head:-2}}),k(2.65,['form2S',1.5],{hand:[.50,-.16],blade:308,mv:[.22,-.03],rot:{hips:1,head:2}})];
const UP=(t,d=0)=>k(t,['form1S',1.4],{hand:[-.44-d*.2,.95],blade:148+d*40,off:[.30,-.16],mv:[-.08-d*.1,.0],rot:{hips:3,head:-10}});
const AIM=(t,d=0)=>k(t,['atk1S',.6],{blade:84+d*60,mv:[.06-d,-.05],rot:{head:-3}});
/* 제자리 행진: 왼발, 오른발. 창은 곧게 세워 든다 */
const MARCH=(I,h,x=1,d=0)=>[k(0,I),k(.1,I,{hand:[h[0]-.05*x,h[1]-.20],blade:x>0?140:20,mv:[0,-.02],plant:1}),k(.2,I,{hand:[h[0],h[1]-.04],blade:x>0?98:82,mv:[.01,.0],plant:1,ft:{L:[.02,.17]}}),k(.3333,I,{hand:h,blade:92,mv:[0,-.05-d],plant:1}),k(.4667,I,{hand:[h[0],h[1]+.04],blade:90,mv:[-.01,-d*.8],plant:1,ft:{R:[.04,.17]}}),k(.6,I,{hand:h,blade:92,mv:[0,-.06-d],plant:1}),k(.9,I,{hand:[h[0],h[1]-.02],blade:93,mv:[0,-.10-d],rot:{head:-4},plant:1})];
const MOVES={
atk2S:{like:'atk2S',meta:{...M,grow:G(1.06)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{hand:[-.54,-.36],blade:222,mv:[-.01,-.02],plant:1}),k(.15,IS,{blade:210,mv:[-.025,-.02],plant:1}),k(.2,IS,{hand:[-.68,-.08],blade:198,mv:[-.04,-.02],plant:1}),k(.4,['form1S',1.4],{hand:[-.56,.80],blade:150,off:[.32,-.20],mv:[-.06,-.01],rot:{hips:2,head:-10}}),UP(.5),UP(.6,.1),UP(.7333,.11),k(.7667,['form1S',1.4],{hand:[-.16,1.0],blade:112,off:[.24,-.10],mv:[-.02,.0],rot:{hips:0,head:-12},e:'in'})]},
 {set:SA,v:'SA',keys:[...SLASH,k(1.35,['atk1S',.9],{hand:[.42,-.34],blade:-50,mv:[.10,-.03],rot:{head:5}})]},
 {set:S,v:'S',keys:[k(1.3833,IS,{hand:[.22,-.46],blade:-62,mv:[.10,-.06],rot:{hips:-4},plant:1}),k(1.6,IS,{hand:[-.16,-.56],blade:-100,mv:[.03,-.03],plant:1}),k(1.8333,IS)]}]},
sweepS:{like:'atk1S',meta:{...M,grow:G(1.15)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{hand:[-.54,-.36],blade:222,mv:[-.01,-.05],plant:1}),k(.2,IS,{hand:[-.66,-.24],blade:204,mv:[-.04,-.11],rot:{hips:-3},plant:1}),k(.4,IS,{hand:[-.78,-.02],blade:184,mv:[-.10,-.21],rot:{hips:-9,head:8},plant:1}),k(.5,IS,{hand:[-.80,.03],blade:179,mv:[-.12,-.24],rot:{hips:-11,head:10},plant:1}),k(.6,IS,{hand:[-.80,.035],blade:178.5,mv:[-.123,-.243],rot:{hips:-11,head:10},plant:1}),k(.7333,IS,{hand:[-.80,.037],blade:178,mv:[-.125,-.245],rot:{hips:-11,head:10},plant:1}),k(.7667,IS,{hand:[-.72,-.26],blade:206,mv:[-.06,-.23],rot:{hips:-11,head:8},plant:1,e:'in'}),k(.8,IS,{hand:[-.36,-.56],blade:248,mv:[.02,-.20],rot:{hips:-10,head:8},plant:1,e:'lin'})]},
 {set:SR,v:'SR',keys:[...MOW,k(1.35,['atk1S',1.25],{hand:[.52,.06],blade:376,mv:[.06,.0]})]},
 {set:S,v:'S',keys:[k(1.3833,IS,{hand:[.34,-.16],blade:350,mv:[.06,-.05],rot:{hips:-3},plant:1}),k(1.58,IS,{hand:[-.08,-.56],blade:276,mv:[.02,-.03],plant:1}),k(1.8333,IS)]}]},
atk1S:{like:'atk1S',meta:{...M,grow:G(1.06,.8667,1.2)},seg:[
 {set:S,v:'S',keys:[k(0,IS),k(.1,IS,{hand:[-.52,-.34],blade:214,mv:[-.02,-.04],plant:1}),k(.1667,IS,{hand:[-.60,-.14],blade:180,mv:[-.05,-.07],plant:1})]},
 {set:SP,v:'SP',keys:[k(.2,['atk1S',.3],{blade:96,mv:[.04,.0]}),k(.4,['atk1S',.5],{blade:86,mv:[.07,-.03],rot:{head:-2}}),AIM(.5),AIM(.6,.03),AIM(.7333,.033),k(.7667,['atk1S',.6],{blade:62,mv:[.16,-.04],e:'in'})]},
 {set:SA,v:'SA',keys:[...LANCE]},
 {set:S,v:'S',keys:[k(1.1,IS,{hand:[.40,-.02],blade:4,mv:[.10,-.07],rot:{hips:-6},plant:1}),k(1.28,['form1S',1.4],{hand:[.0,.76],blade:74,off:[.32,-.20],mv:[-.01,-.02],rot:{head:-10}}),k(1.4,['form1S',1.4],{hand:[-.36,.95],blade:132,off:[.30,-.16],mv:[-.06,.0],rot:{hips:2,head:-10}}),UP(1.5),k(1.5667,['form1S',1.4],{hand:[-.46,.92],blade:150,off:[.30,-.17],mv:[-.08,.0],rot:{hips:3,head:-9}}),k(1.7,IS,{blade:0,mv:[-.02,-.01],plant:1}),k(1.8333,IS)]}]},
crushS:{like:'kneelS',meta:{...MC,grow:G(1.2,1.7,2.1)},seg:[
 {set:S,v:'S',keys:[...MARCH(IS,[.62,-.06],1),k(1.0667,IS,{hand:[.56,.20],blade:104,mv:[.0,-.04],e:'lin',plant:1}),k(1.2333,IS,{hand:[.36,.66],blade:150,mv:[.02,.26],rot:{thL:20,shL:-34,thR:8,shR:-20},e:'lin'}),k(1.3333,IS,{hand:[.16,.92],blade:206,mv:[.04,.42],rot:{thL:30,shL:-52,thR:12,shR:-34},e:'lin'}),k(1.5,IS,{hand:[.04,1.02],blade:248,mv:[.06,.54],rot:{hips:3,head:-4,thL:36,shL:-62,thR:14,shR:-42},e:'out'}),k(1.6333,IS,{hand:[.24,.86],blade:262,mv:[.14,.40],rot:{hips:-4,head:0,thL:24,shL:-44,thR:10,shR:-34},e:'in'})]},
 {set:SR,v:'SR',keys:[...STAB,...WIND]},
 {set:S,v:'S',keys:[k(2.6833,IS,{hand:[.20,-.36],blade:284,mv:[.16,-.12],rot:{hips:-5},plant:1}),k(3.0,IS,{hand:[-.14,-.56],blade:258,mv:[.05,-.05],rot:{hips:-2},plant:1}),k(3.5,IS)]}]},
/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:{...M,grow:G(1.3)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.50,-.30],blade:212,mv:[0,-.01],plant:1}),k(.2,IF,{hand:[-.62,.0],blade:170,mv:[.01,-.01],plant:1}),k(.4,['castF',.5],{hand:[-.42,.68],blade:92,mv:[.02,.0]}),k(.5,['castF',.5],{hand:[-.26,.80],blade:66,mv:[.03,.0]}),k(.6,['castF',.5],{hand:[-.25,.81],blade:64,mv:[.03,.0]}),k(.7333,['castF',.5],{hand:[-.25,.81],blade:64,mv:[.03,.0]}),k(.7667,['castF',.5],{hand:[-.14,.78],blade:48,mv:[.02,.0],e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[.10,.52],blade:10,mv:[0.060,-0.15],e:'lin'}),k(.8333,['atk1F',.8667],{hand:[.30,.10],blade:-42,mv:[0.080,-0.21],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.28,-.30],blade:-72,mv:[0.100,-0.27],e:'lin'}),k(.9667,['atk1F',.8667],{hand:[.29,-.38],blade:-72,mv:[0.100,-0.30],e:'out'}),k(1.1,['atk1F',.8667],{hand:[.29,-.37],blade:-72,mv:[0.100,-0.29]}),k(1.35,['atk1F',1.1],{hand:[.22,-.34],blade:-78,mv:[0.040,-0.21]})]},
 {set:F,v:'F',keys:[k(1.3833,IF,{hand:[-.10,-.46],blade:-100,mv:[.02,-.04],plant:1}),k(1.8333,IF)]}]},
sweepF:{like:'atk1F',meta:{...M,grow:G(1.25)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.48,-.34],blade:224,mv:[.01,-.03],plant:1}),k(.2,IF,{hand:[-.62,-.22],blade:206,mv:[.03,-.07],rot:{hips:-3},plant:1}),k(.4,IF,{hand:[-.74,-.02],blade:184,mv:[.08,-.11],rot:{hips:-8,head:6},plant:1}),k(.5,IF,{hand:[-.76,.02],blade:179,mv:[.10,-.13],rot:{hips:-10,head:8},plant:1}),k(.6,IF,{hand:[-.76,.024],blade:178.6,mv:[.102,-.132],rot:{hips:-10,head:8},plant:1}),k(.7333,IF,{hand:[-.76,.026],blade:178.4,mv:[.103,-.133],rot:{hips:-10,head:8},plant:1}),k(.7667,IF,{hand:[-.70,-.22],blade:200,mv:[.06,-.13],rot:{hips:-6,head:5},plant:1,e:'in'}),k(.8,IF,{hand:[-.50,-.46],blade:232,mv:[.01,-.12],rot:{hips:-1},plant:1,e:'lin'})]},
 {set:FA,v:'FA',keys:[k(.8333,['atk1F',.8667],{hand:[-.24,-.50],blade:252,mv:[.24,-0.30],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.10,-.50],blade:280,mv:[.22,-0.32],e:'lin'}),k(.9333,['atk1F',.8667],{hand:[.44,-.32],blade:320,mv:[.18,-0.33],rot:{hips:3},e:'out'}),k(1.1,['atk1F',.8667],{hand:[.50,-.16],blade:338,mv:[.17,-0.33],rot:{hips:4}}),k(1.35,['atk1F',1.1],{hand:[.24,-.36],blade:300,mv:[.16,-0.27]})]},
 {set:F,v:'F',keys:[k(1.3833,IF,{hand:[.06,-.44],blade:288,mv:[.01,-.04],plant:1}),k(1.8333,IF)]}]},
atk1F:{like:'atk1F',meta:{...M,grow:G(1.3,.8667,1.2)},seg:[
 {set:F,v:'F',keys:[k(0,IF),k(.1,IF,{hand:[-.46,-.24],blade:232,mv:[0,-.02],plant:1}),k(.1667,IF,{hand:[-.50,-.06],blade:236,mv:[0,-.03],plant:1})]},
 {set:FP,v:'FP',keys:[k(.2,['atk1F',.3],{blade:150,mv:[.04,-.02]}),k(.4,['atk1F',.5],{blade:140,mv:[.05,-.02]}),k(.5,['atk1F',.6],{blade:142,mv:[.06,-.01]}),k(.6,['atk1F',.6],{blade:143,mv:[.06,-.01]}),k(.7333,['atk1F',.6],{blade:143,mv:[.06,-.01]}),k(.7667,['atk1F',.6],{blade:120,mv:[.06,-.03],e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk1F',.8667],{hand:[.12,.06],blade:330,mv:[0.100,-0.17],e:'lin'}),k(.8333,['atk1F',.8667],{hand:[.24,-.22],blade:302,mv:[0.120,-0.25],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[.30,-.40],blade:292,mv:[0.130,-0.31],e:'lin'}),k(.9667,['atk1F',.8667],{hand:[.30,-.42],blade:291,mv:[0.130,-0.33],e:'out'}),k(1.0667,['atk1F',.9],{hand:[.24,-.38],blade:289,mv:[0.120,-0.29]})]},
 {set:F,v:'F',keys:[k(1.1,IF,{hand:[-.26,-.36],blade:250,mv:[.02,-.05],plant:1}),k(1.28,IF,{hand:[-.60,.12],blade:160,mv:[.02,-.01],plant:1}),k(1.4,['castF',.5],{hand:[-.42,.68],blade:92,mv:[.02,.0]}),k(1.5,['castF',.5],{hand:[-.27,.79],blade:68,mv:[.03,.0]}),k(1.5667,['castF',.5],{hand:[-.30,.77],blade:74,mv:[.03,.0]}),k(1.7,IF,{blade:0,mv:[-.02,-.01],plant:1}),k(1.8333,IF)]}]},
crushF:{like:'kneelS',meta:{...MC,grow:G(1.3,1.7,2.1)},seg:[
 {set:F,v:'F',keys:[...MARCH(IF,[-.46,.16],1,.10),k(1.0667,IF,{hand:[-.50,.30],blade:104,mv:[0,-.06],plant:1,e:'lin'}),k(1.2333,['castF',.5],{hand:[-.52,.58],blade:150,mv:[0,.20],rot:{thL:-10,thR:10},e:'lin'}),k(1.3333,['castF',.5],{hand:[-.34,.84],blade:214,mv:[0,.36],rot:{thL:-12,thR:12},e:'lin'}),k(1.5,['castF',.5],{hand:[-.32,.88],blade:250,mv:[0,.46],rot:{thL:-14,thR:14},e:'out'}),k(1.6333,['castF',.5],{hand:[-.22,.78],blade:262,mv:[0,.30],rot:{thL:-10,thR:10},e:'in'})]},
 {set:FA,v:'FA',keys:[k(1.6667,['atk1F',.8667],{hand:[.20,.16],blade:340,mv:[0.120,.08],e:'lin'}),k(1.7,['atk1F',.8667],{hand:[.30,-.34],blade:293,mv:[0.130,-.24],e:'lin'}),k(1.8333,['atk1F',.8667],{hand:[.31,-.40],blade:291,mv:[0.130,-.32],e:'out'}),k(2.16,['atk1F',.8667],{hand:[.31,-.39],blade:291,mv:[0.130,-.31],rot:{head:-4}}),k(2.3,['atk1F',.8667],{hand:[.27,-.33],blade:287,mv:[0.120,-.26],rot:{head:2}}),k(2.45,['atk1F',.8667],{hand:[.30,-.37],blade:290,mv:[0.130,-.30],rot:{head:-3}}),k(2.65,['atk1F',1.0],{hand:[.20,-.32],blade:282,mv:[0.100,-.18]})]},
 {set:F,v:'F',keys:[k(2.6833,IF,{hand:[-.14,-.42],blade:256,mv:[.02,-.07],plant:1}),k(3.5,IF)]}]},
/* 등모습: 상대는 몸 너머 오른쪽 위. 당길 때만 등 그림을 쓰고 치는 순간은 옆 그림을 빌린다 */
atk2B:{like:'atk2B',meta:{...M,grow:G(1.15)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.46,-.30],blade:-34,mv:[0,-.01],plant:1}),k(.2,IB,{hand:[.60,.0],blade:12,mv:[-.01,-.01],plant:1}),k(.4,['castB',.5],{hand:[.40,.66],blade:90,mv:[-.03,.0]}),k(.5,['castB',.5],{hand:[.24,.78],blade:126,mv:[-.05,.0]}),k(.6,['castB',.5],{hand:[.23,.785],blade:128,mv:[-.05,.0]}),k(.7333,['castB',.5],{hand:[.23,.787],blade:128,mv:[-.05,.0]}),k(.7667,['castB',.5],{hand:[.32,.76],blade:100,mv:[-.02,.0],e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(SLASH,-.20,.08),k(1.3333,['atk1S',.9],{hand:[.42,-.34],blade:-50,mv:[-.10,.04],rot:{head:5}})]},
 {set:B,v:'B',keys:[k(1.3667,IB,{hand:[.40,-.36],blade:-40,mv:[.02,-.04],plant:1}),k(1.8333,IB)]}]},
sweepB:{like:'atk1B',meta:{...M,grow:G(1.15)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.28,-.46],blade:-76,mv:[-.01,-.04],plant:1}),k(.2,IB,{hand:[.20,-.52],blade:-96,mv:[-.03,-.08],rot:{hips:3},plant:1}),k(.4,IB,{hand:[-.02,-.58],blade:-138,mv:[-.08,-.13],rot:{hips:9,head:-6},plant:1}),k(.5,IB,{hand:[-.08,-.58],blade:-148,mv:[-.10,-.15],rot:{hips:12,head:-8},plant:1}),k(.6,IB,{hand:[-.084,-.58],blade:-149,mv:[-.102,-.152],rot:{hips:12,head:-8},plant:1}),k(.7333,IB,{hand:[-.086,-.58],blade:-149,mv:[-.103,-.153],rot:{hips:12,head:-8},plant:1}),k(.7667,IB,{hand:[.02,-.60],blade:-128,mv:[-.06,-.15],rot:{hips:8,head:-4},plant:1,e:'in'}),k(.8,IB,{hand:[.18,-.60],blade:-98,mv:[-.02,-.13],rot:{hips:3},plant:1,e:'lin'})]},
 {set:SR,v:'SR',keys:[...sh(MOW,-.20,.08),k(1.3333,['atk1S',1.25],{hand:[.52,.06],blade:376,mv:[-.14,.07]})]},
 {set:B,v:'B',keys:[k(1.3667,IB,{hand:[.46,-.20],blade:0,mv:[.02,-.04],plant:1}),k(1.8333,IB)]}]},
atk1B:{like:'atk1B',meta:{...M,grow:G(1.06,.8667,1.2)},seg:[
 {set:B,v:'B',keys:[k(0,IB),k(.1,IB,{hand:[.40,-.26],blade:-20,mv:[-.01,-.03],plant:1}),k(.2,IB,{hand:[.44,-.08],blade:24,mv:[-.02,-.05],plant:1}),k(.4,IB,{hand:[.40,.14],blade:44,mv:[-.06,-.09],rot:{hips:4},plant:1}),k(.5,IB,{hand:[.38,.18],blade:46,mv:[-.08,-.11],rot:{hips:5},plant:1}),k(.6,IB,{hand:[.378,.184],blade:46,mv:[-.082,-.112],rot:{hips:5},plant:1}),k(.7333,IB,{hand:[.376,.186],blade:46,mv:[-.083,-.113],rot:{hips:5},plant:1}),k(.7667,IB,{hand:[.44,.18],blade:34,mv:[-.05,-.09],rot:{hips:2},plant:1,e:'in'})]},
 {set:SA,v:'SA',keys:[...sh(LANCE,-.20,.08)]},
 {set:B,v:'B',keys:[k(1.1,IB,{hand:[.52,.0],blade:14,mv:[.01,-.05],plant:1}),k(1.28,['castB',.5],{hand:[.52,.50],blade:62,mv:[-.01,-.01]}),k(1.4,['castB',.5],{hand:[.34,.72],blade:106,mv:[-.03,.0]}),k(1.5,['castB',.5],{hand:[.24,.78],blade:126,mv:[-.05,.0]}),k(1.5667,['castB',.5],{hand:[.26,.77],blade:122,mv:[-.05,.0]}),k(1.7,IB,{blade:0,mv:[-.02,-.01],plant:1}),k(1.8333,IB)]}]},
crushB:{like:'kneelS',meta:{...MC,grow:G(1.2,1.7,2.1)},seg:[
 {set:B,v:'B',keys:[...MARCH(IB,[.12,.16],-1,.09),k(1.0667,IB,{hand:[.18,.30],blade:80,mv:[0,-.06],plant:1,e:'lin'}),k(1.2333,['castB',.5],{hand:[.28,.56],blade:40,mv:[0,.20],rot:{thL:-10,thR:10},e:'lin'}),k(1.3333,['castB',.5],{hand:[.24,.72],blade:-20,mv:[0,.36],rot:{thL:-12,thR:12},e:'lin'}),k(1.5,['castB',.5],{hand:[.20,.80],blade:-58,mv:[0,.48],rot:{thL:-14,thR:14},e:'out'}),k(1.6333,['castB',.5],{hand:[.26,.68],blade:-64,mv:[-.02,.36],rot:{thL:-10,thR:10},e:'in'})]},
 {set:SR,v:'SR',keys:[...sh(STAB,-.20,.08),...sh(WIND,-.19,.08)]},
 {set:B,v:'B',keys:[k(2.6833,IB,{hand:[.34,-.40],blade:-50,mv:[.02,-.08],plant:1}),k(3.5,IB)]}]},
};
/* 두 팔의 표(R4532): [때, 어깨에서 손을 본 방향, 길이, 창의 각]. 창은 팔뚝에 달린 것이라 늘 팔뚝이 뻗은 쪽에서 30도 안으로만 꺾인다 */
const hold=(a,n,b,T=[.5,.6,.7333])=>T.map((t,i)=>[t,a+i*.3,n,b+i*.4]);
const ARM={
atk2S:[[.1,212,.77,218],[.15,196,.785,202],[.2,172,.785,178],[.4,126,.785,128],...hold(112,.785,120),[.7667,94,.76,98],[1.3833,-62,.74,-60],[1.6,-98,.77,-104]],
sweepS:[[.1,226,.77,230],[.2,208,.78,210],[.4,188,.78,186],...hold(183,.785,180),[.7667,206,.78,209],[.8,240,.77,246],[1.3833,-26,.75,-16],[1.58,-82,.76,-84]],
atk1S:[[.1,218,.77,216],[.1667,190,.75,172],[1.1,-6,.76,4],[1.28,76,.785,80],[1.4,104,.785,112],[1.5,112,.785,121],[1.5667,112,.785,120],[1.7,182,.785,190]],
crushS:[[.1,-62,.77,-56],[.2,-2,.76,8],[.3333,52,.785,68],[.4667,58,.785,76],[.6,52,.785,68],[.9,50,.785,66],[1.0667,62,.785,76],[1.2333,92,.785,104],[1.3333,106,.785,118],[1.5,112,.785,126],[1.6333,92,.76,98],[2.6833,-60,.74,-56],[3.0,-94,.77,-100]],
atk2F:[[.1,216,.785,214],[.2,172,.785,170],[.4,124,.785,118],...hold(108,.785,102),[.7667,94,.785,86],[1.3833,262,.76,252]],
sweepF:[[.1,226,.797,226],[.2,206,.797,205],[.4,185,.797,183],...hold(181,.797,179),[.7667,206,.797,208],[.8,238,.797,242],[1.3833,262,.797,256]],
atk1F:[[.1,224,.785,226],[.1667,186,.785,186],[1.1,226,.785,222],[1.28,166,.785,160],[1.4,124,.785,117],[1.5,109,.785,103],[1.5667,111,.785,105],[1.7,178,.785,178]],
crushF:[[.1,214,.785,212],[.2,178,.785,174],[.3333,146,.785,136],[.4667,139,.78,130],[.6,145,.785,136],[.9,142,.785,133],[1.0667,132,.785,124],[1.2333,114,.785,106],[1.3333,102,.785,93],[1.5,94,.785,84],[1.6333,80,.785,68],[2.6833,258,.76,252]],
atk2B:[[.1,-40,.785,-34],[.2,6,.785,12],[.4,54,.785,62],...hold(70,.785,82),[.7667,58,.785,66],[1.3667,-44,.76,-40]],
sweepB:[[.1,-82,.785,-76],[.2,-100,.76,-102],[.4,-122,.76,-130],...hold(-128,.76,-138).map(([t,a,n,b])=>[t,a,n,b]),[.7667,-108,.785,-112],[.8,-84,.785,-84],[1.3667,-24,.76,-10]],
atk1B:[[.1,-52,.785,-44],[.2,-12,.785,-2],[.4,18,.785,30],...hold(22,.785,35),[.7667,14,.785,22],[1.1,-2,.785,8],[1.28,38,.785,46],[1.4,60,.785,70],[1.5,70,.785,82],[1.5667,69,.785,80],[1.7,4,.785,14]],
crushB:[[.1,-34,.785,-28],[.2,14,.785,22],[.3333,46,.785,58],[.4667,52,.785,66],[.6,46,.785,58],[.9,48,.785,60],[1.0667,58,.785,70],[1.2333,78,.785,90],[1.3333,92,.785,104],[1.5,98,.785,112],[1.6333,80,.785,88],[2.6833,-46,.76,-44]],
};
const near=(x,p)=>x+360*Math.round((p-x)/360);
for(const [c,T] of Object.entries(ARM)){const K=MOVES[c].seg.flatMap(g=>g.keys);for(const [t,,,b] of T){const q=K.find(q=>Math.abs(q.t-t)<1e-3);if(!q)throw Error(c+' '+t);q.blade=b;}let p={S:229,F:230,B:-51}[c.at(-1)];for(const q of K)if(q.blade!=null)p=q.blade=near(q.blade,p);}
const SIDE={sweepF:Object.fromEntries([.1,.2,.4,.5,.6,.7333].map(t=>[t,-1]).concat([[.7667,1],[.8,1]])),atk1S:{1.7:1},atk1F:{1.1:-1,1.7:1},atk1B:{1.7:-1},crushB:{.1:1}};
const LEFT={atk1S:{1.28:[-62,.46],1.4:[-60,.46],1.5:[-58,.46],1.5667:[-60,.46],1.7:[-66,.47]},atk2S:{.4:[-62,.46],.5:[-60,.46],.6:[-60,.46],.7333:[-60,.46],.7667:[-52,.44]}};/* 왼팔은 굽지 않고 낮게 벌려 균형만 잡는다 */
export default arms(MOVES,Object.fromEntries(Object.entries(ARM).map(([c,T])=>[c,T.map(([t,a,n])=>[t,a,n,...(LEFT[c]?.[t]||[null,null]),SIDE[c]?.[t]])])));
