// 오만의 폐허핵(R4421)의 네 공격: atk1 두 주먹을 머리 위로 들었다 바닥까지 내려찍기 · atk2 한 팔을 뒤로 끌었다 넓게 후리기 · jab 웅크려 당겼다 곧게 지르기(두 번 치기의 첫 주먹) · crush 가슴의 핵을 끌어안고 달구다 솟구쳐 온몸으로 찍기
//  땅에서 튀는 돌(ck0~11)은 gnd 로 옛 내려찍기의 것을 닿는 때에 맞춰 옮긴다
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',S=[1],SR=[2],SM=[3],SA=[4],H=[13],F=[5],FR=[6],FM=[7],FA=[8],B=[9],BR=[10],BM=[11],BA=[12];
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.62}/* 솟구치는 동안에는 자국을 세우지 않는다 */;
const HOT={glo:[[0,0],[.25,0],[.6,.45],[1.1,.8],[1.5,1.05],[1.62,1.1],[1.7,0],[3.5,0]],drk:[[0,0],[1.68,0],[1.72,1],[2.9,1],[3.2,0],[3.5,0]]}/* 핵이 달아오르다가 내리찍은 뒤 꺼진다(빈틈) */;
export const nat={},gndB=/^ck\d/;
// 주먹이 지나간 자리에 남는 핵빛 자국: p→q 는 손목에서 주먹 끝, v = 그림마다 주먹이 그려진 기울기의 차이(라디안, 묶음 3 기준)
export const extras={blade:{b:'handR',solo:1,p:[.03,-.03,.24],q:[.26,-.25,.24],v:{S:-.19,SR:-.41,SA:.14,F:.02,FR:-.44,FM:-.8,FA:.4,B:-.9,BR:-.6,BM:-.2,BA:-.3},window:.085,cap:.52,only:1,since:1,soft:{cast:.001,walk:.001,idle:.001,hit:.001,death:.001,greet:.001,form1:.001,form2:.001,kneel:.001},head:[.95,1.0,1.02],tail:[.34,.50,.62],strands:[{uv:[.3081,.7115,.3208,.7177],v:[.30,1],w:[.92,1],tp:.72,len:1,a:.8},{uv:[.3081,.7115,.3208,.7177],v:[.0,.30],w:[.80,.92],tp:.62,len:.65,a:.3}]}};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['jabS','crushS'],duelF:['jabF','crushF'],duelB:['jabB','crushB']};
export default {
/* 내려찍기: 두 주먹을 머리 위로 모아 들고 몸을 뒤로 젖혔다가 엎드리며 찍는다. 가장 높은 예고 */
atk1S:{like:'atk1S',gnd:'atk1S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.1667,['atk1S',.2])]},
 {set:SR,v:'SR',keys:[k(.2,['atk1S',.34]),k(.3667,['atk1S',.55],{hand:[-.50,.62],off:[.18,.80]}),k(.6,['atk1S',.7],{hand:[-.60,.68],off:[.06,.94],mv:[-.03,.02],plant:1}),k(.7333,['atk1S',.7],{hand:[-.63,.67],off:[.03,.95],mv:[-.06,.03],plant:1}),k(.7667,['atk1S',.7],{hand:[-.44,.82],off:[.18,.95],mv:[.0,.05],e:'in'})]},
 {set:SM,v:'SM',keys:[k(.8,['atk1S',.8],{hand:[.56,.44],off:[.78,.40],mv:[.0,.04],e:'lin'}),k(.8333,['atk1S',.8],{hand:[.66,.0],off:[.80,-.02],mv:[.04,-.12],e:'lin'})]},
 {set:SA,v:'SA',keys:[k(.8667,['atk1S',.8667],{e:'lin'}),k(.9667,['atk1S',.94],{e:'out'}),k(1.4,['atk1S',1.3])]},
 {set:SM,v:'SM',keys:[k(1.4333,['atk1S',1.54]),k(1.5667,['atk1S',1.64])]},
 {set:S,v:'S',keys:[k(1.6,['atk1S',1.7]),k(1.8333,[I,0])]}]},
