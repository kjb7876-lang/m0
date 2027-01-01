// 나태의 껍데기 파수(R4426)의 네 공격: atk2 침대 머리판을 머리 위로 들었다 내리찍기 · atk1 머리판을 끌어안았다 떠밀기(두 번 치기의 첫 번) · sweep 등 뒤로 끌었다 넓게 쓸기 · crush 껍데기 속에 숨었다 솟구쳐 온몸으로 덮치기
//  두 손으로 쥔 머리판(wpn, 가슴에 매달림)이라 poseclip.mjs 의 two 를 쓴다. rig.tip 0 = blade 는 머리판 뼈가 화면에서 돌아간 각
const k=(t,p,o={})=>({t,p,...o});
const I='idleS',IF='idleF',IB='idleB',S=[1],SR=[3],SA=[4],SH=[5],F=[6],FU=[8],FR=[9],FA=[10],B=[11],BR=[14],BA=[15];
const G={gR:[-.43,-.32],gL:[.21,-.20]}/* 바닥에 엎은 머리판을 짚은 두 손 */;
const M={snap:.74,hit:.86},MC={...M,hit:1.7,snap:1.52};
/* 등모습은 머리판을 왼손만 보이게 쥔 그림이라 오른손은 몸 뒤에 두고 머리판의 자리(가슴에서 본)를 바로 적는다 */
const W=(x,y,d,h=[-.5,.09])=>{const a=d*Math.PI/180,c=Math.cos(a),n=Math.sin(a),p=h[0]-x,q=h[1]-y;return {hand:h,blade:d,gR:[c*p+n*q,-n*p+c*q],gL:[.05,0]};};
/* 보였다 안 보였다 하는 조각: hf = 머리판의 넓은 면(옆날이 보이는 순간에는 숨긴다), up = 등모습에서 머리판을 치켜든 두 팔과 판을 한 장으로 그린 것 */
const Z=[[0,0],[9,0]],R1=[[0,1],[9,1]],hide=(...L)=>[[0,1],...L.flatMap(([a,b])=>[[a-.02,1],[a,0],[b,0],[b+.02,1]]),[9,1]],show=(a,b)=>[[0,0],[a-.001,0],[a,1],[b,1],[b+.001,0],[9,0]];
const GS={up:Z},GF={up:Z,root:R1},GB=(a,b)=>({up:show(a,b),armR:hide1(a,b),armL:hide1(a,b),root:R1}),hide1=(a,b)=>[[0,1],[a-.001,1],[a,0],[b,0],[b+.001,1],[9,1]];
export const two='wpn',rig={R:['armR','foreR','handR'],L:['armL','foreL','handL'],tip:0};
export const ends=['greetS','form1S','form2S','kneelS'];
export const join={duelS:['sweepS','crushS'],duelF:['sweepF','crushF'],duelB:['sweepB','crushB']};
export default {
/* 내리찍기: 한 발을 들며 머리판을 머리 위 높이 → 몸무게째 바닥까지 */
atk2S:{like:'atk2S',meta:{...M,grow:{...GS,hf:hide([.175,.33],[.775,.82])}},seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,['atk2S',.2])]},
 {set:SH,v:'SH',keys:[k(.2333,['atk2S',.3]),k(.4,['atk2S',.6],{mv:[-.06,.02]}),k(.6,['atk2S',.7],{mv:[-.12,.05],rot:{hips:5}}),k(.7333,['atk2S',.7],{mv:[-.14,.06],rot:{hips:7}}),k(.7667,['atk2S',.7],{mv:[.06,.12],rot:{hips:-4},e:'in'})]},
 {set:SR,v:'SR',keys:[k(.8,['atk2S',.8],{mv:[.30,.16],e:'lin'}),k(.8333,['atk2S',.84],{mv:[.40,.0],e:'lin'}),k(.8667,['atk2S',.8667],{mv:[.46,-.08],rot:{chest:-6},e:'lin'}),k(.9667,['atk2S',.95],{mv:[.46,-.12],rot:{chest:-8},e:'out'}),k(1.4,['atk2S',1.3],{mv:[.40,-.04]})]},
 {set:S,v:'S',keys:[k(1.4333,['atk2S',1.55]),k(1.9333,[I,0])]}]},
