// 보라검천사(R4170)의 네 공격: atk1 찌르기 · atk2 내려베기(두 번 베기의 첫 칼) · sweep 크게 베기 · crush 떠올라 내려꽂기. poseclip.mjs 로 짓는다
const L=[10],I='idleS',k=(t,p,o={})=>({t,p,...o});
const S1=[1,10],S2=[2,10],S3=[3,10],F1=[4,11],F2=[5,11],F3=[6,11],B1=[7,12],B2=[8,12],B3=[9,12];
const M={snap:.74,hit:.86};
const UPF={k1Ra:-10,k2Ra:-8,k3Ra:-6,k4La:14,k5La:10}/* 거미 다리를 더 위로 */,CRB={thR:0,thL:0};
export const grip={1:['idleS',0],2:['atk1S',.5],3:['atk1S',.9],4:['idleF',0],5:['atk1F',.5],6:['atk1F',.9],7:['idleB',0],8:['atk1B',.6],9:['atk1B',.9]};
/* 칼 궤적: 칼날 바깥 절반이 지나간 자리에 칼날 그림의 빛깔이 남는다 */
export const extras={blade:{b:'wpn',p:[.30,-.20,.30],q:[.86,-.58,.30],v:{S:-0.068,SR:-0.059,SA:-0.030,F:-0.122,FR:-0.185,FA:0.080,B:0.047,BR:0.108,BA:0.117},window:.09,cap:.6,only:1,soft:{atk1:.55,crush:.001,cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[1.5,1.25,1.5],tail:[.85,.6,.95],strands:[{uv:[.2026,.9134,.2393,.9169],v:[.25,1],w:[.86,1],tp:.72,len:1,a:1}]}};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export default {
/* 찌르기: 칼끝을 상대에게 겨눈 채 손을 허리 뒤로 끝까지 당겼다가 온몸으로 밀어 넣는다 */
atk1S:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.3,['atk1S',.2],{hand:[-.42,-.02],blade:-6})]},
 {set:S2,v:'SR',keys:[k(.3333,['atk1S',.4],{hand:[-.50,-.02],blade:-3,mv:[.35,0]}),k(.6,['atk1S',.5],{hand:[-.64,-.02],blade:-1,mv:[.33,-.02]}),k(.7333,['atk1S',.5],{hand:[-.68,-.02],blade:0,mv:[.32,-.03]}),k(.7667,['atk1S',.55],{hand:[-.42,-.04],blade:-1,mv:[.20,-.02],e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.30,-.04],blade:-2,mv:[-.55,0]}),k(.8667,['atk1S',.8667],{hand:[.66,-.03],blade:-3,mv:[-.52,0],e:'out'}),k(1,['atk1S',1],{hand:[.62,-.06],blade:-8,mv:[-.52,0]}),k(1.3,['atk1S',1.3],{hand:[.42,-.18],blade:-22,mv:[-.50,0]})]},
 {set:S1,v:'S',keys:[k(1.3333,['atk1S',1.35],{mv:[-.46,0]}),k(1.8667,[I,0])]}]},
/* 크게 베기: 칼을 등 뒤로 곧게 뻗어 몸을 비틀었다가, 앞쪽 아래를 지나 크게 훑는다 */
sweepS:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.2333,['castS',.3],{hand:[-.55,.0],blade:-120})]},
 {set:S2,v:'SR',keys:[k(.2667,['castS',.4],{hand:[-.80,.08],blade:-165}),k(.6,['castS',.45],{hand:[-.90,.10],blade:-181,mv:[-.06,-.05]}),k(.7333,['castS',.45],{hand:[-.92,.10],blade:-184,mv:[-.08,-.07]}),k(.7667,['atk1S',.7],{hand:[-.60,-.25],blade:-135,mv:[.23,0],e:'in'})]},
 {set:S3,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.02,-.36],blade:-82,mv:[-.24,0]}),k(.8667,['atk1S',.8667],{hand:[.58,-.12],blade:-8,e:'lin',mv:[-.28,0]}),k(.9333,['atk1S',.9333],{hand:[.52,.22],blade:42,e:'out',mv:[-.28,0]}),k(1.1,['atk1S',1],{hand:[.38,.34],blade:62,mv:[-.28,0]}),k(1.3333,['atk1S',1.3],{hand:[.40,.0],blade:10,mv:[-.22,0]})]},
 {set:S1,v:'S',keys:[k(1.3667,['atk1S',1.35],{mv:[-.20,0]}),k(1.8667,[I,0])]}]},