/* 후리기: 오른팔을 등 뒤로 길게 끌며 앉았다가 바닥을 스쳐 앞을 넓게 후려 올린다. 가장 넓은 예고 */
atk2S:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['atk2S',.3],{hand:[-.86,-.36],off:[.40,-.36],mv:[-.03,-.03],plant:1}),k(.4,['atk2S',.6],{hand:[-1.10,-.12],off:[.56,-.12],mv:[-.08,-.08],plant:1}),k(.6,['atk2S',.7],{hand:[-1.17,-.02],off:[.62,.0],mv:[-.12,-.12],plant:1}),k(.7333,['atk2S',.7],{hand:[-1.18,.0],off:[.63,.02],mv:[-.14,-.13],plant:1}),k(.7667,['atk2S',.7],{hand:[-.96,-.36],off:[.44,-.10],mv:[-.05,-.12],plant:1,e:'in'})]},
 {set:SM,v:'SM',keys:[k(.8,['atk2S',.8],{hand:[-.10,-.66],off:[.30,-.20],mv:[.0,-.08],plant:1,e:'lin'}),k(.8333,['atk2S',.84],{hand:[.44,-.52],off:[.02,-.24],mv:[.05,-.06],plant:1,e:'lin'}),k(.8667,['atk2S',.8667],{hand:[.78,-.10],off:[-.20,-.20],mv:[.09,-.05],plant:1,e:'lin'}),k(.9333,['atk2S',.9],{hand:[.80,.20],off:[-.34,-.14],mv:[.10,-.03],plant:1,e:'out'}),k(1.1,['atk2S',.95],{hand:[.78,.28],off:[-.36,-.16],mv:[.08,-.06],plant:1}),k(1.3,['atk2S',1.2],{hand:[.50,-.14],off:[-.20,-.40],mv:[.02,-.08],plant:1})]},
 {set:S,v:'S',keys:[k(1.3333,['atk2S',1.46]),k(1.8333,[I,0])]}]},
/* 지르기: 주먹을 옆구리에 붙이고 앞손을 세워 겨눴다가 허리를 돌려 곧게 지른다. 가장 좁은 예고 */
jabS:{like:'atk2S',meta:M,seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,[I,0],{hand:[-.42,-.30],off:[.34,-.06],mv:[-.03,-.03],plant:1}),k(.4,[I,0],{hand:[-.46,-.10],off:[.38,.16],mv:[-.08,-.06],plant:1,rot:{chest:5}}),k(.6,[I,0],{hand:[-.50,-.04],off:[.40,.22],mv:[-.12,-.09],plant:1,rot:{chest:7}}),k(.7333,[I,0],{hand:[-.52,-.03],off:[.41,.23],mv:[-.14,-.10],plant:1,rot:{chest:8}}),k(.7667,[I,0],{hand:[-.30,-.06],off:[.36,.12],mv:[-.05,-.07],plant:1,rot:{chest:3},e:'in'})]},
 {set:SM,v:'SM',keys:[k(.8,['atk2S',.8],{hand:[.20,.02],off:[.24,-.04],mv:[.02,.0],plant:1,rot:{chest:10},e:'lin'}),k(.8667,['atk1S',.8],{hand:[.86,.10],off:[-.22,-.10],mv:[.10,-.02],plant:1,e:'lin'}),k(1.0,['atk1S',.8],{hand:[.86,.06],off:[-.24,-.12],mv:[.11,-.04],plant:1,e:'out'}),k(1.0333,['atk1S',.8],{hand:[.84,.10],off:[-.16,-.06],mv:[.10,-.03],plant:1}),k(1.1667,['atk1S',.8],{hand:[.62,.66],off:[.52,.60],mv:[.05,.03],plant:1,rot:{chest:10}})]},
 {set:SR,v:'SR',keys:[k(1.2,['atk1S',.50],{hand:[.16,.92],off:[.52,.84],rot:{chest:-10},mv:[.05,.0]}),k(1.2667,['atk1S',.6],{hand:[-.26,.86],off:[.30,.95],mv:[.01,.02],plant:1}),k(1.4,['atk1S',.7],{hand:[-.60,.68],off:[.06,.94],mv:[-.03,.02],plant:1})]}]},