/* 떠밀기: 머리판을 가슴에 바싹 끌어안고 웅크렸다가 온몸으로 밀친다 */
atk1S:{like:'atk1S',meta:{...M,grow:GS},seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,[I,0],{hand:[.20,-.04],blade:4,mv:[-.04,.02],plant:1}),k(.4,[I,0],{hand:[.12,.20],blade:12,mv:[-.12,.04],plant:1,rot:{chest:6}}),k(.6,[I,0],{hand:[.05,.24],blade:16,mv:[-.20,.02],plant:1,rot:{chest:9,head:-4}}),k(.7333,[I,0],{hand:[.03,.25],blade:17,mv:[-.23,.01],plant:1,rot:{chest:10,head:-5}}),k(.7667,[I,0],{hand:[.14,.06],blade:6,mv:[-.02,.0],plant:1,rot:{chest:0},e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.22,-.16],mv:[-.10,0],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.44,-.06],mv:[.14,.0],e:'lin'}),k(1.0,['atk1S',.95],{hand:[.42,-.07],mv:[.16,-.02],e:'out'}),k(1.3667,['atk1S',1.3],{mv:[.06,0]})]},
 {set:S,v:'S',keys:[k(1.4,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 쓸기: 머리판을 등 뒤로 끌고 허리를 비틀었다가 앞을 낮고 넓게 */
sweepS:{like:'atk1S',meta:{...M,grow:GS},seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,['atk1S',.2],{hand:[.05,-.12]})]},
 {set:SR,v:'SR',keys:[k(.2333,['atk1S',.25],{hand:[.0,-.10]}),k(.5,['atk1S',.55],{hand:[-.38,.0],blade:38,mv:[.16,.01]}),k(.6333,['atk1S',.6],{hand:[-.52,.06],blade:52,mv:[.16,-.02],rot:{chest:8}}),k(.7333,['atk1S',.6],{hand:[-.56,.08],blade:56,mv:[.14,-.03],rot:{chest:10}}),k(.7667,['atk1S',.66],{hand:[-.30,-.06],blade:30,mv:[.34,-.03],rot:{chest:0},e:'in'})]},
 {set:SA,v:'SA',keys:[k(.8,['atk1S',.8],{hand:[.06,-.34],blade:-30,mv:[-.12,-.02],e:'lin'}),k(.8333,['atk1S',.8667],{hand:[.34,-.26],blade:-12,mv:[.0,-.02],e:'lin'}),k(.8667,['atk1S',.8667],{hand:[.48,.02],blade:14,mv:[.08,.0],e:'lin'}),k(.9333,['atk1S',.9],{hand:[.38,.22],blade:36,mv:[.10,.02],rot:{chest:8},e:'out'}),k(1.1,['atk1S',.95],{hand:[.44,-.04],blade:16,mv:[.10,-.20],plant:1,rot:{chest:-8}}),k(1.3667,['atk1S',1.3],{mv:[.06,-.17],plant:1,rot:{chest:-6}})]},
 {set:S,v:'S',keys:[k(1.4,['atk1S',1.45]),k(1.8333,[I,0])]}]},