/* 내려베기(두 번 베기의 첫 칼): 곧게 서서 칼을 머리 위로 세웠다가 내려친다 */
atk2S:{like:'atk1S',meta:M,seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.3,[I,0],{hand:[-.12,.50],blade:70,mv:[0,.04],rot:{chest:4}}),k(.6,[I,0],{hand:[-.20,.62],blade:108,mv:[-.05,.08],rot:{chest:8}}),k(.7333,[I,0],{hand:[-.22,.62],blade:114,mv:[-.06,.08],rot:{chest:9}})]},
 {set:S3,v:'SA',keys:[k(.7667,['atk2S',.7667],{hand:[.10,.52],blade:92,legs:['atk1S',.8],wing:['atk1S',.8],mv:[-.18,0]}),k(.8,['atk1S',.8],{hand:[.40,.34],blade:48,e:'lin',mv:[-.27,0]}),k(.8667,['atk1S',.8667],{hand:[.56,-.18],blade:-22,e:'lin',mv:[-.30,0]}),k(.9667,['atk1S',.9333],{hand:[.44,-.40],blade:-52,e:'out',mv:[-.30,0]}),k(1.2,['atk1S',1.2],{hand:[.36,-.34],blade:-44,mv:[-.24,0]})]},
 {set:S1,v:'S',keys:[k(1.2333,['atk1S',1.35],{mv:[-.22,0]}),k(1.7,[I,0])]}]},
/* 내려꽂기: 다리와 날개를 활짝 펴 떠올라 칼을 거꾸로 세워 들었다가 땅에 박고, 박힌 채 숨을 고른다 */
crushS:{like:'atk1S',meta:{...M,hit:1.7,snap:1.56},seg:[
 {set:S1,v:'S',keys:[k(0,[I,0]),k(.3,['form1S',.4],{mv:[0,-.06]}),k(.5667,['form1S',.8],{hand:[-.10,.06],blade:-74,mv:[0,-.03]}),k(.8,['form1S',1.2],{hand:[.16,.50],blade:-82}),k(1.4,['form1S',1.7],{hand:[.22,.66],blade:-84,mv:[0,.05]}),k(1.5667,['form1S',1.7],{hand:[.20,.70],blade:-85,mv:[-.03,.08]}),k(1.6,['form1S',1.8],{hand:[.30,.48],blade:-80,mv:[.10,-.25],e:'in'})]},
 {set:S3,v:'SA',keys:[k(1.6333,['kneelS',.9],{hand:[.36,.18],blade:-78,mv:[-.02,.35],legs:['form1S',1.7],wing:['form1S',2.0]}),k(1.7,['kneelS',.9],{legs:['atk2S',.55],e:'lin',mv:[-.20,0]}),k(1.8,['kneelS',1.0],{mv:[-.20,-.05]}),k(2.1,['kneelS',1.0],{mv:[-.20,0]}),k(2.6,['kneelS',2.0],{mv:[-.20,0]}),k(3.0,['kneelS',3.0],{mv:[-.17,0]})]},
 {set:S1,v:'S',keys:[k(3.0333,['kneelS',3.25],{mv:[-.15,0]}),k(3.4,[I,0])]}]},