/* 온몸으로 찍기: 두 손으로 가슴의 핵을 감싸 쥐고 주저앉아 달군다. 빛이 다 차면 팔을 벌리며 솟구쳐 두 주먹으로 떨어진다. 핵이 꺼진 채 오래 못 일어난다. 가장 낮고 둥근 예고 */
crushS:{like:'atk1S',gnd:'atk1S',meta:{...MC,grow:HOT},seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2333,['form1S',.45],{mv:[-.01,-.08],plant:1,rot:{head:10}}),k(.5,['form1S',.7],{mv:[-.03,-.24],plant:1,rot:{head:24}}),k(1.0,['form1S',.7],{mv:[-.05,-.32],plant:1,rot:{head:30}}),k(1.5,['form1S',.7],{mv:[-.07,-.38],plant:1,rot:{head:32}}),k(1.5333,['form1S',.7],{mv:[-.03,-.24],rot:{head:32},e:'lin'})]},
 {set:H,v:'H',keys:[k(1.5667,['castS',.98],{hand:[-.62,.10],off:[.70,.30],mv:[.0,.12],e:'lin'}),k(1.6,['castS',.98],{hand:[-.56,.60],off:[.50,.76],mv:[.0,.44],e:'lin'})]},
 {set:SM,v:'SM',keys:[k(1.6333,['atk1S',.8],{hand:[.50,.52],off:[.72,.48],mv:[.02,.46],e:'lin'}),k(1.6667,['atk1S',.8],{hand:[.66,.06],off:[.80,.02],mv:[.05,.10],e:'lin'})]},
 {set:SA,v:'SA',keys:[k(1.7,['atk1S',.8667],{e:'lin'}),k(1.8,['atk1S',.94],{mv:[.0,-.03],e:'out'}),k(2.2667,['atk1S',1.2]),k(2.6,['kneelS',1.8]),k(3.0,['kneelS',3.2])]},
 {set:SM,v:'SM',keys:[k(3.0333,['kneelS',3.54]),k(3.1667,['kneelS',3.68])]},
 {set:S,v:'S',keys:[k(3.2,['kneelS',3.74]),k(3.5,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk1F:{like:'atk1F',gnd:'atk1F',meta:M,seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['atk1F',.2])]},
 {set:FR,v:'FR',keys:[k(.2,['atk1F',.34]),k(.3667,['atk1F',.55]),k(.6,['atk1F',.7],{mv:[0,.02],plant:1}),k(.7333,['atk1F',.7],{mv:[0,.04],plant:1}),k(.7667,['atk1F',.7],{mv:[0,.05],e:'in'})]},
 {set:FM,v:'FM',keys:[k(.8,['atk1F',.8],{hand:[-.74,.10],off:[.74,.10],e:'lin'}),k(.8333,['atk1F',.8],{hand:[-.52,-.44],off:[.52,-.44],mv:[0,-.14],plant:1,e:'lin'})]},
 {set:FA,v:'FA',keys:[k(.8667,['atk1F',.8667],{hand:[-.36,-.66],off:[.36,-.66],e:'lin'}),k(.9667,['atk1F',.94],{hand:[-.36,-.66],off:[.36,-.66],e:'out'}),k(1.4,['atk1F',1.3])]},
 {set:FM,v:'FM',keys:[k(1.4333,['atk1F',1.5]),k(1.5667,['atk1F',1.6])]},
 {set:F,v:'F',keys:[k(1.6,['atk1F',1.66]),k(1.8333,['idleF',0])]}]},