/* 덮치기: 머리와 팔다리를 껍데기 속으로 숨기고 머리판으로 입구를 닫는다 → 솟구쳐 온몸으로 짓누름 → 오래 못 일어남 */
crushS:{like:'atk1S',meta:{...MC,grow:{...GS,hf:hide([1.107,1.142],[1.655,1.685],[2.05,2.95])}},seg:[
 {set:S,v:'S',keys:[k(0,[I,0]),k(.2,['atk1S',.2],{mv:[0,-.06]})]},
 {set:SR,v:'SR',keys:[k(.2333,['castS',.4]),k(.5,['castS',.8],{hand:[.10,-.16],mv:[.06,-.08],plant:1}),k(.9,['castS',.9],{hand:[.12,-.20],mv:[.05,-.13],plant:1,rot:{head:-10}}),k(1.0667,['castS',.9],{hand:[.10,-.22],mv:[.03,-.18],plant:1,rot:{head:-16}}),k(1.1,['castS',.9],{hand:[.10,-.18],mv:[.02,-.16],e:'in'})]},
 {set:SH,v:'SH',keys:[k(1.1333,['atk2S',.6],{mv:[-.10,-.10]}),k(1.2667,['atk2S',.65],{mv:[-.10,.20],rot:{hips:3},e:'lin'}),k(1.4,['atk2S',.7],{mv:[-.10,.54],rot:{hips:6},e:'lin'}),k(1.5,['atk2S',.7],{mv:[-.10,.60],rot:{hips:8}}),k(1.6,['atk2S',.7],{mv:[-.02,.60],rot:{hips:0},e:'in'}),k(1.6333,['atk2S',.7],{mv:[.10,.56],rot:{hips:-10},e:'lin'})]},
 {set:SR,v:'SR',keys:[k(1.6667,['atk2S',.8],{mv:[.36,.36],rot:{hips:-6},e:'lin'}),k(1.7,['atk2S',.8667],{mv:[.48,-.18],rot:{chest:-10},e:'lin'}),k(1.8,['atk2S',.95],{mv:[.48,-.24],rot:{chest:-14},e:'out'}),k(2.1,['kneelS',1.5],{...G,hand:[.27,-.14],blade:-98,mv:[.14,0]}),k(2.5,['kneelS',2.1],{...G,hand:[.26,-.17],blade:-97,mv:[.12,0]}),k(2.9,['kneelS',3],{...G,hand:[.26,-.17],blade:-97,mv:[.08,0]})]},
 {set:S,v:'S',keys:[k(2.9333,['atk1S',1.5],{mv:[0,-.1]}),k(3.5,[I,0])]}]},

/* 앞모습: 상대는 화면 아래 */
atk2F:{like:'atk2F',meta:{...M,grow:{...GF,wpn:[[0,1],[.79,1],[.8,1.05],[.8667,1.17],[.9667,1.2],[1.4,1.06],[1.4333,1],[9,1]]}},seg:[
 {set:F,v:'F',keys:[k(0,[IF,0]),k(.2333,['atk2F',.25])]},
 {set:FU,v:'FU',keys:[k(.2667,['atk2F',.3]),k(.4,['atk2F',.6],{mv:[0,.04]}),k(.6,['atk2F',.7],{mv:[0,.10]}),k(.7333,['atk2F',.7],{mv:[0,.12]}),k(.7667,['atk2F',.7],{mv:[0,.18],e:'in'})]},
 {set:FR,v:'FR',keys:[k(.8,['atk2F',.8],{mv:[0,.10],e:'lin'}),k(.8333,['atk2F',.84],{mv:[0,-.04],plant:1,e:'lin'}),k(.8667,['atk2F',.8667],{mv:[0,-.10],plant:1,e:'lin'}),k(.9667,['atk2F',.95],{mv:[0,-.14],plant:1,e:'out'}),k(1.4,['atk2F',1.3],{mv:[0,-.06],plant:1})]},
 {set:F,v:'F',keys:[k(1.4333,['atk2F',1.55],{mv:[0,-.04],plant:1}),k(1.9333,[IF,0])]}]},