/* 앞모습: 오른손이 화면 왼쪽. 찌르기는 칼을 어깨 옆에 거꾸로 끌어당김, 베기는 옆으로 곧게, 내려베기는 머리 위, 내려꽂기는 떠오름 */
atk1F:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2667,['idleF',0],{el:-1,hand:[-.46,.12],blade:-92,mv:[0,-.05],rot:{chest:-4}})]},
 {set:F2,v:'FR',keys:[k(.3,['atk1F',.4],{el:-1,hand:[-.50,.20],blade:-74,mv:[0,-.05]}),k(.6,['atk1F',.5],{el:-1,hand:[-.46,.30],blade:-60,mv:[.03,-.13],rot:{chest:-8}}),k(.7333,['atk1F',.5],{el:-1,hand:[-.47,.32],blade:-59,mv:[.04,-.15],rot:{chest:-9}}),k(.7667,['atk1F',.75],{el:-1,hand:[-.42,.20],blade:-66,mv:[.02,-.12],e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-.20,.0],blade:-82}),k(.8667,['atk1F',.8667],{hand:[-.05,-.28],blade:-88,mv:[0,-.08],e:'lin'}),k(1,['atk1F',.8667],{hand:[-.04,-.30],blade:-88,mv:[0,-.10]}),k(1.3,['atk1F',1.3])]},
 {set:F1,v:'F',keys:[k(1.3333,['atk1F',1.35]),k(1.8333,['idleF',0])]}]},
sweepF:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2333,['castF',.3],{hand:[-.52,-.02],blade:-160})]},
 {set:F2,v:'FR',keys:[k(.2667,['castF',.45],{hand:[-.72,.0],blade:-172}),k(.6,['castF',.5],{hand:[-.80,.05],blade:-186,mv:[-.05,-.06]}),k(.7333,['castF',.5],{hand:[-.82,.05],blade:-189,mv:[-.07,-.08]}),k(.7667,['atk1F',.75],{hand:[-.62,-.12],blade:-160,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-.36,-.24],blade:-128}),k(.8667,['atk1F',.8667],{hand:[-.02,-.28],blade:-78,e:'lin'}),k(.9333,['atk1F',.8667],{hand:[.10,-.27],blade:-52,e:'out'}),k(1.1,['atk1F',1],{hand:[.13,-.26],blade:-44}),k(1.3333,['atk1F',1.3],{hand:[.0,-.2],blade:-60})]},
 {set:F1,v:'F',keys:[k(1.3667,['atk1F',1.35]),k(1.8333,['idleF',0])]}]},
atk2F:{like:'atk1F',meta:M,seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.2333,['idleF',0],{el:-1,hand:[-.46,.36],blade:118,mv:[0,.03]})]},
 {set:F2,v:'FR',keys:[k(.2667,['atk1F',.4],{hand:[-.42,.50],blade:104}),k(.6,['atk1F',.5],{hand:[-.30,.64],blade:82,mv:[0,.06]}),k(.7333,['atk1F',.5],{hand:[-.28,.66],blade:78,mv:[0,.07]}),k(.7667,['atk1F',.75],{hand:[-.26,.50],blade:96,e:'in'})]},
 {set:F3,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-.36,.20],blade:150}),k(.8667,['atk1F',.8667],{hand:[-.10,-.28],blade:262,mv:[0,-.05],e:'lin'}),k(.9667,['atk1F',1],{hand:[-.04,-.34],blade:278,e:'out'}),k(1.2,['atk1F',1.2],{hand:[-.06,-.30],blade:270})]},
 {set:F1,v:'F',keys:[k(1.2333,['atk1F',1.35]),k(1.7,['idleF',0])]}]},