atk2F:{like:'atk2F',meta:{...M,grow:{foreR:[[0,1],[.76,1],[.8,1.12],[.8667,1.36],[1.1,1.22],[1.3,1.04],[1.4,1],[1.8333,1]]}},seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['idleF',0],{hand:[-.90,-.30],off:[.44,-.44],mv:[.03,-.03],plant:1}),k(.4,['idleF',0],{hand:[-1.12,-.06],off:[.40,-.34],mv:[.05,-.05],plant:1,rot:{chest:-4}}),k(.6,['idleF',0],{hand:[-1.18,.08],off:[.36,-.32],mv:[.07,-.07],plant:1,rot:{chest:-6}}),k(.7333,['idleF',0],{hand:[-1.19,.10],off:[.35,-.32],mv:[.08,-.08],plant:1,rot:{chest:-7}}),k(.7667,['idleF',0],{hand:[-1.12,-.18],off:[.42,-.30],mv:[.04,-.08],plant:1,rot:{chest:-3},e:'in'})]},
 {set:FM,v:'FM',keys:[k(.8,['atk2F',.8],{hand:[-.84,-.56],off:[.80,-.16],mv:[.0,-.10],plant:1,e:'lin'}),k(.8333,['atk2F',.84],{hand:[-.42,-.80],off:[.92,.0],mv:[-.02,-.10],plant:1,e:'lin'}),k(.8667,['atk2F',.8667],{hand:[.12,-.80],off:[.98,.08],mv:[-.03,-.09],plant:1,rot:{chest:5},e:'lin'}),k(.9333,['atk2F',.9],{hand:[.50,-.42],off:[1.0,.12],mv:[-.04,-.08],plant:1,rot:{chest:9},e:'out'}),k(1.1,['atk2F',1.0],{hand:[.52,-.26],off:[.98,.04],mv:[-.04,-.08],plant:1,rot:{chest:10}}),k(1.3,['atk2F',1.2],{hand:[-.20,-.40],off:[.60,-.30],mv:[-.02,-.05],plant:1})]},
 {set:F,v:'F',keys:[k(1.3333,['atk2F',1.46]),k(1.8333,['idleF',0])]}]},
jabF:{like:'atk2F',meta:{...M,grow:{foreR:[[0,1],[.76,1],[.8,1.1],[.8667,1.48],[1.0,1.44],[1.1667,1.06],[1.2,1],[1.4,1]]}},seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.2333,['idleF',0],{el:-1,elL:1,hand:[-.62,-.10],off:[.44,-.24],mv:[.02,-.03],plant:1}),k(.4,['idleF',0],{el:-1,elL:1,hand:[-.64,.40],off:[.42,.10],mv:[.04,-.05],plant:1,rot:{chest:-3}}),k(.6,['idleF',0],{el:-1,elL:1,hand:[-.64,.52],off:[.40,.18],mv:[.06,-.07],plant:1,rot:{chest:-5}}),k(.7333,['idleF',0],{el:-1,elL:1,hand:[-.65,.54],off:[.39,.19],mv:[.07,-.08],plant:1,rot:{chest:-6}}),k(.7667,['idleF',0],{el:-1,elL:1,hand:[-.60,.34],off:[.46,.06],mv:[.04,-.06],plant:1,rot:{chest:-2},e:'in'})]},
 {set:FM,v:'FM',keys:[k(.8,['atk2F',.8],{hand:[-.46,-.24],off:[.70,-.10],mv:[.0,-.08],plant:1,e:'lin'}),k(.8667,['atk2F',.8667],{hand:[-.08,-.72],off:[.86,-.06],mv:[-.03,-.10],plant:1,e:'lin'}),k(1.0,['atk2F',.9],{hand:[-.07,-.73],off:[.86,-.10],mv:[-.03,-.11],plant:1,e:'out'}),k(1.0333,['atk2F',.9],{hand:[-.10,-.70],off:[.86,-.08],mv:[-.03,-.10],plant:1}),k(1.1667,['atk1F',.8],{hand:[-.74,.34],off:[.78,.30],mv:[0,-.09],plant:1})]},
 {set:FR,v:'FR',keys:[k(1.2,['atk1F',.4],{hand:[-.80,.50],off:[.82,.46],mv:[0,-.09],plant:1}),k(1.4,['atk1F',.7],{mv:[0,.02],plant:1})]}]},