atk1F:{like:'atk1F',meta:{...M,grow:{...GF,wpn:[[0,1],[.79,1],[.8,.97],[.8667,1.08],[1,1.11],[1.3667,1],[9,1]]}},seg:[
 {set:F,v:'F',keys:[k(0,[IF,0]),k(.2,[IF,0],{hand:[-.52,.06],mv:[0,.02],plant:1}),k(.4,[IF,0],{hand:[-.51,.20],mv:[0,.05],plant:1}),k(.6,[IF,0],{hand:[-.50,.26],mv:[0,.07],plant:1}),k(.7333,[IF,0],{hand:[-.50,.27],mv:[0,.08],plant:1}),k(.7667,[IF,0],{hand:[-.52,.14],mv:[0,-.02],plant:1,e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk1F',.8],{mv:[0,-.04],e:'lin'}),k(.8667,['atk1F',.8667],{mv:[0,-.10],plant:1,e:'lin'}),k(1.0,['atk1F',.95],{mv:[0,-.12],plant:1,e:'out'}),k(1.3667,['atk1F',1.3],{mv:[0,-.05],plant:1})]},
 {set:F,v:'F',keys:[k(1.4,['atk1F',1.45]),k(1.8333,[IF,0])]}]},
sweepF:{like:'atk1F',meta:{...M,grow:GF},seg:[
 {set:F,v:'F',keys:[k(0,[IF,0]),k(.2333,['atk1F',.25],{rot:{chest:-4}})]},
 {set:FR,v:'FR',keys:[k(.2667,['atk1F',.3],{hand:[-.62,-.06],blade:10}),k(.4,['atk1F',.55],{hand:[-.84,.08],blade:-16,mv:[-.14,.02],rot:{chest:10}}),k(.6,['atk1F',.7],{hand:[-.92,.15],blade:-21,mv:[-.24,.02],rot:{chest:14}}),k(.7333,['atk1F',.7],{hand:[-.94,.17],blade:-22,mv:[-.27,.02],rot:{chest:16}}),k(.7667,['atk1F',.72],{hand:[-.84,.04],blade:-16,mv:[-.14,0],rot:{chest:6},e:'in'})]},
 {set:FA,v:'FA',keys:[k(.8,['atk1F',.8],{hand:[-1.0,-.05],blade:-8,mv:[-.22,-.05],rot:{chest:6},e:'lin'}),k(.8333,['atk1F',.8667],{hand:[-.88,-.16],blade:0,mv:[-.06,-.10],e:'lin'}),k(.8667,['atk1F',.8667],{hand:[-.62,-.16],blade:14,mv:[.10,-.12],rot:{chest:-6},e:'lin'}),k(.9333,['atk1F',.9],{hand:[-.46,-.02],blade:26,mv:[.20,-.10],rot:{chest:-12},e:'out'}),k(1.1,['atk1F',.95],{hand:[-.44,.0],blade:28,mv:[.20,-.10],rot:{chest:-13}}),k(1.3667,['atk1F',1.3],{mv:[.06,-.06]})]},
 {set:F,v:'F',keys:[k(1.4,['atk1F',1.45]),k(1.8333,[IF,0])]}]},
crushF:{like:'atk1F',meta:{...MC,grow:{...GF,wpn:[[0,1],[1.65,1],[1.6667,1.05],[1.7,1.17],[1.8,1.2],[2.9,1.12],[2.9333,1],[9,1]]}},seg:[
 {set:F,v:'F',keys:[k(0,[IF,0]),k(.2333,['atk1F',.25],{mv:[0,-.04]})]},
 {set:FR,v:'FR',keys:[k(.2667,['castF',.4]),k(.5,['castF',.8],{mv:[0,-.06],plant:1}),k(.9,['castF',.9],{mv:[0,-.12],plant:1}),k(1.0667,['castF',.9],{mv:[0,-.16],plant:1}),k(1.1,['castF',.9],{mv:[0,-.12],plant:1,e:'in'})]},
 {set:FU,v:'FU',keys:[k(1.1333,['atk2F',.6],{mv:[0,-.10]}),k(1.2667,['atk2F',.65],{mv:[0,.20],e:'lin'}),k(1.4,['atk2F',.7],{mv:[0,.54],e:'lin'}),k(1.5,['atk2F',.7],{mv:[0,.60]}),k(1.6333,['atk2F',.7],{mv:[0,.50],e:'in'})]},
 {set:FR,v:'FR',keys:[k(1.6667,['atk2F',.8],{mv:[0,.24],e:'lin'}),k(1.7,['atk2F',.8667],{mv:[0,-.14],plant:1,e:'lin'}),k(1.8,['atk2F',.95],{mv:[0,-.20],plant:1,e:'out'}),k(2.1,['atk2F',.95],{mv:[0,-.22],plant:1,rot:{chest:4,head:-8}}),k(2.5,['atk2F',.95],{mv:[0,-.19],plant:1,rot:{chest:-3,head:-4}}),k(2.9,['atk2F',1.1],{mv:[0,-.16],plant:1})]},
 {set:F,v:'F',keys:[k(2.9333,['atk2F',1.55],{mv:[0,-.08],plant:1}),k(3.5,[IF,0])]}]},

/* 등모습: 상대는 화면 오른쪽 위 가까이 */
atk2B:{like:'atk2B',meta:{...M,grow:GB(.25,.79)},seg:[
 {set:B,v:'B',keys:[k(0,[IB,0]),k(.2333,['atk2B',.25]),k(.4,['atk2B',.6],{mv:[-.04,.02]}),k(.6,['atk2B',.7],{mv:[-.08,.06],rot:{hips:3}}),k(.7333,['atk2B',.7],{mv:[-.10,.07],rot:{hips:4}}),k(.7667,['atk2B',.7],{mv:[.02,.12],rot:{hips:-4},e:'in'})]},
 {set:BR,v:'BR',keys:[k(.8,['atk1B',.7],{...W(.66,.80,24),mv:[.10,.20],rot:{hips:-6},e:'lin'}),k(.8333,['atk1B',.7],{...W(.84,.44,6),mv:[.20,.14],rot:{hips:-8},e:'lin'}),k(.8667,['atk1B',.7],{...W(.86,.02,-12),mv:[.26,.06],rot:{hips:-10},e:'lin'}),k(.9667,['atk1B',.7],{...W(.84,-.06,-17),mv:[.27,.02],rot:{hips:-11},e:'out'}),k(1.2,['atk1B',.7],{...W(.82,-.10,-16),mv:[.24,-.14],plant:1,rot:{hips:-8}}),k(1.4,['atk1B',.6],{...W(.74,.10,0),mv:[.14,-.12],plant:1,rot:{hips:-4}})]},
 {set:B,v:'B',keys:[k(1.4333,['atk1B',1.5]),k(1.9333,[IB,0])]}]},
atk1B:{like:'atk1B',meta:{...M,grow:{up:Z,root:R1}},seg:[
 {set:B,v:'B',keys:[k(0,[IB,0]),k(.2,['atk1B',.2])]},
 {set:BR,v:'BR',keys:[k(.2333,['atk1B',.25]),k(.4,['atk1B',.55]),k(.6,['atk1B',.7],{mv:[-.04,-.16],plant:1,rot:{hips:-5}}),k(.7333,['atk1B',.7],{mv:[-.05,-.18],plant:1,rot:{hips:-6}}),k(.7667,['atk1B',.72],{mv:[.04,0],e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk1B',.8],{mv:[-.10,-.06],e:'lin'}),k(.8667,['atk1B',.8667],{mv:[.14,.06],e:'lin'}),k(1.0,['atk1B',.95],{mv:[.16,.06],e:'out'}),k(1.3667,['atk1B',1.3],{mv:[.06,.02]})]},
 {set:B,v:'B',keys:[k(1.4,['atk1B',1.45]),k(1.8333,[IB,0])]}]},
sweepB:{like:'atk1B',meta:{...M,grow:{up:Z,root:R1}},seg:[
 {set:B,v:'B',keys:[k(0,[IB,0]),k(.2,['atk1B',.2],{rot:{chest:4}})]},
 {set:BR,v:'BR',keys:[k(.2333,['atk1B',.25],{}),k(.4,['atk1B',.55],{...W(.78,-.12,-8),mv:[-.18,.04],plant:1,rot:{hips:9,chest:-2}}),k(.6,['atk1B',.7],{...W(.80,-.20,-20),mv:[-.30,.06],plant:1,rot:{hips:15,chest:-2}}),k(.7333,['atk1B',.7],{...W(.80,-.22,-22),mv:[-.33,.06],plant:1,rot:{hips:17,chest:-2}}),k(.7667,['atk1B',.72],{...W(.82,-.26,-26),mv:[-.04,-.04],rot:{chest:-4},e:'in'})]},
 {set:BA,v:'BA',keys:[k(.8,['atk1B',.8],{...W(.80,-.18,-26),mv:[-.08,-.10],rot:{chest:-8},e:'lin'}),k(.8333,['atk1B',.8667],{...W(.94,.18,-14),mv:[.0,-.02],rot:{chest:-4},e:'lin'}),k(.8667,['atk1B',.8667],{...W(.98,.52,0),mv:[.08,.02],rot:{chest:4},e:'lin'}),k(.9333,['atk1B',.9],{...W(.86,.80,16),mv:[.06,.02],rot:{chest:12},e:'out'}),k(1.1,['atk1B',.95],{...W(.90,.34,-2),mv:[.06,-.44],plant:1,rot:{chest:-10}}),k(1.3667,['atk1B',1.3],{...W(.90,.24,-6),mv:[.04,-.44],plant:1,rot:{chest:-12}})]},
 {set:B,v:'B',keys:[k(1.4,['atk1B',1.45]),k(1.8333,[IB,0])]}]},
crushB:{like:'atk1B',meta:{...MC,grow:GB(1.12,1.65)},seg:[
 {set:B,v:'B',keys:[k(0,[IB,0]),k(.2667,['castB',.4],{mv:[0,-.06],plant:1}),k(.5,['castB',.8],{mv:[0,-.08],plant:1}),k(.9,['castB',.9],{mv:[0,-.12],plant:1,rot:{head:-20}}),k(1.0667,['castB',.9],{mv:[0,-.15],plant:1,rot:{head:-24}}),k(1.4,['atk2B',.7],{mv:[-.06,.54],rot:{hips:4},e:'lin'}),k(1.5,['atk2B',.7],{mv:[-.06,.60],rot:{hips:5}}),k(1.6,['atk2B',.7],{mv:[.02,.60],rot:{hips:0},e:'in'}),k(1.6333,['atk2B',.7],{mv:[.12,.56],rot:{hips:-4},e:'lin'})]},
 {set:BR,v:'BR',keys:[k(1.6667,['atk1B',.7],{...W(.72,.66,16),mv:[.16,.34],rot:{hips:-7},e:'lin'}),k(1.7,['atk1B',.7],{...W(.86,.04,-10),mv:[.26,-.02],rot:{hips:-10},e:'lin'}),k(1.8,['atk1B',.7],{...W(.84,-.06,-17),mv:[.28,-.14],plant:1,rot:{hips:-12},e:'out'}),k(2.1,['atk1B',.7],{...W(.83,-.10,-18),mv:[.27,-.24],plant:1,rot:{hips:-13}}),k(2.5,['atk1B',.7],{...W(.82,-.12,-17),mv:[.25,-.25],plant:1,rot:{hips:-12}}),k(2.9,['atk1B',.6],{...W(.74,.08,0),mv:[.14,-.16],plant:1,rot:{hips:-5}})]},
 {set:B,v:'B',keys:[k(2.9333,['atk1B',1.5],{mv:[0,-.1]}),k(3.5,[IB,0])]}]},
};