crushF:{like:'atk1F',meta:{...M,hit:1.7,snap:1.56},seg:[
 {set:F1,v:'F',keys:[k(0,['idleF',0]),k(.3,['idleF',0],{mv:[0,-.16],legs:['castF',.4],wing:['castF',.5]}),k(.8,['castF',1.1],{hand:[-.62,.50],blade:-86,mv:[0,.32],legs:['castF',1.2]}),k(1.4,['castF',1.3],{hand:[-.56,.58],blade:-78,mv:[0,.56],legs:['castF',1.3],rot:{thR:-14,shR:22,thL:12,shL:-20,...UPF}}),k(1.5667,['castF',1.3],{hand:[-.54,.62],blade:-76,mv:[0,.60],legs:['castF',1.3],rot:{thR:-16,shR:24,thL:14,shL:-22,...UPF}}),k(1.6,['castF',1.3],{hand:[-.34,.42],blade:-78,mv:[0,.38],legs:['castF',1.3],e:'in'})]},
 {set:F3,v:'FA',keys:[k(1.6333,['atk1F',.8],{hand:[-.18,.12],blade:-86,mv:[0,.12],legs:['atk2F',.8]}),k(1.7,['atk1F',.8667],{hand:[-.05,-.16],blade:-90,mv:[0,-.16],legs:['atk2F',.8],e:'lin'}),k(1.8,['atk1F',.8667],{hand:[-.05,-.14],blade:-90,mv:[0,-.20]}),k(2.3,['atk1F',.8667],{hand:[-.05,-.12],blade:-90,mv:[0,-.17]}),k(2.6,['atk1F',.8667],{hand:[-.05,-.13],blade:-90,mv:[0,-.20]}),k(3.0,['atk1F',1.3])]},
 {set:F1,v:'F',keys:[k(3.0333,['atk1F',1.35]),k(3.4,['idleF',0])]}]},
/* 뒷모습: 오른손이 화면 오른쪽, 상대는 오른쪽 위 */
atk1B:{like:'atk1B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.3,['idleB',0],{hand:[.10,-.16],blade:12,mv:[-.02,-.05],rot:{chest:4}})]},
 {set:B1,v:'B',keys:[k(.3333,['idleB',0],{hand:[.06,-.14],blade:16,mv:[-.03,-.07],rot:{chest:5}}),k(.6,['idleB',0],{hand:[-.08,-.06],blade:30,mv:[-.08,-.15],rot:{chest:9,...CRB}}),k(.7667,['idleB',0],{hand:[-.10,-.05],blade:32,mv:[-.09,-.17],rot:{chest:10,...CRB}})]},
 {set:B2,v:'BR',keys:[k(.8,['atk1B',.6],{hand:[.48,-.04],blade:20,mv:[.05,-.05]}),k(.8667,['atk1B',.6],{hand:[.58,-.02],blade:17,mv:[.16,-.05],rot:{chest:-10},e:'lin'}),k(1,['atk1B',.6],{hand:[.56,-.05],blade:8,mv:[.17,-.13],rot:{chest:-14}}),k(1.25,['atk1B',.6],{hand:[.52,-.12],blade:-6,mv:[.15,-.13],rot:{chest:-12}}),k(1.3,['atk1B',.5],{mv:[.10,-.10],rot:{chest:-9}})]},
 {set:B1,v:'B',keys:[k(1.3333,['atk1B',1.35]),k(1.8333,['idleB',0])]}]},
sweepB:{like:'atk1B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2333,['idleB',0],{hand:[.50,-.14],blade:-34,rot:{chest:-5}})]},
 {set:B2,v:'BR',keys:[k(.2667,['atk1B',.4],{hand:[.56,-.10],blade:-38}),k(.6,['atk1B',.5],{hand:[.60,-.18],blade:-52,mv:[-.05,-.10],rot:{chest:-11}}),k(.7333,['atk1B',.5],{hand:[.60,-.20],blade:-56,mv:[-.06,-.12],rot:{chest:-13}}),k(.7667,['atk1B',.5],{hand:[.62,-.10],blade:-24,mv:[-.02,-.10],rot:{chest:-8},e:'in'})]},
 {set:B2,v:'BR',keys:[k(.8,['atk1B',.6],{hand:[.60,.04],blade:16,mv:[.04,-.05]}),k(.8667,['atk1B',.6],{hand:[.48,.16],blade:60,mv:[.12,-.07],rot:{chest:7},e:'lin'}),k(.9333,['atk1B',.6],{hand:[.42,.22],blade:98,mv:[.13,-.13],rot:{chest:11},e:'out'}),k(1.1,['atk1B',.6],{hand:[.40,.18],blade:108,mv:[.12,-.14],rot:{chest:10}}),k(1.3333,['atk1B',.5],{hand:[.36,-.05],blade:40,mv:[.06,-.10]})]},
 {set:B1,v:'B',keys:[k(1.3667,['atk1B',1.35]),k(1.8333,['idleB',0])]}]},