crushF:{like:'atk1F',gnd:'atk1F',meta:{...MC,grow:HOT},seg:[
 {set:F,v:'F',keys:[k(0,['idleF',0]),k(.1667,['idleF',0],{mv:[0,-.04]})]},
 {set:S,v:'S',keys:[k(.2,['form1S',.45],{mv:[-.01,-.08],plant:1,rot:{head:10}}),k(.5,['form1S',.7],{mv:[-.03,-.24],plant:1,rot:{head:24}}),k(1.0,['form1S',.7],{mv:[-.05,-.32],plant:1,rot:{head:30}}),k(1.5,['form1S',.7],{mv:[-.07,-.38],plant:1,rot:{head:32}}),k(1.5333,['form1S',.7],{mv:[-.03,-.24],rot:{head:32},e:'lin'})]},
 {set:FM,v:'FM',keys:[k(1.5667,['castF',.98],{mv:[0,.12],e:'lin'})]},
 {set:FR,v:'FR',keys:[k(1.6,['atk1F',.7],{hand:[-.50,.74],off:[.50,.74],mv:[0,.44],e:'lin'}),k(1.6333,['atk1F',.7],{hand:[-.34,.86],off:[.34,.86],mv:[0,.44],e:'lin'})]},
 {set:FM,v:'FM',keys:[k(1.6667,['atk1F',.8],{hand:[-.44,-.10],off:[.44,-.10],mv:[0,.10],e:'lin'})]},
 {set:FA,v:'FA',keys:[k(1.7,['atk1F',.8667],{hand:[-.36,-.66],off:[.36,-.66],e:'lin'}),k(1.8,['atk1F',.94],{hand:[-.36,-.66],off:[.36,-.66],mv:[0,-.03],e:'out'}),k(2.2667,['atk1F',1.2]),k(3.0,['atk1F',1.3])]},
 {set:FM,v:'FM',keys:[k(3.0333,['atk1F',1.48]),k(3.1667,['atk1F',1.6])]},
 {set:F,v:'F',keys:[k(3.2,['atk1F',1.66]),k(3.5,['idleF',0])]}]},

/* 등모습: 상대는 오른쪽 위 가까이. 오른손(handR)은 화면 오른쪽 */
atk1B:{like:'atk1B',gnd:'atk1B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['atk1B',.2])]},
 {set:BR,v:'BR',keys:[k(.2,['atk1B',.34]),k(.3667,['atk1B',.55]),k(.6,['atk1B',.7],{mv:[-.02,.02],plant:1}),k(.7333,['atk1B',.7],{mv:[-.03,.03],plant:1}),k(.7667,['atk1B',.7],{mv:[0,.05],e:'in'})]},
 {set:BM,v:'BM',keys:[k(.8,['atk1B',.8],{e:'lin'}),k(.8333,['atk1B',.8],{mv:[0,-.12],plant:1,e:'lin'})]},
 {set:BA,v:'BA',keys:[k(.8667,['atk1B',.8667],{e:'lin'}),k(.9667,['atk1B',.94],{e:'out'}),k(1.4,['atk1B',1.3])]},
 {set:BM,v:'BM',keys:[k(1.4333,['atk1B',1.5]),k(1.5667,['atk1B',1.6])]},
 {set:B,v:'B',keys:[k(1.6,['atk1B',1.66]),k(1.8333,['idleB',0])]}]},
atk2B:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['idleB',0],{hand:[.76,-.36],off:[-.40,-.40],mv:[-.02,-.02],plant:1}),k(.4,['idleB',0],{hand:[1.02,-.16],off:[-.30,-.22],mv:[-.04,-.03],plant:1,rot:{chest:-6}}),k(.6,['idleB',0],{hand:[1.08,-.10],off:[-.24,-.14],mv:[-.06,-.04],plant:1,rot:{chest:-9}}),k(.7333,['idleB',0],{hand:[1.09,-.09],off:[-.23,-.14],mv:[-.07,-.05],plant:1,rot:{chest:-10}}),k(.7667,['idleB',0],{hand:[1.08,.0],off:[-.26,-.18],mv:[-.02,-.08],plant:1,rot:{chest:-4},e:'in'})]},
 {set:BM,v:'BM',keys:[k(.8,['atk2B',.8],{hand:[1.14,.24],off:[-.64,-.30],mv:[.0,-.04],e:'lin'}),k(.8333,['atk2B',.84],{hand:[1.04,.62],off:[-.74,-.24],mv:[.02,-.02],e:'lin'}),k(.8667,['atk2B',.8667],{hand:[.80,.92],off:[-.80,-.20],mv:[.03,.0],e:'lin'}),k(.9333,['atk2B',.9],{hand:[.44,1.04],off:[-.82,-.20],mv:[.03,.0],e:'out'}),k(1.1,['atk2B',1.0],{hand:[.40,.98],off:[-.80,-.24],mv:[.03,-.02]}),k(1.3,['atk2B',1.2],{hand:[.40,-.10],off:[-.60,-.30]})]},
 {set:B,v:'B',keys:[k(1.3333,['atk2B',1.46]),k(1.8333,['idleB',0])]}]},
jabB:{like:'atk2B',meta:M,seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.2333,['idleB',0],{el:1,elL:-1,hand:[.62,-.10],off:[-.44,-.30],mv:[-.02,-.02],plant:1}),k(.4,['idleB',0],{el:1,elL:-1,hand:[.64,.34],off:[-.46,-.04],mv:[-.05,-.03],plant:1,rot:{chest:-3}}),k(.6,['idleB',0],{el:1,elL:-1,hand:[.64,.46],off:[-.46,.06],mv:[-.07,-.04],plant:1,rot:{chest:-5}}),k(.7333,['idleB',0],{el:1,elL:-1,hand:[.64,.48],off:[-.46,.07],mv:[-.08,-.05],plant:1,rot:{chest:-6}}),k(.7667,['idleB',0],{el:1,elL:-1,hand:[.70,.44],off:[-.50,-.04],mv:[-.03,-.04],plant:1,rot:{chest:-2},e:'in'})]},
 {set:BM,v:'BM',keys:[k(.8,['atk2B',.8],{e:'lin'}),k(.8667,['atk2B',.8667],{mv:[.04,.02],e:'lin'}),k(1.0,['atk2B',1.0],{mv:[.05,.02],e:'out'}),k(1.0333,['atk2B',1.0],{mv:[.04,.02]}),k(1.1667,['atk1B',.8],{hand:[.86,.44],off:[-.80,.36],mv:[0,-.07],plant:1})]},
 {set:BR,v:'BR',keys:[k(1.2,['atk1B',.4],{hand:[.80,.56],off:[-.78,.50],mv:[0,-.07],plant:1}),k(1.4,['atk1B',.7],{mv:[-.02,.02],plant:1})]}]},
crushB:{like:'atk1B',gnd:'atk1B',meta:{...MC,grow:HOT},seg:[
 {set:B,v:'B',keys:[k(0,['idleB',0]),k(.1667,['idleB',0],{mv:[0,-.04]})]},
 {set:S,v:'S',keys:[k(.2,['form1S',.45],{mv:[-.01,-.08],plant:1,rot:{head:10}}),k(.5,['form1S',.7],{mv:[-.03,-.24],plant:1,rot:{head:24}}),k(1.0,['form1S',.7],{mv:[-.05,-.32],plant:1,rot:{head:30}}),k(1.5,['form1S',.7],{mv:[-.07,-.38],plant:1,rot:{head:32}}),k(1.5333,['form1S',.7],{mv:[-.03,-.24],rot:{head:32},e:'lin'})]},
 {set:BM,v:'BM',keys:[k(1.5667,['castB',.98],{mv:[0,.12],e:'lin'})]},
 {set:BR,v:'BR',keys:[k(1.6,['atk1B',.7],{mv:[.0,.44],e:'lin'}),k(1.6333,['atk1B',.7],{mv:[.02,.46],e:'lin'})]},
 {set:BM,v:'BM',keys:[k(1.6667,['atk1B',.8],{mv:[.02,.10],e:'lin'})]},
 {set:BA,v:'BA',keys:[k(1.7,['atk1B',.8667],{e:'lin'}),k(1.8,['atk1B',.94],{mv:[0,-.03],e:'out'}),k(2.2667,['atk1B',1.2]),k(3.0,['atk1B',1.3])]},
 {set:BM,v:'BM',keys:[k(3.0333,['atk1B',1.48]),k(3.1667,['atk1B',1.6])]},
 {set:B,v:'B',keys:[k(3.2,['atk1B',1.66]),k(3.5,['idleB',0])]}]},
};