atk2B:{like:'atk1B',meta:M,seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.2333,['idleB',0],{hand:[.42,.20],blade:40,mv:[0,.03]})]},
 {set:B3,v:'BA',keys:[k(.2667,['atk1B',.8667],{hand:[.40,.40],blade:62,mv:[0,-.12]}),k(.6,['atk1B',.8667],{hand:[.27,.60],blade:90,mv:[-.03,-.08]}),k(.7333,['atk1B',.8667],{hand:[.25,.61],blade:95,mv:[-.04,-.08]}),k(.7667,['atk1B',.8667],{hand:[.34,.50],blade:82,mv:[0,-.12],e:'in'})]},
 {set:B2,v:'BR',keys:[k(.8,['atk1B',.6],{hand:[.52,.44],blade:44}),k(.8667,['atk1B',.6],{hand:[.54,-.10],blade:-8,mv:[.10,-.06],rot:{chest:-8},e:'lin'}),k(.9667,['atk1B',.6],{hand:[.48,-.26],blade:-34,mv:[.12,-.14],rot:{chest:-14},e:'out'}),k(1.2,['atk1B',.5],{hand:[.44,-.26],blade:-32})]},
 {set:B1,v:'B',keys:[k(1.2333,['atk1B',1.35]),k(1.7,['idleB',0])]}]},
crushB:{like:'atk1B',meta:{...M,hit:1.7,snap:1.56},seg:[
 {set:B1,v:'B',keys:[k(0,['idleB',0]),k(.3,['idleB',0],{mv:[0,-.14],legs:['castB',.5],wing:['castB',.5]}),k(.7667,['castB',1.1],{hand:[.58,.16],blade:-62,mv:[0,.28],legs:['castB',1.3]})]},
 {set:B3,v:'BA',keys:[k(.8,['atk1B',.8667],{hand:[.60,.18],blade:-66,mv:[0,.18],legs:['castB',1.3]}),k(1.4,['atk1B',.8667],{hand:[.44,.50],blade:-80,mv:[0,.36],legs:['atk2B',.7]}),k(1.5667,['atk1B',.8667],{hand:[.44,.53],blade:-82,mv:[0,.39],legs:['atk2B',.7]}),k(1.6,['atk1B',.8667],{hand:[.46,.34],blade:-76,mv:[.03,.18],legs:['atk2B',.7],e:'in'})]},
 {set:B2,v:'BR',keys:[k(1.6333,['atk1B',.6],{hand:[.55,.06],blade:-68,mv:[.05,.08],legs:['atk2B',.7]}),k(1.7,['atk1B',.6],{hand:[.46,-.20],blade:-66,mv:[.08,-.18],rot:{chest:-10},legs:['atk2B',.7],e:'lin'}),k(1.8,['atk1B',.6],{hand:[.46,-.18],blade:-66,mv:[.08,-.22],rot:{chest:-12}}),k(2.3,['atk1B',.6],{hand:[.46,-.16],blade:-66,mv:[.08,-.19],rot:{chest:-10}}),k(2.6,['atk1B',.6],{hand:[.46,-.17],blade:-66,mv:[.08,-.22],rot:{chest:-12}}),k(3.0,['atk1B',.5])]},
 {set:B1,v:'B',keys:[k(3.0333,['atk1B',1.35]),k(3.4,['idleB',0])]}]},
};
